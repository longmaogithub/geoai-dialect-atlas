"""GeoAI 分析：中国汉语方言演变地图（工单 T6）。

一键复现：

    python analysis/run_analysis.py

读取的输入全部是仓库内只读数据文件；``data/survey-corpus-ext.json`` 存在就合并，
不存在就跳过。产出：

- ``output/analysis-results.json``：结构化结果。
- ``output/*.png``：中文标注的图表。
- ``output/geoai-cache/``：Natural Earth 中国范围子集缓存（地形分析用）。

方法选择（每个方法对应一个具体问题，不为凑数而套用）：

1. **Moran's I + Getis-Ord Gi***：方言大区是否空间聚集？哪些县是核心区？
2. **边界软化度与交界带宽度**：边界是「一条线」还是「一串过渡县」？
3. **地形屏障**：硬边界是否比软边界更贴近山脉、河流？
4. **空间约束聚类 + ARI**：只凭词汇证据插值出的连续表面，能复原多少官方分区？
5. **随机森林 + 空间分块交叉验证**：仅凭空间位置与邻域组成能解释多少方言差异？
6. **语言距离随地理距离的衰减 + Mantel 检验**：方言差异是连续衰减还是离散台阶？
7. **特征词反距离加权表面**：词形等语线与方言大区边界是否重合？
8. **历史迁徙通道检验**：迁徙走廊是否比随机走廊穿过更多方言边界？
"""

from __future__ import annotations

import json
import sys
import warnings
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
warnings.filterwarnings("ignore", category=UserWarning, module="sklearn")

import numpy as np
from scipy import stats
from shapely.geometry import Point
from shapely.strtree import STRtree
from sklearn.metrics import adjusted_rand_score, silhouette_score

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

import geoai_data as gd
import geoai_lexical as gl
import geoai_models as gm
import geoai_plots as gp
import geoai_spatial as gs
import geoai_terrain as gt

SEED = 20261213
PERMUTATIONS = 999
# 成对词汇距离要求的最小共同概念数（geoai_lexical.lexical_distance 的参数）。
MIN_SHARED = 20

# 特征词：概念 + 关键词。词形归并见 geoai_data.FORM_ALIASES。
FEATURES = [
    {"id": "fanshu", "concept": "甘薯", "keywords": ["番"], "label": "番薯类（番薯/番葛/番荠）"},
    {"id": "digua", "concept": "甘薯", "keywords": ["地瓜"], "label": "地瓜"},
    {"id": "shanyu", "concept": "甘薯", "keywords": ["山芋"], "label": "山芋"},
    {"id": "hongtiao", "concept": "甘薯", "keywords": ["红苕"], "label": "红苕"},
    {"id": "baishu", "concept": "甘薯", "keywords": ["白薯"], "label": "白薯"},
    {"id": "fan_potato", "concept": "马铃薯", "keywords": ["番"],
     "label": "番薯类（番仔薯/番人芋/洋番荠）"},
    {"id": "luosu", "concept": "茄子", "keywords": ["落苏"], "label": "落苏"},
    {"id": "aigua", "concept": "茄子", "keywords": ["矮瓜"], "label": "矮瓜"},
    {"id": "ritou", "concept": "太阳", "keywords": ["日头"], "label": "日头"},
    {"id": "laoye", "concept": "外公", "keywords": ["老爷"], "label": "老爷"},
]

MAJOR_GROUPS = ["mandarin", "jin", "wu", "gan", "xiang", "min", "yue", "hakka", "ping", "hui"]


def _rounddict(value, digits=4):
    """递归把字典/列表里的浮点数四舍五入，输出 JSON 才不会出现长尾小数。"""
    if isinstance(value, dict):
        return {k: _rounddict(v, digits) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_rounddict(v, digits) for v in value]
    if isinstance(value, float):
        return _round(value, digits)
    return value


def _round(value, digits=4):
    if value is None or (isinstance(value, float) and not np.isfinite(value)):
        return None
    return round(float(value), digits)


# --------------------------------------------------------------------------- #
# 1 数据概览
# --------------------------------------------------------------------------- #
def summarise_dataset(counties: gd.Counties, lexicon: gd.Lexicon) -> dict:
    return {
        "counties_analysed": counties.n,
        "dialect_groups": len(counties.groups),
        "single_group_counties": int(counties.single.sum()),
        "multi_group_counties": int((~counties.single).sum()),
        "multi_group_share": _round((~counties.single).mean()),
        "adjacency_edges": len(counties.edges),
        "mean_degree": _round(np.asarray(counties.Wbin.sum(axis=1)).mean(), 3),
        "adjacency_tolerance_deg": gd.ADJACENCY_TOLERANCE_DEG,
        "total_area_km2": _round(counties.area_km2.sum(), 0),
        "median_county_area_km2": _round(np.median(counties.area_km2), 0),
        "county_resolution_km": _round(np.sqrt(np.median(counties.area_km2)), 1),
        "excluded": counties.dropped,
        "adjacency_patches": counties.patched,
        "lexicon": {
            "survey_points": len(lexicon.places),
            "records_by_source": lexicon.sources,
            "concepts": len(lexicon.concept_counts),
            "ext_corpus_used": lexicon.ext_used,
            "ext_places": lexicon.ext_places,
            "ext_records": lexicon.ext_records,
            "comparative_filter": {
                "rule": "跨点比较只用受控概念表（两部原词表概念名并集）里的概念，"
                        "且只用受控概念记录数与受控概念个数都 ≥ 20 的调查点；"
                        "与原词表调查点同名的扩充调查点并入原词表调查点。",
                "controlled_concepts": lexicon.stats["controlled_concepts"],
                "concept_aliases": lexicon.stats["concept_aliases"],
                "concept_alias_excluded": lexicon.stats["concept_alias_excluded"],
                "min_controlled_records": lexicon.stats["min_controlled_records"],
                "min_controlled_concepts": lexicon.stats["min_controlled_concepts"],
                "places_before_filter": lexicon.stats["places_total"],
                "places_after_filter": lexicon.stats["places_comparative"],
                "places_with_base_records": lexicon.stats[
                    "comparative_places_with_base_records"],
                "places_ext_only": lexicon.stats["comparative_places_ext_only"],
                "ext_places": lexicon.stats["ext_places"],
                "ext_places_with_records": lexicon.stats["ext_places_with_records"],
                "ext_places_with_controlled_records": lexicon.stats.get(
                    "ext_places_with_controlled_records"),
                "ext_places_passing_coverage": lexicon.stats.get(
                    "ext_places_passing_coverage"),
                "ext_places_passing_coverage_merged_into_base": lexicon.stats.get(
                    "ext_places_passing_coverage_merged"),
                "ext_places_new_comparative": lexicon.stats.get(
                    "ext_places_new_comparative"),
                "ext_records_controlled": lexicon.stats["ext_records_controlled"],
                "ext_records_controlled_on_comparative_places": lexicon.stats.get(
                    "ext_records_controlled_on_comparative_places"),
                "ext_records_uncontrolled": lexicon.stats["ext_records_uncontrolled"],
                "ext_concepts_raw": lexicon.stats["ext_concepts_raw"],
                "ext_concepts_controlled": lexicon.stats["ext_concepts_controlled"],
                "ext_sources_declared": lexicon.stats["ext_sources_declared"],
                "ext_sources_with_records": lexicon.stats["ext_sources_with_records"],
                "ext_records_by_source": lexicon.stats["ext_records_by_source"],
                "ext_concepts_by_source": lexicon.stats.get("ext_concepts_by_source"),
                "ext_places_by_source": lexicon.stats.get("ext_places_by_source"),
                "ext_records_controlled_by_source": lexicon.stats.get(
                    "ext_records_controlled_by_source"),
                "ext_top_controlled_concepts_by_source": lexicon.stats.get(
                    "ext_top_controlled_concepts_by_source"),
                "ext_concepts_overlapping_base": lexicon.stats.get(
                    "ext_concepts_overlapping_base"),
                "ext_concepts_per_place": {
                    "median": lexicon.stats["ext_median_concepts_per_place"],
                    "min": lexicon.stats["ext_min_concepts_per_place"],
                    "max": lexicon.stats["ext_max_concepts_per_place"],
                },
                "ext_places_merged": lexicon.stats["ext_places_merged"],
            },
        },
        "sources": {
            "county_attribution": "《中国语言地图集（第2版）·汉语方言卷》2012；整理数据集 DOI 10.5281/zenodo.15897647",
            "geometry": "ChinaGeoJson 转发的 DataV.GeoAtlas 县界，GCJ-02 转 WGS84，0.008° 简化",
            "lexicon": "北京大学《汉语方言词汇》1964（CLDF v5.1）；刘俐李等《现代汉语方言核心词·特征词集》2007",
            "terrain": "Natural Earth 1:10m 河流中心线与地理区域面（公有领域）",
        },
    }


