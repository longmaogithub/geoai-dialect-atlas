"""文献词例调查点图层的验收：data/historical-lexicon-points.json 与源数据对得上。

点数、坐标、来源、时期全部从源数据推导，不写死数字：
  - data/historical-lexicon.json   词例（每条词例一个点，位置待考的不上图）
  - data/atlas-data.js             记录 kind 与坐标
  - data/historical-periods.js     记录 → 年代
  - data/historical-region-shapes.json  文献区域在地图上画出来的边界
"""
from __future__ import annotations

import json
import sys
import unittest
from collections import Counter
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "data"
sys.path.insert(0, str(REPO / "analysis"))

import build_historical_lexicon_points as builder  # noqa: E402

CHINA_LAT = (3.0, 54.0)
CHINA_LNG = (73.0, 136.0)


def load_json(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def load_js_object(name: str, marker: str):
    text = (DATA / name).read_text(encoding="utf-8")
    body = text[text.index(marker) + len(marker):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


class LexiconPointsTestCase(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.document = load_json("historical-lexicon-points.json")
        cls.points = cls.document["points"]
        cls.meta = cls.document["meta"]
        cls.lexicon = load_json("historical-lexicon.json")
        cls.atlas = load_js_object("atlas-data.js", "window.ATLAS_DATA = ")
        cls.periods = load_js_object("historical-periods.js", "window.ATLAS_PERIODS = ")
        cls.records = {record["id"]: record for era in cls.atlas["eras"] for record in era.get("records", [])}
        cls.period_by_id = {period["id"]: period for period in cls.periods["periods"]}
        cls.record_periods = cls.periods["records"]
        cls.shapes = {
            item["id"]: item
            for group in load_json("historical-region-shapes.json").get("groups", [])
            for item in group.get("records", [])
        }
        cls.words = [word for passage in cls.lexicon["passages"] for word in passage["words"]]

    # ---------- 点数分类 ----------

    def test_every_located_word_has_one_point(self):
        """每条词例要么一个点，要么它的记录是位置待考；两种情况加起来正好是全部词例。"""
        located = [word for word in self.words if self.records[word["historyId"]]["kind"] != "unlocated"]
        unlocated = [word for word in self.words if self.records[word["historyId"]]["kind"] == "unlocated"]
        self.assertEqual(len(self.points), len(located))
        self.assertEqual({point["id"] for point in self.points}, {word["id"] for word in located})
        self.assertEqual(self.meta["counts"]["unlocatedWords"], len(unlocated))

    def test_counts_by_record_kind(self):
        """meta.counts 的分类与逐点统计一致，且与源数据推导出来的分类一致。"""
        counted = Counter(point["recordKind"] for point in self.points)
        expected = Counter(self.records[word["historyId"]]["kind"] for word in self.words
                           if self.records[word["historyId"]]["kind"] != "unlocated")
        for kind in ("site", "region", "contact"):
            self.assertEqual(self.meta["counts"][kind], counted.get(kind, 0), kind)
            self.assertEqual(counted.get(kind, 0), expected.get(kind, 0), kind)
        self.assertEqual(self.meta["counts"]["total"], len(self.points))
        self.assertEqual(self.meta["counts"]["total"],
                         self.meta["counts"]["site"] + self.meta["counts"]["region"] + self.meta["counts"]["contact"])

    def test_unlocated_words_have_no_points(self):
        """位置待考的词例一个点都不生成。"""
        self.assertEqual(self.meta["counts"]["unlocated"], 0)
        unlocated_ids = {record["id"] for record in self.records.values() if record["kind"] == "unlocated"}
        self.assertFalse([point for point in self.points if point["historyId"] in unlocated_ids])
        self.assertFalse([point for point in self.points if point["recordKind"] == "unlocated"])

    def test_period_counts(self):
        """各年代点数与逐点统计一致；没有词例的年代是 0。"""
        counted = Counter(point["periodId"] for point in self.points)
        self.assertEqual(sum(counted.values()), len(self.points))
        for period in self.periods["periods"]:
            self.assertEqual(self.meta["periods"][period["id"]], counted.get(period["id"], 0), period["id"])
        # 近现代是现代调查点的地盘，历史词例调查点不进去。
        self.assertEqual(self.meta["periods"]["modern"], 0)

    # ---------- 每个点的字段 ----------

    def test_every_point_has_coordinates(self):
        for point in self.points:
            coordinates = point["coordinates"]
            self.assertIsInstance(coordinates, list, point["id"])
            self.assertEqual(len(coordinates), 2, point["id"])
            lat, lng = coordinates
            self.assertTrue(CHINA_LAT[0] <= lat <= CHINA_LAT[1], (point["id"], lat))
            self.assertTrue(CHINA_LNG[0] <= lng <= CHINA_LNG[1], (point["id"], lng))

    def test_every_point_has_word_and_source(self):
        for point in self.points:
            self.assertTrue(point["form"], point["id"])
            self.assertTrue(point["concept"], point["id"])
            self.assertTrue(point["quote"], point["id"])
            self.assertIn("ipa", point, point["id"])
            self.assertTrue(point["source"], point["id"])
            self.assertTrue(point["locator"], point["id"])
            self.assertIn("page", point, point["id"])
            self.assertTrue(point["sourceUrl"].startswith("https://"), point["id"])
            self.assertEqual(point["source"], self.lexicon["sources"][point["sourceId"]]["name"], point["id"])
            self.assertEqual(point["locator"], self.lexicon["sources"][point["sourceId"]]["locator"], point["id"])

    def test_coordinate_kind_matches_record_kind(self):
        """城址取城址坐标；文献区域与接触带取代表点，并标成区域代表点。"""
        for point in self.points:
            if point["recordKind"] == "site":
                self.assertEqual(point["coordinateKind"], "site", point["id"])
                self.assertEqual(point["coordinateMethod"], "site-coordinates", point["id"])
                self.assertFalse(point["coordinateUncertain"], point["id"])
                record = self.records[point["historyId"]]
                self.assertEqual([round(value, 5) for value in record["coordinates"]], point["coordinates"],
                                 point["id"])
            else:
                self.assertIn(point["recordKind"], ("region", "contact"), point["id"])
                self.assertEqual(point["coordinateKind"], "region", point["id"])
                self.assertTrue(point["coordinateUncertain"], point["id"])

    def test_region_points_fall_inside_drawn_shape(self):
        """文献区域的代表点必须落在地图上画的那块面里。"""
        checked = 0
        for point in self.points:
            if point["recordKind"] != "region":
                continue
            shape = self.shapes.get(point["historyId"])
            if not shape or not shape.get("coordinates"):
                continue
            polygons = builder.shape_polygons(shape["coordinates"])
            lat, lng = point["coordinates"]
            from shapely.geometry import Point
            self.assertTrue(any(poly.covers(Point(lng, lat)) for poly in polygons), point["id"])
            checked += 1
        self.assertGreater(checked, 0)

    # ---------- 时期 ----------

    def test_period_values_are_legal(self):
        """时期取自 historical-periods.js 的 periodId，取值必须落在 11 个年代里。"""
        for point in self.points:
            self.assertIn(point["periodId"], self.period_by_id, point["id"])
            period = self.period_by_id[point["periodId"]]
            self.assertEqual(point["periodName"], period["name"], point["id"])
            self.assertEqual(point["periodYears"], period["years"], point["id"])
            self.assertEqual(point["periodId"], self.record_periods[point["historyId"]]["periodId"], point["id"])
            self.assertEqual(point["appearYear"], self.record_periods[point["historyId"]]["appearYear"], point["id"])
            self.assertEqual(point["hideYear"], self.record_periods[point["historyId"]]["hideYear"], point["id"])

    def test_cross_period_points_are_flagged(self):
        """跨期记录（hideYear 非空）与材料大时期对不上记录年代的词例，时期一律标为待考。"""
        for point in self.points:
            period = self.period_by_id[point["periodId"]]
            expected = (point["hideYear"] is not None) or (point["passageEra"] != period["eraName"])
            self.assertEqual(point["periodUncertain"], expected, point["id"])

    # ---------- 生成器与页面 ----------

    def test_generator_output_matches_file(self):
        """仓库里的数据文件就是生成器的输出：改了源数据必须重新生成。"""
        self.assertEqual(builder.build(), self.document)

    def test_copy_keys_registered(self):
        """新增文案键在 data/site-copy.json 里，也在后台的文案键位表里。"""
        sys.path.insert(0, str(REPO / "server"))
        from app import copy_schema

        copy = load_json("site-copy.json")
        for key in ("map.lexiconCoordinateSite", "map.lexiconCoordinateRegion",
                    "map.lexiconCoordinateUncertain", "map.lexiconPeriodUncertain"):
            self.assertIn(key, copy_schema.SITE_KEYS, key)
            self.assertTrue(copy_schema.key_label(key) == key)
            node = copy
            for part in key.split("."):
                node = node[part]
            self.assertIsInstance(node, str, key)
            self.assertTrue(node, key)
        layers = {item["id"] for item in copy["layers"]}
        self.assertIn("history-lexicon-points", layers)

    def test_map_js_wires_the_layer(self):
        """map.js 认这一层：独立图层组、图例条目、只在历史年代上图。"""
        source = (REPO / "map.js").read_text(encoding="utf-8")
        self.assertIn("data/historical-lexicon-points.json", source)
        self.assertIn("history-lexicon-points", source)
        self.assertIn("lexiconPane", source)
        self.assertIn("syncLexiconLayer", source)


if __name__ == "__main__":
    unittest.main()
