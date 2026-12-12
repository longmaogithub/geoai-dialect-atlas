# T1 扩充数据来源清单（宋代、明清）

本文件记录 `data/historical-ext-song-mingqing.json` 所用的全部文献与坐标来源。数据分两期：宋代 20 条要素、21 条引文、62 条词例；明清 30 条要素、45 条引文、168 条词例。校验脚本为 `analysis/validate_historical_ext_b.py`。

每条 `records[].sources` 与 `lexicon.passages[].source` 的来源键，都能在下表查到书目信息、底本与链接。

## 一、坐标来源

| 来源键 | 名称 | 用法 | 链接 |
| --- | --- | --- | --- |
| `chgis-v6-points` | CHGIS V6 Time Series County Points（哈佛 Dataverse，doi:10.7910/DVN/Q9VOF5） | 取 1700 年县点，字段 `NAME_CH`（简体今名）、`NAME_FT`（繁体名）、`SYS_ID`、`PRES_LOC`（今址）。宋代 8 条、明清 25 条要素的坐标取自该数据集，`basis` 里写明所取县名与系统号。 | https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/Q9VOF5 |
| `osm-relation-288600` | OpenStreetMap 关系 288600「北京市东城区」（数据 © OpenStreetMap contributors，ODbL 1.0） | CHGIS V6 县点未收顺天府大兴、宛平两县，`mingqing-jingshi`（京师）一处改取该关系的中心点，由 Nominatim 检索「北京市东城区」得到（39.9269012, 116.4100395），即明清北京内城所在。 | https://www.openstreetmap.org/relation/288600 |

坐标一律为 WGS84，点写作 `[纬度, 经度]`，面与线写作点数组。

## 二、宋代文献

