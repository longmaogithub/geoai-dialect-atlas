"""历史时期地点/政区的「现代方言祖先群」概率推断（实验脚本）。

运行方式（仓库根目录）::

    PYTHONIOENCODING=utf-8 python analysis/geoai_historical_inference.py

**只做实验，不改地图。** 本脚本只读 ``data/`` 与 ``output/geoai-cache/``，
只写下列新产物（都在 ``output/`` 下）：

* ``output/historical-inference.json``
* ``output/historical-inference-calibration.png``
* ``output/historical-inference-cv.png``
* ``output/historical-inference-divergence.png``

不写 ``data/``，不改 ``map.js``，不跑任何 ``build_*.py`` / ``verify_*.py``，
不联网（地形缓存不存在时整段跳过，不触发 ``geoai_terrain`` 的下载分支）。

 --------------------------------------------------------------------------- #
 实验要回答什么、不回答什么
 --------------------------------------------------------------------------- #
 1. 现代标签只有一种：**现代县的方言区**（``data/dialect-atlas.js``）。历史时期
    「哪一群是祖先」没有任何地面真值，所以本实验能估的只是
    ``P(今日方言区 | 位置与历史可得的特征)``，再把它按历史区域的现代县域足迹
    聚合成「今多属」的概率版本。**这不是承袭关系的证据**，与现有规则回答的是
    同一个问题（今日构成），只是把硬门槛换成校准过的概率。
 2. 历史区域上**只做与现有规则的一致性/分歧分析**。规则算出的「今多属」
    （``data/historical-modern-links.js``）从不作为训练标签，因此不存在
    「用规则训练再宣称优于规则」的循环论证。
 3. 特征按「历史时期是否可得」分三类，只有可得的那一类进历史推断模型；
    不可得的特征另建「上限模型」做对照，泄漏特征只做诊断。

 --------------------------------------------------------------------------- #
 口径
 --------------------------------------------------------------------------- #
 * 标签粒度是**方言区**（24 个），不是大区（16 个）。理由与
   ``build_historical_modern_links.py`` 第 3 条一致：官话下面有 8 个方言区，
   只写「官话」等于没写。大区概率由方言区概率按 ``area → group`` 唯一映射求和得到。
 * 训练/评估样本 = **单一方言区**的现代县（``geoai_data.Counties`` 的 2654 个有
   几何的县里筛）。多方言区县不参与训练，只在推断时被模型打分。
 * 24 个方言区里有 8 个（乡话、儋州话、军话、土话、平话、疍家话、迈话、长流土话）
   **没有任何单一方言区县**，模型学不到，概率恒为 0；这一点写进产物，不掩盖。
"""

from __future__ import annotations

import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402

from scipy.sparse import csr_matrix  # noqa: E402
from scipy.optimize import minimize_scalar  # noqa: E402
from shapely.geometry import Point, Polygon  # noqa: E402
from shapely.strtree import STRtree  # noqa: E402
from sklearn.cluster import KMeans  # noqa: E402
from sklearn.ensemble import RandomForestClassifier  # noqa: E402
from sklearn.isotonic import IsotonicRegression  # noqa: E402
from sklearn.linear_model import LogisticRegression  # noqa: E402
from sklearn.metrics import accuracy_score, balanced_accuracy_score, f1_score  # noqa: E402
from sklearn.model_selection import KFold  # noqa: E402
from sklearn.preprocessing import StandardScaler  # noqa: E402

import build_historical_modern_links as links  # noqa: E402  只读导入，不调用 main()
import geoai_data as gd  # noqa: E402
import geoai_models as gm  # noqa: E402
import geoai_plots as gp  # noqa: E402
import geoai_spatial as gs  # noqa: E402
import geoai_terrain as gt  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUTPUT = ROOT / "output"

RESULT_JSON = OUTPUT / "historical-inference.json"
PNG_CALIBRATION = "historical-inference-calibration.png"
PNG_CV = "historical-inference-cv.png"
PNG_DIVERGENCE = "historical-inference-divergence.png"

SEED = 42
BLOCKS_PRIMARY = 8
BLOCKS_SENSITIVITY = (4, 16)
RANDOM_SPLITS = 8
INNER_FOLDS = 5          # 校准用的内层空间分块数（均衡分块，见 balanced_spatial_folds）
INNER_MICRO = 2          # 每个内层折由 2 个 KMeans 微地块拼成（越大越碎、越容易泄漏）
N_ESTIMATORS = 200
MAX_TODAY = 3
TOP_DIVERGENCE = 20

# 与 build_historical_modern_links.py 保持一致的门槛（只读，不改那个文件）。
DOMINANT = links.DOMINANT
MANDARIN_DOMINANT = links.MANDARIN_DOMINANT
MANDARIN_GROUP = links.MANDARIN_GROUP

LAEA_LON0, LAEA_LAT0 = 105.0, 35.0
EARTH_R = 6371.0088


def say(text: str) -> None:
    try:
        print(text)
    except UnicodeEncodeError:
        enc = sys.stdout.encoding or "utf-8"
        print(text.encode(enc, "replace").decode(enc))


def r4(x) -> float:
    return round(float(x), 4)


# --------------------------------------------------------------------------- #
# 0. 几何小工具
# --------------------------------------------------------------------------- #
def laea_km(lon, lat, lon0=LAEA_LON0, lat0=LAEA_LAT0, radius=EARTH_R):
    """球面兰勃特等积方位投影（中心 105°E / 35°N），返回 km。

    ``historical-region-shapes.json`` 的 meta 声明它用的就是这套投影，
    这里自己实现是因为 pyproj 不可用。
    """
    lam = np.radians(np.asarray(lon, dtype=float) - lon0)
    phi = np.radians(np.asarray(lat, dtype=float))
    phi0 = math.radians(lat0)
    k = np.sqrt(2.0 / (1.0 + np.sin(phi0) * np.sin(phi)
                      + np.cos(phi0) * np.cos(phi) * np.cos(lam)))
    x = radius * k * np.cos(phi) * np.sin(lam)
    y = radius * k * (np.cos(phi0) * np.sin(phi)
                      - np.sin(phi0) * np.cos(phi) * np.cos(lam))
    return x, y


def haversine_matrix_km(lat1, lon1, lat2, lon2):
    """[n, m] 大圆距离矩阵。"""
    lat1 = np.radians(np.asarray(lat1, dtype=float))[:, None]
    lon1 = np.radians(np.asarray(lon1, dtype=float))[:, None]
    lat2 = np.radians(np.asarray(lat2, dtype=float))[None, :]
    lon2 = np.radians(np.asarray(lon2, dtype=float))[None, :]
    h = (np.sin((lat2 - lat1) / 2) ** 2
         + np.cos(lat1) * np.cos(lat2) * np.sin((lon2 - lon1) / 2) ** 2)
    return EARTH_R * 2 * np.arcsin(np.sqrt(np.clip(h, 0, 1)))


def shape_geometry(coordinates):
    """``historical-region-shapes.json`` 的 coordinates → shapely 几何。

    坐标序是 Leaflet 的 [纬度, 经度]；多部件为 ``[[环, 洞], [环]]``。
    """
    parts = []
    for part in coordinates:
        rings = []
        for ring in part:
            rings.append([(float(p[1]), float(p[0])) for p in ring])
        if not rings or len(rings[0]) < 4:
            continue
        try:
            poly = Polygon(rings[0], rings[1:])
        except (ValueError, TypeError):
            continue
        if not poly.is_empty:
            parts.append(poly)
    if not parts:
        return None
    if len(parts) == 1:
        return parts[0]
    from shapely.geometry import MultiPolygon
    return MultiPolygon([p for p in parts if p.geom_type == "Polygon"])


# --------------------------------------------------------------------------- #
# 1. 基线：复现现有「今多属」规则
# --------------------------------------------------------------------------- #
def reproduce_rule() -> dict:
    """按 ``build_historical_modern_links.build()`` 重新算一遍并与已提交产物逐条比对。

    只调用 ``build()``（纯计算，不写文件）；``main()`` 才写 ``data/``，这里不碰。
    """
    atlas = links.load_js(links.ATLAS_JS, links.ATLAS_PREFIX)
    modern = links.load_js(links.MODERN_JS, links.MODERN_PREFIX)
    years = links.load_js(links.YEARS_JS, links.YEARS_PREFIX)
    payload = links.build(atlas, modern, years)
    problems = links.validate(payload, atlas, modern)
    committed = links.load_js(links.LINKS_JS, links.LINKS_PREFIX)

    tally = Counter(item["level"] for item in payload["records"].values())
    committed_tally = Counter(item["level"] for item in committed["records"].values())
    identical = payload["records"] == committed["records"]

    units = links.county_units(modern)
    geo_level = Counter(u.get("geoLevel") for u in units)

    return {
        "atlas": atlas,
        "modern": modern,
        "payload": payload,
        "units": units,
        "report": {
            "source_script": "analysis/build_historical_modern_links.py",
            "reproduced_counts": {k: int(tally.get(k, 0)) for k in ("A", "B", "C")},
            "committed_counts": {k: int(committed_tally.get(k, 0)) for k in ("A", "B", "C")},
            "expected_counts": {"A": 4, "B": 65, "C": 89},
            "matches_expected": (tally.get("A") == 4 and tally.get("B") == 65
                                 and tally.get("C") == 89),
            "records_identical_to_committed": bool(identical),
            "validate_problems": problems,
            "criteria": {
                "scope": "atlas-data.js 里 kind=region 的 158 条文献区域；site/contact/migration/unlocated 不进表",
                "unitFilter": "dialect-atlas.js 里 precision=县级 且 geometry 有 centerLon/centerLat 的单位",
                "match": "射线法：县级单位中心点落入历史区域的 coordinates 多边形（[纬度, 经度]）；"
                         "data/historical-region-counties.json 里有显式清单的 96 条直接取清单",
                "weight": "按 units[].records 的归属记录计数，一个单位可贡献多条记录",
                "share": "首位现代方言区（area）的归属记录占比",
                "thresholds": {"dominant": DOMINANT, "mandarinDominant": MANDARIN_DOMINANT},
                "levels": links.LEVELS,
                "manual_overrides": {
                    "A": sorted(links.CONTINUITY),
                    "B_lineage": sorted(links.LINEAGE_B),
                    "never": sorted(links.NEVER),
                    "cautions": sorted(links.CAUTIONS),
                },
            },
            "unit_filter_note": {
                "rule_units": len(units),
                "geo_level_breakdown": {str(k): int(v) for k, v in geo_level.items()},
                "caveat": "规则只按 precision=='县级' 过滤，不看 geoLevel；其中 "
                          f"{geo_level.get('city', 0)} 个单位的 geoLevel 是 city（市级汇总），"
                          "与所辖县重叠，会与县级重复计数。geoai_data.Counties 按 geoLevel=='district' "
                          "过滤后是 2654 个县，比规则少这 30 个。本实验不改规则，只记录口径差异。",
            },
        },
    }


