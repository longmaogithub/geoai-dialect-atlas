# 0005 按文献时期和空间精度分别表示历史资料

> 2026-12-13 更新：历史四期要素已由 25 项扩充到 163 项（汉代 59、魏晋南北朝 41、宋代 26、明清 37），新增来源见 [docs/sources-historical-a.md](../sources-historical-a.md) 与 [docs/sources-historical-b.md](../sources-historical-b.md)。[0004](0004-contact-study.md) 的交界调查已从网站下线，下文提到的「回到近现代时恢复交界调查」不再适用。
>
> 2026-12 更新：时间轴由五个大时期改为离散 11 期（`data/historical-periods.js`）。切换期次时不再清除上期形状，而是显示「截至本期期末仍然存在」的全部要素（累积），本期新增排在图例前面的两组列表（`#legend` 与 `#legendPoints`，没有单独的小标题），此前各期延续进 `#legendInherited`（仍带「此前各期延续」标题）；近现代期不画历史要素。分期口径见 [docs/historical-periods.md](../historical-periods.md)，验收见 `tests/verify_periods.py`。
>
> 2026-12 更新（归属口径）：分期归属改为**按 `date` 串整体定期**——一条 `date` 串下的全部记录归入该串归一区间中点所在的期，不再在串内部摊年份；记录年代也不再截到所属大时期的边界（《切韵序》`[581, 601]` 曾被截成 `[581, 589]`，4 条隋代材料因此落进南北朝）。改口径后共 21 条记录换期，每期 `own`：西汉 52 → 57、东汉 7 → 2、魏晋 8 → 7、南北朝 33 → 30、隋唐五代 0 → 5、北宋 6、南宋 20 → 19、元 0、明 10 → 11、清 27 → 26、近现代 0。**隋唐五代不再是空档期**（`gap` 由 true 改为 false），空档只剩元一期。生成物 `data/historical-years.js` 与 `data/historical-periods.js` 由 `analysis/build_historical_years.py`、`analysis/build_historical_periods.py` 重新生成；口径与逐期条数见 [docs/historical-periods.md](../historical-periods.md) §1—§3。

> 2026-12-13 更新（空档期）：四批历史缺口记录入库后，历史四期要素由 163 项扩充到 321 项（汉代 107、魏晋南北朝 115、宋代 52、明清 47），分期也由 11 期全部填满——**元期补入《中原音韵》与《云南志略》共 16 条，`gap` 由 true 改为 false，11 期已无空档期**（`SUMMARIES["yuan"]` 同步重写）。记录 id 的前缀规则见 [0011](0011-historical-record-id-prefix.md)；逐条溯源见 [data/historical-record-meta.json](../../data/historical-record-meta.json)。

## 决策

沿用 [0002](0002-interactive-basemap-leaflet-osm.md) 的现代底图和同视野时间轴。历史层过去共用三条接触曲线、三条迁徙线和旧词表的区域中心，容易把跨世纪事件或宽泛地名误读为同一时点的调查记录。现在每期由独立清单驱动，切换时清除上期形状、标签、检索标记和气泡，保持中心、缩放和底图（形状与标签的清除已被文首的 11 期累积显示取代）。回到近现代时恢复 [0003](0003-dialect-evidence-layers.md) 的分区与县级归属和 [0004](0004-contact-study.md) 的交界调查。

## 来源与回查清单

[逐条数据及链接](../../data/atlas-data.js)共 25 项。每条含稳定标识、原称、材料或事件年代、释地依据、空间精度、来源键。视野中的旧地名属于当期叠加层，底图上的地名属于现代。以下四期各举一条可直接从图例点开的材料。

