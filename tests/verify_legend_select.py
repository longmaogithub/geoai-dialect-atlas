#!/usr/bin/env python3
"""图层面板「全选 / 反选」的验收。

用法：
    C:\\Python\\python.exe tests/verify_legend_select.py

底图使用 verify_map.py 里的本机 JS API 测试替身，不访问在线服务，也不保存截图。
覆盖：按钮文案与位置、全选后图层真的显示、反选逐个取反、时期切换后仍然可用、
「此前各期延续」分组同样可勾选、没有可选图层时按钮禁用、名称点击聚焦与复位不受影响、
390px 窄屏可点、全程无脚本错误。
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import expected
from playwright.sync_api import sync_playwright
from verify_map import (
    ERAS, REPO, Report, load_marks, open_page, start_server, wait_corpus, wait_points,
)

SELECT_ALL = "#legendSelectAll"
INVERT = "#legendInvertSelection"


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


# 离散时间轴：清期同时有本期图例和「此前各期延续」两组。
PERIODS = load_js_json("data/historical-periods.js", "window.ATLAS_PERIODS = ")
PERIOD_INDEX = {period["id"]: index for index, period in enumerate(PERIODS["periods"])}

# 三组图例里的每一项：所在列表、图层 id、选框状态、是否禁用。
PANEL_STATE = """() => {
    const rows = [];
    ["legendCounty", "legend", "legendPoints", "legendInherited", "legendBase"].forEach(id => {
        const list = document.getElementById(id);
        if (!list) return;
        list.querySelectorAll(".layer-item").forEach(node => {
            const box = node.querySelector(".layer-check");
            rows.push({
                list: id,
                hidden: Boolean(list.hidden),
                id: node.dataset.layerId || "",
                checked: Boolean(box && box.checked),
                disabled: Boolean(box && box.disabled)
            });
        });
    });
    return {
        rows,
        features: window.atlasMap.layers.features.map(item => ({ id: item.id, visible: Boolean(item.visible) })),
        shapes: document.querySelectorAll(".region-shape").length,
        dots: document.querySelectorAll(".evidence-dot").length,
        selected: [...document.querySelectorAll(".layer-item.is-selected")].map(node => node.dataset.layerId || "")
    };
}"""

TOOLS_STATE = """() => {
    const bar = document.getElementById("layerTools");
    const all = document.getElementById("legendSelectAll");
    const invert = document.getElementById("legendInvertSelection");
    const legend = document.getElementById("legend");
    if (!bar || !all || !invert) return null;
    const rect = bar.getBoundingClientRect();
    const focus = document.activeElement;
    const focusStyle = focus ? getComputedStyle(focus) : null;
    return {
        allText: all.textContent,
        invertText: invert.textContent,
        allAria: all.getAttribute("aria-label") || "",
        invertAria: invert.getAttribute("aria-label") || "",
        allDisabled: all.disabled,
        invertDisabled: invert.disabled,
        type: all.type,
        aboveLegend: Boolean(legend && (bar.compareDocumentPosition(legend) & Node.DOCUMENT_POSITION_FOLLOWING)),
        top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right,
        viewport: { w: innerWidth, h: innerHeight },
        active: focus ? (focus.id || focus.tagName) : "",
        outline: focusStyle ? focusStyle.outlineStyle + " " + focusStyle.outlineWidth : ""
    };
}"""

# 检索没有任何可画的条目时，面板里一个图层都没有。
EMPTY_RESULTS = """() => window.atlasMap.showResults(
    { groups: new Map(), unmapped: new Set(), total: 0, points: 0, regions: 0 }, "", null)"""


def panel_state(page):
    return page.evaluate(PANEL_STATE)


def tools_state(page):
    return page.evaluate(TOOLS_STATE)


def selectable(state):
    """面板里真正能勾的图层：禁用项（位置待考这类没有图形可画的条目）不参与。"""
    return [row for row in state["rows"] if not row["disabled"] and not row["hidden"]]


def by_id(state):
    return {row["id"]: row for row in state["rows"]}


def feature_visible(state, layer_id):
    return next((item["visible"] for item in state["features"] if item["id"] == layer_id), None)


def wait_county(page):
    """全选会把「县级行政区分布」重新打开，县级边界是懒加载的，等它落定再继续。"""
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus !== 'loading'", timeout=20000)
    page.wait_for_timeout(200)


def open_ready(context, base, state, marks):
    page, log = open_page(context, base, state, marks)
    page.set_default_timeout(9000)
    wait_points(page)
    wait_corpus(page)
    return page, log


def check_tools(report, page, tag):
    tools = tools_state(page)
    all_label = expected.copy_text("map.selectAllLabel", "全选")
    invert_label = expected.copy_text("map.invertSelectionLabel", "反选")
    ok = (
        tools is not None
        and tools["allText"] == all_label
        and tools["invertText"] == invert_label
        and tools["allAria"] == all_label
        and tools["invertAria"] == invert_label
        and tools["type"] == "button"
        and tools["aboveLegend"]
    )
    report.check(f"{tag}：全选与反选按钮在图例上方，文案来自文案文件", ok,
                 f"{tools['allText'] if tools else '没有按钮'}｜{tools['invertText'] if tools else ''}")
    return tools


def check_all_visible(report, page, tag, label):
    state = panel_state(page)
    rows = selectable(state)
    ok = (
        bool(rows)
        and all(row["checked"] for row in rows)
        and all(feature_visible(state, row["id"]) for row in rows)
    )
    report.check(f"{tag}：{label}", ok, f"{len(rows)} 个可勾选图层全部勾上并显示")
    return state


def check_inverted(report, page, tag, before, label):
    after = panel_state(page)
    previous = by_id(before)
    rows = selectable(after)
    ok = bool(rows) and all(
        row["id"] in previous
        and row["checked"] == (not previous[row["id"]]["checked"])
        and feature_visible(after, row["id"]) == (not feature_visible(before, row["id"]))
        for row in rows
    )
    report.check(f"{tag}：{label}", ok, f"{len(rows)} 个可勾选图层逐个取反")
    return after


def check_disabled_untouched(report, page, tag, before):
    """禁用项既不参与全选也不参与反选，状态必须和操作前一样。"""
    after = panel_state(page)
    previous = by_id(before)
    rows = [row for row in after["rows"] if row["disabled"]]
    ok = all(row["id"] in previous and row["checked"] == previous[row["id"]]["checked"] for row in rows)
    report.check(f"{tag}：禁用项不参与全选与反选", ok, f"{len(rows)} 个禁用项保持原状")
    return after


def test_desktop(browser, base, state, marks, report):
    context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page, log = open_ready(context, base, state, marks)
    modern = ERAS[-1]

    tools = check_tools(report, page, "桌面")
    report.check("桌面：面板里有可勾选图层时按钮可用",
                 bool(tools) and not tools["allDisabled"] and not tools["invertDisabled"])

    initial = panel_state(page)
    report.check("桌面：三组图例都有可勾选的图层",
                 len({row["list"] for row in selectable(initial)}) == 3,
                 "、".join(sorted({row["list"] for row in selectable(initial)})))

    # 手动各取消一项，确认按钮走的是和手动点击一样的变更逻辑。
    for list_id in ("legend", "legendPoints", "legendCounty"):
        page.locator(f"#{list_id} .layer-check:not(:disabled)").first.click()
    page.wait_for_timeout(200)
    mixed = panel_state(page)
    report.check(
        "桌面：手动取消后图层真的从地图上消失",
        len([row for row in selectable(mixed) if not row["checked"]]) == 3
        and mixed["shapes"] < initial["shapes"]
        and mixed["dots"] == 0
        and any(not feature_visible(mixed, row["id"]) for row in selectable(mixed)),
        f"区域 {initial['shapes']} → {mixed['shapes']}，资料点 {initial['dots']} → {mixed['dots']}",
    )

    page.click(SELECT_ALL)
    wait_county(page)
    after_all = check_all_visible(report, page, "桌面", "全选后所有图层可见")
    report.check(
        "桌面：全选把地图上的图形和资料点都恢复出来",
        after_all["shapes"] == initial["shapes"] == modern["dialectRanges"] and after_all["dots"] == initial["dots"],
        f"区域 {after_all['shapes']}，资料点 {after_all['dots']}",
    )

    page.click(INVERT)
    after_invert = check_inverted(report, page, "桌面", after_all, "反选后状态逐个取反")
    report.check("桌面：反选后地图上不再有资料点", after_invert["dots"] == 0, f"资料点 {after_invert['dots']}")

    # 键盘操作：聚焦后回车触发同一个动作。
    page.focus(SELECT_ALL)
    page.keyboard.press("Enter")
    wait_county(page)
    check_all_visible(report, page, "桌面", "键盘回车触发全选")
    before_key = panel_state(page)
    page.focus(INVERT)
    page.keyboard.press("Enter")
    check_inverted(report, page, "桌面", before_key, "键盘回车触发反选")
    focused = tools_state(page)
    report.check("桌面：按钮聚焦后焦点可见",
                 bool(focused) and focused["active"] == "legendInvertSelection" and not focused["outline"].startswith("none"),
                 f"焦点在 {focused['active'] if focused else '?'}，轮廓 {focused['outline'] if focused else '?'}")

    # 复位只动视野，不动图层勾选。
    before_reset = panel_state(page)
    page.click("#resetMap")
    page.wait_for_timeout(200)
    after_reset = panel_state(page)
    report.check("桌面：复位不改变图层勾选",
                 [row["checked"] for row in after_reset["rows"]] == [row["checked"] for row in before_reset["rows"]])

    # 点图例名称仍然定位并高亮，不会顺手改勾选。
    page.click(SELECT_ALL)
    wait_county(page)
    target = page.locator("#legend .layer-name").first
    target_id = target.get_attribute("data-layer-id")
    target.click()
    page.wait_for_timeout(300)
    named = panel_state(page)
    report.check("桌面：点图例名称仍然聚焦到该图层",
                 named["selected"] == [target_id] and by_id(named)[target_id]["checked"],
                 f"选中 {named['selected']}")

    # 切换时期后图例重绘，按钮必须重新可用。清期同时有本期图例和「此前各期延续」两组。
    page.locator(".timeline button").nth(PERIOD_INDEX["qing"]).click()
    page.wait_for_timeout(300)
    era_before = panel_state(page)
    era_tools = tools_state(page)
    report.check(
        "桌面：切换到清期后三组图例都有可勾选的图层",
        {"legend", "legendPoints", "legendInherited"}
        <= {row["list"] for row in selectable(era_before)},
        "、".join(sorted({row["list"] for row in selectable(era_before)})),
    )
    report.check("桌面：切换时期后按钮仍可用",
                 bool(era_tools) and not era_tools["allDisabled"] and not era_tools["invertDisabled"]
                 and era_tools["aboveLegend"],
                 f"{len(selectable(era_before))} 个可勾选图层")
    page.click(INVERT)
    check_inverted(report, page, "桌面", era_before, "切换时期后反选逐个取反")
    page.click(SELECT_ALL)
    check_all_visible(report, page, "桌面", "切换时期后全选全部显示")
    check_disabled_untouched(report, page, "桌面", era_before)

    # 没有任何可选图层时按钮禁用。
    page.evaluate(EMPTY_RESULTS)
    page.wait_for_timeout(300)
    empty = tools_state(page)
    empty_panel = panel_state(page)
    report.check("桌面：没有可选图层时按钮禁用",
                 bool(empty) and empty["allDisabled"] and empty["invertDisabled"] and not selectable(empty_panel),
                 f"可勾选图层 {len(selectable(empty_panel))} 个")
    page.evaluate("() => window.atlasMap.showResults(null)")
    page.wait_for_timeout(300)
    restored = tools_state(page)
    report.check("桌面：退出检索后面板恢复，按钮重新可用",
                 bool(restored) and not restored["allDisabled"] and not restored["invertDisabled"])

    report.check("桌面：全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


def test_mobile(browser, base, state, marks, report):
    context = browser.new_context(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True)
    page, log = open_ready(context, base, state, marks)

    tools = check_tools(report, page, "手机")
    report.check(
        "手机：按钮完整落在视口内",
        bool(tools) and tools["top"] >= 0 and tools["bottom"] <= tools["viewport"]["h"]
        and tools["left"] >= 0 and tools["right"] <= tools["viewport"]["w"],
        f"按钮 {tools['top']:.0f}–{tools['bottom']:.0f} / 视口高 {tools['viewport']['h']}" if tools else "没有按钮",
    )

    before = panel_state(page)
    page.tap(INVERT)
    after_invert = check_inverted(report, page, "手机", before, "点按反选逐个取反")
    page.tap(SELECT_ALL)
    wait_county(page)
    after_all = check_all_visible(report, page, "手机", "点按全选后所有图层可见")
    report.check("手机：全选后资料点回到地图上", after_all["dots"] == before["dots"],
                 f"资料点 {after_all['dots']}")

    panel_box = page.evaluate(
        """() => {
            const panel = document.getElementById("layerPanel").getBoundingClientRect();
            const map = document.getElementById("atlasMap").getBoundingClientRect();
            return { panelBottom: panel.bottom, viewport: innerHeight, mapWidth: map.width, viewportWidth: innerWidth };
        }"""
    )
    report.check("手机：图层面板不超出视口，地图仍占满宽度",
                 panel_box["panelBottom"] <= panel_box["viewport"]
                 and abs(panel_box["mapWidth"] - panel_box["viewportWidth"]) < 2,
                 f"面板底 {panel_box['panelBottom']:.0f}/{panel_box['viewport']}")

    report.check("手机：全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


def main():
    server, base = start_server()
    state = {"mode": "ok", "requests": []}
    marks = load_marks()
    report = Report()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            try:
                test_desktop(browser, base, state, marks, report)
                test_mobile(browser, base, state, marks, report)
            finally:
                browser.close()
    finally:
        server.shutdown()

    passed = sum(1 for row in report.rows if row[1])
    print(f"\n{passed}/{len(report.rows)} 项通过", flush=True)
    if report.failed:
        print("未通过：" + "；".join(name for name, _, _ in report.failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
