"""导出：把数据库内容写成仓库里的 JSON 形态。

两套字段名：
- api 模式：与后台接口一致，编号即库内编号，导出后再导入可以无损往返；
- repo 模式：与仓库现有文件一致（工单 T2 的 schema、atlas-data.js、
  historical-lexicon.json、site-copy.json），用于发布到静态站。
"""

from __future__ import annotations

import json
import sqlite3
from datetime import date
from typing import Any

from . import copy_store
from .config import Settings, get_settings
from .db import get_meta, now_iso
from .repository import list_rows
from .resources import RESOURCES

CORPUS_META_TITLE = "近现代汉语方言补充语料"


def _rows(conn: sqlite3.Connection, resource_name: str, **kwargs: Any) -> list[dict[str, Any]]:
    resource = RESOURCES[resource_name]
    items, _ = list_rows(conn, resource, limit=100000, offset=0, **kwargs)
    return items


def _clean(payload: dict[str, Any], *, keep_empty: set[str] | None = None) -> dict[str, Any]:
    keep_empty = keep_empty or set()
    result: dict[str, Any] = {}
    for key, value in payload.items():
        if key in keep_empty:
            result[key] = value
        elif value not in ("", None, [], {}):
            result[key] = value
    return result


def _extra(item: dict[str, Any], used: set[str]) -> dict[str, Any]:
    """schema 之外的字段原样带出。"""
    return {k: v for k, v in item.items() if k not in used}


# --------------------------------------------------------------------------- 语料


def _source_repo(item: dict[str, Any]) -> dict[str, Any]:
    used = {
        "id", "originalId", "scope", "createdAt", "updatedAt", "extra",
        "name", "authors", "year", "publisher", "locator", "url", "doi", "license",
        "kind", "surveyPeriod", "edition", "detail", "short", "origin", "confidence",
        "notes", "parallels",
    }
    payload = {
        "name": item.get("name", ""),
        "authors": item.get("authors", ""),
        "year": item.get("year"),
        "publisher": item.get("publisher", ""),
        "locator": item.get("locator", ""),
        "url": item.get("url", ""),
        "doi": item.get("doi", ""),
        "license": item.get("license", ""),
        "kind": item.get("kind", ""),
        "surveyPeriod": item.get("surveyPeriod", ""),
        "edition": item.get("edition", ""),
        "detail": item.get("detail", ""),
        "short": item.get("short", ""),
        "origin": item.get("origin", ""),
        "confidence": item.get("confidence", ""),
        "notes": item.get("notes", ""),
        "parallels": item.get("parallels", []),
    }
    payload.update(_extra(item, used))
    return _clean(payload, keep_empty={"name"})


def _place_repo(item: dict[str, Any]) -> dict[str, Any]:
    used = {
        "id", "createdAt", "updatedAt", "extra", "name", "nameUpstream", "kind", "adminPath",
        "province", "city", "county", "town", "village", "latitude", "longitude", "precision",
        "coordSource", "group", "region", "subregion", "glottocode", "surveyYear", "notes",
        "sourceIds",
    }
    payload = {
        "id": item["id"],
        "name": item.get("name", ""),
        "nameUpstream": item.get("nameUpstream", ""),
        "kind": item.get("kind", "survey"),
        "adminPath": item.get("adminPath", ""),
        "province": item.get("province", ""),
        "city": item.get("city", ""),
        "county": item.get("county", ""),
        "town": item.get("town", ""),
        "village": item.get("village", ""),
        "latitude": item.get("latitude"),
        "longitude": item.get("longitude"),
        "precision": item.get("precision", ""),
        "coordSource": item.get("coordSource", ""),
        "group": item.get("group", ""),
        "region": item.get("region", ""),
        "subregion": item.get("subregion", ""),
        "glottocode": item.get("glottocode", ""),
        "surveyYear": item.get("surveyYear"),
        "sourceIds": item.get("sourceIds", []),
        "notes": item.get("notes", ""),
    }
    payload.update(_extra(item, used))
    return _clean(payload, keep_empty={"id", "name"})


def _record_repo(item: dict[str, Any]) -> dict[str, Any]:
    used = {
        "id", "createdAt", "updatedAt", "extra", "placeId", "placeRef", "concept", "conceptId",
        "word", "formKey", "phonetic", "gloss", "sourceId", "sourceRef", "locator", "confidence",
        "era", "type", "originalId", "sourceLine", "originalCharacters", "written", "note",
    }
    payload = {
        "id": item["id"],
        "placeId": item.get("placeId") or item.get("placeRef", ""),
        "concept": item.get("concept", ""),
        "conceptId": item.get("conceptId", ""),
        "word": item.get("word", ""),
        "formKey": item.get("formKey", ""),
        "phonetic": item.get("phonetic", ""),
        "gloss": item.get("gloss", ""),
        "sourceId": item.get("sourceId") or item.get("sourceRef", ""),
        "locator": item.get("locator", ""),
        "confidence": item.get("confidence", ""),
        "era": item.get("era", ""),
        "type": item.get("type", ""),
        "originalId": item.get("originalId", ""),
        "sourceLine": item.get("sourceLine"),
        "originalCharacters": item.get("originalCharacters", ""),
        "written": item.get("written", True),
        "note": item.get("note", ""),
    }
    payload.update(_extra(item, used))
    return _clean(payload, keep_empty={"id", "concept", "word"})


