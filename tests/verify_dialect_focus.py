"""县级边界自动加载、图例聚焦与退出检索的验收。底图使用本机 JS API 测试替身，不保存截图。"""
from playwright.sync_api import sync_playwright

import expected
from verify_map import (
    PAYLOAD, REPO, SURVEY_POINTS, load_marks, map_state, open_page, point_accounting, start_server,
    wait_corpus, wait_points,
)

INDEX = expected.Index(PAYLOAD)
ATLAS = expected.dialect_atlas()
COUNTY_URL = "**/county-geometry.json"
COUNTY_BODY = (REPO / "data" / "county-geometry.json").read_bytes()
# 与 map.js 的 DIALECT_LOCAL_ZOOM 一致：进入这一级就该主动去取县级边界。
LOCAL_ZOOM = 7


def dialect_state(page):
    return page.evaluate("() => window.atlasMap.dialect.state")


def is_local(page):
    """地图外壳是否已切到县级尺度（此时 CSS 会把示意范围收起来）。"""
    return page.evaluate("() => document.getElementById('mapShell').classList.contains('dialect-local')")


def range_shapes(page):
    """示意方言范围里当前真正画出来的面：.dialect-local 下会被 CSS 收起。"""
    return page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap .region-shape.dialect-range')]
              .filter(node => getComputedStyle(node).display !== 'none').length"""
    )


def county_pane_shown(page):
    return page.evaluate(
        """() => {
            const pane = window.atlasMap.map.getPane('countiesPane');
            return Boolean(pane) && pane.style.display !== 'none';
        }"""
    )


def view_box(page):
    return page.evaluate(
        """() => {
            const bounds = window.atlasMap.map.getBounds();
            return {south: bounds.getSouth(), west: bounds.getWest(),
                    north: bounds.getNorth(), east: bounds.getEast()};
        }"""
    )


def box_area(box):
    return (box["north"] - box["south"]) * (box["east"] - box["west"])


def contains(outer, inner):
    return (outer["south"] <= inner["south"] and outer["north"] >= inner["north"]
            and outer["west"] <= inner["west"] and outer["east"] >= inner["east"])


def range_bounds(group_id):
    """某个方言分区示意范围的外接框，拟合之后应当整个落在视野里。"""
    feature = next(item for item in ATLAS["ranges"]["features"] if item["properties"]["id"] == group_id)
    points = []

    def walk(node):
        if isinstance(node[0], (int, float)):
            points.append(node)
        else:
            for child in node:
                walk(child)

    walk(feature["geometry"]["coordinates"])
    return {
        "south": min(point[1] for point in points), "west": min(point[0] for point in points),
        "north": max(point[1] for point in points), "east": max(point[0] for point in points),
    }


def zoom_to(page, zoom):
    page.evaluate(
        "z => { const map = window.atlasMap.map; map.setView(map.getCenter(), z, { animate: false }); }", zoom
    )


def new_page(browser, base):
    context = browser.new_context(viewport={"width": 1440, "height": 810})
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(20000)
    wait_points(page)
    wait_corpus(page)
    return context, page, log


def check_county_autoload(browser, base):
    """放大到县级尺度、不点图例，也要主动取县级边界；取回来之前不能把示意范围收起来。"""
    context, page, log = new_page(browser, base)
    requested, held = [], []

    def hold(route):
        requested.append(route.request.url)
        held.append(route)

    page.route(COUNTY_URL, hold)
    home = map_state(page)
    assert home["zoom"] < LOCAL_ZOOM, home
    assert dialect_state(page)["countyStatus"] == "idle"
    assert range_shapes(page) > 0
    assert not requested, "全国视图下不该请求县级边界"

    zoom_to(page, LOCAL_ZOOM)
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus === 'loading'")
    assert page.locator("#countyLoading").is_visible()
    assert page.locator("#legendCounty").get_attribute("aria-busy") == "true"
    assert requested and requested[0].endswith("data/county-geometry.json"), requested
    # 边界画出来之前示意范围必须留着，否则地图上一块方言边界都没有。
    assert not is_local(page), "县级边界还没画出来就收起了示意范围"
    assert range_shapes(page) > 0, "加载期间地图上一块方言边界都没有"
    assert not county_pane_shown(page)

    held[0].fulfill(status=200, content_type="application/json", body=COUNTY_BODY)
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus === 'ready'", timeout=30000)
    state = dialect_state(page)
    assert page.locator("#countyLoading").is_hidden()
    assert page.locator("#legendCounty").get_attribute("aria-busy") == "false"
    assert state["countyFeatures"] > 0, state
    assert is_local(page), "县级边界画出来后没有切到县级尺度"
    assert range_shapes(page) == 0, "切到县级尺度后示意范围应当收起"
    assert county_pane_shown(page)
    assert page.locator("#countyNote").is_hidden(), "载入成功时不该显示失败说明"
    assert not log["pageerrors"], log
    context.close()
    print("PASS 县级尺度自动加载：加载期间保留示意范围，完成后切到县级边界")


def check_county_failure(browser, base):
    """县级边界请求失败：示意范围照旧显示，图层面板给出说明，页面不能抛异常。"""
    context, page, log = new_page(browser, base)
    note = page.locator("#countyNote")
    assert note.is_hidden(), "没有失败时 #countyNote 不应显示"
    page.route(COUNTY_URL, lambda route: route.abort())

    zoom_to(page, LOCAL_ZOOM)
    page.wait_for_function("() => window.atlasMap.dialect.state.countyStatus === 'error'")
    state = dialect_state(page)
    assert state["countyError"], state
    assert page.locator("#countyLoading").is_hidden()
    assert not is_local(page), "县级边界载入失败却仍把示意范围收了起来"
    assert range_shapes(page) > 0, "载入失败后示意范围应当继续显示"
    assert not county_pane_shown(page)
    assert note.is_visible(), "县级边界载入失败后图层面板没有显示 #countyNote"
    text = note.inner_text().strip()
    assert text, "#countyNote 文案为空"
    assert text == expected.copy_text("map.countyLoadFailed"), text
    assert not log["pageerrors"], log
    context.close()
    print("PASS 县级边界请求失败：保留示意范围、面板给出说明、没有未捕获异常")


def check_legend_focus(browser, base):
    """点图例里的方言分区要真的把视野收到这个分区上。"""
    context, page, log = new_page(browser, base)
    home = map_state(page)
    home_area = box_area(view_box(page))

    def focus(group_id):
        page.locator(f'#legend .layer-item[data-layer-id="dialect:{group_id}"] .layer-name').click()
        page.wait_for_timeout(400)
        return map_state(page), view_box(page)

    # 闽语：拟合后必须明显放大，视野远小于全国。
    state, box = focus("min")
    assert state["zoom"] > home["zoom"], (state, home)
    assert box_area(box) < home_area * 0.25, (box_area(box), home_area)
    assert contains(box, range_bounds("min")), (box, range_bounds("min"))

    # 八区分别拟合源表中各自的县市范围。
    state, box = focus("mandarin:江淮官话")
    bounds = next(item["bounds"] for item in ATLAS["nodes"] if item["id"] == "a:mandarin:江淮官话")
    assert state["zoom"] > home["zoom"], (state, home)
    assert box_area(box) < home_area, (box_area(box), home_area)
    assert contains(box, dict(zip(("west", "south", "east", "north"), bounds))), (box, bounds)
    assert dialect_state(page)["selectedNodeId"] == "a:mandarin:江淮官话"
    assert page.locator("#legend .county-only").count() == 6
    for key in ("danzhou", "xianghua"):
        focus(key)
        page.wait_for_function("window.atlasMap.dialect.state.countyStatus === 'ready'", timeout=30000)
        assert is_local(page) and dialect_state(page)["selectedNodeId"] == "g:" + key
        page.locator(f'[data-layer-id="dialect:{key}"] .layer-check').uncheck()
        assert not dialect_state(page)["selectedNodeId"]
    page.click('#timeline [data-period="qing"]')
    page.wait_for_selector("#reconLegend .recon-region")
    assert "武林乡音" not in page.locator("#reconLegend").text_content()
    assert "吴语" in page.locator("#reconLegend .recon-region .layer-name").all_text_contents()
    wu = page.locator('#reconLegend [data-layer-id="recon:area:wu"]')
    wu.locator(".layer-check").uncheck()
    assert not wu.locator(".layer-check").is_checked()
    wu.locator(".layer-name").click()
    assert wu.locator(".layer-check").is_checked()
    assert "吴音" in page.locator(".recon-popup .recon-original").inner_text()
    page.click(".mode-switch")
    assert page.locator("#reconLegend").is_hidden()
    assert page.locator("#legendTree").is_visible()
    assert "武林乡音" in page.locator("#legendTree").text_content()
    page.click(".mode-switch")
    page.click('#timeline [data-period="ming"]')
    page.locator('[data-layer-id="recon:area:plain"] .layer-name').click()
    detail = page.locator(".recon-popup").inner_text()
    assert "中原方言" in detail and "中州音" in detail and "今多属中原官话" in detail, detail

    assert not log["pageerrors"], log
    context.close()
    print("PASS 图例聚焦：闽语明显放大到分区范围，官话也没有停在原来的全国视野")


def check_exit_search(browser, base):
    """检索视图下 #exitSearch 可见，点它或按 Esc 都能回到检索前的地图。"""
    context, page, log = new_page(browser, base)
    initial = map_state(page)
    exit_button = page.locator("#exitSearch")
    points = page.locator("#atlasMap .result-point")
    assert exit_button.is_hidden(), "非检索视图下 #exitSearch 不应可见"

    def enter():
        page.fill("#wordSearch", "太阳")
        assert page.locator("#resultBar").is_visible()
        assert exit_button.is_visible(), "检索视图下 #exitSearch 应当可见"
        assert points.count() > 0

    def left():
        assert page.locator("#resultBar").is_hidden()
        assert points.count() == 0
        assert exit_button.is_hidden()
        assert page.locator("#wordSearch").input_value() == ""
        assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))
        assert point_accounting(page)["total"] == SURVEY_POINTS
        assert map_state(page) == initial

    enter()
    page.click("#exitSearch")
    left()

    enter()
    page.keyboard.press("Escape")
    left()

    assert not log["pageerrors"], log
    context.close()
    print("PASS 退出检索：按钮与 Esc 都能退出，地图回到检索前状态")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            check_county_autoload(browser, base)
            check_county_failure(browser, base)
            check_legend_focus(browser, base)
            check_exit_search(browser, base)
            browser.close()
    finally:
        server.shutdown()
    print("PASS 县级边界自动加载、图例聚焦与退出检索全部通过")
