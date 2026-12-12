# 基于GeoAI的可互动中国汉语方言演变动态地图

这是南京大学地理科学专业GeoAI课程大作业。项目以汉语方言区域的历史演变为主线，把具体词汇和语音记录作为可查询证据，并使用空间聚类、随机森林、空间自相关和历史文本识别方法组织材料。

## 项目内容

- 五个时期：汉代、魏晋南北朝、宋代、明清、近现代
- 三级缩放：全国（方言区域、接触带与迁徙）、城区（调查点、道路与水系）、街巷（街道名、地标与坐标）
- 近现代分区核对：16 个方言大区、10 个示意范围、2,957 个县/市边界；范围与县级归属分开表达，可回到原始 TSV 行号
- 词语时空检索：两部词表共 22,361 条调查记录，另有 9 条历史文献词例，按概念、方言词、时代和方言区双向查询，并打开资料出处
- GeoAI分析：空间约束层次聚类、随机森林、Moran's I、邻域加权表面
- 研究论文：Word与PDF版本，正文使用宋体
- 交互底图：OpenStreetMap 标准图层，可切换 OpenTopoMap 地形图层，按服务商要求保留署名
- 中国标准地图：审图号GS(2022)4307号，作为静态对照图保留，底图边界未作改动

## 本地运行

网页为静态项目，可在仓库根目录运行：

```bash
python -m http.server 8000
```

浏览器访问 `http://localhost:8000`。

## 交互地图

- 引擎：Leaflet 1.9.4，随仓库放在 `vendor/leaflet/`，没有构建步骤。
- 底图：默认 OpenStreetMap 标准图层，可切换 OpenTopoMap 地形图层；署名按服务商要求显示在地图右下角。底图显示的是现代地名。
- 三个尺度：缩放级别低于 9 为全国（方言区域、接触带、迁徙方向和资料点），9 到 13 为城区（资料点名称，底图为道路与水系），14 及以上为街巷（街道名、地标和资料点坐标）。
- 坐标系：调查点和历史资料点是 WGS84 经纬度（EPSG:4326），底图瓦片和引擎是 Web 墨卡托（EPSG:3857），两者一致，不做偏移校正；记录在 `data/atlas-data.js` 的 `crs` 字段。
- 资料点：点击调查点显示地名、时期和来源，历史层点选图例或地图可核对原称、年代、释地依据、空间精度和原文链接。切换五个时期不改变地图中心和比例尺。
- 历史分期见 [四期来源与回查清单](docs/adr/0005-historical-geography.md)。低于 9 级显示文献区域、接触带和迁徙方向，低于 12 级显示可考城址。待考原称在图例名录中查看。运行 `python tests/verify_history.py` 可在桌面和手机视口核对四期。
- 断网或底图服务加载失败时，地图上方显示可识别的状态并提供“重试”，调查点和历史资料仍可查看。

## 词表调查点覆盖

在“词语时空检索”上方选择方言大区或方言区，可以核对加入刘俐李等词表前后的地点、概念、来源和待补省区。两表合计 25 个地点，覆盖 10 个大区、16 个方言区。新增南京、哈尔滨、荣成、太原、绩溪、娄底和桂林。12 个两表同收的调查地各计一次。桂林按整理版 Pinghua 归入平话。

选择“南京”，输入“膝”，可见“膝蓋骨、波羅蓋、褲膝頭”。清除筛选后直接搜“波罗盖”可回查原记录 `Nanjing-153_knee-2`，见[固定词表](data/upstream/liusinitic/cldf/forms.csv)第 1552 行。2007 年为出版年，整理版未注明逐点调查时间。地图使用市县级概位。分区与空白见[完整覆盖清单](docs/survey-coverage.md)和[计数方法](docs/adr/0006-survey-coverage.md)。

## 交界调查

点击近现代地图右上角的“丹徒—丹阳交界”，比较否定词在江淮官话一侧、混用点、吴语一侧及南部官话岛的读法。图例和地图都可打开原文对应页。交界调查从 184 点中选示 4 点，同言线和过渡带按两项语言特征的分布示意，12 级起收起。调查时段、编号分歧和定位精度见 [交界调查依据](docs/adr/0004-contact-study.md)。

## 近现代分区核对

近现代层有两类不能互相替代的证据：

- **示意范围**：2011 年 Wikimedia 英文示意图，经 22 个城市薄板样条配准，10 个方言大区各一块。它只说明大致格局，不是调查边界；留一法平均误差约 0.771°。
- **县级归属**：2012 年《中国语言地图集（第2版）·汉语方言卷》的县级属性，使用 2025 年 Zenodo 整理表（DOI 10.5281/zenodo.15897647）。共 3,615 条去重路径、2,982 个单位，其中 2,957 个有行政边界。

缩放低于 7 级显示全国示意范围和 25 个资料点；达到 7 级后隐藏范围色块，改按县界填色。两种尺度共用同一个选区，切换后名称、年代和来源保持不变。同一县有多条记录时并列保留，地图不按县名把县内村镇分配给某一种方言；25 个词表调查点与交界调查分列。台湾 22 个县市、香港、新疆新星市/白杨市没有 DataV 边界，保留为无几何名录。数据口径和算法选择见 `docs/adr/0003-dialect-evidence-layers.md`，数量与质量标记见 `docs/language-atlas-import-report.md`。

