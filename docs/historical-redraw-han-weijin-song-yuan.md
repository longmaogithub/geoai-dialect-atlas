# 汉／魏晋南北朝隋唐／宋／元 方言区重划口径

> 性质：记录第二批（西汉、东汉、魏晋、南北朝、隋唐五代、北宋、南宋、元）区域几何与方言标签的
> **重划口径**，供复核与后续重划复用。
> 本文档只讲口径与例外，不改任何数据文件。
> 配套：`docs/historical-continuity.md`（跨时期承袭表，重划后已逐条重判）、
> `docs/historical-redraw-mingqing.md`（第一批明清重划）。
> 数据：`data/atlas-data.js`（记录）、`data/historical-region-shapes.json`（几何）、
> `data/historical-redraw-units.json`（几何来源登记）、`data/historical-region-counties.json`（现代县清单）、
> `data/historical-record-meta.json`（本批 recordMeta，batch `han-weijin-song-yuan-redraw`）。

## 1. 一句话

这八期原先多按「州郡／路／行省」整块建模，或只是跨地域示意，范围与文献对不上。
本轮按文献把其中 22 条重划到**郡／尹／州／府／军／路一级**的历史政区边界，
并把方言标签改成文献原词；凡是本轮核不实的方言名一律置空待考。
另有 25 条只改文字（几何不动），4 条只做核验、字段无改动。

## 2. 参考年与切片口径

| 时期 | 参考年 | 切片 | 用法 |
|---|---|---|---|
| 西汉 | **Y-0100** | 历史政区边界图层 Y-0100 府州切片 | 逐条按郡／国取并集 |
| 东汉 | **Y0100** | 历史政区边界图层 Y0100 府州切片 | 逐条按郡取并集 |
| 魏晋 | **Y0250** | 历史政区边界图层 Y0250 府州切片 | 逐条按郡取并集 |
| 南北朝 | **Y0500** | 历史政区边界图层 Y0500 府州切片 | 逐条按郡／尹取并集 |
| 隋唐五代 | **Y0700** | 历史政区边界图层 Y0700 府州切片 | 逐条按州取并集 |
| 北宋 | **Y1050** | 历史政区边界图层 Y1050 府州切片 | 逐条按府／州／军取并集 |
| 南宋 | **Y1200** | 历史政区边界图层 Y1200 府州切片 | 逐条按府／州／军取并集 |
| 元 | **Y1290** | 历史政区边界图层 Y1290 府州切片 | 逐条按路／州取并集 |

- 本批**一律用府州切片**，没有用到 1911 县级切片（那是第一批明清 3 条整区拆分才用的）。
- 参考年一律写四位零填充：`Y-0100`／`Y0100`／`Y0250`／`Y0500`／`Y0700`／`Y1050`／`Y1200`／`Y1290`。
- 几何一律取切片按单元名匹配后的并集；单元清单登记在 `data/historical-redraw-units.json`，
  每条记录列出用到的单元名、层级、参考年与切片。
- 几何配方与第一批一致：unary_union → 公里平面 → **取面积最大的单个部件** → 简化 →
  ≤200 顶点扁平单环、不闭合；现代县选择用**完整并集**（县质心被覆盖，或被覆盖面积占比 ≥ 0.35），
  不是用环。
- 元代 6 条记录仍挂在 `eras[id=song]`（仓库没有元代 era），本轮**不新增 era**。

## 3. 重划条数

本轮写库 **47 条文字改动（6 条 insert + 41 条 update）**，其中 **22 条带几何**
（16 条替换 + 6 条新增）；另有 **4 条纯核验、无字段改动**。

| 类别 | 条数 | 记录 |
|---|---|---|
| 几何新增（insert） | 6 | `han-dongnandanyangkuaiji`、`han-xutusiqi`、`han-yuanxiangzhinan`、`weijin-changsha-jun`、`nanbei-lingling-jun`、`suitang-jiangnan` |
| 几何替换（update） | 16 | `donghan-yang-wu`、`donghan-jing-jiangxiang`、`nanbei-jiangzhou`、`nanbei-jinling`、`beisong-jiangnan`、`song-jiangnan`、`song-wu`、`song-min`、`nansong-jinghu`、`nansong-guangdong`、`yuan-jiangzhe`、`yuan-minhai`、`yuan-wuren`、`yuan-yunnan-bairen`、`yuan-yunnan-jinchi`、`yuan-yunnan-moxie` |
| 只改文字（几何不动） | 25 | 西汉 keep 11 条（见 §4.3）+ `han-guandong`、`donghan-xu`、`donghan-liangzhou`、`weijin-wuchu`、`nanbei-nanyuezhi-luling`、`nanbei-jinan`、`song-qin`、`song-bei`、`song-nan`、`song-zhe`、`song-xibei`、`beisong-liangzhe`、`beisong-fujian`、`nansong-zhongyuan` |
| 纯核验跳过 | 4 | `weijin-yanzhao`、`weijin-qinlong`、`weijin-liangyi`、`song-hang` |

其他计数：

