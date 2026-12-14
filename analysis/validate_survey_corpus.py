#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""校验 data/survey-corpus-ext.json。

两项检查：

1. schema 校验：顶层与各层字段齐全、precision 与 kind 等枚举取值合法、
   records[].placeId / sourceId 与 places[].sourceIds 都能对上、id 不重复、
   经纬度落在中国范围内、places[].atlasGroup 必须是 dialect-atlas.js 的 16 个方言大区之一。
   records[].note 是可选字段，但 word 为 `□`（有音无字）时必须带说明。
2. 点面相交：用 data/county-geometry.json 的县级（或地级汇总）边界，
   检查每个调查点的坐标是否落在它声明的行政区划范围内；落在外面的点
   额外算离边界的距离，并找出它实际落在哪个县。

用法：

    python analysis/validate_survey_corpus.py                 # 打印报告
    python analysis/validate_survey_corpus.py --json out.json # 另存机器可读报告
    python analysis/validate_survey_corpus.py --strict        # 有县界外的点时退出码为 1

退出码：schema 有错时为 1；--strict 下出现县界外的点也为 1。
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from collections import Counter
from pathlib import Path

from shapely.geometry import Point, shape
from shapely.ops import unary_union
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parent.parent
CORPUS_PATH = ROOT / "data" / "survey-corpus-ext.json"
GEOMETRY_PATH = ROOT / "data" / "county-geometry.json"

PRECISIONS = {"村", "乡镇", "县级", "市级", "省级"}
SOURCE_KINDS = {"方言志", "词典", "调查字表", "期刊论文", "学位论文", "数据库"}
CONFIDENCES = {"高", "中", "低"}

META_FIELDS = ["title", "builtAt", "crs"]
SOURCE_FIELDS = [
    "id", "name", "authors", "year", "publisher", "locator",
    "url", "doi", "license", "kind", "surveyPeriod",
]
PLACE_FIELDS = [
    "id", "name", "adminPath", "province", "city", "county", "town", "village",
    "latitude", "longitude", "precision", "coordSource", "group", "region",
    "subregion", "sub", "atlasGroup", "surveyYear", "sourceIds", "notes",
]
ATLAS_PATH = ROOT / "data" / "dialect-atlas.js"


def atlas_group_names() -> set[str]:
    """仓库 16 个方言大区的名称，取自 dialect-atlas.js 的图例与大区节点。"""
    text = ATLAS_PATH.read_text(encoding="utf-8")
    atlas = json.loads(text.split("=", 1)[1].strip().rstrip(";"))
    names = {node["name"] for node in atlas["nodes"] if node["level"] == "group"}
    legend = {item["name"] for item in atlas["meta"]["legend"]}
    if names != legend:
        raise SystemExit(f"[survey-corpus] dialect-atlas.js 的图例与大区节点不一致：{sorted(names ^ legend)}")
    return names


RECORD_FIELDS = [
    "id", "placeId", "concept", "word", "phonetic", "gloss",
    "sourceId", "locator", "confidence",
]

# 记录可带可选的 `note`（如 A 类有音无字的「原文无字形」），其余字段一律必填。
OPTIONAL_RECORD_FIELDS = ["note"]

# 取自 MCPDict 固定副本的记录来源：locator 必须带固定提交与行号。
MCP_TABLE_SOURCES = {"mcpdict", "mcpdict-words"}

# 字音管道的每点采集上限（analysis/build_survey_corpus_ext.py 的 MAX_PER_PLACE）。
CHAR_RECORDS_PER_PLACE = 15
# 栏目 / 语法标注改归字音来源的记录，note 以这段开头；它们不占上面的每点上限。
ANNOTATION_NOTE_PREFIX = "字表栏目/语法标注"

# 中国范围的粗略经纬度框（含南海诸岛），只用于挡住明显写错的坐标。
CHINA_BBOX = (73.0, 3.0, 136.0, 54.0)

KM_PER_DEGREE = 111.32


def load_json(path: Path):
    with path.open(encoding="utf-8") as fh:
        return json.load(fh)


