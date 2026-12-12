"""Build the searchable time-space lexicon used by the web atlas.

数据来源是北京大学《汉语方言词汇》（1964）的 CLDF 整理版
lexibank/beidasinitic v5.1。上游文件随仓库固定在
``data/upstream/beidasinitic/``，导入前逐个校验 SHA-256。

运行方式（仓库根目录）::

    python analysis/build_lexicon.py           # 重新生成数据与导入报告
    python analysis/build_lexicon.py --check   # 只校验已提交产物是否与源数据一致

产物：

* ``data/lexicon-records.json``        检索用数据（概念、调查点、出处、记录）
* ``data/lexicon-import-report.json``  导入数量与原因统计
* ``docs/beidasinitic-import-report.md`` 同一份统计的可读版本
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
UPSTREAM = DATA / "upstream" / "beidasinitic"
OPENCC = DATA / "upstream" / "opencc"
DOCS = ROOT / "docs"

PAYLOAD_PATH = DATA / "lexicon-records.json"
REPORT_PATH = DATA / "lexicon-import-report.json"
REPORT_DOC_PATH = DOCS / "beidasinitic-import-report.md"

VARIANT_MAP_PATH = OPENCC / "TSCharacters.txt"
LEGACY_SUBSET_PATH = DATA / "forms_subset.csv"

ERAS = ["汉代", "魏晋南北朝", "宋代", "明清", "近现代"]
SURVEY_ERA = "近现代"
SURVEY_SOURCE = "beida1964"
SURVEY_TYPE = "survey"
HISTORICAL_TYPE = "historical"

# 上游 DialectGroup 是英文标签，网页统一显示中文分区名。
DIALECT_GROUP_ZH = {
    "Mandarin": "官话",
    "Wu": "吴语",
    "Yue": "粤语",
    "Min": "闽语",
    "Hakka": "客家话",
    "Xiang": "湘语",
    "Gan": "赣语",
}

# 仓库此前把 151_sweetpotato 标为“番薯”，上游释义是“甘薯”。
# 全量导入以上游释义为准，旧称作为同义词保留，检索两者都能命中。
CONCEPT_ALIASES = {
    "151_sweetpotato": ["番薯"],
}

# 侧栏的常用概念按钮，取自上游概念编号。
EXAMPLE_CONCEPTS = ["159_eggplant", "63_tiger", "151_sweetpotato", "1_sun", "2_moon"]

# 整理版词形字段里混入的数字化痕迹：词条末尾的调查点英文名、脚注编号。
DOCULECT_SUFFIX = re.compile(r"\.(?:[A-Za-z_]+)$")
DIGITS = re.compile(r"\d+")

# 有音无字的占位符：整理版写 囗，原始词表写 ! 或 □。
PLACEHOLDERS = frozenset("囗□!")

HISTORICAL_RECORDS = [
    {
        "id": "hist-fangyan-han-lifu",
        "concept": "老虎", "form": "李父", "era": "汉代", "place": "陈、魏、宋、楚之间",
        "region": "中原至荆楚", "group": "历史区域词", "longitude": 113.5, "latitude": 33.5,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "虎，陈、魏、宋、楚之间或谓之李父。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高",
    },
    {
        "id": "hist-fangyan-han-lier",
        "concept": "老虎", "form": "李耳", "era": "汉代", "place": "江淮南楚之间",
        "region": "江淮至南楚", "group": "历史区域词", "longitude": 116.5, "latitude": 30.8,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "江、淮、南楚之间谓之李耳。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高",
    },
    {
        "id": "hist-fangyan-han-wutu",
        "concept": "老虎", "form": "於菟", "era": "汉代", "place": "江淮南楚之间",
        "region": "江淮至南楚", "group": "历史区域词", "longitude": 112.5, "latitude": 29.5,
        "reading": "wūtú", "source": "扬雄《方言》第八", "sourceDetail": "江、淮、南楚之间或谓之於菟。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高",
    },
    {
        "id": "hist-fangyan-han-bodu",
        "concept": "老虎", "form": "伯都", "era": "汉代", "place": "关东西",
        "region": "关中及关东", "group": "历史区域词", "longitude": 109.0, "latitude": 34.5,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "自关东西或谓之伯都。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高",
    },
    {
        "id": "hist-mianshui-song-luosu",
        "concept": "茄子", "form": "落苏", "era": "宋代", "place": "杭州一带",
        "region": "吴地", "group": "吴语历史层", "longitude": 120.15, "latitude": 30.28,
        "reading": "", "source": "王辟之《渑水燕谈录》", "sourceDetail": "记载杭州一带称茄为落苏。",
        "sourceUrl": "https://sh.people.com.cn/BIG5/n2/2021/0817/c134819-34871208.html", "confidence": "中高",
    },
    {
        "id": "hist-laoxuean-song-luosu",
        "concept": "茄子", "form": "落苏", "era": "宋代", "place": "吴地",
        "region": "吴地", "group": "吴语历史层", "longitude": 120.6, "latitude": 31.3,
        "reading": "", "source": "陆游《老学庵笔记》", "sourceDetail": "今吴人正谓之落苏。",
        "sourceUrl": "https://www.songjiang.gov.cn/sjsz/sjdfls/rnwysjh/files/basic-html/page471.html", "confidence": "高",
    },
    {
        "id": "hist-guangdongxinyu-mingqing-aigua",
        "concept": "茄子", "form": "矮瓜", "era": "明清", "place": "广州、东莞",
        "region": "岭南", "group": "粤语历史层", "longitude": 113.4, "latitude": 23.1,
        "reading": "", "source": "屈大均《广东新语》卷二十七", "sourceDetail": "茄一名矮瓜，产东莞者特圆，名荷包茄。",
        "sourceUrl": "https://www.shidianguji.com/book/CADAL02086868/chapter/1lb0f1d6flana", "confidence": "高",
    },
    {
        "id": "hist-nongzhengquanshu-mingqing-ganshu",
        "concept": "番薯", "form": "甘薯", "era": "明清", "place": "江、湖、闽中",
        "region": "东南地区", "group": "历史植物名", "longitude": 117.5, "latitude": 27.0,
        "reading": "", "source": "徐光启《农政全书》卷二十七", "sourceDetail": "《图经》云：江、湖、闽中出甘薯。",
        "sourceUrl": "https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%8D%89%E6%9C%A8%E5%85%B8/%E7%AC%AC054%E5%8D%B7", "confidence": "高",
    },
    {
        "id": "hist-nongzhengquanshu-mingqing-fanshu",
        "concept": "番薯", "form": "番薯", "era": "明清", "place": "福建",
        "region": "闽地", "group": "闽语历史层", "longitude": 118.5, "latitude": 26.0,
        "reading": "", "source": "徐光启《农政全书》卷二十七", "sourceDetail": "记述番薯由海外传入并在福建传播。",
        "sourceUrl": "https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%8D%89%E6%9C%A8%E5%85%B8/%E7%AC%AC054%E5%8D%B7", "confidence": "中高",
    },
]


class UpstreamError(RuntimeError):
    """上游文件与固定版本不一致时抛出。"""


def read_csv(path: Path, delimiter: str = ",") -> list[dict[str, str]]:
    with path.open(encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle, delimiter=delimiter))


def load_manifest(base: Path = UPSTREAM) -> dict:
    return json.loads((base / "manifest.json").read_text(encoding="utf-8"))


def verify_files(base: Path, manifest: dict) -> None:
    """确认随仓库固定的上游文件就是清单记录的那一版。"""
    for entry in manifest["files"]:
        path = base / entry["path"]
        if not path.exists():
            raise UpstreamError(f"缺少上游文件：{manifest['name']} {entry['path']}")
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        if digest != entry["sha256"]:
            raise UpstreamError(f"上游文件校验失败：{entry['path']}（期望 {entry['sha256']}，实际 {digest}）")


def verify_upstream(manifest: dict) -> None:
    verify_files(UPSTREAM, manifest)


def load_variant_map() -> dict[str, str]:
    """繁体到简体的单字对照，取 OpenCC 候选列表的第一个字。"""
    verify_files(OPENCC, load_manifest(OPENCC))
    mapping: dict[str, str] = {}
    for line in VARIANT_MAP_PATH.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        key, _, values = line.partition("\t")
        mapping[key] = values.split()[0]
    return mapping


def to_simplified(text: str, variants: dict[str, str]) -> str:
    return "".join(variants.get(char, char) for char in text)


def toneless_pinyin(value: str) -> str:
    decomposed = unicodedata.normalize("NFD", value)
    stripped = "".join(char for char in decomposed if unicodedata.category(char) != "Mn")
    return "".join(unicodedata.normalize("NFC", stripped).split()).lower()


def has_han(text: str) -> bool:
    return any("\u4e00" <= char <= "\u9fff" for char in text)


def has_written_form(text: str) -> bool:
    """词形里至少有一个真正的汉字，占位符不算。"""
    return any(
        "\u4e00" <= char <= "\u9fff" and char not in PLACEHOLDERS for char in text
    )


def unindexable_reason(form: str, source_form: str) -> str:
    """词形里没有可索引的汉字时返回原因，否则返回空串。"""
    if has_written_form(form):
        return ""
    if not has_han(form):
        return "source_marks_missing_character" if "!" in source_form else "source_form_empty"
    return "form_is_placeholder_only"


def clean_form(value: str) -> tuple[str, set[str]]:
    """去掉整理版词形里的数字化痕迹，保留原书的字形。

    返回清理后的字形和实际做过的处理，供导入报告统计。
    """
    applied: set[str] = set()
    text = "".join(value.split())
    if DOCULECT_SUFFIX.search(text):
        applied.add("doculect_suffix_removed")
        text = DOCULECT_SUFFIX.sub("", text)
    if DIGITS.search(text):
        applied.add("footnote_digits_removed")
        text = DIGITS.sub("", text)
    return text, applied


def source_form_text(value: str) -> str:
    """原书字形：原样保留，只去掉排版空白。

    上游原始词表用 ``!`` 和 ``□`` 表示有音无字，整理版统一写成 ``囗``，
    这里不改写占位符，差异留给读者对照。
    """
    return "".join(value.split())


def note_text(value: str) -> str:
    return value.replace("**", "").replace("//", "").strip()


class Ledger:
    """按记录标识登记记录，重复输入只合并不新增。"""

    def __init__(self) -> None:
        self.records: dict[str, dict] = {}
        self.merged: Counter[str] = Counter()

    def add(self, record: dict, duplicate_reason: str) -> bool:
        if record["id"] in self.records:
            self.merged[duplicate_reason] += 1
            return False
        self.records[record["id"]] = record
        return True


@dataclass(frozen=True)
class SurveyContext:
    """把一条整理版词形还原成记录所需的对照表。"""

    concept_by_id: dict[str, dict]
    doculect_by_language: dict[str, str]
    raw_index: dict[tuple[str, str, int], dict]
    variants: dict[str, str]


def build(data_dir: Path = DATA) -> tuple[dict, dict]:
    """读取固定版本的上游数据，返回 (检索数据, 导入报告)。"""
    manifest = load_manifest()
    verify_upstream(manifest)
    variants = load_variant_map()

    parameters = read_csv(UPSTREAM / "cldf" / "parameters.csv")
    languages = read_csv(UPSTREAM / "cldf" / "languages.csv")
    forms = read_csv(UPSTREAM / "cldf" / "forms.csv")
    raw_rows = read_csv(UPSTREAM / "raw" / "words.tsv", delimiter="\t")

    concepts, concept_by_name, concept_by_id = build_concepts(parameters, raw_rows, variants)
    places = build_places(languages, variants)
    sources = {SURVEY_SOURCE: survey_source(manifest)}

    ledger = Ledger()
    cleanup = Counter()
    unindexable: list[dict] = []

    context = SurveyContext(
        concept_by_id=concept_by_id,
        doculect_by_language={row["ID"]: row["Name"] for row in languages},
        raw_index=index_raw_rows(raw_rows),
        variants=variants,
    )
    for row in forms:
        record, notes, reason = survey_record(row, context)
        ledger.add(record, "upstream_duplicate")
        cleanup.update(notes)
        if reason:
            unindexable.append({"id": record["id"], "reason": reason})

    historical_only = add_historical_records(
        ledger, concepts, concept_by_name, places, sources, variants
    )

    legacy_path = data_dir / LEGACY_SUBSET_PATH.name
    legacy_rows = read_csv(legacy_path) if legacy_path.exists() else []
    for row in legacy_rows:
        record, _, _ = survey_record(row, context)
        ledger.add(record, "legacy_subset_duplicate")

    payload = {
        "meta": {
            "title": "方言地图词语时空检索数据",
            "generatedBy": "analysis/build_lexicon.py",
            "upstream": {
                "name": manifest["name"],
                "version": manifest["version"],
                "commit": manifest["commit"],
                "doi": manifest["doi"],
                "doiUrl": manifest["doiUrl"],
                "license": manifest["license"],
                "releaseUrl": manifest["releaseUrl"],
            },
            "original": manifest["original"],
            "counts": {
                "concepts": len(concepts),
                "places": len(places),
                "records": len(ledger.records),
                "survey": sum(1 for r in ledger.records.values() if r["type"] == SURVEY_TYPE),
                "historical": sum(1 for r in ledger.records.values() if r["type"] == HISTORICAL_TYPE),
            },
            "examples": [concept_by_id[cid]["name"] for cid in EXAMPLE_CONCEPTS],
        },
        "eras": ERAS,
        "concepts": concepts,
        "places": places,
        "sources": sources,
        "records": list(ledger.records.values()),
    }

    report = build_report(
        manifest=manifest,
        parameters=parameters,
        languages=languages,
        forms=forms,
        payload=payload,
        merged=ledger.merged,
        cleanup=cleanup,
        unindexable=unindexable,
        historical_only=historical_only,
        legacy_rows=legacy_rows,
    )
    return payload, report


def build_concepts(parameters, raw_rows, variants) -> tuple[list[dict], dict[str, dict], dict[str, dict]]:
    pinyin_by_number: dict[str, str] = {}
    for row in raw_rows:
        pinyin_by_number.setdefault(row["BEIDA_ID"], row["PINYIN"])

    concepts = []
    by_name: dict[str, dict] = {}
    by_id: dict[str, dict] = {}
    for row in parameters:
        number = int(row["Number"])
        gloss = row["Chinese_Gloss"].strip()
        name = to_simplified(gloss, variants)
        pinyin = pinyin_by_number.get(str(number), "")
        concept = {
            "id": row["ID"],
            "number": number,
            "name": name,
            "gloss": gloss,
            "english": row["Name"],
            "pinyin": pinyin,
            "pinyinKey": toneless_pinyin(pinyin),
        }
        aliases = CONCEPT_ALIASES.get(row["ID"])
        if aliases:
            concept["aliases"] = aliases
        concepts.append(concept)
        by_id[row["ID"]] = concept
        by_name[name] = concept
        for alias in aliases or []:
            by_name[alias] = concept
    return concepts, by_name, by_id


def build_places(languages, variants) -> list[dict]:
    places = []
    for row in languages:
        places.append(
            {
                "id": row["ID"],
                "name": to_simplified(row["ChineseName"], variants),
                "nameUpstream": row["ChineseName"],
                "group": DIALECT_GROUP_ZH.get(row["DialectGroup"], row["DialectGroup"]),
                "groupUpstream": row["DialectGroup"],
                "longitude": float(row["Longitude"]),
                "latitude": float(row["Latitude"]),
                "kind": SURVEY_TYPE,
            }
        )
    return places


def survey_source(manifest: dict) -> dict:
    original = manifest["original"]
    return {
        "name": "北京大学《汉语方言词汇》",
        "detail": f"{original['citationZh']}；CLDF整理版 {manifest['version']}",
        "url": manifest["doiUrl"],
        "surveyPeriod": original["surveyPeriod"],
        "publishedYear": original["publishedYear"],
        "edition": f"{manifest['name']} {manifest['version']}",
        "license": manifest["license"],
        "confidence": "高",
    }


def index_raw_rows(raw_rows) -> dict[tuple[str, str, int], dict]:
    """按 (调查点, 概念编号, 词表内顺序) 索引原始词表，与整理版记录一一对应。"""
    counters: Counter[tuple[str, str]] = Counter()
    index: dict[tuple[str, str, int], dict] = {}
    for row in raw_rows:
        key = (row["DOCULECT"], row["BEIDA_ID"])
        counters[key] += 1
        index[(row["DOCULECT"], row["BEIDA_ID"], counters[key])] = row
    return index


def survey_record(row, context) -> tuple[dict, Counter, str]:
    concept = context.concept_by_id.get(row["Parameter_ID"])
    if concept is None:
        raise UpstreamError(f"词形 {row['ID']} 指向未知概念 {row['Parameter_ID']}")

    doculect = context.doculect_by_language.get(row["Language_ID"])
    if doculect is None:
        raise UpstreamError(f"词形 {row['ID']} 指向未知调查点 {row['Language_ID']}")

    raw = context.raw_index.get((doculect, str(concept["number"]), upstream_order(row["ID"])))
    if raw is None:
        raise UpstreamError(f"词形 {row['ID']} 在原始词表中找不到对应记录")
    if raw["BENZI"] != row["Benzi"] or raw["VALUE"] != row["Value"]:
        raise UpstreamError(f"词形 {row['ID']} 与原始词表记录不对应，页码无法确认")

    notes: Counter[str] = Counter()
    form, applied = clean_form(row["Benzi"])
    notes.update(applied)
    source_form = source_form_text(raw["BENZI_IN_SOURCE"])
    if "囗" in form:
        notes["placeholder_box_kept"] += 1

    reason = unindexable_reason(form, source_form)
    if reason:
        form = ""

    record = {
        "id": row["ID"],
        "type": SURVEY_TYPE,
        "concept": concept["name"],
        "form": form,
        "formKey": to_simplified(form, context.variants),
        "ipa": row["Value"],
        "place": row["Language_ID"],
        "era": SURVEY_ERA,
        "source": SURVEY_SOURCE,
        "page": int(raw["PAGE"]),
    }
    if reason:
        record["written"] = False
    if source_form and source_form != form:
        record["sourceForm"] = source_form
    note = note_text(raw["NOTE"])
    if note:
        record["note"] = note
    return record, notes, reason


def upstream_order(form_id: str) -> int:
    return int(form_id.rsplit("-", 1)[1])


def add_historical_records(ledger, concepts, concept_by_name, places, sources, variants) -> list[str]:
    historical_only: list[str] = []
    for item in HISTORICAL_RECORDS:
        concept = concept_by_name.get(item["concept"])
        if concept is None:
            concept = {
                "id": f"hist-{item['id']}",
                "number": 0,
                "name": item["concept"],
                "gloss": item["concept"],
                "english": "",
                "pinyin": "",
                "pinyinKey": "",
            }
            concepts.append(concept)
            concept_by_name[concept["name"]] = concept
            historical_only.append(concept["name"])

        if not any(place["id"] == item["place"] for place in places):
            places.append(
                {
                    "id": item["place"],
                    "name": item["place"],
                    "nameUpstream": item["place"],
                    "group": item["group"],
                    "region": item["region"],
                    "longitude": item["longitude"],
                    "latitude": item["latitude"],
                    "kind": HISTORICAL_TYPE,
                }
            )

        sources[item["id"]] = {
            "name": item["source"],
            "detail": item["sourceDetail"],
            "url": item["sourceUrl"],
            "confidence": item["confidence"],
        }

        record = {
            "id": item["id"],
            "type": HISTORICAL_TYPE,
            "concept": concept["name"],
            "form": item["form"],
            "formKey": to_simplified(item["form"], variants),
            "place": item["place"],
            "era": item["era"],
            "source": item["id"],
        }
        if item["reading"]:
            record["ipa"] = item["reading"]
        ledger.add(record, "historical_duplicate")
    return historical_only


def build_report(*, manifest, parameters, languages, forms, payload, merged, cleanup, unindexable, historical_only, legacy_rows) -> dict:
    records = payload["records"]
    survey = [record for record in records if record["type"] == SURVEY_TYPE]
    return {
        "upstream": {
            "name": manifest["name"],
            "version": manifest["version"],
            "commit": manifest["commit"],
            "doi": manifest["doi"],
            "license": manifest["license"],
            "citation": manifest["original"]["citation"],
            "concepts": len(parameters),
            "forms": len(forms),
            "places": len(languages),
        },
        "imported": {
            "records": len(records),
            "survey": len(survey),
            "historical": len(records) - len(survey),
            "legacyRowsRead": len(legacy_rows),
        },
        "merged": {
            "total": sum(merged.values()),
            "byReason": dict(sorted(merged.items())),
        },
        "unindexable": {
            "total": len(unindexable),
            "byReason": dict(sorted(Counter(item["reason"] for item in unindexable).items())),
            "recordIds": [item["id"] for item in unindexable],
        },
        "cleanup": dict(sorted(cleanup.items())),
        "concepts": {
            "imported": len(payload["concepts"]),
            "aliases": {cid: aliases for cid, aliases in CONCEPT_ALIASES.items()},
            "historicalOnly": historical_only,
        },
        "places": {
            "survey": sum(1 for place in payload["places"] if place["kind"] == SURVEY_TYPE),
            "historical": sum(1 for place in payload["places"] if place["kind"] == HISTORICAL_TYPE),
        },
    }


def render_json(payload: dict) -> str:
    """每条记录一行，便于在版本库里逐条核对差异。"""
    head = {key: value for key, value in payload.items() if key != "records"}
    head_text = json.dumps(head, ensure_ascii=False, separators=(",", ":"))
    records = ",\n".join(
        json.dumps(record, ensure_ascii=False, separators=(",", ":")) for record in payload["records"]
    )
    return head_text[:-1] + ',"records":[\n' + records + "\n]}\n"


UNINDEXABLE_REASON_ZH = {
    "source_marks_missing_character": "原书有音无字（原始词表以 ! 标注），整理版词形字段只剩脚注编号",
    "source_form_empty": "原始词表的词形栏为空，整理版词形字段只剩脚注编号",
    "form_is_placeholder_only": "词形只有缺字占位符 囗，没有可索引的汉字",
}
MERGE_REASON_ZH = {
    "legacy_subset_duplicate": "旧 data/forms_subset.csv 的记录已在全量数据中，按记录标识合并",
    "upstream_duplicate": "上游词形表内记录标识重复",
    "historical_duplicate": "历史记录标识重复",
}
CLEANUP_ZH = {
    "doculect_suffix_removed": "词形末尾混入的调查点英文名（如“.Xiamen”）已去除",
    "footnote_digits_removed": "词形中混入的脚注编号已去除",
    "placeholder_box_kept": "词形含缺字占位符 囗，原样保留；只有占位符的记录不建词形索引",
}


def render_report_markdown(payload: dict, report: dict) -> str:
    upstream = report["upstream"]
    imported = report["imported"]
    merged = report["merged"]
    unindexable = report["unindexable"]
    places = {place["id"]: place for place in payload["places"]}
    records = payload["records"]
    by_form = [record for record in records if record["form"] == "矮瓜"]
    same_place = [
        record for record in records if record["place"] == "Suzhou" and record["concept"] == "茄子"
    ]
    homograph = {record["concept"] for record in records if record["form"] == "俺"}

    lines = [
        "# 北大《汉语方言词汇》全量导入报告",
        "",
        "本文件由 `python analysis/build_lexicon.py` 生成，数字与 `data/lexicon-import-report.json` 一致。",
        "",
        "## 固定版本",
        "",
        f"- 整理版：{upstream['name']} {upstream['version']}（commit `{upstream['commit']}`）",
        f"- 整理版 DOI：<https://doi.org/{upstream['doi']}>",
        f"- 许可：{upstream['license']}",
        f"- 原始著录：{upstream['citation']}",
        f"- 原始词表：{payload['meta']['original']['citationZh']}",
        f"- 调查年代：{payload['meta']['original']['surveyPeriod']}；出版年份：{payload['meta']['original']['publishedYear']}",
        f"- 记录标识：`cldf/forms.csv` 的 `ID` 字段，例如 `{records[0]['id']}`",
        "- 固定文件与 SHA-256 见 `data/upstream/beidasinitic/manifest.json`",
        "- 简体检索键用的 OpenCC 对照表固定在 `data/upstream/opencc/manifest.json`",
        "",
        "## 数量对照",
        "",
        "| 项目 | 上游 | 导入结果 | 说明 |",
        "| --- | --- | --- | --- |",
        f"| 概念 | {upstream['concepts']} | {report['concepts']['imported']} | 全部导入，概念名用上游释义 |",
        f"| 词形 | {upstream['forms']} | {imported['survey']} | 每条词形一条记录，同地异称、同形异义都保留 |",
        f"| 调查点 | {upstream['places']} | {report['places']['survey']} | 全部导入，附坐标与方言分区；显示名用简体，上游写法保留在 `nameUpstream` |",
        f"| 历史记录 | — | {imported['historical']} | 沿用仓库已有记录 |",
        f"| 记录合计 | — | {imported['records']} | 检索数据 `data/lexicon-records.json` |",
        "",
        "## 合并",
        "",
        f"重复输入 {merged['total']} 条，全部按记录标识合并，没有产生重复记录。",
        "",
    ]
    for reason, count in merged["byReason"].items():
        lines.append(f"- {count} 条：{MERGE_REASON_ZH.get(reason, reason)}")
    lines += [
        "",
        "重新运行导入脚本不会新增记录：脚本按记录标识登记，同一标识只保留一条。",
        "",
        "## 无法索引",
        "",
        f"{unindexable['total']} 条记录没有可索引的汉字（词形为空或只有缺字占位符），仍按概念、调查地、音标和出处检索。",
        "",
    ]
    for reason, count in unindexable["byReason"].items():
        lines.append(f"- {count} 条：{UNINDEXABLE_REASON_ZH.get(reason, reason)}")
    lines += [
        "",
        "受影响记录示例：" + "、".join(f"`{rid}`" for rid in unindexable["recordIds"][:5]),
        "完整清单见 `data/lexicon-import-report.json` 的 `unindexable.recordIds`。",
        "",
        "## 词形清理",
        "",
    ]
    for key, count in report["cleanup"].items():
        lines.append(f"- {count} 条：{CLEANUP_ZH.get(key, key)}")
    lines += [
        "",
        "清理只针对数字化痕迹。原书字形与词形不同时保存在记录的 `sourceForm` 字段，占位符按上游原样保留（整理版写 `囗`，原始词表写 `!` 或 `□`）；音标保持上游原样。",
        "",
        "## 概念名",
        "",
    ]
    for concept_id, aliases in report["concepts"]["aliases"].items():
        concept = next(item for item in payload["concepts"] if item["id"] == concept_id)
        lines.append(f"- `{concept_id}`：上游释义“{concept['gloss']}”，旧称 {'、'.join(aliases)} 作为同义词保留")
    if report["concepts"]["historicalOnly"]:
        lines.append("- 仅见于历史记录的概念：" + "、".join(report["concepts"]["historicalOnly"]))
    lines += [
        "",
        "## 双向查回示例",
        "",
    ]
    if same_place and by_form:
        lines += [
            f"- 概念查词形：检索“茄子”，苏州同一调查点有 {len(same_place)} 条记录（{'、'.join(record['form'] for record in same_place)}），"
            f"广州称“{by_form[0]['form']}”。",
            f"- 词形查概念：检索“{by_form[0]['form']}”，得到概念“{by_form[0]['concept']}”，调查地{places[by_form[0]['place']]['name']}，"
            f"出处《汉语方言词汇》第 {by_form[0]['page']} 页，记录标识 `{by_form[0]['id']}`。",
        ]
    if homograph:
        lines.append(
            f"- 同形异义：词形“俺”对应 {len(homograph)} 个概念（{'、'.join(sorted(homograph))}），分别保留。"
        )
    lines.append("")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description="导入北大《汉语方言词汇》CLDF 整理版")
    parser.add_argument("--check", action="store_true", help="只校验已提交产物是否与源数据一致")
    args = parser.parse_args()

    payload, report = build()
    outputs = (
        (PAYLOAD_PATH, render_json(payload)),
        (REPORT_PATH, json.dumps(report, ensure_ascii=False, indent=2) + "\n"),
        (REPORT_DOC_PATH, render_report_markdown(payload, report)),
    )

    if args.check:
        problems = [
            path.relative_to(ROOT).as_posix()
            for path, text in outputs
            if not path.exists() or path.read_text(encoding="utf-8") != text
        ]
        if problems:
            print("以下产物与源数据不一致，请重新运行导入：" + "、".join(problems))
            return 1
        print("已提交产物与源数据一致")
        return 0

    for path, text in outputs:
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {len(payload['records'])} searchable records")
    print(f"Concepts {report['upstream']['concepts']} / forms {report['upstream']['forms']} / places {report['upstream']['places']}")
    print(f"Merged {report['merged']['total']} duplicate inputs; {report['unindexable']['total']} records without an indexable written form")
    return 0


if __name__ == "__main__":
    sys.exit(main())
