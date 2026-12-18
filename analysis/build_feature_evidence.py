"""生成「中国历史方言地图」第一步的证据表：先地方、再特征、后分区。

运行方式（仓库根目录）::

    python analysis/build_feature_evidence.py           # 重新生成 data/feature-evidence.json
    python analysis/build_feature_evidence.py --check   # 只核对已提交产物，不写文件

产物：``data/feature-evidence.json``。**只新增文件，不修改任何既有文件。**

本脚本只做「读证据」，不做分区：

* 每行 = 一个地方或一个指向明确的人群（``units``），跨期共用同一个 id；每列 = 一个年代
  （``units[].cells[periodId]``）。
* 每条观察（``observations``）保存：对象时间区间、成书（见证）时间、转引时间、来源、原文位置、
  来源链、当时地名、候选位置与精度、说话人、语体、特征类型、义项、值、异读、不确定性。
* 位置分两层：``units[].positions`` 只放可标点的具体地点（城址点，带经纬度）；``units[].candidatePositions``
  是释地候选（治所锚点），只说明「这个地名可能指哪里」，不上图、不参与聚类。
* 旧图的共识范围、现代方言归属、旧图多边形**一律不作为证据、标签或位置**：
  ``dialectName`` / ``dialectNameBasis`` 不读入；region / contact / migration 的 ``coordinates``
  不读入；``basis`` 只对 ``kind == "unlocated"`` 的记录挖引文（见 RULES）。
* 核不出来的字段留空并写明原因，不把推测当证据。

口径与判定规则全部写在下方常量里，命中哪条规则、匹配到哪个词都随观察一起存盘，便于复核。
"""

from __future__ import annotations

import argparse
import hashlib
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
TARGET = DATA / "feature-evidence.json"

ATLAS_JS = DATA / "atlas-data.js"
PERIODS_JS = DATA / "historical-periods.js"
LEXICON_JSON = DATA / "historical-lexicon.json"
TRACKS_JSON = DATA / "historical-tracks.json"
RECORD_META_JSON = DATA / "historical-record-meta.json"
DATES_JSON = DATA / "historical-dates.json"
REGION_COUNTIES_JSON = DATA / "historical-region-counties.json"

ATLAS_PREFIX = "window.ATLAS_DATA = "
PERIODS_PREFIX = "window.ATLAS_PERIODS = "

# ---------------------------------------------------------------------------
# 规则表。全部机械执行，命中的规则名与匹配到的词随观察存盘。
# ---------------------------------------------------------------------------

LEVELS = ["城邑", "宽泛地名", "政区代理", "接触带", "迁徙群体"]
REGISTERS = ["口语", "读书音", "评音", "转引", "行政背景"]
FEATURE_TYPES = ["语音对应", "词汇", "语法", "作者评音", "风俗记述"]

# 编者给某些记录起的名字不是地名，而是说明性标签。这些记录的语言证据真实存在，
# 但无法落到任何地方，所以照常立行、照常计入证据，只是标出 isPlace=false，
# 供「同期候选区」一步排除。清单逐条写明依据，便于复核。
NON_PLACE_DESIGNATIONS = {
    "不带地域标签的方音举例": "atlas-data.js 该记录 basis 自述：原文未指明这些读法属于哪一地",
}

# 稀疏期判定阈值（写进 stats.rules，供复核）
SPARSE_MAX_EVIDENCE = 10

# 书类判定：按顺序命中第一条。序跋先判，避免《切韵序》被算成韵书。
SOURCE_KIND_RULES: list[tuple[str, list[str]]] = [
    ("序跋", ["序", "跋", "起例"]),
    ("音义字书", [
        "音义", "音義", "说文", "說文", "释名", "釋名", "玉篇", "尔雅", "爾雅", "广雅", "廣雅",
        "字书", "字書", "埤苍", "埤蒼", "字苑", "苍颉", "倉頡", "类篇", "類篇", "集韵", "集韻",
        "广韵", "廣韻", "韵英", "韻英", "通俗文", "集训", "集训", "古今正字", "一切经音义",
        "一切經音義", "随函录", "隨函錄", "经音义", "經音義",
    ]),
    ("韵书", ["切韵", "切韻", "中原音韵", "中原音韻", "韵书", "韻書", "礼部韵略", "禮部韻略"]),
    ("农书", ["齐民要术", "齊民要術", "农政全书", "農政全書", "农书", "農書"]),
    ("史志", [
        "史记", "史記", "汉书", "漢書", "后汉书", "後漢書", "三国志", "三國志", "晋书", "晉書",
        "宋书", "宋書", "魏书", "魏書", "隋书", "隋書", "旧唐书", "舊唐書", "新唐书", "新唐書",
        "宋史", "元史", "明史", "清史稿", "地理志", "州郡志", "郡国志", "郡國志", "地形志",
        "华阳国志", "華陽國志", "蛮书", "蠻書", "云南志", "雲南志",
    ]),
    ("方志", [
        "府志", "县志", "縣志", "台湾府志", "臺灣府志", "云南志略", "雲南志略", "桂海虞衡志",
        "太平寰宇记", "太平寰宇記", "广东新语", "廣東新語", "岭外代答", "嶺外代答", "诸蕃志",
        "諸蕃志", "岭表录异", "嶺表錄異", "北户录", "北戶錄", "南越志", "广州记", "廣州記",
    ]),
    ("笔记", [
        "笔记", "筆記", "燕谈录", "燕談錄", "志林", "梦华录", "夢華錄", "漫钞", "漫鈔", "夜话",
        "夜話", "可谈", "可談", "类稿", "類稿", "赘语", "贅語", "新语", "新語", "志余", "志餘",
        "小记", "小記", "杂俎", "雜俎", "丛抄", "叢抄", "稗类钞", "稗類鈔", "野获编", "野獲編",
        "菽园杂记", "菽園雜記", "客座赘语", "客座贅語", "鸡肋编", "雞肋編", "冷斋夜话",
        "冷齋夜話", "萍洲可谈", "萍洲可談", "云麓漫钞", "雲麓漫鈔", "老学庵笔记", "老學庵筆記",
        "渑水燕谈录", "澠水燕談錄", "东坡志林", "東坡志林", "东京梦华录", "東京夢華錄",
        "七修类稿", "七修類稿", "西湖游览志余", "西湖遊覽志餘", "五杂俎", "五雜俎", "闽小记",
        "閩小記", "梦溪笔谈", "夢溪筆談", "博物志", "古今注", "通俗编", "通俗編", "日知录",
        "日知錄", "本草纲目", "本草綱目", "世说新语", "世說新語", "颜氏家训", "顏氏家訓",
        "爱日斋丛抄", "愛日齋叢抄", "闲情偶寄", "閑情偶寄", "云谷杂记", "雲谷雜記",
        "能改斋漫录", "能改齋漫錄", "癸辛杂识", "癸辛雜識", "齐东野语", "齊東野語",
    ]),
]

# 评音：作者对某地语音的评价或规范判断。
RE_EVALUATIVE = re.compile(
    r"莫辯|莫辩|[傷伤]於[輕轻][淺浅浮]|[傷伤][輕轻][淺浅]|失於[重輕][濁浊淺浅]|"
    r"[語语音字讀读聲声俗]訛|四聲訛|四声讹|不辨|不分|最正|正音|正語|正语|不取|不如|"
    r"取韻尤遠|取韵尤远|難為准定|难为准定|語之病|语之病|語病|语病|未安|"
    r"四海同音|天下之正音|宗[\u4e00-\u9fff]{0,3}之音"
)

# 音注：反切（X反）与直音（音X）。
RE_FANQIE = re.compile(r"(?<![相反])[\u4e00-\u9fff]{1,4}反(?!切|應|应|對|对|覆|復|复|正)")
RE_ZHIYIN = re.compile(r"音[\u4e00-\u9fff](?!義|义|韻|韵|書|书|訛|讹|變|变|注|切|反|聲|声|樂|乐|律)")

# 当地说法：某地谓/呼/名/曰某。
# 「爲」（U+7232）与「為」（U+70BA）两种写法都要覆盖：古籍引文多用「爲」，
# 漏掉会把「北人呼駿馬爲賀蘭」「故揚豫以東謂瀉爲吐也」这类明显的当地说法判成空语体。
RE_LOCAL = re.compile(
    r"謂之|谓之|謂為|謂爲|谓为|呼為|呼爲|呼为|呼作|名之為|名之爲|名之为|名之|別稱|别称|"
    r"通語|通语|通謂|通谓|所名|所呼|所稱|所称|"
    r"土語|土语|土言|俚語|俚语|俗語|俗语|方言|語曰|语曰|行此音|俗呼|俗謂|俗谓|"
    r"[\u4e00-\u9fff]{1,6}謂[\u4e00-\u9fff\u2e80-\u2fff]{1,10}[曰為爲为]|"
    r"(?<![所無无何不非])[\u4e00-\u9fff]{0,7}謂[\u4e00-\u9fff]{1,8}|"
    r"呼[「『]?[\u4e00-\u9fff]{0,10}[為爲为曰]|"
    r"呼[「『][^「」『』]{1,20}[」』]|"
    r"(?<![所無无何不非])[稱称][「『]?[^\s]{0,12}[為爲为]|"
    r"[\u4e00-\u9fff]{1,6}以[\u4e00-\u9fff]{1,10}言之|"
    r"名[\u4e00-\u9fff]{1,4}[為爲为][\u4e00-\u9fff]{1,6}|"
    r"[\u4e00-\u9fff]{1,4}曰[\u4e00-\u9fff]{1,6}"
)

# 语言内容总标记：命中即认为该条与语言有关；不命中即「行政背景」。
# 发音部位词（舌腹／舌頭／橫口合脣／踧口開脣等）也算语言内容：
# 《释名》天、風两条只靠发音部位区分地域，若不计入会把东汉最直接的语音地理证据漏掉。
RE_LANGUAGE_ANY = re.compile(
    r"謂|谓|呼|曰|言語|语言|語|语|音|聲|声|讀|读|切|反|韻|韵|調|调|稱|称|"
    r"字書|字书|方言|土語|土语|俗語|俗语|俚語|俚语|"
    r"舌腹|舌頭|舌头|橫口|横口|合脣|合唇|踧口|開脣|开唇|發音部位|发音部位"
)

