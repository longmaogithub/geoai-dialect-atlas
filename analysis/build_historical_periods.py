"""生成浏览器端的历史分期旁挂表。

运行方式（仓库根目录）::

    python analysis/build_historical_periods.py           # 重新生成 data/historical-periods.js
    python analysis/build_historical_periods.py --check   # 只核对已提交产物，不写文件

产物：``data/historical-periods.js``（``window.ATLAS_PERIODS = {...};``），在 ``map.js``
之前由 ``index.html`` 加载。**不修改** ``data/atlas-data.js`` 与
``data/historical-years.js``：分期只读这两份源数据，页面按记录 id 取值。

输入：

* ``data/atlas-data.js``          416 条历史要素（只读，只取记录 id 与先后顺序）
* ``data/historical-years.js``    每条记录的出现年 ``appearYear`` 与溯源配对 ``lineage``（只读）

分期边界按「记录的出现年」切分，不是按文献成书年代：出现年落在哪一期，这条记录就
归哪一期（``own``）。出现年由 ``data/historical-years.js`` 给出，规则是**一条 ``date``
串下的全部记录共用一个值 = 该串归一区间的中点**（超出轴范围时截到轴端），不再在串内部
摊年份——摊出来的年份不是纪年，同一部书被拆到两个期之后「本期新增」在同源文献内部变成
任意的。``validate()`` 因此新增一条硬性核对：同一条 ``date`` 串不得跨期。

页面点某一期时画的是「截至本期期末仍然存在的全部要素」（``visible``，累积），所以直接点
「明清」不会只剩本期新增。

``visible`` 的判定规则：出现年 ≤ 本期期末，且没有被后继在期末之前替换——后继的
出现年（``lineage`` 里 ``to`` 的 ``appearYear``）≤ 本期期末时，前身本期不画。

分期表（``PERIODS``）与各期说明（``SUMMARIES``）都写死在本文件顶部，方便复核与修改；
改完重新运行本脚本即可。``summary`` 必须基于该期 ``own`` 记录的实际内容（读了哪些
文献、记了哪些区域/城址/接触带/迁徙方向），不得写记录里没有的东西。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ATLAS_JS = DATA / "atlas-data.js"
YEARS_JS = DATA / "historical-years.js"
PERIODS_JS = DATA / "historical-periods.js"

ATLAS_PREFIX = "window.ATLAS_DATA = "
YEARS_PREFIX = "window.ATLAS_YEARS = "
PERIODS_PREFIX = "window.ATLAS_PERIODS = "

# ---------------------------------------------------------------------------
# 分期表：11 期，按记录出现年切分。首尾相接，正好覆盖 data/historical-years.js 的轴
# （前 202 — 2026）。eraId/eraName 是所属的五个大时期，检索筛选与旧深链接仍按大时期。
# gap=True 的期没有新增要素，画面与上一期相同。归属口径改成「按 date 串整体定期」之后，
# 隋唐五代有 5 条（《切韵序》4 条 + 北宋笔记追述五代 1 条），不再是空档；元期补入
# 《中原音韵》与《云南志略》共 16 条之后，11 期已无空档期（gap 全为 False）。
# eraId 一律不动：隋唐五代沿用 weijin、元沿用 song，检索筛选与旧深链接仍按大时期。
# ---------------------------------------------------------------------------
PERIODS: list[dict] = [
    {"id": "xihan", "name": "西汉", "years": "前202年至8年",
     "yearStart": -202, "yearEnd": 8, "eraId": "han", "eraName": "汉代", "gap": False},
    {"id": "donghan", "name": "东汉", "years": "9年至220年",
     "yearStart": 9, "yearEnd": 220, "eraId": "han", "eraName": "汉代", "gap": False},
    {"id": "weijin", "name": "魏晋", "years": "221年至316年",
     "yearStart": 221, "yearEnd": 316, "eraId": "weijin", "eraName": "魏晋南北朝", "gap": False},
    {"id": "nanbeichao", "name": "南北朝", "years": "317年至589年",
     "yearStart": 317, "yearEnd": 589, "eraId": "weijin", "eraName": "魏晋南北朝", "gap": False},
    {"id": "suitang", "name": "隋唐五代", "years": "590年至959年",
     "yearStart": 590, "yearEnd": 959, "eraId": "weijin", "eraName": "魏晋南北朝", "gap": False},
    {"id": "beisong", "name": "北宋", "years": "960年至1126年",
     "yearStart": 960, "yearEnd": 1126, "eraId": "song", "eraName": "宋代", "gap": False},
    {"id": "nansong", "name": "南宋", "years": "1127年至1279年",
     "yearStart": 1127, "yearEnd": 1279, "eraId": "song", "eraName": "宋代", "gap": False},
    {"id": "yuan", "name": "元", "years": "1280年至1367年",
     "yearStart": 1280, "yearEnd": 1367, "eraId": "song", "eraName": "宋代", "gap": False},
    {"id": "ming", "name": "明", "years": "1368年至1643年",
     "yearStart": 1368, "yearEnd": 1643, "eraId": "mingqing", "eraName": "明清", "gap": False},
    {"id": "qing", "name": "清", "years": "1644年至1911年",
     "yearStart": 1644, "yearEnd": 1911, "eraId": "mingqing", "eraName": "明清", "gap": False},
    {"id": "modern", "name": "近现代", "years": "1912年至今",
     "yearStart": 1912, "yearEnd": 2026, "eraId": "modern", "eraName": "近现代", "gap": False},
]

# ---------------------------------------------------------------------------
# 各期说明（1—2 句）。只写该期 own 记录里真实存在的文献、区域、城址、接触带与迁徙方向；
# 地名与文献一律能在该期记录里查到。gap 期写明暂无资料、沿用上一期状态。
# 归属口径改成「按 date 串整体定期」后，东汉、魏晋、南北朝、隋唐五代、北宋、明六条
# 的 own 变了，说明随之重写。
# ---------------------------------------------------------------------------
SUMMARIES: dict[str, str] = {
    "xihan": (
        "扬雄《方言》与班固《汉书·地理志下》构成本期主干：前者记秦晋之间、东齐海岱、赵魏之间、"
        "梁益之间、吴扬之间、南楚、中夏、凉州、三辅、自关而东等地域限定，并留关东西、桂林之中、"
        "西甌、毒屋、黄石野、朝鲜洌水之间四条只记原称、未画界的条目；后者记长安、临淄、邯郸、蓟、"
        "番禺等都会，以及邯郸都会往来、临淄五民杂处等接触带。"
        "另有齐人西迁、楚昭屈景西迁长陵、关东下贫徙河西四郡、秦灭韩徙民南阳等西汉初至武帝时的迁徙方向。"
    ),
    "donghan": (
        "本期含新莽（9—23 年）。只有两条年代区间横跨整个汉代的记录落在这里：班固《汉书·地理志下》"
        "「秦地」记关中陵邑的接触带，以及同书赵地条记赵、齐、卫、楚之徙入定襄、云中、五原的迁徙方向。"
        "扬雄《方言》的条目按成书年代归入西汉，本期没有东汉独有的文献。"
        "本期另新增 14 条政区代理示意：以《后汉书》郡国志（志出司马彪《续汉书》）所载司隶校尉部与"
        "十三州刺史部建置为代理，画出司隶·关东、关西·三辅、豫州、兖州·冀州、青州·齐、徐州、凉州、"
        "益州、荆州·江汉、荆州·江湘、扬州·吴会、扬州·淮南豫章、并州·幽州与交州，"
        "方言证据仍取《说文解字》与《释名》的关东／关西、豫司兖冀等条目。"
    ),
    "weijin": (
        "郭璞《方言注》以江东、关西、陇右、淮南立说，并记长沙、建平、汝南三地的晋人说法。"
    ),
    "nanbeichao": (
        "颜之推《颜氏家训》以金陵、洛下、邺、江陵比较南北语音，记下河北、江南、山东、北土、"
        "关中等人群与吴越与金陵、顿丘染江南风教、北杂夷虏等接触带，另有北魏迁都洛阳、"
        "“江陵陷没，音被关中”与太山羊侃入南三条迁徙。"
        "沈约《宋书·州郡志一》记永嘉南渡、京口、山阴与江北侨立四州，标出侨郡县与流民杂处的接触带；"
        "《魏书》记平城。"
        "本期另新增 13 条政区代理示意：以沈约《宋书·州郡志》与魏收《魏书·地形志》所载州郡建置为代理，"
        "画出金陵（扬州）、洛下（司州）、郢州·江淮、荆州·江陵、邺（相州）、幽州·营州、并州、"
        "凉州·秦州、梁州·益州、青州·徐州·兖州、江州·江西、晋安·建安（闽）与宁州（南中）；"
        "其中江州、晋安·建安、宁州三条另据《宋书》卷三十五、《颜氏家训·风操》与"
        "《华阳国志·南中志》收窄。"
    ),
    "suitang": (
        "陆法言《切韵序》作于隋仁寿元年（601），记开皇初论音，并列吴楚、燕赵、秦陇、梁益四区，"
        "是本期唯一的同时代材料。另有王辟之《渑水燕谈录》追述五代钱塘一带称茄为“落苏”的旧事，"
        "陆游《老学庵笔记》对避讳说存疑。"
        "本期另新增 13 条政区代理示意：以魏徵等《隋书·地理志》与刘昫等《旧唐书·地理志》所载州郡／道"
        "建置为代理，画出河北、中原·洛汴、齐、南阳·上洛弘农、豫章、岭南、黔中与江南东道·吴音；"
        "《切韵序》「江东取韵，与河北复殊」是河北一条的同期旁证；豫章一条《切韵序》无据，"
        "只取《隋书》风俗条的郡级分组；江南东道·吴音一条取慧琳、玄应音义所记吴音与江南用例。"
        "另补淮南道扬州、楚州与河南道泗州、海州、徐州五条，取刘昫等《旧唐书》卷四十、卷三十八所载领县"
        "为代理，两卷逐字检索「風俗」「方言」「言語」「土音」「語音」均为 0 处，方言名置空待考；"
        "今泰州、南通之地唐属扬州海陵县境，泗州之宿豫、下邳唐末改隶徐州，均按唐初口径归入，属推定。"
    ),
    "beisong": (
        "《东京梦华录》记汴京诸门俗呼，朱彧《萍洲可谈》记广州市舶亭与“住唐”“住蕃”，"
        "苏轼《东坡志林》记眉州青神县与黄州的俗名。"
        "本期另新增 14 条政区代理示意：以脱脱等《宋史·地理志》所载路建置为代理，画出京畿·京东路、"
        "京西路、河北路、河东路、陕西路、两浙路、淮南路、江南路、荆湖路、成都府路·潼川府路、"
        "利州路、夔州路、福建路与广南路，旁证取沈括《梦溪笔谈》与朱彧《萍洲可谈》卷三。"
    ),
    "nansong": (
        "陆游《老学庵笔记》记吴地、闽、秦地、蜀地与北人、南人之别，并记洛阳、成都、南郑的方音；"
        "周去非《岭外代答》记广西，庄绰《鸡肋编》记浙人、江南、西北，赵彦卫《云麓漫钞》记平江府。"
        "靖康之难后宋室南渡，临安城内外成为北来官话与吴语相遇的接触带。"
        "本期另新增 6 条政区代理示意：以《宋史·地理志》所载路建置为代理，画出利州路·夔州路、荆湖路、"
        "淮南路、广南东路、京西路与中原·洛阳，旁证取陆游《老学庵笔记》卷六与《爱日斋丛抄》卷五。"
    ),
    "yuan": (
        "周德清《中原音韵》（泰定甲子 1324 自序与《正语作词起例》）以中原为正音基准，"
        "记「四海同音」的全国、南方、闽海与诸方语之病；虞集《中原音韵序》并列吴楚、燕冀、秦陇、"
        "梁益、河北河东五区并记吴地音例，琐非复初《中原音韵序》以「天下之正音」对举中原与江南，"
        "另记东南与江南。李京《云南志略》（大德五年 1301 奉使宣慰乌蛮）记中庆、威楚、大理、永昌的"
        "僰人转白人与顺元、曲靖、乌蒙、乌撒、越巂的罗罗，并记末些蛮、金齿与大理城。"
        "本期另新增 9 条政区代理示意：以宋濂等《元史·地理志》所载行中书省建置为代理，画出中书省·腹里、"
        "河南江北、江浙、江西、湖广、陕西、四川、甘肃与辽阳九个行中书省。"
    ),
    "ming": (
        "顾起元《客座赘语》以留都南京为主，记吴人、闽人、齐人的父母称谓；田汝成《西湖游览志余》"
        "记杭州市井说法，郎瑛《七修类稿》记汴音入杭州城，谢肇淛《五杂俎》记福州。"
        "徐光启《农政全书》记番藷移植到闽地并列出江、湖、闽中三处产地，另记种源传闻所涉的“海外”，"
        "另有湖广填四川的西迁方向。"
        "本期另新增 21 条政区代理示意，已按文献重划：南京·应天府（留都）、山东布政使司、"
        "浙江布政使司·杭州府与吴人（苏松嘉湖常）四条把原来的省域收缩到文献所指的府，"
        "几何取历史政区边界图层 1500 年府州切片所列府／州的并集，"
        "方言名分别改据顾起元《客座赘语》卷一与郎瑛《七修类稿》卷二十六立「南都方言」「齐鲁方言」"
        "「杭音」「吴人土音」；京师·北直隶、山西、河南、陕西、江西、湖广、四川、广东、广西与"
        "云南·贵州十条布政使司本轮未找到可核的明代方言材料，仍以张廷玉等《明史·地理志》所载建置"
        "为政区代理，方言名置空待考；「闽地」与「齐人」两条方言名同样置空待考，「闽人」一条维持原判。"
        "另补南直隶扬州府、淮安府（淮南）、淮安府（淮北）、徐州（直隶州）、镇江府与泗州（淮北）、"
        "泗州（淮南）七条，取张廷玉等《明史》卷四〇·地理一南京所载领州领县为代理，该卷逐字检索"
        "「風俗」「方言」「言語」「土音」「語音」均为 0 处，方言名置空待考；淮安府与泗州辖境跨淮河，"
        "淮北州县按淮河地形线归徐淮，属推定；镇江府一条只作吴地条带的政区代理旁证。"
    ),
    "qing": (
        "屈大均《广东新语》“土言”条记广州、东莞、阳春、高明、新会、惠州、香山、顺德等县的称谓与语讹，"
        "并记广州茄又称“矮瓜”。"
        "蒋毓英《台湾府志》记台湾府与漳、泉言语入台湾，周亮工《闽小记》记乐清、延平府、京师与江南，"
        "周及徐所述成都与川西交界则是清前期移民的接触带。"
        "本期另新增 27 条政区代理示意，已按文献重划：直隶·顺天府（京师）、江苏·苏松、河南、湖南、"
        "广东·广州府（除花县、龙门、清远、新安四县）、广东·潮州府（除大埔、丰顺二县）＋惠州府海丰县、"
        "山西、陕西、安徽、浙江·嘉湖、江西、湖北、四川·成都府、广西·桂林正音与贵州十五条"
        "把原来的省域收缩到文献所指的府／州，并新增客话区、宁绍、杭州府、徽州府、福建（八闽）、"
        "天津府与广西·粤东音七条；方言名与依据改取徐珂《清稗类钞》方言类、"
        "李渔《闲情偶寄》声容部·习技第四「正音」与词曲部·宾白第四、屈大均《广东新语》卷十一，"
        "几何取历史政区边界图层 1820 年府州切片所列府／州的并集，"
        "广州府、潮州府与客话区三条因需县级拆分改用 1911 年县级切片聚合。"
        "山东、东三省、甘肃与云南四条本轮未找到可核的清代方言材料，仍以赵尔巽等《清史稿·地理志》"
        "所载建置为政区代理，方言名置空待考；广东·琼州府维持原判，江南一条范围不变、只订正依据。"
        "此后又补十四条政区代理示意：安徽、江西、湖北、湖南四条取赵尔巽等《清史稿·地理志》所载建置"
        "（该四卷无风俗、方言记载，方言名置空待考），江苏·江宁府一条取《清史稿》卷五十八「領縣七」"
        "与徐珂《清稗类钞》卷046「江寧語」词例，江苏江北七条（扬州府、淮安府淮南、淮安府淮北、"
        "海州直隶州、通州直隶州、海门直隶厅、徐州府）取同卷所载领县为代理，其中扬州府一条另据"
        "《清稗类钞》卷046「揚州語」词例立方言名，淮安府淮北二县按淮河地形线归徐淮，属推定；"
        "江苏江南二条（常州府、镇江府）同取该卷「領縣八」「領廳一，縣四」为代理，"
        "只作吴地条带的政区代理旁证，不作吴音边界的文献陈述；"
        "本期政区代理示意合计 41 条。"
    ),
    "modern": "本期暂无新增历史要素，地图不绘制历史要素，只显示调查点、方言区与县级行政区分布。",
}

HEADER = """// 历史分期旁挂表，由 analysis/build_historical_periods.py 生成，请勿手工修改。
// 分期边界按记录的出现年（data/historical-years.js）切分；页面按记录 id 取值，
// data/atlas-data.js 的五个时期照旧用于检索筛选与深链接。
"""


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


def record_order(atlas: dict) -> list[str]:
    """atlas-data.js 里记录的先后顺序，own / visible 都按它排。"""
    return [record["id"] for era in atlas["eras"] for record in era.get("records", [])]


def hide_years(years: dict) -> dict[str, int]:
    """前身被后继替换的年份 = 后继的出现年。"""
    records = years["records"]
    table: dict[str, int] = {}
    for pair in years.get("lineage", []):
        source, target = pair["from"], pair["to"]
        if source not in records or target not in records:
            raise SourceError(f"溯源配对 {source} → {target} 里有记录不在年代表里")
        if source in table:
            raise SourceError(f"{source} 是两组配对的前身，区域只能一对一")
        table[source] = int(records[target]["appearYear"])
    return table


def period_of(year: int, periods: list[dict]) -> list[str]:
    return [period["id"] for period in periods
            if period["yearStart"] <= year <= period["yearEnd"]]


def build(atlas: dict, years: dict) -> dict:
    order = record_order(atlas)
    years_records = years["records"]
    missing = [rid for rid in order if rid not in years_records]
    if missing:
        raise SourceError(f"年代表里缺少记录：{'、'.join(missing[:8])}")
    hide = hide_years(years)

    periods = []
    records: dict[str, dict] = {}
    for spec in PERIODS:
        start, end = spec["yearStart"], spec["yearEnd"]
        own = [rid for rid in order if start <= years_records[rid]["appearYear"] <= end]
        visible = [rid for rid in order
                   if years_records[rid]["appearYear"] <= end
                   and (rid not in hide or hide[rid] > end)]
        summary = SUMMARIES.get(spec["id"])
        if summary is None:
            raise SourceError(f"分期 {spec['id']} 没有写 summary，请补进 SUMMARIES")
        periods.append({
            "id": spec["id"],
            "name": spec["name"],
            "years": spec["years"],
            "yearStart": start,
            "yearEnd": end,
            "eraId": spec["eraId"],
            "eraName": spec["eraName"],
            "gap": bool(spec["gap"]),
            "summary": summary,
            "own": own,
            "visible": visible,
        })

    for rid in order:
        hits = period_of(int(years_records[rid]["appearYear"]), PERIODS)
        if len(hits) != 1:
            raise SourceError(f"{rid} 的出现年 {years_records[rid]['appearYear']} 落在 {len(hits)} 期里")
        records[rid] = {
            "periodId": hits[0],
            "appearYear": int(years_records[rid]["appearYear"]),
            "hideYear": hide.get(rid),
        }

    return {
        "version": 1,
        "generatedBy": "analysis/build_historical_periods.py",
        "source": {"atlas": "data/atlas-data.js", "years": "data/historical-years.js"},
        "axis": {"yearStart": min(spec["yearStart"] for spec in PERIODS),
                 "yearEnd": max(spec["yearEnd"] for spec in PERIODS)},
        "periods": periods,
        "records": records,
    }


def validate(payload: dict, atlas: dict, years: dict) -> list[str]:
    """按分期规则复核一份分期数据（生成的或文件里读出来的），返回问题列表。"""
    problems: list[str] = []
    order = record_order(atlas)
    years_records = years["records"]
    hide = hide_years(years)
    periods = payload.get("periods", [])
    records = payload.get("records", {})
    axis = payload.get("axis", {})

    # 1. 分期首尾相接，正好覆盖轴
    if not periods:
        return ["periods 为空"]
    if periods[0]["yearStart"] != axis.get("yearStart"):
        problems.append(f"首期起点 {periods[0]['yearStart']} 不等于轴起点 {axis.get('yearStart')}")
    if periods[-1]["yearEnd"] != axis.get("yearEnd"):
        problems.append(f"末期终点 {periods[-1]['yearEnd']} 不等于轴终点 {axis.get('yearEnd')}")
    for previous, current in zip(periods, periods[1:]):
        if current["yearStart"] != previous["yearEnd"] + 1:
            problems.append(
                f"{previous['id']} 期末 {previous['yearEnd']} 与 {current['id']} 期首 "
                f"{current['yearStart']} 没有首尾相接"
            )
    era_names = {era["id"]: era["name"] for era in atlas["eras"]}
    seen_ids: set[str] = set()
    for period in periods:
        if period["id"] in seen_ids:
            problems.append(f"分期 id 重复：{period['id']}")
        seen_ids.add(period["id"])
        if period["eraId"] not in era_names:
            problems.append(f"{period['id']} 的 eraId {period['eraId']} 不在 atlas-data.js 的五个大时期里")
        elif period["eraName"] != era_names[period["eraId"]]:
            problems.append(f"{period['id']} 的 eraName「{period['eraName']}」与 atlas-data.js 的"
                            f"「{era_names[period['eraId']]}」不一致")
        if not isinstance(period.get("summary"), str):
            problems.append(f"{period['id']} 缺少 summary")

    # 2. 每条记录恰好落在一期
    for rid in order:
        hits = period_of(int(years_records[rid]["appearYear"]), periods)
        if len(hits) != 1:
            problems.append(f"{rid} 的出现年 {years_records[rid]['appearYear']} 落在 {len(hits)} 期里，"
                            "每条记录必须恰好落在一期")
        if rid not in records:
            problems.append(f"records 里缺少 {rid}")
            continue
        item = records[rid]
        if len(hits) == 1 and item.get("periodId") != hits[0]:
            problems.append(f"{rid} 的 periodId 是 {item.get('periodId')}，按出现年应为 {hits[0]}")
        if item.get("appearYear") != int(years_records[rid]["appearYear"]):
            problems.append(f"{rid} 的 appearYear 是 {item.get('appearYear')}，"
                            f"年代表里是 {years_records[rid]['appearYear']}")
        if item.get("hideYear") != hide.get(rid):
            problems.append(f"{rid} 的 hideYear 是 {item.get('hideYear')}，按溯源配对应为 {hide.get(rid)}")
    for rid in records:
        if rid not in order:
            problems.append(f"records 里多出 atlas-data.js 没有的记录 {rid}")

    # 3. 同一条 date 串不得跨期：归属按 date 串整体定期
    date_of = {record["id"]: record.get("date")
               for era in atlas["eras"] for record in era.get("records", [])}
    period_by_date: dict[str, set[str]] = {}
    for rid in order:
        date = date_of.get(rid)
        if not date:
            problems.append(f"{rid} 没有 date 字段，无法核对归属")
            continue
        period_by_date.setdefault(date, set()).add(str(records.get(rid, {}).get("periodId")))
    for date, pids in period_by_date.items():
        if len(pids) > 1:
            members = [rid for rid in order if date_of.get(rid) == date]
            problems.append(f"date「{date}」下的 {len(members)} 条记录被拆到 {len(pids)} 期"
                            f"（{'、'.join(sorted(pids))}），同一条 date 串必须整体归入一期")

    # 4. own / visible 符合「出现年 ≤ 期末且未被后继在期末前替换」
    for period in periods:
        start, end = period["yearStart"], period["yearEnd"]
        own = [rid for rid in order if start <= years_records[rid]["appearYear"] <= end]
        visible = [rid for rid in order
                   if years_records[rid]["appearYear"] <= end
                   and (rid not in hide or hide[rid] > end)]
        if period.get("own") != own:
            problems.append(f"{period['id']} 的 own 与出现年区间不符：应有 {len(own)} 条，"
                            f"现有 {len(period.get('own', []))} 条")
        if period.get("visible") != visible:
            problems.append(f"{period['id']} 的 visible 与「出现年 ≤ 期末且未被后继在期末前替换」不符："
                            f"应有 {len(visible)} 条，现有 {len(period.get('visible', []))} 条")
        # 5. gap 期没有新增要素
        if period.get("gap") and period.get("own"):
            problems.append(f"{period['id']} 是空档期，own 必须为空，现有 {len(period['own'])} 条")
        # 6. 近现代期不参与历史要素绘制
        if period["eraId"] == "modern" and period.get("own"):
            problems.append(f"{period['id']} 属于近现代，own 必须为空，现有 {len(period['own'])} 条")

    return problems


def describe_differences(actual: dict, expected: dict) -> list[str]:
    """文件里的分期数据与重新生成的结果差在哪，一条一条说清楚。"""
    notes: list[str] = []
    for key in ("version", "generatedBy", "source", "axis"):
        if actual.get(key) != expected.get(key):
            notes.append(f"{key} 不一致：文件里是 {actual.get(key)!r}，重新生成是 {expected.get(key)!r}")

    actual_periods = {period.get("id"): period for period in actual.get("periods", [])}
    expected_periods = {period["id"]: period for period in expected["periods"]}
    for pid in sorted(set(actual_periods) | set(expected_periods)):
        if pid not in actual_periods:
            notes.append(f"文件里缺少分期 {pid}")
            continue
        if pid not in expected_periods:
            notes.append(f"文件里多出分期 {pid}")
            continue
        for field in ("name", "years", "yearStart", "yearEnd", "eraId", "eraName", "gap", "summary"):
            if actual_periods[pid].get(field) != expected_periods[pid].get(field):
                notes.append(f"{pid}.{field} 不一致：文件里是 {actual_periods[pid].get(field)!r}，"
                             f"重新生成是 {expected_periods[pid].get(field)!r}")
        for field in ("own", "visible"):
            if actual_periods[pid].get(field) != expected_periods[pid].get(field):
                notes.append(f"{pid}.{field} 不一致：文件里 {len(actual_periods[pid].get(field, []))} 条，"
                             f"重新生成 {len(expected_periods[pid].get(field, []))} 条")

    actual_records = actual.get("records", {})
    expected_records = expected["records"]
    for rid in sorted(set(actual_records) | set(expected_records)):
        if rid not in actual_records:
            notes.append(f"records 里缺少 {rid}")
        elif rid not in expected_records:
            notes.append(f"records 里多出 {rid}")
        elif actual_records[rid] != expected_records[rid]:
            notes.append(f"records.{rid} 不一致：文件里是 {actual_records[rid]!r}，"
                         f"重新生成是 {expected_records[rid]!r}")
    return notes


def render(payload: dict) -> str:
    return (HEADER + PERIODS_PREFIX
            + json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
            + ";\n")


def counts_line(payload: dict) -> str:
    return "、".join(f"{period['name']} {len(period['own'])}/{len(period['visible'])}"
                     for period in payload["periods"])


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对历史分期旁挂表")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)

    try:
        atlas = load_js(ATLAS_JS, ATLAS_PREFIX)
        years = load_js(YEARS_JS, YEARS_PREFIX)
        payload = build(atlas, years)
    except (SourceError, ValueError, KeyError, OSError) as error:
        say(f"✗ 源数据有问题：{error}")
        return 1

    problems = validate(payload, atlas, years)
    if problems:
        for problem in problems:
            say(f"✗ {problem}")
        return 1

    expected = render(payload)

    if args.check:
        if not PERIODS_JS.exists():
            say(f"✗ 缺少 {PERIODS_JS.relative_to(ROOT)}")
            return 1
        text = PERIODS_JS.read_text(encoding="utf-8")
        if text == expected:
            say(f"✓ {PERIODS_JS.relative_to(ROOT)} 与源数据一致（记录 {len(payload['records'])}、"
                f"分期 {len(payload['periods'])}、轴 {payload['axis']['yearStart']}—"
                f"{payload['axis']['yearEnd']}）")
            return 0
        try:
            actual = load_js(PERIODS_JS, PERIODS_PREFIX)
        except (ValueError, OSError) as error:
            say(f"✗ {PERIODS_JS.relative_to(ROOT)} 读不出来：{error}")
            return 1
        notes = describe_differences(actual, payload)
        for problem in validate(actual, atlas, years):
            say(f"✗ 文件本身不合规则：{problem}")
        for note in notes[:40]:
            say(f"✗ {note}")
        if len(notes) > 40:
            say(f"…… 另有 {len(notes) - 40} 处差异")
        say("✗ data/historical-periods.js 与源数据不一致，"
            "请重新运行 python analysis/build_historical_periods.py")
        return 1

    PERIODS_JS.write_text(expected, encoding="utf-8")
    say(f"已写入 {PERIODS_JS.relative_to(ROOT)}：记录 {len(payload['records'])}、"
        f"分期 {len(payload['periods'])}、轴 {payload['axis']['yearStart']}—"
        f"{payload['axis']['yearEnd']}，{PERIODS_JS.stat().st_size} 字节")
    say(f"各期 own/visible：{counts_line(payload)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
