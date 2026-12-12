#!/usr/bin/env python3
"""T3/T4 验收用的临时截图与检查脚本（不提交）。"""
import functools
import http.server
import json
import re
import sys
import threading
from pathlib import Path
from urllib.parse import parse_qs, urlparse

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))
from tests.verify_map import SDK, VIEW_RE  # noqa: E402

from playwright.sync_api import sync_playwright  # noqa: E402

OUT = REPO / "output" / "t34-audit"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.startswith("/favicon.ico"):
            self.send_response(204)
            self.end_headers()
            return
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def start_server():
    handler = functools.partial(QuietHandler, directory=str(REPO))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}"


def run():
    OUT.mkdir(parents=True, exist_ok=True)
    server, base = start_server()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        page.set_default_timeout(15000)
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
        page.route(VIEW_RE, lambda route: route.fulfill(status=200, content_type="text/javascript", body=SDK))
        page.goto(base + "/index.html")
        page.wait_for_function("() => window.atlasMap && window.atlasMap.points.length > 0", timeout=30000)
        page.wait_for_timeout(1500)
        page.screenshot(path=str(OUT / "desk-top.png"))
        page.screenshot(path=str(OUT / "desk-full.png"), full_page=True)

        info = page.evaluate("""() => {
            const q = s => document.querySelector(s);
            const r = n => { if(!n) return null; const b=n.getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}; };
            return {
                vw: innerWidth, vh: innerHeight,
                shell: r(q('.map-shell')),
                lexicon: r(q('#lexicon')),
                about: r(q('#about')),
                hud: r(q('.hud-left')),
                panel: r(q('#layerPanel')),
                bottom: r(q('.map-bottom')),
                zoomValue: q('#zoomTimes').value,
                zoomHint: q('#zoomHint').textContent,
                legendItems: [...document.querySelectorAll('.layer-item')].map(li => ({
                    id: li.dataset.layerId,
                    label: li.querySelector('.layer-name-text')?.textContent,
                    checked: li.querySelector('.layer-check')?.checked,
                    disabled: li.querySelector('.layer-check')?.disabled
                })),
                bodyText: document.body.innerText,
                docScrollW: document.documentElement.scrollWidth
            };
        }""")
        (OUT / "info.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
        print(json.dumps({k: v for k, v in info.items() if k not in ("bodyText",)}, ensure_ascii=False, indent=2))

        # 手机
        mctx = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=3)
        mpage = mctx.new_page()
        mpage.set_default_timeout(15000)
        mpage.route(VIEW_RE, lambda route: route.fulfill(status=200, content_type="text/javascript", body=SDK))
        mpage.goto(base + "/index.html")
        mpage.wait_for_function("() => window.atlasMap && window.atlasMap.points.length > 0", timeout=30000)
        mpage.wait_for_timeout(1500)
        mpage.screenshot(path=str(OUT / "mob-top.png"))
        mpage.screenshot(path=str(OUT / "mob-full.png"), full_page=True)
        minfo = mpage.evaluate("""() => {
            const q = s => document.querySelector(s);
            const r = n => { if(!n) return null; const b=n.getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height)}; };
            return { vw: innerWidth, vh: innerHeight, shell: r(q('.map-shell')), hud: r(q('.hud-left')), panel: r(q('#layerPanel')), bottom: r(q('.map-bottom')), docScrollW: document.documentElement.scrollWidth };
        }""")
        print("MOBILE", json.dumps(minfo, ensure_ascii=False))
        print("ERRORS", errs)
        browser.close()
    server.shutdown()


if __name__ == "__main__":
    run()