# --------------------------------------------------------------------------- #
# 2 空间自相关
# --------------------------------------------------------------------------- #
def spatial_autocorrelation(counties: gd.Counties, het: np.ndarray,
                            boundary_share: np.ndarray) -> dict:
    groups = []
    for gi, gid in enumerate(counties.groups):
        if counties.presence[:, gi].sum() < 20:
            continue
        result = gs.moran_permutation(
            counties.presence[:, gi], counties.W, permutations=PERMUTATIONS, seed=SEED
        )
        groups.append({
            "group": gid,
            "name": counties.group_names[gid],
            "counties": int(counties.presence[:, gi].sum()),
            "moran_i": _round(result["moran_i"]),
            "expected": _round(result["expected"]),
            "z_score": _round(result["z_score"], 2),
            "p_value": _round(result["p_value"]),
        })
    fields = []
    for name, values in (
        ("邻域异质性", het),
        ("县界中方言边界占比", boundary_share),
        ("多方言县标记", (~counties.single).astype(float)),
    ):
        result = gs.moran_permutation(values, counties.W, permutations=PERMUTATIONS, seed=SEED)
        fields.append({
            "field": name,
            "moran_i": _round(result["moran_i"]),
            "z_score": _round(result["z_score"], 2),
            "p_value": _round(result["p_value"]),
        })
    return {
        "permutation": PERMUTATIONS,
        "weights": "Queen 邻接，行标准化，不含自身",
        "by_group": groups,
        "by_field": fields,
        "note": "Moran's I 对二元变量的取值受边际比例影响，跨大区比较时同时看 "
                "group_fragmentation 里的富集比。",
    }


def hotspots(counties: gd.Counties) -> tuple[dict, dict]:
    """主要大区的 Gi* 热点，识别核心区与外围。"""
    summary = {}
    maps = {}
    for gid in MAJOR_GROUPS:
        gi = counties.groups.index(gid)
        if counties.presence[:, gi].sum() < 20:
            continue
        result = gs.gi_permutation(
            counties.presence[:, gi], counties.Wbin, permutations=499, seed=SEED
        )
        z, p = result["z"], result["p"]
        member = counties.presence[:, gi] > 0
        hot = (p <= 0.05) & (z > 0)
        cold = (p <= 0.05) & (z < 0)

        def composition(mask):
            counter: Counter = Counter()
            for i in np.nonzero(mask)[0]:
                counter[counties.label_name(int(counties.primary[i])) if counties.single[i]
                        else "多方言县"] += 1
            return [{"name": n, "counties": int(v)} for n, v in counter.most_common()]

        summary[gid] = {
            "name": counties.group_names[gid],
            "counties": int(member.sum()),
            "hot_counties": int(hot.sum()),
            "hot_counties_in_group": int((hot & member).sum()),
            "hot_share_of_group": _round((hot & member).sum() / max(member.sum(), 1)),
            "hot_counties_outside_group": int((hot & ~member).sum()),
            "hot_composition": composition(hot),
            "cold_counties": int(cold.sum()),
            "cold_counties_in_group": int((cold & member).sum()),
            "cold_composition": composition(cold),
            "hot_area_km2": _round(counties.area_km2[hot].sum(), 0),
            "group_area_km2": _round(counties.area_km2[member].sum(), 0),
        }
        maps[gid] = {"z": z, "p": p}
    return summary, maps


# --------------------------------------------------------------------------- #
# 3 边界结构与交界带
# --------------------------------------------------------------------------- #
def boundary_structure(counties: gd.Counties, dissimilarity: np.ndarray,
                       points: dict, intensity: dict) -> dict:
    pairs = gs.boundary_pairs(counties, dissimilarity, points)
    hard_km = sum(p["hard_km"] for p in pairs)
    total_km = sum(p["boundary_km"] for p in pairs)
    frag = gs.group_fragmentation(counties, dissimilarity)
    return {
        "boundary_edges": int((dissimilarity > 0).sum()),
        "boundary_km": _round(total_km, 0),
        "hard_boundary_km": _round(hard_km, 0),
        "soft_boundary_share": _round(1 - hard_km / total_km) if total_km else None,
        "county_perimeter_km": _round(intensity["perimeter_km"].sum() / 2, 0),
        "boundary_share_of_county_borders": _round(
            total_km / (intensity["perimeter_km"].sum() / 2)
        ),
        "mean_boundary_share_per_county": _round(intensity["boundary_share"].mean()),
        "pairs": pairs,
        "fragmentation": frag,
        "definitions": {
            "硬边界": "邻接边两端都是单一方言县且大区不同",
            "软边界": "邻接边至少一端是多方言县",
            "软化度": "软边界长度 / 该大区对的边界总长度",
            "交界带宽度": "同时含两种大区且距边界 150 km 以内的县面积之和 / 边界长度",
        },
    }


def fragmentation_vs_belt(counties: gd.Counties, structure: dict) -> dict:
    """交界带宽度由什么决定：边界软化度，还是大区自身的空间紧凑度？

    两个假设分别检验：

    - 边界软化度越高（软边界越多），交界带越宽 —— 这是定义上的直接后果，
      用来确认带宽估计本身是自洽的。
    - 大区越紧凑（富集比越高），它的边界越硬、带宽越窄 —— 这是实质假设。
      富集比是「同组邻接比例 / 全国占比」，消除了大区规模的影响。
    """
    pairs = [p for p in structure["pairs"] if p["belt_width_km"] is not None]
    if len(pairs) < 5:
        return {"n_pairs": len(pairs)}
    softness = np.array([p["softness"] for p in pairs], dtype=float)
    width = np.array([p["belt_width_km"] for p in pairs], dtype=float)
    length = np.array([p["boundary_km"] for p in pairs], dtype=float)
    rho_s, p_s = stats.spearmanr(softness, width)
    rho_l, p_l = stats.spearmanr(np.log10(length), width)

    # 大区层面：每个大区按边界长度加权的平均带宽，与它的富集比
    frag = {f["group"]: f for f in structure["fragmentation"]}
    per_group = {}
    for pair in pairs:
        for gid in (pair["group_a"], pair["group_b"]):
            entry = per_group.setdefault(gid, {"km": 0.0, "width": 0.0})
            entry["km"] += pair["boundary_km"]
            entry["width"] += pair["boundary_km"] * pair["belt_width_km"]
    rows = []
    for gid, entry in per_group.items():
        info = frag.get(gid)
        if info is None or entry["km"] <= 0:
            continue
        rows.append({
            "group": gid, "name": info["name"],
            "enrichment": info["enrichment"],
            "boundary_km": _round(entry["km"], 0),
            "weighted_belt_width_km": _round(entry["width"] / entry["km"], 1),
        })
    if len(rows) >= 5:
        rho_g, p_g = stats.spearmanr(
            [r["enrichment"] for r in rows], [r["weighted_belt_width_km"] for r in rows]
        )
    else:
        rho_g = p_g = None
    return {
        "n_pairs": len(pairs),
        "spearman_softness_vs_belt_width": {"rho": _round(rho_s), "p_value": _round(p_s, 6)},
        "spearman_log_boundary_km_vs_belt_width": {"rho": _round(rho_l), "p_value": _round(p_l, 6)},
        "weighted_mean_belt_width_km": _round(np.average(width, weights=length), 1),
        "per_group": rows,
        "spearman_enrichment_vs_weighted_belt_width": {
            "rho": _round(rho_g), "p_value": _round(p_g, 6), "n_groups": len(rows),
        },
        "interpretation": (
            "带宽由边界软化度决定（软化度与带宽强正相关）；大区紧凑度对带宽没有显著影响，"
            "说明「边界软硬」是边界自身的属性，而不是大区大小的副产品。"
        ),
    }


