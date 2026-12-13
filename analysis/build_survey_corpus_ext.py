#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 MCPDict 固定副本的字表解析进 data/survey-corpus-ext.json。

用法（在仓库根目录执行）：

    python analysis/build_survey_corpus_ext.py            # 重新生成 data/survey-corpus-ext.json
    python analysis/build_survey_corpus_ext.py --check    # 只核对已提交产物，不写回

本脚本只读 `data/upstream/mcpdict/`（固定 commit 的字表与 `_詳情.json`）与
`data/upstream/opencc/`，把结果写进 `data/survey-corpus-ext.json`。文件里原有的
来源、调查点与词条按原样保留，本脚本只增删自己生成的那一部分：

* `sources` 里 id 以 `s-mcp-` 开头的来源（五个空白大区字表的原始出处）；
* `places` 里 id 以 `p-mcp-` 开头的调查点（22 个）；
* `records` 里 id 以 `r-mcp-` 开头的词条。

重新生成前先按前缀删掉这三部分，所以脚本是幂等的，`--check` 可以离线逐字节核对。

口径：

* 每个调查点最多取 15 条，沿用既有采集上限；按字表行序取前 15 条可解析的行。
* 首列是 `□` 或为空的行没有字形，丢弃；`解釋` 为空的行没有概念，丢弃。
* 分区标签一律保留 MCPDict 原值，写进 `notes`，不改写成仓库的 16 大区口径；
  `group` / `region` / `subregion` 按「地圖集二分區」以「－」拆开并做繁简转换。
* 新增 `atlasGroup`：把每个调查点映射到 `data/dialect-atlas.js` 的 16 个方言大区之一。
  `group` / `region` / `subregion` 与 `notes` 里的原值一律不动；只有 `TABLE_TO_ATLAS`
  点名的字表才改判，其余按 `group` 原值对齐。
* 繁简转换只用仓库内的 `data/upstream/opencc/TSCharacters.txt`，不装任何依赖。
* 概念不做归一，`concept` 就是该字的「解釋」（`~` 换成本行字头）。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
import sys
import urllib.parse
from pathlib import Path

if __package__:
    from . import build_lexicon as base
else:
    import build_lexicon as base

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
UPSTREAM = DATA / "upstream" / "mcpdict"
TABLES = UPSTREAM / "tables"
DETAIL = UPSTREAM / "_詳情.json"
MANIFEST = UPSTREAM / "manifest.json"
COUNTY_CSV = DATA / "upstream" / "language-atlas-county" / "county-records.csv"
OUTPUT = DATA / "survey-corpus-ext.json"

PIN = "d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac"
RAW = "https://raw.githubusercontent.com/osfans/MCPDict/{pin}/tools/tables/output/{name}.tsv"

SOURCE_ID = "mcpdict"
PLACE_PREFIX = "p-mcp-"
RECORD_PREFIX = "r-mcp-"
SOURCE_PREFIX = "s-mcp-"
MAX_PER_PLACE = 15
CONFIDENCE = "中"
COORD_SOURCE = "MCPDict 漢字音典「經緯度」（百度 BD-09）→ WGS84 转换"
HEADER = "#漢字\t音標\t解釋"

# 「行政區級別」到仓库 precision 枚举的完整映射；遇到没登记的取值直接报错，不猜。
LEVEL_TO_PRECISION = {
    "村級": "村", "村级": "村", "自然村級": "村", "自然村级": "村",
    "鄉級": "乡镇", "鄕級": "乡镇", "乡级": "乡镇", "鎮級": "乡镇", "镇级": "乡镇",
    "縣級": "县级", "县级": "县级", "縣級市": "县级", "县级市": "县级",
    "地級": "市级", "地级": "市级", "市級": "市级", "市级": "市级",
    "省級": "省级", "省级": "省级",
}

# 五个此前没有任何调查点的大区对应的 22 张字表，顺序即新增调查点的顺序。
REGION_TABLES = [
    "儋州白讀", "儋州文讀", "儋州南豐",
    "沅陵貴溪", "沅陵清水坪", "沅陵仰溪鋪", "沅陵渭溪客話",
    "古丈高望界", "瀘溪梁家潭", "瀘溪李家田", "瀘溪白沙", "瀘溪興隆場",
    "八所軍話", "賓陽軍話", "武鳴城廂軍話", "石臺軍話", "祁門軍話",
    "三亞邁話",
    "梧州疍家話", "昭平疍家話", "象州疍家話", "融水疍家話",
]