# --------------------------------------------------------------------------
# 几何索引
# --------------------------------------------------------------------------

class CountyIndex:
    """按 unitId / 名称索引 data/county-geometry.json 的边界。"""

    def __init__(self, geojson: dict):
        self.features = geojson["features"]
        self.geoms = []
        self.by_unit: dict[str, object] = {}
        self.by_name: dict[str, list[int]] = {}
        self.by_province: dict[str, list[int]] = {}
        self.by_province_city: dict[tuple[str, str], list[int]] = {}

        for idx, feat in enumerate(self.features):
            props = feat["properties"]
            geom = shape(feat["geometry"])
            if not geom.is_valid:
                geom = geom.buffer(0)
            self.geoms.append(geom)
            self.by_unit[props["unitId"]] = geom
            self.by_name.setdefault(props["name"], []).append(idx)

            parts = props["unitId"].split(":")
            # unitId 形如 d:省:市:县 或 c:省:市:市
            if len(parts) >= 4:
                _, province, city, _ = parts[0], parts[1], parts[2], parts[3]
                self.by_province.setdefault(province, []).append(idx)
                self.by_province_city.setdefault((province, city), []).append(idx)

        self.tree = STRtree(self.geoms)

    def _union(self, indices):
        geoms = [self.geoms[i] for i in indices]
        return geoms[0] if len(geoms) == 1 else unary_union(geoms)

    def resolve(self, place: dict):
        """返回 (几何, 解析方式)。解析不到时几何为 None。

        县名与市名不同（普通县、县级市、市辖区）时按县级要素匹配；
        县名为空或与市名相同（不设区的地级市、直辖市、地级代表点）时，
        退到地级汇总：优先用 c: 要素，否则取本市全部县级要素的并集。
        """
        province = place.get("province") or ""
        city = place.get("city") or ""
        county = place.get("county") or ""

        if county and county != city:
            hits = [
                i for i in self.by_name.get(county, [])
                if self.features[i]["properties"]["unitId"].startswith(f"d:{province}:{city}:")
            ]
            if hits:
                return self._union(hits), "县级"
            hits = [
                i for i in self.by_name.get(county, [])
                if self.features[i]["properties"]["unitId"].startswith(f"d:{province}:")
            ]
            if hits:
                return self._union(hits), "县级（本省同名）"
            hits = [
                i for i in self.by_name.get(county, [])
                if self.features[i]["properties"]["unitId"].startswith(f"c:{province}:")
            ]
            if hits:
                return self._union(hits), "县级（地级要素同名）"

        if city:
            unit = self.by_unit.get(f"c:{province}:{city}:{city}")
            if unit is not None:
                return unit, "地级汇总"
            hits = self.by_province_city.get((province, city), [])
            if hits:
                return self._union(hits), "地级汇总"

        if province:
            hits = self.by_province.get(province, [])
            if hits:
                return self._union(hits), "省级汇总"

        return None, "未解析"

    def containing(self, point: Point):
        """返回包含该点的要素下标列表。"""
        out = []
        for idx in self.tree.query(point):
            if self.geoms[idx].contains(point):
                out.append(int(idx))
        return out

    def nearest(self, point: Point):
        """返回距离该点最近的要素下标。"""
        idx = self.tree.nearest(point)
        return int(idx)

    def name(self, idx: int) -> str:
        return self.features[idx]["properties"]["unitId"]


def km(deg: float, latitude: float) -> float:
    """把经纬度平面上的度数距离换算成近似公里。"""
    return deg * KM_PER_DEGREE * max(math.cos(math.radians(latitude)), 0.2)


# --------------------------------------------------------------------------
# 校验
# --------------------------------------------------------------------------

