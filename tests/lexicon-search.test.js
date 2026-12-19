const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const lexiconSearch = require("../lexicon-search.js");
const payload = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "lexicon-records.json"), "utf8")
);
const index = lexiconSearch.createIndex(payload);

test("输入概念可以查到各地的说法", () => {
  const results = lexiconSearch.search(index, { query: "茄子" });
  const conceptRecords = results.filter(record => record.concept === "茄子");
  assert.equal(conceptRecords.length, 22);
  assert.equal(new Set(conceptRecords.map(record => record.placeId)).size, 21);
  const guangzhou = results.find(record => record.id === "Guangzhou-159_eggplant-1");
  assert.equal(guangzhou.form, "矮瓜");
  assert.equal(guangzhou.placeName, "广州");
  assert.equal(guangzhou.group, "粤语");
  assert.equal(lexiconSearch.matchField(guangzhou, "茄子"), "concept");
});

test("词形里含有检索词的记录也会返回", () => {
  const results = lexiconSearch.search(index, { query: "茄子" });
  const tomato = results.find(record => record.id === "Changsha-160_tomato-2");
  assert.equal(tomato.concept, "番茄");
  assert.equal(tomato.form, "洋茄子");
  assert.equal(lexiconSearch.matchField(tomato, "茄子"), "form");
});

test("输入方言词可以反查概念、调查地和出处", () => {
  const results = lexiconSearch.search(index, { query: "矮瓜" });
  const record = results.find(item => item.id === "Guangzhou-159_eggplant-1");
  assert.equal(record.concept, "茄子");
  assert.equal(record.placeName, "广州");
  assert.equal(record.page, 80);
  assert.equal(record.sourceName, "北京大学《汉语方言词汇》");
  assert.equal(record.surveyPeriod, "1950年代");
  assert.equal(record.publishedYear, 1964);
  assert.equal(lexiconSearch.matchField(record, "矮瓜"), "form");
});

test("同一条词例用概念和方言词都能查回", () => {
  const byConcept = lexiconSearch.search(index, { query: "茄子" });
  const byForm = lexiconSearch.search(index, { query: "矮瓜" });
  const ids = new Set(byForm.map(record => record.id));
  const shared = byConcept.filter(record => ids.has(record.id));
  assert.deepEqual(shared.map(record => record.id).sort(), [
    "Guangzhou-159_eggplant-1",
    "hist-guangdongxinyu-mingqing-aigua"
  ]);
  assert.ok(shared.every(record => record.concept === "茄子" && record.form === "矮瓜"));
});

test("同地异称全部保留", () => {
  const results = lexiconSearch.search(index, { query: "茄子", group: "吴语" });
  assert.deepEqual(
    results.map(record => `${record.placeName}:${record.form}`),
    ["苏州:綠素", "苏州:茄子", "温州:茄如"]
  );
});

test("同形异义按概念分别保留", () => {
  const results = lexiconSearch.search(index, { query: "俺" });
  const concepts = [...new Set(results.map(record => record.concept))].sort();
  assert.deepEqual(concepts, ["咱们", "我", "我们"]);
});

test("简体和繁体都能命中同一批记录", () => {
  const simplified = lexiconSearch.search(index, { query: "绿素" });
  const traditional = lexiconSearch.search(index, { query: "綠素" });
  assert.deepEqual(simplified.map(record => record.id), traditional.map(record => record.id));
  assert.deepEqual(simplified.map(record => record.id), ["Suzhou-159_eggplant-1"]);

  const sunSimplified = lexiconSearch.search(index, { query: "太阳" });
  const sunTraditional = lexiconSearch.search(index, { query: "太陽" });
  assert.equal(sunSimplified.length, sunTraditional.length);
  assert.ok(sunSimplified.length > 0);
});

test("概念拼音可以检索", () => {
  const results = lexiconSearch.search(index, { query: "jiazi" });
  assert.equal(results.length, 22);
});