| 来源键 | 文献 | 卷次与条目 | 底本 | 链接 | 引文 | 词例 | 支撑要素 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `song-laoxuean-1` | 陆游（1125—1210）《老学庵笔记》 | 卷一「予在南鄭」条 | 维基文库 · 修订 2260833 | https://zh.wikisource.org/wiki/老學庵筆記/卷一 | 1 | 1 | `song-nanzheng` |
| `song-laoxuean-3` | 陆游《老学庵笔记》 | 卷三「吳人謂杜宇」「南人謂之簡版」条 | 维基文库 · 修订 2257605 | https://zh.wikisource.org/wiki/老學庵筆記/卷三 | 2 | 3 | `song-bei`、`song-nan` |
| `song-laoxuean-6` | 陆游《老学庵笔记》 | 卷六「四方之音有訛者」条 | 维基文库 · 修订 2257681 | https://zh.wikisource.org/wiki/老學庵筆記/卷六 | 1 | 10 | `song-luoyang`、`song-min`、`song-qin`、`song-shu` |
| `song-laoxuean-7` | 陆游《老学庵笔记》 | 卷七「北人謂向為望」条 | 维基文库 · 修订 2257680 | https://zh.wikisource.org/wiki/老學庵筆記/卷七 | 1 | 1 | `song-bei` |
| `song-laoxuean-8` | 陆游《老学庵笔记》 | 卷八「及游成都」「陳師錫家享儀」条 | 维基文库 · 修订 2621872 | https://zh.wikisource.org/wiki/老學庵筆記/卷八 | 2 | 3 | `song-chengdu`、`song-min`、`song-shu` |
| `song-laoxuean-9` | 陆游《老学庵笔记》 | 卷九「今蜀人謂中原人為虜子」条 | 维基文库 · 修订 2257665 | https://zh.wikisource.org/wiki/老學庵筆記/卷九 | 1 | 1 | — |
| `song-laoxuean-10` | 陆游《老学庵笔记》 | 卷十「北人大抵以相字作入聲」「俗謂南人入京師」条 | 维基文库 · 修订 2257666 | https://zh.wikisource.org/wiki/老學庵筆記/卷十 | 1 | 1 | `song-jingshi` |
| `song-lingwai-4` | 周去非（南宋）《岭外代答》 | 卷四「方言」 | 维基文库 · 四库全书本 · 修订 596641 | https://zh.wikisource.org/wiki/嶺外代答_(四庫全書本)/卷04 | 2 | 21 | `song-louyu` |
| `song-pingzhou-2` | 朱彧（北宋末南宋初）《萍洲可谈》 | 卷二市舶与海舶条 | 维基文库 · 修订 353955 | https://zh.wikisource.org/wiki/萍洲可談/卷二 | 2 | 3 | `song-guangzhou`、`song-gz-contact`、`song-overseas` |
| `song-yunlu` | 赵彦卫（南宋）《云麓漫钞》 | 卷四「朱勔之父朱沖者」条、「罘罳」条 | 维基文库 · 修订 2618453 | https://zh.wikisource.org/wiki/雲麓漫鈔 | 2 | 2 | `song-pingjiang`、`song-bei`、`song-nan` |
| `song-lengzhai-1` | 释惠洪（1071—1128）《冷斋夜话》 | 卷一「诗多用方言」 | 维基文库 · 修订 1495417 | https://zh.wikisource.org/wiki/冷齋夜話/卷一 | 1 | 4 | `song-nan` |
| `song-jilei-xia` | 庄绰（南宋）《鸡肋编》 | 卷下「古所謂媵妾者」条 | 维基文库 · 修订 2593714 | https://zh.wikisource.org/wiki/雞肋編/卷下 | 1 | 5 | `song-zhe`、`song-jiangnan`、`song-xibei` |
| `song-dongpo-3` | 苏轼（1037—1101）《东坡志林》 | 卷三「眉州青神縣」条 | 维基文库 · 修订 5977148 | https://zh.wikisource.org/wiki/東坡志林/卷三 | 1 | 1 | `song-qingshen`、`song-shu` |
| `song-dongpo-4` | 苏轼《东坡志林》 | 卷四「黃州隋永安郡」条 | 维基文库 · 修订 5977486 | https://zh.wikisource.org/wiki/東坡志林/卷四 | 1 | 1 | `song-huangzhou` |
| `song-dongjing-1` | 孟元老（北宋末南宋初）《东京梦华录》 | 卷一「东都外城」 | 维基文库 · 修订 854041 | https://zh.wikisource.org/wiki/東京夢華錄/卷一 | 1 | 4 | `song-bianjing` |
| `song-dongjing-3` | 孟元老《东京梦华录》 | 卷三「马行街北诸医铺」 | 维基文库 · 修订 2313204 | https://zh.wikisource.org/wiki/東京夢華錄/卷三 | 1 | 1 | `song-bianjing` |

## 三、明清文献