# 语音对应：反切、直音、单字替换、声调、发音部位、方音名称。
RE_PHONETIC = re.compile(
    r"讀音|读音|反切|音注|字音|方音|土音|吳音|吴音|秦音|楚音|蜀音|江南音|川音|經音|经音|音訛|音讹|"
    r"去聲似|平聲似|上聲似|去声似|平声似|上声似|四聲|四声|聲調|声调|聲類|声类|入聲|入声|"
    r"舌腹|舌頭|舌头|橫口|横口|合脣|合唇|踧口|開脣|开唇|發音部位|发音部位|"
    r"[訛讹][呼稱称谓][\u4e00-\u9fff][為爲为][\u4e00-\u9fff]|"
    r"[訛讹][\u4e00-\u9fff][為爲为][\u4e00-\u9fff]"
)

# 语法：语助、虚词、句末。
RE_GRAMMAR = re.compile(r"語助|语助|語氣|语气|虛詞|虚词|句末|句尾|助詞|助词|語尾|语尾")

# 风俗记述。
RE_CUSTOM = re.compile(
    r"風俗|风俗|歲時|岁时|禮俗|礼俗|婚娶|婚嫁|喪禮|丧礼|祭祀|節俗|节俗|習俗|习俗|同俗|俗尚"
)

# scope 里常见的地域词，用来提示「scope 与记录地名不一致」。
SCOPE_REGION_WORDS = [
    "秦晉", "秦晋", "齊魯", "齐鲁", "江南", "江北", "河北", "山東", "山东", "關中", "关中",
    "關西", "关西", "關東", "关东", "中原", "北人", "南人", "吳人", "吴人", "楚人", "蜀人",
    "杭人", "秦", "晉", "晋", "齊", "齐", "楚", "吳", "吴", "蜀", "燕", "趙", "赵", "魏",
    "宋", "魯", "鲁", "周", "鄭", "郑", "陳", "陈", "蔡", "衛", "卫", "韓", "韩", "梁", "益",
    "涼州", "凉州", "益州", "揚州", "扬州", "荊州", "荆州", "幽州", "冀州", "兗州", "兖州",
    "青徐", "海岱", "江淮", "河濟", "河济", "趙魏", "赵魏", "周洛", "韓魏", "韩魏",
]

# 地域词表编译成正则：与语音对应词表同时命中时，说明引文在描述「某地人怎么读」，
# 语体按口语记（见 classify 的 R7）。长词优先，避免「秦」抢在「秦晉」前面。
RE_REGION_HINT = re.compile(
    "|".join(re.escape(word) for word in sorted(SCOPE_REGION_WORDS, key=lambda w: (-len(w), w)))
)

_CN_DIGITS = {
    "〇": "0", "零": "0", "一": "1", "二": "2", "两": "2", "三": "3", "四": "4",
    "五": "5", "六": "6", "七": "7", "八": "8", "九": "9",
}
_NUM_CHARS = "零〇一二三四五六七八九十百千两0-9"
RE_VOLUME = re.compile(
    r"卷\s*第?\s*([" + _NUM_CHARS + r"]+)(?:\s*至\s*卷?\s*第?\s*([" + _NUM_CHARS + r"]+))?"
)
RE_VOLUME_ALT = re.compile(r"第\s*([" + _NUM_CHARS + r"]+)\s*卷")
RE_BOOK = re.compile(r"《([^》]+)》")
RE_QUOTE = re.compile(r"「([^「」]{4,})」")
RE_CITE = re.compile(r"引《([^》]+)》")
RE_TRAILING_GLOSS = re.compile(r"（[^（）]*）\s*$")

# 《说文》系字书的构字成分标记：「从 X 从 Y」「从 X 聲」里的 X 不是被记的词形。
COMPONENT_MARKERS = ("从", "從")


class SourceError(RuntimeError):
    """源数据读不出来或自相矛盾。"""


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


