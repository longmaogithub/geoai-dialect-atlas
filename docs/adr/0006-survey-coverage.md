# 0006 同一调查地保留多种资料，按原始出处核对词例

## 范围

沿用 [0001](0001-pin-beidasinitic-cldf.md) 的北大词表固定版本与 [0003](0003-dialect-evidence-layers.md) 的分区节点。按 [0004](0004-contact-study.md) 将交界调查独立呈现。新增[刘俐李等 2007 年词表的 CLDF 整理版](../../data/upstream/liusinitic/SOURCE.md)。历史词例、县级属性、地图控制点、交界研究均不参与现代词表覆盖统计。空间分析保留原 18 点样本。

## 地点和来源

北大词表有 18 处，刘等有 19 处。按原 ID、Glottocode、汉字名、分区和经纬度逐一核对，12 个地点两表相同。用同一地点 ID 归集两表词例。相同地名的不同地点保留不同 ID。已知 ID 的字段冲突会中止导入，不能凭名称自动合并。地点列表、Glottocode 和来源列在[覆盖清单](../survey-coverage.md)。

来源按原著计。词例按原始出处 `origin` 和原始记录 ID 去重。两部著作引用相同词形时，各自保留原条目。转引同一原始条目使用同一组键，不重复统计。整理版、原表和衍生表不另算三种来源。北大旧子集 60 条转录已有原 ID，由基础词表构建去重。不同出处提供的同地记录可分别检索，未据此推断独立的访谈次数。刘等整理版未给出各点实地访问日期，页面并列调查时间和出版时间，不用出版年份推定调查年份。

地图使用 CLDF 经纬度，精度按市县级概位展示，坐标的小数位没有采集地址的含义。分区首先取各词表的 `DialectGroup`。桂林按上游 `Pinghua` 归入平话和土话大区的平话。官话的细分借用地图集同名城市或核心城区的记录作地理参照，行号见清单。该口径供核对覆盖，不向下推定采词所在县、街道或方言片。

## 概念和词形

统计单位为校订后的中文概念检索名。与基础词表相同，繁简对照取固定 OpenCC 字表的首选字。两表同一中文检索名计一次，异名保留，不按英文相似程度强行归并。刘等有 203 个参数、202 个 Concepticon 编号，其中“心”和“心脏”共用编号。两表合计 1,022 个中文检索名。词例按来源和参数编号关联，保留各表原有释义。以下四项参照英语词义和原词形另列检索名，原释义保存在 `originalGloss`。

| 参数 ID | 中文原栏 | 检索名 | 核对依据 |
| --- | --- | --- | --- |
| 20_fight | 打 | 打架 | FIGHT 1423，与 19_hit 的 STRIKE 353 分开 |
| 37_dry | 乾 | 干（干燥） | DRY 1398，注明多音字词义 |
| 85_there | 那人 | 那里 | THERE 1937，南京词形“那塊” |
| 114_louse | 獅子 | 虱子 | LOUSE 1392，北京“虱”、南京“虱子” |

词形由 `Chinese_Characters` 去掉分隔空格，原字段另存为 `originalCharacters`。16 条纯缺字符保留音标、概念与出处，字形检索不匹配。音标取 `Form`，保留调号与空格。刘等未逐项列原书页码，网页显示 CLDF 记录标识和固定副本行号（含表头），不填写推测页码。

## 覆盖与复查

[覆盖清单](../survey-coverage.md)与[机器可读数据](../../data/survey-coverage.json)按 16 个大区和 24 个方言区分别计算扩充前后地点、概念、出处、词例及缺少调查点的省级单位。以地图集对应节点列出的省份减去有词表点的省份，即该节点待补省区。比如江淮官话的南京和扬州均在江苏省，各计一个调查地，省级统计合计一省。省区已有样点时，其他地点的用词仍需逐地调查。

```bash
python analysis/build_lexicon.py --check
python analysis/build_dialect_regions.py --check
python analysis/build_surveys.py --check
python -m unittest discover -s tests
node --test tests/lexicon-search.test.js
python tests/verify_surveys.py
```

省去最后一个构建命令的 `--check` 即可从固定副本与现有分区、北大词表产物重新生成补充词表及清单。桌面和手机验收均由“南京”和“波罗盖”两条路径回到 [forms.csv](../../data/upstream/liusinitic/cldf/forms.csv) 第 1552 行的 `Nanjing-153_knee-2`。
