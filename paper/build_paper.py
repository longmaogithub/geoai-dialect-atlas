from __future__ import annotations

import json
from pathlib import Path

import matplotlib.pyplot as plt
from matplotlib import font_manager
from matplotlib.patches import Ellipse
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor


ROOT = Path(__file__).resolve().parents[1]
PAPER = ROOT / "paper"
OUTPUT = ROOT / "output"
ASSETS = ROOT / "assets"


def set_run_font(run, name="宋体", size=12, bold=False):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:eastAsia"), name)
    run.font.size = Pt(size)
    run.bold = bold


def set_cell_text(cell, text, bold=False, size=10.5):
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = p.add_run(str(text))
    set_run_font(r, size=size, bold=bold)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def set_repeat_table_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tbl_header = OxmlElement("w:tblHeader")
    tbl_header.set(qn("w:val"), "true")
    tr_pr.append(tbl_header)


def add_page_number(paragraph):
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = paragraph.add_run()
    fld_char1 = OxmlElement("w:fldChar")
    fld_char1.set(qn("w:fldCharType"), "begin")
    instr_text = OxmlElement("w:instrText")
    instr_text.set(qn("xml:space"), "preserve")
    instr_text.text = " PAGE "
    fld_char2 = OxmlElement("w:fldChar")
    fld_char2.set(qn("w:fldCharType"), "end")
    run._r.extend([fld_char1, instr_text, fld_char2])
    set_run_font(run, size=9)


def add_title(document, text):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(16)
    r = p.add_run(text)
    set_run_font(r, size=20, bold=True)


def add_heading(document, text, level=1):
    p = document.add_paragraph()
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_before = Pt(13 if level == 1 else 8)
    p.paragraph_format.space_after = Pt(6)
    r = p.add_run(text)
    set_run_font(r, size=15 if level == 1 else 12, bold=True)
    return p


def add_body(document, text, indent=True):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    p.paragraph_format.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    p.paragraph_format.first_line_indent = Pt(24) if indent else Pt(0)
    p.paragraph_format.space_after = Pt(3)
    r = p.add_run(text)
    set_run_font(r, size=11)
    return p


def add_caption(document, text):
    p = document.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(8)
    r = p.add_run(text)
    set_run_font(r, size=9.5)


