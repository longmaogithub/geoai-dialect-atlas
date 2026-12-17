"""同地字音对照。多读、不同调查点、缺项都不能混成音变。"""
import hashlib
import unittest

from analysis import build_sound_comparison as sounds


class SoundTests(unittest.TestCase):
    def test_category_ignores_tone_and_historical_index(self):
        self.assertEqual(sounds.category("nasal", "sin1〚先音齊平〛"), "-n")
        self.assertEqual(sounds.category("nasal", "sin8"), "-n")
        self.assertEqual(sounds.category("nasal", "siŋ1"), "-ŋ")
        self.assertEqual(sounds.category("stop", "sɛp8"), "-p")
        self.assertEqual(sounds.category("stop", "ʒəʔ8"), "-ʔ")
        self.assertEqual(sounds.category("dental", "tɕʰi1"), "舌面音")
        self.assertEqual(sounds.category("dental", "sɿ1"), "舌尖音")
        for ipa in ["", "si(n)1", "si1/sin1", "sin2-", "sin1=", "sinn?", "si", "sĩ1"]:
            self.assertIsNone(sounds.category("nasal", ipa), ipa)

    def test_exclude_uncertain_register_multireading_and_missing(self):
        left = [[1, "心", "sin1", False], [2, "音", "im1", True],
                [3, "金", "kin1", False], [4, "金", "kim2", False]]
        right = [[5, "心", "siŋ1", False], [6, "音", "in1", False],
                 [7, "金", "kin1", False], [8, "林", "lim2", False]]
        self.assertEqual(sounds.match_rows(left, right, "nasal", "心音金林"), [["心", 1, 5, "-n", "-ŋ"]])
        self.assertEqual(sounds.match_rows(left, [], "nasal", "心音金林"), [])

    def test_real_tables_keep_sources_and_do_not_change_earlier_periods(self):
        snapshot = sounds.load(sounds.SNAPSHOT)
        data = sounds.build(snapshot)
        self.assertEqual(len(data["tables"]), 13)
        self.assertEqual({item["place"] for item in data["pairs"]}, {"宜兴", "上海", "福安", "建阳", "厦门"})
        self.assertTrue(all(item["period"] in ("qing", "modern") for item in data["tables"].values()))
        for pair in data["pairs"]:
            for group in pair["groups"]:
                self.assertGreaterEqual(len(group["matches"]), sounds.MIN_SHARED)
                for glyph, a, b, *_ in group["matches"]:
                    for key, line in ((pair["left"], a), (pair["right"], b)):
                        self.assertEqual(data["tables"][key]["rows"][str(line)][0], glyph)
        self.assertTrue(any(g["different"] for pair in data["pairs"] for g in pair["groups"]))
        self.assertTrue(any(g["different"] < len(g["matches"]) for p in data["pairs"] for g in p["groups"]))
        snapshot["tables"]["上海"]["rows"] = []
        self.assertNotIn("上海", [p["place"] for p in sounds.build(snapshot)["pairs"]])

    def test_snapshot_integrity(self):
        self.assertEqual(hashlib.sha256(sounds.SNAPSHOT.read_bytes()).hexdigest(),
                         "7a8cfb6c9509605b7d9499d10dbb9d6cf1e6864af08d68fce9db0a65726d448b")
        snapshot = sounds.load(sounds.SNAPSHOT)
        self.assertEqual(sounds.encoded(sounds.build(snapshot)), sounds.OUT.read_bytes())
        snapshot["tables"]["上海"]["sha1"] = "0000"
        with self.assertRaises(ValueError):
            sounds.build(snapshot)

    def test_no_double_counting_and_no_substitution_when_a_source_is_removed(self):
        probes = "".join(chars for _, chars in sounds.GROUPS.values())
        self.assertEqual(len(probes), len(set(probes)))
        samples = sounds.load(sounds.SNAPSHOT)
        data = sounds.build(samples)
        for key, source in samples["tables"].items():
            old = source["rows"]
            source["rows"] = []
            expected = [p for p in data["pairs"] if key not in (p["left"], p["right"])]
            self.assertEqual(sounds.build(samples)["pairs"], expected)
            source["rows"] = old
