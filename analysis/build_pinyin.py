"""生成浏览器端的拼音与音标近音检索索引。

运行方式（仓库根目录）::

    python analysis/build_pinyin.py           # 重新生成 data/pinyin-index.js
    python analysis/build_pinyin.py --check   # 只核对已提交产物，不访问网络

产物：``data/pinyin-index.js``（``window.ATLAS_PINYIN = {...};``）。

读音来源是本机已安装的 pypinyin（自带离线词表，MIT 许可），全程不联网。
索引按字存表而不是按记录展开：

* ``chars``    字 → 无声调主读音；只有 pypinyin 给得出读音的字才收进来。
* ``phrases``  串 → 音节表；**只收**「词级读音与逐字主读音拼接不同」的串，
               也就是多音字、异读真正起作用的地方，其余串由浏览器端按字复算。
* ``polyphonic``  pypinyin 给出多个读音的字，仅作标注，不参与匹配。
* ``ipa``      音标归一（去声调、变音符）与近音规则表，浏览器端与 tests/expected.py 共用。

``data/lexicon-records.json``、``data/survey-supplement.json`` 与
``analysis/build_*.py`` 都不改动，这里只读它们，把结果另存成旁挂索引。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
INDEX_PATH = DATA / "pinyin-index.js"

MODERN_ERA = "近现代"
INDEX_VERSION = 1
# 全拼与首字母检索词的最小长度；一个字母的拼音会命中几乎全部记录。
MIN_LENGTH = 2
# 拼音里的 ü 统一成 u：pypinyin 写 lv/nv，用户多半写 lu/nu，查询与索引两边一起折。
PINYIN_FOLD = [["v", "u"]]
# 缺字占位符不参与拼音：源数据用它们表示「有音无字」，pypinyin 却给得出一本正经的读音
# （囗 → wei），照搬会让 400 多条无字记录在搜 wei 时全部冒出来。
SKIP_CHARS = "囗□"

# 音标归一：先删掉这些码位区间里的字符（声调数字、五度标记、组合变音符、长短音、重音）。
IPA_STRIP = [
    ["00B2", "00B2"],  # ²
    ["00B3", "00B3"],  # ³
    ["00B7", "00B7"],  # · 音节分隔符
    ["00B9", "00B9"],  # ¹
    ["0030", "0039"],  # ASCII 声调数字 0-9
    ["02C8", "02C8"],  # ˈ 主重音
    ["02CC", "02CC"],  # ˌ 次重音
    ["02D0", "02D0"],  # ː 长音
    ["02D1", "02D1"],  # ˑ 半长音
    ["02E5", "02EC"],  # ˥˦˧˨˩ 五度声调字母与 ˪˫
    ["0300", "036F"],  # 组合变音符（鼻化、清化、卷舌、送气、连音）
    ["1DC0", "1DFF"],  # 组合补充
    ["2022", "2022"],  # • 分隔符
    ["203F", "203F"],  # ‿ 连音符
    ["2070", "209F"],  # 上标与下标数字
    ["20D0", "20FF"],  # 符号用组合符
    ["A70D", "A70E"],  # ꜍ ꜎ 声调修饰符
    ["A712", "A712"],  # ꜒ 声调修饰符
    ["FE20", "FE2F"],  # 半标记
]

# 近音规则表：按顺序做整串字面替换。分六步，顺序不能调换。
IPA_FOLD = [
    # 1 送气与协同发音修饰符
    ["ʰ", ""], ["ʷ", ""], ["ʲ", ""], ["ˠ", ""], ["ˤ", ""], ["ˡ", ""], ["˞", ""],
    # 2 喉塞音的常见异写
    ["ˀ", "ʔ"], ["ʼ", "ʔ"], ["’", "ʔ"], ["'", "ʔ"],
    # 3 单音段归一。先展开连字与修饰字母，再做主表：
    #   这样 tʧ 展开出的 ʃ 才会被后面的 ʃ→s 抓住，最后归到塞擦音。
    ["ʣ", "dz"], ["ʥ", "dʑ"], ["ʦ", "ts"], ["ʧ", "tʃ"], ["ʨ", "tɕ"],
    ["ᵇ", "b"], ["ᵊ", "ə"], ["ᵍ", "g"], ["ᵘ", "u"],
    ["ʈ", "t"], ["ɖ", "d"], ["q", "k"], ["ɢ", "k"], ["c", "k"], ["ɟ", "k"],
    ["ɓ", "b"], ["ɗ", "d"],
    ["ɸ", "f"], ["β", "v"], ["θ", "s"], ["ð", "z"],
    ["ʃ", "s"], ["ʒ", "z"], ["ʂ", "s"], ["ʐ", "z"], ["ɕ", "s"], ["ʑ", "z"],
    ["ç", "x"], ["ʝ", "x"], ["χ", "x"], ["ʁ", "x"], ["ɣ", "x"],
    ["ħ", "h"], ["ʕ", "h"], ["ɦ", "h"], ["ɧ", "h"],
    ["ŋ", "ng"], ["ɴ", "ng"], ["ɲ", "n"], ["ɳ", "n"], ["ȵ", "n"],
    ["ɫ", "l"], ["ɬ", "l"], ["ɭ", "l"], ["ł", "l"],
    ["ɹ", "r"], ["ɾ", "r"], ["ʀ", "r"], ["ɽ", "r"],
    ["ʍ", "w"], ["ʋ", "w"], ["ɥ", "y"],
    ["ɿ", "ɨ"], ["ʅ", "ɨ"], ["ʮ", "ɨ"], ["ʯ", "ɨ"], ["ɯ", "ɨ"],
    ["ɘ", "ə"], ["ɤ", "ə"], ["ʌ", "ə"], ["ʚ", "ə"], ["ɜ", "ə"], ["ɚ", "ə"], ["ɝ", "ə"],
    ["ɵ", "o"], ["ɷ", "o"], ["ʉ", "u"], ["ɒ", "ɔ"],
    ["ɡ", "g"], ["ı", "i"],
    ["ɐ", "a"], ["ɑ", "a"], ["ᴀ", "a"],
    ["ɛ", "e"], ["ᴇ", "e"],
    ["ɪ", "i"], ["ʊ", "u"], ["ʏ", "y"],
    # 4 双字母归一（塞擦音与后鼻音先换成占位符，避免被单字母规则拆开）
    ["ng", "N"], ["ts", "T"], ["dz", "D"],
    # 5 同部位清浊归并
    ["b", "p"], ["d", "t"], ["g", "k"], ["D", "t"], ["T", "t"], ["z", "s"], ["v", "f"],
    # 6 前后鼻音归并
    ["N", "n"],
]

# 只用于 --check 在没有 pypinyin 时做的结构性覆盖核对。
HAN_RANGES = ((0x3400, 0x4DBF), (0x4E00, 0x9FFF), (0xF900, 0xFAFF), (0x20000, 0x323AF))

HEADER = (
    "// 拼音与音标近音检索索引，由 analysis/build_pinyin.py 生成，请勿手工修改。\n"
    "// 读音来自本机 pypinyin 离线词表，全程不联网；词级消歧后按字存表。\n"
)


# --------------------------------------------------------------------------- #
# 读数据：与 lexicon-search.js 的 combine / adaptExtension / hydrate 保持一致
# --------------------------------------------------------------------------- #

def _text(value) -> str:
    return value.strip() if isinstance(value, str) else ""


def _load(name: str):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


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
    source = record.get("source") or record.get("sourceId") or ""
    return {
        **record,
        "id": record.get("id") or f"ext-{index}",
        "place": record.get("place") or record.get("placeId") or "",
        "source": source,
        "type": record.get("type") or "survey",
        "era": record.get("era") or era,
        "entry": "character" if entries.get(source) == "character" else "word",
        "ext": True,
        "form": word,
        "ipa": _text(record.get("phonetic")),
        "concept": _text(record.get("concept")),
        "glossText": _text(record.get("gloss")),
    }


def _adapt_extension(payload, entries: dict):
    if not isinstance(payload, dict):
        return None
    records = payload.get("records") if isinstance(payload.get("records"), list) else []
    places = payload.get("places") if isinstance(payload.get("places"), list) else []
    eras = payload.get("eras") if isinstance(payload.get("eras"), list) else []
    raw_sources = payload.get("sources") if isinstance(payload.get("sources"), dict) else {}
    if not records or not places:
        return None
    era = eras[0] if eras else MODERN_ERA
    rows = [record for record in records if isinstance(record, dict)]
    return {
        "places": [
            {**place, "name": place.get("name") or place.get("nameUpstream") or place["id"],
             "kind": place.get("kind") or "survey"}
            for place in places if isinstance(place, dict) and place.get("id")
        ],
        "concepts": [],
        "sources": {key: _normalize_source(key, value) for key, value in raw_sources.items()
                    if isinstance(value, dict)},
        "records": [_adapt_record(record, index, era, entries) for index, record in enumerate(rows)],
    }


def load_payload() -> dict:
    """主词表 + 补充词表 + site-copy.json 里列出的扩展语料，规则同 tests/expected.py。"""
    payload = _load("lexicon-records.json")
    supplement_path = DATA / "survey-supplement.json"
    if supplement_path.exists():
        payload = _combine(payload, _load("survey-supplement.json"))
    copy = _load("site-copy.json")
    entries = copy.get("extensionEntries") if isinstance(copy.get("extensionEntries"), dict) else {}
    for name in copy.get("extensions") or []:
        path = DATA / str(name)
        if not path.exists():
            continue
        extension = _adapt_extension(json.loads(path.read_text(encoding="utf-8")), entries)
        if extension:
            payload = _combine(payload, extension)
    return payload


def _combine(base: dict, extra: dict) -> dict:
    places = {place["id"]: place for place in base["places"]}
    for place in extra["places"]:
        places[place["id"]] = place
    return {
        "places": list(places.values()),
        "sources": {**(base.get("sources") or {}), **(extra.get("sources") or {})},
        "concepts": list(base.get("concepts") or []) + list(extra.get("concepts") or []),
        "records": list(base["records"]) + list(extra["records"]),
    }


def searchable_values(payload: dict) -> set:
    """所有会被浏览器端取拼音的子字段值，顺序与 lexicon-search.js 的 fieldTexts 一致。"""
    concepts_by_name = {c["name"]: c for c in payload.get("concepts", []) if not c.get("parameterId")}
    concepts_by_id = {c["id"]: c for c in payload.get("concepts", [])}
    places_by_id = {place["id"]: place for place in payload["places"]}
    values: set = set()

    def add(value):
        if isinstance(value, str) and value != "":
            values.add(value)

    for record in payload["records"]:
        concept = (concepts_by_id.get(record.get("conceptId")) if record.get("conceptId")
                   else concepts_by_name.get(record.get("concept"))) or {}
        place = places_by_id.get(record.get("place")) or {}
        character = record.get("entry") == "character"
        historical = record.get("type") == "historical"

        # form：词形、简体检索键、原书词形、历史异名
        add(record.get("form") or "")
        add(record.get("formKey") or "")
        add(record.get("sourceForm") or "")
        if historical:
            add(" ".join(record.get("formAliases") or []))

        # concept：字音条目的 concept 是释义，不进检索域
        if not character:
            add(record.get("concept") or "")
            add(concept.get("gloss") or "")
            aliases = list(concept.get("aliases") or [])
            if historical:
                aliases += list(record.get("aliases") or [])
            add(" ".join(aliases))
            add(concept.get("pinyin") or "")
            add(concept.get("pinyinKey") or "")
            add(concept.get("english") or "")
            add(record.get("glossText") or "")

        # place：调查地名、原称、历史地名键与范围、方言区、省份
        add(place.get("name") or record.get("place") or "")
        add(place.get("nameUpstream") or "")
        if historical:
            add(place.get("placeKey") or "")
            add(record.get("scope") or "")
        add(place.get("group") or "")
        add(place.get("region") or "")
        add(place.get("province") or "")
    return values


# --------------------------------------------------------------------------- #
# 生成
# --------------------------------------------------------------------------- #

def _pypinyin():
    try:
        import pypinyin
    except ImportError as error:  # pragma: no cover - 只在缺依赖时走到
        raise SystemExit(
            "需要 pypinyin（离线词表，MIT）：pip install pypinyin\n" + str(error)
        )
    return pypinyin


def build(payload: dict) -> dict:
    pypinyin = _pypinyin()
    from pypinyin import Style

    def readings(value: str, heteronym: bool = False):
        return pypinyin.pinyin(value, style=Style.NORMAL, heteronym=heteronym, errors=lambda _: [])

    values = searchable_values(payload)

    def clean(value: str) -> str:
        return "".join(char for char in value if char not in SKIP_CHARS)

    # 1) 逐字主读音：只有 pypinyin 给得出读音的字才进表，其余字在浏览器端贡献空串。
    chars: dict = {}
    polyphonic: list = []
    for value in values:
        for char in clean(value):
            if char in chars or not char.strip():
                continue
            single = readings(char)
            primary = single[0][0] if single and single[0] else ""
            if not primary:
                chars[char] = ""
                continue
            chars[char] = primary
            every = readings(char, heteronym=True)
            if every and len(set(every[0])) > 1:
                polyphonic.append(char)
    chars = {char: reading for char, reading in chars.items() if reading}

    # 2) 词级消歧：只有与「逐字主读音拼接」不同的串才写进 phrases（键保留原串）。
    def by_char(value: str) -> list:
        return [chars[char] for char in clean(value) if char in chars]

    def word_reading(value: str) -> list:
        return [item[0] for item in readings(clean(value)) if item]

    phrases: dict = {}
    for value in values:
        word = word_reading(value)
        if word != by_char(value):
            phrases[value] = word

    # 3) 自检：浏览器端按 chars/phrases 复算的结果必须与 pypinyin 逐字一致。
    for value in values:
        expected = word_reading(value)
        actual = phrases.get(value) or by_char(value)
        if expected != actual:
            raise SystemExit(f"拼音复算不一致：{value!r} {expected} != {actual}")

    return {
        "version": INDEX_VERSION,
        "generatedBy": "analysis/build_pinyin.py",
        "source": {
            "name": "pypinyin",
            "version": getattr(pypinyin, "__version__", ""),
            "license": "MIT",
            "note": "读音来自 pypinyin 自带的离线词表；phrases 只收词级读音与逐字主读音不同的串。",
        },
        "minLength": MIN_LENGTH,
        "initials": True,
        "near": True,
        "skip": SKIP_CHARS,
        "pinyinFold": PINYIN_FOLD,
        "counts": {"chars": len(chars), "phrases": len(phrases), "polyphonic": len(polyphonic)},
        "chars": dict(sorted(chars.items())),
        "phrases": dict(sorted(phrases.items())),
        "polyphonic": "".join(sorted(set(polyphonic))),
        "ipa": {"strip": IPA_STRIP, "fold": IPA_FOLD},
    }


def render(index: dict) -> str:
    return HEADER + "window.ATLAS_PINYIN = " + json.dumps(
        index, ensure_ascii=False, separators=(",", ":")
    ) + ";\n"


def load_committed() -> dict:
    text = INDEX_PATH.read_text(encoding="utf-8")
    return json.loads(text.split("=", 1)[1].strip().rstrip(";"))


def _is_han(char: str) -> bool:
    code = ord(char)
    return any(start <= code <= end for start, end in HAN_RANGES)


def structural_check(payload: dict) -> tuple:
    """不依赖 pypinyin 的核对：常量是否一致、phrases 里的串是否还在 data/ 里。

    返回（问题列表，不在索引里的汉字）。汉字覆盖只作提示不作问题：build() 只收
    pypinyin 给得出读音的字，缺 pypinyin 时分不清「读不出读音」与「索引过期」，
    当成问题只会误报。装上 pypinyin 走逐字节比对，那条路径才查得准。
    """
    problems: list = []
    index = load_committed()
    chars = index.get("chars") or {}
    phrases = index.get("phrases") or {}
    values = searchable_values(payload)
    for key, expected in (("version", INDEX_VERSION), ("minLength", MIN_LENGTH),
                          ("initials", True), ("near", True), ("skip", SKIP_CHARS),
                          ("pinyinFold", PINYIN_FOLD),
                          ("ipa", {"strip": IPA_STRIP, "fold": IPA_FOLD})):
        if index.get(key) != expected:
            problems.append(f"{key} 与脚本里的常量不一致")
    unknown = sorted(key for key in phrases if key not in values)
    if unknown:
        problems.append(f"phrases 里有 data/ 中不存在的串：{unknown[:5]}")
    missing = sorted({char for value in values for char in value
                      if _is_han(char) and char not in SKIP_CHARS
                      and char not in chars and value not in phrases})
    return problems, missing


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对浏览器端拼音索引")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)

    payload = load_payload()
    if args.check:
        if not INDEX_PATH.exists():
            print(f"缺少 {INDEX_PATH.relative_to(ROOT)}")
            return 1
        try:
            expected = render(build(payload))
        except SystemExit as error:
            print(f"未安装 pypinyin，只做结构性核对：{error}")
            problems, missing = structural_check(payload)
            for problem in problems:
                print("✗", problem)
            if missing:
                print(f"· {len(missing)} 个汉字不在索引里（{' '.join(missing[:10])} …）："
                      "pypinyin 读不出读音的字按设计不进表，缺 pypinyin 时分不清是这一种还是索引过期，"
                      "装上 pypinyin 走逐字节比对。")
            print("结构性核对" + ("未通过" if problems else "通过（未做逐字节比对，未核对汉字覆盖）"))
            return 1 if problems else 0
        committed = INDEX_PATH.read_text(encoding="utf-8")
        if committed != expected:
            print("✗ data/pinyin-index.js 与源数据不一致，请重新运行 python analysis/build_pinyin.py")
            return 1
        index = load_committed()
        print(f"✓ data/pinyin-index.js 与源数据一致（字 {index['counts']['chars']}、"
              f"消歧串 {index['counts']['phrases']}、多音字 {index['counts']['polyphonic']}）")
        return 0

    INDEX_PATH.write_text(render(build(payload)), encoding="utf-8")
    index = load_committed()
    print(f"已写入 {INDEX_PATH.relative_to(ROOT)}：字 {index['counts']['chars']}、"
          f"消歧串 {index['counts']['phrases']}、多音字 {index['counts']['polyphonic']}，"
          f"{INDEX_PATH.stat().st_size} 字节")
    return 0


if __name__ == "__main__":
    sys.exit(main())
