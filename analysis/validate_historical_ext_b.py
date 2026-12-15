# -*- coding: utf-8 -*-
"""校验 data/historical-ext-song-mingqing.json（宋、明清两期扩充）。

用法：
    python analysis/validate_historical_ext_b.py
    python analysis/validate_historical_ext_b.py --file path/to/file.json

检查项：
  1. JSON 可解析，eras 为 ["song", "mingqing"]。
  2. records：必填字段、kind 与 precision 取值、坐标格式与范围、
     unlocated 不带坐标、contact / migration 必带 direction。
  3. records[].sources 与 lexicon.sources / lexicon.passages[].source 均能在
     本文件 sources（或 lexicon.sources）中找到。
  4. id、词例 id 不与 data/atlas-data.js、data/historical-lexicon.json 冲突，
     也不在本文件内重复。
  5. words[].historyId 必须指向本文件 records 或既有历史要素。
  6. 词形必须能回查到引文原串（与 analysis/build_lexicon.py 同一条规则：
     先按原串比对，繁简差异按 OpenCC 归一后再比对）；anchor 必须是引文的
     逐字片段，因为它用于原文网页的文本片段高亮。
  7. 数量目标：每期要素 >= 12、其中可定位到县级或更精确的城址/聚落 >= 5、
     文献词例 >= 15。
"""
import contextlib
import io
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "analysis"))
import build_lexicon  # noqa: E402  与导入脚本共用同一条「词形见于引文」规则
from validate_historical_ext import parse_atlas_ids  # noqa: E402  共用 atlas-data.js 的解析口径

EXT = os.path.join(ROOT, "data", "historical-ext-song-mingqing.json")
ATLAS = os.path.join(ROOT, "data", "atlas-data.js")
LEX = os.path.join(ROOT, "data", "historical-lexicon.json")

KINDS = {"region", "site", "contact", "migration", "unlocated"}
PRECISIONS = {"城址级", "县级", "乡镇级", "跨地域示意", "范围待考"}
# 工单列出的五类之外，data/atlas-data.js 既有记录还用了若干描述性精度值
# （如“城域接触示意”“起讫地域示意”）。合并时两套并存，故一并接受。
PRECISIONS_EXTRA = {
    "区域示意", "跨流域示意", "流域方位示意", "府县一带示意", "地域示意",
    "城域接触示意", "聚居地带示意", "接触背景示意", "接触地带示意",
    "起讫地域示意", "起讫城市示意",
}
ERA_KEYS = {"song": "宋代", "mingqing": "明清"}
PRECISE = {"城址级", "县级", "乡镇级"}
LAT_RANGE = (3.0, 54.0)
LON_RANGE = (73.0, 136.0)

errors = []
warnings = []


def err(msg):
    errors.append(msg)


def warn(msg):
    warnings.append(msg)


def check_point(pt, where):
    if not (isinstance(pt, (list, tuple)) and len(pt) == 2):
        err("%s: 点坐标应为 [纬度, 经度]" % where)
        return
    lat, lon = pt
    if not (isinstance(lat, (int, float)) and isinstance(lon, (int, float))):
        err("%s: 坐标必须是数字" % where)
        return
    if not (LAT_RANGE[0] <= lat <= LAT_RANGE[1]):
        err("%s: 纬度 %.4f 超出中国范围" % (where, lat))
    if not (LON_RANGE[0] <= lon <= LON_RANGE[1]):
        err("%s: 经度 %.4f 超出中国范围" % (where, lon))


def check_coords(coords, where):
    if not isinstance(coords, list) or not coords:
        err("%s: coordinates 应为非空数组" % where)
        return
    if isinstance(coords[0], (int, float)):
        check_point(coords, where)
        return
    for i, pt in enumerate(coords):
        check_point(pt, "%s[%d]" % (where, i))
    # 面需要闭合或至少三个点
    if len(coords) < 2:
        err("%s: 线或面至少需要两个点" % where)


