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
DATA_DIR = REPO_ROOT / "data"
sys.path.insert(0, str(SERVER_DIR))


def load_json(name: str) -> dict:
    """从仓库数据文件读取，测试里的数量都从这里推导，不写死。"""
    return json.loads((DATA_DIR / name).read_text(encoding="utf-8"))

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
        original = self.client.get("/api/copy/document", headers=self.headers).json()
        self.assertIn("site", original)

        updated = self.client.put(
            "/api/copy/entries/site.title", headers=self.headers, json={"value": "测试站名"}
        )
        self.assertEqual(updated.status_code, 200, updated.text)
        document = self.client.get("/api/copy/document", headers=self.headers).json()
        self.assertEqual(document["site"]["title"], "测试站名")

        # 站点读取的键不能删，类型也要对
        self.assertEqual(
            self.client.delete("/api/copy/entries/site.title", headers=self.headers).status_code,
            400,
        )
        self.assertEqual(
            self.client.put(
                "/api/copy/entries/site.title", headers=self.headers, json={"value": 123}
            ).status_code,
            400,
        )
        self.assertEqual(
            self.client.put(
                "/api/copy/entries/layers", headers=self.headers, json={"value": "不是数组"}
            ).status_code,
            400,
        )

        # 站点没有读取的键不能在后台编辑
        self.assertEqual(
            self.client.post(
                "/api/copy/entries", headers=self.headers, json={"key": "site.tagline", "value": "x"}
            ).status_code,
            400,
        )

        restored = self.client.put(
            "/api/copy/entries/site.title",
            headers=self.headers,
            json={"value": original["site"]["title"]},
        )
        self.assertEqual(restored.status_code, 200, restored.text)

    def test_copy_schema_lists_site_keys(self) -> None:
        schema = self.client.get("/api/copy/schema", headers=self.headers).json()
        self.assertGreater(len(schema["stringKeys"]), 0)
        self.assertIn("site.title", schema["stringKeys"])
        self.assertIn("layers", [item["key"] for item in schema["arrayKeys"]])
        self.assertEqual(
            schema["total"], len(schema["stringKeys"]) + len(schema["arrayKeys"])
        )

    # ------------------------------------------------------------------ 导入导出

    def test_export_and_import(self) -> None:
        exported = self.client.get(
            "/api/export/places", headers=self.headers, params={"format": "json"}
        )
        self.assertEqual(exported.status_code, 200)
        self.assertTrue(
            any(item["id"] == "survey-supplement:Beijing" for item in exported.json())
        )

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
        publish_dir = Path(os.environ["ATLAS_PUBLISH_DIR"])
        for name in ("survey-supplement.json", "site-config.js"):
            (publish_dir / name).unlink(missing_ok=True)

        preview = self.client.post(
            "/api/publish/preview", headers=self.headers, json={"targets": ["survey-supplement"]}
        )
        self.assertEqual(preview.status_code, 200)
        self.assertEqual(preview.json()["files"][0]["name"], "survey-supplement.json")

        first = self.client.post(
            "/api/publish", headers=self.headers, json={"targets": ["survey-supplement", "site-config"]}
        )
        actions = {item["name"]: item["action"] for item in first.json()["files"]}
        self.assertEqual(actions["survey-supplement.json"], "written")
        self.assertEqual(actions["site-config.js"], "written")

        second = self.client.post(
            "/api/publish", headers=self.headers, json={"targets": ["survey-supplement"]}
        )
        self.assertEqual(second.json()["files"][0]["action"], "skipped")

        third = self.client.post(
            "/api/publish",
            headers=self.headers,
            json={"targets": ["survey-supplement"], "overwrite": True},
        )
        self.assertEqual(third.json()["files"][0]["action"], "written")

        config_text = (Path(os.environ["ATLAS_PUBLISH_DIR"]) / "site-config.js").read_text(
            encoding="utf-8"
        )
        self.assertIn("https://example.invalid", config_text)

    # ------------------------------------------------------------------ 导入与导出比对

    def test_import_covers_every_data_file(self) -> None:
        """五个数据文件都要进库；数量从文件推导，不写死。"""
        stats = self.client.get("/api/stats", headers=self.headers).json()["counts"]
        supplement = load_json("survey-supplement.json")
        lexicon = load_json("lexicon-records.json")
        ext = load_json("survey-corpus-ext.json")
        historical = load_json("historical-lexicon.json")

        self.assertGreaterEqual(
            stats["records"],
            len(supplement["records"]) + len(lexicon["records"]) + len(ext["records"]),
        )
        self.assertGreaterEqual(
            stats["places"],
            len(supplement["places"])
            + len(lexicon["places"])
            + len(ext["places"])
            + len(historical["places"]),
        )
        self.assertGreaterEqual(
            stats["concepts"], len(supplement["concepts"]) + len(lexicon["concepts"])
        )
        self.assertGreaterEqual(
            stats["historical-words"],
            sum(len(passage.get("words", [])) for passage in historical["passages"]),
        )
        self.assertGreaterEqual(stats["sources"], len(ext["sources"]))

        for dataset, expected in (
            ("survey-supplement", len(supplement["records"])),
            ("lexicon-records", len(lexicon["records"])),
            ("survey-corpus-ext", len(ext["records"])),
        ):
            listed = self.client.get(
                "/api/records", headers=self.headers, params={"dataset": dataset, "limit": 1}
            )
            self.assertGreaterEqual(listed.json()["total"], expected)

    def test_export_is_identical_to_repo_files(self) -> None:
        """未改动任何数据时，导出结果必须与仓库里的文件逐字节一致。"""
        preview = self.client.post(
            "/api/publish/preview",
            headers=self.headers,
            json={
                "targets": [
                    "survey-supplement",
                    "lexicon-records",
                    "survey-corpus-ext",
                    "historical-lexicon",
                    "atlas-data",
                    "site-copy",
                ]
            },
        )
        self.assertEqual(preview.status_code, 200, preview.text)
        files = {item["name"]: item for item in preview.json()["files"]}
        self.assertEqual(len(files), 6)
        for name, item in files.items():
            self.assertTrue(item["sameAsRepo"], f"{name} 与仓库文件不一致")

    def test_modified_entry_is_the_only_difference(self) -> None:
        """改一条记录后重新导出，只有被改的条目不同。"""
        record_id = "survey-supplement:liu2007:Beijing-91_vomit-1"
        before = self.client.get(f"/api/records/{record_id}", headers=self.headers).json()
        patched = self.client.patch(
            f"/api/records/{record_id}", headers=self.headers, json={"word": "吐了"}
        )
        self.assertEqual(patched.status_code, 200, patched.text)
        try:
            published = self.client.post(
                "/api/publish",
                headers=self.headers,
                json={"targets": ["survey-supplement"], "overwrite": True},
            )
            self.assertEqual(published.status_code, 200, published.text)
            written = (Path(os.environ["ATLAS_PUBLISH_DIR"]) / "survey-supplement.json").read_text(
                encoding="utf-8"
            )
            original = (DATA_DIR / "survey-supplement.json").read_text(encoding="utf-8")
            self.assertNotEqual(written, original)
            # 整份文件只多了一个字，说明没有被改动的条目都原样写回
            self.assertEqual(len(written), len(original) + 1)

            expected = json.loads(original)
            actual = json.loads(written)
            for key in ("sources", "places", "concepts"):
                self.assertEqual(expected[key], actual[key])
            self.assertEqual(len(expected["records"]), len(actual["records"]))
            changed = [
                (left, right)
                for left, right in zip(expected["records"], actual["records"])
                if left != right
            ]
            self.assertEqual(len(changed), 1)
            left, right = changed[0]
            self.assertEqual(left["form"], "吐")
            self.assertEqual(right["form"], "吐了")
            self.assertEqual(
                {k: v for k, v in left.items() if k != "form"},
                {k: v for k, v in right.items() if k != "form"},
            )
        finally:
            self.client.patch(
                f"/api/records/{record_id}", headers=self.headers, json={"word": before["word"]}
            )

    def test_character_records_are_validated(self) -> None:
        """字音的 word 只能是单字或 IDS，且必须填读音。"""
        bad_word = self.client.post(
            "/api/records",
            headers=self.headers,
            json={
                "id": "t-char-bad",
                "concept": "太阳",
                "word": "日头",
                "entryKind": "character",
                "phonetic": "ŋit",
            },
        )
        self.assertEqual(bad_word.status_code, 400, bad_word.text)

        no_phonetic = self.client.post(
            "/api/records",
            headers=self.headers,
            json={"id": "t-char-bad", "concept": "太阳", "word": "日", "entryKind": "character"},
        )
        self.assertEqual(no_phonetic.status_code, 400, no_phonetic.text)

        created = self.client.post(
            "/api/records",
            headers=self.headers,
            json={
                "id": "t-char",
                "concept": "太阳",
                "word": "日",
                "entryKind": "character",
                "phonetic": "ŋit",
            },
        )
        self.assertEqual(created.status_code, 201, created.text)
        self.assertEqual(created.json()["entryKind"], "character")

        # 来源提供的是字音时，不能按词条保存
        character_source = self.client.post(
            "/api/sources",
            headers=self.headers,
            json={"id": "t-char-src", "name": "字音来源", "entryKind": "character"},
        )
        self.assertEqual(character_source.status_code, 201, character_source.text)
        mismatch = self.client.post(
            "/api/records",
            headers=self.headers,
            json={
                "id": "t-char-mismatch",
                "concept": "太阳",
                "word": "日头",
                "sourceId": "t-char-src",
                "entryKind": "lexeme",
            },
        )
        self.assertEqual(mismatch.status_code, 400, mismatch.text)

        for path in ("/api/records/t-char", "/api/sources/t-char-src"):
            self.assertEqual(self.client.delete(path, headers=self.headers).status_code, 200)

    def test_imported_records_keep_entry_kind(self) -> None:
        """导入时按来源区分词条与字音。"""
        lexeme = self.client.get(
            "/api/records",
            headers=self.headers,
            params={"dataset": "survey-corpus-ext", "entryKind": "lexeme", "limit": 1},
        ).json()
        character = self.client.get(
            "/api/records",
            headers=self.headers,
            params={"dataset": "survey-corpus-ext", "entryKind": "character", "limit": 1},
        ).json()
        self.assertGreater(lexeme["total"], 0)
        self.assertGreater(character["total"], 0)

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
