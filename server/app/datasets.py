"""数据集定义：仓库里每个数据文件对应一个数据集。

后台把五个数据文件都管起来，但它们各自沿用原来的字段名、键顺序与排版：

| 数据集 | 文件 | 覆盖内容 |
| --- | --- | --- |
| `survey-supplement` | `data/survey-supplement.json` | 刘俐李等《核心词·特征词集》 |
| `lexicon-records` | `data/lexicon-records.json` | 北大《汉语方言词汇》CLDF 版与历史词例 |
| `survey-corpus-ext` | `data/survey-corpus-ext.json` | 近现代补充语料最终版 |
| `historical-lexicon` | `data/historical-lexicon.json` | 历史文献词例 |
| `atlas-data` | `data/atlas-data.js` | 历史图层 |

库内编号统一写成「数据集:文件内编号」，文件里同名的调查点、来源因此不会互相覆盖。
导出时用 raw 列保存的原始行作底稿，只覆盖被改动的字段，字段顺序、空值与数值类型
都与原文件一致。
"""

from __future__ import annotations

import json
from typing import Any

SURVEY_SUPPLEMENT = "survey-supplement"
LEXICON_RECORDS = "lexicon-records"
SURVEY_CORPUS_EXT = "survey-corpus-ext"
HISTORICAL_LEXICON = "historical-lexicon"
ATLAS_DATA = "atlas-data"

DATASETS: dict[str, dict[str, Any]] = {
    SURVEY_SUPPLEMENT: {
        "file": "survey-supplement.json",
        "label": "近现代补充语料（刘俐李等）",
        "scope": "modern",
        "placeKind": "survey",
        "collections": ("sources", "places", "concepts", "records"),
    },
    LEXICON_RECORDS: {
        "file": "lexicon-records.json",
        "label": "词语时空检索数据（北大词表与历史词例）",
        "scope": "modern",
        "placeKind": "survey",
        "collections": ("concepts", "places", "sources", "records"),
    },
    SURVEY_CORPUS_EXT: {
        "file": "survey-corpus-ext.json",
        "label": "近现代补充语料最终版",
        "scope": "modern",
        "placeKind": "survey",
        "collections": ("sources", "places", "records"),
    },
    HISTORICAL_LEXICON: {
        "file": "historical-lexicon.json",
        "label": "历史文献词例",
        "scope": "historical-lexicon",
        "placeKind": "historical",
        "collections": ("sources", "places", "passages"),
    },
    ATLAS_DATA: {
        "file": "atlas-data.js",
        "label": "历史图层",
        "scope": "historical-atlas",
        "placeKind": "historical",
        "collections": ("sources", "eras"),
    },
}

# --------------------------------------------------------------------------- 记录性质

#: 词条：concept 是概念，word 是词形。
LEXEME = "lexeme"
#: 字音：word 是单个汉字（或 IDS 描述），phonetic 是读音，concept 是该字释义。
CHARACTER = "character"
ENTRY_KINDS = (LEXEME, CHARACTER)
ENTRY_KIND_LABELS = {LEXEME: "词条", CHARACTER: "字音"}

#: 按来源区分记录性质。未列出的来源一律按词条处理。
ENTRY_KIND_BY_SOURCE: dict[str, dict[str, str]] = {
    SURVEY_CORPUS_EXT: {
        "hou2004": LEXEME,
        "yongziguifan2017": CHARACTER,
        "mcpdict": CHARACTER,
    },
}

#: 表意文字描述符，字音记录的 word 可以是 IDS 串而不是单个汉字。
IDS_OPERATORS = "⿰⿱⿲⿳⿴⿵⿶⿷⿸⿹⿺⿻"


def entry_kind_for(dataset: str, source_file_id: str) -> str:
    return ENTRY_KIND_BY_SOURCE.get(dataset, {}).get(source_file_id, LEXEME)


def is_single_glyph(word: str) -> bool:
    """字音的 word 必须是单个字符，或者是 IDS 描述串。"""
    text = (word or "").strip()
    if not text:
        return False
    return len(text) == 1 or any(op in text for op in IDS_OPERATORS)


# --------------------------------------------------------------------------- 字段映射

# 值以 # 开头的目标不是接口字段，导出时由 exporter 解析：
#   #id        去掉数据集前缀后的文件内编号
#   #place     地点引用（外键优先，退回原值）
#   #source    来源引用（外键优先，退回原值）
#   #sourceIds 调查点的来源编号列表
#   #sources   历史要素的来源编号列表
SOURCE_KEYS = {
    "id": "#id",
    "name": "name",
    "authors": "authors",
    "year": "year",
    "publishedYear": "year",
    "publisher": "publisher",
    "locator": "locator",
    "url": "url",
    "doi": "doi",
    "license": "license",
    "kind": "kind",
    "surveyPeriod": "surveyPeriod",
    "edition": "edition",
    "detail": "detail",
    "short": "short",
    "origin": "origin",
    "confidence": "confidence",
    "notes": "notes",
    "parallels": "parallels",
}

PLACE_KEYS = {
    "id": "#id",
    "name": "name",
    "nameUpstream": "nameUpstream",
    "kind": "kind",
    "adminPath": "adminPath",
    "province": "province",
    "city": "city",
    "county": "county",
    "town": "town",
    "village": "village",
    "latitude": "latitude",
    "longitude": "longitude",
    "precision": "precision",
    "coordSource": "coordSource",
    "group": "group",
    "region": "region",
    "subregion": "subregion",
    "glottocode": "glottocode",
    "surveyYear": "surveyYear",
    "sourceIds": "#sourceIds",
    "notes": "notes",
}

