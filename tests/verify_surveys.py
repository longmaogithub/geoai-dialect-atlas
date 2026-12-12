"""离线核对覆盖清单、地图与双向检索，在桌面和手机复用相同记录 ID。"""
from playwright.sync_api import sync_playwright

from verify_map import load_marks, open_page, start_server, wait_points


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(9000)
    wait_points(page)
    select = page.locator("#coverageSelect")
    page.wait_for_selector("#coverageSelect:enabled")
    assert select.locator("optgroup").nth(0).locator("option").count() == 16
    assert select.locator("optgroup").nth(1).locator("option").count() == 24
    detail = page.locator("#coverageDetail")
    assert "18 → 25" in detail.inner_text() and detail.locator(".added").count() == 7
    assert page.locator("#searchCount").inner_text() == str(22361 + 18)
    select.select_option("a:mandarin:兰银官话")
    assert "尚无" in detail.inner_text() and "甘肃省" in detail.inner_text()
    select.select_option("a:ping:平话")
    assert "Pinghua" in detail.inner_text()
    detail.get_by_text("检索全区").click()
    assert page.locator("#searchCount").inner_text() == "203"
    select.select_option("a:mandarin:江淮官话")
    assert "2 → 3" in detail.inner_text()
    detail.get_by_text("＋南京").click()
    assert page.locator("#placeFilter").input_value() == "Nanjing"
    assert page.locator("#searchCount").inner_text() == "229"
    page.fill("#wordSearch", "膝")
    key = "liu2007:Nanjing-153_knee-2"
    card = page.locator(f'#searchResults article[data-record-id="{key}"]')
    text = card.inner_text()
    assert all(t in text for t in ("南京", "波羅蓋", "膝", "未注明", "2007", "市县级概位", "第 1552 行"))
    assert "第  页" not in text and "zenodo.13254682" in card.locator("a").first.get_attribute("href")
    page.click("#clearSearch")
    page.fill("#wordSearch", "波罗盖")
    assert card.count() == 1
    card.get_by_text("在地图中查看").click()
    focus = page.locator(".point-popup .is-focus")
    focus.wait_for()
    assert focus.get_attribute("data-record-id") == key and "波羅蓋" in focus.inner_text()
    assert "调查年代未注明" in page.locator(".point-popup").inner_text()
    page.locator(".point-popup button").click()
    assert page.locator("#placeFilter").input_value() == "Nanjing"
    assert page.locator("#searchCount").inner_text() == "229"
    page.select_option("#placeFilter", "Suzhou")
    page.select_option("#sourceFilter", "liu2007")
    assert page.locator("#searchCount").inner_text() == "219"
    page.select_option("#sourceFilter", "beida1964")
    assert page.locator("#searchCount").inner_text() == "1053"
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 两级清单、调查地、词形、出处与地图互查")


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
