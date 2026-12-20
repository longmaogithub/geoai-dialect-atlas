"""Reproducible, undirected costs on the county graph. Source notes in ADR 0015."""
import json
import hashlib
from pathlib import Path

from shapely import STRtree
from shapely.geometry import LineString, Point, shape, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parents[1]
FILE = ROOT / "data" / "period-edges.json"
# Town-scale guides (longitude, latitude), not survey-grade river centre lines.
START = [(113.65,34.92),(114.04,35.08),(114.55,35.62),(114.97,35.63)]
WEST = START + [(115.30,36.0),(115.40,36.56),(115.78,36.78),(116.25,37.39),
                (116.6,37.9),(117.1,38.15),(117.55,38.35)]
EAST = START + [(115.48,35.82),(115.81,36.1),(116.32,36.85),(117.3,37.25),(118.52,37.43)]
FORDS = [(110.31,34.83),(110.3,34.63),(112.47,34.88),(113.31,34.93),(114.55,35.56)]
BAOXIE = [(106.97,33.2),(106.95,33.62),(107.3,34.05),(107.72,34.15)]
# Route affinity applies near the corridor and parallel to its alignment.
BIAN = [(112.45,34.66),(113.66,34.79),(114.35,34.8),(115.65,34.42),
        (116.62,33.62),(117.88,33.48),(118.49,33.14),(119.04,33.55)]
SOUTH = [(119.04,33.55),(119.44,32.4),(119.45,32.2),(119.97,31.79),
         (120.3,31.57),(120.62,31.3),(120.75,30.77),(120.16,30.27)]
NORTH = [(116.43,39.91),(116.66,39.9),(117.18,39.14),(116.83,38.3),
         (116.3,37.45),(115.71,36.83),(115.99,36.45),(116.59,35.41),
         (117.18,34.28),(118.28,33.96),SOUTH[0]]
FUJIAN = [(120.16,30.27),(119.65,29.08),(118.87,28.97),(118.63,28.74),
          (118.48,28.33),(118.14,27.33),(118.18,26.64),(119.3,26.08)]
ROUTES = {"bao": BAOXIE, "bian": BIAN, "south": SOUTH, "north": NORTH, "fu": FUJIAN}
BY_PERIOD = {
    "xihan": ("bao",), "donghan": ("bao",), "weijin": ("bao",), "nanbeichao": ("bao",),
    "suitang": ("bao","bian","south"), "beisong": ("bian","south"), "nansong": ("south",),
    "yuan": ("north","south"), "ming": ("north","south","fu"), "qing": ("north","south","fu")
}
EARLY = ("donghan","weijin","nanbeichao","suitang")
FERRY_FACTOR = .35
WATERWAY = .84
ROUTE = .72


def board_id(model):
    keys = [(u.unit_id, round(u.geom_km.centroid.x, 3), round(u.geom_km.centroid.y, 3))
            for u in model.units]
    return hashlib.sha256(json.dumps(keys).encode()).hexdigest()


def compile_edges(model, adjacency, land):
    import build_historical_region_shapes as geo
    shore = []
    for item in land['rivers']:
        line = shape(item['geometry'])
        if item['name'] == 'Huang':
            # Suppress the present lower course. Other streams stay in the network.
            line = line.difference(box(113.65, 30, 124, 42))
        if not line.is_empty:
            shore.append(line)
    rivers = STRtree(shore)
    mountains = unary_union([shape(r['geometry']) for r in land['ranges']])
    west, east = LineString(WEST), LineString(EAST)
    roads = {k:LineString(v) for k,v in ROUTES.items()}
    ferries = unary_union([Point(p) for p in FORDS])
    pts = [geo.unproject(u.geom_km.centroid, model.proj) for u in model.units]
    near = [set(rivers.query(p, predicate='dwithin',distance=.15)) for p in pts]
    rows = []
    for i in sorted(adjacency):
        for j in sorted(adjacency[i]):
            if j <= i:
                continue
            segment = LineString([pts[i],pts[j]])
            crossing = len(rivers.query(segment, predicate='intersects')) > 0
            # Share of the connection inside mountain belts, rather than an all-or-nothing penalty.
            relief = round(100 * segment.intersection(mountains).length / max(segment.length, 1e-9))
            flags = int(crossing) + 2*int(west.intersects(segment)) + 4*int(east.intersects(segment))
            if near[i] & near[j]:
                flags |= 8
            if segment.distance(ferries) < .17:
                flags |= 16
            for k,line in enumerate(roads.values()):
                if max(pts[i].distance(line),pts[j].distance(line)) <= .28 and abs(
                        line.project(pts[i])-line.project(pts[j])) >= .6*segment.length:
                    flags |= 32 << k
            if relief or flags:
                rows.append([i,j,flags,relief])
    return dict(board=board_id(model), routes=list(ROUTES), edges=rows)


