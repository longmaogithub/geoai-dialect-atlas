# 上游数据来源：Map of sinitic languages full-en

本目录保存 Wikimedia Commons 的固定副本。`analysis/build_dialect_regions.py` 解析 SVG 色块，配准并简化后生成 `data/dialect-ranges.geojson` 与网页里的示意范围。

| 项目 | 内容 |
| --- | --- |
| 文件 | Map of sinitic languages full-en.svg |
| 作者 | Wyunhe |
| 发布 | 2011-05-10，Wikimedia Commons |
| 文件页 | <https://commons.wikimedia.org/wiki/File:Map_of_sinitic_languages_full-en.svg> |
| 许可 | CC-BY-3.0（页面同时标注 GFDL），全文见同目录 `LICENSE` |
| 取回日期 | 2026-12-12 |
| 取回地址 | <https://upload.wikimedia.org/wikipedia/commons/8/8a/Map_of_sinitic_languages_full-en.svg> |

## 文件

| 文件 | 字节 | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `map-of-sinitic-languages-full-en.svg` | 185065 | `d5b66b53b5f4f8a545915c12268885e83f6c45611647440398f38c912f817ef3` | 方言色块示意图（英文标注） |
| `LICENSE` | 19467 | `e6bc9e9c474700b708f568bac9e5a8a9bcb2b1dad53442f5ba449fcb848b8e76` | CC BY 3.0 许可全文 |

同一份清单以机器可读形式保存在 `manifest.json`。

## 配准与简化

- 在 SVG 中读取 22 个英文城市标签及其圆点，与 WGS84 城市坐标做薄板样条（TPS）配准；另有未命名的控制圆点不参与拟合。
- 留一法平均残差约 0.77°，最大 3.82°（乌鲁木齐，位于图幅边缘且投影变形最大）。
- 按 SVG 填充色聚类为 10 个有范围的大区；贝塞尔曲线展平、多边形合并后按 0.02° 简化。
- 结果是**示意范围**：不能当作调查边界、行政边界或精确面积使用。控制城市验证明细见 `data/dialect-import-report.json` 的 `rangeRegistration`。

## 署名要求

网页的“资料来源”面板和 `data/dialect-atlas.js` 的 `meta.sources.sinitic2011` 均保留作者、年份、许可与文件页链接。再分发派生范围时请保留同样的署名与许可说明。

## 更新到新版本

1. 从 Wikimedia Commons 下载新的 SVG 与许可文本，覆盖本目录。
2. 更新 `manifest.json` 的发布信息、字节数与 SHA-256。
3. 运行 `python analysis/build_dialect_regions.py`，检查配准残差与 `ranges` 要素数量。
4. 若控制城市或色块分类变化，先更新 `analysis/build_dialect_regions.py` 的 `CONTROL_CITIES` 与 `GROUP_DEFS`，并在 ADR 0003 记录原因。
