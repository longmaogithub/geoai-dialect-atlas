"""初始化：把仓库里的五个数据文件导入数据库。

每个数据文件对应一个数据集（见 datasets.py）。导入时：

- 库内编号统一写成「数据集:文件内编号」，不同文件里同名的调查点、来源互不覆盖；
- raw 列保存文件里的原始行，导出时作为底稿，字段顺序、空值与数值类型都不变；
- sort_order 记下文件内的顺序，导出时按它写回；
- records.entry_kind 区分词条与字音（见 datasets.ENTRY_KIND_BY_SOURCE）；
- 段落一级的 source / era / date / quote / anchor 逐词保存，导出时按段落序号还原。

导入是幂等的：同一个文件重复导入只会更新同一批行，不会产生重复。
"""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from . import copy_store, repository
from .config import get_settings
from .datasets import (
    ATLAS_DATA,
    DATASETS,
    HISTORICAL_LEXICON,
    KEY_MAPS,
    SURVEY_CORPUS_EXT,
    SURVEY_SUPPLEMENT,
    LEXICON_RECORDS,
    db_id,
    detect_key_order,
    detect_style,
    entry_kind_for,
    resource_of,
)
from .db import bump_data_version, now_iso, set_meta
from .jsdata import extract_literal, parse_js_data
from .resources import RESOURCES

DATA_TABLES = [
    "records",
    "historical_words",
    "historical_features",
    "concepts",
    "places",
    "sources",
]


def dataset_meta_key(dataset: str) -> str:
    return f"dataset:{dataset}"


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def _split_json(text: str, obj: dict[str, Any], array_key: str) -> tuple[str, str, str]:
    """返回 (排版, 文件头, 文件尾)。JSON 文件没有文件头，结尾只可能是换行。"""
    body = text
    suffix = ""
    if body.endswith("\n"):
        body = body[:-1]
        suffix = "\n"
    return detect_style(body, obj, array_key=array_key), "", suffix


def _split_js(
    text: str, obj: dict[str, Any], marker: str = "window.ATLAS_DATA"
) -> tuple[str, str, str]:
    """返回 (排版, 文件头, 文件尾)。文件头是注释与 window.ATLAS_DATA = 。"""
    literal = extract_literal(text, marker)
    start = text.index(literal)
    style = detect_style(literal, obj, array_key="records")
    return style, text[:start], text[start + len(literal) :]


def _file_rows(collection: str, value: Any) -> list[tuple[str, Any]]:
    """把文件里的一个集合展开成 [(文件内编号, 原始行)]，保持文件顺序。"""
    if isinstance(value, dict):
        return [(str(key), row) for key, row in value.items()]
    if isinstance(value, list):
        rows: list[tuple[str, Any]] = []
        for index, row in enumerate(value):
            file_id = ""
            if isinstance(row, dict):
                file_id = str(row.get("id") or "")
            rows.append((file_id or f"#{index}", row))
        return rows
    return []


def _payload_from_row(
    dataset: str,
    key_map: dict[str, str],
    file_row: Any,
    file_id: str,
) -> tuple[dict[str, Any], dict[str, Any]]:
    """把文件里的一行拆成 (接口负载, 内部列)。

    内部列包含 dataset / sort_order / raw / entry_kind 以及引用原值，
    它们不经过字段校验，直接落库。
    """
    payload: dict[str, Any] = {}
    internal: dict[str, Any] = {"dataset": dataset}
    if isinstance(file_row, dict):
        for key, value in file_row.items():
            target = key_map.get(key)
            if target is None:
                payload[key] = value  # schema 之外的字段进 extra
            elif target.startswith("#"):
                continue  # 编号与引用在下面统一处理
            else:
                payload[target] = value
    return payload, internal


def _resolve_sentinels(
    dataset: str,
    key_map: dict[str, str],
    file_row: Any,
    payload: dict[str, Any],
    internal: dict[str, Any],
    file_id: str,
) -> None:
    """处理 #id / #place / #source / #sourceIds / #sources。"""
    payload["id"] = db_id(dataset, file_id)
    if not isinstance(file_row, dict):
        return
    for key, target in key_map.items():
        if not target.startswith("#") or target == "#id":
            continue
        if key not in file_row:
            continue
        value = file_row[key]
        if target == "#place":
            payload["placeId"] = db_id(dataset, str(value))
            internal["place_ref"] = str(value)
        elif target == "#source":
            payload["sourceId"] = db_id(dataset, str(value))
            internal["source_ref"] = str(value)
        elif target in {"#sourceIds", "#sources"}:
            field = "sourceIds" if target == "#sourceIds" else "sources"
            if isinstance(value, list):
                payload[field] = [db_id(dataset, str(item)) for item in value]
            else:
                payload[field] = []


