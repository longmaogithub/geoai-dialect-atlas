#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把历史方言区的「今日方言区构成概率」整理成浏览器可直接引入的数据文件。

运行方式（仓库根目录）::

    python analysis/build_historical_modern_probs.py            # 写出 data/historical-modern-probs.js
    python analysis/build_historical_modern_probs.py --check    # 只核对已提交产物，不写文件

输入：

* ``output/historical-inference.json``  实验产物。取
  ``historical_regions.records[].model.top_areas``（固定 3 项）与 ``model.n_counties``，
  以及 ``labels.unlearnable_areas``。
* ``data/atlas-data.js``                只用来取 ``kind == "region"`` 的记录 id 与它们的出现顺序。

产物：``data/historical-modern-probs.js``
（``window.HISTORICAL_MODERN_PROBS = {...};``）。**不改**任何前端文件，页面按记录 id 取值。

口径：

1. 概率是模型估计的今日方言区构成，与「今多属」同源，只作参考，不是承袭关系的证据。
2. ``uncovered`` 直接取 ``labels.unlearnable_areas``：这 8 个方言区没有任何单一方言县可作
   训练标签，模型对它们恒为 0，页面要据此说明「模型未覆盖」。
3. ``records`` 的键顺序按 ``data/atlas-data.js`` 里 ``kind == "region"`` 记录的出现顺序，
   保证重复运行逐字节相同。
4. 概率保留 4 位小数，``n`` 是 ``model.n_counties``。
5. 写文件前自校验：每条 id 在 ``data/atlas-data.js`` 里存在且 ``kind == "region"``；
   ``top`` 恰好 3 项、概率都在 [0,1]、降序、三项之和不超过 1、没有 NaN/None。
   校验不过就报错退出，**不写文件**。

关于「降序」：源数据里可能有个别记录的前三项出现并列（四舍五入到 4 位小数后相等）。
并列条数随 ``output/historical-inference.json`` 的每次重跑而变，不是固定值——2026-12-18
这一轮重跑后是 0 条（上一轮有 1 条：``yuan-yunnan-jinchi`` 的第 2/3 项相等）。默认只要求
非递增（降序），并列打印告警、不算错误；加 ``--strict`` 时并列也按错误处理、拒绝写文件。
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE_JSON = ROOT / "output" / "historical-inference.json"
ATLAS_JS = ROOT / "data" / "atlas-data.js"
OUT_JS = ROOT / "data" / "historical-modern-probs.js"

ATLAS_NAME = "window.ATLAS_DATA"
OUT_NAME = "window.HISTORICAL_MODERN_PROBS"
OUT_ASSIGN = OUT_NAME + " = "

VERSION = 1
GENERATED_BY = "analysis/build_historical_modern_probs.py"
SOURCE_LABEL = "output/historical-inference.json"
NOTE = "模型估计的今日方言区构成概率；与「今多属」同源，只作参考"
TOP_N = 3
PROB_DIGITS = 4
#: 三项之和的容差（四舍五入可能带来 1e-4 量级的进位）。
SUM_TOLERANCE = 1e-9


class SourceError(RuntimeError):
    """源数据读不出来或自相矛盾。"""


def say(text: str) -> None:
    """控制台可能是 GBK：打不出来的字符换成问号，不要因为打印而崩掉。"""
    try:
        print(text)
    except UnicodeEncodeError:
        encoding = sys.stdout.encoding or "utf-8"
        print(text.encode(encoding, "replace").decode(encoding))


# ---------------------------------------------------------------------------
# 读文件
# ---------------------------------------------------------------------------
def load_json(path) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


def parse_js(text: str, name: str) -> dict:
    """``window.XXX = {…};`` 形式的文件：剥掉前缀与结尾分号后按 JSON 解析。"""
    match = re.search(re.escape(name) + r"\s*=\s*", text)
    if not match:
        raise SourceError(f"文件里找不到 {name} = ")
    payload = text[match.end():].strip()
    if payload.endswith(";"):
        payload = payload[:-1].strip()
    try:
        data = json.loads(payload)
    except ValueError as error:
        raise SourceError(f"{name} 的内容不是合法 JSON：{error}") from error
    if not isinstance(data, dict):
        raise SourceError(f"{name} 的内容不是对象")
    return data


def load_js(path, name: str) -> dict:
    return parse_js(Path(path).read_text(encoding="utf-8"), name)


def atlas_regions(atlas: dict) -> tuple[list[str], dict[str, object]]:
    """按出现顺序返回 ``kind == "region"`` 的记录 id，以及每个 id 的 kind。"""
    order: list[str] = []
    kinds: dict[str, object] = {}
    for era in atlas.get("eras") or []:
        if not isinstance(era, dict):
            continue
        for record in era.get("records") or []:
            if not isinstance(record, dict):
                continue
            record_id = record.get("id")
            if not isinstance(record_id, str) or not record_id:
                continue
            kinds.setdefault(record_id, record.get("kind"))
            if record.get("kind") == "region" and record_id not in order:
                order.append(record_id)
    return order, kinds


