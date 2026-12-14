"""离线核对出处说明、地图与双向检索，在桌面和手机复用相同记录 ID。"""
import json
import re

from playwright.sync_api import sync_playwright

import expected
from verify_map import PAYLOAD, REPO, load_marks, open_page, start_server, wait_corpus, wait_points

INDEX = expected.Index(PAYLOAD)
META = PAYLOAD["meta"]
ADMIN = json.loads((REPO / "data" / "place-admin.json").read_text(encoding="utf-8"))["places"]
SURVEY_IDS = [place["id"] for place in PAYLOAD["places"] if place.get("kind", "survey") == "survey"]


def locator_display(text):
    """与 app.js 的 locatorDisplay 相同：逐条出处只留条目定位，地址放在链接上。"""
    cut = text.find(" — ")
    return text[cut + 3:] if cut > 0 else re.sub(r"^https?://\S+\s*", "", text)


def card_for(page, record):
    page.fill("#wordSearch", record["id"])
    card = page.locator(f'#searchResults article[data-record-id="{record["id"]}"]')
    assert card.count() == 1, record["id"]
    return card


def provenance(page):
    """出处说明和两种卡片的出处写法都要真的画出来。"""
    line = page.locator("#lexiconProvenance").inner_text()
    assert expected.fill(expected.copy_text("search.provenancePrefix"), META["counts"]) in line
    assert META["original"]["citationZh"] in line
    assert f"调查年代 {META['original']['surveyPeriod']}。" in line
    hrefs = page.locator("#lexiconProvenance a").evaluate_all("ns => ns.map(n => n.href)")
    assert META["upstream"]["doiUrl"] in hrefs and META["upstream"]["license"] in line
    supplement = META["supplement"]
    assert supplement["detail"] in line and "调查年代未注明。" in line
    assert supplement["url"] in hrefs and supplement["edition"] in line and supplement["license"] in line
    assert expected.fill(expected.copy_text("search.provenanceExt"), META["ext"]) in line

    # 扩展语料卡片：来源名、逐条出处、调查年代与可信度。
    ext = next(record for record in INDEX.records
               if record["ext"] and record["entry"] == "word"
               and record["confidenceText"] and " — " in record["locatorText"])
    assert len(INDEX.search(ext["id"])) == 1, ext["id"]
    card = card_for(page, ext)
    text = card.inner_text()
    assert f"出处：{ext['sourceName']}" in text
    assert f"逐条出处：{locator_display(ext['locatorText'])}" in text
    period = "，".join(part for part in (
        f"调查年代：{ext['surveyPeriod']}" if ext["surveyPeriod"] else "",
        f"{ext['publishedYear']} 年出版" if ext["publishedYear"] else "",
        ext["precision"]) if part)
    assert period and period in text, period
    assert f"可信度：{ext['confidenceText']}" in text
    assert card.locator("a").first.get_attribute("href") == ext["sourceUrl"]

    # 历史文献卡片：来源名接卷次定位，再列出对读本。
    hist = next(record for record in INDEX.records
                if record["type"] == "historical" and record["parallels"]
                and record["locator"] and not record["sourceLine"])
    assert len(INDEX.search(hist["id"])) == 1, hist["id"]
    card = card_for(page, hist)
    text = card.inner_text()
    assert f"出处：{hist['sourceName']}{hist['locator']}" in text
    assert hist["edition"] in text and f"原文：{hist['quote']}" in text
    assert all(f"对读：{item['edition']}" in text for item in hist["parallels"])
    links = card.locator("a:not(.record-report)").evaluate_all("ns => ns.map(n => n.getAttribute('href'))")
    assert links == [hist["sourceUrl"]] + [item["url"] for item in hist["parallels"]], links

    page.click("#clearSearch")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))


