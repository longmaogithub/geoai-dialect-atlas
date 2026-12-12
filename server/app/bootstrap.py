"""启动时的初始化：建表、按需创建初始管理员、空库时从仓库导入数据。"""

from __future__ import annotations

import sqlite3
from typing import Any

from . import security
from .config import Settings, get_settings
from .db import now_iso
from .seed import seed_from_repo


def ensure_admin(conn: sqlite3.Connection, settings: Settings | None = None) -> dict[str, Any]:
    settings = settings or get_settings()
    count = conn.execute("SELECT COUNT(*) AS n FROM admins").fetchone()["n"]
    if count:
        return {"created": False, "reason": "已存在管理员"}
    if not settings.admin_password:
        return {
            "created": False,
            "reason": "未设置 ATLAS_ADMIN_PASSWORD，未创建初始管理员",
        }
    try:
        password_hash = security.hash_password(settings.admin_password)
    except ValueError as exc:
        return {"created": False, "reason": f"初始口令不合要求：{exc}"}
    conn.execute(
        "INSERT INTO admins(username, password_hash, created_at) VALUES (?, ?, ?)",
        (settings.admin_username, password_hash, now_iso()),
    )
    return {"created": True, "username": settings.admin_username}


def auto_seed(conn: sqlite3.Connection, settings: Settings | None = None) -> dict[str, Any] | None:
    settings = settings or get_settings()
    existing = conn.execute("SELECT COUNT(*) AS n FROM sources").fetchone()["n"]
    if existing:
        return None
    if not (settings.data_dir / "survey-supplement.json").exists():
        return None
    return seed_from_repo(conn, repo_root=settings.repo_root)
