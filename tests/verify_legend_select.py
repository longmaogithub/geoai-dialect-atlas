#!/usr/bin/env python3
"""图层面板「全选 / 反选」与「图例多级菜单整组勾选」的验收。

用法：
    C:\\Python\\python.exe tests/verify_legend_select.py

底图使用 verify_map.py 里的本机 JS API 测试替身，不访问在线服务，也不保存截图。
覆盖：按钮文案与位置、全选后图层真的显示、反选逐个取反、年代切换后仍然可用、
「以往各年代」默认不勾且全选 / 反选都不动它、没有可选图层时按钮禁用、
名称点击聚焦与复位不受影响、多级菜单每一级都能勾且父级显示半选、
近现代图例里「现代调查点」排第二位、390px 窄屏可点、全程无脚本错误。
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
LIST_IDS = ["legendCounty", "legendPoints", "legend", "legendTree", "legendBase"]


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


PERIODS = load_js_json("data/historical-periods.js", "window.ATLAS_PERIODS = ")
PERIOD_LIST = PERIODS["periods"]
PERIOD_INDEX = {period["id"]: index for index, period in enumerate(PERIOD_LIST)}
ATLAS = load_js_json("data/atlas-data.js", "window.ATLAS_DATA = ")
RECORDS = {record["id"]: record for era in ATLAS["eras"] for record in era.get("records", [])}

# 图例多级菜单的副标题：方言区 / 城址 / 接触带 / 迁徙方向 / 待考（文案取自 site-copy.json）。
GROUP_ORDER = ["region", "site", "contact", "migration", "unlocated"]
GROUP_LABELS = {key: expected.copy_text(f"map.legendGroups.{key}", "") for key in GROUP_ORDER}
CURRENT_LABEL = expected.copy_text("map.legendGroups.current", "本年代")
EARLIER_LABEL = expected.copy_text("map.legendGroups.earlier", "以往各年代")
COUNT_TEMPLATE = expected.copy_text("map.legendGroups.count", "{count} 条")


def earlier_ids(period):
    """「以往各年代」里的记录：此前各年代的 own 并集（去掉本年代自己的）。"""
    seen = []
    for item in PERIOD_LIST:
        if item["id"] == period["id"]:
            break
        seen.extend(item["own"])
    own = set(period["own"])
    return [rid for rid in seen if rid not in own]


def earlier_period_ids(period):
    return [item["id"] for item in PERIOD_LIST
            if item["id"] != period["id"] and PERIOD_LIST.index(item) < PERIOD_LIST.index(period)
            and item["own"]]


# 面板里每一项：所在列表、图层 id、选框状态、是否禁用、是否属于「以往各年代」。
PANEL_STATE = """() => {
    const rows = [];
    %s.forEach(id => {
        const list = document.getElementById(id);
        if (!list) return;
        list.querySelectorAll(".layer-item").forEach(node => {
            const box = node.querySelector(".layer-check");
            rows.push({
                list: id,
                hidden: Boolean(list.hidden),
                id: node.dataset.layerId || "",
                checked: Boolean(box && box.checked),
                disabled: Boolean(box && box.disabled),
                earlier: node.classList.contains("is-earlier")
            });
        });
    });
    const shown = selector => [...document.querySelectorAll(selector)]
        .filter(node => node.style.display !== "none").length;
    return {
        rows,
        features: window.atlasMap.layers.features.map(item => ({ id: item.id, visible: Boolean(item.visible) })),
        shapes: shown("#atlasMap .region-shape"),
        dots: shown("#atlasMap .evidence-dot"),
        selected: [...document.querySelectorAll(".layer-item.is-selected")].map(node => node.dataset.layerId || "")
    };
}""" % json.dumps(LIST_IDS)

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

# 多级菜单的每一级：key、父节点、层级、文案、条数、选框三态，以及它管辖的图例条目。
GROUP_STATE = """() => {
    const rows = [...document.querySelectorAll('#legendTree .layer-group')].map(row => {
        const box = row.querySelector('.layer-group-check');
        const rect = row.getBoundingClientRect();
        return {
            key: row.dataset.group || '',
            parent: row.dataset.parent || '',
            level: Number(row.dataset.level || 0),
            text: (row.querySelector('.layer-group-name') || {}).textContent || '',
            count: row.dataset.count || '',
            shown: row.offsetParent !== null,
            checked: Boolean(box && box.checked),
            indeterminate: Boolean(box && box.indeterminate),
            disabled: Boolean(box && box.disabled),
            aria: box ? (box.getAttribute('aria-label') || '') : '',
            left: rect.left,
            right: rect.right
        };
    });
    const members = {};
    document.querySelectorAll('#legendTree .layer-group').forEach(row => {
        const key = row.dataset.group || '';
        const items = [];
        const next = row.nextElementSibling;
        if (next && next.classList.contains('layer-node-body')) {
            next.querySelectorAll('.layer-item').forEach(node => items.push(node));
        } else {
            let cursor = next;
            while (cursor && !cursor.classList.contains('layer-group')) {
                if (cursor.classList.contains('layer-list')) {
                    cursor.querySelectorAll('.layer-item').forEach(node => items.push(node));
                }
                cursor = cursor.nextElementSibling;
            }
        }
        members[key] = items.map(node => {
            const box = node.querySelector('.layer-check');
            return {
                id: node.dataset.layerId || '',
                checked: Boolean(box && box.checked),
                disabled: Boolean(box && box.disabled),
                earlier: node.classList.contains('is-earlier')
            };
        });
    });
    return {
        rows,
        members,
        order: [...document.querySelectorAll('#layerPanelBody .layer-item')].map(n => n.dataset.layerId || ''),
        groups: window.atlasMap.layers.groups,
        features: window.atlasMap.layers.features.map(item => ({ id: item.id, visible: Boolean(item.visible) })),
        viewport: { w: innerWidth, h: innerHeight }
    };
}"""


def group_state(page):
    return page.evaluate(GROUP_STATE)


def group_row(state, key):
    return next((row for row in state["rows"] if row["key"] == key), None)


def member_ids(state, key):
    return [item["id"] for item in state["members"].get(key, [])]


def feature_visible(state, layer_id):
    return next((item["visible"] for item in state["features"] if item["id"] == layer_id), None)


def panel_state(page):
    return page.evaluate(PANEL_STATE)


def tools_state(page):
    return page.evaluate(TOOLS_STATE)


def selectable(state):
    """面板里真正能勾的图层：禁用项不参与；「以往各年代」的旧证据也不参与全选 / 反选。"""
    return [row for row in state["rows"]
            if not row["disabled"] and not row["hidden"] and not row["earlier"]]


def by_id(state):
    return {row["id"]: row for row in state["rows"]}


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


def check_earlier_untouched(report, page, tag, before, label):
    """全选 / 反选不能动「以往各年代」：它的条目和整组选框都保持原状。"""
    after = panel_state(page)
    previous = by_id(before)
    rows = [row for row in after["rows"] if row["earlier"]]
    items_ok = bool(rows) and all(
        row["id"] in previous and row["checked"] == previous[row["id"]]["checked"] for row in rows
    )
    state = group_state(page)
    node = group_row(state, "earlier")
    node_ok = node is not None and not node["checked"] and not node["indeterminate"]
    report.check(f"{tag}：{label}不改变「以往各年代」", items_ok and node_ok,
                 f"{len(rows)} 条旧证据保持原状" if items_ok else "旧证据状态被改动了")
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
    check_earlier_untouched(report, page, "桌面", initial, "全选")

    page.click(INVERT)
    after_invert = check_inverted(report, page, "桌面", after_all, "反选后状态逐个取反")
    report.check("桌面：反选后地图上不再有资料点", after_invert["dots"] == 0, f"资料点 {after_invert['dots']}")
    check_earlier_untouched(report, page, "桌面", initial, "反选")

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

    # 切换年代后图例重绘，按钮必须重新可用；历史要素全部收进多级菜单。
    page.locator(".timeline button").nth(PERIOD_INDEX["qing"]).click()
    page.wait_for_timeout(300)
    era_before = panel_state(page)
    era_tools = tools_state(page)
    report.check(
        "桌面：切换到清后历史要素都在多级菜单里",
        {"legendTree"} == {row["list"] for row in selectable(era_before)},
        "、".join(sorted({row["list"] for row in selectable(era_before)})),
    )
    report.check("桌面：切换年代后按钮仍可用",
                 bool(era_tools) and not era_tools["allDisabled"] and not era_tools["invertDisabled"]
                 and era_tools["aboveLegend"],
                 f"{len(selectable(era_before))} 个可勾选图层")
    page.click(INVERT)
    check_inverted(report, page, "桌面", era_before, "切换年代后反选逐个取反")
    check_earlier_untouched(report, page, "桌面", era_before, "切换年代后反选")
    page.click(SELECT_ALL)
    check_all_visible(report, page, "桌面", "切换年代后全选全部显示")
    check_earlier_untouched(report, page, "桌面", era_before, "切换年代后全选")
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
    check_earlier_untouched(report, page, "手机", before, "点按反选")
    page.tap(SELECT_ALL)
    wait_county(page)
    after_all = check_all_visible(report, page, "手机", "点按全选后所有图层可见")
    report.check("手机：全选后资料点回到地图上", after_all["dots"] == before["dots"],
                 f"资料点 {after_all['dots']}")
    check_earlier_untouched(report, page, "手机", before, "点按全选")
    del after_invert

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


def expected_tree(period):
    """多级菜单应当出现的节点：key → (层级, 父节点, 文案, 成员 id)。"""
    own = period["own"]
    earlier = earlier_ids(period)
    nodes = {}

    def kinds(ids):
        found = {}
        for rid in ids:
            found.setdefault(RECORDS[rid]["kind"], []).append(f"history:{rid}")
        return found

    if own:
        nodes["current"] = (1, "", CURRENT_LABEL, [f"history:{rid}" for rid in own])
        for kind, ids in kinds(own).items():
            nodes[f"current:{kind}"] = (2, "current", GROUP_LABELS[kind], ids)
    if earlier:
        nodes["earlier"] = (1, "", EARLIER_LABEL, [f"history:{rid}" for rid in earlier])
        for pid in earlier_period_ids(period):
            item = PERIOD_LIST[PERIOD_INDEX[pid]]
            ids = [f"history:{rid}" for rid in item["own"]]
            nodes[f"earlier:{pid}"] = (2, "earlier", item["name"], ids)
            for kind, kind_ids in kinds(item["own"]).items():
                nodes[f"earlier:{pid}:{kind}"] = (3, f"earlier:{pid}", GROUP_LABELS[kind], kind_ids)
    return nodes


def check_group_structure(report, page, tag, period):
    """多级菜单节点齐全、层级与父子关系正确、条数与成员一致、默认只勾本年代。"""
    state = group_state(page)
    want = expected_tree(period)
    keys = [row["key"] for row in state["rows"]]
    ok = sorted(keys) == sorted(want)
    report.check(f"{tag}：多级菜单节点齐全（年代 → 副标题 → 要素）", ok,
                 f"{period['name']}：{'、'.join(keys) or '没有节点'}")
    if not ok:
        return state

    shape_ok = all(
        row["level"] == want[row["key"]][0] and row["parent"] == want[row["key"]][1]
        for row in state["rows"]
    )
    report.check(f"{tag}：层级与父子关系正确", shape_ok,
                 "、".join(f"{row['key']}@{row['level']}" for row in state["rows"]))

    labels_ok = all(row["text"] == want[row["key"]][2] for row in state["rows"])
    report.check(f"{tag}：节点文案来自文案文件", labels_ok,
                 "、".join(f"{row['key']}={row['text']}" for row in state["rows"]))

    members_ok = all(set(member_ids(state, key)) == set(want[key][3]) for key in want)
    report.check(f"{tag}：每个节点管辖的条目正确", members_ok,
                 "；".join(f"{key}={len(member_ids(state, key))}" for key in want))

    counts_ok = all(row["count"] == COUNT_TEMPLATE.replace("{count}", str(len(member_ids(state, row["key"]))))
                    for row in state["rows"])
    report.check(f"{tag}：节点条数与成员数一致", counts_ok, "、".join(row["count"] for row in state["rows"]))

    # 子级全空的节点不显示：每个节点的成员数都大于 0。
    report.check(f"{tag}：没有空节点", all(len(member_ids(state, key)) > 0 for key in want),
                 f"{len(want)} 个节点")

    own_ok = all(item["checked"] for item in state["members"].get("current", []))
    earlier_items = state["members"].get("earlier", [])
    earlier_ok = not earlier_items or not any(item["checked"] for item in earlier_items)
    node = group_row(state, "earlier")
    node_ok = node is None or (not node["checked"] and not node["indeterminate"])
    report.check(f"{tag}：默认只勾本年代，「以往各年代」全部不勾", own_ok and earlier_ok and node_ok,
                 f"本年代 {len(state['members'].get('current', []))} 条，旧证据 {len(earlier_items)} 条")
    return state


def toggle_group(page, key, target):
    """点节点整组勾选 / 取消：target 为 True 表示勾上，False 表示取消。"""
    box = page.locator(f'#legendTree .layer-group[data-group="{key}"] .layer-group-check').first
    if target:
        box.check()
    else:
        box.uncheck()
    page.wait_for_timeout(160)
    return group_state(page)


def expand_node(page, key):
    """展开带折叠箭头的节点（第一级与年代一级）。"""
    caret = page.locator(
        f'#legendTree .layer-group[data-group="{key}"] .layer-node-caret'
    ).first
    if caret.count():
        caret.click()
        page.wait_for_timeout(120)


def check_group_members(report, page, tag, key, expect_visible):
    state = group_state(page)
    row = group_row(state, key)
    members = state["members"].get(key, [])
    active = [item for item in members if not item["disabled"]]
    ok = (
        row is not None
        and bool(active)
        and all(item["checked"] == expect_visible for item in active)
        and all(feature_visible(state, item["id"]) == expect_visible for item in active)
        and row["checked"] == expect_visible
        and not row["indeterminate"]
    )
    report.check(f"{tag}：点节点后整组{'勾上' if expect_visible else '取消'}，地图同步",
                 ok, f"{key} 组 {len(active)} 条")
    return state


def test_groups(browser, base, state, marks, report):
    """多级菜单每一级都能勾、父级显示半选、全选 / 反选不动「以往各年代」。"""
    context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page, log = open_ready(context, base, state, marks)

    # 近现代：现代调查点排在县级行政区分布之后、各方言大区之前；历史要素只有「以往各年代」一个一级节点。
    modern = group_state(page)
    top = [row["key"] for row in modern["rows"] if row["level"] == 1]
    report.check("桌面：近现代图例里「现代调查点」排第二位",
                 modern["order"][:2] == ["county", "survey-points"] and top == ["earlier"],
                 "、".join(modern["order"][:4]) + "｜一级节点 " + "、".join(top))
    survey_label = f"{expected.layer_label('survey-points')}"
    report.check("桌面：近现代图例第二项是现代调查点",
                 "现代调查点" in page.locator('#layerPanelBody .layer-item').nth(1).inner_text()
                 and survey_label in page.locator('#layerPanelBody .layer-item').nth(1).inner_text(),
                 page.locator('#layerPanelBody .layer-item').nth(1).inner_text().replace("\n", "｜"))

    period = PERIOD_LIST[PERIOD_INDEX["qing"]]
    page.locator(".timeline button").nth(PERIOD_INDEX["qing"]).click()
    page.wait_for_timeout(320)
    check_group_structure(report, page, "桌面", period)

    # 整组取消 → 整组勾回：本年代一级与副标题二级都试一遍。
    for key in ("current", "current:region"):
        toggle_group(page, key, False)
        check_group_members(report, page, f"桌面·{key}", key, False)
        toggle_group(page, key, True)
        check_group_members(report, page, f"桌面·{key}", key, True)

    # 「以往各年代」默认不勾，勾上才画旧证据。
    expand_node(page, "earlier")
    toggle_group(page, "earlier", True)
    check_group_members(report, page, "桌面·earlier", "earlier", True)
    toggle_group(page, "earlier", False)
    check_group_members(report, page, "桌面·earlier", "earlier", False)

    # 点节点文字（不是复选框）同样整组生效。
    page.locator('#legendTree .layer-group[data-group="current:site"] .layer-group-name').first.click()
    page.wait_for_timeout(160)
    check_group_members(report, page, "桌面·点文字", "current:site", False)
    page.locator('#legendTree .layer-group[data-group="current:site"] .layer-group-name').first.click()
    page.wait_for_timeout(160)
    check_group_members(report, page, "桌面·点文字", "current:site", True)

    # 组内只取消一条 → 副标题半选，父级也跟着半选；再点副标题 → 整组勾回。
    page.locator('#legendTree .layer-group[data-group="current:region"] + .layer-list '
                 '.layer-check:not(:disabled)').first.uncheck()
    page.wait_for_timeout(160)
    partial = group_state(page)
    row = group_row(partial, "current:region")
    parent = group_row(partial, "current")
    report.check("桌面：组内部分勾选时副标题显示半选",
                 row is not None and row["indeterminate"] and not row["checked"] and not row["disabled"],
                 f"current:region：勾选 {row['checked']}，半选 {row['indeterminate']}" if row else "没有副标题")
    report.check("桌面：子级半选时父级也显示半选",
                 parent is not None and parent["indeterminate"] and not parent["checked"],
                 f"current：勾选 {parent['checked']}，半选 {parent['indeterminate']}" if parent else "没有父节点")
    report.check("桌面：半选时其余条目仍然显示",
                 all(feature_visible(partial, item["id"]) for item in partial["members"]["current:region"]
                     if item["checked"]))
    toggle_group(page, "current:region", True)
    check_group_members(report, page, "桌面·半选后", "current:region", True)

    # 「全选」把半选和整组取消的条目全部拉回来，但不动「以往各年代」。
    before_select = panel_state(page)
    toggle_group(page, "current:site", False)
    page.locator('#legendTree .layer-group[data-group="current:contact"] + .layer-list '
                 '.layer-check:not(:disabled)').first.uncheck()
    page.wait_for_timeout(160)
    page.click(SELECT_ALL)
    page.wait_for_timeout(220)
    check_all_visible(report, page, "桌面·分组", "全选后所有图层可见")
    check_earlier_untouched(report, page, "桌面·分组", before_select, "全选")
    groups_after = group_state(page)
    own_nodes = [row for row in groups_after["rows"]
                 if not row["key"].startswith("earlier") and not row["disabled"]]
    report.check("桌面：全选后本年代各级节点都是全选状态",
                 bool(own_nodes) and all(row["checked"] and not row["indeterminate"] for row in own_nodes),
                 "、".join(f"{row['key']}={row['checked']}" for row in own_nodes))

    # 「反选」逐条取反之后，本年代各级节点要么全不选要么半选，绝不会停在全选。
    all_state = panel_state(page)
    page.click(INVERT)
    page.wait_for_timeout(220)
    check_inverted(report, page, "桌面·分组", all_state, "反选后状态逐个取反")
    check_earlier_untouched(report, page, "桌面·分组", before_select, "反选")
    inverted = group_state(page)
    rows = [row for row in inverted["rows"] if not row["key"].startswith("earlier") and not row["disabled"]]
    report.check("桌面：反选后本年代各级节点不再全选（半选或全不选）",
                 bool(rows) and not any(row["checked"] for row in rows)
                 and all(row["indeterminate"] or not row["checked"] for row in rows),
                 "、".join(f"{row['key']}：半选={row['indeterminate']}" for row in rows))
    page.click(SELECT_ALL)
    page.wait_for_timeout(220)
    check_all_visible(report, page, "桌面·分组", "再全选恢复")

    # 切换年代后菜单重建，节点与勾选都回到默认。
    page.locator(".timeline button").nth(PERIOD_INDEX["xihan"]).click()
    page.wait_for_timeout(320)
    xihan = PERIOD_LIST[PERIOD_INDEX["xihan"]]
    check_group_structure(report, page, "桌面·换年代", xihan)

    report.check("桌面：分组验收全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()

    # 390px：节点完整落在视口内，整组可点。
    context = browser.new_context(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True)
    page, log = open_ready(context, base, state, marks)
    page.locator(".timeline button").nth(PERIOD_INDEX["qing"]).click()
    page.wait_for_timeout(320)
    expand_node(page, "earlier")
    mobile = group_state(page)
    rows = [row for row in mobile["rows"] if row["shown"]]
    report.check("手机：多级菜单节点完整落在视口内",
                 bool(rows) and all(row["left"] >= -0.5 and row["right"] <= mobile["viewport"]["w"] + 0.5
                                     for row in rows),
                 f"{len(rows)} 个可见节点，最右 {max(row['right'] for row in rows):.0f}/{mobile['viewport']['w']}"
                 if rows else "没有节点")
    page.tap('#legendTree .layer-group[data-group="earlier"] .layer-group-check')
    page.wait_for_timeout(200)
    check_group_members(report, page, "手机", "earlier", True)
    page.tap('#legendTree .layer-group[data-group="earlier"] .layer-group-check')
    page.wait_for_timeout(200)
    check_group_members(report, page, "手机", "earlier", False)
    report.check("手机：分组验收全程没有脚本错误", not log["pageerrors"] and not log["errors"],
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
                test_groups(browser, base, state, marks, report)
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
