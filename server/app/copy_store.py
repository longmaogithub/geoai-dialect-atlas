"""网站文案：按「点路径」逐条存储，导出时还原成 data/site-copy.json 的嵌套结构。

叶子节点可以是字符串、数字、布尔、数组或对象；数组整体作为一条记录保存，
这样图层面板、快捷词、来源清单这类列表可以在后台整块编辑。
"""

from __future__ import annotations

import json
import sqlite3
from typing import Any

from .db import bump_data_version, now_iso

DEFAULT_COPY: dict[str, Any] = {
    "version": "1",
    "site": {
        "title": "中国方言地图",
        "tagline": "查一个词在不同地方怎么说，看方言在历史时期怎么变",
    },
    "map": {
        "zoomLabel": "放大倍数",
        "resetLabel": "复位",
        "zoomHint": "输入倍数后地图定位到对应级别",
    },
    "layers": [
        {"id": "dialect-range", "label": "方言分区", "hint": "显示各主要方言的范围"},
        {"id": "county-attribution", "label": "县级归属", "hint": "放大后按县界显示方言归属"},
        {"id": "survey-points", "label": "调查点", "hint": "词表调查的地点与坐标精度"},
        {"id": "historical-region", "label": "文献区域", "hint": "历史时期的方言区域"},
        {"id": "historical-site", "label": "城址", "hint": "可以定位到具体城址的记录"},
        {"id": "contact", "label": "接触带", "hint": "不同方言相遇的地带"},
        {"id": "migration", "label": "迁徙", "hint": "人口迁徙的方向"},
    ],
    "search": {
        "title": "查一个词",
        "placeholder": "例如：茄子、落苏、番薯",
        "quickWords": ["茄子", "落苏", "番薯", "外公"],
        "emptyText": "没有找到相关记录",
    },
    "about": {
        "title": "关于这张地图",
        "paragraphs": [
            "地图把五个历史时期放在同一张底图上：汉代、魏晋南北朝、宋代、明清和近现代。切换时期不会改变你正在看的中心和倍数。",
            "近现代的词条来自公开整理的词表：北京大学《汉语方言词汇》（1964）与刘俐李等《现代汉语方言核心词·特征词集》（2007）。每条记录都能回到原书页码或整理版的行号。",
            "历史时期的区域、城址、接触带和迁徙方向都写明释地依据和空间精度。范围待考的条目保留原称，放在名录里，不强行落到地图上。",
        ],
    },
    "sources": [
        {"name": "北京大学《汉语方言词汇》1964（CLDF 整理版 v5.1）", "url": "https://doi.org/10.5281/zenodo.13149151"},
        {"name": "刘俐李等《现代汉语方言核心词·特征词集》2007（整理版 v1.4）", "url": "https://doi.org/10.5281/zenodo.13254682"},
        {"name": "《中国语言地图集（第2版）》县级整理表", "url": "https://doi.org/10.5281/zenodo.15897647"},
        {"name": "项目仓库与完整来源清单", "url": "https://github.com/longmaogithub/geoai-dialect-atlas"},
    ],
    "footer": {
        "note": "底图为高德地图，专题内容由本项目整理。资料有误欢迎反馈。",
        "links": [
            {"label": "GitHub", "href": "https://github.com/longmaogithub/geoai-dialect-atlas"},
        ],
    },
}


def flatten(document: dict[str, Any], prefix: str = "") -> list[tuple[str, Any]]:
    items: list[tuple[str, Any]] = []
    for key, value in document.items():
        path = f"{prefix}{key}"
        if isinstance(value, dict) and value:
            items.extend(flatten(value, f"{path}."))
        else:
            items.append((path, value))
    return items


def unflatten(entries: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for path, value in entries:
        parts = path.split(".")
        node = result
        for part in parts[:-1]:
            nxt = node.get(part)
            if not isinstance(nxt, dict):
                nxt = {}
                node[part] = nxt
            node = nxt
        node[parts[-1]] = value
    return result


def value_type(value: Any) -> str:
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, (int, float)):
        return "number"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    return "string"


def _dump(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False)


