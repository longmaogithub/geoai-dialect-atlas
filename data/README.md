# 数据目录

| 文件 | 生成方式 | 内容 |
| --- | --- | --- |
| `atlas-data.js` | 手工维护 | 地图叠加层：五个时期、方言区域、接触带、迁徙线、证据点 |
| `contact-study.js` | 按史皓元 2003 年论文图 1、图 2 及附录概括 | 丹徒—丹阳交界调查点、同言线、过渡带和逐项出处，见 [精度说明](../docs/adr/0004-contact-study.md) |
| `languages.csv` | 手工维护 | 18 个调查点的坐标与方言分区，`analysis/run_analysis.py` 的输入 |
| `forms_subset.csv` | 手工维护 | 3 个概念的词形子集，`analysis/run_analysis.py` 的输入；全量导入时作为旧数据源参与合并 |
| `upstream/beidasinitic/` | 从上游取回 | 北大《汉语方言词汇》CLDF 整理版 v5.1 的固定副本，说明见 `upstream/beidasinitic/SOURCE.md` |
| `upstream/opencc/` | 从上游取回 | OpenCC TSCharacters ver.1.4.2 繁体到简体单字对照的固定副本，用于生成检索键，说明见 `upstream/opencc/manifest.json` |
| `upstream/language-atlas-county/` | 从上游取回 | 2012 年《中国语言地图集》县级属性的 2025 年 Zenodo 整理表固定副本（CC BY 4.0），含原始 TSV 与许可；说明见 `upstream/language-atlas-county/SOURCE.md` |
| `upstream/sinitic-map/` | 从上游取回 | 2011 年 Wikimedia 英文方言示意图 SVG 固定副本（CC BY 3.0）；说明见 `upstream/sinitic-map/SOURCE.md` |
| `upstream/datav-counties/` | 从上游取回 | DataV.GeoAtlas 边界的固定 commit 清单与来源说明；约 25 MB 归档不入库 |
| `upstream/liusinitic/` | 从上游取回 | 刘俐李等 2007 年词表整理版 v1.4，见 [副本说明](upstream/liusinitic/SOURCE.md) |
| `survey-supplement.json` | `python analysis/build_surveys.py` | 两表 25 个调查地、两种来源、刘等 203 个概念和 4,302 条词例 |
| `survey-coverage.json` | 同上 | 按 16 个方言大区、24 个方言区和各调查地分列扩充前后覆盖，见[可读清单](../docs/survey-coverage.md) |
| `historical-lexicon.json` | 按原文逐段核对 | 四期七部文献的底本、对读本、区域和 18 条词例，见[逐期核对清单](../docs/adr/0008-historical-lexicon.md) |
| `lexicon-records.json` | `python analysis/build_lexicon.py` | 词语时空检索数据 |
| `lexicon-import-report.json` | `python analysis/build_lexicon.py` | 导入数量、合并、无法索引和清理记录 |
| `dialect-atlas.js` | `python analysis/build_dialect_regions.py` | 近现代分区：16 个方言大区、260 个层级节点、2,982 个单位、10 个示意范围、统计与来源，网页直接加载 |
| `county-geometry.json` | 同上 | 2,957 个简化县/市边界，按 `unitId` 懒加载 |
| `dialect-ranges.geojson` | 同上 | 10 个示意范围，供 GIS 复用 |
| `dialect-import-report.json` | 同上 | 机器可读的数量、质量标记和范围配准统计 |

## lexicon-records.json

顶层字段：

| 字段 | 说明 |
| --- | --- |
| `meta` | `title`、`generatedBy`、上游版本与 DOI、许可、原始著录、调查年代、出版年份、`counts`（概念、地点、记录数）和 `examples`（侧栏常用概念） |
| `eras` | 五个时期的名称，顺序即时间顺序 |
| `concepts` | 概念表：`id`、`number`、`name`（检索用名）、`gloss`（上游释义）、`english`、`pinyin`、`pinyinKey`，可选 `aliases` |
| `places` | 地点表：`id`、`name`（简体显示名）、`nameUpstream`（上游写法）、`group`（方言分区或历史层）、`groupUpstream`（上游分区标签）、`longitude`、`latitude`、`kind`（`survey` 或 `historical`），经纬度用于调查点。文献区域以 `id` 关联历史图层，保留 `nameUpstream` 原称和 `precision`，范围待考标 `unlocated` |
| `sources` | 出处表：现代调查和历史著作分别建键，含 `name`、`url`、`edition`。调查另有 `surveyPeriod`、`publishedYear`、`license`，文献含篇卷 `locator` 和可选的对读本 `parallels` |
| `records` | 词例：`id`、`type`、`concept`、`form`、`formKey`、`ipa`、`place`、`era`、`source`、`page`，可选 `sourceForm`、`note`、`written` |

