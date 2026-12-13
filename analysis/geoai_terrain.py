"""地形屏障：主要河流与山脉，用于解释方言边界的位置。

数据源是公有领域的 Natural Earth 1:10m 矢量（河流中心线、地理区域面）。
为了不把 12 MB 的原始文件放进仓库，这里只缓存裁剪到中国范围的子集，
存放在 ``output/geoai-cache/``。下载失败或缓存缺失时，``load_terrain``
返回 ``None``，相关分析整段跳过，不影响其他结果。

用途：检验「方言边界是否比一般县界更贴近大河大山」，以及沿河边界与
非沿河边界的交界带宽度是否不同。
"""

from __future__ import annotations

import json
import urllib.request
from pathlib import Path

import numpy as np
from shapely.geometry import Point, box, shape
from shapely.strtree import STRtree

from geoai_data import OUTPUT

CACHE_DIR = OUTPUT / "geoai-cache"
CACHE_PATH = CACHE_DIR / "naturalearth-china.json"

SOURCES = {
    "rivers": (
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
        "geojson/ne_10m_rivers_lake_centerlines.geojson"
    ),
    "ranges": (
        "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/"
        "geojson/ne_10m_geography_regions_polys.geojson"
    ),
}
BBOX = (72.0, 17.0, 136.0, 55.0)
MIN_RIVER_LENGTH_DEG = 1.5      # 裁剪后长度不足 1.5°（约 150 km）的支流不计入「主要河流」
COORD_PRECISION = 3

# Natural Earth 的河流只有英文名，这里给中国境内能确定的中文名，方便图表标注。
# 有歧义的（如 Min 既可能是岷江也可能是闽江）不译，保留英文原名。
RIVER_NAME_ZH = {
    "Amur": "黑龙江", "Heilong Jiang": "黑龙江", "Argun’": "额尔古纳河",
    "Chang Jiang": "长江", "Yangtze": "长江", "Jinsha": "金沙江",
    "Tongtian": "通天河", "Tuotuo": "沱沱河",
    "Huang": "黄河", "Wei": "渭河", "Fen": "汾河", "Jing": "泾河",
    "Han": "汉江", "Huai": "淮河", "Yongding": "永定河", "Sanggan": "桑干河",
    "Luan": "滦河", "Daling": "大凌河", "Liao": "辽河", "Xiliao": "西辽河",
    "Xar Moron": "西拉木伦河", "Tao’er": "洮儿河",
    "Songhua": "松花江", "Di’er Songhua": "第二松花江", "Nen": "嫩江",
    "Muling": "穆棱河", "Ussuri": "乌苏里江", "Yalu": "鸭绿江", "Tumen": "图们江",
    "Gan": "赣江", "Xiang": "湘江", "Yuan": "沅江", "Wu": "乌江",
    "Jialing": "嘉陵江", "Dadu": "大渡河", "Yalong": "雅砻江", "Tuo": "沱江",
    "Xi": "西江", "Bei": "北江", "Dong": "东江", "Xun": "浔江",
    "Hongshui": "红水河", "Nanpan": "南盘江", "Yu": "郁江",
    "Zuo": "左江", "You": "右江", "Duliu": "都柳江",
    "Ou": "瓯江", "Fuchun": "富春江", "Jiulong": "九龙江",
    "Lancang": "澜沧江", "Nu": "怒江", "Salween": "萨尔温江", "Mekong": "湄公河",
    "Yarlung": "雅鲁藏布江", "Tarim": "塔里木河", "Yarkant": "叶尔羌河",
    "Qarqan": "车尔臣河", "Konqi": "孔雀河", "Ile": "伊犁河", "Ili": "伊犁河",
    "Ertis": "额尔齐斯河", "Ertix": "额尔齐斯河", "Irtysh": "额尔齐斯河",
    "Yurungkax": "玉龙喀什河",
}


def _localise(payload: dict) -> dict:
    """给缓存里的河流补中文名（缓存本身保持英文原名，便于与数据源核对）。"""
    for item in payload.get("rivers", []):
        if not item.get("name_zh"):
            item["name_zh"] = RIVER_NAME_ZH.get(item.get("name", ""), "")
    return payload



def _round_coords(coords):
    if isinstance(coords[0], (int, float)):
        return [round(float(c), COORD_PRECISION) for c in coords]
    return [_round_coords(c) for c in coords]


