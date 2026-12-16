"""生成「中国历史方言地图」第三步：跨期联合估计与演化识别。

运行方式（仓库根目录）::

    PYTHONIOENCODING=utf-8 python analysis/build_dialect_evolution.py           # 重新生成 data/dialect-evolution.json
    PYTHONIOENCODING=utf-8 python analysis/build_dialect_evolution.py --check   # 只核对已提交产物，不写文件

输入：``data/feature-evidence.json``（第一步的证据表，**只读**）；
``data/dialect-areas.json``（第二步产物，**只读**，仅用于核对节点集合，不取其任何结论）。
产物：``data/dialect-evolution.json``。**只新增文件，不修改任何既有文件。**

本脚本严格按下面几步走，阈值事先固定，不为了出结论而调：

1. **地点**　只有 ``level == "城邑"`` 且 ``positions`` 里存在 ``uncertain == false`` 的城址点的行
   才作地点节点（与第二步同口径）。宽泛地名／政区代理／接触带／迁徙群体，以及城址点全部
   ``uncertain`` 的城邑行，一律进 ``unplaced``，写明「位置不明，不参与比较」。
2. **特征键**　``key = (featureType, sense, register)``，与第二步逐字相同（直接复用第二步的
   ``feature_key`` / ``classify`` / ``same_value`` / ``value_classes``，不另立一套口径）。
   读书音与口语是不同的键；语体为 转引／评音／行政背景／未判定 的不进比较；
   ``sense`` 或 ``value`` 为空的记入 ``uncomparable``，不构成可比较的键。
3. **跨期配对（硬规则）**　只在「同一地点、同一特征键、两侧都有直接观察」时才配对。
   只有一侧有观察、或者两期都有材料但没有共同键，**一律不配对**。
   「同地两期都有某类材料」是文献覆盖，不是语言延续（方法第七节），
   所以证据覆盖（``attestedPeriods`` / ``gaps``）与语言延续（``comparisons`` / ``verdict``）
   分开输出。
4. **推断值不参与比较**　任何 ``inferred: true`` 的观察在进入配对前一律剔除，
   并单独计数；本阶段不产出任何推断值（缺载期一律「未知」，不填推测延续）。
   也不使用任何上一期推测出的边界给下一期作证——本脚本不读第二步的区／边界／多边形。
5. **时间间隔实际影响判断**　用证据表的 ``objectTime``（记述对象时间）、``attestationTime``
   （成书时间）、``citationTime``（转引时间）与 ``periods`` 的年份区间算出实际间隔；
   判定用的 ``yearGap`` 取**最大可能间隔**（保守：宁可降级也不夸大延续）。
   间隔超过事先固定的 ``maxContinuityGapYears`` 时，即使两侧同值也只报「可能延续」，不报「持续」。
6. **独立证据**　按 ``materialId`` 去重；再把共用来源链或同一被引书的材料并成一个来源族，
   同一来源链的转载算一条。两侧观察若共用同一来源族（转载），该键不计入独立键，不下判断。
7. **现代调查**　近现代只作晚期参照：近现代观察**永远不能**作比较的前期一侧，
   也不能给任何早期地区赋值；本表近现代记录为 0，不得补造。
8. **作者评音**　按方法第三节「展示这条评论所指的大致地域」处理：只做地域追踪
   （``regions``），不据此判断语言延续或变化。评音的地域范围（吴楚／吴／两浙路／蜀／梁益 等）
   各自是原文范围，**不可互换、不可合并**，输出里逐条保留 ``originalScope``。
9. **判定**　``持续`` / ``可能延续`` / ``分化`` / ``趋同`` / ``融合`` / ``可能替代`` / ``暂时无法判断``。
   「趋同」「融合」「可能替代」需要跨地点跨期对照或人口重组证据，硬规则 1 只允许同地点同键配对，
   本表也没有人口重组证据，因此这三类在本阶段**按构造不产出**（写进 ``params``，不靠调阈值）。
10. **不循环**　输出里没有任何以本期结论给下期作证的字段；``verdict`` 只由本期直接观察推出。
"""

from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SOURCE = DATA / "feature-evidence.json"
AREAS = DATA / "dialect-areas.json"
TARGET = DATA / "dialect-evolution.json"

# 复用第二步的固定口径（键、值归一、观察分类、独立来源族），保证两阶段口径一致。
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_dialect_areas import (  # noqa: E402
    COMMENTARY_FEATURE_TYPES,
    COMMENTARY_REGISTER,
    EXCLUDED_REGISTERS,
    MATRIX_FEATURE_TYPES,
    MATRIX_REGISTERS,
    NODE_LEVEL,
    RE_REGION_LIKE_DESIGNATION,
    UNPLACED_REASONS,
    classify,
    feature_key,
    key_dict,
    key_text,
    same_value,
    source_families,
    source_tokens,
    value_classes,
)

# ---------------------------------------------------------------------------
# 固定口径。全部写进 params，随产物存盘，便于复核。阈值事先固定，不事后调。
# ---------------------------------------------------------------------------

VERDICT_CONTINUITY = "持续"
VERDICT_POSSIBLE_CONTINUITY = "可能延续"
VERDICT_DIVERGENCE = "分化"
VERDICT_CONVERGENCE = "趋同"
VERDICT_MERGE = "融合"
VERDICT_POSSIBLE_REPLACEMENT = "可能替代"
VERDICT_UNDETERMINED = "暂时无法判断"

ALL_VERDICTS = [
    VERDICT_CONTINUITY,
    VERDICT_POSSIBLE_CONTINUITY,
    VERDICT_DIVERGENCE,
    VERDICT_CONVERGENCE,
    VERDICT_MERGE,
    VERDICT_POSSIBLE_REPLACEMENT,
    VERDICT_UNDETERMINED,
]

# 本阶段按构造不可能产出的判定（写明原因，不靠调阈值）。
UNREACHABLE_VERDICTS = {
    VERDICT_CONVERGENCE: "趋同要比较两个地点在两期之间的相似度变化，需要跨地点跨期对照；"
    "硬规则只允许「同一地点、同一特征键、两侧都有直接观察」的配对，本阶段不做跨地点跨期对照。",
    VERDICT_MERGE: "融合要同时有两地共存与趋同的直接证据，本阶段不做跨地点跨期对照，"
    "证据表也没有共存人群的语言证据。",
    VERDICT_POSSIBLE_REPLACEMENT: "可能替代要有人口重组／迁徙证据加上语言证据；"
    "证据表不带人口重组证据，方法第四节要求「一种解释依赖单部书、单个古地名释法或某套政区」时"
    "暂不宣布替代。",
}

# 共同特征键下限：与第二步的 MIN_SHARED_KEYS 同值，避免单键下结论。
MIN_SHARED_KEYS = 2

# 时间间隔阈值（年）。事先固定：超过这个间隔，即使两侧同值也只报「可能延续」。
# 取 200 年的理由：一个王朝量级的跨度之外，把两次同值观察当成同一语言状态没有依据；
# 方法第三节只说「前后证据相合、时间相近」时才可推测延续，「跨度过长」要保留未知。
MAX_CONTINUITY_GAP_YEARS = 200

# 缺载期状态。缺载不等于延续，一律未知。
GAP_STATUS = "未知"

# 近现代：只作晚期参照，永远不能作比较的前期一侧。
MODERN_PERIOD_ID = "modern"

# 评音地域不可互换的分组。成员是证据表里出现的地域名（按 designation / 原文范围匹配）。
NON_INTERCHANGEABLE_SCOPES = [
    {
        "groupId": "wu-scope",
        "note": "「吴楚」「吴」「两浙路」「吴地」等是各自原文的地域范围，范围不同，"
        "不可互换、不可合并、不可互相代替；追踪时必须逐条保留原文范围。",
        "members": [
            "吴楚",
            "吴",
            "吴地",
            "两浙路",
            "吴郡",
            "吴扬之间",
            "吴人",
            "江南东道·吴音",
            "扬州·吴会",
            "江南",
        ],
    },
    {
        "groupId": "shu-scope",
        "note": "「蜀」「蜀地」「梁益」「益州」「汉上」等是各自原文的地域范围，范围不同，"
        "不可互换、不可合并、不可互相代替；追踪时必须逐条保留原文范围。",
        "members": [
            "蜀",
            "蜀地",
            "梁益",
            "益州",
            "益梁",
            "汉上",
            "巴蜀",
        ],
    },
]

