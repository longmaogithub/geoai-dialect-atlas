"""边分类实验：相邻县界是不是硬方言边界？

只读导入 ``geoai_data`` / ``geoai_spatial`` / ``geoai_terrain`` / ``geoai_lexical``，
不修改 ``data/`` 与任何现有文件；本脚本只写
``output/boundary-prediction.json`` 与 ``output/boundary-prediction-*.png``。

用法（仓库根目录）::

    PYTHONIOENCODING=utf-8 python analysis/geoai_boundary_prediction.py

标签方案
--------
A（主方案）：正类 = 硬边界（两端都是单一方言县且大区不同），
            负类 = 非方言边界（两端方言组成完全相同），
            软边界（至少一端是多方言县）整条剔除，不进训练也不进测试。
B（对照）：正类 = 硬边界，负类 = 软边界 + 非方言边界（全量边）。
C（对照）：正类 = 全部方言边界（硬 + 软），负类 = 非方言边界。

为什么剔除软边界：软边界至少一端是多方言县，那条边「是不是边界」在定义上
就是模糊的（组成相异度 > 0 往往只是因为一端县内并存两种大区），既不能当
正类（会把定义artifact当成信号），也不能当负类（它确实是方言交界）。
因此主方案只在「两端都是单一方言县、组成要么相同要么完全不同」的边上学习。

空间分块交叉验证
----------------
用 KMeans 把**边的代表点**（共享边界段上的点）切成 BLOCKS 个连续地块，
每条边整体归入一个块；同一块内的边不会同时出现在训练与测试。
另给出一个更严格的变体：训练集再剔除「与测试边共享端点县」的边，
消除端点级特征（面积、周长、历史归属）的直接泄漏。
"""

from __future__ import annotations

import json
import math
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
if str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
from shapely import get_coordinates
from sklearn.cluster import KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    average_precision_score,
    balanced_accuracy_score,
    precision_recall_curve,
    roc_auc_score,
    roc_curve,
)
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import StandardScaler

import geoai_data as gd
import geoai_lexical as gl
import geoai_plots as gp
import geoai_spatial as gs
import geoai_terrain as gt

SEED = 20261215
BLOCKS = 8
THRESHOLD_KM = 25.0          # 与 analysis-results.json 的 terrain 阈值一致
LEXICAL_SUPPORT_KM = 150.0   # 词汇距离的支撑半径
TOP_N = 20
MIN_SHARED_CONCEPTS = 20

OUTPUT_JSON = gd.OUTPUT / "boundary-prediction.json"

# --------------------------------------------------------------------------- #
# 特征分组
# --------------------------------------------------------------------------- #
FEATURE_GROUPS = {
    "地形": [
        "log_river_km", "river_within25", "log_range_km", "range_within25",
    ],
    "几何": [
        "log_edge_km", "log_area_min", "log_area_mean", "area_log_ratio",
        "log_perim_mean", "compactness_mean", "deg_mean",
    ],
    "历史政区": [
        "hist_same_ratio", "hist_never_same", "hist_same_qing", "hist_same_donghan",
    ],
    "现代政区": [
        "diff_province", "diff_city",
    ],
}
FEATURE_SETS = {
    "仅地形": FEATURE_GROUPS["地形"],
    "仅几何": FEATURE_GROUPS["几何"],
    "仅历史政区": FEATURE_GROUPS["历史政区"],
    "仅现代政区": FEATURE_GROUPS["现代政区"],
    "地形+几何+历史政区": (
        FEATURE_GROUPS["地形"] + FEATURE_GROUPS["几何"] + FEATURE_GROUPS["历史政区"]
    ),
    "全部特征": (
        FEATURE_GROUPS["地形"] + FEATURE_GROUPS["几何"]
        + FEATURE_GROUPS["历史政区"] + FEATURE_GROUPS["现代政区"]
    ),
}
FEATURE_LABELS = {
    "log_river_km": "到最近河流距离 log(1+km)",
    "river_within25": "25 km 内有河流",
    "log_range_km": "到最近山脉距离 log(1+km)",
    "range_within25": "25 km 内有山脉",
    "log_edge_km": "共享边界长度 log(1+km)",
    "log_area_min": "两端县面积较小者 log(km²)",
    "log_area_mean": "两端县面积均值 log(km²)",
    "area_log_ratio": "两端县面积比 log(大/小)",
    "log_perim_mean": "两端县周长均值 log(km)",
    "compactness_mean": "两端县紧凑度均值",
    "deg_mean": "两端县邻接数均值",
    "hist_same_ratio": "同属同一历史政区的朝代占比",
    "hist_never_same": "任何朝代都不同属一政区",
    "hist_same_qing": "清代同属一政区",
    "hist_same_donghan": "东汉同属一政区",
    "diff_province": "跨省",
    "diff_city": "跨地级市",
}

LABEL_SCHEMES = {
    "A_硬边界_vs_非边界": "正类=硬边界；负类=非方言边界；软边界剔除",
    "B_硬边界_vs_其余全部": "正类=硬边界；负类=软边界+非方言边界",
    "C_方言边界_vs_非边界": "正类=硬边界+软边界；负类=非方言边界",
}


# --------------------------------------------------------------------------- #
# 小工具
# --------------------------------------------------------------------------- #
def _round(value, digits=4):
    if value is None:
        return None
    if isinstance(value, (list, tuple, np.ndarray)):
        return [_round(v, digits) for v in value]
    try:
        number = float(value)
    except (TypeError, ValueError):
        return value
    if not math.isfinite(number):
        return None
    return round(number, digits)


def _group_label(counties: gd.Counties, row: int) -> str:
    if counties.single[row]:
        return counties.label_name(int(counties.primary[row]))
    return "多方言县"


