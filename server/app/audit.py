"""变更记录：每次写操作留一条，保存修改前后的差异。"""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from .db import now_iso


def _json(value: Any) -> str:
    try:
        return json.dumps(value, ensure_ascii=False, default=str)
    except (TypeError, ValueError):
        return json.dumps({"repr": str(value)}, ensure_ascii=False)


def diff(before: dict[str, Any] | None, after: dict[str, Any] | None) -> dict[str, Any]:
    """只记录发生变化的字段，避免审计表被整行 JSON 撑大。"""
    before = before or {}
    after = after or {}
    changed: dict[str, Any] = {}
    for key in sorted(set(before) | set(after)):
        if key in {"createdAt", "updatedAt"}:
            continue
        if before.get(key) != after.get(key):
            changed[key] = {"before": before.get(key), "after": after.get(key)}
    return changed


def record(
    conn: sqlite3.Connection,
    *,
    actor: str,
    action: str,
    entity: str,
    entity_id: str = "",
    summary: str = "",
    changes: dict[str, Any] | None = None,
    ip: str = "",
) -> int:
    cursor = conn.execute(
        "INSERT INTO audit_log(ts, actor, action, entity, entity_id, summary, diff, ip) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (now_iso(), actor, action, entity, str(entity_id), summary, _json(changes or {}), ip),
    )
    return int(cursor.lastrowid)


def list_entries(
    conn: sqlite3.Connection,
    *,
    entity: str = "",
    action: str = "",
    actor: str = "",
    search: str = "",
    limit: int = 50,
    offset: int = 0,
) -> tuple[list[dict[str, Any]], int]:
    clauses: list[str] = []
    params: list[Any] = []
    for column, value in (("entity", entity), ("action", action), ("actor", actor)):
        if value:
            clauses.append(f"{column} = ?")
            params.append(value)
    if search:
        clauses.append("(LOWER(summary) LIKE ? OR LOWER(entity_id) LIKE ? OR LOWER(diff) LIKE ?)")
        like = f"%{search.lower()}%"
        params.extend([like, like, like])
    where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
    total = conn.execute(f"SELECT COUNT(*) AS n FROM audit_log{where}", params).fetchone()["n"]
    rows = conn.execute(
        f"SELECT * FROM audit_log{where} ORDER BY id DESC LIMIT ? OFFSET ?",
        [*params, limit, offset],
    ).fetchall()
    entries = []
    for row in rows:
        try:
            changes = json.loads(row["diff"]) if row["diff"] else {}
        except ValueError:
            changes = {}
        entries.append(
            {
                "id": row["id"],
                "ts": row["ts"],
                "actor": row["actor"],
                "action": row["action"],
                "entity": row["entity"],
                "entityId": row["entity_id"],
                "summary": row["summary"],
                "changes": changes,
                "ip": row["ip"],
            }
        )
    return entries, int(total)
