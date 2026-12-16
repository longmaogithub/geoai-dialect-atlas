"""生成「近现代之前」文献区域的显示用几何（县级归属模型 v2：只精修边界）。

输入（只读）：

* ``data/atlas-data.js`` —— 原始坐标是唯一事实来源，本脚本不改它；
* ``data/county-geometry.json`` —— 县级单元的真实边界（底板；地级市与区县两层重叠，
  读进来先压成一层互不重叠的分区）；
* ``data/dialect-atlas.js`` —— 每个县级单元今日的方言区 / 方言大区归属（先验）；
* ``data/historical-modern-links.js`` —— 每条文献区域「今多属」的今日方言区构成（先验）。

输出：``data/historical-region-shapes.json`` —— 供 ``map.js`` 直接替换历史区域的
``coordinates``（Leaflet ``[lat, lng]``；多部件为 ``[[环, 洞], [环]]``）。

模型（对 ``atlas-data.js`` 里任意 ``kind = "region"`` 记录都成立，不写死任何 id）：

1. **证据点**：记录自带的 ``coordinates`` 环的每个顶点都是一条文献证据；环本身是
   「文献范围」的粗略示意，**范围以它为准**。
2. **候选县**（不外扩，没有 halo / buffer）：
   * 质心落在原始环内的县；
   * 含证据点（环顶点）的县；
   * 与环相交、且被环覆盖的面积占比 ≥ ``--area-share-min``（默认 0.35）的县。
3. **现代方言先验**：只作用在「被环切到一部分」的边界县上，按「今多属」给出的今日
   方言区 / 大区决定这个县归不归；整县在环内的县、含证据点的县不动。先验只削边，
   不用来外扩。
4. **连通性**：只保留含证据点的连通分量，去掉面积过小的孤岛。
5. **多数滤波**：邻接图上做 ``--filter-rounds`` 轮单县尖刺剔除；被完全包围、且确实
   与环相交的相容县补回来（填针孔，不外扩）。
6. **面积校准**：把「新面积 ÷ 原始环面积」拉回 ``[--area-ratio-min, --area-ratio-max]``
   （默认 0.85–1.25）。只做减法（按环覆盖率从低到高丢县，含证据点的县权重打 0.5 折），
   候选集之外一律不加。
7. **几何**：选中县并集 ∪ 环里没有县级底板的部分（西藏 / 台湾等，保留原始粗边界）
   → 闭合极细缝 → 丢碎片与针孔 → 回到经纬度 → 陆地裁剪 → 共享弧段拓扑简化
   （同一时期的相邻区域共用同一串顶点）→ 再裁一次陆地 → 四舍五入到 4 位小数。

重叠原样保留：文献区域的重叠是「两条记载的范围有交集」的语义信息，不切。

用法::

    python analysis/build_historical_region_shapes.py
    python analysis/build_historical_region_shapes.py --check
    python analysis/build_historical_region_shapes.py --offline --check   # 不联网
    python analysis/build_historical_region_shapes.py --out <仓库外路径>
    python analysis/build_historical_region_shapes.py --report-dir <仓库外目录>
    python analysis/build_historical_region_shapes.py --county-list <仓库外清单.json>

**显式现代县清单**（``--county-list``，默认 ``data/historical-region-counties.json``）：
``{"<recordId>": ["d:江苏省:苏州市:吴中区", "320102", ...]}``——键只能是 ``unitId`` 或
``code``，**不要用 name**（有 27 个重名）。命中的记录**短路**：直接取这些县的并集，
``offboard_km = None``，跳过候选选择 / 连通分量 / 多数滤波 / 面积校准（显式清单是人工
裁决，不该再被自动削）；``build_region_geometry()`` 与共享弧段简化照旧。命中的记录放进
**独立分组** ``<era.id>-countylist``，用独立的顶点 / 体积预算，现有四个分组的共享弧段与
预算完全不受影响。清单文件不存在或为空对象时，产物与没有这个功能时逐字节一致（``meta``
不多任何键），``--check`` 仍与已提交产物一致。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import sys
import tempfile
import urllib.request
from collections import defaultdict
from dataclasses import dataclass, field
from itertools import combinations
from pathlib import Path

import numpy as np
import shapely
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polylabel, unary_union

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ATLAS_JS = DATA / "atlas-data.js"
OUT_JSON = DATA / "historical-region-shapes.json"
COUNTY_GEOJSON = DATA / "county-geometry.json"
DIALECT_ATLAS_JS = DATA / "dialect-atlas.js"
LINKS_JS = DATA / "historical-modern-links.js"

# ---------- 可调参数（全部通过命令行暴露） ----------

COORD_DIGITS = 4  # 输出坐标小数位（0.0001° ≈ 11 m）
EARTH_RADIUS_KM = 6371.0088
CHINA_CENTER = (105.0, 35.0)  # 全国统一投影中心（兰勃特等积方位，等积，中心附近距离近似）

# 候选圈半径：按记录自带的 precision 分档（km）
PRECISION_RADIUS_KM = {
    "城址级": 15.0,
    "城址级示意": 15.0,
    "城域接触示意": 20.0,
    "县级": 25.0,
    "府县一带示意": 25.0,
    "聚居地带示意": 30.0,
    "乡镇级": 30.0,
    "起讫城市示意": 30.0,
    "区域示意": 35.0,
    "地域示意": 35.0,
    "接触地带示意": 35.0,
    "接触背景示意": 40.0,
    "跨地域示意": 45.0,
    "起讫地域示意": 45.0,
    "流域方位示意": 55.0,
    "跨流域示意": 55.0,
    "范围待考": 60.0,
    "位置待考": 60.0,
}
DEFAULT_RADIUS_KM = 40.0

COVER_CORE = 0.5  # （旧模型遗留参数，新模型不再使用）
COVER_HALO = 0.6  # （旧模型遗留参数，新模型不再使用）
EVIDENCE_SNAP_KM = 25.0  # 证据点落在所有县之外时，吸附到最近县的距离上限
ADJACENCY_TOLERANCE_KM = 0.35  # 县界之间有几十米细缝，邻接判定放宽到这个距离
AREA_SHARE_MIN = 0.35  # 边界县：被原始环覆盖的面积占比达到它才进候选
GROUP_SHARE_MIN = 0.04  # 「今多属」里占比达到它的方言大区才算相容
AREA_RATIO_MIN = 0.85  # 新面积 ÷ 原始环面积 的下限
AREA_RATIO_MAX = 1.25  # 新面积 ÷ 原始环面积 的上限
EVIDENCE_DROP_PENALTY = 0.5  # 面积校准丢县时，含证据点的县的「该丢程度」打这个折
AREA_RATIO_MARGIN_MAX = 0.02  # 校准停在上限下面这么多：县面积之和与最终几何差 1–2%
AREA_RATIO_MARGIN_MIN = 0.01  # 同上，守住下限上面这么多
FILTER_ROUNDS = 2  # 邻接图多数滤波轮数
FILTER_MIN_SELECTED = 2  # 选中邻居数不超过它、且少于未选邻居数的县算尖刺
MIN_ISLAND_KM2 = 2500.0  # 不含证据点的连通分量面积下限
MIN_PART_KM2 = 25.0  # 丢掉并集里的碎片
MIN_HOLE_KM2 = 40.0  # 丢掉并集里的针孔
DEDUP_MIN_KM2 = 50.0  # 地级市单元被区县覆盖后，剩下的面积小于它就整块丢掉
DEDUP_MIN_SHARE = 0.02  # 同上，按占该市面积的比例
CLOSE_KM = 0.45  # 并集闭合半径：合上县界之间 ≤ 0.9 km 的细缝
VERTEX_BUDGET = 1500  # 单区域顶点数预算
SIZE_BUDGET_MB = 2.5  # 整个产物体积预算
# —— 显式现代县清单（--county-list）——
COUNTY_LIST_JSON = DATA / "historical-region-counties.json"  # 清单默认路径
COUNTYLIST_GROUP_SUFFIX = "-countylist"  # 清单驱动分组的组键：<era.id>-countylist
COUNTYLIST_VERTEX_BUDGET = 2000  # 清单驱动分组的单区域顶点数预算（独立于 VERTEX_BUDGET）
COUNTYLIST_SIZE_BUDGET_MB = 0.8  # 清单驱动分组自身的体积预算（MB，独立于 SIZE_BUDGET_MB）
ARC_EPS_KM = 0.02  # 弧段拼接容差
# —— 共享弧段平滑后的「局部退回」——
REVERT_BATCH_SHARE = 0.25  # 部件重建无效时，每轮退回它剩余弧段的这个比例（至少 1 条）
REVERT_SHARE_LIMIT = 0.5  # 累计退回的弧段超过全部弧段的这个比例就放弃共享弧段，退回逐区域独立简化
REVERT_PROBE_LIMIT = 4000  # 「只退回一条」逐条试探的候选弧段上限（按偏离从大到小取前这么多）
POLYLABEL_TOLERANCE_DEG = 0.01  # 清单分组标签锚点 polylabel 的收敛容差（度，≈1.1 km）
NODE_MIN_SEGMENT_KM = 1.0  # 共用边界短于它就不设 noding 节点（碎段不参与共享弧段）
LAND_MASK_MIN_PART = 5e-4  # 平方度，约 5 km²（与 build_dialect_regions 一致）
COUNTY_GAP_CLOSE_DEG = 0.01  # 离线掩膜填缝半径（≈1.1 km）
COUNTY_LAND_SOURCE = "data/county-geometry.json（缺西藏/台湾，仅离线兜底）"

# simplify 容差阶梯（km）：从细到粗逐级尝试，直到顶点数进预算
TOLERANCE_LADDER_KM = (0.12, 0.18, 0.25, 0.35, 0.5, 0.7, 1.0, 1.4, 2.0, 2.8, 4.0, 6.0)


# ---------- 数据读取 ----------

@dataclass
class RegionRecord:
    era_id: str
    era_name: str
    record_id: str
    name: str
    date: str
    precision: str
    coordinates: list  # [[lat, lng], ...]

    @property
    def points(self) -> list[tuple[float, float]]:
        """证据点（经度, 纬度）。"""
        return [(float(lng), float(lat)) for lat, lng in self.coordinates]


def _json_from_js(path: Path, marker: str) -> dict:
    text = path.read_text(encoding="utf-8")
    start = text.index("{", text.index(marker))
    return json.loads(text[start:text.rindex("}") + 1])


def load_atlas() -> dict:
    return _json_from_js(ATLAS_JS, "window.ATLAS_DATA")


def collect_regions(atlas: dict) -> tuple[list[RegionRecord], list[dict]]:
    """取出全部 ``kind = region`` 的记录。

    返回 (记录, 跳过清单)。坐标既可以是多边形环（``[[lat, lng], ...]``），也可以是
    单个点（``[lat, lng]``）——后者按「一个证据点 + precision 半径的候选圈」处理。
    """
    records: list[RegionRecord] = []
    skipped: list[dict] = []
    for era in atlas.get("eras", []):
        era_id = era.get("id") or ""
        era_name = era.get("name") or ""
        for record in era.get("records", []):
            if record.get("kind") != "region":
                continue
            coords = record.get("coordinates")
            if not coords:
                skipped.append({"id": record.get("id"), "reason": "无 coordinates"})
                continue
            if not isinstance(coords[0], (list, tuple)):
                if len(coords) != 2:
                    skipped.append({"id": record.get("id"), "reason": "coordinates 既不是环也不是单点"})
                    continue
                coords = [list(coords)]
            else:
                coords = [[float(lat), float(lng)] for lat, lng in coords]
            if len(coords) < 1:
                skipped.append({"id": record.get("id"), "reason": "coordinates 为空"})
                continue
            records.append(RegionRecord(
                era_id=era_id,
                era_name=era_name,
                record_id=record["id"],
                name=record.get("name") or record["id"],
                date=record.get("date") or "",
                precision=record.get("precision") or "",
                coordinates=coords,
            ))
    return records, skipped


def load_links() -> dict:
    """``data/historical-modern-links.js``：历史区域 id → 今多属构成。"""
    try:
        payload = _json_from_js(LINKS_JS, "window.HISTORICAL_MODERN_LINKS")
    except (ValueError, OSError):
        return {}
    records = payload.get("records")
    return records if isinstance(records, dict) else {}


def _display_path(path: Path) -> str:
    """写进 meta 的路径：仓库内用相对路径，仓库外用原样路径。"""
    try:
        return path.resolve().relative_to(ROOT).as_posix()
    except ValueError:
        return str(path)


def load_county_list(path: Path | None) -> tuple[dict[str, list[str]], str | None]:
    """读显式现代县清单：``{"<recordId>": ["d:省:市:县", "320102", ...]}``。

    清单里的键只能是 ``unitId`` 或 ``code``——**不要用 name**（``county-geometry.json``
    里有 27 个重名）。文件不存在（或没给路径）时返回 ``({}, None)``，此时整个流程与没有
    这个功能时逐字节一致（不产生清单分组、``meta`` 也不多任何键）。
    """
    if path is None or not path.exists():
        return {}, None
    try:
        payload = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise SystemExit(f"{path} 不是合法 JSON：{error}") from error
    if not isinstance(payload, dict):
        raise SystemExit(f"{path} 应为 {{recordId: [unitId 或 code, ...]}} 形式的对象")
    out: dict[str, list[str]] = {}
    for record_id, keys in payload.items():
        if not isinstance(keys, (list, tuple)) or not keys:
            raise SystemExit(f"{path}: {record_id} 的县清单应是非空数组")
        cleaned: list[str] = []
        for key in keys:
            if not isinstance(key, str) or not key.strip():
                raise SystemExit(f"{path}: {record_id} 的县清单里有空键或非字符串键")
            cleaned.append(key.strip())
        out[str(record_id)] = cleaned
    return out, _display_path(path)


def load_modern_attribution() -> dict[str, dict]:
    """``data/dialect-atlas.js``：县级单元 id → 今日方言区 / 大区集合。"""
    try:
        payload = _json_from_js(DIALECT_ATLAS_JS, "window.DIALECT_ATLAS")
    except (ValueError, OSError):
        return {}
    out: dict[str, dict] = {}
    for unit in payload.get("units", []):
        areas = {rec.get("area") for rec in unit.get("records", []) if rec.get("area")}
        groups = set(unit.get("groupNames") or [])
        out[unit["id"]] = {
            "areas": frozenset(areas),
            "groups": frozenset(groups),
            "precision": unit.get("precision") or "",
            "code": unit.get("code") or "",
            "name": unit.get("name") or "",
        }
    return out


# ---------- 陆地掩膜（复用 build_dialect_regions） ----------

def land_from_county_geometry():
    """离线兜底：用已提交的 ``data/county-geometry.json`` 拼陆地掩膜。

    该文件只含语言地图收录的县级多边形，缺西藏与台湾；只在拿不到 ChinaGeoJson
    归档时使用，并在产物 meta 里标注。
    """
    payload = json.loads(COUNTY_GEOJSON.read_text(encoding="utf-8"))
    parts = []
    for feature in payload["features"]:
        geom = shapely.from_geojson(json.dumps(feature["geometry"]))
        if geom.is_empty:
            continue
        for poly in polygons_of(geom):
            parts.append(Polygon(poly.exterior))
    merged = unary_union(parts)
    if not merged.is_valid:
        merged = merged.buffer(0)
    closed = merged.buffer(COUNTY_GAP_CLOSE_DEG).buffer(-COUNTY_GAP_CLOSE_DEG)
    if not closed.is_empty and closed.is_valid:
        merged = closed
    return merged


def load_land(datav_zip: Path | None, offline: bool, county_mask: bool = False):
    """返回 (裁剪用的平滑陆地掩膜, 来源描述)。

    ``--offline`` 的含义是「不联网」：本机已有 sha256 校验通过的 ChinaGeoJson 归档就直接用
    （与默认模式同一种掩膜，产物可复现）；没有才退回县级几何。``--county-mask`` 才是强制
    用县级几何——它缺西藏与台湾，裁剪出来的区域会明显缩水，只适合没有归档时兜底。
    """
    if county_mask:
        return land_from_county_geometry(), COUNTY_LAND_SOURCE
    sys.path.insert(0, str(ROOT / "analysis"))
    import build_dialect_regions as bdr  # noqa: PLC0415 - 复用既有陆地掩膜实现

    manifest = json.loads(bdr.DATAV_MANIFEST.read_text(encoding="utf-8"))
    entry = manifest["files"][0]
    archive = datav_zip or Path(tempfile.gettempdir()) / "geoai-dialect-chinageojson.zip"
    verified = archive.exists() and hashlib.sha256(archive.read_bytes()).hexdigest() == entry["sha256"]
    if not verified:
        if datav_zip is not None:
            raise SystemExit(f"{datav_zip} 与固定 commit 的 ChinaGeoJson 归档校验不符")
        if offline:
            print("本机没有校验通过的 ChinaGeoJson 归档，退回县级几何掩膜（缺西藏/台湾）")
            return land_from_county_geometry(), COUNTY_LAND_SOURCE
        print(f"下载 ChinaGeoJson {manifest['commit']}（约 25 MB）…")
        urllib.request.urlretrieve(entry["url"], archive)
    features, _ = bdr.load_datav_index(archive)
    land = bdr.build_land_mask(features)
    return bdr.smooth_land_mask(land), f"ChinaGeoJson@{manifest['commit']}（build_dialect_regions.smooth_land_mask）"


# ---------- 局部等积投影 ----------

class LocalProjection:
    """球面兰勃特等积方位投影。

    面积精确（重叠占比、面积都按它算），中心附近距离近似；本脚本把它固定在
    ``CHINA_CENTER``，全国范围都用同一个平面，县界拓扑、邻接图、buffer 半径都在
    同一个坐标系里，区域之间可以直接叠加比较。
    """

    def __init__(self, lon0: float, lat0: float):
        self.lon0 = math.radians(lon0)
        self.lat0 = math.radians(lat0)

    def forward(self, coords: np.ndarray) -> np.ndarray:
        coords = np.asarray(coords, dtype=float)
        lon = np.radians(coords[:, 0])
        lat = np.radians(coords[:, 1])
        dlon = lon - self.lon0
        sin_lat, cos_lat = np.sin(lat), np.cos(lat)
        sin_lat0, cos_lat0 = math.sin(self.lat0), math.cos(self.lat0)
        k = np.sqrt(2.0 / (1.0 + sin_lat0 * sin_lat + cos_lat0 * cos_lat * np.cos(dlon)))
        x = EARTH_RADIUS_KM * k * cos_lat * np.sin(dlon)
        y = EARTH_RADIUS_KM * k * (cos_lat0 * sin_lat - sin_lat0 * cos_lat * np.cos(dlon))
        return np.column_stack([x, y])

    def inverse(self, coords: np.ndarray) -> np.ndarray:
        coords = np.asarray(coords, dtype=float)
        x, y = coords[:, 0], coords[:, 1]
        rho = np.hypot(x, y)
        c = 2.0 * np.arcsin(np.clip(rho / (2.0 * EARTH_RADIUS_KM), -1.0, 1.0))
        sin_lat0, cos_lat0 = math.sin(self.lat0), math.cos(self.lat0)
        with np.errstate(invalid="ignore", divide="ignore"):
            sin_c, cos_c = np.sin(c), np.cos(c)
            lat = np.arcsin(np.clip(cos_c * sin_lat0 + (y * sin_c * cos_lat0) / rho, -1.0, 1.0))
            lon = self.lon0 + np.arctan2(x * sin_c, rho * cos_lat0 * cos_c - y * sin_lat0 * sin_c)
        lat = np.where(rho < 1e-9, self.lat0, lat)
        lon = np.where(rho < 1e-9, self.lon0, lon)
        return np.column_stack([np.degrees(lon), np.degrees(lat)])


def _valid_after_transform(geom):
    """变换只搬顶点、不搬边，平面多边形可能因此自相交，统一在出口修复。"""
    if geom is None or geom.is_empty or geom.is_valid:
        return geom
    return polygonal(geom)


def project(geom, proj: LocalProjection):
    return _valid_after_transform(shapely.transform(geom, proj.forward))


def unproject(geom, proj: LocalProjection):
    return _valid_after_transform(shapely.transform(geom, proj.inverse))


# ---------- 几何小工具 ----------

def polygons_of(geom) -> list[Polygon]:
    if geom is None or geom.is_empty:
        return []
    if geom.geom_type == "Polygon":
        return [geom]
    if geom.geom_type in ("MultiPolygon", "GeometryCollection"):
        out: list[Polygon] = []
        for part in geom.geoms:
            out.extend(polygons_of(part))
        return out
    return []


def polygonal(geom):
    """只保留多边形部件并修复有效性。"""
    if geom is None or geom.is_empty:
        return None
    if not geom.is_valid:
        geom = shapely.make_valid(geom)
    parts = polygons_of(geom)
    if not parts:
        return None
    merged = unary_union(parts)
    if not merged.is_valid:
        merged = shapely.make_valid(merged)
    parts = polygons_of(merged)
    if not parts:
        return None
    return unary_union(parts)


def count_vertices(geom) -> int:
    total = 0
    for poly in polygons_of(geom):
        total += len(poly.exterior.coords) - 1
        for hole in poly.interiors:
            total += len(hole.coords) - 1
    return total


def round_geometry(geom, digits: int = COORD_DIGITS):
    def walk(coords: np.ndarray) -> np.ndarray:
        return np.round(coords, digits)

    return shapely.transform(geom, walk)


def drop_small_parts(geom, min_area: float):
    parts = [poly for poly in polygons_of(geom) if poly.area >= min_area]
    if not parts:
        parts = polygons_of(geom)
        if not parts:
            return None
        parts = [max(parts, key=lambda poly: poly.area)]
    return unary_union(parts) if len(parts) > 1 else parts[0]


def drop_small_holes(geom, min_area: float):
    parts = []
    for poly in polygons_of(geom):
        holes = [ring for ring in poly.interiors if Polygon(ring).area >= min_area]
        parts.append(Polygon(poly.exterior, holes))
    if not parts:
        return None
    merged = unary_union(parts) if len(parts) > 1 else parts[0]
    return merged


# ---------- 县级单元模型 ----------

@dataclass
class CountyUnit:
    index: int
    unit_id: str
    code: str
    name: str
    kind: str
    level: str
    geom_km: object
    area_km2: float
    areas: frozenset
    groups: frozenset
    precision: str


@dataclass
class CountyModel:
    units: list[CountyUnit]
    tree: STRtree
    adjacency: dict[int, set[int]]
    proj: LocalProjection
    unmatched_attribution: int
    board_km: object = None  # 全部县级单元的并集（用来找「县级底板没覆盖到」的环内部分）
    land_km: object = None   # 陆地掩膜（公里平面），面积校准要扣掉环里落在海面的部分
    raw_unit_count: int = 0  # county-geometry.json 里的原始单元数（去重前）
    dedup: dict = field(default_factory=dict)  # 去重统计


def dedupe_units(units: list[CountyUnit]) -> tuple[list[CountyUnit], dict]:
    """把「地级市单元 + 区县单元」两层重叠的底板压成一层不重叠的分区。

    ``data/county-geometry.json`` 里同时有地级市（``level=city``，整市范围）和它的
    区县（``level=district``）。两层叠在一起时，选中县并集的面积会被重复计算，邻接图
    也会多出「市—区」这种假邻接。这里把被区县覆盖掉的地级市单元整个丢掉，只保留
    区县覆盖不到的那一小块（并给几何换成差集），得到一层互不重叠的单元。
    """
    district_indices = [unit.index for unit in units if unit.level == "district"]
    city_indices = [unit.index for unit in units if unit.level != "district"]
    if not district_indices or not city_indices:
        return units, {"dropped": 0, "trimmed": 0}

    by_index = {unit.index: unit for unit in units}
    district_tree = STRtree([by_index[index].geom_km for index in district_indices])
    drop: set[int] = set()
    trimmed = 0
    for index in city_indices:
        unit = by_index[index]
        hits = district_tree.query(unit.geom_km, predicate="intersects")
        if not len(hits):
            continue
        covered = unary_union([by_index[district_indices[int(hit)]].geom_km for hit in hits])
        rest = unit.geom_km.difference(covered)
        rest = polygonal(rest) if rest is not None and not rest.is_empty else None
        if rest is None or rest.is_empty or rest.area <= max(DEDUP_MIN_KM2, DEDUP_MIN_SHARE * unit.area_km2):
            drop.add(index)
            continue
        unit.geom_km = rest
        unit.area_km2 = rest.area
        trimmed += 1

    kept: list[CountyUnit] = []
    for unit in units:
        if unit.index in drop:
            continue
        unit.index = len(kept)
        kept.append(unit)
    return kept, {"dropped": len(drop), "trimmed": trimmed}


def load_board(attribution: dict | None = None) -> CountyModel:
    """公共地理底板。跨期对读不读取现代方言归属，也不需要邻接图。"""
    proj = LocalProjection(*CHINA_CENTER)
    payload = json.loads(COUNTY_GEOJSON.read_text(encoding="utf-8"))
    units: list[CountyUnit] = []
    unmatched = 0
    for index, feature in enumerate(payload["features"]):
        props = feature["properties"]
        geom_deg = shapely.from_geojson(json.dumps(feature["geometry"]))
        geom_km = project(geom_deg, proj)
        if geom_km is None or geom_km.is_empty:
            continue
        info = attribution.get(props.get("unitId") or "") if attribution is not None else None
        if info is None:
            if attribution is not None:
                unmatched += 1
            areas: frozenset = frozenset()
            groups: frozenset = frozenset()
            precision = ""
        else:
            areas = info["areas"]
            groups = info["groups"]
            precision = info["precision"]
        units.append(CountyUnit(
            index=len(units),
            unit_id=props.get("unitId") or "",
            code=str(props.get("code") or ""),
            name=props.get("name") or "",
            kind=props.get("kind") or "",
            level=props.get("level") or "",
            geom_km=geom_km,
            area_km2=geom_km.area,
            areas=areas,
            groups=groups,
            precision=precision,
        ))

    raw_count = len(units)
    units, dedup = dedupe_units(units)

    geoms = [unit.geom_km for unit in units]
    tree = STRtree(geoms)
    return CountyModel(units=units, tree=tree, adjacency={}, proj=proj,
                       unmatched_attribution=unmatched, raw_unit_count=raw_count, dedup=dedup)


def load_county_model(params: dict) -> CountyModel:
    """读县级几何 + 今日方言归属，投影到全国统一等积平面，建邻接图。"""
    model = load_board(load_modern_attribution())
    units, tree = model.units, model.tree
    geoms = [unit.geom_km for unit in units]
    pairs = tree.query(geoms, predicate="dwithin", distance=params["adjacencyToleranceKm"])
    adjacency: dict[int, set[int]] = {unit.index: set() for unit in units}
    for left, right in zip(pairs[0], pairs[1]):
        left, right = int(left), int(right)
        if left == right:
            continue
        adjacency[left].add(right)
        adjacency[right].add(left)
    board = unary_union(geoms)
    if not board.is_valid:
        board = board.buffer(0)
    shapely.prepare(board)
    model.adjacency = adjacency
    model.board_km = board
    return model


# ---------- 显式现代县清单 ----------

def _raw_county_keys() -> set[str]:
    """``county-geometry.json`` 里出现过的全部 ``unitId`` / ``code``（只在报错路径读一次）。"""
    payload = json.loads(COUNTY_GEOJSON.read_text(encoding="utf-8"))
    keys: set[str] = set()
    for feature in payload.get("features", []):
        props = feature.get("properties") or {}
        if props.get("unitId"):
            keys.add(str(props["unitId"]))
        if props.get("code"):
            keys.add(str(props["code"]))
    return keys


def resolve_county_list(county_list: dict[str, list[str]], model: CountyModel) -> dict[str, set[int]]:
    """把清单里的 ``unitId`` / ``code`` 解析成 ``CountyUnit.index``。

    **必须在 ``load_county_model()`` 之后调用**：``dedupe_units()`` 会把 2957 个单元压成
    2702 个互不重叠的分区并重新编号 ``unit.index``（``unit.index`` 不落盘，所以清单里
    只能写 ``unitId`` / ``code``）。解析不出来的键直接报错——显式清单是人工裁决，悄悄少算
    一个县比停下来更糟。
    """
    if not county_list:
        return {}
    by_unit_id = {unit.unit_id: unit.index for unit in model.units if unit.unit_id}
    by_code = {unit.code: unit.index for unit in model.units if unit.code}
    raw_keys: set[str] | None = None
    out: dict[str, set[int]] = {}
    for record_id, keys in county_list.items():
        picked: set[int] = set()
        missing: list[str] = []
        for key in keys:
            index = by_unit_id.get(key)
            if index is None:
                index = by_code.get(key)
            if index is None:
                missing.append(key)
            else:
                picked.add(index)
        if missing:
            if raw_keys is None:
                raw_keys = _raw_county_keys()
            hints = [
                f"{key}（{'去重后被区县完全覆盖，已整块丢掉' if key in raw_keys else 'county-geometry.json 里没有这个 unitId / code'}）"
                for key in missing
            ]
            raise SystemExit(f"县清单 {record_id}: 有 {len(missing)} 个键解析不出县级单元：{'; '.join(hints)}")
        out[record_id] = picked
    return out


# ---------- 候选县选择 ----------

def precision_radius_km(precision: str) -> float:
    return PRECISION_RADIUS_KM.get((precision or "").strip(), DEFAULT_RADIUS_KM)


def allowed_modern(link: dict | None, params: dict):
    """「今多属」给出的相容今日方言区 / 大区；没有旁挂记录时返回 None（不做先验过滤）。"""
    if not link:
        return None
    areas_raw = [item for item in (link.get("areas") or []) if item.get("name")]
    groups_raw = [item for item in (link.get("groups") or []) if item.get("name")]
    if not areas_raw and not groups_raw:
        return None
    areas = {item["name"] for item in areas_raw if float(item.get("share") or 0.0) >= params["linkShareMin"]}
    groups = {item["name"] for item in groups_raw if float(item.get("share") or 0.0) >= params["groupShareMin"]}
    if areas_raw:
        areas.add(max(areas_raw, key=lambda item: float(item.get("share") or 0.0))["name"])
    if groups_raw:
        groups.add(max(groups_raw, key=lambda item: float(item.get("share") or 0.0))["name"])
    if not areas and not groups:
        return None
    return areas, groups


def is_compatible(unit: CountyUnit, allowed) -> bool:
    if allowed is None:
        return True
    areas, groups = allowed
    if unit.areas and unit.areas & areas:
        return True
    if unit.groups and unit.groups & groups:
        return True
    return not (unit.areas or unit.groups)


def evidence_counties(model: CountyModel, points_km, snap_km: float) -> set[int]:
    """含证据点的县；证据点落在所有县之外时吸附到最近的县（不超过 snap_km）。"""
    if not points_km:
        return set()
    pts = [Point(x, y) for x, y in points_km]
    hits = model.tree.query(pts, predicate="within")
    found = {int(index) for index in hits[1]}
    missing = [index for index in range(len(pts)) if index not in set(int(i) for i in hits[0])]
    if missing:
        near = model.tree.query_nearest([pts[index] for index in missing], max_distance=snap_km)
        if near.size:
            for column in range(near.shape[1]):
                found.add(int(near[1][column]))
    return found


def ring_geometry_km(record: RegionRecord, proj: LocalProjection):
    """原始环投影到公里平面（环无效时修复；没有环时返回 None）。"""
    if len(record.coordinates) < 3:
        return None
    ring_deg = Polygon(record.points)
    if not ring_deg.is_valid:
        ring_deg = shapely.make_valid(ring_deg)
    ring_km = project(ring_deg, proj)
    if ring_km is None or ring_km.is_empty:
        return None
    return ring_km


def offboard_ring_km(ring_km, model: CountyModel):
    """环里落在县级底板之外的部分（西藏 / 台湾 / 香港等没有县级单元的地方）。

    这些地方没有县界可依，只能保留原始环的粗边界；它是环的子集，不会扩大范围。
    """
    if ring_km is None or model.board_km is None:
        return None
    rest = ring_km.difference(model.board_km)
    if rest is None or rest.is_empty:
        return None
    rest = polygonal(rest)
    if rest is None or rest.is_empty:
        return None
    return rest


def offboard_land_area_km2(offboard_km, model: CountyModel) -> float:
    """板外部分落在陆地掩膜内的面积（海面部分会被裁掉，不计入面积校准）。"""
    if offboard_km is None or offboard_km.is_empty:
        return 0.0
    if model.land_km is None:
        return offboard_km.area
    part = offboard_km.intersection(model.land_km)
    return part.area if not part.is_empty else 0.0


def select_counties(record: RegionRecord, model: CountyModel, link: dict | None,
                    params: dict) -> tuple[set[int], dict, object]:
    """按「只精修边界、不扩大范围」的模型挑出这条文献区域覆盖的县级单元。

    候选县 = 质心落在原始环内的县 ∪ 含证据点（环顶点）的县 ∪ 与环相交且被环覆盖的
    面积占比 ≥ ``areaShareMin`` 的县。没有任何 buffer / halo：范围不会超出原始环。
    返回 (选中县, 诊断, 环里没有县级底板的部分)。
    """
    proj = model.proj
    points_km = [tuple(proj.forward(np.asarray([[lng, lat]], dtype=float))[0]) for lng, lat in record.points]
    ring_km = ring_geometry_km(record, proj)
    evidence = evidence_counties(model, points_km, params["evidenceSnapKm"])

    if ring_km is None:
        # 没有环（单点记录）：只留证据县，不外扩。
        return set(evidence), {
            "reason": "记录没有环，只保留含证据点的县",
            "candidates": len(evidence),
            "evidenceCounties": len(evidence),
            "selected": len(evidence),
        }, None

    shapely.prepare(ring_km)
    query_geom = ring_km
    radius = 0.0
    if params["haloScale"] > 0:
        radius = precision_radius_km(record.precision) * params["haloScale"]
        query_geom = ring_km.buffer(radius)
    hits = [int(index) for index in model.tree.query(query_geom, predicate="intersects")]

    cover: dict[int, float] = {}
    centroid_in: dict[int, bool] = {}
    for index in hits:
        unit = model.units[index]
        if unit.area_km2 <= 0:
            continue
        cover[index] = unit.geom_km.intersection(ring_km).area / unit.area_km2
        centroid_in[index] = bool(ring_km.contains(unit.geom_km.centroid))

    candidates = {
        index
        for index in cover
        if centroid_in[index] or cover[index] >= params["areaShareMin"]
    }
    candidates |= {index for index in evidence if index in cover}

    # 现代方言先验只作用在「被环切到一部分」的边界县上；整县在环内的县、含证据点的县不动。
    allowed = allowed_modern(link, params)
    boundary = {index for index in candidates if 0.0 < cover.get(index, 0.0) < 1.0}
    selected: set[int] = set()
    dropped_incompatible: set[int] = set()
    for index in candidates:
        if index in evidence or index not in boundary or is_compatible(model.units[index], allowed):
            selected.add(index)
        else:
            dropped_incompatible.add(index)

    selected = keep_components(selected, evidence, model, params)

    # 多数滤波：只削单县尖刺；被完全包围、且确实与环相交的相容县补回来（填针孔，不外扩）。
    for _ in range(params["filterRounds"]):
        selected, pruned, filled = majority_filter(selected, evidence, cover, model, allowed, params)
        if not pruned and not filled:
            break
    selected = keep_components(selected, evidence, model, params)

    offboard_km = offboard_ring_km(ring_km, model)
    extra_km2 = offboard_land_area_km2(offboard_km, model)

    calibrated = {"dropped": [], "droppedEvidence": [], "ratioBefore": None, "ratioAfter": None}
    if params.get("areaCalibrate"):
        selected, calibrated = calibrate_area(selected, evidence, cover, ring_km, extra_km2, model, params)
        selected = keep_components(selected, evidence, model, params)

    diagnostics = {
        "radiusKm": round(radius, 1),
        "intersecting": len(hits),
        "candidates": len(candidates),
        "boundaryCounties": len(boundary),
        "evidenceCounties": len(evidence),
        "droppedIncompatible": len(dropped_incompatible),
        "priorApplied": allowed is not None,
        "allowedAreas": sorted(allowed[0]) if allowed else [],
        "allowedGroups": sorted(allowed[1]) if allowed else [],
        "areaCalibration": calibrated,
        "selected": len(selected),
        "ringAreaKm2": round(ring_km.area, 1),
        "offboardKm2": round(extra_km2, 1),
    }
    return selected, diagnostics, offboard_km


def keep_components(selected: set[int], evidence: set[int], model: CountyModel, params: dict) -> set[int]:
    """只在选中县的邻接图上保留「含证据点」或「面积够大」的连通分量。"""
    if not selected:
        return selected
    components = connected_components(selected, model.adjacency)
    kept = []
    for comp in components:
        area = sum(model.units[index].area_km2 for index in comp)
        if comp & evidence or area >= params["minIslandKm2"]:
            kept.append(comp)
    if not kept:
        kept = [max(components, key=lambda comp: sum(model.units[i].area_km2 for i in comp))]
    return set().union(*kept) if kept else set()


def connected_components(selected: set[int], adjacency: dict[int, set[int]]) -> list[set[int]]:
    seen: set[int] = set()
    out: list[set[int]] = []
    for start in sorted(selected):
        if start in seen:
            continue
        stack = [start]
        comp = set()
        seen.add(start)
        while stack:
            node = stack.pop()
            comp.add(node)
            for nb in adjacency.get(node, ()):
                if nb in selected and nb not in seen:
                    seen.add(nb)
                    stack.append(nb)
        out.append(comp)
    return out


def majority_filter(selected: set[int], evidence: set[int], cover: dict[int, float], model: CountyModel,
                    allowed, params: dict):
    """邻接图多数滤波：只削单县尖刺；只补「被完全包围且与环相交」的相容县。

    补洞只针对环内、且四面都被选中的县，所以不会把范围往外扩。
    """
    adjacency = model.adjacency
    pruned: list[int] = []
    for index in sorted(selected):
        if index in evidence:
            continue
        neighbours = adjacency.get(index, set())
        inside = len(neighbours & selected)
        outside = len(neighbours - selected)
        if inside == 0:
            pruned.append(index)
        elif inside <= params["filterMinSelected"] and inside < outside:
            pruned.append(index)
    new_selected = selected - set(pruned)

    filled: list[int] = []
    frontier = set()
    for index in new_selected:
        frontier |= adjacency.get(index, set())
    for index in sorted(frontier - new_selected):
        if cover.get(index, 0.0) <= 0.0:
            continue  # 环没切到的县一律不补，避免外扩
        unit = model.units[index]
        if not is_compatible(unit, allowed):
            continue
        neighbours = adjacency.get(index, set())
        if not neighbours:
            continue
        inside = len(neighbours & new_selected)
        outside = len(neighbours - new_selected)
        if outside == 0:
            filled.append(index)
    return new_selected | set(filled), pruned, filled


def calibrate_area(selected: set[int], evidence: set[int], cover: dict[int, float], ring_km,
                   extra_km2: float, model: CountyModel, params: dict):
    """面积校准：把「新面积 ÷ 原始环面积」拉回 [areaRatioMin, areaRatioMax]。

    只做减法：按「环外面积 ÷ 环内面积」从大到小丢县（等价于环覆盖率从低到高），
    丢了会切开范围、会把某个连通分量里的证据点丢光、或会把比值压到下限以下的县跳过。
    候选集之外一律不加，所以范围不会往外扩。原始环比单个县还小的地方（钱塘一带、
    广州与东莞这类）只能靠这条把范围收回到文献尺度。环顶点落在环的角上，含证据点的
    县天然是覆盖率最低的那批，所以证据县也要参与排序（权重打 0.5 折，同等覆盖率下
    优先保留），否则会为了保证据县而把真正在环里的县丢掉。
    ``extra_km2`` 是环里没有县级底板、只能保留原始粗边界的部分（已裁到陆地）。
    校准用的是「选中县面积之和 + 板外陆地」，和最终几何（闭合细缝、裁陆地、简化、
    四舍五入）差 1–2%，所以停在上限下面 ``AREA_RATIO_MARGIN_MAX``、守住下限上面
    ``AREA_RATIO_MARGIN_MIN``，给最终几何留余量。
    """
    ring_area = ring_km.area if ring_km is not None else 0.0
    info = {"dropped": [], "droppedEvidence": [], "ratioBefore": None, "ratioAfter": None}
    if ring_area <= 0 or not selected:
        return selected, info

    def total(sel: set[int]) -> float:
        return sum(model.units[index].area_km2 for index in sel) + extra_km2

    stop_max = params["areaRatioMax"] - AREA_RATIO_MARGIN_MAX
    guard_min = params["areaRatioMin"] + AREA_RATIO_MARGIN_MIN
    if stop_max <= guard_min:
        stop_max, guard_min = params["areaRatioMax"], params["areaRatioMin"]

    ratio = total(selected) / ring_area
    info["ratioBefore"] = round(ratio, 4)
    if ratio <= stop_max:
        info["ratioAfter"] = round(ratio, 4)
        return selected, info

    def drop_key(index: int):
        cov = max(cover.get(index, 0.0), 1e-6)
        weight = (1.0 - cov) / cov
        if index in evidence:
            weight *= EVIDENCE_DROP_PENALTY
        return (-weight, -model.units[index].area_km2, index)

    base_components = connected_components(selected, model.adjacency)
    component_count = len(base_components)
    evidence_components = sum(1 for comp in base_components if comp & evidence)

    order = sorted(selected, key=drop_key)
    for index in order:
        if ratio <= stop_max:
            break
        if index not in selected:
            continue
        trial = selected - {index}
        components = connected_components(trial, model.adjacency)
        if len(components) != component_count:
            continue  # 丢了会把范围切开
        if sum(1 for comp in components if comp & evidence) != evidence_components:
            continue  # 丢了会把某个连通分量里的证据点丢光
        new_ratio = total(trial) / ring_area
        if new_ratio < guard_min:
            continue  # 这一刀会把范围砍到下限以下，换下一个
        selected = trial
        info["dropped"].append(index)
        if index in evidence:
            info["droppedEvidence"].append(index)
        ratio = new_ratio
    info["ratioAfter"] = round(ratio, 4)
    return selected, info


def build_region_geometry(selected: set[int], model: CountyModel, params: dict, offboard_km=None):
    """选中县并集（+ 环里没有县级底板的部分）→ 闭合细缝 → 丢碎片与针孔。"""
    if not selected:
        return None
    parts = [model.units[index].geom_km for index in sorted(selected)]
    if offboard_km is not None and not offboard_km.is_empty:
        parts.append(offboard_km)
    merged = unary_union(parts)
    if merged.is_empty:
        return None
    closed = merged.buffer(params["closeKm"]).buffer(-params["closeKm"])
    if not closed.is_empty and closed.is_valid:
        merged = closed
    merged = drop_small_holes(merged, params["minHoleKm2"])
    merged = drop_small_parts(merged, params["minPartKm2"])
    if merged is None or merged.is_empty:
        return None
    if not merged.is_valid:
        merged = polygonal(merged)
    return merged


# ---------- 拓扑平滑（共享弧段） ----------

def chaikin_open(points: list[tuple[float, float]], iterations: int) -> list[tuple[float, float]]:
    """开曲线切角：两端点原样保留。"""
    pts = [tuple(p) for p in points]
    for _ in range(iterations):
        if len(pts) < 3:
            break
        out = [pts[0]]
        for i in range(len(pts) - 1):
            p, q = pts[i], pts[i + 1]
            out.append((0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]))
            out.append((0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]))
        out.append(pts[-1])
        pts = out
    return pts


def chaikin_closed(points: list[tuple[float, float]], iterations: int) -> list[tuple[float, float]]:
    """闭曲线切角：首尾相接处也一起切，不会留下折角。"""
    pts = [tuple(p) for p in points]
    if len(pts) > 1 and pts[0] == pts[-1]:
        pts = pts[:-1]
    for _ in range(iterations):
        if len(pts) < 3:
            break
        out = []
        count = len(pts)
        for i in range(count):
            p, q = pts[i], pts[(i + 1) % count]
            out.append((0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1]))
            out.append((0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1]))
        pts = out
    pts.append(pts[0])
    return pts


def smooth_coords(coords: list[tuple[float, float]], level: dict, free_ring: bool = False) -> list[tuple[float, float]]:
    """平滑一条弧段的坐标串；两端点原样不动（相邻区域靠它对齐）。"""
    simplify_km = level.get("simplifyKm", 0.0)
    segment_km = level.get("segmentKm", 0.0)
    iterations = level.get("chaikin", 0)
    post_km = level.get("postKm", 0.0)
    pts = [tuple(point) for point in coords]
    if len(pts) < 2 or (simplify_km <= 0 and iterations <= 0):
        return pts
    line = LineString(pts)
    closed = free_ring and line.is_ring
    source = line
    if simplify_km > 0:
        simplified = line.simplify(simplify_km, preserve_topology=True)
        if simplified.is_empty or not simplified.is_valid or simplified.geom_type != "LineString":
            simplified = line
        elif closed and len(simplified.coords) < 4:
            simplified = line
        source = simplified
    if segment_km > 0:
        segmented = shapely.segmentize(source, segment_km)
        if not segmented.is_empty and segmented.geom_type == "LineString":
            source = segmented
    pts = [tuple(point) for point in source.coords]
    if closed:
        if len(pts) < 4:
            return [tuple(point) for point in coords]
        pts = chaikin_closed(pts, iterations)
    elif len(pts) < 3:
        return pts
    else:
        pts = chaikin_open(pts, iterations)
    if post_km > 0 and len(pts) > 3:
        post = LineString(pts).simplify(post_km, preserve_topology=True)
        ring_like = line.is_ring
        minimal = 4 if ring_like else 2
        if (
            not post.is_empty
            and post.is_valid
            and post.geom_type == "LineString"
            and len(post.coords) >= minimal
            and (not ring_like or post.is_ring)
        ):
            pts = [tuple(point) for point in post.coords]
    return pts


@dataclass
class ArcSet:
    """弧段集合：``arcs`` 是去重后的弧段坐标，``ring_refs`` 是每个环按顺序引用的
    ``(弧段下标, 是否反向)``；``free`` 标记哪条弧段是「没有节点、整圈独立」的环。"""

    arcs: list[list[tuple[float, float]]]
    ring_refs: list[list[tuple[int, bool]]]
    free: list[bool] = field(default_factory=list)


def noding_points(geom, min_length: float = NODE_MIN_SEGMENT_KM):
    """noding 节点：**共用边界**（一维交集）两端的点。

    两条环只是交叉（交集是一个点）时不算节点：交叉点两侧的弧段各自简化、交叉位置
    可以挪动，不影响「相邻区域共用同一串顶点」这条要求；把交叉点也算成节点会把环切得
    粉碎，顶点数压不下来。共用段太短（并集闭合后两条边界几乎贴在一起，会切出一堆
    几十米长的碎段）同样不设节点——这种长度远小于 simplify 容差，共不共用看不出差别。
    """
    if geom is None or geom.is_empty:
        return
    if geom.geom_type in ("LineString", "LinearRing"):
        if geom.length < min_length:
            return
        coords = list(geom.coords)
        yield (float(coords[0][0]), float(coords[0][1]))
        yield (float(coords[-1][0]), float(coords[-1][1]))
    elif hasattr(geom, "geoms"):
        for part in geom.geoms:
            yield from noding_points(part, min_length)


def collect_nodes(rings: list[LineString]) -> list[set]:
    """每个环上的节点：与其他环交叉的点，以及共用边界两端的点。"""
    tree = STRtree(rings)
    raw: list[set] = [set() for _ in rings]
    for i, ring in enumerate(rings):
        for j in tree.query(ring, predicate="intersects"):
            j = int(j)
            if j <= i:
                continue
            for point in noding_points(ring.intersection(rings[j])):
                raw[i].add(point)
                raw[j].add(point)
    return raw


def split_ring(coords: list[tuple[float, float]], nodes: set, eps: float = ARC_EPS_KM) -> tuple[list[list[tuple[float, float]]], bool]:
    """把闭合环按节点切成弧段；每条弧段首尾都是节点。"""
    pts = np.asarray(coords, dtype=float)
    count = len(pts) - 1
    if count < 3:
        return [list(coords)], True
    a = pts[:-1]
    b = pts[1:]
    d = b - a
    denom = (d * d).sum(axis=1)
    safe = np.where(denom > 0.0, denom, 1.0)
    inserts: dict[int, list[tuple[float, tuple[float, float]]]] = defaultdict(list)
    for point in nodes:
        p = np.asarray(point, dtype=float)
        t = ((p - a) * d).sum(axis=1) / safe
        t = np.clip(t, 0.0, 1.0)
        proj = a + t[:, None] * d
        dist = np.hypot(proj[:, 0] - p[0], proj[:, 1] - p[1])
        k = int(np.argmin(dist))
        if dist[k] > eps:
            continue
        inserts[k].append((float(t[k]), (float(p[0]), float(p[1]))))

    augmented: list[list] = []
    for k in range(count):
        augmented.append([(float(a[k][0]), float(a[k][1])), False])
        for _, point in sorted(inserts[k], key=lambda item: item[0]):
            augmented.append([point, True])

    def same(left, right) -> bool:
        return abs(left[0] - right[0]) < 1e-9 and abs(left[1] - right[1]) < 1e-9

    merged: list[list] = []
    for point, flag in augmented:
        if merged and same(merged[-1][0], point):
            if flag and not merged[-1][1]:
                merged[-1][0] = point
            merged[-1][1] = merged[-1][1] or flag
            continue
        merged.append([point, flag])
    if len(merged) > 1 and same(merged[0][0], merged[-1][0]):
        if merged[-1][1] and not merged[0][1]:
            merged[0][0] = merged[-1][0]
        merged[0][1] = merged[0][1] or merged[-1][1]
        merged.pop()

    positions = [index for index, (_, flag) in enumerate(merged) if flag]
    if not positions:
        return [list(coords)], True
    total = len(merged)
    arcs: list[list[tuple[float, float]]] = []
    if len(positions) == 1:
        start = positions[0]
        return [_dedupe([merged[index % total][0] for index in range(start, start + total + 1)])], False
    for order, start in enumerate(positions):
        nxt = positions[(order + 1) % len(positions)]
        piece: list[tuple[float, float]] = []
        index = start
        while True:
            piece.append(merged[index][0])
            if index == nxt:
                break
            index = (index + 1) % total
        arcs.append(_dedupe(piece))
    return arcs, False


def _dedupe(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    """去掉连续重复点（插入节点时可能撞上已有顶点）。"""
    out: list[tuple[float, float]] = []
    for point in points:
        if out and abs(point[0] - out[-1][0]) < 1e-9 and abs(point[1] - out[-1][1]) < 1e-9:
            continue
        out.append(point)
    if len(out) > 1 and abs(out[0][0] - out[-1][0]) < 1e-9 and abs(out[0][1] - out[-1][1]) < 1e-9:
        out[-1] = out[0]
    return out


def _arc_bucket_key(coords: list[tuple[float, float]]):
    """弧段端点指纹（方向无关）：只有端点完全相同的弧段才会被拿去比对形状。"""
    start = (round(coords[0][0], 9), round(coords[0][1], 9))
    end = (round(coords[-1][0], 9), round(coords[-1][1], 9))
    return (start, end) if start <= end else (end, start)


def build_arcs(rings: list[LineString], eps: float = ARC_EPS_KM) -> ArcSet:
    """全部环 → 去重弧段 + 每个环的弧段引用。"""
    nodes = collect_nodes(rings)
    arcs: list[list[tuple[float, float]]] = []
    free_flags: list[bool] = []
    buckets: dict[tuple, list[int]] = defaultdict(list)
    ring_refs: list[list[tuple[int, bool]]] = [[] for _ in rings]
    for ring_index, (ring, ring_nodes) in enumerate(zip(rings, nodes)):
        pieces, free = split_ring([tuple(point) for point in ring.coords], ring_nodes, eps)
        for piece in pieces:
            if len(piece) < 2:
                continue
            line = LineString(piece)
            if line.length <= 0.0:
                continue
            key = _arc_bucket_key(piece)
            chosen = None
            for candidate in buckets.get(key, ()):
                if LineString(arcs[candidate]).equals(line):
                    chosen = candidate
                    break
            if chosen is None:
                chosen = len(arcs)
                arcs.append(piece)
                free_flags.append(free)
                buckets[key].append(chosen)
            rep = arcs[chosen]
            forward = _same_point(piece[0], rep[0]) and _same_point(piece[-1], rep[-1])
            ring_refs[ring_index].append((chosen, not forward))
    return ArcSet(arcs=arcs, ring_refs=ring_refs, free=free_flags)


def _same_point(left, right, tol: float = 1e-9) -> bool:
    return math.hypot(left[0] - right[0], left[1] - right[1]) <= tol


def rebuild_ring_coords(refs: list[tuple[int, bool]], smoothed: list[list[tuple[float, float]]]) -> list[tuple[float, float]]:
    coords: list[tuple[float, float]] = []
    for arc_id, reverse in refs:
        piece = smoothed[arc_id]
        if reverse:
            piece = piece[::-1]
        coords.extend(piece[1:] if coords else piece)
    coords = _dedupe(coords)
    if len(coords) >= 3:
        coords[-1] = coords[0]
    return coords


@dataclass
class PreparedArcs:
    ids: list[str]
    ring_owner: list[tuple[str, int, bool]]
    arcset: ArcSet
    part_count: dict[str, int]


def prepare_arcs(regions: dict[str, object], eps: float = ARC_EPS_KM) -> PreparedArcs:
    ids = sorted(regions)
    ring_owner: list[tuple[str, int, bool]] = []
    rings: list[LineString] = []
    part_count: dict[str, int] = {}
    for record_id in ids:
        polys = polygons_of(regions[record_id])
        part_count[record_id] = len(polys)
        for part_index, poly in enumerate(polys):
            rings.append(LineString(poly.exterior.coords))
            ring_owner.append((record_id, part_index, True))
            for hole in poly.interiors:
                rings.append(LineString(hole.coords))
                ring_owner.append((record_id, part_index, False))
    return PreparedArcs(ids=ids, ring_owner=ring_owner, arcset=build_arcs(rings, eps), part_count=part_count)


def arc_deviation(original: list[tuple[float, float]], current: list[tuple[float, float]]) -> float:
    """平滑后的弧段偏离原始弧段多远（km，Hausdorff 距离）；退回时从偏离最大的开始。"""
    if list(original) == list(current):
        return 0.0
    try:
        return LineString(original).hausdorff_distance(LineString(current))
    except (shapely.errors.GEOSException, ValueError):
        return 0.0


def smooth_with_arcs(prepared: PreparedArcs, level: dict):
    """按弧段平滑后重建全部多边形。

    返回 ``(几何或 None, 被退回原始坐标的弧段数)``。重建后自相交的部件**只退回自己引用的
    弧段**：先逐条试「只退回一条」（挑补回顶点最少的），一条就能修好就绝不多退；单条都
    修不好才按「偏离原始弧段的程度」从大到小分批退回（每批约 ``REVERT_BATCH_SHARE``，至少
    1 条），直到该部件重新有效为止——弧段是跨区域共享的，一次性退回整部件会把邻居一起拖回
    原始坐标（级联），粗容差档位下整片区域会直接回到原始顶点数。只有「该部件的弧段全部
    退回后仍然无效」或「累计退回超过 ``REVERT_SHARE_LIMIT``」才返回 None（退回逐区域独立
    简化）。
    """
    arcset = prepared.arcset
    total_arcs = len(arcset.arcs)
    revert_limit = math.ceil(total_arcs * REVERT_SHARE_LIMIT)
    smoothed = [
        smooth_coords(arc, level, free_ring=arcset.free[index])
        for index, arc in enumerate(arcset.arcs)
    ]
    reverted: set[int] = set()
    deviation: dict[int, float] = {}

    part_rings: dict[tuple[str, int], list[int]] = defaultdict(list)
    for ring_index, owner in enumerate(prepared.ring_owner):
        part_rings[(owner[0], owner[1])].append(ring_index)

    def build_part(record_id: str, part_index: int):
        exterior = None
        holes: list[list[tuple[float, float]]] = []
        for ring_index in part_rings.get((record_id, part_index), ()):
            coords = rebuild_ring_coords(arcset.ring_refs[ring_index], smoothed)
            if prepared.ring_owner[ring_index][2]:
                exterior = coords
            else:
                holes.append(coords)
        if not exterior or len(exterior) < 4:
            return None
        return Polygon(exterior, holes)

    def part_ok(record_id: str, part_index: int) -> bool:
        poly = build_part(record_id, part_index)
        return poly is not None and poly.is_valid

    def revert_part(record_id: str, part_index: int) -> bool:
        """分批退回该部件引用的弧段，直到它重新有效；全部退回后仍无效则返回 False。

        先逐条试「只退回一条」（挑补回顶点最少的那条），一条就能修好时绝不多退；单条都
        修不好才按偏离从大到小分批退回。弧段是跨区域共享的，退得越少邻居被拖回原始坐标
        的越少。
        """
        arc_ids = {arc_id
                   for ring_index in part_rings.get((record_id, part_index), ())
                   for arc_id, _ in arcset.ring_refs[ring_index]}
        pending = [arc_id for arc_id in arc_ids if arc_id not in reverted]
        for arc_id in pending:
            if arc_id not in deviation:
                deviation[arc_id] = arc_deviation(arcset.arcs[arc_id], smoothed[arc_id])
        # 平滑后没被改动过的弧段退回原始坐标是空操作，直接排除
        pending = [arc_id for arc_id in pending if deviation[arc_id] > 0.0]
        pending.sort(key=lambda arc_id: (-deviation[arc_id], arc_id))

        cheapest: tuple[int, int] | None = None
        for arc_id in pending[:REVERT_PROBE_LIMIT]:
            current = smoothed[arc_id]
            smoothed[arc_id] = list(arcset.arcs[arc_id])
            fixed = part_ok(record_id, part_index)
            smoothed[arc_id] = current
            if fixed:
                cost = len(arcset.arcs[arc_id]) - len(current)
                if cheapest is None or cost < cheapest[0]:
                    cheapest = (cost, arc_id)
        if cheapest is not None:
            arc_id = cheapest[1]
            reverted.add(arc_id)
            smoothed[arc_id] = list(arcset.arcs[arc_id])
            return True

        while pending:
            batch = pending[:max(1, math.ceil(len(pending) * REVERT_BATCH_SHARE))]
            pending = pending[len(batch):]
            for arc_id in batch:
                reverted.add(arc_id)
                smoothed[arc_id] = list(arcset.arcs[arc_id])
            if len(reverted) > revert_limit:
                return False
            if part_ok(record_id, part_index):
                return True
        return False

    while True:
        broken = [(record_id, part_index)
                  for record_id in prepared.ids
                  for part_index in range(prepared.part_count[record_id])
                  if not part_ok(record_id, part_index)]
        if not broken:
            break
        changed = False
        for record_id, part_index in broken:
            if part_ok(record_id, part_index):
                continue  # 已被前一个部件的退回顺手修好
            if not revert_part(record_id, part_index):
                return None, len(reverted)
            changed = True
        if not changed:
            return None, len(reverted)

    rebuilt: dict[str, object] = {}
    for record_id in prepared.ids:
        parts = []
        for part_index in range(prepared.part_count[record_id]):
            parts.append(build_part(record_id, part_index))
        rebuilt[record_id] = unary_union(parts) if len(parts) > 1 else parts[0]
    return rebuilt, len(reverted)


# ---------- 统计 ----------

def overlap_stats(regions: dict[str, object]) -> dict:
    ids = sorted(regions)
    areas = {record_id: regions[record_id].area for record_id in ids}
    union_geom = unary_union([regions[record_id] for record_id in ids])
    total = sum(areas.values())
    overlap = total - union_geom.area
    pairs = []
    for a, b in combinations(ids, 2):
        if not regions[a].intersects(regions[b]):
            continue
        inter = regions[a].intersection(regions[b])
        if inter.is_empty or inter.area <= 0:
            continue
        smaller = min(areas[a], areas[b])
        pairs.append({
            "a": a,
            "b": b,
            "areaKm2": round(inter.area, 1),
            "shareOfSmaller": round(inter.area / smaller, 4) if smaller else 0.0,
        })
    pairs.sort(key=lambda item: (-item["areaKm2"], item["a"], item["b"]))
    return {
        "regionCount": len(ids),
        "unionKm2": round(union_geom.area, 1),
        "sumKm2": round(total, 1),
        "overlapKm2": round(overlap, 1),
        "overlapRatio": round(overlap / union_geom.area, 4) if union_geom.area else 0.0,
        "pairs": pairs,
    }


# ---------- 主流程 ----------

@dataclass
class GroupState:
    era_id: str
    era_name: str
    records: list[RegionRecord]
    selected: dict[str, set[int]]
    diagnostics: dict[str, dict]
    raw_km: dict[str, object]        # 原始环（km）
    pre_km: dict[str, object]        # 县并集、陆地裁剪后（km）
    prepared: PreparedArcs | None
    issues: list[str]
    vertex_budget: int = VERTEX_BUDGET          # 本组单区域顶点数预算（现有组 = params["vertexBudget"]）
    size_budget_mb: float | None = None          # 本组自身体积预算（MB）；None = 只受全局预算约束
    county_list: bool = False                   # 本组是否由显式现代县清单驱动


def clip_land_deg(geom_deg, land):
    sys.path.insert(0, str(ROOT / "analysis"))
    import build_dialect_regions as bdr  # noqa: PLC0415

    try:
        return bdr.clip_to_land(geom_deg, land, LAND_MASK_MIN_PART)
    except shapely.errors.GEOSException:
        return bdr.clip_to_land(shapely.make_valid(geom_deg.buffer(0)), land, LAND_MASK_MIN_PART)


def prepare_group(records: list[RegionRecord], model: CountyModel, links: dict, land, params: dict,
                  county_index: dict[str, set[int]] | None = None,
                  group_key: str | None = None, era_name: str | None = None,
                  vertex_budget: int | None = None,
                  size_budget_mb: float | None = None) -> GroupState:
    """把一组记录算成「县并集 + 陆地裁剪」后的公里平面几何。

    ``county_index`` 命中的记录走**显式现代县清单**短路：直接用解析出来的县 index 集合，
    ``offboard_km = None``，**跳过** ``select_counties`` / ``keep_components`` /
    ``majority_filter`` / ``calibrate_area``——显式清单是人工裁决，不该再被自动削。
    ``build_region_geometry()``（并集 → 闭合细缝 → 丢碎片 / 针孔）与后面的
    ``prepare_arcs`` / ``smooth_group`` / ``finalize_group`` 一律照旧。
    """
    issues: list[str] = []
    selected: dict[str, set[int]] = {}
    diagnostics: dict[str, dict] = {}
    raw_km: dict[str, object] = {}
    pre_km: dict[str, object] = {}

    for record in records:
        link = links.get(record.record_id)
        listed = county_index.get(record.record_id) if county_index else None
        if listed:
            picked = set(listed)
            ring_km = ring_geometry_km(record, model.proj)
            offboard_km = None
            diag = {
                "countyList": True,
                "listedCounties": len(picked),
                "selected": len(picked),
                "ringAreaKm2": round(ring_km.area, 1) if ring_km is not None else None,
                "offboardKm2": 0.0,
                "reason": "显式现代县清单：跳过候选选择 / 连通分量 / 多数滤波 / 面积校准",
            }
        else:
            picked, diag, offboard_km = select_counties(record, model, link, params)
            ring_km = None
        diagnostics[record.record_id] = diag
        if not picked:
            issues.append(f"{record.record_id}: 没有选中任何县级单元（{diag.get('reason', '候选为空')}）")
            continue

        if ring_km is None:
            ring_km = ring_geometry_km(record, model.proj)
        if ring_km is not None:
            raw_km[record.record_id] = ring_km

        geom_km = build_region_geometry(picked, model, params, offboard_km)
        if geom_km is None:
            issues.append(f"{record.record_id}: 选中县并集为空，已跳过")
            continue
        selected[record.record_id] = picked
        deg = unproject(geom_km, model.proj)
        clipped = clip_land_deg(deg, land)
        if clipped is None:
            issues.append(f"{record.record_id}: 陆地裁剪后为空，已跳过")
            continue
        back = project(clipped, model.proj)
        if back is None or back.is_empty:
            issues.append(f"{record.record_id}: 投影回公里平面后为空，已跳过")
            continue
        pre_km[record.record_id] = back
        if ring_km is not None and ring_km.area > 0:
            diag["preAreaKm2"] = round(back.area, 1)
            diag["preRatio"] = round(back.area / ring_km.area, 4)
        if listed:
            diag["countyListParts"] = len(polygons_of(back))

    prepared = prepare_arcs(pre_km, ARC_EPS_KM) if pre_km else None
    if prepared is not None and len(prepared.arcset.arcs) > params["maxArcs"]:
        issues.append(
            f"共享弧段数 {len(prepared.arcset.arcs)} 超过上限 {params['maxArcs']}，改用逐区域独立简化"
        )
        prepared = None
    return GroupState(
        era_id=group_key or records[0].era_id,
        era_name=era_name or records[0].era_name,
        records=records,
        selected=selected,
        diagnostics=diagnostics,
        raw_km=raw_km,
        pre_km=pre_km,
        prepared=prepared,
        issues=issues,
        vertex_budget=params["vertexBudget"] if vertex_budget is None else vertex_budget,
        size_budget_mb=size_budget_mb,
        county_list=bool(county_index),
    )


def smooth_group(state: GroupState, params: dict, tolerance_km: float):
    """按给定容差做共享弧段简化；没有弧段时退化为逐区域独立简化。"""
    level = {
        "simplifyKm": tolerance_km,
        "segmentKm": params["segmentKm"],
        "chaikin": params["chaikin"],
        "postKm": params["postKm"],
    }
    if state.prepared is None:
        out = {}
        for record_id, geom in state.pre_km.items():
            simplified = geom.simplify(tolerance_km, preserve_topology=True)
            if simplified.is_empty or not simplified.is_valid:
                simplified = geom
            out[record_id] = simplified
        return out, 0, 0
    smoothed, reverted = smooth_with_arcs(state.prepared, level)
    if smoothed is None:
        out = {}
        for record_id, geom in state.pre_km.items():
            simplified = geom.simplify(tolerance_km, preserve_topology=True)
            if simplified.is_empty or not simplified.is_valid:
                simplified = geom
            out[record_id] = simplified
        return out, 0, len(state.prepared.arcset.arcs)
    return smoothed, len(state.prepared.arcset.arcs), reverted


def _note(state: "GroupState", message: str) -> None:
    if message not in state.issues:
        state.issues.append(message)


def finalize_group(state: GroupState, smoothed: dict[str, object], model: CountyModel, land, params: dict):
    """回到经纬度 → 陆地裁剪 → 四舍五入。"""
    final_deg: dict[str, object] = {}
    for record_id, geom in smoothed.items():
        deg = unproject(geom, model.proj)
        if deg is None or deg.is_empty:
            _note(state, f"{record_id}: 反投影后为空，已跳过")
            continue
        clipped = clip_land_deg(deg, land)
        if clipped is None:
            _note(state, f"{record_id}: 平滑后陆地裁剪为空，已跳过")
            continue
        rounded = round_geometry(clipped, COORD_DIGITS)
        if not rounded.is_valid:
            rounded = shapely.make_valid(rounded)
        parts = polygons_of(rounded)
        if not parts:
            _note(state, f"{record_id}: 四舍五入后没有多边形部件，已跳过")
            continue
        final_deg[record_id] = unary_union(parts) if len(parts) > 1 else parts[0]
    return final_deg


# ---------- 输出 ----------

def to_leaflet(geom) -> list:
    """Leaflet 多边形坐标：``[[环, 洞], [环]]``，点为 ``[lat, lng]``。"""
    parts = []
    for poly in polygons_of(geom):
        rings = [[[round(lat, COORD_DIGITS), round(lng, COORD_DIGITS)] for lng, lat in poly.exterior.coords]]
        for hole in poly.interiors:
            rings.append([[round(lat, COORD_DIGITS), round(lng, COORD_DIGITS)] for lng, lat in hole.coords])
        parts.append(rings)
    return parts


def label_point(geom, use_polylabel: bool = False) -> list[float]:
    """标签锚点。默认取最大部件的 ``representative_point()``（现有分组逐字节不变）。

    显式现代县清单驱动分组的几何是「县并集」，形状往往又长又尖，``representative_point()``
    会把标签甩到多边形尖端上；这类分组改用 ``polylabel()``（最大内切圆的圆心）。
    """
    parts = polygons_of(geom)
    target = max(parts, key=lambda poly: poly.area)
    point = None
    if use_polylabel:
        try:
            point = polylabel(target, tolerance=POLYLABEL_TOLERANCE_DEG)
        except (shapely.errors.GEOSException, ValueError, AttributeError):
            point = None
        if point is None or point.is_empty or not target.covers(point):
            point = None
    if point is None:
        point = target.representative_point()
    return [round(point.y, COORD_DIGITS), round(point.x, COORD_DIGITS)]


def centroid_point(geom) -> list[float]:
    point = geom.centroid
    return [round(point.y, COORD_DIGITS), round(point.x, COORD_DIGITS)]


def build_group_payload(state: GroupState, final_deg: dict[str, object], model: CountyModel,
                        tolerance_km: float, arc_count: int, reverted: int, land_km) -> dict:
    ids = [record.record_id for record in state.records if record.record_id in final_deg]
    final_km = {record_id: project(final_deg[record_id], model.proj) for record_id in ids}
    records = []
    for record in state.records:
        geom = final_deg.get(record.record_id)
        if geom is None:
            continue
        raw = state.raw_km.get(record.record_id)
        raw_area = raw.area if raw is not None else 0.0
        records.append({
            "id": record.record_id,
            "name": record.name,
            "date": record.date,
            "precision": record.precision,
            "coordinates": to_leaflet(geom),
            "labelPoint": label_point(geom, use_polylabel=state.county_list),
            "centroid": centroid_point(geom),
            "areaKm2": round(final_km[record.record_id].area, 1),
            "vertices": count_vertices(geom),
            "counties": len(state.selected.get(record.record_id, ())),
            "rawRingAreaKm2": round(raw_area, 1),
            "areaRatio": round(final_km[record.record_id].area / raw_area, 4) if raw_area else None,
        })
    after = overlap_stats(final_km)
    before = overlap_stats({k: v for k, v in state.raw_km.items() if k in final_deg}) if state.raw_km else None
    sea_area = sum(final_km[k].difference(land_km).area for k in ids) if land_km is not None else 0.0
    stats = {
        "regions": len(ids),
        "counties": sum(len(state.selected.get(record_id, ())) for record_id in ids),
        "simplifyKm": tolerance_km,
        "arcs": arc_count,
        "revertedArcs": reverted,
        "verticesRaw": sum(count_vertices(state.raw_km[k]) for k in state.raw_km),
        "verticesCounty": sum(count_vertices(state.pre_km[k]) for k in state.pre_km),
        "verticesFinal": sum(count_vertices(final_deg[k]) for k in ids),
        "maxRegionVertices": max((count_vertices(final_deg[k]) for k in ids), default=0),
        "seaAreaKm2": round(sea_area, 3),
        "overlapAfter": {k: v for k, v in after.items() if k != "pairs"},
        "overlapPairs": after["pairs"][:40],
    }
    if before is not None:
        stats["overlapBefore"] = {k: v for k, v in before.items() if k != "pairs"}
    return {
        "eraId": state.era_id,
        "eraName": state.era_name,
        "stats": stats,
        "records": records,
    }


def build_payload(groups: list[dict], params: dict, land_source: str, skipped: list[dict], model: CountyModel,
                  county_list: dict | None = None) -> dict:
    payload = {
        "meta": {
            "generator": "analysis/build_historical_region_shapes.py",
            "model": (
                "县级归属模型 v2（只精修边界、不扩大范围）：候选县 = 质心在原始环内的县 ∪ 含证据点"
                "（环顶点）的县 ∪ 与环相交且被环覆盖面积占比 ≥ areaShareMin 的县；今多属先验只削"
                "被环切到的边界县；连通分量 + 多数滤波去尖刺；面积校准把「新面积 ÷ 原始环面积」拉回 "
                "[areaRatioMin, areaRatioMax]；县并集 + 共享弧段拓扑简化 + 陆地裁剪"
            ),
            "source": "data/atlas-data.js",
            "sources": [
                "data/atlas-data.js（原始环与证据点、precision；唯一事实来源，本脚本不改它）",
                "data/county-geometry.json（县级单元真实边界，底板；地级市与区县两层重叠，已去重成一层分区）",
                "data/dialect-atlas.js（县级单元今日方言区 / 大区归属，先验）",
                "data/historical-modern-links.js（今多属，先验）",
            ],
            "kind": "region",
            "groupBy": "era.id（记录自带的时期字段）",
            "coordinateOrder": "[lat, lng]（Leaflet；多部件为 [[环, 洞], [环]]）",
            "crs": "EPSG:4326（WGS84，与 atlas-data.js 一致，显示时再做 GCJ-02 偏移）",
            "projection": f"兰勃特等积方位投影，中心 {CHINA_CENTER[0]}°E / {CHINA_CENTER[1]}°N（等积；面积、simplify 容差都在这个平面上）",
            "landSource": land_source,
            "countyUnits": len(model.units),
            "countyUnitsRaw": model.raw_unit_count,
            "countyUnitDedup": model.dedup,
            "countyAttributionUnmatched": model.unmatched_attribution,
            "params": params,
            "areaShareMin": params["areaShareMin"],
            "areaRatioRange": [params["areaRatioMin"], params["areaRatioMax"]],
            "toleranceLadderKm": list(TOLERANCE_LADDER_KM),
            "skipped": skipped,
            "note": "重叠原样保留；同一时期的相邻区域共用同一串顶点。",
            "limitations": [
                "轮廓是「文献范围示意 + 今日县级边界」的建模结果，不是历史政区边界；",
                "范围以原始环为准：没有 halo / buffer，方言先验只用来削边界县，不用来外扩；",
                "原始环里没有县级底板的部分（西藏、台湾、香港等）保留原始环的粗边界，不做县级精修；",
                "今多属只是先验，不等于承袭关系；含证据点的县不参与先验过滤；",
                "面积校准只做减法：原始环比单个县还小的区域（如钱塘一带、广州与东莞）会丢掉部分证据县，"
                "范围因此收回到文献尺度，但可能不再包含全部环顶点；",
                "县级底板里地级市与区县两层重叠，已按「区县优先」去重成一层互不重叠的分区；",
                "历史政区治所点位库的治所点未参与建模，证据点只来自记录自带的坐标环顶点。",
            ],
        },
        "groups": groups,
    }
    if county_list:
        # 只有清单真的命中了记录才写 meta：清单为空 / 文件不存在时，产物与改造前逐字节一致。
        payload["meta"]["sources"] = list(payload["meta"]["sources"]) + [
            f"{county_list['source']}（显式现代县清单：命中的记录直接取这些县的并集，"
            "跳过候选选择 / 连通分量 / 多数滤波 / 面积校准；单独成组，不占现有分组的弧段与预算）"
        ]
        payload["meta"]["countyListSource"] = county_list["source"]
        payload["meta"]["countyListRecords"] = list(county_list["records"])
        payload["meta"]["countyListGroupKey"] = f"<era.id>{COUNTYLIST_GROUP_SUFFIX}"
    return payload


def compare_payloads(committed: dict, fresh: dict) -> list[str]:
    problems: list[str] = []

    def walk(left, right, path: str):
        if isinstance(left, dict) and isinstance(right, dict):
            for key in sorted(set(left) | set(right)):
                if key not in left:
                    problems.append(f"{path}.{key}: 已提交产物缺少该键")
                elif key not in right:
                    problems.append(f"{path}.{key}: 重新生成后缺少该键")
                else:
                    walk(left[key], right[key], f"{path}.{key}")
        elif isinstance(left, list) and isinstance(right, list):
            if len(left) != len(right):
                problems.append(f"{path}: 长度 {len(left)} != {len(right)}")
                return
            for index, (a, b) in enumerate(zip(left, right)):
                walk(a, b, f"{path}[{index}]")
        elif left != right:
            problems.append(f"{path}: 已提交 {left!r} != 重新生成 {right!r}")

    walk(committed.get("groups"), fresh.get("groups"), "groups")
    if committed.get("meta", {}).get("params") != fresh["meta"]["params"]:
        problems.append("meta.params 与当前命令行参数不一致")
    return problems


def write_report(report_dir: Path, payload: dict, states: list[GroupState], params: dict, land_source: str,
                 model: CountyModel, land_km) -> None:
    """把本次运行的统计与诊断写到仓库外的目录，便于人工复核（不参与产物）。"""
    report_dir.mkdir(parents=True, exist_ok=True)
    summary = {
        "landSource": land_source,
        "params": params,
        "countyUnits": len(model.units),
        "countyAttributionUnmatched": model.unmatched_attribution,
        "groups": [
            {
                "era": state.era_id,
                "eraName": state.era_name,
                "issues": state.issues,
                "regions": {
                    record.record_id: {
                        "name": record.name,
                        "precision": record.precision,
                        "counties": sorted(state.selected.get(record.record_id, ())),
                        "diagnostics": state.diagnostics.get(record.record_id, {}),
                    }
                    for record in state.records
                },
            }
            for state in states
        ],
        "skipped": payload["meta"].get("skipped", []),
    }
    (report_dir / "historical-region-shapes-report.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    lines = [
        "# historical-region-shapes 生成报告（县级归属模型）",
        "",
        f"- 陆地掩膜：{land_source}",
        f"- 县级单元：{len(model.units)}（今日归属对不上：{model.unmatched_attribution}）",
        f"- 参数：`{json.dumps(params, ensure_ascii=False)}`",
        "",
        "| 时期 | 区域 | 覆盖县 | 顶点（原始环→县并集→最终） | simplify km | 重叠占比 前→后 | 海面面积 km² |",
        "| --- | --- | --- | --- | --- | --- | --- |",
    ]
    by_era = {group["eraId"]: group for group in payload["groups"]}
    for state in states:
        group = by_era.get(state.era_id)
        if group is None:
            continue
        stats = group["stats"]
        before = stats.get("overlapBefore", {}).get("overlapRatio")
        lines.append(
            "| {era} | {n} | {c} | {raw} → {county} → {final} | {tol} | {ob} → {oa} | {sea} |".format(
                era=state.era_id,
                n=stats["regions"],
                c=stats["counties"],
                raw=stats["verticesRaw"],
                county=stats["verticesCounty"],
                final=stats["verticesFinal"],
                tol=stats["simplifyKm"],
                ob=f"{before * 100:.1f}%" if before is not None else "—",
                oa=f"{stats['overlapAfter']['overlapRatio'] * 100:.1f}%",
                sea=stats["seaAreaKm2"],
            )
        )
    lines.append("")
    for state in states:
        if not state.issues:
            continue
        lines.append(f"## {state.era_id} 告警")
        lines.append("")
        lines.extend(f"- {issue}" for issue in state.issues)
        lines.append("")
    (report_dir / "historical-region-shapes-report.md").write_text("\n".join(lines), encoding="utf-8")
    print(f"OK 报告写到 {report_dir}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--halo-scale", type=float, default=0.0, help="（调试用）给原始环加 buffer 的倍率；默认 0 = 不外扩")
    parser.add_argument("--area-share-min", type=float, default=AREA_SHARE_MIN, help="边界县：被原始环覆盖的面积占比下限")
    parser.add_argument("--link-share-min", type=float, default=0.04, help="今多属里方言区占比达到它才算相容")
    parser.add_argument("--group-share-min", type=float, default=GROUP_SHARE_MIN, help="今多属里方言大区占比达到它才算相容")
    parser.add_argument("--area-ratio-min", type=float, default=AREA_RATIO_MIN, help="面积校准下限（新面积 ÷ 原始环面积）")
    parser.add_argument("--area-ratio-max", type=float, default=AREA_RATIO_MAX, help="面积校准上限（新面积 ÷ 原始环面积）")
    parser.add_argument("--no-area-calibrate", action="store_true", help="关掉面积校准（只做候选 + 先验 + 连通 + 滤波）")
    parser.add_argument("--evidence-snap-km", type=float, default=EVIDENCE_SNAP_KM, help="证据点吸附到最近县的最大距离（km）")
    parser.add_argument("--adjacency-tolerance-km", type=float, default=ADJACENCY_TOLERANCE_KM, help="县邻接判定的容差（km）")
    parser.add_argument("--filter-rounds", type=int, default=FILTER_ROUNDS, help="邻接图多数滤波轮数")
    parser.add_argument("--filter-min-selected", type=int, default=FILTER_MIN_SELECTED, help="选中邻居数不超过它且少于未选邻居数时算尖刺")
    parser.add_argument("--min-island-km2", type=float, default=MIN_ISLAND_KM2, help="不含证据点的连通分量面积下限（km²）")
    parser.add_argument("--min-part-km2", type=float, default=MIN_PART_KM2, help="并集碎片面积下限（km²）")
    parser.add_argument("--min-hole-km2", type=float, default=MIN_HOLE_KM2, help="并集针孔面积下限（km²）")
    parser.add_argument("--close-km", type=float, default=CLOSE_KM, help="并集闭合半径（km）")
    parser.add_argument("--simplify-km", type=float, default=None, help="固定弧段 simplify 容差（km）；给出后不再按预算自适应")
    parser.add_argument("--segment-km", type=float, default=0.0, help="Chaikin 前打断长边的最大边长（km）")
    parser.add_argument("--chaikin", type=int, default=0, help="弧段 Chaikin 次数（县级边界自带细节，默认不切角）")
    parser.add_argument("--post-km", type=float, default=0.0, help="Chaikin 之后再 simplify 的容差（km）")
    parser.add_argument("--max-arcs", type=int, default=120000, help="共享弧段数上限，超过就退回逐区域独立简化")
    parser.add_argument("--vertex-budget", type=int, default=VERTEX_BUDGET, help="单区域顶点数预算")
    parser.add_argument("--size-budget-mb", type=float, default=SIZE_BUDGET_MB, help="整个产物体积预算（MB）")
    parser.add_argument("--county-list", type=Path, default=COUNTY_LIST_JSON,
                        help="显式现代县清单 {recordId: [unitId 或 code, ...]}；文件不存在时行为与现在完全一致")
    parser.add_argument("--countylist-vertex-budget", type=int, default=COUNTYLIST_VERTEX_BUDGET,
                        help="清单驱动分组（<era>-countylist）的单区域顶点数预算，不影响现有分组")
    parser.add_argument("--countylist-size-budget-mb", type=float, default=COUNTYLIST_SIZE_BUDGET_MB,
                        help="清单驱动分组自身的体积预算（MB），不影响现有分组")
    parser.add_argument("--datav-zip", type=Path, default=None, help="本地 ChinaGeoJson zip")
    parser.add_argument("--offline", action="store_true", help="不联网：本机有校验通过的 ChinaGeoJson 归档就直接用，否则退回县级几何")
    parser.add_argument("--county-mask", action="store_true", help="强制用已提交的县级几何拼陆地掩膜（缺西藏/台湾，区域会缩水）")
    parser.add_argument("--check", action="store_true", help="重新生成并与已提交产物比对，不写文件")
    parser.add_argument("--no-write", action="store_true", help="调试用：跑完整流程但不写产物")
    parser.add_argument("--out", type=Path, default=None, help="把产物写到该路径（默认 data/historical-region-shapes.json）")
    parser.add_argument("--report-dir", type=Path, default=None, help="把统计报告写到该目录（仓库外）")
    parser.add_argument("--only", action="append", default=None, help="调试用：只处理这些记录 id（不写进 params，不能用于 --check）")
    parser.add_argument("--dump-dir", type=Path, default=None, help="调试用：把选中县清单写到该目录")
    args = parser.parse_args()

    params = {
        "model": "county-union-v2-boundary-refine",
        "haloScale": args.halo_scale,
        "areaShareMin": args.area_share_min,
        "linkShareMin": args.link_share_min,
        "groupShareMin": args.group_share_min,
        "areaRatioMin": args.area_ratio_min,
        "areaRatioMax": args.area_ratio_max,
        "areaCalibrate": not args.no_area_calibrate,
        "evidenceSnapKm": args.evidence_snap_km,
        "adjacencyToleranceKm": args.adjacency_tolerance_km,
        "filterRounds": args.filter_rounds,
        "filterMinSelected": args.filter_min_selected,
        "minIslandKm2": args.min_island_km2,
        "minPartKm2": args.min_part_km2,
        "minHoleKm2": args.min_hole_km2,
        "closeKm": args.close_km,
        "simplifyKm": args.simplify_km,
        "segmentKm": args.segment_km,
        "chaikin": args.chaikin,
        "postKm": args.post_km,
        "maxArcs": args.max_arcs,
        "vertexBudget": args.vertex_budget,
        "sizeBudgetMb": args.size_budget_mb,
        "coordDigits": COORD_DIGITS,
        "arcEpsKm": ARC_EPS_KM,
    }

    atlas = load_atlas()
    records, skipped = collect_regions(atlas)
    if not records:
        raise SystemExit("atlas-data.js 里没有 kind=region 的记录")
    all_record_ids = {record.record_id for record in records}
    if args.only:
        wanted = set(args.only)
        records = [record for record in records if record.record_id in wanted]

    land, land_source = load_land(args.datav_zip, args.offline, args.county_mask)
    links = load_links()
    model = load_county_model(params)
    print(f"县级单元 {len(model.units)}，今日归属对不上 {model.unmatched_attribution}")

    # 显式现代县清单：必须在 load_county_model() 之后解析（dedupe_units() 会重新编号 unit.index）。
    county_list, county_list_source = load_county_list(args.county_list)
    county_index = resolve_county_list(county_list, model)
    if county_index:
        # 只有清单真的命中了记录才把新键写进 meta.params，否则 --check 与已提交产物对不上。
        params["countyListSource"] = county_list_source
        params["countyListVertexBudget"] = args.countylist_vertex_budget
        params["countyListSizeBudgetMb"] = args.countylist_size_budget_mb
        params["countyListGroupSuffix"] = COUNTYLIST_GROUP_SUFFIX
        unknown = sorted(set(county_index) - all_record_ids)
        if unknown:
            print(f"! 县清单里有 {len(unknown)} 个记录 id 不在 atlas-data.js 里，已忽略：{', '.join(unknown)}")
        print(f"县清单 {county_list_source}：命中 {len(county_index)} 条记录，"
              f"共 {sum(len(value) for value in county_index.values())} 个县")
    elif county_list_source is not None:
        print(f"县清单 {county_list_source} 为空，行为与未提供清单时一致")

    land_km = project(land, model.proj)
    model.land_km = land_km

    # 命中清单的记录单独成组（组键 <era.id>-countylist）：现有四个分组的共享弧段简化与
    # 顶点预算完全不受影响。
    grouped: dict[str, list[RegionRecord]] = defaultdict(list)
    for record in records:
        key = f"{record.era_id}{COUNTYLIST_GROUP_SUFFIX}" if record.record_id in county_index else record.era_id
        grouped[key].append(record)

    states = []
    for group_key in sorted(grouped):
        is_list = group_key.endswith(COUNTYLIST_GROUP_SUFFIX)
        state = prepare_group(
            grouped[group_key], model, links, land, params,
            county_index=county_index if is_list else None,
            group_key=group_key,
            era_name=f"{grouped[group_key][0].era_name}（现代县清单）" if is_list else None,
            vertex_budget=args.countylist_vertex_budget if is_list else None,
            size_budget_mb=args.countylist_size_budget_mb if is_list else None,
        )
        states.append(state)
        picked = sum(len(value) for value in state.selected.values())
        arcs = len(state.prepared.arcset.arcs) if state.prepared is not None else 0
        print(f"[{group_key}] 区域 {len(state.pre_km)}，覆盖县 {picked}，弧段 {arcs}")
        for issue in state.issues:
            print(f"    ! {issue}")

    if args.dump_dir is not None:
        args.dump_dir.mkdir(parents=True, exist_ok=True)
        dump = {
            state.era_id: {
                record_id: {
                    "counties": sorted(state.selected.get(record_id, ())),
                    "diagnostics": state.diagnostics.get(record_id, {}),
                }
                for record_id in state.selected
            }
            for state in states
        }
        (args.dump_dir / "selected-counties.json").write_text(
            json.dumps(dump, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
        )

    ladder = list(TOLERANCE_LADDER_KM) if args.simplify_km is None else [args.simplify_km]
    countylist_states = [state for state in states if state.size_budget_mb is not None]
    payload = None
    final_by_era: dict[str, tuple[dict, float, int, int]] = {}
    for shift in range(len(ladder)):
        groups = []
        final_by_era = {}
        for state in states:
            if not state.pre_km:
                continue
            # 只要存在清单分组，现有分组就锁在最细一档：清单区域的顶点数 / 体积不会把现有
            # 62 个区域一起拖粗（清单为空时这条不生效，行为与改造前完全一致）。
            rungs = list(ladder) if (countylist_states and state.size_budget_mb is None) else ladder[shift:]
            chosen = None
            for tolerance in rungs:
                smoothed, arc_count, reverted = smooth_group(state, params, tolerance)
                worst = max((count_vertices(geom) for geom in smoothed.values()), default=0)
                if worst > state.vertex_budget:
                    continue
                if state.size_budget_mb is None:
                    chosen = (smoothed, tolerance, arc_count, reverted, None, None)
                    break
                trial_deg = finalize_group(state, smoothed, model, land, params)
                trial_group = build_group_payload(state, trial_deg, model, tolerance, arc_count, reverted, land_km)
                trial_mb = len(json.dumps(trial_group, ensure_ascii=False, separators=(",", ":")).encode("utf-8")) / (1024 * 1024)
                if trial_mb <= state.size_budget_mb:
                    chosen = (smoothed, tolerance, arc_count, reverted, trial_deg, trial_group)
                    break
            if chosen is None:
                smoothed, arc_count, reverted = smooth_group(state, params, rungs[-1])
                chosen = (smoothed, rungs[-1], arc_count, reverted, None, None)
            smoothed, tolerance, arc_count, reverted, final_deg, group = chosen
            if final_deg is None:
                final_deg = finalize_group(state, smoothed, model, land, params)
                group = build_group_payload(state, final_deg, model, tolerance, arc_count, reverted, land_km)
            final_by_era[state.era_id] = (final_deg, tolerance, arc_count, reverted)
            groups.append(group)
        payload = build_payload(
            groups, params, land_source, skipped, model,
            county_list={"source": county_list_source, "records": sorted(county_index)} if county_index else None,
        )
        text = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
        size_mb = len(text.encode("utf-8")) / (1024 * 1024)
        worst_vertices = max((group["stats"]["maxRegionVertices"] for group in groups), default=0)
        print(
            f"  阶梯起点 {ladder[shift]} km：单区域最多 {worst_vertices} 顶点，产物 {size_mb:.2f} MB"
        )
        if size_mb <= args.size_budget_mb or args.simplify_km is not None or shift == len(ladder) - 1:
            break

    assert payload is not None
    if size_mb > args.size_budget_mb:
        print(f"! 产物 {size_mb:.2f} MB 超过体积预算 {args.size_budget_mb} MB（容差阶梯已用尽）")

    if args.check:
        if not OUT_JSON.exists():
            raise SystemExit(f"缺少 {OUT_JSON}")
        committed = json.loads(OUT_JSON.read_text(encoding="utf-8"))
        committed_land = committed.get("meta", {}).get("landSource")
        if committed_land != payload["meta"]["landSource"]:
            raise SystemExit(
                "陆地掩膜来源不同，无法比对：已提交产物用的是 "
                f"{committed_land}，本次用的是 {payload['meta']['landSource']}。"
                "请用同一种掩膜重新运行（缺归档时加 --offline，或用 --county-mask 强制县级掩膜），或重新生成产物。"
            )
        problems = compare_payloads(committed, payload)
        if problems:
            for problem in problems[:40]:
                print(f"  × {problem}")
            raise SystemExit(f"historical-region-shapes.json 与重新生成结果不一致（{len(problems)} 处）")
        print("OK historical-region-shapes.json 与重新生成结果一致")
        return

    if not args.no_write:
        out_path = args.out or OUT_JSON
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(text, encoding="utf-8")
        print(f"OK 写出 {out_path}（{sum(len(g['records']) for g in payload['groups'])} 个区域，{size_mb:.2f} MB）")
    else:
        print(f"（--no-write）跳过写出，产物 {size_mb:.2f} MB，{sum(len(g['records']) for g in payload['groups'])} 个区域")
    if args.report_dir is not None:
        write_report(args.report_dir, payload, states, params, land_source, model, land_km)


if __name__ == "__main__":
    main()