# 跨期观察主题（方法第五节：读者可以持续选择「巴蜀」或「吴地」）。
# 成员按 unit.designation 关键词匹配得到，只是编者设定的观察主题：
# 不合并任何行、不互换任何评音地域范围、**不参与任何判定**。
THEMES = [
    {
        "themeId": "bashu",
        "name": "巴蜀",
        "keywords": ["巴蜀", "蜀", "梁益", "益州", "益梁", "成都", "南郑", "江州", "青神", "射洪", "汉中"],
    },
    {
        "themeId": "wu",
        "name": "吴地",
        "keywords": [
            "吴",
            "两浙",
            "兩浙",
            "京口",
            "山阴",
            "江宁",
            "平江",
            "临安",
            "杭州",
            "南京",
            "金陵",
            "太湖",
            "钱塘",
            "会稽",
        ],
    },
]

THEME_MEMBERSHIP_NOTE = (
    "主题成员只是方法第五节的跨期观察主题（编者设定），按 unit.designation 关键词匹配得到；"
    "不合并任何行、不互换任何评音地域范围、不参与任何判定，也不代表方言归属。"
)

REGION_VERDICT = "只作地域追踪，不判语言延续或变化"

UNPLACED_NOTE = "位置不明，不参与比较。"


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


def norm(text) -> str:
    return str(text).strip() if text is not None else ""


# ---------------------------------------------------------------------------
# 推断值
# ---------------------------------------------------------------------------


def is_inferred(observation: dict) -> bool:
    """该观察是否是推断值。推断值一律不参与任何比较。"""
    return bool(observation.get("inferred"))


def split_inferred(observations: list[dict]) -> tuple[list[dict], list[dict]]:
    direct, inferred = [], []
    for observation in observations:
        (inferred if is_inferred(observation) else direct).append(observation)
    return direct, inferred


# ---------------------------------------------------------------------------
# 时间
# ---------------------------------------------------------------------------


def time_range(block) -> dict | None:
    """把 {yearStart, yearEnd} 归一成闭区间；两端都空则返回 None。"""
    if not isinstance(block, dict):
        return None
    start, end = block.get("yearStart"), block.get("yearEnd")
    if start is None and end is None:
        return None
    if start is None:
        start = end
    if end is None:
        end = start
    return {"yearStart": start, "yearEnd": end}


def envelope(ranges: list[dict | None]) -> dict | None:
    """若干区间的外包区间。"""
    usable = [item for item in ranges if item]
    if not usable:
        return None
    return {
        "yearStart": min(item["yearStart"] for item in usable),
        "yearEnd": max(item["yearEnd"] for item in usable),
    }


def observation_times(observation: dict) -> dict:
    return {
        "objectTime": time_range(observation.get("objectTime")),
        "attestationTime": time_range(observation.get("attestationTime")),
        "citationTime": time_range(observation.get("citationTime")),
    }


def side_times(observations: list[dict]) -> dict:
    """一侧（同一地点同一键的一组观察）的三类时间外包区间。"""
    return {
        "objectTime": envelope([time_range(item.get("objectTime")) for item in observations]),
        "attestationTime": envelope(
            [time_range(item.get("attestationTime")) for item in observations]
        ),
        "citationTime": envelope([time_range(item.get("citationTime")) for item in observations]),
    }


def _gap(from_range: dict | None, to_range: dict | None) -> dict | None:
    if not from_range or not to_range:
        return None
    return {
        "min": to_range["yearStart"] - from_range["yearEnd"],
        "max": to_range["yearEnd"] - from_range["yearStart"],
    }


def compute_gap(from_times: dict, to_times: dict, from_period: dict, to_period: dict) -> dict:
    """两侧观察的实际年份间隔。

    ``objectTime`` 是记述对象时间（语言状态所属年代），``attestationTime`` 是成书时间，
    ``citationTime`` 是转引时间。判定用 ``yearGap`` = objectTime 的**最大可能间隔**
    （保守：宁可降级也不夸大延续）；同时给出最小可能间隔与另外两类时间的间隔。
    """
    object_gap = _gap(from_times["objectTime"], to_times["objectTime"])
    attestation_gap = _gap(from_times["attestationTime"], to_times["attestationTime"])
    citation_gap = _gap(from_times["citationTime"], to_times["citationTime"])
    period_gap = _gap(
        {"yearStart": from_period["yearStart"], "yearEnd": from_period["yearEnd"]},
        {"yearStart": to_period["yearStart"], "yearEnd": to_period["yearEnd"]},
    )
    year_gap = object_gap["max"] if object_gap else None
    year_gap_min = object_gap["min"] if object_gap else None
    within = year_gap is not None and year_gap <= MAX_CONTINUITY_GAP_YEARS
    return {
        "basis": "objectTime",
        "basisNote": "objectTime = 记述对象时间（语言状态所属年代）；attestationTime = 成书时间；"
        "citationTime = 转引时间。判定只认 objectTime，另两类只作参照。",
        "objectTime": object_gap,
        "attestationTime": attestation_gap,
        "citationTime": citation_gap,
        "period": period_gap,
        "yearGap": year_gap,
        "yearGapMin": year_gap_min,
        "maxContinuityGapYears": MAX_CONTINUITY_GAP_YEARS,
        "withinThreshold": within,
    }


def gap_effect_text(n: int, same: int, gap: dict) -> str:
    """间隔如何影响判断。"""
    year_gap = gap.get("yearGap")
    year_gap_min = gap.get("yearGapMin")
    if year_gap is None:
        return "两侧缺 objectTime，算不出实际间隔，按「时间不可定」处理，不下判断。"
    if gap["withinThreshold"]:
        return (
            f"两侧 objectTime 的最大可能间隔 {year_gap} 年（最小 {year_gap_min} 年），"
            f"不超过固定阈值 {MAX_CONTINUITY_GAP_YEARS} 年，间隔本身不降级。"
        )
    return (
        f"两侧 objectTime 的最大可能间隔 {year_gap} 年（最小 {year_gap_min} 年），"
        f"超过固定阈值 {MAX_CONTINUITY_GAP_YEARS} 年；"
        "即使两侧同值也只报「可能延续」，不报「持续」；两侧异值时只把可能的变化时间"
        "限定在两次观察之间，不宣布分化。"
    )


# ---------------------------------------------------------------------------
# 判定
# ---------------------------------------------------------------------------


def cross_period_verdict(n: int, same: int, gap: dict) -> tuple[str, str | None, str]:
    """同地点、同键、两侧都有直接观察时的判定。返回 (verdict, reasonKind, reason)。"""
    if n == 0:
        return (
            VERDICT_UNDETERMINED,
            "noIndependentSharedKey",
            "两期之间没有可计入的共同特征键（两侧都有直接观察、且两侧不同源），"
            "按硬规则不构成跨期配对，不下任何延续／分化／趋同／融合／替代结论。",
        )
    if n < MIN_SHARED_KEYS:
        return (
            VERDICT_UNDETERMINED,
            "insufficientSharedKeys",
            f"可计入的共同特征键只有 {n} 个，少于固定下限 {MIN_SHARED_KEYS}，不下判断。",
        )
    within = gap["withinThreshold"]
    if same == n:
        if within:
            return (
                VERDICT_CONTINUITY,
                None,
                f"{n} 个共同特征键全部同值，且间隔不超过阈值，可报「持续」。",
            )
        return (
            VERDICT_POSSIBLE_CONTINUITY,
            "gapOverThreshold",
            f"{n} 个共同特征键全部同值，但间隔超过固定阈值 {MAX_CONTINUITY_GAP_YEARS} 年，"
            "只报「可能延续」，不报「持续」。",
        )
    if same == 0:
        if within:
            return (
                VERDICT_DIVERGENCE,
                None,
                f"{n} 个共同特征键全部异值，且间隔不超过阈值；"
                "按方法第四节只表示该地这组键在两期之间出现可核实的差异，"
                "记为「分化」，不等于方言分化。",
            )
        return (
            VERDICT_UNDETERMINED,
            "gapOverThresholdForChange",
            f"{n} 个共同特征键全部异值，但间隔超过固定阈值 {MAX_CONTINUITY_GAP_YEARS} 年；"
            "只把可能的变化时间限定在两次可靠观察之间，不宣布分化。",
        )
    return (
        VERDICT_UNDETERMINED,
        "mixedValues",
        f"{n} 个共同特征键里 {same} 个同值、{n - same} 个异值；"
        "按方法第四节只标局部创新，不宣布延续或分化。",
    )


