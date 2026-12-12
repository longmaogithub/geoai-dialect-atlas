#!/usr/bin/env python
"""发布前自检：把库里的数据导出成文件，和仓库里的现有文件比较。

用法（在仓库根目录）：

    python server/scripts/diff_export.py                 # 全部目标
    python server/scripts/diff_export.py --target atlas-data --verbose
    python server/scripts/diff_export.py --json          # 只输出 JSON

「一致」表示导出的文件可以直接覆盖仓库文件；「不同」时会列出是哪个集合、
哪些条目不一样，方便确认只有自己改过的那几条有差别。脚本只读，不写任何文件。
退出码 0 表示全部一致。

比较的是行尾归一化之后的文本：仓库里的数据文件是 CRLF，导出的文本统一用 \\n，
由发布接口写文件时按平台换行，所以这里不做原始字节比较。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

SERVER_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SERVER_DIR))

from app.config import reload_settings  # noqa: E402
from app.db import session  # noqa: E402
from app.exporter import PUBLISH_TARGETS, build_publish_targets, dataset_meta  # noqa: E402


def _entries(value: Any) -> list[tuple[str, Any]]:
    """把集合统一成 [(条目编号, 条目内容)]，字典按文件里的顺序。"""
    if isinstance(value, list):
        result = []
        for index, item in enumerate(value):
            key = item.get("id") if isinstance(item, dict) else None
            result.append((str(key) if key else f"[{index}]", item))
        return result
    if isinstance(value, dict):
        return [(str(key), item) for key, item in value.items()]
    return []


def _parse(text: str, target: str, conn: Any) -> Any:
    if target == "site-config":
        return None
    if target == "site-copy":
        return json.loads(text)
    meta = dataset_meta(conn, target)
    header = meta.get("header", "")
    suffix = meta.get("suffix", "")
    body = text
    if header and body.startswith(header):
        body = body[len(header):]
    if suffix and body.endswith(suffix):
        body = body[: -len(suffix)]
    return json.loads(body)


def _diff_documents(before: Any, after: Any) -> dict[str, Any]:
    report: dict[str, Any] = {"keys": [], "collections": {}}
    if not isinstance(before, dict) or not isinstance(after, dict):
        report["scalar"] = before != after
        return report
    if list(before.keys()) != list(after.keys()):
        report["keys"] = {"before": list(before.keys()), "after": list(after.keys())}
    for key in after:
        if key not in before:
            report["collections"][key] = {"added": "整个集合是新增的"}
            continue
        left = _entries(before[key])
        right = _entries(after[key])
        if not left and not right:
            if before[key] != after[key]:
                report["collections"][key] = {"changed": 1}
            continue
        changed: list[str] = []
        removed = [item[0] for item in left if item[0] not in {i[0] for i in right}]
        added = [item[0] for item in right if item[0] not in {i[0] for i in left}]
        left_map = dict(left)
        for name, item in right:
            if name in left_map and left_map[name] != item:
                changed.append(name)
        if changed or removed or added or len(left) != len(right):
            report["collections"][key] = {
                "changed": changed,
                "added": added,
                "removed": removed,
            }
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="导出结果与仓库文件比对")
    parser.add_argument("--target", action="append", default=[], help="只看指定的发布目标，可重复")
    parser.add_argument("--repo-root", default="", help="仓库根目录，默认取配置里的 ATLAS_REPO_ROOT")
    parser.add_argument("--json", action="store_true", help="只输出 JSON")
    parser.add_argument("--verbose", action="store_true", help="列出每一条有差异的条目编号")
    args = parser.parse_args()

    if args.repo_root:
        import os

        os.environ["ATLAS_REPO_ROOT"] = str(Path(args.repo_root).resolve())
    settings = reload_settings()

    targets = args.target or list(PUBLISH_TARGETS)
    unknown = [target for target in targets if target not in PUBLISH_TARGETS]
    if unknown:
        print("未知的发布目标：" + "、".join(unknown), file=sys.stderr)
        return 2

    result: dict[str, Any] = {"repoRoot": str(settings.repo_root), "files": {}}
    ok = True
    with session() as conn:
        built = build_publish_targets(conn, targets)
        for target in targets:
            filename = PUBLISH_TARGETS[target][0]
            content = built[filename]["content"]
            path = settings.data_dir / filename
            entry: dict[str, Any] = {
                "target": target,
                "path": str(path),
                "bytes": len(content.encode("utf-8")),
            }
            if not path.exists():
                entry["sameAsRepo"] = False
                entry["note"] = "仓库里没有这个文件"
                ok = False
                result["files"][filename] = entry
                continue
            repo_text = path.read_text(encoding="utf-8")
            entry["sameAsRepo"] = repo_text == content
            if not entry["sameAsRepo"]:
                ok = False
                try:
                    before = _parse(repo_text, target, conn)
                    after = _parse(content, target, conn)
                    entry["diff"] = _diff_documents(before, after)
                except (ValueError, LookupError) as exc:
                    entry["diff"] = {"error": str(exc)}
            result["files"][filename] = entry

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        for filename, entry in result["files"].items():
            if entry.get("sameAsRepo"):
                print(f"[一致] {filename}（{entry['bytes']} 字节）")
                continue
            print(f"[不同] {filename}")
            diff = entry.get("diff")
            if not diff:
                print("  " + str(entry.get("note", "内容不同")))
                continue
            if diff.get("keys"):
                print("  顶层键不同：" + json.dumps(diff["keys"], ensure_ascii=False))
            for key, detail in diff.get("collections", {}).items():
                if not detail:
                    continue
                if args.verbose:
                    print(f"  {key}: " + json.dumps(detail, ensure_ascii=False))
                else:
                    changed = detail.get("changed") or []
                    added = detail.get("added") or []
                    removed = detail.get("removed") or []
                    print(
                        f"  {key}: 修改 {len(changed)}，新增 {len(added)}，删除 {len(removed)}"
                    )
        print()
        print("全部一致" if ok else "存在差异，发布前请确认只改了自己动过的条目")
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
