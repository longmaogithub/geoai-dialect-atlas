#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""方言片归属预测与证据等级建模（实验脚本）。

只读仓库数据，只新增三样东西：

- 本脚本 ``analysis/geoai_branch_evidence.py``
- 结果 ``output/branch-evidence.json``
- 图 ``output/branch-evidence-*.png``

不改 map.js、不改 data/、不重跑任何 build_*.py / verify_*.py / run_all.sh，
不联网（地形只用 ``output/geoai-cache/naturalearth-china.json``，缓存不在就整段
跳过并写明），不写 ``analysis/__pycache__``（开头关掉字节码）。

实验内容：

1. 精确复现前端（map.js）的证据等级规则：干净县数、范围吻合率、分级、文案。
2. 标签只用「归属唯一且证据强」的县，其余县作为待预测样本。
3. 特征：坐标、邻域片组成、到调查点距离、与调查点的词汇相似度、地形。
4. 空间分块交叉验证（8 块，4 / 16 块做敏感性）+ 随机 K 折对照；与「最近邻」
   「多数类」两个基线比；概率校准看 Brier 与可靠性曲线。
5. 产出每片预测归属与置信度、新旧证据等级迁移表、风险清单。

用法::

    PYTHONIOENCODING=utf-8 python analysis/geoai_branch_evidence.py
"""

from __future__ import annotations

import sys

# 不在 analysis/__pycache__ 里新增 .pyc（只读约定：本次只允许新增脚本/结果/图）。
sys.dont_write_bytecode = True

import json
import math
import re
import shutil
import subprocess
import time
import warnings
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

warnings.filterwarnings("ignore")  # 分层 K 折在稀有类上的提示，不影响结果

import matplotlib

matplotlib.use("Agg")
from matplotlib import font_manager
import matplotlib.pyplot as plt
from shapely.geometry import Point, shape
from sklearn.cluster import KMeans
from sklearn.ensemble import ExtraTreesClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))

import geoai_data as gd  # noqa: E402  只读导入
import geoai_lexical as gl  # noqa: E402
import geoai_terrain as gt  # noqa: E402

SEED = 20261215
OUT_JSON = ROOT / "output" / "branch-evidence.json"
OUT_PNG_PREFIX = ROOT / "output" / "branch-evidence"

# 标签口径：干净县且所在片至少这么多干净县，才算「证据强」可以当训练标签。
MIN_CLASS_COUNTIES = 5
# 归属判定的两个阈值：候选内占比（判主次）与绝对概率（模型对「属于此片」的把握）。
TAU_SHARE = 0.6
TAU_PROB = 0.3
TAU_SENSITIVITY = (0.5, 0.6, 0.7, 0.8)
TAU_PROB_SENSITIVITY = (0.2, 0.3, 0.4, 0.5, 0.6)

# map.js 里与证据等级有关的常量（逐字照抄，勿改词）。
BRANCH_COLOR_GROUPS = {"mandarin", "jin"}
BRANCH_PLACEHOLDERS = {
    "b:hakka:客家话:客家话",
    "b:gan:赣语:赣语",
    "b:mandarin:西南官话:西南官话",
}
GRADE_FALLBACK = {"high": "证据充足", "mid": "证据中等", "low": "证据偏少"}
EVIDENCE_FALLBACK = "{grade} {clean}个县全域属于此片 此片{rate}属于所属方言大类范围"
NO_CLEAN_FALLBACK = "没有全域属于此片的县，地图上不着色"

# 图例样例（任务里给的口径），用来核对是否复现。
SAMPLE_TEXT = "证据充足 122个县全域属于此片 此片99%属于所属方言大类范围"

# 随机森林规模：外层 300 棵，嵌套校准用 150 棵。
N_TREES = 300
N_TREES_INNER = 150


# --------------------------------------------------------------------------- #
# 通用小工具
# --------------------------------------------------------------------------- #
def js_round(value: float) -> int:
    """JS 的 Math.round：四舍五入、.5 进位；Python 的 round 是银行家舍入，不一样。"""
    return int(math.floor(value + 0.5))


def set_cjk_font() -> str:
    """挑一个系统里有的中文字体，避免图上出现方块。"""
    have = {f.name for f in font_manager.fontManager.ttflist}
    for name in ("Microsoft YaHei", "Noto Sans SC", "SimHei", "Source Han Sans CN"):
        if name in have:
            plt.rcParams["font.sans-serif"] = [name]
            plt.rcParams["axes.unicode_minus"] = False
            return name
    return ""


def unit_triples(unit: dict) -> set[tuple[str, str, str]]:
    """map.js ensureDialectIndex 的 keys：group / area / branch 三者都非空才计入。"""
    keys = set()
    for record in unit.get("records", []):
        group, area, branch = record.get("group"), record.get("area"), record.get("branch")
        if group and area and branch:
            keys.add((group, area, branch))
    return keys


def branch_id_of(triple: tuple[str, str, str]) -> str:
    return "b:%s:%s:%s" % triple


def branch_grade(clean: int, rate: float | None) -> str:
    """map.js 的 branchGrade：clean>=20 且 rate>=0.9 → high；clean>=5 → mid；否则 low。"""
    if clean >= 20 and rate is not None and rate >= 0.9:
        return "high"
    if clean >= 5:
        return "mid"
    return "low"


def evidence_text(clean: int, rate: float | None, template: str, labels: dict) -> str:
    """map.js 的 branchEvidenceText：模板替换 + 无吻合率时整段截掉从句。"""
    grade = branch_grade(clean, rate)
    text = template
    if rate is None:
        at = template.find("{rate}")
        if at >= 0:
            cut = template.rfind(" ", 0, at)
            text = template[:at] if cut < 0 else template[:cut]
            text = re.sub(r"\s*·\s*$", "", text)
    return (
        text.replace("{grade}", labels[grade])
        .replace("{clean}", str(clean))
        .replace("{rate}", "" if rate is None else "%d%%" % js_round(rate * 100))
    )


# --------------------------------------------------------------------------- #
# 1. 复现前端规则
# --------------------------------------------------------------------------- #
def load_site_copy() -> dict:
    path = ROOT / "data" / "site-copy.json"
    try:
        return json.loads(path.read_text("utf8")).get("map", {})
    except (OSError, json.JSONDecodeError):
        return {}


def reproduce_frontend(atlas: dict, copy_map: dict) -> dict:
    nodes = {node["id"]: node for node in atlas["nodes"]}
    units = atlas["units"]
    units_by_id = {unit["id"]: unit for unit in units}

    # --- clean 县数：与 map.js branchClean、tests/verify_legend_select.py 同口径 ---
    branch_clean: Counter = Counter()
    unit_branch: dict[str, str] = {}
    for unit in units:
        keys = unit_triples(unit)
        single = next(iter(keys)) if len(keys) == 1 else None
        branch_id = branch_id_of(single) if single else ""
        unit_branch[unit["id"]] = branch_id
        if branch_id and unit.get("precision") == "县级" and unit.get("matchMode") != "none":
            branch_clean[branch_id] += 1

    # --- 范围吻合率：从 ranges + 单位中心点重算，与 stats.rangeMatch 逐节点比对 ---
    ranges = {
        feature["properties"]["id"]: shape(feature["geometry"])
        for feature in atlas["ranges"]["features"]
    }
    node_units: dict[str, set] = defaultdict(set)
    for unit in units:
        for record in unit.get("records", []):
            group, area, branch, sub = (
                record.get("group"), record.get("area"), record.get("branch"), record.get("sub")
            )
            if not group:
                continue
            node_units["g:%s" % group].add(unit["id"])
            if area:
                node_units["a:%s:%s" % (group, area)].add(unit["id"])
                if branch:
                    node_units["b:%s:%s:%s" % (group, area, branch)].add(unit["id"])
                    if sub:
                        node_units["s:%s:%s:%s:%s" % (group, area, branch, sub)].add(unit["id"])

    rate_mismatch = []
    recomputed_rate: dict[str, float | None] = {}
    for node_id, node in nodes.items():
        stored = (node.get("stats") or {}).get("rangeMatch")
        owner = node.get("rangeOwnerId")
        if not owner:
            expected = {
                "inside": 0, "outside": 0,
                "unknown": (node.get("stats") or {}).get("districts", 0),
                "rate": None,
            }
        else:
            geom = ranges[nodes[owner]["groupId"]]
            inside = outside = unknown = 0
            for unit_id in node_units[node_id]:
                unit = units_by_id[unit_id]
                if unit.get("precision") != "县级" or not unit.get("geometry"):
                    unknown += 1
                    continue
                point = Point(unit["geometry"]["centerLon"], unit["geometry"]["centerLat"])
                if geom.contains(point):
                    inside += 1
                else:
                    outside += 1
            expected = {
                "inside": inside, "outside": outside, "unknown": unknown,
                "rate": round(inside / (inside + outside), 3) if (inside + outside) else None,
            }
        recomputed_rate[node_id] = expected["rate"]
        if expected != stored:
            rate_mismatch.append({"node": node_id, "recomputed": expected, "stored": stored})

    # --- 分级与文案 ---
    template = copy_map.get("map.branchEvidence") or EVIDENCE_FALLBACK
    labels = {
        "high": copy_map.get("map.branchGradeHigh") or GRADE_FALLBACK["high"],
        "mid": copy_map.get("map.branchGradeMid") or GRADE_FALLBACK["mid"],
        "low": copy_map.get("map.branchGradeLow") or GRADE_FALLBACK["low"],
    }
    no_clean_note = copy_map.get("map.branchNoCleanCounty") or NO_CLEAN_FALLBACK

    branch_nodes = [node for node in atlas["nodes"] if node["level"] == "branch"]
    visible = [
        node for node in branch_nodes
        if node["groupId"] in BRANCH_COLOR_GROUPS and node["id"] not in BRANCH_PLACEHOLDERS
    ]
    rows = []
    for node in branch_nodes:
        clean = branch_clean.get(node["id"], 0)
        match = (node.get("stats") or {}).get("rangeMatch") or {}
        rate = match.get("rate")
        rows.append({
            "id": node["id"],
            "name": node["name"],
            "groupId": node["groupId"],
            "areaId": node.get("parentId"),
            "visibleInLegend": node["id"] in {item["id"] for item in visible},
            "clean": clean,
            "rate": rate,
            "recomputed_rate": recomputed_rate.get(node["id"]),
            "inside": match.get("inside"),
            "outside": match.get("outside"),
            "unknown": match.get("unknown"),
            "grade": branch_grade(clean, rate),
            "text": evidence_text(clean, rate, template, labels),
            "noCleanNote": no_clean_note if clean == 0 else None,
        })

    sample_hits = [row for row in rows if row["text"] == SAMPLE_TEXT]
    grade_all = Counter(row["grade"] for row in rows)
    grade_visible = Counter(row["grade"] for row in rows if row["visibleInLegend"])

    return {
        "rule": {
            "clean": "unit.precision==='县级' 且 unit.matchMode!=='none' 且 (大区, 区, 片) 三元组唯一",
            "clean": "unit.precision==='县级' 且 unit.matchMode!=='none' 且 (大区,区,片) 三元组唯一",
            "rate": "node.stats.rangeMatch.rate = 该节点县级且有中心点的单位里，中心点落在所属大区示意范围内的比例",
            "grade": "clean>=20 且 rate>=0.9 → 证据充足；clean>=5 → 证据中等；否则 证据偏少",
            "text": "模板 {grade} {clean}个县全域属于此片 此片{rate}属于所属方言大类范围；rate 缺失时整段从句不渲染；百分比用 Math.round",
            "noCleanNote": "clean==0 的片额外显示「没有全域属于此片的县，地图上不着色」",
            "legendScope": "只有官话（mandarin）与晋语（jin）的片在图例里显示证据等级，且排除 3 个占位片",
        },
        "unitsTotal": len(units),
        "cleanTotal": int(sum(branch_clean.values())),
        "branchNodes": len(branch_nodes),
        "visibleBranchNodes": len(visible),
        "branchesWithClean": int(sum(1 for value in branch_clean.values() if value > 0)),
        "gradesAll": dict(grade_all),
        "gradesVisible": dict(grade_visible),
        "rangeMatchNodesChecked": len(nodes),
        "rangeMatchMismatch": rate_mismatch,
        "sampleText": SAMPLE_TEXT,
        "sampleReproduced": bool(sample_hits),
        "sampleBranches": [row["id"] for row in sample_hits],
        "template": template,
        "gradeLabels": labels,
        "noCleanNote": no_clean_note,
        "rows": rows,
    }


def crosscheck_with_node(rows: list[dict]) -> dict:
    """用 node 把 map.js 的三段逻辑原样跑一遍，和 Python 复现结果逐条比。

    只做只读校验：node -e 读 data/，不写任何文件。node 不在 PATH 时可以用环境变量
    ``NODE_BIN`` 指路径；都找不到就记 skipped，不影响其余结果。
    """
    import os

    node_bin = os.environ.get("NODE_BIN") or shutil.which("node")
    if not node_bin:
        return {"status": "skipped", "reason": "PATH 里没有 node，也没有设置 NODE_BIN"}
    js = r"""