def region_footprints(atlas: dict, modern: dict) -> dict:
    """按规则同一套口径取出每个历史区域的现代县级单位清单。"""
    units = links.county_units(modern)
    probes = links.no_geometry_provinces(modern)
    county_list = {}
    if links.COUNTY_LIST_JSON.exists():
        county_list = json.loads(links.COUNTY_LIST_JSON.read_text(encoding="utf-8")) or {}

    out = {}
    for record in links.region_records(atlas):
        rid = record["id"]
        polygon = record.get("coordinates")
        listed = county_list.get(rid)
        if listed:
            wanted = set(listed)
            hit = [u for u in units if u["id"] in wanted]
            covered = []
        else:
            min_lat, max_lat, min_lon, max_lon = links.bbox(polygon)
            hit = [u for u in units
                   if min_lat <= u["geometry"]["centerLat"] <= max_lat
                   and min_lon <= u["geometry"]["centerLon"] <= max_lon
                   and links.inside(u["geometry"]["centerLat"],
                                    u["geometry"]["centerLon"], polygon)]
            covered = [p for p, (lat, lon) in probes.items()
                       if links.inside(lat, lon, polygon)]
        out[rid] = {
            "record": record,
            "ids": [u["id"] for u in hit],
            "covered": covered,
            "from_county_list": bool(listed),
        }
    return out


# --------------------------------------------------------------------------- #
# 2. 特征
# --------------------------------------------------------------------------- #
FEATURE_SPECS = [
    {
        "name": "x_km", "group": "geo", "historically_available": True,
        "description": "兰勃特等积方位投影（中心 105°E/35°N）东向坐标",
        "availability_note": "可得。历史区域自带 coordinates 多边形；但它的精度是"
                             "「跨地域示意」「政区代理示意」等手绘环，比现代县质心粗一到两个数量级。",
        "handling": "进历史推断模型",
    },
    {
        "name": "y_km", "group": "geo", "historically_available": True,
        "description": "同一投影的北向坐标",
        "availability_note": "同 x_km。",
        "handling": "进历史推断模型",
    },
    {
        "name": "river_km", "group": "terrain", "historically_available": True,
        "description": "到 Natural Earth 1:10m 主要河流中心线的最近距离（km）",
        "availability_note": "只是代理。数据是**现代**河网；大河走向两千年大体稳定，"
                             "但黄河夺淮、下游改道、平原河流变迁都会让代理失真。"
                             "本实验不重建历史河道。",
        "handling": "进历史推断模型（标注为代理，不当作历史实测）",
    },
    {
        "name": "range_km", "group": "terrain", "historically_available": True,
        "description": "到 Natural Earth 1:10m 山脉面的最近距离（km）",
        "availability_note": "代理。山体位置基本稳定，但 1:10m 的山脉面是概略范围。",
        "handling": "进历史推断模型（标注为代理）",
    },
    {
        "name": "hist_ev_km", "group": "hist_evidence", "historically_available": True,
        "description": "到最近历史文献词例点（data/historical-lexicon-points.json）的距离（km）",
        "availability_note": "可得，但口径有偏。这些点本身就是历史文献证据；"
                             "主模型用**全部时期**的 366 个点，为的是训练与推断口径一致，"
                             "因此该特征实际是「文献覆盖密度」而不是「本时期证据」。"
                             "各时期点数极不均（西汉 70 / 魏晋 19 / 南北朝 42 / 隋唐 5 / "
                             "北宋 9 / 南宋 50 / 元 0 / 明 59 / 清 112），元代为 0，"
                             "按时期重算会改变特征含义，故不做时期特化。",
        "handling": "进历史推断模型；另建去掉证据特征的对照模型看结论是否稳健",
    },
    {
        "name": "hist_ev_n100", "group": "hist_evidence", "historically_available": True,
        "description": "100 km 内的历史文献词例点个数",
        "availability_note": "同 hist_ev_km。",
        "handling": "进历史推断模型",
    },
    {
        "name": "hist_site_km", "group": "hist_evidence", "historically_available": True,
        "description": "到最近城址记录（atlas-data.js 里 kind=site 的 109 条）的距离（km）",
        "availability_note": "可得。城址是历史文献直接给出的位置，精度「城址级示意」。",
        "handling": "进历史推断模型",
    },
    {
        "name": "survey_km", "group": "modern_evidence", "historically_available": False,
        "description": "到最近「有受控词例记录的现代调查点」的距离（km）",
        "availability_note": "**不可得。** 北大 1964、刘俐李 2007 与近现代补充语料在历史时期"
                             "不存在；一个地点「被调查过」这件事是现代信息。",
        "handling": "**不进历史推断模型**；只进上限模型，用来量化「若有现代调查证据能多准」",
    },
    {
        "name": "survey_n100", "group": "modern_evidence", "historically_available": False,
        "description": "100 km 内有受控词例记录的现代调查点个数",
        "availability_note": "同 survey_km。",
        "handling": "不进历史推断模型；只进上限模型",
    },
    {
        "name": "nbr_*", "group": "nbr", "historically_available": False,
        "description": "行标准化邻接矩阵乘组成矩阵得到的邻域现代方言组成（16 维）",
        "availability_note": "**不可得。** 邻域组成要查邻居的现代标签，历史时期没有。",
        "handling": "**不进历史推断模型**；只进上限模型",
    },
    {
        "name": "admin_*", "group": "admin", "historically_available": False,
        "description": "该县落在哪些历史政区里（158 维 multi-hot，按规则同一套足迹口径）",
        "availability_note": "训练时可得（现代县可以反查它落在哪些历史区域），但**推断时退化**："
                             "被预测的对象本身就是那个政区，这个特征在推断时是常数。"
                             "而且它几乎直接编码了规则输出，用它训练再评估等于自己考自己。",
        "handling": "**不进任何推断模型**；只做泄漏诊断，用来演示随机 K 折为什么乐观",
    },
]

FEATURE_SETS = {
    "hist": ["geo", "terrain", "hist_evidence"],
    "hist_no_evidence": ["geo", "terrain"],
    "full": ["geo", "terrain", "hist_evidence", "modern_evidence", "nbr"],
    "leak": ["geo", "terrain", "hist_evidence", "admin"],
}
FEATURE_SET_LABELS = {
    "hist": "历史可得特征（推断用）",
    "hist_no_evidence": "历史可得、去掉证据特征（稳健性对照）",
    "full": "加上现代才有的特征（上限）",
    "leak": "加上所属历史政区（泄漏诊断）",
}


def build_features(counties: gd.Counties, lexicon: gd.Lexicon,
                   footprints: dict, atlas: dict) -> dict:
    """给 2654 个现代县算特征。全部是位置的函数，训练与推断口径一致。"""
    n = counties.n
    lon, lat = counties.lon, counties.lat
    x_km, y_km = laea_km(lon, lat)

    feats: dict[str, np.ndarray] = {"x_km": x_km, "y_km": y_km}

    # ---- 地形（缓存缺失就整段跳过，不联网） ------------------------------- #
    terrain = None
    if gt.CACHE_PATH.exists():
        terrain = gt.load_terrain()
    if terrain is not None:
        river_km, _ = gt.nearest_distance_km(lat, lon, terrain["rivers"])
        range_km, _ = gt.nearest_distance_km(lat, lon, terrain["ranges"])
        feats["river_km"] = river_km
        feats["range_km"] = range_km
    else:
        feats["river_km"] = np.zeros(n)
        feats["range_km"] = np.zeros(n)
    terrain_available = terrain is not None

    # ---- 历史证据点 ------------------------------------------------------- #
    points = json.loads((DATA / "historical-lexicon-points.json").read_text("utf8"))
    hp = [p for p in points["points"] if p.get("coordinates")]
    h_lat = np.array([float(p["coordinates"][0]) for p in hp])
    h_lon = np.array([float(p["coordinates"][1]) for p in hp])
    d_hist = haversine_matrix_km(lat, lon, h_lat, h_lon)
    feats["hist_ev_km"] = d_hist.min(axis=1)
    feats["hist_ev_n100"] = (d_hist <= 100.0).sum(axis=1).astype(float)

    sites = [r for era in atlas["eras"] for r in era.get("records", [])
             if r.get("kind") == "site" and r.get("coordinates")]
    s_lat = np.array([float(r["coordinates"][0]) for r in sites])
    s_lon = np.array([float(r["coordinates"][1]) for r in sites])
    feats["hist_site_km"] = haversine_matrix_km(lat, lon, s_lat, s_lon).min(axis=1)

    # ---- 现代调查点（不可得，只给上限模型） -------------------------------- #
    evidence_places = sorted({pid for (pid, _concept) in lexicon.controlled_forms})
    e_lat = np.array([float(lexicon.places[p]["latitude"]) for p in evidence_places])
    e_lon = np.array([float(lexicon.places[p]["longitude"]) for p in evidence_places])
    d_surv = haversine_matrix_km(lat, lon, e_lat, e_lon)
    feats["survey_km"] = d_surv.min(axis=1)
    feats["survey_n100"] = (d_surv <= 100.0).sum(axis=1).astype(float)

    # ---- 邻域组成（不可得，只给上限模型） ---------------------------------- #
    nbr = gs.neighbour_composition(counties)
    for k, gid in enumerate(counties.groups):
        feats[f"nbr_{gid}"] = nbr[:, k]

    # ---- 所属历史政区（泄漏诊断） ------------------------------------------ #
    county_index = {cid: i for i, cid in enumerate(counties.ids)}
    region_ids = list(footprints)
    rid_index = {rid: k for k, rid in enumerate(region_ids)}
    rows, cols = [], []
    for rid, item in footprints.items():
        for cid in item["ids"]:
            i = county_index.get(cid)
            if i is not None:
                rows.append(i)
                cols.append(rid_index[rid])
    admin = csr_matrix(
        (np.ones(len(rows)), (rows, cols)), shape=(n, len(region_ids))
    ).toarray()
    for k, rid in enumerate(region_ids):
        feats[f"admin_{rid}"] = admin[:, k]

    # 特征分组（显式列出，不靠前缀猜）
    groups_of = {
        "geo": ["x_km", "y_km"],
        "terrain": ["river_km", "range_km"],
        "hist_evidence": ["hist_ev_km", "hist_ev_n100", "hist_site_km"],
        "modern_evidence": ["survey_km", "survey_n100"],
        "nbr": [f"nbr_{gid}" for gid in counties.groups],
        "admin": [f"admin_{rid}" for rid in region_ids],
    }

    matrices = {}
    for name, wanted in FEATURE_SETS.items():
        cols = []
        for g in wanted:
            cols.extend(groups_of[g])
        matrices[name] = np.column_stack([feats[c] for c in cols])
        matrices[name + "__names"] = cols

    return {
        "feats": feats,
        "matrices": matrices,
        "terrain_available": terrain_available,
        "survey_points": evidence_places,
        "survey_lat": e_lat,
        "survey_lon": e_lon,
        "hist_points": hp,
        "hist_lat": h_lat,
        "hist_lon": h_lon,
        "sites": sites,
    }


# --------------------------------------------------------------------------- #
# 3. 标签
# --------------------------------------------------------------------------- #
def build_labels(counties: gd.Counties, modern: dict) -> dict:
    areas_by_unit = {}
    for unit in modern["units"]:
        areas_by_unit[unit["id"]] = sorted({r["area"] for r in unit.get("records", [])})

    rows = [areas_by_unit.get(cid, []) for cid in counties.ids]
    single_area = np.array([len(a) == 1 for a in rows])
    classes = sorted({a[0] for a in rows if len(a) == 1})
    class_index = {a: i for i, a in enumerate(classes)}
    y = np.array([class_index[a[0]] if len(a) == 1 else -1 for a in rows])

    all_areas = sorted({r["area"] for u in modern["units"] for r in u.get("records", [])})
    unlearnable = sorted(set(all_areas) - set(classes))

    area_group = {}
    for unit in modern["units"]:
        for rec in unit.get("records", []):
            area_group.setdefault(rec["area"], rec["groupName"])

    return {
        "rows": rows,
        "single_area": single_area,
        "classes": classes,
        "class_index": class_index,
        "y": y,
        "all_areas": all_areas,
        "unlearnable": unlearnable,
        "area_group": area_group,
        "group_of_class": np.array([area_group[a] for a in classes]),
    }


