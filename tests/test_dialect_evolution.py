"""跨期联合估计与演化识别（第三步）的回归测试。

只读产物与构建脚本，不修改任何既有文件。核心断言：

* 真实数据里「同一地点、同一特征键、两侧都有直接观察」的配对为 0，
  因此不得输出任何 持续／可能延续／分化／趋同／融合／可能替代 结论；
* 缺载期一律「未知」，不得填推测延续；
* 推测值（inferred=true）在进入配对前剔除，不参与任何比较；
* 宽泛地名／政区代理／接触带／迁徙群体不参与比较，只进 unplaced；
* 评音地域各自保留原文范围，不可互换、不可合并，且不据此判语言延续或变化；
* 近现代只作晚期参照，永远不能作比较的前期一侧，也不得给早期地区赋值；
* 时间间隔（objectTime）实际影响判定，阈值事先固定并写进 params；
* params 固定，``--check`` 幂等；脚本不读旧图或现代归属文件。
"""
import json
import os
import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))
import build_dialect_evolution as evo  # noqa: E402

FORBIDDEN_IN_SOURCE = [
    "atlas-data.js",
    "dialect-atlas.js",
    "dialect-ranges.geojson",
    "county-geometry.json",
    "historical-periods.js",
    "historical-years.js",
    "historical-labels.js",
    "historical-modern-links.js",
    "historical-modern-probs.js",
    "historical-continuity-source.json",
    "historical-comparison.json",
    "historical-region-shapes.json",
    "historical-region-counties.json",
    "historical-redraw-units.json",
    "historical-lexicon.json",
    "historical-lexicon-points.json",
    "historical-tracks.json",
    "historical-dates.json",
    "survey-corpus-ext.json",
    "survey-coverage.json",
    "survey-supplement.json",
]
NON_PLACE_LEVELS = {"宽泛地名", "政区代理", "接触带", "迁徙群体"}
CONCLUSIVE_VERDICTS = ["持续", "可能延续", "分化", "趋同", "融合", "可能替代"]


# ---------------------------------------------------------------------------
# 合成夹具（真实数据永远触发不到的规则，用夹具触发）
# ---------------------------------------------------------------------------


def make_period(period_id, name, year_start, year_end):
    return {
        "id": period_id,
        "name": name,
        "yearStart": year_start,
        "yearEnd": year_end,
        "years": f"{year_start}–{year_end}",
        "eraId": None,
        "eraName": None,
    }


def make_position(label="测试城", lat=30.0, lon=120.0, uncertain=False):
    return {
        "kind": "城址点",
        "label": label,
        "lat": lat,
        "lon": lon,
        "precision": "县级",
        "basis": "测试夹具",
        "uncertain": uncertain,
    }


def make_unit(unit_id, designation, level="城邑", positions=None, cells=None, designation_raw=None):
    return {
        "id": unit_id,
        "designation": designation,
        "level": level,
        "isPlace": level == "城邑",
        "broadPlaceName": level == "宽泛地名",
        "designationRaw": designation_raw if designation_raw is not None else [designation],
        "editorialGloss": [],
        "nameVariants": [],
        "advisories": [],
        "positions": [make_position(label=designation)] if positions is None else positions,
        "cells": cells or {},
        "recordIds": [],
        "identityRisk": [],
    }


def make_observation(
    obs_id,
    unit_id,
    period_id,
    *,
    feature_type="词汇",
    sense=None,
    value=None,
    register="口语",
    material_id=None,
    chain_ids=None,
    object_time=None,
    attestation_time=None,
    citation_time=None,
    inferred=None,
    evidence_role="证据",
    place_name="测试城",
    place_name_upstream=None,
    citation=None,
    variants=None,
    ipa=None,
    record_id=None,
):
    observation = {
        "id": obs_id,
        "evidenceKind": "词例",
        "evidenceRole": evidence_role,
        "origin": {"table": "test-fixture", "id": obs_id},
        "unitIds": [unit_id] if isinstance(unit_id, str) else list(unit_id),
        "periodId": period_id,
        "periodBasis": "测试夹具",
        "recordId": record_id,
        "recordPeriodId": period_id,
        "chainIds": list(chain_ids or []),
        "passageId": None,
        "placeName": place_name,
        "placeNameUpstream": place_name_upstream,
        "speaker": None,
        "speakerKind": None,
        "register": register,
        "featureType": feature_type,
        "sense": sense,
        "value": value,
        "variants": list(variants or []),
        "ipa": ipa,
        "objectTime": object_time,
        "attestationTime": attestation_time,
        "citationTime": citation_time,
        "citation": citation,
        "uncertainty": [],
        "materialId": material_id,
    }
    if inferred is not None:
        observation["inferred"] = inferred
    return observation


def make_source(periods, units, observations):
    return {
        "periods": periods,
        "units": units,
        "observations": observations,
        "materials": [],
        "passages": [],
        "records": [],
    }


