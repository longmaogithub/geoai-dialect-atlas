"""西汉模拟建模：汉代郡国 + 分野 + 地形屏障 → 一套互不重叠的方言区。

严格模型（build_dialect_reconstruction.py）只回答「记载指向哪里」，西汉只有 3 条记载
有现代县清单，其余 16 条是「范围待考」。本脚本不动严格模型，也不改它的产物；它单独
回答另一个问题：**在文献撑不住的时候，把仓库里已有的硬清单、《漢書·地理志》分野诸条、
汉代郡国与地形屏障合起来，模拟出一套每个县只归一个地区的分区**。

产物 ``data/xihan-simulation.json`` 全程标明「模拟」：它不是证据，不参与任何估计，
不读旧图多边形，不读现代方言归属，也不靠固定轮廓 / 旧图投票 / 平均边界制造表面连续。

模型（全部参数见下，事先固定，不为了出图调整）：

1. **郡国层**（``data/xihan-junguo.json``）：104 个郡国的刺史部、郡治近似今地、分野归属。
   种子 = 郡治 + 仓库里西汉城邑（``data/feature-evidence.json`` 的 29 个城邑）所在单元，
   城邑与郡国的对应写在 ``anchors`` 里。全部种子出发做一次地形加权的多源最短路，
   每个县归最近的郡国；县到该郡国**最近种子**的直线距离超过 ``DOMAIN_CAP_KM``
   就不算任何郡国（边地与今日底板上的非汉境留白）。``blank`` 列出的现代省份整省留白。
2. **记载主张**：每条西汉记载认领若干郡国，分强 / 中 / 弱三档（依据写在数据文件的 ``why`` 里）。
   一个郡国只被一个地区认领时，整个郡国域归它；被多个地区认领时逐县裁决。
3. **硬清单优先**：仓库已有的 3 条西汉现代县清单（沅湘之南、东南丹阳会稽、徐土邳圻）
   原样落位，不受郡国域的几何切分影响——清单是仓库自己的裁决，比本脚本的近似郡国域可靠。
   清单里落在本条记载未认领郡国域内的县，其郡国标签改记为该记载认领的最近郡国，
   并逐条记入产物的 ``hardReassigned``，不丢弃、不静默改写。
4. **争议县裁决**：争议郡国里的县归「核心距离 + 档位偏移」最小的一方。核心 = 该地区的
   硬清单县 ∪ 它认领的郡国种子；档位偏移强 0 / 中 35 km / 弱 90 km。
   弱主张的县还要离本区主核心（硬清单 ∪ 强 / 中郡国种子）不超过 ``WEAK_CAP_KM``，否则留白。
5. **孤岛**：不含郡国种子、不足 ``MIN_COMPONENT_UNITS`` 个县的连通块并入共享边界最长的相邻地区；
   其中含硬清单县的连通块同样并入，并逐条记入 ``mergedHard``，不静默丢弃。
6. **空白小洞**：距离上限与弱主张上限会在已归属的县之间留下零星空白；不超过
   ``HOLE_MAX_UNITS`` 个县的空白连通块并入相邻地区并逐条记入 ``filledHoles``，
   成片留白（吉林、闽、岭南、黔西、滇等）不动。
7. **几何**：直接复用严格模型的 ``pack_shapes``，县级底板、闭合细缝与简化口径完全一致。

界面上不为模拟另设任何标记：模拟分区与其他分区画法、文案完全一致，范围文字只写「范围 N 个县」，
既不写「模拟」，也不写「记载指向」；城邑记载点落在哪个地区里写在 ``pointCoverage`` 里，只作显示。

用法::

    python analysis/build_xihan_simulation.py
    python analysis/build_xihan_simulation.py --check
    python analysis/build_xihan_simulation.py --audit
"""
from __future__ import annotations

import argparse
import heapq
import json
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point
from shapely.strtree import STRtree

import build_dialect_reconstruction as rec
import build_historical_region_shapes as geo
import geoai_terrain as terrain
from build_historical_continuity import load_json

DATA = Path(__file__).resolve().parents[1] / "data"
TARGET = DATA / "xihan-simulation.json"
JUNGUO = DATA / "xihan-junguo.json"

