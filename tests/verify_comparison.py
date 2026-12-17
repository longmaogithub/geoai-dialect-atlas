"""用本地高德替身核对历史地图只画原图一套实线、跨期追踪与词例出处。"""
import json
from pathlib import Path

from playwright.sync_api import sync_playwright
from verify_map import start_server, open_page, load_marks, use_source_mode, wait_points, wait_corpus

REPO = Path(__file__).resolve().parents[1]
MODEL = json.loads((REPO / "data" / "historical-comparison.json").read_text(encoding="utf-8"))
ROWS = MODEL["records"]
TRACKS = MODEL["tracks"]
# 界面上的颜色一律按计算样式比对，先把数据里的十六进制色换成 rgb()。
RGB = {key: "rgb(%d, %d, %d)" % tuple(int(track["color"][i:i + 2], 16) for i in (1, 3, 5))
       for key, track in TRACKS.items()}


def exercise(browser, base, width, broken=False):
    context = browser.new_context(viewport={"width": width, "height": 844}, has_touch=width < 500)
    if broken:
        context.route("**/data/historical-comparison.json*", lambda route: route.fulfill(json={"version": 0}))
    page, log = open_page(context, base, {"mode": "ok", "requests": []}, load_marks())
    page.set_default_timeout(8000)
    wait_points(page)
    wait_corpus(page)
    # 默认地图显示综合重建；这一套核的是文献原图，先切过去。
    use_source_mode(page)

    def period(name):
        page.locator(f'#timeline [data-period="{name}"]').click()
        page.wait_for_function("name => atlasMap.periodId === name", arg=name)

    def camera():
        return page.evaluate("() => [atlasMap.map.getZoom(), atlasMap.map.getCenter()]")

    def regions():
        """当前画在图上的本年代方言区：编号、描边、填色、虚线与锁定状态。"""
        return page.evaluate(
            """() => [...document.querySelectorAll('#atlasMap .region-shape.history-area')]
                  .filter(node => node.style.display !== 'none' && !node.classList.contains('is-inherited'))
                  .map(node => {
                      const style = getComputedStyle(node);
                      return {
                          id: node.dataset.history, scope: node.dataset.scope || '',
                          stroke: style.stroke, fill: style.fill, dash: style.strokeDasharray,
                          width: parseFloat(style.strokeWidth), fillOpacity: parseFloat(style.fillOpacity),
                          strokeOpacity: parseFloat(style.strokeOpacity)
                      };
                  })"""
        )

    def single_layer():
        """每个方言区只有一套实线边框 + 填色：没有第二层范围，也没有虚线。"""
        assert not page.locator(
            ".comparison-shape, .comparison-reference, .comparison-overlap, .compare-key").count()
        rows = regions()
        assert rows, "没有画出方言区"
        for row in rows:
            assert row["dash"] in ("none", "0px"), row
            assert row["width"] >= 2 and row["fillOpacity"] > 0 and row["strokeOpacity"] > 0, row
        return rows

    def colors(rows):
        """每个方言区的描边和填色都取追踪色。"""
        for row in rows:
            want = RGB[ROWS[row["id"]]["track"]]
            assert row["stroke"] == want and row["fill"] == want, (row["id"], row["stroke"], want)

    def clean_legend():
        legend = page.locator("#layerPanel")
        assert not legend.locator("#historyConcept, .compare-record, .history-card").count()
        # 包括收起的城址、待考条目和以往年代。
        text = legend.text_content()
        for sample in ("茄子", "落苏", "落蘇", "矮瓜", "瞪眼", "苦荼", "乳汁", "筭筒瓜",
                       "蜀人谓", "沈括", "比较各地怎么说", "查说法"):
            assert sample not in text, sample

    period("donghan")
    toggle = page.locator("#layerPanelToggle")
    if toggle.get_attribute("aria-expanded") == "false":
        toggle.click()
    panel = page.locator("#historyCompare")
    panel.wait_for()
    # 主图只有一种读法：不留读法切换，也不留解释两层画法的说明。
    assert not page.locator("#historyCompare [data-view]").count()
    body = page.evaluate("() => document.body.innerText")
    for phrase in ("历代记载重合", "当时也有方言记载", "参照范围", "历代对比"):
        assert phrase not in body, phrase
    if broken:
        assert "只显示原图" in panel.inner_text()
        rows = single_layer()
        assert not page.locator(".history-area[data-scope], .comparison-title").count()
        assert all(row["scope"] == "" for row in rows)
        clean_legend()
    else:
        # 模式说明只在地图内容那一栏，不在历史地图面板里重复一遍。
        assert "当前显示文献原图" in page.locator("#modeHint").inner_text()
        rows = single_layer()
        colors(rows)
        clean_legend()
        track = page.locator("#historyTrack")
        readout = page.locator("#historyReadout")
        titles = page.locator(".comparison-title")
        assert titles.count() == len({ROWS[row["id"]]["track"] for row in rows})

        # 锁定巴蜀：只有它保留实线填色，其余地区让位；换年代后名字、颜色、选中状态、视野都不变。
        track.select_option("bashu")
        page.locator("#locateTrack").click()
        before = camera()
        pinned = single_layer()
        assert {row["scope"] for row in pinned} == {"region", "muted"}
        assert all(row["scope"] == ("region" if ROWS[row["id"]]["track"] == "bashu" else "muted")
                   for row in pinned)
        assert titles.all_text_contents() == ["巴蜀"]
        period("weijin")
        assert track.input_value() == "bashu" and before == camera(), (track.input_value(), before, camera())
        weijin = single_layer()
        colors(weijin)
        assert titles.all_text_contents() == ["巴蜀"]
        assert [row["id"] for row in weijin if row["scope"] == "region"] == ["weijin-guopu-shu"]
        clean_legend()
        titles.first.click()
        popup = page.locator(".history-card")
        assert "苦荼" in popup.inner_text() and "模型概率" not in popup.inner_text()
        popup.locator("summary").click()
        # 旧称、原范围和出处都在点击详情里。
        assert "原称" in popup.inner_text() and popup.locator('a[href^="https://"]').count()
        page.evaluate("() => { atlasMap.map.closePopup(); }")

        # 再换一个年代：追踪名、颜色和锁定状态照旧。
        period("nanbeichao")
        assert track.input_value() == "bashu"
        assert titles.all_text_contents() == ["巴蜀"]
        colors(single_layer())

        # 吴地：定位后跨年代保持同一套颜色与视野。
        period("suitang")
        track.select_option("wu")
        page.locator("#locateTrack").click()
        before = camera()
        assert titles.all_text_contents() == ["吴地"]
        clean_legend()
        period("beisong")
        assert track.input_value() == "wu" and before == camera()
        rows = single_layer()
        colors(rows)
        assert titles.all_text_contents() == ["吴地"]

        # 词例只在地图下方：点开才看资料，地图上不写词例。
        page.locator("#historyWords summary").click()
        concept = page.locator("#historyConcept")
        assert concept.input_value() == ""
        concept.select_option("茄子")
        words = page.locator("#historyWordList")
        assert words.locator('.compare-word a[href^="https://"]').count() >= 2
        assert titles.all_text_contents() == ["吴地"]
        words.locator("button").first.click()
        assert page.evaluate("atlasMap.periodId") == "suitang"
        assert "北宋笔记追述五代" in page.locator(".history-card").inner_text()
        clean_legend()
        assert not page.locator(".comparison-mark").count()
        assert titles.all_text_contents() == ["吴地"]
        page.evaluate("() => { atlasMap.map.closePopup(); }")

        # 图例里把本年代这一地区全部取消：面板说明原因，地图上不再有它的填色。
        page.locator("#historyWords summary").click()
        period("beisong")
        shown = [row["id"] for row in regions() if ROWS[row["id"]]["track"] == "wu"]
        assert shown
        for rid in shown:
            page.locator(f'#legendTree li[data-layer-id="history:{rid}"] input').evaluate("b => b.click()")
        assert "图例已隐藏相关记录" in readout.inner_text()
        assert not page.locator(".comparison-title").count()
        for rid in shown:
            page.locator(f'#legendTree li[data-layer-id="history:{rid}"] input').evaluate("b => b.click()")
        assert titles.all_text_contents() == ["吴地"]

        # 换到没有吴地记载的年代：锁定状态不变，面板写明这一年代没有记载。
        period("nanbeichao")
        assert track.input_value() == "wu"
        assert not page.locator(".comparison-title").count()
        assert "暂无记载" in readout.inner_text()

        # 底图失败时照常显示原图，地名只用来定位。
        page.evaluate("() => { atlasMap.map.setView([33, 111], 5, {animate:false}); }")
        page.locator("#geoBase").dispatch_event("mockerror")
        page.locator(".map-place-name").first.wait_for()
        cities = page.locator(".map-place-name").all_text_contents()
        assert len(cities) == len(set(cities)), cities
        assert "底图加载失败" in page.locator("#basemapStatus").inner_text()
        assert page.locator(".map-place-name").first.evaluate("n => getComputedStyle(n).pointerEvents") == "none"
        page.locator("#basemapStatus button").click()
        page.locator(".map-place-name").first.wait_for(state="detached")
        period("qing")
        single_layer()
        clean_legend()
    period("modern")
    assert panel.is_hidden() and not page.locator(".comparison-shape, .comparison-title").count()
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not log["pageerrors"] and not log["errors"], log
    context.close()
    print(f"PASS {width}px · " + ("数据缺失只显示原图" if broken else "单层实线、跨期追踪、词例出处与图例开关"))


if __name__ == "__main__":
    server, base = start_server()
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch()
            for width in (1440, 390):
                exercise(browser, base, width)
            exercise(browser, base, 1440, broken=True)
            browser.close()
    finally:
        server.shutdown()
