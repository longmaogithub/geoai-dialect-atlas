# 跨朝代统一重建：复算与检验

决策见 [ADR 0014](adr/0014-unified-reconstruction.md)。本文件只讲怎么复算、怎么检验、现在做到哪一步。

## 复算

```bash
python analysis/build_dialect_reconstruction.py            # 重建 data/dialect-reconstruction.json
python analysis/build_dialect_reconstruction.py --check    # 断言产物与脚本一致
python analysis/build_dialect_reconstruction.py --audit    # 逐地区列出各期单元数与依据构成
python analysis/check_area_language_names.py               # 断言每个年代槽位的显示名都能追溯到一条记录
python -m unittest tests.test_dialect_reconstruction tests.test_area_language_names   # 16 + 6 项回归测试
```

脚本只读六份数据：`feature-evidence.json`（证据表）、`historical-tracks.json`（地区编目）、`historical-region-counties.json`（释地单元清单）、`historical-periods.js`（11 个年代）、`county-geometry.json`（县级单元）、`area-language-names.json`（按年代给的显示名裁决）。不读旧图多边形，不读现代方言归属，不读跨期投票轮廓。显示名只作显示，不进任何估计。

## 参数

事先固定，写在脚本顶部，并随产物写进 `params`：

| 参数 | 值 | 含义 |
| --- | --- | --- |
| 似然比 | 8 / 4 / 1.4 / 1 / 1 / 1 | 有语言内容的记载 / 语言性记载特征待补 / 只有政区代理 / 本期只见于别的地区 / 只有泛称 / 本期没有记载 |
| `tauYears` | 600 | 时间先验：两期之间状态翻转的先验概率 `0.5 × (1 − exp(−gap/τ))` |
| `posteriorMin` | 0.6 | 画进范围的最低后验 |
| `minComponentUnits` | 3 | 少于它的连通块若本期没有语言性记载就不画 |
| `snapKm` | 25 | 城邑点落在所有单元之外时吸附到最近单元的距离上限 |

## 产物字段

`data/dialect-reconstruction.json`：

- `areas[]`：`name`（编目地域名）、`color`。地区级不带名字：名字按年代给，见下一条。
- `areas[].periods[年代]`：`displayName`（这一期的界面显示名）、`langName`（这一期的语言名，没有可核语言名时为 `null`）、`langNameSource`（取名记录）、`langNameFrom`（该记录的方言名）、`langNameDerivation`（原词／归纳／推断／去括注／邻期／构造）、`langNameBasis`（取名依据，记录型条目逐字取自该记录）、`otherNames`（这一期该地区其他记录的方言名）、`nameNote`（沿用地域名的原因），另有 `shape`（轮廓序号，无范围时为 `null`）、`recorded`（本期有没有可定位的记载）、`units`、`documented`、`statement`、`proxy`、`inferred`、`records[]`（记录 id、原称、材料类型、有没有语言内容）、`names[]`。显示名的裁决与逐条依据见 [历史方言区的命名依据](historical-dialect-names.md) 第六节。
- `shapes[]`：相同单元集合只存一份几何；`units` 是单元数，`point` 是标注点。
- `points[]`：城邑记载点，含年代、地点、经纬度、单元、特征类型、义项、词形、出处；`coveredBy` 是结果反查出来的「本期范围覆盖该点的地区」，只作核对，不参与估计。
- `changes[]`：相邻两期的记载差异，`kind` 为 `gap`、`scope`、`same`。
- `unplaced[]`：编目里没有释地清单的记录，`reason` 固定为「范围待考」，`language` 标明有没有语言内容。
- `sources`：记载点出处的名称、定位与链接。

## 检验

| 检验 | 命令 | 本轮结果（2026-12-18 重跑） |
| --- | --- | --- |
| 遮去一部书 | `--compare --drop-source songshi-89` | 单元总数 25170 → 24727，11 处范围缩小，没有范围消失、变大或新出现 |
| 模拟资料变少 | `--compare --thin 2` | 单元总数 25170 → 11813，64 处缩小、76 处消失，0 处变大，0 处新出现 |
| 参数敏感性 | `--tau`、`--posterior` | 可复算；默认参数不随出图调整 |
| 换一种古地名释法 | — | **未做**：需要另一套释地清单，本轮没有 |

「范围只会缩小或消失」是这项检验的判据：资料变少时如果出现范围变大或新范围，说明模型在把文献覆盖当成历史变化。回归测试 `test_less_evidence_never_grows_an_extent` 固定了这条判据。

## 现在的覆盖情况

- 25 个地区有范围，共 165 个地区-年代范围；30 个编目主题里有 5 个没有任何可定位的记载，图中留白。
- 200 个城邑记载点，192 个落在本期某个地区的范围内。
- 55 条编目记录没有释地清单，其中 48 条有语言内容。扬雄《方言》的多数条目（梁益之間、趙魏之間、南楚、中夏、三輔、涼州等）都在这一类，所以西汉一栏只有徐淮、湖湘、吴地画得出范围。
- 123 条有释地清单的记录里，只有 15 条在证据表里有可核实的语言特征，其余是地名或政区记载；地图上多数范围靠的是「记载指向这里」，不是「记载说了这里的语言」。

## 没做的事

- 换一种古地名释法重算。历史文献候选需先经坐标校正再入库，本轮没有新增释地清单。
- 近现代一栏没有任何编目记载，全部留白。
- 语言是否变化不由本模型判定，见 [ADR 0013](adr/0013-feature-evolution.md)。
