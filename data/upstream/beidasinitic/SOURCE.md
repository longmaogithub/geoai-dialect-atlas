# 上游数据来源：lexibank/beidasinitic v5.1

本目录保存上游文件的固定副本。`analysis/build_lexicon.py` 在导入前逐个校验 SHA-256，任何一个文件不一致都会中止导入，因此仓库内的检索数据可以离线复现。

| 项目 | 内容 |
| --- | --- |
| 整理版 | lexibank/beidasinitic v5.1，commit `6bb8f57330f3b28c126a633f2c2adc6d01d0f555` |
| 整理版 DOI | <https://doi.org/10.5281/zenodo.13149151> |
| 发布页 | <https://github.com/lexibank/beidasinitic/releases/tag/v5.1> |
| 许可 | CC-BY-4.0，全文见同目录 `LICENSE` |
| 原始著录 | Běijīng Dàxué 北京大学 (1964): Hànyǔ fāngyán cíhuì 汉语方言词汇 [Chinese dialect vocabularies]. Beijing: Wenzi Gaige 文字改革. |
| 原始词表 | 北京大学语言学教研室编. 汉语方言词汇. 北京: 文字改革出版社, 1964. |
| 调查年代 | 1950年代（上游 NOTES.md：18 dialect varieties, collected during the 1950s, digitized during 2012 and 2016） |
| 出版年份 | 1964 |
| 记录标识 | `cldf/forms.csv` 的 `ID` 字段，例如 `Beijing-48_chinesenewyearseve-1` |
| 取回日期 | 2026-12-12 |
| 取回地址 | <https://raw.githubusercontent.com/lexibank/beidasinitic/v5.1/> |

## 文件

| 文件 | 字节 | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `cldf/forms.csv` | 2252433 | `1e7e56677076da4936e2247fc08b5dc905f24030a115b87c0dbdde894481ca68` | 主数据源：每个调查点每个概念的一条词形，含音标 `Value` 与本字 `Benzi` |
| `cldf/parameters.csv` | 44075 | `e08c90929466b1a2f0b8c9af035887719e9c8f2418c70d47a0557f0d4c57d6f9` | 905 个概念的编号、英文名、中文释义 |
| `cldf/languages.csv` | 1915 | `b6410c7d5038605a99576d5efb9ae8285efab4dcef5eac7c3e08f6d4a816bf6c` | 18 个调查点的坐标与方言分区 |
| `raw/words.tsv` | 3888082 | `b725514a98076a55abbba52e54d08e7e849b1d66b44a9434c383f88bba53c318` | 原始词表：页码、原书字形、概念拼音、整理注记 |
| `LICENSE` | 18652 | `945fbcb37deca05bccd7c3ca0e261679f1f5373515504fdbad68f6f3cf6f49b9` | 上游 CC-BY-4.0 许可全文 |

同一份清单以机器可读的形式保存在 `manifest.json`，导入脚本读取的是该文件。

## 记录对应关系

CLDF 词形与原始词表按 `(DOCULECT, BEIDA_ID)` 分组对应：CLDF 一侧取记录标识末尾 `-N` 的序号，原始词表一侧取该组在 `raw/words.tsv` 内的出现顺序。导入时逐条校验本字与音标一致，不一致即中止，因此页码和原书字形不会错配。

## 与旧版本的关系

仓库此前引用 v5.0.1（DOI <https://doi.org/10.5281/zenodo.5119295>）。两个版本的 `cldf/forms.csv` 逐字节相同，`parameters.csv` 只有 3 个概念的 Concepticon 链接不同，因此 `analysis/run_analysis.py` 使用的旧版子集数据与本目录一致，无需重新运行。

## 更新到新版本

1. 从新版本标签下载 `cldf/forms.csv`、`cldf/parameters.csv`、`cldf/languages.csv`、`raw/words.tsv` 和 `LICENSE`，覆盖本目录。
2. 更新 `manifest.json` 的版本、commit、DOI、许可、文件字节数与 SHA-256。
3. 运行 `python analysis/build_lexicon.py`，再运行 `python -m unittest discover -s tests`。
4. 核对 `docs/beidasinitic-import-report.md` 中的数量对照，并按 `docs/adr/0001-pin-beidasinitic-cldf.md` 记录新的决策。