def _concept_repo(item: dict[str, Any]) -> dict[str, Any]:
    used = {
        "id", "createdAt", "updatedAt", "extra", "name", "number", "parameterId", "english",
        "gloss", "originalGloss", "concepticon", "notes",
    }
    payload = {
        "id": item["id"],
        "name": item.get("name", ""),
        "number": item.get("number"),
        "parameterId": item.get("parameterId", ""),
        "english": item.get("english", ""),
        "gloss": item.get("gloss", ""),
        "originalGloss": item.get("originalGloss", ""),
        "concepticon": item.get("concepticon", ""),
        "notes": item.get("notes", ""),
    }
    payload.update(_extra(item, used))
    return _clean(payload, keep_empty={"id", "name"})


def build_corpus(conn: sqlite3.Connection) -> dict[str, Any]:
    sources = _rows(conn, "sources", filters={"scope": "modern"})
    places = _rows(conn, "places", filters={"kind": "survey"})
    concepts = _rows(conn, "concepts")
    records = _rows(conn, "records")
    return {
        "meta": {
            "title": CORPUS_META_TITLE,
            "builtAt": date.today().isoformat(),
            "generatedBy": "server 发布接口",
            "crs": "WGS84",
            "counts": {
                "sources": len(sources),
                "places": len(places),
                "concepts": len(concepts),
                "records": len(records),
            },
        },
        "sources": {
            (item.get("originalId") or item["id"]): _source_repo(item) for item in sources
        },
        "places": [_place_repo(item) for item in places],
        "concepts": [_concept_repo(item) for item in concepts],
        "records": [_record_repo(item) for item in records],
    }


# --------------------------------------------------------------------------- 历史


def build_historical_atlas(conn: sqlite3.Connection) -> dict[str, Any]:
    sources = _rows(conn, "sources", filters={"scope": "historical-atlas"})
    features = _rows(conn, "historical-features")
    try:
        era_order = json.loads(get_meta(conn, "atlas_era_order", "[]"))
    except ValueError:
        era_order = []
    try:
        crs = json.loads(get_meta(conn, "atlas_crs", "{}"))
    except ValueError:
        crs = {}
    try:
        survey_checks = json.loads(get_meta(conn, "atlas_survey_checks", "[]"))
    except ValueError:
        survey_checks = []

    grouped: dict[str, list[dict[str, Any]]] = {}
    era_meta: dict[str, dict[str, Any]] = {}
    source_original = {
        item["id"]: (item.get("originalId") or item["id"]) for item in sources
    }
    for item in features:
        if item.get("kind") == "era":
            era_meta.setdefault(item["eraId"], item)
            continue
        grouped.setdefault(item["eraId"], []).append(item)
        era_meta.setdefault(item["eraId"], item)

    ordered_ids = [e for e in era_order if e in grouped or e in era_meta]
    ordered_ids += [e for e in grouped if e not in ordered_ids]

    eras = []
    for era_id in ordered_ids:
        meta = era_meta.get(era_id, {})
        records = []
        for item in sorted(grouped.get(era_id, []), key=lambda x: (x.get("sortOrder") or 0, x["id"])):
            record = {
                "id": item["id"],
                "kind": item.get("kind", ""),
                "name": item.get("name", ""),
                "original": item.get("original", ""),
                "placeId": item.get("placeRef", ""),
                "date": item.get("date", ""),
                "precision": item.get("precision", ""),
                "sources": [
                    source_original.get(str(s), str(s)) for s in (item.get("sources") or [])
                ],
                "basis": item.get("basis", ""),
                "direction": item.get("direction", ""),
                "coordinates": item.get("coordinates", []),
            }
            used = set(record) | {
                "createdAt", "updatedAt", "extra", "eraId", "eraName", "eraYears", "eraSummary",
                "sortOrder", "placeRef",
            }
            record.update(_extra(item, used))
            records.append(_clean(record, keep_empty={"id", "kind", "name", "sources"}))
        eras.append(
            _clean(
                {
                    "id": era_id,
                    "name": meta.get("eraName", ""),
                    "years": meta.get("eraYears", ""),
                    "summary": meta.get("eraSummary", ""),
                    "records": records,
                },
                keep_empty={"id", "name", "records"},
            )
        )

    source_map: dict[str, Any] = {}
    for item in sources:
        key = item.get("originalId") or item["id"]
        source_map[key] = [item.get("name", ""), item.get("url", "")]

    return {
        "crs": crs,
        "sources": source_map,
        "eras": eras,
        "surveyChecks": survey_checks,
    }