# MCPDict 的省 / 市 / 縣由不同人维护，按 data/upstream/language-atlas-county/county-records.csv
# 的 2023 年口径补全。脚本会核对每个非空县名确实存在于该表。
ADMIN = {
    "儋州白讀": ("海南省", "儋州市", ""),
    "儋州文讀": ("海南省", "儋州市", ""),
    "儋州南豐": ("海南省", "儋州市", ""),
    "沅陵貴溪": ("湖南省", "怀化市", "沅陵县"),
    "沅陵清水坪": ("湖南省", "怀化市", "沅陵县"),
    "沅陵仰溪鋪": ("湖南省", "怀化市", "沅陵县"),
    "沅陵渭溪客話": ("湖南省", "怀化市", "沅陵县"),
    "古丈高望界": ("湖南省", "湘西土家族苗族自治州", "古丈县"),
    "瀘溪梁家潭": ("湖南省", "湘西土家族苗族自治州", "泸溪县"),
    "瀘溪李家田": ("湖南省", "湘西土家族苗族自治州", "泸溪县"),
    "瀘溪白沙": ("湖南省", "湘西土家族苗族自治州", "泸溪县"),
    "瀘溪興隆場": ("湖南省", "湘西土家族苗族自治州", "泸溪县"),
    "八所軍話": ("海南省", "东方市", "东方市"),
    "賓陽軍話": ("广西壮族自治区", "南宁市", "宾阳县"),
    "武鳴城廂軍話": ("广西壮族自治区", "南宁市", "武鸣区"),
    "石臺軍話": ("安徽省", "池州市", "石台县"),
    "祁門軍話": ("安徽省", "黄山市", "祁门县"),
    "三亞邁話": ("海南省", "三亚市", "天涯区"),
    "梧州疍家話": ("广西壮族自治区", "梧州市", ""),
    "昭平疍家話": ("广西壮族自治区", "贺州市", "昭平县"),
    "象州疍家話": ("广西壮族自治区", "来宾市", "象州县"),
    "融水疍家話": ("广西壮族自治区", "柳州市", "融水苗族自治县"),
}

# 「字表來源」里的书名到来源 id 的映射；字表來源没有书名号时整串当书名。
SOURCE_IDS = {
    "海南儋州话语音研究": "danzhou-yuyin",
    "儋州村話": "danzhou-cunhua",
    "海南儋州南丰客家话语音研究": "danzhou-nanfeng",
    "沅陵乡话语音研究": "yuanling-xianghua",
    "湖南沅陵淸水坪乡话同音字汇": "yuanling-qingshuiping",
    "湖南沅陵“死客子”话语音研究": "yuanling-sikezi",
    "湖南沅陵渭溪话同音字汇": "yuanling-weixi",
    "湖南古丈（高望界林场）乡话同音字汇": "guzhang-gaowangjie",
    "湖南泸溪梁家潭乡话同音字汇": "luxi-liangjiatan",
    "湖南泸溪（李家田）乡话音系": "luxi-lijiatian",
    "湖南泸溪（白沙）乡话音系": "luxi-baisha",
    "湖南省泸溪县兴隆场方言语音研究": "luxi-xinglongchang",
    "广西宾阳新宾南街官话研究": "binyang-nanjie",
    "武鸣县城官话调查报告": "wuming-chengxiang",
    "语保工程采录展示平台": "yubao-pingtai",
    "祁门军话语音研究": "qimen-junhua",
    "海南省三亚市迈话音系": "sanya-maihua-yinxi",
    "三亚迈话调查报告": "sanya-maihua-baogao",
    "梧州疍家话语音语法研究": "wuzhou-danjia",
    "贺州昭平疍家话研究": "zhaoping-danjia",
    "广西象州县疍家话同音字汇": "xiangzhou-danjia",
    "广西融水疍家话音系": "rongshui-danjia",
}
# 「自製」是 MCPDict 维护者自己整理的字表，没有可引的原著，不建来源。
NO_SOURCE_TITLES = {"自製"}

TITLE_RE = re.compile(r"《([^》]+)》")
NOTES_NAME_RE = re.compile(r"MCPDict 簡稱=([^；]*)")
ATLAS_PATH = DATA / "dialect-atlas.js"

