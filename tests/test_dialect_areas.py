"""同期候选方言区（第二步）的回归测试。

只读产物与构建脚本，不修改任何既有文件。核心断言：

* 构建脚本不读旧图（历史对比表、旧方言图集、现代归属、共识范围、多边形）；
* 产物里没有 ``dialectName`` / ``dialectNameBasis`` / ``lineage`` / ``zones`` / ``shapes`` 这类键，
  也没有任何跨期推断字段；
* 宽泛地名／政区代理／接触带／迁徙群体不参与比较、不进任何 cluster；
* 缺失既不算同也不算异：只有 1 个共同 key 的一对，verdict 必须是「无法判断」，不建边；
* 同音变字组合并计权，只算一次；
* 每个「区」成员 >= 2、独立材料 >= 2、feature key >= 2；「标点」不带 geometry；
* 多边形包含全部成员点，且不包含任何非成员城邑点；
* 参数写在 ``params`` 里，重跑结果与已提交产物字节一致（幂等）。
"""
import json
import os
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))
import build_dialect_areas as model  # noqa: E402

FORBIDDEN_IN_SOURCE = [
    "historical-comparison.json",
    "dialect-atlas.js",
    "shapes",
    "zones",
    "consensus",
    "dialectName",
]
FORBIDDEN_KEYS = {"dialectName", "dialectNameBasis", "lineage", "zones", "shapes"}
FORBIDDEN_WORDS = ["推测", "延续", "持续", "分化", "趋同", "替代"]
NON_NODE_LEVELS = {"宽泛地名", "政区代理", "接触带", "迁徙群体"}


def make_position(lat, lon, label, uncertain=False):
    return {
        "kind": "城址点",
        "label": label,
        "lat": lat,
        "lon": lon,
        "precision": "县级",
        "basis": "测试夹具",
        "uncertain": uncertain,
    }


def make_unit(unit_id, level, positions=None, is_place=True):
    return {
        "id": unit_id,
        "designation": unit_id.split(":")[-1],
        "level": level,
        "isPlace": is_place,
        "advisories": [],
        "positions": positions or [],
    }


def make_obs(
    observation_id,
    unit_ids,
    feature_type,
    register,
    sense,
    value,
    variants=None,
    ipa=None,
    material_id="mat:test-1",
    chain_ids=None,
    period_id="xihan",
    record_period_id="xihan",
    evidence_role="证据",
):
    return {
        "id": observation_id,
        "evidenceKind": "词例",
        "evidenceRole": evidence_role,
        "unitIds": unit_ids if isinstance(unit_ids, list) else [unit_ids],
        "periodId": period_id,
        "recordPeriodId": record_period_id,
        "chainIds": chain_ids if chain_ids is not None else ["《甲书》|卷1"],
        "passageId": "psg:test",
        "placeName": "测试",
        "speaker": "测试",
        "register": register,
        "featureType": feature_type,
        "sense": sense,
        "value": value,
        "variants": variants or [],
        "ipa": ipa,
        "citation": None,
        "uncertainty": [],
        "materialId": material_id,
    }


def run_fixture(units, observations):
    units_by_id = {unit["id"]: unit for unit in units}
    nodes, _rejected = model.select_nodes(units)
    city_points = model.collect_city_points(units)
    return model.build_period(
        {"id": "xihan", "name": "西汉"},
        observations,
        units_by_id,
        nodes,
        city_points,
        {},
        {},
    )


def three_city_units():
    return [
        make_unit("unit:城邑:甲", "城邑", [make_position(30.0, 120.0, "甲")]),
        make_unit("unit:城邑:乙", "城邑", [make_position(30.5, 120.0, "乙")]),
        make_unit("unit:城邑:丙", "城邑", [make_position(30.2, 120.1, "丙")]),
        make_unit("unit:宽泛地名:江南", "宽泛地名"),
    ]


