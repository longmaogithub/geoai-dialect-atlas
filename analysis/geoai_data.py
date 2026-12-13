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
# 受控概念表与概念别名
# --------------------------------------------------------------------------- #
# 跨点比较（词汇距离、PCoA、反距离加权插值、空间约束聚类、距离衰减与 Mantel）
# 只允许使用「受控概念表」里的概念，也就是两部原词表（北大《汉语方言词汇》1964、
# 刘俐李等《现代汉语方言核心词·特征词集》2007）的概念名并集；个数由
# ``load_controlled_concepts()`` 从数据算出，不在这里写死。
#
# 原因：data/survey-corpus-ext.json 的 concept 字段没有归一。
#   - yongziguifan2017 的「概念」是词典释义（「將器具舉起蓋打」这类）；
#   - mcpdict 的「概念」是字表栏目名与备注（「動詞」「名詞」「文」「白」「姓」）；
#   - hou2004 的概念里有相当一部分直接用英文释义（"left hand"）。
# 把它们当作可比概念并入，会把「两个点没有共同概念」算成「词形不同」。
#
# 覆盖度门槛：受控概念记录数与受控概念个数都 ≥ 20 的调查点才作跨点比较的源点。
# 达到门槛的扩充调查点目前全部来自 hou2004（侯精一《现代汉语方言音库》代表点）；
# 具体点数随语料变化，由 ``load_lexicon()`` 统计后写进 ``stats``，不在这里写死。
MIN_CONTROLLED_RECORDS = 20
MIN_CONTROLLED_CONCEPTS = 20

# 显式概念别名表：把扩充语料里的同义概念名映射到受控表里的概念名。
# 派生方式：hou2004 每条记录的 gloss 与两部原词表 concepts[].english 逐字相同
# （大小写、空格归一后），目标概念在受控表内，且候选唯一；再逐条核对词形是否
# 确实同义。共 24 条：20 条按上述英文 gloss 匹配派生，4 条是中文概念名不同但指
# 同一个概念（其中「窗户」→「窗子」同时被 yongziguifan2017 使用）。其余来源没有
# 可用的英文释义，不做归一。
CONCEPT_ALIASES = {
    # 英文释义 → 受控表里的中文概念名
    "boy": "男孩儿",
    "breakfast": "早饭",
    "catch a cold": "著凉",
    "cheap": "便宜",
    "chopsticks": "筷子",
    "clean": "干净",
    "daughter": "女儿",
    "fat": "胖",
    "fingernail": "指甲",
    "from": "从",
    "girl": "女孩儿",
    "lunch": "午饭",
    "old man": "老头儿",
    "salty": "咸",
    "son": "儿子",
    "spoon": "调羹",
    "stinky": "臭",
    "well smelling": "香",
    "what kind of": "哪个",
    # 人工补一条：hou2004 的 109_you 词形是「你们／尔们／你丁人」，是复数，
    # 对应北大词表的「你们」。
    "you": "你们",
    # 中文概念名不同、但指的是同一个概念
    "彩虹": "虹",
    "窗户": "窗子",
    "额头": "前额",
    "红薯": "甘薯",
}

# 逐字匹配成立但语义不符、明确排除的两条（不写进别名表）：
#   you → 你：hou2004 的 109_you 是复数「你们」，刘俐李词表「你」的 english
#     恰好写作 you，逐字匹配会误配到单数；正确映射见上表的 "you": "你们"。
#   白菜 → 卷心菜：hou2004 的 gloss 是 CABBAGE，但「白菜」与「卷心菜」是两种菜。
CONCEPT_ALIAS_EXCLUDED = {
    "you": "你",
    "白菜": "卷心菜",
}

# 同一地点的多次调查合并成一个调查点：扩充语料里与原词表调查点**同名**的点
# 并入原词表调查点，词形按概念取并集。命中名单由名称匹配从数据算出，写进
# ``stats["ext_places_merged"]``，不在这里写死。
# 不合并会在同一坐标上留下两个「独立」样本：Mantel 出现距离为 0 的配对，
# k 近邻权重把重复点互相连成邻居，Moran's I 被人为抬高。
MERGE_EXT_PLACES_BY_NAME = True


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
    forms: dict[tuple[str, str], set]  # (placeId, concept) -> {formKey}，原始概念名
    sources: dict[str, str]            # sourceId -> 记录条数
    concept_counts: Counter
    ext_used: bool = False
    ext_places: int = 0
    ext_records: int = 0
    # 下面四项是跨点比较用的「受控视图」
    controlled_concepts: set[str] = field(default_factory=set)
    controlled_forms: dict = field(default_factory=dict)   # 全部调查点 × 受控概念
    comparative_places: list[str] = field(default_factory=list)
    comparative_forms: dict = field(default_factory=dict)  # 仅覆盖度达标的调查点
    place_sources: dict = field(default_factory=dict)      # placeId -> {sourceId}
    stats: dict = field(default_factory=dict)


