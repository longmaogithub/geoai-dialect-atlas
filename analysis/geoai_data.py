"""县级方言归属与空间权重的统一数据层。

输入全部是仓库内只读数据文件：

- ``data/dialect-atlas.js``：2012 年《中国语言地图集》县级归属。
- ``data/county-geometry.json``：县级边界（已按 0.008° 简化）。
- ``data/lexicon-records.json``、``data/survey-supplement.json``：两部词表的调查记录。
- ``data/survey-corpus-ext.json``：近现代补充语料，可能不存在。

口径说明（与 docs/adr/0003 一致）：

1. 地图集记录的是「某县存在某方言区/片」，不是面积比例。因此本模块用
   **存在性**（binary presence）构造县级方言组成向量，一个县有几种大区就各占
   1/n，不按记录条数加权。记录条数会把官话系统性放大，因为官话有 8 个方言区，
   同一个县常常登记多条官话记录。
2. 多方言县不强行指派「主导方言」。硬标签分析（聚类一致性、随机森林）只在
   单一方言县上训练与评估，多方言县作为过渡县单独统计。
3. 只使用县级（``geoLevel == "district"``）单位。地级汇总单位用的是市界几何，
   与所辖县重叠，混在一起会重复计数。
4. 没有边界几何的 25 个单位（台湾 22 个县市、香港、新疆新星市/白杨市）不参与
   空间分析，只在结果里保留计数。
"""

from __future__ import annotations

import json
import math
import re
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from scipy import sparse
from shapely.geometry import shape
from shapely.strtree import STRtree

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUTPUT = ROOT / "output"

# 边界几何按 0.008° 简化，相邻县之间会留下细小缝隙或重叠。
# 邻接判定用 0.01° 的「距离内」准则，比简化容差略大，实测在 0.005°–0.02° 之间
# 平均邻居数只变化 5.63→5.77，拓扑稳定。
ADJACENCY_TOLERANCE_DEG = 0.01

# 「落苏」在北大词表里写作「綠素」（简体化为「绿素」），与陆游《老学庵笔记》卷二
# 「今吳人正謂之落蘇」是同一个词形。词形表只做这一处人工归并。
FORM_ALIASES = {"绿素": "落苏"}


# --------------------------------------------------------------------------- #
# 基础地理工具
# --------------------------------------------------------------------------- #
def haversine_km(lat1, lon1, lat2, lon2):
    """大圆距离（km），支持 numpy 向量化。"""
    lat1, lon1, lat2, lon2 = (np.radians(a) for a in (lat1, lon1, lat2, lon2))
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    h = np.sin(dlat / 2) ** 2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon / 2) ** 2
    return 6371.0088 * 2 * np.arcsin(np.sqrt(np.clip(h, 0, 1)))


def deg2_to_km2(area_deg2: float, lat: float) -> float:
    """把经纬度平方度面积换算成 km²，球面近似，县级尺度误差可忽略。"""
    return area_deg2 * (111.32**2) * math.cos(math.radians(lat))


# --------------------------------------------------------------------------- #
# 县级表
# --------------------------------------------------------------------------- #
@dataclass
class Counties:
    ids: list[str]
    names: list[str]
    provinces: list[str]
    cities: list[str]
    polys: list
    lon: np.ndarray
    lat: np.ndarray
    area_km2: np.ndarray
    groups: list[str]
    group_names: dict[str, str]
    presence: np.ndarray          # [n, G] 0/1，某县是否存在该大区
    comp: np.ndarray              # [n, G] 存在性归一化后的组成向量
    record_comp: np.ndarray       # [n, G] 按记录条数归一化的组成向量（敏感性对照）
    n_groups: np.ndarray
    single: np.ndarray            # 单一方言县
    primary: np.ndarray           # 单一方言县的大区下标，多方言县为 -1
    adjacency: dict[int, set[int]]
    edges: list[tuple[int, int]]
    edge_length_km: dict[tuple[int, int], float]
    W: sparse.csr_matrix          # 行标准化邻接矩阵（不含自身）
    Wbin: sparse.csr_matrix       # 0/1 邻接矩阵
    patched: list[dict] = field(default_factory=list)
    dropped: dict[str, int] = field(default_factory=dict)

    @property
    def n(self) -> int:
        return len(self.ids)

    def group_index(self, group_id: str) -> int:
        return self.groups.index(group_id)

    def label_name(self, index: int) -> str:
        return self.group_names[self.groups[index]]


def _load_atlas() -> dict:
    text = (DATA / "dialect-atlas.js").read_text("utf8")
    return json.loads(text.split("=", 1)[1].strip().rstrip(";"))


def _load_geometry() -> list[dict]:
    return json.loads((DATA / "county-geometry.json").read_text("utf8"))["features"]


