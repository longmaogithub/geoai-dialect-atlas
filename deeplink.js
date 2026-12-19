/*
 * 深链接：把时期、地图中心、放大倍数和选中的要素写进地址栏，打开带参数的链接时还原。
 *
 * 参数放在 hash 里，形如 #period=qing&lat=34.261&lon=108.9423&x=12.5&sel=history:han-chen
 *   period  分期 id 或名称（data/historical-periods.js 的十一期）；旧的 era=大时期名仍然能读
 *   lat  地图中心纬度，lon 地图中心经度
 *   x    放大倍数，口径同左上角输入框（1 倍为全国视图），不存 Leaflet 的 zoom level
 *   sel  选中的要素：history:文献要素ID、point:调查点ID、dialect:方言节点或县级单元ID
 *
 * 选 hash 而不是 query 的理由：站点是无构建的静态站，GitHub Pages 直接按路径返回文件，
 * query 会随请求发给服务器和各级缓存，hash 只在浏览器里解析——镜像站、离线副本、
 * 本地直接打开文件都不会丢参数；replaceState 改 hash 也不产生历史记录、不触发跳转。
 *
 * 地图在 map.js，选中的要素由它通过 atlas-select / atlas-era / atlas-period 事件告知本文件。
 */
(() => {
  "use strict";

  const TIMES_MIN = 1;
  const TIMES_MAX = 100000;
  const COORD_DIGITS = 4;
  const WRITE_DELAY = 120;
  const RETRY_MS = 250;
  const RETRY_LIMIT = 40;
  // 调查点会随扩展语料重画并再弹一次气泡，气泡自带的 autoPan 会把中心推离分享时的位置。
  // 还原后的这段时间里，同一个调查点的气泡每次弹开都按参数把中心与倍数再施加一次。
  const HOLD_MS = 15000;

  let restoring = false;
  let userMoved = false;
  let timer = 0;
  let lastHash = "";
  let selection = { kind: "", id: "" };
  let holdTimer = 0;
  let hold = null;

  const atlas = () => window.atlasMap || null;
  const map = () => (window.atlasMap && window.atlasMap.map) || null;

  function eraNames() {
    const eras = window.ATLAS_DATA && Array.isArray(window.ATLAS_DATA.eras) ? window.ATLAS_DATA.eras : [];
    return eras.map(era => (era && era.name) || "").filter(Boolean);
  }

  function readParams() {
    const raw = String(window.location.hash || "").replace(/^[#?]+/, "");
    try {
      return new URLSearchParams(raw);
    } catch (error) {
      return new URLSearchParams();
    }
  }

  // 只转义会破坏解析的字符，中文和冒号保持原样，地址栏里能直接读、能手改。
  function encodeValue(value) {
    return String(value).replace(/[&=+#%\s]/g, char => encodeURIComponent(char));
  }

  function formatCoord(value) {
    return Number.isFinite(value) ? String(Number(value.toFixed(COORD_DIGITS))) : "";
  }

  function formatTimes(value) {
    if (!Number.isFinite(value) || value <= 0) return "";
    return value < 10 ? String(Math.round(value * 10) / 10) : String(Math.round(value));
  }

  function currentState() {
    const instance = atlas();
    const instanceMap = map();
    if (!instance || !instanceMap) return null;
    const center = instanceMap.getCenter();
    return {
      period: instance.periodId || "",
      lat: formatCoord(center.lat),
      lon: formatCoord(center.lng),
      times: formatTimes(instance.times)
    };
  }

  function buildHash() {
    const state = currentState();
    if (!state) return "";
    const parts = [];
    if (state.period) parts.push("period=" + encodeValue(state.period));
    if (state.lat && state.lon) parts.push("lat=" + encodeValue(state.lat), "lon=" + encodeValue(state.lon));
    if (state.times) parts.push("x=" + encodeValue(state.times));
    if (selection.kind && selection.id) parts.push("sel=" + encodeValue(selection.kind + ":" + selection.id));
    return parts.join("&");
  }

  // 视图变化只改当前地址，不留历史记录：读者后退时回到上一个页面，而不是上一步平移。
  function write() {
    if (restoring) return;
    const hash = buildHash();
    if (!hash || hash === lastHash) return;
    lastHash = hash;
    const base = window.location.href.split("#")[0];
    try {
      window.history.replaceState(window.history.state, "", base + "#" + hash);
    } catch (error) {
      // 少数环境不允许改地址栏，写不进去不影响地图本身。
    }
  }

  function schedule() {
    if (restoring) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(write, WRITE_DELAY);
  }

  function parseSelection(value) {
    const text = String(value || "");
    const cut = text.indexOf(":");
    if (cut <= 0 || cut === text.length - 1) return null;
    return { kind: text.slice(0, cut), id: text.slice(cut + 1) };
  }

  function applyView(view) {
    const instance = atlas();
    const instanceMap = map();
    if (!instance || !instanceMap) return;
    if (view.hasTimes) instance.setTimes(view.times);
    if (view.hasCenter) instanceMap.setView([view.lat, view.lon], instanceMap.getZoom(), { animate: false });
  }

  function releaseView() {
    if (hold) {
      hold.map.off("popupopen", hold.handler);
      hold = null;
    }
    window.clearTimeout(holdTimer);
    holdTimer = 0;
  }

  // 气泡节点是否属于链接里写的那个调查点。同名同坐标的点合并成一个标记后，
  // 节点上的 data-place-ids 列出全部地点 id。
  function ownsPlaceId(node, placeId) {
    if (node.dataset.placeId === placeId) return true;
    return String(node.dataset.placeIds || "").split(/\s+/).includes(placeId);
  }

  // 还原顺序是时期 → 选中要素 → 中心与倍数，但气泡可能晚于第一次套用视图再弹开
  // （扩展语料到达后调查点重画），所以这里盯着气泡：同一个调查点再弹开就把视图补回去。
  // 读者已经动过地图就不再抢视野。
  function holdView(view, placeId) {
    const instanceMap = map();
    releaseView();
    if (!instanceMap || !placeId || (!view.hasCenter && !view.hasTimes)) return;
    const deadline = Date.now() + HOLD_MS;
    const handler = event => {
      if (userMoved || Date.now() > deadline) {
        releaseView();
        return;
      }
      const popup = event && event.popup;
      const node = popup && popup.getElement ? popup.getElement().querySelector(".point-popup") : null;
      // 合并后的标记带全部地点 id：链接里的 id 只要是其中之一就算同一个点。
      if (!node || !ownsPlaceId(node, placeId)) return;
      applyView(view);
    };
    hold = { map: instanceMap, handler };
    instanceMap.on("popupopen", handler);
    holdTimer = window.setTimeout(releaseView, HOLD_MS);
  }

  function applySelection(value, view) {
    const parsed = parseSelection(value);
    if (!parsed) return;
    selection = parsed;
    const instance = atlas();
    if (!instance) return;
    if (parsed.kind === "history") {
      // 综合重建接管主图时气泡开在综合重建里；文献原图模式下才开原图的气泡。
      const recon = window.atlasReconstruction;
      const ok = recon && recon.focusRecord && recon.ownsMap()
        ? recon.focusRecord(parsed.id)
        : instance.focusHistory(parsed.id);
      if (!ok) selection = { kind: "", id: "" };
      return;
    }
    if (parsed.kind === "dialect") {
      const ok = instance.dialect.selectNode(parsed.id, { fit: false }) ||
        instance.dialect.selectUnit(parsed.id, { fit: false });
      if (!ok) selection = { kind: "", id: "" };
      return;
    }
    if (parsed.kind === "point") {
      if (instance.focusPoint(parsed.id)) return;
      retryPoint(parsed.id, view);
      return;
    }
    selection = { kind: "", id: "" };
  }

  // 调查点随词表数据异步到达，到达前先等一会儿；读者已经动过地图就不再抢视野。
  function retryPoint(id, view) {
    let tries = 0;
    const tick = () => {
      if (restoring || userMoved) return;
      const instance = atlas();
      if (instance && instance.focusPoint(id)) {
        applyView(view);
        return;
      }
      if (++tries >= RETRY_LIMIT) {
        selection = { kind: "", id: "" };
        schedule();
        return;
      }
      window.setTimeout(tick, RETRY_MS);
    };
    window.setTimeout(tick, RETRY_MS);
  }

  function restore() {
    const instance = atlas();
    if (!instance || !map()) return false;
    const params = readParams();
    const period = params.get("period") || "";
    const era = params.get("era") || "";
    const lat = Number(params.get("lat"));
    const lon = Number(params.get("lon"));
    const times = Number(params.get("x"));
    const view = {
      hasCenter: params.has("lat") && params.has("lon") && Number.isFinite(lat) && Number.isFinite(lon),
      lat,
      lon,
      hasTimes: params.has("x") && Number.isFinite(times) && times >= TIMES_MIN && times <= TIMES_MAX,
      times
    };
    const selected = params.get("sel") || "";
    if (!period && !era && !selected && !view.hasCenter && !view.hasTimes) return false;
    restoring = true;
    try {
      // period 优先；只有旧链接的 era 时按五个大时期还原。
      const setPeriod = typeof instance.setPeriod === "function" ? instance.setPeriod.bind(instance) : null;
      if (period && setPeriod && setPeriod(period)) {
        // 已按分期还原。
      } else {
        const index = eraNames().indexOf(era);
        if (index >= 0) instance.setEra(index);
      }
      selection = { kind: "", id: "" };
      applySelection(selected, view);
      // 选中要素可能自带定位，最后再套用链接里的中心和倍数，视图才和分享时一致。
      applyView(view);
      if (selection.kind === "point" && selection.id) holdView(view, selection.id);
    } finally {
      restoring = false;
    }
    write();
    return true;
  }

  function onSelect(event) {
    if (restoring) return;
    const detail = (event && event.detail) || {};
    selection = { kind: detail.kind || "", id: detail.id || "" };
    schedule();
  }

  // 切「文献原图」开关：选中的那条记载在新模式里重新打开，两种模式看到的是同一条。
  // 读者已经动过地图就不抢视野；重新打开后把视野摆回切换前的位置。
  function onMode() {
    if (restoring || userMoved || selection.kind !== "history" || !selection.id) return;
    const instance = atlas();
    const instanceMap = map();
    const times = instance ? instance.times : 0;
    const view = instance && instanceMap
      ? {
        hasCenter: true,
        lat: instanceMap.getCenter().lat,
        lon: instanceMap.getCenter().lng,
        hasTimes: Number.isFinite(times) && times > 0,
        times
      }
      : null;
    applySelection(selection.kind + ":" + selection.id, view);
    if (view) applyView(view);
    schedule();
  }

  function bind() {
    const instanceMap = map();
    if (!instanceMap) return false;
    instanceMap.on("moveend", schedule);
    instanceMap.on("zoomend", schedule);
    document.addEventListener("atlas-era", schedule);
    document.addEventListener("atlas-period", schedule);
    document.addEventListener("atlas-select", onSelect);
    document.addEventListener("atlas-mode", onMode);
    const host = document.getElementById("atlasMap");
    if (host) {
      ["pointerdown", "wheel", "keydown", "touchstart"].forEach(type => {
        host.addEventListener(type, () => { userMoved = true; }, { passive: true });
      });
    }
    // 手动改地址栏的 hash 不会重新加载页面，这里同样还原一次。
    window.addEventListener("hashchange", () => { if (!restoring) restore(); });
    return true;
  }

  function init() {
    if (!bind()) return;
    restore();
    // 没带参数打开时也把当前视图写进地址栏，读者随时可以直接复制。
    write();
  }

  window.atlasDeepLink = {
    restore,
    write,
    get state() {
      const state = currentState();
      return state ? { ...state, selection: { ...selection } } : null;
    }
  };

  init();
})();
