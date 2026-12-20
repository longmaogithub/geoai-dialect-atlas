"""从 data/ 推导浏览器校验脚本的期望值。

浏览器脚本不再写死记录数、调查点数和分布数量。这里按 lexicon-search.js 的
合并、检索和分布规则直接读 data/ 里的 JSON 算出期望值，页面与数据不一致时
校验就会失败。规则本身（哪些字段进检索域、字音何时出现）在这里独立实现一份，
不调用页面里的脚本。

拼音与音标近音是旁挂检索域：只有 index.html 引入 data/pinyin-index.js 时页面才启用，
这里的 Index 也只在同一条件下才加载索引，两边始终同步。
"""
from __future__ import annotations

import json
import math
import re
import unicodedata
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import quote

REPO = Path(__file__).resolve().parents[1]
DATA = REPO / "data"
MODERN_ERA = "近现代"
# 每页条数是界面常量（lexicon-search.js 的 PAGE_SIZE），不是数据。
PAGE_SIZE = 40
FIELD_ORDER = ("form", "concept", "place", "reading", "reference")
# 拼音索引启用时追加的检索域，顺序即 matchField 的优先级。
PINYIN_FIELD_ORDER = ("formPinyin", "conceptPinyin", "placePinyin")
PINYIN_INITIAL_FIELD = "pinyinInitial"
NEAR_FIELD = "readingNear"
# 源数据用 IDS 描述没有统一码位的字形，这些记录按「有音无字」处理。
IDS_PATTERN = re.compile(r"[\u2FF0-\u2FFF]")
URL_PATTERN = re.compile(r"https?://\S+")
# 与 lexicon-search.js 的 IPA_MARK / LATIN_TERM 相同：只有带国际音标符号的词才走近音匹配。
IPA_MARK = re.compile(
    "[\u00A0-\u00FF\u0100-\u024F\u0250-\u02FF\u0300-\u036F"
    "\u0370-\u03FF\u1D00-\u1DBF\u1DC0-\u1DFF\u1E00-\u1EFF\u2070-\u209F\u20D0-\u20FF]"
)
LATIN_TERM = re.compile(r"^[a-z]+$")


