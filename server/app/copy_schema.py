"""网站文案的键位说明：站点实际读哪些键、每个键是什么类型。

站点（index.html / app.js / lexicon-search.js / map.js）只按点路径读
`data/site-copy.json` 里的一部分键。这里把这一部分固定下来，后台据此决定：

- 哪些键可以在后台编辑（只有站点真正读取的键）；
- 哪些键不能删（删掉站点就少一段文案）；
- 每个键允许写什么类型（写成别的类型会让站点渲染出错）。

`data/site-copy.json` 里还有 8 个不在后台开放编辑的键。`version`、`site.tagline`、
`search.record.historicalPlace`、`search.resultBarQuery`
站点已不再读取；`extensionEntries.*` 是补充语料的来源分类（词条还是字音），归语料库
管理，不属于文案。它们照旧保存在库里并原样写回文件。
"""

from __future__ import annotations

from typing import Any

STRING_KEYS: tuple[str, ...] = (
    "about.sourcesTitle",
    "about.title",
    "feedback.body",
    "feedback.label",
    "feedback.repo",
    "feedback.title",
    "footer.note",
    "map.allLabel",
    "map.branchColorHint",
    "map.branchColorLabel",
    "map.branchEvidence",
    "map.branchGradeHigh",
    "map.branchGradeLow",
    "map.branchGradeMid",
    "map.branchNoCleanCounty",
    "map.branchTreeNote",
    "map.collapseLabel",
    "map.connectAmap",
    "map.continuityGradeMid",
    "map.continuityGradeStrong",
    "map.continuityGradeWeak",
    "map.continuityLabel",
    "map.continuityPredecessorLabel",
    "map.continuitySuccessorLabel",
    "map.countyLoadFailed",
    "map.countyOnlyNote",
    "map.exitSearchHint",
    "map.exitSearchLabel",
    "map.expandLabel",
    "map.emptyPeriodHint",
    "map.emptyPeriodSummary",
    "map.emptyPeriodTitle",
    "map.invertSelectionLabel",
    "map.layersHint",
    "map.layersTitle",
    "map.legendGroups.contact",
    "map.legendGroups.count",
    "map.legendGroups.current",
    "map.legendGroups.earlier",
    "map.legendGroups.migration",
    "map.legendGroups.region",
    "map.legendGroups.site",
    "map.legendGroups.toggle",
    "map.legendGroups.unlocated",
    "map.lineageLabel",
    "map.lineageTag",
    "map.lexiconCoordinateRegion",
    "map.lexiconCoordinateSite",
    "map.lexiconCoordinateUncertain",
    "map.lexiconPeriodUncertain",
    "map.modernPeriodSummary",
    "map.levelNotes.city",
    "map.levelNotes.nation",
    "map.levelNotes.street",
    "map.modernLinkContinuity",
    "map.modernLinkLabel",
    "map.modernProbLabel",
    "map.modernProbNote",
    "map.modernProbSample",
    "map.modernProbSampleUnit",
    "map.modernProbUncovered",
    "map.precisionRing",
    "map.rangeProxyNote",
    "map.reloadBase",
    "map.resetLabel",
    "map.selectAllLabel",
    "map.sourcePeriodNote",
    "map.sourcePeriodPlain",
    "map.unlocatedHint",
    "map.unlocatedNote",
    "map.zoomApply",
    "map.zoomHint",
    "map.zoomInLabel",
    "map.zoomInvalid",
    "map.zoomLabel",
    "map.zoomOutLabel",
    "map.zoomUnit",
    "search.allEras",
    "search.allTitle",
    "search.backToResults",
    "search.branchAllLabel",
    "search.branchLabel",
    "search.characterHint",
    "search.cityLabel",
    "search.clearLabel",
    "search.comboNoMatch",
    "search.countLabel",
    "search.countyLabel",
    "search.dialectAllLabel",
    "search.dialectLabel",
    "search.emptyText",
    "search.eraAllLabel",
    "search.eraLabel",
    "search.exitResults",
    "search.exportCsv.allLabel",
    "search.exportCsv.filenamePrefix",
    "search.exportCsv.headers.concept",
    "search.exportCsv.headers.era",
    "search.exportCsv.headers.form",
    "search.exportCsv.headers.id",
    "search.exportCsv.headers.ipa",
    "search.exportCsv.headers.locator",
    "search.exportCsv.headers.originalId",
    "search.exportCsv.headers.place",
    "search.exportCsv.headers.placeUpstream",
    "search.exportCsv.headers.source",
    "search.exportCsv.headers.sourceForm",
    "search.exportCsv.headers.type",
    "search.exportCsv.headers.url",
    "search.exportCsv.label",
    "search.exportCsv.pageLabel",
    "search.intro",
    "search.loadEarlier",
    "search.loadError",
    "search.loadMore",
    "search.metaLine",
    "search.noResults",
    "search.placeAllLabel",
    "search.placeLabel",
    "search.placeOption",
    "search.placeResetLabel",
    "search.placeUnknownAdmin",
    "search.placeholder",
    "search.provenanceExt",
    "search.provenancePrefix",
    "search.provinceAllLabel",
    "search.provinceLabel",
    "search.queryLabel",
    "search.queryHint",
    "search.record.characterChip",
    "search.record.conceptChip",
    "search.record.confidenceLabel",
    "search.record.editionLabel",
    "search.record.glossLabel",
    "search.record.glyphLabel",
    "search.record.historicalChip",
    "search.record.locatorLabel",
    "search.record.matchChip",
    "search.record.matchLabels.concept",
    "search.record.matchLabels.conceptPinyin",
    "search.record.matchLabels.form",
    "search.record.matchLabels.formPinyin",
    "search.record.matchLabels.pinyinInitial",
    "search.record.matchLabels.place",
    "search.record.matchLabels.placePinyin",
    "search.record.matchLabels.reading",
    "search.record.matchLabels.readingNear",
    "search.record.matchLabels.reference",
    "search.record.noWrittenForm",
    "search.record.noteLabel",
    "search.record.openOriginal",
    "search.record.openSource",
    "search.record.originalNameLabel",
    "search.record.pageLabel",
    "search.record.parallelLabel",
    "search.record.quoteLabel",
    "search.record.readingLabel",
    "search.record.sourceFormLabel",
    "search.record.sourceLabel",
    "search.record.sourceLineLabel",
    "search.record.surveyChip",
    "search.record.surveyPeriodLabel",
    "search.record.unmappedChip",
    "search.resultCounts",
    "search.resultTitle",
    "search.showDistribution",
    "search.showOnMap",
    "search.showUnlocated",
    "search.sourceAllLabel",
    "search.sourceLabel",
    "search.subAllLabel",
    "search.subLabel",
    "search.title",
    "site.title",
)

