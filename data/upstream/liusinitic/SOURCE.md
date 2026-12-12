# 刘俐李等词表的固定副本

- 原著为刘俐李、王洪钟、柏莹《现代汉语方言核心词·特征词集》，南京，凤凰，2007 年。书目信息来自 [sources.bib](cldf/sources.bib) 的 `Liu2007`。调查资料的采集者与整理者见[原仓库说明](README.md)。
- CLDF 整理版为 [lexibank/liusinitic v1.4](https://github.com/lexibank/liusinitic/tree/v1.4)，[DOI 10.5281/zenodo.13254682](https://doi.org/10.5281/zenodo.13254682)，许可 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，见 [LICENSE](LICENSE) 和[元数据](cldf/cldf-metadata.json)。
- 本目录原样保存许可、说明、CLDF 元数据、书目及三张表。[manifest.json](manifest.json) 记录 7 个文件的字节数和 SHA-256。仓库没有镜像 CLDF 其他数据表或工作目录，元数据用于核对书目与许可。
- [languages.csv](cldf/languages.csv) 提供 19 地的坐标、Glottocode 和分区名。[parameters.csv](cldf/parameters.csv) 提供 203 条概念记录。[forms.csv](cldf/forms.csv) 提供 4,302 条词形，均具有原始 ID、音标和来源。上游未列各地调查时间与逐条书页。2007 年用于标明出版时间。
- 项目派生数据合并同地标识，移除词形分隔空格，生成简体检索键，区分同名概念，保留原始字段。清理和统计详见[调查资料决策](../../../docs/adr/0006-survey-coverage.md)。再利用时请保留上述署名、版本、许可和改动说明。
