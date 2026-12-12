#!/usr/bin/env python3
"""近现代方言分区面板的浏览器验证。

覆盖 issue #3 的可核对要求：范围与县级归属分开、两种尺度保持同一选区与来源、
同一县多条记录并列、无边界县市不生成点、案例可回到地图、16 个方言群均有入口。

用法：
    C:\\Python\\python.exe tests/verify_dialect.py [--headed]
"""
import argparse
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

from verify_map import REPO, Report, load_marks, open_page, start_server, wait_idle, wait_points

OUT = REPO / "output" / "dialect-verify"
COUNTY_TOTAL = 2957


def snapshot(page):
    return page.evaluate(
        """() => {
            const api = window.atlasMap && window.atlasMap.dialect;
            const dock = document.getElementById('dialectDock');
            const panel = document.getElementById('dialect');
            const detail = document.querySelector('#dialectDetail [data-detail]');
            const visible = selector => [...document.querySelectorAll(selector)]
                .filter(node => getComputedStyle(node).display !== 'none' && node.offsetParent !== null).length;
            const canvas = document.querySelector('.leaflet-pane canvas');
            return {
                state: api ? api.state : null,
                panel: panel && {
                    selectedNode: panel.dataset.selectedNode || '',
                    selectedUnit: panel.dataset.selectedUnit || '',
                    scale: panel.dataset.scale || '',
                    countyStatus: panel.dataset.countyStatus || ''
                },
                dock: dock && {
                    hidden: dock.hidden,
                    title: document.getElementById('dialectDockTitle').textContent,
                    meta: document.getElementById('dialectDockMeta').textContent,
                    level: document.getElementById('dialectDockLevel').textContent,
                    status: document.getElementById('dialectDockStatus').textContent,
                    scale: dock.dataset.scale || ''
                },
                detail: detail && {
                    kind: detail.dataset.detail,
                    nodeId: detail.dataset.nodeId || '',
                    unitId: detail.dataset.unitId || '',
                    text: detail.innerText,
                    headings: [...detail.querySelectorAll('h3, h4')].map(node => node.textContent)
                },
                visibleRegions: visible('.region-shape'),
                visibleRegionLabels: visible('.leaflet-tooltip.region-label'),
                legendItems: document.querySelectorAll('#legend .legend-item').length,
                legendText: document.getElementById('legend').innerText,
                precision: document.getElementById('precisionText').textContent,
                countyPane: (() => {
                    const pane = document.querySelector('.leaflet-counties-pane') || document.querySelector('.leaflet-pane[style*="415"]');
                    return pane ? getComputedStyle(pane).display : '';
                })(),
                canvas: canvas ? {
                    width: canvas.width,
                    height: canvas.height,
                    visible: getComputedStyle(canvas).display !== 'none'
                } : null,
                dots: document.querySelectorAll('.evidence-dot').length,
                recordCards: document.querySelectorAll('#dialectDetail .record-grid .record-card').length,
                coverageItems: document.querySelectorAll('#dialectDetail .dialect-coverage-item').length,
                cases: document.querySelectorAll('#dialectCases .dialect-case').length,
                sources: [...document.querySelectorAll('#dialectDetail .dialect-source')].map(card => ({
                    id: card.dataset.source,
                    text: card.innerText
                }))
            };
        }"""
    )


def wait_county(page, timeout=40000):
    page.wait_for_function(
        "() => window.atlasMap.dialect.state.countyStatus === 'ready'",
        timeout=timeout,
    )
    page.wait_for_timeout(400)


def visible_text(page, selector):
    return page.locator(selector).inner_text()


