"""离散时间轴验收：11 个年代按钮、默认只画本年代证据、图例多级菜单、深链接与 period API。

底图使用本机 JS API 测试替身，不访问在线服务；截图另存到仓库外的
C:/WINDOWSTEMP/geoai-work/output-time/period-shots/。

期望值全部从 data/historical-periods.js 推导：
  own      = 出现年落在本年代的记录（默认全部画出来）
  earlier  = 此前各年代的 own 并集（进图例的「以往各年代」，默认全部不画）
本年代没有 own 的年代（元、近现代）地图上不画历史要素；元在地图中央给占位说明，
近现代允许在图例里展开「以往各年代」。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from verify_map import (keep_source_mode, load_marks, open_page, start_server,
                        use_source_mode, wait_corpus, wait_points)

sys.path.insert(0, str(Path(__file__).resolve().parent))
import expected  # noqa: E402

REPO = Path(__file__).resolve().parents[1]
SHOTS = Path(r"C:\WINDOWSTEMP\geoai-work\output-time\period-shots")


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


ATLAS = load_js_json("data/atlas-data.js", "window.ATLAS_DATA = ")
PERIODS = load_js_json("data/historical-periods.js", "window.ATLAS_PERIODS = ")
PERIOD_LIST = PERIODS["periods"]
ERA_LIST = ATLAS["eras"]
ERA_NAMES = [era["name"] for era in ERA_LIST]
ERA_BY_NAME = {era["name"]: era for era in ERA_LIST}
MODERN_ERA = ERA_NAMES[-1]
RECORDS = {record["id"]: record for era in ERA_LIST for record in era.get("records", [])}
DRAWN = {rid for rid, record in RECORDS.items() if record.get("coordinates")}
PERIOD_BY_ID = {period["id"]: period for period in PERIOD_LIST}
# setEra(index) 走显式映射：汉代→东汉、魏晋南北朝→南北朝、宋代→南宋、明清→清、近现代→近现代。
# data/historical-periods.js 里隋唐五代沿用魏晋南北朝的 eraId、元沿用宋代的 eraId，
# 按 eraId 反推会让「魏晋南北朝」落到隋唐五代。
LAST_PERIOD_OF_ERA = [expected.ERA_PERIOD_ID[name] for name in ERA_NAMES]
CURRENT_LABEL = expected.copy_text("map.legendGroups.current", "本年代")
EARLIER_LABEL = expected.copy_text("map.legendGroups.earlier", "以往各年代")
EMPTY_TITLE = expected.copy_text("map.emptyPeriodTitle", "本年代暂无资料")

assert len(PERIOD_LIST) == 11, len(PERIOD_LIST)


def is_modern(period):
    return period["name"] == MODERN_ERA


def expected_visible(period):
    """地图上该年代默认显示的历史要素：只有本年代自己的证据。"""
    return set(period["own"]) & DRAWN


def expected_earlier(period):
    """图例「以往各年代」里的记录：此前各年代的 own 并集（去重、去掉本年代自己的）。"""
    seen = []
    for item in PERIOD_LIST:
        if item["id"] == period["id"]:
            break
        seen.extend(item["own"])
    own = set(period["own"])
    return [rid for rid in seen if rid not in own]


def earlier_period_ids(period):
    """「以往各年代」下面按年代分的节：此前有 own 的年代。"""
    ids = []
    for item in PERIOD_LIST:
        if item["id"] == period["id"]:
            break
        if item["own"]:
            ids.append(item["id"])
    return ids


def frame(page):
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")


def visible_ids(page):
    return set(page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap [data-history]')]
              .filter(node => node.style.display !== 'none')
              .map(node => node.dataset.history)"""
    ))


def dom_ids(page):
    return set(page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap [data-history]')].map(node => node.dataset.history)"""
    ))


ERA_STATE = """() => ({
    active: (document.querySelector('#timeline button.active') || {dataset: {}}).dataset.period || '',
    pressed: [...document.querySelectorAll('#timeline button[aria-pressed="true"]')].map(n => n.dataset.period || ''),
    period: window.atlasMap.period,
    periodId: window.atlasMap.periodId,
    era: window.atlasMap.era
})"""

