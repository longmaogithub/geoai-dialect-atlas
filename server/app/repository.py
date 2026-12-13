"""通用增删改查：字段类型转换、查询条件、读写与导入导出共用。"""

from __future__ import annotations

import json
import sqlite3
from contextlib import contextmanager
from typing import Any, Iterable, Iterator

from .datasets import CHARACTER, ENTRY_KINDS, is_single_glyph
from .db import bump_data_version, now_iso
from .resources import Field, Resource

RESERVED_QUERY_KEYS = {
    "q", "limit", "offset", "sort", "order", "format", "scope", "include", "since", "download",
}

#: 只在库里保存、不通过接口往返的列。
RESERVED_PAYLOAD_KEYS = {"raw"}

TRUE_WORDS = {"1", "true", "yes", "y", "on", "是", "真"}
FALSE_WORDS = {"0", "false", "no", "n", "off", "否", "假", ""}


class ValidationError(Exception):
    def __init__(self, message: str, field: str = "") -> None:
        super().__init__(message)
        self.message = message
        self.field = field


class NotFound(Exception):
    pass


class Conflict(Exception):
    pass


#: 批量导入时不必每写一行就更新一次数据版本。
_QUIET = False


@contextmanager
def quiet() -> Iterator[None]:
    """在这个上下文里写库不逐行更新 data_version，结束时由调用方统一更新一次。"""
    global _QUIET
    previous = _QUIET
    _QUIET = True
    try:
        yield
    finally:
        _QUIET = previous


def _bump(conn: sqlite3.Connection) -> None:
    if not _QUIET:
        bump_data_version(conn)


def q(identifier: str) -> str:
    return '"' + identifier.replace('"', '""') + '"'


_NOT_NULL_CACHE: dict[str, set[str]] = {}


def not_null_columns(conn: sqlite3.Connection, table: str) -> set[str]:
    """建表时声明为 NOT NULL 的列，写入时不能给 None。"""
    if table not in _NOT_NULL_CACHE:
        rows = conn.execute(f"PRAGMA table_info({q(table)})").fetchall()
        _NOT_NULL_CACHE[table] = {row["name"] for row in rows if row["notnull"]}
    return _NOT_NULL_CACHE[table]


# --------------------------------------------------------------------------- 取值转换


def _empty(field: Field) -> Any:
    if field.type in {"int", "float"}:
        return None
    if field.type == "text":
        return ""
    if field.type == "bool":
        return 0
    if field.type == "list":
        return "[]"
    if field.type == "json":
        return "{}"
    return None


def coerce(field: Field, value: Any) -> Any:
    if value is None:
        return _empty(field)

    if field.type == "int":
        if isinstance(value, bool):
            return int(value)
        if isinstance(value, (int, float)):
            return int(value)
        text = str(value).strip()
        if not text:
            return None
        try:
            return int(float(text))
        except ValueError as exc:
            raise ValidationError(f"{field.label or field.name} 需要整数", field.name) from exc

    if field.type == "float":
        if isinstance(value, (int, float)) and not isinstance(value, bool):
            return float(value)
        text = str(value).strip()
        if not text:
            return None
        try:
            return float(text)
        except ValueError as exc:
            raise ValidationError(f"{field.label or field.name} 需要数字", field.name) from exc

    if field.type == "bool":
        if isinstance(value, bool):
            return 1 if value else 0
        if isinstance(value, (int, float)):
            return 1 if value else 0
        text = str(value).strip().lower()
        if text in TRUE_WORDS:
            return 1
        if text in FALSE_WORDS:
            return 0
        raise ValidationError(f"{field.label or field.name} 需要布尔值", field.name)

    if field.type == "list":
        if isinstance(value, (list, tuple)):
            return json.dumps(list(value), ensure_ascii=False)
        text = str(value).strip()
        if not text:
            return "[]"
        try:
            parsed = json.loads(text)
        except ValueError:
            parsed = [part.strip() for part in text.replace("；", ";").replace(",", ";").split(";") if part.strip()]
        if not isinstance(parsed, list):
            parsed = [parsed]
        return json.dumps(parsed, ensure_ascii=False)

    if field.type == "json":
        if isinstance(value, (dict, list)):
            return json.dumps(value, ensure_ascii=False)
        text = str(value).strip()
        if not text:
            return "{}"
        try:
            json.loads(text)
        except ValueError as exc:
            raise ValidationError(f"{field.label or field.name} 需要合法的 JSON", field.name) from exc
        return text

    # text
    if isinstance(value, (dict, list)):
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def decode(field: Field, raw: Any) -> Any:
    if raw is None:
        return _empty(field) if field.type not in {"int", "float"} else None
    if field.type == "bool":
        return bool(raw)
    if field.is_json:
        try:
            return json.loads(raw) if isinstance(raw, str) and raw else ([] if field.type == "list" else {})
        except ValueError:
            return raw
    return raw


