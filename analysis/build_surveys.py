"""按来源固定刘俐李等词表，生成词例增量和大区、方言区两级覆盖清单。"""
from __future__ import annotations

import argparse
import json
import unicodedata
from collections import Counter, defaultdict

if __package__:
    from . import build_lexicon as base
else:
    import build_lexicon as base

UPSTREAM = base.DATA / "upstream" / "liusinitic"
CORPUS = base.DATA / "survey-corpus-ext.json"
LIU = "liu2007"
BEIDA = base.SURVEY_SOURCE
GROUPS = dict(base.DIALECT_GROUP_ZH, Jin="晋语", Hui="徽语", Pinghua="平话和土话")
# 人工核对的地点表。复用北大地点 ID，新增地点按同一规则命名，禁止按汉字地名自动合并。
PROVINCES = {
    "Beijing": "北京市", "Changsha": "湖南省", "Chaozhou": "广东省", "Chengdu": "四川省",
    "Fuzhou": "福建省", "Guangzhou": "广东省", "Hefei": "安徽省", "Jinan": "山东省",
    "Kunming": "云南省", "Meixian": "广东省", "Nanchang": "江西省", "Shenyang": "辽宁省",
    "Suzhou": "江苏省", "Wenzhou": "浙江省", "XiAn": "陕西省", "Xiamen": "福建省",
    "Yangjiang": "广东省", "Yangzhou": "江苏省", "Guilin": "广西壮族自治区", "Haerbin": "黑龙江省",
    "Jixi": "安徽省", "Loudi": "湖南省", "Nanjing": "江苏省", "Rongcheng": "山东省", "Taiyuan": "山西省",
}
# 官话细分的地理参照（地图集整理表原行号），不据此反推受访人居住地或小片。
MANDARIN_ROWS = {
    "Beijing": 157, "Chengdu": 2965, "Hefei": 60, "Jinan": 2546,
    "Kunming": 3379, "Shenyang": 2360, "XiAn": 2882, "Yangzhou": 2102,
    "Haerbin": 1490, "Nanjing": 2022, "Rongcheng": 2617,
}
# 汉语释义与英文释义/词形冲突，或汉语释义同形异义。原字段另存。
LABELS = {"20_fight": "打架", "85_there": "那里", "114_louse": "虱子", "37_dry": "干（干燥）"}


def check(condition, message):
    if not condition:
        raise base.UpstreamError(message)


def source_catalog(manifest, baseline):
    original = manifest["original"]
    # short 直接用文献全称：调查点清单、地图气泡都写「机构或作者《书名》」，不再用简称。
    return {
        BEIDA: dict(baseline["sources"][BEIDA], origin="Cihui", short=baseline["sources"][BEIDA]["name"]),
        LIU: {
            "name": original["name"], "short": original["name"], "origin": original["sourceKey"],
            "detail": original["citationZh"], "url": manifest["doiUrl"],
            "surveyPeriod": original["surveyPeriod"], "publishedYear": original["publishedYear"],
            "edition": f"{manifest['name']} {manifest['version']}", "license": manifest["license"],
        },
    }


def sites(atlas, variants):
    by_row = {row: (unit, rec) for unit in atlas["units"] for rec in unit["records"] for row in rec["rows"]}
    places = {}
    for key, path in [(BEIDA, base.UPSTREAM), (LIU, UPSTREAM)]:
        for lang in base.read_csv(path / "cldf/languages.csv"):
            ident = lang["ID"]
            name = base.to_simplified(lang["ChineseName"], variants)
            group = GROUPS[lang["DialectGroup"]]
            place = {
                "id": ident, "name": name, "nameUpstream": lang["ChineseName"], "kind": "survey",
                "glottocode": lang["Glottocode"], "province": PROVINCES[ident],
                "latitude": float(lang["Latitude"]), "longitude": float(lang["Longitude"]),
                "group": group, "groupUpstream": lang["DialectGroup"],
                "precision": "市县级概位", "region": "平话" if group == "平话和土话" else group,
            }
            if group == "官话":
                row = MANDARIN_ROWS[ident]
                unit, rec = by_row[row]
                check(unit["province"] == place["province"] and rec["groupName"] == group
                      and name + "市" in (unit["city"], unit["name"]), f"分区参照不匹配 {ident}")
                place.update(region=rec["area"], areaReference={"row": row, "unit": unit["name"]})
            if ident in places:
                previous = places[ident]
                check(all(previous[k] == v for k, v in place.items()), f"跨表地点有冲突 {ident}")
                check(key not in previous["sourceIds"], f"地点重复 {ident}")
                previous["sourceIds"].append(key)
            else:
                places[ident] = dict(place, sourceIds=[key])
    return places


