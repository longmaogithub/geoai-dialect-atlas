"""公开只读接口：供静态站运行时优先请求，失败时站点回退到仓库内 JSON。

返回的字段名与仓库里的数据文件一致，站点可以直接当作 JSON 加载。
"""

from __future__ import annotations

import sqlite3
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status

from .. import copy_store, repository
from ..datasets import DATASETS, SURVEY_SUPPLEMENT
from ..db import get_data_version
from ..deps import get_conn
from ..exporter import (
    _place_repo as place_repo,
    _record_repo as record_repo,
    _source_repo as source_repo,
    build_corpus,
    build_historical_atlas,
    build_historical_lexicon,
)
from ..resources import RESOURCES

router = APIRouter()


def _cache_headers(conn: sqlite3.Connection, request: Request, response: Response) -> None:
    version = get_data_version(conn)
    etag = f'W/"atlas-{version}"'
    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "public, max-age=60"
    if request.headers.get("if-none-match") == etag:
        response.status_code = 304


@router.get("/health")
def health(request: Request, response: Response, conn: sqlite3.Connection = Depends(get_conn)) -> dict:
    _cache_headers(conn, request, response)
    counts = {
        name: repository.count_rows(conn, RESOURCES[name].table) for name in RESOURCES
    }
    counts["copy"] = repository.count_rows(conn, "copy_entries")
    return {"status": "ok", "dataVersion": get_data_version(conn), "counts": counts}


@router.get("/copy")
def copy(request: Request, response: Response, conn: sqlite3.Connection = Depends(get_conn)) -> dict:
    _cache_headers(conn, request, response)
    return copy_store.get_document(conn)


@router.get("/corpus")
def corpus(
    request: Request,
    response: Response,
    include: str = Query("sources,places,concepts,records"),
    dataset: str = Query(SURVEY_SUPPLEMENT),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    _cache_headers(conn, request, response)
    if dataset not in DATASETS:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"未知数据集 {dataset}")
    wanted = {part.strip() for part in include.split(",") if part.strip()}
    payload = build_corpus(conn, dataset)
    return {key: value for key, value in payload.items() if key == "meta" or key in wanted}


@router.get("/historical")
def historical(
    request: Request, response: Response, conn: sqlite3.Connection = Depends(get_conn)
) -> dict:
    _cache_headers(conn, request, response)
    atlas = build_historical_atlas(conn)
    lexicon = build_historical_lexicon(conn)
    return {
        "crs": atlas.get("crs", {}),
        "sources": atlas.get("sources", {}),
        "eras": atlas.get("eras", []),
        "surveyChecks": atlas.get("surveyChecks", []),
        "lexicon": {
            "sources": lexicon.get("sources", {}),
            "places": lexicon.get("places", {}),
            "passages": lexicon.get("passages", []),
        },
    }


@router.get("/sources")
def sources(
    request: Request,
    response: Response,
    scope: str = Query("modern"),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    _cache_headers(conn, request, response)
    items, _ = repository.list_rows(
        conn, RESOURCES["sources"], filters={"scope": scope}, limit=10000, offset=0
    )
    return {item.get("originalId") or item["id"]: source_repo(item) for item in items}


@router.get("/places")
def places(
    request: Request,
    response: Response,
    kind: str = Query("survey"),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    _cache_headers(conn, request, response)
    items, _ = repository.list_rows(
        conn, RESOURCES["places"], filters={"kind": kind}, limit=100000, offset=0
    )
    return {"items": [place_repo(item) for item in items], "total": len(items)}


@router.get("/records")
def records(
    request: Request,
    response: Response,
    q: str = Query(""),
    placeId: str = Query(""),
    concept: str = Query(""),
    sourceId: str = Query(""),
    limit: int = Query(200, ge=1, le=2000),
    offset: int = Query(0, ge=0),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    _cache_headers(conn, request, response)
    filters = {k: v for k, v in {"placeId": placeId, "concept": concept, "sourceId": sourceId}.items() if v}
    items, total = repository.list_rows(
        conn, RESOURCES["records"], search=q, filters=filters, limit=limit, offset=offset
    )
    return {"items": [record_repo(item) for item in items], "total": total, "limit": limit, "offset": offset}


@router.get("/historical/features")
def historical_features(
    request: Request,
    response: Response,
    eraId: str = Query(""),
    conn: sqlite3.Connection = Depends(get_conn),
) -> dict:
    _cache_headers(conn, request, response)
    atlas = build_historical_atlas(conn)
    eras: list[dict[str, Any]] = atlas.get("eras", [])
    if eraId:
        eras = [era for era in eras if era.get("id") == eraId]
    return {"eras": eras, "sources": atlas.get("sources", {})}


@router.get("/historical/lexicon")
def historical_lexicon(
    request: Request, response: Response, conn: sqlite3.Connection = Depends(get_conn)
) -> dict:
    _cache_headers(conn, request, response)
    return build_historical_lexicon(conn)
