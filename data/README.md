# 数据目录

| 文件 | 生成方式 | 内容 |
| --- | --- | --- |
| `atlas-data.js` | 手工维护 + `python analysis/merge_historical_ext.py` | 地图叠加层，包括区域、接触带、迁徙线和证据点。历史四期共 455 条要素、269 个来源 |
| `jiangsu-fuzhou.json` | 人工拟定的近似清单 | 隋唐五代／明／清三期江苏政区代理 21 条：每条记载认领的府／州 → 今江苏县级单元；文件头标明近似、未逐条核对来源，另有 `data/historical-region-counties.json` 按记录 id 收录这批单元 |
| `historical-tracks.json` | 按原条与来源人工编目 | 30 个主题的固定色、原条编号、材料用途、短标题与补充词例 |
| `area-language-names.json` | 人工裁决 + `python analysis/check_area_language_names.py` 逐字追溯检查 | 综合重建 30 个地区在 11 个年代各自的名字（183 个槽位）：同期有记载就取同期记录的语言名，没有就取邻期或构造，带取名记录、名字来源与依据；3 个槽位没有可核语言名，沿用地域名并写明原因。见[命名依据](../docs/historical-dialect-names.md)第六节 |
| `historical-labels.js` | 按原条 ID 人工编目 | 地图和图例中的地名简写，完整标题保留在详情中 |
| `historical-comparison.json` | `python analysis/build_historical_comparison.py` | 共同范围、当期交集、时期和词例索引。见[历代对比](../docs/adr/0012-historical-comparison.md) |
| `historical-periods.js` | `python analysis/build_historical_periods.py` | 离散时间轴的 11 期分期表：每期 `own`（本期新增）与 `visible`（截至本期期末仍显示，累积）、所属大时期 `eraId`/`eraName`、`gap`（空档期）、`summary`；`records` 给出每条记录的出现年、退场年与所属期。说明见 [docs/historical-periods.md](../docs/historical-periods.md) |
| `historical-years.js` | `python analysis/build_historical_years.py` | 年代旁挂表：每条历史记录的出现年、到达年与同源替换关系（`lineage`），分期脚本据此切分 11 期 |
| `historical-ext-han-weijin.json`、`historical-ext-song-mingqing.json`、`historical-ext-mingqing.json` | 按文献逐条整理 | 历史扩充数据，结构见 [工单附录](../docs/work-order-2026-12.md)；由 `analysis/merge_historical_ext.py` 幂等合并进 `atlas-data.js` 与 `historical-lexicon.json` |
| `survey-corpus-ext.json` | 按来源逐条整理 + `python analysis/build_survey_corpus_ext.py`（MCPDict 字表部分） | 近现代补充语料：66 个来源、465 个调查点、13,801 条记录，见 [来源清单](../docs/sources-modern.md) 与 [ADR 0010](../docs/adr/0010-survey-corpus-ext.md) |
| `site-copy.json` | 手工维护，后台可改 | 站点文案与图例说明；`extensions` 列出站点额外载入的语料文件 |
| `site-config.js` | 后台发布接口生成 | 站点是否优先请求后台 API；`enabled` 为 `false` 时回退到仓库内的 JSON，请勿手工修改 |
| `languages.csv` | 手工维护 | 18 个调查点的坐标与方言分区，`analysis/run_analysis.py` 的输入 |
| `forms_subset.csv` | 手工维护 | 3 个概念的词形子集，`analysis/run_analysis.py` 的输入；全量导入时作为旧数据源参与合并 |
| `upstream/beidasinitic/` | 从上游取回 | 北大《汉语方言词汇》CLDF 整理版 v5.1 的固定副本，说明见 `upstream/beidasinitic/SOURCE.md` |
| `upstream/opencc/` | 从上游取回 | OpenCC TSCharacters ver.1.4.2 繁体到简体单字对照的固定副本，用于生成检索键，说明见 `upstream/opencc/manifest.json` |
| `upstream/language-atlas-county/` | 从上游取回 | 2012 年《中国语言地图集》县级属性的 2025 年 Zenodo 整理表固定副本（CC BY 4.0），含原始 TSV 与许可；说明见 `upstream/language-atlas-county/SOURCE.md` |
| `upstream/sinitic-map/` | 从上游取回 | 2011 年 Wikimedia 英文方言示意图 SVG 固定副本（CC BY 3.0）；说明见 `upstream/sinitic-map/SOURCE.md` |
| `upstream/datav-counties/` | 从上游取回 | DataV.GeoAtlas 边界的固定 commit 清单与来源说明；约 25 MB 归档不入库 |
| `upstream/liusinitic/` | 从上游取回 | 刘俐李等 2007 年词表整理版 v1.4，见 [副本说明](upstream/liusinitic/SOURCE.md) |
| `upstream/mcpdict/` | 从上游取回 | MCPDict 漢字音典提交 d8e44cd3 的固定副本：`_詳情.json` 与 120 份字表 TSV（MIT），扩充语料里 MCPDict 字表部分的唯一来源，说明见 `upstream/mcpdict/SOURCE.md` |
| `survey-supplement.json` | `python analysis/build_surveys.py` | 两表 25 个调查地、两种来源、刘等 203 个概念和 4,302 条词例 |
| `survey-coverage.json` | 同上 | 按 16 个方言大区、24 个方言区和各调查地分列扩充前后覆盖，见[可读清单](../docs/survey-coverage.md)；另有 `corpus` 一节按 `atlasGroup` 统计补充语料的 16 大区分布 |
| `historical-lexicon.json` | 按原文逐段核对 + `python analysis/merge_historical_ext.py` | 四期文献的底本、对读本、历史地名表（287 条）和 440 条词例（63 种来源、189 段引文），见[逐期核对清单](../docs/adr/0008-historical-lexicon.md) |
| `lexicon-records.json` | `python analysis/build_lexicon.py` | 词语时空检索数据 |
| `lexicon-import-report.json` | `python analysis/build_lexicon.py` | 导入数量、合并、无法索引和清理记录 |
| `dialect-atlas.js` | `python analysis/build_dialect_regions.py` | 近现代分区：16 个方言大区、260 个层级节点、2,982 个单位、10 个示意范围、统计与来源，网页直接加载 |
| `county-geometry.json` | 同上 | 2,957 个简化县/市边界，按 `unitId` 懒加载 |
| `dialect-ranges.geojson` | 同上 | 10 个示意范围，供 GIS 复用 |
| `dialect-import-report.json` | 同上 | 机器可读的数量、质量标记和范围配准统计 |
| `pinyin-index.js` | `python analysis/build_pinyin.py` | 拼音与音标近音检索索引：按字存读音、词级消歧串、多音字标记与折叠规则；页面在 `lexicon-search.js` 之前加载，缺席时检索行为与从前一致 |
| `place-admin.json` | `python analysis/build_place_admin.py` | 483 个调查地的省／市／区县三级归属，供「调查地」联动筛选使用；每条带 `source`（`data`／`county-table`／`inferred`）与依据 |