# --------------------------------------------------------------------------- 行与接口对象


def row_to_api(
    resource: Resource, row: sqlite3.Row, *, include_raw: bool = False
) -> dict[str, Any]:
    data: dict[str, Any] = {}
    for field in resource.fields:
        data[field.name] = decode(field, row[field.column])
    extra = data.get("extra")
    if isinstance(extra, dict):
        # schema 之外的字段同时平铺到顶层，导出到仓库形态时原样带出
        for key, value in extra.items():
            data.setdefault(key, value)
    if include_raw:
        keys = row.keys()
        data["_raw"] = row["raw"] if "raw" in keys else ""
    return data


def normalize_payload(
    resource: Resource, payload: dict[str, Any], *, partial: bool
) -> tuple[dict[str, Any], dict[str, Any]]:
    """把接口对象转成 {列名: 值} 与 extra 字典。"""
    if not isinstance(payload, dict):
        raise ValidationError("请求体需要是 JSON 对象")

    canonical: dict[str, Any] = {}
    extra: dict[str, Any] = {}
    known = {f.name for f in resource.fields}

    for key, value in payload.items():
        if key in RESERVED_PAYLOAD_KEYS:
            continue
        if key in known:
            canonical[key] = value
            continue
        target = resource.aliases.get(key)
        if target is None:
            extra[key] = value
        elif target.startswith("extra:"):
            extra[target[6:]] = value
        else:
            canonical[target] = value

    values: dict[str, Any] = {}
    for field in resource.fields:
        if field.readonly and field.name not in {"id"}:
            continue
        if field.name not in canonical:
            if partial:
                continue
            if field.name == "extra":
                continue
            if field.required:
                raise ValidationError(f"缺少必填字段 {field.label or field.name}", field.name)
            values[field.column] = coerce(field, None)
            continue
        raw = canonical[field.name]
        if field.required and (raw is None or (isinstance(raw, str) and not raw.strip())):
            raise ValidationError(f"{field.label or field.name} 不能为空", field.name)
        values[field.column] = coerce(field, raw)

    if "extra" in canonical and isinstance(canonical["extra"], dict):
        extra = {**extra, **canonical["extra"]}
    if extra:
        values["extra"] = json.dumps(extra, ensure_ascii=False)
    return values, extra


# --------------------------------------------------------------------------- 查询


def build_where(
    resource: Resource, search: str = "", filters: dict[str, str] | None = None
) -> tuple[str, list[Any]]:
    clauses: list[str] = []
    params: list[Any] = []

    term = (search or "").strip()
    if term:
        searchable = resource.searchable
        if searchable:
            parts = [f"LOWER({q(f.column)}) LIKE ?" for f in searchable]
            clauses.append("(" + " OR ".join(parts) + ")")
            like = f"%{term.lower()}%"
            params.extend([like] * len(searchable))

    for name, value in (filters or {}).items():
        field = resource.field(name)
        if field is None or not field.filterable:
            continue
        text = str(value).strip()
        if text == "":
            continue
        if field.type == "bool":
            clauses.append(f"{q(field.column)} = ?")
            params.append(1 if text.lower() in TRUE_WORDS else 0)
        else:
            clauses.append(f"LOWER({q(field.column)}) = ?")
            params.append(text.lower())

    where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
    return where, params


def resolve_sort(resource: Resource, sort: str | None, order: str | None) -> str:
    field = resource.field(sort) if sort else None
    if field is None:
        field = resource.field(resource.default_sort) or resource.fields[0]
    direction = "DESC" if (order or "").lower() == "desc" else "ASC"
    return f"ORDER BY {q(field.column)} {direction}"


def list_rows(
    conn: sqlite3.Connection,
    resource: Resource,
    *,
    search: str = "",
    filters: dict[str, str] | None = None,
    sort: str | None = None,
    order: str | None = None,
    limit: int = 50,
    offset: int = 0,
    include_raw: bool = False,
) -> tuple[list[dict[str, Any]], int]:
    where, params = build_where(resource, search, filters)
    total = conn.execute(f"SELECT COUNT(*) AS n FROM {q(resource.table)}{where}", params).fetchone()["n"]
    sql = (
        f"SELECT * FROM {q(resource.table)}{where} "
        f"{resolve_sort(resource, sort, order)} LIMIT ? OFFSET ?"
    )
    rows = conn.execute(sql, [*params, limit, offset]).fetchall()
    return [row_to_api(resource, row, include_raw=include_raw) for row in rows], int(total)


