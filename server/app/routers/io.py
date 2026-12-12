"""批量导入导出：JSON 与 CSV。"""

from __future__ import annotations

import sqlite3
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status

from .. import audit, repository, serialization
from ..deps import Admin, client_ip, get_conn, require_admin
from ..exporter import build_bundle
from ..repository import ValidationError
from ..resources import RESOURCES
from .crud import query_filters, resource_or_404

router = APIRouter()


def _attachment(text: str, filename: str, media_type: str) -> Response:
    return Response(
        content=text,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/export/bundle")
def export_bundle(
    conn: sqlite3.Connection = Depends(get_conn), admin: Admin = Depends(require_admin)
) -> Response:
    text = serialization.to_json(build_bundle(conn))
    return _attachment(text, "atlas-bundle.json", "application/json; charset=utf-8")


@router.get("/export/{resource}")
def export_resource(
    resource: str,
    request: Request,
    format: str = Query("json", pattern="^(json|csv)$"),
    q: str = Query(""),
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> Response:
    spec = resource_or_404(resource)
    items, _ = repository.list_rows(
        conn,
        spec,
        search=q,
        filters=query_filters(spec, request),
        limit=200000,
        offset=0,
    )
    if format == "csv":
        text = "\ufeff" + serialization.to_csv(spec, items)
        return _attachment(text, f"{spec.name}.csv", "text/csv; charset=utf-8")
    return _attachment(
        serialization.to_json(items), f"{spec.name}.json", "application/json; charset=utf-8"
    )


async def _read_payload(request: Request) -> str:
    content_type = request.headers.get("content-type", "")
    if content_type.startswith("multipart/form-data"):
        form = await request.form()
        upload = form.get("file")
        if upload is None or not hasattr(upload, "read"):
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "表单里缺少 file 字段")
        raw = await upload.read()  # type: ignore[union-attr]
        return raw.decode("utf-8-sig")
    raw = await request.body()
    if not raw:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "请求体为空")
    return raw.decode("utf-8-sig")


def _apply(
    conn: sqlite3.Connection,
    spec: Any,
    rows: list[dict[str, Any]],
    *,
    mode: str,
    dry_run: bool,
) -> dict[str, Any]:
    created = updated = skipped = 0
    errors: list[dict[str, Any]] = []

    if mode == "replace" and not dry_run:
        repository.replace_all(conn, spec, rows)
        return {"created": len(rows), "updated": 0, "skipped": 0, "errors": [], "replaced": True}

    for index, row in enumerate(rows):
        entity_id = row.get("id")
        try:
            if not entity_id:
                raise ValidationError("缺少编号 id")
            if dry_run:
                repository.normalize_payload(spec, row, partial=False)
                exists = conn.execute(
                    f"SELECT 1 FROM {repository.q(spec.table)} WHERE id = ?", (str(entity_id),)
                ).fetchone()
                if exists is None:
                    created += 1
                else:
                    updated += 1
                continue
            action = repository.upsert_row(conn, spec, row)
            if action == "created":
                created += 1
            else:
                updated += 1
        except (ValidationError, repository.Conflict) as exc:
            skipped += 1
            if len(errors) < 50:
                errors.append({"index": index, "id": str(entity_id or ""), "error": str(exc)})
    return {"created": created, "updated": updated, "skipped": skipped, "errors": errors}


@router.post("/import/bundle")
async def import_bundle(
    request: Request,
    mode: str = Query("upsert", pattern="^(upsert|replace)$"),
    dry_run: bool = Query(False),
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    text = await _read_payload(request)
    try:
        bundle = serialization.json.loads(text)
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"JSON 解析失败：{exc}") from exc
    if not isinstance(bundle, dict):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "整包导入需要是 JSON 对象")

    from .. import copy_store

    report: dict[str, Any] = {}
    for name in RESOURCES:
        rows = bundle.get(name)
        if not isinstance(rows, list):
            continue
        report[name] = _apply(conn, RESOURCES[name], rows, mode=mode, dry_run=dry_run)
    if isinstance(bundle.get("copy"), dict):
        if dry_run:
            report["copy"] = {"entries": len(copy_store.flatten(bundle["copy"])), "dryRun": True}
        elif mode == "replace":
            report["copy"] = {"entries": copy_store.replace_document(conn, bundle["copy"], actor=admin.actor)}
        else:
            report["copy"] = {"entries": copy_store.merge_document(conn, bundle["copy"], actor=admin.actor)}

    if not dry_run:
        audit.record(
            conn,
            actor=admin.actor,
            action=f"import.bundle.{mode}",
            entity="bundle",
            summary=f"整包导入（{mode}）",
            changes=report,
            ip=client_ip(request),
        )
    return {"ok": True, "dryRun": dry_run, "mode": mode, "report": report}


@router.post("/import/{resource}")
async def import_resource(
    resource: str,
    request: Request,
    format: str = Query("json", pattern="^(json|csv)$"),
    mode: str = Query("upsert", pattern="^(upsert|replace)$"),
    dry_run: bool = Query(False),
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    spec = resource_or_404(resource)
    text = await _read_payload(request)
    try:
        if format == "csv":
            rows = serialization.from_csv(spec, text)
        else:
            rows = serialization.parse_json_payload(text)
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"解析失败：{exc}") from exc

    result = _apply(conn, spec, rows, mode=mode, dry_run=dry_run)
    result.update({"ok": True, "resource": spec.name, "mode": mode, "dryRun": dry_run, "rows": len(rows)})
    if not dry_run:
        audit.record(
            conn,
            actor=admin.actor,
            action=f"import.{mode}",
            entity=spec.name,
            summary=f"导入{spec.label} {len(rows)} 行（新增 {result['created']}，更新 {result['updated']}）",
            changes={k: result[k] for k in ("created", "updated", "skipped", "rows", "mode")},
            ip=client_ip(request),
        )
    return result