#: 数组键：整块作为一条记录保存，item 说明每一项的形状。
ARRAY_SPECS: dict[str, dict[str, Any]] = {
    "layers": {
        "label": "图层与图例",
        "item": {"id": "string", "label": "string", "hint": "string"},
        "note": "id 决定地图认不认这一层，不要新增站点不认识的 id",
    },
    "search.quickWords": {
        "label": "快捷词",
        "item": "string",
        "note": "检索框下面的常用词",
    },
    "about.paragraphs": {
        "label": "关于段落",
        "item": "string",
        "note": "每项是一段文字",
    },
    "sources": {
        "label": "资料来源",
        "item": {"name": "string", "url": "string"},
        "note": "关于页列出的来源清单",
    },
    "footer.links": {
        "label": "页脚链接",
        "item": {"label": "string", "href": "string"},
        "note": "页脚外链",
    },
    "extensions": {
        "label": "扩展词表文件",
        "item": "string",
        "note": "站点载入 data/ 下的补充词表文件名；站点会按顺序合并",
    },
}

ARRAY_KEYS: tuple[str, ...] = tuple(ARRAY_SPECS)

SITE_KEYS: frozenset[str] = frozenset(STRING_KEYS) | frozenset(ARRAY_KEYS)

class CopyError(ValueError):
    """文案键或取值不合法。"""


def is_site_key(key: str) -> bool:
    return key in SITE_KEYS


def key_label(key: str) -> str:
    spec = ARRAY_SPECS.get(key)
    if spec:
        return str(spec.get("label", key))
    return key


def key_note(key: str) -> str:
    spec = ARRAY_SPECS.get(key)
    if spec:
        return str(spec.get("note", ""))
    return ""


