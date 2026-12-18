"""显示名追溯检查：综合重建的语言名必须逐字取自该地区某条记录的 dialectName。

重建脚本只读 data/area-language-names.json，不读 atlas-data.js（方言名不进证据，
重建也不读旧图）。因此「名字从哪来」由本脚本单独核对：每条裁决指到的记录必须
在这个地区的编目里，记录的 dialectName 与 basis 必须与裁决文件逐字一致。

    python analysis/check_area_language_names.py
"""
from __future__ import annotations

import json
from pathlib import Path

from build_historical_continuity import load_js, load_json

DATA = Path(__file__).resolve().parents[1] / "data"
NAMES = DATA / "area-language-names.json"
TRACKS = DATA / "historical-tracks.json"
ATLAS = DATA / "atlas-data.js"
PARENTHETICAL = "（"


def load_names() -> dict:
    return json.loads(NAMES.read_text(encoding="utf-8"))


def load_records() -> dict[str, dict]:
    atlas = load_js(ATLAS, "window.ATLAS_DATA = ")
    return {record["id"]: record for era in atlas["eras"] for record in era.get("records", [])}


def check() -> list[str]:
    """返回问题清单；空列表表示全部通过。"""
    problems: list[str] = []
    payload = load_names()
    tracks = load_json(TRACKS)
    records = load_records()
    areas = payload.get("areas") or {}
    kinds = set(payload.get("derivation") or {})

    catalog: dict[str, list[str]] = {}
    for track in tracks["tracks"]:
        catalog[track["id"]] = [rid for bucket in track["roles"].values() for rid in bucket]
    for area in sorted(set(catalog) - set(areas)):
        problems.append(f"{area}：编目里有这个地区，裁决文件里没有")
    for area in sorted(set(areas) - set(catalog)):
        problems.append(f"{area}：裁决文件里有这个地区，编目里没有")

    # 每个地区记录里出现过的全部方言名，供 alternates 与重名检查使用。
    names_of: dict[str, set[str]] = {}
    for area, ids in catalog.items():
        found = set()
        for rid in ids:
            record = records.get(rid)
            if record is None:
                problems.append(f"{area}：编目里的 {rid} 不在 atlas-data.js 里")
            elif record.get("dialectName"):
                found.add(record["dialectName"])
        names_of[area] = found

    picked: dict[str, str] = {}
    for area in sorted(set(areas) & set(catalog)):
        row = areas[area]
        lang_name = row.get("langName")
        alternates = row.get("alternates") or []
        if not isinstance(alternates, list) or alternates != sorted(set(alternates)):
            problems.append(f"{area}：alternates 必须是不重复的升序列表")
        for name in alternates:
            if name not in names_of[area]:
                problems.append(f"{area}：候选名「{name}」不是这个地区任何记录的 dialectName")
        if lang_name is None:
            if not (row.get("reason") or "").strip():
                problems.append(f"{area}：保留地域名必须写明原因")
            continue
        if not isinstance(lang_name, str) or not lang_name:
            problems.append(f"{area}：langName 必须是非空字符串或 null")
            continue
        if lang_name in picked:
            problems.append(f"{area}：显示名「{lang_name}」与 {picked[lang_name]} 重复")
        picked[area] = lang_name
        for other, names in names_of.items():
            if other != area and lang_name in names:
                problems.append(f"{area}：显示名「{lang_name}」也出现在 {other} 的记录里，无法区分")

        rid = row.get("sourceRecordId")
        if rid not in catalog[area]:
            problems.append(f"{area}：{rid} 不在这个地区的编目里")
            continue
        record = records.get(rid) or {}
        source_name = row.get("sourceDialectName")
        if record.get("dialectName") != source_name:
            problems.append(f"{area}：{rid} 的 dialectName 是「{record.get('dialectName')}」，"
                            f"裁决文件写的是「{source_name}」")
        if record.get("dialectNameBasis") != row.get("basis"):
            problems.append(f"{area}：{rid} 的 dialectNameBasis 与裁决文件不一致（须逐字一致）")
        derivation = row.get("derivation")
        if derivation not in kinds:
            problems.append(f"{area}：derivation「{derivation}」不在文件列出的取值里")
        if lang_name == source_name:
            if derivation == "去括注":
                problems.append(f"{area}：名字没有括注，不应标为去括注")
        elif derivation != "去括注":
            problems.append(f"{area}：显示名与记录名不同，只能是去括注")
        elif not (isinstance(source_name, str) and source_name.startswith(lang_name + PARENTHETICAL)
                  and source_name.endswith("）") and source_name.count(PARENTHETICAL) == 1):
            problems.append(f"{area}：「{source_name}」去掉末尾括注后不是「{lang_name}」")
        if source_name in alternates:
            problems.append(f"{area}：alternates 不应包含取名的那一条")

    return problems


def main() -> None:
    problems = check()
    payload = load_names()
    rows = payload["areas"]
    named = sum(1 for row in rows.values() if row.get("langName"))
    if problems:
        for problem in problems:
            print("✗ " + problem)
        raise SystemExit(f"显示名追溯检查未通过：{len(problems)} 处")
    print(f"显示名追溯检查通过：{len(rows)} 个地区，{named} 个用语言名，"
          f"{len(rows) - named} 个保留地域名")


if __name__ == "__main__":
    main()
