"""可选的 GitHub 提交：用 Contents API 把发布结果写进仓库分支。

令牌只从环境变量读取，不写进代码、日志或返回体。没有令牌时只做演练（dryRun）。
"""

from __future__ import annotations

import base64
import json
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

from .config import Settings, get_settings

USER_AGENT = "geoai-dialect-atlas-admin"


class GitHubError(Exception):
    def __init__(self, message: str, status: int = 0) -> None:
        super().__init__(message)
        self.message = message
        self.status = status


def is_configured(settings: Settings | None = None) -> bool:
    settings = settings or get_settings()
    return bool(settings.github_token and settings.github_repo)


def _request(
    settings: Settings, method: str, url: str, payload: dict[str, Any] | None = None
) -> tuple[int, Any]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    request = urllib.request.Request(url, data=data, method=method)
    request.add_header("Authorization", f"Bearer {settings.github_token}")
    request.add_header("Accept", "application/vnd.github+json")
    request.add_header("X-GitHub-Api-Version", "2022-11-28")
    request.add_header("User-Agent", USER_AGENT)
    if data is not None:
        request.add_header("Content-Type", "application/json; charset=utf-8")
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            body = response.read().decode("utf-8") or "{}"
            return response.status, json.loads(body)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")
        try:
            message = json.loads(detail).get("message", detail)
        except ValueError:
            message = detail
        raise GitHubError(f"GitHub API {exc.code}: {message}", exc.code) from exc
    except urllib.error.URLError as exc:
        raise GitHubError(f"无法连接 GitHub API：{exc.reason}") from exc


def _contents_url(settings: Settings, path: str) -> str:
    quoted = urllib.parse.quote(path.strip("/"))
    return f"{settings.github_api}/repos/{settings.github_repo}/contents/{quoted}"


def get_sha(settings: Settings, path: str) -> str | None:
    url = f"{_contents_url(settings, path)}?ref={urllib.parse.quote(settings.github_branch)}"
    try:
        _, body = _request(settings, "GET", url)
    except GitHubError as exc:
        if exc.status == 404:
            return None
        raise
    return body.get("sha") if isinstance(body, dict) else None


def commit_files(
    files: dict[str, str],
    *,
    message: str = "",
    settings: Settings | None = None,
    dry_run: bool = False,
) -> dict[str, Any]:
    """files: {仓库内路径: 文本内容}。返回每个文件的处理结果。"""
    settings = settings or get_settings()
    if not is_configured(settings):
        return {"committed": False, "reason": "未配置 ATLAS_GITHUB_TOKEN 或 ATLAS_GITHUB_REPO", "files": []}

    results: list[dict[str, Any]] = []
    for path, content in files.items():
        entry: dict[str, Any] = {"path": path, "action": "update"}
        try:
            sha = get_sha(settings, path)
            entry["action"] = "update" if sha else "create"
            if dry_run:
                entry["dryRun"] = True
                results.append(entry)
                continue
            payload: dict[str, Any] = {
                "message": message or f"{settings.github_commit_prefix}：{path}",
                "content": base64.b64encode(content.encode("utf-8")).decode("ascii"),
                "branch": settings.github_branch,
            }
            if sha:
                payload["sha"] = sha
            status, body = _request(settings, "PUT", _contents_url(settings, path), payload)
            entry["status"] = status
            entry["commit"] = (body or {}).get("commit", {}).get("sha", "")
        except GitHubError as exc:
            entry["error"] = exc.message
        results.append(entry)

    committed = any("error" not in item and not item.get("dryRun") for item in results)
    return {
        "committed": committed,
        "dryRun": dry_run,
        "repo": settings.github_repo,
        "branch": settings.github_branch,
        "files": results,
    }