def supplement(places, variants):
    concepts = {}
    for number, param in enumerate(base.read_csv(UPSTREAM / "cldf/parameters.csv"), 1):
        key = param["ID"]
        gloss = param["Chinese_Gloss"]
        name = LABELS.get(key, base.to_simplified(gloss, variants))
        check(key not in concepts, f"重复概念 {key}")
        concepts[key] = {
            "id": LIU + ":" + key, "name": name, "number": number, "parameterId": key,
            "english": param["Name"], "gloss": name if key in LABELS else gloss,
            "originalGloss": gloss, "concepticon": param["Concepticon_ID"],
        }
    records = []
    seen = set()
    for line, row in enumerate(base.read_csv(UPSTREAM / "cldf/forms.csv"), 2):
        key, place, term = row["ID"], row["Language_ID"], row["Parameter_ID"]
        check(key not in seen and key.startswith(f"{place}-{term}-"), f"标识冲突 {key}")
        check(row["Source"] == "Liu2007" and row["Form"] and term in concepts
              and place in places and LIU in places[place]["sourceIds"], f"无效词例 {key}")
        seen.add(key)
        original = row["Chinese_Characters"]
        form = "".join(original.split())
        # 兼容扩展区汉字，纯问号、缺字符不作可检索字形。
        written = any(c != "囗" and unicodedata.category(c) == "Lo" for c in form)
        records.append({
            "id": LIU + ":" + key, "originalId": key, "sourceLine": line,
            "source": LIU, "place": place, "era": base.SURVEY_ERA, "type": "survey",
            "concept": concepts[term]["name"], "conceptId": concepts[term]["id"],
            "form": form if written else "", "formKey": base.to_simplified(form, variants) if written else "",
            "written": written, "ipa": row["Form"], "originalCharacters": original,
        })
    check({r["conceptId"] for r in records} == {c["id"] for c in concepts.values()}, "有概念没有词例")
    return list(concepts.values()), records


def evidence(records, sources):
    """同一原始记录的转引按原始出处和原记录 ID 只计一次，不凭词形、地名判重。"""
    unique = {}
    for record in records:
        if record["type"] != "survey":
            continue
        origin = sources[record["source"]]["origin"]
        key = (origin, record.get("originalId", record["id"]))
        if key in unique:
            previous = unique[key]
            check(all(previous[k] == record[k] for k in ("place", "concept", "form", "ipa")), f"引文冲突 {key}")
            # 原始表与转引同时出现时优先保存原表，不受读入顺序影响。
            if record["source"] != BEIDA:
                continue
        unique[key] = record
    return list(unique.values())


def coverage(atlas, places, sources, records):
    by_place = defaultdict(list)
    for record in evidence(records, sources):
        by_place[record["place"]].append(record)
    check(set(by_place) == set(places), "调查点与记录不匹配")

    def summarize(ids, targets, before):
        rows = [r for ident in ids for r in by_place[ident] if not before or r["source"] == BEIDA]
        active = sorted({r["place"] for r in rows})
        source_ids = sorted({r["source"] for r in rows})
        return {
            "points": len(active), "places": active, "concepts": len({r["concept"] for r in rows}),
            "records": len(rows), "sources": len({sources[s]["origin"] for s in source_ids}),
            "sourceIds": source_ids, "missing": sorted(targets - {places[p]["province"] for p in active}),
        }

    def compare(ids, targets):
        return {"before": summarize(ids, targets, True), "after": summarize(ids, targets, False)}

    nodes = []
    for node in atlas["nodes"]:
        if node["level"] not in ("group", "area"):
            continue
        field = "group" if node["level"] == "group" else "region"
        ids = [p for p in places if places[p][field] == node["name"]]
        targets = {p["name"] for p in node["stats"]["provinces"]}
        check(all(places[i]["province"] in targets for i in ids), f"调查地省份未匹配 {node['id']}")
        nodes.append({k: node[k] for k in ("id", "name", "level", "parentId")} | compare(ids, targets))
    for level in ("group", "area"):
        check(sorted(p for n in nodes if n["level"] == level for p in n["after"]["places"]) == sorted(places),
              f"{level} 调查地归属不完整")
    all_targets = {u["province"] for u in atlas["units"]}
    return {"nodes": nodes, "total": compare(places, all_targets),
            "sites": {p: compare([p], set()) for p in places}}


