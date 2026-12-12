/*
 * 深链接：把时期、地图中心、放大倍数和选中的要素写进地址栏，打开带参数的链接时还原。
 *
 * 参数放在 hash 里，形如 #era=汉代&lat=34.261&lon=108.9423&x=12.5&sel=history:han-chen
 *   era  时期名（与 data/atlas-data.js 的时期同名）
 *   lat  地图中心纬度，lon 地图中心经度
 *   x    放大倍数，口径同左上角输入框（1 倍为全国视图），不存 Leaflet 的 zoom level
 *   sel  选中的要素：history:文献要素ID、point:调查点ID、dialect:方言节点或县级单元ID
 *
 * 选 hash 而不是 query 的理由：站点是无构建的静态站，GitHub Pages 直接按路径返回文件，
 * query 会随请求发给服务器和各级缓存，hash 只在浏览器里解析——镜像站、离线副本、
 * 本地直接打开文件都不会丢参数；replaceState 改 hash 也不产生历史记录、不触发跳转。
 *
 * 地图在 map.js，选中的要素由它通过 atlas-select / atlas-era 事件告知本文件。
 */
(() => {
  "use strict";

  const TIMES_MIN = 1;
  const TIMES_MAX = 100000;
  const COORD_DIGITS = 4;
  const WRITE_DELAY = 120;
  const RETRY_MS = 250;
  const RETRY_LIMIT = 40;

  let restoring = false;
  let userMoved = false;
  let timer = 0;
  let lastHash = "";
  let selection = { kind: "", id: "" };

  const atlas = () => window.atlasMap || null;
  const map = () => (window.atlasMap && window.atlasMap.map) || null;

  function copyText(path) {
    const value = window.SiteCopy ? window.SiteCopy.path(path) : undefined;
    return typeof value === "string" && value !== "" ? value : "";
  }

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
      era: instance.era || "",
      lat: formatCoord(center.lat),
      lon: formatCoord(center.lng),
      times: formatTimes(instance.times)
    };
  }

  function buildHash() {
    const state = currentState();
    if (!state) return "";
    const parts = [];
    if (state.era) parts.push("era=" + encodeValue(state.era));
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

  function applySelection(value, view) {
    const parsed = parseSelection(value);
    if (!parsed) return;
    selection = parsed;
    const instance = atlas();
    if (!instance) return;
    if (parsed.kind === "history") {
      if (!instance.focusHistory(parsed.id)) selection = { kind: "", id: "" };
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
    if (!era && !selected && !view.hasCenter && !view.hasTimes) return false;
    restoring = true;
    try {
      const index = eraNames().indexOf(era);
      if (index >= 0) instance.setEra(index);
      selection = { kind: "", id: "" };
      applySelection(selected, view);
      // 选中要素可能自带定位，最后再套用链接里的中心和倍数，视图才和分享时一致。
      applyView(view);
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

  function legacyCopy(text) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function setupShare() {
    const button = document.getElementById("copyLink");
    if (!button) return;
    const label = copyText("map.copyLink");
    if (!label || !map()) {
      button.hidden = true;
      return;
    }
    button.hidden = false;
    if (button.dataset.ready === "yes") return;
    button.dataset.ready = "yes";
    button.textContent = label;
    button.addEventListener("click", async () => {
      window.clearTimeout(timer);
      write();
      const url = window.location.href;
      let ok = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          ok = true;
        }
      } catch (error) {
        ok = false;
      }
      if (!ok) ok = legacyCopy(url);
      button.dataset.copied = ok ? "yes" : "no";
      const done = copyText(ok ? "map.copyLinkDone" : "map.copyLinkFailed");
      if (!done) return;
      button.textContent = done;
      window.setTimeout(() => { button.textContent = label; }, 2000);
    });
  }

  function bind() {
    const instanceMap = map();
    if (!instanceMap) return false;
    instanceMap.on("moveend", schedule);
    instanceMap.on("zoomend", schedule);
    document.addEventListener("atlas-era", schedule);
    document.addEventListener("atlas-select", onSelect);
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
    setupShare();
    if (window.SiteCopy && window.SiteCopy.load) window.SiteCopy.load().then(setupShare);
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