def build_synthetic(periods, units, observations):
    return evo.build(source=make_source(periods, units, observations), areas_node_union=set())


def time_block(year_start, year_end, label="测试"):
    return {"label": label, "yearStart": year_start, "yearEnd": year_end, "precision": "year"}


CITY_ID = "unit:城邑:测试城"
P1 = make_period("p1", "甲期", 1000, 1100)
P2_NEAR = make_period("p2", "乙期", 1150, 1250)
P2_FAR = make_period("p2", "乙期", 1400, 1500)
PM = make_period("modern", "近现代", 1900, 2000)
CITY_UNIT = make_unit(CITY_ID, "测试城")


def two_key_observations(from_time, to_time, *, same=True, from_chain="chain:甲书", to_chain="chain:乙书"):
    """同一地点、两期、两个共同特征键。"""
    observations = []
    pairs = [("甲项", "A", "B"), ("乙项", "C", "D")]
    for index, (sense, from_value, to_value) in enumerate(pairs, start=1):
        observations.append(
            make_observation(
                f"obs:from:{index}",
                CITY_ID,
                "p1",
                sense=sense,
                value=from_value,
                material_id=f"m:from:{index}",
                chain_ids=[from_chain],
                object_time=from_time,
            )
        )
        observations.append(
            make_observation(
                f"obs:to:{index}",
                CITY_ID,
                "p2",
                sense=sense,
                value=from_value if same else to_value,
                material_id=f"m:to:{index}",
                chain_ids=[to_chain],
                object_time=to_time,
            )
        )
    return observations


# ---------------------------------------------------------------------------
# 真实数据
# ---------------------------------------------------------------------------


class RealDataTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = evo.TARGET.read_text(encoding="utf-8")
        cls.data = json.loads(cls.text)
        cls.stats = cls.data["stats"]
        cls.places = cls.data["places"]
        cls.regions = cls.data["regions"]
        cls.unplaced = cls.data["unplaced"]

    def test_top_level_shape(self):
        for key in (
            "version",
            "generatedBy",
            "inputs",
            "params",
            "periods",
            "places",
            "regions",
            "unplaced",
            "themes",
            "stats",
        ):
            self.assertIn(key, self.data)
        self.assertEqual(self.data["generatedBy"], "analysis/build_dialect_evolution.py")
        self.assertEqual(len(self.data["periods"]), 11)

    def test_no_cross_period_same_key_pair_exists(self):
        self.assertEqual(self.stats["crossPeriodSharedKeyPairs"], 0)
        self.assertEqual(self.stats["comparisons"], 0)
        self.assertEqual(self.stats["crossPeriodGroups"], 0)
        for place in self.places:
            self.assertEqual(place["comparisons"], [])
            self.assertEqual(place["crossPeriodGroups"], [])

    def test_no_continuity_or_divergence_verdict_anywhere(self):
        for place in self.places:
            self.assertEqual(
                place["verdict"],
                evo.VERDICT_UNDETERMINED,
                f"{place['unitId']} 不应有任何延续／分化结论",
            )
            self.assertEqual(place["verdictReasonKind"], "noSharedKey")
        for name in CONCLUSIVE_VERDICTS:
            self.assertEqual(self.stats["verdictCounts"][name], 0, f"{name} 计数必须为 0")
        self.assertEqual(
            self.stats["verdictCounts"][evo.VERDICT_UNDETERMINED], self.stats["places"]
        )

    def test_judgeable_coverage_is_zero(self):
        coverage = self.stats["judgeableCoverage"]
        self.assertEqual(coverage["judgeable"], 0)
        self.assertEqual(coverage["total"], self.stats["places"])
        self.assertEqual(coverage["ratio"], 0.0)

    def test_same_place_two_periods_is_coverage_not_continuity(self):
        multi = self.stats["shortfall"]["placesWithMultiPeriodEvidence"]
        self.assertEqual(len(multi), 3)
        for item in multi:
            self.assertGreater(len(item["periodIds"]), 1)
            self.assertEqual(item["crossPeriodGroups"], 0)
            self.assertEqual(item["verdict"], evo.VERDICT_UNDETERMINED)
        for place in self.places:
            if len(place["languageEvidencePeriodIds"]) > 1:
                self.assertIn("文献覆盖", place["verdictBasis"])
                self.assertNotIn("延续", place["verdictBasis"].split("只是文献覆盖")[0])

    def test_every_gap_is_unknown(self):
        statuses = set()
        for place in self.places:
            for gap in place["gaps"]:
                statuses.add(gap["status"])
                self.assertEqual(gap["status"], evo.GAP_STATUS)
                self.assertEqual(gap["status"], "未知")
                self.assertIn(gap["kind"], ("leading", "interior", "trailing", "noEvidenceAtAll"))
        self.assertEqual(statuses, {"未知"})
        self.assertEqual(set(self.stats["gapStatusCounts"]), {"未知"})
        self.assertEqual(self.stats["interiorGaps"], 10)

    def test_coverage_and_continuity_are_separate_fields(self):
        for place in self.places:
            for key in (
                "attestedPeriods",
                "recordOnlyPeriods",
                "earliestAttestation",
                "latestAttestation",
                "gaps",
                "comparisons",
                "crossPeriodGroups",
                "verdict",
            ):
                self.assertIn(key, place)
            if place["earliestAttestation"] is not None:
                self.assertEqual(place["earliestAttestation"]["basis"], "objectTime")
                self.assertIn("不说明语言延续", place["earliestAttestation"]["note"])
            if place["attestationSpan"] is not None:
                self.assertIn("不是语言延续区间", place["attestationSpan"]["note"])

    def test_no_inferred_value_in_product(self):
        self.assertEqual(self.stats["inferredObservations"], 0)
        self.assertEqual(self.stats["inferredValues"], 0)
        self.assertNotIn('"inferred":true', self.text)
        self.assertNotIn('"inferred": true', self.text)

    def test_places_are_city_level_only(self):
        self.assertEqual(len(self.places), 94)
        for place in self.places:
            self.assertEqual(place["level"], "城邑")
            self.assertIs(place["representativePoint"]["uncertain"], False)

    def test_node_cross_check_against_step_two(self):
        cross = self.stats["nodeCrossCheck"]
        self.assertEqual(cross["thisStepPlaceNodes"], 94)
        self.assertEqual(cross["dialectAreasNodeUnion"], 93)
        self.assertEqual(cross["difference"], ["unit:城邑:杭州江干"])

    def test_unplaced_rows_never_take_part_in_comparison(self):
        self.assertEqual(self.stats["unplaced"]["rows"], 298)
        self.assertEqual(
            self.stats["unplaced"]["byLevel"],
            {"城邑": 4, "宽泛地名": 120, "接触带": 28, "政区代理": 134, "迁徙群体": 12},
        )
        place_ids = {place["unitId"] for place in self.places}
        for row in self.unplaced:
            self.assertNotIn(row["unitId"], place_ids)
            self.assertEqual(row["note"], "位置不明，不参与比较。")
            self.assertEqual(row["crossPeriodPairsConsidered"], 0)
            self.assertEqual(row["verdict"], "不参与比较")
            self.assertTrue(row["reason"])

    def test_broad_place_names_are_not_place_nodes(self):
        levels = {place["level"] for place in self.places}
        self.assertEqual(levels, {"城邑"})
        for row in self.unplaced:
            if row["level"] in NON_PLACE_LEVELS:
                self.assertNotIn("comparisons", row)
                self.assertNotIn("crossPeriodGroups", row)

    def test_commentary_regions_are_not_interchangeable(self):
        by_id = {region["unitId"]: region for region in self.regions}
        self.assertEqual(len(self.regions), 30)
        for region in self.regions:
            self.assertEqual(region["crossPeriodTracking"]["verdict"], evo.REGION_VERDICT)
            self.assertNotIn(region["crossPeriodTracking"]["verdict"], evo.ALL_VERDICTS)
            self.assertIn("originalScope", region)
            self.assertIn("interchangeability", region)
            self.assertIn("不可互换", region["interchangeability"]["note"])
            self.assertNotIn("comparisons", region)

        # 吴楚 / 吴 / 两浙路 / 蜀 / 梁益 各自是独立条目，原文范围逐条保留。
        for unit_id in (
            "unit:宽泛地名:吴楚",
            "unit:宽泛地名:吴",
            "unit:宽泛地名:蜀",
            "unit:宽泛地名:梁益",
            "unit:政区代理:吴地",
        ):
            self.assertIn(unit_id, by_id)

        self.assertIn("吳楚", by_id["unit:宽泛地名:吴楚"]["originalScope"]["upstreamScopes"])
        self.assertNotIn("吳", by_id["unit:宽泛地名:吴楚"]["originalScope"]["upstreamScopes"])
        self.assertIn("吳", by_id["unit:宽泛地名:吴"]["originalScope"]["upstreamScopes"])
        self.assertNotIn("吳楚", by_id["unit:宽泛地名:吴"]["originalScope"]["upstreamScopes"])
        self.assertEqual(by_id["unit:宽泛地名:梁益"]["originalScope"]["upstreamScopes"], ["梁益"])
        self.assertEqual(by_id["unit:宽泛地名:蜀"]["originalScope"]["upstreamScopes"], ["漢上／蜀"])
        # 两浙路只能出现在记录定名里，不得被当成原文范围与「吴」合并。
        self.assertEqual(by_id["unit:政区代理:吴地"]["originalScope"]["upstreamScopes"], ["吳人"])
        self.assertIn("两浙路（吴地）", by_id["unit:政区代理:吴地"]["originalScope"]["recordPlaceNames"])

        # 一条评音同时提到两片地域时，不得把整条归到其中一片。
        self.assertEqual(by_id["unit:宽泛地名:关中"]["interchangeability"]["groups"], [])
        # 「吴楚」不得被当成同时等于「吴」：命中成员只保留最长的那个。
        self.assertEqual(
            by_id["unit:宽泛地名:吴楚"]["interchangeability"]["groups"][0]["matchedMembers"],
            ["吴楚"],
        )
        self.assertEqual(
            by_id["unit:宽泛地名:吴"]["interchangeability"]["groups"][0]["matchedMembers"],
            ["吴"],
        )
        self.assertEqual(
            by_id["unit:宽泛地名:蜀地"]["interchangeability"]["groups"][0]["matchedMembers"],
            ["蜀地"],
        )

    def test_commentary_regions_are_tracked_but_never_judged(self):
        multi = self.stats["regionsWithMultiPeriodMentions"]
        self.assertEqual(len(multi), 2)
        for item in multi:
            self.assertGreater(len(item["periodsMentioned"]), 1)
        self.assertEqual(self.stats["commentaryObservations"], 50)
        self.assertEqual(self.stats["commentaryMentions"], 53)
        for region in self.regions:
            for mention in region["mentions"]:
                self.assertIn("不据此判断语言延续或变化", mention["note"])

    def test_modern_period_is_empty_and_never_a_from_side(self):
        self.assertEqual(self.stats["modernPeriod"]["observations"], 0)
        self.assertEqual(self.stats["modernPeriod"]["records"], 0)
        for place in self.places:
            for group in place["crossPeriodGroups"]:
                self.assertNotEqual(group["fromPeriodId"], evo.MODERN_PERIOD_ID)
            for entry in place["comparisons"]:
                self.assertNotEqual(entry["fromPeriodId"], evo.MODERN_PERIOD_ID)

    def test_evidence_without_sense_and_value_is_counted(self):
        block = self.stats["evidenceWithoutSenseAndValue"]
        self.assertEqual(block["count"], 107)
        self.assertEqual(sum(block["byPeriod"].values()), 107)
        self.assertEqual(block["byPeriod"]["modern"], 0)

    def test_themes_never_affect_verdicts(self):
        by_id = {theme["themeId"]: theme for theme in self.data["themes"]}
        self.assertEqual(set(by_id), {"bashu", "wu"})
        for theme in self.data["themes"]:
            self.assertFalse(theme["affectsVerdict"])
            self.assertEqual(theme["crossPeriodSharedKeyPairs"], 0)
            for node in theme["placeNodes"]:
                self.assertEqual(node["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(by_id["bashu"]["name"], "巴蜀")
        self.assertEqual(by_id["wu"]["name"], "吴地")

    def test_params_are_written_into_the_product(self):
        params = self.data["params"]
        self.assertEqual(params["nodeLevel"], "城邑")
        self.assertEqual(params["matrixFeatureTypes"], ["词汇", "语音对应", "语法"])
        self.assertEqual(params["matrixRegisters"], ["口语", "读书音"])
        self.assertEqual(params["minSharedKeys"], 2)
        self.assertEqual(params["maxContinuityGapYears"], 200)
        self.assertEqual(params["gapStatus"], "未知")
        self.assertEqual(params["modernPeriodId"], "modern")
        self.assertEqual(params["verdicts"], evo.ALL_VERDICTS)
        self.assertEqual(set(params["unreachableVerdicts"]), {"趋同", "融合", "可能替代"})
        self.assertIn("200", params["rules"]["time"])
        self.assertIn("未知", params["rules"]["gap"])
        self.assertIn("inferred", params["rules"]["inferred"])

    def test_verdict_vocabulary_is_complete(self):
        self.assertEqual(
            evo.ALL_VERDICTS,
            ["持续", "可能延续", "分化", "趋同", "融合", "可能替代", "暂时无法判断"],
        )
        self.assertEqual(set(self.stats["verdictCounts"]), set(evo.ALL_VERDICTS))

    def test_rebuild_is_byte_identical_to_committed_product(self):
        self.assertEqual(evo.serialize(evo.build()), self.text)
        self.assertEqual(evo.serialize(evo.build()), evo.serialize(evo.build()))

    def test_check_mode_passes(self):
        env = dict(os.environ)
        env["PYTHONIOENCODING"] = "utf-8"
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "build_dialect_evolution.py"), "--check"],
            cwd=str(ROOT),
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("一致", result.stdout)