def load_legend() -> dict[str, str]:
    """地图集自带的 16 个方言大区配色，图表沿用同一套颜色。"""
    atlas = _load_atlas()
    return {item["id"]: item["color"] for item in atlas["meta"]["legend"]}


def load_counties() -> Counties:
    atlas = _load_atlas()
    units = {u["id"]: u for u in atlas["units"]}
    features = _load_geometry()

    ids, names, provinces, cities, polys = [], [], [], [], []
    for feat in features:
        unit = units.get(feat["properties"]["unitId"])
        if unit is None or unit.get("geoLevel") != "district":
            continue
        ids.append(unit["id"])
        names.append(unit["name"])
        provinces.append(unit["province"])
        cities.append(unit["city"])
        polys.append(shape(feat["geometry"]))

    n = len(ids)
    group_names: dict[str, str] = {}
    for unit in atlas["units"]:
        for rec in unit["records"]:
            group_names.setdefault(rec["group"], rec["groupName"])
    groups = sorted(group_names)

    presence = np.zeros((n, len(groups)), dtype=float)
    record_comp = np.zeros((n, len(groups)), dtype=float)
    for row, unit_id in enumerate(ids):
        counts = Counter(rec["group"] for rec in units[unit_id]["records"])
        for g, c in counts.items():
            presence[row, groups.index(g)] = 1.0
            record_comp[row, groups.index(g)] = float(c)
    record_comp /= np.maximum(record_comp.sum(axis=1, keepdims=True), 1)
    comp = presence / np.maximum(presence.sum(axis=1, keepdims=True), 1)

    centroids = [p.centroid for p in polys]
    lon = np.array([c.x for c in centroids])
    lat = np.array([c.y for c in centroids])
    area_km2 = np.array(
        [deg2_to_km2(p.area, c.y) for p, c in zip(polys, centroids)]
    )

    n_groups = presence.sum(axis=1)
    single = n_groups == 1
    primary = np.where(single, presence.argmax(axis=1), -1)

    adjacency, edges, edge_length, patched = _build_adjacency(polys, ids)

    rows, cols = [], []
    for i, nbrs in adjacency.items():
        for j in nbrs:
            rows.append(i)
            cols.append(j)
    Wbin = sparse.csr_matrix(
        (np.ones(len(rows)), (rows, cols)), shape=(n, n)
    )
    deg = np.asarray(Wbin.sum(axis=1)).ravel()
    W = sparse.diags(1.0 / np.maximum(deg, 1)) @ Wbin

    dropped = {
        "atlas_units": len(atlas["units"]),
        "geometry_features": len(features),
        "city_level_units_skipped": sum(
            1 for f in features
            if (units.get(f["properties"]["unitId"]) or {}).get("geoLevel") == "city"
        ),
        "units_without_geometry": sum(1 for u in atlas["units"] if not u.get("geometry")),
        "districts_used": n,
    }

    return Counties(
        ids=ids, names=names, provinces=provinces, cities=cities, polys=polys,
        lon=lon, lat=lat, area_km2=area_km2, groups=groups, group_names=group_names,
        presence=presence, comp=comp, record_comp=record_comp, n_groups=n_groups,
        single=single, primary=primary, adjacency=adjacency, edges=edges,
        edge_length_km=edge_length, W=W, Wbin=Wbin, patched=patched, dropped=dropped,
    )