# ---------------------------------------------------------------------------
# 地点
# ---------------------------------------------------------------------------


def is_language_evidence(observation: dict) -> bool:
    """语言证据：evidenceRole 为「证据」且 featureType 非空。"""
    return observation.get("evidenceRole") == "证据" and bool(observation.get("featureType"))


def is_commentary(observation: dict) -> bool:
    """作者评音／风俗记述，以及语体为「评音」的观察（与第二步 commentaries 同口径）。"""
    if not is_language_evidence(observation):
        return False
    return (
        observation.get("featureType") in COMMENTARY_FEATURE_TYPES
        or observation.get("register") == COMMENTARY_REGISTER
    )


def firm_positions(unit: dict) -> list[dict]:
    return [
        position
        for position in (unit.get("positions") or [])
        if position.get("uncertain") is False
        and position.get("lat") is not None
        and position.get("lon") is not None
    ]


def select_places(units: list[dict]) -> tuple[dict[str, dict], list[dict]]:
    """选地点节点：城邑 + 有 uncertain=false 的城址点。返回 (places, rejected)。"""
    places: dict[str, dict] = {}
    rejected: list[dict] = []
    for unit in units:
        positions = unit.get("positions") or []
        if unit.get("level") != NODE_LEVEL:
            rejected.append(
                {
                    "unit": unit,
                    "reason": UNPLACED_REASONS.get(
                        unit.get("level"), "该行不是可定位的城邑，本阶段不上图、不参与比较。"
                    ),
                }
            )
            continue
        if not positions:
            rejected.append(
                {
                    "unit": unit,
                    "reason": "该城邑行没有可标点的城址点（positions 为空），无法确定代表点，不参与比较。",
                }
            )
            continue
        firm = firm_positions(unit)
        if not firm:
            rejected.append(
                {
                    "unit": unit,
                    "reason": "该城邑行的城址点全部 uncertain=true（示意坐标），无法确定代表点，不参与比较。",
                }
            )
            continue
        chosen_index = None
        for index, position in enumerate(positions):
            if position.get("uncertain") is False:
                chosen_index = index
                break
        chosen = positions[chosen_index]
        others = []
        for index, position in enumerate(positions):
            if index == chosen_index:
                continue
            others.append(
                {
                    "label": position.get("label"),
                    "lat": position.get("lat"),
                    "lon": position.get("lon"),
                    "precision": position.get("precision"),
                    "uncertain": position.get("uncertain"),
                    "reason": "uncertain=true，未选"
                    if position.get("uncertain")
                    else "uncertain=false 的备选点，按顺序取第一个，此点未选",
                }
            )
        places[unit["id"]] = {
            "unit": unit,
            "representativePoint": {
                "label": chosen.get("label"),
                "lat": chosen.get("lat"),
                "lon": chosen.get("lon"),
                "precision": chosen.get("precision"),
                "basis": chosen.get("basis"),
                "uncertain": chosen.get("uncertain"),
            },
            "pointSelection": {
                "chosenIndex": chosen_index,
                "reason": "按规则取 uncertain=false 的第一个城址点作代表点",
                "otherPositions": others,
            },
        }
    return places, rejected


def theme_ids_for(designation: str) -> list[str]:
    """编者主题成员（按 designation 关键词匹配）。不参与任何判定。"""
    text = norm(designation)
    hits = []
    for theme in THEMES:
        if any(keyword in text for keyword in theme["keywords"]):
            hits.append(theme["themeId"])
    return hits


def period_entry(
    period: dict,
    observations: list[dict],
    conflicted_keys: set,
    records_in_period: list[str],
) -> dict:
    """一个地点在一期的证据覆盖。"""
    direct, inferred = split_inferred(observations)
    evidence = [item for item in direct if is_language_evidence(item)]
    inferred_evidence = [item for item in inferred if is_language_evidence(item)]
    buckets = {"matrix": [], "commentary": [], "uncomparable": [], "excluded": []}
    for observation in evidence:
        bucket, _kind, _reason = classify(observation)
        buckets[bucket].append(observation)
    keys = sorted({feature_key(item) for item in buckets["matrix"]})
    conflicted = [key for key in keys if key in conflicted_keys]
    comparable = [key for key in keys if key not in conflicted_keys]
    evidence_record_ids = {item.get("recordId") for item in evidence if item.get("recordId")}
    return {
        "periodId": period["id"],
        "periodName": period["name"],
        "yearStart": period["yearStart"],
        "yearEnd": period["yearEnd"],
        "observations": len(evidence),
        "matrixObservations": len(buckets["matrix"]),
        "commentaryObservations": len(buckets["commentary"]),
        "uncomparableObservations": len(buckets["uncomparable"]),
        "excludedObservations": len(buckets["excluded"]),
        "nonEvidenceObservations": len(direct) - len(evidence),
        "inferredObservations": len(inferred_evidence),
        "independentMaterials": len({item.get("materialId") for item in evidence if item.get("materialId")}),
        "matrixIndependentMaterials": len(
            {item.get("materialId") for item in buckets["matrix"] if item.get("materialId")}
        ),
        "independentSourceFamilies": len(source_families(evidence)),
        "featureKeys": [key_dict(key) for key in keys],
        "comparableKeys": len(comparable),
        "conflictedKeys": [key_dict(key) for key in conflicted],
        "recordsWithoutLanguageEvidence": sorted(
            record_id for record_id in records_in_period if record_id not in evidence_record_ids
        ),
        "periodConflicts": sorted(
            {
                item.get("id")
                for item in evidence
                if item.get("recordPeriodId") and item.get("recordPeriodId") != item.get("periodId")
            }
        ),
    }


def attestation_entry(observations: list[dict], which: str, period_by_id: dict[str, dict]) -> dict | None:
    """最早／最晚可核实的语言证据年份区间。which ∈ earliest / latest。"""
    evidence = [item for item in observations if is_language_evidence(item) and not is_inferred(item)]
    if not evidence:
        return None
    usable = [item for item in evidence if time_range(item.get("objectTime"))]
    if not usable:
        return None
    times = [(observation_times(item), item) for item in usable]
    if which == "earliest":
        times.sort(
            key=lambda pair: (
                pair[0]["objectTime"]["yearStart"],
                pair[0]["objectTime"]["yearEnd"],
                pair[1].get("id") or "",
            )
        )
    else:
        times.sort(
            key=lambda pair: (
                -pair[0]["objectTime"]["yearEnd"],
                -pair[0]["objectTime"]["yearStart"],
                pair[1].get("id") or "",
            )
        )
    picked_time, picked = times[0]
    same_side = [
        item
        for item_time, item in times
        if item_time["objectTime"]["yearStart"] == picked_time["objectTime"]["yearStart"]
        and item_time["objectTime"]["yearEnd"] == picked_time["objectTime"]["yearEnd"]
    ]
    period = period_by_id.get(picked.get("periodId")) or {}
    return {
        "yearStart": picked_time["objectTime"]["yearStart"],
        "yearEnd": picked_time["objectTime"]["yearEnd"],
        "basis": "objectTime",
        "label": (picked.get("objectTime") or {}).get("label"),
        "periodId": picked.get("periodId"),
        "periodName": period.get("name"),
        "observationIds": sorted(item.get("id") for item in same_side),
        "attestationTime": picked_time["attestationTime"],
        "citationTime": picked_time["citationTime"],
        "note": "这是可核实的语言证据覆盖区间，只说明这段时间有材料，不说明语言延续。",
    }


def gap_entry(period: dict, kind: str, records_in_period: list[str]) -> dict:
    if records_in_period:
        reason = (
            "本期该地点有记录但没有语言证据（无引文或未立项），缺载不等于语言延续，"
            "按方法第三节保留未知。"
        )
    else:
        reason = "本期该地点没有语言证据观察；缺载不等于语言延续，按方法第三节保留未知。"
    return {
        "periodId": period["id"],
        "periodName": period["name"],
        "yearStart": period["yearStart"],
        "yearEnd": period["yearEnd"],
        "kind": kind,
        "status": GAP_STATUS,
        "reason": reason,
        "recordIds": sorted(records_in_period),
    }