const fs=require('fs');
const raw=fs.readFileSync('data/dialect-atlas.js','utf8');
const atlas=JSON.parse(raw.split('=').slice(1).join('=').trim().replace(/;$/,''));
const copy=JSON.parse(fs.readFileSync('data/site-copy.json','utf8')).map;
const branchClean=new Map();
atlas.units.forEach(u=>{
  const keys=new Set();
  u.records.forEach(r=>{ if(r.group&&r.area&&r.branch) keys.add(r.group+'\u0000'+r.area+'\u0000'+r.branch); });
  const single=keys.size===1?[...keys][0].split('\u0000'):null;
  const id=single?('b:'+single[0]+':'+single[1]+':'+single[2]):'';
  if(id&&u.precision==='县级'&&u.matchMode!=='none') branchClean.set(id,(branchClean.get(id)||0)+1);
});
function branchGrade(clean,rate){ if(clean>=20&&rate!==null&&rate>=0.9) return 'high'; if(clean>=5) return 'mid'; return 'low'; }
const FALL={high:'证据充足',mid:'证据中等',low:'证据偏少'};
function text(node,clean){
  const match=node.stats&&node.stats.rangeMatch;
  const rate=match&&Number.isFinite(match.rate)?match.rate:null;
  const grade=branchGrade(clean,rate);
  const label=copy['map.branchGrade'+grade.charAt(0).toUpperCase()+grade.slice(1)]||FALL[grade];
  const template=copy['map.branchEvidence']||'{grade} {clean}个县全域属于此片 此片{rate}属于所属方言大类范围';
  let s=template;
  if(rate===null){const at=template.indexOf('{rate}'); if(at>=0){const cut=template.lastIndexOf(' ',at); s=(cut<0?template.slice(0,at):template.slice(0,cut)).replace(/\s*·\s*$/,'');}}
  return s.replace('{grade}',label).replace('{clean}',String(clean)).replace('{rate}',rate===null?'':Math.round(rate*100)+'%');
}
const PH=new Set(['b:hakka:客家话:客家话','b:gan:赣语:赣语','b:mandarin:西南官话:西南官话']);
const out=[];
atlas.nodes.filter(n=>n.level==='branch'&&['mandarin','jin'].includes(n.groupId)&&!PH.has(n.id)).forEach(n=>{
  const clean=branchClean.get(n.id)||0;
  out.push({id:n.id,clean:clean,text:text(n,clean)});
});
console.log(JSON.stringify(out));
"""
    try:
        proc = subprocess.run(
            [node_bin, "-e", js], cwd=str(ROOT), capture_output=True, timeout=120,
        )
        if proc.returncode != 0:
            return {"status": "error", "reason": proc.stderr.decode("utf8", "replace")[:400]}
        payload = json.loads(proc.stdout.decode("utf8"))
    except Exception as exc:  # noqa: BLE001
        return {"status": "error", "reason": repr(exc)[:400]}

    mine = {row["id"]: row for row in rows if row["visibleInLegend"]}
    diffs = []
    for item in payload:
        row = mine.get(item["id"])
        if row is None:
            diffs.append({"id": item["id"], "problem": "python 侧缺这一片"})
            continue
        if row["clean"] != item["clean"] or row["text"] != item["text"]:
            diffs.append({
                "id": item["id"], "python": [row["clean"], row["text"]],
                "node": [item["clean"], item["text"]],
            })
    missing = [row_id for row_id in mine if row_id not in {item["id"] for item in payload}]
    return {
        "status": "ok",
        "compared": len(payload),
        "mismatches": diffs,
        "pythonOnly": missing,
    }


# --------------------------------------------------------------------------- #
# 2. 标签与样本
# --------------------------------------------------------------------------- #
def build_labels(atlas: dict, counties: gd.Counties) -> dict:
    units_by_id = {unit["id"]: unit for unit in atlas["units"]}
    index_of = {unit_id: i for i, unit_id in enumerate(counties.ids)}

    clean_label: list[str | None] = [None] * counties.n
    candidate_sets: list[list[str]] = [[] for _ in range(counties.n)]
    for i, unit_id in enumerate(counties.ids):
        unit = units_by_id[unit_id]
        keys = unit_triples(unit)
        candidate_sets[i] = sorted(branch_id_of(key) for key in keys)
        if len(keys) == 1 and unit.get("precision") == "县级" and unit.get("matchMode") != "none":
            clean_label[i] = branch_id_of(next(iter(keys)))

    clean_counts = Counter(label for label in clean_label if label)
    strong = {branch for branch, count in clean_counts.items() if count >= MIN_CLASS_COUNTIES}

    label_index = np.full(counties.n, -1, dtype=int)
    classes = sorted(strong)
    class_to_index = {branch: k for k, branch in enumerate(classes)}
    for i, label in enumerate(clean_label):
        if label in class_to_index:
            label_index[i] = class_to_index[label]

    labeled = np.nonzero(label_index >= 0)[0]
    weak = np.array(
        [i for i, label in enumerate(clean_label) if label and label not in strong], dtype=int
    )
    targets = np.array([i for i in range(counties.n) if clean_label[i] is None], dtype=int)

    nodes = {node["id"]: node for node in atlas["nodes"]}
    return {
        "clean_label": clean_label,
        "candidate_sets": candidate_sets,
        "classes": classes,
        "class_to_index": class_to_index,
        "class_names": {branch: nodes[branch]["name"] for branch in classes if branch in nodes},
        "label_index": label_index,
        "labeled": labeled,
        "weak": weak,
        "targets": targets,
        "clean_counts": clean_counts,
        "strong": strong,
    }


# --------------------------------------------------------------------------- #
# 3. 特征
# --------------------------------------------------------------------------- #
def static_features(counties: gd.Counties) -> tuple[np.ndarray, list[str], dict]:
    """坐标 / 调查点距离 / 词汇相似度 / 地形。不含邻域片组成（那部分依赖折内标签）。"""
    names: list[str] = []
    blocks: list[np.ndarray] = []
    report: dict = {}

    # A. 坐标
    blocks.append(np.column_stack([counties.lon, counties.lat]))
    names += ["lon", "lat"]
    report["coords"] = {
        "feasible": True,
        "dims": 2,
        "note": "县多边形质心（WGS84），直接可用；不做投影，块划分用同一套坐标。",
    }

    # C. 到调查点距离
    lexicon = gd.load_lexicon()
    comp_places = list(lexicon.comparative_places)
    comp_lat = np.array([lexicon.places[p]["latitude"] for p in comp_places])
    comp_lon = np.array([lexicon.places[p]["longitude"] for p in comp_places])
    all_places = sorted(lexicon.places)
    all_lat = np.array([lexicon.places[p]["latitude"] for p in all_places])
    all_lon = np.array([lexicon.places[p]["longitude"] for p in all_places])

    d_comp = gd.haversine_km(
        counties.lat[:, None], counties.lon[:, None], comp_lat[None, :], comp_lon[None, :]
    )
    d_all = gd.haversine_km(
        counties.lat[:, None], counties.lon[:, None], all_lat[None, :], all_lon[None, :]
    )
    nearest_comp = d_comp.min(axis=1)
    nearest_all = d_all.min(axis=1)
    blocks.append(np.column_stack([
        nearest_comp,
        (d_comp <= 150.0).sum(axis=1).astype(float),
        nearest_all,
        (d_all <= 100.0).sum(axis=1).astype(float),
    ]))
    names += ["d_nearest_comparative_km", "n_comparative_150km", "d_nearest_survey_km", "n_survey_100km"]
    report["survey_distance"] = {
        "feasible": True,
        "dims": 4,
        "comparative_places": len(comp_places),
        "all_survey_places": len(all_places),
        "nearest_comparative_km": {
            "median": round(float(np.median(nearest_comp)), 1),
            "p90": round(float(np.percentile(nearest_comp, 90)), 1),
            "max": round(float(nearest_comp.max()), 1),
        },
        "share_within_km": {
            str(thr): round(float((nearest_comp <= thr).mean()), 3) for thr in (50, 100, 200, 300, 500)
        },
        "note": "调查点只有「市县级概位」坐标，距离只能当粗粒度支撑度用。",
    }

    # D. 与调查点的词汇相似度（无标签泄漏：只插值调查点自身的词汇位置）
    places, concepts, table = gl.place_concept_matrix(lexicon)
    dist, shared = gl.lexical_distance(places, table, min_shared=20)
    off = ~np.eye(len(places), dtype=bool)
    usable_pairs = int((~np.isnan(dist[off])).sum())
    total_pairs = int(off.sum())
    coords, share = gl.pcoa(dist, dimensions=6)
    surface, support = gl.idw(
        comp_lat, comp_lon, coords, counties.lat, counties.lon, power=2.0, k=5
    )
    blocks.append(np.column_stack([surface, support]))
    names += ["lex_pcoa_%d" % k for k in range(surface.shape[1])] + ["lex_support_km"]
    report["lexical_similarity"] = {
        "feasible": True,
        "dims": int(surface.shape[1] + 1),
        "method": "调查点词汇距离 → PCoA(6) → 反距离加权(k=5, p=2) 插值到县质心",
        "comparative_places": len(places),
        "controlled_concepts": len(concepts),
        "usable_pairs": usable_pairs,
        "total_pairs": total_pairs,
        "pcoa_share": [round(float(value), 4) for value in share[:6]],
        "coverage_note": (
            "受控概念表下只有 %d 个调查点达标（下一档骤降到 10 个以下），"
            "因此词汇信号覆盖稀疏：仅 %.1f%% 的县在 100 km 内有达标调查点。"
            % (len(places), 100 * float((nearest_comp <= 100).mean()))
        ),
        "leakage_note": "插值只用调查点自己的词汇位置，不使用任何县标签；县自身没有词汇记录。",
    }

    # E. 地形
    if gt.CACHE_PATH.exists():
        terrain = gt.load_terrain()
    else:
        terrain = None
    if terrain:
        river_km, _ = gt.nearest_distance_km(counties.lat, counties.lon, terrain["rivers"])
        range_km, _ = gt.nearest_distance_km(counties.lat, counties.lon, terrain["ranges"])
        blocks.append(np.column_stack([river_km, range_km]))
        names += ["d_river_km", "d_range_km"]
        report["terrain"] = {
            "feasible": True,
            "dims": 2,
            "source": "output/geoai-cache/naturalearth-china.json（Natural Earth 1:10m 裁剪缓存，未联网）",
            "rivers": len(terrain["rivers"]),
            "ranges": len(terrain["ranges"]),
            "note": "质心到最近主要河流 / 山脉的距离（km），只有示意精度。",
        }
    else:
        report["terrain"] = {
            "feasible": False,
            "dims": 0,
            "note": "地形缓存缺失，按约定不联网下载，地形特征整段跳过。",
        }

    return np.column_stack(blocks), names, report


def neighbor_features(
    counties: gd.Counties, label_index: np.ndarray, train_mask: np.ndarray, n_classes: int
) -> tuple[np.ndarray, list[str]]:
    """邻域片组成：只用训练折里已标注的邻居，折外邻居算「未知」。

    这样空间分块时测试块内部的邻居标签不会漏进来；随机 K 折时邻域信号则几乎
    完整，两种划分的差距正是要报告的东西。
    """
    out = np.zeros((counties.n, n_classes + 3), dtype=float)
    for i in range(counties.n):
        nbrs = counties.adjacency.get(i, set())
        counts = np.zeros(n_classes, dtype=float)
        labeled = 0
        for j in nbrs:
            if train_mask[j] and label_index[j] >= 0:
                counts[label_index[j]] += 1.0
                labeled += 1
        if labeled:
            counts /= labeled
        out[i, :n_classes] = counts
        out[i, n_classes] = labeled
        out[i, n_classes + 1] = len(nbrs)
        out[i, n_classes + 2] = labeled / len(nbrs) if nbrs else 0.0
    names = ["nbr_share_%d" % k for k in range(n_classes)] + [
        "nbr_labeled", "nbr_total", "nbr_labeled_share"
    ]
    return out, names


# --------------------------------------------------------------------------- #
# 4. 指标
# --------------------------------------------------------------------------- #
def class_metrics(y_true: np.ndarray, y_pred: np.ndarray, learnable: set[int]) -> dict:
    present = sorted(set(y_true.tolist()))
    acc = float((y_true == y_pred).mean())
    recalls = [float((y_pred[y_true == c] == c).mean()) for c in present]
    f1s = []
    for c in present:
        if c not in learnable:
            continue
        tp = int(((y_true == c) & (y_pred == c)).sum())
        fp = int(((y_true != c) & (y_pred == c)).sum())
        fn = int(((y_true == c) & (y_pred != c)).sum())
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0
        f1s.append(0.0 if precision + recall == 0 else 2 * precision * recall / (precision + recall))
    # 训练折里完全没有该片样本的测试县：任何模型都只能猜错，单独给「可学样本」口径。
    keep = np.array([c in learnable for c in y_true.tolist()], dtype=bool)
    acc_learn = float((y_true[keep] == y_pred[keep]).mean()) if keep.any() else None
    recalls_learn = [
        float((y_pred[(y_true == c) & keep] == c).mean())
        for c in present if c in learnable and ((y_true == c) & keep).any()
    ]
    return {
        "accuracy": acc,
        "balanced_accuracy": float(np.mean(recalls)) if recalls else None,
        "macro_f1": float(np.mean(f1s)) if f1s else None,
        "accuracy_learnable": acc_learn,
        "balanced_accuracy_learnable": float(np.mean(recalls_learn)) if recalls_learn else None,
        "n_test": int(len(y_true)),
        "n_learnable": int(keep.sum()),
        "n_classes_in_test": len(present),
        "n_classes_scored_f1": len(f1s),
        "n_unlearnable_samples": int((~keep).sum()),
    }


def prob_metrics(proba: np.ndarray, y_true: np.ndarray) -> dict:
    n = len(y_true)
    onehot = np.zeros_like(proba)
    onehot[np.arange(n), y_true] = 1.0
    brier_multi = float(((proba - onehot) ** 2).sum(axis=1).mean())
    conf = proba.max(axis=1)
    pred = proba.argmax(axis=1)
    correct = (pred == y_true).astype(float)
    brier_top1 = float(((conf - correct) ** 2).mean())
    ece, curve = reliability(conf, correct)
    return {
        "brier_multiclass": brier_multi,
        "brier_top1": brier_top1,
        "ece_top1": ece,
        "mean_confidence": float(conf.mean()),
        "accuracy": float(correct.mean()),
        "curve": curve,
    }


def reliability(conf: np.ndarray, correct: np.ndarray, bins: int = 10) -> tuple[float, list[dict]]:
    edges = np.linspace(0.0, 1.0, bins + 1)
    curve = []
    ece = 0.0
    total = len(conf)
    for k in range(bins):
        lo, hi = edges[k], edges[k + 1]
        mask = (conf >= lo) & (conf <= hi if k == bins - 1 else conf < hi)
        count = int(mask.sum())
        if not count:
            curve.append({"bin": [round(float(lo), 2), round(float(hi), 2)], "n": 0})
            continue
        mean_conf = float(conf[mask].mean())
        acc = float(correct[mask].mean())
        ece += count / total * abs(acc - mean_conf)
        curve.append({
            "bin": [round(float(lo), 2), round(float(hi), 2)],
            "n": count,
            "mean_confidence": round(mean_conf, 4),
            "accuracy": round(acc, 4),
        })
    return float(ece), curve


def mean_std(values: list[float | None]) -> dict:
    clean = [value for value in values if value is not None]
    if not clean:
        return {"mean": None, "std": None, "folds": 0}
    return {
        "mean": round(float(np.mean(clean)), 4),
        "std": round(float(np.std(clean)), 4),
        "folds": len(clean),
    }


# --------------------------------------------------------------------------- #
# 5. 交叉验证
# --------------------------------------------------------------------------- #
def spatial_blocks(lon: np.ndarray, lat: np.ndarray, k: int, seed: int) -> np.ndarray:
    km = KMeans(n_clusters=k, random_state=seed, n_init=10)
    return km.fit_predict(np.column_stack([lon, lat]))


def make_folds(kind: str, k: int, labeled: np.ndarray, y: np.ndarray, lon: np.ndarray, lat: np.ndarray):
    """返回 [(train_idx, test_idx)]，索引都是 labeled 数组里的位置。"""
    folds = []
    if kind == "spatial":
        blocks = spatial_blocks(lon, lat, k, SEED)
        for block in range(k):
            test_pos = np.nonzero(blocks == block)[0]
            train_pos = np.nonzero(blocks != block)[0]
            if len(test_pos) and len(train_pos):
                folds.append((train_pos, test_pos))
    else:
        skf = StratifiedKFold(n_splits=k, shuffle=True, random_state=SEED)
        for train_pos, test_pos in skf.split(np.zeros(len(y)), y):
            folds.append((train_pos, test_pos))
    return folds


def knn_baseline(
    counties: gd.Counties, train_idx: np.ndarray, y_train: np.ndarray,
    test_idx: np.ndarray, n_classes: int, k: int,
) -> np.ndarray:
    d = gd.haversine_km(
        counties.lat[test_idx][:, None], counties.lon[test_idx][:, None],
        counties.lat[train_idx][None, :], counties.lon[train_idx][None, :],
    )
    order = np.argsort(d, axis=1)[:, :k]
    proba = np.zeros((len(test_idx), n_classes), dtype=float)
    for row, nbrs in enumerate(order):
        for pos in nbrs:
            proba[row, y_train[pos]] += 1.0
    proba /= proba.sum(axis=1, keepdims=True)
    return proba


def majority_baseline(y_train: np.ndarray, n_test: int, n_classes: int) -> np.ndarray:
    counts = np.bincount(y_train, minlength=n_classes).astype(float)
    prior = counts / counts.sum()
    return np.tile(prior, (n_test, 1))


def run_cv(
    counties: gd.Counties, static: np.ndarray, labels: dict, kind: str, k: int,
    models: list[str], with_calibration: bool, tag: str,
) -> dict:
    labeled = labels["labeled"]
    y = labels["label_index"][labeled]
    n_classes = len(labels["classes"])
    folds = make_folds(kind, k, labeled, y, counties.lon[labeled], counties.lat[labeled])

    per_model: dict[str, list[dict]] = {name: [] for name in models}
    pooled_true: dict[str, list] = {name: [] for name in models}
    pooled_pred: dict[str, list] = {name: [] for name in models}
    pooled_proba: dict[str, list] = {name: [] for name in models}
    calib_rows: list[dict] = []
    fold_sizes = []

    for fold_id, (train_pos, test_pos) in enumerate(folds):
        train_idx = labeled[train_pos]
        test_idx = labeled[test_pos]
        y_train, y_test = y[train_pos], y[test_pos]
        learnable = set(y_train.tolist())
        fold_sizes.append({"fold": fold_id, "n_train": len(train_idx), "n_test": len(test_idx)})

        train_mask = np.zeros(counties.n, dtype=bool)
        train_mask[train_idx] = True
        nbr, _ = neighbor_features(counties, labels["label_index"], train_mask, n_classes)
        X = np.column_stack([static, nbr])
        X_train, X_test = X[train_idx], X[test_idx]

        for name in models:
            if name in ("rf", "rf_no_neighbor", "et"):
                if name == "rf":
                    model = RandomForestClassifier(
                        n_estimators=N_TREES, random_state=SEED, n_jobs=-1
                    )
                    Xtr, Xte = X_train, X_test
                elif name == "rf_no_neighbor":
                    model = RandomForestClassifier(
                        n_estimators=N_TREES, random_state=SEED, n_jobs=-1
                    )
                    Xtr, Xte = static[train_idx], static[test_idx]
                else:
                    model = ExtraTreesClassifier(
                        n_estimators=N_TREES, random_state=SEED, n_jobs=-1
                    )
                    Xtr, Xte = X_train, X_test
                model.fit(Xtr, y_train)
                proba = np.zeros((len(test_idx), n_classes), dtype=float)
                raw = model.predict_proba(Xte)
                proba[:, model.classes_] = raw
            elif name == "knn1":
                proba = knn_baseline(counties, train_idx, y_train, test_idx, n_classes, 1)
            elif name == "knn5":
                proba = knn_baseline(counties, train_idx, y_train, test_idx, n_classes, 5)
            elif name == "majority":
                proba = majority_baseline(y_train, len(test_idx), n_classes)
            else:
                raise ValueError(name)

            pred = proba.argmax(axis=1)
            metrics = class_metrics(y_test, pred, learnable)
            metrics["prob"] = prob_metrics(proba, y_test)
            metrics["fold"] = fold_id
            per_model[name].append(metrics)
            pooled_true[name].append(y_test)
            pooled_pred[name].append(pred)
            pooled_proba[name].append(proba)

        if with_calibration:
            # 嵌套 3 折拿训练集内部的经验置信度 → 拟合 1 维 Platt，再套到测试折。
            inner = StratifiedKFold(n_splits=3, shuffle=True, random_state=SEED)
            oof_conf = np.zeros(len(train_idx))
            oof_correct = np.zeros(len(train_idx))
            for itr, ival in inner.split(np.zeros(len(y_train)), y_train):
                inner_mask = np.zeros(counties.n, dtype=bool)
                inner_mask[train_idx[itr]] = True
                nbr_in, _ = neighbor_features(
                    counties, labels["label_index"], inner_mask, n_classes
                )
                Xin = np.column_stack([static, nbr_in])
                inner_model = RandomForestClassifier(
                    n_estimators=N_TREES_INNER, random_state=SEED, n_jobs=-1
                )
                inner_model.fit(Xin[train_idx[itr]], y_train[itr])
                raw = inner_model.predict_proba(Xin[train_idx[ival]])
                conf = raw.max(axis=1)
                pred = inner_model.classes_[raw.argmax(axis=1)]
                oof_conf[ival] = conf
                oof_correct[ival] = (pred == y_train[ival]).astype(float)
            platt = LogisticRegression(random_state=SEED)
            platt.fit(oof_conf.reshape(-1, 1), oof_correct.astype(int))

            rf_proba = pooled_proba["rf"][-1]
            conf = rf_proba.max(axis=1)
            correct = (rf_proba.argmax(axis=1) == y_test).astype(float)
            cal_conf = platt.predict_proba(conf.reshape(-1, 1))[:, 1]
            ece_raw, curve_raw = reliability(conf, correct)
            ece_cal, curve_cal = reliability(cal_conf, correct)
            calib_rows.append({
                "fold": fold_id,
                "brier_top1_raw": float(((conf - correct) ** 2).mean()),
                "brier_top1_calibrated": float(((cal_conf - correct) ** 2).mean()),
                "ece_raw": ece_raw,
                "ece_calibrated": ece_cal,
                "platt_coef": float(platt.coef_[0][0]),
                "platt_intercept": float(platt.intercept_[0]),
                "curve_raw": curve_raw,
                "curve_calibrated": curve_cal,
            })

    summary = {}
    for name in models:
        folds_metrics = per_model[name]
        entry = {
            "accuracy": mean_std([m["accuracy"] for m in folds_metrics]),
            "balanced_accuracy": mean_std([m["balanced_accuracy"] for m in folds_metrics]),
            "macro_f1": mean_std([m["macro_f1"] for m in folds_metrics]),
            "accuracy_learnable": mean_std([m["accuracy_learnable"] for m in folds_metrics]),
            "balanced_accuracy_learnable": mean_std(
                [m["balanced_accuracy_learnable"] for m in folds_metrics]
            ),
            "brier_multiclass": mean_std([m["prob"]["brier_multiclass"] for m in folds_metrics]),
            "brier_top1": mean_std([m["prob"]["brier_top1"] for m in folds_metrics]),
            "ece_top1": mean_std([m["prob"]["ece_top1"] for m in folds_metrics]),
            "unlearnable_samples": int(sum(m["n_unlearnable_samples"] for m in folds_metrics)),
            "test_samples": int(sum(m["n_test"] for m in folds_metrics)),
        }
        all_true = np.concatenate(pooled_true[name])
        all_pred = np.concatenate(pooled_pred[name])
        all_proba = np.concatenate(pooled_proba[name])
        entry["pooled"] = class_metrics(all_true, all_pred, set(all_true.tolist()))
        entry["pooled"]["prob"] = {
            key: value for key, value in prob_metrics(all_proba, all_true).items() if key != "curve"
        }
        summary[name] = entry

    result = {
        "tag": tag,
        "kind": kind,
        "k": k,
        "folds": fold_sizes,
        "models": summary,
    }
    if with_calibration:
        result["calibration"] = {
            "method": "嵌套 3 折经验置信度 → 1 维 Platt（对「最大类概率 → 判对与否」）",
            "brier_top1_raw": mean_std([row["brier_top1_raw"] for row in calib_rows]),
            "brier_top1_calibrated": mean_std([row["brier_top1_calibrated"] for row in calib_rows]),
            "ece_raw": mean_std([row["ece_raw"] for row in calib_rows]),
            "ece_calibrated": mean_std([row["ece_calibrated"] for row in calib_rows]),
            "per_fold": calib_rows,
        }
    return result


# --------------------------------------------------------------------------- #
# 6. 全量模型与预测
# --------------------------------------------------------------------------- #
def final_predictions(
    counties: gd.Counties, static: np.ndarray, labels: dict, static_names: list[str]
) -> dict:
    labeled = labels["labeled"]
    targets = labels["targets"]
    n_classes = len(labels["classes"])
    y = labels["label_index"][labeled]

    train_mask = np.zeros(counties.n, dtype=bool)
    train_mask[labeled] = True
    nbr, nbr_names = neighbor_features(counties, labels["label_index"], train_mask, n_classes)
    X = np.column_stack([static, nbr])

    model = RandomForestClassifier(n_estimators=N_TREES, random_state=SEED, n_jobs=-1)
    model.fit(X[labeled], y)
    raw = model.predict_proba(X[targets])
    proba = np.zeros((len(targets), n_classes), dtype=float)
    proba[:, model.classes_] = raw

    importances = model.feature_importances_
    block_of = []
    for name in static_names + nbr_names:
        if name.startswith("nbr_share_"):
            block_of.append("neighborhood")
        elif name.startswith("lex_"):
            block_of.append("lexical")
        elif name.startswith("d_river") or name.startswith("d_range"):
            block_of.append("terrain")
        elif name.startswith("d_nearest") or name.startswith("n_comparative") or name.startswith("n_survey"):
            block_of.append("survey_distance")
        else:
            block_of.append("coords")
    block_importance = Counter()
    for name, weight, block in zip(static_names + nbr_names, importances, block_of):
        block_importance[block] += float(weight)

    rows = []
    outside_candidates = 0
    no_modeled_candidate = 0
    for row, i in enumerate(targets):
        candidates = labels["candidate_sets"][i]
        modeled = [c for c in candidates if c in labels["class_to_index"]]
        open_pred = int(proba[row].argmax())
        open_branch = labels["classes"][open_pred]
        open_conf = float(proba[row, open_pred])
        if not modeled:
            no_modeled_candidate += 1
            constrained_branch, constrained_share, raw_prob = None, None, None
        else:
            idxs = [labels["class_to_index"][c] for c in modeled]
            sub = proba[row, idxs]
            total = float(sub.sum())
            best = int(sub.argmax())
            constrained_branch = modeled[best]
            raw_prob = float(sub[best])
            constrained_share = float(sub[best] / total) if total > 0 else None
        if open_branch not in candidates:
            outside_candidates += 1
        rows.append({
            "unitId": counties.ids[i],
            "name": counties.names[i],
            "province": counties.provinces[i],
            "city": counties.cities[i],
            "lon": round(float(counties.lon[i]), 4),
            "lat": round(float(counties.lat[i]), 4),
            "candidates": candidates,
            "modeled_candidates": modeled,
            "open_pred": open_branch,
            "open_conf": round(open_conf, 4),
            "open_outside_candidates": open_branch not in candidates,
            "constrained_pred": constrained_branch,
            "constrained_raw_prob": None if raw_prob is None else round(raw_prob, 4),
            "constrained_share": None if constrained_share is None else round(constrained_share, 4),
        })

    return {
        "model": "RandomForestClassifier(n_estimators=%d, random_state=%d)" % (N_TREES, SEED),
        "n_labeled": int(len(labeled)),
        "n_targets": int(len(targets)),
        "n_classes": n_classes,
        "feature_importance_by_block": {k: round(v, 4) for k, v in block_importance.most_common()},
        "open_outside_candidates": outside_candidates,
        "no_modeled_candidate": no_modeled_candidate,
        "rows": rows,
    }


# --------------------------------------------------------------------------- #
# 7. 等级迁移与风险
# --------------------------------------------------------------------------- #
def components(members: set[int], adjacency: dict[int, set[int]]) -> list[set[int]]:
    seen: set[int] = set()
    out = []
    for start in sorted(members):
        if start in seen:
            continue
        stack = [start]
        comp = set()
        seen.add(start)
        while stack:
            cur = stack.pop()
            comp.add(cur)
            for nbr in adjacency.get(cur, set()):
                if nbr in members and nbr not in seen:
                    seen.add(nbr)
                    stack.append(nbr)
        out.append(comp)
    return out


def migration(
    atlas: dict, counties: gd.Counties, labels: dict, frontend: dict, predictions: dict
) -> dict:
    units_by_id = {unit["id"]: unit for unit in atlas["units"]}
    index_of = {unit_id: i for i, unit_id in enumerate(counties.ids)}
    nodes = {node["id"]: node for node in atlas["nodes"]}
    ranges = {
        feature["properties"]["id"]: shape(feature["geometry"])
        for feature in atlas["ranges"]["features"]
    }

    def unit_inside(branch: str, unit_id: str) -> bool | None:
        unit = units_by_id[unit_id]
        if unit.get("precision") != "县级" or not unit.get("geometry"):
            return None
        owner = nodes[branch].get("rangeOwnerId")
        if not owner:
            return None
        geom = ranges[nodes[owner]["groupId"]]
        return bool(geom.contains(Point(unit["geometry"]["centerLon"], unit["geometry"]["centerLat"])))

    # 每个片的「成员单位」= 记录里登记了该片的全部单位（前端 rate 的分母口径）。
    members: dict[str, set[str]] = defaultdict(set)
    for unit in atlas["units"]:
        for key in unit_triples(unit):
            members[branch_id_of(key)].add(unit["id"])

    clean_units: dict[str, set[str]] = defaultdict(set)
    # 前端 clean 口径覆盖全部县级单位，含 25 个几何是市级的省直辖县级单位。
    for unit in atlas["units"]:
        keys = unit_triples(unit)
        if len(keys) == 1 and unit.get("precision") == "县级" and unit.get("matchMode") != "none":
            clean_units[branch_id_of(next(iter(keys)))].add(unit["id"])

    # 每片的预测归属与置信度（不做阈值过滤，全部列出）。
    branch_predictions: dict[str, list[dict]] = defaultdict(list)
    for row in predictions["rows"]:
        if row["constrained_pred"]:
            branch_predictions[row["constrained_pred"]].append({
                "unitId": row["unitId"],
                "name": row["name"],
                "province": row["province"],
                "prob": row["constrained_raw_prob"],
                "share_in_candidates": row["constrained_share"],
                "open_pred": row["open_pred"],
                "open_conf": row["open_conf"],
            })

    template = frontend["template"]
    grade_labels = frontend["gradeLabels"]

    def build_rule(rule_name: str, assigned: dict[str, list[dict]]) -> dict:
        rows = []
        for row in frontend["rows"]:
            branch = row["id"]
            old_clean, old_rate, old_grade = row["clean"], row["rate"], row["grade"]
            added = assigned.get(branch, [])
            new_clean = old_clean + len(added)
            new_grade = branch_grade(new_clean, old_rate)

            # 情景 B（重划，仅作对照，未落地）：把判给别的片的歧义县从本片成员里拿掉，
            # 重算吻合率。歧义县本来就不算 clean，所以 clean 不变，只有 rate 会动。
            removed = set()
            for other_branch, items in assigned.items():
                if other_branch == branch:
                    continue
                for item in items:
                    if branch in item["candidates"]:
                        removed.add(item["unitId"])
            keep = members[branch] - removed
            inside = outside = 0
            for unit_id in keep:
                flag = unit_inside(branch, unit_id)
                if flag is None:
                    continue
                if flag:
                    inside += 1
                else:
                    outside += 1
            rate_b = round(inside / (inside + outside), 3) if (inside + outside) else None
            grade_b = branch_grade(new_clean, rate_b)

            confs = [
                item[key] for item in added
                for key in ("constrained_raw_prob", "constrained_share")
                if item.get(key) is not None
            ]
            rows.append({
                "id": branch,
                "name": row["name"],
                "visibleInLegend": row["visibleInLegend"],
                "old_clean": old_clean,
                "old_rate": old_rate,
                "old_grade": old_grade,
                "new_clean": new_clean,
                "new_rate": old_rate,
                "new_grade": new_grade,
                "added_count": len(added),
                "added_units": [item["unitId"] for item in added],
                "added_mean_confidence": round(float(np.mean(confs)), 4) if confs else None,
                "rate_if_reassigned": {
                    "clean": new_clean,
                    "rate": rate_b,
                    "grade": grade_b,
                    "removed_units": sorted(removed),
                    "note": "仅对照：若按模型把歧义县从落选片里移除，吻合率会变成多少；本次不落地。",
                },
                "old_text": row["text"],
                "new_text": evidence_text(new_clean, old_rate, template, grade_labels),
            })

        changed = [r for r in rows if r["new_grade"] != r["old_grade"]]
        changed_b = [r for r in rows if r["rate_if_reassigned"]["grade"] != r["old_grade"]]
        matrix = Counter((r["old_grade"], r["new_grade"]) for r in rows)
        matrix_visible = Counter(
            (r["old_grade"], r["new_grade"]) for r in rows if r["visibleInLegend"]
        )
        return {
            "rule": rule_name,
            "assigned_counties": int(sum(len(v) for v in assigned.values())),
            "rows": rows,
            "changed": [r["id"] for r in changed],
            "changed_visible": [r["id"] for r in changed if r["visibleInLegend"]],
            "changed_if_reassigned": [
                {"id": r["id"], "name": r["name"], "visible": r["visibleInLegend"],
                 "old_grade": r["old_grade"], "new_rate": r["rate_if_reassigned"]["rate"],
                 "new_grade": r["rate_if_reassigned"]["grade"]}
                for r in changed_b
            ],
            "matrix_all": {f"{a}->{b}": n for (a, b), n in sorted(matrix.items())},
            "matrix_visible": {f"{a}->{b}": n for (a, b), n in sorted(matrix_visible.items())},
        }

    def assigned_by(key: str, threshold: float) -> dict[str, list[dict]]:
        out: dict[str, list[dict]] = defaultdict(list)
        for row in predictions["rows"]:
            value = row.get(key)
            if row["constrained_pred"] and value is not None and value >= threshold:
                out[row["constrained_pred"]].append(row)
        return out

    primary = build_rule(
        "候选内占比 share_in_candidates >= %.2f 且 绝对概率 prob >= %.2f" % (TAU_SHARE, TAU_PROB),
        {k: [r for r in v if r.get("constrained_raw_prob", 0) >= TAU_PROB]
         for k, v in assigned_by("constrained_share", TAU_SHARE).items()},
    )
    loose = build_rule(
        "仅候选内占比 share_in_candidates >= %.2f" % TAU_SHARE,
        assigned_by("constrained_share", TAU_SHARE),
    )
    strict = build_rule(
        "仅绝对概率 prob >= %.2f" % TAU_PROB,
        assigned_by("constrained_raw_prob", TAU_PROB),
    )

    # 风险：新增归属是否与该片现有干净县相邻、是否造成飞地。
    adjacency = counties.adjacency
    risk_rows = []
    assigned_primary = assigned_by("constrained_share", TAU_SHARE)
    for branch, items in assigned_primary.items():
        base = {index_of[u] for u in clean_units[branch] if u in index_of}
        added_idx = {index_of[item["unitId"]] for item in items if item["unitId"] in index_of}
        before = components(base, adjacency)
        after = components(base | added_idx, adjacency)
        for item in items:
            idx = index_of.get(item["unitId"])
            touching = any(nbr in (base | added_idx) - {idx} for nbr in adjacency.get(idx, set()))
            risk_rows.append({
                "unitId": item["unitId"],
                "name": item["name"],
                "province": item["province"],
                "branch": branch,
                "branchName": nodes[branch]["name"] if branch in nodes else branch,
                "prob": item["constrained_raw_prob"],
                "share": item["constrained_share"],
                "touches_branch": bool(touching),
                "components_before": len(before),
                "components_after": len(after),
                "candidates": item["candidates"],
            })
    isolated = [r for r in risk_rows if not r["touches_branch"]]
    fragmented = [r for r in risk_rows if r["components_after"] > r["components_before"]]

    # 人工确认优先级：等级变了、或者新增县不与该片相邻、或者贴着门槛。
    priority = []
    for r in primary["rows"]:
        if not r["visibleInLegend"]:
            continue
        added_here = [x for x in risk_rows if x["branch"] == r["id"]]
        isolated_here = [x for x in added_here if not x["touches_branch"]]
        reasons = []
        if r["new_grade"] != r["old_grade"]:
            reasons.append("等级变化 %s→%s" % (GRADE_FALLBACK[r["old_grade"]], GRADE_FALLBACK[r["new_grade"]]))
        if r["rate_if_reassigned"]["grade"] != r["old_grade"]:
            reasons.append("若按模型重划成员，吻合率 %.3f 会把等级改成 %s"
                           % (r["rate_if_reassigned"]["rate"], GRADE_FALLBACK[r["rate_if_reassigned"]["grade"]]))
        if isolated_here:
            reasons.append("%d 个新增县与该片现有县不相邻" % len(isolated_here))
        near_clean = (
            17 <= r["old_clean"] < 20 and r["old_rate"] is not None and r["old_rate"] >= 0.9
        )
        if near_clean:
            reasons.append("干净县 %d、吻合率 %.3f：只差 %d 个县就从证据中等升到证据充足"
                           % (r["old_clean"], r["old_rate"], 20 - r["old_clean"]))
        elif r["added_count"] and abs(r["new_clean"] - 20) <= 2:
            reasons.append("干净县数 %d→%d，贴着 20 的门槛" % (r["old_clean"], r["new_clean"]))
        if r["old_rate"] is not None and abs(r["old_rate"] - 0.9) <= 0.02 and r["new_clean"] >= 20:
            reasons.append("吻合率 %.3f 贴着 0.9 的门槛" % r["old_rate"])
        if not reasons:
            continue
        score = (
            (3 if r["new_grade"] != r["old_grade"] else 0)
            + (3 if r["rate_if_reassigned"]["grade"] != r["old_grade"] else 0)
            + 2 * len(isolated_here)
            + (2 if near_clean else 0)
            + (1 if abs(r["new_clean"] - 20) <= 2 else 0)
            + (1 if r["old_rate"] is not None and abs(r["old_rate"] - 0.9) <= 0.02 else 0)
        )
        priority.append({
            "id": r["id"], "name": r["name"], "score": score, "reasons": reasons,
            "old_clean": r["old_clean"], "new_clean": r["new_clean"],
            "old_rate": r["old_rate"], "old_grade": r["old_grade"], "new_grade": r["new_grade"],
            "added_units": r["added_units"],
        })
    priority.sort(key=lambda item: (-item["score"], item["id"]))

    tau_counts = {}
    for tau in TAU_SENSITIVITY:
        tau_counts["share>=%.1f" % tau] = int(
            sum(len(v) for v in assigned_by("constrained_share", tau).values())
        )
    for tau in TAU_PROB_SENSITIVITY:
        tau_counts["prob>=%.1f" % tau] = int(
            sum(len(v) for v in assigned_by("constrained_raw_prob", tau).values())
        )

    return {
        "rules": {
            "primary": {"share": TAU_SHARE, "prob": TAU_PROB},
            "loose": {"share": TAU_SHARE},
            "strict": {"prob": TAU_PROB},
            "note": "primary = 候选内占比与绝对概率同时达标；loose / strict 是两个单阈值对照。",
        },
        "tau_sensitivity_assigned": tau_counts,
        "primary": primary,
        "loose": {k: v for k, v in loose.items() if k != "rows"},
        "strict": {k: v for k, v in strict.items() if k != "rows"},
        "branch_predictions": {k: v for k, v in sorted(branch_predictions.items())},
        "risk": {
            "assigned_counties": len(risk_rows),
            "isolated_counties": [r["unitId"] for r in isolated],
            "fragmenting_counties": [r["unitId"] for r in fragmented],
            "open_outside_candidates": predictions["open_outside_candidates"],
            "no_modeled_candidate": predictions["no_modeled_candidate"],
            "rows": risk_rows,
        },
        "manual_review_priority": priority[:15],
    }


# --------------------------------------------------------------------------- #
# 8. 图
# --------------------------------------------------------------------------- #
def plot_rule_check(frontend: dict, migration_result: dict, path: Path) -> None:
    rows = frontend["rows"]
    grade_color = {"high": "#2f7d5b", "mid": "#c58b2a", "low": "#a8473b"}
    fig, axes = plt.subplots(1, 3, figsize=(16, 4.8))

    ax = axes[0]
    stored, recomputed = [], []
    for row in rows:
        if row["rate"] is not None and row["recomputed_rate"] is not None:
            stored.append(row["rate"])
            recomputed.append(row["recomputed_rate"])
    ax.plot([0, 1], [0, 1], color="#999999", lw=1, ls="--", label="y = x")
    ax.scatter(stored, recomputed, s=18, color="#3a6ea5", alpha=0.7,
               label="脚本重算的 rate（对比 stats.rangeMatch）")
    ax.set_xlabel("data/dialect-atlas.js 里的 rate")
    ax.set_ylabel("脚本重算的 rate")
    ax.set_title("范围吻合率复现（%d 个节点，%d 处不一致）"
                 % (frontend["rangeMatchNodesChecked"], len(frontend["rangeMatchMismatch"])))
    ax.legend(fontsize=8, loc="lower right")

    ax = axes[1]
    for grade, color in grade_color.items():
        sel = [r for r in rows if r["grade"] == grade]
        ax.scatter([r["clean"] for r in sel], [r["rate"] if r["rate"] is not None else -0.05 for r in sel],
                   s=26, color=color, alpha=0.75, label=GRADE_FALLBACK[grade])
    ax.axvline(5, color="#888888", lw=1, ls=":")
    ax.axvline(20, color="#888888", lw=1, ls=":")
    ax.axhline(0.9, color="#888888", lw=1, ls=":")
    ax.set_xlabel("clean 县数")
    ax.set_ylabel("范围吻合率（无范围对照的片画在 -0.05）")
    ax.set_title("证据等级规则：clean × rate")
    ax.legend(fontsize=8)

    ax = axes[2]
    grades = ["high", "mid", "low"]
    mrows = migration_result["primary"]["rows"]
    old = [sum(1 for r in mrows if r["visibleInLegend"] and r["old_grade"] == g) for g in grades]
    new = [sum(1 for r in mrows if r["visibleInLegend"] and r["new_grade"] == g) for g in grades]
    x = np.arange(3)
    ax.bar(x - 0.2, old, width=0.4, color="#7a8ea3", label="现状")
    ax.bar(x + 0.2, new, width=0.4, color="#3a6ea5",
           label="模型判主次后（占比≥%.1f 且 概率≥%.1f）" % (TAU_SHARE, TAU_PROB))
    ax.set_xticks(x)
    ax.set_xticklabels([GRADE_FALLBACK[g] for g in grades])
    ax.set_ylabel("图例里可见的片数")
    ax.set_title("图例可见的 %d 个片的等级分布" % frontend["visibleBranchNodes"])
    ax.legend(fontsize=8)
    for xi, (o, n) in enumerate(zip(old, new)):
        ax.text(xi - 0.2, o + 0.2, str(o), ha="center", fontsize=9)
        ax.text(xi + 0.2, n + 0.2, str(n), ha="center", fontsize=9)

    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_cv(results: dict, path: Path) -> None:
    order = ["rf", "rf_no_neighbor", "et", "knn5", "knn1", "majority"]
    labels = {
        "rf": "随机森林", "rf_no_neighbor": "随机森林（去掉邻域）",
        "et": "极端随机树", "knn5": "5 近邻（基线）",
        "knn1": "最近邻（基线）", "majority": "多数类（基线）",
    }
    metrics = [("accuracy", "accuracy"), ("balanced_accuracy", "balanced accuracy"),
               ("macro_f1", "macro-F1")]
    fig, axes = plt.subplots(1, 3, figsize=(16, 4.8))
    for ax, (key, title) in zip(axes, metrics):
        x = np.arange(len(order))
        for offset, (tag, color) in zip((-0.2, 0.2), (("spatial8", "#3a6ea5"), ("random8", "#c58b2a"))):
            values = [results[tag]["models"][m][key]["mean"] or 0.0 for m in order]
            errs = [results[tag]["models"][m][key]["std"] or 0.0 for m in order]
            ax.bar(x + offset, values, width=0.4, yerr=errs, capsize=3, color=color,
                   label="空间 8 块" if tag == "spatial8" else "随机 8 折（对照）")
        ax.set_xticks(x)
        ax.set_xticklabels([labels[m] for m in order], rotation=25, ha="right", fontsize=8)
        ax.set_title(title)
        ax.set_ylim(0, 1)
        ax.legend(fontsize=8)
    fig.suptitle("交叉验证：空间分块 vs 随机 K 折（误差棒为折间标准差）", fontsize=11)
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_calibration(result: dict, path: Path, contrast: dict | None = None) -> None:
    calib = result["calibration"]
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.8))
    ax = axes[0]
    ax.plot([0, 1], [0, 1], color="#999999", lw=1, ls="--", label="完美校准")
    for key, color, name in (("curve_raw", "#a8473b", "原始最大类概率"),
                             ("curve_calibrated", "#2f7d5b", "Platt 校准后")):
        xs, ys = [], []
        for fold in calib["per_fold"]:
            for point in fold[key]:
                if point["n"]:
                    xs.append(point["mean_confidence"])
                    ys.append(point["accuracy"])
        ax.scatter(xs, ys, s=22, alpha=0.65, color=color, label=name)
    ax.set_xlabel("预测置信度")
    ax.set_ylabel("实际正确率")
    ax.set_title("可靠性曲线（空间 8 块，逐折）")
    ax.legend(fontsize=8)

    ax = axes[1]
    names = ["Brier(top1) 原始", "Brier(top1) 校准后", "ECE 原始", "ECE 校准后"]
    values = [
        calib["brier_top1_raw"]["mean"], calib["brier_top1_calibrated"]["mean"],
        calib["ece_raw"]["mean"], calib["ece_calibrated"]["mean"],
    ]
    ax.bar(np.arange(4), values, color=["#a8473b", "#2f7d5b", "#a8473b", "#2f7d5b"])
    if contrast is not None:
        c = contrast["calibration"]
        values2 = [
            c["brier_top1_raw"]["mean"], c["brier_top1_calibrated"]["mean"],
            c["ece_raw"]["mean"], c["ece_calibrated"]["mean"],
        ]
        ax.bar(np.arange(4) + 0.0, values2, width=0.5, color="none", edgecolor="#3a6ea5",
               lw=1.5, ls="--", label="随机 8 折（对照）")
        for i, value in enumerate(values2):
            ax.text(i, value + 0.004, "%.3f" % value, ha="center", fontsize=8, color="#3a6ea5")
        ax.legend(fontsize=8)
    ax.set_xticks(np.arange(4))
    ax.set_xticklabels(names, rotation=20, ha="right", fontsize=8)
    for i, value in enumerate(values):
        ax.text(i, value + 0.002, "%.3f" % value, ha="center", fontsize=9)
    ax.set_title("校准前后对比（空间 8 块；虚线框为随机 8 折）")
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


def plot_migration(migration_result: dict, path: Path) -> None:
    rows = [r for r in migration_result["primary"]["rows"] if r["visibleInLegend"]]
    grades = ["high", "mid", "low"]
    matrix = np.zeros((3, 3), dtype=int)
    for r in rows:
        matrix[grades.index(r["old_grade"]), grades.index(r["new_grade"])] += 1
    fig, axes = plt.subplots(1, 2, figsize=(13, 5))
    ax = axes[0]
    ax.imshow(matrix, cmap="Blues")
    for i in range(3):
        for j in range(3):
            ax.text(j, i, str(matrix[i, j]), ha="center", va="center",
                    color="white" if matrix[i, j] > matrix.max() / 2 else "#333333", fontsize=12)
    ax.set_xticks(range(3))
    ax.set_yticks(range(3))
    ax.set_xticklabels([GRADE_FALLBACK[g] for g in grades])
    ax.set_yticklabels([GRADE_FALLBACK[g] for g in grades])
    ax.set_xlabel("模型判主次后的等级")
    ax.set_ylabel("现状等级")
    ax.set_title("图例可见片的等级迁移（占比≥%.1f 且 概率≥%.1f）" % (TAU_SHARE, TAU_PROB))

    ax = axes[1]
    top = sorted(rows, key=lambda r: -abs(r["new_clean"] - r["old_clean"]))[:12]
    top = [r for r in top if r["added_count"]]
    y = np.arange(len(top))
    ax.barh(y - 0.2, [r["old_clean"] for r in top], height=0.4, color="#7a8ea3", label="现状 clean")
    ax.barh(y + 0.2, [r["new_clean"] for r in top], height=0.4, color="#3a6ea5", label="判主次后 clean")
    ax.set_yticks(y)
    ax.set_yticklabels([r["name"] for r in top], fontsize=8)
    ax.invert_yaxis()
    ax.set_xlabel("全域属于此片的县数")
    ax.set_title("新增归属最多的片")
    ax.legend(fontsize=8)
    fig.tight_layout()
    fig.savefig(path, dpi=150)
    plt.close(fig)


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #
def main() -> int:
    started = time.time()
    font = set_cjk_font()
    atlas = gd._load_atlas()
    copy_map = load_site_copy()

    print("[1/6] 复现前端规则 …")
    frontend = reproduce_frontend(atlas, copy_map)
    node_check = crosscheck_with_node(frontend["rows"])
    print("      clean 合计 %d，图例可见片 %d，rate 不一致 %d 处，样例复现=%s，node 交叉核对=%s"
          % (frontend["cleanTotal"], frontend["visibleBranchNodes"],
             len(frontend["rangeMatchMismatch"]), frontend["sampleReproduced"], node_check["status"]))

    print("[2/6] 载入县级数据与标签 …")
    counties = gd.load_counties()
    labels = build_labels(atlas, counties)
    print("      分析用县 %d，标签县 %d（%d 片），待预测 %d，归属唯一但片级证据弱 %d"
          % (counties.n, len(labels["labeled"]), len(labels["classes"]),
             len(labels["targets"]), len(labels["weak"])))

    print("[3/6] 构造特征 …")
    static, static_names, feature_report = static_features(counties)
    feature_report["neighborhood"] = {
        "feasible": True,
        "dims": len(labels["classes"]) + 3,
        "note": "邻接用 geoai_data 的 Queen 邻接（0.01° 容差）；只统计训练折内已标注的邻居，折外邻居记为未知。",
    }
    print("      静态特征 %d 维" % static.shape[1])

    print("[4/6] 交叉验证 …")
    models = ["rf", "rf_no_neighbor", "et", "knn5", "knn1", "majority"]
    results = {}
    results["spatial8"] = run_cv(
        counties, static, labels, "spatial", 8, models, True, "空间 8 块"
    )
    print("      空间 8 块完成")
    results["spatial4"] = run_cv(counties, static, labels, "spatial", 4, ["rf"], False, "空间 4 块")
    print("      空间 4 块完成")
    results["spatial16"] = run_cv(counties, static, labels, "spatial", 16, ["rf"], False, "空间 16 块")
    print("      空间 16 块完成")
    results["random8"] = run_cv(counties, static, labels, "random", 8, models, True, "随机 8 折")
    print("      随机 8 折完成")

    print("[5/6] 全量模型预测待测县 …")
    predictions = final_predictions(counties, static, labels, static_names)
    print("      待测 %d 县，开放模式越出记录候选 %d 县，无可用候选 %d 县"
          % (predictions["n_targets"], predictions["open_outside_candidates"],
             predictions["no_modeled_candidate"]))

    print("[6/6] 等级迁移与风险 …")
    migration_result = migration(atlas, counties, labels, frontend, predictions)
    print("      主规则下等级变化 %d 片（图例可见 %d 片），若按模型重划成员还会变 %d 片，孤立新增县 %d 个"
          % (len(migration_result["primary"]["changed"]),
             len(migration_result["primary"]["changed_visible"]),
             len(migration_result["primary"]["changed_if_reassigned"]),
             len(migration_result["risk"]["isolated_counties"])))

    # 图
    plot_rule_check(frontend, migration_result, Path(str(OUT_PNG_PREFIX) + "-rule-check.png"))
    plot_cv(results, Path(str(OUT_PNG_PREFIX) + "-cv.png"))
    plot_calibration(
        results["spatial8"], Path(str(OUT_PNG_PREFIX) + "-calibration.png"), results["random8"]
    )
    plot_migration(migration_result, Path(str(OUT_PNG_PREFIX) + "-migration.png"))

    payload = {
        "meta": {
            "title": "方言片归属预测与证据等级建模（实验）",
            "script": "analysis/geoai_branch_evidence.py",
            "seed": SEED,
            "python": sys.version.split()[0],
            "numpy": np.__version__,
            "sklearn": __import__("sklearn").__version__,
            "scipy": __import__("scipy").__version__,
            "shapely": __import__("shapely").__version__,
            "matplotlib": matplotlib.__version__,
            "plot_font": font,
            "read_only": "只读 data/ 与 output/geoai-cache/；只新增本脚本、branch-evidence.json、branch-evidence-*.png",
            "network": "未联网（地形只用本地缓存）",
            "label_rule": {
                "clean_county": "县级精度 + matchMode != none + (大区,区,片) 三元组唯一",
                "strong_branch": "该片干净县数 >= %d" % MIN_CLASS_COUNTIES,
                "analysis_universe": "geoai_data.load_counties()：county-geometry.json 里 geoLevel == district 的 %d 个县" % counties.n,
            },
            "tau": {"share": TAU_SHARE, "prob": TAU_PROB},
        },
        "frontend_rule": {k: v for k, v in frontend.items() if k != "rows"},
        "frontend_rows": frontend["rows"],
        "node_crosscheck": node_check,
        "labels": {
            "n_counties": counties.n,
            "n_labeled": int(len(labels["labeled"])),
            "n_classes": len(labels["classes"]),
            "n_targets": int(len(labels["targets"])),
            "n_weak_unique": int(len(labels["weak"])),
            "weak_branches": sorted({labels["clean_label"][i] for i in labels["weak"]}),
            "class_sizes": {b: int(labels["clean_counts"][b]) for b in labels["classes"]},
            "target_triple_sizes": dict(Counter(len(labels["candidate_sets"][i]) for i in labels["targets"])),
            "note": "待预测样本全部是登记了 2 个以上片的歧义县；归属唯一但所在片干净县 < %d 的县单独列出，模型无法覆盖。" % MIN_CLASS_COUNTIES,
        },
        "features": feature_report,
        "cv": results,
        "predictions": predictions,
        "migration": migration_result,
    }
    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf8")
    print("写出 %s（%.1f 秒）" % (OUT_JSON.relative_to(ROOT), time.time() - started))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
