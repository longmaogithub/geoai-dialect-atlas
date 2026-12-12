"""资源定义：数据库列与 API 字段的唯一来源。

管理界面按这里的定义生成表格、表单和筛选器，导入导出按 aliases 兼容仓库里
已有的 JSON 字段名，extra 列保存 schema 之外的字段以便原样往返。
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .datasets import ENTRY_KINDS


@dataclass(frozen=True)
class Field:
    name: str  # API 字段名
    column: str  # 数据库列名
    type: str = "text"  # text | int | float | bool | json | list
    label: str = ""
    required: bool = False
    searchable: bool = False
    filterable: bool = False
    readonly: bool = False
    help: str = ""
    options: tuple[str, ...] = ()  # 有取值范围时给管理界面渲染下拉框

    @property
    def is_json(self) -> bool:
        return self.type in {"json", "list"}


@dataclass
class Resource:
    name: str  # API 路径段
    table: str
    label: str
    fields: list[Field]
    default_sort: str = "id"
    aliases: dict[str, str] = field(default_factory=dict)
    id_field: str = "id"
    note: str = ""

    def field(self, name: str) -> Field | None:
        for item in self.fields:
            if item.name == name:
                return item
        return None

    @property
    def writable(self) -> list[Field]:
        return [f for f in self.fields if not f.readonly]

    @property
    def searchable(self) -> list[Field]:
        return [f for f in self.fields if f.searchable]

    @property
    def filterable(self) -> list[Field]:
        return [f for f in self.fields if f.filterable]

    def columns(self) -> list[str]:
        return [f.column for f in self.fields]


def _timestamps() -> list[Field]:
    return [
        Field("createdAt", "created_at", "text", "创建时间", readonly=True),
        Field("updatedAt", "updated_at", "text", "更新时间", readonly=True),
    ]


def _dataset() -> Field:
    return Field(
        "dataset",
        "dataset",
        "text",
        "数据集",
        filterable=True,
        searchable=True,
        help=(
            "这一行来自仓库里的哪个数据文件：survey-supplement、lexicon-records、"
            "survey-corpus-ext、historical-lexicon、atlas-data"
        ),
    )


def _sort_order() -> Field:
    return Field("sortOrder", "sort_order", "int", "文件内顺序", help="导出时按这个顺序写回文件")


SOURCE_FIELDS = [
    Field("id", "id", "text", "来源编号", required=True),
    Field("scope", "scope", "text", "范围", filterable=True,
          help="modern 近现代语料；historical-lexicon 历史文献；historical-atlas 历史图层"),
    Field("name", "name", "text", "名称", required=True, searchable=True),
    Field("authors", "authors", "text", "作者", searchable=True),
    Field("year", "year", "int", "出版年", filterable=True),
    Field("publisher", "publisher", "text", "出版者"),
    Field("locator", "locator", "text", "定位（页码/表号/卷次）", searchable=True),
    Field("url", "url", "text", "链接", searchable=True),
    Field("doi", "doi", "text", "DOI"),
    Field("license", "license", "text", "许可"),
    Field("kind", "kind", "text", "类型", filterable=True,
          help="方言志 / 词典 / 调查字表 / 期刊论文 / 学位论文 / 数据库"),
    Field("surveyPeriod", "survey_period", "text", "调查年代"),
    Field("edition", "edition", "text", "版本"),
    Field("detail", "detail", "text", "著录详情", searchable=True),
    Field("short", "short", "text", "简称"),
    Field("origin", "origin", "text", "上游数据集"),
    Field("confidence", "confidence", "text", "可信度"),
    Field("notes", "notes", "text", "备注", searchable=True),
    Field("parallels", "parallels", "list", "对读本"),
    Field("extra", "extra", "json", "其他字段"),
    Field("originalId", "original_id", "text", "原始编号",
          help="导出到仓库文件时使用的编号；留空则与 id 相同"),
    Field("entryKind", "entry_kind", "text", "记录性质", filterable=True,
          options=ENTRY_KINDS,
          help="lexeme 词条（concept 是概念、word 是词形）；"
               "character 字音（word 是单个汉字、phonetic 是读音、concept 是该字释义）"),
    _dataset(),
    _sort_order(),
] + _timestamps()

PLACE_FIELDS = [
    Field("id", "id", "text", "地点编号", required=True),
    Field("name", "name", "text", "名称", required=True, searchable=True),
    Field("nameUpstream", "name_upstream", "text", "上游写法", searchable=True),
    Field("kind", "kind", "text", "类别", filterable=True, help="survey 调查点；historical 文献区域"),
    Field("adminPath", "admin_path", "text", "行政路径", searchable=True),
    Field("province", "province", "text", "省", searchable=True, filterable=True),
    Field("city", "city", "text", "市", searchable=True, filterable=True),
    Field("county", "county", "text", "县", searchable=True, filterable=True),
    Field("town", "town", "text", "乡镇", searchable=True),
    Field("village", "village", "text", "村", searchable=True),
    Field("latitude", "latitude", "float", "纬度"),
    Field("longitude", "longitude", "float", "经度"),
    Field("precision", "precision", "text", "定位精度", filterable=True,
          help="村 / 乡镇 / 县级 / 市级 / 省级 / 跨地域示意 / 范围待考"),
    Field("coordSource", "coord_source", "text", "坐标来源"),
    Field("group", "group", "text", "方言大区", searchable=True, filterable=True),
    Field("region", "region", "text", "方言区", searchable=True, filterable=True),
    Field("subregion", "subregion", "text", "方言片", searchable=True),
    Field("glottocode", "glottocode", "text", "Glottocode"),
    Field("surveyYear", "survey_year", "int", "调查年份"),
    Field("notes", "notes", "text", "备注", searchable=True),
    Field("sourceIds", "source_ids", "list", "来源编号"),
    Field("extra", "extra", "json", "其他字段"),
    _dataset(),
    _sort_order(),
] + _timestamps()

CONCEPT_FIELDS = [
    Field("id", "id", "text", "概念编号", required=True),
    Field("name", "name", "text", "概念", required=True, searchable=True, filterable=True),
    Field("number", "number", "int", "序号"),
    Field("parameterId", "parameter_id", "text", "上游参数编号"),
    Field("english", "english", "text", "英文", searchable=True),
    Field("gloss", "gloss", "text", "释义", searchable=True),
    Field("originalGloss", "original_gloss", "text", "上游释义"),
    Field("concepticon", "concepticon", "text", "Concepticon"),
    Field("notes", "notes", "text", "备注", searchable=True),
    Field("extra", "extra", "json", "其他字段"),
    _dataset(),
    _sort_order(),
] + _timestamps()

RECORD_FIELDS = [
    Field("id", "id", "text", "记录编号", required=True),
    Field("placeId", "place_id", "text", "地点编号", searchable=True, filterable=True),
    Field("placeRef", "place_ref", "text", "地点原值", readonly=True),
    Field("concept", "concept", "text", "概念", required=True, searchable=True, filterable=True,
          help="词条填概念；字音填该字的释义"),
    Field("conceptId", "concept_id", "text", "概念编号", filterable=True),
    Field("word", "word", "text", "词形", searchable=True, filterable=True,
          help="词条填词形；字音填单个汉字或 IDS 描述（如 ⿱十八）。没有可索引汉字的记录可以留空"),
    Field("formKey", "form_key", "text", "检索键", searchable=True),
    Field("phonetic", "phonetic", "text", "读音", searchable=True),
    Field("gloss", "gloss", "text", "释义", searchable=True),
    Field("sourceId", "source_id", "text", "来源编号", searchable=True, filterable=True),
    Field("sourceRef", "source_ref", "text", "来源原值", readonly=True),
    Field("locator", "locator", "text", "页码/表号", searchable=True),
    Field("confidence", "confidence", "text", "可信度", filterable=True),
    Field("era", "era", "text", "时期", filterable=True),
    Field("type", "type", "text", "类型", filterable=True),
    Field("originalId", "original_id", "text", "上游记录编号", searchable=True),
    Field("sourceLine", "source_line", "int", "上游行号"),
    Field("originalCharacters", "original_characters", "text", "原始字形"),
    Field("written", "written", "bool", "含汉字"),
    Field("note", "note", "text", "备注", searchable=True),
    Field("extra", "extra", "json", "其他字段"),
    Field("entryKind", "entry_kind", "text", "记录性质", filterable=True,
          options=ENTRY_KINDS,
          help="lexeme 词条；character 字音。字音的 word 只能是单个汉字或 IDS 描述，且必须填读音"),
    _dataset(),
    _sort_order(),
] + _timestamps()

HISTORICAL_FEATURE_FIELDS = [
    Field("id", "id", "text", "要素编号", required=True),
    Field("eraId", "era_id", "text", "时期编号", required=True, filterable=True),
    Field("eraName", "era_name", "text", "时期", searchable=True, filterable=True),
    Field("eraYears", "era_years", "text", "年代范围"),
    Field("eraSummary", "era_summary", "text", "时期说明"),
    Field("kind", "kind", "text", "类型", filterable=True,
          help="region 区域 / site 城址 / contact 接触带 / migration 迁徙 / unlocated 待考"),
    Field("name", "name", "text", "名称", required=True, searchable=True),
    Field("original", "original", "text", "原称", searchable=True),
    Field("placeRef", "place_ref", "text", "关联旧词表地点", searchable=True),
    Field("date", "date", "text", "年代", searchable=True),
    Field("precision", "precision", "text", "空间精度", searchable=True, filterable=True),
    Field("basis", "basis", "text", "释地依据", searchable=True),
    Field("direction", "direction", "text", "方向"),
    Field("coordinates", "coordinates", "json", "坐标",
          help="点为 [纬度, 经度]；线与面为 [[纬度, 经度], ...]"),
    Field("sources", "sources", "list", "来源编号"),
    Field("sortOrder", "sort_order", "int", "排序"),
    Field("extra", "extra", "json", "其他字段"),
    _dataset(),
] + _timestamps()

HISTORICAL_WORD_FIELDS = [
    Field("id", "id", "text", "词例编号", required=True),
    Field("sourceId", "source_id", "text", "来源编号", searchable=True, filterable=True),
    Field("sourceRef", "source_ref", "text", "来源原值", readonly=True),
    Field("era", "era", "text", "时期", searchable=True, filterable=True),
    Field("date", "date", "text", "材料年代", searchable=True),
    Field("quote", "quote", "text", "引文", searchable=True),
    Field("concept", "concept", "text", "概念", required=True, searchable=True, filterable=True),
    Field("form", "form", "text", "词形", required=True, searchable=True, filterable=True),
    Field("historyId", "history_id", "text", "对应历史要素", searchable=True, filterable=True),
    Field("note", "note", "text", "编者释义", searchable=True),
    Field("scope", "scope", "text", "所指人群或物产", searchable=True),
    Field("anchor", "anchor", "text", "段落定位词", searchable=True),
    Field("aliases", "aliases", "list", "今义同义词"),
    Field("formAliases", "form_aliases", "list", "字形检索别名"),
    Field("passageIndex", "passage_index", "int", "段落序号", filterable=True),
    Field("sortOrder", "sort_order", "int", "排序"),
    Field("passageAnchor", "passage_anchor", "text", "段落定位词", searchable=True,
          help="写在段落一级（source/era/date/quote/anchor/words）的定位词"),
    Field("extra", "extra", "json", "其他字段"),
    _dataset(),
] + _timestamps()


RESOURCES: dict[str, Resource] = {
    "sources": Resource(
        name="sources",
        table="sources",
        label="来源",
        fields=SOURCE_FIELDS,
        default_sort="id",
        aliases={"survey_period": "surveyPeriod", "publishedYear": "year", "parallels": "parallels"},
        note="五个数据文件里的来源共用一张表，用 dataset 区分来自哪个文件；"
             "entryKind 说明这个来源提供的是词条还是字音。",
    ),
    "places": Resource(
        name="places",
        table="places",
        label="调查点",
        fields=PLACE_FIELDS,
        default_sort="id",
        aliases={
            "sourceIds": "sourceIds",
            "coordSource": "coordSource",
            "groupUpstream": "extra:groupUpstream",
        },
        note="kind=survey 为近现代调查点，kind=historical 为历史文献区域；"
             "同一个地点在不同数据文件里各有一行，用 dataset 区分。",
    ),
    "concepts": Resource(
        name="concepts",
        table="concepts",
        label="概念",
        fields=CONCEPT_FIELDS,
        default_sort="id",
        aliases={"parameterId": "parameterId", "originalGloss": "originalGloss"},
    ),
    "records": Resource(
        name="records",
        table="records",
        label="语料记录",
        fields=RECORD_FIELDS,
        default_sort="id",
        aliases={
            "form": "word",
            "place": "placeId",
            "source": "sourceId",
            "ipa": "phonetic",
            "page": "locator",
            "formKey": "formKey",
        },
        note="词条与字音共用一张表，用 entryKind 区分：词条的 word 是词形、concept 是概念；"
             "字音的 word 是单个汉字或 IDS 描述、phonetic 是读音、concept 是该字释义。"
             "词形字段统一叫 word，导入时兼容 form / place / source / ipa / page。",
    ),
    "historical-features": Resource(
        name="historical-features",
        table="historical_features",
        label="历史要素",
        fields=HISTORICAL_FEATURE_FIELDS,
        default_sort="sort_order",
        aliases={"era": "eraId", "historyId": "id", "placeId": "placeRef"},
        note="对应 data/atlas-data.js 各时期的区域、城址、接触带、迁徙与待考名录。",
    ),
    "historical-words": Resource(
        name="historical-words",
        table="historical_words",
        label="历史词例",
        fields=HISTORICAL_WORD_FIELDS,
        default_sort="passage_index",
        aliases={"source": "sourceId", "word": "form", "historyId": "historyId"},
        note="对应 data/historical-lexicon.json 的 passages[].words；"
             "段落一级的 source/era/date/quote/anchor 逐词保存，导出时再按段落序号还原。",
    ),
}

PUBLIC_RESOURCES = ["sources", "places", "concepts", "records", "historical-features", "historical-words"]


def get_resource(name: str) -> Resource | None:
    return RESOURCES.get(name)


def describe(resource: Resource) -> dict[str, Any]:
    """给管理界面用的字段说明。"""
    return {
        "name": resource.name,
        "label": resource.label,
        "note": resource.note,
        "defaultSort": resource.default_sort,
        "aliases": resource.aliases,
        "fields": [
            {
                "name": f.name,
                "type": f.type,
                "label": f.label,
                "required": f.required,
                "searchable": f.searchable,
                "filterable": f.filterable,
                "readonly": f.readonly,
                "help": f.help,
                "options": list(f.options),
            }
            for f in resource.fields
        ],
    }
