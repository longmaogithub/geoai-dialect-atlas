# 0011 历史要素 id 允许以年代 id 开头

> 2026-12-13：四批历史缺口记录（v2 36 + redraw 37 + donghan 45 + suitang 40 = 158 条）入库后，历史要素从 163 条增至 321 条。这 158 条里有 131 条的 id 不以所属大时期的 id 开头，`tests/verify_history.py` 原先的断言 `key.startswith(group["id"] + "-")` 因此必然失败。本 ADR 记录放宽后的 id 规则。

## 决策

历史要素 id 形如 `<前缀>-<slug>`，前缀只允许两类：

1. **五个大时期 id**（`han` / `weijin` / `song` / `mingqing` / `modern`）——此时前缀必须等于这条记录所在的大时期；
2. **`data/historical-periods.js` 里 11 个年代 id 之一**（`xihan` / `donghan` / `weijin` / `nanbeichao` / `suitang` / `beisong` / `nansong` / `yuan` / `ming` / `qing` / `modern`）——此时该年代的 `eraId` 必须等于这条记录所在的大时期。

id 其余部分只用小写字母、数字与连字符；id 全局唯一。

**一个别名**：南北朝期在分期表里的 id 是 `nanbeichao`，而记录 id 里写作 `nanbei`（本批 10 条）。`tests/verify_history.py` 的 `PERIOD_ID_ALIASES` 只认这一个别名，别名表不随批次扩大。

## 理由

- **不改 id**。给 131 条 id 补大时期前缀要同步改 6 处交叉引用（`records[].id`、`lexicon.places` 键、`recordMeta` 键、日期表 `recordIds`、来源表 `usedByRecordIds`、`manualConfirm` 文本），成本高且易漏。
- **不放宽成「什么都行」**。断言仍然校验 id 唯一、命名格式，以及「前缀所属的时期必须等于记录所在的大时期」，因此错放（把东汉材料挂到魏晋）和拼写错误（写成 `dongha`、`suitang2`）照样会被抓出来。
- 页面本身没有 id 前缀假设：`map.js`、`app.js`、`deeplink.js`、`lexicon-search.js` 都不按前缀解析记录 id。

## 影响面

- `tests/verify_history.py`：`check_id(key, era_id)` 取代原来的 `key.startswith(group["id"] + "-")`；大时期 id 与年代 id 两条分支各自校验时期。
- `analysis/validate_historical_ext.py` 与 `analysis/validate_historical_ext_b.py` 提取「既有 id / 既有来源」用的是死正则（带连字符的键匹配不到），本轮不修，属独立后续任务；合并后门禁一律用 `analysis/validate_historical_merged.py`。
- 分期口径仍按 [0005](0005-historical-geography.md)：`data/historical-periods.js` 里隋唐五代沿用魏晋南北朝的 `eraId`、元沿用宋代的 `eraId`，检索筛选与旧深链接仍按五个大时期。