def build_place(
    place: dict,
    periods: list[dict],
    period_by_id: dict[str, dict],
    observations_by_unit: dict[str, list[dict]],
) -> dict:
    unit = place["unit"]
    unit_id = unit["id"]
    observations = observations_by_unit.get(unit_id, [])
    direct, inferred = split_inferred(observations)

    # ---- 每期证据覆盖 ----
    by_period: dict[str, list[dict]] = defaultdict(list)
    for observation in direct:
        by_period[observation.get("periodId")].append(observation)
    inferred_by_period: dict[str, list[dict]] = defaultdict(list)
    for observation in inferred:
        inferred_by_period[observation.get("periodId")].append(observation)

    records_by_period: dict[str, list[str]] = defaultdict(list)
    for period_id, cell in (unit.get("cells") or {}).items():
        for record_id in cell.get("records") or []:
            records_by_period[period_id].append(record_id)

    # ---- 冲突：同一地点同一期同一键出现多个不同值 → 整键不参与比较（与第二步同口径） ----
    conflicts: list[dict] = []
    conflicted_by_period: dict[str, set] = defaultdict(set)
    for period_id in sorted(by_period):
        grouped: dict[tuple[str, str, str], list[dict]] = defaultdict(list)
        for observation in by_period[period_id]:
            bucket, _kind, _reason = classify(observation)
            if bucket != "matrix":
                continue
            grouped[feature_key(observation)].append(observation)
        for key in sorted(grouped):
            classes = value_classes(grouped[key])
            if len(classes) > 1:
                conflicted_by_period[period_id].add(key)
                conflicts.append(
                    {
                        "periodId": period_id,
                        "key": key_dict(key),
                        "values": [sorted({norm(item.get("value")) for item in group}) for group in classes],
                        "observationIds": sorted(item.get("id") for group in classes for item in group),
                        "materialIds": sorted(
                            {item.get("materialId") for group in classes for item in group if item.get("materialId")}
                        ),
                        "reason": "同一地点同一期同一特征键出现多个不同值，按规则记为冲突，该地该键不参与跨期比较。",
                    }
                )

    attested_periods = []
    record_only_periods = []
    attested_period_ids = []
    for period in periods:
        period_id = period["id"]
        period_observations = by_period.get(period_id, [])
        if not period_observations:
            continue
        entry = period_entry(
            period,
            period_observations,
            conflicted_by_period.get(period_id, set()),
            records_by_period.get(period_id, []),
        )
        if entry["observations"]:
            attested_periods.append(entry)
            attested_period_ids.append(period_id)
        else:
            record_only_periods.append(entry)

    # ---- 最早／最晚可核实的语言证据年份区间 ----
    evidence_observations = [item for item in direct if is_language_evidence(item)]
    earliest = None
    latest = None
    span = None
    if evidence_observations:
        earliest = attestation_entry(evidence_observations, "earliest", period_by_id)
        latest = attestation_entry(evidence_observations, "latest", period_by_id)
        object_ranges = [time_range(item.get("objectTime")) for item in evidence_observations]
        attestation_ranges = [
            time_range(item.get("attestationTime")) for item in evidence_observations
        ]
        object_envelope = envelope(object_ranges)
        attestation_envelope = envelope(attestation_ranges)
        span = {
            "objectTimeYearStart": object_envelope["yearStart"] if object_envelope else None,
            "objectTimeYearEnd": object_envelope["yearEnd"] if object_envelope else None,
            "attestationTimeYearStart": attestation_envelope["yearStart"]
            if attestation_envelope
            else None,
            "attestationTimeYearEnd": attestation_envelope["yearEnd"]
            if attestation_envelope
            else None,
            "citationObservationCount": sum(
                1 for item in evidence_observations if time_range(item.get("citationTime"))
            ),
            "note": "证据覆盖区间，不是语言延续区间。",
        }

    # ---- 缺载期：一律未知 ----
    gaps = []
    order_ids = [period["id"] for period in periods]
    if attested_period_ids:
        first_index = order_ids.index(attested_period_ids[0])
        last_index = order_ids.index(attested_period_ids[-1])
    else:
        first_index = None
        last_index = None
    for index, period in enumerate(periods):
        if period["id"] in attested_period_ids:
            continue
        if first_index is None:
            kind = "noEvidenceAtAll"
        elif index < first_index:
            kind = "leading"
        elif index > last_index:
            kind = "trailing"
        else:
            kind = "interior"
        gaps.append(gap_entry(period, kind, records_by_period.get(period["id"], [])))

    # ---- 跨期配对（硬规则：同一地点、同一特征键、两侧都有直接观察） ----
    matrix_by_period: dict[str, dict[tuple[str, str, str], list[dict]]] = defaultdict(
        lambda: defaultdict(list)
    )
    for period_id in sorted(by_period):
        for observation in by_period[period_id]:
            bucket, _kind, _reason = classify(observation)
            if bucket != "matrix":
                continue
            key = feature_key(observation)
            if key in conflicted_by_period.get(period_id, set()):
                continue
            matrix_by_period[period_id][key].append(observation)

    order = [period["id"] for period in periods]
    comparisons: list[dict] = []
    group_verdicts: list[dict] = []
    for i_index in range(len(order)):
        for j_index in range(i_index + 1, len(order)):
            from_id, to_id = order[i_index], order[j_index]
            if from_id == MODERN_PERIOD_ID:
                # 近现代只作晚期参照：永远不能作比较的前期一侧。
                continue
            from_keys = matrix_by_period.get(from_id, {})
            to_keys = matrix_by_period.get(to_id, {})
            shared = sorted(set(from_keys) & set(to_keys))
            if not shared:
                continue
            from_period = period_by_id[from_id]
            to_period = period_by_id[to_id]
            independent_keys = []
            same_source_keys = []
            pair_entries = []
            for key in shared:
                from_observations = sorted(from_keys[key], key=lambda item: item.get("id") or "")
                to_observations = sorted(to_keys[key], key=lambda item: item.get("id") or "")
                from_tokens = set()
                for item in from_observations:
                    from_tokens |= source_tokens(item)
                to_tokens = set()
                for item in to_observations:
                    to_tokens |= source_tokens(item)
                shared_tokens = sorted(from_tokens & to_tokens)
                same = any(
                    same_value(a, b) for a in from_observations for b in to_observations
                )
                from_side_times = side_times(from_observations)
                to_side_times = side_times(to_observations)
                gap = compute_gap(from_side_times, to_side_times, from_period, to_period)
                if shared_tokens:
                    same_source_keys.append(key)
                    pair_status = "同源不计入"
                    pair_reason_kind = "sameSourceFamily"
                    pair_reason = (
                        "两侧观察共用同一来源族（同一来源链的转载算一条），"
                        "不构成两期独立观察，该键不计入独立键。"
                    )
                else:
                    independent_keys.append(key)
                    pair_status = "同值" if same else "异值"
                    pair_reason_kind = None
                    pair_reason = "本条只给出两侧观察与间隔；判定见所属的 crossPeriodGroups。"
                pair_entries.append(
                    {
                        "fromPeriodId": from_id,
                        "fromPeriodName": from_period["name"],
                        "toPeriodId": to_id,
                        "toPeriodName": to_period["name"],
                        "key": key_dict(key),
                        "from": {
                            "observationIds": [item.get("id") for item in from_observations],
                            "values": sorted({norm(item.get("value")) for item in from_observations}),
                            "variants": sorted(
                                {
                                    norm(variant)
                                    for item in from_observations
                                    for variant in (item.get("variants") or [])
                                    if norm(variant)
                                }
                            ),
                            "ipa": sorted(
                                {norm(item.get("ipa")) for item in from_observations if norm(item.get("ipa"))}
                            ),
                            "materialIds": sorted(
                                {item.get("materialId") for item in from_observations if item.get("materialId")}
                            ),
                            "chainIds": sorted(
                                {chain for item in from_observations for chain in (item.get("chainIds") or [])}
                            ),
                            "times": from_side_times,
                        },
                        "to": {
                            "observationIds": [item.get("id") for item in to_observations],
                            "values": sorted({norm(item.get("value")) for item in to_observations}),
                            "variants": sorted(
                                {
                                    norm(variant)
                                    for item in to_observations
                                    for variant in (item.get("variants") or [])
                                    if norm(variant)
                                }
                            ),
                            "ipa": sorted(
                                {norm(item.get("ipa")) for item in to_observations if norm(item.get("ipa"))}
                            ),
                            "materialIds": sorted(
                                {item.get("materialId") for item in to_observations if item.get("materialId")}
                            ),
                            "chainIds": sorted(
                                {chain for item in to_observations for chain in (item.get("chainIds") or [])}
                            ),
                            "times": to_side_times,
                        },
                        "sameValue": bool(same),
                        "pairStatus": pair_status,
                        "sharedSourceTokens": shared_tokens,
                        "lateReference": to_id == MODERN_PERIOD_ID,
                        "yearGap": gap["yearGap"],
                        "yearGapMin": gap["yearGapMin"],
                        "gap": gap,
                        "gapEffect": gap_effect_text(1, int(same), gap),
                        "verdict": None,
                        "reasonKind": pair_reason_kind,
                        "reason": pair_reason,
                    }
                )
            # 组判定只用独立键；同源转载不计入。
            n = len(independent_keys)
            same_count = sum(
                1
                for entry in pair_entries
                if entry["sameValue"] and not entry["sharedSourceTokens"]
            )
            group_gap = pair_entries[0]["gap"] if pair_entries else None
            if n:
                # 组间隔取各独立键里最大的 yearGap（最保守）。
                gaps_usable = [
                    entry["gap"]
                    for entry in pair_entries
                    if not entry["sharedSourceTokens"] and entry["gap"].get("yearGap") is not None
                ]
                if gaps_usable:
                    worst = max(gaps_usable, key=lambda item: item["yearGap"])
                    group_gap = dict(worst)
                    group_gap["withinThreshold"] = worst["yearGap"] <= MAX_CONTINUITY_GAP_YEARS
            verdict_gap = group_gap or {"withinThreshold": False, "yearGap": None, "yearGapMin": None}
            verdict, reason_kind, reason = cross_period_verdict(n, same_count, verdict_gap)
            for entry in pair_entries:
                entry["verdict"] = verdict
            comparisons.extend(pair_entries)
            group_verdicts.append(
                {
                    "fromPeriodId": from_id,
                    "fromPeriodName": from_period["name"],
                    "toPeriodId": to_id,
                    "toPeriodName": to_period["name"],
                    "sharedKeys": len(shared),
                    "independentKeys": n,
                    "sameSourceKeys": len(same_source_keys),
                    "same": same_count,
                    "yearGap": verdict_gap.get("yearGap"),
                    "yearGapMin": verdict_gap.get("yearGapMin"),
                    "withinThreshold": verdict_gap.get("withinThreshold"),
                    "gapEffect": gap_effect_text(n, same_count, verdict_gap),
                    "lateReference": to_id == MODERN_PERIOD_ID,
                    "verdict": verdict,
                    "reasonKind": reason_kind,
                    "reason": reason,
                }
            )

    # ---- 地点判定 ----
    if not group_verdicts:
        verdict = VERDICT_UNDETERMINED
        if not attested_period_ids:
            verdict_basis = (
                "本地点没有任何语言证据观察（只有无引文记录或本期未立项），"
                "不构成跨期配对，不下任何延续／分化／趋同／融合／替代结论。"
            )
        elif len(attested_period_ids) == 1:
            verdict_basis = (
                f"本地点只有 1 个时期（{period_by_id[attested_period_ids[0]]['name']}）有语言证据，"
                "缺另一侧直接观察，不构成跨期配对，不下任何延续／分化／趋同／融合／替代结论。"
            )
        else:
            names = "、".join(period_by_id[item]["name"] for item in attested_period_ids)
            verdict_basis = (
                f"本地点在 {len(attested_period_ids)} 个时期（{names}）有语言证据，"
                "但两两之间没有任何共同的特征键（同一 featureType+sense+register 两侧都有直接观察），"
                "按硬规则不构成跨期配对；同地两期都有材料只是文献覆盖，不是语言延续"
                "（方法第七节），不下任何延续／分化／趋同／融合／替代结论。"
            )
        verdict_reason_kind = "noSharedKey"
    else:
        distinct = {item["verdict"] for item in group_verdicts}
        if len(distinct) == 1:
            verdict = group_verdicts[0]["verdict"]
            verdict_basis = group_verdicts[0]["reason"]
            verdict_reason_kind = group_verdicts[0]["reasonKind"]
        else:
            verdict = VERDICT_UNDETERMINED
            verdict_basis = "多个跨期配对给出不同结论，按「多种解释同样符合材料时优先保留未知」不宣布结论。"
            verdict_reason_kind = "conflictingGroups"

    advisories = [
        {"kind": item.get("kind"), "detail": item.get("detail")}
        for item in (unit.get("advisories") or [])
    ]
    designation_text = unit.get("designation") or ""
    if any(mark in designation_text for mark in RE_REGION_LIKE_DESIGNATION):
        advisories.append(
            {
                "kind": "行名可能是地域或郡名",
                "detail": f"行名「{designation_text}」含「之间／、／郡」，证据表把它标成城邑层级，"
                "但实际可能指一片地域；本阶段按给定口径仍作地点节点，结论涉及该行时请复核。",
            }
        )
    if conflicts:
        advisories.append(
            {
                "kind": "本期存在冲突键",
                "detail": f"本地点有 {len(conflicts)} 处同一期同一键多值冲突，冲突键整键不参与跨期比较。",
            }
        )
    inferred_total = sum(len(items) for items in inferred_by_period.values())
    if inferred_total:
        advisories.append(
            {
                "kind": "含推断值",
                "detail": f"本地点有 {inferred_total} 条推断值观察（inferred=true），已全部剔除，不参与任何比较。",
            }
        )

    return {
        "unitId": unit_id,
        "designation": unit.get("designation"),
        "level": unit.get("level"),
        "themeIds": theme_ids_for(unit.get("designation") or ""),
        "representativePoint": place["representativePoint"],
        "pointSelection": place["pointSelection"],
        "languageEvidencePeriodIds": attested_period_ids,
        "attestedPeriods": attested_periods,
        "recordOnlyPeriods": record_only_periods,
        "earliestAttestation": earliest,
        "latestAttestation": latest,
        "attestationSpan": span,
        "gaps": gaps,
        "conflicts": conflicts,
        "crossPeriodGroups": group_verdicts,
        "comparisons": comparisons,
        "verdict": verdict,
        "verdictReasonKind": verdict_reason_kind,
        "verdictBasis": verdict_basis,
        "advisories": advisories,
    }


