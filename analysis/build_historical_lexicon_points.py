"""为历史时期的文献词例生成可上图的调查点：data/historical-lexicon-points.json。

输入（只读，一个字节都不改）：
  - data/historical-lexicon.json   词例（passages[].words[]）与来源表、地名表
  - data/atlas-data.js             历史要素的 kind 与坐标（城址 / 区域 / 接触带 / 待考）
  - data/historical-periods.js     记录 → 所属年代（periodId / appearYear / hideYear）
  - data/historical-region-shapes.json  文献区域在地图上真正画出来的平滑边界与标签锚点

输出：每条「可以上图」的词例一个点。
  - historyId 指向城址（kind=site）：直接取该城址坐标，coordinateKind="site"；
  - 指向文献区域（kind=region）：取地图上画的那块面的代表点，coordinateKind="region"；
  - 指向接触带（kind=contact）：坐标是起讫折线，取折线长度中点，coordinateKind="region"；
  - 指向位置待考（kind=unlocated）：不生成点，只在 meta.counts.unlocatedWords 里计数。

时期口径（保守）：点的时期一律按 historyId 在 data/historical-periods.js 里的 periodId 归属，
即「这条记录自己的年代」，与地图默认只画本年代证据的规则一致。跨期记录（hideYear 非空）
与材料大时期和记录年代对不上的词例标 periodUncertain=true，由界面写明「年代待考」，
不在后续年代里继续显示。

用法：
    python analysis/build_historical_lexicon_points.py            # 写文件
    python analysis/build_historical_lexicon_points.py --check    # 只核对，不写
"""
from __future__ import annotations

import argparse
import json
import math
import sys
from collections import Counter
from pathlib import Path

from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polylabel

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
LEXICON = DATA / "historical-lexicon.json"
ATLAS = DATA / "atlas-data.js"
PERIODS = DATA / "historical-periods.js"
SHAPES = DATA / "historical-region-shapes.json"
OUT = DATA / "historical-lexicon-points.json"

# 与 analysis/build_historical_region_shapes.py 的 POLYLABEL_TOLERANCE_DEG 保持一致（度，≈1.1 km）。
POLYLABEL_TOLERANCE_DEG = 0.01
COORD_DIGITS = 5
# 代表点必须落在中国境内的经纬度范围内（与 map.js 的 validLabelPoint 同一口径）。
CHINA_LAT = (3.0, 54.0)
CHINA_LNG = (73.0, 136.0)