def get_row(conn: sqlite3.Connection, resource: Resource, entity_id: str) -> dict[str, Any]:
    row = conn.execute(
        f"SELECT * FROM {q(resource.table)} WHERE {q(resource.id_field)} = ?", (entity_id,)
    ).fetchone()
    if row is None:
        raise NotFound(f"{resource.label} {entity_id} 不存在")
    return row_to_api(resource, row)


REFERENCES = {
    "records": [("place_id", "place_ref", "places", "地点"), ("source_id", "source_ref", "sources", "来源")],
    "historical-words": [("source_id", "source_ref", "sources", "来源")],
}


def _check_references(
    conn: sqlite3.Connection, resource: Resource, values: dict[str, Any], *, strict: bool = True
) -> None:
    """外键列允许留空。strict 时指向不存在的行会报错；导入时改为退回原值字段。"""
    for column, ref_column, table, label in REFERENCES.get(resource.name, []):
        if column not in values:
            # 局部修改没有带这个字段，保持原值不动
            continue
        value = values.get(column)
        if value is None or not str(value).strip():
            # 外键列留空必须写成 NULL：空字符串在 SQLite 里同样要过外键检查，
            # 直接写入会抛 IntegrityError，接口返回 500
            values[column] = None
            continue
        exists = conn.execute(f"SELECT 1 FROM {q(table)} WHERE id = ?", (value,)).fetchone()
        if exists is not None:
            continue
        if strict:
            raise ValidationError(f"{label} {value} 不存在，请先创建或改用原值字段", column)
        values[column] = None
        values[ref_column] = str(value)



def set_columns(
    conn: sqlite3.Connection, resource: Resource, entity_id: str, values: dict[str, Any]
) -> None:
    """内部直接写列（导入底稿、引用回填用），不做字段校验也不改 updated_at。"""
    if not values:
        return
    assignments = ", ".join(f"{q(name)} = ?" for name in values)
    conn.execute(
        f"UPDATE {q(resource.table)} SET {assignments} WHERE {q(resource.id_field)} = ?",
        [*values.values(), entity_id],
    )


def _validate_entry_kind(
    conn: sqlite3.Connection,
    resource: Resource,
    values: dict[str, Any],
    current: sqlite3.Row | None = None,
) -> None:
    """语料记录要分清词条与字音：字音的 word 是单字/IDS，必须带读音。"""
    if resource.name != "records":
        return

    def pick(column: str) -> Any:
        if column in values:
            return values[column]
        if current is not None and column in current.keys():
            return current[column]
        return None

    kind = str(pick("entry_kind") or "lexeme").strip() or "lexeme"
    if kind not in ENTRY_KINDS:
        raise ValidationError("记录性质只能是 lexeme（词条）或 character（字音）", "entryKind")
    values["entry_kind"] = kind

    word = str(pick("word") or "")
    phonetic = str(pick("phonetic") or "")
    if kind == CHARACTER:
        if not is_single_glyph(word):
            raise ValidationError("字音记录的 word 只能是单个汉字或 IDS 描述", "word")
        if not phonetic.strip():
            raise ValidationError("字音记录必须填写读音 phonetic", "phonetic")

    source_id = pick("source_id")
    if source_id and str(source_id).strip():
        row = conn.execute(
            "SELECT entry_kind, id FROM sources WHERE id = ?", (str(source_id),)
        ).fetchone()
        if row is not None and str(row["entry_kind"]) == CHARACTER and kind != CHARACTER:
            raise ValidationError(
                f"来源 {source_id} 提供的是字音，不能按词条保存", "entryKind"
            )


def _next_sort_order(conn: sqlite3.Connection, resource: Resource) -> int | None:
    field = resource.field("sortOrder")
    if field is None:
        return None
    row = conn.execute(
        f"SELECT COALESCE(MAX({q(field.column)}), -1) + 1 AS n FROM {q(resource.table)}"
    ).fetchone()
    return int(row["n"])