def cascade(page, width):
    """省 → 市 → 区县三级联动：选到区县等于选中这个调查地，#placeFilter 的取值语义不变。"""
    assert page.locator("#placeCascade").is_visible()
    province = page.locator("#provinceFilter")
    city = page.locator("#cityFilter")
    county = page.locator("#countyFilter")
    # 隐藏起来的全量下拉必须留着：脚本照样能读写，选项一个不少。
    assert page.locator("#placeFilter option").count() == len(SURVEY_IDS) + 1
    assert province.locator("option").count() == len({ADMIN[pid]["province"] for pid in SURVEY_IDS}) + 1
    assert city.is_disabled() and county.is_disabled()
    # 窄屏上三个下拉和复位按钮都要在视口内，不产生横向滚动。
    assert page.locator("#placeCascade").bounding_box()["width"] <= width
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")

    page.select_option("#provinceFilter", "江苏省")
    assert not city.is_disabled() and county.is_disabled()
    assert "南京市" in city.locator("option").all_inner_texts()
    assert page.locator("#placeFilter").input_value() == ""
    page.select_option("#cityFilter", "南京市")
    assert not county.is_disabled()
    values = county.locator("option").evaluate_all("ns => ns.map(n => n.value)")
    assert "Nanjing" in values
    page.select_option("#countyFilter", "Nanjing")
    assert page.locator("#placeFilter").input_value() == "Nanjing"
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(place_id="Nanjing")))

    # 只到市一级的调查点（苏州、厦门）按市名归组，同样能选到。
    page.select_option("#cityFilter", "苏州市")
    assert "Suzhou" in county.locator("option").evaluate_all("ns => ns.map(n => n.value)")
    page.select_option("#countyFilter", "Suzhou")
    assert page.locator("#placeFilter").input_value() == "Suzhou"
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(place_id="Suzhou")))

    page.click("#placeReset")
    assert page.locator("#placeFilter").input_value() == ""
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))
    assert province.input_value() == "" and city.is_disabled() and county.is_disabled()


