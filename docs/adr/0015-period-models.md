# 0015 分时期估计地域范围

2026-12-20

沿用 0014 的释地清单、按材料分级及双向时间估计。分区边界全部为实线，证据类别留在计算产物中。文献原图、逐条出处和语言特征比较继续独立使用。

## 迁入地区

按 feature-evidence.json 的 objectTime 与分期年份取交集。永嘉南渡在魏晋、南北朝均参与计算，湖广填四川在明清两期参与计算。目的地取事件地名附近的县域代表点，具体对应见 period_mobility.py。单人行迹留在文献层。

对于目的地 150 千米以内、缺少当地语言记述的单元，把前一时段的有效间隔增加 120 × exp(−距离/60) 年，单元距离按公里计算。取同一地点各事件的最大值。重新计算受影响期的边际概率，其余时期仍按原有年距计算。这样可以局部降低沿用旧分区的倾向，迁入者的语言和人数须由其他史料核实。

以上参数是供对照的研究假设。运行 python analysis/build_dialect_reconstruction.py 生成地图，--check 核对文件，--compare --thin 2 检验删减材料的影响。

## 分时期通行代价

数据源和尺度如下。河道及驿路通过若干今地连接成概略走廊，坐标是建模近似值。山地取 Natural Earth 区域面内的线段长度占比，反映县与县之间的相对阻力。按 1:1000 万资料的尺度解读。

- [Natural Earth](https://www.naturalearthdata.com/downloads/10m-physical-vectors/) 水系和山地面。黄河下游沿用今河道容易引入时间误差，东经 113.65 度以东单独处理。
- [汉志河与历代故道](https://zhongguodiqing.cn/dqwh/dqwh_dqyj/201910/t20191017_5016212.shtml) 与[东汉故道](https://szzy.7lue.cn/read/ca3227625e240400e9554ced8fb1271e/Text-chapter18.xhtml)。西汉采用浚县至黄骅走向，东汉至隋唐五代采用范县至千乘走向。宋以后该段多次改道，暂免下游单一主槽的跨河加权。
- [秦汉黄河渡口](https://irlib.pccu.edu.tw/retrieve/64608/%E8%95%AD%E6%96%87%E5%A0%8208.pdf#page=21) 选蒲津、风陵津、孟津、成皋津、白马津周边作通行折减区。[褒斜道](https://www.htq.gov.cn/hzshtqzf/zjht/lswh/202011/5a7e37f37abb4a5995c844409ea8d6b9.shtml) 取褒谷至斜谷。
- [隋唐至宋的运河](https://zx.huaian.gov.cn/col/14169_262675/art/16908192/1691657173249WiSDTG6q.html) 和[元代以后的京杭运河](https://zx.huaian.gov.cn/col/14069_277241/art/16698240/1672106259298TdTaimal.html)。北宋以前采用汴河，南宋采用江南段与淮扬段，元明清采用南北段。明清另计[杭州至福州仙霞岭通道](https://see.org.tw/wp-content/uploads/2023/08/16-kdsh-book-16-1.pdf)。

原始邻接距离乘以 1 + 1.5 × 跨河系数 + 0.85 × 山地穿越比例。渡口邻近边的跨河系数取 0.35，褒斜道山地项乘 0.4。非跨河且两端邻近同一河流时总成本乘 0.84。走向与交通线一致且两端落在走廊内时优先取 0.72。参数为研究假设。

西汉仍使用郡国多源最短路径。东汉至清在时间后验上加入两轮邻域加权，邻接权重为 exp(−代价/65)，按行归一化。每轮把邻域均值与原时间后验按 BLEND 合并。对有当地语言记述的县锁定原值，候选范围以外的单元贡献中性值 0.5。各期系数见 period_routes.py，清末语言资料较多，邻域占比降至 12%。

## 复现与检验

- period-edges.json 保存具有地理属性的边及县域顺序校验值。需要更新边时执行 python analysis/period_routes.py。日常重建可离线读取已提交的边。
- 依次运行 python analysis/build_dialect_reconstruction.py 和 python analysis/build_xihan_simulation.py。两者均支持 --check。
- python analysis/check_han_routes.py 逐份遮去三份西汉县域清单，保留郡国关联，排除一处归属冲突。按单元计的合并交并比从纯距离 301/447 变为 306/446。丹阳会稽 147/178，徐土邳圻 38/67，沅湘之南 121/201。徐土邳圻的纯距离结果为 41/63，该地区需复核古河道。检验衡量对项目释地清单的复原程度，历史准确性另需独立史料。
