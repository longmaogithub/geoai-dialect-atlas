"""空间统计：全局/局部自相关、邻域异质性、交界带与边界密度。

全部按公式自己实现（环境没有 pysal），权重矩阵来自 ``geoai_data`` 的 Queen 邻接。
"""

from __future__ import annotations

import numpy as np
from scipy import sparse

from geoai_data import Counties, haversine_km


# --------------------------------------------------------------------------- #
# 邻域组成与异质性
# --------------------------------------------------------------------------- #
def neighbour_composition(counties: Counties) -> np.ndarray:
    """行标准化邻接矩阵乘组成矩阵，得到每个县的邻域平均方言组成。"""
    return np.asarray(counties.W @ counties.comp)


def neighbourhood_heterogeneity(counties: Counties) -> np.ndarray:
    """邻域组成的 Simpson 异质性 H = 1 − Σ p_g²。

    深入某一方言腹地时邻域只有一种大区，H = 0；两三种大区各占一半时 H 接近 0.5。
    """
    nbr = neighbour_composition(counties)
    return 1.0 - (nbr**2).sum(axis=1)


def own_group_share(counties: Counties) -> np.ndarray:
    """邻县与自己共享方言大区的加权比例。

    单一方言县就是「邻居中同方言的比例」，多方言县按自身组成加权。
    """
    nbr = neighbour_composition(counties)
    return (counties.comp * nbr).sum(axis=1)


def edge_dissimilarity(counties: Counties) -> np.ndarray:
    """每条邻接边的方言组成相异度 d = 1 − Σ min(p_i, p_j)，取值 0–1。"""
    i = np.array([e[0] for e in counties.edges])
    j = np.array([e[1] for e in counties.edges])
    overlap = np.minimum(counties.comp[i], counties.comp[j]).sum(axis=1)
    return 1.0 - overlap


def boundary_intensity(counties: Counties, dissimilarity: np.ndarray) -> dict:
    """每个县的方言边界长度、边界占县界比例与多方言标记。"""
    n = counties.n
    boundary_len = np.zeros(n)
    perimeter = np.zeros(n)
    for (i, j), d in zip(counties.edges, dissimilarity):
        length = counties.edge_length_km[(i, j)]
        perimeter[i] += length
        perimeter[j] += length
        if d > 0:
            boundary_len[i] += length
            boundary_len[j] += length
    share = np.divide(boundary_len, perimeter, out=np.zeros(n), where=perimeter > 0)
    return {
        "boundary_length_km": boundary_len,
        "perimeter_km": perimeter,
        "boundary_share": share,
        "density_per_100km": boundary_len / np.maximum(counties.area_km2, 1) * 100,
    }


# --------------------------------------------------------------------------- #
# 全局自相关
# --------------------------------------------------------------------------- #
def morans_i(values: np.ndarray, W: sparse.csr_matrix) -> float:
    x = np.asarray(values, dtype=float)
    z = x - x.mean()
    denom = float(z @ z)
    if denom == 0:
        return float("nan")
    s0 = float(W.sum())
    lag = W @ z
    return len(x) / s0 * float(z @ lag) / denom


def moran_permutation(
    values: np.ndarray, W: sparse.csr_matrix, permutations: int = 999, seed: int = 20261213
) -> dict:
    """Moran's I 的随机置换检验（单侧，检验正空间自相关）。"""
    x = np.asarray(values, dtype=float)
    observed = morans_i(x, W)
    n = len(x)
    rng = np.random.default_rng(seed)
    s0 = float(W.sum())
    Wd = W.tocsr()
    centre = x - x.mean()
    denom = float(centre @ centre)
    if denom == 0:
        return {"moran_i": None, "expected": -1 / (n - 1), "p_value": None,
                "permutations": 0, "z_score": None}
    hits = 0
    sims = np.empty(permutations)
    for k in range(permutations):
        perm = rng.permutation(centre)
        sims[k] = n / s0 * float(perm @ (Wd @ perm)) / denom
        if sims[k] >= observed - 1e-12:
            hits += 1
    return {
        "moran_i": float(observed),
        "expected": -1.0 / (n - 1),
        "p_value": (hits + 1) / (permutations + 1),
        "permutations": permutations,
        "z_score": float((observed - sims.mean()) / (sims.std(ddof=1) or np.nan)),
        "sim_mean": float(sims.mean()),
        "sim_sd": float(sims.std(ddof=1)),
    }


