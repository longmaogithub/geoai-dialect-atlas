# 跨时期方言承袭关系旁挂表

> 源文件：`data/historical-continuity-source.json`（161 对人工判定 + 56 条链，含 `display` 与 `decision`）
> 产物：`data/historical-continuity.js`（`window.ATLAS_CONTINUITY`）
> 生成器：`analysis/build_historical_continuity.py`（带 `--check`）
> 验收：`tests/test_build_historical_continuity.py`
> 依据：`C:\WINDOWSTEMP\geoai-work\output-review\continuity\report.md`（下称「候选报告」）
> 性质：只加旁挂表与气泡里的一行，**不改动** `data/atlas-data.js`、`data/historical-periods.js`、
> `data/historical-years.js`、`data/historical-modern-links.js`、`styles.css`。

## 0. 一句话

本表回答「**同一方言区跨时期延续**」：前一个时期的某条记录，在后一个时期有没有接得上的记录。
只上屏**强、中**两档边（87 条），弱档与四类不上屏的边留在源文件里、产物里不出现。
**承袭 ≠ 替换 ≠ 今日构成**，三套数据互不推导（见 §8）。

## 1. 跑法

```bash
python analysis/build_historical_continuity.py           # 重新生成 data/historical-continuity.js
python analysis/build_historical_continuity.py --check   # 只核对已提交产物，不写文件
python -m unittest tests.test_build_historical_continuity
```

`--check` 与 `build_historical_modern_links.py --check` 同风格：重新从源文件算一遍，
与已提交文件**逐字节**比对；不一致时列出差异并返回非零。生成器**不改等级、不改 note**，
它只做三件事：重算重叠、校验口径、按 `display` 筛出上屏边。

## 2. 方法

### 2.1 数据口径

- 记录：`data/atlas-data.js` 的 `eras[].records`，本表只收 `kind="region"`（178 条），
  两端 id 都必须能在 `data/historical-periods.js` 的某一期 `own` 里找到。
- 时期：`data/historical-periods.js` 的 `periods[].own`，**以首次出现的那一期为准**；
  年代先后按 `periods` 数组顺序（xihan → donghan → weijin → nanbeichao → suitang → beisong →
  nansong → yuan → ming → qing）。生成器强制 `from` 的年代早于 `to`。
- 几何：`data/historical-region-shapes.json`，8 个 group 合计 178 条，坐标是 Leaflet 的 `[纬度, 经度]`。

### 2.2 投影与误差

仓库不带 geopandas / pyproj，生成器手写**兰勃特等积方位投影（LAEA，球体）**，
中心 105.0°E / 35.0°N、R = 6371.0088 km，与 `historical-region-shapes.json` 的 `meta.projection`
声明一致（生成器会校验这个声明）。候选报告用手算面积与仓库自带的 `areaKm2` 逐条比对过：
中位数 0.0000%、90 分位 0.0001%、最大 0.0018%——**投影本身不是误差来源**。

真正的误差来自建模方式，即每条记录的 `precision`（`政区代理示意` / `跨地域示意` / `区域示意` …）。
凡两端都是 `政区代理示意` 的配对，几何重叠很可能只是同一条政区边界的产物，一律不当作独立证据（规则 R2）。

### 2.3 重叠定义

对时期不同的两条记录 A（早）、B（晚）：

- `overlapToPct` = 交面积 / 面积(B) × 100 —— **后一时期的区域有多少落在前一时期区域内**
- `overlapFromPct` = 交面积 / 面积(A) × 100 —— 前一时期的区域有多少被后一时期接走

生成器用 shapely 重算每一对的这两个数；与源文件记录相差超过 **3 个百分点**时在 `--check` 里报警，
**不改等级、不改源文件**。当前 161 对里，本轮几何变动涉及的 23 对已按重算值人工回写（含 5 对档位变化，见 §2.6）；另有 3 对明代→清代的边留有 0.01–0.02 个百分点的微差（`ming-huguang → qing-hunan`、`ming-huguang → qing-hubei`、`ming-jiangxi → qing-jiangxi`），低于报警线，未回写。

### 2.4 判定规则（候选报告 R1–R5）

| 规则 | 内容 |
|---|---|
| R1 | 排除 `data/historical-years.js` 里已有的 19 条 lineage 边。lineage 的语义是「前身被后继替换」，与「承袭」不是一回事，本表不重复、不改写（生成器与测试都断言零重叠）。 |
| R2 | 两端 `precision` 均为 `政区代理示意` 且政区同名或直接沿革时，几何重叠判为**政区沿革产物**，不作独立证据，等级封顶 B。 |
| R3 | 几何档位：max(overlapToPct, overlapFromPct) ≥ 50 记「高」，25–50 记「中」，< 25 记「低」。 |
| R4 | **A** = 名称相同或文献明说承袭 + 几何「高」+ 几何独立；**B** = 名称不同但文献／释地支持同一区域，或名称相同但几何不独立；**C** = 仅几何重叠，名称与文献都不支持。 |
| R5 | 「同名但范围明显不同」的假朋友一律不收，单列清单（见 §7）。 |

### 2.5 `kind` 与链

- `kind` 取 `延续`（方言名不变）／`改名`（方言名变）／`分立`（一期析出多区）／`合并`（多区并入一期）。
- 链：对 A/B 边做路径分解，每条边恰好进一条链，节点允许在多条链里重复出现。
  链的 `grade` 取**最弱一环**（保守口径）。