test("多个词同时出现时取交集", () => {
  const results = lexiconSearch.search(index, { query: "苏州 茄子" });
  assert.deepEqual(results.map(record => record.id), [
    "Suzhou-159_eggplant-1",
    "Suzhou-159_eggplant-2"
  ]);
});

test("时期筛选只返回该时期的记录", () => {
  const han = lexiconSearch.search(index, { query: "", era: "汉代" });
  // 汉代词例条数随文献扩充变化，按数据推导，不写死数字。
  const hanExpected = payload.records.filter(record => record.era === "汉代" && record.type === "historical");
  assert.ok(hanExpected.length > 0);
  assert.equal(han.length, hanExpected.length);
  assert.ok(han.every(record => record.era === "汉代" && record.type === "historical"));

  const modern = lexiconSearch.search(index, { query: "茄子", era: "近现代" });
  assert.equal(modern.length, 20);
  assert.ok(modern.every(record => record.type === "survey"));
  assert.equal(modern.filter(record => record.concept === "茄子").length, 19);
});

test("方言区筛选只返回该分区的记录", () => {
  const wu = lexiconSearch.search(index, { query: "茄子", group: "吴语" });
  assert.equal(wu.length, 3);
  assert.ok(wu.every(record => record.group === "吴语"));
});

test("筛选后总数与实际记录一致", () => {
  const results = lexiconSearch.search(index, { query: "茄子", group: "吴语", era: "近现代" });
  const expected = payload.records.filter(record => {
    const place = payload.places.find(item => item.id === record.place);
    return record.concept === "茄子" && record.era === "近现代" && place.group === "吴语";
  });
  assert.equal(results.length, expected.length);
  assert.deepEqual(
    results.map(record => record.id).sort(),
    expected.map(record => record.id).sort()
  );
});

test("没有字形的记录仍可按音标和概念检索", () => {
  const results = lexiconSearch.search(index, { query: "kʰu³¹" });
  const record = results.find(item => item.id === "Chengdu-573_benddown-1");
  assert.equal(record.form, "");
  assert.equal(record.written, false);
  assert.equal(record.concept, "蹲");
});

test("调查地的简体和繁体写法都能命中", () => {
  const simplified = lexiconSearch.search(index, { query: "扬州", era: "近现代" });
  const traditional = lexiconSearch.search(index, { query: "揚州", era: "近现代" });
  // 全时期检索还会匹配东汉的“扬州·吴会”。
  const all = query => lexiconSearch.search(index, {query}).map(r => r.id);
  assert.deepEqual(all("扬州"), all("揚州"));
  const history = payload.records.filter(r=>r.place === "donghan-yang-wu").map(r=>r.id);
  assert.ok(history.length > 0 && history.every(id => all("扬州").includes(id)));
  assert.equal(simplified.length, 1028);
  assert.deepEqual(simplified.map(record => record.id), traditional.map(record => record.id));
  assert.ok(simplified.every(record => record.placeId === "Yangzhou"));
  assert.equal(simplified[0].placeName, "扬州");
  assert.equal(simplified[0].placeNameUpstream, "揚州");
  assert.equal(lexiconSearch.matchField(simplified[0], "扬州"), "place");
});

test("只有缺字占位符的记录不进入词形索引", () => {
  const results = lexiconSearch.search(index, { query: "囗" });
  assert.equal(results.length, 433);
  assert.ok(results.every(record => /[\u4e00-\u9fff]/.test(record.form.replace(/[囗□!]/g, ""))));
});

test("结果超过 40 条时可以连续加载到最后", () => {
  const results = lexiconSearch.search(index, { query: "苏州" });
  assert.ok(results.length > 80);
  assert.equal(lexiconSearch.PAGE_SIZE, 40);
  assert.equal(lexiconSearch.page(results, 0).length, 40);
  assert.equal(lexiconSearch.page(results, 40).length, 40);
  assert.equal(lexiconSearch.page(results, results.length).length, 0);

  const loaded = [];
  for (let offset = 0; offset < results.length; offset += lexiconSearch.PAGE_SIZE) {
    loaded.push(...lexiconSearch.page(results, offset));
  }
  assert.equal(loaded.length, results.length);
  assert.deepEqual(loaded.map(record => record.id), results.map(record => record.id));
});

