"""在固定字组上对照清代与近现代字音。只用明确记下的声母或韵尾。"""
from __future__ import annotations

import argparse
from collections import defaultdict
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import quote

if __package__:
    from .build_survey_corpus_ext import bd09_to_gcj02, gcj02_to_wgs84
else:
    from build_survey_corpus_ext import bd09_to_gcj02, gcj02_to_wgs84

DATA = Path(__file__).resolve().parents[1] / "data"
SNAPSHOT = DATA / "upstream" / "historical-sounds" / "samples.json"
OUT = DATA / "sound-comparison.json"
COMMIT = "d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac"
URL = f"https://github.com/osfans/MCPDict/blob/{COMMIT}/tools/tables/output/"
BLOBS = {
    "1792宜興": "55db9fc6f5b1013826c7f25a2e0a3a8cb81d0bf2",
    "1853上海": "b3bf8ad41cab3d9c7ce578a348f6329d4e20ca36",
    "1883厦門": "3453cb917effaced01cc512e103ea8a85ad2f1df",
    "1883揚州": "eec1c3364097b434ceb2fe8bc8c2e15b64b391d8",
    "1884新甯": "1b725a3510cb9d7991b9305d31d6ba8a011498a3",
    "1890新會": "fa66812fd2e8173516b1fbf92769ce511e1cd1ac",
    "1893福安": "cf79975c0736092ec725f203e3b3476ad10f5d19",
    "1900建陽": "bc403f1d4b2477a938c8850a4da385d4b224faa5",
    "宜興": "c0db23c328de55cc52488af2291e8829675d8cfa",
    "上海": "b722b98e891012b307cfdd930637b4ededc049fd",
    "厦門": "0844fe32140cb7e62566b9a966616f0c039c8f8e",
    "福安": "9430655f09b7416e8c26d3f23043108bcafe83c1",
    "建陽": "ee06b782fa5b7baa9a7dfe0297ddfd0c3c73b86b",
}
# 历史年份按元数据「語言」核对。近现代来源没有统一的调查年份。
SITES = [
    ("宜兴", "1792宜興", "宜興", "清代记录在丁蜀，近现代字表只标到宜兴。"),
    ("上海", "1853上海", "上海", "近现代字表记录市区中派上海话。"),
    ("厦门", "1883厦門", "厦門", "两表均标在思明。"),
    ("扬州", "1883揚州", None, "这份字表含拟音。"),
    ("新宁", "1884新甯", None, "记录地点为宁城。"),
    ("新会", "1890新會", None, "记录地点为会城。"),
    ("福安", "1893福安", "福安", ""),
    ("建阳", "1900建陽", "建陽", ""),
]
# 每个字只取一个特征。统计字组内的同异，不把组内单字作为独立的音变计票。
GROUPS = {
    "nasal": ("鼻音韵尾", "三心南金林深甘音今針鹽飲陰尋天山人門身春村根新真年田邊風東紅松江"),
    "stop": ("塞音韵尾", "八白百北竹足目石木客國肉十入日月一發葉雪學鐵出食立合急七六骨黑"),
    "dental": ("齿音和舌面音", "小西先千笑酒尖線星精清子細洗青早秋錢前四字"),
    "velar": ("舌根音和舌面音", "見雞京經肩家教九居間街角叫高開口古光乾狗"),
    "lateral": ("鼻音和边音", "牛泥農內男腦女娘怒能鳥來流老路藍樓龍梨兩良里"),
    "stopInitial": ("塞音声母", "皮平盤排盆貧婆朋旁牌同唐桃頭甜停銅台題湯大地道步病鼻"),
}
MIN_SHARED = 4


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def encoded(data):
    return (json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n").encode()


def extract(directory):
    selected = set("".join(chars for _, chars in GROUPS.values()))
    tables = {}
    for key, expected in BLOBS.items():
        raw = (directory / f"{key}.tsv").read_bytes()
        actual = hashlib.sha1(f"blob {len(raw)}\0".encode() + raw).hexdigest()
        if actual != expected:
            raise ValueError(f"{key} 上游文件与固定版不符")
        rows = []
        for line, row in enumerate(raw.decode("utf-8-sig").split("\n"), 1):
            fields = row.rstrip("\r").split("\t", 2)
            if fields[0] in selected:
                glyph, ipa, gloss = fields
                marked = bool(re.search(r"文[讀读音]|白[讀读音]|口[語语]|俗[音讀读]|又[讀读音]|^([文白俗]|文言)$", gloss))
                rows.append([line, glyph, ipa, marked])
        tables[key] = {"sha1": actual, "rows": rows}
    return {"commit": COMMIT, "tables": tables}


def category(group, raw):
    # 从音标末尾去掉表内调号及韵书索引。保留原行供复核。
    match = re.fullmatch(r"([a-zɐ-ʯŋȵøœᴇʰʲᶽˠ̃ː]+)(?:[0-9]+[ab]?)?(?:〚[^〛]+〛)?", raw)
    if not match:
        return None
    ipa = match[1]
    if not re.search(r"[aeiouyɑɐɛɪɯɔəɤɿʊᴇœøɨ]", ipa):
        return None
    if group in ("nasal", "stop"):
        allowed = "mnŋ" if group == "nasal" else "ptkʔ"
        return "-" + ipa[-1] if ipa[-1] in allowed else None
    if group in ("dental", "velar"):
        if ipa.startswith(("tɕ", "dʑ", "ɕ", "ʑ", "c", "ɟ")):
            return "舌面音"
        if group == "dental" and ipa.startswith(("ts", "dz", "s", "z")):
            return "舌尖音"
        if group == "velar" and ipa.startswith(("k", "g", "ɡ", "x")):
            return "舌根音"
    if group == "lateral":
        if ipa.startswith(("n", "ȵ", "ɲ", "ŋ")):
            return "鼻音"
        if ipa.startswith("l"):
            return "边音"
    if group == "stopInitial" and not ipa.startswith(("ts", "tɕ", "tʂ", "dz", "dʑ", "dʐ")):
        if ipa.startswith(("b", "d", "ɡ", "g")):
            return "浊音"
        if ipa.startswith(("p", "t", "k")):
            return "送气清音" if ipa[1:2] == "ʰ" else "不送气清音"
    return None


def match_rows(left, right, group, chars):
    def unique(rows):
        by_glyph = defaultdict(list)
        for line, glyph, ipa, marked in rows:
            by_glyph[glyph].append((line, None if marked else category(group, ipa)))
        return {k: v[0] for k, v in by_glyph.items() if len(v) == 1 and v[0][1]}

    a, b = unique(left), unique(right)
    return [[c, a[c][0], b[c][0], a[c][1], b[c][1]] for c in chars if c in a and c in b]


def build(snapshot, minimum=MIN_SHARED):
    tables = snapshot["tables"]
    if snapshot["commit"] != COMMIT or {k: t["sha1"] for k, t in tables.items()} != BLOBS:
        raise ValueError("字表版本不匹配")
    metadata = load(DATA / "upstream" / "mcpdict" / "_詳情.json")
    result = {"version": 1, "minimum": minimum, "tables": {}, "pairs": []}
    for place, left, right, note in SITES:
        for key in filter(None, (left, right)):
            meta = metadata[key]
            year = int(key[:4]) if key == left else None
            if year and str(year) not in meta["語言"]:
                raise ValueError(f"{key} 年代待核")
            lon, lat = gcj02_to_wgs84(*bd09_to_gcj02(*map(float, meta["經緯度"].split(","))))
            result["tables"][key] = {
                "id": "sound-" + key, "place": place, "period": "qing" if year else "modern",
                "year": year, "source": meta["字表來源"], "location": meta["地點"],
                "lat": round(lat, 6), "lon": round(lon, 6), "url": URL + quote(key + ".tsv"),
                "note": note, "rows": {str(n): [c, ipa] for n, c, ipa, _ in tables[key]["rows"]},
            }
        if right is None:
            continue
        groups = []
        for key, (name, chars) in GROUPS.items():
            rows = match_rows(tables[left]["rows"], tables[right]["rows"], key, chars)
            if len(rows) >= minimum:
                groups.append({"id": key, "name": name, "matches": rows,
                               "different": sum(a != b for _, _, _, a, b in rows)})
        if groups:
            result["pairs"].append({"place": place, "left": left, "right": right, "groups": groups})
    return result


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--import-dir", type=Path, help="固定版 MCPDict TSV 目录")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--audit", action="store_true", help="比较各字组最少可比字数对结果的影响")
    args = parser.parse_args()
    samples = extract(args.import_dir) if args.import_dir else load(SNAPSHOT)
    result = build(samples)
    for path, data in ((SNAPSHOT, samples), (OUT, result)):
        if args.check:
            if encoded(data) != path.read_bytes():
                raise SystemExit(f"{path.name} 需要重建")
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_bytes(encoded(data))
    for pair in result["pairs"]:
        print(pair["place"], " ".join(f"{g['name']} {g['different']}/{len(g['matches'])}" for g in pair["groups"]))
    if args.audit:
        print("最少可比字数\t地点\t字组\t配对\t不同")
        for minimum in (4, 6, 8, 10):
            pairs = build(samples, minimum)["pairs"]
            groups = [g for p in pairs for g in p["groups"]]
            print(minimum, len(pairs), len(groups), sum(len(g["matches"]) for g in groups),
                  sum(g["different"] for g in groups), sep="\t")


if __name__ == "__main__":
    main()
