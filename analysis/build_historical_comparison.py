"""跨期地域参照和语言特征对读。只读史料、分期、编目与县级几何，不用现代方言标签。"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
import json
import math
from pathlib import Path

import shapely
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union

import build_historical_region_shapes as geo
from build_historical_continuity import load_js, load_json

DATA = Path(__file__).resolve().parents[1] / "data"
TARGET = DATA / "historical-comparison.json"
ROLES = {
    "area": "当地说法", "local": "当地用词", "people": "当地人说法",
    "reading": "字书注音", "broad": "泛称", "context": "历史地名",
}
# 仅为确定共同参照范围。音注可以帮助辨认所指地域，不能使当期的口语区域着色。
GEOGRAPHIC = {"area", "reading"}
# 只控制跨期共指填色的深浅，年份间隔用分期锚点近似。不是音变速率。
HALF_LIFE = 300


def index_tracks(config, regions):
    rows = {}
    seen = set()
    for track in config["tracks"]:
        key = track["id"]
        if key in seen:
            raise ValueError(f"重复主题 {key}")
        seen.add(key)
        for role, ids in track["roles"].items():
            if role not in ROLES:
                raise ValueError(f"未定义的材料类型 {role}")
            for rid in ids:
                if rid in rows:
                    raise ValueError(f"重复编目 {rid}")
                rows[rid] = {"track": key, "role": role}
    if set(rows) != set(regions):
        raise ValueError(f"文献区域与编目不符 {sorted(set(rows) ^ set(regions))}")
    for rid, summary in config["summaries"].items():
        rows[rid]["summary"] = summary
    return rows


def footprints(board, regions, rows):
    """一个单位在同一期最多一票。使用原始环内的代表点，不把制图顶点当作证据。"""
    lists = geo.resolve_county_list(load_json(DATA / "historical-region-counties.json"), board)
    points = shapely.point_on_surface([unit.geom_km for unit in board.units])
    footprints = {}
    for rid, record in regions.items():
        if rows[rid]["role"] not in GEOGRAPHIC:
            continue
        if rid in lists:
            footprints[rid] = lists[rid]
        else:
            ring = Polygon([(lon, lat) for lat, lon in record["coordinates"]])
            projected = geo.project(ring, board.proj)
            footprints[rid] = set(shapely.covers(projected, points).nonzero()[0].tolist())
    return footprints


def consensus(period_sets, quorum=None):
    """跨期共同指向的地理单位。固定分母的删减实验不会产生新增范围。"""
    votes = Counter(i for cells in period_sets.values() for i in cells)
    if quorum is None:
        quorum = max(2, math.ceil(len(period_sets) / 2))
    return {i for i, count in votes.items() if count >= quorum}, quorum


def temporal_support(cells, year, others, half_life=HALF_LIFE):
    """每个单元只取前、后各自最近的同地域材料。任何一侧缺载，其贡献为零。"""
    if not cells:
        return 0.0
    score = 0.0
    for direction in (-1, 1):
        unseen = set(cells)
        for when, scope in sorted(others, key=lambda entry: abs(entry[0] - year)):
            distance = (when - year) * direction
            if distance <= 0:
                continue
            covered = unseen & scope
            score += len(covered) * 2 ** (-distance / half_life)
            unseen -= covered
    return round(score / (2 * len(cells)), 4)


def reconstruct(config, rows, masks, periods):
    """按时期先取并集，再取共同范围。局部材料不参与投票，也不扩大作用范围。"""
    support = defaultdict(lambda: defaultdict(set))
    for rid, mask in masks.items():
        entry = rows[rid]
        if entry["role"] in GEOGRAPHIC and mask:
            support[entry["track"]][periods[rid]["periodId"]].update(mask)
    result = {}
    for track in config["tracks"]:
        key = track["id"]
        windows = support[key]
        reference, quorum = consensus(windows)
        # 把每期全部撤去一次，检验对个别年代的依赖。此指标不是语言学置信度。
        stable = reference.copy()
        for pid in windows:
            other = {k: cells for k, cells in windows.items() if k != pid}
            stable &= consensus(other, quorum)[0]
        result[key] = {
            "name": track["name"], "color": track["color"],
            "windows": list(windows), "quorum": quorum,
            "reference": reference, "robustUnits": len(stable),
        }
    # 同期同一主题下，按覆盖每个单元的原条集合分块。勾选任一原条即可显示，
    # 两条都勾选时也只涂一次，避免透明度叠加制造支持更强的错觉。
    coverage = defaultdict(lambda: defaultdict(list))
    for rid, row in rows.items():
        key = row["track"]
        if row["role"] != "area" or not result[key]["reference"]:
            continue
        cells = masks[rid] & result[key]["reference"]
        row["overlapUnits"] = len(cells)
        for cell in sorted(cells):
            coverage[key, periods[rid]["periodId"]][cell].append(rid)
    zones = []
    for (key, pid), cells in coverage.items():
        blocks = defaultdict(set)
        for cell, ids in cells.items():
            blocks[tuple(ids)].add(cell)
        others = [(periods[k]["appearYear"], scope) for k, scope in masks.items()
                  if rows[k]["track"] == key and rows[k]["role"] == "area"
                  and periods[k]["periodId"] != pid]
        for group, block in blocks.items():
            years = [periods[r]["appearYear"] for r in group]
            year = (min(years) + max(years)) / 2
            zones.append({"records": list(group), "overlap": block,
                          "support": temporal_support(block, year, others)})
    return result, zones


def pack_shapes(board, tracks, zones):
    """相同单位集合只存一份。简化和取整仅作用于显示结果。"""
    shapes, cache = [], {}

    def encode(cells):
        key = tuple(sorted(cells))
        if key not in cache:
            merged = unary_union([board.units[i].geom_km for i in key])
            # 全国尺度避免把底板接缝误画为小岛或孔洞，保留真正分离的地区。
            closed = merged.buffer(0.45, quad_segs=2).buffer(-0.45, quad_segs=2)
            # 只在渲染副本去除不足 4 km² 的缝隙和碎屑，统计仍保留所有单元。
            parts = [Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area >= 4])
                     for p in geo.polygons_of(closed) if p.area >= 4]
            union = shapely.set_precision(MultiPolygon(parts).buffer(0) if parts else merged, 0.1)
            outline = geo.unproject(union.simplify(2.0, preserve_topology=True), board.proj)
            outline = shapely.set_precision(outline, 0.0001)
            if outline.is_empty or not outline.is_valid:
                raise ValueError("无法生成有效的参照轮廓")
            cache[key] = len(shapes)
            shapes.append({"units": len(key), "point": geo.label_point(outline, True),
                           "coordinates": geo.to_leaflet(outline)})
        return cache[key]

    for entry in [*tracks.values(), *zones]:
        for field in ("reference", "overlap"):
            if field in entry:
                cells = entry.pop(field)
                if cells:
                    entry[field] = encode(cells)
    return shapes


def features(config, atlas, geo_sources, lexicon, periods, rows):
    """分开保留文献年代、地域归期和材料来源。同词对读不参与面积投票。"""
    sources, words = {}, []
    for passage in lexicon["passages"]:
        key = passage["source"]
        src = lexicon["sources"][key]
        sources[key] = [src["name"] + " " + src["locator"], src["url"]]
        for word in passage["words"]:
            rid = word["historyId"]
            words.append({"id": word["id"], "record": rid, "concept": word["concept"],
                          "form": word["form"], "source": key, "date": passage["date"],
                          "scope": word.get("scope", "")})
    for obs in config["observations"]:
        rid, source = obs["record"], obs["source"]
        if source not in atlas[rid]["sources"]:
            raise ValueError(f"{rid} 尚未登记来源 {source}")
        key = "atlas/" + source
        sources[key] = geo_sources[source]
        words.append({**obs, "source": key, "date": atlas[rid]["date"],
                      "id": f"{rid}/{source}/{obs['concept']}"})
    # 同主题、同义项、同词形的跨期对照。归期来自记录，不按 id 前缀或著书年代猜测。
    groups = defaultdict(list)
    for word in words:
        rid = word["record"]
        word["period"] = periods[rid]["periodId"]
        row = rows.get(rid)
        if row and row["role"] in {"area", "local", "people"}:
            groups[row["track"], word["concept"], word["form"]].append(word)
    matches = []
    for (track, concept, form), items in groups.items():
        if len({w["period"] for w in items}) > 1:
            matches.append({"track": track, "concept": concept, "form": form,
                            "items": [w["id"] for w in items]})
    return sources, words, matches


def build():
    config = load_json(DATA / "historical-tracks.json")
    atlas = geo.load_atlas()
    records = {r["id"]: r for era in atlas["eras"] for r in era.get("records", [])}
    regions = {k: r for k, r in records.items() if r["kind"] == "region"}
    dates = load_js(DATA / "historical-periods.js", "window.ATLAS_PERIODS = ")["records"]
    rows = index_tracks(config, regions)
    board = geo.load_board()
    masks = footprints(board, regions, rows)
    tracks, zones = reconstruct(config, rows, masks, dates)
    shapes = pack_shapes(board, tracks, zones)
    sources, words, matches = features(config, records, atlas["sources"],
                                       load_json(DATA / "historical-lexicon.json"), dates, rows)
    return {"version": 1, "units": len(board.units), "halfLife": HALF_LIFE, "roles": ROLES,
            "tracks": tracks, "records": rows, "shapes": shapes, "zones": zones,
            "sources": sources, "words": words, "matches": matches}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--audit", action="store_true", help="逐主题列出逐期移除后仍满足原门槛的单元数")
    args = parser.parse_args()
    model = build()
    content = json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("跨期对读数据需要重建，执行 python analysis/build_historical_comparison.py")
    else:
        TARGET.write_text(content, encoding="utf-8", newline="\n")
    print(f"{len(model['records'])} 条区域，{len(model['tracks'])} 个主题，"
          f"{len(model['shapes'])} 个轮廓，{len(model['words'])} 条特征，"
          f"{len(model['matches'])} 组同词对读")
    if args.audit:
        print("主题\t参与年代\t门槛\t共同单元\t逐期移除均保留")
        for t in model["tracks"].values():
            units = model["shapes"][t["reference"]]["units"] if "reference" in t else 0
            print(t["name"], len(t["windows"]), t["quorum"], units, t["robustUnits"], sep="\t")


if __name__ == "__main__":
    main()
