"""导出：把数据库内容写回仓库里的数据文件。

每个数据文件对应一个数据集（见 datasets.py）。导出时以 raw 列保存的原始行作底稿，
只覆盖被改动的字段：字段顺序、空值与数值类型都跟原文件一致，因此「导出 → 与原文件
比对」应当只有被改过的条目不同。

另有两套只读视图供公开接口使用：
- build_corpus / build_historical_atlas / build_historical_lexicon：站点优先请求后台时
  用的 JSON，字段名与仓库文件一致；
- build_bundle：后台接口形态的全量导出，导入时按资源名逐个回灌。
"""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from . import copy_store
from .config import Settings, get_settings
from .datasets import (
    ATLAS_DATA,
    DATASETS,
    HISTORICAL_LEXICON,
    KEY_MAPS,
    LEXICON_RECORDS,
    SURVEY_CORPUS_EXT,
    SURVEY_SUPPLEMENT,
    dump_document,
    file_id,
    resource_of,
    same_value,
)
from .db import get_meta, now_iso
from .repository import list_rows
from .resources import RESOURCES

# --------------------------------------------------------------------------- 旧字段名视图


def _rows(conn: sqlite3.Connection, resource_name: str, **kwargs: Any) -> list[dict[str, Any]]:
    resource = RESOURCES[resource_name]
    items, _ = list_rows(conn, resource, limit=1000000, offset=0, **kwargs)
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


