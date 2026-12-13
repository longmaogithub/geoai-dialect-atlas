"""管理员口令哈希、签名会话令牌与登录限流。

口令用 hashlib.scrypt（标准库）加随机盐存储，校验用 hmac.compare_digest。
会话令牌是 HMAC-SHA256 签名的紧凑 JSON，服务端另存 jti 以便注销后立即失效。
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import threading
import time
from collections import defaultdict, deque
from typing import Any

SCRYPT_N = 1 << 14
SCRYPT_R = 8
SCRYPT_P = 1
SCRYPT_DKLEN = 32
SCRYPT_MAXMEM = 64 * 1024 * 1024


# --------------------------------------------------------------------------- 口令


def hash_password(password: str) -> str:
    if not password or len(password) < 8:
        raise ValueError("口令长度至少 8 位")
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=SCRYPT_N,
        r=SCRYPT_R,
        p=SCRYPT_P,
        dklen=SCRYPT_DKLEN,
        maxmem=SCRYPT_MAXMEM,
    )
    return "scrypt${}${}${}${}${}".format(
        SCRYPT_N,
        SCRYPT_R,
        SCRYPT_P,
        base64.b64encode(salt).decode("ascii"),
        base64.b64encode(digest).decode("ascii"),
    )


def verify_password(password: str, stored: str) -> bool:
    try:
        scheme, n, r, p, salt_b64, digest_b64 = stored.split("$", 5)
        if scheme != "scrypt":
            return False
        salt = base64.b64decode(salt_b64)
        expected = base64.b64decode(digest_b64)
        actual = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=int(n),
            r=int(r),
            p=int(p),
            dklen=len(expected),
            maxmem=SCRYPT_MAXMEM,
        )
    except (ValueError, TypeError):
        return False
    return hmac.compare_digest(actual, expected)


# --------------------------------------------------------------------------- 令牌


def _b64u_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).decode("ascii").rstrip("=")


def _b64u_decode(text: str) -> bytes:
    padding = "=" * (-len(text) % 4)
    return base64.urlsafe_b64decode(text + padding)


def _sign(secret: str, payload: str) -> str:
    mac = hmac.new(secret.encode("utf-8"), payload.encode("ascii"), hashlib.sha256)
    return _b64u_encode(mac.digest())


def issue_token(secret: str, *, jti: str, admin_id: int, username: str, ttl_seconds: int) -> str:
    payload = {
        "jti": jti,
        "aid": admin_id,
        "sub": username,
        "iat": int(time.time()),
        "exp": int(time.time()) + ttl_seconds,
    }
    body = _b64u_encode(json.dumps(payload, separators=(",", ":"), sort_keys=True).encode("utf-8"))
    return f"{body}.{_sign(secret, body)}"


def parse_token(secret: str, token: str) -> dict[str, Any] | None:
    if not token or "." not in token:
        return None
    body, signature = token.rsplit(".", 1)
    if not hmac.compare_digest(_sign(secret, body), signature):
        return None
    try:
        payload = json.loads(_b64u_decode(body).decode("utf-8"))
    except (ValueError, UnicodeDecodeError):
        return None
    if not isinstance(payload, dict):
        return None
    if int(payload.get("exp", 0)) <= int(time.time()):
        return None
    return payload


def new_jti() -> str:
    return secrets.token_urlsafe(24)


# --------------------------------------------------------------------------- 限流


class RateLimiter:
    """按 key 统计滑动窗口内的失败次数，进程内内存实现。"""

    def __init__(self, max_attempts: int, window_seconds: int) -> None:
        self.max_attempts = max_attempts
        self.window_seconds = window_seconds
        self._events: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def _prune(self, bucket: deque[float], now: float) -> None:
        cutoff = now - self.window_seconds
        while bucket and bucket[0] < cutoff:
            bucket.popleft()

    def retry_after(self, key: str) -> int:
        now = time.time()
        with self._lock:
            bucket = self._events[key]
            self._prune(bucket, now)
            if len(bucket) < self.max_attempts:
                return 0
            return max(1, int(bucket[0] + self.window_seconds - now))

    def record_failure(self, key: str) -> None:
        now = time.time()
        with self._lock:
            bucket = self._events[key]
            self._prune(bucket, now)
            bucket.append(now)

    def reset(self, key: str) -> None:
        with self._lock:
            self._events.pop(key, None)

    def clear(self) -> None:
        with self._lock:
            self._events.clear()


_limiter: RateLimiter | None = None
_limiter_lock = threading.Lock()


def login_limiter() -> RateLimiter:
    global _limiter
    with _limiter_lock:
        if _limiter is None:
            from .config import get_settings

            settings = get_settings()
            _limiter = RateLimiter(settings.login_max_attempts, settings.login_window_seconds)
        return _limiter


def reset_login_limiter() -> None:
    global _limiter
    with _limiter_lock:
        _limiter = None