## lexicon-records.json

顶层字段：

| 字段 | 说明 |
| --- | --- |
| `meta` | `title`、`generatedBy`、上游版本与 DOI、许可、原始著录、调查年代、出版年份、`counts`（概念、地点、记录数）和 `examples`（侧栏常用概念） |
| `eras` | 检索「时代」筛选用的五个大时期名称，顺序即时间顺序；地图时间轴的 11 期见 `historical-periods.js` |
| `concepts` | 概念表：`id`、`number`、`name`（检索用名）、`gloss`（上游释义）、`english`、`pinyin`、`pinyinKey`，可选 `aliases` |
| `places` | 地点表：`id`、`name`（简体显示名）、`nameUpstream`（上游写法）、`group`（方言分区或历史层）、`groupUpstream`（上游分区标签）、`longitude`、`latitude`、`kind`（`survey` 或 `historical`），经纬度用于调查点。文献区域以 `id` 关联历史图层，保留 `nameUpstream` 原称和 `precision`，范围待考标 `unlocated` |
| `sources` | 出处表：现代调查和历史著作分别建键，含 `name`、`url`、`edition`。调查另有 `surveyPeriod`、`publishedYear`、`license`，文献含篇卷 `locator` 和可选的对读本 `parallels` |
| `records` | 词例：`id`、`type`、`concept`、`form`、`formKey`、`ipa`、`place`、`era`、`source`、`page`，可选 `sourceForm`、`note`、`written` |