- 生成器按不上屏的边把源文件的 56 条链切开，切完不足两个节点的片段丢弃；
  产物里是 **44 条链**（12 条源链整条落空）。明清重划后 24 条上屏边降为 C 档，川、陕、湖广、江西、
  两广、云贵几条长链在明端被切断——`han-liangyi … yuan-sichuan` 停在元代四川行省、
  `han-nanchu … yuan-huguang` 停在元代湖广行省、`han-sanfu … yuan-shanxi` 停在元代陕西行省；
  `ming-guangdong → qing-qiongzhou`、`ming-yungui → qing-yunnan` 等 9 条整条丢弃。
  以傒语 `nanbei-jiangzhou` 开头的那条去掉首节点后剩 3 个节点。
- 第二批重划（汉／魏晋南北朝隋唐／宋／元）之后：源文件由 54 条链增至 **56 条**，
  产物由 45 条链减为 **44 条**，整条落空的源链由 9 条增至 **12 条**。逐条变化：
  - **新增 2 条源链**：`han-dongnandanyangkuaiji → donghan-yang-wu`、`song-min → yuan-minhai`；
    另有 1 条是**改写**——原 `han-wuyang … song-wu → yuan-jiangzhe → ming-zhejiang`
    因 `song-wu → yuan-jiangzhe` 不再上屏，尾段换成 `song-wu → yuan-wuren`。
  - **新增 3 条整条落空**：`donghan-jiaozhou → nanbei-nanyuezhi-luling`（南越端方言名置空）、
    `song-bei → yuan-zhongshu`、`song-zhe → yuan-jiangzhe`（两端方言名均置空）。
  - 另有 3 条源链被切短但未落空：`song-zhe → ming-zhejiang → qing-hangzhou` 只剩
    `ming-zhejiang → qing-hangzhou`；`song-jiangnan → mingqing-wu → qing-zhejiang` 只剩
    `mingqing-wu → qing-zhejiang`；`nanbei-jinan → beisong-fujian → song-min → qing-fujian` 只剩
    `beisong-fujian → song-min → qing-fujian`。

### 2.6 本轮重叠回写（2026-12-18）

本轮改了几何：清代江宁府新增 1 条；`donghan-yang-huainan`（剔江西 100 县）、`donghan-yang-wu` 与
`han-dongnandanyangkuaiji`（剔福建 80 县）、`nanbei-jiangling`（收窄到江北诸郡，146→46 县）按现代县清单重算；
另有 6 条与上述记录同组、共享弧段被平滑的连带变化（`donghan-jing-jianghan`、`ming-nanzhi`、
`nanbei-yingzhou`、`suitang-lingnan`、`suitang-qianzhong`、`weijin-changsha-jun`，县数不变）。
按口径把重算值人工回写进源文件——生成器只报警、不改源文件。

- 回写 23 对：只改 `overlapFromPct`／`overlapToPct` 与 evidence 里「几何：后 X% / 前 Y%（档位，…）」那一行，
  档位按 R3 重算；`grade`／`kind`／`note`／`display`／`decision` 一律未动，没有删除任何边。
- 5 对档位变化：`donghan-yang-huainan → weijin-huainan` 中→高；`nanbei-jiangling → beisong-jinghu` 高→中；
  `donghan-jing-jiangxiang → nanbei-jiangling` 高→低；`donghan-yang-huainan → nanbei-jiangzhou` 高→低；
  `donghan-yang-wu → nanbei-jinan` 高→低。
- 3 对重叠塌到接近 0，**等级与决定本轮未改，留待人工裁决**：
  `donghan-yang-huainan → nanbei-jiangzhou`（C，不上屏：族称；前 15.44→0.0、后 99.5→0.0）、
  `donghan-yang-wu → nanbei-jinan`（C，不上屏：仅几何；前 39.74→0.05、后 95.47→0.07）、
  `donghan-jing-jiangxiang → nanbei-jiangling`（B，上屏；前 53.52→2.17、后 67.01→8.04）。
  前两对 evidence 里的「政区沿革产物，不作独立证据」是按旧重叠写的，重叠归零后这句前提已不成立。
- 连带微调里数值最大的两处：`nanbei-jinling → ming-nanzhi`（B，上屏）前 97.61→97.13、后 73.01→73.81；
  `ming-nanzhi → qing-anhui`（C，不上屏：仅几何）前 2.46→0.3、后 0.17→0.02。
- 范围外未回写 3 对（明代→清代，0.01–0.02 个百分点，低于报警线），见 §2.3。

## 3. 等级含义

| 等级 | 判据 | 界面文案 | 是否上屏 |
|---|---|---|---|
| **A** | 名称相同或文献明说承袭 + 几何「高」+ 几何独立 | **承袭关系强** | 是（9 条） |
| **B** | 名称不同但文献／释地支持同一区域，或名称相同但几何不独立 | **承袭关系中** | 是（78 条；源文件里 B 档共 80 条，另 2 条按拍板 5 因族称不上屏） |
| **C** | 仅几何重叠，名称与文献都不支持 | **承袭关系弱** | 否（72 条全部不上屏） |

界面上只写「承袭关系强／中／弱」，**不出现 A/B/C 字样**（与「今多属」的 A/B/C 档不是一回事，见 §8）。
文案键：`map.continuityGradeStrong` / `map.continuityGradeMid` / `map.continuityGradeWeak`。