def _normalise_form(value: str) -> str:
    value = "".join((value or "").split())
    return FORM_ALIASES.get(value, value)


def load_base_concept_sets() -> tuple[set[str], set[str]]:
    """两部原词表各自的概念名集合（北大 1964、刘俐李等 2007）。"""
    lexicon = json.loads((DATA / "lexicon-records.json").read_text("utf8"))
    supplement = json.loads((DATA / "survey-supplement.json").read_text("utf8"))
    beida = {r["concept"] for r in lexicon["records"] if r.get("type") == "survey"}
    liu = {r["concept"] for r in supplement["records"]}
    return beida, liu


def load_controlled_concepts() -> set[str]:
    """受控概念表：两部原词表概念名的并集。"""
    beida, liu = load_base_concept_sets()
    return beida | liu


def load_lexicon() -> Lexicon:
    """合并北大《汉语方言词汇》、刘俐李等《核心词·特征词集》与近现代补充语料。

    概念用中文检索名统一，这样两部词表里同名的概念可以互相补齐。
    ``data/survey-corpus-ext.json`` 存在时按同一 schema 合并，不存在就跳过。

    合并后同时给出两个视图：

    - ``forms``：原始记录，概念名不做归一，只用于描述性统计。
    - ``controlled_forms`` / ``comparative_forms``：概念名先过别名表再限制在
      受控概念表内；后者进一步只保留覆盖度达标的调查点。跨点比较只用后者。
    """
    places: dict[str, dict] = {}
    forms: dict[tuple[str, str], set] = defaultdict(set)
    analysis_forms: dict[tuple[str, str], set] = defaultdict(set)
    sources: Counter = Counter()
    controlled_records: Counter = Counter()
    place_sources: dict[str, set] = defaultdict(set)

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
        form = _normalise_form(rec["formKey"] or rec["form"])
        forms[key].add(form)
        analysis_forms[key].add(form)
        sources[rec["source"]] += 1
        controlled_records[rec["place"]] += 1
        place_sources[rec["place"]].add(rec["source"])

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
        form = _normalise_form(rec["formKey"] or rec["form"])
        forms[key].add(form)
        analysis_forms[key].add(form)
        sources[rec["source"]] += 1
        controlled_records[rec["place"]] += 1
        place_sources[rec["place"]].add(rec["source"])

    base_place_count = len(places)
    base_ids = set(places)
    ext_stats = _merge_ext_corpus(
        places, forms, analysis_forms, sources, controlled_records, place_sources
    )

    concept_counts: Counter = Counter()
    for (_, concept), values in forms.items():
        if values:
            concept_counts[concept] += 1

    controlled = load_controlled_concepts()
    controlled_forms = {
        key: values for key, values in analysis_forms.items()
        if key[1] in controlled and values
    }
    concepts_by_place: dict[str, set] = defaultdict(set)
    for place, concept in controlled_forms:
        concepts_by_place[place].add(concept)

    def _passes(place: str) -> bool:
        return (
            controlled_records[place] >= MIN_CONTROLLED_RECORDS
            and len(concepts_by_place[place]) >= MIN_CONTROLLED_CONCEPTS
        )

    comparative_places = sorted(place for place in places if _passes(place))
    comparative_set = set(comparative_places)
    comparative_forms = {
        key: values for key, values in controlled_forms.items()
        if key[0] in comparative_set
    }

    base_sources = {"beida1964", "liu2007"}
    ext_targets = ext_stats.get("ext_target_ids", [])
    ext_place_targets = ext_stats.pop("ext_place_targets", {})
    ext_stats["ext_places_with_controlled"] = sum(
        1 for pid in ext_targets if controlled_records[pid] > 0
    )
    ext_stats["ext_places_passing_coverage"] = len(
        ext_stats.get("ext_places_passing_coverage_on_own", [])
    )
    ext_stats["ext_places_passing_coverage_merged"] = sum(
        1 for pid in ext_stats.get("ext_places_passing_coverage_on_own", [])
        if ext_place_targets.get(pid) in base_ids
    )
    ext_stats["ext_places_new_comparative"] = sum(
        1 for pid in ext_targets
        if _passes(pid) and pid not in base_ids
    )
    # 扩充语料里真正落在比较源点上的受控记录数：同名并点之后，这些记录才会
    # 进入词汇距离矩阵。没落在比较源点上的受控记录不参与任何跨点比较。
    ext_stats["ext_records_controlled_on_comparative_places"] = sum(
        count
        for pid, count in ext_stats.get("ext_controlled_records_by_target", {}).items()
        if pid in comparative_set
    )

    stats = {
        "base_places": base_place_count,
        "controlled_concepts": len(controlled),
        "concept_aliases": len(CONCEPT_ALIASES),
        "concept_alias_excluded": CONCEPT_ALIAS_EXCLUDED,
        "min_controlled_records": MIN_CONTROLLED_RECORDS,
        "min_controlled_concepts": MIN_CONTROLLED_CONCEPTS,
        "places_total": len(places),
        "places_comparative": len(comparative_places),
        "places_below_coverage": len(places) - len(comparative_places),
        "comparative_places_with_base_records": sum(
            1 for p in comparative_places if place_sources[p] & base_sources
        ),
        "comparative_places_ext_only": sum(
            1 for p in comparative_places if not (place_sources[p] & base_sources)
        ),
        "controlled_records_per_comparative_place": {
            p: int(controlled_records[p]) for p in comparative_places
        },
        "controlled_concepts_per_comparative_place": {
            p: len(concepts_by_place[p]) for p in comparative_places
        },
        **ext_stats,
    }

    return Lexicon(
        places=places, forms=dict(forms), sources=dict(sources),
        concept_counts=concept_counts, ext_used=ext_stats.get("used", False),
        ext_places=ext_stats.get("ext_places", 0),
        ext_records=ext_stats.get("ext_records", 0),
        controlled_concepts=controlled, controlled_forms=controlled_forms,
        comparative_places=comparative_places, comparative_forms=comparative_forms,
        place_sources={k: set(v) for k, v in place_sources.items()},
        stats=stats,
    )