def test_dialect(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_idle(page)
    page.wait_for_timeout(700)

    initial = snapshot(page)
    report.check(
        "分区：默认仍是全国示意，并给出 16 个方言群入口",
        initial["state"]["isModern"]
        and initial["state"]["scale"] == "range"
        and not initial["state"]["local"]
        and initial["dock"]["hidden"]
        and initial["visibleRegions"] == 10
        and initial["legendItems"] == 10
        and initial["legendText"].count("只有县级记录") == 1
        and initial["coverageItems"] == 16
        and initial["detail"]["kind"] == "overview"
        and initial["cases"] == 3,
        f"范围{initial['visibleRegions']} 图例{initial['legendItems']} 覆盖入口{initial['coverageItems']} 案例{initial['cases']}",
    )
    report.check(
        "分区：总览并列两类证据并列出全部来源",
        "范围与县级归属是两类证据" in initial["detail"]["text"]
        and "3,666" in initial["detail"]["text"]
        and "2,708" in initial["detail"]["text"]
        and {"zenodo2025", "atlas2012", "sinitic2011", "datav", "cldf1964"}.issubset(
            {source["id"] for source in initial["sources"]}
        )
        and "CC BY 4.0" in " ".join(source["text"] for source in initial["sources"])
        and "CC BY 3.0" in " ".join(source["text"] for source in initial["sources"]),
        f"来源 {[source['id'] for source in initial['sources']]}",
    )

    # 从左侧层级进入官话，记录名称与来源；随后在两种尺度间切换。
    page.locator('#dialectTree .dialect-node[data-node-id="g:mandarin"]').first.click()
    page.wait_for_timeout(600)
    range_state = snapshot(page)
    report.check(
        "分区：点选方言大区显示范围、选区浮层与来源年代",
        not range_state["dock"]["hidden"]
        and range_state["dock"]["title"] == "官话"
        and range_state["state"]["selectedNode"]["id"] == "g:mandarin"
        and range_state["state"]["scale"] == "range"
        and range_state["state"]["local"] is False
        and range_state["detail"]["kind"] == "node"
        and range_state["detail"]["nodeId"] == "g:mandarin"
        and "有独立示意范围" in range_state["detail"]["text"]
        and "2012 地图集" in range_state["dock"]["meta"]
        and "2011 范围" in range_state["dock"]["meta"]
        and "2025 数据集" in range_state["dock"]["meta"]
        and range_state["visibleRegions"] == 10,
        f"{range_state['dock']['title']}｜{range_state['dock']['meta']}",
    )
    range_title = range_state["dock"]["title"]
    range_meta = range_state["dock"]["meta"]
    page.screenshot(path=str(OUT / "dialect-range.png"))

    page.locator('#dialectDetail [data-action="scale-county"]').click()
    wait_county(page)
    page.wait_for_timeout(500)
    county_state = snapshot(page)
    report.check(
        "分区：切到县级归属后范围色块让位给县界，选区与来源不变",
        county_state["state"]["local"] is True
        and county_state["state"]["scale"] == "county"
        and county_state["state"]["countyFeatures"] == COUNTY_TOTAL
        and county_state["visibleRegions"] == 0
        and county_state["visibleRegionLabels"] == 0
        and county_state["canvas"] is not None
        and county_state["canvas"]["visible"]
        and county_state["detail"]["nodeId"] == "g:mandarin"
        and county_state["dock"]["title"] == range_title
        and county_state["dock"]["meta"] == range_meta
        and "县级归属" in county_state["precision"],
        f"县界{county_state['state']['countyFeatures']} 可见范围{county_state['visibleRegions']} 画布{county_state['canvas']}",
    )
    page.locator("#atlas").scroll_into_view_if_needed()
    page.wait_for_timeout(700)
    page.screenshot(path=str(OUT / "dialect-county-map.png"))

    page.locator('#dialectDock [data-dialect-scale="range"]').click()
    page.wait_for_timeout(500)
    back_state = snapshot(page)
    report.check(
        "分区：回到全国范围后同一选区仍保留名称与来源",
        back_state["state"]["local"] is False
        and back_state["state"]["scale"] == "range"
        and back_state["visibleRegions"] == 10
        and back_state["state"]["selectedNode"]["id"] == "g:mandarin"
        and back_state["dock"]["title"] == range_title
        and back_state["dock"]["meta"] == range_meta
        and back_state["detail"]["nodeId"] == "g:mandarin",
        f"{back_state['dock']['level']}｜{back_state['dock']['title']}",
    )

    # 一县多方言：八步区有 6 条路径，记录必须并列且地图不新增点。
    page.fill("#dialectSearch", "八步区")
    page.wait_for_timeout(400)
    unit_row = page.locator('#dialectTree .dialect-unit-row').filter(has_text="八步区").first
    report.check("分区：县名搜索能定位到八步区", unit_row.count() > 0)
    unit_row.click()
    page.wait_for_timeout(700)
    multi = snapshot(page)
    record_layout = page.evaluate(
        """() => [...document.querySelectorAll('#dialectDetail .record-grid .record-card')]
            .map(card => { const r = card.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; })"""
    )
    rows = {}
    for card in record_layout:
        rows.setdefault(round(card["y"]), []).append(card)
    side_by_side = any(len(row) >= 2 for row in rows.values()) and all(card["w"] > 120 for card in record_layout)
    report.check(
        "分区：一县六种方言记录并列显示",
        multi["detail"]["kind"] == "unit"
        and "八步区" in multi["detail"]["text"]
        and "6 个方言大区并列" in multi["detail"]["text"]
        and multi["recordCards"] == 6
        and side_by_side
        and "同一县有多个方言大区的记录" in multi["detail"]["text"],
        f"记录 {multi['recordCards']} 张，布局 {[(c['x'], c['y']) for c in record_layout]}",
    )
    report.check(
        "分区：县级记录不会转成资料点",
        multi["dots"] == initial["dots"]
        and multi["state"]["countyFeatures"] == COUNTY_TOTAL
        and multi["state"]["local"] is True
        and multi["state"]["selectedUnit"]["multiGroup"] is True
        and multi["state"]["selectedUnit"]["recordCount"] == 6,
        f"资料点 {multi['dots']}，县界 {multi['state']['countyFeatures']}",
    )
    page.screenshot(path=str(OUT / "dialect-multi-county.png"))

    # 每条记录都能回溯原始行号、县码与固定副本。
    first_card = page.locator("#dialectDetail .record-grid .record-card").first
    first_card.locator("details").first.evaluate("node => node.open = true")
    trace = first_card.inner_text()
    trace_links = first_card.locator("a").evaluate_all("nodes => nodes.map(node => node.href)")
    report.check(
        "分区：记录可回溯原始字段、行号和来源文件",
        "县编码（原表）" in trace
        and "原始行号（含表头）" in trace
        and "第 " in trace
        and any("zenodo.org/records/15897647" in href for href in trace_links)
        and any(href.endswith("county-records.csv") for href in trace_links)
        and "边界来自 DataV.GeoAtlas" in multi["detail"]["text"],
        f"链接 {trace_links}",
    )

    # 无边界县市保留名录，不画填充、不造点。
    page.fill("#dialectSearch", "台北市")
    page.wait_for_timeout(400)
    taipei_row = page.locator('#dialectTree .dialect-unit-row').filter(has_text="台北市").first
    report.check("分区：台湾县市仍可搜索", taipei_row.count() > 0)
    taipei_row.click()
    page.wait_for_timeout(500)
    no_geometry = snapshot(page)
    report.check(
        "分区：没有边界的县市只保留记录并明确提示",
        no_geometry["detail"]["kind"] == "unit"
        and "没有匹配到行政边界" in no_geometry["detail"]["text"]
        and "地图不画填充，也不改用点代替" in no_geometry["detail"]["text"]
        and "datav" not in {source["id"] for source in no_geometry["sources"]}
        and no_geometry["dots"] == initial["dots"],
        f"来源 {[source['id'] for source in no_geometry['sources']]}",
    )

    # 只有县级记录的方言群不能启用范围视图。
    page.locator("#dialectSearchClear").click()
    page.wait_for_timeout(250)
    page.locator('#dialectTree .dialect-node[data-node-id="g:danzhou"]').first.click()
    page.wait_for_timeout(600)
    only_county = snapshot(page)
    range_disabled = page.locator('#dialectDetail [data-action="scale-range"]').is_disabled()
    report.check(
        "分区：只有县级记录的方言群明确禁用范围视图",
        only_county["detail"]["kind"] == "node"
        and "没有独立范围，只有县级归属" in only_county["detail"]["text"]
        and range_disabled
        and only_county["state"]["selectedNode"]["rangeOwnerId"] == ""
        and only_county["dots"] == initial["dots"],
        f"{only_county['state']['selectedNode']['name']} 范围按钮禁用={range_disabled}",
    )

    # 案例卡片能回到同一县，且来源年份在详情里保持一致。
    page.locator('#dialectCases [data-case="multi-dialect-county"] .dialect-link-button').click()
    page.wait_for_timeout(600)
    case_state = snapshot(page)
    report.check(
        "分区：核对案例可以回到地图上的同一县",
        case_state["detail"]["kind"] == "unit"
        and "八步区" in case_state["detail"]["text"]
        and case_state["state"]["selectedUnit"]["multiGroup"] is True
        and case_state["recordCards"] == 6,
        f"{case_state['detail']['unitId']}",
    )

    errors = log["pageerrors"] + log["errors"]
    report.check("分区：全程没有脚本错误", not errors, "；".join(errors)[:300])
    page.screenshot(path=str(OUT / "dialect-case.png"))
    page.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--headed", action="store_true")
    args = parser.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    server, base = start_server()
    state = {"mode": "ok", "requests": []}
    marks = load_marks()
    report = Report()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=not args.headed)
            context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            try:
                test_dialect(context, base, state, marks, report)
            finally:
                context.close()
            browser.close()
    finally:
        server.shutdown()

    passed = sum(1 for row in report.rows if row[1])
    print(f"\n{passed}/{len(report.rows)} 项通过；截图在 {OUT}", flush=True)
    if report.failed:
        print("未通过：" + "；".join(name for name, _, _ in report.failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
