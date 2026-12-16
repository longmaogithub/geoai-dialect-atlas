"""跨期参照、证据隔离、词例回查与模型产物的回归测试。"""
import json
from pathlib import Path
import sys
import unittest

from shapely.geometry import MultiPolygon, Point, Polygon

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "analysis"))
import build_historical_comparison as model


class ComparisonTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        cls.rows = cls.data["records"]
        cls.periods = model.load_js(model.DATA / "historical-periods.js", "window.ATLAS_PERIODS = ")["records"]

    def test_each_period_counts_once_and_context_never_votes(self):
        rows = {rid: {"track": "a", "role": role} for rid, role in
                zip("abcdxyz", ["area", "area", "area", "reading", "local", "broad", "context"])}
        dates = {rid: {"periodId": period, "appearYear": 100 * int(period)}
                 for rid, period in zip(rows, "1123456")}
        masks = dict(a={1, 2, 4}, b={1, 2}, c={1, 3}, d={2, 3}, x={4}, y={4}, z={4})
        tracks, zones = model.reconstruct({"tracks": [{"id": "a", "name": "甲", "color": "red"}]},
                                          rows, masks, dates)
        self.assertEqual(tracks["a"]["reference"], {1, 2, 3})
        self.assertEqual(tracks["a"]["windows"], ["1", "2", "3"])
        self.assertEqual(tracks["a"]["robustUnits"], 0)
        self.assertNotIn("overlapUnits", rows["d"])
        self.assertEqual([z["overlap"] for z in zones if "a" in z["records"]], [{1, 2}])
        self.assertFalse(any(set(z["records"]) & set("dxyz") for z in zones))

    def test_one_period_does_not_imply_continuity(self):
        self.assertEqual(model.consensus({"a": {1, 2}}), (set(), 2))
        windows = {"a": {1, 2}, "b": {1, 2}, "c": {1}, "d": {1, 2}, "e": {1, 3}}
        self.assertEqual(model.consensus(windows), ({1, 2}, 3))
        del windows["a"]
        self.assertEqual(model.consensus(windows, 3)[0], {1})

    def test_temporal_distance_and_duplicates(self):
        self.assertEqual(model.temporal_support({1}, 400, []), 0)
        others = [(100, {1}), (100, {1}), (400, {1}), (700, {1})]
        self.assertEqual(model.temporal_support({1}, 400, others), 0.5)
        self.assertEqual(model.temporal_support({1, 2}, 400, others), 0.25)
        self.assertEqual(model.temporal_support({1}, 400, [(1000, {1})]), 0.125)

    def test_all_regions_catalogued_once(self):
        config = model.load_json(model.DATA / "historical-tracks.json")
        ids = {r["id"] for era in model.geo.load_atlas()["eras"] for r in era.get("records", [])
               if r["kind"] == "region"}
        self.assertEqual(set(model.index_tracks(config, ids)), set(self.rows))
        config["tracks"][0]["roles"]["broad"].append("song-wu")
        with self.assertRaisesRegex(ValueError, "重复编目"):
            model.index_tracks(config, ids)

    def test_no_false_expansion_or_shrinkage(self):
        for rid, track, role in [
            ("donghan-yizhou-region", "bashu", "area"), ("weijin-guopu-shu", "bashu", "people"),
            ("weijin-wuchu", "wuchu", "broad"), ("song-hang", "wu", "local"),
            ("suitang-jiangnan", "wu", "reading"), ("beisong-liangzhe", "wu", "reading"),
            ("beisong-jiangnan", "jiangnan", "context")]:
            row = self.rows[rid]
            self.assertEqual((row["track"], row["role"]), (track, role))
            self.assertEqual("overlapUnits" in row, role == "area")
        for tid in ("wu", "bashu"):
            track = self.data["tracks"][tid]
            self.assertGreater(track["robustUnits"], 0)
            self.assertLessEqual(track["robustUnits"], self.data["shapes"][track["reference"]]["units"])

    def test_shapes_valid_and_labels_inside(self):
        for i, shape in enumerate(self.data["shapes"]):
            geometry = MultiPolygon([Polygon(p[0], p[1:]) for p in shape["coordinates"]])
            self.assertTrue(geometry.is_valid, i)
            self.assertTrue(geometry.covers(Point(shape["point"])), i)
        for zone in self.data["zones"]:
            group = {(self.rows[r]["track"], self.periods[r]["periodId"]) for r in zone["records"]}
            self.assertEqual(len(group), 1)
            self.assertTrue(all(self.rows[r]["role"] == "area" for r in zone["records"]))
            self.assertTrue(0 <= zone["support"] <= 1)

    def test_comparable_words_have_sources_and_different_periods(self):
        words = {w["id"]: w for w in self.data["words"]}
        self.assertEqual(len(words), len(self.data["words"]))
        for word in words.values():
            self.assertEqual(word["period"], self.periods[word["record"]]["periodId"])
            self.assertTrue(self.data["sources"][word["source"]][1].startswith("https://"))
        by_pair = {(m["track"], m["form"]): m for m in self.data["matches"]}
        for pair in [("wu", "落蘇"), ("bashu", "矔")]:
            self.assertIn(pair, by_pair)
        for match in by_pair.values():
            group = [words[k] for k in match["items"]]
            self.assertGreater(len({w["period"] for w in group}), 1)
            self.assertEqual({(w["concept"], w["form"]) for w in group}, {(match["concept"], match["form"])})
        self.assertEqual(words["hist-mianshui-song-luosu"]["period"], "suitang")
        self.assertIn("北宋", words["hist-mianshui-song-luosu"]["date"])