# `group` 原值 → 仓库 16 大区。没被 TABLE_TO_ATLAS 点名的调查点一律走这张表；
# 遇到没登记的取值直接报错，不猜。「西南官话」是区级值，按大区口径归到「官话」。
GROUP_TO_ATLAS = {
    "官话": "官话", "西南官话": "官话", "晋语": "晋语", "吴语": "吴语",
    "徽语": "徽语", "赣语": "赣语", "湘语": "湘语", "闽语": "闽语",
    "粤语": "粤语", "客家话": "客家话", "平话和土话": "平话和土话", "乡话": "乡话",
}

# 按 MCPDict「簡稱」改判到仓库 16 大区的字表，只写进 atlasGroup。
# 依据：字表名与「字表來源」所引原著题名直接写明该方言，而 MCPDict 的「地圖集二分區」
# 把它们挂在别的大区下面（軍話挂在官話／西南官話，疍家話挂在粤語／平話和土話，
# 邁話与儋州白讀挂在粤語－不分類，儋州文讀挂在官話－方言島）。
# 「儋州南豐」不在表内：所引《海南儋州南丰客家话语音研究》写明是客家话，按 group 原值留在客家话。
TABLE_TO_ATLAS = {
    "儋州白讀": "儋州话",      # 《海南儋州话语音研究》《儋州村話》；音典分區=嶺南－瓊崖－儋州
    "儋州文讀": "儋州话",      # 《海南儋州话语音研究》的文读层，与白读同书同地
    "八所軍話": "军话",
    "賓陽軍話": "军话",        # group 原值为区级「西南官话」
    "武鳴城廂軍話": "军话",    # group 原值为区级「西南官话」
    "石臺軍話": "军话",
    "祁門軍話": "军话",
    "三亞邁話": "迈话",
    "梧州疍家話": "疍家话",
    "昭平疍家話": "疍家话",
    "象州疍家話": "疍家话",
    "融水疍家話": "疍家话",
}


def fail(message: str) -> None:
    raise SystemExit(f"[survey-corpus-ext] {message}")


def atlas_group_names() -> set[str]:
    """`data/dialect-atlas.js` 的 16 个方言大区名；图例与大区节点必须一致。"""
    text = ATLAS_PATH.read_text(encoding="utf-8")
    atlas = json.loads(text.split("=", 1)[1].strip().rstrip(";"))
    nodes = {node["name"] for node in atlas["nodes"] if node["level"] == "group"}
    legend = {item["name"] for item in atlas["meta"]["legend"]}
    if nodes != legend:
        fail(f"dialect-atlas.js 的图例与大区节点不一致：{sorted(nodes ^ legend)}")
    return nodes


def atlas_group(place: dict) -> str:
    """调查点 → 仓库 16 大区之一；先看 MCPDict 簡稱的改判表，再看 group 原值。"""
    match = NOTES_NAME_RE.search(place.get("notes", ""))
    table = match.group(1) if match else ""
    if table in TABLE_TO_ATLAS:
        return TABLE_TO_ATLAS[table]
    group = place.get("group", "")
    if group not in GROUP_TO_ATLAS:
        fail(f"{place['id']}: group {group!r} 没有登记 16 大区映射")
    return GROUP_TO_ATLAS[group]


def with_atlas_group(place: dict) -> dict:
    """把 atlasGroup 写在 subregion 之后；已存在时只更新取值，字段顺序不变。"""
    value = atlas_group(place)
    if "atlasGroup" in place:
        return {**place, "atlasGroup": value}
    out: dict = {}
    for key, item in place.items():
        out[key] = item
        if key == "subregion":
            out["atlasGroup"] = value
    if "atlasGroup" not in out:
        out["atlasGroup"] = value
    return out


def to_simplified(text: str, variants: dict[str, str]) -> str:
    return base.to_simplified(text, variants)


# --------------------------------------------------------------------------- #
# 上游固定副本
# --------------------------------------------------------------------------- #

def verify_upstream() -> dict:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    if manifest.get("commit") != PIN:
        fail(f"manifest.json 的 commit 与脚本里的固定提交不一致：{manifest.get('commit')}")
    for entry in manifest["files"]:
        path = UPSTREAM / entry["path"]
        if not path.exists():
            fail(f"缺少上游文件：{entry['path']}")
        data = path.read_bytes()
        if len(data) != entry["bytes"] or hashlib.sha256(data).hexdigest() != entry["sha256"]:
            fail(f"上游文件与 manifest.json 登记的不一致：{entry['path']}")
    return manifest


def county_pairs() -> set[tuple[str, str]]:
    text = COUNTY_CSV.read_text(encoding="utf-8-sig")
    rows = list(csv.DictReader(io.StringIO(text), delimiter="\t"))
    return {(row["省（2023）"].strip(), row["县"].strip()) for row in rows}


