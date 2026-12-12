"""图表输出。中文标注，配色沿用地图集自带的 16 个方言大区颜色。"""

from __future__ import annotations

from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.collections import PolyCollection
from matplotlib.colors import TwoSlopeNorm

from geoai_data import Counties, OUTPUT

CJK_CANDIDATES = [
    "Noto Sans SC", "Source Han Sans CN", "Microsoft YaHei", "SimHei",
    "Noto Serif SC", "SimSun",
]


def configure_fonts() -> str:
    from matplotlib import font_manager

    available = {f.name for f in font_manager.fontManager.ttflist}
    chosen = next((name for name in CJK_CANDIDATES if name in available), None)
    if chosen:
        plt.rcParams["font.sans-serif"] = [chosen, *CJK_CANDIDATES]
        plt.rcParams["font.family"] = "sans-serif"
    plt.rcParams["axes.unicode_minus"] = False
    return chosen or ""


def _polygons(counties: Counties) -> list[list[np.ndarray]]:
    """把 MultiPolygon 拆成 matplotlib 可用的外环列表。"""
    out = []
    for poly in counties.polys:
        geoms = getattr(poly, "geoms", [poly])
        rings = []
        for g in geoms:
            if g.is_empty:
                continue
            rings.append(np.asarray(g.exterior.coords)[:, :2])
        out.append(rings)
    return out


class CountyMap:
    """按县绘制底图的辅助类，避免每张图重复拆几何。"""

    def __init__(self, counties: Counties):
        self.counties = counties
        self.rings = _polygons(counties)

    def draw(self, ax, facecolors, edgecolor="none", linewidth=0.15, zorder=1):
        polys, colors = [], []
        for rings, color in zip(self.rings, facecolors):
            for ring in rings:
                polys.append(ring)
                colors.append(color)
        collection = PolyCollection(
            polys, facecolors=colors, edgecolors=edgecolor,
            linewidths=linewidth, zorder=zorder,
        )
        ax.add_collection(collection)
        ax.set_xlim(72, 136)
        ax.set_ylim(17, 54)
        ax.set_aspect(1 / np.cos(np.radians(35)))
        ax.set_xticks([])
        ax.set_yticks([])
        for spine in ax.spines.values():
            spine.set_visible(False)
        return collection


def group_map(ax, cmap: CountyMap, legend_colors: dict, title: str):
    counties = cmap.counties
    colors = []
    for row in range(counties.n):
        if counties.single[row]:
            colors.append(legend_colors.get(counties.groups[counties.primary[row]], "#cccccc"))
        else:
            colors.append("#f2f2f2")
    cmap.draw(ax, colors, edgecolor="#ffffff", linewidth=0.1)
    handles = []
    for gid in counties.groups:
        if counties.presence[:, counties.groups.index(gid)].sum() < 5:
            continue
        handles.append(
            plt.Line2D([], [], marker="s", linestyle="", markersize=7,
                       color=legend_colors.get(gid, "#cccccc"),
                       label=counties.group_names[gid])
        )
    handles.append(plt.Line2D([], [], marker="s", linestyle="", markersize=7,
                              color="#f2f2f2", label="多方言县"))
    ax.legend(handles=handles, loc="lower left", fontsize=6, frameon=False, ncol=2)
    ax.set_title(title, fontsize=11)


def gi_map(ax, cmap: CountyMap, z: np.ndarray, p: np.ndarray, title: str,
           alpha: float = 0.05):
    counties = cmap.counties
    colors = []
    for row in range(counties.n):
        if p[row] > alpha or not np.isfinite(z[row]):
            colors.append("#e9e9e9")
        elif z[row] > 0:
            colors.append("#b3402f" if z[row] > 2.58 else "#e08a76")
        else:
            colors.append("#2f6b67" if z[row] < -2.58 else "#8fbdb8")
    cmap.draw(ax, colors, edgecolor="#ffffff", linewidth=0.1)
    ax.set_title(title, fontsize=10)


def save(fig, name: str) -> Path:
    path = OUTPUT / name
    fig.savefig(path, dpi=170, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    return path
