"""词汇距离、主坐标分析、空间插值与距离衰减。

调查点数据来自两部词表（北大 1964、刘俐李等 2007），概念用中文检索名统一。
``data/survey-corpus-ext.json`` 到位后同一套函数直接吃到更多调查点——但只吃
受控概念表里的概念、且只吃覆盖度达标的调查点，详见 ``geoai_data`` 的
「受控概念表与概念别名」一节。
"""

from __future__ import annotations

import numpy as np

from geoai_data import Lexicon, haversine_km


# --------------------------------------------------------------------------- #
# 词汇距离
# --------------------------------------------------------------------------- #
def place_concept_matrix(lexicon: Lexicon) -> tuple[list[str], list[str], dict]:
    """整理成 place × concept → 词形集合。

    只取受控概念表里的概念、且只取覆盖度达标的调查点：概念名不在受控表内的
    记录（扩充语料里的词典释义、字表栏目、英文释义）不参与跨点比较。
    """
    places = list(lexicon.comparative_places)
    table = {
        key: values for key, values in lexicon.comparative_forms.items() if values
    }
    concepts = sorted({c for (_, c) in table})
    return places, concepts, table


def all_places(lexicon: Lexicon) -> list[str]:
    """全部调查点（含覆盖度不达标的扩充调查点），用于特征词这类「按概念取证」的分析。"""
    return sorted(lexicon.places)



def lexical_distance(
    places: list[str], table: dict, min_shared: int = 20
) -> tuple[np.ndarray, np.ndarray]:
    """成对词汇距离 = 共同概念中词形集合互不相交的比例。

    返回距离矩阵与共同概念数矩阵；共同概念不足 ``min_shared`` 的配对记为 NaN。
    """
    n = len(places)
    dist = np.full((n, n), np.nan)
    shared = np.zeros((n, n), dtype=int)
    by_place: dict[str, dict[str, set]] = {p: {} for p in places}
    for (place, concept), forms in table.items():
        if place in by_place:
            by_place[place][concept] = forms
    for i in range(n):
        dist[i, i] = 0.0
        for j in range(i + 1, n):
            common = set(by_place[places[i]]) & set(by_place[places[j]])
            shared[i, j] = shared[j, i] = len(common)
            if len(common) < min_shared:
                continue
            mismatch = sum(
                1 for c in common if by_place[places[i]][c].isdisjoint(by_place[places[j]][c])
            )
            dist[i, j] = dist[j, i] = mismatch / len(common)
    return dist, shared


def geographic_distance(lexicon: Lexicon, places: list[str]) -> np.ndarray:
    lat = np.array([lexicon.places[p]["latitude"] for p in places])
    lon = np.array([lexicon.places[p]["longitude"] for p in places])
    return haversine_km(lat[:, None], lon[:, None], lat[None, :], lon[None, :])


# --------------------------------------------------------------------------- #
# 主坐标分析（PCoA）
# --------------------------------------------------------------------------- #
def pcoa(dist: np.ndarray, dimensions: int = 6) -> tuple[np.ndarray, np.ndarray]:
    """经典多维尺度分析，返回坐标与各轴解释比例。"""
    filled = np.where(np.isnan(dist), np.nanmean(dist), dist)
    np.fill_diagonal(filled, 0.0)
    a = -0.5 * filled**2
    b = a - a.mean(axis=1, keepdims=True) - a.mean(axis=0, keepdims=True) + a.mean()
    values, vectors = np.linalg.eigh(b)
    order = np.argsort(values)[::-1]
    values, vectors = values[order], vectors[:, order]
    positive = values > 1e-9
    coords = vectors[:, positive] * np.sqrt(values[positive])
    share = values[positive] / values[positive].sum()
    return coords[:, :dimensions], share[:dimensions]


# --------------------------------------------------------------------------- #
# 反距离加权插值
# --------------------------------------------------------------------------- #
def idw(
    src_lat: np.ndarray, src_lon: np.ndarray, values: np.ndarray,
    dst_lat: np.ndarray, dst_lon: np.ndarray,
    power: float = 2.0, k: int | None = None, chunk: int = 512,
) -> tuple[np.ndarray, np.ndarray]:
    """反距离加权插值。

    返回插值结果与「到最近调查点的距离」，后者作为插值支撑度指标。
    """
    values = np.atleast_2d(values)
    if values.shape[0] != len(src_lat):
        values = values.T
    out = np.empty((len(dst_lat), values.shape[1]))
    support = np.empty(len(dst_lat))
    for start in range(0, len(dst_lat), chunk):
        sl = slice(start, start + chunk)
        d = haversine_km(
            dst_lat[sl, None], dst_lon[sl, None], src_lat[None, :], src_lon[None, :]
        )
        support[sl] = d.min(axis=1)
        if k is not None and k < d.shape[1]:
            cutoff = np.partition(d, k - 1, axis=1)[:, k - 1][:, None]
            d = np.where(d <= cutoff, d, np.inf)
        w = 1.0 / np.power(np.maximum(d, 1e-6), power)
        out[sl] = (w @ values) / w.sum(axis=1, keepdims=True)
    return out, support


