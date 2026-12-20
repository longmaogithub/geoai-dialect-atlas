"""点按实际屏幕位置，核对分区、文献、城址和同址词例的往返。"""
from verify_xihan_simulation import (start_server, open_page, ready, set_period, load_marks,
                                      sync_playwright, CLICK_PATH, RECON)


def run(browser, base, width):
    ctx = browser.new_context(viewport={"width":width, "height":852}, has_touch=width < 720)
    page, log = open_page(ctx, base, {"mode":"ok", "requests":[]}, load_marks())
    page.set_default_timeout(9000)
    popup = page.locator(".leaflet-popup-content").last

    def check(label):
        page.wait_for_timeout(450)
        assert popup.is_visible(), label
        size = popup.evaluate("e => [e.clientWidth,e.scrollWidth]")
        assert size[1] <= size[0]+1, (label, size)
        print(width, label, popup.locator("h4").inner_text(), flush=True)
        assert not log["pageerrors"], log["pageerrors"][:2]

    try:
        ready(page)
        set_period(page, "qing")
        assert page.evaluate(CLICK_PATH, '.reconstruction-area[data-area="wu"]')
        check("wu")
        assert "今多属" in popup.inner_text() and "承袭关系" in popup.inner_text()
        for label in ("本年代", "以往各年代", "原分区名", "覆盖", "跨期推算"):
            assert label not in popup.text_content()
        picker = popup.locator("select")
        picker.select_option("qing-jiangsu")
        popup.get_by_text("查看文献原图", exact=True).click()
        check("source")
        assert popup.locator('[data-history="qing-jiangsu"].history-card').count()
        popup.get_by_text("查看综合重建", exact=True).click()
        check("back")
        assert popup.locator("select").input_value() == "qing-jiangsu"
        popup.locator("button.history-lineage-link").first.click()
        check("related")
        assert page.evaluate("atlasReconstruction.mode === 'source' && atlasMap.periodId !== 'qing'")
        page.evaluate("atlasReconstruction.setMode('model')")
        set_period(page, "qing")
        row = next(p for p in RECON["points"] if p["record"] == "mingqing-guangzhou")
        page.evaluate("ll => atlasMap.map.setView(ll,9,{animate:false})", [row["lat"],row["lon"]])
        page.wait_for_timeout(500)
        site = page.locator('path[data-history="mingqing-guangzhou"]')
        town = page.locator('.reconstruction-point[aria-label*="广州"]')
        a, b = site.bounding_box(), town.bounding_box()
        assert a and b and ((a["x"]-b["x"])**2 + (a["y"]-b["y"])**2)**.5 > 19, (a,b)
        town.click()
        check("town")
        picker = popup.locator("select")
        assert picker.locator("option").count() == 37
        picker.select_option(index=1)
        assert popup.locator("select").input_value() == "1"
        popup.get_by_text("查看城址", exact=True).click()
        check("site")
        popup.get_by_text("查看城邑记载", exact=True).click()
        check("reopen")
        assert popup.locator("select").input_value() == "1"
        page.evaluate("atlasMap.map.closePopup()")
        site.click()
        check("site-click")
        assert popup.locator('[data-history="mingqing-guangzhou"].history-card').count()
    finally:
        ctx.close()


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1366, 390):
                run(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