| 项 | 数量 |
|---|---|
| 新登记来源 | 5（`nanshi-47`、`song-qingxiang-6`、`song-zhuzi-138`、`suitang-jiutangshu-40`、`yuan-yuanshi-61`）；`sources` 由 264 增至 269 |
| 改 label／url 的既有来源 | 3（`shuijing-38` label「湘水」→「資水」；`song-yunlu` label「卷四」→「卷三」；`song-jilei-xia` url 改为古腾堡 eBook #27398） |
| 方言名置空待考 | 12（10 条 update + 2 条 insert） |
| `kind` 变更 | 4（`han-guandong` region→unlocated；`yuan-minhai`／`yuan-wuren`／`yuan-yunnan-jinchi` unlocated→region） |
| `name` 变更 | 5（`nanbei-jiangzhou`、`nanbei-jinling`、`song-jiangnan`、`song-min`、`song-wu`） |
| `precision` 变更 | 9 |
| region 记录数 | 165 → **173** |
| 记录总数 | 423 → **429** |
| `historical-dates.json` | 未新增 date 串（用到的 4 个仓库已有）；`scope.mapRecords` 423 → **429**，`stats.byPrecisionRecords423` → `byPrecisionRecords429`，4 个 date entry 的 `recordCount` 各 +3／+1／+1／+1 |
| `historical-region-counties.json` | 104 → **118** 条（新增 14、替换 8） |
| `historical-redraw-units.json` | 26 → **48** 条（本批新增 22） |
| `historical-record-meta.json` | 新增 batch `han-weijin-song-yuan-redraw`（expected 47／actual 47；其中 6 条已有旧 recordMeta，以 redraw 子对象追加，`counts.byBatch` 记 41） |

## 4. 逐条清单

### 4.1 几何新增（6 条）

| 记录 | 名称 | 时期 | 切片与历史单元 | 现代县 | 方言名 | 来源 |
|---|---|---|---|---|---|---|
| `han-dongnandanyangkuaiji` | 东南丹阳会稽之间 | 西汉 | 历史政区边界图层 Y-0100 府州切片：丹阳郡、会稽郡（2 单元；会稽郡面层含福建，本轮不计入，见 §7.1） | 167（浙江 87、江苏 37、安徽 26、上海 15、江西 2；福建 80 已剔除） | 丹阳会稽方言 | `fangyan-9` |
| `han-xutusiqi` | 徐土邳圻之间 | 西汉 | 历史政区边界图层 Y-0100 府州切片：东海郡、临淮郡、泗水国、楚国（4 单元；下邳县由临淮郡覆盖，未另加几何） | 57（江苏 39、山东 14、安徽 4） | 徐土邳圻方言 | `fangyan-4`、`guopu` |
| `han-yuanxiangzhinan` | 沅湘之南 | 西汉 | 历史政区边界图层 Y-0100 府州切片：武陵郡、长沙国、零陵郡（3 单元；牂柯郡面层缺，未计入） | 156（湖南 111、贵州 21、湖北 12、江西 6、广西 5、重庆 1） | 沅湘之南方言 | `fangyan-3`、`guopu` |
| `weijin-changsha-jun` | 长沙郡 | 魏晋 | 历史政区边界图层 Y0250 府州切片：长沙郡（1 单元） | 58（湖南 48、江西 6、湖北 4） | **置空待考** | `fangyan-3`、`guopu` |
| `nanbei-lingling-jun` | 零陵郡 | 南北朝 | 历史政区边界图层 Y0500 府州切片：零陵郡（1 单元） | 9（湖南 5、广西 4） | **置空待考** | `shuijing-38`、`songshu-37` |
| `suitang-jiangnan` | 江南东道·吴音 | 隋唐五代 | 历史政区边界图层 Y0700 府州切片：润州、常州、苏州、湖州、杭州、越州、台州、婺州、衢州、睦州、歙州、宣州、括州、温州（14 州；池州面层缺，未计入，units 登记 15 条） | 166（浙江 87、江苏 36、安徽 26、上海 15、江西 2） | 吴音（江南音） | `suitang-huilin-yinyi-12`／`-79`／`-7`、`suitang-xuanying-yinyi-64`／`-71`／`-44`／`-31`、`suitang-kehong-suihanlu`、`suitang-lingbiao-3`、`suitang-jiutangshu-40` |

### 4.2 几何替换（16 条）

