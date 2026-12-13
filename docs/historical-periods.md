# 历史分期表（`window.ATLAS_PERIODS`）

`data/historical-periods.js` 是离散时间轴用的分期旁挂表，由
`analysis/build_historical_periods.py` 生成，**不要手工改**：

```bash
python analysis/build_historical_periods.py           # 重新生成
python analysis/build_historical_periods.py --check   # 只核对，不写文件；不一致时非零退出
```

源数据只有两份，都不改动：`data/atlas-data.js`（163 条历史要素，取记录 id 与先后顺序）
和 `data/historical-years.js`（每条记录的 `appearYear` 与溯源配对 `lineage`）。

## 1. 分期依据：按 `date` 串整体定期

分期边界按**记录的出现年**（`appearYear`）切，不按文献成书年代切：

- 一条记录的出现年落在哪一期，它就归哪一期，进该期的 `own`（本期新增）。
- 点某一期时，地图画的是**截至本期期末仍然存在的全部要素**（`visible`，累积），
  不是只画本期新增。所以直接点「明清」不会只剩明清的条目。

`visible` 的判定规则：出现年 ≤ 本期期末，**且**没有被后继在期末之前替换——后继的
出现年（`lineage` 里 `to` 的 `appearYear`，即本记录的 `hideYear`）≤ 本期期末时，
前身本期不画。`own` 与 `visible` 一律按 `data/atlas-data.js` 里的先后顺序排。

出现年来自 `data/historical-years.js`，规则是**按 `date` 串整体定期**：一条 `date` 串下的
全部记录共用同一个出现年 = 该串归一区间的中点（超出轴范围时截到轴端），同一部书不再被拆到
两个期。记录年代也不再截到所属大时期的边界——《切韵序》`[581, 601]` 曾被截成 `[581, 589]`，
4 条隋代材料因此落进南北朝；现在只保留「不超出轴范围」这一层截断。
`analysis/build_historical_periods.py --check` 会核对「同一条 `date` 串不得跨期」。

旧口径已废止：同一条 `date` 串下的记录按先后顺序在区间内均匀摊开。摊出来的年份不是纪年，
它把扬雄《方言》与《汉书·地理志下》的 7 条记录摊进东汉期，使「东汉」在数据上没有一条
东汉独有文献；改口径后共 21 条记录换期（东汉 7 → 2、隋唐五代 0 → 5）。

## 2. 十一期边界表

轴：前 202 年 — 2026 年（`axis.yearStart` / `axis.yearEnd`），十一期首尾相接正好覆盖。

| id | name | years | yearStart | yearEnd | eraId | eraName | gap | own | visible |
|---|---|---|---|---|---|---|---|---|---|
| xihan | 西汉 | 前202年至8年 | -202 | 8 | han | 汉代 | false | 57 | 57 |
| donghan | 东汉 | 9年至220年 | 9 | 220 | han | 汉代 | false | 2 | 59 |
| weijin | 魏晋 | 221年至316年 | 221 | 316 | weijin | 魏晋南北朝 | false | 7 | 63 |
| nanbeichao | 南北朝 | 317年至589年 | 317 | 589 | weijin | 魏晋南北朝 | false | 30 | 90 |
| suitang | 隋唐五代 | 590年至959年 | 590 | 959 | weijin | 魏晋南北朝 | false | 5 | 91 |
| beisong | 北宋 | 960年至1126年 | 960 | 1126 | song | 宋代 | false | 6 | 97 |
| nansong | 南宋 | 1127年至1279年 | 1127 | 1279 | song | 宋代 | false | 19 | 109 |
| yuan | 元 | 1280年至1367年 | 1280 | 1367 | song | 宋代 | **true** | 0 | 109 |
| ming | 明 | 1368年至1643年 | 1368 | 1643 | mingqing | 明清 | false | 11 | 118 |
| qing | 清 | 1644年至1911年 | 1644 | 1911 | mingqing | 明清 | false | 26 | 143 |
| modern | 近现代 | 1912年至今 | 1912 | 2026 | modern | 近现代 | false | 0 | 143 |

东汉期含新莽（9—23 年），该期 `summary` 里写明。

## 3. 空档期

