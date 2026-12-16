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

    def clean_legend():
        legend = page.locator("#layerPanel")
        assert not legend.locator("#historyConcept, .compare-record, .history-card").count()
        # 包括收起的城址、待考条目和以往年代。
        text = legend.text_content()
        for sample in ("茄子", "落苏", "落蘇", "矮瓜", "瞪眼", "苦荼", "乳汁", "筭筒瓜",
                       "蜀人谓", "沈括", "比较各地怎么说", "查说法"):
            assert sample not in text, sample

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
        clean_legend()
        titles = page.locator(".comparison-title")
        assert titles.all_text_contents() == ["巴蜀"]
        period("weijin")
        assert track.input_value() == "bashu" and reference() == raw and before == camera()
        clean_legend()
        assert titles.all_text_contents() == ["巴蜀"]
        assert not page.locator(".comparison-overlap").count()
        assert page.locator('[data-history="weijin-guopu-shu"].history-area').get_attribute("data-scope") == "people"
        titles.first.click()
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
        clean_legend()
        assert titles.all_text_contents() == ["吴地"]
        assert page.locator('.history-area[data-history="weijin-wuchu"]').get_attribute("data-scope") == "muted"
        period("beisong")
        assert reference() == raw and before == camera()
        clean_legend()
        assert not page.locator(".comparison-overlap").count()
        assert titles.all_text_contents() == ["吴地"]
        page.locator("#historyWords summary").click()
        concept = page.locator("#historyConcept")
        assert concept.input_value() == ""
        concept.select_option("茄子")
        words = page.locator("#historyWordList")
        assert words.locator('.compare-word a[href^="https://"]').count() >= 2
        assert titles.all_text_contents() == ["吴地"]
        words.locator("button").first.click()
        assert page.evaluate("atlasMap.periodId") == "suitang"
        assert "北宋笔记追述五代" in popup.inner_text()
        clean_legend()
        concept.select_option("瞪眼")
        words.locator("button").filter(has_text="东汉").first.click()
        assert titles.all_text_contents() == ["矔"]
        concept.select_option("亭長")
        words.locator("button").filter(has_text="西汉").first.click()
        assert page.locator(".comparison-mark").count() >= 1
        page.evaluate("() => { atlasMap.map.closePopup(); }")
        # 城址会定位至街区，回到全国视野再检查原图区块。
        page.evaluate("() => { atlasMap.map.setView([33, 111], 5, {animate:false}); }")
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
        period("qing")
        clean_legend()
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
