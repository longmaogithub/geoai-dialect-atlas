#!/usr/bin/env python3
"""地图功能验证（桌面与手机视口）。

用法：
    C:\\Python\\python.exe tests/verify_map.py [--headed] [--skip-slow]

覆盖的内容：滚轮缩放与拖动、双指缩放与平移、全国/城区/街巷三个尺度、
点位与高德视野的叠加位置、点击资料点的气泡、离散时间轴 11 个年代切换、底图署名和唯一性、
断网和加载失败时的状态、从词语检索定位到地图。

以本地 JS API 测试替身模拟高德视野，核对视野参数与独立投影结果，不访问在线服务。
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
from urllib.parse import parse_qs, urlparse
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parent))
from analysis.build_dialect_regions import gcj_to_wgs

import expected
from playwright.sync_api import sync_playwright

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")

REPO = Path(__file__).resolve().parents[1]
OUT = REPO / "output" / "map-verify"
VIEW_RE = re.compile(r"https://webapi\.amap\.com/maps\?")

# 期望值全部从 data/ 推导：调查点数量、每个时期的区域与图例条目。
PAYLOAD = expected.load_payload()
# 同名同坐标的调查点在地图上合成一个标记：483 条地点记录 → 472 个标记。
MARKERS = expected.survey_markers(PAYLOAD)
SURVEY_POINTS = len(MARKERS)
MERGED_MARKERS = [marker for marker in MARKERS if len(marker["placeIds"]) > 1]
LINK_RECORDS = expected.modern_links()
ERAS = expected.era_expectations()
PERIODS = expected.period_expectations()
ATLAS_ERAS = expected.atlas_data()["eras"]
# map.js 的 markCoincident 用同一个阈值找出「合并后仍然几乎重合的异名点」。
COINCIDENT_M = 25

SDK = """
window.AMap={Map:class {
  constructor(host,cfg) {
    this.host=host;
    this.events={};
    this.zoomEnabled=cfg.zoomEnable !== false;
    this.zoom=cfg.zoom;
    this.setZoomAndCenter(cfg.zoom,cfg.center);
    setTimeout(()=>this.events.complete?.(),0);
  }
  on(name, fn) {this.events[name]=fn;}
  destroy() {delete this.host.dataset.ready;this.events={};}
  getZoom() {return this.zoom;}
  setZoom(z) {if (this.zoomEnabled) this.zoom=z;}
  setCenter(point) {this.setZoomAndCenter(this.zoom,point);}
  setZoomAndCenter(z,[lng,lat]) {
    this.setZoom(z);
    z=this.zoom;
    Object.assign(this.host.dataset,{z,lng,lat,ready:"yes"});
    this.host.addEventListener("mockerror",()=>this.events.error?.(),{once:true});
    window.reportCamera?.(z,lng,lat);
  }
}};
"""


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
    x,y = display_center(lon,lat)
    lon,lat = x,y
    size = 256 * 2 ** zoom
    x = (lon + 180.0) / 360.0 * size
    y = (1.0 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2.0 * size
    return x, y


def display_center(lon, lat):
    x,y = gcj_to_wgs(lon,lat)
    return 2*lon-x, 2*lat-y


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


class TestServer(http.server.ThreadingHTTPServer):
    # socketserver 默认的监听队列只有 5。页面一次要拉二十来个资源（dialect-atlas.js 2.3 MB、
    # lexicon-records.json 4.0 MB、county-geometry.json 4.8 MB……），机器一忙 accept 跟不上，
    # 队列溢出之后 Chromium 对任意资源都会拿到 net::ERR_CONNECTION_REFUSED：少了
    # dialect-atlas.js 就没有方言分区，图例里的方言条目整块不渲染，验收脚本只能干等到超时。
    request_queue_size = 128


def start_server():
    handler = functools.partial(QuietHandler, directory=str(REPO))
    server = TestServer(("127.0.0.1", 0), handler)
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


def make_view_handler(state, marks):
    def handler(route):
        assert parse_qs(urlparse(route.request.url).query)["key"] == ["unit-test"]
        if state["mode"] == "hang":
            state.setdefault("pending", []).append(route)
            return
        route.fulfill(status=200, content_type="text/javascript", body=SDK)
    return handler


def attach_error_log(page):
    log = {"errors": [], "pageerrors": []}
    page.on("console", lambda msg: log["errors"].append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: log["pageerrors"].append(str(err)))
    return log


def wait_idle(page, timeout=8000):
    page.wait_for_timeout(215)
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


def wait_corpus(page, timeout=30000):
    """扩展语料是空闲时才取的，到达后调查点和检索索引都会重建。"""
    page.wait_for_function("() => window.__atlasCorpus && window.__atlasCorpus.loaded", timeout=timeout)


def point_accounting(page):
    """地图上的调查点：未聚合的标记和聚合块里包含的点数。

    缩放到城区以下时 map.js 会把相邻调查点并成一块，图例和提示写明「N 个调查点」，
    所以 DOM 里的标记数不等于调查点数，必须把聚合块里的点数一起算。
    """
    return page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            let clusters = 0, clustered = 0, unclustered = 0;
            Object.values(map._layers).forEach(layer => {
                const node = layer.getElement && layer.getElement();
                if (!node || !node.classList || !node.classList.contains('evidence-dot')) return;
                // 历史城址常驻 DOM，切回近现代后只是 display:none，不算调查点。
                if (node.style && node.style.display === 'none') return;
                const tip = layer.getTooltip && layer.getTooltip();
                const hit = tip ? String(tip.getContent()).match(/^(\\d+) 个调查点$/) : null;
                if (hit) { clusters += 1; clustered += Number(hit[1]); } else unclustered += 1;
            });
            return { clusters, clustered, unclustered, total: unclustered + clustered };
        }"""
    )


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


def use_source_mode(page):
    """默认地图显示综合重建；核对文献原图的脚本先切到「文献原图」。

    模式按钮只在历史年代出现，所以先落到西汉再切。
    """
    page.evaluate(
        "() => { window.atlasMap.setPeriod('xihan'); window.atlasReconstruction.setMode('source'); }"
    )
    page.wait_for_timeout(320)


