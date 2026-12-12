"""网站文案：按「点路径」逐条存储，导出时还原成 data/site-copy.json 的嵌套结构。

叶子节点可以是字符串或数组；数组整体作为一条记录保存，这样图层面板、快捷词、
来源清单这类列表可以在后台整块编辑。哪些键可以编辑、每个键是什么类型由
copy_schema 决定——只有站点真正读取的键才开放编辑。
"""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from . import copy_schema
from .db import bump_data_version, now_iso

#: 仓库里没有 data/site-copy.json 时写入的占位文案（站点读不到会用自己的默认值）。
DEFAULT_COPY: dict[str, Any] = copy_schema.default_document()


def flatten(document: dict[str, Any], prefix: str = "") -> list[tuple[str, Any]]:
    items: list[tuple[str, Any]] = []
    for key, value in document.items():
        path = f"{prefix}{key}"
        if isinstance(value, dict) and value:
            items.extend(flatten(value, f"{path}."))
        else:
            items.append((path, value))
    return items


def unflatten(entries: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for path, value in entries:
        parts = path.split(".")
        node = result
        for part in parts[:-1]:
            nxt = node.get(part)
            if not isinstance(nxt, dict):
                nxt = {}
                node[part] = nxt
            node = nxt
        node[parts[-1]] = value
    return result


def value_type(value: Any) -> str:
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    return "string"


def _dump(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False)


def _load(raw: str) -> Any:
    try:
        return json.loads(raw)
    except ValueError:
        return raw


def section_of(key: str) -> str:
    return key.split(".", 1)[0]


def list_entries(
    conn: sqlite3.Connection, *, section: str = "", search: str = ""
) -> list[dict[str, Any]]:
    clauses: list[str] = []
    params: list[Any] = []
    if section:
        clauses.append("section = ?")
        params.append(section)
    if search:
        clauses.append("(LOWER(key) LIKE ? OR LOWER(value) LIKE ? OR LOWER(description) LIKE ?)")
        like = f"%{search.lower()}%"
        params.extend([like, like, like])
    where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
    rows = conn.execute(
        f"SELECT * FROM copy_entries{where} ORDER BY sort_order, key", params
    ).fetchall()
    return [_entry_api(row) for row in rows]


def _entry_api(row: sqlite3.Row) -> dict[str, Any]:
    key = row["key"]
    return {
        "key": key,
        "section": row["section"],
        "value": _load(row["value"]),
        "valueType": row["value_type"],
        "description": row["description"],
        "sortOrder": row["sort_order"],
        "updatedAt": row["updated_at"],
        "updatedBy": row["updated_by"],
        "editable": copy_schema.is_site_key(key),
        "label": copy_schema.key_label(key),
        "note": copy_schema.key_note(key),
    }


def get_document(conn: sqlite3.Connection) -> dict[str, Any]:
    """按文件里的原始顺序还原嵌套结构（sort_order 就是导入时的文档顺序）。"""
    rows = conn.execute(
        "SELECT key, value FROM copy_entries ORDER BY sort_order, key"
    ).fetchall()
    return unflatten([(row["key"], _load(row["value"])) for row in rows])


def upsert_entry(
    conn: sqlite3.Connection,
    key: str,
    value: Any,
    *,
    description: str | None = None,
    actor: str = "",
    sort_order: int | None = None,
    validate: bool = True,
) -> dict[str, Any]:
    key = key.strip()
    if not key:
        raise ValueError("文案键不能为空")
    if validate:
        copy_schema.validate_entry(key, value)
    existing = conn.execute("SELECT * FROM copy_entries WHERE key = ?", (key,)).fetchone()
    if sort_order is not None:
        order = sort_order
    elif existing is not None:
        order = existing["sort_order"]
    else:
        # 新键接在文档末尾，不打乱原有顺序
        order = int(
            conn.execute("SELECT COALESCE(MAX(sort_order), -1) + 1 AS n FROM copy_entries").fetchone()["n"]
        )
    desc = description if description is not None else (existing["description"] if existing else "")
    conn.execute(
        "INSERT INTO copy_entries(key, section, value, value_type, description, sort_order, updated_at, updated_by) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?) "
        "ON CONFLICT(key) DO UPDATE SET section = excluded.section, value = excluded.value, "
        "value_type = excluded.value_type, description = excluded.description, "
        "sort_order = excluded.sort_order, updated_at = excluded.updated_at, updated_by = excluded.updated_by",
        (key, section_of(key), _dump(value), value_type(value), desc, order, now_iso(), actor),
    )
    bump_data_version(conn)
    row = conn.execute("SELECT * FROM copy_entries WHERE key = ?", (key,)).fetchone()
    return _entry_api(row)


def delete_entry(conn: sqlite3.Connection, key: str) -> None:
    if copy_schema.is_site_key(key):
        raise copy_schema.CopyError(f"{key} 是站点要用的文案，不能删除；可以改成空字符串")
    cursor = conn.execute("DELETE FROM copy_entries WHERE key = ?", (key,))
    if cursor.rowcount == 0:
        raise KeyError(key)
    bump_data_version(conn)


def replace_document(conn: sqlite3.Connection, document: dict[str, Any], *, actor: str = "") -> int:
    copy_schema.validate_document(document)
    conn.execute("DELETE FROM copy_entries")
    count = 0
    for order, (key, value) in enumerate(flatten(document)):
        # 整份文档已经校验过；站点没读取的键也要原样保存
        upsert_entry(conn, key, value, actor=actor, sort_order=order, validate=False)
        count += 1
    bump_data_version(conn)
    return count


def merge_document(conn: sqlite3.Connection, document: dict[str, Any], *, actor: str = "") -> int:
    count = 0
    for key, value in flatten(document):
        # 只有站点读取的键需要校验类型；其余键（例如 version）原样保留
        upsert_entry(conn, key, value, actor=actor, validate=copy_schema.is_site_key(key))
        count += 1
    return count


def seed_defaults(conn: sqlite3.Connection, document: dict[str, Any] | None = None) -> int:
    existing = conn.execute("SELECT COUNT(*) AS n FROM copy_entries").fetchone()["n"]
    if existing:
        return 0
    return replace_document(conn, document or DEFAULT_COPY, actor="system")