## 复现GeoAI分析

安装依赖后运行：

```bash
pip install -r requirements.txt
python analysis/run_analysis.py
python analysis/build_lexicon.py
python analysis/build_surveys.py
```

结果写入 `output/analysis-results.json`，空间分布图写入 `output/sweet-potato-spatial-pattern.png`；词语检索数据写入 `data/lexicon-records.json`，导入报告写入 `docs/beidasinitic-import-report.md`。

补充词表构建读取仓库已有的北大词表与近现代分区产物，生成 `data/survey-supplement.json`、`data/survey-coverage.json` 和覆盖清单。空间分析沿用北大词表 18 点的原始样本。

近现代分区由固定源表与示意图重建：

```bash
# 首次重建需要本地 ChinaGeoJson 归档（约 25 MB）；省略 --datav-zip 时按固定 commit 下载
python analysis/build_dialect_regions.py --datav-zip /path/ChinaGeoJson.zip
python analysis/build_dialect_regions.py --check   # 离线核对已提交产物，不读取归档
```

## 测试

```bash
python -m unittest discover -s tests
node --test tests/lexicon-search.test.js
python analysis/build_lexicon.py --check
python analysis/build_surveys.py --check
python analysis/build_dialect_regions.py --check
```

第一项核对导入结果、县级分区与已提交产物，第二项核对浏览器端检索模块；三个 `--check` 只核对已提交数据与固定源表是否一致，不访问网络。

地图功能用 Playwright 核对，瓦片请求全部由脚本生成的 SVG 瓦片应答，不访问在线底图服务：

```bash
pip install playwright
python -m playwright install chromium
python tests/verify_map.py
python tests/verify_dialect.py
python tests/verify_contacts.py
python tests/verify_surveys.py
```

`verify_map.py` 覆盖滚轮缩放与拖动、双指缩放与平移、三个尺度、点位与瓦片的叠加位置、资料点气泡、五个时期切换、底图署名与切换、断网与加载失败状态，共 43 项检查，截图写入 `output/map-verify/`；`--skip-slow` 跳过需要等待 12 秒的超时测试。`verify_dialect.py` 覆盖范围与县级归属分离、两种尺度同一选区、一县六种方言并列、无边界县市、只有县级记录的方言群和案例回跳，共 14 项检查，截图写入 `output/dialect-verify/`。

## 数据来源

1. 北京大学. 汉语方言词汇. 文字改革出版社, 1964.
2. CLDF整理版 v5.1：<https://doi.org/10.5281/zenodo.13149151>（CC-BY-4.0，固定副本与校验值见 `data/upstream/beidasinitic/SOURCE.md`；此前引用的 v5.0.1 <https://doi.org/10.5281/zenodo.5119295> 与 v5.1 的 `cldf/forms.csv` 逐字节相同）
3. OpenCC TSCharacters ver.1.4.2（Apache-2.0），用于生成简体检索键，固定副本与校验值见 `data/upstream/opencc/manifest.json`
4. 孙光旭, 张义. 基于时态GIS的中国历史方言地理信息系统构建. 淮北师范大学学报, 2022.
5. Yang C, et al. Large-scale lexical and genetic alignment supports a hybrid model of Han Chinese demic and cultural diffusions. Nature Human Behaviour, 2024. <https://doi.org/10.1038/s41562-024-01886-9>
6. Wyunhe. Map of sinitic languages full-en. Wikimedia Commons, 2011. CC BY 3.0. <https://commons.wikimedia.org/wiki/File:Map_of_sinitic_languages_full-en.svg>（固定副本与配准参数见 `data/upstream/sinitic-map/`）
7. 中国社会科学院语言研究所等. 中国语言地图集（第2版）·汉语方言卷. 商务印书馆, 2012；县级整理表：Jing Liwen, 2025, CC BY 4.0, <https://doi.org/10.5281/zenodo.15897647>（固定副本见 `data/upstream/language-atlas-county/`）
8. ChinaGeoJson（DataV.GeoAtlas 转发）. 县级行政边界, commit `7aa2c5f`, 转发仓库 MIT；上游数据条款需另行核对。构建时由 GCJ-02 转为 WGS84，仅用于显示轮廓（说明见 `data/upstream/datav-counties/`）
9. 刘俐李、王洪钟、柏莹. 现代汉语方言核心词·特征词集. 南京，凤凰，2007. [lexibank/liusinitic v1.4](https://doi.org/10.5281/zenodo.13254682)，CC BY 4.0，见[固定副本说明](data/upstream/liusinitic/SOURCE.md)。

## 地图使用说明

网页中的交互地图以 OpenStreetMap 瓦片为底图，没有审图号；课程展示和进一步公开使用时应遵守地图审核与审图号标注要求。标准地图（审图号 GS(2022)4307）保持原图状态，作为页面下方的静态对照图，方言区域、迁徙线和证据点不再叠在它上面。
