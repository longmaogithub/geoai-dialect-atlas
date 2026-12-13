"""把 data/historical-ext-*.json 合并进 data/atlas-data.js 与 data/historical-lexicon.json。

用法（在仓库根目录执行）：

    python analysis/merge_historical_ext.py            # 合并并写回
    python analysis/merge_historical_ext.py --check    # 只核对，不写回

扩充文件的结构见 docs/work-order-2026-12.md 文末「附：T1 扩充数据的写入方式」。
合并是幂等的：同一条记录（按 id）或同一个来源（按 sourceId）重复出现时跳过。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import json5

ROOT = Path(__file__).resolve().parent.parent
ATLAS_JS = ROOT / "data" / "atlas-data.js"
LEXICON_JSON = ROOT / "data" / "historical-lexicon.json"
PREFIX = "window.ATLAS_DATA = "


def load_atlas() -> tuple[str, dict]:
    """返回 (文件头注释, ATLAS_DATA 对象)。atlas-data.js 是 JS 对象字面量，用 json5 解析。"""
    text = ATLAS_JS.read_text(encoding="utf-8")
    index = text.index(PREFIX)
    head = text[:index]
    body = text[index + len(PREFIX):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return head, json5.loads(body)


def dump_atlas(head: str, atlas: dict) -> str:
    """以 JSON 形式写回。浏览器读的是赋值后的对象，JSON 是合法 JS。"""
    return head + PREFIX + json.dumps(atlas, ensure_ascii=False, indent=2) + ";\n"


def merge_sources(target: dict, incoming: dict) -> int:
    added = 0
    for key, value in incoming.items():
        if key not in target:
            target[key] = value
            added += 1
    return added


def merge_records(atlas: dict, records: list[dict]) -> tuple[int, int]:
    """按 record["era"] 归入对应时期；id 已存在则跳过。"""
    eras = {era["id"]: era for era in atlas["eras"]}
    added = skipped = 0
    for record in records:
        era_id = record.get("era")
        era = eras.get(era_id)
        if era is None:
            skipped += 1
            continue
        bucket = era.setdefault("records", [])
        existing = {item.get("id") for item in bucket}
        if record.get("id") in existing:
            skipped += 1
            continue
        clean = {key: value for key, value in record.items() if key != "era"}
        bucket.append(clean)
        added += 1
    return added, skipped


def merge_lexicon(lexicon: dict, incoming: dict) -> dict:
    stats = {"sources": 0, "places": 0, "passages": 0}
    stats["sources"] = merge_sources(lexicon.setdefault("sources", {}), incoming.get("sources", {}))
    stats["places"] = merge_sources(lexicon.setdefault("places", {}), incoming.get("places", {}))

    passages = lexicon.setdefault("passages", [])
    seen = {(item.get("source"), item.get("quote")) for item in passages}
    for passage in incoming.get("passages", []):
        key = (passage.get("source"), passage.get("quote"))
        if key in seen:
            continue
        passages.append(passage)
        seen.add(key)
        stats["passages"] += 1
    return stats


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="只核对，不写回")
    args = parser.parse_args()

    ext_files = sorted((ROOT / "data").glob("historical-ext-*.json"))
    if not ext_files:
        print("没有找到 data/historical-ext-*.json")
        return 0

    head, atlas = load_atlas()
    lexicon = json.loads(LEXICON_JSON.read_text(encoding="utf-8"))

    totals = {"sources": 0, "records": 0, "skipped": 0, "lex_sources": 0, "lex_places": 0, "lex_passages": 0}
    for path in ext_files:
        data = json.loads(path.read_text(encoding="utf-8"))
        totals["sources"] += merge_sources(atlas.setdefault("sources", {}), data.get("sources", {}))
        added, skipped = merge_records(atlas, data.get("records", []))
        totals["records"] += added
        totals["skipped"] += skipped
        stats = merge_lexicon(lexicon, data.get("lexicon", {}))
        totals["lex_sources"] += stats["sources"]
        totals["lex_places"] += stats["places"]
        totals["lex_passages"] += stats["passages"]
        print(f"{path.name}: 要素 +{added}（跳过 {skipped}），词例引文 +{stats['passages']}")

    counts = {era["id"]: len(era.get("records", [])) for era in atlas["eras"]}
    words = sum(len(p.get("words", [])) for p in lexicon.get("passages", []))
    print(f"合并后：地图来源 {len(atlas['sources'])} 个，各时期要素 {counts}，文献引文 {len(lexicon['passages'])} 段、词例 {words} 条")

    if args.check:
        return 0

    ATLAS_JS.write_text(dump_atlas(head, atlas), encoding="utf-8")
    LEXICON_JSON.write_text(json.dumps(lexicon, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("已写回 data/atlas-data.js 与 data/historical-lexicon.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
