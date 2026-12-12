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

  function combine(base, extra) {
    // 同一地点共用经核对的 ID。词例与概念保留来源前缀，避免同名、同编号相互覆盖。
    const places = new Map(base.places.map(place => [place.id, place]));
    for (const place of extra.places) places.set(place.id, place);
    return {
      ...base, places: [...places.values()], sources: {...base.sources, ...extra.sources},
      records: base.records.concat(extra.records), concepts: base.concepts.concat(extra.concepts),
      meta: {...base.meta, supplement: extra.sources.liu2007,
        counts: {records: base.records.length + extra.records.length,
          places: places.size, concepts: new Set([...base.concepts, ...extra.concepts].map(c => c.name)).size,
          survey: base.meta.counts.survey + extra.records.length, historical: base.meta.counts.historical},
        examples: [...base.meta.examples, "波罗盖"]}
    };
  }

  let pending;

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

  // 扩展词表可能用另一套字段名，这里做一次防御式适配，坏数据整份丢弃而不是让页面报错。
  function adaptExtension(payload) {
    if (!payload || typeof payload !== "object") return null;
    const records = Array.isArray(payload.records) ? payload.records : [];
    const places = Array.isArray(payload.places) ? payload.places : [];
    const concepts = Array.isArray(payload.concepts) ? payload.concepts : [];
    const eras = Array.isArray(payload.eras) ? payload.eras : [];
    const sources = payload.sources && typeof payload.sources === "object" ? payload.sources : {};
    if (!records.length || !places.length) return null;
    return {
      places: places.filter(place => place && place.id).map(place => ({
        ...place, name: place.name || place.nameUpstream || place.id, kind: place.kind || "survey"
      })),
      concepts: concepts.map(concept => (typeof concept === "string" ? { name: concept } : concept)),
      sources,
      eras,
      records: records.filter(record => record && typeof record === "object").map((record, index) => ({
        ...record,
        id: record.id || `ext-${index}`,
        place: record.place || record.placeId || "",
        source: record.source || record.sourceId || "",
        type: record.type || "survey",
        era: record.era || (eras.length ? eras[0] : "")
      }))
    };
  }

  function loadExtensions() {
    return siteCopy().then(copy => {
      const files = copy && Array.isArray(copy.extensions) ? copy.extensions : [];
      if (!files.length) return [];
      return Promise.all(files.map(file => read(String(file)).then(adaptExtension).catch(() => null)))
        .then(list => list.filter(Boolean));
    });
  }

  function load() {
    if (!pending) pending = Promise.all([
      read("lexicon-records.json"), read("survey-supplement.json").catch(() => null), loadExtensions()
    ]).then(([base, extra, extensions]) => {
      if (!base.places) return base;
      let payload = extra ? combine(base, extra) : {...base, supplementMissing: true};
      const supplement = payload.meta && payload.meta.supplement;
      for (const extension of extensions) {
        try {
          const merged = combine(payload, extension);
          if (merged.meta) merged.meta.supplement = supplement;
          if (merged.meta && Array.isArray(merged.meta.examples)) {
            merged.meta.examples = [...new Set(merged.meta.examples)];
          }
          payload = merged;
        } catch (error) { console.warn("[lexicon] 扩展词表未合并", error); }
      }
      return payload;
    });
    return pending;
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
    return {
      form: joinFields([record.form, record.formKey, record.sourceForm, record.formAliases?.join(" ")]),
      concept: joinFields([
        record.concept,
        record.conceptGloss,
        record.conceptAliases.join(" "),
        record.conceptPinyin,
        record.conceptPinyinKey,
        record.conceptEnglish
      ]),
      place: joinFields([record.placeName, record.placeNameUpstream, record.placeKey, record.scope,
        record.group, record.region, record.province]),
      reading: joinFields([record.ipa]),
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
      sourceUrl: source.url || "",
      surveyPeriod: source.surveyPeriod || "",
      publishedYear: source.publishedYear == null ? "" : source.publishedYear,
      edition: source.edition || "",
      license: source.license || "",
      confidence: source.confidence || ""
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
    const results = [];
    for (const record of index.records) {
      if (era && record.era !== era) continue;
      if (group && record.group !== group) continue;
      if (settings.area && record.region !== settings.area) continue;
      if (settings.placeId && record.placeId !== settings.placeId) continue;
      if (settings.sourceId && record.sourceId !== settings.sourceId) continue;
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
    for (const record of records) {
      if (record.concept) concepts.add(record.concept);
      if (record.placeId) places.add(record.placeId);
    }
    return { concepts: concepts.size, places: places.size };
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

  return { PAGE_SIZE, load, combine, createIndex, search, page, matchField, summarize, distribution };
});
