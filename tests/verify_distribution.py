"""词语分布的桌面、触屏双向定位验收。底图使用本机 JS API 测试替身，不保存截图。"""
from playwright.sync_api import sync_playwright

from verify_map import load_marks, map_state, open_page, start_server, wait_points


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 810}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5500)
    wait_points(page)
    click = page.tap if mobile else page.click
    initial = map_state(page)
    cards = page.locator("#searchResults .record-card")
    current = page.locator("#searchResults [aria-current=true]")
    points = page.locator("#atlasMap .result-point")
    regions = page.locator("#atlasMap .result-region")
    popup = page.locator(".result-popup")

    def counts(total, surveys, areas, missing=0):
        assert page.locator("#searchCount").inner_text() == str(total)
        label = page.locator("#resultCounts").inner_text()
        assert label == f"{total} 条 · {surveys} 个调查点 · {areas} 个文献区域 · {missing} 条位置待考", label
        assert label in page.locator("#resultSummary").inner_text()
        assert points.count() == surveys and regions.count() == areas
        records = page.locator("#atlasMap [data-result-key]").evaluate_all("ns=>ns.map(n=>Number(n.dataset.count))")
        assert sum(records) == total - missing
        assert not page.locator(".evidence-dot,.contact-site,.dialect-range").count()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    def selected(key):
        assert current.get_attribute("data-record-id") == popup.get_attribute("data-record-id") == key
        assert page.locator("#atlasMap [data-result-key].is-selected").count() == 1

    page.fill("#wordSearch", "太阳")
    counts(48, 25, 0)
    assert cards.count() == 40
    click("#showDistribution")
    click('#atlasMap [data-result-key="survey:Changsha"]')
    selected("Changsha-1_sun-1")
    assert cards.count() == 8
    page.select_option(".result-choices", "liu2007:Changsha-133_sun-1")
    selected("liu2007:Changsha-133_sun-1")
    assert "原表第" in popup.inner_text() and "zenodo.13254682" in popup.locator("a").first.get_attribute("href")
    click("#backToResults")
    assert page.locator("#wordSearch").input_value() == "太阳"
    assert current.bounding_box()["y"] < 810
    click("#loadEarlier")
    assert cards.count() == 48 and len(set(cards.evaluate_all("ns=>ns.map(n=>n.dataset.recordId)"))) == 48
    counts(48, 25, 0)
    page.fill("#wordSearch", "茄子")
    counts(24, 18, 3)
    click('#searchResults [data-record-id="Suzhou-159_eggplant-2"] .record-form')
    selected("Suzhou-159_eggplant-2")
    assert map_state(page)["zoom"] >= 13
    page.select_option(".result-choices", "Suzhou-159_eggplant-1")
    selected("Suzhou-159_eggplant-1")
    assert "綠素" in popup.inner_text() and "页" in popup.inner_text()
    click("#resetMap")
    assert popup.count() == 0 and regions.first.is_visible()
    click("#timeline button:nth-child(4)")
    counts(2, 0, 1)
    assert page.locator("#eraFilter").input_value() == "明清"
    click('#atlasMap [data-result-key="region:mingqing-yue"]')
    selected("hist-guangdongxinyu-mingqing-hebaoqie")
    page.select_option(".result-choices", "hist-guangdongxinyu-mingqing-aigua")
    selected("hist-guangdongxinyu-mingqing-aigua")
    assert "矮瓜" in popup.inner_text() and "广东新语" in popup.inner_text()
    click("#backToResults")
    click('#searchResults [aria-current] button')
    selected("hist-guangdongxinyu-mingqing-aigua")
    assert not page.locator(".search-pin").count() and map_state(page)["zoom"] < 9
    click("#allResultEras")
    counts(24, 18, 3)
    page.select_option("#dialectFilter", "吴语")
    counts(3, 2, 0)
    page.select_option("#eraFilter", "宋代")
    counts(0, 0, 0)
    assert not cards.count() and not popup.count() and not current.count()
    assert "没有符合" in page.locator("#searchMeta").inner_text()
    click("#clearSearch")
    page.fill("#wordSearch", "老虎")
    counts(22, 18, 2, 1)
    card = cards.filter(has_text="未上图")
    assert "伯都" in card.inner_text()
    click('#searchResults [data-record-id="hist-fangyan-han-bodu"] button')
    assert "自關東西" in page.locator("#historyList").inner_text() and not popup.count()
    page.fill("#wordSearch", "伯都")
    counts(1, 0, 0, 1)
    assert not page.locator("#historyList article").count()
    click("#exitResults")
    assert page.locator("#resultBar").is_hidden() and page.locator("#resultLink").is_hidden()
    assert page.locator("#searchCount").inner_text() == "22379"
    assert page.locator("#atlasMap .evidence-dot").count() == 25 and not points.count()
    assert map_state(page) == initial
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 全量分布、跨页选词、词形出处、分期、区域、待考、未命中及恢复")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