PERIOD = "xihan"
PRIOR_PERIOD = "donghan"
DOMAIN_CAP_KM = 260.0     # 县到所属郡国最近种子的直线距离上限，超过就不算任何郡国
TIER_OFFSET_KM = {"strong": 0.0, "medium": 35.0, "weak": 90.0}
WEAK_CAP_KM = 200.0       # 弱主张的县到本区主核心（硬清单 ∪ 强 / 中郡国种子）的直线距离上限
RIVER_PENALTY = 1.5       # 邻接边跨河：代价 ×(1+1.5)
RANGE_PENALTY = 2.5       # 邻接边穿山：代价 ×(1+2.5)
MIN_COMPONENT_UNITS = 3
HOLE_MAX_UNITS = 8        # 被已归属的县包围的空白小块上限，超过就成片留白
TIER_NAMES = {"strong": "强", "medium": "中", "weak": "弱"}
TIER_ORDER = {"strong": 0, "medium": 1, "weak": 2}


def dijkstra(sources, adjacency, cost):
    """多源最短路。sources 是 (偏移, 单元, 标签)；同单元取偏移最小者。"""
    dist: dict[int, float] = {}
    owner: dict[int, str] = {}
    heap: list[tuple[float, int, str]] = []
    for offset, node, label in sources:
        if offset < dist.get(node, float("inf")):
            dist[node] = offset
            owner[node] = label
            heap.append((offset, node, label))
    heapq.heapify(heap)
    while heap:
        d, node, label = heapq.heappop(heap)
        if d > dist.get(node, float("inf")):
            continue
        for nb in adjacency.get(node, ()):
            nd = d + cost[node, nb]
            if nd < dist.get(nb, float("inf")) - 1e-9:
                dist[nb] = nd
                owner[nb] = label
                heapq.heappush(heap, (nd, nb, label))
    return dist, owner


def build_edges(model, adjacency):
    """邻接边的地形加权代价，以及每条边跨河 / 穿山与否。"""
    land = terrain.load_terrain()
    if land is None:
        raise SystemExit("地形缓存不可用（output/geoai-cache/naturalearth-china.json），无法复现模拟结果")
    river_tree = STRtree([shapely.from_geojson(json.dumps(item["geometry"])) for item in land["rivers"]])
    range_tree = STRtree([shapely.from_geojson(json.dumps(item["geometry"])) for item in land["ranges"]])
    centroids_km = [unit.geom_km.centroid for unit in model.units]
    centroids_deg = [geo.unproject(Point(c.x, c.y), model.proj) for c in centroids_km]
    cost: dict[tuple[int, int], float] = {}
    flag: dict[tuple[int, int], tuple[bool, bool]] = {}
    for left, neighbours in adjacency.items():
        for right in neighbours:
            if right < left:
                continue
            base = centroids_km[left].distance(centroids_km[right])
            segment = LineString([centroids_deg[left], centroids_deg[right]])
            river = len(river_tree.query(segment, predicate="intersects")) > 0
            mountain = len(range_tree.query(segment, predicate="intersects")) > 0
            value = base * (1.0 + RIVER_PENALTY * river + RANGE_PENALTY * mountain)
            cost[left, right] = cost[right, left] = value
            flag[left, right] = flag[right, left] = (river, mountain)
    return cost, flag, centroids_km


def province_of(unit_id: str) -> str:
    parts = unit_id.split(":")
    return parts[1] if len(parts) > 1 else ""


