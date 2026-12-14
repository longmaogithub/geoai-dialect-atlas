"""生成浏览器端的「历史文献区域 → 今多属」旁挂表。

运行方式（仓库根目录）::

    python analysis/build_historical_modern_links.py           # 重新生成 data/historical-modern-links.js
    python analysis/build_historical_modern_links.py --check   # 只核对已提交产物，不写文件

产物：``data/historical-modern-links.js``
（``window.HISTORICAL_MODERN_LINKS = {...};``），在 ``map.js`` 之前由 ``index.html``
加载。**不修改** ``data/atlas-data.js``、``data/dialect-atlas.js``、``data/historical-years.js``：
本表只读这三份源数据，页面按记录 id 取值。

输入：

* ``data/atlas-data.js``        416 条历史要素，本表只取其中 ``kind=region`` 的 158 条
* ``data/dialect-atlas.js``     近现代县级归属（《中国语言地图集（第2版）》）
* ``data/historical-years.js``  只取 ``lineage``（判断承袭链是否成立）

口径（详见 ``docs/historical-modern-links.md``）：

1. **只做文献区域。** ``site`` / ``contact`` / ``migration`` / ``unlocated`` 不进本表——
   城址是单点，「今多属」退化成查现代归属，接触带与迁徙方向本来就不是「某地」。
2. **对应 = 今日构成，不是承袭关系。** 用历史区域的手绘多边形去套现代县级单位中心点，
   统计 ``units[].records`` 的现代方言区（``area``）分布；占比按归属记录计，一个单位
   可贡献多条记录。地级汇总单位不计入（避免与县级重复计数）。
3. **不写裸「官话」。** 官话是 16 个大区之一，但它下面有 8 个方言区，只写「官话」等于没写。
   所以判定一律在**方言区**一级做，``today`` 里只可能出现方言区名。
4. **两档门槛。** 首位方言区占比 ≥ ``DOMINANT``（0.60）才有资格加注；首位是官话下面的
   方言区时，门槛提到 ``MANDARIN_DOMINANT``（0.80）——因为官话本身不是一个可命名的单一实体，
   「官话 100%」在图上会裂成冀鲁 + 胶辽。
5. **等级**：
   * ``A``：占比达标 **且** 在 ``CONTINUITY`` 里写明了承袭依据（lineage 链或学界共识）；
   * ``B``：占比达标但承袭有争议／有移民替换，或在 ``LINEAGE_B`` 里（承袭链成立但今日构成
     不够单一，只写多个名字）；
   * ``C``：今日分散、原称是人群称谓、或现代层没有几何——**不加注**（``show=false``）。
6. **今日构成不等于承袭关系。** ``A`` 档之外一律不写「承袭」，界面必须固定一句口径说明。

改门槛或改 ``CONTINUITY`` / ``LINEAGE_B`` / ``NEVER`` / ``CAUTIONS`` 之后重新运行本脚本即可；
``--check`` 会逐字节比对已提交产物与重新生成的结果。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ATLAS_JS = DATA / "atlas-data.js"
MODERN_JS = DATA / "dialect-atlas.js"
YEARS_JS = DATA / "historical-years.js"
LINKS_JS = DATA / "historical-modern-links.js"
COUNTY_LIST_JSON = DATA / "historical-region-counties.json"

ATLAS_PREFIX = "window.ATLAS_DATA = "
MODERN_PREFIX = "window.DIALECT_ATLAS = "
YEARS_PREFIX = "window.ATLAS_YEARS = "
LINKS_PREFIX = "window.HISTORICAL_MODERN_LINKS = "

# ---------------------------------------------------------------------------
# 门槛。改这里必须同步改 docs/historical-modern-links.md 与 --check 产出的 method 段。
# ---------------------------------------------------------------------------
DOMINANT = 0.60
MANDARIN_DOMINANT = 0.80
MANDARIN_GROUP = "官话"
# today 里除首位以外还要列出的方言区：占比 ≥ SECONDARY 且总数不超过 MAX_TODAY。
SECONDARY = 0.10
MAX_TODAY = 3
# note 里「各占一部分」列出的方言区下限。
NOTE_FLOOR = 0.02
SHARE_DIGITS = 3

# ---------------------------------------------------------------------------
# A 档：承袭可辩护。全库只有吴语一条线够格（评估报告 §2.3）。
# chain 里的相邻两项必须在 data/historical-years.js 的 lineage 里；sources 必须是
# data/atlas-data.js 的来源键。reason 是给人看的承袭依据，会进产物的 note。
# ---------------------------------------------------------------------------
CONTINUITY: dict[str, dict] = {
    "han-wuyang": {
        "chain": ["han-wuyang", "weijin-jiangdong", "song-wu", "mingqing-wu"],
        "sources": ["fangyan-5", "fangyan-8", "fangyan-9", "hanshu-28x"],
        "reason": "吴语承袭线起点：扬雄《方言》以「吳揚之間」立说，lineage 链 "
                  "han-wuyang→weijin-jiangdong→song-wu→mingqing-wu 完整，"
                  "学界对六朝以来江南话连续性有共识。",
    },
    "song-wu": {
        "chain": ["han-wuyang", "weijin-jiangdong", "song-wu", "mingqing-wu"],
        "sources": ["lu"],
        "reason": "陆游《老学庵笔记》卷二「今吳人正謂之落蘇」；lineage 链 "
                  "han-wuyang→weijin-jiangdong→song-wu→mingqing-wu 完整。",
    },
    "mingqing-wu": {
        "chain": ["han-wuyang", "weijin-jiangdong", "song-wu", "mingqing-wu"],
        "sources": ["mingqing-kezuo-1"],
        "reason": "顾起元《客座赘语》卷一以「吳人」与「留都」「閩人」「齊人」并举；"
                  "lineage 链 han-wuyang→weijin-jiangdong→song-wu→mingqing-wu 完整。",
    },
    "song-hang": {
        "chain": [],
        "sources": ["wang", "wangSiku", "lu"],
        "reason": "王辟之《渑水燕谈录》追述钱塘旧事、陆游《老学庵笔记》对避讳说存疑，"
                  "与 song-wu 同一承袭线的城邑旁证；本记录不在 lineage 里，故 chain 为空。",
    },
}

# ---------------------------------------------------------------------------
# B 档：承袭链成立但今日构成不够单一（首位 < DOMINANT），只写「今多属 X、Y、Z」。
# 评估报告 §3 只列了 weijin-jiangdong、weijin-jiangnan；这里把同一条江南链上
# 的 song-jiangnan、mingqing-jiangnan 一并纳入，保证同一地域跨时期口径一致。
# ---------------------------------------------------------------------------
LINEAGE_B: dict[str, dict] = {
    "weijin-jiangdong": {
        "chain": ["han-wuyang", "weijin-jiangdong", "song-wu", "mingqing-wu"],
        "sources": ["guopu"],
        "reason": "郭璞《方言注》屡以「今江東」立说；上下游 lineage 完整，但今日吴语只占半数不到，"
                  "另有江淮官话、徽语，只能写多个名字。",
    },
    "weijin-jiangnan": {
        "chain": ["weijin-jiangnan", "song-jiangnan", "mingqing-jiangnan"],
        "sources": ["yan", "fengcao"],
        "reason": "颜之推《颜氏家训》音辞／风操以江南立说；lineage 链 "
                  "weijin-jiangnan→song-jiangnan→mingqing-jiangnan 完整，但今日构成不够单一。",
    },
    "song-jiangnan": {
        "chain": ["weijin-jiangnan", "song-jiangnan", "mingqing-jiangnan"],
        "sources": ["song-jilei-xia"],
        "reason": "庄绰《鸡肋编》卷下以江南与西北、浙人并举；lineage 链完整，但今日构成不够单一。",
    },
    "mingqing-jiangnan": {
        "chain": ["weijin-jiangnan", "song-jiangnan", "mingqing-jiangnan"],
        "sources": ["mingqing-minxiaoji"],
        "reason": "周亮工《闽小记》卷一以「江南」与「閩地」「京師」并举；lineage 链完整，"
                  "但今日构成不够单一。",
    },
}

# ---------------------------------------------------------------------------
# 永不加注：即使将来源数据变化、占比达标，也不许给这些记录挂现代名。
# {groups} 会被替换成该记录在现代层跨到的大区个数。
# ---------------------------------------------------------------------------
NEVER: dict[str, str] = {
    "song-nan": "原称是人群称谓（南人），今天横跨 {groups} 个现代大区，永不加注。",
    "song-bei": "原称是人群称谓（北人），今天横跨 {groups} 个现代大区，永不加注。",
}

# ---------------------------------------------------------------------------
# B 档附注：今日构成成立，但承袭有争议／有移民替换，界面应当把这句话一起显示。
# ---------------------------------------------------------------------------
CAUTIONS: dict[str, str] = {
    "han-liangyi": "现代四川话经明清移民重组（仓库记录 mingqing-move「湖广填四川」、来源 sichuan），"
                   "只写今日构成，不表示承袭。",
    "weijin-liangyi": "现代四川话经明清移民重组（仓库记录 mingqing-move「湖广填四川」、来源 sichuan），"
                      "只写今日构成，不表示承袭。",
    "song-shu": "现代四川话经明清移民重组（仓库记录 mingqing-move「湖广填四川」、来源 sichuan），"
                "只写今日构成，不表示承袭。",
    "song-min": "闽语的形成期本身有争议，不往宋代以前推。",
    "mingqing-min": "闽语的形成期本身有争议，不往宋代以前推。",
    "mingqing-minren": "闽语的形成期本身有争议，不往宋代以前推。",
    "mingqing-yue": "客家话的形成年代有争议（来源 south），不往前推。",
}

# ---------------------------------------------------------------------------
# 现代层没有几何的省：这些省在 dialect-atlas.js 里一个带中心的单位都没有，
# 落进这些省的历史区域无法统计，必须不加注。探针坐标是省会的概略位置，
# 只用于「多边形是否伸进这个省」的粗判，不参与占比计算。
# ---------------------------------------------------------------------------
NO_GEOMETRY_PROBES: dict[str, tuple[float, float]] = {
    "台湾省": (25.03, 121.56),
    "香港特别行政区": (22.32, 114.17),
}

HEADER = """// 历史文献区域「今多属」旁挂表，由 analysis/build_historical_modern_links.py 生成，请勿手工修改。
// 口径：今日构成 ≠ 承袭关系；判定在现代方言区一级做，不写裸「官话」。
// 页面按记录 id 取值，data/atlas-data.js 与 data/dialect-atlas.js 都不改动。
"""

LEVELS = {
    "A": "今日首位方言区占比达标，且有 lineage 链或学界公认的承袭关系；可写「今多属 X」，可加「承袭」。",
    "B": "今日首位方言区占比达标但承袭有争议／有移民替换，或承袭链成立但今日构成不够单一；"
         "只写「今多属 X、Y」，不写承袭。",
    "C": "今日分散、原称是人群称谓、或现代层没有几何；不加注（show=false）。",
}


class SourceError(RuntimeError):
    """源数据读不出来或自相矛盾。"""


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


def load_js(path: Path, prefix: str) -> dict:
    text = path.read_text(encoding="utf-8")
    index = text.index(prefix)
    body = text[index + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


# ---------------------------------------------------------------------------
# 几何：与评估报告同一套射线法，保证百分比可复算。
# ---------------------------------------------------------------------------
def inside(lat: float, lon: float, polygon: list[list[float]]) -> bool:
    """点是否落在多边形内。polygon 是 Leaflet 的 [纬度, 经度] 序列。"""
    count = len(polygon)
    crossed = False
    previous = count - 1
    for index in range(count):
        lat_i, lon_i = polygon[index][0], polygon[index][1]
        lat_j, lon_j = polygon[previous][0], polygon[previous][1]
        if ((lat_i > lat) != (lat_j > lat)) and (
                lon < (lon_j - lon_i) * (lat - lat_i) / (lat_j - lat_i + 1e-12) + lon_i):
            crossed = not crossed
        previous = index
    return crossed


def bbox(polygon: list[list[float]]) -> tuple[float, float, float, float]:
    lats = [point[0] for point in polygon]
    lons = [point[1] for point in polygon]
    return min(lats), max(lats), min(lons), max(lons)


# ---------------------------------------------------------------------------
# 源数据
# ---------------------------------------------------------------------------
def region_records(atlas: dict) -> list[dict]:
    """atlas-data.js 里 kind=region 的记录，保持文件里的先后顺序。"""
    return [record for era in atlas["eras"] for record in era.get("records", [])
            if record.get("kind") == "region"]


def county_units(modern: dict) -> list[dict]:
    """有中心点的县级单位。地级汇总单位不计入，避免与县级重复计数。"""
    units = []
    for unit in modern["units"]:
        geometry = unit.get("geometry")
        if unit.get("precision") != "县级" or not isinstance(geometry, dict):
            continue
        if geometry.get("centerLon") is None or geometry.get("centerLat") is None:
            continue
        units.append(unit)
    return units


def modern_names(modern: dict) -> tuple[set[str], set[str], dict[str, str]]:
    """返回（大区名集合、方言区名集合、方言区 → 大区名）。"""
    groups = {node["name"] for node in modern["nodes"] if node["level"] == "group"}
    areas = {node["name"] for node in modern["nodes"] if node["level"] == "area"}
    area_group: dict[str, str] = {}
    for unit in modern["units"]:
        for record in unit.get("records", []):
            area, group = record.get("area"), record.get("groupName")
            if area is None or group is None:
                raise SourceError(f"单位 {unit.get('id')} 的归属记录缺 area 或 groupName")
            if area not in areas or group not in groups:
                raise SourceError(f"单位 {unit.get('id')} 的归属 {group}/{area} 不在 nodes 里")
            if area_group.setdefault(area, group) != group:
                raise SourceError(f"方言区 {area} 同时挂在大区 {area_group[area]} 和 {group} 下")
    return groups, areas, area_group


def no_geometry_provinces(modern: dict) -> dict[str, tuple[float, float]]:
    """整省都没有几何的省 → 探针坐标。缺探针就报错，不允许悄悄放过。"""
    with_geometry: set[str] = set()
    without: set[str] = set()
    for unit in modern["units"]:
        geometry = unit.get("geometry")
        has_center = (isinstance(geometry, dict)
                      and geometry.get("centerLon") is not None
                      and geometry.get("centerLat") is not None)
        (with_geometry if has_center else without).add(unit.get("province"))
    probes = {}
    for province in sorted(without - with_geometry):
        if province not in NO_GEOMETRY_PROBES:
            raise SourceError(f"省份 {province} 在现代层完全没有几何，但 NO_GEOMETRY_PROBES 里没有它的探针")
        probes[province] = NO_GEOMETRY_PROBES[province]
    return probes


def lineage_pairs(years: dict) -> set[tuple[str, str]]:
    return {(pair["from"], pair["to"]) for pair in years.get("lineage", [])}


# ---------------------------------------------------------------------------
# 统计与定级
# ---------------------------------------------------------------------------
def distribution(units: list[dict]) -> tuple[list[tuple[str, int]], list[tuple[str, int]]]:
    """按归属记录统计大区与方言区分布，降序。"""
    groups: dict[str, int] = {}
    areas: dict[str, int] = {}
    for unit in units:
        for record in unit.get("records", []):
            groups[record["groupName"]] = groups.get(record["groupName"], 0) + 1
            areas[record["area"]] = areas.get(record["area"], 0) + 1
    return (sorted(groups.items(), key=lambda item: (-item[1], item[0])),
            sorted(areas.items(), key=lambda item: (-item[1], item[0])))


def shares(pairs: list[tuple[str, int]], total: int) -> list[dict]:
    if not total:
        return []
    return [{"name": name, "share": round(count / total, SHARE_DIGITS)} for name, count in pairs]


def grade(record_id: str, lead_group: str | None, lead_share: float) -> str:
    """按门槛自动定级；CONTINUITY / LINEAGE_B / NEVER 在 build() 里另行覆盖。"""
    if lead_group is None:
        return "C"
    need = MANDARIN_DOMINANT if lead_group == MANDARIN_GROUP else DOMINANT
    return "B" if lead_share >= need else "C"


def today_names(areas: list[tuple[str, int]], total: int, level: str) -> list[str]:
    """建议展示的现代方言区名。A 档只给首位一个名字，其余按 SECONDARY 补到 MAX_TODAY。"""
    if not total:
        return []
    names = [areas[0][0]]
    if level == "A":
        return names
    for name, count in areas[1:]:
        if len(names) >= MAX_TODAY:
            break
        if count / total >= SECONDARY:
            names.append(name)
    return names


def note_text(level: str, areas: list[tuple[str, int]], total: int, today: list[str],
              continuity_reason: str | None, caution: str | None) -> str:
    """一句话说明。show=true 时以 label 开头，show=false 时说明为什么不加注。"""
    sentences: list[str] = []
    if level == "C":
        if not total:
            sentences.append("现代层在这一带没有几何，无法统计，不加注。")
        else:
            top = "、".join(name for name, _ in areas[:MAX_TODAY])
            sentences.append(f"今跨{top}，无单一对应，不加注。")
    else:
        sentence = "今多属" + "、".join(today)
        others = [name for name, count in areas[1:]
                  if name not in today and count / total >= NOTE_FLOOR]
        if others:
            sentence += ("；" + "、".join(others) + "各占一部分") if level == "A" \
                else ("；另有" + "、".join(others))
        sentences.append(sentence + "。")
    for extra in (continuity_reason, caution):
        if extra:
            sentences.append(extra if extra.endswith("。") else extra + "。")
    return "".join(sentences)


def build(atlas: dict, modern: dict, years: dict) -> dict:
    units = county_units(modern)
    _, _, area_group = modern_names(modern)
    probes = no_geometry_provinces(modern)
    pairs = lineage_pairs(years)
    source_keys = set(atlas.get("sources", {}))

    for table, name in ((CONTINUITY, "CONTINUITY"), (LINEAGE_B, "LINEAGE_B")):
        for record_id, spec in table.items():
            chain = spec["chain"]
            for left, right in zip(chain, chain[1:]):
                if (left, right) not in pairs:
                    raise SourceError(f"{name} 里 {record_id} 的承袭链 {left}→{right} 不在 lineage 里")
            if chain and record_id not in chain:
                raise SourceError(f"{name} 里 {record_id} 不在自己的承袭链上")
            missing = [key for key in spec["sources"] if key not in source_keys]
            if missing:
                raise SourceError(f"{name} 里 {record_id} 的来源键不在 atlas-data.js 里：{'、'.join(missing)}")
            if not spec["reason"]:
                raise SourceError(f"{name} 里 {record_id} 没有写 reason")

    county_list = {}
    if COUNTY_LIST_JSON.exists():
        county_list = json.loads(COUNTY_LIST_JSON.read_text(encoding="utf-8")) or {}
    records: dict[str, dict] = {}
    for record in region_records(atlas):
        record_id = record["id"]
        polygon = record.get("coordinates")
        if not polygon:
            raise SourceError(f"{record_id} 是文献区域却没有 coordinates")
        listed = county_list.get(record_id)
        if listed:
            listed_ids = set(listed)
            hit = [unit for unit in units if unit["id"] in listed_ids]
            covered = []
        else:
            min_lat, max_lat, min_lon, max_lon = bbox(polygon)
            hit = [unit for unit in units
                   if min_lat <= unit["geometry"]["centerLat"] <= max_lat
                   and min_lon <= unit["geometry"]["centerLon"] <= max_lon
                   and inside(unit["geometry"]["centerLat"], unit["geometry"]["centerLon"], polygon)]
            covered = [province for province, (lat, lon) in probes.items()
                       if inside(lat, lon, polygon)]
        group_pairs, area_pairs = distribution(hit)
        total = sum(count for _, count in area_pairs)

        lead_area = area_pairs[0][0] if area_pairs else None
        lead_share = area_pairs[0][1] / total if total else 0.0
        lead_group = area_group.get(lead_area) if lead_area else None

        level = grade(record_id, lead_group, lead_share)
        continuity = False
        continuity_reason = None
        if record_id in CONTINUITY and not covered:
            if level != "B":
                raise SourceError(
                    f"{record_id} 进了 CONTINUITY，但自动定级是 {level}（首位 {lead_area} "
                    f"{lead_share:.3f}），A 档要求首位占比达标")
            level = "A"
            continuity = True
            continuity_reason = "承袭依据：" + CONTINUITY[record_id]["reason"]
        elif record_id in LINEAGE_B and not covered:
            if level != "C":
                raise SourceError(
                    f"{record_id} 进了 LINEAGE_B，但自动定级是 {level}，不需要人工覆盖")
            level = "B"
            continuity_reason = "承袭链依据：" + LINEAGE_B[record_id]["reason"]
        if covered:
            # 现代层在台湾、香港没有几何，统计看不到这一带，宁可不加注。
            level = "C"

        today = today_names(area_pairs, total, level) if level != "C" else []
        note = note_text(level, area_pairs, total, today, continuity_reason,
                         CAUTIONS.get(record_id))
        if record_id in NEVER:
            if level != "C":
                raise SourceError(f"{record_id} 在 NEVER 里，却定成了 {level}")
            note += NEVER[record_id].format(groups=len(group_pairs))
        if covered:
            note = (f"多边形伸进现代层没有几何的{'、'.join(covered)}，"
                    "这一带无法统计，不加注。")

        records[record_id] = {
            "kind": record["kind"],
            "name": record["name"],
            "level": level,
            "show": level != "C",
            "continuity": continuity,
            "modern": lead_area,
            "share": round(lead_share, SHARE_DIGITS) if total else 0.0,
            "today": today,
            "label": ("今多属" + "、".join(today)) if today else "",
            "note": note,
            "units": len(hit),
            "records": total,
            "groups": shares(group_pairs, total),
            "areas": shares(area_pairs, total),
        }

    return {
        "version": 1,
        "generatedBy": "analysis/build_historical_modern_links.py",
        "source": {
            "atlas": "data/atlas-data.js",
            "modern": "data/dialect-atlas.js",
            "lineage": "data/historical-years.js",
        },
        "scope": "atlas-data.js 里 kind=region 的历史文献区域；site / contact / migration / unlocated 不进本表",
        "method": {
            "unitFilter": "dialect-atlas.js 里 precision=县级 且 geometry 有 centerLon/centerLat 的单位",
            "match": "射线法：县级单位中心点落入历史区域的 coordinates 多边形（[纬度, 经度]）",
            "weight": "按 units[].records 的归属记录计数，一个单位可贡献多条记录；地级汇总单位不计入",
            "share": "首位现代方言区（area）的归属记录占比",
            "thresholds": {"dominant": DOMINANT, "mandarinDominant": MANDARIN_DOMINANT},
            "caveat": "今日构成不等于承袭关系；判定在方言区一级做，不写裸「官话」",
        },
        "levels": LEVELS,
        "records": records,
    }


def validate(payload: dict, atlas: dict, modern: dict) -> list[str]:
    """按口径复核一份旁挂表（生成的或文件里读出来的），返回问题列表。"""
    problems: list[str] = []
    records = payload.get("records", {})
    if not records:
        return ["records 为空"]

    groups, areas, area_group = modern_names(modern)
    probes = no_geometry_provinces(modern)
    regions = {record["id"]: record for record in region_records(atlas)}
    source_keys = set(atlas.get("sources", {}))

    for record_id in regions:
        if record_id not in records:
            problems.append(f"records 里缺少文献区域 {record_id}")
    for record_id in records:
        if record_id not in regions:
            problems.append(f"records 里多出 atlas-data.js 没有的文献区域 {record_id}")

    for record_id, item in records.items():
        level = item.get("level")
        if level not in ("A", "B", "C"):
            problems.append(f"{record_id} 的 level 是 {level!r}，只能是 A/B/C")
            continue
        if item.get("show") is not (level != "C"):
            problems.append(f"{record_id} 是 {level} 档，show 必须是 {level != 'C'}")
        if item.get("continuity") is not (level == "A"):
            problems.append(f"{record_id} 的 continuity 必须是 {level == 'A'}")
        today = item.get("today") or []
        if level == "C" and today:
            problems.append(f"{record_id} 是 C 档，today 必须为空")
        if level != "C" and not today:
            problems.append(f"{record_id} 是 {level} 档，today 不能为空")
        for name in today:
            if name not in areas:
                problems.append(f"{record_id} 的 today 里有现代层没有的方言区 {name}")
            if name == MANDARIN_GROUP:
                problems.append(f"{record_id} 的 today 里出现了裸「官话」，必须下钻到方言区")
        if item.get("modern") is not None and item["modern"] not in areas:
            problems.append(f"{record_id} 的 modern {item['modern']!r} 不是现代层的方言区")
        if item.get("label") != (("今多属" + "、".join(today)) if today else ""):
            problems.append(f"{record_id} 的 label 与 today 对不上")
        if level == "A":
            if not (item.get("share") or 0) >= DOMINANT:
                problems.append(f"{record_id} 是 A 档，share 必须 ≥ {DOMINANT}")
            if record_id not in CONTINUITY:
                problems.append(f"{record_id} 是 A 档，却不在 CONTINUITY 里")
            elif not CONTINUITY[record_id]["sources"]:
                problems.append(f"{record_id} 是 A 档，CONTINUITY 里必须写来源键")
            if not all(key in source_keys for key in CONTINUITY.get(record_id, {}).get("sources", [])):
                problems.append(f"{record_id} 的承袭来源键不在 atlas-data.js 里")
        if level == "B" and (item.get("share") or 0) < DOMINANT and record_id not in LINEAGE_B:
            problems.append(f"{record_id} 是 B 档但首位占比不足 {DOMINANT}，必须在 LINEAGE_B 里")
        if level != "C" and record_id in NEVER:
            problems.append(f"{record_id} 在 NEVER 里，不许加注")
        if not isinstance(item.get("note"), str) or not item["note"]:
            problems.append(f"{record_id} 缺少 note")
        polygon = regions.get(record_id, {}).get("coordinates") or []
        covered = [province for province, (lat, lon) in probes.items()
                   if polygon and inside(lat, lon, polygon)]
        if covered and level != "C":
            problems.append(f"{record_id} 伸进现代层没有几何的{'、'.join(covered)}，必须不加注")
        for field in ("groups", "areas"):
            entries = item.get(field) or []
            total = sum(entry["share"] for entry in entries)
            if entries and abs(total - 1.0) > 0.01:
                problems.append(f"{record_id} 的 {field} 占比合计 {total:.3f}，应约等于 1")
            names = groups if field == "groups" else areas
            for entry in entries:
                if entry["name"] not in names:
                    problems.append(f"{record_id} 的 {field} 里有现代层没有的名字 {entry['name']}")
        if item.get("areas"):
            lead = item["areas"][0]
            if lead["name"] != item.get("modern"):
                problems.append(f"{record_id} 的 modern {item.get('modern')!r} 不是 areas 的首位 {lead['name']!r}")
            if abs(lead["share"] - (item.get("share") or 0)) > 1e-9:
                problems.append(f"{record_id} 的 share 与 areas 首位占比对不上")
            if level != "C" and area_group.get(lead["name"]) == MANDARIN_GROUP \
                    and lead["share"] < MANDARIN_DOMINANT and record_id not in LINEAGE_B:
                problems.append(f"{record_id} 首位是官话下面的方言区，占比 {lead['share']} 不足 {MANDARIN_DOMINANT}")

    return problems


def describe_differences(actual: dict, expected: dict) -> list[str]:
    """文件里的旁挂表与重新生成的结果差在哪，一条一条说清楚。"""
    notes: list[str] = []
    for key in ("version", "generatedBy", "source", "scope", "method", "levels"):
        if actual.get(key) != expected.get(key):
            notes.append(f"{key} 不一致：文件里是 {actual.get(key)!r}，重新生成是 {expected.get(key)!r}")

    actual_records = actual.get("records", {})
    expected_records = expected["records"]
    for record_id in sorted(set(actual_records) | set(expected_records)):
        if record_id not in actual_records:
            notes.append(f"records 里缺少 {record_id}")
        elif record_id not in expected_records:
            notes.append(f"records 里多出 {record_id}")
        elif actual_records[record_id] != expected_records[record_id]:
            notes.append(f"records.{record_id} 不一致：文件里是 {actual_records[record_id]!r}，"
                         f"重新生成是 {expected_records[record_id]!r}")
    return notes


def render(payload: dict) -> str:
    return (HEADER + LINKS_PREFIX
            + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
            + ";\n")


def counts_line(payload: dict) -> str:
    tally = {"A": 0, "B": 0, "C": 0}
    for item in payload["records"].values():
        tally[item["level"]] += 1
    return "、".join(f"{level} 档 {tally[level]}" for level in ("A", "B", "C"))


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对历史区域「今多属」旁挂表")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)

    try:
        atlas = load_js(ATLAS_JS, ATLAS_PREFIX)
        modern = load_js(MODERN_JS, MODERN_PREFIX)
        years = load_js(YEARS_JS, YEARS_PREFIX)
        payload = build(atlas, modern, years)
    except (SourceError, ValueError, KeyError, OSError) as error:
        say(f"✗ 源数据有问题：{error}")
        return 1

    problems = validate(payload, atlas, modern)
    if problems:
        for problem in problems:
            say(f"✗ {problem}")
        return 1

    expected = render(payload)

    if args.check:
        if not LINKS_JS.exists():
            say(f"✗ 缺少 {LINKS_JS.relative_to(ROOT)}")
            return 1
        text = LINKS_JS.read_text(encoding="utf-8")
        if text == expected:
            say(f"✓ {LINKS_JS.relative_to(ROOT)} 与源数据一致（文献区域 {len(payload['records'])}、"
                f"{counts_line(payload)}）")
            return 0
        try:
            actual = load_js(LINKS_JS, LINKS_PREFIX)
        except (ValueError, OSError) as error:
            say(f"✗ {LINKS_JS.relative_to(ROOT)} 读不出来：{error}")
            return 1
        notes = describe_differences(actual, payload)
        for problem in validate(actual, atlas, modern):
            say(f"✗ 文件本身不合规则：{problem}")
        for note in notes[:40]:
            say(f"✗ {note}")
        if len(notes) > 40:
            say(f"…… 另有 {len(notes) - 40} 处差异")
        say("✗ data/historical-modern-links.js 与源数据不一致，"
            "请重新运行 python analysis/build_historical_modern_links.py")
        return 1

    LINKS_JS.write_text(expected, encoding="utf-8")
    say(f"已写入 {LINKS_JS.relative_to(ROOT)}：文献区域 {len(payload['records'])}、"
        f"{counts_line(payload)}，{LINKS_JS.stat().st_size} 字节")
    return 0


if __name__ == "__main__":
    sys.exit(main())