def keep_source_mode(page):
    """只切到「文献原图」，不换年代：深链接用例要保留地址里指定的年代。"""
    page.wait_for_function("() => window.atlasReconstruction")
    page.evaluate("() => { window.atlasReconstruction.setMode('source'); }")
    page.wait_for_timeout(320)


def point_selector(place_id):
    """调查点按 ID 定位：补充语料里有同名地点，按名称会点到别的点。

    同名同坐标的点合并成一个标记后，节点上带 data-place-ids，任何一个地点 id 都能定位到它。
    """
    return f'.evidence-dot[data-place-id="{place_id}"], .evidence-dot[data-place-ids~="{place_id}"]'


def history_selector(record_id):
    return f'.evidence-dot[data-history="{record_id}"]'


def expand_legend_item(page, record_id):
    """副标题（方言区 / 城址 / 接触带 / 迁徙方向 / 待考）默认收起：先展开包着它的副标题。"""
    opened = page.evaluate(
        """(id) => {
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
        }""",
        record_id,
    )
    assert opened >= 1, f"{record_id} 没有被收起的副标题包住"
    return opened


def name_selector(name):
    return f'.evidence-dot[aria-label^="{name}，"]'


def views(page):
    return page.evaluate(
        """() => [...document.querySelectorAll('#geoBase[data-ready]')].map(el=>({
            z:Number(el.dataset.z),host:"webapi.amap.com"
        }))"""
    )


def popup_text(page):
    return page.evaluate(
        """() => {
            const node = document.querySelector('.leaflet-popup-content .point-popup');
            if (!node) return null;
            return {
                text: node.innerText,
                kind: node.dataset.kind,
                placeId: node.dataset.placeId || "",
                placeIds: (node.dataset.placeIds || "").split(/\\s+/).filter(Boolean),
                links: [...node.querySelectorAll('a')].map(a => a.href),
                focused: [...node.querySelectorAll('li.is-focus')].map(li => li.innerText),
                rows: [...node.querySelectorAll('dt')].map(dt => dt.textContent),
                cells: [...node.querySelectorAll('dd')].map(dd => dd.textContent)
            };
        }"""
    )


def click_point(page, selector):
    locator = page.locator(selector)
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
    code = (REPO / "amap-base.js").read_text(encoding="utf8")
    # 仓库里的 amap-base.js 可能已指向正式代理，测试一律改写成本地模拟的代理与 Key。
    code = re.sub(r"window\.ATLAS_AMAP = \{[^}]*\};",
                  'window.ATLAS_AMAP = { webKey: "unit-test", serviceHost: "https://proxy.example.org/_AMapService" };',
                  code)
    page.route("**/amap-base.js*", lambda route: route.fulfill(content_type="text/javascript",body=code))
    page.expose_function("reportCamera", lambda z,x,y:state["requests"].append(("webapi.amap.com",z,x,y)))
    page.route(VIEW_RE, make_view_handler(state, marks))
    if json_mode == "fail":
        page.route("**/data/lexicon-records.json", lambda route: route.fulfill(status=500, body="fail"))
    elif json_mode == "legacy":
        page.route(
            "**/data/lexicon-records.json",
            lambda route: route.fulfill(status=200, content_type="application/json", body=json.dumps(LEGACY_PAYLOAD, ensure_ascii=False)),
        )
    if block_leaflet:
        page.route("**/vendor/leaflet/leaflet.js", lambda route: route.abort())
    # 视野一直不返回时页面的 load 事件不会触发，所以只等 DOM 就绪。
    page.goto(base, wait_until="domcontentloaded")
    return page, log


# ---------------------------------------------------------------- 桌面

