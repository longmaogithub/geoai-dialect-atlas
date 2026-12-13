"""生成浏览器端的历史要素年代旁挂表。

运行方式（仓库根目录）::

    python analysis/build_historical_years.py           # 重新生成 data/historical-years.js
    python analysis/build_historical_years.py --check   # 只核对已提交产物，不写文件

产物：``data/historical-years.js``（``window.ATLAS_YEARS = {...};``），在 ``map.js``
之前由 ``index.html`` 加载。**不修改** ``data/atlas-data.js``：时间轴要用的年份只放在
旁挂表里，页面按记录 id 取值。

输入：

* ``data/atlas-data.js``          163 条历史要素（只读）
* ``data/historical-dates.json``  47 个 ``date`` 字符串的归一结果（只读）

``data/historical-dates.json`` 是日期归一阶段（``temporal-plan.md`` 阶段一）的产物，
这里原样引用，**不重新归一**：``yearStart`` / ``yearEnd`` / ``precision`` /
``attestation`` / ``openEnded`` 一律照抄。

本脚本只多做三件归一结果里没有、但连续时间轴必须有的事：

1. **时期数值区间**（``eras``）。``atlas-data.js`` 的 ``eras[]`` 只有文案串
   （「前202年至220年」），时间轴需要数值区间，取自 ``temporal-plan.md`` §1.4。
2. **出现年**（``appearYear``）。同一条 ``date`` 串下常常挂着几十条记录
   （汉代 36 条同属「西汉末前后（扬雄《方言》成书）」），全压在 ``yearStart`` 上会
   在拖动时炸成一批。规则见 ``SPREAD_WITHIN_DATE``。
3. **迁徙到达年**（``arriveYear``）。迁徙线按记录自己的年代区间生长：出现年是区间
   起点，到达年是区间终点，不摊年份、不顺延。顺延会把到达年写到文献区间之外。

溯源配对（``lineage``）是人工判断，写死在本文件里，方便复核与修改。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
ATLAS_JS = DATA / "atlas-data.js"
DATES_JSON = DATA / "historical-dates.json"
YEARS_JS = DATA / "historical-years.js"

PREFIX = "window.ATLAS_DATA = "

# temporal-plan.md §1.4：时期按钮要驱动时间轴，必须补的数值区间。
# 键是 atlas-data.js 里 eras[].id；文案串 eras[].years 保持不动（深链接依赖它）。
ERA_SPANS: dict[str, tuple[int, int]] = {
    "han": (-202, 220),
    "weijin": (220, 589),
    "song": (960, 1279),
    "mingqing": (1368, 1912),
    "modern": (1912, 2026),
}

# 同一条 date 串下的记录，按 atlas-data.js 里的先后顺序均匀摊在该串的年代区间内。
# 关掉它（改成 False）则同串记录全部在 yearStart 出现，拖动时会一批一批地炸。
# 迁徙不参与摊年份：线的生长区间就是记录自己的年代区间。
SPREAD_WITHIN_DATE = True

# 同名/同源区域跨时期形变的配对表（相邻时期，一对一）。
# 依据是两条记录的原称与释地：同一块地域在不同文献里的不同叫法。
# 配不上的（东齐海岱、南楚、中夏、宋鲁之间、青幽之间、关西、河北、
# 钱塘一带、广西、浙人、广州与东莞、闽地、齐人 等）不写进来，页面照常按年代出现，
# 只是不做形变。
LINEAGE: list[tuple[str, str]] = [
    # 汉 → 魏晋南北朝
    ("han-qinjin", "weijin-qinlong"),      # 秦晋之间 → 秦陇
    ("han-sanfu", "weijin-guanzhong"),      # 三辅 → 关中
    ("han-liangyi", "weijin-liangyi"),      # 梁益之间 → 梁益
    ("han-qilu", "weijin-shandong"),        # 齐鲁之间 → 山东
    ("han-zhaowei", "weijin-yanzhao"),      # 赵魏之间 → 燕赵
    ("han-guandong", "weijin-beitu"),       # 自关而东 → 北土
    ("han-wuyang", "weijin-jiangdong"),     # 吴扬之间 → 江东
    ("han-huai", "weijin-huainan"),         # 江淮南楚 → 淮南
    ("han-jingyang", "weijin-wuchu"),       # 荆扬之间 → 吴楚
    ("han-liangzhou", "weijin-longyou"),    # 凉州 → 陇右
    # 魏晋南北朝 → 宋
    ("weijin-jiangnan", "song-jiangnan"),   # 江南 → 江南
    ("weijin-jiangdong", "song-wu"),        # 江东 → 吴地
    ("weijin-qinlong", "song-qin"),         # 秦陇 → 秦地
    ("weijin-liangyi", "song-shu"),         # 梁益 → 蜀地
    ("weijin-beitu", "song-bei"),           # 北土 → 北人
    ("weijin-wuchu", "song-nan"),           # 吴楚 → 南人
    ("weijin-longyou", "song-xibei"),       # 陇右 → 西北
    # 宋 → 明清
    ("song-wu", "mingqing-wu"),             # 吴地 → 吴人
    ("song-min", "mingqing-minren"),        # 闽 → 闽人
    ("song-jiangnan", "mingqing-jiangnan"), # 江南 → 江南
]

HEADER = """// 历史要素年代旁挂表，由 analysis/build_historical_years.py 生成，请勿手工修改。
// 年代归一结果见 data/historical-dates.json；本表只做「记录 → 出现年」映射与溯源配对。
// 页面按记录 id 取值，data/atlas-data.js 不改动。
"""


class SourceError(RuntimeError):
    """源数据读不出来或自相矛盾。"""


def load_atlas() -> dict:
    text = ATLAS_JS.read_text(encoding="utf-8")
    index = text.index(PREFIX)
    body = text[index + len(PREFIX):].strip()
    if body.endswith(";"):
        body = body[:-1]
    return json.loads(body)


def load_dates() -> dict[str, dict]:
    payload = json.loads(DATES_JSON.read_text(encoding="utf-8"))
    return {entry["date"]: entry for entry in payload["entries"]}


def clamp(value: int, low: int, high: int) -> int:
    return max(low, min(high, value))


def build(atlas: dict, dates: dict[str, dict]) -> dict:
    eras: list[dict] = []
    records: dict[str, dict] = {}
    # 先按（时期, date）分组，摊年份时要用组内序号。
    groups: dict[tuple[str, str], list[dict]] = {}
    for era in atlas["eras"]:
        span = ERA_SPANS.get(era["id"])
        if span is None:
            raise SourceError(f"时期 {era['id']} 没有数值区间，请补进 ERA_SPANS")
        eras.append({"id": era["id"], "yearStart": span[0], "yearEnd": span[1]})
        for record in era.get("records", []):
            groups.setdefault((era["id"], record["date"]), []).append(record)

    era_span = {era["id"]: (era["yearStart"], era["yearEnd"]) for era in eras}
    for era in atlas["eras"]:
        low, high = era_span[era["id"]]
        for record in era.get("records", []):
            entry = dates.get(record["date"])
            if entry is None:
                raise SourceError(f"{record['id']} 的 date「{record['date']}」不在归一结果里")
            # 归一区间照抄，只在落到本时期之外时截到时期边界：
            # 时期是硬切换（1912 年换近现代图层），跨期出现会和时期卡片对不上。
            start = clamp(int(entry["yearStart"]), low, high)
            end = clamp(int(entry["yearEnd"]), low, high)
            group = groups[(era["id"], record["date"])]
            position = group.index(record)
            is_migration = record["kind"] == "migration"
            if SPREAD_WITHIN_DATE and not is_migration and len(group) > 1:
                appear = round(start + (end - start) * position / (len(group) - 1))
            else:
                appear = start
            item = {
                "yearStart": int(entry["yearStart"]),
                "yearEnd": int(entry["yearEnd"]),
                "appearYear": int(appear),
                "datePrecision": entry["precision"],
                "openEnded": bool(entry["openEnded"]),
                "attestation": {
                    "yearStart": entry["attestation"]["yearStart"],
                    "yearEnd": entry["attestation"]["yearEnd"],
                    "note": entry["attestation"]["note"],
                },
            }
            if is_migration:
                # 迁徙线的生长区间就是记录自己的年代区间：出现年取区间起点，到达年取
                # 区间终点（都已截到本时期边界）。不摊年份、不顺延，到达年不会超出文献区间。
                item["arriveYear"] = int(end)
            records[record["id"]] = item

    kinds = {record["id"]: record["kind"] for era in atlas["eras"] for record in era.get("records", [])}
    lineage = []
    sources: set[str] = set()
    targets: set[str] = set()
    for source, target in LINEAGE:
        for key in (source, target):
            if key not in records:
                raise SourceError(f"配对 {source} → {target} 里的 {key} 不在 atlas-data.js 里")
            if kinds[key] != "region":
                raise SourceError(f"配对 {source} → {target} 里的 {key} 不是区域，无法形变")
        # 一个区域至多一个前身、一个后继，但可以串成链（吴扬之间 → 江东 → 吴地 → 吴人）。
        if source in sources:
            raise SourceError(f"{source} 是两组配对的前身，区域只能一对一")
        if target in targets:
            raise SourceError(f"{target} 是两组配对的后继，区域只能一对一")
        sources.add(source)
        targets.add(target)
        if records[target]["appearYear"] <= records[source]["appearYear"]:
            raise SourceError(f"配对 {source} → {target} 的后继没有比前身晚出现")
        lineage.append({"from": source, "to": target})

    axis_start = min(era["yearStart"] for era in eras)
    axis_end = max(era["yearEnd"] for era in eras)
    return {
        "version": 1,
        "generatedBy": "analysis/build_historical_years.py",
        "source": {
            "atlas": "data/atlas-data.js",
            "dates": "data/historical-dates.json",
            "note": "年代区间照抄归一结果；appearYear 与 arriveYear 是时间轴专用的派生值。",
        },
        "axis": {"yearStart": axis_start, "yearEnd": axis_end},
        "spreadWithinDate": SPREAD_WITHIN_DATE,
        "eras": eras,
        "lineage": lineage,
        "records": records,
    }


def render(payload: dict) -> str:
    return HEADER + "window.ATLAS_YEARS = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n"


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对历史要素年代旁挂表")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    args = parser.parse_args(argv)

    try:
        payload = build(load_atlas(), load_dates())
    except SourceError as error:
        print("✗", error)
        return 1
    expected = render(payload)

    if args.check:
        if not YEARS_JS.exists():
            print(f"缺少 {YEARS_JS.relative_to(ROOT)}")
            return 1
        if YEARS_JS.read_text(encoding="utf-8") != expected:
            print("✗ data/historical-years.js 与源数据不一致，请重新运行 python analysis/build_historical_years.py")
            return 1
        print(f"✓ data/historical-years.js 与源数据一致（记录 {len(payload['records'])}、"
              f"配对 {len(payload['lineage'])}、轴 {payload['axis']['yearStart']}—{payload['axis']['yearEnd']}）")
        return 0

    YEARS_JS.write_text(expected, encoding="utf-8")
    print(f"已写入 {YEARS_JS.relative_to(ROOT)}：记录 {len(payload['records'])}、"
          f"配对 {len(payload['lineage'])}、轴 {payload['axis']['yearStart']}—{payload['axis']['yearEnd']}，"
          f"{YEARS_JS.stat().st_size} 字节")
    return 0


if __name__ == "__main__":
    sys.exit(main())
