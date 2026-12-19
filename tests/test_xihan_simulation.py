"""西汉模拟建模的回归测试。

只读产物与构建脚本，不修改任何既有文件。核心断言：

* 产物自带「模拟」标记，界面上不另设任何模拟标记（不画虚线、不写说明、范围文字不写「模拟」）；
* 每个县只归一个地区（打包简化留下的边线细缝有上限，不允许出现成片重叠）；
* 仓库自己的 3 条西汉硬清单原样落位，不被郡国域的几何切分吃掉；
* 整省留白与岭南留白真的留白；
* 模拟数据不参与任何估计：严格模型与几何脚本都不读它；
* 产物与脚本一致（``--check`` 幂等）。
"""
import itertools
import json
import subprocess
import sys
import unittest
from pathlib import Path

from shapely.geometry import Point, Polygon
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "analysis"))
import build_historical_region_shapes as geo  # noqa: E402
import build_xihan_simulation as sim_model  # noqa: E402
from build_historical_continuity import load_json  # noqa: E402

# 模拟只允许读仓库自己的记载、政区、地形与底板，不许读旧图多边形或现代方言归属。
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

# 打包与简化沿用严格模型的口径，相邻分区的边线上会留下细缝：只允许细缝，不允许成片重叠。
MAX_PAIR_OVERLAP_RATIO = 0.005     # 单对重叠占较小一方的比例上限
MAX_TOTAL_OVERLAP_RATIO = 0.002    # 全部重叠占画出总面积的比例上限
MAX_SLIVER_WIDTH_DEG = 0.02        # 重叠处最宽约 2 km


def rings_of(coordinates):
    """产物里的坐标是 [lat, lon] 的嵌套环，转成 shapely 用的 (lon, lat)。"""
    out = []

    def walk(node):
        if isinstance(node[0], (int, float)):
            return
        if isinstance(node[0][0], (int, float)):
            out.append([(point[1], point[0]) for point in node])
            return
        for child in node:
            walk(child)

    walk(coordinates)
    return out


class ArtifactTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(sim_model.TARGET.read_text(encoding="utf-8"))
        cls.areas = {area["id"]: area for area in cls.data["areas"]}
        cls.geoms = {
            area["id"]: unary_union([Polygon(ring).buffer(0)
                                    for ring in rings_of(cls.data["shapes"][area["shape"]]["coordinates"])])
            for area in cls.data["areas"]
        }
        cls.strict = json.loads((sim_model.DATA / "dialect-reconstruction.json").read_text(encoding="utf-8"))

    def test_artifact_is_marked_simulated(self):
        self.assertTrue(self.data["simulated"])
        self.assertEqual(self.data["period"], "xihan")
        self.assertIn("模拟", self.data["purpose"])
        self.assertIn("模拟数据", self.data["note"])

    def test_ui_never_marks_the_simulation(self):
        """界面上不设任何模拟标记：没有开关与说明、没有虚线，范围文字也不写「模拟」。"""
        self.assertNotIn("labels", self.data)
        for area in self.data["areas"]:
            self.assertNotIn("模拟", area["scope"], area["id"])
            self.assertNotIn("模拟", area["shortScope"], area["id"])
        page = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertNotIn("模拟", page)
        self.assertNotIn("reconSim", page)
        style = (ROOT / "styles.css").read_text(encoding="utf-8")
        self.assertNotIn("simulation-area", style)
        self.assertNotIn("reconSim", style)
        script = (ROOT / "dialect-reconstruction.js").read_text(encoding="utf-8")
        self.assertNotIn("simulation-area", script)
        self.assertNotIn("reconSim", script)

    def test_areas_follow_the_shared_naming(self):
        names = json.loads((sim_model.DATA / "area-language-names.json").read_text(encoding="utf-8"))["areas"]
        strict = {area["id"]: area for area in self.strict["areas"]}
        for area_id, area in self.areas.items():
            self.assertIn(area_id, strict)
            self.assertEqual(area["color"], strict[area_id]["color"])
            # 模拟分区用的是西汉这一期的名字，与裁决文件逐字一致。
            entry = names[area_id]["periods"]["xihan"]
            self.assertEqual(area["langName"], entry["name"])
            self.assertEqual(area["displayName"], entry["name"] or area["name"])
            # 严格模型西汉只有三条有范围的记载，这三条的名字与模拟分区必须一致。
            row = strict[area_id]["periods"].get("xihan")
            if row:
                self.assertEqual(area["displayName"], row["displayName"], area_id)
            # 范围文字与其他分区同一种写法：不写「模拟」，也不冒充「记载指向」。
            self.assertNotIn("模拟", area["scope"])
            self.assertNotIn("模拟", area["shortScope"])
            self.assertNotIn("记载指向", area["scope"])
            self.assertNotIn("记载指向", area["shortScope"])

    def test_shape_bookkeeping(self):
        self.assertEqual(sum(area["units"] for area in self.data["areas"]), self.data["stats"]["assignedUnits"])
        for area in self.data["areas"]:
            shape = self.data["shapes"][area["shape"]]
            self.assertEqual(shape["units"], area["units"])
            self.assertTrue(shape["coordinates"])
            self.assertEqual(len(shape["point"]), 2)

    def test_every_county_belongs_to_one_area(self):
        total = 0.0
        for left, right in itertools.combinations(sorted(self.geoms), 2):
            overlap = self.geoms[left].intersection(self.geoms[right])
            if overlap.is_empty or overlap.area == 0:
                continue
            total += overlap.area
            smaller = min(self.geoms[left].area, self.geoms[right].area)
            self.assertLess(overlap.area / smaller, MAX_PAIR_OVERLAP_RATIO, (left, right))
            self.assertLess(2 * overlap.area / overlap.length, MAX_SLIVER_WIDTH_DEG, (left, right))
        drawn = sum(geom.area for geom in self.geoms.values())
        self.assertLess(total / drawn, MAX_TOTAL_OVERLAP_RATIO)

    def test_point_coverage_matches_the_drawn_areas(self):
        points = {point["id"]: point for point in self.strict["points"] if point["period"] == "xihan"}
        self.assertEqual(set(self.data["pointCoverage"]), set(points))
        for point_id, covered in self.data["pointCoverage"].items():
            point = points[point_id]
            for area_id in covered:
                self.assertIn(area_id, self.areas)
                self.assertTrue(self.geoms[area_id].buffer(0.02).contains(Point(point["lon"], point["lat"])),
                                (point_id, area_id))

    def test_blank_provinces_and_unclaimed_junguo_stay_blank(self):
        self.assertEqual(self.data["params"]["blankProvinces"], ["福建省"])
        for name, lat, lon in (("福州", 26.08, 119.30), ("厦门", 24.48, 118.09),
                               ("广州", 23.13, 113.26), ("南宁", 22.82, 108.37)):
            for area_id, geom in self.geoms.items():
                self.assertFalse(geom.contains(Point(lon, lat)), f"{name} 落在 {area_id} 里")
        self.assertEqual(sorted(self.data["unclaimedJunguo"]), ["南海郡", "合浦郡", "苍梧郡", "郁林郡"])

    def test_source_never_reads_old_maps_or_modern_labels(self):
        source = (ROOT / "analysis" / "build_xihan_simulation.py").read_text(encoding="utf-8")
        for name in FORBIDDEN_IN_SOURCE:
            self.assertNotIn(name, source, f"模拟脚本不应读取 {name}")

    def test_simulation_never_feeds_the_strict_model(self):
        for name in ("build_dialect_reconstruction.py", "build_historical_region_shapes.py",
                     "build_historical_comparison.py", "build_dialect_ui.py"):
            source = (ROOT / "analysis" / name).read_text(encoding="utf-8")
            self.assertNotIn("xihan-simulation", source, f"{name} 不应读模拟数据")

    def test_check_is_idempotent(self):
        result = subprocess.run(
            [sys.executable, str(ROOT / "analysis" / "build_xihan_simulation.py"), "--check"],
            capture_output=True, text=True, encoding="utf-8", cwd=str(ROOT))
        self.assertEqual(result.returncode, 0, result.stderr)


