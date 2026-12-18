"""第四步：两项检验（遮去一部书、换一种古地名释法、模拟资料变少）、反事实测试，
以及巴蜀与吴地的新旧对照。

本脚本**只读**三份输入数据（``data/feature-evidence.json``、``data/dialect-areas.json``、
``data/dialect-evolution.json``），所有变体都在内存里构造，或写在仓库外的临时目录，
不修改任何既有文件；产物只写 ``data/dialect-areas-checks.json``。

复用第二步、第三步的实现，不另写一套口径：

* 同期候选方言区：``build_dialect_areas.build()``（把 ``SOURCE`` 换成内存路径）；
* 跨期演化：``build_dialect_evolution.build(source, areas_node_union)``；
* 键、值归一、观察分类、独立来源族、主题成员：一律从这两个模块导入。

方法依据：《中国历史方言地图的跨时代重建总方法》第七节「先做两项检验」。

模拟数据纪律：反事实测试里注入的观察是**模拟数据**，只用来检验程序会不会产生
「一致」边／候选区与「明确不同」，不代表历史上发生过任何变化；本脚本的产物与
报告都带 ``simulated`` 标记，且模拟产物从不写盘。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ANALYSIS = Path(__file__).resolve().parent
if str(ANALYSIS) not in sys.path:
    sys.path.insert(0, str(ANALYSIS))

import build_dialect_areas as areas  # noqa: E402
import build_dialect_evolution as evolution  # noqa: E402

EVIDENCE = DATA / "feature-evidence.json"
AREAS = DATA / "dialect-areas.json"
EVOLUTION = DATA / "dialect-evolution.json"
OLD_MAP = DATA / "historical-comparison.json"
TARGET = DATA / "dialect-areas-checks.json"

# 仓库外的临时目录：分节结果与沙箱数据都放这里，不污染仓库。
FRAGMENT_DIR = Path(os.environ.get("DIALECT_CHECKS_TMP") or (ROOT.parent / "checks-tmp"))

SECTIONS = ["baseline", "mask", "altgeo", "thin", "counterfactual", "bashuwu"]

# 第三步里「宣布语言变化」的六种判定。方法第七节要求：资料变少或遮书之后
# 一条也不许出现（文献覆盖不是历史变化）。
CONTINUITY_VERDICTS = [
    evolution.VERDICT_CONTINUITY,
    evolution.VERDICT_POSSIBLE_CONTINUITY,
    evolution.VERDICT_DIVERGENCE,
    evolution.VERDICT_CONVERGENCE,
    evolution.VERDICT_MERGE,
    evolution.VERDICT_POSSIBLE_REPLACEMENT,
]

AREA_STATUSES = (areas.STATUS_AREA, areas.STATUS_AREA_SINGLE_BOOK)

# 模拟数据标记。注入的观察、模拟产物、报告都带这一句。
SIMULATED_NOTE = "模拟数据：只用于检验程序，不是历史材料，不得据此声称历史上发生过任何变化。"

# ---------------------------------------------------------------------------
# 换一种古地名释法：把城邑并入其所属宽泛地名（编辑给定的释法，只用于检验）
# ---------------------------------------------------------------------------

# (c) 组：若干城邑并入宽泛地名。键是城邑行 designation，值是宽泛地名行 designation。
MERGE_SETS = [
    {
        "id": "chengdu-into-shu",
        "note": "把「成都」并入宽泛地名「蜀」。",
        "merges": {"成都": "蜀"},
    },
    {
        "id": "bashu-cities",
        "note": "巴蜀一组城邑并入所属宽泛地名（成都、青神县、四川射洪、江州、益州→蜀；南郑、益梁→梁益；城邑行「蜀」→宽泛地名「蜀」）。",
        "merges": {
            "成都": "蜀",
            "青神县": "蜀",
            "四川射洪": "蜀",
            "江州": "蜀",
            "益州": "蜀",
            "南郑": "梁益",
            "益梁": "梁益",
            "蜀": "蜀",
        },
    },
    {
        "id": "wu-cities",
        "note": "吴地一组城邑并入所属宽泛地名（平江府、京口、山阴、吴郡→吴；江宁、金陵、南京→江南；杭州、杭州江干、临安→杭州一带；城邑行「吴」「吴楚」→同名宽泛地名）。",
        "merges": {
            "平江府": "吴",
            "京口": "吴",
            "山阴": "吴",
            "吴郡": "吴",
            "江宁": "江南",
            "金陵": "江南",
            "南京": "江南",
            "杭州": "杭州一带",
            "杭州江干": "杭州一带",
            "临安": "杭州一带",
            "吴": "吴",
            "吴楚": "吴楚",
        },
    },
]

# 模拟资料变少：把城邑级的精确记录概括成宽泛地名。这里只放「宽泛地名行确实存在、
# 且归属关系按通行历史地理可判定」的映射；其余城邑走规则 1（同名宽泛地名行）
# 或规则 3（合成「××一带」粗粒度行，带 simulated 标记）。
COARSEN_TABLE = {
    "成都": "蜀",
    "青神县": "蜀",
    "四川射洪": "蜀",
    "江州": "蜀",
    "益州": "蜀",
    "南郑": "梁益",
    "益梁": "梁益",
    "平江府": "吴",
    "京口": "吴",
    "山阴": "吴",
    "吴郡": "吴",
    "江宁": "江南",
    "金陵": "江南",
    "南京": "江南",
    "杭州": "杭州一带",
    "杭州江干": "杭州一带",
    "临安": "杭州一带",
    "汴京": "中原",
    "洛阳": "中原",
    "雒阳": "中原",
    "洛下": "中原",
    "长安": "关中",
    "长安城东": "关中",
    "大梁": "中原",
    "睢阳": "宋鲁之间",
    "江陵": "荆州",
    "襄阳": "汉上",
    "豫章": "江西",
    "蓟": "燕",
    "邯郸": "赵魏之间",
    "晋阳": "河东",
    "酒泉郡延寿县": "凉州",
    "灵州": "凉州",
    "西宁": "陇右",
    "大理": "南诏",
    "台湾府": "海外",
    "琼州": "海南四郡",
    "福州": "闽中",
    "泉州": "泉州",
    "延平府": "闽中",
    "建宁郡": "闽中",
    "广州": "广州",
    "东莞": "东莞",
    "惠州": "岭南",
    "新会": "岭南",
    "香山": "岭南",
    "阳春": "岭南",
    "高明": "岭南",
    "高要": "岭南",
    "增城": "岭南",
    "顺德": "岭南",
    "南头": "岭南",
    "海丰": "岭南",
    "龙门": "岭南",
    "乐清": "浙江",
    "长乐": "闽中",
    "兴宁": "岭南",
    "宾州": "广西",
    "永宁": "广西",
    "曲靖": "南诏",
    "下邳": "兖州",
    "彭城": "兖州",
    "郯": "兖州",
    "顿丘": "兖州",
    "濮阳": "兖州",
    "汝南": "豫司兗冀",
    "陈楚之间": "楚",
    "楚颍之间": "楚",
    "寿春": "淮南",
    "蕲州": "楚地",
    "黄州": "楚地",
    "长沙": "湘潭之原",
    "零陵": "湘潭之原",
    "零陵郡": "湘潭之原",
    "郢": "荆地",
    "郢州": "荆地",
    "宛": "荆地",
    "潞": "河东",
    "阳城": "中原",
    "定州唐县": "河北",
    "平城": "北土",
    "代": "北土",
    "邺": "河北",
    "平原": "山东",
    "临淄": "齐鲁之间",
    "齐": "齐鲁之间",
    "鲁": "齐鲁之间",
    "太山": "齐鲁之间",
    "宋鲁": "宋鲁之间",
    "并冀": "冀州",
    "雍": "关中",
    "南中": "南诏",
    "建平": "荆扬之间",
    "京口": "吴",
    "山阴": "吴",
    "江宁": "江南",
    "金陵": "江南",
    "南京": "江南",
    "杭州": "杭州一带",
    "杭州江干": "杭州一带",
    "临安": "杭州一带",
    "平江府": "吴",
    "吴郡": "吴",
    "京师": "京师",
    "宛陵": "吴",
    "吴": "吴",
    "吴楚": "吴楚",
    "蜀": "蜀",
}


# ---------------------------------------------------------------------------
# 小工具
# ---------------------------------------------------------------------------


def say(text: str) -> None:
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


def sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


def norm_title(text) -> str:
    """书名归一：去掉书名号与空白，用来把来源链与被引书对上。"""
    return str(text or "").strip().replace("《", "").replace("》", "").strip()


class _MemoryPath:
    """只实现 ``read_text`` 的内存路径：让 ``build_dialect_areas.build()`` 不碰磁盘。"""

    def __init__(self, text: str):
        self._text = text

    def read_text(self, encoding: str = "utf-8") -> str:  # noqa: D401 - 与 pathlib 签名一致
        return self._text

    def exists(self) -> bool:
        return True

    def __str__(self) -> str:  # pragma: no cover - 仅调试用
        return "<memory:feature-evidence.json>"


def run_areas(source: dict) -> dict:
    """用内存里的证据表跑第二步（不写盘、不改仓库）。"""
    previous = areas.SOURCE
    areas.SOURCE = _MemoryPath(json.dumps(source, ensure_ascii=False))
    try:
        return areas.build()
    finally:
        areas.SOURCE = previous


def node_union(areas_model: dict) -> set:
    """与 ``build_dialect_evolution.load_areas_node_union()`` 同口径。"""
    nodes = set()
    for period in areas_model.get("periods", []):
        for node in period.get("nodes", []):
            nodes.add(node["unitId"])
    return nodes


def run_pipeline(source: dict) -> tuple[dict, dict]:
    """跑第二步 + 第三步，返回 (areas_model, evolution_model)。"""
    areas_model = run_areas(source)
    evolution_model = evolution.build(source=source, areas_node_union=node_union(areas_model))
    return areas_model, evolution_model


def pair_map(areas_model: dict) -> dict:
    out = {}
    for period in areas_model["periods"]:
        for pair in period["pairs"]:
            out[(period["periodId"], pair["i"], pair["j"])] = pair
    return out


def pair_diff(baseline: dict, other: dict) -> dict:
    """比较两次运行的比较对：判定翻转／消失／新增。"""
    flipped, disappeared, appeared = [], [], []
    for key, pair in sorted(baseline.items()):
        period_id, unit_i, unit_j = key
        if key not in other:
            disappeared.append(
                {
                    "periodId": period_id,
                    "i": unit_i,
                    "j": unit_j,
                    "baselineVerdict": pair["verdict"],
                    "baselineN": pair["n"],
                    "baselineSame": pair["same"],
                }
            )
            continue
        new = other[key]
        if new["verdict"] != pair["verdict"]:
            flipped.append(
                {
                    "periodId": period_id,
                    "i": unit_i,
                    "j": unit_j,
                    "baselineVerdict": pair["verdict"],
                    "verdict": new["verdict"],
                    "baselineN": pair["n"],
                    "n": new["n"],
                    "baselineSame": pair["same"],
                    "same": new["same"],
                }
            )
    for key, pair in sorted(other.items()):
        if key not in baseline:
            period_id, unit_i, unit_j = key
            appeared.append(
                {
                    "periodId": period_id,
                    "i": unit_i,
                    "j": unit_j,
                    "verdict": pair["verdict"],
                    "n": pair["n"],
                    "same": pair["same"],
                }
            )
    return {"flipped": flipped, "disappeared": disappeared, "appeared": appeared}


def areas_summary(areas_model: dict) -> dict:
    totals = areas_model["stats"]["totals"]
    verdicts = Counter()
    for period in areas_model["periods"]:
        for pair in period["pairs"]:
            verdicts[pair["verdict"]] += 1
    cluster_status = Counter()
    for period in areas_model["periods"]:
        for cluster in period["clusters"]:
            cluster_status[cluster["status"]] += 1
    return {
        "nodes": totals["nodes"],
        "pairs": totals["pairs"],
        "edges": totals["edges"],
        "areas": totals["areas"],
        "areasSingleBook": totals["areasSingleBook"],
        "points": totals["points"],
        "blanks": totals["blanks"],
        "commentaries": totals["commentaries"],
        "unplaced": totals["unplaced"],
        "conflicts": totals["conflicts"],
        "uncomparable": totals["uncomparable"],
        "pairVerdictCounts": dict(sorted(verdicts.items())),
        "clusterStatusCounts": dict(sorted(cluster_status.items())),
    }


def area_hits(areas_model: dict) -> int:
    """「区」与「区（单书支撑）」的个数（直接数 cluster，不只信 stats）。"""
    return sum(
        1
        for period in areas_model["periods"]
        for cluster in period["clusters"]
        if cluster["status"] in AREA_STATUSES
    )


def continuity_hits(evolution_model: dict) -> int:
    """延续／分化／趋同／融合／替代判定的个数（同时数 stats 与逐地点字段）。"""
    stats_hits = sum(evolution_model["stats"]["verdictCounts"].get(name, 0) for name in CONTINUITY_VERDICTS)
    place_hits = sum(1 for place in evolution_model["places"] if place["verdict"] in CONTINUITY_VERDICTS)
    group_hits = sum(
        1
        for place in evolution_model["places"]
        for group in place["crossPeriodGroups"]
        if group["verdict"] in CONTINUITY_VERDICTS
    )
    return max(stats_hits, place_hits + group_hits)


def evolution_summary(evolution_model: dict) -> dict:
    stats = evolution_model["stats"]
    return {
        "places": stats["places"],
        "placesWithLanguageEvidence": stats["placesWithLanguageEvidence"],
        "placesWithComparableKeys": stats["placesWithComparableKeys"],
        "placesWithMultiPeriodEvidence": stats["placesWithMultiPeriodEvidence"],
        "comparisons": stats["comparisons"],
        "crossPeriodGroups": stats["crossPeriodGroups"],
        "verdictCounts": dict(stats["verdictCounts"]),
        "judgeable": stats["judgeableCoverage"]["judgeable"],
        "inferredValues": stats["inferredValues"],
        "gapStatusCounts": dict(stats["gapStatusCounts"]),
        "interiorGaps": stats["interiorGaps"],
        "commentaryRegions": stats["commentaryRegions"],
        "commentaryObservations": stats["commentaryObservations"],
        "unplacedRows": stats["unplaced"]["rows"],
        "unplacedByLevel": dict(stats["unplaced"]["byLevel"]),
    }


def unknown_count(evolution_model: dict) -> int:
    return sum(
        value
        for status, value in evolution_model["stats"]["gapStatusCounts"].items()
        if status == evolution.GAP_STATUS
    )


# ---------------------------------------------------------------------------
# 基线
# ---------------------------------------------------------------------------


def load_inputs() -> dict:
    return json.loads(EVIDENCE.read_text(encoding="utf-8"))


def section_baseline(source: dict, areas_model: dict, evolution_model: dict) -> dict:
    """基线：重跑结果与已提交产物逐字节一致，并把基线数字记下来。"""
    areas_text = json.dumps(areas_model, ensure_ascii=False, separators=(",", ":")) + "\n"
    evolution_text = evolution.serialize(evolution_model)
    return {
        "note": "基线直接复用第二步、第三步的实现重跑，不改任何输入。",
        "areas": areas_summary(areas_model),
        "evolution": evolution_summary(evolution_model),
        "areaHits": area_hits(areas_model),
        "continuityHits": continuity_hits(evolution_model),
        "unknownGapCount": unknown_count(evolution_model),
        "baselinePairs": [
            {
                "periodId": period["periodId"],
                "i": pair["i"],
                "j": pair["j"],
                "n": pair["n"],
                "same": pair["same"],
                "sim": pair["sim"],
                "verdict": pair["verdict"],
                "edge": pair["edge"],
                "distanceKm": pair["distanceKm"],
            }
            for period in areas_model["periods"]
            for pair in period["pairs"]
        ],
        "byteIdentical": {
            "dialect-areas.json": areas_text == AREAS.read_text(encoding="utf-8"),
            "dialect-evolution.json": evolution_text == EVOLUTION.read_text(encoding="utf-8"),
        },
    }


# ---------------------------------------------------------------------------
# 检验一：遮去一部书
# ---------------------------------------------------------------------------


def build_book_index(source: dict) -> dict:
    """按来源链与 materialId 归并出「书」。

    一本书 = 来源链的 title 归一值；同一本书的所有卷、所有材料、所有转引归到一起。
    被引书（citation.citedWork）也建成一本书，这样只靠转引留存的材料也能被遮掉。
    """
    chains = {item["id"]: item for item in source["chains"]}
    book_of_chain = {cid: norm_title(item.get("title")) for cid, item in chains.items()}
    material_books = {}
    for material in source["materials"]:
        material_books[material["id"]] = {
            book_of_chain[cid]
            for cid in (material.get("chainIds") or [])
            if cid in book_of_chain
        }

    books: dict[str, dict] = {}

    def entry(book_id: str) -> dict:
        if book_id not in books:
            books[book_id] = {
                "book": book_id,
                "authors": set(),
                "chains": set(),
                "materials": set(),
                "citationObservationIds": set(),
                "citationOnly": True,
            }
        return books[book_id]

    for cid, book_id in book_of_chain.items():
        if not book_id:
            continue
        item = entry(book_id)
        item["chains"].add(cid)
        item["authors"].add(chains[cid].get("author") or "")
        item["citationOnly"] = False

    for material_id, book_ids in material_books.items():
        for book_id in book_ids:
            if book_id:
                entry(book_id)["materials"].add(material_id)

    citation_roles = Counter()
    for observation in source["observations"]:
        citation = observation.get("citation") or {}
        role = citation.get("role")
        if role:
            citation_roles[role] += 1
        if role == "转引":
            cited = norm_title(citation.get("citedWork"))
            if cited:
                entry(cited)["citationObservationIds"].add(observation["id"])

    return {
        "books": books,
        "book_of_chain": book_of_chain,
        "material_books": material_books,
        "chains": chains,
        "citationRoles": dict(citation_roles),
    }


def masked_source(source: dict, index: dict, book_id: str) -> tuple[dict, dict]:
    """遮掉一本书：它自己的来源链、材料、段落、记录，连同它的转引一起移除。

    只在内存里过滤，不改 ``data/feature-evidence.json``。
    """
    book = index["books"][book_id]
    removed_chains = {cid for cid in book["chains"]}
    removed_materials = {
        material_id
        for material_id, book_ids in index["material_books"].items()
        if book_id in book_ids
    }
    removed_observations = set()
    removed_by = Counter()
    for observation in source["observations"]:
        chain_hit = bool(set(observation.get("chainIds") or []) & removed_chains)
        material_hit = observation.get("materialId") in removed_materials
        citation = observation.get("citation") or {}
        citation_hit = (
            citation.get("role") == "转引"
            and norm_title(citation.get("citedWork")) == book_id
        )
        if chain_hit or material_hit or citation_hit:
            removed_observations.add(observation["id"])
            if chain_hit:
                removed_by["chain"] += 1
            if material_hit:
                removed_by["material"] += 1
            if citation_hit:
                removed_by["citation"] += 1

    removed_materials = set(removed_materials) | {
        observation.get("materialId")
        for observation in source["observations"]
        if observation["id"] in removed_observations and observation.get("materialId")
    }
    removed_passages = {
        passage["id"]
        for passage in source["passages"]
        if set(passage.get("chainIds") or []) & removed_chains
    } | {
        observation.get("passageId")
        for observation in source["observations"]
        if observation["id"] in removed_observations and observation.get("passageId")
    }

    chain_source_keys = set()
    for cid in removed_chains:
        for keys in (index["chains"][cid].get("sourceKeys") or {}).values():
            chain_source_keys.update(keys)
    removed_records = {
        record["id"]
        for record in source["records"]
        if set(record.get("sourceKeys") or []) & chain_source_keys
    }
    for record in source["records"]:
        ids = record.get("observationIds") or []
        if ids and all(item in removed_observations for item in ids):
            removed_records.add(record["id"])

    new_units = []
    for unit in source["units"]:
        cells = unit.get("cells") or {}
        changed = False
        new_cells = {}
        for period_id, cell in cells.items():
            records = [item for item in (cell.get("records") or []) if item not in removed_records]
            observations = [
                item for item in (cell.get("observations") or []) if item not in removed_observations
            ]
            if records != (cell.get("records") or []) or observations != (
                cell.get("observations") or []
            ):
                changed = True
                new_cells[period_id] = {**cell, "records": records, "observations": observations}
            else:
                new_cells[period_id] = cell
        if changed:
            unit = {
                **unit,
                "cells": new_cells,
                "recordIds": [
                    item for item in (unit.get("recordIds") or []) if item not in removed_records
                ],
            }
        new_units.append(unit)

    filtered = {
        **source,
        "units": new_units,
        "observations": [
            item for item in source["observations"] if item["id"] not in removed_observations
        ],
        "materials": [
            item for item in source["materials"] if item["id"] not in removed_materials
        ],
        "passages": [
            item for item in source["passages"] if item["id"] not in removed_passages
        ],
        "records": [item for item in source["records"] if item["id"] not in removed_records],
        "chains": [item for item in source["chains"] if item["id"] not in removed_chains],
    }
    counts = {
        "chains": len(removed_chains),
        "materials": len(removed_materials),
        "passages": len(removed_passages),
        "records": len(removed_records),
        "observations": len(removed_observations),
        "observationsByBasis": dict(removed_by),
    }
    return filtered, counts


def section_mask(
    source: dict,
    baseline_areas: dict,
    baseline_evolution: dict,
    index: dict,
    books: list[str] | None = None,
) -> dict:
    """遮书：对每一本书重跑第二步与第三步。``books`` 只给一部分时用于分块跑。"""
    base_pairs = pair_map(baseline_areas)
    base_area = areas_summary(baseline_areas)
    base_evo = evolution_summary(baseline_evolution)

    runs = []
    worst = {
        "areaHits": 0,
        "areas": 0,
        "areasSingleBook": 0,
        "edges": 0,
        "continuityHits": 0,
        "comparisons": 0,
        "judgeable": 0,
    }
    books_with_flips = []
    books_with_disappeared = []

    wanted = sorted(index["books"]) if books is None else [item for item in books if item in index["books"]]
    for book_id in wanted:
        book = index["books"][book_id]
        filtered, counts = masked_source(source, index, book_id)
        if counts["observations"] == 0:
            runs.append(
                {
                    "book": book_id,
                    "authors": sorted(item for item in book["authors"] if item),
                    "citationOnly": book["citationOnly"],
                    "removed": counts,
                    "skipped": "遮掉这本书不改变任何观察（它只以来源链形式出现在未被引用的材料上）。",
                }
            )
            continue
        areas_model, evolution_model = run_pipeline(filtered)
        summary = areas_summary(areas_model)
        evo = evolution_summary(evolution_model)
        diff = pair_diff(base_pairs, pair_map(areas_model))
        hits_area = area_hits(areas_model)
        hits_continuity = continuity_hits(evolution_model)
        runs.append(
            {
                "book": book_id,
                "authors": sorted(item for item in book["authors"] if item),
                "citationOnly": book["citationOnly"],
                "removed": counts,
                "areas": summary,
                "evolution": evo,
                "areaHits": hits_area,
                "continuityHits": hits_continuity,
                "pairDiff": diff,
                "delta": {
                    "points": summary["points"] - base_area["points"],
                    "blanks": summary["blanks"] - base_area["blanks"],
                    "pairs": summary["pairs"] - base_area["pairs"],
                    "commentaries": summary["commentaries"] - base_area["commentaries"],
                    "unknownGaps": unknown_count(evolution_model)
                    - unknown_count(baseline_evolution),
                },
            }
        )
        if diff["flipped"]:
            books_with_flips.append(book_id)
        if diff["disappeared"]:
            books_with_disappeared.append(book_id)
        worst["areaHits"] = max(worst["areaHits"], hits_area)
        worst["areas"] = max(worst["areas"], summary["areas"])
        worst["areasSingleBook"] = max(worst["areasSingleBook"], summary["areasSingleBook"])
        worst["edges"] = max(worst["edges"], summary["edges"])
        worst["continuityHits"] = max(worst["continuityHits"], hits_continuity)
        worst["comparisons"] = max(worst["comparisons"], evo["comparisons"])
        worst["judgeable"] = max(worst["judgeable"], evo["judgeable"])

    return {
        "note": "遮书：把该书连同它的转引一起移除后重跑第二步与第三步。期望没有任何「区」、"
        "没有任何延续／分化结论。",
        "method": "一本书 = 来源链 title 归一值；同一本书的所有卷、材料、记录与转引一起移除。"
        "移除规则：观察的 chainIds 命中该书的来源链，或其 materialId 属于该书的材料，"
        "或它是「转引」且被引书正是该书。role 为「后书新增观察」的观察不按转引移除"
        "（方法第二节：后人新增的观察单独记录）。",
        "citationRoles": index["citationRoles"],
        "bookCount": len(index["books"]),
        "booksCovered": wanted,
        "runCount": sum(1 for item in runs if "areas" in item),
        "baseline": {"areas": base_area, "evolution": base_evo},
        "worst": worst,
        "booksWithFlips": books_with_flips,
        "booksWithDisappearedPairs": books_with_disappeared,
        "anyArea": worst["areaHits"] > 0,
        "anyContinuity": worst["continuityHits"] > 0,
        "runs": runs,
    }


def merge_mask_parts(parts: list[dict]) -> dict:
    """把分块跑出来的遮书结果并成一份。"""
    if len(parts) == 1:
        return parts[0]
    head = dict(parts[0])
    runs = []
    for part in parts:
        runs.extend(part["runs"])
    worst = {
        "areaHits": max(part["worst"]["areaHits"] for part in parts),
        "areas": max(part["worst"]["areas"] for part in parts),
        "areasSingleBook": max(part["worst"]["areasSingleBook"] for part in parts),
        "edges": max(part["worst"]["edges"] for part in parts),
        "continuityHits": max(part["worst"]["continuityHits"] for part in parts),
        "comparisons": max(part["worst"]["comparisons"] for part in parts),
        "judgeable": max(part["worst"]["judgeable"] for part in parts),
    }
    head["runs"] = runs
    head["worst"] = worst
    head["booksCovered"] = sorted({book for part in parts for book in part["booksCovered"]})
    head["runCount"] = sum(part["runCount"] for part in parts)
    head["booksWithFlips"] = sorted({book for part in parts for book in part["booksWithFlips"]})
    head["booksWithDisappearedPairs"] = sorted(
        {book for part in parts for book in part["booksWithDisappearedPairs"]}
    )
    head["anyArea"] = worst["areaHits"] > 0
    head["anyContinuity"] = worst["continuityHits"] > 0
    return head


# ---------------------------------------------------------------------------
# 检验二：换一种古地名释法
# ---------------------------------------------------------------------------


def variant_alt_point(source: dict, unit_id: str, position_index: int) -> dict:
    """把某个城邑行的第 position_index 个城址点提到最前面（代表点取第一个 uncertain=false）。"""
    new_units = []
    for unit in source["units"]:
        if unit["id"] != unit_id:
            new_units.append(unit)
            continue
        positions = list(unit.get("positions") or [])
        chosen = positions[position_index]
        reordered = [chosen] + [item for index, item in enumerate(positions) if index != position_index]
        new_units.append({**unit, "positions": reordered})
    return {**source, "units": new_units}


def firm_points(unit: dict) -> list[tuple[int, dict]]:
    return [
        (index, position)
        for index, position in enumerate(unit.get("positions") or [])
        if position.get("uncertain") is False
        and position.get("lat") is not None
        and position.get("lon") is not None
    ]


def section_altgeo(source: dict, baseline_areas: dict, baseline_evolution: dict) -> dict:
    base_pairs = pair_map(baseline_areas)
    base_area = areas_summary(baseline_areas)
    base_evo = evolution_summary(baseline_evolution)
    units_by_id = {unit["id"]: unit for unit in source["units"]}

    # ---- (a) 代表点换成该 unit 的其他城址点 ----
    alt_runs = []
    for unit_id in sorted(units_by_id):
        unit = units_by_id[unit_id]
        if unit.get("level") != areas.NODE_LEVEL:
            continue
        firm = firm_points(unit)
        if len(firm) < 2:
            continue
        max_spread = 0.0
        for i in range(len(firm)):
            for j in range(i + 1, len(firm)):
                max_spread = max(
                    max_spread,
                    areas.great_circle_km(
                        firm[i][1]["lat"],
                        firm[i][1]["lon"],
                        firm[j][1]["lat"],
                        firm[j][1]["lon"],
                    ),
                )
        for position_index, position in firm[1:]:
            variant = variant_alt_point(source, unit_id, position_index)
            areas_model, evolution_model = run_pipeline(variant)
            summary = areas_summary(areas_model)
            diff = pair_diff(base_pairs, pair_map(areas_model))
            baseline_point = next(
                node["representativePoint"]
                for period in baseline_areas["periods"]
                for node in period["nodes"]
                if node["unitId"] == unit_id
            ) if any(
                node["unitId"] == unit_id
                for period in baseline_areas["periods"]
                for node in period["nodes"]
            ) else None
            variant_point = next(
                node["representativePoint"]
                for period in areas_model["periods"]
                for node in period["nodes"]
                if node["unitId"] == unit_id
            ) if any(
                node["unitId"] == unit_id
                for period in areas_model["periods"]
                for node in period["nodes"]
            ) else None
            alt_runs.append(
                {
                    "unitId": unit_id,
                    "designation": unit.get("designation"),
                    "firmPointCount": len(firm),
                    "maxSpreadKm": round(max_spread, 3),
                    "alternativePoint": {
                        "label": position.get("label"),
                        "lat": position.get("lat"),
                        "lon": position.get("lon"),
                        "precision": position.get("precision"),
                        "originalIndex": position_index,
                    },
                    "baselinePoint": baseline_point,
                    "variantPoint": variant_point,
                    "shiftKm": round(
                        areas.great_circle_km(
                            (baseline_point or position)["lat"],
                            (baseline_point or position)["lon"],
                            position["lat"],
                            position["lon"],
                        ),
                        3,
                    ),
                    "areas": summary,
                    "evolution": evolution_summary(evolution_model),
                    "areaHits": area_hits(areas_model),
                    "continuityHits": continuity_hits(evolution_model),
                    "pairDiff": diff,
                    "delta": {
                        "points": summary["points"] - base_area["points"],
                        "blanks": summary["blanks"] - base_area["blanks"],
                        "pairs": summary["pairs"] - base_area["pairs"],
                        "edges": summary["edges"] - base_area["edges"],
                    },
                }
            )

    # ---- (b) 4 个城址点全 uncertain 的城邑行改用 candidatePositions 的治所锚点 ----
    all_uncertain = [
        unit
        for unit in source["units"]
        if unit.get("level") == areas.NODE_LEVEL
        and (unit.get("positions") or [])
        and not firm_points(unit)
    ]
    anchor_stats = Counter()
    for unit in source["units"]:
        for candidate in unit.get("candidatePositions") or []:
            anchor_stats[
                (
                    candidate.get("kind"),
                    candidate.get("lat") is not None and candidate.get("lon") is not None,
                )
            ] += 1
    anchor_block = {
        "note": "城址点全部 uncertain 的城邑行改用 candidatePositions 的治所锚点。",
        "targetUnits": [
            {
                "unitId": unit["id"],
                "designation": unit.get("designation"),
                "positions": [
                    {
                        "label": position.get("label"),
                        "lat": position.get("lat"),
                        "lon": position.get("lon"),
                        "uncertain": position.get("uncertain"),
                    }
                    for position in (unit.get("positions") or [])
                ],
                "candidatePositions": unit.get("candidatePositions") or [],
                "candidatePositionCount": len(unit.get("candidatePositions") or []),
                "replaceable": bool(unit.get("candidatePositions")),
            }
            for unit in all_uncertain
        ],
        "candidatePositionStats": [
            {"kind": kind, "hasCoordinates": bool(has), "count": count}
            for (kind, has), count in sorted(
                anchor_stats.items(), key=lambda item: (str(item[0][0]), item[0][1])
            )
        ],
        "replaceable": any(
            bool(unit.get("candidatePositions")) for unit in all_uncertain
        ),
        "result": "无法替换，坐标缺失"
        if not any(bool(unit.get("candidatePositions")) for unit in all_uncertain)
        else "可替换",
        "reason": "这 4 行的 candidatePositions 为空列表；全表 candidatePositions 的 lat/lon 一律为 null，"
        "因此本组无法做替换重跑，只能如实记录。",
    }

    # ---- (c) 把若干城邑并入所属宽泛地名 ----
    broad_by_designation = {
        unit["designation"]: unit["id"]
        for unit in source["units"]
        if unit.get("level") == "宽泛地名"
    }
    city_by_designation = {
        unit["designation"]: unit["id"]
        for unit in source["units"]
        if unit.get("level") == areas.NODE_LEVEL
    }
    merge_runs = []
    for spec in MERGE_SETS:
        pairs = {}
        missing = []
        for city_name, broad_name in spec["merges"].items():
            city_id = city_by_designation.get(city_name)
            broad_id = broad_by_designation.get(broad_name)
            if not city_id or not broad_id or city_id == broad_id:
                missing.append({"city": city_name, "broad": broad_name})
                continue
            pairs[city_id] = broad_id
        variant = merged_source(source, pairs)
        areas_model, evolution_model = run_pipeline(variant)
        summary = areas_summary(areas_model)
        diff = pair_diff(base_pairs, pair_map(areas_model))
        merge_runs.append(
            {
                "id": spec["id"],
                "note": spec["note"],
                "merged": [
                    {"cityUnitId": city_id, "broadUnitId": broad_id}
                    for city_id, broad_id in sorted(pairs.items())
                ],
                "missing": missing,
                "areas": summary,
                "evolution": evolution_summary(evolution_model),
                "areaHits": area_hits(areas_model),
                "continuityHits": continuity_hits(evolution_model),
                "pairDiff": diff,
                "delta": {
                    "points": summary["points"] - base_area["points"],
                    "blanks": summary["blanks"] - base_area["blanks"],
                    "pairs": summary["pairs"] - base_area["pairs"],
                    "unplaced": summary["unplaced"] - base_area["unplaced"],
                    "unknownGaps": unknown_count(evolution_model)
                    - unknown_count(baseline_evolution),
                },
            }
        )

    return {
        "note": "换一种古地名释法：三组（代表点替换／治所锚点替换／并入宽泛地名），"
        "记录判定是否随画法反转。",
        "baseline": {"areas": base_area, "evolution": base_evo},
        "altRepresentativePoint": {
            "note": "代表点换成该 unit 的其他确定城址点；代表点规则是「取第一个 uncertain=false」。",
            "runCount": len(alt_runs),
            "anyArea": any(item["areaHits"] for item in alt_runs),
            "anyContinuity": any(item["continuityHits"] for item in alt_runs),
            "anyFlip": any(item["pairDiff"]["flipped"] for item in alt_runs),
            "anyAppeared": any(item["pairDiff"]["appeared"] for item in alt_runs),
            "runs": alt_runs,
        },
        "candidateAnchor": anchor_block,
        "mergeIntoBroadName": {
            "note": "把城邑并入其所属宽泛地名后重跑；并入的是全部观察（含记录级），"
            "城邑行保留为没有本地证据的地点。",
            "runCount": len(merge_runs),
            "anyArea": any(item["areaHits"] for item in merge_runs),
            "anyContinuity": any(item["continuityHits"] for item in merge_runs),
            "anyFlip": any(item["pairDiff"]["flipped"] for item in merge_runs),
            "runs": merge_runs,
        },
    }


def merged_source(source: dict, city_to_broad: dict) -> dict:
    """把城邑行并入宽泛地名行：观察、记录一起改挂到宽泛地名行。"""
    new_observations = []
    for observation in source["observations"]:
        unit_ids = observation.get("unitIds") or []
        replaced = []
        for unit_id in unit_ids:
            replaced.append(city_to_broad.get(unit_id, unit_id))
        deduped = list(dict.fromkeys(replaced))
        if deduped != unit_ids:
            observation = {**observation, "unitIds": deduped}
        new_observations.append(observation)

    new_units = []
    moved_cells: dict[str, dict[str, dict]] = defaultdict(dict)
    for unit in source["units"]:
        unit_id = unit["id"]
        if unit_id in city_to_broad:
            for period_id, cell in (unit.get("cells") or {}).items():
                target = moved_cells[city_to_broad[unit_id]].setdefault(
                    period_id, {"records": [], "observations": []}
                )
                target["records"].extend(cell.get("records") or [])
                target["observations"].extend(cell.get("observations") or [])
            new_units.append({**unit, "cells": {}, "recordIds": []})
            continue
        if unit_id in moved_cells:
            cells = {}
            for period_id, cell in (unit.get("cells") or {}).items():
                cells[period_id] = cell
            for period_id, extra in moved_cells[unit_id].items():
                base = cells.get(period_id) or {"records": [], "observations": []}
                cells[period_id] = {
                    **base,
                    "records": list(dict.fromkeys(list(base.get("records") or []) + extra["records"])),
                    "observations": list(
                        dict.fromkeys(list(base.get("observations") or []) + extra["observations"])
                    ),
                }
            unit = {
                **unit,
                "cells": cells,
                "recordIds": list(
                    dict.fromkeys(
                        list(unit.get("recordIds") or [])
                        + [item for extra in moved_cells[unit_id].values() for item in extra["records"]]
                    )
                ),
            }
        new_units.append(unit)

    return {**source, "units": new_units, "observations": new_observations}


# ---------------------------------------------------------------------------
# 检验三：模拟资料变少
# ---------------------------------------------------------------------------


def coarsen_source(source: dict) -> tuple[dict, dict]:
    """把城邑级的精确语言记录概括成宽泛地名。

    规则（只用于检验，不是新的口径）：
    1. 城邑 designation 与某个宽泛地名行同名 → 并入该宽泛地名行；
    2. 编辑给定的归属表（COARSEN_TABLE）里指向一个确实存在的宽泛地名行 → 并入该行；
    3. 其余 → 合成一个粗粒度行「××一带」（level=宽泛地名，带 simulated 标记）。

    只有「语言证据」观察（evidenceRole=证据 且 featureType 非空）改挂到宽泛地名行。
    城邑行本身仍然存在：如果它在这一期因此一条观察都不剩、但本期确实有记录，
    就按真实记录级观察的样子补一条「无引文」占位观察（带 simulated 标记），
    表示「这个地点本期仍有记录，只是本地语言记录只剩宽泛地名一级的材料」。
    """
    broad_by_designation = {
        unit["designation"]: unit["id"]
        for unit in source["units"]
        if unit.get("level") == "宽泛地名"
    }
    mapping = {}
    synthesized = []
    rule_counts = Counter()
    new_units = list(source["units"])
    existing_ids = {unit["id"] for unit in source["units"]}

    for unit in source["units"]:
        if unit.get("level") != areas.NODE_LEVEL:
            continue
        designation = unit.get("designation") or ""
        broad_id = broad_by_designation.get(designation)
        rule = "sameName"
        if broad_id:
            rule_counts[rule] += 1
        else:
            target = COARSEN_TABLE.get(designation)
            if target and target in broad_by_designation:
                broad_id = broad_by_designation[target]
                rule = "table"
                rule_counts[rule] += 1
            else:
                broad_id = f"unit:宽泛地名:{designation}一带"
                rule = "synthesized"
                rule_counts[rule] += 1
                if broad_id not in existing_ids:
                    existing_ids.add(broad_id)
                    synthesized.append(
                        {
                            "id": broad_id,
                            "designation": f"{designation}一带",
                            "level": "宽泛地名",
                            "broadPlaceName": True,
                            "isPlace": True,
                            "nonPlaceReason": None,
                            "designationSources": ["模拟概括"],
                            "designationRaw": [f"{designation}一带"],
                            "editorialGloss": [],
                            "nameVariants": [],
                            "periods": [],
                            "cells": {},
                            "recordIds": [],
                            "identityBasis": SIMULATED_NOTE,
                            "identityRisk": [],
                            "advisories": [
                                {"kind": "模拟概括行", "detail": SIMULATED_NOTE}
                            ],
                            "positions": [],
                            "candidatePositions": [],
                            "positionNote": SIMULATED_NOTE,
                            "crossCheck": None,
                            "simulated": True,
                        }
                    )
        mapping[unit["id"]] = {"broadUnitId": broad_id, "rule": rule}

    new_units.extend(synthesized)

    new_observations = []
    moved = 0
    kept = 0
    moved_by_unit_period: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for observation in source["observations"]:
        unit_ids = observation.get("unitIds") or []
        if evolution.is_language_evidence(observation) and any(
            unit_id in mapping for unit_id in unit_ids
        ):
            replaced = [mapping[unit_id]["broadUnitId"] if unit_id in mapping else unit_id for unit_id in unit_ids]
            deduped = list(dict.fromkeys(replaced))
            new_observations.append({**observation, "unitIds": deduped})
            moved += 1
            for unit_id in unit_ids:
                if unit_id in mapping:
                    moved_by_unit_period[(unit_id, observation.get("periodId"))].append(observation)
        else:
            new_observations.append(observation)
            kept += 1

    # 城邑行本期若一条观察都不剩、但本期确有记录，补一条记录级占位观察。
    remaining = Counter()
    for observation in new_observations:
        for unit_id in observation.get("unitIds") or []:
            remaining[(unit_id, observation.get("periodId"))] += 1

    placeholders = []
    for unit in source["units"]:
        if unit.get("level") != areas.NODE_LEVEL:
            continue
        for period_id, cell in (unit.get("cells") or {}).items():
            records = cell.get("records") or []
            if not records or remaining[(unit["id"], period_id)] > 0:
                continue
            moved_away = moved_by_unit_period.get((unit["id"], period_id)) or []
            if not moved_away:
                continue
            template = moved_away[0]
            placeholders.append(
                _record_placeholder(unit, period_id, records[0], template)
            )
    new_observations.extend(placeholders)

    # 宽泛地名行的 cells：把改挂过来的观察登记进去（记录级记录留在城邑行）。
    by_broad: dict[str, dict[str, list[str]]] = defaultdict(lambda: defaultdict(list))
    for observation in new_observations:
        if not evolution.is_language_evidence(observation):
            continue
        for unit_id in observation.get("unitIds") or []:
            if unit_id.startswith("unit:宽泛地名:"):
                by_broad[unit_id][observation.get("periodId")].append(observation["id"])

    final_units = []
    for unit in new_units:
        unit_id = unit["id"]
        if unit_id in by_broad:
            cells = dict(unit.get("cells") or {})
            for period_id, ids in by_broad[unit_id].items():
                base = cells.get(period_id) or {"records": [], "observations": []}
                cells[period_id] = {
                    **base,
                    "observations": list(
                        dict.fromkeys(list(base.get("observations") or []) + ids)
                    ),
                }
            unit = {**unit, "cells": cells}
        final_units.append(unit)

    info = {
        "cityUnitCount": sum(1 for unit in source["units"] if unit.get("level") == areas.NODE_LEVEL),
        "mappedCityUnits": len(mapping),
        "ruleCounts": dict(rule_counts),
        "synthesizedRows": [item["id"] for item in synthesized],
        "synthesizedCount": len(synthesized),
        "observationsMoved": moved,
        "observationsKeptOnCity": kept,
        "recordPlaceholders": len(placeholders),
        "recordPlaceholderObservationIds": [item["id"] for item in placeholders],
        "mapping": {
            unit_id: {"broadUnitId": item["broadUnitId"], "rule": item["rule"]}
            for unit_id, item in sorted(mapping.items())
        },
        "simulated": True,
        "simulatedNote": SIMULATED_NOTE,
    }
    return {**source, "units": final_units, "observations": new_observations}, info


def _record_placeholder(unit: dict, period_id: str, record_id: str, template: dict) -> dict:
    """按真实记录级观察（evidenceRole=无引文）的字段补一条占位观察。"""
    return {
        "id": f"obs:SIMULATED-COARSEN:{unit['id']}:{period_id}",
        "evidenceKind": "记录",
        "evidenceRole": "无引文",
        "origin": template.get("origin"),
        "unitIds": [unit["id"]],
        "periodId": period_id,
        "periodBasis": "模拟抽稀：沿用被概括掉的本地观察的归期",
        "recordId": template.get("recordId") or record_id,
        "recordPeriodId": template.get("recordPeriodId") or period_id,
        "chainIds": template.get("chainIds") or [],
        "passageId": None,
        "placeName": unit.get("designation"),
        "placeNameUpstream": None,
        "speaker": None,
        "speakerKind": "整片地域（引文未另限人群）",
        "speakerKindBasis": "",
        "register": None,
        "registerRule": None,
        "registerBasis": None,
        "registerNullReason": "模拟抽稀：本行只保留地点记录，语体无法判定",
        "underlyingRegister": None,
        "featureType": None,
        "featureTypeRule": None,
        "featureTypeBasis": None,
        "featureTypeNullReason": "模拟抽稀：本地语言记录已概括到宽泛地名，特征无法判定",
        "featureTypeCandidates": [],
        "sense": None,
        "value": None,
        "variants": [],
        "senseNullReason": "模拟抽稀：本地词条已概括到宽泛地名",
        "valueNullReason": "模拟抽稀：本地词形已概括到宽泛地名",
        "ipa": None,
        "ipaNullReason": "模拟抽稀：无本地记音",
        "objectTime": template.get("objectTime"),
        "attestationTime": template.get("attestationTime"),
        "citationTime": template.get("citationTime"),
        "citation": None,
        "positions": [],
        "positionNote": "位置随行（unit）给出。",
        "duplicates": [],
        "uncertainty": [
            SIMULATED_NOTE,
            "模拟抽稀：本地语言记录被概括到宽泛地名，本行只保留地点记录。",
        ],
        "materialId": None,
        "simulated": True,
        "simulatedNote": SIMULATED_NOTE,
    }


def section_thin(source: dict, baseline_areas: dict, baseline_evolution: dict) -> dict:
    base_area = areas_summary(baseline_areas)
    base_evo = evolution_summary(baseline_evolution)
    thinned, info = coarsen_source(source)
    areas_model, evolution_model = run_pipeline(thinned)
    summary = areas_summary(areas_model)
    evo = evolution_summary(evolution_model)
    base_pairs = pair_map(baseline_areas)

    return {
        "note": "模拟资料变少：把城邑级的精确语言记录概括成宽泛地名后重建一次。"
        "理想结果是标点变少、留白变多、未知变多；不得出现任何迁移／消亡／替代／分化结论。",
        "method": "只有语言证据观察（evidenceRole=证据 且 featureType 非空）改挂到宽泛地名行；"
        "城邑行仍保留：本期因此一条观察都不剩、但本期确有记录的城邑行，"
        "按真实记录级观察（evidenceRole=无引文）的样子补一条带 simulated 标记的占位观察，"
        "表示地点本期仍有记录、只是本地语言记录只剩宽泛地名一级。",
        "coarsening": info,
        "baseline": {"areas": base_area, "evolution": base_evo, "unknownGaps": unknown_count(baseline_evolution)},
        "thinned": {
            "areas": summary,
            "evolution": evo,
            "unknownGaps": unknown_count(evolution_model),
        },
        "delta": {
            "points": summary["points"] - base_area["points"],
            "blanks": summary["blanks"] - base_area["blanks"],
            "pairs": summary["pairs"] - base_area["pairs"],
            "edges": summary["edges"] - base_area["edges"],
            "areas": summary["areas"] - base_area["areas"],
            "unplaced": summary["unplaced"] - base_area["unplaced"],
            "places": evo["places"] - base_evo["places"],
            "placesWithLanguageEvidence": evo["placesWithLanguageEvidence"]
            - base_evo["placesWithLanguageEvidence"],
            "unknownGaps": unknown_count(evolution_model) - unknown_count(baseline_evolution),
        },
        "areaHits": area_hits(areas_model),
        "continuityHits": continuity_hits(evolution_model),
        "pairDiff": pair_diff(base_pairs, pair_map(areas_model)),
        "forbiddenVerdicts": {name: evo["verdictCounts"].get(name, 0) for name in CONTINUITY_VERDICTS},
        "verdictVocabularyNote": "第三步的判定词表里没有「迁移」「消亡」这两种判定；"
        "本检验覆盖全部六种会宣布语言变化的判定（持续／可能延续／分化／趋同／融合／可能替代）"
        "以及第二步的「区」「区（单书支撑）」。",
    }


# ---------------------------------------------------------------------------
# 反事实测试
# ---------------------------------------------------------------------------


class FileAccessLog:
    """记录一次运行期间真正打开过的文件，用来证明新模型不读旧图。"""

    def __init__(self):
        self.reads: list[str] = []
        self.writes: list[str] = []

    def __enter__(self):
        import builtins

        self._open = builtins.open
        self._read_text = Path.read_text
        self._write_text = Path.write_text
        log = self

        def guarded_open(file, mode="r", *args, **kwargs):
            path = str(file)
            if any(flag in mode for flag in ("w", "a", "x", "+")):
                log.writes.append(path)
            else:
                log.reads.append(path)
            return log._open(file, mode, *args, **kwargs)

        def guarded_read_text(self_path, *args, **kwargs):
            log.reads.append(str(self_path))
            return log._read_text(self_path, *args, **kwargs)

        def guarded_write_text(self_path, *args, **kwargs):
            log.writes.append(str(self_path))
            return log._write_text(self_path, *args, **kwargs)

        builtins.open = guarded_open
        Path.read_text = guarded_read_text
        Path.write_text = guarded_write_text
        return self

    def __exit__(self, *exc):
        import builtins

        builtins.open = self._open
        Path.read_text = self._read_text
        Path.write_text = self._write_text
        return False


def _sandbox_run(sandbox: Path, variant: str) -> tuple[str, str, list[str], list[str]]:
    """在沙箱里按 variant 摆好旧图，然后跑第二步与第三步的**真实读盘路径**。"""
    data = sandbox / "data"
    data.mkdir(parents=True, exist_ok=True)
    for name in ("feature-evidence.json", "dialect-areas.json"):
        target = data / name
        # 每次都重新拷贝：沙箱目录跨次运行保留，旧输入会让「产物逐字节相同」的比对失真。
        target.write_bytes((DATA / name).read_bytes())

    old_map = data / "historical-comparison.json"
    if variant == "present":
        old_map.write_bytes(OLD_MAP.read_bytes())
    elif variant == "mutated":
        model = json.loads(OLD_MAP.read_text(encoding="utf-8"))
        model["shapes"] = []
        model["zones"] = []
        model["units"] = 0
        for track in model.get("tracks", {}).values():
            track.pop("reference", None)
            track.pop("overlap", None)
        model["mutatedForCheck"] = "旧图轮廓与分区已被整段改掉，只用于检验新模型是否依赖旧图。"
        old_map.write_text(json.dumps(model, ensure_ascii=False), encoding="utf-8", newline="\n")
    elif variant == "absent":
        if old_map.exists():
            old_map.unlink()
    else:  # pragma: no cover - 参数写错
        raise ValueError(variant)

    previous = (areas.SOURCE, areas.TARGET, evolution.SOURCE, evolution.AREAS, evolution.TARGET)
    areas.SOURCE = data / "feature-evidence.json"
    areas.TARGET = data / "dialect-areas.json"
    evolution.SOURCE = data / "feature-evidence.json"
    evolution.AREAS = data / "dialect-areas.json"
    evolution.TARGET = data / "dialect-evolution.json"
    try:
        with FileAccessLog() as log:
            areas_model = areas.build()
            evolution_model = evolution.build()
        areas_text = json.dumps(areas_model, ensure_ascii=False, separators=(",", ":")) + "\n"
        evolution_text = evolution.serialize(evolution_model)
        return areas_text, evolution_text, log.reads, log.writes
    finally:
        areas.SOURCE, areas.TARGET, evolution.SOURCE, evolution.AREAS, evolution.TARGET = previous


def _simulated_observation(template: dict, observation_id: str, unit_ids, sense, value,
                           material_id, chain_ids, period_id) -> dict:
    observation = dict(template)
    observation["id"] = observation_id
    observation["unitIds"] = list(unit_ids)
    observation["sense"] = sense
    observation["value"] = value
    observation["variants"] = []
    observation["ipa"] = None
    observation["materialId"] = material_id
    observation["chainIds"] = list(chain_ids)
    observation["passageId"] = None
    observation["placeName"] = "模拟检验地点"
    observation["placeNameUpstream"] = "模拟检验地点"
    observation["periodId"] = period_id
    observation["recordPeriodId"] = period_id
    observation["evidenceRole"] = "证据"
    observation["featureType"] = "词汇"
    observation["register"] = "口语"
    observation["inferred"] = False
    observation["simulated"] = True
    observation["simulatedNote"] = SIMULATED_NOTE
    observation["uncertainty"] = [SIMULATED_NOTE]
    return observation


def section_counterfactual(source: dict, baseline_areas: dict, baseline_evolution: dict) -> dict:
    # ---- 固定语言特征、改变旧图轮廓 ----
    sandbox = FRAGMENT_DIR / "sandbox"
    sandbox.mkdir(parents=True, exist_ok=True)
    committed_areas = AREAS.read_text(encoding="utf-8")
    committed_evolution = EVOLUTION.read_text(encoding="utf-8")
    old_map_variants = []
    for variant in ("present", "mutated", "absent"):
        areas_text, evolution_text, reads, writes = _sandbox_run(sandbox, variant)
        old_map_variants.append(
            {
                "variant": variant,
                "description": {
                    "present": "旧图 data/historical-comparison.json 原样放在沙箱里",
                    "mutated": "旧图的 shapes／zones 整段改掉、units 置 0、reference 索引删掉",
                    "absent": "旧图文件整个移走",
                }[variant],
                "areasByteIdentical": areas_text == committed_areas,
                "evolutionByteIdentical": evolution_text == committed_evolution,
                "filesRead": sorted({Path(item).name for item in reads}),
                "oldMapRead": any("historical-comparison" in item for item in reads),
                "filesWritten": sorted({Path(item).name for item in writes}),
            }
        )

    # ---- 固定旧图、改变语言特征（模拟数据） ----
    templates = [
        observation
        for observation in source["observations"]
        if observation.get("periodId") == "qing"
        and observation.get("evidenceRole") == "证据"
        and observation.get("register") == "口语"
    ]
    template = templates[0]
    unit_a, unit_b = "unit:城邑:东莞", "unit:城邑:香山"
    units_by_id = {unit["id"]: unit for unit in source["units"]}
    point_a = next(
        position
        for position in units_by_id[unit_a]["positions"]
        if position.get("uncertain") is False
    )
    point_b = next(
        position
        for position in units_by_id[unit_b]["positions"]
        if position.get("uncertain") is False
    )
    distance = areas.great_circle_km(point_a["lat"], point_a["lon"], point_b["lat"], point_b["lon"])

    keys = ["模拟检验项甲", "模拟检验项乙"]
    materials = ["mat:SIMULATED-A", "mat:SIMULATED-B"]
    chains = ["模拟来源甲《模拟检验》|卷1", "模拟来源乙《模拟检验》|卷2"]

    def inject(values_a, values_b):
        observations = list(source["observations"])
        for index, sense in enumerate(keys):
            observations.append(
                _simulated_observation(
                    template,
                    f"obs:SIMULATED:{index}:a",
                    [unit_a],
                    sense,
                    values_a[index],
                    materials[index],
                    [chains[index]],
                    "qing",
                )
            )
            observations.append(
                _simulated_observation(
                    template,
                    f"obs:SIMULATED:{index}:b",
                    [unit_b],
                    sense,
                    values_b[index],
                    materials[index],
                    [chains[index]],
                    "qing",
                )
            )
        return {**source, "observations": observations}

    simulation = {
        "simulated": True,
        "simulatedNote": SIMULATED_NOTE,
        "prohibition": "不得据此声称历史上发生过任何变化；模拟产物从不写盘。",
        "periodId": "qing",
        "unitIds": [unit_a, unit_b],
        "distanceKm": round(distance, 3),
        "keys": keys,
        "materialIds": materials,
        "chainIds": chains,
        "injectedObservationIds": [
            f"obs:SIMULATED:{index}:{side}" for index in range(len(keys)) for side in ("a", "b")
        ],
        "runs": [],
    }

    for label, values_a, values_b, expect in (
        ("sameValue", ["模拟同值甲", "模拟同值乙"], ["模拟同值甲", "模拟同值乙"], "一致"),
        ("differentValue", ["模拟同值甲", "模拟同值乙"], ["模拟异值甲", "模拟异值乙"], "明确不同"),
    ):
        variant = inject(values_a, values_b)
        areas_model, evolution_model = run_pipeline(variant)
        pairs = [
            {
                "periodId": period["periodId"],
                "i": pair["i"],
                "j": pair["j"],
                "n": pair["n"],
                "same": pair["same"],
                "sim": pair["sim"],
                "verdict": pair["verdict"],
                "edge": pair["edge"],
                "distanceKm": pair["distanceKm"],
            }
            for period in areas_model["periods"]
            for pair in period["pairs"]
            if {pair["i"], pair["j"]} == {unit_a, unit_b}
        ]
        clusters = [
            {
                "id": cluster["id"],
                "status": cluster["status"],
                "memberUnitIds": cluster["memberUnitIds"],
                "featureKeys": cluster["featureKeys"],
                "independentMaterialIds": cluster["independentMaterialIds"],
                "independentSourceFamilies": cluster["independentSourceFamilies"],
                "hasGeometry": cluster["geometry"] is not None,
            }
            for period in areas_model["periods"]
            if period["periodId"] == "qing"
            for cluster in period["clusters"]
            if {unit_a, unit_b} <= set(cluster["memberUnitIds"])
        ]
        simulation["runs"].append(
            {
                "label": label,
                "expectedVerdict": expect,
                "pairs": pairs,
                "clusters": clusters,
                "areaHits": area_hits(areas_model),
                "areas": areas_summary(areas_model),
                "evolution": evolution_summary(evolution_model),
                "continuityHits": continuity_hits(evolution_model),
            }
        )

    same_run = simulation["runs"][0]
    diff_run = simulation["runs"][1]
    simulation["checks"] = {
        "sameValueProducesSameEdge": bool(same_run["pairs"]) and same_run["pairs"][0]["edge"] is True,
        "sameValueProducesCandidateArea": any(
            cluster["status"] in AREA_STATUSES for cluster in same_run["clusters"]
        ),
        "differentValueProducesDifferent": bool(diff_run["pairs"])
        and diff_run["pairs"][0]["verdict"] == areas.VERDICT_DIFFERENT,
        "differentValueProducesNoEdge": bool(diff_run["pairs"]) and diff_run["pairs"][0]["edge"] is False,
        "differentValueProducesNoArea": not any(
            cluster["status"] in AREA_STATUSES for cluster in diff_run["clusters"]
        ),
    }

    return {
        "note": "反事实测试：固定语言特征改变旧图轮廓（产物必须逐字节相同）；"
        "固定旧图改变语言特征（只在模拟数据上做）。",
        "oldMapIndependence": {
            "note": "第二步、第三步在旧图原样／被改／被移走三种情况下产物逐字节相同，"
            "且运行期间从未打开旧图文件。",
            "variants": old_map_variants,
            "allByteIdentical": all(
                item["areasByteIdentical"] and item["evolutionByteIdentical"]
                for item in old_map_variants
            ),
            "oldMapNeverRead": all(not item["oldMapRead"] for item in old_map_variants),
        },
        "simulatedFeatureInjection": simulation,
    }


# ---------------------------------------------------------------------------
# 巴蜀与吴地的新旧对照
# ---------------------------------------------------------------------------


def parse_old_audit(path: Path | None) -> dict:
    """解析 ``build_historical_comparison.py --check --audit`` 的输出。"""
    # 新旧结果只在最终报告相遇。默认重跑基线，不依赖上一台电脑的临时目录。
    if path is None:
        command = ["analysis/build_historical_comparison.py", "--check", "--audit"]
        report = subprocess.check_output(
            [sys.executable, *command], cwd=ROOT, encoding="utf-8",
            env={**os.environ, "PYTHONIOENCODING": "utf-8"},
        )
        source = " ".join(command)
    else:
        report = path.read_text(encoding="utf-8-sig")
        source = path.name
    rows = {}
    header = None
    for line in report.splitlines():
        if not line.strip():
            continue
        parts = line.split("\t")
        if header is None and parts[0] == "主题":
            header = parts
            continue
        if len(parts) == 5 and parts[0] not in ("主题",):
            rows[parts[0]] = {
                "name": parts[0],
                "periods": int(parts[1]),
                "quorum": int(parts[2]),
                "commonUnits": int(parts[3]),
                "robustUnits": int(parts[4]),
            }
    if not header or not {"巴蜀", "吴地"}.issubset(rows):
        raise ValueError("对照报告缺少表头或巴蜀、吴地的统计")
    return {
        "performed": True,
        "source": source,
        "header": header,
        "tracks": rows,
        "bashu": rows.get("巴蜀"),
        "wu": rows.get("吴地"),
    }


def section_bashuwu(source: dict, areas_model: dict, evolution_model: dict, old_audit_path: Path | None) -> dict:
    units_by_id = {unit["id"]: unit for unit in source["units"]}

    def theme_of(unit_id: str) -> list[str]:
        unit = units_by_id.get(unit_id) or {}
        return evolution.theme_ids_for(unit.get("designation") or "")

    areas_by_theme = defaultdict(lambda: {"nodes": 0, "points": 0, "blanks": 0})
    for period in areas_model["periods"]:
        node_theme = {node["unitId"]: theme_of(node["unitId"]) for node in period["nodes"]}
        for node in period["nodes"]:
            for theme_id in node_theme[node["unitId"]]:
                areas_by_theme[theme_id]["nodes"] += 1
        for cluster in period["clusters"]:
            for unit_id in cluster["memberUnitIds"]:
                for theme_id in node_theme.get(unit_id, []):
                    if cluster["status"] == areas.STATUS_POINT:
                        areas_by_theme[theme_id]["points"] += 1
                    elif cluster["status"] == areas.STATUS_BLANK:
                        areas_by_theme[theme_id]["blanks"] += 1

    new_model = {}
    for theme in evolution_model["themes"]:
        theme_id = theme["themeId"]
        shortfall = next(
            item
            for item in evolution_model["stats"]["shortfall"]["byTheme"]
            if item["themeId"] == theme_id
        )
        new_model[theme_id] = {
            "name": theme["name"],
            "placeNodes": shortfall["placeNodes"],
            "placeNodesWithLanguageEvidence": shortfall["placeNodesWithLanguageEvidence"],
            "placeNodesWithComparableKeys": shortfall["placeNodesWithComparableKeys"],
            "commentaryRegionRows": shortfall["regionRows"],
            "unplacedRows": shortfall["unplacedRows"],
            "crossPeriodSharedKeyPairs": shortfall["crossPeriodSharedKeyPairs"],
            "areas": dict(areas_by_theme.get(theme_id, {})),
        }

    old_model_file = {}
    if OLD_MAP.exists():
        old = json.loads(OLD_MAP.read_text(encoding="utf-8"))
        for key, track in old["tracks"].items():
            if key not in ("bashu", "wu"):
                continue
            reference = track.get("reference")
            units = old["shapes"][reference]["units"] if reference is not None else 0
            old_model_file[key] = {
                "name": track["name"],
                "periods": len(track["windows"]),
                "quorum": track["quorum"],
                "commonUnits": units,
                "robustUnits": track["robustUnits"],
                "totalUnits": old["units"],
            }

    audit = parse_old_audit(old_audit_path)

    return {
        "note": "巴蜀与吴地前后对照。旧算法按 2702 个政区单元对共识范围投票；"
        "新模型只用品级带城址点的直接观察。两者口径不同，旧算法的轮廓不得当作新模型的验证。",
        "newModel": new_model,
        "oldModelFromFile": {
            "note": "直接读 data/historical-comparison.json（未重跑），只作交叉核对。",
            "tracks": old_model_file,
        },
        "oldModelFromAudit": audit,
        "caliberDifference": {
            "oldAlgorithm": "按 2702 个政区单元投票：每期取「地理类」材料（area／reading）覆盖的单元并集，"
            "跨期取共识范围（共同范围），门槛 quorum = max(2, ceil(参与期数/2))；"
            "robustUnits 是逐期移除后仍满足门槛的单元数。"
            "轮廓是政区单元的并集，不是方言边界。",
            "newModel": "只用品级带城址点的直接观察：同期比较要求两城邑有 >= 2 个共同特征键，"
            "跨期比较要求同一地点同一特征键两侧都有直接观察；缺载期一律未知，不推断。",
            "notAValidation": "旧算法的轮廓不是新模型的验证，不得用来给新模型的地点赋值，"
            "也不能当作新模型的检验标准；对照表只说明两套口径各自数出了什么。",
        },
    }


# ---------------------------------------------------------------------------
# 组装
# ---------------------------------------------------------------------------


def write_fragment(name: str, payload: dict) -> Path:
    FRAGMENT_DIR.mkdir(parents=True, exist_ok=True)
    path = FRAGMENT_DIR / f"{name}.json"
    path.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8", newline="\n")
    return path


def read_fragment(name: str) -> dict | None:
    path = FRAGMENT_DIR / f"{name}.json"
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def read_mask_fragments() -> dict | None:
    """遮书可能是一次跑完（mask.json），也可能按块跑（mask-part-N.json）。"""
    parts = sorted(FRAGMENT_DIR.glob("mask-part-*.json")) if FRAGMENT_DIR.exists() else []
    if parts:
        payloads = [json.loads(path.read_text(encoding="utf-8")) for path in parts]
        merged = merge_mask_parts(payloads)
        if len(merged["booksCovered"]) != merged["bookCount"]:
            return None
        return merged
    return read_fragment("mask")


def assemble(sections: dict, inputs_before: dict, inputs_after: dict) -> dict:
    mask = sections.get("mask") or {}
    thin = sections.get("thin") or {}
    counterfactual = sections.get("counterfactual") or {}
    altgeo = sections.get("altgeo") or {}

    summary = {
        "maskNeverProducesArea": bool(mask) and not mask.get("anyArea", True),
        "maskNeverProducesContinuity": bool(mask) and not mask.get("anyContinuity", True),
        "maskBooksRun": mask.get("runCount"),
        "maskBooksWithFlips": mask.get("booksWithFlips", []),
        "thinningNeverProducesChange": bool(thin) and thin.get("continuityHits", 1) == 0
        and thin.get("areaHits", 1) == 0,
        "thinningDelta": thin.get("delta"),
        "altPointAnyFlip": bool(altgeo)
        and bool(altgeo.get("altRepresentativePoint", {}).get("anyFlip", True)),
        "mergeAnyFlip": bool(altgeo)
        and bool(altgeo.get("mergeIntoBroadName", {}).get("anyFlip", True)),
        "candidateAnchorReplaceable": bool(altgeo)
        and bool(altgeo.get("candidateAnchor", {}).get("replaceable", True)),
        "oldMapIndependent": bool(counterfactual)
        and bool(counterfactual.get("oldMapIndependence", {}).get("allByteIdentical", False))
        and bool(counterfactual.get("oldMapIndependence", {}).get("oldMapNeverRead", True)),
        "simulationChecks": counterfactual.get("simulatedFeatureInjection", {}).get("checks"),
        "oldAuditPerformed": bool(
            (sections.get("bashuwu") or {}).get("oldModelFromAudit", {}).get("performed")
        ),
    }

    return {
        "version": 1,
        "generatedBy": "analysis/check_dialect_areas.py",
        "purpose": "第四步：遮去一部书、换一种古地名释法、模拟资料变少、反事实测试，"
        "以及巴蜀与吴地的新旧对照。所有变体都在内存或仓库外临时目录里构造，不改任何输入。",
        "inputs": [
            "data/feature-evidence.json",
            "data/dialect-areas.json",
            "data/dialect-evolution.json",
        ],
        "inputSha256": {"before": inputs_before, "after": inputs_after, "unchanged": inputs_before == inputs_after},
        "simulatedDataPolicy": SIMULATED_NOTE,
        "summary": summary,
        "sections": sections,
    }


def main() -> None:
    global FRAGMENT_DIR
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--section",
        choices=["all", *SECTIONS],
        default="all",
        help="只跑其中一节（每节结果写到仓库外的临时目录，全部跑完再合成产物）",
    )
    parser.add_argument("--assemble", action="store_true", help="只把已跑好的分节结果合成产物")
    parser.add_argument("--old-audit", type=Path, help="已有的旧算法审计报告，默认从仓库重算")
    parser.add_argument("--fragment-dir", default=str(FRAGMENT_DIR), help="分节结果目录（仓库外）")
    parser.add_argument(
        "--mask-chunk",
        default=None,
        help="遮书分块跑，格式 i/n（例如 1/4）；每块写 mask-part-i.json",
    )
    args = parser.parse_args()

    FRAGMENT_DIR = Path(args.fragment_dir)

    inputs_before = {
        path.name: sha256_of(path) for path in (EVIDENCE, AREAS, EVOLUTION)
    }

    sections: dict[str, dict] = {}
    for name in SECTIONS:
        existing = read_mask_fragments() if name == "mask" else read_fragment(name)
        if existing is not None:
            sections[name] = existing

    if not args.assemble:
        source = load_inputs()
        baseline_areas, baseline_evolution = run_pipeline(source)
        wanted = SECTIONS if args.section == "all" else [args.section]
        for name in wanted:
            say(f"[{name}] 开始")
            if name == "baseline":
                payload = section_baseline(source, baseline_areas, baseline_evolution)
            elif name == "mask":
                index = build_book_index(source)
                books = None
                if args.mask_chunk:
                    part, total = (int(item) for item in args.mask_chunk.split("/"))
                    everything = sorted(index["books"])
                    size = -(-len(everything) // total)
                    books = everything[(part - 1) * size : part * size]
                    if not books:
                        say(f"[mask] 第 {part}/{total} 块没有书可跑")
                        continue
                payload = section_mask(
                    source, baseline_areas, baseline_evolution, index, books
                )
            elif name == "altgeo":
                payload = section_altgeo(source, baseline_areas, baseline_evolution)
            elif name == "thin":
                payload = section_thin(source, baseline_areas, baseline_evolution)
            elif name == "counterfactual":
                payload = section_counterfactual(source, baseline_areas, baseline_evolution)
            else:
                payload = section_bashuwu(
                    source, baseline_areas, baseline_evolution, args.old_audit
                )
            write_fragment(
                f"mask-part-{args.mask_chunk.split('/')[0]}" if name == "mask" and args.mask_chunk else name,
                payload,
            )
            sections[name] = payload
            say(f"[{name}] 完成")

    inputs_after = {path.name: sha256_of(path) for path in (EVIDENCE, AREAS, EVOLUTION)}
    if inputs_before != inputs_after:
        raise SystemExit("输入数据在检验过程中被改动了，必须停下来查原因。")

    merged_mask = read_mask_fragments() if args.assemble or args.mask_chunk else None
    if merged_mask is not None:
        sections["mask"] = merged_mask
    elif "mask" in sections and args.mask_chunk:
        sections.pop("mask")

    missing = [name for name in SECTIONS if name not in sections]
    if missing:
        say(f"还有分节没跑：{missing}；先跑完再合成产物。")
        return

    model = assemble(sections, inputs_before, inputs_after)
    TARGET.write_text(
        json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
        newline="\n",
    )
    say(f"已写出 {TARGET.relative_to(ROOT)}")
    summary = model["summary"]
    say(f"  遮书：{summary['maskBooksRun']} 本，出现「区」={not summary['maskNeverProducesArea']}，"
        f"出现延续／分化={not summary['maskNeverProducesContinuity']}，"
        f"判定翻转的书={summary['maskBooksWithFlips']}")
    say(f"  抽稀：{summary['thinningDelta']}")
    say(f"  旧图独立={summary['oldMapIndependent']}；模拟检验={summary['simulationChecks']}")
    say(f"  旧算法审计已做={summary['oldAuditPerformed']}")


if __name__ == "__main__":
    main()