# --------------------------------------------------------------------------- #
# 4. 模型与校准
# --------------------------------------------------------------------------- #
def model_factories():
    return {
        "logreg": lambda: LogisticRegression(
            C=1.0, max_iter=3000, solver="lbfgs", random_state=SEED
        ),
        "rf": lambda: RandomForestClassifier(
            n_estimators=N_ESTIMATORS, max_features="sqrt",
            class_weight="balanced_subsample", random_state=SEED, n_jobs=-1,
        ),
    }


def aligned_proba(model, x, n_classes: int) -> np.ndarray:
    """把模型的 predict_proba 对齐到全局类别下标；训练集缺类时该列填 0。"""
    proba = model.predict_proba(x)
    out = np.zeros((len(x), n_classes))
    out[:, np.asarray(model.classes_, dtype=int)] = proba
    return out


def balanced_spatial_folds(coords, n_folds, seed=SEED, micro_per_fold=INNER_MICRO):
    """均衡的空间分块折。

    ``geoai_models.spatial_blocks`` 直接用 KMeans 切 k 块，块大小可以差到 10 倍
    （实测 3 块时是 1734 / 243 / 100）。把最小的块整体留出时，训练集只剩一小块，
    准确率会掉到接近 0，校准器因此学到「置信度越高越错」的负斜率。

    这里先切成 ``n_folds * micro_per_fold`` 个微地块，再贪心地把微地块按大小
    分配给各折。**任何一个微地块都不会被拆到两折里**，所以折与折之间仍然是
    地理隔离的；只是折的大小被拉平了。
    """
    micro = n_folds * micro_per_fold
    label = KMeans(n_clusters=micro, random_state=seed, n_init=10).fit_predict(coords)
    sizes = np.bincount(label, minlength=micro)
    order = np.argsort(-sizes)
    load = np.zeros(n_folds)
    assign = np.zeros(micro, dtype=int)
    for m in order:
        f = int(np.argmin(load))
        assign[m] = f
        load[f] += sizes[m]
    return assign[label]


def _logit(p: np.ndarray) -> np.ndarray:
    p = np.clip(np.asarray(p, dtype=float), 1e-6, 1 - 1e-6)
    return np.log(p / (1 - p))


def _normalise(p: np.ndarray) -> np.ndarray:
    p = np.clip(p, 0.0, 1.0)
    total = p.sum(axis=1, keepdims=True)
    bad = total <= 1e-12
    out = p / np.maximum(total, 1e-12)
    if bad.any():
        out[bad[:, 0]] = 1.0 / p.shape[1]
    return out


def _mask_absent(p: np.ndarray, present: np.ndarray) -> np.ndarray:
    """训练集里根本不存在的类别，概率必须恒为 0（校准不应该凭空造出质量）。"""
    out = p.copy()
    keep = np.zeros(p.shape[1], dtype=bool)
    keep[np.asarray(present, dtype=int)] = True
    out[:, ~keep] = 0.0
    return _normalise(out)


class TemperatureScaling:
    """温度缩放：log p / T 后重新 softmax。

    对所有类别用同一个单调变换，**argmax 不变**，因此不会像逐类重标定那样
    把准确率打崩。T 用内层空间分块折外预测的负对数似然最小化求出。
    """

    def __init__(self):
        self.temperature = 1.0
        self.present = None

    def fit(self, proba: np.ndarray, y: np.ndarray,
            present: np.ndarray | None = None) -> "TemperatureScaling":
        self.present = np.unique(y) if present is None else np.asarray(present)
        logp = np.log(np.clip(proba, 1e-12, 1.0))
        rows = np.arange(len(y))

        def nll(log_t: float) -> float:
            z = logp / math.exp(log_t)
            z = z - z.max(axis=1, keepdims=True)
            e = np.exp(z)
            p = e / e.sum(axis=1, keepdims=True)
            return float(-np.log(np.clip(p[rows, y], 1e-12, 1.0)).mean())

        res = minimize_scalar(nll, bounds=(-3.0, 3.0), method="bounded")
        self.temperature = float(math.exp(res.x))
        return self

    def transform(self, proba: np.ndarray) -> np.ndarray:
        logp = np.log(np.clip(proba, 1e-12, 1.0))
        z = logp / self.temperature
        z = z - z.max(axis=1, keepdims=True)
        e = np.exp(z)
        return _mask_absent(e / e.sum(axis=1, keepdims=True), self.present)


class PerClassPlatt:
    """逐类 one-vs-rest Platt 校准：logit(p_k) → 1 维逻辑回归，再按行归一化。

    护栏：若某类拟合出的斜率为负，说明基础模型在这一类上做空间外推时
    「越自信越错」，这条映射是反的。此时该类**不重标定**，保留原始概率，
    并把类名记进 ``negative_slope_classes`` 供产物如实报告。
    """

    def __init__(self, n_classes: int):
        self.n_classes = n_classes
        self.models: list = []
        self.constants: list = []
        self.identity: list[bool] = []
        self.negative_slope_classes: list[int] = []

    def fit(self, proba: np.ndarray, y: np.ndarray) -> "PerClassPlatt":
        self.models, self.constants, self.identity = [], [], []
        self.negative_slope_classes = []
        for k in range(self.n_classes):
            target = (y == k).astype(int)
            if target.sum() == 0 or target.sum() == len(target):
                self.models.append(None)
                self.constants.append(float(target.mean()))
                self.identity.append(False)
                continue
            z = _logit(proba[:, k]).reshape(-1, 1)
            lr = LogisticRegression(C=1.0, max_iter=1000, solver="lbfgs",
                                    random_state=SEED)
            lr.fit(z, target)
            if float(lr.coef_[0][0]) < 0:
                self.negative_slope_classes.append(k)
                self.models.append(None)
                self.constants.append(None)
                self.identity.append(True)
            else:
                self.models.append(lr)
                self.constants.append(None)
                self.identity.append(False)
        return self

    def transform(self, proba: np.ndarray) -> np.ndarray:
        out = np.zeros_like(proba)
        for k in range(self.n_classes):
            if self.identity[k]:
                out[:, k] = proba[:, k]
            elif self.models[k] is None:
                out[:, k] = self.constants[k]
            else:
                z = _logit(proba[:, k]).reshape(-1, 1)
                out[:, k] = self.models[k].predict_proba(z)[:, 1]
        return _normalise(out)


class PerClassIsotonic:
    """逐类 one-vs-rest 保序回归校准，再按行归一化（单调，不会反向）。"""

    def __init__(self, n_classes: int):
        self.n_classes = n_classes
        self.models: list = []
        self.constants: list = []

    def fit(self, proba: np.ndarray, y: np.ndarray) -> "PerClassIsotonic":
        self.models, self.constants = [], []
        for k in range(self.n_classes):
            target = (y == k).astype(float)
            if target.sum() == 0 or target.sum() == len(target):
                self.models.append(None)
                self.constants.append(float(target.mean()))
                continue
            iso = IsotonicRegression(y_min=0.0, y_max=1.0, out_of_bounds="clip")
            iso.fit(proba[:, k], target)
            self.models.append(iso)
            self.constants.append(None)
        return self

    def transform(self, proba: np.ndarray) -> np.ndarray:
        out = np.zeros_like(proba)
        for k in range(self.n_classes):
            if self.models[k] is None:
                out[:, k] = self.constants[k]
            else:
                out[:, k] = self.models[k].transform(proba[:, k])
        return _normalise(out)


def fit_fold(factory, x_train, y_train, coords_train, x_test, n_classes, seed=SEED):
    """训练一折，返回四套概率（未校准 / 温度 / Platt / isotonic）与内层折外概率。

    校准集来自**内层均衡空间分块**的折外预测，不用随机切分：随机切分会让校准集
    与训练集在地理上重叠，校准器会把「记住邻居」误当成「真的有把握」。

    内层折外预测里有一批样本的**真实类别在它那一折的训练集里根本不存在**，
    模型结构上不可能答对，概率恒为 0。这些样本会把负对数似然顶到天上，把温度
    推到 5 以上（实测）。校准器因此只在「可预测样本」上拟合，样本数与占比写进
    产物；折外预测矩阵本身仍然保留这些 0，用于诊断。
    """
    inner = balanced_spatial_folds(coords_train, INNER_FOLDS, seed=seed)
    oof = np.zeros((len(y_train), n_classes))
    predictable = np.zeros(len(y_train), dtype=bool)
    for b in range(INNER_FOLDS):
        tr = inner != b
        te = inner == b
        if not tr.any() or not te.any():
            continue
        model = factory()
        model.fit(x_train[tr], y_train[tr])
        present = np.asarray(model.classes_, dtype=int)
        rows = np.nonzero(te)[0]
        oof[np.ix_(rows, present)] = model.predict_proba(x_train[te])
        predictable[rows] = np.isin(y_train[te], present)

    model = factory()
    model.fit(x_train, y_train)
    raw = aligned_proba(model, x_test, n_classes)

    fit_x, fit_y = oof[predictable], y_train[predictable]
    temp = TemperatureScaling().fit(fit_x, fit_y, present=np.unique(y_train))
    platt = PerClassPlatt(n_classes).fit(fit_x, fit_y)
    iso = PerClassIsotonic(n_classes).fit(fit_x, fit_y)
    return {
        "raw": raw,
        "temperature": temp.transform(raw),
        "platt": platt.transform(raw),
        "isotonic": iso.transform(raw),
        "oof": oof,
        "temperature_value": temp.temperature,
        "platt_negative_slope_classes": platt.negative_slope_classes,
        "inner_fold_sizes": np.bincount(inner, minlength=INNER_FOLDS).tolist(),
        "inner_predictable": int(predictable.sum()),
        "inner_total": int(len(y_train)),
        "inner_oof_accuracy_predictable": float(
            (oof[predictable].argmax(axis=1) == y_train[predictable]).mean()
        ) if predictable.any() else None,
    }


# --------------------------------------------------------------------------- #
# 5. 指标
# --------------------------------------------------------------------------- #
def multiclass_brier(proba: np.ndarray, y: np.ndarray) -> float:
    onehot = np.zeros_like(proba)
    onehot[np.arange(len(y)), y] = 1.0
    return float(((proba - onehot) ** 2).sum(axis=1).mean())


def top_label_ece(proba: np.ndarray, y: np.ndarray, bins: int = 10):
    conf = proba.max(axis=1)
    correct = (proba.argmax(axis=1) == y).astype(float)
    edges = np.linspace(0.0, 1.0, bins + 1)
    ece = 0.0
    table = []
    for i in range(bins):
        lo, hi = edges[i], edges[i + 1]
        mask = (conf >= lo) & (conf <= hi) if i == 0 else (conf > lo) & (conf <= hi)
        cnt = int(mask.sum())
        if cnt == 0:
            table.append({"bin": [r4(lo), r4(hi)], "n": 0, "confidence": None,
                          "accuracy": None})
            continue
        mean_conf = float(conf[mask].mean())
        mean_acc = float(correct[mask].mean())
        ece += (cnt / len(y)) * abs(mean_acc - mean_conf)
        table.append({"bin": [r4(lo), r4(hi)], "n": cnt,
                      "confidence": r4(mean_conf), "accuracy": r4(mean_acc)})
    return float(ece), table