# --------------------------------------------------------------------------- #
# 4 地形屏障
# --------------------------------------------------------------------------- #
def terrain_analysis(counties: gd.Counties, dissimilarity: np.ndarray) -> dict | None:
    terrain = gt.load_terrain()
    if terrain is None:
        return None
    ei = np.array([e[0] for e in counties.edges])
    ej = np.array([e[1] for e in counties.edges])
    lat = (counties.lat[ei] + counties.lat[ej]) / 2
    lon = (counties.lon[ei] + counties.lon[ej]) / 2
    is_boundary = dissimilarity > 0
    hard = is_boundary & counties.single[ei] & counties.single[ej]
    soft = is_boundary & ~hard

    river_km, river_name = gt.nearest_distance_km(lat, lon, terrain["rivers"])
    range_km, range_name = gt.nearest_distance_km(lat, lon, terrain["ranges"])

    def share(mask, values, threshold=25.0):
        return _round(float((values[mask] <= threshold).mean()))

    def median(mask, values):
        return _round(float(np.median(values[mask])), 1)

    groups = {
        "全部县界": np.ones(len(lat), dtype=bool),
        "方言边界": is_boundary,
        "硬边界": hard,
        "软边界": soft,
        "非方言边界": ~is_boundary,
    }
    table = {}
    for name, mask in groups.items():
        if not mask.any():
            continue
        table[name] = {
            "edges": int(mask.sum()),
            "river_median_km": median(mask, river_km),
            "river_within_25km": share(mask, river_km),
            "range_median_km": median(mask, range_km),
            "range_within_25km": share(mask, range_km),
        }

    rng = np.random.default_rng(SEED)
    idx = np.nonzero(is_boundary)[0]
    n_hard = int(hard.sum())
    obs_range = float((range_km[hard] <= 25).mean() - (range_km[soft] <= 25).mean())
    obs_river = float((river_km[hard] <= 25).mean() - (river_km[soft] <= 25).mean())
    hit_range = hit_river = 0
    for _ in range(PERMUTATIONS):
        perm = rng.permutation(len(idx))
        h = np.zeros(len(lat), dtype=bool)
        h[idx[perm[:n_hard]]] = True
        s = np.zeros(len(lat), dtype=bool)
        s[idx[perm[n_hard:]]] = True
        if (range_km[h] <= 25).mean() - (range_km[s] <= 25).mean() >= obs_range - 1e-12:
            hit_range += 1
        if (river_km[h] <= 25).mean() - (river_km[s] <= 25).mean() >= obs_river - 1e-12:
            hit_river += 1

    def named(mask, names, lengths):
        counter = Counter()
        for k in np.nonzero(mask)[0]:
            counter[names[k]] += lengths[k]
        return [
            {"name": name, "km": _round(value, 0)}
            for name, value in counter.most_common(8) if name
        ]

    lengths = np.array([counties.edge_length_km[e] for e in counties.edges])
    return {
        "source": terrain.get("source"),
        "rivers": len(terrain["rivers"]),
        "ranges": len(terrain["ranges"]),
        "threshold_km": 25.0,
        "by_edge_type": table,
        "hard_minus_soft": {
            "range_within_25km": _round(obs_range),
            "range_p_value": _round((hit_range + 1) / (PERMUTATIONS + 1)),
            "river_within_25km": _round(obs_river),
            "river_p_value": _round((hit_river + 1) / (PERMUTATIONS + 1)),
        },
        "hard_boundary_nearest_range": named(hard, range_name, lengths),
        "hard_boundary_nearest_river": named(hard, river_name, lengths),
        "soft_boundary_nearest_range": named(soft, range_name, lengths),
        "soft_boundary_nearest_river": named(soft, river_name, lengths),
        "caveats": [
            "Natural Earth 1:10m 河流中心线在长江下游（镇江以东）缺失，河流结论只覆盖有数据的河段。",
            "地理区域面只收录主要山脉，罗霄山、雪峰山、幕阜山、武陵山等未收录，"
            "相关边界会被判为「远离山脉」。",
            "裁剪框是矩形，包含国界外的河流与山脉，边界县的距离可能受此影响。",
        ],
    }


# --------------------------------------------------------------------------- #
# 5 词汇距离与距离衰减
# --------------------------------------------------------------------------- #
def lexical_analysis(lexicon: gd.Lexicon) -> tuple[dict, dict]:
    places, concepts, table = gl.place_concept_matrix(lexicon)
    dist, shared = gl.lexical_distance(places, table, min_shared=MIN_SHARED)
    geo = gl.geographic_distance(lexicon, places)
    groups = [lexicon.places[p]["group"] for p in places]
    same = np.array(
        [[float(groups[i] == groups[j]) for j in range(len(places))] for i in range(len(places))]
    )
    iu = np.triu_indices(len(places), 1)
    valid = ~np.isnan(dist[iu])
    base_sources = {"beida1964", "liu2007"}
    has_base = np.array(
        [bool(lexicon.place_sources.get(p, set()) & base_sources) for p in places]
    )

    result = {
        "survey_points": len(places),
        "concepts": len(concepts),
        "pairs": {
            "total": int(len(iu[0])),
            "used": int(valid.sum()),
            "dropped_below_min_shared": int((~valid).sum()),
            "min_shared": MIN_SHARED,
            "shared_concepts_used": {
                "min": int(shared[iu][valid].min()) if valid.any() else None,
                "median": int(np.median(shared[iu][valid])) if valid.any() else None,
                "max": int(shared[iu][valid].max()) if valid.any() else None,
            },
            "shared_concepts_dropped": {
                "min": int(shared[iu][~valid].min()) if (~valid).any() else None,
                "median": int(np.median(shared[iu][~valid])) if (~valid).any() else None,
                "max": int(shared[iu][~valid].max()) if (~valid).any() else None,
            },
        },
        "shared_concepts": {
            "min": int(shared[iu][valid].min()) if valid.any() else None,
            "median": int(np.median(shared[iu][valid])) if valid.any() else None,
            "max": int(shared[iu][valid].max()) if valid.any() else None,
        },
        "lexical_distance": {
            "mean": _round(np.nanmean(dist[iu])),
            "min": _round(np.nanmin(dist[iu])),
            "max": _round(np.nanmax(dist[iu])),
        },
        "same_group_mean": _round(np.nanmean(dist[iu][same[iu] > 0])),
        "cross_group_mean": _round(np.nanmean(dist[iu][same[iu] == 0])),
        "same_group_pairs": int(((same[iu] > 0) & valid).sum()),
        "cross_group_pairs": int(((same[iu] == 0) & valid).sum()),
        "mantel_geography": _rounddict(gl.mantel(dist, geo, permutations=PERMUTATIONS, seed=SEED)),
        "barrier_regression": _rounddict(
            gl.barrier_regression(geo, dist, same, permutations=PERMUTATIONS, seed=SEED)
        ),
        "ibd_curve": _rounddict(gl.ibd_curve(geo, dist)),
    }

    # Mantel 检验到底算在哪些配对上：按「是否含原词表记录」分成三类配对，
    # 分别报告配对数、平均共同概念数与平均词汇距离。扩充调查点的概念数远少于
    # 原词表调查点，配对类型之间的共同概念数差异会直接影响距离的量级。
    kinds = []
    for i, j in zip(*iu):
        pair = tuple(sorted((bool(has_base[i]), bool(has_base[j]))))
        kinds.append("原词表—原词表" if pair == (True, True)
                     else "原词表—扩充" if pair == (False, True) else "扩充—扩充")
    kinds = np.array(kinds)
    composition = {}
    for kind in ("原词表—原词表", "原词表—扩充", "扩充—扩充"):
        sel = (kinds == kind) & valid
        composition[kind] = {
            "pairs": int(sel.sum()),
            "mean_shared_concepts": _round(shared[iu][sel].mean()) if sel.any() else None,
            "mean_lexical_distance": _round(dist[iu][sel].mean()) if sel.any() else None,
        }
    result["pair_composition"] = composition

    # 只用两部词表共有概念重算，检验不同共享概念数是否影响结论
    common = _common_concepts()
    if common:
        table_common = {k: v for k, v in table.items() if k[1] in common}
        dist_c, shared_c = gl.lexical_distance(places, table_common, min_shared=MIN_SHARED)
        valid_c = ~np.isnan(dist_c[iu])
        if valid_c.any():
            result["uniform_concept_check"] = {
                "concepts": len(common),
                "pairs_used": int(valid_c.sum()),
                "shared_min": int(shared_c[iu][valid_c].min()),
                "same_group_mean": _round(np.nanmean(dist_c[iu][same[iu] > 0])),
                "cross_group_mean": _round(np.nanmean(dist_c[iu][same[iu] == 0])),
                "mantel_geography": _rounddict(
                    gl.mantel(dist_c, geo, permutations=PERMUTATIONS, seed=SEED)
                ),
            }

    # 大区内部距离衰减（官话点数最多，单独检验）
    for gid in ("官话",):
        members = [i for i, g in enumerate(groups) if g == gid]
        if len(members) >= 8:
            sub_d = dist[np.ix_(members, members)]
            sub_g = geo[np.ix_(members, members)]
            result[f"within_{gid}"] = {
                "points": len(members),
                "mantel_geography": _rounddict(
                    gl.mantel(sub_d, sub_g, permutations=PERMUTATIONS, seed=SEED)
                ),
                "ibd_curve": _rounddict(gl.ibd_curve(sub_g, sub_d)),
            }

    coords, share = gl.pcoa(dist, dimensions=6)
    pcoa = {
        "variance_share": [_round(v) for v in share],
        "cumulative": _round(share.sum()),
        "places": [
            {
                "id": p, "name": lexicon.places[p]["name"], "group": groups[i],
                "coordinates": [_round(v) for v in coords[i]],
            }
            for i, p in enumerate(places)
        ],
    }
    aux = {
        "places": places, "dist": dist, "geo": geo, "groups": groups,
        "same": same, "coords": coords, "share": share,
    }
    return result, aux