class SourceDisciplineTest(unittest.TestCase):
    """构建脚本不许把旧图和现代归属带回来。"""

    @classmethod
    def setUpClass(cls):
        cls.source = (ROOT / "analysis" / "build_dialect_areas.py").read_text(encoding="utf-8")

    def test_script_does_not_reference_legacy_atlas(self):
        for token in FORBIDDEN_IN_SOURCE:
            self.assertNotIn(token, self.source, f"构建脚本不应出现 {token}")

    def test_script_only_reads_the_evidence_table(self):
        self.assertIn("data/feature-evidence.json", self.source)
        self.assertEqual(model.SOURCE.name, "feature-evidence.json")
        self.assertEqual(model.TARGET.name, "dialect-areas.json")


class OutputShapeTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = model.TARGET.read_text(encoding="utf-8")
        cls.data = json.loads(cls.text)
        cls.units = {
            unit["id"]: unit
            for unit in json.loads(model.SOURCE.read_text(encoding="utf-8"))["units"]
        }

    def test_top_level_shape(self):
        for key in ("version", "generatedBy", "inputs", "params", "periods", "stats"):
            self.assertIn(key, self.data)
        self.assertEqual(self.data["generatedBy"], "analysis/build_dialect_areas.py")
        self.assertEqual(self.data["inputs"], ["data/feature-evidence.json"])
        self.assertEqual(len(self.data["periods"]), 11)

    def test_period_shape(self):
        for period in self.data["periods"]:
            for key in (
                "periodId",
                "nodes",
                "pairs",
                "clusters",
                "commentaries",
                "unplaced",
                "conflicts",
                "uncomparable",
            ):
                self.assertIn(key, period)
            for node in period["nodes"]:
                for key in ("unitId", "representativePoint", "excludedObservations"):
                    self.assertIn(key, node)
                self.assertIn("lat", node["representativePoint"])
                self.assertIn("lon", node["representativePoint"])
            for pair in period["pairs"]:
                for key in ("i", "j", "n", "same", "sim", "verdict", "distanceKm"):
                    self.assertIn(key, pair)
            for cluster in period["clusters"]:
                for key in (
                    "id",
                    "memberUnitIds",
                    "featureKeys",
                    "independentMaterialIds",
                    "status",
                    "geometry",
                    "basis",
                    "radiusKm",
                    "advisories",
                ):
                    self.assertIn(key, cluster)
                self.assertIn(
                    cluster["status"],
                    {"区", "区（单书支撑）", "标点", "留白"},
                )

    def test_no_legacy_keys_anywhere(self):
        found = set()

        def walk(value):
            if isinstance(value, dict):
                for key, item in value.items():
                    if key in FORBIDDEN_KEYS:
                        found.add(key)
                    walk(item)
            elif isinstance(value, list):
                for item in value:
                    walk(item)

        walk(self.data)
        self.assertEqual(found, set())

    def test_no_cross_period_inference_words(self):
        for word in FORBIDDEN_WORDS:
            self.assertNotIn(word, self.text, f"产物里不应出现跨期推断词 {word}")

    def test_nodes_are_city_rows_with_a_firm_representative_point(self):
        for period in self.data["periods"]:
            for node in period["nodes"]:
                unit = self.units[node["unitId"]]
                self.assertEqual(unit["level"], "城邑")
                self.assertIs(node["representativePoint"]["uncertain"], False)
                self.assertTrue(unit["positions"])
                chosen = unit["positions"][node["pointSelection"]["chosenIndex"]]
                self.assertEqual(chosen["lat"], node["representativePoint"]["lat"])
                self.assertEqual(chosen["lon"], node["representativePoint"]["lon"])

    def test_all_uncertain_city_rows_are_rejected_with_a_reason(self):
        rejected = {item["unitId"] for item in self.data["stats"]["nonNodeCityUnits"]}
        for unit_id, unit in self.units.items():
            if unit["level"] != "城邑" or not unit["positions"]:
                continue
            if all(position["uncertain"] for position in unit["positions"]):
                self.assertIn(unit_id, rejected)
        for item in self.data["stats"]["nonNodeCityUnits"]:
            self.assertTrue(item["reason"])


