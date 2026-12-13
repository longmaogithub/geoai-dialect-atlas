"""Build the modern-era dialect partition atlas from pinned sources.

产物供网页的近现代层与“分区核对”面板使用：

* ``data/dialect-atlas.js``        层级、县级/地级归属、范围几何、统计与来源
* ``data/county-geometry.json``     按 unitId 关联的简化行政边界（懒加载）
* ``data/dialect-ranges.geojson``   10 个大区的示意范围（GeoJSON，便于复用）
* ``data/dialect-import-report.json`` 数量、质量标记与配准统计
* ``docs/language-atlas-import-report.md`` 可读报告

数据口径见 ``docs/adr/0003-dialect-evidence-layers.md``。

重建边界需要 ChinaGeoJson 归档（约 25 MB）。脚本可以先下载并校验固定
commit 的归档，也可以传入本地 zip：

    python analysis/build_dialect_regions.py --datav-zip /path/ChinaGeoJson.zip
    python analysis/build_dialect_regions.py --check     # 只核对已提交产物

重建时做两步修正：

1. 用归档里全部行政多边形的并集做陆地掩膜，把示意范围裁回中国陆地（去掉海面与
   国界外的部分）；
2. 用县级归属把明显画错的内陆部分收回来（见 ``build_inland_deny``）。

``--check`` 离线核对不读归档，因此只核对范围数量。
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import math
import re
import sys
import tempfile
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable

import numpy as np
from scipy.interpolate import RBFInterpolator
from shapely import STRtree
from shapely.geometry import MultiPolygon, Point, Polygon, mapping, shape
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
UPSTREAM = DATA / "upstream"
COUNTY_DIR = UPSTREAM / "language-atlas-county"
COUNTY_CSV = COUNTY_DIR / "county-records.csv"
COUNTY_MANIFEST = COUNTY_DIR / "manifest.json"
SINITIC_DIR = UPSTREAM / "sinitic-map"
SINITIC_SVG = SINITIC_DIR / "map-of-sinitic-languages-full-en.svg"
SINITIC_MANIFEST = SINITIC_DIR / "manifest.json"
DATAV_MANIFEST = UPSTREAM / "datav-counties" / "manifest.json"
DOCS = ROOT / "docs"

ATLAS_JS = DATA / "dialect-atlas.js"
GEOJSON = DATA / "dialect-ranges.geojson"
COUNTY_GEOJSON = DATA / "county-geometry.json"
REPORT_JSON = DATA / "dialect-import-report.json"
REPORT_MD = DOCS / "language-atlas-import-report.md"

BUILD_DATE = "2026-12-12"
COUNTY_TOLERANCE = 0.008  # 约 0.9 km；局部图在 z7+ 显示，足够表达县级轮廓
RANGE_TOLERANCE = 0.02
# 范围按陆地掩膜裁掉海面之后，低于该面积的碎片（岛礁、沿岸碎屑）不再保留。
LAND_MASK_MIN_PART = 5e-4  # 平方度，约 5 km²
# 陆地掩膜先内缩再简化：简化只会把边界挪动不超过容差，内缩量不小于容差时，
# 简化后的掩膜仍然完全落在真实陆地之内，裁剪结果不会把海面面积放回去。
LAND_MASK_SHRINK = 0.015  # 度，约 1.7 km
LAND_MASK_TOLERANCE = 0.015  # 度，必须 <= LAND_MASK_SHRINK
# 内陆修正：只裁掉「成片」的否定区域，单个县的零星越界留给示意图的概括。
INLAND_DENY_MIN_AREA = 0.05  # 平方度，约 500 km²
INLAND_DENY_TOLERANCE = 0.02  # 度
# 这些标记说明县码或几何存疑，不用来否定任何范围。
INLAND_DENY_BLOCKED_FLAGS = {
    "code-mismatch",
    "province-code-conflict",
    "missing-code",
    "group-field-anomaly",
    "no-geometry",
}

LEVELS = [
    ("group", "方言大区", "大区"),
    ("area", "方言区", "区"),
    ("branch", "方言片", "片"),
    ("sub", "方言小片", "小片"),
]
LEVEL_INDEX = {key: index for index, (key, _, _) in enumerate(LEVELS)}
LEVEL_LABEL = {key: label for key, label, _ in LEVELS}
LEVEL_SHORT = {key: short for key, _, short in LEVELS}
LEVEL_BY_SHORT = {short: key for key, _, short in LEVELS}

GROUP_DEFS = [
    ("mandarin", "官话", "官话", "#ad8762", True),
    ("jin", "晋语", "晋语", "#97642d", True),
    ("wu", "吴语", "吴语", "#c8c7a8", True),
    ("hui", "徽语", "徽语", "#9c987f", True),
    ("gan", "赣语", "赣语", "#fbda8d", True),
    ("xiang", "湘语", "湘语", "#a6ae87", True),
    ("min", "闽语", "闽语", "#b1bab7", True),
    ("yue", "粤语", "粤语", "#bf6f7c", True),
    ("hakka", "客家话", "客家话", "#edb36a", True),
    ("ping", "平话和土话", "平话和土话", "#936565", True),
    ("danzhou", "儋州话", "儋州话", "#806b58", False),
    ("xianghua", "乡话", "乡话", "#8b7286", False),
    ("junhua", "军话", "军话", "#6f7f8c", False),
    ("changliu", "长流土话", "长流土话", "#8a9b76", False),
    ("danjia", "疍家话", "疍家话", "#5f8792", False),
    ("mai", "迈话", "迈话", "#a5836a", False),
]
GROUP_BY_ZH = {zh: key for key, name, zh, color, has_range in GROUP_DEFS if name == zh}
GROUP_BY_ZH["平话和土话"] = "ping"
GROUP_NAME = {key: name for key, name, _, _, _ in GROUP_DEFS}
GROUP_COLOR = {key: color for key, _, _, color, _ in GROUP_DEFS}
GROUP_HAS_RANGE = {key: has_range for key, _, _, _, has_range in GROUP_DEFS}
GROUP_ORDER = {key: index for index, (key, _, _, _, _) in enumerate(GROUP_DEFS)}

# 原始表把少数行的大区写成行政层级；这些行仍按方言区归入官话，并在记录上留标记。
GROUP_ANOMALIES = {"县级", "地级"}

PROVINCE_CODES = {
    "北京市": 110000, "天津市": 120000, "上海市": 310000, "重庆市": 500000,
    "河北省": 130000, "山西省": 140000, "辽宁省": 210000, "吉林省": 220000,
    "黑龙江省": 230000, "江苏省": 320000, "浙江省": 330000, "安徽省": 340000,
    "福建省": 350000, "江西省": 360000, "山东省": 370000, "河南省": 410000,
    "湖北省": 420000, "湖南省": 430000, "广东省": 440000, "广西壮族自治区": 450000,
    "海南省": 460000, "四川省": 510000, "贵州省": 520000, "云南省": 530000,
    "西藏自治区": 540000, "陕西省": 610000, "甘肃省": 620000, "青海省": 630000,
    "宁夏回族自治区": 640000, "新疆维吾尔自治区": 650000, "内蒙古自治区": 150000,
    "台湾省": 710000, "香港特别行政区": 810000, "澳门特别行政区": 820000,
}
PROVINCE_BY_CODE = {value: key for key, value in PROVINCE_CODES.items()}

RANGE_LABELS = {
    "mandarin": [112.4, 34.6],
    "jin": [112.3, 37.7],
    "wu": [120.2, 30.6],
    "hui": [118.0, 29.8],
    "gan": [115.8, 27.8],
    "xiang": [111.8, 27.5],
    "min": [118.3, 25.5],
    "yue": [112.8, 23.2],
    "hakka": [115.8, 24.8],
    "ping": [109.5, 24.0],
}

CONTROL_CITIES = {
    "Harbin": (126.6424, 45.7567),
    "Shenyang": (123.4315, 41.8057),
    "Beijing": (116.4074, 39.9040),
    "Hohhot": (111.7492, 40.8426),
    "Taiyuan": (112.5489, 37.8706),
    "Nanjing": (118.7969, 32.0603),
    "Shanghai": (121.4737, 31.2304),
    "Hangzhou": (120.1551, 30.2741),
    "Wuhan": (114.3055, 30.5928),
    "Taipei": (121.5654, 25.0330),
    "Fuzhou": (119.2965, 26.0745),
    "Nanchang": (115.8582, 28.6829),
    "Changsha": (112.9388, 28.2282),
    "Guangzhou": (113.2644, 23.1291),
    "Hong Kong": (114.1694, 22.3193),
    "Nanning": (108.3669, 22.8170),
    "Kunming": (102.8329, 24.8801),
    "Chengdu": (104.0665, 30.5728),
    "Chongqing": (106.5516, 29.5630),
    "Xi'an": (108.9398, 34.3416),
    "Lanzhou": (103.8343, 36.0611),
    "Urumqi": (87.6168, 43.8256),
}


@dataclass
class Unit:
    province: str
    city: str
    name: str
    precision: str
    source_code: str
    records: dict[tuple[str, str, str, str], list[int]] = field(default_factory=dict)
    source_groups: set[str] = field(default_factory=set)
    anomaly_keys: set[tuple[str, str, str, str]] = field(default_factory=set)
    flags: set[str] = field(default_factory=set)
    row_numbers: list[int] = field(default_factory=list)
    geo: dict | None = None
    match_mode: str = "none"
    element: dict | None = None

    @property
    def key(self) -> tuple[str, str, str, str]:
        return (self.province, self.city, self.name, self.precision)

    @property
    def id(self) -> str:
        prefix = "d" if self.precision == "district" else "c"
        return f"{prefix}:{self.province}:{self.city}:{self.name}"

    @property
    def zoom_precision(self) -> str:
        return "县级" if self.precision == "district" else "地级"


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def read_json(path: Path):
    with path.open(encoding="utf-8") as handle:
        return json.load(handle)


def verify_pinned_sources() -> None:
    for manifest_path, base in ((COUNTY_MANIFEST, COUNTY_DIR), (SINITIC_MANIFEST, SINITIC_DIR)):
        if not manifest_path.exists():
            raise SystemExit(f"缺少来源清单：{manifest_path}")
        manifest = read_json(manifest_path)
        for item in manifest["files"]:
            path = base / item["path"]
            if not path.exists():
                raise SystemExit(f"缺少上游文件：{path}")
            actual = sha256(path)
            if actual != item["sha256"]:
                raise SystemExit(f"SHA-256 不一致：{path}\n  期望 {item['sha256']}\n  实际 {actual}")


def classify_precision(name: str, city: str, code: str) -> str:
    # 只有六位县码以 00 结尾的记录才是地级汇总；省直辖县级市（如东方市、
    # 仙桃市、石河子市）的“地级市”列常填自身，仍属县级单位。
    if re.fullmatch(r"\d{6}", code) and code.endswith("00"):
        return "city"
    return "district"


def canonical_group(raw: str) -> tuple[str, bool]:
    if raw in GROUP_ANOMALIES:
        return "mandarin", True
    if raw not in GROUP_BY_ZH:
        raise SystemExit(f"未知方言大区：{raw!r}")
    return GROUP_BY_ZH[raw], False


def read_county_units() -> list[Unit]:
    units: dict[tuple[str, str, str, str], Unit] = {}
    with COUNTY_CSV.open(encoding="utf-8-sig", newline="") as handle:
        reader = csv.DictReader(handle, delimiter="\t")
        required = {"省（2023）", "地级市（2023）", "县编码", "县", "方言大区", "方言区", "方言片", "方言小片"}
        missing = required - set(reader.fieldnames or [])
        if missing:
            raise SystemExit(f"县表缺少字段：{sorted(missing)}")
        for line, row in enumerate(reader, start=2):
            province = (row["省（2023）"] or "").strip()
            city = (row["地级市（2023）"] or "").strip()
            name = (row["县"] or "").strip()
            code = (row["县编码"] or "").strip()
            raw_group = (row["方言大区"] or "").strip()
            area = (row["方言区"] or "").strip()
            branch = (row["方言片"] or "").strip()
            sub = (row["方言小片"] or "").strip()
            if not (province and city and name and raw_group and area and branch):
                raise SystemExit(f"县表第 {line} 行缺少必要字段")
            # 直辖市的“地级市”列填的是区名，显示时归到市；匹配仍按省+县名。
            if province in {"北京市", "上海市", "天津市", "重庆市"} and city != province:
                city = province
            group, anomaly = canonical_group(raw_group)
            precision = classify_precision(name, city, code)
            key = (province, city, name, precision)
            unit = units.get(key)
            if unit is None:
                unit = Unit(province=province, city=city, name=name, precision=precision, source_code=code)
                units[key] = unit
            unit.row_numbers.append(line)
            unit.source_groups.add(raw_group)
            unit.records.setdefault((group, area, branch, sub), []).append(line)
            if anomaly:
                unit.flags.add("group-field-anomaly")
                unit.anomaly_keys.add((group, area, branch, sub))
            if not re.fullmatch(r"\d{6}", code):
                unit.flags.add("missing-code")
            else:
                prefix = PROVINCE_CODES.get(province)
                if prefix and not code.startswith(str(prefix)[:2]):
                    unit.flags.add("province-code-conflict")
            if len(unit.records[(group, area, branch, sub)]) > 1:
                unit.flags.add("duplicated-row")
    return sorted(units.values(), key=lambda unit: (unit.province, unit.city, unit.name, unit.precision))


def hierarchy_ids(unit: Unit, record_key: tuple[str, str, str, str]) -> dict[str, str]:
    group, area, branch, sub = record_key
    gid = f"g:{group}"
    aid = f"a:{group}:{area}"
    bid = f"b:{group}:{area}:{branch}"
    sid = f"s:{group}:{area}:{branch}:{sub}" if sub else ""
    return {"group": gid, "area": aid, "branch": bid, "sub": sid}


def build_nodes(units: list[Unit]) -> tuple[dict[str, dict], dict[str, str]]:
    nodes: dict[str, dict] = {}
    group_of: dict[str, str] = {}

    def ensure(node_id: str, name: str, level: str, parent: str | None, group: str) -> dict:
        node = nodes.get(node_id)
        if node is None:
            node = {
                "id": node_id,
                "name": name,
                "level": level,
                "parentId": parent,
                "groupId": group,
                "childIds": [],
                "unitIds": set(),
                "recordKeys": set(),
                "rows": 0,
                "provinceUnits": defaultdict(set),
                "multiGroupUnits": set(),
                "multiRecordUnits": set(),
                "noGeometryUnits": set(),
                "cityUnits": set(),
                "subMissingRecords": 0,
                "groupAnomalyRecords": 0,
            }
            nodes[node_id] = node
            if parent and node_id not in nodes[parent]["childIds"]:
                nodes[parent]["childIds"].append(node_id)
        return node

    for unit in units:
        for record_key, row_numbers in unit.records.items():
            group, area, branch, sub = record_key
            ids = hierarchy_ids(unit, record_key)
            chain = [
                (ids["group"], GROUP_NAME[group], "group", None),
                (ids["area"], area, "area", ids["group"]),
                (ids["branch"], branch, "branch", ids["area"]),
            ]
            if sub:
                chain.append((ids["sub"], sub, "sub", ids["branch"]))
            for node_id, name, level, parent in chain:
                node = ensure(node_id, name, level, parent, group)
                node["unitIds"].add(unit.id)
                node["recordKeys"].add((unit.id, record_key))
                node["rows"] += len(row_numbers)
                node["provinceUnits"][unit.province].add(unit.id)
                if unit.precision == "district":
                    if len({key[0] for key in unit.records}) > 1:
                        node["multiGroupUnits"].add(unit.id)
                    if len(unit.records) > 1:
                        node["multiRecordUnits"].add(unit.id)
                else:
                    node["cityUnits"].add(unit.id)
                if unit.element is None:
                    node["noGeometryUnits"].add(unit.id)
                if not sub:
                    node["subMissingRecords"] += 1
                if "group-field-anomaly" in unit.flags:
                    node["groupAnomalyRecords"] += 1
            group_of[unit.id] = group

    for node in nodes.values():
        node["childIds"].sort(key=lambda child: nodes[child]["name"])
    return nodes, group_of


def load_datav_index(zip_path: Path) -> tuple[dict[int, dict], dict[str, str]]:
    features: dict[int, dict] = {}
    city_names: dict[int, str] = {}
    with zipfile.ZipFile(zip_path) as archive:
        names = archive.namelist()
        folders = []
        for folder in ("county", "citys", "province"):
            match = next((name for name in names if name.endswith(f"/{folder}/")), None)
            if match is None:
                raise SystemExit(f"归档中找不到 {folder}/ 目录")
            folders.append((folder, match))
        for folder, prefix in folders:
            members = sorted(name for name in names if name.startswith(prefix) and name.endswith(".json"))
            for member in members:
                try:
                    payload = json.loads(archive.read(member))
                except Exception:
                    continue
                for feature in payload.get("features", []):
                    props = feature.get("properties") or {}
                    code = props.get("adcode")
                    if not code:
                        continue
                    code = int(code)
                    if code in features:
                        continue
                    try:
                        geom = shape(feature["geometry"])
                    except Exception:
                        continue
                    if not geom.is_valid:
                        geom = geom.buffer(0)
                    if geom.is_empty:
                        continue
                    acroutes = props.get("acroutes") or []
                    features[code] = {
                        "code": code,
                        "name": props.get("name") or "",
                        "level": props.get("level") or "",
                        "acroutes": acroutes,
                        "geometry": geom,
                    }
                    if (props.get("level") == "city") and props.get("name"):
                        city_names[code] = props["name"]
    return features, city_names


def feature_city(feature: dict, city_names: dict[int, str]) -> str:
    """要素所属的地级市名；``acroutes`` 只到省（直辖市、省直辖县级市）时返回空串。"""
    routes = feature["acroutes"]
    if len(routes) > 2:
        return city_names.get(int(routes[2]), "")
    return ""


def match_geometry(units: list[Unit], features: dict[int, dict], city_names: dict[int, str]) -> None:
    # 省直辖县级市在 DataV 中 level 可能写作 city，且 acroutes 只到省；
    # 因此索引不再按 level 过滤，匹配时再看层级和县码。
    by_province_name: dict[tuple[int, str], list[dict]] = defaultdict(list)
    for feature in features.values():
        routes = feature["acroutes"]
        if len(routes) > 1:
            by_province_name[(int(routes[1]), feature["name"])].append(feature)

    for unit in units:
        province_code = PROVINCE_CODES.get(unit.province)
        feature = None
        mode = "none"
        candidates = list(by_province_name.get((province_code, unit.name), []))
        if unit.source_code.isdigit():
            by_code = [item for item in candidates if item["code"] == int(unit.source_code)]
            # 原始表里有 7 个县把县码抄成了同省另一个同名县的码（张家口桥西区写成
            # 石家庄桥西区的 130104、晋城市城区写成阳泉市城区的 140302 等）。按码取到
            # 的多边形属于别的地级市，不能当成这个县的几何；这类码不可信，改按
            # 省+市+县名匹配，原始码照常保留并留下 code-mismatch 标记。
            by_code = [item for item in by_code if feature_city(item, city_names) in ("", unit.city)]
            if by_code:
                feature = by_code[0]
                mode = "code"
        if feature is None and candidates:
            if unit.precision == "district":
                if len(candidates) > 1:
                    city_matches = [
                        item for item in candidates
                        if feature_city(item, city_names) == unit.city
                    ]
                    if len(city_matches) == 1:
                        candidates = city_matches
                    elif len(city_matches) > 1:
                        unit.flags.add("ambiguous-geometry")
                        continue
                    else:
                        direct = [item for item in candidates if len(item["acroutes"]) == 2]
                        if len(direct) == 1:
                            candidates = direct
                        else:
                            unit.flags.add("ambiguous-geometry")
                            continue
                feature = candidates[0]
                mode = "name"
            else:
                city_like = [item for item in candidates if item["level"] in ("city", "province")]
                if len(city_like) == 1:
                    feature = city_like[0]
                    mode = "name"
                elif len(candidates) == 1:
                    feature = candidates[0]
                    mode = "name"
                else:
                    unit.flags.add("ambiguous-geometry")
                    continue
        if feature is None:
            unit.flags.add("no-geometry")
            continue
        unit.geo = feature
        unit.match_mode = mode
        if unit.source_code.isdigit() and int(unit.source_code) != feature["code"]:
            unit.flags.add("code-mismatch")


# GCJ-02 -> WGS84，用于 DataV 行政边界。资料点本身已经是 WGS84，不能套用这个函数。
def _transform_lat(x: float, y: float) -> float:
    ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * math.sqrt(abs(x))
    ret += (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
    ret += (20.0 * math.sin(y * math.pi) + 40.0 * math.sin(y / 3.0 * math.pi)) * 2.0 / 3.0
    ret += (160.0 * math.sin(y / 12.0 * math.pi) + 320 * math.sin(y * math.pi / 30.0)) * 2.0 / 3.0
    return ret


def _transform_lon(x: float, y: float) -> float:
    ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * math.sqrt(abs(x))
    ret += (20.0 * math.sin(6.0 * x * math.pi) + 20.0 * math.sin(2.0 * x * math.pi)) * 2.0 / 3.0
    ret += (20.0 * math.sin(x * math.pi) + 40.0 * math.sin(x / 3.0 * math.pi)) * 2.0 / 3.0
    ret += (150.0 * math.sin(x / 12.0 * math.pi) + 300.0 * math.sin(x / 30.0 * math.pi)) * 2.0 / 3.0
    return ret


def gcj_to_wgs(lon: float, lat: float) -> tuple[float, float]:
    a = 6378245.0
    ee = 0.00669342162296594323
    dlat = _transform_lat(lon - 105.0, lat - 35.0)
    dlon = _transform_lon(lon - 105.0, lat - 35.0)
    radlat = lat / 180.0 * math.pi
    magic = math.sin(radlat)
    magic = 1 - ee * magic * magic
    sqrtmagic = math.sqrt(magic)
    dlat = (dlat * 180.0) / ((a * (1 - ee)) / (magic * sqrtmagic) * math.pi)
    dlon = (dlon * 180.0) / (a / sqrtmagic * math.cos(radlat) * math.pi)
    return lon - dlon, lat - dlat


def transform_geometry(geom):
    def convert(coords):
        return [gcj_to_wgs(float(x), float(y)) for x, y in coords]

    def walk(node):
        if isinstance(node, (list, tuple)) and node and isinstance(node[0], (int, float)):
            return convert([node])[0]
        return [walk(item) for item in node]

    return shape({"type": geom.geom_type, "coordinates": walk(mapping(geom)["coordinates"])})


def round_coords(geom, digits=4):
    def walk(node):
        if isinstance(node, (list, tuple)) and node and isinstance(node[0], (int, float)):
            return [round(float(value), digits) for value in node]
        return [walk(item) for item in node]

    return shape({"type": geom.geom_type, "coordinates": walk(mapping(geom)["coordinates"])})


def clean_polygon(geom, tolerance: float):
    if not geom.is_valid:
        geom = geom.buffer(0)
    if geom.is_empty:
        return None
    simplified = geom.simplify(tolerance, preserve_topology=True)
    if simplified.is_empty:
        return None
    simplified = round_coords(simplified)
    if not simplified.is_valid:
        simplified = simplified.buffer(0)
    if simplified.is_empty:
        return None
    if simplified.geom_type == "Polygon":
        simplified = MultiPolygon([simplified])
    if simplified.geom_type != "MultiPolygon":
        return None
    polygons = [poly for poly in simplified.geoms if poly.area > 1e-8]
    if not polygons:
        return None
    return MultiPolygon(polygons)


def build_county_geometry(units: list[Unit]) -> tuple[dict, dict]:
    features = []
    skipped = []
    summaries = {}
    ordered = sorted(
        [unit for unit in units if unit.geo is not None],
        key=lambda unit: (0 if unit.precision == "district" else 1, unit.geo["code"], unit.id),
    )
    for unit in ordered:
        try:
            transformed = transform_geometry(unit.geo["geometry"])
            cleaned = clean_polygon(transformed, COUNTY_TOLERANCE)
        except Exception as exc:  # noqa: BLE001 - 单个几何失败不应中断全量构建
            skipped.append({"unitId": unit.id, "reason": str(exc)})
            unit.flags.add("geometry-error")
            continue
        if cleaned is None:
            skipped.append({"unitId": unit.id, "reason": "empty after simplify"})
            unit.flags.add("geometry-error")
            continue
        bounds = cleaned.bounds
        point = cleaned.representative_point()
        unit.element = {
            "minLon": round(bounds[0], 4), "minLat": round(bounds[1], 4),
            "maxLon": round(bounds[2], 4), "maxLat": round(bounds[3], 4),
            "centerLon": round(point.x, 4), "centerLat": round(point.y, 4),
        }
        summaries[unit.id] = {"area": cleaned.area, "polygons": len(cleaned.geoms)}
        features.append({
            "type": "Feature",
            "properties": {
                "unitId": unit.id,
                "code": str(unit.geo["code"]),
                "name": unit.name,
                "kind": "district" if unit.precision == "district" else "city",
                "level": unit.geo["level"],
            },
            "geometry": mapping(cleaned),
        })
    return {"type": "FeatureCollection", "features": features}, {"skipped": skipped, "summaries": summaries}


# ---------- 陆地掩膜：把范围裁回中国陆地 ----------

def build_land_mask(features: dict[int, dict]):
    """全国陆地掩膜：归档里全部行政多边形转 WGS84 后取并集，只保留各部件的外环。

    县界之间有极细的缝（GCJ-02 → WGS84 逐点换算后，共享边界上顶点数不同的相邻县
    会留下宽约 1 m 的缝；实测约 3 万个细长孔，合计约 0.004 平方度）。直接用带孔的
    并集裁剪会在范围内部留下裂缝，所以这里只取外环把缝补上。
    """
    shapes = []
    for feature in features.values():
        try:
            geom = transform_geometry(feature["geometry"])
        except Exception:  # noqa: BLE001 - 单个几何失败不应中断全量构建
            continue
        if geom.is_empty:
            continue
        shapes.append(geom)
    if not shapes:
        raise SystemExit("归档中没有可用于陆地掩膜的多边形")
    merged = unary_union(shapes)
    if not merged.is_valid:
        merged = merged.buffer(0)
    parts = [
        Polygon(poly.exterior)
        for poly in getattr(merged, "geoms", [merged])
        if not poly.is_empty and poly.geom_type == "Polygon"
    ]
    if not parts:
        raise SystemExit("陆地掩膜为空")
    land = unary_union(parts)
    if not land.is_valid:
        land = land.buffer(0)
    return land


def clip_to_land(geom, land, min_part: float = LAND_MASK_MIN_PART):
    """用陆地掩膜裁掉范围里落在海面（以及国界外）的部分，内陆轮廓保持不变。"""
    clipped = geom.intersection(land)
    if not clipped.is_valid:
        clipped = clipped.buffer(0)
    if clipped.is_empty:
        return None
    parts = [poly for poly in getattr(clipped, "geoms", [clipped]) if poly.geom_type == "Polygon"]
    if not parts:
        return None
    kept = [poly for poly in parts if poly.area >= min_part]
    if not kept:
        kept = [max(parts, key=lambda poly: poly.area)]
    return MultiPolygon(kept)


def smooth_land_mask(land):
    """把陆地掩膜内缩后简化，得到仍然完全落在陆地之内的平滑掩膜。

    直接用原始掩膜裁剪会让范围沿县界级别的海岸线走，顶点数从约 2 千涨到 2 万以上。
    先内缩 ``LAND_MASK_SHRINK`` 再按 ``LAND_MASK_TOLERANCE`` 简化：简化只会把边界
    挪动不超过容差，所以只要容差不超过内缩量，结果仍然在陆地之内，海面面积不会
    被放回去。代价是沿海范围整体向内收约 1.7 km，示意图本来就画得比海岸粗。
    """
    if LAND_MASK_TOLERANCE > LAND_MASK_SHRINK:
        raise SystemExit("LAND_MASK_TOLERANCE 不能大于 LAND_MASK_SHRINK，否则简化会把范围推回海面")
    shrunk = land.buffer(-LAND_MASK_SHRINK)
    if shrunk.is_empty:
        raise SystemExit("陆地掩膜内缩后为空")
    smoothed = shrunk.simplify(LAND_MASK_TOLERANCE, preserve_topology=True)
    if not smoothed.is_valid:
        smoothed = smoothed.buffer(0)
    if smoothed.is_empty:
        raise SystemExit("陆地掩膜简化后为空")
    return smoothed


# ---------- 内陆修正：按县级归属把明显画错的范围收回来 ----------

def collect_deny_counties(units: list[Unit]) -> list[tuple[str, object]]:
    """列出可以用来否定某个大区范围的县级多边形。

    只有同时满足下面条件的县才算「县级数据明确否定」：县级精度、有边界几何、全部
    记录只归属一个方言大区、且没有县码或几何存疑标记。多方言大区县（地图用中性填充）、
    地级汇总记录（不能落到县）、无几何单位、以及县码与几何对不上的单位一律不用，
    它们覆盖的地方保持示意图原轮廓。

    原始表里有 7 个县把县码抄成了同省另一个同名县的码；``match_geometry`` 现在会
    拒绝这种码并按省+市+县名重新匹配，所以不再有两个单位共用同一块多边形。共用
    多边形的检查保留为兜底：真出现共用时，那块几何无法确定属于谁，同样不用。
    """
    shared_codes = Counter(unit.geo["code"] for unit in units if unit.geo is not None)
    usable: list[tuple[str, object]] = []
    for unit in units:
        if unit.precision != "district" or unit.geo is None:
            continue
        groups = {key[0] for key in unit.records}
        if len(groups) != 1:
            continue
        if unit.flags & INLAND_DENY_BLOCKED_FLAGS:
            continue
        if shared_codes[unit.geo["code"]] > 1:
            continue
        try:
            geom = transform_geometry(unit.geo["geometry"])
        except Exception:  # noqa: BLE001 - 单个几何失败不应中断全量构建
            continue
        if geom.is_empty:
            continue
        usable.append((next(iter(groups)), geom))
    return usable


def build_inland_deny(usable: list[tuple[str, object]], ranges: dict[str, object]) -> dict[str, object]:
    """每个大区的内陆否定掩膜：归属其他大区的县连成的成片区域。

    只保留面积不小于 ``INLAND_DENY_MIN_AREA`` 的连通块——示意图本来就画不到单个县
    的精度，零星越界属于合理概括，不去追；成片盖住别的方言区才是明显画错。
    """
    if not usable:
        return {}
    owners = [group for group, _ in usable]
    geoms = [geom for _, geom in usable]
    tree = STRtree(geoms)
    masks: dict[str, object] = {}
    for group, rng in ranges.items():
        parts = [geoms[index] for index in tree.query(rng, predicate="intersects") if owners[index] != group]
        if not parts:
            masks[group] = None
            continue
        merged = unary_union(parts)
        if not merged.is_valid:
            merged = merged.buffer(0)
        blobs = [
            poly for poly in getattr(merged, "geoms", [merged])
            if poly.geom_type == "Polygon" and poly.area >= INLAND_DENY_MIN_AREA
        ]
        if not blobs:
            masks[group] = None
            continue
        mask = unary_union(blobs)
        if not mask.is_valid:
            mask = mask.buffer(0)
        masks[group] = mask.simplify(INLAND_DENY_TOLERANCE, preserve_topology=True)
    return masks


def apply_inland_deny(geom, deny, min_part: float = LAND_MASK_MIN_PART):
    """从范围里减掉内陆否定掩膜。"""
    if deny is None:
        return geom
    clipped = geom.difference(deny)
    if not clipped.is_valid:
        clipped = clipped.buffer(0)
    if clipped.is_empty:
        return None
    parts = [poly for poly in getattr(clipped, "geoms", [clipped]) if poly.geom_type == "Polygon"]
    if not parts:
        return None
    kept = [poly for poly in parts if poly.area >= min_part]
    if not kept:
        kept = [max(parts, key=lambda poly: poly.area)]
    return MultiPolygon(kept)


# ---------- 范围几何：从 Wikimedia SVG 配准 ----------

SVG_NS = "{http://www.w3.org/2000/svg}"


def _fill_of(node) -> str:
    fill = node.get("fill")
    if fill:
        return fill.strip().lower()
    match = re.search(r"fill:\s*([^;\s]+)", node.get("style") or "")
    return match.group(1).strip().lower() if match else ""


def _parse_transform(value: str | None):
    if not value:
        return (1, 0, 0, 1, 0, 0)
    current = (1, 0, 0, 1, 0, 0)
    for name, args in re.findall(r"(matrix|translate|scale)\(([^)]*)\)", value):
        numbers = [float(item) for item in re.split(r"[ ,]+", args.strip()) if item]
        if name == "matrix":
            addition = tuple(numbers)
        elif name == "translate":
            addition = (1, 0, 0, 1, numbers[0], numbers[1] if len(numbers) > 1 else 0)
        else:
            addition = (numbers[0], 0, 0, numbers[1] if len(numbers) > 1 else numbers[0], 0, 0)
        a1, b1, c1, d1, e1, f1 = current
        a2, b2, c2, d2, e2, f2 = addition
        current = (
            a1 * a2 + b1 * c2, a1 * b2 + b1 * d2,
            c1 * a2 + d1 * c2, c1 * b2 + d1 * d2,
            e1 * a2 + f1 * c2 + e2, e1 * b2 + f1 * d2 + f2,
        )
    return current


def _apply_transform(matrix, x: float, y: float):
    return (matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5])


def _rgb(hex_color: str):
    value = hex_color.lstrip("#")
    return tuple(int(value[index:index + 2], 16) for index in (0, 2, 4))


def _flatten_path(path: str, steps: int = 8):
    tokens = re.findall(r"[MmLlCcZz]|-?\d+\.?\d*(?:e-?\d+)?", path)
    index = 0
    command = None
    current = (0.0, 0.0)
    start = (0.0, 0.0)
    rings = []
    ring = None
    while index < len(tokens):
        token = tokens[index]
        if re.match(r"[A-Za-z]", token):
            command = token
            index += 1
            if command in "Zz":
                if ring:
                    ring.append(start)
                    rings.append(ring)
                    ring = None
                current = start
            continue
        if command in "Mm":
            x = float(tokens[index])
            y = float(tokens[index + 1])
            index += 2
            if command == "m":
                x += current[0]
                y += current[1]
            if ring:
                rings.append(ring)
            ring = [(x, y)]
            current = (x, y)
            start = (x, y)
            command = "l" if command == "m" else "L"
        elif command in "Ll":
            x = float(tokens[index])
            y = float(tokens[index + 1])
            index += 2
            if command == "l":
                x += current[0]
                y += current[1]
            current = (x, y)
            ring.append((x, y))
        elif command in "Cc":
            values = [float(tokens[index + offset]) for offset in range(6)]
            index += 6
            p1, p2, p3 = (values[0], values[1]), (values[2], values[3]), (values[4], values[5])
            if command == "c":
                p1 = (p1[0] + current[0], p1[1] + current[1])
                p2 = (p2[0] + current[0], p2[1] + current[1])
                p3 = (p3[0] + current[0], p3[1] + current[1])
            for step in range(1, steps + 1):
                t = step / steps
                mt = 1 - t
                x = mt ** 3 * current[0] + 3 * mt ** 2 * t * p1[0] + 3 * mt * t * t * p2[0] + t ** 3 * p3[0]
                y = mt ** 3 * current[1] + 3 * mt ** 2 * t * p1[1] + 3 * mt * t * t * p2[1] + t ** 3 * p3[1]
                ring.append((x, y))
            current = p3
        else:
            index += 1
    if ring:
        rings.append(ring)
    return rings


def build_ranges(land=None, units: list[Unit] | None = None) -> tuple[dict, dict]:
    """解析 SVG 并配准出 10 个大区的示意范围。

    ``land`` 给定时用陆地掩膜裁剪（重建产物时传入），``units`` 给定时再按县级归属
    做内陆修正；``--check`` 离线核对时不读 DataV 归档，两者都不传，只核对范围数量
    与配准统计。
    """
    tree = ET.parse(SINITIC_SVG)
    root = tree.getroot()
    dots = []
    for path in root.iter(SVG_NS + "path"):
        if _fill_of(path) != "#28170b":
            continue
        cx = path.get("{http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd}cx")
        cy = path.get("{http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd}cy")
        if cx is None or cy is None:
            continue
        dots.append(_apply_transform(_parse_transform(path.get("transform")), float(cx), float(cy)))
    texts = []
    for node in root.iter(SVG_NS + "text"):
        text = "".join(node.itertext()).strip()
        if text not in CONTROL_CITIES or not node.get("x") or not node.get("y"):
            continue
        x, y = _apply_transform(_parse_transform(node.get("transform")), float(node.get("x")), float(node.get("y")))
        texts.append((text, x, y))
    if len(dots) < 20 or len(texts) != len(CONTROL_CITIES):
        raise SystemExit(f"SVG 控制点不足：圆点 {len(dots)}，城市标签 {len(texts)}")
    controls = []
    control_names = []
    for name, x, y in texts:
        dot = min(dots, key=lambda item: (item[0] - x) ** 2 + (item[1] - y) ** 2)
        controls.append(dot)
        control_names.append(name)
    controls = np.array(controls)
    values = np.array([CONTROL_CITIES[name] for name in control_names])
    rbf_lon = RBFInterpolator(controls, values[:, 0], kernel="thin_plate_spline", smoothing=0.2)
    rbf_lat = RBFInterpolator(controls, values[:, 1], kernel="thin_plate_spline", smoothing=0.2)
    residual = np.sqrt(((np.column_stack([rbf_lon(controls), rbf_lat(controls)]) - values) ** 2).sum(axis=1))
    loo = []
    for index in range(len(controls)):
        mask = np.ones(len(controls), bool)
        mask[index] = False
        lon_model = RBFInterpolator(controls[mask], values[mask, 0], kernel="thin_plate_spline", smoothing=0.2)
        lat_model = RBFInterpolator(controls[mask], values[mask, 1], kernel="thin_plate_spline", smoothing=0.2)
        point = (float(lon_model(controls[index:index + 1])[0]), float(lat_model(controls[index:index + 1])[0]))
        loo.append(math.hypot(point[0] - values[index, 0], point[1] - values[index, 1]))
    legend = {key: GROUP_COLOR[key] for key, _, _, _, has_range in GROUP_DEFS if has_range}
    legend_rgb = {key: _rgb(color) for key, color in legend.items()}
    colors = {key: [] for key in legend}

    def nearest_color(color: str):
        rgb = _rgb(color)
        best = min(legend_rgb.items(), key=lambda item: sum((a - b) ** 2 for a, b in zip(item[1], rgb)))
        distance = math.sqrt(sum((a - b) ** 2 for a, b in zip(best[1], rgb)))
        return best[0], distance

    for path in root.iter(SVG_NS + "path"):
        fill = _fill_of(path)
        if not fill or not fill.startswith("#"):
            continue
        group, distance = nearest_color(fill)
        if distance > 12 or len(path.get("d") or "") < 100:
            continue
        for ring in _flatten_path(path.get("d")):
            if len(ring) >= 4:
                colors[group].append(ring)

    def transform_ring(ring):
        array = np.array(ring)
        return list(zip(rbf_lon(array), rbf_lat(array)))

    polygons = {}
    for group, rings in colors.items():
        shapes = []
        for ring in rings:
            points = transform_ring(ring)
            if len(points) < 4:
                continue
            polygon = Polygon(points)
            if polygon.is_valid and polygon.area > 1e-6:
                shapes.append(polygon)
        if not shapes:
            raise SystemExit(f"范围 {group} 没有有效多边形")
        merged = unary_union(shapes)
        cleaned = clean_polygon(merged, RANGE_TOLERANCE)
        if cleaned is None:
            raise SystemExit(f"范围 {group} 简化后为空")
        polygons[group] = cleaned

    deny_counties = collect_deny_counties(units) if units is not None else []
    deny_masks = build_inland_deny(deny_counties, polygons) if deny_counties else {}

    clip_rows = []
    inland_rows = []
    if land is not None:
        for group in list(polygons):
            cleaned = polygons[group]
            area_before = cleaned.area
            clipped = clip_to_land(cleaned, land)
            if clipped is None:
                raise SystemExit(f"范围 {group} 裁剪后为空")
            area_land = clipped.area
            inland_area_before = clipped.area
            clipped = apply_inland_deny(clipped, deny_masks.get(group))
            if clipped is None:
                raise SystemExit(f"范围 {group} 内陆修正后为空")
            final = clean_polygon(clipped, 0.0)
            if final is None:
                raise SystemExit(f"范围 {group} 裁剪后规范化失败")
            clip_rows.append({
                "id": group,
                "areaBefore": round(area_before, 4),
                "areaAfter": round(area_land, 4),
                "removedArea": round(area_before - area_land, 4) + 0.0,
                "removedShare": round((area_before - area_land) / area_before, 4) + 0.0,
                "partsBefore": len(cleaned.geoms),
                "partsAfter": len(final.geoms),
            })
            inland_rows.append({
                "id": group,
                "areaBefore": round(inland_area_before, 4),
                "areaAfter": round(final.area, 4),
                "removedArea": round(inland_area_before - final.area, 4) + 0.0,
                "removedShare": round((inland_area_before - final.area) / inland_area_before, 4) + 0.0,
                "denyArea": round(deny_masks[group].area, 4) if deny_masks.get(group) is not None else 0.0,
                "partsAfter": len(final.geoms),
            })
            polygons[group] = final

    feature_list = []
    city_checks = []
    for group, _, _, _, has_range in GROUP_DEFS:
        if not has_range:
            continue
        geom = polygons[group]
        label = RANGE_LABELS[group]
        city_hits = [name for name, (lon, lat) in CONTROL_CITIES.items() if geom.contains(Point(lon, lat))]
        feature_list.append({
            "type": "Feature",
            "properties": {
                "id": group,
                "name": GROUP_NAME[group],
                "color": GROUP_COLOR[group],
                "labelLon": label[0],
                "labelLat": label[1],
            },
            "geometry": mapping(geom),
        })
        for name, (lon, lat) in CONTROL_CITIES.items():
            city_checks.append({
                "city": name,
                "lon": lon,
                "lat": lat,
                "group": group if geom.contains(Point(lon, lat)) else None,
            })
    # 同一个城市只保留命中项；控制城市的完整命中表按城市聚合。
    hits = defaultdict(list)
    for item in city_checks:
        if item["group"]:
            hits[item["city"]].append(item["group"])
    city_rows = [
        {"city": name, "lon": CONTROL_CITIES[name][0], "lat": CONTROL_CITIES[name][1], "ranges": sorted(set(hits[name]))}
        for name in CONTROL_CITIES
    ]
    stats = {
        "controlCities": len(CONTROL_CITIES),
        "extraControlDots": len(dots) - len(texts),
        "fitResidualMean": round(float(residual.mean()), 3),
        "fitResidualMax": round(float(residual.max()), 3),
        "looMean": round(float(np.mean(loo)), 3),
        "looMax": round(float(np.max(loo)), 3),
        "looWorst": sorted(
            [{"city": name, "degrees": round(float(value), 2)} for name, value in zip(control_names, loo)],
            key=lambda item: -item["degrees"],
        )[:5],
        "citiesOutsideAll": [row["city"] for row in city_rows if not row["ranges"]],
        "citiesInMultiple": [{"city": row["city"], "ranges": row["ranges"]} for row in city_rows if len(row["ranges"]) > 1],
    }
    clip = None
    if land is not None:
        clip = {
            "applied": True,
            "mask": "ChinaGeoJson 归档内全部行政多边形（GCJ-02→WGS84）的并集，只取外环",
            "minPartArea": LAND_MASK_MIN_PART,
            "shrinkDegrees": LAND_MASK_SHRINK,
            "simplifyDegrees": LAND_MASK_TOLERANCE,
            "removedAreaTotal": round(sum(row["removedArea"] for row in clip_rows), 4),
            "groups": clip_rows,
        }
    inland = None
    if units is not None:
        inland = {
            "applied": True,
            "basis": "县级精度、有边界几何、只归属一个方言大区、且县码与几何无存疑标记的县",
            "minBlobArea": INLAND_DENY_MIN_AREA,
            "simplifyDegrees": INLAND_DENY_TOLERANCE,
            "usableCounties": len(deny_counties),
            "removedAreaTotal": round(sum(row["removedArea"] for row in inland_rows), 4),
            "groups": inland_rows,
        }
    return {"type": "FeatureCollection", "features": feature_list}, {
        "registration": stats,
        "cities": city_rows,
        "clip": clip,
        "inland": inland,
    }


# ---------- 组装 ----------

def stats_for_node(node: dict, units_by_id: dict[str, Unit]) -> dict:
    provinces = [
        {"name": name, "units": len(ids)}
        for name, ids in sorted(node["provinceUnits"].items(), key=lambda item: (-len(item[1]), item[0]))
    ]
    return {
        "records": len(node["recordKeys"]),
        "rows": node["rows"],
        "units": len(node["unitIds"]),
        "districts": sum(1 for unit_id in node["unitIds"] if units_by_id[unit_id].precision == "district"),
        "cities": len(node["cityUnits"]),
        "provinces": provinces,
        "multiGroupUnits": len(node["multiGroupUnits"]),
        "multiRecordUnits": len(node["multiRecordUnits"]),
        "noGeometryUnits": len(node["noGeometryUnits"]),
        "subMissingRecords": node["subMissingRecords"],
        "groupAnomalyRecords": node["groupAnomalyRecords"],
    }


def node_gaps(node: dict, stats: dict, group_has_range: bool, range_status: str) -> list[str]:
    gaps = []
    if range_status == "own":
        gaps.append("范围来自 2011 年英文示意图，配准为示意级，不是田野调查边界。")
    elif range_status == "parent":
        gaps.append("本层没有独立范围几何，只共用所属大区的示意范围。")
    else:
        gaps.append("没有地图依据范围，只有县级/地级归属记录，不能显示连续分布。")
    if stats["multiGroupUnits"]:
        gaps.append(f"{stats['multiGroupUnits']} 个县并列多个方言大区；地图用中性填充，不把全县分配给其中一种。")
    if stats["subMissingRecords"]:
        gaps.append(f"{stats['subMissingRecords']} 条记录只到片级，没有小片归属。")
    if stats["noGeometryUnits"]:
        gaps.append(f"{stats['noGeometryUnits']} 个县级单位没有边界几何，只能查看名录。")
    if stats["cities"]:
        gaps.append(f"{stats['cities']} 个地级汇总记录按市界显示，不能落到县。")
    if stats["groupAnomalyRecords"]:
        gaps.append("原始表中有记录把大区字段写成“县级/地级”，已按方言区归入官话。")
    if group_has_range and range_status == "own":
        gaps.append("片和小片没有独立范围几何；县内方言分布也未细分。")
    return gaps[:5]


def build_payload(units: list[Unit], nodes: dict[str, dict], ranges: dict, range_meta: dict, geometry_report: dict) -> dict:
    units_by_id = {unit.id: unit for unit in units}
    range_by_group = {feature["properties"]["id"]: feature for feature in ranges["features"]}

    # 先建立节点的基础统计，再补范围对照。
    for node in nodes.values():
        node["stats"] = stats_for_node(node, units_by_id)

    for node in nodes.values():
        group = node["groupId"]
        if node["level"] == "group":
            node["rangeStatus"] = "own" if group in range_by_group else "none"
            node["rangeOwnerId"] = node["id"] if group in range_by_group else None
        else:
            group_node = nodes[f"g:{group}"]
            node["rangeStatus"] = "parent" if group_node.get("rangeStatus") == "own" else "none"
            node["rangeOwnerId"] = group_node["id"] if group_node.get("rangeStatus") == "own" else None
        stats = node["stats"]
        if node["rangeOwnerId"]:
            owner_group = nodes[node["rangeOwnerId"]]["groupId"]
            geom = shape(range_by_group[owner_group]["geometry"])
            inside = outside = unknown = 0
            for unit_id in node["unitIds"]:
                unit = units_by_id[unit_id]
                if unit.precision != "district" or unit.element is None:
                    unknown += 1
                    continue
                point = Point(unit.element["centerLon"], unit.element["centerLat"])
                if geom.contains(point):
                    inside += 1
                else:
                    outside += 1
            stats["rangeMatch"] = {
                "inside": inside,
                "outside": outside,
                "unknown": unknown,
                "rate": round(inside / (inside + outside), 3) if (inside + outside) else None,
            }
        else:
            stats["rangeMatch"] = {"inside": 0, "outside": 0, "unknown": stats["districts"], "rate": None}

    group_nodes = [nodes[f"g:{group}"] for group, _, _, _, _ in GROUP_DEFS]
    for node in nodes.values():
        if node["level"] == "group":
            descendants = all_descendants(node["id"], nodes)
            node["availableLevels"] = [
                "大区",
                "区",
                *(["片"] if any(nodes[item]["level"] == "branch" for item in descendants) else []),
                *(["小片"] if any(nodes[item]["level"] == "sub" for item in descendants) else []),
            ]
        else:
            descendants = all_descendants(node["id"], nodes)
            node["availableLevels"] = [LEVEL_LABEL[node["level"]]] + [
                LEVEL_LABEL[level] for level in ("area", "branch", "sub")
                if any(nodes[item]["level"] == level for item in descendants)
            ]
        node["levelLabel"] = LEVEL_LABEL[node["level"]]
        node["gaps"] = node_gaps(node, node["stats"], node["groupId"] in range_by_group, node["rangeStatus"])
        node["sourceIds"] = ["zenodo2025", "atlas2012"] + (["sinitic2011"] if node["rangeOwnerId"] else [])
        node["rangeSourceId"] = "sinitic2011" if node["rangeOwnerId"] else None
        node["samples"] = [
            {
                "unitId": unit_id,
                "name": units_by_id[unit_id].name,
                "province": units_by_id[unit_id].province,
                "city": units_by_id[unit_id].city,
                "precision": units_by_id[unit_id].zoom_precision,
                "records": len(units_by_id[unit_id].records),
                "hasGeometry": units_by_id[unit_id].element is not None,
            }
            for unit_id in sorted(
                node["unitIds"],
                key=lambda item: (
                    0 if units_by_id[item].precision == "district" else 1,
                    0 if len(units_by_id[item].records) > 1 else 1,
                    units_by_id[item].province,
                    units_by_id[item].name,
                ),
            )[:4]
        ]
        if node["level"] == "group" and node["rangeOwnerId"]:
            bbox = shape(range_by_group[node["groupId"]]["geometry"]).bounds
            node["bounds"] = [round(bbox[0], 4), round(bbox[1], 4), round(bbox[2], 4), round(bbox[3], 4)]
        else:
            boxes = [
                units_by_id[unit_id].element
                for unit_id in node["unitIds"]
                if units_by_id[unit_id].element
            ]
            if boxes:
                node["bounds"] = [
                    round(min(box["minLon"] for box in boxes), 4),
                    round(min(box["minLat"] for box in boxes), 4),
                    round(max(box["maxLon"] for box in boxes), 4),
                    round(max(box["maxLat"] for box in boxes), 4),
                ]
            else:
                node["bounds"] = None
        node.pop("unitIds", None)
        node.pop("recordKeys", None)
        node.pop("provinceUnits", None)
        node.pop("multiGroupUnits", None)
        node.pop("multiRecordUnits", None)
        node.pop("noGeometryUnits", None)
        node.pop("cityUnits", None)
        node.pop("subMissingRecords", None)
        node.pop("groupAnomalyRecords", None)
        node.pop("rows", None)

    unit_payload = []
    for unit in sorted(units, key=lambda item: (item.province, item.city, item.name, item.precision)):
        records = []
        for (group, area, branch, sub), rows in sorted(
            unit.records.items(), key=lambda item: (GROUP_ORDER[item[0][0]], item[0][1], item[0][2], item[0][3])
        ):
            flags = []
            if not sub:
                flags.append("sub-missing")
            if len(rows) > 1:
                flags.append("duplicated-row")
            if (group, area, branch, sub) in unit.anomaly_keys:
                flags.append("group-field-anomaly")
            records.append({
                "group": group,
                "groupName": GROUP_NAME[group],
                "area": area,
                "branch": branch,
                "sub": sub,
                "rows": rows,
                "flags": flags,
            })
        group_ids = sorted({record["group"] for record in records}, key=lambda key: GROUP_ORDER[key])
        record_flags = sorted(
            flag for flag in unit.flags
            if flag in {"duplicated-row", "group-field-anomaly", "code-mismatch", "province-code-conflict", "missing-code"}
        )
        unit_payload.append({
            "id": unit.id,
            "name": unit.name,
            "province": unit.province,
            "city": unit.city,
            "precision": unit.zoom_precision,
            "sourceCode": unit.source_code,
            "code": str(unit.geo["code"]) if unit.geo else "",
            "geoLevel": unit.geo["level"] if unit.geo else "",
            "matchMode": unit.match_mode,
            "groupIds": group_ids,
            "groupNames": [GROUP_NAME[key] for key in group_ids],
            "multiGroup": len(group_ids) > 1,
            "multiRecord": len(records) > 1,
            "flags": record_flags,
            "records": records,
            "geometry": unit.element,
        })

    # 案例：跨省分布、一县多方言、范围外的县级记录。
    cases = []
    hakka = nodes.get("g:hakka")
    if hakka:
        cases.append({
            "id": "hakka-cross-province",
            "kind": "cross-province",
            "title": f"客家话：跨 {len(hakka['stats']['provinces'])} 个省级单位",
            "note": "范围几何与县级归属同时显示；县级记录可以落在范围之外，不能把范围当成调查边界。",
            "nodeId": hakka["id"],
            "zoom": 5.2,
        })
    multi_units = [
        unit for unit in units
        if unit.precision == "district" and unit.element and len({key[0] for key in unit.records}) > 1
    ]
    multi_units.sort(key=lambda unit: (-len({key[0] for key in unit.records}), -len(unit.records), unit.name))
    if multi_units:
        unit = multi_units[0]
        groups = sorted({GROUP_NAME[key[0]] for key in unit.records}, key=lambda name: name)
        cases.append({
            "id": "multi-dialect-county",
            "kind": "multi-dialect-county",
            "title": f"{unit.name}：一县 {len(groups)} 种方言",
            "note": f"{unit.province}{unit.city}{unit.name}的记录并列 {('、'.join(groups))}；地图用中性填充，不把全县分配给其中一种。",
            "unitId": unit.id,
            "zoom": 9.2,
        })
    outside_units = []
    for unit in units:
        if unit.precision != "district" or unit.element is None:
            continue
        for (group, _, _, _), rows in unit.records.items():
            if group not in range_by_group:
                continue
            if not shape(range_by_group[group]["geometry"]).contains(Point(unit.element["centerLon"], unit.element["centerLat"])):
                outside_units.append((group, unit, rows))
                break
    outside_units.sort(key=lambda item: (item[0] != "hakka", item[1].province != "四川省", item[1].name))
    if outside_units:
        group, unit, rows = outside_units[0]
        cases.append({
            "id": "county-outside-range",
            "kind": "range-gap",
            "title": f"{unit.name}：县级记录在示意范围外",
            "note": f"{GROUP_NAME[group]}的县级归属记录位于 2011 年示意范围之外（原始表第 {rows[0]} 行）；这类记录保留为县名，不移动范围去迁就单点。",
            "unitId": unit.id,
            "zoom": 9.2,
        })
    elif any(not GROUP_HAS_RANGE[key] for key in GROUP_HAS_RANGE):
        unit = next((unit for unit in units if unit.precision == "district" and any(key[0] in {"danzhou", "junhua", "changliu", "danjia", "mai", "xianghua"} for key in unit.records)), None)
        if unit:
            cases.append({
                "id": "county-only",
                "kind": "county-only",
                "title": f"{unit.name}：只有县级记录",
                "note": "该方言群没有单独的范围几何，地图只显示县级归属，避免把县名画成连续分布。",
                "unitId": unit.id,
                "zoom": 9.2,
            })

    counts = {
        "rows": sum(len(unit.row_numbers) for unit in units),
        "duplicateRows": sum(1 for unit in units for rows in unit.records.values() if len(rows) > 1),
        "recordPaths": sum(len(unit.records) for unit in units),
        "units": len(units),
        "districts": sum(1 for unit in units if unit.precision == "district"),
        "cities": sum(1 for unit in units if unit.precision == "city"),
        "multiGroupUnits": sum(1 for unit in units if len({key[0] for key in unit.records}) > 1),
        "multiRecordUnits": sum(1 for unit in units if len(unit.records) > 1),
        "geometryUnits": sum(1 for unit in units if unit.element is not None),
        "noGeometryUnits": sum(1 for unit in units if unit.element is None),
        "provinces": len({unit.province for unit in units}),
        "groups": len(group_nodes),
        "rangeGroups": len(range_by_group),
        "nodes": len(nodes),
        "levelNodes": {short: sum(1 for node in nodes.values() if node["level"] == key) for key, _, short in LEVELS},
        "subMissingRecords": sum(1 for unit in units for (_, _, _, sub) in unit.records if not sub),
        "groupAnomalyRecords": sum(len(unit.anomaly_keys) for unit in units),
        "codeMissingUnits": sum(1 for unit in units if "missing-code" in unit.flags),
        "codeMismatchUnits": sum(1 for unit in units if "code-mismatch" in unit.flags),
        "provinceCodeConflicts": sum(1 for unit in units if "province-code-conflict" in unit.flags),
        "ambiguousGeometryUnits": sum(1 for unit in units if "ambiguous-geometry" in unit.flags),
        "geometrySkipped": len(geometry_report["skipped"]),
    }

    sources = {
        "atlas2012": {
            "name": "《中国语言地图集（第2版）·汉语方言卷》",
            "kind": "county-attribution",
            "compiler": "中国社会科学院语言研究所等",
            "publisher": "商务印书馆",
            "year": 2012,
            "note": "县级方言归属的原始依据；本页不复制地图集图幅，只整理县级属性。",
        },
        "zenodo2025": {
            "name": "县级行政单位方言数据集",
            "kind": "county-attribution",
            "creator": "Jing Liwen（中山大学）",
            "year": 2025,
            "datasetYear": 2025,
            "license": "CC BY 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/4.0/",
            "doi": "10.5281/zenodo.15897647",
            "url": "https://doi.org/10.5281/zenodo.15897647",
            "note": "按 2023 年行政区划整理；同时包含县级单位与地级汇总记录。",
        },
        "sinitic2011": {
            "name": "Map of sinitic languages full-en",
            "kind": "range",
            "author": "Wyunhe",
            "year": 2011,
            "license": "CC BY 3.0",
            "licenseUrl": "https://creativecommons.org/licenses/by/3.0/",
            "url": "https://commons.wikimedia.org/wiki/File:Map_of_sinitic_languages_full-en.svg",
            "note": "英文示意图。解析 SVG 后用 22 个城市点做薄板样条配准到 WGS84；范围按 0.02° 简化，再用行政边界并集裁掉海面，并按县级归属收回明显画错的内陆部分，属于示意级，不是调查边界。派生范围按 CC BY 3.0 提供。",
        },
        "datav": {
            "name": "ChinaGeoJson / DataV.GeoAtlas 行政边界",
            "kind": "geometry",
            "publisher": "阿里云 DataV.GeoAtlas，经 zhChuXiao/ChinaGeoJson 转发",
            "commit": "7aa2c5fabc6a892015625898c3482874b233f9de",
            "url": "https://github.com/zhChuXiao/ChinaGeoJson",
            "year": 2024,
            "license": "MIT（转发仓库）；上游数据条款需另行核对",
            "note": "仅用于县/市行政边界显示。原始坐标为 GCJ-02，构建时转为 WGS84；不用于资料点。",
        },
        "cldf1964": {
            "name": "北京大学《汉语方言词汇》",
            "kind": "point",
            "year": 1964,
            "license": "CC BY 4.0（CLDF 整理版）",
            "url": "https://doi.org/10.5281/zenodo.13149151",
            "note": "18 个现代调查点是本页唯一的点证据；县级记录不转成点。",
        },
    }

    meta = {
        "title": "近现代汉语方言分区核对",
        "edition": "中国语言地图集（第2版）·汉语方言卷",
        "builtAt": BUILD_DATE,
        "crs": "WGS84 / EPSG:4326",
        "counts": counts,
        "rangeRegistration": range_meta["registration"],
        "rangeClip": range_meta.get("clip"),
        "rangeInland": range_meta.get("inland"),
        "controlCities": range_meta["cities"],
        "geometry": {
            "toleranceDegrees": COUNTY_TOLERANCE,
            "sourceCrs": "GCJ-02",
            "targetCrs": "WGS84",
            "features": len(geometry_report["summaries"]),
            "skipped": geometry_report["skipped"],
        },
        "notes": [
            "范围与县级归属是两类证据：范围来自 2011 年示意图，归属来自 2012 年地图集/2025 年数据集。",
            "同一县的多条记录并列保留，不按县名把县内村镇分配给某一种方言。",
            "多方言大区县在地图上使用中性填充；地级汇总记录使用空心虚线，不能落到县。",
            "点证据只有 18 个现代调查点；县级记录不生成点标记。",
            "示意范围用全国陆地掩膜裁掉了海面与国界外的部分；内陆轮廓仍是 2011 年示意图的平滑边界，不是调查边界。",
            "内陆修正只裁掉「成片归属其他方言大区」的县域；多方言县、地级汇总、无几何单位和零星越界保持示意图原轮廓。",
        ],
        "sources": sources,
        "legend": [
            {
                "id": key,
                "name": name,
                "color": color,
                "hasRange": has_range,
                "order": GROUP_ORDER[key],
            }
            for key, name, zh, color, has_range in GROUP_DEFS
        ],
        "levels": [{"key": key, "label": label, "short": short} for key, label, short in LEVELS],
    }

    payload = {
        "meta": meta,
        "nodes": sorted(nodes.values(), key=lambda node: (LEVEL_INDEX[node["level"]], GROUP_ORDER[node["groupId"]], node["name"])),
        "units": unit_payload,
        "ranges": ranges,
        "cases": cases,
    }
    return payload


def all_descendants(node_id: str, nodes: dict[str, dict]) -> list[str]:
    result = []
    stack = list(nodes[node_id]["childIds"])
    while stack:
        child = stack.pop()
        result.append(child)
        stack.extend(nodes[child]["childIds"])
    return result


def load_committed_atlas() -> dict:
    if not ATLAS_JS.exists():
        raise SystemExit("缺少 data/dialect-atlas.js")
    text = ATLAS_JS.read_text(encoding="utf-8")
    return json.loads(text.split("=", 1)[1].strip().rstrip(";"))


def check_committed() -> None:
    """离线核对已提交产物：只读固定 TSV、SVG、清单和生成文件，不需要 DataV 归档。"""
    verify_pinned_sources()
    units = read_county_units()
    nodes, _ = build_nodes(units)
    ranges, _ = build_ranges()
    committed = load_committed_atlas()
    counts = committed["meta"]["counts"]

    csv_counts = {
        "rows": sum(len(unit.row_numbers) for unit in units),
        "duplicateRows": sum(1 for unit in units for rows in unit.records.values() if len(rows) > 1),
        "recordPaths": sum(len(unit.records) for unit in units),
        "units": len(units),
        "districts": sum(1 for unit in units if unit.precision == "district"),
        "cities": sum(1 for unit in units if unit.precision == "city"),
        "multiGroupUnits": sum(1 for unit in units if len({key[0] for key in unit.records}) > 1),
        "multiRecordUnits": sum(1 for unit in units if len(unit.records) > 1),
        "provinces": len({unit.province for unit in units}),
        "subMissingRecords": sum(1 for unit in units for (_, _, _, sub) in unit.records if not sub),
        "groupAnomalyRecords": sum(len(unit.anomaly_keys) for unit in units),
        "codeMissingUnits": sum(1 for unit in units if "missing-code" in unit.flags),
        "provinceCodeConflicts": sum(1 for unit in units if "province-code-conflict" in unit.flags),
        "nodes": len(nodes),
        "groups": sum(1 for node in nodes.values() if node["level"] == "group"),
    }
    for key, value in csv_counts.items():
        if counts.get(key) != value:
            raise SystemExit(f"dialect-atlas.js 的 {key} 与县级源表不一致：{counts.get(key)} != {value}")

    if len(committed["units"]) != len(units):
        raise SystemExit("dialect-atlas.js 的县级记录数量与源表不一致")
    if len(committed["ranges"]["features"]) != len(ranges["features"]):
        raise SystemExit("dialect-atlas.js 的范围数量与 SVG 不一致")
    if len(committed["nodes"]) != len(nodes):
        raise SystemExit("dialect-atlas.js 的层级节点数量与源表不一致")
    group_names = {node["name"] for node in committed["nodes"] if node["level"] == "group"}
    if group_names != set(GROUP_NAME.values()):
        raise SystemExit("dialect-atlas.js 的 16 个方言大区名称不完整")

    if not COUNTY_GEOJSON.exists() or not GEOJSON.exists() or not REPORT_JSON.exists():
        raise SystemExit("缺少边界、范围或报告文件")
    geometry = read_json(COUNTY_GEOJSON)
    if len(geometry["features"]) != counts["geometryUnits"]:
        raise SystemExit("county-geometry.json 的要素数量与计数不一致")
    unit_ids = {unit["id"] for unit in committed["units"]}
    geometry_ids = {feature["properties"]["unitId"] for feature in geometry["features"]}
    if not geometry_ids.issubset(unit_ids):
        raise SystemExit("county-geometry.json 含无法关联的 unitId")
    if len(geometry_ids) != counts["geometryUnits"]:
        raise SystemExit("边界要素不唯一")
    if sum(1 for unit in committed["units"] if unit.get("geometry")) != len(geometry_ids):
        raise SystemExit("dialect-atlas.js 的几何标记与 county-geometry.json 不一致")
    if len(read_json(GEOJSON)["features"]) != counts["rangeGroups"]:
        raise SystemExit("dialect-ranges.geojson 的范围数量不一致")

    report = read_json(REPORT_JSON)
    if report["counts"] != counts or report["meta"]["counts"] != counts:
        raise SystemExit("dialect-import-report.json 的计数与 atlas 不一致")
    if not REPORT_MD.exists() or f"| 层级节点 | {counts['nodes']} |" not in REPORT_MD.read_text(encoding="utf-8"):
        raise SystemExit("导入报告 Markdown 缺失或计数过期")
    print("OK 已提交产物与固定源表、范围 SVG 和报告一致（未读取 DataV 归档）")


def check_artifacts(payload: dict, ranges: dict, geometry: dict, land=None) -> None:
    committed = load_committed_atlas()
    if committed["meta"]["counts"] != payload["meta"]["counts"]:
        raise SystemExit("dialect-atlas.js 的计数与重新计算不一致")
    if len(committed["ranges"]["features"]) != len(ranges["features"]):
        raise SystemExit("dialect-atlas.js 的范围数量不一致")
    if len(committed["units"]) != len(payload["units"]):
        raise SystemExit("dialect-atlas.js 的县级记录数量不一致")
    if not COUNTY_GEOJSON.exists() or not GEOJSON.exists():
        raise SystemExit("缺少边界或范围 GeoJSON")
    committed_geo = read_json(COUNTY_GEOJSON)
    if len(committed_geo["features"]) != len(geometry["features"]):
        raise SystemExit("county-geometry.json 的要素数量不一致")
    if land is not None:
        # 坐标保留 4 位小数时每个顶点最多移动 0.5e-4 度，裁剪后的边界会带上同量级的
        # 舍入残留（实测官话约 0.001 平方度），所以按周长给一个舍入上限而不是要求 0。
        for name, collection in (("dialect-atlas.js", committed["ranges"]), ("dialect-ranges.geojson", read_json(GEOJSON))):
            for feature in collection["features"]:
                geom = shape(feature["geometry"])
                outside = geom.difference(land).area
                if outside > 0.5e-4 * geom.length:
                    raise SystemExit(f"{name} 的范围 {feature['properties']['id']} 仍有 {outside} 平方度落在陆地掩膜之外")
    print("OK 已提交产物与源数据、配准统计一致")


def write_report(payload: dict, range_meta: dict) -> None:
    meta = payload["meta"]
    counts = meta["counts"]
    registration = meta["rangeRegistration"]
    lines = [
        "# 近现代方言分区导入报告",
        "",
        f"构建日期：{meta['builtAt']}。由 `analysis/build_dialect_regions.py` 生成。",
        "",
        "## 数量",
        "",
        "| 项目 | 数量 |",
        "| --- | --- |",
        f"| 原始行（含重复） | {counts['rows']} |",
        f"| 去重后的归属记录 | {counts['recordPaths']} |",
        f"| 县级单位 | {counts['districts']} |",
        f"| 地级汇总单位 | {counts['cities']} |",
        f"| 有边界几何的单位 | {counts['geometryUnits']} |",
        f"| 无边界几何的单位 | {counts['noGeometryUnits']} |",
        f"| 多方言大区县 | {counts['multiGroupUnits']} |",
        f"| 多记录县（含同一大区多片） | {counts['multiRecordUnits']} |",
        f"| 只到片级的记录 | {counts['subMissingRecords']} |",
        f"| 大区字段异常记录 | {counts['groupAnomalyRecords']} |",
        f"| 缺县码的单位 | {counts['codeMissingUnits']} |",
        f"| 县码与几何不一致的单位 | {counts['codeMismatchUnits']} |",
        f"| 县码与省前缀冲突的记录 | {counts['provinceCodeConflicts']} |",
        f"| 有独立范围的方言大区 | {counts['rangeGroups']} |",
        f"| 层级节点 | {counts['nodes']} |",
        "",
        "县级单位按六位县码是否以 `00` 结尾区分：`00` 结尾为地级汇总，其余（含省直辖县级市）为县级。地级汇总只按市界显示，不落到县。",
        "",
        "## 范围配准",
        "",
        f"- 控制城市：{registration['controlCities']} 个；SVG 中另有 {registration['extraControlDots']} 个未命名圆点。",
        "- 薄板样条是插值方法，控制点处残差为 0；实际误差以留一法估计为准。",
        f"- 留一法（LOO）平均 {registration['looMean']}°，最大 {registration['looMax']}°（{registration['looWorst'][0]['city']}）。",
        f"- 未落入任何范围的控制城市：{'、'.join(registration['citiesOutsideAll']) or '无'}。",
        f"- 落入多个范围的控制城市：{registration['citiesInMultiple'] or '无'}。",
        "",
        "配准是示意级：范围来自 2011 年英文 SVG，不是调查边界；不要用边界争议或精确面积解释。",
        "",
        "## 陆地掩膜裁剪",
        "",
    ]
    clip = meta.get("rangeClip")
    if clip:
        lines += [
            f"- 掩膜：{clip['mask']}；小于 {clip['minPartArea']} 平方度的碎屑不保留。",
            f"- 掩膜先内缩 {clip['shrinkDegrees']}° 再按 {clip['simplifyDegrees']}° 简化：简化只会把边界挪动不超过容差，内缩量不小于容差时结果仍完全落在陆地之内，海面面积不会被放回去；代价是沿海范围整体向内收约 1.7 km。",
            "- 示意图本身把海岸画得比实际粗，加上薄板样条在缺少控制点的沿海地区外推，范围会鼓出海岸线；裁剪只切掉海面与国界外的部分，内陆仍是示意图的平滑轮廓。",
            f"- 合计裁掉 {clip['removedAreaTotal']} 平方度。",
            "",
            "| 大区 | 裁剪前（平方度） | 裁剪后（平方度） | 裁掉 | 占比 | 部件数 |",
            "| --- | --- | --- | --- | --- | --- |",
        ]
        for row in clip["groups"]:
            lines.append(
                f"| {GROUP_NAME[row['id']]} | {row['areaBefore']} | {row['areaAfter']} | "
                f"{row['removedArea']} | {row['removedShare'] * 100:.2f}% | {row['partsBefore']} → {row['partsAfter']} |"
            )
        lines += [
            "",
            "裁剪只修正“范围画到了海面/境外”这一类配准外推误差，不改变示意图在内陆的相对位置；范围仍不是调查边界。",
            "",
        ]
    else:
        lines += ["- 本次构建没有传入陆地掩膜，范围未裁剪（只有 `--check` 离线核对走这条路径）。", ""]
    inland = meta.get("rangeInland")
    lines += ["## 内陆偏移修正", ""]
    if inland:
        lines += [
            f"- 依据：{inland['basis']}（共 {inland['usableCounties']} 个县）。",
            f"- 只裁掉连成一片、面积不小于 {inland['minBlobArea']} 平方度的否定区域，并按 {inland['simplifyDegrees']}° 简化；单个县的零星越界属于示意图的合理概括，不追。",
            "- 多方言大区县、地级汇总记录、无几何单位（台湾、香港、新疆新星市/白杨市）和县码存疑单位覆盖的地方一律不动。",
            f"- 合计收回 {inland['removedAreaTotal']} 平方度。",
            "",
            "| 大区 | 修正前（平方度） | 修正后（平方度） | 收回 | 占比 | 否定掩膜面积 |",
            "| --- | --- | --- | --- | --- | --- |",
        ]
        for row in inland["groups"]:
            lines.append(
                f"| {GROUP_NAME[row['id']]} | {row['areaBefore']} | {row['areaAfter']} | "
                f"{row['removedArea']} | {row['removedShare'] * 100:.2f}% | {row['denyArea']} |"
            )
        lines += [
            "",
            "内陆修正只把明显盖住别的方言区的部分收回来，不把范围向外扩；县级记录落在范围之外的情况保持原样。",
            "",
        ]
    else:
        lines += ["- 本次构建没有传入县级归属，范围未做内陆修正（只有 `--check` 离线核对走这条路径）。", ""]
    lines += [
        "## 质量标记",
        "",
        f"- {counts['duplicateRows']} 条归属记录完全重复：同一县、同一方言路径重复出现，合并为一条记录并保留全部原始行号。",
        f"- {counts['subMissingRecords']} 条归属记录没有小片：保留到片级，不用片名反推小片。",
        f"- {counts['groupAnomalyRecords']} 条记录的“方言大区”字段写成行政层级（县级/地级）：按方言区归入官话，并标记 `group-field-anomaly`。",
        "- 县码缺失、县码与县名不匹配、县码省前缀冲突：保留原始码，按省+市+县名匹配边界；不静默改码。",
        f"- {counts['noGeometryUnits']} 个单位没有 DataV 边界（台湾 22 个县市、香港、新疆新星市/白杨市）：保留为无几何记录，不用点代替。",
        "",
        "## 文件",
        "",
        "| 文件 | 内容 |",
        "| --- | --- |",
        "| `data/dialect-atlas.js` | 层级、单位、范围、统计和来源，网页直接加载 |",
        f"| `data/county-geometry.json` | {counts['geometryUnits']} 个简化后的县/市边界，按 `unitId` 关联 |",
        "| `data/dialect-ranges.geojson` | 10 个示意范围，供 GIS 复用 |",
        "| `data/dialect-import-report.json` | 机器可读的同一份统计 |",
        "",
        "## 许可",
        "",
        "- 范围和派生 GeoJSON：CC BY 3.0，作者 Wyunhe，来源 Wikimedia Commons。",
        "- 县级归属：CC BY 4.0，Jing Liwen，DOI 10.5281/zenodo.15897647；原始依据为《中国语言地图集（第2版）·汉语方言卷》（2012）。",
        "- 行政边界：ChinaGeoJson 仓库为 MIT；上游 DataV.GeoAtlas 数据条款需另行核对，本仓库只用其显示行政轮廓。",
    ]
    REPORT_MD.write_text("\n".join(lines) + "\n", encoding="utf-8")


def build(datav_zip: Path | None = None) -> tuple[dict, dict, dict, dict, object]:
    verify_pinned_sources()
    units = read_county_units()
    if datav_zip is None:
        manifest = read_json(DATAV_MANIFEST)
        archive_path = Path(tempfile.gettempdir()) / "geoai-dialect-chinageojson.zip"
        if not archive_path.exists() or sha256(archive_path) != manifest["files"][0]["sha256"]:
            print(f"下载 ChinaGeoJson {manifest['commit']}（约 25 MB）…")
            urllib.request.urlretrieve(manifest["files"][0]["url"], archive_path)
        datav_zip = archive_path
    features, city_names = load_datav_index(datav_zip)
    land = build_land_mask(features)
    match_geometry(units, features, city_names)
    ranges, range_meta = build_ranges(smooth_land_mask(land), units)
    geometry, geometry_report = build_county_geometry(units)
    nodes, _ = build_nodes(units)
    payload = build_payload(units, nodes, ranges, range_meta, geometry_report)
    return payload, ranges, geometry, range_meta, land


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--datav-zip", type=Path, help="本地 ChinaGeoJson zip；省略时使用固定 commit 的归档")
    parser.add_argument("--check", action="store_true", help="离线核对已提交产物，不读取 DataV 归档")
    args = parser.parse_args()
    if args.check and args.datav_zip is None:
        check_committed()
        return
    payload, ranges, geometry, range_meta, land = build(args.datav_zip)
    if args.check:
        check_artifacts(payload, ranges, geometry, land)
        return
    ATLAS_JS.write_text(
        "window.DIALECT_ATLAS = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    GEOJSON.write_text(json.dumps(ranges, ensure_ascii=False, indent=1), encoding="utf-8")
    COUNTY_GEOJSON.write_text(json.dumps(geometry, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    REPORT_JSON.write_text(json.dumps({
        "meta": payload["meta"],
        "rangeRegistration": range_meta,
        "geometry": {
            "features": len(geometry["features"]),
            "skipped": payload["meta"]["geometry"]["skipped"],
        },
        "counts": payload["meta"]["counts"],
    }, ensure_ascii=False, indent=1), encoding="utf-8")
    write_report(payload, range_meta)
    counts = payload["meta"]["counts"]
    print(
        f"OK 单位 {counts['units']}（县 {counts['districts']} / 市 {counts['cities']}），"
        f"几何 {counts['geometryUnits']}，范围 {counts['rangeGroups']}，"
        f"多方言大区县 {counts['multiGroupUnits']}，节点 {counts['nodes']}"
    )


if __name__ == "__main__":
    main()