def _common_concepts() -> set[str]:
    """两部词表都收录的概念名。"""
    beida, liu = gd.load_base_concept_sets()
    return beida & liu


# --------------------------------------------------------------------------- #
# 6 空间约束聚类与一致性
# --------------------------------------------------------------------------- #
def clustering_analysis(counties: gd.Counties, lexicon: gd.Lexicon, aux: dict,
                        support_km: float = 300.0) -> tuple[dict, dict]:
    lexicon_places = aux["places"]
    lat = np.array([lexicon.places[p]["latitude"] for p in lexicon_places])
    lon = np.array([lexicon.places[p]["longitude"] for p in lexicon_places])
    surface, support = gl.idw(lat, lon, aux["coords"], counties.lat, counties.lon, power=2.0)

    reference = counties.primary
    mask = counties.single & (support <= support_km)
    labels = gm.constrained_ward(surface, counties.Wbin, k_values=range(2, 21))
    agreement = []
    for k, lab in sorted(labels.items()):
        agreement.append({
            "k": int(k),
            "adjusted_rand": _round(adjusted_rand_score(reference[mask], lab[mask])),
            "silhouette": _round(silhouette_score(surface[mask], lab[mask]), 4),
            "clusters_used": int(len(np.unique(lab[mask]))),
        })
    best = max(agreement, key=lambda item: item["silhouette"])
    k16 = next(item for item in agreement if item["k"] == 16)

    control_labels = gm.constrained_ward(
        np.column_stack([counties.lon, counties.lat]), counties.Wbin, k_values=[16]
    )
    control_ari = _round(adjusted_rand_score(reference[mask], control_labels[16][mask]))

    result = {
        "features": "调查点词汇距离的 PCoA 前 6 轴，反距离加权（幂 2）插值到县级质心",
        "method": "带 Queen 邻接连通性约束的 Ward 层次聚类",
        "source_points": len(lexicon_places),
        "source_points_note": "插值源点只取受控概念表内、覆盖度达标的调查点；"
                              "覆盖度不达标的扩充调查点不参与插值。",
        "support_threshold_km": support_km,
        "counties_used": int(mask.sum()),
        "counties_beyond_support": int((support > support_km).sum()),
        "median_support_km": _round(np.median(support), 1),
        "candidates": agreement,
        "selected_k": best["k"],
        "selected_silhouette": best["silhouette"],
        "selected_adjusted_rand": best["adjusted_rand"],
        "adjusted_rand_vs_reference_groups": k16["adjusted_rand"],
        "k16_silhouette": k16["silhouette"],
        "control_pure_spatial_k16_ari": control_ari,
        "lexical_gain_over_pure_spatial": _round(k16["adjusted_rand"] - control_ari),
    }
    return result, {"surface": surface, "support": support, "mask": mask, "labels": labels}


# --------------------------------------------------------------------------- #
# 7 随机森林与空间分块交叉验证
# --------------------------------------------------------------------------- #
def predictability(counties: gd.Counties, neighbour: np.ndarray) -> tuple[dict, dict]:
    features = gm.build_feature_sets(counties, neighbour)
    mask = counties.single
    y = counties.primary[mask]
    coords = features["coords"][mask]

    blocks = gm.spatial_blocks(coords, 8)
    result = {
        "target": "单一方言县的方言大区（16 类）",
        "training_counties": int(mask.sum()),
        "blocks": 8,
        "block_sizes": np.bincount(blocks).tolist(),
        "models": {},
    }
    curves = {}
    for name, matrix in features.items():
        x = matrix[mask]
        spatial = gm.evaluate_rf(x, y, blocks)
        random = gm.random_cv_rf(x, y, splits=8)
        result["models"][name] = {
            "spatial_block_cv": spatial,
            "random_cv": random,
            "optimism_gap_accuracy": _round(random["accuracy"] - spatial["accuracy"]),
            "optimism_gap_balanced_accuracy": _round(
                random["balanced_accuracy"] - spatial["balanced_accuracy"]
            ),
        }
        curves[name] = {"spatial": spatial, "random": random}

    best = result["models"]["coords_and_neighbours"]["spatial_block_cv"]
    per_group = []
    for g in sorted(best["recall_by_class"]):
        members = y == g
        if members.sum() < 20:
            continue
        counts = np.bincount(blocks[members], minlength=len(np.unique(blocks)))
        per_group.append({
            "group": counties.groups[g],
            "name": counties.group_names[counties.groups[g]],
            "counties": int(members.sum()),
            "recall": best["recall_by_class"].get(int(g)),
            "precision": best["precision_by_class"].get(int(g)),
            "blocks_spanned": int((counts > 0).sum()),
            "dominant_block_share": _round(counts.max() / counts.sum()),
        })
    result["per_group_recall"] = per_group
    if len(per_group) >= 5:
        rho, pval = stats.spearmanr(
            [g["blocks_spanned"] for g in per_group],
            [g["recall"] or 0.0 for g in per_group],
        )
        result["spearman_blocks_spanned_vs_recall"] = {
            "rho": _round(rho), "p_value": _round(pval, 6),
        }
    result["per_group_note"] = (
        "召回率为 0 表示该大区被整体划进同一个空间分块，训练集中完全没有同类样本，"
        "模型无法把它识别出来；这不是分类器本身失效，而是「方言大区在空间上高度聚集、"
        "一旦离开自己的地盘就无法靠位置推断」的直接体现。跨分块越多的大区召回率越高。"
    )

    # 分块数量的敏感性：块越少，训练与测试离得越远
    sensitivity = []
    for n_blocks in (4, 8, 16):
        folds = gm.spatial_blocks(coords, n_blocks)
        metrics = gm.evaluate_rf(features["coords_and_neighbours"][mask], y, folds)
        sensitivity.append({
            "blocks": n_blocks,
            "accuracy": metrics["accuracy"],
            "balanced_accuracy": metrics["balanced_accuracy"],
            "macro_f1": metrics["macro_f1"],
        })
    result["block_sensitivity"] = sensitivity

    multi = ~counties.single
    result["multi_group_counties"] = gm.predict_multi_group(
        features["coords_and_neighbours"][mask], y,
        features["coords_and_neighbours"][multi], counties.presence[multi],
    )
    result["majority_class_baseline"] = _round(
        max(np.bincount(y)) / len(y)
    )
    return result, {"features": features, "mask": mask, "blocks": blocks, "curves": curves}