def build():
    junguo_data = load_json(JUNGUO)
    tracks = load_json(DATA / "historical-tracks.json")
    county_lists = load_json(DATA / "historical-region-counties.json")
    evidence = load_json(DATA / "feature-evidence.json")

    model = geo.load_board()
    adjacency = rec.build_adjacency(model)
    units = model.units
    cost, flag, centroids_km = build_edges(model, adjacency)

    records = {r["id"]: r for r in evidence["records"]}
    observations = {o["id"]: o for o in evidence["observations"]}
    passages = {p["id"]: p for p in evidence["passages"]}
    scopes = geo.resolve_county_list(county_lists, model)

    catalog: dict[str, tuple[str, str]] = {}
    for track in tracks["tracks"]:
        for role, ids in track["roles"].items():
            for rid in ids:
                if rid in catalog:
                    raise ValueError(f"重复编目 {rid}")
                catalog[rid] = (track["id"], role)
    display = rec.period_names(tracks["tracks"], catalog)

    # ---- 郡国层：郡治 + 西汉城邑种子 ----
    junguo = junguo_data["jun"]
    jun_names = {item["name"] for item in junguo}
    if len(jun_names) != len(junguo):
        raise ValueError("郡国名重复")
    seeds: dict[str, set[int]] = defaultdict(set)
    skipped_seats: list[dict] = []
    for item in junguo:
        index = rec.unit_of_point(model, item["lat"], item["lon"])
        if index is None:
            skipped_seats.append({"name": item["name"], "seat": item["seat"],
                                  "reason": "郡治落不到县级底板上（超出吸附距离）"})
            continue
        seeds[item["name"]].add(index)

    city_units = {unit["designation"]: unit for unit in evidence["units"]
                  if unit.get("level") == "城邑" and PERIOD in (unit.get("periods") or [])}
    anchor_rows: list[dict] = []
    for designation, name in sorted(junguo_data["anchors"].items()):
        if name not in jun_names:
            raise ValueError(f"城邑 {designation} 指向郡国层里没有的 {name}")
        unit = city_units.get(designation)
        if unit is None:
            raise ValueError(f"仓库里没有西汉城邑 {designation}")
        positions = [p for p in (unit.get("positions") or []) if not p.get("uncertain")] \
            or (unit.get("positions") or [])
        if not positions:
            raise ValueError(f"西汉城邑 {designation} 没有坐标")
        index = rec.unit_of_point(model, positions[0]["lat"], positions[0]["lon"])
        if index is None:
            anchor_rows.append({"designation": designation, "jun": name,
                                "reason": "城邑落不到县级底板上（超出吸附距离）"})
            continue
        seeds[name].add(index)
        anchor_rows.append({"designation": designation, "jun": name, "unit": units[index].unit_id})
    seeds = {name: cells for name, cells in seeds.items() if cells}

    _, jun_owner = dijkstra([(0.0, index, name) for name, cells in seeds.items() for index in sorted(cells)],
                            adjacency, cost)
    domain: dict[int, str] = {}
    for index, name in jun_owner.items():
        if min(centroids_km[index].distance(centroids_km[seed]) for seed in seeds[name]) <= DOMAIN_CAP_KM:
            domain[index] = name

    # ---- 整省留白 ----
    blank_provinces: set[str] = set()
    for row in junguo_data.get("blank") or []:
        blank_provinces.update(row["provinces"])
    if blank_provinces:
        domain = {index: name for index, name in domain.items()
                  if province_of(units[index].unit_id) not in blank_provinces}

    # ---- 记载主张 ----
    claims: dict[str, dict[str, str]] = defaultdict(dict)
    claim_records: dict[str, list[str]] = defaultdict(list)
    for claim in junguo_data["claims"]:
        rid, area = claim["record"], claim["area"]
        if catalog.get(rid, (None,))[0] != area:
            raise ValueError(f"{rid} 的主张地区 {area} 与编目不一致")
        if records[rid]["periodId"] != PERIOD:
            raise ValueError(f"{rid} 不是西汉记录")
        claim_records[area].append(rid)
        for tier in ("strong", "medium", "weak"):
            for name in claim.get(tier) or []:
                if name not in jun_names:
                    raise ValueError(f"{rid} 认领了郡国层里没有的 {name}")
                if area in claims[name]:
                    raise ValueError(f"{name} 被 {area} 重复认领")
                claims[name][area] = tier
    for name in claims:
        if name not in seeds:
            raise ValueError(f"{name} 被认领，但郡治与城邑种子都落不到县级底板上")

    # ---- 硬清单：原样落位，郡国标签改记为认领的最近郡国 ----
    hard_all: dict[str, set[int]] = defaultdict(set)
    hard_records: dict[str, list[str]] = defaultdict(list)
    blank_conflicts: list[dict] = []
    for rid, (area, role) in sorted(catalog.items()):
        if records[rid]["periodId"] != PERIOD or rid not in scopes:
            continue
        hard_records[area].append(rid)
        hard_all[area] |= set(scopes[rid])
    # 两条清单撞到同一个县时，按「该县所在的郡国域归谁认领」裁决，否则取地区名较先者，并逐条登记
    cell_areas: dict[int, set[str]] = defaultdict(set)
    for area, cells in hard_all.items():
        for index in cells:
            cell_areas[index].add(area)
    hard: dict[str, set[int]] = defaultdict(set)
    hard_conflicts: list[dict] = []
    for index in sorted(cell_areas):
        areas = sorted(cell_areas[index])
        if len(areas) == 1:
            hard[areas[0]].add(index)
            continue
        origin = domain.get(index)
        candidates = [area for area in areas
                      if origin in {name for name, holders in claims.items() if area in holders}]
        chosen = candidates[0] if candidates else areas[0]
        hard[chosen].add(index)
        hard_conflicts.append({"unit": units[index].unit_id, "areas": areas, "chosen": chosen})
    hard_owner = {index: area for area, cells in hard.items() for index in cells}
    hard_reassigned: list[dict] = []
    for area, cells in hard.items():
        owned = {name for name, holders in claims.items() if area in holders}
        if not owned:
            raise ValueError(f"{area} 有硬清单却没有认领任何郡国")
        _, nearest = dijkstra([(0.0, index, name) for name in sorted(owned) for index in sorted(seeds[name])],
                              adjacency, cost)
        for index in sorted(cells):
            if province_of(units[index].unit_id) in blank_provinces:
                blank_conflicts.append({"record": area, "unit": units[index].unit_id,
                                        "reason": "硬清单县落在整省留白的省份里"})
            origin = jun_owner.get(index)
            if origin in owned:
                domain[index] = origin
                continue
            if index in nearest:
                domain[index] = nearest[index]
            else:
                # 海岛等与大陆不连通的单元：测地距离不可达，退回直线最近种子
                domain[index] = min(owned, key=lambda name: min(
                    centroids_km[index].distance(centroids_km[seed]) for seed in seeds[name]))
            if origin is not None:
                hard_reassigned.append({"unit": units[index].unit_id, "area": area,
                                        "tessellated": origin, "jun": domain[index]})
    hard_reassigned.sort(key=lambda row: (row["area"], row["unit"]))

    # ---- 核心与距离 ----
    core_all: dict[str, set[int]] = defaultdict(set)
    core_main: dict[str, set[int]] = defaultdict(set)
    for area, cells in hard.items():
        core_all[area] |= cells
        core_main[area] |= cells
    for name, holders in claims.items():
        for area, tier in holders.items():
            core_all[area] |= seeds[name]
            if tier != "weak":
                core_main[area] |= seeds[name]
    contest_dist = {}
    for area in sorted(core_all):
        contest_dist[area], _ = dijkstra([(0.0, index, area) for index in sorted(core_all[area])],
                                         adjacency, cost)
    # 弱主张的收窄用直线距离：地形加权后的测地距离在山区会成倍放大，
    # 拿它卡 200 km 等于把山区弱主张全部砍掉，晋北、宁夏这类汉境会整片留白。
    unit_xy = np.array([[point.x, point.y] for point in centroids_km])
    main_straight: dict[str, np.ndarray] = {}
    for area, cells in core_main.items():
        core_xy = unit_xy[sorted(cells)]
        main_straight[area] = np.sqrt(((unit_xy[:, None, :] - core_xy[None, :, :]) ** 2).sum(axis=2)).min(axis=1)

    # ---- 归属 ----
    assign: dict[int, str] = {}
    reason: dict[int, str] = {}
    for index, name in sorted(domain.items()):
        if index in hard_owner:
            assign[index] = hard_owner[index]
            reason[index] = "hard"
            continue
        holders = claims.get(name)
        if not holders:
            continue
        if len(holders) == 1:
            area, tier = next(iter(holders.items()))
        else:
            area, tier = min(
                holders.items(),
                key=lambda item: (contest_dist[item[0]].get(index, float("inf")) + TIER_OFFSET_KM[item[1]],
                                  TIER_ORDER[item[1]], item[0]))
        if tier == "weak" and main_straight[area][index] > WEAK_CAP_KM:
            continue
        assign[index] = area
        reason[index] = tier if len(holders) == 1 else f"contested-{tier}"

    # ---- 孤岛 ----
    fixed: dict[str, set[int]] = defaultdict(set)
    for name, holders in claims.items():
        for area in holders:
            fixed[area] |= seeds[name]
    merged_hard: list[dict] = []
    merged_islands = 0
    for _ in range(20):
        changed = False
        for area in sorted(set(assign.values())):
            cells = {index for index, owner in assign.items() if owner == area}
            blocks = rec.components(cells, adjacency)
            for block in blocks[1:]:
                if block & fixed[area] or len(block) >= MIN_COMPONENT_UNITS:
                    continue
                shared: Counter[str] = Counter()
                for index in block:
                    for nb in adjacency.get(index, ()):
                        other = assign.get(nb)
                        if other and other != area:
                            shared[other] += 1
                if not shared:
                    continue
                target = sorted(shared.items(), key=lambda item: (-item[1], item[0]))[0][0]
                for index in block:
                    if index in hard_owner:
                        merged_hard.append({"unit": units[index].unit_id, "from": area, "to": target})
                    assign[index] = target
                    reason[index] = "island"
                    merged_islands += 1
                changed = True
        if not changed:
            break
    merged_hard.sort(key=lambda row: (row["from"], row["unit"]))

    # ---- 空白小洞 ----
    # 距离上限与弱主张上限会在已归属的县之间留下零星空白；这类小块并入相邻地区并逐条登记。
    # 只处理不超过 HOLE_MAX_UNITS 个县的空白连通块，吉林、闽、岭南、黔西、滇这类成片留白不动。
    blank_blocks = rec.components(set(range(len(units))) - set(assign), adjacency)
    filled_holes: list[dict] = []
    for block in sorted(blank_blocks, key=lambda cells: (len(cells), min(cells))):
        if len(block) > HOLE_MAX_UNITS:
            continue
        shared = Counter()
        for index in block:
            for nb in adjacency.get(index, ()):
                other = assign.get(nb)
                if other:
                    shared[other] += 1
        if not shared:
            continue
        target = sorted(shared.items(), key=lambda item: (-item[1], item[0]))[0][0]
        for index in block:
            assign[index] = target
            reason[index] = "hole"
            filled_holes.append({"unit": units[index].unit_id, "to": target})
    filled_holes.sort(key=lambda row: (row["to"], row["unit"]))

    extents = {area: {index for index, owner in assign.items() if owner == area}
               for area in sorted(set(assign.values()))}
    shapes, shape_index = rec.pack_shapes(model, {(area, PERIOD): cells for area, cells in extents.items()})

    # ---- 记载与出处（只作显示） ----
    record_passages: dict[str, list[str]] = {}
    for rid, record in records.items():
        ids = []
        for oid in record.get("observationIds") or []:
            obs = observations.get(oid)
            pid = obs.get("passageId") if obs else None
            if pid and pid in passages and pid not in ids:
                ids.append(pid)
        record_passages[rid] = ids
    sources: dict[str, list[str]] = {}
    area_rows: dict[str, list[dict]] = defaultdict(list)
    for rid, (area, role) in sorted(catalog.items()):
        record = records[rid]
        if record["periodId"] != PERIOD:
            continue
        row = {"id": rid, "name": record.get("original") or record["name"], "role": role,
               "language": rec.has_language_evidence(record, observations),
               "sources": record_passages.get(rid, [])}
        area_rows[area].append(row)
        for pid in row["sources"]:
            passage = passages[pid]
            if passage.get("url"):
                sources[pid] = [f"{passage['sourceName']} {passage['locator']}".strip(), passage["url"]]

    # ---- 与东汉先验对照（只作核对，不参与估计） ----
    prior: dict[str, set[int]] = defaultdict(set)
    for rid, (area, role) in catalog.items():
        if records[rid]["periodId"] == PRIOR_PERIOD and rid in scopes:
            prior[area] |= scopes[rid]
    validation = []
    for area, cells in sorted(extents.items()):
        reference = prior.get(area, set())
        shared = len(cells & reference)
        union = len(cells | reference)
        validation.append({
            "area": area,
            "simulatedUnits": len(cells),
            "donghanListedUnits": len(reference),
            "shared": shared,
            "jaccard": round(shared / union, 4) if union else 0.0,
        })

    # ---- 边界与地形 ----
    boundary_edges = [(left, right) for (left, right) in flag if left < right
                      and assign.get(left) and assign.get(right) and assign[left] != assign[right]]
    all_edges = [(left, right) for (left, right) in flag if left < right]

    def shares(edges):
        if not edges:
            return {"edges": 0, "river": 0.0, "range": 0.0}
        return {"edges": len(edges),
                "river": round(sum(1 for e in edges if flag[e][0]) / len(edges), 4),
                "range": round(sum(1 for e in edges if flag[e][1]) / len(edges), 4)}

    # ---- 输出 ----
    out_areas = []
    for track in tracks["tracks"]:
        area = track["id"]
        cells = extents.get(area)
        if not cells:
            continue
        entry = display[area].get(PERIOD)
        if entry is None:
            raise ValueError(f"{area} 没有西汉的显示名裁决，见 data/area-language-names.json")
        name = entry["displayName"]
        junguo_rows = []
        for jun_name, holders in sorted(claims.items()):
            if area not in holders:
                continue
            count = sum(1 for index in cells if domain.get(index) == jun_name)
            if count:
                junguo_rows.append({"name": jun_name, "tier": holders[area], "units": count})
        junguo_rows.sort(key=lambda row: (TIER_ORDER[row["tier"]], -row["units"], row["name"]))
        hard_count = sum(1 for index in cells if index in hard_owner)
        listed = "、".join(row["name"] for row in junguo_rows)
        basis = [f"汉代郡国 {len(junguo_rows)} 个：{listed}"]
        if hard_count:
            basis.append(f"文献清单 {hard_count} 个县")
        if len(cells) - hard_count > 0:
            basis.append(f"按郡国边界与地形推算 {len(cells) - hard_count} 个县")
        kinds = Counter(reason[index] for index in cells)
        out_areas.append({
            "id": area, "name": track["name"], **entry, "color": track["color"],
            "units": len(cells), "shape": shape_index[area, PERIOD],
            "scope": f"西汉把{name}画成 {len(cells)} 个县。",
            "shortScope": f"范围 {len(cells)} 个县。",
            "basis": basis,
            "names": sorted({row["name"] for row in area_rows.get(area, [])}),
            "records": area_rows.get(area, []),
            "claimRecords": sorted(claim_records.get(area, [])),
            "hardRecords": sorted(hard_records.get(area, [])),
            "junguo": junguo_rows,
            "composition": dict(sorted(kinds.items())),
        })

    # ---- 城邑记载点落在哪个模拟地区里（只作显示，不参与估计） ----
    # 坐标取自严格模型的产物，分区取自本脚本的归属：模拟图上的记载点说明按模拟范围写。
    strict_path = DATA / "dialect-reconstruction.json"
    point_coverage: dict[str, list[str]] = {}
    if strict_path.exists():
        for point in load_json(strict_path).get("points", []):
            if point.get("period") != PERIOD:
                continue
            index = rec.unit_of_point(model, point["lat"], point["lon"])
            owner = assign.get(index) if index is not None else None
            point_coverage[point["id"]] = [owner] if owner else []

    unclaimed = sorted({name for name in domain.values() if not claims.get(name)})
    return {
        "version": 1,
        "generatedBy": "analysis/build_xihan_simulation.py",
        "simulated": True,
        "purpose": "西汉模拟建模：文献不足时，按汉代郡国、分野与地形屏障模拟出一套互不重叠的方言区",
        "note": "模拟数据：不是证据，不参与任何估计，也不改严格模型的产物。郡国层是近似数据，"
                "刺史部归属与郡治今地依通行历史地理通识写入，未逐条核对来源。",
        "inputs": ["data/xihan-junguo.json", "data/historical-tracks.json",
                   "data/historical-region-counties.json", "data/feature-evidence.json",
                   "data/county-geometry.json", "data/area-language-names.json",
                   "data/dialect-reconstruction.json（只取西汉城邑记载点的坐标，不取它的分区）",
                   "output/geoai-cache/naturalearth-china.json（地形缓存，不进仓库）"],
        "pointCoverage": point_coverage,
        "params": {"domainCapKm": DOMAIN_CAP_KM, "tierOffsetKm": TIER_OFFSET_KM, "weakCapKm": WEAK_CAP_KM,
                   "riverPenalty": RIVER_PENALTY, "rangePenalty": RANGE_PENALTY,
                   "minComponentUnits": MIN_COMPONENT_UNITS, "holeMaxUnits": HOLE_MAX_UNITS,
                   "blankProvinces": sorted(blank_provinces)},
        "tiers": TIER_NAMES,
        "period": PERIOD,
        "units": len(units),
        "areas": out_areas,
        "shapes": shapes,
        "sources": sources,
        "anchors": anchor_rows,
        "unclaimedJunguo": unclaimed,
        "skippedSeats": skipped_seats,
        "hardConflicts": hard_conflicts,
        "hardReassigned": hard_reassigned,
        "mergedHard": merged_hard,
        "filledHoles": filled_holes,
        "blankConflicts": blank_conflicts,
        "validation": validation,
        "stats": {
            "areas": len(out_areas),
            "assignedUnits": len(assign),
            "domainUnits": len(domain),
            "boardUnits": len(units),
            "hardUnits": sum(len(cells) for cells in hard.values()),
            "hardConflictUnits": len(hard_conflicts),
            "hardReassignedUnits": len(hard_reassigned),
            "mergedIslandUnits": merged_islands,
            "mergedHardUnits": len(merged_hard),
            "filledHoleUnits": len(filled_holes),
            "contestedUnits": sum(1 for value in reason.values() if value.startswith("contested")),
            "boundary": shares(boundary_edges),
            "allEdges": shares(all_edges),
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="重新生成并与已提交产物比对，不写文件")
    parser.add_argument("--audit", action="store_true", help="逐地区列出郡国、单元数与依据")
    args = parser.parse_args()
    payload = build()
    content = json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("模拟数据需要重建，执行 python analysis/build_xihan_simulation.py")
        print("data/xihan-simulation.json 与模拟结果一致")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    stats = payload["stats"]
    print(f"{stats['areas']} 个地区，{stats['assignedUnits']} 个县有归属"
          f"（郡国域 {stats['domainUnits']} / 底板 {stats['boardUnits']}），"
          f"硬清单 {stats['hardUnits']} 个县（其中 {stats['hardReassignedUnits']} 个与几何切分不符），"
          f"争议裁决 {stats['contestedUnits']} 个县，并入孤岛 {stats['mergedIslandUnits']} 个县"
          f"（其中硬清单 {stats['mergedHardUnits']} 个），填补空白小洞 {stats['filledHoleUnits']} 个县")
    print(f"边界边 {stats['boundary']['edges']} 条：跨河 {stats['boundary']['river']:.1%}，"
          f"穿山 {stats['boundary']['range']:.1%}；全部邻接边跨河 {stats['allEdges']['river']:.1%}，"
          f"穿山 {stats['allEdges']['range']:.1%}")
    if args.audit:
        for area in payload["areas"]:
            print(f"\n{area['displayName']}（{area['name']}） {area['units']} 县 "
                  f"组成 {area['composition']}")
            for row in area["junguo"]:
                print(f"    {TIER_NAMES[row['tier']]} {row['name']} {row['units']}")
            print(f"    记载 {'、'.join(area['names'])}")
        if payload["unclaimedJunguo"]:
            print("\n没有记载认领的郡国：" + "、".join(payload["unclaimedJunguo"]))
        if payload["skippedSeats"]:
            print("郡治落不到底板：" + "、".join(f"{row['name']}（{row['seat']}）" for row in payload["skippedSeats"]))
        if payload["params"]["blankProvinces"]:
            print("整省留白：" + "、".join(payload["params"]["blankProvinces"]))
        if payload["hardConflicts"]:
            print(f"\n两条硬清单撞到同一个县 {len(payload['hardConflicts'])} 个：")
            for row in payload["hardConflicts"]:
                print(f"    {row['unit']} {'、'.join(row['areas'])} → {row['chosen']}")
        if payload["hardReassigned"]:
            print(f"\n硬清单与几何切分不符 {len(payload['hardReassigned'])} 个县（郡国标签已改记）：")
            counter = Counter((row["area"], row["tessellated"], row["jun"]) for row in payload["hardReassigned"])
            for (area, tessellated, jun), count in sorted(counter.items()):
                print(f"    {area} {tessellated} → {jun}  {count}")
        if payload["mergedHard"]:
            print(f"\n并入相邻地区的硬清单县 {len(payload['mergedHard'])} 个：")
            for row in payload["mergedHard"]:
                print(f"    {row['unit']} {row['from']} → {row['to']}")
        if payload["filledHoles"]:
            print(f"\n填补空白小洞 {len(payload['filledHoles'])} 个县：")
            for row in payload["filledHoles"]:
                print(f"    {row['unit']} → {row['to']}")
        print("\n与东汉清单对照（只作核对）：")
        for row in payload["validation"]:
            print(f"    {row['area']:10s} 模拟 {row['simulatedUnits']:4d} / 东汉清单 {row['donghanListedUnits']:4d} "
                  f"共有 {row['shared']:4d} Jaccard {row['jaccard']:.3f}")


if __name__ == "__main__":
    main()
