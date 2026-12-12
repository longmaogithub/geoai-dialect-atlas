"""运行配置。全部来自环境变量，代码里不写死任何口令、令牌或密钥。"""

from __future__ import annotations

import os
import secrets
from dataclasses import dataclass, field
from pathlib import Path

SERVER_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT_DEFAULT = SERVER_DIR.parent


def _env(name: str, default: str = "") -> str:
    value = os.environ.get(name)
    return default if value is None else value.strip()


def _env_int(name: str, default: int) -> int:
    raw = _env(name)
    if not raw:
        return default
    try:
        return int(raw)
    except ValueError:
        return default


def _env_bool(name: str, default: bool = False) -> bool:
    raw = _env(name).lower()
    if not raw:
        return default
    return raw in {"1", "true", "yes", "on"}


def _env_list(name: str, default: list[str]) -> list[str]:
    raw = _env(name)
    if not raw:
        return list(default)
    return [item.strip() for item in raw.split(",") if item.strip()]


def _resolve(base: Path, raw: str) -> Path:
    path = Path(raw)
    return path if path.is_absolute() else (base / path).resolve()


@dataclass
class Settings:
    env: str = "development"
    db_path: Path = SERVER_DIR / "var" / "atlas.sqlite3"
    secret_key: str = ""
    secret_key_ephemeral: bool = False
    admin_username: str = "admin"
    admin_password: str = ""
    session_ttl_hours: int = 12
    login_max_attempts: int = 8
    login_window_seconds: int = 300
    cors_origins: list[str] = field(default_factory=lambda: ["*"])
    repo_root: Path = REPO_ROOT_DEFAULT
    publish_dir: Path = SERVER_DIR / "var" / "publish" / "data"
    github_token: str = ""
    github_repo: str = ""
    github_branch: str = "main"
    github_api: str = "https://api.github.com"
    github_commit_prefix: str = "chore(data): 后台发布"
    cookie_secure: bool = False
    trust_proxy: bool = False
    public_base_url: str = ""

    @property
    def is_production(self) -> bool:
        return self.env.lower() in {"production", "prod"}

    @property
    def data_dir(self) -> Path:
        return self.repo_root / "data"

    @classmethod
    def from_env(cls) -> "Settings":
        secret = _env("ATLAS_SECRET_KEY")
        ephemeral = not secret
        if ephemeral:
            secret = secrets.token_urlsafe(48)
        repo_root = _resolve(SERVER_DIR, _env("ATLAS_REPO_ROOT", str(REPO_ROOT_DEFAULT)))
        return cls(
            env=_env("ATLAS_ENV", "development"),
            db_path=_resolve(SERVER_DIR, _env("ATLAS_DB_PATH", "var/atlas.sqlite3")),
            secret_key=secret,
            secret_key_ephemeral=ephemeral,
            admin_username=_env("ATLAS_ADMIN_USERNAME", "admin") or "admin",
            admin_password=os.environ.get("ATLAS_ADMIN_PASSWORD", ""),
            session_ttl_hours=max(1, _env_int("ATLAS_SESSION_TTL_HOURS", 12)),
            login_max_attempts=max(1, _env_int("ATLAS_LOGIN_MAX_ATTEMPTS", 8)),
            login_window_seconds=max(10, _env_int("ATLAS_LOGIN_WINDOW_SECONDS", 300)),
            cors_origins=_env_list("ATLAS_CORS_ORIGINS", ["*"]),
            repo_root=repo_root,
            publish_dir=_resolve(SERVER_DIR, _env("ATLAS_PUBLISH_DIR", "var/publish/data")),
            github_token=_env("ATLAS_GITHUB_TOKEN"),
            github_repo=_env("ATLAS_GITHUB_REPO", ""),
            github_branch=_env("ATLAS_GITHUB_BRANCH", "main") or "main",
            github_api=_env("ATLAS_GITHUB_API", "https://api.github.com").rstrip("/"),
            github_commit_prefix=_env("ATLAS_GITHUB_COMMIT_PREFIX", "chore(data): 后台发布"),
            cookie_secure=_env_bool("ATLAS_COOKIE_SECURE", False),
            trust_proxy=_env_bool("ATLAS_TRUST_PROXY", False),
            public_base_url=_env("ATLAS_PUBLIC_BASE_URL", "").rstrip("/"),
        )


_settings: Settings | None = None


def get_settings() -> Settings:
    global _settings
    if _settings is None:
        _settings = Settings.from_env()
    return _settings


def reload_settings() -> Settings:
    """测试与脚本用：重新读取环境变量。"""
    global _settings
    _settings = Settings.from_env()
    return _settings