## 4. 六条拍板（照做，不再讨论）

| # | 拍板 | 落地方式 |
|---|---|---|
| 1 | 只上屏 A、B 两档边；C 档与第 5 条列出的边一律不上屏（数据源里保留） | 源文件 `display` + `decision`；生成器 `DISPLAY_GRADES = ("A","B")` |
| 2 | 等级文案严格用「承袭关系强／中／弱」，不出现「承袭·强」，不出现 A/B/C | `map.js` 的 `continuityGradeText()` + 三个文案键 |
| 3 | 「关东方言」汉、清同名异实（汉指自关而东内陆、清指东三省，几何完全不相交）：**不连** | 源文件里本就没有这条边；生成器 `NEVER_LINK` 断言守住 |
| 4 | 清代省域标签与隋唐「河北」：承袭上保持 C 不上屏；当时定的是「不改标签、不改范围」，各记一条「重划待办」 | **明清重划已完成**：`qing-zhejiang`／`qing-jiangsu`／`qing-zhili`／`qing-sichuan`／`qing-guangxi` 等已按文献缩到府州级并改标签，本表随之重判（见 §9 与 `docs/historical-redraw-mingqing.md`）；隋唐「河北」仍未重划，继续 C 档不上屏 |
| 5 | **族称不参与承袭**：两端只要有一端是族称或非汉语方言记录，这条边一律不上屏，即使等级是 B | 生成器 `ETHNIC_IDS` 强制；源文件 `decision="不上屏：族称"` 共 9 条 |
| 6 | 北宋江南路（`beisong-jiangnan`）**不与**南宋「江南」（`song-jiangnan`）相连；`suitang-yuzhang → beisong-jiangnan` 这条 B 边保留上屏并显示 note | 源文件里本就没有江南路↔江南的边；`NEVER_LINK` 守住；该 B 边上屏，note 为「豫章入江南路；宋人视江南路为吴音区，标签转移」 |

## 5. 上屏结果

| 项 | 数量 |
|---|---|
| 人工判定的候选对 | **161** |
| 其中 A / B / C | **9 / 80 / 72** |
| **上屏** | **87**（强 9、中 78） |
| 不上屏：政区沿革 | 43 |
| 不上屏：族称 | 9 |
| 不上屏：仅几何 | 21 |
| 不上屏：同名异实 | 1 |
| 上屏边涉及的 region 记录 | 99 条 |
| 产物里的链 | 44 条（强 4、中 40；2 节点 25 条、3 节点 9 条、4 节点 4 条、5 节点 1 条、6 节点 3 条、7 节点 1 条、8 节点 1 条） |
| 上屏边的 `kind` | 改名 51、延续 26、分立 7、合并 3 |

### 5.1 强档 9 对（全表）

| from | to | kind | 后% | 前% | note |
|---|---|---|---|---|---|
| `han-sanfu` | `donghan-sanfu` | 延续 | 38.09 | 95.82 | 同名「关西方言」；《方言》三辅与《说文》关西同指 |
| `han-zhaowei` | `nanbei-ye` | 延续 | 91.66 | 36.35 | 同名「赵魏方言」；邺即赵魏故地，释地明说同区 |
| `han-dongqi` | `donghan-qingzhou` | 改名 | 70.61 | 84.93 | 核心词「东齐」相同；《方言》东齐海岱与《说文》东齐同区 |
| `han-dongqi` | `weijin-luji-qingzhou` | 延续 | 81.04 | 27.22 | 核心词「海岱」相同；郭璞注「岱，太山」指泰山一带 |
| `donghan-qingzhou` | `weijin-gujin-qingzhou` | 延续 | 81.15 | 22.66 | 同名「东齐方言」；《说文》东齐与《方言》东齐海岱同区 |
| `donghan-bingyou` | `weijin-luji-youzhou` | 分立 | 100.0 | 2.65 | 同名「燕代方言」；《说文》燕代与《方言》燕代同区 |
| `han-liangyi` | `nanbei-liang-yi` | 延续 | 40.41 | 86.69 | 同名「梁益方言」；汉中至四川盆地范围相承 |
| `han-nanchu` | `donghan-jing-jiangxiang` | 延续 | 48.97 | 62.12 | 核心词「南楚」相同；《方言》南楚江湘与《说文》三次南楚同区 |
| `beisong-shanxi` | `song-qin` | 延续 | 97.91 | 18.29 | 同名「秦音」；沈括秦人到陆游「秦人讹青字」 |

> 第二批重划后有 3 条边离开强档：`beisong-liangzhe → song-wu`（A→B，`song-wu` 几何换成南宋两浙路后
> 与北宋两浙路重叠 99.53%／98.2%，按 R2 判为政区沿革产物、等级封顶 B）；
> `beisong-fujian → song-min`（A→B，两端几何换成同政区的福建路后重叠 100%／100%，同样按 R2 封顶 B）；
> `song-wu → yuan-jiangzhe`（A→C，`yuan-jiangzhe` 方言名已置空、「吴音」标签移到 `yuan-wuren`，
> 改记「不上屏：政区沿革」）。

## 6. 不上屏的四类

### 6.1 族称（拍板 5，共 9 条）