CONCEPT_KEYS = {
    "id": "#id",
    "name": "name",
    "number": "number",
    "parameterId": "parameterId",
    "english": "english",
    "gloss": "gloss",
    "originalGloss": "originalGloss",
    "concepticon": "concepticon",
    "notes": "notes",
}

RECORD_KEYS = {
    "id": "#id",
    "placeId": "#place",
    "place": "#place",
    "sourceId": "#source",
    "source": "#source",
    "concept": "concept",
    "conceptId": "conceptId",
    "word": "word",
    "form": "word",
    "formKey": "formKey",
    "phonetic": "phonetic",
    "ipa": "phonetic",
    "gloss": "gloss",
    "locator": "locator",
    "page": "locator",
    "confidence": "confidence",
    "era": "era",
    "type": "type",
    "originalId": "originalId",
    "sourceLine": "sourceLine",
    "originalCharacters": "originalCharacters",
    "written": "written",
    "note": "note",
}

HISTORICAL_WORD_KEYS = {
    "id": "#id",
    "concept": "concept",
    "form": "form",
    "historyId": "historyId",
    "note": "note",
    "scope": "scope",
    "anchor": "anchor",
    "aliases": "aliases",
    "formAliases": "formAliases",
}

FEATURE_KEYS = {
    "id": "#id",
    "kind": "kind",
    "name": "name",
    "original": "original",
    "placeId": "placeRef",
    "date": "date",
    "precision": "precision",
    "sources": "#sources",
    "basis": "basis",
    "direction": "direction",
    "coordinates": "coordinates",
}

KEY_MAPS: dict[str, dict[str, dict[str, str]]] = {
    SURVEY_SUPPLEMENT: {
        "sources": SOURCE_KEYS,
        "places": PLACE_KEYS,
        "concepts": CONCEPT_KEYS,
        "records": RECORD_KEYS,
    },
    LEXICON_RECORDS: {
        "sources": SOURCE_KEYS,
        "places": PLACE_KEYS,
        "concepts": CONCEPT_KEYS,
        "records": RECORD_KEYS,
    },
    SURVEY_CORPUS_EXT: {
        "sources": SOURCE_KEYS,
        "places": PLACE_KEYS,
        "records": RECORD_KEYS,
    },
    HISTORICAL_LEXICON: {
        "sources": SOURCE_KEYS,
        "places": PLACE_KEYS,
        "historical-words": HISTORICAL_WORD_KEYS,
    },
    ATLAS_DATA: {
        "sources": SOURCE_KEYS,
        "historical-features": FEATURE_KEYS,
    },
}


def resource_of(dataset: str, collection: str) -> str:
    """文件里的集合名对应后台的哪个资源。"""
    if collection in {"sources", "places", "concepts", "records"}:
        return collection
    if collection == "passages":
        return "historical-words"
    if collection == "eras":
        return "historical-features"
    return collection


# --------------------------------------------------------------------------- 编号


def db_id(dataset: str, file_id: str) -> str:
    return f"{dataset}:{file_id}"


def file_id(dataset: str, stored_id: Any) -> str:
    """把库内编号还原成文件里的编号。"""
    text = "" if stored_id is None else str(stored_id)
    prefix = f"{dataset}:"
    return text[len(prefix):] if text.startswith(prefix) else text


# --------------------------------------------------------------------------- 排版

STYLE_INDENT = "indent2"
STYLE_COMPACT = "compact"
STYLE_COMPACT_LINES = "compact-lines"


def dump_row(row: dict[str, Any]) -> str:
    return json.dumps(row, ensure_ascii=False, separators=(",", ":"))


def dump_document(obj: dict[str, Any], style: str, *, array_key: str = "records") -> str:
    """按原文件的排版把顶层对象写成文本（不含文件头与结尾）。"""
    if style == STYLE_COMPACT_LINES and array_key in obj:
        head = {key: value for key, value in obj.items() if key != array_key}
        text = json.dumps(head, ensure_ascii=False, separators=(",", ":"))
        body = ",\n".join(dump_row(row) for row in obj[array_key])
        return text[:-1] + f',"{array_key}":[\n' + body + "\n]}"
    if style in (STYLE_COMPACT, STYLE_COMPACT_LINES):
        return json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    return json.dumps(obj, ensure_ascii=False, indent=2)


def detect_style(text: str, obj: dict[str, Any], *, array_key: str = "records") -> str:
    """找出能把解析结果原样写回去的排版。"""
    for style in (STYLE_COMPACT_LINES, STYLE_COMPACT, STYLE_INDENT):
        if dump_document(obj, style, array_key=array_key) == text:
            return style
    return STYLE_INDENT


def detect_key_order(rows: list[dict[str, Any]]) -> list[str]:
    """取出现最多的键顺序，作为后台新增行的默认顺序。"""
    counts: dict[tuple[str, ...], int] = {}
    for row in rows:
        key = tuple(row.keys())
        counts[key] = counts.get(key, 0) + 1
    if not counts:
        return []
    best = max(counts.items(), key=lambda item: (item[1], len(item[0])))[0]
    return list(best)


# --------------------------------------------------------------------------- 取值比较


def same_value(left: Any, right: Any) -> bool:
    """判断导出的当前值是否与原文件一致；一致时保留原文件的写法与类型。"""
    if left is right:
        return True
    if isinstance(left, bool) != isinstance(right, bool):
        return False
    if left is None or right is None:
        return left in ("", None) and right in ("", None)
    if left == right:
        return True
    numeric = (int, float)
    if isinstance(left, numeric) and isinstance(right, numeric):
        return float(left) == float(right)
    if isinstance(left, str) and isinstance(right, numeric):
        try:
            return float(left) == float(right)
        except ValueError:
            return False
    if isinstance(right, str) and isinstance(left, numeric):
        try:
            return float(left) == float(right)
        except ValueError:
            return False
    return False
