/* Published edits are separate from reproducible research data. Keys use source IDs. */
(() => {
  "use strict";
  const palette = {
    mandarin: "#E69F00", jin: "#8C510A", wu: "#0072B2", hui: "#56B4E9",
    gan: "#009E73", xiang: "#CC79A7", min: "#F0E442", yue: "#D55E00",
    hakka: "#117733", ping: "#882255", danzhou: "#332288", xianghua: "#44AA99",
    junhua: "#999933", changliu: "#DDCC77", danjia: "#88CCEE", mai: "#AA4499"
  };
  const controls = {
    zoomApply:"map.zoomApply", zoomIn:"+", zoomOut:"−", resetMap:"map.resetLabel",
    layerPanelToggle:"map.layersTitle", reconLocate:"定位", locateTrack:"定位",
    goCompare:"年代比较 ↓", exitSearch:"map.exitSearchLabel", allResultEras:"search.allEras",
    backToResults:"search.backToResults", exitResults:"search.exitResults",
    clearSearch:"search.clearLabel", placeReset:"search.placeResetLabel", exportCsv:"search.exportCsv.label",
    legendSelectAll:"map.selectAllLabel", legendInvertSelection:"map.invertSelectionLabel",
    showOnMap:"search.showOnMap", showUnlocated:"search.showUnlocated", feedback:"feedback.label",
    showDistribution:"search.showDistribution", loadEarlier:"search.loadEarlier", loadMore:"search.loadMore",
    navCompare:"方言变迁", navSearch:"查一个词", navSources:"资料来源",
    largeLegend:"放大图例", focusMap:"专注看图", playEras:"播放年代", returnMap:"回到地图"
  };
  const labels = {
    compareHeading:"年代比较", currentEra:"地图年代", otherEra:"对照年代",
    soundHeading:"同地字音对照", soundLocation:"调查地", soundType:"比较项目",
    atlasEnglish:"Atlas of Chinese Dialects",
    modeSource:"文献原图", reconPoints:"城邑记载点", reconMoves:"迁徙路线", modelToggle:"语料点",
    modelHeading:"方言变迁", modelPointsTitle:"语料点", modelBlanksTitle:"待核实的地点",
    modelUnplacedTitle:"范围不明的记载", modelCommentariesTitle:"古人评音",
    compareWords:"比较历代说法", archiveWords:"历代读音与说法",
    modelHint:"当前显示综合重建，汇集历代文献中的方言分区。",
    sourceHint:"当前显示文献原图，可逐条查看当期记载。"
  };
  const storageKey = "dialect-editor-v1:" + new URL(".", document.baseURI).pathname;
  const validURL = value => {
    try { return /^https?:\/\//i.test(value) && !!new URL(value).hostname; }
    catch { return false; }
  };
  function parse(text) {
    const value = JSON.parse(text, (k,v) => {
      if (["__proto__","prototype","constructor"].includes(k)) throw Error("无效字段");
      return v;
    });
    if (value?.version !== 1 || !value.edits || Array.isArray(value.edits) ||
        typeof value.edits !== "object") throw Error("不是方言地图的编辑文件");
    for (const [id, row] of Object.entries(value.edits)) {
      if (!id.includes(":") || !row || typeof row !== "object" || Array.isArray(row)) throw Error("条目格式不正确");
      for (const [key,v] of Object.entries(row)) {
        if (!["string","number","boolean"].includes(typeof v)) throw Error("字段格式不正确");
        if (["url","href","extUrl"].includes(key) && v && !validURL(v)) throw Error("请填写完整网页链接");
        if (key === "color" && !/^#[\da-f]{6}$/i.test(v)) throw Error("颜色格式错误");
      }
    }
    return value;
  }
  function pick(target, patch, fields) {
    if (patch) for (const k of fields.split(" ")) if (Object.hasOwn(patch,k)) target[k] = patch[k];
    return target;
  }
  function collection(list, edits, prefix, fields) {
    const rows = list.map((r,i) => ({ ...r, key:String(i) }));
    for (const k of Object.keys(edits)) {
      if (k.startsWith(prefix+":new-")) rows.push({key:k.slice(prefix.length+1)});
    }
    return rows.map(r => pick({...r}, edits[prefix+":"+r.key],fields+" hidden order"))
      .filter(r => !r.hidden).sort((a,b) => (a.order ?? 100) - (b.order ?? 100));
  }
  function copyOf(copy, edits) {
    function visit(node, path) {
      for (const [k,v] of Object.entries(node)) {
        const key = path ? path+"."+k : k;
        if (typeof v === "object" && v && !Array.isArray(v)) visit(v,key);
        if (typeof v === "string" && edits["copy:"+key]?.text && key !== "feedback.repo") {
          node[k] = edits["copy:"+key].text;
        }
      }
    }
    visit(copy,"");
    for (const [key, row] of Object.entries(edits)) {
      if (key.startsWith("button:") && row.label) {
        const path = controls[key.slice(7)];
        if (path?.includes(".")) {
          const parts = path.split("."), last = parts.pop();
          parts.reduce((a,k) => a[k],copy)[last] = row.label;
        }
      }
    }
    for (const layer of copy.layers) {
      const patch = edits["layer:"+layer.id];
      pick(layer,patch,"label hint");
      const kind = layer.id.replace(/^history-/,"");
      if (patch?.label && kind in copy.map.legendGroups) copy.map.legendGroups[kind] = patch.label;
    }
    copy.sources = collection(copy.sources,edits,"ref","name url");
    copy.footer.links = collection(copy.footer.links,edits,"link","label href");
    for (const [parent,key,prefix] of [[copy.about,"paragraphs","para"],[copy.search,"quickWords","quick"]]) {
      parent[key] = collection(parent[key].map(text=>({text})),edits,prefix,"text").map(r=>r.text);
    }
    return copy;
  }

  function corpus(raw, edits) {
    const keys = Object.keys(edits);
    if (!keys.some(k => /^(word|place|source|node):/.test(k))) return raw;
    const places = new Map(raw.places.map(p => [p.id,{...p}]));
    const sources = {...raw.sources};
    const records = raw.records.slice();
    for (const key of keys) {
      const patch = edits[key], id = key.slice(key.indexOf(":")+1);
      if (key.startsWith("source:")) {
        sources[id] = pick({modern:true,...sources[id]},patch,"name detail url locator surveyPeriod publishedYear edition");
      }
      if (key.startsWith("place:")) {
        places.set(id,pick(places.get(id) || {id,kind:"survey"},patch,
          "name longitude latitude province group region subregion sub precision atlasGroup"));
      }
      if (key.startsWith("word:new-") && !patch.hidden) {
        records.push({id, type:patch.type,era:patch.era,ext:patch.type==="survey",written:true});
      }
    }
    const renamed = new Map();
    for (const id of Object.keys(palette)) {
      const name = window.DIALECT_ATLAS?.meta.legend.find(g=>g.id===id)?.name;
      if (name) renamed.set(name,id);
    }
    for (const place of places.values()) {
      const g = renamed.get(place.atlasGroup || place.group);
      if (!g) continue;
      const a = g+":"+place.region, b = a+":"+place.subregion;
      for (const [id,field] of [["g:"+g,place.atlasGroup?"atlasGroup":"group"],["a:"+a,"region"],
        ["b:"+b,"subregion"],["s:"+b+":"+place.sub,"sub"]]) {
        if (edits["node:"+id]?.name) place[field] = edits["node:"+id].name;
      }
    }
    const result = [];
    for (const item of records) {
      const patch = edits["word:"+item.id];
      if (!patch) { result.push(item); continue; }
      if (patch.hidden || !places.has(patch.place || item.place) || !sources[patch.source || item.source]) continue;
      const row = pick({...item},patch,"form concept ipa note quote date scope source place sourceForm page glossText locatorText confidenceText extUrl entry");
      if (row.type === "historical") row.historyId = row.place;
      if (row.form !== item.form) {
        row.formKey = row.form;
        row.formAliases = [];
        row.written = !!row.form;
      }
      if (row.concept !== item.concept) { delete row.conceptId; row.aliases = []; }
      if (row.source !== item.source) { delete row.anchor; delete row.sourceLine; }
      result.push(row);
    }
    return {...raw,records:result,sources,places:[...places.values()]};
  }

  function reconstruction(data, edits, sim = false) {
    for (const area of data.areas) {
      const patch = edits["area:"+area.id];
      if (patch?.color) area.color = patch.color;
      if (patch?.name) area.name = patch.name;
      const rows = sim ? {xihan:area} : area.periods;
      for (const [pid,row] of Object.entries(rows)) {
        if (patch?.[pid]) row.displayName = patch[pid];
      }
    }
    for (const period of data.periods || []) {
      const label = edits["period:"+period.id]?.name;
      if (label) period.display = period.name = label;
    }
    for (const [id,source] of Object.entries(data.sources || {})) {
      const patch = edits["book:"+id];
      if (patch && Array.isArray(source)) data.sources[id] = [patch.name || source[0],patch.url || source[1]];
    }
    return data;
  }
  window.EditorCore = {parse,validURL,copyOf,corpus,reconstruction,collection,storageKey,pick,palette,controls,labels};
})();