LEGEND_STATE = """() => {
    const rows = (selector) => [...document.querySelectorAll(selector)].map(node => {
        const name = node.querySelector('.layer-name');
        const box = node.querySelector('.layer-check');
        return {
            id: node.dataset.layerId || '',
            history: name ? (name.dataset.history || '') : '',
            checked: Boolean(box && box.checked),
            disabled: Boolean(box && box.disabled)
        };
    });
    const groups = [...document.querySelectorAll('#legendTree .layer-group')].map(node => {
        const box = node.querySelector('.layer-group-check');
        return {
            key: node.dataset.group || '',
            parent: node.dataset.parent || '',
            level: Number(node.dataset.level || 0),
            name: (node.querySelector('.layer-group-name') || {}).textContent || '',
            count: node.dataset.count || '',
            checked: Boolean(box && box.checked),
            indeterminate: Boolean(box && box.indeterminate),
            disabled: Boolean(box && box.disabled)
        };
    });
    const note = document.getElementById('emptyPeriodNote');
    return {
        own: rows('#legendTree .layer-item:not(.is-earlier)'),
        earlier: rows('#legendTree .layer-item.is-earlier'),
        groups,
        treeHidden: Boolean(document.getElementById('legendTree').hidden),
        emptyNote: Boolean(note && !note.hidden),
        emptyText: note ? note.textContent.trim() : ''
    };
}"""


def era_state(page):
    return page.evaluate(ERA_STATE)


def legend_state(page):
    return page.evaluate(LEGEND_STATE)


def kind_of(row):
    return RECORDS[row["history"]]["kind"] if row["history"] in RECORDS else ""


def open_with_hash(context, base, state, marks, params):
    """带参数冷启动：先按常规方式装好路由，再整页加载带 hash 的地址。"""
    page, log = open_page(context, base, state, marks)
    page.goto("about:blank")
    page.goto(base + "#" + params, wait_until="domcontentloaded")
    # 默认地图显示综合重建；这一套核的是文献原图，深链接指定的年代照旧。
    keep_source_mode(page)
    return page, log


def wait_ready(page, period_id=""):
    """页面就绪：时间轴 11 个按钮已渲染、地图已建好、年代已定。

    就绪判据不能挂在 atlasMap.points 上：历史年代下 points 只含本年代自己的城址，
    东汉、隋唐五代、元这些没有本年代城址的年代永远等不到 length > 0。
    需要现代调查点的用例（exercise、shots）自己再调 wait_points。
    """
    page.wait_for_function(
        """(want) => {
            const api = window.atlasMap;
            if (!api || !api.map || !api.periodId) return false;
            if (document.querySelectorAll('#timeline button').length !== 11) return false;
            return want ? api.periodId === want : true;
        }""",
        arg=period_id,
        timeout=20000,
    )
    page.wait_for_timeout(400)
    frame(page)


def check_structure(page, width):
    """#timeline 只有 11 个带 data-period 的按钮，滑块一类节点全部清掉。"""
    buttons = page.locator("#timeline button")
    assert buttons.count() == 11, buttons.count()
    ids = buttons.evaluate_all("ns => ns.map(n => n.dataset.period || '')")
    assert ids == [period["id"] for period in PERIOD_LIST], ids
    pressed = buttons.evaluate_all("ns => ns.map(n => n.getAttribute('aria-pressed'))")
    assert all(value in ("true", "false") for value in pressed), pressed
    assert pressed.count("true") == 1, pressed
    assert page.locator("#timeline button.active").count() == 1
    # 按钮文字里同时写年代名和年代跨度。窄屏下年代那一行被 CSS 收起，所以读 DOM 文本而不是渲染文本。
    for index, period in enumerate(PERIOD_LIST):
        text = buttons.nth(index).text_content()
        assert period["name"] in text and period["years"] in text, (period["id"], text)
    # 没有资料的年代照旧占位，并标明暂无资料。
    for index, period in enumerate(PERIOD_LIST):
        text = buttons.nth(index).text_content()
        assert ("暂无资料" in text) == bool(period["gap"]), (period["id"], text)
    # 时间轴按钮上不再写「期」。
    assert "期" not in buttons.evaluate_all("ns => ns.map(n => n.textContent).join('')")
    # 滑块及其容器在 DOM 里彻底消失。
    assert page.locator(
        "#timeSlider, #timeReadout, .time-slider, .time-track, .time-ticks, .time-scrub"
    ).count() == 0
    # 11 个按钮都完整落在视口内（窄屏允许换行）。
    boxes = buttons.evaluate_all(
        "ns => ns.map(n => { const r = n.getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom]; })"
    )
    for box in boxes:
        assert box[0] >= -0.5 and box[1] <= width + 0.5, (box, width)
    assert all(box[3] > box[2] for box in boxes), boxes