def load_json(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def load_js_object(name: str):
    """data/*.js 是 `window.X = {...};` 形式，取出其中的 JSON。"""
    text = (DATA / name).read_text(encoding="utf-8")
    return json.loads(text.split("=", 1)[1].strip().rstrip(";"))


def atlas_data() -> dict:
    return load_js_object("atlas-data.js")


def dialect_atlas() -> dict:
    return load_js_object("dialect-atlas.js")


def overview_count(atlas):
    areas = load_js_object("mandarin-ranges.js")
    assert {f["properties"]["name"] for f in areas} == {
        n["name"] for n in atlas["nodes"] if n["level"] == "area" and n["groupId"] == "mandarin"}
    return sum(f["properties"]["id"] != "mandarin" for f in atlas["ranges"]["features"]) + len(areas)


def pinyin_index():
    """页面在 index.html 里引入 data/pinyin-index.js 时才启用拼音与近音检索。"""
    html_path = REPO / "index.html"
    if not html_path.exists() or "data/pinyin-index.js" not in html_path.read_text(encoding="utf-8"):
        return None
    path = DATA / "pinyin-index.js"
    return load_js_object("pinyin-index.js") if path.exists() else None


class PinyinTools:
    """lexicon-search.js 的 createPinyinTools 的等价实现，规则表全部取自索引文件。"""

    def __init__(self, source: dict):
        self.chars = source.get("chars") or {}
        self.phrases = source.get("phrases") or {}
        self.skip = set(source.get("skip") or "")
        self.pinyin_fold = source.get("pinyinFold") or []
        self.min_length = source.get("minLength") if isinstance(source.get("minLength"), int) else 2
        self.use_initials = source.get("initials") is not False
        self.use_near = source.get("near") is not False
        ipa = source.get("ipa") or {}
        self.strip: set = set()
        for start, end in ipa.get("strip") or []:
            self.strip.update(chr(code) for code in range(int(start, 16), int(end, 16) + 1))
        self.ipa_fold = ipa.get("fold") or []
        self._cache: dict = {}

    def syllables(self, value) -> list:
        if not isinstance(value, str) or value == "":
            return []
        hit = self._cache.get(value)
        if hit is not None:
            return hit
        phrase = self.phrases.get(value)
        if isinstance(phrase, list):
            out = list(phrase)
        else:
            out = [self.chars[char] for char in value
                   if char not in self.skip and self.chars.get(char)]
        self._cache[value] = out
        return out

    def fold_pinyin(self, value: str) -> str:
        for source, target in self.pinyin_fold:
            value = value.replace(source, target)
        return value

    def text(self, value) -> str:
        return self.fold_pinyin("".join(self.syllables(value)))

    def initials(self, value) -> str:
        return self.fold_pinyin("".join(syllable[:1] for syllable in self.syllables(value)))

    def near(self, value) -> str:
        text = str("" if value is None else value).lower()
        out = "".join(char for char in unicodedata.normalize("NFD", text)
                      if char not in self.strip)
        for source, target in self.ipa_fold:
            out = out.replace(source, target)
        return out

    def matches_pinyin(self, record: dict, term: str) -> bool:
        if not LATIN_TERM.match(term) or len(term) < self.min_length:
            return False
        folded = self.fold_pinyin(term)
        if folded in record["pinyinHaystack"]:
            return True
        return self.use_initials and folded in record["initialText"]

    def matches_near(self, record: dict, term: str) -> bool:
        if not self.use_near or not record["nearReading"] or not IPA_MARK.search(term):
            return False
        folded = self.near(term)
        return len(folded) >= self.min_length and folded in record["nearReading"]


def site_copy() -> dict:
    return load_json("site-copy.json")


def _text(value) -> str:
    return value.strip() if isinstance(value, str) else ""


def _join(values) -> str:
    return " ".join(value for value in values if value not in ("", None))


def _normalize(value) -> str:
    return str("" if value is None else value).lower()


def _normalize_source(key: str, source: dict) -> dict:
    publisher = source.get("publisher") or ""
    return {
        "id": source.get("id") or key,
        "name": source.get("name") or key,
        "short": source.get("short") or source.get("id") or key,
        "detail": "，".join(part for part in (source.get("authors"), publisher) if part),
        "url": source.get("url") or ("https://doi.org/" + source["doi"] if source.get("doi") else ""),
        "surveyPeriod": source.get("surveyPeriod") or "",
        "publishedYear": "" if source.get("year") is None else source.get("year"),
        "edition": publisher or source.get("locator") or "",
        "license": source.get("license") or "",
        "confidence": source.get("confidence") or "",
        "locator": source.get("locator") or "",
        "kind": source.get("kind") or "",
        "modern": True,
    }


def _adapt_record(record: dict, index: int, era: str, entries: dict) -> dict:
    word = _text(record.get("word"))
    locator = _text(record.get("locator"))
    source = record.get("source") or record.get("sourceId") or ""
    url = URL_PATTERN.search(locator)
    return {
        **record,
        "id": record.get("id") or f"ext-{index}",
        "place": record.get("place") or record.get("placeId") or "",
        "source": source,
        "type": record.get("type") or "survey",
        "era": record.get("era") or era,
        "entry": "character" if entries.get(source) == "character" else "word",
        "form": word,
        "ipa": _text(record.get("phonetic")),
        "concept": _text(record.get("concept")),
        "written": not IDS_PATTERN.search(word),
        "glossText": _text(record.get("gloss")),
        "locatorText": locator,
        "extUrl": url.group(0) if url else "",
        "confidenceText": _text(record.get("confidence")),
        "ext": True,
    }


def adapt_extension(payload, entries: dict):
    if not isinstance(payload, dict):
        return None
    records = payload.get("records") if isinstance(payload.get("records"), list) else []
    places = payload.get("places") if isinstance(payload.get("places"), list) else []
    concepts = payload.get("concepts") if isinstance(payload.get("concepts"), list) else []
    eras = payload.get("eras") if isinstance(payload.get("eras"), list) else []
    raw_sources = payload.get("sources") if isinstance(payload.get("sources"), dict) else {}
    if not records or not places:
        return None
    sources = {key: _normalize_source(key, value) for key, value in raw_sources.items() if isinstance(value, dict)}
    entry_map = entries if isinstance(entries, dict) else {}
    era = eras[0] if eras else MODERN_ERA
    rows = [record for record in records if isinstance(record, dict)]
    adapted = [_adapt_record(record, index, era, entry_map) for index, record in enumerate(rows)]
    return {
        "places": [
            {**place, "name": place.get("name") or place.get("nameUpstream") or place["id"], "kind": place.get("kind") or "survey"}
            for place in places if isinstance(place, dict) and place.get("id")
        ],
        "concepts": [concept if isinstance(concept, dict) else {"name": concept} for concept in concepts],
        "sources": sources,
        "eras": eras,
        "meta": {"ext": {
            "records": len(adapted),
            "places": len(places),
            "sources": list(sources),
            "characters": sum(1 for record in adapted if record["entry"] == "character"),
        }},
        "records": adapted,
    }


def combine(base: dict, extra: dict) -> dict:
    places = {place["id"]: place for place in base["places"]}
    for place in extra["places"]:
        places[place["id"]] = place
    base_meta = base.get("meta") or {}
    extra_meta = extra.get("meta") or {}
    concepts = list(base.get("concepts") or []) + list(extra.get("concepts") or [])
    extra_sources = extra.get("sources") or {}
    liu = extra_sources.get("liu2007")
    # 与 lexicon-search.js 的 combine 相同：计数按合并后的记录重算，补充词表只记一次。
    meta = {
        **base_meta,
        "supplement": liu or base_meta.get("supplement"),
        "counts": {
            "records": len(base["records"]) + len(extra["records"]),
            "places": len(places),
            "concepts": len({concept["name"] for concept in concepts}),
            "survey": base_meta["counts"]["survey"] + len(extra["records"]),
            "historical": base_meta["counts"]["historical"],
        },
        "examples": list(dict.fromkeys([
            *(base_meta.get("examples") or []), *(["波罗盖"] if liu else [])
        ])),
    }
    if extra_meta.get("ext"):
        meta["ext"] = {**(base_meta.get("ext") or {}), **extra_meta["ext"]}
    return {
        "places": list(places.values()),
        "sources": {**(base.get("sources") or {}), **extra_sources},
        "records": list(base["records"]) + list(extra["records"]),
        "concepts": concepts,
        "eras": list(base.get("eras") or []),
        "meta": meta,
    }


def load_payload(with_extensions: bool = True) -> dict:
    """主词表 + 补充词表 + site-copy.json 里列出的扩展语料。"""
    payload = load_json("lexicon-records.json")
    supplement_path = DATA / "survey-supplement.json"
    if supplement_path.exists():
        payload = combine(payload, load_json("survey-supplement.json"))
    if not with_extensions:
        return payload
    copy = site_copy()
    entries = copy.get("extensionEntries") if isinstance(copy.get("extensionEntries"), dict) else {}
    for name in copy.get("extensions") or []:
        path = DATA / str(name)
        if not path.exists():
            continue
        extension = adapt_extension(load_json(path.name), entries)
        if extension:
            payload = combine(payload, extension)
    return payload


def survey_place_ids(payload: dict) -> set:
    return {
        place["id"] for place in payload["places"]
        if place.get("kind", "survey") == "survey"
        and place.get("longitude") is not None and place.get("latitude") is not None
    }


def _to_fixed(value: float, digits: int = 6) -> str:
    """与 JS 的 Number.prototype.toFixed 相同的四舍五入，用来拼合并用的键。"""
    quantum = Decimal(1).scaleb(-digits)
    return str(Decimal(repr(float(value))).quantize(quantum, rounding=ROUND_HALF_UP))


def survey_markers(payload: dict) -> list:
    """地图上的调查点标记：同名同坐标的地点合成一个标记。

    map.js 的 buildPoints 按「显示名 + 6 位小数的经纬度」去重，先出现的那条当主 id，
    其余地点 id 留在 data-place-ids 里。数据坐标本身不动。
    """
    order: list = []
    index: dict = {}
    for place in payload["places"]:
        if place.get("kind", "survey") != "survey":
            continue
        if place.get("longitude") is None or place.get("latitude") is None:
            continue
        longitude = float(place["longitude"])
        latitude = float(place["latitude"])
        if not (math.isfinite(longitude) and math.isfinite(latitude)):
            continue
        key = f"{place.get('name')}|{_to_fixed(latitude)}|{_to_fixed(longitude)}"
        if key in index:
            index[key]["placeIds"].append(place["id"])
            continue
        marker = {
            "id": place["id"],
            "placeIds": [place["id"]],
            "name": place.get("name") or "",
            "longitude": longitude,
            "latitude": latitude,
        }
        index[key] = marker
        order.append(marker)
    return order


def modern_links() -> dict:
    """data/historical-modern-links.js 的 records：按记录 id 给出「今多属」旁注。"""
    return load_js_object("historical-modern-links.js")["records"]


class Index:
    """lexicon-search.js 的 createIndex/search/distribution 的等价实现。"""

    def __init__(self, payload: dict):
        self.payload = payload
        self.concepts_by_name = {c["name"]: c for c in payload.get("concepts", []) if not c.get("parameterId")}
        self.concepts_by_id = {c["id"]: c for c in payload.get("concepts", [])}
        self.places_by_id = {place["id"]: place for place in payload["places"]}
        self.sources = payload.get("sources") or {}
        source = pinyin_index()
        self.pinyin = source
        self.pinyin_tools = PinyinTools(source) if source else None
        self.records = [self._hydrate(record, seq) for seq, record in enumerate(payload["records"])]

    def _hydrate(self, record: dict, seq: int) -> dict:
        concept = (
            self.concepts_by_id.get(record.get("conceptId")) if record.get("conceptId")
            else self.concepts_by_name.get(record.get("concept"))
        ) or {}
        place = self.places_by_id.get(record.get("place")) or {}
        source = self.sources.get(record.get("source")) or {}
        historical = record.get("type") == "historical"
        hydrated = {
            "id": record.get("id"),
            "originalId": record.get("originalId") or (record.get("id") if record.get("type") == "survey" else ""),
            "sourceId": record.get("source"),
            "type": record.get("type"),
            "era": record.get("era"),
            "seq": seq,
            "concept": record.get("concept"),
            "conceptId": concept.get("id") or "",
            "conceptNumber": concept.get("number") if isinstance(concept.get("number"), (int, float)) else 0,
            "conceptGloss": concept.get("gloss") or "",
            "conceptPinyin": concept.get("pinyin") or "",
            "conceptPinyinKey": concept.get("pinyinKey") or "",
            "conceptEnglish": concept.get("english") or "",
            "conceptAliases": list(concept.get("aliases") or []),
            "form": record.get("form") or "",
            "formKey": record.get("formKey") or "",
            "sourceForm": record.get("sourceForm") or "",
            "written": record.get("written") is not False,
            "ipa": record.get("ipa") or "",
            "page": "" if record.get("page") is None else record.get("page"),
            "placeId": record.get("place"),
            "placeName": place.get("name") or record.get("place"),
            "placeNameUpstream": place.get("nameUpstream") or "",
            "group": place.get("atlasGroup") or place.get("group") or "",
            "region": place.get("region") or "",
            "branch": place.get("subregion") or "",
            "sub": place.get("sub") or "",
            "province": place.get("province") or "",
            "precision": place.get("precision") or "",
            "longitude": place.get("longitude"),
            "latitude": place.get("latitude"),
            "sourceName": source.get("name") or "",
            "sourceUrl": record.get("extUrl") or source.get("url") or "",
            "surveyPeriod": source.get("surveyPeriod") or "",
            "publishedYear": "" if source.get("publishedYear") is None else source.get("publishedYear"),
            "edition": source.get("edition") or "",
            "entry": record.get("entry") or "word",
            "ext": bool(record.get("ext")),
            "glossText": record.get("glossText") or "",
            "locatorText": record.get("locatorText") or "",
            "confidenceText": record.get("confidenceText") or "",
            "historyId": record.get("historyId"),
            "date": record.get("date"),
            "scope": record.get("scope"),
            "placeKey": place.get("placeKey"),
            "unlocated": place.get("unlocated"),
            "formAliases": record.get("formAliases"),
            "locator": source.get("locator"),
            "sourceLine": record.get("sourceLine"),
            # 对读链接来自来源，不是单条记录；只有历史词例会用到。
            "parallels": (source.get("parallels") or []) if historical else [],
            "note": record.get("note") or "",
            "quote": record.get("quote") or "",
        }
        if historical:
            hydrated["conceptAliases"] = hydrated["conceptAliases"] + list(record.get("aliases") or [])
            if record.get("anchor"):
                # 原文链接带上文本片段高亮，规则与 encodeURIComponent 一致。
                hydrated["sourceUrl"] += ":~:text=" + quote(record["anchor"], safe="!'()*")
        hydrated["haystack"] = _normalize(_join([self._field_texts(hydrated)[field] for field in FIELD_ORDER]))
        if self.pinyin_tools:
            # 拼音与近音是旁挂检索域：不进 haystack，索引缺席时检索行为与从前完全一致。
            pinyin = self._pinyin_texts(hydrated)
            hydrated["pinyinTools"] = self.pinyin_tools
            hydrated["pinyinTexts"] = pinyin
            hydrated["pinyinHaystack"] = _normalize(_join([pinyin[field] for field in PINYIN_FIELD_ORDER]))
            hydrated["initialText"] = _normalize(pinyin[PINYIN_INITIAL_FIELD])
            hydrated["nearReading"] = self.pinyin_tools.near(hydrated["ipa"])
        return hydrated

    @staticmethod
    def _field_parts(record: dict) -> dict:
        """进检索域的原始子字段，fieldTexts 与拼音索引共用这一份拆解。"""
        character = record["entry"] == "character"
        aliases = record.get("conceptAliases") or []
        form_aliases = record.get("formAliases") or []
        return {
            "form": [record["form"], record["formKey"], record["sourceForm"], " ".join(form_aliases)],
            "concept": [] if character else [
                record["concept"], record["conceptGloss"], " ".join(aliases),
                record["conceptPinyin"], record["conceptPinyinKey"], record["conceptEnglish"], record["glossText"],
            ],
            "place": [
                record["placeName"], record["placeNameUpstream"], record["placeKey"], record["scope"],
                record["group"], record["region"], record["branch"], record["sub"], record["province"],
            ],
            "reading": [record["ipa"], record["glossText"] if character else ""],
        }

    @staticmethod
    def _field_texts(record: dict) -> dict:
        parts = Index._field_parts(record)
        return {
            "form": _join(parts["form"]),
            "concept": _join(parts["concept"]),
            "place": _join(parts["place"]),
            "reading": _join(parts["reading"]),
            "reference": _join([record["id"], record["sourceName"], record["locator"], record["date"]])
            if record["type"] == "historical" else record["originalId"],
        }

    def _pinyin_texts(self, record: dict) -> dict:
        """每个子字段单独取拼音再拼接，避免不同子字段的音节连成假命中。"""
        tools = self.pinyin_tools
        parts = self._field_parts(record)
        texts = {}
        initials = []
        for field in ("form", "concept", "place"):
            texts[field + "Pinyin"] = _join([tools.text(value) for value in parts[field]])
            initials.append(_join([tools.initials(value) for value in parts[field]]))
        texts[PINYIN_INITIAL_FIELD] = _join(initials)
        return texts

    def match_field(self, record: dict, query: str) -> str:
        """与 lexicon-search.js 的 matchField 相同：原文命中优先，其次拼音，最后近音。"""
        texts = self._field_texts(record)
        terms = [term for term in _normalize(query).split() if term]
        for term in terms:
            for field in FIELD_ORDER:
                if term in _normalize(texts[field]):
                    return field
        tools = record.get("pinyinTools")
        pinyin = record.get("pinyinTexts")
        if not tools or not pinyin:
            return ""
        for term in terms:
            if LATIN_TERM.match(term) and len(term) >= tools.min_length:
                folded = tools.fold_pinyin(term)
                for field in PINYIN_FIELD_ORDER:
                    if folded in pinyin[field]:
                        return field
                if tools.use_initials and folded in pinyin[PINYIN_INITIAL_FIELD]:
                    return PINYIN_INITIAL_FIELD
            if record.get("nearReading") and tools.use_near and IPA_MARK.search(term):
                folded = tools.near(term)
                if len(folded) >= tools.min_length and folded in record["nearReading"]:
                    return NEAR_FIELD
        return ""

    def search(self, query: str = "", era: str = "", group: str = "", area: str = "",
               branch: str = "", sub: str = "",
               place_id: str = "", source_id="") -> list:
        terms = [term for term in _normalize(query).split() if term]
        # 来源：传字符串是按单个来源筛；传一组 id 是按这一组的并集筛（同名书合并成一项），
        # 空序列等于没筛。规则与 lexicon-search.js 的 search 相同。
        if isinstance(source_id, str):
            source_ids = None
            single_source = source_id
        else:
            source_ids = {value for value in source_id if value} or None
            single_source = ""
        filtered = bool(era or group or area or branch or sub or place_id or single_source or source_ids)
        tools = self.pinyin_tools
        results = []
        for record in self.records:
            if era and record["era"] != era:
                continue
            if group and record["group"] != group:
                continue
            if area and record["region"] != area:
                continue
            if branch and record["branch"] != branch:
                continue
            if sub and record["sub"] != sub:
                continue
            if place_id and record["placeId"] != place_id:
                continue
            if source_ids is not None:
                if record["sourceId"] not in source_ids:
                    continue
            elif single_source and record["sourceId"] != single_source:
                continue
            if record["entry"] == "character":
                # 字音只在检索词等于字形、或读者已经筛过一遍时出现。
                if terms:
                    if not any(term == _normalize(record["form"]) for term in terms):
                        continue
                elif not filtered:
                    continue
            if all(term in record["haystack"]
                   or (tools is not None
                       and (tools.matches_pinyin(record, term) or tools.matches_near(record, term)))
                   for term in terms):
                results.append(record)
        return results


def distribution(records: list, eras: list) -> dict:
    """按证据归集整次命中：历史词例只认同一时期的文献区域。"""
    history = {item["id"]: (era["name"], item) for era in eras for item in era.get("records", [])}
    groups: dict = {}
    unmapped = []
    points = 0
    for record in records:
        source = history.get(record.get("historyId"))
        region = None
        if record["type"] == "historical" and source and source[0] == record["era"] \
                and source[1].get("kind") == "region" and len(source[1].get("coordinates") or []) >= 3:
            region = source[1]
        latitude, longitude = record.get("latitude"), record.get("longitude")
        survey = (
            record["type"] == "survey" and record.get("placeId")
            and isinstance(latitude, (int, float)) and abs(latitude) <= 90
            and isinstance(longitude, (int, float)) and abs(longitude) <= 180
        )
        if record.get("unlocated") or (not region and not survey):
            unmapped.append(record)
            continue
        key = f"region:{record.get('historyId')}" if region else f"survey:{record.get('placeId')}"
        if key not in groups:
            groups[key] = {"key": key, "region": region, "records": []}
            if survey:
                points += 1
        groups[key]["records"].append(record)
    return {"groups": groups, "unmapped": unmapped, "points": points,
            "regions": len(groups) - points, "total": len(records)}


def hierarchy(index: "Index") -> list:
    """lexicon-search.js 的 createIndex().hierarchy：去重后的 大区/区/片/小片 组合。

    只有真正带调查点记录的层级才进列表；顺序与 JS 一样不保证，下拉按名称排序后再比对。
    """
    seen: set = set()
    rows: list = []
    for record in index.records:
        if not record["branch"] and not record["sub"]:
            continue
        key = (record["group"], record["region"], record["branch"], record["sub"])
        if key in seen:
            continue
        seen.add(key)
        rows.append({"group": key[0], "region": key[1], "branch": key[2], "sub": key[3]})
    return rows


def summarize(records: list) -> dict:
    concepts = set()
    places = set()
    characters = 0
    for record in records:
        if record["entry"] == "character":
            characters += 1
        elif record["concept"]:
            concepts.add(record["concept"])
        if record.get("placeId"):
            places.add(record["placeId"])
    return {"concepts": len(concepts), "places": len(places), "characters": characters}


def era_expectations() -> list:
    """每个大时期的图例条目、区域图形和当期资料点数量。

    检索筛选（#eraFilter）和旧深链接仍按这五个大时期；地图时间轴按 11 期，见 period_expectations()。
    """
    data = atlas_data()
    atlas = dialect_atlas()
    rows = []
    for era in data["eras"]:
        records = era.get("records") or []
        regions = [record for record in records if record.get("kind") == "region"]
        sites = [record for record in records if record.get("kind") == "site"]
        rows.append({
            "id": era["id"],
            "name": era["name"],
            "legend": len(regions),
            "regions": sum(1 for record in regions if record.get("coordinates")),
            "sites": sum(1 for record in sites if record.get("coordinates")),
            "migrations": sum(1 for record in records if record.get("kind") == "migration" and record.get("coordinates")),
            "belts": sum(1 for record in records if record.get("kind") == "contact" and record.get("coordinates")),
            "dialectRanges": overview_count(atlas) if not records else 0,
        })
    return rows


def historical_periods() -> dict:
    """离散时间轴的 11 个年代旁挂表（data/historical-periods.js）。

    own = 出现年落在本年代的记录；visible = 截至本年代期末仍显示的记录（累积）。
    地图默认只画 own；visible 只留在数据里，页面不再按它显示。
    """
    return load_js_object("historical-periods.js")


# 年代 → 所属大时期。显式映射：data/historical-periods.js 里隋唐五代沿用了魏晋南北朝的
# eraId、元沿用了宋代的 eraId，按 eraId 反推会让「魏晋南北朝」落到隋唐五代。
PERIOD_ERA_NAME = {
    "xihan": "汉代", "donghan": "汉代",
    "weijin": "魏晋南北朝", "nanbeichao": "魏晋南北朝", "suitang": "",
    "beisong": "宋代", "nansong": "宋代", "yuan": "",
    "ming": "明清", "qing": "明清",
    "modern": "近现代",
}

# 大时期 → 代表年代（大时期按钮与旧深链接 era= 落到这里）。
ERA_PERIOD_ID = {
    "汉代": "donghan", "魏晋南北朝": "nanbeichao", "宋代": "nansong",
    "明清": "qing", "近现代": "modern",
}


def period_expectations() -> list:
    """11 个年代里每个年代的图例条目与图形数量。

    默认只画本年代自己的证据（own）；「以往各年代」= 此前各年代的 own 并集，默认不画，
    勾选后以灰色叠加。近现代同样允许展开「以往各年代」。
    """
    data = atlas_data()
    atlas = dialect_atlas()
    records = {item["id"]: item for era in data["eras"] for item in era.get("records") or []}
    seen: list = []
    rows = []
    for period in historical_periods()["periods"]:
        own_ids = [rid for rid in period["own"]]
        own = [records[rid] for rid in own_ids if rid in records]
        earlier_ids = [rid for rid in seen if rid not in set(own_ids)]
        seen.extend(own_ids)
        earlier = [records[rid] for rid in earlier_ids if rid in records]
        drawn = [record for record in own if record.get("coordinates")]
        modern = period["id"] == "modern"
        rows.append({
            "id": period["id"],
            "name": period["name"],
            "years": period["years"],
            "eraName": PERIOD_ERA_NAME[period["id"]],
            "gap": period["gap"],
            "ownIds": own_ids,
            "earlierIds": earlier_ids,
            "own": len(own),
            "ownLegend": sum(1 for record in own if record["kind"] == "region"),
            "ownPoints": sum(1 for record in own if record["kind"] != "region"),
            "earlier": len(earlier),
            "earlierLegend": sum(1 for record in earlier if record["kind"] == "region"),
            "earlierPoints": sum(1 for record in earlier if record["kind"] != "region"),
            "regions": sum(1 for record in drawn if record["kind"] == "region"),
            "sites": sum(1 for record in drawn if record["kind"] == "site"),
            "belts": sum(1 for record in drawn if record["kind"] == "contact"),
            "migrations": sum(1 for record in drawn if record["kind"] == "migration"),
            "dialectRanges": overview_count(atlas) if modern else 0,
        })
    return rows


def fill(template: str, values: dict) -> str:
    """与 app.js 的 fill 相同：把 {name} 换成值。"""
    for key, value in values.items():
        template = template.replace("{" + key + "}", str(value))
    return template


def copy_text(path: str, fallback: str = "") -> str:
    """site-copy.json 里的一条文案，脚本用它拼出页面应当显示的句子。"""
    node = site_copy()
    for key in path.split("."):
        if not isinstance(node, dict) or key not in node:
            return fallback
        node = node[key]
    return node if isinstance(node, str) else fallback


def layer_label(layer_id: str) -> str:
    for layer in site_copy().get("layers") or []:
        if layer.get("id") == layer_id:
            return layer.get("label") or ""
    return ""


def result_counts_label(total: int, points: int, regions: int, unmapped: int) -> str:
    return fill(copy_text("search.resultCounts"), {
        "total": total, "points": points, "regions": regions, "unmapped": unmapped,
    })


def first_in_group(group: dict) -> dict:
    """同一地点、同一时期的分组内，顺序只由概念序号和记录序号决定。

    跨地点的排序依赖中文排序规则，这里不猜；只对调查点分组使用。
    """
    return min(group["records"], key=lambda record: (record["conceptNumber"], record["seq"]))


def history_items() -> dict:
    """atlas-data.js 里按 id 索引的历史资料条目。"""
    return {item["id"]: item for era in atlas_data()["eras"] for item in era.get("records") or []}

