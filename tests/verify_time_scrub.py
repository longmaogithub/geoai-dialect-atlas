"""连续时间轴验收：滑块快速拖动时要素按年份累积出现，不新增文字、不做淡化。

底图使用本机 JS API 测试替身，不访问在线服务；截图另存到仓库外的
C:/WINDOWSTEMP/geoai-work/output-time/scrub-shots/。
"""
from __future__ import annotations

import json
from pathlib import Path

from playwright.sync_api import sync_playwright

from verify_map import load_marks, map_state, open_page, start_server, wait_corpus, wait_points

REPO = Path(__file__).resolve().parents[1]
SHOTS = Path(r"C:\WINDOWSTEMP\geoai-work\output-time\scrub-shots")


def load_js_json(path, prefix):
    text = (REPO / path).read_text(encoding="utf-8")
    body = text[text.index(prefix) + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


ATLAS = load_js_json("data/atlas-data.js", "window.ATLAS_DATA = ")
YEARS = load_js_json("data/historical-years.js", "window.ATLAS_YEARS = ")
ERAS = ATLAS["eras"]
AXIS = YEARS["axis"]
RECORDS = YEARS["records"]
# 被后继替换掉的年份：后继出现的那一刻前身退场。
HIDE = {pair["from"]: RECORDS[pair["to"]]["appearYear"] for pair in YEARS["lineage"]}
DRAWN = {record["id"] for era in ERAS for record in era.get("records", []) if record.get("coordinates")}
MODERN = next(i for i, era in enumerate(ERAS) if era["name"] == "近现代")


def era_index_for_year(year):
    """与 map.js 的 eraIndexForYear 同口径：交界年归前一期，空档停在已经开始的最后一期。"""
    index = 0
    for i in range(1, len(YEARS["eras"])):
        span = YEARS["eras"][i]
        previous = YEARS["eras"][i - 1]
        if year >= span["yearStart"] and year > previous["yearEnd"]:
            index = i
    return index


def expected_visible(year):
    """按年代旁挂表推导某一年地图上应该有哪些要素。"""
    if era_index_for_year(year) == MODERN:
        return set()
    return {rid for rid in DRAWN
            if RECORDS[rid]["appearYear"] <= year and year < HIDE.get(rid, 10 ** 9)}


def visible_ids(page):
    return set(page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap [data-history]')]
              .filter(node => node.style.display !== 'none')
              .map(node => node.dataset.history)"""
    ))


def map_text(page):
    """地图容器里的全部文本节点，排序后比较：拖动前后集合必须一模一样。"""
    return page.evaluate(
        """() => {
            const walker = document.createTreeWalker(document.getElementById('atlasMap'), NodeFilter.SHOW_TEXT);
            const out = [];
            let node;
            while ((node = walker.nextNode())) {
                const text = node.nodeValue.trim();
                if (text) out.push(text);
            }
            return out.sort();
        }"""
    )


def region_styles(page):
    """每个历史区域要素的透明度与类名：只允许「按年代出现或不出现」，不允许淡化。"""
    return page.evaluate(
        """() => [...document.querySelectorAll('#atlasMap .region-shape.history-area')].map(node => {
            const style = getComputedStyle(node);
            return {id: node.dataset.history || '', cls: node.getAttribute('class'),
                    opacity: style.opacity, fill: style.fillOpacity, stroke: style.strokeOpacity};
        })"""
    )


def assert_no_dimming(page, where):
    for item in region_styles(page):
        assert item["opacity"] == "1", (where, item)
        assert item["fill"] == "0.24" and item["stroke"] == "0.9", (where, item)
        assert "is-dimmed" not in item["cls"], (where, item)


def frame(page):
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")


def set_year(page, year):
    page.evaluate(
        """(year) => {
            const slider = document.getElementById('timeSlider');
            slider.value = String(year);
            slider.dispatchEvent(new Event('input', {bubbles: true}));
        }""",
        year,
    )


def scrub_to(page, year):
    set_year(page, year)
    frame(page)
    return visible_ids(page)


def path_box(page, record_id):
    return page.evaluate(
        """(id) => {
            const node = document.querySelector(`#atlasMap [data-history="${id}"]`);
            if (!node) return null;
            const box = node.getBBox();
            return {x: box.x, y: box.y, width: box.width, height: box.height,
                    length: node.getTotalLength()};
        }""",
        record_id,
    )


def exercise(browser, base, width):
    mobile = width < 500
    context = browser.new_context(viewport={"width": width, "height": 810}, is_mobile=mobile, has_touch=mobile)
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5500)
    wait_points(page)
    wait_corpus(page)
    slider = page.locator("#timeSlider")

    # 1. 滑块存在、可拖动，五个时期按钮一个不少。
    assert slider.count() == 1 and slider.is_visible()
    assert slider.get_attribute("type") == "range"
    assert int(slider.get_attribute("min")) == AXIS["yearStart"]
    assert int(slider.get_attribute("max")) == AXIS["yearEnd"]
    assert page.locator("#timeline button").count() == len(ERAS)
    assert page.locator("#timeline button.active").count() == 1

    # 2. 真实指针拖动：桌面用鼠标，窄屏用触摸。
    box = slider.bounding_box()
    assert box["width"] > 100 and box["x"] >= 0 and box["x"] + box["width"] <= width
    before = int(slider.input_value())
    if mobile:
        page.touchscreen.tap(box["x"] + box["width"] * 0.2, box["y"] + box["height"] / 2)
    else:
        page.mouse.move(box["x"] + box["width"] * 0.9, box["y"] + box["height"] / 2)
        page.mouse.down()
        page.mouse.move(box["x"] + box["width"] * 0.2, box["y"] + box["height"] / 2, steps=6)
        page.mouse.up()
    frame(page)
    after = int(slider.input_value())
    assert after != before, (before, after)
    assert visible_ids(page) == expected_visible(after), after

    # 3. 快速来回拖动：逐帧核对要素集合跟着年份变。
    text_before = map_text(page)
    sweep = [AXIS["yearStart"], 20, 220, 320, 589, 700, 960, 1127, 1279, 1368,
             1617, 1900, 1911, AXIS["yearEnd"], 1500, 900, 500, 100, 0, AXIS["yearStart"]]
    seen = []
    for year in sweep:
        seen.append((year, scrub_to(page, year)))
        assert seen[-1][1] == expected_visible(year), year
        assert_no_dimming(page, year)
        if year < 1912:
            assert page.locator("#atlasMap .region-label, #atlasMap .history-site-label, #atlasMap .map-note").count() == 0
    # 同一个年份来回拖，画面必须回到同一个样子。
    first_pass = scrub_to(page, 500)
    scrub_to(page, 900)
    assert scrub_to(page, 500) == first_pass

    # 4. 一帧里连发 20 个 input：只渲染最后一次，不报错也不丢状态。
    page.evaluate(
        """(years) => {
            const slider = document.getElementById('timeSlider');
            years.forEach(year => {
                slider.value = String(year);
                slider.dispatchEvent(new Event('input', {bubbles: true}));
            });
        }""",
        [200, 400, 600, 800, 1000, 1200, 1400, 1600, 1800, 1900,
         1900, 1800, 1600, 1400, 1200, 1000, 800, 600, 400, 300],
    )
    frame(page)
    assert visible_ids(page) == expected_visible(300)
    assert_no_dimming(page, "burst")

    # 5. 拖动全程不新增任何文字节点。
    assert map_text(page) == text_before

    # 6. 溯源形变：前身在自己的时期保持原形，随后继时期开始变形，
    #    到后继出现前一年已经与后继的轮廓重合，交接那一帧不跳。
    pair = YEARS["lineage"][0]
    source, target = pair["from"], pair["to"]
    morph_end = RECORDS[target]["appearYear"]
    scrub_to(page, morph_end - 1)
    last = path_box(page, source)
    scrub_to(page, morph_end)
    first = path_box(page, target)
    assert source not in visible_ids(page) and target in visible_ids(page)
    for key in ("x", "y", "width", "height"):
        assert abs(last[key] - first[key]) < 6, (key, last, first)
    scrub_to(page, 200)
    original = path_box(page, source)
    assert original and original["width"] > 0
    assert scrub_to(page, morph_end - 1) != scrub_to(page, morph_end)
    box_mid = path_box(page, source)
    scrub_to(page, morph_end)
    assert box_mid != original

    # 7. 迁徙线按年份生长：出现时长度为零，到达年长满。
    move = next(rid for rid, item in RECORDS.items() if "arriveYear" in item)
    arrive = RECORDS[move]["arriveYear"]
    scrub_to(page, RECORDS[move]["appearYear"])
    start_length = path_box(page, move)["length"]
    scrub_to(page, arrive)
    full_length = path_box(page, move)["length"]
    assert start_length < 1 and full_length > 5, (start_length, full_length)

    # 8. 拖到近现代：整层换回调查点，没有历史要素残留。
    scrub_to(page, AXIS["yearEnd"])
    assert visible_ids(page) == set()
    assert page.locator("#atlasMap .evidence-dot").count() > 0
    assert page.locator("#timeline button.active").nth(0).inner_text().startswith(ERAS[MODERN]["name"])

    # 9. 时期按钮仍然按时期重建，深链接的 era= 照旧。
    for index, era in enumerate(ERAS):
        page.locator("#timeline button").nth(index).click()
        assert page.evaluate("() => window.atlasMap.era") == era["name"]
        assert page.locator("#eraTitle").inner_text() == era["name"]
        ids = set(page.evaluate(
            """() => [...document.querySelectorAll('#atlasMap [data-history]')].map(n => n.dataset.history)"""
        ))
        assert ids == {record["id"] for record in era.get("records", []) if record.get("coordinates")}, era["name"]
        if index < MODERN:
            assert int(slider.input_value()) == YEARS["eras"][index]["yearEnd"]
    page.locator("#timeline button").nth(0).click()
    page.wait_for_timeout(260)
    assert f"era={ERAS[0]['name']}" in page.evaluate("() => decodeURIComponent(location.hash)")

    # 10. 检索视图下历史图层已经撤出地图，滑块停用；退出检索后恢复。
    page.fill("#wordSearch", "太阳")
    page.locator("#showDistribution").click()
    assert slider.is_disabled()
    page.locator("#exitResults").click()
    assert slider.is_enabled()

    # 11. 深链接还原：带 era= 打开就是那一期，滑块停在那一期末尾。
    page.goto(base + "#era=" + ERAS[2]["name"], wait_until="domcontentloaded")
    wait_points(page)
    page.wait_for_function("() => window.atlasMap && window.atlasMap.era")
    assert page.evaluate("() => window.atlasMap.era") == ERAS[2]["name"]
    assert int(page.locator("#timeSlider").input_value()) == YEARS["eras"][2]["yearEnd"]

    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · 滑块拖动、20 次连续 input、零新增文字、零淡化、形变、迁徙生长、时期按钮与 era= 深链接")


def shots(browser, base):
    """把一次快速拖动的画面存到仓库外，人工看「演变的感觉」。"""
    SHOTS.mkdir(parents=True, exist_ok=True)
    context = browser.new_context(viewport={"width": 1440, "height": 810})
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(5500)
    wait_points(page)
    wait_corpus(page)
    for year in (-202, -50, 20, 220, 310, 450, 589, 700, 960, 1127, 1279, 1368, 1617, 1900, 1911, 2026):
        scrub_to(page, year)
        page.screenshot(path=str(SHOTS / f"scrub-{year}.png"))
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"截图 {len(list(SHOTS.glob('scrub-*.png')))} 张 → {SHOTS}")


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