def locator_kind(text: str) -> str:
    """把词条定位分成能定位到具体记录的和只能定位到文件的。"""
    text = str(text)
    if "forms.csv ID=" in text:
        return "数据集记录 ID"
    if "fangyanzi.json 第" in text:
        return "数据集条目序号"
    if "tools/tables/output" in text and re.search(r"第\s*\d+\s*行", text):
        return "字表行号（固定提交）"
    if "p." in text or "页" in text:
        return "页码"
    if text.startswith("http"):
        return "仅文件 URL"
    return "其他"


def check_schema(corpus: dict) -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    def need(obj, fields, where):
        for field in fields:
            if field not in obj:
                errors.append(f"{where}：缺字段 {field}")

    meta = corpus.get("meta", {})
    need(meta, META_FIELDS, "meta")
    if meta.get("crs") != "WGS84":
        errors.append(f"meta.crs 应为 WGS84，实为 {meta.get('crs')!r}")

    sources = corpus.get("sources", {})
    for key, src in sources.items():
        where = f"sources[{key}]"
        need(src, SOURCE_FIELDS, where)
        if src.get("id") != key:
            errors.append(f"{where}：id 字段 {src.get('id')!r} 与键不一致")
        if src.get("kind") not in SOURCE_KINDS:
            errors.append(f"{where}：kind 取值非法 {src.get('kind')!r}")
        if src.get("year") is None:
            warnings.append(f"{where}：year 为空，出版年份待补")
        elif not isinstance(src.get("year"), int):
            errors.append(f"{where}：year 应为整数，实为 {src.get('year')!r}")
        if not (src.get("url") or src.get("doi") or src.get("locator")):
            errors.append(f"{where}：url / doi / locator 全为空，无法追溯")

    places = corpus.get("places", [])
    atlas_groups = atlas_group_names()
    seen_place: set[str] = set()
    for place in places:
        where = f"places[{place.get('id')}]"
        need(place, PLACE_FIELDS, where)
        if place.get("atlasGroup") not in atlas_groups:
            errors.append(f"{where}：atlasGroup 取值非法 {place.get('atlasGroup')!r}")
        pid = place.get("id")
        if pid in seen_place:
            errors.append(f"{where}：id 重复")
        seen_place.add(pid)
        if place.get("precision") not in PRECISIONS:
            errors.append(f"{where}：precision 取值非法 {place.get('precision')!r}")
        lat, lon = place.get("latitude"), place.get("longitude")
        if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
            errors.append(f"{where}：经纬度应为数值，实为 {lat!r} / {lon!r}")
        elif not (CHINA_BBOX[0] <= lon <= CHINA_BBOX[2] and CHINA_BBOX[1] <= lat <= CHINA_BBOX[3]):
            errors.append(f"{where}：经纬度 {lon}, {lat} 不在中国范围内")
        if not place.get("sourceIds"):
            errors.append(f"{where}：sourceIds 为空")
        for sid in place.get("sourceIds", []):
            if sid not in sources:
                errors.append(f"{where}：sourceIds 引用了不存在的来源 {sid!r}")
        if not place.get("coordSource"):
            errors.append(f"{where}：coordSource 为空")

    records = corpus.get("records", [])
    seen_record: set[str] = set()
    for rec in records:
        where = f"records[{rec.get('id')}]"
        need(rec, RECORD_FIELDS, where)
        rid = rec.get("id")
        if rid in seen_record:
            errors.append(f"{where}：id 重复")
        seen_record.add(rid)
        if rec.get("placeId") not in seen_place and rec.get("placeId") not in {
            p.get("id") for p in places
        }:
            errors.append(f"{where}：placeId {rec.get('placeId')!r} 找不到对应调查点")
        if rec.get("sourceId") not in sources:
            errors.append(f"{where}：sourceId {rec.get('sourceId')!r} 找不到对应来源")
        if rec.get("confidence") not in CONFIDENCES:
            errors.append(f"{where}：confidence 取值非法 {rec.get('confidence')!r}")
        if not rec.get("word"):
            errors.append(f"{where}：word 为空")
        # `note` 是可选字段：只有「有音无字」（word 记为 □）的记录必须带说明。
        note = rec.get("note")
        if note is not None and not isinstance(note, str):
            errors.append(f"{where}：note 应为字符串，实为 {note!r}")
        if rec.get("word") == "□" and not (isinstance(note, str) and note.strip()):
            errors.append(f"{where}：word 是 □（有音无字），note 必须说明原文无字形")
        loc = str(rec.get("locator", ""))
        if not loc:
            errors.append(f"{where}：locator 为空")
        elif rec.get("sourceId") in MCP_TABLE_SOURCES and "tools/tables/output" in loc:
            if "/master/" in loc or "/main/" in loc:
                warnings.append(f"{where}：locator 指向会变动的分支，行号无法长期复现")

    # 字音管道每点最多 15 条；栏目 / 语法标注改归字音来源的记录带 note 说明，不占这个上限。
    char_counts: Counter[str] = Counter()
    for rec in records:
        if rec.get("sourceId") != "mcpdict":
            continue
        note = rec.get("note") or ""
        if note.startswith(ANNOTATION_NOTE_PREFIX):
            if not (rec.get("concept") or "").strip():
                errors.append(f"records[{rec.get('id')}]：栏目/语法标注记录缺 concept（解釋原文）")
            continue
        char_counts[rec.get("placeId")] += 1
    for place_id, count in sorted(char_counts.items()):
        if count > CHAR_RECORDS_PER_PLACE:
            errors.append(f"调查点 {place_id}：字音记录 {count} 条，超过每点上限 {CHAR_RECORDS_PER_PLACE}")

    return errors, warnings