| 记录 | 名称 | 时期 | 切片与历史单元 | 现代县 | 方言名 | 来源 |
|---|---|---|---|---|---|---|
| `donghan-yang-wu` | 扬州·吴会 | 东汉 | 历史政区边界图层 Y0100 府州切片：丹阳郡、会稽郡（2 单元；吴郡、吴县面层缺，100 年尚未分置，未计入；会稽郡面层含福建，本轮不计入，见 §7.1） | 167（浙江 87、江苏 37、安徽 26、上海 15、江西 2；福建 80 已剔除） | 吴方言 → **吴音** | `houhanshu-112`、`shiming-7`、`shuowen-3`／`-4`／`-5`／`-9`／`-13` |
| `donghan-jing-jiangxiang` | 荆州·江湘 | 东汉 | 历史政区边界图层 Y0100 府州切片：武陵郡、长沙郡、零陵郡、桂阳郡（4 单元） | 176（湖南 118、广东 15、贵州 21、湖北 10、江西 6、广西 5、重庆 1） | 南楚方言 → **南楚音** | `houhanshu-112`、`shuowen-2`／`-4`／`-5`／`-9`／`-12` |
| `nanbei-jiangzhou` | 江州·江西（豫章郡） | 南北朝 | 历史政区边界图层 Y0500 府州切片：豫章郡（1 单元） | 24（江西 24） | 傒语（不变） | `songshu-36`、`yanshi-2`、`songshu-35`、`nanshi-47`（新） |
| `nanbei-jinling` | 金陵（丹阳尹·建康） | 南北朝 | 历史政区边界图层 Y0500 府州切片：丹阳尹（1 单元） | 11（江苏 11） | 金陵音（不变） | `yan`、`yanshi-7`、`songshu-35`、`songshu-37` |
| `beisong-jiangnan` | 江南路 | 北宋 | 历史政区边界图层 Y1050 府州切片：江宁府、宣州、歙州、江州、池州、饶州、信州、太平州、南康军、广德军、洪州、虔州、吉州、袁州、抚州、筠州、兴国军、南安军、临江军、建昌军（20 单元） | 145（江西 100、安徽 26、江苏 11、湖北 8） | 吴音（江南）（不变） | `songshi-88`、`song-pingzhou-2` |
| `song-jiangnan` | 江南东路（江南） | 南宋 | 历史政区边界图层 Y1200 府州切片：建康府、宁国府、徽州、池州、饶州、信州、太平州、南康军、广德军（9 单元） | 61（安徽 26、江西 24、江苏 11） | 吴音（江东）（不变） | `song-jilei-xia`、`songshi-88` |
| `song-wu` | 两浙路（吴地） | 南宋 | 历史政区边界图层 Y1200 府州切片：临安府、平江府、镇江府、嘉兴府、湖州、常州、严州、江阴军、绍兴府、庆元府、温州、婺州、台州、衢州、处州（15 单元） | 128（浙江 87、江苏 26、上海 15） | 吴音（不变） | `lu`、`song-laoxuean-6`、`songshi-88` |
| `song-min` | 福建路（闽） | 南宋 | 历史政区边界图层 Y1200 府州切片：福州、建宁府、泉州、南剑州、漳州、汀州、邵武军、兴化军（8 单元） | 84（福建 84） | 闽音（不变） | `song-laoxuean-6`、`song-laoxuean-8`、`songshi-89` |
| `nansong-jinghu` | 荆湖路 | 南宋 | 历史政区边界图层 Y1200 府州切片：江陵府、常德府、德安府、鄂州、岳州、归州、峡州、复州、澧州、辰州、沅州、靖州、汉阳军、荆门军、潭州、衡州、道州、永州、邵州、郴州、武冈军、桂阳军（22 单元计入；茶陵军由衡州覆盖；寿昌军、全州面层缺，未计入；units 登记 25 条） | 181（湖南 118、湖北 59、贵州 4） | 湖湘方言（不变） | `song-lingwai-4`、`song-laoxuean-6`、`songshi-88` |
| `nansong-guangdong` | 广南东路 | 南宋 | 历史政区边界图层 Y1200 府州切片：肇庆府、德庆府、英德府、广州、韶州、循州、潮州、连州、封州、新州、南恩州、梅州、南雄州、惠州（14 单元） | 112（广东 111、湖南宜章 1） | 广中方言（不变） | `songshi-90`、`song-zhuzi-138`（新） |
| `yuan-jiangzhe` | 江浙等处行中书省 | 元 | 历史政区边界图层 Y1290 府州切片：杭州路、湖州路、嘉兴路、平江路、常州路、镇江路、建德路、庆元路、衢州路、婺州路、绍兴路、温州路、台州路、处州路、宁国路、徽州路、饶州路、建康路、太平路、池州路、信州路、广德路、铅山州、江阴路（24 单元） | 184（浙江 87、江苏 37、安徽 26、江西 19、上海 15） | 吴音 → **置空待考**（「吴音」移到 `yuan-wuren`） | `yuan-yuanshi-62` |
| `yuan-minhai` | 闽、海 | 元（泰定甲子 1324） | 历史政区边界图层 Y1290 府州切片：福州路、建宁路、泉州路、兴化路、邵武路、南剑路、汀州路、漳州路（8 路） | 84（福建 84） | 无 → **闽海之音** | `yuan-zhongyuan-yinyun-qili`、`yuan-yuanshi-62` |
| `yuan-wuren` | 吴 | 元（十四世纪前期） | 历史政区边界图层 Y1290 府州切片：平江路、嘉兴路、湖州路、杭州路（4 路） | 42（浙江 19、上海 15、江苏 8） | 无 → **吴音** | `yuan-zhongyuan-yinyun-yuji` |
| `yuan-yunnan-bairen` | 中庆、威楚、大理、永昌 | 元 | 历史政区边界图层 Y1290 府州切片：中庆路、威楚路、大理路（3 路；永昌府面层缺，其境已在大理路面层内，未另加几何） | 31（云南 31） | 白人语（不变，有《云南志略》七则词条） | `yuan-yunnan-zhilue`、`yuan-yuanshi-61`（新） |
| `yuan-yunnan-jinchi` | 金齿 | 元 | 历史政区边界图层 Y1290 府州切片：平缅路、麓川路、柔远路、茫施路、镇康路、镇西路（6 路） | 8（云南 8） | 原无 → **置空待考** | `yuan-yunnan-zhilue`、`yuan-yuanshi-61`（新） |
| `yuan-yunnan-moxie` | 末些蛮 | 元 | 历史政区边界图层 Y1290 府州切片：丽江路（1 路） | 10（云南 10） | 末些语 → **置空待考** | `yuan-yunnan-zhilue`、`yuan-yuanshi-61`（新） |

