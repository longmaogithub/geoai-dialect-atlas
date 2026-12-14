#!/usr/bin/env python3
"""深链接、CSV 导出与纠错反馈的浏览器验证。

用法：
    C:\\Python\\python.exe tests/verify_extras.py [--headed]

底图沿用 verify_map.py 的本地 JS API 测试替身，不访问在线服务。
"""
import argparse
import csv
import io
import sys
from pathlib import Path
from urllib.parse import parse_qs, urlparse

sys.path.insert(0, str(Path(__file__).resolve().parent))

from playwright.sync_api import sync_playwright

import expected
from verify_map import PAYLOAD, REPO, load_marks, open_page, start_server, wait_idle, wait_points

INDEX = expected.Index(PAYLOAD)

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

OUT = REPO / "output" / "extras-verify"
# 离散时间轴的 11 期按钮顺序，测试按期次 id 找按钮。
PERIOD_INDEX = {period["id"]: index for index, period in enumerate(expected.historical_periods()["periods"])}


class Report:
    def __init__(self):
        self.rows = []

    def check(self, name, ok, detail=""):
        self.rows.append((name, bool(ok), detail))
        print(("PASS  " if ok else "FAIL  ") + name + (f"  [{detail}]" if detail else ""), flush=True)
        return bool(ok)

    @property
    def failed(self):
        return [row for row in self.rows if not row[1]]


def open_with_hash(context, base, state, marks, params):
    """带参数冷启动：先按常规方式装好路由，再整页加载带 hash 的地址。"""
    page, log = open_page(context, base, state, marks)
    page.goto("about:blank")
    page.goto(base + "#" + params, wait_until="domcontentloaded")
    return page, log


def hash_state(page):
    return page.evaluate("() => ({ hash: location.hash, length: history.length })")


def wait_corpus(page):
    page.wait_for_function("() => window.__atlasCorpus && window.__atlasCorpus.loaded", timeout=30000)


def read_csv(path):
    data = Path(path).read_bytes()
    text = data.decode("utf-8-sig")
    return data, list(csv.reader(io.StringIO(text, newline="")))