def _merge_ext_corpus(places, forms, analysis_forms, sources, controlled_records,
                      place_sources) -> dict:
    """按工单 T2 的 schema 读取近现代补充语料；文件不存在就跳过。

    概念名先过 ``CONCEPT_ALIASES`` 再进 ``analysis_forms``；原始概念名保留在
    ``forms`` 里供描述性统计使用。与原词表调查点同名的点并入原词表调查点。
    """
    empty = {
        "used": False, "ext_places": 0, "ext_records": 0,
        "ext_places_with_records": 0, "ext_sources_declared": 0,
        "ext_sources_with_records": 0, "ext_records_by_source": {},
        "ext_concepts_by_source": {}, "ext_places_by_source": {},
        "ext_records_controlled_by_source": {},
        "ext_top_controlled_concepts_by_source": {},
        "ext_controlled_records_by_target": {},
        "ext_concepts_overlapping_base": {"raw": {}, "after_alias": {}},
        "ext_concepts_raw": 0, "ext_concepts_controlled": 0,
        "ext_records_controlled": 0, "ext_records_uncontrolled": 0,
        "ext_places_with_controlled_records": 0,
        "ext_target_ids": [], "ext_place_targets": {},
        "ext_places_passing_coverage_on_own": [], "ext_places_merged": [],
        "ext_median_concepts_per_place": None,
        "ext_min_concepts_per_place": None, "ext_max_concepts_per_place": None,
    }
    path = DATA / "survey-corpus-ext.json"
    if not path.exists():
        return empty
    try:
        payload = json.loads(path.read_text("utf8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return empty

    controlled = load_controlled_concepts()
    name_to_base = {
        entry["name"]: pid for pid, entry in places.items()
    } if MERGE_EXT_PLACES_BY_NAME else {}

    merged: list[dict] = []
    place_map: dict[str, str] = {}
    ext_place_ids: set[str] = set()
    for place in payload.get("places", []):
        if place.get("latitude") is None or place.get("longitude") is None:
            continue
        pid = place["id"]
        ext_place_ids.add(pid)
        target = name_to_base.get(place.get("name", ""))
        if target is not None:
            place_map[pid] = target
            entry = places[target]
            km = float(haversine_km(
                float(place["latitude"]), float(place["longitude"]),
                entry["latitude"], entry["longitude"],
            ))
            merged.append({
                "ext_id": pid, "name": place.get("name"), "place": target,
                "distance_km": round(km, 1),
                "precision": place.get("precision", ""),
            })
            for sid in place.get("sourceIds", []):
                if sid not in entry["sourceIds"]:
                    entry["sourceIds"].append(sid)
            continue
        place_map[pid] = pid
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

    records_by_source: Counter = Counter()
    concepts_by_source: dict[str, set] = defaultdict(set)
    places_by_source: dict[str, set] = defaultdict(set)
    controlled_by_source: Counter = Counter()
    controlled_concepts_by_source: dict[str, Counter] = defaultdict(Counter)
    controlled_by_target: Counter = Counter()
    raw_concepts: set[str] = set()
    controlled_concepts_seen: set[str] = set()
    per_place_concepts: dict[str, set] = defaultdict(set)
    raw_controlled_records: Counter = Counter()
    raw_controlled_concepts: dict[str, set] = defaultdict(set)
    record_places: set[str] = set()
    controlled_count = 0
    count = 0
    for rec in payload.get("records", []):
        raw_pid = rec.get("placeId")
        pid = place_map.get(raw_pid)
        word = (rec.get("word") or "").strip()
        if pid is None or not word:
            continue
        raw_concept = rec.get("concept", "")
        concept = CONCEPT_ALIASES.get(raw_concept, raw_concept)
        form = _normalise_form(word)
        forms[(pid, raw_concept)].add(form)
        analysis_forms[(pid, concept)].add(form)
        sources[rec.get("sourceId", "survey-corpus-ext")] += 1
        records_by_source[rec.get("sourceId", "survey-corpus-ext")] += 1
        concepts_by_source[rec.get("sourceId", "survey-corpus-ext")].add(raw_concept)
        places_by_source[rec.get("sourceId", "survey-corpus-ext")].add(raw_pid)
        raw_concepts.add(raw_concept)
        per_place_concepts[raw_pid].add(raw_concept)
        record_places.add(raw_pid)
        count += 1
        if concept in controlled:
            controlled_count += 1
            controlled_records[pid] += 1
            raw_controlled_records[raw_pid] += 1
            raw_controlled_concepts[raw_pid].add(concept)
            controlled_concepts_seen.add(concept)
            source_id = rec.get("sourceId", "survey-corpus-ext")
            controlled_by_source[source_id] += 1
            controlled_concepts_by_source[source_id][concept] += 1
            controlled_by_target[pid] += 1
            place_sources[pid].add(source_id)

    # 合并后按目标点统计覆盖度
    ext_targets = {place_map[p] for p in ext_place_ids}
    sizes = sorted(len(v) for v in per_place_concepts.values())
    beida_concepts, liu_concepts = load_base_concept_sets()
    aliased_raw = {CONCEPT_ALIASES.get(c, c) for c in raw_concepts}

    return {
        "used": True,
        "ext_places": len(ext_place_ids),
        "ext_records": count,
        "ext_places_with_records": len(record_places),
        "ext_sources_declared": len(payload.get("sources", {})),
        "ext_sources_with_records": len(records_by_source),
        "ext_records_by_source": dict(records_by_source),
        "ext_concepts_by_source": {
            k: len(v) for k, v in sorted(concepts_by_source.items())
        },
        "ext_places_by_source": {
            k: len(v) for k, v in sorted(places_by_source.items())
        },
        "ext_records_controlled_by_source": dict(sorted(controlled_by_source.items())),
        # 每个来源命中的受控概念里，记录数最多的 5 个：用来判断这些「受控记录」
        # 是不是真的词形记录。字音类来源（mcpdict）的 concept 字段是字表栏目名，
        # 栏目名与受控概念名重名时会被算进来，但记录的是单字读音而不是词形。
        "ext_top_controlled_concepts_by_source": {
            source: [
                {"concept": concept, "records": int(count)}
                for concept, count in counter.most_common(5)
            ]
            for source, counter in sorted(controlled_concepts_by_source.items())
        },
        "ext_controlled_records_by_target": dict(sorted(controlled_by_target.items())),
        "ext_places_with_controlled_records": len(raw_controlled_records),
        "ext_concepts_overlapping_base": {
            "raw": {
                "beida1964": len(raw_concepts & beida_concepts),
                "liu2007": len(raw_concepts & liu_concepts),
            },
            "after_alias": {
                "beida1964": len(aliased_raw & beida_concepts),
                "liu2007": len(aliased_raw & liu_concepts),
            },
        },
        "ext_concepts_raw": len(raw_concepts),
        "ext_concepts_controlled": len(controlled_concepts_seen),
        "ext_records_controlled": controlled_count,
        "ext_records_uncontrolled": count - controlled_count,
        "ext_target_ids": sorted(ext_targets),
        "ext_place_targets": dict(place_map),
        "ext_places_passing_coverage_on_own": sorted(
            pid for pid, n in raw_controlled_records.items()
            if n >= MIN_CONTROLLED_RECORDS
            and len(raw_controlled_concepts[pid]) >= MIN_CONTROLLED_CONCEPTS
        ),
        "ext_places_merged": merged,
        "ext_median_concepts_per_place": (
            int(sizes[len(sizes) // 2]) if sizes else None
        ),
        "ext_min_concepts_per_place": sizes[0] if sizes else None,
        "ext_max_concepts_per_place": sizes[-1] if sizes else None,
    }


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