# ---------------------------------------------------------------------------
# 脚本来源
# ---------------------------------------------------------------------------


class ScriptSourceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.source = (ROOT / "analysis" / "build_dialect_evolution.py").read_text(encoding="utf-8")

    def test_script_does_not_reference_legacy_atlas_or_modern_attribution(self):
        for token in FORBIDDEN_IN_SOURCE:
            self.assertNotIn(token, self.source, f"构建脚本不应出现 {token}")

    def test_script_only_reads_the_two_allowed_inputs(self):
        self.assertEqual(evo.SOURCE.name, "feature-evidence.json")
        self.assertEqual(evo.AREAS.name, "dialect-areas.json")
        self.assertEqual(evo.TARGET.name, "dialect-evolution.json")

    def test_build_reads_only_the_evidence_table_and_step_two_nodes(self):
        recorded = []
        original = Path.read_text

        def spy(self, *args, **kwargs):
            recorded.append(Path(self).name)
            return original(self, *args, **kwargs)

        with mock.patch.object(Path, "read_text", spy):
            evo.build()
        self.assertTrue(recorded)
        self.assertEqual(set(recorded), {"feature-evidence.json", "dialect-areas.json"})


# ---------------------------------------------------------------------------
# 跨期配对与判定（合成夹具）
# ---------------------------------------------------------------------------