test("空查询返回全部记录并保持稳定排序", () => {
  const all = lexiconSearch.search(index, {});
  assert.equal(all.length, payload.records.length);
  const again = lexiconSearch.search(index, { query: "" });
  assert.deepEqual(again.map(record => record.id), all.map(record => record.id));
});

test("索引提供筛选选项和数据出处", () => {
  assert.deepEqual(index.eras, payload.eras);
  assert.ok(index.groups.includes("官话"));
  assert.ok(index.groups.includes("吴语"));
  assert.ok(index.groups.includes("历史区域词"));
  assert.deepEqual(index.examples, ["茄子", "老虎", "甘薯", "太阳", "月亮", "家公"]);
  assert.equal(index.meta.upstream.version, "v5.1");
});

test("汇总给出概念数和调查地数", () => {
  const eggplant = lexiconSearch.summarize(lexiconSearch.search(index, { query: "茄子" }));
  assert.equal(eggplant.concepts, 3);
  assert.equal(eggplant.places, 21);
  const homograph = lexiconSearch.summarize(lexiconSearch.search(index, { query: "俺" }));
  assert.equal(homograph.concepts, 3);
  assert.equal(homograph.places, 2);
});

const supplement = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "survey-supplement.json"), "utf8"));
const merged = lexiconSearch.createIndex(lexiconSearch.combine(payload, supplement));

test("跨来源同地点计一次，地点与简繁词形返回同一南京原记录", () => {
  const q = record => record.originalId === "Nanjing-153_knee-2";
  const byPlace = lexiconSearch.search(merged, {query:"南京"}).find(q);
  const byForm = lexiconSearch.search(merged, {query:"波罗盖"}).find(q);
  assert.ok(byPlace && byForm);
  assert.equal(byForm, byPlace);
  assert.equal(lexiconSearch.search(merged, {query:"波羅蓋"}).find(q), byPlace);
  assert.equal(lexiconSearch.search(merged, {query:"Nanjing-153_knee-2"}).find(q), byPlace);
  assert.equal(byPlace.sourceId, "liu2007");
  assert.equal(byPlace.page, "");
  assert.equal(byPlace.sourceLine, 1552);
  assert.equal(byPlace.conceptId, "liu2007:153_knee");
  assert.equal(byPlace.concept, "膝");
  assert.equal(byPlace.surveyPeriod, "未注明");
  assert.equal(byPlace.publishedYear, 2007);
  const modern = lexiconSearch.search(merged, {era:"近现代"});
  assert.equal(modern.length, 22361);
  assert.deepEqual(lexiconSearch.summarize(modern), {places:25, concepts:1022, characters:0});
  assert.equal(lexiconSearch.search(merged, {placeId:"Suzhou"}).length, 1272);
  assert.equal(lexiconSearch.search(merged, {sourceId:"liu2007"}).length, 4302);
  assert.equal(lexiconSearch.search(merged, {area:"平话"}).length, 203);
  assert.equal(lexiconSearch.search(merged, {group:"徽语",query:"细人家"})[0].placeName, "绩溪");
});

test("同名异地可按 ID 分开，跨表同名概念保留各自标识", () => {
  const clone = {...supplement.places.find(p => p.id === "Nanjing"), id:"other"};
  const row = merged.records.find(r => r.originalId === "Nanjing-153_knee-2");
  const synthetic = lexiconSearch.createIndex({
    eras: ["近现代"], concepts: [], meta: {},
    places: [{...clone, id:"Nanjing"}, clone],
    records: [{...row, place:"Nanjing"}, {...row, id:"other-record", place:"other"}]
  });
  assert.equal(lexiconSearch.summarize(lexiconSearch.search(synthetic, {query:"南京"})).places, 2);
  assert.equal(lexiconSearch.search(synthetic, {placeId:"other"}).length, 1);
  const sun = lexiconSearch.search(merged, {placeId:"Beijing", query:"太阳"});
  assert.ok(sun.some(r => r.conceptId === "1_sun"));
  assert.ok(sun.some(r => r.conceptId === "liu2007:133_sun"));
  assert.ok(!lexiconSearch.search(merged, {sourceId:"liu2007", query:"狮子"}).some(r => r.concept === "虱子"));
});

