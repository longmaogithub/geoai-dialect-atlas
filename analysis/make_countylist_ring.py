# -*- coding: utf-8 -*-
"""给「显式现代县清单」驱动的历史区域生成一个合法的 ``coordinates`` 环。

为什么需要它：``analysis/build_historical_region_shapes.py --county-list`` 让一条记录的几何
直接取「现代县并集」，但**记录本身仍然必须带一个合法环**——``tests/verify_history.py`` 会断言
``Polygon(record["coordinates"]).is_valid and .area > 0``，生成器也用这个环算
``rawRingAreaKm2`` / ``areaRatio``。这个脚本把「recordId + 县 unitId 列表」变成这样一个环：
**县质心的凸包**，再简化到 3–12 个顶点。

输出（stdout，JSON）：

* ``coordinates`` —— ``[[纬度, 经度], ...]``，**不闭合**，3–12 个顶点；
* ``vertexCount`` / ``ringAreaKm2`` / ``countyCount`` —— 供人工核对；
* ``hullSource`` —— ``centroid-hull``（正常）或 ``geometry-hull``（质心共线时的兜底）。

只读脚本：不改 ``data/`` 下任何文件。用法（仓库根目录）::

    python analysis/make_countylist_ring.py <recordId> d:江苏省:苏州市:吴中区 320102 ...
    python analysis/make_countylist_ring.py <recordId> --from-list data/historical-region-counties.json
    python analysis/make_countylist_ring.py <recordId> ... --out <仓库外路径>
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import MultiPoint, Polygon
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))

from build_historical_region_shapes import (  # noqa: E402  复用同一个等积投影与坐标精度
    CHINA_CENTER,
    COORD_DIGITS,
    COUNTY_GEOJSON,
    LocalProjection,
    polygons_of,
)

LAT_RANGE = (3.0, 54.0)
LON_RANGE = (73.0, 136.0)
MIN_VERTICES = 3
MAX_VERTICES = 12
# 简化容差阶梯（km，等积平面上）：从「不简化」开始逐级放粗，直到顶点数进 3–12
SIMPLIFY_LADDER_KM = (0.0, 1.0, 2.0, 3.0, 5.0, 8.0, 12.0, 18.0, 25.0, 35.0, 50.0, 70.0, 100.0, 150.0)


def load_features() -> tuple[dict[str, dict], dict[str, dict]]:
    payload = json.loads(COUNTY_GEOJSON.read_text(encoding="utf-8"))
    by_unit_id: dict[str, dict] = {}
    by_code: dict[str, dict] = {}
    for feature in payload["features"]:
        props = feature.get("properties") or {}
        unit_id = props.get("unitId")
        code = props.get("code")
        if unit_id:
            by_unit_id[str(unit_id)] = feature
        if code:
            by_code[str(code)] = feature
    return by_unit_id, by_code


def resolve(keys: list[str], by_unit_id: dict[str, dict], by_code: dict[str, dict]) -> list[dict]:
    features: list[dict] = []
    missing: list[str] = []
    seen: set[str] = set()
    for key in keys:
        feature = by_unit_id.get(key) or by_code.get(key)
        if feature is None:
            missing.append(key)
            continue
        unit_id = str(feature["properties"].get("unitId"))
        if unit_id in seen:
            continue
        seen.add(unit_id)
        features.append(feature)
    if missing:
        raise SystemExit(
            f"有 {len(missing)} 个键在 county-geometry.json 里找不到（只能用 unitId 或 code，不能用 name）："
            + "; ".join(missing)
        )
    return features


def ring_from(geom_km, proj: LocalProjection) -> list[list[float]] | None:
    """公里平面多边形 → 合法的不闭合 ``[lat, lng]`` 环；不合格返回 None。"""
    polys = polygons_of(geom_km)
    if not polys:
        return None
    poly = max(polys, key=lambda item: item.area)
    coords = list(poly.exterior.coords)
    if len(coords) > 1 and coords[0] == coords[-1]:
        coords = coords[:-1]
    if len(coords) < MIN_VERTICES:
        return None
    deg = proj.inverse(np.asarray(coords, dtype=float))
    ring = [[round(float(lat), COORD_DIGITS), round(float(lon), COORD_DIGITS)] for lon, lat in deg]
    # 去掉四舍五入后撞在一起的相邻点
    cleaned: list[list[float]] = []
    for point in ring:
        if cleaned and cleaned[-1] == point:
            continue
        cleaned.append(point)
    if len(cleaned) > 1 and cleaned[0] == cleaned[-1]:
        cleaned.pop()
    if not (MIN_VERTICES <= len(cleaned) <= MAX_VERTICES):
        return None
    for lat, lon in cleaned:
        if not (LAT_RANGE[0] <= lat <= LAT_RANGE[1] and LON_RANGE[0] <= lon <= LON_RANGE[1]):
            return None
    polygon = Polygon([(lon, lat) for lat, lon in cleaned])
    if not polygon.is_valid or polygon.area <= 0:
        return None
    return cleaned


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("record_id", help="历史区域记录 id")
    parser.add_argument("keys", nargs="*", help="县 unitId 或 code（不要用 name）")
    parser.add_argument("--from-list", type=Path, default=None,
                        help="从县清单 JSON 里取该 recordId 的县列表")
    parser.add_argument("--max-vertices", type=int, default=MAX_VERTICES, help="环顶点数上限（默认 12）")
    parser.add_argument("--out", type=Path, default=None, help="把结果 JSON 写到该路径（建议仓库外）")
    args = parser.parse_args()

    keys = list(args.keys)
    if args.from_list is not None:
        payload = json.loads(args.from_list.read_text(encoding="utf-8"))
        if args.record_id not in payload:
            raise SystemExit(f"{args.from_list} 里没有 {args.record_id}")
        keys = [str(key) for key in payload[args.record_id]]
    if not keys:
        raise SystemExit("没有给任何县：传 unitId / code，或用 --from-list")

    proj = LocalProjection(*CHINA_CENTER)
    by_unit_id, by_code = load_features()
    features = resolve(keys, by_unit_id, by_code)

    geoms_km = []
    centroids = []
    for feature in features:
        geom_deg = shapely.from_geojson(json.dumps(feature["geometry"]))
        geom_km = shapely.transform(geom_deg, proj.forward)
        if geom_km is None or geom_km.is_empty:
            continue
        geoms_km.append(geom_km)
        centroids.append(geom_km.centroid)
    if not geoms_km:
        raise SystemExit("解析出来的县几何全为空")

    hull_source = "centroid-hull"
    hull = MultiPoint(centroids).convex_hull
    if hull.geom_type != "Polygon" or hull.area <= 0:
        # 质心共线 / 只有一个县：退到「县几何并集的凸包」，保证仍是面
        hull_source = "geometry-hull"
        hull = unary_union(geoms_km).convex_hull
    if hull.geom_type != "Polygon" or hull.area <= 0:
        raise SystemExit("凸包退化成线或点，无法生成合法环")

    ring = None
    used_tolerance = None
    for tolerance in SIMPLIFY_LADDER_KM:
        candidate = hull if tolerance <= 0 else hull.simplify(tolerance, preserve_topology=True)
        if candidate is None or candidate.is_empty or not candidate.is_valid:
            continue
        ring = ring_from(candidate, proj)
        if ring is not None:
            used_tolerance = tolerance
            break
    if ring is None:
        raise SystemExit(f"简化到 {args.max_vertices} 个顶点以内失败，请人工检查这些县是否共线")

    ring_deg = Polygon([(lon, lat) for lat, lon in ring])
    ring_km = shapely.transform(ring_deg, proj.forward)
    result = {
        "recordId": args.record_id,
        "coordinates": ring,
        "vertexCount": len(ring),
        "ringAreaKm2": round(ring_km.area, 1),
        "countyCount": len(features),
        "countyAreaKm2": round(sum(geom.area for geom in geoms_km), 1),
        "hullSource": hull_source,
        "simplifyKm": used_tolerance,
        "counties": [
            {
                "unitId": str(feature["properties"].get("unitId")),
                "code": str(feature["properties"].get("code")),
                "name": str(feature["properties"].get("name")),
            }
            for feature in features
        ],
        "checks": {
            "vertexCount3to12": MIN_VERTICES <= len(ring) <= args.max_vertices,
            "notClosed": ring[0] != ring[-1],
            "polygonValid": bool(ring_deg.is_valid),
            "areaPositive": bool(ring_deg.area > 0),
            "latIn3to54": all(LAT_RANGE[0] <= lat <= LAT_RANGE[1] for lat, _ in ring),
            "lonIn73to136": all(LON_RANGE[0] <= lon <= LON_RANGE[1] for _, lon in ring),
        },
    }
    if not all(result["checks"].values()):
        raise SystemExit(f"生成的环没过合法性检查：{result['checks']}")

    text = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.out is not None:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text, encoding="utf-8")
        print(f"OK 写到 {args.out}")
    print(text)
    print("# 贴进 atlas-data.js 的 coordinates（[纬度, 经度]，不闭合）：")
    print(json.dumps(ring, ensure_ascii=False))
    print(f"# 县 {len(features)} 个，环面积 {result['ringAreaKm2']} km²（县面积之和 {result['countyAreaKm2']} km²）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
