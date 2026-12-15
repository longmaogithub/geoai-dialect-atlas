# 改版工单（2026-12）：把方言地图做成面向公众的产品

分支：`feat/2026-12-public-redesign`，自测通过后开 PR，用户确认后合并到 `main`。

## 总目标

1. **公众可用**：地图占满视口，地图正下方就是搜索，其余内容下沉；去掉课程作业字样、论文入口、方法板块和「丹徒—丹阳」这类特化模块。
2. **数据更全更准**：历史四期补足区域、城址、接触带与迁徙证据；近现代语料大幅扩充，尽量精确到乡镇、村。
3. **有算法**：用 GeoAI 方法分析数据，得出有深度的结论，写进论文。
4. **有后台**：语料库和网站文案可在后台增删改。
5. **课程材料单独交付**：大作业初步计划直接给用户，不上网站；论文留在 `paper/`，不挂网站导航。

## 需求与工单对照

| 用户要求 | 工单 |
| --- | --- |
| 1 历史时期地图不完善 | T1 |
| 2 删掉作业内容，面向公众 | T3 |
| 3 大作业初步计划（单独给） | T8 |
| 4 研究论文 | T7 |
| 5 近现代语料太少 | T2 |
| 6 运用合适的算法 | T6 |
| 7 删掉丹徒—丹阳特化 | T3 |
| 8 界面杂乱、信息太杂 | T3 |
| 9 地图占满屏幕 | T3 |
| 10 放大后地点尽量精确 | T2、T4 |
| 11 去掉无意义信息、少用「·」 | T3 |
| 12 缩放倍数可输入 | T3 |
| 13 地图下面紧接搜索 | T3 |
| 14 图例可勾选显示、点击高亮 | T3、T4 |
| 15 地图更清晰美观 | T4 |
| 16 后台管理系统 | T5 |
| 17 论文要有数据结论 | T6、T7 |
| 18 其他可优化项 | 附加优化 |

## 文件归属（避免冲突）

| 工单 | 可写 | 只读 |
| --- | --- | --- |
| T1 | `data/atlas-data.js`、`data/historical-lexicon.json`、`docs/adr/0005-*`、`docs/adr/0008-*`、新增 `docs/sources-historical.md` | 其余全部 |
| T2 | 新增 `data/survey-corpus-ext.json`、`docs/adr/0010-survey-corpus-ext.md`、`docs/sources-modern.md`、新增 `analysis/validate_survey_corpus.py` | 其余全部 |
| T3、T4 | `index.html`、`styles.css`、`app.js`、`map.js`、`lexicon-search.js`、`amap-base.js`、新增 `data/site-copy.json`；可删除 `contact-study.js`、`dialect-panel.js`、`classroom.html`、`data/contact-study.js` | `data/atlas-data.js`、`data/dialect-atlas.js`、`data/county-geometry.json` 等数据文件 |
| T5 | 新增 `server/` 全目录、新增 `data/site-config.js` | 站点前端文件 |
| T6 | `analysis/run_analysis.py` 及新增 `analysis/*.py`、`output/*`、`docs/analysis-report.md` | 数据文件 |
| T7 | `paper/*` | 数据与前端 |

新增数据一律写成新文件，不改动现有大文件。站点运行时若新文件缺失，必须优雅降级到现有数据。

---

## T1 历史四期地图与文献证据扩充

**现状**：汉、魏晋南北朝、宋、明清每期只有 6 条左右要素，文献词例共 18 条（每期 4–6 条）。

**目标**

- 每期空间要素 ≥ 12 条（region / site / contact / migration / unlocated 合计），其中可定位到今县级或更精确的城址、聚落 ≥ 5 条。
- 历史文献词例每期 ≥ 15 条。
- 坐标一律 WGS84，`precision` 写清空间精度（城址级 / 县级 / 乡镇级 / 跨地域示意 / 范围待考）。

**要求**

- 每条记录必须有可核查出处：可访问链接、DOI，或书目加页码。
- `basis` 写清释地依据，不能只写「据某某」。
- 不得编造。无法定位的条目放进 `unlocated` 名录，保留原称。
- 优先补充可精确定位的城址与聚落，使地图放大后能看到具体地点。
- 资料方向：扬雄《方言》全本按地域词条系统提取、历史政区治所点位库的历史政区与地名、历代韵书与笔记（《切韵》《广韵》《梦溪笔谈》《老学庵笔记》《岭外代答》《夷坚志》）、明清地方志与方言专著（李实《蜀语》、屈大均《广东新语》等）、现代历史方言学论文。
- 同步更新 `docs/adr/0005-historical-geography.md` 与 `0008-historical-lexicon.md`，新增来源清单 `docs/sources-historical.md`。

**验收**

- 新增校验脚本（或扩展现有 tests）通过，JSON/JS 语法无误。
- 随机抽 5 条，能打开原文或找到书目页码。

---

## T2 近现代语料库扩充与精确定位

**现状**：只有两部词表、25 个调查点，多为市县级概位。

**目标**