test("历史词例按地名与义项检索，同段的其他词形不串入", () => {
  const find = (query, era = "魏晋南北朝") => lexiconSearch.search(merged, {query, era});
  const kin = find("家公");
  assert.deepEqual(kin, find("外公"));
  assert.deepEqual(kin, find("外祖父"));
  assert.deepEqual(kin.map(r => r.scope), ["河北士人", "江南田里間"]);
  assert.equal(find("河北 家母").length, 1);
  assert.equal(find("家公", "汉代").length, 0);
  assert.equal(find("家公 家母").length, 0);
  assert.equal(find("金陵").length, 0);
  assert.equal(find("焉").length, 0);
  assert.deepEqual(find("字").map(r => r.concept).sort(), ["本名", "表字"]);
  assert.equal(find("字 本名")[0].form, "字");
  assert.equal(find("字 表字")[0].form, "字");
  assert.deepEqual(find("於菟", "汉代"), find("於䖘", "汉代"));
  assert.equal(find("伯都", "汉代")[0].unlocated, true);
  assert.equal(find("朝时 广西", "宋代")[0].concept, "早晨");
  assert.equal(find("番薯", "明清").length, 1);
  assert.equal(find("甘薯", "明清").length, 2);
  assert.equal(find("甘藷", "明清")[0].unlocated, true);
  assert.equal(find("荷包茄", "明清")[0].concept, "茄子（东莞圆茄）");
});

test("不同整理版并列回查，独立文献各保留一条落苏记载", () => {
  const song = {query: "落苏", era: "宋代"};
  const records = lexiconSearch.search(merged, song);
  assert.equal(records.length, 2);
  assert.deepEqual(records, lexiconSearch.search(merged, {...song, query: "落蘇"}));
  const wang = lexiconSearch.search(merged, {...song, sourceId:"wang"});
  assert.equal(wang.length, 1);
  assert.match(wang[0].locator, /卷十/);
  assert.match(wang[0].sourceUrl, /卷10/);
  assert.match(wang[0].parallels[0].url, /卷九/);
  assert.match(wang[0].quote, /乃稱茄為落蘇/);
  assert.equal(lexiconSearch.search(merged, {...song, sourceId:"lu"})[0].historyId, "song-wu");
});

test("全量归集以调查地 ID 为准，跨来源同一地的全部命中保持检索顺序", () => {
  const records = lexiconSearch.search(merged, {query: "太阳"});
  const view = lexiconSearch.distribution(records, []);
  assert.equal(view.total, 48);
  assert.equal(view.points, 25);
  assert.equal(view.unmapped.size, 0);
  const changsha = view.groups.get("survey:Changsha").records;
  assert.deepEqual(changsha, records.slice(45));
  assert.deepEqual(changsha.map(r => r.sourceId), ["beida1964", "beida1964", "liu2007"]);
  const second = {...records[0], placeId: "other"};
  const missing = {...records[0], longitude: null};
  const alternate = lexiconSearch.distribution([records[0], second, missing], []);
  assert.equal(alternate.points, 2);
  assert.deepEqual([...alternate.unmapped], [missing]);
});