def load_js(path: Path, prefix: str) -> dict:
    text = path.read_text(encoding="utf-8")
    index = text.index(prefix)
    body = text[index + len(prefix):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def load_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


# ---------------------------------------------------------------------------
# 小工具
# ---------------------------------------------------------------------------


def cn_int(text: str) -> int | None:
    """把「五十四」「一〇九」「4」这类卷次写法归一成整数；认不出来返回 None。"""
    total = 0
    section = 0
    num = 0
    seen = False
    for ch in text:
        if ch in _CN_DIGITS:
            num = num * 10 + int(_CN_DIGITS[ch])
            seen = True
        elif ch.isdigit():
            num = num * 10 + int(ch)
            seen = True
        elif ch == "十":
            section += (num or 1) * 10
            num = 0
            seen = True
        elif ch == "百":
            section += (num or 1) * 100
            num = 0
            seen = True
        elif ch == "千":
            section += (num or 1) * 1000
            num = 0
            seen = True
        else:
            return None
    if not seen:
        return None
    return section + num


def volume_of(*texts: str | None) -> str:
    """从来源名／定位里取卷次，归一成「卷N」或「卷N至卷M」。"""
    for text in texts:
        if not text:
            continue
        match = RE_VOLUME.search(text)
        if match:
            start = cn_int(match.group(1))
            if start is None:
                continue
            label = f"卷{start}"
            if match.group(2):
                end = cn_int(match.group(2))
                if end is not None:
                    label += f"至卷{end}"
            return label
    for text in texts:
        if not text:
            continue
        match = RE_VOLUME_ALT.search(text)
        if match:
            start = cn_int(match.group(1))
            if start is not None:
                return f"卷{start}"
    return ""


def work_of(name: str) -> tuple[str, str]:
    """从来源名里取（作者, 书名）。取不到书名时整串当书名。"""
    match = RE_BOOK.search(name or "")
    if not match:
        return ("", (name or "").strip())
    title = match.group(1)
    author = (name or "")[: match.start()]
    author = re.sub(r"[（(].*$", "", author).strip(" ·、，,。；;：:")
    return (author, title)


def chain_id_of(name: str, locator: str | None = None) -> str:
    """来源链 id 的写法：作者《书名》|卷次。"""
    author, title = work_of(name)
    author = re.sub(r"等$", "", author).strip()
    volume = volume_of(name, locator)
    head = f"{author}《{title}》" if author else f"《{title}》"
    return f"{head}|{volume}"


def source_kind_of(name: str, title: str) -> tuple[str, str]:
    """按书名／来源名判定书类，返回（书类, 命中的词）。"""
    if title.endswith("序") or title.endswith("跋") or "起例" in (name or ""):
        return ("序跋", title if title.endswith(("序", "跋")) else "起例")
    for kind, keywords in SOURCE_KIND_RULES:
        for keyword in keywords:
            if keyword in (name or "") or keyword in title:
                return (kind, keyword)
    return ("其他", "")


def split_designations(raw: str) -> list[str]:
    """按「／」拆分编者并列的多个地名；括号内的「／」不拆。"""
    parts: list[str] = []
    depth = 0
    current = ""
    for ch in raw or "":
        if ch == "（":
            depth += 1
        elif ch == "）":
            depth = max(0, depth - 1)
        if ch == "／" and depth == 0:
            parts.append(current)
            current = ""
        else:
            current += ch
    parts.append(current)
    out: list[str] = []
    for part in parts:
        part = part.strip()
        if part and part not in out:
            out.append(part)
    return out


def strip_gloss(designation: str) -> tuple[str, str]:
    """去掉结尾的编者括注，返回（地名, 括注）。"""
    match = RE_TRAILING_GLOSS.search(designation)
    if not match:
        return (designation, "")
    base = designation[: match.start()].strip()
    gloss = match.group(0).strip("（）").strip()
    if not base:
        return (designation, "")
    return (base, gloss)


def appears_as_word_form(text: str, value: str) -> bool:
    """词形是否在引文里以「被记的词」的身份出现。

    《说文》系字书的「从 X 从 Y」「从 X 聲」里，X 只是构字成分，不是被记的词形。
    记录级引文若只在这种位置出现某个字（如「秦謂之筆。从聿从竹。」里的「聿」），
    不能据此认定该词形已在本记录立项，否则会把别的记录的语言证据当成复录删掉。
    """
    start = 0
    while True:
        hit = text.find(value, start)
        if hit < 0:
            return False
        if hit == 0 or text[hit - 1] not in COMPONENT_MARKERS:
            return True
        start = hit + 1


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    radius = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * radius * math.asin(math.sqrt(a))


def speaker_kind_of(scope: str | None) -> tuple[str, str]:
    """按人群限定词判定说话人类型，返回（类型, 命中的词）。"""
    if not scope:
        return ("整片地域（引文未另限人群）", "")
    for token in ("士人", "士庶", "士大夫", "學士", "学士", "儒"):
        if token in scope:
            return ("士人", token)
    for token in ("城郭", "居民", "市井", "田里", "村"):
        if token in scope:
            return ("居民", token)
    if "通語" in scope or "通语" in scope:
        return ("通语", "通語")
    for token in ("鄙", "俚", "俗"):
        if token in scope:
            return ("俚俗", token)
    if scope.endswith("人"):
        return ("某地人", scope[-2:])
    return ("地域限定", "")


def parse_attribution_chain(text: str | None) -> dict | None:
    """把 recordMeta.attributionChain 解析成来源链关系。"""
    if not text:
        return None
    parts = [p.strip() for p in re.split(r"→|->|—>", text) if p.strip()]
    if len(parts) >= 2 and "转引" in parts[-1]:
        first = RE_BOOK.search(parts[0])
        last = RE_BOOK.search(parts[-1])
        return {
            "citedWork": first.group(1) if first else None,
            "citedBy": last.group(1) if last else None,
            "role": "转引",
            "evidence": text,
        }
    if "非转引" in text or "自注" in text:
        return {"citedWork": None, "citedBy": None, "role": "自注（非转引）", "evidence": text}
    if "转引" in text:
        first = RE_BOOK.search(text)
        return {
            "citedWork": first.group(1) if first else None,
            "citedBy": None,
            "role": "转引",
            "evidence": text,
        }
    return None


# ---------------------------------------------------------------------------
# 主流程
# ---------------------------------------------------------------------------


def build() -> dict:
    atlas = load_js(ATLAS_JS, ATLAS_PREFIX)
    periods_doc = load_js(PERIODS_JS, PERIODS_PREFIX)
    lexicon = load_json(LEXICON_JSON)
    tracks = load_json(TRACKS_JSON)
    record_meta_doc = load_json(RECORD_META_JSON)
    dates_doc = load_json(DATES_JSON)
    region_counties = load_json(REGION_COUNTIES_JSON)

    atlas_sources: dict[str, list] = atlas.get("sources", {})
    record_meta: dict = record_meta_doc.get("recordMeta", {})
    lexicon_places_meta: dict = record_meta_doc.get("lexiconPlacesMeta", {})
    date_entries: dict[str, dict] = {e["date"]: e for e in dates_doc.get("entries", [])}
    periods: list[dict] = periods_doc["periods"]
    period_by_id = {p["id"]: p for p in periods}
    period_records: dict = periods_doc["records"]
    axis = periods_doc.get("axis", {})
    axis_start = axis.get("yearStart", periods[0]["yearStart"])
    axis_end = axis.get("yearEnd", periods[-1]["yearEnd"])

    def period_of_interval(year_start: int, year_end: int) -> str | None:
        """按 date 串整体定期：取归一区间中点（超出轴范围时截到轴端），落在哪一期算哪一期。"""
        mid = (year_start + year_end) // 2
        mid = max(axis_start, min(axis_end, mid))
        for period in periods:
            if period["yearStart"] <= mid <= period["yearEnd"]:
                return period["id"]
        return None

    # ---------------- 记录 ----------------
    records: list[dict] = []
    for era in atlas.get("eras", []):
        for record in era.get("records", []):
            records.append(record)
    record_by_id = {r["id"]: r for r in records}

    track_role: dict[str, tuple[str, str]] = {}
    for track in tracks.get("tracks", []):
        for role, ids in (track.get("roles") or {}).items():
            for rid in ids:
                track_role[rid] = (track["id"], role)

    # ---------------- 来源链登记表 ----------------
    chains: dict[str, dict] = {}
    chain_by_title_volume: dict[tuple[str, str], list[str]] = {}

    def register_chain(name: str, locator: str | None, table: str, key: str) -> str:
        """同书同卷算同一条来源链；同书同卷但作者不同（不同文本）才另立。"""
        author, title = work_of(name)
        author = re.sub(r"等$", "", author).strip()
        volume = volume_of(name, locator)
        tv = (title, volume)
        cid = None
        for candidate in chain_by_title_volume.get(tv, []):
            existing_author = chains[candidate]["author"]
            if existing_author == author or not existing_author or not author:
                cid = candidate
                break
        if cid is None:
            head = f"{author}《{title}》" if author else f"《{title}》"
            cid = f"{head}|{volume}"
            if cid in chains:
                cid = f"{head}|{volume}|{key}"
            kind, kind_token = source_kind_of(name, title)
            chains[cid] = {
                "id": cid,
                "author": author,
                "title": title,
                "volume": volume,
                "sourceKind": kind,
                "sourceKindBasis": kind_token,
                "sourceKeys": {"historical-lexicon.json": [], "atlas-data.js": []},
                "names": [],
            }
            chain_by_title_volume.setdefault(tv, []).append(cid)
        elif author and not chains[cid]["author"]:
            chains[cid]["author"] = author
        entry = chains[cid]
        if key not in entry["sourceKeys"][table]:
            entry["sourceKeys"][table].append(key)
        if name and name not in entry["names"]:
            entry["names"].append(name)
        return cid

    lexicon_sources: dict = lexicon["sources"]
    lexicon_chain: dict[str, str] = {}
    for key, source in lexicon_sources.items():
        lexicon_chain[key] = register_chain(
            source.get("name", ""), source.get("locator"), "historical-lexicon.json", key
        )

    atlas_chain: dict[str, str] = {}
    for key, value in atlas_sources.items():
        name = value[0] if isinstance(value, list) and value else ""
        if name:
            atlas_chain[key] = register_chain(name, None, "atlas-data.js", key)

    # ---------------- 锚点：成书时间 / 转引时间 ----------------
    anchors_by_scope: dict[str, dict] = {}
    for entry in dates_doc.get("entries", []):
        for anchor in entry.get("anchors", []):
            scope = anchor.get("scope")
            if scope and scope not in anchors_by_scope:
                anchors_by_scope[scope] = {
                    "scope": scope,
                    "yearStart": anchor.get("yearStart"),
                    "yearEnd": anchor.get("yearEnd"),
                    "note": anchor.get("note"),
                    "fromDate": entry.get("date"),
                }

    def attestation_of(date_label: str | None, chain_ids: list[str]) -> dict:
        entry = date_entries.get(date_label or "")
        if entry and entry.get("attestation"):
            att = entry["attestation"]
            return {
                "yearStart": att.get("yearStart"),
                "yearEnd": att.get("yearEnd"),
                "note": att.get("note"),
                "basis": "historical-dates.json entries[].attestation",
            }
        for cid in chain_ids:
            chain = chains[cid]
            for scope in (f"source:{cid}", f"work:《{chain['title']}》", f"author:{chain['author']}"):
                anchor = anchors_by_scope.get(scope)
                if anchor and anchor.get("yearStart") is not None:
                    return {
                        "yearStart": anchor["yearStart"],
                        "yearEnd": anchor["yearEnd"],
                        "note": anchor["note"],
                        "basis": f"historical-dates.json anchors[{scope}]",
                    }
        return {
            "yearStart": None,
            "yearEnd": None,
            "note": None,
            "basis": None,
            "nullReason": "该条没有 attestation，来源也没有 source:/work:/author: 锚点，成书时间未核",
        }

    def citation_time_of(citation: dict | None) -> dict:
        if not citation or citation.get("role") != "转引":
            return {"yearStart": None, "yearEnd": None, "note": None, "basis": None,
                    "nullReason": "本条不是转引，没有转引时间"}
        cited_by = citation.get("citedBy")
        for scope, anchor in sorted(anchors_by_scope.items()):
            if not scope.startswith("witness:"):
                continue
            if cited_by and cited_by in scope:
                return {
                    "yearStart": anchor["yearStart"],
                    "yearEnd": anchor["yearEnd"],
                    "note": anchor["note"],
                    "basis": f"historical-dates.json anchors[{scope}]",
                }
        for scope, anchor in sorted(anchors_by_scope.items()):
            if scope.startswith("witness:"):
                return {
                    "yearStart": anchor["yearStart"],
                    "yearEnd": anchor["yearEnd"],
                    "note": anchor["note"],
                    "basis": f"historical-dates.json anchors[{scope}]",
                }
        return {"yearStart": None, "yearEnd": None, "note": None, "basis": None,
                "nullReason": "historical-dates.json 没有 witness: 锚点，转引时间未核"}

    def object_time_of(date_label: str | None) -> dict:
        entry = date_entries.get(date_label or "")
        if not entry:
            return {"label": date_label, "yearStart": None, "yearEnd": None, "precision": None,
                    "confidence": None, "openEnded": None, "labelAmbiguous": None,
                    "nullReason": "historical-dates.json 没有这个 date 串的条目，对象时间未核"}
        return {
            "label": entry["date"],
            "yearStart": entry.get("yearStart"),
            "yearEnd": entry.get("yearEnd"),
            "precision": entry.get("precision"),
            "confidence": entry.get("confidence"),
            "openEnded": entry.get("openEnded"),
            "labelAmbiguous": entry.get("labelAmbiguous"),
        }

    # ---------------- 行（地方 / 人群） ----------------
    units: dict[str, dict] = {}
    record_units: dict[str, list[str]] = {}

    def level_of(record: dict) -> str:
        if record.get("precision") == "政区代理示意":
            return "政区代理"
        kind = record.get("kind")
        if kind == "site":
            return "城邑"
        if kind in ("region", "unlocated"):
            return "宽泛地名"
        if kind == "contact":
            return "接触带"
        if kind == "migration":
            return "迁徙群体"
        return "宽泛地名"

    for record in records:
        level = level_of(record)
        raw = record.get("placeId") or record.get("name") or ""
        designation_source = "placeId" if record.get("placeId") else "name"
        ids: list[str] = []
        for part in split_designations(raw):
            base, gloss = strip_gloss(part)
            uid = f"unit:{level}:{base}"
            ids.append(uid)
            unit = units.get(uid)
            if unit is None:
                unit = {
                    "id": uid,
                    "designation": base,
                    "level": level,
                    "broadPlaceName": level == "宽泛地名",
                    "isPlace": base not in NON_PLACE_DESIGNATIONS,
                    "nonPlaceReason": NON_PLACE_DESIGNATIONS.get(base),
                    "designationSources": [],
                    "designationRaw": [],
                    "editorialGloss": [],
                    "nameVariants": [],
                    "periods": [],
                    "cells": {},
                    "recordIds": [],
                    "identityBasis": None,
                    "identityRisk": [],
                    "advisories": [],
                    "positions": [],
                    "candidatePositions": [],
                    "positionNote": None,
                    "crossCheck": None,
                }
                units[uid] = unit
            if designation_source not in unit["designationSources"]:
                unit["designationSources"].append(designation_source)
            if part not in unit["designationRaw"]:
                unit["designationRaw"].append(part)
            if gloss and gloss not in unit["editorialGloss"]:
                unit["editorialGloss"].append(gloss)
            for variant in (record.get("name"), record.get("original")):
                if variant and variant not in unit["nameVariants"]:
                    unit["nameVariants"].append(variant)
            if record["id"] not in unit["recordIds"]:
                unit["recordIds"].append(record["id"])
            period_id = period_records.get(record["id"], {}).get("periodId")
            if period_id:
                if period_id not in unit["periods"]:
                    unit["periods"].append(period_id)
                cell = unit["cells"].setdefault(period_id, {"records": [], "observations": []})
                if record["id"] not in cell["records"]:
                    cell["records"].append(record["id"])
        record_units[record["id"]] = ids

    # ---------------- 位置：分两层 ----------------
    # positions          —— 可标点的具体地点：只有带经纬度的城址点才进来，可以直接画点。
    # candidatePositions —— 释地候选（治所锚点）：只回答「这个地名可能指哪里」，不上图、不参与聚类。
    # 两者不能混在一层：治所锚点目前一条坐标都没有，混在一起会让下游把「有位置」误当成「能画点」。
    POSITION_LAYER_NOTE = (
        "positions 只放可标点的具体地点（kind=城址点，带经纬度，单位层级为城邑），可以直接画点；"
        "candidatePositions 只是「这个地名可能指哪里」的释地依据（kind=治所锚点），不上图、不参与聚类。"
        "宽泛地名与政区代理一律不进 positions；旧图多边形一律不作为证据位置。"
    )

    def plottable_of(record: dict) -> list[dict]:
        """可标点的具体地点。region/contact/migration 的旧图坐标一律不用。"""
        if record.get("kind") != "site":
            return []
        coords = record.get("coordinates")
        if not (isinstance(coords, list) and len(coords) == 2):
            return []
        lat, lon = coords[0], coords[1]
        if lat is None or lon is None:
            return []
        return [{
            "kind": "城址点",
            "label": record.get("name"),
            "lat": lat,
            "lon": lon,
            "precision": record.get("precision"),
            "basis": "atlas-data.js 该记录的城址坐标",
            "uncertain": record.get("precision") not in ("城址级", "县级"),
        }]

    def candidates_of(record: dict) -> list[dict]:
        """释地候选：recordMeta.coordinateBasis 的治所锚点；坐标如实留空，不补造。"""
        meta = record_meta.get(record["id"], {})
        basis = meta.get("coordinateBasis") or {}
        candidates: list[dict] = []
        for point in basis.get("points", []) or []:
            candidates.append({
                "kind": "治所锚点",
                "layer": point.get("layer"),
                "sysId": point.get("sysId"),
                "label": point.get("nameCh"),
                "lat": None,
                "lon": None,
                "precision": point.get("typeCh"),
                "presLoc": point.get("presLoc"),
                "begYr": point.get("begYr"),
                "endYr": point.get("endYr"),
                "role": point.get("role"),
                "basis": "historical-record-meta.json recordMeta.coordinateBasis.points",
                "uncertain": True,
            })
        return candidates

    for record in records:
        plottable = plottable_of(record)
        candidates = candidates_of(record)
        for uid in record_units[record["id"]]:
            unit = units[uid]
            for item in plottable:
                if item not in unit["positions"]:
                    unit["positions"].append(item)
            for item in candidates:
                if item not in unit["candidatePositions"]:
                    unit["candidatePositions"].append(item)

    for unit in units.values():
        if unit["positions"]:
            tail = "本行有可标点的城址点。"
        elif unit["candidatePositions"]:
            tail = "本行没有可标点的城址点，只有释地候选，位置不上图。"
        else:
            tail = "本行既没有可标点的城址点，也没有 recordMeta.coordinateBasis 锚点，位置待考。"
        unit["positionNote"] = POSITION_LAYER_NOTE + tail

    # ---------------- 位置核对（只核对，不作证据） ----------------
    for record in records:
        counties = region_counties.get(record["id"])
        if counties is None:
            continue
        entry = {
            "usedAs": "位置核对，不作为证据",
            "source": "data/historical-region-counties.json",
            "proxyCountyCount": len(counties),
            "recordPrecision": record.get("precision"),
            "verdict": (
                "记录精度为政区代理示意，所列县级单元数只说明代理范围，不构成方言证据"
                if record.get("precision") == "政区代理示意"
                else "记录精度与所列县级单元数口径不同，需人工复核"
            ),
        }
        for uid in record_units[record["id"]]:
            units[uid]["crossCheck"] = entry

    # ---------------- 行身份依据与风险 ----------------
    for unit in units.values():
        unit["identityBasis"] = "同一层级下按编者定名（placeId 优先，其次 name）合并；未使用 historical-years.js 的 lineage。"
        if unit["level"] == "宽泛地名":
            unit["identityRisk"] = ["宽泛地名保持本级，不拆成县级样本", "所指范围随时代变化，未核"]
        elif unit["level"] == "城邑":
            unit["identityRisk"] = ["城址迁移未核", "同名异地未核"]
        elif unit["level"] == "政区代理":
            unit["identityRisk"] = ["政区代理，非文献所指地名", "不得与文献区域合并"]
        else:
            unit["identityRisk"] = ["旧图几何，不作证据位置"]

    # 同名不同层级
    by_designation: dict[str, list[str]] = {}
    for uid, unit in units.items():
        by_designation.setdefault(unit["designation"], []).append(uid)
    for designation, uids in sorted(by_designation.items()):
        if len(uids) < 2:
            continue
        levels = sorted({units[u]["level"] for u in uids})
        for uid in uids:
            units[uid]["advisories"].append({
                "kind": "同名不同层级",
                "detail": f"「{designation}」在 {len(uids)} 个层级出现（{'、'.join(levels)}），未合并。",
                "relatedUnits": sorted(u for u in uids if u != uid),
            })

    # 城邑近邻提示
    site_units = [u for u in units.values() if u["level"] == "城邑" and u["positions"]]
    site_points: list[tuple[str, float, float]] = []
    for unit in site_units:
        point = unit["positions"][0]
        if point.get("lat") is not None and point.get("lon") is not None:
            site_points.append((unit["id"], point["lat"], point["lon"]))
    site_points.sort()
    for i in range(len(site_points)):
        for j in range(i + 1, len(site_points)):
            uid_a, lat_a, lon_a = site_points[i]
            uid_b, lat_b, lon_b = site_points[j]
            distance = haversine_km(lat_a, lon_a, lat_b, lon_b)
            if distance > 25.0:
                continue
            if units[uid_a]["designation"] == units[uid_b]["designation"]:
                continue
            detail = (
                f"与「{units[uid_b]['designation']}」相距约 {distance:.1f} km，"
                "可能同地异名或城址迁移，未合并。"
            )
            units[uid_a]["advisories"].append(
                {"kind": "近邻城邑", "detail": detail, "relatedUnits": [uid_b]}
            )
            detail_b = (
                f"与「{units[uid_a]['designation']}」相距约 {distance:.1f} km，"
                "可能同地异名或城址迁移，未合并。"
            )
            units[uid_b]["advisories"].append(
                {"kind": "近邻城邑", "detail": detail_b, "relatedUnits": [uid_a]}
            )

    # ---------------- 观察：词例（historical-lexicon.json） ----------------
    passages: dict[str, dict] = {}
    observations: list[dict] = []
    duplicates: list[dict] = []

    def classify(text: str, source_kind: str, has_form: bool, citation: dict | None) -> dict:
        """返回语体与特征类型及其判定依据。"""
        register = None
        register_basis = None
        register_rule = None
        register_null_reason = None
        feature_type = None
        feature_basis = None
        feature_rule = None
        feature_null_reason = None
        candidates: set[str] = set()

        eval_match = RE_EVALUATIVE.search(text)
        fanqie_match = RE_FANQIE.search(text)
        zhiyin_match = RE_ZHIYIN.search(text)
        local_match = RE_LOCAL.search(text)
        phonetic_match = RE_PHONETIC.search(text)
        grammar_match = RE_GRAMMAR.search(text)
        custom_match = RE_CUSTOM.search(text)
        language_any = RE_LANGUAGE_ANY.search(text)
        region_match = RE_REGION_HINT.search(text)

        if grammar_match:
            candidates.add("语法")
        if custom_match:
            candidates.add("风俗记述")
        if phonetic_match or fanqie_match or zhiyin_match:
            candidates.add("语音对应")
        if eval_match:
            candidates.add("作者评音")
        if has_form or local_match:
            candidates.add("词汇")

        if citation and citation.get("role") == "转引":
            register = "转引"
            register_rule = "R1 来源链为转引"
            register_basis = citation.get("evidence")
        elif eval_match:
            register = "评音"
            register_rule = "R2 命中评音词表"
            register_basis = eval_match.group(0)
        elif (fanqie_match or zhiyin_match) and source_kind in ("音义字书", "韵书"):
            register = "读书音"
            register_rule = "R3 音注出自音义字书／韵书"
            register_basis = (fanqie_match or zhiyin_match).group(0)
        elif local_match or has_form:
            register = "口语"
            register_rule = "R4 记当地说法或词形"
            register_basis = local_match.group(0) if local_match else "词条自带词形"
        elif (fanqie_match or zhiyin_match) and source_kind in ("音义字书", "韵书"):
            register = "读书音"
            register_rule = "R5 音义字书／韵书条目"
            register_basis = (fanqie_match or zhiyin_match).group(0)
        elif phonetic_match and language_any and region_match:
            register = "口语"
            register_rule = "R7 描述某地实际读音（地域词 + 语音对应词表）"
            register_basis = f"{region_match.group(0)}／{phonetic_match.group(0)}"
        elif not language_any:
            register = "行政背景"
            register_rule = "R6 引文不含语言内容"
            register_basis = None
        else:
            register_null_reason = "引文与语言有关，但未给词形、读音或评语，语体无法判定"

        for feature, rule, match in (
            ("语法", "F1 命中语法词表", grammar_match),
            ("风俗记述", "F2 命中风俗词表", custom_match),
            ("语音对应", "F3 命中语音对应词表／音注", phonetic_match or fanqie_match or zhiyin_match),
            ("作者评音", "F4 语体为评音", eval_match),
            ("词汇", "F5 有词形或当地说法", local_match if not has_form else True),
        ):
            if match and feature_type is None:
                feature_type = feature
                feature_rule = rule
                feature_basis = match.group(0) if hasattr(match, "group") else "词条自带词形"
        if feature_type is None:
            if register == "行政背景":
                feature_null_reason = "该条只记建置、地理或迁徙，无语言特征"
            else:
                feature_null_reason = "引文与语言有关，但未给出可归类的特征"

        return {
            "register": register,
            "registerRule": register_rule,
            "registerBasis": register_basis,
            "registerNullReason": register_null_reason,
            "featureType": feature_type,
            "featureTypeRule": feature_rule,
            "featureTypeBasis": feature_basis,
            "featureTypeNullReason": feature_null_reason,
            "featureTypeCandidates": sorted(candidates),
        }

    word_records: set[str] = set()

    for index, passage in enumerate(lexicon["passages"]):
        source_key = passage["source"]
        source = lexicon_sources.get(source_key, {})
        cid = lexicon_chain.get(source_key)
        pid = f"psg:{source_key}:{index:03d}"
        passages[pid] = {
            "id": pid,
            "origin": {"table": "historical-lexicon.json", "id": f"passages[{index}]"},
            "chainIds": [cid] if cid else [],
            "sourceKeys": [source_key],
            "sourceName": source.get("name"),
            "locator": source.get("locator"),
            "url": source.get("url"),
            "edition": source.get("edition"),
            "parallels": source.get("parallels") or [],
            "era": passage.get("era"),
            "date": passage.get("date"),
            "quote": passage.get("quote"),
            "anchor": passage.get("anchor"),
        }
        for word in passage["words"]:
            history_id = word["historyId"]
            word_records.add(history_id)
            record = record_by_id.get(history_id)
            if record is None:
                raise SourceError(f"词条 {word['id']} 的 historyId {history_id} 在 atlas-data.js 里找不到")
            unit_ids = record_units[history_id]
            scope = word.get("scope")
            speaker_kind, speaker_token = speaker_kind_of(scope)
            citation = None
            cited = RE_CITE.search(source.get("locator") or "")
            if cited:
                citation = {
                    "citedWork": cited.group(1),
                    "citedBy": source.get("name"),
                    "role": "引书（转引关系待核）",
                    "evidence": source.get("locator"),
                }
            date_cited = RE_CITE.search(passage.get("date") or "")
            if date_cited and "转引" in (passage.get("date") or ""):
                citation = {
                    "citedWork": date_cited.group(1),
                    "citedBy": source.get("name"),
                    "role": "转引",
                    "evidence": passage.get("date"),
                }
            note = word.get("note") or ""
            if citation and re.search(r"据.{1,6}所记|新增|后书", note):
                citation = dict(citation)
                citation["role"] = "后书新增观察"
                citation["note"] = "引文前半为转引，本条按后书新增观察计入，语体判定待人工复核。"

            text = " ".join(filter(None, [
                passage.get("quote"), word.get("concept"), word.get("form"), scope, note,
            ]))
            chain = chains.get(cid, {}) if cid else {}
            result = classify(text, chain.get("sourceKind", "其他"), True, citation)

            record_period = period_records.get(history_id, {}).get("periodId")
            entry = date_entries.get(passage.get("date") or "")
            observation_period = (
                period_of_interval(entry["yearStart"], entry["yearEnd"]) if entry else None
            )
            uncertainty: list[str] = []
            if record_period and observation_period and record_period != observation_period:
                uncertainty.append(
                    f"材料年代归入 {period_by_id[observation_period]['name']}，"
                    f"但所挂记录 {history_id} 归入 {period_by_id[record_period]['name']}；"
                    "本表按材料年代入列，记录归属待人工复核。"
                )
            scope_regions = [w for w in SCOPE_REGION_WORDS if scope and w in scope]
            if scope_regions:
                names = "、".join(record_units[history_id])
                unresolved = [
                    w for w in scope_regions
                    if not any(w in units[u]["designation"] or w in units[u]["designationRaw"] for u in unit_ids)
                ]
                if unresolved:
                    uncertainty.append(
                        f"scope 指向 {'、'.join(unresolved)}，与该条记录的地名（{names}）不一致，行的归属待人工复核。"
                    )
            if len(result["featureTypeCandidates"]) > 1:
                uncertainty.append(
                    "引文同时支持 " + "、".join(result["featureTypeCandidates"]) + "，本条按优先级取其一。"
                )

            variants = sorted(set((word.get("formAliases") or []) + (word.get("aliases") or [])))
            observations.append({
                "id": f"obs:lex:{word['id']}",
                "evidenceKind": "词例",
                "evidenceRole": "证据",
                "origin": {"table": "historical-lexicon.json", "id": word["id"]},
                "unitIds": unit_ids,
                "periodId": observation_period,
                "periodBasis": "passage.date 归一区间中点",
                "recordId": history_id,
                "recordPeriodId": record_period,
                "chainIds": [cid] if cid else [],
                "passageId": pid,
                "placeName": record.get("name"),
                "placeNameUpstream": (lexicon["places"].get(history_id) or {}).get("nameUpstream"),
                "speaker": scope,
                "speakerKind": speaker_kind,
                "speakerKindBasis": speaker_token,
                "register": result["register"],
                "registerRule": result["registerRule"],
                "registerBasis": result["registerBasis"],
                "registerNullReason": result["registerNullReason"],
                "underlyingRegister": None,
                "featureType": result["featureType"],
                "featureTypeRule": result["featureTypeRule"],
                "featureTypeBasis": result["featureTypeBasis"],
                "featureTypeNullReason": result["featureTypeNullReason"],
                "featureTypeCandidates": result["featureTypeCandidates"],
                "sense": word.get("concept"),
                "value": word.get("form"),
                "variants": variants,
                "ipa": None,
                "ipaNullReason": "历史词例没有现代记音，仓库 historical-lexicon-points.json 的 ipa 字段全为空",
                "objectTime": object_time_of(passage.get("date")),
                "attestationTime": attestation_of(passage.get("date"), [cid] if cid else []),
                "citationTime": citation_time_of(citation),
                "citation": citation,
                "positions": [],
                "positionNote": "位置随行（unit）给出；词例本身不带坐标。",
                "duplicates": [],
                "uncertainty": uncertainty,
            })

    # ---------------- 观察：主题观察（historical-tracks.json） ----------------
    for index, item in enumerate(tracks.get("observations", [])):
        history_id = item["record"]
        word_records.add(history_id)
        record = record_by_id.get(history_id)
        if record is None:
            raise SourceError(f"主题观察 {index} 的 record {history_id} 在 atlas-data.js 里找不到")
        source_key = item["source"]
        name = ""
        url = None
        if source_key in atlas_sources and isinstance(atlas_sources[source_key], list):
            name = atlas_sources[source_key][0]
            url = atlas_sources[source_key][1] if len(atlas_sources[source_key]) > 1 else None
        elif source_key in lexicon_sources:
            name = lexicon_sources[source_key].get("name", "")
            url = lexicon_sources[source_key].get("url")
        cid = atlas_chain.get(source_key) or lexicon_chain.get(source_key)
        pid = f"psg:trk:{index:02d}"
        meta = record_meta.get(history_id, {})
        passages[pid] = {
            "id": pid,
            "origin": {"table": "historical-tracks.json", "id": f"observations[{index}]"},
            "chainIds": [cid] if cid else [],
            "sourceKeys": [source_key],
            "sourceName": name,
            "locator": meta.get("quoteLocator"),
            "url": meta.get("quoteUrl") or url,
            "edition": None,
            "parallels": [],
            "era": record.get("era"),
            "date": record.get("date"),
            "quote": meta.get("quote") or item.get("scope"),
            "anchor": None,
        }
        citation = parse_attribution_chain(meta.get("attributionChain"))
        text = " ".join(filter(None, [item.get("concept"), item.get("form"), item.get("scope"),
                                      meta.get("quote"), record.get("original")]))
        chain = chains.get(cid, {}) if cid else {}
        result = classify(text, chain.get("sourceKind", "其他"), True, citation)
        record_period = period_records.get(history_id, {}).get("periodId")
        entry = date_entries.get(record.get("date") or "")
        observation_period = (
            period_of_interval(entry["yearStart"], entry["yearEnd"]) if entry else record_period
        )
        uncertainty = []
        if record_period and observation_period and record_period != observation_period:
            uncertainty.append(
                f"材料年代归入 {period_by_id[observation_period]['name']}，"
                f"但所挂记录 {history_id} 归入 {period_by_id[record_period]['name']}；"
                "本表按材料年代入列，记录归属待人工复核。"
            )
        if len(result["featureTypeCandidates"]) > 1:
            uncertainty.append(
                "引文同时支持 " + "、".join(result["featureTypeCandidates"]) + "，本条按优先级取其一。"
            )
        observations.append({
            "id": f"obs:trk:{index:02d}",
            "evidenceKind": "词例",
            "evidenceRole": "证据",
            "origin": {"table": "historical-tracks.json", "id": f"observations[{index}]"},
            "unitIds": record_units[history_id],
            "periodId": observation_period,
            "periodBasis": "记录 date 归一区间中点",
            "recordId": history_id,
            "recordPeriodId": record_period,
            "chainIds": [cid] if cid else [],
            "passageId": pid,
            "placeName": record.get("name"),
            "placeNameUpstream": (lexicon["places"].get(history_id) or {}).get("nameUpstream"),
            "speaker": item.get("scope"),
            "speakerKind": speaker_kind_of(item.get("scope"))[0],
            "speakerKindBasis": speaker_kind_of(item.get("scope"))[1],
            "register": result["register"],
            "registerRule": result["registerRule"],
            "registerBasis": result["registerBasis"],
            "registerNullReason": result["registerNullReason"],
            "underlyingRegister": None,
            "featureType": result["featureType"],
            "featureTypeRule": result["featureTypeRule"],
            "featureTypeBasis": result["featureTypeBasis"],
            "featureTypeNullReason": result["featureTypeNullReason"],
            "featureTypeCandidates": result["featureTypeCandidates"],
            "sense": item.get("concept"),
            "value": item.get("form"),
            "variants": [],
            "ipa": None,
            "ipaNullReason": "历史词例没有现代记音",
            "objectTime": object_time_of(record.get("date")),
            "attestationTime": attestation_of(record.get("date"), [cid] if cid else []),
            "citationTime": citation_time_of(citation),
            "citation": citation,
            "positions": [],
            "positionNote": "位置随行（unit）给出；词例本身不带坐标。",
            "duplicates": [],
            "uncertainty": uncertainty,
        })

    word_observations = list(observations)

    # ---------------- 观察：记录级（atlas-data.js） ----------------
    def quotes_of(record: dict) -> tuple[list[str], str, str]:
        """取该记录可核的引文，返回（引文列表, 出处, 质量）。

        质量：``引文`` = 原文；``引文（无语言内容）`` = 原文但只记建置或地理；``仅地名`` = 仓库未存引文。
        """
        meta = record_meta.get(record["id"], {})
        if meta.get("quote"):
            return ([meta["quote"]], "historical-record-meta.json recordMeta.quote", "引文")
        original = record.get("original") or ""
        if RE_LANGUAGE_ANY.search(original):
            return ([original], "atlas-data.js record.original", "引文")
        if record.get("kind") == "unlocated":
            basis = record.get("basis") or ""
            mined = [
                q for q in RE_QUOTE.findall(basis)
                if len(q) >= 8 and RE_LANGUAGE_ANY.search(q)
            ]
            if mined:
                return (mined, "atlas-data.js record.basis 中「」内的引文", "引文")
        name = record.get("name") or ""
        original_cjk = {c for c in original if "\u4e00" <= c <= "\u9fff"}
        name_cjk = {c for c in name if "\u4e00" <= c <= "\u9fff"}
        if len(original_cjk - name_cjk) >= 3:
            return ([original], "atlas-data.js record.original", "引文（无语言内容）")
        return ([], "该记录只存地名，仓库未存引文", "仅地名")

    record_observations: list[dict] = []
    for record in records:
        if record["id"] in word_records:
            continue
        quotes, quote_origin, quote_quality = quotes_of(record)
        if len(quotes) > 1:
            # 同一条 basis 里常把同一段原文引两遍（一遍带标点、一遍不带）；
            # 归一化后互为子串的只留最长的那一条，免得把同一条材料算成两条。
            kept: list[str] = []
            for quote in sorted(quotes, key=lambda q: (-len(re.sub(r"\s+", "", q)), q)):
                normalized = re.sub(r"\s+", "", quote)
                if any(normalized in re.sub(r"\s+", "", other) for other in kept):
                    continue
                kept.append(quote)
            quotes = sorted(kept)
        source_keys = [k for k in (record.get("sources") or []) if k in atlas_chain]
        chain_ids = sorted({atlas_chain[k] for k in source_keys})
        meta = record_meta.get(record["id"], {})
        citation = parse_attribution_chain(meta.get("attributionChain"))
        pid = f"psg:rec:{record['id']}"
        passages[pid] = {
            "id": pid,
            "origin": {"table": "atlas-data.js", "id": record["id"]},
            "chainIds": chain_ids,
            "sourceKeys": source_keys,
            "sourceName": "；".join(
                atlas_sources[k][0] for k in source_keys
                if isinstance(atlas_sources.get(k), list) and atlas_sources[k]
            ) or None,
            "locator": meta.get("quoteLocator"),
            "url": meta.get("quoteUrl"),
            "edition": None,
            "parallels": [],
            "era": record.get("era"),
            "date": record.get("date"),
            "quote": " ".join(quotes) if quotes else None,
            "quotes": quotes,
            "quoteOrigin": quote_origin,
            "quoteQuality": quote_quality,
            "anchor": None,
        }
        text = " ".join(quotes + [record.get("name") or "", record.get("original") or ""])
        kinds = {chains[c]["sourceKind"] for c in chain_ids if c in chains}
        source_kind = "音义字书" if "音义字书" in kinds else (
            "韵书" if "韵书" in kinds else (sorted(kinds)[0] if kinds else "其他")
        )
        if quotes:
            result = classify(text, source_kind, False, citation)
        else:
            result = {
                "register": None,
                "registerRule": None,
                "registerBasis": None,
                "registerNullReason": "该记录只存地名，仓库未存引文，语体无法判定",
                "featureType": None,
                "featureTypeRule": None,
                "featureTypeBasis": None,
                "featureTypeNullReason": "该记录只存地名，仓库未存引文，特征无法判定",
                "featureTypeCandidates": [],
            }
        record_period = period_records.get(record["id"], {}).get("periodId")
        uncertainty = []
        if len(result["featureTypeCandidates"]) > 1:
            uncertainty.append(
                "引文同时支持 " + "、".join(result["featureTypeCandidates"]) + "，本条按优先级取其一。"
            )
        if record.get("precision") == "政区代理示意":
            uncertainty.append("该记录是政区代理示意，其引文只作旁证线索，不计入语言证据条数。")
        if not quotes:
            uncertainty.append("仓库未存该条的引文，只能核到地名与来源，不能当作语言证据。")
        record_observations.append({
            "id": f"obs:rec:{record['id']}",
            "evidenceKind": "记录",
            "evidenceRole": (
                "无引文" if not quotes
                else ("政区代理旁证" if record.get("precision") == "政区代理示意" else "证据")
            ),
            "origin": {"table": "atlas-data.js", "id": record["id"]},
            "unitIds": record_units[record["id"]],
            "periodId": record_period,
            "periodBasis": "historical-periods.js records 映射",
            "recordId": record["id"],
            "recordPeriodId": record_period,
            "chainIds": chain_ids,
            "passageId": pid,
            "placeName": record.get("name"),
            "placeNameUpstream": (lexicon["places"].get(record["id"]) or {}).get("nameUpstream"),
            "speaker": None,
            "speakerKind": "整片地域（引文未另限人群）",
            "speakerKindBasis": "",
            "register": result["register"],
            "registerRule": result["registerRule"],
            "registerBasis": result["registerBasis"],
            "registerNullReason": result["registerNullReason"],
            "underlyingRegister": None,
            "featureType": result["featureType"],
            "featureTypeRule": result["featureTypeRule"],
            "featureTypeBasis": result["featureTypeBasis"],
            "featureTypeNullReason": result["featureTypeNullReason"],
            "featureTypeCandidates": result["featureTypeCandidates"],
            "sense": None,
            "value": None,
            "variants": [],
            "senseNullReason": "记录级条目没有词条，仓库未给出义项",
            "valueNullReason": "记录级条目没有词条，仓库未给出词形",
            "ipa": None,
            "ipaNullReason": "记录级条目没有现代记音",
            "objectTime": object_time_of(record.get("date")),
            "attestationTime": attestation_of(record.get("date"), chain_ids),
            "citationTime": citation_time_of(citation),
            "citation": citation,
            "positions": [],
            "positionNote": "位置随行（unit）给出。",
            "duplicates": [],
            "uncertainty": uncertainty,
        })

    # ---------------- 去重：同一来源链、同一材料只算一次 ----------------
    raw_count = len(observations) + len(record_observations)
    kept_record_observations: list[dict] = []
    for observation in record_observations:
        if observation["evidenceRole"] == "无引文":
            kept_record_observations.append(observation)
            continue
        text = " ".join(passages[observation["passageId"]].get("quotes") or [])
        matched = None
        for word_obs in word_observations:
            if not (set(word_obs["chainIds"]) & set(observation["chainIds"])):
                continue
            value = word_obs.get("value")
            if not value:
                continue
            if appears_as_word_form(text, value) or value in (observation.get("placeName") or ""):
                matched = word_obs
                break
        if matched is not None:
            duplicates.append({
                "observationId": matched["id"],
                "mergedId": observation["id"],
                "reason": "同一来源链下同一材料的复录：记录级引文里出现的词形已在词例中立过项",
                "chainIds": observation["chainIds"],
                "unitIds": observation["unitIds"],
            })
            matched["duplicates"].append(observation["id"])
            continue
        kept_record_observations.append(observation)

    # 词例之间：同链、同行、同义项同词形算一次
    grouped: dict[tuple, dict] = {}
    for observation in word_observations:
        key = (
            "|".join(sorted(observation["chainIds"])),
            "|".join(sorted(observation["unitIds"])),
            observation["featureType"],
            observation["sense"],
            observation["value"],
        )
        existing = grouped.get(key)
        if existing is None:
            grouped[key] = observation
            continue
        duplicates.append({
            "observationId": existing["id"],
            "mergedId": observation["id"],
            "reason": "同一来源链、同一行、同一义项与词形的重复记录",
            "chainIds": observation["chainIds"],
            "unitIds": observation["unitIds"],
        })
        existing["duplicates"].append(observation["id"])

    observations = list(grouped.values()) + kept_record_observations
    observations.sort(key=lambda o: o["id"])

    # ---------------- 材料同一性：同一段原文只算一条材料 ----------------
    # 观察按「材料 × 地方」计数：同一段原文里若分列数地方的说法（如《说文》雉条同时记
    # 伊洛而南、江淮而南、南方、東方、北方、西方），每一方言仍各是一条观察；但它们共用同一个
    # materialId，统计独立证据时按材料去重，不会因为被多个记录各引一次而虚增。
    # 判同规则（机械执行）：
    #   M1 归一化后逐字相同；
    #   M2 归一化后一方是另一方的子串（节录与全条），且两者来源链有交集或有一方无链。
    def norm_quote(text: str | None) -> str:
        return re.sub(r"\s+", "", text or "")

    passage_text: dict[str, str] = {}
    for pid, passage in passages.items():
        if passage.get("quotes"):
            passage_text[pid] = norm_quote("".join(passage["quotes"]))
        elif passage.get("quote"):
            passage_text[pid] = norm_quote(passage["quote"])
        else:
            passage_text[pid] = ""

    passage_ids = sorted(passage_text)
    parent = {pid: pid for pid in passage_ids}

    def find(pid: str) -> str:
        while parent[pid] != pid:
            parent[pid] = parent[parent[pid]]
            pid = parent[pid]
        return pid

    def union(a: str, b: str) -> None:
        ra, rb = find(a), find(b)
        if ra != rb:
            if ra < rb:
                parent[rb] = ra
            else:
                parent[ra] = rb

    for i, a in enumerate(passage_ids):
        text_a = passage_text[a]
        if not text_a:
            continue
        chains_a = set(passages[a].get("chainIds") or [])
        for b in passage_ids[i + 1:]:
            text_b = passage_text[b]
            if not text_b:
                continue
            if text_a not in text_b and text_b not in text_a:
                continue
            chains_b = set(passages[b].get("chainIds") or [])
            if chains_a and chains_b and not (chains_a & chains_b):
                continue
            union(a, b)

    material_groups: dict[str, list[str]] = {}
    for pid in passage_ids:
        if not passage_text[pid]:
            continue
        material_groups.setdefault(find(pid), []).append(pid)

    materials: dict[str, dict] = {}
    for member_ids in material_groups.values():
        member_ids.sort()
        canonical = max(
            (passage_text[pid] for pid in member_ids),
            key=lambda t: (len(t), t),
        )
        material_id = "mat:" + hashlib.sha1(canonical.encode("utf-8")).hexdigest()[:12]
        if material_id in materials:
            material_id = material_id + ":" + member_ids[0]
        materials[material_id] = {
            "id": material_id,
            "text": canonical,
            "passageIds": member_ids,
            "chainIds": sorted({c for pid in member_ids for c in (passages[pid].get("chainIds") or [])}),
            "sourceKeys": sorted({k for pid in member_ids for k in (passages[pid].get("sourceKeys") or [])}),
            "observationIds": [],
        }
        for pid in member_ids:
            passages[pid]["materialId"] = material_id

    for observation in observations:
        material_id = passages[observation["passageId"]].get("materialId")
        observation["materialId"] = material_id
        if material_id:
            materials[material_id]["observationIds"].append(observation["id"])
    for material in materials.values():
        material["observationIds"].sort()

    # ---------------- 回填行的单元格 ----------------
    for observation in observations:
        period_id = observation.get("periodId")
        for uid in observation["unitIds"]:
            unit = units[uid]
            if period_id:
                cell = unit["cells"].setdefault(period_id, {"records": [], "observations": []})
                if observation["id"] not in cell["observations"]:
                    cell["observations"].append(observation["id"])
                if period_id not in unit["periods"]:
                    unit["periods"].append(period_id)
    for unit in units.values():
        unit["periods"] = sorted(unit["periods"], key=lambda p: [x["id"] for x in periods].index(p))
        for cell in unit["cells"].values():
            cell["records"].sort()
            cell["observations"].sort()
        unit["recordIds"].sort()
        unit["designationSources"].sort()
        unit["designationRaw"].sort()
        unit["editorialGloss"].sort()
        unit["nameVariants"].sort()
        unit["advisories"].sort(key=lambda a: (a["kind"], a["detail"]))
        unit["positions"] = sorted(
            unit["positions"],
            key=lambda p: (p["kind"], str(p.get("label")), str(p.get("lat")), str(p.get("lon"))),
        )
        unit["candidatePositions"] = sorted(
            unit["candidatePositions"],
            key=lambda p: (
                p["kind"], str(p.get("layer")), str(p.get("sysId")), str(p.get("label")),
                str(p.get("presLoc")), str(p.get("begYr")), str(p.get("endYr")), str(p.get("role")),
            ),
        )

    # ---------------- 记录索引 ----------------
    observation_ids_by_record: dict[str, list[str]] = {}
    for observation in observations:
        observation_ids_by_record.setdefault(observation["recordId"], []).append(observation["id"])

    record_index = []
    for record in records:
        rid = record["id"]
        period_info = period_records.get(rid, {})
        track = track_role.get(rid)
        record_index.append({
            "id": rid,
            "kind": record.get("kind"),
            "name": record.get("name"),
            "original": record.get("original"),
            "placeId": record.get("placeId"),
            "precision": record.get("precision"),
            "date": record.get("date"),
            "periodId": period_info.get("periodId"),
            "appearYear": period_info.get("appearYear"),
            "hideYear": period_info.get("hideYear"),
            "sourceKeys": sorted(record.get("sources") or []),
            "track": track[0] if track else None,
            "role": track[1] if track else None,
            "unitIds": record_units[rid],
            "observationIds": sorted(observation_ids_by_record.get(rid, [])),
            "lexiconPlaceStatus": (lexicon_places_meta.get(rid) or {}).get("status"),
            "hasWordObservation": rid in word_records,
        })
    record_index.sort(key=lambda r: r["id"])

    # ---------------- 待补录：非 unlocated 记录 basis 里的引文 ----------------
    # 这些引文真实存在，但仓库没有把它们立成词例或 recordMeta.quote，且与已立项的记录
    # 大量重复（同一《说文》《释名》条在政区代理记录与 unlocated 记录里各引一次），
    # 机械挖掘会破坏「同一条材料只算一次观察」。本表只登记，不计入证据。
    material_texts = sorted({m["text"] for m in materials.values()})
    pending_quotes: list[dict] = []
    for record in records:
        if record.get("kind") == "unlocated" or record["id"] in word_records:
            continue
        basis = record.get("basis") or ""
        for quote in RE_QUOTE.findall(basis):
            if len(quote) < 8 or not RE_LANGUAGE_ANY.search(quote):
                continue
            normalized = norm_quote(quote)
            already = any(
                normalized in text or text in normalized for text in material_texts
            )
            pending_quotes.append({
                "recordId": record["id"],
                "periodId": period_records.get(record["id"], {}).get("periodId"),
                "kind": record.get("kind"),
                "precision": record.get("precision"),
                "quote": quote,
                "alreadyInEvidence": already,
            })
    pending_quotes.sort(key=lambda p: (p["recordId"], p["quote"]))

    # ---------------- 统计 ----------------
    used_source_keys: set[str] = set()
    for passage in passages.values():
        for key in passage.get("sourceKeys") or []:
            used_source_keys.add(key)
    used_chains = sorted({cid for passage in passages.values() for cid in (passage.get("chainIds") or [])})
    chains_with_citation = sorted({
        cid
        for observation in observations
        if observation.get("citation") and observation.get("citation", {}).get("role") in ("转引", "后书新增观察", "引书（转引关系待核）")
        for cid in observation["chainIds"]
    })

    plottable_unit_ids = {uid for uid, u in units.items() if u["positions"]}

    per_period: dict[str, dict] = {}
    for period in periods:
        pid = period["id"]
        items = [o for o in observations if o.get("periodId") == pid]
        evidence = [o for o in items if o["evidenceRole"] == "证据" and o.get("featureType")]
        proxy = [o for o in items if o["evidenceRole"] == "政区代理旁证"]
        no_quote = [o for o in items if o["evidenceRole"] == "无引文"]
        plottable_evidence = [o for o in evidence if set(o["unitIds"]) & plottable_unit_ids]
        chain_set = sorted({c for o in evidence for c in o["chainIds"]})
        work_set = sorted({
            f"{chains[c]['author']}《{chains[c]['title']}》" for c in chain_set if c in chains
        })
        by_type: dict[str, int] = {}
        by_register: dict[str, int] = {}
        for observation in evidence:
            by_type[observation["featureType"]] = by_type.get(observation["featureType"], 0) + 1
            register = observation.get("register") or "未判定"
            by_register[register] = by_register.get(register, 0) + 1
        per_period[pid] = {
            "name": period["name"],
            "records": sum(1 for r in record_index if r["periodId"] == pid),
            "observations": len(items),
            "evidence": len(evidence),
            "proxySideEvidence": len(proxy),
            "noQuote": len(no_quote),
            "independentChains": len(chain_set),
            "independentWorks": len(work_set),
            "materials": len({o["materialId"] for o in evidence if o.get("materialId")}),
            "units": len({u for o in evidence for u in o["unitIds"]}),
            "plottableEvidence": len(plottable_evidence),
            "plottableUnits": len({
                u for o in plottable_evidence for u in o["unitIds"] if u in plottable_unit_ids
            }),
            "byFeatureType": dict(sorted(by_type.items())),
            "byRegister": dict(sorted(by_register.items())),
            "sparse": len(evidence) < SPARSE_MAX_EVIDENCE or len(work_set) < 2,
            "singleSource": len(work_set) <= 1,
        }

    by_feature_type: dict[str, int] = {}
    by_register_all: dict[str, int] = {}
    for observation in observations:
        if observation["evidenceRole"] != "证据":
            continue
        if observation.get("featureType"):
            by_feature_type[observation["featureType"]] = by_feature_type.get(observation["featureType"], 0) + 1
        register = observation.get("register") or "未判定"
        by_register_all[register] = by_register_all.get(register, 0) + 1

    level_counts: dict[str, int] = {}
    for unit in units.values():
        level_counts[unit["level"]] = level_counts.get(unit["level"], 0) + 1

    all_candidates = [c for u in units.values() for c in u["candidatePositions"]]
    candidate_anchor_total = len(all_candidates)
    candidate_anchor_with_coords = sum(
        1 for c in all_candidates if c.get("lat") is not None and c.get("lon") is not None
    )
    candidate_anchor_no_name = sum(
        1 for c in all_candidates if not c.get("label") and not c.get("presLoc")
    )

    stats = {
        "records": len(records),
        "recordKinds": dict(sorted({
            kind: sum(1 for r in records if r.get("kind") == kind)
            for kind in {r.get("kind") for r in records}
        }.items())),
        "recordsWithWordObservation": len(word_records),
        "observationsRaw": raw_count,
        "observationsAfter": len(observations),
        "duplicatesMerged": len(duplicates),
        "sourceKeysBefore": len(used_source_keys),
        "chainsAfter": len(used_chains),
        "chainsRegistered": len(chains),
        "chainsWithCitation": len(chains_with_citation),
        "materials": len(materials),
        "materialsShared": sum(1 for m in materials.values() if len(m["observationIds"]) > 1),
        "units": len(units),
        "unitsByLevel": dict(sorted(level_counts.items())),
        "broadPlaceNameUnits": sum(
            1 for u in units.values() if u["broadPlaceName"] and u["isPlace"]
        ),
        "nonPlaceUnits": [
            {"id": u["id"], "reason": u["nonPlaceReason"]}
            for u in sorted(units.values(), key=lambda u: u["id"]) if not u["isPlace"]
        ],
        "positions": {
            "plottable": sum(len(u["positions"]) for u in units.values()),
            "unitsWithPlottable": len(plottable_unit_ids),
            "positionsEmpty": sum(1 for u in units.values() if not u["positions"]),
            "candidateAnchors": candidate_anchor_total,
            "candidateAnchorsWithCoordinates": candidate_anchor_with_coords,
            "candidateAnchorsWithoutCoordinates": candidate_anchor_total - candidate_anchor_with_coords,
            "candidateAnchorsWithoutPlaceName": candidate_anchor_no_name,
            "note": "positions 只算可标点的城址点（带经纬度、单位层级为城邑）；"
                    "candidatePositions 是释地候选（治所锚点），不上图、不参与聚类。"
                    "candidateAnchorsWithoutPlaceName 是 role=「范围」、既无今地名也无锚点名的占位条目，"
                    "不携带任何地点信息。",
        },
        "perPeriod": per_period,
        "byFeatureType": dict(sorted(by_feature_type.items())),
        "byRegister": dict(sorted(by_register_all.items())),
        "sparsePeriods": [p["id"] for p in periods if per_period[p["id"]]["sparse"]],
        "singleSourcePeriods": [p["id"] for p in periods if per_period[p["id"]]["singleSource"]],
        "pendingBasisQuotes": {
            "records": len({p["recordId"] for p in pending_quotes}),
            "quotes": len(pending_quotes),
            "alreadyInEvidence": sum(1 for p in pending_quotes if p["alreadyInEvidence"]),
            "recordIds": sorted({p["recordId"] for p in pending_quotes}),
            "note": "非 unlocated 记录 basis 中带语言内容的引文，尚未立成词例或 recordMeta.quote；"
                    "与已立项记录大量重复，本表只登记、不计入证据，供下一步补录时逐条去重。"
                    "alreadyInEvidence 表示该引文归一化后与已入表的某条材料逐字相同或互为节录。",
        },
        "periodConflicts": sum(
            1 for o in observations
            if o.get("recordPeriodId") and o.get("periodId") and o["recordPeriodId"] != o["periodId"]
        ),
        "unverified": {
            "registerNull": sum(1 for o in observations if o.get("register") is None),
            "featureTypeNull": sum(1 for o in observations if o.get("featureType") is None),
            "attestationNull": sum(
                1 for o in observations if o["attestationTime"].get("yearStart") is None
            ),
            "citationTimeNullAmongCitations": sum(
                1 for o in observations
                if o.get("citation") and o["citationTime"].get("yearStart") is None
            ),
            "positionsEmpty": sum(1 for u in units.values() if not u["positions"]),
            "noQuoteRecords": sum(1 for o in observations if o["evidenceRole"] == "无引文"),
        },
    }

    model = {
        "version": 1,
        "generatedBy": "analysis/build_feature_evidence.py",
        "purpose": "第一步：把 11 个年代的语言证据整理成可重算的证据表（先地方、再特征、后分区）。本表不含分区结论。",
        "inputs": [
            "data/atlas-data.js",
            "data/historical-periods.js",
            "data/historical-lexicon.json",
            "data/historical-tracks.json",
            "data/historical-record-meta.json",
            "data/historical-dates.json",
            "data/historical-region-counties.json（只用于位置核对）",
        ],
        "rules": {
            "rowIdentity": "行 = 一个地方或一个指向明确的人群；同一层级下按编者定名（placeId 优先，其次 name）合并，"
                           "跨期共用同一个 id。不使用 historical-years.js 的 lineage，不按旧图范围合并。",
            "broadPlaceName": "宽泛地名保持本级，不拆成县级样本；只有编者用「／」并列的多个地名才拆成多行，"
                              "括号内的「／」不拆。",
            "nonPlace": "编者起的说明性标签（非地名）照常立行、照常计入证据，但标 isPlace=false 并写明依据，"
                        "供「同期候选区」排除；清单见 NON_PLACE_DESIGNATIONS。",
            "excluded": [
                "atlas-data.js 的 dialectName / dialectNameBasis（现代方言归属）不读入",
                "region / contact / migration 的 coordinates（旧图多边形）不读入",
                "record.basis 只对 kind == unlocated 的记录挖引文；其余记录的 basis 混合政区代理与定位说明，"
                "其引文已由对应记录立项，重复挖掘会重复计数",
                "historical-years.js 的 lineage 不作为合并或定期依据",
            ],
            "period": "记录按 historical-periods.js 的 records 映射定期；词例按 passage.date 的归一区间中点定期"
                      "（超出轴范围时截到轴端），两者不一致时记入 uncertainty。",
            "time": "对象时间 = date 串的归一区间；成书时间 = historical-dates.json 的 attestation，"
                    "无 attestation 时取 source:/work:/author: 锚点；转引时间 = witness: 锚点。",
            "register": "R1 来源链为转引 → 转引；R2 命中评音词表 → 评音；R3 音注出自音义字书／韵书 → 读书音；"
                        "R4 记当地说法或词形 → 口语；R5 音义字书／韵书条目 → 读书音；"
                        "R6 引文不含语言内容 → 行政背景；都不命中则留空并写明原因。",
            "featureType": "按 语法 → 风俗记述 → 语音对应 → 作者评音 → 词汇 的优先级取第一个命中的；"
                           "全部命中项记在 featureTypeCandidates。",
            "dedup": "同一来源链下同一材料的复录只算一次观察：记录级引文里出现的词形若已在词例中立过项，"
                     "记入 duplicates；词例之间同链、同行、同义项同词形也只算一次。"
                     "《说文》系字书「从 X 从 Y」「从 X 聲」里的 X 只是构字成分，不算该词形在引文里出现。"
                     "后书新增的观察单独保留。",
            "material": "观察按「材料 × 地方」计数。同一段原文若分列数地方的说法（如《说文》雉条同时记"
                        "伊洛而南、江淮而南、南方、東方、北方、西方），每一方言仍各是一条观察，但共用同一个 "
                        "materialId：M1 归一化后逐字相同；M2 归一化后一方是另一方的子串（节录与全条），"
                        "且两者来源链有交集或有一方无链。统计独立证据时按 materialId 去重。",
            "position": "位置分两层：positions 只放可标点的具体地点（kind=城址点，带经纬度，单位层级必须是城邑），"
                        "可以直接画点；candidatePositions 是释地候选（kind=治所锚点，来自 "
                        "recordMeta.coordinateBasis.points，坐标如实留空），只说明「这个地名可能指哪里」，"
                        "不上图、不参与聚类。宽泛地名与政区代理一律不进 positions；旧图多边形不用。",
            "crossCheck": "historical-region-counties.json 只用于位置核对（代理县级单元数），不作为证据。",
            "sparse": f"本期语言证据（去重后）不足 {SPARSE_MAX_EVIDENCE} 条，或独立书种不足 2 种，"
                      "即列为稀疏期；独立书种只有 1 种时另记 singleSource。",
        },
        "periods": [
            {
                "id": p["id"],
                "name": p["name"],
                "years": p["years"],
                "yearStart": p["yearStart"],
                "yearEnd": p["yearEnd"],
                "eraId": p["eraId"],
                "eraName": p["eraName"],
            }
            for p in periods
        ],
        "levels": LEVELS,
        "registers": REGISTERS,
        "featureTypes": FEATURE_TYPES,
        "stats": stats,
        "chains": [chains[cid] for cid in sorted(chains)],
        "passages": [passages[pid] for pid in sorted(passages)],
        "materials": [materials[mid] for mid in sorted(materials)],
        "units": [units[uid] for uid in sorted(units)],
        "observations": observations,
        "duplicates": sorted(duplicates, key=lambda d: (d["observationId"], d["mergedId"])),
        "pendingQuotes": pending_quotes,
        "records": record_index,
    }
    for chain in model["chains"]:
        chain["sourceKeys"] = {k: sorted(v) for k, v in chain["sourceKeys"].items()}
        chain["names"].sort()
    return model


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args()
    model = build()
    content = json.dumps(model, ensure_ascii=False, separators=(",", ":")) + "\n"
    if args.check:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != content:
            raise SystemExit("特征证据表需要重建，执行 python analysis/build_feature_evidence.py")
        say("data/feature-evidence.json 与重建结果一致")
        return
    TARGET.write_text(content, encoding="utf-8", newline="\n")
    stats = model["stats"]
    say(f"已写出 {TARGET.relative_to(ROOT)}")
    say(f"  记录 {stats['records']} 条；行 {stats['units']} 个（宽泛地名 {stats['broadPlaceNameUnits']}）")
    say(f"  观察 {stats['observationsRaw']} → {stats['observationsAfter']}（合并复录 {stats['duplicatesMerged']}）")
    say(f"  来源键 {stats['sourceKeysBefore']} → 来源链 {stats['chainsAfter']}")
    say(f"  材料 {stats['materials']} 条（被多条观察共用 {stats['materialsShared']} 条）")
    say(f"  可标点位置 {stats['positions']['plottable']} 条（{stats['positions']['unitsWithPlottable']} 行）；"
        f"释地候选 {stats['positions']['candidateAnchors']} 条，不上图")
    say(f"  稀疏期：{'、'.join(stats['sparsePeriods']) or '无'}")


if __name__ == "__main__":
    main()