# ---------------------------------------------------------------------------
# 评音地域追踪
# ---------------------------------------------------------------------------


def scope_groups(designation: str, designation_raw: list[str]) -> list[dict]:
    """该地域属于哪些「不可互换」分组。

    只按编者定名（designation / designationRaw）匹配，不按引文里的并列范围匹配：
    一条评音若同时提到两片地域（如「關中（秦）／江南（吳）」），不能因此把整条
    归到其中一片的分组里。

    命中的成员里，若某个成员是另一个成员的子串（如「吴」是「吴楚」的子串），只保留
    最长的那个：否则会把「吴楚」误读成同时等于「吴」，正好违反「范围不可互换」。
    """
    haystacks = [norm(designation)] + [norm(item) for item in (designation_raw or [])]
    groups = []
    for group in NON_INTERCHANGEABLE_SCOPES:
        matched = [
            member
            for member in group["members"]
            if any(member in haystack for haystack in haystacks)
        ]
        if not matched:
            continue
        longest = [
            member
            for member in matched
            if not any(member != other and member in other for other in matched)
        ]
        groups.append(
            {
                "groupId": group["groupId"],
                "matchedMembers": longest,
                "note": group["note"],
            }
        )
    return groups


def build_regions(
    units: dict[str, dict],
    observations: list[dict],
    periods: list[dict],
    period_by_id: dict[str, dict],
    materials: dict[str, dict],
    passages: dict[str, dict],
    node_unit_ids: set,
) -> list[dict]:
    """评音地域追踪：同一地域在不同时期被评音提及。只追踪，不判语言延续或变化。"""
    by_unit: dict[str, list[dict]] = defaultdict(list)
    for observation in observations:
        if not is_commentary(observation):
            continue
        for unit_id in observation.get("unitIds") or []:
            by_unit[unit_id].append(observation)

    order = {period["id"]: index for index, period in enumerate(periods)}
    regions = []
    for unit_id in sorted(by_unit):
        unit = units.get(unit_id) or {}
        mentions = sorted(
            by_unit[unit_id],
            key=lambda item: (order.get(item.get("periodId"), 99), item.get("id") or ""),
        )
        original_scopes = []
        record_place_names = []
        for observation in mentions:
            scope = norm(observation.get("placeNameUpstream")) or norm(observation.get("placeName"))
            if scope and scope not in original_scopes:
                original_scopes.append(scope)
            record_name = norm(observation.get("placeName"))
            if record_name and record_name not in record_place_names:
                record_place_names.append(record_name)
        mention_entries = []
        previous_range = None
        for observation in mentions:
            period = period_by_id.get(observation.get("periodId")) or {}
            material = materials.get(observation.get("materialId")) or {}
            passage = passages.get(observation.get("passageId")) or {}
            times = observation_times(observation)
            object_range = times["objectTime"]
            gap_from_previous = None
            if previous_range and object_range:
                gap_from_previous = {
                    "min": object_range["yearStart"] - previous_range["yearEnd"],
                    "max": object_range["yearEnd"] - previous_range["yearStart"],
                }
            previous_range = object_range
            mention_entries.append(
                {
                    "periodId": observation.get("periodId"),
                    "periodName": period.get("name"),
                    "observationId": observation.get("id"),
                    "commentaryBasis": "featureType"
                    if observation.get("featureType") in COMMENTARY_FEATURE_TYPES
                    else "register",
                    "featureType": observation.get("featureType"),
                    "register": observation.get("register"),
                    "sense": observation.get("sense"),
                    "value": observation.get("value"),
                    "originalScope": norm(observation.get("placeNameUpstream"))
                    or norm(observation.get("placeName"))
                    or None,
                    "materialId": observation.get("materialId"),
                    "materialText": material.get("text"),
                    "chainIds": observation.get("chainIds") or [],
                    "source": {
                        "sourceName": passage.get("sourceName"),
                        "locator": passage.get("locator"),
                        "url": passage.get("url"),
                        "edition": passage.get("edition"),
                    },
                    "citation": observation.get("citation"),
                    "objectTime": times["objectTime"],
                    "attestationTime": times["attestationTime"],
                    "citationTime": times["citationTime"],
                    "yearGapFromPreviousMention": gap_from_previous,
                    "periodConflict": bool(
                        observation.get("recordPeriodId")
                        and observation.get("recordPeriodId") != observation.get("periodId")
                    ),
                    "uncertainty": observation.get("uncertainty") or [],
                    "note": "评音只说明这条评论所指的大致地域，不据此判断语言延续或变化。",
                }
            )
        period_ids = []
        for entry in mention_entries:
            if entry["periodId"] not in period_ids:
                period_ids.append(entry["periodId"])
        first_range = mention_entries[0]["objectTime"] if mention_entries else None
        last_range = mention_entries[-1]["objectTime"] if mention_entries else None
        tracking_gap = None
        if first_range and last_range and len(period_ids) > 1:
            tracking_gap = {
                "min": last_range["yearStart"] - first_range["yearEnd"],
                "max": last_range["yearEnd"] - first_range["yearStart"],
            }
        regions.append(
            {
                "unitId": unit_id,
                "region": unit.get("designation"),
                "level": unit.get("level"),
                "isPlace": unit.get("isPlace"),
                "isPlaceNode": unit_id in node_unit_ids,
                "originalScope": {
                    "designationRaw": unit.get("designationRaw") or [],
                    "editorialGloss": unit.get("editorialGloss") or [],
                    "upstreamScopes": original_scopes,
                    "recordPlaceNames": record_place_names,
                    "note": "原文范围（upstreamScopes）逐条保留；编者加的括号说明（editorialGloss）"
                    "与记录定名（recordPlaceNames）不等于原文范围，不得当作原文范围互换。",
                },
                "mentions": mention_entries,
                "periodsMentioned": period_ids,
                "crossPeriodTracking": {
                    "periodsMentioned": period_ids,
                    "yearGap": tracking_gap,
                    "verdict": REGION_VERDICT,
                    "note": "同一地域在不同时期被评音提及只是地域追踪；"
                    "评音不构成「同一地点、同一特征键、两侧都有直接观察」的配对，"
                    "不得据此判断语言延续或变化。",
                },
                "interchangeability": {
                    "groups": scope_groups(
                        unit.get("designation") or "", unit.get("designationRaw") or []
                    ),
                    "note": "评音的地域范围以原文为准，各地域范围不可互换、不可合并、不可互相代替。",
                },
            }
        )
    return regions


