"""后台接口的自动化测试：python -m unittest discover -s server/tests

测试用临时数据库，口令与密钥通过环境变量注入，不写死在代码里。
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
import unittest
from pathlib import Path

SERVER_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = SERVER_DIR.parent
sys.path.insert(0, str(SERVER_DIR))

TEST_PASSWORD = "TestPass!2026"  # 仅用于本测试库，不对应任何真实环境


class ApiTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls._tmp = tempfile.TemporaryDirectory()
        tmp = Path(cls._tmp.name)
        os.environ["ATLAS_DB_PATH"] = str(tmp / "test.sqlite3")
        os.environ["ATLAS_SECRET_KEY"] = "test-only-secret-key"
        os.environ["ATLAS_ADMIN_USERNAME"] = "tester"
        os.environ["ATLAS_ADMIN_PASSWORD"] = TEST_PASSWORD
        os.environ["ATLAS_REPO_ROOT"] = str(REPO_ROOT)
        os.environ["ATLAS_PUBLISH_DIR"] = str(tmp / "publish")
        os.environ["ATLAS_PUBLIC_BASE_URL"] = "https://example.invalid"

        from app import config

        config.reload_settings()
        from fastapi.testclient import TestClient

        from app.main import app

        cls.client = TestClient(app)
        cls.client.__enter__()
        response = cls.client.post(
            "/api/auth/login", json={"username": "tester", "password": TEST_PASSWORD}
        )
        assert response.status_code == 200, response.text
        cls.headers = {"Authorization": f"Bearer {response.json()['token']}"}

    @classmethod
    def tearDownClass(cls) -> None:
        cls.client.__exit__(None, None, None)
        cls._tmp.cleanup()

    # ------------------------------------------------------------------ 鉴权

    def test_unauthorized_is_rejected(self) -> None:
        self.assertEqual(self.client.get("/api/records").status_code, 401)
        self.assertEqual(self.client.get("/api/audit").status_code, 401)
        self.assertEqual(
            self.client.post("/api/records", json={"id": "x", "concept": "c"}).status_code, 401
        )

    def test_public_endpoints_need_no_login(self) -> None:
        response = self.client.get("/api/public/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")
        self.assertGreater(response.json()["counts"]["records"], 0)

    def test_wrong_password_and_cookie_csrf_guard(self) -> None:
        bad = self.client.post(
            "/api/auth/login", json={"username": "tester", "password": "nope-nope"}
        )
        self.assertEqual(bad.status_code, 401)

        # 只带 Cookie、不带自定义请求头的写操作应被拒绝
        response = self.client.post(
            "/api/sources",
            json={"id": "csrf-probe", "name": "csrf"},
            headers={"X-Atlas-Request": ""},
        )
        self.assertIn(response.status_code, (401, 403))

    # ------------------------------------------------------------------ 增删改查

    def test_crud_cycle(self) -> None:
        created = self.client.post(
            "/api/sources",
            headers=self.headers,
            json={"id": "t-src", "scope": "modern", "name": "测试来源", "year": 2026},
        )
        self.assertEqual(created.status_code, 201, created.text)
        self.assertEqual(self.client.post("/api/sources", headers=self.headers, json={"id": "t-src", "name": "重复"}).status_code, 409)

        place = self.client.post(
            "/api/places",
            headers=self.headers,
            json={"id": "t-place", "name": "测试镇", "kind": "survey", "group": "吴语", "precision": "乡镇"},
        )
        self.assertEqual(place.status_code, 201, place.text)

        record = self.client.post(
            "/api/records",
            headers=self.headers,
            json={
                "id": "t-rec",
                "placeId": "t-place",
                "concept": "茄子",
                "word": "落苏",
                "sourceId": "t-src",
            },
        )
        self.assertEqual(record.status_code, 201, record.text)

        missing_ref = self.client.post(
            "/api/records",
            headers=self.headers,
            json={"id": "t-rec-2", "placeId": "nope", "concept": "茄子", "word": "茄"},
        )
        self.assertEqual(missing_ref.status_code, 400)

        patched = self.client.patch(
            "/api/records/t-rec", headers=self.headers, json={"confidence": "高"}
        )
        self.assertEqual(patched.json()["confidence"], "高")

        listed = self.client.get("/api/records", headers=self.headers, params={"q": "落苏"})
        self.assertGreaterEqual(listed.json()["total"], 1)

        filtered = self.client.get("/api/places", headers=self.headers, params={"group": "吴语"})
        self.assertGreaterEqual(filtered.json()["total"], 1)

        for path in ("/api/records/t-rec", "/api/places/t-place", "/api/sources/t-src"):
            self.assertEqual(self.client.delete(path, headers=self.headers).status_code, 200)
        self.assertEqual(self.client.get("/api/records/t-rec", headers=self.headers).status_code, 404)

    def test_empty_reference_is_stored_as_null(self) -> None:
        """外键列留空时必须写成 NULL：空字符串会违反外键约束，接口会返回 500。"""
        created = self.client.post(
            "/api/records",
            headers=self.headers,
            json={
                "id": "t-empty-ref",
                "placeId": "",
                "concept": "茄子",
                "word": "落苏",
                "sourceId": "",
            },
        )
        self.assertEqual(created.status_code, 201, created.text)
        self.assertEqual(created.json()["sourceId"], "")

        replaced = self.client.put(
            "/api/records/t-empty-ref",
            headers=self.headers,
            json={"id": "t-empty-ref", "placeId": "", "concept": "茄子", "word": "落苏", "sourceId": ""},
        )
        self.assertEqual(replaced.status_code, 200, replaced.text)

        source = self.client.post(
            "/api/sources", headers=self.headers, json={"id": "t-ref-src", "name": "参照来源"}
        )
        self.assertEqual(source.status_code, 201, source.text)

        linked = self.client.patch(
            "/api/records/t-empty-ref", headers=self.headers, json={"sourceId": "t-ref-src"}
        )
        self.assertEqual(linked.status_code, 200, linked.text)

        # 局部修改不带外键字段时，不能把已有的引用清空
        touched = self.client.patch(
            "/api/records/t-empty-ref", headers=self.headers, json={"confidence": "高"}
        )
        self.assertEqual(touched.json()["sourceId"], "t-ref-src")

        cleared = self.client.patch(
            "/api/records/t-empty-ref", headers=self.headers, json={"sourceId": ""}
        )
        self.assertEqual(cleared.status_code, 200, cleared.text)
        self.assertEqual(cleared.json()["sourceId"], "")

        word = self.client.post(
            "/api/historical-words",
            headers=self.headers,
            json={"id": "t-empty-word", "concept": "茄子", "form": "落苏", "sourceId": ""},
        )
        self.assertEqual(word.status_code, 201, word.text)

        self.client.delete("/api/historical-words/t-empty-word", headers=self.headers)
        self.client.delete("/api/records/t-empty-ref", headers=self.headers)
        self.client.delete("/api/sources/t-ref-src", headers=self.headers)

    def test_audit_records_changes(self) -> None:
        self.client.post(
            "/api/sources", headers=self.headers, json={"id": "t-audit", "name": "审计来源"}
        )
        response = self.client.get(
            "/api/audit", headers=self.headers, params={"entity": "sources", "limit": 5}
        )
        self.assertEqual(response.status_code, 200)
        self.assertTrue(any(item["entityId"] == "t-audit" for item in response.json()["items"]))
        self.client.delete("/api/sources/t-audit", headers=self.headers)

    # ------------------------------------------------------------------ 文案

    def test_copy_roundtrip(self) -> None:
        entry = self.client.post(
            "/api/copy/entries",
            headers=self.headers,
            json={"key": "test.note", "value": "一句话", "description": "测试"},
        )
        self.assertEqual(entry.status_code, 201, entry.text)
        updated = self.client.put(
            "/api/copy/entries/test.note", headers=self.headers, json={"value": ["数组", "值"]}
        )
        self.assertEqual(updated.json()["value"], ["数组", "值"])
        document = self.client.get("/api/copy/document", headers=self.headers).json()
        self.assertEqual(document["test"]["note"], ["数组", "值"])
        self.assertIn("site", document)
        self.assertEqual(
            self.client.delete("/api/copy/entries/test.note", headers=self.headers).status_code, 200
        )

    # ------------------------------------------------------------------ 导入导出

    def test_export_and_import(self) -> None:
        exported = self.client.get(
            "/api/export/places", headers=self.headers, params={"format": "json"}
        )
        self.assertEqual(exported.status_code, 200)
        self.assertTrue(any(item["id"] == "Beijing" for item in exported.json()))

        csv_text = self.client.get(
            "/api/export/records", headers=self.headers, params={"format": "csv", "limit": 5}
        ).text
        self.assertIn("concept", csv_text)

        dry = self.client.post(
            "/api/import/records",
            headers=self.headers,
            params={"format": "csv", "mode": "upsert", "dry_run": "true"},
            files={"file": ("records.csv", csv_text.encode("utf-8"), "text/csv")},
        )
        self.assertEqual(dry.status_code, 200, dry.text)
        self.assertTrue(dry.json()["dryRun"])

        payload = json.dumps(
            [{"id": "t-import", "name": "导入镇", "kind": "survey"}], ensure_ascii=False
        ).encode("utf-8")
        result = self.client.post(
            "/api/import/places",
            headers=self.headers,
            params={"format": "json", "mode": "upsert"},
            files={"file": ("places.json", payload, "application/json")},
        )
        self.assertEqual(result.json()["created"], 1, result.text)
        self.assertEqual(
            self.client.get("/api/places/t-import", headers=self.headers).json()["name"], "导入镇"
        )
        self.client.delete("/api/places/t-import", headers=self.headers)

    # ------------------------------------------------------------------ 发布

    def test_publish_writes_files_and_respects_overwrite(self) -> None:
        preview = self.client.post(
            "/api/publish/preview", headers=self.headers, json={"targets": ["survey-corpus"]}
        )
        self.assertEqual(preview.status_code, 200)
        self.assertEqual(preview.json()["files"][0]["name"], "survey-corpus.json")

        first = self.client.post(
            "/api/publish", headers=self.headers, json={"targets": ["survey-corpus", "site-config"]}
        )
        actions = {item["name"]: item["action"] for item in first.json()["files"]}
        self.assertEqual(actions["survey-corpus.json"], "written")
        self.assertEqual(actions["site-config.js"], "written")

        second = self.client.post(
            "/api/publish", headers=self.headers, json={"targets": ["survey-corpus"]}
        )
        self.assertEqual(second.json()["files"][0]["action"], "skipped")

        third = self.client.post(
            "/api/publish",
            headers=self.headers,
            json={"targets": ["survey-corpus"], "overwrite": True},
        )
        self.assertEqual(third.json()["files"][0]["action"], "written")

        config_text = (Path(os.environ["ATLAS_PUBLISH_DIR"]) / "site-config.js").read_text(
            encoding="utf-8"
        )
        self.assertIn("https://example.invalid", config_text)

    # ------------------------------------------------------------------ 会话

    def test_logout_invalidates_token(self) -> None:
        response = self.client.post(
            "/api/auth/login", json={"username": "tester", "password": TEST_PASSWORD}
        )
        headers = {"Authorization": f"Bearer {response.json()['token']}"}
        self.assertEqual(self.client.get("/api/auth/me", headers=headers).status_code, 200)
        self.assertEqual(self.client.post("/api/auth/logout", headers=headers).status_code, 200)
        self.assertEqual(self.client.get("/api/auth/me", headers=headers).status_code, 401)


if __name__ == "__main__":
    unittest.main()
