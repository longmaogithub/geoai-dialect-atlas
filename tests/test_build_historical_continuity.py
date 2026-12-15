"""跨时期方言承袭关系的验收：data/historical-continuity-source.json 与产物对得上。

数量、等级、年代先后全部从源数据推导，只有「上屏多少条」这类拍板结果写死：
  - data/historical-continuity-source.json  161 对人工判定（含 display 与 decision）
  - data/historical-continuity.js           生成器产物（只含上屏的强、中两档边）
  - data/atlas-data.js                      记录 id 与 kind
  - data/historical-periods.js              记录 → 年代
  - data/historical-years.js                lineage（19 条替换边，必须零重叠）
  - data/historical-region-shapes.json      重算重叠用的边界
"""
from __future__ import annotations

import contextlib
import io
import json
import sys
import unittest
from collections import Counter
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "data"
sys.path.insert(0, str(REPO / "analysis"))

import build_historical_continuity as builder  # noqa: E402

#: 拍板规则 5：族称或非汉语方言记录，两端只要有一端是它们，这条边就不上屏。
ETHNIC_IDS = {
    "nanbei-jiangzhou", "song-guangxi", "qing-qiongzhou",
    "yuan-yunnan-bairen", "yuan-yunnan-luoluo", "yuan-yunnan-moxie",
}
#: 拍板规则 3 / 6：同名异实，一律不连。
NEVER_LINK = {
    frozenset({"han-guandong", "qing-dongbei"}),
    frozenset({"beisong-jiangnan", "song-jiangnan"}),
}
COPY_KEYS = (
    "map.continuityLabel",
    "map.continuityGradeStrong",
    "map.continuityGradeMid",
    "map.continuityGradeWeak",
    "map.continuityPredecessorLabel",
    "map.continuitySuccessorLabel",
)


