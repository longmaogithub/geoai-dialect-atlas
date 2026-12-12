"""初始化：把仓库里现有的 JSON / JS 数据导入数据库。"""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

from . import copy_store, repository
from .config import get_settings
from .db import bump_data_version, now_iso, set_meta
from .jsdata import parse_js_data
from .resources import RESOURCES


class SourceIds:
    """来源编号在不同范围之间可能撞名，统一登记原始编号到库内编号的映射。"""

    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn
        self._map: dict[tuple[str, str], str] = {}
        for row in conn.execute("SELECT id, scope, original_id FROM sources"):
            original = row["original_id"] or row["id"]
            self._map[(row["scope"], original)] = row["id"]

    def resolve(self, scope: str, original_id: str) -> str:
        original_id = str(original_id)
        key = (scope, original_id)
        if key in self._map:
            return self._map[key]
        taken = {value for (existing_scope, _), value in self._map.items() if existing_scope != scope}
        stored = original_id if original_id not in taken else f"{scope}:{original_id}"
        self._map[key] = stored
        return stored


def _source_payload(scope: str, original_id: str, stored_id: str, raw: dict[str, Any]) -> dict[str, Any]:
    payload = dict(raw)
    payload["id"] = stored_id
    payload["originalId"] = original_id
    payload["scope"] = scope
    return payload


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf-8"))


def seed_survey(conn: sqlite3.Connection, path: Path, ids: SourceIds, report: dict[str, Any]) -> None:
    data = _read_json(path)
    sources = data.get("sources", {})
    for original_id, raw in sources.items():
        stored = ids.resolve("modern", original_id)
        repository.upsert_row(
            conn, RESOURCES["sources"], _source_payload("modern", original_id, stored, raw)
        )
    report["sources"] = report.get("sources", 0) + len(sources)

    places = data.get("places", [])
    for raw in places:
        payload = dict(raw)
        if isinstance(payload.get("sourceIds"), list):
            payload["sourceIds"] = [ids.resolve("modern", s) for s in payload["sourceIds"]]
        repository.upsert_row(conn, RESOURCES["places"], payload)
    report["places"] = report.get("places", 0) + len(places)

    concepts = data.get("concepts", [])
    for raw in concepts:
        repository.upsert_row(conn, RESOURCES["concepts"], dict(raw))
    report["concepts"] = report.get("concepts", 0) + len(concepts)

    records = data.get("records", [])
    for raw in records:
        payload = dict(raw)
        if payload.get("source"):
            payload["sourceId"] = ids.resolve("modern", str(payload.pop("source")))
        repository.upsert_row(conn, RESOURCES["records"], payload)
    report["records"] = report.get("records", 0) + len(records)


def seed_historical_lexicon(
    conn: sqlite3.Connection, path: Path, ids: SourceIds, report: dict[str, Any]
) -> None:
    data = _read_json(path)
    for original_id, raw in data.get("sources", {}).items():
        stored = ids.resolve("historical-lexicon", original_id)
        repository.upsert_row(
            conn,
            RESOURCES["sources"],
            _source_payload("historical-lexicon", original_id, stored, raw),
        )
        report["sources"] = report.get("sources", 0) + 1

    for place_id, raw in data.get("places", {}).items():
        payload = dict(raw)
        payload["id"] = place_id
        payload.setdefault("kind", "historical")
        repository.upsert_row(conn, RESOURCES["places"], payload)
        report["places"] = report.get("places", 0) + 1

    words = 0
    for index, passage in enumerate(data.get("passages", [])):
        source_original = str(passage.get("source", ""))
        for order, word in enumerate(passage.get("words", [])):
            payload = dict(word)
            payload["sourceId"] = ids.resolve("historical-lexicon", source_original)
            payload["sourceRef"] = source_original
            payload["era"] = passage.get("era", "")
            payload["date"] = passage.get("date", "")
            payload["quote"] = passage.get("quote", "")
            payload["passageIndex"] = index
            payload["sortOrder"] = order
            repository.upsert_row(conn, RESOURCES["historical-words"], payload)
            words += 1
    report["historicalWords"] = report.get("historicalWords", 0) + words


