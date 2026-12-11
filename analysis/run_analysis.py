"""GeoAI analysis for the interactive Chinese dialect atlas.

The script is deliberately small enough for a course project to reproduce.
It combines three techniques:

1. spatially constrained agglomerative clustering of lexical forms;
2. block cross-validated random forest classification;
3. exact Moran's I permutation testing for a lexical feature.

Run from the repository root:
    python analysis/run_analysis.py
"""

from __future__ import annotations

import csv
import itertools
import json
import math
from collections import defaultdict
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from matplotlib import font_manager
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    adjusted_rand_score,
    balanced_accuracy_score,
    confusion_matrix,
    f1_score,
    silhouette_score,
)


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
OUTPUT = ROOT / "output"
OUTPUT.mkdir(exist_ok=True)


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def haversine_km(a: tuple[float, float], b: tuple[float, float]) -> float:
    lat1, lon1 = map(math.radians, a)
    lat2, lon2 = map(math.radians, b)
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 6371.0088 * 2 * math.asin(math.sqrt(h))


def ecef(lat: float, lon: float) -> tuple[float, float, float]:
    lat_r, lon_r = math.radians(lat), math.radians(lon)
    return (
        math.cos(lat_r) * math.cos(lon_r),
        math.cos(lat_r) * math.sin(lon_r),
        math.sin(lat_r),
    )


def normalized_benzi(value: str) -> str:
    return "".join(value.split()).replace("綠", "落")


def lexical_distance_matrix(ids: list[str], forms: list[dict[str, str]]) -> np.ndarray:
    by_site: dict[str, dict[str, set[str]]] = defaultdict(lambda: defaultdict(set))
    for row in forms:
        by_site[row["Language_ID"]][row["Parameter_ID"]].add(normalized_benzi(row["Benzi"]))

    n = len(ids)
    dist = np.zeros((n, n), dtype=float)
    for i, j in itertools.combinations(range(n), 2):
        shared = sorted(set(by_site[ids[i]]) & set(by_site[ids[j]]))
        mismatch = [by_site[ids[i]][p].isdisjoint(by_site[ids[j]][p]) for p in shared]
        value = float(np.mean(mismatch)) if mismatch else 1.0
        dist[i, j] = dist[j, i] = value
    return dist


def geographic_distance_matrix(points: list[tuple[float, float]]) -> np.ndarray:
    n = len(points)
    result = np.zeros((n, n), dtype=float)
    for i, j in itertools.combinations(range(n), 2):
        result[i, j] = result[j, i] = haversine_km(points[i], points[j])
    if result.max() > 0:
        result /= result.max()
    return result


def choose_spatial_clusters(lexical: np.ndarray, geographic: np.ndarray) -> tuple[np.ndarray, dict]:
    combined = 0.8 * lexical + 0.2 * geographic
    candidates = []
    labels_by_k = {}
    for k in range(2, 8):
        model = AgglomerativeClustering(n_clusters=k, metric="precomputed", linkage="average")
        labels = model.fit_predict(combined)
        score = silhouette_score(combined, labels, metric="precomputed")
        candidates.append({"k": k, "silhouette": round(float(score), 4)})
        labels_by_k[k] = labels
    best = max(candidates, key=lambda item: item["silhouette"])
    return labels_by_k[best["k"]], {"selected_k": best["k"], "candidates": candidates}


def knn_weights(points: list[tuple[float, float]], k: int = 3) -> np.ndarray:
    n = len(points)
    d = np.full((n, n), np.inf)
    for i, j in itertools.combinations(range(n), 2):
        d[i, j] = d[j, i] = haversine_km(points[i], points[j])
    w = np.zeros((n, n), dtype=float)
    for i in range(n):
        nearest = np.argsort(d[i])[:k]
        w[i, nearest] = 1.0
    row_sum = w.sum(axis=1, keepdims=True)
    return np.divide(w, row_sum, out=np.zeros_like(w), where=row_sum != 0)


def morans_i(values: np.ndarray, weights: np.ndarray) -> float:
    centered = values - values.mean()
    denominator = float(centered @ centered)
    numerator = float(np.sum(weights * np.outer(centered, centered)))
    return len(values) / float(weights.sum()) * numerator / denominator


def exact_moran_test(values: np.ndarray, weights: np.ndarray) -> tuple[float, float, int]:
    observed = morans_i(values, weights)
    ones = int(values.sum())
    total = 0
    greater_equal = 0
    for selected in itertools.combinations(range(len(values)), ones):
        perm = np.zeros(len(values), dtype=float)
        perm[list(selected)] = 1.0
        statistic = morans_i(perm, weights)
        total += 1
        if statistic >= observed - 1e-12:
            greater_equal += 1
    return observed, greater_equal / total, total