def _import_collection(
    conn: sqlite3.Connection,
    dataset: str,
    collection: str,
    value: Any,
    report: dict[str, Any],
) -> None:
    resource_name = resource_of(dataset, collection)
    resource = RESOURCES[resource_name]
    key_map = KEY_MAPS.get(dataset, {}).get(resource_name, {})
    scope = DATASETS[dataset]["scope"]

    count = 0
    for order, (file_id, file_row) in enumerate(_file_rows(collection, value)):
        payload, internal = _payload_from_row(dataset, key_map, file_row, file_id)
        internal["sort_order"] = order
        internal["raw"] = json.dumps(file_row, ensure_ascii=False)
        if resource_name == "sources" and isinstance(file_row, list):
            # atlas-data.js 的来源写成 [名称, 链接]
            payload["name"] = str(file_row[0]) if file_row else ""
            payload["url"] = str(file_row[1]) if len(file_row) > 1 else ""
        _resolve_sentinels(dataset, key_map, file_row, payload, internal, file_id)

        if resource_name == "sources":
            payload.setdefault("scope", scope)
            payload["originalId"] = file_id
            internal["entry_kind"] = entry_kind_for(dataset, file_id)
        elif resource_name == "places":
            payload.setdefault("kind", DATASETS[dataset]["placeKind"])
        elif resource_name == "records":
            source_file_id = ""
            if isinstance(file_row, dict):
                source_file_id = str(file_row.get("source") or file_row.get("sourceId") or "")
            internal["entry_kind"] = entry_kind_for(dataset, source_file_id)

        repository.upsert_row(
            conn, resource, payload, partial=True, internal=internal, validate=False
        )
        count += 1

    bucket = resource_name.replace("-", "_")
    report[bucket] = report.get(bucket, 0) + count


def _import_passages(
    conn: sqlite3.Connection, dataset: str, passages: list[Any], report: dict[str, Any]
) -> None:
    resource = RESOURCES["historical-words"]
    key_map = KEY_MAPS[dataset]["historical-words"]
    count = 0
    for index, passage in enumerate(passages):
        if not isinstance(passage, dict):
            continue
        source_file_id = str(passage.get("source", ""))
        for order, word in enumerate(passage.get("words", []) or []):
            file_id = str(word.get("id") or f"#{index}-{order}")
            payload, internal = _payload_from_row(dataset, key_map, word, file_id)
            internal["sort_order"] = order
            internal["raw"] = json.dumps(word, ensure_ascii=False)
            _resolve_sentinels(dataset, key_map, word, payload, internal, file_id)
            payload["id"] = db_id(dataset, file_id)
            payload["sourceId"] = db_id(dataset, source_file_id)
            internal["source_ref"] = source_file_id
            payload["era"] = passage.get("era", "")
            payload["date"] = passage.get("date", "")
            payload["quote"] = passage.get("quote", "")
            payload["passageIndex"] = index
            internal["passage_anchor"] = str(passage.get("anchor", "") or "")
            repository.upsert_row(
                conn, resource, payload, partial=True, internal=internal, validate=False
            )
            count += 1
    report["historical_words"] = report.get("historical_words", 0) + count


def _import_eras(
    conn: sqlite3.Connection, dataset: str, eras: list[Any], report: dict[str, Any]
) -> list[dict[str, Any]]:
    resource = RESOURCES["historical-features"]
    key_map = KEY_MAPS[dataset]["historical-features"]
    era_meta: list[dict[str, Any]] = []
    count = 0
    for era in eras:
        if not isinstance(era, dict):
            continue
        era_id = str(era.get("id", ""))
        records = era.get("records")
        era_meta.append(
            {
                "id": era_id,
                "name": era.get("name", ""),
                "years": era.get("years", ""),
                "summary": era.get("summary", ""),
                "hasRecords": isinstance(records, list),
            }
        )
        if not isinstance(records, list):
            continue
        for order, file_row in enumerate(records):
            file_id = str(file_row.get("id") or f"{era_id}-{order}")
            payload, internal = _payload_from_row(dataset, key_map, file_row, file_id)
            internal["sort_order"] = order
            internal["raw"] = json.dumps(file_row, ensure_ascii=False)
            _resolve_sentinels(dataset, key_map, file_row, payload, internal, file_id)
            payload["id"] = db_id(dataset, file_id)
            payload["eraId"] = era_id
            payload["eraName"] = era.get("name", "")
            payload["eraYears"] = era.get("years", "")
            payload["eraSummary"] = era.get("summary", "")
            repository.upsert_row(
                conn, resource, payload, partial=True, internal=internal, validate=False
            )
            count += 1
    report["historical_features"] = report.get("historical_features", 0) + count
    return era_meta


def _key_orders(dataset: str, data: dict[str, Any]) -> dict[str, list[str]]:
    orders: dict[str, list[str]] = {}
    for collection in DATASETS[dataset]["collections"]:
        rows: list[dict[str, Any]] = []
        if collection == "passages":
            for passage in data.get("passages") or []:
                if isinstance(passage, dict):
                    rows.extend(w for w in passage.get("words", []) if isinstance(w, dict))
        elif collection == "eras":
            for era in data.get("eras") or []:
                if isinstance(era, dict):
                    rows.extend(r for r in era.get("records", []) or [] if isinstance(r, dict))
        else:
            rows = [
                row
                for _, row in _file_rows(collection, data.get(collection))
                if isinstance(row, dict)
            ]
        order = detect_key_order(rows)
        if order:
            orders[resource_of(dataset, collection)] = order
    return orders


