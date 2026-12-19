"""显示名（语言名）的回归测试。

只读产物与裁决文件，不修改任何既有文件。核心断言：

* 每个「地区 × 年代」槽位的名字都能追溯：同期有记载就取同期记录的名字（basis 逐字一致），
  没有就取邻期或构造，同一年代跨地区不重名（由 check_area_language_names 核对）；
* 重建产物每个年代行里的显示名与裁决文件逐字一致；没有可核语言名的槽位保留地域名并写明原因；
* 地区级不再留跨期名字：名字一律按年代给；
* 重建脚本不读记录文件：名字只作显示，不进证据。
"""
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))
import check_area_language_names as names  # noqa: E402

ROW_FIELDS = ("displayName", "langName", "langNameSource", "langNameFrom",
              "langNameDerivation", "langNameBasis", "otherNames", "nameNote")


class NamesTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.payload = names.load_names()
        cls.areas = cls.payload["areas"]
        cls.recon = json.loads((ROOT / "data" / "dialect-reconstruction.json").read_text(encoding="utf-8"))

    def test_every_name_is_traceable(self):
        self.assertEqual(names.check(), [])

    def test_display_names_are_unique_within_a_period(self):
        for period in {period["id"] for period in self.recon["periods"]}:
            shown = [area["periods"][period]["displayName"] for area in self.recon["areas"]
                     if period in area["periods"]]
            self.assertEqual(len(shown), len(set(shown)), period)

    def test_artifact_matches_adjudication(self):
        rows = 0
        for area in self.recon["areas"]:
            adjudicated = self.areas[area["id"]]["periods"]
            for period, row in area["periods"].items():
                entry = adjudicated[period]
                self.assertEqual(row["langName"], entry["name"], (area["id"], period))
                self.assertEqual(row["displayName"], entry["name"] or area["name"], (area["id"], period))
                self.assertEqual(row["langNameSource"], entry.get("sourceRecordId") if entry["name"] else None)
                self.assertEqual(row["langNameFrom"], entry.get("sourceDialectName") if entry["name"] else None)
                self.assertEqual(row["langNameDerivation"], entry.get("derivation") if entry["name"] else None)
                self.assertEqual(row["langNameBasis"], entry.get("basis") if entry["name"] else None)
                self.assertEqual(row["otherNames"], entry.get("alternates") or [])
                self.assertEqual(row["nameNote"], entry.get("reason"))
                if entry["name"]:
                    self.assertTrue(names.language_name(entry["name"]), (area["id"], period, entry["name"]))
                else:
                    self.assertTrue(row["nameNote"], f"{area['id']}/{period} 保留地域名却没有写原因")
                rows += 1
        self.assertGreater(rows, 0)

    def test_areas_carry_no_cross_period_name(self):
        for area in self.recon["areas"]:
            for field in ROW_FIELDS:
                self.assertNotIn(field, area, f"{area['id']} 还留着跨期的 {field}")

    def test_reconstruction_never_reads_the_record_file(self):
        source = (ROOT / "analysis" / "build_dialect_reconstruction.py").read_text(encoding="utf-8")
        self.assertNotIn("atlas-data.js", source)

    def test_check_script_runs(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "check_area_language_names.py")],
            capture_output=True, text=True, encoding="utf-8", cwd=str(ROOT))
        self.assertEqual(result.returncode, 0, result.stderr)


if __name__ == "__main__":
    unittest.main()
