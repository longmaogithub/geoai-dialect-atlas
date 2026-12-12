# 北大《汉语方言词汇》全量导入报告

本文件由 `python analysis/build_lexicon.py` 生成，数字与 `data/lexicon-import-report.json` 一致。

## 固定版本

- 整理版：lexibank/beidasinitic v5.1（commit `6bb8f57330f3b28c126a633f2c2adc6d01d0f555`）
- 整理版 DOI：<https://doi.org/10.5281/zenodo.13149151>
- 许可：CC-BY-4.0
- 原始著录：Běijīng Dàxué 北京大学 (1964): Hànyǔ fāngyán cíhuì 汉语方言词汇 [Chinese dialect vocabularies]. Beijing: Wenzi Gaige 文字改革.
- 原始词表：北京大学语言学教研室编. 汉语方言词汇. 北京: 文字改革出版社, 1964.
- 调查年代：1950年代；出版年份：1964
- 记录标识：`cldf/forms.csv` 的 `ID` 字段，例如 `Beijing-48_chinesenewyearseve-1`
- 固定文件与 SHA-256 见 `data/upstream/beidasinitic/manifest.json`
- 简体检索键用的 OpenCC 对照表固定在 `data/upstream/opencc/manifest.json`

## 数量对照

| 项目 | 上游 | 导入结果 | 说明 |
| --- | --- | --- | --- |
| 北大词表概念 | 905 | 905 | 全部导入，概念名用上游释义 |
| 词形 | 18059 | 18059 | 每条词形一条记录，同地异称、同形异义都保留 |
| 调查点 | 18 | 18 | 全部导入，附坐标与方言分区；显示名用简体，上游写法保留在 `nameUpstream` |
| 历史记录 | — | 18 | 按时期复核，见[历史词例与缺口](adr/0008-historical-lexicon.md) |
| 记录合计 | — | 18077 | 检索数据 `data/lexicon-records.json` |

## 合并

重复输入 60 条，全部按记录标识合并，没有产生重复记录。

- 60 条：旧 data/forms_subset.csv 的记录已在全量数据中，按记录标识合并

重新运行导入脚本不会新增记录：脚本按记录标识登记，同一标识只保留一条。

## 无法索引

485 条记录没有可索引的汉字（词形为空或只有缺字占位符），仍按概念、调查地、音标和出处检索。

- 430 条：词形只有缺字占位符 囗，没有可索引的汉字
- 26 条：原始词表的词形栏为空，整理版词形字段只剩脚注编号
- 29 条：原书有音无字（原始词表以 ! 标注），整理版词形字段只剩脚注编号

受影响记录示例：`Meixian-806_ifirstpersonsingular-1`、`Chaozhou-882_alittle-1`、`Changsha-556_accumulate-1`、`Changsha-884_all-1`、`Chaozhou-350_automobile-2`
完整清单见 `data/lexicon-import-report.json` 的 `unindexable.recordIds`。

## 词形清理

- 143 条：词形末尾混入的调查点英文名（如“.Xiamen”）已去除
- 91 条：词形中混入的脚注编号已去除
- 863 条：词形含缺字占位符 囗，原样保留；只有占位符的记录不建词形索引

清理只针对数字化痕迹。原书字形与词形不同时保存在记录的 `sourceForm` 字段，占位符按上游原样保留（整理版写 `囗`，原始词表写 `!` 或 `□`）；音标保持上游原样。

## 概念名

- `151_sweetpotato`：上游释义“甘薯”，旧称 番薯 作为同义词保留
- 历史词例另列的概念包括本名、表字、茄子（东莞圆茄）、薯类（《图经》旧称）。
- 历史词例按时期分列为汉代 4 条、魏晋南北朝 6 条、宋代 4 条、明清 4 条。

## 双向查回示例

- 概念查词形：检索“茄子”，苏州同一调查点有 2 条记录（綠素、茄子），广州称“矮瓜”。
- 词形查概念：检索“矮瓜”，得到概念“茄子”，调查地广州，出处《汉语方言词汇》第 80 页，记录标识 `Guangzhou-159_eggplant-1`。
- 同形异义：词形“俺”对应 3 个概念（咱们、我、我们），分别保留。