def corpus_coverage(atlas):
    """补充语料按 atlasGroup 口径的 16 大区分布；`group` 归一后的 16 大区分布一并保留。"""
    corpus = json.loads(CORPUS.read_text("utf8"))
    places = corpus["places"]
    names = {node["name"] for node in atlas["nodes"] if node["level"] == "group"}
    check(all(place["atlasGroup"] in names for place in places), "atlasGroup 出现 16 大区之外的取值")
    records = Counter(record["placeId"] for record in corpus["records"])
    groups = []
    for node in atlas["nodes"]:
        if node["level"] != "group":
            continue
        rows = [place for place in places if place["atlasGroup"] == node["name"]]
        groups.append({
            "id": node["id"], "name": node["name"], "groupId": node["groupId"],
            "points": len(rows), "places": sorted(place["name"] for place in rows),
            "records": sum(records[place["id"]] for place in rows),
            "provinces": sorted({place["province"] for place in rows}),
        })
    check(sum(group["points"] for group in groups) == len(places), "补充语料的大区归属不完整")
    legacy = Counter(place["group"] for place in places)
    return {
        "file": "data/survey-corpus-ext.json",
        "points": len(places), "records": len(corpus["records"]),
        "groups": groups,
        "legacyGroups": [{"name": name, "points": count} for name, count
                         in sorted(legacy.items(), key=lambda kv: (-kv[1], kv[0]))],
    }


def build():
    manifest = base.load_manifest(UPSTREAM)
    base.verify_files(UPSTREAM, manifest)
    base.verify_upstream(base.load_manifest())
    variants = base.load_variant_map()
    atlas_js = (base.DATA / "dialect-atlas.js").read_text("utf8")
    atlas = json.loads(atlas_js.split("=", 1)[1].strip().rstrip(";"))
    baseline = json.loads(base.PAYLOAD_PATH.read_text("utf8"))
    places = sites(atlas, variants)
    sources = source_catalog(manifest, baseline)
    concepts, records = supplement(places, variants)
    report = coverage(atlas, places, sources, baseline["records"] + records)
    report["corpus"] = corpus_coverage(atlas)
    payload = {"sources": sources, "places": list(places.values()), "concepts": concepts, "records": records}
    return payload, report