def load(model):
    data = json.loads(FILE.read_text(encoding='utf8'))
    if data['board'] != board_id(model) or data['routes'] != list(ROUTES):
        raise ValueError('县域或通道已变更，请重新执行 python analysis/period_routes.py')
    return {(i,j):(flags,m/100) for i,j,flags,m in data['edges']}


def edge(f, relief, period, river=1.5, mountain=.85):
    crossing = bool(f & 1 or (period == "xihan" and f & 2) or (period in EARLY and f & 4))
    ford = period in ("xihan","donghan") and bool(f & 16)
    r = river * (FERRY_FACTOR if ford else 1.) if crossing else 0.
    m = mountain * relief
    routes = [name for k,name in enumerate(ROUTES) if f & (32 << k) and name in BY_PERIOD[period]]
    if "bao" in routes:
        m *= .4
    scale = ROUTE if routes else WATERWAY if f & 8 and not crossing else 1.
    return (1+r+m)*scale, crossing, routes


# Degree-normalised, positive graph filter. Time remains the primary input.
# Region coverage in the later gazetteers makes broad spatial borrowing less useful.
BLEND = {"donghan": .22, "weijin": .25, "nanbeichao": .24, "suitang": .26,
         "beisong": .22, "nansong": .22, "yuan": .25, "ming": .16, "qing": .12}
STEPS = 2
SCALE_KM = 65


def kernels(model, adjacency):
    from math import exp
    features = load(model)
    pts = [u.geom_km.centroid for u in model.units]
    weights = {p: {i: [] for i in adjacency} for p in BLEND}
    for i in sorted(adjacency):
        for j in sorted(adjacency[i]):
            if j <= i:
                continue
            distance = pts[i].distance(pts[j])
            f, m = features.get((i,j),(0,0))
            for period in BLEND:
                cost, _, routes = edge(f, m, period)
                w = exp(-distance * cost / SCALE_KM)
                weights[period][i].append((j, w))
                weights[period][j].append((i, w))
    return weights


def smooth(values, fixed, kernel, blend):
    """Two local steps; no state is carried from an estimated map to the next."""
    x = values
    for _ in range(STEPS):
        result = values.copy()
        for i, prior in values.items():
            if i in fixed:
                continue
            links = kernel[i]
            total = sum(w for _, w in links)
            if total:
                local = sum(w*x.get(j, .5) for j,w in links)/total
                result[i] = (1-blend)*prior + blend*local
        x = result
    return x


if __name__ == '__main__':
    import geoai_terrain
    import build_dialect_reconstruction as rec
    model = rec.geo.load_board()
    land = geoai_terrain.load_terrain()
    if not land:
        raise SystemExit('请准备 Natural Earth 1:10m 水系和山地数据')
    data = compile_edges(model, rec.build_adjacency(model), land)
    print(len(data['edges']), 'edges with geographic factors')
    FILE.write_text(json.dumps(data,separators=(',',':'))+'\n', encoding='utf8', newline='\n')
