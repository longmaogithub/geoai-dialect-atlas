#!/usr/bin/env python
"""端到端验证：对运行中的服务跑一遍登录、增删改查、导入导出、发布与越权访问。

用法：

    python server/scripts/verify_api.py --base-url http://127.0.0.1:8000 \
        --username admin --password "$ATLAS_ADMIN_PASSWORD"

脚本只读环境变量里的口令，不写死任何凭据。退出码 0 表示全部通过。
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

import httpx

PASSED: list[str] = []
FAILED: list[str] = []


def check(name: str, condition: bool, detail: str = "") -> None:
    if condition:
        PASSED.append(name)
        print(f"[通过] {name}" + (f"（{detail}）" if detail else ""))
    else:
        FAILED.append(name)
        print(f"[失败] {name}" + (f"（{detail}）" if detail else ""))


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base-url", default=os.environ.get("ATLAS_BASE_URL", "http://127.0.0.1:8000"))
    parser.add_argument("--username", default=os.environ.get("ATLAS_ADMIN_USERNAME", "admin"))
    parser.add_argument("--password", default=os.environ.get("ATLAS_ADMIN_PASSWORD", ""))
    parser.add_argument("--skip-rate-limit", action="store_true")
    parser.add_argument(
        "--trust-env",
        action="store_true",
        help="读取 HTTP_PROXY 等环境变量（本机验证默认关闭，直连服务）",
    )
    args = parser.parse_args()

    if not args.password:
        print("需要通过 --password 或环境变量 ATLAS_ADMIN_PASSWORD 提供口令")
        return 2

    base = args.base_url.rstrip("/")
    client = httpx.Client(base_url=base, timeout=60.0, trust_env=args.trust_env)
    auth: dict[str, str] = {}

    # 1. 未授权访问
    r = client.get("/api/records")
    check("未登录读取词条被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.post("/api/records", json={"id": "x", "concept": "测试", "word": "测试"})
    check("未登录新增词条被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.get("/api/audit")
    check("未登录读取变更记录被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.get("/api/public/health")
    check("公开接口无需登录", r.status_code == 200, f"HTTP {r.status_code}")

    # 2. 登录
    r = client.post("/api/auth/login", json={"username": args.username, "password": args.password})
    check("管理员登录", r.status_code == 200, f"HTTP {r.status_code}")
    if r.status_code != 200:
        print(r.text)
        return 1
    token = r.json()["token"]
    auth = {"Authorization": f"Bearer {token}"}

    r = client.post("/api/auth/login", json={"username": args.username, "password": "wrong-password"})
    check("错误口令被拒绝", r.status_code == 401, f"HTTP {r.status_code}")

    r = client.get("/api/auth/me", headers=auth)
    check("读取当前身份", r.status_code == 200 and r.json()["username"] == args.username)

    # 3. 来源：增删改查
    source_id = "verify-src-001"
    r = client.post(
        "/api/sources",
        headers=auth,
        json={
            "id": source_id,
            "scope": "modern",
            "name": "验证用来源",
            "authors": "验证脚本",
            "year": 2026,
            "kind": "调查字表",
            "locator": "p.1",
            "url": "https://example.org/verify",
        },
    )
    check("新增来源", r.status_code == 201, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.post("/api/sources", headers=auth, json={"id": source_id, "name": "重复"})
    check("重复编号被拒绝", r.status_code == 409, f"HTTP {r.status_code}")
    r = client.patch(f"/api/sources/{source_id}", headers=auth, json={"notes": "已核对"})
    check("修改来源", r.status_code == 200 and r.json()["notes"] == "已核对")
    r = client.get(f"/api/sources/{source_id}", headers=auth)
    check("读取来源", r.status_code == 200 and r.json()["name"] == "验证用来源")
    r = client.get("/api/sources", headers=auth, params={"q": "验证用来源"})
    check("按关键词搜索来源", r.status_code == 200 and r.json()["total"] >= 1, f"共 {r.json().get('total')} 条")

    # 4. 调查点
    place_id = "verify-place-001"
    r = client.post(
        "/api/places",
        headers=auth,
        json={
            "id": place_id,
            "name": "验证镇",
            "kind": "survey",
            "province": "江苏省",
            "city": "苏州市",
            "county": "张家港市",
            "town": "验证镇",
            "latitude": 31.92,
            "longitude": 120.78,
            "precision": "乡镇",
            "group": "吴语",
            "region": "太湖片",
            "sourceIds": [source_id],
        },
    )
    check("新增调查点", r.status_code == 201, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.get("/api/places", headers=auth, params={"group": "吴语", "precision": "乡镇"})
    check("按方言大区与精度筛选调查点", r.status_code == 200 and r.json()["total"] >= 1)

    # 5. 词条记录
    record_id = "verify-rec-001"
    r = client.post(
        "/api/records",
        headers=auth,
        json={
            "id": record_id,
            "placeId": place_id,
            "concept": "茄子",
            "word": "落苏",
            "phonetic": "loʔ səu",
            "sourceId": source_id,
            "locator": "p.123",
            "confidence": "高",
        },
    )
    check("新增词条记录", r.status_code == 201, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.post(
        "/api/records",
        headers=auth,
        json={"id": "verify-rec-002", "placeId": "no-such-place", "concept": "茄子", "word": "茄"},
    )
    check("引用不存在的地点被拒绝", r.status_code == 400, f"HTTP {r.status_code}")
    r = client.get("/api/records", headers=auth, params={"q": "落苏"})
    check("搜索词条", r.status_code == 200 and r.json()["total"] >= 1)
    r = client.patch(f"/api/records/{record_id}", headers=auth, json={"confidence": "中"})
    check("修改词条", r.status_code == 200 and r.json()["confidence"] == "中")

    # 6. 历史要素与历史词例
    r = client.get("/api/sources", headers=auth, params={"scope": "historical-atlas", "limit": 1})
    atlas_source = r.json()["items"][0]["id"] if r.status_code == 200 and r.json()["items"] else ""
    r = client.get("/api/sources", headers=auth, params={"scope": "historical-lexicon", "limit": 1})
    lexicon_source = r.json()["items"][0]["id"] if r.status_code == 200 and r.json()["items"] else ""

    feature_id = "verify-feat-001"
    r = client.post(
        "/api/historical-features",
        headers=auth,
        json={
            "id": feature_id,
            "eraId": "song",
            "eraName": "宋代",
            "kind": "site",
            "name": "验证城址",
            "date": "南宋",
            "precision": "城址级示意",
            "basis": "验证用条目",
            "coordinates": [30.25, 120.16],
            "sources": [atlas_source] if atlas_source else [],
        },
    )
    check("新增历史要素", r.status_code == 201, f"HTTP {r.status_code} {r.text[:160]}")
    word_id = "verify-word-001"
    r = client.post(
        "/api/historical-words",
        headers=auth,
        json={
            "id": word_id,
            "sourceId": lexicon_source,
            "era": "宋代",
            "concept": "茄子",
            "form": "落苏",
            "historyId": feature_id,
            "quote": "今吳人正謂之落蘇",
            "passageIndex": 99,
        },
    )
    check("新增历史词例", r.status_code == 201, f"HTTP {r.status_code} {r.text[:160]}")
    r = client.get("/api/historical-features", headers=auth, params={"eraId": "song"})
    check("按时期筛选历史要素", r.status_code == 200 and r.json()["total"] >= 1)

    # 7. 网站文案
    r = client.get("/api/copy", headers=auth)
    check("读取文案条目", r.status_code == 200 and r.json()["total"] > 0, f"共 {r.json().get('total')} 条")
    r = client.post(
        "/api/copy/entries",
        headers=auth,
        json={"key": "verify.note", "value": "验证文案", "description": "验证脚本写入"},
    )
    check("新增文案", r.status_code == 201 and r.json()["key"] == "verify.note")
    r = client.put("/api/copy/entries/verify.note", headers=auth, json={"value": "验证文案（已改）"})
    check("修改文案", r.status_code == 200 and r.json()["value"] == "验证文案（已改）")
    r = client.get("/api/copy/document", headers=auth)
    check("文案整份结构", r.status_code == 200 and "site" in r.json())
    r = client.delete("/api/copy/entries/verify.note", headers=auth)
    check("删除文案", r.status_code == 200)

    # 8. 导出 JSON 与 CSV，再导入
    r = client.get("/api/export/places", headers=auth, params={"format": "json", "q": "验证镇"})
    check("导出调查点 JSON", r.status_code == 200 and r.json()[0]["id"] == place_id)
    exported = r.json()
    r = client.get("/api/export/records", headers=auth, params={"format": "csv", "q": "落苏"})
    csv_text = r.text
    check("导出词条 CSV", r.status_code == 200 and "落苏" in csv_text and "concept" in csv_text)

    with tempfile.TemporaryDirectory() as tmp:
        csv_path = Path(tmp) / "records.csv"
        csv_path.write_text(csv_text, encoding="utf-8-sig")
        with csv_path.open("rb") as handle:
            r = client.post(
                "/api/import/records",
                headers=auth,
                params={"format": "csv", "mode": "upsert", "dry_run": "true"},
                files={"file": ("records.csv", handle, "text/csv")},
            )
        check("CSV 导入演练", r.status_code == 200 and r.json()["dryRun"] is True, r.text[:120])

        new_record = dict(exported[0])
        new_record.pop("id", None)
        json_path = Path(tmp) / "places.json"
        json_path.write_text(
            json.dumps([{"id": "verify-place-002", "name": "验证村", "kind": "survey", "precision": "村"}]),
            encoding="utf-8",
        )
        with json_path.open("rb") as handle:
            r = client.post(
                "/api/import/places",
                headers=auth,
                params={"format": "json", "mode": "upsert"},
                files={"file": ("places.json", handle, "application/json")},
            )
        check("JSON 导入新增", r.status_code == 200 and r.json()["created"] == 1, r.text[:160])
        r = client.get("/api/places/verify-place-002", headers=auth)
        check("导入后可读取", r.status_code == 200 and r.json()["name"] == "验证村")

        r = client.get("/api/export/bundle", headers=auth)
        check("导出整包 JSON", r.status_code == 200 and "records" in r.json() and "copy" in r.json())
        bundle_bytes = r.content

        r = client.post(
            "/api/import/bundle",
            headers=auth,
            params={"mode": "upsert", "dry_run": "true"},
            content=bundle_bytes,
        )
        check("整包导入演练", r.status_code == 200 and r.json()["dryRun"] is True, r.text[:160])

        # 9. 发布（演练 + 写入临时目录）
        out_dir = Path(tmp) / "publish"
        r = client.post("/api/publish/preview", headers=auth, json={"targets": ["survey-corpus", "site-copy"]})
        check("发布预览", r.status_code == 200 and len(r.json()["files"]) == 2)
        r = client.post(
            "/api/publish",
            headers=auth,
            json={
                "targets": ["survey-corpus", "site-config"],
                "outputDir": str(out_dir),
                "overwrite": False,
                "dryRun": False,
                "github": {"commit": False},
            },
        )
        body = r.json()
        written = [f["name"] for f in body["files"] if f.get("action") == "written"]
        check("发布写出文件", r.status_code == 200 and len(written) == 2, "、".join(written))
        corpus = json.loads((out_dir / "survey-corpus.json").read_text(encoding="utf-8"))
        check("发布内容包含语料", "records" in corpus and "places" in corpus and "sources" in corpus)
        r = client.post(
            "/api/publish",
            headers=auth,
            json={
                "targets": ["survey-corpus"],
                "outputDir": str(out_dir),
                "overwrite": False,
                "dryRun": False,
            },
        )
        check("默认不覆盖已有文件", r.json()["files"][0]["action"] == "skipped")
        r = client.post(
            "/api/publish",
            headers=auth,
            json={"targets": ["survey-corpus"], "outputDir": str(out_dir), "overwrite": True},
        )
        check("显式允许时覆盖", r.json()["files"][0]["action"] == "written")

    # 10. 变更记录
    r = client.get("/api/audit", headers=auth, params={"entity": "records", "limit": 5})
    check("变更记录可查询", r.status_code == 200 and r.json()["total"] >= 2, f"共 {r.json().get('total')} 条")

    # 11. 清理
    for path, name in (
        (f"/api/records/{record_id}", "删除词条"),
        (f"/api/historical-words/{word_id}", "删除历史词例"),
        (f"/api/historical-features/{feature_id}", "删除历史要素"),
        ("/api/places/verify-place-002", "删除导入的调查点"),
        (f"/api/places/{place_id}", "删除调查点"),
        (f"/api/sources/{source_id}", "删除来源"),
    ):
        r = client.delete(path, headers=auth)
        check(name, r.status_code == 200, f"HTTP {r.status_code}")
    r = client.get(f"/api/records/{record_id}", headers=auth)
    check("删除后读取返回 404", r.status_code == 404, f"HTTP {r.status_code}")

    # 12. 注销后令牌失效
    r = client.post("/api/auth/logout", headers=auth)
    check("注销", r.status_code == 200)
    r = client.get("/api/records", headers=auth)
    check("注销后令牌失效", r.status_code == 401, f"HTTP {r.status_code}")

    # 13. 登录限流
    if not args.skip_rate_limit:
        codes = []
        for _ in range(12):
            r = client.post("/api/auth/login", json={"username": "ratelimit-probe", "password": "nope"})
            codes.append(r.status_code)
        check("连续失败后触发限流", 429 in codes, "状态码序列 " + ",".join(str(c) for c in codes))

    print()
    print(f"通过 {len(PASSED)} 项，失败 {len(FAILED)} 项")
    if FAILED:
        print("失败项：" + "、".join(FAILED))
    return 1 if FAILED else 0


if __name__ == "__main__":
    sys.exit(main())