def branch_filters(page):
    """方言片 / 小片：与省市区联动一致，父级没选时子级禁用且没有任何选项。"""
    rows = expected.hierarchy(INDEX)

    def options(selector):
        values = page.locator(f"{selector} option").evaluate_all("ns => ns.map(n => n.value)")
        assert values[0] == "", values[:2]
        return set(values[1:])

    def same(actual, wanted, label):
        assert actual == wanted, (label, sorted(wanted - actual), sorted(actual - wanted))

    def empty_and_disabled(selector):
        node = page.locator(selector)
        assert node.is_disabled(), selector
        assert node.locator("option").count() == 0, selector
        assert node.input_value() == "", selector

    # 没选方言类别：片与小片都禁用，连占位项都不留。
    empty_and_disabled("#branchFilter")
    empty_and_disabled("#subFilter")

    # 选大区：片只列该大区下有调查点的片；没选片之前小片仍然禁用。
    group = max(sorted({row["group"] for row in rows if row["branch"]}),
                key=lambda name: len(INDEX.search(group=name)))
    page.select_option("#dialectFilter", group)
    same(options("#branchFilter"), {row["branch"] for row in rows if row["group"] == group and row["branch"]},
         "片选项")
    empty_and_disabled("#subFilter")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(group=group)))

    # 换到真的带小片的大区，验第三级。
    deep = max(sorted({row["group"] for row in rows if row["sub"]}),
               key=lambda name: len(INDEX.search(group=name)))
    page.select_option("#dialectFilter", deep)
    scoped = [row for row in rows if row["group"] == deep]
    deep_branches = {row["branch"] for row in scoped if row["branch"]}
    same(options("#branchFilter"), deep_branches, "片选项")
    empty_and_disabled("#subFilter")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(group=deep)))

    # 选片：小片只列这个片下面的，条数按片复算。
    with_subs = sorted(name for name in deep_branches
                       if any(row["branch"] == name and row["sub"] for row in scoped))
    assert len(with_subs) >= 2, (deep, with_subs)
    branch = max(with_subs, key=lambda name: len(INDEX.search(group=deep, branch=name)))
    page.select_option("#branchFilter", branch)
    same(options("#subFilter"), {row["sub"] for row in scoped if row["branch"] == branch and row["sub"]}, "小片选项")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(group=deep, branch=branch)))

    # 选小片：条数按小片复算。
    sub = sorted(options("#subFilter"))[0]
    page.select_option("#subFilter", sub)
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(group=deep, branch=branch, sub=sub)))

    # 片一变，小片的选择作废，候选换成新片下面的。
    other = sorted(set(with_subs) - {branch})[0]
    page.select_option("#branchFilter", other)
    assert page.locator("#subFilter").input_value() == ""
    same(options("#subFilter"), {row["sub"] for row in scoped if row["branch"] == other and row["sub"]}, "小片选项")

    # 方言类别一变，片与小片的选择都作废；选方言区同样收窄。
    pairs = page.locator("#dialectFilter option").evaluate_all(
        "ns => ns.map(n => [n.value, n.textContent.trim()])")
    area = next(text for value, text in pairs if value.startswith("a:") and text == "中原官话")
    area_id = next(value for value, text in pairs if text == area and value.startswith("a:"))
    page.select_option("#dialectFilter", area_id)
    assert page.locator("#branchFilter").input_value() == ""
    assert page.locator("#subFilter").input_value() == ""
    empty_and_disabled("#subFilter")
    same(options("#branchFilter"), {row["branch"] for row in rows if row["region"] == area and row["branch"]}, "片选项")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(area=area)))

    # 归一后 region 不再是片名，片名仍要能按文字搜到。
    page.click("#clearSearch")
    page.fill("#wordSearch", "广府片")
    assert len(INDEX.search("广府片")) > 0
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search("广府片")))

    # 清除后回到初始状态：片与小片重新禁用且没有选项。
    page.click("#clearSearch")
    empty_and_disabled("#branchFilter")
    empty_and_disabled("#subFilter")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(9000)
    wait_points(page)
    # 扩展语料到达后调查点和筛选项都会重画，数量必须按合并后的数据核对。
    wait_corpus(page)
    cascade(page, width)
    branch_filters(page)
    provenance(page)
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))
    # 选中一个调查地：现代调查、这一个地点，后面的词形与地图互查都建立在这个范围上。
    page.select_option("#eraFilter", "近现代")
    page.select_option("#placeFilter", "Nanjing")
    nanjing = str(len(INDEX.search(era="近现代", place_id="Nanjing")))
    assert page.locator("#placeFilter").input_value() == "Nanjing"
    assert page.locator("#searchCount").inner_text() == nanjing
    page.fill("#wordSearch", "膝")
    key = "liu2007:Nanjing-153_knee-2"
    card = page.locator(f'#searchResults article[data-record-id="{key}"]')
    text = card.inner_text()
    assert all(t in text for t in ("南京", "波羅蓋", "膝", "未注明", "2007", "市县级概位", "第 1552 行"))
    assert "第  页" not in text and "zenodo.13254682" in card.locator("a").first.get_attribute("href")
    page.click("#clearSearch")
    page.fill("#wordSearch", "波罗盖")
    assert card.count() == 1
    card.get_by_text("在地图中查看").click()
    focus = page.locator(".point-popup .is-focus")
    focus.wait_for()
    assert focus.get_attribute("data-record-id") == key and "波羅蓋" in focus.inner_text()
    assert "调查年代未注明" in page.locator(".point-popup").inner_text()
    page.locator(".point-popup button").click()
    assert page.locator("#placeFilter").input_value() == "Nanjing"
    assert page.locator("#searchCount").inner_text() == nanjing
    page.select_option("#placeFilter", "Suzhou")
    # 脚本直接改 #placeFilter 时三级联动要跟着回到对应的省、市、区县。
    assert page.locator("#provinceFilter").input_value() == "江苏省"
    assert page.locator("#cityFilter").input_value() == "苏州市"
    assert page.locator("#countyFilter").input_value() == "Suzhou"
    page.select_option("#sourceFilter", "liu2007")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(era="近现代", place_id="Suzhou", source_id="liu2007")))
    page.select_option("#sourceFilter", "beida1964")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(era="近现代", place_id="Suzhou", source_id="beida1964")))
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 出处说明、省市区三级联动、方言片与小片筛选、调查地、词形与地图互查")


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