def markdown(payload, report):
    places = {p["id"]: p for p in payload["places"]}
    sources = payload["sources"]
    def joined(items):
        return "、".join(items) or "—"

    def labels(ids):
        return joined(sources[s]["short"] for s in ids)

    def names(ids):
        return joined(places[i]["name"] for i in ids)

    def pair(node, field):
        def value(row):
            return f"{row[field]}（{labels(row['sourceIds'])}）" if field == "sources" and row[field] else str(row[field])
        return " → ".join(value(node[k]) for k in ("before", "after"))

    total = report["total"]
    before, after = total["before"], total["after"]
    added = sorted(set(after["places"]) - set(before["places"]))
    lines = [
        "# 近现代词表调查点覆盖清单", "",
        f"两部词表共 {after['records']:,} 条调查记录。独立地点 {pair(total, 'points')}，"
        f"概念 {pair(total, 'concepts')}，原始来源 {pair(total, 'sources')}。新增{names(added)}。", "",
        "箭头左侧为北京大学《汉语方言词汇》，右侧为两部词表合并结果。一个地点有多种说法或多部著作都计一处。"
        "概念按校订后的简体中文检索名去重。待补省区指地图集该节点下没有对应词表地点的省级单位，"
        "已有点也不代表全省或全区的说法。官话细分采用地图集地理参照，桂林按上游 Pinghua 归入平话。", "",
        "来源见下。按地点、来源和记录回查的方法见[调查点口径](adr/0006-survey-coverage.md)。"
        "另有[机器可读清单](../data/survey-coverage.json)和[词例增量](../data/survey-supplement.json)。", "",
    ]
    for s in sources.values():
        # short 已是文献全称，不再重复写成「X为X」。
        head = f"{s['short']}为{s['name']}" if s["short"] != s["name"] else s["name"]
        lines.append(f"- {head}，{s['publishedYear']} 年出版，调查年代 {s['surveyPeriod']}。"
                     f"[{s['edition']}]({s['url']})，{s['license']}。")
    for level, title in (("group", "方言大区"), ("area", "方言区")):
        nodes = [n for n in report["nodes"] if n["level"] == level]
        lines += ["", f"## {title}", ""]
        for step, label in (("before", "扩充前"), ("after", "扩充后")):
            pending = [n["name"] for n in nodes if not n[step]["points"]]
            lines += [f"{label}有点 {len(nodes) - len(pending)}/{len(nodes)}。待补{title}包括{joined(pending)}。", ""]
        lines += [f"| {title} | 地点 | 概念 | 来源 | 词例 | 合并后调查地 | 待补省区（前） | 待补省区（后） |",
                  "| --- | --- | --- | --- | --- | --- | --- | --- |"]
        for n in nodes:
            lines.append("| " + " | ".join([n["name"], *(pair(n, f) for f in ("points", "concepts", "sources", "records")),
                         names(n["after"]["places"]), joined(n["before"]["missing"]), joined(n["after"]["missing"])]) + " |")
    lines += ["", "## 各调查地", "",
              "官话参照列列出[地图集整理表](../data/upstream/language-atlas-county/county-records.csv)的原始行号。市县级坐标均为概位。", "",
              "| 地点 | 地点 ID | Glottocode | 方言区 | 官话参照 | 词例 | 概念 | 来源 |",
              "| --- | --- | --- | --- | --- | --- | --- | --- |"]
    for p in places.values():
        ref = p.get("areaReference")
        citation = f"{ref['unit']} 第 {ref['row']} 行" if ref else "—"
        n = report["sites"][p["id"]]
        lines.append(f"| {p['province']} {p['name']} | {p['id']} | {p['glottocode']} | {p['region']} | {citation} | "
                     f"{pair(n, 'records')} | {pair(n, 'concepts')} | {labels(p['sourceIds'])} |")
    corpus = report["corpus"]
    legacy = {item["name"]: item["points"] for item in corpus["legacyGroups"]}
    lines += ["", "## 补充语料的大区映射（atlasGroup）", "",
              f"近现代补充语料 {corpus['points']} 个调查点、{corpus['records']:,} 条词条按仓库 16 大区口径统计，"
              "取 `places[].atlasGroup`；`group` 已按仓库 16 大区口径归一，不再保留 MCPDict「地圖集二分區」原值。"
              "补充语料不计入上面两部词表的清单。", "",
              "页面的大区筛选、检索结果里的「大区」与调查点弹窗都取 `atlasGroup`；"
              "改判过的点在弹窗里附带写出字表原标的大区。", "",
              "| 方言大区 | 调查点 | 词条 | 覆盖省级单位 |", "| --- | --- | --- | --- |"]
    for group in corpus["groups"]:
        lines.append("| " + " | ".join([group["name"], str(group["points"]), str(group["records"]),
                                        joined(group["provinces"])]) + " |")
    empty = [group["name"] for group in corpus["groups"] if not group["points"]]
    lines += ["", f"仍无调查点的大区：{joined(empty)}。", ""]
    filled = [group for group in corpus["groups"] if group["points"] and not legacy.get(group["name"])]
    if filled:
        lines.append("按 `atlasGroup` 口径从 0 变成有点的大区（`group` 归一后的 16 大区口径下为 0）：")
        lines += [f"- {group['name']}：{'、'.join(group['places'])}" for group in filled]
        lines.append("")
    lines.append("`group` 分布（已归一为 16 大区）：" + "、".join(
        f"{item['name']} {item['points']}" for item in corpus["legacyGroups"]) + "。")
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="离线核对生成文件")
    args = parser.parse_args()
    payload, report = build()
    outputs = {
        base.DATA / "survey-supplement.json": json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        base.DATA / "survey-coverage.json": json.dumps(report, ensure_ascii=False, indent=2) + "\n",
        base.DOCS / "survey-coverage.md": markdown(payload, report),
    }
    for path, expected in outputs.items():
        if args.check:
            check(path.exists() and path.read_text("utf8") == expected, f"请重新生成 {path}")
        else:
            path.write_text(expected, encoding="utf8", newline="\n")
    print(markdown(payload, report).splitlines()[2])


if __name__ == "__main__":
    main()