def metrics(proba: np.ndarray, y: np.ndarray, n_classes: int,
            train_prior: np.ndarray | None = None) -> dict:
    pred = proba.argmax(axis=1)
    out = {
        "accuracy": r4(accuracy_score(y, pred)),
        "balanced_accuracy": r4(balanced_accuracy_score(y, pred)),
        "macro_f1": r4(f1_score(y, pred, average="macro", zero_division=0)),
        "brier": r4(multiclass_brier(proba, y)),
    }
    clipped = np.clip(proba, 1e-9, 1.0)
    clipped = clipped / clipped.sum(axis=1, keepdims=True)
    out["log_loss"] = r4(float(-np.log(clipped[np.arange(len(y)), y]).mean()))
    ece, _ = top_label_ece(proba, y)
    out["ece_top_label"] = r4(ece)
    if train_prior is not None:
        base = np.tile(train_prior, (len(y), 1))
        brier_base = multiclass_brier(base, y)
        out["brier_climatology"] = r4(brier_base)
        out["brier_skill"] = r4(1.0 - out["brier"] / brier_base) if brier_base else None
    return out


CALIBRATORS = ("uncalibrated", "temperature", "platt", "isotonic")


def run_cv(x, y, coords, folds, factory, n_classes, seed=SEED):
    """跑一套折划分，返回四套概率拼成的折外矩阵。"""
    n = len(y)
    out = {name: np.zeros((n, n_classes)) for name in CALIBRATORS}
    missing_classes = []
    temperatures = []
    negative_slopes = set()
    inner_sizes = []
    inner_predictable = []
    inner_acc = []
    for held in np.unique(folds):
        train = folds != held
        test = folds == held
        if not test.any() or not train.any():
            continue
        scaler = StandardScaler().fit(x[train])
        xt = scaler.transform(x[train])
        xv = scaler.transform(x[test])
        res = fit_fold(factory, xt, y[train], coords[train], xv, n_classes, seed=seed)
        out["uncalibrated"][test] = res["raw"]
        out["temperature"][test] = res["temperature"]
        out["platt"][test] = res["platt"]
        out["isotonic"][test] = res["isotonic"]
        temperatures.append(res["temperature_value"])
        negative_slopes.update(res["platt_negative_slope_classes"])
        inner_sizes.append(res["inner_fold_sizes"])
        inner_predictable.append([res["inner_predictable"], res["inner_total"]])
        inner_acc.append(res["inner_oof_accuracy_predictable"])
        present = set(np.unique(y[train]).tolist())
        missing_classes.append(sorted(set(range(n_classes)) - present))
    return {
        "probs": out, "missing": missing_classes, "temperatures": temperatures,
        "negative_slopes": sorted(negative_slopes), "inner_sizes": inner_sizes,
        "inner_predictable": inner_predictable, "inner_acc": inner_acc,
    }


