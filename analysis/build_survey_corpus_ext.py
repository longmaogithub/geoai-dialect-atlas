#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 MCPDict 固定副本的字表解析进 data/survey-corpus-ext.json。

用法（在仓库根目录执行）：

    python analysis/build_survey_corpus_ext.py            # 重新生成 data/survey-corpus-ext.json
    python analysis/build_survey_corpus_ext.py --check    # 只核对已提交产物，不写回

本脚本只读 `data/upstream/mcpdict/`（固定 commit 的字表与 `_詳情.json`）与
`data/upstream/opencc/`，把结果写进 `data/survey-corpus-ext.json`。文件里原有的
来源、调查点与词条按原样保留，本脚本只增删自己生成的那一部分：

* `sources` 里 id 以 `s-mcp-` 开头的来源（字表的原始出处）与 `mcpdict-words`；
* `places` 里 id 以 `p-mcp-` 开头的调查点（22 个空白大区点 + 徐州 7 个点）；
* `records` 里 id 以 `r-mcp-`（字音）或 `r-mcpw-`（词条）开头的词条。

重新生成前先按前缀删掉这几部分，所以脚本是幂等的，`--check` 可以离线逐字节核对。

口径：

* 字音管道（`sourceId=mcpdict`）：每个调查点最多取 15 条，沿用既有采集上限；按字表行序取前
  15 条可解析的行。首列是 `□` 或为空的行没有字形，丢弃；`解釋` 为空的行没有概念，丢弃。
  现有 113 张字表走的就是这条管道，本轮不动它的上限——放开会把淮海、江苏其余调查点一并
  扫进来，那是下一轮的范围。
* 词条管道（`sourceId=mcpdict-words`，阶段 1 只对徐州 7 张字表开）：按「解釋」列的三类写法
  分流，只采 A、C 两类，每点按分档上限截断（重点点 710、普通点 150）。
  - A 类：首列是 `□`，有音无字。`word` 照录 `□`，`note` 写「原文无字形」；`concept` 照录解釋，
    解釋里的 `~` 指本行字头，而字头本身没有字形，所以照录不替换。
  - C 类：首列是单字，解釋里没有 `~` 词形，`word` 照录字头。
  - B 类（解釋含 `~` 词形）不采：整词音标只能靠同表查另一个字的读音拼出来，拼错即编造。
* 栏目 / 语法标注改归字音来源：词条行里解釋是字表栏目或语法标注（分点语音、词性、文白、
  新旧、姓氏）的，改写成 `sourceId=mcpdict` 的字音记录，按汉字、读音、地点检索，不进概念
  搜索，每条带 `note` 说明。判定规则见 `annotation_rule`，对所有字表生效，规则清单写在
  常量注释里；拿不准的不归类，由 `--review` 列出来。
* `concept` 一律照录字表解釋（零编造），只有用户确认的 36 条释义例外：解釋与现有概念名
  逐字相同（繁简归一后）时，`concept` 写成现有概念名，原释义存进 `gloss`，可回退。
* 分区标签原值一律保留在 `notes` 的「地圖集二分區=…」里；`group` / `region` /
  `subregion` 先按「－」拆开并做繁简转换，再按 `data/dialect-atlas.js` 的节点树归一成
  group=大区 / region=区 / subregion=片，并补出 `sub`=小片（见 `normalize_hierarchy`）。
* 新增 `atlasGroup`：把每个调查点映射到 `data/dialect-atlas.js` 的 16 个方言大区之一。
  `atlasGroup` 与 `notes` 里的原值一律不动；只有 `TABLE_TO_ATLAS`
  点名的字表才改判，其余按 `group` 原值对齐。
* 繁简转换只用仓库内的 `data/upstream/opencc/TSCharacters.txt`，不装任何依赖。
* 字音管道里概念同样不做归一，`concept` 就是该字的「解釋」（`~` 换成本行字头）。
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
WORDS_SOURCE_ID = "mcpdict-words"
PLACE_PREFIX = "p-mcp-"
RECORD_PREFIX = "r-mcp-"
WORDS_RECORD_PREFIX = "r-mcpw-"
SOURCE_PREFIX = "s-mcp-"
# 字音管道的既有上限，本轮不动（见模块说明）。栏目 / 语法标注改归字音来源的记录不走这个
# 上限：它们来自词条管道，按词条管道的分档上限截断后整条转写。
MAX_PER_PLACE = 15
# 词条管道的分档上限：重点点 710、普通点 150。710 是按沛縣字表 A+C 的实际条数（707）留的
# 余量，把上一轮被截掉的 307 条补齐；普通点 150 不动。
CAP_FOCUS = 710
CAP_NORMAL = 150
CONFIDENCE = "中"
COORD_SOURCE = "MCPDict 漢字音典「經緯度」（百度 BD-09）→ WGS84 转换"
HEADER = "#漢字\t音標\t解釋"
NO_GLYPH_NOTE = "原文无字形"
ANNOTATION_NOTE = "字表栏目/语法标注（{rule}），不是词义；按汉字、读音、地点检索，不进概念搜索"