| 来源键 | 文献 | 卷次与条目 | 底本 | 链接 | 引文 | 词例 | 支撑要素 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `mingqing-kezuo-1` | 顾起元（1565—1628）《客座赘语》 | 卷一「方言」「辨訛」「父母稱謂」「鳥獸呼音」「市井」 | 维基文库 · 修订 2652021 | https://zh.wikisource.org/wiki/客座贅語/01 | 6 | 44 | `mingqing-nanjing`、`mingqing-wu`、`mingqing-minren`、`mingqing-qi` |
| `mingqing-guangdongxinyu-11` | 屈大均（1630—1696）《广东新语》 | 卷十一「土言」 | 维基文库 · 修订 2571195 | https://zh.wikisource.org/wiki/廣東新語/卷11 | 20 | 93 | `mingqing-guangzhou`、`mingqing-dongguan`、`mingqing-yangchun`、`mingqing-gaoming`、`mingqing-xinhui`、`mingqing-huizhou`、`mingqing-xiangshan`、`mingqing-shunde`、`mingqing-xingning`、`mingqing-changle`、`mingqing-zengcheng`、`mingqing-longmen`、`mingqing-gaoyao`、`mingqing-haifeng`、`mingqing-xining`、`mingqing-qiongzhou`、`mingqing-nantou` |
| `mingqing-xihu-25` | 田汝成（明，嘉靖五年进士）《西湖游览志余》 | 卷二十五「委巷丛谈」 | 维基文库 · 修订 2630135（该页含卷十四至卷二十六，底本无句读，引文照录） | https://zh.wikisource.org/wiki/西湖遊覽志餘/下 | 4 | 5 | `mingqing-hangzhou` |
| `mingqing-wuzazu-3` | 谢肇淛（1567—1624）《五杂俎》 | 卷三「地部一」 | 维基文库 · 修订 2630110 | https://zh.wikisource.org/wiki/五雜俎/卷03 | 3 | 3 | `mingqing-fuzhou` |
| `mingqing-taiwanfu-5` | 蒋毓英（清，康熙二十四年修）《台湾府志》 | 卷五「风俗」 | 维基文库 · 修订 2393238 | https://zh.wikisource.org/wiki/臺灣府志_(蔣志)/卷05 | 3 | 4 | `mingqing-taiwan`、`mingqing-zhangquan-contact` |
| `mingqing-taiwanfu-6` | 蒋毓英《台湾府志》 | 卷六「岁时」 | 维基文库 · 修订 2393239 | https://zh.wikisource.org/wiki/臺灣府志_(蔣志)/卷06 | 3 | 8 | `mingqing-taiwan` |
| `mingqing-minxiaoji` | 周亮工（1612—1672）《闽小记》 | 卷一「唱龍眼」「土筍」「線蟲」「沒子」「莆田宋去損祖謙閩酒曲」 | 维基文库 · 修订 2631953 | https://zh.wikisource.org/wiki/閩小記 | 5 | 9 | `mingqing-minren`、`mingqing-leqing`、`mingqing-yanping`、`mingqing-jingshi`、`mingqing-jiangnan` |
| `mingqing-qixiu-26` | 郎瑛（1487—1566）《七修类稿》 | 卷二十六「杭音」 | 维基文库 · 修订 617610 | https://zh.wikisource.org/wiki/七修類稿/卷26 | 1 | 2 | `mingqing-hangzhou-bianyin` |

底本一栏的「修订」是维基文库页面修订号，可用于固定所引文本的版本。

## 四、核对方式

- 引文逐字核对：抓取上表各页的维基文库原文，去掉标点、模板与内链后做子串匹配，宋代 21 条、明清 45 条引文全部命中。
- 坐标核对：凡取 CHGIS 的要素，均回到 1700 年县点核对县名、系统号与经纬度，并核对同名异地的县（如兴宁、长乐、龙门、海丰、西宁）不误取。
- 结构与数量：`python analysis/validate_historical_ext_b.py` 通过，结果为宋代要素 20 条（县级或更精确 8 条）、词例 62 条；明清要素 30 条（县级或更精确 24 条）、词例 168 条。

## 五、查检后未采用的来源方向

- 李实《蜀语》、范寅《越谚》、王有光《吴下谚联》、胡文英《吴下方言考》：只在 ctext.org 见到全文，该站需登录并禁止自动抓取，无法逐字核对原文，未采用。
- 徐霞客《徐霞客游记》黔游日记二、滇游日记九：所记为普安州「土音」、永昌府「土人」称谓，属少数民族语言材料，不是汉语方言，未采用。
- 湖广填四川、客家迁徙、明清卫所与屯堡等移民与接触方向：未取得可逐字核对的原始文献文本，本期只写入有原文可核的两条接触记录，即漳、泉言语入台湾与汴音入杭州城。
- 《古今图书集成》《四库全书》所收方志方言篇：未逐条核对，未采用。

## 六、已知问题

- `song-shu` 的 `sources` 未列 `song-laoxuean-9`，但该卷有一条词例（虏子）指向 `song-shu`。这属宋代部分既有情况，本次未改动宋代内容。
