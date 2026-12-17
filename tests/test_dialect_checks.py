"""第四步检验（遮书／换古地名释法／模拟资料变少／反事实测试／新旧对照）的回归测试。

只读产物与脚本，不修改任何既有文件。核心断言：

* 三份输入数据在检验前后逐字节不变；
* 遮去任何一部书（连同转引）之后都不出现「区」，也不出现任何延续／分化／趋同／融合／替代结论；
* 抽稀（把城邑级精确记录概括成宽泛地名）之后不出现迁移／消亡／替代／分化，标点变少、留白变多、未知变多；
* 旧图原样／被改／被移走三种情况下，第二步与第三步的产物逐字节相同，且运行期间从不打开旧图；
* 模拟数据必须带模拟标记，模拟产物从不写盘；
* 旧算法的轮廓不得被当成新模型的验证。
"""

import hashlib
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))

import build_dialect_areas as areas  # noqa: E402
import build_dialect_evolution as evolution  # noqa: E402
import check_dialect_areas as checks  # noqa: E402

TARGET = ROOT / "data" / "dialect-areas-checks.json"
INPUTS = [
    ROOT / "data" / "feature-evidence.json",
    ROOT / "data" / "dialect-areas.json",
    ROOT / "data" / "dialect-evolution.json",
]


def sha256_of(path: Path) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as handle:
        for chunk in iter(lambda: handle.read(1 << 20), b""):
            digest.update(chunk)
    return digest.hexdigest()


