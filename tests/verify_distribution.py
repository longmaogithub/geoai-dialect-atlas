"""词语分布的桌面、触屏双向定位验收。底图使用本机 JS API 测试替身，不保存截图。"""
from playwright.sync_api import sync_playwright

import expected
from verify_map import (
    PAYLOAD, SURVEY_POINTS, load_marks, map_state, open_page, point_accounting, start_server,
    wait_corpus, wait_points,
)

INDEX = expected.Index(PAYLOAD)
ERAS = expected.atlas_data()["eras"]
# 离散时间轴的 11 期；检索视图里点期次按钮，仍把 #eraFilter 设成所属大时期名。
PERIODS = expected.historical_periods()["periods"]


def expected_distribution(**filters):
    """按数据推导一次检索的命中与分布，页面显示的数量必须与它一致。"""
    return expected.distribution(INDEX.search(**filters), ERAS)


def era_name(era_id):
    return next(era["name"] for era in ERAS if era["id"] == era_id)


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 810}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5500)
    wait_points(page)
    # 扩展语料到达后索引会重建，分布数量必须按合并后的数据核对。
    wait_corpus(page)
    click = page.tap if mobile else page.click
    initial = map_state(page)
    cards = page.locator("#searchResults .record-card")
    current = page.locator("#searchResults [aria-current=true]")
    points = page.locator("#atlasMap .result-point")
    regions = page.locator("#atlasMap .result-region")
    popup = page.locator(".result-popup")

    def counts(**filters):
        data = expected_distribution(**filters)
        total, surveys, areas, missing = data["total"], data["points"], data["regions"], len(data["unmapped"])
        assert page.locator("#searchCount").inner_text() == str(total)
        label = expected.result_counts_label(total, surveys, areas, missing)
        assert page.locator("#resultCounts").inner_text() == label, label
        assert label in page.locator("#resultSummary").inner_text()
        assert points.count() == surveys and regions.count() == areas
        records = page.locator("#atlasMap [data-result-key]").evaluate_all("ns=>ns.map(n=>Number(n.dataset.count))")
        assert sum(records) == total - missing
        assert not page.locator(".evidence-dot,.contact-site,.dialect-range").count()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        return data

    def selected(key):
        assert current.get_attribute("data-record-id") == popup.get_attribute("data-record-id") == key
        assert page.locator("#atlasMap [data-result-key].is-selected").count() == 1

    def timeline(era_id):
        """该大时期的最后一期（与 setEra 同口径，gap 期不算）。"""
        name = era_name(era_id)
        index = max(i for i, period in enumerate(PERIODS)
                    if period["eraName"] == name and not period["gap"])
        button = page.locator("#timeline button").nth(index)
        button.tap() if mobile else button.click()

    page.fill("#wordSearch", "太阳")
    sun = counts(query="太阳")
    legend = page.locator("#layerPanel")
    assert "太阳" not in legend.text_content() and "太陽" not in legend.text_content()
    assert cards.count() == min(expected.PAGE_SIZE, sun["total"])
    click("#showDistribution")
    changsha = sun["groups"]["survey:Changsha"]
    sun_first = expected.first_in_group(changsha)
    # 逐条出处的写法只有带原表行号的记录才有，气泡里核对的也是这一条。
    sun_other = next(record for record in changsha["records"]
                     if record["id"] != sun_first["id"] and record["sourceLine"])
    click('#atlasMap [data-result-key="survey:Changsha"]')
    selected(sun_first["id"])
    # 选中的记录落在第二页：列表只剩最后一页，跨页定位后仍能逐条核对。
    assert cards.count() == sun["total"] - expected.PAGE_SIZE
    assert f"{expected.PAGE_SIZE + 1}–{sun['total']}" in page.locator("#searchMeta").inner_text()
    page.select_option(".result-choices", sun_other["id"])
    selected(sun_other["id"])
    assert f"原表第 {sun_other['sourceLine']} 行" in popup.inner_text()
    assert sun_other["sourceUrl"] in popup.locator("a").first.get_attribute("href")
    click("#backToResults")
    assert page.locator("#wordSearch").input_value() == "太阳"
    assert current.bounding_box()["y"] < 810
    click("#loadEarlier")
    assert cards.count() == sun["total"]
    assert len(set(cards.evaluate_all("ns=>ns.map(n=>n.dataset.recordId)"))) == sun["total"]
    counts(query="太阳")
    page.fill("#wordSearch", "茄子")
    qiezi = counts(query="茄子")
    suzhou = qiezi["groups"]["survey:Suzhou"]
    suzhou_first = expected.first_in_group(suzhou)
    suzhou_other = next(record for record in suzhou["records"] if record["id"] != suzhou_first["id"])
    click(f'#searchResults [data-record-id="{suzhou_other["id"]}"] .record-form')
    selected(suzhou_other["id"])
    assert map_state(page)["zoom"] >= 13
    page.select_option(".result-choices", suzhou_first["id"])
    selected(suzhou_first["id"])
    assert suzhou_first["form"] in popup.inner_text() and "页" in popup.inner_text()
    click("#resetMap")
    assert popup.count() == 0 and regions.first.is_visible()
    timeline("mingqing")
    yue = counts(query="茄子", era=era_name("mingqing"))
    assert page.locator("#eraFilter").input_value() == era_name("mingqing")
    region_key, region_group = next((key, group) for key, group in yue["groups"].items() if group["region"])
    region_first = expected.first_in_group(region_group)
    region_other = next(record for record in region_group["records"] if record["id"] != region_first["id"])
    click(f'#atlasMap [data-result-key="{region_key}"]')
    selected(region_first["id"])
    page.select_option(".result-choices", region_other["id"])
    selected(region_other["id"])
    assert region_other["form"] in popup.inner_text() and region_other["sourceName"] in popup.inner_text()
    click("#backToResults")
    click('#searchResults [aria-current] button')
    selected(region_other["id"])
    assert not page.locator(".search-pin").count() and map_state(page)["zoom"] < 9
    click("#allResultEras")
    counts(query="茄子")
    page.select_option("#dialectFilter", "吴语")
    counts(query="茄子", group="吴语")
    page.select_option("#eraFilter", era_name("song"))
    counts(query="茄子", group="吴语", era=era_name("song"))
    assert not cards.count() and not popup.count() and not current.count()
    assert expected.copy_text("search.noResults") in page.locator("#searchMeta").inner_text()
    click("#clearSearch")
    # 方言片：片依赖方言类别，选定大区后再选片，命中与分布仍按数据复算。
    group = max(sorted({row["group"] for row in expected.hierarchy(INDEX) if row["branch"]}),
                key=lambda name: len(INDEX.search(group=name)))
    page.select_option("#dialectFilter", group)
    branch = max(sorted({row["branch"] for row in expected.hierarchy(INDEX)
                         if row["group"] == group and row["branch"]}),
                 key=lambda name: len(INDEX.search(group=group, branch=name)))
    page.select_option("#branchFilter", branch)
    counts(group=group, branch=branch)
    click("#clearSearch")
    page.fill("#wordSearch", "老虎")
    tiger = counts(query="老虎")
    unmapped = tiger["unmapped"][0]
    card = cards.filter(has_text=expected.copy_text("search.record.unmappedChip"))
    assert unmapped["form"] in card.inner_text()
    click(f'#searchResults [data-record-id="{unmapped["id"]}"] button')
    assert expected.history_items()[unmapped["historyId"]]["original"] in page.locator("#historyList").inner_text()
    assert unmapped["form"] not in legend.text_content()
    assert not legend.locator("#historyList").count()
    page.locator("#historyList .detail-close").click()
    assert not page.locator("#historyList").is_visible()
    assert not page.locator(".leaflet-popup,.search-pin").count()
    page.fill("#wordSearch", "伯都")
    counts(query="伯都")
    assert not page.locator("#historyList article").count()
    click("#exitResults")
    assert page.locator("#resultBar").is_hidden() and page.locator("#resultLink").is_hidden()
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))
    assert point_accounting(page)["total"] == SURVEY_POINTS and not points.count()
    assert map_state(page) == initial
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 全量分布、跨页选词、词形出处、分期、区域、方言片、待考、未命中及恢复")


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