| 时期 | 回查入口和依据 | 其他来源与用途 |
| --- | --- | --- |
| 汉代 | [扬雄《方言》卷八「虎」](https://zh.wikisource.org/wiki/方言/卷八)，点「陈魏宋楚」看“李父”所系旧国名 | [班固《汉书》卷二十八下「秦地」](https://zh.wikisource.org/wiki/漢書/卷028下)记长安、齐地田氏迁长陵和各地移民杂居。今西安文物名录与《咸阳市渭城区志》辅助释地。此处的接触指人口相遇，原文未给出语言特征线 |
| 魏晋南北朝 | [颜之推《颜氏家训》卷七·音辞](https://zh.wikisource.org/wiki/顏氏家訓/卷第7)，点「金陵」看参校方音的都邑。另据同篇区分河北、江南对“焉”的读法及吴越方音的影响 | [沈约《宋书》卷三十五「南徐州」](https://zh.wikisource.org/wiki/宋書/卷35)追记西晋永嘉南渡。南京建康城考古报道与洛阳汉魏故城保护范围辅助释地。永嘉移民和六世纪语音观察在同一大时期内分列年代 |
| 宋代 | [吴中杰《客语分布格局的形成年代管论》靖康之难段](https://hakka.ncu.edu.tw/HAKKA_Periodical/upload/2021/05/11-2-2-吳中杰-客語分布格局的形成年代管論_抽印本電子檔.pdf#page=9)，点「宋室南渡」核对汴梁和临安 | [徐越《杭州方言是宋韵文化的主要载体和历史坐标》](https://zjsh.cbpt.cnki.net/portal/journal/portal/client/paper/75ff36c424eed39bb9cfebdecc7b839b)讨论杭州老城方言接触。王辟之《渑水燕谈录》卷九与陆游《老学庵笔记》对“落苏”避讳说态度不同。周去非《岭外代答》另有广西语例 |
| 明清 | [周及徐《传播与演变——明代以来四川方言形成概述》页 76–79](https://liter.sicnu.edu.cn/_db_file/news_x638379052036110358/638379052409550444/a传播与演变——明代以来四川方言形成概述_周及徐.pdf#page=4)，点「川西交界」看成都与岷江一带的解释，同文讨论明清两湖入川 | 成都皇城坝、贡院沿革辅助定位。[屈大均《广东新语》卷二十七](https://zh.wikisource.org/wiki/廣東新語/卷27)记广州茄与东莞所产。[《古今图书集成·草木典》卷 54 引徐光启《农政全书》](https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/草木典/第054卷)分述甘藷产地和番藷引种，作物栽培资料不能单独证明词语扩散 |

## 空间表达和接口

- 9 个文献区域按原文中的旧国、人群、流域或行政地域选取代表性地段，手绘概略范围，可重叠，不从现代县界反推。5 处城址以今遗址或老城位置作市区尺度参照，未定位到街巷。坐标为 WGS84，按 Leaflet 的纬度、经度顺序保存。
- 4 个接触带按文献或研究所述相邻地段概示，屏幕线宽保持可见，不表示公里数。4 条箭头连接起讫地域的示意位置，不复原中转路线。接触和迁徙各有独立的年代、方向说明、释地及出处。9 级起隐藏区域、线带，12 级起收起城址。
- “自關東西”“江、湖、閩中”“海外”三条缺少可核的范围或位置，名录保留原称与出处，不赋坐标。记录时代按材料或事件分别标明，追述和转引在卡片中说明。
- `ATLAS_DATA.eras[].records[]` 提供 `id`、`kind`、`original`、`date`、`precision`、`basis`、`sources` 及可选的 `coordinates`、`direction`、`placeId`。新词条可用 `historyId` 关联 `id`，旧词条按时期加 `placeId` 回查。`atlasMap.focusRecord(record)` 与 `atlasMap.focusHistory(id, word)` 共享面板。无法匹配时不借同名现代点定位。
- `python tests/verify_history.py` 在 1440 与 390 像素视口连续切换离散时间轴的 11 期，检查中心、缩放、每期累积要素和点位集合、全部来源键及形状有效性，逐期打开表中资料并检查旧词表回跳。测试使用本地模拟瓦片，文献链接按上述清单人工核对。`python tests/verify_periods.py` 另核对分期、图例分组与深链接。