强制名单（`ETHNIC_IDS`）：傒语 `nanbei-jiangzhou`、蔞语 `song-guangxi`、琼语 `qing-qiongzhou`、
白人语 `yuan-yunnan-bairen`、罗罗语 `yuan-yunnan-luoluo`、末些语 `yuan-yunnan-moxie`。

**据此关掉的 B 档边现在是 2 条**（等级本可上屏，按拍板 5 关掉）：

| from | to | note |
|---|---|---|
| `nanbei-jiangzhou` | `suitang-yuzhang` | 傒语（豫章郡）与可洪「江西音」同指江西，释地明同域 |
| `beisong-guangnan` | `song-guangxi` | 广南路析出广南西路；周去非记广西「蔞语」 |

另有 7 条 C 档边同样因族称不上屏：`donghan-yang-huainan → nanbei-jiangzhou`、
`song-guangxi → yuan-huguang`、`yuan-yunnan-bairen → ming-yungui`、
`yuan-yunnan-luoluo → ming-yungui`、`yuan-yunnan-moxie → ming-yungui`，以及明清重划后
由 B 降为 C 的两条：`song-guangxi → ming-guangxi`（明广西布政使司方言名待考）、
`ming-guangdong → qing-qiongzhou`（明广东布政使司方言名待考）。

> 备注：隋唐「黔中」的 `suitang-qianzhong` 标的是「蛮语」，同样是族称，但它只出现在 C 档对里
> （`nanbei-ningzhou → suitang-qianzhong` 记「仅几何」、`suitang-qianzhong → qing-guizhou` 记「政区沿革」），
> 没有进强制名单；将来若给蛮语补 B 档边，需先把它加进 `ETHNIC_IDS`。

### 6.2 政区沿革（43 条，全部 C 档）

几何重叠只是同一条政区边界的产物，方言标签并不相承。典型：
`yuan-jiangzhe → ming-zhejiang`（江浙行省缩为杭州府一府）、`ming-beizhi → qing-zhili`（北直隶缩为顺天府）、
`yuan-zhongshu → ming-beizhi`、`nanbei-bingzhou → suitang-hebei`、`yuan-gansu → qing-gansu`、
`ming-henan → qing-henan`、`ming-sichuan → qing-sichuan`（四川布政使司缩为成都府）。

明清重划后这一类由 23 条变为 40 条：**新增 20 条**（凡一端是 16 条「方言名待考」记录的边，
名称腿与文献腿同时失效，只剩政区沿革，一律由 B 降为 C 档不上屏），**另收 1 条**
（`yuan-liaoyang → qing-dongbei`：清东三省方言名已清空，原「同名异实」判据不再成立，改记政区沿革），
**移出 4 条**（`ming-zhejiang → qing-zhejiang`、`song-jiangnan → ming-nanzhi`、
`ming-nanzhi → qing-jiangsu`、`ming-nanzhi → qing-anhui`：重划后几何已不构成沿革产物，改记「仅几何」）。

第二批重划（汉／魏晋南北朝隋唐／宋／元）后由 40 条变为 **43 条**，**新增 3 条**：
`song-wu → yuan-jiangzhe`（两浙路并入江浙行省系政区沿革；`yuan-jiangzhe` 方言名已置空、
「吴音」标签移到 `yuan-wuren`，由 A 降为 C）、`nanbei-jinan → beisong-fujian`
（晋安建安二郡即福建路境，系政区沿革；南朝端方言名置空，由 B 降为 C）、
`song-jiangnan → ming-nanzhi`（江南东路含建康府，与明应天府系政区沿革；明清重划时改记的
「仅几何」本批改回政区沿革）。
逐条清单见源文件 `decision = "不上屏：政区沿革"`。

### 6.3 仅几何（21 条，全部 C 档）

名称与文献都不支持，只有几何重叠：`han-qinjin → weijin-luji-hedong-guannei`（陆机条只有 4 个点位的凸包）、
`nanbei-luoxia → suitang-zhongyuan`、`suitang-nanyang → nansong-jingxi`、`beisong-huainan → ming-nanzhi`、
`nanbei-yingzhou → weijin-wuchu`、`nanbei-yingzhou → beisong-jinghu`、`donghan-yang-wu → nanbei-jinan`、
`nanbei-ningzhou → suitang-qianzhong`、`weijin-beitu → beisong-hebei`，以及明清重划后新增的 7 条：
`ming-zhejiang → qing-zhejiang`（明杭州府与清嘉湖二府几何几乎不相交）、
`ming-nanzhi → qing-jiangsu`、`ming-nanzhi → qing-anhui`、
`mingqing-qi → qing-shandong`（两端方言名均待考）、`beisong-fujian → mingqing-min`、
`song-min → mingqing-min`（明末闽地方言名待考）、`ming-guangdong → mingqing-yue`
（明清重划时归入本类的 `song-jiangnan → ming-nanzhi` 第二批改记「政区沿革」，见 §6.2）。
第二批重划后本类由 17 条变为 **21 条**，**新增 5 条**：
`song-zhe → yuan-jiangzhe`、`song-zhe → ming-zhejiang`（南宋「浙人」是人群称、方言名置空）、
`song-bei → yuan-zhongshu`（南宋「北人」是人群称、方言名置空）、
`song-jiangnan → mingqing-wu`（`song-jiangnan` 换成江南东路后与明末苏松嘉湖的重叠只剩 0.11%／0.04%）、
`donghan-jiaozhou → nanbei-nanyuezhi-luling`（南越端方言名置空，原「同名『南越方言』」的名称腿失效）。

