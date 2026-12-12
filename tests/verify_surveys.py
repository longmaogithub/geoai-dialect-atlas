"""离线核对出处说明、覆盖清单、地图与双向检索，在桌面和手机复用相同记录 ID。"""
import re

from playwright.sync_api import sync_playwright

import expected
from verify_map import PAYLOAD, load_marks, open_page, start_server, wait_corpus, wait_points

INDEX = expected.Index(PAYLOAD)
REPORT = expected.coverage_report()
META = PAYLOAD["meta"]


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
    """出处说明、两种卡片的出处写法和覆盖清单的补充说明都要真的画出来。"""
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
    # 覆盖清单未选方言区时也要说明补充语料不计入清单。
    note = expected.fill(expected.copy_text("search.coverageExtNote"), {"points": META["ext"]["places"]})
    assert note in page.locator("#coverageDetail").inner_text()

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


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(9000)
    wait_points(page)
    # 扩展语料到达后调查点、筛选项和覆盖清单都会重画，数量必须按合并后的数据核对。
    wait_corpus(page)
    provenance(page)
    select = page.locator("#coverageSelect")
    page.wait_for_selector("#coverageSelect:enabled")
    assert select.locator("optgroup").nth(0).locator("option").count() == sum(1 for n in REPORT["nodes"] if n["level"] == "group")
    assert select.locator("optgroup").nth(1).locator("option").count() == sum(1 for n in REPORT["nodes"] if n["level"] == "area")
    detail = page.locator("#coverageDetail")
    assert expected.coverage_line(None, PAYLOAD) in detail.inner_text()
    assert detail.locator(".added").count() == len(expected.added_places(None, PAYLOAD))
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search()))
    select.select_option("a:mandarin:兰银官话")
    assert "尚无" in detail.inner_text() and "甘肃省" in detail.inner_text()
    select.select_option("a:ping:平话")
    assert "Pinghua" in detail.inner_text()
    detail.get_by_text("检索全区").click()
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(era="近现代", area="平话")))
    select.select_option("a:mandarin:江淮官话")
    assert "2 → 3" in detail.inner_text()
    detail.get_by_text("＋南京").click()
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
    page.select_option("#sourceFilter", "liu2007")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(era="近现代", place_id="Suzhou", source_id="liu2007")))
    page.select_option("#sourceFilter", "beida1964")
    assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(era="近现代", place_id="Suzhou", source_id="beida1964")))
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 出处说明、两级清单、调查地、词形与地图互查")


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