# ---------------------------------------------------------------------------
# 不上图 / 不参与比较的行
# ---------------------------------------------------------------------------


def build_unplaced(
    rejected: list[dict],
    observations_by_unit: dict[str, list[dict]],
    periods: list[dict],
    period_by_id: dict[str, dict],
) -> list[dict]:
    entries = []
    for item in sorted(rejected, key=lambda pair: pair["unit"]["id"]):
        unit = item["unit"]
        unit_id = unit["id"]
        observations = observations_by_unit.get(unit_id, [])
        direct, _inferred = split_inferred(observations)
        by_period: dict[str, list[dict]] = defaultdict(list)
        for observation in direct:
            by_period[observation.get("periodId")].append(observation)
        period_entries = []
        for period in periods:
            period_observations = by_period.get(period["id"])
            if not period_observations:
                continue
            evidence = [obs for obs in period_observations if is_language_evidence(obs)]
            period_entries.append(
                {
                    "periodId": period["id"],
                    "periodName": period["name"],
                    "observations": len(period_observations),
                    "evidenceObservations": len(evidence),
                    "commentaryObservations": sum(1 for obs in evidence if is_commentary(obs)),
                    "materialIds": sorted(
                        {obs.get("materialId") for obs in evidence if obs.get("materialId")}
                    ),
                    "chainIds": sorted(
                        {chain for obs in evidence for chain in (obs.get("chainIds") or [])}
                    ),
                }
            )
        entries.append(
            {
                "unitId": unit_id,
                "designation": unit.get("designation"),
                "level": unit.get("level"),
                "isPlace": unit.get("isPlace"),
                "reason": item["reason"],
                "note": UNPLACED_NOTE,
                "themeIds": theme_ids_for(unit.get("designation") or ""),
                "periods": period_entries,
                "crossPeriodPairsConsidered": 0,
                "verdict": "不参与比较",
            }
        )
    return entries


# ---------------------------------------------------------------------------
# 主题
# ---------------------------------------------------------------------------


def build_themes(places: list[dict], regions: list[dict], unplaced: list[dict]) -> list[dict]:
    entries = []
    for theme in THEMES:
        theme_id = theme["themeId"]
        theme_places = [item for item in places if theme_id in item["themeIds"]]
        theme_regions = [item for item in regions if theme_id in theme_ids_for(item["region"] or "")]
        theme_unplaced = [item for item in unplaced if theme_id in item["themeIds"]]
        entries.append(
            {
                "themeId": theme_id,
                "name": theme["name"],
                "keywords": theme["keywords"],
                "membershipNote": THEME_MEMBERSHIP_NOTE,
                "affectsVerdict": False,
                "placeNodes": [
                    {
                        "unitId": item["unitId"],
                        "designation": item["designation"],
                        "attestedPeriodIds": [entry["periodId"] for entry in item["attestedPeriods"] if entry["observations"]],
                        "comparableKeys": sum(entry["comparableKeys"] for entry in item["attestedPeriods"]),
                        "crossPeriodGroups": len(item["crossPeriodGroups"]),
                        "verdict": item["verdict"],
                    }
                    for item in theme_places
                ],
                "regions": [
                    {
                        "unitId": item["unitId"],
                        "region": item["region"],
                        "level": item["level"],
                        "periodsMentioned": item["periodsMentioned"],
                        "upstreamScopes": item["originalScope"]["upstreamScopes"],
                        "verdict": item["crossPeriodTracking"]["verdict"],
                        "scopeWarning": "该地域范围以原文为准，不得与主题内其他地域互换或合并。",
                    }
                    for item in theme_regions
                ],
                "unplacedRows": [
                    {
                        "unitId": item["unitId"],
                        "designation": item["designation"],
                        "level": item["level"],
                        "note": item["note"],
                    }
                    for item in theme_unplaced
                ],
                "crossPeriodSharedKeyPairs": sum(len(item["comparisons"]) for item in theme_places),
                "summary": "本主题在本阶段只能作地域追踪与证据覆盖，不能说语言延续。",
            }
        )
    return entries


