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
    page.keyboard.press("Escape")
    panel.wait_for(state="visible")
    page.click("#playEras")
    assert page.locator("#timeline .active").get_attribute("data-period") == "xihan"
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
