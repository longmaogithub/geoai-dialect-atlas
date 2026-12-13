# 近现代语料来源清单

配套 [data/survey-corpus-ext.json](../data/survey-corpus-ext.json) 与[ADR 0010](adr/0010-survey-corpus-ext.md)。共 66 个来源：4 个数字化数据集提供全部 13,801 条词条，62 部专著、学位论文、期刊论文与字表出处是 MCPDict 各份字表的原始出处，只贡献调查点。「贡献」一栏的调查点数按 `places[].sourceIds` 统计，同一调查点可对应多个来源，各来源相加会大于 465。

调查点的 `group` 是 MCPDict「地圖集二分區」原值，`atlasGroup` 才是仓库 16 大区口径，页面的大区筛选与调查点弹窗取 `atlasGroup`。本轮新增的 22 张字表里有 12 张按 `atlasGroup` 改判到儋州话、军话、疍家话、迈话（儋州白读、儋州文读；八所、宾阳、武鸣城厢、石台、祁门军话；梧州、昭平、象州、融水疍家话；三亚迈话），儋州南丰按所引题名留在客家话。各来源的调查点数与词条数不受影响。徐州 7 个调查点同时挂在 `mcpdict`（栏目 / 语法标注改归的字音记录）与 `mcpdict-words`（词条记录）两个来源下。

许可一栏的「引用」指只摘录词条与调查点并注明出处，不复制原文全文；MCPDict 与 fangyanzi 数字化版为 MIT，houchinese 整理版为 CC-BY-4.0。

年份标「待补」的 32 部是未能核实出版年份的来源（原有 3 部，补字表新增 29 部），见 ADR 0010「已知缺口」。

## 数字化数据集（4 个，提供全部词条）

### `mcpdict`　漢字音典（MCPDict）方言字表

- 作者：osfans 等（MCPDict 项目）
- 年份：2025
- 出版：GitHub: osfans/MCPDict
- 类型：数据库
- 定位：tools/tables/output/<簡稱>.tsv（逐条 URL 与行号见 records[].locator；固定副本见 `data/upstream/mcpdict/`）
- 版本：补字表新增的 1,068 条字音记录与 22 个调查点取自提交 d8e44cd3 的固定副本；另有 357 条栏目 / 语法标注记录从词条管道改归到本来源（同样指向 d8e44cd3）；原有 2,330 条词条的 locator 仍指向旧提交 a448eb30，行号可回查
- 链接：<https://github.com/osfans/MCPDict>
- 调查年代：各字表原始调查年份不一
- 许可：MIT
- 贡献：356 个调查点（村 74、乡镇 224、县级 54、市级 4），3,755 条词条（含 357 条栏目 / 语法标注记录）

### `mcpdict-words`　漢字音典（MCPDict）方言字表 · 词条

- 作者：osfans 等（MCPDict 项目）
- 年份：2025
- 出版：GitHub: osfans/MCPDict
- 类型：数据库
- 定位：tools/tables/output/<簡稱>.tsv 的「解釋」列（逐条 URL 与行号见 records[].locator；固定副本见 `data/upstream/mcpdict/`）
- 版本：只对徐州 7 张字表（徐州、徐州汴塘、沛縣、睢寧、邳州、豐縣、新沂）开，取自提交 d8e44cd3 的固定副本；按 A（有音无字）与 C（单字 + 纯释义）两类采集，每点上限 710 条
- 链接：<https://github.com/osfans/MCPDict>
- 调查年代：各字表原始调查年份不一
- 许可：MIT
- 贡献：7 个调查点（市级 1、乡镇 1、县级 5），1,237 条词条（另有 357 条栏目 / 语法标注记录改归 `mcpdict`）

### `hou2004`　现代汉语方言音库

- 作者：侯精一主编
- 年份：2004
- 出版：上海教育出版社（1992—1999 年分册出版，2003 年集结；2004 年 CD 版）
- 类型：数据库
- 定位：CLDF 整理版 forms.csv（逐条 ID 见 records[].locator）
- 链接：<https://github.com/SequenceComparison/houchinese>
- 调查年代：1990年代
- 许可：CC-BY-4.0
- 贡献：15 个调查点（县级 2、市级 13），2789 条词条

### `yongziguifan2017`　中国语言资源保护工程汉语方言用字规范

