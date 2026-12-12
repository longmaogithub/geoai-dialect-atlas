/*
 * 高德地图提供地理底图，Leaflet 管理视野、分期资料和专题图层。
 * 研究数据使用 WGS84，经统一的显示投影叠加到 GCJ-02 地图上。
 * 词语检索在 app.js。现代调查点来自词表，历史地理资料按 data/atlas-data.js 分期。
 */
(() => {
  "use strict";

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

  const HOME_BOUNDS = [[17.5, 72], [54, 136]];
  const HOME_MAX_ZOOM = 6;
  const NOTE_MIN_ZOOM = 5;
  const FOCUS_ZOOM = 13;
  const LEVELS = [
    { id: "nation", min: 0, label: "全国" },
    { id: "city", min: 9, label: "城区" },
    { id: "street", min: 14, label: "街巷" }
  ];
  const GROUP_ZH = { Mandarin: "官话", Wu: "吴语", Yue: "粤语", Min: "闽语", Hakka: "客家话", Xiang: "湘语", Gan: "赣语" };
  const atlas = window.DIALECT_ATLAS || null;
  const MODERN_ERA = "近现代";
  const DIALECT_LOCAL_ZOOM = 7;
  const COUNTY_GEOJSON_URL = "data/county-geometry.json";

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
  const dialectSubscribers = new Set();
  let dialectIndex = null;
  let dialectRangeLayers = new Map();
  let dialectScale = "range";
  let selectedDialectNodeId = "";
  let selectedDialectUnitId = "";
  let countyLayer = null;
  let countyLoadPromise = null;
  let countyLoadError = "";

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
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

  function initMap() {
    if (!window.L || !window.AtlasBase) {
      problems.engine = true;
      return;
    }
    const padding = viewport.clientWidth < 520 ? [8, 8] : [28, 28];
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
    ["regions", "counties", "context", "points", "labels", "pin"].forEach((name, index) => {
      map.createPane(`${name}Pane`).style.zIndex = String(410 + index * 10);
    });
    layers.regions = L.layerGroup().addTo(map);
    layers.context = L.layerGroup().addTo(map);
    layers.points = L.layerGroup().addTo(map);
    layers.pin = L.layerGroup().addTo(map);
    layers.results = L.featureGroup().addTo(map);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
    map.on("zoom", applyLevel).on("zoomend", onZoomEnd);
    map.fitBounds(HOME_BOUNDS, { padding, maxZoom: HOME_MAX_ZOOM, animate: false });
    const refresh = el("button","reload-base","刷新底图");
    refresh.type = "button";
    refresh.addEventListener("click", () => retryBasemap());
    basemapCaption.replaceChildren("高德地图（现代地名）",refresh);
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution('<a href="https://www.amap.com/" target="_blank" rel="noopener">高德地图</a> · <a href="https://map.amap.com/doc/serviceitem.html" target="_blank" rel="noopener">服务条款</a> · <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    retryBasemap = AtlasBase.attach(map, document.getElementById("geoBase"), state => {
      problems.tiles = state;
      refreshStatus();
    });
    if (window.ResizeObserver) {
      new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
        scheduleDeclutter();
      }).observe(viewport);
    }
  }

  function applyLevel() {
    if (!map) return;
    const zoom = map.getZoom();
    const level = LEVELS.reduce((current, item) => (zoom >= item.min ? item : current), LEVELS[0]);
    const wasLocal = shell.classList.contains("dialect-local");
    const local = isModernEra() && zoom >= DIALECT_LOCAL_ZOOM;
    shell.dataset.level = level.id;
    shell.classList.toggle("hide-historical-sites", zoom >= 12);
    shell.classList.toggle("show-notes", zoom >= NOTE_MIN_ZOOM);
    shell.classList.toggle("dialect-local", local);
    zoomState.textContent = `${level.label} · 缩放 ${zoom.toFixed(1)}`;
    if (searchView) {
      precisionText.textContent = !searchView.total ? "没有符合条件的词条"
        : !searchView.groups.size ? "位置待考，见检索列表"
        : zoom >= 9 && searchView.regions ? "文献区域在 9 级以下显示，点「全部」复位"
        : "圆点为调查地，虚线为文献区域 · 同地多条合为一处";
    } else if (local) {
      dialectScale = "county";
      ensureCountyLayer();
      precisionText.textContent = "县级归属 · 灰色为多大区，空心虚线为地级汇总 · 交界调查见图例";
    } else if (isModernEra()) {
      dialectScale = "range";
      precisionText.textContent = "全国示意 · 10 个方言大区与词表资料点 · 7 级起显示县级归属";
    } else {
      precisionText.textContent = zoom >= 12 ? "已超出历史资料尺度，可点图例查看"
        : zoom >= 9 ? "城址示意 · 区域与线带在 9 级以下显示"
          : "历史示意 · 色块为文献区域，箭头表示方向";
    }
    setCountyVisible(local && Boolean(countyLayer));
    if (local !== wasLocal) notifyDialect();
  }

  function onZoomEnd() {
    applyLevel();
    if (historyPopup && map.hasLayer(historyPopup)) {
      const site = historyPopup.getContent().dataset.geometry === "site";
      if (map.getZoom() >= (site ? 12 : 9)) historyPopup.remove();
    }
    updatePointStyles();
    scheduleDeclutter();
    notifyDialect();
  }

  /* ---------- 近现代：范围、县级归属与核对状态 ---------- */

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
      colors: new Map(atlas.meta.legend.map(item => [item.id, item.color]))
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
        id: node.id,
        name: node.name,
        level: node.level,
        levelLabel: node.levelLabel,
        rangeOwnerId: node.rangeOwnerId || ""
      },
      selectedUnit: unit && {
        id: unit.id,
        name: unit.name,
        precision: unit.precision,
        multiGroup: Boolean(unit.multiGroup),
        groupIds: unit.groupIds.slice(),
        recordCount: unit.records.length
      },
      countyStatus: countyLayer ? "ready" : countyLoadError ? "error" : countyLoadPromise ? "loading" : "idle",
      countyError: countyLoadError,
      countyFeatures: countyLayer ? countyLayer.getLayers().length : 0,
      hasCountyGeometry: Boolean(countyLayer)
    };
  }

  function notifyDialect() {
    if (!dialectSubscribers.size) return;
    const state = dialectState();
    dialectSubscribers.forEach(callback => {
      try {
        callback(state);
      } catch (error) {
        console.error("[atlas] 分区核对面板更新失败", error);
      }
    });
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
      const layer = L.geoJSON(feature, {
        pane: "regionsPane",
        className: "region-shape dialect-range",
        interactive: true,
        style: {
          color: properties.color,
          fillColor: properties.color,
          weight: 1.6,
          fillOpacity: 0.24
        }
      });
      layer.on("click", () => selectDialectNode(`g:${properties.id}`, { fit: false }));
      layer.on("add", updateDialectRangeStyles);
      layer.addTo(layers.regions);
      dialectRangeLayers.set(properties.id, layer);
      // 标签锚在资料给出的标注点，而不是 GeoJSON 外接框中心；不显示任何点符号。
      const anchor = L.marker([properties.labelLat, properties.labelLon], {
        pane: "labelsPane",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: "range-label-anchor", html: "", iconSize: [0, 0] })
      });
      anchor.bindTooltip(properties.name, {
        permanent: true,
        direction: "center",
        className: "region-label dialect-range-label",
        pane: "labelsPane"
      });
      anchor.addTo(layers.regions);
      regionLabels.push({
        layer: anchor,
        latlng: L.latLng(properties.labelLat, properties.labelLon),
        base: [0, 0]
      });
    });
    updateDialectRangeStyles();
  }

  function renderDialectLegend() {
    legend.replaceChildren();
    atlas.meta.legend.filter(item => item.hasRange).forEach(item => {
      const entry = el("span", "legend-item");
      const swatch = el("i", "legend-swatch");
      swatch.style.background = item.color;
      entry.append(swatch, document.createTextNode(item.name));
      legend.append(entry);
    });
    const countyOnly = atlas.meta.legend.filter(item => !item.hasRange).map(item => item.name);
    if (countyOnly.length) {
      legend.append(el("p", "legend-note", `另有 ${countyOnly.length} 个方言群只有县级记录：${countyOnly.join("、")}。`));
    }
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
          padding: [30, 30],
          maxZoom: Math.max(5, HOME_MAX_ZOOM - 1),
          animate: false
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
    notifyDialect();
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
    notifyDialect();
    return true;
  }

  function setDialectScale(scale, options = {}) {
    if (!["range", "county"].includes(scale)) return false;
    dialectScale = scale;
    if (scale === "range") {
      const node = currentDialectNode();
      if (node && node.rangeOwnerId) {
        fitDialectNode(node, "range");
      } else if (map && !options.keepView) {
        map.fitBounds(HOME_BOUNDS, { padding: viewport.clientWidth < 520 ? [8, 8] : [28, 28], maxZoom: HOME_MAX_ZOOM, animate: false });
      }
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
    notifyDialect();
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
        const renderer = L.canvas({ pane: "countiesPane", padding: 0.35 });
        countyLayer = L.geoJSON(payload, {
          pane: "countiesPane",
          renderer,
          className: "county-shape",
          style: countyStyle,
          onEachFeature(feature, layer) {
            const unit = dialectIndex.units.get(feature.properties.unitId);
            if (!unit) return;
            layer.bindTooltip(
              `${unit.name} · ${unit.groupNames.join("、")}${unit.precision === "地级" ? "（地级汇总）" : ""}`,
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
        setCountyVisible(isModernEra() && map.getZoom() >= DIALECT_LOCAL_ZOOM);
      })
      .catch(error => {
        countyLoadError = String(error && error.message ? error.message : error);
        setCountyVisible(false);
      })
      .finally(() => {
        countyLoadPromise = null;
        updateCountyStyles();
        notifyDialect();
      });
    notifyDialect();
  }

  function retryCountyLayer() {
    if (countyLayer) return true;
    countyLoadError = "";
    ensureCountyLayer(true);
    return true;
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
    if (!map || (!searchView && shell.dataset.level !== "nation")) return;
    const placed = [];
    if (searchView) {
      // 标签可以省略，邻近调查点的点心要留给读者点选。
      for (const layer of searchView.layers.values()) {
        if (!layer.getLatLng) continue;
        const {x, y} = map.latLngToContainerPoint(layer.getLatLng());
        placed.push({left: x - 10, top: y - 10, right: x + 10, bottom: y + 10});
      }
    }
    regionLabels.concat(contextLabels).forEach(item => {
      const tooltip = item.layer.getTooltip();
      const node = tooltip && tooltip._container;
      if (!node || !node.offsetWidth) return;
      const anchor = map.latLngToContainerPoint(item.latlng);
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const step = height + 4;
      const candidates = [[0, 0], [0, -step], [0, step], [0, -2 * step], [0, 2 * step], [-(width / 2 + 12), 0], [width / 2 + 12, 0]];
      let chosen = searchView ? null : candidates[0];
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

  /* ---------- 历史地理：按期重建，区域和名录不生成资料点 ---------- */

  const HISTORY_KIND = { region: "文献区域", site: "城址", contact: "接触带", migration: "迁徙方向", unlocated: "待考" };
  const HISTORY_COLORS = ["#397c77", "#b55b32", "#92618d"];
  const historyList = document.getElementById("historyList");
  let historyPopup = null;

  function historyContent(record, word) {
    const era = data.eras[currentEra];
    const card = el("article", "point-popup history-card");
    card.dataset.kind = "historical";
    card.dataset.history = record.id;
    card.dataset.geometry = record.kind;
    card.append(el("p", "popup-kind", [word?.era || era.name, record.date, HISTORY_KIND[record.kind]].join(" · ")));
    card.append(el("h4", "", record.name));
    if (word) card.append(el("strong", "", [word.concept, word.form].filter(Boolean).join(" · ")));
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
      historyList.scrollIntoView({ block: "nearest" });
      return;
    }
    const site = record.kind === "site";
    const inset = topInset();
    if (!location) {
      // 仅显式选择资料时定位。切换时期绝不调整视野。
      if (site) map.setView(record.coordinates, 9, { animate: false });
      else map.fitBounds(record.coordinates, {
        paddingTopLeft: [28, inset], paddingBottomRight: [28, 44], maxZoom: 8, animate: false
      });
      location = site ? record.coordinates : L.latLngBounds(record.coordinates).getCenter();
      viewport.scrollIntoView({ block: "center", behavior: "instant" });
    }
    const width = Math.min(306, viewport.clientWidth - 72);
    historyPopup = L.popup({
      minWidth: width, maxWidth: width, maxHeight: Math.max(115, viewport.clientHeight - inset - 104),
      autoPanPaddingTopLeft: [12, inset], autoPanPaddingBottomRight: [12, 42], offset: [0, -6]
    }).setLatLng(location).setContent(content).openOn(map);
  }

  function drawHistory(record, color) {
    const { kind, name, coordinates } = record;
    if (!map || !coordinates) return;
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
    layer.addTo(region ? layers.regions : layers.context);
    const node = layer.getElement();
    node.dataset.history = record.id;
    node.setAttribute("aria-label", [name, HISTORY_KIND[kind], record.date].join("，"));
    const latlng = site ? layer.getLatLng() : layer.getCenter();
    (site || region ? regionLabels : contextLabels).push({ layer, latlng, base });
    if (!move) return;
    const [start, end] = coordinates.map(point => map.project(point));
    const head = el("i");
    head.style.transform = "rotate(" + Math.atan2(end.y - start.y, end.x - start.x) + "rad)";
    L.marker(coordinates[1], {
      pane: "contextPane", interactive: false, keyboard: false,
      icon: L.divIcon({ className: "migration-arrow", html: head, iconSize: [0, 0] })
    }).addTo(layers.context);
  }

  function renderEra(era) {
    historyList.replaceChildren();
    legend.replaceChildren();
    legendPoints.replaceChildren();
    if (map) {
      layers.regions.clearLayers();
      layers.context.clearLayers();
      regionLabels = [];
      contextLabels = [];
      dialectRangeLayers.clear();
      if (isModernEra()) layers.points.addTo(map);
      else layers.points.remove();
    }
    if (isModernEra()) {
      if (atlas) {
        if (map) renderDialectRanges();
        renderDialectLegend();
      }
      renderPointLegend();
      return;
    }
    legend.append(el("p", "history-guide", "点选图例或地图，核对年代、释地与出处。"));
    let index = 0;
    era.records.forEach(record => {
      const region = record.kind === "region";
      const color = region ? HISTORY_COLORS[index++ % HISTORY_COLORS.length] : "";
      const button = el("button", "history-key history-" + record.kind);
      button.type = "button";
      button.dataset.history = record.id;
      const symbol = el("i", "legend-swatch");
      if (color) symbol.style.background = color;
      button.append(symbol, document.createTextNode(HISTORY_KIND[record.kind] + " · " + record.name));
      button.addEventListener("click", () => inspectHistory(record));
      (region ? legend : legendPoints).append(button);
      drawHistory(record, color);
    });
  }

  function renderPointLegend() {
    if (!isModernEra()) return;
    const item = el("span", "legend-item");
    item.append(el("i", "legend-swatch point-survey"), document.createTextNode("现代调查点 " + points.length + " 个（词表）"));
    legendPoints.replaceChildren(item);
  }

  function focusHistory(id, word) {
    const index = data.eras.findIndex(era => era.records?.some(record => record.id === id));
    if (index < 0) return false;
    if (currentEra !== index) setEra(index);
    inspectHistory(data.eras[index].records.find(record => record.id === id), null, word);
    return true;
  }


  function buildTimeline() {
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
    updatePointStyles();
    applyLevel();
    if (isModernEra() && map && map.getZoom() >= DIALECT_LOCAL_ZOOM) ensureCountyLayer();
    setCountyVisible(isModernEra() && Boolean(countyLayer) && map && map.getZoom() >= DIALECT_LOCAL_ZOOM);
    scheduleDeclutter();
    notifyDialect();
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
        group: place.group || "",
        region: place.region || "",
        lon: longitude,
        lat: latitude,
        eras: new Set(),
        items: [],
        sources: new Map(),
        precision: place.precision,
        groupUpstream: place.groupUpstream,
        total: 0,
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
      if (record.written === false) point.unwritten += 1;
      point.items.push(item);
    });
    list.forEach(point => {
      point.conceptCount = new Set(point.items.map(item => item.concept)).size;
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

  async function loadLexicon() {
    try {
      const payload = await LexiconSearch.load();
      if (!map) return;
      points = buildPoints(payload);
      layers.points.clearLayers();
      points.forEach(point => {
        point.marker = createMarker(point);
        layers.points.addLayer(point.marker);
      });
      renderPointLegend();
      updatePointStyles();
      problems.data = false;
    } catch (error) {
      problems.data = true;
    }
    refreshStatus();
  }

  // 左上角的尺度标签和检索入口不应被气泡压住：打开前把安全边距设到这些控件的下沿。
  function topInset() {
    if (!viewport) return 26;
    const top = viewport.getBoundingClientRect().top;
    const bottom = [".zoom-state", ".map-search-shortcut"]
      .map(selector => document.querySelector(selector))
      .filter(node => node?.getClientRects().length)
      .reduce((max, node) => Math.max(max, node.getBoundingClientRect().bottom - top), 0);
    return Math.max(26, Math.round(bottom + 12));
  }

  function openPopup(point) {
    const popup = point.marker.getPopup();
    if (popup) popup.options.autoPanPaddingTopLeft = L.point(26, topInset());
    point.marker.openPopup();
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
    });
    marker.on("add", () => {
      const node = marker.getElement();
      if (!node) return;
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

  function updatePointStyles() {
    if (!map) return;
    const zoom = map.getZoom();
    if (!isModernEra()) return;
    const base = zoom < 6 ? 5 : zoom < 10 ? 6 : 8;
    points.forEach(point => {
      point.marker.setRadius(base + 1.5);
      point.marker.getElement()?.setAttribute("aria-label", `${point.name}，现代调查点，近现代`);
    });
  }

  function popupContent(point) {
    const root = el("div", "point-popup");
    root.dataset.kind = point.kind;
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
    row("方言", point.groupUpstream === "Pinghua" ? "平话（整理版 Pinghua）" :
      [...new Set([point.group, point.region])].filter(Boolean).join(" · ") || "—");
    point.sources.forEach(source => {
      const period = source.surveyPeriod === "未注明" ? "，调查年代未注明"
        : source.surveyPeriod ? `，${source.surveyPeriod}调查` : "";
      const published = source.publishedYear ? `，${source.publishedYear}年出版` : "";
      row("来源", source.name + period + published, sourceLink(source.url));
    });
    row("坐标", [formatCoord(point.lat, point.lon), "WGS84", point.precision].filter(Boolean).join("，"));
    root.append(meta);

    const list = el("ul", "popup-records");
    const shown = new Set();
    const addItem = (item, className) => {
      const entry = el("li", className);
      entry.append(el("b", "", item.concept), el("span", "", item.form || "有音无字"));
      if (item.ipa) entry.append(el("i", "", item.ipa));
      entry.dataset.recordId = item.id;
      if (className && item.originalId) {
        const origin = point.sources.get(item.sourceId);
        entry.append(el("small", "", [origin?.short, item.originalId].filter(Boolean).join(" · ")));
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
      root.append(el("p", "popup-more", `共 ${point.total} 条记录，覆盖 ${point.conceptCount} 个概念${unwritten}。`));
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
    const name = region ? first.era + " · " + region.name : first.placeName;
    const forms = [...new Set(records.map(resultForm))];
    const sample = forms.slice(0, 2).join("、") + (forms.length > 2 ? "…" : "");
    const title = `${name} · ${sample}（${records.length} 条）`;
    const button = el("button", "history-key result-key", title);
    button.type = "button";
    button.dataset.resultKey = key;
    button.addEventListener("click", () => inspectResult(group, first, true));
    legend.append(button);
    const coords = region ? region.coordinates : [first.latitude, first.longitude];
    const layer = region ? L.polygon(coords, {
      pane: "regionsPane", className: "result-region region-shape", color: "#885125",
      fillColor: "#e5a453", bubblingMouseEvents: false
    }) : L.circleMarker(coords, {
      pane: "pointsPane", className: "result-point", radius: 8, bubblingMouseEvents: false
    });
    searchView.layers.set(key, layer);
    const base = [0, region ? 0 : -21];
    const label = el("span", "", `${name} · ${forms[0]}${forms.length > 1 ? "等" : ""}`);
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
  }

  function clearResultSelection() {
    map.closePopup();
    clearFocus();
    historyList.replaceChildren();
    shell.querySelectorAll("[data-result-key].is-selected").forEach(node => node.classList.remove("is-selected"));
    legend.querySelectorAll(".is-selected").forEach(node => node.classList.remove("is-selected"));
  }

  function fitResults(scroll = false) {
    if (!searchView) return;
    clearResultSelection();
    const bounds = layers.results.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, {
        paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, 78], maxZoom: 8, animate: false
      });
    }
    if (scroll) shell.scrollIntoView({block: "center", behavior: "instant"});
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
    document.getElementById("resetMap").textContent = distribution ? "全部" : "复位";
    map.invalidateSize({animate: false, pan: false});
    if (!distribution) {
      searchView = null;
      layers.regions.addTo(map);
      layers.context.addTo(map);
      map.setView(originalView.center, originalView.zoom, {animate: false});
      setEra(currentEra);
      originalView = null;
      return;
    }
    if (!searchView) {
      layers.regions.remove();
      layers.context.remove();
      layers.points.remove();
    }
    searchView = {...distribution, era, select, layers: new Map()};
    document.getElementById("eraYears").textContent = "词语检索 · " + (era || "全部时代");
    document.getElementById("eraTitle").textContent = document.getElementById("resultQuery").textContent;
    document.getElementById("eraSummary").textContent = resultOverview();
    document.getElementById("allResultEras").setAttribute("aria-pressed", String(!era));
    timeline.querySelectorAll("button").forEach((button, i) => {
      const active = data.eras[i].name === era;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    legend.replaceChildren();
    legendPoints.replaceChildren();
    for (const group of searchView.groups.values()) addResult(group);
    for (const record of searchView.unmapped) {
      if (!record.unlocated) continue;
      const button = el("button", "history-key", `待考 · ${record.placeNameUpstream} · ${resultForm(record)}`);
      button.type = "button";
      button.onclick = () => {
        select(record);
        focusRecord(record);
      };
      legendPoints.append(button);
    }
    fitResults();
    applyLevel();
    scheduleDeclutter();
    notifyDialect();
  }

  function surveyResultContent(record) {
    const root = el("div", "point-popup");
    root.dataset.kind = "survey";
    root.append(el("p", "popup-kind", [record.era, record.region || record.group, record.precision].join(" · ")));
    root.append(el("h4", "", record.placeName));
    const list = el("ul", "popup-records");
    const entry = el("li", "is-focus");
    entry.dataset.recordId = record.id;
    entry.append(el("b", "", record.concept), el("span", "", record.form || "有音无字"));
    if (record.ipa) entry.append(el("i", "", record.ipa));
    list.append(entry);
    const period = record.surveyPeriod === "未注明" ? "调查年代未注明" : record.surveyPeriod + "调查";
    const locator = record.sourceLine ? "原表第 " + record.sourceLine + " 行" : record.page ? "第 " + record.page + " 页" : "页码未载";
    const citation = el("p", "result-source", `${record.sourceName} · ${locator} · ${period} · ${record.publishedYear} 年出版 `);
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
    layer.getElement().classList.add("is-selected");
    layer.bringToFront();
    for (const button of legend.children) {
      if (button.dataset.resultKey === key) button.classList.add("is-selected");
    }
    const inset = topInset();
    if (locate) {
      if (region) map.fitBounds(layer.getBounds(), {
        paddingTopLeft: [28, inset], paddingBottomRight: [28, 56], maxZoom: 8, animate: false
      });
      else map.setView(layer.getLatLng(), Math.max(map.getZoom(), FOCUS_ZOOM), {animate: false});
      shell.scrollIntoView({block: "center", behavior: "instant"});
    }
    if (!region) {
      focusedItem = itemFrom(record);
      renderPin({name: record.placeName, lat: record.latitude, lon: record.longitude});
    }
    const label = layer.getTooltip()?.getElement();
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
        selector.add(new Option(`${resultForm(row)} · ${row.concept} · ${source}`, row.id, false, row === record));
      }
      selector.onchange = () => inspectResult(group, records[selector.selectedIndex], false, anchor);
      card.prepend(selector);
    }
    const width = Math.min(306, viewport.clientWidth - 72);
    const popup = L.popup({
      minWidth: width, maxWidth: width, maxHeight: Math.max(115, viewport.clientHeight - inset - 150),
      autoPanPaddingTopLeft: [12, inset], autoPanPaddingBottomRight: [12, 84], offset: [0, -9]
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

  function init() {
    ensureDialectIndex();
    buildTimeline();
    initMap();
    setEra(currentEra);
    applyLevel();
    scheduleDeclutterAfterFonts();
    updatePointStyles();
    refreshStatus();
    loadLexicon();
    document.getElementById("zoomIn").addEventListener("click", () => map && map.zoomIn());
    document.getElementById("zoomOut").addEventListener("click", () => map && map.zoomOut());
    document.getElementById("resetMap").addEventListener("click", () => {
      if (!map) return;
      if (searchView) return fitResults();
      dialectScale = "range";
      map.fitBounds(HOME_BOUNDS, { padding: viewport.clientWidth < 520 ? [8, 8] : [28, 28], maxZoom: HOME_MAX_ZOOM });
      applyLevel();
      notifyDialect();
    });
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

  window.atlasMap = {
    get map() { return map; },
    get basemap() { return "amap"; },
    get level() { return shell.dataset.level || ""; },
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
    showResults,
    fitResults,
    dialect: {
      get state() { return dialectState(); },
      get atlas() { return atlas; },
      subscribe(callback) {
        if (typeof callback !== "function") return () => {};
        dialectSubscribers.add(callback);
        callback(dialectState());
        return () => dialectSubscribers.delete(callback);
      },
      selectNode: selectDialectNode,
      selectUnit: selectDialectUnit,
      setScale: setDialectScale,
      retryCounty: retryCountyLayer,
      clear() {
        selectedDialectNodeId = "";
        selectedDialectUnitId = "";
        updateDialectRangeStyles();
        updateCountyStyles();
        notifyDialect();
        return true;
      }
    }
  };

  init();
})();