记录中的 `concept` 是概念名，`place` 是地点 `id`，`source` 是出处表的键。`form` 是去掉数字化痕迹后的词形，`sourceForm` 是原书字形（与 `form` 不同时才出现，占位符按上游原样保留），`formKey` 是繁体转简体后的检索键。`written` 为 `false` 表示词形里没有可索引的汉字（为空或只有缺字占位符），此时 `form` 与 `formKey` 为空。

历史记录另含 `date`（材料年代）、`quote`（引文）、`historyId`（对应 `atlas-data.js` 的当期文献区域或待考名录），以及可选的 `scope`（所指人群或物产）、`anchor`（段落定位词）、`aliases`（今义同义词）、`formAliases`（字形检索别名）。检索使用本条的概念和词形，避免同段其他地名或异称误命中。`note` 在历史记录中为编者释义，原文另列。

## survey-supplement.json

按地点 `id` 与基础词表合并。地点补充 `glottocode`、`province`、`precision`、`region` 和 `sourceIds`。增量记录的 `id` 与 `conceptId` 含来源前缀，`originalId` 和 `sourceLine` 指向整理版 forms.csv，`originalCharacters` 保留分词空格。记录的 `source` 指向来源表的调查年代、出版年份、许可和 DOI。不同整理版引用同一原始记录时，共用 `origin` 和原始记录编号。覆盖清单将 `before` 与 `after` 分列，`missing` 列出该节点尚无词表点的省级单位。详见[调查点统计口径](../docs/adr/0006-survey-coverage.md)。

## dialect-atlas.js

顶层字段：

| 字段 | 说明 |
| --- | --- |
| `meta` | 标题、版本、构建日期、坐标系、计数、范围配准统计、控制城市、边界说明、读图说明、来源和 16 项图例 |
| `nodes` | 260 个层级节点：`id`、`name`、`level`（大区/区/片/小片）、`parentId`、`groupId`、`childIds`、`rangeOwnerId`、`rangeStatus`（`own`/`parent`/`none`）、`sourceIds`、`availableLevels`、`gaps`、`stats`、`samples` |
| `units` | 2,982 个县/地级汇总单位：`id`（`d:省:市:县`）、`name`、`province`、`city`、`precision`（县级/地级）、`sourceCode`、`code`、`matchMode`、`geoLevel`、`groupIds`、`groupNames`、`multiGroup`、`multiRecord`、`flags`、`records`、`geometry` |
| `units[].records` | 去重后的原始路径：`group`、`groupName`、`area`、`branch`、`sub`、`rows`（原始 TSV 行号，含表头计第 1 行）、`flags` |
| `ranges` | 10 个方言大区的示意范围 GeoJSON（EPSG:4326），属性含名称、颜色和标签经纬度 |
| `cases` | 跨行政界、一县多方言、范围外记录等核对案例，指向节点或单位 |

`data/county-geometry.json` 是 GeoJSON FeatureCollection，每个要素的 `properties.unitId` 对应 `units[].id`；没有几何的 25 个单位只出现在 `dialect-atlas.js` 中。

## site-copy.json

页面文案，站点运行时由 `SiteCopy` 读取。Schema 见 `docs/work-order-2026-12.md` 的 T3；深链接、检索导出和纠错反馈新增的键及其用途见 [深链接、检索导出与纠错反馈](../docs/deeplink-and-export.md)。

## upstream/opencc/

`TSCharacters.txt` 是 OpenCC（<https://github.com/BYVoid/OpenCC>，ver.1.4.2，Apache-2.0）的繁体到简体单字对照表，每行一个繁体字和它的简体候选，导入时取第一个候选。`manifest.json` 记录来源、版本、许可、字节数和 SHA-256，导入脚本在使用前校验。

## 重新生成

```bash
python analysis/build_lexicon.py          # 重新生成检索数据与导入报告
python analysis/build_lexicon.py --check  # 只核对已提交产物是否与源数据一致
python analysis/build_surveys.py          # 生成补充词表和覆盖清单，读取已有的近现代分区产物
python analysis/build_surveys.py --check
```

近现代分区：

```bash
python analysis/build_dialect_regions.py --datav-zip /path/ChinaGeoJson.zip
python analysis/build_dialect_regions.py --check  # 离线核对固定 TSV/SVG、清单和已提交产物
```

`--check` 不读取 DataV 归档；重建边界时才需要约 25 MB 的 zip。统计口径与质量标记见 `docs/language-atlas-import-report.md`，设计理由见 `docs/adr/0003-dialect-evidence-layers.md`。