def coord_source_bucket(text: str) -> str:
    if "MCPDict" in text:
        return "MCPDict 漢字音典 BD-09 → WGS84"
    if "县级中心点" in text:
        return "县级中心点（county-geometry 质心）"
    if "Glottolog" in text:
        return "Glottolog v5.0（CLDF）"
    if "Nominatim" in text or "OSM" in text:
        return "OSM Nominatim"
    if "论文" in text or "原文" in text:
        return "论文/原文给出"
    return "其他"


def check_geometry(corpus: dict, index: CountyIndex, tolerance_km: float = 1.0):
    """返回 (界外点, 行政区划解析不到的点, 边界容差内的点, 无法校验的点)。"""
    outside: list[dict] = []
    unresolved: list[dict] = []
    tolerance: list[dict] = []
    unverifiable: list[dict] = []
    for place in corpus.get("places", []):
        lat, lon = place.get("latitude"), place.get("longitude")
        if not isinstance(lat, (int, float)) or not isinstance(lon, (int, float)):
            continue
        point = Point(lon, lat)
        geom, mode = index.resolve(place)
        county = place.get("county") or ""
        declared_county = bool(county) and county != (place.get("city") or "")
        if declared_county and not mode.startswith("县级"):
            unresolved.append({
                "id": place["id"], "name": place["name"],
                "adminPath": place.get("adminPath", ""),
                "precision": place.get("precision"),
                "fallback": mode,
                "notes": place.get("notes", ""),
            })
        if geom is None:
            unverifiable.append({
                "id": place["id"], "name": place["name"],
                "adminPath": place.get("adminPath", ""),
                "reason": "行政区划在 county-geometry.json 中解析不到边界",
            })
            continue
        if geom.contains(point) or geom.touches(point):
            continue

        dist_km = km(geom.distance(point), lat)
        actual = None
        hits = index.containing(point)
        if hits:
            actual = index.name(hits[0])
        else:
            nearest = index.nearest(point)
            actual = f"{index.name(nearest)}（最近要素）"

        if declared_county and not mode.startswith("县级"):
            # 所声明的县在边界数据里没有要素，点落在上级边界的空缺处，
            # 属于边界数据不全，不是坐标错位。
            unverifiable.append({
                "id": place["id"], "name": place["name"],
                "adminPath": place.get("adminPath", ""),
                "reason": f"所声明的县在 county-geometry.json 中缺失，坐标落在上级边界空缺处（{mode}）",
                "distanceKm": round(dist_km, 2),
                "actualUnit": actual,
            })
            continue

        item = {
            "id": place["id"], "name": place["name"],
            "adminPath": place.get("adminPath", ""),
            "precision": place.get("precision"),
            "coordSource": place.get("coordSource", ""),
            "resolveMode": mode,
            "reason": "坐标落在声明的行政区划之外",
            "distanceKm": round(dist_km, 2),
            "actualUnit": actual,
            "notes": place.get("notes", ""),
        }
        if dist_km <= tolerance_km:
            item["reason"] = f"坐标在声明边界外 {dist_km:.2f} km，未超简化容差"
            tolerance.append(item)
        else:
            outside.append(item)
    return outside, unresolved, tolerance, unverifiable


