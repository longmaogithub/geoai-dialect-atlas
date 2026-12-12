"""导入导出用的 JSON 与 CSV 编解码。"""

from __future__ import annotations

import csv
import io
import json
from typing import Any, Iterable

from .resources import Field, Resource

SKIP_CSV_FIELDS = {"createdAt", "updatedAt"}


def csv_columns(resource: Resource) -> list[Field]:
    return [f for f in resource.fields if f.name not in SKIP_CSV_FIELDS]


def cell(field: Field, value: Any) -> str:
    if value is None:
        return ""
    if field.type == "bool":
        return "true" if value else "false"
    if field.is_json:
        return json.dumps(value, ensure_ascii=False)
    return str(value)


def to_csv(resource: Resource, items: Iterable[dict[str, Any]]) -> str:
    fields = csv_columns(resource)
    buffer = io.StringIO(newline="")
    writer = csv.writer(buffer, lineterminator="\r\n")
    writer.writerow([f.name for f in fields])
    for item in items:
        writer.writerow([cell(f, item.get(f.name)) for f in fields])
    return buffer.getvalue()


def from_csv(resource: Resource, text: str) -> list[dict[str, Any]]:
    if text.startswith("\ufeff"):
        text = text[1:]
    reader = csv.DictReader(io.StringIO(text))
    known = {f.name for f in resource.fields}
    rows: list[dict[str, Any]] = []
    for raw in reader:
        item: dict[str, Any] = {}
        for key, value in raw.items():
            if key is None or key not in known:
                continue
            text_value = (value or "").strip()
            if text_value == "":
                continue
            field = resource.field(key)
            if field is None:
                continue
            if field.is_json:
                try:
                    item[key] = json.loads(text_value)
                except ValueError:
                    item[key] = text_value
            else:
                item[key] = text_value
        if item:
            rows.append(item)
    return rows


def to_json(items: Any) -> str:
    return json.dumps(items, ensure_ascii=False, indent=2)


def parse_json_payload(text: str) -> Any:
    data = json.loads(text)
    if isinstance(data, dict):
        for key in ("items", "data", "records", "rows"):
            if isinstance(data.get(key), list):
                return data[key]
        return [data]
    if isinstance(data, list):
        return data
    raise ValueError("JSON 需要是数组，或包含 items / data / records / rows 数组的对象")
