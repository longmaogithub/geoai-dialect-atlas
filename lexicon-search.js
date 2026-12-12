/*
 * 词表检索模块，浏览器与 Node 测试共用。
 *
 * 地图和检索共用一份北大词表与补充调查数据。
 * 检索是双向的：概念、词形（含简体检索键）、调查地、方言区和音标进入同一个检索域，
 * 多个词之间取交集。结果按 时期 → 调查地 → 概念序号 → 上游顺序 排列，
 * 因此前端可以按页连续追加而不必再次排序。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LexiconSearch = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const PAGE_SIZE = 40;
  const FIELD_ORDER = ["form", "concept", "place", "reading", "reference"];
  const MODERN_ERA = "近现代";
  // 源数据用 IDS 描述没有统一码位的字形，这些记录按「有音无字」处理。
  const IDS_PATTERN = /[\u2FF0-\u2FFF]/;

  function combine(base, extra) {
    // 同一地点共用经核对的 ID。词例与概念保留来源前缀，避免同名、同编号相互覆盖。
    const places = new Map(base.places.map(place => [place.id, place]));
    for (const place of extra.places) places.set(place.id, place);
    const meta = {
      ...base.meta,
      supplement: extra.sources.liu2007 || base.meta.supplement,
      counts: {records: base.records.length + extra.records.length,
        places: places.size, concepts: new Set([...base.concepts, ...extra.concepts].map(c => c.name)).size,
        survey: base.meta.counts.survey + extra.records.length, historical: base.meta.counts.historical},
      // 刘俐李补充词表带来「波罗盖」这个例子；扩展语料沿用同一份清单，不重复追加。
      examples: [...new Set([...(base.meta.examples || []), ...(extra.sources.liu2007 ? ["波罗盖"] : [])])]
    };
    if (extra.meta && extra.meta.ext) meta.ext = {...base.meta.ext, ...extra.meta.ext};
    return {
      ...base, places: [...places.values()], sources: {...base.sources, ...extra.sources},
      records: base.records.concat(extra.records), concepts: base.concepts.concat(extra.concepts),
      meta
    };
  }

  async function read(filename) {
    const response = await fetch("data/" + filename);
    if (!response.ok) throw new Error(filename + " HTTP " + response.status);
    return response.json();
  }

  // 站点文案里列出可选的扩展词表。清单为空或文件不存在时不做任何请求，站点照常工作。
  function siteCopy() {
    if (typeof window === "undefined" || typeof fetch !== "function") return Promise.resolve(null);
    if (!window.__atlasSiteCopy) {
      window.__atlasSiteCopy = fetch("data/site-copy.json", { cache: "no-cache" })
        .then(response => (response.ok ? response.json() : null))
        .catch(() => null);
    }
    return window.__atlasSiteCopy;
  }

  // 扩展语料的来源字段名与界面不同，这里归一成界面期望的形状。
  function normalizeSource(key, source) {
    const publisher = source.publisher || "";
    return {
      id: source.id || key,
      name: source.name || key,
      short: source.short || source.id || key,
      detail: [source.authors, publisher].filter(Boolean).join("，"),
      url: source.url || (source.doi ? "https://doi.org/" + source.doi : ""),
      surveyPeriod: source.surveyPeriod || "",
      publishedYear: source.year == null ? "" : source.year,
      edition: publisher || source.locator || "",
      license: source.license || "",
      confidence: source.confidence || "",
      locator: source.locator || "",
      kind: source.kind || "",
      modern: true
    };
  }

  // 一条扩展记录映射成界面字段。entries 决定这条是词条还是字音。
  function adaptRecord(record, index, era, entries) {
    const text = value => (typeof value === "string" ? value.trim() : "");
    const word = text(record.word);
    const locator = text(record.locator);
    const source = record.source || record.sourceId || "";
    return {
      ...record,
      id: record.id || `ext-${index}`,
      place: record.place || record.placeId || "",
      source,
      type: record.type || "survey",
      era: record.era || era,
      entry: entries[source] === "character" ? "character" : "word",
      // 界面据此改用扩展语料的出处写法：逐条出处、调查年代、可信度和释义。
      ext: true,
      form: word,
      ipa: text(record.phonetic),
      concept: text(record.concept),
      written: !IDS_PATTERN.test(word),
      glossText: text(record.gloss),
      locatorText: locator,
      extUrl: (locator.match(/https?:\/\/\S+/) || [""])[0],
      confidenceText: text(record.confidence)
    };
  }

  // 扩展词表可能用另一套字段名，这里做一次防御式适配，坏数据整份丢弃而不是让页面报错。
  function adaptExtension(payload, entries) {
    if (!payload || typeof payload !== "object") return null;
    const records = Array.isArray(payload.records) ? payload.records : [];
    const places = Array.isArray(payload.places) ? payload.places : [];
    const concepts = Array.isArray(payload.concepts) ? payload.concepts : [];
    const eras = Array.isArray(payload.eras) ? payload.eras : [];
    const rawSources = payload.sources && typeof payload.sources === "object" ? payload.sources : {};
    if (!records.length || !places.length) return null;
    const sources = {};
    for (const [key, source] of Object.entries(rawSources)) {
      if (source && typeof source === "object") sources[key] = normalizeSource(key, source);
    }
    const entryMap = entries && typeof entries === "object" ? entries : {};
    const era = eras.length ? eras[0] : MODERN_ERA;
    const adapted = records
      .filter(record => record && typeof record === "object")
      .map((record, index) => adaptRecord(record, index, era, entryMap));
    return {
      places: places.filter(place => place && place.id).map(place => ({
        ...place, name: place.name || place.nameUpstream || place.id, kind: place.kind || "survey"
      })),
      concepts: concepts.map(concept => (typeof concept === "string" ? { name: concept } : concept)),
      sources,
      eras,
      meta: {
        ext: {
          records: adapted.length,
          places: places.length,
          sources: Object.keys(sources),
          characters: adapted.filter(record => record.entry === "character").length
        }
      },
      records: adapted
    };
  }

  function loadExtensions() {
    return siteCopy().then(copy => {
      const files = copy && Array.isArray(copy.extensions) ? copy.extensions : [];
      if (!files.length) return [];
      // 哪些来源是字音由文案文件声明，数据文件本身不改动。
      const entries = copy && copy.extensionEntries && typeof copy.extensionEntries === "object"
        ? copy.extensionEntries : {};
      return Promise.all(files.map(file =>
        read(String(file)).then(payload => adaptExtension(payload, entries)).catch(() => null)))
        .then(list => list.filter(Boolean));
    });
  }

  // 首屏只等词表与补充调查，扩展语料放到后面单独加载，不阻塞地图。
  let pending;
  let extended;

  function load() {
    if (!pending) {
      pending = Promise.all([
        read("lexicon-records.json"), read("survey-supplement.json").catch(() => null)
      ]).then(([base, extra]) => {
        if (!base.places) return base;
        return extra ? combine(base, extra) : {...base, supplementMissing: true};
      });
    }
    return pending;
  }

  // 扩展语料到达后返回合并结果；没有扩展、读不到或数据损坏时原样返回词表数据。
  function loadExtended() {
    if (!extended) {
      extended = Promise.all([load(), loadExtensions()]).then(([payload, extensions]) => {
        if (!payload || !Array.isArray(payload.places) || !extensions.length) return payload;
        let merged = payload;
        for (const extension of extensions) {
          try {
            merged = combine(merged, extension);
          } catch (error) {
            console.warn("[lexicon] 扩展词表未合并", error);
          }
        }
        return merged;
      }).catch(error => {
        console.warn("[lexicon] 扩展词表未载入", error);
        return null;
      });
    }
    return extended;
  }

  function normalize(value) {
    return String(value == null ? "" : value).toLowerCase();
  }

  function queryTerms(query) {
    return normalize(query).split(/\s+/).filter(Boolean);
  }

  function joinFields(values) {
    return values.filter(value => value !== "" && value != null).join(" ");
  }

  function fieldTexts(record) {
    // 字音的 concept 字段其实是这个字的释义，常有几十字；它不进入检索域，
    // 否则按概念查词时会被字音条目淹没。字音只按汉字、读音、地点和出处检索。
    const character = record.entry === "character";
    return {
      form: joinFields([record.form, record.formKey, record.sourceForm, record.formAliases?.join(" ")]),
      concept: character ? "" : joinFields([
        record.concept,
        record.conceptGloss,
        record.conceptAliases.join(" "),
        record.conceptPinyin,
        record.conceptPinyinKey,
        record.conceptEnglish,
        record.glossText
      ]),
      place: joinFields([record.placeName, record.placeNameUpstream, record.placeKey, record.scope,
        record.group, record.region, record.province]),
      reading: joinFields([record.ipa, character ? record.glossText : ""]),
      reference: record.type === "historical"
        ? joinFields([record.id, record.sourceName, record.locator, record.date])
        : record.originalId
    };
  }

  function compareRecords(a, b) {
    return (
      a.eraIndex - b.eraIndex ||
      a.placeOrder - b.placeOrder ||
      a.conceptNumber - b.conceptNumber ||
      a.seq - b.seq
    );
  }

  function hydrate(record, seq, context) {
    const concept = (record.conceptId ? context.conceptsById.get(record.conceptId)
      : context.conceptsByName.get(record.concept)) || {};
    const place = context.placesById.get(record.place) || {};
    const source = context.sources[record.source] || {};
    const hydrated = {
      id: record.id,
      originalId: record.originalId || (record.type === "survey" ? record.id : ""),
      sourceLine: record.sourceLine,
      sourceId: record.source,
      type: record.type,
      era: record.era,
      eraIndex: context.eraIndex.has(record.era) ? context.eraIndex.get(record.era) : context.eraCount,
      seq,
      concept: record.concept,
      conceptId: concept.id || "",
      conceptNumber: typeof concept.number === "number" ? concept.number : 0,
      conceptGloss: concept.gloss || "",
      conceptPinyin: concept.pinyin || "",
      conceptPinyinKey: concept.pinyinKey || "",
      conceptEnglish: concept.english || "",
      conceptAliases: concept.aliases || [],
      form: record.form || "",
      formKey: record.formKey || "",
      sourceForm: record.sourceForm || "",
      written: record.written !== false,
      ipa: record.ipa || "",
      note: record.note || "",
      page: record.page == null ? "" : record.page,
      placeId: record.place,
      placeName: place.name || record.place,
      placeNameUpstream: place.nameUpstream || "",
      placeOrder: context.placeOrder.has(record.place) ? context.placeOrder.get(record.place) : context.placeCount,
      group: place.group || "",
      groupUpstream: place.groupUpstream || "",
      region: place.region || "",
      province: place.province || "",
      precision: place.precision || "",
      longitude: place.longitude,
      latitude: place.latitude,
      sourceName: source.name || "",
      sourceDetail: source.detail || "",
      sourceUrl: record.extUrl || source.url || "",
      surveyPeriod: source.surveyPeriod || "",
      publishedYear: source.publishedYear == null ? "" : source.publishedYear,
      edition: source.edition || "",
      license: source.license || "",
      confidence: source.confidence || "",
      // 扩展语料的条目类型与逐条出处、可信度。
      entry: record.entry || "word",
      ext: Boolean(record.ext),
      glossText: record.glossText || "",
      locatorText: record.locatorText || "",
      confidenceText: record.confidenceText || ""
    };
    if (record.type === "historical") {
      // 引文常在同一句列举多个地域、异名。只索引本条对应的词形和地域。
      Object.assign(hydrated, {
        historyId: record.historyId, date: record.date, quote: record.quote, scope: record.scope,
        placeKey: place.placeKey, unlocated: place.unlocated, formAliases: record.formAliases,
        locator: source.locator, parallels: source.parallels || [],
        conceptAliases: [...hydrated.conceptAliases, ...(record.aliases || [])]
      });
      if (record.anchor) hydrated.sourceUrl += ":~:text=" + encodeURIComponent(record.anchor);
    }
    const texts = fieldTexts(hydrated);
    hydrated.haystack = normalize(joinFields(FIELD_ORDER.map(field => texts[field])));
    return hydrated;
  }

  function createIndex(payload) {
    const context = {
      conceptsByName: new Map(payload.concepts.filter(c => !c.parameterId).map(c => [c.name, c])),
      conceptsById: new Map(payload.concepts.map(concept => [concept.id, concept])),
      placesById: new Map(payload.places.map(place => [place.id, place])),
      eraIndex: new Map(payload.eras.map((era, index) => [era, index])),
      eraCount: payload.eras.length,
      placeOrder: new Map(
        payload.places
          .slice()
          .sort((a, b) => a.name.localeCompare(b.name, "zh-CN"))
          .map((place, index) => [place.id, index])
      ),
      placeCount: payload.places.length,
      sources: payload.sources || {}
    };

    const records = payload.records
      .map((record, seq) => hydrate(record, seq, context))
      .sort(compareRecords);

    const groups = [...new Set(records.map(record => record.group).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "zh-CN")
    );

    return {
      meta: payload.meta,
      eras: payload.eras,
      groups,
      examples: payload.meta.examples || [],
      records
    };
  }

  function search(index, options) {
    const settings = options || {};
    const terms = queryTerms(settings.query);
    const era = settings.era || "";
    const group = settings.group || "";
    const area = settings.area || "";
    const placeId = settings.placeId || "";
    const sourceId = settings.sourceId || "";
    const filtered = Boolean(era || group || area || placeId || sourceId);
    const results = [];
    for (const record of index.records) {
      if (era && record.era !== era) continue;
      if (group && record.group !== group) continue;
      if (area && record.region !== area) continue;
      if (placeId && record.placeId !== placeId) continue;
      if (sourceId && record.sourceId !== sourceId) continue;
      if (record.entry === "character") {
        // 字音只在两种情况下出现：检索词里有这个汉字本身，或者读者已经按地点、来源等筛过一遍。
        // 平时按概念查词、或者什么都不填时，它们不进结果。
        if (terms.length ? !terms.some(term => term === normalize(record.form)) : !filtered) continue;
      }
      let matched = true;
      for (const term of terms) {
        if (!record.haystack.includes(term)) {
          matched = false;
          break;
        }
      }
      if (matched) results.push(record);
    }
    return results;
  }

  function page(records, offset) {
    const start = Math.max(0, offset || 0);
    return records.slice(start, start + PAGE_SIZE);
  }

  function matchField(record, query) {
    const texts = fieldTexts(record);
    for (const term of queryTerms(query)) {
      for (const field of FIELD_ORDER) {
        if (normalize(texts[field]).includes(term)) return field;
      }
    }
    return "";
  }

  function summarize(records) {
    const concepts = new Set();
    const places = new Set();
    let characters = 0;
    for (const record of records) {
      // 字音的 concept 是释义，不计入概念数。
      if (record.entry === "character") characters += 1;
      else if (record.concept) concepts.add(record.concept);
      if (record.placeId) places.add(record.placeId);
    }
    return { concepts: concepts.size, places: places.size, characters };
  }

  // 先按证据归集整次命中，再单独分页。历史词例只认同一时期的文献区域。
  function distribution(records, eras) {
    const history = new Map();
    for (const era of eras) {
      for (const item of era.records || []) history.set(item.id, {era: era.name, item});
    }
    const groups = new Map();
    const unmapped = new Set();
    let points = 0;
    for (const record of records) {
      const {placeId, latitude, longitude, historyId, era} = record;
      const source = history.get(historyId);
      const region = record.type === "historical" && source?.era === era &&
        source.item.kind === "region" && source.item.coordinates?.length >= 3 ? source.item : null;
      const survey = record.type === "survey" && placeId &&
        Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
        Number.isFinite(longitude) && Math.abs(longitude) <= 180;
      if (record.unlocated || (!region && !survey)) {
        unmapped.add(record);
        continue;
      }
      const key = region ? "region:" + historyId : "survey:" + placeId;
      if (!groups.has(key)) {
        groups.set(key, {key, region, records: []});
        if (survey) points++;
      }
      groups.get(key).records.push(record);
    }
    return {groups, unmapped, points, regions: groups.size - points, total: records.length};
  }

  return {
    PAGE_SIZE, load, loadExtended, loadExtensions, adaptExtension, combine, createIndex, search, page,
    matchField, summarize, distribution
  };
});
