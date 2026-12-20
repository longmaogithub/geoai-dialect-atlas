"""Directed migration shocks for historical reconstruction, keyed to source records.

Only the destination catchment varies. A move can weaken the presumption of
continuity, never assign the migrants' language to every resident.
"""
from collections import defaultdict
from math import exp

# Modern anchor(s) for the named destination. No ancient travel path is implied.
# A single person's itinerary is not a group displacement.
EVENTS = {
    "weijin-move": ("晋陵", ["常州市:武进区", "镇江市:丹徒区"]),
    "weijin-move-pingcheng": ("洛阳", ["洛阳市:洛龙区"]),
    "weijin-move-jiangling": ("关中", ["西安市:未央区", "咸阳市:秦都区"]),
    "nanbei-luoyang-wurenfang": ("洛阳", ["洛阳市:洛龙区"]),
    "song-move": ("临安", ["杭州市:上城区"]),
    "mingqing-move": ("四川盆地", ["成都市:双流区", "遂宁市:船山区", "南充市:顺庆区", "重庆市:渝中区"]),
    "han-move-dingxiang": ("定襄、云中、五原", ["呼和浩特市:赛罕区", "包头市:九原区"]),
}
DECAY_KM = 60
MAX_KM = 150
SHOCK_YEARS = 120


def exposures(model, periods, records, observations):
    """One directed destination kernel per independent event and overlapping period."""
    affected = defaultdict(dict)
    centres = {u.unit_id: u.geom_km.centroid for u in model.units}
    for rid, (destination, anchors) in EVENTS.items():
        row = records[rid]
        if row["kind"] != "migration":
            raise ValueError(rid)
        dates = observations["obs:rec:" + rid]["objectTime"]
        targets = [next(v for k, v in centres.items() if k.endswith(":" + anchor))
                   for anchor in anchors]
        hits = []
        for i, period in enumerate(periods):
            if period["id"] in ("xihan", "modern"):
                continue
            start, end = max(period["yearStart"], dates["yearStart"]), min(period["yearEnd"], dates["yearEnd"])
            if start <= end:
                hits.append(i)
        for u in model.units:
            distance = min(centres[u.unit_id].distance(t) for t in targets)
            if distance > MAX_KM:
                continue
            for i in hits:
                affected[i, u.index][rid] = exp(-distance / DECAY_KM)
    return affected


def adjust(kinds, gaps, tau, infer, local, index, values):
    """Re-evaluate just the affected marginal. Duplicated destinations use the maximum."""
    result = values.copy()
    for i in range(1, len(values) - 1):
        exposure = local.get((i, index))
        if not exposure or kinds[i] in ("documented", "statement"):
            continue
        effective = gaps.copy()
        effective[i - 1] += SHOCK_YEARS * max(exposure.values())
        result[i] = infer(kinds, effective, tau)[i]
    return result


def describe(local, position, cells, records, kinds):
    counts = defaultdict(int)
    for index in cells:
        if kinds(index) not in ("documented", "statement"):
            for rid in local.get((position, index), {}):
                counts[rid] += 1
    return [{"id": rid, "name": records[rid]["name"], "place": EVENTS[rid][0], "units": count}
            for rid, count in sorted(counts.items())]
