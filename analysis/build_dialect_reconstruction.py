"""跨朝代统一的时空重建：把「记载差异」和「语言变化」分开。

全期共用同一套县级单元。每个「地区 × 单元」是一条 11 期的隐马尔可夫链，状态是
「本期该单元是否在记载覆盖的范围内」。缺载期的似然比是 1：某期记载得窄，只说明
这位作者写得窄，不说明范围缩小。11 期一次性联合估计，不逐期递推。

只读证据表、地区编目、释地单元清单与县级几何。不读旧图多边形，不读现代方言归属。
本文件只回答「历代记载覆盖的地区」；语言有没有变由 build_dialect_evolution.py 负责。

两条硬规则：
1. 只在有证据的时期之间推测。某单元最早和最晚的证据之外一律留白，单侧材料不外推。
2. 泛称不定义范围，政区代理只作弱证据。城邑记载点不归入地区，只作核对。

显示名（语言名）按年代取自 data/area-language-names.json，只作显示，不进任何估计；
名字是否逐字取自该地区某条记录的 dialectName，由 analysis/check_area_language_names.py 单独核对。
"""
from __future__ import annotations

import argparse
import itertools
import json
import math
import zlib
from collections import Counter, defaultdict
from pathlib import Path

import shapely
import period_mobility as mobility
import period_routes as routes
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union

import build_historical_region_shapes as geo
from build_historical_continuity import load_js, load_json

DATA = Path(__file__).resolve().parents[1] / "data"
TARGET = DATA / "dialect-reconstruction.json"
NAMES = DATA / "area-language-names.json"

# 材料类型：语言性材料可以支持范围，政区代理只说明记载覆盖，泛称不定义范围。
LANGUAGE_ROLES = {"area", "local", "people", "reading"}
PROXY_ROLES = {"context"}
BROAD_ROLES = {"broad"}
ROLE_NAMES = {
    "area": "当地说法", "local": "当地用词", "people": "当地人说法",
    "reading": "字书注音", "broad": "泛称", "context": "历史地名",
}
# 可核实的语言特征：这三类才算「有语言内容」。评音、行政背景不算。
LANGUAGE_TYPES = {"词汇", "语音对应", "语法"}
EXCLUDED_REGISTERS = {"评音", "行政背景"}

# 似然比事先固定，不为了出图调整。状态 1 是「本期记载指向该单元」。
LIKELIHOOD = {
    "documented": 8.0,  # 语言性材料覆盖该单元，且证据表里有可核实的语言特征
    "statement": 4.0,   # 语言性材料覆盖该单元，证据表里还没有语言特征
    "proxy": 1.4,       # 只有政区代理或历史地名覆盖该单元
    "elsewhere": 1.0,   # 本期只有别的地区的语言性材料覆盖该单元：主题之间允许重叠，不作反证
    "broad": 1.0,       # 本期只有泛称覆盖该单元：泛称不定义范围
    "none": 1.0,        # 本期没有记载覆盖该单元：缺载不提供证据
}
CLASS_NAMES = {
    "documented": "有语言内容的记载",
    "statement": "语言性记载，特征待补",
    "proxy": "只有政区代理",
    "elsewhere": "本期只见于别的地区",
    "broad": "只有泛称",
    "none": "本期没有记载",
}
TAU_YEARS = 600.0        # 时间先验：相邻两期默认延续，有证据才改
POSTERIOR_MIN = 0.6      # 画进范围的最低后验
MIN_COMPONENT_UNITS = 3  # 少于它的连通块若本期没有语言性记载就不画
SNAP_KM = 25.0           # 城邑点落在所有单元之外时，吸附到最近单元的距离上限
ADJACENCY_KM = 0.35      # 单元之间有几十米细缝，邻接判定放宽到这个距离
DISPLAY_NAMES = {"元": "元代", "明": "明代", "清": "清代"}


def period_gaps(periods: list[dict]) -> list[float]:
    """相邻两期的实际年距，按各期时间区间中点之差。"""
    mids = [(p["yearStart"] + p["yearEnd"]) / 2 for p in periods]
    return [abs(mids[i + 1] - mids[i]) for i in range(len(periods) - 1)]


def change_rate(gap: float, tau: float = TAU_YEARS) -> float:
    """两期之间状态翻转的先验概率。间隔越长越容易变，但不超过 0.5。"""
    return 0.5 * (1.0 - math.exp(-gap / tau))