class HardListTest(unittest.TestCase):
    """仓库自己的 3 条西汉现代县清单必须原样落在各自地区里。"""

    @classmethod
    def setUpClass(cls):
        cls.data = json.loads(sim_model.TARGET.read_text(encoding="utf-8"))
        cls.board = geo.load_board()
        county_lists = load_json(sim_model.DATA / "historical-region-counties.json")
        cls.scopes = geo.resolve_county_list(county_lists, cls.board)
        tracks = load_json(sim_model.DATA / "historical-tracks.json")
        evidence = load_json(sim_model.DATA / "feature-evidence.json")
        period = {record["id"]: record["periodId"] for record in evidence["records"]}
        cls.hard = {}
        for track in tracks["tracks"]:
            for role, ids in track["roles"].items():
                for rid in ids:
                    if period.get(rid) == "xihan" and rid in cls.scopes:
                        cls.hard[rid] = track["id"]
        cls.geoms = {
            area["id"]: unary_union([Polygon(ring).buffer(0)
                                    for ring in rings_of(cls.data["shapes"][area["shape"]]["coordinates"])])
            for area in cls.data["areas"]
        }

    def test_three_hard_lists(self):
        self.assertEqual(len(self.hard), 3)

    def test_every_hard_county_sits_inside_its_area(self):
        conflicts = {row["unit"]: row["chosen"] for row in self.data["hardConflicts"]}
        for rid, area_id in sorted(self.hard.items()):
            for index in self.scopes[rid]:
                unit = self.board.units[index]
                owner = conflicts.get(unit.unit_id, area_id)
                point = geo.unproject(unit.geom_km.representative_point(), self.board.proj)
                self.assertIsNotNone(point, unit.unit_id)
                self.assertTrue(self.geoms[owner].buffer(0.02).contains(point),
                                f"{rid} 的 {unit.unit_id} 不在 {owner} 的范围里")

    def test_hard_bookkeeping_is_complete(self):
        hard_units = sum(len(cells) for rid, cells in self.scopes.items() if rid in self.hard)
        self.assertEqual(self.data["stats"]["hardUnits"], hard_units - len(self.data["hardConflicts"]))
        self.assertEqual(self.data["stats"]["hardConflictUnits"], len(self.data["hardConflicts"]))
        drawn_hard = sum(area["composition"].get("hard", 0) for area in self.data["areas"])
        self.assertEqual(drawn_hard, self.data["stats"]["hardUnits"])
        for row in self.data["hardReassigned"]:
            self.assertIn(row["area"], self.hard.values())
            self.assertTrue(row["unit"].startswith("d:"))


if __name__ == "__main__":
    unittest.main()
