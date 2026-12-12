"""空间约束聚类与空间分块交叉验证的随机森林。

两个方法回答两个不同的问题：

- 空间约束聚类 + 调整兰德指数（ARI）：不借助官方标签，仅凭词汇证据插值出的
  连续表面，能否复原官方方言大区？
- 随机森林 + 空间分块交叉验证：仅凭空间位置与邻域组成，能解释多少方言差异？
  分块验证把训练与测试在地理上分开，衡量的是「外推到新地区」而不是「在邻县
  之间插值」。
"""

from __future__ import annotations

import numpy as np
from scipy import sparse
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import adjusted_rand_score, balanced_accuracy_score, f1_score
from sklearn.model_selection import KFold
from sklearn.preprocessing import StandardScaler

from geoai_data import Counties


# --------------------------------------------------------------------------- #
# 空间约束聚类
# --------------------------------------------------------------------------- #
def constrained_ward(
    features: np.ndarray, connectivity: sparse.csr_matrix, k_values=range(2, 21)
) -> dict:
    """带连通性约束的 Ward 层次聚类，返回各 k 的标签。"""
    labels = {}
    for k in k_values:
        model = AgglomerativeClustering(
            n_clusters=k, connectivity=connectivity, linkage="ward"
        )
        labels[k] = model.fit_predict(features)
    return labels


def cluster_agreement(
    labels_by_k: dict, reference: np.ndarray, mask: np.ndarray | None = None
) -> list[dict]:
    """各 k 下聚类结果与官方大区的 ARI。"""
    if mask is None:
        mask = np.ones(len(reference), dtype=bool)
    out = []
    for k, labels in sorted(labels_by_k.items()):
        out.append({
            "k": int(k),
            "adjusted_rand": round(
                float(adjusted_rand_score(reference[mask], labels[mask])), 4
            ),
            "clusters_used": int(len(np.unique(labels[mask]))),
        })
    return out


# --------------------------------------------------------------------------- #
# 随机森林 + 空间分块交叉验证
# --------------------------------------------------------------------------- #
def spatial_blocks(coords: np.ndarray, blocks: int, seed: int = 42) -> np.ndarray:
    """用 KMeans 把空间坐标切成连续地块，作为交叉验证的折。"""
    return KMeans(n_clusters=blocks, random_state=seed, n_init=50).fit_predict(coords)


def _fit_predict(train_x, train_y, test_x, seed: int = 42) -> np.ndarray:
    if len(np.unique(train_y)) == 1:
        return np.full(len(test_x), train_y[0])
    model = RandomForestClassifier(
        n_estimators=400,
        min_samples_leaf=1,
        max_features="sqrt",
        class_weight="balanced_subsample",
        random_state=seed,
        n_jobs=-1,
    )
    model.fit(train_x, train_y)
    return model.predict(test_x)


def evaluate_rf(
    features: np.ndarray, labels: np.ndarray, folds: np.ndarray, seed: int = 42
) -> dict:
    """按给定折划分做交叉验证，返回整体与分方言大区指标。"""
    prediction = np.full(len(labels), -1)
    for held in np.unique(folds):
        train = folds != held
        test = folds == held
        if not test.any():
            continue
        scaler = StandardScaler().fit(features[train])
        prediction[test] = _fit_predict(
            scaler.transform(features[train]), labels[train],
            scaler.transform(features[test]), seed=seed,
        )
    return _metrics(labels, prediction)


def random_cv_rf(
    features: np.ndarray, labels: np.ndarray, splits: int = 8, seed: int = 42
) -> dict:
    """随机 K 折，作为空间分块结果的对照。"""
    folds = np.zeros(len(labels), dtype=int)
    kf = KFold(n_splits=splits, shuffle=True, random_state=seed)
    for idx, (_, test) in enumerate(kf.split(features)):
        folds[test] = idx
    return evaluate_rf(features, labels, folds, seed=seed)


def _metrics(labels: np.ndarray, prediction: np.ndarray) -> dict:
    present = sorted(np.unique(labels))
    recall = {}
    precision = {}
    for g in present:
        tp = int(((labels == g) & (prediction == g)).sum())
        fn = int(((labels == g) & (prediction != g)).sum())
        fp = int(((labels != g) & (prediction == g)).sum())
        recall[int(g)] = round(tp / (tp + fn), 4) if tp + fn else None
        precision[int(g)] = round(tp / (tp + fp), 4) if tp + fp else None
    return {
        "accuracy": round(float((labels == prediction).mean()), 4),
        "balanced_accuracy": round(float(balanced_accuracy_score(labels, prediction)), 4),
        "macro_f1": round(float(f1_score(labels, prediction, average="macro", zero_division=0)), 4),
        "recall_by_class": recall,
        "precision_by_class": precision,
        "n": int(len(labels)),
    }


def predict_multi_group(
    features_train: np.ndarray, labels_train: np.ndarray,
    features_multi: np.ndarray, presence_multi: np.ndarray, seed: int = 42
) -> dict:
    """把单一方言县训练出的模型用到多方言县，统计「预测大区是否落在实际集合内」。"""
    if len(features_multi) == 0:
        return {"n": 0, "hit_rate": None}
    scaler = StandardScaler().fit(features_train)
    model = RandomForestClassifier(
        n_estimators=400, max_features="sqrt", class_weight="balanced_subsample",
        random_state=seed, n_jobs=-1,
    )
    model.fit(scaler.transform(features_train), labels_train)
    predicted = model.predict(scaler.transform(features_multi))
    hit = presence_multi[np.arange(len(predicted)), predicted] > 0
    return {"n": int(len(predicted)), "hit_rate": round(float(hit.mean()), 4)}


def build_feature_sets(counties: Counties, neighbour_comp: np.ndarray) -> dict:
    coords = np.column_stack([counties.lon, counties.lat])
    return {
        "coords": coords,
        "neighbour_composition": neighbour_comp,
        "coords_and_neighbours": np.column_stack([coords, neighbour_comp]),
    }
