/*
 * 近现代分区核对面板：层级浏览、选区详情、县级记录与来源追溯。
 *
 * 数据来自 data/dialect-atlas.js；地图交互与县级边界由 map.js 的 atlasMap.dialect API 提供。
 * 面板只读取数据、更新 DOM，不直接改地图图层。
 */
(() => {
  "use strict";

  const atlas = window.DIALECT_ATLAS;
  const api = window.atlasMap && window.atlasMap.dialect;
  const panel = document.getElementById("dialectPanel") || document.getElementById("dialect");
  if (!atlas || !api || !panel) return;

  const dock = document.getElementById("dialectDock");
  const dockLevel = document.getElementById("dialectDockLevel");
  const dockTitle = document.getElementById("dialectDockTitle");
  const dockMeta = document.getElementById("dialectDockMeta");
  const dockStatus = document.getElementById("dialectDockStatus");
  const eraNote = document.getElementById("dialectEraNote");
  const search = document.getElementById("dialectSearch");
  const searchClear = document.getElementById("dialectSearchClear");
  const tree = document.getElementById("dialectTree");
  const detail = document.getElementById("dialectDetail");
  const casesBox = document.getElementById("dialectCases");
  const qualityBox = document.getElementById("dialectQuality");
  const provenance = document.getElementById("dialectProvenance");

  const nodes = new Map(atlas.nodes.map(node => [node.id, node]));
  const units = new Map(atlas.units.map(unit => [unit.id, unit]));
  const groups = atlas.nodes.filter(node => node.level === "group");
  const colors = new Map(atlas.meta.legend.map(item => [item.id, item.color]));
  const sources = atlas.meta.sources || {};
  const counts = atlas.meta.counts || {};
  const modernIndex = (window.ATLAS_DATA?.eras || []).findIndex(era => era.name === "近现代");

  const FLAG_LABELS = {
    "sub-missing": "原表无小片",
    "duplicated-row": "原表重复行",
    "group-field-anomaly": "大区字段异常",
    "code-mismatch": "县码与边界不一致",
    "province-code-conflict": "县码省前缀冲突",
    "missing-code": "缺县码",
    "no-geometry": "没有边界几何",
    "ambiguous-geometry": "边界匹配不唯一",
    "geometry-error": "边界处理失败"
  };
  const MATCH_LABELS = { code: "按县码匹配", name: "按省+市+县名匹配", none: "未匹配" };
  const CASE_KIND_LABELS = {
    "cross-province": "跨行政界",
    "multi-dialect-county": "一县多方言",
    "range-gap": "范围外记录",
    "county-only": "只有县级记录"
  };
  const LEVEL_SHORT = { group: "大区", area: "区", branch: "片", sub: "小片" };

  let state = api.state;
  let query = "";
  let searchTimer = 0;
  let lastTreeKey = "";
  let lastDetailKey = "";
  let lastDockKey = "";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function safeUrl(url) {
    return /^https?:\/\//i.test(String(url || "")) ? String(url) : "";
  }

  function number(value) {
    return Number(value || 0).toLocaleString("zh-CN");
  }

  function colorOf(groupId) {
    return colors.get(groupId) || "#8c8375";
  }

  function groupNodeOf(node) {
    return nodes.get(`g:${node.groupId}`) || node;
  }

  function flagLabel(flag) {
    return FLAG_LABELS[flag] || flag;
  }

  function badge(text, tone) {
    return el("span", `dialect-badge${tone ? ` is-${tone}` : ""}`, text);
  }

  function sourceYears(ids) {
    const years = [];
    if (ids.includes("atlas2012")) years.push("2012 地图集");
    if (ids.includes("sinitic2011")) years.push("2011 范围");
    if (ids.includes("zenodo2025")) years.push("2025 数据集");
    return years.join(" · ");
  }

  function link(url, text, className) {
    const href = safeUrl(url);
    if (!href) return null;
    const anchor = el("a", className || "", text);
    anchor.href = href;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    return anchor;
  }

  function sourceCard(id) {
    const source = sources[id];
    if (!source) return null;
    const card = el("article", "dialect-source");
    card.dataset.source = id;
    const head = el("div", "dialect-source-head");
    head.append(el("strong", "", source.name));
    const year = source.year || source.datasetYear;
    if (year) head.append(el("span", "dialect-source-year", `${year} 年`));
    card.append(head);
    const meta = [];
    if (source.creator) meta.push(source.creator);
    if (source.author) meta.push(source.author);
    if (source.compiler) meta.push(source.compiler);
    if (source.publisher) meta.push(source.publisher);
    if (source.license) meta.push(source.license);
    if (meta.length) card.append(el("p", "dialect-source-meta", meta.join(" · ")));
    if (source.note) card.append(el("p", "dialect-source-note", source.note));
    const actions = el("div", "dialect-source-links");
    const sourceLink = link(source.url, source.kind === "range" ? "Wikimedia 文件页" : "来源页");
    if (sourceLink) actions.append(sourceLink);
    const licenseLink = link(source.licenseUrl, "许可全文");
    if (licenseLink) actions.append(licenseLink);
    const datasetLink = id === "zenodo2025"
      ? link("https://zenodo.org/records/15897647/files/county-records.csv", "原始 TSV")
      : null;
    if (datasetLink) actions.append(datasetLink);
    if (actions.childNodes.length) card.append(actions);
    return card;
  }

  function sourceSection(ids) {
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "资料来源"));
    const grid = el("div", "dialect-source-grid");
    ids.forEach(id => {
      const card = sourceCard(id);
      if (card) grid.append(card);
    });
    section.append(grid);
    return section;
  }

  function nodeButton(node, options = {}) {
    const button = el("button", "dialect-node");
    button.type = "button";
    button.dataset.nodeId = node.id;
    const dot = el("i", "dialect-dot");
    dot.style.background = colorOf(node.groupId);
    const copy = el("span", "dialect-node-copy");
    copy.append(el("strong", "", node.name));
    const metaParts = [node.levelLabel || LEVEL_SHORT[node.level] || ""];
    if (node.stats) metaParts.push(`${number(node.stats.units)} 个单位`);
    if (node.level === "group") {
      metaParts.push(node.rangeStatus === "own" ? "范围 + 县级" : "仅县级");
    }
    copy.append(el("span", "", metaParts.filter(Boolean).join(" · ")));
    button.append(dot, copy);
    if (node.level === "group") {
      button.append(badge(node.rangeStatus === "own" ? "有范围" : "无范围", node.rangeStatus === "own" ? "range" : "muted"));
    }
    if (state.selectedNodeId === node.id) button.classList.add("is-active");
    button.addEventListener("click", () => {
      api.selectNode(node.id, { fit: true, scale: state.scale });
      resetSearch();
    });
    return button;
  }

  function unitButton(unit) {
    const button = el("button", "dialect-unit-row");
    button.type = "button";
    button.dataset.unitId = unit.id;
    const copy = el("span", "dialect-unit-copy");
    copy.append(el("strong", "", unit.name));
    copy.append(el("span", "", `${unit.province}${unit.city === unit.province ? "" : ` · ${unit.city}`}`));
    button.append(copy);
    const badges = el("span", "dialect-unit-badges");
    badges.append(badge(unit.precision, "muted"));
    if (unit.multiGroup) badges.append(badge(`${unit.groupIds.length} 种方言`, "multi"));
    if (!unit.geometry) badges.append(badge("无边界", "warn"));
    button.append(badges);
    if (state.selectedUnitId === unit.id) button.classList.add("is-active");
    button.addEventListener("click", () => {
      api.selectUnit(unit.id, { fit: true });
      resetSearch();
    });
    return button;
  }

  function pathFor(node) {
    const chain = [];
    let current = node;
    while (current) {
      chain.unshift(current);
      current = current.parentId ? nodes.get(current.parentId) : null;
    }
    return chain;
  }

  function renderPath(node) {
    const path = el("nav", "dialect-path", "");
    path.setAttribute("aria-label", "当前层级路径");
    pathFor(node).forEach((item, index) => {
      if (index) path.append(el("span", "dialect-path-sep", "/"));
      const button = el("button", "dialect-path-button", item.name);
      button.type = "button";
      button.dataset.nodeId = item.id;
      if (item.id === node.id) button.setAttribute("aria-current", "page");
      button.addEventListener("click", () => {
        api.selectNode(item.id, { fit: true, scale: state.scale });
        resetSearch();
      });
      path.append(button);
    });
    return path;
  }

  function renderTreeStates() {
    if (!state.isModern) {
      const note = el("div", "dialect-empty");
      note.append(el("strong", "", "分区核对针对近现代层"));
      note.append(el("p", "", "当前地图显示的是历史时期。切到近现代后，才能点选范围或县级归属。"));
      if (modernIndex >= 0) {
        const button = el("button", "dialect-link-button", "切到近现代");
        button.type = "button";
        button.addEventListener("click", () => window.atlasMap.setEra(modernIndex));
        note.append(button);
      }
      tree.append(note);
      return;
    }

    if (query) {
      renderSearchResults();
      return;
    }

    tree.append(el("p", "dialect-tree-label", `方言大区 · ${groups.length}`));
    const groupList = el("div", "dialect-node-list");
    groups.forEach(node => groupList.append(nodeButton(node, { group: true })));
    tree.append(groupList);

    const selected = state.selectedNodeId ? nodes.get(state.selectedNodeId) : null;
    const selectedUnit = state.selectedUnitId ? units.get(state.selectedUnitId) : null;

    if (selected) {
      tree.append(el("p", "dialect-tree-label", "当前路径"));
      tree.append(renderPath(selected));
      const children = selected.childIds.map(id => nodes.get(id)).filter(Boolean);
      if (children.length) {
        const heading = el("p", "dialect-tree-label", `下辖${children[0].levelLabel || LEVEL_SHORT[children[0].level]}`);
        tree.append(heading);
        const list = el("div", "dialect-node-list");
        children.forEach(child => list.append(nodeButton(child)));
        tree.append(list);
      } else {
        const samples = (selected.samples || [])
          .map(sample => units.get(sample.unitId))
          .filter(Boolean);
        if (samples.length) {
          tree.append(el("p", "dialect-tree-label", "县名录（示例）"));
          const list = el("div", "dialect-unit-list");
          samples.forEach(unit => list.append(unitButton(unit)));
          tree.append(list);
        }
      }
    } else if (selectedUnit) {
      tree.append(el("p", "dialect-tree-label", "当前县"));
      const card = el("div", "dialect-current-unit");
      card.append(el("strong", "", selectedUnit.name));
      card.append(el("span", "", `${selectedUnit.province}${selectedUnit.city === selectedUnit.province ? "" : ` · ${selectedUnit.city}`}`));
      const groupsWrap = el("div", "dialect-group-chips");
      selectedUnit.groupIds.forEach(groupId => {
        const button = el("button", "dialect-group-chip", atlas.meta.legend.find(item => item.id === groupId)?.name || groupId);
        button.type = "button";
        button.style.borderColor = colorOf(groupId);
        button.addEventListener("click", () => {
          api.selectNode(`g:${groupId}`, { fit: true, scale: "range" });
          resetSearch();
        });
        groupsWrap.append(button);
      });
      card.append(groupsWrap);
      tree.append(card);
    } else {
      tree.append(el("p", "dialect-tree-hint", "点选地图上的示意范围，或在上方选择大区 / 搜索县名。"));
    }
  }

  function renderSearchResults() {
    const text = query.trim();
    const nodeHits = atlas.nodes
      .filter(node => node.name.includes(text))
      .slice(0, 9);
    const unitHits = atlas.units
      .filter(unit => unit.name.includes(text) || unit.city.includes(text) || unit.province.includes(text))
      .sort((left, right) => {
        const leftExact = left.name === text ? 0 : 1;
        const rightExact = right.name === text ? 0 : 1;
        return leftExact - rightExact || left.name.length - right.name.length || left.name.localeCompare(right.name, "zh-CN");
      })
      .slice(0, 18);

    tree.append(el("p", "dialect-tree-label", `“${text}”的匹配`));
    if (!nodeHits.length && !unitHits.length) {
      tree.append(el("p", "dialect-tree-hint", "没有匹配的方言区或县名。可以换用简体县名，例如“八步区”。"));
      return;
    }
    if (nodeHits.length) {
      tree.append(el("p", "dialect-tree-subhead", `方言层级 · ${nodeHits.length}`));
      const list = el("div", "dialect-node-list");
      nodeHits.forEach(node => list.append(nodeButton(node)));
      tree.append(list);
    }
    if (unitHits.length) {
      tree.append(el("p", "dialect-tree-subhead", `县级单位 · ${unitHits.length}`));
      const list = el("div", "dialect-unit-list");
      unitHits.forEach(unit => list.append(unitButton(unit)));
      tree.append(list);
    }
  }

  function renderBrowser() {
    const key = [state.isModern, state.selectedNodeId, state.selectedUnitId, query].join("|");
    if (key === lastTreeKey) return;
    lastTreeKey = key;
    tree.replaceChildren();
    renderTreeStates();
  }

  function resetSearch() {
    window.clearTimeout(searchTimer);
    query = "";
    if (search.value) search.value = "";
    lastTreeKey = "";
    renderBrowser();
  }

  function renderEraNote() {
    eraNote.replaceChildren();
    if (state.isModern) {
      eraNote.append(spanLine("当前地图：近现代层。全国视角显示 10 个示意范围；放大到 7 级或切换尺度后，显示 2,957 个县/市边界。"));
      return;
    }
    eraNote.append(spanLine("当前地图不是近现代层；下方核对仍针对近现代资料。"));
    if (modernIndex >= 0) {
      const button = el("button", "dialect-link-button", "切到近现代层");
      button.type = "button";
      button.addEventListener("click", () => window.atlasMap.setEra(modernIndex));
      eraNote.append(button);
    }
  }

  function spanLine(text) {
    return el("span", "", text);
  }

  function statGrid(items) {
    const grid = el("div", "dialect-stats");
    items.forEach(([value, label]) => {
      const cell = el("div", "dialect-stat");
      cell.append(el("strong", "", number(value)), el("span", "", label));
      grid.append(cell);
    });
    return grid;
  }

  function rangeStatusText(node) {
    if (node.rangeStatus === "own") return "有独立示意范围";
    if (node.rangeStatus === "parent") return "共用所属大区的示意范围";
    return "没有独立范围，只有县级归属";
  }

  function rangeBlock(node) {
    const section = el("section", "dialect-section-block dialect-range-block");
    section.append(el("h4", "", "范围与县级归属"));
    const status = el("p", "dialect-range-status");
    status.append(el("strong", "", rangeStatusText(node)), document.createTextNode("。"));
    if (node.rangeStatus !== "none") {
      status.append(document.createTextNode("2011 年 Wikimedia 英文示意图，按 22 个城市点薄板样条配准、0.02° 简化；属于示意级，不是调查边界。"));
    } else {
      status.append(document.createTextNode("该方言群在 2011 年示意图中没有单独色块；地图只显示县级记录，不把县名连成连续分布。"));
    }
    section.append(status);
    const match = node.stats && node.stats.rangeMatch;
    if (match && match.rate !== null) {
      const p = el("p", "dialect-range-match");
      p.append(
        document.createTextNode("按县治中心点核对："),
        el("b", "", `${Math.round(match.rate * 100)}%`),
        document.createTextNode(` 落在示意范围内（内 ${number(match.inside)}、外 ${number(match.outside)}、无中心或地级汇总 ${number(match.unknown)}）。`)
      );
      section.append(p);
    }
    return section;
  }

  function levelsBlock(node) {
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "可展示层级"));
    const chips = el("div", "dialect-badge-row");
    (node.availableLevels || []).forEach(level => chips.append(badge(level, "level")));
    section.append(chips);
    if (!node.availableLevels || !node.availableLevels.includes("小片")) {
      section.append(el("p", "dialect-note", "原始表没有更细的小片归属；不按县名或片名反推。"));
    }
    return section;
  }

  function gapsBlock(node) {
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "待补范围与口径"));
    const list = el("ul", "dialect-gaps");
    (node.gaps || []).forEach(gap => list.append(el("li", "", gap)));
    section.append(list);
    return section;
  }

  function childrenBlock(node) {
    const children = node.childIds.map(id => nodes.get(id)).filter(Boolean);
    if (!children.length) return null;
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", `下辖${children[0].levelLabel || LEVEL_SHORT[children[0].level]} · ${children.length}`));
    const list = el("div", "dialect-node-list is-compact");
    children.forEach(child => list.append(nodeButton(child)));
    section.append(list);
    return section;
  }

  function samplesBlock(node) {
    const samples = (node.samples || []).map(sample => units.get(sample.unitId)).filter(Boolean);
    if (!samples.length) return null;
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "县名录示例"));
    const list = el("div", "dialect-unit-list");
    samples.forEach(unit => list.append(unitButton(unit)));
    section.append(list);
    return section;
  }

  function renderNodeDetail(node) {
    const group = groupNodeOf(node);
    const article = el("article", "dialect-detail-card");
    article.dataset.detail = "node";
    article.dataset.nodeId = node.id;

    const head = el("header", "dialect-detail-head");
    head.append(el("p", "dialect-kicker", `${node.levelLabel || LEVEL_SHORT[node.level]} · ${group.name}`));
    head.append(el("h3", "", node.name));
    const badges = el("div", "dialect-badge-row");
    badges.append(badge(rangeStatusText(node), node.rangeStatus === "none" ? "muted" : "range"));
    badges.append(badge(`${sourceYears(node.sourceIds)}`, "source"));
    head.append(badges);
    article.append(head);

    const actions = el("div", "dialect-actions");
    const rangeButton = el("button", "dialect-action", "全国范围");
    rangeButton.type = "button";
    rangeButton.dataset.action = "scale-range";
    rangeButton.disabled = !node.rangeOwnerId;
    if (!node.rangeOwnerId) rangeButton.title = "该方言群没有独立范围几何";
    rangeButton.addEventListener("click", () => api.setScale("range"));
    const countyButton = el("button", "dialect-action is-primary", "县级归属");
    countyButton.type = "button";
    countyButton.dataset.action = "scale-county";
    countyButton.addEventListener("click", () => api.setScale("county"));
    const clearButton = el("button", "dialect-action", "清除选择");
    clearButton.type = "button";
    clearButton.addEventListener("click", () => api.clear());
    actions.append(rangeButton, countyButton, clearButton);
    article.append(actions);

    article.append(statGrid([
      [node.stats.records, "归属记录"],
      [node.stats.rows, "原始行"],
      [node.stats.units, "县级单位"],
      [node.stats.cities, "地级汇总"],
      [node.stats.multiGroupUnits, "多方言大区县"],
      [node.stats.provinces.length, "省级单位"]
    ]));

    if (node.stats.provinces.length) {
      const provinceBlock = el("section", "dialect-section-block");
      provinceBlock.append(el("h4", "", "省级分布"));
      const chips = el("div", "dialect-province-chips");
      node.stats.provinces.slice(0, 8).forEach(province => {
        chips.append(el("span", "dialect-province", `${province.name} ${number(province.units)}`));
      });
      if (node.stats.provinces.length > 8) {
        chips.append(el("span", "dialect-province", `另 ${node.stats.provinces.length - 8} 个`));
      }
      provinceBlock.append(chips);
      article.append(provinceBlock);
    }

    article.append(rangeBlock(node));
    article.append(sourceSection(node.sourceIds));
    article.append(levelsBlock(node));
    article.append(gapsBlock(node));
    const children = childrenBlock(node);
    if (children) article.append(children);
    const samples = samplesBlock(node);
    if (samples) article.append(samples);
    return article;
  }

  function dialectPathText(record) {
    return [record.area, record.branch, record.sub || "小片未填"].filter(Boolean).join(" / ");
  }

  function recordCard(unit, record) {
    const card = el("article", "record-card");
    card.dataset.row = record.rows[0];
    const head = el("header", "record-card-head");
    const dot = el("i", "dialect-dot");
    dot.style.background = colorOf(record.group);
    head.append(dot, el("strong", "", record.groupName));
    const rowWrap = el("span", "record-rows");
    record.rows.forEach(row => rowWrap.append(el("span", "record-row", `第 ${row} 行`)));
    head.append(rowWrap);
    card.append(head);
    card.append(el("p", "record-path", dialectPathText(record)));
    if (record.flags && record.flags.length) {
      const flags = el("div", "dialect-badge-row");
      record.flags.forEach(flag => flags.append(badge(flagLabel(flag), "warn")));
      card.append(flags);
    }

    const trace = document.createElement("details");
    trace.className = "record-trace";
    const summary = document.createElement("summary");
    summary.textContent = "核对原始字段与行号";
    trace.append(summary);
    const dl = el("dl", "record-fields");
    [
      ["省（2023）", unit.province],
      ["地级市（2023）", unit.city],
      ["县", unit.name],
      ["县编码（原表）", unit.sourceCode || "缺"],
      ["方言大区（规范化）", record.groupName],
      ["方言区", record.area],
      ["方言片", record.branch],
      ["方言小片", record.sub || "原表未填"],
      ["原始行号（含表头）", record.rows.join("、")]
    ].forEach(([label, value]) => {
      dl.append(el("dt", "", label), el("dd", "", value));
    });
    trace.append(dl);
    if (record.flags && record.flags.includes("group-field-anomaly")) {
      trace.append(el("p", "dialect-note", "原始“方言大区”字段写成行政层级（县级/地级），这里按所含方言区归入官话；原始字段未改写。"));
    }
    const links = el("div", "record-links");
    const tsv = link("https://zenodo.org/records/15897647/files/county-records.csv", "打开 Zenodo 原始 TSV", "");
    if (tsv) links.append(tsv);
    const local = el("a", "", "下载仓库内固定副本");
    local.href = "data/upstream/language-atlas-county/county-records.csv";
    local.download = "county-records.csv";
    links.append(local);
    if (links.childNodes.length) trace.append(links);
    card.append(trace);
    return card;
  }

  function geometryBlock(unit) {
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "行政边界与匹配"));
    if (!unit.geometry) {
      const warning = el("p", "dialect-warning");
      warning.append(el("strong", "", "没有匹配到行政边界。"));
      warning.append(document.createTextNode("地图不画填充，也不改用点代替；县名和全部记录仍然保留。"));
      section.append(warning);
      return section;
    }
    const dl = el("dl", "record-fields is-geometry");
    [
      ["匹配到的行政代码", unit.code || "—"],
      ["边界级别", unit.geoLevel || "—"],
      ["匹配方式", MATCH_LABELS[unit.matchMode] || unit.matchMode],
      ["中心与范围", `${unit.geometry.centerLon}°E，${unit.geometry.centerLat}°N；${unit.geometry.minLon}–${unit.geometry.maxLon}°E，${unit.geometry.minLat}–${unit.geometry.maxLat}°N`]
    ].forEach(([label, value]) => dl.append(el("dt", "", label), el("dd", "", value)));
    section.append(dl);
    section.append(el("p", "dialect-note", "边界来自 DataV.GeoAtlas（经 ChinaGeoJson 固定 commit），构建时由 GCJ-02 转为 WGS84；只用于显示轮廓，不用于资料点。"));
    return section;
  }

  function renderUnitDetail(unit) {
    const article = el("article", "dialect-detail-card");
    article.dataset.detail = "unit";
    article.dataset.unitId = unit.id;

    const head = el("header", "dialect-detail-head");
    head.append(el("p", "dialect-kicker", `县级归属 · ${unit.province}${unit.city === unit.province ? "" : ` · ${unit.city}`}`));
    head.append(el("h3", "", unit.name));
    const badges = el("div", "dialect-badge-row");
    badges.append(badge(unit.precision, "muted"));
    badges.append(badge(`${unit.records.length} 条方言记录`, "source"));
    if (unit.multiGroup) badges.append(badge(`${unit.groupIds.length} 个方言大区并列`, "multi"));
    if (!unit.geometry) badges.append(badge("无行政边界", "warn"));
    head.append(badges);
    article.append(head);

    const actions = el("div", "dialect-actions");
    const locate = el("button", "dialect-action is-primary", "定位到县级");
    locate.type = "button";
    locate.dataset.action = "locate-unit";
    locate.addEventListener("click", () => api.selectUnit(unit.id, { fit: true }));
    actions.append(locate);
    const clearButton = el("button", "dialect-action", "清除选择");
    clearButton.type = "button";
    clearButton.addEventListener("click", () => api.clear());
    actions.append(clearButton);
    article.append(actions);

    const groupChips = el("div", "dialect-group-chips");
    unit.groupIds.forEach(groupId => {
      const legend = atlas.meta.legend.find(item => item.id === groupId);
      const button = el("button", "dialect-group-chip", legend ? legend.name : groupId);
      button.type = "button";
      button.style.borderColor = colorOf(groupId);
      button.addEventListener("click", () => api.selectNode(`g:${groupId}`, { fit: true, scale: "range" }));
      groupChips.append(button);
    });
    article.append(groupChips);

    if (unit.multiGroup) {
      article.append(el("p", "dialect-warning is-neutral", "同一县有多个方言大区的记录。地图用中性填充，所有记录并列保留；不按县名把县内村镇分配给其中一种方言。"));
    }

    const recordsSection = el("section", "dialect-section-block");
    recordsSection.append(el("h4", "", `原始记录 · ${unit.records.length} 条路径`));
    const grid = el("div", "record-grid");
    unit.records.forEach(record => grid.append(recordCard(unit, record)));
    recordsSection.append(grid);
    article.append(recordsSection);

    article.append(geometryBlock(unit));

    if (unit.flags && unit.flags.length) {
      const flagsSection = el("section", "dialect-section-block");
      flagsSection.append(el("h4", "", "单位级质量标记"));
      const flags = el("div", "dialect-badge-row");
      unit.flags.forEach(flag => flags.append(badge(flagLabel(flag), "warn")));
      flagsSection.append(flags);
      article.append(flagsSection);
    }

    const ids = ["zenodo2025", "atlas2012"].concat(unit.geometry ? ["datav"] : []);
    article.append(sourceSection(ids));
    return article;
  }

  function coverageGrid() {
    const section = el("section", "dialect-section-block");
    section.append(el("h4", "", "16 个方言群的覆盖与待补"));
    const grid = el("div", "dialect-coverage");
    groups.forEach(node => {
      const button = el("button", "dialect-coverage-item");
      button.type = "button";
      const dot = el("i", "dialect-dot");
      dot.style.background = colorOf(node.groupId);
      const copy = el("span", "");
      copy.append(el("strong", "", node.name));
      copy.append(el("span", "", node.rangeStatus === "own" ? "示意范围 + 县级记录" : "只有县级记录"));
      button.append(dot, copy);
      button.append(badge(node.rangeStatus === "own" ? "范围" : "仅县", node.rangeStatus === "own" ? "range" : "muted"));
      button.addEventListener("click", () => api.selectNode(node.id, { fit: true, scale: "range" }));
      grid.append(button);
    });
    section.append(grid);
    return section;
  }

  function renderOverview() {
    const article = el("article", "dialect-detail-card");
    article.dataset.detail = "overview";
    const head = el("header", "dialect-detail-head");
    head.append(el("p", "dialect-kicker", "近现代 · 资料总览"));
    head.append(el("h3", "", "范围与县级归属是两类证据"));
    head.append(el("p", "dialect-lead", "全国范围来自 2011 年英文示意图；县级归属来自 2012 年《中国语言地图集》的 2025 年整理表。两者年代、精度和用途不同，不能互相替代。"));
    article.append(head);
    article.append(statGrid([
      [counts.rows, "原始 TSV 行"],
      [counts.recordPaths, "去重归属记录"],
      [counts.districts, "县级单位"],
      [counts.cities, "地级汇总"],
      [counts.multiGroupUnits, "多方言大区县"],
      [counts.geometryUnits, "有边界几何"]
    ]));
    article.append(coverageGrid());
    article.append(sourceSection(["zenodo2025", "atlas2012", "sinitic2011", "datav", "cldf1964"]));
    const note = el("section", "dialect-section-block");
    note.append(el("h4", "", "读图口径"));
    const list = el("ul", "dialect-gaps");
    (atlas.meta.notes || []).forEach(item => list.append(el("li", "", item)));
    note.append(list);
    article.append(note);
    return article;
  }

  function renderDetail() {
    const key = [state.isModern, state.selectedNodeId, state.selectedUnitId, state.countyStatus].join("|");
    if (key === lastDetailKey) return;
    lastDetailKey = key;
    detail.replaceChildren();
    if (!state.isModern) {
      const empty = el("div", "dialect-empty is-large");
      empty.append(el("strong", "", "这里核对的是近现代分区"));
      empty.append(el("p", "", "地图当前显示的历史时期不使用这套县级资料。切到近现代后，可点选范围、查看县记录和原始行号。"));
      if (modernIndex >= 0) {
        const button = el("button", "dialect-link-button", "切到近现代层");
        button.type = "button";
        button.addEventListener("click", () => window.atlasMap.setEra(modernIndex));
        empty.append(button);
      }
      detail.append(empty);
      return;
    }
    if (state.selectedUnitId) {
      const unit = units.get(state.selectedUnitId);
      if (unit) {
        detail.append(renderUnitDetail(unit));
        return;
      }
    }
    if (state.selectedNodeId) {
      const node = nodes.get(state.selectedNodeId);
      if (node) {
        detail.append(renderNodeDetail(node));
        return;
      }
    }
    detail.append(renderOverview());
  }

  function renderCases() {
    casesBox.replaceChildren();
    casesBox.append(el("h3", "", "核对案例"));
    const intro = el("p", "dialect-side-intro", "从跨行政界、一县多方言和范围外记录三个角度，核对地图表达与原始表。");
    casesBox.append(intro);
    (atlas.cases || []).forEach(item => {
      const card = el("article", "dialect-case");
      card.dataset.case = item.id;
      card.append(el("span", "dialect-case-kind", CASE_KIND_LABELS[item.kind] || item.kind));
      card.append(el("h4", "", item.title));
      card.append(el("p", "", item.note));
      const button = el("button", "dialect-link-button", "在地图上核对");
      button.type = "button";
      button.addEventListener("click", () => {
        if (item.nodeId) api.selectNode(item.nodeId, { fit: true, scale: "range" });
        else if (item.unitId) api.selectUnit(item.unitId, { fit: true });
      });
      card.append(button);
      casesBox.append(card);
    });
  }

  function renderQuality() {
    qualityBox.replaceChildren();
    qualityBox.append(el("h3", "", "数据质量与待补范围"));
    const list = el("dl", "dialect-quality-list");
    [
      ["原始行 / 去重归属", `${number(counts.rows)} / ${number(counts.recordPaths)}`],
      ["县级 / 地级汇总单位", `${number(counts.districts)} / ${number(counts.cities)}`],
      ["有边界 / 无边界", `${number(counts.geometryUnits)} / ${number(counts.noGeometryUnits)}`],
      ["多方言大区县", number(counts.multiGroupUnits)],
      ["多记录县", number(counts.multiRecordUnits)],
      ["只到片级的记录", number(counts.subMissingRecords)],
      ["大区字段异常", number(counts.groupAnomalyRecords)],
      ["缺县码 / 县码不一致", `${number(counts.codeMissingUnits)} / ${number(counts.codeMismatchUnits)}`],
      ["县码省前缀冲突", number(counts.provinceCodeConflicts)],
      ["有独立范围的方言群", `${number(counts.rangeGroups)} / ${number(counts.groups)}`]
    ].forEach(([label, value]) => list.append(el("dt", "", label), el("dd", "", value)));
    qualityBox.append(list);

    const gaps = el("div", "dialect-quality-gaps");
    gaps.append(el("strong", "", "待补与不能推断"));
    const gapList = el("ul", "");
    [
      "片、小片没有独立范围几何，只有县级归属。",
      "台湾 22 个县市、香港、新疆新星市/白杨市没有 DataV 边界，保留为无几何名录。",
      "县内村镇没有细分；同一县的多条记录并列，不按县名分配。",
      "地级汇总只到市界，不能落到县；省直辖县级市按县级处理。",
      "2011 年范围是示意配准，留一法平均误差约 0.77°，不能当调查边界。"
    ].forEach(item => gapList.append(el("li", "", item)));
    gaps.append(gapList);
    qualityBox.append(gaps);

    const links = el("div", "dialect-source-links");
    const report = el("a", "", "导入报告（Markdown）");
    report.href = "docs/language-atlas-import-report.md";
    const json = el("a", "", "机器可读统计");
    json.href = "data/dialect-import-report.json";
    links.append(report, json);
    qualityBox.append(links);
  }

  function renderProvenance() {
    provenance.replaceChildren();
    provenance.append(el("strong", "", "资料与许可："));
    const items = [
      ["县级归属：Jing Liwen，2025，CC BY 4.0", "https://doi.org/10.5281/zenodo.15897647"],
      ["原始依据：中国语言地图集（第2版）·汉语方言卷，2012", ""],
      ["范围：Wyunhe，2011，CC BY 3.0", "https://commons.wikimedia.org/wiki/File:Map_of_sinitic_languages_full-en.svg"],
      ["边界：ChinaGeoJson / DataV.GeoAtlas，转发仓库 MIT，上游条款需另行核对", "https://github.com/zhChuXiao/ChinaGeoJson"],
      ["调查点：北京大学《汉语方言词汇》1964，CLDF 整理版 CC BY 4.0", "https://doi.org/10.5281/zenodo.13149151"],
      ["调查点：刘俐李等《现代汉语方言核心词·特征词集》2007，CLDF 整理版 CC BY 4.0", "https://doi.org/10.5281/zenodo.13254682"]
    ];
    items.forEach(([text, url], index) => {
      if (index) provenance.append(document.createTextNode("；"));
      const anchor = link(url, text, "dialect-provenance-link");
      if (anchor) provenance.append(anchor);
      else provenance.append(document.createTextNode(text));
    });
    provenance.append(document.createTextNode("。"));
  }

  function renderDock() {
    if (!dock) return;
    if (!state.isModern || (!state.selectedNodeId && !state.selectedUnitId)) {
      dock.hidden = true;
      lastDockKey = "";
      return;
    }
    const key = [state.selectedNodeId, state.selectedUnitId, state.scale, state.countyStatus].join("|");
    if (key === lastDockKey) return;
    lastDockKey = key;
    dock.hidden = false;
    dock.dataset.selectedNode = state.selectedNodeId;
    dock.dataset.selectedUnit = state.selectedUnitId;
    dock.dataset.scale = state.scale;
    dock.dataset.countyStatus = state.countyStatus;

    const node = state.selectedNodeId ? nodes.get(state.selectedNodeId) : null;
    const unit = state.selectedUnitId ? units.get(state.selectedUnitId) : null;
    if (unit) {
      dockLevel.textContent = `近现代 · ${unit.precision}`;
      dockTitle.textContent = unit.name;
      dockMeta.textContent = `${unit.province}${unit.city === unit.province ? "" : ` · ${unit.city}`} · ${unit.records.length} 条方言记录`;
    } else if (node) {
      const group = groupNodeOf(node);
      dockLevel.textContent = `近现代 · ${node.levelLabel || LEVEL_SHORT[node.level]}`;
      dockTitle.textContent = node.name;
      dockMeta.textContent = `${group.name} · ${sourceYears(node.sourceIds)} · ${number(node.stats.units)} 个县级单位`;
    }

    dock.querySelectorAll("[data-dialect-scale]").forEach(button => {
      const scale = button.dataset.dialectScale;
      button.setAttribute("aria-pressed", String(state.scale === scale));
      button.classList.toggle("is-active", state.scale === scale);
      if (scale === "range" && node && !node.rangeOwnerId) {
        button.disabled = true;
        button.title = "该方言群没有独立范围几何";
      } else {
        button.disabled = false;
        button.removeAttribute("title");
      }
    });

    dockStatus.replaceChildren();
    if (state.countyStatus === "loading") {
      dockStatus.textContent = "县级边界载入中…";
    } else if (state.countyStatus === "error") {
      dockStatus.textContent = `县级边界载入失败：${state.countyError || "未知错误"}。`;
      const retry = el("button", "dialect-dock-retry", "重试");
      retry.type = "button";
      retry.addEventListener("click", () => api.retryCounty());
      dockStatus.append(retry);
    } else if (state.countyStatus === "ready") {
      dockStatus.textContent = state.local ? `县级边界已载入 · ${number(counts.geometryUnits)} 个` : "县级边界已就绪，放大后显示";
    } else {
      dockStatus.textContent = "放大到 7 级或切到县级归属";
    }
  }

  function render() {
    renderEraNote();
    renderBrowser();
    renderDetail();
    renderDock();
    panel.dataset.selectedNode = state.selectedNodeId || "";
    panel.dataset.selectedUnit = state.selectedUnitId || "";
    panel.dataset.scale = state.scale || "";
    panel.dataset.countyStatus = state.countyStatus || "";
  }

  search.addEventListener("input", () => {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(() => {
      query = search.value.trim();
      lastTreeKey = "";
      renderBrowser();
    }, 120);
  });
  searchClear.addEventListener("click", resetSearch);

  dock?.querySelectorAll("[data-dialect-scale]").forEach(button => {
    button.addEventListener("click", () => api.setScale(button.dataset.dialectScale));
  });

  renderCases();
  renderQuality();
  renderProvenance();
  render();

  api.subscribe(next => {
    state = next;
    render();
  });
})();
