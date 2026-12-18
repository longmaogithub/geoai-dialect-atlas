"""data/historical-modern-probs.js 的验收：产物与 output/historical-inference.json 对得上。

只读仓库文件；要写文件时一律写临时目录，不碰仓库。
  - output/historical-inference.json  模型概率与 labels.unlearnable_areas
  - data/atlas-data.js                 记录 id 与 kind（键顺序的来源）
  - data/historical-modern-probs.js    生成器产物
"""
from __future__ import annotations

import contextlib
import io
import json
import math
import re
import sys
import tempfile
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO / "analysis"))

import build_historical_modern_probs as builder  # noqa: E402

TOP_KEYS = {"version", "generatedBy", "source", "note", "uncovered", "records"}
REGION_COUNT = 178


def run_main(argv):
    """跑一遍生成器入口，吞掉控制台输出，返回 (退出码, 输出)。"""
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        code = builder.main(argv)
    return code, buffer.getvalue()


class HistoricalModernProbsTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.inference = builder.load_json(builder.SOURCE_JSON)
        cls.atlas = builder.load_js(builder.ATLAS_JS, builder.ATLAS_NAME)
        cls.order, cls.kinds = builder.atlas_regions(cls.atlas)
        cls.payload = builder.build(cls.inference, cls.atlas)
        cls.expected = builder.render(cls.payload)
        cls.committed = builder.OUT_JS.read_text(encoding="utf-8")
        cls.source_records = {
            item["id"]: item for item in cls.inference["historical_regions"]["records"]
        }

    # ---------- 产物 ----------

    def test_committed_file_parses_and_has_all_keys(self):
        """仓库里的产物能按 window.HISTORICAL_MODERN_PROBS 解析，六个顶层键齐全。"""
        payload = builder.parse_js(self.committed, builder.OUT_NAME)
        self.assertEqual(set(payload), TOP_KEYS)
        self.assertEqual(payload["version"], 1)
        self.assertEqual(payload["generatedBy"], "analysis/build_historical_modern_probs.py")
        self.assertEqual(payload["source"], "output/historical-inference.json")
        self.assertEqual(payload["note"], builder.NOTE)
        self.assertIsInstance(payload["records"], dict)

    def test_committed_file_matches_generator(self):
        """仓库里的 data/historical-modern-probs.js 就是生成器的输出。"""
        self.assertEqual(self.committed, self.expected)
        self.assertTrue(self.committed.rstrip().endswith(";"))

    def test_records_complete_and_all_regions(self):
        """178 条记录齐全，键顺序照 data/atlas-data.js，且都是 kind=region。"""
        self.assertEqual(len(self.order), REGION_COUNT)
        self.assertEqual(len(self.payload["records"]), REGION_COUNT)
        self.assertEqual(list(self.payload["records"]), self.order)
        self.assertEqual(set(self.payload["records"]), set(self.source_records))
        for record_id in self.payload["records"]:
            self.assertEqual(self.kinds.get(record_id), "region", record_id)

    def test_top_is_three_descending_and_sums_within_one(self):
        """每条 top 恰好 3 项、概率在 [0,1]、降序、三项之和不超过 1，且与源数据四舍五入一致。"""
        for record_id, item in self.payload["records"].items():
            self.assertEqual(set(item), {"n", "top"}, record_id)
            source_model = self.source_records[record_id]["model"]
            self.assertEqual(item["n"], source_model["n_counties"], record_id)
            self.assertIsInstance(item["n"], int, record_id)
            self.assertGreater(item["n"], 0, record_id)

            top = item["top"]
            self.assertEqual(len(top), 3, record_id)
            probs = []
            for entry in top:
                self.assertEqual(len(entry), 2, record_id)
                area, prob = entry
                self.assertIsInstance(area, str, record_id)
                self.assertTrue(area, record_id)
                self.assertIsInstance(prob, float, record_id)
                self.assertTrue(math.isfinite(prob), record_id)
                self.assertGreaterEqual(prob, 0.0, record_id)
                self.assertLessEqual(prob, 1.0, record_id)
                probs.append(prob)
            for left, right in zip(probs, probs[1:]):
                self.assertGreaterEqual(left, right, record_id)
            self.assertLessEqual(sum(probs), 1.0 + builder.SUM_TOLERANCE, record_id)

            wanted = [[area, round(float(prob), builder.PROB_DIGITS)]
                      for area, prob in source_model["top_areas"]]
            self.assertEqual(top, wanted, record_id)

    def test_uncovered_matches_experiment(self):
        """uncovered 与实验 JSON 的 labels.unlearnable_areas 逐项一致。"""
        wanted = self.inference["labels"]["unlearnable_areas"]
        self.assertEqual(self.payload["uncovered"], wanted)
        committed = builder.parse_js(self.committed, builder.OUT_NAME)
        self.assertEqual(committed["uncovered"], wanted)
        self.assertEqual(len(wanted), 8)
        # 模型对未覆盖方言区恒为 0：它们不该出现在任何一条 top 里。
        for record_id, item in self.payload["records"].items():
            for area, _ in item["top"]:
                self.assertNotIn(area, wanted, record_id)

    def test_generated_payload_passes_generator_validation(self):
        """生成器自己的校验对产物零问题（并列只算告警）。"""
        problems, warnings = builder.validate(self.payload, self.order, self.kinds)
        self.assertEqual(problems, [])
        self.assertEqual(builder.source_problems(self.inference, self.order), [])
        for warning in warnings:
            self.assertIn("并列", warning)

    # ---------- 可复现 ----------

    def test_output_is_byte_identical_across_runs(self):
        """重复运行两次，产物逐字节相同，并且等于仓库里的产物。"""
        with tempfile.TemporaryDirectory() as tmp:
            first = Path(tmp) / "first.js"
            second = Path(tmp) / "second.js"
            self.assertEqual(run_main(["--out", str(first)])[0], 0)
            self.assertEqual(run_main(["--out", str(second)])[0], 0)
            first_bytes = first.read_bytes()
            self.assertEqual(first_bytes, second.read_bytes())
            self.assertEqual(first.read_text(encoding="utf-8"), self.committed)

    def test_check_mode_passes(self):
        """python analysis/build_historical_modern_probs.py --check 通过。"""
        code, output = run_main(["--check"])
        self.assertEqual(code, 0, output)

    def test_check_mode_detects_drift_without_writing(self):
        """产物被改过时 --check 返回 1、报出差异要点，且不改文件。"""
        # 取产物里第一条四位小数的概率、改掉末位一位，模拟「产物被改过」。
        match = re.search(r"\n\s+(0\.\d{4})\n", self.expected)
        self.assertIsNotNone(match, "产物里应当有四位小数的概率")
        token = match.group(1)
        tampered_token = token[:-1] + ("1" if token[-1] != "1" else "2")
        with tempfile.TemporaryDirectory() as tmp:
            tampered = Path(tmp) / "historical-modern-probs.js"
            tampered.write_text(self.expected.replace(token, tampered_token), encoding="utf-8")
            before = tampered.read_bytes()
            code, output = run_main(["--check", "--out", str(tampered)])
            self.assertEqual(code, 1, output)
            self.assertIn("不一致", output)
            self.assertEqual(tampered.read_bytes(), before)

            missing = Path(tmp) / "missing.js"
            code, output = run_main(["--check", "--out", str(missing)])
            self.assertEqual(code, 1, output)
            self.assertFalse(missing.exists())

    # ---------- 校验不过就不写文件 ----------

    def test_invalid_source_is_rejected_and_nothing_is_written(self):
        """源数据不合口径时报错退出、退出码 1、不写产物。"""
        cases = {
            "nan": lambda data: _mutate_top(data, 0, [float("nan"), 0.2, 0.1]),
            "short_top": lambda data: _mutate_top(data, 0, [0.5, 0.4]),
            "ascending": lambda data: _mutate_top(data, 0, [0.2, 0.3, 0.4]),
            "sum_over_one": lambda data: _mutate_top(data, 0, [0.6, 0.5, 0.4]),
            "out_of_range": lambda data: _mutate_top(data, 0, [1.5, 0.1, 0.05]),
            "none_prob": lambda data: _mutate_top(data, 0, [None, 0.2, 0.1]),
            "missing_record": lambda data: data["historical_regions"]["records"].pop(0),
            "unknown_id": lambda data: data["historical_regions"]["records"].append(
                {"id": "not-in-atlas",
                 "model": {"n_counties": 3,
                           "top_areas": [["中原官话", 0.5], ["晋语", 0.3], ["吴语", 0.2]]}}),
        }
        for name, mutate in cases.items():
            with self.subTest(case=name), tempfile.TemporaryDirectory() as tmp:
                data = json.loads(json.dumps(self.inference))
                mutate(data)
                source = Path(tmp) / "inference.json"
                source.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
                out = Path(tmp) / "out.js"
                code, output = run_main(["--source", str(source), "--out", str(out)])
                self.assertEqual(code, 1, output)
                self.assertFalse(out.exists(), output)

    def test_strict_mode_rejects_ties(self):
        """--strict 把并列当错误：源数据里造出并列时拒绝写文件。

        真实数据里的并列条数随 ``output/historical-inference.json`` 的每次重跑而变
        （2026-12-18 这一轮是 0 条），所以这里用自造的源数据，不依赖真实产物。
        """
        data = json.loads(json.dumps(self.inference))
        record = data["historical_regions"]["records"][0]
        top = record["model"]["top_areas"]
        record["model"]["top_areas"] = [
            [top[0][0], 0.5],
            [top[1][0], 0.2],
            [top[2][0], 0.2],
        ]
        with tempfile.TemporaryDirectory() as tmp:
            source = Path(tmp) / "inference.json"
            source.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            out = Path(tmp) / "out.js"
            code, output = run_main(["--strict", "--source", str(source), "--out", str(out)])
            self.assertEqual(code, 1, output)
            self.assertIn("并列", output)
            self.assertFalse(out.exists(), output)


def _mutate_top(data: dict, index: int, probs) -> None:
    """把第 index 条记录的前 len(probs) 项概率换掉（None 表示整项丢掉）。"""
    record = data["historical_regions"]["records"][index]
    top = record["model"]["top_areas"]
    record["model"]["top_areas"] = [
        [area, prob] for (area, _), prob in zip(top, probs)
    ]


if __name__ == "__main__":
    unittest.main()
