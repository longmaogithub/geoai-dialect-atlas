# 基于GeoAI的可互动中国汉语方言演变动态地图

这是南京大学地理科学专业GeoAI课程大作业。项目以汉语方言区域的历史演变为主线，把具体词汇和语音记录作为可查询证据，并使用空间聚类、随机森林、空间自相关和历史文本识别方法组织材料。

## 项目内容

- 五个时期：汉代、魏晋南北朝、宋代、明清、近现代
- 三级缩放：主要方言区域、接触带与迁徙、历史文献与调查点
- 词语时空检索：按概念、称谓、时代和方言区查询，并打开资料出处
- GeoAI分析：空间约束层次聚类、随机森林、Moran's I、邻域加权表面
- 研究论文：Word与PDF版本，正文使用宋体
- 中国标准地图：审图号GS(2022)4307号，底图边界未作改动

## 本地运行

网页为静态项目，可在仓库根目录运行：

```bash
python -m http.server 8000
```

浏览器访问 `http://localhost:8000`。

## 复现GeoAI分析

安装依赖后运行：

```bash
pip install numpy matplotlib scikit-learn
python analysis/run_analysis.py
python analysis/build_lexicon.py
```

结果写入 `output/analysis-results.json`，空间分布图写入 `output/sweet-potato-spatial-pattern.png`。

## 数据来源

1. 北京大学. 汉语方言词汇. 文字改革出版社, 1964.
2. CLDF整理版：<https://doi.org/10.5281/zenodo.5119295>
3. 孙光旭, 张义. 基于时态GIS的中国历史方言地理信息系统构建. 淮北师范大学学报, 2022.
4. Yang C, et al. Large-scale lexical and genetic alignment supports a hybrid model of Han Chinese demic and cultural diffusions. Nature Human Behaviour, 2024. <https://doi.org/10.1038/s41562-024-01886-9>

## 地图使用说明

网页中的标准地图底图保持原图状态，方言区域、迁徙线和证据点以网页叠加层呈现。课程展示和进一步公开使用时应遵守地图审核与审图号标注要求。