# --------------------------------------------------------------------------- #
# 6. 主流程
# --------------------------------------------------------------------------- #
def main() -> int:
    say("① 读数据（只读）")
    counties = gd.load_counties()
    lexicon = gd.load_lexicon()
    rule = reproduce_rule()
    atlas, modern = rule["atlas"], rule["modern"]
    report_rule = rule["report"]
    say(f"   规则复现：A{report_rule['reproduced_counts']['A']}"
        f"/B{report_rule['reproduced_counts']['B']}"
        f"/C{report_rule['reproduced_counts']['C']}，"
        f"与已提交产物逐条一致={report_rule['records_identical_to_committed']}")

    footprints = region_footprints(atlas, modern)
    mismatch = []
    for rid, item in footprints.items():
        expect = rule["payload"]["records"][rid]["units"]
        if len(item["ids"]) != expect:
            mismatch.append({"id": rid, "mine": len(item["ids"]), "rule": expect})
    say(f"   足迹复算：{len(footprints)} 个区域，与规则 units 字段不一致 {len(mismatch)} 个")

    labels = build_labels(counties, modern)
    classes = labels["classes"]
    n_classes = len(classes)
    train_mask = labels["single_area"]
    y = labels["y"][train_mask]
    coords = np.column_stack([counties.lon[train_mask], counties.lat[train_mask]])
    say(f"   训练样本：{int(train_mask.sum())} 个单一方言区县，{n_classes} 个方言区类")

    say("② 算特征")
    fb = build_features(counties, lexicon, footprints, atlas)
    matrices = fb["matrices"]
    say(f"   地形缓存可用={fb['terrain_available']}；"
        f"历史词例点 {len(fb['hist_points'])}、城址 {len(fb['sites'])}、"
        f"现代有证据调查点 {len(fb['survey_points'])}")

    factories = model_factories()

    # ---------------- 交叉验证 ---------------- #
    say("③ 空间分块 / 随机 K 折交叉验证")
    schemes = {
        f"spatial_{BLOCKS_PRIMARY}": gm.spatial_blocks(coords, BLOCKS_PRIMARY, seed=SEED),
    }
    for b in BLOCKS_SENSITIVITY:
        schemes[f"spatial_{b}"] = gm.spatial_blocks(coords, b, seed=SEED)
    kf = KFold(n_splits=RANDOM_SPLITS, shuffle=True, random_state=SEED)
    random_folds = np.zeros(len(y), dtype=int)
    for idx, (_, test) in enumerate(kf.split(np.zeros(len(y)))):
        random_folds[test] = idx
    schemes[f"random_{RANDOM_SPLITS}"] = random_folds

    plan = []
    sensitivity_schemes = {f"spatial_{b}" for b in BLOCKS_SENSITIVITY}
    for fs in FEATURE_SETS:
        for model_name in factories:
            for scheme in schemes:
                if scheme in sensitivity_schemes and fs in ("leak", "hist_no_evidence"):
                    continue
                plan.append((fs, model_name, scheme))

    cv_results = []
    stored = {}
    block_sizes = {name: np.bincount(f).tolist() for name, f in schemes.items()}
    for fs, model_name, scheme in plan:
        x = matrices[fs][train_mask]
        res = run_cv(x, y, coords, schemes[scheme], factories[model_name], n_classes)
        probs = res["probs"]
        prior = np.bincount(y, minlength=n_classes) / len(y)
        entry = {
            "feature_set": fs,
            "feature_set_label": FEATURE_SET_LABELS[fs],
            "model": model_name,
            "scheme": scheme,
            "n_features": int(x.shape[1]),
            "outer_fold_sizes": block_sizes[scheme],
            "inner_fold_sizes": res["inner_sizes"][0] if res["inner_sizes"] else None,
            "inner_predictable_samples": res["inner_predictable"],
            "inner_oof_accuracy_predictable": [r4(a) if a is not None else None
                                               for a in res["inner_acc"]],
            "missing_classes_in_some_fold": sorted({c for m in res["missing"] for c in m}),
            "temperature_by_fold": [r4(t) for t in res["temperatures"]],
            "platt_negative_slope_classes": [classes[k] for k in res["negative_slopes"]],
        }
        for name in CALIBRATORS:
            entry[name] = metrics(probs[name], y, n_classes, prior)
        cv_results.append(entry)
        stored[(fs, model_name, scheme)] = probs
        say(f"   {fs:18s} {model_name:7s} {scheme:11s} "
            f"acc={entry['temperature']['accuracy']:.3f} "
            f"bAcc={entry['temperature']['balanced_accuracy']:.3f} "
            f"brier={entry['temperature']['brier']:.3f} "
            f"ece={entry['temperature']['ece_top_label']:.3f} "
            f"| raw brier={entry['uncalibrated']['brier']:.3f} "
            f"ece={entry['uncalibrated']['ece_top_label']:.3f} "
            f"| T={np.mean(res['temperatures']):.2f}")

    # 可靠性曲线（主配置）
    primary_key = ("hist", "rf", f"spatial_{BLOCKS_PRIMARY}")
    primary_probs = stored[primary_key]
    reliability = {}
    for name in CALIBRATORS:
        ece, table = top_label_ece(primary_probs[name], y)
        reliability[name] = {"ece_top_label": r4(ece), "bins": table}

    # 校准到底有没有用：直接按实测数字写，不预设结论
    primary_entry = [e for e in cv_results
                     if (e["feature_set"], e["model"], e["scheme"]) == primary_key][0]
    raw_m, temp_m = primary_entry["uncalibrated"], primary_entry["temperature"]
    calib_effect = {
        "accuracy_delta": r4(temp_m["accuracy"] - raw_m["accuracy"]),
        "brier_delta": r4(temp_m["brier"] - raw_m["brier"]),
        "ece_delta": r4(temp_m["ece_top_label"] - raw_m["ece_top_label"]),
        "argmax_preserved": bool(temp_m["accuracy"] == raw_m["accuracy"]),
    }
    if calib_effect["brier_delta"] <= 0 and calib_effect["ece_delta"] <= 0:
        calib_verdict = "温度缩放在主配置上同时改善了 Brier 与 ECE。"
    elif calib_effect["brier_delta"] <= 0:
        calib_verdict = ("温度缩放在主配置上改善了 Brier，但 ECE 变差；"
                         "两者量级都小，属于「基本没有净收益」。")
    else:
        calib_verdict = ("温度缩放在主配置上让 Brier 变差，属于阴性结果："
                         "空间分块下的折外误差主要来自「整片地区没见过」，"
                         "不是「置信度虚高」，整体压平压不出新地区的相对结构。")
    if not calib_effect["argmax_preserved"]:
        calib_verdict += "注意：温度缩放理论上不改 argmax，这里准确率却变了，说明实现里"
        calib_verdict += "有按类别掩码归一化的步骤改变了排序，需要复查。"

    # ---------------- 最终模型 + 全量预测 ---------------- #
    say("④ 训练最终模型并给全部 2654 个县打分")
    x_hist_all = matrices["hist"]
    scaler = StandardScaler().fit(x_hist_all[train_mask])
    factory = factories["rf"]
    inner = balanced_spatial_folds(coords, INNER_FOLDS, seed=SEED)
    oof_inner = np.zeros((int(train_mask.sum()), n_classes))
    predictable = np.zeros(int(train_mask.sum()), dtype=bool)
    xt = scaler.transform(x_hist_all[train_mask])
    for b in range(INNER_FOLDS):
        tr, te = inner != b, inner == b
        if not tr.any() or not te.any():
            continue
        m = factory()
        m.fit(xt[tr], y[tr])
        present = np.asarray(m.classes_, dtype=int)
        rows = np.nonzero(te)[0]
        oof_inner[np.ix_(rows, present)] = m.predict_proba(xt[te])
        predictable[rows] = np.isin(y[te], present)
    final_model = factory()
    final_model.fit(xt, y)
    raw_all = aligned_proba(final_model, scaler.transform(x_hist_all), n_classes)
    temp_fit = TemperatureScaling().fit(oof_inner[predictable], y[predictable],
                                        present=np.unique(y))
    prob_all = temp_fit.transform(raw_all)
    say(f"   最终模型温度 T={temp_fit.temperature:.3f}；"
        f"内层可预测样本 {int(predictable.sum())}/{len(y)}，"
        f"折外准确率 {(oof_inner[predictable].argmax(1) == y[predictable]).mean():.3f}")

    # 无证据特征的稳健性模型
    x_noev_all = matrices["hist_no_evidence"]
    scaler2 = StandardScaler().fit(x_noev_all[train_mask])
    model2 = factory()
    model2.fit(scaler2.transform(x_noev_all[train_mask]), y)
    oof2 = np.zeros((int(train_mask.sum()), n_classes))
    predictable2 = np.zeros(int(train_mask.sum()), dtype=bool)
    xt2 = scaler2.transform(x_noev_all[train_mask])
    inner2 = balanced_spatial_folds(coords, INNER_FOLDS, seed=SEED)
    for b in range(INNER_FOLDS):
        tr, te = inner2 != b, inner2 == b
        if not tr.any() or not te.any():
            continue
        m = factory()
        m.fit(xt2[tr], y[tr])
        present = np.asarray(m.classes_, dtype=int)
        rows = np.nonzero(te)[0]
        oof2[np.ix_(rows, present)] = m.predict_proba(xt2[te])
        predictable2[rows] = np.isin(y[te], present)
    prob_all_noev = TemperatureScaling().fit(
        oof2[predictable2], y[predictable2], present=np.unique(y)
    ).transform(aligned_proba(model2, scaler2.transform(x_noev_all), n_classes))

    oof_temp = stored[primary_key]["temperature"]
    oof_full = np.full((counties.n, n_classes), np.nan)
    oof_full[train_mask] = oof_temp

    # ---------------- 历史区域聚合 ---------------- #
    say("⑤ 历史区域聚合与一致性/分歧分析")
    county_index = {cid: i for i, cid in enumerate(counties.ids)}
    units_by_id = {u["id"]: u for u in rule["units"]}
    group_names = sorted(set(labels["area_group"].values()))
    group_of_class = labels["group_of_class"]

    era_of = {}
    for era in atlas["eras"]:
        for rec in era.get("records", []):
            if rec.get("kind") == "region":
                era_of[rec["id"]] = {"eraId": era.get("id"), "eraName": era.get("name")}

    # 「不用模型」的对照口径：足迹内每个县等权、存在性归一的今日构成。
    # 有了它才能把「模型效应」和「加权口径效应」分开——模型与规则的分歧里，
    # 有多少只是因为规则按记录条数加权、模型按县等权。
    all_areas = labels["all_areas"]
    area_pos = {a: i for i, a in enumerate(all_areas)}
    eq_area = np.zeros((counties.n, len(all_areas)))
    for row_i, areas in enumerate(labels["rows"]):
        for a in areas:
            eq_area[row_i, area_pos[a]] = 1.0
    eq_area /= np.maximum(eq_area.sum(axis=1, keepdims=True), 1)
    eq_group = np.zeros((counties.n, len(group_names)))
    gpos = {g: i for i, g in enumerate(group_names)}
    for a, i in area_pos.items():
        eq_group[:, gpos[labels["area_group"][a]]] += eq_area[:, i]
    learnable_groups = sorted(set(labels["group_of_class"].tolist()))

    hist_points_by_record = Counter(p.get("historyId") for p in fb["hist_points"])
    hist_points_by_era = Counter(p.get("eraName") for p in fb["hist_points"])

    # 现代调查点落在哪个县（用县多边形），给「还需要什么证据」用
    tree = STRtree(counties.polys)
    survey_county = []
    for la, lo in zip(fb["survey_lat"], fb["survey_lon"]):
        pt = Point(float(lo), float(la))
        idx = tree.query(pt, predicate="within")
        survey_county.append(int(idx[0]) if len(idx) else None)
    survey_in_county = Counter(c for c in survey_county if c is not None)

    # shapes 几何（前端实际用的边界）→ 备选足迹
    shapes = json.loads((DATA / "historical-region-shapes.json").read_text("utf8"))
    shape_geom = {}
    shape_group = {}
    for grp in shapes["groups"]:
        for rec in grp["records"]:
            geom = shape_geometry(rec["coordinates"])
            if geom is not None:
                shape_geom[rec["id"]] = geom
                shape_group[rec["id"]] = grp["eraId"]

    region_rows = []
    for rid, item in footprints.items():
        record = item["record"]
        ids = item["ids"]
        idx = [county_index[c] for c in ids if c in county_index]
        rule_rec = rule["payload"]["records"][rid]

        # 规则口径的分布（记录条数加权）
        g_cnt, a_cnt = Counter(), Counter()
        for cid in ids:
            unit = units_by_id.get(cid)
            if unit is None:
                continue
            for rec in unit.get("records", []):
                g_cnt[rec["groupName"]] += 1
                a_cnt[rec["area"]] += 1
        total = sum(a_cnt.values())
        rule_group_share = {g: c / total for g, c in g_cnt.items()} if total else {}
        rule_area_share = {a: c / total for a, c in a_cnt.items()} if total else {}
        lead_area = max(a_cnt.items(), key=lambda kv: (-kv[1], kv[0]))[0] if a_cnt else None
        lead_share = a_cnt[lead_area] / total if total else 0.0
        lead_group = labels["area_group"].get(lead_area) if lead_area else None
        auto_level = links.grade(rid, lead_group, lead_share)

        # 模型口径：足迹内每个县等权，取校准概率的均值
        if idx:
            p_model = prob_all[idx].mean(axis=0)
            p_noev = prob_all_noev[idx].mean(axis=0)
            area_w = counties.area_km2[idx]
            p_area_w = (prob_all[idx] * area_w[:, None]).sum(axis=0) / area_w.sum()
            oof_slice = oof_full[idx]
            oof_cover = int(np.isfinite(oof_slice[:, 0]).sum())
            p_oof = (oof_slice[np.isfinite(oof_slice[:, 0])].mean(axis=0)
                     if oof_cover else np.full(n_classes, np.nan))
        else:
            p_model = np.zeros(n_classes)
            p_noev = np.zeros(n_classes)
            p_area_w = np.zeros(n_classes)
            p_oof = np.full(n_classes, np.nan)
            oof_cover = 0

        model_area_share = {classes[k]: float(p_model[k]) for k in range(n_classes)}
        model_group_share = defaultdict(float)
        for k in range(n_classes):
            model_group_share[group_of_class[k]] += float(p_model[k])
        noev_group_share = defaultdict(float)
        for k in range(n_classes):
            noev_group_share[group_of_class[k]] += float(p_noev[k])
        oof_group_share = defaultdict(float)
        if np.isfinite(p_oof).all():
            for k in range(n_classes):
                oof_group_share[group_of_class[k]] += float(p_oof[k])

        top_k = int(np.argmax(p_model))
        model_top_area = classes[top_k]
        model_top_share = float(p_model[top_k])
        model_top_group = group_of_class[top_k]
        model_auto_level = links.grade(rid, model_top_group, model_top_share)

        tvd = 0.5 * sum(
            abs(model_group_share.get(g, 0.0) - rule_group_share.get(g, 0.0))
            for g in set(model_group_share) | set(rule_group_share)
        )
        tvd_noev = 0.5 * sum(
            abs(noev_group_share.get(g, 0.0) - rule_group_share.get(g, 0.0))
            for g in set(noev_group_share) | set(rule_group_share)
        )
        tvd_oof = (0.5 * sum(
            abs(oof_group_share.get(g, 0.0) - rule_group_share.get(g, 0.0))
            for g in set(oof_group_share) | set(rule_group_share)
        ) if oof_group_share else None)

        # 不用模型的对照口径（县等权 + 存在性归一）
        if idx:
            eq = eq_group[idx].mean(axis=0)
            eq_share = {g: float(eq[gpos[g]]) for g in group_names if eq[gpos[g]] > 0}
        else:
            eq_share = {}
        tvd_eq_vs_rule = 0.5 * sum(
            abs(eq_share.get(g, 0.0) - rule_group_share.get(g, 0.0))
            for g in set(eq_share) | set(rule_group_share)
        )
        tvd_model_vs_eq = 0.5 * sum(
            abs(model_group_share.get(g, 0.0) - eq_share.get(g, 0.0))
            for g in set(model_group_share) | set(eq_share)
        )
        unlearnable_groups = sorted(set(rule_group_share) - set(learnable_groups))
        rule_mass_unlearnable = sum(rule_group_share.get(g, 0.0)
                                   for g in unlearnable_groups)

        # shapes 足迹（前端实际几何）下的模型估计
        alt = None
        geom = shape_geom.get(rid)
        if geom is not None:
            try:
                cand = tree.query(geom, predicate="intersects")
            except Exception:
                cand = []
            alt_idx = [int(i) for i in cand
                       if counties.polys[int(i)].representative_point().within(geom)]
            if alt_idx:
                p_alt = prob_all[alt_idx].mean(axis=0)
                alt_top = int(np.argmax(p_alt))
                alt = {
                    "n_counties": len(alt_idx),
                    "top_area": classes[alt_top],
                    "top_share": r4(p_alt[alt_top]),
                    "top_group": group_of_class[alt_top],
                    "shape_group": shape_group.get(rid),
                }

        region_rows.append({
            "id": rid,
            "name": record.get("name"),
            "original": record.get("original"),
            "era": era_of.get(rid, {}),
            "precision": record.get("precision"),
            "from_county_list": item["from_county_list"],
            "covered_no_geometry": item["covered"],
            "rule": {
                "level": rule_rec["level"],
                "show": rule_rec["show"],
                "label": rule_rec["label"],
                "note": rule_rec["note"],
                "modern": rule_rec["modern"],
                "share": rule_rec["share"],
                "today": rule_rec["today"],
                "units": rule_rec["units"],
                "records": rule_rec["records"],
                "auto_level": auto_level,
                "modern_group": lead_group,
                "top_groups": sorted(rule_group_share.items(),
                                     key=lambda kv: -kv[1])[:3],
                "top_areas": sorted(rule_area_share.items(),
                                    key=lambda kv: -kv[1])[:3],
            },
            "model": {
                "n_counties": len(idx),
                "has_footprint": bool(idx),
                "coverage_of_rule_units": r4(len(idx) / len(ids)) if ids else 0.0,
                "in_sample_share": (r4(float(train_mask[idx].mean()))
                                    if idx else 0.0),
                "top_area": model_top_area,
                "top_share": r4(model_top_share),
                "top_group": model_top_group,
                "auto_level": model_auto_level,
                "top_groups": sorted(model_group_share.items(),
                                     key=lambda kv: -kv[1])[:3],
                "top_areas": sorted(model_area_share.items(),
                                    key=lambda kv: -kv[1])[:3],
                "area_weighted_top_area": classes[int(np.argmax(p_area_w))],
            },
            "divergence": {
                "tvd_group": r4(tvd),
                "tvd_group_no_evidence": r4(tvd_noev),
                "tvd_group_oof": r4(tvd_oof) if tvd_oof is not None else None,
                "tvd_equal_weight_vs_rule": r4(tvd_eq_vs_rule),
                "tvd_model_vs_equal_weight": r4(tvd_model_vs_eq),
                "rule_mass_on_unlearnable_groups": r4(rule_mass_unlearnable),
                "unlearnable_groups_in_rule": unlearnable_groups,
                "top_group_disagree": bool(lead_group != model_top_group),
                "auto_level_disagree": bool(auto_level != model_auto_level),
                "level_disagree": bool(rule_rec["level"] != model_auto_level
                                       and not (rule_rec["level"] == "A"
                                                and model_auto_level == "B")),
            },
            "equal_weight_baseline": {
                "top_groups": sorted(eq_share.items(), key=lambda kv: -kv[1])[:3],
                "top_group": (max(eq_share.items(), key=lambda kv: -kv[1])[0]
                              if eq_share else None),
            },
            "robustness": {
                "no_evidence_top_group": group_of_class[int(np.argmax(p_noev))],
                "oof_cover": oof_cover,
                "oof_top_area": (classes[int(np.argmax(p_oof))]
                                 if np.isfinite(p_oof).all() else None),
                "shape_footprint": alt,
            },
            "evidence": {
                "own_evidence_points": int(hist_points_by_record.get(rid, 0)),
                "era_evidence_points": int(hist_points_by_era.get(
                    era_of.get(rid, {}).get("eraName"), 0)),
                "survey_points_in_footprint": int(
                    sum(survey_in_county.get(i, 0) for i in idx)),
            },
        })

    # ---------------- 分歧清单 ---------------- #
    for row in region_rows:
        row["reading"] = read_divergence(row, labels)
    # 模型足迹为空的区域不是「分歧」，模型根本没有开口；单独列出，不占 top20 名额。
    no_footprint = [r for r in region_rows if not r["model"]["has_footprint"]]
    compared = [r for r in region_rows if r["model"]["has_footprint"]]
    if not compared:
        raise SystemExit("没有任何历史区域落在有几何的现代县里，无法做一致性分析。")
    ranked = sorted((r for r in region_rows if r["model"]["has_footprint"]),
                    key=lambda r: -r["divergence"]["tvd_group"])
    top = ranked[:TOP_DIVERGENCE]

    summary = {
        "regions": len(region_rows),
        "no_model_footprint": len(no_footprint),
        "compared_regions": len(region_rows) - len(no_footprint),
        "compared_note": "下面所有一致性/分歧统计只算模型足迹非空的区域；"
                         "足迹为空的区域模型没有开口，不计入一致或分歧。",
        "rule_levels": Counter(r["rule"]["level"] for r in region_rows),
        "model_auto_levels": Counter(r["model"]["auto_level"] for r in region_rows),
        "top_group_agree": sum(1 for r in compared
                               if not r["divergence"]["top_group_disagree"]),
        "top_group_disagree": sum(1 for r in compared
                                  if r["divergence"]["top_group_disagree"]),
        "auto_level_agree": sum(1 for r in compared
                                if not r["divergence"]["auto_level_disagree"]),
        "auto_level_disagree": sum(1 for r in compared
                                   if r["divergence"]["auto_level_disagree"]),
        "tvd_mean": r4(np.mean([r["divergence"]["tvd_group"] for r in compared])),
        "tvd_median": r4(np.median([r["divergence"]["tvd_group"] for r in compared])),
        "tvd_p90": r4(np.percentile([r["divergence"]["tvd_group"] for r in compared], 90)),
        "tvd_max": r4(max(r["divergence"]["tvd_group"] for r in compared)),
        "no_evidence_top_group_changed": sum(
            1 for r in compared
            if r["robustness"]["no_evidence_top_group"] != r["model"]["top_group"]),
        "shape_footprint_top_group_changed": sum(
            1 for r in compared
            if r["robustness"]["shape_footprint"]
            and r["robustness"]["shape_footprint"]["top_group"] != r["model"]["top_group"]),
        # 等权对照：不用模型、只把规则命中的同一批县按「县等权 + 存在性归一」重算，
        # 用来区分「口径差异」与「模型真的学到了别的东西」。
        "tvd_equal_weight_vs_rule_mean": r4(np.mean(
            [r["divergence"]["tvd_equal_weight_vs_rule"] for r in compared])),
        "tvd_model_vs_equal_weight_mean": r4(np.mean(
            [r["divergence"]["tvd_model_vs_equal_weight"] for r in compared])),
        "tvd_model_vs_equal_weight_median": r4(np.median(
            [r["divergence"]["tvd_model_vs_equal_weight"] for r in compared])),
        "equal_weight_top_group_same_as_model": sum(
            1 for r in compared
            if r["equal_weight_baseline"]["top_group"] == r["model"]["top_group"]),
        "equal_weight_top_group_same_as_rule": sum(
            1 for r in compared
            if r["equal_weight_baseline"]["top_group"] == r["rule"]["modern_group"]),
        "model_adds_little_over_equal_weight": sum(
            1 for r in compared
            if r["divergence"]["tvd_model_vs_equal_weight"] < 0.10),
        "regions_with_rule_mass_on_unlearnable_groups": sum(
            1 for r in compared
            if r["divergence"]["rule_mass_on_unlearnable_groups"] > 0),
        "rule_mass_on_unlearnable_groups_mean": r4(np.mean(
            [r["divergence"]["rule_mass_on_unlearnable_groups"] for r in compared])),
    }

    # 落地门槛：只有模型相对「不建模的等权对照」确实带来新信息、且折外首位稳定，
    # 才允许把概率显示到地图上；C 档（show=false）一律不显示。
    for r in region_rows:
        n_ok = bool(r["model"]["n_counties"] >= 5)
        adds = bool(r["divergence"]["tvd_model_vs_equal_weight"] >= 0.10)
        stable = bool(r["robustness"]["oof_top_area"] == r["model"]["top_area"])
        not_c = bool(r["rule"]["level"] != "C")
        r["landing_gate"] = {
            "pass": bool(n_ok and adds and stable and not_c),
            "n_counties_ok": n_ok,
            "adds_over_equal_weight": adds,
            "oof_top_area_stable": stable,
            "not_c_level": not_c,
        }
    n_gate = sum(1 for r in compared if r["landing_gate"]["pass"])
    summary["landing_gate_pass"] = n_gate

    # 落地建议：按实测数字写，不预设结论。
    n_adds = summary["model_adds_little_over_equal_weight"]
    if n_gate == 0:
        landing_recommendation = (
            f"不建议落地。{summary['compared_regions']} 个可比较的历史区域里"
            f"没有任何一个同时通过「足迹 ≥5 县 / 模型比等权对照多出信息 / "
            f"折外首位稳定 / 非 C 档」四道门槛"
            f"（其中 {n_adds} 个区域模型与等权对照的距离 <0.10）。"
            f"现有「今多属」规则保持原样，output/ 里的 JSON 与三张图作为离线参考即可。")
    else:
        landing_recommendation = (
            f"可以只做实验性落地：{summary['compared_regions']} 个可比较区域中有 "
            f"{n_gate} 个通过「足迹 ≥5 县 / 模型比等权对照多出信息 / 折外首位稳定 / "
            f"非 C 档」四道门槛，另有 {n_adds} 个区域模型相对不建模的等权对照"
            f"没有带来新信息。建议只在通过门槛的区域弹窗里追加一行「模型概率（实验）」，"
            f"地图标签与「今多属」原文一律不动；未通过的区域仍只显示规则结果。")

    # ---------------- 写产物 ---------------- #
    say("⑥ 写产物")
    gp.configure_fonts()
    write_calibration_png(reliability, stored, y, n_classes)
    write_cv_png(cv_results)
    write_divergence_png(top)

    result = {
        "meta": {
            "generator": "analysis/geoai_historical_inference.py",
            "seed": SEED,
            "inputs": [
                "data/dialect-atlas.js（现代县级归属，唯一标签来源）",
                "data/county-geometry.json（县界）",
                "data/atlas-data.js（158 条 kind=region + 109 条 kind=site）",
                "data/historical-region-shapes.json（前端实际几何，备选足迹）",
                "data/historical-region-counties.json（96 条显式县清单）",
                "data/historical-modern-links.js（现有规则结果，只用于一致性/分歧分析）",
                "data/historical-lexicon-points.json（历史文献词例点）",
                "data/lexicon-records.json + data/survey-supplement.json + "
                "data/survey-corpus-ext.json（现代调查点）",
                "output/geoai-cache/naturalearth-china.json（地形）",
            ],
            "writes": ["output/historical-inference.json",
                       f"output/{PNG_CALIBRATION}", f"output/{PNG_CV}",
                       f"output/{PNG_DIVERGENCE}"],
            "what_this_is_not": [
                "不是承袭关系的证据：模型估的是 P(今日方言区 | 位置与历史可得特征)，"
                "与现有规则回答同一个问题（今日构成），只是把硬门槛换成校准概率。",
                "历史区域上没有地面真值，因此只做与规则的一致性/分歧分析；"
                "规则输出从未作为训练标签。",
                "模型与规则同源（都从现代县标签出发），分歧主要反映口径差异，"
                "不是独立证据。",
            ],
        },
        "baseline_rule": report_rule,
        "labels": {
            "level": "方言区（area）",
            "n_classes": n_classes,
            "classes": classes,
            "class_to_group": {a: labels["area_group"][a] for a in classes},
            "unlearnable_areas": labels["unlearnable"],
            "unlearnable_reason": "这些方言区没有任何单一方言区县，无法作为监督标签，"
                                  "模型对它们的概率恒为 0。",
            "learnable_groups": learnable_groups,
            "unlearnable_groups": sorted(set(labels["area_group"].values())
                                         - set(learnable_groups)),
            "unlearnable_group_note": "这 8 个方言区里有些同属一个大区，"
                                      "所以不可学的大区数少于 8；"
                                      "分歧清单里 divergence.rule_mass_on_unlearnable_groups "
                                      "记录的就是规则有多少记录落在这些大区上。",
            "training_counties": int(train_mask.sum()),
            "multi_area_counties": int((~train_mask).sum()),
            "class_counts": {classes[k]: int((y == k).sum()) for k in range(n_classes)},
        },
        "features": {
            "specs": FEATURE_SPECS,
            "sets": {k: {"groups": v, "label": FEATURE_SET_LABELS[k],
                         "columns": matrices[k + "__names"]}
                     for k, v in FEATURE_SETS.items()},
            "terrain_cache_available": fb["terrain_available"],
            "evidence_point_counts": {
                "historical_lexicon_points": len(fb["hist_points"]),
                "historical_sites": len(fb["sites"]),
                "modern_survey_points_with_controlled_records": len(fb["survey_points"]),
                "modern_survey_points_passing_coverage": len(lexicon.comparative_places),
                "historical_points_by_era": dict(hist_points_by_era),
            },
        },
        "cv": {
            "target": "单一方言区县的现代方言区",
            "n": int(len(y)),
            "schemes": {
                f"spatial_{BLOCKS_PRIMARY}": "主评估：KMeans 把坐标切成 8 个连续地块",
                **{f"spatial_{b}": f"敏感性：{b} 块" for b in BLOCKS_SENSITIVITY},
                f"random_{RANDOM_SPLITS}": "对照：随机 K 折（乐观）",
            },
            "why_random_cv_is_optimistic": [
                "方言大区在空间上高度自相关：随机 K 折把一个县留出时，它的邻居"
                "（同一大区、几乎同一套特征）几乎一定还在训练集里，模型只要"
                "「记住这一带是什么」就能答对，衡量的是插值而不是外推。",
                "特征里最有用的是坐标与邻域组成，两者都是强空间变量；随机折下"
                "它们等同于目标变量的平滑版本，泄漏是结构性的，不是偶然的。",
                "空间分块把训练与测试在地理上切开，测试折里的县在训练集里没有"
                "邻居，衡量的是「外推到一片没见过的地区」，这正是历史区域推断"
                "真正要面对的情形。",
                "leak 特征集（所属历史政区）是这个效应最直接的演示：它在随机折下"
                "几乎等于把规则答案抄一遍，在空间分块下却毫无用处。",
            ],
            "calibration": {
                "method": "内层均衡空间分块（5 折，每折由 2 个 KMeans 微地块拼成，"
                          "微地块不跨折）折外预测上拟合校准器",
                "fit_sample_restriction": "只在内层「可预测」样本上拟合：某个内层折的"
                                          "训练集里根本没有出现过的类别，其折外预测恒为 0，"
                                          "属于结构性不可能事件，把它算进 NLL 会把温度推到"
                                          "极大值、把概率抹平。predictable 掩码 = "
                                          "真值类别在该内层折训练集里出现过。"
                                          "温度缩放的变换掩码仍覆盖外层训练集的全部类别。",
                "temperature": "温度缩放：log p / T 后重新 softmax；对所有类别同一个单调"
                               "变换，argmax 不变。T 用内层折外负对数似然最小化求出。"
                               "**主校准器，事先指定。**",
                "platt": "逐类 one-vs-rest：logit(p_k) → 1 维逻辑回归，按行归一化；"
                         "斜率为负的类不重标定、保留原始概率（见 platt_negative_slope_classes）",
                "isotonic": "逐类 one-vs-rest 保序回归，按行归一化",
                "why_temperature_is_primary": "逐类重标定在空间分块折外预测上会学出"
                                              "负斜率或平坦映射，把准确率打崩；温度缩放"
                                              "单调且逐类同一，不会改变排序。实测对比见 cv.results。",
            },
            "results": cv_results,
        },
        "calibration": {
            "primary_config": {"feature_set": "hist", "model": "rf",
                               "scheme": f"spatial_{BLOCKS_PRIMARY}"},
            "reliability_top_label": reliability,
            "effect_vs_uncalibrated": calib_effect,
            "verdict": calib_verdict,
            "final_model": {
                "temperature": r4(temp_fit.temperature),
                "inner_predictable_samples": int(predictable.sum()),
                "inner_total_samples": int(len(y)),
                "inner_oof_accuracy_predictable": r4(float(
                    (oof_inner[predictable].argmax(1) == y[predictable]).mean())),
                "note": "最终模型用的温度与 CV 里逐折的温度不同口径（这里是对全部训练样本"
                        "做一次内层 5 折折外拟合），所以两者数值不可直接比较。",
            },
            "how_to_read_these_probabilities": "按「排序可用、量级偏保守」来读；"
                                              "不要当成精确频率，也不要用它替代规则。",
        },
        "historical_regions": {
            "summary": {k: (dict(v) if isinstance(v, Counter) else v)
                        for k, v in summary.items()},
            "aggregation": "足迹内每个现代县等权，取校准概率的均值；"
                           "规则按归属记录条数加权，两者口径不同。"
                           "注意：足迹里绝大部分县在训练集内（见 model.in_sample_share），"
                           "所以这个均值接近「按县等权重算的今日构成」，"
                           "不是独立证据；外推口径的估计见 divergence.tvd_group_oof。"
                           "为此另设一个不建模的对照（equal_weight_baseline）："
                           "把同一批县按「县等权 + 多方言县存在性归一」直接数出来，"
                           "再与规则比（divergence.tvd_equal_weight_vs_rule），"
                           "并与模型比（divergence.tvd_model_vs_equal_weight）。"
                           "模型与这个对照的距离很小，就说明分歧来自加权口径"
                           "而不是模型学到了新东西。",
            "footprint_mismatch_vs_rule": mismatch,
            "records": region_rows,
        },
        "divergence_top20": top,
        "divergence_ranking_note": "只对模型足迹非空的区域排序；足迹为空的区域"
                                   "（模型没有开口，不构成分歧）单列在 "
                                   "no_model_footprint_regions。",
        "no_model_footprint_regions": [
            {"id": r["id"], "name": r["name"], "era": r["era"].get("eraName"),
             "rule_level": r["rule"]["level"], "rule_modern": r["rule"]["modern"],
             "rule_units": r["rule"]["units"],
             "why": "规则命中的现代单位都不在有几何的 2654 个县里（"
                    "county-geometry.json 未覆盖），模型无法给概率。"}
            for r in no_footprint
        ],
        "landing_plan": {
            "note": "只写方案，本次不改任何文件；下面每一条都指向具体文件与具体位置。",
            "recommendation": landing_recommendation,
            "new_file": "data/historical-modern-probs.js（window.HISTORICAL_MODERN_PROBS = "
                        "{meta:{...}, regions:{id:{...}}}）。每个 region 只放："
                        "top（[{area, p}] 前 3 个方言区）、topGroup、nCounties、"
                        "tvdVsRule、tvdVsEqualWeight、verdict、"
                        "uncoveredGroups（模型恒为 0 的大区，界面必须标注）。"
                        "生成方式：给本脚本加一个 --write-links 分支，只写这一个新文件，"
                        "不碰 data/historical-modern-links.js。",
            "index_html": "在 data/historical-modern-links.js 之后加一行 "
                          "<script src=\"data/historical-modern-probs.js\"></script>。",
            "map_js": "改 map.js 的 modernLink()（约 269 行）与 inspectHistory()（约 2459 行）："
                      "保持「今多属」原文与 map-label-modern 标签一字不动，"
                      "只在弹窗 dl 里追加一行「模型概率（实验）」，"
                      "并在 modernLink 返回值里多带一个 probs 字段。"
                      "地图标签不改，避免撑宽区域名。",
            "gate": "只有同时满足下面条件才在弹窗里显示模型概率，否则不显示："
                    "① model.n_counties ≥ 5；"
                    "② divergence.tvd_model_vs_equal_weight ≥ 0.10"
                    "（模型相对「不建模的等权对照」确实带来了新信息）；"
                    "③ robustness.oof_top_area == model.top_area（空间分块折外首位一致）；"
                    "④ 该记录不是 C 档（show=false 的不加注）。"
                    "不满足时只显示现有「今多属」，并在 meta 里写明未通过门槛的原因。",
            "risk": [
                "map.js 是 204 KB 手写文件，改 modernLink 的返回结构会影响 "
                "inspectHistory 与标签两处；tests/ 下有 verify_map.py / verify_history.py "
                "等截图与断言脚本，改前必须先跑一遍基线。",
                "C 档记录现在 show=false、不加注；模型概率若对 C 档也显示，"
                "会与「今日分散不加注」的口径冲突。",
                f"模型对 {len(labels['unlearnable'])} 个方言区恒为 0，"
                "界面上写概率时必须注明「未覆盖方言区」，否则读者会把 0 读成「不是」。",
                "区域足迹里大部分县在训练集内（见 model.in_sample_share），"
                "弹窗里必须写明这是「按县等权重算的今日构成」的模型版本，"
                "不是独立于现代标签的新证据。",
                "本次实验的空间分块准确率远低于随机折（见 cv.results），"
                "若界面不写这一点，读者会高估概率的可靠性。",
            ],
            "fallback": "把 index.html 里新增的 script 行删掉即可完全回退；"
                        "map.js 的改动是追加式的，不改任何现有字符串。"
                        "更保守的回退：连 map.js 都不改，只保留 output/ 里的 JSON 与图，"
                        "作为离线参考。",
        },
    }

    RESULT_JSON.write_text(
        json.dumps(result, ensure_ascii=False, indent=1), encoding="utf8"
    )
    say(f"   写出 {RESULT_JSON.relative_to(ROOT)}（{RESULT_JSON.stat().st_size} 字节）")

    say("")
    say("=== 小结 ===")
    say(f"规则复现 A/B/C = {report_rule['reproduced_counts']}，"
        f"与已提交产物一致={report_rule['records_identical_to_committed']}")
    for fs in ("hist", "hist_no_evidence", "full", "leak"):
        for model_name in factories:
            for scheme in (f"spatial_{BLOCKS_PRIMARY}", f"random_{RANDOM_SPLITS}"):
                hit = [e for e in cv_results
                       if e["feature_set"] == fs and e["model"] == model_name
                       and e["scheme"] == scheme]
                if not hit:
                    continue
                e = hit[0]
                say(f"  {fs:18s} {model_name:7s} {scheme:11s} "
                    f"acc {e['temperature']['accuracy']:.3f} / "
                    f"bAcc {e['temperature']['balanced_accuracy']:.3f} / "
                    f"brier {e['temperature']['brier']:.3f} / "
                    f"ece {e['temperature']['ece_top_label']:.3f}")
    say(f"历史区域 {summary['regions']} 个，其中模型足迹为空 "
        f"{summary['no_model_footprint']} 个（不计入下面的一致/分歧统计）；"
        f"可比较 {summary['compared_regions']} 个："
        f"首位大区一致 {summary['top_group_agree']}、"
        f"分歧 {summary['top_group_disagree']}；"
        f"自动定级一致 {summary['auto_level_agree']}、分歧 {summary['auto_level_disagree']}；"
        f"TVD 均值 {summary['tvd_mean']}、中位 {summary['tvd_median']}、"
        f"P90 {summary['tvd_p90']}、最大 {summary['tvd_max']}")
    say(f"去掉证据特征后首位大区改变 {summary['no_evidence_top_group_changed']} 个；"
        f"换成前端几何足迹后改变 {summary['shape_footprint_top_group_changed']} 个")
    say(f"等权对照（不建模）：与规则距离均值 {summary['tvd_equal_weight_vs_rule_mean']}；"
        f"模型与等权对照距离均值 {summary['tvd_model_vs_equal_weight_mean']}"
        f"（中位 {summary['tvd_model_vs_equal_weight_median']}），"
        f"{summary['model_adds_little_over_equal_weight']} 个区域模型相对等权对照"
        f"几乎没带来新信息；{summary['regions_with_rule_mass_on_unlearnable_groups']} 个区域"
        f"规则有记录落在模型学不到的大区上（平均占比 "
        f"{summary['rule_mass_on_unlearnable_groups_mean']}）")
    say("分歧最大的 5 条：")
    for row in top[:5]:
        say(f"  {row['id']:24s} {row['name']:10s} TVD={row['divergence']['tvd_group']:.3f} "
            f"规则[{row['rule']['level']}] {row['rule']['modern']} {row['rule']['share']} "
            f"| 模型 {row['model']['top_area']} {row['model']['top_share']} "
            f"| 等权 {row['equal_weight_baseline']['top_group']} "
            f"| {row['reading']['verdict']}")
    say(f"落地门槛通过 {summary['landing_gate_pass']}/{summary['regions']} 个区域")
    say(f"落地建议：{landing_recommendation}")
    return 0


