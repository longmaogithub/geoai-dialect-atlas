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
      zoomHint: "1 倍看全国",
      zoomInvalid: "请输入 1 到 100000 之间的数字",
      zoomInLabel: "放大地图", zoomOutLabel: "缩小地图", resetLabel: "复位", allLabel: "全部",
      layersTitle: "图层与图例", layersHint: "勾选显示，点名称定位",
      collapseLabel: "收起", expandLabel: "展开",
      selectAllLabel: "全选", invertSelectionLabel: "反选",
      countyOnlyNote: "放大到县，查看儋州话、乡话等分布",
      unlocatedHint: "位置待考，只保留原称与出处",
      unlocatedNote: "{count} 条地点待考，可搜索查看",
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
      reloadBase: "刷新底图", connectAmap: "连接高德",
      precisionRing: "圈越小，位置越准",
      rangeProxyNote: "范围按当时政区示意",
      // 方言片：着色开关、三级图例的说明与片级证据。
      branchColorLabel: "按方言片着色",
      branchColorHint: "放大到县后可用",
      branchTreeNote: "官话八区和晋语可细看方言片",
      branchEvidence: "{grade} {clean}个县全域属于此片 此片{rate}属于所属方言大类范围",
      branchNoCleanCounty: "没有全域属于此片的县，地图上不着色",
      branchGradeHigh: "证据充足",
      branchGradeMid: "证据中等",
      branchGradeLow: "证据偏少",
      // 图例多级菜单的文案：年代 → 副标题（分类）→ 要素，每一级都能勾选。
      legendGroups: {
        region: "方言区", site: "城址", contact: "接触带",
        migration: "迁徙方向", unlocated: "待考", current: "本年代", earlier: "以往各年代",
        count: "{count} 条",
        toggle: "勾选或取消整组：{group}（{count} 条）"
      },
      // 文献词例调查点：坐标来源与待考说明。区域代表点只是面内的一点，不是词例的实际位置。
      lexiconCoordinateSite: "坐标取自城址",
      lexiconCoordinateRegion: "区域代表点",
      lexiconCoordinateUncertain: "圆点标出大致位置",
      lexiconPeriodUncertain: "年代待考",
      // 本年代没有自己的资料时，地图中央的占位说明与卡片摘要。
      emptyPeriodTitle: "本年代暂无资料",
      emptyPeriodHint: "展开“以往各年代”查看早期记载。",
      emptyPeriodSummary: "本年代暂无资料。展开“以往各年代”查看早期记载。",
      modernPeriodSummary: "近现代显示调查点和方言区。放大可看各县分布。",
      // 气泡里的来源年代说明与承袭链。
      sourcePeriodNote: "来自：{period}（{detail}）",
      sourcePeriodPlain: "来自：{period}",
      lineageLabel: "承袭",
      lineageTag: "承袭",
      // 气泡里的「承袭关系」一行：同一方言区跨时期延续，与上面的「承袭」链（替换）不是一回事。
      continuityLabel: "承袭关系",
      continuityGradeStrong: "承袭关系强",
      continuityGradeMid: "承袭关系中",
      continuityGradeWeak: "承袭关系弱",
      continuityPredecessorLabel: "前身",
      continuitySuccessorLabel: "后继"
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
      { id: "history-lexicon-points", label: "文献地点", hint: "文献提到的地点" },
      { id: "search-results", label: "检索结果", hint: "当前检索命中的地点和区域" }
    ]
  };

  let copy = window.initialAtlasCopy || COPY_FALLBACK;
  let copyPromise = null;
  // 文案换过一轮之后，靠文案建出来的 DOM 缓存要作废。
  let copyVersion = 0;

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

  // 图例分类副标题的文案：map.legendGroups.* 缺失时用内置默认值。
  function copyGroup(key, fallback = "") {
    const value = copyPath(`map.legendGroups.${key}`);
    return typeof value === "string" && value !== "" ? value : fallback;
  }

  /* ---------- 范围按当时政区示意：文献没给方言区名 ---------- */

  // 这批记录的范围是按州／郡／国／路／府／省取的，文献本身只说政区。
  const PROXY_PRECISION = "政区代理示意";

  function isProxyRecord(record) {
    return Boolean(record) && record.precision === PROXY_PRECISION;
  }

  // 方言区名：只在命名表里给了值才显示，否则退回政区名。
  function recordDialectName(record) {
    if (!record || typeof record.dialectName !== "string") return "";
    return record.dialectName.trim();
  }

  function recordDisplayName(record) {
    if (!record) return "";
    return recordDialectName(record) || record.name || "";
  }

  function mapRecordName(record) {
    return window.ATLAS_HISTORY_LABELS?.[record.id] || recordDisplayName(record);
  }

  // 图例副标题的分组键：一律按记录类型分组。
  function historyGroupKey(record) {
    return record.kind;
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
        copyVersion += 1;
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
  const basemapStatus = document.getElementById("basemapStatus");
  const timeline = document.getElementById("timeline");
  const legendCounty = document.getElementById("legendCounty");
  const legendDialects = document.getElementById("legend");
  const legendTree = document.getElementById("legendTree");
  const legendPoints = document.getElementById("legendPoints");
  const legendBase = document.getElementById("legendBase");
  const legendNote = document.getElementById("legendNote");
  const unlocatedNote = document.getElementById("unlocatedNote");
  const emptyPeriodNote = document.getElementById("emptyPeriodNote");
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
  const mandarinRanges = window.ATLAS_MANDARIN_RANGES || [];
  const splitMandarin = mandarinRanges.length === 8;
  const rangeNodeId = id => (id.startsWith("mandarin:") ? "a:" : "g:") + id;
  const rangeKey = node => {
    if (!node) return "";
    if (!splitMandarin || node.groupId !== "mandarin" || node.level === "group") return node.groupId;
    return node.id.split(":").slice(1, 3).join(":");
  };
  const ranges = (atlas?.ranges.features || []).flatMap(feature =>
    splitMandarin && feature.properties.id === "mandarin" ? mandarinRanges : [feature]);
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
  // 历史资料点（城址）之间的屏幕错开。城址之间常只隔几公里，放大后自然分开，
  // 只有低级别才叠在一起，所以判定一律按当前级别的像素算，数据坐标不动。
  // 圆点半径 7 px（描边后约 9 px）：圆心相距不足 HISTORY_DOT_OVERLAP_PX 就算重叠，
  // 错开之后任意两个圆心至少隔 HISTORY_DOT_MIN_GAP_PX，放大到自然分开时位移归零。
  const HISTORY_DOT_OVERLAP_PX = 16;
  const HISTORY_DOT_MIN_GAP_PX = 18;
  // 重合的一组没有方向可借时，取固定的右上方向（与调查点的 COINCIDENT_SHIFT 同向）。
  const HISTORY_DOT_FALLBACK_ANGLE = -Math.PI / 4;
  // 历史城址的低级别聚合：做法与调查点的 updatePointLayers 相同（按整数级别投影、投进
  // 边长 HISTORY_CLUSTER_CELL 的格子、格子里 2 个以上就在质心画一个大圈），但阈值必须
  // 单独定，不能照抄 CLUSTER_MAX_ZOOM：调查点是几百个点铺满全国，缩到 10 级以下就成团；
  // 历史城址最多的一期（西汉）只有 29 个，而且彼此常只隔几公里——实测 6 级起两两相距
  // 不足 46 px 的城址已经只剩两对，继续聚合只会把本来就分开的城址硬并成一个圈。
  // 全国视图（桌面约 4.6 级、手机约 3 级）和再放大一格仍是一团乱点，所以 6 级以下聚合，
  // 6 级及以上一律展开成单个圆点，交给 layoutHistorySiteDots 环形错开。
  const HISTORY_CLUSTER_MAX_ZOOM = 6;
  const HISTORY_CLUSTER_CELL = 46;

  // Okabe-Ito 与 Paul Tol 的色盲友好色，按大区固定分配，图例与地图共用同一份。
  const DIALECT_COLORS = window.EditorCore.palette;
  const edits = window.atlasEdits || {};

  // 县级图层上「并列多个方言」的单位一律用这个中性色，不按多数票分给任何一方。
  const NEUTRAL_UNIT_COLOR = "#b8b0a1";

  // 片级着色只覆盖官话八区与晋语：这两处的县级归属有 94.4% / 93.9% 的面积是单一归属。
  // 其余大区（客家 26.3%、徽语 23.0%、粤语 16.3%、平话和土话 0.0%）按片着色只会得到
  // 大片留白加几个碎片，比不画更容易误导，所以它们保持按大区取色。
  const BRANCH_COLOR_GROUPS = new Set(["mandarin", "jin"]);

  // 源表「未给片」时用大区名或区名自填的占位片：不是真实的片，图例里不列、地图上不按它取色。
  const BRANCH_PLACEHOLDERS = new Set([
    "b:hakka:客家话:客家话",
    "b:gan:赣语:赣语",
    "b:mandarin:西南官话:西南官话"
  ]);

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

  // data/historical-modern-probs.js 是模型给出的今日方言区构成概率，只作参考。
  // 只有「今多属」上屏的记录（A/B 档）才挂这一行：C 档什么都不写，模型没覆盖到的记录也跳过。
  const modernProbs = window.HISTORICAL_MODERN_PROBS || null;

  function modernProb(id) {
    if (!modernLink(id)) return null;
    const table = modernProbs && modernProbs.records;
    const entry = table && Object.prototype.hasOwnProperty.call(table, id) ? table[id] : null;
    if (!entry) return null;
    return { n: entry.n, top: entry.top };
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

  /* ---------- 历史区域平滑边界 ---------- */
  // data/historical-region-shapes.json 由 analysis/build_historical_region_shapes.py 生成，
  // 按记录 id 给出同一批历史区域的平滑坐标（多部件 [[环, 洞], [环]]，经纬度顺序同 Leaflet）。
  // atlas-data.js 保持原样：这里只在画图时取平滑坐标，取不到就退回原始坐标。
  // 只有 kind === "region" 的记录会接上平滑边界；城址、接触带、迁徙、待考一律不动。
  const REGION_SHAPES_URL = "data/historical-region-shapes.json";
  const regionShapes = new Map();

  function validShapeRing(ring) {
    return Array.isArray(ring) && ring.length >= 4 && ring.every(point =>
      Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  }

  function validShape(coordinates) {
    return Array.isArray(coordinates) && coordinates.length > 0 &&
      coordinates.every(part => Array.isArray(part) && part.length > 0 && part.every(validShapeRing));
  }

  // 标签锚点：[纬度, 经度]，必须落在中国境内才认。不合法就当没有，标签退回图层中心。
  function validLabelPoint(point) {
    return Array.isArray(point) && point.length === 2 &&
      Number.isFinite(point[0]) && Number.isFinite(point[1]) &&
      point[0] >= 3 && point[0] <= 54 && point[1] >= 73 && point[1] <= 136;
  }

  function indexRegionShapes(payload) {
    const groups = payload && Array.isArray(payload.groups) ? payload.groups : [];
    groups.forEach(group => {
      (group && Array.isArray(group.records) ? group.records : []).forEach(record => {
        if (!record || typeof record.id !== "string") return;
        const item = recordIndex.get(record.id);
        if (!item || item.record.kind !== "region") return;
        if (!validShape(record.coordinates)) return;
        regionShapes.set(record.id, {
          coordinates: record.coordinates,
          areaKm2: Number.isFinite(record.areaKm2) ? record.areaKm2 : 0,
          labelPoint: validLabelPoint(record.labelPoint)
            ? [record.labelPoint[0], record.labelPoint[1]]
            : null
        });
      });
    });
  }

  function loadRegionShapes() {
    return fetch(REGION_SHAPES_URL, { cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error("region-shapes HTTP " + response.status);
        return response.json();
      })
      .then(payload => { indexRegionShapes(payload); return regionShapes; })
      .catch(error => {
        console.warn("[atlas] 历史区域平滑边界载入失败，按原始坐标显示", error);
        return regionShapes;
      });
  }

  // 画图用的坐标：历史区域优先取平滑边界，其余记录保持原样。
  function recordGeometry(record) {
    if (!record || record.kind !== "region") return record ? record.coordinates : null;
    const shape = regionShapes.get(record.id);
    return shape ? shape.coordinates : record.coordinates;
  }

  // 多部件坐标压平成一串 [lat, lng]，供 fitBounds / latLngBounds 使用。
  function flattenGeometry(coordinates) {
    if (!Array.isArray(coordinates) || !coordinates.length) return [];
    const head = coordinates[0];
    if (!Array.isArray(head) || typeof head[0] === "number") return coordinates;
    return coordinates.reduce((flat, part) => flat.concat(flattenGeometry(part)), []);
  }

  // 历史区域标签锚点。Leaflet 的 Polygon.getCenter() 只认第一个部件的第一个环，
  // 多部件形状的环可能是一块碎片，标签就落到区域外面去了。shapes 文件给每个区域带了
  // labelPoint（保证落在自己面内），有就一律用它；没有 shape 或 labelPoint 不合法时
  // 退回图层中心，行为与旧形状完全一致。
  function regionLabelPoint(record) {
    const shape = record && record.kind === "region" ? regionShapes.get(record.id) : null;
    return shape && shape.labelPoint ? shape.labelPoint : null;
  }

  // 绑定那一刻图层还没上图，getCenter() 会抛错，所以只有拿到 labelPoint 才写锚点；
  // 其余情况交给 Leaflet 在图层 add 时按 getCenter() 定一次。
  function regionLabelLatLng(record) {
    const point = regionLabelPoint(record);
    return point ? L.latLng(point[0], point[1]) : null;
  }

  // 上图之后再取锚点：没有 labelPoint 就退回图层中心（与改动前一致）。
  function regionLabelAnchor(record, layer) {
    const latlng = regionLabelLatLng(record);
    return latlng || layer.getCenter();
  }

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

  // 「每条记录是一次有出处的断代见证，不是活到后面的实体」：默认只画本年代自己的证据，
  // 以前各年代的证据做成默认关闭的叠加层。visible（累积）不再参与显示。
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

  // 年代 → 所属大时期。显式映射：data/historical-periods.js 里隋唐五代沿用了魏晋南北朝的
  // eraId、元沿用了宋代的 eraId，按 eraId 反推会让「魏晋南北朝」的最后一期变成隋唐五代。
  const PERIOD_ERA_IDS = {
    xihan: "han", donghan: "han",
    weijin: "weijin", nanbeichao: "weijin", suitang: "",
    beisong: "song", nansong: "song", yuan: "",
    ming: "mingqing", qing: "mingqing",
    modern: "modern"
  };
  // 大时期 → 代表年代：大时期按钮与旧深链接 era= 落到这里（各取该大时期的最后一期）。
  const ERA_PERIOD_IDS = {
    han: "donghan", weijin: "nanbeichao", song: "nansong", mingqing: "qing", modern: "modern"
  };

  function periodEraId(period) {
    if (!period) return "";
    if (Object.prototype.hasOwnProperty.call(PERIOD_ERA_IDS, period.id)) return PERIOD_ERA_IDS[period.id];
    return period.eraId || "";
  }

  // 空年代不再借用上一期：没有对应大时期的年代（隋唐五代、元）返回 null。
  function periodEra(period) {
    const id = periodEraId(period);
    if (!id) return null;
    return data.eras.find(era => era.id === id) || null;
  }

  function periodEraIndex(period) {
    const era = periodEra(period);
    return era ? data.eras.indexOf(era) : -1;
  }

  function periodIsModern(period) {
    return periodEraId(period) === "modern";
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

  // 大时期按钮选中该大时期的代表年代（显式映射，不再读 period.eraId）。
  function lastPeriodIndexOfEra(eraId) {
    const target = ERA_PERIOD_IDS[eraId];
    if (target) {
      const index = periods.findIndex(period => period.id === target);
      if (index >= 0) return index;
    }
    // 映射表之外的大时期：取它名下最后一个年代。
    let found = -1;
    periods.forEach(period => {
      if (periodEraId(period) === eraId) found = periods.indexOf(period);
    });
    return found;
  }

  // 记录 → 它自己的年代（只查 own；累积的 visible 不再参与定位）。
  const recordPeriodIndex = new Map();
  periods.forEach((period, index) => {
    period.own.forEach(id => { if (!recordPeriodIndex.has(id)) recordPeriodIndex.set(id, index); });
  });

  function periodIndexOfRecord(id) {
    const index = recordPeriodIndex.get(id);
    return index === undefined ? -1 : index;
  }

  // 某一年的「以往各年代」= 此前各年代的 own 并集，按年代先后排。
  function earlierIds(index) {
    const seen = new Set();
    const ids = [];
    for (let i = 0; i < index; i += 1) {
      periods[i].own.forEach(id => {
        if (seen.has(id)) return;
        seen.add(id);
        ids.push(id);
      });
    }
    return ids;
  }

  function recordPeriodName(id) {
    const index = recordPeriodIndex.get(id);
    return index === undefined ? "" : periods[index].name;
  }

  // 承袭链：data/historical-years.js 的 lineage 是「前身 → 后继」配对（全是 region→region），
  // 这里串成整条链，只用于气泡与图例里的文字说明，不画祖先几何。
  const lineageChains = (() => {
    const pairs = yearsSource && Array.isArray(yearsSource.lineage) ? yearsSource.lineage : [];
    const forward = new Map();
    const backward = new Map();
    pairs.forEach(pair => {
      const from = pair && pair.from;
      const to = pair && pair.to;
      if (!from || !to || !recordIndex.has(from) || !recordIndex.has(to)) return;
      if (!forward.has(from)) forward.set(from, []);
      forward.get(from).push(to);
      if (!backward.has(to)) backward.set(to, from);
    });
    const chains = new Map();
    [...forward.keys()].filter(id => !backward.has(id)).forEach(root => {
      const chain = [root];
      const guard = new Set(chain);
      let cursor = root;
      while (forward.has(cursor)) {
        const next = forward.get(cursor)[0];
        if (guard.has(next)) break;
        guard.add(next);
        chain.push(next);
        cursor = next;
      }
      chain.sort((a, b) => (recordPeriodIndex.get(a) ?? 0) - (recordPeriodIndex.get(b) ?? 0));
      chain.forEach(id => chains.set(id, chain));
    });
    return chains;
  })();

  // 承袭关系：data/historical-continuity.js 按记录 id 给出跨时期的承袭边（只含上屏的强、中两档）。
  // 与上面的 lineage 链不是一回事：lineage 说「前身被后继替换」，这里说「同一方言区跨时期延续」。
  // 每条记录记两条：它的前身（它在 to 端）与它的后继（它在 from 端），都按年代先后排。
  const continuityEdges = (() => {
    const pairs = window.ATLAS_CONTINUITY && Array.isArray(window.ATLAS_CONTINUITY.pairs)
      ? window.ATLAS_CONTINUITY.pairs
      : [];
    const edges = new Map();
    const push = (id, edge) => {
      if (!recordIndex.has(id)) return;
      if (!edges.has(id)) edges.set(id, []);
      edges.get(id).push(edge);
    };
    pairs.forEach(pair => {
      if (!pair || typeof pair.from !== "string" || typeof pair.to !== "string") return;
      if (!recordIndex.has(pair.from) || !recordIndex.has(pair.to)) return;
      const grade = pair.grade === "A" || pair.grade === "B" ? pair.grade : "C";
      const note = typeof pair.note === "string" ? pair.note : "";
      push(pair.to, { other: pair.from, role: "predecessor", grade, note });
      push(pair.from, { other: pair.to, role: "successor", grade, note });
    });
    return edges;
  })();

  function continuityGradeText(grade) {
    if (grade === "A") return copyText("map.continuityGradeStrong", "承袭关系强");
    if (grade === "B") return copyText("map.continuityGradeMid", "承袭关系中");
    return copyText("map.continuityGradeWeak", "承袭关系弱");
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
  let comparison = null;
  let dialectIndex = null;
  let dialectRangeLayers = new Map();
  let dialectScale = "range";
  let selectedDialectNodeId = "";
  let selectedDialectUnitId = "";
  let countyLayer = null;
  let countyLoadPromise = null;
  let countyLoadError = "";
  let countyEnabled = true;
  // 「按方言片着色」开关：默认关闭，保持按大区着色的默认观感。
  let branchColoring = false;
  let contactOn = false;
  let contactData = null;
  let contactLoading = null;
  let contactError = false;
  let contactPopup = null;

  function syncContact() {
    const control = document.getElementById("legendContact");
    if (!control) return;
    const note = document.getElementById("contactNote");
    control.checked = contactOn;
    control.parentElement.classList.toggle("is-on", contactOn);
    note.hidden = !contactOn && !contactError;
    note.textContent = contactError ? "加载失败，再次勾选可重试" :
      !contactData ? "正在载入方言交界资料…" :
      "深青色为县内并存，琥珀色为邻县交界。点选县域可查看详情。";
  }

  function closeContact() {
    if (contactPopup) contactPopup.remove();
    contactPopup = null;
  }

  async function setContact(on) {
    if (on && branchColoring) setBranchColoring(false);
    contactOn = on;
    contactError = false;
    closeContact();
    if (on && isModernEra()) {
      if (!countyEnabled) setFeatureVisible("county", true);
      if (map.getZoom() < DIALECT_LOCAL_ZOOM) map.setZoom(DIALECT_LOCAL_ZOOM, { animate: false });
      ensureCountyLayer(true);
      applyLevel();
    }
    syncContact();
    if (on && !contactData) {
      if (!contactLoading) {
        contactLoading = fetch("data/modern-contact.json").then(r => {
          if (!r.ok) throw new Error("contact");
          return r.json();
        }).then(d => {
          if (!d.counties || !Array.isArray(d.pairs)) throw new Error("contact");
          contactData = d;
        }).catch(() => {
          contactError = contactOn;
          contactOn = false;
        }).finally(() => { contactLoading = null; });
      }
      await contactLoading;
    }
    syncContact();
    updateCountyStyles();
  }

  function contactControl() {
    const block = el("div", "dialect-branch-toggle contact-control");
    const check = el("input", "dialect-branch-check");
    check.type = "checkbox";
    check.id = "legendContact";
    const label = el("label", "dialect-branch-label", "查看方言交界");
    label.htmlFor = check.id;
    const note = el("p", "contact-note");
    note.id = "contactNote";
    note.setAttribute("role","status");
    check.setAttribute("aria-describedby", note.id);
    check.addEventListener("change", () => setContact(check.checked));
    block.append(check,label,note);
    return block;
  }

  function showContact(unit, latlng) {
    if (!contactOn || !contactData || !isModernEra() || unit.geoLevel !== "district") return;
    const [kind, others, ref] = contactData.counties[unit.id] || [0, [], null];
    const card = el("div","recon-popup contact-card");
    const local = [...new Set(unit.records.map(r => r.group === "mandarin" ? r.area : r.groupName))];
    card.append(el("p","popup-kind",["县域方言","邻县交界","县内并存"][kind]),
      el("h4","",unit.name), el("p","recon-scope",local.join("、")));
    if (others.length) card.append(el("p","recon-note","相邻县另有" + others.join("、") + "。"));
    const pair = ref === null ? null : contactData.pairs[ref];
    if (pair) {
      const [a,b,n,d,shared,ipa,source] = pair;
      const body = el("div","contact-survey");
      body.append(el("strong","",a + "与" + b + "的调查对比"),
        el("p","", "共同调查 " + n + " 个词目，其中 " + d + " 项用词有别。"));
      if (ipa !== null) body.append(el("p","", "在 " + shared + " 项同形词中，音标串的平均编辑距离为 " + ipa + "%。"));
      const cite = source === "beida1964" ? "北京大学《汉语方言词汇》1964 年版" : "刘俐李等，2007 年方言词表";
      body.append(el("p","",cite));
      const explain = el("details","recon-section");
      explain.append(el("summary","recon-section-summary","怎样选取调查点"),
        el("p","recon-note","从县域中心 " + contactData.radiusKm +
        " 千米内优先选择距离近、出自同一本词表的两处调查点。将一个音标串改成另一个所需的最少增删和替换次数，除以较长串的长度，得到两地的记音差异。"));
      body.append(explain);
      explain.addEventListener("toggle", () => contactPopup?.update());
      card.append(body);
    }
    closeContact();
    contactPopup = L.popup({...popupLayout(), className:"recon-popup-shell"})
      .setLatLng(latlng).setContent(card).openOn(map);
  }
  let branchToggleBox = null;
  let branchToggleWrap = null;
  let branchToggleKey = "";
  // 细分到片的两个大区在图例里的折叠节点，打开开关时顺手展开，读者马上看得到片。
  let branchFolds = [];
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
    return edits["node:"+rangeNodeId(id)]?.color || DIALECT_COLORS[id] || fallback || "#8c8375";
  }

  /* ---------- 底图状态 ---------- */

  function refreshStatus() {
    const state = problems.engine ? "engine" : problems.offline ? "offline" : problems.tiles ? problems.tiles : problems.data ? "data" : "";
    shell.classList.toggle("basemap-failed", ["engine", "offline", "error", "timeout"].includes(state));
    if (map) scheduleDeclutter();
    basemapStatus.hidden = !state;
    basemapStatus.replaceChildren();
    if (!state) return;
    const message = {
      engine: "地图引擎没有载入，仍可查词",
      offline: "当前离线，联网后自动重试",
      error: "底图加载失败",
      timeout: "底图加载超时",
      data: "资料点没有载入"
    }[state];
    basemapStatus.append(el("strong", "", message));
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
    // 「lexicon」排在「points」之后：文献词例调查点压在城址圆点上面，但仍低于标签与检索定位标记。
    ["regions", "counties", "context", "precision", "points", "lexicon", "labels", "pin"].forEach((name, index) => {
      map.createPane(`${name}Pane`).style.zIndex = String(410 + index * 10);
    });
    layers.regions = L.layerGroup().addTo(map);
    layers.context = L.layerGroup().addTo(map);
    layers.precision = L.layerGroup().addTo(map);
    layers.points = L.layerGroup().addTo(map);
    // 文献词例调查点单独一组、单独一个面板：只在历史年代上图，不碰近现代调查点的既有逻辑。
    layers.lexicon = L.layerGroup();
    // 历史城址的聚合圆：和城址圆点同在 pointsPane，但单独一组，
    // 增量对账时不必碰 context 组里的接触带和迁徙线。
    layers.historyClusters = L.layerGroup().addTo(map);
    layers.pin = L.layerGroup().addTo(map);
    layers.results = L.featureGroup().addTo(map);
    L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);
    map.on("zoom", () => applyLevel({ deferText: true })).on("zoomend", onZoomEnd);
    map.on("zoomstart", () => { zooming = true; }).on("zoomend", () => { zooming = false; });
    map.on("moveend", () => {
      const mode = pointLayerMode();
      syncPointMounts(mode.rings);
      // 聚合状态下不会新挂调查点，也就没有新标签要避让；展开状态下才重排一次。
      if (!mode.clustered || shell.classList.contains("basemap-failed")) scheduleDeclutter();
    });
    map.on("move", schedulePointMountSync);
    map.setView([35, 105], 4, { animate: false });
    goHome();
    map.attributionControl.setPrefix(false);
    map.attributionControl.addAttribution('<a href="https://www.amap.com/" target="_blank" rel="noopener">高德地图</a> | <a href="https://map.amap.com/doc/serviceitem.html" target="_blank" rel="noopener">服务条款</a> | <a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    // 刷新底图和署名同在右下角这一行，排在署名左边：同处一个控件角、右浮动且不换行。
    const tools = el("div", "leaflet-control basemap-tools");
    tools.id = "basemapTools";
    const refresh = el("button", "reload-base", copyText("map.reloadBase", "刷新底图"));
    refresh.type = "button";
    refresh.addEventListener("click", () => retryBasemap());
    tools.append(refresh);
    map.attributionControl.getContainer().parentNode.append(tools);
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
    const loading = document.getElementById("countyLoading");
    const busy = Boolean(countyLoadPromise && !countyLayer && !countyLoadError && countyEnabled && isModernEra() && map.getZoom() >= DIALECT_LOCAL_ZOOM);
    loading.hidden = !busy;
    legendCounty.setAttribute("aria-busy", String(busy));
    const text = countyLoadError && isModernEra() && countyEnabled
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
    if (!wanted && contactOn) setContact(false);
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
      if (local !== wasLocal) {
        updateDialectRangeStyles();
        if (local) updateCountyStyles();
      }
    }
    // 开关的可用性跟着 dialectScale 走；键没变就直接返回，缩放动画的每一帧不会碰 DOM。
    syncBranchToggle();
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
    // 级别变了，历史城址点之间的屏幕距离也跟着变：先重算聚合与错开，再排标签。
    updateHistorySiteClusters();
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
    return periodIsModern(periods[currentPeriod]);
  }

  function ensureDialectIndex() {
    if (dialectIndex || !atlas) return dialectIndex;
    const nodes = new Map(atlas.nodes.map(node => [node.id, node]));
    const units = new Map(atlas.units.map(unit => [unit.id, unit]));
    const nodeUnits = new Map();
    // unitBranches：单位 → 它唯一的 (大区, 区, 片) 三元组对应的片 id；
    // 三元组不唯一（同一大区里并列多个片）时留空，地图上按中性色处理，绝不按多数票分片。
    const unitBranches = new Map();
    const unitRanges = new Map();
    // branchClean：每个片的「干净县」数 —— 县级精度、边界可匹配、且 (大区, 区, 片) 唯一。
    const branchClean = new Map();
    atlas.units.forEach(unit => {
      const ids = new Set();
      const keys = new Set();
      unitRanges.set(unit.id, [...new Set(unit.records.map(record =>
        splitMandarin && record.group === "mandarin" ? "mandarin:" + record.area : record.group))]);
      unit.records.forEach(record => {
        ids.add(`g:${record.group}`);
        ids.add(`a:${record.group}:${record.area}`);
        ids.add(`b:${record.group}:${record.area}:${record.branch}`);
        if (record.sub) ids.add(`s:${record.group}:${record.area}:${record.branch}:${record.sub}`);
        if (record.group && record.area && record.branch) {
          keys.add(`${record.group}\u0000${record.area}\u0000${record.branch}`);
        }
      });
      ids.forEach(id => {
        if (!nodeUnits.has(id)) nodeUnits.set(id, new Set());
        nodeUnits.get(id).add(unit.id);
      });
      const single = keys.size === 1 ? [...keys][0].split("\u0000") : null;
      const branchId = single ? `b:${single[0]}:${single[1]}:${single[2]}` : "";
      unitBranches.set(unit.id, branchId);
      if (branchId && unit.precision === "县级" && unit.matchMode !== "none") {
        branchClean.set(branchId, (branchClean.get(branchId) || 0) + 1);
      }
    });
    dialectIndex = {
      nodes,
      units,
      nodeUnits,
      unitRanges,
      unitBranches,
      branchClean,
      branchColors: buildBranchColors(nodes),
      colors: new Map([...atlas.meta.legend, ...mandarinRanges.map(f => f.properties)].map(item => [item.id, dialectColor(item.id, item.color)]))
    };
    return dialectIndex;
  }

  /* ---------- 方言片取色：父大区色相内做明度与饱和度梯度 ---------- */

  function hexToHsl(hex) {
    const raw = String(hex || "").replace("#", "");
    const full = raw.length === 3 ? raw.split("").map(ch => ch + ch).join("") : raw;
    if (full.length !== 6) return null;
    const parts = [0, 2, 4].map(offset => parseInt(full.slice(offset, offset + 2), 16) / 255);
    if (parts.some(value => !Number.isFinite(value))) return null;
    const [r, g, b] = parts;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    if (d === 0) return { h: 0, s: 0, l };
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return { h: h * 60, s, l };
  }

  function hslToHex(h, s, l) {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = (((h % 360) + 360) % 360) / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; }
    else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; }
    else { r = c; b = x; }
    const m = l - c / 2;
    const toHex = value => Math.round(Math.min(1, Math.max(0, value + m)) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  // 片级配色只在父大区的色相里做明度与饱和度梯度，色相不动：
  // 序号相邻的片一个落在量程低端、一个落在高端（至少隔开半个量程），
  // 所以同一个大区里相邻的片靠明度就能分开，同时一眼看得出它们同属这个大区。
  function branchShade(baseColor, index, count) {
    const hsl = hexToHsl(baseColor);
    if (!hsl || count <= 0) return baseColor;
    const half = Math.ceil(count / 2);
    const slot = index % 2 === 0 ? index / 2 : half + (index - 1) / 2;
    const t = count > 1 ? slot / (count - 1) : 0;
    const low = Math.min(0.78, Math.max(0.18, hsl.l - 0.2));
    const high = Math.min(0.88, Math.max(0.24, hsl.l + 0.34));
    const l = low + (high - low) * t;
    const s = Math.min(1, Math.max(0.22, hsl.s * (1 - 0.42 * t)));
    return hslToHex(hsl.h, s, l);
  }

  // 每个大区按「区 → 片」的源表顺序给片编号；占位片不参与编号，也不取色。
  function buildBranchColors(nodes) {
    const colors = new Map();
    if (!atlas) return colors;
    atlas.nodes.filter(node => node.level === "group").forEach(group => {
      if (!BRANCH_COLOR_GROUPS.has(group.groupId)) return;
      const base = dialectColor(group.groupId, "");
      const ids = [];
      (group.childIds || []).forEach(areaId => {
        const area = nodes.get(areaId);
        if (!area) return;
        if (splitMandarin && group.groupId === "mandarin") {
          const key = rangeKey(area);
          const color = dialectColor(key, mandarinRanges.find(f => f.properties.id === key)?.properties.color);
          const branches = area.childIds.filter(id => nodes.has(id) && !BRANCH_PLACEHOLDERS.has(id));
          branches.forEach((id, i) => colors.set(id, branchShade(color, i, branches.length)));
          return;
        }
        (area.childIds || []).forEach(branchId => {
          if (!nodes.has(branchId) || BRANCH_PLACEHOLDERS.has(branchId)) return;
          ids.push(branchId);
        });
      });
      ids.forEach((id, index) => colors.set(id, branchShade(base, index, ids.length)));
    });
    return colors;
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
      era: searchView ? searchView.era || "全部时代" : (periodEra(periods[currentPeriod]) || {}).name || "",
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
      countyEnabled,
      branchColoring,
      branchToggleUsable: isModernEra() && dialectScale === "county"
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
    if (!visible) closeContact();
    const attached = map.hasLayer(countyLayer);
    if (visible && !attached) countyLayer.addTo(map);
    else if (!visible && attached) map.removeLayer(countyLayer);
  }

  function updateDialectRangeStyles() {
    if (!dialectRangeLayers.size) return;
    const node = currentDialectNode();
    const owner = rangeKey(node);
    dialectRangeLayers.forEach((layer, group) => layer.eachLayer(path => {
      const element = path.getElement?.();
      const active = owner === group || (owner === "mandarin" && group.startsWith("mandarin:"));
      element?.classList.toggle("is-selected", active);
      element?.classList.toggle("is-dimmed", Boolean(node && !active));
    }));
  }

  // 样式没变就不重画。countyLayer.setStyle 会对 2957 个要素逐个走一遍 Canvas 的
  // _updateStyle，再请求整幅画布重画；载入完成后的那一次「补一遍样式」纯属白画。
  let countyStyleSignature = "";

  function countyStyleKey() {
    const hidden = [...hiddenFeatures].filter(id => id.startsWith("dialect:")).sort().join(",");
    return `${contactOn && Boolean(contactData)}|${selectedDialectNodeId}|${selectedDialectUnitId}|${branchColoring}|${dialectScale}|${hidden}`;
  }

  function updateCountyStyles() {
    if (!countyLayer) return;
    const key = countyStyleKey();
    if (key === countyStyleSignature) return;
    countyStyleSignature = key;
    countyStyleContext = { node: currentDialectNode() };
    try {
      countyLayer.setStyle(countyStyle);
    } finally {
      countyStyleContext = null;
    }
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
    ranges.forEach(feature => {
      const properties = feature.properties;
      const color = dialectColor(properties.id, properties.color);
      const layer = L.geoJSON(feature, {
        pane: "regionsPane",
        className: "region-shape dialect-range",
        interactive: true,
        style: { color, fillColor: color, weight: 1.6, fillOpacity: 0.24 }
      });
      layer.on("click", () => selectDialectNode(rangeNodeId(properties.id), { fit: false }));
      layer.on("add", updateDialectRangeStyles);
      dialectRangeLayers.set(properties.id, layer);
      // 标签锚在资料给出的标注点，而不是 GeoJSON 外接框中心；不显示任何点符号。
      const anchor = L.marker([properties.labelLat, properties.labelLon], {
        pane: "labelsPane",
        interactive: false,
        keyboard: false,
        icon: L.divIcon({ className: "range-label-anchor", html: "", iconSize: [0, 0] })
      });
      anchor.bindTooltip(el("span", "", properties.name), {
        permanent: true, direction: "center", className: "region-label dialect-range-label", pane: "labelsPane"
      });
      dialectRangeAnchors.push(anchor);
      dialectRangeLabels.push({ rangeId: properties.id, layer: anchor, latlng: L.latLng(properties.labelLat, properties.labelLon), base: [0, 0] });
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
          markDialectNode("");
          selectDialectNode(rangeNodeId(properties.id), { fit: true, scale: "range" });
        }
      });
    });
    for (const entry of atlas.meta.legend.filter(item => !item.hasRange)) {
      const node = dialectIndex.nodes.get("g:" + entry.id);
      if (!node) continue;
      const id = "dialect:" + entry.id;
      const count = nodeCountyUnits(node).length;
      addFeature({
        id, kind:"dialect-range", group:"era", list:"legend", label:node.name,
        swatchColor:dialectColor(entry.id, entry.color), extraClass:"legend-item county-only",
        labelNote:"县级分布", hint:"查看 " + count + " 个有记录的区县",
        onFocus:() => {
          if (hiddenFeatures.has(id)) setFeatureVisible(id,true);
          if (!countyEnabled) setFeatureVisible("county",true);
          markDialectNode("");
          selectDialectNode(node.id,{fit:true,scale:"county"});
        }
      });
    }
    syncLabelSets();
    applyFeatureVisibility();
    updateDialectRangeStyles();
  }

  function unitColor(unit) {
    if (!unit) return NEUTRAL_UNIT_COLOR;
    const selected = currentDialectNode();
    if (selected && !atlas.meta.legend.find(item => item.id === selected.groupId)?.hasRange &&
        unit.groupIds.includes(selected.groupId) && !hiddenFeatures.has("dialect:" + selected.groupId))
      return dialectIndex.colors.get(selected.groupId);
    const keys = dialectIndex.unitRanges.get(unit.id);
    if (keys.length > 1) {
      const visible = keys.filter(key => !hiddenFeatures.has("dialect:" + key));
      return visible.length === 1 ? dialectIndex.colors.get(visible[0]) : NEUTRAL_UNIT_COLOR;
    }
    if (!keys.length) return NEUTRAL_UNIT_COLOR;
    const groupColor = dialectIndex.colors.get(keys[0]) || NEUTRAL_UNIT_COLOR;
    // 片级颜色只在县级尺度（zoom >= DIALECT_LOCAL_ZOOM）且开关打开时生效。
    if (!branchColoring || dialectScale !== "county") return groupColor;
    // 范围之外的大区保持按大区取色。
    if (!BRANCH_COLOR_GROUPS.has(unit.groupIds[0])) return groupColor;
    const branchId = dialectIndex.unitBranches.get(unit.id);
    // 同一大区里并列多个片的县：中性色 + 虚线，不按多数票分给任何一片。
    if (!branchId) return NEUTRAL_UNIT_COLOR;
    // 占位片（源表未给片）没有片级颜色，退回大区色。
    return dialectIndex.branchColors.get(branchId) || groupColor;
  }

  // 这个单位在地图上是不是「归属不唯一」：跨大区的多方言县，或按片着色时同大区多片的县。
  function unitAmbiguous(unit) {
    if (!unit) return false;
    if (unit.multiGroup || unit.groupIds.length !== 1) return true;
    if (!branchColoring || dialectScale !== "county") return false;
    if (!BRANCH_COLOR_GROUPS.has(unit.groupIds[0])) return false;
    return dialectIndex.unitBranches.get(unit.id) === "";
  }

  // setStyle 会对 2957 个要素逐个调 countyStyle。选中的节点和它的成员集合在一次
  // setStyle 里是常量，提出来查一次就够，省得每个要素再走一遍 Map 查找。
  let countyStyleContext = null;

  function countyStyle(feature) {
    const unit = dialectIndex && dialectIndex.units.get(feature.properties.unitId);
    if (!unit) return { opacity: 0, fillOpacity: 0 };
    if (dialectIndex.unitRanges.get(unit.id).every(id => hiddenFeatures.has("dialect:" + id)))
      return {opacity:0, fillOpacity:0, stroke:false, fill:false, interactive:false};
    const ctx = countyStyleContext;
    const node = ctx ? ctx.node : currentDialectNode();
    const member = node ? dialectIndex.nodeUnits.get(node.id)?.has(unit.id) ?? false : true;
    const isSelected = selectedDialectUnitId === unit.id;
    const isCity = unit.precision === "地级";
    const ambiguous = unitAmbiguous(unit);
    const contact = contactOn && contactData && !isCity;
    const band = contact ? contactData.counties[unit.id]?.[0] || 0 : 0;
    let fillOpacity = isCity ? 0.06 : 0.5;
    let opacity = isCity ? 0.9 : 0.78;
    if (!member) {
      fillOpacity = 0.035;
      opacity = 0.2;
    }
    if (member && node && node.level === "group" && !node.rangeOwnerId) {
      fillOpacity = 0.76;
      opacity = 1;
    }
    if (isSelected) {
      fillOpacity = 0.55;
      opacity = 1;
    }
    return {
      pane: "countiesPane",
      stroke:true, fill:true, interactive:true,
      color: isSelected ? "#172b28" : ambiguous ? "#776d5f" : "#fffaf0",
      weight: isSelected ? 2.6 : isCity ? 1.2 : 0.7,
      opacity,
      fillColor: contact ? ["#D5E2DE", "#D68C37", "#11786F"][band] : unitColor(unit),
      fillOpacity: contact && member ? (isSelected ? .88 : band ? .72 : .26) : fillOpacity,
      dashArray: null,
      lineCap: "round",
      lineJoin: "round"
    };
  }

  // 「按方言片着色」开关。只改填色：countyLayer.setStyle 走 Canvas 渲染器的 _updateStyle
  // （解析虚线 + 请求重画），不调用 _project，投影仍按 cacheCountyProjection 的缓存键复用，
  // 所以不重建县级图层、不重新投影、也不新增任何几何。
  function setBranchColoring(on) {
    if (on && contactOn) setContact(false);
    branchColoring = Boolean(on);
    if (branchToggleBox) branchToggleBox.checked = branchColoring;
    if (branchToggleWrap) branchToggleWrap.classList.toggle("is-on", branchColoring);
    if (branchColoring) branchFolds.forEach(fold => fold.setCollapsed(false));
    updateCountyStyles();
    return branchColoring;
  }

  // 开关只在近现代 + 县级尺度可用；其余时候置灰，旁边的提示写明原因。
  function syncBranchToggle() {
    if (!branchToggleBox) return;
    const usable = isModernEra() && dialectScale === "county";
    const key = usable ? "usable" : "off";
    if (key === branchToggleKey) return;
    branchToggleKey = key;
    branchToggleBox.disabled = !usable;
    if (branchToggleWrap) branchToggleWrap.classList.toggle("is-disabled", !usable);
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
    const paddingTopLeft = L.point(18, topInset(true) + 10);
    const paddingBottomRight = L.point(18, bottomInset() + 10);
    const zoom = map.getBoundsZoom(bounds, false, paddingTopLeft.add(paddingBottomRight));
    if (zoom >= DIALECT_LOCAL_ZOOM) {
      map.fitBounds(bounds, { paddingTopLeft, paddingBottomRight, maxZoom, animate:false });
    } else {
      const center = map.project(L.latLngBounds(bounds).getCenter(), DIALECT_LOCAL_ZOOM);
      const offset = paddingBottomRight.subtract(paddingTopLeft).divideBy(2);
      map.setView(map.unproject(center.add(offset), DIALECT_LOCAL_ZOOM), DIALECT_LOCAL_ZOOM, {animate:false});
    }
  }

  function nodeCountyUnits(node) {
    if (!node || !dialectIndex) return [];
    const ids = dialectIndex.nodeUnits.get(node.id) || new Set();
    return [...ids].map(id => dialectIndex.units.get(id)).filter(unit => unit && unit.geometry);
  }

  function fitDialectNode(node, scale) {
    if (!map || !node) return;
    if (scale === "range" && node.rangeOwnerId) {
      const owner = dialectIndex.nodes.get(rangeNodeId(rangeKey(node)));
      if (owner && owner.bounds) {
        map.fitBounds([[owner.bounds[1], owner.bounds[0]], [owner.bounds[3], owner.bounds[2]]], {
          paddingTopLeft: [30, topInset(true) + 10], paddingBottomRight: [30, bottomInset() + 10],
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
    if (isModernEra() && dialectScale === "range") declutterLabels();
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
        // 样式函数按 dialectIndex 取色取归属：建图层之前先把它准备好，
        // 这样建图时算出来的样式就是最终样式，载入后不必再整幅重画一遍。
        ensureDialectIndex();
        const renderer = crispCanvas("countiesPane", COUNTY_CANVAS_PADDING);
        cullOutsideView(renderer);
        countyLayer = L.geoJSON(payload, {
          pane: "countiesPane",
          renderer,
          className: "county-shape",
          style: countyStyle,
          onEachFeature(feature, layer) {
            // 地理范围不随缩放变化，量一次就够；画布外的县靠它直接跳过。
            layer._atlasGeoBounds = layer.getBounds();
            cacheCountyProjection(layer);
            const unit = dialectIndex.units.get(feature.properties.unitId);
            if (!unit) return;
            layer.bindTooltip(
              el("span", "", `${unit.name}，${dialectIndex.unitRanges.get(unit.id).map(id => dialectIndex.nodes.get(rangeNodeId(id))?.name || id).join("、")}${unit.precision === "地级" ? "（地级汇总）" : ""}`),
              { sticky: true, className: "county-tooltip" }
            );
            layer.on("click", e => {
              selectDialectUnit(unit.id);
              if (contactOn) layer.closeTooltip();
              showContact(unit,e.latlng);
            });
            layer.on("mouseover", () => {
              layer.setStyle({ weight: unit.precision === "地级" ? 2 : 1.7, opacity: 1 });
            });
            layer.on("mouseout", () => layer.setStyle(countyStyle(feature)));
          }
        });
        // 建图层时已经逐个要素算过一遍样式，记下此刻的签名：
        // 载入完成后那一次 updateCountyStyles 只有在选中态／开关真的变了才会重画。
        countyStyleSignature = countyStyleKey();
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
        renderCountyNote();
        updateCountyStyles();
      });
    renderCountyNote();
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

  // 低级别用粗一档的像素容差画县级边界的开关。实测开着（2.5）时 zoom 7–8 的边界被拉直，
  // 视口里最多丢 8 个环（哈尔滨 zoom 7 有一处 1220 像素的缺口）；性能上它没有带来任何可测
  // 收益：关掉后挂成都那一步从 150ms 回到 50ms，挂太湖那一步两种都是 150ms，摘图层与长任务
  // 的收益全部保留。所以这里固定为 0，不生成 _atlasDrawParts；代码留着，随时可以再开。
  const COUNTY_LOW_ZOOM_SMOOTH = 0;
  const COUNTY_FULL_DETAIL_ZOOM = 10;

  // 县级图层按「画布范围」筛要素：画布比视野大一圈（padding），凡是画布上画得出来的县
  // 都在这个范围里，范围之外的县既不投影也不裁剪、更不会画。跨 zoom 7 那一步的大头
  // 正是把全国 2957 个县全部投影、裁剪一遍，而画布上实际只看得见其中一小部分。
  // 平移会移动 mapPane，但像素原点可以不变。视野和顶点投影分别缓存。
  // 同一步缩放里 zoomend 与 viewreset 会各问一次，画布外的县也会被反复问到，
  // 有了戳记，每个要素一个视野里只需要算一次相交。
  const COUNTY_CANVAS_PADDING = 0.35;

  function countyViewState() {
    if (!map) return null;
    const size = map.getSize();
    const origin = map.getPixelOrigin();
    const zoom = map.getZoom();
    const pane = L.DomUtil.getPosition(map.getPane("mapPane"));
    const state = map._atlasCountyViewState ||
      (map._atlasCountyViewState = { stamp: 0, projection: 0, bounds: null });
    const reproject = state.zoom !== zoom || state.x !== origin.x || state.y !== origin.y;
    if (reproject || state.panX !== pane.x || state.panY !== pane.y ||
        state.w !== size.x || state.h !== size.y) {
      // 与渲染器的 _update 同一套算法：画布左上角是容器左上角外扩 padding 之后的图层点。
      const min = map.containerPointToLayerPoint(size.multiplyBy(-COUNTY_CANVAS_PADDING)).round();
      const max = min.add(size.multiplyBy(1 + 2 * COUNTY_CANVAS_PADDING)).round();
      // 描边宽度与取整会让贴着画布边的县差出几个像素，多留一点余量。
      state.bounds = L.latLngBounds(map.layerPointToLatLng(min), map.layerPointToLatLng(max)).pad(0.03);
      state.zoom = zoom;
      state.x = origin.x;
      state.y = origin.y;
      state.panX = pane.x;
      state.panY = pane.y;
      if (reproject) state.projection += 1;
      state.w = size.x;
      state.h = size.y;
      state.stamp += 1;
    }
    return state;
  }

  function countyInView(layer) {
    const geo = layer && layer._atlasGeoBounds;
    if (!geo) return true;
    const state = countyViewState();
    if (!state) return true;
    if (layer._atlasViewStamp !== state.stamp) {
      layer._atlasViewStamp = state.stamp;
      layer._atlasInView = geo.intersects(state.bounds);
    }
    return layer._atlasInView;
  }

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
  // 画布外的县连投影、裁剪、命中测试都不做：它们不会被画，_rings / _parts 留着旧值也无妨，
  // 等进入画布时再按当前级别重算。第一次跨 zoom 7 时基准环同样只给画布里的县建。
  function cacheCountyProjection(layer) {
    const fallback = layer._project;
    const fallbackUpdate = layer._update;
    const fallbackUpdatePath = layer._updatePath;
    const fallbackContains = layer._containsPoint;
    layer._project = function () {
      const map = this._map;
      if (!map) return fallback.call(this);
      const state = countyViewState();
      if (!state) return fallback.call(this);
      // 同一步缩放里 zoomend 与 viewreset 会各投影一次，视野完全相同：第二次直接复用。
      if (!countyInView(this)) { this._atlasCulled = true; return; }
      this._atlasCulled = false;
      if (this._atlasProjectStamp === state.projection && this._atlasProjectSource === this._latlngs) return;
      if (!this._atlasProjectBase || this._atlasProjectSource !== this._latlngs) {
        this._atlasProjectBase = projectCountyRings(this, COUNTY_BASE_ZOOM);
        this._atlasProjectSource = this._latlngs;
      }
      const base = this._atlasProjectBase;
      const zoom = state.zoom;
      const origin = map.getPixelOrigin();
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
      this._atlasProjectStamp = state.projection;
      if (this._bounds.isValid() && base.length && minX <= maxX && minY <= maxY) {
        this._rawPxBounds = new L.Bounds(L.point(minX, minY), L.point(maxX, maxY));
        this._updateBounds();
      }
    };
    // 画布外的县不裁剪、不简化：_parts 留着旧值也不会被画。
    // 同一个视野里 _reset 与 _updatePaths 会各调一次 _update，裁剪范围与简化结果完全相同，
    // 记下戳记和当时的画布范围，第二次直接复用。画布范围变了（渲染器重新算过 _bounds）
    // 就必须重算，不能只看戳记。
    layer._update = function () {
      const state = countyViewState();
      if (!state) return fallbackUpdate.call(this);
      if (!countyInView(this)) { this._atlasCulled = true; return this; }
      // 同级平移只触发 _update，刚进入视野的县可能还没有本级别的投影。
      if (this._atlasProjectStamp !== state.projection || this._atlasProjectSource !== this._latlngs) {
        this._project();
      }
      this._atlasCulled = false;
      const bounds = this._renderer && this._renderer._bounds;
      const last = this._atlasUpdateBounds;
      if (this._atlasUpdateStamp === state.stamp && this._atlasUpdateSource === this._latlngs && last && bounds &&
          last.min.x === bounds.min.x && last.min.y === bounds.min.y &&
          last.max.x === bounds.max.x && last.max.y === bounds.max.y) {
        return this;
      }
      this._atlasUpdateStamp = state.stamp;
      this._atlasUpdateSource = this._latlngs;
      this._atlasUpdateBounds = bounds;
      // 先清掉上一轮留下的粗版，免得 _update 内部那次 _updatePath 拿旧几何去画。
      this._atlasDrawParts = null;
      const result = fallbackUpdate.call(this);
      // 低级别再按粗一档的容差简化一遍，只用来画；_parts 本身保持 1 像素容差，留给命中测试。
      const px = this._pxBounds;
      if (state.zoom < COUNTY_FULL_DETAIL_ZOOM && px && L.LineUtil && L.LineUtil.simplify) {
        const dim = Math.max(px.max.x - px.min.x, px.max.y - px.min.y);
        const tolerance = Math.min(COUNTY_LOW_ZOOM_SMOOTH, dim / 10);
        const parts = this._parts;
        if (tolerance > 1 && parts && parts.length) {
          const coarse = new Array(parts.length);
          for (let i = 0; i < parts.length; i++) coarse[i] = L.LineUtil.simplify(parts[i], tolerance);
          this._atlasDrawParts = coarse;
        }
      }
      return result;
    };
    // 画的时候换成粗一档的 _parts，画完立刻换回去：命中测试、悬停用的还是原来那份几何。
    layer._updatePath = function () {
      const coarse = this._atlasDrawParts;
      if (!coarse) return fallbackUpdatePath.call(this);
      const exact = this._parts;
      this._parts = coarse;
      try {
        return fallbackUpdatePath.call(this);
      } finally {
        this._parts = exact;
      }
    };
    // 画布外的县不参与命中测试：_pxBounds / _parts 是旧级别的值，拿来判命中会点错县。
    layer._containsPoint = function () {
      if (!countyInView(this)) return false;
      return fallbackContains.apply(this, arguments);
    };
  }

  // Leaflet 的 Canvas 渲染器只在 retina 时取 2 倍，高分屏（1.5 倍、3 倍）会发虚。
  // 这里按实际设备像素比取整后重写 _update，县级边界在高分屏上保持锐利；
  // 同时尺寸没变就不重设 canvas 宽高：每一步缩放／平移都重设一次，等于每一步都把
  // 整块位图重新分配并清空一遍，而内容反正由 _redraw 的 _clear 负责清。
  function crispCanvas(pane, padding) {
    const renderer = L.canvas({ pane, padding });
    const ratio = Math.max(1, Math.min(3, Math.round(window.devicePixelRatio || 1)));
    if (!renderer._update || !L.Renderer) return renderer;
    try {
      renderer._update = function () {
        if (this._map._animatingZoom && this._bounds) return;
        L.Renderer.prototype._update.call(this);
        const bounds = this._bounds;
        const container = this._container;
        const size = bounds.getSize();
        const width = ratio * size.x;
        const height = ratio * size.y;
        L.DomUtil.setPosition(container, bounds.min);
        if (container.width !== width || container.height !== height) {
          container.width = width;
          container.height = height;
        }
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
  // 画布外的那些纯属白算。地理范围不随缩放变化，按画布范围筛掉它们既省时又不会漏画。
  function cullOutsideView(renderer) {
    if (!renderer || typeof renderer._draw !== "function") return renderer;
    const fallback = renderer._draw;
    const extendRedrawBounds = renderer._extendRedrawBounds;
    const redraw = renderer._redraw;
    const initPath = renderer._initPath;
    const removePath = renderer._removePath;
    const updateStyle = renderer._updateStyle;
    const bringToFront = renderer._bringToFront;
    const bringToBack = renderer._bringToBack;
    // 画面版本号：图层增删、样式变化、叠放次序调整都算「画面变了」。
    let drawVersion = 0;
    renderer._initPath = function (layer) { drawVersion += 1; return initPath.call(this, layer); };
    renderer._removePath = function (layer) { drawVersion += 1; return removePath.call(this, layer); };
    renderer._updateStyle = function (layer) { drawVersion += 1; return updateStyle.call(this, layer); };
    if (bringToFront) renderer._bringToFront = function (layer) { drawVersion += 1; return bringToFront.call(this, layer); };
    if (bringToBack) renderer._bringToBack = function (layer) { drawVersion += 1; return bringToBack.call(this, layer); };
    // 画布外的县 _pxBounds 是旧级别的值（甚至还没算过），不能拿它算重画范围。
    renderer._extendRedrawBounds = function (layer) {
      if (layer && layer._atlasGeoBounds && !countyInView(layer)) return;
      return extendRedrawBounds.call(this, layer);
    };
    // 挂载一次会连着排两遍重画：每个要素 _addPath 时各请求一次（合并成一遍），紧接着的
    // viewreset 又整幅重画一遍。两遍画出来的东西完全一样，而每遍都要让 GPU 把整块画布
    // 重新光栅化一次（实测一百多毫秒）。视野、图层集合、样式都没变、也没有局部重画范围
    // 时，这一遍直接跳过。
    renderer._redraw = function () {
      const state = countyViewState();
      const key = (state ? state.stamp : 0) + "|" + drawVersion;
      if (!this._redrawBounds && this._atlasDrawnKey === key) {
        this._redrawRequest = null;
        return;
      }
      this._atlasDrawnKey = key;
      return redraw.call(this);
    };
    renderer._draw = function () {
      const map = this._map;
      if (!map || typeof map.getBounds !== "function") return fallback.call(this);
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
        if (!countyInView(layer)) continue;
        if (!bounds || (layer._pxBounds && layer._pxBounds.intersects(bounds))) layer._updatePath();
      }
      this._drawing = false;
      ctx.restore();
    };
    return renderer;
  }

  /* ---------- 标签避让：区域名称和线注记在屏幕上互相错开 ---------- */
  // 避让按 offsetWidth / offsetHeight 算矩形，可 Leaflet 摆 direction:"center" 的 tooltip 时
  // 用的是 toPoint(宽/2, 高/2, round)，两个半边各自取整；DOM 的实际盒子又带小数
  // （实测每条边最多差 0.8 像素）。两个标签在算出来的矩形里刚好贴住时，屏幕上可能已经
  // 压住一两个像素，所以冲突判断留两个像素余量，贴边也算打架。
  const LABEL_CLASH_GAP = 2;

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
      const labels = regionLabels.concat(contextLabels);
      // 全国视图里优先保留选中区和大区的名称。只允许小幅移动，避免跨区错标。
      if (isModernEra() && !searchView) {
        const selected = rangeKey(currentDialectNode());
        const priority = item => item.rangeId === selected ? 0 :
          ["mandarin:东北官话", "mandarin:西南官话", "mandarin:中原官话", "mandarin:兰银官话", "wu", "yue"].includes(item.rangeId) ? 1 : 2;
        labels.sort((a,b) => priority(a) - priority(b));
      }
      // 先把要参与避让的标签尺寸一次量完再统一排：量一个、写一个 transform、下一个再量，
      // 浏览器每次都要把整棵文档重排一遍。尺寸跟文字走，不随缩放变化，量过就缓存。
      labels.forEach(item => {
        // 隐藏年代 / 未勾选的标签不参与避让：既不量宽高，也不占位。
        if (item.entry && !item.entry.tipShown) { item.labelSize = null; return; }
        const tooltip = item.layer.getTooltip();
        const node = tooltip && tooltip._container;
        if (!node) { item.labelSize = null; return; }
        if (item.labelSize) return;
        if (!node.offsetWidth) { item.labelSize = null; return; }
        item.labelSize = { width: node.offsetWidth, height: node.offsetHeight };
      });
      labels.forEach(item => {
        const size = item.labelSize;
        if (!size) return;
        const tooltip = item.layer.getTooltip();
        const node = tooltip && tooltip._container;
        if (!node) return;
        const anchor = map.latLngToContainerPoint(item.latlng);
        const width = size.width;
        const height = size.height;
        const step = height + 4;
        const half = width / 2 + 12;
        const candidates = [
          [0, 0], [0, -step], [0, step], [0, -2 * step], [0, 2 * step],
          [-half, 0], [half, 0], [-half, -step], [half, -step], [-half, step], [half, step]
        ];
        // 找不到不打架的位置就隐藏标签。默认取第一个候选会让互相压住的标签全部留在屏幕上。
        let chosen = null;
        const offsets = item.layer.getLatLng ? [[0, 0], [0, 42]] : [[0, 0]];
        // 圆点被屏幕错开之后，标签要跟着同一个位移走，否则标签还指着原处。
        const shift = item.entry && item.entry.dotShift ? item.entry.dotShift : [0, 0];
        const baseX = item.base[0] + shift[0];
        const baseY = item.base[1] + shift[1];
        const nearby = item.rangeId && map.getSize().x < 760 ? [[0,0], [0,-6], [0,6]] : candidates;
        for (const candidate of searchView ? offsets : nearby) {
          const left = anchor.x + baseX + candidate[0] - width / 2;
          const top = anchor.y + baseY + candidate[1] - height / 2;
          const clash = placed.some(other =>
            left < other.right + LABEL_CLASH_GAP && left + width + LABEL_CLASH_GAP > other.left &&
            top < other.bottom + LABEL_CLASH_GAP && top + height + LABEL_CLASH_GAP > other.top);
          if (!clash) {
            chosen = candidate;
            break;
          }
        }
        node.style.visibility = chosen ? "" : "hidden";
        if (!chosen) return;
        const left = anchor.x + baseX + chosen[0] - width / 2;
        const top = anchor.y + baseY + chosen[1] - height / 2;
        tooltip.options.offset = [baseX + chosen[0], baseY + chosen[1]];
        tooltip.update();
        placed.push({ left, top, right: left + width, bottom: top + height });
      });
    }
    if (!nation) declutterPointLabels(placed);
    syncPlaceNames(placed, nation);
  }

  // 高德不可用时，沿用调查点的现代地名作定位参照。只写地名，不借用其方言归属。
  const placeNames = new Map();
  function citySites() {
    // 同名地点在不同调查中坐标可能略有出入。优先保留市级记录，每个名字只写一次。
    const cities = new Map();
    for (const p of points) {
      if (p.name.length > 3 || !["市级", "市县级概位"].includes(p.precision)) continue;
      const previous = cities.get(p.name);
      if (!previous || (previous.precision !== "市级" && p.precision === "市级")) cities.set(p.name, p);
    }
    return cities.values();
  }

  function syncPlaceNames(placed, nation) {
    const show = nation && !searchView && !isModernEra() && shell.classList.contains("basemap-failed");
    const keep = new Set();
    if (show) {
      const {x: width, y: height} = map.getSize();
      for (const point of citySites()) {
        const ll = [point.lat, point.lon];
        const {x, y} = map.latLngToContainerPoint(ll);
        const right = x + 14 * point.name.length + 15;
        if (x < 4 || right > width || y < 12 || y > height - 12) continue;
        if (placed.some(box => x - 8 < box.right && right > box.left &&
            y - 12 < box.bottom && y + 12 > box.top)) continue;
        placed.push({left: x - 14, right: right + 12, top: y - 14, bottom: y + 14});
        keep.add(point);
        if (placeNames.has(point)) continue;
        const icon = L.divIcon({className: "map-place-name", html: el("span", "", point.name),
          iconAnchor: [3, 10], iconSize: [right - x, 20]});
        placeNames.set(point, L.marker(ll, {icon, interactive: false, keyboard: false, pane: "markerPane"}).addTo(map));
      }
    }
    for (const [point, marker] of placeNames) {
      if (keep.has(point)) continue;
      marker.remove();
      placeNames.delete(point);
    }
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
    const labels = regionLabels.concat(contextLabels, dialectRangeLabels, historyRegionLabels, historyContextLabels);
    labels.forEach(item => { if (item) item.labelSize = null; });
  }

  /* ---------- 图层面板：勾选决定显示，点名称定位并高亮 ---------- */

  function addFeature(def) {
    const item = { visible: true, layers: [], group: "era", list: "legendPoints", ...def };
    const defaults = edits["layer:"+item.kind];
    if (defaults?.checked === false ||
        (item.id.startsWith("dialect:") && edits["node:"+rangeNodeId(item.id.slice(8))]?.checked === false) ||
        (item.id.startsWith("history:") && edits[item.id]?.checked === false)) item.visible = false;
    if (item.kind === "search-results" && defaults?.label) item.label = defaults.label + " " + item.label;
    item.layers.forEach(({ layer, parent }) => {
      if (parent && !parent.hasLayer(layer)) parent.addLayer(layer);
    });
    // 默认不显示的图层（「以往各年代」的全部旧证据）先记进 hiddenFeatures，
    // renderPanel 之后的 applyFeatureVisibility 走的是和手动取消完全相同的路径。
    if (item.visible === false) hiddenFeatures.add(item.id);
    features.set(item.id, item);
    return item;
  }

  // 批量改可见性（整组勾选、切换年代后统一收旧证据）时，历史要素的 display 只在最后统一写一次：
  // 一百多条旧证据逐条重写 DOM 会卡住整组操作。
  let visibilityBatch = 0;

  function setFeatureVisible(id, visible) {
    const item = features.get(id);
    if (!item) return;
    item.visible = visible;
    if (visible) hiddenFeatures.delete(id);
    else hiddenFeatures.add(id);
    syncLayerCheck(id, visible);
    if (item.displayOnly) {
      // 历史要素常驻 DOM：勾选只改 display，自动化按 [data-history] + display 核对。
      if (!visibilityBatch) applyHistoryVisibility();
    } else {
      item.layers.forEach(({ layer, parent }) => {
        if (!parent) return;
        if (visible) parent.addLayer(layer);
        else parent.removeLayer(layer);
      });
    }
    if (typeof item.onVisibility === "function") item.onVisibility(visible);
    if (item.kind === "dialect-range") {
      if (!visible && id === "dialect:" + rangeKey(currentDialectNode())) {
        selectedDialectNodeId = "";
        markDialectNode("");
        selectFeature("");
        updateDialectRangeStyles();
      }
      if (!visibilityBatch) updateCountyStyles();
    }
    // 单条改动之后，副标题的「全选 / 半选 / 全不选」要跟着重算。
    if (!visibilityBatch) syncGroupRows();
  }

  function applyFeatureVisibility() {
    visibilityBatch += 1;
    try {
      features.forEach(item => {
        if (hiddenFeatures.has(item.id)) setFeatureVisible(item.id, false);
      });
    } finally {
      visibilityBatch -= 1;
    }
    applyHistoryVisibility();
    syncGroupRows();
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
    if (item.swatchColor) {
      swatch.style.background = item.swatchColor;
    }
    if (item.swatchClass) swatch.className += " " + item.swatchClass;
    return swatch;
  }

  function buildLayerItem(item) {
    const li = el("li", "layer-item" + (item.extraClass ? " " + item.extraClass : "") + (item.inherited ? " is-earlier" : ""));
    li.dataset.layerId = item.id;
    if (item.inherited) li.dataset.earlier = "true";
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
    if (item.labelNote || item.sourceNote || item.tag || item.badge) {
      // 带「今多属」括注、来源年代或「承袭」小标签的条目允许换行，不会被省略号截掉。
      text.classList.add("has-note");
      if (item.labelNote) text.append(el("span", "legend-modern-link", item.labelNote));
      if (item.sourceNote) text.append(el("span", "legend-source-period", item.sourceNote));
      if (item.tag) text.append(el("span", "legend-lineage-tag", item.tag));
      if (item.badge) text.append(el("span", "legend-proxy-tag", item.badge));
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

  /* ---------- 图例多级菜单：年代 → 副标题 → 要素，每一级都能勾选 ---------- */

  // 每一期重绘后重建：{ key, parent, level, row, box, ids, body }。检索视图不分组，数组为空。
  let legendGroups = [];

  // 分类顺序：方言区在前，其余按类型排。
  const GROUP_ORDER = ["region", "site", "contact", "migration", "unlocated"];

  function groupRank(key) {
    const index = GROUP_ORDER.indexOf(key);
    return index < 0 ? GROUP_ORDER.length : index;
  }

  function groupLabel(key) {
    return copyGroup(key, HISTORY_KIND[key] || key);
  }

  function groupCountText(count) {
    return copyGroup("count", "{count} 条").replace("{count}", String(count));
  }

  function groupAriaLabel(label, count) {
    return copyGroup("toggle", "勾选或取消整组：{group}（{count} 条）")
      .replace("{group}", label)
      .replace("{count}", String(count));
  }

  // 节点行：折叠箭头（可选）+ 复选框 + 名称 + 条数。条数写在 data-count 里由 CSS 显示，
  // 这样 textContent 仍然只有节点名，自动化和读屏各取所需。
  function buildGroupRow(key, label, ids, options = {}) {
    const row = el("div", "layer-group");
    row.dataset.group = key;
    if (options.parent) row.dataset.parent = options.parent;
    row.dataset.level = String(options.level || 2);
    const box = el("input", "layer-group-check");
    box.type = "checkbox";
    const name = el("span", "layer-group-name", label);
    const labelNode = el("label", "layer-group-label");
    labelNode.append(box, name);
    const entry = {
      key, label, parent: options.parent || "", level: options.level || 2,
      row, box, ids: ids.slice(), body: options.body || null, collapsed: Boolean(options.collapsed)
    };
    if (entry.body) {
      const caret = el("button", "layer-node-caret");
      caret.type = "button";
      caret.setAttribute("aria-label", copyText("map.collapseLabel", "收起") + "：" + label);
      caret.addEventListener("click", () => setNodeCollapsed(entry, !entry.collapsed));
      row.append(caret);
    }
    row.append(labelNode);
    box.addEventListener("change", () => {
      // 勾上一层节点时把它展开，读者马上看到下面勾上了什么。
      if (entry.body && box.checked) setNodeCollapsed(entry, false);
      setGroupVisible(key, box.checked);
    });
    legendGroups.push(entry);
    if (entry.body) setNodeCollapsed(entry, entry.collapsed);
    return row;
  }

  function setNodeCollapsed(entry, collapsed) {
    entry.collapsed = collapsed;
    if (entry.body) entry.body.hidden = collapsed;
    const caret = entry.row.querySelector(".layer-node-caret");
    if (caret) {
      caret.setAttribute("aria-expanded", String(!collapsed));
      caret.setAttribute("aria-label", (collapsed ? "展开" : "收起") + "：" + entry.label);
    }
    entry.row.classList.toggle("is-collapsed", collapsed);
  }

  // 组内状态只看能勾的条目：禁用项（位置待考这类没有图形可画的）不参与，组内一个能勾的都没有时整组禁用。
  function groupState(group) {
    const members = group.ids.map(id => features.get(id)).filter(Boolean);
    const selectable = members.filter(item => !item.disabled);
    const checked = selectable.filter(item => item.visible).length;
    const empty = selectable.length === 0;
    return {
      members, selectable, checked, empty,
      all: !empty && checked === selectable.length,
      partial: !empty && checked > 0 && checked < selectable.length
    };
  }

  function syncGroupRows() {
    legendGroups.forEach(group => {
      const state = groupState(group);
      group.box.disabled = state.empty;
      group.box.checked = state.all;
      group.box.indeterminate = state.partial;
      group.row.classList.toggle("is-partial", state.partial);
      group.row.classList.toggle("is-empty", state.empty);
      const count = groupCountText(state.members.length);
      if (group.row.dataset.count !== count) group.row.dataset.count = count;
      group.box.setAttribute("aria-label", groupAriaLabel(group.label, state.members.length));
    });
  }

  // 整组勾选 / 取消：逐条走 setFeatureVisible，和手动勾选完全同一条路径。
  function setGroupVisible(key, visible) {
    const group = legendGroups.find(entry => entry.key === key);
    if (!group) return 0;
    let changed = 0;
    visibilityBatch += 1;
    try {
      group.ids.forEach(id => {
        const item = features.get(id);
        if (!item || item.disabled || item.visible === visible) return;
        setFeatureVisible(id, visible);
        changed += 1;
      });
    } finally {
      visibilityBatch -= 1;
    }
    applyHistoryVisibility();
    syncGroupRows();
    return changed;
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
    return [legendCounty, legendPoints, legendDialects, legendTree, legendBase,
      shell.classList.contains("show-results") ? null : document.getElementById("modelLayer")].filter(Boolean);
  }

  // 面板里此刻真正能勾的图层。禁用项（位置待考这类没有图形可画的条目）点了也没有反应，
  // 所以既不参与全选也不参与反选；「以往各年代」的旧证据同样排除在外——
  // 点一次全选不能把上百条旧证据全打开。
  function selectableLayerItems() {
    const rows = [];
    panelLists().forEach(list => {
      if (list.hidden) return;
      list.querySelectorAll(".layer-item:not(.is-earlier)").forEach(node => {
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
    visibilityBatch += 1;
    try {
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
    } finally {
      visibilityBatch -= 1;
    }
    applyHistoryVisibility();
    syncGroupRows();
    syncSelectionTools();
    updateCountyStyles();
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
      if (edits["button:"+id]?.hidden) button.classList.add("editor-hidden");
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

  /* ---------- 近现代图例：大区 → 方言区 → 方言片 三级树 ---------- */

  // 点方言节点（大区 / 区 / 片）时的高亮只落在我们自己的行上，用单独的类名，
  // 免得和图层的 .is-selected 混在一起，被「全选 / 反选」的验收当成图层条目。
  function markDialectNode(id) {
    if (!legendDialects) return;
    legendDialects.querySelectorAll("[data-dialect-node]").forEach(node => {
      node.classList.toggle("is-dialect-selected", Boolean(id) && node.dataset.dialectNode === id);
    });
  }

  function focusDialectNode(id, options) {
    // 点方言节点时清掉图层的选中态：两套高亮同时亮着会让人以为选中了两个东西。
    selectFeature("");
    const key = "dialect:" + rangeKey(dialectIndex.nodes.get(id));
    if (hiddenFeatures.has(key)) setFeatureVisible(key, true);
    if (!countyEnabled && options.scale === "county") setFeatureVisible("county", true);
    markDialectNode(id);
    return selectDialectNode(id, options);
  }

  // 可折叠的方言节点：折叠箭头挂在 head 上（大区放在勾选框之后，区放在名称之前），
  // body 默认收起，所以默认图例高度和扁平版一样，读者想看方言片再自己展开。
  function buildDialectFold(node, head, body, options = {}) {
    const caret = el("button", "layer-node-caret dialect-node-caret");
    caret.type = "button";
    caret.setAttribute("aria-label", `${copyText("map.collapseLabel", "收起")}：${node.name}`);
    const setCollapsed = collapsed => {
      body.hidden = collapsed;
      caret.setAttribute("aria-expanded", String(!collapsed));
      caret.setAttribute("aria-label", (collapsed ? "展开" : "收起") + "：" + node.name);
      head.classList.toggle("is-collapsed", collapsed);
    };
    caret.addEventListener("click", () => setCollapsed(!body.hidden));
    if (options.caretFirst) head.prepend(caret);
    else head.append(caret);
    setCollapsed(options.collapsed !== false);
    return { body, caret, setCollapsed };
  }

  // 片条目：色块 + 片名。0 干净县的片保留名称但置灰；图例不写证据等级与不着色的原因。
  function buildBranchItem(node, index) {
    const clean = index.branchClean.get(node.id) || 0;
    const empty = clean === 0;
    const li = el("li", "branch-item" + (empty ? " is-empty" : ""));
    li.dataset.branchId = node.id;
    const name = el("button", "branch-name");
    name.type = "button";
    name.dataset.dialectNode = node.id;
    const swatch = el("i", "legend-swatch branch-swatch");
    const color = index.branchColors.get(node.id);
    if (color) swatch.style.background = color;
    else swatch.classList.add("is-none");
    name.append(swatch, el("span", "branch-text", node.name));
    name.addEventListener("click", () => focusDialectNode(node.id, { fit: true, scale: "county" }));
    li.append(name);
    return li;
  }

  function buildDialectArea(area, branches, index) {
    const wrap = el("div", "dialect-node dialect-area");
    wrap.dataset.node = area.id;
    const head = el("div", "dialect-node-head");
    const name = el("button", "dialect-node-name", area.name);
    name.type = "button";
    name.dataset.dialectNode = area.id;
    name.addEventListener("click", () => focusDialectNode(area.id, { fit: true, scale: "county" }));
    head.append(name);
    wrap.append(head);
    if (!branches.length) {
      // 不细分到片的大区：方言区就是这一支的叶子，不给箭头。
      head.classList.add("is-leaf");
      return wrap;
    }
    const list = el("ul", "branch-list");
    branches.forEach(branch => list.append(buildBranchItem(branch, index)));
    const body = el("div", "dialect-node-body");
    body.append(list);
    wrap.append(body);
    // 折叠器挂在节点上：子树被缓存复用时要能把它按「刚建好」的默认状态收回。
    wrap.__atlasFold = buildDialectFold(area, head, body, { caretFirst: true });
    return wrap;
  }

  // 方言区 / 方言片这一层只依赖 atlas、索引与文案，跟时期、图层条目都无关；
  // renderPanel 每次切期、每次语料到达都要重画整棵图例树，这里把建好的子树按大区缓存下来，
  // 外面那层跟着图层条目走的行照旧重建。切期时不再销毁 / 重建四百多个节点和一百多个监听器。
  const dialectAreaCache = { index: null, copyVersion: -1, groups: new Map() };

  function dialectAreaBodies(index) {
    if (dialectAreaCache.index === index && dialectAreaCache.copyVersion === copyVersion) {
      return dialectAreaCache.groups;
    }
    const groups = new Map();
    atlas.nodes.filter(node => node.level === "group").forEach(group => {
      const scoped = BRANCH_COLOR_GROUPS.has(group.groupId);
      const areas = (group.childIds || []).filter(id => edits["node:"+id]?.legend !== false).map(id => index.nodes.get(id)).filter(Boolean)
        .map(area => ({
          area,
          branches: scoped
            ? (area.childIds || []).map(id => index.nodes.get(id)).filter(Boolean)
                .filter(branch => !BRANCH_PLACEHOLDERS.has(branch.id) && edits["node:"+branch.id]?.legend !== false)
            : []
        }))
        // 子级全空的节点不显示。
        .filter(entry => !scoped || entry.branches.length);
      if (!areas.length) return;
      if (splitMandarin && group.groupId === "mandarin") {
        for (const {area, branches} of areas) {
          const body = el("div", "dialect-node-body");
          const list = el("ul", "branch-list");
          branches.forEach(branch => list.append(buildBranchItem(branch, index)));
          body.append(list);
          groups.set(rangeKey(area), {body, folds:[], scoped:true});
        }
        return;
      }
      const body = el("div", "dialect-node-body");
      const folds = [];
      areas.forEach(entry => {
        const wrap = buildDialectArea(entry.area, entry.branches, index);
        if (wrap.__atlasFold) folds.push(wrap.__atlasFold);
        body.append(wrap);
      });
      groups.set(group.groupId, { body, folds, scoped });
    });
    dialectAreaCache.index = index;
    dialectAreaCache.copyVersion = copyVersion;
    dialectAreaCache.groups = groups;
    return groups;
  }

  // 图例里的方言树：开关在最上面，下面是大区（沿用原有的图层条目，勾选与全选 / 反选照旧可用），
  // 大区展开是方言区，官话八区与晋语的方言区再展开是方言片；其余大区只到大区 + 方言区两级。
  function renderDialectTree(items) {
    if (!legendDialects) return;
    legendDialects.replaceChildren();
    branchToggleBox = null;
    branchToggleWrap = null;
    branchToggleKey = "";
    branchFolds = [];
    if (!items.length) {
      legendDialects.hidden = true;
      return;
    }
    legendDialects.hidden = false;
    const index = ensureDialectIndex();
    if (!index) {
      const list = el("ul", "layer-list");
      items.forEach(item => list.append(buildLayerItem(item)));
      legendDialects.append(list);
      return;
    }

    if (edits["layer:dialect-range"]?.label) {
      legendDialects.append(el("strong","editor-layer-title",copyLayer("dialect-range").label));
    }
    const toggle = el("div", "dialect-branch-toggle");
    const box = el("input", "dialect-branch-check");
    box.type = "checkbox";
    box.id = "legendBranchColor";
    box.checked = branchColoring;
    const label = el("label", "dialect-branch-label");
    label.htmlFor = box.id;
    label.append(el("span", "dialect-branch-text", copyText("map.branchColorLabel", "按方言片着色")));
    box.addEventListener("change", () => setBranchColoring(box.checked));
    toggle.append(
      box,
      label,
      el("p", "dialect-branch-hint", copyText("map.branchColorHint", "放大到县级尺度后，按方言片着色才生效"))
    );
    branchToggleBox = box;
    branchToggleWrap = toggle;
    legendDialects.append(toggle, contactControl());
    syncContact();

    const byGroup = new Map(items.map(item => [item.id.replace(/^dialect:/, ""), item]));
    const tree = el("div", "dialect-tree");
    legendDialects.append(tree);
    const cachedGroups = dialectAreaBodies(index);

    const topNodes = atlas.nodes.filter(node => node.level === "group").flatMap(group =>
      splitMandarin && group.groupId === "mandarin"
        ? mandarinRanges.map(f => index.nodes.get(rangeNodeId(f.properties.id))) : [group]);
    topNodes.forEach(group => {
      const key = rangeKey(group);
      const item = byGroup.get(key);
      if (!item) return;
      const cached = item.extraClass?.includes("county-only") ? null : cachedGroups.get(key);
      const wrap = el("div", "dialect-node");
      wrap.dataset.node = group.id;
      const list = el("ul", "layer-list dialect-group-list");
      const row = buildLayerItem(item);
      list.append(row);
      wrap.append(list);
      if (cached) {
        // 复用的子树要回到「刚建好」的状态：区级折叠全部收起，方言节点高亮清空。
        cached.folds.forEach(fold => fold.setCollapsed(true));
        cached.body.querySelectorAll(".is-dialect-selected").forEach(node => {
          node.classList.remove("is-dialect-selected");
        });
        wrap.append(cached.body);
        row.classList.add("has-caret");
        const fold = buildDialectFold(group, row, cached.body);
        if (cached.scoped) branchFolds.push({ groupId: group.groupId, setCollapsed: fold.setCollapsed });
      }
      tree.append(wrap);
    });

    legendDialects.append(
      el("p", "layer-note dialect-tree-note",
        copyText("map.branchTreeNote", "官话八区按县市记录合并示意。放大后可查看官话和晋语的方言片。"))
    );
    syncBranchToggle();
  }

  function renderPanel() {
    legendGroups = [];
    if (legendCounty) legendCounty.replaceChildren();
    if (legendDialects) legendDialects.replaceChildren();
    if (legendTree) legendTree.replaceChildren();
    legendPoints.replaceChildren();
    legendBase.replaceChildren();
    legendNote.hidden = true;
    legendNote.textContent = "";
    if (unlocatedNote) {
      unlocatedNote.hidden = true;
      unlocatedNote.textContent = "";
    }
    const buckets = { legendCounty: [], legend: [], legendTree: [], legendPoints: [], legendBase: [] };
    features.forEach(item => {
      const id = item.id.startsWith("dialect:") ? "node:"+rangeNodeId(item.id.slice(8)) : item.id;
      if (edits[id]?.legend === false || edits["layer:"+item.kind]?.legend === false) return;
      (buckets[item.list] || buckets.legendPoints).push(item);
    });
    const fillFlat = (node, list) => {
      if (!node) return;
      list.forEach(item => node.append(buildLayerItem(item)));
      node.hidden = !list.length;
    };
    fillFlat(legendCounty, buckets.legendCounty);
    fillFlat(legendPoints, buckets.legendPoints);
    fillFlat(legendBase, buckets.legendBase);
    renderDialectTree(buckets.legend);
    renderHistoryTree(buckets.legendTree);
    comparison?.syncLegend();
    if (!searchView && isModernEra() && atlas) {
      const countyOnly = atlas.meta.legend.filter(item => !item.hasRange);
      if (countyOnly.length) {
        legendNote.hidden = false;
        legendNote.textContent = copyText("map.countyOnlyNote", COPY_FALLBACK.map.countyOnlyNote);
      }
    }
    renderUnlocatedNote();
    syncGroupRows();
    syncSelectionTools();
  }

  // 历史要素的多级菜单：本年代 → 5 类副标题 → 要素；以往各年代 → 每个年代一节 → 5 类副标题 → 要素。
  // 子级全空的节点不显示。
  function renderHistoryTree(items) {
    if (!legendTree) return;
    if (!items.length) {
      legendTree.hidden = true;
      return;
    }
    legendTree.hidden = false;
    const current = items.filter(item => !item.inherited);
    const byPeriod = new Map();
    items.filter(item => item.inherited).forEach(item => {
      if (!byPeriod.has(item.sourceIndex)) byPeriod.set(item.sourceIndex, []);
      byPeriod.get(item.sourceIndex).push(item);
    });
    if (current.length) {
      const wrap = el("div", "layer-node");
      wrap.dataset.node = "current";
      const body = el("div", "layer-node-body");
      wrap.append(
        buildGroupRow("current", copyGroup("current", "本年代"), current.map(item => item.id), { level: 1, body }),
        body
      );
      appendKindGroups(body, "current", current, 2);
      legendTree.append(wrap);
    }
    if (byPeriod.size) {
      const wrap = el("div", "layer-node");
      wrap.dataset.node = "earlier";
      const body = el("div", "layer-node-body");
      const ids = [];
      byPeriod.forEach(list => list.forEach(item => ids.push(item.id)));
      wrap.append(
        buildGroupRow("earlier", copyGroup("earlier", "以往各年代"), ids, { level: 1, body, collapsed: true }),
        body
      );
      [...byPeriod.keys()].sort((a, b) => a - b).forEach(sourceIndex => {
        const list = byPeriod.get(sourceIndex);
        const periodKey = `earlier:${periods[sourceIndex].id}`;
        const node = el("div", "layer-node layer-node--period");
        const nodeBody = el("div", "layer-node-body");
        node.append(
          buildGroupRow(periodKey, periods[sourceIndex].name, list.map(item => item.id), {
            level: 2, parent: "earlier", body: nodeBody, collapsed: true
          }),
          nodeBody
        );
        appendKindGroups(nodeBody, periodKey, list, 3);
        body.append(node);
      });
      legendTree.append(wrap);
    }
  }

  function appendKindGroups(body, prefix, items, level) {
    const kinds = new Map();
    items.forEach(item => {
      const key = item.groupKey || "";
      if (!kinds.has(key)) kinds.set(key, []);
      kinds.get(key).push(item);
    });
    [...kinds.keys()].sort((a, b) => groupRank(a) - groupRank(b)).forEach(kind => {
      const list = kinds.get(kind);
      // 副标题默认收起：一个年代动辄几十条资料，全摊开时整块图例只剩条目，
      // 读者要先点箭头才看得到具体是哪几条。勾上整组时照旧自动展开。
      // 收起只影响图例：图层显示只看勾选，不看折叠。
      const kindBody = el("div", "layer-node-body");
      const ul = el("ul", "layer-list");
      list.forEach(item => ul.append(buildLayerItem(item)));
      kindBody.append(ul);
      body.append(
        buildGroupRow(`${prefix}:${kind}`, groupLabel(kind), list.map(item => item.id), {
          level, parent: prefix, body: kindBody, collapsed: true
        }),
        kindBody
      );
    });
  }

  // 本年代有几条位置待考、地图上画不出来：只提示读者去检索列表里查。
  function renderUnlocatedNote() {
    if (!unlocatedNote) return;
    const period = periods[currentPeriod];
    const own = period && Array.isArray(period.own) ? period.own : [];
    const count = isModernEra() || searchView
      ? 0
      : own.filter(id => {
        const item = recordIndex.get(id);
        return Boolean(item) && item.record.kind === "unlocated";
      }).length;
    const text = count
      ? copyText("map.unlocatedNote", COPY_FALLBACK.map.unlocatedNote).replace("{count}", String(count))
      : "";
    unlocatedNote.textContent = text;
    unlocatedNote.hidden = !text;
  }

  // 本年代自己没有资料的年代（目前只有元）：地图中央给一块占位说明，
  // 不再沿用上一期的画面，也不假装有东西可画。
  function renderEmptyPeriodNote() {
    if (!emptyPeriodNote) return;
    const period = periods[currentPeriod];
    const own = period && Array.isArray(period.own) ? period.own : [];
    const show = !searchView && !isModernEra() && own.length === 0;
    emptyPeriodNote.hidden = !show;
    if (!show) {
      emptyPeriodNote.replaceChildren();
      return;
    }
    emptyPeriodNote.replaceChildren(
      el("strong", "map-empty-title", copyText("map.emptyPeriodTitle", COPY_FALLBACK.map.emptyPeriodTitle)),
      el("span", "map-empty-hint", copyText("map.emptyPeriodHint", COPY_FALLBACK.map.emptyPeriodHint))
    );
  }

  /* ---------- 历史地理：按期重建，区域和名录不生成资料点 ---------- */

  const HISTORY_KIND = { region: "文献区域", site: "城址", contact: "接触带", migration: "迁徙方向", unlocated: "待考" };
  const HISTORY_COLORS = ["#397c77", "#b55b32", "#92618d"];
  let historyPopup = null;

  function eraIndexOfRecord(record) {
    const item = recordIndex.get(record.id);
    if (item) return item.eraIndex;
    const index = periodEraIndex(periods[currentPeriod]);
    return index < 0 ? data.eras.length - 1 : index;
  }

  // 「来自：西汉（扬雄《方言》成书）」——年代名 + 记录自带 date 串里的出处括注。
  function sourcePeriodNote(record) {
    const periodName = recordPeriodName(record.id);
    if (!periodName) return "";
    const date = String(record.date || "").trim();
    const match = /（([^（）]+)）\s*$/.exec(date);
    const detail = match ? match[1] : date;
    if (!detail || detail === periodName) {
      return copyText("map.sourcePeriodPlain", "来自：{period}").replace("{period}", periodName);
    }
    return copyText("map.sourcePeriodNote", "来自：{period}（{detail}）")
      .replace("{period}", periodName)
      .replace("{detail}", detail);
  }

  // 承袭链只做文字：当前节点加粗，其余可点击跳到那条记录自己的年代。
  function appendLineageRow(meta, record) {
    const chain = lineageChains.get(record.id);
    if (!chain || chain.length < 2) return;
    const value = el("dd", "history-lineage");
    chain.forEach((id, index) => {
      if (index) value.append(el("span", "history-lineage-arrow", " → "));
      const entry = recordIndex.get(id);
      if (!entry) return;
      const text = `${recordDisplayName(entry.record)}（${recordPeriodName(id) || ""}）`;
      if (id === record.id) {
        value.append(el("strong", "history-lineage-current", text));
        return;
      }
      const button = el("button", "history-lineage-link", text);
      button.type = "button";
      button.dataset.history = id;
      button.addEventListener("click", () => focusHistory(id));
      value.append(button);
    });
    meta.append(el("dt", "history-lineage-label", copyText("map.lineageLabel", "承袭")), value);
  }

  // 「承袭关系」一行：只列上屏的强、中两档边，每条边一行。
  // 前身 = 这条记录承袭自的更早记录；后继 = 承袭它的更晚记录。名字可点，跳到那条记录自己的年代。
  function appendContinuityRow(meta, record) {
    const edges = continuityEdges.get(record.id);
    if (!edges || !edges.length) return;
    const ordered = edges.slice().sort((left, right) => {
      if (left.role !== right.role) return left.role === "predecessor" ? -1 : 1;
      return (recordPeriodIndex.get(left.other) ?? 0) - (recordPeriodIndex.get(right.other) ?? 0);
    });
    const value = el("dd");
    ordered.forEach(edge => {
      const entry = recordIndex.get(edge.other);
      if (!entry) return;
      const line = el("div", "history-lineage");
      line.append(el("span", "history-lineage-arrow", edge.role === "predecessor"
        ? copyText("map.continuityPredecessorLabel", "前身")
        : copyText("map.continuitySuccessorLabel", "后继")));
      const button = el("button", "history-lineage-link",
        `${recordDisplayName(entry.record)}（${recordPeriodName(edge.other) || ""}）`);
      button.type = "button";
      button.dataset.history = edge.other;
      button.addEventListener("click", () => focusHistory(edge.other));
      line.append(button);
      line.append(el("strong", "history-lineage-current", continuityGradeText(edge.grade)));
      value.append(line);
    });
    if (!value.childElementCount) return;
    const heading = comparison?.active ? "原图关联" : copyText("map.continuityLabel", "承袭关系");
    meta.append(el("dt", "history-lineage-label", heading), value);
  }

  function historyContent(record, word) {
    // 气泡写记录自己所属的时期：累积模式下当前时期可能已经走到后面去了。
    const era = data.eras[eraIndexOfRecord(record)];
    const card = el("article", "point-popup history-card");
    card.dataset.kind = "historical";
    card.dataset.history = record.id;
    card.dataset.geometry = record.kind;
    // 检索结果已有完整引文和来源。保留检索卡片，地图点选才用短标题。
    const brief = (!word || word.record) && comparison?.summary(record);
    const title = brief ? [recordPeriodName(record.id), brief.name].join(" · ")
      : [word?.era || era.name, record.date, HISTORY_KIND[record.kind]].join("，");
    card.append(el("p", "popup-kind", title));
    // 标题优先写方言区名；范围按当时政区示意的记录另起一行写明。
    card.append(el("h4", "", brief ? brief.text : recordDisplayName(record)));
    if (word) card.append(el("strong", "", [word.concept, word.form].filter(Boolean).join("，")));
    const meta = el("dl", "popup-meta");
    const row = (key, value) => meta.append(el("dt", "", key), el("dd", "", value));
    row("原称", record.original);
    // 范围按当时政区示意的记录不写「精度」行；范围怎么取的不在弹窗里解释。
    if (!isProxyRecord(record)) row("精度", record.precision);
    // 「今多属」只写今日构成，不带任何说明句。
    const modern = modernLink(record.id);
    if (modern) {
      const value = el("dd", `history-modern-link history-modern-link--${modern.level}`);
      value.textContent = modern.today.join("、");
      meta.append(el("dt", "history-modern-link-label", copyText("map.modernLinkLabel", "今多属")), value);
    }
    // 「模型概率」只跟在「今多属」后面，只写数值。
    const prob = modernProb(record.id);
    if (prob) {
      const value = el("dd", "history-modern-link");
      value.textContent = prob.top.slice(0, 3)
        .map(item => item[0] + " " + (item[1] * 100).toFixed(1) + "%").join("、");
      meta.append(el("dt", "history-modern-link-label", copyText("map.modernProbLabel", "模型概率")), value);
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
    if (edits["history:"+record.id]?.note) row("补充说明", edits["history:"+record.id].note);
    if (record.direction) row("方向", record.direction);
    const refs = el("dd");
    record.sources.forEach(key => {
      const [name, url] = data.sources[key];
      const link = sourceLink(url);
      link.textContent = name;
      refs.append(link);
    });
    meta.append(el("dt", "", "来源"), refs);
    // 来源年代：这条记录是哪一年代的证据，读者从哪一期打开都写得明明白白。
    const source = sourcePeriodNote(record);
    if (source) meta.append(el("dt", "history-source-period-label", ""), el("dd", "history-source-period", source));
    // 承袭链只写文字，不画祖先几何（相邻阶段多边形重叠 16–100%，画出来会糊成一片）。
    appendLineageRow(meta, record);
    // 「承袭关系」是另一套口径（跨时期延续），单独一行，不动上面的承袭链。
    appendContinuityRow(meta, record);
    // 只有画不上图的记录写一句状态；能上图的不写任何说明。
    const note = record.coordinates ? null : el("p", "popup-note", "地点待考");
    if (brief) {
      if (word?.date) card.append(el("p", "history-date", word.date));
      const details = el("details", "history-details");
      details.append(el("summary", "", "地名和出处"), meta);
      if (note) details.append(note);
      details.addEventListener("toggle", () => {
        if (historyPopup?.isOpen() && card.isConnected) historyPopup.update();
      });
      card.append(details);
    } else {
      card.append(meta);
      if (note) card.append(note);
    }
    return card;
  }

  function inspectHistory(record, location, word) {
    if (map) map.closePopup();
    historyList.replaceChildren();
    const content = historyContent(record, word);
    if (!map || !record.coordinates) {
      const close = el("button", "detail-close", "×");
      close.type = "button";
      close.setAttribute("aria-label", "关闭文献详情");
      close.addEventListener("click", () => {
        historyList.hidden = true;
        historyList.replaceChildren();
      });
      historyList.append(close, content);
      historyList.hidden = false;
      historyList.scrollTop = 0;
      notifySelection("history", record.id);
      return;
    }
    historyList.hidden = true;
    const site = record.kind === "site";
    const inset = topInset(true);
    const below = bottomInset();
    if (!location) {
      // 仅显式选择资料时定位。切换时期绝不调整视野。
      // 区域用平滑后的多部件坐标，fitBounds / getCenter 只认扁平点串。
      const flat = site ? record.coordinates : flattenGeometry(recordGeometry(record));
      if (site) map.setView(record.coordinates, 9, { animate: false });
      else map.fitBounds(flat, {
        paddingTopLeft: [28, inset], paddingBottomRight: [28, below], maxZoom: 8, animate: false
      });
      location = site ? record.coordinates : L.latLngBounds(flat).getCenter();
    }
    historyPopup = L.popup({...popupLayout(), offset: [0, -6]}).setLatLng(location).setContent(content).openOn(map);
    // 上面 setView / fitBounds 已经触发过一次 zoomend：那一次聚合时气泡还没开，
    // 这条记录可能已经被并进聚合圆。气泡开出来之后再对一次账，把它放回图上。
    updateHistorySiteClusters();
    notifySelection("history", record.id);
  }

  // 文献区域的投影按参考级别缓存一次。区域顶点涨到上千个之后，每一步缩放再让每个顶点
  // 过一次 GCJ-02 偏移太贵；Web Mercator 对级别是纯线性的，缓存之后每步只需乘 2^zoom。
  // 做法与县级图层相同，区别只在平滑边界异步换上之后，缓存与缓存键要一起作废重算。
  const REGION_BASE_ZOOM = 0;

  function cacheRegionProjection(layer) {
    const fallback = layer._project;
    layer._project = function () {
      const map = this._map;
      if (!map) return fallback.call(this);
      if (!this._atlasProjectBase || this._atlasProjectSource !== this._latlngs) {
        this._atlasProjectBase = projectCountyRings(this, REGION_BASE_ZOOM);
        this._atlasProjectSource = this._latlngs;
        this._atlasProjectKey = "";
      }
      const zoom = map.getZoom();
      const origin = map.getPixelOrigin();
      // 同一步缩放里 zoomend 与 viewreset 会各投影一次，级别与原点完全相同：第二次直接复用。
      const key = `${zoom}|${origin.x}|${origin.y}`;
      if (this._atlasProjectKey === key) return;
      this._atlasProjectKey = key;
      const base = this._atlasProjectBase;
      const scale = Math.pow(2, zoom - REGION_BASE_ZOOM);
      const rings = new Array(base.length);
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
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

  // 只建图层、不上图：历史要素常驻 DOM，显示与否由 applyHistoryVisibility 改 display。
  function drawHistory(record, color) {
    const { kind, coordinates } = record;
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
      layer = L.polygon(recordGeometry(record), {
        ...options, pane: "regionsPane", className: "region-shape history-area", color
      });
      cacheRegionProjection(layer);
    } else {
      layer = L.polyline(coordinates, {
        ...options, pane: "contextPane", className: move ? "migration-line" : "history-belt", smoothFactor: 0
      });
    }
    const tooltip = site ? "history-site-label" : region ? "region-label" : "map-note";
    const base = site ? [0, -17] : [0, -6];
    // 常驻标签只写名称，现代归属留在图例和详情中。
    const tip = el("span", "", mapRecordName(record));
    layer.bindTooltip(tip, { permanent: true, direction: "center", className: tooltip, pane: "labelsPane", offset: base });
    // 区域标签锚点：绑定时就写进 tooltip，避让用的锚点（mountHistory）取的是同一个点。
    const anchor = region ? regionLabelLatLng(record) : null;
    if (anchor) layer.getTooltip().setLatLng(anchor);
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
    return { layers: drawn, labels, main: layer, geometry: region ? recordGeometry(record) : null };
  }

  function historySwatchClass(kind) {
    return kind === "region" ? "history-region-swatch" : `history-${kind}`;
  }

  function historyColor(record) {
    if (record.kind !== "region") return "";
    if (edits["history:"+record.id]?.color) return edits["history:"+record.id].color;
    const index = regionColorIndex.get(record.id) || 0;
    return HISTORY_COLORS[index % HISTORY_COLORS.length];
  }

  // 图层常驻 DOM 但处于 display:none 时，Leaflet 每次缩放照样投影重建。
  // 跳过这一步，勾选显示时再补一次重画，缩放就不必为看不见的图层买单。
  function skipWhenHidden(layer, entry) {
    if (!layer || typeof layer._project !== "function" || typeof layer._update !== "function") return;
    const project = layer._project;
    const update = layer._update;
    layer._project = function () {
      if (!entry.shown) { this._atlasStale = true; return; }
      this._atlasStale = false;
      project.call(this);
    };
    layer._update = function () {
      if (!entry.shown) { this._atlasStale = true; return; }
      if (this._atlasStale) {
        this._atlasStale = false;
        project.call(this);
      }
      update.call(this);
    };
    layer._reset = function () {
      if (!entry.shown) { this._atlasStale = true; return; }
      this._atlasStale = false;
      project.call(this);
      update.call(this);
    };
  }

  // 常驻 tooltip 自己订阅了 Leaflet 的 zoom / viewreset，每一格都要走一次 _setPosition，
  // 里面读 offsetWidth / offsetHeight 逼浏览器把整棵文档重排一遍。隐藏年代（未勾选 /
  // 非本年代）的标签是 display:none，读出来的宽高恒为 0，纯粹白读；一百多个这样的标签
  // 叠起来就是整合后缩放翻倍的大头。按 entry.tipShown 跳过，重新显示时再补排一次。
  function skipTooltipWhenHidden(tooltip, entry) {
    if (!tooltip || typeof tooltip._updatePosition !== "function") return;
    if (tooltip.__atlasHiddenSkip) return;
    tooltip.__atlasHiddenSkip = true;
    const update = tooltip._updatePosition;
    tooltip._updatePosition = function () {
      if (!entry.tipShown) return;
      update.call(this);
    };
  }

  /* ---------- 历史要素：全部记录建一次，按期切换显示 ---------- */

  const historyEntries = new Map();
  let historyMounted = false;
  // 历史标签与方言分区标签各存一份，切换时期时按需合成 regionLabels / contextLabels。
  const historyRegionLabels = [];
  const historyContextLabels = [];
  let dialectRangeLabels = [];

  function syncLabelSets() {
    const reconLabels = (window.atlasReconstruction && window.atlasReconstruction.labels) || [];
    regionLabels = (comparison?.labels || []).concat(reconLabels, dialectRangeLabels, historyRegionLabels);
    contextLabels = historyContextLabels.slice();
  }

  function buildHistoryEntries() {
    if (historyEntries.size || !map) return;
    recordIndex.forEach(({ record }, id) => {
      const color = historyColor(record);
      const drawn = drawHistory(record, color);
      if (!drawn) return;
      const entry = {
        id, record, color,
        layers: drawn.layers, labels: drawn.labels, main: drawn.main,
        geometry: drawn.geometry,
        shown: false,
        tipShown: false
      };
      entry.layers.forEach(item => skipWhenHidden(item.layer, entry));
      skipTooltipWhenHidden(entry.main.getTooltip && entry.main.getTooltip(), entry);
      historyEntries.set(id, entry);
    });
  }

  // 平滑边界是异步取回来的：已经建好的历史区域按新坐标原地换掉，
  // 图层对象、data-history、图例条目和勾选状态都不动。
  function refreshHistoryGeometry() {
    if (!map || !historyMounted) return;
    let changed = false;
    historyEntries.forEach(entry => {
      if (entry.record.kind !== "region") return;
      const geometry = recordGeometry(entry.record);
      if (!geometry || geometry === entry.geometry) return;
      entry.geometry = geometry;
      entry.main.setLatLngs(geometry);
      // 常驻标签的坐标是绑定那一刻取的，换边界之后要跟着挪。
      const tip = entry.main.getTooltip && entry.main.getTooltip();
      if (tip && typeof entry.main.getCenter === "function") {
        tip.setLatLng(regionLabelAnchor(entry.record, entry.main));
      }
      changed = true;
    });
    if (!changed) return;
    // 标签避让用的锚点同样按新边界重算。
    comparison?.invalidate();
    mountHistory();
    applyHistoryVisibility();
    scheduleDeclutter();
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
        // aria-label 带上来源年代：旧证据叠加上来时读屏也能听出它是哪个年代留下的。
        const parts = [mapRecordName(entry.record), HISTORY_KIND[entry.record.kind], entry.record.date];
        const source = recordPeriodName(entry.record.id);
        if (source) parts.push("来自" + source);
        node.setAttribute("aria-label", parts.join("，"));
      }
      entry.labels.forEach(item => {
        const isRegion = entry.record.kind === "region";
        const latlng = isRegion
          ? regionLabelAnchor(entry.record, item.layer)
          : item.layer.getLatLng ? item.layer.getLatLng() : item.layer.getCenter();
        if (isRegion) {
          // 图层 add 时 Leaflet 会用 getCenter() 覆盖常驻 tooltip 的坐标；按同一个锚点写回去，
          // 否则避让按 labelPoint 排，标签却停在首环质心。
          const tip = item.layer.getTooltip && item.layer.getTooltip();
          if (tip) tip.setLatLng(latlng);
        }
        (item.region ? historyRegionLabels : historyContextLabels).push({
          layer: item.layer, latlng, base: item.base, entry
        });
      });
    });
    historyMounted = true;
    syncLabelSets();
    // 图层组被摘下再挂回时 Leaflet 会重建 SVG 节点，聚合圆和被并走的城址都要重算。
    historyClusterState = "";
  }

  // 图层常驻 DOM，显示与否只看图例里勾没勾（features 里的条目 + hiddenFeatures）。
  // 「以往各年代」的旧证据默认不勾，所以默认只剩本年代自己的证据；近现代同理，不再一刀切。
  function applyHistoryVisibility() {
    if (!map || !historyMounted) return;
    // 综合重建接管主图时，文献原图整层让位；迁徙路线只在读者单独勾选时才留。
    const reconstruction = window.atlasReconstruction;
    const owned = Boolean(reconstruction && reconstruction.ownsMap());
    const moves = owned && reconstruction.showMoves();
    // 跨期索引可用时，地图上只写追踪名，区域自己的旧称收进图例和点击详情。
    const tracked = comparison?.render(periods[currentPeriod], features, Boolean(searchView));
    historyEntries.forEach(entry => {
      const featureId = `history:${entry.id}`;
      const item = features.get(featureId);
      const wanted = Boolean(item) && item.visible !== false && !hiddenFeatures.has(featureId);
      const shown = owned ? (moves && entry.record.kind === "migration" && wanted) : wanted;
      const inherited = Boolean(item && item.inherited);
      const wasShown = entry.shown;
      const wasTipShown = entry.tipShown;
      entry.shown = shown;
      // 「以往各年代」的旧证据只是叠加层：图形画出来，常驻标签照样收着。
      entry.tipShown = shown && !inherited && !(tracked && entry.record.kind === "region");
      entry.layers.forEach(({ layer }) => {
        const node = layer.getElement && layer.getElement();
        if (node) {
          node.style.display = shown ? "" : "none";
          node.classList.toggle("is-inherited", inherited);
          if (entry.record.kind === "region") {
            comparison?.style(node, entry.id, shown && !inherited);
          }
        }
        // 旧证据默认不写常驻标签：把 tooltip 也收起来，declutterLabels 量不到宽度自然跳过。
        const tooltip = layer.getTooltip && layer.getTooltip();
        const tipNode = tooltip && (tooltip.getElement ? tooltip.getElement() : tooltip._container);
        if (tipNode) tipNode.style.display = entry.tipShown ? "" : "none";
      });
      // 隐藏期间跳过了投影和重建路径，重新勾上时补画一次；标签位置同理补排一次。
      if (shown && !wasShown) {
        entry.layers.forEach(({ layer }) => {
          if (layer._map && typeof layer.redraw === "function") layer.redraw();
        });
      }
      if (entry.tipShown && !wasTipShown) {
        const tip = entry.main && entry.main.getTooltip && entry.main.getTooltip();
        if (tip && tip._map) tip._updatePosition();
      }
      if (entry.main && typeof entry.main.setRadius === "function") {
        entry.main.setRadius(inherited ? 4 : 7);
      }
    });
    // 显示集合变了（换年代、勾选图例），聚合与屏幕错开都要跟着重算。
    syncLabelSets();
    updateHistorySiteClusters();
  }

  /* ---------- 历史城址的低级别聚合 ---------- */
  // 近现代之前的年代里，城址只有几十个却常常挤在中原一带：缩小之后圆点叠成一团，
  // 再被环形错开排成一个个小圈，很难看。这里照调查点的那一套（见 updatePointLayers），
  // 把相近的城址并成一个大圈，放大到 HISTORY_CLUSTER_MAX_ZOOM 及以上再展开成单个圆点。
  // 只动城址：区域色块、接触带、迁徙线一律不参与。
  // 聚合圆按整数级别重算，并且只对集合做增量对账（swapLayerGroup）；
  // 成员完全相同的一组在跨整数级别时复用同一个图层对象，只挪位置和半径。
  const historySiteClusters = new Map();
  let historyClusterState = "";

  // 被并进聚合圆的城址：圆点和它的常驻标签一起收起来。
  // 用 class 而不是内联 display，是因为内联 display 归 applyHistoryVisibility 管
  // （图例勾没勾），自动化和读屏都按它判断这条记录在不在图上。
  function setSiteClustered(entry, clustered) {
    entry.clustered = clustered;
    const node = entry.main && entry.main.getElement && entry.main.getElement();
    if (node) node.classList.toggle("is-clustered", clustered);
    const tip = entry.main && entry.main.getTooltip && entry.main.getTooltip();
    const tipNode = tip && (tip.getElement ? tip.getElement() : tip._container);
    if (tipNode) tipNode.classList.toggle("is-clustered", clustered);
  }

  // 气泡开着的城址不参与聚合，否则读者正看着的那一颗会凭空消失。
  function historyPopupRecordId() {
    if (!historyPopup || !map || !map.hasLayer(historyPopup)) return "";
    const content = historyPopup.getContent();
    return content && content.dataset ? content.dataset.history || "" : "";
  }

  function updateHistorySiteClusters(force) {
    if (!map || !historyMounted || !layers.historyClusters) return;
    const zoom = map.getZoom();
    const clustered = zoom < HISTORY_CLUSTER_MAX_ZOOM && !searchView;
    // 聚合格子按整数级别划分，结果随级别变：签名里必须带上它，
    // 否则滚轮一格格缩小跨过阈值之后，聚合会停在跨线那一格的结果上。
    const cellZoom = clustered ? Math.round(zoom) : 0;
    const pinned = historyPopupRecordId();
    const sites = [];
    historyEntries.forEach(entry => {
      if (entry.record.kind !== "site" || !entry.shown) return;
      if (!entry.main || typeof entry.main.getLatLng !== "function") return;
      sites.push(entry);
    });
    const state = `${searchView ? "search" : clustered ? "z" + cellZoom : "off"}|${pinned}|`
      + sites.map(entry => entry.id).sort().join(",");
    if (!force && state === historyClusterState) {
      // 聚合结果没变，可以跳过重建；但屏幕错开是按连续级别算像素的，
      // 必须每次都重算——否则从 5 级滑到 7 级，圆点会停在旧的错开位置上互相压住。
      layoutHistorySiteDots();
      return;
    }
    historyClusterState = state;

    const absorbed = new Set();
    const wanted = [];
    if (clustered) {
      const cells = new Map();
      sites.forEach(entry => {
        if (entry.id === pinned) return;
        const projected = map.project(entry.main.getLatLng(), cellZoom);
        const key = Math.floor(projected.x / HISTORY_CLUSTER_CELL) + ":"
          + Math.floor(projected.y / HISTORY_CLUSTER_CELL);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(entry);
      });
      cells.forEach(group => {
        if (group.length < 2) return;
        const lat = group.reduce((sum, entry) => sum + entry.main.getLatLng().lat, 0) / group.length;
        const lon = group.reduce((sum, entry) => sum + entry.main.getLatLng().lng, 0) / group.length;
        const radius = 9 + Math.log2(group.length) * 3;
        // 成员 id 排序后拼成签名：跨整数级别时成员不变就复用同一个聚合圆。
        const signature = group.map(entry => entry.id).sort().join("|");
        let cluster = historySiteClusters.get(signature);
        if (cluster) {
          cluster.setLatLng([lat, lon]);
          cluster.setRadius(radius);
          cluster.setTooltipContent(`${group.length} 个城址`);
        } else {
          cluster = L.circleMarker([lat, lon], {
            pane: "pointsPane",
            radius,
            className: "evidence-dot point-historical site-cluster"
          });
          cluster.bindTooltip(`${group.length} 个城址`, {
            direction: "top", className: "site-cluster-label", pane: "labelsPane"
          });
          // 成员写在节点上：读屏知道这一圈是哪些城址，自动化也能按成员核对聚合结果。
          cluster.on("add", () => {
            const node = cluster.getElement();
            if (!node) return;
            node.dataset.clusterSize = String(group.length);
            node.dataset.clusterIds = group.map(entry => entry.id).sort().join(" ");
            node.setAttribute("aria-label", `${group.length} 个城址，缩小后聚合，点一下放大展开`);
          });
          cluster.on("click", () => {
            map.fitBounds(L.latLngBounds(group.map(entry => entry.main.getLatLng())), {
              paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, bottomInset() + 18],
              maxZoom: HISTORY_CLUSTER_MAX_ZOOM + 2, animate: false
            });
          });
          historySiteClusters.set(signature, cluster);
        }
        wanted.push(cluster);
        group.forEach(entry => absorbed.add(entry.id));
      });
    }
    swapLayerGroup(layers.historyClusters, wanted);
    // 换年代之后用不上的聚合圆从缓存里摘掉，免得越攒越多。
    const keep = new Set(wanted);
    historySiteClusters.forEach((layer, key) => {
      if (!keep.has(layer)) historySiteClusters.delete(key);
    });
    historyEntries.forEach(entry => {
      if (entry.record.kind === "site") setSiteClustered(entry, absorbed.has(entry.id));
    });
    layoutHistorySiteDots();
  }

  /* ---------- 历史城址点之间的屏幕错开 ---------- */
  // 数据坐标一律不动，只挪屏幕位置。判定按当前级别的像素算：
  // 圆心相距不足 HISTORY_DOT_OVERLAP_PX 的一对算重叠，同组每个点拿到互不相同的位移，
  // 错开后任意两个圆心至少隔 HISTORY_DOT_MIN_GAP_PX；放大到自然分开之后位移归零。

  // 把位移写到圆点节点和常驻标签上。标签是绑在图层上的 tooltip，屏幕位移不会自己跟过去，
  // 所以把同一个位移加进 tooltip 的 offset；避让排出来的候选位置按差值保留。
  function applyHistoryDotShift(entry, dx, dy) {
    const moved = Math.abs(dx) > 0.01 || Math.abs(dy) > 0.01;
    const previous = entry.dotShift || [0, 0];
    entry.dotShift = moved ? [dx, dy] : null;
    const node = entry.main && entry.main.getElement && entry.main.getElement();
    if (node) {
      node.classList.toggle("point-offset", moved);
      node.style.transform = moved ? `translate(${dx}px, ${dy}px)` : "";
    }
    const tip = entry.main && entry.main.getTooltip && entry.main.getTooltip();
    if (!tip) return;
    // offset 正常是数组；万一被换成了 L.Point，按 x/y 取值，避免算出 NaN 把标签甩走。
    const raw = tip.options.offset || [0, 0];
    const current = Array.isArray(raw) ? raw : [raw.x || 0, raw.y || 0];
    const next = [current[0] - previous[0] + dx, current[1] - previous[1] + dy];
    if (current[0] === next[0] && current[1] === next[1]) return;
    tip.options.offset = next;
    // 标签收着的时候不必让 Leaflet 重排：update() 里那两次 offsetWidth 白读。
    if (!tip._map || typeof tip.update !== "function" || !entry.tipShown) return;
    // Leaflet 的 update() 会把容器的 visibility 清空，避让排好的「隐藏」要原样放回去。
    const tipNode = tip.getElement ? tip.getElement() : tip._container;
    const visibility = tipNode ? tipNode.style.visibility : "";
    tip.update();
    if (tipNode && visibility) tipNode.style.visibility = visibility;
  }

  // 按当前级别重算全部历史城址点的屏幕位移。
  function layoutHistorySiteDots() {
    if (!map || !historyMounted) return;
    const zoom = map.getZoom();
    const dots = [];
    historyEntries.forEach(entry => {
      if (entry.record.kind !== "site") return;
      const main = entry.main;
      // 没显示的旧证据、已经并进聚合圆的城址既不参与判定，也不留位移。
      if (!entry.shown || entry.clustered || !main || typeof main.getLatLng !== "function") {
        applyHistoryDotShift(entry, 0, 0);
        return;
      }
      const point = map.project(main.getLatLng(), zoom);
      dots.push({ entry, x: point.x, y: point.y, dx: 0, dy: 0, overlapped: false });
    });
    const total = dots.length;
    if (total > 1) {
      // 并查集：互相重叠的点归成一组，组内每个点都要拿到互不相同的位移。
      const parent = dots.map((_, index) => index);
      const find = index => {
        while (parent[index] !== index) {
          parent[index] = parent[parent[index]];
          index = parent[index];
        }
        return index;
      };
      for (let i = 0; i < total; i += 1) {
        for (let j = i + 1; j < total; j += 1) {
          if (Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y) >= HISTORY_DOT_OVERLAP_PX) continue;
          dots[i].overlapped = true;
          dots[j].overlapped = true;
          const a = find(i);
          const b = find(j);
          if (a !== b) parent[b] = a;
        }
      }
      const groups = new Map();
      dots.forEach((dot, index) => {
        if (!dot.overlapped) return;
        const key = find(index);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(index);
      });
      groups.forEach(members => {
        const size = members.length;
        const cx = members.reduce((sum, index) => sum + dots[index].x, 0) / size;
        const cy = members.reduce((sum, index) => sum + dots[index].y, 0) / size;
        // 绕组中心环形排布：相邻两点的弦长正好是 HISTORY_DOT_MIN_GAP_PX。
        const radius = HISTORY_DOT_MIN_GAP_PX / (2 * Math.sin(Math.PI / size));
        const head = dots[members[0]];
        const span = Math.hypot(head.x - cx, head.y - cy);
        const start = span > 0.5 ? Math.atan2(head.y - cy, head.x - cx) : HISTORY_DOT_FALLBACK_ANGLE;
        // 按相对组中心的方位角排序；完全重合的点按 id 排，位移在任何级别下都稳定。
        const ordered = members.slice().sort((a, b) => {
          const first = dots[a];
          const second = dots[b];
          const angleA = Math.atan2(first.y - cy, first.x - cx);
          const angleB = Math.atan2(second.y - cy, second.x - cx);
          if (Math.abs(angleA - angleB) > 1e-6) return angleA - angleB;
          return first.entry.id < second.entry.id ? -1 : 1;
        });
        ordered.forEach((index, slot) => {
          const angle = start + (2 * Math.PI * slot) / size;
          dots[index].dx = cx + Math.cos(angle) * radius - dots[index].x;
          dots[index].dy = cy + Math.sin(angle) * radius - dots[index].y;
        });
      });
      // 环形排布之后还可能撞上别的组，或者撞上本来没重叠的点：
      // 再整体推一遍，没重叠的点保持原位（它们本来就自然分开了）。
      for (let pass = 0; pass < 32; pass += 1) {
        let moved = false;
        for (let i = 0; i < total; i += 1) {
          for (let j = i + 1; j < total; j += 1) {
            const a = dots[i];
            const b = dots[j];
            const ax = a.x + a.dx;
            const ay = a.y + a.dy;
            const bx = b.x + b.dx;
            const by = b.y + b.dy;
            const gap = Math.hypot(ax - bx, ay - by);
            if (gap >= HISTORY_DOT_MIN_GAP_PX) continue;
            if (!a.overlapped && !b.overlapped) continue;
            let ux = ax - bx;
            let uy = ay - by;
            const length = Math.hypot(ux, uy);
            if (length > 1e-6) {
              ux /= length;
              uy /= length;
            } else {
              // 完全重合：按 id 取固定方向，保证每次算出来的位移一样。
              const sign = a.entry.id < b.entry.id ? 1 : -1;
              ux = Math.SQRT1_2 * sign;
              uy = -Math.SQRT1_2 * sign;
            }
            const push = HISTORY_DOT_MIN_GAP_PX - gap;
            if (!a.overlapped) {
              b.dx -= ux * push;
              b.dy -= uy * push;
            } else if (!b.overlapped) {
              a.dx += ux * push;
              a.dy += uy * push;
            } else {
              a.dx += (ux * push) / 2;
              a.dy += (uy * push) / 2;
              b.dx -= (ux * push) / 2;
              b.dy -= (uy * push) / 2;
            }
            moved = true;
          }
        }
        if (!moved) break;
      }
    }
    dots.forEach(dot => applyHistoryDotShift(dot.entry, dot.dx, dot.dy));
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

  /* ---------- 文献词例调查点（历史年代专用图层） ---------- */
  // data/historical-lexicon-points.json 由 analysis/build_historical_lexicon_points.py 生成：
  // 每条可上图的文献词例一个点，坐标来源分两种——城址坐标（coordinateKind=site）与
  // 区域代表点（coordinateKind=region，文献区域取地图上那块面的代表点、接触带取折线中点）。
  // 位置待考的词例不生成点。本层只在历史年代上图，近现代调查点的既有逻辑一个字都不动。
  const LEXICON_POINTS_URL = "data/historical-lexicon-points.json";
  const LEXICON_FEATURE_ID = "history-lexicon-points";
  let lexiconPoints = [];
  // 年代 id → 该年代的词例点。
  const lexiconByPeriod = new Map();
  let lexiconVisible = true;
  let lexiconPopup = null;

  function validLexiconPoint(point) {
    return Boolean(point) && typeof point.id === "string" && Array.isArray(point.coordinates) &&
      point.coordinates.length === 2 && Number.isFinite(point.coordinates[0]) &&
      Number.isFinite(point.coordinates[1]);
  }

  function indexLexiconPoints(payload) {
    lexiconPoints = [];
    lexiconByPeriod.clear();
    const list = payload && Array.isArray(payload.points) ? payload.points : [];
    list.forEach(point => {
      if (!validLexiconPoint(point)) return;
      const patch = edits["word:"+point.id];
      if (patch?.hidden) return;
      window.EditorCore.pick(point,patch,"form concept quote note scope ipa page");
      const source = edits["source:"+point.sourceId];
      if (source?.name) point.source = source.name;
      if (source?.url) point.sourceUrl = source.url;
      if (source?.locator) point.locator = source.locator;
      lexiconPoints.push(point);
      if (!lexiconByPeriod.has(point.periodId)) lexiconByPeriod.set(point.periodId, []);
      lexiconByPeriod.get(point.periodId).push(point);
    });
  }

  function loadLexiconPoints() {
    return fetch(LEXICON_POINTS_URL, { cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error("lexicon-points HTTP " + response.status);
        return response.json();
      })
      .then(payload => { indexLexiconPoints(payload); return lexiconPoints; })
      .catch(error => {
        console.warn("[atlas] 文献词例调查点载入失败，这一层不显示", error);
        return lexiconPoints;
      });
  }

  function lexiconPointsOfPeriod(period) {
    if (!period || typeof period.id !== "string") return [];
    return lexiconByPeriod.get(period.id) || [];
  }

  // 同一处往往挂着好几条词例（一段引文里并列的几个词形、一个城址下的多条记录），
  // 坐标完全重合时后一个把前一个盖住。这里按坐标并成一个标记，气泡里用下拉框逐条看。
  function groupLexiconPoints(points) {
    const groups = new Map();
    points.forEach(point => {
      const key = `${point.coordinates[0].toFixed(5)}|${point.coordinates[1].toFixed(5)}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(point);
    });
    return [...groups.values()];
  }

  function lexiconCoordinateText(point) {
    return point.coordinateKind === "region"
      ? copyText("map.lexiconCoordinateRegion", COPY_FALLBACK.map.lexiconCoordinateRegion)
      : copyText("map.lexiconCoordinateSite", COPY_FALLBACK.map.lexiconCoordinateSite);
  }

  function lexiconPeriodText(point) {
    const name = point.periodName || "";
    const years = point.periodYears ? `（${point.periodYears}）` : "";
    const text = name + years;
    return point.periodUncertain
      ? `${text} · ${copyText("map.lexiconPeriodUncertain", COPY_FALLBACK.map.lexiconPeriodUncertain)}`
      : text;
  }

  function lexiconContent(point) {
    const card = el("article", "point-popup lexicon-card");
    card.dataset.kind = "historical";
    card.dataset.lexicon = point.id;
    card.dataset.coordinateKind = point.coordinateKind === "region" ? "region" : "site";
    card.append(el("p", "popup-kind", [point.periodName, HISTORY_KIND[point.recordKind] || "", point.passageDate]
      .filter(Boolean).join("，")));
    card.append(el("h4", "", point.placeName || point.recordName || ""));
    if (point.concept || point.form) {
      card.append(el("strong", "", [point.concept, point.form].filter(Boolean).join("，")));
    }
    const meta = el("dl", "popup-meta");
    const row = (key, value) => meta.append(el("dt", "", key), el("dd", "", value));
    if (point.placeUpstream) row("原称", point.placeUpstream);
    if (point.precision) row("精度", point.precision);
    if (point.scope) row("所指", point.scope);
    if (point.quote) row("原文", point.quote);
    if (point.note) row("注", point.note);
    const citation = el("dd");
    const link = sourceLink(point.sourceUrl);
    if (link) {
      link.textContent = (point.source || "") + (point.locator || "");
      citation.append(link);
    } else {
      citation.textContent = (point.source || "") + (point.locator || "");
    }
    meta.append(el("dt", "", "词例"), citation);
    row("年代", lexiconPeriodText(point));
    row("坐标", `${lexiconCoordinateText(point)}：${formatCoord(point.coordinates[0], point.coordinates[1])}`);
    card.append(meta);
    return card;
  }

  function addResultPicker(card, selector, count) {
    const picker = el("label", "result-picker");
    picker.append(el("span", "", "同地词条（" + count + "）"), selector);
    const title = card.querySelector("h4");
    if (title) title.after(picker);
    else card.prepend(picker);
  }

  function openLexiconPopup(group, marker, index) {
    if (!map) return;
    if (lexiconPopup && map.hasLayer(lexiconPopup)) lexiconPopup.remove();
    const card = lexiconContent(group[Math.max(0, Math.min(index, group.length - 1))]);
    if (group.length > 1) {
      const selector = el("select", "result-choices");
      selector.setAttribute("aria-label", `同处 ${group.length} 条词例，选择词形和出处`);
      group.forEach((point, position) => {
        const label = [point.form || point.concept, point.concept, point.source].filter(Boolean).join("，");
        selector.add(new Option(label, String(position), false, position === index));
      });
      selector.onchange = () => openLexiconPopup(group, marker, Number(selector.value));
      addResultPicker(card, selector, group.length);
    }
    lexiconPopup = L.popup({...popupLayout(), offset: [0, -9]}).setLatLng(marker.getLatLng()).setContent(card).openOn(map);
    notifySelection("lexicon", group[Math.max(0, Math.min(index, group.length - 1))].id);
  }

  function createLexiconMarker(group) {
    const [first] = group;
    const region = first.coordinateKind === "region";
    const marker = L.circleMarker(first.coordinates, {
      pane: "lexiconPane",
      radius: Math.min(9, 5 + Math.log2(group.length)),
      className: "lexicon-dot",
      color: "#1e635c",
      weight: 2,
      opacity: 1,
      fillColor: "#fffaf0",
      fillOpacity: 0.92,
      // 区域代表点用虚线描边：一眼看得出它只是面内的一点，不是词例的实际位置。
      dashArray: region ? "4 3" : null
    });
    const tip = group.length > 1
      ? `${first.placeName || first.recordName}：${group.length} 条词例`
      : `${first.placeName || first.recordName}：${first.form || first.concept || ""}`;
    marker.bindTooltip(tip, { direction: "top", className: "lexicon-label", pane: "labelsPane", offset: [0, -6] });
    marker.on("click", () => openLexiconPopup(group, marker, 0));
    marker.on("add", () => {
      const node = marker.getElement();
      if (!node) return;
      node.dataset.lexicon = first.id;
      node.dataset.lexiconCount = String(group.length);
      node.setAttribute("aria-label", `${first.placeName || first.recordName}，文献词例调查点，${first.periodName || ""}`);
      if (node.hasAttribute("tabindex")) return;
      node.setAttribute("tabindex", "0");
      node.setAttribute("role", "button");
      node.addEventListener("keydown", event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        openLexiconPopup(group, marker, 0);
      });
    });
    return marker;
  }

  // 本年代的词例点按坐标并成标记挂进图层组；近现代、检索视图和没有点的年代一律不上图。
  function syncLexiconLayer() {
    if (!map || !layers.lexicon) return;
    layers.lexicon.clearLayers();
    const period = periods[currentPeriod];
    const points = searchView || isModernEra() ? [] : lexiconPointsOfPeriod(period);
    const visible = points.length > 0 && lexiconVisible && !hiddenFeatures.has(LEXICON_FEATURE_ID);
    if (!visible) {
      layers.lexicon.remove();
      return;
    }
    groupLexiconPoints(points).forEach(group => layers.lexicon.addLayer(createLexiconMarker(group)));
    layers.lexicon.addTo(map);
  }

  function addLexiconFeature(period) {
    const points = lexiconPointsOfPeriod(period);
    if (!points.length) return null;
    return addFeature({
      id: LEXICON_FEATURE_ID,
      kind: LEXICON_FEATURE_ID,
      group: "era",
      list: "legendPoints",
      label: `${copyLayer(LEXICON_FEATURE_ID).label} ${points.length} 个`,
      // 圆点色块沿用检索结果点的样式：站内已有的青绿圆点，不新增样式表。
      swatchClass: "result-point-swatch",
      layers: [],
      // 换年代时图例整体重绘：勾选状态跟着 lexiconVisible 走，读者取消过就一直保持取消。
      visible: lexiconVisible,
      onVisibility: visible => {
        lexiconVisible = visible;
        syncLexiconLayer();
      },
      onFocus: () => {
        if (!map) return;
        if (hiddenFeatures.has(LEXICON_FEATURE_ID)) setFeatureVisible(LEXICON_FEATURE_ID, true);
        const bounds = L.latLngBounds(points.map(point => point.coordinates));
        if (!bounds.isValid()) return;
        map.fitBounds(bounds, {
          paddingTopLeft: [36, topInset() + 18], paddingBottomRight: [36, bottomInset() + 18], maxZoom: 9, animate: false
        });
      }
    });
  }

  // 词例点晚到：只补当前年代这一层的图例条目与图层，不重置读者已经勾好的其它图层。
  function applyLexiconPoints() {
    if (!map || searchView) return;
    const period = periods[currentPeriod];
    if (!isModernEra()) {
      addLexiconFeature(period);
      renderPanel();
      applyFeatureVisibility();
    }
    syncLexiconLayer();
  }

  function addHistoryFeature(id, inherited, sourceIndex) {
    const item = recordIndex.get(id);
    if (!item) return;
    const record = item.record;
    const entry = historyEntries.get(id);
    const featureId = `history:${id}`;
    const link = modernLink(record.id);
    const index = Number.isInteger(sourceIndex) ? sourceIndex : currentPeriod;
    const sourceName = periods[index] ? periods[index].name : "";
    addFeature({
      id: featureId,
      kind: `history-${record.kind}`,
      // 图例按 kind 分副标题；「以往各年代」由树的上层节点承载，这里仍按类型分组。
      groupKey: record.kind,
      group: "era",
      list: "legendTree",
      inherited: Boolean(inherited),
      sourceIndex: index,
      // 图例条目的类型前缀与副标题同源（map.legendGroups.*）；气泡和读屏里的类型名仍用 HISTORY_KIND。
      label: `${groupLabel(record.kind)} ${mapRecordName(record)}`,
      // 图例里给 A/B 档加括注，C 档（show=false）什么都不加。
      labelNote: link ? `（${link.label}）` : "",
      // 旧证据在图例里直接标明来自哪个年代。
      sourceNote: inherited && sourceName ? `（${sourceName}）` : "",
      tag: lineageChains.has(id) ? copyText("map.lineageTag", COPY_FALLBACK.map.lineageTag) : "",
      hint: record.kind === "unlocated" ? copyText("map.unlocatedHint", "") : "",
      swatchColor: historyColor(record),
      swatchClass: historySwatchClass(record.kind) + (inherited ? " is-inherited" : ""),
      extraClass: record.kind === "region" ? "history-region" : "",
      nameClass: "history-key",
      dataset: { history: record.id },
      // 默认只画本年代自己的证据：以往各年代的条目注册时就进 hiddenFeatures。
      visible: !inherited,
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
    hiddenFeatures.clear();
    selectedFeatureId = "";
    const modern = isModernEra();
    if (map) {
      layers.precision.clearLayers();
      // 精度圈刚被清掉，下一次 updatePointLayers 必须重建，不能按缓存跳过。
      pointLayerState = "";
      mountHistory();
      if (modern) {
        layers.points.addTo(map);
      } else {
        clearDialectRanges();
        layers.points.remove();
      }
    }
    const own = period && Array.isArray(period.own) ? period.own : [];
    own.forEach(id => addHistoryFeature(id, false, currentPeriod));
    const ownSet = new Set(own);
    // 以往各年代 = 此前各年代的 own 并集，逐条按它自己的年代挂进树里。
    earlierIds(currentPeriod).filter(id => !ownSet.has(id)).forEach(id => {
      addHistoryFeature(id, true, periodIndexOfRecord(id));
    });
    if (modern) {
      if (atlas && map) renderDialectRanges();
      addSurveyFeature();
      addCountyFeature();
    } else {
      // 历史年代：文献词例调查点单独一层，本年代没有词例点时这一层不登记也不上图。
      addLexiconFeature(period);
    }
    renderPanel();
    renderEmptyPeriodNote();
    applyFeatureVisibility();
    applyHistoryVisibility();
    syncLexiconLayer();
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
      if (period.summary) button.title = period.summary;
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

  function setPeriod(idOrIndex) {
    const index = resolvePeriodIndex(idOrIndex);
    if (index < 0) return false;
    const period = periods[index];
    if (searchView) {
      // 检索视图里点年代仍是筛时代：把筛选框设成所属大时期并派发 change。
      // 没有对应大时期的年代（隋唐五代、元）退到「全部时代」，否则筛选框会停在上一个值。
      const filter = document.getElementById("eraFilter");
      const era = periodEra(period);
      if (filter) {
        filter.value = era ? era.name : "";
        filter.dispatchEvent(new Event("change"));
      }
      return true;
    }
    if (map) {
      clearFocus();
      map.closePopup();
    }
    currentPeriod = index;
    renderPeriod(period);
    syncTimelineButtons();
    updatePointLayers();
    syncInsets();
    applyLevel();
    scheduleDeclutter();
    notifyPeriod(index);
    notifyEra(periodEraIndex(period));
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
    // 没有定位标记时不必清：清焦点会顺带把地址栏里的选中项（记载、方言分区）一起抹掉。
    if (!searchView && (focusedPoint || focusedItem)) clearFocus();
    points = buildPoints(payload);
    if (shell.classList.contains("basemap-failed")) scheduleDeclutter();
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
  function topInset(includeLegend = false) {
    if (!viewport) return 26;
    const top = viewport.getBoundingClientRect().top;
    // 手机上图例横跨地图，打开地名详情时给它留出空间。
    if (shell.classList.contains("reading-map")) return 20;
    const controls = [".hud-left"];
    if (includeLegend && window.matchMedia("(max-width: 720px)").matches) controls.push(".layer-panel");
    const bottom = controls
      .map(selector => viewport.querySelector(selector))
      .filter(node => node?.getClientRects().length)
      .reduce((max, node) => Math.max(max, node.getBoundingClientRect().bottom - top), 0);
    return Math.max(26, Math.min(Math.round(bottom + 12), Math.round(viewport.clientHeight * 0.4)));
  }

  // 底部时期条浮在地图上，地图控件、气泡和默认视野都要让开它。
  function bottomInset() {
    if (!viewport) return 42;
    const bar = shell.querySelector(".map-bottom");
    if (!bar || !bar.getClientRects().length) return 32;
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

  // 气泡的可用空间按实际控件计算。右侧给图例留位，底部给地图署名和地名留位。
  function popupLayout(pin = false) {
    const top = topInset(true);
    const bottom = bottomInset() + (pin ? 64 : 35);
    const panel = shell.querySelector(".layer-panel");
    const right = viewport.clientWidth >= 960 && panel?.offsetWidth && !shell.classList.contains("reading-map")
      ? viewport.getBoundingClientRect().right - panel.getBoundingClientRect().left + 12 : 12;
    const width = Math.min(326, viewport.clientWidth - 74);
    return {
      minWidth: width, maxWidth: width,
      maxHeight: Math.max(100, viewport.clientHeight - top - bottom - 74),
      autoPanPaddingTopLeft: [12, top], autoPanPaddingBottomRight: [right, bottom]
    };
  }

  function openPopup(point) {
    if (!map) return;
    if (pointsVisible && isModernEra() && !layers.points.hasLayer(point.marker)) layers.points.addLayer(point.marker);
    const popup = point.marker.getPopup();
    if (popup) Object.assign(popup.options, popupLayout());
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
    marker.bindTooltip(el("span", "", point.name), {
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
    row("方言", dialectParts.join("，") || "—");
    point.sources.forEach(source => {
      const period = source.surveyPeriod === "未注明" ? "，调查年代未注明"
        : source.surveyPeriod ? `，${source.surveyPeriod}调查` : "";
      const published = source.publishedYear ? `，${source.publishedYear}年出版` : "";
      row(source.declaredOnly ? "字表出处" : "来源", source.name + period + published, sourceLink(source.url));
    });
    row("坐标", [formatCoord(point.lat, point.lon), "WGS84", point.precision].filter(Boolean).join("，"));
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
    return root;
  }

  function searchPlace(point) {
    document.dispatchEvent(new CustomEvent("survey-place", {detail: {placeId: point.id}}));
  }

  /* ---------- 一次检索的全部调查点与文献区域 ---------- */

  let searchView = null;
  let restoreLegend = false;
  let originalView = null;

  function resultForm(record) {
    return record.form || record.ipa || "有音无字";
  }

  function addResult(group) {
    const {region, records, key} = group;
    const first = records[0];
    const name = region ? first.era + " " + mapRecordName(region) : first.placeName;
    const forms = [...new Set(records.map(resultForm))];
    const sample = forms.slice(0, 2).join("、") + (forms.length > 2 ? "…" : "");
    const title = `${name}，${sample}（${records.length} 条）`;
    const coords = region ? recordGeometry(region) : [first.latitude, first.longitude];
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
      label: `${name}（${records.length} 条）`,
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
    if (distribution) document.getElementById("countyLoading").hidden = true;
    document.getElementById("resetMap").textContent = distribution
      ? copyText("map.allLabel", "全部") : copyText("map.resetLabel", "复位");
    map.invalidateSize({animate: false, pan: false});
    if (!distribution) {
      searchView = null;
      if (restoreLegend) setPanelOpen(true);
      restoreLegend = false;
      layers.regions.addTo(map);
      layers.context.addTo(map);
      layers.historyClusters.addTo(map);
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
      layers.historyClusters.remove();
      layers.points.remove();
      layers.precision.remove();
      // 检索视图只画检索结果：文献词例调查点跟着其它历史图层一起摘下。
      layers.lexicon.remove();
    }
    searchView = {...distribution, era, select, layers: new Map()};
    comparison?.render(null, features, true);
    features.clear();
    hiddenFeatures.clear();
    selectedFeatureId = "";
    document.getElementById("allResultEras").setAttribute("aria-pressed", String(!era));
    timeline.querySelectorAll("button[data-period]").forEach(button => {
      const index = resolvePeriodIndex(button.dataset.period);
      const active = index >= 0 && (periodEra(periods[index]) || {}).name === era;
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
        label: `待考 ${mapRecordName(recordIndex.get(record.historyId)?.record || record) || record.placeNameUpstream}`,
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
    renderEmptyPeriodNote();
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
    const button = el("button", "", "查看" + record.placeName + "的全部词条");
    button.type = "button";
    button.onclick = () => searchPlace({id: record.placeId});
    actions.append(button);
    root.append(list, citation);
    if (record.originalId) {
      const details = el("details", "record-reference");
      details.append(el("summary", "", "原始记录编号"), el("small", "", record.originalId));
      root.append(details);
    }
    root.append(actions);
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
    // Keep the location and the place name clear of the open legend on small screens.
    if (viewport.clientWidth < 1180 && layerPanelToggle.getClientRects().length &&
        !shell.classList.contains("reading-map") && !layerPanelBody.hidden) {
      setPanelOpen(false);
      restoreLegend = true;
    }
    const inset = topInset(true);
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
      selector.onchange = () => {
        inspectResult(group, records[selector.selectedIndex], false, anchor);
        viewport.querySelector(".result-popup .result-choices")?.focus({preventScroll:true});
      };
      addResultPicker(card, selector, records.length);
    }
    const popup = L.popup({...popupLayout(!region), offset: [0, -9]}).setLatLng(anchor).setContent(card).openOn(map);
    card.querySelector(".record-reference")?.addEventListener("toggle", () => {
      if (map.hasLayer(popup)) popup.update();
    });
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
    pin.bindTooltip(el("span", "", `${point.name}：${focusedItem.form || "有音无字"}`), {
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
      restoreLegend = false;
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
    // 综合重建图层换模式、换地区、换年代之后，文献原图这一层要跟着对账一次。
    document.addEventListener("atlas-reconstruction", () => {
      applyHistoryVisibility();
      scheduleDeclutter();
    });
    if (map && window.HistoricalComparison) {
      comparison = window.HistoricalComparison({
        map, parent: layers.regions, shell, el, periods, recordIndex,
        focusHistory, inspectHistory, recordDisplayName, regionLabelPoint, recordGeometry,
        refresh() {
          applyHistoryVisibility();
          scheduleDeclutter();
        }
      });
      window.atlasComparison = comparison;
    }
    syncInsets();
    // 默认先让综合重建图层把模式定下来，第一次画图就不必先闪一下文献原图。
    if (window.atlasReconstruction && window.atlasReconstruction.render) window.atlasReconstruction.render();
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
    // 平滑边界晚到：init 必须同步跑完（deeplink.js 在加载时就要读 atlasMap.map），
    // 所以边界到了之后再把历史区域原地换成平滑坐标。
    loadRegionShapes().then(() => {
      refreshHistoryGeometry();
    });
    // 文献词例调查点同样是异步取回：到了之后只补当前年代这一层，不动读者已经勾好的图层。
    loadLexiconPoints().then(() => {
      applyLexiconPoints();
    });
  }

  // 这些节点由脚本随时改写，文案文件晚到时不能覆盖它们的内容。
  const COPY_SKIP = new Set(["basemapCaption", "resetMap", "searchTitle", "searchMeta", "searchCount"]);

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
    if (copy.site?.tagline) document.querySelector('meta[name="description"]').content = copy.site.tagline;
    document.title = copyText("site.title", document.title);
  }

  window.atlasMap = {
    get map() { return map; },
    get basemap() { return "amap"; },
    get level() { return shell.dataset.level || ""; },
    get copy() { return copy; },
    // 综合重建图层的区域顶点多，沿用文献区域那一套投影缓存。
    cacheRegionProjection,
    // era 是五个大时期名；没有对应大时期的年代（隋唐五代、元）返回空串。
    get era() { return (periodEra(periods[currentPeriod]) || {}).name || ""; },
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
        // 默认只算本年代自己的城址；「以往各年代」的旧证据由图例勾选控制，不进这个列表。
        return period.own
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
    popupLayout,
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
      // 图例多级菜单的节点：key、父节点、层级、成员 id、条数与整组勾选状态。
      get groups() {
        return legendGroups.map(group => {
          const state = groupState(group);
          return {
            key: group.key, parent: group.parent, level: group.level, label: group.label,
            ids: group.ids.slice(), count: state.members.length,
            selectable: state.selectable.length, checked: state.checked,
            all: state.all, partial: state.partial
          };
        });
      },
      setVisible: setFeatureVisible,
      setGroupVisible,
      focus(id) {
        const item = features.get(id);
        if (!item) return false;
        selectFeature(id);
        item.onFocus();
        return true;
      }
    },
    // 文献原图的记载卡片与条目写法：综合重建的气泡和图例直接复用这一套，不另造一份。
    history: {
      has: id => recordIndex.has(id),
      record: id => (recordIndex.get(id) || {}).record || null,
      // 气泡里的名字（方言区名优先）；mapName 是图例用的短标签。
      name: id => {
        const item = recordIndex.get(id);
        return item ? recordDisplayName(item.record) : "";
      },
      mapName: id => {
        const item = recordIndex.get(id);
        return item ? mapRecordName(item.record) : "";
      },
      kind: id => (recordIndex.get(id) || {}).record?.kind || "",
      kindLabel: key => groupLabel(key),
      periodName: recordPeriodName,
      periodIndex: id => (recordPeriodIndex.has(id) ? recordPeriodIndex.get(id) : -1),
      note: id => {
        const item = recordIndex.get(id);
        return item ? sourcePeriodNote(item.record) : "";
      },
      modern: modernLink,
      lineage: id => lineageChains.get(id) || [],
      swatchClass: historySwatchClass,
      card: (id, word) => {
        const item = recordIndex.get(id);
        return item ? historyContent(item.record, word) : null;
      }
    },
    dialect: {
      get state() { return dialectState(); },
      get atlas() { return atlas; },
      selectNode: selectDialectNode,
      selectUnit: selectDialectUnit,
      setScale: setDialectScale,
      setBranchColoring,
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
