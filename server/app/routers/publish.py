"""发布：把当前数据导出成仓库形态的 JSON，可选通过 GitHub API 提交。

默认写到 server/var/publish/data，不会碰仓库里的现有文件；
已存在的文件只有显式传 overwrite 才会被改写。
"""

from __future__ import annotations

import sqlite3
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, status
from pydantic import BaseModel, Field

from .. import audit, github_publish
from ..config import get_settings
from ..deps import Admin, client_ip, get_conn, require_admin
from ..exporter import PUBLISH_TARGETS, build_publish_targets

router = APIRouter()

ALL_TARGETS = list(PUBLISH_TARGETS)


class GitHubOptions(BaseModel):
    commit: bool = False
    message: str = ""
    dryRun: bool = True


class PublishRequest(BaseModel):
    targets: list[str] = Field(default_factory=lambda: list(ALL_TARGETS))
    outputDir: str | None = None
    overwrite: bool = False
    dryRun: bool = False
    github: GitHubOptions = Field(default_factory=GitHubOptions)


def _resolve_output_dir(raw: str | None) -> Path:
    settings = get_settings()
    if not raw:
        return settings.publish_dir
    path = Path(raw)
    return path if path.is_absolute() else (Path.cwd() / path).resolve()


def _repo_text(name: str) -> str | None:
    path = get_settings().data_dir / name
    if not path.exists():
        return None
    try:
        return path.read_text(encoding="utf-8")
    except OSError:  # pragma: no cover - 读不到就当作没有
        return None


@router.get("/status")
def publish_status(admin: Admin = Depends(require_admin)) -> dict:
    settings = get_settings()
    return {
        "targets": ALL_TARGETS,
        "targetInfo": [
            {"target": target, "file": filename, "label": label, "protected": protected}
            for target, (filename, label, protected) in PUBLISH_TARGETS.items()
        ],
        "outputDir": str(settings.publish_dir),
        "repoRoot": str(settings.repo_root),
        "dataDir": str(settings.data_dir),
        "publicBaseUrl": settings.public_base_url,
        "github": {
            "configured": github_publish.is_configured(settings),
            "repo": settings.github_repo,
            "branch": settings.github_branch,
        },
        "note": "已存在的文件默认不改写；需要覆盖时显式传 overwrite。",
    }


@router.post("/preview")
def publish_preview(
    payload: PublishRequest,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    unknown = [t for t in payload.targets if t not in ALL_TARGETS]
    if unknown:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"未知发布目标：{', '.join(unknown)}")
    built = build_publish_targets(conn, payload.targets)
    output_dir = _resolve_output_dir(payload.outputDir)
    return {
        "outputDir": str(output_dir),
        "files": [
            {
                "name": name,
                "target": item["target"],
                "label": item.get("label", ""),
                "protected": item["protected"],
                "bytes": len(item["content"].encode("utf-8")),
                "exists": (output_dir / name).exists(),
                # 发布前的自检：导出结果与仓库里的现有文件是否完全一致
                "sameAsRepo": _repo_text(name) == item["content"],
                "preview": item["content"][:4000],
            }
            for name, item in built.items()
        ],
    }


@router.post("")
def publish(
    payload: PublishRequest,
    request: Request,
    conn: sqlite3.Connection = Depends(get_conn),
    admin: Admin = Depends(require_admin),
) -> dict:
    unknown = [t for t in payload.targets if t not in ALL_TARGETS]
    if unknown:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, f"未知发布目标：{', '.join(unknown)}")
    if not payload.targets:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "没有选择发布目标")

    built = build_publish_targets(conn, payload.targets)
    output_dir = _resolve_output_dir(payload.outputDir)
    results: list[dict[str, Any]] = []
    written: dict[str, str] = {}

    if not payload.dryRun:
        output_dir.mkdir(parents=True, exist_ok=True)

    for name, item in built.items():
        path = output_dir / name
        entry: dict[str, Any] = {
            "name": name,
            "target": item["target"],
            "path": str(path),
            "bytes": len(item["content"].encode("utf-8")),
        }
        if path.exists() and not payload.overwrite:
            entry["action"] = "skipped"
            entry["reason"] = "文件已存在，未传 overwrite，不改写"
            results.append(entry)
            continue
        if payload.dryRun:
            entry["action"] = "dry-run"
            results.append(entry)
            continue
        try:
            path.write_text(item["content"], encoding="utf-8")
            entry["action"] = "written"
            written[f"data/{name}"] = item["content"]
        except OSError as exc:
            entry["action"] = "failed"
            entry["reason"] = str(exc)
        results.append(entry)

    github_result: dict[str, Any] | None = None
    if payload.github.commit:
        if not written:
            github_result = {"committed": False, "reason": "没有可提交的新文件", "files": []}
        else:
            github_result = github_publish.commit_files(
                written,
                message=payload.github.message,
                dry_run=payload.github.dryRun,
            )

    summary = {
        "outputDir": str(output_dir),
        "dryRun": payload.dryRun,
        "overwrite": payload.overwrite,
        "files": results,
        "github": github_result,
    }
    if not payload.dryRun:
        audit.record(
            conn,
            actor=admin.actor,
            action="publish",
            entity="publish",
            summary="发布数据文件："
            + "、".join(f"{r['name']}({r['action']})" for r in results),
            changes={r["name"]: r["action"] for r in results},
            ip=client_ip(request),
        )
    return summary
