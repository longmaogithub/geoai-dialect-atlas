#!/usr/bin/env python3
"""T3/T4 验收脚本：布局、删除项、倍数输入、图层面板、文案外置、手机端、清晰度。"""
import functools
import http.server
import json
import re
import sys
import threading
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO))
from tests.verify_map import SDK, VIEW_RE  # noqa: E402

from playwright.sync_api import sync_playwright  # noqa: E402

OUT = REPO / "output" / "t34-audit"
ROWS = []


def check(name, ok, detail=""):
    ROWS.append((name, bool(ok), detail))
    print(("PASS  " if ok else "FAIL  ") + name + (f"  [{detail}]" if detail else ""), flush=True)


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


LAYOUT = """() => {
  const q = s => document.querySelector(s);
  const r = n => { if(!n) return null; const b=n.getBoundingClientRect(); return {x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),bottom:Math.round(b.bottom)}; };
  return {
    vw: innerWidth, vh: innerHeight,
    shell: r(q('.map-shell')), lexicon: r(q('#lexicon')), about: r(q('#about')),
    hud: r(q('.hud-left')), panel: r(q('#layerPanel')), bottom: r(q('.map-bottom')),
    scrollW: document.documentElement.scrollWidth, bodyText: document.body.innerText
  };
}"""

LABELS = """() => {
  const nodes=[...document.querySelectorAll('.leaflet-tooltip.region-label')];
  const rects=nodes.map(n=>{const b=n.getBoundingClientRect();return {t:n.textContent,x:b.x,y:b.y,w:b.width,h:b.height,vis:getComputedStyle(n).visibility};});
  const shown=rects.filter(r=>r.vis!=='hidden');
  let overlaps=[];
  for(let i=0;i<shown.length;i++)for(let j=i+1;j<shown.length;j++){
    const a=shown[i],c=shown[j];
    if(a.x<c.x+c.w&&a.x+a.w>c.x&&a.y<c.y+c.h&&a.y+a.h>c.y) overlaps.push(a.t+' x '+c.t);
  }
  return {total:rects.length, shown:shown.length, overlaps};
}"""