# --------------------------------------------------------------------------- #
# 1 边表
# --------------------------------------------------------------------------- #
def build_edge_table(counties: gd.Counties, terrain: dict) -> dict:
    """每条邻接边一行：几何、地形、历史政区、词汇覆盖、标签。"""
    edges = counties.edges
    m = len(edges)
    ei = np.array([e[0] for e in edges], dtype=int)
    ej = np.array([e[1] for e in edges], dtype=int)

    mid_lat = (counties.lat[ei] + counties.lat[ej]) / 2
    mid_lon = (counties.lon[ei] + counties.lon[ej]) / 2

    # 共享边界段：代表点 + 用于画图的线段
    tol = gd.ADJACENCY_TOLERANCE_DEG
    border_lat = np.empty(m)
    border_lon = np.empty(m)
    fallback = np.zeros(m, dtype=bool)
    segments = []
    for k, (i, j) in enumerate(edges):
        seg = counties.polys[i].boundary.intersection(counties.polys[j].buffer(tol))
        if seg.is_empty:
            fallback[k] = True
            border_lat[k], border_lon[k] = mid_lat[k], mid_lon[k]
            segments.append(np.array([[mid_lon[k], mid_lat[k]]]))
        else:
            pt = seg.representative_point()
            border_lat[k], border_lon[k] = pt.y, pt.x
            coords = get_coordinates(seg)
            segments.append(coords if len(coords) >= 2
                            else np.array([[pt.x, pt.y], [pt.x, pt.y]]))

    edge_km = np.array([counties.edge_length_km[(i, j)] for i, j in edges])
    perim_km = np.array([
        p.length * 111.32 * math.cos(math.radians(p.centroid.y)) for p in counties.polys
    ])
    area = counties.area_km2
    compactness = 4 * math.pi * area / np.maximum(perim_km, 1e-6) ** 2
    degree = np.array([len(counties.adjacency[i]) for i in range(counties.n)])

    river_km, river_name = gt.nearest_distance_km(border_lat, border_lon, terrain["rivers"])
    range_km, range_name = gt.nearest_distance_km(border_lat, border_lon, terrain["ranges"])
    river_km_mid, _ = gt.nearest_distance_km(mid_lat, mid_lon, terrain["rivers"])
    range_km_mid, _ = gt.nearest_distance_km(mid_lat, mid_lon, terrain["ranges"])

    hist = historical_features(counties, ei, ej)
    lex = lexical_features(counties, ei, ej)

    dissimilarity = gs.edge_dissimilarity(counties)
    is_boundary = dissimilarity > 0
    hard = is_boundary & counties.single[ei] & counties.single[ej]
    soft = is_boundary & ~hard

    table = {
        "ei": ei, "ej": ej, "m": m,
        "mid_lat": mid_lat, "mid_lon": mid_lon,
        "border_lat": border_lat, "border_lon": border_lon,
        "border_point_is_fallback": fallback,
        "segments": segments,
        "edge_km": edge_km,
        "river_km": river_km, "river_name": river_name,
        "range_km": range_km, "range_name": range_name,
        "river_km_mid": river_km_mid, "range_km_mid": range_km_mid,
        "dissimilarity": dissimilarity,
        "is_boundary": is_boundary, "hard": hard, "soft": soft,
    }
    table.update(hist)
    table.update(lex)
    table["features"] = {
        "log_river_km": np.log1p(river_km),
        "river_within25": (river_km <= THRESHOLD_KM).astype(float),
        "log_range_km": np.log1p(range_km),
        "range_within25": (range_km <= THRESHOLD_KM).astype(float),
        "log_edge_km": np.log1p(edge_km),
        "log_area_min": np.log1p(np.minimum(area[ei], area[ej])),
        "log_area_mean": np.log1p((area[ei] + area[ej]) / 2),
        "area_log_ratio": np.log(np.maximum(area[ei], area[ej])
                                 / np.maximum(np.minimum(area[ei], area[ej]), 1e-6)),
        "log_perim_mean": np.log1p((perim_km[ei] + perim_km[ej]) / 2),
        "compactness_mean": (compactness[ei] + compactness[ej]) / 2,
        "deg_mean": (degree[ei] + degree[ej]) / 2,
        "hist_same_ratio": hist["hist_same_ratio"],
        "hist_never_same": hist["hist_never_same"].astype(float),
        "hist_same_qing": hist["hist_same_qing"],
        "hist_same_donghan": hist["hist_same_donghan"],
        "diff_province": np.array(
            [counties.provinces[i] != counties.provinces[j] for i, j in edges], float),
        "diff_city": np.array(
            [counties.cities[i] != counties.cities[j] for i, j in edges], float),
    }
    return table


def historical_features(counties: gd.Counties, ei, ej) -> dict:
    """同属一个历史政区：按朝代分别判断，再汇总。"""
    payload = json.loads(
        (gd.DATA / "historical-region-counties.json").read_text("utf8")
    )
    by_era: dict[str, dict[str, set]] = defaultdict(lambda: defaultdict(set))
    for region, items in payload.items():
        era = region.split("-")[0]
        for item in items:
            by_era[era][item].add(region)

    def era_flag(era: str):
        member = by_era.get(era, {})
        covered = np.array(
            [(counties.ids[i] in member) and (counties.ids[j] in member)
             for i, j in zip(ei, ej)]
        )
        same = np.array(
            [len(member.get(counties.ids[i], set()) & member.get(counties.ids[j], set())) > 0
             for i, j in zip(ei, ej)]
        )
        return covered, same

    eras = sorted(by_era)
    both = np.zeros(len(ei))
    same = np.zeros(len(ei))
    per_era = {}
    coverage = {}
    for era in eras:
        covered, flag = era_flag(era)
        both += covered
        same += flag & covered
        per_era[era] = (covered, flag)
        coverage[era] = {
            "regions": sum(1 for r in payload if r.startswith(era + "-")),
            "edge_coverage": _round(float(covered.mean()), 4),
            "same_region_rate_among_covered": _round(
                float(flag[covered].mean()) if covered.any() else None, 4),
        }

    ratio = np.divide(same, both, out=np.full(len(ei), np.nan), where=both > 0)

    def nan_flag(era: str):
        covered, flag = per_era[era]
        return np.where(covered, flag.astype(float), np.nan)

    return {
        "hist_same_ratio": ratio,
        "hist_never_same": ratio == 0,
        "hist_same_qing": nan_flag("qing"),
        "hist_same_donghan": nan_flag("donghan"),
        "hist_eras_both": both,
        "hist_era_coverage": coverage,
        "hist_regions_total": len(payload),
        "hist_counties_covered": len({
            item for items in payload.values() for item in items
        } & set(counties.ids)),
    }