class CrossPeriodVerdictTest(unittest.TestCase):
    def _model(self, periods, observations, units=None):
        return build_synthetic(periods, units or [CITY_UNIT], observations)

    def test_same_keys_same_values_within_threshold_is_continuity(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=True
        )
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(len(place["crossPeriodGroups"]), 1)
        group = place["crossPeriodGroups"][0]
        self.assertEqual(group["independentKeys"], 2)
        self.assertEqual(group["same"], 2)
        self.assertEqual(group["yearGap"], 200)
        self.assertTrue(group["withinThreshold"])
        self.assertEqual(group["verdict"], evo.VERDICT_CONTINUITY)
        self.assertEqual(place["verdict"], evo.VERDICT_CONTINUITY)
        self.assertEqual(len(place["comparisons"]), 2)
        for entry in place["comparisons"]:
            self.assertEqual(entry["pairStatus"], "同值")
            self.assertEqual(entry["verdict"], evo.VERDICT_CONTINUITY)
            self.assertEqual(entry["gap"]["basis"], "objectTime")
        self.assertEqual(model["stats"]["verdictCounts"]["持续"], 1)
        self.assertEqual(model["stats"]["judgeableCoverage"]["judgeable"], 1)

    def test_same_values_over_threshold_is_only_possible_continuity(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1400, 1450), same=True
        )
        model = self._model([P1, P2_FAR, PM], observations)
        group = model["places"][0]["crossPeriodGroups"][0]
        self.assertEqual(group["yearGap"], 450)
        self.assertFalse(group["withinThreshold"])
        self.assertEqual(group["verdict"], evo.VERDICT_POSSIBLE_CONTINUITY)
        self.assertIn("可能延续", group["gapEffect"])

    def test_different_values_within_threshold_is_divergence(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=False
        )
        model = self._model([P1, P2_NEAR, PM], observations)
        group = model["places"][0]["crossPeriodGroups"][0]
        self.assertEqual(group["same"], 0)
        self.assertEqual(group["verdict"], evo.VERDICT_DIVERGENCE)
        for entry in model["places"][0]["comparisons"]:
            self.assertEqual(entry["pairStatus"], "异值")

    def test_different_values_over_threshold_stays_undetermined(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1400, 1450), same=False
        )
        model = self._model([P1, P2_FAR, PM], observations)
        group = model["places"][0]["crossPeriodGroups"][0]
        self.assertEqual(group["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(group["reasonKind"], "gapOverThresholdForChange")
        self.assertEqual(model["places"][0]["verdict"], evo.VERDICT_UNDETERMINED)

    def test_time_gap_actually_changes_the_verdict(self):
        near = self._model(
            [P1, P2_NEAR, PM],
            two_key_observations(time_block(1000, 1050), time_block(1150, 1200), same=True),
        )
        far = self._model(
            [P1, P2_FAR, PM],
            two_key_observations(time_block(1000, 1050), time_block(1400, 1450), same=True),
        )
        self.assertEqual(near["places"][0]["verdict"], evo.VERDICT_CONTINUITY)
        self.assertEqual(far["places"][0]["verdict"], evo.VERDICT_POSSIBLE_CONTINUITY)

    def test_attestation_and_citation_time_do_not_drive_the_verdict(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=True
        )
        for observation in observations:
            if observation["periodId"] == "p1":
                observation["attestationTime"] = time_block(1000, 1010)
                observation["citationTime"] = time_block(1000, 1010)
            else:
                observation["attestationTime"] = time_block(1900, 1990)
                observation["citationTime"] = time_block(1900, 1990)
        model = self._model([P1, P2_NEAR, PM], observations)
        group = model["places"][0]["crossPeriodGroups"][0]
        self.assertEqual(group["verdict"], evo.VERDICT_CONTINUITY)
        gap = model["places"][0]["comparisons"][0]["gap"]
        self.assertEqual(gap["basis"], "objectTime")
        self.assertEqual(gap["attestationTime"]["max"], 990)

    def test_single_shared_key_never_yields_a_conclusion(self):
        observations = [
            make_observation(
                "obs:from:1",
                CITY_ID,
                "p1",
                sense="甲项",
                value="A",
                material_id="m:from:1",
                chain_ids=["chain:甲书"],
                object_time=time_block(1000, 1050),
            ),
            make_observation(
                "obs:to:1",
                CITY_ID,
                "p2",
                sense="甲项",
                value="A",
                material_id="m:to:1",
                chain_ids=["chain:乙书"],
                object_time=time_block(1150, 1200),
            ),
        ]
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(len(place["comparisons"]), 1)
        group = place["crossPeriodGroups"][0]
        self.assertEqual(group["independentKeys"], 1)
        self.assertEqual(group["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(group["reasonKind"], "insufficientSharedKeys")
        self.assertEqual(place["comparisons"][0]["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(model["stats"]["judgeableCoverage"]["judgeable"], 0)

    def test_same_source_family_reprint_is_not_two_independent_observations(self):
        observations = two_key_observations(
            time_block(1000, 1050),
            time_block(1150, 1200),
            same=True,
            from_chain="chain:同一部书",
            to_chain="chain:同一部书",
        )
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        group = place["crossPeriodGroups"][0]
        self.assertEqual(group["independentKeys"], 0)
        self.assertEqual(group["sameSourceKeys"], 2)
        self.assertEqual(group["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(group["reasonKind"], "noIndependentSharedKey")
        for entry in place["comparisons"]:
            self.assertEqual(entry["pairStatus"], "同源不计入")
            self.assertTrue(entry["sharedSourceTokens"])

    def test_no_shared_key_yields_no_conclusion_at_all(self):
        observations = [
            make_observation(
                "obs:from:1",
                CITY_ID,
                "p1",
                sense="甲项",
                value="A",
                material_id="m:from:1",
                chain_ids=["chain:甲书"],
                object_time=time_block(1000, 1050),
            ),
            make_observation(
                "obs:to:1",
                CITY_ID,
                "p2",
                sense="乙项",
                value="C",
                material_id="m:to:1",
                chain_ids=["chain:乙书"],
                object_time=time_block(1150, 1200),
            ),
        ]
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(place["comparisons"], [])
        self.assertEqual(place["crossPeriodGroups"], [])
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(place["verdictReasonKind"], "noSharedKey")
        self.assertIn("文献覆盖", place["verdictBasis"])
        self.assertEqual(model["stats"]["crossPeriodSharedKeyPairs"], 0)

    def test_conflicting_key_is_dropped_from_comparison(self):
        observations = [
            make_observation(
                "obs:from:1",
                CITY_ID,
                "p1",
                sense="甲项",
                value="A",
                material_id="m:from:1",
                chain_ids=["chain:甲书"],
                object_time=time_block(1000, 1050),
            ),
            make_observation(
                "obs:from:2",
                CITY_ID,
                "p1",
                sense="甲项",
                value="A2",
                material_id="m:from:2",
                chain_ids=["chain:丙书"],
                object_time=time_block(1000, 1050),
            ),
            make_observation(
                "obs:to:1",
                CITY_ID,
                "p2",
                sense="甲项",
                value="A",
                material_id="m:to:1",
                chain_ids=["chain:乙书"],
                object_time=time_block(1150, 1200),
            ),
        ]
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(len(place["conflicts"]), 1)
        self.assertEqual(place["comparisons"], [])
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        entry = place["attestedPeriods"][0]
        self.assertEqual(entry["comparableKeys"], 0)
        self.assertEqual(len(entry["conflictedKeys"]), 1)
        self.assertTrue(any(item["kind"] == "本期存在冲突键" for item in place["advisories"]))

    def test_inferred_observations_never_take_part_in_comparison(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=True
        )
        for observation in observations:
            if observation["periodId"] == "p2":
                observation["inferred"] = True
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(place["comparisons"], [])
        self.assertEqual(place["crossPeriodGroups"], [])
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(place["languageEvidencePeriodIds"], ["p1"])
        self.assertEqual(model["stats"]["inferredObservations"], 2)
        self.assertEqual(model["stats"]["inferredValues"], 2)
        self.assertTrue(any(item["kind"] == "含推断值" for item in place["advisories"]))
        self.assertNotIn('"inferred": true', json.dumps(model, ensure_ascii=False))

    def test_modern_is_never_the_earlier_side(self):
        periods = [P1, PM, P2_NEAR]  # 近现代故意放在中间，检验前期一侧的禁令。
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=True
        )
        modern_observation = make_observation(
            "obs:modern:1",
            CITY_ID,
            "modern",
            sense="甲项",
            value="A",
            material_id="m:modern:1",
            chain_ids=["chain:现代调查"],
            object_time=time_block(1950, 1990),
        )
        observations.append(modern_observation)
        model = self._model(periods, observations)
        place = model["places"][0]
        from_ids = {group["fromPeriodId"] for group in place["crossPeriodGroups"]}
        self.assertNotIn("modern", from_ids)
        self.assertEqual(from_ids, {"p1"})
        late = [group for group in place["crossPeriodGroups"] if group["toPeriodId"] == "modern"]
        self.assertEqual(len(late), 1)
        self.assertTrue(late[0]["lateReference"])
        for entry in place["comparisons"]:
            self.assertNotEqual(entry["fromPeriodId"], "modern")
            self.assertNotIn("obs:modern:1", entry["from"]["observationIds"])
        # 现代观察不得给早期赋值：甲期条目里只有甲期自己的观察数。
        early = [item for item in place["attestedPeriods"] if item["periodId"] == "p1"][0]
        self.assertEqual(early["observations"], 2)
        self.assertEqual(model["stats"]["modernPeriod"]["observations"], 1)

    def test_modern_only_place_gets_no_early_value(self):
        observations = [
            make_observation(
                "obs:modern:1",
                CITY_ID,
                "modern",
                sense="甲项",
                value="A",
                material_id="m:modern:1",
                chain_ids=["chain:现代调查"],
                object_time=time_block(1950, 1990),
            )
        ]
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(place["comparisons"], [])
        self.assertEqual(place["languageEvidencePeriodIds"], ["modern"])
        for gap in place["gaps"]:
            self.assertEqual(gap["status"], "未知")
            self.assertEqual(gap["kind"], "leading")

    def test_broad_place_name_never_takes_part_in_comparison(self):
        broad_id = "unit:宽泛地名:吴楚"
        broad_unit = make_unit(broad_id, "吴楚", level="宽泛地名", positions=[])
        observations = [
            make_observation(
                "obs:broad:from",
                broad_id,
                "p1",
                sense="甲项",
                value="A",
                material_id="m:broad:from",
                chain_ids=["chain:甲书"],
                object_time=time_block(1000, 1050),
            ),
            make_observation(
                "obs:broad:to",
                broad_id,
                "p2",
                sense="甲项",
                value="A",
                material_id="m:broad:to",
                chain_ids=["chain:乙书"],
                object_time=time_block(1150, 1200),
            ),
        ]
        model = self._model([P1, P2_NEAR, PM], observations, units=[CITY_UNIT, broad_unit])
        self.assertEqual(len(model["places"]), 1)
        self.assertNotIn(broad_id, {place["unitId"] for place in model["places"]})
        self.assertEqual(model["stats"]["crossPeriodSharedKeyPairs"], 0)
        row = [item for item in model["unplaced"] if item["unitId"] == broad_id][0]
        self.assertEqual(row["note"], "位置不明，不参与比较。")
        self.assertEqual(row["crossPeriodPairsConsidered"], 0)
        self.assertEqual(row["verdict"], "不参与比较")
        self.assertEqual([item["periodId"] for item in row["periods"]], ["p1", "p2"])

    def test_city_with_only_uncertain_points_is_not_a_place_node(self):
        shaky_id = "unit:城邑:示意城"
        shaky_unit = make_unit(
            shaky_id,
            "示意城",
            positions=[make_position(label="示意城", uncertain=True)],
        )
        model = self._model([P1, P2_NEAR, PM], [], units=[CITY_UNIT, shaky_unit])
        self.assertEqual({place["unitId"] for place in model["places"]}, {CITY_ID})
        row = [item for item in model["unplaced"] if item["unitId"] == shaky_id][0]
        self.assertIn("uncertain", row["reason"])
        self.assertEqual(row["verdict"], "不参与比较")

    def test_commentary_never_creates_a_comparison(self):
        observations = []
        for period_id, chain in (("p1", "chain:甲书"), ("p2", "chain:乙书")):
            observations.append(
                make_observation(
                    f"obs:comment:{period_id}",
                    CITY_ID,
                    period_id,
                    feature_type="作者评音",
                    register="评音",
                    sense="甲项",
                    value="A",
                    material_id=f"m:comment:{period_id}",
                    chain_ids=[chain],
                    object_time=time_block(1000, 1050)
                    if period_id == "p1"
                    else time_block(1150, 1200),
                )
            )
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(place["comparisons"], [])
        self.assertEqual(place["crossPeriodGroups"], [])
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        region = [item for item in model["regions"] if item["unitId"] == CITY_ID][0]
        self.assertTrue(region["isPlaceNode"])
        self.assertEqual(region["crossPeriodTracking"]["verdict"], evo.REGION_VERDICT)
        self.assertEqual(region["periodsMentioned"], ["p1", "p2"])

    def test_commentary_scopes_are_kept_separate(self):
        wu_chu_id = "unit:宽泛地名:吴楚"
        wu_id = "unit:宽泛地名:吴"
        units = [
            make_unit(wu_chu_id, "吴楚", level="宽泛地名", positions=[], designation_raw=["吳楚"]),
            make_unit(wu_id, "吴", level="宽泛地名", positions=[], designation_raw=["吳"]),
        ]
        observations = []
        for unit_id, upstream in ((wu_chu_id, "吳楚"), (wu_id, "吳")):
            for period_id in ("p1", "p2"):
                observations.append(
                    make_observation(
                        f"obs:{unit_id}:{period_id}",
                        unit_id,
                        period_id,
                        feature_type="作者评音",
                        register="评音",
                        sense="评音",
                        value="某音",
                        material_id=f"m:{unit_id}:{period_id}",
                        chain_ids=[f"chain:{unit_id}:{period_id}"],
                        place_name_upstream=upstream,
                        object_time=time_block(1000, 1050)
                        if period_id == "p1"
                        else time_block(1150, 1200),
                    )
                )
        model = self._model([P1, P2_NEAR, PM], observations, units=units)
        by_id = {region["unitId"]: region for region in model["regions"]}
        self.assertEqual(set(by_id), {wu_chu_id, wu_id})
        self.assertEqual(by_id[wu_chu_id]["originalScope"]["upstreamScopes"], ["吳楚"])
        self.assertEqual(by_id[wu_id]["originalScope"]["upstreamScopes"], ["吳"])
        for region in model["regions"]:
            self.assertEqual(region["crossPeriodTracking"]["verdict"], evo.REGION_VERDICT)
            self.assertEqual(len(region["interchangeability"]["groups"]), 1)
            self.assertEqual(region["interchangeability"]["groups"][0]["groupId"], "wu-scope")
            self.assertEqual(len(region["interchangeability"]["groups"][0]["matchedMembers"]), 1)
        self.assertEqual(model["stats"]["crossPeriodSharedKeyPairs"], 0)
        self.assertEqual(model["stats"]["commentaryRegions"], 2)

    def test_gaps_are_unknown_even_with_records_but_no_evidence(self):
        unit = make_unit(
            CITY_ID,
            "测试城",
            cells={"p2": {"records": ["rec:p2"], "observations": []}},
        )
        observations = [
            make_observation(
                "obs:from:1",
                CITY_ID,
                "p1",
                sense="甲项",
                value="A",
                material_id="m:from:1",
                chain_ids=["chain:甲书"],
                object_time=time_block(1000, 1050),
            )
        ]
        model = build_synthetic([P1, P2_NEAR, PM], [unit], observations)
        place = model["places"][0]
        self.assertEqual(place["languageEvidencePeriodIds"], ["p1"])
        gaps = {gap["periodId"]: gap for gap in place["gaps"]}
        self.assertEqual(set(gaps), {"p2", "modern"})
        self.assertEqual(gaps["p2"]["kind"], "trailing")
        self.assertEqual(gaps["p2"]["status"], "未知")
        self.assertEqual(gaps["p2"]["recordIds"], ["rec:p2"])
        self.assertIn("缺载不等于语言延续", gaps["p2"]["reason"])
        self.assertEqual(set(model["stats"]["gapStatusCounts"]), {"未知"})

    def test_attestation_span_reports_coverage_only(self):
        observations = two_key_observations(
            time_block(1000, 1050), time_block(1150, 1200), same=True
        )
        model = self._model([P1, P2_NEAR, PM], observations)
        place = model["places"][0]
        self.assertEqual(place["earliestAttestation"]["yearStart"], 1000)
        self.assertEqual(place["earliestAttestation"]["periodId"], "p1")
        self.assertEqual(place["latestAttestation"]["yearEnd"], 1200)
        self.assertEqual(place["latestAttestation"]["periodId"], "p2")
        self.assertEqual(place["attestationSpan"]["objectTimeYearStart"], 1000)
        self.assertEqual(place["attestationSpan"]["objectTimeYearEnd"], 1200)
        self.assertIn("不是语言延续区间", place["attestationSpan"]["note"])

    def test_place_without_any_evidence_is_undetermined(self):
        model = self._model([P1, P2_NEAR, PM], [])
        place = model["places"][0]
        self.assertEqual(place["verdict"], evo.VERDICT_UNDETERMINED)
        self.assertEqual(place["languageEvidencePeriodIds"], [])
        self.assertIsNone(place["earliestAttestation"])
        self.assertIsNone(place["latestAttestation"])
        self.assertEqual(len(place["gaps"]), 3)
        for gap in place["gaps"]:
            self.assertEqual(gap["status"], "未知")
            self.assertEqual(gap["kind"], "noEvidenceAtAll")
        self.assertEqual(model["stats"]["placesWithoutLanguageEvidence"], 1)


if __name__ == "__main__":
    unittest.main()