# --------------------------------------------------------------------------- #
# 坐标换算（与 ADR 0010 记录的两步换算一致）
# --------------------------------------------------------------------------- #

def bd09_to_gcj02(bd_lon: float, bd_lat: float):
    x = bd_lon - 0.0065
    y = bd_lat - 0.006
    z = math.sqrt(x * x + y * y) - 0.00002 * math.sin(y * math.pi)
    theta = math.atan2(y, x) - 0.000003 * math.cos(x * math.pi)
    return z * math.cos(theta), z * math.sin(theta)


def gcj02_to_wgs84(lon: float, lat: float):
    a, ee = 6378245.0, 0.00669342162296594323

    def delta(x, y):
        ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * math.sqrt(abs(x))
        ret += (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
        ret += (20.0 * math.sin(y * math.pi) + 40.0 * math.sin(y / 3.0 * math.pi)) * 2.0 / 3.0
        ret += (160.0 * math.sin(y / 12.0 * math.pi) + 320 * math.sin(y * math.pi / 30.0)) * 2.0 / 3.0
        return ret

    dlat = delta(lon - 105.0, lat - 35.0)
    dlon = delta(lon - 105.0, lat - 35.0)
    radlat = lat / 180.0 * math.pi
    magic = 1 - ee * math.sin(radlat) ** 2
    sqrtmagic = math.sqrt(magic)
    dlat = (dlat * 180.0) / ((a * (1 - ee)) / (magic * sqrtmagic) * math.pi)
    dlon = (dlon * 180.0) / (a / sqrtmagic * math.cos(radlat) * math.pi)
    return lon - dlon, lat - dlat


def parse_coord(text: str):
    if not text or "," not in text:
        return None
    lon, lat = (part.strip() for part in text.split(",", 1))
    return float(lon), float(lat)


# --------------------------------------------------------------------------- #
# 解析
# --------------------------------------------------------------------------- #

def clean_admin(value: str, variants: dict[str, str]) -> str:
    """以 * 开头的取值（*水上、*散居）不是行政单位，置空。"""
    value = (value or "").strip()
    if value in {"", "/", "-", "水上"} or value.startswith("*"):
        return ""
    return to_simplified(value, variants)


def clean_gloss(text: str, char: str) -> str:
    """解釋里的 ~ 指本行字头，换成本行汉字；再压空白与首尾标点。"""
    text = (text or "").strip().replace("~", char)
    text = re.sub(r"\s+", " ", text)
    return text.strip(" ，,；;、")


def split_region(text: str):
    if not text:
        return "", "", ""
    parts = [part for part in re.split(r"[－\-]", text) if part]
    return (
        parts[0] if parts else "",
        parts[1] if len(parts) > 1 else "",
        parts[2] if len(parts) > 2 else "",
    )


def source_titles(raw: str) -> list[str]:
    titles = TITLE_RE.findall(raw or "")
    if not titles and (raw or "").strip():
        titles = [(raw or "").strip().strip("#").strip()]
    return [title for title in titles if title not in NO_SOURCE_TITLES]


def parse_table(name: str):
    """逐行解析一张字表，返回 (可解析的行, 统计)。行号从 1 起，表头是第 1 行。"""
    path = TABLES / f"{name}.tsv"
    if not path.exists():
        fail(f"缺少字表 {path.relative_to(ROOT)}")
    lines = path.read_text(encoding="utf-8").split("\n")
    if lines[0] != HEADER:
        fail(f"{name}: 表头不是 {HEADER!r}，实为 {lines[0]!r}")
    url = RAW.format(pin=PIN, name=urllib.parse.quote(name))
    rows, skipped_no_glyph, skipped_no_gloss = [], 0, 0
    for lineno, line in enumerate(lines[1:], start=2):
        if not line.strip():
            continue
        cols = line.split("\t")
        if len(cols) < 3:
            skipped_no_gloss += 1
            continue
        char, phonetic, raw_gloss = cols[0].strip(), cols[1].strip(), cols[2]
        if not raw_gloss.strip():
            skipped_no_gloss += 1
            continue
        if char in {"□", ""}:
            skipped_no_glyph += 1
            continue
        gloss = clean_gloss(raw_gloss, char)
        if not gloss:
            skipped_no_gloss += 1
            continue
        rows.append({
            "concept": gloss,
            "word": char,
            "phonetic": phonetic,
            "locator": f"{url} — 第 {lineno} 行",
        })
    stats = {
        "rows": sum(1 for line in lines[1:] if line.strip()),
        "parsed": len(rows),
        "skippedNoGlyph": skipped_no_glyph,
        "skippedNoGloss": skipped_no_gloss,
    }
    return rows, stats


def build_place(name: str, meta: dict, place_id: str, source_ids: list[str],
                variants: dict[str, str]) -> dict:
    coord = parse_coord(meta.get("經緯度", ""))
    if coord is None:
        fail(f"{name}: _詳情.json 缺經緯度")
    lon, lat = bd09_to_gcj02(*coord)
    lon, lat = gcj02_to_wgs84(lon, lat)
    level = meta.get("行政區級別", "")
    if level not in LEVEL_TO_PRECISION:
        fail(f"{name}: 行政區級別 {level!r} 没有登记 precision 映射")
    province, city, county = ADMIN[name]
    town = clean_admin(meta.get("鎮", ""), variants)
    village = clean_admin(meta.get("村", ""), variants)
    group, region, subregion = split_region(to_simplified(meta.get("地圖集二分區", ""), variants))
    raw_admin = "/".join(value or "（空）" for value in (meta.get("省", ""), meta.get("市", ""), meta.get("縣", "")))
    new_admin = "/".join(value or "（空）" for value in (province, city, county))
    notes = "；".join([
        f"MCPDict 簡稱={name}",
        f"字表來源={meta.get('字表來源', '')}",
        f"地圖集二分區={meta.get('地圖集二分區', '')}",
        f"音典分區={meta.get('音典分區', '')}",
        f"行政區級別={level}",
        f"字表格式={meta.get('字表格式', '')}",
        f"錄入人={meta.get('錄入人', '')}",
        f"原「地點」={meta.get('地點', '')}",
        f"行政區劃校正=原 省/市/縣={raw_admin} → {new_admin}",
    ])
    return {
        "id": place_id,
        "name": to_simplified(name, variants),
        "adminPath": "/".join(part for part in (province, city, county, town, village) if part),
        "province": province,
        "city": city,
        "county": county,
        "town": town,
        "village": village,
        "latitude": round(lat, 6),
        "longitude": round(lon, 6),
        "precision": LEVEL_TO_PRECISION[level],
        "coordSource": COORD_SOURCE,
        "group": group,
        "region": region,
        "subregion": subregion,
        "surveyYear": None,
        "sourceIds": source_ids,
        "notes": notes,
    }


def build():
    verify_upstream()
    variants = base.load_variant_map()
    detail = json.loads(DETAIL.read_text(encoding="utf-8"))
    pairs = county_pairs()
    corpus = json.loads(OUTPUT.read_text(encoding="utf-8"))

    # 先删掉本脚本上次生成的部分，保证幂等。
    sources = {key: value for key, value in corpus["sources"].items()
               if not key.startswith(SOURCE_PREFIX)}
    places = [place for place in corpus["places"] if not place["id"].startswith(PLACE_PREFIX)]
    records = [record for record in corpus["records"] if not record["id"].startswith(RECORD_PREFIX)]
    base_place_ids = {place["id"] for place in places}

    # 已有坐标、没有词条的调查点：按 notes 里的 MCPDict 簡稱找对应字表。
    covered = {record["placeId"] for record in records}
    pending: list[tuple[str, str]] = []
    for place in places:
        if place["id"] in covered:
            continue
        match = NOTES_NAME_RE.search(place.get("notes", ""))
        if not match:
            fail(f"{place['id']} 没有词条，notes 里也没有 MCPDict 簡稱，无法定位字表")
        pending.append((place["id"], match.group(1)))

    new_sources: dict[str, dict] = {}
    cited: dict[str, list[str]] = {}
    new_places: list[dict] = []
    for index, name in enumerate(REGION_TABLES, start=1):
        meta = detail.get(name)
        if meta is None:
            fail(f"{name}: _詳情.json 里没有这条元数据")
        if name not in ADMIN:
            fail(f"{name}: 没有登记行政区划校正")
        province, city, county = ADMIN[name]
        if county and (province, county) not in pairs:
            fail(f"{name}: {province}{county} 在 county-records.csv 里找不到")
        source_ids = []
        for title in source_titles(meta.get("字表來源", "")):
            slug = SOURCE_IDS.get(title)
            if slug is None:
                fail(f"{name}: 字表來源里的《{title}》没有登记来源 id")
            sid = SOURCE_PREFIX + slug
            source_ids.append(sid)
            cited.setdefault(sid, []).append(name)
            new_sources.setdefault(sid, {
                "id": sid,
                "name": to_simplified(title, variants),
                "authors": "",
                "year": None,
                "publisher": "",
                "locator": "",
                "url": "",
                "doi": "",
                "license": "引用",
                "kind": "调查字表",
                "surveyPeriod": "未注明",
            })
        place_id = f"{PLACE_PREFIX}{index:03d}"
        if place_id in base_place_ids:
            fail(f"调查点 id 冲突：{place_id}")
        new_places.append(build_place(name, meta, place_id, source_ids + [SOURCE_ID], variants))

    for sid, source in new_sources.items():
        tables = cited[sid]
        source["locator"] = ("MCPDict「字表來源」字段所引；对应字表 tools/tables/output/"
                             + "、".join(f"{name}.tsv" for name in tables))
        source["url"] = RAW.format(pin=PIN, name=urllib.parse.quote(tables[0]))

    new_records: list[dict] = []
    stats: dict[str, dict] = {}
    counter = 0
    targets = [(place_id, name) for place_id, name in pending] + \
              [(place["id"], name) for place, name in zip(new_places, REGION_TABLES)]
    for place_id, name in targets:
        rows, table_stats = parse_table(name)
        stats[name] = table_stats
        for row in rows[:MAX_PER_PLACE]:
            counter += 1
            new_records.append({
                "id": f"{RECORD_PREFIX}{counter:05d}",
                "placeId": place_id,
                "concept": row["concept"],
                "word": row["word"],
                "phonetic": row["phonetic"],
                "gloss": "",
                "sourceId": SOURCE_ID,
                "locator": row["locator"],
                "confidence": CONFIDENCE,
            })

    sources.update(new_sources)
    places.extend(new_places)
    records.extend(new_records)
    places = [with_atlas_group(place) for place in places]
    unknown = sorted({place["atlasGroup"] for place in places} - atlas_group_names())
    if unknown:
        fail(f"atlasGroup 出现 16 大区之外的取值：{unknown}")
    payload = {**corpus, "sources": sources, "places": places, "records": records}
    check_payload(payload)
    return payload, {
        "pendingPlaces": len(pending),
        "newPlaces": len(new_places),
        "newSources": len(new_sources),
        "newRecords": len(new_records),
        "tables": stats,
    }


def check_payload(payload: dict) -> None:
    place_ids = [place["id"] for place in payload["places"]]
    if len(place_ids) != len(set(place_ids)):
        fail("调查点 id 重复")
    record_ids = [record["id"] for record in payload["records"]]
    if len(record_ids) != len(set(record_ids)):
        fail("词条 id 重复")
    known_places = set(place_ids)
    known_sources = set(payload["sources"])
    for place in payload["places"]:
        for sid in place["sourceIds"]:
            if sid not in known_sources:
                fail(f"{place['id']} 引用了不存在的来源 {sid}")
    for record in payload["records"]:
        if record["placeId"] not in known_places:
            fail(f"{record['id']} 的 placeId {record['placeId']} 找不到调查点")
        if record["sourceId"] not in known_sources:
            fail(f"{record['id']} 的 sourceId {record['sourceId']} 找不到来源")
        if not record["word"] or not record["concept"] or not record["locator"]:
            fail(f"{record['id']} 缺 word / concept / locator")


def render(payload: dict) -> bytes:
    # 文件是单行 JSON，结尾是 CRLF，重新生成时保持同样的字节。
    return (json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\r\n").encode("utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写回")
    args = parser.parse_args()
    payload, stats = build()
    expected = render(payload)
    summary = (f"补字表：{stats['pendingPlaces']} 个已有调查点、{stats['newPlaces']} 个新调查点、"
               f"{stats['newSources']} 个新来源、{stats['newRecords']} 条新词条；"
               f"合计 {len(payload['sources'])} 来源 / {len(payload['places'])} 调查点 / "
               f"{len(payload['records'])} 词条")
    if args.check:
        if not OUTPUT.exists():
            fail(f"缺少 {OUTPUT.relative_to(ROOT)}，请先运行 python analysis/build_survey_corpus_ext.py")
        if OUTPUT.read_bytes() != expected:
            fail(f"{OUTPUT.relative_to(ROOT)} 与重新生成的结果不一致，请重新生成")
        print(f"survey-corpus-ext.json 与上游字表一致：{summary}")
        return 0
    OUTPUT.write_bytes(expected)
    print(f"已写回 {OUTPUT.relative_to(ROOT)}：{summary}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
