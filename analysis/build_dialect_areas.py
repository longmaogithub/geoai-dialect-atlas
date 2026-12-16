"""生成「中国历史方言地图」第二步：同期候选方言区（只做同期，不做跨期推断）。

运行方式（仓库根目录）::

    PYTHONIOENCODING=utf-8 python analysis/build_dialect_areas.py           # 重新生成 data/dialect-areas.json
    PYTHONIOENCODING=utf-8 python analysis/build_dialect_areas.py --check   # 只核对已提交产物，不写文件

输入：``data/feature-evidence.json``（第一步的证据表，**只读**）。
产物：``data/dialect-areas.json``。**只新增文件，不修改任何既有文件。**

本脚本严格按下面几步走，阈值事先固定，不为了出图而调：

1. **节点**　只取 ``level == "城邑"`` 且 ``positions`` 非空的行。一个行有多个城址点时，
   取 ``uncertain == false`` 的第一个作代表点，其余点连同所选理由写进输出；
   全部 ``uncertain`` 的行不作节点并记原因。``candidatePositions`` 没有坐标，只作释地依据，
   不上图、不参与聚类。
2. **特征键**　``key = (featureType, sense, register)``。只有 ``featureType`` 属于
   词汇／语音对应／语法的观察进相似度矩阵；读书音与口语是不同的键，不得互相比较；
   语体为 转引／评音／行政背景／未判定 的不进矩阵；``sense`` 或 ``value`` 为空的记入 ``uncomparable``。
3. **值归一**　同一 key 下，两条观察的 ``value`` 互为对方的 ``variants``、或 ``ipa`` 相同（都非空），
   视为同值（同音变字组合并计权，只算一次）。同一地点同一 key 出现两个不同值 → 该地该 key 记为冲突，
   不参与比较，进 ``conflicts``。
4. **相似度只算共同观测**　两地 i、j 在同一期的共同 key 集合 co，``n = |co|``，``same`` = co 中同值数，
   ``sim = same / n``。**缺失既不算同也不算异。** ``n < 2`` 一律不下判断、不建边。
5. **判定**　``sim == 1`` 且 ``n >= 2`` →「一致」；``0 < sim < 1`` 且 ``n >= 2`` →「部分一致（过渡／不确定边缘）」；
   ``sim == 0`` 且 ``n >= 2`` →「明确不同」。另跑一组敏感性（合并阈值、n 下限、距离上限）说明结论怎么变，
   但主结果只用固定口径。
6. **空间邻接**　两点大圆距离 <= 200 km 才允许建边。**不读任何历史方言多边形、共识范围、
   现代方言归属**；仓库自带的现代县界 GeoJSON 本阶段不读（本阶段不产出多边形，见 params.seaClip）。
7. **聚类**　对「一致」边取连通分量。一个分量要成为「区」，必须同时满足：成员 >= 2 个城邑；
   跨成员独立材料（按 ``materialId`` 去重）>= 2；涉及的 feature key >= 2。不满足的降级为
   「标点（单词或单材料分布）」，不画多边形。同一 ``materialId`` 内比较两地是允许的，
   但计独立证据时按 ``materialId`` 去重；同一来源链的转载再按来源族合并，不重复计数。
8. **边界**　只用成员城址点做有限插值：每个成员点缓冲 ``r = min(50 km, 到最近非成员城邑点距离的一半)``，
   并集后 dissolve，输出 GeoJSON 几何，并写明 ``basis``、``radiusKm``、``members``。
   多边形不得包含任何非成员城邑点；半径会碰到非成员点时缩小半径，缩到 ``minBufferKm`` 以下仍放不下时
   不画多边形并标为不确定边缘。
9. **作者评音／风俗记述**　单列 ``commentaries``，不进相似度、不生成多边形。
10. **宽泛地名／政区代理／接触带／迁徙群体**　单列 ``unplaced``，写明不上图的原因；
    不得把它们当边界，不得把政区代理行上的词例算作某地方言证据。
11. **本阶段不做任何跨期推断**：输出里没有任何「延续／分化／趋同／替代」之类的推断字段。
12. **时间**　``periodId`` 与 ``recordPeriodId`` 不一致的观察照常按 ``periodId`` 参与，
    但在输出里标 ``periodConflict: true`` 并保留原 ``uncertainty``。
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SOURCE = DATA / "feature-evidence.json"
TARGET = DATA / "dialect-areas.json"

EARTH_RADIUS_KM = 6371.0088

# ---------------------------------------------------------------------------
# 固定口径。全部写进 params，随产物存盘，便于复核。
# ---------------------------------------------------------------------------

MATRIX_FEATURE_TYPES = ["词汇", "语音对应", "语法"]
MATRIX_REGISTERS = ["口语", "读书音"]
EXCLUDED_REGISTERS = ["转引", "评音", "行政背景", "未判定"]
COMMENTARY_FEATURE_TYPES = ["作者评音", "风俗记述"]
COMMENTARY_REGISTER = "评音"
NODE_LEVEL = "城邑"

MIN_SHARED_KEYS = 2
MAX_EDGE_DISTANCE_KM = 200.0
BUFFER_MAX_KM = 50.0
MIN_BUFFER_KM = 0.5
BUFFER_STEPS = 72
COORDINATE_DECIMALS = 5

CLUSTER_MIN_MEMBERS = 2
CLUSTER_MIN_INDEPENDENT_MATERIALS = 2
CLUSTER_MIN_FEATURE_KEYS = 2
CLUSTER_MIN_INDEPENDENT_SOURCES = 2

VERDICT_SAME = "一致"
VERDICT_PARTIAL = "部分一致（过渡／不确定边缘）"
VERDICT_DIFFERENT = "明确不同"
VERDICT_UNKNOWN = "无法判断"

STATUS_AREA = "区"
STATUS_AREA_SINGLE_BOOK = "区（单书支撑）"
STATUS_POINT = "标点"
STATUS_BLANK = "留白"

# 合并阈值 / n 下限 / 距离上限 的敏感性组合。第一项是主口径。
SENSITIVITY_VARIANTS = [
    {"id": "main", "mergeSim": 1.0, "minSharedKeys": 2, "maxEdgeDistanceKm": 200.0},
    {"id": "merge-0.5", "mergeSim": 0.5, "minSharedKeys": 2, "maxEdgeDistanceKm": 200.0},
    {"id": "n-3", "mergeSim": 1.0, "minSharedKeys": 3, "maxEdgeDistanceKm": 200.0},
    {"id": "dist-150", "mergeSim": 1.0, "minSharedKeys": 2, "maxEdgeDistanceKm": 150.0},
    {"id": "dist-300", "mergeSim": 1.0, "minSharedKeys": 2, "maxEdgeDistanceKm": 300.0},
]

# 行名里出现这些成分时，虽然 evidence 表把层级标成「城邑」，实际指的往往是一片地域或一个郡。
# 本阶段按给定口径仍作节点（不改口径），只加 advisory 提示。
RE_REGION_LIKE_DESIGNATION = ("之间", "、", "郡")

UNPLACED_REASONS = {
    "宽泛地名": "宽泛地名只表示一片地域，不能拆成城邑级独立证据；不上图、不参与聚类、不作边界。",
    "政区代理": "政区代理行是行政辖境的代理，不是方言区；其上的词例不得算作某地方言证据；不上图、不作边界。",
    "接触带": "接触带是编者标注的接触地带标签，不是可定位的城邑；不上图、不参与聚类、不作边界。",
    "迁徙群体": "迁徙群体指向人群而不是地点，没有可定位城址；不上图、不参与聚类、不作边界。",
}


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


# ---------------------------------------------------------------------------
# 几何
# ---------------------------------------------------------------------------


def great_circle_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """两点间大圆距离（km）。"""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlam = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlam / 2) ** 2
    return 2 * EARTH_RADIUS_KM * math.asin(min(1.0, math.sqrt(a)))


def destination_point(lat: float, lon: float, bearing_deg: float, distance_km: float) -> tuple[float, float]:
    """从 (lat, lon) 沿方位角 bearing_deg 走 distance_km 公里，返回 (lon, lat)。"""
    delta = distance_km / EARTH_RADIUS_KM
    theta = math.radians(bearing_deg)
    phi1 = math.radians(lat)
    lam1 = math.radians(lon)
    phi2 = math.asin(math.sin(phi1) * math.cos(delta) + math.cos(phi1) * math.sin(delta) * math.cos(theta))
    lam2 = lam1 + math.atan2(
        math.sin(theta) * math.sin(delta) * math.cos(phi1),
        math.cos(delta) - math.sin(phi1) * math.sin(phi2),
    )
    lon2 = (math.degrees(lam2) + 540.0) % 360.0 - 180.0
    return lon2, math.degrees(phi2)


def buffer_ring(lat: float, lon: float, radius_km: float, steps: int = BUFFER_STEPS) -> list[list[float]]:
    """以 (lat, lon) 为心、radius_km 为半径的圆环（经纬度，逆时针，闭合）。"""
    ring = []
    for index in range(steps):
        lon2, lat2 = destination_point(lat, lon, 360.0 * index / steps, radius_km)
        ring.append([round(lon2, COORDINATE_DECIMALS), round(lat2, COORDINATE_DECIMALS)])
    ring.append(list(ring[0]))
    return ring


def _round_geometry(geometry: dict) -> dict:
    def walk(value):
        if isinstance(value, (list, tuple)):
            return [walk(item) for item in value]
        if isinstance(value, float):
            return round(value, COORDINATE_DECIMALS)
        return value

    return {"type": geometry["type"], "coordinates": walk(geometry["coordinates"])}


def build_area_geometry(
    member_points: list[dict],
    other_points: list[dict],
    max_radius_km: float = BUFFER_MAX_KM,
    min_radius_km: float = MIN_BUFFER_KM,
) -> dict:
    """成员城址点缓冲并集（dissolve）。返回 {geometry, radiusKmByMember, advisories, ok}。

    member_points: [{"unitId", "lat", "lon"}]；other_points: [{"unitId", "lat", "lon"}]（非成员城邑点）。
    半径 r = min(max_radius_km, 到最近非成员城邑点距离的一半)。放不下时缩小半径；
    仍放不下（与非成员点几乎重合）时不画多边形，返回 ok=False 与原因。
    """
    from shapely.geometry import Point, Polygon
    from shapely.ops import unary_union

    advisories: list[dict] = []
    radius_by_member: dict[str, float] = {}
    shrink = 1.0
    while True:
        rings = []
        radius_by_member = {}
        too_small = []
        for member in member_points:
            if other_points:
                nearest = min(
                    great_circle_km(member["lat"], member["lon"], point["lat"], point["lon"])
                    for point in other_points
                )
                radius = min(max_radius_km, nearest / 2.0)
            else:
                radius = max_radius_km
            radius = radius * shrink
            radius_by_member[member["unitId"]] = round(radius, 3)
            if radius < min_radius_km:
                too_small.append((member["unitId"], radius))
            rings.append(Polygon(buffer_ring(member["lat"], member["lon"], radius)))
        if too_small:
            return {
                "ok": False,
                "geometry": None,
                "radiusKmByMember": radius_by_member,
                "advisories": advisories
                + [
                    {
                        "kind": "缓冲半径不足",
                        "detail": "成员 "
                        + "、".join(unit_id for unit_id, _ in too_small)
                        + " 与某个非成员城邑点几乎重合，缓冲半径小于 "
                        + f"{min_radius_km} km，放不下既含成员点又不含非成员点的多边形；"
                        "按规则标为不确定边缘，不画多边形。",
                    }
                ],
            }
        merged = unary_union(rings)
        if merged.is_empty:
            return {
                "ok": False,
                "geometry": None,
                "radiusKmByMember": radius_by_member,
                "advisories": advisories
                + [{"kind": "几何为空", "detail": "缓冲并集为空，不画多边形。"}],
            }
        intruders = [
            point
            for point in other_points
            if merged.covers(Point(point["lon"], point["lat"]))
        ]
        if not intruders:
            break
        shrink *= 0.9
        if shrink < 0.05:
            return {
                "ok": False,
                "geometry": None,
                "radiusKmByMember": radius_by_member,
                "advisories": advisories
                + [
                    {
                        "kind": "半径反复缩小仍放不下",
                        "detail": "缩小缓冲半径后仍有非成员城邑点落在多边形内，不画多边形。",
                    }
                ],
            }
        advisories.append(
            {
                "kind": "半径缩小",
                "detail": f"为把非成员城邑点排除在多边形外，缓冲半径再乘 {shrink:.3f}。",
            }
        )

    capped = [unit_id for unit_id, radius in radius_by_member.items() if radius < max_radius_km - 1e-9]
    if capped:
        advisories.append(
            {
                "kind": "缓冲半径受非成员城邑限制",
                "detail": "成员 " + "、".join(sorted(capped)) + f" 的缓冲半径小于 {max_radius_km} km，"
                "因为附近有非成员城邑点；该侧按不确定边缘处理。",
            }
        )
    if merged.geom_type == "GeometryCollection":
        merged = unary_union([part for part in merged.geoms if part.geom_type in ("Polygon", "MultiPolygon")])
    if merged.geom_type not in ("Polygon", "MultiPolygon"):
        return {
            "ok": False,
            "geometry": None,
            "radiusKmByMember": radius_by_member,
            "advisories": advisories + [{"kind": "非面几何", "detail": "缓冲并集不是面，不画多边形。"}],
        }
    geometry = _round_geometry(json.loads(json.dumps(merged.__geo_interface__)))
    return {
        "ok": True,
        "geometry": geometry,
        "radiusKmByMember": radius_by_member,
        "advisories": advisories,
    }


# ---------------------------------------------------------------------------
# 值归一
# ---------------------------------------------------------------------------


def _norm(text) -> str:
    return str(text).strip() if text is not None else ""


def same_value(left: dict, right: dict) -> bool:
    """两条观察是否同值：value 相同；或 value 互为对方的 variants；或 ipa 都非空且相同。"""
    left_value = _norm(left.get("value"))
    right_value = _norm(right.get("value"))
    if not left_value or not right_value:
        return False
    if left_value == right_value:
        return True
    left_variants = {_norm(item) for item in (left.get("variants") or []) if _norm(item)}
    right_variants = {_norm(item) for item in (right.get("variants") or []) if _norm(item)}
    if left_value in right_variants and right_value in left_variants:
        return True
    left_ipa = _norm(left.get("ipa"))
    right_ipa = _norm(right.get("ipa"))
    if left_ipa and right_ipa and left_ipa == right_ipa:
        return True
    return False


def value_classes(observations: list[dict]) -> list[list[dict]]:
    """把同一地点同一 key 下的观察按同值关系分成等价类（同音变字组合并，只算一次）。"""
    parents = list(range(len(observations)))

    def find(index: int) -> int:
        while parents[index] != index:
            parents[index] = parents[parents[index]]
            index = parents[index]
        return index

    for i in range(len(observations)):
        for j in range(i + 1, len(observations)):
            if same_value(observations[i], observations[j]):
                ri, rj = find(i), find(j)
                if ri != rj:
                    parents[max(ri, rj)] = min(ri, rj)
    buckets: dict[int, list[dict]] = defaultdict(list)
    for index, observation in enumerate(observations):
        buckets[find(index)].append(observation)
    return [buckets[key] for key in sorted(buckets)]


def classes_equivalent(left: list[dict], right: list[dict]) -> bool:
    """两地的值类是否同值。"""
    return any(same_value(a, b) for a in left for b in right)


def feature_key(observation: dict) -> tuple[str, str, str]:
    return (
        observation.get("featureType") or "",
        _norm(observation.get("sense")),
        observation.get("register") or "",
    )


def key_dict(key: tuple[str, str, str]) -> dict:
    return {"featureType": key[0], "sense": key[1], "register": key[2]}


def key_text(key: tuple[str, str, str]) -> str:
    return f"{key[0]}|{key[1]}|{key[2]}"


def pair_verdict(n: int, same: int) -> str:
    """固定口径的判定。缺失既不算同也不算异；n < 2 不下判断。"""
    if n < MIN_SHARED_KEYS:
        return VERDICT_UNKNOWN
    if same == n:
        return VERDICT_SAME
    if same == 0:
        return VERDICT_DIFFERENT
    return VERDICT_PARTIAL


# ---------------------------------------------------------------------------
# 独立来源
# ---------------------------------------------------------------------------


def source_tokens(observation: dict) -> set[str]:
    """观察的来源标记：来源链 + 转引时再加被引书（转载不得重复计数）。"""
    tokens = {"chain:" + chain for chain in (observation.get("chainIds") or [])}
    citation = observation.get("citation") or {}
    if citation.get("role") == "转引" and _norm(citation.get("citedWork")):
        tokens.add("cited:" + _norm(citation.get("citedWork")))
    if not tokens:
        tokens.add("material:" + _norm(observation.get("materialId")))
    return tokens


def source_families(observations: list[dict]) -> list[str]:
    """把共用来源标记的观察并成一个来源族，返回各族代表键（排序）。"""
    parent: dict[str, str] = {}

    def find(token: str) -> str:
        parent.setdefault(token, token)
        while parent[token] != token:
            parent[token] = parent[parent[token]]
            token = parent[token]
        return token

    for observation in observations:
        tokens = sorted(source_tokens(observation))
        for token in tokens[1:]:
            ra, rb = find(tokens[0]), find(token)
            if ra != rb:
                parent[max(ra, rb)] = min(ra, rb)
    roots = {find(token) for observation in observations for token in source_tokens(observation)}
    return sorted(roots)


# ---------------------------------------------------------------------------
# 节点
# ---------------------------------------------------------------------------


def select_nodes(units: list[dict]) -> tuple[dict[str, dict], list[dict]]:
    """选代表点。只有 城邑 且 positions 非空的行可以作节点。"""
    nodes: dict[str, dict] = {}
    rejected: list[dict] = []
    for unit in units:
        if unit.get("level") != NODE_LEVEL:
            continue
        positions = unit.get("positions") or []
        if not positions:
            rejected.append(
                {
                    "unitId": unit["id"],
                    "designation": unit.get("designation"),
                    "level": unit.get("level"),
                    "reason": "该行没有可标点的城址点（positions 为空），本阶段不作空间节点。",
                }
            )
            continue
        chosen_index = None
        for index, position in enumerate(positions):
            if position.get("uncertain") is False:
                chosen_index = index
                break
        if chosen_index is None:
            rejected.append(
                {
                    "unitId": unit["id"],
                    "designation": unit.get("designation"),
                    "level": unit.get("level"),
                    "reason": "该行的城址点全部 uncertain=true（示意坐标），无法确定代表点，本阶段不作空间节点。",
                    "positions": [
                        {
                            "label": position.get("label"),
                            "lat": position.get("lat"),
                            "lon": position.get("lon"),
                            "precision": position.get("precision"),
                            "uncertain": position.get("uncertain"),
                        }
                        for position in positions
                    ],
                }
            )
            continue
        chosen = positions[chosen_index]
        others = []
        for index, position in enumerate(positions):
            if index == chosen_index:
                continue
            others.append(
                {
                    "label": position.get("label"),
                    "lat": position.get("lat"),
                    "lon": position.get("lon"),
                    "precision": position.get("precision"),
                    "uncertain": position.get("uncertain"),
                    "reason": "uncertain=true，未选"
                    if position.get("uncertain")
                    else "uncertain=false 的备选点，按顺序取第一个，此点未选",
                }
            )
        advisories = [
            {"kind": item.get("kind"), "detail": item.get("detail")}
            for item in (unit.get("advisories") or [])
        ]
        firm = [
            position for position in positions if position.get("uncertain") is False
        ]
        if len(firm) > 1:
            spread = max(
                great_circle_km(a["lat"], a["lon"], b["lat"], b["lon"])
                for a in firm
                for b in firm
            )
            if spread > 10.0:
                advisories.append(
                    {
                        "kind": "代表点不唯一",
                        "detail": f"该行有 {len(firm)} 个 uncertain=false 的城址点，彼此最远 {spread:.1f} km；"
                        "代表点按顺序取第一个，距离与缓冲半径都会受此选择影响。",
                    }
                )
        designation = unit.get("designation") or ""
        if any(mark in designation for mark in RE_REGION_LIKE_DESIGNATION):
            advisories.append(
                {
                    "kind": "行名可能是地域或郡名",
                    "detail": f"行名「{designation}」含「之间／、／郡」，证据表把它标成城邑层级，"
                    "但实际可能指一片地域；本阶段按给定口径仍作节点，结论涉及该行时请复核。",
                }
            )
        nodes[unit["id"]] = {
            "unitId": unit["id"],
            "designation": designation,
            "representativePoint": {
                "label": chosen.get("label"),
                "lat": chosen.get("lat"),
                "lon": chosen.get("lon"),
                "precision": chosen.get("precision"),
                "basis": chosen.get("basis"),
                "uncertain": chosen.get("uncertain"),
            },
            "pointSelection": {
                "chosenIndex": chosen_index,
                "reason": "按规则取 uncertain=false 的第一个城址点作代表点",
                "otherPositions": others,
            },
            "advisories": advisories,
        }
    return nodes, rejected


def collect_city_points(units: list[dict]) -> list[dict]:
    """全部城邑行的全部城址点（不只代表点），用于「多边形不得包含任何非成员城邑点」。"""
    points = []
    for unit in units:
        if unit.get("level") != NODE_LEVEL:
            continue
        for position in unit.get("positions") or []:
            if position.get("lat") is None or position.get("lon") is None:
                continue
            points.append(
                {
                    "unitId": unit["id"],
                    "label": position.get("label"),
                    "lat": position["lat"],
                    "lon": position["lon"],
                    "uncertain": position.get("uncertain"),
                }
            )
    return points


# ---------------------------------------------------------------------------
# 观察分类
# ---------------------------------------------------------------------------


def classify(observation: dict) -> tuple[str, str | None, str | None]:
    """返回 (bucket, reasonKind, reason)。bucket ∈ matrix / commentary / uncomparable / excluded。"""
    role = observation.get("evidenceRole")
    if role != "证据":
        return ("excluded", "nonEvidence", f"evidenceRole 为「{role}」，不是语言证据，不进相似度矩阵。")
    feature_type = observation.get("featureType")
    if not feature_type:
        return ("excluded", "noFeatureType", "featureType 为空，无法归类，不进相似度矩阵。")
    if feature_type in COMMENTARY_FEATURE_TYPES:
        return (
            "commentary",
            "commentary",
            f"featureType 为「{feature_type}」，只进 commentaries，不进相似度矩阵、不生成多边形。",
        )
    if feature_type not in MATRIX_FEATURE_TYPES:
        return (
            "excluded",
            "featureType",
            f"featureType 为「{feature_type}」，不在 {MATRIX_FEATURE_TYPES} 之内，不进相似度矩阵。",
        )
    register = observation.get("register") or "未判定"
    if register not in MATRIX_REGISTERS:
        return (
            "excluded",
            "register",
            f"语体为「{register}」，只有 {MATRIX_REGISTERS} 进相似度矩阵；读书音与口语是不同的键，不得互相比较。",
        )
    sense = _norm(observation.get("sense"))
    value = _norm(observation.get("value"))
    if not sense and not value:
        return ("uncomparable", "emptySenseAndValue", "sense 与 value 都为空，无法比较。")
    if not sense:
        return ("uncomparable", "emptySense", "sense 为空，无法确定比较的是哪一项，不进矩阵。")
    if not value:
        return ("uncomparable", "emptyValue", "value 为空，无法比较，不进矩阵。")
    return ("matrix", None, None)


def observation_entry(observation: dict) -> dict:
    """写进输出的观察摘要：保留原 uncertainty，并标 periodConflict。"""
    return {
        "observationId": observation.get("id"),
        "featureType": observation.get("featureType"),
        "register": observation.get("register"),
        "sense": observation.get("sense"),
        "value": observation.get("value"),
        "variants": observation.get("variants") or [],
        "ipa": observation.get("ipa"),
        "materialId": observation.get("materialId"),
        "chainIds": observation.get("chainIds") or [],
        "periodId": observation.get("periodId"),
        "recordPeriodId": observation.get("recordPeriodId"),
        "periodConflict": bool(
            observation.get("recordPeriodId")
            and observation.get("recordPeriodId") != observation.get("periodId")
        ),
        "uncertainty": observation.get("uncertainty") or [],
    }


# ---------------------------------------------------------------------------
# 单期
# ---------------------------------------------------------------------------


def build_period(
    period: dict,
    observations: list[dict],
    units: dict[str, dict],
    nodes: dict[str, dict],
    city_points: list[dict],
    materials: dict[str, dict],
    passages: dict[str, dict],
) -> dict:
    period_id = period["id"]

    node_obs: dict[str, list[tuple[dict, str, str | None, str | None]]] = defaultdict(list)
    unplaced_obs: dict[str, list[dict]] = defaultdict(list)
    commentaries: list[dict] = []
    uncomparable: list[dict] = []

    for observation in observations:
        unit_ids = observation.get("unitIds") or []
        node_units = [unit_id for unit_id in unit_ids if unit_id in nodes]
        for unit_id in unit_ids:
            if unit_id not in nodes:
                unplaced_obs[unit_id].append(observation)
        if not node_units:
            continue
        bucket, reason_kind, reason = classify(observation)
        for unit_id in node_units:
            node_obs[unit_id].append((observation, bucket, reason_kind, reason))
        if bucket == "uncomparable":
            uncomparable.append(observation)

    # 作者评音／风俗记述，以及语体为「评音」的观察：不管挂在哪一级行上，都单列 commentaries
    # （不进相似度矩阵、不生成多边形）。方法原文第三节要求「若作者只笼统评论几地音色，
    # 就展示这条评论所指的大致地域」，而证据表把《切韵序》吴楚评音这类材料标成
    # featureType=语音对应 + register=评音；只按 featureType 取会漏掉它们。
    for observation in observations:
        if observation.get("evidenceRole") != "证据" or not observation.get("featureType"):
            continue
        if (
            observation.get("featureType") in COMMENTARY_FEATURE_TYPES
            or observation.get("register") == COMMENTARY_REGISTER
        ):
            commentaries.append(observation)

    # ---- 矩阵：每节点每 key 的值类 ----
    node_keys: dict[str, dict[tuple[str, str, str], list[dict]]] = defaultdict(dict)
    conflicts: list[dict] = []
    conflicted: dict[str, dict[tuple[str, str, str], dict]] = defaultdict(dict)
    for unit_id in sorted(node_obs):
        grouped: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
        for observation, bucket, _kind, _reason in node_obs[unit_id]:
            if bucket != "matrix":
                continue
            grouped[feature_key(observation)].append(observation)
        for key in sorted(grouped):
            classes = value_classes(grouped[key])
            if len(classes) > 1:
                entry = {
                    "unitId": unit_id,
                    "key": key_dict(key),
                    "values": [
                        sorted({_norm(item.get("value")) for item in group})
                        for group in classes
                    ],
                    "observationIds": sorted(
                        item.get("id") for group in classes for item in group
                    ),
                    "materialIds": sorted(
                        {item.get("materialId") for group in classes for item in group}
                    ),
                    "reason": "同一地点同一特征键出现多个不同值，按规则记为冲突，该地该键不参与比较。",
                }
                conflicts.append(entry)
                conflicted[unit_id][key] = entry
                continue
            node_keys[unit_id][key] = classes[0]

    # ---- 两两比较 ----
    active = sorted(unit_id for unit_id in node_obs)
    pairs: list[dict] = []
    edges: list[tuple[str, str, list[tuple[str, str, str]]]] = []
    for index_i, unit_i in enumerate(active):
        for unit_j in active[index_i + 1 :]:
            keys_i = node_keys.get(unit_i, {})
            keys_j = node_keys.get(unit_j, {})
            common = sorted(set(keys_i) & set(keys_j))
            if not common:
                continue
            n = len(common)
            same = sum(
                1 for key in common if classes_equivalent(keys_i[key], keys_j[key])
            )
            point_i = nodes[unit_i]["representativePoint"]
            point_j = nodes[unit_j]["representativePoint"]
            distance = great_circle_km(
                point_i["lat"], point_i["lon"], point_j["lat"], point_j["lon"]
            )
            verdict = pair_verdict(n, same)
            edge = (
                n >= MIN_SHARED_KEYS
                and same == n
                and distance <= MAX_EDGE_DISTANCE_KM
            )
            blocked = None
            if n >= MIN_SHARED_KEYS and same == n and distance > MAX_EDGE_DISTANCE_KM:
                blocked = f"两地点相距 {distance:.1f} km，超过 {MAX_EDGE_DISTANCE_KM} km 的建边距离上限。"
            pairs.append(
                {
                    "i": unit_i,
                    "j": unit_j,
                    "n": n,
                    "same": same,
                    "sim": round(same / n, 4),
                    "verdict": verdict,
                    "distanceKm": round(distance, 3),
                    "commonKeys": [key_dict(key) for key in common],
                    "edge": edge,
                    "edgeBlockedReason": blocked,
                }
            )
            if edge:
                edges.append((unit_i, unit_j, common))

    # ---- 聚类 ----
    clusters = cluster_from_edges(
        period_id, edges, active, node_keys, nodes, city_points, units
    )

    # ---- nodes ----
    node_entries = []
    for unit_id in active:
        node = nodes[unit_id]
        included = []
        excluded = []
        for observation, bucket, reason_kind, reason in node_obs[unit_id]:
            entry = observation_entry(observation)
            if bucket == "matrix":
                key = feature_key(observation)
                if key in conflicted[unit_id]:
                    entry["reasonKind"] = "conflict"
                    entry["reason"] = "该地该特征键存在冲突值，整键不参与比较。"
                    excluded.append(entry)
                else:
                    included.append(entry)
            else:
                entry["reasonKind"] = reason_kind
                entry["reason"] = reason
                excluded.append(entry)
        node_entries.append(
            {
                "unitId": unit_id,
                "designation": node["designation"],
                "representativePoint": node["representativePoint"],
                "pointSelection": node["pointSelection"],
                "observations": included,
                "excludedObservations": excluded,
                "advisories": node["advisories"],
            }
        )

    # ---- commentaries ----
    commentary_entries = []
    for observation in sorted(commentaries, key=lambda item: item.get("id") or ""):
        material = materials.get(observation.get("materialId")) or {}
        passage = passages.get(observation.get("passageId")) or {}
        region_units = []
        for unit_id in observation.get("unitIds") or []:
            unit = units.get(unit_id) or {}
            region_units.append(
                {
                    "unitId": unit_id,
                    "designation": unit.get("designation"),
                    "level": unit.get("level"),
                    "isPlace": unit.get("isPlace"),
                }
            )
        commentary_entries.append(
            {
                "observationId": observation.get("id"),
                "commentaryBasis": "featureType"
                if observation.get("featureType") in COMMENTARY_FEATURE_TYPES
                else "register",
                "featureType": observation.get("featureType"),
                "register": observation.get("register"),
                "region": observation.get("placeName"),
                "regionUnits": region_units,
                "sense": observation.get("sense"),
                "value": observation.get("value"),
                "materialId": observation.get("materialId"),
                "materialText": material.get("text"),
                "chainIds": observation.get("chainIds") or [],
                "source": {
                    "sourceName": passage.get("sourceName"),
                    "locator": passage.get("locator"),
                    "url": passage.get("url"),
                    "edition": passage.get("edition"),
                },
                "citation": observation.get("citation"),
                "periodConflict": bool(
                    observation.get("recordPeriodId")
                    and observation.get("recordPeriodId") != observation.get("periodId")
                ),
                "uncertainty": observation.get("uncertainty") or [],
                "note": "评音／风俗记述只说明所指的大致地域，不进相似度矩阵，不生成多边形。",
            }
        )

    # ---- uncomparable ----
    uncomparable_entries = []
    for observation in sorted(uncomparable, key=lambda item: item.get("id") or ""):
        for unit_id in observation.get("unitIds") or []:
            if unit_id not in nodes:
                continue
            bucket, reason_kind, reason = classify(observation)
            uncomparable_entries.append(
                {
                    "observationId": observation.get("id"),
                    "unitId": unit_id,
                    "featureType": observation.get("featureType"),
                    "register": observation.get("register"),
                    "sense": observation.get("sense"),
                    "value": observation.get("value"),
                    "reasonKind": reason_kind,
                    "reason": reason,
                    "periodConflict": bool(
                        observation.get("recordPeriodId")
                        and observation.get("recordPeriodId") != observation.get("periodId")
                    ),
                    "uncertainty": observation.get("uncertainty") or [],
                }
            )

    # ---- unplaced ----
    unplaced_entries = []
    for unit_id in sorted(unplaced_obs):
        unit = units.get(unit_id) or {}
        level = unit.get("level")
        evidence = [
            observation
            for observation in unplaced_obs[unit_id]
            if observation.get("evidenceRole") == "证据" and observation.get("featureType")
        ]
        if level != NODE_LEVEL and not evidence:
            # 没有语言证据的行不算资料，不进 unplaced。
            continue
        if level == NODE_LEVEL:
            reason = "该城邑行的城址点全部 uncertain=true 或没有城址点，无法确定代表点，本阶段不上图、不参与聚类。"
        else:
            reason = UNPLACED_REASONS.get(level, "该行不是可定位的城邑，本阶段不上图、不参与聚类。")
        if unit.get("isPlace") is False:
            reason += " 该行是编者起的说明性标签（isPlace=false），不是地名。"
        period_conflicts = [
            {
                "observationId": item.get("id"),
                "periodId": item.get("periodId"),
                "recordPeriodId": item.get("recordPeriodId"),
                "uncertainty": item.get("uncertainty") or [],
            }
            for item in evidence
            if item.get("recordPeriodId") and item.get("recordPeriodId") != item.get("periodId")
        ]
        unplaced_entries.append(
            {
                "unitId": unit_id,
                "designation": unit.get("designation"),
                "level": level,
                "isPlace": unit.get("isPlace"),
                "reason": reason,
                "evidenceObservationIds": sorted(item.get("id") for item in evidence),
                "otherObservationIds": sorted(
                    item.get("id")
                    for item in unplaced_obs[unit_id]
                    if item not in evidence
                ),
                "materialIds": sorted({item.get("materialId") for item in evidence}),
                "chainIds": sorted(
                    {chain for item in evidence for chain in (item.get("chainIds") or [])}
                ),
                "periodConflicts": sorted(
                    period_conflicts, key=lambda item: item["observationId"] or ""
                ),
            }
        )

    return {
        "periodId": period_id,
        "nodes": node_entries,
        "pairs": pairs,
        "clusters": clusters,
        "commentaries": commentary_entries,
        "unplaced": unplaced_entries,
        "conflicts": sorted(conflicts, key=lambda item: (item["unitId"], key_text(tuple(item["key"].values())))),
        "uncomparable": uncomparable_entries,
        "_nodeKeys": node_keys,
        "_active": active,
        "_pairs": pairs,
    }


def cluster_from_edges(
    period_id: str,
    edges: list[tuple[str, str, list[tuple[str, str, str]]]],
    active: list[str],
    node_keys: dict[str, dict[tuple[str, str, str], list[dict]]],
    nodes: dict[str, dict],
    city_points: list[dict],
    units: dict[str, dict],
) -> list[dict]:
    """对「一致」边取连通分量，再按 区／区（单书支撑）／标点 判定；其余节点出标点或留白。"""
    parent = {unit_id: unit_id for unit_id in active}

    def find(unit_id: str) -> str:
        while parent[unit_id] != unit_id:
            parent[unit_id] = parent[parent[unit_id]]
            unit_id = parent[unit_id]
        return unit_id

    for unit_i, unit_j, _keys in edges:
        ri, rj = find(unit_i), find(unit_j)
        if ri != rj:
            parent[max(ri, rj)] = min(ri, rj)

    component_keys: dict[str, set[tuple[str, str, str]]] = defaultdict(set)
    for unit_i, unit_j, keys in edges:
        root = find(unit_i)
        component_keys[root].update(keys)

    components: dict[str, list[str]] = defaultdict(list)
    for unit_id in active:
        components[find(unit_id)].append(unit_id)

    clusters: list[dict] = []
    area_index = 0
    point_index = 0
    blank_index = 0

    for root in sorted(components):
        members = sorted(components[root])
        if root in component_keys and len(members) >= 2:
            keys = sorted(component_keys[root])
            supporting = [
                observation
                for unit_id in members
                for key in keys
                for observation in node_keys.get(unit_id, {}).get(key, [])
            ]
            material_ids = sorted({item.get("materialId") for item in supporting})
            families = source_families(supporting)
            advisories = []
            if len(material_ids) < CLUSTER_MIN_INDEPENDENT_MATERIALS:
                advisories.append(
                    {
                        "kind": "独立材料不足",
                        "detail": f"跨成员独立材料只有 {len(material_ids)} 条，"
                        f"不足 {CLUSTER_MIN_INDEPENDENT_MATERIALS} 条。",
                    }
                )
            if len(families) < CLUSTER_MIN_INDEPENDENT_SOURCES:
                advisories.append(
                    {
                        "kind": "单书支撑",
                        "detail": f"支撑材料并成 {len(families)} 个来源族（同一书或同一转引链只算一次），"
                        f"不足 {CLUSTER_MIN_INDEPENDENT_SOURCES} 个。",
                    }
                )
            if len(keys) < CLUSTER_MIN_FEATURE_KEYS:
                advisories.append(
                    {
                        "kind": "特征键不足",
                        "detail": f"支撑这个分量的 feature key 只有 {len(keys)} 个，"
                        f"不足 {CLUSTER_MIN_FEATURE_KEYS} 个。",
                    }
                )
            is_area = (
                len(members) >= CLUSTER_MIN_MEMBERS
                and len(material_ids) >= CLUSTER_MIN_INDEPENDENT_MATERIALS
                and len(keys) >= CLUSTER_MIN_FEATURE_KEYS
            )
            if is_area and len(families) < CLUSTER_MIN_INDEPENDENT_SOURCES:
                status = STATUS_AREA_SINGLE_BOOK
            elif is_area:
                status = STATUS_AREA
            else:
                status = STATUS_POINT
            geometry = None
            radius_km = None
            radius_by_member = None
            basis = "成员城址点缓冲并集，非语言边界"
            if status in (STATUS_AREA, STATUS_AREA_SINGLE_BOOK):
                member_points = [
                    {
                        "unitId": unit_id,
                        "lat": nodes[unit_id]["representativePoint"]["lat"],
                        "lon": nodes[unit_id]["representativePoint"]["lon"],
                    }
                    for unit_id in members
                ]
                member_set = set(members)
                other_points = [
                    point for point in city_points if point["unitId"] not in member_set
                ]
                result = build_area_geometry(member_points, other_points)
                advisories.extend(result["advisories"])
                radius_by_member = result["radiusKmByMember"]
                radius_km = min(radius_by_member.values()) if radius_by_member else None
                if result["ok"]:
                    geometry = result["geometry"]
                else:
                    status = STATUS_POINT
                    advisories.append(
                        {
                            "kind": "不画多边形",
                            "detail": "成员点缓冲放不下既含全部成员点又不含非成员城邑点的多边形，"
                            "按规则降级为标点并标为不确定边缘。",
                        }
                    )
            if status == STATUS_POINT:
                point_index += 1
                cluster_id = f"{period_id}-point-{point_index:02d}"
            elif status == STATUS_AREA_SINGLE_BOOK:
                area_index += 1
                cluster_id = f"{period_id}-area1book-{area_index:02d}"
            else:
                area_index += 1
                cluster_id = f"{period_id}-area-{area_index:02d}"
            clusters.append(
                {
                    "id": cluster_id,
                    "memberUnitIds": members,
                    "featureKeys": [key_dict(key) for key in keys],
                    "independentMaterialIds": material_ids,
                    "independentSourceFamilies": families,
                    "status": status,
                    "geometry": geometry,
                    "basis": basis,
                    "radiusKm": radius_km,
                    "radiusKmByMember": radius_by_member,
                    "advisories": advisories,
                }
            )
            continue

        # 没有边的节点：标点（有可比较的 key）或留白（有证据但没有可比较的 key）
        for unit_id in members:
            keys = sorted(node_keys.get(unit_id, {}))
            if keys:
                point_index += 1
                supporting = [
                    observation
                    for key in keys
                    for observation in node_keys[unit_id][key]
                ]
                clusters.append(
                    {
                        "id": f"{period_id}-point-{point_index:02d}",
                        "memberUnitIds": [unit_id],
                        "featureKeys": [key_dict(key) for key in keys],
                        "independentMaterialIds": sorted(
                            {item.get("materialId") for item in supporting}
                        ),
                        "independentSourceFamilies": source_families(supporting),
                        "status": STATUS_POINT,
                        "geometry": None,
                        "basis": "单个城邑的可比较特征分布（单词或单材料分布），只标点，不画多边形",
                        "radiusKm": None,
                        "radiusKmByMember": None,
                        "advisories": [
                            {
                                "kind": "无一致边",
                                "detail": "本期没有任何一条「一致」边连到这个城邑，"
                                "按方法只画点，不归纳成区。",
                            }
                        ],
                    }
                )
            else:
                blank_index += 1
                clusters.append(
                    {
                        "id": f"{period_id}-blank-{blank_index:02d}",
                        "memberUnitIds": [unit_id],
                        "featureKeys": [],
                        "independentMaterialIds": [],
                        "independentSourceFamilies": [],
                        "status": STATUS_BLANK,
                        "geometry": None,
                        "basis": "本期该城邑没有可比较的语言特征，留白",
                        "radiusKm": None,
                        "radiusKmByMember": None,
                        "advisories": [
                            {
                                "kind": "留白原因",
                                "detail": "本期该城邑的观察全部不进相似度矩阵"
                                "（无引文／非证据、作者评音或风俗记述、语体不进矩阵、"
                                "sense 或 value 为空、该键冲突），因此没有可比较的特征键。",
                            }
                        ],
                    }
                )

    if not clusters:
        clusters.append(
            {
                "id": f"{period_id}-blank-01",
                "memberUnitIds": [],
                "featureKeys": [],
                "independentMaterialIds": [],
                "independentSourceFamilies": [],
                "status": STATUS_BLANK,
                "geometry": None,
                "basis": "本期没有任何带可标点城址观察的城邑行，全期留白",
                "radiusKm": None,
                "radiusKmByMember": None,
                "advisories": [
                    {
                        "kind": "留白原因",
                        "detail": "本期没有任何城邑行带观察，语言证据全部挂在宽泛地名／政区代理／"
                        "接触带／迁徙群体上，按规则不上图。",
                    }
                ],
            }
        )
    clusters.sort(key=lambda item: (item["status"] != STATUS_AREA, item["status"] != STATUS_AREA_SINGLE_BOOK, item["status"] != STATUS_POINT, item["id"]))
    return clusters


# ---------------------------------------------------------------------------
# 敏感性
# ---------------------------------------------------------------------------


def sensitivity_run(
    period_id: str,
    pairs: list[dict],
    active: list[str],
    node_keys: dict[str, dict[tuple[str, str, str], list[dict]]],
    nodes: dict[str, dict],
    city_points: list[dict],
    units: dict[str, dict],
    variant: dict,
) -> dict:
    edges = []
    for pair in pairs:
        n = pair["n"]
        same = pair["same"]
        if n < variant["minSharedKeys"]:
            continue
        if same < variant["mergeSim"] * n - 1e-9:
            continue
        if pair["distanceKm"] > variant["maxEdgeDistanceKm"]:
            continue
        keys = [tuple(key.values()) for key in pair["commonKeys"]]
        edges.append((pair["i"], pair["j"], keys))
    clusters = cluster_from_edges(
        period_id, edges, active, node_keys, nodes, city_points, units
    )
    counts = {
        "edges": len(edges),
        "areas": sum(1 for item in clusters if item["status"] == STATUS_AREA),
        "areasSingleBook": sum(1 for item in clusters if item["status"] == STATUS_AREA_SINGLE_BOOK),
        "points": sum(1 for item in clusters if item["status"] == STATUS_POINT),
        "blanks": sum(1 for item in clusters if item["status"] == STATUS_BLANK),
    }
    return counts


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------


def build() -> dict:
    source = json.loads(SOURCE.read_text(encoding="utf-8"))
    units = {unit["id"]: unit for unit in source["units"]}
    observations = source["observations"]
    materials = {item["id"]: item for item in source["materials"]}
    passages = {item["id"]: item for item in source["passages"]}
    periods = source["periods"]

    nodes, rejected_cities = select_nodes(source["units"])
    city_points = collect_city_points(source["units"])

    by_period: dict[str, list[dict]] = defaultdict(list)
    for observation in observations:
        by_period[observation.get("periodId")].append(observation)

    period_models = []
    sensitivity: dict[str, dict] = {variant["id"]: {} for variant in SENSITIVITY_VARIANTS}
    for period in periods:
        period_id = period["id"]
        model = build_period(
            period,
            by_period.get(period_id, []),
            units,
            nodes,
            city_points,
            materials,
            passages,
        )
        node_keys = model.pop("_nodeKeys")
        active = model.pop("_active")
        pairs = model.pop("_pairs")
        period_models.append(model)
        for variant in SENSITIVITY_VARIANTS:
            sensitivity[variant["id"]][period_id] = sensitivity_run(
                period_id, pairs, active, node_keys, nodes, city_points, units, variant
            )

    per_period_stats = {}
    totals = defaultdict(int)
    for model in period_models:
        period_id = model["periodId"]
        counts = {
            "nodes": len(model["nodes"]),
            "pairs": len(model["pairs"]),
            "edges": sum(1 for pair in model["pairs"] if pair["edge"]),
            "areas": sum(1 for item in model["clusters"] if item["status"] == STATUS_AREA),
            "areasSingleBook": sum(
                1 for item in model["clusters"] if item["status"] == STATUS_AREA_SINGLE_BOOK
            ),
            "points": sum(1 for item in model["clusters"] if item["status"] == STATUS_POINT),
            "blanks": sum(1 for item in model["clusters"] if item["status"] == STATUS_BLANK),
            "commentaries": len(model["commentaries"]),
            "unplaced": len(model["unplaced"]),
            "conflicts": len(model["conflicts"]),
            "uncomparable": len(model["uncomparable"]),
        }
        per_period_stats[period_id] = counts
        for key, value in counts.items():
            totals[key] += value

    stats = {
        "perPeriod": per_period_stats,
        "totals": dict(totals),
        "nodeUnits": len(nodes),
        "cityUnits": sum(1 for unit in source["units"] if unit.get("level") == NODE_LEVEL),
        "nonNodeCityUnits": rejected_cities,
        "cityPoints": len(city_points),
        "sensitivity": {
            "note": "敏感性只说明结论怎么变；主结果只用 params 里的固定口径。",
            "variants": [
                {
                    "id": variant["id"],
                    "mergeSim": variant["mergeSim"],
                    "minSharedKeys": variant["minSharedKeys"],
                    "maxEdgeDistanceKm": variant["maxEdgeDistanceKm"],
                    "perPeriod": sensitivity[variant["id"]],
                    "totals": {
                        key: sum(
                            sensitivity[variant["id"]][period["id"]][key] for period in periods
                        )
                        for key in ("edges", "areas", "areasSingleBook", "points", "blanks")
                    },
                }
                for variant in SENSITIVITY_VARIANTS
            ],
        },
    }

    params = {
        "matrixFeatureTypes": MATRIX_FEATURE_TYPES,
        "matrixRegisters": MATRIX_REGISTERS,
        "excludedRegisters": EXCLUDED_REGISTERS,
        "commentaryFeatureTypes": COMMENTARY_FEATURE_TYPES,
        "commentaryRegister": COMMENTARY_REGISTER,
        "nodeLevel": NODE_LEVEL,
        "minSharedKeys": MIN_SHARED_KEYS,
        "maxEdgeDistanceKm": MAX_EDGE_DISTANCE_KM,
        "bufferMaxKm": BUFFER_MAX_KM,
        "minBufferKm": MIN_BUFFER_KM,
        "bufferSteps": BUFFER_STEPS,
        "coordinateDecimals": COORDINATE_DECIMALS,
        "clusterMinMembers": CLUSTER_MIN_MEMBERS,
        "clusterMinIndependentMaterials": CLUSTER_MIN_INDEPENDENT_MATERIALS,
        "clusterMinFeatureKeys": CLUSTER_MIN_FEATURE_KEYS,
        "clusterMinIndependentSources": CLUSTER_MIN_INDEPENDENT_SOURCES,
        "seaClip": False,
        "seaClipNote": "本阶段不读现代省／县 GeoJSON：固定口径下没有产出任何多边形，"
        "海陆裁剪用不上；若将来启用，只允许取其几何做海陆裁剪，不得用其任何属性当方言信息。",
        "verdicts": {
            "一致": "sim == 1 且 n >= 2",
            "部分一致（过渡／不确定边缘）": "0 < sim < 1 且 n >= 2",
            "明确不同": "sim == 0 且 n >= 2",
            "无法判断": "n < 2",
        },
        "rules": {
            "node": "只有 level == 城邑 且 positions 非空的行作节点；多个城址点取 uncertain=false 的第一个作代表点；"
            "全部 uncertain 的行不作节点并记原因。candidatePositions 无坐标，不上图、不参与聚类。",
            "key": "key = (featureType, sense, register)，逐字比较，不合并近义 sense；读书音与口语是不同的键。",
            "value": "同一 key 下 value 相同、或 value 互为对方的 variants、或 ipa 都非空且相同，视为同值；"
            "同一地点同一 key 的同值观察合并计权，只算一次。",
            "conflict": "同一地点同一 key 出现两个不同值 → 该地该键记为冲突，不参与比较。",
            "similarity": "只算共同观测：n = 共同 key 数，same = 同值数，sim = same / n；缺失既不算同也不算异。",
            "verdict": "sim == 1 且 n >= 2 → 一致；0 < sim < 1 且 n >= 2 → 部分一致；sim == 0 且 n >= 2 → 明确不同；"
            "n < 2 → 无法判断，不建边。",
            "adjacency": f"两点大圆距离 <= {MAX_EDGE_DISTANCE_KM} km 才允许建边。",
            "cluster": f"对「一致」边取连通分量；成为「区」须成员 >= {CLUSTER_MIN_MEMBERS}、"
            f"独立材料（按 materialId 去重）>= {CLUSTER_MIN_INDEPENDENT_MATERIALS}、"
            f"feature key >= {CLUSTER_MIN_FEATURE_KEYS}；不满足降级为标点，不画多边形。",
            "independentSource": "独立材料按 materialId 去重；再把共用来源链或同一被引书的材料并成一个来源族，"
            "转载不重复计数；来源族不足 2 个时标为「区（单书支撑）」。",
            "boundary": f"每个成员点缓冲 r = min({BUFFER_MAX_KM} km, 到最近非成员城邑点距离的一半)，"
            "并集后 dissolve；多边形不得包含任何非成员城邑点。",
            "commentary": "作者评音／风俗记述单列 commentaries；语体为「评音」的观察也一并单列"
            "（证据表把《切韵序》吴楚评音这类材料标成 featureType=语音对应 + register=评音，"
            "只按 featureType 取会漏掉它们，而方法第三节要求展示这类评音所指的大致地域）。"
            "两者都不进相似度矩阵、不生成多边形。",
            "unplaced": "宽泛地名／政区代理／接触带／迁徙群体单列 unplaced，写明不上图的原因；"
            "不得当边界，政区代理行上的词例不得算作某地方言证据。",
            "noCrossPeriod": "本阶段不做任何跨期推断，输出里没有推断字段。",
            "time": "periodId 与 recordPeriodId 不一致的观察按 periodId 参与，并标 periodConflict=true、保留原 uncertainty。",
            "nodesScope": "每期 nodes 只列本期有观察的城邑行（含没有语言证据、只有无引文记录的行）。",
            "unplacedScope": "unplaced 只列本期带语言证据（evidenceRole == 证据 且 featureType 非空）的非节点行，"
            "以及全部城址点 uncertain 而不能作节点的城邑行（后者即使没有语言证据也列出，"
            "以便把不能作节点的原因记下来）。",
        },
    }

    return {
        "version": 1,
        "generatedBy": "analysis/build_dialect_areas.py",
        "purpose": "第二步：同期候选方言区。只做同期比较，不做跨期推断；"
        "区由同期多项共同特征归纳，证据不足处只标点或留白。",
        "inputs": ["data/feature-evidence.json"],
        "params": params,
        "periods": period_models,
        "stats": stats,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args()
    model = build()
    content = json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("同期候选方言区需要重建，执行 python analysis/build_dialect_areas.py")
        say("data/dialect-areas.json 与重建结果一致")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    stats = model["stats"]
    say(f"已写出 {TARGET.relative_to(ROOT)}")
    say(f"  节点 {stats['nodeUnits']} 个城邑行（城邑行 {stats['cityUnits']} 个，"
        f"不能作节点 {len(stats['nonNodeCityUnits'])} 个）")
    for period in model["periods"]:
        counts = stats["perPeriod"][period["periodId"]]
        say(
            f"  {period['periodId']}: 节点 {counts['nodes']}／比较对 {counts['pairs']}／边 {counts['edges']}／"
            f"区 {counts['areas']}／单书 {counts['areasSingleBook']}／标点 {counts['points']}／"
            f"留白 {counts['blanks']}"
        )


if __name__ == "__main__":
    main()
