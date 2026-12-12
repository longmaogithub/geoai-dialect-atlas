#!/usr/bin/env python
"""端到端验证：对运行中的服务跑一遍登录、增删改查、导入导出、发布与越权访问。

用法：

    python server/scripts/verify_api.py --base-url http://127.0.0.1:8000 \
        --username admin --password "$ATLAS_ADMIN_PASSWORD"

脚本只读环境变量里的口令，不写死任何凭据。退出码 0 表示全部通过。

发布部分会把文件写进一个临时目录，并且只改后台数据库里的数据，
不会改仓库里的 data/*.json。验证结束时脚本会把临时改过的内容改回去。
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path
from typing import Any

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


def _rows_of(document: Any, key: str) -> list[Any]:
    value = document.get(key) if isinstance(document, dict) else None
    if isinstance(value, list):
        return value
    if isinstance(value, dict):
        return [value[k] for k in value]
    return []


def _changed_rows(left: Any, right: Any, key: str) -> list[int]:
    """两个文档在某个集合里逐项比较，返回内容不同的下标。"""
    a = _rows_of(left, key)
    b = _rows_of(right, key)
    if len(a) != len(b):
        return list(range(max(len(a), len(b))))
    return [index for index, (x, y) in enumerate(zip(a, b)) if x != y]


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
    client = httpx.Client(base_url=base, timeout=120.0, trust_env=args.trust_env)
    auth: dict[str, str] = {}

    # 1. 未授权访问
    r = client.get("/api/records")
    check("未登录读取词条被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.post("/api/records", json={"id": "x", "concept": "测试", "word": "测试"})
    check("未登录新增词条被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.get("/api/audit")
    check("未登录读取变更记录被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
    r = client.get("/api/publish/status")
    check("未登录读取发布状态被拒绝", r.status_code == 401, f"HTTP {r.status_code}")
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

    # 3. 发布前自检：五个数据文件 + 文案 + 站点配置，导出结果应与仓库文件一致
    r = client.get("/api/publish/status", headers=auth)
    status = r.json() if r.status_code == 200 else {}
    target_info = status.get("targetInfo", [])
    check(
        "发布目标覆盖全部数据文件",
        r.status_code == 200 and len(target_info) == 7,
        "、".join(item.get("target", "") for item in target_info),
    )
    data_dir = Path(status.get("dataDir", "")) if status.get("dataDir") else None
    all_targets = [item["target"] for item in target_info if item.get("target")]
    # site-config.js 由后台按 ATLAS_PUBLIC_BASE_URL 生成，配置了地址就必然与仓库文件不同，
    # 它不属于「导出应当与仓库一致」的数据文件，单独校验
    data_targets = [target for target in all_targets if target != "site-config"]

    r = client.post("/api/publish/preview", headers=auth, json={"targets": data_targets})
    preview = r.json() if r.status_code == 200 else {"files": []}
    not_same = [f["name"] for f in preview.get("files", []) if not f.get("sameAsRepo")]
    check(
        "导出结果与仓库文件逐字节一致",
        r.status_code == 200 and len(preview.get("files", [])) == len(data_targets) and not not_same,
        "不一致：" + "、".join(not_same) if not_same else f"{len(preview.get('files', []))} 个文件",
    )

    r = client.post("/api/publish/preview", headers=auth, json={"targets": ["site-config"]})
    config_preview = r.json()["files"][0]["preview"] if r.status_code == 200 and r.json()["files"] else ""
    base_url = status.get("publicBaseUrl", "")
    check(
        "站点配置按配置的接口地址生成",
        bool(config_preview)
        and (f'"apiBase": "{base_url}"' in config_preview)
        and (f'"enabled": {str(bool(base_url)).lower()}' in config_preview),
        f"publicBaseUrl={base_url or '（空）'}",
    )

    # 4. 来源：增删改查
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

    # 5. 调查点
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

    # 6. 语料记录：词条与字音要分清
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

    r = client.post(
        "/api/records",
        headers=auth,
        json={
            "id": "verify-rec-003",
            "placeId": place_id,
            "concept": "茄子",
            "word": "落苏",
            "entryKind": "character",
            "phonetic": "loʔ",
        },
    )
    check("多字词形不能存成字音", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.post(
        "/api/records",
        headers=auth,
        json={
            "id": "verify-rec-004",
            "placeId": place_id,
            "concept": "茄子",
            "word": "茄",
            "entryKind": "character",
        },
    )
    check("字音必须填读音", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")
    char_id = "verify-rec-005"
    r = client.post(
        "/api/records",
        headers=auth,
        json={
            "id": char_id,
            "placeId": place_id,
            "concept": "茄子",
            "word": "茄",
            "entryKind": "character",
            "phonetic": "tɕʰiɛ",
            "sourceId": source_id,
        },
    )
    check("新增字音记录", r.status_code == 201 and r.json().get("entryKind") == "character",
          f"HTTP {r.status_code} {r.text[:120]}")

    r = client.get("/api/records", headers=auth,
                   params={"dataset": "survey-corpus-ext", "entryKind": "character", "limit": 1})
    check("导入的字音可按性质筛选", r.status_code == 200 and r.json()["total"] >= 1,
          f"共 {r.json().get('total')} 条")
    r = client.get("/api/records", headers=auth,
                   params={"dataset": "survey-corpus-ext", "entryKind": "lexeme", "limit": 1})
    check("导入的词条可按性质筛选", r.status_code == 200 and r.json()["total"] >= 1,
          f"共 {r.json().get('total')} 条")
    r = client.get("/api/records", headers=auth, params={"dataset": "lexicon-records", "limit": 1})
    check("词语时空检索数据已导入", r.status_code == 200 and r.json()["total"] >= 1,
          f"共 {r.json().get('total')} 条")

    # 7. 历史要素与历史词例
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

    # 8. 网站文案：只有站点实际读取的键可以编辑
    r = client.get("/api/copy/schema", headers=auth)
    schema = r.json() if r.status_code == 200 else {}
    check(
        "文案可编辑范围与站点一致",
        r.status_code == 200
        and isinstance(schema.get("stringKeys"), list)
        and isinstance(schema.get("arrayKeys"), list)
        and schema.get("total") == len(schema.get("stringKeys", [])) + len(schema.get("arrayKeys", [])),
        f"共 {schema.get('total')} 个键",
    )

    r = client.get("/api/copy", headers=auth)
    check("读取文案条目", r.status_code == 200 and r.json()["total"] > 0, f"共 {r.json().get('total')} 条")
    editable = [item for item in r.json().get("items", []) if item.get("editable")]
    readonly = [item for item in r.json().get("items", []) if not item.get("editable")]
    check(
        "文案条目区分可编辑与只读",
        bool(editable) and bool(readonly),
        f"可编辑 {len(editable)}，只读 {len(readonly)}",
    )

    r = client.put("/api/copy/entries/site.title", headers=auth, json={"value": ["不能是数组"]})
    check("文案类型写错被拒绝", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.put("/api/copy/entries/verify.unknown", headers=auth, json={"value": "x"})
    check("站点没读的键不能新增", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.delete("/api/copy/entries/site.title", headers=auth)
    check("站点要用的键不能删除", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")

    r = client.get("/api/copy/document", headers=auth)
    original_copy = r.json() if r.status_code == 200 else {}
    check("文案整份结构", r.status_code == 200 and "site" in original_copy)

    with_extra = dict(original_copy)
    with_extra["verify"] = {"note": "验证文案"}
    r = client.put("/api/copy/document", headers=auth, json=with_extra)
    check("整份替换文案并带上多余键", r.status_code == 200 and r.json().get("ok") is True,
          f"HTTP {r.status_code} {r.text[:120]}")
    r = client.put("/api/copy/entries/verify.note", headers=auth, json={"value": "验证文案（已改）"})
    check("非站点键不能单条修改", r.status_code == 400, f"HTTP {r.status_code} {r.text[:120]}")
    r = client.delete("/api/copy/entries/verify.note", headers=auth)
    check("删除非站点键", r.status_code == 200)
    r = client.get("/api/copy/document", headers=auth)
    check("删掉多余键后文案恢复原样", r.status_code == 200 and r.json() == original_copy)

    original_title = original_copy.get("site", {}).get("title", "")
    r = client.put("/api/copy/entries/site.title", headers=auth, json={"value": original_title + "（验证）"})
    check("修改站点文案", r.status_code == 200 and r.json()["value"] == original_title + "（验证）")
    r = client.put("/api/copy/entries/site.title", headers=auth, json={"value": original_title})
    check("改回站点文案", r.status_code == 200 and r.json()["value"] == original_title)

    # 9. 导出 JSON 与 CSV，再导入
    r = client.get("/api/export/places", headers=auth, params={"format": "json", "q": "验证镇"})
    check("导出调查点 JSON", r.status_code == 200 and r.json()[0]["id"] == place_id)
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

        # 10. 发布：演练、写入临时目录、只改一条时只差一条
        out_dir = Path(tmp) / "publish"
        r = client.post("/api/publish", headers=auth, json={"targets": ["no-such-target"]})
        check("未知发布目标被拒绝", r.status_code == 400, f"HTTP {r.status_code}")

        r = client.post("/api/publish/preview", headers=auth,
                        json={"targets": ["survey-supplement", "site-config"]})
        check("发布预览", r.status_code == 200 and len(r.json()["files"]) == 2)
        r = client.post(
            "/api/publish",
            headers=auth,
            json={
                "targets": ["survey-supplement", "site-config"],
                "outputDir": str(out_dir),
                "overwrite": False,
                "dryRun": False,
                "github": {"commit": False},
            },
        )
        body = r.json()
        written = [f["name"] for f in body["files"] if f.get("action") == "written"]
        check("发布写出文件", r.status_code == 200 and len(written) == 2, "、".join(written))
        corpus = json.loads((out_dir / "survey-supplement.json").read_text(encoding="utf-8"))
        check("发布内容包含语料", "records" in corpus and "places" in corpus and "sources" in corpus)
        if data_dir is not None and (data_dir / "survey-supplement.json").exists():
            same = (out_dir / "survey-supplement.json").read_text(encoding="utf-8") == (
                data_dir / "survey-supplement.json"
            ).read_text(encoding="utf-8")
            check("写出的文件与仓库文件一致", same)

        r = client.post(
            "/api/publish",
            headers=auth,
            json={
                "targets": ["survey-supplement"],
                "outputDir": str(out_dir),
                "overwrite": False,
                "dryRun": False,
            },
        )
        check("默认不覆盖已有文件", r.json()["files"][0]["action"] == "skipped")
        r = client.post(
            "/api/publish",
            headers=auth,
            json={"targets": ["survey-supplement"], "outputDir": str(out_dir), "overwrite": True},
        )
        check("显式允许时覆盖", r.json()["files"][0]["action"] == "written")

        # 改一条已导入的记录，发布结果应当只有这一条不同
        r = client.get("/api/records", headers=auth, params={"dataset": "survey-supplement", "limit": 1})
        sample = r.json()["items"][0] if r.status_code == 200 and r.json()["items"] else None
        if sample is None:
            check("找到可修改的已导入记录", False, "survey-supplement 没有记录")
        else:
            sample_id = sample["id"]
            original_note = sample.get("note")
            r = client.patch(f"/api/records/{sample_id}", headers=auth, json={"note": "验证脚本临时修改"})
            check("修改已导入的记录", r.status_code == 200)
            r = client.post("/api/publish/preview", headers=auth, json={"targets": ["survey-supplement"]})
            changed = r.json()["files"][0]
            check("改过之后与仓库文件不再一致", changed.get("sameAsRepo") is False)

            diff_dir = Path(tmp) / "diff"
            r = client.post(
                "/api/publish",
                headers=auth,
                json={
                    "targets": ["survey-supplement"],
                    "outputDir": str(diff_dir),
                    "overwrite": True,
                },
            )
            check("写出自检用的导出文件", r.status_code == 200 and r.json()["files"][0]["action"] == "written")
            if data_dir is not None and (data_dir / "survey-supplement.json").exists():
                after = json.loads((diff_dir / "survey-supplement.json").read_text(encoding="utf-8"))
                before = json.loads((data_dir / "survey-supplement.json").read_text(encoding="utf-8"))
                check("导出文件顶层结构不变", list(after.keys()) == list(before.keys()))
                differing = {
                    key: _changed_rows(before, after, key)
                    for key in after
                    if isinstance(after.get(key), (list, dict))
                }
                differing = {key: value for key, value in differing.items() if value}
                total = sum(len(value) for value in differing.values())
                check(
                    "只有被改的一条记录不同",
                    total == 1 and list(differing) == ["records"],
                    f"不同的集合：{differing}",
                )

            r = client.patch(f"/api/records/{sample_id}", headers=auth, json={"note": original_note})
            check("把记录改回原值", r.status_code == 200)
            r = client.post("/api/publish/preview", headers=auth, json={"targets": ["survey-supplement"]})
            check("改回之后与仓库文件重新一致", r.json()["files"][0].get("sameAsRepo") is True)

    # 11. 公开接口按数据集取数
    r = client.get("/api/public/corpus")
    check("公开语料接口默认数据集", r.status_code == 200 and "records" in r.json(), f"HTTP {r.status_code}")
    r = client.get("/api/public/corpus", params={"dataset": "lexicon-records"})
    check("公开语料接口可切换数据集", r.status_code == 200 and "records" in r.json(), f"HTTP {r.status_code}")
    r = client.get("/api/public/corpus", params={"dataset": "no-such-dataset"})
    check("未知数据集被拒绝", r.status_code == 400, f"HTTP {r.status_code}")

    # 12. 变更记录
    r = client.get("/api/audit", headers=auth, params={"entity": "records", "limit": 5})
    check("变更记录可查询", r.status_code == 200 and r.json()["total"] >= 2, f"共 {r.json().get('total')} 条")

    # 13. 清理
    for path, name in (
        (f"/api/records/{record_id}", "删除词条"),
        (f"/api/records/{char_id}", "删除字音记录"),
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

    # 14. 注销后令牌失效
    r = client.post("/api/auth/logout", headers=auth)
    check("注销", r.status_code == 200)
    r = client.get("/api/records", headers=auth)
    check("注销后令牌失效", r.status_code == 401, f"HTTP {r.status_code}")

    # 15. 登录限流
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
