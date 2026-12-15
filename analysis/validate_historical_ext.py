#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""校验 data/historical-ext-han-weijin.json。

用法（在仓库根目录）：
    python analysis/validate_historical_ext.py
    python analysis/validate_historical_ext.py data/historical-ext-han-weijin.json

检查项：
1. 顶层结构与 docs/work-order-2026-12.md 附「T1 扩充数据的写入方式」一致。
2. records[].sources / lexicon.passages[].source 均能在对应 sources 表中解析。
3. lexicon.passages[].words[].historyId 能在 lexicon.places 或既有
   data/historical-lexicon.json 的 places 中解析。
4. lexicon.places 的每个键都对应本文件的一条 record；site / region /
   unlocated 的 placeId 等于 lexicon.places[id].name；contact / migration
   不写 placeId。
5. 坐标：点为 [纬度, 经度]，面为 [[纬度, 经度], ...]，取值在 WGS84 范围内；
   unlocated 不带坐标；contact / migration 必带 direction。
6. id 不与 data/atlas-data.js、data/historical-lexicon.json 已有条目冲突，
   文件内部不重复。
7. 词形必须能回查到引文原串（与 analysis/build_lexicon.py 同一条规则：
   先按原串比对，繁简差异按 OpenCC 归一后再比对）；anchor 必须是引文的
   逐字片段，因为它用于原文网页的文本片段高亮。
8. 每个时期的要素数、精确可定位数、词条数是否达到工单指标。

