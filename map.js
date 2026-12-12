/*
 * 动态地图：Leaflet 引擎、瓦片底图、方言区域、接触带与迁徙线、资料点。
 *
 * 坐标系：资料点是 WGS84 经纬度（EPSG:4326），底图瓦片和地图引擎使用 Web 墨卡托（EPSG:3857），
 * 两者一致，不做偏移校正。底图显示的是现代地名，历史资料点在气泡里单独标注。
 * 词语检索在 app.js；这里只读取同一份 data/lexicon-records.json 来生成资料点。
 */
(() => {
  "use strict";

  const data = window.ATLAS_DATA;
  const shell = document.getElementById("mapShell");
  const viewport = document.getElementById("mapViewport");
  const zoomState = document.getElementById("zoomState");
  const precisionText = document.getElementById("precisionText");
  const basemapCaption = document.getElementById("basemapCaption");
  const basemapSwitcher = document.getElementById("basemapSwitcher");
  const basemapStatus = document.getElementById("basemapStatus");
  const timeline = document.getElementById("timeline");
  const legend = document.getElementById("legend");
  const legendPoints = document.getElementById("legendPoints");

  const HOME_BOUNDS = [[17.5, 72], [54, 136]];
  const HOME_MAX_ZOOM = 6;
  const NOTE_MIN_ZOOM = 5;
  const FOCUS_ZOOM = 13;
  const TILE_TIMEOUT = 12000;
  const LEVELS = [
    { id: "nation", min: 0, label: "全国", detail: "当前显示方言区域、接触带、迁徙方向和资料点" },
    { id: "city", min: 9, label: "城区", detail: "当前显示资料点名称，底图为城区道路与水系" },
    { id: "street", min: 14, label: "街巷", detail: "当前显示街道名、地标和资料点坐标" }
  ];
  const BASEMAPS = {
    osm: {
      label: "标准",
      name: "OpenStreetMap 标准图层",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      options: { maxZoom: 19 },
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    },
    topo: {
      label: "地形",
      name: "OpenTopoMap 地形图层",
      url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
      options: { subdomains: "abc", maxNativeZoom: 17, maxZoom: 19 },
      attribution: 'Kartendaten: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap-Mitwirkende</a>, SRTM | Kartendarstellung: © <a href="https://opentopomap.org/">OpenTopoMap</a> (CC-BY-SA)'
    }
  };
  const GROUP_ZH = { Mandarin: "官话", Wu: "吴语", Yue: "粤语", Min: "闽语", Hakka: "客家话", Xiang: "湘语", Gan: "赣语" };
  const atlas = window.DIALECT_ATLAS || null;
  const MODERN_ERA = "近现代";
  const DIALECT_LOCAL_ZOOM = 7;
  const COUNTY_GEOJSON_URL = "data/county-geometry.json";

  let map = null;
  let tileLayer = null;
  let basemapKey = "osm";
  let currentEra = data.eras.length - 1;
  let points = [];
  let focusedPoint = null;
  let focusedItem = null;
  let regionLabels = [];
  let contextLabels = [];
  let declutterFrame = 0;
  let declutterTimer = 0;
  let tileWatchdog = 0;
  let tileState = { loaded: 0, errors: 0, pending: false };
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
    const provider = BASEMAPS[basemapKey];
    const copy = {
      engine: ["地图引擎没有载入", "vendor/leaflet/leaflet.js 读取失败，地图无法显示。请检查文件是否完整。"],
      offline: ["当前处于离线状态", "网络恢复后会自动重试底图；现在仍可查看调查点和历史资料。"],
      error: ["底图加载失败", `${provider.name}的瓦片没有载入，可能是网络中断或服务暂时不可用。调查点和历史资料仍可查看。`],
      timeout: ["底图加载超时", `${provider.name}在 ${TILE_TIMEOUT / 1000} 秒内没有返回瓦片。调查点和历史资料仍可查看。`],
      data: ["资料点没有载入", "data/lexicon-records.json 读取失败，词表资料点暂时不可用。"]
    }[state];
    basemapStatus.append(el("strong", "", copy[0]), el("span", "", copy[1]));
    if (state === "engine" || state === "data") return;
    const retry = el("button", "", "重试");
    retry.type = "button";
    retry.addEventListener("click", retryBasemap);
    basemapStatus.append(retry);
    const otherKey = Object.keys(BASEMAPS).find(key => key !== basemapKey);
    if (state !== "offline" && otherKey) {
      const switchButton = el("button", "", `换用「${BASEMAPS[otherKey].label}」底图`);
      switchButton.type = "button";
      switchButton.addEventListener("click", () => setBasemap(otherKey));
      basemapStatus.append(switchButton);
    }
  }

  function resetTileState() {
    tileState = { loaded: 0, errors: 0, pending: false };
    window.clearTimeout(tileWatchdog);
  }

  function retryBasemap() {
    problems.tiles = "";
    resetTileState();
    refreshStatus();
    if (tileLayer) tileLayer.redraw();
  }

  // 每一轮加载单独计数：之前载入成功的瓦片不应掩盖这一轮的失败。
  // loading 到 load 之间算一轮，引擎在这个区间之外不会发出瓦片事件。
  function onTilesLoading() {
    window.clearTimeout(tileWatchdog);
    tileState = { loaded: 0, errors: 0, pending: true };
    tileWatchdog = window.setTimeout(() => {
      if (!tileState.pending) return;
      problems.tiles = "timeout";
      refreshStatus();
    }, TILE_TIMEOUT);
  }

  function onTilesLoaded() {
    tileState.pending = false;
    window.clearTimeout(tileWatchdog);
    if (problems.tiles === "timeout") {
      problems.tiles = "";
      refreshStatus();
    }
  }

  function onTileLoad() {
    tileState.loaded += 1;
    if (problems.tiles && tileState.loaded > tileState.errors) {
      problems.tiles = "";
      refreshStatus();
    }
  }

  function onTileError() {
    tileState.errors += 1;
    if (tileState.errors >= 4 && tileState.errors > tileState.loaded) {
      problems.tiles = "error";
      refreshStatus();
    }
  }

  function buildBasemapSwitcher() {
    Object.entries(BASEMAPS).forEach(([key, provider]) => {
      const button = el("button", "", provider.label);
      button.type = "button";
      button.dataset.basemap = key;
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(key === basemapKey));
      button.addEventListener("click", () => setBasemap(key));
      basemapSwitcher.append(button);
    });
  }

  function setBasemap(key) {
    if (!map || !BASEMAPS[key]) return;
    basemapKey = key;
    if (tileLayer) map.removeLayer(tileLayer);
    problems.tiles = "";
    resetTileState();
    const provider = BASEMAPS[key];
    tileLayer = L.tileLayer(provider.url, Object.assign({ attribution: provider.attribution }, provider.options));
    tileLayer.on("loading", onTilesLoading).on("load", onTilesLoaded).on("tileload", onTileLoad).on("tileerror", onTileError);
    tileLayer.addTo(map);
    basemapCaption.textContent = `底图：${provider.name}（现代地名）`;
    basemapSwitcher.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-checked", String(button.dataset.basemap === key));
    });
    refreshStatus();
  }

  /* ---------- 地图与三个尺度 ---------- */

  function initMap() {
    if (!window.L) {
      problems.engine = true;
      return;
    }
    const padding = viewport.clientWidth < 520 ? [8, 8] : [28, 28];
    map = L.map("atlasMap", {
      zoomControl: false,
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
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
    map.on("zoom", applyLevel).on("zoomend", onZoomEnd);
    setBasemap(basemapKey);
    map.fitBounds(HOME_BOUNDS, { padding, maxZoom: HOME_MAX_ZOOM, animate: false });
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
    shell.classList.toggle("show-notes", zoom >= NOTE_MIN_ZOOM);
    shell.classList.toggle("dialect-local", local);
    zoomState.textContent = `${level.label} · 缩放 ${zoom.toFixed(1)}`;
    if (local) {
      dialectScale = "county";
      ensureCountyLayer();
      precisionText.textContent = "县级归属 · 灰色为多大区，空心虚线为地级汇总 · 交界调查见图例";
    } else if (isModernEra()) {
      dialectScale = "range";
      precisionText.textContent = "全国示意 · 10 个方言大区与词表资料点 · 7 级起显示县级归属";
    } else {
      precisionText.textContent = level.detail;
    }
    setCountyVisible(local && Boolean(countyLayer));
    if (local !== wasLocal) notifyDialect();
  }

  function onZoomEnd() {
    applyLevel();
    if (map.getZoom() < LEVELS[1].min) renderContextLayers();
    updatePointStyles();
    scheduleDeclutter();
    notifyDialect();
  }

  /* ---------- 近现代：范围、县级归属与核对状态 ---------- */

  function isModernEra() {
    return Boolean(data.eras[currentEra] && data.eras[currentEra].name === MODERN_ERA);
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
      era: data.eras[currentEra] ? data.eras[currentEra].name : "",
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
    if (!map || shell.dataset.level !== "nation") return;
    const placed = [];
    regionLabels.concat(contextLabels).forEach(item => {
      const tooltip = item.layer.getTooltip();
      const node = tooltip && tooltip._container;
      if (!node || !node.offsetWidth) return;
      const anchor = map.latLngToContainerPoint(item.latlng);
      const width = node.offsetWidth;
      const height = node.offsetHeight;
      const step = height + 4;
      const candidates = [[0, 0], [0, -step], [0, step], [0, -2 * step], [0, 2 * step], [-(width / 2 + 12), 0], [width / 2 + 12, 0]];
      let chosen = candidates[0];
      for (const candidate of candidates) {
        const left = anchor.x + item.base[0] + candidate[0] - width / 2;
        const top = anchor.y + item.base[1] + candidate[1] - height / 2;
        const clash = placed.some(other => left < other.right && left + width > other.left && top < other.bottom && top + height > other.top);
        if (!clash) {
          chosen = candidate;
          break;
        }
      }
      const left = anchor.x + item.base[0] + chosen[0] - width / 2;
      const top = anchor.y + item.base[1] + chosen[1] - height / 2;
      tooltip.options.offset = [item.base[0] + chosen[0], item.base[1] + chosen[1]];
      tooltip.update();
      placed.push({ left, top, right: left + width, bottom: top + height });
    });
  }

  /* ---------- 方言区域、接触带与迁徙线 ---------- */

  function renderRegions(era) {
    if (!map) return;
    if (era.name === MODERN_ERA && atlas) {
      renderDialectRanges();
      return;
    }
    layers.regions.clearLayers();
    regionLabels = [];
    dialectRangeLayers = new Map();
    const shapes = era.regions.map(([name, lon, lat, rx, ry, color]) => {
      // 半径按经度方向的度数给定；纬度方向乘以 cos(lat)，屏幕上的比例才与数据一致。
      const ryDegrees = ry * Math.cos((lat * Math.PI) / 180);
      const ring = [];
      for (let step = 0; step < 64; step += 1) {
        const angle = (step / 64) * Math.PI * 2;
        ring.push([lat + Math.sin(angle) * ryDegrees, lon + Math.cos(angle) * rx]);
      }
      const shape = L.polygon(ring, {
        pane: "regionsPane",
        className: "region-shape",
        color,
        fillColor: color,
        weight: 2,
        interactive: false
      });
      shape.bindTooltip(name, { permanent: true, direction: "center", className: "region-label", pane: "labelsPane" });
      return { shape, area: rx * ry, latlng: L.latLng(lat, lon) };
    });
    shapes.sort((a, b) => b.area - a.area).forEach(item => {
      layers.regions.addLayer(item.shape);
      regionLabels.push({ layer: item.shape, latlng: item.latlng, base: [0, 0] });
    });
  }

  function renderContextLayers() {
    if (!map) return;
    layers.context.clearLayers();
    contextLabels = [];
    const zoom = map.getZoom();
    const world = L.CRS.EPSG3857;
    const toLatLng = point => world.pointToLatLng(point, zoom);
    const curve = (lon1, lat1, lon2, lat2, liftPx, name, className, arrow) => {
      const start = world.latLngToPoint(L.latLng(lat1, lon1), zoom);
      const end = world.latLngToPoint(L.latLng(lat2, lon2), zoom);
      const control = L.point((start.x + end.x) / 2, Math.min(start.y, end.y) - liftPx / Math.pow(2, zoom));
      const samples = [];
      for (let step = 0; step <= 24; step += 1) {
        const t = step / 24;
        const u = 1 - t;
        samples.push(L.point(
          u * u * start.x + 2 * u * t * control.x + t * t * end.x,
          u * u * start.y + 2 * u * t * control.y + t * t * end.y
        ));
      }
      const line = L.polyline(samples.map(toLatLng), { pane: "contextPane", className, interactive: false });
      line.bindTooltip(name, { permanent: true, direction: "center", className: "map-note", pane: "labelsPane", offset: [0, -8] });
      layers.context.addLayer(line);
      contextLabels.push({ layer: line, latlng: toLatLng(samples[12]), base: [0, -8] });
      if (!arrow) return;
      const before = samples[samples.length - 2];
      const angle = Math.atan2(end.y - before.y, end.x - before.x);
      const head = L.marker(toLatLng(end), {
        pane: "contextPane",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: "migration-arrow", html: "<i></i>", iconSize: [0, 0] })
      });
      head.on("add", () => {
        const node = head.getElement();
        if (node && node.firstElementChild) node.firstElementChild.style.transform = `rotate(${angle}rad)`;
      });
      layers.context.addLayer(head);
    };
    // 近现代交界的几何与依据由 contact-study.js 管理，旧示意曲线只在历史层沿用。
    if (!isModernEra()) {
      data.transitions.forEach(([name, lon1, lat1, lon2, lat2]) => curve(lon1, lat1, lon2, lat2, 28, name, "transition-line", false));
    }
    data.migrations.forEach(([name, lon1, lat1, lon2, lat2]) => curve(lon1, lat1, lon2, lat2, 45, name, "migration-line", true));
  }

  function renderLegend(era) {
    if (era.name === MODERN_ERA && atlas) {
      renderDialectLegend();
      return;
    }
    legend.replaceChildren();
    era.regions.forEach(([name, , , , , color]) => {
      const item = el("span", "legend-item");
      const swatch = el("i", "legend-swatch");
      swatch.style.background = color;
      item.append(swatch, document.createTextNode(name));
      legend.append(item);
    });
  }

  function renderPointLegend() {
    legendPoints.replaceChildren();
    const survey = points.filter(point => point.kind === "survey").length;
    const historical = points.length - survey;
    [["point-survey", `现代调查点 ${survey} 个（词表）`], ["point-historical", `历史资料点 ${historical} 个，位置示意`]].forEach(([className, text]) => {
      const item = el("span", "legend-item");
      item.append(el("i", `legend-swatch ${className}`), document.createTextNode(text));
      legendPoints.append(item);
    });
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
    currentEra = index;
    const era = data.eras[index];
    document.getElementById("eraYears").textContent = era.years;
    document.getElementById("eraTitle").textContent = era.name;
    document.getElementById("eraSummary").textContent = era.summary;
    renderRegions(era);
    renderContextLayers();
    renderLegend(era);
    timeline.querySelectorAll("button").forEach((button, i) => button.classList.toggle("active", i === index));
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
      const longitude = Number(place.longitude);
      const latitude = Number(place.latitude);
      if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return;
      const point = {
        id: place.id,
        name: place.name,
        kind: place.kind === "historical" ? "historical" : "survey",
        group: place.group || "",
        region: place.region || "",
        lon: longitude,
        lat: latitude,
        eras: new Set(),
        items: [],
        evidence: [],
        source: null,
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
      const point = byId.get(record.place);
      if (!point) return;
      const item = itemFrom(record);
      if (!point.source) {
        if (sources[record.source]) point.source = sources[record.source];
        else if (item.sourceName) point.source = { name: item.sourceName, detail: item.sourceDetail, url: item.sourceUrl };
      }
      if (record.era) point.eras.add(record.era);
      point.total += 1;
      if (record.written === false) point.unwritten += 1;
      point.items.push(item);
    });
    list.forEach(point => {
      point.conceptCount = new Set(point.items.map(item => item.concept)).size;
      point.samples = examples.map(name => point.items.find(item => item.concept === name)).filter(Boolean);
    });
    data.evidence.forEach(([era, place, lon, lat, detail, type]) => {
      const survey = type === "现代调查点";
      const match = survey
        ? list.find(point => point.name === place)
        : list.find(point => point.name === place && point.kind === "historical") || list.find(point => point.name === place);
      if (match) {
        if (survey) {
          const distance = haversineKm(match.lat, match.lon, lat, lon);
          if (distance > 5) console.warn(`[atlas] ${place}：现代调查点的坐标与《汉语方言词汇》整理版相差约 ${distance.toFixed(1)} km`);
        } else {
          match.evidence.push({ era, detail, type });
        }
        match.eras.add(era);
        return;
      }
      list.push({
        id: `evidence-${place}`,
        name: place,
        kind: "historical",
        group: "",
        region: "",
        lon,
        lat,
        eras: new Set([era]),
        items: [],
        evidence: [{ era, detail, type }],
        source: null,
        total: 0,
        conceptCount: 0,
        unwritten: 0,
        samples: [],
        marker: null
      });
    });
    return list;
  }

  async function loadLexicon() {
    try {
      const response = await fetch("data/lexicon-records.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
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

  // 左上角的尺度标签、检索入口和底图切换不应被气泡压住：打开前把安全边距设到这些控件的下沿。
  function topInset() {
    if (!viewport) return 26;
    const top = viewport.getBoundingClientRect().top;
    const bottom = [".zoom-state", ".map-search-shortcut", ".basemap-switcher"]
      .map(selector => document.querySelector(selector))
      .filter(Boolean)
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
      className: point.kind === "historical" ? "evidence-dot point-historical" : "evidence-dot"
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
    const eraName = data.eras[currentEra].name;
    const base = zoom < 6 ? 5 : zoom < 10 ? 6 : 8;
    points.forEach(point => {
      const active = point.eras.has(eraName);
      point.marker.setRadius(active ? base + 1.5 : base);
      point.marker.setStyle({ opacity: active ? 1 : 0.55, fillOpacity: active ? 1 : 0.55 });
      const node = point.marker.getElement();
      if (!node) return;
      node.classList.toggle("is-current", active);
      node.setAttribute("aria-label", `${point.name}，${point.kind === "survey" ? "现代调查点" : "历史资料点"}，${[...point.eras].join("、")}`);
    });
  }

  function popupContent(point) {
    const root = el("div", "point-popup");
    root.dataset.kind = point.kind;
    root.append(el("p", "popup-kind", point.kind === "survey" ? "现代调查点" : "历史资料 · 位置示意"));
    root.append(el("h4", "", point.name));
    const meta = el("dl", "popup-meta");
    const row = (label, text, link) => {
      const cell = el("dd");
      cell.append(document.createTextNode(text));
      if (link) cell.append(" ", link);
      meta.append(el("dt", "", label), cell);
    };
    const source = point.source;
    if (point.kind === "survey") {
      const period = source && source.surveyPeriod ? `（${source.surveyPeriod}调查）` : "";
      row("时期", `${[...point.eras].join("、") || "近现代"}${period}`);
      row("方言", point.group || "—");
      const published = source && source.publishedYear ? `，${source.publishedYear}年出版` : "";
      row("来源", source ? `${source.name}${published}` : "—", source ? sourceLink(source.url) : null);
      row("坐标", `${formatCoord(point.lat, point.lon)}，WGS84`);
    } else {
      row("时期", [...point.eras].join("、") || "—");
      row("区域", [point.region, point.group].filter(Boolean).join(" · ") || "—");
      const cell = el("dd");
      point.evidence.forEach(entry => {
        const line = el("p", "", `${entry.type}：${entry.detail}`);
        cell.append(line);
      });
      point.items.forEach(item => {
        const line = el("p", "", `${item.sourceName}${item.sourceDetail ? `：${item.sourceDetail}` : ""}`);
        const link = sourceLink(item.sourceUrl);
        if (link) line.append(" ", link);
        cell.append(line);
      });
      if (!cell.childElementCount) cell.textContent = "—";
      meta.append(el("dt", "", "来源"), cell);
      row("坐标", `${formatCoord(point.lat, point.lon)}，WGS84，示意`);
    }
    root.append(meta);

    const list = el("ul", "popup-records");
    const shown = new Set();
    const addItem = (item, className) => {
      const entry = el("li", className);
      entry.append(el("b", "", item.concept), el("span", "", item.form || "有音无字"));
      if (item.ipa) entry.append(el("i", "", item.ipa));
      list.append(entry);
      shown.add(item.id);
    };
    if (focusedPoint === point && focusedItem) addItem(focusedItem, "is-focus");
    (point.kind === "survey" ? point.samples : point.items).forEach(item => {
      if (!shown.has(item.id)) addItem(item, "");
    });
    if (list.childElementCount) root.append(list);
    if (point.kind === "survey" && point.total) {
      const unwritten = point.unwritten ? `，其中 ${point.unwritten} 条有音无字` : "";
      root.append(el("p", "popup-more", `共 ${point.total} 条记录，覆盖 ${point.conceptCount} 个概念${unwritten}。`));
    }

    const actions = el("div", "popup-actions");
    const button = el("button", "", `在词语检索中查看${point.name}`);
    button.type = "button";
    button.addEventListener("click", () => searchPlace(point));
    actions.append(button);
    root.append(actions);
    root.append(el("p", "popup-note", point.kind === "survey" ? "底图地名为现代名称。" : "底图地名为现代名称；此条为历史资料，位置仅示意。"));
    return root;
  }

  function searchPlace(point) {
    const input = document.getElementById("wordSearch");
    if (!input) return;
    input.value = point.name;
    document.getElementById("eraFilter").value = "";
    document.getElementById("dialectFilter").value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    document.getElementById("lexicon").scrollIntoView({ behavior: "smooth", block: "start" });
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
      direction: "top",
      offset: [0, -14],
      className: "search-pin-label",
      pane: "labelsPane"
    });
    layers.pin.addLayer(pin);
  }

  function focusRecord(record) {
    if (!map || !record) return false;
    const point = points.find(item => item.id === (record.placeId || record.place))
      || points.find(item => item.name === record.placeName);
    if (!point) return false;
    focusedPoint = point;
    focusedItem = itemFrom(record);
    const eraIndex = data.eras.findIndex(era => era.name === record.era);
    if (eraIndex >= 0 && eraIndex !== currentEra) setEra(eraIndex);
    renderPin(point);
    const target = [point.lat, point.lon];
    const zoom = Math.max(map.getZoom(), FOCUS_ZOOM);
    const open = () => openPopup(point);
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
    buildBasemapSwitcher();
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
      retryBasemap();
    });
  }

  window.atlasMap = {
    get map() { return map; },
    get basemap() { return basemapKey; },
    get level() { return shell.dataset.level || ""; },
    get points() {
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
    setBasemap,
    focusRecord,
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