# --------------------------------------------------------------------------- #
# 栏目 / 语法标注的判定规则（对所有字表生效）
# --------------------------------------------------------------------------- #
# 字表的「解釋」列除了词义，还会写栏目与语法标注，例如邳州字表里 114 条的解釋是
# 「运河镇、土山镇语音」（意思是这个字在这两个镇怎么读）。这类解釋留在词条库里会污染概念域
# （搜「动词」会返回 15 条），所以改归字音来源 `mcpdict`：按汉字、读音、地点检索，不进概念
# 搜索，每条带 `note` 说明。规则只有下面两条，都要求整串命中，不做语义判断：

# 规则一：分点语音标注。两个字表写法同时成立才归类，缺一不归类。
#   1. 整串以「语音」结尾（「…语音」后缀）；
#   2. 「语音」之前的部分含行政区划标记字（镇/鄉/乡/村/區/区/縣/县/市/屯/庄/集/街道）。
# 只满足 1 的（如「北京语音」）与「含语音但不是后缀」的，列进待确认清单，不自动归类。
PHONETIC_NOTE_SUFFIX = "语音"
ADMIN_MARKERS = "镇鄉乡村區区县市屯庄集街道"

# 规则二：封闭的标注词表，繁简归一后整串相等才算命中。词表按类别登记，命中时 `note` 写出类别。
# 词表只收字表里确实当标注用的写法，逐类说明如下：
#   词性        词性全称，字表用它标这个词的语法范畴；
#   词性缩写    词性的单字缩写（名/动/形/数/量/代/副/介/连/助/叹），字表省篇幅时的写法；
#   文白新老派  文读/白读、老派/新派、又音、俗读、书面/口语/方言等读音层与记音方式的标注；
#   新旧        「新」「旧」单独成条时是字表的新旧读标注，不是词义；
#   姓氏        「姓」标的是这个字作姓氏用时的读音。
# 词表外的写法一律不归类；形似标注但整串不命中的（如「叹词,表示疑问」）进待确认清单。
ANNOTATION_GROUPS = {
    "词性": ("名词", "动词", "形容词", "数词", "量词", "代词", "副词", "介词", "连词", "助词",
             "叹词", "语气词", "拟声词", "象声词", "拟态词", "区别词", "状态词", "方位词",
             "疑问词", "指示词", "数量词"),
    "词性缩写": ("名", "动", "形", "数", "量", "代", "副", "介", "连", "助", "叹"),
    "文白新老派": ("文", "白", "文读", "白读", "老派", "新派", "又音", "俗读", "书面", "口语",
                   "方言", "口语音", "读书音"),
    "新旧": ("新", "旧"),
    "姓氏": ("姓"),
}
ANNOTATION_TERMS = {term: group for group, terms in ANNOTATION_GROUPS.items() for term in terms}

# 待确认清单的分段与长度口径：解釋按这些分隔符切开，某个分段整串是标注词时整条列入待确认；
# 繁简归一后超过 12 字的按说明性长句列入待确认（与仓库外映射草案的口径一致）。
REVIEW_SEGMENTS = re.compile(r"[,，、;；]")
REVIEW_MIN_LENGTH = 12

# --------------------------------------------------------------------------- #
# 概念映射（只写用户确认过的释义）
# --------------------------------------------------------------------------- #
# 概念映射的机械规则：解釋繁简归一后与现有概念名逐字相同 → `concept` 写现有概念名，原释义存
# `gloss`，可回退。规则对所有字表生效，但**只有下面 36 条释义获用户确认可以写入**；规则命中
# 而不在名单里的（上一轮沛縣被截断、本轮补齐后才出现的释义）列进待确认清单，不写进数据。
# 名单来自仓库外的映射草案「与现有概念名逐字相同（繁简归一后）、置信度高」的 36 条。
APPROVED_CONCEPT_GLOSSES = frozenset({
    "棺材", "呕吐", "咳嗽", "打", "橄榄", "便宜", "割", "听见", "哪个", "多少", "女婿", "好",
    "学校", "少", "开", "扔", "把", "抹布", "拉", "按", "故事", "晚", "樱桃", "正", "漱口",
    "燕子", "爪子", "父亲", "狡猾", "猪圈", "猴子", "玻璃", "端", "舅母", "舒服", "软",
})
LEXICON = DATA / "lexicon-records.json"
SUPPLEMENT = DATA / "survey-supplement.json"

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

# 阶段 1：徐州 7 张字表，顺序即新增调查点的顺序（p-mcp-023 起）。
# 这 7 张表只走词条管道（A / C 两类），不生成字音记录。
XUZHOU_TABLES = [
    "徐州", "徐州汴塘", "沛縣", "睢寧", "邳州", "豐縣", "新沂",
]
# 分档：阶段 1 的 7 张徐州字表是重点点（CAP_FOCUS 条），其余字表按普通点（CAP_NORMAL 条）。
FOCUS_TABLES = frozenset(XUZHOU_TABLES)