def load_json(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


class ContinuityTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.source = builder.load_json(builder.SOURCE_JSON)
        cls.pairs = cls.source["pairs"]
        cls.atlas = builder.load_js(builder.ATLAS_JS, builder.ATLAS_PREFIX)
        cls.periods = builder.load_js(builder.PERIODS_JS, builder.PERIODS_PREFIX)
        cls.years = builder.load_js(builder.YEARS_JS, builder.YEARS_PREFIX)
        cls.payload = builder.load_js(builder.OUT_JS, builder.OUT_PREFIX)
        cls.records = builder.region_records(cls.atlas)
        cls.period_index = builder.record_period_index(cls.periods)
        cls.lineage = builder.lineage_pairs(cls.years)
        cls.shown = {(item["from"], item["to"]) for item in cls.payload["pairs"]}

    # ---------- 源文件 ----------

    def test_source_has_every_judged_pair(self):
        """源文件是 161 对人工判定，等级分布与判定结果一致。"""
        self.assertEqual(len(self.pairs), 161)
        self.assertEqual(Counter(item["grade"] for item in self.pairs), {"A": 9, "B": 80, "C": 72})
        for item in self.pairs:
            self.assertIsInstance(item["display"], bool), item
            self.assertIn(item["decision"], builder.DECISIONS, item)
            self.assertTrue(item["evidence"], item)

    def test_ids_exist_and_are_regions(self):
        """两端都在 atlas-data.js 里，且都是 kind=region。"""
        for item in self.pairs:
            for record_id in (item["from"], item["to"]):
                self.assertIn(record_id, self.records, item)
                self.assertEqual(self.records[record_id]["kind"], "region", record_id)
                self.assertIn(record_id, self.period_index, record_id)

    def test_from_period_is_earlier_than_to(self):
        """from 的年代早于 to 的年代（按 data/historical-periods.js 的年代顺序）。"""
        for item in self.pairs:
            self.assertLess(self.period_index[item["from"]], self.period_index[item["to"]], item)

    def test_no_overlap_with_lineage(self):
        """与 data/historical-years.js 的 19 条 lineage（替换语义）零重叠。"""
        self.assertEqual(len(self.lineage), 19)
        for item in self.pairs:
            self.assertNotIn((item["from"], item["to"]), self.lineage, item)

    def test_same_name_different_referent_never_linked(self):
        """同名异实一律不连：汉／清「关东方言」、北宋江南路／南宋「江南」。"""
        for item in self.pairs:
            self.assertNotIn(frozenset({item["from"], item["to"]}), NEVER_LINK, item)
        self.assertNotIn(("beisong-jiangnan", "song-jiangnan"), self.shown)
        self.assertNotIn(("han-guandong", "qing-dongbei"), self.shown)

    def test_notes_are_short_and_clean(self):
        """note 不超过 40 字，也不带 verify_map.py 禁用的四个短语。"""
        for item in self.pairs:
            note = item["note"]
            self.assertTrue(note, item)
            self.assertLessEqual(len(note), builder.NOTE_MAX, item)
            for phrase in builder.FORBIDDEN:
                self.assertNotIn(phrase, note, item)

    def test_display_and_decision_agree(self):
        """上屏的边只能是强、中两档，且 decision 写「上屏」；其余一律不上屏。"""
        for item in self.pairs:
            if item["display"]:
                self.assertIn(item["grade"], ("A", "B"), item)
                self.assertEqual(item["decision"], "上屏", item)
            else:
                self.assertNotEqual(item["decision"], "上屏", item)

    # ---------- 族称 ----------

    def test_ethnic_edges_are_never_displayed(self):
        """族称或非汉语方言记录参与的边一条都不上屏，即使等级是 B。"""
        for item in self.pairs:
            if item["from"] in ETHNIC_IDS or item["to"] in ETHNIC_IDS:
                self.assertFalse(item["display"], item)
                self.assertEqual(item["decision"], "不上屏：族称", item)
                self.assertNotIn((item["from"], item["to"]), self.shown, item)

    def test_ethnic_edges_are_turned_off_regardless_of_grade(self):
        """族称边一律不上屏，不看等级：凡是两端带族称记录的边，源文件里全部关掉、产物里一条也没有；
        反过来，非族称边一条都不许用「族称」这条理由关掉。"""
        ethnic_edges = {(item["from"], item["to"]) for item in self.pairs
                        if item["from"] in ETHNIC_IDS or item["to"] in ETHNIC_IDS}
        self.assertTrue(ethnic_edges)
        index = {(item["from"], item["to"]): item for item in self.pairs}
        for edge in ethnic_edges:
            item = index[edge]
            self.assertFalse(item["display"], edge)
            self.assertEqual(item["decision"], "不上屏：族称", edge)
            self.assertNotIn(edge, self.shown, edge)
        # 「因族称关掉」与「族称边」是同一个集合：规则只作用于族称边，且一条不漏。
        turned_off = {(item["from"], item["to"]) for item in self.pairs
                      if item["decision"] == "不上屏：族称"}
        self.assertEqual(turned_off, ethnic_edges)

    # ---------- 产物 ----------

    def test_displayed_counts_and_grades(self):
        """上屏 87 条：强 9 条、中 78 条；弱档一条都不上屏。"""
        self.assertEqual(len(self.payload["pairs"]), 87)
        self.assertEqual(Counter(item["grade"] for item in self.payload["pairs"]), {"A": 9, "B": 78})
        self.assertEqual(self.shown, {(item["from"], item["to"]) for item in self.pairs if item["display"]})

    def test_payload_fields(self):
        """产物只带渲染要用的字段，等级与源文件一致（生成器不改等级）。"""
        index = {(item["from"], item["to"]): item for item in self.pairs}
        for item in self.payload["pairs"]:
            self.assertEqual(set(item), {"from", "to", "kind", "grade",
                                         "overlapFromPct", "overlapToPct", "note"}, item)
            self.assertEqual(item["grade"], index[(item["from"], item["to"])]["grade"], item)
            self.assertEqual(item["note"], index[(item["from"], item["to"])]["note"], item)
        self.assertEqual(self.payload["generatedBy"], "analysis/build_historical_continuity.py")

    def test_chains_only_use_displayed_edges(self):
        """链里相邻两点必须是一条上屏的边；链的等级取最弱一环。"""
        index = {(item["from"], item["to"]): item for item in self.pairs}
        for chain in self.payload["chains"]:
            ids = chain["ids"]
            self.assertGreaterEqual(len(ids), 2, chain)
            grades = []
            for left, right in zip(ids, ids[1:]):
                self.assertIn((left, right), self.shown, chain)
                grades.append(index[(left, right)]["grade"])
            self.assertEqual(chain["grade"], "A" if all(item == "A" for item in grades) else "B", chain)
            self.assertIn(chain["grade"], ("A", "B"), chain)

    def test_recomputed_overlap_matches_source(self):
        """等积投影重算的重叠与源文件记录一致（差值不超过 3 个百分点）。"""
        shapes = builder.load_json(builder.SHAPES_JSON)
        recomputed, warnings = builder.recompute_overlaps(self.source, shapes)
        self.assertEqual(warnings, [])
        self.assertEqual(len(recomputed), len(self.pairs))
        for item in self.pairs:
            from_pct, to_pct = recomputed[(item["from"], item["to"])]
            self.assertLessEqual(abs(from_pct - item["overlapFromPct"]), builder.DRIFT_LIMIT, item)
            self.assertLessEqual(abs(to_pct - item["overlapToPct"]), builder.DRIFT_LIMIT, item)

    # ---------- 生成器与页面 ----------

    def test_generator_output_matches_file(self):
        """仓库里的 data/historical-continuity.js 就是生成器的输出。"""
        expected = builder.render(builder.build(self.source))
        self.assertEqual(builder.OUT_JS.read_text(encoding="utf-8"), expected)

    def test_check_mode_passes(self):
        """python analysis/build_historical_continuity.py --check 通过。"""
        buffer = io.StringIO()
        with contextlib.redirect_stdout(buffer):
            code = builder.main(["--check"])
        self.assertEqual(code, 0, buffer.getvalue())

    def test_validators_are_clean(self):
        """源文件与产物都过得了生成器自己的校验。"""
        shapes = builder.load_json(builder.SHAPES_JSON)
        self.assertEqual(builder.validate_source(self.source, self.atlas, self.periods, self.years, shapes), [])
        self.assertEqual(builder.validate_payload(self.payload, self.source), [])

    def test_copy_keys_registered(self):
        """新增文案键在 data/site-copy.json 里，也在后台的文案键位表里。"""
        sys.path.insert(0, str(REPO / "server"))
        from app import copy_schema

        copy = load_json("site-copy.json")
        for key in COPY_KEYS:
            self.assertIn(key, copy_schema.SITE_KEYS, key)
            self.assertEqual(copy_schema.key_label(key), key)
            node = copy
            for part in key.split("."):
                node = node[part]
            self.assertIsInstance(node, str, key)
            self.assertTrue(node, key)
        self.assertEqual(copy["map"]["continuityLabel"], "承袭关系")
        self.assertEqual(copy["map"]["continuityGradeStrong"], "承袭关系强")
        self.assertEqual(copy["map"]["continuityGradeMid"], "承袭关系中")
        self.assertEqual(copy["map"]["continuityGradeWeak"], "承袭关系弱")

    def test_map_js_wires_the_row(self):
        """map.js 认这张表：index.html 先加载它，气泡里另起一行「承袭关系」，承袭链原样不动。"""
        self.assertIn("data/historical-continuity.js", (REPO / "index.html").read_text(encoding="utf-8"))
        source = (REPO / "map.js").read_text(encoding="utf-8")
        self.assertIn("window.ATLAS_CONTINUITY", source)
        self.assertIn("appendContinuityRow", source)
        self.assertIn('copyText("map.continuityLabel", "承袭关系")', source)
        self.assertIn('copyText("map.continuityGradeStrong", "承袭关系强")', source)
        self.assertIn('copyText("map.continuityGradeMid", "承袭关系中")', source)
        # 现有的「承袭」行（lineage 链）一个字都不动。
        self.assertIn('copyText("map.lineageLabel", "承袭")', source)
        self.assertIn("const chain = lineageChains.get(record.id);", source)


if __name__ == "__main__":
    unittest.main()
