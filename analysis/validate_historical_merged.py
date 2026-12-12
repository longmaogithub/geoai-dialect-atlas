# -*- coding: utf-8 -*-
"""校验合并后的历史数据是否达到工单 T1 的指标，并复核词形与引文。

``analysis/validate_historical_ext*.py`` 是**合并前**的校验：它们要求扩充文件里的
id 不与既有条目冲突，所以合并之后再跑必然报「已存在」。本脚本面向合并后的最终状态，
用来回答两个问题：历史四期的数据量是否达标，以及每条词例是否仍能回查到引文。

检查项：

1. ``data/atlas-data.js`` 每期要素 >= 12 条，其中精度为城址级 / 县级 / 乡镇级
   且 kind 为 site 或 region 的 >= 5 条。
2. ``data/historical-lexicon.json`` 每期文献词例 >= 15 条。
3. 每条要素的必填字段齐全、坐标在 WGS84 中国范围内、来源可解析且链接为 https。
4. 每条词例的词形能回查到引文原串（与 ``build_lexicon.quote_span`` 同一条规则：
   先按原串比对，繁简差异按 OpenCC 归一后再比对），anchor 是引文的逐字片段，
   historyId 指向已登记的历史区域。

用法（仓库根目录）::

    python analysis/validate_historical_merged.py
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

import json5

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "analysis"))

import build_lexicon  # noqa: E402  与导入脚本共用同一条「词形见于引文」规则

ATLAS = ROOT / "data" / "atlas-data.js"
LEXICON = ROOT / "data" / "historical-lexicon.json"
PREFIX = "window.ATLAS_DATA = "

ERA_KEYS = {"han": "汉代", "weijin": "魏晋南北朝", "song": "宋代", "mingqing": "明清"}
ERA_BY_NAME = {name: key for key, name in ERA_KEYS.items()}
KINDS = {"region", "site", "contact", "migration", "unlocated"}
PRECISE = {"城址级", "县级", "乡镇级"}
LAT_RANGE = (3.0, 54.0)
LON_RANGE = (73.0, 136.0)

errors: list[str] = []


def err(message: str) -> None:
    errors.append(message)


def load_atlas() -> dict:
    text = ATLAS.read_text(encoding="utf-8")
    body = text[text.index(PREFIX) + len(PREFIX):].strip().rstrip(";")
    return json5.loads(body)


def check_point(point, where: str) -> None:
    if not (isinstance(point, (list, tuple)) and len(point) == 2):
        err(f"{where}: 点坐标应为 [纬度, 经度]")
        return
    lat, lon = point
    if not (isinstance(lat, (int, float)) and isinstance(lon, (int, float))):
        err(f"{where}: 坐标必须是数字")
        return
    if not LAT_RANGE[0] <= lat <= LAT_RANGE[1]:
        err(f"{where}: 纬度 {lat} 超出中国范围")
    if not LON_RANGE[0] <= lon <= LON_RANGE[1]:
        err(f"{where}: 经度 {lon} 超出中国范围")


def check_coords(coords, where: str) -> None:
    if not isinstance(coords, list) or not coords:
        err(f"{where}: coordinates 应为非空数组")
        return
    if isinstance(coords[0], (int, float)):
        check_point(coords, where)
        return
    for index, point in enumerate(coords):
        check_point(point, f"{where} 第 {index + 1} 点")


def main() -> int:
    atlas = load_atlas()
    lexicon = json.loads(LEXICON.read_text(encoding="utf-8"))
    variants = build_lexicon.load_variant_map()

    counts = {era: {"records": 0, "precise": 0, "words": 0} for era in ERA_KEYS}
    sources = atlas.get("sources", {})
    record_ids: set[str] = set()

    for era in atlas.get("eras", []):
        era_id = era.get("id")
        if era_id not in counts:
            continue
        for record in era.get("records", []):
            rid = record.get("id", "(缺 id)")
            where = f"{era_id}/{rid}"
            if rid in record_ids:
                err(f"{where}: 记录 id 重复")
            record_ids.add(rid)
            if record.get("kind") not in KINDS:
                err(f"{where}: kind 取值异常 {record.get('kind')!r}")
            for key in ("name", "original", "date", "precision", "basis"):
                if not record.get(key):
                    err(f"{where}: 缺少 {key}")
            if len(str(record.get("basis", ""))) < 12:
                err(f"{where}: basis 过短，未写清释地依据")
            if not record.get("sources"):
                err(f"{where}: 缺少来源")
            for sid in record.get("sources", []):
                value = sources.get(sid)
                if not (isinstance(value, list) and len(value) == 2 and str(value[1]).startswith("https://")):
                    err(f"{where}: 来源 {sid} 未登记或链接不是 https")
            if record.get("kind") == "unlocated":
                if "coordinates" in record:
                    err(f"{where}: unlocated 不应带坐标")
            elif "coordinates" not in record:
                err(f"{where}: 缺少 coordinates")
            else:
                check_coords(record["coordinates"], where)
            if record.get("kind") in ("contact", "migration") and not record.get("direction"):
                err(f"{where}: contact / migration 缺少 direction")
            counts[era_id]["records"] += 1
            if record.get("precision") in PRECISE and record.get("kind") in ("site", "region"):
                counts[era_id]["precise"] += 1

    lex_sources = lexicon.get("sources", {})
    places = lexicon.get("places", {})
    for key, source in lex_sources.items():
        for field in ("name", "locator", "edition", "url"):
            if not source.get(field):
                err(f"lexicon.sources[{key}] 缺少 {field}")
        if not str(source.get("url", "")).startswith("https://"):
            err(f"lexicon.sources[{key}] 链接不是 https")
    for key, place in places.items():
        for field in ("name", "nameUpstream", "precision"):
            if not place.get(field):
                err(f"lexicon.places[{key}] 缺少 {field}")
        if {"longitude", "latitude", "coordinates"} & place.keys():
            err(f"lexicon.places[{key}] 不应带坐标")

    seen_words: set[str] = set()
    for index, passage in enumerate(lexicon.get("passages", [])):
        where = f"passages[{index}]({passage.get('source')})"
        era_id = ERA_BY_NAME.get(passage.get("era"))
        if era_id is None:
            err(f"{where}: 时期 {passage.get('era')!r} 不在历史四期内")
            continue
        quote = passage.get("quote", "")
        if passage.get("source") not in lex_sources:
            err(f"{where}: 来源未登记")
        if not passage.get("date") or not quote:
            err(f"{where}: 缺少 date 或 quote")
        anchor = passage.get("anchor", "")
        if anchor and anchor not in quote:
            err(f"{where}: anchor 不是引文的逐字片段")
        for word in passage.get("words", []):
            wid = word.get("id", "(缺 id)")
            tag = f"{where}.word({wid})"
            if wid in seen_words:
                err(f"{tag}: 词例 id 重复")
            seen_words.add(wid)
            for key in ("concept", "form", "historyId"):
                if not word.get(key):
                    err(f"{tag}: 缺少 {key}")
            if word.get("historyId") not in places:
                err(f"{tag}: historyId {word.get('historyId')} 未登记")
            if not build_lexicon.quote_span(word.get("form", ""), quote, variants):
                err(f"{tag}: 词形 {word.get('form')!r} 未见于引文")
            counts[era_id]["words"] += 1

    for era_id, name in ERA_KEYS.items():
        count = counts[era_id]
        if count["records"] < 12:
            err(f"{name} 要素只有 {count['records']} 条，少于目标 12 条")
        if count["precise"] < 5:
            err(f"{name} 可定位到县级或更精确的城址/聚落只有 {count['precise']} 条，少于目标 5 条")
        if count["words"] < 15:
            err(f"{name} 文献词例只有 {count['words']} 条，少于目标 15 条")

    if errors:
        for message in errors:
            print(f"错误: {message}")
        print(f"\n校验未通过，共 {len(errors)} 处错误。")
        return 1

    print("校验通过。")
    for era_id, name in ERA_KEYS.items():
        count = counts[era_id]
        print(f"  {name}：要素 {count['records']} 条（其中县级或更精确 {count['precise']} 条），词例 {count['words']} 条")
    print(f"  地图来源 {len(sources)} 个，文献来源 {len(lex_sources)} 个，历史区域 {len(places)} 个，词例 {len(seen_words)} 条")
    return 0


if __name__ == "__main__":
    sys.exit(main())