### 6.4 同名异实（1 条，C 档）

`beisong-jingxi → nansong-jingxi`（同路名但南宋仅存其半，标签由中州音改秦楚方言）。
原第二条 `yuan-liaoyang → qing-dongbei` 因清东三省方言名已清空待考，「关东」不再成其为方言名，
判据不成立，已改记「不上屏：政区沿革」（见 §6.2）。

## 7. 同名异实清单（假朋友）

候选报告第四节列了 8 组；明清重划又造出 5 组「区域名相同、范围明显不同」的组合，
合计 13 组。第二批重划（汉／魏晋南北朝隋唐／宋／元）没有新增组合，但其中 3 组的判据因本批改动而变化。
本表逐组核对结果如下：

| 组合 | 冲突点 | 本表处理 |
|---|---|---|
| `han-guandong` / `donghan-guanzhong` | 同为「关东方言」。西汉指自关而东的黄河中下游至淮泗；东汉仅以司隶关东四郡作代理（重叠 34.27%／7.97%），东汉条自注「关东是泛称而非政区名」。**本批 `han-guandong` 已改 `kind="unlocated"`、方言名置空、不再有几何**，「同名」判据随之消失 | 源文件里本就没有这条边；`han-guandong` 已不进本表 |
| `han-guandong` / `qing-dongbei` | 汉「关东」指函谷关以东内陆，清「关东」指东三省，**两者几何完全不相交**。重划后 `qing-dongbei` 的方言名已置空待考（记录自注「关东」只是地理通称，不是方言名），同名异实的判据随之消失；**本批 `han-guandong` 又改 `unlocated`，两端都已不是可比的 region** | 不连（拍板 3）；生成器 `NEVER_LINK` 里的这一对保留（未触发校验问题） |
| `weijin-hebei` / `suitang-hebei` | 同为「河北」。南北朝指黄河以北邺城一带；隋唐五代按河东诸郡政区代理，实为山西全境（重叠 17.36%／19.11%） | 不连；见 §9 重划待办 2 |
| `beisong-jiangnan` / `song-jiangnan` | 同为「江南」。**本批两端几何都换了**：北宋江南路＝江宁府、宣州、歙州、江州、池州、饶州、信州、太平州、南康军、广德军、洪州、虔州、吉州、袁州、抚州、筠州、兴国军、南安军、临江军、建昌军（20 单元、145 个现代县）；南宋江南东路＝建康府、宁国府、徽州、池州、饶州、信州、太平州、南康军、广德军（9 单元、61 个现代县）。重算重叠为**后 100.0%／前 36.82%**（南宋江南东路整块落在北宋江南路之内） | 不连（拍板 6）；`NEVER_LINK` 断言 |
| `beisong-jingxi` / `nansong-jingxi` | 同为「京西路」。北宋标中州音、南宋标秦楚方言；南宋仅存其半（重叠 100%／47.65%），属政区沿革 | 源文件里有这条边，C 档，`decision="不上屏：同名异实"` |
| `han-liangzhou` / `donghan-liangzhou` | 区域名同为「凉州」。西汉条取河西走廊至陇右的示意，东汉条取刺史部十郡（甘肃＋宁夏＋青海），重叠 40.99%／47.63% | **保留为 B 并上屏**（候选报告争议 #26 建议标 B，先统一建模再复核）；note 写明两端建模方式不同 |
| `song-guangxi` / `qing-guangxi` | 同为「广西」。南宋指广南西路内陆部分；**重划后清广西已缩为桂林、柳州、庆远、平乐四府**（桂林正音），不再是全省 | 源文件里没有这条边；两端各自另有 `song-guangxi → ming-guangxi`（族称，不上屏）与 `ming-guangxi → qing-guangxi`（重划后由 B 降为 C，不上屏：政区沿革） |
| `weijin-shandong` / `qing-shandong` | 同为「山东」。南北朝指太行山以东齐鲁旧地（今山东及冀南豫东）；**重划后清山东为山东省全境但方言名待考** | 源文件里没有这条边；中间经 `weijin-shandong → suitang-qi` 接力到 `ming-shandong`，`ming-shandong → qing-shandong` 重划后已降为 C 档不上屏，接力链在明端断开 |
| `ming-zhejiang` / `qing-zhejiang` | 区域名都带「浙江」。**重划后明为杭州府一府**（杭音），**清为嘉兴、湖州二府**（吴音）；几何几乎不相交（后 0.15%／前 0.19%） | 源文件里有这条边，C 档，`decision="不上屏：仅几何"`；不得按「浙江」同名连 |
| `ming-zhejiang` / `qing-hangzhou` | 区域名同为「杭州府」，几何 100%／100%——但这是同一政区边界的产物（R2），不是独立证据 | **保留为 B 并上屏**，等级按 R2 封顶 B；note 写明「几何系政区沿革」 |
| `ming-shandong` / `qing-shandong` | 区域名同为「山东」。**重划后明为山东布政使司六府**（济南、兖州、东昌、青州、登州、莱州；齐鲁方言），清为山东省全境（方言名待考） | 源文件里有这条边，C 档，`decision="不上屏：政区沿革"` |
| `ming-beizhi` / `qing-zhili` | 区域名同为「直隶」。明为北直隶八府（方言名待考），**重划后清已缩为顺天府一府**（京语）；几何后 100%／前 14.59%，只是政区沿革 | 源文件里有这条边，C 档，`decision="不上屏：政区沿革"` |
| `ming-sichuan` / `qing-sichuan` | 区域名同为「四川」。明为四川布政使司（方言名待考），**重划后清已缩为成都府一府**（成都言语）；几何后 100%／前 2.86% | 源文件里有这条边，C 档，`decision="不上屏：政区沿革"` |

