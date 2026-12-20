"""Click through the reconstruction on phone and desktop."""
from verify_xihan_simulation import (start_server, load_marks, open_page, ready, set_period,
                                      counts, CLICK_PATH, RECON, sync_playwright)


def verify(browser, base, width):
    ctx = browser.new_context(viewport={"width": width, "height": 845})
    page, log = open_page(ctx, base, {"mode":"ok", "requests":[]}, load_marks())
    try:
        ready(page)
        for period in RECON["periods"][1:-1]:
            pid = period["id"]
            set_period(page, pid)
            rows = {a["id"]:a["periods"][pid] for a in RECON["areas"]
                    if a["periods"].get(pid, {}).get("units")}
            assert set(counts(page)["ids"]) == set(rows), pid
            assert counts(page)["dashed"] == 0, pid
            k = next((k for k,r in rows.items() if r.get("migration")), next(iter(rows)))
            assert page.evaluate(CLICK_PATH, f'#atlasMap .reconstruction-area[data-area="{k}"]')
            popup = page.locator(".recon-popup-shell .recon-popup").last
            text = popup.text_content()
            assert "重建范围" not in text and "原分区名" not in text, text
            for label in ("跨期推算", "当期记载", "跨期估计", "当期语言记载"):
                assert label not in text
            page.evaluate("() => window.atlasMap.map.closePopup()")
        assert not log["pageerrors"], log
        print(width, "nine historical periods OK")
    finally:
        ctx.close()


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1366, 390):
                verify(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