- 作者：张振兴、何瑞 编
- 年份：2017
- 出版：教育部语言文字信息管理司（2017-04-01 发布通告）；数字化：GitHub ambar/fangyanzi
- 类型：调查字表
- 定位：数字化 fangyanzi.json 条目序号（见 records[].locator）
- 链接：<http://www.moe.gov.cn:8088/s78/A19/tongzhi/201704/t20170405_301845.html>
- 调查年代：2014—2017年
- 许可：MIT（数字化版）
- 贡献：94 个调查点（县级 62、市级 32），6020 条词条

## 专著、学位论文与期刊论文（62 个，MCPDict 字表出处）

### `s-anhui-huaihe`　安徽淮河流域方言语音比较研究

- 作者：贡贵训
- 年份：2011
- 出版：河北大学博士学位论文
- 类型：学位论文
- 定位：全文
- 链接：无公开链接，按书目信息核对
- 调查年代：2000年代
- 许可：引用
- 贡献：9 个调查点（乡镇 4、县级 5），0 条词条

### `s-longdong`　陇东方言语音研究

- 作者：谭治琪
- 年份：待补
- 出版：陕西师范大学博士学位论文
- 类型：学位论文
- 定位：全文；陇东13县市区37个方言点
- 链接：<https://mall.cnki.net/magazine/Article/CDFD/1022746979.htm>
- 标识：CNKI CDFD 1022746979
- 链接说明：知网 CDFD 记录页，页面对脚本访问返回 403，需浏览器打开
- 调查年代：2010年代
- 许可：引用
- 贡献：33 个调查点（乡镇 24、县级 9），0 条词条

### `s-zhongwei`　中卫方言语音研究

- 作者：余燕玲
- 年份：2023
- 出版：北方民族大学硕士学位论文（导师：张秋红）
- 类型：学位论文
- 定位：全文；中卫市15个乡镇
- 链接：<https://d.wanfangdata.com.cn/thesis/D03125842>
- 标识：万方 D03125842
- 调查年代：2020年代
- 许可：引用
- 贡献：6 个调查点（乡镇 6），0 条词条

### `s-longzhongnan`　陇中南方言语音调查研究

- 作者：朱富林
- 年份：2014
- 出版：陕西师范大学博士学位论文
- 类型：学位论文
- 定位：全文；陇中南25个县（区）27个汉语方言点
- 链接：<https://wap.cnki.net/touch/web/Dissertation/Article/10718-1014402535.nh.html>
- 标识：CNKI 10718-1014402535
- 调查年代：2010年代
- 许可：引用
- 贡献：16 个调查点（乡镇 4、县级 12），0 条词条

### `s-hezhou`　河州方言语音研究

- 作者：张建军
- 年份：2009
- 出版：陕西师范大学博士学位论文
- 类型：学位论文
- 定位：全文；河州方言12个代表点
- 链接：<https://renwen.gsau.edu.cn/info/1322/8332.htm>
- 调查年代：2000年代
- 许可：引用
- 贡献：18 个调查点（村 1、乡镇 13、县级 4），0 条词条

### `s-hongtong`　洪洞方言语音比较研究

- 作者：（作者未详）
- 年份：2021
- 出版：硕士学位论文（导师：李蓝、朱富林）
- 类型：学位论文
- 定位：全文
- 链接：<https://d.wanfangdata.com.cn/thesis/D03001931>
- 标识：万方 D03001931；CNKI 1021903963
- 调查年代：2020年代
- 许可：引用
- 贡献：5 个调查点（乡镇 5），0 条词条

### `s-shanbei-jinyu`　陕北晋语语音研究

- 作者：李建校
- 年份：2006
- 出版：北京语言大学博士学位论文（导师：曹志耘）
- 类型：学位论文
- 定位：全文；调查陕北晋语49个方言点
- 链接：<http://read.nlc.cn/allSearch/searchDetail?fid=003338261&indexName=data_408&searchType=65&showType=1>
- 调查年代：2000年代
- 许可：引用
- 贡献：42 个调查点（村 6、乡镇 32、县级 4），0 条词条

### `s-chishui-hejiang`　赤水、合江交界地区方言语音比较研究

- 作者：（作者未详）
- 年份：2023
- 出版：贵州师范大学硕士学位论文（导师：吴伟军）
- 类型：学位论文
- 定位：全文
- 标识：DOI 10.27048/d.cnki.ggzsu.2023.001173
- 调查年代：2020年代
- 许可：引用
- 贡献：6 个调查点（乡镇 6），0 条词条

