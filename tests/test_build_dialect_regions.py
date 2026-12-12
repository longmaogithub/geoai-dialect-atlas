"""近现代分区产物的静态核对。

这些测试不需要 DataV 归档，也不访问网络；它们直接读固定源表、清单和已提交产物，
验证 map.js / dialect-panel.js 使用的数据结构与原始行、数量和来源一致。
"""
from __future__ import annotations

import csv
import hashlib
import json
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "data"
COUNTY_CSV = DATA / "upstream" / "language-atlas-county" / "county-records.csv"
COUNTY_MANIFEST = DATA / "upstream" / "language-atlas-county" / "manifest.json"
SINITIC_MANIFEST = DATA / "upstream" / "sinitic-map" / "manifest.json"
DATAV_MANIFEST = DATA / "upstream" / "datav-counties" / "manifest.json"


def load_atlas() -> dict:
    text = (DATA / "dialect-atlas.js").read_text(encoding="utf-8")
    return json.loads(text.split("=", 1)[1].strip().rstrip(";"))


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


class DialectArtifactTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.atlas = load_atlas()
        cls.report = json.loads((DATA / "dialect-import-report.json").read_text(encoding="utf-8"))
        cls.ranges = json.loads((DATA / "dialect-ranges.geojson").read_text(encoding="utf-8"))
        cls.geometry = json.loads((DATA / "county-geometry.json").read_text(encoding="utf-8"))
        cls.units = {unit["id"]: unit for unit in cls.atlas["units"]}
        cls.legend = {item["id"]: item for item in cls.atlas["meta"]["legend"]}
        with COUNTY_CSV.open(encoding="utf-8-sig", newline="") as handle:
            reader = csv.DictReader(handle, delimiter="\t")
            cls.source_rows = list(reader)
            cls.source_fields = reader.fieldnames

    def test_counts_match_fixed_sources_and_artifacts(self):
        counts = self.atlas["meta"]["counts"]
        self.assertEqual(len(self.source_rows), 3666)
        self.assertEqual(counts["rows"], len(self.source_rows))
        self.assertEqual(counts, self.report["counts"])
        self.assertEqual(counts, self.report["meta"]["counts"])
        self.assertEqual(counts["units"], len(self.units))
        self.assertEqual(counts["districts"] + counts["cities"], counts["units"])
        self.assertEqual(counts["geometryUnits"] + counts["noGeometryUnits"], counts["units"])
        self.assertEqual(counts["geometryUnits"], len(self.geometry["features"]))
        self.assertEqual(counts["groups"], 16)
        self.assertEqual(counts["rangeGroups"], 10)
        self.assertEqual(len(self.atlas["nodes"]), counts["nodes"])

        all_rows = sorted(row for unit in self.atlas["units"] for record in unit["records"] for row in record["rows"])
        self.assertEqual(all_rows, list(range(2, 2 + len(self.source_rows))))
        self.assertEqual(
            counts["recordPaths"],
            sum(len(unit["records"]) for unit in self.atlas["units"]),
        )
        self.assertEqual(
            counts["subMissingRecords"],
            sum(1 for unit in self.atlas["units"] for record in unit["records"] if not record["sub"]),
        )
        self.assertEqual(
            counts["multiGroupUnits"],
            sum(1 for unit in self.atlas["units"] if len(unit["groupIds"]) > 1),
        )

    def test_every_record_traces_back_to_its_source_row(self):
        name_to_group = {item["name"]: item["id"] for item in self.atlas["meta"]["legend"]}
        for unit in self.atlas["units"]:
            for record in unit["records"]:
                self.assertIn(record["group"], self.legend)
                self.assertEqual(record["groupName"], self.legend[record["group"]]["name"])
                for line in record["rows"]:
                    row = self.source_rows[line - 2]
                    self.assertEqual(row["县"].strip(), unit["name"], f"第 {line} 行县名")
                    self.assertEqual(row["省（2023）"].strip(), unit["province"], f"第 {line} 行省名")
                    self.assertEqual(row["方言区"].strip(), record["area"], f"第 {line} 行方言区")
                    self.assertEqual(row["方言片"].strip(), record["branch"], f"第 {line} 行方言片")
                    self.assertEqual((row["方言小片"] or "").strip(), record["sub"], f"第 {line} 行小片")
                    raw_group = row["方言大区"].strip()
                    expected = "mandarin" if raw_group in {"县级", "地级"} else name_to_group[raw_group]
                    self.assertEqual(record["group"], expected, f"第 {line} 行方言大区")
                    if not record["sub"]:
                        self.assertIn("sub-missing", record["flags"], f"第 {line} 行缺小片标记")
                    if raw_group in {"县级", "地级"}:
                        self.assertIn("group-field-anomaly", record["flags"], f"第 {line} 行异常标记")

    def test_babu_county_keeps_six_records_side_by_side(self):
        unit = next(unit for unit in self.atlas["units"] if unit["name"] == "八步区")
        self.assertTrue(unit["multiGroup"])
        self.assertEqual(len(unit["records"]), 6)
        self.assertEqual(unit["groupIds"], ["mandarin", "xiang", "min", "yue", "hakka", "ping"])
        self.assertEqual(
            {record["group"] for record in unit["records"]},
            {"mandarin", "xiang", "min", "yue", "hakka", "ping"},
        )
        self.assertEqual(unit["records"][0]["rows"], [788])
        self.assertTrue(any(case.get("unitId") == unit["id"] and case["kind"] == "multi-dialect-county" for case in self.atlas["cases"]))

    def test_range_and_county_layers_are_different_evidence(self):
        legend = self.atlas["meta"]["legend"]
        self.assertEqual(sum(1 for item in legend if item["hasRange"]), 10)
        self.assertEqual(sum(1 for item in legend if not item["hasRange"]), 6)
        range_ids = {feature["properties"]["id"] for feature in self.ranges["features"]}
        self.assertEqual(range_ids, {item["id"] for item in legend if item["hasRange"]})
        self.assertEqual(range_ids, {feature["properties"]["id"] for feature in self.atlas["ranges"]["features"]})
        self.assertEqual(
            {feature["properties"]["id"] for feature in self.atlas["ranges"]["features"]},
            range_ids,
        )
        for feature in self.atlas["ranges"]["features"]:
            props = feature["properties"]
            self.assertTrue(props["labelLon"] and props["labelLat"])
            self.assertIn("geometry", feature)
            self.assertIn(feature["geometry"]["type"], {"Polygon", "MultiPolygon"})

        geometry_ids = {feature["properties"]["unitId"] for feature in self.geometry["features"]}
        self.assertEqual(len(geometry_ids), 2957)
        self.assertTrue(geometry_ids.issubset(self.units))
        for unit in self.atlas["units"]:
            self.assertNotIn("latitude", unit)
            self.assertNotIn("longitude", unit)
            self.assertEqual(bool(unit.get("geometry")), unit["id"] in geometry_ids)

        no_geometry = [unit for unit in self.atlas["units"] if not unit.get("geometry")]
        self.assertEqual(len(no_geometry), 25)
        self.assertEqual(sum(1 for unit in no_geometry if unit["province"] == "台湾省"), 22)
        self.assertEqual({unit["province"] for unit in no_geometry if unit["province"] != "台湾省"}, {"香港特别行政区", "新疆维吾尔自治区"})
        self.assertTrue(all(unit["records"] for unit in no_geometry))

    def test_precision_follows_the_county_code_rule(self):
        for unit in self.atlas["units"]:
            code = unit["sourceCode"]
            if unit["precision"] == "地级":
                self.assertTrue(code.endswith("00"), unit["id"])
            else:
                self.assertEqual(unit["precision"], "县级")
                self.assertFalse(code.endswith("00"), unit["id"])
        self.assertEqual(sum(1 for unit in self.atlas["units"] if unit["precision"] == "县级"), 2708)
        self.assertEqual(sum(1 for unit in self.atlas["units"] if unit["precision"] == "地级"), 274)

    def test_sources_keep_years_licenses_and_pinned_files(self):
        sources = self.atlas["meta"]["sources"]
        self.assertEqual(set(sources), {"atlas2012", "zenodo2025", "sinitic2011", "datav", "cldf1964"})
        self.assertEqual(sources["atlas2012"]["year"], 2012)
        self.assertEqual(sources["zenodo2025"]["year"], 2025)
        self.assertEqual(sources["zenodo2025"]["datasetYear"], 2025)
        self.assertEqual(sources["zenodo2025"]["license"], "CC BY 4.0")
        self.assertEqual(sources["sinitic2011"]["year"], 2011)
        self.assertEqual(sources["sinitic2011"]["license"], "CC BY 3.0")
        self.assertEqual(sources["cldf1964"]["year"], 1964)
        self.assertEqual(sources["datav"]["commit"], "7aa2c5fabc6a892015625898c3482874b233f9de")
        self.assertEqual(self.atlas["meta"]["rangeRegistration"]["controlCities"], 22)

        county_manifest = json.loads(COUNTY_MANIFEST.read_text(encoding="utf-8"))
        county_file = county_manifest["files"][0]
        self.assertEqual(county_file["sha256"], sha256(COUNTY_CSV))
        self.assertEqual(county_file["bytes"], COUNTY_CSV.stat().st_size)
        self.assertEqual(county_manifest["doi"], "10.5281/zenodo.15897647")

        sinitic_manifest = json.loads(SINITIC_MANIFEST.read_text(encoding="utf-8"))
        svg = DATA / "upstream" / "sinitic-map" / sinitic_manifest["files"][0]["path"]
        self.assertEqual(sinitic_manifest["files"][0]["sha256"], sha256(svg))
        datav_manifest = json.loads(DATAV_MANIFEST.read_text(encoding="utf-8"))
        self.assertEqual(datav_manifest["commit"], sources["datav"]["commit"])

    def test_report_markdown_is_current(self):
        text = (REPO / "docs" / "language-atlas-import-report.md").read_text(encoding="utf-8")
        counts = self.atlas["meta"]["counts"]
        for value in (
            counts["rows"],
            counts["recordPaths"],
            counts["districts"],
            counts["cities"],
            counts["geometryUnits"],
            counts["noGeometryUnits"],
            counts["multiGroupUnits"],
            counts["subMissingRecords"],
            counts["nodes"],
        ):
            self.assertIn(f"{value}", text.replace(",", ""), f"报告缺少数值 {value}")
        self.assertIn("CC BY 3.0", text)
        self.assertIn("CC BY 4.0", text)
        self.assertIn("0.771", text)


if __name__ == "__main__":
    unittest.main()
