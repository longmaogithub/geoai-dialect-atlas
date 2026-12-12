#!/usr/bin/env python3
"""地图功能验证（桌面与手机视口）。

用法：
    C:\\Python\\python.exe tests/verify_map.py [--headed] [--skip-slow]

覆盖的内容：滚轮缩放与拖动、双指缩放与平移、全国/城区/街巷三个尺度、
点位与瓦片的叠加位置、点击资料点的气泡、五个时期切换、底图署名与切换、
断网和加载失败时的状态、从词语检索定位到地图。

瓦片请求全部由本脚本用生成的 SVG 瓦片应答，不访问任何在线底图服务。
SVG 瓦片在已知坐标处画一个黑色方块，用来核对资料点是否落在同一位置。
截图写入 output/map-verify/。
"""
import argparse
import functools
import http.server
import json
import math
import re
import sys
import threading
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

REPO = Path(__file__).resolve().parents[1]
OUT = REPO / "output" / "map-verify"
TILE_RE = re.compile(r"https://[^/]*tile\.(?:openstreetmap|opentopomap)\.org/\d+/\d+/\d+\.png")
TILE_PATH_RE = re.compile(r"^/(\d+)/(\d+)/(\d+)\.png$")

# 分散在不同区域的已知地点，用来核对投影和叠加位置。
# 坐标取自 OSM 对象（关系或路径的质心）或维基百科条目，不凭记忆填写。
LANDMARKS = [
    ("北京天安门广场", 116.3914409, 39.9027218),  # OSM relation/941596 质心
    ("上海外滩", 121.48716389, 31.23885556),  # 维基百科
    ("上海东方明珠塔", 121.49526, 31.2419),  # 维基百科
    ("广州塔", 113.3191477, 23.1090145),  # OSM way/584204634 质心
    ("成都天府广场", 104.0632990, 30.6598412),  # OSM way/1395271422 质心
    ("西安钟楼", 108.9423419, 34.2610119),  # OSM way/254488435 质心
    ("拉萨布达拉宫", 91.1169, 29.6578),  # 维基百科
    ("乌鲁木齐红山公园", 87.6013668, 43.8068750),  # OSM way/37417120 质心
    ("哈尔滨中央大街", 126.6127840, 45.7726889),  # OSM way/300842743 质心
    ("台北101", 121.56444444, 25.03361111),  # 维基百科
]

LEGACY_PAYLOAD = {
    "concepts": ["老虎", "茄子"],
    "eras": ["汉代", "近现代"],
    "records": [
        {
            "concept": "老虎", "form": "李父", "era": "汉代", "place": "陈、魏、宋、楚之间",
            "region": "中原至荆楚", "dialectGroup": "历史区域词", "longitude": 113.5, "latitude": 33.5,
            "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "虎，陈、魏、宋、楚之间或谓之李父。",
            "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高", "recordType": "历史文献",
        },
        {
            "concept": "茄子", "form": "落苏", "era": "近现代", "place": "苏州", "region": "江苏",
            "dialectGroup": "Wu", "longitude": 120.62, "latitude": 31.32, "reading": "loʔ səu",
            "source": "北京大学《汉语方言词汇》", "sourceDetail": "第 100 页",
            "sourceUrl": "https://doi.org/10.5281/zenodo.5119295", "recordType": "现代调查",
        },
    ],
}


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