### `s-jiange`　四川剑阁方言语音调查研究

- 作者：孙美霞
- 年份：2022
- 出版：硕士学位论文
- 类型：学位论文
- 定位：全文
- 标识：DOI 10.27459/d.cnki.gynfc.2022.000347
- 调查年代：2020年代
- 许可：引用
- 贡献：5 个调查点（乡镇 5），0 条词条

### `s-shannan-kehuo`　陕南客伙话语音研究

- 作者：郭沈青
- 年份：2013
- 出版：中国社会科学出版社
- 类型：方言志
- 定位：全书235页
- 标识：ISBN 9787516122679
- 调查年代：2000年代
- 许可：引用
- 贡献：6 个调查点（村 2、乡镇 4），0 条词条

### `s-kegan-baogao`　客赣方言调查报告

- 作者：李如龙、张双庆、邵宜主编
- 年份：1992
- 出版：厦门大学出版社
- 类型：方言志
- 定位：全书518页
- 标识：ISBN 9787561503850
- 调查年代：1980年代
- 许可：引用
- 贡献：11 个调查点（乡镇 9、县级 2），0 条词条

### `s-xuanzhou-wu`　吴语宣州片方言音韵研究

- 作者：蒋冰冰
- 年份：2003
- 出版：华东师范大学出版社
- 类型：方言志
- 定位：全书
- 标识：ISBN 9787561732991
- 调查年代：1990年代
- 许可：引用
- 贡献：8 个调查点（村 2、乡镇 6），0 条词条

### `s-huizhou`　徽州方言音韵研究

- 作者：陈瑶
- 年份：2020
- 出版：中国社会科学出版社
- 类型：方言志
- 定位：全书324页
- 标识：ISBN 9787520369145
- 调查年代：2010年代
- 许可：引用
- 贡献：6 个调查点（村 5、乡镇 1），0 条词条

### `s-jinqu-wu`　吴语金衢片方言语音比较研究

- 作者：（作者未详）
- 年份：2022
- 出版：浙江师范大学博士学位论文
- 类型：学位论文
- 定位：全文
- 链接：<https://wap.cnki.net/touch/web/Dissertation/Article/10345-1022671307.nh.html>
- 标识：CNKI 10345-1022671307
- 调查年代：2010年代
- 许可：引用
- 贡献：7 个调查点（乡镇 7），0 条词条

### `s-gandongbei-hui`　赣东北徽语调查研究

- 作者：胡松柏等
- 年份：2020
- 出版：中国社会科学出版社
- 类型：方言志
- 定位：全书
- 标识：ISBN 9787520300490
- 调查年代：2010年代
- 许可：引用
- 贡献：10 个调查点（村 1、乡镇 9），0 条词条

### `s-kegan-bijiao`　客赣方言比较研究

- 作者：刘纶鑫主编
- 年份：1999
- 出版：中国社会科学出版社
- 类型：方言志
- 定位：全书
- 链接：无公开链接，按书目信息核对
- 调查年代：1990年代
- 许可：引用
- 贡献：7 个调查点（乡镇 5、县级 1、市级 1），0 条词条

### `s-dongsui-gan`　湖南洞绥片赣方言语音调查研究

- 作者：李军
- 年份：2021
- 出版：社会科学文献出版社
- 类型：方言志
- 定位：全书369页；隆回、洞口、绥宁三县22个方言点
- 链接：<https://vstudy.ruc.edu.cn/mystudy/searchDetail/m5cd12222e7515a90a1f4cc124f0d4c93>
- 标识：ISBN 978-7-5201-7831-0
- 调查年代：2010年代
- 许可：引用
- 贡献：17 个调查点（村 15、乡镇 2），0 条词条

### `s-shaoguan-tuhua`　韶关土话调查研究

- 作者：李冬香、庄初升
- 年份：2009
- 出版：暨南大学出版社
- 类型：方言志
- 定位：全书
- 标识：ISBN 9787811354010
- 调查年代：2000年代
- 许可：引用
- 贡献：6 个调查点（村 6），0 条词条

### `s-yangshan-yue`　广东阳山粤语语音研究