test("历史词例按同一时期的区域归集，待考、城址和异期同名都不生成点或面", () => {
  const records = lexiconSearch.search(merged, {era: "汉代", query: "老虎"});
  const area = {id: "han-huai", kind: "region", coordinates: [[33,116], [30,118], [28,114]]};
  const eras = [{name: "汉代", records: [area, {id: "han-chen", kind: "site", coordinates: [32,115]}]}];
  const view = lexiconSearch.distribution(records, eras);
  assert.equal(view.total, 4);
  assert.equal(view.points, 0);
  assert.equal(view.regions, 1);
  assert.deepEqual(view.groups.get("region:han-huai").records.map(r => r.form).sort(), ["於䖘", "李耳"]);
  assert.deepEqual([...view.unmapped].map(r => r.form).sort(), ["伯都", "李父"]);
  assert.equal(lexiconSearch.distribution(records, [{...eras[0], name: "宋代"}]).unmapped.size, 4);
});

// —— 拼音与音标近音检索：旁挂索引 data/pinyin-index.js，由 analysis/build_pinyin.py 生成 ——
// 索引缺席（或显式传 pinyin: null）时，检索行为必须与从前逐字一致。
const pinyinSource = JSON.parse(
  fs.readFileSync(path.join(__dirname, "..", "data", "pinyin-index.js"), "utf8")
    .split("=", 2)[1]
    .trim()
    .replace(/;$/, "")
);
const combinedPayload = lexiconSearch.combine(payload, supplement);
const pinyinIndex = lexiconSearch.createIndex(combinedPayload, {pinyin: pinyinSource});
const pinyinTools = pinyinIndex.records.find(record => record.pinyinTools).pinyinTools;

test("没有拼音索引时检索行为与从前完全一致", () => {
  assert.equal("pinyinTexts" in merged.records[0], false);
  assert.equal(lexiconSearch.search(merged, {query: "qiezi"}).length, 0);
  assert.equal(lexiconSearch.matchField(merged.records[0], "luosu"), "");
  // 有索引时原始检索域一个字都不变，拼音只做旁挂。
  assert.ok(merged.records.every((record, i) => record.haystack === pinyinIndex.records[i].haystack));
  // 显式关闭与没有索引等价。
  const off = lexiconSearch.createIndex(combinedPayload, {pinyin: null});
  assert.equal(lexiconSearch.search(off, {query: "qiezi"}).length, 0);
});

test("词形拼音：luosu 命中落蘇、囉唆、包羅粟", () => {
  const plain = lexiconSearch.search(merged, {query: "luosu"});
  const hits = lexiconSearch.search(pinyinIndex, {query: "luosu"});
  assert.equal(plain.length, 2);
  assert.equal(hits.length, 4);
  assert.deepEqual(hits.map(record => `${record.form}@${record.placeName}`), [
    "落蘇@杭州一带",
    "落蘇@吴地",
    "囉唆@梅县",
    "包羅粟@温州"
  ]);
  const byPinyin = hits.filter(record => lexiconSearch.matchField(record, "luosu") === "formPinyin");
  assert.equal(byPinyin.length, 2);
  assert.ok(byPinyin.every(record => record.pinyinTexts.formPinyin.includes("luosu")));
});

test("概念拼音：qiezi 命中各地对「茄子」的说法", () => {
  assert.equal(lexiconSearch.search(merged, {query: "qiezi"}).length, 0);
  const hits = lexiconSearch.search(pinyinIndex, {query: "qiezi"});
  assert.equal(hits.length, 24);
  const guangzhou = hits.find(record => record.id === "Guangzhou-159_eggplant-1");
  assert.equal(guangzhou.form, "矮瓜");
  assert.equal(lexiconSearch.matchField(guangzhou, "qiezi"), "conceptPinyin");
  assert.ok(guangzhou.pinyinTexts.conceptPinyin.includes("qiezi"));
});

test("调查地拼音：nanjing 只靠拼音多出 34 条", () => {
  const hits = lexiconSearch.search(pinyinIndex, {query: "nanjing"});
  assert.equal(hits.length, 267);
  const byPlace = hits.filter(record => lexiconSearch.matchField(record, "nanjing") === "placePinyin");
  assert.equal(byPlace.length, 34);
  assert.ok(byPlace.every(record => record.pinyinTexts.placePinyin.includes("nanjing")));
  assert.ok(byPlace.some(record => record.placeName === "南京"));
});