def check_period(page, index, period, previous):
    """点一个年代，核对标题、年代跨度、摘要、地图要素集合和图例多级菜单。"""
    page.locator("#timeline button").nth(index).click()
    frame(page)
    state = era_state(page)
    # 年代名和年代跨度现在只写在时间轴按钮上：选中的那个按钮要同时带着这两样。
    active_text = page.locator("#timeline button.active").text_content()
    assert period["name"] in active_text and period["years"] in active_text, (period["id"], active_text)
    assert state["active"] == period["id"] == state["periodId"], (period["id"], state)
    assert state["pressed"] == [period["id"]], state["pressed"]
    assert state["period"] == period["name"], (period["id"], state["period"])
    # era 是五个大时期名；没有对应大时期的年代（隋唐五代、元）返回空串。
    assert state["era"] == expected.PERIOD_ERA_NAME[period["id"]], (period["id"], state["era"])

    shown = visible_ids(page)
    want = expected_visible(period)
    assert shown == want, (period["id"], sorted(shown ^ want)[:8])
    # 不显示的要素只是 display:none，不从 DOM 里摘掉。
    if previous is not None:
        gone = previous - shown
        assert gone <= dom_ids(page), (period["id"], sorted(gone - dom_ids(page))[:8])
    assert want <= dom_ids(page), period["id"]

    legend = legend_state(page)
    own = set(period["own"])
    earlier = expected_earlier(period)
    assert {row["id"] for row in legend["own"]} == {f"history:{rid}" for rid in own}, (
        period["id"], sorted({row["id"] for row in legend["own"]} ^ {f"history:{rid}" for rid in own})[:8]
    )
    assert {row["id"] for row in legend["earlier"]} == {f"history:{rid}" for rid in earlier}, (
        period["id"], len(legend["earlier"]), len(earlier)
    )
    for row in legend["own"] + legend["earlier"]:
        assert row["id"] == f"history:{row['history']}", row
    # 默认只画本年代：自己的全勾上，以往各年代一条都不勾。
    assert all(row["checked"] for row in legend["own"]), period["id"]
    assert not any(row["checked"] for row in legend["earlier"]), period["id"]

    # 多级菜单：本年代 → 副标题 → 要素；以往各年代 → 每个年代一节 → 副标题 → 要素。
    by_key = {group["key"]: group for group in legend["groups"]}
    top = [group["key"] for group in legend["groups"] if group["level"] == 1]
    assert top == (["current"] if own else []) + (["earlier"] if earlier else []), (period["id"], top)
    assert all(group["count"] not in ("", "0 条") for group in legend["groups"]), period["id"]
    if own:
        node = by_key["current"]
        assert node["name"] == CURRENT_LABEL, node["name"]
        assert node["checked"] and not node["indeterminate"], (period["id"], node)
        kids = [group for group in legend["groups"] if group["parent"] == "current"]
        assert kids and all(group["level"] == 2 for group in kids), (period["id"], kids)
        assert {group["key"].split(":")[-1] for group in kids} <= {
            "region", "site", "contact", "migration", "unlocated"
        }, (period["id"], [group["key"] for group in kids])
    if earlier:
        node = by_key["earlier"]
        assert node["name"] == EARLIER_LABEL, node["name"]
        assert not node["checked"] and not node["indeterminate"], (period["id"], node)
        period_nodes = [group["key"] for group in legend["groups"] if group["parent"] == "earlier"]
        assert period_nodes == [f"earlier:{pid}" for pid in earlier_period_ids(period)], (
            period["id"], period_nodes
        )
        for pid in earlier_period_ids(period):
            kids = [group for group in legend["groups"] if group["parent"] == f"earlier:{pid}"]
            assert kids and all(group["level"] == 3 for group in kids), (period["id"], pid, kids)

    # 本年代没有自己的资料：地图中央给占位说明，不再沿用上一年的画面。
    empty = not period["own"] and not is_modern(period)
    assert legend["emptyNote"] == empty, (period["id"], legend["emptyNote"])
    if empty:
        assert EMPTY_TITLE in legend["emptyText"], legend["emptyText"]
        assert EARLIER_LABEL in legend["emptyText"], legend["emptyText"]
    return shown