def _download(url: str, timeout: int = 120) -> dict | None:
    try:
        with urllib.request.urlopen(url, timeout=timeout) as response:
            return json.loads(response.read().decode("utf8"))
    except Exception:
        return None


def _clip_rivers(payload: dict) -> list[dict]:
    window = box(*BBOX)
    out = []
    for feat in payload.get("features", []):
        try:
            geom = shape(feat["geometry"])
        except Exception:
            continue
        if not geom.intersects(window):
            continue
        clipped = geom.intersection(window)
        if clipped.is_empty or clipped.length < MIN_RIVER_LENGTH_DEG:
            continue
        props = feat.get("properties", {})
        out.append({
            "name": props.get("name") or "",
            "name_en": props.get("name_en") or "",
            "rank": props.get("scalerank"),
            "geometry": _geojson(clipped),
        })
    return out


def _clip_ranges(payload: dict) -> list[dict]:
    window = box(*BBOX)
    out = []
    for feat in payload.get("features", []):
        props = feat.get("properties", {})
        if props.get("FEATURECLA") != "Range/mtn":
            continue
        try:
            geom = shape(feat["geometry"])
        except Exception:
            continue
        if not geom.intersects(window):
            continue
        clipped = geom.intersection(window)
        if clipped.is_empty:
            continue
        out.append({
            "name": props.get("NAME") or "",
            "name_zh": props.get("NAME_ZH") or "",
            "rank": props.get("SCALERANK"),
            "geometry": _geojson(clipped),
        })
    return out


def _geojson(geom) -> dict:
    raw = geom.__geo_interface__
    return {
        "type": raw["type"],
        "coordinates": _round_coords(raw["coordinates"]),
    }


def load_terrain() -> dict | None:
    """返回 ``{"rivers": [...], "ranges": [...]}``；不可用时返回 ``None``。"""
    if CACHE_PATH.exists():
        try:
            return _localise(json.loads(CACHE_PATH.read_text("utf8")))
        except (json.JSONDecodeError, UnicodeDecodeError):
            pass

    rivers_raw = _download(SOURCES["rivers"])
    ranges_raw = _download(SOURCES["ranges"])
    if rivers_raw is None or ranges_raw is None:
        return None
    payload = {
        "source": "Natural Earth 1:10m (public domain), clipped to China bbox",
        "bbox": list(BBOX),
        "min_river_length_deg": MIN_RIVER_LENGTH_DEG,
        "rivers": _clip_rivers(rivers_raw),
        "ranges": _clip_ranges(ranges_raw),
    }
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    CACHE_PATH.write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf8"
    )
    return _localise(payload)


def _geometries(items: list[dict]):
    return [shape(item["geometry"]) for item in items]


def nearest_distance_km(
    lat: np.ndarray, lon: np.ndarray, items: list[dict]
) -> tuple[np.ndarray, list[str]]:
    """每个点到最近要素的距离（km）与该要素名称。"""
    if not items:
        return np.full(len(lat), np.nan), [""] * len(lat)
    geoms = _geometries(items)
    tree = STRtree(geoms)
    dist = np.empty(len(lat))
    names = []
    for k in range(len(lat)):
        point = Point(float(lon[k]), float(lat[k]))
        idx = tree.nearest(point)
        deg = geoms[idx].distance(point)
        dist[k] = deg * 111.32 * np.cos(np.radians(float(lat[k])))
        item = items[int(idx)]
        names.append(item.get("name_zh") or item.get("name") or "")
    return dist, names


def barrier_summary(
    lat: np.ndarray, lon: np.ndarray, terrain: dict, threshold_km: float = 25.0
) -> dict:
    """统计落在河流/山脉 ``threshold_km`` 以内的比例。"""
    river_km, river_name = nearest_distance_km(lat, lon, terrain["rivers"])
    range_km, range_name = nearest_distance_km(lat, lon, terrain["ranges"])
    return {
        "river_distance_km": river_km,
        "river_name": river_name,
        "range_distance_km": range_km,
        "range_name": range_name,
        "river_share_within": float((river_km <= threshold_km).mean()),
        "range_share_within": float((range_km <= threshold_km).mean()),
        "threshold_km": threshold_km,
    }