def _build_adjacency(polys, ids):
    """Queen 邻接 + 共享边界长度。

    几何经过 0.008° 简化，``touches`` 会漏掉大量真实相邻关系，因此改用
    ``dwithin``。孤立单位（海岛县）用最近质心补一条边，保证后续矩阵运算不出现
    空行；补边情况写入返回值供报告使用。
    """
    n = len(polys)
    tree = STRtree(polys)
    left, right = tree.query(polys, predicate="dwithin", distance=ADJACENCY_TOLERANCE_DEG)
    adjacency: dict[int, set[int]] = {i: set() for i in range(n)}
    edges = []
    for i, j in zip(left, right):
        i, j = int(i), int(j)
        if i < j:
            adjacency[i].add(j)
            adjacency[j].add(i)
            edges.append((i, j))

    # 共享边界长度：县界 i 落在县 j 缓冲带内的长度与反向取平均。
    buffered = [p.buffer(ADJACENCY_TOLERANCE_DEG) for p in polys]
    boundary = [p.boundary for p in polys]
    edge_length: dict[tuple[int, int], float] = {}
    for i, j in edges:
        a = boundary[i].intersection(buffered[j]).length
        b = boundary[j].intersection(buffered[i]).length
        mid_lat = (polys[i].centroid.y + polys[j].centroid.y) / 2
        edge_length[(i, j)] = (a + b) / 2 * 111.32 * math.cos(math.radians(mid_lat))

    # 孤立单位补最近邻
    centroids = np.array([[p.centroid.y, p.centroid.x] for p in polys])
    patched = []
    for i in range(n):
        if adjacency[i]:
            continue
        d = haversine_km(centroids[i, 0], centroids[i, 1], centroids[:, 0], centroids[:, 1])
        d[i] = np.inf
        j = int(np.argmin(d))
        adjacency[i].add(j)
        adjacency[j].add(i)
        edges.append((min(i, j), max(i, j)))
        edge_length[(min(i, j), max(i, j))] = float(d[j])
        patched.append({"unit": ids[i], "nearest": ids[j], "km": round(float(d[j]), 1)})

    # 仍然不连通的岛屿群（舟山、海口、三亚）用最近质心接到大陆，保证约束聚类
    # 的连通性图只有一个连通分量。
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    while True:
        rows = [e[0] for e in edges]
        cols = [e[1] for e in edges]
        graph = coo_matrix((np.ones(len(rows)), (rows, cols)), shape=(n, n))
        count, labels = connected_components(graph, directed=False)
        if count == 1:
            break
        main = int(np.bincount(labels).argmax())
        island = int(np.argmin(np.bincount(labels)))
        src = np.nonzero(labels == island)[0]
        dst = np.nonzero(labels == main)[0]
        d = haversine_km(
            centroids[src, 0][:, None], centroids[src, 1][:, None],
            centroids[dst, 0][None, :], centroids[dst, 1][None, :],
        )
        a, b = np.unravel_index(int(np.argmin(d)), d.shape)
        i, j = int(src[a]), int(dst[b])
        adjacency[i].add(j)
        adjacency[j].add(i)
        edges.append((min(i, j), max(i, j)))
        edge_length[(min(i, j), max(i, j))] = float(d[a, b])
        patched.append({
            "unit": ids[i], "nearest": ids[j], "km": round(float(d[a, b]), 1),
            "reason": "island-component",
        })

    return adjacency, edges, edge_length, patched


# --------------------------------------------------------------------------- #
# 词汇数据
# --------------------------------------------------------------------------- #
@dataclass
class Lexicon:
    places: dict[str, dict]            # placeId -> {name, lat, lon, group, ...}
    forms: dict[tuple[str, str], set]  # (placeId, concept) -> {formKey}
    sources: dict[str, str]            # sourceId -> 记录条数
    concept_counts: Counter
    ext_used: bool = False
    ext_places: int = 0
    ext_records: int = 0


def _normalise_form(value: str) -> str:
    value = "".join((value or "").split())
    return FORM_ALIASES.get(value, value)


def load_lexicon() -> Lexicon:
    """合并北大《汉语方言词汇》与刘俐李等《核心词·特征词集》。

    概念用中文检索名统一，这样两部词表里同名的概念可以互相补齐。
    ``data/survey-corpus-ext.json`` 存在时按同一 schema 合并，不存在就跳过。
    """
    places: dict[str, dict] = {}
    forms: dict[tuple[str, str], set] = defaultdict(set)
    sources: Counter = Counter()
    concept_counts: Counter = Counter()

    lexicon = json.loads((DATA / "lexicon-records.json").read_text("utf8"))
    for place in lexicon["places"]:
        if place.get("kind") != "survey":
            continue
        places[place["id"]] = {
            "id": place["id"], "name": place["name"], "group": place.get("group"),
            "latitude": place["latitude"], "longitude": place["longitude"],
            "precision": "市县级概位", "sourceIds": ["beida1964"],
        }
    for rec in lexicon["records"]:
        if rec.get("type") != "survey" or not rec.get("form"):
            continue
        key = (rec["place"], rec["concept"])
        forms[key].add(_normalise_form(rec["formKey"] or rec["form"]))
        sources[rec["source"]] += 1

    supplement = json.loads((DATA / "survey-supplement.json").read_text("utf8"))
    for place in supplement["places"]:
        entry = places.setdefault(place["id"], {
            "id": place["id"], "name": place["name"], "group": place.get("group"),
            "latitude": place["latitude"], "longitude": place["longitude"],
            "precision": place.get("precision", "市县级概位"), "sourceIds": [],
        })
        entry.setdefault("region", place.get("region"))
        for sid in place.get("sourceIds", []):
            if sid not in entry["sourceIds"]:
                entry["sourceIds"].append(sid)
    for rec in supplement["records"]:
        if not rec.get("written") or not rec.get("form"):
            continue
        key = (rec["place"], rec["concept"])
        forms[key].add(_normalise_form(rec["formKey"] or rec["form"]))
        sources[rec["source"]] += 1

    ext_used, ext_places, ext_records = _merge_ext_corpus(places, forms, sources)

    for (_, concept), values in forms.items():
        if values:
            concept_counts[concept] += 1

    return Lexicon(
        places=places, forms=dict(forms), sources=dict(sources),
        concept_counts=concept_counts, ext_used=ext_used,
        ext_places=ext_places, ext_records=ext_records,
    )


