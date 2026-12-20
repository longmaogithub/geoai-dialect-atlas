"""County-scale interactive check, with the same offline base as the map suite."""
from verify_xihan_simulation import start_server, load_marks, open_page, ready, set_period, sync_playwright


def verify(browser, base, width):
    ctx = browser.new_context(viewport={"width":width,"height":860})
    page, log = open_page(ctx,base,{"mode":"ok","requests":[]},load_marks())
    page.set_default_timeout(25000)
    try:
        ready(page)
        set_period(page, "modern")
        page.evaluate("() => window.atlasMap.map.setView([32.07,118.79], 8, {animate:false})")
        assert not page.locator("#legendContact, #contactNote, .contact-control").count()
        page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus==='ready'", timeout=60000)
        assert not page.evaluate("performance.getEntriesByType('resource').some(r => r.name.includes('modern-contact'))")
        assert page.evaluate("Object.values(atlasMap.map._layers).some(l => l.feature?.properties?.unitId)")
        print(width, "county layer OK")
        assert not log['pageerrors'], log
    finally:
        ctx.close()


if __name__=='__main__':
    server,base=start_server()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width in [1366,390]:
                verify(browser,base,width)
            browser.close()
    finally:
        server.shutdown()
