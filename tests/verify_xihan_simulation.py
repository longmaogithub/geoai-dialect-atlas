"""西汉分区上屏验收。

覆盖：西汉在综合重建模式下默认画这套分区、画法与文案和其他分区完全一样（实线、没有开关与说明、
弹窗只写年代／名称／文献关联）、城邑记载点按这套范围说明落点、切到文献原图不受影响、
换年代只影响当期、分区数据缺失时明说仍在显示综合重建。
顺带把预览图写到 output/xihan-preview/。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from verify_map import REPO, load_marks, open_page, start_server, wait_corpus, wait_idle, wait_points

sys.path.insert(0, str(Path(__file__).resolve().parent))

SIM = json.loads((REPO / "data" / "xihan-simulation.json").read_text(encoding="utf-8"))
RECON = json.loads((REPO / "data" / "dialect-reconstruction.json").read_text(encoding="utf-8"))
SIM_AREAS = {area["id"]: area for area in SIM["areas"]}
SIM_IDS = set(SIM_AREAS)
XIHAN_POINTS = [point for point in RECON["points"] if point["period"] == "xihan"]
MODEL_HINT = "当前显示综合重建，汇集历代文献中的方言分区。"
SHOTS = REPO / "output" / "xihan-preview"


def strict_ids(period):
    return {area["id"] for area in RECON["areas"]
            if (area["periods"].get(period) or {}).get("shape") is not None}


STRICT_XIHAN = strict_ids("xihan")
STRICT_DONGHAN = strict_ids("donghan")

CLICK_PATH = """(selector) => {
    const node = document.querySelector(selector);
    if (!node) return false;
    const box = node.getBoundingClientRect();
    node.dispatchEvent(new MouseEvent('click', {
        bubbles: true, cancelable: true, view: window,
        clientX: box.x + box.width / 2, clientY: box.y + box.height / 2
    }));
    return true;
}"""

CLICK_POINT = """(place) => {
    const node = [...document.querySelectorAll('#atlasMap .reconstruction-point')]
        .find(item => (item.getAttribute('aria-label') || '').includes(place));
    if (!node) return false;
    const box = node.getBoundingClientRect();
    node.dispatchEvent(new MouseEvent('click', {
        bubbles: true, cancelable: true, view: window,
        clientX: box.x + box.width / 2, clientY: box.y + box.height / 2
    }));
    return true;
}"""

FIT_ALL = """() => {
    const sim = window.atlasReconstruction.simulation;
    const points = [];
    for (const area of sim.areas) {
        for (const point of sim.shapes[area.shape].coordinates.flat(2)) points.push(point);
    }
    window.atlasMap.map.fitBounds(window.L.latLngBounds(points), { padding: [40, 40], maxZoom: 6, animate: false });
}"""


def counts(page):
    return page.evaluate(
        """() => {
            const areas = [...document.querySelectorAll('#atlasMap .reconstruction-area')];
            return {
                ids: areas.map(node => node.dataset.area),
                dashed: areas.filter(node => {
                    const value = getComputedStyle(node).strokeDasharray;
                    return Boolean(value) && value !== 'none';
                }).length,
                points: document.querySelectorAll('#atlasMap .reconstruction-point').length
            };
        }"""
    )


def ready(page):
    wait_points(page)
    wait_corpus(page)
    page.wait_for_function("() => window.atlasReconstruction && window.atlasReconstruction.simulation",
                           timeout=30000)
    wait_idle(page)


def set_period(page, period_id):
    page.evaluate("id => window.atlasMap.setPeriod(id)", period_id)
    page.wait_for_timeout(320)


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 900}, device_scale_factor=1)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(20000)
    try:
        ready(page)
        set_period(page, "xihan")

        # 1. 默认西汉就是这套分区：实线、没有开关与说明，提示与其他年代一样。
        state = counts(page)
        assert set(state["ids"]) == SIM_IDS and len(state["ids"]) == len(SIM["areas"]) == 14, state
        assert state["dashed"] == 0, state
        assert state["points"] == len({(p["lat"], p["lon"]) for p in XIHAN_POINTS}), state
        assert page.locator("#reconSimWrap").count() == 0
        assert page.locator("#reconSimNote").count() == 0
        assert page.locator("#modeHint").inner_text() == MODEL_HINT
        assert f"地图标出了 {len(SIM['areas'])} 个地区" in page.locator("#reconReadout").inner_text()
        assert f"地图标出了 {len(SIM['areas'])} 个地区" in page.locator("#modelConclusion").inner_text()
        for selector in ("#reconPanel", "#modeHint", "#reconReadout", "#modelConclusion"):
            assert "模拟" not in page.locator(selector).inner_text(), selector

        # 2. 选地区：读数、一句话结论与「方言变迁」都按这套数据写。
        page.select_option("#reconArea", "bashu")
        page.wait_for_timeout(320)
        area = SIM_AREAS["bashu"]
        assert area["displayName"] in page.locator("#reconReadout").inner_text()
        assert area["shortScope"] in page.locator("#reconReadout").inner_text()
        assert page.locator("#modelConclusion").inner_text() == area["scope"]
        theme = page.locator("#modelThemeBody").inner_text()
        assert area["scope"] in theme and "依据" in theme, theme[:200]
        assert area["basis"][0] in theme, theme[:200]
        assert "模拟" not in theme, theme[:200]

        # 3. 点击分区：弹窗只写年代、名称、文献关联，不写理由，也不写「模拟」。
        assert page.evaluate(CLICK_PATH, "#atlasMap .reconstruction-area")
        popup = page.locator(".leaflet-popup-content .recon-popup")
        popup.wait_for()
        text = popup.inner_text()
        assert "西汉" in text and area["displayName"] in text, text
        assert "查看文献原图" in text and "范围" not in text, text
        for word in ("模拟", "依据", "理由", "因为", "根据", "推算", "推测"):
            assert word not in text, (word, text)
        page.evaluate("() => window.atlasMap.map.closePopup()")

        # 4. 城邑记载点：落在哪里按这套范围写。
        point = next(row for row in XIHAN_POINTS if row["place"] == "郯")
        covered = SIM["pointCoverage"][point["id"]]
        assert covered, point
        assert page.evaluate(CLICK_POINT, "郯")
        popup = page.locator(".leaflet-popup-content .recon-popup")
        popup.wait_for()
        text = popup.inner_text()
        assert point["place"] in text and "城邑记载点" in text, text
        assert "方言区" in text and SIM_AREAS[covered[0]]["displayName"] in text, text
        assert "模拟" not in text, text
        page.evaluate("() => window.atlasMap.map.closePopup()")

        # 5. 切到文献原图：重建面板整块让位，图上不再有重建分区。
        page.evaluate("() => window.atlasReconstruction.setMode('source')")
        page.wait_for_timeout(320)
        assert page.locator("#reconPanel").is_hidden()
        assert counts(page)["ids"] == []
        assert page.locator("#atlasMap .history-area:visible").count() > 0
        page.evaluate("() => window.atlasReconstruction.setMode('model')")
        page.wait_for_timeout(320)
        assert set(counts(page)["ids"]) == SIM_IDS

        # 6. 换年代：只有西汉用这套分区，东汉仍是严格模型的分区。
        set_period(page, "donghan")
        assert set(counts(page)["ids"]) == STRICT_DONGHAN
        assert page.locator("#modeHint").inner_text() == MODEL_HINT
        set_period(page, "xihan")
        assert set(counts(page)["ids"]) == SIM_IDS

        assert not log["pageerrors"] and not log["errors"], log
    finally:
        context.close()
    print(f"PASS {width}px · 西汉默认画这套分区，画法与文案和其他分区一样，弹窗、记载点与文献原图都对得上")


def missing_simulation(browser, base):
    """分区数据加载失败：明说仍在显示综合重建，不能悄悄少一块。"""
    context = browser.new_context(viewport={"width": 390, "height": 900})
    try:
        context.route("**/data/xihan-simulation.json", lambda route: route.fulfill(status=503, body=""))
        page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
        wait_points(page)
        page.wait_for_function("() => window.atlasReconstruction && window.atlasReconstruction.ready",
                               timeout=30000)
        set_period(page, "xihan")
        assert page.evaluate("() => window.atlasReconstruction.simulation") is None
        assert "西汉分区数据加载失败" in page.locator("#modeHint").inner_text()
        assert page.locator("#reconSimWrap").count() == 0
        state = counts(page)
        assert set(state["ids"]) == STRICT_XIHAN, state
        assert not log["pageerrors"], log
    finally:
        context.close()
    print("PASS 西汉分区数据缺失时明说仍显示综合重建")


def shots(browser, base):
    """预览图：西汉全图、点开一个分区、手机视口。"""
    SHOTS.mkdir(parents=True, exist_ok=True)
    written = []
    for name, width, height, popup in (("desktop-xihan.png", 1440, 900, False),
                                       ("desktop-xihan-popup.png", 1440, 900, True),
                                       ("mobile-xihan.png", 390, 844, False)):
        context = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
        page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
        page.set_default_timeout(20000)
        try:
            ready(page)
            set_period(page, "xihan")
            page.evaluate(FIT_ALL)
            wait_idle(page)
            page.wait_for_timeout(600)
            if popup:
                assert page.evaluate(CLICK_PATH, "#atlasMap .reconstruction-area")
                page.locator(".leaflet-popup-content .recon-popup").wait_for()
                page.wait_for_timeout(400)
            page.screenshot(path=str(SHOTS / name))
            written.append(name)
            assert not log["pageerrors"], log
        finally:
            context.close()
    print(f"预览图 {len(written)} 张 → {SHOTS}")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            exercise(browser, base, 1440)
            exercise(browser, base, 390)
            missing_simulation(browser, base)
            shots(browser, base)
            browser.close()
    finally:
        server.shutdown()