# --------------------------------------------------------------------------
# 报告
# --------------------------------------------------------------------------

def build_report(corpus: dict, index: CountyIndex, tolerance_km: float = 1.0) -> dict:
    errors, warnings = check_schema(corpus)
    outside, unresolved, tolerance, unverifiable = check_geometry(corpus, index, tolerance_km)

    places = corpus.get("places", [])
    records = corpus.get("records", [])
    sources = corpus.get("sources", {})

    by_precision = Counter(p.get("precision") for p in places)
    by_coord = Counter(coord_source_bucket(p.get("coordSource", "")) for p in places)
    by_group = Counter(p.get("group") for p in places)
    by_province = Counter(p.get("province") for p in places)
    records_per_place = Counter(r.get("placeId") for r in records)
    places_without_records = sorted(
        p["id"] for p in places if records_per_place.get(p["id"], 0) == 0
    )
    by_locator = Counter(locator_kind(r.get("locator", "")) for r in records)
    annotation_records = sum(
        1 for r in records
        if r.get("sourceId") == "mcpdict" and (r.get("note") or "").startswith(ANNOTATION_NOTE_PREFIX)
    )
    mapped_records = sum(
        1 for r in records if r.get("sourceId") == "mcpdict-words" and (r.get("gloss") or "").strip()
    )

    return {
        "meta": corpus.get("meta", {}),
        "counts": {
            "sources": len(sources),
            "places": len(places),
            "records": len(records),
            "annotationRecords": annotation_records,
            "mappedRecords": mapped_records,
        },
        "placesByPrecision": dict(by_precision),
        "placesByCoordSource": dict(by_coord),
        "placesByGroup": dict(by_group),
        "placesByAtlasGroup": dict(Counter(p.get("atlasGroup") for p in places)),
        "placesByProvince": dict(by_province),
        "sourcesByKind": dict(Counter(s.get("kind") for s in sources.values())),
        "recordsByLocator": dict(by_locator),
        "placesWithoutRecords": places_without_records,
        "schemaErrors": errors,
        "schemaWarnings": warnings,
        "outsidePoints": outside,
        "withinTolerance": tolerance,
        "unresolvedAdmin": unresolved,
        "unverifiablePoints": unverifiable,
        "toleranceKm": tolerance_km,
    }