# --------------------------------------------------------------------------- #
# 7. 分歧解读
# --------------------------------------------------------------------------- #
def read_divergence(row: dict, labels: dict) -> dict:
    """把一条分歧写成「两边各说了什么 / 我判断哪个更可能 / 还需要什么证据」。

    判断只依据本仓库里的数据与口径，不引入外部史料结论；拿不准的一律写「需要人工」。
    """
    rule = row["rule"]
    model = row["model"]
    div = row["divergence"]
    ev = row["evidence"]
    eq = row["equal_weight_baseline"]

    rule_says = (
        f"规则（{rule['level']} 档）按归属记录条数统计，{rule['units']} 个现代单位、"
        f"{rule['records']} 条记录，首位方言区「{rule['modern']}」占 {rule['share']:.3f}"
        + ("，加注「" + rule["label"] + "」" if rule["show"] else "，不加注")
        + "。"
    )
    top_groups = "、".join(f"{g} {s:.2f}" for g, s in model["top_groups"])
    if model["n_counties"] == 0:
        model_says = ("模型足迹为空：规则命中的现代单位都不在有几何的 2654 个县里，"
                      "模型无法给出概率。")
    else:
        eq_top = eq["top_group"] or "（无）"
        model_says = (
            f"模型对足迹内 {model['n_counties']} 个现代县等权平均，首位方言区"
            f"「{model['top_area']}」概率 {model['top_share']:.3f}，"
            f"大区层面 {top_groups or '（无）'}。"
            f"不用模型、只把同一批县按等权+存在性归一重算，首位大区是「{eq_top}」；"
            f"模型与这个对照口径的距离 {div['tvd_model_vs_equal_weight']:.3f}，"
            f"该对照与规则的距离 {div['tvd_equal_weight_vs_rule']:.3f}。"
        )

    reasons = []
    verdict = "需要人工"
    if model["n_counties"] == 0:
        verdict = "规则更可能"
        reasons.append("模型足迹为空（该区域的现代单位都不在有几何的 2654 个县里），"
                       "模型无法判断，只能采信规则。")
    elif rule["units"] < 5:
        verdict = "需要人工"
        reasons.append(f"规则只命中 {rule['units']} 个现代单位，样本太少，"
                       "首位占比对个别县非常敏感。")
    elif not div["top_group_disagree"]:
        verdict = "规则更可能（仅口径差异）"
        reasons.append("两边首位大区相同，分歧只来自加权口径："
                       "规则按归属记录条数计数（官话有 8 个方言区，一个县常登记多条官话记录，"
                       "会被系统性放大），模型按县等权并对多方言县做存在性归一。"
                       "地图上显示的「今多属」应继续以规则为准。")
    elif div["tvd_model_vs_equal_weight"] < 0.10:
        verdict = "规则更可能（模型没有新信息）"
        reasons.append("模型分布与「不用模型、只把同一批县等权重算」的对照口径"
                       f"几乎重合（距离 {div['tvd_model_vs_equal_weight']:.3f}），"
                       "说明这条分歧是加权口径造成的，不是模型学到了新东西。")
    else:
        rule_lead_group = rule.get("modern_group") or labels["area_group"].get(rule["modern"])
        if rule_lead_group == MANDARIN_GROUP and model["top_group"] != MANDARIN_GROUP:
            verdict = "模型更可能"
            reasons.append("规则首位是官话下面的方言区，而官话有 8 个方言区，"
                           "记录条数加权会把它放大；模型按县等权后首位落到非官话大区。"
                           "这类分歧多半是加权口径造成的，不是模型发现了新证据。")
        elif model["top_share"] < 0.45:
            verdict = "两边都不够"
            reasons.append(f"模型首位概率只有 {model['top_share']:.2f}，"
                           "说明这片地方在历史可得的特征下本来就说不清是哪一个方言区；"
                           "规则若因此加注，理由不充分。")
        else:
            verdict = "需要人工"
            reasons.append("两边首位大区不同，且模型并不特别犹豫，属于实质分歧。")

    if div["rule_mass_on_unlearnable_groups"] > 0:
        names = "、".join(div.get("unlearnable_groups_in_rule") or [])
        reasons.append(f"规则有 {div['rule_mass_on_unlearnable_groups']:.2f} 的记录落在"
                       f"模型学不到的大区（{names}）上，模型在这些大区上概率恒为 0，"
                       "这部分分歧是结构性缺口，不是模型判断。")
    if div["tvd_group_no_evidence"] is not None and abs(
            div["tvd_group_no_evidence"] - div["tvd_group"]) > 0.15:
        reasons.append("去掉历史证据点特征后分歧大小明显变化，"
                       "说明这条结论对「文献覆盖密度」这一特征敏感，稳健性差。")
    if row["robustness"]["shape_footprint"] and \
            row["robustness"]["shape_footprint"]["top_group"] != model["top_group"]:
        reasons.append("换成前端实际画的那块几何（historical-region-shapes.json）后"
                       "模型首位大区就变了，说明结果对足迹边界敏感。")
    if row["robustness"]["oof_top_area"] and \
            row["robustness"]["oof_top_area"] != model["top_area"]:
        reasons.append("空间分块折外预测与全量模型的首位方言区不同，"
                       "说明这块地方离开训练样本就外推不稳。")
    if model["in_sample_share"] > 0.9:
        reasons.append(f"足迹里 {model['in_sample_share']:.0%} 的县在训练集内，"
                       "模型这一条估计接近样本内重述，外推口径见 divergence.tvd_group_oof。")

    evidence_needed = []
    if ev["survey_points_in_footprint"] == 0:
        evidence_needed.append("足迹内没有任何有受控词例记录的现代调查点，"
                               "需要先补县级方言调查或方言志才能定今日构成。")
    else:
        evidence_needed.append(f"足迹内已有 {ev['survey_points_in_footprint']} 个"
                               "有受控词例记录的现代调查点，可先核对它们的大区归属。")
    if ev["own_evidence_points"] == 0:
        evidence_needed.append("该区域自身没有历史文献词例点"
                               "（historical-lexicon-points.json 里 historyId 对不上），"
                               "需要该时期的原始文献词例才能讨论承袭。")
    else:
        evidence_needed.append(f"该区域自身有 {ev['own_evidence_points']} 条历史文献词例点，"
                               "先核对这些词例的地域限定与本区域边界是否一致。")
    if div["top_group_disagree"]:
        evidence_needed.append("需要在两个候选方言区的交界带补现代调查点，"
                               "并核对区域多边形的手绘精度（"
                               + str(row["precision"]) + "）。")

    return {
        "rule_says": rule_says,
        "model_says": model_says,
        "verdict": verdict,
        "reasons": reasons,
        "evidence_needed": evidence_needed,
    }


