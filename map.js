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
      countyOnlyNote: "儋州话、乡话、军话、长流土话、疍家话、迈话等没有整片的范围，只存在县级行政区分布，请在搜索栏中查询",
      unlocatedHint: "位置待考，只保留原称与出处",
      unlocatedNote: "另有 {count} 条位置待考，见搜索列表",
      modernLinkLabel: "今多属",
      modernLinkContinuity: "（承袭）",
      countyLoadFailed: "县级边界载入失败，先按示意范围显示；点「县级行政区分布」可以重试",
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
      { id: "county", label: "县级行政区分布", hint: "放大到城区后按县显示方言归属" },
      { id: "survey-points", label: "现代调查点", hint: "有词表记录的调查地点" },
      { id: "history-region", label: "文献区域", hint: "文献提到的地域" },
      { id: "history-site", label: "城址", hint: "可以定位到具体城址的地点" },
      { id: "history-contact", label: "接触带", hint: "人群或语言接触的地带" },
      { id: "history-migration", label: "迁徙方向", hint: "人群迁徙的起讫方向" },
      { id: "history-unlocated", label: "位置待考", hint: "位置待考，只保留原称与出处" },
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
  const legendCounty = document.getElementById("legendCounty");
  const legend = document.getElementById("legend");
  const legendPoints = document.getElementById("legendPoints");
  const legendInherited = document.getElementById("legendInherited");
  const legendBase = document.getElementById("legendBase");
  const legendNote = document.getElementById("legendNote");
  const unlocatedNote = document.getElementById("unlocatedNote");
  const inheritedGroupTitle = document.getElementById("inheritedGroupTitle");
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
  // 两个调查点坐标几乎重合时，后一个标记在屏幕上错开的像素量。数据坐标不动。
  const COINCIDENT_M = 25;
  const COINCIDENT_SHIFT = [11, -11];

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

  /* ---------- 「今多属」旁挂表 ---------- */

  // data/historical-modern-links.js 按记录 id 给出今日构成。只有 show === true 的才加注，
  // C 档（今日分散、原称是人群称谓）什么都不加；note 字段一律不渲染。
  const modernLinks = window.HISTORICAL_MODERN_LINKS || null;

  function modernLink(id) {
    const table = modernLinks && modernLinks.records;
    const link = table && Object.prototype.hasOwnProperty.call(table, id) ? table[id] : null;
    if (!link || link.show !== true) return null;
    const today = Array.isArray(link.today) ? link.today.filter(Boolean) : [];
    const label = typeof link.label === "string" ? link.label : "";
    if (!today.length && !label) return null;
    return {
      level: link.level === "A" ? "a" : "b",
      label: label || "今多属" + today.join("、"),
      today,
      continuity: link.continuity === true
    };
  }

  /* ---------- 离散分期 ---------- */
  // 记录 → 所属大时期；历史要素一律按 id 取值，页面不再按大时期切数据。
  const recordIndex = new Map();
  // 区域配色按全局顺序固定，切换时期时同一片区域不会换颜色。
  const regionColorIndex = new Map();
  data.eras.forEach((era, eraIndex) => {
    (era.records || []).forEach(record => {
      recordIndex.set(record.id, { record, eraIndex });
      if (record.kind === "region" && !regionColorIndex.has(record.id)) {
        regionColorIndex.set(record.id, regionColorIndex.size);
      }
    });
  });

  const periodsSource = window.ATLAS_PERIODS || null;
  const yearsSource = window.ATLAS_YEARS || null;

  function fallbackPeriods() {
    const spans = yearsSource && Array.isArray(yearsSource.eras) ? yearsSource.eras : [];
    const yearRecords = (yearsSource && yearsSource.records) || {};
    const lineage = yearsSource && Array.isArray(yearsSource.lineage) ? yearsSource.lineage : [];
    const appearYear = id => {
      const item = yearRecords[id];
      return item && Number.isFinite(Number(item.appearYear)) ? Number(item.appearYear) : null;
    };
    // 前身被后继替换：后继出现年不晚于本期期末，前身就不画。
    const replacedBy = new Map();
    lineage.forEach(pair => {
      const year = appearYear(pair.to);
      if (year === null) return;
      const current = replacedBy.get(pair.from);
      if (current === undefined || year < current) replacedBy.set(pair.from, year);
    });
    const seen = [];
    return data.eras.map(era => {
      const span = spans.find(item => item && item.id === era.id);
      const yearEnd = span && Number.isFinite(Number(span.yearEnd)) ? Number(span.yearEnd) : null;
      const own = (era.records || []).map(record => record.id);
      own.forEach(id => { if (!seen.includes(id)) seen.push(id); });
      const visible = seen.filter(id => {
        if (yearEnd === null) return true;
        const year = appearYear(id);
        if (year !== null && year > yearEnd) return false;
        const hide = replacedBy.get(id);
        return !(hide !== undefined && hide <= yearEnd);
      });
      return {
        id: era.id, name: era.name, years: era.years || "",
        yearStart: span && Number.isFinite(Number(span.yearStart)) ? Number(span.yearStart) : null,
        yearEnd,
        eraId: era.id, eraName: era.name, gap: false,
        summary: era.summary || "", own, visible
      };
    });
  }

  function buildPeriods() {
    const source = periodsSource && Array.isArray(periodsSource.periods) ? periodsSource.periods : null;
    if (!source || !source.length) return fallbackPeriods();
    return source.map(item => ({
      id: String(item.id || ""),
      name: String(item.name || ""),
      years: String(item.years || ""),
      yearStart: Number(item.yearStart),
      yearEnd: Number(item.yearEnd),
      eraId: String(item.eraId || ""),
      eraName: String(item.eraName || ""),
      gap: Boolean(item.gap),
      summary: String(item.summary || ""),
      own: Array.isArray(item.own) ? item.own.slice() : [],
      visible: Array.isArray(item.visible) ? item.visible.slice() : []
    }));
  }

  const periods = buildPeriods();

  function periodEra(period, index) {
    // gap 期自己没有新增要素，画面与大时期归属都跟随上一期。
    const source = period && period.gap && index > 0 ? periods[index - 1] : period;
    if (!source) return data.eras[data.eras.length - 1] || null;
    const found = data.eras.find(era => era.id === source.eraId || era.name === source.eraName);
    return found || data.eras.find(era => era.id === period.eraId) || data.eras[data.eras.length - 1] || null;
  }

  function periodEraIndex(period, index) {
    const era = periodEra(period, index);
    const found = data.eras.indexOf(era);
    return found < 0 ? data.eras.length - 1 : found;
  }

  function resolvePeriodIndex(target) {
    if (Number.isInteger(target)) return target >= 0 && target < periods.length ? target : -1;
    const text = String(target == null ? "" : target).trim();
    if (!text) return -1;
    const byId = periods.findIndex(period => period.id === text);
    if (byId >= 0) return byId;
    const byName = periods.findIndex(period => period.name === text);
    if (byName >= 0) return byName;
    if (/^\d+$/.test(text)) {
      const index = Number(text);
      return index >= 0 && index < periods.length ? index : -1;
    }
    return -1;
  }

  // 大时期按钮选中该大时期的最后一期；gap 期不算进任何大时期。
  function lastPeriodIndexOfEra(eraId) {
    let found = -1;
    periods.forEach((period, index) => {
      if (!period.gap && period.eraId === eraId) found = index;
    });
    return found;
  }

  function periodIndexOfRecord(id) {
    const own = periods.findIndex(period => period.own.includes(id));
    if (own >= 0) return own;
    return periods.findIndex(period => period.visible.includes(id));
  }

  let map = null;
  let retryBasemap = () => {};
  let currentPeriod = periods.length ? periods.length - 1 : 0;
  let points = [];
  // 合并后的标记按「全部地点 id」索引：检索定位和深链接仍按原来的地点 id 找标记。
  let pointsById = new Map();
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
  // 缩放流畅度：同一档位里不重复重建调查点，动画每一帧也不重写文字。
  let levelSignature = "";
  let levelTextSignature = "";
  let pointLayerState = "";
  let pointsVersion = 0;
  let pointRadiusBase = null;
  // 缩放动画期间不补挂调查点：动画中途往正在变换的面板里加图层，位置会算错。
  let zooming = false;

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

  function notifyPeriod(index) {
    const period = periods[index];
    if (period) {
      document.dispatchEvent(new CustomEvent("atlas-period", {
        detail: { id: period.id, name: period.name, index }
      }));
    }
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
    map.on("zoom", () => applyLevel({ deferText: true })).on("zoomend", onZoomEnd);
    map.on("zoomstart", () => { zooming = true; }).on("zoomend", () => { zooming = false; });
    map.on("moveend", () => {
      const mode = pointLayerMode();
      syncPointMounts(mode.rings);
      // 聚合状态下不会新挂调查点，也就没有新标签要避让；展开状态下才重排一次。
      if (!mode.clustered) scheduleDeclutter();
    });
    map.on("move", schedulePointMountSync);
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
      ? copyText("map.countyLoadFailed", "县级边界载入失败，先按示意范围显示；点「县级行政区分布」可以重试")
      : "";
    if (text === countyNoteText) return;
    countyNoteText = text;
    note.textContent = text;
    note.hidden = !text;
  }

  function applyLevel(options) {
    if (!map) return;
    // 动画缩放时每一帧都会走到这里：这一帧只切图层，文字留到 zoomend 一次写完。
    const deferText = Boolean(options && options.deferText);
    const zoom = map.getZoom();
    const level = LEVELS.reduce((current, item) => (zoom >= item.min ? item : current), LEVELS[0]);
    const wasLocal = shell.classList.contains("dialect-local");
    // 县级边界是懒加载的：进入县级尺度就发起请求，但画出来之前先留着示意范围，
    // 否则加载那几秒地图上一块方言边界都没有。
    const wanted = countyEnabled && isModernEra() && zoom >= DIALECT_LOCAL_ZOOM;
    if (wanted && !countyLayer) ensureCountyLayer();
    const local = wanted && Boolean(countyLayer);
    const signature = `${zoom}|${level.id}|${wanted}|${local}|${countyLoadError}|${isModernEra()}`;
    if (signature !== levelSignature) {
      levelSignature = signature;
      shell.dataset.level = level.id;
      shell.classList.toggle("hide-historical-sites", zoom >= 12);
      shell.classList.toggle("show-notes", zoom >= NOTE_MIN_ZOOM);
      shell.classList.toggle("dialect-local", local);
      if (local) dialectScale = "county";
      else if (isModernEra()) dialectScale = "range";
      setCountyVisible(local);
      renderCountyNote();
      if (local !== wasLocal) updateDialectRangeStyles();
    }
    if (deferText || signature === levelTextSignature) return;
    levelTextSignature = signature;
    const times = currentTimes();
    const timesText = formatTimes(times);
    if (document.activeElement !== zoomInput) zoomInput.value = timesText;
    // 读屏播报：先说尺度，再说倍数；precisionText 说明这一级在地图上画了什么。
    zoomState.textContent = `${level.label}，${copyText("map.zoomLabel", "放大")} ${timesText} ${copyText("map.zoomUnit", "倍")}`;
    precisionText.textContent = `${level.label}：${copyText(`map.levelNotes.${level.id}`, "")}`;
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
    if (searchView) return false;
    const era = periodEra(periods[currentPeriod], currentPeriod);
    return Boolean(era) && era.name === MODERN_ERA;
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
      era: searchView ? searchView.era || "全部时代" : (periodEra(periods[currentPeriod], currentPeriod) || {}).name || "",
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
    // 只把面板藏起来不够：图层仍挂在地图上，照旧订阅 viewreset / zoomend，
    // 全国视图下看不见的两千多个县每一格滚轮仍然全额重投影。隐藏时真正摘掉，
    // 显示时再挂回来（挂回那一格的一次性投影可以接受）。
    if (!countyLayer) return;
    const attached = map.hasLayer(countyLayer);
    if (visible && !attached) countyLayer.addTo(map);
    else if (!visible && attached) map.removeLayer(countyLayer);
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

  // 方言分区与历史要素共用 layers.regions，切换时期时只摘分区，不动历史要素。
  const dialectRangeAnchors = [];

  function clearDialectRanges() {
    const drop = layer => {
      if (layer && layers.regions && layers.regions.hasLayer(layer)) layers.regions.removeLayer(layer);
    };
    dialectRangeLayers.forEach(drop);
    dialectRangeAnchors.forEach(drop);
    dialectRangeLayers = new Map();
    dialectRangeAnchors.length = 0;
    dialectRangeLabels = [];
    syncLabelSets();
  }

  function renderDialectRanges() {
    if (!map || !atlas) return;
    clearDialectRanges();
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
      dialectRangeAnchors.push(anchor);
      dialectRangeLabels.push({ layer: anchor, latlng: L.latLng(properties.labelLat, properties.labelLon), base: [0, 0] });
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
    syncLabelSets();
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
        cullOutsideView(renderer);
        countyLayer = L.geoJSON(payload, {
          pane: "countiesPane",
          renderer,
          className: "county-shape",
          style: countyStyle,
          onEachFeature(feature, layer) {
            // 地理范围不随缩放变化，量一次就够；视野外的县靠它直接跳过。
            layer._atlasGeoBounds = layer.getBounds();
            cacheCountyProjection(layer);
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
        // 边界画出来之后才收起示意范围：applyLevel 按当前级别重新决定显示哪一层。
        // 挂不挂到地图上交给 setCountyVisible：此刻若已退回全国视图，图层保持摘除。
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

  // 县级边界的投影按参考级别缓存一次。Web Mercator 下 CRS.latLngToPoint 对 zoom 是纯线性的：
  // 坐标 = 256·2^zoom·(a·X + b)，GCJ-02 偏移只与经纬度有关、与级别无关，
  // 所以之后每一步缩放只需要乘 2^(z − z0)，不必再让 22 万个顶点各过一次 gcj()。
  const COUNTY_BASE_ZOOM = 0;

  // 按参考级别把一个要素的全部环投影成扁平浮点数组，每个环一个 Float64Array。
  function projectCountyRings(layer, zoom) {
    const map = layer._map;
    const rings = [];
    const walk = latlngs => {
      if (!latlngs || !latlngs.length) return;
      if (latlngs[0] instanceof L.LatLng) {
        const base = new Float64Array(latlngs.length * 2);
        for (let i = 0, n = latlngs.length; i < n; i++) {
          const point = map.project(latlngs[i], zoom);
          base[i * 2] = point.x;
          base[i * 2 + 1] = point.y;
        }
        rings.push(base);
        return;
      }
      latlngs.forEach(walk);
    };
    walk(layer._latlngs);
    return rings;
  }

  // 覆盖 Leaflet 的 _project()：产出与原实现完全一致的 _rings / _rawPxBounds / _pxBounds，
  // 后续的 _updateBounds / _clipPoints / _simplifyPoints / _updatePath 照旧按像素坐标工作。
  function cacheCountyProjection(layer) {
    const fallback = layer._project;
    layer._project = function () {
      const map = this._map;
      if (!map) return fallback.call(this);
      const zoom = map.getZoom();
      const origin = map.getPixelOrigin();
      // 同一步缩放里 zoomend 与 viewreset 会各投影一次，级别与原点完全相同：第二次直接复用。
      const key = `${zoom}|${origin.x}|${origin.y}`;
      if (this._atlasProjectKey === key) return;
      this._atlasProjectKey = key;
      if (!this._atlasProjectBase || this._atlasProjectSource !== this._latlngs) {
        this._atlasProjectBase = projectCountyRings(this, COUNTY_BASE_ZOOM);
        this._atlasProjectSource = this._latlngs;
      }
      const base = this._atlasProjectBase;
      const scale = Math.pow(2, zoom - COUNTY_BASE_ZOOM);
      const rings = new Array(base.length);
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      for (let r = 0; r < base.length; r++) {
        const source = base[r];
        const ring = new Array(source.length / 2);
        for (let i = 0, n = ring.length; i < n; i++) {
          // 与 latLngToLayerPoint 同构：先按级别取整，再减去像素原点。
          const x = Math.round(source[i * 2] * scale) - origin.x;
          const y = Math.round(source[i * 2 + 1] * scale) - origin.y;
          ring[i] = new L.Point(x, y);
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
        rings[r] = ring;
      }
      this._rings = rings;
      if (this._bounds.isValid() && base.length && minX <= maxX && minY <= maxY) {
        this._rawPxBounds = new L.Bounds(L.point(minX, minY), L.point(maxX, maxY));
        this._updateBounds();
      }
    };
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

  // Leaflet 的 Canvas 每次重画都把全部图层重新投影一遍；县级边界有近三千个，
  // 视野外的那些纯属白算。地理范围不随缩放变化，按视野筛掉它们既省时又不会漏画：
  // 画布比视野大一圈（padding），凡是画布里能看到的县都在筛选范围之内。
  function cullOutsideView(renderer) {
    if (!renderer || typeof renderer._draw !== "function") return renderer;
    const fallback = renderer._draw;
    renderer._draw = function () {
      const map = this._map;
      if (!map || typeof map.getBounds !== "function") return fallback.call(this);
      const view = map.getBounds().pad(0.5);
      const bounds = this._redrawBounds;
      const ctx = this._ctx;
      ctx.save();
      if (bounds) {
        const size = bounds.getSize();
        ctx.beginPath();
        ctx.rect(bounds.min.x, bounds.min.y, size.x, size.y);
        ctx.clip();
      }
      this._drawing = true;
      for (let node = this._drawFirst; node; node = node.next) {
        const layer = node.layer;
        const geo = layer._atlasGeoBounds;
        if (geo && !geo.intersects(view)) continue;
        if (!bounds || (layer._pxBounds && layer._pxBounds.intersects(bounds))) layer._updatePath();
      }
      this._drawing = false;
      ctx.restore();
    };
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
      // 视野外的点没挂上地图，没有标签可排；摘掉之后残留的节点也不参与避让。
      if (!layers.points.hasLayer(point.marker)) return;
      const tooltip = point.marker.getTooltip();
      const node = tooltip && tooltip._container;
      if (!node) return;
      // 标签文字不变，尺寸量一次就够：反复读 offsetWidth 会逼浏览器每次重排。
      let size = point.labelSize;
      if (!size) {
        if (!node.offsetWidth) return;
        size = point.labelSize = { width: node.offsetWidth, height: node.offsetHeight };
      }
      const anchor = map.latLngToContainerPoint(point.marker.getLatLng());
      const [dx, dy] = point.shift || [0, 0];
      const width = size.width;
      const height = size.height;
      const left = anchor.x + 10 + dx;
      const top = anchor.y - height / 2 + dy;
      const clash = placed.some(other => left < other.right && left + width > other.left && top < other.bottom && top + height > other.top);
      node.style.visibility = clash ? "hidden" : "";
      if (!clash) placed.push({ left, top, right: left + width, bottom: top + height });
    });
  }

  // 字体晚到之后量过的标签尺寸要作废重量，否则避让会按旧宽度排。
  function resetLabelSizes() {
    points.forEach(point => { point.labelSize = null; });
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
    if (item.displayOnly) {
      // 历史要素常驻 DOM：勾选只改 display，自动化按 [data-history] + display 核对。
      applyHistoryVisibility();
    } else {
      item.layers.forEach(({ layer, parent }) => {
        if (!parent) return;
        if (visible) parent.addLayer(layer);
        else parent.removeLayer(layer);
      });
    }
    if (typeof item.onVisibility === "function") item.onVisibility(visible);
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
    panelLists().forEach(list => {
      list.querySelectorAll(".layer-item.is-selected").forEach(node => node.classList.remove("is-selected"));
    });
    panelLists().forEach(list => {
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
    const text = el("span", "layer-name-text", item.label);
    if (item.labelNote) {
      // 带「今多属」括注的条目允许换行，括注不会被省略号截掉。
      text.classList.add("has-note");
      text.append(el("span", "legend-modern-link", item.labelNote));
    }
    name.append(swatchFor(item), text);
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
    return [legendCounty, legend, legendPoints, legendInherited, legendBase].filter(Boolean);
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
    const anchor = legendCounty && legendCounty.parentNode === layerPanelBody
      ? legendCounty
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
    if (legendCounty) legendCounty.replaceChildren();
    legend.replaceChildren();
    legendPoints.replaceChildren();
    if (legendInherited) legendInherited.replaceChildren();
    legendBase.replaceChildren();
    legendNote.hidden = true;
    legendNote.textContent = "";
    if (unlocatedNote) {
      unlocatedNote.hidden = true;
      unlocatedNote.textContent = "";
    }
    const buckets = { legendCounty: [], legend: [], legendPoints: [], legendInherited: [], legendBase: [] };
    features.forEach(item => buckets[item.list] ? buckets[item.list].push(item) : buckets.legend.push(item));
    const fill = (node, list) => {
      if (!node) return;
      list.forEach(item => node.append(buildLayerItem(item)));
      node.hidden = !list.length;
    };
    fill(legendCounty, buckets.legendCounty);
    fill(legend, buckets.legend);
    fill(legendPoints, buckets.legendPoints);
    fill(legendInherited, buckets.legendInherited);
    fill(legendBase, buckets.legendBase);
    if (inheritedGroupTitle) {
      inheritedGroupTitle.textContent = copyText("map.inheritedGroupLabel", "此前各期延续");
      inheritedGroupTitle.hidden = !buckets.legendInherited.length;
    }
    if (isModernEra() && atlas) {
      const countyOnly = atlas.meta.legend.filter(item => !item.hasRange);
      if (countyOnly.length) {
        legendNote.hidden = false;
        legendNote.textContent = copyText("map.countyOnlyNote", COPY_FALLBACK.map.countyOnlyNote);
      }
    }
    renderUnlocatedNote();
    syncSelectionTools();
  }

  // 本期有几条位置待考、地图上画不出来：只提示读者去检索列表里查。
  function renderUnlocatedNote() {
    if (!unlocatedNote) return;
    const period = periods[currentPeriod];
    const visible = period && Array.isArray(period.visible) ? period.visible : [];
    const count = isModernEra() || searchView
      ? 0
      : visible.filter(id => {
        const item = recordIndex.get(id);
        return Boolean(item) && item.record.kind === "unlocated";
      }).length;
    const text = count
      ? copyText("map.unlocatedNote", COPY_FALLBACK.map.unlocatedNote).replace("{count}", String(count))
      : "";
    unlocatedNote.textContent = text;
    unlocatedNote.hidden = !text;
  }

  /* ---------- 历史地理：按期重建，区域和名录不生成资料点 ---------- */

  const HISTORY_KIND = { region: "文献区域", site: "城址", contact: "接触带", migration: "迁徙方向", unlocated: "待考" };
  const HISTORY_COLORS = ["#397c77", "#b55b32", "#92618d"];
  let historyPopup = null;

  function eraIndexOfRecord(record) {
    const item = recordIndex.get(record.id);
    if (item) return item.eraIndex;
    return periodEraIndex(periods[currentPeriod], currentPeriod);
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
    // 「今多属」只写今日构成；A 档有承袭依据时补「（承袭）」，其余一律不加说明句。
    const modern = modernLink(record.id);
    if (modern) {
      const value = el("dd", `history-modern-link history-modern-link--${modern.level}`);
      value.textContent = modern.today.join("、") + (modern.continuity
        ? copyText("map.modernLinkContinuity", "（承袭）") : "");
      meta.append(el("dt", "history-modern-link-label", copyText("map.modernLinkLabel", "今多属")), value);
    }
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
      ? "底图为现代地名。" : "名录保留原称与出处。"));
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

  // 只建图层、不上图：历史要素常驻 DOM，显示与否由 applyHistoryVisibility 改 display。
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
    // 「今多属」另起一行写在地名下面：长标注不会把地图上的区域名撑宽。
    const link = modernLink(record.id);
    let tip = name;
    if (link) {
      tip = el("span", "map-label-name", name);
      tip.append(el("span", "map-label-modern", " · " + link.label));
    }
    layer.bindTooltip(tip, { permanent: true, direction: "center", className: tooltip, pane: "labelsPane", offset: base });
    layer.on("click", event => inspectHistory(record, event.latlng));
    const parent = region ? layers.regions : layers.context;
    const labels = [{ layer, base, region: site || region }];
    const drawn = [{ layer, parent }];
    if (move) {
      const [start, end] = coordinates.map(point => map.project(point));
      const head = el("i");
      head.style.transform = "rotate(" + Math.atan2(end.y - start.y, end.x - start.x) + "rad)";
      const arrow = L.marker(coordinates[1], {
        pane: "contextPane", interactive: false, keyboard: false,
        icon: L.divIcon({ className: "migration-arrow", html: head, iconSize: [0, 0] })
      });
      drawn.push({ layer: arrow, parent });
    }
    return { layers: drawn, labels, main: layer };
  }

  function historySwatchClass(kind) {
    return kind === "region" ? "history-region-swatch" : `history-${kind}`;
  }

  function historyColor(record) {
    if (record.kind !== "region") return "";
    const index = regionColorIndex.get(record.id) || 0;
    return HISTORY_COLORS[index % HISTORY_COLORS.length];
  }

  /* ---------- 历史要素：全部记录建一次，按期切换显示 ---------- */

  const historyEntries = new Map();
  let historyMounted = false;
  // 历史标签与方言分区标签各存一份，切换时期时按需合成 regionLabels / contextLabels。
  const historyRegionLabels = [];
  const historyContextLabels = [];
  let dialectRangeLabels = [];

  function syncLabelSets() {
    regionLabels = dialectRangeLabels.concat(historyRegionLabels);
    contextLabels = historyContextLabels.slice();
  }

  function buildHistoryEntries() {
    if (historyEntries.size || !map) return;
    recordIndex.forEach(({ record }, id) => {
      const color = historyColor(record);
      const drawn = drawHistory(record, color);
      if (!drawn) return;
      historyEntries.set(id, {
        id, record, color,
        layers: drawn.layers, labels: drawn.labels, main: drawn.main
      });
    });
  }

  // 历史要素只挂一次，之后一直留在 DOM 里：换期只改 display，不摘节点。
  // 图层组被检索视图摘下再挂回时，Leaflet 会重建 SVG 节点，这里补回 data-history 与 aria-label。
  function mountHistory() {
    if (!map) return;
    buildHistoryEntries();
    historyRegionLabels.length = 0;
    historyContextLabels.length = 0;
    historyEntries.forEach(entry => {
      entry.layers.forEach(({ layer, parent }) => {
        if (!parent.hasLayer(layer)) parent.addLayer(layer);
      });
      const node = entry.main.getElement();
      if (node) {
        node.dataset.history = entry.record.id;
        node.setAttribute("aria-label", [entry.record.name, HISTORY_KIND[entry.record.kind], entry.record.date].join("，"));
      }
      entry.labels.forEach(item => {
        const latlng = item.layer.getLatLng ? item.layer.getLatLng() : item.layer.getCenter();
        (item.region ? historyRegionLabels : historyContextLabels).push({ layer: item.layer, latlng, base: item.base });
      });
    });
    historyMounted = true;
    syncLabelSets();
  }

  // 本期 visible 的要素显示，其余留在 DOM 里但 display:none（自动化按 [data-history] + display 核对）。
  // 近现代期不画历史要素：全部隐藏，但节点照旧留着。
  function applyHistoryVisibility() {
    if (!map || !historyMounted) return;
    const period = periods[currentPeriod];
    const modern = isModernEra();
    const visible = new Set(period && Array.isArray(period.visible) ? period.visible : []);
    historyEntries.forEach(entry => {
      const shown = !modern && visible.has(entry.id) && !hiddenFeatures.has(`history:${entry.id}`);
      entry.layers.forEach(({ layer }) => {
        const node = layer.getElement && layer.getElement();
        if (node) node.style.display = shown ? "" : "none";
        const tooltip = layer.getTooltip && layer.getTooltip();
        const tipNode = tooltip && (tooltip.getElement ? tooltip.getElement() : tooltip._container);
        if (tipNode) tipNode.style.display = shown ? "" : "none";
      });
    });
  }

  const HISTORY_ORDER = { region: 0, site: 1, contact: 2, migration: 3, unlocated: 4 };

  // 延续分组：区域排前面，其余按类型排。
  function sortHistoryIds(ids) {
    const rank = id => {
      const item = recordIndex.get(id);
      const order = item ? HISTORY_ORDER[item.record.kind] : undefined;
      return order === undefined ? 9 : order;
    };
    return ids.slice().sort((a, b) => rank(a) - rank(b));
  }

  function addHistoryFeature(id, inherited) {
    const item = recordIndex.get(id);
    if (!item) return;
    const record = item.record;
    const entry = historyEntries.get(id);
    const region = record.kind === "region";
    const featureId = `history:${id}`;
    const link = modernLink(record.id);
    addFeature({
      id: featureId,
      kind: `history-${record.kind}`,
      group: "era",
      list: inherited ? "legendInherited" : (region ? "legend" : "legendPoints"),
      label: `${HISTORY_KIND[record.kind]} ${record.name}`,
      // 图例里给 A/B 档加括注，C 档（show=false）什么都不加。
      labelNote: link ? `（${link.label}）` : "",
      hint: record.kind === "unlocated" ? copyText("map.unlocatedHint", "") : "",
      swatchColor: historyColor(record),
      swatchClass: historySwatchClass(record.kind),
      extraClass: region ? "history-region" : "",
      nameClass: "history-key",
      dataset: { history: record.id },
      disabled: !entry,
      displayOnly: true,
      layers: entry ? entry.layers : [],
      onFocus: () => {
        if (hiddenFeatures.has(featureId)) setFeatureVisible(featureId, true);
        inspectHistory(record);
      }
    });
  }

  function renderPeriod(period) {
    historyList.replaceChildren();
    historyList.hidden = true;
    features.clear();
    selectedFeatureId = "";
    const modern = isModernEra();
    if (map) {
      layers.precision.clearLayers();
      // 精度圈刚被清掉，下一次 updatePointLayers 必须重建，不能按缓存跳过。
      pointLayerState = "";
      if (modern) {
        // 历史要素留在 DOM 里，只由 applyHistoryVisibility 全部收起来。
        if (historyMounted) mountHistory();
        layers.points.addTo(map);
      } else {
        clearDialectRanges();
        layers.points.remove();
        mountHistory();
      }
    }
    if (modern) {
      if (atlas && map) renderDialectRanges();
      addSurveyFeature();
      addCountyFeature();
      renderPanel();
      applyFeatureVisibility();
      applyHistoryVisibility();
      return;
    }
    const own = period && Array.isArray(period.own) ? period.own : [];
    const ownSet = new Set(own);
    const visible = period && Array.isArray(period.visible) ? period.visible : [];
    own.forEach(id => addHistoryFeature(id, false));
    sortHistoryIds(visible.filter(id => !ownSet.has(id))).forEach(id => addHistoryFeature(id, true));
    renderPanel();
    applyFeatureVisibility();
    applyHistoryVisibility();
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
      list: "legendCounty",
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
    const item = recordIndex.get(id);
    if (!item) return false;
    const index = periodIndexOfRecord(id);
    if (index >= 0 && currentPeriod !== index) setPeriod(index);
    inspectHistory(item.record, null, word);
    return true;
  }

  /* ---------- 离散时间轴：十一期按钮，每期画出截至期末仍在的全部要素 ---------- */

  function buildTimeline() {
    periods.forEach((period, index) => {
      const button = el("button");
      button.type = "button";
      button.dataset.period = period.id;
      button.dataset.gap = period.gap ? "true" : "false";
      button.setAttribute("aria-pressed", "false");
      button.append(el("strong", "", period.name), el("span", "", period.years));
      // 空档期照旧占位，只是标明这段时间还没有资料。
      if (period.gap) button.append(el("em", "timeline-gap", "暂无资料"));
      button.addEventListener("click", () => setPeriod(index));
      timeline.append(button);
    });
  }

  function syncTimelineButtons() {
    const activeId = (periods[currentPeriod] || {}).id || "";
    timeline.querySelectorAll("button[data-period]").forEach(button => {
      const active = button.dataset.period === activeId;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function updateEraCard(period, index) {
    const era = periodEra(period, index);
    document.getElementById("eraYears").textContent = (period && period.years) || "";
    document.getElementById("eraTitle").textContent = (period && period.name) || "";
    // 分期自己的说明为空时退回所属大时期的说明。
    document.getElementById("eraSummary").textContent =
      (period && period.summary) || (era && era.summary) || "";
  }

  function setPeriod(idOrIndex) {
    const index = resolvePeriodIndex(idOrIndex);
    if (index < 0) return false;
    const period = periods[index];
    if (searchView) {
      // 检索视图里点时期仍是筛时代：把筛选框设成所属大时期并派发 change。
      const filter = document.getElementById("eraFilter");
      const era = periodEra(period, index);
      if (filter && era) {
        filter.value = era.name;
        filter.dispatchEvent(new Event("change"));
      }
      return true;
    }
    if (map) {
      clearFocus();
      map.closePopup();
    }
    currentPeriod = index;
    updateEraCard(period, index);
    renderPeriod(period);
    syncTimelineButtons();
    updatePointLayers();
    syncInsets();
    applyLevel();
    scheduleDeclutter();
    notifyPeriod(index);
    notifyEra(periodEraIndex(period, index));
    return true;
  }

  // 大时期按钮与旧深链接：选中该大时期的最后一期。
  function setEra(index) {
    if (!Number.isInteger(index) || index < 0 || index >= data.eras.length) return false;
    const periodIndex = lastPeriodIndexOfEra(data.eras[index].id);
    if (periodIndex < 0) return false;
    return setPeriod(periodIndex);
  }

  function scheduleDeclutterAfterFonts() {
    if (!document.fonts || !document.fonts.ready) return;
    document.fonts.ready.then(() => {
      resetLabelSizes();
      scheduleDeclutter();
    }).catch(() => {});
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
    const byKey = new Map();
    (legacy ? legacyPlaces(records) : payload.places).forEach(place => {
      // 旧词表的历史经纬度是区域中心。城址、区域与待考名录一律走历史资料表。
      if (place.kind !== "survey" || place.longitude == null || place.latitude == null) return;
      const longitude = Number(place.longitude);
      const latitude = Number(place.latitude);
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
      // 同名同坐标的调查点合成一个标记：否则后一个把前一个盖住，点不到。
      // 坐标按 6 位小数（约 0.1 米）取整当键，数据本身一个字节都不动。
      const key = `${place.name}|${latitude.toFixed(6)}|${longitude.toFixed(6)}`;
      const merged = byKey.get(key);
      if (merged) {
        merged.placeIds.push(place.id);
        (Array.isArray(place.sourceIds) ? place.sourceIds : []).forEach(id => {
          if (!merged.declaredSources.includes(id)) merged.declaredSources.push(id);
        });
        byId.set(place.id, merged);
        return;
      }
      const point = {
        id: place.id,
        placeIds: [place.id],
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
        declaredSources: Array.isArray(place.sourceIds) ? [...place.sourceIds] : [],
        precision: place.precision,
        groupUpstream: place.groupUpstream,
        total: 0,
        characters: 0,
        conceptCount: 0,
        unwritten: 0,
        samples: [],
        shift: [0, 0],
        marker: null
      };
      list.push(point);
      byKey.set(key, point);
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
    markCoincident(list);
    pointsById = byId;
    return list;
  }

  // 合并之后仍然几乎重合的异名点（例如相距 0.11 米的两条记录）：坐标不动，
  // 只把后一个标记在屏幕上错开，两个都点得到。
  function markCoincident(list) {
    const span = COINCIDENT_M / 1000 / 111;
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        if (Math.abs(a.lat - b.lat) > span || Math.abs(a.lon - b.lon) > span) continue;
        if (haversineKm(a.lat, a.lon, b.lat, b.lon) * 1000 > COINCIDENT_M) continue;
        b.shift = [b.shift[0] + COINCIDENT_SHIFT[0], b.shift[1] + COINCIDENT_SHIFT[1]];
      }
    }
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
    pointsVersion += 1;
    pointRadiusBase = null;
    updatePointLayers();
    const feature = features.get("survey-points");
    if (feature) {
      feature.label = `${copyLayer("survey-points").label} ${points.length} 个`;
      renderPanel();
    }
    const reopened = openId ? pointsById.get(openId) : null;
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
    const [dx, dy] = point.shift || [0, 0];
    const marker = L.circleMarker([point.lat, point.lon], {
      pane: "pointsPane",
      radius: 7,
      className: "evidence-dot is-current"
    });
    marker.bindTooltip(point.name, {
      permanent: true, direction: "right", offset: [10 + dx, dy], className: "point-label", pane: "labelsPane"
    });
    marker.bindPopup(() => popupContent(point), {
      maxWidth: 320, offset: [dx, -9 + dy], autoPanPadding: [26, 26]
    });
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
      // 合并进来的全部地点 id 都留在节点上，检索定位和深链接按任意一个都能找到这个标记。
      node.dataset.placeIds = point.placeIds.join(" ");
      node.setAttribute("aria-label", `${point.name}，现代调查点，近现代`);
      // 坐标几乎重合的异名点：只挪屏幕位置，数据坐标不动。
      if (dx || dy) {
        node.classList.add("point-offset");
        node.style.transform = `translate(${dx}px, ${dy}px)`;
      }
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

  // 聚合与精度圈只看当前倍数：跨过阈值才换一批图层。
  function pointLayerMode() {
    const zoom = map.getZoom();
    const clustered = points.length > CLUSTER_MIN_POINTS && zoom < CLUSTER_MAX_ZOOM;
    return { clustered, rings: !clustered && zoom >= PRECISION_MIN_ZOOM };
  }

  // 低级别时把相邻调查点聚成一个圆，放大后再展开并画出定位精度圈。
  // 精度圈只在跨过阈值时才变；聚合按整数级别重算，但只对集合做增量对账。
  // 按集合给图层组对账：已经在组里的原样留着，只摘多余的、只补新增的。
  // 单点标记是常驻对象，跨整数级别时绝大多数都能直接复用，
  // 不必把几百条 SVG 路径和常驻标签整批拆掉再重建。
  function swapLayerGroup(group, wanted) {
    const keep = new Set(wanted);
    const stale = [];
    group.eachLayer(layer => {
      if (!keep.has(layer)) stale.push(layer);
    });
    stale.forEach(layer => group.removeLayer(layer));
    wanted.forEach(layer => {
      if (!group.hasLayer(layer)) group.addLayer(layer);
    });
  }

  function updatePointLayers(force) {
    if (!map) return;
    const { clustered, rings } = pointLayerMode();
    // 聚合格子按整数级别划分，聚合结果随级别变：签名里必须带上它。
    // 否则滚轮一格格缩小跨过 10 级之后，聚合就停在跨线那一格的结果上，
    // 之后每一格、再怎么复位都不会重算，几百个单点永远挂在地图上。
    const cellZoom = clustered ? Math.round(map.getZoom()) : 0;
    const state = `${pointsVersion}|${clustered ? "cluster" : "points"}|${rings ? "rings" : "plain"}|${cellZoom}`;
    if (force || state !== pointLayerState) {
      pointLayerState = state;
      if (points.length && clustered) {
        const cells = new Map();
        points.forEach(point => {
          const projected = map.project([point.lat, point.lon], cellZoom);
          const key = Math.floor(projected.x / CLUSTER_CELL) + ":" + Math.floor(projected.y / CLUSTER_CELL);
          if (!cells.has(key)) cells.set(key, []);
          cells.get(key).push(point);
        });
        const wanted = [];
        cells.forEach(group => {
          if (group.length < 2) {
            group.forEach(point => wanted.push(point.marker));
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
          wanted.push(cluster);
        });
        swapLayerGroup(layers.points, wanted);
        layers.precision.clearLayers();
      } else {
        layers.points.clearLayers();
        layers.precision.clearLayers();
        if (points.length) {
          // 展开后只挂视野附近的点：几百条 SVG 路径加常驻标签是缩放卡顿的大头。
          syncPointMounts(rings);
        }
      }
    }
    updatePointStyles();
  }

  function createPrecisionRing(point) {
    const radius = PRECISION_RADIUS_M[point.precision];
    if (!radius) return null;
    return L.circle([point.lat, point.lon], {
      pane: "precisionPane", radius, interactive: false, className: "precision-ring"
    });
  }

  // 展开状态下按视野增减调查点与精度圈。平移和缩放结束时各对一次账，
  // 拖动途中按固定间隔补一次，读者不必松手才看到新进入视野的调查点。
  function syncPointMounts(rings) {
    if (!map || searchView || !points.length) return;
    if (pointLayerMode().clustered) return;
    const view = map.getBounds().pad(0.5);
    points.forEach(point => {
      // 气泡开着的点不能摘掉，否则读者正看着的气泡会跟着消失。
      const keep = view.contains([point.lat, point.lon])
        || (point.marker.isPopupOpen && point.marker.isPopupOpen());
      const mounted = layers.points.hasLayer(point.marker);
      if (keep && !mounted) layers.points.addLayer(point.marker);
      else if (!keep && mounted) layers.points.removeLayer(point.marker);
      if (!rings) return;
      if (point.ring === undefined) point.ring = createPrecisionRing(point);
      const ring = point.ring;
      if (!ring) return;
      const ringMounted = layers.precision.hasLayer(ring);
      if (keep && !ringMounted) layers.precision.addLayer(ring);
      else if (!keep && ringMounted) layers.precision.removeLayer(ring);
    });
  }

  let mountSyncTimer = 0;

  function schedulePointMountSync() {
    if (mountSyncTimer || !map || zooming) return;
    mountSyncTimer = window.setTimeout(() => {
      mountSyncTimer = 0;
      if (zooming) return;
      const mode = pointLayerMode();
      syncPointMounts(mode.rings);
      if (!mode.clustered) scheduleDeclutter();
    }, 160);
  }

  function updatePointStyles() {
    if (!map) return;
    const zoom = map.getZoom();
    const base = zoom < 6 ? 5 : zoom < 10 ? 6 : 8;
    // 半径按档位变：同一档里不逐个改几百个标记，缩放时省下整批重画。
    if (base === pointRadiusBase) return;
    pointRadiusBase = base;
    points.forEach(point => {
      point.marker.setRadius(base + 1.5);
    });
  }

  function popupContent(point) {
    const root = el("div", "point-popup");
    root.dataset.kind = point.kind;
    root.dataset.placeId = point.id;
    root.dataset.placeIds = point.placeIds.join(" ");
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
      layers.regions.addTo(map);
      layers.context.addTo(map);
      if (pointsVisible && isModernEra()) {
        layers.points.addTo(map);
        layers.precision.addTo(map);
      }
      map.setView(originalView.center, originalView.zoom, {animate: false});
      originalView = null;
      setPeriod(currentPeriod);
      return;
    }
    if (!searchView) {
      layers.regions.remove();
      layers.context.remove();
      layers.points.remove();
      layers.precision.remove();
    }
    searchView = {...distribution, era, select, layers: new Map()};
    features.clear();
    selectedFeatureId = "";
    document.getElementById("eraYears").textContent = "词语检索 " + (era || "全部时代");
    document.getElementById("eraTitle").textContent = document.getElementById("resultQuery").textContent;
    document.getElementById("eraSummary").textContent = resultOverview();
    document.getElementById("allResultEras").setAttribute("aria-pressed", String(!era));
    timeline.querySelectorAll("button[data-period]").forEach(button => {
      const index = resolvePeriodIndex(button.dataset.period);
      const active = index >= 0 && (periodEra(periods[index], index) || {}).name === era;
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
    const point = pointsById.get(record.placeId || record.place);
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
  // 合并后的标记按全部地点 id 索引，旧链接里的任何一个 id 都能落到同一个标记上。
  function focusPoint(placeId) {
    if (!map || searchView || !placeId) return false;
    const point = pointsById.get(placeId);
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
    setPeriod(currentPeriod);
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
    // era 仍是五个大时期名；gap 期取上一期的 eraName。
    get era() { return (periodEra(periods[currentPeriod], currentPeriod) || {}).name || ""; },
    get period() { return (periods[currentPeriod] || {}).name || ""; },
    get periodId() { return (periods[currentPeriod] || {}).id || ""; },
    get periods() {
      return periods.map(period => ({
        id: period.id, name: period.name, years: period.years,
        yearStart: period.yearStart, yearEnd: period.yearEnd,
        eraId: period.eraId, eraName: period.eraName, gap: period.gap
      }));
    },
    get times() { return currentTimes(); },
    get baseZoom() { return homeZoom(); },
    get points() {
      if (searchView) return [...searchView.groups.values()].filter(group => !group.region).map(({records}) => {
        const [r] = records;
        return {id: r.placeId, name: r.placeName, kind: r.type, longitude: r.longitude,
          latitude: r.latitude, eras: [r.era], records: records.length};
      });
      const period = periods[currentPeriod];
      if (period && !isModernEra()) {
        return period.visible
          .map(id => recordIndex.get(id))
          .filter(item => item && item.record.kind === "site" && item.record.coordinates)
          .map(item => ({
            id: item.record.id, name: item.record.name, kind: "historical",
            latitude: item.record.coordinates[0], longitude: item.record.coordinates[1],
            eras: [data.eras[item.eraIndex].name], records: 1
          }));
      }
      return points.map(point => ({
        id: point.id,
        placeIds: [...point.placeIds],
        name: point.name,
        kind: point.kind,
        longitude: point.lon,
        latitude: point.lat,
        eras: [...point.eras],
        records: point.total
      }));
    },
    setPeriod,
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
