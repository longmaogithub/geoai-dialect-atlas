/*
 * 高德地图提供地理底图，Leaflet 管理视野、分期资料和专题图层。
 * 研究数据使用 WGS84，经统一的显示投影叠加到 GCJ-02 地图上。
 * 词语检索在 app.js。现代调查点来自词表，历史地理资料按 data/atlas-data.js 分期。
 * 页面文案来自 data/site-copy.json，缺失时使用内置默认值，站点照常工作。
 */
(() => {
  "use strict";

  /* ---------- 站点文案 ---------- */

  const COPY_FALLBACK = {
    site: { title: "中国方言地图", tagline: "" },
    map: {
      zoomLabel: "放大", zoomUnit: "倍", zoomApply: "定位",
      zoomHint: "可输入 1 到 100000 之间的倍数，1 倍为全国视图",
      zoomInvalid: "请输入 1 到 100000 之间的数字",
      zoomInLabel: "放大地图", zoomOutLabel: "缩小地图", resetLabel: "复位", allLabel: "全部",
      layersTitle: "图层与图例", layersHint: "勾选决定地图上是否显示，点名称可以定位到对应内容",
      collapseLabel: "收起", expandLabel: "展开",
      selectAllLabel: "全选", invertSelectionLabel: "反选",
      eraGroupLabel: "本期内容", baseGroupLabel: "常驻图层",
      countyOnlyNote: "{names}这 {count} 种方言没有整片的范围，要放大到县级才看得到它们分布在哪些县",
      unlocatedHint: "文献有记载，位置无法确定，不在地图上标出",
      countyLoadFailed: "县级边界载入失败，先按示意范围显示；点「县级归属」可以重试",
      exitSearchLabel: "退出检索",
      exitSearchHint: "按 Esc 也可以退出",
      levelNotes: {
        nation: "显示方言分区和资料点",
        city: "显示资料点名称",
        street: "显示资料点名称和定位精度圈"
      },
      basemapLoading: "底图载入中", basemapName: "高德地图（现代地名）",
      reloadBase: "刷新底图", connectAmap: "连接高德",
      precisionRing: "圈的大小表示这个地点的定位精度"
    },
    layers: [
      { id: "dialect-range", label: "方言分区", hint: "各主要方言的大致范围" },
      { id: "county", label: "县级归属", hint: "放大到城区后按县显示方言归属" },
      { id: "survey-points", label: "现代调查点", hint: "有词表记录的调查地点" },
      { id: "history-region", label: "文献区域", hint: "文献提到的地域，位置为示意" },
      { id: "history-site", label: "城址", hint: "可以定位到具体城址的地点" },
      { id: "history-contact", label: "接触带", hint: "人群或语言接触的地带" },
      { id: "history-migration", label: "迁徙方向", hint: "人群迁徙的起讫方向" },
      { id: "history-unlocated", label: "位置待考", hint: "文献有记载，位置无法确定" },
      { id: "search-results", label: "检索结果", hint: "当前检索命中的地点和区域" }
    ]
  };

  let copy = COPY_FALLBACK;
  let copyPromise = null;

  function copyPath(path) {
    return String(path).split(".").reduce((node, key) => (node == null ? node : node[key]), copy);
  }

  function copyText(path, fallback = "") {
    const value = copyPath(path);
    return typeof value === "string" && value !== "" ? value : fallback;
  }

  function copyLayer(id) {
    const list = Array.isArray(copy.layers) ? copy.layers : COPY_FALLBACK.layers;
    return list.find(item => item && item.id === id) || COPY_FALLBACK.layers.find(item => item.id === id) ||
      { id, label: id, hint: "" };
  }

  function loadCopy() {
    if (copyPromise) return copyPromise;
    const request = window.__atlasSiteCopy ||
      fetch("data/site-copy.json", { cache: "no-cache" }).then(response => {
        if (!response.ok) throw new Error("site-copy HTTP " + response.status);
        return response.json();
      });
    copyPromise = request
      .then(payload => {
        if (payload && typeof payload === "object") {
          copy = { ...COPY_FALLBACK, ...payload, map: { ...COPY_FALLBACK.map, ...(payload.map || {}) } };
        }
        return copy;
      })
      .catch(() => COPY_FALLBACK);
    return copyPromise;
  }

  window.SiteCopy = {
    load: loadCopy,
    get: () => copy,
    text: copyText,
    layer: copyLayer,
    path: copyPath
  };

  /* ---------- 常量与元素 ---------- */

  const data = window.ATLAS_DATA;
  const shell = document.getElementById("mapShell");
  const viewport = document.getElementById("mapViewport");
  const zoomState = document.getElementById("zoomState");
  const precisionText = document.getElementById("precisionText");
  const basemapCaption = document.getElementById("basemapCaption");
  const basemapStatus = document.getElementById("basemapStatus");
  const timeline = document.getElementById("timeline");
  const legend = document.getElementById("legend");
  const legendPoints = document.getElementById("legendPoints");
  const legendBase = document.getElementById("legendBase");
  const legendNote = document.getElementById("legendNote");
  const eraGroupTitle = document.getElementById("eraGroupTitle");
  const baseGroupTitle = document.getElementById("baseGroupTitle");
  const historyList = document.getElementById("historyList");
  const zoomForm = document.getElementById("zoomControl");
  const zoomInput = document.getElementById("zoomTimes");
  const zoomHint = document.getElementById("zoomHint");
  const layerPanelToggle = document.getElementById("layerPanelToggle");
  const layerPanelBody = document.getElementById("layerPanelBody");

  const HOME_BOUNDS = [[17.5, 72], [54, 136]];
  const HOME_MAX_ZOOM = 6;
  const NOTE_MIN_ZOOM = 5;
  const FOCUS_ZOOM = 13;
  const TIMES_MIN = 1;
  const TIMES_MAX = 100000;
  const LEVELS = [
    { id: "nation", min: 0, label: "全国" },
    { id: "city", min: 9, label: "城区" },
    { id: "street", min: 14, label: "街巷" }
  ];
  const GROUP_ZH = { Mandarin: "官话", Wu: "吴语", Yue: "粤语", Min: "闽语", Hakka: "客家话", Xiang: "湘语", Gan: "赣语" };
  const atlas = window.DIALECT_ATLAS || null;
  const MODERN_ERA = "近现代";
  const DIALECT_LOCAL_ZOOM = 7;
  // 点图例聚焦某个方言时允许放大到的级别。上限写死 5 时，闽语这类范围较大的分区
  // 拟合完仍是一整张全国图，看起来像没有反应。
  const DIALECT_FOCUS_MAX_ZOOM = 8;
  const COUNTY_GEOJSON_URL = "data/county-geometry.json";
  const PRECISION_MIN_ZOOM = 9;
  const CLUSTER_MIN_POINTS = 60;
  const CLUSTER_MAX_ZOOM = 10;
  const CLUSTER_CELL = 46;

  // Okabe-Ito 与 Paul Tol 的色盲友好色，按大区固定分配，图例与地图共用同一份。
  const DIALECT_COLORS = {
    mandarin: "#E69F00", jin: "#8C510A", wu: "#0072B2", hui: "#56B4E9",
    gan: "#009E73", xiang: "#CC79A7", min: "#F0E442", yue: "#D55E00",
    hakka: "#117733", ping: "#882255", danzhou: "#332288", xianghua: "#44AA99",
    junhua: "#999933", changliu: "#DDCC77", danjia: "#88CCEE", mai: "#AA4499"
  };

  // 定位精度圈半径（米）。放大后用它说明这个点只能精确到多大范围。
  const PRECISION_RADIUS_M = {
    "村": 800, "乡镇": 4000, "县级": 20000, "市县级概位": 25000,
    "市级": 60000, "省级": 200000, "跨地域示意": 60000
  };

  let map = null;
  let retryBasemap = () => {};
  let currentEra = data.eras.length - 1;
  let points = [];
  let focusedPoint = null;
  let focusedItem = null;
  let regionLabels = [];
  let contextLabels = [];
  let declutterFrame = 0;
  let declutterTimer = 0;
  const problems = { engine: false, offline: !navigator.onLine, tiles: "", data: false };
  const layers = {};
  let dialectIndex = null;
  let dialectRangeLayers = new Map();
  let dialectScale = "range";
  let selectedDialectNodeId = "";
  let selectedDialectUnitId = "";
  let countyLayer = null;
  let countyLoadPromise = null;
  let countyLoadError = "";
  let countyEnabled = true;
  let pointsVisible = true;
  let resultsVisible = true;
  const features = new Map();
  const hiddenFeatures = new Set();
  let selectedFeatureId = "";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // 深链接靠这两个事件得知读者选中了什么、换到了哪一期（deeplink.js 监听）。
  function notifySelection(kind, id) {
    document.dispatchEvent(new CustomEvent("atlas-select", { detail: { kind: kind || "", id: id || "" } }));
  }

  function notifyEra(index) {
    const era = data.eras[index];
    if (era) document.dispatchEvent(new CustomEvent("atlas-era", { detail: { index, name: era.name } }));
  }

  function formatCoord(lat, lon) {
    return `${Math.abs(lat).toFixed(4)}°${lat >= 0 ? "N" : "S"}，${Math.abs(lon).toFixed(4)}°${lon >= 0 ? "E" : "W"}`;
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const radius = 6371;
    const toRad = value => (value * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * radius * Math.asin(Math.sqrt(a));
  }

  function sourceLink(url) {
    if (!/^https?:\/\//i.test(String(url || ""))) return null;
    const link = el("a", "", "出处");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }

  function dialectColor(id, fallback) {
    return DIALECT_COLORS[id] || fallback || "#8c8375";
  }

  /* ---------- 底图状态 ---------- */

  function refreshStatus() {
    const state = problems.engine ? "engine" : problems.offline ? "offline" : problems.tiles ? problems.tiles : problems.data ? "data" : "";
    shell.classList.toggle("basemap-failed", ["engine", "offline", "error", "timeout"].includes(state));
    basemapStatus.hidden = !state;
    basemapStatus.replaceChildren();
    if (!state) return;
    const copy = {
      engine: ["地图引擎没有载入", "vendor/leaflet/leaflet.js 读取失败，地图无法显示。请检查文件是否完整。"],
      offline: ["当前处于离线状态", "网络恢复后会自动重试底图；现在仍可查看调查点和历史资料。"],
      error: ["底图加载失败", `高德地图未载入，请检查网络后重试。调查点和历史资料仍可查看。`],
      timeout: ["底图加载超时", `高德地图在 12 秒内没有返回视野。调查点和历史资料仍可查看。`],
      data: ["资料点没有载入", "data/lexicon-records.json 读取失败，词表资料点暂时不可用。"]
    }[state];
    basemapStatus.append(el("strong", "", copy[0]), el("span", "", copy[1]));
    if (state === "engine" || state === "data") return;
    const retry = el("button", "", "重试");
    retry.type = "button";
    retry.addEventListener("click", retryBasemap);
    basemapStatus.append(retry);
  }

  /* ---------- 地图与三个尺度 ---------- */

  function homePadding() {
    const narrow = viewport.clientWidth < 520;
    return {
      topLeft: L.point(narrow ? 10 : 24, topInset() + 6),
      bottomRight: L.point(narrow ? 10 : 300, bottomInset() + 6)
    };
  }

  // 全国默认视图的缩放级别。倍数 = 2^(zoom − baseZoom)，1 倍即回到这个级别。
  function homeZoom() {
    if (!map) return HOME_MAX_ZOOM;
    const pad = homePadding();
    return Math.min(HOME_MAX_ZOOM, map.getBoundsZoom(HOME_BOUNDS, false, pad.topLeft.add(pad.bottomRight)));
  }

  // Leaflet 的 fitBounds 只按内边距缩小级别，不会按内边距偏移中心。
  // 这里把中心挪到没有被控件占住的空区中央，全国视图才落在可视区域的正中。
  function goHome() {
    if (!map) return;
    const pad = homePadding();
    const zoom = homeZoom();
    const shift = L.point(
      (pad.bottomRight.x - pad.topLeft.x) / 2,
      (pad.bottomRight.y - pad.topLeft.y) / 2
    );
    const center = map.unproject(
      map.project(L.latLngBounds(HOME_BOUNDS).getCenter(), zoom).add(shift), zoom
    );
    map.setView(center, zoom, { animate: false });
  }

  function currentTimes() {
    return map ? Math.pow(2, map.getZoom() - homeZoom()) : 1;
  }

  function formatTimes(value) {
    if (value < 10) return String(Math.round(value * 10) / 10);
    return String(Math.round(value));
  }

  function initMap() {
    if (!window.L || !window.AtlasBase) {
      problems.engine = true;
      return;
    }
    map = L.map("atlasMap", {
      crs: AtlasBase.crs(),
      zoomAnimation: false,
      zoomControl: false,
      fadeAnimation: false, // 切换时期立即清除旧标签与气泡，连续切换也不叠字。
      zoomSnap: 0,
      zoomDelta: 1,
      wheelPxPerZoomLevel: 90,
      minZoom: 3,
      maxZoom: 19,
      maxBounds: [[-30, 10], [80, 180]],
      maxBoundsViscosity: 0.6
    });
    ["regions", "counties", "context", "precision", "points", "labels", "pin"].forEach((name, index) => {
      map.createPane(`${name}Pane`).style.zIndex = String(410 + index * 10);
    });
    layers.regions = L.layerGroup().addTo(map);
    layers.context = L.layerGroup().addTo(map);
    layers.precision = L.layerGroup().addTo(map);
    layers.points = L.layerGroup().addTo(map);
    layers.pin = L.layerGroup().addTo(map);
    layers.results = L.featureGroup().addTo(map);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
    map.on("zoom", applyLevel).on("zoomend", onZoomEnd);
    map.setView([35, 105], 4, { animate: false });
    goHome();
    const refresh = el("button", "reload-base", copyText("map.reloadBase", "刷新底图"));
    refresh.type = "button";
    refresh.addEventListener("click", () => retryBasemap());
    basemapCaption.replaceChildren(copyText("map.basemapName", "高德地图（现代地名）"), refresh);
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution('<a href="https://www.amap.com/" target="_blank" rel="noopener">高德地图</a> | <a href="https://map.amap.com/doc/serviceitem.html" target="_blank" rel="noopener">服务条款</a> | <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    retryBasemap = AtlasBase.attach(map, document.getElementById("geoBase"), state => {
      problems.tiles = state;
      refreshStatus();
    });
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
        syncInsets();
        applyLevel();
        scheduleDeclutter();
      }).observe(viewport);
    }
  }

  let countyNoteText = "";

  // 县级边界读不到时说明原因，并说明地图仍在按示意范围显示。
  function renderCountyNote() {
    const note = document.getElementById("countyNote");
    if (!note) return;
    const text = countyLoadError && isModernEra()
      ? copyText("map.countyLoadFailed", "县级边界载入失败，先按示意范围显示；点「县级归属」可以重试")
      : "";
    if (text === countyNoteText) return;
    countyNoteText = text;
    note.textContent = text;
    note.hidden = !text;
  }

  function applyLevel() {
    if (!map) return;
    const zoom = map.getZoom();
    const level = LEVELS.reduce((current, item) => (zoom >= item.min ? item : current), LEVELS[0]);
    const wasLocal = shell.classList.contains("dialect-local");
    // 县级边界是懒加载的：进入县级尺度就发起请求，但画出来之前先留着示意范围，
    // 否则加载那几秒地图上一块方言边界都没有。
    const wanted = countyEnabled && isModernEra() && zoom >= DIALECT_LOCAL_ZOOM;
    if (wanted && !countyLayer) ensureCountyLayer();
    const local = wanted && Boolean(countyLayer);
    shell.dataset.level = level.id;
    shell.classList.toggle("hide-historical-sites", zoom >= 12);
    shell.classList.toggle("show-notes", zoom >= NOTE_MIN_ZOOM);
    shell.classList.toggle("dialect-local", local);
    const times = currentTimes();
    const timesText = formatTimes(times);
    if (document.activeElement !== zoomInput) zoomInput.value = timesText;
    // 读屏播报：先说尺度，再说倍数；precisionText 说明这一级在地图上画了什么。
    zoomState.textContent = `${level.label}，${copyText("map.zoomLabel", "放大")} ${timesText} ${copyText("map.zoomUnit", "倍")}`;
    precisionText.textContent = `${level.label}：${copyText(`map.levelNotes.${level.id}`, "")}`;
    if (local) dialectScale = "county";
    else if (isModernEra()) dialectScale = "range";
    setCountyVisible(local);
    renderCountyNote();
    if (local !== wasLocal) updateDialectRangeStyles();
  }

  function onZoomEnd() {
    applyLevel();
    if (historyPopup && map.hasLayer(historyPopup)) {
      const site = historyPopup.getContent().dataset.geometry === "site";
      if (map.getZoom() >= (site ? 12 : 9)) historyPopup.remove();
    }
    updatePointLayers();
    scheduleDeclutter();
  }

  function applyTimes(raw) {
    if (!map) return false;
    const value = Number(raw);
    if (!Number.isFinite(value) || value < TIMES_MIN || value > TIMES_MAX) {
      setZoomHint(copyText("map.zoomInvalid", "请输入 1 到 100000 之间的数字"), true);
      return false;
    }
    const target = homeZoom() + Math.log2(value);
    const zoom = Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), target));
    map.setZoom(zoom, { animate: false });
    applyLevel();
    zoomInput.value = formatTimes(currentTimes());
    setZoomHint(copyText("map.zoomHint", ""), false);
    return true;
  }

  function setZoomHint(text, invalid) {
    if (!zoomHint) return;
    if (text) zoomHint.textContent = text;
    zoomHint.classList.toggle("is-invalid", Boolean(invalid));
  }

  /* ---------- 近现代：范围与县级归属 ---------- */

  function isModernEra() {
    return !searchView && data.eras[currentEra]?.name === MODERN_ERA;
  }

  function ensureDialectIndex() {
    if (dialectIndex || !atlas) return dialectIndex;
    const nodes = new Map(atlas.nodes.map(node => [node.id, node]));
    const units = new Map(atlas.units.map(unit => [unit.id, unit]));
    const nodeUnits = new Map();
    atlas.units.forEach(unit => {
      const ids = new Set();
      unit.records.forEach(record => {
        ids.add(`g:${record.group}`);
        ids.add(`a:${record.group}:${record.area}`);
        ids.add(`b:${record.group}:${record.area}:${record.branch}`);
        if (record.sub) ids.add(`s:${record.group}:${record.area}:${record.branch}:${record.sub}`);
      });
      ids.forEach(id => {
        if (!nodeUnits.has(id)) nodeUnits.set(id, new Set());
        nodeUnits.get(id).add(unit.id);
      });
    });
    dialectIndex = {
      nodes,
      units,
      nodeUnits,
      colors: new Map(atlas.meta.legend.map(item => [item.id, dialectColor(item.id, item.color)]))
    };
    return dialectIndex;
  }

  function currentDialectNode() {
    if (!selectedDialectNodeId || !dialectIndex) return null;
    return dialectIndex.nodes.get(selectedDialectNodeId) || null;
  }

  function currentDialectUnit() {
    if (!selectedDialectUnitId || !dialectIndex) return null;
    return dialectIndex.units.get(selectedDialectUnitId) || null;
  }

  function dialectState() {
    const index = ensureDialectIndex();
    const node = currentDialectNode();
    const unit = currentDialectUnit();
    return {
      era: searchView ? searchView.era || "全部时代" : data.eras[currentEra].name,
      searching: Boolean(searchView),
      isModern: isModernEra(),
      scale: dialectScale,
      local: shell.classList.contains("dialect-local"),
      selectedNodeId: selectedDialectNodeId,
      selectedUnitId: selectedDialectUnitId,
      selectedNode: node && {
        id: node.id, name: node.name, level: node.level, levelLabel: node.levelLabel,
        rangeOwnerId: node.rangeOwnerId || ""
      },
      selectedUnit: unit && {
        id: unit.id, name: unit.name, precision: unit.precision, multiGroup: Boolean(unit.multiGroup),
        groupIds: unit.groupIds.slice(), recordCount: unit.records.length
      },
      countyStatus: countyLayer ? "ready" : countyLoadError ? "error" : countyLoadPromise ? "loading" : "idle",
      countyError: countyLoadError,
      countyFeatures: countyLayer ? countyLayer.getLayers().length : 0,
      hasCountyGeometry: Boolean(countyLayer),
      countyEnabled
    };
  }

  function setCountyVisible(visible) {
    if (!map) return;
    const pane = map.getPane("countiesPane");
    if (pane) pane.style.display = visible ? "" : "none";
  }

  function updateDialectRangeStyles() {
    if (!dialectRangeLayers.size) return;
    const node = currentDialectNode();
    const owner = node && node.rangeOwnerId;
    dialectRangeLayers.forEach((layer, group) => {
      const element = layer.getElement && layer.getElement();
      if (!element) return;
      element.classList.toggle("is-selected", owner === `g:${group}`);
      element.classList.toggle("is-dimmed", Boolean(node && owner !== `g:${group}`));
    });
  }

  function updateCountyStyles() {
    if (countyLayer) countyLayer.setStyle(countyStyle);
  }

  function renderDialectRanges() {
    if (!map || !atlas) return;
    layers.regions.clearLayers();
    regionLabels = [];
    dialectRangeLayers = new Map();
    atlas.ranges.features.forEach(feature => {
      const properties = feature.properties;
      const color = dialectColor(properties.id, properties.color);
      const layer = L.geoJSON(feature, {
        pane: "regionsPane",
        className: "region-shape dialect-range",
        interactive: true,
        style: { color, fillColor: color, weight: 1.6, fillOpacity: 0.24 }
      });
      layer.on("click", () => selectDialectNode(`g:${properties.id}`, { fit: false }));
      layer.on("add", updateDialectRangeStyles);
      dialectRangeLayers.set(properties.id, layer);
      // 标签锚在资料给出的标注点，而不是 GeoJSON 外接框中心；不显示任何点符号。
      const anchor = L.marker([properties.labelLat, properties.labelLon], {
        pane: "labelsPane",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: "range-label-anchor", html: "", iconSize: [0, 0] })
      });
      anchor.bindTooltip(properties.name, {
        permanent: true, direction: "center", className: "region-label dialect-range-label", pane: "labelsPane"
      });
      regionLabels.push({ layer: anchor, latlng: L.latLng(properties.labelLat, properties.labelLon), base: [0, 0] });
      const id = `dialect:${properties.id}`;
      addFeature({
        id,
        kind: "dialect-range",
        group: "era",
        list: "legend",
        label: properties.name,
        swatchColor: color,
        extraClass: "legend-item",
        layers: [{ layer, parent: layers.regions }, { layer: anchor, parent: layers.regions }],
        onFocus: () => {
          if (hiddenFeatures.has(id)) setFeatureVisible(id, true);
          selectDialectNode(`g:${properties.id}`, { fit: true, scale: "range" });
        }
      });
    });
    applyFeatureVisibility();
    updateDialectRangeStyles();
  }

  function unitColor(unit) {
    if (!unit || unit.multiGroup || unit.groupIds.length !== 1) return "#b8b0a1";
    return dialectIndex.colors.get(unit.groupIds[0]) || "#b8b0a1";
  }

  function countyStyle(feature) {
    const unit = dialectIndex && dialectIndex.units.get(feature.properties.unitId);
    if (!unit) return { opacity: 0, fillOpacity: 0 };
    const node = currentDialectNode();
    const member = node ? dialectIndex.nodeUnits.get(node.id)?.has(unit.id) ?? false : true;
    const isSelected = selectedDialectUnitId === unit.id;
    const isCity = unit.precision === "地级";
    let fillOpacity = isCity ? 0.06 : 0.5;
    let opacity = isCity ? 0.9 : 0.78;
    if (!member) {
      fillOpacity = 0.035;
      opacity = 0.2;
    }
    if (isSelected) {
      fillOpacity = 0.55;
      opacity = 1;
    }
    return {
      pane: "countiesPane",
      color: isSelected ? "#172b28" : unit.multiGroup ? "#776d5f" : "#fffaf0",
      weight: isSelected ? 2.6 : isCity ? 1.2 : 0.7,
      opacity,
      fillColor: unitColor(unit),
      fillOpacity,
      dashArray: isCity ? "6 4" : unit.multiGroup ? "3 2" : null,
      lineCap: "round",
      lineJoin: "round"
    };
  }

  function countyFeatureBounds(features) {
    const boxes = features
      .map(unit => unit && unit.geometry)
      .filter(Boolean)
      .map(box => [[box.minLat, box.minLon], [box.maxLat, box.maxLon]]);
    if (!boxes.length) return null;
    return [
      [Math.min(...boxes.map(box => box[0][0])), Math.min(...boxes.map(box => box[0][1]))],
      [Math.max(...boxes.map(box => box[1][0])), Math.max(...boxes.map(box => box[1][1]))]
    ];
  }

  function fitBoundsInCountyScale(bounds, maxZoom) {
    if (!map || !bounds) return;
    const center = L.latLngBounds(bounds).getCenter();
    const zoom = Math.max(DIALECT_LOCAL_ZOOM, Math.min(maxZoom, map.getBoundsZoom(bounds)));
    map.setView(center, zoom, { animate: false });
  }

  function nodeCountyUnits(node) {
    if (!node || !dialectIndex) return [];
    const ids = dialectIndex.nodeUnits.get(node.id) || new Set();
    return [...ids].map(id => dialectIndex.units.get(id)).filter(unit => unit && unit.geometry);
  }

  function fitDialectNode(node, scale) {
    if (!map || !node) return;
    if (scale === "range" && node.rangeOwnerId) {
      const owner = dialectIndex.nodes.get(node.rangeOwnerId);
      if (owner && owner.bounds) {
        map.fitBounds([[owner.bounds[1], owner.bounds[0]], [owner.bounds[3], owner.bounds[2]]], {
          paddingTopLeft: [30, topInset() + 10], paddingBottomRight: [30, bottomInset() + 10],
          maxZoom: DIALECT_FOCUS_MAX_ZOOM, animate: false
        });
        return;
      }
    }
    const bounds = countyFeatureBounds(nodeCountyUnits(node));
    if (bounds) fitBoundsInCountyScale(bounds, 9);
  }

  function selectDialectNode(id, options = {}) {
    const index = ensureDialectIndex();
    const node = index && index.nodes.get(id);
    if (!node) return false;
    selectedDialectNodeId = node.id;
    selectedDialectUnitId = "";
    if (options.scale) dialectScale = options.scale;
    updateDialectRangeStyles();
    updateCountyStyles();
    if (options.fit) fitDialectNode(node, options.scale || dialectScale);
    applyLevel();
    notifySelection("dialect", node.id);
    return true;
  }

  function selectDialectUnit(id, options = {}) {
    const index = ensureDialectIndex();
    const unit = index && index.units.get(id);
    if (!unit) return false;
    selectedDialectUnitId = unit.id;
    selectedDialectNodeId = "";
    dialectScale = "county";
    updateDialectRangeStyles();
    updateCountyStyles();
    if (options.fit && unit.geometry) {
      fitBoundsInCountyScale(
        [[unit.geometry.minLat, unit.geometry.minLon], [unit.geometry.maxLat, unit.geometry.maxLon]],
        10
      );
    }
    applyLevel();
    notifySelection("dialect", unit.id);
    return true;
  }

  function setDialectScale(scale, options = {}) {
    if (!["range", "county"].includes(scale)) return false;
    dialectScale = scale;
    if (scale === "range") {
      const node = currentDialectNode();
      if (node && node.rangeOwnerId) fitDialectNode(node, "range");
      else if (map && !options.keepView) goHome();
      applyLevel();
    } else {
      ensureCountyLayer();
      const node = currentDialectNode();
      const unit = currentDialectUnit();
      if (node) fitDialectNode(node, "county");
      else if (unit && unit.geometry) {
        fitBoundsInCountyScale(
          [[unit.geometry.minLat, unit.geometry.minLon], [unit.geometry.maxLat, unit.geometry.maxLon]],
          10
        );
      } else if (map && !options.keepView) {
        map.setView([34, 108], DIALECT_LOCAL_ZOOM, { animate: false });
      }
      applyLevel();
    }
    return true;
  }

  function ensureCountyLayer(force) {
    if (!map || !atlas || countyLayer || countyLoadPromise) return;
    if (countyLoadError && !force) return;
    countyLoadError = "";
    countyLoadPromise = fetch(COUNTY_GEOJSON_URL)
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(payload => {
        const renderer = crispCanvas("countiesPane", 0.35);
        countyLayer = L.geoJSON(payload, {
          pane: "countiesPane",
          renderer,
          className: "county-shape",
          style: countyStyle,
          onEachFeature(feature, layer) {
            const unit = dialectIndex.units.get(feature.properties.unitId);
            if (!unit) return;
            layer.bindTooltip(
              `${unit.name}，${unit.groupNames.join("、")}${unit.precision === "地级" ? "（地级汇总）" : ""}`,
              { sticky: true, className: "county-tooltip" }
            );
            layer.on("click", () => selectDialectUnit(unit.id));
            layer.on("mouseover", () => {
              layer.setStyle({ weight: unit.precision === "地级" ? 2 : 1.7, opacity: 1 });
            });
            layer.on("mouseout", () => layer.setStyle(countyStyle(feature)));
          }
        });
        countyLayer.addTo(map);
        // 边界画出来之后才收起示意范围：applyLevel 按当前级别重新决定显示哪一层。
        applyLevel();
      })
      .catch(error => {
        countyLoadError = String(error && error.message ? error.message : error);
        console.warn("[atlas] 县级边界载入失败，继续显示示意范围", error);
        applyLevel();
      })
      .finally(() => {
        countyLoadPromise = null;
        updateCountyStyles();
      });
  }

  function retryCountyLayer() {
    if (countyLayer) return true;
    countyLoadError = "";
    ensureCountyLayer(true);
    return true;
  }

  // Leaflet 的 Canvas 渲染器只在 retina 时取 2 倍，高分屏（1.5 倍、3 倍）会发虚。
  // 这里按实际设备像素比取整后重写 _update，县级边界在高分屏上保持锐利。
  function crispCanvas(pane, padding) {
    const renderer = L.canvas({ pane, padding });
    const ratio = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
    if (ratio === 1 || !renderer._update || !L.Renderer) return renderer;
    try {
      renderer._update = function () {
        if (this._map._animatingZoom && this._bounds) return;
        L.Renderer.prototype._update.call(this);
        const bounds = this._bounds;
        const container = this._container;
        const size = bounds.getSize();
        L.DomUtil.setPosition(container, bounds.min);
        container.width = ratio * size.x;
        container.height = ratio * size.y;
        container.style.width = size.x + "px";
        container.style.height = size.y + "px";
        this._ctx.setTransform(1, 0, 0, 1, 0, 0);
        this._ctx.scale(ratio, ratio);
        this._ctx.translate(-bounds.min.x, -bounds.min.y);
        this.fire("update");
      };
    } catch (error) {
      console.warn("[atlas] 高分屏渲染器回退到默认实现", error);
    }
    return renderer;
  }

  /* ---------- 标签避让：区域名称和线注记在屏幕上互相错开 ---------- */
  function scheduleDeclutter() {
    window.cancelAnimationFrame(declutterFrame);
    window.clearTimeout(declutterTimer);
    declutterFrame = window.requestAnimationFrame(declutterLabels);
    // 字体或底图瓦片稍后完成时，标签宽度会变化；再排一次，避免首屏测到 0 宽度。
    declutterTimer = window.setTimeout(() => {
      declutterFrame = window.requestAnimationFrame(declutterLabels);
    }, 320);
  }

  function declutterLabels() {
    if (!map) return;
    const placed = [];
    if (searchView) {
      // 标签可以省略，邻近调查点的点心要留给读者点选。
      for (const layer of searchView.layers.values()) {
        if (!layer.getLatLng) continue;
        const {x, y} = map.latLngToContainerPoint(layer.getLatLng());
        placed.push({left: x - 10, top: y - 10, right: x + 10, bottom: y + 10});
      }
    }
    const nation = shell.dataset.level === "nation";
    if (nation || searchView) {
      regionLabels.concat(contextLabels).forEach(item => {
        const tooltip = item.layer.getTooltip();
        const node = tooltip && tooltip._container;
        if (!node || !node.offsetWidth) return;
        const anchor = map.latLngToContainerPoint(item.latlng);
        const width = node.offsetWidth;
        const height = node.offsetHeight;
        const step = height + 4;
        const half = width / 2 + 12;
        const candidates = [
          [0, 0], [0, -step], [0, step], [0, -2 * step], [0, 2 * step],
          [-half, 0], [half, 0], [-half, -step], [half, -step], [-half, step], [half, step]
        ];
        // 找不到不打架的位置就隐藏标签。默认取第一个候选会让互相压住的标签全部留在屏幕上。
        let chosen = null;
        const offsets = item.layer.getLatLng ? [[0, 0], [0, 42]] : [[0, 0]];
        for (const candidate of searchView ? offsets : candidates) {
          const left = anchor.x + item.base[0] + candidate[0] - width / 2;
          const top = anchor.y + item.base[1] + candidate[1] - height / 2;
          const clash = placed.some(other => left < other.right && left + width > other.left && top < other.bottom && top + height > other.top);
          if (!clash) {
            chosen = candidate;
            break;
          }
        }
        node.style.visibility = chosen ? "" : "hidden";
        if (!chosen) return;
        const left = anchor.x + item.base[0] + chosen[0] - width / 2;
        const top = anchor.y + item.base[1] + chosen[1] - height / 2;
        tooltip.options.offset = [item.base[0] + chosen[0], item.base[1] + chosen[1]];
        tooltip.update();
        placed.push({ left, top, right: left + width, bottom: top + height });
      });
    }
    if (!nation) declutterPointLabels(placed);
  }

  function declutterPointLabels(placed) {
    points.forEach(point => {
      const tooltip = point.marker.getTooltip();
      const node = tooltip && tooltip._container;
      if (!node) return;
      if (!node.offsetWidth) return;
      const anchor = map.latLngToContainerPoint(point.marker.getLatLng());
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const left = anchor.x + 10;
      const top = anchor.y - height / 2;
      const clash = placed.some(other => left < other.right && left + width > other.left && top < other.bottom && top + height > other.top);
      node.style.visibility = clash ? "hidden" : "";
      if (!clash) placed.push({ left, top, right: left + width, bottom: top + height });
    });
  }

  /* ---------- 图层面板：勾选决定显示，点名称定位并高亮 ---------- */

  function addFeature(def) {
    const item = { visible: true, layers: [], group: "era", list: "legend", ...def };
    item.layers.forEach(({ layer, parent }) => {
      if (parent && !parent.hasLayer(layer)) parent.addLayer(layer);
    });
    features.set(item.id, item);
    return item;
  }

  function setFeatureVisible(id, visible) {
    const item = features.get(id);
    if (!item) return;
    item.visible = visible;
    if (visible) hiddenFeatures.delete(id);
    else hiddenFeatures.add(id);
    syncLayerCheck(id, visible);
    item.layers.forEach(({ layer, parent }) => {
      if (!parent) return;
      if (visible) parent.addLayer(layer);
      else parent.removeLayer(layer);
    });
    if (typeof item.onVisibility === "function") item.onVisibility(visible);
    // 累积模式下图层重新上图会换掉节点，年份决定的显示状态要跟着重算。
    if (scrub.active) applyScrubFrame(scrub.year);
  }

  function applyFeatureVisibility() {
    features.forEach(item => {
      if (hiddenFeatures.has(item.id)) setFeatureVisible(item.id, false);
    });
  }

  function highlightFeature(id, on) {
    const item = features.get(id);
    shell.classList.toggle("has-hover", Boolean(on && item));
    features.forEach(other => {
      other.layers.forEach(({ layer }) => {
        const node = layer.getElement && layer.getElement();
        if (node) node.classList.toggle("is-hover", Boolean(on && other === item));
      });
    });
  }

  function selectFeature(id) {
    selectedFeatureId = id;
    [legend, legendPoints, legendBase].forEach(list => {
      list.querySelectorAll(".layer-item.is-selected").forEach(node => node.classList.remove("is-selected"));
    });
    [legend, legendPoints, legendBase].forEach(list => {
      list.querySelectorAll(`.layer-item[data-layer-id="${CSS.escape(id)}"]`).forEach(node => node.classList.add("is-selected"));
    });
  }

  function swatchFor(item) {
    const swatch = el("i", "legend-swatch");
    if (item.swatchColor) swatch.style.background = item.swatchColor;
    if (item.swatchClass) swatch.className += " " + item.swatchClass;
    return swatch;
  }

  function buildLayerItem(item) {
    const li = el("li", "layer-item" + (item.extraClass ? " " + item.extraClass : ""));
    li.dataset.layerId = item.id;
    if (item.id === selectedFeatureId) li.classList.add("is-selected");
    const box = el("input", "layer-check");
    box.type = "checkbox";
    box.checked = item.visible;
    box.disabled = Boolean(item.disabled);
    box.setAttribute("aria-label", `显示${item.label}`);
    box.addEventListener("change", () => setFeatureVisible(item.id, box.checked));
    const name = el("button", "layer-name");
    name.type = "button";
    name.dataset.layerId = item.id;
    if (item.dataset) Object.entries(item.dataset).forEach(([key, value]) => { name.dataset[key] = value; });
    if (item.nameClass) name.className += " " + item.nameClass;
    name.append(swatchFor(item), el("span", "layer-name-text", item.label));
    const hint = item.hint || copyLayer(item.kind).hint;
    if (hint) name.title = hint;
    name.addEventListener("click", () => {
      selectFeature(item.id);
      item.onFocus();
    });
    li.addEventListener("mouseenter", () => highlightFeature(item.id, true));
    li.addEventListener("mouseleave", () => highlightFeature(item.id, false));
    li.append(box, name);
    return li;
  }

  /* ---------- 全选 / 反选 ---------- */

  // 图例重绘后状态以 features 为准：applyFeatureVisibility 只改图层不改选框，
  // 这里补一次同步，免得选框还停在上一期的样子。
  function syncLayerCheck(id, visible) {
    panelLists().forEach(list => {
      list.querySelectorAll(`.layer-item[data-layer-id="${CSS.escape(id)}"] .layer-check`)
        .forEach(box => { box.checked = visible; });
    });
  }

  function panelLists() {
    return [legend, legendPoints, legendBase].filter(Boolean);
  }

  // 面板里此刻真正能勾的图层。禁用项（位置待考这类没有图形可画的条目）点了也没有反应，
  // 所以既不参与全选也不参与反选。
  function selectableLayerItems() {
    const rows = [];
    panelLists().forEach(list => {
      if (list.hidden) return;
      list.querySelectorAll(".layer-item").forEach(node => {
        const box = node.querySelector(".layer-check");
        if (!box || box.disabled) return;
        rows.push({ id: node.dataset.layerId || "", box });
      });
    });
    return rows;
  }

  // 逐个改写选框并派发 change，走的是和手动勾选完全相同的 setFeatureVisible。
  function applyLayerSelection(selectAll) {
    let changed = 0;
    selectableLayerItems().forEach(({ id, box }) => {
      const item = features.get(id);
      const current = item ? Boolean(item.visible) : box.checked;
      const next = selectAll ? true : !current;
      // 状态和选框都已经是目标值时不必再触发，免得重复拉取县级边界这类副作用。
      if (next === current && box.checked === next) return;
      box.checked = next;
      box.dispatchEvent(new Event("change", { bubbles: true }));
      changed += 1;
    });
    syncSelectionTools();
    return changed;
  }

  const selectionTools = { bar: null, all: null, invert: null };

  function mountSelectionTools() {
    const bar = selectionTools.bar;
    if (!bar || bar.isConnected || !layerPanelBody) return;
    const anchor = eraGroupTitle && eraGroupTitle.parentNode === layerPanelBody
      ? eraGroupTitle
      : layerPanelBody.firstChild;
    layerPanelBody.insertBefore(bar, anchor || null);
  }

  function syncSelectionTools() {
    const { bar, all, invert } = selectionTools;
    if (!bar) return;
    mountSelectionTools();
    const allLabel = copyText("map.selectAllLabel", COPY_FALLBACK.map.selectAllLabel);
    const invertLabel = copyText("map.invertSelectionLabel", COPY_FALLBACK.map.invertSelectionLabel);
    if (all.textContent !== allLabel) all.textContent = allLabel;
    if (invert.textContent !== invertLabel) invert.textContent = invertLabel;
    all.setAttribute("aria-label", allLabel);
    invert.setAttribute("aria-label", invertLabel);
    const empty = selectableLayerItems().length === 0;
    all.disabled = empty;
    invert.disabled = empty;
  }

  function buildSelectionTools() {
    if (selectionTools.bar || !layerPanelBody) return;
    const bar = el("div", "layer-tools");
    bar.id = "layerTools";
    const make = (id, key, fallback) => {
      const button = el("button", "layer-tool", copyText(key, fallback));
      button.type = "button";
      button.id = id;
      button.dataset.copy = key;
      button.dataset.copyAria = key;
      button.setAttribute("aria-label", button.textContent);
      return button;
    };
    const all = make("legendSelectAll", "map.selectAllLabel", COPY_FALLBACK.map.selectAllLabel);
    const invert = make("legendInvertSelection", "map.invertSelectionLabel", COPY_FALLBACK.map.invertSelectionLabel);
    all.addEventListener("click", () => applyLayerSelection(true));
    invert.addEventListener("click", () => applyLayerSelection(false));
    bar.append(all, invert);
    selectionTools.bar = bar;
    selectionTools.all = all;
    selectionTools.invert = invert;
    mountSelectionTools();
    syncSelectionTools();
  }

  function renderPanel() {
    legend.replaceChildren();
    legendPoints.replaceChildren();
    legendBase.replaceChildren();
    legendNote.hidden = true;
    legendNote.textContent = "";
    const buckets = { legend: [], legendPoints: [], legendBase: [] };
    features.forEach(item => buckets[item.list] ? buckets[item.list].push(item) : buckets.legend.push(item));
    const fill = (node, list) => {
      list.forEach(item => node.append(buildLayerItem(item)));
      node.hidden = !list.length;
    };
    fill(legend, buckets.legend);
    fill(legendPoints, buckets.legendPoints);
    fill(legendBase, buckets.legendBase);
    const hasEra = buckets.legend.length + buckets.legendPoints.length > 0;
    eraGroupTitle.hidden = !hasEra;
    baseGroupTitle.hidden = !buckets.legendBase.length;
    if (isModernEra() && atlas) {
      const countyOnly = atlas.meta.legend.filter(item => !item.hasRange).map(item => item.name);
      if (countyOnly.length) {
        legendNote.hidden = false;
        legendNote.textContent = copyText("map.countyOnlyNote", COPY_FALLBACK.map.countyOnlyNote)
          .replace("{count}", String(countyOnly.length))
          .replace("{names}", countyOnly.join("、"));
      }
    }
    syncSelectionTools();
  }

  /* ---------- 历史地理：按期重建，区域和名录不生成资料点 ---------- */

  const HISTORY_KIND = { region: "文献区域", site: "城址", contact: "接触带", migration: "迁徙方向", unlocated: "待考" };
  const HISTORY_COLORS = ["#397c77", "#b55b32", "#92618d"];
  let historyPopup = null;

  function eraIndexOfRecord(record) {
    const index = data.eras.findIndex(era => (era.records || []).some(item => item.id === record.id));
    return index < 0 ? currentEra : index;
  }

  function historyContent(record, word) {
    // 气泡写记录自己所属的时期：累积模式下当前时期可能已经走到后面去了。
    const era = data.eras[eraIndexOfRecord(record)];
    const card = el("article", "point-popup history-card");
    card.dataset.kind = "historical";
    card.dataset.history = record.id;
    card.dataset.geometry = record.kind;
    card.append(el("p", "popup-kind", [word?.era || era.name, record.date, HISTORY_KIND[record.kind]].join("，")));
    card.append(el("h4", "", record.name));
    if (word) card.append(el("strong", "", [word.concept, word.form].filter(Boolean).join("，")));
    const meta = el("dl", "popup-meta");
    const row = (key, value) => meta.append(el("dt", "", key), el("dd", "", value));
    row("原称", record.original);
    row("精度", record.precision);
    if (word?.scope) row("所指", word.scope);
    if (word?.quote) row("原文", word.quote);
    if (word?.sourceUrl && word.locator) {
      const link = sourceLink(word.sourceUrl);
      if (link) {
        link.textContent = word.sourceName + word.locator;
        const citation = el("dd");
        citation.append(link);
        meta.append(el("dt", "", "词例"), citation);
      }
    }
    if (record.direction) row("方向", record.direction);
    row("释地", record.basis);
    const refs = el("dd");
    record.sources.forEach(key => {
      const [name, url] = data.sources[key];
      const link = sourceLink(url);
      link.textContent = name;
      refs.append(link);
    });
    meta.append(el("dt", "", word?.quote ? "释地来源" : "来源"), refs);
    card.append(meta, el("p", "popup-note", record.coordinates
      ? "底图为现代地名。历史位置依文献示意。" : "名录保留原称与出处，不作地图定位。"));
    return card;
  }

  function inspectHistory(record, location, word) {
    if (map) map.closePopup();
    historyList.replaceChildren();
    const content = historyContent(record, word);
    if (!map || !record.coordinates) {
      historyList.append(content);
      historyList.hidden = false;
      notifySelection("history", record.id);
      return;
    }
    historyList.hidden = true;
    const site = record.kind === "site";
    const inset = topInset();
    const below = bottomInset();
    if (!location) {
      // 仅显式选择资料时定位。切换时期绝不调整视野。
      if (site) map.setView(record.coordinates, 9, { animate: false });
      else map.fitBounds(record.coordinates, {
        paddingTopLeft: [28, inset], paddingBottomRight: [28, below], maxZoom: 8, animate: false
      });
      location = site ? record.coordinates : L.latLngBounds(record.coordinates).getCenter();
    }
    const width = Math.min(306, viewport.clientWidth - 72);
    historyPopup = L.popup({
      minWidth: width, maxWidth: width, maxHeight: Math.max(115, viewport.clientHeight - inset - below - 24),
      autoPanPaddingTopLeft: [12, inset], autoPanPaddingBottomRight: [12, below], offset: [0, -6]
    }).setLatLng(location).setContent(content).openOn(map);
    notifySelection("history", record.id);
  }

  function drawHistory(record, color) {
    const { kind, name, coordinates } = record;
    if (!map || !coordinates) return null;
    const site = kind === "site";
    const region = kind === "region";
    const move = kind === "migration";
    const options = { bubblingMouseEvents: false };
    let layer;
    if (site) {
      layer = L.circleMarker(coordinates, {
        ...options, pane: "pointsPane", radius: 7, className: "evidence-dot point-historical is-current"
      });
    } else if (region) {
      layer = L.polygon(coordinates, {
        ...options, pane: "regionsPane", className: "region-shape history-area", color
      });
    } else {
      layer = L.polyline(coordinates, {
        ...options, pane: "contextPane", className: move ? "migration-line" : "history-belt", smoothFactor: 0
      });
    }
    const tooltip = site ? "history-site-label" : region ? "region-label" : "map-note";
    const base = site ? [0, -17] : [0, -6];
    layer.bindTooltip(name, { permanent: true, direction: "center", className: tooltip, pane: "labelsPane", offset: base });
    layer.on("click", event => inspectHistory(record, event.latlng));
    const parent = region ? layers.regions : layers.context;
    parent.addLayer(layer);
    const node = layer.getElement();
    if (node) {
      node.dataset.history = record.id;
      node.setAttribute("aria-label", [name, HISTORY_KIND[kind], record.date].join("，"));
    }
    const latlng = site ? layer.getLatLng() : layer.getCenter();
    (site || region ? regionLabels : contextLabels).push({ layer, latlng, base });
    const drawn = [{ layer, parent }];
    if (move) {
      const [start, end] = coordinates.map(point => map.project(point));
      const head = el("i");
      head.style.transform = "rotate(" + Math.atan2(end.y - start.y, end.x - start.x) + "rad)";
      const arrow = L.marker(coordinates[1], {
        pane: "contextPane", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "migration-arrow", html: head, iconSize: [0, 0] })
      });
      parent.addLayer(arrow);
      drawn.push({ layer: arrow, parent });
    }
    return drawn;
  }

  function historySwatchClass(kind) {
    return kind === "region" ? "history-region-swatch" : `history-${kind}`;
  }

  function renderEra(era) {
    historyList.replaceChildren();
    historyList.hidden = true;
    if (map) {
      layers.regions.clearLayers();
      layers.context.clearLayers();
      layers.precision.clearLayers();
      regionLabels = [];
      contextLabels = [];
      dialectRangeLayers = new Map();
      if (isModernEra()) layers.points.addTo(map);
      else layers.points.remove();
    }
    features.clear();
    selectedFeatureId = "";
    if (isModernEra()) {
      if (atlas && map) renderDialectRanges();
      addSurveyFeature();
      addCountyFeature();
      renderPanel();
      applyFeatureVisibility();
      return;
    }
    let index = 0;
    era.records.forEach(record => {
      const region = record.kind === "region";
      const color = region ? HISTORY_COLORS[index++ % HISTORY_COLORS.length] : "";
      const drawn = drawHistory(record, color);
      const id = `history:${record.id}`;
      addFeature({
        id,
        kind: `history-${record.kind}`,
        group: "era",
        list: region ? "legend" : "legendPoints",
        label: `${HISTORY_KIND[record.kind]} ${record.name}`,
        hint: record.kind === "unlocated" ? copyText("map.unlocatedHint", "") : "",
        swatchColor: color,
        swatchClass: historySwatchClass(record.kind),
        extraClass: region ? "history-region" : "",
        nameClass: "history-key",
        dataset: { history: record.id },
        disabled: !drawn,
        layers: drawn || [],
        onFocus: () => {
          if (drawn && hiddenFeatures.has(id)) setFeatureVisible(id, true);
          inspectHistory(record);
        }
      });
    });
    renderPanel();
    applyFeatureVisibility();
  }

  function addSurveyFeature() {
    addFeature({
      id: "survey-points",
      kind: "survey-points",
      group: "era",
      list: "legendPoints",
      label: `${copyLayer("survey-points").label} ${points.length} 个`,
      swatchClass: "point-survey",
      extraClass: "legend-point",
      layers: [],
      onVisibility: visible => {
        pointsVisible = visible;
        if (!map) return;
        if (visible && isModernEra()) {
          layers.points.addTo(map);
          layers.precision.addTo(map);
        } else {
          layers.points.remove();
          layers.precision.remove();
        }
      },
      onFocus: () => {
        if (!map || !points.length) return;
        if (hiddenFeatures.has("survey-points")) setFeatureVisible("survey-points", true);
        const bounds = L.latLngBounds(points.map(point => [point.lat, point.lon]));
        map.fitBounds(bounds, {
          paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, bottomInset() + 18], maxZoom: 9, animate: false
        });
      }
    });
  }

  function addCountyFeature() {
    addFeature({
      id: "county",
      kind: "county",
      group: "base",
      list: "legendBase",
      label: copyLayer("county").label,
      swatchClass: "county-swatch",
      layers: [],
      onVisibility: visible => {
        countyEnabled = visible;
        if (visible) ensureCountyLayer();
        applyLevel();
      },
      onFocus: () => {
        if (!map) return;
        if (hiddenFeatures.has("county")) setFeatureVisible("county", true);
        ensureCountyLayer(true);
        if (map.getZoom() < DIALECT_LOCAL_ZOOM) map.setZoom(DIALECT_LOCAL_ZOOM + 1, { animate: false });
        applyLevel();
      }
    });
  }

  function focusHistory(id, word) {
    const index = data.eras.findIndex(era => era.records?.some(record => record.id === id));
    if (index < 0) return false;
    if (currentEra !== index) setEra(index);
    inspectHistory(data.eras[index].records.find(record => record.id === id), null, word);
    return true;
  }

  /* ---------- 连续时间轴：拖动滑块按年份累积显示 ---------- */

  // 年代旁挂表由 analysis/build_historical_years.py 生成；缺了它就只剩五个时期按钮。
  const scrubYears = window.ATLAS_YEARS || null;
  const modernIndex = data.eras.findIndex(era => era.name === MODERN_ERA);
  const scrub = {
    active: false,   // 累积模式：图层由年份决定，不由时期决定
    driving: false,  // 这次 setEra 由滑块触发，滑块位置不再回写
    year: 0,
    frame: 0,
    pending: null,
    entries: new Map(),
    slider: null,
    readout: null
  };

  function eraSpan(index) {
    const era = data.eras[index];
    if (!era || !scrubYears) return null;
    return scrubYears.eras.find(item => item.id === era.id) || null;
  }

  // 年份归哪一期：落在区间里就归那一期；交界年归前一期；落在两期之间的空档里
  // 就停在已经开始了的最后一期（魏晋 589 年到宋 960 年之间没有任何新要素）。
  function eraIndexForYear(year) {
    let index = 0;
    for (let i = 1; i < data.eras.length; i++) {
      const span = eraSpan(i);
      const previous = eraSpan(i - 1);
      if (!span || !previous) continue;
      if (year >= span.yearStart && year > previous.yearEnd) index = i;
    }
    return index;
  }

  function formatYear(year) {
    return year < 0 ? `前${-year}年` : `${year}年`;
  }

  function updateScrubReadout(year) {
    if (scrub.readout) scrub.readout.textContent = formatYear(year);
    if (scrub.slider) scrub.slider.setAttribute("aria-valuetext", formatYear(year));
  }

  // 时期按钮是预设：点一下就把滑块拨到这一期的末尾。
  function syncSliderToEra(index) {
    if (!scrub.slider || scrub.driving) return;
    const span = eraSpan(index);
    if (!span) return;
    scrub.slider.value = String(span.yearEnd);
    updateScrubReadout(span.yearEnd);
  }

  function scheduleScrub(year) {
    scrub.pending = year;
    if (scrub.frame) return;
    // 快速拖动时一帧里会来好几个 input，合并成一次重绘。
    scrub.frame = window.requestAnimationFrame(() => {
      scrub.frame = 0;
      const value = scrub.pending;
      scrub.pending = null;
      applyScrub(value);
    });
  }

  function setScrubYear(year) {
    if (!scrub.slider) return;
    scrub.slider.value = String(Math.round(year));
    applyScrub(year);
  }

  function applyScrub(year) {
    if (!map || !scrubYears || searchView || !Number.isFinite(year)) return;
    const axis = scrubYears.axis;
    const value = Math.max(axis.yearStart, Math.min(axis.yearEnd, Math.round(year)));
    scrub.year = value;
    const index = eraIndexForYear(value);
    if (index === modernIndex) {
      // 近现代没有历史要素可以累积，整层换回调查点与方言范围。
      const wasScrubbing = scrub.active;
      scrub.active = false;
      if (wasScrubbing || currentEra !== index) {
        scrub.driving = true;
        try { setEra(index); } finally { scrub.driving = false; }
      }
      updateScrubReadout(value);
      return;
    }
    if (!scrub.active) enterScrub();
    if (currentEra !== index) applyScrubEra(index);
    applyScrubFrame(value);
    updateScrubReadout(value);
  }

  /* ---------- 形变与生长的几何 ---------- */

  // 统一绕向与起点，再按弧长参数把两条环对齐：p=0 精确等于前身，p=1 精确等于后继，
  // 交接那一帧不会因为顶点错位而跳一下。
  function normalizeRing(points) {
    const ring = points.map(point => [point[0], point[1]]);
    const last = ring[ring.length - 1];
    if (ring.length > 2 && Math.abs(ring[0][0] - last[0]) < 1e-9 && Math.abs(ring[0][1] - last[1]) < 1e-9) ring.pop();
    let area = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      area += a[1] * b[0] - b[1] * a[0];
    }
    if (area < 0) ring.reverse();
    const cx = ring.reduce((sum, point) => sum + point[1], 0) / ring.length;
    const cy = ring.reduce((sum, point) => sum + point[0], 0) / ring.length;
    let start = 0;
    let best = Infinity;
    ring.forEach((point, i) => {
      const angle = Math.atan2(point[0] - cy, point[1] - cx);
      if (angle < best) { best = angle; start = i; }
    });
    return ring.slice(start).concat(ring.slice(0, start));
  }

  function ringParams(ring) {
    const scale = Math.cos(ring[0][0] * Math.PI / 180);
    const lengths = [0];
    let total = 0;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      total += Math.hypot((b[1] - a[1]) * scale, b[0] - a[0]);
      lengths.push(total);
    }
    return { lengths, total: total || 1 };
  }

  function sampleRing(ring, params, targets) {
    const { lengths, total } = params;
    return targets.map(target => {
      if (target <= 0 || target >= 1) return ring[0];
      const distance = target * total;
      let i = 0;
      while (i < ring.length - 1 && lengths[i + 1] < distance) i += 1;
      const a = ring[i];
      const b = ring[(i + 1) % ring.length];
      const span = lengths[i + 1] - lengths[i];
      const ratio = span > 0 ? (distance - lengths[i]) / span : 0;
      if (ratio <= 0) return a;
      if (ratio >= 1) return b;
      return [a[0] + (b[0] - a[0]) * ratio, a[1] + (b[1] - a[1]) * ratio];
    });
  }

  function morphPair(from, to) {
    const a = normalizeRing(from);
    const b = normalizeRing(to);
    const pa = ringParams(a);
    const pb = ringParams(b);
    const merged = pa.lengths.map(value => value / pa.total)
      .concat(pb.lengths.map(value => value / pb.total))
      .sort((x, y) => x - y);
    const targets = [];
    merged.forEach(value => {
      if (!targets.length || value - targets[targets.length - 1] > 1e-9) targets.push(value);
    });
    return { start: sampleRing(a, pa, targets), end: sampleRing(b, pb, targets) };
  }

  function ringAt(pair, p) {
    if (p <= 0) return pair.start;
    if (p >= 1) return pair.end;
    return pair.start.map((point, i) => {
      const target = pair.end[i];
      return [point[0] + (target[0] - point[0]) * p, point[1] + (target[1] - point[1]) * p];
    });
  }

  // 折线的前 p 部分：迁徙线按年份从起点长到讫点，箭头跟着线头走。
  function partialLine(points, p) {
    if (p >= 1) return points;
    const scale = Math.cos(points[0][0] * Math.PI / 180);
    const lengths = [0];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      total += Math.hypot((points[i][1] - points[i - 1][1]) * scale, points[i][0] - points[i - 1][0]);
      lengths.push(total);
    }
    if (total <= 0) return [points[0], points[0]];
    const distance = Math.max(0, p) * total;
    const result = [points[0]];
    for (let i = 1; i < points.length; i++) {
      if (lengths[i] <= distance) { result.push(points[i]); continue; }
      const span = lengths[i] - lengths[i - 1];
      const ratio = span > 0 ? (distance - lengths[i - 1]) / span : 0;
      result.push([
        points[i - 1][0] + (points[i][0] - points[i - 1][0]) * ratio,
        points[i - 1][1] + (points[i][1] - points[i - 1][1]) * ratio
      ]);
      return result;
    }
    return result;
  }

  /* ---------- 累积图层 ---------- */

  function buildScrubLayers() {
    if (scrub.entries.size || !map || !scrubYears) return;
    data.eras.forEach((era, eraIndex) => {
      let index = 0;
      (era.records || []).forEach(record => {
        const region = record.kind === "region";
        const color = region ? HISTORY_COLORS[index++ % HISTORY_COLORS.length] : "";
        const item = scrubYears.records[record.id];
        if (!item || !record.coordinates) return;
        const options = { bubblingMouseEvents: false };
        const entry = {
          record,
          eraIndex,
          kind: record.kind,
          appearYear: item.appearYear,
          arriveYear: item.arriveYear === undefined ? item.appearYear : item.arriveYear,
          hideYear: Infinity,
          morph: null,
          lastP: -1,
          layer: null,
          parent: region ? layers.regions : layers.context,
          arrow: null
        };
        if (record.kind === "site") {
          entry.layer = L.circleMarker(record.coordinates, {
            ...options, pane: "pointsPane", radius: 7, className: "evidence-dot point-historical is-current"
          });
        } else if (region) {
          entry.layer = L.polygon(record.coordinates, {
            ...options, pane: "regionsPane", className: "region-shape history-area", color
          });
        } else {
          entry.layer = L.polyline(record.coordinates, {
            ...options, pane: "contextPane",
            className: record.kind === "migration" ? "migration-line" : "history-belt", smoothFactor: 0
          });
        }
        entry.layer.on("click", event => inspectHistory(record, event.latlng));
        if (record.kind === "migration") {
          const [start, end] = record.coordinates.map(point => map.project(point));
          const head = el("i");
          head.style.transform = "rotate(" + Math.atan2(end.y - start.y, end.x - start.x) + "rad)";
          entry.arrow = L.marker(record.coordinates[1], {
            pane: "contextPane", interactive: false, keyboard: false,
            icon: L.divIcon({ className: "migration-arrow", html: head, iconSize: [0, 0] })
          });
        }
        scrub.entries.set(record.id, entry);
      });
    });
    scrubYears.lineage.forEach(pair => {
      const from = scrub.entries.get(pair.from);
      const to = scrub.entries.get(pair.to);
      if (!from || !to) return;
      const span = eraSpan(to.eraIndex);
      // 后继所在的时期一开始，前身就朝它变形，到后继出现的那一年正好变成它。
      from.hideYear = to.appearYear;
      from.morph = {
        start: Math.max(from.appearYear, span ? span.yearStart : to.appearYear),
        end: to.appearYear,
        pair: morphPair(from.record.coordinates, to.record.coordinates)
      };
    });
  }

  function enterScrub() {
    if (scrub.active || !map || !scrubYears) return;
    buildScrubLayers();
    clearFocus();
    map.closePopup();
    historyList.replaceChildren();
    historyList.hidden = true;
    layers.regions.clearLayers();
    layers.context.clearLayers();
    layers.precision.clearLayers();
    regionLabels = [];
    contextLabels = [];
    dialectRangeLayers = new Map();
    layers.points.remove();
    scrub.entries.forEach(entry => {
      if (!entry.parent.hasLayer(entry.layer)) entry.parent.addLayer(entry.layer);
      if (entry.arrow && !entry.parent.hasLayer(entry.arrow)) entry.parent.addLayer(entry.arrow);
    });
    scrub.entries.forEach(entry => {
      const node = entry.layer.getElement();
      if (!node) return;
      node.dataset.history = entry.record.id;
      node.setAttribute("aria-label", [entry.record.name, HISTORY_KIND[entry.kind], entry.record.date].join("，"));
    });
    scrub.active = true;
  }

  // 累积模式下的图例：仍按当前时期列出条目，地图上画的是「截至这一年」的全部要素。
  function renderScrubPanel(era) {
    historyList.replaceChildren();
    historyList.hidden = true;
    features.clear();
    selectedFeatureId = "";
    let index = 0;
    era.records.forEach(record => {
      const region = record.kind === "region";
      const color = region ? HISTORY_COLORS[index++ % HISTORY_COLORS.length] : "";
      const entry = scrub.entries.get(record.id);
      const id = `history:${record.id}`;
      addFeature({
        id,
        kind: `history-${record.kind}`,
        group: "era",
        list: region ? "legend" : "legendPoints",
        label: `${HISTORY_KIND[record.kind]} ${record.name}`,
        hint: record.kind === "unlocated" ? copyText("map.unlocatedHint", "") : "",
        swatchColor: color,
        swatchClass: historySwatchClass(record.kind),
        extraClass: region ? "history-region" : "",
        nameClass: "history-key",
        dataset: { history: record.id },
        disabled: !entry,
        layers: entry ? [{ layer: entry.layer, parent: entry.parent }] : [],
        onFocus: () => {
          if (hiddenFeatures.has(id)) setFeatureVisible(id, true);
          if (entry && scrub.year < entry.appearYear) setScrubYear(entry.appearYear);
          inspectHistory(record);
        }
      });
    });
    renderPanel();
    applyFeatureVisibility();
  }

  function applyScrubEra(index) {
    currentEra = index;
    const era = data.eras[index];
    document.getElementById("eraYears").textContent = era.years;
    document.getElementById("eraTitle").textContent = era.name;
    document.getElementById("eraSummary").textContent = era.summary;
    timeline.querySelectorAll("button").forEach((button, i) => {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    renderScrubPanel(era);
    syncInsets();
    applyLevel();
    scheduleDeclutter();
    notifyEra(index);
  }

  function applyScrubFrame(year) {
    scrub.entries.forEach(entry => {
      // 读者在图例里取消勾选的条目已经不在图上，不必再管它的显示。
      if (!entry.parent.hasLayer(entry.layer)) return;
      const visible = year >= entry.appearYear && year < entry.hideYear;
      const node = entry.layer.getElement();
      // 只切换 display：要素要么按年代出现，要么不出现，不做透明度淡化。
      if (node) node.style.display = visible ? "" : "none";
      const arrowNode = entry.arrow && entry.arrow.getElement();
      if (arrowNode) arrowNode.style.display = visible ? "" : "none";
      if (!visible) return;
      if (entry.morph) {
        const span = entry.morph.end - entry.morph.start;
        const p = span > 0 ? Math.min(1, Math.max(0, (year - entry.morph.start) / span)) : 1;
        if (p !== entry.lastP) {
          entry.layer.setLatLngs(ringAt(entry.morph.pair, p));
          entry.lastP = p;
        }
        return;
      }
      if (entry.kind === "migration") {
        const span = entry.arriveYear - entry.appearYear;
        const p = span > 0 ? Math.min(1, Math.max(0, (year - entry.appearYear) / span)) : 1;
        if (p !== entry.lastP) {
          const line = partialLine(entry.record.coordinates, p);
          entry.layer.setLatLngs(line);
          if (entry.arrow) entry.arrow.setLatLng(line[line.length - 1]);
          entry.lastP = p;
        }
      }
    });
  }

  function buildTimeline() {
    if (scrubYears && scrubYears.axis) {
      const axis = scrubYears.axis;
      const track = el("div", "time-track");
      const slider = el("input", "time-slider");
      slider.type = "range";
      slider.id = "timeSlider";
      slider.min = String(axis.yearStart);
      slider.max = String(axis.yearEnd);
      slider.step = "1";
      slider.value = String(axis.yearEnd);
      slider.setAttribute("aria-label", "按年份拖动，查看截至某一年出现的方言要素");
      slider.addEventListener("input", () => scheduleScrub(Number(slider.value)));
      const ticks = el("div", "time-ticks");
      scrubYears.eras.forEach(span => {
        const mark = el("i");
        mark.style.left = ((span.yearStart - axis.yearStart) / (axis.yearEnd - axis.yearStart) * 100) + "%";
        ticks.append(mark);
      });
      const readout = el("span", "time-readout");
      readout.id = "timeReadout";
      track.append(slider, ticks);
      const row = el("div", "time-scrub");
      row.append(track, readout);
      timeline.append(row);
      scrub.slider = slider;
      scrub.readout = readout;
      updateScrubReadout(axis.yearEnd);
    }
    data.eras.forEach((era, index) => {
      const button = el("button");
      button.type = "button";
      button.append(el("strong", "", era.name), el("span", "", era.years));
      button.addEventListener("click", () => setEra(index));
      timeline.append(button);
    });
  }

  function setEra(index) {
    if (!Number.isInteger(index) || index < 0 || index >= data.eras.length) return;
    if (searchView) {
      const filter = document.getElementById("eraFilter");
      filter.value = data.eras[index].name;
      filter.dispatchEvent(new Event("change"));
      return;
    }
    // 时期按钮与外部调用一律回到「按时期重建」，累积模式只由滑块维持。
    scrub.active = false;
    if (map) {
      clearFocus();
      map.closePopup();
    }
    currentEra = index;
    const era = data.eras[index];
    document.getElementById("eraYears").textContent = era.years;
    document.getElementById("eraTitle").textContent = era.name;
    document.getElementById("eraSummary").textContent = era.summary;
    renderEra(era);
    timeline.querySelectorAll("button").forEach((button, i) => {
      button.classList.toggle("active", i === index);
      button.setAttribute("aria-pressed", String(i === index));
    });
    updatePointLayers();
    syncInsets();
    applyLevel();
    scheduleDeclutter();
    notifyEra(index);
    syncSliderToEra(index);
  }

  function scheduleDeclutterAfterFonts() {
    if (!document.fonts || !document.fonts.ready) return;
    document.fonts.ready.then(() => scheduleDeclutter()).catch(() => {});
  }

  /* ---------- 资料点 ---------- */

  function itemFrom(record) {
    return {
      id: record.id || "",
      originalId: record.originalId || record.id || "",
      sourceId: record.sourceId || record.source,
      concept: record.concept || "",
      form: record.form || "",
      ipa: record.ipa || record.reading || "",
      era: record.era || "",
      entry: record.entry || "word",
      gloss: record.glossText || "",
      sourceName: record.sourceName || record.source || "",
      sourceDetail: record.sourceDetail || "",
      sourceUrl: record.sourceUrl || ""
    };
  }

  // 旧版数据没有 places 表，地点信息直接写在每条记录里。
  function legacyPlaces(records) {
    const seen = new Map();
    records.forEach(record => {
      const name = String(record.place || "");
      if (!name || seen.has(name) || record.longitude == null || record.latitude == null) return;
      seen.set(name, {
        id: name,
        name,
        kind: record.recordType === "历史文献" ? "historical" : "survey",
        group: GROUP_ZH[record.dialectGroup] || record.dialectGroup || "",
        region: record.region || "",
        longitude: record.longitude,
        latitude: record.latitude
      });
    });
    return [...seen.values()];
  }

  function buildPoints(payload) {
    const sources = payload.sources || {};
    const records = Array.isArray(payload.records) ? payload.records : [];
    const examples = Array.isArray(payload.meta && payload.meta.examples)
      ? payload.meta.examples
      : Array.isArray(payload.concepts) && payload.concepts.every(item => typeof item === "string") ? payload.concepts : [];
    const legacy = !Array.isArray(payload.places);
    const list = [];
    const byId = new Map();
    (legacy ? legacyPlaces(records) : payload.places).forEach(place => {
      // 旧词表的历史经纬度是区域中心。城址、区域与待考名录一律走历史资料表。
      if (place.kind !== "survey" || place.longitude == null || place.latitude == null) return;
      const longitude = Number(place.longitude);
      const latitude = Number(place.latitude);
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
      const point = {
        id: place.id,
        name: place.name,
        kind: "survey",
        // atlasGroup 是仓库 16 大区口径；老数据没有这个字段时退回原值。
        group: place.atlasGroup || place.group || "",
        groupSource: place.group || "",
        region: place.region || "",
        subregion: place.subregion || "",
        adminPath: place.adminPath || "",
        coordSource: place.coordSource || "",
        lon: longitude,
        lat: latitude,
        eras: new Set(),
        items: [],
        sources: new Map(),
        declaredSources: Array.isArray(place.sourceIds) ? place.sourceIds : [],
        precision: place.precision,
        groupUpstream: place.groupUpstream,
        total: 0,
        characters: 0,
        conceptCount: 0,
        unwritten: 0,
        samples: [],
        marker: null
      };
      list.push(point);
      byId.set(point.id, point);
    });
    records.forEach(record => {
      if (record.type === "historical" || record.recordType === "历史文献") return;
      const point = byId.get(record.place);
      if (!point) return;
      const item = itemFrom(record);
      if (!point.sources.has(record.source)) {
        point.sources.set(record.source, sources[record.source] ||
          { name: item.sourceName, detail: item.sourceDetail, url: item.sourceUrl });
      }
      if (record.era) point.eras.add(record.era);
      point.total += 1;
      if (item.entry === "character") point.characters += 1;
      if (record.written === false) point.unwritten += 1;
      point.items.push(item);
    });
    // 字表出处记在调查点上，没有词条的调查点只有这些来源可看。
    list.forEach(point => {
      point.declaredSources.forEach(id => {
        if (point.sources.has(id) || !sources[id]) return;
        point.sources.set(id, {...sources[id], declaredOnly: true});
      });
    });
    list.forEach(point => {
      // 字音的 concept 是释义，不算概念。
      point.conceptCount = new Set(point.items
        .filter(item => item.entry !== "character" && item.concept).map(item => item.concept)).size;
      point.samples = examples.map(name => point.items.find(item => item.concept === name)).filter(Boolean);
      if (point.id === "Nanjing") {
        const knee = point.items.find(item => item.originalId === "Nanjing-153_knee-2");
        if (knee) point.samples.unshift(knee);
      }
    });
    data.surveyChecks.forEach(([place, lon, lat]) => {
      const match = list.find(point => point.name === place);
      if (!match) return;
      const distance = haversineKm(match.lat, match.lon, lat, lon);
      if (distance > 5) console.warn(`[atlas] ${place}：现代调查点的坐标与《汉语方言词汇》整理版相差约 ${distance.toFixed(1)} km`);
    });
    return list;
  }

  let pointsPayload = null;

  function applyPoints(payload) {
    if (!map) return;
    // 扩展语料到达后重画调查点。检索视图里的定位标记属于检索结果，不动它。
    const openId = !searchView && focusedPoint ? focusedPoint.id : "";
    if (!searchView) clearFocus();
    points = buildPoints(payload);
    pointsPayload = payload;
    points.forEach(point => { point.marker = createMarker(point); });
    updatePointLayers();
    const feature = features.get("survey-points");
    if (feature) {
      feature.label = `${copyLayer("survey-points").label} ${points.length} 个`;
      renderPanel();
    }
    const reopened = openId ? points.find(point => point.id === openId) : null;
    if (reopened && pointsVisible && isModernEra()) openPopup(reopened);
  }

  async function loadLexicon() {
    try {
      const payload = await LexiconSearch.load();
      if (!map) return;
      // 扩展语料先到时已经重画过一次，这里不再用旧数据覆盖。
      if (pointsPayload && pointsPayload !== payload) return;
      applyPoints(payload);
      problems.data = false;
    } catch (error) {
      problems.data = true;
    }
    refreshStatus();
  }

  // 左上角的控件不应被气泡压住：打开前把安全边距设到这些控件的下沿。
  function topInset() {
    if (!viewport) return 26;
    const top = viewport.getBoundingClientRect().top;
    const bottom = [".hud-left"]
      .map(selector => viewport.querySelector(selector))
      .filter(node => node?.getClientRects().length)
      .reduce((max, node) => Math.max(max, node.getBoundingClientRect().bottom - top), 0);
    return Math.max(26, Math.min(Math.round(bottom + 12), Math.round(viewport.clientHeight * 0.4)));
  }

  // 底部时期条浮在地图上，地图控件、气泡和默认视野都要让开它。
  function bottomInset() {
    if (!viewport) return 42;
    const bar = shell.querySelector(".map-bottom");
    if (!bar) return 42;
    const top = viewport.getBoundingClientRect().top;
    const height = viewport.clientHeight - (bar.getBoundingClientRect().top - top);
    return Math.max(42, Math.min(Math.round(height + 10), Math.round(viewport.clientHeight * 0.5)));
  }

  // 布局量出来的尺寸写回样式，窄屏的图层面板据此排到左上角控件的下方。
  function syncInsets() {
    if (!shell || !viewport) return;
    const hud = viewport.querySelector(".hud-left");
    const hudHeight = hud && hud.getClientRects().length
      ? Math.round(hud.getBoundingClientRect().height) : 96;
    shell.style.setProperty("--bar-h", bottomInset() + "px");
    shell.style.setProperty("--hud-h", hudHeight + "px");
  }

  function openPopup(point) {
    if (!map) return;
    if (pointsVisible && isModernEra() && !layers.points.hasLayer(point.marker)) layers.points.addLayer(point.marker);
    const popup = point.marker.getPopup();
    if (popup) popup.options.autoPanPaddingTopLeft = L.point(26, topInset());
    point.marker.openPopup();
    notifySelection("point", point.id);
  }

  function createMarker(point) {
    const marker = L.circleMarker([point.lat, point.lon], {
      pane: "pointsPane",
      radius: 7,
      className: "evidence-dot is-current"
    });
    marker.bindTooltip(point.name, { permanent: true, direction: "right", offset: [10, 0], className: "point-label", pane: "labelsPane" });
    marker.bindPopup(() => popupContent(point), { maxWidth: 320, offset: [0, -9], autoPanPadding: [26, 26] });
    // 默认行为把气泡锚在点击处，这里改为锚在资料点中心。
    marker.on("click", () => openPopup(point));
    marker.on("popupclose", () => {
      if (focusedPoint === point) clearFocus();
      else notifySelection("", "");
    });
    marker.on("add", () => {
      const node = marker.getElement();
      if (!node) return;
      // 同名调查点靠 ID 区分，自动化检查和调试都按 ID 定位。
      node.dataset.placeId = point.id;
      if (node.hasAttribute("tabindex")) return;
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "button");
      node.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        openPopup(point);
      });
    });
    return marker;
  }

  // 低级别时把相邻调查点聚成一个圆，放大后再展开并画出定位精度圈。
  function updatePointLayers() {
    if (!map) return;
    layers.points.clearLayers();
    layers.precision.clearLayers();
    if (!points.length) return;
    const zoom = map.getZoom();
    if (points.length > CLUSTER_MIN_POINTS && zoom < CLUSTER_MAX_ZOOM) {
      const cells = new Map();
      points.forEach(point => {
        const projected = map.project([point.lat, point.lon], Math.round(zoom));
        const key = Math.floor(projected.x / CLUSTER_CELL) + ":" + Math.floor(projected.y / CLUSTER_CELL);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(point);
      });
      cells.forEach(group => {
        if (group.length < 2) {
          group.forEach(point => layers.points.addLayer(point.marker));
          return;
        }
        const lat = group.reduce((sum, point) => sum + point.lat, 0) / group.length;
        const lon = group.reduce((sum, point) => sum + point.lon, 0) / group.length;
        const cluster = L.circleMarker([lat, lon], {
          pane: "pointsPane",
          radius: 9 + Math.log2(group.length) * 3,
          className: "evidence-dot point-cluster"
        });
        cluster.bindTooltip(`${group.length} 个调查点`, { direction: "top", className: "point-label", pane: "labelsPane" });
        cluster.on("click", () => {
          map.fitBounds(L.latLngBounds(group.map(point => [point.lat, point.lon])), {
            paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, bottomInset() + 18], maxZoom: CLUSTER_MAX_ZOOM + 2, animate: false
          });
        });
        layers.points.addLayer(cluster);
      });
    } else {
      points.forEach(point => layers.points.addLayer(point.marker));
      if (zoom >= PRECISION_MIN_ZOOM) points.forEach(point => addPrecisionRing(point));
    }
    updatePointStyles();
  }

  function addPrecisionRing(point) {
    const radius = PRECISION_RADIUS_M[point.precision];
    if (!radius) return;
    const ring = L.circle([point.lat, point.lon], {
      pane: "precisionPane", radius, interactive: false, className: "precision-ring"
    });
    layers.precision.addLayer(ring);
  }

  function updatePointStyles() {
    if (!map) return;
    const zoom = map.getZoom();
    const base = zoom < 6 ? 5 : zoom < 10 ? 6 : 8;
    points.forEach(point => {
      point.marker.setRadius(base + 1.5);
      point.marker.getElement()?.setAttribute("aria-label", `${point.name}，现代调查点，近现代`);
    });
  }

  function popupContent(point) {
    const root = el("div", "point-popup");
    root.dataset.kind = point.kind;
    root.dataset.placeId = point.id;
    root.append(el("p", "popup-kind", "现代调查点"));
    root.append(el("h4", "", point.name));
    const meta = el("dl", "popup-meta");
    const row = (label, text, link) => {
      const cell = el("dd");
      cell.append(document.createTextNode(text));
      if (link) cell.append(" ", link);
      meta.append(el("dt", "", label), cell);
    };
    row("时期", [...point.eras].join("、") || "近现代");
    if (point.adminPath) row("行政路径", point.adminPath);
    const dialectParts = [...new Set([point.group, point.region, point.subregion])].filter(Boolean);
    // 改判过大区的点，把字表原标的大区一并写出，免得大区与区对不上。
    if (point.groupSource && point.groupSource !== point.group) dialectParts[0] += `（原标${point.groupSource}）`;
    row("方言", point.groupUpstream === "Pinghua" ? "平话（整理版 Pinghua）" :
      dialectParts.join("，") || "—");
    point.sources.forEach(source => {
      const period = source.surveyPeriod === "未注明" ? "，调查年代未注明"
        : source.surveyPeriod ? `，${source.surveyPeriod}调查` : "";
      const published = source.publishedYear ? `，${source.publishedYear}年出版` : "";
      row(source.declaredOnly ? "字表出处" : "来源", source.name + period + published, sourceLink(source.url));
    });
    row("坐标", [formatCoord(point.lat, point.lon), "WGS84", point.precision].filter(Boolean).join("，"));
    if (point.coordSource) row("坐标来源", point.coordSource);
    root.append(meta);

    const list = el("ul", "popup-records");
    const shown = new Set();
    const addItem = (item, className) => {
      const entry = el("li", className);
      if (item.entry === "character") {
        // 字音按「字 · 读音 · 释义」排，释义只留一行，完整文字在 title 里。
        entry.append(el("b", "", item.form || "□"), el("span", "", item.ipa || "读音未载"));
        const meaning = el("i", "popup-meaning", item.concept || "");
        meaning.title = item.concept || "";
        entry.append(meaning);
      } else {
        entry.append(el("b", "", item.concept), el("span", "", item.form || "有音无字"));
        if (item.ipa) entry.append(el("i", "", item.ipa));
      }
      entry.dataset.recordId = item.id;
      if (className && item.originalId) {
        const origin = point.sources.get(item.sourceId);
        entry.append(el("small", "", [origin?.short, item.originalId].filter(Boolean).join("，")));
      }
      list.append(entry);
      shown.add(item.id);
    };
    if (focusedPoint === point && focusedItem) addItem(focusedItem, "is-focus");
    point.samples.slice(0, 3).forEach(item => {
      if (!shown.has(item.id)) addItem(item, "");
    });
    if (list.childElementCount) root.append(list);
    if (point.total) {
      const unwritten = point.unwritten ? `，其中 ${point.unwritten} 条有音无字` : "";
      const characters = point.characters ? `，其中 ${point.characters} 条字音` : "";
      root.append(el("p", "popup-more", `共 ${point.total} 条记录，覆盖 ${point.conceptCount} 个概念${characters}${unwritten}。`));
    }

    const actions = el("div", "popup-actions");
    const button = el("button", "", `在词语检索中查看${point.name}`);
    button.type = "button";
    button.addEventListener("click", () => searchPlace(point));
    actions.append(button);
    root.append(actions);
    root.append(el("p", "popup-note", "底图地名为现代名称。"));
    return root;
  }

  function searchPlace(point) {
    document.dispatchEvent(new CustomEvent("survey-place", {detail: {placeId: point.id}}));
  }

  /* ---------- 一次检索的全部调查点与文献区域 ---------- */

  let searchView = null;
  let originalView = null;

  function resultOverview() {
    const {points, regions, unmapped, total} = searchView;
    if (!total) return "没有符合条件的词条。返回检索更换词语、时期或区域。";
    if (!points && !regions) return "词条位置待考，原称和出处保留在检索列表。";
    const missing = unmapped.size ? "位置待考的词条保留在列表。" : "";
    return "圆点表示调查地，虚线圈出文献区域。同地多条合为一处，点选可逐条核对。" + missing;
  }

  function resultForm(record) {
    return record.form || record.ipa || "有音无字";
  }

  function addResult(group) {
    const {region, records, key} = group;
    const first = records[0];
    const name = region ? first.era + " " + region.name : first.placeName;
    const forms = [...new Set(records.map(resultForm))];
    const sample = forms.slice(0, 2).join("、") + (forms.length > 2 ? "…" : "");
    const title = `${name}，${sample}（${records.length} 条）`;
    const coords = region ? region.coordinates : [first.latitude, first.longitude];
    const layer = region ? L.polygon(coords, {
      pane: "regionsPane", className: "result-region region-shape", color: "#885125",
      fillColor: "#e5a453", bubblingMouseEvents: false
    }) : L.circleMarker(coords, {
      pane: "pointsPane", className: "result-point", radius: 8, bubblingMouseEvents: false
    });
    searchView.layers.set(key, layer);
    const base = [0, region ? 0 : -21];
    const label = el("span", "", `${name}，${forms[0]}${forms.length > 1 ? "等" : ""}`);
    layer.bindTooltip(label, {
      permanent: true, direction: "center", offset: base, pane: "labelsPane",
      className: region ? "result-label region-label" : "result-label"
    });
    layer.addTo(layers.results);
    const node = layer.getElement();
    node.dataset.resultKey = key;
    node.dataset.count = records.length;
    node.setAttribute("role", "button");
    node.setAttribute("tabindex", "0");
    node.setAttribute("aria-label", title);
    layer.on("dblclick", L.DomEvent.stopPropagation);
    layer.on("click", event => inspectResult(group, first, false, event.latlng));
    node.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      inspectResult(group, first, true);
    });
    regionLabels.push({layer, latlng: region ? layer.getCenter() : layer.getLatLng(), base});
    addFeature({
      id: `result:${key}`,
      kind: "search-results",
      group: "base",
      list: "legendBase",
      label: title,
      swatchClass: region ? "result-region-swatch" : "result-point-swatch",
      layers: [{ layer, parent: layers.results }],
      onFocus: () => {
        if (hiddenFeatures.has(`result:${key}`)) setFeatureVisible(`result:${key}`, true);
        inspectResult(group, first, true);
      }
    });
  }

  function clearResultSelection() {
    if (map) map.closePopup();
    clearFocus();
    historyList.replaceChildren();
    historyList.hidden = true;
    shell.querySelectorAll("[data-result-key].is-selected").forEach(node => node.classList.remove("is-selected"));
  }

  function fitResults(scroll = false) {
    if (!searchView) return;
    clearResultSelection();
    const bounds = layers.results.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, bottomInset() + 18], maxZoom: 8, animate: false
      });
    }
    if (scroll) shell.scrollIntoView({block: "start", behavior: "instant"});
  }

  // 退出检索视图：清空检索词和筛选条件，地图回到检索前的视野。
  // 走「清除」按钮是为了让搜索面板、计数和地图三处状态一次对齐。
  function exitSearchView() {
    if (!searchView) return false;
    const clear = document.getElementById("clearSearch");
    if (clear) clear.click();
    else showResults(null);
    return true;
  }

  function showResults(distribution, era, select) {
    if (!map || (!distribution && !searchView)) return;
    if (!searchView) originalView = {center: map.getCenter(), zoom: map.getZoom()};
    map.stop();
    clearResultSelection();
    layers.results.clearLayers();
    regionLabels = [];
    contextLabels = [];
    document.getElementById("resultBar").hidden = !distribution;
    shell.classList.toggle("show-results", Boolean(distribution));
    document.getElementById("resetMap").textContent = distribution
      ? copyText("map.allLabel", "全部") : copyText("map.resetLabel", "复位");
    map.invalidateSize({animate: false, pan: false});
    if (!distribution) {
      searchView = null;
      if (scrub.slider) scrub.slider.disabled = false;
      layers.regions.addTo(map);
      layers.context.addTo(map);
      if (pointsVisible && isModernEra()) {
        layers.points.addTo(map);
        layers.precision.addTo(map);
      }
      map.setView(originalView.center, originalView.zoom, {animate: false});
      originalView = null;
      setEra(currentEra);
      return;
    }
    if (!searchView) {
      layers.regions.remove();
      layers.context.remove();
      layers.points.remove();
      layers.precision.remove();
    }
    searchView = {...distribution, era, select, layers: new Map()};
    // 检索视图下历史图层已经撤出地图，滑块再拖会把它拉回来并冲掉检索图例，先关掉。
    if (scrub.slider) scrub.slider.disabled = true;
    features.clear();
    selectedFeatureId = "";
    document.getElementById("eraYears").textContent = "词语检索 " + (era || "全部时代");
    document.getElementById("eraTitle").textContent = document.getElementById("resultQuery").textContent;
    document.getElementById("eraSummary").textContent = resultOverview();
    document.getElementById("allResultEras").setAttribute("aria-pressed", String(!era));
    timeline.querySelectorAll("button").forEach((button, i) => {
      const active = data.eras[i].name === era;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    for (const group of searchView.groups.values()) addResult(group);
    for (const record of searchView.unmapped) {
      if (!record.unlocated) continue;
      const id = `result-unlocated:${record.id}`;
      addFeature({
        id,
        kind: "history-unlocated",
        group: "base",
        list: "legendBase",
        label: `待考 ${record.placeNameUpstream} ${resultForm(record)}`,
        hint: copyText("map.unlocatedHint", ""),
        disabled: true,
        layers: [],
        onFocus: () => {
          select(record);
          focusRecord(record);
        }
      });
    }
    renderPanel();
    applyFeatureVisibility();
    syncInsets();
    fitResults();
    applyLevel();
    scheduleDeclutter();
  }

  function surveyResultContent(record) {
    const root = el("div", "point-popup");
    root.dataset.kind = "survey";
    root.append(el("p", "popup-kind", [record.era, record.region || record.group, record.precision].join("，")));
    root.append(el("h4", "", record.placeName));
    const list = el("ul", "popup-records");
    const entry = el("li", "is-focus");
    entry.dataset.recordId = record.id;
    if (record.entry === "character") {
      // 字音：字 · 读音 · 释义。
      entry.append(el("b", "", record.form || "□"), el("span", "", record.ipa || "读音未载"));
      const meaning = el("i", "popup-meaning", record.concept || "");
      meaning.title = record.concept || "";
      entry.append(meaning);
    } else {
      entry.append(el("b", "", record.concept), el("span", "", record.form || "有音无字"));
      if (record.ipa) entry.append(el("i", "", record.ipa));
    }
    list.append(entry);
    const period = record.surveyPeriod === "未注明" ? "调查年代未注明" : record.surveyPeriod + "调查";
    const locator = record.locatorText
      ? record.locatorText.replace(/^https?:\/\/\S+\s*—?\s*/, "").slice(0, 60)
      : record.sourceLine ? "原表第 " + record.sourceLine + " 行" : record.page ? "第 " + record.page + " 页" : "页码未载";
    const year = record.publishedYear ? `，${record.publishedYear} 年出版` : "";
    const citation = el("p", "result-source", `${record.sourceName}，${locator}，${period}${year} `);
    const link = sourceLink(record.sourceUrl);
    if (link) citation.append(link);
    const actions = el("div", "popup-actions");
    const button = el("button", "", "改查" + record.placeName + "的全部词条");
    button.type = "button";
    button.onclick = () => searchPlace({id: record.placeId});
    actions.append(button);
    root.append(list, citation, el("small", "", record.originalId), actions);
    return root;
  }

  function inspectResult(group, record, locate, location) {
    clearResultSelection();
    searchView.select(record);
    const {key, region, records} = group;
    const layer = searchView.layers.get(key);
    if (layer) {
      layer.getElement()?.classList.add("is-selected");
      layer.bringToFront();
    }
    selectFeature(`result:${key}`);
    const inset = topInset();
    const below = bottomInset();
    if (locate && layer) {
      if (region) map.fitBounds(layer.getBounds(), {
        paddingTopLeft: [28, inset], paddingBottomRight: [28, below], maxZoom: 8, animate: false
      });
      else map.setView(layer.getLatLng(), Math.max(map.getZoom(), FOCUS_ZOOM), {animate: false});
    }
    if (!region) {
      focusedItem = itemFrom(record);
      renderPin({name: record.placeName, lat: record.latitude, lon: record.longitude});
    }
    const label = layer && layer.getTooltip()?.getElement();
    if (label) label.hidden = true;
    const anchor = region ? location || layer.getCenter() : layer.getLatLng();
    const card = region ? historyContent(region, record) : surveyResultContent(record);
    card.classList.add("result-popup");
    card.dataset.recordId = record.id;
    if (records.length > 1) {
      const selector = el("select", "result-choices");
      selector.setAttribute("aria-label", `同地 ${records.length} 条，选择词形和出处`);
      for (const row of records) {
        const source = row.publishedYear ? row.publishedYear + "年版" : row.sourceName;
        // 字音的 concept 是释义，选单里只留开头，完整文字在气泡里。
        const concept = row.concept.length > 16 ? row.concept.slice(0, 16) + "…" : row.concept;
        selector.add(new Option(`${resultForm(row)}，${concept}，${source}`, row.id, false, row === record));
      }
      selector.onchange = () => inspectResult(group, records[selector.selectedIndex], false, anchor);
      card.prepend(selector);
    }
    const width = Math.min(306, viewport.clientWidth - 72);
    const popup = L.popup({
      minWidth: width, maxWidth: width, maxHeight: Math.max(115, viewport.clientHeight - inset - below - 24),
      autoPanPaddingTopLeft: [12, inset], autoPanPaddingBottomRight: [12, below], offset: [0, -9]
    }).setLatLng(anchor).setContent(card).openOn(map);
    popup.on("remove", () => {
      clearFocus();
      if (label) label.hidden = false;
    });
    if (region) historyPopup = popup;
  }

  /* ---------- 从词语检索定位到地图 ---------- */

  function clearFocus() {
    focusedPoint = null;
    focusedItem = null;
    if (layers.pin) layers.pin.clearLayers();
    notifySelection("", "");
  }

  function renderPin(point) {
    layers.pin.clearLayers();
    const pin = L.circleMarker([point.lat, point.lon], { pane: "pinPane", radius: 12, className: "search-pin", interactive: false });
    pin.bindTooltip(`${point.name}：${focusedItem.form || "有音无字"}`, {
      permanent: true,
      direction: searchView ? "bottom" : "top",
      offset: [0, searchView ? 14 : -14],
      className: "search-pin-label",
      pane: "labelsPane"
    });
    layers.pin.addLayer(pin);
  }

  function focusRecord(record) {
    if (!map || !record) return false;
    if (searchView) {
      const group = searchView.groups.get(record.historyId ? "region:" + record.historyId : "survey:" + record.placeId);
      if (group?.records.includes(record)) {
        inspectResult(group, record, true);
        return true;
      }
      if (record.unlocated && searchView.unmapped.has(record)) {
        const item = data.eras.find(era => era.name === record.era)?.records?.find(row =>
          row.id === record.historyId && row.kind === "unlocated");
        if (item) {
          clearResultSelection();
          inspectHistory(item, null, record);
          return true;
        }
      }
      return false;
    }
    if (record.historyId) return focusHistory(record.historyId, record);
    const era = data.eras.find(item => item.name === record.era);
    if (record.type === "historical" || record.recordType === "历史文献" || era?.records) {
      const placeId = record.placeId || record.place;
      const matched = era?.records?.find(item => item.placeId && item.placeId === placeId);
      return matched ? focusHistory(matched.id, record) : false;
    }
    const point = points.find(item => item.id === (record.placeId || record.place));
    if (!point) return false;
    if (!isModernEra()) setEra(data.eras.findIndex(item => item.name === MODERN_ERA));
    focusedPoint = point;
    focusedItem = itemFrom(record);
    renderPin(point);
    const target = [point.lat, point.lon];
    const zoom = Math.max(map.getZoom(), FOCUS_ZOOM);
    const open = () => { if (focusedPoint === point && isModernEra()) openPopup(point); };
    map.once("moveend", open);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) map.setView(target, zoom, { animate: false });
    else map.flyTo(target, zoom, { duration: 0.9 });
    window.setTimeout(open, 1400);
    document.getElementById("atlas").scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }

  // 深链接还原：按调查点 ID 重新选中并弹出气泡，不改变当前视野。
  function focusPoint(placeId) {
    if (!map || searchView || !placeId) return false;
    const point = points.find(item => item.id === placeId);
    if (!point) return false;
    if (!isModernEra()) setEra(data.eras.findIndex(item => item.name === MODERN_ERA));
    if (hiddenFeatures.has("survey-points")) setFeatureVisible("survey-points", true);
    focusedPoint = point;
    focusedItem = null;
    openPopup(point);
    return true;
  }

  /* ---------- 启动 ---------- */

  function bindControls() {
    buildSelectionTools();
    zoomForm.addEventListener("submit", event => {
      event.preventDefault();
      applyTimes(zoomInput.value);
    });
    zoomInput.addEventListener("change", () => applyTimes(zoomInput.value));
    document.getElementById("zoomIn").addEventListener("click", () => map && map.zoomIn());
    document.getElementById("zoomOut").addEventListener("click", () => map && map.zoomOut());
    document.getElementById("resetMap").addEventListener("click", () => {
      if (!map) return;
      if (searchView) return fitResults();
      dialectScale = "range";
      selectedDialectNodeId = "";
      selectedDialectUnitId = "";
      updateDialectRangeStyles();
      updateCountyStyles();
      notifySelection("", "");
      goHome();
      applyLevel();
    });
    const exitSearch = document.getElementById("exitSearch");
    if (exitSearch) exitSearch.addEventListener("click", exitSearchView);
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !searchView) return;
      event.preventDefault();
      exitSearchView();
    });
    layerPanelToggle.addEventListener("click", () => {
      setPanelOpen(layerPanelToggle.getAttribute("aria-expanded") !== "true");
    });
    window.addEventListener("resize", syncInsets);
    window.addEventListener("offline", () => {
      problems.offline = true;
      refreshStatus();
    });
    window.addEventListener("online", () => {
      problems.offline = false;
      refreshStatus();
      retryBasemap();
    });
  }

  function setPanelOpen(open) {
    layerPanelToggle.setAttribute("aria-expanded", String(open));
    layerPanelBody.hidden = !open;
    shell.classList.toggle("panel-collapsed", !open);
  }

  function init() {
    ensureDialectIndex();
    buildTimeline();
    bindControls();
    initMap();
    syncInsets();
    setEra(currentEra);
    applyLevel();
    scheduleDeclutterAfterFonts();
    refreshStatus();
    loadLexicon();
    loadCopy().then(() => {
      applyCopy();
      renderPanel();
      scheduleDeclutter();
    });
  }

  // 这些节点由脚本随时改写，文案文件晚到时不能覆盖它们的内容。
  const COPY_SKIP = new Set(["basemapCaption", "coverageDetail", "resetMap", "searchTitle", "searchMeta", "searchCount"]);

  // 把 site-copy.json 里的文案写进带 data-copy 的节点。
  function applyCopy() {
    document.querySelectorAll("[data-copy]").forEach(node => {
      if (COPY_SKIP.has(node.id)) return;
      const value = copyPath(node.dataset.copy);
      if (typeof value === "string" && value !== "") node.textContent = value;
    });
    document.querySelectorAll("[data-copy-placeholder]").forEach(node => {
      const value = copyPath(node.dataset.copyPlaceholder);
      if (typeof value === "string" && value !== "") node.setAttribute("placeholder", value);
    });
    document.querySelectorAll("[data-copy-aria]").forEach(node => {
      const value = copyPath(node.dataset.copyAria);
      if (typeof value === "string" && value !== "") node.setAttribute("aria-label", value);
    });
    const reset = document.getElementById("resetMap");
    if (reset) reset.textContent = searchView ? copyText("map.allLabel", "全部") : copyText("map.resetLabel", "复位");
    const exitSearch = document.getElementById("exitSearch");
    if (exitSearch) exitSearch.title = copyText("map.exitSearchHint", exitSearch.title);
    document.title = copyText("site.title", document.title);
  }

  window.atlasMap = {
    get map() { return map; },
    get basemap() { return "amap"; },
    get level() { return shell.dataset.level || ""; },
    get copy() { return copy; },
    get era() { return (data.eras[currentEra] || {}).name || ""; },
    get times() { return currentTimes(); },
    get baseZoom() { return homeZoom(); },
    get points() {
      if (searchView) return [...searchView.groups.values()].filter(group => !group.region).map(({records}) => {
        const [r] = records;
        return {id: r.placeId, name: r.placeName, kind: r.type, longitude: r.longitude,
          latitude: r.latitude, eras: [r.era], records: records.length};
      });
      const era = data.eras[currentEra];
      if (era.records) return era.records.filter(record => record.kind === "site").map(record => ({
        id: record.id, name: record.name, kind: "historical", latitude: record.coordinates[0],
        longitude: record.coordinates[1], eras: [era.name], records: 1
      }));
      return points.map(point => ({
        id: point.id,
        name: point.name,
        kind: point.kind,
        longitude: point.lon,
        latitude: point.lat,
        eras: [...point.eras],
        records: point.total
      }));
    },
    setEra,
    focusRecord,
    focusHistory,
    focusPoint,
    showResults,
    fitResults,
    // 扩展语料到达后由 app.js 调用，重画调查点。
    reloadPoints: applyPoints,
    setTimes: applyTimes,
    goHome,
    layers: {
      get features() { return [...features.values()].map(item => ({id: item.id, kind: item.kind, label: item.label, visible: item.visible})); },
      setVisible: setFeatureVisible,
      focus(id) {
        const item = features.get(id);
        if (!item) return false;
        selectFeature(id);
        item.onFocus();
        return true;
      }
    },
    dialect: {
      get state() { return dialectState(); },
      get atlas() { return atlas; },
      selectNode: selectDialectNode,
      selectUnit: selectDialectUnit,
      setScale: setDialectScale,
      retryCounty: retryCountyLayer,
      clear() {
        selectedDialectNodeId = "";
        selectedDialectUnitId = "";
        updateDialectRangeStyles();
        updateCountyStyles();
        notifySelection("", "");
        return true;
      }
    }
  };

  init();
})();