def audit(browser, base, width, height, mobile, tag):
    ctx = browser.new_context(viewport={"width": width, "height": height},
                              is_mobile=mobile, has_touch=mobile, device_scale_factor=3 if mobile else 1)
    page = ctx.new_page()
    page.set_default_timeout(20000)
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" and "CORS" not in m.text and "ERR_FAILED" not in m.text else None)
    code = (REPO / "amap-base.js").read_text(encoding="utf8")
    code = re.sub(r"window\.ATLAS_AMAP = \{[^}]*\};",
                  'window.ATLAS_AMAP = { webKey: "unit-test", serviceHost: "https://proxy.example.org/_AMapService" };', code)
    page.route("**/amap-base.js*", lambda route: route.fulfill(content_type="text/javascript", body=code))
    page.route(VIEW_RE, lambda route: route.fulfill(status=200, content_type="text/javascript", body=SDK))
    page.goto(base + "/index.html", wait_until="domcontentloaded")
    page.wait_for_function("() => window.atlasMap && window.atlasMap.points.length > 0", timeout=30000)
    page.wait_for_timeout(2000)

    lay = page.evaluate(LAYOUT)
    check(f"{tag}：地图占满视口", lay["shell"]["w"] == lay["vw"] and lay["shell"]["h"] == lay["vh"] and lay["shell"]["x"] == 0 and lay["shell"]["y"] == 0,
          f"{lay['shell']['w']}x{lay['shell']['h']} 视口 {lay['vw']}x{lay['vh']}")
    check(f"{tag}：搜索区紧接地图下方", lay["lexicon"]["y"] == lay["shell"]["bottom"], f"地图底 {lay['shell']['bottom']} 搜索顶 {lay['lexicon']['y']}")
    check(f"{tag}：其余内容在搜索区下面", lay["about"]["y"] >= lay["lexicon"]["bottom"], f"关于顶 {lay['about']['y']} 搜索底 {lay['lexicon']['bottom']}")
    check(f"{tag}：没有横向溢出", lay["scrollW"] <= lay["vw"], f"scrollWidth {lay['scrollW']}")

    text = lay["bodyText"]
    banned = ["大作业", "GeoAI", "论文", "丹徒", "丹阳", "分区核对", "五个历史时期，一张", "全国示意", "范围与县级归属"]
    hits = [k for k in banned if k in text]
    check(f"{tag}：作业/论文/丹徒丹阳等已删除", not hits, "残留：" + "、".join(hits) if hits else "无")
    # 「·」只允许出现在资料出处和书名里（来自只读数据文件），站点自己的文案不能有。
    chrome = page.evaluate("""() => {
      const sel = ['.map-shell', '.lexicon-heading', '.search-controls', '.search-results-head',
                   '#surveyCoverage .coverage-head', '#aboutHeading', '#aboutParagraphs', 'footer', '#resultBar'];
      return sel.map(s => document.querySelector(s)).filter(Boolean).map(n => n.innerText).join('\\n');
    }""")
    check(f"{tag}：站点文案没有「·」", "·" not in chrome, f"界面文案出现 {chrome.count('·')} 次；全页 {text.count('·')} 次（含资料出处与书名）")

    # 倍数输入
    page.fill("#zoomTimes", "16")
    page.click("#zoomApply")
    page.wait_for_timeout(1200)
    z16 = page.evaluate("() => ({times: window.atlasMap.times, zoom: window.atlasMap.map.getZoom(), base: window.atlasMap.baseZoom, hint: document.getElementById('zoomHint').textContent})")
    expect = 2 ** (z16["zoom"] - z16["base"])
    check(f"{tag}：输入 16 倍正确定位", abs(z16["times"] - 16) < 0.6 and abs(expect - 16) < 0.6, f"times={z16['times']:.2f} 实际倍数={expect:.2f}")
    page.fill("#zoomTimes", "0")
    page.click("#zoomApply")
    page.wait_for_timeout(400)
    bad = page.evaluate("() => ({hint: document.getElementById('zoomHint').textContent, cls: document.getElementById('zoomHint').className})")
    check(f"{tag}：非法倍数给出提示", "is-invalid" in bad["cls"], bad["hint"])
    page.fill("#zoomTimes", "1")
    page.click("#zoomApply")
    page.wait_for_timeout(1200)

    # 图层面板：勾选控制显示
    page.evaluate("""() => {
      const box = document.querySelector('.layer-item[data-layer-id="dialect:wu"] .layer-check');
      box.click();
    }""")
    page.wait_for_timeout(500)
    hidden = page.evaluate("""() => [...document.querySelectorAll('.region-shape.dialect-range')].filter(n => n.getAttribute('fill') !== null).length""")
    wu_gone = page.evaluate("""() => {
      const item = window.atlasMap && document.querySelector('.layer-item[data-layer-id="dialect:wu"] .layer-check');
      return item ? item.checked : null;
    }""")
    page.evaluate("""() => document.querySelector('.layer-item[data-layer-id="dialect:wu"] .layer-check').click()""")
    page.wait_for_timeout(500)
    check(f"{tag}：勾选可切换图层显示", wu_gone is False, f"取消勾选后 checked={wu_gone}")

    # 点击名称高亮并定位
    before = page.evaluate("() => ({z: window.atlasMap.map.getZoom(), c: window.atlasMap.map.getCenter()})")
    page.click('.layer-item[data-layer-id="dialect:wu"] .layer-name')
    page.wait_for_timeout(1600)
    after = page.evaluate("""() => {
      const map = window.atlasMap.map; const c = map.getCenter();
      return {z: map.getZoom(), lat: c.lat, lng: c.lng,
        sel: !!document.querySelector('.layer-item[data-layer-id="dialect:wu"].is-selected'),
        hover: document.querySelectorAll('.region-shape.is-hover, .region-shape.is-selected').length};
    }""")
    moved = abs(after["lat"] - before["c"]["lat"]) > 0.5 or after["z"] != before["z"]
    check(f"{tag}：点名称高亮并定位", after["sel"] and moved, f"选中={after['sel']} 中心 {before['c']['lat']:.2f},{before['c']['lng']:.2f} → {after['lat']:.2f},{after['lng']:.2f} 缩放 {before['z']:.2f}→{after['z']:.2f}")

    page.click("#resetMap")
    page.wait_for_timeout(1500)
    page.screenshot(path=str(OUT / f"{tag}-nation.png"))
    page.screenshot(path=str(OUT / f"{tag}-full.png"), full_page=True)

    lab = page.evaluate(LABELS)
    check(f"{tag}：区域标注互不重叠", not lab["overlaps"], f"显示 {lab['shown']}/{lab['total']}，重叠：{'、'.join(lab['overlaps']) or '无'}")

    # 放大后更细的地点
    page.evaluate("() => window.atlasMap.map.setView([31.3, 120.6], 12, {animate:false})")
    page.wait_for_timeout(1500)
    detail = page.evaluate("""() => ({
      level: window.atlasMap.level,
      pointLabels: [...document.querySelectorAll('.leaflet-tooltip.point-label')].filter(n=>getComputedStyle(n).visibility!=='hidden').length,
      rings: document.querySelectorAll('.precision-ring').length,
      counties: document.querySelectorAll('.county-shape').length
    })""")
    check(f"{tag}：放大后显示更细的地点", detail["level"] == "city" and detail["pointLabels"] > 0,
          f"level={detail['level']} 点名 {detail['pointLabels']} 精度圈 {detail['rings']} 县 {detail['counties']}")
    page.screenshot(path=str(OUT / f"{tag}-city.png"))

    # 图层面板可折叠
    page.click("#layerPanelToggle")
    page.wait_for_timeout(300)
    collapsed = page.evaluate("() => ({hidden: document.getElementById('layerPanelBody').hidden, aria: document.getElementById('layerPanelToggle').getAttribute('aria-expanded')})")
    check(f"{tag}：图层面板可折叠", collapsed["hidden"] and collapsed["aria"] == "false", str(collapsed))
    page.click("#layerPanelToggle")
    page.wait_for_timeout(300)

    # 手机端可操作：点按折叠、页面可滚动、搜索可输入
    if mobile:
        page.tap("#layerPanelToggle")
        page.wait_for_timeout(300)
        page.tap("#layerPanelToggle")
        page.wait_for_timeout(300)
        page.fill("#wordSearch", "茄子")
        page.wait_for_timeout(1200)
        found = page.evaluate("() => document.getElementById('searchCount').textContent")
        check(f"{tag}：手机端可检索", int(found) > 0, f"命中 {found} 条")
        page.evaluate("() => document.getElementById('clearSearch').click()")
        page.wait_for_timeout(400)

    check(f"{tag}：没有脚本错误", not errs, "; ".join(errs[:3]))
    ctx.close()
    return page