class UnitLevelTest(unittest.TestCase):
    """宽泛地名／政区代理／接触带／迁徙群体不上图、不参与比较。"""

    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        cls.units = {
            unit["id"]: unit
            for unit in json.loads(model.SOURCE.read_text(encoding="utf-8"))["units"]
        }

    def test_non_city_units_never_join_clusters_or_pairs(self):
        for period in self.data["periods"]:
            for cluster in period["clusters"]:
                for unit_id in cluster["memberUnitIds"]:
                    self.assertEqual(
                        self.units[unit_id]["level"],
                        "城邑",
                        f"{unit_id} 不应出现在 cluster 成员里",
                    )
            for pair in period["pairs"]:
                for unit_id in (pair["i"], pair["j"]):
                    self.assertEqual(self.units[unit_id]["level"], "城邑")

    def test_non_city_evidence_is_listed_as_unplaced_with_a_reason(self):
        seen = 0
        for period in self.data["periods"]:
            for entry in period["unplaced"]:
                self.assertIn(entry["level"], NON_NODE_LEVELS | {"城邑"})
                self.assertTrue(entry["reason"])
                if entry["level"] in NON_NODE_LEVELS:
                    seen += len(entry["evidenceObservationIds"])
        self.assertGreater(seen, 0)

    def test_unplaced_rows_are_never_used_as_boundaries(self):
        for period in self.data["periods"]:
            for entry in period["unplaced"]:
                self.assertNotIn("geometry", entry)
                self.assertNotIn("radiusKm", entry)

    def test_fixture_broad_place_name_stays_out(self):
        units = three_city_units()
        observations = [
            make_obs("o1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟"),
            make_obs("o2", "unit:宽泛地名:江南", "词汇", "口语", "虎", "於菟"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["pairs"], [])
        for cluster in result["clusters"]:
            self.assertNotIn("unit:宽泛地名:江南", cluster["memberUnitIds"])
        self.assertEqual(
            [entry["unitId"] for entry in result["unplaced"]], ["unit:宽泛地名:江南"]
        )


class SimilarityTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        cls.periods = {period["periodId"]: period for period in cls.data["periods"]}

    def test_missing_is_neither_same_nor_different(self):
        # 只有 1 个共同 key 的一对：必须「无法判断」，不建边。
        pairs = [pair for period in self.data["periods"] for pair in period["pairs"]]
        self.assertTrue(pairs, "真实数据里应当至少有一对共同 key")
        single = [pair for pair in pairs if pair["n"] == 1]
        self.assertTrue(single)
        for pair in single:
            self.assertEqual(pair["verdict"], model.VERDICT_UNKNOWN)
            self.assertFalse(pair["edge"])

    def test_no_edge_without_two_shared_keys(self):
        for period in self.data["periods"]:
            for pair in period["pairs"]:
                if pair["n"] < model.MIN_SHARED_KEYS:
                    self.assertFalse(pair["edge"])
                    self.assertEqual(pair["verdict"], model.VERDICT_UNKNOWN)
                else:
                    self.assertIn(
                        pair["verdict"],
                        {model.VERDICT_SAME, model.VERDICT_PARTIAL, model.VERDICT_DIFFERENT},
                    )

    def test_verdict_matches_fixed_thresholds(self):
        for period in self.data["periods"]:
            for pair in period["pairs"]:
                self.assertEqual(pair["verdict"], model.pair_verdict(pair["n"], pair["same"]))
                self.assertAlmostEqual(pair["sim"], pair["same"] / pair["n"], places=4)

    def test_edges_respect_the_distance_limit(self):
        for period in self.data["periods"]:
            for pair in period["pairs"]:
                if pair["edge"]:
                    self.assertLessEqual(pair["distanceKm"], model.MAX_EDGE_DISTANCE_KM)
                    self.assertEqual(pair["verdict"], model.VERDICT_SAME)
                if pair["verdict"] == model.VERDICT_SAME and not pair["edge"]:
                    self.assertTrue(pair["edgeBlockedReason"])

    def test_pairs_are_only_listed_when_a_key_is_shared(self):
        for period in self.data["periods"]:
            for pair in period["pairs"]:
                self.assertGreaterEqual(pair["n"], 1)
                self.assertEqual(len(pair["commonKeys"]), pair["n"])

    def test_real_output_has_no_area(self):
        # 现有证据量下这是方法要求的诚实结果：不出「区」。
        for period in self.data["periods"]:
            for cluster in period["clusters"]:
                self.assertNotEqual(cluster["status"], "区")
                self.assertNotEqual(cluster["status"], "区（单书支撑）")


class ValueNormalisationTest(unittest.TestCase):
    def test_mutual_variants_are_the_same_value(self):
        left = {"value": "於菟", "variants": ["wutu"], "ipa": None}
        right = {"value": "wutu", "variants": ["於菟"], "ipa": None}
        self.assertTrue(model.same_value(left, right))

    def test_one_sided_variant_is_not_the_same_value(self):
        left = {"value": "於菟", "variants": ["wutu"], "ipa": None}
        right = {"value": "wutu", "variants": [], "ipa": None}
        self.assertFalse(model.same_value(left, right))

    def test_equal_ipa_is_the_same_value(self):
        left = {"value": "甲", "variants": [], "ipa": "wu tu"}
        right = {"value": "乙", "variants": [], "ipa": "wu tu"}
        self.assertTrue(model.same_value(left, right))

    def test_empty_ipa_never_matches(self):
        left = {"value": "甲", "variants": [], "ipa": None}
        right = {"value": "乙", "variants": [], "ipa": None}
        self.assertFalse(model.same_value(left, right))

    def test_variant_group_counts_once(self):
        units = three_city_units()
        observations = [
            # 甲地在同一个 key 下有两条同音变字观察：合并计权，只算一次，不算冲突。
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟", variants=["wutu"]),
            make_obs("a2", "unit:城邑:甲", "词汇", "口语", "虎", "wutu", variants=["於菟"]),
            make_obs("a3", "unit:城邑:甲", "词汇", "口语", "父", "爹"),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟"),
            make_obs("b2", "unit:城邑:乙", "词汇", "口语", "父", "爹"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["conflicts"], [])
        pair = next(
            item
            for item in result["pairs"]
            if {item["i"], item["j"]} == {"unit:城邑:甲", "unit:城邑:乙"}
        )
        self.assertEqual(pair["n"], 2, "同音变字组只计一次，n 按 key 数而不是观察数")
        self.assertEqual(pair["same"], 2)
        self.assertEqual(pair["verdict"], model.VERDICT_SAME)
        self.assertTrue(pair["edge"])

    def test_conflicting_values_at_one_place_are_excluded(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟"),
            make_obs("a2", "unit:城邑:甲", "词汇", "口语", "虎", "山君"),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(len(result["conflicts"]), 1)
        self.assertEqual(result["conflicts"][0]["unitId"], "unit:城邑:甲")
        # 冲突键不参与比较：甲地没有任何可比较的 key，因此没有比较对。
        self.assertEqual(result["pairs"], [])

    def test_reading_and_colloquial_registers_are_different_keys(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "语音对应", "口语", "某字", "X"),
            make_obs("b1", "unit:城邑:乙", "语音对应", "读书音", "某字", "X"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["pairs"], [], "读书音与口语不得互相比较")

    def test_non_matrix_registers_never_enter_the_matrix(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "转引", "虎", "於菟"),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["pairs"], [])
        statuses = {cluster["memberUnitIds"][0]: cluster["status"] for cluster in result["clusters"]}
        self.assertEqual(statuses["unit:城邑:甲"], "留白")

    def test_empty_sense_or_value_goes_to_uncomparable(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", None, "於菟"),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", None),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["pairs"], [])
        self.assertEqual(len(result["uncomparable"]), 2)
        for entry in result["uncomparable"]:
            self.assertTrue(entry["reason"])

    def test_commentary_never_forms_a_pair(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "作者评音", "评音", "某字", "X"),
            make_obs("b1", "unit:城邑:乙", "作者评音", "评音", "某字", "X"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(result["pairs"], [])
        self.assertEqual(len(result["commentaries"]), 2)
        for cluster in result["clusters"]:
            self.assertIsNone(cluster["geometry"])

    def test_register_commentary_is_listed_as_commentary(self):
        # 证据表把《切韵序》吴楚评音这类材料标成 语音对应 + 评音；
        # 方法第三节要求展示这类评音所指的大致地域，所以它也要进 commentaries，但仍不进矩阵。
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "语音对应", "评音", "方音特徵", "輕淺"),
            make_obs("b1", "unit:城邑:乙", "语音对应", "评音", "方音特徵", "輕淺"),
            make_obs("b2", "unit:城邑:乙", "语音对应", "口语", "某字", "X"),
            make_obs("a2", "unit:城邑:甲", "语音对应", "口语", "某字", "X"),
        ]
        result = run_fixture(units, observations)
        self.assertEqual(len(result["commentaries"]), 2)
        for entry in result["commentaries"]:
            self.assertEqual(entry["commentaryBasis"], "register")
        # 口语那一对仍然照常比较；评音那条不进矩阵，所以共同 key 只有 1 个。
        self.assertEqual(len(result["pairs"]), 1)
        self.assertEqual(result["pairs"][0]["n"], 1)
        self.assertEqual(result["pairs"][0]["verdict"], model.VERDICT_UNKNOWN)