def _load(raw: str) -> Any:
    try:
        return json.loads(raw)
    except ValueError:
        return raw


def section_of(key: str) -> str:
    return key.split(".", 1)[0]


def list_entries(
    conn: sqlite3.Connection, *, section: str = "", search: str = ""
) -> list[dict[str, Any]]:
    clauses: list[str] = []
    params: list[Any] = []
    if section:
        clauses.append("section = ?")
        params.append(section)
    if search:
        clauses.append("(LOWER(key) LIKE ? OR LOWER(value) LIKE ? OR LOWER(description) LIKE ?)")
        like = f"%{search.lower()}%"
        params.extend([like, like, like])
    where = (" WHERE " + " AND ".join(clauses)) if clauses else ""
    rows = conn.execute(
        f"SELECT * FROM copy_entries{where} ORDER BY section, sort_order, key", params
    ).fetchall()
    return [
        {
            "key": row["key"],
            "section": row["section"],
            "value": _load(row["value"]),
            "valueType": row["value_type"],
            "description": row["description"],
            "sortOrder": row["sort_order"],
            "updatedAt": row["updated_at"],
            "updatedBy": row["updated_by"],
        }
        for row in rows
    ]


def get_document(conn: sqlite3.Connection) -> dict[str, Any]:
    rows = conn.execute("SELECT key, value FROM copy_entries ORDER BY section, sort_order, key").fetchall()
    return unflatten([(row["key"], _load(row["value"])) for row in rows])


def upsert_entry(
    conn: sqlite3.Connection,
    key: str,
    value: Any,
    *,
    description: str | None = None,
    actor: str = "",
    sort_order: int | None = None,
) -> dict[str, Any]:
    key = key.strip()
    if not key:
        raise ValueError("文案键不能为空")
    existing = conn.execute("SELECT * FROM copy_entries WHERE key = ?", (key,)).fetchone()
    order = sort_order if sort_order is not None else (existing["sort_order"] if existing else 0)
    desc = description if description is not None else (existing["description"] if existing else "")
    conn.execute(
        "INSERT INTO copy_entries(key, section, value, value_type, description, sort_order, updated_at, updated_by) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?) "
        "ON CONFLICT(key) DO UPDATE SET section = excluded.section, value = excluded.value, "
        "value_type = excluded.value_type, description = excluded.description, "
        "sort_order = excluded.sort_order, updated_at = excluded.updated_at, updated_by = excluded.updated_by",
        (key, section_of(key), _dump(value), value_type(value), desc, order, now_iso(), actor),
    )
    bump_data_version(conn)
    row = conn.execute("SELECT * FROM copy_entries WHERE key = ?", (key,)).fetchone()
    return {
        "key": row["key"],
        "section": row["section"],
        "value": _load(row["value"]),
        "valueType": row["value_type"],
        "description": row["description"],
        "sortOrder": row["sort_order"],
        "updatedAt": row["updated_at"],
        "updatedBy": row["updated_by"],
    }


def delete_entry(conn: sqlite3.Connection, key: str) -> None:
    cursor = conn.execute("DELETE FROM copy_entries WHERE key = ?", (key,))
    if cursor.rowcount == 0:
        raise KeyError(key)
    bump_data_version(conn)


def replace_document(conn: sqlite3.Connection, document: dict[str, Any], *, actor: str = "") -> int:
    conn.execute("DELETE FROM copy_entries")
    count = 0
    for order, (key, value) in enumerate(flatten(document)):
        upsert_entry(conn, key, value, actor=actor, sort_order=order)
        count += 1
    bump_data_version(conn)
    return count


def merge_document(conn: sqlite3.Connection, document: dict[str, Any], *, actor: str = "") -> int:
    count = 0
    for key, value in flatten(document):
        upsert_entry(conn, key, value, actor=actor)
        count += 1
    return count


def seed_defaults(conn: sqlite3.Connection, document: dict[str, Any] | None = None) -> int:
    existing = conn.execute("SELECT COUNT(*) AS n FROM copy_entries").fetchone()["n"]
    if existing:
        return 0
    return replace_document(conn, document or DEFAULT_COPY, actor="system")