# ---------------------------------------------------------------------------
# 统计
# ---------------------------------------------------------------------------


def build_stats(
    source: dict,
    places: list[dict],
    regions: list[dict],
    unplaced: list[dict],
    themes: list[dict],
    periods: list[dict],
    observations: list[dict],
    areas_node_union: set,
) -> dict:
    verdict_counts = {name: 0 for name in ALL_VERDICTS}
    for place in places:
        verdict_counts[place["verdict"]] = verdict_counts.get(place["verdict"], 0) + 1
    judgeable = sum(
        verdict_counts[name]
        for name in (
            VERDICT_CONTINUITY,
            VERDICT_POSSIBLE_CONTINUITY,
            VERDICT_DIVERGENCE,
            VERDICT_CONVERGENCE,
            VERDICT_MERGE,
            VERDICT_POSSIBLE_REPLACEMENT,
        )
    )
    total_places = len(places)

    per_period = {}
    for period in periods:
        period_id = period["id"]
        with_evidence = 0
        with_comparable = 0
        materials_set = set()
        commentary_mentions = 0
        for place in places:
            for entry in place["attestedPeriods"]:
                if entry["periodId"] != period_id:
                    continue
                if entry["observations"]:
                    with_evidence += 1
                if entry["comparableKeys"]:
                    with_comparable += 1
                commentary_mentions += entry["commentaryObservations"]
        for observation in observations:
            if observation.get("periodId") != period_id:
                continue
            if is_language_evidence(observation) and observation.get("materialId"):
                materials_set.add(observation["materialId"])
        per_period[period_id] = {
            "periodName": period["name"],
            "yearStart": period["yearStart"],
            "yearEnd": period["yearEnd"],
            "placeNodes": total_places,
            "placeNodesWithLanguageEvidence": with_evidence,
            "placeNodesWithoutLanguageEvidence": total_places - with_evidence,
            "placeNodesWithComparableKeys": with_comparable,
            "commentaryObservationsOnPlaceNodes": commentary_mentions,
            "independentMaterials": len(materials_set),
        }

    no_evidence_places = [
        place["designation"] for place in places if not any(entry["observations"] for entry in place["attestedPeriods"])
    ]
    multi_period_places = [
        {
            "unitId": place["unitId"],
            "designation": place["designation"],
            "periodIds": [entry["periodId"] for entry in place["attestedPeriods"] if entry["observations"]],
            "crossPeriodGroups": len(place["crossPeriodGroups"]),
            "verdict": place["verdict"],
        }
        for place in places
        if len([entry for entry in place["attestedPeriods"] if entry["observations"]]) > 1
    ]

    inferred_observations = sum(1 for item in observations if is_inferred(item))
    modern_observations = [item for item in observations if item.get("periodId") == MODERN_PERIOD_ID]
    modern_records = [
        record for record in source.get("records", []) if record.get("periodId") == MODERN_PERIOD_ID
    ]
    no_sense_no_value = [
        item
        for item in observations
        if is_language_evidence(item)
        and item.get("featureType") in MATRIX_FEATURE_TYPES
        and not norm(item.get("sense"))
        and not norm(item.get("value"))
    ]

    unplaced_by_level: dict[str, int] = defaultdict(int)
    for item in unplaced:
        unplaced_by_level[item["level"]] += 1

    gap_status_counts: dict[str, int] = defaultdict(int)
    interior_gaps = 0
    for place in places:
        for gap in place["gaps"]:
            gap_status_counts[gap["status"]] += 1
            if gap["kind"] == "interior":
                interior_gaps += 1

    node_ids = {place["unitId"] for place in places}
    difference = sorted(node_ids ^ areas_node_union) if areas_node_union is not None else []

    return {
        "places": total_places,
        "placesWithLanguageEvidence": total_places - len(no_evidence_places),
        "placesWithoutLanguageEvidence": len(no_evidence_places),
        "placesWithComparableKeys": sum(
            1 for place in places if any(entry["comparableKeys"] for entry in place["attestedPeriods"])
        ),
        "placesWithMultiPeriodEvidence": len(multi_period_places),
        "crossPeriodSharedKeyPairs": sum(len(place["comparisons"]) for place in places),
        "crossPeriodGroups": sum(len(place["crossPeriodGroups"]) for place in places),
        "comparisons": sum(len(place["comparisons"]) for place in places),
        "verdictCounts": verdict_counts,
        "judgeableCoverage": {
            "judgeable": judgeable,
            "total": total_places,
            "ratio": round(judgeable / total_places, 4) if total_places else 0.0,
            "note": "可判断 = 判为 持续／可能延续／分化／趋同／融合／可能替代 的地点数。",
        },
        "unreachableVerdicts": UNREACHABLE_VERDICTS,
        "inferredObservations": inferred_observations,
        "inferredValues": inferred_observations,
        "gapStatusCounts": dict(gap_status_counts),
        "interiorGaps": interior_gaps,
        "modernPeriod": {
            "periodId": MODERN_PERIOD_ID,
            "observations": len(modern_observations),
            "records": len(modern_records),
            "note": "近现代记录为 0，未补造；现代调查只作晚期参照，不得给早期地区赋值。",
        },
        "commentaryRegions": len(regions),
        "commentaryObservations": len({item["observationId"] for region in regions for item in region["mentions"]}),
        "commentaryMentions": sum(len(region["mentions"]) for region in regions),
        "regionsWithMultiPeriodMentions": [
            {
                "unitId": region["unitId"],
                "region": region["region"],
                "level": region["level"],
                "periodsMentioned": region["periodsMentioned"],
                "yearGap": region["crossPeriodTracking"]["yearGap"],
            }
            for region in regions
            if len(region["periodsMentioned"]) > 1
        ],
        "unplaced": {
            "rows": len(unplaced),
            "byLevel": dict(sorted(unplaced_by_level.items())),
            "note": UNPLACED_NOTE,
        },
        "evidenceWithoutSenseAndValue": {
            "count": len(no_sense_no_value),
            "definition": "evidenceRole 为「证据」、featureType 属于 词汇／语音对应／语法，但 sense 与 value 都为空"
            "（记录级陈述），无法参与任何比较。",
            "byPeriod": dict(
                sorted(
                    defaultdict(
                        int,
                        {
                            period["id"]: sum(
                                1 for item in no_sense_no_value if item.get("periodId") == period["id"]
                            )
                            for period in periods
                        },
                    ).items()
                )
            ),
        },
        "perPeriod": per_period,
        "shortfall": {
            "byPeriod": [
                {
                    "periodId": period["id"],
                    "periodName": period["name"],
                    "yearStart": period["yearStart"],
                    "yearEnd": period["yearEnd"],
                    "placeNodes": total_places,
                    "withLanguageEvidence": per_period[period["id"]]["placeNodesWithLanguageEvidence"],
                    "withoutLanguageEvidence": per_period[period["id"]]["placeNodesWithoutLanguageEvidence"],
                    "withComparableKeys": per_period[period["id"]]["placeNodesWithComparableKeys"],
                }
                for period in periods
            ],
            "byTheme": [
                {
                    "themeId": theme["themeId"],
                    "name": theme["name"],
                    "placeNodes": len(theme["placeNodes"]),
                    "placeNodesWithLanguageEvidence": sum(
                        1 for item in theme["placeNodes"] if item["attestedPeriodIds"]
                    ),
                    "placeNodesWithComparableKeys": sum(1 for item in theme["placeNodes"] if item["comparableKeys"]),
                    "regionRows": len(theme["regions"]),
                    "unplacedRows": len(theme["unplacedRows"]),
                    "crossPeriodSharedKeyPairs": theme["crossPeriodSharedKeyPairs"],
                }
                for theme in themes
            ],
            "placesWithoutAnyLanguageEvidence": no_evidence_places,
            "placesWithMultiPeriodEvidence": multi_period_places,
        },
        "nodeCrossCheck": {
            "thisStepPlaceNodes": total_places,
            "dialectAreasNodeUnion": len(areas_node_union) if areas_node_union is not None else None,
            "difference": difference,
            "note": "第二步的 nodes 只列本期有观察的城邑行；本步骤按「有 uncertain=false 城址点的城邑行」"
            "取全部地点节点，差集只应出现在全期都没有任何观察的行上。",
        },
    }


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------


def load_source() -> dict:
    return json.loads(SOURCE.read_text(encoding="utf-8"))