test("首字母：nj 命中拼音首字母串", () => {
  const hits = lexiconSearch.search(pinyinIndex, {query: "nj"});
  const byInitial = hits.filter(record => lexiconSearch.matchField(record, "nj") === "pinyinInitial");
  assert.ok(byInitial.length > 0);
  assert.ok(byInitial.every(record => record.initialText.includes("nj")));
  assert.equal(pinyinTools.initials("南京"), "nj");
  assert.equal(pinyinTools.useInitials, true);
});

test("ü 折叠：lusu 命中綠素", () => {
  assert.deepEqual(pinyinSource.pinyinFold, [["v", "u"]]);
  assert.equal(pinyinTools.text("綠素"), "lusu");
  const hits = lexiconSearch.search(pinyinIndex, {query: "lusu"});
  assert.deepEqual(hits.map(record => record.id), ["Suzhou-159_eggplant-1"]);
  assert.equal(lexiconSearch.matchField(hits[0], "lusu"), "formPinyin");
});

test("占位符 囗□ 不产生读音", () => {
  assert.equal(pinyinSource.skip, "囗□");
  assert.equal(pinyinTools.text("囗"), "");
  assert.equal(pinyinTools.text("□"), "");
  assert.equal("囗" in pinyinSource.chars, false);
  assert.equal("□" in pinyinSource.chars, false);
});

test("音标近音规则表：送气、卷舌、清浊、前后鼻音一律归并", () => {
  assert.equal(pinyinTools.useNear, true);
  const table = [
    ["tʂʰi", "ti"],       // 送气 + 卷舌并入 t
    ["tɕʰi", "ti"],       // 送气 + 舌面并入 t
    ["naŋ", "nan"],       // 后鼻音并入前鼻音
    ["tʰu⁵¹", "tu"],      // 送气与五度声调全部丢弃
    ["ʂʅ", "sɨ"],         // 卷舌擦音与舌尖元音归一
    ["kʰu³¹", "ku"],
    ["nan³⁵ʐən⁰", "nansən"],
    ["ɕi", "si"],
    ["ʦɿ", "tɨ"],
    ["ʔ", "ʔ"]            // 喉塞音单字不进近音检索
  ];
  for (const [input, expected] of table) {
    assert.equal(pinyinTools.near(input), expected, input);
  }
});

test("音标近音：naŋ 命中北京「男人」", () => {
  const hits = lexiconSearch.search(pinyinIndex, {query: "naŋ"});
  const man = hits.find(record => record.id === "Beijing-401_man-1");
  assert.ok(man);
  assert.equal(man.ipa, "nan³⁵ʐən⁰");
  assert.equal(man.placeName, "北京");
  assert.equal(lexiconSearch.matchField(man, "naŋ"), "readingNear");
  assert.equal(lexiconSearch.search(merged, {query: "naŋ"}).some(record => record.id === man.id), false);
});

test("过短的检索词不启用拼音与近音", () => {
  assert.equal(pinyinTools.minLength, 2);
  assert.equal(lexiconSearch.search(merged, {query: "z"}).length, lexiconSearch.search(pinyinIndex, {query: "z"}).length);
  assert.equal(lexiconSearch.search(merged, {query: "ʔ"}).length, lexiconSearch.search(pinyinIndex, {query: "ʔ"}).length);
});

test("默认读取全局 ATLAS_PINYIN", () => {
  const previous = globalThis.ATLAS_PINYIN;
  try {
    globalThis.ATLAS_PINYIN = pinyinSource;
    const auto = lexiconSearch.createIndex(combinedPayload);
    assert.equal(lexiconSearch.search(auto, {query: "qiezi"}).length, 24);
  } finally {
    if (previous === undefined) delete globalThis.ATLAS_PINYIN;
    else globalThis.ATLAS_PINYIN = previous;
  }
});
