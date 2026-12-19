# 中国方言地图

同一个词，各地怎么说，从什么时候开始这么说。这张地图把汉代到近现代 11 个年代（西汉、东汉、魏晋、南北朝、隋唐五代、北宋、南宋、元、明、清、近现代）的方言格局，和可以逐条查证的词语记录放在一起。

[打开在线地图](https://longmaogithub.github.io/geoai-dialect-atlas/)

## 内容管理

[打开地图后台](https://longmaogithub.github.io/geoai-dialect-atlas/admin/) ，使用有本仓库写权限的 GitHub 账号令牌登录后编辑草稿。点「预览地图」查看效果，进入「草稿与发布」逐项核对差异。点击「发布更改」并确认提交，当前页面会沿用登录令牌。详见[后台使用说明](docs/editor.md)。

## 能做什么

- **历代对比**　选中巴蜀或吴地，再切换年代。同一地区的名称、颜色和选中状态保持不变。
- **年代比较**　在图例点「年代比较」，分开查看哪些地方有记载、哪些读音可以核对。选择清与近现代，可查宜兴、上海、厦门、福安和建阳的字音表。点音标打开原始行。
- **语料点**　点地图上的深色圆点查看原文和出处。地点不明的资料收在地图下方。建模依据和复算步骤见[方言演变模型](docs/dialect-evolution.md)与[字音对照](docs/sound-comparison.md)。
- **以往各年代**　在右上角「图层与图例」里展开，可以叠加更早年代的记录。旧称、原范围和出处在点击后的详情里。
- **查一个词**　在地图下方搜索，或展开「比较历代说法」。选一个词，点年代看地点，点「原文」看出处。
- 一直放大到县、乡镇甚至村一级，看资料点的定位精度。地图上的圈越大，表示这个地点定位越粗。
- 核对近现代方言分区：全国尺度看十个方言大区的大致范围，放大后按县显示归属。

## 怎么用

地图占满整个屏幕，控件叠在地图上：

- 左上角可以输入放大倍数（1 到 100000，1 倍是全国视图），也可以用滚轮、双指或加减按钮缩放。
- 右上角是「图层与图例」：勾选决定地图上是否显示这一类内容，点名称让地图定位到对应内容。
- 地图正下方是「查一个词」，再往下是调查点覆盖情况和关于这张地图。
- 断网或底图加载失败时，地图上方会提示并提供重试，调查点和历史资料仍然可以查看。

## 数据规模

| 内容 | 数量 |
| --- | --- |
| 历史要素（四个时期） | 共 455 条，汉代 123、魏晋南北朝 143、宋代 81、明清 108 |
| 历代对比 | 199 条区域记录，分为 30 个主题，其中 16 个可画出跨期共同范围 |
| 历史词例 | 440 条：汉代 137、魏晋南北朝 65、宋代 66、明清 172 |
| 历史文献 | 63 种来源、189 段引文、287 个历史地名 |
| 地图来源 | 269 个 |
| 北大《汉语方言词汇》 | 18 个调查点、18,059 条记录 |
| 刘俐李等《现代汉语方言核心词·特征词集》 | 25 个调查地、203 个概念、4,302 条记录 |
| 近现代补充语料 | 66 个来源、465 个调查点、13,801 条记录，按 `atlasGroup` 覆盖 15 个方言大区 |
| 近现代分区 | 16 个方言大区、10 个示意范围、2,982 个县级单位，其中 2,957 个有行政边界 |

站内可检索的记录以三份词表合并和后台编辑后的实际数量为准。历史要素和词例都能回到文献原文；位置无法确定的条目单列在「位置待考」名录里，不在地图上标出。

## 本地运行

网站是静态项目，没有构建步骤。在仓库根目录运行：

```bash
python -m http.server 8000
```

然后访问 `http://localhost:8000`。

## 数据从哪来

- 历史四期：逐条来源与回查方式见 [docs/sources-historical-a.md](docs/sources-historical-a.md) 和 [docs/sources-historical-b.md](docs/sources-historical-b.md)，分期与口径见 [docs/adr/0005-historical-geography.md](docs/adr/0005-historical-geography.md) 与 [docs/adr/0008-historical-lexicon.md](docs/adr/0008-historical-lexicon.md)。
- 历史方言区的名字与出处：见 [docs/historical-dialect-names.md](docs/historical-dialect-names.md)；综合重建 30 个地区改用语言名（蜀语、吴音、南楚音、齐言……）的裁决表见该文件第六节。
- [历代对比怎样划定范围](docs/adr/0012-historical-comparison.md)说明地域归类、词例核对和逐期移除测试。
- 近现代补充语料：58 个来源的作者、年份、定位与许可见 [docs/sources-modern.md](docs/sources-modern.md)。
- 词表调查点覆盖：见 [docs/survey-coverage.md](docs/survey-coverage.md)。
- 近现代分区：数量与质量标记见 [docs/language-atlas-import-report.md](docs/language-atlas-import-report.md)。
- 每个数据文件由谁生成、怎么生成，见 [data/README.md](data/README.md)。

## 复现分析

安装依赖后运行：

```bash
pip install -r requirements.txt
python analysis/run_analysis.py
python analysis/build_lexicon.py
python analysis/build_surveys.py
```

分析结果写入 `output/analysis-results.json`，图表写入 `output/*.png`，结论写在 [docs/analysis-report.md](docs/analysis-report.md)；词语检索数据写入 `data/lexicon-records.json`，导入报告写入 `docs/beidasinitic-import-report.md`。

近现代分区由固定源表与示意图重建：

```bash
# 首次重建需要本地 ChinaGeoJson 归档（约 25 MB）；省略 --datav-zip 时按固定 commit 下载
python analysis/build_dialect_regions.py --datav-zip /path/ChinaGeoJson.zip
python analysis/build_dialect_regions.py --check   # 离线核对已提交产物，不读取归档
```

## 测试

```bash
python -m unittest discover -s tests
node --test tests/lexicon-search.test.js
node --test tests/amap-proxy.test.js
python analysis/build_lexicon.py --check
python analysis/build_surveys.py --check
python analysis/build_dialect_regions.py --check
python analysis/build_pinyin.py --check
python analysis/build_place_admin.py --check
python analysis/build_survey_corpus_ext.py --check
python analysis/build_historical_years.py --check
python analysis/build_historical_periods.py --check
python analysis/build_historical_comparison.py --check --audit
python analysis/build_historical_modern_links.py --check
python analysis/merge_historical_ext.py --check
python analysis/validate_historical_merged.py
```

第一项核对导入结果、县级分区与已提交产物，第二、三项核对浏览器端检索模块与高德代理函数（代理不得把安全密钥写进响应）；这些 `--check` 只核对已提交数据与固定源表是否一致，不访问网络（`build_pinyin.py` 在机器上没有 pypinyin 时只核对索引结构，不核对汉字覆盖）；`build_historical_years.py` 核对时间轴用的年代旁挂表与 `data/atlas-data.js`、`data/historical-dates.json` 是否一致，`build_historical_periods.py` 核对 11 个年代的旁挂表与年代表是否一致，`build_historical_modern_links.py` 核对「今多属」旁挂表与 `data/atlas-data.js` 是否一致；最后两项核对历史扩充数据合并后各年代要素与词例数量、词形是否见于引文、来源与地名能否回查。

地图功能用 Playwright 核对，高德视野由脚本在本地模拟，不访问在线底图服务：

```bash
pip install playwright
python -m playwright install chromium
python tests/verify_map.py
python tests/verify_amap.py
python tests/verify_history.py
python tests/verify_comparison.py
python tests/verify_surveys.py
python tests/verify_distribution.py
python tests/verify_extras.py
python tests/verify_dialect_focus.py
python tests/verify_legend_select.py
python tests/verify_periods.py
python tests/verify_atlas_group.py
```

截图写入 `output/map-verify/`；`--skip-slow` 跳过需要等待 12 秒的超时测试。`verify_map.py` 覆盖滚轮缩放与拖动、双指缩放与平移、三个尺度、点位与高德视野的叠加位置、资料点气泡、离散时间轴 11 个年代切换、底图署名与唯一性、断网与加载失败状态，共 56 项检查。`verify_amap.py` 用模拟 SDK 核对首次连接、空值、清除、重载、代理注入、运行时下发及唯一实例。`verify_history.py`、`verify_surveys.py`、`verify_distribution.py` 分别核对历史年代与词例、调查点覆盖清单、检索结果与地图分布，它们的期望值都由 `tests/expected.py` 从 `data/` 推出，不写死数字。`verify_extras.py` 核对深链接还原、CSV 导出与纠错反馈入口，说明见 [docs/deeplink-and-export.md](docs/deeplink-and-export.md)。`verify_dialect_focus.py` 核对县级尺度的自动加载、县级边界载入失败时的提示、图例点击聚焦与退出检索，共 4 项检查，不保存截图。`verify_legend_select.py` 核对图例的全选与反选（走与手动勾选相同的变更路径、年代切换后仍可用、禁用项不参与、窄屏可点）以及多级菜单每一级的整组勾选，共 74 项检查，不保存截图。`verify_periods.py` 核对离散时间轴：`#timeline` 恰好 11 个带 `data-period` 的按钮、没有滑块、点每个年代后地图上显示的要素集合等于 `data/historical-periods.js` 推导的本年代证据、「以往各年代」的条目全部在图例里且一条都不勾、多级菜单的层级与条数、空年代的占位说明、图例条目能定位、`period=` 与 `era=` 深链接还原、`atlasMap.period / periodId / periods / setPeriod / setEra` 行为，截图写到仓库外。`verify_atlas_group.py` 核对补充语料的 `atlasGroup` 口径进了界面：改判过的四个大区在筛选里出现、条数与 `tests/expected.py` 复算一致、调查点弹窗写出字表原标的大区。

## 后台

语料库与网站文案的管理后台在 `server/`（Python + FastAPI + SQLite），部署与接口说明见 [server/README.md](server/README.md)。网站优先读取后台的公开接口，取不到时回退到仓库里的 JSON 文件。

## 数据来源

1. 北京大学. 汉语方言词汇. 文字改革出版社, 1964.
2. CLDF 整理版 v5.1：<https://doi.org/10.5281/zenodo.13149151>（CC-BY-4.0，固定副本与校验值见 `data/upstream/beidasinitic/SOURCE.md`；此前引用的 v5.0.1 <https://doi.org/10.5281/zenodo.5119295> 与 v5.1 的 `cldf/forms.csv` 逐字节相同）
3. OpenCC TSCharacters ver.1.4.2（Apache-2.0），用于生成简体检索键，固定副本与校验值见 `data/upstream/opencc/manifest.json`
4. 孙光旭, 张义. 基于时态GIS的中国历史方言地理信息系统构建. 淮北师范大学学报, 2022.
5. Yang C, et al. Large-scale lexical and genetic alignment supports a hybrid model of Han Chinese demic and cultural diffusions. Nature Human Behaviour, 2024. <https://doi.org/10.1038/s41562-024-01886-9>
6. Wyunhe. Map of sinitic languages full-en. Wikimedia Commons, 2011. CC BY 3.0. <https://commons.wikimedia.org/wiki/File:Map_of_sinitic_languages_full-en.svg>（固定副本与配准参数见 `data/upstream/sinitic-map/`）
7. 中国社会科学院语言研究所等. 中国语言地图集（第2版）·汉语方言卷. 商务印书馆, 2012；县级整理表：Jing Liwen, 2025, CC BY 4.0, <https://doi.org/10.5281/zenodo.15897647>（固定副本见 `data/upstream/language-atlas-county/`）
8. ChinaGeoJson（DataV.GeoAtlas 转发）. 县级行政边界, commit `7aa2c5f`, 转发仓库 MIT；上游数据条款需另行核对。构建时由 GCJ-02 转为 WGS84，仅用于显示轮廓（说明见 `data/upstream/datav-counties/`）
9. 刘俐李、王洪钟、柏莹. 现代汉语方言核心词·特征词集. 南京，凤凰，2007. [lexibank/liusinitic v1.4](https://doi.org/10.5281/zenodo.13254682)，CC BY 4.0，见[固定副本说明](data/upstream/liusinitic/SOURCE.md)
10. 侯精一主编. 现代汉语方言音库. 上海教育出版社, 2004（1992—1999 年分册出版）。数字化整理版 CC-BY-4.0：<https://github.com/SequenceComparison/houchinese>
11. 漢字音典（MCPDict）方言字表. osfans 等, 2025. MIT. <https://github.com/osfans/MCPDict>
12. 张振兴、何瑞编. 中国语言资源保护工程汉语方言用字规范. 教育部语言文字信息管理司, 2017；数字化版（ambar/fangyanzi）MIT
13. 历史四期与近现代补充语料的其余来源（48 种历史文献、33 部专著与论文）逐条列在 [docs/sources-historical-a.md](docs/sources-historical-a.md)、[docs/sources-historical-b.md](docs/sources-historical-b.md) 和 [docs/sources-modern.md](docs/sources-modern.md)

## 底图与坐标

底图采用[高德官方嵌入地图](https://lbs.amap.com/api/uri-api/guide/embedded-map/map-view)，全国、城区、街巷和各年代资料共用同一个视口。高德署名及审图号随在线底图显示，专题内容由本项目整理。原始坐标与距离计算使用 WGS84，浏览器显示时统一转换为 GCJ-02 并按 Web 墨卡托投影；历史地名与现代底图分层标注。说明见 [docs/adr/0007-amap.md](docs/adr/0007-amap.md) 和 [docs/amap-setup.md](docs/amap-setup.md)。

## 论文与计划

研究论文在 `paper/`（docx 与 pdf，正文宋体），由 `paper/build_paper.py` 生成，不挂在网站导航上。
