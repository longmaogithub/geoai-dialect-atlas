"""显示名（语言名）的回归测试。

只读产物与裁决文件，不修改任何既有文件。核心断言：

* 每个显示名逐字取自该地区某条记录的 dialectName，basis 逐字一致，跨地区不重复，
  也不出现在别的地区的记录里（由 check_area_language_names 核对）；
* 重建产物里的 displayName 与裁决文件一致；没有可核语言名的地区保留地域名并写明原因；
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


class NamesTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.payload = names.load_names()
        cls.areas = cls.payload["areas"]
        cls.recon = json.loads((ROOT / "data" / "dialect-reconstruction.json").read_text(encoding="utf-8"))

    def test_every_name_is_traceable(self):
        self.assertEqual(names.check(), [])

    def test_display_names_are_unique(self):
        shown = [area["displayName"] for area in self.recon["areas"]]
        self.assertEqual(len(shown), len(set(shown)))

    def test_artifact_matches_adjudication(self):
        for area in self.recon["areas"]:
            row = self.areas[area["id"]]
            self.assertEqual(area["langName"], row["langName"])
            self.assertEqual(area["displayName"], row["langName"] or area["name"])
            if row["langName"]:
                self.assertEqual(area["langNameSource"], row["sourceRecordId"])
                self.assertEqual(area["langNameFrom"], row["sourceDialectName"])
                self.assertEqual(area["langNameBasis"], row["basis"])
            else:
                self.assertTrue(area["nameNote"], f"{area['id']} 保留地域名却没有写原因")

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