def make_evolution_figure():
    map_path = ASSETS / "china-standard-map-gs2022-4307.jpg"
    image = plt.imread(map_path)
    font = font_manager.FontProperties(fname="/usr/share/fonts/opentype/noto/NotoSerifCJK-Regular.ttc")
    eras = [
        ("汉代", [(109,35.5,8,4.8),(118,36.7,6,3.7),(115.5,40.5,7.5,4.4),(112,29.7,8,4.7),(120,30.2,5.5,4.4),(104.5,30.6,6.5,4.7),(112.5,23.5,7.2,3.8)]),
        ("魏晋南北朝", [(112.5,36.2,13.5,7.3),(118.7,32.5,7.5,4.2),(120.2,29.5,5.2,4.6),(112,28.7,7.5,4.4),(104.5,30.5,6.2,4.5),(118.4,25.7,4.3,3.6)]),
        ("宋代", [(113.5,38.5,16,7.7),(120.2,30.8,5.4,4.2),(112.2,27.8,4.7,4),(116,27.7,4,4),(118.7,25.6,4.2,3.6),(112.8,23.2,5,3.5),(115.5,25.3,4.5,3.5)]),
        ("明清", [(113.5,39.2,16.5,7.4),(118,32.5,7,3.7),(104.5,29,8.5,6),(120.2,30.6,5,4),(112.2,27.5,4.5,3.8),(116,27.6,4,3.8),(118.7,25.5,4.2,3.8),(112.7,23.1,5.2,3.4)]),
        ("近现代", [(112.5,36.5,17,10),(112.5,37.5,5,4.3),(120.2,30.3,4.7,4),(118,29.8,2.4,2.1),(116,27.5,3.8,3.8),(112.2,27.3,4.2,3.8),(118.5,25.4,4,3.8),(112.7,23,4.8,3.3),(115.4,25.2,4,3.2)]),
    ]
    colors = ["#c76b4b", "#d79a45", "#4b8f8c", "#8d6a9f", "#6e8f77", "#4e7fa3", "#b98555", "#74955b", "#a88458"]

    def project(lon, lat):
        return 180 + ((lon - 73) / 62) * 1180, 95 + ((54 - lat) / 36) * 720

    fig, axes = plt.subplots(2, 3, figsize=(13.2, 7.7), dpi=180)
    for ax, (name, regions) in zip(axes.flat, eras):
        ax.imshow(image)
        for idx, (lon, lat, rx, ry) in enumerate(regions):
            x, y = project(lon, lat)
            ellipse = Ellipse(
                (x, y),
                width=(rx / 62) * 1180 * 2,
                height=(ry / 36) * 720 * 2,
                facecolor=colors[idx % len(colors)],
                edgecolor=colors[idx % len(colors)],
                linewidth=1.2,
                alpha=.28,
            )
            ax.add_patch(ellipse)
        ax.set_title(name, fontproperties=font, fontsize=12, pad=6)
        ax.axis("off")
    axes.flat[-1].axis("off")
    axes.flat[-1].text(.5, .57, "时间切换", ha="center", fontproperties=font, fontsize=18, color="#254a46")
    axes.flat[-1].text(.5, .43, "区域层  接触层  证据层", ha="center", fontproperties=font, fontsize=10, color="#687571")
    fig.tight_layout(pad=1.2)
    path = OUTPUT / "five-era-evolution.png"
    fig.savefig(path, bbox_inches="tight", facecolor="#f5f1e7")
    plt.close(fig)
    return path