## 8. 与 lineage、「今多属」的区别

| | 语义 | 数据 | 界面 |
|---|---|---|---|
| **承袭**（本表） | 同一方言区跨时期延续，可改名、可扩缩、可分立、可合并 | `window.ATLAS_CONTINUITY`（87 条边） | 气泡里单独一行「承袭关系」，每条边写「前身／后继 + 对方名字（时期）+ 承袭关系强／中 + note」 |
| **替换** | 前身被后继替换：后继出现后前身不再绘制 | `data/historical-years.js` 的 `lineage`（19 条） | 气泡里原有的一行「承袭」链（`appendLineageRow`，**一个字都没动**） |
| **今日构成** | 这一带**今天**大致是什么方言 | `data/historical-modern-links.js`（「今多属」） | 气泡里的「今多属」行 |

三套数据**互不推导**：

- 本表与 lineage **零重叠**（生成器与测试都断言）。候选报告指出 4 处方向性分歧
  （`han-qinjin → weijin-qinlong`、`han-zhaowei → weijin-yanzhao`、`han-guandong → weijin-beitu`、
  `han-wuyang → weijin-jiangdong`），本表按 R1 主动避让，不改写 lineage。
  第二批重划后 `han-guandong → weijin-beitu` 这一对已从 `analysis/build_historical_years.py` 的
  `LINEAGE` 里删除（`han-guandong` 改 `kind="unlocated"` 后不再是 region，生成器会直接 `SourceError`），
  lineage 由 20 条减为 **19 条**，方向性分歧剩 3 处。
- 「今多属」的 A 档钉死 4 条（`han-wuyang` / `song-wu` / `mingqing-wu` / `song-hang`，全是吴语线）；
  本表强档 9 对里**已没有一对**落在吴语线——明清时的 2 对（`beisong-liangzhe → song-wu`、
  `song-wu → yuan-jiangzhe`）第二批重划后分别降为 B 与 C 档不上屏；其余 9 对在「今多属」里都不是 A 档。
  **跨时期承袭成立 ≠ 今日构成成立**，两套数据不要互相推导，`tests/test_build_historical_modern_links.py` 不触碰。
- 两套都用 A/B/C 分档，界面上本表一律写「承袭关系强／中／弱」，不出现 A/B/C 字样，避免读者把两套档位混为一谈。

## 9. 重划待办（明清重划与第二批汉／魏晋南北朝隋唐／宋／元重划均已完成；隋唐「河北」与 28 条待考方言名仍待办）

明清两期的区域已按文献重划到府州一级（口径见 `docs/historical-redraw-mingqing.md`），
本表随之逐条重判。原「清代省域标签」待办因此关闭，另有两条新待办。
第二批重划（汉／魏晋南北朝隋唐／宋／元，共 22 条几何、47 条文字改动）已在
`docs/historical-redraw-han-weijin-song-yuan.md` 登记口径，本表也已随之重判（见第 5 条）。

1. **清代省域标签（已完成）**：`qing-zhejiang` 由「越语」改标「吴音」并缩为嘉兴、湖州二府
   （原「越语」另立 `qing-ningshao` 宁绍）、`qing-jiangsu` 缩为苏州府、松江府、太仓州、
   `qing-zhili` 缩为顺天府、`qing-sichuan` 缩为成都府、`qing-guangxi` 缩为桂林等四府并改标
   「桂林正音」。相关边在重划后一律 C 档不上屏：`ming-zhejiang → qing-zhejiang`（几何已几乎不相交，
   改记「仅几何」）、`ming-nanzhi → qing-jiangsu`（改记「仅几何」）、`ming-beizhi → qing-zhili`、
   `ming-sichuan → qing-sichuan`、`ming-guangxi → qing-guangxi`。
2. **隋唐「河北」（仍待办）**：`suitang-hebei` 按河东诸郡政区代理，实为山西全境，与南北朝 `weijin-hebei`
   （黄河以北邺城一带）同名异实。相关边（`nanbei-bingzhou → suitang-hebei` 等）保持 C 档不上屏；
   **不改它的范围**。若将来按历史政区边界重划，候选报告建议改 `precision` 或改范围。
3. **16 条「方言名待考」的记录（新增待办）**：`ming-beizhi`、`ming-guangdong`、`ming-guangxi`、
   `ming-henan`、`ming-huguang`、`ming-jiangxi`、`ming-shanxi`、`ming-shanxi2`、`ming-sichuan`、
   `ming-yungui`、`mingqing-min`、`mingqing-qi`、`qing-dongbei`、`qing-gansu`、`qing-shandong`、
   `qing-yunnan` 的 `dialectName` 本轮置空待考。它们参与的 35 条边因此同时失去名称腿与文献腿：
   其中 25 条由 B 降为 C、10 条本来就是 C 档，重判后一律不上屏。补出可核的明代／清代方言材料后，
   才可能恢复上屏。
