"""界面派生数据 analysis/build_dialect_ui.py 的验收。

派生数据只做三件事：裁剪字段、把重复文案收进小表、回填原文摘录。
它不改模型口径、不重跑模型、不读旧图，也不给新模型赋任何值。
本文件把模型产物里已经拍板的结论逐条钉住：

  - 11 个年代全部 0 区 0 边；
  - 标点 37／留白 68／不上图 162／评音 50；
  - 跨期同地同键 0 对，94 个地点全部「暂时无法判断」；
  - 缺载 979 格一律「未知」，推断值 0 条，近现代记录 0、观察 0；
  - 评音逐条保留原文范围，吴楚／吴／两浙路／蜀／梁益不可互换、不可合并；
  - 主题 affectsVerdict 为 false。
"""
from __future__ import annotations

import contextlib
import io
import json
import sys
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "data"
sys.path.insert(0, str(REPO / "analysis"))

import build_dialect_ui as builder  # noqa: E402

#: 派生数据里一个几何字段都不许出现：标点只带坐标，界面上不画任何多边形。
FORBIDDEN_GEOMETRY = ("polygon", "Polygon", "coordinates", "geometry", "Geometry",
                      "shapes", "zones", "bbox", "ring")
#: 派生数据不许碰旧图，也不许出现「延续／分化」这类判定词作为取值。
FORBIDDEN_SOURCES = ("historical-comparison", "dialect-atlas")
VERDICT_WORDS = ("延续", "分化", "趋同", "融合", "替代")


class DialectUiTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.model = builder.build()
        cls.text = builder.dump(cls.model)
        cls.size = len(cls.text.encode("utf-8"))
        cls.file_text = builder.TARGET.read_text(encoding="utf-8")

    # ---------- 产物与体积 ----------

    def test_output_matches_rebuild(self):
        """仓库里的 data/dialect-model-ui.json 就是生成器的输出。"""
        self.assertEqual(self.file_text, self.text)

    def test_size_within_budget(self):
        """派生数据在 200KB 以内，界面异步加载，不拖慢启动。"""
        self.assertEqual(len(self.file_text.encode("utf-8")), self.size)
        self.assertLessEqual(self.size, builder.MAX_BYTES)
        self.assertGreater(self.size, 0)

    def test_check_mode_passes(self):
        """python analysis/build_dialect_ui.py --check 通过。"""
        buffer = io.StringIO()
        with contextlib.redirect_stdout(buffer):
            builder.main(["--check"])
        self.assertIn("与重建结果一致", buffer.getvalue())

    def test_no_geometry_and_no_old_map(self):
        """一个几何字段都没有，也不引用旧图的任何文件。"""
        for word in FORBIDDEN_GEOMETRY:
            self.assertNotIn(word, self.text, word)
        for word in FORBIDDEN_SOURCES:
            self.assertNotIn(word, self.text, word)

    def test_builder_only_reads_model_products(self):
        """生成器只读三份模型产物，源码里（文档字符串之外）不碰旧图。"""
        self.assertEqual({builder.AREAS.name, builder.EVOLUTION.name, builder.EVIDENCE.name},
                         {"dialect-areas.json", "dialect-evolution.json", "feature-evidence.json"})
        self.assertEqual(builder.TARGET.name, "dialect-model-ui.json")
        source = (REPO / "analysis" / "build_dialect_ui.py").read_text(encoding="utf-8")
        body = source.split('"""', 2)[2]
        for word in ("historical-comparison", "dialect-atlas", "ATLAS_DATA", "shapes", "zones"):
            self.assertNotIn(word, body, word)

    # ---------- 每期条数 ----------

    def test_period_counts(self):
        """11 个年代；标点 37／留白 68／不上图 162／评音 50。"""
        periods = self.model["periods"]
        self.assertEqual(len(periods), 11)
        self.assertEqual(sum(len(p["points"]) for p in periods), 37)
        self.assertEqual(sum(len(p["blanks"]) for p in periods), 68)
        self.assertEqual(sum(len(p["unplaced"]) for p in periods), 162)
        self.assertEqual(sum(len(p["commentaries"]) for p in periods), 50)

    def test_counts_match_model_stats(self):
        """counts 里的每个数字都照抄 dialect-areas.json 的 stats.perPeriod。"""
        areas = json.loads((DATA / "dialect-areas.json").read_text(encoding="utf-8"))
        for period in self.model["periods"]:
            stats = areas["stats"]["perPeriod"][period["id"]]
            for key, value in period["counts"].items():
                self.assertEqual(value, stats[key], (period["id"], key))

    def test_no_area_and_no_edge_in_any_period(self):
        """11 个年代全部 0 区 0 边。"""
        for period in self.model["periods"]:
            self.assertEqual(period["counts"]["areas"], 0, period["id"])
            self.assertEqual(period["counts"]["edges"], 0, period["id"])

    def test_modern_period_has_no_point(self):
        """近现代没有记录也没有观察，地图上不画任何标点。"""
        modern = next(p for p in self.model["periods"] if p["id"] == "modern")
        self.assertEqual(modern["points"], [])
        self.assertEqual(modern["counts"]["points"], 0)

    # ---------- 标点 ----------

    def test_points_carry_coordinates_only(self):
        """标点只带经纬度与文字，不带任何几何。"""
        for period in self.model["periods"]:
            for point in period["points"]:
                self.assertIsInstance(point["lat"], float, point["id"])
                self.assertIsInstance(point["lon"], float, point["id"])
                self.assertTrue(point["place"], point["id"])
                self.assertTrue(point["keys"], point["id"])
                self.assertTrue(point["materialIds"], point["id"])
                self.assertTrue(point["families"], point["id"])
                for key in point["keys"]:
                    self.assertEqual(len(key), 3, point["id"])

    def test_blanks_and_unplaced_carry_no_coordinates(self):
        """留白与不上图只是资料列表，一个坐标都不带，界面上不画任何东西。"""
        without_place = []
        for period in self.model["periods"]:
            for row in period["blanks"]:
                self.assertNotIn("lat", row, row["id"])
                self.assertNotIn("lon", row, row["id"])
                # 模型里有两处「全期留白」不带城邑：隋唐五代与近现代，界面只能照抄依据，不许编地名。
                if not row["place"]:
                    without_place.append(row["id"])
                    self.assertTrue(self.model["bases"][row["basis"]], row["id"])
            for row in period["unplaced"]:
                self.assertNotIn("lat", row, row)
                self.assertNotIn("lon", row, row)
                self.assertTrue(row["place"], row)
                self.assertTrue(row["level"], row)
        self.assertEqual(without_place, ["suitang-blank-01", "modern-blank-01"])

    def test_point_materials_resolve(self):
        """标点引用的每条材料都能取到原文与出处。"""
        for period in self.model["periods"]:
            for point in period["points"]:
                for material_id in point["materialIds"]:
                    material = self.model["materials"][material_id]
                    self.assertTrue(material["text"], material_id)
                    self.assertIn(material["source"], range(len(self.model["sources"])), material_id)

    # ---------- 跨期 ----------

    def test_cross_period_is_all_unjudgeable(self):
        """跨期同地同键 0 对，94 个地点全部「暂时无法判断」，推断值 0 条。"""
        cross = self.model["crossPeriod"]
        self.assertEqual(cross["places"], 94)
        self.assertEqual(cross["judgeable"], 0)
        self.assertEqual(cross["judgeableTotal"], 94)
        self.assertEqual(cross["verdict"], "暂时无法判断")
        self.assertEqual(cross["sharedKeyPairs"], 0)
        self.assertEqual(cross["crossPeriodGroups"], 0)
        self.assertEqual(cross["comparisons"], 0)
        self.assertEqual(cross["gapStatus"], "未知")
        self.assertEqual(cross["gapCells"], 979)
        self.assertEqual(cross["inferredObservations"], 0)
        self.assertEqual(cross["inferredValues"], 0)
        self.assertEqual(cross["modernRecords"], 0)
        self.assertEqual(cross["modernObservations"], 0)
        self.assertEqual(cross["verdictCounts"]["暂时无法判断"], 94)
        for word in VERDICT_WORDS:
            self.assertEqual(cross["verdictCounts"].get(word, 0), 0, word)

    def test_every_place_is_unjudgeable(self):
        """94 个地点节点，一个都不许出现延续／分化／趋同／融合／替代。"""
        places = self.model["places"]
        self.assertEqual(len(places), 94)
        for place in places:
            self.assertEqual(place["verdict"], "暂时无法判断", place["unitId"])
            for word in VERDICT_WORDS:
                self.assertNotEqual(place["verdict"], word, place["unitId"])
            self.assertTrue(place["reason"], place["unitId"])

    # ---------- 评音与地域范围 ----------

    def test_commentaries_keep_original_scope(self):
        """评音逐条保留 region 与原文范围，两者都不为空。"""
        rows = [row for period in self.model["periods"] for row in period["commentaries"]]
        self.assertEqual(len(rows), 50)
        for row in rows:
            self.assertTrue(row["region"], row["id"])
            self.assertTrue(row["originalScope"], row["id"])
            self.assertTrue(row["featureType"], row["id"])
            self.assertIn(row["source"], range(len(self.model["sources"])), row["id"])

    def test_scope_groups_are_kept_apart(self):
        """吴楚／吴／两浙路与蜀／梁益分属两组，原文范围不可互换、不可合并。"""
        groups = {group["groupId"]: group for group in self.model["scopeGroups"]}
        self.assertEqual(set(groups), {"wu-scope", "shu-scope"})
        for name in ("吴楚", "吴", "两浙路"):
            self.assertIn(name, groups["wu-scope"]["members"], name)
        for name in ("蜀", "梁益"):
            self.assertIn(name, groups["shu-scope"]["members"], name)
        for group in groups.values():
            self.assertIn("不可互换", group["note"])
            self.assertIn("不可合并", group["note"])

    # ---------- 主题 ----------

    def test_themes_do_not_affect_verdict(self):
        """巴蜀与吴地只是观察范围，affectsVerdict 为 false。"""
        themes = {theme["themeId"]: theme for theme in self.model["themes"]}
        self.assertEqual(set(themes), {"bashu", "wu"})
        for theme in themes.values():
            self.assertFalse(theme["affectsVerdict"], theme["themeId"])
            self.assertEqual(theme["crossPeriodSharedKeyPairs"], 0, theme["themeId"])
            for node in theme["placeNodes"]:
                self.assertEqual(node["verdict"], "暂时无法判断", node["unitId"])
                self.assertTrue(node["reason"], node["unitId"])
            for region in theme["regions"]:
                self.assertTrue(region["scopeWarning"], region["region"])

    # ---------- 小表与特征键 ----------

    def test_pool_indexes_are_valid(self):
        """所有按下标引用的小表都落在表长之内。"""
        reasons = len(self.model["reasons"])
        advisories = len(self.model["advisories"])
        bases = len(self.model["bases"])
        sources = len(self.model["sources"])
        for period in self.model["periods"]:
            for point in period["points"]:
                self.assertIn(point["basis"], range(bases), point["id"])
                for index in point["advisories"]:
                    self.assertIn(index, range(advisories), point["id"])
            for row in period["blanks"]:
                self.assertIn(row["basis"], range(bases), row["id"])
                self.assertIn(row["reason"], range(advisories), row["id"])
            for row in period["unplaced"]:
                self.assertIn(row["reason"], range(reasons), row)
            for row in period["commentaries"]:
                self.assertIn(row["source"], range(sources), row["id"])
                self.assertIn(row["note"], range(len(self.model["notes"])), row["id"])

    def test_feature_keys_reference_known_periods(self):
        """特征视图的每条观察都指向已知年代与地点。"""
        period_ids = {period["id"] for period in self.model["periods"]}
        self.assertEqual(len(self.model["featureKeys"]), 147)
        for key in self.model["featureKeys"]:
            self.assertTrue(key["type"] and key["sense"] and key["register"], key)
            for period_id, place, value in key["observations"]:
                self.assertIn(period_id, period_ids, key)
                self.assertTrue(place and value, key)

    # ---------- 页面接线 ----------

    def test_page_wiring(self):
        """index.html 有「新模型结果」区块并加载 dialect-model.js；脚本里不画多边形。"""
        html = (REPO / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="modelResults"', html)
        self.assertIn("dialect-model.js", html)
        script = (REPO / "dialect-model.js").read_text(encoding="utf-8")
        self.assertIn("data/dialect-model-ui.json", script)
        for word in ("L.polygon", "L.rectangle", "L.geoJSON", "L.polyline"):
            self.assertNotIn(word, script, word)


if __name__ == "__main__":
    unittest.main()