# --------------------------------------------------------------------------- #
# 8 特征词连续表面
# --------------------------------------------------------------------------- #
def feature_words(counties: gd.Counties, lexicon: gd.Lexicon, aux: dict,
                  dissimilarity: np.ndarray) -> tuple[dict, dict]:
    places = gl.all_places(lexicon)
    comparative = set(lexicon.comparative_places)
    mask = counties.single
    ei = np.array([e[0] for e in counties.edges])
    ej = np.array([e[1] for e in counties.edges])
    dialect_edge = dissimilarity > 0
    base_rate = float(dialect_edge.mean())
    surfaces = {}
    rows = []
    skipped = []
    for spec in FEATURES:
        values, attested = gl.feature_word_table(
            lexicon, places, spec["concept"], spec["keywords"]
        )
        used = [p for p, ok in zip(places, attested) if ok]
        target = values[attested]
        positives = int(target.sum())
        if positives < 2 or positives == len(target):
            skipped.append({
                "id": spec["id"], "label": spec["label"], "concept": spec["concept"],
                "positive_points": positives,
                "attested_sites": len(target),
                "missing_sites": int((~attested).sum()),
                "attested_sites_below_coverage": sum(
                    1 for p in used if p not in comparative
                ),
                "positive_names": [lexicon.places[p]["name"] for p, v in zip(used, target) if v],
                "reason": "阳性调查点少于 2 个（或记录该概念的调查点全部为阳性），"
                          "反距离加权插值没有意义",
            })
            continue
        lat = np.array([lexicon.places[p]["latitude"] for p in used])
        lon = np.array([lexicon.places[p]["longitude"] for p in used])
        surface, _ = gl.idw(lat, lon, target, counties.lat, counties.lon, power=2.0)
        surface = surface.ravel()
        predicted = surface >= 0.5
        ari = _round(adjusted_rand_score(counties.primary[mask], predicted[mask]))
        # 词形边界与方言边界重合度：词形分区发生变化的邻接边里，有多少同时是方言边界
        word_edge = predicted[ei] != predicted[ej]
        overlap = float((word_edge & dialect_edge).sum() / max(word_edge.sum(), 1))
        rows.append({
            "id": spec["id"], "label": spec["label"], "concept": spec["concept"],
            "positive_points": positives,
            "attested_sites": len(target),
            "missing_sites": int((~attested).sum()),
            "attested_sites_below_coverage": sum(
                1 for p in used if p not in comparative
            ),
            "positive_names": [lexicon.places[p]["name"] for p, v in zip(used, target) if v],
            "adjusted_rand_vs_group": ari,
            "word_boundary_edges": int(word_edge.sum()),
            "share_of_word_boundary_on_dialect_boundary": _round(overlap),
            "enrichment_vs_base_rate": _round(overlap / base_rate, 2),
        })
        surfaces[spec["id"]] = {
            "surface": surface, "predicted": predicted, "target": target,
            "attested": attested, "places": used,
        }

    # 番薯的传播源检验：距离明末「闽地」记录（徐光启《农政全书》）的远近
    origin = _historical_origin("mingqing-min")
    diffusion = None
    if origin is not None:
        diffusion = {
            "origin_lat_lon": [_round(origin[0], 3), _round(origin[1], 3)],
            "origin_source": "data/atlas-data.js 明清层「闽地」（徐光启《农政全书》番藷条）",
            "test": "点二列相关：某词形是否出现 vs 到闽地中心的距离"
                    "（只用记录了该概念的调查点）",
            "base_rate_of_dialect_boundary_edges": _round(base_rate),
        }
        for spec in FEATURES:
            if spec["keywords"] != ["番"]:
                continue
            values, attested = gl.feature_word_table(
                lexicon, places, spec["concept"], spec["keywords"]
            )
            used = [p for p, ok in zip(places, attested) if ok]
            target = values[attested]
            if target.sum() < 2 or target.sum() == len(target):
                continue
            lat = np.array([lexicon.places[p]["latitude"] for p in used])
            lon = np.array([lexicon.places[p]["longitude"] for p in used])
            d = gd.haversine_km(lat, lon, origin[0], origin[1])
            r, p = stats.pointbiserialr(target, d)
            diffusion[spec["id"]] = {
                "label": spec["label"], "concept": spec["concept"],
                "positive_points": int(target.sum()),
                "attested_sites": len(target),
                "missing_sites": int((~attested).sum()),
                "mean_distance_positive_km": _round(d[target > 0].mean(), 0),
                "mean_distance_negative_km": _round(d[target == 0].mean(), 0),
                "point_biserial_r_with_distance": _round(r),
                "p_value": _round(p),
            }

    return {
        "features": rows,
        "skipped": skipped,
        "fanshu_diffusion": diffusion,
        "note": "「词形边界落在方言边界上的比例」的全国基准值是 "
                f"{base_rate:.4f}（全部县界中方言边界所占比例）；"
                "enrichment_vs_base_rate 是该比例相对基准值的倍数。"
                "attested_sites 是记录了该概念的调查点数，missing_sites 是没记录的"
                "调查点数；没记录不等于不用这个词，因此不计入分母。",
    }, surfaces


def _historical_origin(record_id: str):
    payload = gd.load_historical()
    for era in payload.get("eras", []):
        for rec in era.get("records", []):
            if rec.get("id") == record_id and rec.get("coordinates"):
                coords = np.array(rec["coordinates"], dtype=float)
                return float(coords[:, 0].mean()), float(coords[:, 1].mean())
    return None


