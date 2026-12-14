"""高德 JS API 单图、内存输入、刷新清除、代理注入和无凭据行为。全部请求由本地响应模拟。"""
import re

from playwright.sync_api import sync_playwright
from verify_map import REPO, start_server, wait_points, wait_idle, SDK, VIEW_RE

KEY, DEMO = "demo-user-public-key", "session-only-example"
PROXY = "https://proxy.example.org/_AMapService"


def exercise(browser, base, width, shared=False, automatic=False):
    ctx = browser.new_context(viewport={"width":width, "height":840})
    page=ctx.new_page()
    page.set_default_timeout(6000)
    errors, requests = [], []
    page.on("pageerror", lambda e:errors.append(str(e)))
    page.on("request",lambda r:requests.append(r.url))
    # 仓库里的 amap-base.js 可能已指向正式代理；测试一律改写成本地模拟的代理，无凭据时保持为空。
    src=(REPO / "amap-base.js").read_text(encoding="utf8")
    if shared:
        src=re.sub(r"window\.ATLAS_AMAP = \{[^}]*\};",
                   f'window.ATLAS_AMAP = {{ webKey: "{KEY}", serviceHost: "{PROXY}" }};', src)
        if automatic:
            src=re.sub(r'webKey: "[^"]*"', 'webKey: ""', src, count=1)
            page.route("https://proxy.example.org/atlas-config.json",lambda r:r.fulfill(
                json={"webKey":KEY},headers={"access-control-allow-origin":"*"}))
    else:
        src=re.sub(r"window\.ATLAS_AMAP = \{[^}]*\};",
                   'window.ATLAS_AMAP = { webKey: "", serviceHost: "" };', src)
    page.route("**/amap-base.js*", lambda r:r.fulfill(content_type="text/javascript",body=src))
    def fake(route):
        assert "v=2.0&key="+KEY in route.request.url
        expected = "serviceHost" if shared else "securityJsCode"
        header = f"if(window._AMapSecurityConfig.{expected} !== '{PROXY if shared else DEMO}') throw Error('credentials');"
        route.fulfill(content_type="text/javascript",body=header+SDK)
    page.route(VIEW_RE,fake)
    # 旧的多页入口 classroom.html 已随改版删除；两种模式都走同一个单页。
    page.goto(base+("/#atlas" if shared else "/?configure=1#atlas"))
    wait_points(page)
    # 深链接会把期次、中心和倍数写进地址栏，锚点 #atlas 被状态参数取代；
    # 这里只要求仍停在同一个单页上，没有跳到别的页面。
    root, _, anchor = page.url.partition("#")
    assert root.endswith(("/","/?configure=1")) and (anchor=="atlas" or anchor.startswith(("period=","era="))), page.url
    assert not page.locator("iframe,.standard-map,#basemapSwitcher").count()
    if not shared:
        assert not [url for url in requests if url.startswith("https:")]
        form = page.locator("#amapSetup")
        assert form.is_visible()
        assert form.evaluate("el=>el.scrollWidth<=el.clientWidth")
        form.locator("#amapKey").fill(KEY)
        form.locator("#amapCode").fill(KEY)
        form.locator("button[type=submit]").click()
        assert form.get_by_role("alert").is_visible()
        form.locator("#amapCode").fill(DEMO)
        form.locator("button[type=submit]").click()
        assert not form.is_visible()
        assert form.locator("#amapCode").input_value()==""
    page.wait_for_selector("#geoBase[data-ready]")
    geo=page.locator("#geoBase")
    # 真实滚轮事件。分别读取 SDK 应用后的级别和专题图级别，不能只检查上层。
    if width >= 1000:
        # 刷新底图排在署名左边；底图级别和底图名称不再显示。
        tools, attribution = page.locator("#basemapTools"), page.locator(".leaflet-control-attribution")
        t_box, a_box = tools.bounding_box(), attribution.bounding_box()
        assert t_box["x"] + t_box["width"] <= a_box["x"] + 1, (t_box, a_box)
        assert abs(t_box["y"] - a_box["y"]) < 6, (t_box, a_box)
        assert page.locator("#amapLevel").count() == 0
        assert page.locator("#basemapCaption").count() == 0
        frame=page.locator("#atlasMap")
        frame.scroll_into_view_if_needed()
        rect=frame.bounding_box()
        x,y=rect["x"]+rect["width"]*.63,rect["y"]+rect["height"]*.42
        page.mouse.move(x,y)
        wait_idle(page)
        initial=float(geo.get_attribute("data-z"))
        if automatic:
            assert page.locator("#amapGate").is_hidden()
            assert page.locator("#configureAmap").is_hidden()
            assert page.locator("#amapSetup").is_hidden()
            assert any(url.endswith("atlas-config.json") for url in requests)
        for delta in [-120,-120,120]:
            page.mouse.wheel(0,delta)
            wait_idle(page)
            actual=float(geo.get_attribute("data-z"))
            target=page.evaluate("atlasMap.map.getZoom()")
            assert abs(target-actual)<1e-5 and (actual-initial)*delta<0,(initial,actual,target)
            initial=actual
        before=float(geo.get_attribute("data-lng"))
        page.mouse.down()
        page.mouse.move(x-62,y+35,steps=8)
        page.mouse.up()
        wait_idle(page)
        assert float(geo.get_attribute("data-lng"))>before
        print("PASS",width,"滚轮两放一缩及拖动，底图级别与上层一致")
    page.evaluate("() => {atlasMap.map.setView([32.04,118.78], 11.5, {animate:false})}")
    wait_idle(page)
    geo=page.locator("#geoBase")
    assert float(geo.get_attribute("data-z")) == 11.5
    lng,lat=[float(geo.get_attribute("data-"+k)) for k in ("lng","lat")]
    assert 118.782<lng<118.788 and 32.034<lat<32.041, (lng,lat)
    # 离散时间轴的 11 期按钮：切到东汉，底图视野不动。
    page.locator("#timeline button").nth(1).click()
    assert float(geo.get_attribute("data-lng"))==lng
    assert not errors,errors
    assert len([url for url in requests if VIEW_RE.match(url)])==1
    assert not any(DEMO in url or "/ssr/embed" in url for url in requests)
    if not shared:
        assert DEMO not in page.evaluate("JSON.stringify([localStorage,sessionStorage])")
        page.reload()
        wait_points(page)
        assert page.locator("#amapGate").is_visible()
        assert not page.locator("#geoBase[data-ready]").count()
        assert len([url for url in requests if VIEW_RE.match(url)])==1
        page.click("#amapGate")
        assert form.is_visible() and form.locator("#amapCode").input_value()==""
    print("PASS",width,"代理注入与运行时下发" if shared else "单页输入，单图，切换，刷新清除")
    ctx.close()


if __name__ == "__main__":
    server,base=start_server()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in (1280,390,320):
                exercise(browser,base,width)
            exercise(browser,base,1200,True)
            exercise(browser,base,1366,True,True)
            browser.close()
    finally:
        server.shutdown()