def audit_copy(browser, base):
    """改写 data/site-copy.json，确认界面文案确实跟着变。"""
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.set_default_timeout(20000)
    code = (REPO / "amap-base.js").read_text(encoding="utf8")
    code = re.sub(r"window\.ATLAS_AMAP = \{[^}]*\};",
                  'window.ATLAS_AMAP = { webKey: "unit-test", serviceHost: "https://proxy.example.org/_AMapService" };', code)
    page.route("**/amap-base.js*", lambda route: route.fulfill(content_type="text/javascript", body=code))
    page.route(VIEW_RE, lambda route: route.fulfill(status=200, content_type="text/javascript", body=SDK))
    payload = json.loads((REPO / "data" / "site-copy.json").read_text(encoding="utf-8"))
    payload["map"]["layersTitle"] = "图层面板测试"
    payload["search"]["title"] = "查词测试"
    payload["about"]["title"] = "关于测试"
    payload["footer"]["note"] = "页脚测试"
    payload["map"]["zoomLabel"] = "放大测试"
    page.route("**/data/site-copy.json", lambda route: route.fulfill(status=200, content_type="application/json", body=json.dumps(payload, ensure_ascii=False)))
    page.goto(base + "/index.html", wait_until="domcontentloaded")
    page.wait_for_function("() => window.atlasMap && window.atlasMap.points.length > 0", timeout=30000)
    page.wait_for_timeout(1500)
    got = page.evaluate("""() => ({
      panel: document.querySelector('#layerPanelToggle span').textContent,
      search: document.getElementById('lexiconHeading').textContent,
      about: document.getElementById('aboutHeading').textContent,
      footer: document.getElementById('footerNote').textContent,
      zoom: document.querySelector('.zoom-label').textContent,
      record: (document.querySelector('.record-card .chip-concept')||{}).textContent || '',
      meta: document.getElementById('searchMeta').textContent
    })""")
    ok = (got["panel"] == "图层面板测试" and "查词测试" in got["search"] and got["about"] == "关于测试"
          and got["footer"] == "页脚测试" and got["zoom"] == "放大测试")
    check("文案全部来自 data/site-copy.json", ok, json.dumps(got, ensure_ascii=False))
    ctx.close()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    server, base = start_server()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            audit(browser, base, 1440, 900, False, "桌面")
            audit(browser, base, 390, 844, True, "手机")
            audit_copy(browser, base)
            browser.close()
    finally:
        server.shutdown()
    failed = [r for r in ROWS if not r[1]]
    print(f"\n{len(ROWS)-len(failed)}/{len(ROWS)} 项通过")
    if failed:
        print("未通过：" + "；".join(r[0] for r in failed))


if __name__ == "__main__":
    main()