- 新增来源 ≥ 30 个（方言志、方言词典、调查字表、期刊论文、学位论文、公开数据库均可）。
- 调查点 ≥ 300 个，其中乡镇级 ≥ 120、村级 ≥ 60。
- 词条记录 ≥ 3000 条。

**要求**

- 优先给乡镇、村级坐标，并标注坐标来源（论文给出 / OSM Nominatim / 县级中心点）。
- 只用可引用的来源，不抓取付费墙内容，每条可追溯到页码或 URL。
- 方言归属按《中国语言地图集》体系写到大区、区、片。
- 写入新文件 `data/survey-corpus-ext.json`，不改动现有数据文件。
- 新增 `analysis/validate_survey_corpus.py`：schema 校验 + 用 `data/county-geometry.json` 做点面相交，确认坐标落在所属县界内。
- 同步 `docs/adr/0010-survey-corpus-ext.md` 与 `docs/sources-modern.md`。

**Schema**

```json
{
  "meta": { "title": "近现代汉语方言补充语料", "builtAt": "YYYY-MM-DD", "crs": "WGS84" },
  "sources": {
    "<sourceId>": {
      "name": "《现代汉语方言大词典·苏州卷》",
      "authors": "李荣主编；叶祥苓",
      "year": 1998,
      "publisher": "江苏教育出版社",
      "locator": "词条页码或表号",
      "url": "", "doi": "", "license": "引用",
      "kind": "方言志|词典|调查字表|期刊论文|学位论文|数据库",
      "surveyPeriod": "1980年代"
    }
  },
  "places": [
    {
      "id": "p-0001", "name": "乐余镇",
      "adminPath": "江苏省/苏州市/张家港市/乐余镇",
      "province": "江苏省", "city": "苏州市", "county": "张家港市", "town": "乐余镇", "village": "",
      "latitude": 31.92, "longitude": 120.78,
      "precision": "乡镇",
      "coordSource": "OSM Nominatim 2026-12",
      "group": "吴语", "region": "太湖片", "subregion": "",
      "surveyYear": 1986,
      "sourceIds": ["<sourceId>"],
      "notes": ""
    }
  ],
  "records": [
    {
      "id": "r-000001", "placeId": "p-0001",
      "concept": "茄子", "word": "落苏", "phonetic": "loʔ səu", "gloss": "",
      "sourceId": "<sourceId>", "locator": "p.123", "confidence": "高"
    }
  ]
}
```

`precision` 取值：`村` / `乡镇` / `县级` / `市级` / `省级`。

---

## T3 界面重构

**要求**

1. **地图是主体**：桌面端地图占满整个视口（100vw × 100vh）。地图上叠加控件：
   - 左上：缩放倍数控件，显示「放大 N 倍」，倍数可输入，输入后地图定位到对应级别。倍数定义：全国默认视图为 1 倍，倍数 = 2^(zoom − baseZoom)，可输入范围 1–100000。
   - 右上：图层面板，可折叠。每一项 = 复选框 + 名称；勾选决定地图是否显示该图层；点击名称使地图着重显示对应要素（高亮并缩放到该要素范围）。
   - 底部：时期切换条。
   - 选中要素的信息卡（气泡）显示名称、年代、来源与定位精度。
2. **地图正下方紧接搜索区**，其余内容（关于、数据来源、补充说明）放到搜索区下面。
3. **删除**：
   - 课程大作业字样、GeoAI 方法板块、研究论文入口。
   - 「分区核对」板块（范围与县级归属这类证据讨论）。
   - 「江淮官话与吴语 · 看丹徒—丹阳交界」模块及 `contact-study.js`、`data/contact-study.js`。
   - 口号式与无意义信息，例如「五个历史时期，一张可缩放地图」「全国示意 · 10 个方言大区与词表资料点 · 7 级起显示县级归属」。
   - 尽量不用「·」这个符号。
4. **文案面向普通用户**：去掉「范围与县级归属是两类证据」这类研究语言，用户只关心「这个词哪里这么说」「这个方言在哪」「资料从哪来」。
5. **文案外置**：页面文案从 `data/site-copy.json` 读取，便于后台管理。
6. 保留时期切换、地图交互、词语检索；移动端可用。

**`data/site-copy.json` Schema**

```json
{
  "version": "1",
  "site": { "title": "中国方言地图", "tagline": "一句话说明" },
  "map": { "zoomLabel": "放大倍数", "resetLabel": "复位" },
  "layers": [ { "id": "dialect-range", "label": "方言分区", "hint": "显示各主要方言的范围" } ],
  "search": { "title": "查一个词", "placeholder": "例如：茄子、落苏、番薯", "quickWords": ["茄子", "番薯", "外公"] },
  "about": { "title": "关于这张地图", "paragraphs": ["…"] },
  "sources": [ { "name": "…", "url": "…" } ],
  "footer": { "note": "…", "links": [ { "label": "GitHub", "href": "…" } ] }
}
```

**验收**：桌面与手机视口截图；地图全屏；搜索紧随地图；作业内容与丹徒—丹阳模块已移除；倍数输入可用；图层面板可勾选与高亮。

---

## T4 地图清晰度与美观

