"""分期历史资料验收。模拟嵌入页，核对图形、词表关联与四期原文入口。"""
import json

from playwright.sync_api import sync_playwright
from shapely.geometry import Point, Polygon

import expected
from verify_map import (
    PAYLOAD, REPO, SURVEY_POINTS, load_marks, map_state, open_page, point_accounting, start_server,
    wait_corpus, wait_points,
)


def pick_cases(data):
    """每个时期挑一条能定位、有原称和来源链接的资料，用来核对气泡内容。"""
    cases = []
    for era in data["eras"]:
        if not era.get("records"):
            continue
        record = next(item for item in era["records"]
                      if item.get("coordinates") and item.get("kind") in {"region", "site"}
                      and item.get("original") and item.get("sources"))
        cases.append((era["id"], record["id"], record["original"], data["sources"][record["sources"][0]][0]))
    return cases


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 780}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5000)
    wait_points(page)
    wait_corpus(page)
    data = page.evaluate("ATLAS_DATA")
    CASES = pick_cases(data)
    INDEX = expected.Index(PAYLOAD)
    era_weijin = next(era["name"] for era in data["eras"] if era["id"] == "weijin")
    era_song = next(era["name"] for era in data["eras"] if era["id"] == "song")
    ids = set()
    page.evaluate("() => { atlasMap.map.setView([32,112], 5.15, {animate:false}); }")
    before = map_state(page)
    for index, (era, _, _, _) in enumerate(CASES):
        group = data["eras"][index]
        assert group["id"] == era
        records = group["records"]
        assert {"site", "contact", "region", "migration"} <= {r["kind"] for r in records}
        page.locator("#timeline button").nth(index).click()
        assert before == map_state(page)
        assert "现代地名" in page.locator("#basemapCaption").inner_text()
        assert not page.locator(".contact-site,.contact-shape,.dialect-range,.point-label,.search-pin").count()
        shapes = page.locator("#atlasMap path[data-history]")
        assert set(shapes.evaluate_all("paths=>paths.map(n=>n.dataset.history)")) == {
            record["id"] for record in records if record.get("coordinates")
        }
        migrations = sum(1 for record in records if record["kind"] == "migration" and record.get("coordinates"))
        belts = sum(1 for record in records if record["kind"] == "contact" and record.get("coordinates"))
        sites = sum(1 for record in records if record["kind"] == "site" and record.get("coordinates"))
        assert page.locator(".migration-line").count() == page.locator(".migration-arrow").count() == migrations
        assert page.locator(".history-belt").count() == belts
        assert page.locator(".evidence-dot").count() == sites
        for record in records:
            key = record["id"]
            assert key.startswith(era + "-") and key not in ids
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
    # 在汉代区域内部点击，不触发其他时期和词表的定位点。
    # 同一处可能叠着几条汉代图形，弹出的是压在最上面的一条；这里按数据核对它确实盖住点击点。
    click_lat, click_lng = 34, 114
    page.evaluate(f"() => {{ atlasMap.setEra(0); atlasMap.map.setView([{click_lat},{click_lng}],7,{{animate:false}}); }}")
    page.locator("#atlasMap").click()
    opened = page.locator(".history-card")
    assert opened.count() == 1, opened.evaluate_all("ns => ns.map(n => n.dataset.history)")
    hit = next(record for record in data["eras"][0]["records"]
               if record["id"] == opened.first.get_attribute("data-history"))
    assert hit["kind"] in {"region", "contact"}, hit["id"]
    assert Polygon([(lng, lat) for lat, lng in hit["coordinates"]]).contains(Point(click_lng, click_lat)), hit["id"]
    assert data["sources"][hit["sources"][0]][0] in opened.first.inner_text()
    assert not page.locator(".search-pin").count()
    for i, (_, key, original, source) in enumerate(CASES):
        page.locator("#timeline button").nth(i).click()
        page.locator(f'button[data-history="{key}"]').click()
        card = page.locator(f'.history-card[data-history="{key}"]')
        card.wait_for()
        assert all(term in card.inner_text() for term in [original, source, "原称", "精度", "释地", "现代地名"])
        assert card.locator('a[href^="https://"]').count() > 0
        page.wait_for_timeout(320)
        rect = page.locator(".leaflet-popup").bounding_box()
        assert rect["x"] >= 0 and rect["x"] + rect["width"] <= width, rect
    page.evaluate("atlasMap.setEra(0)")
    page.wait_for_selector(".history-card", state="detached")
    before = map_state(page)
    page.locator('button[data-history="han-pass"]').click()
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
    page.evaluate("() => { atlasMap.setEra(1); atlasMap.map.setZoom(13,{animate:false}); }")
    assert page.locator(".point-historical:visible, .history-belt:visible, .region-shape:visible").count() == 0
    page.evaluate("() => { atlasMap.map.setZoom(5,{animate:false}); atlasMap.setEra(4); }")
    accounting = point_accounting(page)
    assert accounting["total"] == SURVEY_POINTS and not page.locator(".history-key,.history-card,.migration-line").count()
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
    print(f"PASS {width}px · 四期同视野，{len(ids)} 条资料，四类图形、待考名录和词表联动")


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