# --------------------------------------------------------------------------- #
# 8. 图
# --------------------------------------------------------------------------- #
def write_calibration_png(reliability: dict, stored: dict, y, n_classes: int) -> None:
    fig, axes = plt.subplots(1, 2, figsize=(11.2, 4.8))
    configs = [("hist", "rf"), ("hist", "logreg")]
    colors = {"uncalibrated": "#9a9a9a", "temperature": "#b3402f",
              "platt": "#2f6b67", "isotonic": "#8a6aa8"}
    for ax, (fs, model_name) in zip(axes, configs):
        key = (fs, model_name, f"spatial_{BLOCKS_PRIMARY}")
        if key not in stored:
            ax.axis("off")
            continue
        probs = stored[key]
        for name in CALIBRATORS:
            proba = probs[name]
            ece, table = top_label_ece(proba, y)
            xs = [b["confidence"] for b in table if b["n"]]
            ys = [b["accuracy"] for b in table if b["n"]]
            ax.plot(xs, ys, "o-", color=colors[name], markersize=4,
                    label=f"{name}（ECE {ece:.3f}）")
        ax.plot([0, 1], [0, 1], "--", color="#555555", linewidth=1)
        ax.set_xlim(0, 1)
        ax.set_ylim(0, 1)
        ax.set_xlabel("模型给出的最高概率")
        ax.set_ylabel("实际命中率")
        ax.set_title(f"{FEATURE_SET_LABELS[fs]} · {model_name} · 空间 {BLOCKS_PRIMARY} 块",
                     fontsize=10)
        ax.legend(fontsize=8, loc="upper left")
        ax.grid(alpha=0.25)
    fig.suptitle("可靠性曲线（最高概率分箱，10 箱；空间分块折外）", fontsize=12)
    fig.tight_layout()
    fig.savefig(OUTPUT / PNG_CALIBRATION, dpi=170, bbox_inches="tight",
                facecolor="white")
    plt.close(fig)
    say(f"   写出 output/{PNG_CALIBRATION}")