def lexical_features(counties: gd.Counties, ei, ej) -> dict:
    """两端县到最近比较源点的词汇距离，并如实统计覆盖率。"""
    lexicon = gd.load_lexicon()
    places, _concepts, table = gl.place_concept_matrix(lexicon)
    dist, _shared = gl.lexical_distance(places, table, min_shared=MIN_SHARED_CONCEPTS)
    lat = np.array([lexicon.places[p]["latitude"] for p in places])
    lon = np.array([lexicon.places[p]["longitude"] for p in places])

    d = gd.haversine_km(
        counties.lat[:, None], counties.lon[:, None], lat[None, :], lon[None, :]
    )
    near_idx = d.argmin(axis=1)
    near_km = d.min(axis=1)
    support = np.maximum(near_km[ei], near_km[ej])
    a, b = near_idx[ei], near_idx[ej]
    lex = dist[a, b]
    same_point = a == b

    coverage = {}
    for thr in (50.0, 100.0, 150.0, 200.0, 250.0):
        covered = support <= thr
        usable = covered & ~same_point & ~np.isnan(lex)
        coverage[f"{int(thr)}km"] = {
            "edges_both_covered": int(covered.sum()),
            "edge_coverage": _round(float(covered.mean()), 4),
            "edges_same_nearest_point": int((covered & same_point).sum()),
            "edges_with_informative_distance": int(usable.sum()),
            "informative_share": _round(float(usable.mean()), 4),
        }
    return {
        "lexical_distance": lex,
        "lexical_support_km": support,
        "lexical_same_point": same_point,
        "lexical_source_points": len(places),
        "lexical_coverage": coverage,
    }


# --------------------------------------------------------------------------- #
# 2 模型与空间分块交叉验证
# --------------------------------------------------------------------------- #
def make_model(kind: str):
    if kind == "logreg":
        return Pipeline([
            ("impute", SimpleImputer(strategy="median")),
            ("scale", StandardScaler()),
            ("clf", LogisticRegression(
                C=1.0, class_weight="balanced", max_iter=4000,
                solver="lbfgs", random_state=SEED,
            )),
        ])
    return Pipeline([
        ("impute", SimpleImputer(strategy="median")),
        ("clf", RandomForestClassifier(
            n_estimators=400, max_features="sqrt", min_samples_leaf=1,
            class_weight="balanced_subsample", random_state=SEED, n_jobs=-1,
        )),
    ])


def spatial_blocks(lat, lon, blocks: int, seed: int) -> np.ndarray:
    """KMeans 把边的代表点切成连续地块，作为交叉验证的折。"""
    return KMeans(n_clusters=blocks, random_state=seed, n_init=50).fit_predict(
        np.column_stack([lon, lat])
    )


def _train_mask(folds, held, ei, ej, purge: bool):
    test = folds == held
    train = ~test
    if purge:
        touched = np.zeros(int(max(ei.max(), ej.max())) + 1, dtype=bool)
        touched[ei[test]] = True
        touched[ej[test]] = True
        train = train & ~(touched[ei] | touched[ej])
    return train, test


def tuned_threshold(model, x_train, y_train) -> float:
    """在**训练折**上挑使平衡准确率最大的阈值，避免 0.5 对平衡加权模型失真。

    训练折内的阈值选择不碰测试折；它只决定「判成正类」的切点，排序能力仍由
    ROC-AUC / PR-AUC 单独衡量。
    """
    p = model.predict_proba(x_train)[:, 1]
    grid = np.unique(np.quantile(p, np.linspace(0.01, 0.99, 99)))
    best, best_score = 0.5, -1.0
    for threshold in grid:
        value = balanced_accuracy_score(y_train, (p >= threshold).astype(int))
        if value > best_score:
            best, best_score = float(threshold), float(value)
    return best


def oof_predict(x, y, folds, ei, ej, kind: str, purge: bool):
    """返回 (折外概率, 折外二值预测[训练折调阈值], 各折阈值)。"""
    oof = np.full(len(y), np.nan)
    oof_pred = np.full(len(y), -1, dtype=int)
    thresholds = {}
    for held in np.unique(folds):
        train, test = _train_mask(folds, held, ei, ej, purge)
        if not test.any() or y[train].sum() == 0 or y[train].sum() == train.sum():
            continue
        model = make_model(kind)
        model.fit(x[train], y[train])
        oof[test] = model.predict_proba(x[test])[:, 1]
        threshold = tuned_threshold(model, x[train], y[train])
        thresholds[int(held)] = _round(threshold)
        oof_pred[test] = (oof[test] >= threshold).astype(int)
    return oof, oof_pred, thresholds


def precision_at_k(y, p, ks=(20, 50, 100, 200)) -> dict:
    ok = ~np.isnan(p)
    y, p = y[ok], p[ok]
    order = np.argsort(-p)
    return {f"top{k}": _round(float(y[order[:k]].mean())) for k in ks}


def score(y, p, pred=None) -> dict:
    ok = ~np.isnan(p)
    y, p = y[ok], p[ok]
    pred = (p >= 0.5).astype(int) if pred is None else pred[ok]
    tp = int(((pred == 1) & (y == 1)).sum())
    fp = int(((pred == 1) & (y == 0)).sum())
    fn = int(((pred == 0) & (y == 1)).sum())
    return {
        "roc_auc": _round(roc_auc_score(y, p)),
        "pr_auc": _round(average_precision_score(y, p)),
        "balanced_accuracy_at_0.5": _round(balanced_accuracy_score(y, (p >= 0.5).astype(int))),
        "balanced_accuracy_train_tuned": _round(balanced_accuracy_score(y, pred)),
        "recall_train_tuned": _round(tp / (tp + fn) if tp + fn else None),
        "precision_train_tuned": _round(tp / (tp + fp) if tp + fp else None),
        "n": int(len(y)),
        "positives": int(y.sum()),
    }