def test_deeplink(context, base, state, marks, report):
    # 1. 带参数冷启动：期次、中心、倍数、选中的历史要素都要还原。
    params = "period=xihan&lat=34.32&lon=108.89&x=8&sel=history:han-changan"
    page, log = open_with_hash(context, base, state, marks, params)
    wait_points(page)
    wait_idle(page)
    restored = page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            const center = map.getCenter();
            return {
                era: window.atlasMap.era,
                periodId: window.atlasMap.periodId,
                title: document.getElementById('eraTitle').textContent,
                lat: center.lat, lon: center.lng,
                times: window.atlasMap.times,
                popup: !!document.querySelector('.history-card[data-history="han-changan"]'),
                selected: !!document.querySelector('.layer-item.is-selected[data-layer-id="history:han-changan"]')
            };
        }"""
    )
    report.check(
        "深链接：冷启动还原期次、中心、倍数并弹出历史要素气泡",
        restored["era"] == "汉代"
        and restored["periodId"] == "xihan"
        and restored["title"] == "西汉"
        and abs(restored["lat"] - 34.32) < 0.01
        and abs(restored["lon"] - 108.89) < 0.01
        and abs(restored["times"] - 8) < 0.6
        and restored["popup"],
        f"period={restored['periodId']} era={restored['era']} 中心=({restored['lat']:.4f},{restored['lon']:.4f}) "
        f"倍数={restored['times']:.2f} 气泡={restored['popup']}",
    )
    page.close()

    # 2. 调查点：按调查点 ID 重新选中并弹出气泡。
    page, log = open_with_hash(context, base, state, marks, "era=近现代&lat=39.9&lon=116.4&x=32&sel=point:Beijing")
    wait_points(page)
    wait_idle(page)
    # 扩展语料是空闲时才取的，到达后 map.js 会重画调查点并重新弹出选中的气泡、回到该点。
    # 不等它就接着平移，语料一到就会把视野拉回北京，下面的「平移后地址栏跟着变」就成了竞态。
    wait_corpus(page)
    point = page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            const center = map.getCenter();
            const node = document.querySelector('.leaflet-popup-content .point-popup');
            return {
                lat: center.lat, lon: center.lng, times: window.atlasMap.times,
                placeId: node && node.dataset.placeId,
                text: node && node.innerText.slice(0, 40)
            };
        }"""
    )
    report.check(
        "深链接：冷启动还原调查点选中与气泡",
        point["placeId"] == "Beijing"
        and abs(point["lat"] - 39.9) < 0.02
        and abs(point["lon"] - 116.4) < 0.02
        and abs(point["times"] - 32) < 2,
        f"气泡={point['placeId']} 中心=({point['lat']:.4f},{point['lon']:.4f}) 倍数={point['times']:.2f}",
    )

    # 3. 操作地图后地址栏跟着变，且不产生历史记录。
    before = hash_state(page)
    # 不返回 map 对象：县级图层载入后对象图太大，Playwright 序列化会报 object reference chain is too long。
    page.evaluate(
        "() => { window.atlasMap.map.setView([30.5, 114.2], window.atlasMap.map.getZoom(), { animate: false }); }"
    )
    page.wait_for_timeout(400)
    panned = hash_state(page)
    report.check(
        "深链接：平移后地址栏中心跟着变",
        "lat=30.5" in panned["hash"] and "lon=114.2" in panned["hash"],
        panned["hash"],
    )
    page.evaluate("() => window.atlasMap.setTimes(16)")
    page.wait_for_timeout(400)
    zoomed = hash_state(page)
    report.check("深链接：改倍数后地址栏倍数跟着变", "x=16" in zoomed["hash"], zoomed["hash"])
    page.locator(".timeline button").nth(PERIOD_INDEX["nansong"]).click()
    page.wait_for_timeout(400)
    era_changed = hash_state(page)
    report.check(
        "深链接：切换期次后地址栏期次跟着变",
        "period=nansong" in era_changed["hash"],
        era_changed["hash"],
    )
    page.locator(".timeline button").nth(0).click()
    page.wait_for_timeout(400)
    page.evaluate("() => { window.atlasMap.map.setView([34.3, 108.9], 7, { animate: false }); }")
    wait_idle(page)
    page.locator('.evidence-dot[aria-label^="长安，"]').first.click(timeout=5000)
    page.wait_for_timeout(500)
    selected = hash_state(page)
    report.check(
        "深链接：点选要素后地址栏记下选中项",
        "sel=history%3Ahan-changan" in selected["hash"] or "sel=history:han-changan" in selected["hash"],
        selected["hash"],
    )
    report.check(
        "深链接：更新地址栏不塞历史记录",
        selected["length"] == before["length"],
        f"history.length {before['length']} → {selected['length']}",
    )

    # 4. 手动改 hash（不重新加载）同样还原；旧链接的 era= 仍按五个大时期兼容。
    page.evaluate("() => { location.hash = 'era=明清&lat=23.1&lon=113.3&x=4'; }")
    page.wait_for_timeout(600)
    manual = page.evaluate(
        """() => {
            const center = window.atlasMap.map.getCenter();
            return {
                era: window.atlasMap.era, periodId: window.atlasMap.periodId,
                lat: center.lat, lon: center.lng, times: window.atlasMap.times
            };
        }"""
    )
    report.check(
        "深链接：手动改地址栏参数后还原",
        manual["era"] == "明清" and manual["periodId"] == "qing"
        and abs(manual["lat"] - 23.1) < 0.02 and abs(manual["times"] - 4) < 0.4,
        f"era={manual['era']} period={manual['periodId']} 中心=({manual['lat']:.4f},{manual['lon']:.4f}) 倍数={manual['times']:.2f}",
    )

    # 5. 分享入口已去掉：地址栏照样随视图更新，读者自己复制即可。
    report.check(
        "深链接：不再提供复制链接按钮",
        page.locator("#copyLink, .share-link").count() == 0,
        f"分享节点 {page.locator('#copyLink, .share-link').count()} 个",
    )
    report.check("深链接：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])

    # 6. 方言分区：点图例名称记下节点，冷启动时重新选中。
    page.evaluate("() => window.atlasMap.setEra(4)")
    page.wait_for_timeout(400)
    page.locator('.layer-name[data-layer-id^="dialect:"]').first.click()
    page.wait_for_timeout(600)
    selected = page.evaluate("() => new URLSearchParams(location.hash.slice(1)).get('sel')")
    report.check("深链接：点图例的方言分区后地址栏记下选中项", bool(selected) and selected.startswith("dialect:g:"), str(selected))
    page.close()

    page, log = open_with_hash(context, base, state, marks, "era=近现代&sel=" + str(selected))
    wait_points(page)
    wait_idle(page)
    node = page.evaluate("() => window.atlasMap.dialect.state.selectedNodeId")
    report.check("深链接：冷启动还原方言分区选中", node == str(selected).split(":", 1)[1], f"{selected} → {node}")
    report.check("深链接：还原方言分区没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    page.close()


def test_export(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_corpus(page)

    # 历史词例和现代调查混在一次检索里，字段不能错位。
    page.fill("#wordSearch", "老虎")
    page.wait_for_timeout(400)
    total = int(page.locator("#searchCount").inner_text())
    with page.expect_download() as info:
        page.click("#exportCsv")
    download = info.value
    data, rows = read_csv(download.path())
    header, body = rows[0], rows[1:]
    report.check(
        "CSV：UTF-8 带 BOM，中文表头不乱码",
        data[:3] == b"\xef\xbb\xbf" and all(name in header for name in ["记录编号", "概念", "词形", "读音", "地点", "时期", "来源", "定位"]),
        f"BOM={data[:3]!r} 表头={header}",
    )
    report.check(
        "CSV：行数等于命中总数，列数整齐",
        len(body) == total and all(len(row) == len(header) for row in body),
        f"命中 {total} 条，导出 {len(body)} 行，列数 {sorted({len(row) for row in body})}",
    )
    index = {name: header.index(name) for name in header}
    types = {row[index["类型"]] for row in body}
    report.check("CSV：历史词例和现代调查都在", {"历史文献", "现代调查"} <= types, "｜".join(sorted(types)))
    historical = next(row for row in body if row[index["类型"]] == "历史文献")
    survey = next(row for row in body if row[index["类型"]] == "现代调查")
    report.check(
        "CSV：历史记录填原称与文献定位，现代记录填页码",
        historical[index["原称"]] and historical[index["定位"]] and "页" not in historical[index["定位"]]
        and survey[index["定位"]] and survey[index["读音"]],
        f"历史：{historical[index['记录编号']]}｜{historical[index['原称']]}｜{historical[index['定位']]}；现代：{survey[index['记录编号']]}｜{survey[index['定位']]}",
    )
    report.check(
        "CSV：缺字段留空而不是错位",
        any(row[index["原书词形"]] == "" for row in body) and all(row[index["记录编号"]] for row in body),
        f"空原书词形 {sum(1 for row in body if row[index['原书词形']] == '')} 行",
    )
    report.check(
        "CSV：文件名带查询词和时间",
        "老虎" in download.suggested_filename and download.suggested_filename.endswith(".csv"),
        download.suggested_filename,
    )

    # 命中数超过一页时，导出的是全部记录而不是当前页。
    page.fill("#wordSearch", "太阳")
    page.wait_for_timeout(400)
    total = int(page.locator("#searchCount").inner_text())
    shown = page.locator("#searchResults .record-card").count()
    with page.expect_download() as info:
        page.click("#exportCsv")
    data, rows = read_csv(info.value.path())
    report.check(
        "CSV：导出全部命中而不是当前页",
        len(rows) - 1 == total and shown < total,
        f"命中 {total} 条，卡片 {shown} 张，导出 {len(rows) - 1} 行",
    )
    # 扩展语料的逐条出处与链接也要在。
    ext = [row for row in rows[1:] if row[rows[0].index("出处链接")].startswith("http")]
    report.check("CSV：出处链接列有内容", len(ext) > 0, f"{len(ext)} 行带链接")

    # 转义规则本身：逗号、引号、换行都要加引号，引号写成两个。
    escaped = page.evaluate("() => [csvCell('a,b'), csvCell('say \"hi\"'), csvCell('l1\\nl2'), csvCell('l1\\r\\nl2'), csvCell('普通')]")
    report.check(
        "CSV：逗号、引号、换行都按 RFC 4180 转义",
        escaped == ['"a,b"', '"say ""hi"""', '"l1\nl2"', '"l1\r\nl2"', "普通"],
        "｜".join(escaped),
    )

    # 字音条目的释义里有半角逗号，导出后仍要能按列读回。
    page.fill("#wordSearch", "丈")
    page.wait_for_timeout(400)
    with page.expect_download() as info:
        page.click("#exportCsv")
    data, rows = read_csv(info.value.path())
    header, body = rows[0], rows[1:]
    concept = header.index("概念")
    commas = [row[concept] for row in body if "," in row[concept]]
    report.check(
        "CSV：字段里的逗号不会把列冲散",
        len(commas) > 0 and all(len(row) == len(header) for row in body),
        f"{len(commas)} 行释义带半角逗号，列数 {sorted({len(row) for row in body})}",
    )
    report.check("CSV：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    page.close()


def test_feedback(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    page.fill("#wordSearch", "老虎")
    page.wait_for_timeout(500)
    card = page.locator("#searchResults .record-card").first
    record_id = card.get_attribute("data-record-id")
    link = card.locator(".record-report")
    href = link.get_attribute("href")
    parsed = urlparse(href)
    query = parse_qs(parsed.query)
    title = query["title"][0]
    body = query["body"][0]
    report.check(
        "反馈：链接指向仓库 Issue 预填页",
        parsed.scheme == "https" and parsed.netloc == "github.com"
        and parsed.path == "/longmaogithub/geoai-dialect-atlas/issues/new",
        href.split("?")[0],
    )
    report.check(
        "反馈：标题和正文带上记录编号、地点、词形、来源",
        record_id in body and "地点：" in body and "词形：" in body and "来源：" in body
        and card.locator("h4").inner_text().split(" · ")[0] in title,
        f"编号={record_id} 标题={title}",
    )
    report.check(
        "反馈：正文提示补充哪里不对、正确的是什么",
        "哪里不对：" in body and "正确的是什么：" in body,
        body.replace("\n", "｜")[:120],
    )
    report.check(
        "反馈：入口是小字链接，不占主操作位置",
        link.evaluate("node => node.tagName") == "A"
        and link.evaluate("node => getComputedStyle(node).borderTopWidth") == "0px"
        and link.inner_text().strip() == "资料有误",
        f"{link.inner_text().strip()}｜{link.evaluate('node => getComputedStyle(node).fontSize')}",
    )
    report.check("反馈：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    page.close()


def test_branch_filter(context, base, state, marks, report):
    """方言片 / 小片筛选：选项只列有调查点的层级，片可单独使用，选大区或区后收窄。"""
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_corpus(page)

    rows = expected.hierarchy(INDEX)
    branches = {row["branch"] for row in rows if row["branch"]}
    subs = {row["sub"] for row in rows if row["sub"]}

    values = page.locator("#branchFilter option").evaluate_all("ns => ns.map(n => n.value)")
    report.check(
        "方言片：选项只列有调查点的片",
        values[0] == "" and set(values[1:]) == branches,
        f"{len(values) - 1} 个片",
    )
    sub_values = page.locator("#subFilter option").evaluate_all("ns => ns.map(n => n.value)")
    report.check(
        "小片：选项只列有调查点的小片",
        sub_values[0] == "" and set(sub_values[1:]) == subs,
        f"{len(sub_values) - 1} 个小片",
    )
    labels = (page.locator('label[for="branchFilter"]').inner_text().strip(),
              page.locator('label[for="subFilter"]').inner_text().strip())
    report.check(
        "方言片：两个下拉的标签来自 site-copy.json",
        labels == (expected.copy_text("search.branchLabel"), expected.copy_text("search.subLabel")),
        "｜".join(labels),
    )

    branch = max(sorted(branches), key=lambda name: len(INDEX.search(branch=name)))
    page.select_option("#branchFilter", branch)
    total = int(page.locator("#searchCount").inner_text())
    report.check(
        "方言片：不选大区或区也能单独按片筛选",
        total == len(INDEX.search(branch=branch)) > 0,
        f"{branch} → {total} 条",
    )

    group = max(sorted({row["group"] for row in rows if row["branch"]}),
                key=lambda name: len(INDEX.search(group=name)))
    page.click("#clearSearch")
    page.select_option("#dialectFilter", group)
    narrowed = page.locator("#branchFilter option").evaluate_all("ns => ns.map(n => n.value)")
    report.check(
        "方言片：选大区后片选项收窄",
        set(narrowed[1:]) == {row["branch"] for row in rows if row["group"] == group and row["branch"]},
        f"{group} → {len(narrowed) - 1} 个片",
    )

    # 归一后 region 里已经没有片名，片名仍要能按文字搜到。
    page.click("#clearSearch")
    page.fill("#wordSearch", "广府片")
    page.wait_for_timeout(400)
    free_text = len(INDEX.search("广府片"))
    report.check(
        "方言片：片名仍可按文字检索",
        free_text > 0 and int(page.locator("#searchCount").inner_text()) == free_text,
        f"{free_text} 条",
    )
    report.check("方言片：全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                 "；".join(log["pageerrors"] + log["errors"])[:300])
    page.close()


def test_mobile(browser, base, state, marks, report):
    context = browser.new_context(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True)
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_idle(page)
    box = page.evaluate(
        """() => {
            const panel = document.getElementById('layerPanel');
            const panelRect = panel.getBoundingClientRect();
            const mapRect = document.getElementById('atlasMap').getBoundingClientRect();
            return {
                share: document.querySelectorAll('#copyLink, .share-link').length,
                panelBottom: panelRect.bottom,
                viewport: innerHeight,
                mapWidth: mapRect.width,
                viewportWidth: innerWidth
            };
        }"""
    )
    report.check(
        "移动端：图层面板不超出视口，地图仍占满宽度",
        box["share"] == 0 and box["panelBottom"] <= box["viewport"] and abs(box["mapWidth"] - box["viewportWidth"]) < 2,
        f"面板底 {box['panelBottom']:.0f}/{box['viewport']} 地图宽 {box['mapWidth']:.0f}",
    )
    page.fill("#wordSearch", "老虎")
    page.wait_for_timeout(400)
    report.check(
        "移动端：检索结果里的导出与反馈入口可用",
        page.locator("#exportCsv").is_visible() and page.locator(".record-report").first.is_visible(),
        f"导出按钮可见={page.locator('#exportCsv').is_visible()}",
    )
    report.check("移动端：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--headed", action="store_true")
    args = parser.parse_args()

    OUT.mkdir(parents=True, exist_ok=True)
    server, base = start_server()
    state = {"mode": "ok", "requests": []}
    marks = load_marks()
    report = Report()
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=not args.headed)
            context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
            try:
                test_deeplink(context, base, state, marks, report)
                test_export(context, base, state, marks, report)
                test_feedback(context, base, state, marks, report)
                test_branch_filter(context, base, state, marks, report)
            finally:
                context.close()
            test_mobile(browser, base, state, marks, report)
            browser.close()
    finally:
        server.shutdown()

    passed = sum(1 for row in report.rows if row[1])
    print(f"\n{passed}/{len(report.rows)} 项通过", flush=True)
    if report.failed:
        print("未通过：" + "；".join(name for name, _, _ in report.failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