# --------------------------------------------------------------------------- #
# 局部自相关（Getis-Ord Gi*）
# --------------------------------------------------------------------------- #
def getis_ord_gi(
    values: np.ndarray, Wbin: sparse.csr_matrix, star: bool = True
) -> np.ndarray:
    """Getis-Ord Gi*（star=True 时权重含自身）。"""
    x = np.asarray(values, dtype=float)
    n = len(x)
    W = Wbin + sparse.eye(n, format="csr") if star else Wbin
    W = W.tocsr()
    wsum = np.asarray(W.sum(axis=1)).ravel()
    w2sum = np.asarray(W.multiply(W).sum(axis=1)).ravel()
    mean = x.mean()
    sd = x.std(ddof=0)
    if sd == 0:
        return np.zeros(n)
    lag = W @ x
    denom = sd * np.sqrt((n * w2sum - wsum**2) / (n - 1))
    return (lag - mean * wsum) / np.where(denom == 0, np.nan, denom)


def gi_permutation(
    values: np.ndarray, Wbin: sparse.csr_matrix, permutations: int = 499,
    seed: int = 20261213, star: bool = True,
) -> dict:
    """Gi* 的置换显著性：每次重排属性值，重算全部局部统计量。"""
    x = np.asarray(values, dtype=float)
    observed = getis_ord_gi(x, Wbin, star=star)
    n = len(x)
    rng = np.random.default_rng(seed)
    exceed = np.zeros(n)
    total = np.zeros(n)
    for _ in range(permutations):
        sim = getis_ord_gi(rng.permutation(x), Wbin, star=star)
        exceed += np.abs(sim) >= np.abs(observed)
        total += 1
    p = (exceed + 1) / (total + 1)
    return {"z": observed, "p": p}


# --------------------------------------------------------------------------- #
# 交界带：到边界的距离与衰减剖面
# --------------------------------------------------------------------------- #
def boundary_midpoints(counties: Counties, dissimilarity: np.ndarray) -> dict:
    """边界边中点坐标与长度，用于「到方言边界的距离」。"""
    i = np.array([e[0] for e in counties.edges])
    j = np.array([e[1] for e in counties.edges])
    mask = dissimilarity > 0
    lat = (counties.lat[i] + counties.lat[j]) / 2
    lon = (counties.lon[i] + counties.lon[j]) / 2
    length = np.array([counties.edge_length_km[e] for e in counties.edges])
    return {
        "i": i[mask], "j": j[mask], "lat": lat[mask], "lon": lon[mask],
        "length": length[mask], "dissimilarity": dissimilarity[mask],
        "all_i": i, "all_j": j, "all_lat": lat, "all_lon": lon, "all_length": length,
    }


def distance_to_points(
    lat: np.ndarray, lon: np.ndarray, plat: np.ndarray, plon: np.ndarray
) -> np.ndarray:
    """每个县质心到最近给定点的大圆距离（km）。"""
    out = np.empty(len(lat))
    for start in range(0, len(lat), 256):
        sl = slice(start, start + 256)
        d = haversine_km(
            lat[sl, None], lon[sl, None], plat[None, :], plon[None, :]
        )
        out[sl] = d.min(axis=1)
    return out


def decay_profile(
    distance_km: np.ndarray, value: np.ndarray, bins=None, max_km: float = 400.0
) -> dict:
    """按到边界距离分箱，统计均值，并拟合指数衰减 V(d) = V0·exp(−d/λ)。"""
    if bins is None:
        bins = np.arange(0, max_km + 1, 25.0)
    idx = np.digitize(distance_km, bins) - 1
    centres, means, counts = [], [], []
    for b in range(len(bins) - 1):
        sel = idx == b
        if sel.sum() < 8:
            continue
        centres.append(float((bins[b] + bins[b + 1]) / 2))
        means.append(float(value[sel].mean()))
        counts.append(int(sel.sum()))
    centres = np.array(centres)
    means = np.array(means)
    lam = None
    v0 = None
    if len(centres) >= 4 and (means > 1e-6).all():
        slope, intercept = np.polyfit(centres, np.log(means), 1)
        if slope < 0:
            lam = float(-1.0 / slope)
            v0 = float(np.exp(intercept))
    return {
        "distance_km": centres.tolist(),
        "mean": means.tolist(),
        "count": counts,
        "decay_length_km": lam,
        "v0": v0,
        "half_width_km": float(lam * np.log(2)) if lam else None,
    }


def nearest_group_distance(
    counties: Counties, group_a: int, group_b: int, points: dict
) -> np.ndarray:
    """单一方言县到最近的 A–B 边界中点的距离（km）。"""
    a = counties.groups.index(counties.groups[group_a]) if isinstance(group_a, str) else group_a
    b = counties.groups.index(counties.groups[group_b]) if isinstance(group_b, str) else group_b
    pair = np.array([
        (counties.primary[i] == a and counties.primary[j] == b)
        or (counties.primary[i] == b and counties.primary[j] == a)
        for i, j in zip(points["i"], points["j"])
    ])
    out = np.full(counties.n, np.nan)
    if not pair.any():
        return out
    d = distance_to_points(counties.lat, counties.lon, points["lat"][pair], points["lon"][pair])
    out[:] = d
    return out


