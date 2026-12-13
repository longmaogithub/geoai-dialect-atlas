"""把仓库里的 JS 数据文件（window.XXX = {...}）转成 Python 对象。

只支持本仓库用到的写法：对象与数组字面量、双引号或单引号字符串、
行注释与块注释、尾随逗号。遇到函数或表达式会直接报错。
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any


def strip_comments(text: str) -> str:
    out: list[str] = []
    index = 0
    length = len(text)
    quote = ""
    while index < length:
        char = text[index]
        if quote:
            out.append(char)
            if char == "\\" and index + 1 < length:
                out.append(text[index + 1])
                index += 2
                continue
            if char == quote:
                quote = ""
            index += 1
            continue
        if char in "\"'":
            quote = char
            out.append(char)
            index += 1
            continue
        if char == "/" and index + 1 < length and text[index + 1] == "/":
            while index < length and text[index] != "\n":
                index += 1
            continue
        if char == "/" and index + 1 < length and text[index + 1] == "*":
            index += 2
            while index + 1 < length and not (text[index] == "*" and text[index + 1] == "/"):
                index += 1
            index += 2
            continue
        out.append(char)
        index += 1
    return "".join(out)


_KEY_RE = re.compile(r"([{,]\s*)([A-Za-z_$][A-Za-z0-9_$]*)\s*:")
_TRAILING_COMMA_RE = re.compile(r",(\s*[}\]])")


def _quote_keys(text: str) -> str:
    return _KEY_RE.sub(lambda m: f'{m.group(1)}"{m.group(2)}":', text)


def _single_to_double(text: str) -> str:
    """把单引号字符串改成双引号（仓库数据里只在少数注释性字段出现）。"""
    out: list[str] = []
    index = 0
    length = len(text)
    while index < length:
        char = text[index]
        if char == '"':
            out.append(char)
            index += 1
            while index < length:
                out.append(text[index])
                if text[index] == "\\" and index + 1 < length:
                    out.append(text[index + 1])
                    index += 2
                    continue
                if text[index] == '"':
                    index += 1
                    break
                index += 1
            continue
        if char == "'":
            index += 1
            buffer: list[str] = []
            while index < length and text[index] != "'":
                if text[index] == "\\" and index + 1 < length:
                    buffer.append(text[index : index + 2])
                    index += 2
                    continue
                buffer.append(text[index])
                index += 1
            index += 1
            body = "".join(buffer).replace('"', '\\"')
            out.append('"' + body + '"')
            continue
        out.append(char)
        index += 1
    return "".join(out)


def extract_literal(text: str, marker: str) -> str:
    position = text.find(marker)
    if position < 0:
        raise ValueError(f"未找到 {marker}")
    start = text.find("{", position)
    if start < 0:
        raise ValueError(f"{marker} 之后没有对象字面量")
    depth = 0
    quote = ""
    index = start
    length = len(text)
    while index < length:
        char = text[index]
        if quote:
            if char == "\\":
                index += 2
                continue
            if char == quote:
                quote = ""
            index += 1
            continue
        if char in "\"'":
            quote = char
        elif char == "{":
            depth += 1
        elif char == "}":
            depth -= 1
            if depth == 0:
                return text[start : index + 1]
        index += 1
    raise ValueError("对象字面量没有闭合")


def parse_js_data(path: Path, marker: str = "window.ATLAS_DATA") -> Any:
    raw = path.read_text(encoding="utf-8")
    literal = extract_literal(raw, marker)
    cleaned = strip_comments(literal)
    cleaned = _single_to_double(cleaned)
    cleaned = _quote_keys(cleaned)
    cleaned = _TRAILING_COMMA_RE.sub(r"\1", cleaned)
    return json.loads(cleaned)