def forward_backward(evidence: list[str], gaps: list[float], tau: float = TAU_YEARS) -> list[float]:
    """一条 11 期链的后验。evidence 是每期的证据类别，gaps 是相邻两期的年距。"""
    n = len(evidence)
    emit = [(1.0, LIKELIHOOD[kind]) for kind in evidence]
    trans = []
    for gap in gaps:
        c = change_rate(gap, tau)
        trans.append(((1.0 - c, c), (c, 1.0 - c)))

    alpha = [[0.0, 0.0] for _ in range(n)]
    alpha[0][0] = 0.5 * emit[0][0]
    alpha[0][1] = 0.5 * emit[0][1]
    scale = alpha[0][0] + alpha[0][1]
    alpha[0] = [v / scale for v in alpha[0]]
    for t in range(1, n):
        for state in (0, 1):
            alpha[t][state] = emit[t][state] * sum(
                alpha[t - 1][prev] * trans[t - 1][prev][state] for prev in (0, 1))
        total = alpha[t][0] + alpha[t][1]
        alpha[t] = [v / total for v in alpha[t]] if total else [0.5, 0.5]

    beta = [[1.0, 1.0] for _ in range(n)]
    for t in range(n - 2, -1, -1):
        for state in (0, 1):
            beta[t][state] = sum(
                trans[t][state][nxt] * emit[t + 1][nxt] * beta[t + 1][nxt] for nxt in (0, 1))
        total = beta[t][0] + beta[t][1]
        if total:
            beta[t] = [v / total for v in beta[t]]

    out = []
    for t in range(n):
        joint = [alpha[t][0] * beta[t][0], alpha[t][1] * beta[t][1]]
        total = joint[0] + joint[1]
        out.append(round(joint[1] / total, 4) if total else 0.0)
    return out


def unit_of_point(model, lat: float, lon: float) -> int | None:
    """城邑点落在哪个单元里。落在所有单元之外时吸附到最近的单元，超出上限则不落点。"""
    point = geo.project(shapely.Point(lon, lat), model.proj)
    hits = model.tree.query(point, predicate="covered_by")
    if len(hits):
        return int(hits[0])
    near = model.tree.query_nearest(point, max_distance=SNAP_KM)
    if len(near):
        return int(near[0])
    return None


def build_adjacency(model) -> dict[int, set[int]]:
    geoms = [unit.geom_km for unit in model.units]
    pairs = model.tree.query(geoms, predicate="dwithin", distance=ADJACENCY_KM)
    adjacency: dict[int, set[int]] = {unit.index: set() for unit in model.units}
    for left, right in zip(pairs[0], pairs[1]):
        left, right = int(left), int(right)
        if left != right:
            adjacency[left].add(right)
            adjacency[right].add(left)
    return adjacency


def components(units: set[int], adjacency: dict[int, set[int]]) -> list[set[int]]:
    seen: set[int] = set()
    out: list[set[int]] = []
    for start in sorted(units):
        if start in seen:
            continue
        block = {start}
        stack = [start]
        seen.add(start)
        while stack:
            current = stack.pop()
            for neighbour in adjacency.get(current, ()):
                if neighbour in units and neighbour not in seen:
                    seen.add(neighbour)
                    block.add(neighbour)
                    stack.append(neighbour)
        out.append(block)
    return sorted(out, key=lambda block: (-len(block), min(block)))


def pack_shapes(model, extents: dict[tuple[str, str], set[int]]) -> tuple[list[dict], dict[tuple[str, str], int]]:
    """相同单元集合只存一份几何。简化和取整只作用于显示结果。"""
    shapes: list[dict] = []
    cache: dict[tuple[int, ...], int] = {}

    def encode(cells: set[int]) -> int:
        key = tuple(sorted(cells))
        if key not in cache:
            merged = unary_union([model.units[i].geom_km for i in key])
            # 全国尺度避免把底板接缝误画为小岛或孔洞，保留真正分离的地区。
            closed = merged.buffer(0.45, quad_segs=2).buffer(-0.45, quad_segs=2)
            parts = [Polygon(p.exterior, [h for h in p.interiors if Polygon(h).area >= 4])
                     for p in geo.polygons_of(closed) if p.area >= 4]
            union = shapely.set_precision(MultiPolygon(parts).buffer(0) if parts else merged, 0.1)
            outline = geo.unproject(union.simplify(2.0, preserve_topology=True), model.proj)
            outline = shapely.set_precision(outline, 0.0001)
            if outline.is_empty or not outline.is_valid:
                raise ValueError("无法生成有效的重建范围")
            cache[key] = len(shapes)
            shapes.append({"units": len(key), "point": geo.label_point(outline, True),
                           "coordinates": geo.to_leaflet(outline)})
        return cache[key]

    index = {}
    for key, cells in extents.items():
        if cells:
            index[key] = encode(cells)
    return shapes, index