def insert_row(
    conn: sqlite3.Connection,
    resource: Resource,
    payload: dict[str, Any],
    *,
    strict_refs: bool = True,
    internal: dict[str, Any] | None = None,
    validate: bool = True,
) -> dict[str, Any]:
    values, _ = normalize_payload(resource, payload, partial=False)
    if internal:
        values.update(internal)
    entity_id = values.get(resource.id_field)
    if not entity_id:
        raise ValidationError("缺少编号", resource.id_field)
    exists = conn.execute(
        f"SELECT 1 FROM {q(resource.table)} WHERE {q(resource.id_field)} = ?", (entity_id,)
    ).fetchone()
    if exists is not None:
        raise Conflict(f"{resource.label} {entity_id} 已存在")
    if validate:
        _validate_entry_kind(conn, resource, values)
    _check_references(conn, resource, values, strict=strict_refs)
    # 值为 None 的列直接省略，交给建表时的默认值（例如 sort_order = 0）
    values = {name: value for name, value in values.items() if value is not None}
    sort_field = resource.field("sortOrder")
    if sort_field is not None and sort_field.column not in values:
        next_order = _next_sort_order(conn, resource)
        if next_order is not None:
            values[sort_field.column] = next_order
    stamp = now_iso()
    values["created_at"] = stamp
    values["updated_at"] = stamp
    columns = ", ".join(q(name) for name in values)
    marks = ", ".join("?" for _ in values)
    conn.execute(
        f"INSERT INTO {q(resource.table)} ({columns}) VALUES ({marks})", list(values.values())
    )
    _bump(conn)
    return get_row(conn, resource, str(entity_id))


def update_row(
    conn: sqlite3.Connection,
    resource: Resource,
    entity_id: str,
    payload: dict[str, Any],
    *,
    partial: bool,
    strict_refs: bool = True,
    internal: dict[str, Any] | None = None,
    validate: bool = True,
) -> dict[str, Any]:
    current = conn.execute(
        f"SELECT * FROM {q(resource.table)} WHERE {q(resource.id_field)} = ?", (entity_id,)
    ).fetchone()
    if current is None:
        raise NotFound(f"{resource.label} {entity_id} 不存在")

    values, _ = normalize_payload(resource, payload, partial=partial)
    values.pop(resource.id_field, None)
    if internal:
        values.update(internal)
    if not values:
        return row_to_api(resource, current)
    if "extra" in values:
        # 更新时把新的其他字段并入原有内容，避免误删 schema 之外的字段
        try:
            current_extra = json.loads(current["extra"]) if current["extra"] else {}
        except ValueError:
            current_extra = {}
        try:
            incoming = json.loads(values["extra"])
        except ValueError:
            incoming = {}
        if isinstance(current_extra, dict) and isinstance(incoming, dict):
            values["extra"] = json.dumps({**current_extra, **incoming}, ensure_ascii=False)
    if validate:
        _validate_entry_kind(conn, resource, values, current)
    _check_references(conn, resource, values, strict=strict_refs)
    required = not_null_columns(conn, resource.table)
    values = {name: value for name, value in values.items() if value is not None or name not in required}
    values["updated_at"] = now_iso()
    assignments = ", ".join(f"{q(name)} = ?" for name in values)
    conn.execute(
        f"UPDATE {q(resource.table)} SET {assignments} WHERE {q(resource.id_field)} = ?",
        [*values.values(), entity_id],
    )
    _bump(conn)
    return get_row(conn, resource, entity_id)


def delete_row(conn: sqlite3.Connection, resource: Resource, entity_id: str) -> None:
    cursor = conn.execute(
        f"DELETE FROM {q(resource.table)} WHERE {q(resource.id_field)} = ?", (entity_id,)
    )
    if cursor.rowcount == 0:
        raise NotFound(f"{resource.label} {entity_id} 不存在")
    _bump(conn)


def upsert_row(
    conn: sqlite3.Connection,
    resource: Resource,
    payload: dict[str, Any],
    *,
    partial: bool = True,
    internal: dict[str, Any] | None = None,
    validate: bool = True,
) -> str:
    """导入用：存在则更新，不存在则插入。返回 created / updated。"""
    entity_id = payload.get("id") or payload.get(resource.id_field)
    if not entity_id:
        raise ValidationError("导入数据缺少编号 id")
    exists = conn.execute(
        f"SELECT 1 FROM {q(resource.table)} WHERE {q(resource.id_field)} = ?", (str(entity_id),)
    ).fetchone()
    if exists is None:
        insert_row(
            conn, resource, payload, strict_refs=False, internal=internal, validate=validate
        )
        return "created"
    update_row(
        conn,
        resource,
        str(entity_id),
        payload,
        partial=partial,
        strict_refs=False,
        internal=internal,
        validate=validate,
    )
    return "updated"


def replace_all(conn: sqlite3.Connection, resource: Resource, payloads: Iterable[dict[str, Any]]) -> int:
    conn.execute(f"DELETE FROM {q(resource.table)}")
    count = 0
    for payload in payloads:
        insert_row(conn, resource, payload, strict_refs=False)
        count += 1
    _bump(conn)
    return count


def count_rows(conn: sqlite3.Connection, table: str) -> int:
    return int(conn.execute(f"SELECT COUNT(*) AS n FROM {q(table)}").fetchone()["n"])
