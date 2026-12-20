"""Browser checks for the atlas navigation, reading mode and chronology."""
from playwright.sync_api import sync_playwright
from verify_map import start_server, open_page, load_marks, wait_corpus, wait_points, wait_idle


def exercise(browser, base, width, height):
    context = browser.new_context(
        viewport={"width": width, "height": height},
        reduced_motion="reduce" if width < 400 else "no-preference",
    )
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    wait_points(page)
    wait_corpus(page)
    wait_idle(page)
    page.wait_for_selector("#navCompare")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('650 24px AtlasSong','中国方言地图')")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert page.evaluate("""() => [...document.querySelectorAll(
        '.masthead button, .brand-chip, #timeline strong, #timeline span'
    )].every(el => el.scrollWidth <= el.clientWidth + 1)""")
    panel = page.locator("#layerPanel")
    if width <= 720:
        initial = panel.bounding_box()["height"]
        page.click("#largeLegend")
        page.wait_for_function("""size => document.querySelector('#layerPanel')
                               .getBoundingClientRect().height > size + 60""", arg=initial)
        page.keyboard.press("Escape")
        assert page.locator("#largeLegend").get_attribute("aria-pressed") == "false"
    page.click("#focusMap")
    panel.wait_for(state="hidden")
    for selector in (".masthead nav", ".imprint", ".map-bottom", "#basemapTools", ".hud-left"):
        assert page.locator(selector).is_hidden(), selector
    assert page.locator("#focusMap").is_visible()
    for selector in (".masthead", "#focusMap"):
        assert page.locator(selector).evaluate("el => getComputedStyle(el).backgroundColor") == "rgba(0, 0, 0, 0)"
    page.keyboard.press("Escape")
    assert page.locator("#timeline").is_visible()
    panel.wait_for(state="visible")
    page.click("#playEras")
    assert page.locator("#timeline .active").get_attribute("data-period") == "xihan"
    # The two bars must be centred independently of the text line box.
    assert page.locator("#playEras").evaluate("""button => {
        const icon = getComputedStyle(button, '::before');
        const offset = new DOMMatrix(icon.transform);
        const centred = (start, delta, size, box) =>
            Math.abs(parseFloat(start) + delta + parseFloat(size) / 2 - box / 2) < 0.6;
        return icon.borderLeftWidth === icon.borderRightWidth && parseFloat(icon.borderLeftWidth) > 0 &&
            centred(icon.left, offset.e, icon.width, button.clientWidth) &&
            centred(icon.top, offset.f, icon.height, button.clientHeight);
    }""")
    page.wait_for_selector("#timeline button:nth-child(2).active", timeout=8000)
    page.click("#playEras")
    assert page.locator("#playEras").get_attribute("aria-pressed") == "false"
    page.locator("#timeline .active").press("ArrowRight")
    assert page.locator("#timeline button:nth-child(3).active").count()
    page.locator("#timeline .active").press("End")
    assert page.locator("#timeline .active").get_attribute("data-period") == "modern"
    for nav, target in (("navCompare", "modelResults"), ("navSearch", "lexicon"), ("navSources", "about")):
        page.click("#" + nav)
        page.wait_for_function("""id => {
            const rect = document.getElementById(id).getBoundingClientRect();
            return rect.top >= -1 && rect.top < innerHeight / 2;
        }""", arg=target)
        if nav == "navSearch":
            assert page.locator("#wordSearch:focus").count()
        page.click("#returnMap")
        page.wait_for_function("scrollY < 2")
    # Follow a real result through the same button readers use, without scrolling the page in the test.
    assert page.locator("#cityFilter").evaluate("s => s.disabled && s.selectedOptions[0].text === '先选省份'")
    assert page.locator("#countyFilter").evaluate("s => s.disabled && s.selectedOptions[0].text === '先选城市'")
    assert page.evaluate("""() => {
        const controls = ['#cityFilter','#countyFilter','.filter-combo-trigger[aria-disabled=true]'];
        return new Set(controls.map(q => getComputedStyle(document.querySelector(q)).backgroundColor)).size === 1;
    }""")
    page.fill("#wordSearch", "他的")
    page.select_option("#dialectFilter", "粤语")
    if width <= 720:
        page.click("#jumpMatches")
        page.wait_for_function("document.querySelector('#searchTitle').getBoundingClientRect().top < 70")
    card = page.locator(".record-card").filter(has_text="广州").first
    card.get_by_role("button", name="在地图中查看").click()
    page.wait_for_function("scrollY < 1 && document.querySelector('.result-popup')")
    page.wait_for_function("""() => {
        const box = q => document.querySelector(q).getBoundingClientRect();
        return box('.leaflet-popup').top >= box('.hud-left').bottom &&
            box('.search-pin-label').bottom < box('.leaflet-control-attribution').top &&
            box('.search-pin-label').bottom < box('#resultBar').top;
    }""", timeout=6000)
    assert "佢嘅" in page.locator(".result-popup").inner_text()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#backToResults")
    assert card.get_attribute("aria-current") == "true"
    page.click("#clearSearch")
    page.select_option("#modelCompareA", "modern")
    page.select_option("#modelCompareB", "qing")
    page.click(".sound-filter")
    assert page.locator("#soundRows tr:visible").count() == page.locator("#soundRows .sound-difference").count()
    page.click(".sound-filter")
    assert page.locator("#soundRows tr[hidden]").count() == 0
    assert page.locator("#footerLinks a").first.bounding_box()["x"] < width / 4
    assert not log["pageerrors"], log
    context.close()
    print("PASS", width, height)


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            for size in [(1440, 900), (1024, 768), (390, 844), (320, 640)]:
                exercise(browser, base, *size)
            browser.close()
    finally:
        server.shutdown()