def has_language_evidence(record: dict, observations: dict[str, dict]) -> bool:
    """这条记录在证据表里有没有可核实的语言特征。"""
    for oid in record.get("observationIds") or []:
        obs = observations.get(oid)
        if not obs or obs.get("evidenceRole") != "证据":
            continue
        if obs.get("featureType") in LANGUAGE_TYPES and obs.get("register") not in EXCLUDED_REGISTERS:
            return True
    return False


def period_names(tracks: list[dict], catalog: dict[str, tuple[str, str]]) -> dict[str, dict[str, dict]]:
    """每个地区每个年代的显示名：有可核语言名就用语言名，否则保留地域名。

    只作显示，不参与任何估计。取名记录必须在这个地区的编目里；同一年代跨地区不得重名。
    名字与记录 dialectName 是否逐字一致，由 check_area_language_names.py 核对。
    """
    rows = load_json(NAMES)["areas"]
    out: dict[str, dict[str, dict]] = {}
    used: dict[tuple[str, str], str] = {}
    for track in tracks:
        area = track["id"]
        row = rows.get(area)
        if row is None:
            raise ValueError(f"{area} 没有显示名裁决，见 data/area-language-names.json")
        out[area] = {}
        for period, entry in sorted((row.get("periods") or {}).items()):
            lang_name = entry.get("name")
            if lang_name:
                rid = entry.get("sourceRecordId")
                if rid is not None:
                    if catalog.get(rid, (None,))[0] != area:
                        raise ValueError(f"{area}/{period} 的取名记录 {rid} 不在这个地区的编目里")
                    if lang_name != entry.get("sourceDialectName") and entry.get("derivation") != "去括注":
                        raise ValueError(f"{area}/{period} 的显示名与记录名不同，只能是去括注")
                if (period, lang_name) in used:
                    raise ValueError(f"显示名「{lang_name}」在 {used[(period, lang_name)]} 与 {area} 的 {period} 重复")
                used[(period, lang_name)] = area
            out[area][period] = {
                "displayName": lang_name or track["name"],
                "langName": lang_name,
                "langNameSource": entry.get("sourceRecordId") if lang_name else None,
                "langNameFrom": entry.get("sourceDialectName") if lang_name else None,
                "langNameDerivation": entry.get("derivation") if lang_name else None,
                "langNameBasis": entry.get("basis") if lang_name else None,
                "otherNames": list(entry.get("alternates") or []),
                "nameNote": entry.get("reason"),
            }
    return out


