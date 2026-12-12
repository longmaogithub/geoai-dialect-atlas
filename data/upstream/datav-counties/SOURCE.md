# 上游数据来源：ChinaGeoJson / DataV.GeoAtlas 行政边界

本目录不保存 25 MB 的完整归档，只保存固定 commit 的清单、SHA-256 与转发仓库的 MIT 许可。`analysis/build_dialect_regions.py` 按清单下载并校验归档，直接读取其中的 `county/`、`citys/`、`province/` JSON，生成 `data/county-geometry.json`。

| 项目 | 内容 |
| --- | --- |
| 转发仓库 | <https://github.com/zhChuXiao/ChinaGeoJson> |
| 固定 commit | `7aa2c5fabc6a892015625898c3482874b233f9de` |
| 归档 | <https://codeload.github.com/zhChuXiao/ChinaGeoJson/zip/7aa2c5fabc6a892015625898c3482874b233f9de> |
| 许可 | 转发仓库 MIT，全文见 `LICENSE-MIT.txt` |
| 上游 | 阿里云 DataV.GeoAtlas 行政区选择器 |
| 坐标系 | GCJ-02；构建时转为 WGS84，**不能**用于资料点 |
| 取回日期 | 2026-12-12 |

## 文件

| 文件 | 字节 | SHA-256 | 用途 |
| --- | --- | --- | --- |
| `china-geojson-7aa2c5f.zip`（不随仓库保存） | 25239399 | `dbaa7aa70e626eedab5606feb87958944d7d948dd3ac9d768d68df7cc2ddb2cc` | 行政区边界归档；构建时下载到临时目录并校验 |
| `LICENSE-MIT.txt` | 1064 | `df8936918b4bd265e3823db2e385c3ad2d449f889c1f62821d7a2c4534266f61` | MIT 许可全文 |

## 许可与再分发

转发仓库以 MIT 发布，但 **DataV.GeoAtlas 上游数据的再分发条款未在仓库中说明**。本仓库只把边界用于显示行政轮廓、按 `unitId` 关联县级归属，并在构建时做 GCJ-02 → WGS84 转换与简化；不把 DataV 原始 JSON 作为独立数据产品提供。若要在其他项目或商业场景再分发边界本身，请先核对 DataV.GeoAtlas 的现行条款。

## 口径

- 县界按“省 + 县名”匹配，必要时用 `acroutes[2]` 的地级市名消歧；只有唯一匹配时才落几何。
- 同名区县无法消歧、台湾/香港/澳门及新疆白杨市等无对应要素时，保留名录而不画边界，也不改用点代替。
- 坐标转换只针对边界；现有 18 个调查点已是 WGS84，不做偏移。
- 简化容差 0.008°（约 0.9 km），输出保留 4 位小数。

## 更新到新版本

1. 确认新 commit 的归档仍可公开下载，并核对上游条款是否有变化。
2. 更新 `manifest.json` 的 commit、归档 URL、字节数与 SHA-256。
3. 运行 `python analysis/build_dialect_regions.py`，再运行 `python -m unittest discover -s tests` 与 `python tests/verify_map.py`。
4. 检查 `data/dialect-import-report.json` 的 `geometry.skipped` 与无几何单位数量；变化需在 ADR 0003 记录。
