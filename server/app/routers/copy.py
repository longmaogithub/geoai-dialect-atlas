"""网站文案管理：按点路径逐条编辑，或整份替换。"""

from __future__ import annotations

import sqlite3
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from pydantic import BaseModel, Field

from .. import audit, copy_schema, copy_store
from ..deps import Admin, client_ip, get_conn, require_admin

router = APIRouter()


class EntryPayload(BaseModel):
    key: str = Field(min_length=1, max_length=200)
    value: Any = None
    description: str | None = None


@router.get("/schema")
def schema(admin: Admin = Depends(require_admin)) -> dict:
    """站点实际读取哪些文案键、每个键是什么类型。"""
    return copy_schema.describe()


@router.get("")
def list_entries(
    section: str = Query(""),
    q: str = Query(""),
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    items = copy_store.list_entries(conn, section=section, search=q)
    sections = [
        row["section"]
        for row in conn.execute(
            "SELECT DISTINCT section FROM copy_entries ORDER BY section"
        ).fetchall()
    ]
    return {"items": items, "total": len(items), "sections": sections}


@router.get("/document")
def get_document(
    conn: sqlite3.Connection = Depends(get_conn), admin: Admin = Depends(require_admin)
) -> dict:
    return copy_store.get_document(conn)


@router.put("/document")
def replace_document(
    payload: dict[str, Any],
    request: Request,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    if not isinstance(payload, dict):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "文案需要是 JSON 对象")
    before = copy_store.get_document(conn)
    try:
        count = copy_store.replace_document(conn, payload, actor=admin.actor)
    except copy_schema.CopyError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc
    after = copy_store.get_document(conn)
    audit.record(
        conn,
        actor=admin.actor,
        action="replace",
        entity="copy",
        summary=f"整份替换网站文案，共 {count} 条",
        changes=audit.diff(before, after),
        ip=client_ip(request),
    )
    return {"ok": True, "entries": count, "document": after}


@router.post("/entries", status_code=status.HTTP_201_CREATED)
def upsert_entry(
    payload: EntryPayload,
    request: Request,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    try:
        entry = copy_store.upsert_entry(
            conn,
            payload.key,
            payload.value,
            description=payload.description,
            actor=admin.actor,
        )
    except (ValueError, copy_schema.CopyError) as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc
    audit.record(
        conn,
        actor=admin.actor,
        action="update",
        entity="copy",
        entity_id=entry["key"],
        summary=f"编辑文案 {entry['key']}",
        changes={"value": entry["value"]},
        ip=client_ip(request),
    )
    return entry


@router.put("/entries/{key:path}")
def update_entry(
    key: str,
    payload: dict[str, Any],
    request: Request,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    if "value" not in payload:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "缺少 value")
    try:
        entry = copy_store.upsert_entry(
            conn,
            key,
            payload["value"],
            description=payload.get("description"),
            actor=admin.actor,
        )
    except (ValueError, copy_schema.CopyError) as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc
    audit.record(
        conn,
        actor=admin.actor,
        action="update",
        entity="copy",
        entity_id=key,
        summary=f"编辑文案 {key}",
        changes={"value": entry["value"]},
        ip=client_ip(request),
    )
    return entry


@router.delete("/entries/{key:path}")
def delete_entry(
    key: str,
    request: Request,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    try:
        copy_store.delete_entry(conn, key)
    except copy_schema.CopyError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc
    except KeyError as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"文案 {key} 不存在") from exc
    audit.record(
        conn,
        actor=admin.actor,
        action="delete",
        entity="copy",
        entity_id=key,
        summary=f"删除文案 {key}",
        ip=client_ip(request),
    )
    return {"ok": True, "key": key}