def _source_repo(item: dict[str, Any]) -> dict[str, Any]:
    used = {
        "id", "originalId", "scope", "createdAt", "updatedAt", "extra", "dataset",
        "entryKind", "sortOrder",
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
        "id", "createdAt", "updatedAt", "extra", "dataset", "sortOrder", "name", "nameUpstream",
        "kind", "adminPath", "province", "city", "county", "town", "village", "latitude",
        "longitude", "precision", "coordSource", "group", "region", "subregion", "glottocode",
        "surveyYear", "notes", "sourceIds",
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
        "id", "createdAt", "updatedAt", "extra", "dataset", "entryKind", "sortOrder",
        "placeId", "placeRef", "concept", "conceptId", "word", "formKey", "phonetic",
        "gloss", "sourceId", "sourceRef", "locator", "confidence", "era", "type",
        "originalId", "sourceLine", "originalCharacters", "written", "note",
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


# --------------------------------------------------------------------------- 数据集文件


def dataset_meta(conn: sqlite3.Connection, dataset: str) -> dict[str, Any]:
    raw = get_meta(conn, f"dataset:{dataset}", "")
    if not raw:
        raise LookupError(f"库里没有 {dataset} 的导入信息，请先执行导入")
    try:
        return json.loads(raw)
    except ValueError as exc:  # pragma: no cover - 只会发生在人工改库之后
        raise LookupError(f"{dataset} 的导入信息已损坏，请重新导入") from exc


def _dataset_rows(
    conn: sqlite3.Connection, resource_name: str, dataset: str
) -> list[dict[str, Any]]:
    resource = RESOURCES[resource_name]
    items, _ = list_rows(
        conn,
        resource,
        filters={"dataset": dataset},
        limit=1000000,
        offset=0,
        include_raw=True,
    )
    return sorted(items, key=lambda item: (item.get("sortOrder") or 0, item["id"]))


def _export_value(
    dataset: str, key_map: dict[str, str], item: dict[str, Any], key: str
) -> Any:
    target = key_map.get(key)
    if target is None:
        return item.get(key)  # schema 之外的字段，落在 extra 里
    if target == "#id":
        return file_id(dataset, item.get("id", ""))
    if target == "#place":
        return file_id(dataset, item.get("placeId") or item.get("placeRef") or "")
    if target == "#source":
        return file_id(dataset, item.get("sourceId") or item.get("sourceRef") or "")
    if target in {"#sourceIds", "#sources"}:
        field = "sourceIds" if target == "#sourceIds" else "sources"
        return [file_id(dataset, str(value)) for value in (item.get(field) or [])]
    return item.get(target)


def _default_keys(key_map: dict[str, str]) -> list[str]:
    """键映射里每个目标只保留第一次出现的写法，避免别名重复写进文件。"""
    seen: set[str] = set()
    keys: list[str] = []
    for key, target in key_map.items():
        if target in seen:
            continue
        seen.add(target)
        keys.append(key)
    return keys


def _is_blank(value: Any) -> bool:
    """没填的字段不写进文件：None、空串、空集合与布尔假值都算没填。"""
    return value is None or value is False or value == "" or value == [] or value == {}


def _extra_keys(key_map: dict[str, str], key_order: list[str]) -> list[str]:
    """原文件里可能没有、后台却能填的键。

    先按文件里最常见的键顺序，再补上映射里的默认写法；编号与引用（# 开头）是结构
    字段，原文件没有就不补——例如来源与调查点在文件里以对象的键作为编号。
    """
    result: list[str] = []
    seen: set[str] = set()
    for key in list(key_order) + _default_keys(key_map):
        target = key_map.get(key, key)
        if isinstance(target, str) and target.startswith("#"):
            continue
        if target in seen:
            continue
        seen.add(target)
        result.append(key)
    return result


def _export_row(
    dataset: str,
    key_map: dict[str, str],
    item: dict[str, Any],
    key_order: list[str],
) -> Any:
    """以导入时的原始行为底稿，只覆盖被改动的字段。"""
    raw = item.get("_raw") or ""
    parsed: Any = None
    if raw:
        try:
            parsed = json.loads(raw)
        except ValueError:
            parsed = None

    if isinstance(parsed, dict):
        row: dict[str, Any] = {}
        covered: set[str] = set()
        for key, base_value in parsed.items():
            value = _export_value(dataset, key_map, item, key)
            row[key] = base_value if same_value(value, base_value) else value
            covered.add(key_map.get(key, key))
        # 原文件里没有、后台新填的字段要补写进去，否则后台改过等于没改
        for key in _extra_keys(key_map, key_order):
            target = key_map.get(key, key)
            if key in row or target in covered:
                continue
            value = _export_value(dataset, key_map, item, key)
            if _is_blank(value):
                continue
            if target == "kind" and same_value(value, DATASETS[dataset].get("placeKind")):
                continue  # 导入时补的默认值，文件里本来就不写这个键
            row[key] = value
            covered.add(target)
        return row
    if isinstance(parsed, list):
        # atlas-data.js 的来源写成 [名称, 链接]
        return [item.get("name", ""), item.get("url", "")]

    # 后台新增的行：按这个数据集里最常见的键顺序写，空值不写
    row = {}
    for key in key_order or _default_keys(key_map):
        value = _export_value(dataset, key_map, item, key)
        if value in ("", None, [], {}):
            continue
        row[key] = value
    return row


def _build_flat_collection(
    conn: sqlite3.Connection, dataset: str, collection: str, meta: dict[str, Any]
) -> Any:
    resource_name = resource_of(dataset, collection)
    key_map = KEY_MAPS.get(dataset, {}).get(resource_name, {})
    key_order = meta.get("keyOrder", {}).get(resource_name, [])
    rows = _dataset_rows(conn, resource_name, dataset)
    built = [_export_row(dataset, key_map, item, key_order) for item in rows]
    if meta.get("shapes", {}).get(collection) == "dict":
        return {
            file_id(dataset, item["id"]): row for item, row in zip(rows, built)
        }
    return built


def _build_passages(
    conn: sqlite3.Connection, dataset: str, meta: dict[str, Any]
) -> list[dict[str, Any]]:
    key_map = KEY_MAPS[dataset]["historical-words"]
    key_order = meta.get("keyOrder", {}).get("historical-words", [])
    words = _dataset_rows(conn, "historical-words", dataset)
    grouped: dict[int, list[dict[str, Any]]] = {}
    for item in words:
        grouped.setdefault(int(item.get("passageIndex") or 0), []).append(item)

    passage_keys = meta.get("passageKeys", [])
    result: list[dict[str, Any]] = []
    for index in sorted(grouped):
        items = sorted(
            grouped[index], key=lambda item: (item.get("sortOrder") or 0, item["id"])
        )
        first = items[0]
        anchor = first.get("passageAnchor") or ""
        order = list(
            passage_keys[index]
            if index < len(passage_keys)
            else ["source", "era", "date", "quote", "words"]
        )
        values: dict[str, Any] = {
            "source": file_id(dataset, first.get("sourceId") or first.get("sourceRef") or ""),
            "era": first.get("era", ""),
            "date": first.get("date", ""),
            "quote": first.get("quote", ""),
            "anchor": anchor,
            "words": [_export_row(dataset, key_map, item, key_order) for item in items],
        }
        if anchor and "anchor" not in order:
            position = order.index("words") if "words" in order else len(order)
            order.insert(position, "anchor")
        if not anchor and "anchor" in order:
            order.remove("anchor")
        result.append({key: values[key] for key in order if key in values})
    return result


def _build_eras(
    conn: sqlite3.Connection, dataset: str, meta: dict[str, Any]
) -> list[dict[str, Any]]:
    key_map = KEY_MAPS[dataset]["historical-features"]
    key_order = meta.get("keyOrder", {}).get("historical-features", [])
    features = _dataset_rows(conn, "historical-features", dataset)
    grouped: dict[str, list[dict[str, Any]]] = {}
    for item in features:
        grouped.setdefault(str(item.get("eraId") or ""), []).append(item)

    result: list[dict[str, Any]] = []
    seen: set[str] = set()
    for era in meta.get("eras", []):
        era_id = str(era.get("id", ""))
        seen.add(era_id)
        items = grouped.get(era_id, [])
        entry: dict[str, Any] = {
            "id": era_id,
            "name": era.get("name", ""),
            "years": era.get("years", ""),
            "summary": era.get("summary", ""),
        }
        if era.get("hasRecords") or items:
            entry["records"] = [
                _export_row(dataset, key_map, item, key_order) for item in items
            ]
        result.append(entry)

    for era_id, items in grouped.items():
        if era_id in seen:
            continue
        first = items[0]
        result.append(
            {
                "id": era_id,
                "name": first.get("eraName", ""),
                "years": first.get("eraYears", ""),
                "summary": first.get("eraSummary", ""),
                "records": [
                    _export_row(dataset, key_map, item, key_order) for item in items
                ],
            }
        )
    return result


def build_dataset_document(conn: sqlite3.Connection, dataset: str) -> dict[str, Any]:
    """还原成数据文件里的对象，键顺序与原文件一致。"""
    meta = dataset_meta(conn, dataset)
    collections = list(DATASETS[dataset]["collections"])
    document: dict[str, Any] = {}
    for key in meta.get("order", []):
        if key in collections:
            if key == "passages":
                document[key] = _build_passages(conn, dataset, meta)
            elif key == "eras":
                document[key] = _build_eras(conn, dataset, meta)
            else:
                document[key] = _build_flat_collection(conn, dataset, key, meta)
        else:
            document[key] = meta.get("head", {}).get(key)
    for key in collections:
        if key in document:
            continue
        if key == "passages":
            document[key] = _build_passages(conn, dataset, meta)
        elif key == "eras":
            document[key] = _build_eras(conn, dataset, meta)
        else:
            document[key] = _build_flat_collection(conn, dataset, key, meta)
    return document


def build_dataset_file(conn: sqlite3.Connection, dataset: str) -> str:
    """还原成数据文件的文本，排版与原文件一致。"""
    meta = dataset_meta(conn, dataset)
    document = build_dataset_document(conn, dataset)
    body = dump_document(document, meta.get("style", "indent2"), array_key=meta.get("arrayKey", "records"))
    return meta.get("header", "") + body + meta.get("suffix", "")


# --------------------------------------------------------------------------- 公开接口视图


def build_corpus(conn: sqlite3.Connection, dataset: str = SURVEY_SUPPLEMENT) -> dict[str, Any]:
    return build_dataset_document(conn, dataset)


def build_historical_atlas(conn: sqlite3.Connection) -> dict[str, Any]:
    return build_dataset_document(conn, ATLAS_DATA)


def build_historical_lexicon(conn: sqlite3.Connection) -> dict[str, Any]:
    return build_dataset_document(conn, HISTORICAL_LEXICON)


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


#: 发布目标：目标名 -> (文件名, 说明, 是否仓库里已有的文件)
PUBLISH_TARGETS: dict[str, tuple[str, str, bool]] = {
    SURVEY_SUPPLEMENT: ("survey-supplement.json", "近现代补充语料（刘俐李等）", True),
    LEXICON_RECORDS: ("lexicon-records.json", "词语时空检索数据（北大词表与历史词例）", True),
    SURVEY_CORPUS_EXT: ("survey-corpus-ext.json", "近现代补充语料最终版", True),
    HISTORICAL_LEXICON: ("historical-lexicon.json", "历史文献词例", True),
    ATLAS_DATA: ("atlas-data.js", "历史图层", True),
    "site-copy": ("site-copy.json", "网站文案", True),
    "site-config": ("site-config.js", "站点接口地址", True),
}


def build_publish_targets(conn: sqlite3.Connection, targets: list[str]) -> dict[str, dict[str, Any]]:
    """返回 {文件名: {"content": 文本, "protected": 是否仓库已有文件}}。"""
    result: dict[str, dict[str, Any]] = {}
    for target in targets:
        if target not in PUBLISH_TARGETS:
            continue
        filename, label, protected = PUBLISH_TARGETS[target]
        if target == "site-copy":
            content = json.dumps(build_site_copy(conn), ensure_ascii=False, indent=2) + "\n"
        elif target == "site-config":
            content = build_site_config_js()
        else:
            content = build_dataset_file(conn, target)
        result[filename] = {
            "content": content,
            "protected": protected,
            "target": target,
            "label": label,
        }
    return result
