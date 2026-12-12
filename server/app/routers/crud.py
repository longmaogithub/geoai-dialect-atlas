"""各资源共用的增删改查路由。"""

from __future__ import annotations

import sqlite3
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import JSONResponse

from .. import audit, repository
from ..deps import Admin, client_ip, get_conn, require_admin
from ..resources import Resource, get_resource

MAX_LIMIT = 500


def query_filters(resource: Resource, request: Request) -> dict[str, str]:
    filters: dict[str, str] = {}
    for key, value in request.query_params.items():
        if key in repository.RESERVED_QUERY_KEYS:
            continue
        if resource.field(key) is not None and resource.field(key).filterable:  # type: ignore[union-attr]
            filters[key] = value
    return filters


def make_router(resource: Resource) -> APIRouter:
    router = APIRouter()

    @router.get("")
    def list_items(
        request: Request,
        q: str = Query("", max_length=200),
        limit: int = Query(50, ge=1, le=MAX_LIMIT),
        offset: int = Query(0, ge=0),
        sort: str | None = None,
        order: str | None = None,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> dict:
        items, total = repository.list_rows(
            conn,
            resource,
            search=q,
            filters=query_filters(resource, request),
            sort=sort,
            order=order,
            limit=limit,
            offset=offset,
        )
        return {
            "items": items,
            "total": total,
            "limit": limit,
            "offset": offset,
            "resource": resource.name,
        }

    @router.get("/{entity_id}")
    def get_item(
        entity_id: str,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> dict:
        try:
            return repository.get_row(conn, resource, entity_id)
        except repository.NotFound as exc:
            raise HTTPException(status.HTTP_404_NOT_FOUND, str(exc)) from exc

    @router.post("", status_code=status.HTTP_201_CREATED)
    def create_item(
        payload: dict[str, Any],
        request: Request,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> dict:
        try:
            created = repository.insert_row(conn, resource, payload)
        except repository.ValidationError as exc:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, exc.message) from exc
        except repository.Conflict as exc:
            raise HTTPException(status.HTTP_409_CONFLICT, str(exc)) from exc
        audit.record(
            conn,
            actor=admin.actor,
            action="create",
            entity=resource.name,
            entity_id=created.get("id", ""),
            summary=f"新增{resource.label} {created.get('id', '')}",
            changes=audit.diff({}, created),
            ip=client_ip(request),
        )
        return created

    def _update(
        entity_id: str,
        payload: dict[str, Any],
        request: Request,
        conn: sqlite3.Connection,
        admin: Admin,
        *,
        partial: bool,
    ) -> dict:
        try:
            before = repository.get_row(conn, resource, entity_id)
            updated = repository.update_row(conn, resource, entity_id, payload, partial=partial)
        except repository.NotFound as exc:
            raise HTTPException(status.HTTP_404_NOT_FOUND, str(exc)) from exc
        except repository.ValidationError as exc:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, exc.message) from exc
        audit.record(
            conn,
            actor=admin.actor,
            action="update",
            entity=resource.name,
            entity_id=entity_id,
            summary=f"修改{resource.label} {entity_id}",
            changes=audit.diff(before, updated),
            ip=client_ip(request),
        )
        return updated

    @router.put("/{entity_id}")
    def replace_item(
        entity_id: str,
        payload: dict[str, Any],
        request: Request,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> dict:
        return _update(entity_id, payload, request, conn, admin, partial=False)

    @router.patch("/{entity_id}")
    def patch_item(
        entity_id: str,
        payload: dict[str, Any],
        request: Request,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> dict:
        return _update(entity_id, payload, request, conn, admin, partial=True)

    @router.delete("/{entity_id}")
    def delete_item(
        entity_id: str,
        request: Request,
        conn: sqlite3.Connection = Depends(get_conn),
        admin: Admin = Depends(require_admin),
    ) -> JSONResponse:
        try:
            before = repository.get_row(conn, resource, entity_id)
            repository.delete_row(conn, resource, entity_id)
        except repository.NotFound as exc:
            raise HTTPException(status.HTTP_404_NOT_FOUND, str(exc)) from exc
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status.HTTP_409_CONFLICT,
                f"仍有数据引用 {entity_id}，请先处理关联记录（{exc}）",
            ) from exc
        audit.record(
            conn,
            actor=admin.actor,
            action="delete",
            entity=resource.name,
            entity_id=entity_id,
            summary=f"删除{resource.label} {entity_id}",
            changes=audit.diff(before, {}),
            ip=client_ip(request),
        )
        return JSONResponse({"ok": True, "id": entity_id})

    return router


def build_routers() -> list[tuple[str, APIRouter]]:
    from ..resources import RESOURCES

    return [(name, make_router(resource)) for name, resource in RESOURCES.items()]


def resource_or_404(name: str) -> Resource:
    resource = get_resource(name)
    if resource is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"未知资源 {name}")
    return resource
