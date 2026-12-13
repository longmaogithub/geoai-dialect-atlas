"""MCPDict 字表管道的栏目 / 语法标注判定、概念映射与产物幂等验收。"""
import json
import unittest
from collections import Counter
from pathlib import Path

from analysis import build_survey_corpus_ext as ext

ROOT = Path(__file__).resolve().parents[1]

# 仓库外映射草案标为「疑似栏目/备注」的 27 条释义：必须全部被规则归类，一条不多一条不少。
XUZHOU_ANNOTATIONS = {
    "运河镇、土山镇语音", "戴圩镇、燕子埠镇语音", "运河镇语音", "姓",
    "土山镇、戴圩镇、燕子埠镇语音", "舊", "动词", "名词", "拟声词", "土山镇语音", "名", "新",
    "动", "戴圩镇语音", "老派", "运河镇、戴圩镇、燕子埠镇语音", "介詞", "嘆詞",
    "名词,土山镇、戴圩镇、燕子埠镇语音", "土运河镇、山镇语音", "形容词", "新派", "燕子埠镇语音",
    "象聲詞", "运河镇、土山镇、戴圩镇语音", "运河镇、土山镇、燕子埠镇语音",
    "钻研,戴圩镇、燕子埠镇语音",
}


class AnnotationRuleTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.variants = ext.base.load_variant_map()
        cls.rows = []
        for name in ext.XUZHOU_TABLES:
            rows, _ = ext.parse_words_table(name)
            cls.rows.extend(rows)

    def test_every_reviewed_annotation_is_classified(self):
        found = Counter(row["concept"] for row in self.rows
                        if ext.annotation_rule(row["concept"], self.variants))
        self.assertEqual(set(found), XUZHOU_ANNOTATIONS)
        self.assertEqual(sum(found.values()), 357)

    def test_rules_stay_conservative(self):
        # 形似标注但整串不命中的，一律不归类，只进待确认清单。
        for gloss in ("北京语音", "叹词,表示疑问", "动词,用簸箕上下颠动", "量词:一~屎",
                      "1勒索;2勒脖子", "棺材", "擦过"):
            self.assertIsNone(ext.annotation_rule(gloss, self.variants), gloss)
        self.assertEqual(ext.review_reason("北京语音", self.variants)[0],
                         "以「语音」结尾但前面没有行政区划标记字")
        self.assertEqual(ext.review_reason("叹词,表示疑问", self.variants)[0],
                         "分段含标注词，整串未归类")
        self.assertIsNone(ext.review_reason("棺材", self.variants))

    def test_closed_term_list_is_normalized(self):
        for term in ("舊", "介詞", "嘆詞", "象聲詞", "擬聲詞", "數", "動"):
            self.assertIsNotNone(ext.annotation_rule(term, self.variants), term)
        self.assertEqual(ext.annotation_rule("运河镇语音", self.variants), "分点语音")
        self.assertEqual(ext.annotation_rule("姓", self.variants), "姓氏")
        self.assertEqual(ext.annotation_rule("名", self.variants), "词性缩写")


class ConceptMappingTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.variants = ext.base.load_variant_map()
        cls.names = ext.existing_concept_names(cls.variants)

    def test_only_approved_glosses_are_mapped(self):
        self.assertEqual(len(ext.APPROVED_CONCEPT_GLOSSES), 36)
        self.assertEqual(ext.concept_mapping("棺材", self.names, self.variants), "棺材")
        # 规则命中但未经用户确认的释义不写进数据。
        self.assertIsNone(ext.concept_mapping("蜈蚣", self.names, self.variants))
        # 同名概念不止一个时不替用户挑。
        self.assertIsNone(ext.concept_mapping("欺骗", self.names, self.variants))
        self.assertIsNone(ext.concept_mapping("擦过", self.names, self.variants))


class CorpusTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.corpus = json.loads((ROOT / "data" / "survey-corpus-ext.json").read_text("utf8"))
        cls.records = cls.corpus["records"]
        cls.xuzhou = {f"{ext.PLACE_PREFIX}{index:03d}"
                      for index in range(len(ext.REGION_TABLES) + 1, len(ext.REGION_TABLES) + 8)}
        cls.words = [r for r in cls.records if r["sourceId"] == ext.WORDS_SOURCE_ID]
        cls.chars = [r for r in cls.records if r["sourceId"] == ext.SOURCE_ID]

    def test_committed_file_matches_generator(self):
        payload, _ = ext.build()
        self.assertEqual((ROOT / "data" / "survey-corpus-ext.json").read_bytes(), ext.render(payload))

    def test_annotations_moved_to_character_source(self):
        moved = [r for r in self.chars if r["placeId"] in self.xuzhou]
        self.assertEqual(len(moved), 357)
        self.assertEqual({r["concept"] for r in moved}, XUZHOU_ANNOTATIONS)
        for record in moved:
            self.assertTrue(record["note"].startswith("字表栏目/语法标注"), record["id"])
            self.assertTrue(record["concept"])
        # 词条来源里不再残留栏目 / 语法标注。
        self.assertFalse([r for r in self.words if r["concept"] in XUZHOU_ANNOTATIONS])

    def test_xuzhou_totals(self):
        per_place = Counter(r["placeId"] for r in self.words + [r for r in self.chars
                                                               if r["placeId"] in self.xuzhou])
        self.assertEqual(sum(per_place.values()), 1594)
        self.assertEqual(len(self.words), 1237)
        self.assertEqual(per_place["p-mcp-025"], 707)

    def test_character_cap_is_untouched(self):
        counted = Counter(r["placeId"] for r in self.chars
                          if not (r.get("note") or "").startswith("字表栏目/语法标注"))
        self.assertEqual(max(counted.values()), ext.MAX_PER_PLACE)
        self.assertEqual(ext.MAX_PER_PLACE, 15)

    def test_mapped_records_keep_original_gloss(self):
        mapped = [r for r in self.words if r["gloss"]]
        self.assertEqual(len(mapped), 43)
        self.assertEqual({r["gloss"] for r in mapped}, set(ext.APPROVED_CONCEPT_GLOSSES))
        variants = ext.base.load_variant_map()
        names = ext.existing_concept_names(variants)
        for record in mapped:
            # concept 写的是现有概念名，原释义留在 gloss 里可回退。
            self.assertIn(record["concept"], names[ext.to_simplified(record["gloss"], variants)])


if __name__ == "__main__":
    unittest.main()