def test_desktop(context, base, state, marks, report):
    page, log = open_page(context, base, state, marks)
    wait_points(page)
    wait_corpus(page)
    wait_idle(page)

    info = page.evaluate(
        """() => {
            const attr = document.querySelector('.leaflet-control-attribution');
            const rect = attr.getBoundingClientRect();
            // 历史要素常驻 DOM、只改 display，所以一律只数当前真正画出来的节点。
            const shown = selector => [...document.querySelectorAll(selector)]
                .filter(node => node.style.display !== 'none').length;
            return {
                hasL: !!window.L, version: window.L && window.L.version,
                tiles: document.querySelectorAll('#geoBase[data-ready]').length,
                regions: shown('.region-shape'),
                transitions: shown('.contact-shape.contact-band'),
                lines: shown('.contact-shape.contact-line'),
                legacy: shown('.transition-line'),
                migrations: shown('.migration-line'),
                arrows: shown('.migration-arrow'),
                dots: shown('.evidence-dot'),
                historyShown: shown('#atlasMap [data-history]'),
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
    report.check("桌面：底图视野载入", info["tiles"] > 0, f"{info['tiles']} 个已载入视野")
    modern = ERAS[-1]
    report.check(
        "桌面：近现代只画方言分区和调查点，不混入历史图形",
        info["level"] == "nation"
        and info["regions"] == modern["dialectRanges"]
        and info["transitions"] == modern["belts"]
        and info["lines"] == 0
        and not info["legacy"]
        and info["migrations"] == modern["migrations"]
        and info["arrows"] == modern["migrations"]
        and info["historyShown"] == 0,
        f"level={info['level']} 区域={info['regions']} 接触带={info['transitions']} "
        f"迁徙={info['migrations']} 箭头={info['arrows']} 可见历史要素={info['historyShown']}",
    )
    report.check("桌面：尺度标签与说明", info["zoomText"].startswith("全国") and "资料点" in info["precision"], f"{info['zoomText']}｜{info['precision']}")
    kinds = [point["kind"] for point in info["points"]]
    accounting = point_accounting(page)
    report.check(
        "桌面：资料点数量与标记一致",
        len(info["points"]) == SURVEY_POINTS
        and kinds.count("survey") == SURVEY_POINTS
        and kinds.count("historical") == 0
        and accounting["total"] == SURVEY_POINTS
        and info["dots"] == accounting["unclustered"] + accounting["clusters"],
        f"数据 {len(info['points'])} 个；地图上 {accounting['unclustered']} 个单点 + "
        f"{accounting['clusters']} 块聚合（内含 {accounting['clustered']} 点），共 {info['dots']} 个可见标记",
    )
    report.check(
        "桌面：底图署名可见且含版权链接",
        "高德地图" in info["attribution"]
        and "https://www.amap.com/" in info["attributionLinks"]
        and info["attributionRect"]["right"] <= info["viewport"]["w"] + 1
        and info["attributionRect"]["bottom"] <= info["viewport"]["h"] + 1
        and info["attributionRect"]["right"] - info["attributionRect"]["left"] > 0,
        info["attribution"].replace("\n", " "),
    )
    report.check("桌面：比例尺显示公制", re.match(r"^\d+ (km|m)$", info["scale"]) is not None, info["scale"])
    legend_label = f"{expected.layer_label('survey-points')} {SURVEY_POINTS} 个"
    report.check("桌面：图例区分调查点与历史资料点", legend_label in info["legendPoints"] and "历史" not in info["legendPoints"], info["legendPoints"].replace("\n", "｜"))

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
    report.check("桌面：区域名称互不重叠", len(rects) == modern["dialectRanges"] and not overlaps, "、".join(overlaps) or f"{len(rects)} 个标签")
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
        tiles = views(page)
        zs = sorted({tile["z"] for tile in tiles})
        wanted = {
            "nation": detail["regions"] > 0 and detail["lines"] == 0 and detail["labels"] == 0,
            "city": detail["regions"] == 0 and detail["lines"] == 0 and detail["labels"] > 0,
            "street": detail["regions"] == 0 and detail["lines"] == 0 and detail["labels"] > 0,
        }[level]
        ok = detail["level"] == level and wanted and zs == [zoom] and detail["zoomText"].startswith({"nation": "全国", "city": "城区", "street": "街巷"}[level])

        level_ok = level_ok and ok
        level_rows.append(f"z{zoom} {detail['level']} 区域{detail['regions']} 线{detail['lines']} 点名{detail['labels']} 视野{zs}")
        page.screenshot(path=str(OUT / f"desktop-{level}.png"))
    report.check("桌面：全国/城区/街巷三个尺度按需加载不同细节", level_ok, "；".join(level_rows))
    requested = sorted({z for host, z, _, _ in state["requests"] if host == "webapi.amap.com"})
    report.check("桌面：不同尺度请求不同级别的视野", {5, 11, 16}.issubset(set(requested)), f"已请求级别 {requested}")

    # 点击调查点
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 11, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"]])
    wait_idle(page)
    click_point(page, point_selector(suzhou["id"]))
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
    changan = next(record["id"] for record in ATLAS_ERAS[0]["records"]
                   if record.get("kind") == "site" and record.get("name") == "长安" and record.get("coordinates"))
    # 默认地图显示综合重建；这一段核的是文献原图，先切过去。
    use_source_mode(page)
    page.evaluate("() => { window.atlasMap.map.setView([34.32, 108.89], 7, { animate: false }); }")
    wait_idle(page)
    click_point(page, history_selector(changan))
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

    # 切换离散时间轴的 11 个年代：视野和比例尺不动，标题、图形与图例跟着换。
    before = map_state(page)
    period_rows = []
    period_ok = True
    for index, period in enumerate(PERIODS):
        page.locator(".timeline button").nth(index).click()
        page.wait_for_timeout(120)
        after = map_state(page)
        detail = page.evaluate(
            """() => ({
                active: (document.querySelector('.timeline button.active') || {textContent: ''}).textContent,
                regions: [...document.querySelectorAll('#atlasMap .region-shape')]
                    .filter(node => node.style.display !== 'none').length,
                current: [...document.querySelectorAll('#atlasMap .evidence-dot.is-current')]
                    .filter(node => node.style.display !== 'none' && !node.classList.contains('is-clustered')).length,
                clusters: [...document.querySelectorAll('#atlasMap .evidence-dot.site-cluster')]
                    .filter(node => node.style.display !== 'none')
                    .reduce((sum, node) => sum + Number(node.dataset.clusterSize || 0), 0),
                own: document.querySelectorAll('#legendTree .layer-item:not(.is-earlier)').length,
                earlier: document.querySelectorAll('#legendTree .layer-item.is-earlier').length,
                earlierChecked: [...document.querySelectorAll('#legendTree .layer-item.is-earlier .layer-check')]
                    .filter(box => box.checked).length
            })"""
        )
        if period["dialectRanges"]:
            # 近现代的调查点在低级别下会聚合，当期资料点按聚合后的总数核对。
            current = point_accounting(page)
            current_ok = current["total"] == SURVEY_POINTS and detail["current"] == current["unclustered"]
            current_note = f"{current['unclustered']} 单点 + {current['clustered']} 聚合内 = {current['total']}/{SURVEY_POINTS}"
        else:
            # 历史城址在低级别下聚合成大圈：单个圆点加聚合圈里的成员才是本年代的城址数。
            current_ok = detail["current"] + detail["clusters"] == period["sites"]
            current_note = f"{detail['current']} 单点 + {detail['clusters']} 聚合内 = {period['sites']}"
        # 默认只画本年代自己的证据：「以往各年代」的条目全部在图例里，但一个都没勾。
        legend_ok = (
            detail["own"] == period["own"]
            and detail["earlier"] == period["earlier"]
            and detail["earlierChecked"] == 0
        )
        ok = (
            abs(after["zoom"] - before["zoom"]) < 1e-9
            and abs(after["lat"] - before["lat"]) < 1e-9
            and abs(after["lng"] - before["lng"]) < 1e-9
            and period["name"] in detail["active"] and period["years"] in detail["active"]
            and detail["regions"] == (period["dialectRanges"] or period["regions"])
            and legend_ok
            and current_ok
        )
        period_ok = period_ok and ok
        period_rows.append(
            f"{period['name']} 区域{detail['regions']} 本年代图例{detail['own']} "
            f"以往各年代{detail['earlier']}（已勾 {detail['earlierChecked']}） 当期资料点 {current_note} "
            f"Δ中心({after['lat'] - before['lat']:.2e},{after['lng'] - before['lng']:.2e}) "
            f"Δ缩放{after['zoom'] - before['zoom']:.2e}"
            + ("" if ok else " ✗")
        )
    report.check("桌面：切换 11 个年代保持中心与比例尺，默认只画本年代证据", period_ok, "；".join(period_rows))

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
    report.check("桌面：引擎投影与独立的 GCJ-02 和 Web 墨卡托公式一致", worst < 1e-6, f"最大偏差 {worst:.2e} 像素")

    # 叠加位置：逐个核对画在视野里的单点标记。
    # 聚合成块的标记位置是块的重心，视野外的 SVG 路径在浏览器里量到的坐标会被截到边缘，
    # 这两种都不参与核对；因此每个级别换几个中心点，保证量到的是真的画出来的点。
    coordinates = {point["id"]: (point["longitude"], point["latitude"]) for point in info["points"]}
    ordered = sorted(info["points"], key=lambda point: (point["longitude"], point["latitude"]))
    anchors = ordered[::max(1, len(ordered) // 6)][:6]
    follow_rows = []
    checked = {5: 0, 11: 0, 16: 0, 18: 0}
    for zoom in (5, 11, 16, 18):
        for anchor in anchors:
            page.evaluate("([lat,lon,z])=>atlasMap.map.setView([lat+.0002,lon+.0003],z,{animate:false}) && true", [anchor["latitude"], anchor["longitude"], zoom])
            wait_idle(page)
            measured = page.evaluate(
                """() => {
                    const frame = document.querySelector('#geoBase[data-ready]');
                    if (!frame) return null;
                    const params = frame.dataset, r = frame.getBoundingClientRect();
                    // 坐标几乎重合的异名点在屏幕上被错开，量到的是错开后的位置，不参与核对。
                    const dots = [...document.querySelectorAll('.evidence-dot[data-place-id]:not(.point-offset)')]
                        .map(node => { const b = node.getBoundingClientRect(); return [node.dataset.placeId, b.left + b.width / 2 - r.left - r.width / 2, b.top + b.height / 2 - r.top - r.height / 2]; });
                    return {
                        lng: +params.lng, lat: +params.lat, z: +params.z,
                        halfWidth: r.width / 2, halfHeight: r.height / 2, dots
                    };
                }"""
            )
            if measured is None:
                follow_rows.append(f"z{zoom} 没有已载入的视野")
                continue
            cx, cy, z = measured["lng"], measured["lat"], measured["z"]
            size = 256 * 2 ** zoom
            for place_id, dx, dy in measured["dots"]:
                if place_id not in coordinates:
                    follow_rows.append(f"{place_id} 不在数据里")
                    continue
                lon, lat = coordinates[place_id]
                x, y = mercator_px(lon, lat, zoom)
                ex = x - (cx + 180) * size / 360
                ey = y - (1 - math.asinh(math.tan(math.radians(cy))) / math.pi) * size / 2
                # 视野外的 SVG 路径在浏览器里量到的坐标会被截到边缘，只核对应当落在视野内的点。
                if abs(ex) > measured["halfWidth"] - 12 or abs(ey) > measured["halfHeight"] - 12:
                    continue
                error = max(abs(ex - dx), abs(ey - dy))
                checked[zoom] += 1
                if error > 1.5 or z != zoom:
                    follow_rows.append(f"{place_id} z{zoom} 误差 {error:.2f}px")
    # 城区级别以上不聚合，中心点自己的标记一定画在视野里。
    minimum = 3 * len(anchors)
    report.check(
        "桌面：资料点与高德视野的坐标和比例尺同步",
        not follow_rows and sum(checked.values()) >= minimum,
        "；".join(follow_rows[:6]) or f"共核对 {sum(checked.values())} 组（{checked}），最大偏差在 1.5 像素内",
    )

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

    page.click("#clearSearch")
    report.check("桌面：单个 JS API 底图，无嵌入页或其他底图入口",
                 not page.locator("iframe,#basemapSwitcher,.standard-map").count()
                 and page.locator("#geoBase[data-ready]").count()==1
                 and page.locator('script[src^="https://webapi.amap.com/maps"]').count()==1)
    page.evaluate("() => { atlasMap.map.setZoom(18.4,{animate:false}); }")
    wait_idle(page)
    report.check("桌面：高德视野按小数缩放级别同步",abs(views(page)[0]["z"]-18.4)<1e-5)

    # 加载失败与重试
    log["errors"].clear()
    state["mode"] = "fail"
    beijing = next(point for point in info["points"] if point["name"] == "北京")
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 13, { animate: false }); }", [beijing["latitude"], beijing["longitude"]])
    page.wait_for_timeout(380)
    page.locator("#geoBase").dispatch_event("mockerror")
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
    click_point(page, point_selector(beijing["id"]))
    offline_popup = popup_text(page)
    # 北京是合并标记，按 placeId 断言点到的确实是它，不再靠气泡文字里有没有「北京」来判断。
    report.check(
        "桌面：底图失败时资料点仍可查看",
        offline_popup is not None
        and offline_popup["placeId"] == beijing["id"]
        and set(offline_popup["placeIds"]) == set(beijing["placeIds"]),
        f"placeId={offline_popup['placeId'] if offline_popup else None}"
        f" placeIds={offline_popup['placeIds'] if offline_popup else None}",
    )
    page.evaluate("() => { window.atlasMap.map.closePopup(); }")
    state["mode"] = "ok"
    page.click("#basemapStatus button:has-text('重试')")
    wait_idle(page)
    page.wait_for_timeout(300)
    recovered = page.evaluate(
        """() => ({ hidden: document.getElementById('basemapStatus').hidden, tiles: document.querySelectorAll('#geoBase[data-ready]').length })"""
    )
    report.check("桌面：重试后底图恢复", recovered["hidden"] and recovered["tiles"] > 0, f"{recovered['tiles']} 张视野")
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
        # 补发挂起的视野：超时提示应当随视野载入自动消失。
        for route in state.pop("pending", []):
            route.fulfill(status=200, content_type="text/javascript", body=SDK)
        recovered = page.wait_for_function("() => document.getElementById('basemapStatus').hidden", timeout=8000)
        report.check(
            "桌面：超时后视野返回时提示自动消失",
            bool(recovered) and page.evaluate("() => document.querySelectorAll('#geoBase[data-ready]').length") > 0,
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
            """() => {
                const shown = selector => [...document.querySelectorAll(selector)]
                    .filter(node => node.style.display !== 'none').length;
                return {
                    text: document.getElementById('basemapStatus').innerText,
                    regions: shown('.region-shape'),
                    dots: shown('.evidence-dot')
                };
            }"""
        )
        report.check(
            "桌面：资料点数据缺失时给出提示且区域仍显示",
            "资料点没有载入" in detail["text"] and detail["regions"] == ERAS[-1]["dialectRanges"] and detail["dots"] == 0,
            detail["text"].replace("\n", "｜") + f"｜区域 {detail['regions']} 个 标记 {detail['dots']} 个",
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
        click_point(page, name_selector("苏州"))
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


# ---------------------------------------------------------------- 「今多属」

SHORT_LABELS = json.loads((REPO / "data" / "historical-labels.js").read_text(
    encoding="utf-8").split("window.ATLAS_HISTORY_LABELS = ", 1)[1].strip().removesuffix(";"))


def map_label_text(record):
    """常驻标签只显示方言区名或地名。现代归属在图例和气泡中查看。"""
    record = record or {}
    dialect = record.get("dialectName")
    dialect_name = dialect.strip() if isinstance(dialect, str) else ""
    return SHORT_LABELS.get(record.get("id")) or dialect_name or record.get("name") or ""


def history_labels(page):
    """每条历史记录在地图上的地名标签文字。

    历史要素只建一次、常驻 DOM，换期只改 display，所以一次就能取到全部记录的标签。
    """
    return page.evaluate(
        """() => {
            const map = window.atlasMap.map;
            const out = {};
            Object.values(map._layers).forEach(layer => {
                const node = layer.getElement && layer.getElement();
                if (!node || !node.dataset || !node.dataset.history) return;
                const tip = layer.getTooltip && layer.getTooltip();
                const box = tip && (tip.getElement ? tip.getElement() : tip._container);
                if (box) out[node.dataset.history] = box.textContent;
            });
            return out;
        }"""
    )


def legend_notes(page):
    """图例里带「今多属」括注的历史记录；没有括注的不列。"""
    return {rid: note for rid, note in page.evaluate(
        """() => [...document.querySelectorAll('.layer-item[data-layer-id^="history:"]')]
              .map(li => [li.dataset.layerId.slice(8), (li.querySelector('.legend-modern-link') || {}).textContent || ''])"""
    ) if note}


def test_modern_links(context, base, state, marks, report):
    """「今多属」只显示在 A/B 档的气泡和图例中。"""
    page, log = open_page(context, base, state, marks)
    try:
        wait_points(page)
        wait_corpus(page)
        wait_idle(page)
        items = expected.history_items()
        # 主图只有原图一种读法：区域自己在地图上只留追踪名，原条名称进图例和点击详情。
        # 默认地图显示综合重建；这一套核的是文献原图，先切过去。
        use_source_mode(page)
        drawn = {rid: record for rid, record in items.items() if record.get("coordinates")}
        periods = expected.historical_periods()

        # 11 个年代逐个核对图例括注。note 里的防御句和「不代表承袭关系」这类说明句一律不许上屏。
        bad = []
        notes_total = 0
        seen_ids: list = []
        for index, period in enumerate(periods["periods"]):
            page.locator(".timeline button").nth(index).click()
            page.wait_for_function("id => atlasMap.periodId === id", arg=period["id"], timeout=5000)
            page.wait_for_timeout(160)
            got = legend_notes(page)
            # 图例树里本年代与「以往各年代」的条目都带括注（后者默认折叠、不上图）。
            earlier_ids = [rid for rid in seen_ids if rid not in set(period["own"])]
            seen_ids.extend(period["own"])
            want = {
                rid: f"（{LINK_RECORDS[rid]['label']}）"
                for rid in list(period["own"]) + earlier_ids if LINK_RECORDS.get(rid, {}).get("show")
            }
            notes_total += len(want)
            if got != want:
                bad.append(f"{period['name']} 括注 {sorted(set(got) ^ set(want))[:4]}")
            body = page.evaluate("() => document.body.innerText")
            for phrase in ("不表示承袭", "不往前推", "永不加注", "不代表承袭关系"):
                if phrase in body:
                    bad.append(f"{period['name']} 出现禁用句「{phrase}」")
            if period["name"] == "近现代" and "今多属" in body:
                bad.append("近现代出现「今多属」")
            if period["name"] != expected.MODERN_ERA:
                # 核对标签避让后没有互相压住。
                rects = page.evaluate(
                    """() => [...document.querySelectorAll('.leaflet-tooltip.region-label')]
                          .filter(node => node.offsetParent !== null && node.style.visibility !== 'hidden')
                          .map(node => { const r = node.getBoundingClientRect();
                                         return { text: node.textContent, left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })"""
                )
                clashes = [f"{rects[i]['text']}×{rects[j]['text']}"
                           for i in range(len(rects)) for j in range(i + 1, len(rects))
                           if rects[i]["left"] < rects[j]["right"] and rects[i]["right"] > rects[j]["left"]
                           and rects[i]["top"] < rects[j]["bottom"] and rects[i]["bottom"] > rects[j]["top"]]
                if clashes:
                    bad.append(f"{period['name']} 标签重叠 {clashes[:3]}")
        report.check(
            "今多属：图例只给 A/B 档加括注，C 档不加",
            not bad,
            "；".join(bad[:4]) or f"11 个年代共 {notes_total} 条括注，与数据一致",
        )

        # 所有档位的地图标签都只显示名称；区域自己的旧称收进图例和点击详情，地图上只写追踪名。
        labels = history_labels(page)
        bad = []
        for rid, record in drawn.items():
            want = map_label_text(record)
            if labels.get(rid) != want:
                bad.append(f"{rid} 标签 {labels.get(rid)!r} ≠ {want!r}")
        region_tips = page.evaluate(
            """() => {
                const out = {};
                Object.values(window.atlasMap.map._layers).forEach(layer => {
                    const node = layer.getElement && layer.getElement();
                    if (!node || !node.dataset || !node.dataset.history) return;
                    if (!node.classList.contains('history-area')) return;
                    const tip = layer.getTooltip && layer.getTooltip();
                    const box = tip && (tip.getElement ? tip.getElement() : tip._container);
                    out[node.dataset.history] = Boolean(box && box.style.display !== 'none');
                });
                return out;
            }"""
        )
        report.check(
            "历史要素的常驻标签只写名称，区域旧称不在地图上",
            not bad and len(labels) == len(drawn)
            and all("今多属" not in text for text in labels.values())
            and region_tips and not any(region_tips.values()),
            "；".join(bad[:4]) or f"{len(labels)} 条标签只写名称，{len(region_tips)} 个区域的旧称已收起",
        )

        # 汉代吴扬之间为 A 档，地图只留名称，气泡中仍可查看归属。
        page.evaluate("() => { atlasMap.setPeriod('xihan'); }")
        page.evaluate("() => { atlasMap.map.fitBounds([[29.9, 118.2], [32.2, 121.8]], { animate: false }); }")
        wait_idle(page)
        page.wait_for_timeout(600)
        tip = page.evaluate(
            """() => {
                const map = window.atlasMap.map;
                for (const layer of Object.values(map._layers)) {
                    const node = layer.getElement && layer.getElement();
                    if (!node || !node.dataset || node.dataset.history !== 'han-wuyang') continue;
                    const t = layer.getTooltip();
                    const box = t && (t.getElement ? t.getElement() : t._container);
                    if (!box) return null;
                    const rect = box.getBoundingClientRect();
                    return {
                        text: box.textContent, hidden: box.style.visibility === 'hidden',
                        shown: box.style.display !== 'none',
                        width: Math.round(rect.width), height: Math.round(rect.height)
                    };
                }
                return null;
            }"""
        )
        want_wuyang = map_label_text(items.get("han-wuyang"))
        track_labels = page.locator(".leaflet-tooltip.comparison-label:visible").all_text_contents()
        report.check(
            f"今多属：汉代「吴扬之间」地图上只写追踪名，旧称「{want_wuyang}」收进详情",
            tip is not None and tip["text"] == want_wuyang and "今多属" not in want_wuyang
            and not tip["shown"]
            and track_labels and all("今多属" not in text for text in track_labels),
            str(tip) + "｜地图标签：" + "、".join(track_labels),
        )
        page.screenshot(path=str(OUT / "modern-link-han-wuyang.png"))

        expand_legend_item(page, "han-wuyang")
        page.locator('button[data-history="han-wuyang"]').click()
        card = page.locator('.history-card[data-history="han-wuyang"]')
        card.wait_for()
        pair = card.evaluate(
            """node => {
                const dt = [...node.querySelectorAll('.popup-meta dt')].find(item => item.textContent === '今多属');
                if (!dt) return null;
                const dd = dt.nextElementSibling;
                return {
                    value: dd.textContent, cls: dd.className,
                    note: (node.querySelector('.popup-note') || {}).textContent || ''
                };
            }"""
        )
        report.check(
            "今多属：汉代「吴扬之间」气泡写「今多属 吴语（承袭）」",
            pair is not None
            and pair["value"] == "吴语（承袭）"
            and "history-modern-link--a" in pair["cls"]
            and "承袭关系" not in pair["note"],
            str(pair),
        )
        page.evaluate("() => { atlasMap.map.closePopup(); }")

        # C 档：南人（song-nan）什么都不加。
        page.evaluate("id => { atlasMap.setPeriod(id); }", periods['records']['song-nan']['periodId'])
        page.wait_for_timeout(240)
        expand_legend_item(page, "song-nan")
        page.locator('button[data-history="song-nan"]').click()
        card = page.locator('.history-card[data-history="song-nan"]')
        card.wait_for()
        text = card.inner_text()
        notes = legend_notes(page)
        report.check(
            "今多属：C 档「南人」的气泡、标签和图例都不含「今多属」",
            "今多属" not in text
            and card.locator(".history-modern-link").count() == 0
            and labels.get("song-nan") == map_label_text(items.get("song-nan"))
            and notes.get("song-nan", "") == "",
            f"标签={labels.get('song-nan')!r} 图例括注={notes.get('song-nan', '')!r}",
        )
        page.evaluate("() => { atlasMap.map.closePopup(); }")
        report.check("今多属：全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                     "；".join(log["pageerrors"] + log["errors"])[:300])
    finally:
        page.close()


# ---------------------------------------------------------------- 重叠调查点

def marker_sources(marker):
    """合并标记上应当列出的全部来源 id：两处地点的词条来源与字表出处取并集。"""
    ids = set(marker["placeIds"])
    keys = set()
    for record in PAYLOAD["records"]:
        if record.get("place") not in ids:
            continue
        if record.get("type") == "historical" or record.get("recordType") == "历史文献":
            continue
        if record.get("source"):
            keys.add(record["source"])
    for place in PAYLOAD["places"]:
        if place["id"] in ids:
            for key in place.get("sourceIds") or []:
                if key in PAYLOAD["sources"]:
                    keys.add(key)
    return keys


def haversine_m(lat1, lon1, lat2, lon2):
    """与 map.js 的 haversineKm 同一套公式，返回米。"""
    radius = 6371.0
    d_lat = math.radians(lat2 - lat1)
    d_lon = math.radians(lon2 - lon1)
    a = (math.sin(d_lat / 2) ** 2
         + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(d_lon / 2) ** 2)
    return 2 * radius * math.asin(math.sqrt(a)) * 1000


def test_merged_points(context, base, state, marks, report):
    """同名同坐标的调查点合成一个标记；异名重合点只错开屏幕位置，数据坐标不动。"""
    page, log = open_page(context, base, state, marks)
    try:
        wait_points(page)
        wait_corpus(page)
        wait_idle(page)
        live = page.evaluate("() => window.atlasMap.points")
        report.check(
            "重叠点：483 条地点记录合成 472 个标记",
            [point["id"] for point in live] == [marker["id"] for marker in MARKERS]
            and [sorted(point["placeIds"]) for point in live] == [sorted(marker["placeIds"]) for marker in MARKERS],
            f"页面 {len(live)} 个标记；期望 {len(MARKERS)} 个，其中 {len(MERGED_MARKERS)} 个是合并标记",
        )

        # 逐个合并标记：放大到不聚合的级别，核对节点带齐全部地点 id，且只有一个节点。
        bad = []
        for marker in MERGED_MARKERS:
            page.evaluate("([lat, lng]) => { atlasMap.map.setView([lat, lng], 12, { animate: false }); }",
                          [marker["latitude"], marker["longitude"]])
            wait_idle(page)
            page.wait_for_timeout(260)
            found = page.evaluate(
                """(ids) => {
                    const selector = ids
                        .map(id => '.evidence-dot[data-place-id="' + id + '"], .evidence-dot[data-place-ids~="' + id + '"]')
                        .join(',');
                    return [...document.querySelectorAll(selector)].map(node => ({
                        id: node.dataset.placeId,
                        ids: (node.dataset.placeIds || '').split(/\\s+/).filter(Boolean)
                    }));
                }""",
                marker["placeIds"],
            )
            if len(found) != 1 or sorted(found[0]["ids"]) != sorted(marker["placeIds"]):
                bad.append(f"{marker['name']} 命中 {len(found)} 个节点")
        report.check(
            "重叠点：每个合并标记只有一个节点，且带齐全部地点 id",
            not bad,
            "；".join(bad[:4]) or f"{len(MERGED_MARKERS)} 个合并标记："
            + "、".join(f"{marker['name']}×{len(marker['placeIds'])}" for marker in MERGED_MARKERS),
        )

        # 北京：点合并后的标记，气泡带齐全部 id 并列出两处地点的来源。
        beijing = next(marker for marker in MERGED_MARKERS if marker["name"] == "北京")
        secondary = beijing["placeIds"][-1]
        page.evaluate("([lat, lng]) => { atlasMap.map.setView([lat, lng], 12, { animate: false }); }",
                      [beijing["latitude"], beijing["longitude"]])
        wait_idle(page)
        click_point(page, point_selector(secondary))
        popup = popup_text(page)
        keys = marker_sources(beijing)
        names = {PAYLOAD["sources"][key].get("name") or key for key in keys}
        shown = popup["text"] if popup else ""
        missing = sorted(name for name in names if name not in shown)
        source_rows = [row for row in (popup["rows"] if popup else []) if row in ("来源", "字表出处")]
        report.check(
            "重叠点：点合并标记弹出的气泡列出各来源",
            popup is not None
            and set(popup["placeIds"]) == set(beijing["placeIds"])
            and not missing
            and len(source_rows) == len(keys),
            f"placeIds={popup['placeIds'] if popup else None} 来源行={len(source_rows)}/{len(keys)} 缺={missing}",
        )
        page.screenshot(path=str(OUT / "merged-beijing-popup.png"))
        page.evaluate("() => { atlasMap.map.closePopup(); }")

        # 检索定位与深链接仍按原来的地点 id 落到同一个标记上。
        located = page.evaluate("id => atlasMap.focusPoint(id)", secondary)
        page.wait_for_timeout(500)
        focused = popup_text(page)
        record = next(item for item in PAYLOAD["records"]
                      if item.get("place") == secondary
                      and item.get("type") != "historical"
                      and item.get("recordType") != "历史文献")
        jumped = page.evaluate("item => atlasMap.focusRecord(item)", record)
        page.wait_for_timeout(2200)
        wait_idle(page)
        after = popup_text(page)
        report.check(
            "重叠点：检索定位和深链接按被合并的地点 id 仍落到同一个标记",
            located and jumped
            and focused is not None and set(focused["placeIds"]) == set(beijing["placeIds"])
            and after is not None and set(after["placeIds"]) == set(beijing["placeIds"]),
            f"focusPoint({secondary})={located} focusRecord={jumped}"
            f" placeIds={after['placeIds'] if after else None}",
        )
        page.evaluate("() => { atlasMap.map.closePopup(); }")

        # 合并之后仍然几乎重合的异名点：map.js 的 markCoincident 只把后一个标记在屏幕上错开，
        # 数据坐标不动，两个标记都点得到。
        current = page.evaluate("() => window.atlasMap.points")
        coincident = []
        for index, first in enumerate(current):
            for second in current[index + 1:]:
                if first.get("name") == second.get("name"):
                    continue
                distance = haversine_m(first["latitude"], first["longitude"],
                                       second["latitude"], second["longitude"])
                if distance <= COINCIDENT_M:
                    coincident.append((first, second, distance))
        expected_coords = {marker["id"]: (marker["latitude"], marker["longitude"]) for marker in MARKERS}
        untouched = all(
            point["id"] in expected_coords
            and abs(point["latitude"] - expected_coords[point["id"]][0]) < 1e-9
            and abs(point["longitude"] - expected_coords[point["id"]][1]) < 1e-9
            for pair in coincident for point in pair[:2]
        )
        report.check(
            "重叠点：合并后仍相距 25 米以内且显示名不同的点对只有一对，数据坐标不动",
            len(coincident) == 1 and untouched,
            "；".join(
                f"{first['id']}({first['name']}) / {second['id']}({second['name']}) 相距 {distance:.2f} 米"
                for first, second, distance in coincident
            ) or "页面数据里没有找到这样的点对",
        )

        if not coincident:
            report.check(
                "重叠点：异名重合点只错开屏幕位置，两个标记各开各的气泡",
                False,
                "页面数据里没有相距 25 米以内且显示名不同的点对，无法核对错开",
            )
        else:
            problems = []
            details = []
            for first, second, distance in coincident:
                ids = [first["id"], second["id"]]
                page.evaluate("([lat, lng]) => { atlasMap.map.setView([lat, lng], 12, { animate: false }); }",
                              [first["latitude"], first["longitude"]])
                wait_idle(page)
                page.wait_for_timeout(260)
                nodes = page.evaluate(
                    """(ids) => ids.map(id => {
                        const selector = '.evidence-dot[data-place-id="' + id + '"], .evidence-dot[data-place-ids~="' + id + '"]';
                        const found = [...document.querySelectorAll(selector)];
                        if (found.length !== 1) return { id, count: found.length };
                        const node = found[0];
                        const box = node.getBoundingClientRect();
                        return {
                            id,
                            count: 1,
                            offset: node.classList.contains('point-offset'),
                            transform: node.style.transform || '',
                            rect: [box.left, box.top, box.right, box.bottom]
                        };
                    })""",
                    ids,
                )
                if any(node.get("count") != 1 for node in nodes):
                    problems.append(f"{'/'.join(ids)} 命中节点数 "
                                    + "、".join(f"{node['id']}={node.get('count')}" for node in nodes))
                    continue
                shifted = [node for node in nodes if node["offset"]]
                if len(shifted) != 1:
                    problems.append(f"{'/'.join(ids)} 带 point-offset 的节点 {len(shifted)} 个")
                    continue
                moved = shifted[0]
                rest = next(node for node in nodes if node["id"] != moved["id"])
                hit = re.search(r"translate\(\s*(-?[\d.]+)px\s*,\s*(-?[\d.]+)px\s*\)", moved["transform"])
                if not hit:
                    problems.append(f"{moved['id']} 的 transform 不含 translate：{moved['transform']!r}")
                    continue
                dx = (moved["rect"][0] + moved["rect"][2]) / 2 - (rest["rect"][0] + rest["rect"][2]) / 2
                dy = (moved["rect"][1] + moved["rect"][3]) / 2 - (rest["rect"][1] + rest["rect"][3]) / 2
                if moved["rect"] == rest["rect"] or abs(dx) < 0.5 or abs(dy) < 0.5:
                    problems.append(f"{'/'.join(ids)} 两个节点的 bounding rect 重合：{moved['rect']} / {rest['rect']}")
                    continue
                if abs(dx - float(hit.group(1))) > 0.5 or abs(dy - float(hit.group(2))) > 0.5:
                    problems.append(f"{moved['id']} 实际错开 ({dx:.2f},{dy:.2f})，样式写的是 {moved['transform']}")
                    continue
                details.append(f"{moved['id']} 带 point-offset 且 transform={moved['transform']}，"
                               f"两个节点中心相错 ({dx:.1f},{dy:.1f}) 像素")

                # 两个节点各点一次：各自弹出自己的气泡，地点 id 与被点的标记对应。
                popups = {}
                for point in (first, second):
                    page.evaluate("() => { atlasMap.map.closePopup(); }")
                    page.evaluate("([lat, lng]) => { atlasMap.map.setView([lat, lng], 12, { animate: false }); }",
                                  [first["latitude"], first["longitude"]])
                    wait_idle(page)
                    page.wait_for_timeout(200)
                    click_point(page, point_selector(point["id"]))
                    popups[point["id"]] = popup_text(page)
                page.evaluate("() => { atlasMap.map.closePopup(); }")
                for point in (first, second):
                    popup = popups[point["id"]]
                    if popup is None or set(popup["placeIds"]) != set(point["placeIds"]):
                        problems.append(f"点 {point['id']} 的气泡 placeIds="
                                        f"{popup['placeIds'] if popup else None}，期望 {point['placeIds']}")
                opened = [popups[point["id"]] for point in (first, second)]
                if all(popup is not None for popup in opened) and opened[0]["placeId"] == opened[1]["placeId"]:
                    problems.append(f"两个气泡的地点 id 相同：{opened[0]['placeId']}")
            report.check(
                "重叠点：异名重合点只错开屏幕位置，两个标记各开各的气泡",
                not problems,
                "；".join(problems[:4]) or "；".join(details),
            )

        report.check("重叠点：全程没有脚本错误", not log["pageerrors"] and not log["errors"],
                     "；".join(log["pageerrors"] + log["errors"])[:300])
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
    wait_corpus(page)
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
        zs = sorted({tile["z"] for tile in views(page)})
        ok = detail["level"] == level and detail["regions"] == 0 and detail["labels"] > 0 and zs == [zoom]
        ok_all = ok_all and ok
        rows.append(f"z{zoom} {detail['level']} 区域{detail['regions']} 点名{detail['labels']} 视野{zs}")
        page.screenshot(path=str(OUT / f"mobile-{level}.png"))
    report.check("手机：城区与街巷尺度显示不同细节", ok_all, "；".join(rows))

    # 点按资料点
    page.evaluate("([lat, lng]) => { window.atlasMap.map.setView([lat, lng], 12, { animate: false }); }", [suzhou["latitude"], suzhou["longitude"]])
    wait_idle(page)
    page.tap(point_selector(suzhou["id"]), timeout=8000)
    page.wait_for_selector(".leaflet-popup-content .point-popup", timeout=5000)
    page.wait_for_timeout(400)
    tapped = popup_text(page)
    report.check("手机：点按调查点显示气泡", tapped is not None and "苏州" in tapped["text"] and "WGS84" in tapped["text"])
    page.screenshot(path=str(OUT / "mobile-popup.png"))

    report.check("手机：全程没有脚本错误", not log["pageerrors"] and not log["errors"], "；".join(log["pageerrors"] + log["errors"])[:300])
    context.close()


def test_county_pan(context, base, state, marks, report):
    """同级平移时 Leaflet 保持像素原点，移入画布的县仍须投影、绘制。"""
    page, log = open_page(context, base, state, marks)
    try:
        wait_points(page)
        page.evaluate("""() => {
            atlasMap.setPeriod("modern");
            atlasMap.map.setView([31, 112], 9, {animate:false});
        }""")
        page.wait_for_function("() => Object.values(atlasMap.map._layers).some(l => l._atlasGeoBounds)")
        counts = []
        for dx in (0, 1100, 1100, -1100, -1100):
            if dx:
                page.evaluate("x => {atlasMap.map.panBy([x, 0], {animate:false})}", dx)
            wait_idle(page)
            counts.append(page.evaluate("""() => {
                const map = atlasMap.map;
                const visible = Object.values(map._layers).filter(l =>
                    l._atlasGeoBounds && map.getBounds().intersects(l._atlasGeoBounds));
                return [visible.length, visible.filter(l =>
                    l._atlasCulled || !l._rings?.length || !l._pxBounds?.intersects(l._renderer._bounds)).length];
            }"""))
        report.check("县界随同级平移更新，往返后没有漏画",
                     all(n and not missing for n, missing in counts) and counts[0] == counts[-1]
                     and not log["pageerrors"] and not log["errors"], str(counts))
    finally:
        page.close()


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
                test_county_pan(context, base, state, marks, report)
                test_modern_links(context, base, state, marks, report)
                test_merged_points(context, base, state, marks, report)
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