def print_report(report: dict) -> None:
    counts = report["counts"]
    print("=" * 68)
    print(f"语料：{report['meta'].get('title')}（{report['meta'].get('builtAt')}，{report['meta'].get('crs')}）")
    print("=" * 68)
    print(f"来源数        {counts['sources']}")
    print(f"调查点数      {counts['places']}")
    print(f"词条记录数    {counts['records']}")
    print(f"  其中栏目/语法标注改归字音来源  {counts['annotationRecords']}")
    print(f"  其中概念映射过（gloss 存原释义）{counts['mappedRecords']}")

    print("\n调查点按精度分档")
    for key in ("村", "乡镇", "县级", "市级", "省级"):
        if key in report["placesByPrecision"]:
            print(f"  {key:<4}{report['placesByPrecision'][key]:>5}")

    print("\n坐标来源构成")
    for key, value in sorted(report["placesByCoordSource"].items(), key=lambda kv: -kv[1]):
        print(f"  {value:>4}  {key}")

    print("\n来源类型")
    for key, value in sorted(report["sourcesByKind"].items(), key=lambda kv: -kv[1]):
        print(f"  {value:>4}  {key}")

    print("\n方言大区分布（前 12）")
    for key, value in sorted(report["placesByGroup"].items(), key=lambda kv: -kv[1])[:12]:
        print(f"  {value:>4}  {key}")

    print("\n方言大区分布（atlasGroup 口径，16 大区）")
    for key, value in sorted(report["placesByAtlasGroup"].items(), key=lambda kv: -kv[1]):
        print(f"  {value:>4}  {key}")

    print("\n词条定位方式")
    for key, value in sorted(report["recordsByLocator"].items(), key=lambda kv: -kv[1]):
        print(f"  {value:>6}  {key}")

    print(f"\n没有任何词条的调查点：{len(report['placesWithoutRecords'])}")

    errors = report["schemaErrors"]
    print(f"\nschema 错误：{len(errors)}")
    for err in errors[:40]:
        print(f"  - {err}")
    if len(errors) > 40:
        print(f"  … 另有 {len(errors) - 40} 条")

    warnings = report["schemaWarnings"]
    print(f"\nschema 提示：{len(warnings)}")
    for warn in warnings[:40]:
        print(f"  - {warn}")
    if len(warnings) > 40:
        print(f"  … 另有 {len(warnings) - 40} 条")

    outside = report["outsidePoints"]
    print(f"\n落在声明行政区划之外的调查点：{len(outside)}")
    for item in outside:
        dist = "—" if item["distanceKm"] is None else f"{item['distanceKm']:.2f} km"
        print(
            f"  {item['id']}  {item['name']:<8} [{item['precision']}] "
            f"{item['adminPath']}"
        )
        print(
            f"      原因：{item['reason']}（边界解析方式：{item['resolveMode']}）"
            f"；离边界 {dist}；实际落在 {item['actualUnit']}"
        )

    unresolved = report["unresolvedAdmin"]
    print(f"\n声明的县在 county-geometry.json 中查不到、退到上级边界的调查点：{len(unresolved)}")
    for item in unresolved:
        print(
            f"  {item['id']}  {item['name']:<10} [{item['precision']}] "
            f"{item['adminPath']}（退到 {item['fallback']}）"
        )

    unverifiable = report["unverifiablePoints"]
    print(f"\n因边界数据缺该县而无法做点面校验的调查点：{len(unverifiable)}")
    for item in unverifiable:
        extra = ""
        if item.get("actualUnit"):
            extra = f"；离上级边界 {item['distanceKm']:.2f} km，最近要素 {item['actualUnit']}"
        print(f"  {item['id']}  {item['name']:<10} {item['adminPath']}：{item['reason']}{extra}")

    tolerance = report["withinTolerance"]
    print(
        f"\n落在声明边界外但未超 {report['toleranceKm']} km 简化容差的调查点：{len(tolerance)}"
    )
    for item in tolerance:
        print(
            f"  {item['id']}  {item['name']:<10} [{item['precision']}] "
            f"{item['adminPath']}：离边界 {item['distanceKm']:.2f} km；实际落在 {item['actualUnit']}"
        )
    print()


def main() -> int:
    parser = argparse.ArgumentParser(description="校验近现代方言补充语料")
    parser.add_argument("--json", dest="json_out", help="把报告另存为 JSON")
    parser.add_argument("--strict", action="store_true", help="有县界外的点时退出码为 1")
    parser.add_argument(
        "--tolerance-km", type=float, default=1.0,
        help="边界简化容差：落在声明边界外但不超过该距离的点只提示（默认 1.0）",
    )
    args = parser.parse_args()

    corpus = load_json(CORPUS_PATH)
    index = CountyIndex(load_json(GEOMETRY_PATH))
    report = build_report(corpus, index, args.tolerance_km)
    print_report(report)

    if args.json_out:
        out = Path(args.json_out)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"报告已写入 {out}")

    if report["schemaErrors"]:
        return 1
    if args.strict and report["outsidePoints"]:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
