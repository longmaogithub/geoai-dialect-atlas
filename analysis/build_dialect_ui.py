"""生成界面用的派生数据：把已跑完的方言演变模型产物压成一份只含界面字段的小表。

运行方式（仓库根目录）::

    PYTHONIOENCODING=utf-8 python analysis/build_dialect_ui.py           # 重新生成 data/dialect-model-ui.json
    PYTHONIOENCODING=utf-8 python analysis/build_dialect_ui.py --check   # 只核对已提交产物，不写文件

输入（**只读**）：

* ``data/dialect-areas.json``（第二步，同期候选区）
* ``data/dialect-evolution.json``（第三步，跨期联合估计）
* ``data/feature-evidence.json``（第一步，证据表，只取材料原文与出处）

产物：``data/dialect-model-ui.json``。

本脚本**不改模型口径、不重跑模型、不做任何推断**：

1. 只做字段裁剪、重复文案去重（建小表，按下标引用）和原文摘录回填；
2. 不读旧图（``historical-comparison.json``、``dialect-atlas.js``、``shapes``／``zones``），不给新模型赋任何值；
3. 不新增任何判定：区、边、跨期配对、可判断地点数一律照抄产物里的数字；
4. 标点只带坐标，不带几何；留白与不上图只带文字，界面上不画任何东西。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
AREAS = DATA / "dialect-areas.json"
EVOLUTION = DATA / "dialect-evolution.json"
EVIDENCE = DATA / "feature-evidence.json"
TARGET = DATA / "dialect-model-ui.json"

# 目标体积上限：界面异步加载，不能拖慢启动。
MAX_BYTES = 200 * 1024


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def say(text: str) -> None:
    print(text, file=sys.stdout, flush=True)


class Pool:
    """重复文案去重：建一张小表，条目只存下标。"""

    def __init__(self) -> None:
        self.items: list[str] = []
        self.index: dict[str, int] = {}

    def add(self, text: str) -> int:
        if text not in self.index:
            self.index[text] = len(self.items)
            self.items.append(text)
        return self.index[text]


def period_name(period: dict) -> str:
    return period.get("name") or period.get("periodId") or ""


def build() -> dict:
    areas = load(AREAS)
    evolution = load(EVOLUTION)
    evidence = load(EVIDENCE)

    materials = {item["id"]: item for item in evidence["materials"]}
    passages = {item["id"]: item for item in evidence["passages"]}

    reasons = Pool()      # 不上图原因
    advisories = Pool()   # 标点／留白提示
    bases = Pool()        # 只标点／留白的依据
    notes = Pool()        # 评音说明
    sources = Pool()      # 出处（书名 + 卷篇 + 链接 + 整理本）
    source_rows: list[dict] = []

    def source_index(entry: dict | None) -> int:
        if not entry:
            return -1
        key = "\u0000".join([
            entry.get("sourceName") or "",
            entry.get("locator") or "",
            entry.get("url") or "",
            entry.get("edition") or "",
        ])
        position = sources.add(key)
        if position == len(source_rows):
            source_rows.append({
                "name": entry.get("sourceName") or "",
                "locator": entry.get("locator") or "",
                "url": entry.get("url") or "",
                "edition": entry.get("edition") or "",
            })
        return position

    # 材料原文：界面只在这一处取「原文摘录」，按 materialId 去重。
    material_rows: dict[str, dict] = {}

    def material(material_id: str) -> int:
        if material_id in material_rows:
            return 0
        entry = materials.get(material_id)
        if entry is None:
            return 0
        source = None
        for passage_id in entry.get("passageIds") or []:
            passage = passages.get(passage_id)
            if passage and (passage.get("sourceName") or passage.get("url")):
                source = passage
                break
        if source is None:
            for passage_id in entry.get("passageIds") or []:
                if passage_id in passages:
                    source = passages[passage_id]
                    break
        material_rows[material_id] = {
            "text": entry.get("text") or "",
            "source": source_index(source),
        }
        return 0

    # 跨期产物里的原文范围：评音按 observationId 回填，逐条保留，不得互换。
    mention_scope: dict[str, dict] = {}
    for region in evolution["regions"]:
        for mention in region.get("mentions") or []:
            mention_scope[mention["observationId"]] = {
                "originalScope": mention.get("originalScope") or "",
                "unitId": region.get("unitId") or "",
                "level": region.get("level") or "",
            }

    place_by_unit = {place["unitId"]: place for place in evolution["places"]}

    periods = []
    for period in areas["periods"]:
        period_id = period["periodId"]
        counts = areas["stats"]["perPeriod"][period_id]
        nodes = {node["unitId"]: node for node in period["nodes"]}

        points = []
        blanks = []
        for cluster in period["clusters"]:
            unit_ids = cluster["memberUnitIds"]
            node = nodes.get(unit_ids[0]) if unit_ids else None
            point = node.get("representativePoint") if node else None
            designation = node.get("designation") if node else (unit_ids[0] if unit_ids else "")
            entry = {
                "id": cluster["id"],
                "unitId": unit_ids[0] if unit_ids else "",
                "place": designation or "",
            }
            if cluster["status"] == "标点":
                if not point or point.get("lat") is None or point.get("lon") is None:
                    raise SystemExit(f"标点 {cluster['id']} 没有代表点，界面无法上图")
                entry.update({
                    "lat": point["lat"],
                    "lon": point["lon"],
                    "precision": point.get("precision") or "",
                    "keys": [[key["featureType"], key["sense"], key["register"]]
                             for key in cluster["featureKeys"]],
                    "materialIds": list(cluster["independentMaterialIds"]),
                    "families": list(cluster["independentSourceFamilies"]),
                    "basis": bases.add(cluster["basis"]),
                    "advisories": [advisories.add(item["kind"] + "\u0000" + item["detail"])
                                   for item in cluster["advisories"]],
                })
                for material_id in cluster["independentMaterialIds"]:
                    material(material_id)
                points.append(entry)
            else:
                entry.update({
                    "basis": bases.add(cluster["basis"]),
                    "reason": advisories.add(cluster["advisories"][0]["kind"] + "\u0000"
                                             + cluster["advisories"][0]["detail"])
                    if cluster["advisories"] else -1,
                })
                blanks.append(entry)

        unplaced = [{
            "place": row["designation"],
            "level": row["level"],
            "reason": reasons.add(row["reason"]),
        } for row in period["unplaced"]]

        commentary_rows = []
        for row in period["commentaries"]:
            scope = mention_scope.get(row["observationId"], {})
            material(row["materialId"])
            commentary_rows.append({
                "id": row["observationId"],
                "region": row.get("region") or "",
                "originalScope": scope.get("originalScope") or "",
                "level": scope.get("level") or "",
                "featureType": row.get("featureType") or "",
                "sense": row.get("sense") or "",
                "value": row.get("value") or "",
                "materialId": row["materialId"],
                "source": source_index(row.get("source")),
                "note": notes.add(row["note"]),
            })

        periods.append({
            "id": period_id,
            "name": next((item["name"] for item in evolution["periods"] if item["id"] == period_id), ""),
            "years": next((item["years"] for item in evolution["periods"] if item["id"] == period_id), ""),
            "counts": {
                "areas": counts["areas"],
                "edges": counts["edges"],
                "pairs": counts["pairs"],
                "points": counts["points"],
                "blanks": counts["blanks"],
                "unplaced": counts["unplaced"],
                "commentaries": counts["commentaries"],
                "conflicts": counts["conflicts"],
                "uncomparable": counts["uncomparable"],
            },
            "points": points,
            "blanks": blanks,
            "unplaced": unplaced,
            "commentaries": commentary_rows,
        })

    # 特征视图：按特征键（类型＋义项＋语体）逐期列出有直接观察的地点。
    key_pool = Pool()
    key_rows: list[dict] = []
    for period in areas["periods"]:
        for node in period["nodes"]:
            for observation in node["observations"]:
                label = "\u0000".join([
                    observation["featureType"], observation["sense"], observation["register"]])
                position = key_pool.add(label)
                if position == len(key_rows):
                    key_rows.append({
                        "type": observation["featureType"],
                        "sense": observation["sense"],
                        "register": observation["register"],
                        "observations": [],
                    })
                key_rows[position]["observations"].append([
                    period["periodId"], node["designation"], observation["value"],
                ])
    key_rows.sort(key=lambda row: (row["type"], row["sense"], row["register"]))

    places = []
    for place in evolution["places"]:
        places.append({
            "unitId": place["unitId"],
            "place": place["designation"],
            "level": place["level"],
            "verdict": place["verdict"],
            "reasonKind": place["verdictReasonKind"],
            "reason": place["verdictBasis"],
            "attested": [item["periodId"] for item in place["attestedPeriods"]],
            "recordOnly": [item["periodId"] for item in place["recordOnlyPeriods"]],
            "pairs": [{
                field: group[field] for field in (
                    "fromPeriodId", "toPeriodId", "independentKeys", "same", "verdict",
                )
            } for group in place["crossPeriodGroups"]],
            "comparableKeys": sum(item["comparableKeys"] for item in place["attestedPeriods"]),
        })

    themes = []
    for theme in evolution["themes"]:
        place_nodes = []
        for node in theme["placeNodes"]:
            place = place_by_unit.get(node["unitId"], {})
            place_nodes.append({
                "unitId": node["unitId"],
                "place": node["designation"],
                "attestedPeriodIds": list(node["attestedPeriodIds"]),
                "recordOnlyPeriodIds": [item["periodId"] for item in place.get("recordOnlyPeriods", [])],
                "comparableKeys": node["comparableKeys"],
                "crossPeriodGroups": node["crossPeriodGroups"],
                "verdict": node["verdict"],
                "reason": place.get("verdictBasis", ""),
            })
        themes.append({
            "themeId": theme["themeId"],
            "name": theme["name"],
            "keywords": list(theme["keywords"]),
            "affectsVerdict": theme["affectsVerdict"],
            "membershipNote": theme["membershipNote"],
            "summary": theme.get("summary", ""),
            "crossPeriodSharedKeyPairs": theme.get("crossPeriodSharedKeyPairs", 0),
            "placeNodes": place_nodes,
            "regions": [{
                "region": region["region"],
                "level": region["level"],
                "periodsMentioned": list(region["periodsMentioned"]),
                "upstreamScopes": list(region.get("upstreamScopes") or []),
                "verdict": region["verdict"],
                "scopeWarning": region.get("scopeWarning", ""),
            } for region in theme["regions"]],
            "unplacedRows": [{
                "place": row["designation"],
                "level": row["level"],
                "note": row["note"],
            } for row in theme["unplacedRows"]],
        })

    stats = evolution["stats"]
    model = {
        "version": 1,
        "generatedBy": "analysis/build_dialect_ui.py",
        "purpose": "界面派生数据：只裁剪已提交模型产物的字段，不改口径、不重跑模型、不做任何推断。",
        "inputs": ["data/dialect-areas.json", "data/dialect-evolution.json", "data/feature-evidence.json"],
        "periods": periods,
        "reasons": reasons.items,
        "advisories": [item.split("\u0000", 1) for item in advisories.items],
        "bases": bases.items,
        "notes": notes.items,
        "sources": source_rows,
        "materials": material_rows,
        "featureKeys": key_rows,
        "places": places,
        "themes": themes,
        "scopeGroups": [{
            "groupId": group["groupId"],
            "note": group["note"],
            "members": list(group["members"]),
        } for group in evolution["params"]["nonInterchangeableScopes"]],
        "crossPeriod": {
            "places": stats["places"],
            "judgeable": stats["judgeableCoverage"]["judgeable"],
            "judgeableTotal": stats["judgeableCoverage"]["total"],
            "verdict": "暂时无法判断" if not stats["judgeableCoverage"]["judgeable"] else "分地点查看",
            "verdictCounts": stats["verdictCounts"],
            "sharedKeyPairs": stats["crossPeriodSharedKeyPairs"],
            "crossPeriodGroups": stats["crossPeriodGroups"],
            "comparisons": stats["comparisons"],
            "gapStatus": "未知",
            "gapCells": stats["gapStatusCounts"]["未知"],
            "inferredObservations": stats["inferredObservations"],
            "inferredValues": stats["inferredValues"],
            "modernRecords": stats["modernPeriod"]["records"],
            "modernObservations": stats["modernPeriod"]["observations"],
            "modernNote": stats["modernPeriod"]["note"],
            "unreachable": sorted(stats["unreachableVerdicts"]),
        },
    }
    return model


def dump(model: dict) -> str:
    return json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)
    model = build()
    content = dump(model)
    size = len(content.encode("utf-8"))
    if size > MAX_BYTES:
        raise SystemExit(f"派生数据 {size} 字节，超过上限 {MAX_BYTES} 字节")
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("界面派生数据需要重建，执行 python analysis/build_dialect_ui.py")
        say(f"data/dialect-model-ui.json 与重建结果一致（{size} 字节）")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    points = sum(len(period["points"]) for period in model["periods"])
    blanks = sum(len(period["blanks"]) for period in model["periods"])
    unplaced = sum(len(period["unplaced"]) for period in model["periods"])
    commentaries = sum(len(period["commentaries"]) for period in model["periods"])
    say(f"已写出 {TARGET.relative_to(ROOT)}（{size} 字节）")
    say(f"  标点 {points}／留白 {blanks}／不上图 {unplaced}／评音 {commentaries}")
    say(f"  地点 {len(model['places'])}／主题 {len(model['themes'])}／特征键 {len(model['featureKeys'])}")


if __name__ == "__main__":
    main()
