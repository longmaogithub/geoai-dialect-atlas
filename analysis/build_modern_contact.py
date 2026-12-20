"""Map county language contact and provide separate nearby lexical/IPA comparisons."""
import argparse
import json
from itertools import combinations
import unicodedata
from collections import defaultdict, Counter

import numpy as np
import geoai_data as geo

TARGET = geo.DATA / "modern-contact.json"
MAX_KM = 180
MIN_WORDS = 40
MIN_IPA = 20


def distance(a, b):
    """Unit-cost Unicode edit distance, divided by the longer transcription."""
    a,b = (unicodedata.normalize("NFC", s.strip().replace(" ", "")) for s in (a,b))
    row = list(range(len(b)+1))
    for i, x in enumerate(a,1):
        nxt = [i]
        for j, y in enumerate(b,1):
            nxt.append(min(row[j]+1, nxt[-1]+1, row[j-1]+int(x!=y)))
        row = nxt
    return row[-1]/max(len(a),len(b),1)


def compare(left, right):
    concepts = sorted(left.keys() & right.keys())
    if len(concepts) < MIN_WORDS:
        return None
    matches, scores = 0, []
    for c in concepts:
        same = left[c].keys() & right[c].keys()
        matches += bool(same)
        pairs = [distance(a,b) for f in same for a in left[c][f] for b in right[c][f]]
        if pairs:
            scores.append(min(pairs))
    return [len(concepts), len(concepts)-matches, len(scores),
            round(100*sum(scores)/len(scores),1) if len(scores)>=MIN_IPA else None]


def surveys():
    # Compare the two sites within the same publication to keep IPA conventions aligned.
    result, coords = {}, {}
    for fn,source in [('lexicon-records','beida1964'),('survey-supplement','liu2007')]:
        data = json.loads((geo.DATA/(fn+'.json')).read_text(encoding='utf8'))
        words = defaultdict(lambda:defaultdict(lambda:defaultdict(set)))
        for row in data['records']:
            if row['source'] != source or not row.get('formKey') or '□' in row['formKey']:
                continue
            values = words[row['place']][row['concept']][row['formKey']]
            if row.get('ipa'):
                values.add(row['ipa'])
        for p in data['places']:
            if p['id'] in words:
                coords[p['id']] = (p['name'],p['latitude'],p['longitude'])
        for a in sorted(words):
            for b in sorted(words):
                if a>=b:
                    continue
                row = compare(words[a],words[b])
                if row and row[0] > result.get((a,b),[0])[0]:
                    result[a,b] = row+[source]
    return coords,result


def groups(unit):
    return {r['area'] if r['group']=='mandarin' else r['groupName'] for r in unit['records']}


def build():
    counties = geo.load_counties()
    units = {u['id']:u for u in geo._load_atlas()['units']}
    tags = [groups(units[k]) for k in counties.ids]
    artificial = {frozenset((row['unit'],row['nearest'])) for row in counties.patched}
    coords, comparisons = surveys()
    sites = sorted(coords)
    lat,lon = (np.array([coords[k][i] for k in sites]) for i in (1,2))
    data, pairs, seen = {}, [], {}
    for i,key in enumerate(counties.ids):
        neighbours = [j for j in counties.adjacency[i]
                      if frozenset((key,counties.ids[j])) not in artificial]
        others = sorted({g for j in neighbours for g in tags[j]} - tags[i])
        kind = 2 if len(tags[i])>1 else int(bool(others))
        d = geo.haversine_km(lat,lon,counties.lat[i],counties.lon[i])
        close = [sites[j] for j in np.argsort(d,kind='stable') if d[j]<=MAX_KM]
        ref = None
        for a,b in combinations(close, 2):
            pair = tuple(sorted([a,b]))
            if pair not in comparisons:
                continue
            if pair not in seen:
                seen[pair] = len(pairs)
                pairs.append([coords[s][0] for s in pair]+comparisons[pair])
            ref = seen[pair]
            break
        if kind or ref is not None:
            data[key] = [kind,others,ref]
    print(Counter(v[0] for v in data.values()), "compared",sum(v[2] is not None for v in data.values()),
          "pairs",len(pairs),"sites",len(coords))
    return {"radiusKm":MAX_KM, "pairs":pairs,"counties":data}


if __name__=="__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    s = json.dumps(build(), ensure_ascii=False,separators=(',',':'))+'\n'
    if parser.parse_args().check:
        if s != TARGET.read_text(encoding='utf8'):
            raise SystemExit('请重新生成近现代接触区数据')
    else:
        TARGET.write_text(s, encoding="utf8", newline="\n")