def mercator_px(lon, lat, zoom):
    """Web 墨卡托的世界像素坐标，独立于 Leaflet 实现。"""
    size = 256 * 2 ** zoom
    x = (lon + 180.0) / 360.0 * size
    y = (1.0 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2.0 * size
    return x, y


def tile_of(lon, lat, zoom):
    x, y = mercator_px(lon, lat, zoom)
    return int(x // 256), int(y // 256), x % 256, y % 256


def tile_svg(z, x, y, marks):
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256">',
        '<rect width="256" height="256" fill="#f4f1e8"/>',
        '<rect x="0.5" y="0.5" width="255" height="255" fill="none" stroke="#9aa5a2"/>',
        f'<text x="8" y="20" font-size="13" fill="#55605d">{z}/{x}/{y}</text>',
    ]
    for lon, lat in marks:
        lx, ly = tile_of(lon, lat, z)[2:]
        if -8 <= lx <= 264 and -8 <= ly <= 264:
            parts.append(
                f'<rect x="{lx - 4:.2f}" y="{ly - 4:.2f}" width="8" height="8" fill="#000" stroke="#fff" stroke-width="1"/>'
            )
    parts.append("</svg>")
    return "".join(parts)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path.startswith("/favicon.ico"):
            self.send_response(204)
            self.end_headers()
            return
        return super().do_GET()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


def start_server():
    handler = functools.partial(QuietHandler, directory=str(REPO))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, f"http://127.0.0.1:{server.server_address[1]}"


def load_marks():
    marks = [(lon, lat) for _, lon, lat in LANDMARKS]
    payload = json.loads((REPO / "data" / "survey-supplement.json").read_text(encoding="utf-8"))
    for place in payload.get("places", []):
        if place.get("kind") != "survey":
            continue
        marks.append((place["longitude"], place["latitude"]))
    return marks


def make_tile_handler(state, marks):
    def handler(route):
        url = route.request.url
        parsed = urlparse(url)
        match = TILE_PATH_RE.match(parsed.path)
        if not match:
            route.abort()
            return
        z, x, y = (int(value) for value in match.groups())
        state["requests"].append((parsed.hostname, z, x, y))
        mode = state["mode"]
        if mode == "hang":
            # 先挂起请求，测试结束前再补发，用来模拟“迟迟不返回、后来才返回”的服务。
            state.setdefault("pending", []).append((route, z, x, y))
            return
        if mode == "fail":
            route.abort("failed")
            return
        route.fulfill(status=200, content_type="image/svg+xml", body=tile_svg(z, x, y, marks))
    return handler


def attach_error_log(page):
    log = {"errors": [], "pageerrors": []}
    page.on("console", lambda msg: log["errors"].append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: log["pageerrors"].append(str(err)))
    return log


def wait_idle(page, timeout=8000):
    page.wait_for_timeout(150)
    return page.evaluate(
        """(timeout) => new Promise(resolve => {
            const map = window.atlasMap && window.atlasMap.map;
            if (!map) { resolve(false); return; }
            if (!map._loading) { resolve(true); return; }
            let done = false;
            const finish = () => { if (done) return; done = true; map.off('idle', finish); resolve(true); };
            map.on('idle', finish);
            setTimeout(finish, timeout);
        })""",
        timeout,
    )


def wait_points(page, timeout=20000):
    page.wait_for_function("() => window.atlasMap && window.atlasMap.points.length > 0", timeout=timeout)


def map_state(page):
    return page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            const c = map.getCenter();
            return { zoom: map.getZoom(), lat: c.lat, lng: c.lng, level: window.atlasMap.level,
                     width: map.getSize().x, height: map.getSize().y };
        }"""
    )


def map_box(page):
    return page.locator("#atlasMap").bounding_box()


def point_selector(name):
    return f'.evidence-dot[aria-label^="{name}，"]'


def loaded_tiles(page):
    return page.evaluate(
        """() => [...document.querySelectorAll('.leaflet-tile-loaded')].map(img => {
            const m = img.src.match(/\\/(\\d+)\\/(\\d+)\\/(\\d+)\\.png$/);
            const r = img.getBoundingClientRect();
            return { z: m ? +m[1] : null, host: new URL(img.src).hostname, width: r.width, height: r.height };
        })"""
    )


def popup_text(page):
    return page.evaluate(
        """() => {
            const node = document.querySelector('.leaflet-popup-content .point-popup');
            if (!node) return null;
            return {
                text: node.innerText,
                kind: node.dataset.kind,
                links: [...node.querySelectorAll('a')].map(a => a.href),
                focused: [...node.querySelectorAll('li.is-focus')].map(li => li.innerText),
                rows: [...node.querySelectorAll('dt')].map(dt => dt.textContent)
            };
        }"""
    )


def click_point(page, name):
    locator = page.locator(point_selector(name))
    try:
        locator.click(timeout=4000)
    except Exception:
        locator.click(timeout=4000, force=True)
    page.wait_for_selector(".leaflet-popup-content .point-popup", timeout=5000)
    wait_idle(page)
    page.wait_for_timeout(500)


def open_page(context, base, state, marks, json_mode="file", block_leaflet=False):
    page = context.new_page()
    log = attach_error_log(page)
    page.route(TILE_RE, make_tile_handler(state, marks))
    if json_mode == "fail":
        page.route("**/data/lexicon-records.json", lambda route: route.fulfill(status=500, body="fail"))
    elif json_mode == "legacy":
        page.route(
            "**/data/lexicon-records.json",
            lambda route: route.fulfill(status=200, content_type="application/json", body=json.dumps(LEGACY_PAYLOAD, ensure_ascii=False)),
        )
    if block_leaflet:
        page.route("**/vendor/leaflet/leaflet.js", lambda route: route.abort())
    # 瓦片一直不返回时页面的 load 事件不会触发，所以只等 DOM 就绪。
    page.goto(base, wait_until="domcontentloaded")
    return page, log


# ---------------------------------------------------------------- 桌面

def test_desktop(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_idle(page)

    info = page.evaluate(
        """() => {
            const attr = document.querySelector('.leaflet-control-attribution');
            const rect = attr.getBoundingClientRect();
            return {
                hasL: !!window.L, version: window.L && window.L.version,
                tiles: document.querySelectorAll('.leaflet-tile-loaded').length,
                regions: document.querySelectorAll('.region-shape').length,
                transitions: document.querySelectorAll('.contact-shape.contact-band').length,
                lines: document.querySelectorAll('.contact-shape.contact-line').length,
                legacy: document.querySelectorAll('.transition-line').length,
                migrations: document.querySelectorAll('.migration-line').length,
                arrows: document.querySelectorAll('.migration-arrow').length,
                dots: document.querySelectorAll('.evidence-dot').length,
                points: window.atlasMap.points,
                level: window.atlasMap.level,
                zoomText: document.getElementById('zoomState').textContent,
                precision: document.getElementById('precisionText').textContent,
                attribution: attr.innerText,
                attributionLinks: [...attr.querySelectorAll('a')].map(a => a.href),
                attributionRect: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
                scale: (document.querySelector('.leaflet-control-scale-line') || {}).textContent || '',
                legendPoints: document.getElementById('legendPoints').innerText,
                viewport: { w: innerWidth, h: innerHeight }
            };
        }"""
    )
    report.check("桌面：Leaflet 引擎载入", info["hasL"], f"Leaflet {info['version']}")
    report.check("桌面：底图瓦片载入", info["tiles"] > 0, f"{info['tiles']} 张已载入瓦片")
    report.check(
        "桌面：近现代显示区域和交界调查，不混入历史迁徙线",
        info["level"] == "nation" and info["regions"] == 10 and info["transitions"] == 1 and info["lines"] == 1 and not info["legacy"] and info["migrations"] == 0 and info["arrows"] == 0,
        f"level={info['level']} 区域={info['regions']} 接触带={info['transitions']} 迁徙={info['migrations']} 箭头={info['arrows']}",
    )
    report.check("桌面：尺度标签与说明", info["zoomText"].startswith("全国") and "资料点" in info["precision"], f"{info['zoomText']}｜{info['precision']}")
    kinds = [point["kind"] for point in info["points"]]
    report.check(
        "桌面：资料点数量与标记一致",
        info["dots"] == len(info["points"]) and kinds.count("survey") == 25 and kinds.count("historical") == 0,
        f"共 {len(info['points'])} 个，调查点 {kinds.count('survey')}，历史资料点 {kinds.count('historical')}",
    )
    report.check(
        "桌面：底图署名可见且含版权链接",
        "OpenStreetMap" in info["attribution"]
        and "https://www.openstreetmap.org/copyright" in info["attributionLinks"]
        and info["attributionRect"]["right"] <= info["viewport"]["w"] + 1
        and info["attributionRect"]["bottom"] <= info["viewport"]["h"] + 1
        and info["attributionRect"]["right"] - info["attributionRect"]["left"] > 0,
        info["attribution"].replace("\n", " "),
    )
    report.check("桌面：比例尺显示公制", re.match(r"^\d+ (km|m)$", info["scale"]) is not None, info["scale"])
    report.check("桌面：图例区分调查点与历史资料点", "现代调查点 25 个" in info["legendPoints"] and "历史" not in info["legendPoints"], info["legendPoints"].replace("\n", "｜"))

    # 标签互不重叠
    rects = page.evaluate(
        """() => [...document.querySelectorAll('.leaflet-tooltip.region-label')]
            .filter(node => node.offsetParent !== null)
            .map(node => { const r = node.getBoundingClientRect(); return { text: node.textContent, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })"""
    )
    overlaps = []
    for i in range(len(rects)):
        for j in range(i + 1, len(rects)):
            a, b = rects[i], rects[j]
            if a["left"] < b["right"] and a["right"] > b["left"] and a["top"] < b["bottom"] and a["bottom"] > b["top"]:
                overlaps.append(f"{a['text']}×{b['text']}")
    report.check("桌面：区域名称互不重叠", len(rects) == 10 and not overlaps, "、".join(overlaps) or f"{len(rects)} 个标签")
    page.screenshot(path=str(OUT / "desktop-nation.png"))

    # 滚轮缩放（连续）
    box = map_box(page)
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
    page.mouse.move(cx, cy)
    before = map_state(page)
    page.mouse.wheel(0, -100)
    page.wait_for_timeout(700)
    wait_idle(page)
    up = map_state(page)
    page.mouse.wheel(0, -100)
    page.wait_for_timeout(700)
    wait_idle(page)
    up2 = map_state(page)
    page.mouse.wheel(0, 100)
    page.wait_for_timeout(700)
    wait_idle(page)
    down = map_state(page)
    fractional = abs(up2["zoom"] - round(up2["zoom"])) > 0.01
    report.check(
        "桌面：滚轮连续缩放",
        up["zoom"] > before["zoom"] + 0.25 and up2["zoom"] > up["zoom"] + 0.25 and down["zoom"] < up2["zoom"] - 0.25 and fractional,
        f"{before['zoom']:.2f} → {up['zoom']:.2f} → {up2['zoom']:.2f} → {down['zoom']:.2f}",
    )

    # 拖动：按下处的地物在松开时仍在光标下
    anchor = page.evaluate(
        """([x, y]) => {
            const map = window.atlasMap.map;
            const ll = map.containerPointToLatLng([x, y]);
            return { lat: ll.lat, lng: ll.lng, zoom: map.getZoom() };
        }""",
        [box["width"] / 2, box["height"] / 2],
    )
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx - 140, cy + 70, steps=10)
    page.wait_for_timeout(500)
    page.mouse.up()
    page.wait_for_timeout(300)
    wait_idle(page)
    moved = page.evaluate(
        """([lat, lng]) => {
            const map = window.atlasMap.map;
            const p = map.latLngToContainerPoint([lat, lng]);
            return { x: p.x, y: p.y, zoom: map.getZoom() };
        }""",
        [anchor["lat"], anchor["lng"]],
    )
    report.check(
        "桌面：拖动平移且比例尺不变",
        abs(moved["x"] - (box["width"] / 2 - 140)) < 2 and abs(moved["y"] - (box["height"] / 2 + 70)) < 2 and abs(moved["zoom"] - anchor["zoom"]) < 1e-9,
        f"地物位移 ({moved['x'] - box['width'] / 2:.1f}, {moved['y'] - box['height'] / 2:.1f})，期望 (-140, 70)",
    )

    # 三个尺度
    suzhou = next(point for point in info["points"] if point["name"] == "苏州")
    level_rows = []
    level_ok = True
    for zoom, level in [(5, "nation"), (11, "city"), (16, "street")]:
        page.evaluate("([lat, lng, z]) => { window.atlasMap.map.setView([lat, lng], z, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"], zoom])
        wait_idle(page)
        page.wait_for_timeout(450)
        detail = page.evaluate(
            """() => {
                const shown = selector => [...document.querySelectorAll(selector)]
                    .filter(node => getComputedStyle(node).display !== 'none').length;
                return {
                    level: window.atlasMap.level,
                    regions: shown('.region-shape'),
                    lines: shown('.transition-line, .migration-line'),
                    labels: shown('.leaflet-tooltip.point-label'),
                    labelsTotal: document.querySelectorAll('.leaflet-tooltip.point-label').length,
                    zoomText: document.getElementById('zoomState').textContent,
                    precision: document.getElementById('precisionText').textContent
                };
            }"""
        )
        tiles = loaded_tiles(page)
        zs = sorted({tile["z"] for tile in tiles})
        expected = {
            "nation": detail["regions"] > 0 and detail["lines"] == 0 and detail["labels"] == 0,
            "city": detail["regions"] == 0 and detail["lines"] == 0 and detail["labels"] > 0,
            "street": detail["regions"] == 0 and detail["lines"] == 0 and detail["labels"] > 0,
        }[level]
        ok = detail["level"] == level and expected and zs == [zoom] and detail["zoomText"].startswith({"nation": "全国", "city": "城区", "street": "街巷"}[level])
        level_ok = level_ok and ok
        level_rows.append(f"z{zoom} {detail['level']} 区域{detail['regions']} 线{detail['lines']} 点名{detail['labels']} 瓦片{zs}")
        page.screenshot(path=str(OUT / f"desktop-{level}.png"))
    report.check("桌面：全国/城区/街巷三个尺度按需加载不同细节", level_ok, "；".join(level_rows))
    requested = sorted({z for host, z, _, _ in state["requests"] if host.endswith("openstreetmap.org")})
    report.check("桌面：不同尺度请求不同级别的瓦片", {5, 11, 16}.issubset(set(requested)), f"已请求级别 {requested}")

    # 点击调查点
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 11, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"]])
    wait_idle(page)
    click_point(page, "苏州")
    survey = popup_text(page)
    report.check(
        "桌面：点击调查点显示地名、时期、来源",
        survey is not None
        and "苏州" in survey["text"]
        and "现代调查点" in survey["text"]
        and "近现代" in survey["text"]
        and "1950年代调查" in survey["text"]
        and "吴语" in survey["text"]
        and "汉语方言词汇" in survey["text"]
        and "1964" in survey["text"]
        and "WGS84" in survey["text"]
        and "底图地名为现代名称。" in survey["text"]
        and any("doi.org" in link for link in survey["links"]),
        (survey["text"].replace("\n", "｜")[:120] if survey else "没有气泡"),
    )
    page.screenshot(path=str(OUT / "desktop-popup-survey.png"))
    page.keyboard.press("Escape")
    page.evaluate("() => { window.atlasMap.map.closePopup(); }")

    # 广域记录不再使用中心点。按城址点击长安。
    page.evaluate("atlasMap.setEra(0)")
    page.evaluate("() => { window.atlasMap.map.setView([34.32, 108.89], 7, { animate: false }); }")
    wait_idle(page)
    click_point(page, "长安")
    historical = popup_text(page)
    report.check(
        "桌面：历史资料点与底图地名区分",
        historical is not None
        and historical["kind"] == "historical"
        and "城址级示意" in historical["text"]
        and "汉代" in historical["text"]
        and "班固《汉书》" in historical["text"]
        and "示意" in historical["text"]
        and "底图为现代地名" in historical["text"],
        (historical["text"].replace("\n", "｜")[:120] if historical else "没有气泡"),
    )
    page.screenshot(path=str(OUT / "desktop-popup-historical.png"))

    # 切换五个时期
    before = map_state(page)
    era_rows = []
    era_ok = True
    expected_regions = [2, 2, 3, 2, 10]
    for index in range(5):
        page.locator(".timeline button").nth(index).click()
        page.wait_for_timeout(120)
        after = map_state(page)
        detail = page.evaluate(
            """() => ({
                title: document.getElementById('eraTitle').textContent,
                regions: document.querySelectorAll('.region-shape').length,
                current: document.querySelectorAll('.evidence-dot.is-current').length,
                legend: document.querySelectorAll('#legend .legend-item, #legend .history-region').length
            })"""
        )
        era_name = ["汉代", "魏晋南北朝", "宋代", "明清", "近现代"][index]
        expected_current = [1, 2, 1, 1, 25][index]
        ok = (
            abs(after["zoom"] - before["zoom"]) < 1e-9
            and abs(after["lat"] - before["lat"]) < 1e-9
            and abs(after["lng"] - before["lng"]) < 1e-9
            and detail["title"] == era_name
            and detail["regions"] == expected_regions[index]
            and detail["legend"] == expected_regions[index]
            and detail["current"] == expected_current
        )
        era_ok = era_ok and ok
        era_rows.append(
            f"{era_name} 区域{detail['regions']} 图例{detail['legend']} 当期资料点{detail['current']}/{expected_current} "
            f"Δ中心({after['lat'] - before['lat']:.2e},{after['lng'] - before['lng']:.2e}) Δ缩放{after['zoom'] - before['zoom']:.2e}"
            + ("" if ok else " ✗")
        )
    report.check("桌面：切换五个时期保持中心与比例尺", era_ok, "；".join(era_rows))

    # 投影与叠加位置
    proj = page.evaluate(
        """(points) => points.map(([lat, lng, z]) => { const p = window.atlasMap.map.project([lat, lng], z); return [p.x, p.y]; })""",
        [[lat, lon, z] for _, lon, lat in LANDMARKS for z in (4, 11, 19)],
    )
    worst = 0.0
    index = 0
    for _, lon, lat in LANDMARKS:
        for z in (4, 11, 19):
            ex, ey = mercator_px(lon, lat, z)
            worst = max(worst, abs(proj[index][0] - ex), abs(proj[index][1] - ey))
            index += 1
    report.check("桌面：引擎投影与独立的 Web 墨卡托公式一致", worst < 1e-6, f"最大偏差 {worst:.2e} 像素")

    follow_rows = []
    follow_ok = True
    checked = 0
    for name in ["北京", "苏州", "广州", "成都", "福州", "济南"]:
        point = next(item for item in info["points"] if item["name"] == name)
        for zoom in (5, 11, 16, 19):
            tx, ty, lx, ly = tile_of(point["longitude"], point["latitude"], zoom)
            if not (8 <= lx <= 248 and 8 <= ly <= 248):
                continue
            page.evaluate("([lat, lng, z]) => { window.atlasMap.map.setView([lat, lng], z, { animate: false }); }", [point["latitude"], point["longitude"], zoom])
            wait_idle(page)
            page.wait_for_timeout(250)
            measured = page.evaluate(
                """([selector, lat, lng, z, x, y]) => {
                    const img = document.querySelector(`.leaflet-tile-loaded[src$="/${z}/${x}/${y}.png"]`);
                    const dot = document.querySelector(selector);
                    if (!img || !dot) return null;
                    const r = img.getBoundingClientRect();
                    const d = dot.getBoundingClientRect();
                    const box = document.getElementById('atlasMap').getBoundingClientRect();
                    const p = window.atlasMap.map.latLngToContainerPoint([lat, lng]);
                    return { tileLeft: r.left, tileTop: r.top, tileWidth: r.width, tileHeight: r.height,
                             dotX: d.left + d.width / 2, dotY: d.top + d.height / 2,
                             projX: box.left + p.x, projY: box.top + p.y };
                }""",
                [point_selector(name), point["latitude"], point["longitude"], zoom, tx, ty],
            )
            if measured is None:
                follow_ok = False
                follow_rows.append(f"{name} z{zoom} 缺少瓦片或标记")
                continue
            square_x = measured["tileLeft"] + lx * measured["tileWidth"] / 256
            square_y = measured["tileTop"] + ly * measured["tileHeight"] / 256
            error = max(abs(square_x - measured["dotX"]), abs(square_y - measured["dotY"]))
            proj_error = max(abs(square_x - measured["projX"]), abs(square_y - measured["projY"]))
            checked += 1
            if error > 1.5 or proj_error > 1.5:
                follow_ok = False
                follow_rows.append(f"{name} z{zoom} 偏差 {error:.2f}/{proj_error:.2f}px")
    report.check("桌面：缩放时资料点跟随瓦片地物", follow_ok and checked >= 12, "；".join(follow_rows) or f"核对 {checked} 组，最大偏差在 1.5 像素内")

    # 从词语检索定位到地图
    page.evaluate("() => { window.atlasMap.map.setView([35, 105], 4.5, { animate: false }); }")
    page.fill("#wordSearch", "苏州 茄子")
    page.wait_for_function("() => document.querySelectorAll('.record-card').length > 0", timeout=15000)
    first_card = page.locator(".record-card").first.inner_text()
    page.locator(".record-card .record-actions button").first.click()
    page.wait_for_timeout(2200)
    wait_idle(page)
    focused = map_state(page)
    focus_popup = popup_text(page)
    pin = page.evaluate("() => [...document.querySelectorAll('.leaflet-tooltip.search-pin-label')].map(n => n.textContent)")
    report.check(
        "桌面：从词语检索定位到地图并高亮该记录",
        focused["zoom"] >= 13
        and focus_popup is not None
        and len(focus_popup["focused"]) == 1
        and len(pin) == 1
        and focus_popup["focused"][0].split("\n")[0] in first_card,
        f"z={focused['zoom']:.1f} 气泡={focus_popup['focused'] if focus_popup else None} 标记={pin}",
    )
    page.screenshot(path=str(OUT / "desktop-focus-record.png"))
    page.evaluate("() => { window.atlasMap.map.closePopup(); }")
    page.wait_for_timeout(200)
    pin_after = page.evaluate("() => document.querySelectorAll('.leaflet-tooltip.search-pin-label').length")
    report.check("桌面：关闭气泡后定位标记消失", pin_after == 0)

    # 底图切换与署名
    page.evaluate("() => { window.atlasMap.map.setView([39.9, 116.4], 12, { animate: false }); }")
    wait_idle(page)
    page.click("#basemapSwitcher button[data-basemap='topo']")
    wait_idle(page)
    page.wait_for_timeout(300)
    topo = page.evaluate(
        """() => ({
            attribution: document.querySelector('.leaflet-control-attribution').innerText,
            links: [...document.querySelectorAll('.leaflet-control-attribution a')].map(a => a.href),
            caption: document.getElementById('basemapCaption').textContent,
            checked: [...document.querySelectorAll('#basemapSwitcher button')].map(b => [b.dataset.basemap, b.getAttribute('aria-checked')]),
            statusHidden: document.getElementById('basemapStatus').hidden
        })"""
    )
    topo_hosts = {host for host, _, _, _ in state["requests"] if "opentopomap" in host}
    report.check(
        "桌面：切换地形底图并保留来源标识",
        "OpenTopoMap" in topo["attribution"]
        and "CC-BY-SA" in topo["attribution"]
        and "OpenStreetMap" in topo["attribution"]
        and "https://opentopomap.org/" in topo["links"]
        and "https://www.openstreetmap.org/copyright" in topo["links"]
        and "OpenTopoMap" in topo["caption"]
        and topo["checked"] == [["osm", "false"], ["topo", "true"]]
        and bool(topo_hosts)
        and topo["statusHidden"],
        topo["attribution"].replace("\n", " "),
    )
    page.evaluate("() => { window.atlasMap.map.setZoom(18, { animate: false }); }")
    wait_idle(page)
    page.wait_for_timeout(300)
    overzoom = sorted({tile["z"] for tile in loaded_tiles(page)})
    report.check("桌面：地形底图超过原生级别时放大显示", overzoom == [17], f"z18 使用瓦片级别 {overzoom}")
    page.screenshot(path=str(OUT / "desktop-topo.png"))
    page.click("#basemapSwitcher button[data-basemap='osm']")
    wait_idle(page)

    # 加载失败与重试
    log["errors"].clear()
    state["mode"] = "fail"
    beijing = next(point for point in info["points"] if point["name"] == "北京")
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 13, { animate: false }); }", [beijing["latitude"], beijing["longitude"]])
    page.wait_for_function("() => !document.getElementById('basemapStatus').hidden", timeout=10000)
    failed = page.evaluate(
        """() => ({
            text: document.getElementById('basemapStatus').innerText,
            hidden: document.getElementById('basemapStatus').hidden,
            failedClass: document.getElementById('mapShell').classList.contains('basemap-failed'),
            buttons: [...document.querySelectorAll('#basemapStatus button')].map(b => b.textContent)
        })"""
    )
    report.check(
        "桌面：底图加载失败时显示可识别状态",
        not failed["hidden"] and "底图加载失败" in failed["text"] and failed["failedClass"] and "重试" in failed["buttons"],
        failed["text"].replace("\n", "｜"),
    )
    page.screenshot(path=str(OUT / "desktop-basemap-failed.png"))
    click_point(page, "北京")
    offline_popup = popup_text(page)
    report.check("桌面：底图失败时资料点仍可查看", offline_popup is not None and "北京" in offline_popup["text"])
    page.evaluate("() => { window.atlasMap.map.closePopup(); }")
    state["mode"] = "ok"
    page.click("#basemapStatus button:has-text('重试')")
    wait_idle(page)
    page.wait_for_timeout(300)
    recovered = page.evaluate(
        """() => ({ hidden: document.getElementById('basemapStatus').hidden, tiles: document.querySelectorAll('.leaflet-tile-loaded').length })"""
    )
    report.check("桌面：重试后底图恢复", recovered["hidden"] and recovered["tiles"] > 0, f"{recovered['tiles']} 张瓦片")
    log["errors"].clear()

    # 断网与恢复
    context.set_offline(True)
    page.evaluate("() => window.dispatchEvent(new Event('offline'))")
    offline = page.evaluate(
        """() => ({ text: document.getElementById('basemapStatus').innerText, hidden: document.getElementById('basemapStatus').hidden })"""
    )
    report.check("桌面：断网时显示离线状态", not offline["hidden"] and "离线" in offline["text"], offline["text"].replace("\n", "｜"))
    page.screenshot(path=str(OUT / "desktop-offline.png"))
    context.set_offline(False)
    page.evaluate("() => window.dispatchEvent(new Event('online'))")
    wait_idle(page)
    page.wait_for_timeout(300)
    online = page.evaluate("() => document.getElementById('basemapStatus').hidden")
    report.check("桌面：恢复联网后状态消失", online)

    report.check("桌面：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    page.close()


def test_timeout(context, base, state, marks, report):
    state["mode"] = "hang"
    page, log = open_page(context, base, state, marks)
    try:
        wait_points(page)
        page.wait_for_function(
            "() => !document.getElementById('basemapStatus').hidden && document.getElementById('basemapStatus').innerText.includes('超时')",
            timeout=20000,
        )
        text = page.evaluate("() => document.getElementById('basemapStatus').innerText")
        report.check("桌面：底图迟迟不返回时显示超时状态", "底图加载超时" in text, text.replace("\n", "｜"))
        # 补发挂起的瓦片：超时提示应当随瓦片载入自动消失。
        for route, z, x, y in state.pop("pending", []):
            route.fulfill(status=200, content_type="image/svg+xml", body=tile_svg(z, x, y, marks))
        recovered = page.wait_for_function("() => document.getElementById('basemapStatus').hidden", timeout=8000)
        report.check(
            "桌面：超时后瓦片返回时提示自动消失",
            bool(recovered) and page.evaluate("() => document.querySelectorAll('.leaflet-tile-loaded').length") > 0,
        )
        report.check("桌面：超时状态下没有脚本错误", not log["pageerrors"], "；".join(log["pageerrors"])[:200])
    finally:
        state["mode"] = "ok"
        page.close()


def test_engine_missing(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks, block_leaflet=True)
    try:
        page.wait_for_function("() => !document.getElementById('basemapStatus').hidden", timeout=10000)
        text = page.evaluate("() => document.getElementById('basemapStatus').innerText")
        page.fill("#wordSearch", "茄子")
        cards = page.wait_for_function("() => document.querySelectorAll('.record-card').length > 0", timeout=15000)
        report.check("桌面：地图引擎缺失时给出提示且检索仍可用", "地图引擎没有载入" in text and bool(cards), text.replace("\n", "｜"))
        report.check("桌面：引擎缺失时没有脚本错误", not log["pageerrors"], "；".join(log["pageerrors"])[:200])
    finally:
        page.close()


def test_data_missing(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks, json_mode="fail")
    try:
        page.wait_for_function("() => !document.getElementById('basemapStatus').hidden", timeout=10000)
        detail = page.evaluate(
            """() => ({
                text: document.getElementById('basemapStatus').innerText,
                regions: document.querySelectorAll('.region-shape').length,
                dots: document.querySelectorAll('.evidence-dot').length
            })"""
        )
        report.check(
            "桌面：资料点数据缺失时给出提示且区域仍显示",
            "资料点没有载入" in detail["text"] and detail["regions"] == 10 and detail["dots"] == 0,
            detail["text"].replace("\n", "｜"),
        )
        report.check("桌面：资料点数据缺失时没有脚本错误", not log["pageerrors"], "；".join(log["pageerrors"])[:200])
    finally:
        page.close()


def test_legacy(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks, json_mode="legacy")
    try:
        wait_points(page)
        wait_idle(page)
        points = page.evaluate("() => window.atlasMap.points")
        names = {point["name"] for point in points}
        page.evaluate("() => { window.atlasMap.map.setView([31.32, 120.62], 11, { animate: false }); }")
        wait_idle(page)
        click_point(page, "苏州")
        survey = popup_text(page)
        page.evaluate("() => { window.atlasMap.map.closePopup(); }")
        page.evaluate("() => { window.atlasMap.map.setView([33.5, 113.5], 7, { animate: false }); }")
        wait_idle(page)
        page.evaluate("record => atlasMap.focusRecord(record)", LEGACY_PAYLOAD["records"][0])
        historical = popup_text(page)
        report.check(
            "桌面：兼容旧版词表数据",
            names == {"苏州"} and page.locator("#atlasMap .history-area[data-history=han-chen]").count() == 1
            and survey is not None
            and "落苏" in survey["text"]
            and "北京大学《汉语方言词汇》" in survey["text"]
            and historical is not None
            and historical["kind"] == "historical"
            and "扬雄《方言》卷八" in historical["text"] and "李父" in historical["text"],
            f"{len(points)} 个资料点",
        )
        report.check("桌面：旧版数据下没有脚本错误", not log["pageerrors"], "；".join(log["pageerrors"])[:200])
    finally:
        page.close()


# ---------------------------------------------------------------- 手机

def dispatch_touch(client, kind, points):
    client.send(
        "Input.dispatchTouchEvent",
        {"type": kind, "touchPoints": [{"x": x, "y": y, "id": index + 1} for index, (x, y) in enumerate(points)]},
    )


def test_mobile(browser, base, state, marks, report):
    context = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=3,
        is_mobile=True,
        has_touch=True,
        user_agent="Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    )
    page, log = open_page(context, base, state, marks)
    client = context.new_cdp_session(page)
    client.send("Emulation.setTouchEmulationEnabled", {"enabled": True, "maxTouchPoints": 5})
    wait_points(page)
    wait_idle(page)

    home = page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            const size = map.getSize();
            const outside = window.atlasMap.points.filter(p => {
                const c = map.latLngToContainerPoint([p.latitude, p.longitude]);
                return c.x < 0 || c.y < 0 || c.x > size.x || c.y > size.y;
            }).map(p => p.name);
            return { level: window.atlasMap.level, zoom: map.getZoom(), width: size.x, height: size.y, outside,
                     scrollY: window.scrollY, touch: window.atlasMap.map.options.touchZoom !== false };
        }"""
    )
    report.check(
        "手机：全国视图完整显示全部资料点",
        home["level"] == "nation" and not home["outside"] and home["touch"],
        f"z={home['zoom']:.2f} 视口 {home['width']}×{home['height']}",
    )
    page.screenshot(path=str(OUT / "mobile-nation.png"))

    # 手机上地图在首屏下方，先把地图滚到视口中央再做手势，坐标才落在可见区域内。
    page.evaluate("() => document.getElementById('atlasMap').scrollIntoView({ block: 'center', behavior: 'instant' })")
    page.wait_for_timeout(300)
    scroll_before = page.evaluate("() => window.scrollY")
    box = map_box(page)
    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2

    # 双指捏合放大
    before = page.evaluate(
        """([x, y]) => {
            const map = window.atlasMap.map;
            const ll = map.containerPointToLatLng([x, y]);
            return { zoom: map.getZoom(), lat: ll.lat, lng: ll.lng };
        }""",
        [box["width"] / 2, box["height"] / 2],
    )
    dispatch_touch(client, "touchStart", [(cx - 40, cy), (cx + 40, cy)])
    for step in range(1, 9):
        dispatch_touch(client, "touchMove", [(cx - 40 - step * 8, cy), (cx + 40 + step * 8, cy)])
        page.wait_for_timeout(16)
    dispatch_touch(client, "touchEnd", [])
    page.wait_for_timeout(700)
    wait_idle(page)
    pinched = page.evaluate(
        """([lat, lng, x, y]) => {
            const map = window.atlasMap.map;
            const p = map.latLngToContainerPoint([lat, lng]);
            return { zoom: map.getZoom(), scrollY: window.scrollY, dx: p.x - x, dy: p.y - y };
        }""",
        [before["lat"], before["lng"], box["width"] / 2, box["height"] / 2],
    )
    report.check(
        "手机：双指缩放",
        pinched["zoom"] > before["zoom"] + 0.8 and abs(pinched["dx"]) < 6 and abs(pinched["dy"]) < 6 and pinched["scrollY"] == scroll_before,
        f"z {before['zoom']:.2f} → {pinched['zoom']:.2f}，捏合中心偏移 ({pinched['dx']:.1f}, {pinched['dy']:.1f})，页面滚动 {pinched['scrollY']}",
    )

    # 单指平移
    anchor = page.evaluate(
        """([x, y]) => {
            const map = window.atlasMap.map;
            const ll = map.containerPointToLatLng([x, y]);
            return { lat: ll.lat, lng: ll.lng, zoom: map.getZoom() };
        }""",
        [box["width"] / 2, box["height"] / 2],
    )
    dispatch_touch(client, "touchStart", [(cx, cy)])
    for step in range(1, 9):
        dispatch_touch(client, "touchMove", [(cx + step * 9, cy + step * 5)])
        page.wait_for_timeout(16)
    page.wait_for_timeout(400)
    dispatch_touch(client, "touchEnd", [])
    page.wait_for_timeout(500)
    wait_idle(page)
    moved = page.evaluate(
        """([lat, lng]) => {
            const map = window.atlasMap.map;
            const p = map.latLngToContainerPoint([lat, lng]);
            return { x: p.x, y: p.y, zoom: map.getZoom(), scrollY: window.scrollY };
        }""",
        [anchor["lat"], anchor["lng"]],
    )
    report.check(
        "手机：单指平移",
        abs(moved["x"] - (box["width"] / 2 + 72)) < 3 and abs(moved["y"] - (box["height"] / 2 + 40)) < 3 and abs(moved["zoom"] - anchor["zoom"]) < 1e-9 and moved["scrollY"] == scroll_before,
        f"地物位移 ({moved['x'] - box['width'] / 2:.1f}, {moved['y'] - box['height'] / 2:.1f})，期望 (72, 40)",
    )

    # 三个尺度
    suzhou = next(point for point in page.evaluate("() => window.atlasMap.points") if point["name"] == "苏州")
    rows = []
    ok_all = True
    for zoom, level in [(11, "city"), (16, "street")]:
        page.evaluate("([lat, lng, z]) => { window.atlasMap.map.setView([lat, lng], z, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"], zoom])
        wait_idle(page)
        page.wait_for_timeout(450)
        detail = page.evaluate(
            """() => {
                const shown = selector => [...document.querySelectorAll(selector)].filter(n => getComputedStyle(n).display !== 'none').length;
                return { level: window.atlasMap.level, regions: shown('.region-shape'), labels: shown('.leaflet-tooltip.point-label') };
            }"""
        )
        zs = sorted({tile["z"] for tile in loaded_tiles(page)})
        ok = detail["level"] == level and detail["regions"] == 0 and detail["labels"] > 0 and zs == [zoom]
        ok_all = ok_all and ok
        rows.append(f"z{zoom} {detail['level']} 区域{detail['regions']} 点名{detail['labels']} 瓦片{zs}")
        page.screenshot(path=str(OUT / f"mobile-{level}.png"))
    report.check("手机：城区与街巷尺度显示不同细节", ok_all, "；".join(rows))

    # 点按资料点
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 12, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"]])
    wait_idle(page)
    page.tap(point_selector("苏州"), timeout=8000)
    page.wait_for_selector(".leaflet-popup-content .point-popup", timeout=5000)
    page.wait_for_timeout(400)
    tapped = popup_text(page)
    report.check("手机：点按调查点显示气泡", tapped is not None and "苏州" in tapped["text"] and "WGS84" in tapped["text"])
    page.screenshot(path=str(OUT / "mobile-popup.png"))

    report.check("手机：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--headed", action="store_true")
    parser.add_argument("--skip-slow", action="store_true", help="跳过需要等待 12 秒的超时测试")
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
                test_desktop(context, base, state, marks, report)
                test_engine_missing(context, base, state, marks, report)
                test_data_missing(context, base, state, marks, report)
                test_legacy(context, base, state, marks, report)
                if not args.skip_slow:
                    test_timeout(context, base, state, marks, report)
            finally:
                context.close()
            test_mobile(browser, base, state, marks, report)
            browser.close()
    finally:
        server.shutdown()

    passed = sum(1 for row in report.rows if row[1])
    print(f"\n{passed}/{len(report.rows)} 项通过；截图在 {OUT}", flush=True)
    if report.failed:
        print("未通过：" + "；".join(name for name, _, _ in report.failed))
        sys.exit(1)


if __name__ == "__main__":
    main()