def build(tau: float = TAU_YEARS, posterior_min: float = POSTERIOR_MIN,
          drop_records: tuple[str, ...] = (), drop_sources: tuple[str, ...] = (),
          thin: int | None = None) -> dict:
    evidence = load_json(DATA / "feature-evidence.json")
    tracks = load_json(DATA / "historical-tracks.json")
    county_lists = load_json(DATA / "historical-region-counties.json")
    periods_js = load_js(DATA / "historical-periods.js", "window.ATLAS_PERIODS = ")
    model = geo.load_board()
    adjacency = build_adjacency(model)

    periods = [{"id": p["id"], "name": p["name"], "display": DISPLAY_NAMES.get(p["name"], p["name"]),
                "years": p["years"], "yearStart": p["yearStart"], "yearEnd": p["yearEnd"]}
               for p in periods_js["periods"]]
    period_ids = [p["id"] for p in periods]
    period_name = {p["id"]: p["display"] for p in periods}
    gaps = period_gaps(periods)

    records = {r["id"]: r for r in evidence["records"]}
    observations = {o["id"]: o for o in evidence["observations"]}
    passages = {p["id"]: p for p in evidence["passages"]}
    units = {u["id"]: u for u in evidence["units"]}
    scopes = geo.resolve_county_list(county_lists, model)

    # 地区编目：记录 -> (地区, 材料类型)。编目给出地域名和颜色；显示名另见显示名裁决。
    catalog: dict[str, tuple[str, str]] = {}
    for track in tracks["tracks"]:
        for role, ids in track["roles"].items():
            for rid in ids:
                if rid in catalog:
                    raise ValueError(f"重复编目 {rid}")
                catalog[rid] = (track["id"], role)
    for rid, (area, role) in catalog.items():
        record = records.get(rid)
        if record is None:
            raise ValueError(f"编目里的 {rid} 不在证据表里")
        if record.get("track") != area or record.get("role") != role:
            raise ValueError(f"{rid} 的地区或材料类型与编目不一致")
    display = period_names(tracks["tracks"], catalog)

    def entry_of(area: str, period: str) -> dict:
        """这个地区这个年代的显示名裁决；缺裁决就报错，不悄悄退回地域名。"""
        entry = display[area].get(period)
        if entry is None:
            raise ValueError(f"{area}/{period} 有记载或范围，却没有显示名裁决，"
                             f"见 data/area-language-names.json")
        return entry

    def shown(area: str, period: str) -> str:
        """这个地区这个年代界面上显示的名字。"""
        return entry_of(area, period)["displayName"]

    # 遮书与抽稀只用于检验：被遮去的记录不进任何范围，也不进「范围待考」。
    def kept(record: dict) -> bool:
        if record["id"] in drop_records:
            return False
        if drop_sources and set(record.get("sourceKeys") or []) & set(drop_sources):
            return False
        if thin and thin > 1 and zlib.crc32(record["id"].encode("utf-8")) % thin:
            return False
        return True

    # 每条记载的出处：记录 → 观察 → 段落。界面上「查看出处」只读这一份，不另找来源。
    record_passages: dict[str, list[str]] = {}
    for rid, record in records.items():
        ids = []
        for oid in record.get("observationIds") or []:
            obs = observations.get(oid)
            pid = obs.get("passageId") if obs else None
            if pid and pid in passages and pid not in ids:
                ids.append(pid)
        record_passages[rid] = ids

    # 记载范围：只取有释地清单的记录。旧图多边形不读。
    documented: dict[tuple[str, str], set[int]] = defaultdict(set)
    statement: dict[tuple[str, str], set[int]] = defaultdict(set)
    proxy: dict[tuple[str, str], set[int]] = defaultdict(set)
    broad: dict[tuple[str, str], set[int]] = defaultdict(set)
    record_rows: dict[tuple[str, str], list[dict]] = defaultdict(list)
    unplaced: list[dict] = []
    for rid, (area, role) in sorted(catalog.items()):
        record = records[rid]
        if not kept(record):
            continue
        period = record["periodId"]
        language = has_language_evidence(record, observations)
        row = {"id": rid, "name": record.get("original") or record["name"], "role": role,
               "language": language, "sources": record_passages.get(rid, [])}
        cells = scopes.get(rid)
        if not cells:
            unplaced.append({**row, "area": area, "period": period, "reason": "范围待考"})
            continue
        record_rows[area, period].append(row)
        if role in LANGUAGE_ROLES:
            (documented if language else statement)[area, period] |= cells
        elif role in PROXY_ROLES:
            proxy[area, period] |= cells
        elif role in BROAD_ROLES:
            broad[area, period] |= cells

    language_cover: dict[str, set[int]] = defaultdict(set)
    for (_, period), cells in documented.items():
        language_cover[period] |= cells
    for (_, period), cells in statement.items():
        language_cover[period] |= cells

    def classify(area: str, index: int, period: str) -> str:
        if index in documented.get((area, period), ()):
            return "documented"
        if index in statement.get((area, period), ()):
            return "statement"
        if index in proxy.get((area, period), ()):
            return "proxy"
        if index in language_cover.get(period, ()):
            return "elsewhere"
        if index in broad.get((area, period), ()):
            return "broad"
        return "none"

    kernels = routes.kernels(model, adjacency)
    local = mobility.exposures(model, periods, records, observations)
    # 每个地区只对「全期有过正面证据」的单元建链，其余留白。
    extents: dict[tuple[str, str], set[int]] = {}
    area_stats: dict[str, dict[str, dict]] = defaultdict(dict)
    dropped_units = 0
    for track in tracks["tracks"]:
        area = track["id"]
        candidates: set[int] = set()
        for period in period_ids:
            for bucket in (documented, statement, proxy):
                candidates |= bucket.get((area, period), set())
        # 只在有记载的年代之间推测：最早和最晚的记载之外一律留白，单侧材料不外推。
        ranged = [position for position, period in enumerate(period_ids)
                  if any(row["role"] in LANGUAGE_ROLES | PROXY_ROLES
                         for row in record_rows.get((area, period), []))]
        span = (min(ranged), max(ranged)) if ranged else None
        posteriors: dict[int, list[float]] = {}
        for index in sorted(candidates):
            kinds = [classify(area, index, period) for period in period_ids]
            posteriors[index] = mobility.adjust(kinds, gaps, tau, forward_backward, local, index,
                                               forward_backward(kinds, gaps, tau))
        for position, period in enumerate(period_ids):
            cells = set()
            if span and span[0] <= position <= span[1]:
                scores = {i: values[position] for i, values in posteriors.items()}
                if period in kernels:
                    fixed = documented.get((area, period), set()) | statement.get((area, period), set())
                    scores = routes.smooth(scores, fixed, kernels[period], routes.BLEND[period])
                cells = {index for index, score in scores.items() if score >= posterior_min}
            kept: set[int] = set()
            dropped = 0
            for block in components(cells, adjacency):
                backed = any(classify(area, index, period) in {"documented", "statement"} for index in block)
                if backed or len(block) >= MIN_COMPONENT_UNITS:
                    kept |= block
                else:
                    dropped += len(block)
            dropped_units += dropped
            extents[area, period] = kept
            kinds = Counter(classify(area, index, period) for index in kept)
            area_stats[area][period] = {
                "units": len(kept),
                "migration": mobility.describe(local, position, kept, records,
                                               lambda i: classify(area, i, period)),
                "documented": kinds.get("documented", 0),
                "statement": kinds.get("statement", 0),
                "proxy": kinds.get("proxy", 0),
                "inferred": sum(kinds.get(kind, 0) for kind in ("none", "broad", "elsewhere")),
                "dropped": dropped,
                "records": record_rows.get((area, period), []),
                "names": sorted({row["name"] for row in record_rows.get((area, period), [])}),
            }

    # 任意两期的记载差异（按年代先后）：缺载、记载范围不同、记载范围基本一致，三类分开。
    # 界面上「比较年代」可以任选，两期都写全，文案仍由本脚本给出，界面不另造说法。
    def ranged_rows(area: str, period: str) -> list[dict]:
        return [row for row in record_rows.get((area, period), [])
                if row["role"] in LANGUAGE_ROLES | PROXY_ROLES]

    def broad_names(area: str, period: str) -> str:
        return "、".join(sorted({row["name"] for row in record_rows.get((area, period), [])
                                 if row["role"] in BROAD_ROLES}))

    changes = []
    for track in tracks["tracks"]:
        area = track["id"]
        for left, right in itertools.combinations(period_ids, 2):
            left_rows, right_rows = ranged_rows(area, left), ranged_rows(area, right)
            left_units, right_units = extents[area, left], extents[area, right]
            if not left_rows and not right_rows:
                continue
            if not left_rows or not right_rows:
                missing = left if not left_rows else right
                present = right if not left_rows else left
                kind = "gap"
                broad = broad_names(area, missing)
                if broad:
                    head = (f"{period_name[left]}与{period_name[right]}相比，{period_name[missing]}的记载里"
                            f"只有「{broad}」这样的泛称，没有可定位的范围。")
                else:
                    head = (f"{period_name[left]}与{period_name[right]}相比，{period_name[missing]}的记载里"
                            f"没有{shown(area, present)}。")
                tail = ("图中范围按前后证据推测。" if extents[area, missing]
                        else "前后也没有可据以推测的材料，图中留白。")
                text = head + tail
            else:
                left_scope = set().union(*[scopes[row["id"]] for row in left_rows])
                right_scope = set().union(*[scopes[row["id"]] for row in right_rows])
                shared = len(left_scope & right_scope)
                union = len(left_scope | right_scope)
                if union and shared / union >= 0.8:
                    kind = "same"
                    text = f"{period_name[left]}与{period_name[right]}的记载范围基本一致。"
                else:
                    kind = "scope"
                    left_name, right_name = shown(area, left), shown(area, right)
                    left_names = "、".join(sorted({row["name"] for row in left_rows})[:2]) or left_name
                    right_names = "、".join(sorted({row["name"] for row in right_rows})[:2]) or right_name
                    text = (f"{period_name[left]}记的是{left_names}，{period_name[right]}记的是{right_names}。"
                            f"记载的范围不同，现有材料看不出{left_name}本身是否变化。" if left_name == right_name
                            else f"{period_name[left]}记的是{left_names}，{period_name[right]}记的是{right_names}。"
                                 f"记载的范围不同，两期所记的名称不同，现有材料看不出语言本身是否变化。")
            changes.append({"area": area, "from": left, "to": right, "kind": kind, "text": text,
                            "fromUnits": len(left_units), "toUnits": len(right_units)})

    # 城邑记载点：只说明「本期这里有可核实的语言记载」，不归入任何地区。
    unit_index: dict[str, int] = {}
    for uid, unit in units.items():
        if unit["level"] != "城邑":
            continue
        positions = unit.get("positions") or []
        certain = [p for p in positions if not p.get("uncertain")] or positions
        if not certain:
            continue
        index = unit_of_point(model, certain[0]["lat"], certain[0]["lon"])
        if index is not None:
            unit_index[uid] = index

    points: list[dict] = []
    sources: dict[str, list[str]] = {}
    skipped_points = 0
    for obs in evidence["observations"]:
        if obs.get("evidenceRole") != "证据":
            continue
        if obs.get("featureType") not in LANGUAGE_TYPES or obs.get("register") in EXCLUDED_REGISTERS:
            continue
        placed = [(uid, unit_index[uid]) for uid in obs.get("unitIds") or [] if uid in unit_index]
        if not placed:
            skipped_points += 1
            continue
        passage = passages.get(obs.get("passageId"))
        if passage:
            sources[passage["id"]] = [f"{passage['sourceName']} {passage['locator']}".strip(), passage["url"]]
        for uid, index in placed:
            unit = units[uid]
            position = (unit.get("positions") or [None])[0]
            points.append({
                "id": f"{obs['id']}|{uid}", "observation": obs["id"], "period": obs["periodId"],
                "place": unit["designation"], "lat": position["lat"], "lon": position["lon"],
                "unit": index, "featureType": obs["featureType"], "register": obs.get("register"),
                "sense": obs.get("sense"), "value": obs.get("value"), "ipa": obs.get("ipa"),
                "record": obs.get("recordId"), "passage": obs.get("passageId"),
            })
    # 记载清单里的出处与城邑记载点共用同一张出处表。
    for row in itertools.chain(*record_rows.values(), unplaced):
        for pid in row.get("sources") or []:
            passage = passages[pid]
            if passage.get("url"):
                sources[pid] = [f"{passage['sourceName']} {passage['locator']}".strip(), passage["url"]]
    # 范围内是否覆盖该点：由结果反查，只作核对，不参与估计。
    for point in points:
        point["coveredBy"] = sorted(track["id"] for track in tracks["tracks"]
                                    if point["unit"] in extents[track["id"], point["period"]])

    shapes, shape_index = pack_shapes(model, extents)
    out_areas = []
    for track in tracks["tracks"]:
        area = track["id"]
        rows = {}
        for period in period_ids:
            stats = area_stats[area][period]
            # 有记载但画不出范围的时期也保留：记载本身要能查到。
            if not stats["units"] and not stats["records"]:
                continue
            rows[period] = {"shape": shape_index.get((area, period)),
                            "recorded": bool(ranged_rows(area, period)),
                            **entry_of(area, period), **stats}
        out_areas.append({"id": area, "name": track["name"],
                          "color": track["color"], "periods": rows})

    return {
        "version": 2,
        "generatedBy": "analysis/build_dialect_reconstruction.py",
        "purpose": "跨朝代统一的时空重建：历代记载覆盖的地区",
        "inputs": ["data/feature-evidence.json", "data/historical-tracks.json",
                   "data/historical-region-counties.json", "data/historical-periods.js",
                   "data/county-geometry.json", "data/area-language-names.json", "data/period-edges.json"],
        "params": {"neighbourhood": {"blend": routes.BLEND, "steps": routes.STEPS,
                                    "scaleKm": routes.SCALE_KM, "routes": routes.BY_PERIOD},
                   "migration": {"decayKm": mobility.DECAY_KM, "maxKm": mobility.MAX_KM,
                                 "shockYears": mobility.SHOCK_YEARS},
                   "likelihood": LIKELIHOOD, "tauYears": tau, "posteriorMin": posterior_min,
                   "minComponentUnits": MIN_COMPONENT_UNITS, "snapKm": SNAP_KM},
        "roles": ROLE_NAMES,
        "classes": CLASS_NAMES,
        "units": len(model.units),
        "periods": periods,
        "areas": out_areas,
        "shapes": shapes,
        "points": sorted(points, key=lambda row: (row["period"], row["place"], row["id"])),
        "sources": sources,
        "changes": changes,
        "unplaced": sorted(unplaced, key=lambda row: (not row["language"], row["area"], row["period"], row["name"])),
        "stats": {
            "areasWithExtent": sum(1 for area in out_areas if area["periods"]),
            "extents": sum(len(area["periods"]) for area in out_areas),
            "points": len(points),
            "pointsCovered": sum(1 for row in points if row["coveredBy"]),
            "pointsSkipped": skipped_points,
            "unplaced": len(unplaced),
            "unplacedWithLanguage": sum(1 for row in unplaced if row["language"]),
            "droppedUnits": dropped_units,
        },
    }


