"""请求上下文：数据库连接、客户端地址、管理员会话与写操作保护。"""

from __future__ import annotations

import sqlite3
from dataclasses import dataclass
from typing import Iterator

from fastapi import Depends, HTTPException, Request, status

from . import security
from .config import get_settings
from .db import connect, now_iso, session as db_session

SESSION_COOKIE = "atlas_session"
CSRF_HEADER = "x-atlas-request"
WRITE_METHODS = {"POST", "PUT", "PATCH", "DELETE"}


def get_conn() -> Iterator[sqlite3.Connection]:
    conn = connect()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def client_ip(request: Request) -> str:
    settings = get_settings()
    if settings.trust_proxy:
        forwarded = request.headers.get("x-forwarded-for", "")
        if forwarded:
            return forwarded.split(",")[0].strip()
    return request.client.host if request.client else ""


@dataclass
class Admin:
    id: int
    username: str
    jti: str
    via_cookie: bool

    @property
    def actor(self) -> str:
        return self.username


def _extract_token(request: Request) -> tuple[str, bool]:
    header = request.headers.get("authorization", "")
    if header.lower().startswith("bearer "):
        return header[7:].strip(), False
    cookie = request.cookies.get(SESSION_COOKIE, "")
    return cookie, bool(cookie)


def current_admin(request: Request, conn: sqlite3.Connection = Depends(get_conn)) -> Admin:
    settings = get_settings()
    token, via_cookie = _extract_token(request)
    if not token:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "需要登录", {"WWW-Authenticate": "Bearer"})
    payload = security.parse_token(settings.secret_key, token)
    if payload is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "会话无效或已过期")
    row = conn.execute(
        "SELECT s.jti, s.expires_at, s.revoked, a.id AS admin_id, a.username "
        "FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.jti = ?",
        (payload.get("jti", ""),),
    ).fetchone()
    if row is None or row["revoked"]:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "会话已注销")
    if row["expires_at"] <= now_iso():
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "会话已过期")
    return Admin(id=row["admin_id"], username=row["username"], jti=row["jti"], via_cookie=via_cookie)


def require_admin(request: Request, admin: Admin = Depends(current_admin)) -> Admin:
    """写操作额外要求：Cookie 登录时必须带自定义请求头，阻断跨站表单提交。"""
    if request.method in WRITE_METHODS and admin.via_cookie:
        if not request.headers.get(CSRF_HEADER):
            raise HTTPException(
                status.HTTP_403_FORBIDDEN,
                f"写操作需要请求头 {CSRF_HEADER.upper()}，或改用 Authorization: Bearer 令牌",
            )
    return admin


def optional_admin(request: Request, conn: sqlite3.Connection = Depends(get_conn)) -> Admin | None:
    try:
        return current_admin(request, conn)
    except HTTPException:
        return None


__all__ = [
    "Admin",
    "CSRF_HEADER",
    "SESSION_COOKIE",
    "client_ip",
    "current_admin",
    "db_session",
    "get_conn",
    "optional_admin",
    "require_admin",
]