def place_cap(name: str) -> int:
    """词条管道的每点上限：重点点 CAP_FOCUS、普通点 CAP_NORMAL。"""
    return CAP_FOCUS if name in FOCUS_TABLES else CAP_NORMAL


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
    # 徐州 7 点：按 2023 年现行区划核对（贾汪区是市辖区，邳州、新沂是县级市）。
    "徐州": ("江苏省", "徐州市", ""),
    "徐州汴塘": ("江苏省", "徐州市", "贾汪区"),
    "沛縣": ("江苏省", "徐州市", "沛县"),
    "睢寧": ("江苏省", "徐州市", "睢宁县"),
    "邳州": ("江苏省", "徐州市", "邳州市"),
    "豐縣": ("江苏省", "徐州市", "丰县"),
    "新沂": ("江苏省", "徐州市", "新沂市"),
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
    # 徐州 7 张字表的「字表來源」。
    "江苏省志·方言志": "jiangsu-shengzhi-fangyanzhi",
    "徐州汴塘话音系研究": "xuzhou-biantang",
    "沛县方言研究": "peixian-fangyan",
    "睢宁方言语音研究": "suining-fangyan",
    "邳州市方言语音研究": "pizhou-fangyan",
    "丰县志": "fengxian-zhi",
    "新沂县志": "xinyi-zhi",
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

# 「地圖集二分區」只写到区级（如「中原官話－徐淮片」）时，按地图集层级补上大区，
# 区、片依次右移：group=官话、region=中原官话、subregion=徐淮片。仓库里已有的 113 个
# 调查点就是这么记的（原值一字不改地留在 `notes` 里），新点沿用同一口径，
# 否则「方言区」筛选里会多出一个「徐淮片」。遇到没登记的区级值直接报错，不猜。
AREA_TO_GROUP = {"中原官话": "官话"}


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


# --------------------------------------------------------------------------- #
# 调查点层级归一：大区 / 区 / 片 / 小片
# --------------------------------------------------------------------------- #
# 调查点的 `group` / `region` / `subregion` 来自 MCPDict「地圖集二分區」按「－」拆开的结果，
# 层级常常错位（262 个点把「片」名写进了 `region`）。这里按 `data/dialect-atlas.js` 的节点树
# 归一成 group=大区 / region=区 / subregion=片，并补出 `sub`=小片。规则只认节点树，不做语义
# 猜测；原值一律留在 `notes` 里（`地圖集二分區=…` 与下面这些「层级归一=…」留痕）。
LEVEL_GROUP, LEVEL_AREA, LEVEL_BRANCH, LEVEL_SUB = "group", "area", "branch", "sub"
TRACE_PREFIX = "层级归一="
TRACE_GROUP_UP = TRACE_PREFIX + "group 原值「{value}」是方言区，上移为大区「{name}」"
TRACE_GROUP_UNKNOWN = TRACE_PREFIX + "group 原值「{value}」在地图集节点树里对不上大区或方言区，保持原值"
TRACE_GROUP_EMPTY = TRACE_PREFIX + "group 原值为空，保持为空"
TRACE_REGION_UP = TRACE_PREFIX + "region 原值「{value}」是方言片，上移为方言区「{name}」"
TRACE_REGION_UNKNOWN = TRACE_PREFIX + "region 原值「{value}」在「{group}」大区下既不是方言区也不是方言片，保持原值"
TRACE_REGION_EMPTY = TRACE_PREFIX + "region 原值为空，保持为空"
TRACE_SUB_FROM_SUBREGION = TRACE_PREFIX + "subregion 原值「{value}」是该片下的小片，写进 sub"
TRACE_SUBREGION_KEPT = TRACE_PREFIX + "subregion 原值「{value}」不是该片下的小片，原值记于此"
TRACE_SUBREGION_UP = TRACE_PREFIX + "subregion 原值「{value}」是小片，上移为方言片「{name}」"
TRACE_SUBREGION_UNKNOWN = TRACE_PREFIX + "subregion 原值「{value}」在方言区「{area}」下既不是方言片也不是小片，保持原值"


def atlas_tree() -> dict:
    """`data/dialect-atlas.js` 的节点树：节点、父子关系与按 id 的索引。"""
    text = ATLAS_PATH.read_text(encoding="utf-8")
    atlas = json.loads(text.split("=", 1)[1].strip().rstrip(";"))
    nodes = atlas["nodes"]
    by_id = {node["id"]: node for node in nodes}
    children: dict = {}
    for node in nodes:
        children.setdefault(node["parentId"], []).append(node)
    return {"nodes": nodes, "by_id": by_id, "children": children}


def _nodes(tree: dict, level: str) -> list:
    return [node for node in tree["nodes"] if node["level"] == level]


def _kids(tree: dict, node: dict, level: str) -> list:
    return [child for child in tree["children"].get(node["id"], []) if child["level"] == level]


def _named(nodes: list, name: str) -> list:
    return [node for node in nodes if node["name"] == name]


def _finish(place: dict, group: str, region: str, subregion: str, sub: str,
            traces: list[str]) -> dict:
    """写回四个层级字段；`sub` 跟在 subregion 之后，字段顺序与原文件一致。"""
    out = dict(place)
    out["group"] = group
    out["region"] = region
    out["subregion"] = subregion
    if "sub" in out:
        out["sub"] = sub
    else:
        rebuilt: dict = {}
        for key, value in out.items():
            rebuilt[key] = value
            if key == "subregion":
                rebuilt["sub"] = sub
        if "sub" not in rebuilt:
            rebuilt["sub"] = sub
        out = rebuilt
    notes = out.get("notes") or ""
    for trace in traces:
        # 留痕只写一次：重新生成时读到的已经是归一后的数据，规则不会二次命中。
        if trace not in notes:
            notes = f"{notes}；{trace}" if notes else trace
    out["notes"] = notes
    return out