def compare(full: dict, modified: dict) -> dict:
    """遮书或抽稀之后，每个地区-年代的单元数怎么变。"""
    def rows(model: dict) -> dict[tuple[str, str], int]:
        return {(area["id"], period): row["units"] for area in model["areas"]
                for period, row in area["periods"].items()}

    before, after = rows(full), rows(modified)
    return {
        "unitsBefore": sum(before.values()),
        "unitsAfter": sum(after.values()),
        "grown": {key: (before.get(key, 0), value) for key, value in after.items()
                  if value > before.get(key, 0)},
        "shrunk": {key: (before.get(key, 0), value) for key, value in after.items()
                   if value < before.get(key, 0)},
        "vanished": [key for key, value in before.items() if value and not after.get(key)],
        "appeared": [key for key, value in after.items() if value and not before.get(key)],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--tau", type=float, default=TAU_YEARS)
    parser.add_argument("--posterior", type=float, default=POSTERIOR_MIN)
    parser.add_argument("--audit", action="store_true", help="逐地区列出各期的单元数与依据")
    parser.add_argument("--drop-record", action="append", default=[], help="遮去一条记录，可重复")
    parser.add_argument("--drop-source", action="append", default=[], help="遮去一部书，可重复")
    parser.add_argument("--thin", type=int, default=None, help="只保留约 1/N 的记录，模拟资料变少")
    parser.add_argument("--compare", action="store_true", help="与完整重建对比，不写产物")
    args = parser.parse_args()
    if args.compare:
        full = build(args.tau, args.posterior)
        modified = build(args.tau, args.posterior, tuple(args.drop_record),
                         tuple(args.drop_source), args.thin)
        result = compare(full, modified)
        print(f"单元总数 {result['unitsBefore']} → {result['unitsAfter']}")
        print(f"范围缩小 {len(result['shrunk'])} 处，范围消失 {len(result['vanished'])} 处，"
              f"范围变大 {len(result['grown'])} 处，新出现 {len(result['appeared'])} 处")
        names = {area["id"]: area["name"] for area in full["areas"]}
        for key, (old, new) in sorted(result["grown"].items()):
            print(f"  变大 {names[key[0]]} {key[1]}: {old} → {new}")
        for key in sorted(result["appeared"]):
            print(f"  新出现 {names[key[0]]} {key[1]}")
        return
    model = build(args.tau, args.posterior, tuple(args.drop_record), tuple(args.drop_source), args.thin)
    content = json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("重建数据需要重建，执行 python analysis/build_dialect_reconstruction.py")
        print("data/dialect-reconstruction.json 与重建结果一致")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    stats = model["stats"]
    print(f"{stats['areasWithExtent']} 个地区有范围，{stats['extents']} 个地区-年代范围，"
          f"{stats['points']} 个城邑记载点（{stats['pointsCovered']} 个落在范围内），"
          f"{stats['unplaced']} 条范围待考（{stats['unplacedWithLanguage']} 条有语言内容）")
    if args.audit:
        header = "\t".join(period["display"] for period in model["periods"])
        print("地区\t" + header)
        for area in model["areas"]:
            cells = []
            for period in model["periods"]:
                row = area["periods"].get(period["id"])
                cells.append("-" if not row else f"{row['units']}({row['documented']}/{row['statement']}/{row['proxy']}/{row['inferred']})")
            print(area["name"] + "\t" + "\t".join(cells))


if __name__ == "__main__":
    main()