def _merge_ext_corpus(places, forms, sources) -> tuple[bool, int, int]:
    """按工单 T2 的 schema 读取近现代补充语料；文件不存在就跳过。"""
    path = DATA / "survey-corpus-ext.json"
    if not path.exists():
        return False, 0, 0
    try:
        payload = json.loads(path.read_text("utf8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return False, 0, 0

    place_ids = set()
    for place in payload.get("places", []):
        if place.get("latitude") is None or place.get("longitude") is None:
            continue
        pid = place["id"]
        place_ids.add(pid)
        entry = places.setdefault(pid, {
            "id": pid, "name": place.get("name", pid), "group": place.get("group"),
            "latitude": float(place["latitude"]), "longitude": float(place["longitude"]),
            "precision": place.get("precision", ""), "sourceIds": [],
        })
        entry["precision"] = place.get("precision", entry.get("precision", ""))
        entry.setdefault("region", place.get("region"))
        for sid in place.get("sourceIds", []):
            if sid not in entry["sourceIds"]:
                entry["sourceIds"].append(sid)

    count = 0
    for rec in payload.get("records", []):
        pid = rec.get("placeId")
        word = (rec.get("word") or "").strip()
        if pid not in place_ids or not word:
            continue
        forms[(pid, rec.get("concept", ""))].add(_normalise_form(word))
        sources[rec.get("sourceId", "survey-corpus-ext")] += 1
        count += 1
    return True, len(place_ids), count


# --------------------------------------------------------------------------- #
# 历史四期
# --------------------------------------------------------------------------- #
_JS_STRING = re.compile(r'"(?:[^"\\]|\\.)*"|\'(?:[^\'\\]|\\.)*\'')
_PLACEHOLDER = "\x00{}\x00"


def _protect_strings(body: str) -> tuple[str, list[str]]:
    """把字符串字面量换成占位符，避免后面的注释/逗号/键名处理破坏它们。

    ``data/atlas-data.js`` 的 sources 里有 https:// 链接，先剥注释会把 URL 截断。
    """
    store: list[str] = []

    def repl(match: re.Match) -> str:
        store.append(match.group(0))
        return _PLACEHOLDER.format(len(store) - 1)

    return _JS_STRING.sub(repl, body), store


def _restore_strings(body: str, store: list[str]) -> str:
    def repl(match: re.Match) -> str:
        raw = store[int(match.group(1))]
        if raw.startswith("'"):
            inner = raw[1:-1]
            inner = inner.replace('\\"', '"').replace("\\'", "'")
            inner = inner.replace('"', '\\"')
            return '"' + inner + '"'
        return raw

    return re.sub(r"\x00(\d+)\x00", repl, body)


def load_historical() -> dict:
    """读取 ``data/atlas-data.js`` 的历史要素（区域、城址、接触带、迁徙）。

    文件是 JS 对象字面量（键名无引号、有注释、有尾逗号），不是严格 JSON，
    这里按「保护字符串 → 剥注释 → 去尾逗号 → 给键名加引号」的顺序转成 JSON。
    """
    text = (DATA / "atlas-data.js").read_text("utf8")
    body = text.split("window.ATLAS_DATA", 1)[1].split("=", 1)[1].strip().rstrip(";").rstrip()
    body, store = _protect_strings(body)
    body = re.sub(r"/\*.*?\*/", "", body, flags=re.S)
    body = re.sub(r"//[^\n]*", "", body)
    body = re.sub(r",(\s*[}\]])", r"\1", body)                       # 尾逗号
    body = re.sub(r"([{,]\s*)([A-Za-z_$][\w$]*)\s*:", r'\1"\2":', body)  # 无引号键名
    body = _restore_strings(body, store)
    return json.loads(body)


def historical_migrations(payload: dict) -> list[dict]:
    out = []
    for era in payload.get("eras", []):
        for rec in era.get("records", []):
            if rec.get("kind") != "migration" or not rec.get("coordinates"):
                continue
            coords = rec["coordinates"]
            if len(coords) < 2:
                continue
            out.append({
                "id": rec["id"], "era": era["name"], "name": rec.get("name", ""),
                "direction": rec.get("direction", ""),
                "precision": rec.get("precision", ""),
                "origin": coords[0], "destination": coords[-1],
                "sources": rec.get("sources", []),
            })
    return out