def normalize_hierarchy(place: dict, tree: dict) -> tuple[dict, list[str]]:
    """把调查点归一成 group=大区 / region=区 / subregion=片 / sub=小片。

    * group 是大区名 → 保持；是区名（只写到区级的写法）→ 上移成它所属的大区。
    * region 是该大区下的区名 → 保持；是片名 → 上移成该片的父区名，片名写进 subregion。
    * region 是片名时，原 subregion 命中该片下的小片就写进 sub，否则原值留在 notes。
    * region 是区名时，subregion 是该区下的片名 → 保持；是小片名 → 上移成它所属的片名。
    * 未知值与空值一律保持原值，只在 notes 里留痕，不猜。
    同一名字在不同大区下重名时按本点的 group 消歧；仍歧义就保持原值并留痕。
    """
    traces: list[str] = []
    group = place.get("group") or ""
    region = place.get("region") or ""
    subregion = place.get("subregion") or ""
    sub = place.get("sub") or ""

    group_nodes = _named(_nodes(tree, LEVEL_GROUP), group)
    group_node = group_nodes[0] if len(group_nodes) == 1 else None
    if group_node is None:
        owners = {tree["by_id"][area["parentId"]]["id"]: tree["by_id"][area["parentId"]]
                  for area in _named(_nodes(tree, LEVEL_AREA), group)}
        if len(owners) == 1:
            group_node = next(iter(owners.values()))
            traces.append(TRACE_GROUP_UP.format(value=group, name=group_node["name"]))
            group = group_node["name"]
        elif group:
            traces.append(TRACE_GROUP_UNKNOWN.format(value=group))
        else:
            traces.append(TRACE_GROUP_EMPTY)
    if group_node is None:
        return _finish(place, group, region, subregion, sub, traces), traces

    areas = _kids(tree, group_node, LEVEL_AREA)
    if not region:
        traces.append(TRACE_REGION_EMPTY)
        return _finish(place, group, region, subregion, sub, traces), traces

    area_nodes = _named(areas, region)
    if len(area_nodes) == 1:
        # region 已经是区名：subregion 应当是该区下的片名。
        area_node = area_nodes[0]
        if not subregion:
            return _finish(place, group, region, subregion, sub, traces), traces
        branches = _kids(tree, area_node, LEVEL_BRANCH)
        branch_nodes = _named(branches, subregion)
        if len(branch_nodes) == 1:
            # sub 只在它确实是该片下的小片时保留。
            if sub and len(_named(_kids(tree, branch_nodes[0], LEVEL_SUB), sub)) != 1:
                sub = ""
            return _finish(place, group, region, subregion, sub, traces), traces
        owners = [branch for branch in branches
                  if _named(_kids(tree, branch, LEVEL_SUB), subregion)]
        if len(owners) == 1:
            traces.append(TRACE_SUBREGION_UP.format(value=subregion, name=owners[0]["name"]))
            sub, subregion = subregion, owners[0]["name"]
            return _finish(place, group, region, subregion, sub, traces), traces
        traces.append(TRACE_SUBREGION_UNKNOWN.format(value=subregion, area=region))
        return _finish(place, group, region, subregion, sub, traces), traces

    branch_nodes = [branch for area in areas for branch in _named(_kids(tree, area, LEVEL_BRANCH), region)]
    if len(branch_nodes) == 1:
        # region 是片名：上移成父区名，片名落到 subregion。
        branch_node = branch_nodes[0]
        new_region = tree["by_id"][branch_node["parentId"]]["name"]
        traces.append(TRACE_REGION_UP.format(value=region, name=new_region))
        if subregion:
            if len(_named(_kids(tree, branch_node, LEVEL_SUB), subregion)) == 1:
                traces.append(TRACE_SUB_FROM_SUBREGION.format(value=subregion))
                sub = subregion
            else:
                traces.append(TRACE_SUBREGION_KEPT.format(value=subregion))
        return _finish(place, group, new_region, branch_node["name"], sub, traces), traces

    traces.append(TRACE_REGION_UNKNOWN.format(value=region, group=group))
    return _finish(place, group, region, subregion, sub, traces), traces


def hierarchy_tags(traces: list[str]) -> set[str]:
    """把留痕归成几类，供生成报告统计；只按留痕模板的固定片段判。"""
    tags: set[str] = set()
    for trace in traces:
        if trace == TRACE_REGION_EMPTY:
            tags.add("emptyRegion")
        elif trace == TRACE_GROUP_EMPTY:
            tags.add("emptyGroup")
        elif trace.startswith(TRACE_PREFIX + "region 原值") and trace.endswith("保持原值"):
            tags.add("unknownRegion")
        elif trace.startswith(TRACE_PREFIX + "group 原值") and trace.endswith("保持原值"):
            tags.add("unknownGroup")
        elif trace.startswith(TRACE_PREFIX + "subregion 原值") and trace.endswith(("原值记于此", "保持原值")):
            tags.add("unresolvedSubregion")
    return tags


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