def per_fold_scores(y, p, folds) -> dict:
    rows = []
    for held in np.unique(folds):
        sel = folds == held
        if not sel.any() or len(np.unique(y[sel])) < 2:
            continue
        rows.append(score(y[sel], p[sel]))
    if not rows:
        return {"folds": 0}
    out = {"folds": len(rows)}
    for key in ("roc_auc", "pr_auc", "balanced_accuracy_train_tuned"):
        values = [r[key] for r in rows if r[key] is not None]
        out[f"{key}_mean"] = _round(float(np.mean(values))) if values else None
        out[f"{key}_sd"] = _round(float(np.std(values))) if values else None
    return out


def permutation_importance_cv(x, y, folds, ei, ej, names, kind: str,
                              purge: bool, repeats: int = 10) -> dict:
    acc: dict[str, list[float]] = defaultdict(list)
    used = 0
    for held in np.unique(folds):
        train, test = _train_mask(folds, held, ei, ej, purge)
        if not test.any() or y[train].sum() == 0 or y[train].sum() == train.sum():
            continue
        if len(np.unique(y[test])) < 2:
            continue
        model = make_model(kind)
        model.fit(x[train], y[train])
        imp = permutation_importance(
            model, x[test], y[test], scoring="roc_auc",
            n_repeats=repeats, random_state=SEED,
        )
        for name, value in zip(names, imp.importances_mean):
            acc[name].append(float(value))
        used += 1
    return {
        "folds_used": used,
        "metric": "roc_auc 下降量（测试折内置换，跨折平均）",
        "importance": {name: _round(float(np.mean(v))) for name, v in acc.items()},
    }


def full_fit_coefficients(x, y, names, kind: str) -> dict:
    model = make_model(kind)
    model.fit(x, y)
    if kind == "logreg":
        coefs = model.named_steps["clf"].coef_.ravel()
        return {
            "standardized_coefficient": {n: _round(float(c)) for n, c in zip(names, coefs)},
            "note": "特征已标准化；class_weight=balanced，正系数表示更可能是硬边界",
        }
    importances = model.named_steps["clf"].feature_importances_
    return {
        "impurity_importance": {n: _round(float(c)) for n, c in zip(names, importances)},
        "note": "全量拟合的基尼重要性，有偏（偏好高基数特征），只作参考",
    }


# --------------------------------------------------------------------------- #
# 3 地形命名表
# --------------------------------------------------------------------------- #
def named_table(mask, names, lengths, top: int = 8) -> list[dict]:
    km: dict[str, float] = defaultdict(float)
    count: dict[str, int] = defaultdict(int)
    for k in np.nonzero(mask)[0]:
        name = names[k] or "(未命名)"
        km[name] += float(lengths[k])
        count[name] += 1
    rows = [{"name": n, "km": _round(v, 1), "edges": count[n]}
            for n, v in sorted(km.items(), key=lambda kv: -kv[1])]
    return rows[:top]


def compare_with_existing(mine: list[dict], existing: list[dict], top: int = 6) -> dict:
    a = [r["name"] for r in mine[:top]]
    b = [r["name"] for r in existing[:top]]
    return {
        "mine_top": a,
        "existing_top": b,
        "overlap": sorted(set(a) & set(b)),
        "jaccard": _round(len(set(a) & set(b)) / max(len(set(a) | set(b)), 1)),
    }


# --------------------------------------------------------------------------- #
# 4 图
# --------------------------------------------------------------------------- #
def figure_curves(results: dict, path: Path) -> Path:
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.6))
    palette = {
        "logreg_地形+几何+历史政区": "#b3402f",
        "rf_地形+几何+历史政区": "#2f6b67",
        "logreg_仅地形": "#e08a76",
        "rf_仅地形": "#8fbdb8",
        "logreg_全部特征": "#7a4ba3",
        "rf_全部特征": "#c99a2e",
    }
    for key, payload in results.items():
        y, p = payload["y"], payload["p"]
        color = palette.get(key, "#666666")
        label = payload["label"]
        fpr, tpr, _ = roc_curve(y, p)
        axes[0].plot(fpr, tpr, color=color, lw=1.6,
                     label=f"{label}（AUC {payload['roc_auc']:.3f}）")
        prec, rec, _ = precision_recall_curve(y, p)
        axes[1].plot(rec, prec, color=color, lw=1.6,
                     label=f"{label}（PR-AUC {payload['pr_auc']:.3f}）")
    base = results[next(iter(results))]["prevalence"]
    axes[0].plot([0, 1], [0, 1], color="#999999", lw=1, ls="--", label="随机")
    axes[1].axhline(base, color="#999999", lw=1, ls="--",
                    label=f"多数类基线（{base:.3f}）")
    axes[0].set_xlabel("假阳性率")
    axes[0].set_ylabel("真阳性率")
    axes[0].set_title("ROC（空间分块交叉验证的折外预测）", fontsize=11)
    axes[1].set_xlabel("召回率")
    axes[1].set_ylabel("精确率")
    axes[1].set_title("PR 曲线", fontsize=11)
    for ax in axes:
        ax.legend(fontsize=7, frameon=False, loc="lower right")
        ax.grid(alpha=0.25, lw=0.5)
    fig.tight_layout()
    fig.savefig(path, dpi=170, facecolor="white")
    plt.close(fig)
    return path