# ---------------------------------------------------------------------------
# 生成
# ---------------------------------------------------------------------------
def _prob(value):
    """把源概率四舍五入到 4 位小数；不是数值的原样带回去，交给校验报错。"""
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return value
    return round(float(value), PROB_DIGITS)


def build(inference: dict, atlas: dict) -> dict:
    """组装产物；源数据缺字段时尽量保留原样，由 validate() 报出具体问题。"""
    regions = inference.get("historical_regions")
    source_records = regions.get("records") if isinstance(regions, dict) else None
    if not isinstance(source_records, list) or not source_records:
        raise SourceError("output/historical-inference.json 里没有 historical_regions.records")

    labels = inference.get("labels")
    uncovered = labels.get("unlearnable_areas") if isinstance(labels, dict) else None
    if not isinstance(uncovered, list) or not all(isinstance(item, str) for item in uncovered):
        raise SourceError("output/historical-inference.json 里没有 labels.unlearnable_areas")

    order, _ = atlas_regions(atlas)
    index: dict[str, dict] = {}
    for record in source_records:
        if isinstance(record, dict) and isinstance(record.get("id"), str):
            index.setdefault(record["id"], record)

    records: dict[str, dict] = {}
    for record_id in order:
        item = index.get(record_id)
        if item is None:
            continue  # 缺记录交给 validate() 报错
        model = item.get("model") if isinstance(item.get("model"), dict) else {}
        top = model.get("top_areas")
        entries = []
        for entry in top if isinstance(top, list) else []:
            if isinstance(entry, list) and len(entry) == 2 and isinstance(entry[0], str):
                entries.append([entry[0], _prob(entry[1])])
            else:
                entries.append(entry)  # 形状不对，原样带回去让校验报错
        records[record_id] = {"n": model.get("n_counties"), "top": entries}

    return {
        "version": VERSION,
        "generatedBy": GENERATED_BY,
        "source": SOURCE_LABEL,
        "note": NOTE,
        "uncovered": list(uncovered),
        "records": records,
    }


def source_problems(inference: dict, order: list[str]) -> list[str]:
    """实验产物里出现了 data/atlas-data.js 没有的记录 id（或者是重复 id）。"""
    regions = inference.get("historical_regions")
    source_records = regions.get("records") if isinstance(regions, dict) else []
    known = set(order)
    problems: list[str] = []
    seen: set[str] = set()
    for record in source_records or []:
        if not isinstance(record, dict) or not isinstance(record.get("id"), str):
            problems.append(f"实验产物里有记录缺 id：{record!r}"[:120])
            continue
        record_id = record["id"]
        if record_id in seen:
            problems.append(f"实验产物里 id 重复：{record_id}")
        seen.add(record_id)
        if record_id not in known:
            problems.append(
                f"{record_id}：实验产物里有它，但 data/atlas-data.js 里没有这个 kind=region 的记录")
    return problems


def validate(payload: dict, order: list[str], kinds: dict, strict: bool = False):
    """产物合不合口径，返回 (问题列表, 告警列表)。问题非空时不得写文件。"""
    problems: list[str] = []
    warnings: list[str] = []

    records = payload.get("records")
    if not isinstance(records, dict) or not records:
        return ["产物里没有 records"], warnings

    for record_id in order:
        if record_id not in records:
            problems.append(f"缺少记录 {record_id}（data/atlas-data.js 里 kind=region）")
    for record_id in sorted(set(records) - set(order)):
        problems.append(f"多出记录 {record_id}（data/atlas-data.js 里没有这个 kind=region 的记录）")

    for record_id, item in records.items():
        if kinds.get(record_id) != "region":
            problems.append(
                f"{record_id}：在 data/atlas-data.js 里不是 kind=region（{kinds.get(record_id)!r}）")
        if not isinstance(item, dict) or set(item) != {"n", "top"}:
            problems.append(f"{record_id}：字段只能是 n 与 top")
            continue
        n = item["n"]
        if isinstance(n, bool) or not isinstance(n, int) or n <= 0:
            problems.append(f"{record_id}：n 必须是正整数（{n!r}）")
        top = item["top"]
        if not isinstance(top, list) or len(top) != TOP_N:
            problems.append(f"{record_id}：top 必须恰好 {TOP_N} 项")
            continue

        probs: list[float] = []
        broken = False
        for entry in top:
            if (not isinstance(entry, list) or len(entry) != 2
                    or not isinstance(entry[0], str) or not entry[0]
                    or isinstance(entry[1], bool)
                    or not isinstance(entry[1], (int, float))):
                problems.append(f"{record_id}：top 的每一项必须是 [方言区, 概率]：{entry!r}")
                broken = True
                continue
            prob = float(entry[1])
            if math.isnan(prob) or math.isinf(prob):
                problems.append(f"{record_id}：概率不是有限数：{entry[1]!r}")
                broken = True
                continue
            if not 0.0 <= prob <= 1.0:
                problems.append(f"{record_id}：概率越界：{prob}")
                broken = True
                continue
            probs.append(prob)
        if broken:
            continue

        if any(left < right for left, right in zip(probs, probs[1:])):
            problems.append(f"{record_id}：top 没有按概率降序：{probs}")
        elif any(left == right for left, right in zip(probs, probs[1:])):
            message = f"{record_id}：top 出现并列概率（不是严格降序）：{probs}"
            (problems if strict else warnings).append(message)

        total = sum(probs)
        if total > 1.0 + SUM_TOLERANCE:
            problems.append(f"{record_id}：三项概率之和 {total} 超过 1")

    return problems, warnings