class ClusterTest(unittest.TestCase):
    def test_area_requires_members_materials_and_keys(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("a2", "unit:城邑:甲", "词汇", "口语", "父", "爹", material_id="mat:2",
                     chain_ids=["《乙书》|卷2"]),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("b2", "unit:城邑:乙", "词汇", "口语", "父", "爹", material_id="mat:2",
                     chain_ids=["《乙书》|卷2"]),
        ]
        result = run_fixture(units, observations)
        areas = [cluster for cluster in result["clusters"] if cluster["status"] == "区"]
        self.assertEqual(len(areas), 1)
        area = areas[0]
        self.assertGreaterEqual(len(area["memberUnitIds"]), model.CLUSTER_MIN_MEMBERS)
        self.assertGreaterEqual(
            len(area["independentMaterialIds"]), model.CLUSTER_MIN_INDEPENDENT_MATERIALS
        )
        self.assertGreaterEqual(len(area["featureKeys"]), model.CLUSTER_MIN_FEATURE_KEYS)
        self.assertIsNotNone(area["geometry"])
        self.assertIn("缓冲", area["basis"])

    def test_single_book_support_is_flagged(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("a2", "unit:城邑:甲", "词汇", "口语", "父", "爹", material_id="mat:2",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("b2", "unit:城邑:乙", "词汇", "口语", "父", "爹", material_id="mat:2",
                     chain_ids=["《甲书》|卷1"]),
        ]
        result = run_fixture(units, observations)
        statuses = {cluster["status"] for cluster in result["clusters"]}
        self.assertIn("区（单书支撑）", statuses)
        self.assertNotIn("区", statuses)

    def test_single_key_component_is_downgraded_to_a_point(self):
        units = three_city_units()
        observations = [
            make_obs("a1", "unit:城邑:甲", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
            make_obs("a2", "unit:城邑:甲", "词汇", "口语", "父", "爹", material_id="mat:2",
                     chain_ids=["《乙书》|卷2"]),
            make_obs("b1", "unit:城邑:乙", "词汇", "口语", "虎", "於菟", material_id="mat:1",
                     chain_ids=["《甲书》|卷1"]),
        ]
        result = run_fixture(units, observations)
        for cluster in result["clusters"]:
            self.assertEqual(cluster["status"], "标点")
            self.assertIsNone(cluster["geometry"])

    def test_points_never_carry_geometry(self):
        data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        for period in data["periods"]:
            for cluster in period["clusters"]:
                if cluster["status"] in ("标点", "留白"):
                    self.assertIsNone(cluster["geometry"])
                    self.assertIsNone(cluster["radiusKm"])


class GeometryTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        cls.city_points = [
            {
                "unitId": unit["id"],
                "label": position["label"],
                "lat": position["lat"],
                "lon": position["lon"],
                "uncertain": position["uncertain"],
            }
            for unit in json.loads(model.SOURCE.read_text(encoding="utf-8"))["units"]
            if unit["level"] == "城邑"
            for position in unit["positions"]
        ]

    def test_real_polygons_contain_members_and_exclude_others(self):
        from shapely.geometry import Point, shape

        checked = 0
        for period in self.data["periods"]:
            for cluster in period["clusters"]:
                if not cluster["geometry"]:
                    continue
                checked += 1
                polygon = shape(cluster["geometry"])
                members = set(cluster["memberUnitIds"])
                for point in self.city_points:
                    location = Point(point["lon"], point["lat"])
                    if point["unitId"] in members:
                        self.assertTrue(
                            polygon.covers(location),
                            f"{cluster['id']} 应包含成员点 {point['unitId']}",
                        )
                    else:
                        self.assertFalse(
                            polygon.covers(location),
                            f"{cluster['id']} 不得包含非成员城邑点 {point['unitId']}",
                        )
        self.assertGreaterEqual(checked, 0)

    def test_buffer_geometry_contains_members_and_excludes_others(self):
        from shapely.geometry import Point, shape

        members = [
            {"unitId": "unit:城邑:甲", "lat": 30.0, "lon": 120.0},
            {"unitId": "unit:城邑:乙", "lat": 30.5, "lon": 120.0},
        ]
        others = [
            {"unitId": "unit:城邑:丙", "lat": 30.2, "lon": 120.1},
            {"unitId": "unit:城邑:丁", "lat": 40.0, "lon": 116.0},
        ]
        result = model.build_area_geometry(members, others)
        self.assertTrue(result["ok"])
        polygon = shape(result["geometry"])
        for member in members:
            self.assertTrue(polygon.covers(Point(member["lon"], member["lat"])))
        for other in others:
            self.assertFalse(polygon.covers(Point(other["lon"], other["lat"])))
        for unit_id, radius in result["radiusKmByMember"].items():
            self.assertLessEqual(radius, model.BUFFER_MAX_KM)

    def test_radius_is_capped_by_half_the_distance_to_the_nearest_other_city(self):
        members = [{"unitId": "unit:城邑:甲", "lat": 30.0, "lon": 120.0}]
        others = [{"unitId": "unit:城邑:丙", "lat": 30.2, "lon": 120.1}]
        result = model.build_area_geometry(members, others)
        nearest = model.great_circle_km(30.0, 120.0, 30.2, 120.1)
        self.assertAlmostEqual(
            result["radiusKmByMember"]["unit:城邑:甲"], nearest / 2.0, places=2
        )

    def test_coincident_other_city_gives_no_polygon(self):
        members = [{"unitId": "unit:城邑:甲", "lat": 30.0, "lon": 120.0}]
        others = [{"unitId": "unit:城邑:丙", "lat": 30.0, "lon": 120.0}]
        result = model.build_area_geometry(members, others)
        self.assertFalse(result["ok"])
        self.assertIsNone(result["geometry"])
        self.assertTrue(result["advisories"])


class ParamsAndIdempotenceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = model.TARGET.read_text(encoding="utf-8")
        cls.data = json.loads(cls.text)

    def test_params_are_written_into_the_product(self):
        params = self.data["params"]
        self.assertEqual(params["matrixFeatureTypes"], ["词汇", "语音对应", "语法"])
        self.assertEqual(params["matrixRegisters"], ["口语", "读书音"])
        self.assertEqual(params["minSharedKeys"], 2)
        self.assertEqual(params["maxEdgeDistanceKm"], 200.0)
        self.assertEqual(params["bufferMaxKm"], 50.0)
        self.assertEqual(params["clusterMinMembers"], 2)
        self.assertEqual(params["clusterMinIndependentMaterials"], 2)
        self.assertEqual(params["clusterMinFeatureKeys"], 2)
        self.assertFalse(params["seaClip"])

    def test_stats_report_every_period(self):
        stats = self.data["stats"]["perPeriod"]
        self.assertEqual(len(stats), 11)
        for counts in stats.values():
            for key in ("nodes", "edges", "areas", "points", "blanks"):
                self.assertIn(key, counts)

    def test_rebuild_is_byte_identical(self):
        rebuilt = json.dumps(model.build(), ensure_ascii=False, separators=(",", ":")) + "\n"
        self.assertEqual(rebuilt, self.text)

    def test_check_mode_passes(self):
        env = dict(os.environ)
        env["PYTHONIOENCODING"] = "utf-8"
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "build_dialect_areas.py"), "--check"],
            cwd=str(ROOT),
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("一致", result.stdout)


if __name__ == "__main__":
    unittest.main()
