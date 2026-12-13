"""变更记录查询。"""

from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Query

from .. import audit
from ..deps import Admin, get_conn, require_admin

router = APIRouter()


@router.get("")
def list_audit(
    entity: str = Query(""),
    action: str = Query(""),
    actor: str = Query(""),
    q: str = Query(""),
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    items, total = audit.list_entries(
        conn, entity=entity, action=action, actor=actor, search=q, limit=limit, offset=offset
    )
    entities = [
        row["entity"]
        for row in conn.execute("SELECT DISTINCT entity FROM audit_log ORDER BY entity").fetchall()
    ]
    return {"items": items, "total": total, "limit": limit, "offset": offset, "entities": entities}