# --------------------------------------------------------------------------- #
# 边界结构：软硬、带宽
# --------------------------------------------------------------------------- #
def boundary_pairs(
    counties: Counties, dissimilarity: np.ndarray, points: dict, near_km: float = 150.0
) -> list[dict]:
    """按方言大区对统计边界长度、软化度与交界带宽度。

    - **硬边界**：两端都是单一方言县且大区不同，是一条明确的线。
    - **软边界**：至少一端是多方言县，边界被一串过渡县代替。
    - **软化度** = 软边界长度 / 该大区对的边界总长度。
    - **交界带宽度** = 同时含两种大区、且距该边界 ``near_km`` 以内的县面积之和
      除以边界长度（面积/长度估计，单位 km）。县级数据分辨率约 50 km，
      低于这个量级的带宽只能理解为「接近一条线」。
    """
    hard: dict[tuple[int, int], float] = {}
    soft: dict[tuple[int, int], float] = {}
    for (i, j), d in zip(counties.edges, dissimilarity):
        if d <= 0:
            continue
        length = counties.edge_length_km[(i, j)]
        gi = set(np.nonzero(counties.presence[i])[0])
        gj = set(np.nonzero(counties.presence[j])[0])
        pairs = {tuple(sorted((a, b))) for a in gi for b in gj if a != b}
        if not pairs:
            continue
        share = length / len(pairs)
        is_hard = counties.single[i] and counties.single[j] and len(gi) == 1 and len(gj) == 1
        for key in pairs:
            (hard if is_hard else soft)[key] = (hard if is_hard else soft).get(key, 0.0) + share

    keys = sorted(set(hard) | set(soft), key=lambda k: -(hard.get(k, 0) + soft.get(k, 0)))
    out = []
    for key in keys:
        a, b = key
        total = hard.get(key, 0.0) + soft.get(key, 0.0)
        if total < 100:
            continue
        both = (counties.presence[:, a] > 0) & (counties.presence[:, b] > 0)
        pair_mask = np.array([
            (a in set(np.nonzero(counties.presence[i])[0]) and b in set(np.nonzero(counties.presence[j])[0]))
            or (b in set(np.nonzero(counties.presence[i])[0]) and a in set(np.nonzero(counties.presence[j])[0]))
            for i, j in zip(points["i"], points["j"])
        ])
        width = None
        near_count = 0
        if both.sum() >= 3 and pair_mask.any():
            d = distance_to_points(
                counties.lat, counties.lon, points["lat"][pair_mask], points["lon"][pair_mask]
            )
            near = both & (d <= near_km)
            near_count = int(near.sum())
            width = float(counties.area_km2[near].sum() / total)
        out.append({
            "group_a": counties.groups[a],
            "group_b": counties.groups[b],
            "name_a": counties.group_names[counties.groups[a]],
            "name_b": counties.group_names[counties.groups[b]],
            "boundary_km": round(total, 1),
            "hard_km": round(hard.get(key, 0.0), 1),
            "softness": round(1 - hard.get(key, 0.0) / total, 4),
            "mixed_counties": int(both.sum()),
            "mixed_counties_near_boundary": near_count,
            "belt_width_km": None if width is None else round(width, 1),
        })
    return out


def group_fragmentation(counties: Counties, dissimilarity: np.ndarray) -> list[dict]:
    """每个大区的空间紧凑度：同组邻接比例与「相对期望」的富集比。

    期望值取该大区在全国的占比，富集比 = 观察到的同组邻接比例 / 期望比例，
    这样不同规模的大区可以互相比较。
    """
    out = []
    n = counties.n
    for gi, gid in enumerate(counties.groups):
        members = counties.presence[:, gi] > 0
        if members.sum() < 20:
            continue
        same = 0
        total = 0
        for (i, j) in counties.edges:
            if not (members[i] or members[j]):
                continue
            total += 1
            if members[i] and members[j]:
                same += 1
        prevalence = members.mean()
        observed = same / total if total else float("nan")
        out.append({
            "group": gid,
            "name": counties.group_names[gid],
            "counties": int(members.sum()),
            "prevalence": round(float(prevalence), 4),
            "same_group_adjacency": round(float(observed), 4),
            "enrichment": round(float(observed / prevalence), 3) if prevalence else None,
        })
    return out
