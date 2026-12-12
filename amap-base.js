// 公开部署可填写受域名限制的 Web 端 Key 与已配置好的 HTTPS 代理。禁止在此填写安全密钥。
// serviceHost 指向 Netlify 代理；Web 端 Key 由代理的 /atlas-config.json 运行时下发，无需写在此处。
window.ATLAS_AMAP = { webKey: "", serviceHost: "https://serene-halva-e40c03.netlify.app/_AMapService" };

(() => {
  "use strict";
  function gcj(p) {
    const { lat, lng } = p;
    // 研究数据的坐标保留 WGS84，转换只发生在显示投影中。
    if (lng<72.004 || lng>137.8347 || lat<0.8293 || lat>55.8271) return p;
    const x = lng-105, y = lat-35, pi = Math.PI, sin = t => Math.sin(t*pi);
    const wave = (20*sin(6*x) + 20*sin(2*x))*2/3;
    const root = Math.sqrt(Math.abs(x));
    const dy = -100+2*x+3*y+.2*y*y+.1*x*y+.2*root+wave
      +(20*sin(y)+40*sin(y/3)+160*sin(y/12)+320*sin(y/30))*2/3;
    const dx = 300+x+2*y+.1*x*x+.1*x*y+.1*root+wave
      +(20*sin(x)+40*sin(x/3)+150*sin(x/12)+300*sin(x/30))*2/3;
    const e = .006693421622965943, a = 6378245, r = lat*pi/180;
    const m = 1-e*Math.sin(r)**2;
    return L.latLng(lat+dy*180*m**1.5/(a*(1-e)*pi), lng+dx*180*Math.sqrt(m)/(a*Math.cos(r)*pi));
  }

  function crs() {
    const merc = L.Projection.SphericalMercator;
    const projection = {
      bounds: merc.bounds,
      project(p) { return merc.project(gcj(p)); },
      unproject(xy) {
        const q = merc.unproject(xy);
        let p = q;
        for (let i=0; i<5; i++) {
          const t = gcj(p);
          const dy = q.lat-t.lat, dx = q.lng-t.lng;
          if (Math.abs(dx)+Math.abs(dy)<1e-11) break;
          p = L.latLng(p.lat+dy,p.lng+dx);
        }
        return p;
      }
    };
    return L.extend({}, L.CRS.EPSG3857, { code: "GCJ02:WebMercator", projection });
  }


  function validProxy(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && !url.username && !url.password &&
        !url.search && !url.hash && url.pathname === "/_AMapService";
    } catch { return false; }
  }

  function attach(map, host, status) {
    const cfg = window.ATLAS_AMAP || {};
    const caption = document.getElementById("basemapCaption");
    const open = document.createElement("button");
    open.className = "reload-base";
    open.id = "configureAmap";
    open.textContent = "连接高德";
    open.type = "button";
    caption.append(open);
    const access = document.createElement("button");
    access.id = "amapGate";
    access.type = "button";
    access.textContent = "连接高德地图 · 输入 Web 端 Key";
    access.style.cssText = "position:absolute;z-index:38;left:50%;bottom:68px;transform:translateX(-50%);width:max-content;max-width:92%;padding:12px 18px;color:white;background:#215e57;border:2px solid white;box-shadow:0 3px 15px #18372f33;border-radius:9px;font-size:14px;cursor:pointer";
    host.parentElement.append(access);
    const dialog = document.createElement("dialog");
    dialog.id = "amapSetup";
    dialog.setAttribute("aria-labelledby", "amapSetupTitle");
    dialog.innerHTML = `
      <style>
        #amapSetup { color:#152725;background:#fffcf5;border:1px solid #b0c3b9;border-radius:14px;padding:22px;width:min(418px,91vw);max-height:90dvh;box-sizing:border-box;overflow:auto; }
        #amapSetup::backdrop { background:#10272480 }
        #amapSetup h2 { font:700 23px/1.3 SimSun,serif;margin:0 0 10px; }
        #amapSetup p { color:#425e56;font-size:13px;line-height:1.65;margin:10px 0; }
        #amapSetup label { display:block;font-size:14px;margin:14px 0 5px;font-weight:600; }
        #amapSetup input { display:block;width:100%;font:inherit;font-size:15px;padding:9px 11px;border:1px solid #829d94;border-radius:6px; }
        #amapSetup a { text-decoration:underline;text-underline-offset:3px; }
        #amapSetup menu { display:flex;gap:10px;justify-content:flex-end;padding:0;margin:16px 0 0; }
        #amapSetup button { cursor:pointer;border-radius:7px;border:1px solid #adc1b6;padding:9px 15px;background:transparent;color:#214f46;font-size:14px; }
        #amapSetup button[type=submit] { color:white;background:#245f55;border-color:#245f55; }
      </style>
      <form autocomplete="off" method="dialog">
        <h2 id="amapSetupTitle">连接高德地图</h2>
        <p>从<a href="https://console.amap.com/dev/key/app" target="_blank" rel="noopener noreferrer">高德控制台</a>复制同一个 Web 端（JS API）应用的两项配置。域名白名单填 longmaogithub.github.io。</p>
        <label for="amapKey">Web 端 Key</label>
        <input id="amapKey" type="password" required autocomplete="off" spellcheck="false" maxlength="96">
        <label for="amapCode">安全密钥（securityJsCode）</label>
        <input id="amapCode" type="password" required autocomplete="off" spellcheck="false" maxlength="96">
        <p>仅在本人设备上临时调试。配置留在本页内存中，供高德 JS API 鉴权。刷新页面后重新填写。不要在公共电脑上输入。</p>
        <p><a href="https://github.com/longmaogithub/geoai-dialect-atlas/blob/main/docs/amap-setup.md" target="_blank" rel="noopener noreferrer">查看全站安全代理配置</a></p>
        <p role="alert" style="color:#943b22" hidden></p>
        <menu><button type="button">取消</button><button type="submit">连接地图</button></menu>
      </form>`;
    document.body.append(dialog);
    const form = dialog.querySelector("form");
    const error = form.querySelector("[role=alert]");
    let local = null, layer = null, loader = null, timer, raf, generation = 0;
    function configure() {
      if (layer || loader) {
        if (!confirm("重新配置会刷新页面并清除本次临时输入，继续吗？")) return;
        const url = new URL(location.href);
        url.searchParams.set("configure","1");
        location.replace(url.href);
        return;
      }
      error.hidden=true;
      dialog.showModal();
    }
    access.onclick = open.onclick = configure;
    form.querySelector("[type=button]").onclick = () => dialog.close();
    dialog.addEventListener("close", () => form.reset());
    form.addEventListener("submit", e => {
      e.preventDefault();
      const webKey = form.querySelector("#amapKey").value.trim();
      const code = form.querySelector("#amapCode").value.trim();
      if (![webKey, code].every(val => /^[a-zA-Z0-9_-]{16,96}$/.test(val)) || code === webKey) {
        error.textContent = "请核对 Web 端 Key 和安全密钥，分别填写两项，不要带引号或空格。";
        error.hidden=false;
        return;
      }
      local = {webKey, code};
      form.reset();
      dialog.close();
      start();
    });

    function center() {
      const p = gcj(map.containerPointToLatLng(map.getSize().divideBy(2)));
      return [p.lng,p.lat];
    }
    const level = document.createElement("small");
    level.id = "amapLevel";
    caption.prepend(level);
    let settle, lastView = "", recovered = false;

    function reportZoom() {
      if (!layer?.getZoom) return true;
      const z = Number(layer.getZoom());
      level.textContent = Number.isFinite(z) ? "底图 " + z.toFixed(1) + " 级 · " : "";
      if (Math.abs(z - map.getZoom()) > .015) return false;
      if (layer.getCenter) {
        const actual = layer.getCenter();
        const a = L.Projection.SphericalMercator.project(L.latLng(actual.lat,actual.lng));
        const b = map.options.crs.projection.project(map.containerPointToLatLng(map.getSize().divideBy(2)));
        const pixels = a.distanceTo(b) * map.options.crs.scale(z) / 40075016.686;
        if (pixels > 3) return false;
      }
      return true;
    }

    // 在拖动或滚轮结束后检查实际视野，防止异步渲染把底图留在旧级别。
    function verifyCamera() {
      if (!layer || reportZoom()) return;
      if (!recovered) {
        recovered = true;
        start(true);
      } else {
        finish("error");
      }
    }

    function sync() {
      if (!layer) return;
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (!layer) return;
        const z = map.getZoom(), point = center();
        const id = [z,...point].join(",");
        if (id !== lastView) {
          lastView = id;
          recovered = false;
        }
        try {
          if (typeof layer.setZoom === "function" && typeof layer.setCenter === "function") {
            if (Math.abs(Number(layer.getZoom()) - z) > .00001) layer.setZoom(z, true);
            layer.setCenter(point, true);
          } else {
            layer.setZoomAndCenter(z,point,true);
          }
          reportZoom();
        } catch {
          try { layer.setZoomAndCenter(z, point, true); }
          catch { finish("error"); return; }
        }
        settle = setTimeout(verifyCamera, 380);
      });
    }
    function finish(result) {
      clearTimeout(timer);
      host.setAttribute("aria-busy","false");
      open.textContent = local ? "断开 / 重连" : "连接高德";
      status(result);
    }
    function start(realign = false) {
      clearTimeout(settle);
      if (!realign) recovered=false;
      const shared = cfg.webKey && validProxy(cfg.serviceHost);
      if (!local && !shared) {
        status("");
        if (!dialog.open && !access.hidden) configure();
        return;
      }
      const ticket = ++generation;
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      if (loader) loader.remove();
      if (layer) { layer.destroy(); layer=null; host.replaceChildren(); }
      access.hidden = true;
      open.textContent = local ? "断开 / 重连" : "连接高德";
      status("");
      host.setAttribute("aria-busy","true");
      const fail = () => { if (generation === ticket) finish("error"); };
      timer = setTimeout(() => finish("timeout"),12000);
      function init() {
        if (generation !== ticket) return;
        try {
          layer = new AMap.Map(host, {
            viewMode:"2D", center:center(), zoom:map.getZoom(), zooms:[3,19], resizeEnable:true,
            // 缩放总开关也会限制程序设定级别。滚轮和手势只交给上层处理一次。
            dragEnable:true, zoomEnable:true, rotateEnable:false, keyboardEnable:false,
            animateEnable:false, jogEnable:false
          });
          let firstFrame = true;
          layer.on("complete", () => {
            if (generation !== ticket) return;
            finish("");
            if (firstFrame) { firstFrame=false; sync(); }
          });
          layer.on("error", fail);
          sync();
        } catch { fail(); }
      }
      if (window.AMap && window.AMap.Map) { init(); return; }
      window._AMapSecurityConfig = local
        ? {securityJsCode:local.code}
        : {serviceHost:cfg.serviceHost};
      loader = document.createElement("script");
      loader.src = "https://webapi.amap.com/maps?v=2.0&key="+encodeURIComponent(local ? local.webKey : cfg.webKey);
      loader.onload = init;
      loader.onerror = fail;
      document.head.appendChild(loader);
    }
    host.style.isolation="isolate";
    host.style.setProperty("position","absolute","important");
    map.on("zoom move resize zoomend moveend",sync);
    let reconnect;
    const url = new URL(location.href);
    const wantsSettings = url.searchParams.get("configure")==="1";
    if (wantsSettings) {
      url.searchParams.delete("configure");
      history.replaceState(null,"",url);
      configure();
    } else if (cfg.webKey && validProxy(cfg.serviceHost)) { access.hidden = open.hidden = true; start(); }
    else if (validProxy(cfg.serviceHost)) {
      const origin = new URL(cfg.serviceHost).origin;
      access.hidden = open.hidden = true;
      host.setAttribute("aria-busy","true");
      const connect = async () => {
        const response = await fetch(origin + "/atlas-config.json", {
          credentials:"omit", redirect:"error", cache:"no-store", signal:AbortSignal.timeout(8500)
        });
        if (!response.ok) throw Error("map configuration");
        const {webKey} = await response.json();
        if (!/^[a-zA-Z0-9_-]{16,96}$/.test(webKey || "")) throw Error("invalid key");
        if (local || dialog.open) return;
        cfg.webKey=webKey;
        start();
      };
      connect().catch(() => { if (!local) finish("error"); });
      reconnect = () => {
        if (cfg.webKey || local) start();
        else connect().catch(() => finish("error"));
      };
    }
    window.addEventListener("pagehide", () => {
      if (!local) return;
      generation++;
      clearTimeout(settle);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      form.reset();
      local=null;
      delete window._AMapSecurityConfig;
      if (layer) layer.destroy();
      layer=null;
    });
    window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });
    return reconnect || (() => { if (local || cfg.webKey) start(); else configure(); });
  }
  window.AtlasBase = {crs, attach};
})();