# --------------------------------------------------------------------------- #
# 距离衰减与 Mantel 检验
# --------------------------------------------------------------------------- #
def upper(matrix: np.ndarray) -> np.ndarray:
    idx = np.triu_indices_from(matrix, k=1)
    return matrix[idx]


def mantel(d1: np.ndarray, d2: np.ndarray, permutations: int = 999, seed: int = 20261213) -> dict:
    """Mantel 检验：两个距离矩阵上三角的 Pearson 相关，置换行与列。"""
    a, b = upper(d1), upper(d2)
    ok = ~(np.isnan(a) | np.isnan(b))
    a, b = a[ok], b[ok]
    if len(a) < 5:
        return {"r": None, "p_value": None, "pairs": int(len(a))}
    observed = float(np.corrcoef(a, b)[0, 1])
    rng = np.random.default_rng(seed)
    n = d1.shape[0]
    hits = 0
    for _ in range(permutations):
        perm = rng.permutation(n)
        shuffled = upper(d2[np.ix_(perm, perm)])
        shuffled = shuffled[ok]
        if np.corrcoef(a, shuffled)[0, 1] >= observed - 1e-12:
            hits += 1
    return {"r": observed, "p_value": (hits + 1) / (permutations + 1), "pairs": int(len(a))}


def ibd_curve(
    geo_km: np.ndarray, lex: np.ndarray, bins=None
) -> dict:
    """语言距离随地理距离的衰减曲线。"""
    if bins is None:
        bins = np.array([0, 100, 200, 300, 500, 750, 1000, 1500, 2000, 3000, 5000], float)
    g, l = upper(geo_km), upper(lex)
    ok = ~np.isnan(l)
    g, l = g[ok], l[ok]
    centres, means, counts = [], [], []
    for b in range(len(bins) - 1):
        sel = (g >= bins[b]) & (g < bins[b + 1])
        if sel.sum() < 5:
            continue
        centres.append(float((bins[b] + bins[b + 1]) / 2))
        means.append(float(l[sel].mean()))
        counts.append(int(sel.sum()))
    return {"distance_km": centres, "mean_lexical_distance": means, "pairs": counts}


def barrier_regression(
    geo_km: np.ndarray, lex: np.ndarray, same_group: np.ndarray,
    permutations: int = 999, seed: int = 20261213,
) -> dict:
    """语言距离 ~ 地理距离 + 是否同方言大区。

    「同大区」系数就是控制距离之后，同大区配对比跨大区配对少掉的语言距离，
    即方言大区边界带来的「台阶」。显著性用置换大区标签得到，双侧。
    """
    g, l, s = upper(geo_km), upper(lex), upper(same_group).astype(float)
    ok = ~np.isnan(l)
    g, l, s = g[ok], l[ok], s[ok]
    design = np.column_stack([np.ones(len(g)), g / 1000.0, s])
    beta, *_ = np.linalg.lstsq(design, l, rcond=None)
    rng = np.random.default_rng(seed)
    n = geo_km.shape[0]
    hits = 0
    for _ in range(permutations):
        perm = rng.permutation(n)
        s_perm = upper(same_group[np.ix_(perm, perm)].astype(float))[ok]
        d2 = np.column_stack([np.ones(len(g)), g / 1000.0, s_perm])
        b2, *_ = np.linalg.lstsq(d2, l, rcond=None)
        if abs(b2[2]) >= abs(beta[2]) - 1e-12:
            hits += 1
    return {
        "intercept": float(beta[0]),
        "slope_per_1000km": float(beta[1]),
        "same_group_effect": float(beta[2]),
        "p_value": (hits + 1) / (permutations + 1),
        "pairs": int(len(g)),
    }


# --------------------------------------------------------------------------- #
# 特征词
# --------------------------------------------------------------------------- #
def feature_word_table(
    lexicon: Lexicon, places: list[str], concept: str, keywords: list[str]
) -> tuple[np.ndarray, np.ndarray]:
    """某概念下，地点词形是否包含任一关键词。

    返回 ``(取值, attested 掩码)``：没记录该概念的地点取 NaN 并在掩码里记 False。
    「没记录」不等于「不用这个词」，不能记成 0——那会把词表覆盖度当成词形分布。
    """
    values = np.full(len(places), np.nan)
    for idx, place in enumerate(places):
        forms = lexicon.controlled_forms.get((place, concept))
        if not forms:
            continue
        values[idx] = float(any(any(k in f for k in keywords) for f in forms))
    return values, ~np.isnan(values)


def keyword_surface(
    lexicon: Lexicon, places: list[str], concept: str, keywords: list[str],
    dst_lat: np.ndarray, dst_lon: np.ndarray, power: float = 2.0,
) -> dict:
    """只用记录了该概念的调查点做反距离加权插值。"""
    values, attested = feature_word_table(lexicon, places, concept, keywords)
    used = [p for p, ok in zip(places, attested) if ok]
    target = values[attested]
    lat = np.array([lexicon.places[p]["latitude"] for p in used])
    lon = np.array([lexicon.places[p]["longitude"] for p in used])
    surface, support = idw(lat, lon, target, dst_lat, dst_lon, power=power)
    return {
        "surface": surface.ravel(), "support_km": support, "points": target,
        "attested": attested, "places": used,
    }
