"""跨朝代统一重建（记载指向哪里）的回归测试。

只读产物与构建脚本，不修改任何既有文件。核心断言：

* 证据方向正确：有记载的时期后验高，缺载期不提供证据，只见于别的地区的后验低于 0.5；
* 缺载不等于消失：没有记载的时期若落在该地区有记载的年代之间，范围按前后证据推测；
* 不外推：某地区最早和最晚的记载之外一律留白，单侧材料不外推；
* 泛称不定义范围，政区代理只作弱证据，单独一期撑不起一个范围；
* 城邑记载点不归入地区，只作核对；
* 记载差异和语言变化分开：变化说明只描述记载，不宣布语言变了；
* 产物与脚本一致（``--check`` 幂等），参数事先固定，脚本不读旧图多边形或现代归属。
"""
import json
import subprocess
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))
import build_dialect_reconstruction as model  # noqa: E402

FORBIDDEN_IN_SOURCE = [
    "atlas-data.js",
    "dialect-atlas.js",
    "dialect-ranges.geojson",
    "historical-region-shapes.json",
    "historical-comparison.json",
    "historical-modern-links.js",
    "historical-modern-probs.js",
    "historical-lexicon.json",
    "historical-lexicon-points.json",
    "historical-years.js",
    "historical-labels.js",
    "survey-corpus-ext.json",
    "survey-coverage.json",
    "survey-supplement.json",
    "dialect-areas.json",
    "dialect-evolution.json",
]


class MathTest(unittest.TestCase):
    def test_change_rate_grows_with_gap_and_stays_below_half(self):
        self.assertEqual(model.change_rate(0), 0.0)
        self.assertLess(model.change_rate(200), model.change_rate(800))
        self.assertLess(model.change_rate(10_000), 0.5)

    def test_evidence_direction(self):
        gaps = [300.0, 300.0]
        none = model.forward_backward(["none", "none", "none"], gaps)
        self.assertTrue(all(abs(value - 0.5) < 1e-6 for value in none))
        documented = model.forward_backward(["none", "documented", "none"], gaps)
        self.assertGreater(documented[1], 0.8)
        # 别的地区的记载不当作本地区的反证：主题之间允许重叠。
        elsewhere = model.forward_backward(["none", "elsewhere", "none"], gaps)
        self.assertTrue(abs(elsewhere[1] - 0.5) < 1e-6)
        proxy = model.forward_backward(["none", "proxy", "none"], gaps)
        self.assertLess(proxy[1], model.POSTERIOR_MIN)

    def test_missing_period_does_not_erase_and_does_not_invent(self):
        gaps = [250.0, 250.0]
        # 只在中间一期有记载：前后两期只是被平滑带出，强度低于本期。
        values = model.forward_backward(["none", "documented", "none"], gaps)
        self.assertGreater(values[1], values[0])
        self.assertGreater(values[1], values[2])
        # 两期相距越远，平滑带出的后验越低。
        near = model.forward_backward(["none", "documented", "none"], [100.0, 100.0])
        far = model.forward_backward(["none", "documented", "none"], [900.0, 900.0])
        self.assertGreater(near[0], far[0])

    def test_two_periods_agree_more_than_one(self):
        gaps = [300.0]
        single = model.forward_backward(["statement", "none"], gaps)
        double = model.forward_backward(["statement", "statement"], gaps)
        self.assertGreater(double[1], single[1])
        self.assertGreater(single[1], model.POSTERIOR_MIN)


class ArtifactTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(model.TARGET.read_text(encoding="utf-8"))
        cls.period_ids = [p["id"] for p in cls.data["periods"]]
        cls.areas = {area["id"]: area for area in cls.data["areas"]}
        cls.shapes = cls.data["shapes"]
        cls.tracks = json.loads((model.DATA / "historical-tracks.json").read_text(encoding="utf-8"))

    def test_params_are_fixed_in_advance(self):
        self.assertEqual(self.data["params"]["likelihood"], model.LIKELIHOOD)
        self.assertEqual(self.data["params"]["tauYears"], model.TAU_YEARS)
        self.assertEqual(self.data["params"]["posteriorMin"], model.POSTERIOR_MIN)

    def test_source_never_reads_old_maps_or_modern_labels(self):
        source = (ROOT / "analysis" / "build_dialect_reconstruction.py").read_text(encoding="utf-8")
        for name in FORBIDDEN_IN_SOURCE:
            self.assertNotIn(name, source, f"重建脚本不应读取 {name}")

    def test_every_catalogued_record_is_accounted_for_once(self):
        catalog = {}
        for track in self.tracks["tracks"]:
            for role, ids in track["roles"].items():
                for rid in ids:
                    catalog[rid] = (track["id"], role)
        seen = {}
        for area in self.data["areas"]:
            for row in area["periods"].values():
                for record in row["records"]:
                    self.assertNotIn(record["id"], seen)
                    seen[record["id"]] = (area["id"], record["role"])
        for row in self.data["unplaced"]:
            self.assertNotIn(row["id"], seen)
            seen[row["id"]] = (row["area"], row["role"])
        self.assertEqual(set(seen), set(catalog))
        for rid, (area, role) in catalog.items():
            self.assertEqual(seen[rid], (area, role))

    def test_unplaced_records_really_have_no_county_list(self):
        county_list = json.loads((model.DATA / "historical-region-counties.json").read_text(encoding="utf-8"))
        for row in self.data["unplaced"]:
            self.assertNotIn(row["id"], county_list)
            self.assertEqual(row["reason"], "范围待考")

    def test_extents_stay_inside_the_recorded_span(self):
        for area in self.data["areas"]:
            recorded = [index for index, period in enumerate(self.period_ids)
                        if any(record["role"] in model.LANGUAGE_ROLES | model.PROXY_ROLES
                               for record in area["periods"].get(period, {}).get("records", []))]
            first, last = (min(recorded), max(recorded)) if recorded else (None, None)
            for index, period in enumerate(self.period_ids):
                row = area["periods"].get(period)
                if row is None or not row["units"]:
                    continue
                self.assertIsNotNone(first, f"{area['name']} 没有可定位的记载，不应画范围")
                self.assertTrue(first <= index <= last,
                                f"{area['name']} 在 {period} 超出了有记载的年代")

    def test_period_without_records_is_entirely_inferred(self):
        for area in self.data["areas"]:
            for period, row in area["periods"].items():
                if row["recorded"]:
                    continue
                self.assertEqual(row["documented"] + row["statement"] + row["proxy"], 0)
                self.assertEqual(row["inferred"], row["units"])

    def test_broad_records_never_define_a_range(self):
        for area in self.data["areas"]:
            for period, row in area["periods"].items():
                roles = {record["role"] for record in row["records"]}
                if not roles or roles - model.BROAD_ROLES:
                    continue
                self.assertEqual(row["documented"] + row["statement"] + row["proxy"], 0,
                                 f"{area['name']} 在 {period} 只有泛称，不应据此画范围")
                self.assertFalse(row["recorded"])

    def test_shape_bookkeeping(self):
        for area in self.data["areas"]:
            for period, row in area["periods"].items():
                if row["shape"] is None:
                    self.assertEqual(row["units"], 0)
                    self.assertTrue(row["records"], "没有范围却保留的时期必须有记载")
                    continue
                shape = self.shapes[row["shape"]]
                self.assertEqual(shape["units"], row["units"])
                self.assertTrue(shape["coordinates"])
                self.assertEqual(len(shape["point"]), 2)

    def test_points_are_not_attributed_to_areas(self):
        for point in self.data["points"]:
            self.assertIn("coveredBy", point)
            for area_id in point["coveredBy"]:
                self.assertIn(area_id, self.areas)
                self.assertIn(point["period"], self.areas[area_id]["periods"])
            self.assertIn(point["passage"], self.data["sources"])

    def test_changes_only_describe_records(self):
        kinds = {"gap", "scope", "same"}
        for change in self.data["changes"]:
            self.assertIn(change["kind"], kinds)
            self.assertIn(change["area"], self.areas)
            self.assertIn(change["from"], self.period_ids)
            self.assertIn(change["to"], self.period_ids)
            self.assertTrue(change["text"])
            for word in ("演化", "扩张", "收缩", "消亡", "替代", "分化", "趋同"):
                self.assertNotIn(word, change["text"])

    def test_check_is_idempotent(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "build_dialect_reconstruction.py"), "--check"],
            capture_output=True, text=True, encoding="utf-8", cwd=str(ROOT))
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_less_evidence_never_grows_an_extent(self):
        """模拟资料变少：范围只能缩小或消失，不得变大，也不得冒出新范围。"""
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "build_dialect_reconstruction.py"),
             "--compare", "--thin", "2"],
            capture_output=True, text=True, encoding="utf-8", cwd=str(ROOT))
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn("范围变大 0 处", result.stdout)
        self.assertIn("新出现 0 处", result.stdout)


if __name__ == "__main__":
    unittest.main()
