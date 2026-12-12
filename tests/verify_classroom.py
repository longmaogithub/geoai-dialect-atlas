"""End-to-end checks for a local, offline-safe class page. No external basemaps."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def main():
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=str(ROOT)))
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width, height in [(1366, 768), (390, 844)]:
                page = browser.new_page(viewport={"width": width, "height": height})
                errors, external = [], []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("request", lambda req: external.append(req.url) if req.url.startswith("https:") else None)
                page.route("https://**/*", lambda route: route.abort())
                page.goto(f"http://127.0.0.1:{server.server_port}/classroom.html")
                page.locator("#evidence article").first.wait_for()
                assert page.locator("figure img").evaluate("x => x.naturalWidth===1590 && x.naturalHeight===1031")
                assert "甘薯" in page.locator("#evidence").inner_text()
                assert "coordinate=wgs84" in page.locator('a[href*="uri.amap.com"]').first.get_attribute("href")
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                page.get_by_role("button", name="县级归属").click()
                assert "22 个" in page.locator("#stats").inner_text()
                assert "云林县" in page.locator("#evidence").inner_text()
                page.locator("#query").fill("八步区")
                assert "客家话" in page.locator("#evidence").inner_text()
                page.get_by_role("button", name="各地词汇").click()
                page.locator("#query").fill("___不存在___")
                assert "没有匹配记录" in page.locator("#stats").inner_text()
                page.locator("#query").fill("")
                first_location = page.locator("#evidence article:has(.where)").first.locator("strong").text_content()
                page.get_by_role("button", name="继续显示").click()
                assert page.locator("#evidence article").count() == 80
                assert page.locator("#evidence article:has(.where)").first.locator("strong").text_content() == first_location
                page.get_by_role("button", name="继续显示").click()
                assert page.locator("#evidence article").count() == 120
                assert page.get_by_role("button", name="继续显示").count() == 1
                assert not errors and not external, (errors, external)
                page.get_by_role("button", name="甘薯", exact=True).click()
                page.get_by_role("button", name="在图中查看").first.click()
                frame = page.locator("#amap")
                url = frame.get_attribute("src")
                assert frame.is_visible() and "https://www.amap.com/ssr/embed/view?" in url
                assert "zoom=9" in url and "platform=pc" in url and "key=" not in url
                assert page.locator("#amapName").inner_text()
                page.click("#homeAmap")
                assert "zoom=3" in frame.get_attribute("src")
                page.click("#showOriginal")
                assert not frame.is_visible() and not frame.get_attribute("src")
                assert page.locator("figure img").is_visible() and not errors
                print(width, "OK")
                page.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