记录中的 `concept` 是概念名，`place` 是地点 `id`，`source` 是出处表的键。`form` 是去掉数字化痕迹后的词形，`sourceForm` 是原书字形（与 `form` 不同时才出现，占位符按上游原样保留），`formKey` 是繁体转简体后的检索键。`written` 为 `false` 表示词形里没有可索引的汉字（为空或只有缺字占位符），此时 `form` 与 `formKey` 为空。

历史记录另含 `date`（材料年代）、`quote`（引文）、`historyId`（对应 `atlas-data.js` 的当期文献区域或待考名录），以及可选的 `scope`（所指人群或物产）、`anchor`（段落定位词）、`aliases`（今义同义词）、`formAliases`（字形检索别名）。检索使用本条的概念和词形，避免同段其他地名或异称误命中。`note` 在历史记录中为编者释义，原文另列。

## survey-supplement.json

按地点 `id` 与基础词表合并。地点补充 `glottocode`、`province`、`precision`、`region` 和 `sourceIds`。增量记录的 `id` 与 `conceptId` 含来源前缀，`originalId` 和 `sourceLine` 指向整理版 forms.csv，`originalCharacters` 保留分词空格。记录的 `source` 指向来源表的调查年代、出版年份、许可和 DOI。不同整理版引用同一原始记录时，共用 `origin` 和原始记录编号。覆盖清单将 `before` 与 `after` 分列，`missing` 列出该节点尚无词表点的省级单位。详见[调查点统计口径](../docs/adr/0006-survey-coverage.md)。

## survey-corpus-ext.json

顶层是 `meta`、`sources`、`places`、`records`。调查点另有 `atlasGroup`，取值是 `data/dialect-atlas.js` 的 16 个方言大区之一，供覆盖清单按仓库口径统计；`group` 仍是 MCPDict「地圖集二分區」原值，两者都保留。记录字段为 `id`、`placeId`、`concept`、`word`、`phonetic`、`gloss`、`sourceId`、`locator`、`confidence`，`locator` 指向原始表格的具体位置（URL 与行号）。可选的 `note` 有两种：「有音无字」（`word` 记为 `□`）时写「原文无字形」；字表栏目 / 语法标注改归字音来源的记录写「字表栏目/语法标注（规则名），不是词义；按汉字、读音、地点检索，不进概念搜索」（A 类同时命中时两条拼在一起）。`gloss` 一般为空，只有做过概念映射的词条记录把字表原释义存在这里，可回退。

MCPDict 字表部分由 `analysis/build_survey_corpus_ext.py` 从 `data/upstream/mcpdict/` 的固定副本生成：脚本先剥掉自己前缀的 `p-mcp-`（调查点）、`r-mcp-`（字音）、`r-mcpw-`（词条）、`s-mcp-`（来源）条目与 `mcpdict-words` 来源再重建，幂等，`--check` 离线逐字节核对；`locator` 一律指向固定提交与字表行号。两条管道：

