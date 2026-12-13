"""管理员鉴权：登录、注销、当前身份与修改口令。"""

from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from pydantic import BaseModel, Field

from .. import audit, security
from ..config import get_settings
from ..db import now_iso
from ..deps import Admin, SESSION_COOKIE, client_ip, current_admin, get_conn, require_admin

router = APIRouter()


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=64)
    password: str = Field(min_length=1, max_length=256)


class PasswordRequest(BaseModel):
    currentPassword: str = Field(min_length=1, max_length=256)
    newPassword: str = Field(min_length=8, max_length=256)


def _set_cookie(response: Response, token: str, ttl_seconds: int) -> None:
    settings = get_settings()
    response.set_cookie(
        SESSION_COOKIE,
        token,
        max_age=ttl_seconds,
        httponly=True,
        samesite="strict",
        secure=settings.cookie_secure,
        path="/",
    )


@router.post("/login")
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    settings = get_settings()
    ip = client_ip(request)
    limiter = security.login_limiter()
    key = f"{ip}|{payload.username.lower()}"
    retry_after = limiter.retry_after(key)
    if retry_after:
        raise HTTPException(
            status.HTTP_429_TOO_MANY_REQUESTS,
            f"登录尝试过多，请在 {retry_after} 秒后再试",
            {"Retry-After": str(retry_after)},
        )

    row = conn.execute(
        "SELECT id, username, password_hash FROM admins WHERE username = ?", (payload.username,)
    ).fetchone()
    ok = row is not None and security.verify_password(payload.password, row["password_hash"])
    if not ok:
        limiter.record_failure(key)
        audit.record(
            conn,
            actor=payload.username,
            action="login.failed",
            entity="auth",
            summary="登录失败",
            ip=ip,
        )
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "用户名或口令不正确")

    limiter.reset(key)
    ttl_seconds = settings.session_ttl_hours * 3600
    jti = security.new_jti()
    token = security.issue_token(
        settings.secret_key,
        jti=jti,
        admin_id=row["id"],
        username=row["username"],
        ttl_seconds=ttl_seconds,
    )
    conn.execute(
        "INSERT INTO sessions(jti, admin_id, created_at, expires_at, ip, user_agent) VALUES (?, ?, ?, ?, ?, ?)",
        (
            jti,
            row["id"],
            now_iso(),
            _iso_in(ttl_seconds),
            ip,
            request.headers.get("user-agent", "")[:200],
        ),
    )
    conn.execute("UPDATE admins SET last_login_at = ? WHERE id = ?", (now_iso(), row["id"]))
    audit.record(
        conn, actor=row["username"], action="login", entity="auth", summary="登录成功", ip=ip
    )
    _set_cookie(response, token, ttl_seconds)
    return {
        "token": token,
        "tokenType": "Bearer",
        "username": row["username"],
        "expiresIn": ttl_seconds,
        "expiresAt": _iso_in(ttl_seconds),
    }


def _iso_in(seconds: int) -> str:
    from datetime import datetime, timedelta, timezone

    return (
        datetime.now(timezone.utc).replace(microsecond=0) + timedelta(seconds=seconds)
    ).isoformat()


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    admin: Admin = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    conn.execute("UPDATE sessions SET revoked = 1 WHERE jti = ?", (admin.jti,))
    audit.record(
        conn,
        actor=admin.actor,
        action="logout",
        entity="auth",
        summary="注销",
        ip=client_ip(request),
    )
    response.delete_cookie(SESSION_COOKIE, path="/")
    return {"ok": True}


@router.get("/me")
def me(admin: Admin = Depends(current_admin), conn: sqlite3.Connection = Depends(get_conn)) -> dict:
    row = conn.execute(
        "SELECT username, created_at, last_login_at FROM admins WHERE id = ?", (admin.id,)
    ).fetchone()
    return {
        "username": admin.username,
        "createdAt": row["created_at"] if row else "",
        "lastLoginAt": row["last_login_at"] if row else "",
        "sessionId": admin.jti,
    }


@router.post("/password")
def change_password(
    payload: PasswordRequest,
    request: Request,
    admin: Admin = Depends(require_admin),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    row = conn.execute(
        "SELECT password_hash FROM admins WHERE id = ?", (admin.id,)
    ).fetchone()
    if row is None or not security.verify_password(payload.currentPassword, row["password_hash"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "当前口令不正确")
    try:
        new_hash = security.hash_password(payload.newPassword)
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, str(exc)) from exc
    conn.execute("UPDATE admins SET password_hash = ? WHERE id = ?", (new_hash, admin.id))
    conn.execute("UPDATE sessions SET revoked = 1 WHERE admin_id = ?", (admin.id,))
    audit.record(
        conn,
        actor=admin.actor,
        action="password.change",
        entity="auth",
        entity_id=admin.username,
        summary="修改口令并注销全部会话",
        ip=client_ip(request),
    )
    return {"ok": True, "message": "口令已更新，请重新登录"}