**要求**

- 底图清晰度：检查高德 JS API 2.0 的渲染与缩放过渡，必要时提高渲染精度，保证放大后文字与道路清晰。
- 方言配色统一且色盲友好，图例与地图颜色一致。
- 标注避让、字体与描边清晰，避免重叠与遮挡。
- 放大后显示更细的地点：乡镇、村名与定位精度圈；低级别时点位聚合。
- 图例与地图联动：悬停或点击图例项，地图对应要素高亮。
- 截图前后对比，确认确实更清晰。

---

## T5 语料库与文案管理后台

**要求**

- 新增 `server/`：Node + SQLite 后端，REST API，带管理员鉴权（口令哈希 + 会话或令牌）。
- 管理界面（`server/public/`）：登录、语料增删改查与批量导入导出（JSON/CSV）、搜索筛选、网站文案编辑、来源管理、变更记录。
- 与静态站对接：站点运行时优先请求后台 API，失败回退到仓库内 JSON；API 地址写在新文件 `data/site-config.js`，未配置时站点照常工作。
- 提供「发布」接口：把当前数据导出为仓库 JSON，可选通过 GitHub API 提交到仓库。
- 部署：Dockerfile 与部署说明（本地运行、环境变量、部署到自有服务器或托管平台）。
- 不改动现有静态站点文件。

---

## T6 GeoAI 分析与结论

**输入**：`data/dialect-atlas.js`（县级归属）、`data/county-geometry.json`、`data/lexicon-records.json`、`data/survey-corpus-ext.json`、`data/atlas-data.js`。

**方法**（选最合适的，不必全用，但要有理据）

- 全局与局部空间自相关（Moran's I、Getis-Ord Gi*），识别方言核心区与交界带。
- 空间约束聚类，与官方分区做一致性检验（Adjusted Rand Index）。
- 随机森林 + 空间分块交叉验证，量化「仅凭空间位置能解释多少方言差异」。
- 语言距离随地理距离的衰减曲线（isolation by distance）。
- 交界带识别与宽度估计（邻域异质性、边界密度）。
- 特征词连续表面（核密度或反距离加权）。

**输出**

- `output/analysis-results.json`：结构化结果。
- `output/*.png`：图表。
- `docs/analysis-report.md`：至少 5 条有深度的结论，不是描述统计。
- `python analysis/run_analysis.py` 一键复现。

---

## T7 研究论文

- 沿用 `paper/build_paper.py` 的结构与生成方式，内容按最终版本更新。
- 加入 T6 的方法、结果、图表与结论，参考文献补齐新增来源。
- 生成 docx 与 pdf，正文宋体。
- 论文不挂到网站导航。

---

## T8 大作业初步计划

- 几段话说明：为什么选这个题目、研究意义、为什么感兴趣、计划采用的数据与方法。
- 不出现在网站上，直接交付给用户。

---

## T9 收尾

- README 与 docs 更新，测试脚本更新与运行，分支推送，PR 创建。

## 附加优化（需求 18）

- 深链接：URL 记录时期、中心、倍数与选中要素，方便分享。
- 可信度标记：每条资料点显示来源与定位精度。
- 检索结果导出 CSV。
- 纠错反馈入口：资料有误时能一键反馈。
- 大文件按需加载，缩短首屏时间。
- 移动端可操作。

---

## 附：T1 扩充数据的写入方式（2026-12-13 修订）

为了避免多个 agent 同时改同一文件，T1 的产出改为**新文件**，由收尾阶段合并进 `data/atlas-data.js` 与 `data/historical-lexicon.json`。

文件名：`data/historical-ext-<时期>.json`（例如 `data/historical-ext-han-weijin.json`），结构：

```json
{
  "eras": ["han", "weijin"],
  "sources": {
    "<sourceId>": ["文献名与卷次", "可访问链接"]
  },
  "records": [
    {
      "era": "han",
      "id": "han-xxx",
      "kind": "region|site|contact|migration|unlocated",
      "name": "显示名",
      "original": "原文用字",
      "placeId": "对接词表的地名",
      "date": "年代",
      "precision": "城址级|县级|乡镇级|跨地域示意|范围待考",
      "sources": ["<sourceId>"],
      "basis": "释地依据",
      "direction": "仅 contact / migration 需要",
      "coordinates": [34.32, 108.89]
    }
  ],
  "lexicon": {
    "sources": {
      "<sourceId>": { "name": "…", "locator": "…", "edition": "…", "url": "…", "parallels": [] }
    },
    "places": {
      "<historyId>": { "name": "…", "nameUpstream": "…", "precision": "…" }
    },
    "passages": [
      {
        "source": "<sourceId>",
        "era": "汉代",
        "date": "西汉末前后",
        "quote": "原文引文",
        "words": [
          { "id": "hist-xxx", "concept": "老虎", "form": "李父", "historyId": "han-chen" }
        ]
      }
    ]
  }
}
```

`records[].coordinates`：点用 `[纬度, 经度]`，面用 `[[纬度, 经度], …]`，`unlocated` 不给坐标。坐标一律 WGS84。