- 作者：许洁红
- 年份：2013
- 出版：暨南大学硕士学位论文
- 类型：学位论文
- 定位：全文
- 链接：无公开链接，按书目信息核对
- 调查年代：2010年代
- 许可：引用
- 贡献：6 个调查点（村 3、乡镇 3），0 条词条

### `s-dongguan`　东莞方言调查报告

- 作者：庄初升主编；姚琼姿、刘燕婷、邓秋玲、庄初升、李宁等著
- 年份：2022
- 出版：广东人民出版社
- 类型：方言志
- 定位：全书1158页；32个镇街方言点
- 链接：<https://dag.dg.cn/daj/daby/202401/2e8fb7ccfae6402290cbed5c8481ab3f.shtml>
- 标识：ISBN 978-7-218-14616-4
- 调查年代：2014—2018年
- 许可：引用
- 贡献：27 个调查点（村 3、乡镇 23、县级 1），0 条词条

### `s-funing-mindong`　闽东区福宁片四县市方言音韵研究

- 作者：（日）秋谷裕幸
- 年份：2010
- 出版：福建人民出版社
- 类型：方言志
- 定位：全书251页（爱媛大学综合政策研究丛书5）
- 链接：<https://vstudy.ruc.edu.cn/mystudy/search/detail/ma66f488db11ca8db9b1732319ba4937b>
- 标识：ISBN 978-7-211-06148-8
- 调查年代：2000年代
- 许可：引用
- 贡献：4 个调查点（乡镇 4），0 条词条

### `s-guilin-chengqu`　桂林市城区土话语音研究

- 作者：陈海婷
- 年份：2022
- 出版：广西师范大学硕士学位论文
- 类型：学位论文
- 定位：全文
- 链接：<https://wap.cnki.net/touch/web/Dissertation/Article/10602-1022565073.nh.html>
- 标识：CNKI 10602-1022565073
- 调查年代：2020年代
- 许可：引用
- 贡献：4 个调查点（村 4），0 条词条

### `s-xingquanguan`　桂北兴全灌土话语音研究

- 作者：王倩倩
- 年份：待补
- 出版：博士学位论文
- 类型：学位论文
- 定位：全文
- 链接：<https://rw.zjnu.edu.cn/2024/0710/c2012a472605/page.htm>
- 调查年代：2010年代
- 许可：引用
- 贡献：6 个调查点（村 6），0 条词条

### `s-tongwei`　通渭方言语音研究

- 作者：（作者未详）
- 年份：2025
- 出版：北方民族大学硕士学位论文
- 类型：学位论文
- 定位：全文；通渭县11个乡镇
- 链接：<https://wap.cnki.net/touch/web/Dissertation/Article/11407-1025328734.nh.html>
- 标识：CNKI 11407-1025328734
- 调查年代：2020年代
- 许可：引用
- 贡献：8 个调查点（乡镇 8），0 条词条

### `s-taiyuan-pendi`　太原盆地方言语音研究

- 作者：崔容
- 年份：待补
- 出版：山西人民出版社
- 类型：方言志
- 定位：全书
- 链接：<http://xyy.tynu.edu.cn/info/1086/3110.htm>
- 链接说明：作者主页（著作目录第 1 项即本书），非图书记录页
- 调查年代：2000年代
- 许可：引用
- 贡献：4 个调查点（村 4），0 条词条

### `s-panzhihua`　四川攀枝花市区本地方言音系

- 作者：左福光、兰玉英、蔡斌
- 年份：2009
- 出版：《攀枝花学院学报》2009年第5期（上）／2010年（下）
- 类型：期刊论文
- 定位：期刊论文（上下两篇）
- 链接：<https://wiki.cnki.com.cn/HotWord/5677338.htm>
- 链接说明：知网学术百科「攀枝花方言」专题页，2009 年 05 期与 2010 年 01 期两条即该文上下篇
- 调查年代：2000年代
- 许可：引用
- 贡献：4 个调查点（乡镇 4），0 条词条

### `s-yibin-beibu`　宜宾北部五乡镇方言音系调查研究

- 作者：（作者未详）
- 年份：2025
- 出版：硕士学位论文（导师：周岷）
- 类型：学位论文
- 定位：全文；宜宾北部5个乡镇
- 链接：<https://d.wanfangdata.com.cn/thesis/D04028919>
- 标识：万方 D04028919
- 调查年代：2020年代
- 许可：引用
- 贡献：5 个调查点（乡镇 4、市级 1），0 条词条

