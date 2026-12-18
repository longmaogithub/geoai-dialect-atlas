"""分期历史资料验收。模拟嵌入页，核对图形、词表关联与四期原文入口。"""
import json
import re

from playwright.sync_api import sync_playwright
from shapely.geometry import Point, Polygon

import expected
from verify_map import (
    PAYLOAD, REPO, SURVEY_POINTS, load_marks, map_state, open_page, point_accounting, start_server,
    use_source_mode, wait_corpus, wait_points,
)


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


# 离散时间轴的 11 个年代：地图默认只画本年代自己的证据，「以往各年代」默认不画。
PERIODS = load_js_json("data/historical-periods.js", "window.ATLAS_PERIODS = ")
PERIOD_LIST = PERIODS["periods"]
PERIOD_INDEX = {period["id"]: index for index, period in enumerate(PERIOD_LIST)}
RECORD_PERIOD = PERIODS["records"]
MODERN_ERA = "近现代"

# 历史要素 id 的前缀规则（见 docs/adr/0011-…）：id 形如 `<前缀>-<slug>`，前缀要么是五个大时期
# id 之一，要么是本表 11 个年代 id 之一；用年代 id 起头时，该年代的 eraId 必须等于这条记录
# 所在的大时期（抓错放、抓拼写错误）。年代 id 的缩写别名只此一个：南北朝期在记录 id 里写作
# 「nanbei」，而分期表里的 id 是「nanbeichao」。
ERA_IDS = {era["id"] for era in load_js_json("data/atlas-data.js", "window.ATLAS_DATA = ")["eras"]}
PERIOD_ERA = {period["id"]: period["eraId"] for period in PERIOD_LIST}
PERIOD_ID_ALIASES = {"nanbei": "nanbeichao"}
ID_SHAPE = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def check_id(key, era_id):
    """id 唯一、命名合规，且前缀与所在大时期对得上。"""
    assert ID_SHAPE.fullmatch(key), f"id 只能由小写字母、数字与连字符组成：{key}"
    prefix = key.split("-")[0]
    if prefix in ERA_IDS:
        assert prefix == era_id, f"{key} 的大时期前缀 {prefix} 与所在时期 {era_id} 不符"
        return
    period_id = PERIOD_ID_ALIASES.get(prefix, prefix)
    assert period_id in PERIOD_ERA, f"{key} 的前缀 {prefix} 既不是大时期 id，也不是 11 个年代 id"
    assert PERIOD_ERA[period_id] == era_id, (
        f"{key} 的前缀 {prefix} 属于年代 {period_id}（eraId {PERIOD_ERA[period_id]}），"
        f"与所在时期 {era_id} 不符")


