"""特征证据表（第一步：先地方、再特征、后分区）的回归测试。

只读产物与构建脚本，不修改任何既有文件。核心断言：

* 重复构建与已提交产物字节一致；
* 定期只用 ``historical-periods.js`` 的 records 映射，不从 id 前缀猜年代；
* 旧图共识范围、现代方言归属、旧图多边形都没有进入证据表；
* 语体与特征类型分列，核不出来的字段留空并写明原因；
* 同一来源链、同一材料的复录只算一次观察。
"""
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "analysis"))
import build_feature_evidence as model


class FeatureEvidenceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.text = model.TARGET.read_text(encoding="utf-8")
        cls.data = json.loads(cls.text)
        cls.stats = cls.data["stats"]
        cls.observations = cls.data["observations"]
        cls.units = {u["id"]: u for u in cls.data["units"]}
        cls.passages = {p["id"]: p for p in cls.data["passages"]}
        cls.materials = {m["id"]: m for m in cls.data["materials"]}
        cls.chains = {c["id"]: c for c in cls.data["chains"]}
        cls.periods = {p["id"]: p for p in cls.data["periods"]}
        cls.period_records = model.load_js(
            model.DATA / "historical-periods.js", model.PERIODS_PREFIX
        )["records"]

    # ------------------------------------------------------------------ 可重算
    def test_rebuild_is_byte_identical(self):
        rebuilt = json.dumps(model.build(), ensure_ascii=False, separators=(",", ":")) + "\n"
        self.assertEqual(rebuilt, self.text)

    def test_top_level_shape(self):
        for key in ("version", "purpose", "inputs", "rules", "periods", "levels", "registers",
                    "featureTypes", "stats", "chains", "passages", "materials", "units",
                    "observations", "duplicates", "pendingQuotes", "records"):
            self.assertIn(key, self.data)
        self.assertEqual(self.data["levels"], model.LEVELS)
        self.assertEqual(self.data["registers"], model.REGISTERS)
        self.assertEqual(self.data["featureTypes"], model.FEATURE_TYPES)
        self.assertEqual(len(self.data["periods"]), 11)
        self.assertEqual(len(self.data["observations"]), self.stats["observationsAfter"])
        self.assertEqual(len(self.data["records"]), self.stats["records"])

    # ------------------------------------------------------------------ 定期
    def test_period_comes_from_mapping_not_id_prefix(self):
        # 这些记录的 id 前缀与 historical-periods.js 给的年代不一致，
        # 定期必须跟映射走，不能按前缀猜。
        expected = {
            "song-hang": "suitang",
            "weijin-liangyi": "suitang",
            "weijin-wuchu": "suitang",
            "han-belt": "donghan",
            "han-move-dingxiang": "donghan",
            "mingqing-min": "ming",
            "song-jiangnan": "nansong",
            "weijin-beitu": "nanbeichao",
        }
        by_record: dict[str, list[dict]] = {}
        for observation in self.observations:
            record_id = observation.get("recordId")
            if record_id in expected:
                by_record.setdefault(record_id, []).append(observation)
        for record_id, period_id in expected.items():
            # 记录级不变量：historical-periods.js 映射给哪个年代就是哪个年代。
            self.assertEqual(self.period_records[record_id]["periodId"], period_id, record_id)
            # 观察层面：recordPeriodId 必须跟映射走。这些记录里有的只有词例、没有记录级观察，
            # 所以按记录收集全部观察，不能因为找不到记录级观察就跳过。
            self.assertIn(record_id, by_record, f"{record_id} 在证据表里没有任何观察")
            for observation in by_record[record_id]:
                self.assertEqual(observation["recordPeriodId"], period_id, observation["id"])
                # 词例按材料年代（passage.date）入列，允许与记录年代不同，
                # 但冲突必须写进 uncertainty 并计入 stats.periodConflicts。
                if observation["periodId"] != period_id:
                    self.assertTrue(observation["uncertainty"], observation["id"])
        conflicts = [o for o in self.observations
                     if o.get("recordPeriodId") and o["recordPeriodId"] != o["periodId"]]
        self.assertEqual(len(conflicts), self.stats["periodConflicts"])

    def test_every_record_observation_uses_the_mapping(self):
        for observation in self.observations:
            record_id = observation.get("recordId")
            if not record_id:
                continue
            self.assertEqual(observation["recordPeriodId"],
                             self.period_records[record_id]["periodId"], observation["id"])
        conflicts = [o for o in self.observations
                     if o.get("recordPeriodId") and o["recordPeriodId"] != o["periodId"]]
        self.assertEqual(len(conflicts), self.stats["periodConflicts"])
        for observation in conflicts:
            self.assertTrue(observation["uncertainty"], observation["id"])

    # ------------------------------------------------------------------ 行
    def test_rows_are_places_with_stable_ids(self):
        ids = [u["id"] for u in self.data["units"]]
        self.assertEqual(ids, sorted(set(ids)))
        self.assertEqual(len(ids), self.stats["units"])
        for unit in self.data["units"]:
            self.assertEqual(unit["id"], f"unit:{unit['level']}:{unit['designation']}")
            self.assertIn(unit["level"], model.LEVELS)
            self.assertNotIn("／", unit["designation"])
            self.assertEqual(unit["broadPlaceName"], unit["level"] == "宽泛地名")
            self.assertTrue(unit["recordIds"])
            for period_id in unit["periods"]:
                self.assertIn(period_id, self.periods)
                self.assertIn(period_id, unit["cells"])
        levels = {}
        for unit in self.data["units"]:
            levels[unit["level"]] = levels.get(unit["level"], 0) + 1
        self.assertEqual(levels, self.stats["unitsByLevel"])

    def test_non_place_labels_are_flagged_not_dropped(self):
        flagged = [u for u in self.data["units"] if not u["isPlace"]]
        self.assertEqual([u["designation"] for u in flagged],
                         sorted(model.NON_PLACE_DESIGNATIONS))
        for unit in flagged:
            self.assertEqual(unit["nonPlaceReason"], model.NON_PLACE_DESIGNATIONS[unit["designation"]])
        self.assertEqual([u["id"] for u in flagged], [u["id"] for u in self.stats["nonPlaceUnits"]])
        self.assertEqual(self.stats["broadPlaceNameUnits"],
                         sum(1 for u in self.data["units"] if u["broadPlaceName"] and u["isPlace"]))

    def test_broad_place_name_is_not_split_into_counties(self):
        jiangnan = self.units["unit:宽泛地名:江南"]
        self.assertGreaterEqual(len(jiangnan["recordIds"]), 20)
        self.assertGreaterEqual(len(jiangnan["periods"]), 4)
        # 宽泛地名不拆碎：没有可标点位置；释地依据另放在 candidatePositions，不上图。
        self.assertEqual(jiangnan["positions"], [])
        self.assertTrue(jiangnan["candidatePositions"])
        for candidate in jiangnan["candidatePositions"]:
            self.assertEqual(candidate["kind"], "治所锚点")
        # 宽泛地名不拆碎：不允许被拆成县级（城邑）样本。
        self.assertFalse(any(
            u["designation"].startswith("江南") and u["level"] == "城邑"
            for u in self.data["units"]
        ))
        # 编者把泛称「江南」另行落成政区代理的记录（江南东路／江南东道／江南路，精度为政区代理示意）
        # 是另一回事：它们必须自成一档、不并进宽泛地名行、没有可标点位置，并标明不得与文献区域合并。
        proxies = [u for u in self.data["units"]
                   if u["designation"].startswith("江南") and u["level"] == "政区代理"]
        self.assertTrue(proxies)
        for proxy in proxies:
            self.assertNotEqual(proxy["id"], jiangnan["id"])
            self.assertEqual(proxy["positions"], [])
            self.assertIn("不得与文献区域合并", proxy["identityRisk"])
            self.assertFalse(set(proxy["recordIds"]) & set(jiangnan["recordIds"]))
        for proxy in [u for u in proxies if u["designation"] == jiangnan["designation"]]:
            self.assertTrue(any(a["kind"] == "同名不同层级" for a in proxy["advisories"]),
                            proxy["id"])

    def test_designation_split_respects_parentheses(self):
        self.assertEqual(model.split_designations("甲／乙"), ["甲", "乙"])
        self.assertEqual(model.split_designations("甲（乙／丙）／丁"), ["甲（乙／丙）", "丁"])
        self.assertEqual(model.split_designations("甲"), ["甲"])
        self.assertEqual(model.strip_gloss("甲（乙）"), ("甲", "乙"))
        self.assertEqual(model.strip_gloss("甲"), ("甲", ""))

    # ------------------------------------------------------------------ 证据隔离
    def test_no_modern_attribution_and_no_old_map_polygons(self):
        # 断言打在解析后的数据上，而不是整份文本的子串上：rules.excluded 里那句
        # 「dialectName / dialectNameBasis（现代方言归属）不读入」是说明文字，不该被误伤。
        forbidden_keys = ("dialectName", "dialectNameBasis", "coordinates", "geometry",
                          "shapes", "zones", "lineage")
        forbidden_values = ("dialectName", "dialectNameBasis", "现代方言归属", "方言归属")

        def walk(node, path):
            if isinstance(node, dict):
                for key, value in node.items():
                    self.assertNotIn(key, forbidden_keys, f"{path}.{key}")
                    walk(value, f"{path}.{key}")
            elif isinstance(node, list):
                for index, value in enumerate(node):
                    walk(value, f"{path}[{index}]")
            elif isinstance(node, str):
                for marker in forbidden_values:
                    self.assertNotIn(marker, node, path)

        for section in ("units", "observations", "records", "passages", "materials", "chains"):
            self.assertTrue(self.data[section], section)
            walk(self.data[section], section)

        allowed_basis = (
            "atlas-data.js 该记录的城址坐标",
            "historical-record-meta.json recordMeta.coordinateBasis.points",
        )
        for unit in self.data["units"]:
            # positions：只放可标点的具体地点——城址点、带经纬度、且单位层级必须是城邑。
            # 宽泛地名与政区代理一律没有可标点位置。
            if unit["level"] != "城邑":
                self.assertEqual(unit["positions"], [], unit["id"])
            for position in unit["positions"]:
                self.assertEqual(position["kind"], "城址点", unit["id"])
                self.assertIn(position["basis"], allowed_basis)
                self.assertNotIn("多边形", position["basis"])
                self.assertIsNotNone(position["lat"], unit["id"])
                self.assertIsNotNone(position["lon"], unit["id"])
            # candidatePositions：释地候选（治所锚点），坐标如实留空，不上图、不参与聚类。
            for candidate in unit["candidatePositions"]:
                self.assertEqual(candidate["kind"], "治所锚点", unit["id"])
                self.assertIn(candidate["basis"], allowed_basis)
                self.assertNotIn("多边形", candidate["basis"])
            self.assertIn("candidatePositions", unit["positionNote"])
            self.assertIn("不上图", unit["positionNote"])
        self.assertTrue(any(u["positions"] for u in self.data["units"]))
        self.assertTrue(any(u["candidatePositions"] for u in self.data["units"]))

        position_stats = self.stats["positions"]
        anchors = [c for u in self.data["units"] for c in u["candidatePositions"]]
        self.assertEqual(sum(len(u["positions"]) for u in self.data["units"]),
                         position_stats["plottable"])
        self.assertEqual(sum(1 for u in self.data["units"] if u["positions"]),
                         position_stats["unitsWithPlottable"])
        self.assertEqual(sum(1 for u in self.data["units"] if not u["positions"]),
                         position_stats["positionsEmpty"])
        self.assertEqual(position_stats["positionsEmpty"], self.stats["unverified"]["positionsEmpty"])
        self.assertEqual(len(anchors), position_stats["candidateAnchors"])
        self.assertEqual(
            sum(1 for a in anchors if a["lat"] is not None and a["lon"] is not None),
            position_stats["candidateAnchorsWithCoordinates"],
        )
        self.assertEqual(
            sum(1 for a in anchors if a["lat"] is None or a["lon"] is None),
            position_stats["candidateAnchorsWithoutCoordinates"],
        )

    def test_region_counties_only_cross_check(self):
        checked = [u["crossCheck"] for u in self.data["units"] if u.get("crossCheck")]
        self.assertTrue(checked)
        for entry in checked:
            self.assertEqual(entry["usedAs"], "位置核对，不作为证据")
            self.assertEqual(entry["source"], "data/historical-region-counties.json")
            self.assertEqual(entry["recordPrecision"], "政区代理示意")

    def test_no_forbidden_dataset_name_in_new_files(self):
        script = (Path(__file__).resolve().parents[1] / "analysis" / "build_feature_evidence.py")
        for text in (script.read_text(encoding="utf-8"), self.text):
            self.assertNotIn("CHGIS", text)
            self.assertNotIn("chgis", text)
            self.assertNotIn("已取得许可", text)

    # ------------------------------------------------------------------ 语体 / 特征
    def test_register_and_feature_type_are_separate_and_reasoned(self):
        registers = set()
        feature_types = set()
        for observation in self.observations:
            register = observation.get("register")
            feature_type = observation.get("featureType")
            if register is None:
                self.assertTrue(observation.get("registerNullReason"), observation["id"])
            else:
                self.assertIn(register, model.REGISTERS)
                self.assertTrue(observation.get("registerRule"), observation["id"])
                registers.add(register)
            if feature_type is None:
                self.assertTrue(observation.get("featureTypeNullReason"), observation["id"])
            else:
                self.assertIn(feature_type, model.FEATURE_TYPES)
                self.assertTrue(observation.get("featureTypeRule"), observation["id"])
                feature_types.add(feature_type)
            for candidate in observation.get("featureTypeCandidates") or []:
                self.assertIn(candidate, model.FEATURE_TYPES)
        # 五种语体、五种特征类型都真实出现过，没有被合并成一类。
        self.assertEqual(registers, set(model.REGISTERS))
        self.assertEqual(feature_types, set(model.FEATURE_TYPES))
        self.assertEqual(self.stats["unverified"]["registerNull"],
                         sum(1 for o in self.observations if o.get("register") is None))
        self.assertEqual(self.stats["unverified"]["featureTypeNull"],
                         sum(1 for o in self.observations if o.get("featureType") is None))

    def test_evidence_role_counts(self):
        roles = {}
        for observation in self.observations:
            roles[observation["evidenceRole"]] = roles.get(observation["evidenceRole"], 0) + 1
        self.assertEqual(set(roles), {"证据", "政区代理旁证", "无引文"})
        self.assertEqual(roles["无引文"], self.stats["unverified"]["noQuoteRecords"])
        for observation in self.observations:
            if observation["evidenceRole"] == "无引文":
                self.assertIsNone(observation.get("register"))
                self.assertIsNone(observation.get("featureType"))
                self.assertEqual(self.passages[observation["passageId"]]["quoteQuality"], "仅地名")
            if observation["evidenceRole"] == "政区代理旁证":
                self.assertIn("政区代理", " ".join(observation["uncertainty"]))

    # ------------------------------------------------------------------ 时间
    def test_time_fields_present_or_reasoned(self):
        for observation in self.observations:
            object_time = observation["objectTime"]
            self.assertIn("yearStart", object_time)
            self.assertIn("yearEnd", object_time)
            if object_time["yearStart"] is not None and object_time["yearEnd"] is not None:
                self.assertLessEqual(object_time["yearStart"], object_time["yearEnd"])
            for key in ("attestationTime", "citationTime"):
                value = observation[key]
                self.assertIn("yearStart", value)
                self.assertIn("yearEnd", value)
                if value["yearStart"] is None:
                    self.assertTrue(value.get("nullReason") or value.get("note"), observation["id"])
                else:
                    self.assertTrue(value.get("basis"), observation["id"])
        self.assertEqual(self.stats["unverified"]["attestationNull"],
                         sum(1 for o in self.observations
                             if o["attestationTime"]["yearStart"] is None))
        self.assertEqual(self.stats["unverified"]["citationTimeNullAmongCitations"],
                         sum(1 for o in self.observations
                             if o.get("citation") and o["citationTime"]["yearStart"] is None))

    # ------------------------------------------------------------------ 来源链与去重
    def test_source_chains_are_deduplicated(self):
        ids = [c["id"] for c in self.data["chains"]]
        self.assertEqual(ids, sorted(set(ids)))
        self.assertEqual(len(ids), self.stats["chainsRegistered"])
        self.assertLessEqual(self.stats["chainsAfter"], self.stats["sourceKeysBefore"])
        for chain in self.data["chains"]:
            for key in ("author", "title", "volume", "sourceKind", "sourceKeys"):
                self.assertIn(key, chain)
            self.assertTrue(chain["sourceKeys"]["atlas-data.js"]
                            or chain["sourceKeys"]["historical-lexicon.json"])
        used = {cid for o in self.observations for cid in o["chainIds"]}
        self.assertTrue(used <= set(self.chains))
        self.assertEqual(len(used), self.stats["chainsAfter"])

    def test_reprints_are_merged_and_materials_are_shared(self):
        seen = {}
        for observation in self.observations:
            if observation["evidenceRole"] == "无引文":
                continue
            key = (
                observation.get("materialId"),
                tuple(sorted(observation["unitIds"])),
                observation.get("featureType"),
                observation.get("sense"),
                observation.get("value"),
            )
            self.assertNotIn(key, seen, f"{observation['id']} 与 {seen.get(key)} 重复")
            seen[key] = observation["id"]
        self.assertEqual(len(self.data["duplicates"]), self.stats["duplicatesMerged"])
        self.assertEqual(self.stats["observationsRaw"] - self.stats["duplicatesMerged"],
                         self.stats["observationsAfter"])
        for entry in self.data["duplicates"]:
            self.assertIn(entry["observationId"], {o["id"] for o in self.observations})
            self.assertNotIn(entry["mergedId"], {o["id"] for o in self.observations})

    def test_materials_link_passages_and_observations(self):
        self.assertEqual(len(self.materials), self.stats["materials"])
        for material in self.data["materials"]:
            self.assertTrue(material["text"])
            self.assertTrue(material["passageIds"])
            self.assertEqual(material["observationIds"],
                             sorted(o["id"] for o in self.observations
                                    if o.get("materialId") == material["id"]))
            for passage_id in material["passageIds"]:
                self.assertEqual(self.passages[passage_id]["materialId"], material["id"])
        for observation in self.observations:
            passage = self.passages[observation["passageId"]]
            self.assertEqual(observation.get("materialId"), passage.get("materialId"))
            if passage.get("quote") or passage.get("quotes"):
                self.assertIsNotNone(observation.get("materialId"), observation["id"])
        self.assertEqual(self.stats["materialsShared"],
                         sum(1 for m in self.data["materials"] if len(m["observationIds"]) > 1))

    # ------------------------------------------------------------------ 待补录
    def test_pending_basis_quotes_are_registered_but_not_counted(self):
        pending = self.data["pendingQuotes"]
        self.assertEqual(len(pending), self.stats["pendingBasisQuotes"]["quotes"])
        self.assertEqual(len({p["recordId"] for p in pending}),
                         self.stats["pendingBasisQuotes"]["records"])
        self.assertEqual(sum(1 for p in pending if p["alreadyInEvidence"]),
                         self.stats["pendingBasisQuotes"]["alreadyInEvidence"])
        by_record = {}
        for observation in self.observations:
            if observation["evidenceKind"] == "记录":
                by_record[observation["recordId"]] = observation
        for entry in pending:
            self.assertIn("alreadyInEvidence", entry)
            observation = by_record.get(entry["recordId"])
            if observation is None:
                continue
            quotes = self.passages[observation["passageId"]].get("quotes") or []
            self.assertNotIn(entry["quote"], quotes, entry["recordId"])

    # ------------------------------------------------------------------ 稀疏期
    def test_sparse_period_rule_is_recomputed(self):
        sparse = []
        single = []
        for period_id, row in self.stats["perPeriod"].items():
            expected = (row["evidence"] < model.SPARSE_MAX_EVIDENCE
                        or row["independentWorks"] < 2)
            self.assertEqual(row["sparse"], expected, period_id)
            self.assertEqual(row["singleSource"], row["independentWorks"] <= 1, period_id)
            if row["sparse"]:
                sparse.append(period_id)
            if row["singleSource"]:
                single.append(period_id)
        self.assertEqual(sparse, self.stats["sparsePeriods"])
        self.assertEqual(single, self.stats["singleSourcePeriods"])
        # 近现代在 atlas-data.js 里没有记录，必须如实报成稀疏期。
        self.assertEqual(self.stats["perPeriod"]["modern"]["records"], 0)
        self.assertIn("modern", self.stats["sparsePeriods"])

    def test_per_period_counts_add_up(self):
        total_evidence = sum(row["evidence"] for row in self.stats["perPeriod"].values())
        self.assertEqual(total_evidence,
                         sum(1 for o in self.observations
                             if o["evidenceRole"] == "证据" and o.get("featureType")))
        self.assertEqual(sum(row["observations"] for row in self.stats["perPeriod"].values()),
                         len(self.observations))
        by_type = {}
        for row in self.stats["perPeriod"].values():
            for name, count in row["byFeatureType"].items():
                by_type[name] = by_type.get(name, 0) + count
        self.assertEqual(by_type, self.stats["byFeatureType"])
        for row in self.stats["perPeriod"].values():
            self.assertLessEqual(row["materials"], row["evidence"])
            self.assertLessEqual(row["independentWorks"], row["independentChains"])
            self.assertLessEqual(row["plottableEvidence"], row["evidence"])
            self.assertLessEqual(row["plottableUnits"], row["units"])

    def test_plottable_evidence_is_recomputed(self):
        # 「可标点证据」= 证据里至少挂在一条带城址点的行上的条数；下一步推导候选区只能靠它。
        plottable_units = {u["id"] for u in self.data["units"] if u["positions"]}
        self.assertTrue(plottable_units)
        for period_id, row in self.stats["perPeriod"].items():
            expected = sum(
                1 for o in self.observations
                if o.get("periodId") == period_id
                and o["evidenceRole"] == "证据"
                and o.get("featureType")
                and set(o["unitIds"]) & plottable_units
            )
            self.assertEqual(row["plottableEvidence"], expected, period_id)
            expected_units = {
                u for o in self.observations
                if o.get("periodId") == period_id
                and o["evidenceRole"] == "证据"
                and o.get("featureType")
                for u in o["unitIds"] if u in plottable_units
            }
            self.assertEqual(row["plottableUnits"], len(expected_units), period_id)


if __name__ == "__main__":
    unittest.main()
