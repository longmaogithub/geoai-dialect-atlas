"""两部词表的来源、地理覆盖和去重验收。"""
import csv
import json
import unittest
from pathlib import Path

from analysis import build_surveys as surveys

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


class SurveyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.extra, cls.report = surveys.build()
        cls.baseline = json.loads((DATA / "lexicon-records.json").read_text("utf8"))
        cls.places = {p["id"]: p for p in cls.extra["places"]}
        cls.rows = [r for r in cls.baseline["records"] + cls.extra["records"] if r["type"] == "survey"]

    def test_every_source_row_is_traceable(self):
        with (surveys.UPSTREAM / "cldf/forms.csv").open(encoding="utf8", newline="") as src:
            rows = list(csv.DictReader(src))
        self.assertEqual(len(rows), len(self.extra["records"]))
        self.assertEqual(len(rows), 4302)
        self.assertEqual(len(self.rows), len({r["id"] for r in self.rows}))
        self.assertEqual(len(self.extra["concepts"]), 203)
        for line, (row, r) in enumerate(zip(rows, self.extra["records"]), 2):
            self.assertEqual((r["originalId"], r["sourceLine"], r["place"], r["originalCharacters"], r["ipa"]),
                             (row["ID"], line, row["Language_ID"], row["Chinese_Characters"], row["Form"]))
            self.assertTrue(self.places[r["place"]]["precision"])
            self.assertEqual(self.extra["sources"][r["source"]]["origin"], row["Source"])
        self.assertEqual(sum(not r["written"] for r in self.extra["records"]), 16)
        self.assertEqual(self.extra["sources"]["liu2007"]["surveyPeriod"], "未注明")
        self.assertEqual(self.extra["sources"]["liu2007"]["publishedYear"], 2007)

    def test_every_region_independently(self):
        atlas = json.loads((DATA / "dialect-atlas.js").read_text("utf8").split("=", 1)[1].strip().rstrip(";"))
        nodes = {n["id"]: n for n in atlas["nodes"] if n["level"] in ("group", "area")}
        self.assertEqual(set(nodes), {n["id"] for n in self.report["nodes"]})
        for node in self.report["nodes"]:
            field = "group" if node["level"] == "group" else "region"
            provinces = {p["name"] for p in nodes[node["id"]]["stats"]["provinces"]}
            for stage in ("before", "after"):
                rows = [r for r in self.rows if self.places[r["place"]][field] == node["name"]
                        and (stage == "after" or r["source"] == "beida1964")]
                ids = {r["place"] for r in rows}
                sources = {r["source"] for r in rows}
                metrics = node[stage]
                self.assertEqual(metrics["places"], sorted(ids))
                self.assertEqual(metrics["points"], len(ids))
                self.assertEqual(metrics["sources"], len(sources))
                self.assertEqual(metrics["sourceIds"], sorted(sources))
                self.assertEqual(metrics["concepts"], len({r["concept"] for r in rows}))
                self.assertEqual(metrics["records"], len(rows))
                self.assertEqual(set(metrics["missing"]), provinces - {self.places[i]["province"] for i in ids})
        area_gaps = {n["name"] for n in self.report["nodes"] if n["level"] == "area" and not n["after"]["points"]}
        self.assertEqual(area_gaps, {"兰银官话", "土话", "儋州话", "乡话", "军话", "长流土话", "疍家话", "迈话"})

    def test_no_double_count_for_shared_sites_or_synonyms(self):
        total = self.report["total"]
        self.assertEqual((total["before"]["points"], total["after"]["points"]), (18, 25))
        self.assertEqual((total["before"]["records"], total["after"]["records"]), (18059, 22361))
        self.assertEqual((total["before"]["concepts"], total["after"]["concepts"]), (905, 1022))
        self.assertEqual(sum(len(p["sourceIds"]) == 2 for p in self.places.values()), 12)
        self.assertEqual(self.report["sites"]["Suzhou"]["after"]["sources"], 2)
        self.assertEqual(self.report["sites"]["Nanjing"]["after"]["points"], 1)
        self.assertEqual(self.report["sites"]["Nanjing"]["after"]["records"], 229)
        self.assertEqual(self.places["Guilin"]["groupUpstream"], "Pinghua")
        self.assertEqual(self.places["Guilin"]["region"], "平话")

    def test_same_name_places_requotation_and_independent_source(self):
        # 构造同名异地与转引，测试不向生产词表引入模拟资料。
        places = {k: {"id": k, "name": "同名", "province": p, "group": "大区", "region": "区"}
                  for k, p in (("A", "甲"), ("B", "乙"))}
        sources = {"beida1964": {"origin": "first"}, "reprint": {"origin": "first"}, "other": {"origin": "second"}}
        row = dict(type="survey", source="beida1964", id="entry", concept="甲", place="A", form="甲", ipa="a")
        copy = dict(row, id="c", originalId="entry", source="reprint")
        independent = dict(row, source="other")
        other_place = dict(independent, id="alt", place="B")
        nodes = [dict(id=k, level=k, name=name, parentId=None, stats={"provinces": [{"name": "甲"}, {"name": "乙"}]})
                 for k, name in (("group", "大区"), ("area", "区"))]
        atlas = {"nodes": nodes, "units": list(places.values())}
        report = surveys.coverage(atlas, places, sources, [row, copy, independent, other_place])
        self.assertEqual(report["total"]["after"]["points"], 2)
        self.assertEqual(report["total"]["after"]["records"], 3)
        self.assertEqual(report["sites"]["A"]["after"]["sources"], 2)
        with self.assertRaises(surveys.base.UpstreamError):
            surveys.evidence([row, dict(copy, form="乙")], sources)

    def test_committed_files(self):
        for name, payload in [("survey-supplement", self.extra), ("survey-coverage", self.report)]:
            self.assertEqual(json.loads((DATA / (name + ".json")).read_text("utf8")), payload)
        self.assertEqual((ROOT / "docs/survey-coverage.md").read_text("utf8"), surveys.markdown(self.extra, self.report))