def seed_atlas(conn: sqlite3.Connection, path: Path, ids: SourceIds, report: dict[str, Any]) -> None:
    data = parse_js_data(path)
    set_meta(conn, "atlas_crs", json.dumps(data.get("crs", {}), ensure_ascii=False))
    set_meta(conn, "atlas_survey_checks", json.dumps(data.get("surveyChecks", []), ensure_ascii=False))
    set_meta(
        conn,
        "atlas_era_order",
        json.dumps([era.get("id", "") for era in data.get("eras", [])], ensure_ascii=False),
    )

    for original_id, raw in data.get("sources", {}).items():
        if isinstance(raw, list):
            payload = {"name": raw[0] if raw else "", "url": raw[1] if len(raw) > 1 else ""}
        elif isinstance(raw, dict):
            payload = dict(raw)
        else:
            payload = {"name": str(raw)}
        stored = ids.resolve("historical-atlas", original_id)
        repository.upsert_row(
            conn,
            RESOURCES["sources"],
            _source_payload("historical-atlas", original_id, stored, payload),
        )
        report["sources"] = report.get("sources", 0) + 1

    features = 0
    for era in data.get("eras", []):
        era_id = era.get("id", "")
        for order, raw in enumerate(era.get("records", [])):
            payload = dict(raw)
            payload["eraId"] = era_id
            payload["eraName"] = era.get("name", "")
            payload["eraYears"] = era.get("years", "")
            payload["eraSummary"] = era.get("summary", "")
            payload["sortOrder"] = order
            if isinstance(payload.get("sources"), list):
                payload["sources"] = [
                    ids.resolve("historical-atlas", str(item)) for item in payload["sources"]
                ]
            repository.upsert_row(conn, RESOURCES["historical-features"], payload)
            features += 1
        if not era.get("records"):
            # 近现代时期在图层文件里没有要素，仍留一行以便后台看到五个时期
            payload = {
                "id": f"{era_id}-era",
                "eraId": era_id,
                "eraName": era.get("name", ""),
                "eraYears": era.get("years", ""),
                "eraSummary": era.get("summary", ""),
                "kind": "era",
                "name": era.get("name", ""),
                "sortOrder": 0,
            }
            repository.upsert_row(conn, RESOURCES["historical-features"], payload)
            features += 1
    report["historicalFeatures"] = report.get("historicalFeatures", 0) + features


DATA_TABLES = [
    "records",
    "historical_words",
    "historical_features",
    "concepts",
    "places",
    "sources",
]


def reset_data(conn: sqlite3.Connection) -> None:
    conn.execute("PRAGMA defer_foreign_keys = ON")
    for table in DATA_TABLES:
        conn.execute(f'DELETE FROM "{table}"')
    conn.execute("DELETE FROM copy_entries")
    bump_data_version(conn)


def seed_from_repo(
    conn: sqlite3.Connection, *, repo_root: Path | None = None, reset: bool = False
) -> dict[str, Any]:
    settings = get_settings()
    root = Path(repo_root) if repo_root else settings.repo_root
    data_dir = root / "data"
    report: dict[str, Any] = {"repoRoot": str(root), "warnings": [], "files": []}

    if reset:
        reset_data(conn)

    ids = SourceIds(conn)
    survey = data_dir / "survey-supplement.json"
    if survey.exists():
        seed_survey(conn, survey, ids, report)
        report["files"].append(survey.name)
    else:
        report["warnings"].append("缺少 data/survey-supplement.json，近现代语料未导入")

    lexicon = data_dir / "historical-lexicon.json"
    if lexicon.exists():
        seed_historical_lexicon(conn, lexicon, ids, report)
        report["files"].append(lexicon.name)
    else:
        report["warnings"].append("缺少 data/historical-lexicon.json，历史词例未导入")

    atlas = data_dir / "atlas-data.js"
    if atlas.exists():
        seed_atlas(conn, atlas, ids, report)
        report["files"].append(atlas.name)
    else:
        report["warnings"].append("缺少 data/atlas-data.js，历史要素未导入")

    site_copy = data_dir / "site-copy.json"
    if site_copy.exists():
        document = _read_json(site_copy)
        copy_store.replace_document(conn, document, actor="system")
        report["copyEntries"] = len(copy_store.flatten(document))
        report["files"].append(site_copy.name)
    else:
        count = copy_store.seed_defaults(conn)
        report["copyEntries"] = count
        report["warnings"].append("仓库里没有 data/site-copy.json，已写入内置默认文案")

    orphan_places = conn.execute(
        "SELECT COUNT(*) AS n FROM records WHERE place_id IS NULL AND place_ref <> ''"
    ).fetchone()["n"]
    if orphan_places:
        report["warnings"].append(f"{orphan_places} 条词条记录的地点不在调查点表里，已保留原值")

    bump_data_version(conn)
    set_meta(conn, "seeded_at", now_iso())
    return report