def build_document():
    results = json.loads((OUTPUT / "analysis-results.json").read_text(encoding="utf-8"))
    figure = make_evolution_figure()
    doc = Document()
    section = doc.sections[0]
    section.page_width = Cm(21.0)
    section.page_height = Cm(29.7)
    section.top_margin = Cm(2.4)
    section.bottom_margin = Cm(2.4)
    section.left_margin = Cm(2.6)
    section.right_margin = Cm(2.6)
    section.header_distance = Cm(1.2)
    section.footer_distance = Cm(1.2)
    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "宋体"
    normal._element.rPr.rFonts.set(qn("w:eastAsia"), "宋体")
    normal.font.size = Pt(11)

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    hr = header.add_run("GeoAI课程大作业")
    set_run_font(hr, size=9)
    hr.font.color.rgb = RGBColor(112, 112, 112)
    add_page_number(section.footer.paragraphs[0])

    add_title(doc, "基于GeoAI的可互动中国汉语方言演变动态地图")
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(28)
    for text in ["课程：地理智能导论（GeoAI）", "专业：地理科学", "作者：杨宝鑫", "日期：2026年12月"]:
        r = p.add_run(text + "\n")
        set_run_font(r, size=11)

    add_heading(doc, "摘要")
    add_body(doc, "汉语方言区域是人口迁徙、地理阻隔、行政联系与语言接触长期共同作用的结果。现有方言地图以静态分区为主，历史材料又分散在方言调查、韵书、地方志和语言史研究中，因而难以在同一界面中连续观察区域变化并追溯判断依据。本文设计并实现一套基于GeoAI的可互动中国汉语方言演变动态地图，以汉代、魏晋南北朝、宋代、明清和近现代为五个观察时期，把方言区域的形成、扩展、收缩和接触作为研究主线，把具体词语、语音记录和调查点作为证据层。研究建立“时期、地点、语言特征、来源、可信度”数据结构，使用历史文本区域识别、空间约束层次聚类、随机森林、Moran's I和邻域加权表面等方法组织与分析材料。互动地图按照缩放等级显示主要方言区域、接触带与迁徙方向、历史文献和现代调查点，并提供按词语、时代和方言区筛选的时空检索。以18个现代调查点的“番薯”词形为案例，Moran's I为0.6417，43 758种组合的精确单侧检验p值为0.000206，表明该词形具有显著空间聚集；空间分块随机森林准确率为77.8%。研究结果说明，GeoAI能够把分散语言材料转换为可计算的时空证据，并把区域重建、算法结果和原始记录放在同一张可查询地图中。")
    add_body(doc, "关键词：GeoAI；汉语方言；历史地理；动态地图；空间聚类；随机森林", indent=False)

    add_heading(doc, "1 引言")
    add_body(doc, "汉语方言的地理格局具有明显的历史累积性。北方通语与官话的扩展、南方主要方言的形成、江淮和长江中游接触带的变化，都与人口移动、政治中心转移、交通网络和山川阻隔有关。静态方言地图适合描述某一时期的分布，却难以连续回答三个问题：一个方言区域在不同历史时期如何变化，这种变化由哪些材料支持，算法能否从调查点和文本中识别稳定的空间结构。")
    add_body(doc, "孙光旭、张义提出使用时态GIS整合历史方言材料，强调历史方言地理信息系统应重视特征分布和动态查询。2024年发表的大规模汉语方言研究对926个调查点和1018个词汇特征进行了量化和空间投影，说明方言多样性与地理距离、山川阻隔和人口扩散具有密切关系。这些研究为本项目提供了清晰方向：把方言史材料转化为时空数据库，再使用GeoAI方法寻找区域结构和变化线索。")
    add_body(doc, "本项目聚焦方言区域的历史演变。具体词语在地图中承担证据作用：用户在总览层看到区域格局，在中层看到接触带和迁徙线，在细节层查看同一概念在不同地点的词形及其来源。这样的组织方式把“区域怎样变化”和“依据是什么”连接起来，也让课程中学习的聚类、分类、空间验证和可视化方法进入完整研究流程。")

    add_heading(doc, "2 选题背景与研究意义")
    add_heading(doc, "2.1 选题背景", level=2)
    add_body(doc, "从扬雄《方言》开始，中国已经形成持续两千多年的地域语言记录传统。后世韵书、字书、地方志、笔记和现代方言调查积累了大量材料。材料的时间粒度、地点尺度和记录方式各不相同，适合用时空数据库统一整理。交互地图可以在保持来源信息的同时，用时间轴和缩放层级呈现不同尺度的知识。")
    add_body(doc, "本人对语言学长期感兴趣，也希望在地理科学课程中研究语言现象的空间维度。现有公开成果中可以看到现代方言分区图、语言调查数据库和历史GIS框架，但同时具备历史时期切换、地图缩放、证据查询与GeoAI分析展示的完整成品较少。因此，本项目把互动地图作为研究成果本身，同时配套可复现算法和研究论文。")
    add_heading(doc, "2.2 研究意义", level=2)
    add_body(doc, "第一，项目为历史语言材料提供统一的时空组织方式。每条记录都关联时期、地点、语言特征和来源，区域重建能够回到具体证据。第二，项目把方言演变与人口迁徙、地理屏障和行政联系放在同一空间框架中，有助于理解语言变化背后的地理过程。第三，项目展示GeoAI在文化地理和历史语言学中的应用路径：机器学习负责识别模式，空间统计负责验证聚集，交互地图负责表达多尺度结果。第四，成果采用公开代码和可复现数据流程，便于继续扩充调查点、词汇概念和历史时期。")

    add_heading(doc, "3 研究数据")
    table = doc.add_table(rows=1, cols=4)
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    table.style = "Table Grid"
    headers = ["数据类型", "主要内容", "用途", "来源"]
    for cell, text in zip(table.rows[0].cells, headers):
        set_cell_text(cell, text, bold=True)
    set_repeat_table_header(table.rows[0])
    rows = [
        ["历史方言材料", "区域词、语音描述、地方志方言记录", "重建各时期区域与证据点", "《方言》、韵书、地方志及已有研究"],
        ["现代方言调查", "18个调查点、坐标、词形和方言归属", "聚类、分类和空间统计", "北京大学《汉语方言词汇》CLDF版"],
        ["历史地理材料", "迁徙、行政联系、山川与交通", "解释区域扩展、收缩与接触", "历史地理研究与CHGIS思路"],
        ["地图底图", "中国标准地图", "全国尺度地图表达", "审图号GS(2022)4307号"],
    ]
    for row_values in rows:
        row = table.add_row()
        for cell, text in zip(row.cells, row_values):
            set_cell_text(cell, text, size=9.5)

    add_body(doc, "现代算法实验使用北京大学1964年《汉语方言词汇》的CLDF整理版。数据版本为v5.0.1，DOI为10.5281/zenodo.5119295。本项目提取18个带坐标的方言调查点，并以“茄子”“老虎”“番薯”三个概念构建演示性词汇距离。词形先删除空格并进行少量异体字统一，再按地点和概念组成词形集合。")
    add_body(doc, "历史区域层按照五个时期组织。汉代主要使用秦晋、齐鲁、燕赵、荆楚、吴越、巴蜀和岭南等宽泛区域；魏晋南北朝突出洛下与金陵两个语音中心及南北接触；宋代显示南方主要方言格局逐渐清晰；明清强调官话扩展和闽、粤、客家等随迁徙传播；近现代采用主要汉语方言区域框架。历史边界以渐变区域表达，可信度由来源年代、地点明确程度、材料数量和多来源一致性共同决定。")

    doc.add_picture(str(figure), width=Inches(6.25))
    add_caption(doc, "图1 五个历史时期的方言区域表达示意，底图为中国标准地图GS(2022)4307号")

    add_heading(doc, "4 研究方法")
    add_heading(doc, "4.1 历史文本区域识别", level=2)
    add_body(doc, "历史材料先按句切分并进行字符级标注，标签包括区域名称、地点名称、语言特征和非目标文本。结构化感知机通过当前字符、前后字符、字符类型和前一标签进行序列预测，适合处理中小规模古汉语标注数据。模型输出区域短语后，系统把同句中的词汇或语音描述连接为候选记录，再由人工核对地点和年代。该步骤的作用是提高材料整理效率，并保留每条记录的文本出处。")
    add_heading(doc, "4.2 空间约束层次聚类", level=2)
    add_body(doc, "对调查点i和j，在共同拥有的概念上计算词形集合是否相交。词汇距离取不相交概念所占比例。地理距离使用大圆距离并归一化。综合距离定义为D=0.8D词汇+0.2D地理。随后使用平均连接层次聚类，在2至7类之间比较轮廓系数，选择内部相似度较高且空间上具有连续性的组合。")
    add_heading(doc, "4.3 随机森林与空间分块交叉验证", level=2)
    add_body(doc, "随机森林用于识别某一语言特征在空间上的出现倾向。案例把词形中是否包含“番”作为二分类目标，输入为调查点经纬度。评价时先用KMeans把调查点划分为4个空间块，每次保留一个完整空间块作为测试集，使训练点和测试点保持地理分离。森林包含300棵决策树，采用类别平衡权重。该设计比随机拆分更接近模型预测新地区的实际情形。")
    add_heading(doc, "4.4 Moran's I空间自相关", level=2)
    add_body(doc, "每个调查点连接三个最近邻并进行行标准化，使用Moran's I判断词汇特征是否呈空间聚集。由于样本包含8个阳性点和10个阴性点，本研究枚举所有C(18,8)=43 758种空间排列，计算精确单侧p值。该检验直接回答观察到的聚集程度在随机排列下出现的概率。")
    add_heading(doc, "4.5 多尺度地图与可信度", level=2)
    add_body(doc, "网页把信息分为三级。总览层显示主要方言区域，区域层显示接触带、迁徙路径和次级区域，证据层显示历史文献点与现代调查点。地图缩放达到阈值时自动切换图层，时间轴负责切换历史时期。词语时空检索以概念、称谓、时代和方言区为索引，查询结果保留读音、记录类型、资料出处和原文摘要；点击结果后，地图自动切换时期并定位记录。连续区域表面采用邻域加权思路生成，证据密集且来源一致的地区具有较高可信度，材料较稀疏的边缘使用柔化边界表达。")

    add_heading(doc, "5 结果")
    add_heading(doc, "5.1 互动地图结果", level=2)
    add_body(doc, "项目完成了可直接运行的静态互动网站。用户可以在五个时期之间切换，通过按钮、滚轮和拖动操作改变地图尺度。总览层首先呈现各时期的主要方言区域；继续放大后出现秦岭至淮河、长江中游和赣闽粤客等接触带，以及永嘉南渡、湖广填四川和闽粤沿海迁徙等解释线索；证据层显示金陵、洛下、吴地、岭南和现代调查点等记录。地图侧栏同步更新时期说明和图例。网站还建立了69条词语时空记录，用户可以检索“茄子”“老虎”“番薯”及其称谓，按时代和方言区筛选，查看资料出处，并将结果定位到地图。")
    add_body(doc, "五个时期构成一条清晰叙事。汉代材料展现区域词汇的早期差异；魏晋南北朝层突出人口南迁和两个语音中心；宋代层显示南方主要方言宏观格局逐渐清晰；明清层表现官话扩展和沿海迁徙带来的传播；近现代层连接到现代调查点和可计算词汇数据。具体词语贯穿其中，例如吴地“落苏”、岭南“矮瓜”和闽台“番薯”成为高缩放层级中的证据点。")
    add_heading(doc, "5.2 空间聚类结果", level=2)
    clustering = results["spatial_clustering"]
    add_body(doc, f"综合词汇距离和地理距离后，2至7类方案中，3类方案的轮廓系数最高，为{clustering['candidates'][1]['silhouette']:.4f}。聚类结果与数据中的参考方言组之间的调整兰德指数为{clustering['adjusted_rand_vs_reference_groups']:.4f}。三个概念已经能够恢复一部分南北及沿海差异，说明词汇相似性和地理邻近共同提供了区域结构信息。该结果在网页中作为GeoAI聚类演示，后续增加概念和调查点后可以进一步细化次方言区域。")
    add_heading(doc, "5.3 词汇空间聚集与随机森林结果", level=2)
    case = results["sweet_potato_case"]
    rf = case["random_forest"]
    add_body(doc, f"18个调查点中有{case['positive_sites']}个地点的“番薯”词形包含“番”，另有{case['negative_sites']}个地点采用白薯、红苕、山芋等形式。Moran's I为{case['moran_i']:.4f}，精确单侧检验p={case['exact_one_sided_p']:.6f}，说明该词形形成显著空间聚集。随机森林在4个空间块的轮换测试中预测正确14个地点，准确率为{rf['accuracy']*100:.1f}%，平衡准确率为{rf['balanced_accuracy']*100:.1f}%，宏平均F1为{rf['macro_f1']:.3f}。混淆矩阵显示两类各有2个地点被错分，分类结果在两类之间保持均衡。")
    doc.add_picture(str(OUTPUT / "sweet-potato-spatial-pattern.png"), width=Inches(6.0))
    add_caption(doc, "图2 18个方言调查点中“番薯”词形的空间分布，橙色为包含“番”的地点")

    add_heading(doc, "6 讨论")
    add_heading(doc, "6.1 区域演变与词语证据的结合", level=2)
    add_body(doc, "方言区域演变适合作为地图主线，因为它直接对应历史地理过程；具体词语适合作为证据层，因为使用者能够通过词形差异理解区域判断的依据。二者结合后，地图形成从宏观区域到微观记录的连续阅读路径。区域层回答某一时期的大致格局，证据层提供可以核查的文本和调查点，GeoAI层进一步显示这些记录之间的空间关系。")
    add_heading(doc, "6.2 GeoAI在历史方言研究中的职责", level=2)
    add_body(doc, "历史方言研究包含文本解释和空间计算两类工作。结构化感知机负责从大量文本中筛选候选区域记录，聚类负责发现调查点之间的相似组合，随机森林负责估计特征分布倾向，空间自相关负责检验聚集是否显著。历史时期的宏观区域骨架由语言学研究和历史材料共同确定，算法为证据整理、模式发现和可信度表达提供支持。这样的分工既发挥机器学习处理大量材料的能力，也保留历史解释所需要的来源信息。")
    add_heading(doc, "6.3 地图精度与表达尺度", level=2)
    add_body(doc, "历史方言边界具有时期差异和材料密度差异，因此项目使用宽泛区域和柔化边缘表达重建结果。缩放层级越高，地图越强调具体记录而不是更细的硬边界。全国底图使用带审图号的标准地图并保持边界状态，方言区域通过独立网页图层叠加。公开展示时，地图页面保留审图号和底图来源，新增专题内容按照地图管理要求核查。")
    add_heading(doc, "6.4 后续扩展", level=2)
    add_body(doc, "后续工作可以沿三条路径扩展。第一，扩大现代数据规模，接入更密集的方言调查点和语音特征，使聚类和连续表面具有更高空间分辨率。第二，继续标注地方志和韵书文本，形成可训练的历史区域识别语料。第三，把历史行政区、交通路线和人口迁徙事件转化为图网络，使用图神经网络或时空图模型分析方言特征沿迁徙和交通联系传播的过程。")

    add_heading(doc, "7 结论")
    add_body(doc, "本文完成了一套以方言区域历史演变为主线的互动地图原型，并形成配套数据、算法代码和研究论文。地图覆盖汉代、魏晋南北朝、宋代、明清和近现代五个时期，通过三级缩放连接主要方言区域、接触带与迁徙方向、历史文献和现代调查点。词语时空检索进一步把称谓、读音、地区和资料出处连接起来。区域演变与具体词语在同一界面中相互支撑，使地图既能展示整体格局，也能追溯研究证据。")
    add_body(doc, "GeoAI方法为项目提供了可计算的研究环节。空间约束层次聚类从词汇与地理距离中识别调查点结构；“番薯”词形案例的Moran's I为0.6417，精确检验p值为0.000206；空间分块随机森林准确率达到77.8%。这些结果表明，语言特征具有可以量化的空间规律，机器学习、空间统计和互动制图能够共同服务于方言历史地理研究。")

    add_heading(doc, "参考文献")
    refs = [
        "[1] 北京大学. 汉语方言词汇[M]. 北京: 文字改革出版社, 1964.",
        "[2] 北京大学, List J M. CLDF dataset derived from Chinese Dialect Vocabularies[DS]. Zenodo, 2021. DOI: 10.5281/zenodo.5119295.",
        "[3] 孙光旭, 张义. 基于时态GIS的中国历史方言地理信息系统构建[J]. 淮北师范大学学报(哲学社会科学版), 2022, 43(6): 75-79.",
        "[4] Yang C, Zhang X, Yan S, et al. Large-scale lexical and genetic alignment supports a hybrid model of Han Chinese demic and cultural diffusions[J]. Nature Human Behaviour, 2024. DOI: 10.1038/s41562-024-01886-9.",
        "[5] 扬雄. 方言[M]. 中华书局整理本.",
        "[6] 颜之推. 颜氏家训[M]. 中华书局整理本.",
        "[7] 中国社会科学院语言研究所, 澳大利亚人文科学院. 中国语言地图集[M]. 北京: 商务印书馆, 2012.",
        "[8] 游汝杰. 现代汉语方言的形成和历史地理[EB/OL]. 全国哲学社会科学工作办公室.",
        "[9] 自然资源部. 公开地图内容表示规范[S]. 2023.",
    ]
    for ref in refs:
        add_body(doc, ref, indent=False)

    path = PAPER / "geoai-dialect-atlas-paper.docx"
    doc.save(path)
    return path


if __name__ == "__main__":
    print(build_document())
