"""生成浏览器端的「跨时期方言承袭关系」旁挂表。

运行方式（仓库根目录）::

    python analysis/build_historical_continuity.py           # 重新生成 data/historical-continuity.js
    python analysis/build_historical_continuity.py --check   # 只核对已提交产物，不写文件

产物：``data/historical-continuity.js``
（``window.ATLAS_CONTINUITY = {...};``），在 ``map.js`` 之前由 ``index.html`` 加载。
**不修改** ``data/atlas-data.js``、``data/historical-periods.js``、``data/historical-years.js``：
本表只读这些源数据，页面按记录 id 取值。

输入：

* ``data/historical-continuity-source.json``  154 对人工判定（等级、kind、note、重叠百分比、
  ``display`` 与 ``decision``）。**源文件是人工判定，本脚本不改等级、不改 note。**
* ``data/atlas-data.js``                      记录 id 与 ``kind``
* ``data/historical-periods.js``              记录 → 年代（判断 from 早于 to）
* ``data/historical-years.js``                只取 ``lineage``（20 条替换边，必须零重叠）
* ``data/historical-region-shapes.json``      区域在地图上画出来的边界，重算重叠用

口径（详见 ``docs/historical-continuity.md``）：

1. **承袭 ≠ 替换 ≠ 今日构成。** 承袭是「同一方言区跨时期延续」，可改名、可扩缩、可分立、
   可合并；``ATLAS_YEARS.lineage`` 的语义是「前身被后继替换」，``HISTORICAL_MODERN_LINKS``
   的语义是「今日构成」。三套数据互不推导，本表与 lineage 零重叠。
2. **只上屏强、中两档边。** 弱档与下列三类边留在源文件里、产物里不出现：
   族称或非汉语方言记录参与的边、同名异实的边、几何重叠只是政区沿革产物的边。
3. **重算重叠。** 用兰勃特等积方位投影（中心 105.0°E / 35.0°N，与 shapes 文件的
   ``meta.projection`` 一致）重算每一对的交面积与两个百分比；重算结果与源文件记录相差
   超过 3 个百分点时报警（不改等级、不改源文件）。
4. **产物只带渲染要用的字段。** ``from`` / ``to`` / ``kind`` / ``grade`` /
   ``overlapFromPct`` / ``overlapToPct`` / ``note``；``evidence`` 与 ``decision`` 留在源文件。

``--check`` 会逐字节比对已提交产物与重新生成的结果，并报告重叠漂移。
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SOURCE_JSON = DATA / "historical-continuity-source.json"
ATLAS_JS = DATA / "atlas-data.js"
PERIODS_JS = DATA / "historical-periods.js"
YEARS_JS = DATA / "historical-years.js"
SHAPES_JSON = DATA / "historical-region-shapes.json"
OUT_JS = DATA / "historical-continuity.js"

ATLAS_PREFIX = "window.ATLAS_DATA = "
PERIODS_PREFIX = "window.ATLAS_PERIODS = "
YEARS_PREFIX = "window.ATLAS_YEARS = "
OUT_PREFIX = "window.ATLAS_CONTINUITY = "

# ---------------------------------------------------------------------------
# 投影：兰勃特等积方位（球体），中心与 data/historical-region-shapes.json 的 meta 一致。
# 仓库不带 geopandas / pyproj，这里手写；面积误差与仓库自带 areaKm2 比对在 0.002% 以内。
# ---------------------------------------------------------------------------
R_EARTH_KM = 6371.0088
LON0 = 105.0
LAT0 = 35.0

# ---------------------------------------------------------------------------
# 口径常量。改这里必须同步改 docs/historical-continuity.md。
# ---------------------------------------------------------------------------
NOTE_MAX = 40
#: 重算重叠与源文件记录的最大允许差（百分点）；超过只报警，不改等级。
DRIFT_LIMIT = 3.0
GRADES = ("A", "B", "C")
#: 允许上屏的等级。
DISPLAY_GRADES = ("A", "B")
DECISIONS = (
    "上屏",
    "不上屏：同名异实",
    "不上屏：族称",
    "不上屏：政区沿革",
    "不上屏：仅几何",
)
#: tests/verify_map.py 禁止上屏的四个短语（note 一律不许带）。
FORBIDDEN = ("不表示承袭", "不往前推", "永不加注", "不代表承袭关系")
#: 族称或非汉语方言记录：两端只要有一端是它们，这条边就不上屏。
ETHNIC_IDS = frozenset({
    "nanbei-jiangzhou",       # 傒语
    "song-guangxi",           # 蔞语
    "qing-qiongzhou",         # 琼语
    "yuan-yunnan-bairen",     # 白人语
    "yuan-yunnan-luoluo",     # 罗罗语
    "yuan-yunnan-moxie",      # 末些语
})
#: 同名异实：这两组记录即使几何有交叠也一律不连（双向都算）。
NEVER_LINK = frozenset({
    frozenset({"han-guandong", "qing-dongbei"}),        # 汉「自关而东」/ 清「东三省」
    frozenset({"beisong-jiangnan", "song-jiangnan"}),  # 北宋江南路 / 南宋江南
})

HEADER = """// 跨时期方言承袭关系旁挂表，由 analysis/build_historical_continuity.py 生成，请勿手工修改。
// 口径：同一方言区跨时期延续；只含上屏的强、中两档边。
// 与 data/historical-years.js 的 lineage（替换）零重叠，与 data/historical-modern-links.js
// 的「今多属」（今日构成）互不推导。页面按记录 id 取值，data/atlas-data.js 不改动。
"""


class SourceError(RuntimeError):
    """源数据读不出来或自相矛盾。"""


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


# ---------------------------------------------------------------------------
# 读文件
# ---------------------------------------------------------------------------
def load_js(path: Path, prefix: str) -> dict:
    text = path.read_text(encoding="utf-8")
    index = text.index(prefix)
    body = text[index + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


# ---------------------------------------------------------------------------
# 几何：等积投影 + shapely 求交
# ---------------------------------------------------------------------------
def laea(lon: float, lat: float) -> tuple[float, float]:
    """兰勃特等积方位投影（球体），中心 LON0 / LAT0。返回 (x, y)，单位 km。"""
    lam = math.radians(lon - LON0)
    phi = math.radians(lat)
    phi0 = math.radians(LAT0)
    cosc = math.sin(phi0) * math.sin(phi) + math.cos(phi0) * math.cos(phi) * math.cos(lam)
    k = math.sqrt(2.0 / (1.0 + cosc))
    x = R_EARTH_KM * k * math.cos(phi) * math.sin(lam)
    y = R_EARTH_KM * k * (math.cos(phi0) * math.sin(phi) - math.sin(phi0) * math.cos(phi) * math.cos(lam))
    return x, y


def ring_to_xy(ring: list) -> list[tuple[float, float]]:
    """坐标是 Leaflet 的 [纬度, 经度]。"""
    return [laea(point[1], point[0]) for point in ring]


def part_to_polygon(part: list):
    outer = ring_to_xy(part[0])
    holes = [ring_to_xy(hole) for hole in part[1:]]
    if len(outer) < 4:
        return None
    polygon = Polygon(outer, holes)
    if not polygon.is_valid:
        polygon = polygon.buffer(0)
    return polygon


def to_geometry(coordinates: list):
    """多部件 [[环, 洞], [环]] → shapely 几何。"""
    polygons = []
    for part in coordinates or []:
        polygon = part_to_polygon(part)
        if polygon is None or polygon.is_empty:
            continue
        if polygon.geom_type == "Polygon":
            polygons.append(polygon)
        else:
            polygons.extend(item for item in polygon.geoms if item.geom_type == "Polygon")
    if not polygons:
        return None
    geometry = unary_union(polygons)
    if geometry.geom_type == "Polygon":
        geometry = MultiPolygon([geometry])
    return geometry


def region_geometries(shapes: dict) -> dict[str, object]:
    geometries: dict[str, object] = {}
    for group in shapes.get("groups", []):
        for record in group.get("records", []):
            record_id = record.get("id")
            if not isinstance(record_id, str):
                continue
            geometry = to_geometry(record.get("coordinates"))
            if geometry is None:
                continue
            geometries[record_id] = geometry
    return geometries


def overlap_pct(geometries: dict, from_id: str, to_id: str) -> tuple[float, float]:
    """返回（overlapFromPct, overlapToPct）：交面积占前／后一时期区域面积的百分比。"""
    source = geometries[from_id]
    target = geometries[to_id]
    inter = source.intersection(target).area
    return (round(inter / source.area * 100, 2), round(inter / target.area * 100, 2))


# ---------------------------------------------------------------------------
# 源数据
# ---------------------------------------------------------------------------
def region_records(atlas: dict) -> dict[str, dict]:
    """atlas-data.js 里的全部记录，按 id 索引。"""
    return {record["id"]: record for era in atlas.get("eras", []) for record in era.get("records", [])}


def record_period_index(periods: dict) -> dict[str, int]:
    """记录 → 它自己的年代序号（只查 own，重复出现取最早的一期）。"""
    index: dict[str, int] = {}
    for position, period in enumerate(periods.get("periods", [])):
        for record_id in period.get("own", []):
            index.setdefault(record_id, position)
    return index


def lineage_pairs(years: dict) -> set[tuple[str, str]]:
    return {(pair["from"], pair["to"]) for pair in years.get("lineage", [])}


# ---------------------------------------------------------------------------
# 校验
# ---------------------------------------------------------------------------
def validate_source(source: dict, atlas: dict, periods: dict, years: dict, shapes: dict) -> list[str]:
    """源文件合不合口径，返回问题列表（空列表表示通过）。"""
    problems: list[str] = []
    pairs = source.get("pairs")
    if not isinstance(pairs, list) or not pairs:
        return ["源文件里没有 pairs"]

    projection = str((shapes.get("meta") or {}).get("projection", ""))
    if "105.0" not in projection or "35.0" not in projection:
        problems.append(f"shapes 文件声明的投影中心不是 105.0°E / 35.0°N：{projection!r}")

    records = region_records(atlas)
    period_index = record_period_index(periods)
    lineage = lineage_pairs(years)
    seen: set[tuple[str, str]] = set()

    for item in pairs:
        from_id, to_id = item.get("from"), item.get("to")
        where = f"{from_id} → {to_id}"
        if not isinstance(from_id, str) or not isinstance(to_id, str):
            problems.append(f"有一条边缺 from 或 to：{item!r}")
            continue
        if from_id == to_id:
            problems.append(f"{where}：自己连自己")
        if (from_id, to_id) in seen:
            problems.append(f"{where}：源文件里重复出现")
        seen.add((from_id, to_id))
        for record_id in (from_id, to_id):
            record = records.get(record_id)
            if record is None:
                problems.append(f"{where}：{record_id} 不在 data/atlas-data.js 里")
            elif record.get("kind") != "region":
                problems.append(f"{where}：{record_id} 的 kind 是 {record.get('kind')!r}，只能是 region")
            if record_id not in period_index:
                problems.append(f"{where}：{record_id} 不在 data/historical-periods.js 的任何一期的 own 里")
        if from_id in period_index and to_id in period_index:
            if period_index[from_id] >= period_index[to_id]:
                problems.append(f"{where}：from 的年代不早于 to 的年代")
        if (from_id, to_id) in lineage:
            problems.append(f"{where}：与 data/historical-years.js 的 lineage 重复")
        if frozenset({from_id, to_id}) in NEVER_LINK:
            problems.append(f"{where}：同名异实，不许连")

        grade = item.get("grade")
        if grade not in GRADES:
            problems.append(f"{where}：grade 是 {grade!r}，只能是 A/B/C")
        kind = item.get("kind")
        if not isinstance(kind, str) or not kind:
            problems.append(f"{where}：缺少 kind")
        for field in ("overlapFromPct", "overlapToPct"):
            value = item.get(field)
            if not isinstance(value, (int, float)) or isinstance(value, bool):
                problems.append(f"{where}：{field} 不是数字")
            elif not 0 <= float(value) <= 100:
                problems.append(f"{where}：{field} = {value}，超出 0–100")
        note = item.get("note")
        if not isinstance(note, str) or not note:
            problems.append(f"{where}：缺少 note")
        else:
            if len(note) > NOTE_MAX:
                problems.append(f"{where}：note {len(note)} 字，超过 {NOTE_MAX} 字")
            for phrase in FORBIDDEN:
                if phrase in note:
                    problems.append(f"{where}：note 出现禁用短语「{phrase}」")

        display = item.get("display")
        decision = item.get("decision")
        if not isinstance(display, bool):
            problems.append(f"{where}：display 必须是 true / false")
        if decision not in DECISIONS:
            problems.append(f"{where}：decision 是 {decision!r}，只能是 {'、'.join(DECISIONS)}")
        if display is True:
            if grade not in DISPLAY_GRADES:
                problems.append(f"{where}：{grade} 档不许上屏")
            if decision != "上屏":
                problems.append(f"{where}：上屏的边 decision 必须是「上屏」")
            if from_id in ETHNIC_IDS or to_id in ETHNIC_IDS:
                problems.append(f"{where}：族称或非汉语方言记录参与的边一律不上屏")
        elif display is False:
            if decision == "上屏":
                problems.append(f"{where}：不上屏的边 decision 不能是「上屏」")
        if decision == "不上屏：族称" and display is True:
            problems.append(f"{where}：判成族称的边不能上屏")

    chains = source.get("chains")
    if not isinstance(chains, list):
        problems.append("源文件里没有 chains")
        chains = []
    for chain in chains:
        ids = chain.get("ids")
        if not isinstance(ids, list) or len(ids) < 2:
            problems.append(f"链 {chain!r} 至少要有两个节点")
            continue
        for left, right in zip(ids, ids[1:]):
            if (left, right) not in seen:
                problems.append(f"链里 {left} → {right} 不是源文件里的一条边")
        if chain.get("grade") not in DISPLAY_GRADES:
            problems.append(f"链 {ids[0]}… 的 grade 是 {chain.get('grade')!r}，只能是 A/B")

    return problems


# ---------------------------------------------------------------------------
# 生成
# ---------------------------------------------------------------------------
def recompute_overlaps(source: dict, shapes: dict) -> tuple[dict[tuple[str, str], tuple[float, float]], list[str]]:
    """重算每一对的重叠；返回（按边索引的百分比, 漂移告警）。"""
    geometries = region_geometries(shapes)
    recomputed: dict[tuple[str, str], tuple[float, float]] = {}
    warnings: list[str] = []
    for item in source["pairs"]:
        key = (item["from"], item["to"])
        if key[0] not in geometries or key[1] not in geometries:
            warnings.append(f"⚠ {key[0]} → {key[1]}：shapes 文件里没有几何，跳过重算")
            continue
        from_pct, to_pct = overlap_pct(geometries, key[0], key[1])
        recomputed[key] = (from_pct, to_pct)
        drift = max(abs(from_pct - item["overlapFromPct"]), abs(to_pct - item["overlapToPct"]))
        if drift > DRIFT_LIMIT:
            warnings.append(
                f"⚠ {key[0]} → {key[1]}：重算重叠与源文件相差 {drift:.2f} 个百分点"
                f"（源文件 前 {item['overlapFromPct']} / 后 {item['overlapToPct']}，"
                f"重算 前 {from_pct} / 后 {to_pct}）；等级与源文件保持不变"
            )
    return recomputed, warnings


def split_chains(source: dict) -> list[dict]:
    """把源文件的链按不上屏的边切开；切完不足两个节点的片段不要。

    链的 grade 取最弱一环：留下的边全是 A 才是 A，否则是 B。
    """
    index = {(item["from"], item["to"]): item for item in source["pairs"]}
    chains: list[dict] = []
    for chain in source.get("chains", []):
        ids = chain.get("ids") or []
        runs: list[list[str]] = []
        run: list[str] = [ids[0]] if ids else []
        for left, right in zip(ids, ids[1:]):
            edge = index.get((left, right))
            if edge is not None and edge["display"]:
                run.append(right)
                continue
            runs.append(run)
            run = [right]
        if run:
            runs.append(run)
        for run in runs:
            if len(run) < 2:
                continue
            grades = [index[(left, right)]["grade"] for left, right in zip(run, run[1:])]
            chains.append({"ids": list(run), "grade": "A" if all(item == "A" for item in grades) else "B"})
    return chains


def build(source: dict) -> dict:
    """产物只带上屏的强、中两档边。"""
    pairs = [
        {
            "from": item["from"],
            "to": item["to"],
            "kind": item["kind"],
            "grade": item["grade"],
            "overlapFromPct": item["overlapFromPct"],
            "overlapToPct": item["overlapToPct"],
            "note": item["note"],
        }
        for item in source["pairs"]
        if item["display"]
    ]
    return {
        "version": 1,
        "generatedBy": "analysis/build_historical_continuity.py",
        "pairs": pairs,
        "chains": split_chains(source),
    }


def validate_payload(payload: dict, source: dict) -> list[str]:
    """产物合不合口径，返回问题列表。"""
    problems: list[str] = []
    pairs = payload.get("pairs") or []
    if not pairs:
        return ["产物里没有 pairs"]
    index = {(item["from"], item["to"]): item for item in source["pairs"]}
    shown = {(item["from"], item["to"]) for item in pairs}
    wanted = {(item["from"], item["to"]) for item in source["pairs"] if item["display"]}
    if shown != wanted:
        problems.append(f"上屏边与源文件的 display 不一致：多出 {sorted(shown - wanted)[:4]}，"
                        f"缺少 {sorted(wanted - shown)[:4]}")
    for item in pairs:
        where = f"{item['from']} → {item['to']}"
        if item["grade"] not in DISPLAY_GRADES:
            problems.append(f"{where}：{item['grade']} 档不该出现在产物里")
        if frozenset({item["from"], item["to"]}) in NEVER_LINK:
            problems.append(f"{where}：同名异实，不许上屏")
        if item["from"] in ETHNIC_IDS or item["to"] in ETHNIC_IDS:
            problems.append(f"{where}：族称或非汉语方言记录参与的边不该上屏")
        if set(item) != {"from", "to", "kind", "grade", "overlapFromPct", "overlapToPct", "note"}:
            problems.append(f"{where}：字段与约定不符：{sorted(item)}")
        source_item = index.get((item["from"], item["to"]))
        if source_item is not None and source_item["grade"] != item["grade"]:
            problems.append(f"{where}：等级与源文件不一致，生成器不改等级")
    for chain in payload.get("chains") or []:
        ids = chain.get("ids") or []
        if len(ids) < 2:
            problems.append(f"链 {ids!r} 至少要有两个节点")
            continue
        for left, right in zip(ids, ids[1:]):
            if (left, right) not in shown:
                problems.append(f"链里 {left} → {right} 不是上屏的边")
        if chain.get("grade") not in DISPLAY_GRADES:
            problems.append(f"链 {ids[0]}… 的 grade 是 {chain.get('grade')!r}，只能是 A/B")
    return problems


def render(payload: dict) -> str:
    return (HEADER + OUT_PREFIX
            + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
            + ";\n")


def counts_line(payload: dict) -> str:
    tally = {"A": 0, "B": 0}
    for item in payload["pairs"]:
        tally[item["grade"]] += 1
    return f"上屏 {len(payload['pairs'])} 条（强 {tally['A']}、中 {tally['B']}）、链 {len(payload['chains'])} 条"


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对跨时期方言承袭关系旁挂表")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)

    try:
        source = load_json(SOURCE_JSON)
        atlas = load_js(ATLAS_JS, ATLAS_PREFIX)
        periods = load_js(PERIODS_JS, PERIODS_PREFIX)
        years = load_js(YEARS_JS, YEARS_PREFIX)
        shapes = load_json(SHAPES_JSON)
    except (SourceError, ValueError, KeyError, OSError) as error:
        say(f"✗ 源数据有问题：{error}")
        return 1

    problems = validate_source(source, atlas, periods, years, shapes)
    if problems:
        for problem in problems:
            say(f"✗ {problem}")
        return 1

    _, warnings = recompute_overlaps(source, shapes)
    payload = build(source)
    problems = validate_payload(payload, source)
    if problems:
        for problem in problems:
            say(f"✗ {problem}")
        return 1

    expected = render(payload)

    if args.check:
        for warning in warnings:
            say(warning)
        if not OUT_JS.exists():
            say(f"✗ 缺少 {OUT_JS.relative_to(ROOT)}")
            return 1
        text = OUT_JS.read_text(encoding="utf-8")
        if text == expected:
            say(f"✓ {OUT_JS.relative_to(ROOT)} 与源数据一致（源文件 {len(source['pairs'])} 对，"
                f"{counts_line(payload)}）")
            return 0
        try:
            actual = load_js(OUT_JS, OUT_PREFIX)
        except (ValueError, OSError) as error:
            say(f"✗ {OUT_JS.relative_to(ROOT)} 读不出来：{error}")
            return 1
        for problem in validate_payload(actual, source):
            say(f"✗ 文件本身不合规则：{problem}")
        actual_pairs = {(item["from"], item["to"]) for item in actual.get("pairs", [])}
        expected_pairs = {(item["from"], item["to"]) for item in payload["pairs"]}
        say(f"✗ 文件里上屏 {len(actual_pairs)} 条，重新生成 {len(expected_pairs)} 条；"
            f"差集 {sorted(actual_pairs ^ expected_pairs)[:6]}")
        say("✗ data/historical-continuity.js 与源数据不一致，"
            "请重新运行 python analysis/build_historical_continuity.py")
        return 1

    for warning in warnings:
        say(warning)
    OUT_JS.write_text(expected, encoding="utf-8")
    say(f"已写入 {OUT_JS.relative_to(ROOT)}：源文件 {len(source['pairs'])} 对，"
        f"{counts_line(payload)}，{OUT_JS.stat().st_size} 字节")
    return 0


if __name__ == "__main__":
    sys.exit(main())
