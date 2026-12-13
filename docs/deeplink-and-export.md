# 深链接、检索导出与纠错反馈

三项附加功能都只改前端，不依赖后端。全部文案在 `data/site-copy.json`，脚本里不写死中文。

## 1. 深链接（分享当前视图）

`deeplink.js` 把当前视图写进地址栏的 hash，并在打开带参数的链接时还原。

```
#period=xihan&lat=34.261&lon=108.9423&x=12.5&sel=history:han-changan
```

| 参数 | 含义 | 取值 |
| --- | --- | --- |
| `period` | 年代 | `data/historical-periods.js` 的年代 `id`（`xihan`、`donghan`、`weijin`、`nanbeichao`、`suitang`、`beisong`、`nansong`、`yuan`、`ming`、`qing`、`modern`）或年代名（西汉、东汉、魏晋、南北朝、隋唐五代、北宋、南宋、元、明、清、近现代） |
| `era` | 大时期名（兼容旧链接） | 与 `data/atlas-data.js` 的大时期同名：汉代、魏晋南北朝、宋代、明清、近现代；落到 `map.js` 的 `ERA_PERIOD_IDS` 显式映射的代表年代（汉代→东汉、魏晋南北朝→南北朝、宋代→南宋、明清→清、近现代→近现代），与 `atlasMap.setEra(index)` 同口径 |
| `lat`、`lon` | 地图中心纬度、经度 | 十进制度，最多 4 位小数 |
| `x` | 放大倍数 | 1–100000，口径同左上角输入框（1 倍为全国视图），不存 Leaflet 的 zoom level |
| `sel` | 选中的要素 | `history:文献要素ID`（`data.eras[].records[].id`）、`point:调查点ID`（地点 id）、`dialect:方言节点或县级单元ID`（`g:大区` 或 `d:省:市:县`） |

- 地址栏只写 `period=<id>`；旧链接的 `era=` 仍能还原，两者同时出现时 `period=` 优先。
- 参数值只转义 `& = + # %` 和空白，中文与冒号保持原样，地址栏里能直接读、能手改。
- 缺参数时该项不还原；参数非法（例如 `x=0`、未知年代或未知大时期）时忽略该项，其余照常还原。
- 还原顺序固定为年代 → 选中要素 → 中心与倍数，避免选中要素自带的自动缩放盖掉分享时的视图。
- 调查点要等语料载入后才出现，选中项最多重试约 10 秒；仍找不到就放弃选中，只还原视图。
- 用户操作地图（平移、缩放、切换年代、点选要素、关闭气泡）后以 `history.replaceState` 更新地址栏，不新增历史记录。
- 图层面板不再提供「复制链接」按钮：地址栏始终是当前视图的完整链接，读者直接复制地址栏即可。
- 还原到某个年代后，地图默认只画该年代自己的证据；此前各年代的证据收在图例的「以往各年代」里，默认不画。
- `atlasMap.points` 在历史年代只含本年代自己的城址（`period.own` 里 `kind=site` 且有坐标的记录），东汉、隋唐五代、元这类没有本年代城址的年代返回空数组；只有近现代才返回全部调查点。判断页面是否就绪不要挂在 `points.length > 0` 上，改用 `atlasMap.periodId` 与时间轴按钮是否渲染（见 `tests/verify_periods.py` 的 `wait_ready`）。

**为什么用 hash 而不是 query**：站点是无构建的静态站，GitHub Pages 按路径直接返回文件。query 会随请求发给服务器和各级缓存，hash 只在浏览器里解析，镜像站、离线副本、本地直接打开文件都不丢参数；`replaceState` 改 hash 也不产生历史记录、不触发跳转。

## 2. 检索结果导出 CSV

「查一个词」结果区右上角的按钮，导出**当前检索命中的全部记录**，不是当前页。实现见 `app.js` 的 `exportRecordsCsv`。

| 列 | 字段 | 说明 |
| --- | --- | --- |
| 记录编号 | `id` | 本站记录 id |
| 原记录编号 | `originalId` | 上游整理版记录编号，仅扩充语料有 |
| 类型 | — | 历史文献 / 现代调查 / 字音 |
| 概念 | `concept` | |
| 词形 | `form` | 去掉数字化痕迹后的词形 |
| 原书词形 | `sourceForm` | 与 `form` 不同时才有 |
| 读音 | `ipa` | |
| 地点 | `placeName` | 历史记录为文献区域名 |
| 原称 | `placeNameUpstream` | 历史记录的原称 |
| 时期 | `era` | |
| 来源 | `sourceName` | |
| 定位 | 页码 / 原始行号 / 篇卷 | 有多项时用 ` / ` 连接 |
| 出处链接 | `sourceUrl` | |

规则：

- 列顺序固定，历史词例和现代调查缺的字段留空，整行不错位。
- UTF-8 带 BOM，行尾 CRLF；含逗号、引号、换行的字段加双引号，内部引号写成两个（RFC 4180）。
- 文件名 `{filenamePrefix}_{查询词}_{时期}_{YYYYMMDD-HHMM}.csv`；查询词与时期都为空时，主体用 `allLabel`；查询词和时期里的非法文件名字符换成 `-`。

## 3. 纠错反馈入口

每张结果卡片末尾有一个小字链接「资料有误」，点开是 GitHub 新建 Issue 的预填页，不经过任何服务器：

```
https://github.com/{feedback.repo}/issues/new?title={标题}&body={正文}
```

标题与正文按 `feedback.title`、`feedback.body` 的模板填充，可用的占位符：`{id}`、`{originalId}`、`{place}`、`{form}`、`{concept}`、`{era}`、`{source}`、`{locator}`、`{url}`。正文末尾留有「哪里不对」「正确的是什么」两行提示。

## 4. `data/site-copy.json` 新增的键

| 键 | 用途 |
| --- | --- |
| `search.exportCsv.label` | 导出按钮文案 |
| `search.exportCsv.filenamePrefix`、`allLabel`、`pageLabel` | 文件名前缀、无查询词时的文件名主体、页码定位文案（`{page}`） |
| `search.exportCsv.headers.*` | CSV 13 个表头的中文名，键与 `app.js` 的 `CSV_COLUMNS` 一一对应 |
| `feedback.repo` | 反馈链接指向的 GitHub 仓库（`owner/name` 或完整地址） |
| `feedback.label`、`feedback.title`、`feedback.body` | 入口文案与 Issue 标题、正文模板 |
| `map.legendGroups.*` | 图例多级菜单的文案：`current`（「本年代」）、`earlier`（「以往各年代」）、`region`（「方言区」）、`site`、`contact`、`migration`、`unlocated` 六个分类副标题，以及 `count`、`toggle`；键与 `server/app/copy_schema.py` 的 `STRING_KEYS` 一致 |

缺少其中任何一个键时，对应入口不显示，页面其余功能不受影响。

## 5. 校验脚本

`tests/verify_extras.py` 用 Playwright 逐项核对上面三项功能（`C:\Python\python.exe tests/verify_extras.py`）。
`tests/verify_periods.py` 另行核对离散时间轴本身：11 个 `data-period` 按钮、`period=` 与 `era=` 两条还原路径、`atlasMap.period / periodId / periods / setPeriod / setEra` 的行为。