def existing_ids():
    """从既有数据里取出历史要素 id 与词例 id。

    data/atlas-data.js 现在是 `window.ATLAS_DATA = {…}` 的 JSON 文本（键带引号），
    旧的 `id: "…"` 正则匹配不到任何东西，会让「与 atlas-data.js 冲突」的检查
    静默失效。这里直接复用 validate_historical_ext.parse_atlas_ids 的 JSON 解析
    口径：记录 id 取 eras[].records[].id，不再按前缀过滤。
    """
    rec_ids = set()
    if os.path.exists(ATLAS):
        txt = open(ATLAS, encoding="utf-8").read()
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            rec_ids, _src_ids = parse_atlas_ids(txt)
        if buf.getvalue():
            # parse_atlas_ids 回退到旧格式正则时会打印提示，原样转出以免被吞掉
            print(buf.getvalue().rstrip())
        else:
            print("data/atlas-data.js: 已解析记录 id %d 个" % len(rec_ids))
    word_ids = set()
    if os.path.exists(LEX):
        lex = json.load(open(LEX, encoding="utf-8"))
        for p in lex.get("passages", []):
            for w in p.get("words", []):
                word_ids.add(w["id"])
    return rec_ids, word_ids


def main():
    path = EXT
    if len(sys.argv) > 2 and sys.argv[1] == "--file":
        path = sys.argv[2]
    if not os.path.exists(path):
        print("缺少文件: %s" % path)
        return 2
    try:
        data = json.load(open(path, encoding="utf-8"))
    except Exception as e:
        print("JSON 解析失败: %s" % e)
        return 2

    if data.get("eras") != ["song", "mingqing"]:
        err("eras 应为 [\"song\", \"mingqing\"]，实际为 %r" % data.get("eras"))

    top_sources = set(data.get("sources", {}).keys())
    lex = data.get("lexicon", {})
    lex_source_objs = lex.get("sources", {})
    lex_sources = set(lex_source_objs.keys())
    for sid, val in data.get("sources", {}).items():
        if not (isinstance(val, list) and len(val) == 2 and all(isinstance(x, str) and x for x in val)):
            err("sources[%s] 应为 [文献名与卷次, 可访问链接]" % sid)
        elif not re.match(r"^https?://", val[1]):
            err("sources[%s] 的链接应以 http(s) 开头" % sid)
    for sid, obj in lex_source_objs.items():
        for k in ("name", "locator", "edition", "url"):
            if not obj.get(k):
                err("lexicon.sources[%s] 缺少 %s" % (sid, k))
        if sid not in top_sources:
            warn("lexicon.sources[%s] 未在顶层 sources 中登记" % sid)

    old_rec_ids, old_word_ids = existing_ids()
    seen_rec = set()
    counts = {e: {"records": 0, "precise": 0, "words": 0} for e in ERA_KEYS}

    for i, r in enumerate(data.get("records", [])):
        where = "records[%d](%s)" % (i, r.get("id"))
        for k in ("era", "id", "kind", "name", "original", "date", "precision", "sources", "basis"):
            if k not in r or r[k] in (None, "", []):
                err("%s 缺少必填字段 %s" % (where, k))
        if r.get("era") not in ERA_KEYS:
            err("%s: era 取值非法 %r" % (where, r.get("era")))
            continue
        if r.get("kind") not in KINDS:
            err("%s: kind 取值非法 %r" % (where, r.get("kind")))
        if r.get("precision") not in PRECISIONS and r.get("precision") not in PRECISIONS_EXTRA:
            err("%s: precision 取值非法 %r" % (where, r.get("precision")))
        if len(str(r.get("basis", ""))) < 12:
            err("%s: basis 过短，未写清释地依据" % where)
        rid = r.get("id")
        if rid in seen_rec:
            err("%s: id 在本文件内重复" % where)
        if rid in old_rec_ids:
            err("%s: id 与 data/atlas-data.js 既有记录冲突" % where)
        seen_rec.add(rid)
        for sid in r.get("sources", []):
            if sid not in top_sources:
                err("%s: 来源键 %s 未在 sources 中登记" % (where, sid))
        if r.get("kind") == "unlocated":
            if "coordinates" in r:
                err("%s: unlocated 不应带坐标" % where)
        else:
            if "coordinates" not in r:
                err("%s: 非 unlocated 记录缺少 coordinates" % where)
            else:
                check_coords(r["coordinates"], where)
        if r.get("kind") in ("contact", "migration") and not r.get("direction"):
            err("%s: contact / migration 缺少 direction" % where)
        counts[r["era"]]["records"] += 1
        if r.get("precision") in PRECISE and r.get("kind") in ("site", "region"):
            counts[r["era"]]["precise"] += 1

    places = lex.get("places", {})
    variants = build_lexicon.load_variant_map()
    seen_word = set()
    for pi, p in enumerate(lex.get("passages", [])):
        where = "passages[%d](%s)" % (pi, p.get("source"))
        for k in ("source", "era", "date", "quote", "words"):
            if k not in p or p[k] in (None, "", []):
                err("%s 缺少必填字段 %s" % (where, k))
        if p.get("source") not in lex_sources:
            err("%s: 来源键未在 lexicon.sources 中登记" % where)
        if p.get("source") not in top_sources:
            err("%s: 来源键未在顶层 sources 中登记" % where)
        if p.get("era") not in ("宋代", "明清"):
            err("%s: era 取值非法 %r" % (where, p.get("era")))
        else:
            counts[{"宋代": "song", "明清": "mingqing"}[p["era"]]]["words"] += len(p.get("words", []))
        anchor = p.get("anchor", "")
        if anchor and anchor not in p.get("quote", ""):
            err("%s: anchor 不是引文的逐字片段" % where)
        for w in p.get("words", []):
            ww = "%s.word(%s)" % (where, w.get("id"))
            for k in ("id", "concept", "form", "historyId"):
                if not w.get(k):
                    err("%s 缺少必填字段 %s" % (ww, k))
            if w.get("id") in seen_word:
                err("%s: 词例 id 在本文件内重复" % ww)
            if w.get("id") in old_word_ids:
                err("%s: 词例 id 与 data/historical-lexicon.json 冲突" % ww)
            seen_word.add(w.get("id"))
            hid = w.get("historyId")
            if hid not in seen_rec and hid not in old_rec_ids:
                err("%s: historyId %s 既不在本文件 records 中，也不是既有历史要素" % (ww, hid))
            if hid in places and hid in old_rec_ids:
                err("%s: lexicon.places 不应重写既有要素 %s" % (ww, hid))
            if not build_lexicon.quote_span(w.get("form", ""), p.get("quote", ""), variants):
                err("%s: 词形 %r 未见于引文" % (ww, w.get("form")))
    for hid, obj in places.items():
        if hid not in seen_rec:
            err("lexicon.places[%s] 没有对应的本文件记录" % hid)
        for k in ("name", "nameUpstream", "precision"):
            if not obj.get(k):
                err("lexicon.places[%s] 缺少 %s" % (hid, k))

    for era, cn in ERA_KEYS.items():
        c = counts[era]
        if c["records"] < 12:
            err("%s 要素只有 %d 条，少于目标 12 条" % (cn, c["records"]))
        if c["precise"] < 5:
            err("%s 可定位到县级或更精确的城址/聚落只有 %d 条，少于目标 5 条" % (cn, c["precise"]))
        if c["words"] < 15:
            err("%s 文献词例只有 %d 条，少于目标 15 条" % (cn, c["words"]))

    for w in warnings:
        print("警告: %s" % w)
    if errors:
        for e in errors:
            print("错误: %s" % e)
        print("\n校验未通过，共 %d 处错误。" % len(errors))
        return 1
    print("校验通过。")
    for era, cn in ERA_KEYS.items():
        c = counts[era]
        print("  %s：要素 %d 条（其中县级或更精确 %d 条），词例 %d 条" %
              (cn, c["records"], c["precise"], c["words"]))
    print("  来源 %d 个（顶层 sources %d，lexicon.sources %d）" %
          (len(top_sources), len(top_sources), len(lex_sources)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
