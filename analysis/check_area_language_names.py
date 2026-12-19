"""显示名追溯检查：综合重建每个地区每个年代的语言名必须能追溯到一条记录。

重建脚本只读 data/area-language-names.json，不读 atlas-data.js（方言名不进证据，
重建也不读旧图）。因此「名字从哪来」由本脚本单独核对：

* 同期取名（原词／归纳／推断／去括注）：取名记录必须在这个地区的编目里，记录的年代
  必须等于该槽位的年代，记录的 dialectName 与 dialectNameBasis 必须与裁决文件逐字一致；
* 邻期取名：取名记录必须在这个地区的编目里、年代不是该槽位，记录的 dialectName 必须
  与名字逐字一致，且该槽位本期不能已有同名的记录（同期优先）；
* 构造取名：必须写明构造依据；
* 没有语言名的槽位必须写明原因；
* 同一年代里跨地区不重名；名字必须是语言名：去掉末尾括注后以「方言／音／语／话／言／声」收尾。

    python analysis/check_area_language_names.py
"""
from __future__ import annotations

import json
from pathlib import Path

from build_historical_continuity import load_js, load_json

DATA = Path(__file__).resolve().parents[1] / "data"
NAMES = DATA / "area-language-names.json"
TRACKS = DATA / "historical-tracks.json"
EVIDENCE = DATA / "feature-evidence.json"
ATLAS = DATA / "atlas-data.js"
RECON = DATA / "dialect-reconstruction.json"
PARENTHETICAL = "（"
RECORD_KINDS = {"原词", "归纳", "推断", "去括注"}
LANGUAGE_SUFFIXES = ("方言", "音", "语", "語", "话", "話", "言", "声", "聲")


def load_names() -> dict:
    return json.loads(NAMES.read_text(encoding="utf-8"))


def load_records() -> dict[str, dict]:
    atlas = load_js(ATLAS, "window.ATLAS_DATA = ")
    return {record["id"]: record for era in atlas["eras"] for record in era.get("records", [])}


def load_periods() -> dict[str, str]:
    return {record["id"]: record["periodId"] for record in load_json(EVIDENCE)["records"]}


def language_name(name: str) -> bool:
    """名字必须是语言的名字：去掉末尾括注后，以语言名收尾。"""
    bare = name.split(PARENTHETICAL)[0] if name.endswith("）") else name
    return bare.endswith(LANGUAGE_SUFFIXES)