4. **本轮因重划而改标签的记录（已完成）**：`ming-zhejiang`（吴音→杭音）、`ming-nanzhi`
   （南直隶→应天府）、`mingqing-wu`（吴音（吴人）→吴人土音，且由跨地域示意改为五府政区代理）、
   `ming-shandong`（缩为六府，依据由《问奇集》改为《客座赘语》「齊人」）、`qing-zhejiang`（越语→吴音）、
   `qing-jiangsu`（缩为苏松太仓）、`qing-sichuan`（蜀方言→成都言语）、`qing-guangxi`（桂语→桂林正音）、
   `qing-guizhou`（黔方言→黔音）、`qing-hunan`／`qing-hubei`（楚方言→楚音）、`qing-jiangxi`
   （江右方言→江右乡音，依据改引李渔《闲情偶寄》「正音」条）、`qing-chaozhou`（潮语→潮语（福语））。
   相关边的 `名称`／`文献` 两行证据已按新标签重写并重判等级。
5. **第二批重划后的重判（已完成）**：汉／魏晋南北朝隋唐／宋／元四期共 22 条几何（16 条替换 + 6 条新增）
   与 47 条文字改动（6 条 insert + 41 条 update），逐条清单与例外见
   `docs/historical-redraw-han-weijin-song-yuan.md`。本表随之：**新增 3 条边**
   （`han-dongnandanyangkuaiji → donghan-yang-wu`、`song-wu → yuan-wuren`、`song-min → yuan-minhai`，均 B 档上屏）；
   **9 条边等级下调**（`beisong-liangzhe → song-wu` A→B、`beisong-fujian → song-min` A→B、
   `song-wu → yuan-jiangzhe` A→C、`song-zhe → yuan-jiangzhe` B→C、`song-zhe → ming-zhejiang` B→C、
   `song-jiangnan → mingqing-wu` B→C、`song-bei → yuan-zhongshu` B→C、`nanbei-jinan → beisong-fujian` B→C、
   `donghan-jiaozhou → nanbei-nanyuezhi-luling` B→C）；另有 1 条边只改 `decision`
   （`song-jiangnan → ming-nanzhi` 由「仅几何」改回「政区沿革」，等级不变）。**没有删除任何边。**
   几何重算后另有 77 条边只更新了重叠百分比（最大一处是 `nanbei-jinling → ming-nanzhi`
   的前向重叠由 4.12% 变为 97.61%），等级与上屏状态不变；
   `python analysis/build_historical_continuity.py --check` 零漂移告警。
6. **12 条新增「方言名待考」的记录（新增待办）**：`han-guandong`（本批同时改 `kind="unlocated"`，
   `analysis/build_historical_years.py` 的 `LINEAGE` 里对应的 `han-guandong → weijin-beitu` 已删）、
   `weijin-changsha-jun`、`nanbei-lingling-jun`、`nanbei-jinan`、`nanbei-nanyuezhi-luling`、`song-bei`、
   `song-nan`、`song-xibei`、`song-zhe`、`yuan-jiangzhe`、`yuan-yunnan-jinchi`、`yuan-yunnan-moxie`。
   其中 11 条仍是 region，参与的 9 条边重判后一律 C 档不上屏；`han-guandong` 已不是 region，
   源文件里本就没有它的边。连同第 3 条的 16 条，本表涉及的待考方言名共 **28 条**；
   补出可核材料后才可能恢复上屏。
7. **来源与坐标待办（新增待办）**：`song-qin` 所据《方舆胜览》的原文可核，但该书尚未登记为来源，
   正式引用需另立来源键与卷次；慧琳／玄应／可洪三个来源键的 `tripitaka.cbeta.org` 地址本轮核验时全部 404
   （原文改由 CBETA 官方 XML 核到），本轮未改 url；可洪键的 label 仍写「卷次待补」（已核到第二十五册）；
   site 记录 `nanbei-shuijing-duliang` 的坐标与都梁縣（资水，今武冈一带）不合，本轮不动；
   熊忠《古今韵会举要》凡例里的「吴音」本轮未核到，未登记来源。

## 10. 界面接线与文案键

**加载**：`index.html` 里在 `data/historical-periods.js` 之后、`map.js` 之前加一行
`<script src="data/historical-continuity.js"></script>`。

**产物结构**

| 字段 | 类型 | 说明 |
|---|---|---|
| `version` | number | 目前是 `1` |
| `generatedBy` | string | `"analysis/build_historical_continuity.py"` |
| `pairs` | array | **只含上屏的强、中两档边**；每项 `{from, to, kind, grade, overlapFromPct, overlapToPct, note}` |
| `chains` | array | `{ids: string[], grade: "A"\|"B"}`；链的等级取最弱一环 |

`evidence` 与 `decision` 只留在源文件里，产物不带。

**气泡**（`map.js` 的 `historyContent()`）：在原有「承袭」行之后新增 `appendContinuityRow(meta, record)`，
一条边一个 `div.history-lineage`：

- `span.history-lineage-arrow`：写「前身」（它在 `to` 端）或「后继」（它在 `from` 端）；
- `button.history-lineage-link`：`{显示名}（{时期}）`，`dataset.history = 对方 id`，点击 `focusHistory(id)`
  跳到那条记录自己的年代；
- `strong.history-lineage-current`：等级文案（承袭关系强／中）；
- `span`：note。