def seed_dataset(
    conn: sqlite3.Connection, dataset: str, path: Path, report: dict[str, Any]
) -> None:
    spec = DATASETS[dataset]
    text = path.read_text(encoding="utf-8")
    array_key = "records"

    if dataset == ATLAS_DATA:
        data = parse_js_data(path)
        style, header, suffix = _split_js(text, data)
    else:
        data = _read_json(path)
        style, header, suffix = _split_json(text, data, array_key)

    collections = list(spec["collections"])
    head = {key: value for key, value in data.items() if key not in collections}
    order = list(data.keys())

    meta: dict[str, Any] = {
        "dataset": dataset,
        "file": spec["file"],
        "style": style,
        "arrayKey": array_key,
        "order": order,
        "head": head,
        "header": header,
        "suffix": suffix,
        "shapes": {
            collection: (
                "dict"
                if isinstance(data.get(collection), dict)
                else "list"
            )
            for collection in collections
            if collection not in {"passages", "eras"}
        },
        "keyOrder": _key_orders(dataset, data),
    }

    with repository.quiet():
        for collection in collections:
            if collection == "passages":
                _import_passages(conn, dataset, data.get("passages") or [], report)
            elif collection == "eras":
                meta["eras"] = _import_eras(conn, dataset, data.get("eras") or [], report)
            else:
                _import_collection(conn, dataset, collection, data.get(collection), report)

    if dataset == ATLAS_DATA:
        # 旧的公开接口仍然按这三个键读历史图层
        set_meta(conn, "atlas_crs", json.dumps(data.get("crs", {}), ensure_ascii=False))
        set_meta(
            conn,
            "atlas_survey_checks",
            json.dumps(data.get("surveyChecks", []), ensure_ascii=False),
        )
        set_meta(
            conn,
            "atlas_era_order",
            json.dumps([era["id"] for era in meta.get("eras", [])], ensure_ascii=False),
        )

    if dataset == HISTORICAL_LEXICON:
        meta["passageKeys"] = [
            list(passage.keys())
            for passage in (data.get("passages") or [])
            if isinstance(passage, dict)
        ]

    set_meta(conn, dataset_meta_key(dataset), json.dumps(meta, ensure_ascii=False))
    report["files"].append(spec["file"])


def reset_data(conn: sqlite3.Connection) -> None:
    conn.execute("PRAGMA defer_foreign_keys = ON")
    for table in DATA_TABLES:
        conn.execute(f'DELETE FROM "{table}"')
    conn.execute("DELETE FROM copy_entries")
    bump_data_version(conn)


def seed_from_repo(
    conn: sqlite3.Connection, *, repo_root: Path | None = None, reset: bool = False
) -> dict[str, Any]:
    settings = get_settings()
    root = Path(repo_root) if repo_root else settings.repo_root
    data_dir = root / "data"
    report: dict[str, Any] = {"repoRoot": str(root), "warnings": [], "files": []}

    if reset:
        reset_data(conn)

    for dataset in (
        SURVEY_SUPPLEMENT,
        LEXICON_RECORDS,
        SURVEY_CORPUS_EXT,
        HISTORICAL_LEXICON,
        ATLAS_DATA,
    ):
        path = data_dir / DATASETS[dataset]["file"]
        if path.exists():
            seed_dataset(conn, dataset, path, report)
        else:
            report["warnings"].append(
                f"缺少 data/{DATASETS[dataset]['file']}，{DATASETS[dataset]['label']}未导入"
            )

    site_copy = data_dir / "site-copy.json"
    if site_copy.exists():
        document = _read_json(site_copy)
        copy_store.replace_document(conn, document, actor="system")
        report["copyEntries"] = len(copy_store.flatten(document))
        report["files"].append(site_copy.name)
    else:
        count = copy_store.seed_defaults(conn)
        report["copyEntries"] = count
        report["warnings"].append("仓库里没有 data/site-copy.json，已写入占位文案")

    orphan_places = conn.execute(
        "SELECT COUNT(*) AS n FROM records WHERE place_id IS NULL AND place_ref <> ''"
    ).fetchone()["n"]
    if orphan_places:
        report["warnings"].append(f"{orphan_places} 条语料记录的地点不在调查点表里，已保留原值")

    orphan_sources = conn.execute(
        "SELECT COUNT(*) AS n FROM records WHERE source_id IS NULL AND source_ref <> ''"
    ).fetchone()["n"]
    if orphan_sources:
        report["warnings"].append(f"{orphan_sources} 条语料记录的来源不在来源表里，已保留原值")

    bump_data_version(conn)
    set_meta(conn, "seeded_at", now_iso())
    return report