### `s-liupanshui`　六盘水乡镇方言语音比较研究

- 作者：（作者未详）
- 年份：2024
- 出版：硕士学位论文（导师：吴伟军）
- 类型：学位论文
- 定位：全文
- 链接：<https://d.wanfangdata.com.cn/thesis/D03516123>
- 标识：万方 D03516123；CNKI 1024514404
- 调查年代：2020年代
- 许可：引用
- 贡献：7 个调查点（乡镇 6、县级 1），0 条词条

### `s-danyang`　江苏丹阳方言语音比较研究

- 作者：杨轶群
- 年份：2018
- 出版：河北师范大学硕士学位论文
- 类型：学位论文
- 定位：全文
- 链接：<https://baike.baidu.com/item/%E4%B8%B9%E9%98%B3%E8%AF%9D>
- 链接说明：百度百科「丹阳话」条目，其参考资料第 15 条引万方数据 2018-08-31 收录的该文；非论文记录页
- 调查年代：2010年代
- 许可：引用
- 贡献：4 个调查点（乡镇 4），0 条词条

### `s-lianzhou`　连州土话研究

- 作者：张双庆主编
- 年份：2004
- 出版：厦门大学出版社
- 类型：方言志
- 定位：全书368页（粤北土话研究丛书之二）
- 标识：ISBN 9787561522790
- 调查年代：2000年代
- 许可：引用
- 贡献：5 个调查点（乡镇 4、县级 1），0 条词条

### `s-yuebei-shi`　粤北十县市粤方言调查报告

- 作者：詹伯慧、张日昇主编
- 年份：1994
- 出版：暨南大学出版社
- 类型：方言志
- 定位：全书
- 链接：无公开链接，按书目信息核对
- 调查年代：1990年代
- 许可：引用
- 贡献：9 个调查点（村 2、乡镇 2、县级 5），0 条词条

### `s-nanhai-yue`　广东南海方言音韵研究

- 作者：陈卫强
- 年份：2023
- 出版：中山大学出版社
- 类型：方言志
- 定位：全书
- 标识：ISBN 9787306077240
- 调查年代：2010年代
- 许可：引用
- 贡献：8 个调查点（乡镇 7、县级 1），0 条词条

### `s-minnan-xi`　闽南西片方言音韵研究

- 作者：陈筱琪
- 年份：2019
- 出版：中西书局
- 类型：方言志
- 定位：全书357页（清华语言学博士丛书）
- 标识：ISBN 9787547516041
- 调查年代：2010年代
- 许可：引用
- 贡献：8 个调查点（村 2、乡镇 6），0 条词条

以下 29 个来源由 `analysis/build_survey_corpus_ext.py` 从 `data/upstream/mcpdict/_詳情.json` 的「字表來源」字段生成（前 22 个是补字表新增的 22 张字表，后 7 个是徐州 7 张字表）：
MCPDict 只给题名，没有作者、年份与出版信息，`authors` 与 `year` 留空，站点按「待补」处理。
词条仍由 `mcpdict` 与 `mcpdict-words` 数据集提供，这些来源只贡献调查点；链接指向固定提交 d8e44cd3 下该来源所引的第一份字表。

### `s-mcp-danzhou-yuyin`　海南儋州话语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/儋州白讀.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%84%8B%E5%B7%9E%E7%99%BD%E8%AE%80.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：2 个调查点（县级 1、市级 1），0 条词条