def shown_ids(page):
    """地图上此刻真的显示着的历史要素（不显示的只是 display:none）。"""
    return set(page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap [data-history]')]
              .filter(node => node.style.display !== 'none')
              .map(node => node.dataset.history)"""
    ))


def shown_count(page, selector):
    return page.evaluate(
        """(selector) => [...document.querySelectorAll(selector)]
              .filter(node => node.style.display !== 'none').length""",
        selector,
    )


# 城址在低级别下会聚合成大圈：图上真正画着的圆点数不等于城址数，必须把聚合圈里的成员一起算。
SITE_ACCOUNTING = """() => {
    const drawn = node => node.style.display !== 'none' && !node.classList.contains('is-clustered');
    const dots = [...document.querySelectorAll('#atlasMap .evidence-dot[data-history]')].filter(drawn);
    const clusters = [...document.querySelectorAll('#atlasMap .evidence-dot.site-cluster')].filter(drawn);
    return {
        dots: dots.map(node => node.dataset.history),
        clusters: clusters.map(node => Number(node.dataset.clusterSize || 0)),
        clustered: clusters.map(node => (node.dataset.clusterIds || '').split(' ').filter(Boolean)),
        zoom: window.atlasMap.map.getZoom()
    };
}"""


def site_accounting(page):
    return page.evaluate(SITE_ACCOUNTING)


# 副标题（方言区 / 城址 / 接触带 / 迁徙方向 / 待考）默认收起：条目按钮要先展开才点得到。
EXPAND_ITEM = """(id) => {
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
}"""


def click_legend_item(page, key):
    """先展开包着这条记录的副标题，再点条目名称。返回展开了几层。"""
    opened = page.evaluate(EXPAND_ITEM, key)
    assert opened >= 1, f"{key} 没有被收起的副标题包住"
    page.locator(f'#legendTree button.layer-name[data-history="{key}"]').click()
    return opened


def period_button(page, record_id):
    """该记录所属期的时间轴按钮。"""
    return page.locator("#timeline button").nth(PERIOD_INDEX[RECORD_PERIOD[record_id]["periodId"]])


def pick_cases(data):
    """每个大时期挑一条能定位、有原称和来源链接的资料，用来核对气泡内容。

    返回 ``(时期 id, 记录 id, 原称, 来源名, 精度)``：精度随记录带出来，是因为气泡里
    「精度」一行并非每条记录都写（见 map.js 的 isProxyRecord）。
    """
    cases = []
    for era in data["eras"]:
        if not era.get("records"):
            continue
        record = next(item for item in era["records"]
                      if item.get("coordinates") and item.get("kind") in {"region", "site"}
                      and item.get("original") and item.get("sources"))
        cases.append((era["id"], record["id"], record["original"], data["sources"][record["sources"][0]][0],
                      record["precision"]))
    return cases


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 780}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5000)
    wait_points(page)
    wait_corpus(page)
    # 默认地图显示综合重建；这一套核的是文献原图，先切过去。
    use_source_mode(page)
    data = page.evaluate("ATLAS_DATA")
    CASES = pick_cases(data)
    INDEX = expected.Index(PAYLOAD)
    era_weijin = next(era["name"] for era in data["eras"] if era["id"] == "weijin")
    era_song = next(era["name"] for era in data["eras"] if era["id"] == "song")
    ids = set()
    records_by_id = {record["id"]: record for era in data["eras"] for record in era.get("records", [])}
    drawn = {rid for rid, record in records_by_id.items() if record.get("coordinates")}
    page.evaluate("() => { atlasMap.map.setView([32,112], 5.15, {animate:false}); }")
    before = map_state(page)
    # 数据层：四个历史时期的每条记录都要有年代、原称、精度、依据和可核对的来源。
    for group in data["eras"]:
        records = group.get("records") or []
        if not records:
            continue
        assert {"site", "contact", "region", "migration"} <= {r["kind"] for r in records}
        for record in records:
            key = record["id"]
            assert key not in ids, f"记录 id 重复：{key}"
            check_id(key, group["id"])
            ids.add(key)
            assert all(record[k] for k in ("date", "original", "precision", "basis", "sources"))
            assert all(data["sources"][k][1].startswith("https://") for k in record["sources"])
            if record["kind"] == "unlocated":
                assert "coordinates" not in record
            elif record["kind"] == "region":
                polygon = Polygon(record["coordinates"])
                assert polygon.is_valid and polygon.area > 0
            elif record["kind"] in {"contact", "migration"}:
                assert record["direction"] and len(record["coordinates"]) >= 2
    # 地图层：点 11 个年代里的每一个，画面只有该年代自己的证据，切换年代不动视野。
    for period in PERIOD_LIST:
        page.locator("#timeline button").nth(PERIOD_INDEX[period["id"]]).click()
        assert before == map_state(page)
        assert "高德地图" in page.locator(".leaflet-control-attribution").inner_text()
        assert page.locator("#basemapCaption").count() == 0
        if period["name"] == MODERN_ERA:
            assert shown_ids(page) == set(), period["id"]
            continue
        assert not page.locator(".contact-site,.contact-shape,.dialect-range,.point-label,.search-pin").count()
        shown = shown_ids(page)
        expected_ids = {rid for rid in period["own"] if rid in drawn}
        assert shown == expected_ids, (period["id"], sorted(shown ^ expected_ids)[:6])
        kinds = [records_by_id[rid]["kind"] for rid in expected_ids]
        assert shown_count(page, "#atlasMap .migration-line") == shown_count(page, "#atlasMap .migration-arrow") \
            == kinds.count("migration")
        assert shown_count(page, "#atlasMap .history-belt") == kinds.count("contact")
        # 城址在低级别下聚合成大圈：单个圆点加聚合圈里的成员，必须正好是本年代的城址。
        sites = site_accounting(page)
        drawn_sites = set(sites["dots"]) | {rid for group in sites["clustered"] for rid in group}
        assert drawn_sites == {rid for rid in expected_ids if records_by_id[rid]["kind"] == "site"}, (
            period["id"], sorted(drawn_sites ^ {rid for rid in expected_ids if records_by_id[rid]["kind"] == "site"})
        )
        assert sum(sites["clusters"]) == kinds.count("site") - len(sites["dots"]), (
            period["id"], sites["dots"], sites["clusters"]
        )
        # 阈值以下才聚合；放大到阈值以上必须全部展开成单个圆点。
        # 城址太少又彼此离得远的年代（魏晋只有 4 个）本来就不成团，不强求有聚合圈。
        if sites["zoom"] < 6:
            assert len(sites["clusters"]) > 0 or kinds.count("site") < 10, (period["id"], sites)
        else:
            assert not sites["clusters"], (period["id"], sites["clusters"])
    # 放大到阈值（6 级）以上：西汉的聚合圈全部散开成单个圆点。
    page.locator("#timeline button").nth(PERIOD_INDEX["xihan"]).click()
    page.evaluate("() => { atlasMap.map.setZoom(7, {animate: false}); }")
    page.wait_for_timeout(120)
    expanded = site_accounting(page)
    own_sites = sorted(rid for rid in PERIOD_LIST[PERIOD_INDEX["xihan"]]["own"]
                       if rid in drawn and records_by_id[rid]["kind"] == "site")
    assert not expanded["clusters"] and sorted(expanded["dots"]) == own_sites, expanded
    # 在汉代区域内部点击，不触发其他时期和词表的定位点。
    # 同一处可能叠着几条汉代图形，弹出的是压在最上面的一条；这里按数据核对它确实盖住点击点。
    click_lat, click_lng = 34, 114
    page.evaluate(f"() => {{ atlasMap.setPeriod('xihan'); atlasMap.map.setView([{click_lat},{click_lng}],7,{{animate:false}}); }}")
    page.locator("#atlasMap").click()
    opened = page.locator(".history-card")
    assert opened.count() == 1, opened.evaluate_all("ns => ns.map(n => n.dataset.history)")
    hit = next(record for record in data["eras"][0]["records"]
               if record["id"] == opened.first.get_attribute("data-history"))
    assert hit["kind"] in {"region", "contact"}, hit["id"]
    assert Polygon([(lng, lat) for lat, lng in hit["coordinates"]]).contains(Point(click_lng, click_lat)), hit["id"]
    if opened.locator("details.history-details").count():
        opened.locator("summary").click()
    assert data["sources"][hit["sources"][0]][0] in opened.first.inner_text()
    assert not page.locator(".search-pin").count()
    for _, key, original, source, precision in CASES:
        period_button(page, key).click()
        click_legend_item(page, key)
        card = page.locator(f'.history-card[data-history="{key}"]')
        card.wait_for()
        if card.locator("details.history-details").count():
            card.locator("summary").click()
        # 弹窗只写原称、精度与来源：政区代理示意的记录不写「精度」行，
        # 范围怎么取、释地依据、命名依据一类说明一律不上屏。
        text = card.inner_text()
        terms = [original, source, "原称"] + ([] if precision == "政区代理示意" else ["精度"])
        assert all(term in text for term in terms)
        assert "释地" not in text and "命名依据" not in text and "现代地名" not in text
        assert card.locator('a[href^="https://"]').count() > 0
        page.wait_for_timeout(320)
        rect = page.locator(".leaflet-popup").bounding_box()
        assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width, rect
    # han-pass 是西汉的新增条目，位置待考，点了只进名录、不弹气泡。
    page.evaluate("atlasMap.setPeriod('xihan')")
    page.wait_for_selector(".history-card", state="detached")
    before = map_state(page)
    click_legend_item(page, "han-pass")
    assert "自關東西" in page.locator("#historyList").inner_text()
    assert before == map_state(page) and not page.locator(".leaflet-popup").count()
    # 逐条核对时代、地名、精度和图层。词例可以挂在区域、待考名录、城址或接触带上：
    # 城址和接触带是原文给出的更细位置，比概略区域精度更高；词例不落到迁徙线上。
    payload = json.loads((REPO / "data/lexicon-records.json").read_text("utf8"))
    regions = {r["id"]: (era["name"], r) for era in data["eras"] for r in era.get("records", [])}
    places = {p["id"]: p for p in payload["places"]}
    for word in (r for r in payload["records"] if r["type"] == "historical"):
        era, region = regions[word["historyId"]]
        place = places[word["place"]]
        assert region["kind"] in ("region", "unlocated", "site", "contact"), (word["id"], region["kind"])
        assert place.get("unlocated", False) == (region["kind"] == "unlocated")
        assert region["precision"] == place["precision"], (word["id"], region["precision"], place["precision"])
        # 原称允许详略不同：区域原称可以带更细的地点限定（「成都、木行街」），
        # 词表地名也可以比区域原称更具体（「廣州、番愚」），但两者必须互为前缀。
        assert region["original"].startswith(place["nameUpstream"]) \
            or place["nameUpstream"].startswith(region["original"]), \
            (word["id"], region["original"], place["nameUpstream"])
        assert era == word["era"]
        # 区域的 date 是该区域所据材料的年代。区域可以由多种材料支撑（sources 多条），
        # 也可以被别的材料引用（词例的 source 不在区域 sources 里），这两种情况下词例年代
        # 允许与区域年代不同；只有区域只由这一种材料支撑时，两者必须一致（详略不同可以）。
        sources = region.get("sources") or []
        if len(sources) == 1 and sources[0] == word["source"]:
            assert region["date"] == word["date"] or region["date"].startswith(word["date"]) \
                or word["date"].startswith(region["date"]), (word["id"], region["date"], word["date"])
        assert page.evaluate("word=>atlasMap.focusRecord(word)", word), word
        key = page.locator(".history-card").last.get_attribute("data-history")
        assert key == word["historyId"] and not page.locator(".search-pin").count()
        page.evaluate("() => { atlasMap.map.closePopup(); }")
        page.wait_for_selector(".leaflet-popup .history-card", state="detached")
    page.evaluate("() => { atlasMap.setPeriod('nanbeichao'); atlasMap.map.setZoom(13,{animate:false}); }")
    assert page.locator(".point-historical:visible, .history-belt:visible, .region-shape:visible").count() == 0
    page.evaluate("() => { atlasMap.map.setZoom(5,{animate:false}); atlasMap.setEra(4); }")
    accounting = point_accounting(page)
    assert accounting["total"] == SURVEY_POINTS \
        and not shown_count(page, "#atlasMap .migration-line, #atlasMap .history-belt,"
                                 " #atlasMap .point-historical, #atlasMap .history-area") \
        and not page.locator(".history-card").count()
    page.select_option("#eraFilter", era_weijin)
    page.fill("#wordSearch", "外公")
    cards = page.locator("#searchResults article")
    ids_by_concept = cards.evaluate_all("rows => rows.map(r => r.dataset.recordId)")
    assert set(ids_by_concept) == {record["id"] for record in INDEX.search("外公", era=era_weijin)}
    page.fill("#wordSearch", "家公")
    assert cards.evaluate_all("rows => rows.map(r => r.dataset.recordId)") == ids_by_concept
    assert set(ids_by_concept) == {record["id"] for record in INDEX.search("家公", era=era_weijin)}
    jiangnan = next(record for record in INDEX.search("外公", era=era_weijin) if record["scope"])
    card = cards.filter(has_text=f"{jiangnan['scope']} · {jiangnan['date']}")
    assert all(t in card.inner_text() for t in ["按词形命中", "外公", "家公", "六世纪后期", "江南",
                                               "流域方位示意", "皆呼外祖父母", "颜氏家训", "卷二", "风操", "2596811"])
    href = card.get_by_text("打开原文").get_attribute("href")
    assert "顏氏家訓/卷第2#風操第六:~:text=" in href
    card.get_by_text("在地图中查看").click()
    popup = page.locator(f'.history-card[data-history="{jiangnan["historyId"]}"]')
    popup.wait_for()
    assert "皆呼外祖父母" in popup.inner_text() and "家公" in popup.inner_text()
    assert popup.locator('a').first.get_attribute("href") == href
    assert not page.locator(".search-pin").count()
    page.select_option("#eraFilter", era_song)
    assert cards.count() == len(INDEX.search("外公", era=era_song)) == 0
    page.fill("#wordSearch", "落苏")
    assert cards.count() == len(INDEX.search("落苏", era=era_song))
    page.select_option("#sourceFilter", "wang")
    wang = INDEX.search("落苏", era=era_song, source_id="wang")
    assert cards.count() == len(wang) == 1 and "卷九" in cards.inner_text() and "卷十" in cards.inner_text()
    # 卡片末尾另有一个纠错反馈链接（.record-report），不属于出处链接。
    assert cards.locator("a:not(.record-report)").count() == (1 if wang[0]["sourceUrl"] else 0) + len(wang[0]["parallels"]) + (1 if wang[0]["sourceLine"] else 0)
    page.click("#clearSearch")
    page.fill("#wordSearch", "伯都")
    bodu = INDEX.search("伯都")
    assert len(bodu) == 1
    cards.get_by_text("查看待考名录").click()
    assert expected.history_items()[bodu[0]["historyId"]]["original"] in page.locator("#historyList").inner_text()
    assert not page.locator(".leaflet-popup,.search-pin").count()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.wait_for_load_state("networkidle")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 11 个年代默认只画本年代证据且同视野，{len(ids)} 条资料，四类图形、待考名录和词表联动")


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            browser.close()
    finally:
        server.shutdown()