def render(payload: dict) -> str:
    return (OUT_ASSIGN
            + json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False)
            + ";\n")


def counts_line(payload: dict) -> str:
    return (f"{len(payload['records'])} 条记录、"
            f"未覆盖方言区 {len(payload['uncovered'])} 个")


# ---------------------------------------------------------------------------
# --check 的差异要点
# ---------------------------------------------------------------------------
def describe_diff(actual: str, expected: str) -> list[str]:
    lines = ["✗ 产物与源数据不一致，请重新运行 python analysis/build_historical_modern_probs.py"]

    actual_lines = actual.splitlines()
    expected_lines = expected.splitlines()
    if len(actual_lines) != len(expected_lines):
        lines.append(f"✗ 行数不同：文件 {len(actual_lines)} 行，重新生成 {len(expected_lines)} 行")
    for number, (left, right) in enumerate(zip(actual_lines, expected_lines), start=1):
        if left != right:
            lines.append(f"✗ 第 {number} 行起不同：")
            lines.append(f"    文件：{left[:120]}")
            lines.append(f"    生成：{right[:120]}")
            break

    try:
        actual_payload = parse_js(actual, OUT_NAME)
        expected_payload = parse_js(expected, OUT_NAME)
    except (SourceError, ValueError) as error:
        lines.append(f"✗ 文件读不出来：{error}")
        return lines

    for key in ("version", "generatedBy", "source", "note", "uncovered"):
        if actual_payload.get(key) != expected_payload.get(key):
            lines.append(f"✗ {key} 不同：文件 {actual_payload.get(key)!r}，"
                         f"重新生成 {expected_payload.get(key)!r}")

    actual_records = actual_payload.get("records") or {}
    expected_records = expected_payload.get("records") or {}
    missing = [key for key in expected_records if key not in actual_records]
    extra = [key for key in actual_records if key not in expected_records]
    changed = [key for key in expected_records
               if key in actual_records and actual_records[key] != expected_records[key]]
    if missing:
        lines.append(f"✗ 文件缺少 {len(missing)} 条记录：{missing[:6]}")
    if extra:
        lines.append(f"✗ 文件多出 {len(extra)} 条记录：{extra[:6]}")
    if changed:
        lines.append(f"✗ {len(changed)} 条记录取值不同：{changed[:6]}")
    return lines


# ---------------------------------------------------------------------------
# 入口
# ---------------------------------------------------------------------------
def main(argv=None) -> int:
    parser = argparse.ArgumentParser(description="生成或核对历史方言区的今日方言区构成概率表")
    parser.add_argument("--check", action="store_true", help="只核对已提交产物，不写文件")
    parser.add_argument("--strict", action="store_true",
                        help="top 的概率必须严格降序，出现并列按错误处理")
    parser.add_argument("--source", default=str(SOURCE_JSON), help="实验产物 JSON")
    parser.add_argument("--atlas", default=str(ATLAS_JS), help="data/atlas-data.js")
    parser.add_argument("--out", default=str(OUT_JS), help="要写出的数据文件")
    args = parser.parse_args(argv)

    source_path = Path(args.source)
    atlas_path = Path(args.atlas)
    out_path = Path(args.out)

    try:
        inference = load_json(source_path)
        atlas = load_js(atlas_path, ATLAS_NAME)
        payload = build(inference, atlas)
    except (SourceError, ValueError, OSError) as error:
        say(f"✗ 源数据有问题：{error}")
        return 1

    order, kinds = atlas_regions(atlas)
    problems, warnings = validate(payload, order, kinds, strict=args.strict)
    problems = source_problems(inference, order) + problems
    if problems:
        for problem in problems[:20]:
            say(f"✗ {problem}")
        if len(problems) > 20:
            say(f"✗ …… 另有 {len(problems) - 20} 项")
        say(f"✗ 校验未通过（{len(problems)} 项），没有写 {out_path}")
        return 1
    for warning in warnings:
        say(f"! {warning}")

    try:
        expected = render(payload)
    except ValueError as error:
        say(f"✗ 产物序列化失败：{error}")
        return 1

    if args.check:
        if not out_path.exists():
            say(f"✗ 缺少 {out_path}")
            return 1
        text = out_path.read_text(encoding="utf-8")
        if text == expected:
            say(f"✓ {out_path.name} 与源数据一致（{counts_line(payload)}）")
            return 0
        for line in describe_diff(text, expected):
            say(line)
        return 1

    out_path.write_text(expected, encoding="utf-8")
    say(f"已写入 {out_path}：{counts_line(payload)}，{out_path.stat().st_size} 字节")
    return 0


if __name__ == "__main__":
    sys.exit(main())