### 4.3 只改文字（25 条，几何一律不动）

| 记录 | 名称 | 时期 | 改了什么 | 来源变化 |
|---|---|---|---|---|
| `han-qinjin` | 秦晋之间 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-dongqi` | 东齐海岱 | 西汉 | `basis`、`dialectNameBasis` | +`fangyan-3`、`fangyan-10`、`guopu` |
| `han-zhaowei` | 赵魏之间 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-liangyi` | 梁益之间 | 西汉 | `basis`、`dialectNameBasis` | +`fangyan-5`、`fangyan-12` |
| `han-wuyang` | 吴扬之间 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-nanchu` | 南楚 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-xiangtan` | 湘潭之原、荆之南鄙 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-songlu` | 宋鲁之间 | 西汉 | `basis`、`dialectNameBasis` | +`fangyan-3` |
| `han-qilu` | 齐鲁之间 | 西汉 | `basis`、`dialectNameBasis` | +`fangyan-3` |
| `han-jingyang` | 荆扬之间 | 西汉 | `basis`、`dialectNameBasis` | — |
| `han-sanfu` | 三辅 | 西汉 | `basis`、`dialectName`（关西方言 → 关西方言（三辅））、`dialectNameBasis` | +`fangyan-1`、`guopu` |
| `han-guandong` | 自关而东 | 西汉 | `kind` region→**unlocated**、`coordinates` 移除、`precision` 跨地域示意→范围待考、`dialectName` 置空、`basis`、`dialectNameBasis` | +`fangyan-1` |
| `donghan-xu` | 徐州 | 东汉 | `basis` | +`shiming-3`、`shuowen-12`、`shuowen-13` |
| `donghan-liangzhou` | 凉州 | 东汉 | `basis`、`dialectNameBasis` | — |
| `weijin-wuchu` | 吴楚 | 隋唐五代 | `basis` | +`suitang-huilin-yinyi-1`、`suitang-huilin-yinyi-7` |
| `nanbei-nanyuezhi-luling` | 南越「鹿角」 | 南北朝 | `dialectName` 置空、`dialectNameBasis`、`basis` | +`songshu-38` |
| `nanbei-jinan` | 晋安·建安（闽） | 南北朝 | `dialectName` 置空、`dialectNameBasis`、`basis` | — |
| `song-qin` | 秦地 | 南宋 | `basis`、`dialectNameBasis`（《方舆胜览》一条改写为「待核」） | — |
| `song-bei` | 北人 | 南宋 | `dialectName` 置空、`dialectNameBasis`、`basis` | +`song-laoxuean-6` |
| `song-nan` | 南人 | 南宋 | `dialectName` 置空、`dialectNameBasis`、`basis` | +`song-laoxuean-6` |
| `song-zhe` | 浙人 | 南宋 | `dialectName` 置空、`dialectNameBasis`、`basis` | — |
| `song-xibei` | 西北 | 南宋 | `dialectName` 置空、`dialectNameBasis`、`basis` | — |
| `beisong-liangzhe` | 两浙路 | 北宋 | `basis`、`dialectNameBasis` | — |
| `beisong-fujian` | 福建路 | 北宋 | `basis`、`dialectNameBasis` | +`song-qingxiang-6`（新） |
| `nansong-zhongyuan` | 中原·洛阳 | 南宋 | `basis`、`dialectNameBasis` | — |

### 4.4 纯核验跳过（4 条）

`weijin-yanzhao`（燕赵）、`weijin-qinlong`（秦陇）、`weijin-liangyi`（梁益）、`song-hang`（钱塘一带）：
本轮只核验《切韵序》／《老学庵笔记》／《渑水燕谈录》原文，**字段无任何改动**，不写 recordMeta。

## 5. 12 条方言名置空待考

以下 12 条记录本轮**未能核实**其方言名，`dialectName` 一律置空、`dialectNameBasis` 写明待考原因。
除 `han-guandong` 外，记录本身仍是 `kind="region"`，范围照旧参与地图绘制与承袭判定。

| 时期 | 记录 | 原拟名 | 置空原因 |
|---|---|---|---|
| 西汉 | `han-guandong` | 关东方言 | 「自关而东」是《方言》的**上位方位限定**而非方言区名（《方言》自己再细分为河济、赵魏、周洛韩魏、周郑四段）；本批同时改 `kind="unlocated"` |
| 魏晋 | `weijin-changsha-jun` | （新增，无原值） | 郭璞注只给单条词形「今長沙人呼野蘓為𦵯」，未给分区专名 |
| 南北朝 | `nanbei-lingling-jun` | （新增，无原值） | 《水经注》只记「俗謂蘭爲都梁」，未给分区专名 |
| 南北朝 | `nanbei-nanyuezhi-luling` | 南越方言 | 沈怀远《南越志》只记「南越謂之鹿角」，未给分区专名；原值出自现代学术框架（九大方言区之一），非南北朝文献原词 |
| 南北朝 | `nanbei-jinan` | 东瓯方言 | 本轮核实的南北朝文献中无闽地方言材料，仅有政区代理；原值出自西汉《方言》「東甌之間」的推断 |
| 南宋 | `song-bei` | 北语 | 「北人」是人群称，非方言名；原 basis 所引「南人入京师效『北语』」未核到原文已删去，赵彦卫《云麓漫钞》卷三一条已核到 |
| 南宋 | `song-nan` | 南音 | 「南人」是人群称，非方言名；周去非「杂以南音」、陆游「其语南音」两语未核到原文已删去 |
| 南宋 | `song-zhe` | 浙音 | 「浙人」是人群称，非方言名；陈鹄《耆旧续闻》「亦多浙音」未核到原文已删去，庄绰《鸡肋编》卷下一条已核到 |
| 南宋 | `song-xibei` | 西北方言 | 「西北」是方位泛称，非方言名 |
| 元 | `yuan-jiangzhe` | 吴音 | 原「吴音」依虞集《中原音韵序》移到 `yuan-wuren`；本条是行省级政区代理，元代文献无江浙方言记载 |
| 元 | `yuan-yunnan-jinchi` | （原无） | 李京《云南志略》诸夷风俗只给「金齒蠻」等族称与「白夷」泛称，未记语词 |
| 元 | `yuan-yunnan-moxie` | 末些语 | 李京《云南志略》只记族称与地域，《元史》卷六十一亦只作「昔麼蠻、些蠻居之」，无方言名可据 |

对承袭表的影响见 `docs/historical-continuity.md` §9.6：其中 11 条仍是 region，参与的 9 条边
重判后一律 C 档不上屏；`han-guandong` 已不是 region，源文件里本就没有它的边。

## 6. 几何来源登记与现代县清单

- **几何来源登记**：`data/historical-redraw-units.json`，按记录 id 列出本轮用到的每个单元
  `{name, level, year, slice, note}`。本批 `note` 区分四种取法：
  「提案 historicalUnits，按 NAME_CH 匹配（命中 1 个县级单元）」、「按治所点落面（距面 0.0000°）匹配」
  （`beisong-jiangnan` 的歙州、`song-wu` 的湖州与温州）、「由 X 覆盖（改名／重出），未额外加几何」
  （下邳县由临淮郡覆盖、茶陵军由衡州覆盖）、「面层缺 X，未计入」（牂柯郡、吴郡、吴县、池州、
  寿昌军、全州、永昌府）。
- **现代县清单**：`data/historical-region-counties.json`，按记录 id 列出该记录几何映射到的现代县级单元
  （104 → 118 条，现为 123 条）。现代县清单只用于核对「这块地今天大致是哪里」，**不参与历史范围本身的定义**。
- 两份文件与 `data/historical-region-shapes.json` 的几何一一对应；改几何必须同步改这三处。
- 记录级元数据写在 `data/historical-record-meta.json` 的 `han-weijin-song-yuan-redraw` 批。

## 7. 已知重叠与例外

1. **会稽郡面层含福建，本轮已剔除（2026-12-18）**。`han-dongnandanyangkuaiji` 与 `donghan-yang-wu` 原按面层
   取 247 个现代县，其中福建省占 80 个（东冶、候官）。本轮复核文献标签后剔除这 80 县：两条的依据
   （《说文》「吴人」与「越人」对举、越人标签、《方言》「东瓯之间」）只支持丹阳、会稽一带，不支持福建；
   **county list 优先于历史政区面层**，面层仍作参考、单元登记不变。现代县清单由 247 降为 167
   （浙江 87、江苏 37、安徽 26、上海 15、江西 2），环由 `analysis/make_countylist_ring.py --from-list` 重算
   （11 顶点，质心凸包），`data/historical-redraw-units.json` 两条的会稽郡 `note` 已写明「本轮不计入」。
2. **`han-dongnandanyangkuaiji` 与 `donghan-yang-wu` 几何完全同形**。会稽郡在 Y-0100 与 Y0100 两个切片里
   是同一要素，吴郡在 100 年尚未分置，两条落地区逐点相同（收窄后环 11 顶点、现代县 167 个仍逐条相同）。
   两条都保留（分属西汉／东汉，证据不同），承袭表按 R2 封顶 B，见 `docs/historical-continuity.md` §11.10。
3. **沅湘之南含贵州 21 县、荆州·江湘含广东 15 县**。武陵郡、零陵郡面层伸入黔东（另含重庆 1 县），
   桂阳郡面层含粤北；均按面层原样计入。「收窄」只落实在剔除牂柯郡这一个单元上。
4. **11 条西汉 keep 条目无几何可落地**。Y-0100 府州面层只有 18 个要素、Y0100 只有 16 个要素，
   秦晋、东齐海岱、赵魏、梁益、吴扬、南楚、湘潭、宋鲁、齐鲁、荆扬、三辅这 11 条本轮**不动几何**，
   仍是跨地域示意，`basis` 一律写「定位参考…（仅作定位参考，本轮未按政区落地；历史政区面层缺 …）」，
   全表无「政区代理：」字样。
5. **元代三条外环丢弃比例**。外环只取面积最大的单个部件，丢弃的是岛屿与飞地：
   `yuan-minhai` 历史并集 121,731 km²／14 部件 → 环 120,674 km²（**99.1%**，194 顶点，简化容差 5.0 km）；
   `yuan-jiangzhe` 199,975 km²／35 部件 → 环 197,604 km²（**98.8%**，134 顶点，5.0 km）；
   `yuan-wuren` 29,323 km²／3 部件 → 环 29,309 km²（**99.95%**，142 顶点，1.0 km）。
   另：丹阳郡＋会稽郡并集 286,252.5 km²／48 部件 → 环 282,653.5 km²（约 98.7%，172 顶点，8.0 km）。
   现代县选择用的是完整并集，不是环。（这条面层环是收窄前的旧几何；收窄后两条改用 county list 的
   11 顶点凸包环，见 §7.1。）
6. **省外溢出县（仅质心入选，照配方保留）**：`nansong-guangdong` 的湖南宜章县（面积占比 1.41%）、
   `nansong-jinghu` 的贵州玉屏（29.85%）、黎平（28.61%）；另有天柱（99.73%）、锦屏（68.31%）
   面积占比达标入选。不改 `counties.json`，不为个别县破配方。
7. **面层缺单元，未计入几何**：牂柯郡（西汉）、吴郡与吴县（东汉 100 年未分置）、池州（700 年无此州，
   其地属宣州）、寿昌军与全州（南宋）、永昌府（元，其境已在大理路面层内）、华亭县（松江府倚郭，
   元代面层缺，故 `yuan-wuren`／`yuan-jiangzhe` 都不含松江府）。
8. **切片登记名与史书用名有差异**，units `note` 已逐条注明：延平路→南剑路、集庆路→建康路、
   江阴州→江阴路（以上元）；徽州→歙州（北宋）、安吉州→湖州、瑞安府→温州（以上南宋）。
9. **`nanbei-lingling-jun` 的零陵郡几何跨湘桂**：9 个现代县里湖南 5、广西 4；环顶点数 200，已到上限。
10. **`han-guandong` 改 `kind="unlocated"`**：「自关而东」是《方言》的上位方位限定、不是一个可落到
    历史政区单元的方言区，故移除 `coordinates`、`precision` 改「范围待考」、方言名置空。
    改后它不再是 region，`analysis/build_historical_years.py` 的 `LINEAGE` 里
    `han-guandong → weijin-beitu` 一对已删（否则生成器对 `kind != region` 直接 `SourceError`），
    lineage 由 20 条减为 19 条。
11. **`nansong-jinghu` 计划 25 单元、命中 22**：茶陵军由衡州覆盖，寿昌军、全州面层缺。
    `suitang-jiangnan` 计划 15 州、命中 14（池州缺）。
12. **市域残差单元按质心入选**：东莞市（0.9844）、中山市（0.9199）、孝感市（0.9986）、
    南平市（0.9987）；`yuan-minhai` 的现代县清单里含 1 个地级单元 `c:福建省:南平市:南平市`。
13. **`nanbei-jinan` 的 `basis` 保留「政区代理」措辞**：它既有的 84 县几何本就是按政区落地的省域近似，
    改成「本轮未按政区落地」会与既有几何矛盾；`donghan-liangzhou` 同理，不写「本轮未按政区落地」。
14. **`donghan-jing-jiangxiang` 不改名**：现名即政区身份，改成「荆州·江湘（南楚）」会与
    `donghan-nanchu` 形似重复，且该记录 `placeId` 为空、无词表联动。
15. **`suitang-jiangnan` 改名「江南东道·吴音」**：与既有 `weijin-jiangnan`（江南）同名会混淆；
    14 州正是江南东道。`dialectNameBasis` 已注明慧琳「吳音」有时指《切韵》反切音，
    图上宜标「音义书所记音注」。
16. **`nanbei-jiangling` 的政区代理已收窄到江北诸郡（146 → 46 县）**。原清单按《宋书·州郡志》刘宋荆州全境取郡，
   把洞庭湖以南及武陵诸郡（长沙、衡阳、湘东、零陵、桂阳、邵陵、沅陵、武陵）对应的今湖南 100 县一并计入，
   而《颜氏家训·音辞》只举「江陵」一地，本条 `basis` 的「已知缺口」自己也说「只给出江陵一点」。
   本轮剔除这 100 县，保留南郡、襄阳、南阳、顺阳、新野、竟陵诸郡对应的今湖北 33 县 + 河南 13 县，共 46 县。
   环用 `analysis/make_countylist_ring.py nanbei-jiangling --from-list data/historical-region-counties.json`
   重算（9 顶点；环面积 91,100.7 km²，46 县面积和 85,986.9 km²）并贴回 `data/atlas-data.js`。
   已知缺口：**仍宽于南郡**——仓库没有南郡面层，本条不是精确到江陵郡；郡与今县的对应沿用原清单的映射，
   本轮未据《宋书·州郡志》重新逐郡核对。
17. **荆湖路两条（`beisong-jinghu`、`nansong-jinghu`）原文核对后不收窄**。逐字核对（2026-12-18）：
   沈括《夢溪筆談》卷三「《楚詞·招魂》尾句皆曰「些」，〈蘇個反〉今夔、峽、湖、湘及南、北江獠人，凡禁咒句尾皆稱「些」。此乃楚人舊俗，即梵語「薩嚩訶」也。」、
   周去非《嶺外代答》（四庫全書本）卷四「方言」条「至城郭居民語乃平易自福建湖湘皆不及也」（四庫全書本无标点）、
   朱彧《萍洲可談》卷二「閩、浙人食蛙，湖湘人食蛤蚧，大蛙也」——三条都只把「湖、湘／湖湘」当作并列的地域标签，
   没有一处给出边界，也没有一处把它限定在洞庭湖与湘水流域，**没有文献依据**把这两条收窄到湖南，
   两条仍按荆湖南路、荆湖北路全境代理（`nansong-jinghu` 另见 §4.2、§7.11）。
   另需注意《夢溪筆談》该条说的是**禁咒句尾**语助，不是日常句尾语助。
   《老學庵筆記》卷六全卷没有出现「湖湘」或「湘」字样（只有湖州、鏡湖、賀家湖），
   只能作通论性旁证，不能作为湖湘范围的依据。

18. **元、明两代同样不按湘鄂收窄或拆分（2026-12-18 补核）**。第 17 条只核了宋代；本轮另核元、明两代
   能取得的原始文献，没有一条能在方言或语音上区分湖北侧与湖南侧：
   - 《大明一统志》卷五十九（湖广布政司）只记建置沿革与风俗通语，不分楚之南北；
   - 《明史》卷七十五〈職官志二〉记湖广按察司分武昌、荆南、湖南、湖北四道——只证明**分道建置**已有，
     不是方言分区；
   - 《明史》卷四十四〈地理志五〉湖广布政司条同样只记府县沿革；
   - 《宋史》卷八十八〈地理志四〉荆湖北路／荆湖南路并列，只证明两路并列，不给方言边界。
   - 张位《問奇集》「各地乡音」条的原文本轮**未能核到**；二手转述称其以「二楚」为一个乡音单位，
     若属实则反对拆分。本轮既不据它立论，也不据它拆分。
   结论：`beisong-jinghu`、`nansong-jinghu`、`yuan-huguang`、`ming-huguang` 四条**一律维持现状**，
   不收窄、不拆分。重叠是文献本身撑不住，不是本轮遗漏；不得靠固定轮廓或平均边界制造表面连续。

## 8. 对承袭表的影响

重划改变了 `data/historical-region-shapes.json` 的几何，承袭表的重叠百分比随之全部重算，
并按 R1–R5 逐条重判。详见 `docs/historical-continuity.md`：

- 源文件由 158 对增至 **161 对**（54 条链 → **56 条链**），上屏边由 91 条降为 **87 条**（强 12→9、中 79→78）。
- 产物里的链由 45 条减为 **44 条**；整条落空的源链由 9 条增至 **12 条**。
- **新增 3 条边**（均 B 档上屏）：`han-dongnandanyangkuaiji → donghan-yang-wu`、`song-wu → yuan-wuren`、
  `song-min → yuan-minhai`。
- **9 条边等级下调**：`beisong-liangzhe → song-wu` A→B、`beisong-fujian → song-min` A→B、
  `song-wu → yuan-jiangzhe` A→C、`song-zhe → yuan-jiangzhe` B→C、`song-zhe → ming-zhejiang` B→C、
  `song-jiangnan → mingqing-wu` B→C、`song-bei → yuan-zhongshu` B→C、
  `nanbei-jinan → beisong-fujian` B→C、`donghan-jiaozhou → nanbei-nanyuezhi-luling` B→C。
- 另有 1 条边只改 `decision`（`song-jiangnan → ming-nanzhi` 由「仅几何」改回「政区沿革」）。
  **没有删除任何边。**
- 几何重算后另有 77 条边只更新了重叠百分比，等级与上屏状态不变；
  `python analysis/build_historical_continuity.py --check` 零漂移告警。
- 不上屏四类的条数随之变为：政区沿革 43、仅几何 21、族称 9、同名异实 1。

## 9. 仍待办

1. **12 条方言名待考**（见 §5）：补出可核材料后才能恢复标签与上屏。
2. **`song-qin` 的《方舆胜览》来源键待补**：均州风俗「民多秦音」、沔州题咏「人已作秦音」原文可核，
   但该书未登记为来源，正式引用需另立来源键与卷次；本轮维持「待核」写法。
3. **CBETA 来源 url 全部 404**：慧琳／玄应／可洪各键登记的 `tripitaka.cbeta.org` 地址本轮核验时全部 404，
   原文改由 CBETA 官方 XML 核到（卷次均已确认），本轮未改 url；可洪键的 label 仍写「卷次待补」
   （已核到第二十五册）。
4. **`nanbei-shuijing-duliang` 的 site 坐标待复核**：都梁縣在资水（今湖南武冈一带），
   而该 site 坐标在永州零陵区（26.2103, 111.6126），两者不合；本轮不动。
5. **熊忠《古今韵会举要》凡例「吴音」未核**：本轮不登记来源，`yuan-wuren` 的 `dialectNameBasis`
   保留「原文本轮未核，不作依据」的字样。
6. **会稽郡面层含福建**（见 §7.1）：**已拍板并落实（2026-12-18）**——剔除福建 80 县，两条降为 167 县、
   环重算为 11 顶点；不再是待办。
7. **11 条西汉 keep 条目无几何可落地**（见 §7.4）：若日后按政区重算，须改用点层或人工指定单元。
8. **元代三条外环丢弃**（见 §7.5）：`yuan-minhai` 已到 194 顶点，若要更细的外环需放宽 200 顶点上限。
9. **华亭县（松江府倚郭）面层缺**：`yuan-wuren`／`yuan-jiangzhe` 因此不含松江府。
10. **`song-bei` 的 `dialectNameBasis` 留有一句过期说明**：仍写「仓库 sources 登记为「卷四」，标签须更正」，
    而 `song-yunlu` 的 label 本批已改为卷三，该句待清理。
11. **`wang` 来源 url 核对时已是「錄」**（`https://zh.wikisource.org/wiki/澠水燕談錄/卷九`），
    本批未作改动。