def write_cv_png(cv_results: list[dict]) -> None:
    order = [("hist", "logreg"), ("hist", "rf"), ("full", "logreg"), ("full", "rf"),
             ("hist_no_evidence", "rf"), ("leak", "rf")]
    schemes = [f"spatial_{BLOCKS_PRIMARY}", f"random_{RANDOM_SPLITS}"]
    labels, spatial, random = [], [], []
    for fs, model_name in order:
        e_sp = [e for e in cv_results if e["feature_set"] == fs
                and e["model"] == model_name and e["scheme"] == schemes[0]]
        e_rd = [e for e in cv_results if e["feature_set"] == fs
                and e["model"] == model_name and e["scheme"] == schemes[1]]
        if not e_sp or not e_rd:
            continue
        labels.append(f"{fs}\n{model_name}")
        spatial.append(e_sp[0]["temperature"]["balanced_accuracy"])
        random.append(e_rd[0]["temperature"]["balanced_accuracy"])
    fig, ax = plt.subplots(figsize=(9.6, 4.6))
    x = np.arange(len(labels))
    ax.bar(x - 0.2, random, 0.4, label=f"随机 {RANDOM_SPLITS} 折（乐观）", color="#c8c7a8")
    ax.bar(x + 0.2, spatial, 0.4, label=f"空间 {BLOCKS_PRIMARY} 块（外推）", color="#2f6b67")
    for xi, (r, s) in enumerate(zip(random, spatial)):
        ax.text(xi - 0.2, r + 0.01, f"{r:.2f}", ha="center", fontsize=7)
        ax.text(xi + 0.2, s + 0.01, f"{s:.2f}", ha="center", fontsize=7)
    ax.set_xticks(x)
    ax.set_xticklabels(labels, fontsize=8)
    ax.set_ylabel("平衡准确率（温度校准后取 argmax）")
    ax.set_ylim(0, 1)
    ax.set_title("空间分块 vs 随机 K 折：随机折把邻居放进训练集，衡量的是插值", fontsize=11)
    ax.legend(fontsize=8, loc="upper left")
    ax.grid(axis="y", alpha=0.25)
    fig.tight_layout()
    fig.savefig(OUTPUT / PNG_CV, dpi=170, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    say(f"   写出 output/{PNG_CV}")


def write_divergence_png(top: list[dict]) -> None:
    rows = top[::-1]
    names = [f"{r['name']}（{r['era'].get('eraName', '')}）" for r in rows]
    tvd = [r["divergence"]["tvd_group"] for r in rows]
    eqtvd = [r["divergence"]["tvd_equal_weight_vs_rule"] for r in rows]
    colors = ["#b3402f" if r["divergence"]["top_group_disagree"] else "#c8c7a8"
              for r in rows]
    fig, ax = plt.subplots(figsize=(10.4, 0.40 * len(rows) + 1.8))
    ax.barh(np.arange(len(rows)), tvd, color=colors, height=0.62)
    # 等权对照：不建模、只把同一批县等权重算后与规则的差距。
    ax.barh(np.arange(len(rows)), eqtvd, color="none", edgecolor="#2f5f8f",
            height=0.62, linewidth=1.0, linestyle="--",
            label="等权对照（不建模）与规则的距离")
    ax.set_yticks(np.arange(len(rows)))
    ax.set_yticklabels(names, fontsize=8)
    for i, r in enumerate(rows):
        eq = r["equal_weight_baseline"]["top_group"] or "—"
        ax.text(max(tvd[i], eqtvd[i]) + 0.006, i,
                f"规则 {r['rule']['modern']} {r['rule']['share']:.2f} ｜ "
                f"模型 {r['model']['top_area']} {r['model']['top_share']:.2f} ｜ "
                f"等权 {eq} ｜ {r['reading']['verdict']}",
                va="center", fontsize=7)
    ax.set_xlim(0, max(max(tvd), max(eqtvd)) * 2.6 if tvd else 1)
    ax.set_xlabel("大区层面总变差距离（模型分布 vs 规则分布）")
    ax.set_title("模型与规则分歧最大的历史区域（红 = 首位大区不同；虚线框 = 等权对照）",
                 fontsize=11)
    ax.legend(loc="lower right", fontsize=7)
    ax.grid(axis="x", alpha=0.25)
    fig.tight_layout()
    fig.savefig(OUTPUT / PNG_DIVERGENCE, dpi=170, bbox_inches="tight",
                facecolor="white")
    plt.close(fig)
    say(f"   写出 output/{PNG_DIVERGENCE}")


if __name__ == "__main__":
    sys.exit(main())