def clean_town(value: str, variants: dict[str, str]) -> str:
    """鎮 / 村并列多个（邳州「運河、土山、戴圩、燕子埠」）时不是单一行政单位，置空；
    原值留在 `notes` 的「原「地點」」里。"""
    text = clean_admin(value, variants)
    return "" if "、" in text else text


def clean_gloss(text: str, char: str | None = None) -> str:
    """解釋里的 ~ 指本行字头，换成本行汉字；再压空白与首尾标点。

    `char` 为 None 时不替换 `~`：A 类（首列 `□`）的字头本身没有字形，照录原文。
    """
    text = (text or "").strip()
    if char is not None:
        text = text.replace("~", char)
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


# --------------------------------------------------------------------------- #
# 栏目 / 语法标注、概念映射的判定
# --------------------------------------------------------------------------- #

def annotation_rule(gloss: str, variants: dict[str, str]) -> str | None:
    """解釋是不是字表栏目 / 语法标注；是则返回规则名（写进 `note`），否则返回 None。

    只按规则清单判定，不做语义判断：① 以「语音」结尾且前面含行政区划标记字（分点语音）；
    ② 繁简归一后整串命中 `ANNOTATION_TERMS`（封闭词表，命中时返回类别名）。
    """
    if gloss.endswith(PHONETIC_NOTE_SUFFIX):
        head = gloss[: -len(PHONETIC_NOTE_SUFFIX)]
        if any(char in ADMIN_MARKERS for char in head):
            return "分点语音"
    return ANNOTATION_TERMS.get(to_simplified(gloss, variants))


def review_reason(gloss: str, variants: dict[str, str]) -> tuple[str, str] | None:
    """拿不准的解釋：形似栏目 / 标注或说明文字，但规则没有归类，列出来给用户看。

    返回 (类别, 细节)；类别用于汇总，细节写进清单。
    """
    simple = to_simplified(gloss, variants)
    if gloss.endswith(PHONETIC_NOTE_SUFFIX):
        return "以「语音」结尾但前面没有行政区划标记字", ""
    if PHONETIC_NOTE_SUFFIX in gloss:
        return "含「语音」但不是后缀", ""
    for part in REVIEW_SEGMENTS.split(gloss):
        part = part.strip()
        if part and ANNOTATION_TERMS.get(to_simplified(part, variants)):
            return "分段含标注词，整串未归类", f"分段「{part}」"
    if len(simple) > REVIEW_MIN_LENGTH:
        return "说明性长句", ""
    return None


def existing_concept_names(variants: dict[str, str]) -> dict[str, list[str]]:
    """现有概念名：繁简归一后的检索键 → 概念名（北大《汉语方言词汇》+ 刘俐李等补充词表）。"""
    names: dict[str, list[str]] = {}
    for path in (LEXICON, SUPPLEMENT):
        for item in json.loads(path.read_text(encoding="utf-8"))["concepts"]:
            name = (item.get("name") or "").strip()
            if name:
                names.setdefault(to_simplified(name, variants), []).append(name)
    return names


def concept_mapping(gloss: str, names: dict[str, list[str]], variants: dict[str, str]) -> str | None:
    """获确认的释义映射到现有概念名；同名概念不止一个时不挑，返回 None。"""
    if gloss not in APPROVED_CONCEPT_GLOSSES:
        return None
    hits = sorted(set(names.get(to_simplified(gloss, variants), [])))
    return hits[0] if len(hits) == 1 else None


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


