"""SQLite 连接与建表。"""

from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterator

from .config import get_settings

SCHEMA_PATH = Path(__file__).resolve().parent / "schema.sql"

# 建表语句用 CREATE TABLE IF NOT EXISTS，已有库不会补列，这里把后加的列补齐。
ADDED_COLUMNS: dict[str, list[tuple[str, str]]] = {
    "sources": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("entry_kind", "TEXT NOT NULL DEFAULT 'lexeme'"),
        ("sort_order", "INTEGER NOT NULL DEFAULT 0"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
    "places": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("sort_order", "INTEGER NOT NULL DEFAULT 0"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
    "concepts": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("sort_order", "INTEGER NOT NULL DEFAULT 0"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
    "records": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("entry_kind", "TEXT NOT NULL DEFAULT 'lexeme'"),
        ("sort_order", "INTEGER NOT NULL DEFAULT 0"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
    "historical_features": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
    "historical_words": [
        ("dataset", "TEXT NOT NULL DEFAULT ''"),
        ("passage_anchor", "TEXT NOT NULL DEFAULT ''"),
        ("raw", "TEXT NOT NULL DEFAULT ''"),
    ],
}


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def connect(db_path: Path | None = None) -> sqlite3.Connection:
    settings = get_settings()
    path = Path(db_path) if db_path else settings.db_path
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(path), timeout=15, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    conn.execute("PRAGMA busy_timeout = 8000")
    return conn


@contextmanager
def session(db_path: Path | None = None) -> Iterator[sqlite3.Connection]:
    conn = connect(db_path)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def migrate(conn: sqlite3.Connection) -> None:
    """给已有的库补上后加的列。"""
    for table, columns in ADDED_COLUMNS.items():
        existing = {row["name"] for row in conn.execute(f'PRAGMA table_info("{table}")')}
        if not existing:
            continue
        for name, ddl in columns:
            if name not in existing:
                conn.execute(f'ALTER TABLE "{table}" ADD COLUMN "{name}" {ddl}')


def init_schema(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA_PATH.read_text(encoding="utf-8"))
    migrate(conn)
    conn.execute(
        "INSERT INTO meta(key, value) VALUES('data_version', '1') "
        "ON CONFLICT(key) DO NOTHING"
    )
    conn.execute(
        "INSERT INTO meta(key, value) VALUES('schema_version', '2') "
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value"
    )


def ensure_database(db_path: Path | None = None) -> None:
    with session(db_path) as conn:
        init_schema(conn)


def bump_data_version(conn: sqlite3.Connection) -> int:
    row = conn.execute("SELECT value FROM meta WHERE key = 'data_version'").fetchone()
    current = int(row["value"]) if row else 1
    nxt = current + 1
    conn.execute(
        "INSERT INTO meta(key, value) VALUES('data_version', ?) "
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (str(nxt),),
    )
    return nxt


def get_data_version(conn: sqlite3.Connection) -> int:
    row = conn.execute("SELECT value FROM meta WHERE key = 'data_version'").fetchone()
    return int(row["value"]) if row else 1


def get_meta(conn: sqlite3.Connection, key: str, default: str = "") -> str:
    row = conn.execute("SELECT value FROM meta WHERE key = ?", (key,)).fetchone()
    return row["value"] if row else default


def set_meta(conn: sqlite3.Connection, key: str, value: str) -> None:
    conn.execute(
        "INSERT INTO meta(key, value) VALUES(?, ?) "
        "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
        (key, value),
    )