def build_historical_lexicon(conn: sqlite3.Connection) -> dict[str, Any]:
    sources = _rows(conn, "sources", filters={"scope": "historical-lexicon"})
    places = _rows(conn, "places", filters={"kind": "historical"})
    words = _rows(conn, "historical-words")

    passages: dict[int, dict[str, Any]] = {}
    for item in sorted(words, key=lambda x: (x.get("passageIndex") or 0, x.get("sortOrder") or 0, x["id"])):
        index = int(item.get("passageIndex") or 0)
        passage = passages.setdefault(
            index,
            {
                "source": item.get("sourceRef") or item.get("sourceId", ""),
                "era": item.get("era", ""),
                "date": item.get("date", ""),
                "quote": item.get("quote", ""),
                "words": [],
            },
        )
        word = {
            "id": item["id"],
            "concept": item.get("concept", ""),
            "form": item.get("form", ""),
            "historyId": item.get("historyId", ""),
            "note": item.get("note", ""),
            "scope": item.get("scope", ""),
            "anchor": item.get("anchor", ""),
            "aliases": item.get("aliases", []),
            "formAliases": item.get("formAliases", []),
        }
        used = set(word) | {
            "createdAt", "updatedAt", "extra", "sourceId", "sourceRef", "era", "date", "quote",
            "passageIndex", "sortOrder",
        }
        word.update(_extra(item, used))
        passage["words"].append(_clean(word, keep_empty={"id", "concept", "form"}))

    return {
        "sources": {
            (item.get("originalId") or item["id"]): _source_repo(item) for item in sources
        },
        "places": {
            item["id"]: _clean(
                {
                    "name": item.get("name", ""),
                    "nameUpstream": item.get("nameUpstream", ""),
                    "precision": item.get("precision", ""),
                },
                keep_empty={"name"},
            )
            for item in places
        },
        "passages": [passages[key] for key in sorted(passages)],
    }


# --------------------------------------------------------------------------- 文案与站点配置


def build_site_copy(conn: sqlite3.Connection) -> dict[str, Any]:
    return copy_store.get_document(conn)


def build_site_config_js(settings: Settings | None = None) -> str:
    settings = settings or get_settings()
    enabled = bool(settings.public_base_url)
    config = {
        "enabled": enabled,
        "apiBase": settings.public_base_url,
        "timeoutMs": 4000,
        "endpoints": {
            "health": "/api/public/health",
            "copy": "/api/public/copy",
            "corpus": "/api/public/corpus",
            "historical": "/api/public/historical",
        },
    }
    body = json.dumps(config, ensure_ascii=False, indent=2)
    return (
        "// 由后台服务的发布接口生成，请勿手工修改。\n"
        "// 站点加载本文件后优先请求后台 API，失败或未配置时回退到仓库内的 JSON。\n"
        f"window.ATLAS_SITE_CONFIG = {body};\n"
    )


# --------------------------------------------------------------------------- 汇总


def build_bundle(conn: sqlite3.Connection) -> dict[str, Any]:
    """后台接口形态的全量导出，导入时按资源名逐个回灌。"""
    bundle: dict[str, Any] = {"meta": {"exportedAt": now_iso(), "mode": "api"}}
    for name in RESOURCES:
        bundle[name] = _rows(conn, name)
    bundle["copy"] = copy_store.get_document(conn)
    return bundle


def build_publish_targets(conn: sqlite3.Connection, targets: list[str]) -> dict[str, dict[str, Any]]:
    """返回 {文件名: {"content": 文本, "protected": 是否仓库已有文件}}。"""
    builders = {
        "survey-corpus": ("survey-corpus.json", lambda: build_corpus(conn), False),
        "historical-atlas": ("historical-atlas.json", lambda: build_historical_atlas(conn), False),
        "historical-lexicon": ("historical-lexicon.json", lambda: build_historical_lexicon(conn), True),
        "site-copy": ("site-copy.json", lambda: build_site_copy(conn), True),
        "site-config": ("site-config.js", lambda: build_site_config_js(), False),
    }
    result: dict[str, dict[str, Any]] = {}
    for target in targets:
        if target not in builders:
            continue
        filename, builder, protected = builders[target]
        payload = builder()
        content = payload if isinstance(payload, str) else json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
        result[filename] = {"content": content, "protected": protected, "target": target}
    return result