- 字音管道（`sourceId=mcpdict`）：每点最多 15 条，缺字行（首列是 `□`）丢弃，`concept` 是该字释义，`gloss` 为空。词条管道改归过来的栏目 / 语法标注记录也记在这个来源下，但不走 15 条上限（它们在词条管道里已经按分档上限截断过）。
- 词条管道（`sourceId=mcpdict-words`，目前只对徐州 7 张字表开）：按 `解釋` 的写法只采 A（首列 `□`，有音无字，`word` 照录 `□` 并带 `note`）与 C（单字 + 纯释义）两类，每点按分档上限截断（重点点 710、普通点 150）；B 类（解釋含 `~` 词形）不采，因为整词音标只能靠同表另一个字的读音拼出来，拼错等于编造。
  - 栏目 / 语法标注改归字音来源：解釋是字表栏目或语法标注的行整条转写成 `sourceId=mcpdict` 的字音记录（数据不丢，只是不进概念搜索）。判定规则只有两条且都要求整串命中：① 解釋以「语音」结尾且前面含行政区划标记字（镇/鄉/乡/村/區/区/縣/县/市/屯/庄/集/街道）——分点语音；② 繁简归一后整串命中封闭的标注词表（词性、词性缩写、文白新老派、新旧、姓氏五类）。规则清单与词表写在脚本常量注释里，对所有字表生效；形似标注但整串不命中的不自动归类，用 `--review` 列出来。
  - 概念映射：`concept` 一律照录字表解釋（零编造），只有用户确认的 36 条释义例外——解釋与现有概念名逐字相同（繁简归一后）时 `concept` 写成现有概念名，原释义存进 `gloss`。规则对所有字表生效，但未获确认的同形释义只进 `--review` 清单，不写进数据。

其余条目仍是逐条整理。

三个数字化数据集的记录口径不同：`hou2004`（现代汉语方言音库）是词条；`yongziguifan2017`（语保工程用字规范）与 `mcpdict`（漢字音典）是字音，`word` 为单字，`concept` 实际是该字的释义，`gloss` 记严式或宽式标音；`mcpdict-words`（漢字音典字表的词条）按词条处理，释义进入检索域。站点通过 `site-copy.json` 的 `extensions` 载入本文件，适配层把 `placeId`→`place`、`sourceId`→`source`、`word`→`form`、`phonetic`→`ipa`，并按 `extensionEntries` 把字音来源标记为 `character`，字音的释义不进入检索域——词条管道里改归到 `mcpdict` 的栏目 / 语法标注记录也走这条路径，按汉字、读音、地点检索，不进概念搜索。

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
python analysis/build_pinyin.py --check        # 核对拼音索引是否与源数据一致（机器上没有 pypinyin 时只核对结构）
python analysis/build_place_admin.py --check   # 核对调查地行政区划旁挂表是否与源数据一致
python analysis/build_historical_periods.py          # 按出现年重新切分 11 期，写出 data/historical-periods.js
python analysis/build_historical_periods.py --check  # 只核对已提交分期表是否与 atlas-data.js、historical-years.js 一致
python analysis/build_historical_comparison.py       # 用分期表、原图记录、词例与县级几何生成跨期参照
python analysis/build_historical_comparison.py --check --audit  # 核对产物并报告逐期移除的结果
python analysis/build_survey_corpus_ext.py          # 按 data/upstream/mcpdict/ 重建扩充语料里 MCPDict 字表部分（幂等）
python analysis/build_survey_corpus_ext.py --check  # 只核对已提交产物与固定副本是否逐字节一致，不联网
python analysis/build_survey_corpus_ext.py --review # 打印拿不准、不自动归类的释义清单（不写回）
python analysis/validate_survey_corpus.py           # 校验扩充语料：字段、来源/调查点引用、坐标是否落在中国境内、字音每点上限
```

历史扩充数据：

```bash
python analysis/merge_historical_ext.py            # 把 historical-ext-*.json 合并进 atlas-data.js 与 historical-lexicon.json
python analysis/merge_historical_ext.py --check    # 只核对，不写回
python analysis/validate_historical_merged.py      # 合并后校验：各期要素与词例数量、词形是否见于引文、来源与地名能否回查
```

合并是幂等的：同一条记录（按 `id`）或同一个来源（按 `sourceId`）重复出现时跳过；词例引文按「来源 + 引文」去重。

近现代分区：

```bash
python analysis/build_dialect_regions.py --datav-zip /path/ChinaGeoJson.zip
python analysis/build_dialect_regions.py --check  # 离线核对固定 TSV/SVG、清单和已提交产物
```

`--check` 不读取 DataV 归档；重建边界时才需要约 25 MB 的 zip。统计口径与质量标记见 `docs/language-atlas-import-report.md`，设计理由见 `docs/adr/0003-dialect-evidence-layers.md`。