12. **隋唐「河北」`suitang-hebei`** 仍按河东诸郡政区代理，实为山西全境，与南北朝 `weijin-hebei`
    同名异实，本轮未动（见 `docs/historical-continuity.md` §9.2）。
13. **`data/historical-region-shapes.json` 的 `nanbei-jiangling` 条目已重算（2026-12-18）**。该条目在
    `weijin-countylist` 组，现为 `counties 46`、`areaKm2 86,408.2`、`rawRingAreaKm2 91,100.7`、
    438 顶点，与收窄后的 `data/historical-region-counties.json`（46 县）和 `data/atlas-data.js` 环一致。
    同批重跑的产物：`data/historical-lexicon-points.json`（406 个点）、`data/historical-comparison.json`
    （178 条区域、447 条特征）、`data/historical-continuity-source.json`（23 对重叠按重算值回写，见
    `docs/historical-continuity.md` §2.6）与 `data/historical-continuity.js`、`data/dialect-areas-checks.json`、
    `data/dialect-reconstruction.json`（地区-年代范围 158→159）。`data/historical-region-shapes.json` 全量重跑后
    178 个区域、2.67 MB，体积预算 2.5 MB 的阶梯已用尽仍超，脚本照写并打印警告（未改预算）。
14. **2026-12-19 江苏三期补全后全量重跑**（分支 `feat/jiangsu-fill`，未提交、未推送）。新增 21 条江苏政区代理记录（清单 `data/jiangsu-fuzhou.json`）：`data/atlas-data.js` 由 434 条增至 455 条，`kind="region"` 由 178 条增至 199 条。
    `data/historical-region-shapes.json` 全量重跑后 **199 个区域、2,874,364 字节（2.74 MB）**，体积预算 2.5 MB 的阶梯已用尽仍超，
    脚本照写并打印警告（未改预算）。同批重跑的产物：`data/historical-lexicon-points.json`（406 个点）、
    `data/feature-evidence.json`（455 条记录、771 条观察）、`data/dialect-reconstruction.json`（地区-年代范围 159→165、
    城邑记载点 200、范围待考 55）、`data/historical-comparison.json`（199 条区域、30 个主题、65 个轮廓、452 条特征）、
    `data/historical-continuity.js`（161 对、上屏 87、链 44，字节数与旧产物相同）、`data/dialect-areas.json`、
    `data/dialect-evolution.json`（不上图 298 行）、`data/dialect-model-ui.json`（标点 47／留白 58／不上图 173／评音 50）、
    `data/historical-modern-links.js`（199 条，A 4／B 93／C 102）与 `data/dialect-areas-checks.json`（遮书 116 本，
    出现「区」=False、出现延续／分化=False、判定翻转 0 本）。
    同批还重跑了 `output/historical-inference.json`（199 条记录，未覆盖方言区仍 8 个）与
    `data/historical-modern-probs.js`（199 条）。
