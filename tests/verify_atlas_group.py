"""核对补充语料的 atlasGroup 口径真的进了界面。

改判过的调查点（atlasGroup 与字表原标的 group 不同）要在方言筛选里归到新大区、
条数与 expected 复算一致，弹窗只写新大区，不写字表原标一类改判理由。
"""
import json

from playwright.sync_api import sync_playwright

import expected
from verify_map import PAYLOAD, REPO, load_marks, open_page, start_server, wait_corpus, wait_points

INDEX = expected.Index(PAYLOAD)
CORPUS = json.loads((REPO / "data" / "survey-corpus-ext.json").read_text(encoding="utf-8"))
# 改判过的调查点：atlasGroup 与字表原标的 group 不一样。
RECLASSIFIED = [place for place in CORPUS["places"] if place["atlasGroup"] != place["group"]]
NEW_GROUPS = sorted({place["atlasGroup"] for place in RECLASSIFIED})
ORIGINAL_GROUPS = sorted({place["group"] for place in RECLASSIFIED})


def exercise(browser, base, width):
    context = browser.new_context(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(9000)
    wait_points(page)
    wait_corpus(page)

    options = page.locator("#dialectFilter option").evaluate_all("ns => ns.map(n => n.value)")
    for name in NEW_GROUPS:
        assert name in options, (name, options)
    # 字表原标的大区在别处没有记录时，不该再单独出现在筛选里。
    for name in ORIGINAL_GROUPS:
        if not INDEX.search(group=name):
            assert name not in options, name

    # 方言类别没选：片与小片禁用且没有任何选项。
    assert page.locator("#branchFilter").is_disabled()
    assert page.locator("#branchFilter option").count() == 0
    assert page.locator("#subFilter").is_disabled()
    assert page.locator("#subFilter option").count() == 0

    for name in NEW_GROUPS:
        page.select_option("#dialectFilter", name)
        assert page.locator("#searchCount").inner_text() == str(len(INDEX.search(group=name))), name
        # 选了类别但没选片：小片仍然禁用且没有选项。
        assert page.locator("#subFilter").is_disabled(), name
        assert page.locator("#subFilter option").count() == 0, name
    page.click("#clearSearch")
    # 清除后方言类别回到「全部」，片与小片重新禁用。
    assert page.locator("#branchFilter").is_disabled()
    assert page.locator("#branchFilter option").count() == 0
    assert page.locator("#subFilter").is_disabled()
    assert page.locator("#subFilter option").count() == 0

    # 检索卡片：地点行的大区取 atlasGroup。
    place = next(item for item in RECLASSIFIED if item["name"] == "八所军话")
    # 挑一个词形只命中这一条记录的词例：常见字会命中几百条，结果列表里未必画得出这一张卡片。
    record = next(row for row in INDEX.search(place_id=place["id"])
                  if row["form"] and len(INDEX.search(row["form"])) == 1)
    assert record["group"] == place["atlasGroup"], record["group"]
    page.fill("#wordSearch", record["form"])
    card = page.locator(f'#searchResults article[data-record-id="{record["id"]}"]')
    assert card.count() == 1, record["id"]
    assert place["atlasGroup"] in card.inner_text(), card.inner_text()

    # 调查点气泡：大区只写 atlasGroup，不写字表原标一类改判理由。
    page.click("#clearSearch")
    page.evaluate("([lat, lon]) => window.atlasMap.map.setView([lat, lon], 12, {animate: false})",
                  [place["latitude"], place["longitude"]])
    page.wait_for_selector(f'[data-place-id="{place["id"]}"]')
    assert page.evaluate("id => window.atlasMap.focusPoint(id)", place["id"])
    node = page.locator(f'.leaflet-popup-content .point-popup[data-place-id="{place["id"]}"]')
    node.wait_for()
    popup = node.inner_text()
    assert place["atlasGroup"] in popup, popup
    assert "原标" not in popup, popup

    page.click("#clearSearch")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · atlasGroup 筛选 {len(NEW_GROUPS)} 个改判大区、条数复算、弹窗不写原标")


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