def load_json(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def load_js_object(name: str, marker: str):
    text = (DATA / name).read_text(encoding="utf-8")
    body = text[text.index(marker) + len(marker):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def in_china(lat: float, lng: float) -> bool:
    return CHINA_LAT[0] <= lat <= CHINA_LAT[1] and CHINA_LNG[0] <= lng <= CHINA_LNG[1]


def round_point(lat: float, lng: float) -> list[float]:
    return [round(lat, COORD_DIGITS), round(lng, COORD_DIGITS)]


def shape_polygons(coordinates) -> list[Polygon]:
    """data/historical-region-shapes.json 的坐标：[[环, 洞], [环]]，点为 [纬度, 经度]。"""
    polygons = []
    for part in coordinates or []:
        if not part:
            continue
        rings = [[(point[1], point[0]) for point in ring] for ring in part if ring and len(ring) >= 4]
        if not rings:
            continue
        polygons.append(Polygon(rings[0], rings[1:]))
    return polygons


def atlas_polygon(coordinates) -> Polygon | None:
    """data/atlas-data.js 里文献区域的原始坐标：单个环，[[纬度, 经度], ...]。"""
    if not coordinates or len(coordinates) < 4:
        return None
    return Polygon([(point[1], point[0]) for point in coordinates])


def path_midpoint(coordinates) -> list[float]:
    """折线（接触带的起讫）按长度取中点；等距圆柱投影下算长度，误差可忽略。"""
    points = [(point[0], point[1]) for point in coordinates]
    if len(points) == 1:
        return round_point(*points[0])
    lat0 = sum(point[0] for point in points) / len(points)
    scale = math.cos(math.radians(lat0))
    projected = [(point[1] * scale, point[0]) for point in points]
    total = 0.0
    segments = []
    for start, end in zip(projected, projected[1:]):
        length = math.hypot(end[0] - start[0], end[1] - start[1])
        segments.append(length)
        total += length
    if total == 0:
        return round_point(*points[0])
    half = total / 2
    walked = 0.0
    for index, length in enumerate(segments):
        if walked + length >= half:
            ratio = 0.0 if length == 0 else (half - walked) / length
            start, end = points[index], points[index + 1]
            return round_point(start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio)
        walked += length
    return round_point(*points[-1])


def region_representative(record, shape) -> tuple[list[float], str]:
    """文献区域的代表点：优先用地图上真正画的那块面的标签锚点（保证落在面内）。

    形状文件缺失或锚点不在面内时，退回在原始环上取 polylabel，再退回质心。
    """
    if shape and shape.get("coordinates"):
        polygons = shape_polygons(shape["coordinates"])
        label = shape.get("labelPoint")
        if polygons and isinstance(label, list) and len(label) == 2:
            point = Point(label[1], label[0])
            if in_china(label[0], label[1]) and any(poly.covers(point) for poly in polygons):
                return round_point(label[0], label[1]), "label-point"
        if polygons:
            target = max(polygons, key=lambda poly: poly.area)
            try:
                point = polylabel(target, tolerance=POLYLABEL_TOLERANCE_DEG)
            except Exception:  # noqa: BLE001 - 几何异常一律退回质心
                point = None
            if point is not None and not point.is_empty and target.covers(point):
                return round_point(point.y, point.x), "polylabel"
            return round_point(target.centroid.y, target.centroid.x), "centroid"
    polygon = atlas_polygon(record.get("coordinates"))
    if polygon is None or polygon.is_empty:
        raise SystemExit(f"{record['id']}: 区域没有可用坐标")
    try:
        point = polylabel(polygon, tolerance=POLYLABEL_TOLERANCE_DEG)
    except Exception:  # noqa: BLE001
        point = None
    if point is not None and not point.is_empty and polygon.covers(point):
        return round_point(point.y, point.x), "polylabel"
    return round_point(polygon.centroid.y, polygon.centroid.x), "centroid"


def build() -> dict:
    lexicon = load_json("historical-lexicon.json")
    atlas = load_js_object("atlas-data.js", "window.ATLAS_DATA = ")
    periods = load_js_object("historical-periods.js", "window.ATLAS_PERIODS = ")
    shapes_doc = load_json("historical-region-shapes.json")

    records = {record["id"]: record for era in atlas["eras"] for record in era.get("records", [])}
    record_periods = periods["records"]
    period_by_id = {period["id"]: period for period in periods["periods"]}
    shapes = {item["id"]: item for group in shapes_doc.get("groups", []) for item in group.get("records", [])}
    places = lexicon.get("places", {})
    sources = lexicon.get("sources", {})

    points = []
    counts = Counter()
    period_counts = Counter()
    coordinate_kinds = Counter()
    methods = Counter()
    unlocated_words = 0
    uncertain_coordinates = 0
    uncertain_periods = 0

    for passage in lexicon.get("passages", []):
        source_id = passage.get("source", "")
        source = sources.get(source_id, {})
        for word in passage.get("words", []):
            history_id = word.get("historyId", "")
            record = records.get(history_id)
            if record is None:
                raise SystemExit(f"{word.get('id')}: historyId {history_id} 在 atlas-data.js 里没有对应记录")
            kind = record.get("kind")
            if kind == "unlocated":
                unlocated_words += 1
                continue
            if kind not in ("site", "region", "contact"):
                raise SystemExit(f"{word.get('id')}: 记录类型 {kind} 不在上图规则里")

            if kind == "site":
                coordinates = record.get("coordinates")
                if not coordinates or len(coordinates) != 2:
                    raise SystemExit(f"{word.get('id')}: 城址 {history_id} 没有坐标")
                point_coordinates = round_point(coordinates[0], coordinates[1])
                coordinate_kind = "site"
                method = "site-coordinates"
                uncertain = False
            elif kind == "region":
                point_coordinates, method = region_representative(record, shapes.get(history_id))
                coordinate_kind = "region"
                uncertain = True
            else:
                point_coordinates = path_midpoint(record.get("coordinates") or [])
                coordinate_kind = "region"
                method = "path-midpoint"
                uncertain = True

            if not in_china(point_coordinates[0], point_coordinates[1]):
                raise SystemExit(f"{word.get('id')}: 代表点 {point_coordinates} 不在中国境内")

            period_record = record_periods.get(history_id)
            if not period_record or period_record.get("periodId") not in period_by_id:
                raise SystemExit(f"{word.get('id')}: 记录 {history_id} 在 historical-periods.js 里没有年代")
            period = period_by_id[period_record["periodId"]]
            hide_year = period_record.get("hideYear")
            # 跨期记录（hideYear 非空）与材料大时期对不上记录年代的词例，时期一律标为待考。
            period_uncertain = hide_year is not None or passage.get("era") != period.get("eraName")

            place = places.get(history_id, {})
            points.append({
                "id": word.get("id", ""),
                "historyId": history_id,
                "recordKind": kind,
                "recordName": record.get("name", ""),
                "placeName": place.get("name", record.get("name", "")),
                "placeUpstream": place.get("nameUpstream", record.get("original", "")),
                "precision": record.get("precision", ""),
                "coordinates": point_coordinates,
                "coordinateKind": coordinate_kind,
                "coordinateMethod": method,
                "coordinateUncertain": uncertain,
                "periodId": period["id"],
                "periodName": period["name"],
                "periodYears": period.get("years", ""),
                "eraName": period.get("eraName", ""),
                "appearYear": period_record.get("appearYear"),
                "hideYear": hide_year,
                "periodUncertain": period_uncertain,
                "form": word.get("form", ""),
                "ipa": word.get("ipa"),
                "concept": word.get("concept", ""),
                "quote": passage.get("quote", ""),
                "anchor": passage.get("anchor"),
                "scope": word.get("scope"),
                "note": word.get("note"),
                "sourceId": source_id,
                "source": source.get("name", ""),
                "locator": source.get("locator", ""),
                "page": source.get("page"),
                "edition": source.get("edition", ""),
                "sourceUrl": source.get("url", ""),
                "passageEra": passage.get("era", ""),
                "passageDate": passage.get("date", ""),
            })
            counts[kind] += 1
            period_counts[period["id"]] += 1
            coordinate_kinds[coordinate_kind] += 1
            methods[method] += 1
            uncertain_coordinates += 1 if uncertain else 0
            uncertain_periods += 1 if period_uncertain else 0

    ids = [point["id"] for point in points]
    if len(set(ids)) != len(ids):
        raise SystemExit("词例 id 重复")

    return {
        "meta": {
            "generator": "analysis/build_historical_lexicon_points.py",
            "crs": "WGS84，coordinates 为 Leaflet [纬度, 经度]",
            "sources": [
                "data/historical-lexicon.json（词例、引文、来源表、地名表）",
                "data/atlas-data.js（记录 kind 与坐标；本文件只读，不改）",
                "data/historical-periods.js（记录 → 年代：periodId / appearYear / hideYear）",
                "data/historical-region-shapes.json（文献区域在地图上画出来的平滑边界与标签锚点）",
            ],
            "rules": [
                "城址（site）直接取该城址坐标，coordinateKind=site",
                "文献区域（region）取地图上画的那块面的代表点，coordinateKind=region",
                "接触带（contact）取起讫折线的长度中点，coordinateKind=region",
                "位置待考（unlocated）不上图，只计数",
                "时期按 historyId 的 periodId 归属；hideYear 非空或材料大时期与记录年代对不上时 periodUncertain=true",
            ],
            "counts": {
                "total": len(points),
                "site": counts.get("site", 0),
                "region": counts.get("region", 0),
                "contact": counts.get("contact", 0),
                "unlocated": 0,
                "unlocatedWords": unlocated_words,
            },
            "coordinateKinds": dict(coordinate_kinds),
            "coordinateMethods": dict(methods),
            "periods": {period["id"]: period_counts.get(period["id"], 0) for period in periods["periods"]},
            "uncertainCoordinates": uncertain_coordinates,
            "uncertainPeriods": uncertain_periods,
        },
        "points": points,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="生成历史文献词例调查点")
    parser.add_argument("--check", action="store_true", help="只核对现有文件，不写回")
    args = parser.parse_args()

    document = build()
    text = json.dumps(document, ensure_ascii=False, indent=1) + "\n"
    if args.check:
        if not OUT.exists():
            print("缺少 data/historical-lexicon-points.json")
            return 1
        current = OUT.read_text(encoding="utf-8")
        if current != text:
            print("data/historical-lexicon-points.json 与生成结果不一致，请重新生成")
            return 1
        print("✓ data/historical-lexicon-points.json 与源数据一致（%d 个点）" % len(document["points"]))
        return 0
    OUT.write_text(text, encoding="utf-8")
    counts = document["meta"]["counts"]
    print("已写 data/historical-lexicon-points.json：%d 个点（城址 %d / 区域 %d / 接触带 %d / 待考 %d 条不上图）"
          % (counts["total"], counts["site"], counts["region"], counts["contact"], counts["unlocatedWords"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