退出码 0 表示通过，1 表示有错误。
"""

import json
import os
import re
import sys
from collections import Counter

sys.stdout.reconfigure(encoding="utf-8")

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "analysis"))
import build_lexicon  # noqa: E402  与导入脚本共用同一条「词形见于引文」规则

DEFAULT = os.path.join(ROOT, "data", "historical-ext-han-weijin.json")
ATLAS = os.path.join(ROOT, "data", "atlas-data.js")
LEXICON = os.path.join(ROOT, "data", "historical-lexicon.json")

ERA_LABEL = {"han": "汉代", "weijin": "魏晋南北朝"}
KINDS = {"region", "site", "contact", "migration", "unlocated"}
PRECISE = {"城址级", "县级", "乡镇级"}
TARGET_FEATURES = 12
TARGET_PRECISE = 5
TARGET_WORDS = 15

errors = []
warnings = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def parse_atlas_ids(text):
    """从 data/atlas-data.js 的文本里取出已有的记录 id 与来源 id。

    现在的 atlas-data.js 是 `window.ATLAS_DATA = {…}` 的 JSON 文本（键带引号），
    旧的两条正则（`id: "…"` 与四空格缩进的 `key: [`）已经匹配不到任何东西，
    会让「与 atlas-data.js 冲突」的检查静默失效。这里先剥掉前缀注释、
    `window.ATLAS_DATA = ` 与结尾分号后按 JSON 解析；解析失败才回退到旧正则。
    """
    m = re.search(r"window\.ATLAS_DATA\s*=\s*", text)
    if m:
        payload = text[m.end():].strip()
        if payload.endswith(";"):
            payload = payload[:-1].strip()
        try:
            data = json.loads(payload)
        except ValueError:
            data = None
        if isinstance(data, dict):
            rec_ids = set()
            for era in data.get("eras") or []:
                if not isinstance(era, dict):
                    continue
                for r in era.get("records") or []:
                    if isinstance(r, dict) and r.get("id"):
                        rec_ids.add(r["id"])
            sources = data.get("sources")
            src_ids = set(sources) if isinstance(sources, dict) else set()
            return rec_ids, src_ids
    print("提示: data/atlas-data.js 不是 window.ATLAS_DATA 的 JSON 文本，"
          "回退到旧格式正则解析（结果可能为空）")
    rec_ids = set(re.findall(r'\bid:\s*"([^"]+)"', text))
    src_ids = set(re.findall(r"^\s{4}([A-Za-z0-9_]+):\s*\[", text, re.M))
    return rec_ids, src_ids


def load_existing():
    rec_ids, src_ids = set(), set()
    if os.path.exists(ATLAS):
        text = open(ATLAS, encoding="utf-8").read()
        rec_ids, src_ids = parse_atlas_ids(text)
        print("data/atlas-data.js: 已解析记录 id %d 个、来源 id %d 个"
              % (len(rec_ids), len(src_ids)))
    lex_places, lex_sources, word_ids = set(), set(), set()
    if os.path.exists(LEXICON):
        lex = json.load(open(LEXICON, encoding="utf-8"))
        lex_places = set(lex.get("places", {}))
        lex_sources = set(lex.get("sources", {}))
        word_ids = {w["id"] for p in lex.get("passages", []) for w in p.get("words", [])}
    return rec_ids, src_ids, lex_places, lex_sources, word_ids


def check_coord(c, rid, kind=None):
    if not isinstance(c, list) or not c:
        return err("%s: coordinates 必须是非空数组" % rid)
    if isinstance(c[0], (int, float)):
        if len(c) != 2:
            return err("%s: 点坐标必须是 [纬度, 经度]" % rid)
        pts = [c]
    else:
        pts = c
        # region / site 用面表示，contact / migration 允许用两点连线示意
        if len(pts) < 3 and kind in ("region", "site"):
            warn("%s: 面坐标少于 3 个顶点" % rid)
    for pt in pts:
        if not (isinstance(pt, list) and len(pt) == 2
                and all(isinstance(v, (int, float)) for v in pt)):
            return err("%s: 坐标点格式错误 %r" % (rid, pt))
        lat, lon = pt
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            err("%s: 坐标越界 %r" % (rid, pt))


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else DEFAULT
    data = json.load(open(path, encoding="utf-8"))
    rec_ids, src_ids, lex_places, lex_sources, word_ids = load_existing()

    # ---- 顶层结构
    for key in ("eras", "sources", "records", "lexicon"):
        if key not in data:
            err("缺少顶层字段 %s" % key)
    if errors:
        return report()
    lex = data["lexicon"]
    for key in ("sources", "places", "passages"):
        if key not in lex:
            err("缺少 lexicon.%s" % key)
    if errors:
        return report()

    eras = data["eras"]
    for e in eras:
        if e not in ERA_LABEL:
            err("未知时期 %r" % e)

    # ---- 来源表
    for sid, val in data["sources"].items():
        if not (isinstance(val, list) and len(val) == 2 and all(isinstance(x, str) for x in val)):
            err("sources[%s] 必须是 [文献名与卷次, 可访问链接]" % sid)
    for sid in set(data["sources"]) & src_ids:
        err("sources[%s] 与 data/atlas-data.js 已有来源 id 冲突" % sid)
    for sid in set(lex["sources"]) & lex_sources:
        err("lexicon.sources[%s] 与 data/historical-lexicon.json 已有来源 id 冲突" % sid)
    for sid, val in lex["sources"].items():
        for key in ("name", "locator", "edition", "url"):
            if key not in val:
                err("lexicon.sources[%s] 缺少 %s" % (sid, key))

    # ---- records
    seen = Counter()
    by_id = {}
    for r in data["records"]:
        rid = r.get("id", "<无 id>")
        seen[rid] += 1
        by_id[rid] = r
        for key in ("era", "id", "kind", "name", "original", "date",
                    "precision", "sources", "basis"):
            if key not in r:
                err("%s: 缺少字段 %s" % (rid, key))
        if r.get("era") not in eras:
            err("%s: era %r 不在顶层 eras 中" % (rid, r.get("era")))
        if r.get("kind") not in KINDS:
            err("%s: 未知 kind %r" % (rid, r.get("kind")))
        if not r.get("sources"):
            err("%s: sources 为空" % rid)
        for sid in r.get("sources", []):
            if sid not in data["sources"]:
                err("%s: 来源 %s 未在 sources 中声明" % (rid, sid))
        if not str(r.get("basis", "")).strip():
            err("%s: basis 为空" % rid)
        kind = r.get("kind")
        if kind == "unlocated":
            if "coordinates" in r:
                err("%s: unlocated 不应带坐标" % rid)
        else:
            if "coordinates" not in r:
                err("%s: 缺少坐标" % rid)
            else:
                check_coord(r["coordinates"], rid, kind)
        if kind in ("contact", "migration"):
            if not r.get("direction"):
                err("%s: %s 缺少 direction" % (rid, kind))
            if "placeId" in r:
                err("%s: %s 不应写 placeId" % (rid, kind))
        elif "direction" in r:
            err("%s: %s 不应写 direction" % (rid, kind))

    for rid, n in seen.items():
        if n > 1:
            err("record id 重复：%s（%d 次）" % (rid, n))
    for rid in set(by_id) & rec_ids:
        err("record id 与 data/atlas-data.js 冲突：%s" % rid)

    # ---- lexicon.places 与 records 的对应
    places = lex["places"]
    for pid, pval in places.items():
        if pid not in by_id:
            err("lexicon.places[%s] 在 records 中没有对应条目" % pid)
        for key in ("name", "nameUpstream", "precision"):
            if key not in pval:
                err("lexicon.places[%s] 缺少 %s" % (pid, key))
    for pid in set(places) & lex_places:
        err("lexicon.places[%s] 与 data/historical-lexicon.json 冲突" % pid)
    for r in data["records"]:
        if r.get("kind") in ("site", "region", "unlocated"):
            rid = r["id"]
            if rid not in places:
                err("%s: 缺少 lexicon.places 条目" % rid)
            elif r.get("placeId") != places[rid]["name"]:
                err("%s: placeId %r 与 lexicon.places[%s].name %r 不一致"
                    % (rid, r.get("placeId"), rid, places[rid]["name"]))

    # ---- passages / words
    variants = build_lexicon.load_variant_map()
    wseen = Counter()
    for i, p in enumerate(lex["passages"]):
        tag = "passages[%d]" % i
        for key in ("source", "era", "date", "quote", "words"):
            if key not in p:
                err("%s: 缺少字段 %s" % (tag, key))
        if p.get("source") not in lex["sources"]:
            err("%s: 来源 %s 未在 lexicon.sources 中声明" % (tag, p.get("source")))
        if p.get("era") not in ERA_LABEL.values():
            err("%s: 未知 era %r" % (tag, p.get("era")))
        if not p.get("words"):
            err("%s: words 为空" % tag)
        anchor = p.get("anchor", "")
        if anchor and anchor not in p.get("quote", ""):
            err("%s: anchor 不是引文的逐字片段" % tag)
        for w in p.get("words", []):
            wid = w.get("id", "<无 id>")
            wseen[wid] += 1
            for key in ("id", "concept", "form", "historyId"):
                if key not in w:
                    err("%s / %s: 缺少字段 %s" % (tag, wid, key))
            hid = w.get("historyId")
            if hid not in places and hid not in lex_places:
                err("%s / %s: historyId %s 无法解析" % (tag, wid, hid))
            if not build_lexicon.quote_span(w.get("form", ""), p.get("quote", ""), variants):
                err("%s / %s: 词形 %r 未见于引文" % (tag, wid, w.get("form")))
    for wid, n in wseen.items():
        if n > 1:
            err("word id 重复：%s（%d 次）" % (wid, n))
    for wid in set(wseen) & word_ids:
        err("word id 与 data/historical-lexicon.json 冲突：%s" % wid)

    # ---- 指标
    stats = []
    for e in eras:
        label = ERA_LABEL[e]
        rs = [r for r in data["records"] if r.get("era") == e]
        precise = [r for r in rs if r.get("precision") in PRECISE]
        ps = [p for p in lex["passages"] if p.get("era") == label]
        words = sum(len(p.get("words", [])) for p in ps)
        kinds = Counter(r.get("kind") for r in rs)
        stats.append((e, len(rs), len(precise), len(ps), words, kinds))
        if len(rs) < TARGET_FEATURES:
            err("%s: 要素数 %d 少于指标 %d" % (label, len(rs), TARGET_FEATURES))
        if len(precise) < TARGET_PRECISE:
            err("%s: 精确可定位数 %d 少于指标 %d" % (label, len(precise), TARGET_PRECISE))
        if words < TARGET_WORDS:
            err("%s: 词条数 %d 少于指标 %d" % (label, words, TARGET_WORDS))

    return report(stats)


def report(stats=None):
    if stats:
        print("== 统计 ==")
        for e, n, precise, npass, nwords, kinds in stats:
            print("  %-7s 要素 %d（精确可定位 %d） 词条 %d 段 / %d 词  %s"
                  % (ERA_LABEL[e], n, precise, npass, nwords, dict(kinds)))
    for w in warnings:
        print("警告: " + w)
    if errors:
        print("== 错误 %d 项 ==" % len(errors))
        for e in errors:
            print("  " + e)
        return 1
    print("校验通过。")
    return 0


if __name__ == "__main__":
    sys.exit(main())
