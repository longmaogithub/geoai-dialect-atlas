"""用本地高德替身核对历史地图的三种读法和加载失败时的原图。"""
from playwright.sync_api import sync_playwright
from verify_map import start_server, open_page, load_marks, wait_points, wait_corpus


def exercise(browser, base, width, broken=False):
    context = browser.new_context(viewport={"width": width, "height": 844}, has_touch=width < 500)
    if broken:
        context.route("**/data/historical-comparison.json*", lambda route: route.fulfill(json={"version": 0}))
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(8000)
    wait_points(page)
    wait_corpus(page)

    def period(name):
        page.locator(f'#timeline [data-period="{name}"]').click()
        page.wait_for_function("name => atlasMap.periodId === name", arg=name)

    def reference():
        page.wait_for_timeout(200)
        return page.locator("path.comparison-reference").get_attribute("d")

    def camera():
        return page.evaluate("() => [atlasMap.map.getZoom(), atlasMap.map.getCenter()]")

    period("donghan")
    toggle = page.locator("#layerPanelToggle")
    if toggle.get_attribute("aria-expanded") == "false":
        toggle.click()
    panel = page.locator("#historyCompare")
    panel.wait_for()
    if broken:
        assert "已切回原图" in panel.inner_text()
        assert page.locator(".history-area:visible").count()
        assert not page.locator(".comparison-shape, .history-area[data-scope]").count()
    else:
        track = page.locator("#historyTrack")
        readout = page.locator("#historyReadout")
        assert page.locator('[data-view="compare"]').get_attribute("aria-pressed") == "true"
        track.select_option("bashu")
        page.locator("#locateTrack").click()
        raw = reference()
        before = camera()
        assert raw and page.locator("path.comparison-overlap").count() == 1
        assert "瞪眼" in readout.inner_text()
        period("weijin")
        assert track.input_value() == "bashu" and reference() == raw and before == camera()
        assert "苦荼" in readout.inner_text() and "地理单元" not in panel.inner_text()
        assert not page.locator(".comparison-overlap").count()
        assert page.locator('[data-history="weijin-guopu-shu"].history-area').get_attribute("data-scope") == "people"
        readout.get_by_text("蜀人称茶为", exact=False).click()
        popup = page.locator(".history-card")
        assert "苦荼" in popup.inner_text() and "模型概率" not in popup.inner_text()
        popup.locator("summary").click()
        assert "原称" in popup.inner_text() and popup.locator('a[href^="https://"]').count()
        page.evaluate("() => { atlasMap.map.closePopup(); }")
        period("nanbeichao")
        assert page.locator(".comparison-reference").count() == 1
        assert not page.locator(".comparison-overlap").count()
        period("suitang")
        track.select_option("wu")
        page.locator("#locateTrack").click()
        raw = reference()
        before = camera()
        assert "落苏" in readout.inner_text() and "湩" in readout.inner_text()
        assert page.locator('.history-area[data-history="weijin-wuchu"]').get_attribute("data-scope") == "muted"
        period("beisong")
        assert reference() == raw and before == camera()
        assert "沈括" in readout.inner_text() and not page.locator(".comparison-overlap").count()
        readout.locator(".compare-jump").click()
        assert page.locator("#historyConcept").input_value() == "茄子"
        assert "北宋暂无记载" in readout.inner_text()
        assert readout.locator('.compare-word a[href^="https://"]').count() >= 2
        readout.locator(".compare-word button").first.click()
        assert page.evaluate("atlasMap.periodId") == "suitang"
        assert "北宋笔记追述五代" in popup.inner_text()
        page.locator("#historyConcept").select_option("瞪眼")
        period("donghan")
        assert "矔" in page.locator(".comparison-title").first.inner_text()
        page.locator("#historyConcept").select_option("亭長")
        period("xihan")
        assert page.locator(".comparison-mark").count() >= 1
        page.locator('[data-view="original"]').click()
        assert not page.locator(".comparison-mark, .comparison-title, .history-area[data-scope]").count()
        assert page.locator(".history-area:visible").count()
        page.locator('[data-view="compare"]').click()
        assert track.input_value() == "wu"
        page.locator('#legendTree li[data-layer-id="history:han-wuyang"] input').evaluate("b => b.click()")
        assert page.locator(".comparison-overlap").count()
        page.locator('#legendTree li[data-layer-id="history:han-dongnandanyangkuaiji"] input').evaluate("b => b.click()")
        assert not page.locator(".comparison-shape").count()
        period("nanbeichao")
        assert "暂无记载" in readout.inner_text()
        assert not page.locator(".comparison-overlap").count()
        page.evaluate("() => { atlasMap.map.setView([33, 111], 5, {animate:false}); }")
        page.locator("#geoBase").dispatch_event("mockerror")
        page.locator(".map-place-name").first.wait_for()
        cities = page.locator(".map-place-name").all_text_contents()
        assert len(cities) == len(set(cities)), cities
        assert "底图加载失败" in page.locator("#basemapStatus").inner_text()
        assert page.locator(".map-place-name").first.evaluate("n => getComputedStyle(n).pointerEvents") == "none"
        page.locator("#basemapStatus button").click()
        page.locator(".map-place-name").first.wait_for(state="detached")
        period("modern")
        assert panel.is_hidden() and not page.locator(".comparison-shape, .comparison-title").count()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · " + ("数据缺失回到原图" if broken else "锁定地区、原图、词例出处、跨年代与图例开关"))


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            exercise(browser, base, 1440, broken=True)
            browser.close()
    finally:
        server.shutdown()