只剩元（1280—1367）一期 `gap: true`：**本期没有新增要素**，`own` 为空，`visible` 与上一期
完全相同，画面沿用上一期状态，靠 `summary`（「本期暂无资料，地图沿用上一期状态。」）说明。
原因是源数据里这个时段没有新记录——宋代最晚到 1279 年，明清最早从 1368 年起。

**隋唐五代不再是空档**：改归属口径后它有 5 条 `own`——陆法言《切韵序》（作于隋仁寿元年
601）并列的吴楚、燕赵、秦陇、梁益四区，加上王辟之《渑水燕谈录》追述五代钱塘一带的 1 条。

空档期仍然占位，时间轴上不会出现「跳过去」的一段；这一格在时间轴上另标「暂无资料」，
点了以后地图保持上一期的画面。**元期资料待补。**

## 4. `eraId` 与五个大时期的关系

`data/atlas-data.js` 的五个大时期（汉代、魏晋南北朝、宋代、明清、近现代）照旧用于
检索筛选（`#eraFilter`）与旧深链接；分期只是把其中的汉代、魏晋南北朝、宋代、明清
各拆成两期，`eraId` / `eraName` 记下所属的大时期：

| 大时期（`eraId`） | 包含的分期 |
|---|---|
| han 汉代 | xihan 西汉、donghan 东汉 |
| weijin 魏晋南北朝 | weijin 魏晋、nanbeichao 南北朝、suitang 隋唐五代 |
| song 宋代 | beisong 北宋、nansong 南宋、yuan 元（空档期） |
| mingqing 明清 | ming 明、qing 清 |
| modern 近现代 | modern 近现代 |

空档期归入它前面那个大时期（元归宋代），这样按大时期筛选时不会出现没有期可点的大时期。

## 5. 字段含义

顶层：

| 字段 | 含义 |
|---|---|
| `version` | 表结构版本，目前是 1 |
| `generatedBy` | 生成脚本 `analysis/build_historical_periods.py` |
| `source` | 源文件：`data/atlas-data.js`、`data/historical-years.js` |
| `axis` | 时间轴起止年（前 202 — 2026） |
| `periods` | 十一期，按时间顺序 |
| `records` | 记录 id → `{periodId, appearYear, hideYear}` |

`periods[]` 每一项：

| 字段 | 含义 |
|---|---|
| `id` | 分期 id，深链接 `period=<id>` 用它 |
| `name` | 分期名（「西汉」「南北朝」……） |
| `years` | 显示用的年代文案（「前202年至8年」「1912年至今」） |
| `yearStart` / `yearEnd` | 本期数值区间（闭区间），与相邻期首尾相接 |
| `eraId` / `eraName` | 所属大时期的 id 与名 |
| `gap` | 是否空档期（本期无新增要素） |
| `summary` | 本期说明，1—2 句；只写该期 `own` 记录里真实存在的文献、区域、城址、接触带与迁徙方向。页面在 `summary` 为空时退回大时期的 `data.eras[].summary` |
| `own` | 出现年落在本期的记录 id（图例 `#legend` / `#legendPoints`） |
| `visible` | 截至本期期末仍显示的记录 id（图例「此前各期延续」`#legendInherited` + `#legend` / `#legendPoints`） |

`records` 每一项：

| 字段 | 含义 |
|---|---|
| `periodId` | 该记录所属分期（即它出现在哪一期的 `own` 里） |
| `appearYear` | 出现年，照抄 `data/historical-years.js`；同一条 `date` 串下所有记录同值（该串归一区间的中点），只用于分期归属 |
| `hideYear` | 被后继替换的年份（后继的出现年）；没有配对的前身为 `null` |

## 6. 近现代期不画历史要素

近现代期（`modern`，1912 年至今）`own` 为空，**界面不绘制历史要素**：这一期只显示
调查点、方言区与县级行政区分布。它表里的 `visible`（143 条）只是按上面的规则推导出来的
数据结果，页面不用它，也不显示「此前各期延续」分组。历史要素此时仍留在 DOM 里，
只是全部 `display: none`，切回历史各期时不必重新挂载。

`--check` 会把「近现代期 `own` 为空」当作硬性规则核对。