class Base(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        if not TARGET.exists():
            raise unittest.SkipTest("data/dialect-areas-checks.json 尚未生成")
        cls.artifact = json.loads(TARGET.read_text(encoding="utf-8"))
        cls.source = checks.load_inputs()
        cls.index = checks.build_book_index(cls.source)
        cls.baseline_areas, cls.baseline_evolution = checks.run_pipeline(cls.source)


class InputDisciplineTest(Base):
    def test_three_inputs_are_recorded_and_unchanged(self):
        recorded = self.artifact["inputSha256"]
        self.assertTrue(recorded["unchanged"])
        for path in INPUTS:
            self.assertEqual(recorded["before"][path.name], sha256_of(path))
            self.assertEqual(recorded["after"][path.name], sha256_of(path))

    def test_check_script_never_writes_the_three_inputs(self):
        text = (ROOT / "analysis" / "check_dialect_areas.py").read_text(encoding="utf-8")
        for name in ("EVIDENCE", "AREAS", "EVOLUTION"):
            self.assertNotIn(f"{name}.write_text", text)
            self.assertNotIn(f"{name}.write_bytes", text)
        self.assertIn('TARGET = DATA / "dialect-areas-checks.json"', text)

    def test_masking_does_not_mutate_the_source_object(self):
        before = len(self.source["observations"])
        units_before = len(self.source["units"])
        checks.masked_source(self.source, self.index, "方言")
        self.assertEqual(len(self.source["observations"]), before)
        self.assertEqual(len(self.source["units"]), units_before)

    def test_coarsening_does_not_mutate_the_source_object(self):
        before = len(self.source["observations"])
        checks.coarsen_source(self.source)
        self.assertEqual(len(self.source["observations"]), before)


class MaskBookTest(Base):
    def test_artifact_reports_no_area_and_no_continuity(self):
        mask = self.artifact["sections"]["mask"]
        self.assertFalse(mask["anyArea"])
        self.assertFalse(mask["anyContinuity"])
        self.assertEqual(mask["worst"]["areaHits"], 0)
        self.assertEqual(mask["worst"]["areas"], 0)
        self.assertEqual(mask["worst"]["areasSingleBook"], 0)
        self.assertEqual(mask["worst"]["edges"], 0)
        self.assertEqual(mask["worst"]["continuityHits"], 0)
        self.assertEqual(mask["worst"]["comparisons"], 0)
        self.assertEqual(mask["worst"]["judgeable"], 0)
        self.assertGreater(mask["runCount"], 0)
        for run in mask["runs"]:
            if "areas" in run:
                self.assertEqual(run["areaHits"], 0, run["book"])
                self.assertEqual(run["continuityHits"], 0, run["book"])
                self.assertEqual(run["areas"]["areas"], 0, run["book"])
                self.assertEqual(run["areas"]["areasSingleBook"], 0, run["book"])

    def test_artifact_records_verdict_flips_honestly(self):
        mask = self.artifact["sections"]["mask"]
        flipped_books = set(mask["booksWithFlips"])
        for run in mask["runs"]:
            if "pairDiff" not in run:
                continue
            if run["pairDiff"]["flipped"]:
                self.assertIn(run["book"], flipped_books)
            else:
                self.assertNotIn(run["book"], flipped_books)

    def test_rerun_sample_books_never_produce_area_or_continuity(self):
        for book in ("方言", "说文解字", "齐民要术", "广东新语", "老学庵笔记"):
            if book not in self.index["books"]:
                continue
            filtered, counts = checks.masked_source(self.source, self.index, book)
            self.assertGreater(counts["observations"], 0, book)
            areas_model, evolution_model = checks.run_pipeline(filtered)
            self.assertEqual(checks.area_hits(areas_model), 0, book)
            self.assertEqual(checks.continuity_hits(evolution_model), 0, book)
            for period in areas_model["periods"]:
                for cluster in period["clusters"]:
                    self.assertNotIn(cluster["status"], checks.AREA_STATUSES, book)

    def test_masking_a_book_also_removes_its_transcriptions(self):
        # 《广州记》只靠《齐民要术》转引留存：遮掉《广州记》必须连带移除这两条转引观察。
        filtered, counts = checks.masked_source(self.source, self.index, "广州记")
        self.assertGreaterEqual(counts["observations"], 2)
        removed = {item["id"] for item in self.source["observations"]} - {
            item["id"] for item in filtered["observations"]
        }
        self.assertIn("obs:rec:weijin-guangzhouji-lingwai", removed)
        self.assertIn("obs:rec:nanbei-guangzhouji-lingbei", removed)

    def test_masking_fangyan_removes_its_own_chain_and_citation(self):
        filtered, counts = checks.masked_source(self.source, self.index, "方言")
        self.assertGreaterEqual(counts["observationsByBasis"].get("chain", 0), 1)
        self.assertGreaterEqual(counts["observationsByBasis"].get("citation", 0), 1)
        self.assertNotIn(
            "obs:trk:00", {item["id"] for item in filtered["observations"]}
        )


class ThinningTest(Base):
    def test_artifact_reports_no_change_verdict(self):
        thin = self.artifact["sections"]["thin"]
        self.assertEqual(thin["areaHits"], 0)
        self.assertEqual(thin["continuityHits"], 0)
        for name, value in thin["forbiddenVerdicts"].items():
            self.assertEqual(value, 0, name)
        self.assertTrue(thin["coarsening"]["simulated"])

    def test_artifact_reports_fewer_points_more_blanks_more_unknown(self):
        delta = self.artifact["sections"]["thin"]["delta"]
        self.assertLess(delta["points"], 0)
        self.assertGreater(delta["blanks"], 0)
        self.assertGreater(delta["unknownGaps"], 0)
        self.assertEqual(delta["edges"], 0)
        self.assertEqual(delta["areas"], 0)

    def test_rerun_thinning_never_announces_change(self):
        thinned, info = checks.coarsen_source(self.source)
        self.assertTrue(info["simulated"])
        areas_model, evolution_model = checks.run_pipeline(thinned)
        self.assertEqual(checks.area_hits(areas_model), 0)
        self.assertEqual(checks.continuity_hits(evolution_model), 0)
        summary = checks.areas_summary(areas_model)
        self.assertEqual(summary["areas"], 0)
        self.assertEqual(summary["areasSingleBook"], 0)
        self.assertEqual(summary["edges"], 0)
        for name in checks.CONTINUITY_VERDICTS:
            self.assertEqual(evolution_model["stats"]["verdictCounts"][name], 0)
        base = checks.areas_summary(self.baseline_areas)
        self.assertLess(summary["points"], base["points"])
        self.assertGreater(summary["blanks"], base["blanks"])
        self.assertGreater(
            checks.unknown_count(evolution_model),
            checks.unknown_count(self.baseline_evolution),
        )


class AltGeoTest(Base):
    def test_alternative_representative_points_do_not_flip_verdicts(self):
        block = self.artifact["sections"]["altgeo"]["altRepresentativePoint"]
        self.assertGreater(block["runCount"], 0)
        self.assertFalse(block["anyArea"])
        self.assertFalse(block["anyContinuity"])
        self.assertFalse(block["anyFlip"])
        self.assertFalse(block["anyAppeared"])

    def test_luoyang_four_firm_points_spread_is_recorded(self):
        runs = [
            item
            for item in self.artifact["sections"]["altgeo"]["altRepresentativePoint"]["runs"]
            if item["unitId"] == "unit:城邑:洛阳"
        ]
        self.assertEqual(len(runs), 3)
        for run in runs:
            self.assertEqual(run["firmPointCount"], 4)
            self.assertAlmostEqual(run["maxSpreadKm"], 16.2, delta=0.1)

    def test_candidate_anchor_replacement_is_reported_as_impossible(self):
        block = self.artifact["sections"]["altgeo"]["candidateAnchor"]
        self.assertFalse(block["replaceable"])
        self.assertIn("无法替换", block["result"])
        designations = {item["designation"] for item in block["targetUnits"]}
        self.assertEqual(designations, {"临安", "洛下", "金陵", "长安"})
        for item in block["targetUnits"]:
            self.assertEqual(item["candidatePositionCount"], 0)
        for stat in block["candidatePositionStats"]:
            self.assertFalse(stat["hasCoordinates"])

    def test_merging_into_broad_names_does_not_flip_verdicts(self):
        block = self.artifact["sections"]["altgeo"]["mergeIntoBroadName"]
        self.assertGreater(block["runCount"], 0)
        self.assertFalse(block["anyArea"])
        self.assertFalse(block["anyContinuity"])
        self.assertFalse(block["anyFlip"])


class OldMapIndependenceTest(Base):
    def test_artifact_reports_byte_identical_products(self):
        block = self.artifact["sections"]["counterfactual"]["oldMapIndependence"]
        self.assertTrue(block["allByteIdentical"])
        self.assertTrue(block["oldMapNeverRead"])
        variants = {item["variant"] for item in block["variants"]}
        self.assertEqual(variants, {"present", "mutated", "absent"})
        for item in block["variants"]:
            self.assertTrue(item["areasByteIdentical"])
            self.assertTrue(item["evolutionByteIdentical"])
            self.assertFalse(item["oldMapRead"])
            self.assertEqual(item["filesWritten"], [])

    def test_rerun_with_old_map_absent_is_byte_identical(self):
        tmp = Path(tempfile.mkdtemp(prefix="dialect-checks-"))
        previous = checks.FRAGMENT_DIR
        checks.FRAGMENT_DIR = tmp
        try:
            sandbox = tmp / "sandbox"
            sandbox.mkdir(parents=True, exist_ok=True)
            areas_text, evolution_text, reads, writes = checks._sandbox_run(sandbox, "absent")
        finally:
            checks.FRAGMENT_DIR = previous
            shutil.rmtree(tmp, ignore_errors=True)
        self.assertEqual(areas_text, (ROOT / "data" / "dialect-areas.json").read_text(encoding="utf-8"))
        self.assertEqual(
            evolution_text, (ROOT / "data" / "dialect-evolution.json").read_text(encoding="utf-8")
        )
        self.assertFalse(any("historical-comparison" in item for item in reads))
        self.assertEqual(writes, [])


class SimulatedDataTest(Base):
    def test_artifact_marks_the_injection_as_simulated(self):
        block = self.artifact["sections"]["counterfactual"]["simulatedFeatureInjection"]
        self.assertTrue(block["simulated"])
        self.assertIn("模拟", block["simulatedNote"])
        self.assertIn("不得", block["prohibition"])
        self.assertIn("模拟", self.artifact["simulatedDataPolicy"])

    def test_artifact_shows_the_program_does_react_to_injected_values(self):
        block = self.artifact["sections"]["counterfactual"]["simulatedFeatureInjection"]
        checks_map = block["checks"]
        self.assertTrue(checks_map["sameValueProducesSameEdge"])
        self.assertTrue(checks_map["sameValueProducesCandidateArea"])
        self.assertTrue(checks_map["differentValueProducesDifferent"])
        self.assertTrue(checks_map["differentValueProducesNoEdge"])
        self.assertTrue(checks_map["differentValueProducesNoArea"])

    def test_real_data_still_has_no_area(self):
        # 模拟数据里出现「区」不得被误读成真实结论：真实数据仍然 0 区 0 边。
        self.assertEqual(checks.area_hits(self.baseline_areas), 0)
        self.assertEqual(checks.areas_summary(self.baseline_areas)["edges"], 0)
        self.assertEqual(self.artifact["sections"]["baseline"]["areaHits"], 0)

    def test_injected_observations_carry_the_simulation_marker(self):
        template = next(
            item
            for item in self.source["observations"]
            if item.get("periodId") == "qing"
            and item.get("evidenceRole") == "证据"
            and item.get("register") == "口语"
        )
        observation = checks._simulated_observation(
            template,
            "obs:SIMULATED:0:a",
            ["unit:城邑:东莞"],
            "模拟检验项甲",
            "模拟同值甲",
            "mat:SIMULATED-A",
            ["模拟来源甲《模拟检验》|卷1"],
            "qing",
        )
        self.assertTrue(observation["simulated"])
        self.assertIn("模拟", observation["simulatedNote"])
        self.assertIn(checks.SIMULATED_NOTE, observation["uncertainty"])
        self.assertNotEqual(observation["materialId"], template.get("materialId"))
        self.assertIsNone(observation["passageId"])


class OldNewComparisonTest(Base):
    def test_caliber_difference_is_stated(self):
        block = self.artifact["sections"]["bashuwu"]
        caliber = block["caliberDifference"]
        self.assertIn("2702", caliber["oldAlgorithm"])
        self.assertIn("共识范围", caliber["oldAlgorithm"])
        self.assertIn("验证", caliber["notAValidation"])
        self.assertTrue(
            "不得" in caliber["notAValidation"] or "不能" in caliber["notAValidation"],
            "必须明说旧算法轮廓不能当作新模型的验证",
        )

    def test_new_model_numbers_are_present_for_both_themes(self):
        new_model = self.artifact["sections"]["bashuwu"]["newModel"]
        self.assertIn("bashu", new_model)
        self.assertIn("wu", new_model)
        for theme_id in ("bashu", "wu"):
            entry = new_model[theme_id]
            self.assertGreater(entry["placeNodes"], 0)
            self.assertEqual(entry["crossPeriodSharedKeyPairs"], 0)

    def test_old_audit_status_is_recorded(self):
        audit = self.artifact["sections"]["bashuwu"]["oldModelFromAudit"]
        self.assertTrue(audit["performed"])
        self.assertEqual(audit, checks.parse_old_audit(None))
        self.assertEqual(audit["bashu"]["commonUnits"], 213)
        self.assertEqual(audit["wu"]["commonUnits"], 128)

    def test_reject_partial_old_audit(self):
        with tempfile.TemporaryDirectory() as tmp:
            report = Path(tmp) / "report.txt"
            report.write_text("只有表头\n", encoding="utf-8")
            with self.assertRaises(ValueError):
                checks.parse_old_audit(report)


class ArtifactShapeTest(Base):
    def test_top_level_shape(self):
        self.assertEqual(self.artifact["version"], 1)
        self.assertEqual(self.artifact["generatedBy"], "analysis/check_dialect_areas.py")
        for name in (
            "baseline",
            "mask",
            "altgeo",
            "thin",
            "counterfactual",
            "bashuwu",
        ):
            self.assertIn(name, self.artifact["sections"])

    def test_summary_flags(self):
        summary = self.artifact["summary"]
        self.assertTrue(summary["maskNeverProducesArea"])
        self.assertTrue(summary["maskNeverProducesContinuity"])
        self.assertTrue(summary["thinningNeverProducesChange"])
        self.assertTrue(summary["oldMapIndependent"])
        self.assertFalse(summary["candidateAnchorReplaceable"])

    def test_baseline_is_byte_identical_to_committed_products(self):
        block = self.artifact["sections"]["baseline"]["byteIdentical"]
        self.assertTrue(block["dialect-areas.json"])
        self.assertTrue(block["dialect-evolution.json"])


if __name__ == "__main__":
    unittest.main()
