"""历史文献区域「今多属」旁挂表的口径验收。

跑法（仓库根目录）::

    python -m unittest tests.test_build_historical_modern_links
"""
import copy
import json
import unittest
from pathlib import Path

from analysis import build_historical_modern_links as links

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


class LinkTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.atlas = links.load_js(links.ATLAS_JS, links.ATLAS_PREFIX)
        cls.modern = links.load_js(links.MODERN_JS, links.MODERN_PREFIX)
        cls.years = links.load_js(links.YEARS_JS, links.YEARS_PREFIX)
        cls.payload = links.build(cls.atlas, cls.modern, cls.years)
        cls.records = cls.payload["records"]
        cls.groups, cls.areas, cls.area_group = links.modern_names(cls.modern)

    # ------------------------------------------------------------------ 范围
    def test_scope_is_every_literary_region(self):
        regions = [record["id"] for record in links.region_records(self.atlas)]
        self.assertEqual(len(regions), 173)
        self.assertEqual(list(self.records), regions)
        for record_id, item in self.records.items():
            self.assertEqual(item["kind"], "region")
            self.assertEqual(item["name"],
                             next(r["name"] for r in links.region_records(self.atlas) if r["id"] == record_id))

    def test_ids_are_the_ones_the_lexicon_uses(self):
        """词表 words[].historyId 与本表的 key 是同一套 atlas 记录 id。"""
        lexicon = json.loads((DATA / "historical-lexicon.json").read_text("utf8"))
        history_ids = {word["historyId"] for passage in lexicon["passages"]
                       for word in passage["words"] if word.get("historyId")}
        self.assertTrue(history_ids)
        every_id = {record["id"] for era in self.atlas["eras"] for record in era.get("records", [])}
        self.assertEqual(history_ids - every_id, set())
        region_ids = set(self.records)
        self.assertTrue(history_ids & region_ids)
        self.assertEqual((history_ids & region_ids) - region_ids, set())

    # ------------------------------------------------------------ 评估报告结论
    def test_pinned_conclusions(self):
        wuyang = self.records["han-wuyang"]
        self.assertEqual((wuyang["level"], wuyang["modern"], wuyang["today"], wuyang["label"]),
                         ("A", "吴语", ["吴语"], "今多属吴语"))
        self.assertAlmostEqual(wuyang["share"], 0.67, places=2)

        liangyi = self.records["han-liangyi"]
        self.assertEqual((liangyi["level"], liangyi["modern"], liangyi["today"]),
                         ("B", "西南官话", ["西南官话"]))
        self.assertAlmostEqual(liangyi["share"], 0.99, places=2)
        self.assertFalse(liangyi["continuity"])

        song_wu = self.records["song-wu"]
        self.assertEqual((song_wu["level"], song_wu["modern"]), ("A", "吴语"))
        self.assertAlmostEqual(song_wu["share"], 0.849, places=2)

        zhaowei = self.records["han-zhaowei"]
        self.assertEqual((zhaowei["level"], zhaowei["show"], zhaowei["today"], zhaowei["label"]),
                         ("C", False, [], ""))
        self.assertEqual([entry["name"] for entry in zhaowei["areas"][:2]],
                         ["冀鲁官话", "晋语"])
        self.assertAlmostEqual(zhaowei["areas"][0]["share"], 0.50, places=2)
        self.assertAlmostEqual(zhaowei["areas"][1]["share"], 0.41, places=2)

        nan = self.records["song-nan"]
        self.assertEqual((nan["level"], nan["show"]), ("C", False))
        self.assertEqual(len(nan["groups"]), 9)
        self.assertIn("永不加注", nan["note"])

    def test_wu_line_is_the_only_a_line(self):
        a_level = sorted(rid for rid, item in self.records.items() if item["level"] == "A")
        self.assertEqual(a_level, ["han-wuyang", "mingqing-wu", "song-hang", "song-wu"])
        for record_id in a_level:
            self.assertIn(record_id, links.CONTINUITY)
            self.assertTrue(links.CONTINUITY[record_id]["reason"])
            self.assertTrue(links.CONTINUITY[record_id]["sources"])
            self.assertTrue(self.records[record_id]["continuity"])
            self.assertGreaterEqual(self.records[record_id]["share"], links.DOMINANT)

    # ------------------------------------------------------------------ 口径
    def test_levels_and_show_agree(self):
        for record_id, item in self.records.items():
            self.assertIn(item["level"], ("A", "B", "C"), record_id)
            self.assertEqual(item["show"], item["level"] != "C", record_id)
            self.assertEqual(item["continuity"], item["level"] == "A", record_id)
            self.assertEqual(bool(item["today"]), item["show"], record_id)
            self.assertEqual(item["label"],
                             ("今多属" + "、".join(item["today"])) if item["today"] else "",
                             record_id)
            self.assertTrue(item["note"], record_id)

    def test_today_is_dialect_area_level_and_never_bare_mandarin(self):
        for record_id, item in self.records.items():
            for name in item["today"]:
                self.assertIn(name, self.areas, record_id)
                self.assertNotEqual(name, links.MANDARIN_GROUP, record_id)
            self.assertIn(item["modern"], self.areas, record_id)

    def test_shares_are_a_distribution(self):
        for record_id, item in self.records.items():
            for field in ("groups", "areas"):
                entries = item[field]
                self.assertAlmostEqual(sum(entry["share"] for entry in entries), 1.0, places=2,
                                       msg=record_id)
                for entry in entries:
                    self.assertGreater(entry["share"], 0)
            self.assertEqual(item["areas"][0]["name"], item["modern"], record_id)
            self.assertEqual(item["areas"][0]["share"], item["share"], record_id)
            self.assertEqual(item["units"] > 0, item["records"] > 0, record_id)

    def test_mandarin_needs_the_stricter_threshold(self):
        """首位是官话下面的方言区时，占比必须 ≥ MANDARIN_DOMINANT 才能加注。"""
        for record_id, item in self.records.items():
            if item["level"] == "C" or record_id in links.LINEAGE_B:
                continue
            if self.area_group[item["modern"]] == links.MANDARIN_GROUP:
                self.assertGreaterEqual(item["share"], links.MANDARIN_DOMINANT, record_id)
            else:
                self.assertGreaterEqual(item["share"], links.DOMINANT, record_id)

    def test_no_region_is_annotated_over_taiwan(self):
        """现代层在台湾与香港没有几何；伸进去的区域必须不加注。"""
        probes = links.no_geometry_provinces(self.modern)
        self.assertEqual(sorted(probes), ["台湾省", "香港特别行政区"])
        for record_id, item in self.records.items():
            note = item["note"]
            if "没有几何" in note:
                self.assertFalse(item["show"], record_id)

        atlas = copy.deepcopy(self.atlas)
        for era in atlas["eras"]:
            for record in era.get("records", []):
                if record["id"] == "song-qin":  # 秦地本来是 B 档
                    record["coordinates"] = [[26.0, 119.5], [26.0, 122.5],
                                             [21.5, 122.5], [21.5, 119.5]]
        moved = links.build(atlas, self.modern, self.years)["records"]["song-qin"]
        self.assertEqual((moved["level"], moved["show"], moved["today"]), ("C", False, []))
        self.assertIn("台湾省", moved["note"])

    def test_never_list_can_not_be_annotated(self):
        for record_id in links.NEVER:
            self.assertEqual(self.records[record_id]["level"], "C", record_id)
            self.assertFalse(self.records[record_id]["show"], record_id)

    # ------------------------------------------------------------------ 校验
    def test_generated_payload_passes_validation(self):
        self.assertEqual(links.validate(self.payload, self.atlas, self.modern), [])

    def test_validation_rejects_a_fabricated_a_level(self):
        tampered = copy.deepcopy(self.payload)
        tampered["records"]["han-liangyi"]["level"] = "A"
        tampered["records"]["han-liangyi"]["continuity"] = True
        problems = links.validate(tampered, self.atlas, self.modern)
        self.assertTrue(any("han-liangyi" in problem for problem in problems))

    def test_validation_rejects_a_bare_mandarin_label(self):
        tampered = copy.deepcopy(self.payload)
        item = tampered["records"]["han-sanfu"]
        item["today"] = ["官话"]
        item["label"] = "今多属官话"
        problems = links.validate(tampered, self.atlas, self.modern)
        self.assertTrue(any("裸「官话」" in problem for problem in problems))

    def test_validation_rejects_a_missing_region(self):
        tampered = copy.deepcopy(self.payload)
        del tampered["records"]["han-wuyang"]
        problems = links.validate(tampered, self.atlas, self.modern)
        self.assertTrue(any("缺少文献区域 han-wuyang" in problem for problem in problems))

    def test_build_is_deterministic(self):
        again = links.build(self.atlas, self.modern, self.years)
        self.assertEqual(links.render(again), links.render(self.payload))

    # ------------------------------------------------------------------ 产物
    def test_committed_file_matches_generator(self):
        text = (DATA / "historical-modern-links.js").read_text("utf8")
        self.assertEqual(text, links.render(self.payload))
        self.assertTrue(text.startswith(links.HEADER))
        self.assertIn(links.LINKS_PREFIX, text)

    def test_check_mode_passes(self):
        self.assertEqual(links.main(["--check"]), 0)

    def test_describe_differences_points_at_the_changed_record(self):
        tampered = copy.deepcopy(self.payload)
        tampered["records"]["song-wu"]["level"] = "B"
        notes = links.describe_differences(tampered, self.payload)
        self.assertEqual(len(notes), 1)
        self.assertIn("records.song-wu", notes[0])


if __name__ == "__main__":
    unittest.main()
