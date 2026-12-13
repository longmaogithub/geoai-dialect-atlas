"""离散时间轴验收：11 期按钮、累积显示、图例分组、深链接与 period API。

底图使用本机 JS API 测试替身，不访问在线服务；截图另存到仓库外的
C:/WINDOWSTEMP/geoai-work/output-time/period-shots/。

期望值全部从 data/historical-periods.js 推导：
  own      = 出现年落在本期的记录
  visible  = 截至本期期末仍显示的记录（累积）
近现代期不画历史要素，画面上只有调查点、方言区和县级行政区分布。
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

from verify_map import load_marks, open_page, start_server, wait_corpus, wait_points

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
# setEra(index) 选中该大时期的最后一期：汉代→东汉、魏晋南北朝→南北朝、宋代→南宋、
# 明清→清、近现代→近现代。gap 期只是「取上一期的 eraName」，不参与。
LAST_PERIOD_OF_ERA = [
    [period["id"] for period in PERIOD_LIST if period["eraName"] == name and not period["gap"]][-1]
    for name in ERA_NAMES
]
INHERITED_LABEL = expected.copy_text("map.inheritedGroupLabel", "此前各期延续")

assert len(PERIOD_LIST) == 11, len(PERIOD_LIST)


def is_modern(period):
    return period["name"] == MODERN_ERA


def expected_visible(period):
    """地图上该期应当显示的历史要素：近现代期不画历史要素。"""
    if is_modern(period):
        return set()
    return set(period["visible"]) & DRAWN


def expected_summary(period):
    """summary 为空时退回所属大时期的 summary。"""
    return period.get("summary") or ERA_BY_NAME[period["eraName"]]["summary"]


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
    title: document.getElementById('eraTitle').textContent.trim(),
    years: document.getElementById('eraYears').textContent.trim(),
    summary: document.getElementById('eraSummary').textContent.trim(),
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
    const list = document.getElementById('legendInherited');
    const title = document.getElementById('inheritedGroupTitle');
    return {
        regions: rows('#legend .layer-item'),
        points: rows('#legendPoints .layer-item'),
        inherited: rows('#legendInherited .layer-item'),
        inheritedHidden: list ? Boolean(list.hidden) : true,
        titleHidden: title ? Boolean(title.hidden) : true,
        titleText: title ? title.textContent.trim() : '',
        titleCopy: title ? (title.dataset.copy || '') : ''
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
    return page, log


def wait_ready(page):
    wait_points(page)
    page.wait_for_function("() => window.atlasMap && window.atlasMap.periodId", timeout=15000)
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
    # 按钮文字里同时写期名和年代。窄屏下年代那一行被 CSS 收起，所以读 DOM 文本而不是渲染文本。
    for index, period in enumerate(PERIOD_LIST):
        text = buttons.nth(index).text_content()
        assert period["name"] in text and period["years"] in text, (period["id"], text)
    # 空档期（隋唐五代、元）照旧占位，并标明暂无资料。
    for index, period in enumerate(PERIOD_LIST):
        text = buttons.nth(index).text_content()
        assert ("暂无资料" in text) == bool(period["gap"]), (period["id"], text)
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
    """点一期，核对标题、年代、摘要、地图要素集合和图例三张列表。"""
    page.locator("#timeline button").nth(index).click()
    frame(page)
    state = era_state(page)
    assert state["title"] == period["name"], (period["id"], state["title"])
    assert state["years"] == period["years"], (period["id"], state["years"])
    assert state["summary"] == expected_summary(period), (period["id"], state["summary"][:40])
    assert state["active"] == period["id"] == state["periodId"], (period["id"], state)
    assert state["pressed"] == [period["id"]], state["pressed"]
    assert state["period"] == period["name"], (period["id"], state["period"])
    # era 仍是五个大时期名，gap 期取上一期的 eraName。
    assert state["era"] == period["eraName"], (period["id"], state["era"])

    shown = visible_ids(page)
    assert shown == expected_visible(period), (
        period["id"], sorted(shown ^ expected_visible(period))[:8]
    )
    # 不显示的要素只是 display:none，不从 DOM 里摘掉。
    if previous is not None:
        gone = previous - shown
        assert gone <= dom_ids(page), (period["id"], sorted(gone - dom_ids(page))[:8])
    assert expected_visible(period) <= dom_ids(page), period["id"]

    legend = legend_state(page)
    assert legend["titleCopy"] == "map.inheritedGroupLabel", legend["titleCopy"]
    if is_modern(period):
        # 近现代期不显示延续分组。
        assert legend["inherited"] == [], legend["inherited"]
        assert legend["inheritedHidden"] or legend["titleHidden"], legend
        return shown

    own = set(period["own"])
    inherited = set(period["visible"]) - own
    own_regions = {f"history:{rid}" for rid in own if RECORDS[rid]["kind"] == "region"}
    own_points = {f"history:{rid}" for rid in own if RECORDS[rid]["kind"] != "region"}
    assert {row["id"] for row in legend["regions"]} == own_regions, (
        period["id"], sorted({row["id"] for row in legend["regions"]} ^ own_regions)[:8]
    )
    assert {row["id"] for row in legend["points"]} == own_points, (
        period["id"], sorted({row["id"] for row in legend["points"]} ^ own_points)[:8]
    )
    assert len(legend["inherited"]) == len(inherited), (period["id"], len(legend["inherited"]), len(inherited))
    assert {row["id"] for row in legend["inherited"]} == {f"history:{rid}" for rid in inherited}
    assert {row["history"] for row in legend["inherited"]} == inherited
    for row in legend["regions"] + legend["points"] + legend["inherited"]:
        assert row["id"] == f"history:{row['history']}", row
    # 延续分组：区域排前面，其余按类型排。
    kinds = [kind_of(row) for row in legend["inherited"]]
    first_other = next((i for i, kind in enumerate(kinds) if kind != "region"), len(kinds))
    assert all(kind == "region" for kind in kinds[:first_other]), (period["id"], kinds[:12])
    if legend["inherited"]:
        assert not legend["inheritedHidden"] and not legend["titleHidden"], period["id"]
        assert legend["titleText"] == INHERITED_LABEL, legend["titleText"]
    return shown


def check_legend_focus(page, period):
    """点图例条目能定位到地图并弹出气泡；取消勾选后该要素从图上消失。"""
    target = next(rid for rid in period["visible"]
                  if rid in DRAWN and RECORDS[rid]["kind"] in {"region", "site"})
    button = page.locator(f'button.layer-name[data-history="{target}"]')
    assert button.count() == 1, (target, button.count())
    button.click()
    card = page.locator(f'.history-card[data-history="{target}"]')
    card.wait_for(timeout=5000)
    assert card.count() == 1
    page.evaluate("() => window.atlasMap.map.closePopup()")
    page.wait_for_selector(".leaflet-popup .history-card", state="detached")

    # 延续分组里的条目同样能定位。
    if period["visible"] and len(period["visible"]) > len(period["own"]):
        inherited = [rid for rid in period["visible"] if rid not in set(period["own"]) and rid in DRAWN]
        if inherited:
            rid = inherited[0]
            page.locator(f'#legendInherited button.layer-name[data-history="{rid}"]').click()
            page.locator(f'.history-card[data-history="{rid}"]').wait_for(timeout=5000)
            page.evaluate("() => window.atlasMap.map.closePopup()")
            page.wait_for_selector(".leaflet-popup .history-card", state="detached")
            # 取消勾选 → 该要素从图上消失；再勾回来。
            box = page.locator(f'#legendInherited .layer-item[data-layer-id="history:{rid}"] .layer-check')
            assert box.count() == 1
            box.uncheck()
            frame(page)
            assert rid not in visible_ids(page), rid
            box.check()
            frame(page)
            assert rid in visible_ids(page), rid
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
    frame(page)

    # 1. 时间轴结构：11 个按钮、无滑块。
    check_structure(page, width)

    # 2. 逐期核对标题、摘要、累积要素集合和图例分组。
    previous = None
    shown_by_period = {}
    for index, period in enumerate(PERIOD_LIST):
        shown = check_period(page, index, period, previous)
        shown_by_period[period["id"]] = shown
        previous = shown

    # 3. gap 期画面与上一期相同：重新点回该期再比。
    for index, period in enumerate(PERIOD_LIST):
        if not period["gap"]:
            continue
        earlier = PERIOD_LIST[index - 1]
        page.locator("#timeline button").nth(index).click()
        frame(page)
        assert visible_ids(page) == shown_by_period[period["id"]] == shown_by_period[earlier["id"]], period["id"]
        assert set(period["visible"]) == set(earlier["visible"]), period["id"]
        assert period["own"] == [], period["id"]
        assert legend_state(page)["inherited"] != [], period["id"]

    # 4. 点图例条目能定位（气泡出现）。
    for period_id in ("xihan", "nanbeichao", "qing"):
        index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == period_id)
        page.locator("#timeline button").nth(index).click()
        frame(page)
        check_legend_focus(page, PERIOD_BY_ID[period_id])

    # 5. 深链接写出 period=<id>。
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "nanbeichao")
    page.locator("#timeline button").nth(index).click()
    page.wait_for_timeout(320)
    hash_text = page.evaluate("() => decodeURIComponent(location.hash)")
    assert "period=nanbeichao" in hash_text, hash_text

    # 6. period API：periods 数组、period / periodId getter、setPeriod(idOrIndex)。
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

    # 7. setEra(index) 选中该大时期的最后一期，era 仍是五个大时期名。
    for index, name in enumerate(ERA_NAMES):
        page.evaluate("(i) => window.atlasMap.setEra(i)", index)
        frame(page)
        state_now = era_state(page)
        assert state_now["era"] == name, (index, state_now["era"])
        assert state_now["periodId"] == LAST_PERIOD_OF_ERA[index], (name, state_now["periodId"])

    # 8. 事件：atlas-period（按期）与 atlas-era（按大时期）。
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

    # 9. focusHistory：切到该记录所属期并定位。
    rid = next(r for r, record in RECORDS.items()
               if record.get("coordinates") and record["kind"] in {"region", "site"}
               and PERIODS["records"][r]["periodId"] != "modern")
    assert page.evaluate("(id) => window.atlasMap.focusHistory(id)", rid) is True
    page.wait_for_timeout(200)
    assert era_state(page)["periodId"] == PERIODS["records"][rid]["periodId"], rid
    assert page.locator(f'.history-card[data-history="{rid}"]').count() == 1, rid
    assert page.evaluate("() => window.atlasMap.focusHistory('不存在')") is False

    # 10. 检索视图下点时期：#eraFilter 设成所属大时期名并派发 change。
    page.fill("#wordSearch", "太阳")
    page.locator("#showDistribution").click()
    index = next(i for i, period in enumerate(PERIOD_LIST) if period["id"] == "ming")
    page.locator("#timeline button").nth(index).click()
    page.wait_for_timeout(300)
    assert page.locator("#eraFilter").input_value() == "明清", page.locator("#eraFilter").input_value()
    page.locator("#exitResults").click()
    page.wait_for_timeout(300)

    # 11. 深链接还原：period=<id>、period=<期名>、era=<大时期名>、sel=history:<id>。
    for params, expected_id in (
        ("period=nanbeichao", "nanbeichao"),
        ("period=南北朝", "nanbeichao"),
        ("period=qing", "qing"),
        ("era=宋代", LAST_PERIOD_OF_ERA[ERA_NAMES.index("宋代")]),
        ("era=近现代", LAST_PERIOD_OF_ERA[-1]),
    ):
        deep, deep_log = open_with_hash(context, base, state, marks, params)
        wait_ready(deep)
        got = era_state(deep)
        assert got["periodId"] == expected_id, (params, got["periodId"])
        assert got["title"] == PERIOD_BY_ID[expected_id]["name"], (params, got["title"])
        assert visible_ids(deep) == expected_visible(PERIOD_BY_ID[expected_id]), params
        assert not deep_log["pageerrors"] and not deep_log["errors"], deep_log
        deep.close()

    rid = next(r for r, record in RECORDS.items()
               if record.get("coordinates") and PERIODS["records"][r]["periodId"] == "qing")
    deep, deep_log = open_with_hash(context, base, state, marks, f"era=明清&sel=history:{rid}")
    wait_ready(deep)
    assert era_state(deep)["periodId"] == "qing"
    assert deep.locator(f'.history-card[data-history="{rid}"]').count() == 1, rid
    assert not deep_log["pageerrors"] and not deep_log["errors"], deep_log
    deep.close()

    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 11 期按钮、累积要素、图例分组、gap 期、period API、事件与深链接")


def shots(browser, base):
    """把 11 期的画面存到仓库外，人工看累积效果。"""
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
