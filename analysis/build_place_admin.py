"""生成 data/place-admin.json：调查地 id → 省 / 市 / 区县。

用法（在仓库根目录执行）：

    python analysis/build_place_admin.py            # 重新生成 data/place-admin.json
    python analysis/build_place_admin.py --check    # 只核对已提交产物，不访问网络

调查地按 lexicon-search.js 的合并顺序取（lexicon-records.json → survey-supplement.json
→ data/site-copy.json 的 extensions 里列出的扩展语料），只保留 kind 为 survey 的地点，
与检索面板「调查地」下拉里的选项一一对应。

行政区划的来源分三种，逐条写进产物的 source 与 basis 字段：

* data         —— province/city/county 逐字取自调查地记录自带的同名字段。
* county-table —— 取值来自 data/upstream/language-atlas-county/county-records.csv
                  （仓库内固定副本，SHA-256 见同目录 manifest.json）的指定行；
                  basis 写明行号与匹配方式。
* inferred     —— 县级方言表里没有可以直接对应的行，取值靠名称或定位精度判断；
                  basis 写明理由。

本脚本只读 data/ 下的文件，不改写其中任何一个；缺的行政区划一律写进新产物。
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
UPSTREAM = DATA / "upstream" / "language-atlas-county"
COUNTY_CSV = UPSTREAM / "county-records.csv"
COUNTY_MANIFEST = UPSTREAM / "manifest.json"
SITE_COPY = DATA / "site-copy.json"
OUTPUT = DATA / "place-admin.json"

BASE_DATASETS = ["lexicon-records.json", "survey-supplement.json"]

SOURCES = {
    "data": "province/city/county 逐字取自该调查地所在数据文件的同名字段。",
    "county-table": "取值来自 data/upstream/language-atlas-county/county-records.csv"
                    "（仓库内固定副本，SHA-256 见同目录 manifest.json）的指定行；basis 写明行号与匹配方式。",
    "inferred": "县级方言表里没有可以直接对应的行，取值靠名称或定位精度判断；basis 写明理由。",
}


def fail(message: str) -> None:
    raise SystemExit(f"[place-admin] {message}")


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def dataset_order() -> list[str]:
    """与 lexicon-search.js 相同：主词表、补充词表，再按文案文件里列的顺序合并扩展语料。"""
    copy = load_json(SITE_COPY) if SITE_COPY.exists() else {}
    extra = copy.get("extensions") if isinstance(copy, dict) else None
    return BASE_DATASETS + [str(name) for name in (extra or [])]


def survey_places() -> dict[str, dict]:
    """合并后的调查地：后出现的同 id 覆盖先出现的，与 lexicon-search.js 的 combine 一致。"""
    places: dict[str, dict] = {}
    for name in dataset_order():
        path = DATA / name
        if not path.exists():
            fail(f"缺少数据文件 {path}")
        for place in load_json(path).get("places") or []:
            if not isinstance(place, dict) or not place.get("id"):
                continue
            # 扩展语料的地点不带 kind，站点按 survey 处理，这里保持一致。
            places[place["id"]] = {**place, "kind": place.get("kind") or "survey", "dataset": name}
    return {key: place for key, place in places.items() if place["kind"] == "survey"}


def county_rows() -> list[dict]:
    """县级方言表。行号按上游口径：表头是第 1 行。"""
    manifest = load_json(COUNTY_MANIFEST)
    entry = next((item for item in manifest.get("files") or [] if item.get("path") == COUNTY_CSV.name), None)
    digest = hashlib.sha256(COUNTY_CSV.read_bytes()).hexdigest()
    if not entry or digest != entry.get("sha256"):
        fail("county-records.csv 与 manifest.json 里登记的 SHA-256 不一致，先核对上游固定副本")
    text = COUNTY_CSV.read_text(encoding="utf-8-sig")
    rows = []
    for index, row in enumerate(csv.DictReader(io.StringIO(text), delimiter="\t")):
        rows.append({
            "row": index + 2,
            "province": (row.get("省（2023）") or "").strip(),
            "city": (row.get("地级市（2023）") or "").strip(),
            "county": (row.get("县") or "").strip(),
        })
    if not rows:
        fail("county-records.csv 没有数据行")
    return rows


def county_index(rows: list[dict]) -> dict[tuple[str, str], list[dict]]:
    index: dict[tuple[str, str], list[dict]] = {}
    for row in rows:
        index.setdefault((row["province"], row["county"]), []).append(row)
    return index


def one_result(rows: list[dict], what: str) -> dict:
    """同一规则命中多行时，只有取值完全一致才算命中，否则停下来人工核对。"""
    distinct = {(row["city"], row["county"]) for row in rows}
    if len(distinct) != 1:
        fail(f"{what} 在县级方言表里匹配到多个不同结果：{sorted(distinct)}")
    return rows[0]


def cite(row: dict) -> str:
    return f"county-records.csv 第 {row['row']} 行（省={row['province']}、地级市={row['city']}、县={row['county']}）"


def resolve_with_area_reference(place: dict, rows: list[dict]) -> dict:
    """survey-supplement.json 的 areaReference 直接给出上游行号，按行取省/市/县。"""
    reference = place["areaReference"]
    row = next((item for item in rows if item["row"] == reference.get("row")), None)
    if row is None:
        fail(f"{place['id']} 的 areaReference.row={reference.get('row')} 在县级方言表里找不到")
    if row["province"] != place["province"]:
        fail(f"{place['id']} 的 province={place['province']} 与第 {row['row']} 行的省={row['province']} 不一致")
    return {
        "province": place["province"],
        "city": row["city"],
        "county": row["county"],
        "source": "county-table",
        "basis": f"survey-supplement.json 只给 province；areaReference={{row:{reference['row']}, unit:{reference.get('unit')}}} "
                 f"指向 {cite(row)}，据此补全 city/county。",
    }


def resolve_by_name(place: dict, rows: list[dict]) -> dict:
    """没有 areaReference 的调查地按名称在县级方言表里找，规则从确定到宽泛。"""
    province, name = place["province"], place["name"]
    city_name = f"{name}市"
    same_province = [row for row in rows if row["province"] == province]

    # 规则一：地级汇总记录（县列等于地级市名）。
    summary = [row for row in same_province if row["city"] == city_name and row["county"] == city_name]
    if summary:
        row = one_result(summary, f"{place['id']}（地级汇总记录）")
        return {
            "province": province, "city": row["city"], "county": row["county"], "source": "county-table",
            "basis": f"survey-supplement.json 只给 province；按名称在县级方言表里匹配到地级汇总记录 "
                     f"{cite(row)}（县列等于地级市名），据此补全 city/county。",
        }

    # 规则二：与调查地同名的县级单位（县、区或县级市）。
    county_names = {f"{name}县", f"{name}区", f"{name}市", name}
    same_county = [row for row in same_province if row["county"] in county_names]
    if same_county:
        row = one_result(same_county, f"{place['id']}（同名县级单位）")
        return {
            "province": province, "city": row["city"], "county": row["county"], "source": "county-table",
            "basis": f"survey-supplement.json 只给 province；按名称在县级方言表里匹配到同名县级单位 "
                     f"{cite(row)}，据此补全 city/county。",
        }

    # 规则三：只知道所属地级市，没有可对应的县级单位。
    city_rows = [row for row in same_province if row["city"] == city_name]
    if city_rows:
        row = city_rows[0]
        return {
            "province": province, "city": row["city"], "county": "", "source": "inferred",
            "basis": f"survey-supplement.json 只给 province；县级方言表里 {province}{row['city']} 下没有地级汇总记录，"
                     f"也没有与「{name}」同名的县级单位（该市共 {len(city_rows)} 行县级记录），"
                     f"调查点精度是「{place.get('precision') or '市县级概位'}」，county 留空。",
        }

    fail(f"{place['id']}（{province} {name}）在县级方言表里找不到任何可对应的行，需要人工补一条依据")


def resolve_ext(place: dict, index: dict[tuple[str, str], list[dict]]) -> dict:
    """扩展语料自带省/市/县；与县级方言表不一致时按表更正并写明。"""
    province, city, county = place["province"], place["city"], place["county"]
    entry = {"province": province, "city": city, "county": county, "source": "data"}
    if not county:
        return entry
    rows = index.get((province, county))
    if not rows:
        return entry
    cities = {row["city"] for row in rows}
    if len(cities) != 1 or city in cities:
        return entry
    row = rows[0]
    entry.update({
        "city": row["city"],
        "source": "county-table",
        "basis": f"survey-corpus-ext.json 的 city 原为「{city}」；{cite(row)}，"
                 f"即「{province}{county}」属于「{row['city']}」，据此更正。",
    })
    return entry


def build() -> dict:
    places = survey_places()
    rows = county_rows()
    index = county_index(rows)
    entries: dict[str, dict] = {}
    counts = {"data": 0, "county-table": 0, "inferred": 0}
    for place_id in sorted(places):
        place = places[place_id]
        if place.get("province") and place.get("city") is not None and place.get("county") is not None:
            entry = resolve_ext(place, index)
        elif place.get("province") and place.get("areaReference"):
            entry = resolve_with_area_reference(place, rows)
        elif place.get("province"):
            entry = resolve_by_name(place, rows)
        else:
            fail(f"{place_id} 没有 province，也没有 areaReference，需要人工补一条依据")
        counts[entry["source"]] += 1
        entry["dataset"] = place["dataset"]
        if "basis" not in entry:
            entry = {key: entry[key] for key in ("province", "city", "county", "source", "dataset")}
        else:
            entry = {key: entry[key] for key in ("province", "city", "county", "source", "dataset", "basis")}
        entries[place_id] = entry
    return {
        "version": "1",
        "generatedBy": "analysis/build_place_admin.py",
        "note": "调查地 id → 省 / 市 / 区县。站点用它做「省 → 市 → 区县」三级联动；"
                "本文件是 data/ 下既有数据的旁挂，不改动任何既有文件。",
        "sources": SOURCES,
        "counts": {"places": len(entries), **counts},
        "places": entries,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写回")
    args = parser.parse_args()
    document = build()
    expected = json.dumps(document, ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if not OUTPUT.exists():
            fail(f"缺少 {OUTPUT}，请先运行 python analysis/build_place_admin.py")
        if OUTPUT.read_text(encoding="utf-8") != expected:
            fail(f"{OUTPUT} 与重新生成的结果不一致，请重新生成")
        print(f"place-admin.json 与数据一致：{document['counts']}")
        return 0
    OUTPUT.write_text(expected, encoding="utf-8", newline="\n")
    print(f"已写回 {OUTPUT}：{document['counts']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
