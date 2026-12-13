# 上游数据来源：漢字音典（MCPDict）方言字表

本目录保存 MCPDict 固定 commit 的字表与调查点元数据副本。`analysis/build_survey_corpus_ext.py` 在导入前逐个校验 SHA-256，解析结果写入 `data/survey-corpus-ext.json`。

| 项目 | 内容 |
| --- | --- |
| 数据集 | 漢字音典（MCPDict）`tools/tables/output/` 下的字表 TSV 与 `_詳情.json` |
| 作者 | osfans 等（MCPDict 项目） |
| 仓库 | <https://github.com/osfans/MCPDict> |
| 固定 commit | `d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac` |
| 取回地址 | <https://raw.githubusercontent.com/osfans/MCPDict/d8e44cd3bc377493a13dc6b34ec4e8f41583b7ac/tools/tables/output/> |
| 许可 | MIT，全文见同目录 `LICENSE` |
| 记录标识 | 字表 TSV 行号（表头 `#漢字	音標	解釋` 为第 1 行） |
| 取回日期 | 2026-12-13 |

## 文件

| 文件 | 字节 | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `_詳情.json` | 5660397 | `1913f5e5b5332b07` 起，完整值见 `manifest.json` | 3,478 个调查点的元数据：經緯度、省市縣鎮村、地圖集二分區、音典分區、行政區級別、字表格式、字表來源、錄入人 |
| `LICENSE` | 1073 | 完整值见 `manifest.json` | MIT 许可全文 |
| `tables/*.tsv` | 共 120 个，合计约 2.7 MB | 逐个登记在 `manifest.json` | 字表本体，文件名即 MCPDict「簡稱」 |

120 张字表分三类：91 张对应 `data/survey-corpus-ext.json` 里已有坐标、没有词条的调查点；22 张对应儋州话、乡话、军话、迈话、疍家话五个此前没有任何调查点的大区；7 张是徐州片（徐州、徐州汴塘、沛縣、睢寧、邳州、豐縣、新沂），只走词条管道。逐个文件的字节数与 SHA-256 以机器可读形式保存在 `manifest.json`，本文件不重复列出。

## 字段与口径

- 字表 TSV 固定三列：`#漢字`、`音標`、`解釋`。`解釋` 为空的行没有概念，丢弃。
- 字音管道（`sourceId=mcpdict`）：首列是 `□` 或为空的行没有字形，解析时丢弃。
- 词条管道（`sourceId=mcpdict-words`，目前只对徐州 7 张字表开）：按 `解釋` 的写法分三类，只采 A、C 两类。
  - A 类：首列是 `□`，有音无字。`word` 照录 `□`，`note` 记「原文无字形」；`concept` 照录解釋，`~` 不替换（字头本身没有字形）。
  - C 类：首列是单字，解釋里没有 `~` 词形，`word` 照录字头。
  - B 类（解釋含 `~` 词形）不采：整词音标只能靠同表另一个字的读音拼出来，拼错等于编造。
- `concept` 一律照录字表解釋，不做概念归一；释义到概念的映射草案放在仓库外，未经确认不写进数据。
- `經緯度` 是百度 BD-09 坐标，导入时按 BD-09 → GCJ-02 → WGS84 两步换算，与 ADR 0010 记录的换算路径一致。
- `地圖集二分區` 与 `音典分區` 是 MCPDict 的分区标签，**不**改写成仓库的 16 大区口径；原值写进调查点的 `notes`，`group` / `region` / `subregion` 按 `地圖集二分區` 以「－」拆开并做繁简转换后填入。
- `省` / `市` / `縣` / `鎮` / `村` 由不同人维护，导入时按 `data/upstream/language-atlas-county/county-records.csv` 的 2023 年口径补全省、市、县后缀，理由写在该调查点的 `notes` 里。
- 以 `*` 开头的鎮、村取值（`*水上`、`*散居`）不是行政单位，导入时置空，原值留在 `notes`。

## 更新到新版本

1. 从新的 commit 下载 `_詳情.json`、`LICENSE` 与需要的字表，覆盖本目录。
2. 更新 `manifest.json` 的 commit、字节数与 SHA-256（以及本文件此表）。
3. 运行 `python analysis/build_survey_corpus_ext.py`，再运行 `python analysis/build_place_admin.py`、`python analysis/build_pinyin.py` 与 `python -m unittest discover -s tests`。
4. 核对 `docs/adr/0010-survey-corpus-ext.md` 与 `docs/sources-modern.md` 里的数量；口径变化需在 ADR 0010 记录。
