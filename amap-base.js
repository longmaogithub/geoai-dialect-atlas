// 可选 Web 端 Key 和代理地址。绝对不要把安全密钥写入这个文件。
window.ATLAS_AMAP = { webKey: "", serviceHost: "" };

/* 高德 URI 地图视野是唯一的地理底图。Leaflet 处理专题图、相机和输入，
 * 不读写跨域地图内部内容，不调用非公开瓦片服务。 */
(() => {
  "use strict";
  const uri = "https://www.amap.com/ssr/embed/view";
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

  // 可选配置只包含浏览器公开 Key 与服务代理的 HTTPS 地址，安全密钥只存在服务端。
  function attach(map, host, status) {
    const cfg = window.ATLAS_AMAP || {};
    if (!cfg.webKey || !cfg.serviceHost) return embed(map, host, status);
    const address = new URL(cfg.serviceHost);
    if (address.protocol !== "https:" || address.username || address.password ||
        address.search || address.hash || address.pathname !== "/_AMapService") {
      return embed(map, host, status);
    }
    let layer, loader, timeout, raf;
    function center() {
      const q = gcj(map.getCenter());
      return [q.lng, q.lat];
    }
    function sync() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        if (layer) layer.setZoomAndCenter(map.getZoom(), center(), true, 0);
      });
    }
    function fail() {
      clearTimeout(timeout);
      status("error");
    }
    function init() {
      try {
        layer = new AMap.Map(host, {
          viewMode:"2D", center:center(), zoom:map.getZoom(), zooms:[3,19], resizeEnable:true,
          dragEnable:false, zoomEnable:false, rotateEnable:false, keyboardEnable:false,
          doubleClickZoom:false, scrollWheel:false, touchZoom:false, animateEnable:false
        });
        layer.on("complete", () => {clearTimeout(timeout);status("");sync();});
        layer.on("error",fail);
      } catch { fail(); }
    }
    function start() {
      clearTimeout(timeout);
      if (loader) loader.remove();
      if (layer) {layer.destroy();layer=null;}
      status("");
      timeout = setTimeout(() => status("timeout"),12000);
      if (window.AMap && window.AMap.Map) { init(); return; }
      window._AMapSecurityConfig = {serviceHost:address.href};
      loader = document.createElement("script");
      loader.src = "https://webapi.amap.com/maps?v=2.0&key="+encodeURIComponent(cfg.webKey);
      loader.onload = init;
      loader.onerror = fail;
      document.head.appendChild(loader);
    }
    map.on("move resize moveend", sync);
    start();
    return start;
  }

  function embed(map, host, status) {
    let active, settle, timeout;
    const place = () => {
      if (!active) return;
      const {frame, center, z} = active;
      const xy = map.latLngToContainerPoint(center);
      const scale = map.getZoomScale(map.getZoom(), z);
      const delta = xy.subtract(map.getSize().divideBy(2));
      frame.style.transform = "translate("+delta.x+"px,"+delta.y+"px) scale("+scale+")";
    };
    function update(force=false) {
      window.clearTimeout(settle);
      if (!navigator.onLine) return;
      const size = map.getSize();
      if (!size.x || !size.y) return;
      const center = map.containerPointToLatLng(size.divideBy(2));
      const camera = gcj(center);
      const z = Math.min(18, Math.max(3, Math.round(map.getZoom())));
      const scale = map.getZoomScale(map.getZoom(),z);
      const params = new URLSearchParams({
        lng:camera.lng.toFixed(8), lat:camera.lat.toFixed(8), zoom:z,
        platform:"pc", maptype:"roadmap", src:"geoai-dialect-atlas"
      });
      const src = uri+"?"+params;
      if (!force && active && active.frame.src === src && active.scale === scale &&
          active.size.equals(size)) return;
      const frame = document.createElement("iframe");
      frame.title = "高德地图 · 现代地名";
      frame.tabIndex = -1;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.width = Math.round(size.x/scale);
      frame.height = Math.round(size.y/scale);
      frame.style.left = (size.x-frame.width)/2+"px";
      frame.style.top = (size.y-frame.height)/2+"px";
      frame.style.transform = "scale("+scale+")";
      host.setAttribute("aria-busy", "true");
      // 只保留一个视野，避免拖动时向浏览器的后退记录写入 URL。
      active = {frame, center, z, size, scale};
      clearTimeout(timeout);
      timeout = setTimeout(() => status("timeout"), 12000);
      status("");
      frame.addEventListener("load", () => {
        if (frame !== active.frame) return;
        clearTimeout(timeout);
        host.setAttribute("aria-busy", "false");
        frame.classList.add("ready");
        status("");
      });
      frame.addEventListener("error", () => {
        if (frame !== active.frame) return;
        clearTimeout(timeout);
        status("error");
      });
      frame.src = src;
      host.replaceChildren(frame);
    }
    function schedule() {
      clearTimeout(settle);
      settle = setTimeout(update, 140);
    }
    map.on("movestart",()=>clearTimeout(settle));
    map.on("move", place).on("moveend resize", schedule);
    update();
    return () => update(true);
  }
  window.AtlasBase = {crs, attach};
})();
