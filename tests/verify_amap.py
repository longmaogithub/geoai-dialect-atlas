"""单一高德底图。使用模拟响应，不在自动测试中发送真实 Key。"""
from playwright.sync_api import sync_playwright
from verify_map import REPO, start_server, open_page, load_marks, wait_points, wait_idle


def exercise(browser, base):
    context = browser.new_context(viewport={"width": 1200, "height": 840})
    raw = (REPO / "amap-base.js").read_text(encoding="utf8")
    i = raw.index("window.ATLAS_AMAP = ")
    configured = raw[:i] + 'window.ATLAS_AMAP = {webKey:"test", serviceHost:"https://proxy.example.org/_AMapService"};' + raw[raw.index(";", i)+1:]
    context.route("**/amap-base.js", lambda route: route.fulfill(content_type="text/javascript",body=configured))
    def fake(route):
        assert "key=test" in route.request.url and "jscode" not in route.request.url
        route.fulfill(content_type="text/javascript",body="""
        if(window._AMapSecurityConfig.serviceHost !== 'https://proxy.example.org/_AMapService') throw Error('serviceHost');
        window.AMap = { Map: class {
          constructor(host, config) { this.host=host; this.setZoomAndCenter(config.zoom,config.center); }
          on(type,fn) { if (type==='complete') fn(); }
          setZoomAndCenter(zoom, center) {
            this.host.dataset.level=String(zoom);
            this.host.dataset.position=center.join(',');
          }
        }};
        """)
    context.route("https://webapi.amap.com/maps?*", fake)
    state = {"mode":"ok","requests":[]}
    page, log = open_page(context, base + "classroom.html?map=amap", state, load_marks())
    wait_points(page)
    assert page.url.endswith("/#atlas")
    assert page.locator("#geoBase iframe,.standard-map,#basemapSwitcher").count() == 0
    assert not state["requests"]
    page.evaluate("() => {atlasMap.map.setView([32.04,118.78], 11.5, {animate:false})}")
    wait_idle(page)
    geo = page.locator("#geoBase")
    assert float(geo.get_attribute("data-level")) == 11.5
    coords = geo.get_attribute("data-position")
    lng, lat = map(float, coords.split(","))
    assert 118.782 < lng < 118.788 and 32.034 < lat < 32.041, coords
    page.locator("#timeline button").nth(1).click()
    assert geo.get_attribute("data-position") == coords
    assert not log["pageerrors"] and not log["errors"], log
    print("PASS 旧链接转入主站，JS API 代理先于地图初始化，视野受同一主图驱动")
    context.close()


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            exercise(browser, base + "/")
            browser.close()
    finally:
        server.shutdown()

