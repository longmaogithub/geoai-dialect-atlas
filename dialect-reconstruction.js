/* 跨朝代统一重建：默认主图画这套综合结果，文献原图作为互斥的核查方式。
   范围只回答「记载指向哪里」；语言有没有变由 dialect-model.js 的严格模型单独给。
   文案一律取自 data/dialect-reconstruction.json，界面不另造说法。 */
(() => {
  "use strict";

  const DATA_URL = "data/dialect-reconstruction.json";
  const SIM_URL = "data/xihan-simulation.json";
  const byId = id => document.getElementById(id);
  const api = () => window.atlasMap || null;
  const L = () => window.L || null;

  const state = {
    ready: false, error: "", mode: "model", area: "", points: true, moves: false,
    simReady: false, simError: ""
  };
  let data = null;
  let sim = null;
  let shapes = null;
  let markers = null;
  let popup = null;
  const labels = [];
  const areas = new Map();
  const periods = new Map();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function link(url, text) {
    const node = el("a", "", text);
    node.href = url;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }

  // 界面上的分类名一律取自 data/site-copy.json，与文献原图的图例同一套说法。
  const copyText = (path, fallback) => {
    const site = window.SiteCopy;
    return site && site.text ? site.text(path, fallback) : fallback;
  };

  const inSearchView = () => {
    const shell = byId("mapShell");
    return Boolean(shell && shell.classList.contains("show-results"));
  };
  const periodId = () => (api() ? api().periodId : "") || "";
  const isHistorical = () => Boolean(periodId()) && periodId() !== "modern" && !inSearchView();
  const periodName = id => (periods.get(id) || {}).display || (periods.get(id) || {}).name || id;
  // 重建图按地域统一简称。分段只控制图签，不用于推断形成时间或改变原始分区。
  // 古代行政区、文献音系和现代方言区并非一一对应，文献原图沿用资料名。
  const stableNames = {
    bashu: {蜀音:"蜀语", 梁益方言:"蜀语"},
    wu: {吴音:"吴语", 吴人土音:"吴语"},
    jianghuai: {淮南方言:"江淮方言", 淮音:"江淮方言"},
    jiangyou: {江西音:"江右方言", 江右乡音:"江右方言"},
    jianghan: {楚郢方言:"荆楚方言", 楚方言:"荆楚方言", "楚音（湖北）":"荆楚方言"},
    huxiang: {南楚音:"南楚方言", "楚音（湖南）":"湖湘方言"},
    min: {闽海之音:"闽音"},
    lingnan: {广中方言:"岭南方言"},
    guan: {秦陇方言:"秦音"},
    jin: {晋绛方言:"晋音"},
    qilu: {齐鲁音:"齐鲁方言"},
    hebei: {河北音:"河北方言", 河朔音:"河北方言"},
    plain: {中原音:"中原方言", 中州音:"中原方言", 河南言语:"中原方言"}
  };
  const lateNames = {
    jiangnan:"南京方言", yan:"北京方言", min:"闽语", ke:"客家话",
    chao:"潮州话", qiong:"海南话", huizhou:"徽州方言"
  };
  const displayName = (area, pid) => {
    if (!area) return "";
    const row = pid && area.periods ? area.periods[pid] : null;
    if (row?.displayName) {
      if (window.atlasEdits["area:"+area.id]?.[pid]) return row.displayName;
      if (pid === "qing" && area.id === "lingnan") return "粤语";
      if (["ming","qing"].includes(pid) && lateNames[area.id]) return lateNames[area.id];
      if (area.id === "wu" && ["donghan","weijin","nanbeichao"].includes(pid)) return "吴地方言";
      return stableNames[area.id]?.[row.displayName] || row.displayName;
    }
    return area.displayName || area.name || "";
  };
  const areaName = (id, pid) => {
    const area = areas.get(id);
    return area ? displayName(area, pid) : id;
  };

  // 西汉分区：只有西汉、综合重建模式、数据已到时才接管主图；画法与文案和其他分区完全一样。
  const simCovers = pid => Boolean(sim) && state.simReady && state.mode === "model" &&
    !state.error && pid === "xihan" && !inSearchView();
  const simArea = id => (sim ? sim.areas.find(item => item.id === id) || null : null);

  // 重建数据没到之前也先接管主图：默认不该先闪一下文献原图。
  // 载入失败才交回文献原图，并且明说。
  function ownsMap() {
    return !state.error && state.mode === "model" && isHistorical();
  }

  function showMoves() {
    return state.moves;
  }

  function ensureLayers() {
    const atlas = api();
    const leaflet = L();
    if (!atlas || !atlas.map || !leaflet) return false;
    if (!shapes) shapes = leaflet.layerGroup().addTo(atlas.map);
    if (!markers) markers = leaflet.layerGroup().addTo(atlas.map);
    return true;
  }

  function clear() {
    labels.length = 0;
    if (shapes) shapes.clearLayers();
    if (markers) markers.clearLayers();
    dots.clear();
    closePopup();
    // 这张图归综合重建时，气泡也只该有综合重建这一种：文献原图留下的气泡一并收起。
    const atlas = api();
    if (atlas && atlas.map && ownsMap()) atlas.map.closePopup();
  }

  function closePopup() {
    const atlas = api();
    if (popup && atlas && atlas.map && atlas.map._popup === popup) atlas.map.closePopup(popup);
    popup = null;
  }

  function openPopup(latlng, content) {
    const atlas = api();
    const leaflet = L();
    if (!atlas || !atlas.map || !leaflet) return;
    closePopup();
    popup = leaflet.popup({ ...atlas.popupLayout(), className: "recon-popup-shell" })
      .setLatLng(latlng).setContent(content);
    popup.openOn(atlas.map);
  }

  // 选中了哪条记载告诉深链接（deeplink.js 监听 atlas-select），地址栏才记下选中项。
  function notifySelection(id) {
    document.dispatchEvent(new CustomEvent("atlas-select", {
      detail: { kind: id ? "history" : "", id: id || "" }
    }));
  }

  // 此刻开着哪一条记载：重建数据或西汉分区晚到会重画一次并收起气泡，
  // 读者还开着的那条原样再开一次；读者自己关掉的不会补开。
  let lastFocus = null;

  function rememberFocus(id, word) {
    lastFocus = id ? { id, word: word || null } : null;
  }

  function currentFocus() {
    return popup && popup.isOpen() ? lastFocus : null;
  }

  /* ---------- 文案 ---------- */

  function basisParts(row) {
    return [...new Set((row.migration || []).map(event => event.name))];
  }

  // 一个地区在一个年代里的全部说法：图例读数、点击详情和「方言变迁」共用这一份。
  function describe(areaId, pid) {
    if (simCovers(pid)) return describeSim(areaId, pid);
    const area = areas.get(areaId);
    if (!area || !data) return null;
    const row = area.periods[pid];
    const period = periodName(pid);
    const name = displayName(area, pid);
    const drawn = Boolean(row) && row.shape !== null && row.shape !== undefined;
    let scope;
    if (!row) scope = `${period}的记载里没有${name}，图中留白。`;
    else if (!drawn) scope = `${period}有${name}的记载，但画不出范围。`;
    else scope = `${period}${name}的重建范围覆盖 ${row.units} 个县。`;
    return {
      area,
      period,
      row: row || null,
      drawn,
      name,
      head: `${name} · ${period}`,
      scope,
      shortScope: drawn ? `重建范围覆盖 ${row.units} 个县。` : scope,
      basis: drawn ? basisParts(row) : [],
      names: row && row.names ? row.names : [],
      records: row && row.records ? row.records : [],
      unplaced: data.unplaced.filter(item => item.area === areaId && item.period === pid)
    };
  }

  // 西汉分区的说法：范围、依据、记载都取自这份数据，写法与其他分区一致。
  function describeSim(areaId, pid) {
    const row = simArea(areaId);
    if (!row) return null;
    const name = displayName(row, pid);
    return {
      area: row,
      period: periodName(pid),
      row,
      drawn: true,
      name,
      head: `${name} · ${periodName(pid)}`,
      scope: row.scope,
      shortScope: row.shortScope,
      basis: row.basis || [],
      names: row.names || [],
      records: row.records || [],
      unplaced: []
    };
  }

  // 这个年代画得出范围的地区数：模拟接管西汉时按模拟数据数。
  function drawnCount(pid) {
    if (simCovers(pid)) return sim.areas.length;
    if (!data) return 0;
    return data.areas.filter(item => {
      const row = item.periods[pid];
      return row && row.shape !== null && row.shape !== undefined;
    }).length;
  }

  function changeText(areaId, from, to) {
    if (!data) return "";
    const found = data.changes.find(item => item.area === areaId && item.from === from && item.to === to);
    return found ? found.text : "";
  }

  function sourceLink(id) {
    const source = data && data.sources[id];
    if (!source) return null;
    const node = link(source[1], "查看出处");
    node.title = source[0];
    node.setAttribute("aria-label", "查看出处 " + source[0]);
    return node;
  }

  /* ---------- 记载卡片：与文献原图同一套写法 ---------- */

  // 此前各年代：与文献原图「以往各年代」同一口径，不含本年代，也不含其后的年代。
  function earlierPeriods(pid) {
    if (!data) return [];
    const order = data.periods.map(item => item.id);
    const here = order.indexOf(pid);
    return here < 0 ? [] : data.periods.slice(0, here);
  }

  // 气泡开在哪里：优先开在这个地区自己的标签点上，没有范围就开在视野中央。
  function anchorOf(areaId, pid) {
    const atlas = api();
    let shape = null;
    if (simCovers(pid)) {
      const row = simArea(areaId);
      shape = row ? sim.shapes[row.shape] : null;
    } else {
      const area = areas.get(areaId);
      const row = area ? area.periods[pid] : null;
      shape = row && row.shape !== null && row.shape !== undefined ? data.shapes[row.shape] : null;
    }
    if (shape && shape.point) return shape.point;
    return atlas && atlas.map ? atlas.map.getCenter() : null;
  }

  // 定位到一条记载：跳到它自己的年代，开综合重建的气泡。
  // 进入对应分区时预选原图记录，其余记载打开自己的卡片。
  // 重建数据还没到就先记下，载入后由 render() 补开。
  let pendingFocus = null;

  function openFocused(id, word) {
    const pid = periodId();
    const areaId = mappedArea(id, pid);
    const focus = { recordId: id, word };
    if (areaId && excluded.delete(areaId)) render();
    if (areaId) return openArea(areaId, pid, anchorOf(areaId, pid), focus);
    return openRecordAt(id, word);
  }

  function focusRecord(id, word) {
    const atlas = api();
    if (!atlas || !atlas.history || !atlas.history.has(id)) return false;
    const index = atlas.history.periodIndex(id);
    if (index < 0) return false;
    atlas.setPeriod(index);
    if (!ownsMap()) return false;
    if (!data) {
      pendingFocus = { id, word: word || null };
      return true;
    }
    return openFocused(id, word);
  }

  // 查词区点词例：与文献原图的 focusHistory 同一个入口，只是气泡开在综合重建里。
  function focusWord(recordId, word) {
    return focusRecord(recordId, word);
  }

  // 两版共用地区编号、时期、原始记录编号。西汉另有郡国模拟的成员清单。
  function sourcesFor(areaId, pid) {
    const row = pid === "xihan" && state.simReady ? simArea(areaId) : areas.get(areaId)?.periods[pid];
    if (!row || row.shape == null) return [];
    const pending = data.unplaced.filter(item => item.area === areaId && item.period === pid);
    const ids = [...new Set([...(row.records || []), ...pending].map(item => item.id))];
    const history = api().history;
    return ids.filter(id => history.kind(id) === "region" && history.periodIndex(id) === data.periods.findIndex(p => p.id === pid));
  }

  function mappedArea(id, pid) {
    return data?.areas.find(area => sourcesFor(area.id, pid).includes(id))?.id || "";
  }

  function visitArea(areaId, pid, recordId = "", word = null) {
    notifySelection("");
    if (pid !== periodId()) api().setPeriod(pid);
    if (!ownsMap()) setMode("model");
    if (state.area !== areaId) select(areaId);
    else if (excluded.delete(areaId)) render();
    locate();
    openArea(areaId, pid, anchorOf(areaId, pid), {recordId, word});
  }

  function navigation(card, actions) {
    if (!actions.length) return;
    const bar = el("div", "card-nav");
    for (const [label, callback] of actions) bar.append(api().history.popupButton(label, callback));
    card.append(bar);
  }

  function pointKey(point) {
    return [point.period, point.lat, point.lon].join("/");
  }

  const dots = new Map();
  const selectedPoints = new Map();

  function pointGroup(point) {
    return data.points.filter(item => pointKey(item) === pointKey(point));
  }

  function appendLinks(card, id, word) {
    if (!data) return;
    const history = api().history;
    const pid = data.periods[history.periodIndex(id)]?.id;
    if (!pid) return;
    const actions = [];
    const area = mappedArea(id, pid);
    if (area) actions.push(["查看综合重建", () => visitArea(area, pid, id, word)]);
    const point = selectedPoints.get(id) || data.points.find(item => item.record === id && item.period === pid);
    if (point) {
      actions.push(["查看城邑记载", () => {
        notifySelection("");
        if (periodId() !== pid) api().setPeriod(pid);
        if (!state.points) {
          state.points = true;
          byId("reconPoints").checked = true;
          render();
        }
        if (!ownsMap()) setMode("model");
        openPoint(point);
      }]);
    }
    if (ownsMap() && !area) actions.push(["查看文献原图", () => history.showSource(id)]);
    if (!ownsMap() && point && !area && history.kind(id) === "site") {
      const covered = pid === "xihan" && state.simReady ? sim.pointCoverage?.[point.id] : point.coveredBy;
      if (covered?.length === 1) actions.push(["查看综合重建", () => visitArea(covered[0], pid)]);
    }
    navigation(card, actions);
  }

  function sourcePicker(box, ids, selected, dated) {
    if (!ids.length) return;
    const history = api().history;
    const bar = el("div", "card-nav source-nav");
    const name = id => (dated ? history.periodName(id) + "　" : "") + history.mapName(id);
    let choice = ids.includes(selected) ? selected : ids[0];
    if (ids.length > 1) {
      const picker = el("select", "result-choices");
      picker.setAttribute("aria-label", "选择文献原图分区");
      const labels = ids.map(name);
      for (const id of ids) {
        const title = name(id);
        const original = history.record(id).original;
        const extra = labels.indexOf(title) !== labels.lastIndexOf(title) && original ? "　" + original : "";
        picker.add(new Option(title + extra, id, false, id === choice));
      }
      picker.onchange = () => { choice = picker.value; };
      bar.append(picker);
    } else {
      bar.append(el("span", "source-name", name(choice)));
    }
    bar.append(history.popupButton("查看文献原图", () => history.showSource(choice)));
    box.append(bar);
  }

  function openArea(areaId, pid, latlng, focus) {
    const info = describe(areaId, pid);
    if (!info) return false;
    const box = el("article", "recon-popup");
    box.dataset.area = areaId;
    box.append(el("p", "popup-kind", info.period + "　综合重建"), el("h4", "", info.name));
    const ids = sourcesFor(areaId, pid);
    const meta = el("dl", "popup-meta");
    api().history.appendRelations(meta, ids);
    if (meta.childElementCount) box.append(meta);
    const recordId = focus?.recordId || "";
    if (ids.length) sourcePicker(box, ids, recordId, false);
    else {
      // 空缺期只提供相邻有资料时期的入口。承袭边与现代归属必须出自本期记录。
      const index = data.periods.findIndex(p => p.id === pid);
      const neighbors = [];
      for (const step of [-1, 1]) {
        for (let i = index + step; data.periods[i]; i += step) {
          const candidates = sourcesFor(areaId, data.periods[i].id);
          if (candidates.length) { neighbors.push(...candidates); break; }
        }
      }
      if (neighbors.length) {
        box.append(el("p", "source-caption", "同一地区的文献"));
        sourcePicker(box, neighbors, "", true);
      }
    }
    if (focus?.word) {
      const word = focus.word;
      const lead = el("p", "card-lead", [word.concept, word.form].filter(Boolean).join("　"));
      box.querySelector("h4").after(lead);
      const source = word.sourceUrl ? [word.sourceName || "查看出处", word.sourceUrl]
        : window.atlasComparison?.sourceOf(word.source);
      if (source) lead.append(" ", link(source[1], source[0]));
    }
    openPopup(latlng, box);
    notifySelection(recordId);
    rememberFocus(recordId, focus?.word);
    return true;
  }

  function openPoint(point) {
    const history = api().history;
    const marker = dots.get(pointKey(point));
    const box = el("article", "recon-popup town-card");
    box.append(el("p", "popup-kind", periodName(point.period) + "　" + POINT_LABEL), el("h4", "", point.place));
    if (point.record) selectedPoints.set(point.record, point);
    const group = pointGroup(point);
    if (group.length > 1) {
      const picker = el("select", "result-choices");
      picker.setAttribute("aria-label", "选择城邑记载");
      group.forEach((item, i) => picker.add(new Option(
        (i + 1) + ". " + (item.sense || item.featureType), i, false, item.id === point.id)));
      picker.onchange = () => {
        openPoint(group[picker.selectedIndex]);
        popup.getElement()?.querySelector("select")?.focus({preventScroll:true});
      };
      history.addResultPicker(box, picker, group.length);
    }
    const lead = el("p", "card-lead");
    const sense = group.length === 1 ? point.sense : "";
    if (sense) lead.append(el("span", "sense-label", sense));
    lead.append(el("strong", "", point.value || point.ipa || point.featureType));
    if (point.ipa && point.ipa !== point.value && point.value) lead.append("　", point.ipa);
    box.append(lead);
    const meta = el("dl", "popup-meta");
    const kind = [point.featureType, point.register].filter(Boolean).join("　");
    if (kind) meta.append(el("dt", "", "类别"), el("dd", "", kind));
    const source = data.sources[point.passage];
    if (source) {
      const value = el("dd");
      value.append(source[1] ? link(source[1], source[0]) : source[0]);
      meta.append(el("dt", "", "出处"), value);
    }
    const simulated = simCovers(point.period);
    const covered = (simulated ? sim.pointCoverage?.[point.id] : point.coveredBy) || [];
    if (covered.length) {
      const links = el("dd", "area-links");
      for (const id of covered) {
        const area = simulated ? simArea(id) : areas.get(id);
        if (area) links.append(history.popupButton(displayName(area, point.period), () => visitArea(id, point.period)));
      }
      if (links.childElementCount) meta.append(el("dt", "", "方言区"), links);
    }
    box.append(meta);
    const actions = [];
    const id = point.record;
    if (id && history.has(id)) {
      if (history.kind(id) === "site") actions.push(["查看城址", () => openRecordAt(id)]);
      actions.push(["查看文献原图", () => history.showSource(id)]);
    }
    navigation(box, actions);
    openPopup(history.dotAnchor(marker) || [point.lat, point.lon], box);
    popup.dotMarker = marker;
    notifySelection("");
    rememberFocus("");
    return true;
  }

  /* ---------- 画图 ---------- */

  function drawAreas(atlas, pid) {
    const leaflet = L();
    const simulated = simCovers(pid);
    const items = simulated
      ? sim.areas.map(area => ({ area, shape: sim.shapes[area.shape] }))
      : data.areas.map(area => {
          const row = area.periods[pid];
          const drawn = row && row.shape !== null && row.shape !== undefined;
          return { area, shape: drawn ? data.shapes[row.shape] : null };
        });
    for (const { area, shape } of items) {
      if (!shape || !shape.coordinates || excluded.has(area.id)) continue;
      const muted = Boolean(state.area) && state.area !== area.id;
      const polygon = leaflet.polygon(shape.coordinates, {
        pane: "regionsPane",
        className: "region-shape history-area reconstruction-area",
        bubblingMouseEvents: false
      });
      polygon.on("click", event => openArea(area.id, pid, event.latlng));
      shapes.addLayer(polygon);
      if (atlas.cacheRegionProjection) atlas.cacheRegionProjection(polygon);
      const node = polygon.getElement();
      if (node) {
        node.dataset.scope = muted ? "muted" : "region";
        node.dataset.area = area.id;
        node.style.setProperty("--topic-color", area.color);
        node.setAttribute("aria-label", `${displayName(area, pid)} · ${periodName(pid)}`);
      }
      if (!shape.point || muted) continue;
      const box = el("span", "comparison-title", displayName(area, pid));
      box.style.setProperty("--topic-color", area.color);
      const marker = leaflet.circleMarker(shape.point, {
        pane: "regionsPane", radius: 0, stroke: false, fill: false, interactive: false
      });
      marker.bindTooltip(box, {
        permanent: true, direction: "center", className: "region-label comparison-label",
        pane: "labelsPane", interactive: true
      });
      marker.getTooltip().on("click", () => openArea(area.id, pid, leaflet.latLng(shape.point)));
      shapes.addLayer(marker);
      labels.push({ layer: marker, latlng: leaflet.latLng(shape.point), base: [0, 0] });
    }
  }

  function drawPoints(pid) {
    if (!state.points) return;
    const leaflet = L();
    for (const point of data.points) {
      if (point.period !== pid || dots.has(pointKey(point))) continue;
      const marker = leaflet.circleMarker([point.lat, point.lon], {
        pane: "pointsPane", radius: 7,
        className: "evidence-dot point-historical is-current reconstruction-point",
        bubblingMouseEvents: false
      });
      dots.set(pointKey(point), marker);
      marker.on("click", () => openPoint(point));
      markers.addLayer(marker);
      const node = marker.getElement();
      if (node) {
        node.setAttribute("aria-label", `城邑记载点，${point.place}，${periodName(pid)}，${pointGroup(point).length}条`);
        node.setAttribute("role", "button");
        node.setAttribute("tabindex", "0");
        node.addEventListener("keydown", event => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          openPoint(point);
        });
      }
    }
  }

  /* ---------- 图例：本年代 → 类型 → 地区 → 记载 ---------- */

  const POINT_LABEL = window.atlasEdits["label:reconPoints"]?.text || "城邑记载点";
  // 重画图例时保留用户展开的节点。
  const openNodes = new Set();
  const excluded = new Set();
  let legendPeriod = "";

  function redrawLegend() {
    const body = byId("layerPanelBody");
    const scroll = body.scrollTop;
    const active = document.activeElement;
    const key = active?.closest("[data-layer-id]")?.dataset.layerId;
    const checked = active?.type === "checkbox";
    byId("reconArea").value = state.area;
    byId("historyTrack").value = state.area;
    render();
    if (key) byId("reconLegend").querySelector('[data-layer-id="' + CSS.escape(key) + '"] ' +
      (checked ? "input" : "button"))?.focus({preventScroll:true});
    body.scrollTop = scroll;
  }

  function recordName(id) {
    const atlas = api();
    return (atlas && atlas.history ? atlas.history.mapName(id) : "") || id;
  }

  // 「今多属」括注与「承袭」小标签：与文献原图的图例同一套写法。
  function recordNote(id) {
    const atlas = api();
    const modern = atlas && atlas.history ? atlas.history.modern(id) : null;
    return modern ? `（${modern.label}）` : "";
  }

  function lineageTag(id) {
    const atlas = api();
    const chain = atlas && atlas.history ? atlas.history.lineage(id) : [];
    return chain.length > 1 ? copyText("map.lineageTag", "承袭") : "";
  }

  function groupRow(key, label, count, body, level, onName) {
    const row = el("div", "layer-group");
    row.dataset.group = key;
    row.dataset.level = String(level);
    if (count !== null && count !== undefined) row.dataset.count = String(count);
    const caret = el("button", "layer-node-caret");
    caret.type = "button";
    const name = el("button", "layer-group-name layer-group-button", label);
    name.type = "button";
    const sync = () => {
      const open = openNodes.has(key);
      for (const button of [caret,name]) button.setAttribute("aria-expanded",String(open));
      caret.setAttribute("aria-label",(open ? "收起" : "展开")+"："+label);
      body.hidden = !open;
      row.classList.toggle("is-collapsed", !open);
    };
    const toggle = () => {
      if (openNodes.has(key)) openNodes.delete(key);
      else openNodes.add(key);
      sync();
    };
    caret.onclick = toggle;
    name.onclick = onName || toggle;
    row.append(name,caret);
    sync();
    return row;
  }

  function legendNode(key, label, count, level, children, onName) {
    const body = el("div", "layer-node-body");
    children.forEach(node => body.append(node));
    const node = el("div", "layer-node");
    node.append(groupRow(key, label, count, body, level, onName), body);
    return node;
  }

  function legendItem(key, label, note, tag, swatchClass, swatchColor, onClick) {
    const li = el("li", "layer-item is-plain");
    li.dataset.layerId = "recon:" + key;
    const name = el("button", "layer-name");
    name.type = "button";
    name.dataset.recon = key;
    const text = el("span", "layer-name-text" + (note || tag ? " has-note" : ""), label);
    if (note) text.append(el("span", "legend-modern-link", note));
    if (tag) text.append(el("span", "legend-lineage-tag", tag));
    const swatch = el("i", "legend-swatch" + (swatchClass ? " " + swatchClass : ""));
    if (swatchColor) swatch.style.background = swatchColor;
    name.append(swatch, text);
    name.addEventListener("click", onClick);
    li.append(name);
    return li;
  }

  function legendList(items) {
    const list = el("ul", "layer-list");
    items.forEach(node => list.append(node));
    return list;
  }

  // 这一期文献原图自己的记载 id：迁徙路线沿用原图的记录。
  function ownRecords(pid) {
    const table = window.ATLAS_PERIODS;
    const period = table && Array.isArray(table.periods) ? table.periods.find(item => item.id === pid) : null;
    return period && Array.isArray(period.own) ? period.own : [];
  }

  function openRecord(id, latlng, word) {
    const card = api().history.card(id, word);
    if (!card) return false;
    card.classList.add("recon-popup");
    openPopup(latlng, card);
    notifySelection(id);
    rememberFocus(id, word);
    return true;
  }

  // 一条记载自己的位置：城址是一对坐标，接触带与迁徙是折线取首点；
  // 没有任何坐标的记载（待考）返回 null。
  function recordLatLng(id) {
    const atlas = api();
    const record = atlas && atlas.history ? atlas.history.record(id) : null;
    const coords = record ? record.coordinates : null;
    if (!Array.isArray(coords) || !coords.length) return null;
    const pair = Array.isArray(coords[0]) ? coords[0] : coords;
    return Number.isFinite(pair[0]) && Number.isFinite(pair[1]) ? [pair[0], pair[1]] : null;
  }

  // 图例里点一条记载：开它自己的记载卡片；没有坐标的开在视野中央。
  function openRecordAt(id, word) {
    const atlas = api();
    if (!atlas || !atlas.map) return false;
    const site = atlas.history.kind(id) === "site";
    const marker = site && atlas.history.siteMarker(id);
    const anchor = marker && atlas.history.dotAnchor(marker);
    const opened = openRecord(id, anchor || recordLatLng(id) || atlas.map.getCenter(), word);
    if (opened && marker) popup.dotMarker = marker;
    return opened;
  }

  // 分区以外的记载沿用原图的类型顺序。
  const KIND_ORDER = ["site", "contact", "migration", "unlocated"];

  function kindLabel(kind) {
    return copyText(`map.legendGroups.${kind}`, kind);
  }

  // 一组记载按类型分节点：条目写法与文献原图一致，点名字开这条记载自己的卡片。
  // 这些记载在综合重建里不再另画一层，读者要看内容就点名字。
  function listed(id) {
    const kind = api()?.history?.kind(id);
    return window.atlasEdits["history:"+id]?.legend !== false &&
      window.atlasEdits["layer:history-"+kind]?.legend !== false;
  }
  function kindNodes(ids, level, keyPrefix, kinds) {
    const atlas = api();
    if (!atlas || !atlas.history) return [];
    const nodes = [];
    for (const kind of kinds || KIND_ORDER) {
      const members = ids.filter(id => atlas.history.kind(id) === kind && listed(id));
      if (!members.length) continue;
      const items = members.map(id => legendItem(
        id, recordName(id), recordNote(id), lineageTag(id), atlas.history.swatchClass(kind), "",
        () => openRecordAt(id)
      ));
      nodes.push(legendNode(`${keyPrefix}:${kind}`, kindLabel(kind), items.length, level, [legendList(items)]));
    }
    return nodes;
  }

  function renderLegend() {
    const host = byId("reconLegend");
    if (!host) return;
    host.replaceChildren();
    // 文献原图模式下这块必须空着：那一套的图例清点只看这一栏。
    if (!data || !ownsMap()) {
      host.hidden = true;
      return;
    }
    const pid = periodId();
    const groups = [];

    // 综合重建只列本期实际绘制的分区。
    const rows = (simCovers(pid) ? sim : data).areas.filter(area =>
      window.atlasEdits["area:"+area.id]?.legend !== false &&
      window.atlasEdits["layer:history-region"]?.legend !== false && describe(area.id, pid)?.drawn);
    if (rows.length) {
      const tools = el("div","layer-tools");
      tools.append(el("span","layer-panel-hint","勾选图层，点名称定位"));
      for (const [key, title] of [["selectAllLabel","全选"],["invertSelectionLabel","反选"]]) {
        const button = el("button","layer-tool",copyText("map."+key,title));
        button.type = "button";
        button.addEventListener("click", () => {
          for (const area of rows) {
            if (key === "selectAllLabel" || excluded.has(area.id)) excluded.delete(area.id);
            else excluded.add(area.id);
          }
          if (excluded.has(state.area)) state.area = "";
          redrawLegend();
        });
        tools.append(button);
      }
      const list = legendList(rows.map(area => {
        const info = describe(area.id,pid);
        const li = legendItem("area:"+area.id, info.name, "", "", "", area.color, () => {
          excluded.delete(area.id);
          if (state.area !== area.id) select(area.id);
          else redrawLegend();
          locate();
          openArea(area.id,pid,anchorOf(area.id,pid),null);
        });
        li.className = "layer-item legend-item recon-region";
        li.classList.toggle("is-selected", state.area === area.id);
        const box = el("input","layer-check");
        box.type = "checkbox";
        box.checked = !excluded.has(area.id);
        box.setAttribute("aria-label","显示"+info.name);
        box.onchange = () => {
          if (box.checked) excluded.delete(area.id);
          else excluded.add(area.id);
          if (excluded.has(state.area)) state.area = "";
          redrawLegend();
        };
        li.prepend(box);
        return li;
      }));
      host.append(tools,list);
    }

    // 其余记载按类型分组，顺序与文献原图一致：城址、接触带、迁徙方向、待考。
    // 迁徙方向跟着「迁徙路线」勾选：图例里有这一组，地图上才画路线。
    const kinds = state.moves ? ["site", "contact", "migration", "unlocated"] : ["site", "contact", "unlocated"];
    groups.push(...kindNodes(ownRecords(pid), 2, "kind", kinds));

    if (state.points) {
      const points = data.points.filter(item => item.period === pid);
      if (points.length) {
        const items = points.map(point => legendItem(
          point.id, point.place, point.sense ? `（${point.sense}）` : "", "", "history-site", "",
          () => openPoint(point)
        ));
        groups.push(legendNode("site", POINT_LABEL, items.length, 2, [legendList(items)]));
      }
    }

    // 以往各年代：此前各年代的记载按年代分节，每节再按类型分组；默认收起。
    const earlierNodes = [];
    for (const period of earlierPeriods(pid)) {
      const nodes = kindNodes(ownRecords(period.id), 3, `earlier:${period.id}`, KIND_ORDER);
      if (nodes.length) {
        earlierNodes.push(legendNode(`earlier:${period.id}`, periodName(period.id), nodes.length, 2, nodes));
      }
    }

    host.append(...groups);
    if (earlierNodes.length) {
      host.append(legendNode("earlier", copyText("map.legendGroups.earlier", "以往各年代"),
        earlierNodes.length, 1, earlierNodes));
    }
    host.hidden = !host.childElementCount;
  }

  /* ---------- 图例面板 ---------- */

  function hintText() {
    if (state.error) return "综合重建数据加载失败，正在显示文献原图。";
    if (!state.ready) return "正在载入综合重建数据…";
    if (state.simError && periodId() === "xihan" && !inSearchView()) {
      return "西汉分区数据加载失败，正在显示综合重建。";
    }
    return state.mode === "model"
      ? window.atlasEdits["label:modelHint"]?.text || "当前显示综合重建，汇集历代文献中的方言分区。"
      : window.atlasEdits["label:sourceHint"]?.text || "当前显示文献原图，可逐条查看出处。";
  }

  function syncModeButtons() {
    const source = byId("modeSource");
    if (!source) return;
    const on = state.mode !== "model" || Boolean(state.error);
    source.checked = on;
    source.setAttribute("aria-checked", String(on));
    // 重建数据没到就没有综合重建可切回：开关只能停在原图这一侧。
    source.disabled = Boolean(state.error);
  }

  function syncReadout() {
    const readout = byId("reconReadout");
    if (!readout) return;
    readout.replaceChildren();
    if (!data) return;
    const pid = periodId();
    const info = describe(state.area, pid);
    if (!info) {
      readout.append(el("p", "compare-hint", `${periodName(pid)}地图标出了 ${drawnCount(pid)} 个地区。`));
      return;
    }
    readout.append(el("p", "recon-head", info.head));
    readout.append(el("p", "compare-hint", info.shortScope));
  }

  function locate() {
    const atlas = api();
    const leaflet = L();
    if (!atlas || !atlas.map || !leaflet || !data) return;
    const pid = periodId();
    const bounds = leaflet.latLngBounds([]);
    const extend = shape => {
      if (!shape || !shape.coordinates) return;
      bounds.extend(leaflet.latLngBounds(shape.coordinates.flat(2)));
    };
    if (simCovers(pid)) {
      const row = simArea(state.area);
      if (!row) return;
      extend(sim.shapes[row.shape]);
    } else {
      const area = areas.get(state.area);
      if (!area) return;
      const extendRow = row => {
        if (!row || row.shape === null || row.shape === undefined) return;
        extend(data.shapes[row.shape]);
      };
      // 本年代没有画出这一地区时，退回它在各年代的全部范围，视野不会因为换年代而跳。
      const own = area.periods[pid];
      if (own && own.shape !== null && own.shape !== undefined) extendRow(own);
      else Object.values(area.periods).forEach(extendRow);
    }
    if (bounds.isValid()) atlas.map.fitBounds(bounds, { padding: [54, 54], maxZoom: 7, animate: false });
  }

  function fillAreaSelect() {
    const select = byId("reconArea");
    if (!select || !data) return;
    select.replaceChildren(new Option("全部地区", ""));
    // 下拉列的是地域名：它不随年代变，和文献原图的地区下拉是同一套说法。
    data.areas.forEach(area => select.add(new Option(area.name, area.id)));
    select.value = state.area;
  }

  /* ---------- 状态 ---------- */

  function select(areaId) {
    const next = areas.has(areaId) ? areaId : "";
    if (next) excluded.delete(next);
    if (next === state.area) return;
    state.area = next;
    const own = byId("reconArea");
    if (own && own.value !== next) own.value = next;
    // 文献原图的下拉跟着同一个地区：两个模式看到的是同一个地区。
    const track = byId("historyTrack");
    if (track && track.value !== next) track.value = next;
    render();
  }

  function setMode(mode) {
    if (mode !== "model" && mode !== "source") return;
    if (mode === "model" && state.error) return;
    const changed = state.mode !== mode;
    state.mode = mode;
    render();
    // 两种模式看的是同一批记载：切开关后由深链接把选中的那条在新模式里重新打开。
    if (changed) document.dispatchEvent(new CustomEvent("atlas-mode", { detail: { mode } }));
  }

  function render() {
    const atlas = api();
    const historical = isHistorical();
    if (periodId() !== legendPeriod) {
      legendPeriod = periodId();
      excluded.clear();
      openNodes.clear();
    }
    const modelOn = state.mode === "model" && !state.error;
    // 只有重建真的接管主图时才切样式：近现代仍按调查资料画，图例树照旧。
    const owned = historical && modelOn;
    const modePanel = byId("mapModePanel");
    if (modePanel) modePanel.hidden = !historical;
    const panel = byId("reconPanel");
    if (panel) panel.hidden = !owned;
    const shell = byId("mapShell");
    if (shell) {
      shell.classList.toggle("mode-model", owned);
      shell.classList.toggle("mode-source", historical && !modelOn);
    }
    const comparison = window.atlasComparison;
    if (comparison && comparison.setEnabled) comparison.setEnabled(!owned);
    syncModeButtons();
    const hint = byId("modeHint");
    if (hint) hint.textContent = hintText();
    clear();
    if (atlas && atlas.map && ownsMap() && data && ensureLayers()) {
      const pid = periodId();
      drawAreas(atlas, pid);
      drawPoints(pid);
    }
    renderLegend();
    syncReadout();
    document.dispatchEvent(new CustomEvent("atlas-reconstruction"));
    // 深链接或查词区在重建数据到达前点过一条记载：数据到了就在这里补开。
    if (pendingFocus && data) {
      const item = pendingFocus;
      pendingFocus = null;
      if (ownsMap()) openFocused(item.id, item.word);
    }
  }

  // 数据晚到后的那一次重画：重画会收起气泡，读者还开着的那条记载原样再开一次。
  function renderAfterLoad() {
    const keep = currentFocus();
    render();
    if (keep && !popup) openFocused(keep.id, keep.word);
  }

  function load(payload) {
    if (!payload || payload.version !== 2 || !Array.isArray(payload.areas) ||
        !Array.isArray(payload.shapes) || !Array.isArray(payload.periods) ||
        !Array.isArray(payload.points) || !Array.isArray(payload.changes)) {
      throw new Error("综合重建数据格式不对");
    }
    const known = new Set((api() && api().periods ? api().periods : []).map(item => item.id));
    if (known.size && payload.periods.some(item => !known.has(item.id))) {
      throw new Error("综合重建数据与年代表不匹配");
    }
    data = window.EditorCore.reconstruction(payload, window.atlasEdits);
    areas.clear();
    periods.clear();
    data.areas.forEach(area => areas.set(area.id, area));
    data.periods.forEach(period => periods.set(period.id, period));
    fillAreaSelect();
    state.ready = true;
  }

  function loadSim(payload) {
    if (!payload || payload.simulated !== true || payload.period !== "xihan" ||
        !Array.isArray(payload.areas) || !Array.isArray(payload.shapes)) {
      throw new Error("西汉分区数据格式不对");
    }
    const known = new Set(data ? data.areas.map(item => item.id) : []);
    if (known.size && payload.areas.some(item => !known.has(item.id))) {
      throw new Error("西汉分区数据与地区表不匹配");
    }
    sim = window.EditorCore.reconstruction(payload, window.atlasEdits, true);
    state.simReady = true;
    state.simError = "";
  }

  function start() {
    const source = byId("modeSource");
    if (source) {
      source.addEventListener("change", () => setMode(source.checked ? "source" : "model"));
    }
    const areaSelect = byId("reconArea");
    if (areaSelect) areaSelect.addEventListener("change", () => select(areaSelect.value));
    const locateButton = byId("reconLocate");
    if (locateButton) locateButton.addEventListener("click", locate);
    const pointsBox = byId("reconPoints");
    if (pointsBox) state.points = pointsBox.checked;
    if (pointsBox) pointsBox.addEventListener("change", () => {
      state.points = pointsBox.checked;
      render();
    });
    const movesBox = byId("reconMoves");
    if (movesBox) state.moves = movesBox.checked;
    if (movesBox) movesBox.addEventListener("change", () => {
      state.moves = movesBox.checked;
      render();
    });
    const track = byId("historyTrack");
    if (track) track.addEventListener("change", () => {
      // 文献原图里选了地区，综合重建跟着选同一个。
      if (state.area === track.value) return;
      state.area = areas.has(track.value) ? track.value : "";
      const own = byId("reconArea");
      if (own) own.value = state.area;
      render();
    });
    document.addEventListener("atlas-period", render);
    const shell = byId("mapShell");
    if (shell && window.MutationObserver) {
      // 检索视图进出时主图要跟着换：只看这一项，别的地方改 class 不必重画。
      let searching = inSearchView();
      new window.MutationObserver(() => {
        if (inSearchView() === searching) return;
        searching = inSearchView();
        render();
      }).observe(shell, { attributes: true, attributeFilter: ["class"] });
    }
    render();
    const strict = fetch(DATA_URL, { cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(load);
    strict
      .then(renderAfterLoad)
      .catch(error => {
        console.warn("[atlas] 综合重建数据不可用，改显示文献原图", error);
        state.error = String(error);
        state.ready = false;
        render();
      });
    // 模拟数据跟在综合重建之后载入：地区表要先有，才能核对模拟里的地区。
    strict
      .then(() => fetch(SIM_URL, { cache: "no-cache" }))
      .then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(loadSim)
      .then(renderAfterLoad)
      .catch(error => {
        // 综合重建没到时提示已经写明，这里不必再报一次。
        if (state.error) return;
        console.warn("[atlas] 西汉分区数据不可用，西汉仍显示综合重建", error);
        state.simError = String(error);
        state.simReady = false;
        sim = null;
        render();
      });
  }

  window.atlasReconstruction = {
    get ready() { return state.ready; },
    get error() { return state.error; },
    get data() { return data; },
    get simulation() { return sim; },
    get mode() { return state.error ? "source" : state.mode; },
    get area() { return state.area; },
    get period() { return periodId(); },
    get labels() { return labels; },
    ownsMap,
    simCovers,
    showMoves,
    select,
    setMode,
    render,
    describe,
    drawnCount,
    changeText,
    sourceLink,
    areaName,
    periodName,
    eachDot: callback => dots.forEach((marker, key) => callback(marker, key)),
    appendLinks,
    focusWord,
    focusRecord
  };

  try {
    start();
  } catch (error) {
    console.warn("[atlas] 综合重建图层没有接上", error);
  }
})();