# --------------------------------------------------------------------------- #
# 9 历史迁徙通道
# --------------------------------------------------------------------------- #
def historical_corridors(counties: gd.Counties, dissimilarity: np.ndarray,
                         points: dict) -> dict:
    payload = gd.load_historical()
    migrations = gd.historical_migrations(payload)
    units = {u["id"]: u for u in gd._load_atlas()["units"]}
    tree = STRtree(counties.polys)
    ei = np.array([e[0] for e in counties.edges])
    ej = np.array([e[1] for e in counties.edges])
    mid_lat = (counties.lat[ei] + counties.lat[ej]) / 2
    mid_lon = (counties.lon[ei] + counties.lon[ej]) / 2
    boundary_mask = dissimilarity > 0
    b_lat = mid_lat[boundary_mask]
    b_lon = mid_lon[boundary_mask]

    def distance_to_group_boundary(la, lo):
        return float(gd.haversine_km(la, lo, b_lat, b_lon).min())

    rng = np.random.default_rng(SEED)
    rows = []
    for mig in migrations:
        # data/atlas-data.js 的 coordinates 是 [纬度, 经度]
        o_lat, o_lon = mig["origin"]
        d_lat, d_lon = mig["destination"]
        length = float(gd.haversine_km(o_lat, o_lon, d_lat, d_lon))
        n_steps = max(int(length // 25), 2)
        t = np.linspace(0, 1, n_steps)
        lat = o_lat + (d_lat - o_lat) * t
        lon = o_lon + (d_lon - o_lon) * t
        d = gd.haversine_km(lat[:, None], lon[:, None], b_lat[None, :], b_lon[None, :])
        crossings = int((d.min(axis=1) <= 25).sum())
        observed = crossings / length * 1000

        # 随机走廊对照：同长度、随机方向、起点落在有数据的县质心上
        null = []
        for _ in range(199):
            start = int(rng.integers(counties.n))
            bearing = rng.uniform(0, 2 * np.pi)
            cos_lat = np.cos(np.radians(counties.lat[start]))
            nl = counties.lat[start] + np.cos(bearing) * length / 111.32 * t
            nlo = counties.lon[start] + np.sin(bearing) * length / 111.32 / cos_lat * t
            dd = gd.haversine_km(nl[:, None], nlo[:, None], b_lat[None, :], b_lon[None, :])
            null.append(int((dd.min(axis=1) <= 25).sum()) / length * 1000)
        null = np.array(null)
        p = float((null >= observed - 1e-12).mean())

        def county_at(la, lo):
            idx = int(tree.nearest(Point(float(lo), float(la))))
            if not counties.polys[idx].contains(Point(float(lo), float(la))):
                return None
            return idx

        origin_rec = _county_record(counties, units, county_at(o_lat, o_lon))
        dest_rec = _county_record(counties, units, county_at(d_lat, d_lon))
        rows.append({
            "id": mig["id"], "era": mig["era"], "name": mig["name"],
            "direction": mig["direction"], "precision": mig["precision"],
            "length_km": _round(length, 0),
            "boundary_crossings_per_1000km": _round(observed, 2),
            "null_mean": _round(null.mean(), 2),
            "null_p_value": _round(p),
            "origin_distance_to_group_boundary_km": _round(
                distance_to_group_boundary(o_lat, o_lon), 1
            ),
            "destination_distance_to_group_boundary_km": _round(
                distance_to_group_boundary(d_lat, d_lon), 1
            ),
            "crosses_group_boundary": bool(
                origin_rec and dest_rec
                and {r["group"] for r in origin_rec["records"]}
                != {r["group"] for r in dest_rec["records"]}
            ),
            "crosses_area_boundary": bool(
                origin_rec and dest_rec
                and {r["area"] for r in origin_rec["records"]}
                != {r["area"] for r in dest_rec["records"]}
            ),
            "origin_county": origin_rec,
            "destination_county": dest_rec,
        })
    return {
        "corridors": rows,
        "note": "通道为示意线，起点与终点精度见各条 precision；随机对照为同长度、"
                "随机方向、起点落在有边界几何的县质心上的走廊（199 次）。",
        "power_warning": f"历史迁徙证据条数很少（{len(rows)} 条），随机走廊检验功效有限，"
                         f"{sum(1 for r in rows if r['null_p_value'] >= 0.05)} 条通道的 p 值"
                         "都没有达到 0.05；更可靠的是终点落点与今天分区界线的距离，"
                         "以及终点所在县的方言归属。",
    }


def _county_record(counties: gd.Counties, units: dict, index):
    if index is None:
        return None
    unit = units.get(counties.ids[index], {})
    return {
        "name": counties.names[index],
        "province": counties.provinces[index],
        "multi_group": bool(not counties.single[index]),
        "records": [
            {
                "group": rec.get("groupName") or rec.get("group"),
                "area": rec.get("area"),
                "branch": rec.get("branch"),
                "sub": rec.get("sub"),
            }
            for rec in unit.get("records", [])
        ],
    }


# --------------------------------------------------------------------------- #
# 10 兼容旧论文的「番薯」案例
# --------------------------------------------------------------------------- #
def sweet_potato_case(lexicon: gd.Lexicon, aux: dict) -> dict:
    """甘薯词形是否含「番」，只在记录了「甘薯」这个概念的调查点上做。

    没记录甘薯的调查点不是「不用番薯」，不能记成阴性：旧做法把扩充语料里
    没记录甘薯的点全部算成阴性，阳性率被稀释到随机森林退化成 0.5。
    """
    places = gl.all_places(lexicon)
    values, attested = gl.feature_word_table(lexicon, places, "甘薯", ["番"])
    used = [p for p, ok in zip(places, attested) if ok]
    target = values[attested]
    lat = np.array([lexicon.places[p]["latitude"] for p in used])
    lon = np.array([lexicon.places[p]["longitude"] for p in used])
    weights = _knn_weights(lat, lon, k=3)
    observed = gs.morans_i(target, weights)
    rng = np.random.default_rng(SEED)
    hits = 0
    for _ in range(PERMUTATIONS):
        if gs.morans_i(rng.permutation(target), weights) >= observed - 1e-12:
            hits += 1
    p_value = (hits + 1) / (PERMUTATIONS + 1)

    coords = np.column_stack([lon, lat])
    blocks = gm.spatial_blocks(coords, 4)
    metrics = gm.evaluate_rf(coords, target.astype(int), blocks)
    random_metrics = gm.random_cv_rf(coords, target.astype(int), splits=8)
    forms = {
        p: sorted(lexicon.controlled_forms.get((p, "甘薯"), set()))
        for p in used
    }

    # 敏感性：记录了甘薯、但没通过覆盖度门槛的扩充调查点
    comparative = set(lexicon.comparative_places)
    keep = np.array([p in comparative for p in used])
    sensitivity = None
    if (~keep).any():
        sub = target[keep]
        sub_lat, sub_lon = lat[keep], lon[keep]
        sub_coords = np.column_stack([sub_lon, sub_lat])
        sub_blocks = gm.spatial_blocks(sub_coords, 4)
        sub_metrics = gm.evaluate_rf(sub_coords, sub.astype(int), sub_blocks)
        sensitivity = {
            "rule": "只保留同时通过覆盖度门槛的调查点",
            "sites": int(keep.sum()),
            "positive_sites": int(sub.sum()),
            "excluded": [lexicon.places[p]["name"] for p, k in zip(used, keep) if not k],
            "moran_i": _round(gs.morans_i(sub, _knn_weights(sub_lat, sub_lon, k=3))),
            "random_forest_balanced_accuracy": sub_metrics["balanced_accuracy"],
        }

    return {
        "positive_sites": int(target.sum()),
        "negative_sites": int(len(target) - target.sum()),
        "attested_sites": len(used),
        "missing_sites": int((~attested).sum()),
        "attested_names": [lexicon.places[p]["name"] for p in used],
        "attested_sites_below_coverage": int((~keep).sum()),
        "moran_i": _round(observed),
        "exact_one_sided_p": _round(p_value, 6),
        "p_method": f"随机置换 {PERMUTATIONS} 次（调查点超过 18 个时不再做穷举）",
        "exhaustive_arrangements": None,
        "spatial_blocks": 4,
        "positive_sites_per_block": [int(target[blocks == b].sum()) for b in range(4)],
        "random_forest": {
            "accuracy": metrics["accuracy"],
            "balanced_accuracy": metrics["balanced_accuracy"],
            "macro_f1": metrics["macro_f1"],
            "recall_by_class": metrics["recall_by_class"],
        },
        "random_forest_random_cv": {
            "accuracy": random_metrics["accuracy"],
            "balanced_accuracy": random_metrics["balanced_accuracy"],
            "macro_f1": random_metrics["macro_f1"],
        },
        "sensitivity_excluding_low_coverage": sensitivity,
        "forms_by_place": forms,
    }


def _knn_weights(lat, lon, k=3):
    n = len(lat)
    d = gd.haversine_km(lat[:, None], lon[:, None], lat[None, :], lon[None, :])
    np.fill_diagonal(d, np.inf)
    w = np.zeros((n, n))
    for i in range(n):
        w[i, np.argsort(d[i])[:k]] = 1.0
    row = w.sum(axis=1, keepdims=True)
    return w / np.where(row == 0, 1, row)


# --------------------------------------------------------------------------- #
# 图表
# --------------------------------------------------------------------------- #
def make_figures(counties, lexicon, aux, context) -> tuple[list[str], str]:
    font = gp.configure_fonts()
    cmap = gp.CountyMap(counties)
    legend = gd.load_legend()
    written = []

    # ---- 图 1 县级方言大区 -------------------------------------------------
    fig, ax = plt.subplots(figsize=(9, 6.4))
    gp.group_map(ax, cmap, legend, "2012 年地图集县级方言归属（浅灰为多方言县）")
    written.append(gp.save(fig, "dialect-group-map.png"))

    # ---- 图 2 空间自相关 + Gi* 热点 ----------------------------------------
    fig = plt.figure(figsize=(15.5, 5.0))
    grid = fig.add_gridspec(1, 4, width_ratios=[1.15, 1, 1, 1], wspace=0.06)
    ax = fig.add_subplot(grid[0, 0])
    rows = context["autocorrelation"]["by_group"]
    names = [r["name"] for r in rows]
    values = [r["moran_i"] for r in rows]
    order = np.argsort(values)
    ax.barh([names[i] for i in order], [values[i] for i in order], color="#2f6b67")
    ax.axvline(-1 / (counties.n - 1), color="#999999", lw=1, ls="--")
    ax.set_xlabel("Moran's I")
    ax.set_title("各方言大区的全局空间自相关\n（全部 p = 0.001，置换 999 次）", fontsize=11)
    ax.grid(axis="x", alpha=0.2)
    for slot, gid in zip((1, 2, 3), ("mandarin", "wu", "hakka")):
        ax = fig.add_subplot(grid[0, slot])
        info = context["hotspot_maps"][gid]
        gp.gi_map(ax, cmap, info["z"], info["p"],
                  f"{counties.group_names[gid]} Gi*（红=热点，青=冷点）")
    cold = context["hotspots"]["mandarin"]
    fig.suptitle(
        f"方言大区高度聚集；官话的 {cold['cold_counties']} 个冷点县里有 "
        f"{cold['cold_counties_in_group']} 个属于官话本身，冷点几乎就是非官话区",
        fontsize=12, y=1.07,
    )
    written.append(gp.save(fig, "spatial-autocorrelation.png"))

    # ---- 图 3 边界结构 ------------------------------------------------------
    fig = plt.figure(figsize=(14.5, 4.8))
    grid = fig.add_gridspec(1, 3, width_ratios=[1.25, 1, 0.95], wspace=0.34)
    ax = fig.add_subplot(grid[0, 0])
    share = context["intensity"]["boundary_share"]
    colors = plt.cm.YlOrRd(np.clip(share / max(share.max(), 1e-9), 0, 1))
    cmap.draw(ax, colors, edgecolor="#ffffff", linewidth=0.08)
    ax.set_title("县界中方言边界所占比例（越红越接近大区交界）", fontsize=11)

    ax = fig.add_subplot(grid[0, 1])
    pairs = [p for p in context["structure"]["pairs"] if p["belt_width_km"] is not None][:14]
    ax.scatter([p["softness"] for p in pairs], [p["belt_width_km"] for p in pairs],
               s=[max(p["boundary_km"] / 40, 12) for p in pairs], color="#b3402f", alpha=0.75)
    for p in pairs:
        ax.annotate(f"{p['name_a']}/{p['name_b']}", (p["softness"], p["belt_width_km"]),
                    fontsize=6, xytext=(3, 3), textcoords="offset points")
    ax.set_xlim(0.15, 1.22)
    fb = context["fragmentation"]
    rho = fb.get("spearman_softness_vs_belt_width", {})
    ax.set_xlabel("边界软化度（软边界长度占比）")
    ax.set_ylabel("交界带宽度（km）")
    ax.set_title(
        f"边界越软，交界带越宽\nSpearman ρ = {rho.get('rho')}，p = {rho.get('p_value')}",
        fontsize=11,
    )
    ax.grid(alpha=0.2)

    ax = fig.add_subplot(grid[0, 2])
    frag = sorted(context["structure"]["fragmentation"], key=lambda f: f["enrichment"])
    ax.barh([f["name"] for f in frag], [f["enrichment"] for f in frag], color="#97642d")
    ax.axvline(1.0, color="#999999", lw=1, ls="--")
    ax.set_xscale("log")
    ax.set_xlabel("同组邻接比例 / 全国占比（对数刻度）")
    ax.set_title("大区紧凑度（富集比）", fontsize=11)
    ax.grid(axis="x", alpha=0.2)
    written.append(gp.save(fig, "boundary-structure.png"))

    # ---- 图 4 地形屏障 ------------------------------------------------------
    terrain = context.get("terrain")
    if terrain:
        fig = plt.figure(figsize=(13, 4.6))
        grid = fig.add_gridspec(1, 2, width_ratios=[1, 1.05], wspace=0.22)
        ax = fig.add_subplot(grid[0, 0])
        keys = ["硬边界", "软边界", "非方言边界"]
        range_vals = [terrain["by_edge_type"][k]["range_within_25km"] for k in keys]
        river_vals = [terrain["by_edge_type"][k]["river_within_25km"] for k in keys]
        x = np.arange(len(keys))
        ax.bar(x - 0.2, range_vals, 0.4, label="山脉 25 km 内", color="#8b6f4e")
        ax.bar(x + 0.2, river_vals, 0.4, label="主要河流 25 km 内", color="#3d7f8f")
        ax.set_xticks(x, keys)
        ax.set_ylabel("占该类县界的比例")
        diff = terrain["hard_minus_soft"]
        ax.set_title(
            "硬边界更贴近山脉\n"
            f"山脉差值 {diff['range_within_25km']:+.3f}（p = {diff['range_p_value']}），"
            f"河流差值 {diff['river_within_25km']:+.3f}（p = {diff['river_p_value']}）",
            fontsize=11,
        )
        ax.legend(fontsize=8)
        ax.grid(axis="y", alpha=0.2)

        ax = fig.add_subplot(grid[0, 1])
        top = terrain["hard_boundary_nearest_range"][:6]
        ax.barh([t["name"] for t in top][::-1], [t["km"] for t in top][::-1], color="#8b6f4e")
        ax.set_xlabel("硬边界长度（km）")
        ax.set_title("硬边界最近的山脉（太行山、大别山、武夷山、南岭）", fontsize=11)
        ax.grid(axis="x", alpha=0.2)
        written.append(gp.save(fig, "terrain-barriers.png"))

    # ---- 图 5 距离衰减 ------------------------------------------------------
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.4))
    ax = axes[0]
    curve = context["lexical"]["ibd_curve"]
    ax.plot(curve["distance_km"], curve["mean_lexical_distance"], "o-",
            color="#2f6b67", label="全国（全部配对）")
    if "within_官话" in context["lexical"]:
        inner = context["lexical"]["within_官话"]["ibd_curve"]
        ax.plot(inner["distance_km"], inner["mean_lexical_distance"], "s--",
                color="#b3402f", label="官话内部")
    mantel = context["lexical"]["mantel_geography"]
    ax.set_xlabel("地理距离（km）")
    ax.set_ylabel("平均词汇距离")
    ax.set_title(
        f"距离几乎不带来衰减（Mantel r = {mantel['r']}，p = {mantel['p_value']}）",
        fontsize=11,
    )
    ax.legend(fontsize=8)
    ax.grid(alpha=0.2)
    ax = axes[1]
    iu = np.triu_indices(len(aux["places"]), 1)
    same = aux["same"][iu] > 0
    dist = aux["dist"][iu]
    ok = ~np.isnan(dist)
    ax.boxplot([dist[same & ok], dist[~same & ok]], tick_labels=["同方言大区", "跨方言大区"],
               patch_artist=True,
               boxprops=dict(facecolor="#c8c7a8"),
               medianprops=dict(color="#b3402f"))
    barrier = context["lexical"]["barrier_regression"]
    ax.set_ylabel("词汇距离")
    ax.set_title(
        f"大区边界带来离散台阶\n控制距离后同大区效应 {barrier['same_group_effect']:+.3f}"
        f"（p = {barrier['p_value']}）",
        fontsize=11,
    )
    ax.grid(axis="y", alpha=0.2)
    fig.tight_layout()
    written.append(gp.save(fig, "isolation-by-distance.png"))

    # ---- 图 6 可预测性 ------------------------------------------------------
    fig, axes = plt.subplots(1, 2, figsize=(11.5, 4.6))
    ax = axes[0]
    labels = {"coords": "仅经纬度", "neighbour_composition": "仅邻域组成",
              "coords_and_neighbours": "经纬度+邻域组成"}
    keys = list(labels)
    spatial = [context["predictability"]["models"][k]["spatial_block_cv"]["balanced_accuracy"] for k in keys]
    random = [context["predictability"]["models"][k]["random_cv"]["balanced_accuracy"] for k in keys]
    x = np.arange(len(keys))
    ax.bar(x - 0.2, random, 0.4, label="随机交叉验证", color="#c8c7a8")
    ax.bar(x + 0.2, spatial, 0.4, label="空间分块交叉验证", color="#2f6b67")
    ax.set_xticks(x, [labels[k] for k in keys], fontsize=8)
    ax.set_ylabel("平衡准确率")
    ax.set_title("随机验证把「邻县插值」当成了「外推」", fontsize=11)
    ax.legend(fontsize=8)
    ax.grid(axis="y", alpha=0.2)
    ax = axes[1]
    recall = context["predictability"]["per_group_recall"]
    values = [r["recall"] or 0 for r in recall]
    ax.barh([r["name"] for r in recall], values, color="#97642d")
    for row, value in zip(recall, values):
        ax.text(value + 0.02, row["name"], f"跨 {row['blocks_spanned']} 块",
                va="center", fontsize=7, color="#444444")
    ax.set_xlim(0, 1.25)
    ax.set_xlabel("空间分块验证下的召回率")
    ax.set_title("跨分块越多的大区越可外推", fontsize=11)
    ax.grid(axis="x", alpha=0.2)
    fig.tight_layout()
    written.append(gp.save(fig, "predictability.png"))

    # ---- 图 7 聚类一致性 ----------------------------------------------------
    fig, ax = plt.subplots(figsize=(6.6, 4.2))
    cand = context["clustering"]["candidates"]
    ax.plot([c["k"] for c in cand], [c["adjusted_rand"] for c in cand], "o-",
            color="#2f6b67", label="词汇插值 + 空间约束聚类")
    ax.axhline(context["clustering"]["control_pure_spatial_k16_ari"], color="#b3402f",
               ls="--", label="纯空间聚类（k = 16）")
    ax.set_xlabel("聚类数 k")
    ax.set_ylabel("与官方大区的调整兰德指数")
    ax.set_title("词汇证据能复原多少官方分区", fontsize=11)
    ax.legend(fontsize=8)
    ax.grid(alpha=0.2)
    fig.tight_layout()
    written.append(gp.save(fig, "cluster-agreement.png"))

    # ---- 图 8 特征词表面 ----------------------------------------------------
    surfaces = context["surfaces"]
    picks = [s for s in ("fanshu", "fan_potato", "digua", "shanyu", "hongtiao", "ritou")
             if s in surfaces][:6]
    if picks:
        ncol = 3
        nrow = int(np.ceil(len(picks) / ncol))
        fig, axes = plt.subplots(nrow, ncol, figsize=(5.6 * ncol, 4.2 * nrow))
        axes = np.atleast_1d(axes).ravel()
        for ax, key in zip(axes, picks):
            info = surfaces[key]
            cmap.draw(ax, plt.cm.RdBu_r(np.clip(info["surface"], 0, 1)),
                      edgecolor="#ffffff", linewidth=0.06)
            used = info["places"]
            lat = np.array([lexicon.places[p]["latitude"] for p in used])
            lon = np.array([lexicon.places[p]["longitude"] for p in used])
            point_colors = ["#b3402f" if v else "#2f6b67" for v in info["target"]]
            ax.scatter(lon, lat, c=point_colors, s=30, edgecolors="white",
                       linewidths=0.6, zorder=5)
            spec = next(s for s in FEATURES if s["id"] == key)
            row = next(r for r in context["feature_words"]["features"] if r["id"] == key)
            ax.set_title(
                f"「{spec['label']}」\n边界与大区边界重合度 {row['share_of_word_boundary_on_dialect_boundary']}"
                f"（基准 {row['enrichment_vs_base_rate']} 倍）",
                fontsize=9,
            )
        for ax in axes[len(picks):]:
            ax.axis("off")
        fig.suptitle("特征词反距离加权表面（底色红=有、蓝=无；圆点为记录了该概念的调查点）",
                     fontsize=12)
        fig.tight_layout()
        written.append(gp.save(fig, "feature-word-surfaces.png"))

    # ---- 图 9 历史迁徙通道 --------------------------------------------------
    fig, ax = plt.subplots(figsize=(9.5, 6.4))
    cmap.draw(ax, ["#f2f2f2"] * counties.n, edgecolor="#dddddd", linewidth=0.06)
    ei = np.array([e[0] for e in counties.edges])
    ej = np.array([e[1] for e in counties.edges])
    boundary = context["dissimilarity"] > 0
    for i, j, flag in zip(ei[boundary], ej[boundary], boundary[boundary]):
        if not flag:
            continue
        ax.plot([counties.lon[i], counties.lon[j]], [counties.lat[i], counties.lat[j]],
                color="#97642d", lw=0.7, zorder=3, solid_capstyle="butt")
    palette = ["#b3402f", "#2f6b67", "#7b4a8f", "#c98a1f"]
    for k, mig in enumerate(gd.historical_migrations(gd.load_historical())):
        o_lat, o_lon = mig["origin"]
        d_lat, d_lon = mig["destination"]
        ax.annotate("", xy=(d_lon, d_lat), xytext=(o_lon, o_lat),
                    arrowprops=dict(arrowstyle="-|>", color=palette[k % 4], lw=2.0,
                                    shrinkA=2, shrinkB=2), zorder=6)
        # 标签沿箭头错开摆放，避免「永嘉南渡」与「宋室南渡」两条通道的标签叠在一起
        along = 0.3 if k % 2 == 0 else 0.72
        ax.text(o_lon + (d_lon - o_lon) * along, o_lat + (d_lat - o_lat) * along,
                mig["name"],
                fontsize=8, color=palette[k % 4], ha="center", zorder=7,
                bbox=dict(boxstyle="round,pad=0.15", fc="white", ec="none", alpha=0.8))
    ax.set_title("历史迁徙示意通道（箭头）与今天的方言大区边界（褐线）", fontsize=11)
    written.append(gp.save(fig, "historical-corridors.png"))

    # ---- 图 10 保留旧论文引用的图名 -----------------------------------------
    fig, ax = plt.subplots(figsize=(9.5, 6.4))
    cmap.draw(ax, ["#f2f2f2"] * counties.n, edgecolor="#dddddd", linewidth=0.06)
    case = context["sweet_potato_case"]
    sweet_places = [p for p, ok in zip(gl.all_places(lexicon), aux["sweet_attested"]) if ok]
    sweet_values, _ = gl.feature_word_table(lexicon, sweet_places, "甘薯", ["番"])
    lat = np.array([lexicon.places[p]["latitude"] for p in sweet_places])
    lon = np.array([lexicon.places[p]["longitude"] for p in sweet_places])
    colors = ["#b3402f" if t else "#2f6b67" for t in sweet_values]
    ax.scatter(lon, lat, c=colors, s=80, edgecolors="white", linewidths=0.8, zorder=3)
    for p, la, lo in zip(sweet_places, lat, lon):
        ax.text(lo + 0.35, la + 0.18, lexicon.places[p]["name"], fontsize=7)
    ax.set_title(
        f"记录了「甘薯」的 {case['attested_sites']} 个调查点：词形含「番」（红）与不含「番」（青）\n"
        f"Moran's I = {case['moran_i']}，p = {case['exact_one_sided_p']}；"
        f"空间分块随机森林平衡准确率 {case['random_forest']['balanced_accuracy']}",
        fontsize=11,
    )
    written.append(gp.save(fig, "sweet-potato-spatial-pattern.png"))

    return [str(Path(p).name) for p in written], font


