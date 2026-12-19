"""新模型结果上屏验收。

覆盖：标点上图与点击详情、留白与不上图列表、主题两栏分开、两期比较三栏、
切换年代时追踪名／色系／选中状态／视野不变、地图上没有词例与灰字。
期望值全部从 data/dialect-model-ui.json 推导，不写死任何一条结论。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from verify_map import load_marks, open_page, start_server, use_source_mode, wait_corpus, wait_idle, wait_points

sys.path.insert(0, str(Path(__file__).resolve().parent))

REPO = Path(__file__).resolve().parents[1]
SOUND = json.loads((REPO / "data" / "sound-comparison.json").read_text(encoding="utf-8"))
MODEL = json.loads((REPO / "data" / "dialect-model-ui.json").read_text(encoding="utf-8"))
RECON = json.loads((REPO / "data" / "dialect-reconstruction.json").read_text(encoding="utf-8"))
RECON_NAME = {period["id"]: period.get("display") or period["name"] for period in RECON["periods"]}
RECON_AREA = {area["id"]: area for area in RECON["areas"]}
PERIODS = {period["id"]: period for period in MODEL["periods"]}
ORDER = [period["id"] for period in MODEL["periods"]]
VERDICT_WORDS = ("延续", "分化", "趋同", "融合", "替代")

DOTS = """() => [...document.querySelectorAll('#atlasMap .model-dot-wrap')].map(node => ({
    text: node.textContent.trim(),
    title: node.getAttribute('title') || '',
    label: node.getAttribute('aria-label') || ''
}))"""

MAP_CLEAN = """() => ({
    modelPaths: document.querySelectorAll('#atlasMap path[class*="model"]').length,
    modelTips: document.querySelectorAll('#atlasMap .leaflet-tooltip[class*="model"]').length,
    modelLabels: document.querySelectorAll('#atlasMap .model-label').length
})"""

TRACK_STATE = """() => {
    const map = window.atlasMap.map;
    const center = map.getCenter();
    const name = document.querySelector('#modelThemeBody .model-theme-name');
    return {
        track: document.getElementById('historyTrack').value,
        color: document.getElementById('historyReadout').style.getPropertyValue('--topic-color'),
        labels: [...document.querySelectorAll('#atlasMap .comparison-title')].map(node => node.textContent),
        view: [center.lat, center.lng, map.getZoom()],
        themeName: name ? name.textContent : '',
        themeColor: name ? name.style.getPropertyValue('--topic-color') : ''
    };
}"""

COLUMNS = """() => [...document.querySelectorAll('#modelCompareGrid .model-col')].map(node => ({
    name: node.dataset.modelColumn,
    body: [...node.children].filter(child => child.tagName !== 'H4').map(child => child.innerText).join('\\n')
}))"""


def ready(page):
    wait_points(page)
    wait_corpus(page)
    page.wait_for_function("() => window.atlasModel && window.atlasModel.ready", timeout=30000)
    wait_idle(page)


def set_period(page, period_id):
    page.evaluate("id => window.atlasMap.setPeriod(id)", period_id)
    page.wait_for_timeout(280)


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 900}, device_scale_factor=1)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(20000)
    try:
        ready(page)
        # 默认地图显示综合重建，语料点这一层让位；这一套核的是语料点，先切到文献原图。
        use_source_mode(page)

        # 1. 区块在地图下方、查词区那一侧，不在图例里。
        place = page.evaluate("""() => {
            const atlas = document.getElementById('atlas');
            const section = document.getElementById('modelResults');
            return {
                hidden: section.hidden,
                afterMap: Boolean(atlas.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING),
                inLegend: Boolean(section.closest('#legend, #layerPanel, #historyCompare')),
                heading: document.getElementById('modelHeading').textContent
            };
        }""")
        assert not place["hidden"] and place["afterMap"] and not place["inLegend"], place
        assert place["heading"] == "方言变迁", place

        # 2. 每个年代的标点数量与坐标都对得上；地图上只有点，没有词例、灰字、多边形。
        for period_id in ORDER:
            set_period(page, period_id)
            want = PERIODS[period_id]["points"] + [
                t for t in SOUND["tables"].values() if t["period"] == period_id
            ]
            got = page.evaluate("() => window.atlasModel.points()")
            assert len(got) == len(want), (period_id, len(got), len(want))
            by_id = {point["id"]: point for point in want}
            assert {row["id"] for row in got} == set(by_id), period_id
            for row in got:
                assert abs(row["lat"] - by_id[row["id"]]["lat"]) < 1e-6, row
                assert abs(row["lon"] - by_id[row["id"]]["lon"]) < 1e-6, row
            dots = page.evaluate(DOTS)
            assert len(dots) == len(want), (period_id, len(dots))
            assert all(row["text"] == "" and row["title"] == "" for row in dots), dots
            assert all(row["label"].startswith("语料点 · ") for row in dots), dots
            assert page.evaluate(MAP_CLEAN) == {"modelPaths": 0, "modelTips": 0, "modelLabels": 0}, period_id

        # 3. 一句话结论写这个年代有多少地区画得出范围，数字取自综合重建数据。
        set_period(page, "qing")
        conclusion = page.locator("#modelConclusion").inner_text()
        drawn = sum(1 for area in RECON["areas"]
                    if (area["periods"].get("qing") or {}).get("shape") is not None)
        assert f"{RECON_NAME['qing']}有 {drawn} 个地区画得出范围" in conclusion, conclusion
        page.locator("#modelArchive summary").click()

        # 4. 点击详情：地点、年代、特征键、材料数与来源、原文摘录。
        point = PERIODS["qing"]["points"][0]
        page.evaluate(
            """id => {
                const marker = window.atlasModel.marker(id);
                window.atlasMap.map.setView(marker.getLatLng(), 9, { animate: false });
            }""",
            point["id"],
        )
        page.wait_for_timeout(420)
        try:
            page.locator("#atlasMap .model-dot-wrap").first.click(timeout=4000)
        except Exception:
            page.evaluate(
                """() => {
                    const node = document.querySelector('#atlasMap .model-dot-wrap');
                    node.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
                }"""
            )
        page.wait_for_selector(".leaflet-popup-content .model-popup", timeout=10000)
        text = page.locator(".leaflet-popup-content .model-popup").inner_text()
        for needle in (point["place"], PERIODS["qing"]["name"], "内容", "材料"):
            assert needle in text, (needle, text[:200])
        for key in point["keys"]:
            assert " · ".join(key) in text, key
        assert f"{len(point['materialIds'])} 条，出自" in text, text[:200]
        for family in point["families"]:
            assert family.replace("chain:", "").replace("|", " ") in text, family
        for material_id in point["materialIds"]:
            assert MODEL["materials"][material_id]["text"] in text, material_id
        page.evaluate("() => window.atlasMap.map.closePopup()")
        page.locator('#modelToggle').evaluate("e => e.click()")
        assert page.evaluate("() => window.atlasModel.points().length") == 0
        page.locator('#modelToggle').evaluate("e => e.click()")

        # 5. 留白与不上图只在地图下方列资料，地图上不画任何东西。
        blanks = page.locator("#modelBlanksList").inner_text()
        for row in PERIODS["qing"]["blanks"]:
            label = row["place"] or MODEL["bases"][row["basis"]]
            assert label in blanks, label
        unplaced = page.locator("#modelUnplacedList").inner_text()
        for row in PERIODS["qing"]["unplaced"]:
            assert row["place"] in unplaced, row
            assert row["level"] in unplaced, row
        assert page.evaluate("() => window.atlasModel.points().length") == len(PERIODS["qing"]["points"]) + 8

        # 6. 评音逐条保留原文范围。
        commentaries = page.locator("#modelCommentariesList").inner_text()
        for row in PERIODS["qing"]["commentaries"]:
            assert row["region"] in commentaries, row
            if row["originalScope"] != row["region"]:
                assert row["originalScope"] in commentaries, row

        # 7. 地区面板：记载指向哪里与语言有没有变分成两栏，记载一栏写重建的范围、依据和出处。
        page.select_option("#historyTrack", "bashu")
        page.wait_for_timeout(420)
        columns = page.evaluate("""() => [...document.querySelectorAll('#modelThemeBody .model-col')].map(node => ({
            name: node.dataset.modelColumn, text: node.innerText
        }))""")
        assert [column["name"] for column in columns] == ["记载指向哪里", "语言有没有变"], columns
        cover, verdict = columns[0]["text"], columns[1]["text"]
        row = RECON_AREA["bashu"]["periods"]["qing"]
        assert f"{row['units']} 个县" in cover, cover[:200]
        assert "依据" in cover and "记载与出处" in cover, cover[:200]
        assert "暂时无法判断" in verdict, verdict[:200]
        assert "益州" in verdict and "蜀语" in verdict

        # 8. 切换年代时追踪名、色系、选中状态、地图视野都不变；主题名跟着年代走。
        page.select_option("#historyTrack", "wu")
        page.wait_for_timeout(420)
        assert "两浙路" in page.locator("#modelThemeBody").inner_text()
        before = page.evaluate(TRACK_STATE)
        assert before["track"] == "wu", before
        assert before["themeName"] == RECON_AREA["wu"]["periods"]["qing"]["displayName"], before
        assert before["color"] and before["themeColor"] == before["color"], before
        assert "吴地" in before["labels"], before
        for period_id in ("xihan", "beisong", "nansong", "qing"):
            set_period(page, period_id)
            after = page.evaluate(TRACK_STATE)
            for key in ("track", "color", "labels", "view", "themeColor"):
                assert after[key] == before[key], (period_id, key, after[key], before[key])
            row = RECON_AREA["wu"]["periods"].get(period_id)
            want = row["displayName"] if row else RECON_AREA["wu"]["name"]
            assert after["themeName"] == want, (period_id, after["themeName"], want)
        set_period(page, "modern")
        after = page.evaluate(TRACK_STATE)
        for key in ("track", "view", "themeColor"):
            assert after[key] == before[key], (key, after[key], before[key])
        # 近现代没有任何地区的记载：这一期没有名字可给，退回地域名。
        assert after["themeName"] == RECON_AREA["wu"]["name"], after

        # 9. 只列所选两期有记载的地点，清代与近现代可查逐字原行。
        page.select_option("#modelCompareA", "donghan")
        page.select_option("#modelCompareB", "weijin")
        grid = page.evaluate(COLUMNS)
        assert [column["name"] for column in grid] == ["记载", "语言", "待确认"], grid
        assert "东汉" in grid[0]["body"] and "魏晋" in grid[0]["body"] and "94" not in grid[2]["body"]
        assert "缺少" in grid[1]["body"] and page.locator("#soundPanel").is_hidden()
        for word in VERDICT_WORDS:
            assert word not in grid[0]["body"] and word not in grid[1]["body"], word
        page.select_option("#modelCompareB", "donghan")
        assert "请选择两个不同的年代" in page.locator("#modelCompareGrid").inner_text()
        page.select_option("#modelCompareA", "modern")
        page.select_option("#modelCompareB", "qing")
        grid = page.evaluate(COLUMNS)
        assert "扬州" in grid[2]["body"] and "宜兴" in grid[1]["body"]
        assert page.locator("#soundPlace option").count() == len(SOUND["pairs"])
        for pair in SOUND["pairs"]:
            page.select_option("#soundPlace", pair["place"])
            for g in pair["groups"]:
                page.select_option("#soundGroup", g["id"])
                assert page.locator("#soundDetails tbody tr").count() == len(g["matches"])
                assert page.locator(".sound-difference").count() == g["different"]
                first = g["matches"][0]
                for i, key in enumerate(("left", "right")):
                    a = page.locator("#soundDetails tbody a").nth(i)
                    assert a.get_attribute("href") == SOUND["tables"][pair[key]]["url"] + "#L" + str(first[i+1])
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        # 10. 特征视图。
        page.locator("#modelFeature summary").click()
        page.select_option("#modelFeatureKey", index=0)
        page.wait_for_timeout(260)
        feature = page.locator("#modelFeatureBody").inner_text()
        assert "暂无记录" in feature, feature[:200]

        # 11. 检索视图下不画标点，退出后原样回来。
        set_period(page, "qing")
        shown = page.evaluate("() => window.atlasModel.points().length")
        page.fill("#wordSearch", "太阳")
        page.wait_for_function("() => document.querySelectorAll('.record-card').length > 0", timeout=20000)
        page.locator("#showDistribution").click()
        page.wait_for_timeout(420)
        assert page.evaluate("() => window.atlasModel.points().length") == 0
        page.locator("#exitResults").click()
        page.wait_for_timeout(420)
        assert page.evaluate("() => window.atlasModel.points().length") == shown

        assert not log["pageerrors"] and not log["errors"], log
    finally:
        context.close()
    print(f"PASS {width}px · 地点和出处、地区追踪、两期比较、逐字对照、搜索与恢复")


def missing_data(browser, base, filename):
    context = browser.new_context(viewport={"width": 390, "height": 900})
    try:
        context.route("**/data/" + filename, lambda route: route.fulfill(status=503, body=""))
        page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
        page.wait_for_function("() => window.atlasModel && (atlasModel.ready || atlasModel.error)")
        # 默认地图显示综合重建，语料点这一层让位；这一套核的是语料点，先切到文献原图。
        use_source_mode(page)
        set_period(page, "qing")
        if filename == "sound-comparison.json":
            assert page.evaluate("atlasModel.ready && !atlasModel.sounds")
            assert "字音表未加载" in page.locator("#modelCompareGrid").inner_text()
            assert page.evaluate("atlasModel.points().length") == len(PERIODS["qing"]["points"])
        else:
            assert "仍可查看原图" in page.locator("#modelResults").inner_text()
            assert page.locator("#modelTools").is_hidden()
        assert page.locator("#soundPanel").is_hidden()
        assert page.locator("#atlasMap .history-area:visible").count() > 0
        assert not log["pageerrors"], log
    finally:
        context.close()
    print(f"PASS 缺少 {filename} 时保留文献图层")


def missing_reconstruction(browser, base):
    """综合重建数据加载失败：明说正在显示文献原图，地图画的是文献面，不能悄悄回退。"""
    context = browser.new_context(viewport={"width": 390, "height": 900})
    try:
        context.route("**/data/dialect-reconstruction.json", lambda route: route.fulfill(status=503, body=""))
        page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
        page.wait_for_function("() => window.atlasReconstruction && window.atlasReconstruction.error", timeout=20000)
        set_period(page, "qing")
        assert page.evaluate("() => window.atlasReconstruction.mode") == "source"
        assert "加载失败" in page.locator("#modeHint").inner_text()
        # 只有一个开关：重建数据没到时它只能停在文献原图这一侧，不能再切回去。
        assert page.locator("#modeSource").is_disabled()
        assert page.locator("#modeSource").is_checked()
        assert page.locator("#atlasMap .reconstruction-area").count() == 0
        assert page.locator("#atlasMap .history-area:visible").count() > 0
        assert not log["pageerrors"], log
    finally:
        context.close()
    print("PASS 综合重建数据缺失时明说改显示文献原图")


def measure(browser, base, stub):
    """启动到可操作的毫秒数：时间轴 11 个按钮就位且调查点已画出。"""
    context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    if stub:
        context.route("**/dialect-model.js*",
                      lambda route: route.fulfill(content_type="text/javascript", body=""))
    page, _ = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    try:
        ready_ms = page.wait_for_function(
            """() => {
                const ok = window.atlasMap && window.atlasMap.points.length > 0
                    && document.querySelectorAll('#timeline button').length === 11;
                return ok ? Math.round(performance.now()) : false;
            }""",
            polling="raf", timeout=40000,
        ).json_value()
        model_ms = None
        if not stub:
            model_ms = page.wait_for_function(
                "() => window.atlasModel && window.atlasModel.ready ? Math.round(performance.now()) : false",
                polling="raf", timeout=40000,
            ).json_value()
        return ready_ms, model_ms
    finally:
        context.close()


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            exercise(browser, base, 1440)
            exercise(browser, base, 390)
            missing_data(browser, base, "sound-comparison.json")
            missing_data(browser, base, "dialect-model-ui.json")
            missing_reconstruction(browser, base)
            baseline = measure(browser, base, stub=True)
            current = measure(browser, base, stub=False)
            browser.close()
            print(f"启动到可操作：未接新模型 {baseline[0]} ms；接入后 {current[0]} ms；"
                  f"新模型区块就绪 {current[1]} ms")
    finally:
        server.shutdown()