def check() -> list[str]:
    """返回问题清单；空列表表示全部通过。"""
    problems: list[str] = []
    payload = load_names()
    tracks = load_json(TRACKS)
    records = load_records()
    period_of = load_periods()
    areas = payload.get("areas") or {}
    kinds = set(payload.get("derivation") or {})

    catalog: dict[str, list[str]] = {}
    for track in tracks["tracks"]:
        catalog[track["id"]] = [rid for bucket in track["roles"].values() for rid in bucket]
    for area in sorted(set(catalog) - set(areas)):
        problems.append(f"{area}：编目里有这个地区，裁决文件里没有")
    for area in sorted(set(areas) - set(catalog)):
        problems.append(f"{area}：裁决文件里有这个地区，编目里没有")

    # 每个地区每个年代出现过哪些方言名：同期优先与 alternates 都靠这一份。
    names_of: dict[tuple[str, str], set[str]] = {}
    slots_of: dict[str, set[str]] = {area: set() for area in catalog}
    for area, ids in catalog.items():
        for rid in ids:
            record = records.get(rid)
            if record is None:
                problems.append(f"{area}：编目里的 {rid} 不在 atlas-data.js 里")
                continue
            period = period_of.get(rid)
            if period is None:
                problems.append(f"{area}：编目里的 {rid} 不在证据表里")
                continue
            slots_of[area].add(period)
            if record.get("dialectName"):
                names_of.setdefault((area, period), set()).add(record["dialectName"])
    # 重建产物里画得出范围或有记载的年代也都要有名字。
    if RECON.exists():
        for area in load_json(RECON)["areas"]:
            slots_of.setdefault(area["id"], set()).update(area["periods"])

    picked: dict[str, dict[str, str]] = {}
    for area in sorted(set(areas) & set(catalog)):
        rows = areas[area].get("periods") or {}
        for period in sorted(slots_of.get(area, set()) - set(rows)):
            problems.append(f"{area}/{period}：这个年代有记载或范围，裁决文件里没有名字")
        for period in sorted(set(rows) - slots_of.get(area, set())):
            problems.append(f"{area}/{period}：裁决文件里有这个名字，这个年代既无记载也无范围")
        for period in sorted(rows):
            row = rows[period]
            name = row.get("name")
            alternates = row.get("alternates") or []
            same_period = names_of.get((area, period), set())
            if not isinstance(alternates, list) or alternates != sorted(set(alternates)):
                problems.append(f"{area}/{period}：alternates 必须是不重复的升序列表")
            for candidate in alternates:
                if candidate not in same_period:
                    problems.append(f"{area}/{period}：候选名「{candidate}」不是这个年代本地区任何记录的 dialectName")
            if name is None:
                if not (row.get("reason") or "").strip():
                    problems.append(f"{area}/{period}：沿用地域名必须写明原因")
                continue
            if not isinstance(name, str) or not name:
                problems.append(f"{area}/{period}：name 必须是非空字符串或 null")
                continue
            if not language_name(name):
                problems.append(f"{area}/{period}：「{name}」不是语言名")
            other = picked.setdefault(period, {}).get(name)
            if other:
                problems.append(f"{area}/{period}：「{name}」与 {other} 在同一年代重名")
            picked[period][name] = area

            derivation = row.get("derivation")
            if derivation not in kinds:
                problems.append(f"{area}/{period}：derivation「{derivation}」不在文件列出的取值里")
            rid = row.get("sourceRecordId")
            source_name = row.get("sourceDialectName")
            basis = row.get("basis")
            if derivation in RECORD_KINDS:
                if rid not in catalog[area]:
                    problems.append(f"{area}/{period}：{rid} 不在这个地区的编目里")
                    continue
                if period_of.get(rid) != period:
                    problems.append(f"{area}/{period}：{rid} 的年代是 {period_of.get(rid)}，不是本期记录")
                record = records.get(rid) or {}
                if record.get("dialectName") != source_name:
                    problems.append(f"{area}/{period}：{rid} 的 dialectName 是「{record.get('dialectName')}」，"
                                    f"裁决文件写的是「{source_name}」")
                if record.get("dialectNameBasis") != basis:
                    problems.append(f"{area}/{period}：{rid} 的 dialectNameBasis 与裁决文件不一致（须逐字一致）")
                if name == source_name:
                    if derivation == "去括注":
                        problems.append(f"{area}/{period}：名字没有括注，不应标为去括注")
                elif derivation != "去括注":
                    problems.append(f"{area}/{period}：显示名与记录名不同，只能是去括注")
                elif not (isinstance(source_name, str) and source_name.startswith(name + PARENTHETICAL)
                          and source_name.endswith("）") and source_name.count(PARENTHETICAL) == 1):
                    problems.append(f"{area}/{period}：「{source_name}」去掉末尾括注后不是「{name}」")
                if source_name in alternates:
                    problems.append(f"{area}/{period}：alternates 不应包含取名的那一条")
            elif derivation == "邻期":
                if rid not in catalog[area]:
                    problems.append(f"{area}/{period}：{rid} 不在这个地区的编目里")
                    continue
                if period_of.get(rid) == period:
                    problems.append(f"{area}/{period}：{rid} 是本期记录，不应标为邻期")
                record = records.get(rid) or {}
                if record.get("dialectName") != name:
                    problems.append(f"{area}/{period}：邻期来源 {rid} 的 dialectName 是「{record.get('dialectName')}」，"
                                    f"不是「{name}」")
                if source_name != name:
                    problems.append(f"{area}/{period}：邻期取名的 sourceDialectName 应与名字一致")
                if name in same_period:
                    problems.append(f"{area}/{period}：本期已有记录叫「{name}」，应取同期记录而不是邻期")
                if not (basis or "").strip():
                    problems.append(f"{area}/{period}：邻期取名必须写明依据")
            elif derivation == "构造":
                if rid is not None:
                    problems.append(f"{area}/{period}：构造名不取自记录，sourceRecordId 应为空")
                if not (basis or "").strip():
                    problems.append(f"{area}/{period}：构造名必须写明依据")
                if name in same_period:
                    problems.append(f"{area}/{period}：本期已有记录叫「{name}」，应取同期记录而不是构造")
            if name in alternates:
                problems.append(f"{area}/{period}：alternates 不应包含取用的名字")

    return problems


def main() -> None:
    problems = check()
    payload = load_names()
    rows = [row for area in payload["areas"].values() for row in area["periods"].values()]
    named = sum(1 for row in rows if row.get("name"))
    if problems:
        for problem in problems:
            print("✗ " + problem)
        raise SystemExit(f"显示名追溯检查未通过：{len(problems)} 处")
    print(f"显示名追溯检查通过：{len(payload['areas'])} 个地区，{len(rows)} 个年代槽位，"
          f"{named} 个用语言名，{len(rows) - named} 个沿用地域名")


if __name__ == "__main__":
    main()