def figure_importance(permutation: dict, coefficients: dict, path: Path) -> Path:
    names = list(permutation.keys())
    values = [permutation[n] for n in names]
    order = np.argsort(values)
    fig, axes = plt.subplots(1, 2, figsize=(11.5, 5.2))
    axes[0].barh(
        [FEATURE_LABELS.get(names[i], names[i]) for i in order],
        [values[i] for i in order], color="#2f6b67",
    )
    axes[0].axvline(0, color="#444444", lw=0.8)
    axes[0].set_title("置换重要性（测试折 AUC 下降量）", fontsize=11)
    axes[0].set_xlabel("ΔAUC")

    coefs = coefficients
    order2 = np.argsort([coefs[n] for n in names])
    axes[1].barh(
        [FEATURE_LABELS.get(names[i], names[i]) for i in order2],
        [coefs[names[i]] for i in order2],
        color=["#b3402f" if coefs[names[i]] > 0 else "#7d8fa3" for i in order2],
    )
    axes[1].axvline(0, color="#444444", lw=0.8)
    axes[1].set_title("逻辑回归标准化系数", fontsize=11)
    axes[1].set_xlabel("系数")
    for ax in axes:
        ax.tick_params(labelsize=8)
        ax.grid(axis="x", alpha=0.25, lw=0.5)
    fig.tight_layout()
    fig.savefig(path, dpi=170, facecolor="white")
    plt.close(fig)
    return path


def figure_map(counties: gd.Counties, table: dict, folds: np.ndarray,
               top_idx: np.ndarray, path: Path) -> Path:
    cmap = gp.CountyMap(counties)
    fig, axes = plt.subplots(1, 2, figsize=(13, 6))
    cmap.draw(axes[0], ["#f4f4f4"] * counties.n, edgecolor="#dcdcdc", linewidth=0.1)
    soft = LineCollection(
        [table["segments"][k] for k in np.nonzero(table["soft"])[0]],
        colors="#e08a76", linewidths=0.7, zorder=3,
    )
    hard = LineCollection(
        [table["segments"][k] for k in np.nonzero(table["hard"])[0]],
        colors="#7a1f14", linewidths=1.5, zorder=4,
    )
    axes[0].add_collection(soft)
    axes[0].add_collection(hard)
    axes[0].add_collection(LineCollection(
        [table["segments"][k] for k in top_idx],
        colors="#1b6ca8", linewidths=2.4, zorder=5,
    ))
    axes[0].scatter(
        table["border_lon"][top_idx], table["border_lat"][top_idx],
        s=26, facecolor="none", edgecolor="#1b6ca8", linewidths=1.2, zorder=6,
    )
    axes[0].set_title("硬边界（深红）、软边界（浅红）与模型高分候选（蓝）", fontsize=11)

    cmap.draw(axes[1], ["#f4f4f4"] * counties.n, edgecolor="#dcdcdc", linewidth=0.1)
    colors = plt.get_cmap("tab10")(np.arange(BLOCKS) % 10)
    for b in range(BLOCKS):
        sel = np.nonzero(folds == b)[0]
        axes[1].add_collection(LineCollection(
            [table["segments"][k] for k in sel],
            colors=[colors[b]], linewidths=0.9, zorder=3,
        ))
    axes[1].set_title(f"空间分块（{BLOCKS} 块，按边的代表点 KMeans 划分）", fontsize=11)
    fig.tight_layout()
    fig.savefig(path, dpi=170, facecolor="white")
    plt.close(fig)
    return path


def figure_features(table: dict, path: Path) -> Path:
    hard = table["hard"]
    none = ~table["is_boundary"]
    specs = [
        ("range_km", "到最近山脉距离（km）", 400),
        ("river_km", "到最近河流距离（km）", 400),
        ("edge_km", "共享边界长度（km）", 150),
        ("hist_same_ratio", "同属一历史政区的朝代占比", None),
    ]
    fig, axes = plt.subplots(1, 4, figsize=(15, 3.6))
    for ax, (key, title, clip) in zip(axes, specs):
        values = table["features"][key] if key in table["features"] else table[key]
        a = values[hard]
        b = values[none]
        if clip:
            a, b = np.clip(a, 0, clip), np.clip(b, 0, clip)
        bins = np.linspace(
            float(np.nanmin(np.concatenate([a, b]))),
            float(np.nanmax(np.concatenate([a, b]))), 36,
        )
        ax.hist(b, bins=bins, density=True, color="#c7d0d6", label="非方言边界")
        ax.hist(a, bins=bins, density=True, histtype="step", color="#b3402f",
                lw=1.6, label="硬边界")
        ax.set_title(title, fontsize=9)
        ax.tick_params(labelsize=7)
        ax.grid(alpha=0.2, lw=0.5)
    axes[0].legend(fontsize=7, frameon=False)
    fig.tight_layout()
    fig.savefig(path, dpi=170, facecolor="white")
    plt.close(fig)
    return path


def contingency(buckets, labels, hard, mask) -> list[dict]:
    """按特征分桶给出硬边界比例，用来和 terrain 一节的结论直接对照。"""
    rows = []
    for sel, name in zip(buckets, labels):
        sub = sel & mask
        rows.append({
            "bucket": name,
            "edges": int(sub.sum()),
            "hard_edges": int((sub & hard).sum()),
            "hard_rate": _round(float((sub & hard).sum() / max(sub.sum(), 1))),
        })
    return rows


