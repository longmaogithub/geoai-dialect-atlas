# 上游数据来源：县级行政单位方言数据集

本目录保存 Zenodo 记录的固定副本。`analysis/build_dialect_regions.py` 在导入前校验 SHA-256，导入数量与质量标记写入 `data/dialect-import-report.json` 和 `docs/language-atlas-import-report.md`。

| 项目 | 内容 |
| --- | --- |
| 数据集 | 《中国语言地图集（第2版）汉语方言卷》县级行政单位方言数据集 |
| 作者 | Jing, Liwen（中山大学） |
| 发布 | 2025-07-15，Zenodo |
| DOI | <https://doi.org/10.5281/zenodo.15897647> |
| 记录页 | <https://zenodo.org/records/15897647> |
| 许可 | CC-BY-4.0，全文见同目录 `LICENSE` |
| 原始依据 | 中国社会科学院语言研究所等编. 中国语言地图集（第2版）·汉语方言卷. 北京: 商务印书馆, 2012. |
| 记录标识 | 原始 TSV 行号（表头为第 1 行） |
| 取回日期 | 2026-12-12 |
| 取回地址 | <https://zenodo.org/records/15897647/files/county-records.csv> |

## 文件

| 文件 | 字节 | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `county-records.csv` | 338758 | `96efa992fbf5ac435848270e84549ddffc109f8c446202d502a6706a7c449d8e` | 县级方言归属主表（UTF-8 带 BOM，制表符分隔） |
| `LICENSE` | 18657 | `9ba9550ad48438d0836ddab3da480b3b69ffa0aac7b7878b5a0039e7ab429411` | CC BY 4.0 许可全文 |

同一份清单以机器可读形式保存在 `manifest.json`。

## 字段与口径

表头为 `省编码	省（2023）	市编码（2023）	地级市（2023）	县编码	县	方言大区	方言区	方言片	方言小片`。地级汇总记录的“县”等于地级市名，或县编码以 `00` 结尾；其余按县级单位处理。直辖市的“地级市”列填区名，导入时归到市，但边界匹配仍按省 + 县名。

同一县出现多行时，全部记录并列保留，不按县名把县内村镇分配给某一种方言。原始表的“方言大区”列有 9 行误写为“县级/地级”，导入时按方言区归入官话并保留 `group-field-anomaly` 标记；县码缺失、县码与县名不匹配等行也只做标记，不改写原值。

## 更新到新版本

1. 从新的 Zenodo 版本下载 `county-records.csv` 与 `LICENSE`，覆盖本目录。
2. 更新 `manifest.json` 的版本、DOI、字节数与 SHA-256（以及 `SOURCE.md` 此表）。
3. 运行 `python analysis/build_dialect_regions.py`，再运行 `python -m unittest discover -s tests` 与 `python tests/verify_map.py`。
4. 核对 `docs/language-atlas-import-report.md` 的数量与质量标记；口径变化需在 `docs/adr/0003-dialect-evidence-layers.md` 记录。
