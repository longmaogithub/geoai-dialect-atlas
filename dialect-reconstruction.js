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

  const inSearchView = () => {
    const shell = byId("mapShell");
    return Boolean(shell && shell.classList.contains("show-results"));
  };
  const periodId = () => (api() ? api().periodId : "") || "";
  const isHistorical = () => Boolean(periodId()) && periodId() !== "modern" && !inSearchView();
  const periodName = id => (periods.get(id) || {}).display || (periods.get(id) || {}).name || id;
  // 显示名：有可核语言名就用语言名，否则沿用地域名。命名依据留在数据里，界面不写。
  const displayName = area => (area && (area.displayName || area.name)) || "";
  const areaName = id => {
    const area = areas.get(id);
    return area ? displayName(area) : id;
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
    closePopup();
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
    popup = leaflet.popup({ maxWidth: 320, minWidth: 250, className: "recon-popup-shell" })
      .setLatLng(latlng).setContent(content);
    popup.openOn(atlas.map);
  }

  /* ---------- 文案 ---------- */

  function basisParts(row) {
    const parts = [];
    for (const kind of ["documented", "statement", "proxy"]) {
      if (row[kind]) parts.push(`${data.classes[kind]} ${row[kind]} 个县`);
    }
    if (row.inferred) parts.push(`按前后证据推测 ${row.inferred} 个县`);
    return parts;
  }

  // 一个地区在一个年代里的全部说法：图例读数、点击详情和「方言变迁」共用这一份。
  function describe(areaId, pid) {
    if (simCovers(pid)) return describeSim(areaId, pid);
    const area = areas.get(areaId);
    if (!area || !data) return null;
    const row = area.periods[pid];
    const period = periodName(pid);
    const name = displayName(area);
    const drawn = Boolean(row) && row.shape !== null && row.shape !== undefined;
    let scope;
    if (!row) scope = `${period}的记载里没有${name}，图中留白。`;
    else if (!drawn) scope = `${period}有${name}的记载，但画不出范围。`;
    else scope = `${period}的记载指向${name} ${row.units} 个县。`;
    return {
      area,
      period,
      row: row || null,
      drawn,
      head: `${name} · ${period}`,
      scope,
      shortScope: drawn ? `记载指向 ${row.units} 个县。` : scope,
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
    return {
      area: row,
      period: periodName(pid),
      row,
      drawn: true,
      head: `${displayName(row)} · ${periodName(pid)}`,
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

  // 点击详情只写年代、名称和范围：依据、记载与待考留在「方言变迁」区块里，弹窗不写理由。
  function openArea(areaId, pid, latlng) {
    const info = describe(areaId, pid);
    if (!info) return;
    const box = el("div", "recon-popup");
    box.append(el("p", "popup-kind", info.period));
    box.append(el("h4", "", displayName(info.area)));
    box.append(el("p", "recon-scope", info.shortScope));
    openPopup(latlng, box);
  }

  function openPoint(point, marker) {
    const box = el("div", "recon-popup");
    box.append(el("p", "popup-kind", periodName(point.period) + " · 城邑记载点"));
    box.append(el("h4", "", point.place));
    const detail = [point.featureType, point.sense].filter(Boolean).join(" · ");
    const value = point.ipa || point.value || "";
    box.append(el("p", "recon-scope", detail + (value ? "：" + value : "")));
    const source = data.sources[point.passage];
    if (source) {
      const line = el("p", "recon-record");
      line.append(link(source[1], "查看出处"));
      line.firstChild.title = source[0];
      box.append(line);
    }
    // 模拟图上按模拟范围说落在哪里，其余情况按综合重建的范围说。
    const covered = simCovers(point.period) && sim.pointCoverage
      ? (sim.pointCoverage[point.id] || [])
      : (point.coveredBy || []);
    if (covered.length) {
      box.append(el("p", "recon-note", "落在" + covered.map(areaName).join("、") + "的范围内。"));
    }
    openPopup(marker.getLatLng(), box);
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
      if (!shape || !shape.coordinates) continue;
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
        node.setAttribute("aria-label", `${displayName(area)} · ${periodName(pid)}`);
      }
      if (!shape.point || muted) continue;
      const box = el("span", "comparison-title", displayName(area));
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
      if (point.period !== pid) continue;
      const marker = leaflet.circleMarker([point.lat, point.lon], {
        pane: "pointsPane", radius: 7,
        className: "evidence-dot point-historical is-current reconstruction-point",
        bubblingMouseEvents: false
      });
      marker.on("click", () => openPoint(point, marker));
      markers.addLayer(marker);
      const node = marker.getElement();
      if (node) node.setAttribute("aria-label", `城邑记载点 · ${point.place} · ${periodName(pid)}`);
    }
  }

  /* ---------- 图例面板 ---------- */

  function hintText() {
    if (state.error) return "综合重建数据加载失败，正在显示文献原图。";
    if (!state.ready) return "正在载入综合重建数据…";
    if (state.simError && periodId() === "xihan" && !inSearchView()) {
      return "西汉分区数据加载失败，正在显示综合重建。";
    }
    return state.mode === "model"
      ? "当前显示综合重建：按历代文献统一重建的方言区绘制。"
      : "当前显示文献原图：按文献记载的方言区绘制。";
  }

  function syncModeButtons() {
    const model = byId("modeModel");
    const source = byId("modeSource");
    if (!model || !source) return;
    model.setAttribute("aria-checked", String(state.mode === "model" && !state.error));
    source.setAttribute("aria-checked", String(state.mode !== "model" || Boolean(state.error)));
    model.disabled = Boolean(state.error);
  }

  function syncReadout() {
    const readout = byId("reconReadout");
    if (!readout) return;
    readout.replaceChildren();
    if (!data) return;
    const pid = periodId();
    const info = describe(state.area, pid);
    if (!info) {
      readout.append(el("p", "compare-hint", `${periodName(pid)}有 ${drawnCount(pid)} 个地区画得出范围。`));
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
    data.areas.forEach(area => select.add(new Option(displayName(area), area.id)));
    select.value = state.area;
  }

  /* ---------- 状态 ---------- */

  function select(areaId) {
    const next = areas.has(areaId) ? areaId : "";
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
    state.mode = mode;
    render();
  }

  function render() {
    const atlas = api();
    const historical = isHistorical();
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
    syncReadout();
    document.dispatchEvent(new CustomEvent("atlas-reconstruction"));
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
    data = payload;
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
    sim = payload;
    state.simReady = true;
    state.simError = "";
  }

  function start() {
    const model = byId("modeModel");
    const source = byId("modeSource");
    if (model) model.addEventListener("click", () => setMode("model"));
    if (source) source.addEventListener("click", () => setMode("source"));
    const areaSelect = byId("reconArea");
    if (areaSelect) areaSelect.addEventListener("change", () => select(areaSelect.value));
    const locateButton = byId("reconLocate");
    if (locateButton) locateButton.addEventListener("click", locate);
    const pointsBox = byId("reconPoints");
    if (pointsBox) pointsBox.addEventListener("change", () => {
      state.points = pointsBox.checked;
      render();
    });
    const movesBox = byId("reconMoves");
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
      .then(render)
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
      .then(render)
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
    periodName
  };

  try {
    start();
  } catch (error) {
    console.warn("[atlas] 综合重建图层没有接上", error);
  }
})();