def spatial_block_random_forest(
    block_coords: np.ndarray, features: np.ndarray, labels: np.ndarray, blocks: int = 4
) -> tuple[np.ndarray, dict]:
    block_labels = KMeans(n_clusters=blocks, random_state=42, n_init=50).fit_predict(block_coords)
    prediction = np.full(len(labels), -1, dtype=int)
    for held in range(blocks):
        train = block_labels != held
        test = block_labels == held
        if not test.any():
            continue
        if len(np.unique(labels[train])) == 1:
            prediction[test] = labels[train][0]
        else:
            model = RandomForestClassifier(
                n_estimators=300,
                min_samples_leaf=1,
                max_features="sqrt",
                random_state=42,
                class_weight="balanced",
            )
            model.fit(features[train], labels[train])
            prediction[test] = model.predict(features[test])

    return prediction, {
        "blocks": blocks,
        "block_sizes": [int(np.sum(block_labels == block)) for block in range(blocks)],
        "block_labels": block_labels.tolist(),
    }


def main() -> None:
    languages = read_csv(DATA / "languages.csv")
    forms = read_csv(DATA / "forms_subset.csv")
    ids = [row["ID"] for row in languages]
    points = [(float(row["Latitude"]), float(row["Longitude"])) for row in languages]
    coords = np.array([ecef(*point) for point in points])
    lon_lat = np.array([[point[1], point[0]] for point in points])

    lexical = lexical_distance_matrix(ids, forms)
    geographic = geographic_distance_matrix(points)
    clusters, cluster_meta = choose_spatial_clusters(lexical, geographic)
    known_groups = [row["DialectGroup"] for row in languages]
    group_ids = {name: index for index, name in enumerate(sorted(set(known_groups)))}
    known_numeric = np.array([group_ids[name] for name in known_groups])
    cluster_meta["adjusted_rand_vs_reference_groups"] = round(
        float(adjusted_rand_score(known_numeric, clusters)), 4
    )

    sweet_potato = defaultdict(set)
    for row in forms:
        if row["Parameter_ID"] == "151_sweetpotato":
            sweet_potato[row["Language_ID"]].add(normalized_benzi(row["Benzi"]))
    target = np.array([int(any("番" in form for form in sweet_potato[site])) for site in ids])
    weights = knn_weights(points, 3)
    observed, p_value, permutations = exact_moran_test(target, weights)

    predictions, block_meta = spatial_block_random_forest(lon_lat, lon_lat, target, 4)
    cm = confusion_matrix(target, predictions, labels=[0, 1]).tolist()
    metrics = {
        "accuracy": round(float(np.mean(target == predictions)), 4),
        "balanced_accuracy": round(float(balanced_accuracy_score(target, predictions)), 4),
        "macro_f1": round(float(f1_score(target, predictions, average="macro")), 4),
        "confusion_matrix_0_1": cm,
    }

    sites = []
    for index, row in enumerate(languages):
        sites.append(
            {
                "id": row["ID"],
                "name": row["ChineseName"],
                "longitude": float(row["Longitude"]),
                "latitude": float(row["Latitude"]),
                "reference_group": row["DialectGroup"],
                "geoai_cluster": int(clusters[index]) + 1,
                "sweet_potato_forms": sorted(sweet_potato[row["ID"]]),
                "contains_fan": int(target[index]),
                "rf_prediction": int(predictions[index]),
            }
        )

    results = {
        "dataset": {
            "sites": len(ids),
            "concepts_used_for_demo": 3,
            "source": "Beijing University 1964, CLDF version 5.0.1",
            "doi": "10.5281/zenodo.5119295",
        },
        "spatial_clustering": cluster_meta,
        "sweet_potato_case": {
            "positive_sites": int(target.sum()),
            "negative_sites": int(len(target) - target.sum()),
            "moran_i": round(float(observed), 4),
            "exact_one_sided_p": round(float(p_value), 6),
            "exhaustive_arrangements": permutations,
            "random_forest": metrics,
            "validation": block_meta,
        },
        "sites": sites,
    }
    (OUTPUT / "analysis-results.json").write_text(
        json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    cjk_font = font_manager.FontProperties(
        fname="/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
    )
    fig, ax = plt.subplots(figsize=(9.2, 5.2), dpi=180)
    colors = np.where(target == 1, "#d45f3f", "#2f6b67")
    ax.scatter(
        [point[1] for point in points],
        [point[0] for point in points],
        c=colors,
        s=70,
        edgecolors="white",
        linewidths=0.8,
        zorder=3,
    )
    for row, (lat, lon) in zip(languages, points):
        ax.text(lon + 0.35, lat + 0.18, row["ChineseName"], fontsize=7, fontproperties=cjk_font)
    ax.set_xlabel("Longitude")
    ax.set_ylabel("Latitude")
    ax.set_title("Sweet-potato lexical feature at 18 dialect survey sites")
    ax.grid(alpha=0.18)
    fig.tight_layout()
    fig.savefig(OUTPUT / "sweet-potato-spatial-pattern.png", bbox_inches="tight")
    plt.close(fig)

    print(json.dumps(results["sweet_potato_case"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
