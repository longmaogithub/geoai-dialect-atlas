"""导入脚本的验收测试。

测试只通过 build_lexicon.build() 的产物和仓库内已提交的数据文件观察行为，
不触碰脚本内部实现。
"""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))

import build_lexicon  # noqa: E402


class UpstreamImportTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.payload, cls.report = build_lexicon.build()
        cls.records = {record["id"]: record for record in cls.payload["records"]}
        cls.concepts = {concept["id"]: concept for concept in cls.payload["concepts"]}

    def test_every_upstream_form_becomes_one_record(self) -> None:
        survey = [record for record in self.payload["records"] if record["type"] == "survey"]
        self.assertEqual(len(survey), 18059)
        self.assertEqual(len({record["id"] for record in survey}), 18059)

    def test_report_reconciles_with_upstream_counts(self) -> None:
        upstream = self.report["upstream"]
        self.assertEqual(upstream["concepts"], 905)
        self.assertEqual(upstream["forms"], 18059)
        self.assertEqual(upstream["places"], 18)

    def test_concepts_and_places_match_upstream(self) -> None:
        self.assertEqual(len([c for c in self.payload["concepts"] if not c["id"].startswith("hist:")]), 905)
        self.assertEqual(len(self.payload["concepts"]), 1221)
        survey_places = [place for place in self.payload["places"] if place["kind"] == "survey"]
        self.assertEqual(len(survey_places), 18)

    def test_records_keep_page_and_source_form_from_raw_wordlist(self) -> None:
        beijing = self.records["Beijing-48_chinesenewyearseve-1"]
        self.assertEqual(beijing["page"], 24)
        self.assertEqual(beijing["form"], "大年三十")
        self.assertEqual(beijing["sourceForm"], "大年三十兒")
        self.assertEqual(beijing["ipa"], "ta⁵¹nian³⁵san⁵⁵ʂʅr³⁵")
        self.assertEqual(beijing["concept"], "除夕")

        suzhou = self.records["Suzhou-159_eggplant-1"]
        self.assertEqual(suzhou["page"], 80)
        self.assertEqual(suzhou["form"], "綠素")
        self.assertEqual(suzhou["ipa"], "loʔ²³səu⁵¹³₂₁")

    def test_same_place_keeps_every_form(self) -> None:
        suzhou = [
            record
            for record in self.payload["records"]
            if record["place"] == "Suzhou" and record["concept"] == "茄子"
        ]
        self.assertEqual([record["form"] for record in suzhou], ["綠素", "茄子"])

    def test_same_form_keeps_every_concept(self) -> None:
        concepts = {record["concept"] for record in self.payload["records"] if record["form"] == "俺"}
        self.assertGreater(len(concepts), 1)

    def test_digitizer_artifacts_are_removed_from_forms(self) -> None:
        self.assertEqual(self.records["Xiamen-407_boy-1"]["form"], "囗埔仔")
        self.assertEqual(self.records["Yangjiang-223_jiaaocostume-1"]["form"], "衲仔")
        self.assertEqual(self.records["Xiamen-407_boy-1"]["sourceForm"], "!埔仔")

    def test_records_without_indexable_characters_are_flagged(self) -> None:
        missing = [record for record in self.payload["records"] if record.get("written") is False]
        self.assertEqual(len(missing), 485)
        self.assertEqual(len(self.report["unindexable"]["recordIds"]), 485)
        self.assertEqual(
            self.report["unindexable"]["byReason"],
            {
                "form_is_placeholder_only": 430,
                "source_form_empty": 26,
                "source_marks_missing_character": 29,
            },
        )
        for record in missing:
            self.assertEqual(record["form"], "")
            self.assertEqual(record["formKey"], "")
            self.assertTrue(record["ipa"])
        # 独立复核：词形里至少有一个真正的汉字，才算有可索引的字形。
        def is_han(char: str) -> bool:
            # 历史词例含《方言》郭璞注的生僻字，落在 CJK 扩展区，同样是汉字。
            return (
                "\u4e00" <= char <= "\u9fff"
                or "\u3400" <= char <= "\u4dbf"
                or "\U00020000" <= char <= "\U0002ffff"
            )

        for record in self.payload["records"]:
            if record["type"] == "survey":
                indexable = any(
                    "\u4e00" <= char <= "\u9fff" and char not in "囗□!" for char in record["form"]
                )
            else:
                indexable = any(is_han(char) and char not in "囗□!" for char in record["form"])
            self.assertEqual(indexable, record.get("written") is not False, record["id"])
        # 原书占位符保留在 sourceForm，原始词表词形栏为空的记录没有 sourceForm。
        self.assertEqual(self.records["Chengdu-573_benddown-1"]["sourceForm"], "!")
        self.assertNotIn("sourceForm", self.records["Xiamen-566_bury-2"])

    def test_place_names_are_simplified_and_keep_the_upstream_spelling(self) -> None:
        places = {place["id"]: place for place in self.payload["places"]}
        self.assertEqual(places["Yangzhou"]["name"], "扬州")
        self.assertEqual(places["Yangzhou"]["nameUpstream"], "揚州")
        self.assertEqual(places["Beijing"]["name"], "北京")
        self.assertEqual(places["Beijing"]["nameUpstream"], "北京")

    def test_concepts_use_upstream_gloss_and_keep_local_alias(self) -> None:
        self.assertEqual(self.concepts["1_sun"]["name"], "太阳")
        self.assertEqual(self.concepts["1_sun"]["gloss"], "太陽")
        self.assertEqual(self.concepts["151_sweetpotato"]["name"], "甘薯")
        self.assertEqual(self.concepts["151_sweetpotato"]["aliases"], ["番薯"])
        self.assertEqual(self.concepts["159_eggplant"]["pinyinKey"], "jiazi")

    def test_historical_records_are_preserved(self) -> None:
        historical = [
            record for record in self.payload["records"] if record["type"] == "historical"
        ]
        self.assertEqual(len(historical), 440)
        self.assertEqual(self.report["imported"]["byEra"],
                         {"汉代": 137, "魏晋南北朝": 65, "宋代": 66, "明清": 172})
        self.assertEqual(self.records["hist-fangyan-han-lifu"]["form"], "李父")
        tiger = self.records["hist-fangyan-han-wutu"]
        self.assertEqual(tiger["form"], "於䖘")
        self.assertIn("於菟", tiger["formAliases"])
        self.assertNotIn("ipa", tiger)
        self.assertEqual(self.records["hist-nongzhengquanshu-mingqing-fanshu"]["concept"], "甘薯")
        self.assertNotEqual(self.records["hist-nongzhengquanshu-mingqing-ganshu"]["concept"], "甘薯")
        places = {p["id"]: p for p in self.payload["places"] if p["kind"] == "historical"}
        # 历史区域按文献地图要素登记，允许有区域暂时没有词例，但每条词例的区域必须存在。
        self.assertLessEqual({r["historyId"] for r in historical}, set(places))
        variants = build_lexicon.load_variant_map()

        def simplified(text: str) -> str:
            return "".join(variants.get(char, char) for char in text)

        for record in historical:
            place = places[record["place"]]
            source = self.payload["sources"][record["source"]]
            self.assertTrue(record["date"] and record["era"] != "近现代")
            self.assertEqual(self.concepts[record["conceptId"]]["name"], record["concept"])
            # 词形必须能回查到引文原串：先按原串比对；引文是繁体或异体原刻、
            # 词形按简体录入时，按 OpenCC 逐字归一后仍要能在引文里定位到原串。
            form, quote = record["form"], record["quote"]
            index = quote.find(form)
            if index < 0:
                index = simplified(quote).find(simplified(form))
                self.assertGreaterEqual(index, 0, record["id"])
                self.assertEqual(
                    simplified(quote[index:index + len(form)]), simplified(form), record["id"]
                )
            self.assertTrue(place["nameUpstream"] and place["precision"])
            self.assertFalse({"longitude", "latitude", "coordinates"} & (place.keys() | record.keys()))
            self.assertTrue(source["name"] and source["edition"] and "卷" in source["locator"])
            self.assertTrue(source["url"].startswith("https://"))
            # anchor 用于原文网页的文本片段高亮，必须是引文的逐字片段。
            if "anchor" in record:
                self.assertIn(record["anchor"], quote)

    def test_legacy_subset_is_merged_without_duplicates(self) -> None:
        self.assertEqual(self.report["imported"]["legacyRowsRead"], 60)
        self.assertEqual(self.report["merged"]["total"], 60)
        self.assertEqual(
            self.report["merged"]["byReason"], {"legacy_subset_duplicate": 60}
        )
        self.assertEqual(len(self.payload["records"]), 18499)
        self.assertEqual(len(self.records), 18499)

    def test_build_is_idempotent(self) -> None:
        first_payload, first_report = build_lexicon.build()
        second_payload, second_report = build_lexicon.build()
        self.assertEqual(build_lexicon.render_json(first_payload), build_lexicon.render_json(second_payload))
        self.assertEqual(first_report, second_report)

    def test_committed_artifacts_match_the_source_data(self) -> None:
        self.assertEqual(
            (ROOT / "data" / "lexicon-records.json").read_text(encoding="utf-8"),
            build_lexicon.render_json(self.payload),
        )
        self.assertEqual(
            (ROOT / "data" / "lexicon-import-report.json").read_text(encoding="utf-8"),
            json.dumps(self.report, ensure_ascii=False, indent=2) + "\n",
        )
        self.assertEqual(
            (ROOT / "docs" / "beidasinitic-import-report.md").read_text(encoding="utf-8"),
            build_lexicon.render_report_markdown(self.payload, self.report),
        )


if __name__ == "__main__":
    unittest.main()