# --------------------------------------------------------------------------- #
# 5 主流程
# --------------------------------------------------------------------------- #
def main() -> None:
    gp.configure_fonts()

    counties = gd.load_counties()
    terrain = gt.load_terrain()
    if terrain is None:
        raise SystemExit("地形缓存不可用，实验终止（不联网）")

    table = build_edge_table(counties, terrain)
    m = table["m"]
    folds = spatial_blocks(table["border_lat"], table["border_lon"], BLOCKS, SEED)

    feature_order = sorted({n for g in FEATURE_GROUPS.values() for n in g})

    def matrix(names):
        return np.column_stack([table["features"][n] for n in names])

    # ---------------- 标签方案与样本量 ---------------- #
    hard, soft, is_b = table["hard"], table["soft"], table["is_boundary"]
    schemes = {
        "A_硬边界_vs_非边界": (~is_b) | hard,
        "B_硬边界_vs_其余全部": np.ones(m, dtype=bool),
        "C_方言边界_vs_非边界": np.ones(m, dtype=bool),
    }
    labels = {
        "A_硬边界_vs_非边界": hard,
        "B_硬边界_vs_其余全部": hard,
        "C_方言边界_vs_非边界": is_b,
    }
    sample_sizes = {}
    for name, mask in schemes.items():
        y = labels[name][mask]
        sample_sizes[name] = {
            "definition": LABEL_SCHEMES[name],
            "edges": int(mask.sum()),
            "positives": int(y.sum()),
            "negatives": int((~y).sum()),
            "positive_rate": _round(float(y.mean())),
        }

    # ---------------- 主方案 A 的完整对比 ---------------- #
    results_a = {}
    curve_payload = {}
    mask_a = schemes["A_硬边界_vs_非边界"]
    y_a = labels["A_硬边界_vs_非边界"][mask_a].astype(int)
    for set_name, names in FEATURE_SETS.items():
        for kind, kind_label in (("logreg", "逻辑回归"), ("rf", "随机森林")):
            key = f"{kind}_{set_name}"
            x = matrix(names)[mask_a]
            f = folds[mask_a]
            ei, ej = table["ei"][mask_a], table["ej"][mask_a]
            oof, oof_pred, thresholds = oof_predict(x, y_a, f, ei, ej, kind, purge=False)
            oof_purge, pred_purge, _ = oof_predict(x, y_a, f, ei, ej, kind, purge=True)
            entry = {
                "features": names,
                "n_features": len(names),
                "spatial_block_cv": score(y_a, oof, oof_pred),
                "spatial_block_cv_per_fold": per_fold_scores(y_a, oof, f),
                "spatial_block_cv_purged": score(y_a, oof_purge, pred_purge),
                "spatial_block_cv_purged_per_fold": per_fold_scores(y_a, oof_purge, f),
                "precision_at_k_oof": precision_at_k(y_a, oof),
                "fold_thresholds": thresholds,
            }
            results_a[key] = entry
            if set_name in ("仅地形", "地形+几何+历史政区", "全部特征"):
                curve_payload[key] = {
                    "y": y_a, "p": oof,
                    "label": f"{kind_label}·{set_name}",
                    "roc_auc": entry["spatial_block_cv"]["roc_auc"],
                    "pr_auc": entry["spatial_block_cv"]["pr_auc"],
                    "prevalence": float(y_a.mean()),
                }

    # ---------------- 对照方案 B / C ---------------- #
    results_other = {}
    for scheme in ("B_硬边界_vs_其余全部", "C_方言边界_vs_非边界"):
        mask = schemes[scheme]
        y = labels[scheme][mask].astype(int)
        f = folds[mask]
        ei, ej = table["ei"][mask], table["ej"][mask]
        for set_name in ("仅地形", "地形+几何+历史政区"):
            for kind in ("logreg", "rf"):
                x = matrix(FEATURE_SETS[set_name])[mask]
                oof, oof_pred, _ = oof_predict(x, y, f, ei, ej, kind, purge=False)
                results_other[f"{scheme}|{kind}_{set_name}"] = {
                    "spatial_block_cv": score(y, oof, oof_pred),
                    "spatial_block_cv_per_fold": per_fold_scores(y, oof, f),
                }

    # ---------------- 分块数量的敏感性 ---------------- #
    block_sensitivity = {}
    names_main = FEATURE_SETS["地形+几何+历史政区"]
    for n_blocks in (4, 8, 16):
        alt = spatial_blocks(table["border_lat"], table["border_lon"], n_blocks, SEED)
        f_alt = alt[mask_a]
        ei, ej = table["ei"][mask_a], table["ej"][mask_a]
        x = matrix(names_main)[mask_a]
        row = {"blocks": n_blocks,
               "blocks_with_positives": int(sum(
                   1 for b in np.unique(f_alt) if y_a[f_alt == b].sum() > 0))}
        for kind in ("logreg", "rf"):
            oof, oof_pred, _ = oof_predict(x, y_a, f_alt, ei, ej, kind, purge=False)
            row[kind] = score(y_a, oof, oof_pred)
        block_sensitivity[f"blocks_{n_blocks}"] = row

    # ---------------- 基线 ---------------- #
    prevalence_a = float(y_a.mean())
    baselines = {
        "全部预测多数类（非边界）": {
            "roc_auc": 0.5, "pr_auc": _round(prevalence_a),
            "balanced_accuracy": 0.5,
            "precision_at_k": {f"top{k}": _round(prevalence_a) for k in (20, 50, 100, 200)},
            "note": "把每条边都判成负类：平衡准确率恒为 0.5，PR-AUC 退化为正类比例",
        },
        "随机打分": {
            "roc_auc": 0.5, "pr_auc": _round(prevalence_a),
            "balanced_accuracy": 0.5,
            "note": "与多数类基线同值，用作 AUC 参照",
        },
    }

    # ---------------- 可解释性 ---------------- #
    best_names = FEATURE_SETS["地形+几何+历史政区"]
    x_full = matrix(best_names)[mask_a]
    permutation = permutation_importance_cv(
        x_full, y_a, folds[mask_a], table["ei"][mask_a], table["ej"][mask_a],
        best_names, "logreg", purge=False,
    )
    permutation_rf = permutation_importance_cv(
        x_full, y_a, folds[mask_a], table["ei"][mask_a], table["ej"][mask_a],
        best_names, "rf", purge=False,
    )
    coefs = full_fit_coefficients(x_full, y_a, best_names, "logreg")
    rf_imp = full_fit_coefficients(x_full, y_a, best_names, "rf")

    # ---------------- 词汇距离的补充检验 ---------------- #
    lex = table["lexical_distance"]
    usable = (~table["lexical_same_point"]) & ~np.isnan(lex) & \
             (table["lexical_support_km"] <= LEXICAL_SUPPORT_KM)
    lexical_check = {
        "source_points": table["lexical_source_points"],
        "support_km": LEXICAL_SUPPORT_KM,
        "coverage_by_threshold": table["lexical_coverage"],
        "informative_edges": int(usable.sum()),
        "informative_share": _round(float(usable.mean())),
        "decision": "覆盖率过低且绝大多数被覆盖的边两端落在同一个调查点上（距离恒为 0），"
                    "词汇距离不进入模型，只做下面这个子集检验。",
    }
    if usable.sum() >= 30 and len(np.unique(hard[usable])) > 1:
        lexical_check["subset_test"] = {
            "hard_edges": int(hard[usable].sum()),
            "non_boundary_edges": int((~is_b[usable]).sum()),
            "mean_lexical_distance_hard": _round(float(np.nanmean(lex[usable & hard])), 4),
            "mean_lexical_distance_non_boundary": _round(
                float(np.nanmean(lex[usable & ~is_b])), 4),
            "roc_auc_lexical_distance_predicts_hard": _round(
                float(roc_auc_score(hard[usable].astype(int), lex[usable]))),
            "note": "子集极小且非随机（只覆盖调查点密集地区），仅作描述，不作推断",
        }

    # ---------------- 地形命名表 ---------------- #
    terrain_tables = {
        "hard_nearest_range": named_table(hard, table["range_name"], table["edge_km"]),
        "hard_nearest_river": named_table(hard, table["river_name"], table["edge_km"]),
        "soft_nearest_range": named_table(soft, table["range_name"], table["edge_km"]),
        "soft_nearest_river": named_table(soft, table["river_name"], table["edge_km"]),
    }
    existing = json.loads((gd.OUTPUT / "analysis-results.json").read_text("utf8"))
    existing_terrain = existing.get("terrain", {})
    comparison = {
        "range": compare_with_existing(
            terrain_tables["hard_nearest_range"],
            existing_terrain.get("hard_boundary_nearest_range", [])),
        "river": compare_with_existing(
            terrain_tables["hard_nearest_river"],
            existing_terrain.get("hard_boundary_nearest_river", [])),
        "existing_caveats": existing_terrain.get("caveats", []),
    }

    # ---------------- 高概率候选清单 ---------------- #
    # 只在不含「现代政区」的特征组里选模型：清单是给历史重划做参考的，
    # 用现代省界去预测会把「省界本身就是历史产物」这件事混进来。
    best_key = max(
        (k for k in results_a if k.endswith("_地形+几何+历史政区")),
        key=lambda k: results_a[k]["spatial_block_cv"]["pr_auc"],
    )
    kind_best, set_best = best_key.split("_", 1)
    names_best = FEATURE_SETS[set_best]
    x_best = matrix(names_best)[mask_a]
    oof_best, _, _ = oof_predict(
        x_best, y_a, folds[mask_a], table["ei"][mask_a], table["ej"][mask_a],
        kind_best, purge=False,
    )
    full_model = make_model(kind_best)
    full_model.fit(x_best, y_a)
    p_full = full_model.predict_proba(matrix(names_best))[:, 1]
    p_oof_all = np.full(m, np.nan)
    p_oof_all[mask_a] = oof_best

    candidates = np.nonzero(~is_b)[0]
    order = candidates[np.argsort(-np.nan_to_num(p_oof_all[candidates], nan=-1))]

    # 诊断：候选边的端点县是否本身就挨着一条硬边界
    hard_counties = np.zeros(counties.n, dtype=bool)
    hard_counties[table["ei"][hard]] = True
    hard_counties[table["ej"][hard]] = True

    shortlist = []
    for k in order[:TOP_N]:
        i, j = int(table["ei"][k]), int(table["ej"][k])
        shortlist.append({
            "rank": len(shortlist) + 1,
            "unit_a": counties.ids[i], "name_a": counties.names[i],
            "unit_b": counties.ids[j], "name_b": counties.names[j],
            "province_a": counties.provinces[i], "province_b": counties.provinces[j],
            "dialect_a": _group_label(counties, i), "dialect_b": _group_label(counties, j),
            "multi_dialect_endpoint": bool((not counties.single[i]) or (not counties.single[j])),
            "endpoint_touches_hard_boundary": bool(hard_counties[i] or hard_counties[j]),
            "oof_probability": _round(float(p_oof_all[k])),
            "full_fit_probability": _round(float(p_full[k])),
            "edge_km": _round(float(table["edge_km"][k]), 1),
            "lat": _round(float(table["border_lat"][k]), 3),
            "lon": _round(float(table["border_lon"][k]), 3),
            "nearest_river": table["river_name"][k],
            "river_km": _round(float(table["river_km"][k]), 1),
            "nearest_range": table["range_name"][k],
            "range_km": _round(float(table["range_km"][k]), 1),
            "hist_same_ratio": _round(float(table["hist_same_ratio"][k]), 3),
            "cross_province": bool(counties.provinces[i] != counties.provinces[j]),
            "block": int(folds[k]),
        })
    shortlist_share_touching_hard = _round(float(np.mean(
        [r["endpoint_touches_hard_boundary"] for r in shortlist]))) if shortlist else None

    # ---------------- 图 ---------------- #
    figures = []
    figures.append(str(figure_curves(
        curve_payload, gd.OUTPUT / "boundary-prediction-curves.png")))
    figures.append(str(figure_importance(
        permutation["importance"], coefs["standardized_coefficient"],
        gd.OUTPUT / "boundary-prediction-importance.png")))
    figures.append(str(figure_map(
        counties, table, folds, order[:TOP_N],
        gd.OUTPUT / "boundary-prediction-map.png")))
    figures.append(str(figure_features(
        table, gd.OUTPUT / "boundary-prediction-features.png")))

    # ---------------- 单变量对照 ---------------- #
    univariate = {}
    for name in feature_order:
        values = table["features"][name][mask_a]
        ok = ~np.isnan(values)
        if ok.sum() < 100 or len(np.unique(y_a[ok])) < 2:
            continue
        auc = float(roc_auc_score(y_a[ok], values[ok]))
        univariate[name] = {
            "label": FEATURE_LABELS[name],
            "roc_auc": _round(auc),
            "roc_auc_direction_inverted": _round(max(auc, 1 - auc)),
            "missing": int((~ok).sum()),
        }

    # ---------------- 分桶对照（直接对 terrain 一节的结论） ---------------- #
    ratio = table["hist_same_ratio"]
    contingency_tables = {
        "range_within_25km": contingency(
            [table["range_km"] <= THRESHOLD_KM, table["range_km"] > THRESHOLD_KM],
            ["25 km 内有山脉", "25 km 外"], hard, mask_a),
        "river_within_25km": contingency(
            [table["river_km"] <= THRESHOLD_KM, table["river_km"] > THRESHOLD_KM],
            ["25 km 内有河流", "25 km 外"], hard, mask_a),
        "hist_same_ratio": contingency(
            [ratio == 0, (ratio > 0) & (ratio < 0.6), ratio >= 0.6],
            ["任何朝代都不同属一政区", "同属比例 0–0.6", "同属比例 ≥0.6"], hard, mask_a),
        "cross_province": contingency(
            [table["features"]["diff_province"] > 0,
             table["features"]["diff_province"] == 0],
            ["跨省", "同省"], hard, mask_a),
    }

    payload = {
        "meta": {
            "script": "analysis/geoai_boundary_prediction.py",
            "seed": SEED,
            "blocks": BLOCKS,
            "terrain_threshold_km": THRESHOLD_KM,
            "output_only": ["output/boundary-prediction.json",
                            "output/boundary-prediction-*.png"],
            "note": "只做实验：不写 data/，不改 map.js 与任何现有文件。",
        },
        "dataset": {
            "counties": counties.n,
            "edges": m,
            "boundary_edges": int(is_b.sum()),
            "hard_edges": int(hard.sum()),
            "soft_edges": int(soft.sum()),
            "non_boundary_edges": int((~is_b).sum()),
            "single_dialect_counties": int(counties.single.sum()),
            "multi_dialect_counties": int((~counties.single).sum()),
            "dialect_groups": len(counties.groups),
            "edge_point_is_centroid_fallback": int(table["border_point_is_fallback"].sum()),
            "comparison_with_analysis_results_json": {
                "analysis_results_boundary_edges": existing["boundary_structure"]["boundary_edges"],
                "analysis_results_hard_km": existing["boundary_structure"]["hard_boundary_km"],
                "note": "output/analysis-results.json 记录的边界数字与本次按当前 data/ "
                        "重新算出来的不完全一致（见 boundary_edges 与本表 boundary_edges），"
                        "说明 data/ 在该结果生成之后有变动；本实验一律以当前 data/ 为准，"
                        "与旧结果的对照只作方向性参考。",
            },
        },
        "label_schemes": sample_sizes,
        "label_rationale": (
            "主方案 A 只在「两端都是单一方言县」的边上学习：正类是两端大区不同的边，"
            "负类是两端方言组成完全相同的边。软边界（至少一端是多方言县）被整条剔除，"
            "因为这类边是否为边界在定义上就模糊——它同时是方言交界，又只是"
            "「一端县内并存两种大区」的记账结果；放进正类会把定义本身当成信号，"
            "放进负类又与事实矛盾。方案 B、C 作为稳健性对照。"
        ),
        "feature_groups": {k: {n: FEATURE_LABELS[n] for n in v}
                           for k, v in FEATURE_GROUPS.items()},
        "feature_sets": {k: v for k, v in FEATURE_SETS.items()},
        "historical": {
            "regions_total": table["hist_regions_total"],
            "counties_covered": table["hist_counties_covered"],
            "era_coverage": table["hist_era_coverage"],
            "note": "「同属一个历史政区」按朝代分别判断；hist_same_ratio 是"
                    "「两端都被覆盖的朝代里，两县同属一政区的比例」。",
        },
        "lexical": lexical_check,
        "baselines": baselines,
        "univariate_roc_auc": univariate,
        "contingency_hard_rate": contingency_tables,
        "scheme_A": results_a,
        "other_schemes": results_other,
        "block_sensitivity": block_sensitivity,
        "block_note": (
            "硬边界在空间上高度聚集：8 个空间块里只有一部分块含正类，"
            "因此折间方差大（见各模型的 spatial_block_cv_per_fold）。"
            "block_sensitivity 给出 4 / 8 / 16 块的结果，块越少训练与测试离得越远。"
        ),
        "interpretability": {
            "feature_set": "地形+几何+历史政区",
            "permutation_importance_logreg": permutation,
            "permutation_importance_rf": permutation_rf,
            "logreg_standardized_coefficients": coefs,
            "rf_impurity_importance": rf_imp,
        },
        "terrain_named": terrain_tables,
        "terrain_comparison_with_existing": comparison,
        "terrain_note": (
            "本实验用共享边界段上的代表点算地形距离；analysis-results.json 的 terrain "
            "一节用的是两县质心连线中点。两套数字方向一致但不完全相同，"
            "对照时以「哪些山脉/河流最常成为硬边界」的排序为准。"
        ),
        "shortlist_model": {
            "key": best_key,
            "features": names_best,
            "oof_metrics": results_a[best_key]["spatial_block_cv"],
            "precision_at_k_oof": results_a[best_key]["precision_at_k_oof"],
            "share_of_shortlist_touching_an_existing_hard_boundary":
                shortlist_share_touching_hard,
            "note": "清单按折外（out-of-fold）概率排序，避免全量拟合的自评乐观；"
                    "full_fit_probability 仅供对照。注意折外概率来自 8 个不同的模型，"
                    "跨折之间只能大致比较。share_of_shortlist_touching_an_existing_"
                    "hard_boundary 说明候选有多少是「贴着已知硬边界的邻居」，"
                    "这决定了清单是在发现新边界区，还是只在已知边界带内部打转。",
        },
        "shortlist_high_probability_not_boundary": shortlist,
        "figures": figures,
    }

    OUTPUT_JSON.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2, default=str), encoding="utf8"
    )
    print(f"写出 {OUTPUT_JSON}")
    for path in figures:
        print(f"写出 {path}")
    print(json.dumps({
        "dataset": payload["dataset"],
        "label_schemes": sample_sizes,
        "scheme_A": {k: v["spatial_block_cv"] for k, v in results_a.items()},
        "shortlist_model": best_key,
    }, ensure_ascii=False, indent=2, default=str))


if __name__ == "__main__":
    main()
