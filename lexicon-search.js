/*
 * 词表检索模块，浏览器与 Node 测试共用。
 *
 * 数据来自 data/lexicon-records.json（由 analysis/build_lexicon.py 生成）。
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
  const FIELD_ORDER = ["form", "concept", "place", "reading"];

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
      form: joinFields([record.form, record.formKey, record.sourceForm]),
      concept: joinFields([
        record.concept,
        record.conceptGloss,
        record.conceptAliases.join(" "),
        record.conceptPinyin,
        record.conceptPinyinKey,
        record.conceptEnglish
      ]),
      place: joinFields([record.placeName, record.placeNameUpstream, record.group, record.region]),
      reading: joinFields([record.ipa])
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
    const concept = context.conceptsByName.get(record.concept) || {};
    const place = context.placesById.get(record.place) || {};
    const source = context.sources[record.source] || {};
    const hydrated = {
      id: record.id,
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
      region: place.region || "",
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
    const texts = fieldTexts(hydrated);
    hydrated.haystack = normalize(joinFields(FIELD_ORDER.map(field => texts[field])));
    return hydrated;
  }

  function createIndex(payload) {
    const context = {
      conceptsByName: new Map(payload.concepts.map(concept => [concept.name, concept])),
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

  return { PAGE_SIZE, createIndex, search, page, matchField, summarize };
});