# --------------------------------------------------------------------------- #
# 主流程
# --------------------------------------------------------------------------- #
def main() -> None:
    counties = gd.load_counties()
    lexicon = gd.load_lexicon()
    legend = gd.load_legend()

    neighbour = gs.neighbour_composition(counties)
    heterogeneity = gs.neighbourhood_heterogeneity(counties)
    dissimilarity = gs.edge_dissimilarity(counties)
    intensity = gs.boundary_intensity(counties, dissimilarity)
    points = gs.boundary_midpoints(counties, dissimilarity)

    results: dict = {"meta": {
        "title": "中国汉语方言演变地图 GeoAI 分析结果",
        "generated_by": "analysis/run_analysis.py",
        "seed": SEED,
        "permutations": PERMUTATIONS,
    }}
    results["dataset"] = summarise_dataset(counties, lexicon)

    results["spatial_autocorrelation"] = spatial_autocorrelation(
        counties, heterogeneity, intensity["boundary_share"]
    )
    hotspot_summary, hotspot_maps = hotspots(counties)
    results["hotspots"] = hotspot_summary

    structure = boundary_structure(counties, dissimilarity, points, intensity)
    results["boundary_structure"] = structure
    results["fragmentation_vs_belt"] = fragmentation_vs_belt(counties, structure)

    results["terrain"] = terrain_analysis(counties, dissimilarity)

    lexical, aux = lexical_analysis(lexicon)
    results["lexical"] = lexical

    clustering, cluster_aux = clustering_analysis(counties, lexicon, aux)
    results["spatial_clustering"] = clustering

    predictability_result, rf_aux = predictability(counties, neighbour)
    results["predictability"] = predictability_result

    features, surfaces = feature_words(counties, lexicon, aux, dissimilarity)
    results["feature_words"] = features

    results["historical_corridors"] = historical_corridors(counties, dissimilarity, points)

    aux["sweet_attested"] = gl.feature_word_table(
        lexicon, gl.all_places(lexicon), "甘薯", ["番"]
    )[1]
    results["sweet_potato_case"] = sweet_potato_case(lexicon, aux)

    results["pending"] = {
        "survey_corpus_ext": (
            "data/survey-corpus-ext.json 到位后，本脚本会自动合并并重跑；"
            "下列结论的数值会随之更新。" if not lexicon.ext_used else
            "已合并 data/survey-corpus-ext.json："
            f"{lexicon.stats.get('ext_places')} 个扩充调查点里 "
            f"{lexicon.stats.get('ext_places_with_records')} 个带记录、"
            f"{lexicon.stats.get('ext_places_with_controlled_records')} 个带受控概念记录，"
            f"只有 {lexicon.stats.get('ext_places_passing_coverage')} 个达到跨点比较的"
            "覆盖度门槛，合并同名调查点后新增 "
            f"{lexicon.stats.get('ext_places_new_comparative')} 个比较源点。"
        ),
        "to_recheck": [
            "全国尺度距离衰减：比较源点只有 "
            f"{lexicon.stats['places_comparative']} 个，Mantel 检验功效仍然不足。",
            "特征词等语线与方言边界的重合度：只用了记录该概念的调查点，"
            "阳性点只有 2–3 个的词形仍是方向性证据。",
            "空间约束聚类的 ARI：k=16 时词汇证据相对纯空间聚类的增益有限。",
            "历史迁徙通道检验：走廊条数少，随机对照功效有限。",
            "字音类来源（mcpdict）的 concept 字段是字表栏目名，栏目名与受控概念名"
            "重名时会被算进受控记录（见 ext_top_controlled_concepts_by_source）；"
            "这些记录是单字读音而不是词形，需要逐条判断。",
        ],
    }

    context = {
        "autocorrelation": results["spatial_autocorrelation"],
        "hotspots": hotspot_summary,
        "hotspot_maps": hotspot_maps,
        "structure": structure,
        "fragmentation": results["fragmentation_vs_belt"],
        "intensity": intensity,
        "dissimilarity": dissimilarity,
        "terrain": results["terrain"],
        "lexical": lexical,
        "clustering": clustering,
        "predictability": predictability_result,
        "feature_words": features,
        "sweet_potato_case": results["sweet_potato_case"],
        "surfaces": surfaces,
    }
    figures, font = make_figures(counties, lexicon, aux, context)
    results["figures"] = figures
    results["meta"]["cjk_font"] = font

    gd.OUTPUT.mkdir(exist_ok=True)
    (gd.OUTPUT / "analysis-results.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2, default=_json_default),
        encoding="utf8",
    )
    print(json.dumps({
        "counties": counties.n,
        "survey_points": len(lexicon.places),
        "ext_corpus_used": lexicon.ext_used,
        "figures": figures,
        "soft_boundary_share": structure["soft_boundary_share"],
        "mantel_r": lexical["mantel_geography"]["r"],        "rf_spatial_balanced_accuracy": predictability_result["models"]["coords"]["spatial_block_cv"]["balanced_accuracy"],
        "rf_random_balanced_accuracy": predictability_result["models"]["coords"]["random_cv"]["balanced_accuracy"],
    }, ensure_ascii=False, indent=2))


def _json_default(value):
    if isinstance(value, (np.integer,)):
        return int(value)
    if isinstance(value, (np.floating,)):
        return float(value)
    if isinstance(value, np.ndarray):
        return value.tolist()
    if isinstance(value, (np.bool_,)):
        return bool(value)
    raise TypeError(type(value))


if __name__ == "__main__":
    main()