def _type_name(value: Any) -> str:
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, str):
        return "string"
    if isinstance(value, list):
        return "array"
    if isinstance(value, dict):
        return "object"
    if isinstance(value, (int, float)):
        return "number"
    return "null"


def _check_item(key: str, item: Any, spec: Any, index: int) -> None:
    where = f"{key}[{index}]"
    if spec == "string":
        if not isinstance(item, str):
            raise CopyError(f"{where} 需要是字符串，现在是 {_type_name(item)}")
        return
    if isinstance(spec, dict):
        if not isinstance(item, dict):
            raise CopyError(f"{where} 需要是对象，现在是 {_type_name(item)}")
        for name, kind in spec.items():
            if name not in item:
                raise CopyError(f"{where} 缺少字段 {name}")
            if kind == "string" and not isinstance(item[name], str):
                raise CopyError(f"{where}.{name} 需要是字符串，现在是 {_type_name(item[name])}")
        return
    # 未知形状不做限制


def validate_entry(key: str, value: Any) -> None:
    """检查单个文案键与取值；不合法时抛 CopyError。"""
    key = (key or "").strip()
    if not key:
        raise CopyError("文案键不能为空")
    if key not in SITE_KEYS:
        raise CopyError(
            f"站点没有读取 {key}，后台不能编辑这个键；"
            "可编辑的键见 /api/copy/schema"
        )
    if key in ARRAY_SPECS:
        if not isinstance(value, list):
            raise CopyError(f"{key} 需要是数组，现在是 {_type_name(value)}")
        spec = ARRAY_SPECS[key]["item"]
        for index, item in enumerate(value):
            _check_item(key, item, spec, index)
        return
    if not isinstance(value, str):
        raise CopyError(f"{key} 需要是文本，现在是 {_type_name(value)}")


def flatten(document: dict[str, Any], prefix: str = "") -> list[tuple[str, Any]]:
    """与 copy_store.flatten 相同的展开规则。"""
    items: list[tuple[str, Any]] = []
    for key, value in document.items():
        path = f"{prefix}{key}"
        if isinstance(value, dict) and value:
            items.extend(flatten(value, f"{path}."))
        else:
            items.append((path, value))
    return items


def validate_document(document: Any) -> None:
    """整份文案必须覆盖站点读取的全部键，类型也要对。

    文档里多出来的键不做限制：它们照原样保存并写回文件。
    """
    if not isinstance(document, dict):
        raise CopyError("文案需要是 JSON 对象")
    found = dict(flatten(document))
    missing = sorted(SITE_KEYS - set(found))
    if missing:
        raise CopyError(
            "缺少站点要用的文案键：" + "、".join(missing[:12])
            + (" 等 %d 个" % len(missing) if len(missing) > 12 else "")
        )
    for key, value in found.items():
        if key in SITE_KEYS:
            validate_entry(key, value)


def default_document() -> dict[str, Any]:
    """仓库里没有 data/site-copy.json 时写入的占位文案。

    文本一律留空：站点读不到就用自己的内置默认值，不会渲染成空白。
    """
    document: dict[str, Any] = {}
    for key in STRING_KEYS:
        parts = key.split(".")
        node = document
        for part in parts[:-1]:
            nxt = node.get(part)
            if not isinstance(nxt, dict):
                nxt = {}
                node[part] = nxt
            node = nxt
        node[parts[-1]] = ""
    for key in ARRAY_KEYS:
        parts = key.split(".")
        node = document
        for part in parts[:-1]:
            nxt = node.get(part)
            if not isinstance(nxt, dict):
                nxt = {}
                node[part] = nxt
            node = nxt
        node[parts[-1]] = []
    return document


def describe() -> dict[str, Any]:
    """给管理界面用的说明。"""
    return {
        "stringKeys": list(STRING_KEYS),
        "arrayKeys": [
            {"key": key, "label": spec.get("label", key), "item": spec.get("item"), "note": spec.get("note", "")}
            for key, spec in ARRAY_SPECS.items()
        ],
        "total": len(SITE_KEYS),
        "note": "只有站点实际读取的键可以在后台编辑；其余键原样保留并写回文件。",
    }