排序：前身在前，各自按年代序号升序。**复用 `history-lineage*` 样式类，没有新增 CSS 类名、没有改 `styles.css`；
暂不加图例标签。** 现有「承袭」行（`appendLineageRow`）一个字都没动。

**文案键**（`data/site-copy.json` 的 `map` 下，并已在 `server/app/copy_schema.py` 的 `STRING_KEYS` 登记）

| 键 | 文案 |
|---|---|
| `map.continuityLabel` | 承袭关系 |
| `map.continuityGradeStrong` | 承袭关系强 |
| `map.continuityGradeMid` | 承袭关系中 |
| `map.continuityGradeWeak` | 承袭关系弱 |
| `map.continuityPredecessorLabel` | 前身 |
| `map.continuitySuccessorLabel` | 后继 |

## 11. 已知例外与风险

1. **气泡里同时有「承袭」和「承袭关系」两行**。前者是 lineage 链（替换语义），后者是本表（跨时期延续）。
   两行标签只差两个字，读者可能混淆；本任务按要求保留两行、没有改「承袭」行，也没有加图例标签。
   若要区分，最省事的办法是把本表的标签改成「承袭关系（跨时期延续）」之类的说明——需要新增文案键，
   留待拍板。
2. **`han-liangzhou → donghan-liangzhou` 保留为 B 并上屏**，但它在候选报告的假朋友清单里；
   两端建模方式不一致（示意 vs 十郡政区代理），note 已写明，建议先统一建模再复核。
3. **蛮语 `suitang-qianzhong` 是族称但没进强制名单**（见 §6.1 备注）。
4. **历史多边形是手绘概略、允许重叠**（ADR 0005）；重叠百分比只能读作「这两块地大致重合多少」，
   不能单独当作承袭证据——本表的强档一律另有名称或文献依据。
5. **维护漂移**：产物必须由脚本生成、`--check` 纳入验收，不要手工改 `data/historical-continuity.js`；
   改等级只能改源文件 `data/historical-continuity-source.json`。
6. **明清重划后 24 条上屏边降为 C 档不上屏**，其中多数是因为明／清一端方言名置空待考（见 §9.3），
   少数是因为几何档位由「高」掉到「低」（`ming-zhejiang → qing-zhejiang`、
   `ming-nanzhi → qing-jiangsu`、`ming-nanzhi → qing-anhui`）。这是保守口径的结果，不是判定出错；
   补出可核文献后可恢复。
7. **新增 4 条边**（`ming-zhejiang → qing-hangzhou`、`song-min → qing-fujian`、
   `mingqing-wu → qing-zhejiang`、`mingqing-wu → qing-jiangsu`）全部 B 档上屏。其中 3 条几何系政区沿革产物
   （R2 封顶 B），只有 `song-min → qing-fujian` 几何独立；`song-min → qing-fujian` 的清端标签
   「八闽乡音」是省域泛称而非文献明说的方言区名，故不升 A。
   第二批重划后 `song-min` 换成南宋福建路几何，与清福建路同政区（重叠 98.99%／99.43%），
   note 已补「几何系政区沿革」，等级仍是 B；本批新增的 3 条边
   （`han-dongnandanyangkuaiji → donghan-yang-wu`、`song-wu → yuan-wuren`、`song-min → yuan-minhai`）
   同样按 R2 封顶 B，没有一条升 A。
8. **7 条新增清期记录里有 5 条没有承袭边**：`qing-kehua`、`qing-ningshao`、`qing-xinan`、`qing-tianjin`、
   `qing-guangxi-yue`。`qing-kehua` 与 `qing-ningshao` 只有同期的 `qing-guangzhou`／`qing-chaozhou`／
   `qing-zhejiang` 作参照（同年代不能连）；`qing-xinan` 的前身只有同期的 `qing-anhui`；
   `qing-tianjin`、`qing-guangxi-yue` 的候选前身（`ming-beizhi`、`ming-guangxi`）方言名待考，
   `song-guangxi` 又是族称，按保守口径一律不新增。补出文献后再议。
9. **测试期望已随第二批重划同步**：`tests/test_build_historical_continuity.py` 原来写死旧计数
   （154 对、12/103/39、111 条上屏、4 条 B 档族称边），第二批重划后已改为 **161 对、9/80/72、
   上屏 87（强 9、中 78）、lineage 19 条**，18 个用例全部通过（含 `--check`、重算重叠、
   生成器产物比对、口径校验、文案键、界面接线）。文档只记结果，`tests/` 由负责生成器与测试的一方维护。
10. **第二批重划带来的几何特例**：`han-dongnandanyangkuaiji` 与 `donghan-yang-wu` 几何完全同形
   （重叠 100.0%／100.0%），按 R2 判为政区沿革产物、封顶 B，不升 A；
   `song-wu → yuan-wuren` 的前向重叠只有 23.87%（元代四路只是南宋两浙路的一部分），
   靠同名「吴音」与政区沿革关系给 B；`nanbei-jinling → ming-nanzhi` 的前向重叠由 4.12% 跳到 97.61%
   （`nanbei-jinling` 换成丹阳尹几何后几乎整块落在明应天府内），等级与上屏状态未变。
   另有 9 条两端或一端是本批 12 条「方言名待考」记录的边（见 §9.6），重判后一律 C 档不上屏。
