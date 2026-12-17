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
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))

import expected
from playwright.sync_api import sync_playwright
from verify_map import (
    ERAS, REPO, Report, keep_source_mode, load_marks, open_page, start_server, wait_corpus, wait_points,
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


# ---------------------------------------------------------------- 方言片三级树

# 源表「未给片」时用大区名或区名自填的占位片：不是真实的片，图例里不列。
BRANCH_PLACEHOLDERS = [
    "b:hakka:客家话:客家话",
    "b:gan:赣语:赣语",
    "b:mandarin:西南官话:西南官话",
]
# 只有这两个大区细分到片。
BRANCH_GROUPS = ["mandarin", "jin"]
NEUTRAL = "#b8b0a1"

DIALECT_ATLAS = load_js_json("data/dialect-atlas.js", "window.DIALECT_ATLAS = ")
ATLAS_NODES = {node["id"]: node for node in DIALECT_ATLAS["nodes"]}


def clean_count_by_branch():
    """与 map.js 的 branchClean 同一口径：县级精度、边界可匹配、(大区, 区, 片) 唯一。"""
    counts = {}
    for unit in DIALECT_ATLAS["units"]:
        keys = {(r["group"], r["area"], r["branch"]) for r in unit["records"]
                if r.get("group") and r.get("area") and r.get("branch")}
        if len(keys) != 1:
            continue
        group, area, branch = next(iter(keys))
        if unit.get("precision") != "县级" or unit.get("matchMode") == "none":
            continue
        key = f"b:{group}:{area}:{branch}"
        counts[key] = counts.get(key, 0) + 1
    return counts


def ambiguous_unit_ids():
    """按片着色时必须是中性色的单位：跨大区并列，或官话 / 晋语里并列多个片。

    与 map.js 的 unitAmbiguous 同一口径；其余大区并列多个片时仍按大区取色，不算在内。
    """
    out = []
    for unit in DIALECT_ATLAS["units"]:
        groups = unit.get("groupIds") or []
        if len(groups) != 1 or unit.get("multiGroup"):
            out.append(unit["id"])
            continue
        keys = {(r["group"], r["area"], r["branch"]) for r in unit["records"]
                if r.get("group") and r.get("area") and r.get("branch")}
        if groups[0] in BRANCH_GROUPS and len(keys) != 1:
            out.append(unit["id"])
    return out


CLEAN_COUNTS = clean_count_by_branch()
AMBIGUOUS_UNITS = set(ambiguous_unit_ids())

# 期望的树：大区节点 id → 方言区节点 id → 方言片节点 id（只有官话八区与晋语有片）。
EXPECTED_TREE = {}
for group in DIALECT_ATLAS["nodes"]:
    if group["level"] != "group":
        continue
    areas = {}
    for area_id in group.get("childIds", []):
        area = ATLAS_NODES.get(area_id)
        if not area:
            continue
        branches = [b for b in area.get("childIds", []) if b not in BRANCH_PLACEHOLDERS]
        areas[area_id] = branches if group["groupId"] in BRANCH_GROUPS else []
    EXPECTED_TREE[group["id"]] = areas


def evidence_pattern():
    """证据文案的形状：等级取自文案文件，全域归属是数字，吻合率从句可整段缺席。

    没有范围对照的片只渲染前两段，所以「此片{rate}属于所属方言大类范围」整体是可选的。
    从句的起点是 {rate} 之前最近的空格，口径和 map.js 的截断一致。
    """
    template = expected.copy_text(
        "map.branchEvidence", "{grade} {clean}个县全域属于此片 此片{rate}属于所属方言大类范围")
    grades = [expected.copy_text(f"map.branchGrade{key}", key)
              for key in ("High", "Mid", "Low")]
    at = template.find("{rate}")
    if at < 0:
        head, prefix, suffix = template, "", ""
    else:
        cut = template.rfind(" ", 0, at)
        head = template[:cut] if cut >= 0 else template[:at]
        prefix = template[cut:at] if cut >= 0 else ""
        suffix = template[at + len("{rate}"):]
    parts = []
    for part in re.split(r"(\{grade\}|\{clean\})", head):
        if part == "{grade}":
            parts.append("(?:" + "|".join(re.escape(g) for g in grades) + ")")
        elif part == "{clean}":
            parts.append(r"\d+")
        else:
            parts.append(re.escape(part))
    core = "".join(parts)
    if at < 0:
        return re.compile("^" + core + "$")
    clause = re.escape(prefix) + r"\d+%" + re.escape(suffix)
    return re.compile("^" + core + "(?:" + clause + ")?$")


EVIDENCE_RE = evidence_pattern()
NO_CLEAN_NOTE = expected.copy_text("map.branchNoCleanCounty", "没有全域属于此片的县，地图上不着色")

# 图例里的方言树：大区（沿用图层条目）→ 方言区 → 方言片，外加「按方言片着色」开关。
BRANCH_STATE = """() => {
    const root = document.getElementById('legend');
    if (!root) return null;
    const box = root.querySelector('.dialect-branch-check');
    const hint = root.querySelector('.dialect-branch-hint');
    const groups = [...root.querySelectorAll('.dialect-node[data-node]')]
        .filter(node => !node.classList.contains('dialect-area'))
        .map(node => ({
            group: node.dataset.node || '',
            layerId: (node.querySelector('.layer-item') || { dataset: {} }).dataset.layerId || '',
            areas: [...node.querySelectorAll(':scope > .dialect-node-body > .dialect-area')].map(area => ({
                area: area.dataset.node || '',
                name: (area.querySelector('.dialect-node-name') || {}).textContent || '',
                leaf: area.querySelector('.dialect-node-head').classList.contains('is-leaf'),
                branches: [...area.querySelectorAll('.branch-item')].map(li => ({
                    id: li.dataset.branchId || '',
                    name: (li.querySelector('.branch-text') || {}).textContent || '',
                    empty: li.classList.contains('is-empty'),
                    evidence: (li.querySelector('.branch-evidence') || {}).textContent || '',
                    note: (li.querySelector('.branch-note') || {}).textContent || '',
                    gaps: (li.querySelector('.branch-gaps') || {}).textContent || '',
                    swatch: (li.querySelector('.branch-swatch') || { style: {} }).style.background || '',
                    isLayerItem: li.classList.contains('layer-item')
                }))
            }))
        }));
    return {
        hidden: root.hidden,
        toggle: box ? {
            checked: box.checked,
            disabled: box.disabled,
            label: (root.querySelector('.dialect-branch-text') || {}).textContent || '',
            hint: hint ? hint.textContent : '',
            hintShown: hint ? getComputedStyle(hint).display !== 'none' : false
        } : null,
        note: (root.querySelector('.dialect-tree-note') || {}).textContent || '',
        groups,
        layerItems: root.querySelectorAll('.layer-item').length,
        selected: [...root.querySelectorAll('.is-dialect-selected')].map(n => n.dataset.dialectNode || ''),
        featureSelected: [...document.querySelectorAll('.layer-item.is-selected')].map(n => n.dataset.layerId || '')
    };
}"""

# 县级图层每个要素当前的填色与虚线；图层引用只取一次，摘下地图后照样能读。
COUNTY_STYLE = """() => {
    if (!window.__countyGeo) {
        const layers = Object.values(window.atlasMap.map._layers || {});
        window.__countyGeo = layers.find(
            l => l.options && l.options.pane === 'countiesPane' && typeof l.eachLayer === 'function'
        ) || null;
    }
    const geo = window.__countyGeo;
    if (!geo) return null;
    const rows = [];
    geo.eachLayer(layer => {
        const props = layer.feature && layer.feature.properties;
        if (!props) return;
        rows.push({
            unitId: props.unitId,
            fill: layer.options.fillColor || '',
            dash: layer.options.dashArray || ''
        });
    });
    return rows;
}"""

# 给 map.project 装计数器：切换开关不允许重新投影。
PROJECT_COUNTER = """() => {
    const map = window.atlasMap.map;
    if (!map.__projectCounted) {
        const original = map.project.bind(map);
        window.__projectCalls = 0;
        map.project = function (...args) { window.__projectCalls += 1; return original(...args); };
        map.__projectCounted = true;
    }
    window.__projectCalls = 0;
    return 0;
}"""

SHAPE_STATE = """() => ({
    paths: document.querySelectorAll('#atlasMap path').length,
    tooltips: document.querySelectorAll('#atlasMap .leaflet-tooltip').length,
    countyFeatures: window.atlasMap.dialect.state.countyFeatures
})"""


def branch_state(page):
    return page.evaluate(BRANCH_STATE)


def county_style(page):
    return page.evaluate(COUNTY_STYLE)


def flatten_branches(state):
    return [branch for group in state["groups"] for area in group["areas"] for branch in area["branches"]]


def test_branch_tree(browser, base, state, marks, report):
    """方言片三级树与「按方言片着色」开关的验收。"""
    context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
    page, log = open_ready(context, base, state, marks)

    tree = branch_state(page)
    toggle = tree["toggle"]
    report.check("桌面：图例里有「按方言片着色」开关，默认关闭",
                 toggle is not None and not toggle["checked"],
                 f"开关文案 {toggle['label'] if toggle else '没有'}，勾选 {toggle['checked'] if toggle else '?'}")
    report.check("桌面：全国尺度下开关置灰并提示放大到县级尺度",
                 toggle is not None and toggle["disabled"] and toggle["hintShown"],
                 f"禁用 {toggle['disabled'] if toggle else '?'}，提示「{toggle['hint'] if toggle else ''}」")
    report.check("桌面：图例写明只有官话八区与晋语细分到片",
                 tree["note"] == expected.copy_text("map.branchTreeNote", ""),
                 tree["note"])

    # 三级树：大区 → 区 → 片。
    got = {group["group"]: {area["area"]: [b["id"] for b in area["branches"]]
                            for area in group["areas"]}
           for group in tree["groups"]}
    want = {gid: areas for gid, areas in EXPECTED_TREE.items() if gid in got}
    report.check("桌面：图例是三级树（大区 → 方言区 → 方言片），节点与源表一致",
                 got == want and len(got) == 10,
                 f"{len(got)} 个大区，" + "、".join(f"{gid}:{len(areas)}区" for gid, areas in sorted(got.items())))
    scoped = sorted(gid.split(":", 1)[1] for gid, areas in got.items() if any(areas.values()))
    report.check("桌面：只有官话与晋语展开到方言片",
                 scoped == sorted(BRANCH_GROUPS),
                 "、".join(scoped))
    others_leaf = all(area["leaf"] for group in tree["groups"]
                      if group["group"].split(":", 1)[1] not in BRANCH_GROUPS
                      for area in group["areas"])
    report.check("桌面：其余大区只到大区 + 方言区两级，方言区是叶子", others_leaf,
                 f"{sum(len(g['areas']) for g in tree['groups'] if g['group'].split(':', 1)[1] not in BRANCH_GROUPS)} 个方言区")

    branches = flatten_branches(tree)
    ids = [b["id"] for b in branches]
    report.check("桌面：占位片不出现在图例里",
                 not any(pid in ids for pid in BRANCH_PLACEHOLDERS),
                 f"{len(ids)} 个片，占位片 {[p for p in BRANCH_PLACEHOLDERS if p in ids] or '都不在'}")
    report.check("桌面：片条目不是图层条目，不参与全选与反选",
                 not any(b["isLayerItem"] for b in branches) and tree["layerItems"] == 10,
                 f"片 {len(branches)} 条，图层条目 {tree['layerItems']} 条")

    # 证据等级与全域归属数。
    evidence_ok = all(EVIDENCE_RE.match(b["evidence"]) for b in branches)
    report.check("桌面：每个片都显示证据等级与全域归属数；有范围对照的片再写出吻合率", evidence_ok,
                 branches[0]["evidence"] if branches else "没有片")
    clean_ok = all(
        f"{CLEAN_COUNTS.get(b['id'], 0)}个县全域属于此片" in b["evidence"] for b in branches
    )
    report.check("桌面：全域归属数与 atlas.units 现算结果一致", clean_ok,
                 f"{len(branches)} 个片逐个核对")
    gaps_ok = all(not b["gaps"] for b in branches)
    report.check("桌面：图例里不再渲染缺口说明", gaps_ok,
                 branches[0]["gaps"][:40] if branches else "没有片")

    empty = [b for b in branches if b["empty"]]
    want_empty = [bid for bid in ids if CLEAN_COUNTS.get(bid, 0) == 0]
    empty_ok = (
        sorted(b["id"] for b in empty) == sorted(want_empty)
        and all(b["note"] == NO_CLEAN_NOTE and b["name"] for b in empty)
    )
    report.check("桌面：没有整县归属的片保留名称但置灰，并写明地图上不着色", empty_ok,
                 "、".join(f"{b['name']}（{b['note']}）" for b in empty) or "没有 0 干净县的片")

    # 放大到县级尺度：开关可用，提示消失。
    page.evaluate("() => window.atlasMap.map.setZoom(8, { animate: false })")
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus === 'ready'", timeout=30000)
    page.wait_for_timeout(600)
    local = branch_state(page)
    report.check("桌面：县级尺度下开关可用，提示消失",
                 local["toggle"] is not None and not local["toggle"]["disabled"]
                 and not local["toggle"]["hintShown"],
                 f"禁用 {local['toggle']['disabled'] if local['toggle'] else '?'}")

    before_shapes = page.evaluate(SHAPE_STATE)
    before_fill = county_style(page)
    page.evaluate(PROJECT_COUNTER)
    page.evaluate("() => window.atlasMap.dialect.setBranchColoring(true)")
    page.wait_for_timeout(500)
    after_shapes = page.evaluate(SHAPE_STATE)
    project_calls = page.evaluate("() => window.__projectCalls")
    after_fill = county_style(page)

    report.check("桌面：切换开关不重建县级图层、不新增几何",
                 after_shapes == before_shapes,
                 f"要素 {before_shapes['countyFeatures']} → {after_shapes['countyFeatures']}，"
                 f"路径 {before_shapes['paths']} → {after_shapes['paths']}，"
                 f"标签 {before_shapes['tooltips']} → {after_shapes['tooltips']}")
    report.check("桌面：切换开关不触发重新投影", project_calls == 0, f"map.project 调用 {project_calls} 次")

    off_map = {row["unitId"]: row for row in before_fill}
    on_map = {row["unitId"]: row for row in after_fill}
    changed = sum(1 for uid, row in on_map.items() if off_map[uid]["fill"] != row["fill"])
    report.check("桌面：打开开关后县级填色按片重算", changed > 0 and len({r["fill"] for r in after_fill})
                 > len({r["fill"] for r in before_fill}),
                 f"{changed} 个县换色，颜色数 {len({r['fill'] for r in before_fill})} → "
                 f"{len({r['fill'] for r in after_fill})}")

    ambiguous_ok = all(on_map[uid]["fill"] == NEUTRAL for uid in AMBIGUOUS_UNITS if uid in on_map)
    report.check("桌面：多片县保持中性色，不按多数票分给任何一片", ambiguous_ok,
                 f"{len([u for u in AMBIGUOUS_UNITS if u in on_map])} 个多片县全部是 {NEUTRAL}")
    dashed = [row for row in after_fill if row["dash"] == "3 2"]
    report.check("桌面：多片县沿用虚线描边", bool(dashed) and all(row["fill"] == NEUTRAL for row in dashed),
                 f"{len(dashed)} 个县是中性色 + 虚线")
    rest_ok = all(row["fill"] != NEUTRAL for uid, row in on_map.items() if uid not in AMBIGUOUS_UNITS)
    report.check("桌面：单一归属的县不会被误涂成中性色", rest_ok,
                 f"{len(on_map) - len([u for u in AMBIGUOUS_UNITS if u in on_map])} 个单一归属县")

    # 点片条目：选中该片、切到县级尺度、图层的选中态清空。
    page.locator('.dialect-area[data-node="a:mandarin:西南官话"] .layer-node-caret').first.click()
    page.wait_for_timeout(200)
    page.locator('.branch-item[data-branch-id="b:mandarin:西南官话:云南片"] .branch-name').first.click()
    page.wait_for_timeout(900)
    picked = page.evaluate("() => window.atlasMap.dialect.state")
    picked_tree = branch_state(page)
    report.check("桌面：点片条目选中该片并切到县级尺度",
                 picked["selectedNodeId"] == "b:mandarin:西南官话:云南片" and picked["scale"] == "county",
                 f"选中 {picked['selectedNodeId']}，尺度 {picked['scale']}")
    report.check("桌面：点片条目后图例高亮落在该片上，图层选中态清空",
                 picked_tree["selected"] == ["b:mandarin:西南官话:云南片"]
                 and picked_tree["featureSelected"] == [],
                 f"片高亮 {picked_tree['selected']}，图层高亮 {picked_tree['featureSelected']}")

    # 关掉开关：回到按大区取色。
    page.evaluate("() => window.atlasMap.dialect.setBranchColoring(false)")
    page.wait_for_timeout(400)
    off_again = county_style(page)
    report.check("桌面：关闭开关后回到按大区取色",
                 {r["unitId"]: r["fill"] for r in off_again} == {r["unitId"]: r["fill"] for r in before_fill},
                 f"颜色数 {len({r['fill'] for r in off_again})}")

    # 片级颜色只在县级尺度生效：回到全国尺度，县级图层整个摘下，地图上没有任何片色。
    page.evaluate("() => window.atlasMap.dialect.setBranchColoring(true)")
    page.evaluate("() => window.atlasMap.map.setZoom(4, { animate: false })")
    page.wait_for_timeout(500)
    national = page.evaluate("""() => {
        const state = window.atlasMap.dialect.state;
        return {
            scale: state.scale,
            local: state.local,
            attached: window.atlasMap.map.hasLayer(window.__countyGeo || null),
            paths: document.querySelectorAll('#atlasMap path').length
        };
    }""")
    report.check("桌面：全国尺度下片级颜色不生效（县级图层整体摘下）",
                 national["scale"] == "range" and not national["local"] and not national["attached"],
                 f"尺度 {national['scale']}，县级图层挂在地图上 {national['attached']}，路径 {national['paths']}")

    report.check("桌面：方言片验收全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()

    # 390px：开关与片条目完整落在视口内，可以点按。
    context = browser.new_context(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True)
    page, log = open_ready(context, base, state, marks)
    page.evaluate("() => window.atlasMap.map.setZoom(8, { animate: false })")
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus === 'ready'", timeout=30000)
    page.wait_for_timeout(600)
    page.tap("#legendBranchColor")
    page.wait_for_timeout(300)
    page.locator('.dialect-area[data-node="a:jin:晋语"] .layer-node-caret').first.tap()
    page.wait_for_timeout(200)
    box = page.evaluate("""() => {
        const rows = [...document.querySelectorAll('#legend .branch-item .branch-name')];
        const rects = rows.map(node => node.getBoundingClientRect()).filter(r => r.width > 0);
        return {
            count: rects.length,
            left: Math.min(...rects.map(r => r.left)),
            right: Math.max(...rects.map(r => r.right)),
            viewport: innerWidth,
            coloring: window.atlasMap.dialect.state.branchColoring
        };
    }""")
    report.check("手机：开关可点按，片条目完整落在视口内",
                 box["coloring"] and box["count"] > 0
                 and box["left"] >= -0.5 and box["right"] <= box["viewport"] + 0.5,
                 f"{box['count']} 个片，最右 {box['right']:.0f}/{box['viewport']}")
    report.check("手机：方言片验收全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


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
    # 默认地图显示综合重建，历史年代下要素树与全选、反选整块让位；
    # 这一套核的是文献原图的图例，先切过去（不换年代）。
    keep_source_mode(page)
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
    # 「文献词例调查点」是历史年代新加的独立图层，按设计挂在调查点列表里、不进多级菜单。
    page.locator(".timeline button").nth(PERIOD_INDEX["qing"]).click()
    page.wait_for_timeout(300)
    era_before = panel_state(page)
    era_tools = tools_state(page)
    era_lists = {row["list"] for row in selectable(era_before)}
    lexicon_rows = [row for row in selectable(era_before) if row["id"] == "history-lexicon-points"]
    report.check(
        "桌面：切换到清后历史要素都在多级菜单里，文献词例调查点单独一层",
        era_lists == {"legendTree", "legendPoints"}
        and len(lexicon_rows) == 1 and lexicon_rows[0]["list"] == "legendPoints",
        "、".join(sorted(era_lists)) + f"；词例层 {len(lexicon_rows)} 条",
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
    """展开带折叠箭头的节点（第一级、年代一级与副标题一级）；已经展开的不再点，免得又收起来。"""
    caret = page.locator(
        f'#legendTree .layer-group[data-group="{key}"] .layer-node-caret'
    ).first
    if caret.count() and caret.get_attribute("aria-expanded") == "false":
        caret.click()
        page.wait_for_timeout(120)


def check_subtitles_collapsed(report, page, tag):
    """副标题（方言区 / 城址 / 接触带 / 迁徙方向 / 待考）默认收起，点箭头才展开。"""
    detail = page.evaluate(
        """() => {
            const read = row => {
                const body = row.nextElementSibling;
                const caret = row.querySelector('.layer-node-caret');
                return {
                    key: row.dataset.group || '',
                    body: Boolean(body && body.classList.contains('layer-node-body')),
                    hidden: Boolean(body && body.hidden),
                    caret: Boolean(caret),
                    expanded: caret ? caret.getAttribute('aria-expanded') : null
                };
            };
            return {
                subtitles: [...document.querySelectorAll('#legendTree .layer-group[data-level="2"]')]
                    .filter(row => (row.dataset.group || '').startsWith('current:')).map(read),
                current: [...document.querySelectorAll('#legendTree .layer-group[data-group="current"]')].map(read)
            };
        }"""
    )
    subs = detail["subtitles"]
    ok = bool(subs) and all(
        item["body"] and item["hidden"] and item["caret"] and item["expanded"] == "false" for item in subs
    )
    report.check(f"{tag}：副标题默认收起且带折叠箭头", ok,
                 "、".join(f"{item['key']}={'收起' if item['hidden'] else '展开'}" for item in subs) or "没有副标题")
    # 「本年代」这一层保持默认展开。
    current = detail["current"]
    ok_current = bool(current) and all(item["hidden"] is False and item["expanded"] == "true" for item in current)
    report.check(f"{tag}：「本年代」这一层默认展开", ok_current,
                 "、".join(f"{item['key']}={'收起' if item['hidden'] else '展开'}" for item in current) or "没有本年代节点")
    return subs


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
    check_subtitles_collapsed(report, page, "桌面")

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
    # 副标题默认收起，条目要先展开才勾得到。
    expand_node(page, "current:region")
    page.locator('#legendTree .layer-group[data-group="current:region"] + .layer-node-body .layer-list '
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
    expand_node(page, "current:contact")
    page.locator('#legendTree .layer-group[data-group="current:contact"] + .layer-node-body .layer-list '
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
                test_branch_tree(browser, base, state, marks, report)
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