def expand_item(page, record_id):
    """副标题（方言区 / 城址 / 接触带 / 迁徙方向 / 待考）默认收起：先展开包着它的副标题。"""
    opened = page.evaluate(
        """(id) => {
            const name = document.querySelector('#legendTree button.layer-name[data-history="' + id + '"]');
            if (!name) return -1;
            let body = name.closest('.layer-node-body');
            let opened = 0;
            while (body && body.hidden) {
                const row = body.previousElementSibling;
                const caret = row && row.querySelector('.layer-node-caret');
                if (!caret) break;
                caret.click();
                opened += 1;
                body = body.parentElement ? body.parentElement.closest('.layer-node-body') : null;
            }
            return opened;
        }""",
        record_id,
    )
    assert opened >= 1, f"{record_id} 没有被收起的副标题包住"
    return opened


def check_legend_focus(page, period):
    """点图例条目能定位到地图并弹出气泡；「以往各年代」勾上才画，勾掉就收。"""
    target = next(rid for rid in period["own"]
                  if rid in DRAWN and RECORDS[rid]["kind"] in {"region", "site"})
    button = page.locator(f'#legendTree button.layer-name[data-history="{target}"]')
    assert button.count() == 1, (target, button.count())
    expand_item(page, target)
    button.click()
    card = page.locator(f'.history-card[data-history="{target}"]')
    card.wait_for(timeout=5000)
    assert card.count() == 1
    # 气泡里写明这条记录来自哪个年代。
    if card.locator("details.history-details").count():
        assert period["name"] in card.locator(".popup-kind").inner_text()
        card.locator("summary").click()
    assert period["name"] in card.locator(".popup-kind").inner_text(), card.inner_text()[:120]
    page.evaluate("() => window.atlasMap.map.closePopup()")
    page.wait_for_selector(".leaflet-popup .history-card", state="detached")

    earlier = [rid for rid in expected_earlier(period) if rid in DRAWN]
    if not earlier:
        return target
    rid = earlier[0]
    # 展开「以往各年代」并整组勾上：旧证据才上图。
    page.locator('#legendTree .layer-node[data-node="earlier"] > .layer-group .layer-node-caret').click()
    page.locator('#legendTree .layer-group[data-group="earlier"] .layer-group-check').check()
    frame(page)
    assert rid in visible_ids(page), rid
    node = page.locator(f'#atlasMap [data-history="{rid}"]').first
    assert "is-inherited" in (node.get_attribute("class") or ""), node.get_attribute("class")
    # 旧证据默认不写常驻标签。
    assert page.evaluate(
        """(id) => {
            const layer = Object.values(window.atlasMap.map._layers).find(
                item => item.getElement && item.getElement() && item.getElement().dataset.history === id);
            const tip = layer && layer.getTooltip && layer.getTooltip();
            const box = tip && (tip.getElement ? tip.getElement() : tip._container);
            return Boolean(box && box.style.display === 'none');
        }""",
        rid,
    ), rid

    # 单条取消 → 从图上消失；再勾回来。副标题默认收起，条目要先展开才勾得到。
    page.locator(f'#legendTree .layer-node--period:has(.layer-item[data-layer-id="history:{rid}"])'
                 " > .layer-group .layer-node-caret").click()
    expand_item(page, rid)
    box = page.locator(f'#legendTree .layer-item[data-layer-id="history:{rid}"] .layer-check')
    assert box.count() == 1
    box.uncheck()
    frame(page)
    assert rid not in visible_ids(page), rid
    box.check()
    frame(page)
    assert rid in visible_ids(page), rid
    # 整组取消 → 回到默认（本年代以外一条都不画）。
    page.locator('#legendTree .layer-group[data-group="earlier"] .layer-group-check').uncheck()
    frame(page)
    assert not (visible_ids(page) & set(earlier)), sorted(visible_ids(page) & set(earlier))[:6]
    return target


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 810}, is_mobile=mobile, has_touch=mobile)
    state = {"mode": "ok", "requests": []}
    marks = load_marks()
    page, log = open_page(context, base, state, marks)
    page.set_default_timeout(5500)
    wait_points(page)
    wait_corpus(page)
    # 默认地图显示综合重建；这一套核的是文献原图，先切过去。
    use_source_mode(page)
    frame(page)

    # 1. 时间轴结构：11 个按钮、无滑块。
    check_structure(page, width)

    # 2. 逐个年代核对标题、摘要、默认要素集合和多级图例。
    previous = None
    shown_by_period = {}
    for index, period in enumerate(PERIOD_LIST):
        shown = check_period(page, index, period, previous)
        shown_by_period[period["id"]] = shown
        previous = shown

    # 3. 没有资料的年代（元）：不再沿用上一年的画面，地图中央给占位说明。
    for index, period in enumerate(PERIOD_LIST):
        if not period["gap"]:
            continue
        page.locator("#timeline button").nth(index).click()
        frame(page)
        assert period["own"] == [], period["id"]
        assert visible_ids(page) == set(), period["id"]
        assert legend_state(page)["earlier"] != [], period["id"]
        assert legend_state(page)["emptyNote"], period["id"]

    # 4. 点图例条目能定位（气泡出现），「以往各年代」勾上才画。
    for period_id in ("xihan", "nanbeichao", "qing"):
        index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == period_id)
        page.locator("#timeline button").nth(index).click()
        frame(page)
        check_legend_focus(page, PERIOD_BY_ID[period_id])

    # 5. 近现代同样允许展开「以往各年代」（默认关）。
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "modern")
    page.locator("#timeline button").nth(index).click()
    frame(page)
    assert visible_ids(page) == set()
    page.locator('#legendTree .layer-node[data-node="earlier"] > .layer-group .layer-node-caret').click()
    page.locator('#legendTree .layer-group[data-group="earlier"] .layer-group-check').check()
    frame(page)
    assert visible_ids(page) == (set(RECORDS) & DRAWN), len(visible_ids(page))
    page.locator('#legendTree .layer-group[data-group="earlier"] .layer-group-check').uncheck()
    frame(page)
    assert visible_ids(page) == set()

    # 6. 深链接写出 period=<id>。
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "nanbeichao")
    page.locator("#timeline button").nth(index).click()
    page.wait_for_timeout(320)
    hash_text = page.evaluate("() => decodeURIComponent(location.hash)")
    assert "period=nanbeichao" in hash_text, hash_text

    # 7. period API：periods 数组、period / periodId getter、setPeriod(idOrIndex)。
    api = page.evaluate(
        """() => ({
            periods: window.atlasMap.periods,
            period: window.atlasMap.period,
            periodId: window.atlasMap.periodId
        })"""
    )
    assert len(api["periods"]) == 11, len(api["periods"])
    for entry, period in zip(api["periods"], PERIOD_LIST):
        for key in ("id", "name", "years", "yearStart", "yearEnd", "eraId", "eraName", "gap"):
            assert key in entry, (period["id"], key)
            assert entry[key] == period[key], (period["id"], key, entry[key], period[key])
    assert page.evaluate("() => window.atlasMap.setPeriod('qing')") is True
    assert era_state(page)["periodId"] == "qing"
    assert page.evaluate("() => window.atlasMap.setPeriod(0)") is True
    assert era_state(page)["periodId"] == PERIOD_LIST[0]["id"]
    for bad in ("不存在", 99, -1):
        assert page.evaluate("(value) => window.atlasMap.setPeriod(value)", bad) is False, bad
    assert era_state(page)["periodId"] == PERIOD_LIST[0]["id"]

    # 8. setEra(index) 走显式映射：汉代→东汉、魏晋南北朝→南北朝、宋代→南宋、明清→清、近现代→近现代。
    for index, name in enumerate(ERA_NAMES):
        page.evaluate("(i) => window.atlasMap.setEra(i)", index)
        frame(page)
        state_now = era_state(page)
        assert state_now["era"] == name, (index, state_now["era"])
        assert state_now["periodId"] == LAST_PERIOD_OF_ERA[index], (name, state_now["periodId"])

    # 9. 事件：atlas-period（按年代）与 atlas-era（按大时期）。
    page.evaluate(
        """() => {
            window.__periodEvents = [];
            window.__eraEvents = [];
            document.addEventListener('atlas-period', e => window.__periodEvents.push(e.detail));
            document.addEventListener('atlas-era', e => window.__eraEvents.push(e.detail));
        }"""
    )
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "nansong")
    page.locator("#timeline button").nth(index).click()
    frame(page)
    events = page.evaluate("() => ({ period: window.__periodEvents, era: window.__eraEvents })")
    assert events["period"], "没有派发 atlas-period"
    last = events["period"][-1]
    assert last["id"] == "nansong" and last["name"] == "南宋" and last["index"] == index, last
    assert events["era"], "没有派发 atlas-era"
    assert events["era"][-1]["name"] == "宋代", events["era"][-1]
    assert events["era"][-1]["index"] == ERA_NAMES.index("宋代"), events["era"][-1]

    # 10. focusHistory：切到该记录自己的年代并定位。
    rid = next(r for r, record in RECORDS.items()
               if record.get("coordinates") and record["kind"] in {"region", "site"}
               and PERIODS["records"][r]["periodId"] != "modern")
    assert page.evaluate("(id) => window.atlasMap.focusHistory(id)", rid) is True
    page.wait_for_timeout(200)
    assert era_state(page)["periodId"] == PERIODS["records"][rid]["periodId"], rid
    assert page.locator(f'.history-card[data-history="{rid}"]').count() == 1, rid
    assert page.evaluate("() => window.atlasMap.focusHistory('不存在')") is False

    # 11. 检索视图下点年代：#eraFilter 设成所属大时期名；没有大时期的年代退到「全部时代」。
    page.fill("#wordSearch", "太阳")
    page.locator("#showDistribution").click()
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "ming")
    page.locator("#timeline button").nth(index).click()
    page.wait_for_timeout(300)
    assert page.locator("#eraFilter").input_value() == "明清", page.locator("#eraFilter").input_value()
    for period_id in ("suitang", "yuan"):
        index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == period_id)
        page.locator("#timeline button").nth(index).click()
        page.wait_for_timeout(300)
        assert page.locator("#eraFilter").input_value() == "", (
            period_id, page.locator("#eraFilter").input_value()
        )
    page.locator("#exitResults").click()
    page.wait_for_timeout(300)

    # 12. 文案：地图、图例、卡片和时间轴上不再出现「期」的说法。
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "qing")
    page.locator("#timeline button").nth(index).click()
    frame(page)
    texts = page.evaluate(
        """() => ({
            timeline: document.getElementById('timeline').innerText,
            panel: document.getElementById('layerPanelBody').innerText
        })"""
    )
    for key, value in texts.items():
        for bad in ("本期", "此前各期", "上一期", "这一期", "各期"):
            assert bad not in value, (key, bad, value[:80])

    # 13. 深链接还原：period=<id>、period=<年代名>、era=<大时期名>、sel=history:<id>。
    for params, expected_id in (
        ("period=nanbeichao", "nanbeichao"),
        ("period=南北朝", "nanbeichao"),
        ("period=qing", "qing"),
        ("era=汉代", "donghan"),
        ("era=魏晋南北朝", "nanbeichao"),
        ("era=宋代", "nansong"),
        ("era=明清", "qing"),
        ("era=近现代", "modern"),
    ):
        deep, deep_log = open_with_hash(context, base, state, marks, params)
        wait_ready(deep, expected_id)
        got = era_state(deep)
        assert got["periodId"] == expected_id, (params, got["periodId"])
        assert got["active"] == expected_id, (params, got["active"])
        assert visible_ids(deep) == expected_visible(PERIOD_BY_ID[expected_id]), params
        assert not deep_log["pageerrors"] and not deep_log["errors"], deep_log
        deep.close()

    rid = next(r for r, record in RECORDS.items()
               if record.get("coordinates") and PERIODS["records"][r]["periodId"] == "qing")
    deep, deep_log = open_with_hash(context, base, state, marks, f"era=明清&sel=history:{rid}")
    wait_ready(deep, "qing")
    assert era_state(deep)["periodId"] == "qing"
    assert deep.locator(f'.history-card[data-history="{rid}"]').count() == 1, rid
    assert not deep_log["pageerrors"] and not deep_log["errors"], deep_log
    deep.close()

    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 11 个年代按钮、默认只画本年代证据、多级图例、占位说明、period API、事件与深链接")


def shots(browser, base):
    """把 11 个年代的画面存到仓库外，人工看默认只画本年代的效果。"""
    SHOTS.mkdir(parents=True, exist_ok=True)
    context = browser.new_context(viewport={"width": 1440, "height": 810})
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5500)
    wait_points(page)
    wait_corpus(page)
    frame(page)
    for index, period in enumerate(PERIOD_LIST):
        page.locator("#timeline button").nth(index).click()
        page.wait_for_timeout(260)
        page.screenshot(path=str(SHOTS / f"period-{index:02d}-{period['id']}.png"))
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"截图 {len(list(SHOTS.glob('period-*.png')))} 张 → {SHOTS}")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            shots(browser, base)
            browser.close()
    finally:
        server.shutdown()