def load_areas_node_union() -> set | None:
    if not AREAS.exists():
        return None
    areas = json.loads(AREAS.read_text(encoding="utf-8"))
    nodes = set()
    for period in areas.get("periods", []):
        for node in period.get("nodes", []):
            nodes.add(node["unitId"])
    return nodes


def build(source: dict | None = None, areas_node_union: set | None = None) -> dict:
    """生成第三步模型。``source`` 与 ``areas_node_union`` 只为测试可注入而设。"""
    if source is None:
        source = load_source()
    if areas_node_union is None:
        areas_node_union = load_areas_node_union()

    periods = source["periods"]
    period_by_id = {period["id"]: period for period in periods}
    units_list = source["units"]
    units = {unit["id"]: unit for unit in units_list}
    observations = source["observations"]
    materials = {
        item["id"]: item for item in (source.get("materials") or []) if isinstance(item, dict)
    }
    passages = {
        item["id"]: item for item in (source.get("passages") or []) if isinstance(item, dict)
    }

    observations_by_unit: dict[str, list[dict]] = defaultdict(list)
    for observation in observations:
        for unit_id in observation.get("unitIds") or []:
            observations_by_unit[unit_id].append(observation)

    place_map, rejected = select_places(units_list)
    node_unit_ids = set(place_map)

    places = [
        build_place(
            place_map[unit_id],
            periods,
            period_by_id,
            observations_by_unit,
        )
        for unit_id in sorted(place_map)
    ]
    regions = build_regions(
        units, observations, periods, period_by_id, materials, passages, node_unit_ids
    )
    unplaced = build_unplaced(rejected, observations_by_unit, periods, period_by_id)
    themes = build_themes(places, regions, unplaced)
    stats = build_stats(
        source,
        places,
        regions,
        unplaced,
        themes,
        periods,
        observations,
        areas_node_union,
    )

    params = {
        "nodeLevel": NODE_LEVEL,
        "matrixFeatureTypes": MATRIX_FEATURE_TYPES,
        "matrixRegisters": MATRIX_REGISTERS,
        "excludedRegisters": EXCLUDED_REGISTERS,
        "commentaryFeatureTypes": COMMENTARY_FEATURE_TYPES,
        "commentaryRegister": COMMENTARY_REGISTER,
        "minSharedKeys": MIN_SHARED_KEYS,
        "maxContinuityGapYears": MAX_CONTINUITY_GAP_YEARS,
        "gapStatus": GAP_STATUS,
        "modernPeriodId": MODERN_PERIOD_ID,
        "verdicts": ALL_VERDICTS,
        "unreachableVerdicts": UNREACHABLE_VERDICTS,
        "nonInterchangeableScopes": NON_INTERCHANGEABLE_SCOPES,
        "themes": [
            {"themeId": item["themeId"], "name": item["name"], "keywords": item["keywords"]}
            for item in THEMES
        ],
        "rules": {
            "place": "只有 level == 城邑 且 positions 中存在 uncertain == false 的城址点的行作地点节点；"
            "代表点取 uncertain=false 的第一个。宽泛地名／政区代理／接触带／迁徙群体，"
            "以及城址点全部 uncertain 的城邑行，一律进 unplaced，写明「位置不明，不参与比较」。",
            "key": "key = (featureType, sense, register)，与第二步逐字相同；读书音与口语是不同的键；"
            "语体为 转引／评音／行政背景／未判定 的不进比较；sense 或 value 为空的记入 uncomparable。",
            "pairing": "跨期比较只在「同一地点、同一特征键、两侧都有直接观察」时进行。"
            "只有一侧有观察、或两期都有材料但没有共同键，一律不配对。"
            "「同地两期都有某类材料」是文献覆盖，不是语言延续（方法第七节）。",
            "coverageVsContinuity": "证据覆盖（attestedPeriods / earliestAttestation / latestAttestation / gaps）"
            "与语言延续（comparisons / crossPeriodGroups / verdict）分开输出；"
            "覆盖区间只说明这段时间有材料，不说明语言延续。",
            "gap": f"缺载期一律标「{GAP_STATUS}」，不填推测延续；"
            "缺载期分 leading／interior／trailing 三类，全部未知。",
            "inferred": "任何 inferred == true 的观察在进入配对前一律剔除并单独计数；"
            "本阶段不产出任何推断值；不使用任何上一期推测出的边界给下一期作证。",
            "time": "间隔用 objectTime（记述对象时间）算，attestationTime（成书）与 citationTime（转引）"
            "只作参照；判定用的 yearGap 取最大可能间隔（保守）。"
            f"yearGap > {MAX_CONTINUITY_GAP_YEARS} 年时，即使两侧同值也只报「可能延续」，不报「持续」；"
            "两侧异值且间隔超阈值时只把可能的变化时间限定在两次观察之间，不宣布分化。",
            "independentSource": "独立证据按 materialId 去重；再把共用来源链或同一被引书的材料并成一个来源族，"
            "同一来源链的转载算一条。两侧观察共用同一来源族的键不计入独立键。",
            "conflict": "同一地点同一期同一键出现多个不同值 → 该地该键记为冲突，整键不参与跨期比较。",
            "modern": "近现代只作晚期参照：近现代观察永远不能作比较的前期一侧，也不得给早期地区赋值；"
            "本表近现代记录为 0，不得补造。",
            "commentary": "作者评音／风俗记述，以及语体为「评音」的观察，只作地域追踪（regions），"
            "不据此判断语言延续或变化；评音的地域范围各自是原文范围，不可互换、不可合并。",
            "verdict": f"共同独立键 n < {MIN_SHARED_KEYS} 一律「暂时无法判断」；"
            "n >= 2 且全部同值 → 持续（间隔超阈值降为可能延续）；"
            "n >= 2 且全部异值 → 分化（间隔超阈值降为暂时无法判断）；"
            "n >= 2 且同值异值混杂 → 暂时无法判断（按方法第四节只标局部创新）。",
            "noCrossPlace": "趋同／融合／可能替代需要跨地点跨期对照或人口重组证据，"
            "硬规则只允许同地点同键配对，本表也没有人口重组证据，因此这三类按构造不产出。",
            "theme": THEME_MEMBERSHIP_NOTE,
        },
    }

    return {
        "version": 1,
        "generatedBy": "analysis/build_dialect_evolution.py",
        "purpose": "第三步：跨期联合估计与演化识别。只在「同一地点、同一特征键、两侧都有直接观察」时做跨期比较；"
        "证据覆盖与语言延续分开输出；缺载期一律标未知；不产出任何推断值。",
        "inputs": [
            "data/feature-evidence.json",
            "data/dialect-areas.json（只用于核对节点集合，不取其任何结论）",
        ],
        "params": params,
        "periods": [
            {
                "id": period["id"],
                "name": period["name"],
                "years": period.get("years"),
                "yearStart": period["yearStart"],
                "yearEnd": period["yearEnd"],
                "eraId": period.get("eraId"),
                "eraName": period.get("eraName"),
            }
            for period in periods
        ],
        "places": places,
        "regions": regions,
        "unplaced": unplaced,
        "themes": themes,
        "stats": stats,
    }


def serialize(model: dict) -> str:
    return json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args()
    model = build()
    content = serialize(model)
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("跨期演化结果需要重建，执行 python analysis/build_dialect_evolution.py")
        say("data/dialect-evolution.json 与重建结果一致")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    stats = model["stats"]
    say(f"已写出 {TARGET.relative_to(ROOT)}")
    say(
        f"  地点 {stats['places']} 个（有语言证据 {stats['placesWithLanguageEvidence']}，"
        f"有可比较键 {stats['placesWithComparableKeys']}，多期有证据 {stats['placesWithMultiPeriodEvidence']}）"
    )
    say(
        f"  跨期配对 {stats['comparisons']} 条；判定计数 "
        + "／".join(f"{name} {stats['verdictCounts'][name]}" for name in ALL_VERDICTS)
    )
    say(
        f"  可判断覆盖率 {stats['judgeableCoverage']['judgeable']}/{stats['judgeableCoverage']['total']}"
        f" = {stats['judgeableCoverage']['ratio']}"
    )
    say(
        f"  评音地域 {stats['commentaryRegions']} 个（多期被提及 {len(stats['regionsWithMultiPeriodMentions'])} 个）；"
        f"不上图 {stats['unplaced']['rows']} 行"
    )


if __name__ == "__main__":
    main()