def parse_words_table(name: str):
    """按 A / C 两类抽取词条行，返回 (可采的行, 统计)。行号从 1 起，表头是第 1 行。

    * A 类：首列是 `□`（有音无字）。`word` 照录 `□`，`note` 记「原文无字形」，
      `concept` 照录解釋（`~` 不替换）。
    * C 类：首列是单字，解釋里没有 `~` 词形。`word` 照录字头。
    * B 类（解釋含 `~` 词形）只计数、不采：整词音标要靠同表另一个字的读音拼出来，
      拼错等于编造。
    """
    path = TABLES / f"{name}.tsv"
    if not path.exists():
        fail(f"缺少字表 {path.relative_to(ROOT)}")
    lines = path.read_text(encoding="utf-8").split("\n")
    if lines[0] != HEADER:
        fail(f"{name}: 表头不是 {HEADER!r}，实为 {lines[0]!r}")
    url = RAW.format(pin=PIN, name=urllib.parse.quote(name))
    rows: list[dict] = []
    counts = {"A": 0, "B": 0, "C": 0, "skippedNoGloss": 0, "skippedEmpty": 0}
    for lineno, line in enumerate(lines[1:], start=2):
        if not line.strip():
            continue
        cols = line.split("\t")
        if len(cols) < 3:
            counts["skippedNoGloss"] += 1
            continue
        char, phonetic, raw_gloss = cols[0].strip(), cols[1].strip(), cols[2]
        if not raw_gloss.strip():
            counts["skippedNoGloss"] += 1
            continue
        if char == "":
            # 既没有字头也没有 □ 标记，无从判断词形，不采。
            counts["skippedEmpty"] += 1
            continue
        if char == "□":
            kind, word = "A", "□"
        elif "~" in raw_gloss:
            counts["B"] += 1
            continue
        else:
            kind, word = "C", char
        concept = clean_gloss(raw_gloss, None if kind == "A" else char)
        if not concept:
            counts["skippedEmpty"] += 1
            continue
        counts[kind] += 1
        row = {
            "kind": kind,
            "concept": concept,
            "word": word,
            "phonetic": phonetic,
            "locator": f"{url} — 第 {lineno} 行",
        }
        if kind == "A":
            row["note"] = NO_GLYPH_NOTE
        rows.append(row)
    counts["rows"] = sum(1 for line in lines[1:] if line.strip())
    counts["parsed"] = len(rows)
    return rows, counts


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
    town = clean_town(meta.get("鎮", ""), variants)
    village = clean_town(meta.get("村", ""), variants)
    group, region, subregion = split_region(to_simplified(meta.get("地圖集二分區", ""), variants))
    if group in AREA_TO_GROUP:
        # 「中原官話－徐淮片」这种只给到区级的写法：补上大区，区、片右移。
        group, region, subregion = AREA_TO_GROUP[group], group, region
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
               if not key.startswith(SOURCE_PREFIX) and key != WORDS_SOURCE_ID}
    places = [place for place in corpus["places"] if not place["id"].startswith(PLACE_PREFIX)]
    records = [record for record in corpus["records"]
               if not record["id"].startswith((RECORD_PREFIX, WORDS_RECORD_PREFIX))]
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

    def book_sources(name: str, meta: dict) -> list[str]:
        """字表來源里的原著 → `s-mcp-` 来源 id；没登记的书名直接报错，不猜。"""
        province, city, county = ADMIN[name]
        if county and (province, county) not in pairs:
            fail(f"{name}: {province}{county} 在 county-records.csv 里找不到")
        ids = []
        for title in source_titles(meta.get("字表來源", "")):
            slug = SOURCE_IDS.get(title)
            if slug is None:
                fail(f"{name}: 字表來源里的《{title}》没有登记来源 id")
            sid = SOURCE_PREFIX + slug
            ids.append(sid)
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
        return ids

    def new_place(name: str, place_id: str, record_sources: list[str]) -> dict:
        meta = detail.get(name)
        if meta is None:
            fail(f"{name}: _詳情.json 里没有这条元数据")
        if name not in ADMIN:
            fail(f"{name}: 没有登记行政区划校正")
        if place_id in base_place_ids:
            fail(f"调查点 id 冲突：{place_id}")
        return build_place(name, meta, place_id,
                           book_sources(name, meta) + record_sources, variants)

    region_places = [new_place(name, f"{PLACE_PREFIX}{index:03d}", [SOURCE_ID])
                     for index, name in enumerate(REGION_TABLES, start=1)]
    # 徐州 7 点同时产出词条记录与（栏目 / 语法标注改归的）字音记录，两个来源都记上。
    xuzhou_places = [new_place(name, f"{PLACE_PREFIX}{index:03d}", [SOURCE_ID, WORDS_SOURCE_ID])
                     for index, name in enumerate(XUZHOU_TABLES, start=len(REGION_TABLES) + 1)]
    new_places = region_places + xuzhou_places

    for sid, source in new_sources.items():
        tables = cited[sid]
        source["locator"] = ("MCPDict「字表來源」字段所引；对应字表 tools/tables/output/"
                             + "、".join(f"{name}.tsv" for name in tables))
        source["url"] = RAW.format(pin=PIN, name=urllib.parse.quote(tables[0]))

    # 词条来源与字音来源同源同许可，只是记录性质不同，站点按 extensionEntries 区分。
    words_source = {
        "id": WORDS_SOURCE_ID,
        "name": "漢字音典（MCPDict）方言字表 · 词条",
        "authors": "osfans 等（MCPDict 项目）",
        "year": 2025,
        "publisher": "GitHub: osfans/MCPDict",
        "locator": "tools/tables/output/<簡稱>.tsv 的「解釋」列（逐条 URL 与行号见 records[].locator）",
        "url": "https://github.com/osfans/MCPDict",
        "doi": "",
        "license": "MIT",
        "kind": "数据库",
        "surveyPeriod": "各字表原始调查年份不一",
    }

    new_records: list[dict] = []
    stats: dict[str, dict] = {}
    counter = 0
    targets = [(place_id, name) for place_id, name in pending] + \
              [(place["id"], name) for place, name in zip(region_places, REGION_TABLES)]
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

    # 现有概念名：概念映射只在「解釋与现有概念名逐字相同」且释义已获用户确认时写入。
    concept_names = existing_concept_names(variants)

    word_records: list[dict] = []
    word_stats: dict[str, dict] = {}
    word_counter = 0
    annotation_records: list[dict] = []
    annotation_rules: dict[str, int] = {}
    mapped: dict[str, int] = {}
    review: dict[str, dict] = {}
    for place, name in zip(xuzhou_places, XUZHOU_TABLES):
        rows, table_stats = parse_words_table(name)
        cap = place_cap(name)
        taken = rows[:cap]
        annotations = 0
        mapped_count = 0
        for row in taken:
            gloss = row["concept"]
            rule = annotation_rule(gloss, variants)
            if rule is not None:
                # 栏目 / 语法标注：整条转写成字音记录，数据不丢，只是不进概念搜索。
                annotations += 1
                annotation_rules[rule] = annotation_rules.get(rule, 0) + 1
                counter += 1
                note = ANNOTATION_NOTE.format(rule=rule)
                if "note" in row:
                    note = f"{note}；{row['note']}"
                annotation_records.append({
                    "id": f"{RECORD_PREFIX}{counter:05d}",
                    "placeId": place["id"],
                    "concept": gloss,
                    "word": row["word"],
                    "phonetic": row["phonetic"],
                    "gloss": "",
                    "sourceId": SOURCE_ID,
                    "locator": row["locator"],
                    "confidence": CONFIDENCE,
                    "note": note,
                })
                continue
            target = concept_mapping(gloss, concept_names, variants)
            if target is not None:
                mapped[gloss] = mapped.get(gloss, 0) + 1
                mapped_count += 1
            else:
                hits = sorted(set(concept_names.get(to_simplified(gloss, variants), [])))
                if hits:
                    reason = ("与现有概念名逐字相同，但同名概念不止一个，需人工挑一个"
                              if len(hits) > 1
                              else "与现有概念名逐字相同，但不在已确认的 36 条释义里")
                    detail = "、".join(hits) if len(hits) > 1 else ""
                else:
                    found = review_reason(gloss, variants)
                    reason, detail = found if found else ("", "")
                if reason:
                    item = review.setdefault(gloss, {"count": 0, "tables": [], "reason": reason,
                                                     "detail": detail})
                    item["count"] += 1
                    if name not in item["tables"]:
                        item["tables"].append(name)
            word_counter += 1
            record = {
                "id": f"{WORDS_RECORD_PREFIX}{word_counter:05d}",
                "placeId": place["id"],
                "concept": target or gloss,
                "word": row["word"],
                "phonetic": row["phonetic"],
                # 概念映射过的记录把字表原释义留在这里，可回退。
                "gloss": gloss if target else "",
                "sourceId": WORDS_SOURCE_ID,
                "locator": row["locator"],
                "confidence": CONFIDENCE,
            }
            if "note" in row:
                record["note"] = row["note"]
            word_records.append(record)
        word_stats[name] = {
            **table_stats,
            "cap": cap,
            "taken": len(taken),
            "takenA": sum(1 for row in taken if row["kind"] == "A"),
            "takenC": sum(1 for row in taken if row["kind"] == "C"),
            "truncated": len(rows) - len(taken),
            "annotations": annotations,
            "words": len(taken) - annotations,
            "mapped": mapped_count,
        }

    new_records.extend(annotation_records)
    sources.update(new_sources)
    sources[WORDS_SOURCE_ID] = words_source
    places.extend(new_places)
    records.extend(new_records)
    records.extend(word_records)
    places = [with_atlas_group(place) for place in places]
    unknown = sorted({place["atlasGroup"] for place in places} - atlas_group_names())
    if unknown:
        fail(f"atlasGroup 出现 16 大区之外的取值：{unknown}")
    # 层级归一：对全部调查点（含仓库里原有的）按节点树归成 大区 / 区 / 片 / 小片。
    tree = atlas_tree()
    hierarchy = {"groupUp": 0, "regionUp": 0, "subFilled": 0, "unknownRegion": 0,
                 "emptyRegion": 0, "unknownGroup": 0, "emptyGroup": 0,
                 "unresolvedSubregion": 0, "kept": 0}
    normalized: list[dict] = []
    for place in places:
        fixed, traces = normalize_hierarchy(place, tree)
        normalized.append(fixed)
        tags = hierarchy_tags(traces)
        if fixed["group"] != place["group"]:
            hierarchy["groupUp"] += 1
        if fixed["region"] != place["region"]:
            hierarchy["regionUp"] += 1
        if fixed["sub"] and not place.get("sub"):
            hierarchy["subFilled"] += 1
        for tag in ("unknownRegion", "emptyRegion", "unknownGroup", "emptyGroup",
                    "unresolvedSubregion"):
            hierarchy[tag] += tag in tags
        if not traces:
            hierarchy["kept"] += 1
    places = normalized
    payload = {**corpus, "sources": sources, "places": places, "records": records}
    check_payload(payload)
    return payload, {
        "pendingPlaces": len(pending),
        "newPlaces": len(new_places),
        "newSources": len(new_sources),
        "newRecords": len(new_records),
        "tables": stats,
        "wordPlaces": len(xuzhou_places),
        "wordRecords": len(word_records),
        "wordTables": word_stats,
        "annotationRecords": len(annotation_records),
        "annotationRules": annotation_rules,
        "mapped": mapped,
        "review": review,
        "hierarchy": hierarchy,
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
        if record["word"] == "□" and not record.get("note"):
            fail(f"{record['id']} 的 word 是 □（有音无字）却没有 note 说明")


def render(payload: dict) -> bytes:
    # 文件是单行 JSON，结尾是 CRLF，重新生成时保持同样的字节。
    return (json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\r\n").encode("utf-8")


def word_summary(stats: dict) -> list[str]:
    """词条管道的逐表统计：A / C 各类条数、上限与截断、栏目 / 语法标注改归与概念映射条数。"""
    lines = []
    for name in XUZHOU_TABLES:
        item = stats["wordTables"][name]
        cut = f"，超出上限 {item['cap']}，截掉 {item['truncated']} 条" if item["truncated"] else ""
        lines.append(
            f"  {name}：A {item['takenA']} / C {item['takenC']}，入库 {item['taken']} 条"
            f"（表内 A {item['A']} / C {item['C']} / B {item['B']}，B 类不采{cut}）；"
            f"词条 {item['words']} 条，栏目/语法标注改归字音 {item['annotations']} 条，"
            f"概念映射 {item['mapped']} 条"
        )
    return lines


def annotation_summary(stats: dict) -> str:
    """栏目 / 语法标注改归字音来源的条数，按规则分类。"""
    rules = "、".join(f"{rule} {count} 条" for rule, count in
                      sorted(stats["annotationRules"].items(), key=lambda kv: (-kv[1], kv[0])))
    return (f"栏目/语法标注改归字音来源（{SOURCE_ID}）：{stats['annotationRecords']} 条"
            f"（{rules}）")


def review_summary(stats: dict) -> str:
    """拿不准、不自动归类的释义：只报条数，完整清单用 --review 打印。"""
    review = stats["review"]
    by_reason: dict[str, int] = {}
    for item in review.values():
        by_reason[item["reason"]] = by_reason.get(item["reason"], 0) + 1
    parts = "、".join(f"{reason} {count} 条释义" for reason, count in
                      sorted(by_reason.items(), key=lambda kv: (-kv[1], kv[0])))
    return (f"待人工确认（不自动归类）：{len(review)} 条释义、"
            f"{sum(item['count'] for item in review.values())} 条记录（{parts}）")


def review_lines(stats: dict) -> list[str]:
    """待人工确认清单：释义、记录数、涉及字表、拿不准的原因。"""
    lines = []
    for gloss, item in sorted(stats["review"].items(), key=lambda kv: (-kv[1]["count"], kv[0])):
        detail = f"（{item['detail']}）" if item.get("detail") else ""
        lines.append(f"  {item['count']:>4} 条  {gloss}  [{'、'.join(item['tables'])}]  "
                     f"{item['reason']}{detail}")
    return lines


def hierarchy_summary(stats: dict) -> str:
    """层级归一的逐类计数：上移、写出小片、保持原值的原因。"""
    item = stats["hierarchy"]
    return (f"层级归一（按 dialect-atlas.js 节点树）：region 由片上移为区 {item['regionUp']} 点、"
            f"group 由区上移为大区 {item['groupUp']} 点、写出 sub（小片）{item['subFilled']} 点；"
            f"region 未知保持原值 {item['unknownRegion']} 点、region 为空保持为空 {item['emptyRegion']} 点、"
            f"group 未知 {item['unknownGroup']} 点、group 为空 {item['emptyGroup']} 点、"
            f"subregion 认不出保留在 notes {item['unresolvedSubregion']} 点；"
            f"本来就对得上、没动 {item['kept']} 点")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写回")
    parser.add_argument("--review", action="store_true",
                        help="打印拿不准、不自动归类的释义清单（不写回）")
    args = parser.parse_args()
    payload, stats = build()
    expected = render(payload)
    summary = (f"补字表：{stats['pendingPlaces']} 个已有调查点、{stats['newPlaces']} 个新调查点、"
               f"{stats['newSources']} 个新来源、{stats['newRecords']} 条新字音记录"
               f"（含栏目/语法标注改归 {stats['annotationRecords']} 条）；"
               f"合计 {len(payload['sources'])} 来源 / {len(payload['places'])} 调查点 / "
               f"{len(payload['records'])} 词条")
    words = (f"词条管道（{WORDS_SOURCE_ID}）：{stats['wordPlaces']} 个调查点 / "
             f"{stats['wordRecords']} 条（A+C），重点点上限 {CAP_FOCUS}、普通点上限 {CAP_NORMAL}")
    mapped = (f"概念映射：{len(stats['mapped'])} 条释义、{sum(stats['mapped'].values())} 条记录"
              f"写入现有概念名，原释义存 gloss")
    detail_lines = "\n".join(word_summary(stats))
    tail = "\n".join([annotation_summary(stats), mapped, review_summary(stats),
                      hierarchy_summary(stats)])
    if args.review:
        print("\n".join(["待人工确认清单（不自动归类）：", *review_lines(stats)]))
        return 0
    if args.check:
        if not OUTPUT.exists():
            fail(f"缺少 {OUTPUT.relative_to(ROOT)}，请先运行 python analysis/build_survey_corpus_ext.py")
        if OUTPUT.read_bytes() != expected:
            fail(f"{OUTPUT.relative_to(ROOT)} 与重新生成的结果不一致，请重新生成")
        print(f"survey-corpus-ext.json 与上游字表一致：{summary}")
        print(f"{words}\n{detail_lines}\n{tail}")
        return 0
    OUTPUT.write_bytes(expected)
    print(f"已写回 {OUTPUT.relative_to(ROOT)}：{summary}")
    print(f"{words}\n{detail_lines}\n{tail}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