### `s-mcp-danzhou-cunhua`　儋州村话

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/儋州白讀.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%84%8B%E5%B7%9E%E7%99%BD%E8%AE%80.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-danzhou-nanfeng`　海南儋州南丰客家话语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/儋州南豐.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%84%8B%E5%B7%9E%E5%8D%97%E8%B1%90.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-yuanling-xianghua`　沅陵乡话语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/沅陵貴溪.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%B2%85%E9%99%B5%E8%B2%B4%E6%BA%AA.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-yuanling-qingshuiping`　湖南沅陵淸水坪乡话同音字汇

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/沅陵清水坪.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%B2%85%E9%99%B5%E6%B8%85%E6%B0%B4%E5%9D%AA.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-yuanling-sikezi`　湖南沅陵“死客子”话语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/沅陵仰溪鋪.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%B2%85%E9%99%B5%E4%BB%B0%E6%BA%AA%E9%8B%AA.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-yuanling-weixi`　湖南沅陵渭溪话同音字汇

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/沅陵渭溪客話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%B2%85%E9%99%B5%E6%B8%AD%E6%BA%AA%E5%AE%A2%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-guzhang-gaowangjie`　湖南古丈（高望界林场）乡话同音字汇

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/古丈高望界.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%8F%A4%E4%B8%88%E9%AB%98%E6%9C%9B%E7%95%8C.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-luxi-liangjiatan`　湖南泸溪梁家潭乡话同音字汇

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/瀘溪梁家潭.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%80%98%E6%BA%AA%E6%A2%81%E5%AE%B6%E6%BD%AD.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-luxi-lijiatian`　湖南泸溪（李家田）乡话音系

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/瀘溪李家田.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%80%98%E6%BA%AA%E6%9D%8E%E5%AE%B6%E7%94%B0.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-luxi-baisha`　湖南泸溪（白沙）乡话音系

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/瀘溪白沙.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%80%98%E6%BA%AA%E7%99%BD%E6%B2%99.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-luxi-xinglongchang`　湖南省泸溪县兴隆场方言语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/瀘溪興隆場.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%80%98%E6%BA%AA%E8%88%88%E9%9A%86%E5%A0%B4.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-binyang-nanjie`　广西宾阳新宾南街官话研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/賓陽軍話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E8%B3%93%E9%99%BD%E8%BB%8D%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-wuming-chengxiang`　武鸣县城官话调查报告

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/武鳴城廂軍話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%AD%A6%E9%B3%B4%E5%9F%8E%E5%BB%82%E8%BB%8D%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-yubao-pingtai`　语保工程采录展示平台

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/石臺軍話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%9F%B3%E8%87%BA%E8%BB%8D%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-qimen-junhua`　祁门军话语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/祁門軍話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%A5%81%E9%96%80%E8%BB%8D%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-sanya-maihua-yinxi`　海南省三亚市迈话音系

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/三亞邁話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E4%B8%89%E4%BA%9E%E9%82%81%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-sanya-maihua-baogao`　三亚迈话调查报告

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/三亞邁話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E4%B8%89%E4%BA%9E%E9%82%81%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-wuzhou-danjia`　梧州疍家话语音语法研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/梧州疍家話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%A2%A7%E5%B7%9E%E7%96%8D%E5%AE%B6%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-zhaoping-danjia`　贺州昭平疍家话研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/昭平疍家話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%98%AD%E5%B9%B3%E7%96%8D%E5%AE%B6%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-xiangzhou-danjia`　广西象州县疍家话同音字汇

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/象州疍家話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E8%B1%A1%E5%B7%9E%E7%96%8D%E5%AE%B6%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-rongshui-danjia`　广西融水疍家话音系

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/融水疍家話.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E8%9E%8D%E6%B0%B4%E7%96%8D%E5%AE%B6%E8%A9%B1.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（村 1），0 条词条

### `s-mcp-jiangsu-shengzhi-fangyanzhi`　江苏省志·方言志

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/徐州.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%BE%90%E5%B7%9E.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（市级 1），0 条词条

### `s-mcp-xuzhou-biantang`　徐州汴塘话音系研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/徐州汴塘.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E5%BE%90%E5%B7%9E%E6%B1%B4%E5%A1%98.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（乡镇 1），0 条词条

### `s-mcp-peixian-fangyan`　沛县方言研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/沛縣.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%B2%9B%E7%B8%A3.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-suining-fangyan`　睢宁方言语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/睢寧.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E7%9D%A2%E5%AF%A7.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-pizhou-fangyan`　邳州市方言语音研究

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/邳州.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E9%82%B3%E5%B7%9E.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-fengxian-zhi`　丰县志

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/豐縣.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E8%B1%90%E7%B8%A3.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条

### `s-mcp-xinyi-zhi`　新沂县志

- 作者：MCPDict「字表來源」只给题名，未注明作者
- 年份：待补
- 出版：未注明
- 类型：调查字表
- 定位：MCPDict「字表來源」字段所引；对应字表 tools/tables/output/新沂.tsv（固定提交 d8e44cd3）
- 链接：<https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/%E6%96%B0%E6%B2%82.tsv>
- 调查年代：未注明
- 许可：引用
- 贡献：1 个调查点（县级 1），0 条词条
