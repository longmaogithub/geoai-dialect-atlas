// 史料的空间表达按时期组织。coordinates 为 Leaflet [纬度, 经度]；名录项不提供坐标。
// 释地和取舍见 docs/adr/0005-historical-geography.md。placeId 对接旧词表，不读取其区域中心。
window.ATLAS_DATA = {
  "crs": {
    "surveyPoints": "EPSG:4326",
    "historicalPoints": "EPSG:4326",
    "display": "GCJ-02 / Web Mercator",
    "offsetCorrection": "WGS84 to GCJ-02 at display time"
  },
  "sources": {
    "fangyan": [
      "扬雄《方言》卷八「虎」",
      "https://zh.wikisource.org/wiki/方言/卷八"
    ],
    "hanshu": [
      "班固《汉书》卷二十八下·地理志下「秦地」",
      "https://zh.wikisource.org/wiki/漢書/卷028下"
    ],
    "changan": [
      "西安市文物局·国家重点文物保护单位第 6 项",
      "https://wwj.xa.gov.cn/xxgk/wbxx/5fbb551ff8fd1c59664b3711.html"
    ],
    "changling": [
      "《咸阳市渭城区志》建置沿革",
      "https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923609330993780.pdf#page=139"
    ],
    "fengcao": [
      "颜之推《颜氏家训》卷二·风操",
      "https://zh.wikisource.org/wiki/顏氏家訓/卷第2#風操第六"
    ],
    "yan": [
      "颜之推《颜氏家训》卷七·音辞",
      "https://zh.wikisource.org/wiki/顏氏家訓/卷第7"
    ],
    "songshu": [
      "沈约《宋书》卷三十五·州郡志一「南徐州」",
      "https://zh.wikisource.org/wiki/宋書/卷35"
    ],
    "jiankang": [
      "南京市政府·建康城西街遗址考古报道",
      "https://www.nanjing.gov.cn/zzb/ywdt/njxx/202402/t20240227_4174368.html"
    ],
    "luoyang": [
      "《洛阳市汉魏故城保护管理条例》保护范围",
      "https://lysrd.henanrd.gov.cn/2019/01-10/173791.html"
    ],
    "wang": [
      "王辟之《渑水燕谈录》卷九「钱镠」",
      "https://zh.wikisource.org/wiki/澠水燕談錄/卷九"
    ],
    "wangSiku": [
      "王辟之《渑水燕谈录》四库本卷十「钱镠」",
      "https://zh.wikisource.org/wiki/澠水燕談録_(四庫全書本)/卷10#:~:text=杭人為諱之乃稱茄為落蘇"
    ],
    "lu": [
      "陆游《老学庵笔记》卷二茄子条",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷二#:~:text=今吳人正謂之落蘇"
    ],
    "lingwai": [
      "周去非《岭外代答》卷四「方言」",
      "https://zh.wikisource.org/wiki/嶺外代答_(四庫全書本)/卷04#:~:text=早曰朝時晚曰晡時"
    ],
    "hangzhou": [
      "徐越《杭州方言是宋韵文化的主要载体和历史坐标》2022 年第 9 期，摘要及注 4–5",
      "https://zjsh.cbpt.cnki.net/portal/journal/portal/client/paper/75ff36c424eed39bb9cfebdecc7b839b"
    ],
    "south": [
      "吴中杰《客语分布格局的形成年代管论》靖康之难段",
      "https://hakka.ncu.edu.tw/HAKKA_Periodical/upload/2021/05/11-2-2-吳中杰-客語分布格局的形成年代管論_抽印本電子檔.pdf#page=9"
    ],
    "guangdong": [
      "屈大均《广东新语》卷二十七「广州茄」",
      "https://zh.wikisource.org/wiki/廣東新語/卷27"
    ],
    "nongzheng": [
      "徐光启《农政全书》甘藷条，见《古今图书集成·草木典》第 54 卷",
      "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/草木典/第054卷"
    ],
    "sichuan": [
      "周及徐《传播与演变——明代以来四川方言形成概述》页 76–79",
      "https://liter.sicnu.edu.cn/_db_file/news_x638379052036110358/638379052409550444/a传播与演变——明代以来四川方言形成概述_周及徐.pdf#page=4"
    ],
    "chengdu": [
      "成都皇城坝、贡院沿革，PDF 第 74 页起",
      "https://www.gdszx.gov.cn/attachment/0/0/345/36183.pdf#page=74"
    ],
    "fangyan-1": [
      "扬雄《方言》卷一（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷一"
    ],
    "fangyan-2": [
      "扬雄《方言》卷二（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷二"
    ],
    "fangyan-3": [
      "扬雄《方言》卷三（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷三"
    ],
    "fangyan-4": [
      "扬雄《方言》卷四（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷四"
    ],
    "fangyan-5": [
      "扬雄《方言》卷五（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷五"
    ],
    "fangyan-6": [
      "扬雄《方言》卷六（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷六"
    ],
    "fangyan-7": [
      "扬雄《方言》卷七（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷七"
    ],
    "fangyan-8": [
      "扬雄《方言》卷八（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷八"
    ],
    "fangyan-9": [
      "扬雄《方言》卷九（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷九"
    ],
    "fangyan-10": [
      "扬雄《方言》卷十（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷十"
    ],
    "fangyan-11": [
      "扬雄《方言》卷十一（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷十一"
    ],
    "fangyan-12": [
      "扬雄《方言》卷十二（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷十二"
    ],
    "fangyan-13": [
      "扬雄《方言》卷十三（附郭璞注）",
      "https://zh.wikisource.org/wiki/方言/卷十三"
    ],
    "guopu": [
      "郭璞《方言注》（晋，附于《方言》卷一至卷四）",
      "https://zh.wikisource.org/wiki/方言/卷一"
    ],
    "hanshu-28x": [
      "班固《汉书》卷二十八下·地理志下",
      "https://zh.wikisource.org/wiki/漢書/卷028下"
    ],
    "yanshi-2": [
      "颜之推《颜氏家训》卷二·风操第六",
      "https://zh.wikisource.org/wiki/顏氏家訓/卷第2#風操第六"
    ],
    "yanshi-7": [
      "颜之推《颜氏家训》卷七·音辞第十八",
      "https://zh.wikisource.org/wiki/顏氏家訓/卷第7#音辭第十八"
    ],
    "songshu-35": [
      "沈约《宋书》卷三十五·州郡志一",
      "https://zh.wikisource.org/wiki/宋書/卷35"
    ],
    "weishu-7b": [
      "魏收《魏书》卷七下·高祖纪下",
      "https://zh.wikisource.org/wiki/魏書_(維基文庫點校本)/卷7下"
    ],
    "qieyun-xu": [
      "陆法言《切韵序》（严可均辑《全隋文》卷二十七）",
      "https://zh.wikisource.org/wiki/全隋文/卷二十七#切韻序"
    ],
    "wd-Q1198725": [
      "维基数据 Q1198725「宛城区」坐标声明（P625，WGS84）— 汉南阳郡治宛县，今河南省南阳市宛城区",
      "https://www.wikidata.org/wiki/Q1198725"
    ],
    "wd-Q1504476": [
      "维基数据 Q1504476「郢（纪南城）」坐标声明（P625，WGS84）— 楚郢都纪南城遗址，今湖北省荆州市荆州区北",
      "https://www.wikidata.org/wiki/Q1504476"
    ],
    "wd-Q1198838": [
      "维基数据 Q1198838「荆州区」坐标声明（P625，WGS84）— 今湖北省荆州市荆州区（汉南郡江陵县、梁江陵）",
      "https://www.wikidata.org/wiki/Q1198838"
    ],
    "wd-Q1197942": [
      "维基数据 Q1197942「宣州区」坐标声明（P625，WGS84）— 汉丹阳郡治宛陵县，今安徽省宣城市宣州区",
      "https://www.wikidata.org/wiki/Q1197942"
    ],
    "wd-Q42622": [
      "维基数据 Q42622「苏州市」坐标声明（P625，WGS84）— 汉会稽郡治吴县、今江苏省苏州市",
      "https://www.wikidata.org/wiki/Q42622"
    ],
    "wd-Q30002": [
      "维基数据 Q30002「成都市」坐标声明（P625，WGS84）— 汉蜀郡治成都县，今四川省成都市",
      "https://www.wikidata.org/wiki/Q30002"
    ],
    "wd-Q1201420": [
      "维基数据 Q1201420「汉台区」坐标声明（P625，WGS84）— 汉汉中郡治南郑县，今陕西省汉中市汉台区",
      "https://www.wikidata.org/wiki/Q1201420"
    ],
    "wd-Q187136": [
      "维基数据 Q187136「洛陽市」坐标声明（P625，WGS84）— 汉河南郡治雒阳县，今河南省洛阳市",
      "https://www.wikidata.org/wiki/Q187136"
    ],
    "wd-Q17007660": [
      "维基数据 Q17007660「郯国故城」坐标声明（P625，WGS84）— 汉东海郡治郯县故城遗址，今山东省郯城县",
      "https://www.wikidata.org/wiki/Q17007660"
    ],
    "wd-Q1197694": [
      "维基数据 Q1197694「睢宁县」坐标声明（P625，WGS84）— 汉、晋下邳县，今江苏省睢宁县古邳镇一带",
      "https://www.wikidata.org/wiki/Q1197694"
    ],
    "wd-Q1198034": [
      "维基数据 Q1198034「平原县」坐标声明（P625，WGS84）— 汉平原郡治平原县，今山东省平原县",
      "https://www.wikidata.org/wiki/Q1198034"
    ],
    "wd-Q865988": [
      "维基数据 Q865988「临淄齐国故城」坐标声明（P625，WGS84）— 汉齐郡治临淄县故城，今山东省淄博市临淄区",
      "https://www.wikidata.org/wiki/Q865988"
    ],
    "wd-Q28798577": [
      "维基数据 Q28798577「邯郸」坐标声明（P625，WGS84）— 汉赵国都邯郸县，今河北省邯郸市",
      "https://www.wikidata.org/wiki/Q28798577"
    ],
    "wd-Q956": [
      "维基数据 Q956「北京市」坐标声明（P625，WGS84）— 汉广阳国都蓟县，今北京市城区",
      "https://www.wikidata.org/wiki/Q956"
    ],
    "wd-Q28795059": [
      "维基数据 Q28795059「商丘」坐标声明（P625，WGS84）— 汉梁国都睢阳县，今河南省商丘市睢阳区",
      "https://www.wikidata.org/wiki/Q28795059"
    ],
    "wd-Q17025191": [
      "维基数据 Q17025191「徐州」坐标声明（P625，WGS84）— 汉楚国都彭城县，今江苏省徐州市",
      "https://www.wikidata.org/wiki/Q17025191"
    ],
    "wd-Q31856512": [
      "维基数据 Q31856512「濮阳」坐标声明（P625，WGS84）— 汉东郡治濮阳县，今河南省濮阳市",
      "https://www.wikidata.org/wiki/Q31856512"
    ],
    "wd-Q1349884": [
      "维基数据 Q1349884「寿县」坐标声明（P625，WGS84）— 汉淮南国都寿春县故城，今安徽省寿县",
      "https://www.wikidata.org/wiki/Q1349884"
    ],
    "wd-Q16572": [
      "维基数据 Q16572「广州市」坐标声明（P625，WGS84）— 汉南海郡治番禺县，今广东省广州市",
      "https://www.wikidata.org/wiki/Q16572"
    ],
    "wd-Q208471": [
      "维基数据 Q208471「开封市」坐标声明（P625，WGS84）— 汉陈留郡浚仪县（战国魏都大梁），今河南省开封市",
      "https://www.wikidata.org/wiki/Q208471"
    ],
    "wd-Q1333589": [
      "维基数据 Q1333589「晋源区」坐标声明（P625，WGS84）— 晋阳故城，今山西省太原市晋源区一带",
      "https://www.wikidata.org/wiki/Q1333589"
    ],
    "wd-Q1201619": [
      "维基数据 Q1201619「凤翔区」坐标声明（P625，WGS84）— 汉右扶风治雍县，今陕西省宝鸡市凤翔区",
      "https://www.wikidata.org/wiki/Q1201619"
    ],
    "wd-Q877609": [
      "维基数据 Q877609「登封市」坐标声明（P625，WGS84）— 汉、晋河南郡阳城县，今河南省登封市告成镇一带",
      "https://www.wikidata.org/wiki/Q877609"
    ],
    "wd-Q71284": [
      "维基数据 Q71284「襄阳市」坐标声明（P625，WGS84）— 晋襄阳郡治，今湖北省襄阳市",
      "https://www.wikidata.org/wiki/Q71284"
    ],
    "wd-Q174091": [
      "维基数据 Q174091「长沙市」坐标声明（P625，WGS84）— 汉长沙国、晋长沙郡治，今湖南省长沙市",
      "https://www.wikidata.org/wiki/Q174091"
    ],
    "wd-Q266014": [
      "维基数据 Q266014「永州市」坐标声明（P625，WGS84）— 晋零陵郡治泉陵县，今湖南省永州市",
      "https://www.wikidata.org/wiki/Q266014"
    ],
    "wd-Q703818": [
      "维基数据 Q703818「永嘉县」坐标声明（P625，WGS84）— 晋临海郡永宁县，今浙江省温州市永嘉县",
      "https://www.wikidata.org/wiki/Q703818"
    ],
    "wd-Q166383": [
      "维基数据 Q166383「潞城区」坐标声明（P625，WGS84）— 汉、晋上党郡潞县，今山西省长治市潞城区",
      "https://www.wikidata.org/wiki/Q166383"
    ],
    "wd-Q1274372": [
      "维基数据 Q1274372「邺」坐标声明（P625，WGS84）— 邺城遗址，今河北省临漳县西南",
      "https://www.wikidata.org/wiki/Q1274372"
    ],
    "wd-Q11060796": [
      "维基数据 Q11060796「平城遗址」坐标声明（P625，WGS84）— 北魏平城（代京）遗址，今山西省大同市",
      "https://www.wikidata.org/wiki/Q11060796"
    ],
    "wd-Q11133430": [
      "维基数据 Q11133430「汉魏洛阳故城」坐标声明（P625，WGS84）— 汉魏洛阳故城，今河南省洛阳市东",
      "https://www.wikidata.org/wiki/Q11133430"
    ],
    "wd-Q57958": [
      "维基数据 Q57958「鎮江市」坐标声明（P625，WGS84）— 南徐州治京口，今江苏省镇江市",
      "https://www.wikidata.org/wiki/Q57958"
    ],
    "wd-Q42666": [
      "维基数据 Q42666「紹興市」坐标声明（P625，WGS84）— 会稽郡治山阴县，今浙江省绍兴市",
      "https://www.wikidata.org/wiki/Q42666"
    ],
    "wd-Q432146": [
      "维基数据 Q432146「清丰县」坐标声明（P625，WGS84）— 顿丘郡、顿丘县，今河南省清丰县一带",
      "https://www.wikidata.org/wiki/Q432146"
    ],
    "wd-Q217681": [
      "维基数据 Q217681「泰安市」坐标声明（P625，WGS84）— 泰山郡治，今山东省泰安市一带",
      "https://www.wikidata.org/wiki/Q217681"
    ],
    "wd-Q16666": [
      "维基数据 Q16666「南京市」坐标声明（P625，WGS84）— 江宁县（建康京畿属县），今江苏省南京市",
      "https://www.wikidata.org/wiki/Q16666"
    ],
    "wd-Q171943": [
      "维基数据 Q171943「南昌市」坐标声明（P625，WGS84）— 豫章郡治南昌县，今江西省南昌市",
      "https://www.wikidata.org/wiki/Q171943"
    ],
    "wd-Q216077": [
      "维基数据 Q216077「九江市」坐标声明（P625，WGS84）— 梁江州治寻阳，今江西省九江市",
      "https://www.wikidata.org/wiki/Q216077"
    ],
    "wd-Q11746": [
      "维基数据 Q11746「武汉市」坐标声明（P625，WGS84）— 梁郢州治江夏郡，今湖北省武汉市武昌一带",
      "https://www.wikidata.org/wiki/Q11746"
    ],
    "wd-Q1262713": [
      "维基数据 Q1262713「巫山县」坐标声明（P625，WGS84）— 晋建平郡治巫县，今重庆市巫山县",
      "https://www.wikidata.org/wiki/Q1262713"
    ],
    "wd-Q925681": [
      "维基数据 Q925681「汝南县」坐标声明（P625，WGS84）— 晋汝南郡，今河南省汝南县一带",
      "https://www.wikidata.org/wiki/Q925681"
    ],
    "wd-Q1201166": [
      "维基数据 Q1201166「渭城区」坐标声明（P625，WGS84）— 汉长陵邑，今陕西省咸阳市渭城区",
      "https://www.wikidata.org/wiki/Q1201166"
    ],
    "song-laoxuean-1": [
      "陆游《老学庵笔记》卷一",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷一"
    ],
    "song-laoxuean-3": [
      "陆游《老学庵笔记》卷三",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷三"
    ],
    "song-laoxuean-6": [
      "陆游《老学庵笔记》卷六",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷六"
    ],
    "song-laoxuean-7": [
      "陆游《老学庵笔记》卷七",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷七"
    ],
    "song-laoxuean-8": [
      "陆游《老学庵笔记》卷八",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷八"
    ],
    "song-laoxuean-9": [
      "陆游《老学庵笔记》卷九",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷九"
    ],
    "song-laoxuean-10": [
      "陆游《老学庵笔记》卷十",
      "https://zh.wikisource.org/wiki/老學庵筆記/卷十"
    ],
    "song-lingwai-4": [
      "周去非《岭外代答》卷四「方言」",
      "https://zh.wikisource.org/wiki/嶺外代答_(四庫全書本)/卷04"
    ],
    "song-pingzhou-2": [
      "朱彧《萍洲可谈》卷二",
      "https://zh.wikisource.org/wiki/萍洲可談/卷二"
    ],
    "song-yunlu": [
      "赵彦卫《云麓漫钞》卷四",
      "https://zh.wikisource.org/wiki/雲麓漫鈔"
    ],
    "song-lengzhai-1": [
      "释惠洪《冷斋夜话》卷一「诗多用方言」",
      "https://zh.wikisource.org/wiki/冷齋夜話/卷一"
    ],
    "song-jilei-xia": [
      "庄绰《鸡肋编》卷下",
      "https://zh.wikisource.org/wiki/雞肋編/卷下"
    ],
    "song-dongpo-3": [
      "苏轼《东坡志林》卷三",
      "https://zh.wikisource.org/wiki/東坡志林/卷三"
    ],
    "song-dongpo-4": [
      "苏轼《东坡志林》卷四",
      "https://zh.wikisource.org/wiki/東坡志林/卷四"
    ],
    "song-dongjing-1": [
      "孟元老《东京梦华录》卷一「东都外城」",
      "https://zh.wikisource.org/wiki/東京夢華錄/卷一"
    ],
    "song-dongjing-3": [
      "孟元老《东京梦华录》卷三「马行街北诸医铺」",
      "https://zh.wikisource.org/wiki/東京夢華錄/卷三"
    ],
    "chgis-v6-points": [
      "CHGIS V6 Time Series County Points（哈佛 Dataverse，doi:10.7910/DVN/Q9VOF5）",
      "https://dataverse.harvard.edu/dataset.xhtml?persistentId=doi:10.7910/DVN/Q9VOF5"
    ],
    "mingqing-kezuo-1": [
      "顾起元《客座赘语》卷一",
      "https://zh.wikisource.org/wiki/客座贅語/01"
    ],
    "mingqing-guangdongxinyu-11": [
      "屈大均《广东新语》卷十一「土言」",
      "https://zh.wikisource.org/wiki/廣東新語/卷11"
    ],
    "mingqing-xihu-25": [
      "田汝成《西湖游览志余》卷二十五「委巷丛谈」",
      "https://zh.wikisource.org/wiki/西湖遊覽志餘/下"
    ],
    "mingqing-wuzazu-3": [
      "谢肇淛《五杂俎》卷三「地部一」",
      "https://zh.wikisource.org/wiki/五雜俎/卷03"
    ],
    "mingqing-taiwanfu-5": [
      "蒋毓英《台湾府志》卷五「风俗」",
      "https://zh.wikisource.org/wiki/臺灣府志_(蔣志)/卷05"
    ],
    "mingqing-taiwanfu-6": [
      "蒋毓英《台湾府志》卷六「岁时」",
      "https://zh.wikisource.org/wiki/臺灣府志_(蔣志)/卷06"
    ],
    "mingqing-minxiaoji": [
      "周亮工《闽小记》卷一",
      "https://zh.wikisource.org/wiki/閩小記"
    ],
    "mingqing-qixiu-26": [
      "郎瑛《七修类稿》卷二十六「杭音」",
      "https://zh.wikisource.org/wiki/七修類稿/卷26"
    ],
    "osm-relation-288600": [
      "OpenStreetMap 关系 288600「北京市东城区」（数据 © OpenStreetMap contributors，ODbL 1.0）",
      "https://www.openstreetmap.org/relation/288600"
    ],
    "bowuzhi-3": [
      "张华《博物志》卷三「异草木」",
      "https://zh.wikisource.org/wiki/博物志/卷之三"
    ],
    "gujin-xia": [
      "崔豹《古今注》（四库全书本）卷下「草木第六／杂注第七／问答释义第八」",
      "https://zh.wikisource.org/wiki/古今注_(四庫全書本)/卷下"
    ],
    "gujin-zhong": [
      "崔豹《古今注》（四库全书本）卷中「音乐第三／鸟兽第四／鱼虫第五」",
      "https://zh.wikisource.org/wiki/古今注_(四庫全書本)/卷中"
    ],
    "huayang-3": [
      "常璩《华阳国志》卷三《蜀志》",
      "https://zh.wikisource.org/wiki/華陽國志/卷三"
    ],
    "huayang-4": [
      "常璩《华阳国志》卷四《南中志》",
      "https://zh.wikisource.org/wiki/華陽國志/卷四"
    ],
    "luoyang-2": [
      "杨衒之《洛阳伽蓝记》卷二",
      "https://zh.wikisource.org/wiki/洛陽伽藍記/卷二"
    ],
    "luoyang-4": [
      "杨衒之《洛阳伽蓝记》卷四",
      "https://zh.wikisource.org/wiki/洛陽伽藍記/卷四"
    ],
    "qmss-10": [
      "贾思勰《齐民要术》卷第十",
      "https://zh.wikisource.org/wiki/齊民要術/卷第十"
    ],
    "qmss-3": [
      "贾思勰《齐民要术》卷第三",
      "https://zh.wikisource.org/wiki/齊民要術/卷第三"
    ],
    "qmss-6": [
      "贾思勰《齐民要术》卷第六",
      "https://zh.wikisource.org/wiki/齊民要術/卷第六"
    ],
    "sanguozhi-30": [
      "陈寿《三国志》（维基文库点校本）卷三十《魏书·乌丸鲜卑东夷传》",
      "https://zh.wikisource.org/wiki/三國志/卷30"
    ],
    "sanguozhi-31": [
      "陈寿《三国志》（维基文库点校本）卷三十一《蜀书·刘二牧传》裴松之注",
      "https://zh.wikisource.org/wiki/三國志/卷31"
    ],
    "sanguozhi-38": [
      "陈寿《三国志》（维基文库点校本）卷三十八《蜀书·许麋孙简伊秦传》裴松之注",
      "https://zh.wikisource.org/wiki/三國志/卷38"
    ],
    "shiji-048": [
      "司马迁《史记》（维基文库点校本）卷四十八《陈涉世家》",
      "https://zh.wikisource.org/wiki/史記_(維基文庫點校本)/卷048"
    ],
    "shiji-053": [
      "司马迁《史记》（维基文库点校本）卷五十三《萧相国世家》",
      "https://zh.wikisource.org/wiki/史記_(維基文庫點校本)/卷053"
    ],
    "shiji-129": [
      "司马迁《史记》（维基文库点校本）卷一百二十九《货殖列传》",
      "https://zh.wikisource.org/wiki/史記_(維基文庫點校本)/卷129"
    ],
    "shiming-1": [
      "刘熙《释名》卷一（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E4%B8%80"
    ],
    "shiming-2": [
      "刘熙《释名》卷二（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E4%BA%8C"
    ],
    "shiming-3": [
      "刘熙《释名》卷三（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E4%B8%89"
    ],
    "shiming-4": [
      "刘熙《释名》卷四（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E5%9B%9B"
    ],
    "shiming-5": [
      "刘熙《释名》卷五（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E4%BA%94"
    ],
    "shiming-7": [
      "刘熙《释名》卷七（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E4%B8%83"
    ],
    "shiming-8": [
      "刘熙《释名》卷八（维基文库点校本）",
      "https://zh.wikisource.org/wiki/%E9%87%8B%E5%90%8D_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7%E5%85%AB"
    ],
    "shishuo-haoshuang": [
      "刘义庆《世说新语》豪爽第十三",
      "https://zh.wikisource.org/wiki/世說新語/豪爽"
    ],
    "shishuo-yaliang": [
      "刘义庆《世说新语》雅量第六 刘孝标注引《宋明帝文章志》",
      "https://zh.wikisource.org/wiki/世說新語/雅量"
    ],
    "shishuo-yanyu": [
      "刘义庆《世说新语》言语第二 刘孝标注",
      "https://zh.wikisource.org/wiki/世說新語/言語"
    ],
    "shuijing-3": [
      "郦道元《水经注》卷三「河水」",
      "https://zh.wikisource.org/wiki/水經注/03"
    ],
    "shuijing-38": [
      "郦道元《水经注》卷三十八「湘水」",
      "https://zh.wikisource.org/wiki/水經注/38"
    ],
    "shuowen-10": [
      "许慎《说文解字》卷10（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/10"
    ],
    "shuowen-11": [
      "许慎《说文解字》卷11（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/11"
    ],
    "shuowen-12": [
      "许慎《说文解字》卷12（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/12"
    ],
    "shuowen-13": [
      "许慎《说文解字》卷13（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/13"
    ],
    "shuowen-14": [
      "许慎《说文解字》卷14（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/14"
    ],
    "shuowen-2": [
      "许慎《说文解字》卷2（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/02"
    ],
    "shuowen-3": [
      "许慎《说文解字》卷3（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/03"
    ],
    "shuowen-4": [
      "许慎《说文解字》卷4（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/04"
    ],
    "shuowen-5": [
      "许慎《说文解字》卷5（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/05"
    ],
    "shuowen-6": [
      "许慎《说文解字》卷6（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/06"
    ],
    "shuowen-7": [
      "许慎《说文解字》卷7（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/07"
    ],
    "shuowen-9": [
      "许慎《说文解字》卷9（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/09"
    ],
    "shuowen-sibu-10": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第十上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%8D%81%E4%B8%8A"
    ],
    "shuowen-sibu-11": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第十一上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%8D%81%E4%B8%80%E4%B8%8A"
    ],
    "shuowen-sibu-12": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第十二上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%8D%81%E4%BA%8C%E4%B8%8A"
    ],
    "shuowen-sibu-13": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第十三上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%8D%81%E4%B8%89%E4%B8%8A"
    ],
    "shuowen-sibu-14": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第十四上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%8D%81%E5%9B%9B%E4%B8%8A"
    ],
    "shuowen-sibu-2": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第二上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E4%BA%8C%E4%B8%8A"
    ],
    "shuowen-sibu-3": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第三上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E4%B8%89%E4%B8%8A"
    ],
    "shuowen-sibu-4": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第四上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%9B%9B%E4%B8%8A"
    ],
    "shuowen-sibu-5": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第五上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E4%BA%94%E4%B8%8A"
    ],
    "shuowen-sibu-6": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第六上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E5%85%AD%E4%B8%8A"
    ],
    "shuowen-sibu-7": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第七上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E4%B8%83%E4%B8%8A"
    ],
    "shuowen-sibu-9": [
      "《说文解字》四部丛刊本（景北宋刊本）卷第九上下：标「新附」，用于排除徐铉等增补字",
      "https://zh.wikisource.org/wiki/%E8%AA%AC%E6%96%87%E8%A7%A3%E5%AD%97_%28%E5%9B%9B%E9%83%A8%E5%8F%A2%E5%88%8A%E6%9C%AC%29/%E5%8D%B7%E7%AC%AC%E4%B9%9D%E4%B8%8A"
    ],
    "suitang-beihu-1": [
      "段公路《北户录》卷第一（崔龟图注）",
      "https://zh.wikisource.org/wiki/北戶錄/卷第一"
    ],
    "suitang-huilin-yinyi-1": [
      "慧琳《一切经音义》卷第一",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-100": [
      "慧琳《一切经音义》卷第一百",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-12": [
      "慧琳《一切经音义》卷第十二",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-17": [
      "慧琳《一切经音义》卷第十七（慧琳／玄应混合卷）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-58": [
      "慧琳《一切经音义》卷第五十八（僧祇律／十诵律／五分律合卷）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-59": [
      "慧琳《一切经音义》卷第五十九《四分律》",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-7": [
      "慧琳《一切经音义》卷第七",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-79": [
      "慧琳《一切经音义》卷第七十九《经律异相》",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-84": [
      "慧琳《一切经音义》卷第八十四《古今译经图记》",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-huilin-yinyi-xu": [
      "慧琳《一切经音义》卷首顾齐之《新收一切藏经音义序》（开成五年 840）、景审《一切经音义序》",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-jiutangshu-177": [
      "《旧唐书》卷一百七十七",
      "https://zh.wikisource.org/wiki/舊唐書_(維基文庫點校本)/卷177"
    ],
    "suitang-kehong-suihanlu": [
      "可洪《新集藏经音义随函录》（后晋；CBETA K35n1257，本次仅取得第13–30卷文本；卷次待补）",
      "https://tripitaka.cbeta.org/K35n1257"
    ],
    "suitang-lingbiao-3": [
      "刘恂《岭表录异》卷三",
      "https://zh.wikisource.org/wiki/嶺表錄異/卷03"
    ],
    "suitang-manshu-8": [
      "樊绰《蛮书》卷八「蛮夷风俗」",
      "https://zh.wikisource.org/wiki/蠻書/卷08"
    ],
    "suitang-xuanying-yinyi-17": [
      "慧琳《一切经音义》卷第十七（卷首题「大方等大集经三十卷玄应撰」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-31": [
      "慧琳《一切经音义》卷第三十一（卷首题「入楞伽经十卷玄应」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-44": [
      "慧琳《一切经音义》卷第四十四（卷首题「央掘魔罗经四卷玄应」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-64": [
      "慧琳《一切经音义》卷第六十四（卷首题「优婆塞五戒威仪经一卷玄」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-65": [
      "慧琳《一切经音义》卷第六十五（卷首题「善见律十八卷玄」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-70": [
      "慧琳《一切经音义》卷第七十（卷首题「俱舍论第一卷玄应撰」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-71": [
      "慧琳《一切经音义》卷第七十一（卷首题「翻经沙门玄应撰」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-72": [
      "慧琳《一切经音义》卷第七十二（卷首题「翻经沙门惠琳撰」，含玄应撰部分）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-73": [
      "慧琳《一切经音义》卷第七十三（卷首题「翻经沙门惠琳撰」，含玄应撰部分）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "suitang-xuanying-yinyi-9": [
      "慧琳《一切经音义》卷第九（卷首题「同此卷音并玄应撰」）",
      "https://tripitaka.cbeta.org/T54n2128"
    ],
    "bencao-cao1": [
      "李时珍《本草纲目》草部之一「地榆」释名",
      "https://zh.wikisource.org/wiki/本草綱目/草之一"
    ],
    "shuyuan-5": [
      "陆容《菽园杂记》卷五",
      "https://zh.wikisource.org/wiki/菽園雜記/卷05"
    ],
    "tongsu-02": [
      "翟灝《通俗编》卷二",
      "https://zh.wikisource.org/wiki/通俗編/02"
    ],
    "bencao-mu3": [
      "李时珍《本草纲目》木部之三「柘」释名",
      "https://zh.wikisource.org/wiki/本草綱目/木之三"
    ],
    "guihai": [
      "范成大《桂海虞衡志》",
      "https://zh.wikisource.org/wiki/桂海虞衡志"
    ],
    "huanyu-036": [
      "乐史《太平寰宇记》卷三十六「关西道·灵州」",
      "https://zh.wikisource.org/wiki/太平寰宇記/卷036"
    ],
    "huanyu-062": [
      "乐史《太平寰宇记》卷六十二「河北道·定州」",
      "https://zh.wikisource.org/wiki/太平寰宇記/卷062"
    ],
    "mengliang-11": [
      "吴自牧《梦粱录》卷十一「池塘」",
      "https://zh.wikisource.org/wiki/夢粱錄/卷11"
    ],
    "mengxi-3": [
      "沈括《梦溪笔谈》卷三",
      "https://zh.wikisource.org/wiki/夢溪筆談/卷03"
    ],
    "shuyuan-4": [
      "陆容《菽园杂记》卷四",
      "https://zh.wikisource.org/wiki/菽園雜記/卷04"
    ],
    "tongsu-04": [
      "翟灝《通俗编》卷四",
      "https://zh.wikisource.org/wiki/通俗編/04"
    ],
    "tongsu-05": [
      "翟灝《通俗编》卷五",
      "https://zh.wikisource.org/wiki/通俗編/05"
    ],
    "yehuo-23": [
      "沈德符《万历野获编》卷二十三",
      "https://zh.wikisource.org/wiki/萬曆野獲編/卷23"
    ],
    "yehuo-24": [
      "沈德符《万历野获编》卷二十四",
      "https://zh.wikisource.org/wiki/萬曆野獲編/卷24"
    ],
    "yuan-yunnan-zhilue": [
      "李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）",
      "https://zh.wikisource.org/wiki/雲南志略#諸夷風俗"
    ],
    "yuan-zhongyuan-yinyun-qili": [
      "周德清《中原音韵》起例（自序，泰定甲子 1324）",
      "https://zh.wikisource.org/wiki/中原音韻#中原音韻起例（周德清自序）"
    ],
    "yuan-zhongyuan-yinyun-suofei": [
      "琐非复初《中原音韵序》",
      "https://zh.wikisource.org/wiki/中原音韻/瑣非復初序"
    ],
    "yuan-zhongyuan-yinyun-yuji": [
      "虞集《中原音韵序》",
      "https://zh.wikisource.org/wiki/中原音韻/虞集序"
    ],
    "zhufan-shang": [
      "赵汝适《诸蕃志》卷上",
      "https://zh.wikisource.org/wiki/諸蕃志/卷上"
    ]
  },
  "eras": [
    {
      "id": "han",
      "name": "汉代",
      "years": "前202年至220年",
      "summary": "《方言》按大片地域记载虎的异名。西汉迁户入关，长安附近的陵邑成为多地居民相遇之处。",
      "records": [
        {
          "id": "han-chen",
          "kind": "region",
          "name": "陈魏宋楚",
          "original": "陳魏宋楚之間",
          "placeId": "陈、魏、宋、楚之间",
          "date": "西汉末前后",
          "precision": "跨地域示意",
          "sources": [
            "fangyan"
          ],
          "basis": "“李父”条并举四个旧国名。取豫东、皖北至楚地北缘。",
          "coordinates": [
            [
              35.6,
              113.2
            ],
            [
              35,
              116.4
            ],
            [
              33.6,
              117.3
            ],
            [
              32,
              115.5
            ],
            [
              31.9,
              112.5
            ],
            [
              33.2,
              112
            ]
          ]
        },
        {
          "id": "han-huai",
          "kind": "region",
          "name": "江淮南楚",
          "original": "江淮南楚之間",
          "placeId": "江淮南楚之间",
          "date": "西汉末前后",
          "precision": "跨流域示意",
          "sources": [
            "fangyan"
          ],
          "basis": "据“李耳”等异名所系的江、淮水系及南楚旧称，概示江淮与长江中游南侧。范围可与邻条重叠。",
          "coordinates": [
            [
              33,
              116
            ],
            [
              32.5,
              119.5
            ],
            [
              30,
              118
            ],
            [
              28,
              114
            ],
            [
              28.6,
              111.5
            ],
            [
              30.8,
              113.5
            ]
          ]
        },
        {
          "id": "han-changan",
          "kind": "site",
          "name": "长安",
          "original": "長安",
          "date": "西汉",
          "precision": "城址级示意",
          "sources": [
            "hanshu",
            "changan"
          ],
          "basis": "《汉书》记汉初立都长安。按今西安西北部汉长安城遗址标示都城。",
          "coordinates": [
            34.32,
            108.89
          ]
        },
        {
          "id": "han-belt",
          "kind": "contact",
          "name": "关中陵邑",
          "original": "長陵、諸陵",
          "date": "西汉初至其后诸朝",
          "precision": "聚居地带示意",
          "sources": [
            "hanshu",
            "changling"
          ],
          "basis": "据迁户与“五方杂厝”的记述，概示今咸阳渭北陵邑。",
          "direction": "多地汇入陵邑",
          "coordinates": [
            [
              34.38,
              108.59
            ],
            [
              34.41,
              108.83
            ],
            [
              34.44,
              108.97
            ]
          ]
        },
        {
          "id": "han-move",
          "kind": "migration",
          "name": "齐人西迁",
          "original": "齊、長陵",
          "date": "西汉初",
          "precision": "起讫地域示意",
          "sources": [
            "hanshu",
            "changling"
          ],
          "basis": "《汉书》列出迁往长陵的齐地田氏等人。取今鲁中齐地至咸阳渭北表示其中一支。",
          "direction": "齐地 → 长陵",
          "coordinates": [
            [
              36.7,
              118.2
            ],
            [
              34.41,
              108.87
            ]
          ]
        },
        {
          "id": "han-pass",
          "kind": "unlocated",
          "name": "关东西",
          "original": "自關東西",
          "placeId": "关东西",
          "date": "西汉末前后",
          "precision": "范围待考",
          "sources": [
            "fangyan"
          ],
          "basis": "“伯都”条泛称关之东西，原文未列两侧所及地域。保留原名。"
        },
        {
          "id": "han-wan",
          "kind": "site",
          "name": "宛",
          "original": "宛",
          "placeId": "宛",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-9",
            "hanshu-28x",
            "wd-Q1198725"
          ],
          "basis": "《方言》卷九「三刃枝，南楚宛郢謂之匽戟」以宛、郢并举；《汉书·地理志下》韩地条记「宛，西通武關，東受江、淮，一都之會也」。汉南阳郡治宛县，郡治即今河南省南阳市宛城区；坐标取维基数据 Q1198725（宛城区治所），为今行政区中心。",
          "coordinates": [
            33.00568,
            112.53426
          ]
        },
        {
          "id": "han-ying",
          "kind": "site",
          "name": "郢",
          "original": "郢",
          "placeId": "郢",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "城址级",
          "sources": [
            "fangyan-10",
            "hanshu-28x",
            "wd-Q1504476"
          ],
          "basis": "《方言》卷十「楚郢以南曰涵，或曰潛」「楚郢江湘之間謂之忸怩」「楚郢以南蟻土謂之垤」三条以郢为参照；《汉书·地理志下》楚地条「江陵，故郢都」。坐标取维基数据 Q1504476（郢，纪南城遗址），在今湖北省荆州市荆州区北；汉代其地属南郡江陵县境，《方言》以郢为旧都区域的代称。",
          "coordinates": [
            30.422778,
            112.173333
          ]
        },
        {
          "id": "han-wanling",
          "kind": "site",
          "name": "宛陵",
          "original": "宛陵",
          "placeId": "宛陵",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-9",
            "songshu-35",
            "wd-Q1197942"
          ],
          "basis": "《方言》卷九「東南丹陽會稽之間謂艖為欚」并举两郡。《宋书·州郡志一》丹阳尹条「武帝元封二年，為丹陽郡，治今宣城之宛陵縣」，可据以定汉丹阳郡治宛陵在今安徽省宣城市宣州区；坐标取维基数据 Q1197942。",
          "coordinates": [
            30.94658,
            118.7495
          ]
        },
        {
          "id": "han-wuxian",
          "kind": "site",
          "name": "吴",
          "original": "吳",
          "placeId": "吴",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-9",
            "songshu-35",
            "wd-Q42622"
          ],
          "basis": "《方言》卷九「東南丹陽會稽之間謂艖為欚」。《宋书·州郡志一》会稽太守条「秦立，治吳。漢順帝永建四年，分會稽為吳郡，會稽移治山陰」，知汉会稽郡初治吴县、后徙山阴；此处标示吴县，在今江苏省苏州市，坐标取维基数据 Q42622。",
          "coordinates": [
            31.3,
            120.619444
          ]
        },
        {
          "id": "han-chengdu",
          "kind": "site",
          "name": "成都",
          "original": "成都",
          "placeId": "成都",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-5",
            "fangyan-12",
            "hanshu-28x",
            "wd-Q30002"
          ],
          "basis": "《方言》卷五「俎，几也。西南蜀漢之郊曰杫」与卷十二「水中可居為洲。三輔謂之淤，蜀漢謂之嬖」均以「蜀漢」并举。汉蜀郡治成都县，即今四川省成都市；坐标取维基数据 Q30002。",
          "coordinates": [
            30.66,
            104.063333
          ]
        },
        {
          "id": "han-nanzheng",
          "kind": "site",
          "name": "南郑",
          "original": "南鄭",
          "placeId": "南郑",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-5",
            "fangyan-12",
            "hanshu-28x",
            "wd-Q1201420"
          ],
          "basis": "同上「蜀漢」并举之例。《汉书·地理志下》楚地条另记「而漢中淫失枝柱，與巴蜀同俗」。汉汉中郡治南郑县，故城在今陕西省汉中市汉台区一带；坐标取维基数据 Q1201420（汉台区治所）。",
          "coordinates": [
            33.06977,
            107.02746
          ]
        },
        {
          "id": "han-luoyang",
          "kind": "site",
          "name": "雒阳",
          "original": "雒陽",
          "placeId": "雒阳",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-3",
            "fangyan-5",
            "hanshu-28x",
            "wd-Q187136"
          ],
          "basis": "《方言》卷三「宋鄭周洛韓魏之間曰苦」与卷五「自關而東周洛韓魏之間謂之綆，或謂之絡」以「周洛」与韩、魏并举，洛即汉河南郡治雒阳县；《汉书·地理志下》周地条「今之河南雒陽、穀成、平陰、偃師、鞏、緱氏，是其分也」。坐标取维基数据 Q187136（洛阳市）。",
          "coordinates": [
            34.65867,
            112.42447
          ]
        },
        {
          "id": "han-tan",
          "kind": "site",
          "name": "郯",
          "original": "郯",
          "placeId": "郯",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "城址级",
          "sources": [
            "fangyan-3",
            "wd-Q17007660"
          ],
          "basis": "《方言》卷三「楚東海之間亭父謂之亭公。卒謂之弩父，或謂之褚」以「東海」郡名指地域。汉东海郡治郯县；郯国故城遗址在今山东省郯城县，坐标取维基数据 Q17007660。原文以郡名立说，此处以郡治标示。",
          "coordinates": [
            34.63143,
            118.34826
          ]
        },
        {
          "id": "han-xiapi",
          "kind": "site",
          "name": "下邳",
          "original": "邳",
          "placeId": "下邳",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-4",
            "guopu",
            "wd-Q1197694"
          ],
          "basis": "《方言》卷四「徐土邳圻之間大麤謂之𩊅角」，郭璞注「今下邳也。圻，音祁」，以晋代下邳释之。汉、晋下邳县在今江苏省睢宁县古邳镇一带；坐标取维基数据 Q1197694（睢宁县治所）。",
          "coordinates": [
            33.90088,
            117.94118
          ]
        },
        {
          "id": "han-pingyuan",
          "kind": "site",
          "name": "平原",
          "original": "平原",
          "placeId": "平原",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-5",
            "wd-Q1198034"
          ],
          "basis": "《方言》卷五「吳越之間曰𥂸，齊右平原以東或謂之𥂓」，以「平原」郡名与吴越、秦晋之郊并举。汉平原郡治平原县，在今山东省平原县；坐标取维基数据 Q1198034。",
          "coordinates": [
            37.166667,
            116.433333
          ]
        },
        {
          "id": "han-linzi",
          "kind": "site",
          "name": "临淄",
          "original": "臨甾",
          "placeId": "临淄",
          "date": "西汉",
          "precision": "城址级",
          "sources": [
            "hanshu-28x",
            "wd-Q865988"
          ],
          "basis": "《汉书·地理志下》齐地条「臨甾，海、岱之間一都會也，其中具五民云」，又记「臨甾名營丘」。汉齐郡治临淄县，齐故城遗址在今山东省淄博市临淄区；坐标取维基数据 Q865988（临淄齐国故城）。原文作「臨甾」。",
          "coordinates": [
            36.889756,
            118.337908
          ]
        },
        {
          "id": "han-handan",
          "kind": "site",
          "name": "邯郸",
          "original": "邯鄲",
          "placeId": "邯郸",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q28798577"
          ],
          "basis": "《汉书·地理志下》赵地条「邯鄲北通燕、涿，南有鄭、衛，漳、河之間一都會也。其土廣俗雜，大率精急，高氣勢，輕為姦」。汉赵国都邯郸县，在今河北省邯郸市；坐标取维基数据 Q28798577。",
          "coordinates": [
            36.58312,
            114.48341
          ]
        },
        {
          "id": "han-ji",
          "kind": "site",
          "name": "蓟",
          "original": "薊",
          "placeId": "蓟",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q956"
          ],
          "basis": "《汉书·地理志下》燕地条「薊，南通齊、趙，勃、碣之間一都會也」。汉广阳国都蓟县，在今北京市城区；坐标取维基数据 Q956（北京市），为市域中心。",
          "coordinates": [
            39.90403,
            116.407526
          ]
        },
        {
          "id": "han-suiyang",
          "kind": "site",
          "name": "睢阳",
          "original": "睢陽",
          "placeId": "睢阳",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q28795059"
          ],
          "basis": "《汉书·地理志下》宋地条「周封微子於宋，今之睢陽是也」。汉梁国都睢阳县，在今河南省商丘市睢阳区；坐标取维基数据 Q28795059。",
          "coordinates": [
            34.32639,
            115.69722
          ]
        },
        {
          "id": "han-pengcheng",
          "kind": "site",
          "name": "彭城",
          "original": "彭城",
          "placeId": "彭城",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "guopu",
            "wd-Q17025191"
          ],
          "basis": "《汉书·地理志下》宋地条「故今之楚彭城，本宋也」。郭璞《方言注》卷一「西楚，謂今汝南彭城」。汉楚国都彭城县，在今江苏省徐州市；坐标取维基数据 Q17025191。",
          "coordinates": [
            34.261111,
            117.185833
          ]
        },
        {
          "id": "han-puyang",
          "kind": "site",
          "name": "濮阳",
          "original": "濮陽",
          "placeId": "濮阳",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q31856512"
          ],
          "basis": "《汉书·地理志下》卫地条记春秋经「衛俣于帝丘」，并云「今之濮陽是也」；又记卫地「男女亦亟聚會，聲色生焉，故俗稱鄭衛之音」。汉东郡治濮阳县，在今河南省濮阳市；坐标取维基数据 Q31856512。",
          "coordinates": [
            35.763056,
            115.017222
          ]
        },
        {
          "id": "han-shouchun",
          "kind": "site",
          "name": "寿春",
          "original": "壽春",
          "placeId": "寿春",
          "date": "西汉",
          "precision": "城址级",
          "sources": [
            "hanshu-28x",
            "wd-Q1349884"
          ],
          "basis": "《汉书·地理志下》吴地条「壽春、合肥受南北湖皮革、鮑、木之輸，亦一都會也」。汉淮南国都寿春县，故城即今安徽省寿县县城；坐标取维基数据 Q1349884。",
          "coordinates": [
            32.57822,
            116.77938
          ]
        },
        {
          "id": "han-panyu",
          "kind": "site",
          "name": "番禺",
          "original": "番禺",
          "placeId": "番禺",
          "date": "西汉",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q16572"
          ],
          "basis": "《汉书·地理志下》粤地条「處近海，多犀、象、毒冒、珠璣、銀、銅、果、布之湊，中國往商賈者多取富焉。番禺，其一都會也」。汉南海郡治番禺县，在今广东省广州市；坐标取维基数据 Q16572。",
          "coordinates": [
            23.13,
            113.26
          ]
        },
        {
          "id": "han-daliang",
          "kind": "site",
          "name": "大梁",
          "original": "大梁",
          "placeId": "大梁",
          "date": "西汉（追述战国魏都）",
          "precision": "县级",
          "sources": [
            "hanshu-28x",
            "wd-Q208471"
          ],
          "basis": "《汉书·地理志下》魏地条「自畢萬後十世稱侯，至孫稱王，徙都大梁，故魏一號為梁」。汉代大梁为浚仪县，属陈留郡，在今河南省开封市；坐标取维基数据 Q208471。",
          "coordinates": [
            34.795,
            114.345
          ]
        },
        {
          "id": "han-jinyang",
          "kind": "site",
          "name": "晋阳",
          "original": "晉陽",
          "placeId": "晋阳",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-1",
            "guopu",
            "wd-Q1333589"
          ],
          "basis": "《方言》卷一「自關而西秦晉之故都曰妍」，郭璞注「秦舊都，今扶風雍丘也。晉舊都，今太原晉陽也。其俗通呼好爲妍，五千反」。晋阳故城在今山西省太原市晋源区一带；坐标取维基数据 Q1333589。",
          "coordinates": [
            37.71472,
            112.47122
          ]
        },
        {
          "id": "han-yong",
          "kind": "site",
          "name": "雍",
          "original": "雍",
          "placeId": "雍",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-1",
            "guopu",
            "wd-Q1201619"
          ],
          "basis": "《方言》卷一「自關而西秦晉之故都曰妍」，郭璞注「秦舊都，今扶風雍丘也」。汉右扶风治雍县，在今陕西省宝鸡市凤翔区；坐标取维基数据 Q1201619。郭注作「雍丘」，与传世本「雍縣」有出入，此处按汉右扶风郡治定位。",
          "coordinates": [
            34.52178,
            107.39494
          ]
        },
        {
          "id": "han-yangcheng",
          "kind": "site",
          "name": "阳城",
          "original": "陽城",
          "placeId": "阳城",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-4",
            "guopu",
            "wd-Q877609"
          ],
          "basis": "《方言》卷四「嵩嶽之南陳潁之間謂之帤，亦謂之𢄐」，郭璞注「嵩高，中岳山也，今在河南陽城縣」。汉、晋河南郡阳城县在今河南省登封市告成镇一带；坐标取维基数据 Q877609（登封市治所）。",
          "coordinates": [
            34.46031,
            113.02803
          ]
        },
        {
          "id": "han-xiangyang",
          "kind": "site",
          "name": "襄阳",
          "original": "襄陽",
          "placeId": "襄阳",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-4",
            "guopu",
            "wd-Q71284"
          ],
          "basis": "《方言》卷四「南楚江沔之間揔謂之麤」，郭璞注「沔水，今在襄陽」，以晋襄阳郡治释沔水所经。汉襄阳县属南郡，在今湖北省襄阳市；坐标取维基数据 Q71284。",
          "coordinates": [
            32.06536,
            112.15307
          ]
        },
        {
          "id": "han-changsha",
          "kind": "site",
          "name": "长沙",
          "original": "長沙",
          "placeId": "长沙",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-3",
            "guopu",
            "wd-Q174091"
          ],
          "basis": "《方言》卷三「沅湘之南或謂之𦵯」，郭璞注「今長沙人呼野蘓為𦵯，音車轄」。汉长沙国、晋长沙郡治所均在今湖南省长沙市一带；坐标取维基数据 Q174091。",
          "coordinates": [
            28.19874,
            112.97087
          ]
        },
        {
          "id": "han-lingling",
          "kind": "site",
          "name": "零陵",
          "original": "零陵",
          "placeId": "零陵",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-1",
            "guopu",
            "wd-Q266014"
          ],
          "basis": "《方言》卷一「南楚江湘之間謂之嘽咺」，郭璞注「湘，水名，今在零陵」。郭璞以晋代郡县立说，晋零陵郡治泉陵县，在今湖南省永州市；坐标取维基数据 Q266014。",
          "coordinates": [
            26.4515,
            111.59527
          ]
        },
        {
          "id": "han-yongning",
          "kind": "site",
          "name": "永宁",
          "original": "永寧",
          "placeId": "永宁",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-2",
            "guopu",
            "wd-Q703818"
          ],
          "basis": "《方言》卷二「東甌之間謂之蔘綏」，郭璞注「東甌亦越地，今臨海永寧是也」。晋临海郡永宁县在今浙江省温州市永嘉县；坐标取维基数据 Q703818。",
          "coordinates": [
            28.15464,
            120.68836
          ]
        },
        {
          "id": "han-lu",
          "kind": "site",
          "name": "潞",
          "original": "潞",
          "placeId": "潞",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "县级",
          "sources": [
            "fangyan-1",
            "guopu",
            "wd-Q166383"
          ],
          "basis": "《方言》卷一「秦晉之北鄙、燕之北郊、翟縣之郊謂賊爲虔」，郭璞注「今上黨潞縣即古翟國」。汉、晋上党郡潞县在今山西省长治市潞城区；坐标取维基数据 Q166383。",
          "coordinates": [
            36.33239,
            113.2209
          ]
        },
        {
          "id": "han-qinjin",
          "kind": "region",
          "name": "秦晋之间",
          "original": "自關而西秦晉之間",
          "placeId": "秦晋之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-5",
            "fangyan-6",
            "guopu",
            "hanshu-28x"
          ],
          "basis": "《方言》使用最多的地域限定之一，如卷一「秦晉之間凡好而輕者謂之娥」、卷五「秦晉之郊謂之㿿」、卷六「周晉秦隴謂之公，或謂之翁」。郭璞注以「秦舊都，今扶風…」「晉舊都，今太原晉陽」定其两端；《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西」。据此概示渭水中下游至汾水流域。",
          "coordinates": [
            [
              34.9,
              107.3
            ],
            [
              34.2,
              107.2
            ],
            [
              34.5,
              108.3
            ],
            [
              35.5,
              110.3
            ],
            [
              36.3,
              111.5
            ],
            [
              37.2,
              112.5
            ],
            [
              37.6,
              111.6
            ],
            [
              36.6,
              110.0
            ],
            [
              35.6,
              109.0
            ]
          ]
        },
        {
          "id": "han-dongqi",
          "kind": "region",
          "name": "东齐海岱",
          "original": "東齊海岱之間",
          "placeId": "东齐海岱",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-5",
            "fangyan-6",
            "fangyan-7",
            "fangyan-8",
            "fangyan-11",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「東齊海岱之間曰靖」、卷五「齊之東北海岱之間謂之儋」、卷八「東齊海岱謂之螔䗔」等条。《汉书·地理志下》齐地条「東有甾川、東萊、琅邪、高密、膠東，南有泰山、城陽」。据此概示泰山以东至胶东半岛。",
          "coordinates": [
            [
              37.6,
              117.5
            ],
            [
              37.8,
              119.5
            ],
            [
              37.4,
              121.6
            ],
            [
              36.9,
              122.4
            ],
            [
              36.4,
              120.5
            ],
            [
              36.3,
              119.2
            ],
            [
              35.5,
              117.6
            ],
            [
              36.2,
              117.2
            ]
          ]
        },
        {
          "id": "han-zhaowei",
          "kind": "region",
          "name": "赵魏之间",
          "original": "趙魏之間",
          "placeId": "赵魏之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-5",
            "fangyan-6",
            "fangyan-7",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「自關而東趙魏之間謂之黠，或謂之鬼」、卷三「自關而東趙魏之間謂之孿生」、卷五「自關而東趙魏之間曰椷，或曰盞，或曰䀀」。据《汉书·地理志下》赵地条「北有信都、真定、常山、中山…南至浮水、繁陽、內黃、斥丘」与魏地条「其界自高陵以東，盡河東、河內」，概示漳河以南、黄河以北的冀南豫北一带。",
          "coordinates": [
            [
              38.4,
              113.6
            ],
            [
              38.5,
              115.8
            ],
            [
              37.2,
              116.9
            ],
            [
              35.9,
              116.0
            ],
            [
              35.2,
              114.4
            ],
            [
              35.4,
              113.4
            ],
            [
              36.8,
              112.9
            ],
            [
              37.8,
              113.4
            ]
          ]
        },
        {
          "id": "han-liangyi",
          "kind": "region",
          "name": "梁益之间",
          "original": "梁益之間",
          "placeId": "梁益之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-4",
            "fangyan-6",
            "fangyan-11",
            "hanshu-28x"
          ],
          "basis": "《方言》卷二「梁益之間凡人言盛及其所愛曰偉」、卷六「梁益之間瞋目曰矔」、卷十一「西南梁益之間謂之玄蚼」。《汉书·地理志下》秦地条「南有巴、蜀、廣漢、犍為、武都」。据此概示四川盆地及汉中一带。",
          "coordinates": [
            [
              33.2,
              104.2
            ],
            [
              32.4,
              106.8
            ],
            [
              31.2,
              107.8
            ],
            [
              29.8,
              106.6
            ],
            [
              28.9,
              104.6
            ],
            [
              29.5,
              102.9
            ],
            [
              31.2,
              102.8
            ]
          ]
        },
        {
          "id": "han-wuyang",
          "kind": "region",
          "name": "吴扬之间",
          "original": "吳揚之間",
          "placeId": "吴扬之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-2",
            "fangyan-3",
            "fangyan-5",
            "fangyan-6",
            "fangyan-8",
            "fangyan-9",
            "hanshu-28x"
          ],
          "basis": "《方言》卷五「吳揚之間謂之鬲」、卷八「吳揚之間謂之豬子」、卷九「矛，吳揚江淮南楚五湖之間謂之鍦」。《汉书·地理志下》吴地条「今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也」。据此概示长江下游南岸至太湖、钱塘江流域。",
          "coordinates": [
            [
              32.2,
              118.6
            ],
            [
              32.2,
              120.5
            ],
            [
              31.4,
              121.8
            ],
            [
              30.4,
              121.0
            ],
            [
              29.9,
              119.6
            ],
            [
              30.6,
              118.5
            ],
            [
              31.6,
              118.2
            ]
          ]
        },
        {
          "id": "han-nanchu",
          "kind": "region",
          "name": "南楚",
          "original": "南楚",
          "placeId": "南楚",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-6",
            "fangyan-10",
            "guopu"
          ],
          "basis": "《方言》卷一「南楚江湘之間謂之嘽咺」、卷六「南楚謂之父，或謂之父老」、卷十「凡相竊視南楚謂之闚」。郭璞注以「西楚，謂今汝南彭城」与南楚相别。据江湘、沅湘等水系限定，概示洞庭湖流域至湘资流域一带。",
          "coordinates": [
            [
              30.3,
              111.5
            ],
            [
              30.6,
              114.5
            ],
            [
              29.2,
              116.5
            ],
            [
              27.3,
              116.0
            ],
            [
              25.8,
              113.0
            ],
            [
              26.5,
              110.5
            ],
            [
              28.6,
              110.2
            ]
          ]
        },
        {
          "id": "han-zhongxia",
          "kind": "region",
          "name": "中夏",
          "original": "中夏",
          "placeId": "中夏",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-10"
          ],
          "basis": "《方言》卷十「𩔣、頟、顏，顙也。湘江之間謂之𩔣，中夏之謂頟，東齊謂之顙，汝潁淮泗之間謂之顏」，同卷「𣛒，中夏語也」「曾、訾，何也…若中夏言何為也」。中夏为与南楚、东齐相对的通语区，据汝颍淮泗与河洛的并举，概示黄河中游至淮北的中原腹地。",
          "coordinates": [
            [
              36.5,
              112.5
            ],
            [
              36.6,
              116.5
            ],
            [
              34.6,
              117.5
            ],
            [
              33.4,
              116.0
            ],
            [
              33.8,
              112.5
            ],
            [
              34.6,
              111.5
            ]
          ]
        },
        {
          "id": "han-xiangtan",
          "kind": "region",
          "name": "湘潭之原、荆之南鄙",
          "original": "湘潭之原荊之南鄙",
          "placeId": "湘潭之原、荆之南鄙",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-10",
            "guopu"
          ],
          "basis": "《方言》卷十「曾、訾，何也。湘潭之原荊之南鄙謂何為曾，或謂之訾，若中夏言何為也」。郭璞注「湘，水名，今在零陵」。据此概示湘水流域至荆地南缘（今湖南中北部至鄂南），与「南楚」条范围部分重叠。",
          "coordinates": [
            [
              30.0,
              110.5
            ],
            [
              30.2,
              113.5
            ],
            [
              28.2,
              114.0
            ],
            [
              26.0,
              113.0
            ],
            [
              26.2,
              110.5
            ],
            [
              28.0,
              110.0
            ]
          ]
        },
        {
          "id": "han-songlu",
          "kind": "region",
          "name": "宋鲁之间",
          "original": "宋魯之間",
          "placeId": "宋鲁之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-5",
            "fangyan-6",
            "fangyan-7",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「適，宋魯語也」、卷七「宋魯凡相惡謂之諄憎，若秦晉言可惡矣」。《汉书·地理志下》宋地条记宋故地分属魏、齐、楚，卫地条「今之東郡及魏郡黎陽，河內之野王、朝歌，皆衛分也」。据此概示鲁西南至豫东、皖北一带。",
          "coordinates": [
            [
              36.2,
              115.5
            ],
            [
              36.0,
              117.8
            ],
            [
              35.0,
              118.6
            ],
            [
              34.2,
              117.5
            ],
            [
              34.0,
              115.5
            ],
            [
              35.0,
              114.6
            ]
          ]
        },
        {
          "id": "han-qilu",
          "kind": "region",
          "name": "齐鲁之间",
          "original": "齊魯之間",
          "placeId": "齐鲁之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-5",
            "fangyan-11",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「齊魯曰勗茲」、卷十一「蚍蜉，齊魯之間謂之蚼蟓」。《汉书·地理志下》齐地条「南有泰山、城陽，北有千乘，清河以南，勃海之高樂、高城、重合、陽信，西有濟南、平原，皆齊分也」。据此概示泰山南北至鲁中、鲁西一带，与 han-dongqi 条东侧重叠。",
          "coordinates": [
            [
              36.9,
              116.2
            ],
            [
              37.0,
              118.4
            ],
            [
              36.3,
              119.0
            ],
            [
              35.2,
              118.2
            ],
            [
              35.0,
              116.4
            ],
            [
              36.0,
              115.8
            ]
          ]
        },
        {
          "id": "han-qingyou",
          "kind": "region",
          "name": "青幽之间",
          "original": "青幽之間",
          "placeId": "青幽之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「墳，地大也。青幽之間凡土而高且大者謂之墳」、卷二「青齊兖冀之間謂之葼」。青州、幽州为汉刺史部名，据《汉书·地理志下》燕地条「東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門」与齐地条所列郡国，概示今山东北部至河北北部、辽西一带。",
          "coordinates": [
            [
              40.5,
              115.0
            ],
            [
              40.5,
              119.5
            ],
            [
              38.5,
              120.5
            ],
            [
              36.5,
              118.5
            ],
            [
              36.8,
              116.0
            ],
            [
              38.0,
              114.0
            ],
            [
              39.5,
              113.5
            ]
          ]
        },
        {
          "id": "han-jingyang",
          "kind": "region",
          "name": "荆扬之间",
          "original": "荊揚之間",
          "placeId": "荆扬之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-6",
            "fangyan-7",
            "fangyan-10",
            "hanshu-28x"
          ],
          "basis": "《方言》卷三「荊揚之間凡言廣大者謂之恒慨」、卷六「荊揚之間及山之東西雙聾者謂之聳」、卷十「膊，兄也。荊揚之鄙謂之膊」。《汉书·地理志下》楚地条「今之南郡、江夏、零陵、桂陽、武陵、長沙及漢中、汝南郡，盡楚分也」与吴地条「今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也」。据此概示长江中游至下游。",
          "coordinates": [
            [
              33.0,
              111.5
            ],
            [
              33.0,
              117.0
            ],
            [
              31.5,
              121.0
            ],
            [
              29.5,
              121.0
            ],
            [
              28.0,
              117.0
            ],
            [
              27.5,
              112.0
            ],
            [
              29.5,
              109.8
            ],
            [
              31.5,
              109.8
            ]
          ]
        },
        {
          "id": "han-liangzhou",
          "kind": "region",
          "name": "凉州",
          "original": "涼州",
          "placeId": "凉州",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-3",
            "hanshu-28x"
          ],
          "basis": "《方言》卷三「膠、譎、詐也。涼州西南之間曰膠」。凉州为汉刺史部名，《汉书·地理志下》秦地条「西有金城、武威、張掖、酒泉、敦煌」，又记「自武威以西…初置四郡」。据此概示河西走廊至陇右一带。",
          "coordinates": [
            [
              40.5,
              98.0
            ],
            [
              40.0,
              103.5
            ],
            [
              37.0,
              104.5
            ],
            [
              34.5,
              104.0
            ],
            [
              34.0,
              100.5
            ],
            [
              36.5,
              97.5
            ],
            [
              39.0,
              96.5
            ]
          ]
        },
        {
          "id": "han-sanfu",
          "kind": "region",
          "name": "三辅",
          "original": "三輔",
          "placeId": "三辅",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-12",
            "hanshu-28x"
          ],
          "basis": "《方言》卷十二「水中可居為洲。三輔謂之淤，蜀漢謂之嬖」。《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡」，三輔即京兆、扶风、冯翊三郡。据此概示渭水中下游的关中平原，与 han-changan、han-qinjin 两条范围部分重叠。",
          "coordinates": [
            [
              35.2,
              107.6
            ],
            [
              35.3,
              109.6
            ],
            [
              34.6,
              109.9
            ],
            [
              34.0,
              108.6
            ],
            [
              34.1,
              107.5
            ]
          ]
        },
        {
          "id": "han-guandong",
          "kind": "region",
          "name": "自关而东",
          "original": "自關而東",
          "placeId": "自关而东",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-2",
            "fangyan-3",
            "fangyan-4",
            "fangyan-5",
            "fangyan-6",
            "fangyan-7",
            "fangyan-9",
            "fangyan-10",
            "guopu"
          ],
          "basis": "《方言》常见限定，如卷三「逞、曉、恔、苦，快也。自關而東或曰曉，或曰逞」、卷四「自關而東或謂之襬」、卷九「箭，自關而東謂之矢」。「關」指函谷关，郭璞注以「秦舊都，今扶風…」定关西；关东据周洛韩魏、赵魏、东齐海岱诸条并举，概示黄河中下游至淮泗。",
          "coordinates": [
            [
              38.5,
              114.0
            ],
            [
              38.5,
              119.5
            ],
            [
              36.5,
              121.0
            ],
            [
              34.0,
              119.5
            ],
            [
              32.5,
              117.5
            ],
            [
              33.5,
              113.5
            ],
            [
              35.5,
              112.0
            ],
            [
              37.5,
              112.5
            ]
          ]
        },
        {
          "id": "han-guilin",
          "kind": "unlocated",
          "name": "桂林之中",
          "original": "桂林之中",
          "placeId": "桂林之中",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "范围待考",
          "sources": [
            "fangyan-8",
            "fangyan-10"
          ],
          "basis": "《方言》卷八「雞…桂林之中謂之割雞，或曰𩀨」、同卷「桂林之中，守宮大者而能鳴謂之蛤解」、卷十「膊，兄也…桂林之中謂之｛⿰彖盂｝（疑同「劙」）」。秦桂林郡入汉后并入郁林郡，「桂林之中」的治所与指涉范围学界未定，郭璞注亦无说，故保留原名、不画界。"
        },
        {
          "id": "han-xiou",
          "kind": "unlocated",
          "name": "西甌、毒屋、黄石野",
          "original": "西甌毒屋黃石野之間",
          "placeId": "西甌、毒屋、黄石野",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "范围待考",
          "sources": [
            "fangyan-1"
          ],
          "basis": "《方言》卷一「允、訦、恂、展、諒、穆，信也…西甌毒屋黃石野之間曰穆」。西甌一般比定在今广西中部至越南北部，「毒屋」「黃石野」地望无考，三者保留原称、不给坐标。"
        },
        {
          "id": "han-chaoxian",
          "kind": "unlocated",
          "name": "朝鲜洌水之间",
          "original": "朝鮮洌水之間",
          "placeId": "朝鲜洌水之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "范围待考",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-4",
            "fangyan-5",
            "fangyan-8",
            "fangyan-11",
            "guopu"
          ],
          "basis": "《方言》卷一、卷二、卷四、卷五、卷八、卷十一六见「朝鮮洌水之間」。郭璞注「朝鮮，今樂浪郡是也。洌水，在遼東，音烈」，知其地望在乐浪郡（今朝鲜半岛西北部）至辽东一带。洌水今地未确指，且在图幅之外，故保留原名、不给坐标。"
        },
        {
          "id": "han-move-chu",
          "kind": "migration",
          "name": "楚昭屈景西迁长陵",
          "original": "楚昭、屈、景",
          "date": "西汉初",
          "precision": "起讫地域示意",
          "sources": [
            "hanshu-28x",
            "wd-Q1201166"
          ],
          "basis": "《汉书·地理志下》秦地条「漢興，立都長安，徙齊諸田，楚昭、屈、景及諸功臣家於長陵」。楚昭、屈、景为楚地大姓，取江汉平原至咸阳渭北长陵标示其中一支；长陵邑在今陕西省咸阳市渭城区（维基数据 Q1201166）。与既有 han-move 条并列。",
          "direction": "楚地 → 长陵",
          "coordinates": [
            [
              30.6,
              112.2
            ],
            [
              34.34294,
              108.72915
            ]
          ]
        },
        {
          "id": "han-move-hexi",
          "kind": "migration",
          "name": "关东下贫徙河西四郡",
          "original": "關東下貧",
          "date": "汉武帝时及其后",
          "precision": "起讫地域示意",
          "sources": [
            "hanshu-28x"
          ],
          "basis": "《汉书·地理志下》秦地条「自武威以西，本匈奴昆邪王、休屠王地，武帝時攘之，初置四郡，以通西域，鬲絕南羌、匈奴。其民或以關東下貧，或以報怨過當，或以誖逆亡道，家屬徙焉」。取关东（今山东、河南一带）至武威、张掖、酒泉、敦煌一线标示西迁方向。",
          "direction": "关东 → 武威以西（河西四郡）",
          "coordinates": [
            [
              36.0,
              116.5
            ],
            [
              38.0,
              102.6
            ]
          ]
        },
        {
          "id": "han-move-nanyang",
          "kind": "migration",
          "name": "秦灭韩徙民南阳",
          "original": "徙天下不軌之民於南陽",
          "date": "秦灭韩后（前三世纪末）",
          "precision": "起讫地域示意",
          "sources": [
            "hanshu-28x",
            "wd-Q1198725"
          ],
          "basis": "《汉书·地理志下》韩地条「秦既滅韓，徙天下不軌之民於南陽，故其俗夸奢，上氣力，好商賈漁獵，藏匿難制御也」。原文未指明迁出地，取关东至南阳；南阳郡治宛县见维基数据 Q1198725。",
          "direction": "天下不轨之民（出地未详）→ 南阳",
          "coordinates": [
            [
              35.5,
              114.5
            ],
            [
              33.00568,
              112.53426
            ]
          ]
        },
        {
          "id": "han-move-dingxiang",
          "kind": "migration",
          "name": "赵齐卫楚之徙入定襄云中五原",
          "original": "趙、齊、衛、楚之徙",
          "date": "汉代",
          "precision": "起讫地域示意",
          "sources": [
            "hanshu-28x"
          ],
          "basis": "《汉书·地理志下》赵地条「定襄、雲中、五原，本戎狄地，頗有趙、齊、衛、楚之徙。其民鄙朴，少禮文，好射獵」。取赵（今河北邯郸一带）、齐（今山东淄博一带）至阴山南麓的定襄、云中、五原（今内蒙古和林格尔至包头一带）标示。",
          "direction": "赵、齐、卫、楚 → 定襄、云中、五原",
          "coordinates": [
            [
              36.6,
              114.5
            ],
            [
              40.8,
              111.8
            ]
          ]
        },
        {
          "id": "han-contact-handan",
          "kind": "contact",
          "name": "邯郸都会往来",
          "original": "邯鄲北通燕、涿，南有鄭、衛",
          "date": "西汉",
          "precision": "城域接触示意",
          "sources": [
            "hanshu-28x"
          ],
          "basis": "《汉书·地理志下》赵地条以邯郸为「漳、河之間一都會也」，记其「北通燕、涿，南有鄭、衛」，并称「其土廣俗雜」。按邯郸至蓟、涿与至郑、卫两个方向标示都会间往来。",
          "direction": "北通燕、涿，南有郑、卫",
          "coordinates": [
            [
              39.9,
              116.4
            ],
            [
              36.58312,
              114.48341
            ],
            [
              34.4,
              113.7
            ]
          ]
        },
        {
          "id": "han-contact-hanzhong",
          "kind": "contact",
          "name": "汉中与巴蜀同俗",
          "original": "漢中…與巴蜀同俗",
          "date": "西汉",
          "precision": "跨地域示意",
          "sources": [
            "hanshu-28x"
          ],
          "basis": "《汉书·地理志下》楚地条「而漢中淫失枝柱，與巴蜀同俗」。取南郑与成都之间的汉水—岷江走廊。",
          "direction": "汉中与巴蜀风俗相同，未定单向",
          "coordinates": [
            [
              33.06977,
              107.02746
            ],
            [
              31.5,
              105.3
            ],
            [
              30.66,
              104.063333
            ]
          ]
        },
        {
          "id": "han-contact-wuyue",
          "kind": "contact",
          "name": "吴粤与楚接比",
          "original": "本吳粵與楚接比，數相并兼，故民俗略同",
          "date": "西汉",
          "precision": "跨地域示意",
          "sources": [
            "hanshu-28x"
          ],
          "basis": "《汉书·地理志下》吴地条「本吳粵與楚接比，數相并兼，故民俗略同」。取会稽—丹阳—江陵一线标示两地相邻。",
          "direction": "吴越与楚地风俗相近，未定单向",
          "coordinates": [
            [
              30.0,
              120.583333
            ],
            [
              30.94658,
              118.7495
            ],
            [
              30.3534,
              112.19006
            ]
          ]
        },
        {
          "id": "han-contact-linzi",
          "kind": "contact",
          "name": "临淄五民杂处",
          "original": "其中具五民",
          "date": "西汉",
          "precision": "城域接触示意",
          "sources": [
            "hanshu-28x",
            "wd-Q865988"
          ],
          "basis": "《汉书·地理志下》齐地条「臨甾，海、岱之間一都會也，其中具五民云」。「五民」指五方之民杂处，以临淄故城内外短带标示；城址坐标取维基数据 Q865988。",
          "direction": "五方之民汇集临淄",
          "coordinates": [
            [
              36.85,
              118.3
            ],
            [
              36.889756,
              118.337908
            ],
            [
              36.93,
              118.38
            ]
          ]
        },
        {
          "id": "han-shiji-xiaren",
          "kind": "contact",
          "name": "颍川南阳「夏人」",
          "original": "潁川、南陽，夏人之居也",
          "date": "西汉中期（公元前二世纪末）",
          "precision": "跨地域示意",
          "sources": [
            "shiji-129"
          ],
          "basis": "《史记·货殖列传》以「夏人」称颍川、南阳一带的居民，并说明秦末迁不轨之民于南阳后「至今谓之夏人」，是西汉时期中原核心区自我认同的直接记录，非《方言》系统的材料。取颍川（治阳翟）与南阳（治宛）连线概示。",
          "direction": "颍川郡治阳翟 ↔ 南阳郡治宛；原文「潁川、南陽，夏人之居也」，未定单向",
          "coordinates": [
            [
              34.1625,
              113.4671
            ],
            [
              33.0017,
              112.5355
            ]
          ]
        },
        {
          "id": "han-shiji-dongling",
          "kind": "site",
          "name": "长安东陵瓜",
          "original": "東陵瓜",
          "placeId": "长安城东",
          "date": "西汉初（公元前二世纪）",
          "precision": "县级",
          "sources": [
            "shiji-053"
          ],
          "basis": "《史记·萧相国世家》记召平在长安城东种瓜，「故世俗谓之东陵瓜」，是以物产得名的长安城郊地名，标注「世俗谓」即口语称呼。可与既有 han-changan 并列。",
          "coordinates": [
            34.318,
            108.9372
          ]
        },
        {
          "id": "han-shiji-chuhuo",
          "kind": "unlocated",
          "name": "楚人谓多为夥",
          "original": "楚人謂多為夥",
          "placeId": "楚地",
          "date": "西汉初（公元前二世纪）",
          "precision": "范围待考",
          "sources": [
            "shiji-048"
          ],
          "basis": "《史记·陈涉世家》记「楚人谓多为夥，故天下传之，夥涉为王，由陈涉始」，是楚地词汇「夥」在秦末汉初已通行并向天下扩散的记录，补《方言》南楚条之外的一条独立西汉证据。以江汉平原至淮河上游概示楚地。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「楚地」为宽泛地域指称，CHGIS V6 无对应政区；候选 4 点是示意轮廓，逐点无依据，按约定标示意并排除入库。"
        },
        {
          "id": "donghan-chaoxian",
          "kind": "unlocated",
          "name": "朝鲜",
          "original": "朝鮮",
          "placeId": "朝鲜",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-2",
            "shuowen-4",
            "shuowen-14",
            "shuowen-7",
            "shuowen-sibu-2",
            "shuowen-sibu-4",
            "shuowen-sibu-14",
            "shuowen-sibu-7"
          ],
          "basis": "《说文解字》咺「朝鮮謂兒泣不止曰咺。从口，宣省聲。」；《说文解字》盱「張目也。从目于聲。一曰朝鮮謂盧童子曰盱。」；《说文解字》錪「朝鮮謂釜曰錪。从金典聲。」；《说文解字》癆「朝鮮謂藥毒曰癆。从疒勞聲。」。《说文》「朝鮮」四条（咺、盱、錪、癆）分属口、目、金、疒四部，是《说文》里「朝鮮」出现最集中的一组。 CHGIS V6 县级点与府州级点全库检索「朝鮮」「樂浪」「玄菟」均为 0 条，时间序列点位不覆盖汉代朝鲜；候选本就不带坐标，kind=unlocated 且无 coordinates，与仓库既有 han-chaoxian（朝鮮洌水之間，unlocated／范围待考）处理一致。"
        },
        {
          "id": "donghan-qinjin",
          "kind": "unlocated",
          "name": "秦晋",
          "original": "秦晉",
          "placeId": "秦晋",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-2",
            "shuowen-13",
            "shuowen-12",
            "shuowen-sibu-2",
            "shuowen-sibu-13",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》唴「秦晉謂兒泣不止曰唴。从口羌聲。」；《说文解字》蜹「秦晉謂之蜹，楚謂之蚊。从虫芮聲。」；《说文解字》娥「帝堯之女，舜妻娥皇字也。秦晉謂好曰娙娥。从女我聲。」 「秦」「晉」在东汉已不是政区名而是地域旧称，CHGIS V6 只按政区名建点，无对应条目。"
        },
        {
          "id": "donghan-qin",
          "kind": "unlocated",
          "name": "秦",
          "original": "秦",
          "placeId": "秦",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-3",
            "shuowen-6",
            "shuowen-9",
            "shuowen-5",
            "shuowen-4",
            "shuowen-sibu-3",
            "shuowen-sibu-6",
            "shuowen-sibu-9",
            "shuowen-sibu-5",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》筆「秦謂之筆。从聿从竹。」；《说文解字》榱「秦名爲屋椽，周謂之榱，齊魯謂之桷。从木衰聲。」；《说文解字》楣「秦名屋𣝼聯也。齊謂之檐，楚謂之梠。从木眉聲。」；《说文解字》厃「仰也。从人在厂上。一曰屋梠也，秦謂之桷，齊謂之厃。」；《说文解字》䭡「秦人謂相謁而食麥曰䭡䭓。从食㥯聲。」；《说文解字》眄「目偏合也。一曰衺視也。秦語。从目丏聲。」。同条「周謂之榱」的「周」朝代名／地域名两可，未据此建地域记录，见 pendingVerification。 候选坐标沿用仓库 han-sanfu（三辅）示意多边形，逐点无 CHGIS 依据。"
        },
        {
          "id": "donghan-chu",
          "kind": "unlocated",
          "name": "楚",
          "original": "楚",
          "placeId": "楚",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-2",
            "shuowen-3",
            "shuowen-6",
            "shuowen-13",
            "shuowen-7",
            "shuowen-5",
            "shuowen-sibu-2",
            "shuowen-sibu-3",
            "shuowen-sibu-6",
            "shuowen-sibu-13",
            "shuowen-sibu-7",
            "shuowen-sibu-5"
          ],
          "basis": "《说文解字》咷「楚謂兒泣不止曰噭咷。从口兆聲。」；《说文解字》聿「所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲。」；《说文解字》楣「秦名屋𣝼聯也。齊謂之檐，楚謂之梠。从木眉聲。」；《说文解字》蜹「秦晉謂之蜹，楚謂之蚊。从虫芮聲。」；《说文解字》瘌「楚人謂藥毒曰痛瘌。从疒剌聲。」；《说文解字》飵「楚人相謁食麥曰飵。从食乍聲。」；《说文解字》訏「詭譌也。从言于聲。一曰訏，𧪰。齊、楚謂信曰訏。」。四部丛刊本「蜹」条作「楚謂之蚑」，「瘌」条作「楚人調藥毒」，均为 OCR 讹字；四库全书本与段落版、ctext 一致作「蚊」「謂」，本条从段落版。 「楚」在东汉是文化地域旧称而非政区名，CHGIS V6 无对应条目。"
        },
        {
          "id": "donghan-nanchu",
          "kind": "unlocated",
          "name": "南楚",
          "original": "南楚",
          "placeId": "南楚",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-12",
            "shuowen-sibu-4",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》睇「目小視也。从目弟聲。南楚謂眄曰睇。」；《说文解字》嫷「南楚之外謂好曰嫷。从女隋聲。」；《说文解字》㩃「拔取也。南楚語。从手寒聲。」 「南楚」不是政区名，CHGIS V6 无对应条目。"
        },
        {
          "id": "donghan-songqi",
          "kind": "contact",
          "name": "宋齐",
          "original": "宋齊",
          "date": "东汉（许慎《说文解字》）",
          "precision": "跨地域示意",
          "sources": [
            "shuowen-2",
            "shuowen-sibu-2"
          ],
          "basis": "《说文解字》喑「宋齊謂兒泣不止曰喑。从口音聲。」 「宋」在东汉无同名政区（CHGIS 梁国 SYS_ID=210767 只存 -202—前180，已亡）。",
          "direction": "陈国（治陈县，淮阳） ↔ 齐国（治临淄）；原文「宋齊謂兒泣不止曰喑」，未定单向",
          "coordinates": [
            [
              33.7503,
              114.8859
            ],
            [
              36.8512,
              118.3446
            ]
          ]
        },
        {
          "id": "donghan-guandong",
          "kind": "unlocated",
          "name": "关东",
          "original": "關東",
          "placeId": "关东",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-2",
            "shuowen-6",
            "shuowen-sibu-2",
            "shuowen-sibu-6"
          ],
          "basis": "《说文解字》逆「迎也。从辵屰聲。關東曰逆，關西曰迎。」；《说文解字》槌「關東謂之槌，關西謂之㭙。从木追聲。」。「逆／迎」「槌／㭙」是《说文》里成对的关东—关西异名，可与关西条并列读。 《说文》逆／槌两条以「關東曰…，關西曰…」成对举地域，未举郡县。"
        },
        {
          "id": "donghan-guanxi",
          "kind": "unlocated",
          "name": "关西",
          "original": "關西",
          "placeId": "关西",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "范围待考",
          "sources": [
            "shuowen-2",
            "shuowen-6",
            "shiming-7",
            "shuowen-sibu-2",
            "shuowen-sibu-6"
          ],
          "basis": "《说文解字》逆「迎也。从辵屰聲。關東曰逆，關西曰迎。」；《说文解字》槌「關東謂之槌，關西謂之㭙。从木追聲。」；《说文解字》栚「槌之橫者也。關西謂之㯢。从木灷聲。」；《释名》矢「矢指也言其有所指向迅疾也又謂之箭箭進也其本曰足失形似木木以下爲本本以根爲足也又謂之鏑鏑敵也可以禦敵也齊人謂之鏃鏃族也言其所中皆族滅也關西曰釭釭鉸也言有交刃也其體曰幹言梃幹也其旁曰羽如鳥羽也鳥須羽而飛矢須羽而前也齊人曰衞所以導衞矢也」；《释名》輞「關西曰輮」 《说文》逆、槌、栚三条与《释名》矢、輞两条均只给「關西」这一地域词，未举郡县。"
        },
        {
          "id": "donghan-haidai",
          "kind": "unlocated",
          "name": "海岱之间",
          "original": "海岱之閒",
          "placeId": "海岱之间",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》睎「望也。从目，稀省聲。海岱之閒謂眄曰睎。」 《说文》睎条只给「海岱之閒」，未举郡县。"
        },
        {
          "id": "donghan-jianghuai",
          "kind": "unlocated",
          "name": "江淮之间",
          "original": "江淮之間",
          "placeId": "江淮之间",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-12",
            "shuowen-14",
            "shuowen-sibu-4",
            "shuowen-sibu-12",
            "shuowen-sibu-14"
          ],
          "basis": "《说文解字》瞯「戴目也。从目閒聲。江淮之間謂眄曰瞯。」；《说文解字》媞「諦也。一曰妍黠也。一曰江淮之閒謂母曰媞。从女是聲。」；《说文解字》錡「鉏䥏也。从金奇聲。江淮之閒謂釜曰錡。」 《说文》瞯、媞、錡三条只给「江淮之間／江淮之閒」，未举郡县。"
        },
        {
          "id": "donghan-yizhou",
          "kind": "site",
          "name": "益州",
          "original": "益州",
          "placeId": "益州",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》矔「目多精也。从目雚聲。益州謂瞋目曰矔。」 CHGIS V6 府州级点在 100—121 窗口内按名称精确命中唯一一条「益州」（SYS_ID=211050，TYPE_CH=州，BEG_YR=25，END_YR=185，PRES_LOC 今四川省广汉县北外乡），即益州刺史部治所（雒县）。另有一条子串命中「益州郡」（SYS_ID=80724，23—224，今云南省晋宁县治东北晋城镇）是南中郡，与刺史部无关，已剔除。",
          "coordinates": [
            30.994,
            104.2862
          ]
        },
        {
          "id": "donghan-yiliang",
          "kind": "site",
          "name": "益梁",
          "original": "益、梁",
          "placeId": "益梁",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-3",
            "shuowen-sibu-3"
          ],
          "basis": "《说文解字》譎「權詐也。益、梁曰謬欺，天下曰譎。从言矞聲。」。同条「天下曰譎」的「天下」不是地域限定，未据此建记录，见 unverified。 「益、梁」为并称地域，候选沿用仓库 han-liangyi（梁益之间）示意多边形。",
          "coordinates": [
            30.994,
            104.2862
          ]
        },
        {
          "id": "donghan-wuchu",
          "kind": "site",
          "name": "吴楚",
          "original": "吳楚",
          "placeId": "吴楚",
          "date": "东汉（许慎《说文解字》）",
          "precision": "县级",
          "sources": [
            "shuowen-4",
            "shuowen-12",
            "shuowen-sibu-4",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》眮「吳楚謂瞋目、顧視曰眮。从目同聲。」；《说文解字》娃「圜深目皃。或曰吳楚之閒謂好曰娃。从女圭聲。」 候选沿用仓库 weijin-wuchu（吴楚）示意多边形。",
          "coordinates": [
            31.3127,
            120.6186
          ]
        },
        {
          "id": "donghan-wu",
          "kind": "site",
          "name": "吴",
          "original": "吳",
          "placeId": "吴",
          "date": "东汉（许慎《说文解字》）",
          "precision": "县级",
          "sources": [
            "shuowen-3",
            "shuowen-sibu-3"
          ],
          "basis": "《说文解字》聿「所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲。」 CHGIS V6 县级点在 100—121 窗口内「吳」命中 2 条，剔除假阳性（吴房县，今河南遂平）后唯一命中吴县（SYS_ID=40404，BEG_YR=23，END_YR=590，PRES_LOC 今江苏苏州市区），与本条自述「《说文》「吳」指吴郡—会稽一带」相符。旁证：CHGIS 会稽郡 SYS_ID=32052（-222—128）治所点与吴县同点（31.3127, 120.6186），汉代会稽郡治吴县；吴郡 SYS_ID=32054（129—548）年代不覆盖 100—121。",
          "coordinates": [
            31.3127,
            120.6186
          ]
        },
        {
          "id": "donghan-yan",
          "kind": "unlocated",
          "name": "燕",
          "original": "燕",
          "placeId": "燕",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-3",
            "shuowen-sibu-3"
          ],
          "basis": "《说文解字》聿「所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲。」；《说文解字》訦「燕、代、東齊謂信訦。从言冘聲。」 《说文》聿、訦两条的「燕」是幽州地域旧称。"
        },
        {
          "id": "donghan-dai",
          "kind": "site",
          "name": "代",
          "original": "代",
          "placeId": "代",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-3",
            "shuowen-sibu-3"
          ],
          "basis": "《说文解字》訦「燕、代、東齊謂信訦。从言冘聲。」 《说文》訦条「燕、代、東齊謂信訦」只给「代」这一地域词。",
          "coordinates": [
            40.3538,
            113.7524
          ]
        },
        {
          "id": "donghan-dongqi",
          "kind": "unlocated",
          "name": "东齐",
          "original": "東齊",
          "placeId": "东齐",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-3",
            "shuowen-sibu-3"
          ],
          "basis": "《说文解字》訦「燕、代、東齊謂信訦。从言冘聲。」 《说文》訦条「燕、代、東齊」并举，未举郡县。"
        },
        {
          "id": "donghan-qilu",
          "kind": "contact",
          "name": "齐鲁",
          "original": "齊魯",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "跨地域示意",
          "sources": [
            "shuowen-6",
            "shiming-1",
            "shiming-5",
            "shuowen-sibu-6"
          ],
          "basis": "《说文解字》榱「秦名爲屋椽，周謂之榱，齊魯謂之桷。从木衰聲。」；《释名》枉矢「枉矢，齊魯謂光景為枉矢，言其光行若射矢之所至也。亦言其氣枉暴有所災害也。」；《释名》欋「四達曰衢；齊、魯謂四齒杷為欋；欋杷地，則有四處，此道似之也。」；《释名》逵「九達曰逵；齊、魯謂道多為逵，此形然也。」；《释名》楹「楹，亭也。亭亭然孤立，旁無所依也。齊魯讀曰輕；輕，勝也。孤立獨處能勝任上重也。」；《释名》庫「庫，舍也，物所在之舍也。故齊魯謂庫曰舍也。」 候选沿用仓库 han-qilu（齐鲁之间）示意多边形。",
          "direction": "鲁国（治鲁县，曲阜） ↔ 齐国（治临淄）；原文「齊魯謂之桷」「齊、魯謂道多為逵」，未定单向",
          "coordinates": [
            [
              35.5975,
              116.9861
            ],
            [
              36.8512,
              118.3446
            ]
          ]
        },
        {
          "id": "donghan-qi",
          "kind": "site",
          "name": "齐",
          "original": "齊",
          "placeId": "齐",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "城址级",
          "sources": [
            "shuowen-6",
            "shuowen-9",
            "shuowen-3",
            "shuowen-2",
            "shuowen-11",
            "shiming-4",
            "shiming-5",
            "shiming-7",
            "shiming-8",
            "shuowen-sibu-6",
            "shuowen-sibu-9",
            "shuowen-sibu-3",
            "shuowen-sibu-2",
            "shuowen-sibu-11"
          ],
          "basis": "《说文解字》楣「秦名屋𣝼聯也。齊謂之檐，楚謂之梠。从木眉聲。」；《说文解字》厃「仰也。从人在厂上。一曰屋梠也，秦謂之桷，齊謂之厃。」；《说文解字》訏「詭譌也。从言于聲。一曰訏，𧪰。齊、楚謂信曰訏。」；《说文解字》䢐「往也。从辵且聲。䢐，齊語。」；《说文解字》㭒「臿也。从木㠯聲。一曰徙土輂，齊人語也。」；《说文解字》霄「雨䨘爲霄。从雨肖聲。齊語也。」；《说文解字》欘「斫也，齊謂之鎡錤。一曰斤柄，性自曲者。从木屬聲。」；《释名》豉「豉，嗜也。五味調和，須之而成，乃可甘嗜也。故齊人謂豉聲如嗜也。」；《释名》繐「繐，齊人謂涼謂惠，言服之輕細涼惠也。」；《释名》簂「簂，恢也，恢廓覆髮上也。魯人曰頍；頍，傾也，著之傾近前也。齊人曰幌，飾形貌也。」；《释名》綃頭「綃頭，綃，鈔也，鈔髮使上從也。或曰陌頭，言其從後橫陌而前也。齊人謂之㡋，言㡋歛髮使上從也。」（此条「㡋」字在维基文库点校本该页缺字、作「?」占位，未能逐字核对，待 ctext 影印本 https://ctext.org/shi-ming/zhs 复核）；《释名》韠「韠，蔽也，所以蔽膝前也，婦人蔽膝亦如之。齊人謂之巨巾。」；《释名》袍「袍，丈夫著下至跗者也。袍，苞也；苞，內衣也。婦人以絳作衣裳，上下連，四起施緣。亦曰袍，義亦然也。齊人謂如衫而小袖曰侯頭，侯頭猶言解瀆，臂直通之言也。」；《释名》屝「齊人謂韋屨曰屝；屝，皮也，以皮作之不借言賤易有宜各自蓄之不假借人也。」；《释名》搏腊「齊人云搏腊搏腊猶把作麤貌也。」；《释名》鋤「鋤助也去穢助苗長也齊人謂其柄曰橿橿然正直也頭曰鶴似鶴頭也」；《释名》矢「矢指也言其有所指向迅疾也又謂之箭箭進也其本曰足失形似木木以下爲本本以根爲足也又謂之鏑鏑敵也可以禦敵也齊人謂之鏃鏃族也言其所中皆族滅也關西曰釭釭鉸也言有交刃也其體曰幹言梃幹也其旁曰羽如鳥羽也鳥須羽而飛矢須羽而前也齊人曰衞」；《释名》車枕「齊人謂車枕以前曰縮言局縮也」；《释名》翣「翣齊人謂扇爲翣此似之也象翣扇爲清涼也」。「欘」条为本次自魏晋方向转交而来的东汉材料（原 weijin-guopu-qi），见 transfers。 《说文》楣、厃、訏、䢐、㭒、霄、欘七条与《释名》豉、繐、簂、綃頭、韠、袍、屝、搏腊、鋤、矢、車枕、翣十二条均作「齊人／齊語／齊、楚」。",
          "coordinates": [
            36.8512,
            118.3446
          ]
        },
        {
          "id": "donghan-shu",
          "kind": "site",
          "name": "蜀",
          "original": "蜀",
          "placeId": "蜀",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-12",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》姐「蜀謂母曰姐，淮南謂之社。从女且聲。」 CHGIS V6 府州级点在 100—121 窗口内「蜀」唯一命中蜀郡（SYS_ID=211047，BEG_YR=36，END_YR=288，PRES_LOC 今四川省成都市），与本条自述「《说文》「蜀」指蜀郡（成都一带）」相符；另一条蜀郡 SYS_ID=211046（-316—24）年代不覆盖窗口，蜀郡属国 SYS_ID=211135（122—167）亦不覆盖。",
          "coordinates": [
            30.6659,
            104.0755
          ]
        },
        {
          "id": "donghan-huainan",
          "kind": "unlocated",
          "name": "淮南",
          "original": "淮南",
          "placeId": "淮南",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-12",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》姐「蜀謂母曰姐，淮南謂之社。从女且聲。」 《说文》姐条「蜀謂母曰姐，淮南謂之社」只给「淮南」这一地域词。"
        },
        {
          "id": "donghan-chenchu",
          "kind": "site",
          "name": "陈楚之间",
          "original": "陳楚之閒",
          "placeId": "陈楚之间",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-5",
            "shuowen-10",
            "shuowen-sibu-5",
            "shuowen-sibu-10"
          ],
          "basis": "《说文解字》餥「𩝍也。从食非聲。陳楚之閒相謁食麥飯曰餥。」；《说文解字》悼「懼也。陳楚謂懼曰悼。从心卓聲。」 候选沿用仓库 han-chen（陈魏宋楚之间）示意多边形。",
          "coordinates": [
            33.7503,
            114.8859
          ]
        },
        {
          "id": "donghan-chuying",
          "kind": "site",
          "name": "楚颍之间",
          "original": "楚潁之閒",
          "placeId": "楚颍之间",
          "date": "东汉（许慎《说文解字》）",
          "precision": "城址级",
          "sources": [
            "shuowen-10",
            "shuowen-sibu-10"
          ],
          "basis": "《说文解字》𢟤「楚潁之閒謂憂曰𢟤。从心𠩺聲。」 《说文》𢟤条只给「楚潁之閒」。",
          "coordinates": [
            34.1615,
            113.4667
          ]
        },
        {
          "id": "donghan-hanzheng",
          "kind": "region",
          "name": "韩郑",
          "original": "韓鄭",
          "placeId": "韩郑",
          "date": "东汉（许慎《说文解字》）",
          "precision": "跨地域示意",
          "sources": [
            "shuowen-10",
            "shuowen-sibu-10"
          ],
          "basis": "《说文解字》憮「愛也。韓鄭曰憮。一曰不動。从心無聲。」 《说文》憮条「韓鄭曰憮」。",
          "coordinates": [
            [
              34.1615,
              113.4667
            ],
            [
              34.8744,
              113.5344
            ],
            [
              34.3973,
              113.7191
            ]
          ]
        },
        {
          "id": "donghan-heshuo",
          "kind": "unlocated",
          "name": "河朔",
          "original": "河朔",
          "placeId": "河朔",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-11",
            "shuowen-sibu-11"
          ],
          "basis": "《说文解字》涾「涫溢也。今河朔方言謂沸溢爲涾。从水沓聲。」 《说文》涾条「今河朔方言謂沸溢爲涾」。"
        },
        {
          "id": "donghan-songlu",
          "kind": "site",
          "name": "宋鲁",
          "original": "宋魯",
          "placeId": "宋鲁",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "县级",
          "sources": [
            "shuowen-2",
            "shiming-4",
            "shuowen-sibu-2"
          ],
          "basis": "《说文解字》適「之也。从辵啻聲。適，宋魯語。」；《释名》醢「醢，海也，冥也，封塗使密冥乃成也。醢多汁者曰醯；醯，瀋也。宋魯人皆謂汁為瀋。」 候选沿用仓库 han-songlu（宋鲁之间）示意多边形。",
          "coordinates": [
            35.5975,
            116.9861
          ]
        },
        {
          "id": "donghan-chensong",
          "kind": "contact",
          "name": "陈宋",
          "original": "陳、宋",
          "date": "东汉（许慎《说文解字》）",
          "precision": "跨地域示意",
          "sources": [
            "shuowen-12",
            "shuowen-sibu-12"
          ],
          "basis": "《说文解字》拓「拾也。陳、宋語。从手石聲。」 《说文》拓条「拾也。陳、宋語」。",
          "direction": "陈国（治陈县，淮阳） ↔ 梁国故治睢阳（宋）；原文「陳、宋語」，未定单向",
          "coordinates": [
            [
              33.7503,
              114.8859
            ],
            [
              34.4477,
              115.6461
            ]
          ]
        },
        {
          "id": "donghan-qingxu",
          "kind": "unlocated",
          "name": "青徐",
          "original": "青徐",
          "placeId": "青徐",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-1",
            "shiming-3",
            "shiming-4",
            "shiming-2",
            "shiming-5",
            "shiming-8"
          ],
          "basis": "《释名》天「天，豫司兗冀以舌腹言之。天，顯也，在上高顯也。青徐以舌頭言之。天，坦也，坦然高而遠也。」；《释名》風「風，兗豫司冀橫口合脣言之。風，汜也，其氣博汜而動物也。青徐言風，踧口開脣推氣言之。風，放也，氣放散也。」；《释名》女「女，如也，婦人外成如人也。故三從之義，少如父教，嫁如夫命，老如子言，青徐州曰：娪；娪，忤也。」；《释名》兄「兄，荒也；荒，大也。故青徐人謂兄為荒也。」；《释名》長婦「青徐人謂長婦曰稙長，禾苖先生者曰稙取名於此也。荊豫人謂長婦曰熟；熟，祝也，祝始也。」；《释名》厚「厚，後也，有終後也，故青徐人言厚曰後也。」；《释名》事「事，偉也；偉，立也，凡所立之功也。故青徐人言立曰偉也。」；《释名》䑍「䑍，在頤纓理之中也。青徐謂之脰。物投其中，受而下之也。又謂之嗌。氣所流通，阨要之處也。」；《释名》籬「籬，離也，以柴竹作之䟽離離也。青徐曰椐，椐，居也，居於中也。」；《释名》癬「癬徙也浸淫移徙處自廣也故青徐謂癬爲徙也」 《释名》天、風、女、兄、長婦、厚、事、䑍、籬、癬十条均作「青徐」。"
        },
        {
          "id": "donghan-yusijiyi",
          "kind": "unlocated",
          "name": "豫司兗冀",
          "original": "豫司兗冀／兗豫司冀",
          "placeId": "豫司兗冀",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-1"
          ],
          "basis": "《释名》天「天，豫司兗冀以舌腹言之。天，顯也，在上高顯也。青徐以舌頭言之。天，坦也，坦然高而遠也。」；《释名》風「風，兗豫司冀橫口合脣言之。風，汜也，其氣博汜而動物也。青徐言風，踧口開脣推氣言之。風，放也，氣放散也。」。这两条是《释名》里唯一以发音部位（舌腹／舌头、横口合脣／踧口开脣）区分地域的记录，是东汉最直接的语音地理证据。 《释名》天、風两条以发音部位区分地域，是东汉最直接的语音地理证据。"
        },
        {
          "id": "donghan-yanzhou",
          "kind": "unlocated",
          "name": "兗州",
          "original": "兗州",
          "placeId": "兗州",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-1"
          ],
          "basis": "《释名》澤「水泆出所為澤曰掌，水停處如手掌中也。今兗州人謂澤曰掌也。」 《释名》澤条「今兗州人謂澤曰掌也」。"
        },
        {
          "id": "donghan-yanyu",
          "kind": "unlocated",
          "name": "兗豫",
          "original": "兗豫",
          "placeId": "兗豫",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-4"
          ],
          "basis": "《释名》溏浹「兗豫曰溏浹，就形名之也。」 《释名》溏浹条「兗豫曰溏浹」。"
        },
        {
          "id": "donghan-yanji",
          "kind": "unlocated",
          "name": "兗冀",
          "original": "兗冀",
          "placeId": "兗冀",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-7"
          ],
          "basis": "《释名》歌「人聲曰歌歌柯也所歌之言是其質也以聲吟詠有上下如草木之有柯葉也故兗冀言歌聲如柯也」；《释名》車枕「齊人謂車枕以前曰縮言局縮也兗冀曰育御者坐中執御育育然也」。「故兗冀言歌聲如柯也」是《释名》第三条以语音区分地域的记录（另两条为释天的「天」「風」）。 《释名》歌、車枕两条作「兗冀」。"
        },
        {
          "id": "donghan-youzhou",
          "kind": "unlocated",
          "name": "幽州",
          "original": "幽州",
          "placeId": "幽州",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-2"
          ],
          "basis": "《释名》額「額，鄂也，有垠鄂也，故幽州人則謂之鄂也。」 《释名》額条「故幽州人則謂之鄂也」。"
        },
        {
          "id": "donghan-jizhou",
          "kind": "unlocated",
          "name": "冀州",
          "original": "冀州",
          "placeId": "冀州",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-5"
          ],
          "basis": "《释名》留幕「留幕，冀州所名，大褶下至膝者也。留，牢也；幕，絡也。言牢絡在衣表也。」 《释名》留幕条「留幕，冀州所名」。"
        },
        {
          "id": "donghan-bingji",
          "kind": "site",
          "name": "并冀",
          "original": "并冀",
          "placeId": "并冀",
          "date": "东汉末（刘熙《释名》）",
          "precision": "城址级",
          "sources": [
            "shiming-5"
          ],
          "basis": "《释名》廡「大屋曰廡；廡，幠也。幠覆也并冀人謂之庌；庌，正也。屋之正大者也。」 《释名》廡条「并冀人謂之庌」。",
          "coordinates": [
            37.7396,
            112.4888
          ]
        },
        {
          "id": "donghan-jingzhou",
          "kind": "unlocated",
          "name": "荆州",
          "original": "荊州",
          "placeId": "荆州",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-5"
          ],
          "basis": "《释名》䙱「䙱，屬也，衣裳上下相連屬也。荊州謂禪衣曰布䙱，亦是襜襦，言其襜襜宏俗也。」；《释名》搏腊「齊人云搏腊搏腊猶把作麤貌也。荊州人曰麤麻韋草皆同名也。」 《释名》䙱、搏腊两条作「荊州」。"
        },
        {
          "id": "donghan-lu",
          "kind": "site",
          "name": "鲁",
          "original": "魯",
          "placeId": "鲁",
          "date": "东汉末（刘熙《释名》）",
          "precision": "县级",
          "sources": [
            "shiming-4"
          ],
          "basis": "《释名》簂「簂，恢也，恢廓覆髮上也。魯人曰頍；頍，傾也，著之傾近前也。齊人曰幌，飾形貌也。」 CHGIS V6 县级点在 150—220 窗口内「魯」命中 2 条，剔除假阳性（鲁阳县，今河南鲁山）后唯一命中鲁县（SYS_ID=45180，BEG_YR=-182，END_YR=582，PRES_LOC 今山东曲阜市），与本条自述「「魯」为鲁国（曲阜一带）」相符。CHGIS 全库无「鲁国」条目，鲁县即汉鲁国治所。",
          "coordinates": [
            35.5975,
            116.9861
          ]
        },
        {
          "id": "donghan-yiluo",
          "kind": "unlocated",
          "name": "伊洛而南",
          "original": "伊洛而南",
          "placeId": "伊洛而南",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shiming-5",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」；《释名》褘衣「王后之上服曰褘衣，畫翬雉之文於衣也。伊洛而南，雉青質五色備曰翬。」 《说文》雉条「伊洛而南曰翬」与《释名》褘衣条「伊洛而南，雉青質五色備曰翬」。"
        },
        {
          "id": "donghan-jianghuainan",
          "kind": "unlocated",
          "name": "江淮而南",
          "original": "江淮而南",
          "placeId": "江淮而南",
          "date": "东汉（许慎《说文解字》100—121／刘熙《释名》约150—220）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shiming-5",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」；《释名》褘衣「鷂翬，畫鷂雉之文於衣也。江淮而南，雉素質五朵皆備成章曰鷂。」 《说文》雉条「江淮而南曰搖」与《释名》鷂翬条。"
        },
        {
          "id": "donghan-nanfang",
          "kind": "unlocated",
          "name": "南方",
          "original": "南方",
          "placeId": "南方",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。 CHGIS V6 在 100—121 窗口内「南方」0 命中。按口径 3（宽泛地域指称改 unlocated、保留文字证据、不画几何）改判 kind=unlocated，不写 coordinates。"
        },
        {
          "id": "donghan-dongfang",
          "kind": "unlocated",
          "name": "东方",
          "original": "東方",
          "placeId": "东方",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。 CHGIS V6 在 100—121 窗口内「東方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
        },
        {
          "id": "donghan-beifang",
          "kind": "unlocated",
          "name": "北方",
          "original": "北方",
          "placeId": "北方",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。 CHGIS V6 在 100—121 窗口内「北方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
        },
        {
          "id": "donghan-xifang",
          "kind": "unlocated",
          "name": "西方",
          "original": "西方",
          "placeId": "西方",
          "date": "东汉（许慎《说文解字》）",
          "precision": "范围待考",
          "sources": [
            "shuowen-4",
            "shuowen-sibu-4"
          ],
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。 CHGIS V6 在 100—121 窗口内「西方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
        },
        {
          "id": "donghan-jiangnan",
          "kind": "unlocated",
          "name": "江南",
          "original": "江南",
          "placeId": "江南",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-7"
          ],
          "basis": "《释名》𦩍「三百斛曰𦩍𦩍貂也貂短也江南所名短而廣安不傾危者也」 《释名》𦩍条「三百斛曰𦩍，𦩍貂也，貂短也，江南所名短而廣安不傾危者也」。CHGIS V6 在 150—220 窗口内「江南」0 命中（子串检索亦为 0）。「江南」属口径 3 点名的宽泛地域指称，改判 kind=unlocated，保留文字证据，不画几何。"
        },
        {
          "id": "donghan-yangyuyidong",
          "kind": "unlocated",
          "name": "扬豫以东",
          "original": "揚豫以東",
          "placeId": "扬豫以东",
          "date": "东汉末（刘熙《释名》）",
          "precision": "范围待考",
          "sources": [
            "shiming-8"
          ],
          "basis": "《释名》吐「吐瀉也故揚豫以東謂瀉爲吐也」 《释名》吐条「故揚豫以東謂瀉爲吐也」。"
        }
      ]
    },
    {
      "id": "weijin",
      "name": "魏晋南北朝",
      "years": "220年至589年",
      "summary": "永嘉年间，北方流民越淮渡江。到六世纪，颜之推以金陵、洛下比较南北语音，还记下河北士人和江南乡间对外祖父母的称呼“家公”“家母”。",
      "records": [
        {
          "id": "weijin-hebei",
          "kind": "region",
          "name": "河北",
          "original": "河北",
          "date": "六世纪后期",
          "precision": "流域方位示意",
          "sources": [
            "yan",
            "fengcao"
          ],
          "basis": "《风操》记河北士人的称谓，《音辞》另记河北读“焉”混同一音。按黄河以北、邺城一带概示。",
          "coordinates": [
            [
              39.5,
              114
            ],
            [
              39.2,
              117
            ],
            [
              37.2,
              117.6
            ],
            [
              35.6,
              115
            ],
            [
              35.8,
              113
            ],
            [
              37.5,
              112.8
            ]
          ]
        },
        {
          "id": "weijin-jiangnan",
          "kind": "region",
          "name": "江南",
          "original": "江南",
          "date": "六世纪后期",
          "precision": "流域方位示意",
          "sources": [
            "yan",
            "fengcao"
          ],
          "basis": "《风操》记江南田里间的称谓，《音辞》另记江南保留“焉”的两种读法。依书中所谈南朝都邑与吴越，概示长江下游南岸一带。",
          "coordinates": [
            [
              31.7,
              117.3
            ],
            [
              32.1,
              119.3
            ],
            [
              31.8,
              121.5
            ],
            [
              30.4,
              121
            ],
            [
              29,
              119.4
            ],
            [
              29.3,
              116.1
            ],
            [
              30.7,
              116
            ]
          ]
        },
        {
          "id": "weijin-jinling",
          "kind": "site",
          "name": "金陵",
          "original": "金陵",
          "date": "六世纪南朝",
          "precision": "城址级示意",
          "sources": [
            "yan",
            "jiankang"
          ],
          "basis": "《音辞》所举南方都邑，按今南京六朝建康城旧址标示。西街遗址可核对梁代都城位置。",
          "coordinates": [
            32.04,
            118.79
          ]
        },
        {
          "id": "weijin-luoxia",
          "kind": "site",
          "name": "洛下",
          "original": "洛下",
          "date": "六世纪北朝",
          "precision": "城址级示意",
          "sources": [
            "yan",
            "luoyang"
          ],
          "basis": "颜之推用以参校方音的北方都邑。按今洛阳城区以东、白马寺至首阳山间的汉魏洛阳故城概示。",
          "coordinates": [
            34.74,
            112.63
          ]
        },
        {
          "id": "weijin-belt",
          "kind": "contact",
          "name": "吴越与金陵",
          "original": "南染吳、越",
          "date": "六世纪后期",
          "precision": "接触背景示意",
          "sources": [
            "yan"
          ],
          "basis": "颜之推认为南方都邑语音受吴越影响。按金陵至太湖的相邻方位提示接触。",
          "direction": "吴越方音影响南方都邑",
          "coordinates": [
            [
              32.04,
              118.79
            ],
            [
              31.65,
              120.1
            ],
            [
              30.86,
              120.35
            ]
          ]
        },
        {
          "id": "weijin-move",
          "kind": "migration",
          "name": "永嘉南渡",
          "original": "徐州之淮北、晉陵郡界",
          "date": "西晋永嘉年间及其后（四世纪初）",
          "precision": "起讫地域示意",
          "sources": [
            "songshu"
          ],
          "basis": "《宋书》列数州流民过淮、部分过江。选徐州淮北至今苏南晋陵郡境的一支概示。",
          "direction": "徐州淮北 → 晋陵郡境",
          "coordinates": [
            [
              34.4,
              117.2
            ],
            [
              31.85,
              119.7
            ]
          ]
        },
        {
          "id": "weijin-ye",
          "kind": "site",
          "name": "邺",
          "original": "鄴",
          "placeId": "邺",
          "date": "六世纪后期",
          "precision": "城址级",
          "sources": [
            "yanshi-7",
            "yanshi-2",
            "weishu-7b",
            "wd-Q1274372"
          ],
          "basis": "《颜氏家训·音辞》「至鄴已來，唯見崔子約、崔瞻叔姪，李祖仁、李蔚兄弟，頗事言詞，少為切正」，以邺为北方音韵参校之地；《风操》亦记「吾近至鄴」。《魏书·高祖纪下》太和十七年「癸卯，幸鄴城」。邺城遗址在今河北省临漳县西南；坐标取维基数据 Q1274372。",
          "coordinates": [
            36.2748,
            114.4002
          ]
        },
        {
          "id": "weijin-jiangling",
          "kind": "site",
          "name": "江陵",
          "original": "江陵",
          "placeId": "江陵",
          "date": "六世纪中期（梁）",
          "precision": "县级",
          "sources": [
            "yanshi-7",
            "wd-Q1198838"
          ],
          "basis": "《颜氏家训·音辞》「岐山當音為奇，江南皆呼為神祇之祇。江陵陷沒，此音被於關中，不知二者何所承案」。江陵为梁元帝都城，西魏破江陵在梁承圣三年（554）。今湖北省荆州市荆州区；坐标取维基数据 Q1198838。",
          "coordinates": [
            30.3534,
            112.19006
          ]
        },
        {
          "id": "weijin-pingcheng",
          "kind": "site",
          "name": "平城",
          "original": "平城",
          "placeId": "平城",
          "date": "五世纪后期（北魏）",
          "precision": "城址级",
          "sources": [
            "weishu-7b",
            "wd-Q11060796"
          ],
          "basis": "《魏书·高祖纪下》太和十八年「壬申，至平城宮。癸酉，臨朝堂，部分遷留」，同年「辛亥，車駕發平城宮」。平城为北魏前期都城（代京），遗址在今山西省大同市；坐标取维基数据 Q11060796。",
          "coordinates": [
            40.06473,
            113.30382
          ]
        },
        {
          "id": "weijin-jingkou",
          "kind": "site",
          "name": "京口",
          "original": "京口",
          "placeId": "京口",
          "date": "四世纪至五世纪",
          "precision": "县级",
          "sources": [
            "songshu-35",
            "wd-Q57958"
          ],
          "basis": "《宋书·州郡志一》南徐州条「文帝元嘉八年，更以江北為南兗州，江南為南徐州，治京口，割揚州之晉陵、兗州之九郡僑在江南者屬焉，故南徐州備有徐、兗、幽、冀、青、并、揚七州郡邑」。京口在今江苏省镇江市；坐标取维基数据 Q57958。",
          "coordinates": [
            32.21086,
            119.45508
          ]
        },
        {
          "id": "weijin-shanyin",
          "kind": "site",
          "name": "山阴",
          "original": "山陰",
          "placeId": "山阴",
          "date": "四世纪至五世纪",
          "precision": "县级",
          "sources": [
            "songshu-35",
            "wd-Q42666"
          ],
          "basis": "《宋书·州郡志一》会稽太守条「秦立，治吳。漢順帝永建四年，分會稽為吳郡，會稽移治山陰」。会稽郡治山阴县在今浙江省绍兴市；坐标取维基数据 Q42666。",
          "coordinates": [
            30.0,
            120.583333
          ]
        },
        {
          "id": "weijin-shouchun",
          "kind": "site",
          "name": "寿春",
          "original": "壽春",
          "placeId": "寿春",
          "date": "六世纪后期",
          "precision": "城址级",
          "sources": [
            "yanshi-2",
            "songshu-35",
            "wd-Q1349884"
          ],
          "basis": "《颜氏家训·风操》「北朝頓丘李構…其父奬，爲揚州刺史，鎮壽春，遇害」；《宋书·州郡志一》扬州刺史条「後漢治歷陽，魏、晉治壽春，晉平吳治建業」。寿春故城即今安徽省寿县县城；坐标取维基数据 Q1349884。",
          "coordinates": [
            32.57822,
            116.77938
          ]
        },
        {
          "id": "weijin-dunqiu",
          "kind": "site",
          "name": "顿丘",
          "original": "頓丘",
          "placeId": "顿丘",
          "date": "六世纪后期",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q432146"
          ],
          "basis": "《颜氏家训·风操》「北朝頓丘李構，母劉氏，夫人亡後，所住之堂，終身鎖閉」。顿丘郡、顿丘县在今河南省清丰县一带；坐标取维基数据 Q432146。",
          "coordinates": [
            35.90414,
            115.10185
          ]
        },
        {
          "id": "weijin-taishan",
          "kind": "site",
          "name": "太山",
          "original": "太山",
          "placeId": "太山",
          "date": "六世纪前期（梁初）",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q217681"
          ],
          "basis": "《颜氏家训·风操》「太山羊侃，梁初入南」。「太山」即泰山郡，郡治在今山东省泰安市一带；坐标取维基数据 Q217681。",
          "coordinates": [
            36.2001,
            117.0809
          ]
        },
        {
          "id": "weijin-wujun",
          "kind": "site",
          "name": "吴郡",
          "original": "吳郡",
          "placeId": "吴郡",
          "date": "六世纪后期",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q42622"
          ],
          "basis": "《颜氏家训·风操》记「吳郡陸襄，父閑被刑，襄終身布衣蔬飯」。吴郡治吴县，在今江苏省苏州市；坐标取维基数据 Q42622。",
          "coordinates": [
            31.3,
            120.619444
          ]
        },
        {
          "id": "weijin-jiangning",
          "kind": "site",
          "name": "江宁",
          "original": "江寧",
          "placeId": "江宁",
          "date": "六世纪后期",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q16666"
          ],
          "basis": "《颜氏家训·风操》「江寧姚子篤，母以燒死，終身不忍噉炙」。江宁县为建康京畿属县，在今江苏省南京市；坐标取维基数据 Q16666（南京市）。",
          "coordinates": [
            32.060833,
            118.778889
          ]
        },
        {
          "id": "weijin-yuzhang",
          "kind": "site",
          "name": "豫章",
          "original": "豫章",
          "placeId": "豫章",
          "date": "六世纪后期",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q171943"
          ],
          "basis": "《颜氏家训·风操》「豫章熊康父以醉而爲奴所殺，終身不復嘗酒」。豫章郡治南昌县，在今江西省南昌市；坐标取维基数据 Q171943。",
          "coordinates": [
            28.684167,
            115.887222
          ]
        },
        {
          "id": "weijin-jiangzhou",
          "kind": "site",
          "name": "江州",
          "original": "江州",
          "placeId": "江州",
          "date": "六世纪中期（梁）",
          "precision": "县级",
          "sources": [
            "yanshi-2",
            "wd-Q216077"
          ],
          "basis": "《颜氏家训·风操》「梁孝元在江州，嘗有不豫；世子方等親拜中兵參軍李猷焉」，又记「孝元經牧江州」。梁江州治寻阳，在今江西省九江市；坐标取维基数据 Q216077。",
          "coordinates": [
            29.70475,
            116.00206
          ]
        },
        {
          "id": "weijin-yingzhou",
          "kind": "site",
          "name": "郢州",
          "original": "郢州",
          "placeId": "郢州",
          "date": "六世纪中期（梁）",
          "precision": "县级",
          "sources": [
            "yanshi-7",
            "wd-Q11746"
          ],
          "basis": "《颜氏家训·音辞》记梁世一侯以「郢州」为「永州」之讹，为当时士人读音讹误之例。梁郢州治江夏郡，在今湖北省武汉市武昌一带；坐标取维基数据 Q11746（武汉市）。",
          "coordinates": [
            30.595,
            114.2975
          ]
        },
        {
          "id": "weijin-changsha",
          "kind": "site",
          "name": "长沙",
          "original": "長沙",
          "placeId": "长沙",
          "date": "四世纪初（晋）",
          "precision": "县级",
          "sources": [
            "fangyan-3",
            "guopu",
            "wd-Q174091"
          ],
          "basis": "郭璞《方言注》卷三「今長沙人呼野蘓為𦵯，音車轄」，以晋长沙郡人称说立论。晋长沙郡治临湘县，在今湖南省长沙市；坐标取维基数据 Q174091。",
          "coordinates": [
            28.19874,
            112.97087
          ]
        },
        {
          "id": "weijin-jianping",
          "kind": "site",
          "name": "建平",
          "original": "建平郡",
          "placeId": "建平",
          "date": "四世纪初（晋）",
          "precision": "县级",
          "sources": [
            "fangyan-2",
            "guopu",
            "wd-Q1262713"
          ],
          "basis": "郭璞《方言注》卷二「言黠姡也。今建平郡人呼姣為姡，胡刮反」。晋建平郡治巫县，在今重庆市巫山县；坐标取维基数据 Q1262713。",
          "coordinates": [
            31.07895,
            109.87454
          ]
        },
        {
          "id": "weijin-runan",
          "kind": "site",
          "name": "汝南",
          "original": "汝南",
          "placeId": "汝南",
          "date": "四世纪初（晋）",
          "precision": "县级",
          "sources": [
            "fangyan-3",
            "guopu",
            "wd-Q925681"
          ],
          "basis": "郭璞《方言注》卷三「汝南人呼欺為讉，託回反。亦曰詒，音殆」。晋汝南郡治悬瓠，在今河南省汝南县一带；坐标取维基数据 Q925681。",
          "coordinates": [
            33.00392,
            114.35327
          ]
        },
        {
          "id": "weijin-jiangdong",
          "kind": "region",
          "name": "江东",
          "original": "江東",
          "placeId": "江东",
          "date": "四世纪初（晋）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-4",
            "guopu"
          ],
          "basis": "郭璞《方言注》屡以「今江東」立说，如卷二「今江東人呼快為愃，相緣反」、卷三「今江東人呼荏為䓊，音魚」「今江東名為溫菘」「今江東亦呼葰耳」、卷四「江東通呼巾𢁥耳」。郭璞河东闻喜人而南渡建康，江东据此概示长江下游南岸（苏南、浙北、皖南）。",
          "coordinates": [
            [
              32.0,
              117.0
            ],
            [
              32.2,
              119.8
            ],
            [
              31.0,
              121.5
            ],
            [
              29.5,
              121.0
            ],
            [
              28.9,
              119.0
            ],
            [
              29.8,
              116.5
            ],
            [
              31.0,
              116.0
            ]
          ]
        },
        {
          "id": "weijin-guanxi",
          "kind": "region",
          "name": "关西",
          "original": "關西",
          "placeId": "关西",
          "date": "四世纪初（晋）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-3",
            "fangyan-4",
            "guopu"
          ],
          "basis": "郭璞《方言注》卷一「今關西人亦呼好爲媌，莫交反」「今關西人呼打爲㨆，音廩，或洛感反」「今關西人呼食欲包爲䭡䭓」、卷四「音碑，今關西語然也」。「關」指函谷关，关西据此概示渭水流域至陇右，与「秦陇」区相邻。",
          "coordinates": [
            [
              37.5,
              105.0
            ],
            [
              37.5,
              108.8
            ],
            [
              35.5,
              109.5
            ],
            [
              34.2,
              108.3
            ],
            [
              33.8,
              105.5
            ],
            [
              34.5,
              103.0
            ],
            [
              36.0,
              102.8
            ]
          ]
        },
        {
          "id": "weijin-longyou",
          "kind": "region",
          "name": "陇右",
          "original": "隴右",
          "placeId": "陇右",
          "date": "四世纪初（晋）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-3",
            "guopu"
          ],
          "basis": "郭璞《方言注》卷三「倯猶保倯也。今隴右人名孏為倯，相容反」。陇右据此概示陇山以西至河西，与「秦陇」区部分重叠。",
          "coordinates": [
            [
              38.5,
              102.0
            ],
            [
              38.5,
              106.0
            ],
            [
              35.8,
              106.5
            ],
            [
              34.3,
              104.5
            ],
            [
              33.8,
              101.5
            ],
            [
              35.5,
              100.5
            ]
          ]
        },
        {
          "id": "weijin-huainan",
          "kind": "region",
          "name": "淮南",
          "original": "淮南",
          "placeId": "淮南",
          "date": "四世纪初（晋）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-3",
            "guopu"
          ],
          "basis": "郭璞《方言注》卷三「今淮南人亦呼壯。壯，傷也」。淮南据此概示淮水以南、长江以北的淮南郡一带。",
          "coordinates": [
            [
              33.5,
              115.5
            ],
            [
              33.5,
              118.5
            ],
            [
              32.0,
              119.5
            ],
            [
              30.8,
              118.5
            ],
            [
              31.0,
              115.5
            ],
            [
              32.3,
              114.5
            ]
          ]
        },
        {
          "id": "weijin-wuchu",
          "kind": "region",
          "name": "吴楚",
          "original": "吳楚",
          "placeId": "吴楚",
          "date": "六世纪末至七世纪初（《切韵序》记开皇初论音）",
          "precision": "跨地域示意",
          "sources": [
            "qieyun-xu",
            "hanshu-28x"
          ],
          "basis": "陆法言《切韵序》「吳楚則時傷輕淺，燕趙則多傷重濁，秦隴則去聲為入，梁益則平聲似去」，以四区并列论方音。序作于隋仁寿元年（601），所记为开皇初年（581年后）刘臻、颜之推等南北朝人论音之语，反映南北朝方音格局。范围据《汉书·地理志下》吴地、楚地两条所列郡国，概示长江中下游。",
          "coordinates": [
            [
              32.0,
              110.5
            ],
            [
              32.8,
              117.5
            ],
            [
              31.8,
              121.5
            ],
            [
              30.2,
              121.0
            ],
            [
              28.6,
              117.5
            ],
            [
              27.8,
              113.5
            ],
            [
              29.5,
              110.0
            ],
            [
              30.8,
              109.5
            ]
          ]
        },
        {
          "id": "weijin-yanzhao",
          "kind": "region",
          "name": "燕赵",
          "original": "燕趙",
          "placeId": "燕赵",
          "date": "六世纪末至七世纪初（《切韵序》记开皇初论音）",
          "precision": "跨地域示意",
          "sources": [
            "qieyun-xu",
            "hanshu-28x"
          ],
          "basis": "《切韵序》「燕趙則多傷重濁」。范围据《汉书·地理志下》燕地条「東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門」与赵地条「北有信都、真定、常山、中山…西有太原、定襄、雲中、五原、上黨」，概示今河北至山西北部、辽西一带。",
          "coordinates": [
            [
              40.6,
              113.5
            ],
            [
              40.6,
              118.0
            ],
            [
              39.0,
              118.5
            ],
            [
              37.2,
              117.5
            ],
            [
              36.0,
              115.5
            ],
            [
              36.3,
              112.5
            ],
            [
              38.0,
              111.8
            ],
            [
              39.6,
              112.0
            ]
          ]
        },
        {
          "id": "weijin-qinlong",
          "kind": "region",
          "name": "秦陇",
          "original": "秦隴",
          "placeId": "秦陇",
          "date": "六世纪末至七世纪初（《切韵序》记开皇初论音）",
          "precision": "跨地域示意",
          "sources": [
            "qieyun-xu",
            "hanshu-28x"
          ],
          "basis": "《切韵序》「秦隴則去聲為入」。秦指关中，陇指陇右；范围据《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西」，概示渭水流域至陇山以西。",
          "coordinates": [
            [
              37.0,
              103.5
            ],
            [
              37.2,
              108.5
            ],
            [
              35.5,
              109.5
            ],
            [
              34.0,
              108.5
            ],
            [
              33.5,
              105.5
            ],
            [
              34.0,
              103.0
            ],
            [
              35.5,
              102.5
            ]
          ]
        },
        {
          "id": "weijin-liangyi",
          "kind": "region",
          "name": "梁益",
          "original": "梁益",
          "placeId": "梁益",
          "date": "六世纪末至七世纪初（《切韵序》记开皇初论音）",
          "precision": "跨地域示意",
          "sources": [
            "qieyun-xu",
            "hanshu-28x"
          ],
          "basis": "《切韵序》「梁益則平聲似去」。梁、益为魏晋所置梁州、益州；范围据《汉书·地理志下》秦地条「南有巴、蜀、廣漢、犍為、武都」，概示汉中至四川盆地。",
          "coordinates": [
            [
              33.2,
              104.5
            ],
            [
              32.5,
              108.0
            ],
            [
              30.8,
              108.5
            ],
            [
              28.8,
              106.0
            ],
            [
              28.5,
              102.5
            ],
            [
              30.5,
              102.0
            ],
            [
              32.5,
              102.5
            ]
          ]
        },
        {
          "id": "weijin-shandong",
          "kind": "region",
          "name": "山东",
          "original": "山東",
          "placeId": "山东",
          "date": "六世纪后期",
          "precision": "跨地域示意",
          "sources": [
            "yanshi-2"
          ],
          "basis": "《颜氏家训·风操》「江南喪哭，時有哀訴之言耳；山東重喪，則唯呼蒼天，期功以下，則唯呼痛深，便是號而不哭」。「山東」在此指太行山以东的齐、鲁旧地，范围小于「北土」；概示今山东及冀南、豫东一带。",
          "coordinates": [
            [
              37.8,
              117.0
            ],
            [
              38.0,
              120.0
            ],
            [
              37.2,
              122.3
            ],
            [
              36.3,
              120.3
            ],
            [
              35.2,
              118.8
            ],
            [
              35.3,
              116.8
            ],
            [
              36.5,
              116.5
            ]
          ]
        },
        {
          "id": "weijin-beitu",
          "kind": "region",
          "name": "北土",
          "original": "北土",
          "placeId": "北土",
          "date": "六世纪后期",
          "precision": "跨地域示意",
          "sources": [
            "yanshi-2"
          ],
          "basis": "《颜氏家训·风操》「北土多有名兒爲驢駒、豚子者」「北土人多呼爲姪」「北土風俗，都不行此」。「北土」为与江南相对的北朝境内通称，概示黄河流域至太行以东。",
          "coordinates": [
            [
              41.0,
              110.0
            ],
            [
              41.0,
              119.5
            ],
            [
              38.0,
              120.5
            ],
            [
              35.0,
              117.0
            ],
            [
              34.5,
              112.0
            ],
            [
              36.5,
              108.0
            ],
            [
              39.5,
              107.5
            ]
          ]
        },
        {
          "id": "weijin-guanzhong",
          "kind": "region",
          "name": "关中",
          "original": "關中",
          "placeId": "关中",
          "date": "六世纪后期",
          "precision": "跨地域示意",
          "sources": [
            "yanshi-7",
            "yanshi-2",
            "qieyun-xu"
          ],
          "basis": "《颜氏家训·音辞》记江南读音「江陵陷沒，此音被於關中，不知二者何所承案」；《风操》记北朝议曹语「豈得尙作關中舊意」。关中概示渭水中下游，与《切韵序》「秦隴則去聲為入」的秦陇区相邻。",
          "coordinates": [
            [
              35.6,
              107.0
            ],
            [
              35.6,
              110.3
            ],
            [
              34.8,
              110.5
            ],
            [
              34.1,
              109.0
            ],
            [
              34.2,
              107.2
            ]
          ]
        },
        {
          "id": "weijin-move-pingcheng",
          "kind": "migration",
          "name": "北魏迁都洛阳",
          "original": "平城、洛陽",
          "date": "北魏太和十七年至十九年（493–495）",
          "precision": "起讫城市示意",
          "sources": [
            "weishu-7b",
            "wd-Q11060796",
            "wd-Q11133430"
          ],
          "basis": "《魏书·高祖纪下》太和十七年九月「庚午，幸洛陽，周巡故宮基趾…仍定遷都之計」，十月「詔徵司空穆亮與尚書李沖、將作大匠董爵經始洛京」；太和十八年「壬申，至平城宮。癸酉，臨朝堂，部分遷留」，同年「辛亥，車駕發平城宮」。平城遗址在今山西省大同市（Q11060796），洛阳为汉魏洛阳故城，今河南省洛阳市东（Q11133430）。",
          "direction": "平城（代京）→ 洛阳",
          "coordinates": [
            [
              40.06473,
              113.30382
            ],
            [
              34.719483,
              112.618301
            ]
          ]
        },
        {
          "id": "weijin-move-jiangling",
          "kind": "migration",
          "name": "江陵陷没，音被关中",
          "original": "江陵、關中",
          "date": "梁承圣三年（554）以后",
          "precision": "起讫地域示意",
          "sources": [
            "yanshi-7",
            "wd-Q1198838"
          ],
          "basis": "《颜氏家训·音辞》「岐山當音為奇，江南皆呼為神祇之祇。江陵陷沒，此音被於關中，不知二者何所承案」。西魏破江陵在梁承圣三年（554），江陵士人多被迁入关中，颜之推记江南读音由此北传。取江陵至今陕西关中；江陵坐标取维基数据 Q1198838。",
          "direction": "江陵 → 关中",
          "coordinates": [
            [
              30.3534,
              112.19006
            ],
            [
              34.35,
              108.95
            ]
          ]
        },
        {
          "id": "weijin-move-taishan",
          "kind": "migration",
          "name": "太山羊侃入南",
          "original": "太山、梁",
          "date": "梁初（六世纪前期）",
          "precision": "起讫地域示意",
          "sources": [
            "yanshi-2",
            "wd-Q217681"
          ],
          "basis": "《颜氏家训·风操》「太山羊侃，梁初入南；吾近至鄴，其兄子肅訪侃委曲」。羊侃自泰山郡南入梁，取泰山至建康。",
          "direction": "泰山郡 → 江南",
          "coordinates": [
            [
              36.2001,
              117.0809
            ],
            [
              32.04,
              118.79
            ]
          ]
        },
        {
          "id": "weijin-contact-dunqiu",
          "kind": "contact",
          "name": "顿丘染江南风教",
          "original": "頓丘、江南",
          "date": "六世纪后期",
          "precision": "跨地域示意",
          "sources": [
            "yanshi-2",
            "wd-Q432146"
          ],
          "basis": "《颜氏家训·风操》「北朝頓丘李構，母劉氏，夫人亡後，所住之堂，終身鎖閉，弗忍開入也。夫人，宋廣州刺史纂之孫女，故構猶染江南風教」。以顿丘（今河南省清丰县，Q432146）与江南之间的连线标示风教北传。",
          "direction": "江南风教北传顿丘，未定单向",
          "coordinates": [
            [
              35.90414,
              115.10185
            ],
            [
              32.04,
              118.79
            ]
          ]
        },
        {
          "id": "weijin-contact-qiaojun",
          "kind": "contact",
          "name": "侨郡县与流民杂处",
          "original": "僑郡縣",
          "date": "西晋永嘉年间以后（四世纪初起）",
          "precision": "跨地域示意",
          "sources": [
            "songshu-35",
            "wd-Q57958"
          ],
          "basis": "《宋书·州郡志一》「自夷狄亂華，司、冀、雍、涼、青、并、兗、豫、幽、平諸州一時淪沒，遺民南渡，並僑置牧司，非舊土也」；南徐州条「其徙過江南及留在江北者，並立僑郡縣以司牧之…故南徐州備有徐、兗、幽、冀、青、并、揚七州郡邑」。以京口（Q57958）、晋陵一带标示侨郡县与江南土著杂处。",
          "direction": "北方流民南渡，侨郡县与土著并置",
          "coordinates": [
            [
              32.21086,
              119.45508
            ],
            [
              31.75,
              119.95
            ],
            [
              31.4,
              120.3
            ]
          ]
        },
        {
          "id": "weijin-contact-beichao",
          "kind": "contact",
          "name": "北杂夷虏",
          "original": "北雜夷虜",
          "date": "六世纪后期",
          "precision": "跨地域示意",
          "sources": [
            "yanshi-7",
            "wd-Q11060796",
            "wd-Q1274372",
            "wd-Q11133430"
          ],
          "basis": "《颜氏家训·音辞》「而南染吳、越，北雜夷虜，皆有深弊，不可具論」。「夷虜」指北朝境内的鲜卑等族，以平城—邺—洛阳一线标示北方方音的接触背景。",
          "direction": "北方方音杂入鲜卑等族语，未定单向",
          "coordinates": [
            [
              40.06473,
              113.30382
            ],
            [
              36.2748,
              114.4002
            ],
            [
              34.719483,
              112.618301
            ]
          ]
        },
        {
          "id": "weijin-lianghou",
          "kind": "unlocated",
          "name": "梁世一侯",
          "original": "梁世有一侯",
          "placeId": "梁世一侯",
          "date": "六世纪中期（梁）",
          "precision": "范围待考",
          "sources": [
            "yanshi-7"
          ],
          "basis": "《颜氏家训·音辞》记「梁世有一侯，嘗對元帝飲謔」，其人自陳「癡鈍」而讹成「颸段」，元帝答之「颸異涼風，段非幹木。」，又以「郢州」为「永州」之讹。原文仅称「梁世有一侯」，未言其籍贯与任所，故保留原称、不给坐标。"
        },
        {
          "id": "weijin-qiaozhou-jiangbei",
          "kind": "unlocated",
          "name": "江北侨立四州",
          "original": "幽、冀、青、并",
          "placeId": "江北侨立四州",
          "date": "东晋",
          "precision": "范围待考",
          "sources": [
            "songshu-35"
          ],
          "basis": "《宋书·州郡志一》南徐州条「徐、兗二州或治江北，江北又僑立幽、冀、青、并四州」。江北侨州的具体治所与辖境随时间屡迁，原文未指明，故保留原称、不画界。"
        },
        {
          "id": "weijin-gujin-xijing",
          "kind": "site",
          "name": "西京",
          "original": "今西京謂之交午",
          "placeId": "洛阳",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "县级",
          "sources": [
            "gujin-xia"
          ],
          "basis": "《古今注》卷下「问答释义第八」记当时西京（洛阳）对「交午」的称呼，「今」字表明是崔豹本人的当代记录。可与既有 weijin-luoxia（颜之推「洛下」）形成魏晋与南北朝两层洛阳语音/词汇证据。",
          "coordinates": [
            34.7316,
            112.5963
          ]
        },
        {
          "id": "weijin-gujin-yanzhi-contact",
          "kind": "contact",
          "name": "燕支与红蓝",
          "original": "出西方土人以染名為燕支中國人謂之紅藍",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "跨地域示意",
          "sources": [
            "gujin-xia"
          ],
          "basis": "《古今注》卷下「草木第六」记染草「燕支」出自西方（河西），土人名之为燕支，中国人则称「红蓝」。这是西域词形与中原词形在同一物上的对立，直接对应「接触」类记录，且填补了魏晋时期完全没有 contact 类的空白。",
          "direction": "西方（河西）词形「燕支」与中原词形「红蓝」并存，未定单向",
          "coordinates": [
            [
              37.9267,
              102.6324
            ],
            [
              34.7316,
              112.5963
            ]
          ]
        },
        {
          "id": "weijin-sanguozhi-zhouhu",
          "kind": "unlocated",
          "name": "州胡言语不与韩同",
          "original": "言語不與韓同",
          "placeId": "州胡",
          "date": "三世纪中后期（陈寿《三国志》）",
          "precision": "范围待考",
          "sources": [
            "sanguozhi-30"
          ],
          "basis": "《三国志·魏书·乌丸鲜卑东夷传》记州胡「其人差短小，言语不与韩同，皆髡头如鲜卑」，是朝鲜半岛西岸族群的语言接触记录。州胡地望学界有争议（多指今黄海道或全罗道沿海），故 precision 标为「位置待考」。"
        },
        {
          "id": "weijin-luji-qin-qilu",
          "kind": "contact",
          "name": "秦国与齐鲁「蕨／鼈」",
          "original": "秦國謂之蕨，齊魯謂之鼈",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "跨地域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》以「蕨／鼈」对立区分秦国与齐鲁，是一条东西向的词形分界，比《方言》「自关而西／自关而东」的分法更具体到物名。",
          "direction": "秦国（关中，京兆尹治长安） ↔ 齐鲁（临淄）；原文「秦國謂之蕨，齊魯謂之鼈」，未定单向",
          "coordinates": [
            [
              34.318,
              108.9372
            ],
            [
              36.864,
              118.3704
            ]
          ]
        },
        {
          "id": "weijin-luji-hedong-guannei",
          "kind": "region",
          "name": "河东关内与幽兖「葍／燕葍」",
          "original": "河東、關內謂之「葍」，幽、兗謂之「燕葍」",
          "placeId": "河东、关内、幽、兖",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "跨地域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》以「葍／燕葍」区分河东、关内与幽、兖，是一条横跨四个大区的词形分界，同时覆盖了《方言》系统的「自关而西」与「幽兖」两个旧区，可直接与既有 han-qinjin、han-qingyou 记录对照。",
          "coordinates": [
            [
              35.1802,
              111.1604
            ],
            [
              34.318,
              108.9372
            ],
            [
              39.9197,
              116.3498
            ],
            [
              35.6365,
              115.7262
            ]
          ]
        },
        {
          "id": "weijin-luji-yanzhou-qiaopei",
          "kind": "region",
          "name": "兖州与谯沛「莱蒸／莱」",
          "original": "今兗州人蒸以為茹，謂之「萊蒸」。譙、沛人謂雞蘇為萊",
          "placeId": "兖州、谯、沛",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "跨地域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》记兖州人称「莱蒸」、谯沛人称鸡苏为「莱」，并指出「此二草异而名同名」，是魏晋时期少见的同名异物辨析记录，对词形地理与物名混淆都有价值。",
          "coordinates": [
            [
              35.6365,
              115.7262
            ],
            [
              33.8793,
              115.7709
            ],
            [
              34.738,
              116.9269
            ]
          ]
        },
        {
          "id": "weijin-luji-you-yang",
          "kind": "contact",
          "name": "幽扬「蓫／蓨」",
          "original": "幽、揚謂之「蓫」，一名「蓨」",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "跨地域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》记羊蹄在幽、扬两地的共同异名「蓫」，是一条南北两端共享同一词形的记录，与「幽兖／河东关内」的对立形成对照，可用于检验魏晋时期南北词形是否已出现分化。",
          "direction": "幽州（治蓟，燕国） ↔ 扬州（治建邺）；原文「幽、揚謂之「蓫」，一名「蓨」」，未定单向",
          "coordinates": [
            [
              39.9197,
              116.3498
            ],
            [
              32.0526,
              118.769
            ]
          ]
        },
        {
          "id": "weijin-luji-jingyang",
          "kind": "contact",
          "name": "荆扬人食藻",
          "original": "荊揚人饑荒以當穀食",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "跨地域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》记荆、扬人以水藻充饥，反映的是地域饮食习俗而非词形，属民俗地理而非严格意义的方言地理，列入以便与同卷的词形条目对照，但优先级低。",
          "direction": "荆州（治江陵） ↔ 扬州（治建邺）；原文「荊揚人饑荒以當穀食」，未定单向",
          "coordinates": [
            [
              30.3504,
              112.1908
            ],
            [
              32.0526,
              118.769
            ]
          ]
        },
        {
          "id": "nanbei-shishuo-luoxia",
          "kind": "site",
          "name": "洛下书生咏与鼻疾浊音",
          "original": "安能作洛下書生詠，而少有鼻疾，語音濁",
          "placeId": "洛阳",
          "date": "五世纪中期（刘孝标注引《宋明帝文章志》）",
          "precision": "县级",
          "sources": [
            "shishuo-yaliang"
          ],
          "basis": "《世说新语·雅量》刘孝标注引《宋明帝文章志》记谢安「安能作洛下书生咏，而少有鼻疾，语音浊」，把「洛下书生咏」的音调特征与「语音浊」直接关联，是南北朝时期少见的对洛阳语音性质的描写性记录。可与既有 weijin-luoxia（颜之推「洛下」）互补。",
          "coordinates": [
            34.7316,
            112.5963
          ]
        },
        {
          "id": "weijin-huayang-jianning",
          "kind": "site",
          "name": "建宁「屯下」",
          "original": "南人謂之「屯下」",
          "placeId": "建宁郡、南中",
          "date": "四世纪后期（常璩《华阳国志》，东晋）",
          "precision": "城址级",
          "sources": [
            "huayang-4"
          ],
          "basis": "《华阳国志·南中志》记建宁郡治「故庲降都督屯也，南人谓之屯下」。常璩为东晋蜀郡人，此书是魏晋南北朝时期唯一系统记述西南的方志，填补了现有记录完全空缺的西南方向。注意《华阳国志》成书于东晋，按 ADR 0005 归入魏晋更合适；此处仍按引句所述地域单列，导入时请按 date 归一化结果决定归属。",
          "coordinates": [
            25.5311,
            103.7324
          ]
        },
        {
          "id": "weijin-huayang-wudi",
          "kind": "site",
          "name": "蜀人谓「五」为「氐」",
          "original": "故蜀人謂之作「五」〔氐〕",
          "placeId": "蜀",
          "date": "四世纪后期（常璩《华阳国志》，东晋）",
          "precision": "县级",
          "sources": [
            "huayang-3"
          ],
          "basis": "《华阳国志·蜀志》记蜀人数词「五」的读音作「氐」，是巴蜀方言音变的直接记录，与《广韵》系统的「五」读音形成对照。原文字形有校勘符号「〔氐〕」，引用时须保留并说明。",
          "coordinates": [
            30.6504,
            104.078
          ]
        },
        {
          "id": "nanbei-shuijing-shiqi",
          "kind": "site",
          "name": "酒泉延寿「石漆」",
          "original": "彼方人謂之石漆",
          "placeId": "酒泉郡延寿县",
          "date": "六世纪前期（郦道元《水经注》，北魏）",
          "precision": "县级",
          "sources": [
            "shuijing-3"
          ],
          "basis": "《水经注》卷三记酒泉延寿县南的石油「彼方人谓之石漆」，是北魏时期河西走廊的地域词形记录，补上现有南北朝记录（颜之推、宋书、魏书）完全没有的西北方向。",
          "coordinates": [
            39.7216,
            97.6886
          ]
        },
        {
          "id": "nanbei-shuijing-duliang",
          "kind": "site",
          "name": "零陵「都梁」",
          "original": "俗謂蘭爲都梁",
          "placeId": "零陵郡",
          "date": "六世纪前期（郦道元《水经注》，北魏）",
          "precision": "城址级",
          "sources": [
            "shuijing-38"
          ],
          "basis": "《水经注》卷三十八记「俗谓兰为都梁」，以「俗谓」标示零陵一带的口语词形。《水经注》全书中大量「俗谓之」「土人谓」条目，是南北朝时期体量最大的地名与物名口语记录来源，本条为其湘水流域的一例。",
          "coordinates": [
            26.2103,
            111.6126
          ]
        },
        {
          "id": "nanbei-luoyang-wurenfang",
          "kind": "migration",
          "name": "南人北迁洛阳「吴人坊」",
          "original": "民間號為吳人坊，南來投化者多居其內",
          "date": "北魏正光年间（520—525）",
          "precision": "起讫城市示意",
          "sources": [
            "luoyang-2"
          ],
          "basis": "《洛阳伽蓝记》卷二记会稽山阴人萧景仁归化北魏后居洛阳城南归正里，「民间号为吴人坊，南来投化者多居其内」，里中三千余家「所卖口味多是水族，时人谓为鱼鳖市」。这是南北朝时期南人北迁并在洛阳形成聚居区的直接记录，补上现有南北朝 migration 全部集中在南渡方向的缺口。",
          "direction": "会稽山阴 → 洛阳归正里（吴人坊）",
          "coordinates": [
            [
              30.0045,
              120.5783
            ],
            [
              34.7316,
              112.5963
            ]
          ]
        },
        {
          "id": "nanbei-luoyang-zhangfuren",
          "kind": "site",
          "name": "洛阳「张夫人桥」语讹",
          "original": "今民間語訛號為「張夫人橋」",
          "placeId": "洛阳",
          "date": "六世纪中期（杨衒之《洛阳伽蓝记》，东魏）",
          "precision": "县级",
          "sources": [
            "luoyang-4"
          ],
          "basis": "《洛阳伽蓝记》卷四记张方桥「今民间语讹号为张夫人桥」，明确以「语讹」描述地名音变，是南北朝时期音变型方言地理的直接证据。",
          "coordinates": [
            34.7316,
            112.5963
          ]
        },
        {
          "id": "weijin-gujin-yanzhou",
          "kind": "region",
          "name": "兖州",
          "original": "兖州人呼赤鯉為赤驥",
          "placeId": "兖州",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "区域示意",
          "sources": [
            "gujin-zhong"
          ],
          "basis": "《古今注》卷中记兖州人以「赤骥、青马、玄驹、白騏、黄雉」称各色鲤鱼，是一组完整的地域词形系统，明显不同于中原通语。 几何：按《晋书·地理志》西晋兖州所辖郡国（陈留、濮阳、济阴、高平、任城、东平、泰山、济北）的治所点作凸包，示意该州范围；刺史治廪丘一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。",
          "coordinates": [
            [
              34.8231,
              114.5456
            ],
            [
              35.2373,
              116.6955
            ],
            [
              36.2114,
              117.3842
            ],
            [
              36.2101,
              116.2895
            ],
            [
              35.6504,
              114.9482
            ]
          ]
        },
        {
          "id": "weijin-gujin-qingzhou",
          "kind": "region",
          "name": "青州",
          "original": "青州人謂麕為麞",
          "placeId": "青州",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "区域示意",
          "sources": [
            "gujin-zhong"
          ],
          "basis": "《古今注》卷中「鸟兽第四」记青州人以「麞」称「麕」，是同物异名并存的地域词。可与陆机《毛诗义疏》青州条（weijin-luji-qingzhou）合并成同一地域的多来源证据。 几何：按《晋书·地理志》西晋青州所辖郡国（齐国、济南、乐安、城阳、东莱）的治所点作凸包，示意该州范围；刺史治临淄一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 城阳郡在 CHGIS V6 点位层没有魏晋条目，按裁决以莒县县级点（SYS_ID=85619，23—1368）代郡治。",
          "coordinates": [
            [
              36.7122,
              117.5224
            ],
            [
              35.5819,
              118.8344
            ],
            [
              37.1758,
              119.9387
            ],
            [
              36.9568,
              117.8553
            ]
          ]
        },
        {
          "id": "weijin-gujin-yangzhou",
          "kind": "region",
          "name": "扬州",
          "original": "揚州人謂蒻為斑杖",
          "placeId": "扬州",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "区域示意",
          "sources": [
            "gujin-xia"
          ],
          "basis": "《古今注》卷下「草木第六」记扬州人称蒻（魔芋类）为「斑杖」，并说「不知食之」，是地域物名加饮食习俗的并记。 几何：按《晋书·地理志》西晋扬州所辖郡国（淮南、庐江、宣城、吴郡、吴兴、会稽、东阳、临海、建安、豫章、临川、庐陵、鄱阳、安成）的治所点作凸包，示意该州范围；丹阳郡不取 CHGIS 郡点，改取该郡下辖十一县的县治所点（裁决 3）。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 3，丹阳郡不取 CHGIS 郡点（SYS_ID=32363，281—317，落在秣陵），改取《晋书·地理志》丹阳郡统县十一（建邺、江宁、丹杨、于湖、芜湖、永世、溧阳、江乘、句容、湖熟、秣陵）的县治所点重算环；重算后郡治建邺（SYS_ID=40524）落在环内，CHGIS 郡点 32363 亦落在环内，故保留 region。",
          "coordinates": [
            [
              27.3825,
              114.6085
            ],
            [
              27.3324,
              115.1393
            ],
            [
              27.0389,
              118.3238
            ],
            [
              28.7139,
              121.4188
            ],
            [
              31.3127,
              120.6186
            ],
            [
              32.1766,
              119.0522
            ],
            [
              32.5757,
              116.7771
            ]
          ]
        },
        {
          "id": "weijin-gujin-jing",
          "kind": "region",
          "name": "荆",
          "original": "荆人謂⿱為蕺",
          "placeId": "荆州",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "区域示意",
          "sources": [
            "gujin-xia"
          ],
          "basis": "《古今注》卷下「草木第六」记荆人称「⿱」为「蕺」（即鱼腥草），「蕺」至今仍是西南官话与湘语中的通行词，是一条可直接延续到现代方言的词条。原文「⿱」字在四库本中缺字形，须在校勘时补正。 几何：按《晋书·地理志》西晋荆州所辖郡国（江夏、武昌、襄阳、义阳、新城、上庸、建平、宜都、南平、天门、武陵、长沙、衡阳、湘东、零陵、桂阳、邵陵、以及裁决 4 补入的顺阳郡、魏兴郡）的治所点作凸包，示意该州范围；刺史治江陵一并列入取点集。襄阳郡不取 CHGIS 郡点，改取该郡下辖县的县治所点（裁决 3）。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 3，襄阳郡不取 CHGIS 郡点（SYS_ID=34536，265—316，落在宜城），改取《晋书·地理志》襄阳郡统县八（宜城、中庐、临沮、邔、襄阳、山都、邓城、鄾）的县治所点重算环；重算后郡治襄阳（SYS_ID=45651）落在环内，CHGIS 郡点 34536 亦落在环内，故保留 region。鄾县在 CHGIS V6 点位层查无条目，未取。 按裁决 4 补入顺阳郡（SYS_ID=34552，284—349）与魏兴郡（SYS_ID=34553，282—294）治所点后重算环。",
          "coordinates": [
            [
              31.0735,
              109.8824
            ],
            [
              26.2103,
              111.6126
            ],
            [
              25.8027,
              113.0251
            ],
            [
              30.4027,
              114.8799
            ],
            [
              32.4601,
              112.3602
            ],
            [
              33.0787,
              110.0108
            ]
          ]
        },
        {
          "id": "weijin-sanguozhi-youzhou",
          "kind": "region",
          "name": "幽州「耿」音变为「简」",
          "original": "幽州人語謂耿爲簡，遂隨音變之",
          "placeId": "幽州",
          "date": "三世纪末（《三国志》成书；裴注 429 年追记）",
          "precision": "区域示意",
          "sources": [
            "sanguozhi-38"
          ],
          "basis": "《三国志·蜀书·简雍传》裴松之注记简雍本姓耿，因「幽州人语谓耿为简」而随音改姓。这不是名物材料，而是幽州方言音变（耿／简同音或近音）的直接记录，是魏晋时期罕见的「音变型」方言地理证据。 几何：按《晋书·地理志》西晋幽州所辖郡国（范阳、燕国、北平、上谷、广宁、代郡、辽西）的治所点作凸包，示意该州范围；刺史治蓟（燕国）一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 上谷郡在 CHGIS V6 点位层没有魏晋条目，按裁决以沮阳县县级点（SYS_ID=87111，23—316）代郡治。",
          "coordinates": [
            [
              39.8907,
              114.6721
            ],
            [
              39.4821,
              115.9776
            ],
            [
              39.8544,
              119.0026
            ],
            [
              40.3256,
              115.7288
            ],
            [
              40.2178,
              115.3915
            ]
          ]
        },
        {
          "id": "weijin-luji-qingzhou",
          "kind": "region",
          "name": "青州「𦬊」",
          "original": "青州謂之「𦬊」",
          "placeId": "青州",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "区域示意",
          "sources": [
            "qmss-3"
          ],
          "basis": "陆机《毛诗义疏》记苦菜「青州谓之𦬊」。陆机为西晋吴郡人，其《毛诗义疏》以记录各地异名著称，是魏晋时期最系统的地域词形汇编，但原书已佚，今赖《齐民要术》转引。 几何：按《晋书·地理志》西晋青州所辖郡国（齐国、济南、乐安、城阳、东莱）的治所点作凸包，示意该州范围；刺史治临淄一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 城阳郡在 CHGIS V6 点位层没有魏晋条目，按裁决以莒县县级点（SYS_ID=85619，23—1368）代郡治。",
          "coordinates": [
            [
              36.7122,
              117.5224
            ],
            [
              35.5819,
              118.8344
            ],
            [
              37.1758,
              119.9387
            ],
            [
              36.9568,
              117.8553
            ]
          ]
        },
        {
          "id": "weijin-luji-youzhou",
          "kind": "region",
          "name": "幽州诸异名",
          "original": "幽州謂之「翹饒」／「旨苹」／「椎櫐」／「爵耳」",
          "placeId": "幽州",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "区域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "陆机《毛诗义疏》在《齐民要术》卷十中留下四条独立的幽州异名（苕、薍、櫐、苓耳），说明幽州在西晋已是一个词形高度特异的区域。这是魏晋时期单一地域词形密度最高的一组证据，可与《三国志》裴注「幽州人语谓耿为简」合并成幽州专题。 几何：按《晋书·地理志》西晋幽州所辖郡国（范阳、燕国、北平、上谷、广宁、代郡、辽西）的治所点作凸包，示意该州范围；刺史治蓟（燕国）一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 上谷郡在 CHGIS V6 点位层没有魏晋条目，按裁决以沮阳县县级点（SYS_ID=87111，23—316）代郡治。",
          "coordinates": [
            [
              39.8907,
              114.6721
            ],
            [
              39.4821,
              115.9776
            ],
            [
              39.8544,
              119.0026
            ],
            [
              40.3256,
              115.7288
            ],
            [
              40.2178,
              115.3915
            ]
          ]
        },
        {
          "id": "weijin-guopu-shu",
          "kind": "region",
          "name": "蜀人「苦荼」",
          "original": "蜀人名之「苦荼」",
          "placeId": "蜀",
          "date": "四世纪初（东晋，郭璞《尔雅注》）",
          "precision": "区域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "郭璞《尔雅注》记「茶」在蜀地称「苦荼」。这是魏晋时期关于「茶」字地域分布最早的明确记录之一，直接关系到后世「茶／荼」词形分界，且补上了现有 7 条魏晋记录中完全没有的巴蜀方向。 几何：按《晋书·地理志》「益州统郡八，县四十四」所列八郡（蜀郡、犍为郡、汶山郡、汉嘉郡、江阳郡、朱提郡、越巂郡、牂柯郡）的治所点作凸包，示意「蜀」的范围；益州刺史部／蜀郡治成都一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 5，引文原文作「蜀人名之『苦荼』」（《齐民要术》卷十「茶」条转引郭璞《尔雅注》），不是「蜀郡」；同卷他处另有「蜀郡楊樸之薑」「蜀中」之语，可见本条「蜀」指整个巴蜀地域，故按《晋书·地理志》「益州统郡八，县四十四」补全益州所辖郡国治所点（蜀郡、犍为、汶山、汉嘉、江阳、朱提、越巂、牂柯）。",
          "coordinates": [
            [
              26.6504,
              102.2006
            ],
            [
              27.1726,
              107.5725
            ],
            [
              31.8413,
              103.7057
            ],
            [
              30.1574,
              102.9239
            ]
          ]
        },
        {
          "id": "nanbei-nanyuezhi-luling",
          "kind": "region",
          "name": "南越「鹿角」",
          "original": "南越謂之「鹿角」",
          "placeId": "南越",
          "date": "五世纪（南朝宋，沈怀远《南越志》）",
          "precision": "区域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "沈怀远《南越志》记猴葵「南越谓之鹿角」，是南越一带的地域词形。 几何：按南朝宋广州刺史部所辖郡（始兴、临贺、晋康、高凉、新会、东官、苍梧）的治所点作凸包，示意「南越」的范围；刺史治番禺一并列入取点集。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。",
          "coordinates": [
            [
              23.4869,
              111.3086
            ],
            [
              22.2381,
              112.3519
            ],
            [
              22.5452,
              113.9186
            ],
            [
              24.8102,
              113.6034
            ],
            [
              24.3063,
              111.6654
            ]
          ]
        },
        {
          "id": "nanbei-shishuo-chu",
          "kind": "contact",
          "name": "王敦语音近楚",
          "original": "語音亦楚",
          "date": "五世纪中期（刘义庆《世说新语》，记三世纪末事）",
          "precision": "跨地域示意",
          "sources": [
            "shishuo-haoshuang"
          ],
          "basis": "《世说新语·豪爽》记王敦少时「旧有田舍名，语音亦楚」。这是南朝文献中直接以「楚」标示语音类型的记录，补上现有南北朝记录（颜之推、宋书、魏书）之外的一条独立来源，且把「楚语」这一范畴上推到东晋初年。 几何：取王敦本籍琅琊临沂（CHGIS 临沂县 SYS_ID=85589，-154—555）与江东建康（CHGIS 建康县 SYS_ID=40525，313—588）两点连线，示意候选 placeId「琅琊、江东」两端。",
          "direction": "琅琊临沂（王敦本籍） ↔ 建康（后居江东）；原文「舊有田舍名，語音亦楚」，未定单向",
          "coordinates": [
            [
              35.2916,
              118.3014
            ],
            [
              32.0526,
              118.769
            ]
          ]
        },
        {
          "id": "weijin-bowuzhi-jiangnan",
          "kind": "unlocated",
          "name": "江南诸山郡",
          "original": "江南諸山郡中…謂之椹",
          "placeId": "江南",
          "date": "三世纪末（西晋，张华 232—300）",
          "precision": "范围待考",
          "sources": [
            "bowuzhi-3"
          ],
          "basis": "张华《博物志》卷三「异草木」记江南诸山郡以「椹」称断木所生之菌。张华为西晋人，《博物志》是魏晋时期独立于《方言》与郭璞注的博物类著作，可作为江南方向的第二条独立来源。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江南诸山郡」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "weijin-luji-jiangnan",
          "kind": "unlocated",
          "name": "江南「蓴菜／水葵」",
          "original": "江南人謂之蓴菜，或謂之水葵",
          "placeId": "江南",
          "date": "三世纪（西晋，陆机《毛诗义疏》）",
          "precision": "范围待考",
          "sources": [
            "qmss-6"
          ],
          "basis": "陆机《毛诗义疏》记「茆」在江南称「蓴菜」或「水葵」，是同一物在江南的两个并行词形。陆机本为吴郡人，此条带自述性质。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江南」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "weijin-guangzhouji-lingwai",
          "kind": "unlocated",
          "name": "岭外「槟榔」",
          "original": "嶺外檳榔…土人亦呼為「檳榔」",
          "placeId": "岭南",
          "date": "四世纪（东晋，裴渊《广州记》）",
          "precision": "范围待考",
          "sources": [
            "qmss-10"
          ],
          "basis": "裴渊《广州记》记岭外槟榔小于交阯所产，「土人亦呼为槟榔」，说明岭南已用「槟榔」这一外来词的本地化词形。补上现有魏晋记录完全没有的华南方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「岭外」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "nanbei-guangzhouji-lingbei",
          "kind": "unlocated",
          "name": "岭北「木罗勒」",
          "original": "嶺北呼為「木羅勒」",
          "placeId": "岭北",
          "date": "五世纪（南朝宋，顾微《广州记》）",
          "precision": "范围待考",
          "sources": [
            "qmss-10"
          ],
          "basis": "顾微《广州记》记「緗」在岭北称「木罗勒」。顾微为南朝宋人，此条属南北朝；与裴渊《广州记》的岭外条构成南岭两侧的词形对照。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「岭北」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "nanbei-shishuo-wuniu",
          "kind": "unlocated",
          "name": "江淮间「吴牛」",
          "original": "今之水牛，唯生江淮間，故謂之呉牛也",
          "placeId": "江淮之间",
          "date": "六世纪（刘孝标《世说新语注》）",
          "precision": "范围待考",
          "sources": [
            "shishuo-yanyu"
          ],
          "basis": "刘孝标注「今之水牛，唯生江淮间，故谓之吴牛也」，以「吴」命名江淮间的物产，说明南朝人眼中的「吴」已延伸到江淮之间，与《方言》系统里「吴扬之间」的旧界有别。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江淮之间」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "nanbei-sanguozhi-zhujiang",
          "kind": "unlocated",
          "name": "东人呼母为「负」",
          "original": "臣松之以為今東人呼母為負",
          "placeId": "江东",
          "date": "五世纪前期（裴松之《三国志注》，429 年）",
          "precision": "范围待考",
          "sources": [
            "sanguozhi-31"
          ],
          "basis": "裴松之《三国志注》记「今东人呼母为负」。「今」字表明这是裴氏当代的江东称呼，是魏晋南北朝时期罕见的亲属称谓方言记录，可与《颜氏家训·风操》所记江南称谓互补。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江东」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "weijin-gujin-liaodong",
          "kind": "unlocated",
          "name": "辽东",
          "original": "遼東人呼為紺幡",
          "placeId": "辽东",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "范围待考",
          "sources": [
            "gujin-zhong"
          ],
          "basis": "崔豹《古今注》卷中「鱼虫第五」记辽东人对蜻蜓的称呼。崔豹为西晋人，此书是魏晋时期独立于《方言》系统的方言记录，可填补现有 7 条魏晋记录全赖郭璞注的结构性缺口，尤其补上东北方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：CHGIS V6 时间序列点位不覆盖魏晋辽东：全库检索「襄平」只有 SYS_ID=82155（14—22）且 PRES_LOC 记「今河南睢县」，与辽东不符；「辽阳」只有 SYS_ID=95307（526—558，今山西左权，北魏太原郡辽阳）；距候选点最近的同年代条目是辽西郡 SYS_ID=210393，约 385 km。候选 4 点为示意轮廓。"
        },
        {
          "id": "weijin-sanguozhi-chenhan",
          "kind": "unlocated",
          "name": "辰韩与马韩言语不同",
          "original": "其言語不與馬韓同…有似秦人，非但燕、齊之名物也",
          "placeId": "辰韩、马韩",
          "date": "三世纪中后期（陈寿《三国志》）",
          "precision": "范围待考",
          "sources": [
            "sanguozhi-30"
          ],
          "basis": "《三国志·魏书·乌丸鲜卑东夷传》记辰韩「其言语不与马韩同」，并列举「邦、弧、寇、行觞、徒」等词与秦人语相似，且「非但燕、齐之名物」，说明作者已具备跨方言比较的框架。这是魏晋时期唯一一条明确以「言语不同」为观察对象的记录，同时填补东北—朝鲜半岛的空白。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：CHGIS V6 与仓库 data/county-geometry.json 均不覆盖朝鲜半岛，无任何可核对的点位；候选 2 点为示意值。 原候选 direction「辰韩与马韩言语不同；辰韩语与秦人语有相似成分，未定单向」已并入本 basis。"
        },
        {
          "id": "weijin-gujin-jinan",
          "kind": "unlocated",
          "name": "济南",
          "original": "濟南呼為懶婦",
          "placeId": "济南",
          "date": "三世纪末（西晋，崔豹）",
          "precision": "范围待考",
          "sources": [
            "gujin-zhong"
          ],
          "basis": "《古今注》卷中记蟋蟀「一云济南呼为懒妇」，是济南一地的专名，与兖州、青州条目构成晋人眼中的山东半岛词形分布。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：CHGIS V6 内部冲突：候选依据称「晋济南郡治东平陵」，CHGIS 东平陵县 SYS_ID=45020 在 36.7122N/117.5224E（今山东章丘明水镇西城角头），但 CHGIS 济南郡 SYS_ID=210447（282—582）的治所点记在 36.6660N/116.9768E（今山东省济南市治），两者相距约 50 km。site 记录只能给一个点，需人工裁定取哪一个。"
        },
        {
          "id": "suitang-huilin-xu-qinwu",
          "kind": "unlocated",
          "name": "秦人去声似上、吴人上声似去",
          "original": "秦人去聲似上。吳人上聲似去。",
          "placeId": "关中（秦）／江南（吴）",
          "date": "唐开成五年（840，顾齐之《新收一切藏经音义序》）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-xu"
          ],
          "basis": "顾齐之《新收一切藏经音义序》（开成五年 840）以「秦人／吴人」对立描述去声与上声相混，是唐代文献里少见的、以「地域＋调类」为观察对象的直接表述。取长安（秦）与苏州（吴）两点概示。【坐标核对】CHGIS V6 县级点与府州级点在 840—840 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 4 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-xu-wuyin-qinyin",
          "kind": "unlocated",
          "name": "吴音与秦音莫辩",
          "original": "吳音與秦音莫辯。清韻與濁韻難明。",
          "placeId": "关中（秦）／江南（吴）",
          "date": "唐（景审《一切经音义序》，九世纪初）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-xu"
          ],
          "basis": "景审《一切经音义序》批评时人「吴音与秦音莫辩，清韵与浊韵难明」，并说明慧琳音义「近有元庭坚韵英及张戩考声切韵，今之所音取则于此」，是唐代音韵学地域分派的直接记录。【坐标核对】CHGIS V6 县级点与府州级点在 800—830 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 5 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j1-fuzai",
          "kind": "unlocated",
          "name": "「覆载」秦音／吴楚之音",
          "original": "覆載上敷務反見韻英秦音也諸字書音為敷救反吳楚之音也",
          "placeId": "关中（秦）／吴楚",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-1"
          ],
          "basis": "慧琳以《韵英》与「诸字书」对校，把同一个字的两种反切分别判为「秦音」与「吴楚之音」，是唐代字书音切地域归属的明确标注。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「关中」未命中；「秦」未命中；「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j7-funang",
          "kind": "unlocated",
          "name": "「浮囊」吴楚之音（并驳陆法言）",
          "original": "浮囊附無反。玉篇音扶尤反陸法言音薄謀反下二皆吳楚之音也。今並不取。",
          "placeId": "吴楚",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-7"
          ],
          "basis": "慧琳把《玉篇》与陆法言《切韵》的两个反切一并判为「吴楚之音」并弃用，是唐代人明确把隋《切韵》音系归入吴楚方言的证据，可与项目既有的四条《切韵序》记录互相参证。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j12-da",
          "kind": "unlocated",
          "name": "「打」吴音为顶",
          "original": "打治打吳音為頂今不取集訓音德冷反",
          "placeId": "江南（吴）",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-12"
          ],
          "basis": "慧琳记录「打」字吴音读「顶」，并以《集训》德冷反为正音。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「江南」未命中；「吴」命中 5 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j17-ji",
          "kind": "unlocated",
          "name": "中国言韲／江南言葅",
          "original": "今中國皆言韲江南悉言葅",
          "placeId": "中原（中国）／江南",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-17"
          ],
          "basis": "同一种腌制菜，中原叫「韲」、江南叫「葅」，慧琳以「今……皆言／悉言」句式明确标出南北词形对立，是唐代地域词形记录中最干净的一条。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「中原」未命中；「中国」未命中；「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j58-zan",
          "kind": "unlocated",
          "name": "江南言灒／山东言𣾅",
          "original": "江南言灒山東言𣾅音子見反",
          "placeId": "江南／山东",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-58"
          ],
          "basis": "「洒水」一义，江南作「灒」、山东作「𣾅」，慧琳并注两字读音，是典型的同义异地词。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「江南」未命中；「山东」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j59-fei",
          "kind": "unlocated",
          "name": "江南呼沸子／山东名㿎沮",
          "original": "江南呼沸子山東名㿎沮",
          "placeId": "江南／山东",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-59"
          ],
          "basis": "皮肤上的热疮，江南叫「沸子」、山东叫「㿎沮」，慧琳并注两字音切。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「江南」未命中；「山东」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j59-ganshu",
          "kind": "unlocated",
          "name": "蜀人谓之竿蔗（甘蔗为通语）",
          "original": "今蜀人謂之竿蔗甘蔗通語耳",
          "placeId": "蜀",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-59"
          ],
          "basis": "慧琳明确把「甘蔗」判为通语、「竿蔗」判为蜀人语，是唐代「通语／方言」二分法的实例。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j59-po",
          "kind": "unlocated",
          "name": "池：山东名濼／关中亦名濼／幽州名淀",
          "original": "山東名濼……今關中亦名濼幽州名淀音徒見反",
          "placeId": "山东／关中／幽州",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-59"
          ],
          "basis": "同一「池」义，慧琳一次给出山东、关中、幽州三地说法，并以「今关中亦名濼」标示唐代现状，是本批候选里地域覆盖最广、最接近方言地理志的一条。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「山东」未命中；「关中」未命中；「幽州」唯一命中（SYS_ID=210408，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j79-niudong",
          "kind": "unlocated",
          "name": "吴音呼乳汁为湩（江南见行）",
          "original": "牛湩家用反吳音呼乳汁為湩今江南見行此音",
          "placeId": "江南（吴）",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-79"
          ],
          "basis": "慧琳以「吴音」标目，并加「今江南见行此音」，说明这是他当时的实况记录而非文献转抄。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「江南」未命中；「吴」命中 5 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j84-gongting",
          "kind": "unlocated",
          "name": "宫亭湖：吴楚语讹",
          "original": "流俗相傳見今呼為宮亭湖盖是吳楚語訛難為准定",
          "placeId": "吴楚（洪州豫章郡）",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-84"
          ],
          "basis": "慧琳考订「䢼亭湖／䣏亭湖／宫亭湖」的字形分歧，直接归因于「吴楚语讹」，并引曹氏《郡国志》定位在洪州豫章郡，是「地名用字＋地域语音」结合的实例。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；「洪州」唯一命中（SYS_ID=32588，已锚定）；「豫章」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j84-fugu",
          "kind": "unlocated",
          "name": "「枹鼓」秦音／吴音",
          "original": "枹鼓上音附牟反亦音芳無反並秦音……枹字吳音伏不反……任隨鄉音今且不取",
          "placeId": "关中（秦）／江南（吴）",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-84"
          ],
          "basis": "慧琳为「枹」字同时标出秦音两读与吴音一读，并声明「任随乡音，今且不取」，是唐代人把「乡音」当作需要规范的变量的明证。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 5 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-huilin-j100-zong",
          "kind": "unlocated",
          "name": "蜀人作去声呼粽子",
          "original": "下音總蜀人作去聲呼粽子亦俗字也",
          "placeId": "蜀",
          "date": "唐（慧琳《一切经音义》，建中末至元和十二年 780–817 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-huilin-yinyi-100"
          ],
          "basis": "慧琳明确记录蜀人把「粽」读作去声，是唐代文献里极少见到的、以「地域＋调类」为对象的观察（本批另一条同类材料只有顾齐之序）。【坐标核对】CHGIS V6 县级点与府州级点在 780—817 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j9-bipi",
          "kind": "unlocated",
          "name": "「两髀」北人行蒲米反／江南行方尔反",
          "original": "兩髀古文作䠋同蒲米反說文股外也北人行此音又方爾反江南行此音",
          "placeId": "北方／江南",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-9"
          ],
          "basis": "玄应以「北人行此音／江南行此音」的对句标出同一字的两套反切，是唐代最早的「南北音对立」表述之一。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「北方」未命中；「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j17-yan",
          "kind": "unlocated",
          "name": "「厭」山东音于𠄍反",
          "original": "厭人於冉反鬼名也……山東音於󰪑反",
          "placeId": "山东",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-17"
          ],
          "basis": "玄应为「厭」字注出山东音，是唐代山东方音的单字记录。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「山东」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j31-xie",
          "kind": "unlocated",
          "name": "江南言櫼／通语作榍",
          "original": "因榍又作󱵞同先結反江南言櫼子林反󱵞通語也",
          "placeId": "江南",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-31"
          ],
          "basis": "玄应明确用「通语／江南」二分，并给出江南读音，是唐代「通语」概念的直接用例。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j44-bao",
          "kind": "unlocated",
          "name": "江北通谓伏卵为菢／江南曰蓲",
          "original": "今江北通謂伏卵為菢江南日蓲音央富反",
          "placeId": "江北／江南",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-44"
          ],
          "basis": "「孵卵」一义，江北说「菢」、江南说「蓲」，玄应用「今……通谓／江南曰」句式，是唐初最典型的南北词形对立记录。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江北」未命中；「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j64-zuan",
          "kind": "unlocated",
          "name": "关中名钻／江南名鐏",
          "original": "錫杖下頭䥫也應作鑽子亂反關中名鑽江南名鐏鐏音在困反",
          "placeId": "关中／江南",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-64"
          ],
          "basis": "锡杖下端的铁件，关中叫「钻」、江南叫「鐏」，玄应并注两字音切。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「关中」未命中；「江南」未命中；「长安」唯一命中（SYS_ID=70624，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j65-cang",
          "kind": "unlocated",
          "name": "俗总谓江淮间杂楚为傖",
          "original": "傖吳仕衡反晉陽秋曰吳人為中國人為傖人俗又總謂江淮間雜楚為傖",
          "placeId": "江淮间杂楚",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-65"
          ],
          "basis": "「傖」本是吴人对中原人的贬称，玄应加按语说唐代「俗又总谓江淮间杂楚为傖」，是地域贬称词在唐代的扩散记录。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江淮」未命中；「杂楚」未命中；「楚」命中 3 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j70-pu",
          "kind": "unlocated",
          "name": "南人谓相扑为相㩌／江南言磕破",
          "original": "相󳇕抶味反南人謂相樸為相㩌也",
          "placeId": "南方（江南）",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-70"
          ],
          "basis": "玄应记录「相扑」在南方的说法，并同卷另记「今江南凡言打物破碎为磕破」，两条同卷江南材料可合并。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「南方」命中 2 条未唯一；「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j71-jiafu",
          "kind": "unlocated",
          "name": "山东言甲趺／江南言跘跨",
          "original": "山東言甲趺江南言跘跨跘音平患反跨口瓜反",
          "placeId": "山东／江南",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-71"
          ],
          "basis": "「结跏趺坐」的「趺」，山东说「甲趺」、江南说「跘跨」，玄应并注两字音切，是唐代佛教术语的地域词形。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「山东」未命中；「江南」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j71-dui",
          "kind": "unlocated",
          "name": "江南言脪肿／北人名颈为胭",
          "original": "江南言脪腫說文肉出也。鬼胭又作咽同一千反胭喉也北人名頸為胭也",
          "placeId": "江南／北方",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-71"
          ],
          "basis": "同卷两条：肿物江南叫「脪肿」；咽喉的「胭」是北人对「颈」的称呼。两条并置可作一条「南／北」词形对立记录。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江南」未命中；「北方」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j72-zhe",
          "kind": "unlocated",
          "name": "关西行此音／山东行此音／东西通语",
          "original": "關西行此音叉呼各反山東行此音蜇知列反東西通語也",
          "placeId": "关西／山东",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-72"
          ],
          "basis": "玄应为一个虫名同时给出关西、山东两读，并明确「东西通语」这一层次，是唐代三层（关西／山东／通语）音系描写的孤例。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「关西」未命中；「山东」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j73-bachuan",
          "kind": "unlocated",
          "name": "「八篅」江南行此音／中国行此音",
          "original": "八篅示緣反江南行此音又上仙反中國行此音",
          "placeId": "江南／中原（中国）",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-73"
          ],
          "basis": "同一个盛谷竹器名，玄应给出江南、中国两套读音，与同卷「江南言辢／中国言辛」可合成一条江南—中原对照。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江南」未命中；「中原」未命中；「中国」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-xuanying-j73-jian",
          "kind": "unlocated",
          "name": "江南言辢／中国言辛",
          "original": "三辢字苑作萩同蘆葛反通俗文辛甚曰辢江南言辢中國言辛",
          "placeId": "江南／中原（中国）",
          "date": "唐（玄应《一切经音义》，贞观年间 627–649）",
          "precision": "范围待考",
          "sources": [
            "suitang-xuanying-yinyi-73"
          ],
          "basis": "「辣」这个味道，江南说「辢」、中原说「辛」，玄应用「江南言……中国言……」句式，是唐代南北词形对立最典型的用例之一。【坐标核对】CHGIS V6 县级点与府州级点在 627—649 窗口内：「江南」未命中；「中原」未命中；「中国」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-wuyin-si",
          "kind": "unlocated",
          "name": "吴人呼寺为字（邪从混、上声与去声混）",
          "original": "又似賜反者吴音也吴人呼寺為字又以上聲字𭃄去聲漬乍𠰥雙聲如字利之類焉",
          "placeId": "江南（吴）",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪在比较孙愐、浙西本、西川《玉篇》、应和尚、郭迻、鄜州本、萇筠本七种反切后，指出「似赐反」是吴音，并说明吴人「呼寺为字」（邪母与从母混）以及上声与去声相混。这是五代最完整的一段吴音描写。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「江南」未命中；「吴」命中 4 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-jinjiang",
          "kind": "contact",
          "name": "晋绛以北人谓胮为滂",
          "original": "諸經作胮脹上疋江反如晉絳以北人謂胮為滂也",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "城域接触示意",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪以「晋绛以北人」为参照，说明该地人把「胮」（滂母）读作「滂」，是五代文献里界线最明确的一条地域音变记录（晋州、绛州即唐河东道南部）。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「晋州」唯一命中（SYS_ID=210203，已锚定）；「绛州」唯一命中（SYS_ID=210148，已锚定）；故写进校正坐标。 【本轮裁决】只标南界（晋州—绛州一线），北界无文献依据，范围待考；两点折线按 CHGIS V6 府州级治所点（晋州 SYS_ID=210203、绛州 SYS_ID=210148）派生。",
          "direction": "北",
          "coordinates": [
            [
              36.058,
              111.415
            ],
            [
              35.6136,
              111.22
            ]
          ]
        },
        {
          "id": "suitang-kehong-doumozi",
          "kind": "unlocated",
          "name": "豆饼：关西呼豆摩子／山东呼豆𠮧子／鄜延呼胡餻",
          "original": "󶠆西呼豆摩子山東呼為豆〡子也鄜延呼為胡餻也",
          "placeId": "关西／山东／鄜延",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "同一种豆制饼食，可洪一次给出关西、山东、鄜延三个地名说法，是五代最接近「方言地理志」体例的一条。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「关西」未命中；「山东」未命中；「鄜州」唯一命中（SYS_ID=211410，已锚定）；「延州」唯一命中（SYS_ID=211390，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-ni",
          "kind": "unlocated",
          "name": "秦人呼旁人之称为你",
          "original": "正作你奴里反秦人呼傍人之稱也亦作聻",
          "placeId": "关中（秦）",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪记录第二人称「你」在秦地的写法与读音（奴礼反／奴里反），是五代关中口语词的直接记录。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「关中」未命中；「秦」唯一命中但语义不符、未采用；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-cang",
          "kind": "unlocated",
          "name": "楚人别称为傖／吴谓楚人为傖／一云中州人",
          "original": "傖𥘿上助庚反楚人別稱也吴謂楚人為傖也一云中州人",
          "placeId": "楚／吴／中州",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪给「傖」字三个层次：楚人的自称、吴人对楚人的贬称、以及「中州人」一说，是五代对地域贬称词的元语言说明。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「楚」命中 3 条未唯一；「吴」命中 4 条未唯一；「中州」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-liaodou",
          "kind": "unlocated",
          "name": "南梁人呼为辽豆（物体无差，方言有异）",
          "original": "遼豆上力條反南梁人呼為遼豆也……此乃物體無差方言有異耳任呼",
          "placeId": "南梁（梁州）",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪记「辽豆」为南梁人的叫法，并写下「此乃物体无差，方言有异耳，任呼」的方法论断语，是五代对方言差异最自觉的表述。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「南梁」未命中；「梁州」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-chuanyin",
          "kind": "unlocated",
          "name": "川音／土音／江西经音三重对照",
          "original": "川音作怶牧土音披非也江西經音作󳇲忺",
          "placeId": "蜀（川）／江西",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪把「川音」「土音」「江西经音」三种写法并置对校，说明五代已把「川音」「江西音」当作可比较的音系单位。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；「川」命中 33 条未唯一；「江西」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-kehong-hanshang",
          "kind": "unlocated",
          "name": "汉上及蜀并呼菌为蕈（楚夏音讹）",
          "original": "漢上及蜀並呼菌為󷑿也……楚夏音訛耳",
          "placeId": "汉上／蜀",
          "date": "五代后晋（可洪《新集藏经音义随函录》，约 940–945）",
          "precision": "范围待考",
          "sources": [
            "suitang-kehong-suihanlu"
          ],
          "basis": "可洪记录「菌」在汉上与蜀地共用的一个俗音，并用「楚夏音讹」解释其来源，是五代地域音的又一明确记录。【坐标核对】CHGIS V6 县级点与府州级点在 940—945 窗口内：「汉上」未命中；「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-manshu-8-yanyu",
          "kind": "unlocated",
          "name": "南诏语音：白蛮最正、蒙舍蛮次之、诸部落不如",
          "original": "言語音白蠻最正，蒙舍蠻次之，諸部落不如也。但名物或與漢不同，及四聲訛重。",
          "placeId": "南诏（白蛮／蒙舍蛮／诸部落）",
          "date": "唐（樊绰《蛮书》，咸通四年至五年 863–864）",
          "precision": "范围待考",
          "sources": [
            "suitang-manshu-8"
          ],
          "basis": "樊绰以「语音正不正」为尺度给南诏各部排序，并指出「名物或与汉不同」和「四声讹重」两点，是唐代对西南族群语言最系统的描写，也是本批唯一一条涉及声调的西南材料。【坐标核对】CHGIS V6 县级点与府州级点在 863—864 窗口内：「南诏」未命中；「白蛮」未命中；「蒙舍」未命中；「诸部落」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-manshu-8-dongcuan",
          "kind": "unlocated",
          "name": "东爨语词：城为弄、竹为翦、盐为眗",
          "original": "東爨謂城為弄，謂竹為翦，謂鹽為眗，謂地為渘，謂請為數，謂酸為制。言語並與白蠻不同。",
          "placeId": "东爨",
          "date": "唐（樊绰《蛮书》，咸通四年至五年 863–864）",
          "precision": "范围待考",
          "sources": [
            "suitang-manshu-8"
          ],
          "basis": "樊绰一次给出东爨语六个词（城、竹、盐、地、请、酸）的汉语对音，并明确「言语并与白蛮不同」，是唐代西南语言记录中词表最完整的一条。【坐标核对】CHGIS V6 县级点与府州级点在 863—864 窗口内：「东爨」未命中；「爨」未命中；「曲靖」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-lingbiao-3-bimu",
          "kind": "unlocated",
          "name": "比目鱼：南人谓之鞋底鱼／江淮谓之拖沙鱼",
          "original": "比目魚，南人謂之鞋底魚，江淮謂之拖沙魚。",
          "placeId": "南方／江淮",
          "date": "唐（刘恂《岭表录异》，咸通年间 860–874）",
          "precision": "范围待考",
          "sources": [
            "suitang-lingbiao-3"
          ],
          "basis": "刘恂以「南人谓之……江淮谓之……」对举同一鱼名的两种叫法，是唐代岭南文献里少见的南北词形对照。【坐标核对】CHGIS V6 县级点与府州级点在 860—874 窗口内：「南方」未命中；「江淮」未命中；故不写校正坐标。"
        },
        {
          "id": "suitang-lingbiao-3-pengyu",
          "kind": "unlocated",
          "name": "彭螖：吴呼为彭越（语讹）",
          "original": "彭螖，吳呼為彭越。蓋語訛也。",
          "placeId": "吴",
          "date": "唐（刘恂《岭表录异》，咸通年间 860–874）",
          "precision": "范围待考",
          "sources": [
            "suitang-lingbiao-3"
          ],
          "basis": "刘恂记录「彭螖」在吴地的变读「彭越」，并直接归因于「语讹」，是唐代语音讹变的明确记录。【坐标核对】CHGIS V6 县级点与府州级点在 860—874 窗口内：「吴」命中 4 条未唯一；故不写校正坐标。"
        },
        {
          "id": "suitang-beihu-1-xu",
          "kind": "unlocated",
          "name": "南人呼市为虚",
          "original": "南人呼市爲虛。今三里一虛。",
          "placeId": "岭南（潘州）",
          "date": "唐（段公路《北户录》，咸通年间 860–874）",
          "precision": "范围待考",
          "sources": [
            "suitang-beihu-1"
          ],
          "basis": "段公路记录「市」在岭南被叫作「虚」，并说明「今三里一虚」，是唐代岭南集市的地域词形。【坐标核对】CHGIS V6 县级点与府州级点在 860—874 窗口内：「岭南」未命中；「潘州」唯一命中（SYS_ID=34056，已锚定）；故不写校正坐标。"
        },
        {
          "id": "suitang-jiutangshu-177-huaman",
          "kind": "unlocated",
          "name": "岭南土人与蛮獠杂居、婚娶相通",
          "original": "先是土人與蠻獠雜居，婚娶相通，吏或撓之，相誘為亂。鈞至，立法，俾華蠻異處，婚娶不通，蠻人不得立田宅。",
          "placeId": "岭南（广州）",
          "date": "五代后晋（《旧唐书》，开运二年 945 成书）",
          "precision": "范围待考",
          "sources": [
            "suitang-jiutangshu-177"
          ],
          "basis": "《旧唐书·卢钧传》记岭南「土人与蛮獠杂居，婚娶相通」，卢钧到任后立法禁止，是唐代岭南汉蛮接触的直接记录，可作 contact 类候选。【坐标核对】CHGIS V6 县级点与府州级点在 945—945 窗口内：「岭南」未命中；「广州」唯一命中（SYS_ID=34004，已锚定）；故不写校正坐标。"
        }
      ]
    },
    {
      "id": "song",
      "name": "宋代",
      "years": "960年至1279年",
      "summary": "陆游记吴人称茄为“落苏”。宋室南渡后，临安城里的北来官话与本地吴语相遇。",
      "records": [
        {
          "id": "song-wu",
          "kind": "region",
          "name": "吴地",
          "original": "吳人",
          "placeId": "吴地",
          "date": "南宋",
          "precision": "区域示意",
          "sources": [
            "lu"
          ],
          "basis": "陆游记录当时吴人称茄为“落苏”。以太湖流域至钱塘江下游概示吴地。",
          "coordinates": [
            [
              31.9,
              119.3
            ],
            [
              31.8,
              121.3
            ],
            [
              30.9,
              121.6
            ],
            [
              30,
              120.8
            ],
            [
              29.9,
              119.6
            ],
            [
              31,
              119.1
            ]
          ]
        },
        {
          "id": "song-hang",
          "kind": "region",
          "name": "钱塘一带",
          "original": "錢塘、杭人",
          "placeId": "杭州一带",
          "date": "北宋笔记追述五代",
          "precision": "地域示意",
          "sources": [
            "wangSiku",
            "wang",
            "lu"
          ],
          "basis": "王辟之以钱塘旧事解释杭人称“落苏”，陆游对避讳说存疑。按杭州一带标示人群所系地域。",
          "coordinates": [
            [
              30.5,
              119.9
            ],
            [
              30.52,
              120.36
            ],
            [
              30.25,
              120.48
            ],
            [
              30.03,
              120.1
            ],
            [
              30.22,
              119.8
            ]
          ]
        },
        {
          "id": "song-guangxi",
          "kind": "region",
          "name": "广西",
          "original": "廣西",
          "date": "南宋",
          "precision": "区域示意",
          "sources": [
            "lingwai"
          ],
          "basis": "周去非分述地方语与城郭居民语，列“朝时”“晡时”等例。按广南西路内陆部分概示，城镇间差异待考。",
          "coordinates": [
            [
              25.9,
              109
            ],
            [
              25.5,
              111.4
            ],
            [
              23.5,
              111.2
            ],
            [
              22,
              109
            ],
            [
              22.5,
              106.5
            ],
            [
              24.3,
              106.7
            ]
          ]
        },
        {
          "id": "song-linan",
          "kind": "site",
          "name": "临安",
          "original": "臨安",
          "date": "南宋",
          "precision": "城址级示意",
          "sources": [
            "south",
            "hangzhou"
          ],
          "basis": "南宋都城在今杭州老城区，以西湖东侧旧城概示，区别于今杭州市临安区。",
          "coordinates": [
            30.23,
            120.17
          ]
        },
        {
          "id": "song-belt",
          "kind": "contact",
          "name": "临安城内外",
          "original": "杭州老城区",
          "date": "南宋",
          "precision": "城域接触示意",
          "sources": [
            "hangzhou",
            "south"
          ],
          "basis": "据杭州方言接触形成研究，以旧城及近郊交接处标示北来官话与吴语接触。",
          "direction": "官话与吴语接触，未定单向",
          "coordinates": [
            [
              30.2,
              120.18
            ],
            [
              30.245,
              120.17
            ],
            [
              30.29,
              120.16
            ]
          ]
        },
        {
          "id": "song-move",
          "kind": "migration",
          "name": "宋室南渡",
          "original": "汴梁、臨安",
          "date": "靖康之难后（十二世纪）",
          "precision": "起讫城市示意",
          "sources": [
            "south"
          ],
          "basis": "据宋室及官民南渡的叙述，汴梁对应今开封，临安对应今杭州。箭头概括迁移方向。",
          "direction": "汴梁 → 临安",
          "coordinates": [
            [
              34.8,
              114.35
            ],
            [
              30.23,
              120.17
            ]
          ]
        },
        {
          "id": "song-luoyang",
          "kind": "site",
          "name": "洛阳（西京）",
          "original": "洛陽",
          "placeId": "洛阳",
          "date": "南宋",
          "precision": "城址级",
          "sources": [
            "song-laoxuean-6",
            "chgis-v6-points"
          ],
          "basis": "陆游称「中原惟洛陽得天地之中，語音最正」，并举弦与玄、犬与遣相混之例，指宋代西京河南府治洛阳县。CHGIS V6 县点（系统号 82840，名称“洛阳县”，起止 1087–1911）标注其治所为今河南洛阳市，坐标取该点。",
          "coordinates": [
            34.67159,
            112.43513
          ]
        },
        {
          "id": "song-chengdu",
          "kind": "site",
          "name": "成都",
          "original": "成都、木行街",
          "placeId": "成都",
          "date": "南宋",
          "precision": "城址级",
          "sources": [
            "song-laoxuean-8",
            "chgis-v6-points"
          ],
          "basis": "陆游记游成都过木行街，见市肆署「郭家鮮翠紅紫鋪」，问土人乃知蜀语「鮮翠」犹言「鮮明」。宋代成都府治成都县，CHGIS V6 县点（系统号 44394，名称“成都县”）标注为今四川成都市旧城区。木行街的街口位置无考，故以府治标示。",
          "coordinates": [
            30.66606,
            104.0754
          ]
        },
        {
          "id": "song-nanzheng",
          "kind": "site",
          "name": "南郑（兴元府）",
          "original": "南鄭、西郵",
          "placeId": "南郑",
          "date": "南宋",
          "precision": "县级",
          "sources": [
            "song-laoxuean-1",
            "chgis-v6-points"
          ],
          "basis": "陆游自述在南郑见西邮俚俗称父为「老子」，并以之解释西人称范仲淹父子为大小范老子。南宋时南郑为兴元府治所，CHGIS V6 县点（系统号 200046，名称“南郑县”，起止 581–1218）标注为今陕西汉中市东二里。",
          "coordinates": [
            33.07298,
            107.03592
          ]
        },
        {
          "id": "song-bianjing",
          "kind": "site",
          "name": "汴京（东京）",
          "original": "東京、京師",
          "placeId": "汴京",
          "date": "北宋",
          "precision": "城址级",
          "sources": [
            "song-dongjing-1",
            "song-dongjing-3",
            "chgis-v6-points"
          ],
          "basis": "《东京梦华录》记东京外城诸门俗呼与正名，并记州桥夜市「都人謂之『裏頭』」，所述即北宋都城开封府。CHGIS V6 县点（系统号 44323，名称“开封县”，起止 712–1367）标注为今河南开封市。",
          "coordinates": [
            34.79006,
            114.34618
          ]
        },
        {
          "id": "song-guangzhou",
          "kind": "site",
          "name": "广州",
          "original": "廣州、市舶亭",
          "placeId": "广州",
          "date": "北宋",
          "precision": "城址级",
          "sources": [
            "song-pingzhou-2",
            "chgis-v6-points"
          ],
          "basis": "朱彧记广州市舶亭枕水、海舶帆席方言称「加突」，以及「諸國人至廣州」不归者称「住唐」。宋代广州治南海县，CHGIS V6 县点（系统号 42197，名称“南海县”，起止 972–1911）标注为广东省广州市。",
          "coordinates": [
            23.13462,
            113.25607
          ]
        },
        {
          "id": "song-pingjiang",
          "kind": "site",
          "name": "平江府（苏州）",
          "original": "吳中、虎丘",
          "placeId": "平江府",
          "date": "南宋",
          "precision": "县级",
          "sources": [
            "song-yunlu",
            "chgis-v6-points"
          ],
          "basis": "赵彦卫记朱勔之父朱冲为「吳中常賣人」，方言以微细物博易于乡市中自唱曰常卖，一日至虎丘。宋代平江府治吴县、长洲县，CHGIS V6 县点（系统号 40406、40407）标注为今江苏苏州市区。虎丘在今苏州西北，文献未给方位，故以府治标示。",
          "coordinates": [
            31.31271,
            120.61862
          ]
        },
        {
          "id": "song-qingshen",
          "kind": "site",
          "name": "眉州青神县",
          "original": "眉州青神縣",
          "placeId": "青神县",
          "date": "北宋",
          "precision": "县级",
          "sources": [
            "song-dongpo-3",
            "chgis-v6-points"
          ],
          "basis": "苏轼记眉州青神县道侧小佛屋俗谓「豬母佛」，因蜀人谓牝猪为母而得名。CHGIS V6 县点（系统号 96190，名称“青神县”，起止 625–1376）标注为今四川省青神县治。",
          "coordinates": [
            29.83447,
            103.84392
          ]
        },
        {
          "id": "song-huangzhou",
          "kind": "site",
          "name": "黄州",
          "original": "黃州",
          "placeId": "黄州",
          "date": "北宋",
          "precision": "县级",
          "sources": [
            "song-dongpo-4",
            "chgis-v6-points"
          ],
          "basis": "苏轼居黄州时记「今黃州都十五里許有永安城，而俗謂之『女王城』」。宋代黄州治黄冈县，CHGIS V6 县点（系统号 43510，名称“黄冈县”，起止 885–1911）标注为今湖北黄州市。",
          "coordinates": [
            30.44699,
            114.86549
          ]
        },
        {
          "id": "song-min",
          "kind": "region",
          "name": "闽",
          "original": "閩人、閩音",
          "placeId": "闽",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-6",
            "song-laoxuean-8"
          ],
          "basis": "陆游举「閩人訛高字」与陈师锡家称冬至前一日为「冬住」（盖闽音）两例，均以人群或家礼为限，未指州县。以今福建全省概示闽人聚居范围。",
          "coordinates": [
            [
              28.3,
              117.5
            ],
            [
              28.2,
              120.2
            ],
            [
              26.6,
              120.3
            ],
            [
              25.2,
              119.6
            ],
            [
              23.9,
              117.8
            ],
            [
              24.6,
              116.4
            ],
            [
              25.8,
              116.0
            ],
            [
              27.1,
              116.8
            ]
          ]
        },
        {
          "id": "song-qin",
          "kind": "region",
          "name": "秦地",
          "original": "秦人",
          "placeId": "秦地",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-6"
          ],
          "basis": "陆游记「秦人訛青字，則謂青為萋，謂經為稽」。「秦」在宋人笔下指关中及邻近的旧秦地，原文未限州县。以渭河中下游至关中盆地概示。",
          "coordinates": [
            [
              35.5,
              106.8
            ],
            [
              35.6,
              110.3
            ],
            [
              34.6,
              110.5
            ],
            [
              34.0,
              109.2
            ],
            [
              34.2,
              107.0
            ],
            [
              35.0,
              106.6
            ]
          ]
        },
        {
          "id": "song-shu",
          "kind": "region",
          "name": "蜀地",
          "original": "蜀人、蜀語",
          "placeId": "蜀地",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-6",
            "song-laoxuean-8",
            "song-dongpo-3"
          ],
          "basis": "陆游记蜀人讹登字、蜀语「鮮翠」与「泥窗」，苏轼记蜀人谓牝猪为母。诸例并举于四川盆地之内，未限州县。以成都平原至川中丘陵概示。",
          "coordinates": [
            [
              32.4,
              104.0
            ],
            [
              32.5,
              107.5
            ],
            [
              31.0,
              108.5
            ],
            [
              29.5,
              107.5
            ],
            [
              28.6,
              105.0
            ],
            [
              28.6,
              102.9
            ],
            [
              30.2,
              102.8
            ],
            [
              31.5,
              103.3
            ]
          ]
        },
        {
          "id": "song-bei",
          "kind": "region",
          "name": "北人",
          "original": "北人",
          "placeId": "北人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-3",
            "song-laoxuean-7",
            "song-yunlu"
          ],
          "basis": "陆游以「北人謂之牌子」「北人謂向為望」，赵彦卫以「南人之方言，非北人語也」等条与南人对举，均指黄河流域的北方汉语人群，未限州县。以黄河中下游概示。",
          "coordinates": [
            [
              40.0,
              112.5
            ],
            [
              40.2,
              118.5
            ],
            [
              37.5,
              120.0
            ],
            [
              35.0,
              119.0
            ],
            [
              33.6,
              116.0
            ],
            [
              34.5,
              112.0
            ],
            [
              36.5,
              110.5
            ],
            [
              38.5,
              111.0
            ]
          ]
        },
        {
          "id": "song-nan",
          "kind": "region",
          "name": "南人",
          "original": "南人",
          "placeId": "南人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-3",
            "song-yunlu",
            "song-lengzhai-1"
          ],
          "basis": "陆游以「南人謂之簡版」与北人对举，赵彦卫称「以言為話，南人之方言，非北人語也」，惠洪记南人称象牙为白暗、犀为黑暗、睡美为黑甜、饮酒为软饱。三条均以南北对举立说，未限州县。以长江中下游及其以南概示，可与吴地、广西等条重叠。",
          "coordinates": [
            [
              32.0,
              110.0
            ],
            [
              32.3,
              119.0
            ],
            [
              31.0,
              122.0
            ],
            [
              28.0,
              121.0
            ],
            [
              25.5,
              118.5
            ],
            [
              25.5,
              112.0
            ],
            [
              26.5,
              109.5
            ],
            [
              29.5,
              109.5
            ]
          ]
        },
        {
          "id": "song-zhe",
          "kind": "region",
          "name": "浙人",
          "original": "浙人",
          "placeId": "浙人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-jilei-xia"
          ],
          "basis": "庄绰记「浙人呼爲『貼身』，或曰『橫床』」，与西北、江南并列，所指为两浙路人群。以今浙江全省概示。",
          "coordinates": [
            [
              31.0,
              118.6
            ],
            [
              30.8,
              122.2
            ],
            [
              29.6,
              122.2
            ],
            [
              28.2,
              121.2
            ],
            [
              27.2,
              120.0
            ],
            [
              27.5,
              118.3
            ],
            [
              29.2,
              118.0
            ]
          ]
        },
        {
          "id": "song-jiangnan",
          "kind": "region",
          "name": "江南",
          "original": "江南",
          "placeId": "江南",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-jilei-xia"
          ],
          "basis": "庄绰记媵妾「江南又云『橫門』」，与西北、浙人并列。按其与浙人、西北并举的次序，指长江下游南岸而与两浙相区别的地域。以长江下游南岸至皖南、赣北概示。",
          "coordinates": [
            [
              32.8,
              116.5
            ],
            [
              32.8,
              120.5
            ],
            [
              31.0,
              121.8
            ],
            [
              29.5,
              121.0
            ],
            [
              28.8,
              118.0
            ],
            [
              29.5,
              115.5
            ],
            [
              31.5,
              115.5
            ]
          ]
        },
        {
          "id": "song-xibei",
          "kind": "region",
          "name": "西北",
          "original": "西北",
          "placeId": "西北",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-jilei-xia"
          ],
          "basis": "庄绰记「今世俗西北名曰『祗候人』，或云『左右人』」，与浙人、江南并举。以今陕甘宁一带概示，未指具体州县。",
          "coordinates": [
            [
              39.5,
              100.5
            ],
            [
              39.8,
              110.5
            ],
            [
              36.5,
              111.0
            ],
            [
              34.0,
              108.5
            ],
            [
              34.0,
              103.0
            ],
            [
              36.5,
              101.0
            ]
          ]
        },
        {
          "id": "song-gz-contact",
          "kind": "contact",
          "name": "广州市舶与海外往来",
          "original": "住蕃、住唐",
          "date": "北宋",
          "precision": "城域接触示意",
          "sources": [
            "song-pingzhou-2"
          ],
          "basis": "朱彧记「北人過海外，是歲不還者，謂之『住蕃』；諸國人至廣州，是歲不歸者，謂之『住唐』」，接触点系于广州市舶亭一带。图上取广州城域的往来。",
          "direction": "北人出海与诸国人入广州的双向流动",
          "coordinates": [
            [
              23.1,
              113.22
            ],
            [
              23.17,
              113.3
            ]
          ]
        },
        {
          "id": "song-jingshi",
          "kind": "unlocated",
          "name": "京师（相蓝）",
          "original": "京師、相藍",
          "placeId": "京师（相蓝）",
          "date": "南宋追述",
          "precision": "范围待考",
          "sources": [
            "song-laoxuean-10"
          ],
          "basis": "陆游记「俗謂南人入京師，效北語，過相藍，輒讀其榜曰大廝國寺」。相蓝即相国寺；北宋东京大相国寺在今开封，而南宋行在临安亦有相国寺，原文未明所指。保留原称，不赋坐标。"
        },
        {
          "id": "song-overseas",
          "kind": "unlocated",
          "name": "海外（住蕃）",
          "original": "海外",
          "placeId": "海外",
          "date": "北宋",
          "precision": "范围待考",
          "sources": [
            "song-pingzhou-2"
          ],
          "basis": "朱彧所记「北人過海外」未指明具体港口或国名，仅与广州对举。保留原称，不赋坐标。"
        },
        {
          "id": "song-louyu",
          "kind": "unlocated",
          "name": "广西蔞语",
          "original": "廣西之蔞語",
          "placeId": "广西蔞语",
          "date": "南宋",
          "precision": "范围待考",
          "sources": [
            "song-lingwai-4"
          ],
          "basis": "周去非举「稱官為溝主，母為米囊，外祖母為僕使，喫飯為報崖」等例，统称广西之蔞语，未指明蔞人分布的州县或溪洞。保留原称，不赋坐标。"
        },
        {
          "id": "beisong-mengxi-yanzhou",
          "kind": "site",
          "name": "延州「程」",
          "original": "余至延州，人至今謂虎豹為「程」",
          "placeId": "延州",
          "date": "北宋熙宁年间（1068—1077，沈括在鄜延）",
          "precision": "城址级",
          "sources": [
            "mengxi-3"
          ],
          "basis": "《梦溪笔谈》卷三记沈括到延州后见当地人至今称虎豹为「程」，并说明「秦人谓豹曰程」「方言如此，抑亦旧俗也」。这是北宋时期罕见的「作者亲历＋方言地理」双重记录，且填补了北宋 6 条记录中完全没有 region 类的空白（现有北宋记录只有 site 与 contact）。",
          "coordinates": [
            36.5918,
            109.4699
          ]
        },
        {
          "id": "beisong-huanyu-guafu",
          "kind": "site",
          "name": "唐县「寡妇故城」语讹",
          "original": "後人語訛，傳呼爲寡婦",
          "placeId": "定州唐县",
          "date": "北宋太平兴国年间（980 年前后，乐史《太平寰宇记》）",
          "precision": "县级",
          "sources": [
            "huanyu-062"
          ],
          "basis": "《太平寰宇记》卷六十二记唐县北的故城「后人语讹，传呼为寡妇」，明确以「语讹」描述地名音变，属音变型方言地理。",
          "coordinates": [
            38.7074,
            114.8581
          ]
        },
        {
          "id": "nansong-guihai-binzhou",
          "kind": "site",
          "name": "宾州「石鼠肚」",
          "original": "賓州人以其腹幹之，治咽喉疾，效如神，謂之石鼠肚",
          "placeId": "宾州",
          "date": "南宋淳熙二年（1175，范成大《桂海虞衡志》）",
          "precision": "城址级",
          "sources": [
            "guihai"
          ],
          "basis": "《桂海虞衡志》记宾州人以石鼠腹干制入药，「谓之石鼠肚」，是以地域命名的药物俗名，属物产地理而非严格词形地理，作为广西方志的补证。",
          "coordinates": [
            23.2438,
            108.8284
          ]
        },
        {
          "id": "nansong-zhufan-liuqiu",
          "kind": "unlocated",
          "name": "流求「土人呼为可老」",
          "original": "流求國當泉州之東，舟行約五六日程。王姓歡斯，土人呼為「可老」",
          "placeId": "流求",
          "date": "南宋宝庆元年（1225，赵汝适《诸蕃志》）",
          "precision": "范围待考",
          "sources": [
            "zhufan-shang"
          ],
          "basis": "《诸蕃志》卷上记流求国王姓欢斯、「土人呼为可老」，并说流求在泉州之东、舟行五六日可达。该书所记「流求」究竟指台湾还是吕宋，学界仍有争议，故 precision 标为「位置待考」，导入前须决定归属或归入 unlocated。"
        },
        {
          "id": "nansong-mengliang-yuetang",
          "kind": "site",
          "name": "临安「月塘周家筭筒瓜」",
          "original": "士人呼「月塘周家筭筒瓜」",
          "placeId": "临安艮山门外",
          "date": "南宋后期（吴自牧《梦粱录》，1240 年代）",
          "precision": "城址级",
          "sources": [
            "mengliang-11"
          ],
          "basis": "《梦粱录》卷十一「池塘」记艮山门外蔡官人塘、月塘「其塘地宜种瓜，有周姓者擅其利」，士人呼其瓜为「月塘周家筭筒瓜」，是以「地名＋姓氏＋品种」构成的口语商品名，属都市口语地理，可作为现有 song-linan、song-belt 的细部补充。",
          "coordinates": [
            30.2941,
            120.1686
          ]
        },
        {
          "id": "yuan-zhongyuan-sihai",
          "kind": "unlocated",
          "name": "全国",
          "original": "混一日久，四海同音",
          "placeId": "全国",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：《中原音韵·正语作词起例》「余尝于天下都会之所」条。所指地域：元朝疆域内以中原音为共同语。备注：这条同时是元代语言接触/共同语形成的直接证据（蒙古语翻译、国学、讼庭都用中原音），价值很高。"
        },
        {
          "id": "yuan-fangyan-li",
          "kind": "unlocated",
          "name": "不带地域标签的方音举例",
          "original": "世有稱「往」為「網」、「桂」為「寄」、「羨」為「選」、「到」為「豆」、「叢」為「從」",
          "placeId": "不带地域标签的方音举例",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：《中原音韵·正语作词起例》。所指地域：原文未指明这些读法属于哪一地。备注：与《切韵序》式「某地读某为某」不同，这是不带地域标签的方音举例，正适合 `unlocated`。"
        },
        {
          "id": "yuan-zhiwang",
          "kind": "unlocated",
          "name": "诸方语之病",
          "original": "庶無『之』、『知』不辨，『王』、『楊』不分，及諸方語之病矣",
          "placeId": "诸方语之病",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：《中原音韵·正语作词起例》末条。"
        },
        {
          "id": "yuan-wuchu",
          "kind": "unlocated",
          "name": "吴楚、燕冀、秦陇、梁益、河北河东",
          "original": "吳、楚傷於輕浮，燕、冀失於重濁；秦、隴去聲為入，梁、益平聲似去；河北河東，取韻尤遠",
          "placeId": "吴楚、燕冀、秦陇、梁益、河北河东",
          "date": "十四世纪前期",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-yuji"
          ],
          "basis": "出处：虞集《中原音韵序》。所指地域：吴楚、燕冀、秦陇、梁益、河北河东 —— 五区并列。备注：这是元代对《切韵序》四区格局的独立重述，而且换了区名（燕赵→燕冀），并新增「河北河东」。元代与隋代相隔七百年，却仍用同一批地名论方音——这条的史料价值极高。若拆条，可与现有 `weijin-wuchu` / `weijin-yanzhao` / `weijin-qinlong` / `weijin-liangyi` 形成 lineage。"
        },
        {
          "id": "yuan-dongnan",
          "kind": "unlocated",
          "name": "东南",
          "original": "東南",
          "placeId": "东南",
          "date": "十四世纪前期",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-yuji"
          ],
          "basis": "出处：虞集《中原音韵序》。所指地域：东南。"
        },
        {
          "id": "yuan-jiangnan-yuefu",
          "kind": "unlocated",
          "name": "江南",
          "original": "江南",
          "placeId": "江南",
          "date": "十四世纪前期",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-suofei"
          ],
          "basis": "出处：琐非复初《中原音韵序》。所指地域：江南。"
        },
        {
          "id": "yuan-tianxia-zhengyin",
          "kind": "unlocated",
          "name": "天下正音",
          "original": "乃天下之正音也",
          "placeId": "天下正音",
          "date": "十四世纪前期",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-suofei"
          ],
          "basis": "出处：琐非复初《中原音韵序》。所指地域：中原 / 江南 对举。备注：西域色目人作序，明确以「中原」为「天下之正音」，同时承认江南词作独步——是元代南北文化格局的旁证。"
        },
        {
          "id": "yuan-yunnan-bairen",
          "kind": "region",
          "name": "中庆、威楚、大理、永昌",
          "original": "故中慶、楚威、大理、永昌皆僰人，今轉為白人矣",
          "placeId": "中庆、威楚、大理、永昌",
          "date": "元",
          "precision": "跨地域示意",
          "sources": [
            "yuan-yunnan-zhilue"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：中庆（昆明）、威楚（楚雄）、大理、永昌（保山）—— 滇中至滇西。备注：元代对白族语的成组词汇记录，7 个词条全部给出汉译对应。`kind` 用 `region`；若想更细，也可另开一条 `site`（大理）。备注：来源页写作「楚威」（通行作「威楚」，即今云南楚雄），本条 name / placeId 与坐标仍按「威楚路」（楚雄）处理。",
          "coordinates": [
            [
              25.0426,
              102.7113
            ],
            [
              25.0331,
              101.5429
            ],
            [
              25.1124,
              99.1669
            ],
            [
              25.695,
              100.1598
            ]
          ]
        },
        {
          "id": "yuan-yunnan-luoluo",
          "kind": "region",
          "name": "顺元、曲靖、乌蒙、乌撒、越巂",
          "original": "順元、曲靖、烏蒙、烏撒、越巂",
          "placeId": "顺元、曲靖、乌蒙、乌撒、越巂",
          "date": "元",
          "precision": "跨地域示意",
          "sources": [
            "yuan-yunnan-zhilue"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：顺元（贵阳）、曲靖、乌蒙（昭通）、乌撒（威宁）、越巂（西昌）—— 黔西至滇东北至川西南。备注：明确的地名串列，是极好的区域边界证据。",
          "coordinates": [
            [
              26.5805,
              106.7092
            ],
            [
              25.4943,
              103.7962
            ],
            [
              26.8623,
              104.2868
            ],
            [
              27.3392,
              103.714
            ],
            [
              27.8919,
              102.2656
            ]
          ]
        },
        {
          "id": "yuan-yunnan-dali-title",
          "kind": "site",
          "name": "大理",
          "original": "大理",
          "placeId": "大理",
          "date": "元",
          "precision": "城址级",
          "sources": [
            "yuan-yunnan-zhilue"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：大理（苴咩城，今云南大理）。备注：与樊绰《蛮书》卷八（唐）的南诏官称可对照（唐宋元连续性）。",
          "coordinates": [
            25.695,
            100.1598
          ]
        },
        {
          "id": "beisong-huanyu-helan",
          "kind": "site",
          "name": "灵州「贺兰」",
          "original": "北人呼駿馬爲賀蘭",
          "placeId": "灵州",
          "date": "北宋太平兴国年间（980 年前后，乐史《太平寰宇记》）",
          "precision": "城址级",
          "sources": [
            "huanyu-036"
          ],
          "basis": "《太平寰宇记》卷三十六记贺兰山「山上多有白草，遥望青白如骏马，北人呼骏马为贺兰」，并说「鲜卑之类，多依山谷为氏族，今贺兰姓者皆以此山名」。这是北方民族语词形进入汉语地名的记录，补上北宋记录完全空缺的西北方向。 几何：贺兰山是山脉，CHGIS V6 点位层无对应条目；按内容改 kind 为 site，取本条出处所属政区灵州的治所（CHGIS 灵州 SYS_ID=211557，758—1001，今宁夏吴忠市古城）单点。原文记贺兰山在宏静县西九十三里。",
          "coordinates": [
            37.9862,
            106.1955
          ]
        },
        {
          "id": "yuan-yunnan-moxie",
          "kind": "region",
          "name": "末些蛮",
          "original": "末些蛮",
          "placeId": "末些蛮",
          "date": "元",
          "precision": "跨地域示意",
          "sources": [
            "yuan-yunnan-zhilue"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：今丽江、迪庆一带（金沙江流域）。 几何：按 blockers 建议补丽江路所辖州县，取丽江路治所与巨津州、宝山州、兰州、临西县治所点作凸包，示意末些蛮所居的金沙江上游一带。各点 CHGIS SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。",
          "coordinates": [
            [
              27.1861,
              99.2853
            ],
            [
              26.4346,
              99.4061
            ],
            [
              26.8746,
              100.236
            ],
            [
              27.3077,
              99.6472
            ]
          ]
        },
        {
          "id": "nansong-guihai-shanliao",
          "kind": "unlocated",
          "name": "右江「山獠」",
          "original": "獠，在右江溪洞之外，俗謂之山獠",
          "placeId": "邕州左右江",
          "date": "南宋淳熙二年（1175，范成大《桂海虞衡志》）",
          "precision": "范围待考",
          "sources": [
            "guihai"
          ],
          "basis": "范成大《桂海虞衡志》「蛮志」记右江溪洞之外的族群「俗谓之山獠」，并详述其无酋长版籍、依山林而居。范成大于乾道八年至淳熙元年任静江知府，此书是南宋时期最系统的广西族群语言地理记录，可补现有 song-guangxi、song-louyu 之外的族群层次。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：原文说「獠，在右江溪洞之外」，即山獠居于右江羁縻溪洞之外；上一轮环取的是左右江羁縻州治所（溪洞之内），方向与原文相反，按裁决 6 转 unlocated。 上一轮曾取 邕州治所与左右江羁縻州（归乐、泗城、奉议、侯唐、思恩、太平、龙州、左州）治所点 作环，本轮按裁决弃用。"
        },
        {
          "id": "beisong-mengxi-fanhe",
          "kind": "unlocated",
          "name": "越人「範河」与北人「活沙」",
          "original": "越人謂淖沙為「範河」，北人謂之「活沙」",
          "placeId": "越地、北方",
          "date": "北宋熙宁年间（1068—1077）",
          "precision": "范围待考",
          "sources": [
            "mengxi-3"
          ],
          "basis": "《梦溪笔谈》卷三记「越人谓淖沙为範河，北人谓之活沙」，是同一自然现象在南北两地的词形对立，且沈括本人曾「过无定河，度活沙」，有实地印证。这是北宋时期最典型的方言地理型记录之一。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：两端都是宽泛地域指称或自然地物，CHGIS V6 点位层无对应条目；候选 2 点为示意值。 原候选 direction「越地词形「範河」与北方词形「活沙」对立，未定单向」已并入本 basis。"
        },
        {
          "id": "yuan-zhongyuan",
          "kind": "unlocated",
          "name": "中原",
          "original": "中原",
          "placeId": "中原",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：周德清《中原音韵》起例（自序，泰定甲子 1324）。所指地域：中原（作为「正音」基准的北方中原地区）。备注：与 `song-luoyang`（陆游「中原惟洛陽得天地之中，語音最正」）构成宋元同一命题的两代见证；可作 `lineage` 候选。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「中原」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "yuan-minhai",
          "kind": "unlocated",
          "name": "闽、海",
          "original": "闽、海",
          "placeId": "闽、海",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：《中原音韵·正语作词起例》同条。所指地域：闽、海（福建至东南沿海）。备注：可与 `song-min`（陆游「閩人訛高字」）构成宋元延续。注意这是周德清反对以闽海音为准的修辞，不是说闽海音本身。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「闽、海」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "yuan-nanfang",
          "kind": "unlocated",
          "name": "南方",
          "original": "南方",
          "placeId": "南方",
          "date": "泰定甲子（1324）",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-qili"
          ],
          "basis": "出处：《中原音韵·正语作词起例》「亳州友人孙德卿」条。所指地域：南方（未限州县）。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「南方」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "yuan-wuren",
          "kind": "unlocated",
          "name": "吴",
          "original": "吴",
          "placeId": "吴",
          "date": "十四世纪前期",
          "precision": "范围待考",
          "sources": [
            "yuan-zhongyuan-yinyun-yuji"
          ],
          "basis": "出处：虞集《中原音韵序》。所指地域：吴（太湖流域至钱塘江下游）。备注：四个具体音例，是元代吴语音变的硬证据（饶→尧 即 *n-/*l- 混；武→姥 即疑母与明母混；如→鱼 即鱼模与支思/日母；珍→丁、心 即知组读端组）。可与 `song-wu`（陆游「今吳人正謂之落蘇」）构成宋元吴语延续。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「吴」无对应政区，CHGIS V6 无法锚定；候选 6 点是照抄仓库 song-wu 的示意环，未做任何校正。"
        },
        {
          "id": "nansong-zhufan-penghu",
          "kind": "unlocated",
          "name": "澎湖与毗舍耶「语言不通」",
          "original": "毗舍耶語言不通…泉有海島曰彭湖，隸晉江縣，與其國密邇",
          "placeId": "泉州、澎湖",
          "date": "南宋宝庆元年（1225，赵汝适《诸蕃志》）",
          "precision": "范围待考",
          "sources": [
            "zhufan-shang"
          ],
          "basis": "《诸蕃志》卷上记毗舍耶「语言不通，商贩不及」，并说泉州海岛澎湖隶晋江县、「与其国密迩，烟火相望」，淳熙间毗舍耶人曾至泉州水澳、围头等村劫掠。这是南宋时期泉州—澎湖—海外族群语言接触的直接记录，补上现有南宋记录完全空缺的东南海外方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：澎湖一侧无任何可核对的点位（CHGIS V6 与仓库县级几何均不覆盖）；泉州一侧可锚定，但 contact 折线两端都要有依据。 原候选 direction「澎湖（晋江县）与毗舍耶隔海相望，双向接触，语言不通」已并入本 basis。"
        },
        {
          "id": "yuan-yunnan-jinchi",
          "kind": "unlocated",
          "name": "金齿",
          "original": "金齿",
          "placeId": "金齿",
          "date": "元",
          "precision": "范围待考",
          "sources": [
            "yuan-yunnan-zhilue"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：金齿（今滇西德宏、保山至缅甸北部）。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：CHGIS V6 唯一的「金齿」条目 SYS_ID=45430 是 1386—1523 的金齿千户，只落在保山一地，既不覆盖 1301 年，也不等于「金齿」全境；候选 3 点（保山—德宏—瑞丽）中后两点无任何可核对依据。"
        },
        {
          "id": "nansong-guihai-li",
          "kind": "unlocated",
          "name": "海南四郡「黎」",
          "original": "黎，海南四郡塢上蠻也",
          "placeId": "海南四郡",
          "date": "南宋淳熙二年（1175，范成大《桂海虞衡志》）",
          "precision": "范围待考",
          "sources": [
            "guihai"
          ],
          "basis": "《桂海虞衡志》记黎人为「海南四郡塢上蛮」，并记其黥颊「谓之绣面」等习俗。这是南宋时期海南族群称谓的直接记录，补上现有南宋记录完全空缺的海南方向，也可与清代屈大均《广东新语》的琼州条形成对照。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：两个问题：(1) 形态可疑：kind 标为 contact，但内容是「海南四郡」的地域记录，仓库 contact 是 2—3 点折线；(2) 校正后只有 1 个锚点，contact 需 ≥2 点。 原候选 direction「海南黎人与省民（汉人）以牛易香的往来，见「志香」条」已并入本 basis。"
        }
      ]
    },
    {
      "id": "mingqing",
      "name": "明清",
      "years": "1368年至1912年",
      "summary": "明清湖广移民入川，成都一带可对照湖广话与南路话的接触。东南另有“矮瓜”和“番藷”的文献记录。",
      "records": [
        {
          "id": "mingqing-yue",
          "kind": "region",
          "name": "广州与东莞",
          "original": "廣州、東莞",
          "placeId": "广州、东莞",
          "date": "清初",
          "precision": "府县一带示意",
          "sources": [
            "guangdong"
          ],
          "basis": "屈大均记广州茄又称“矮瓜”，另记东莞所产的形状。按珠江口北部概示，未指明称谓的村镇分布。",
          "coordinates": [
            [
              23.5,
              113.05
            ],
            [
              23.4,
              113.8
            ],
            [
              23.1,
              114.1
            ],
            [
              22.75,
              113.78
            ],
            [
              22.85,
              113.17
            ]
          ]
        },
        {
          "id": "mingqing-min",
          "kind": "region",
          "name": "闽地",
          "original": "閩、廣之境",
          "placeId": "福建",
          "date": "明末",
          "precision": "区域示意",
          "sources": [
            "nongzheng"
          ],
          "basis": "徐光启记番藷移植至闽、广。此处选取闽地，以今福建一带概示栽培记载。",
          "coordinates": [
            [
              27.6,
              117.6
            ],
            [
              27.1,
              119.6
            ],
            [
              26.1,
              119.5
            ],
            [
              24.5,
              118
            ],
            [
              24,
              117
            ],
            [
              25.3,
              116.4
            ],
            [
              26.7,
              116.9
            ]
          ]
        },
        {
          "id": "mingqing-chengdu",
          "kind": "site",
          "name": "成都",
          "original": "成都",
          "date": "清前期",
          "precision": "城址级示意",
          "sources": [
            "sichuan",
            "chengdu"
          ],
          "basis": "周及徐将成都话的形成联系到清前期移民。取今成都老城皇城坝、清代贡院一带为城址参照。",
          "coordinates": [
            30.66,
            104.06
          ]
        },
        {
          "id": "mingqing-belt",
          "kind": "contact",
          "name": "川西交界",
          "original": "成都、岷江",
          "date": "清前期以来",
          "precision": "接触地带示意",
          "sources": [
            "sichuan"
          ],
          "basis": "据周及徐对成都所处结合部的解释，概示成都平原西缘岷江一带。",
          "direction": "湖广话与南路话接触，未定单向",
          "coordinates": [
            [
              30.98,
              103.65
            ],
            [
              30.68,
              103.79
            ],
            [
              30.43,
              103.81
            ]
          ]
        },
        {
          "id": "mingqing-move",
          "kind": "migration",
          "name": "湖广填四川",
          "original": "湖廣、四川",
          "date": "明初及清前期",
          "precision": "起讫地域示意",
          "sources": [
            "sichuan"
          ],
          "basis": "据两湖向四川的移民研究，选江汉平原至四川盆地的西迁方向。",
          "direction": "湖广 → 四川盆地",
          "coordinates": [
            [
              30.5,
              112.3
            ],
            [
              30.6,
              105.3
            ]
          ]
        },
        {
          "id": "mingqing-jianghu",
          "kind": "unlocated",
          "name": "江、湖、闽中",
          "original": "江、湖、閩中",
          "placeId": "江、湖、闽中",
          "date": "明末转引《图经》",
          "precision": "范围待考",
          "sources": [
            "nongzheng"
          ],
          "basis": "此条列甘藷产地。“江”“湖”所指及各自范围待考，保留三地原称。"
        },
        {
          "id": "mingqing-overseas",
          "kind": "unlocated",
          "name": "海外",
          "original": "海外",
          "date": "明末",
          "precision": "位置待考",
          "sources": [
            "nongzheng"
          ],
          "basis": "元扈先生所记传闻未指明番藷种源的具体港口，保留原称。"
        },
        {
          "id": "mingqing-nanjing",
          "kind": "site",
          "name": "南京（留都）",
          "original": "留都、南都",
          "placeId": "南京",
          "date": "明万历（1617 年前后）",
          "precision": "城址级",
          "sources": [
            "mingqing-kezuo-1",
            "chgis-v6-points"
          ],
          "basis": "顾起元为南京人，卷一「方言」「辨訛」「鳥獸呼音」皆以「南都」「留都」起首，「市井」条并举三山街、斗门桥、三牌楼、弓箭坊、木匠营、钞库街、应天府街等明代街巷，可证所记为南京城内外。坐标取 CHGIS V6 县点 1700 年上元县（系统号 40547，今江苏南京市区）。",
          "coordinates": [
            32.05256,
            118.76899
          ]
        },
        {
          "id": "mingqing-guangzhou",
          "kind": "site",
          "name": "广州",
          "original": "廣州",
          "placeId": "广州",
          "date": "清康熙年间",
          "precision": "城址级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "《广东新语》卷十一「土言」以「廣州謂……」起首的条目最多，所记为广州城一带的通行说法；同条并称「番愚（番禺）謂人曰寅」，番禺与南海同为广州附郭首县。坐标取 CHGIS V6 县点 1700 年南海县（系统号 42197，广东省广州市）。",
          "coordinates": [
            23.13462,
            113.25607
          ]
        },
        {
          "id": "mingqing-dongguan",
          "kind": "site",
          "name": "东莞",
          "original": "東莞",
          "placeId": "东莞",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」有数条径以「東莞」起首（女子称谓、曾祖称谓、语讹、形容词），并记「東莞之南頭」一语。坐标取 CHGIS V6 县点 1700 年东莞县（系统号 42205，广东省东莞县）。",
          "coordinates": [
            23.04662,
            113.74982
          ]
        },
        {
          "id": "mingqing-yangchun",
          "kind": "site",
          "name": "阳春",
          "original": "陽春",
          "placeId": "阳春",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「陽春謂外祖父曰翁爹，外祖母曰婆爹，自稱則曰儂」，为该县特有的亲属称谓。坐标取 CHGIS V6 县点 1700 年阳春县（系统号 42291，广东省阳春县北春湾镇）。",
          "coordinates": [
            22.44018,
            111.94008
          ]
        },
        {
          "id": "mingqing-gaoming",
          "kind": "site",
          "name": "高明",
          "original": "高明",
          "placeId": "高明",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「高明謂外祖父曰公低，外祖母曰婆低」，与阳春的「翁爹／婆爹」形成对照。坐标取 CHGIS V6 县点 1700 年高明县（系统号 42325，广东省高明县明城镇）。",
          "coordinates": [
            22.88904,
            112.84849
          ]
        },
        {
          "id": "mingqing-xinhui",
          "kind": "site",
          "name": "新会",
          "original": "新會",
          "placeId": "新会",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「新會則曰長仔，或曰屘」「新會曰流，指何處曰蓬蓬」，又记「新會音多以平仄相易，如通作痛，痛作通」。坐标取 CHGIS V6 县点 1700 年新会县（系统号 42218，广东省新会县）。",
          "coordinates": [
            22.52658,
            113.0384
          ]
        },
        {
          "id": "mingqing-huizhou",
          "kind": "site",
          "name": "惠州",
          "original": "惠州",
          "placeId": "惠州",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记奴仆「惠州曰賴子，言主人所賴者也」。惠州为府名，府治归善县，坐标取 CHGIS V6 县点 1700 年归善县（系统号 42168，今广东惠州市）。",
          "coordinates": [
            23.08979,
            114.41498
          ]
        },
        {
          "id": "mingqing-xiangshan",
          "kind": "site",
          "name": "香山",
          "original": "香山",
          "placeId": "香山",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「香山謂佃而服役者曰入倩，謂田主曰使頭」「香山謂人曰能」，并记香山中秋与发引的习俗名目。坐标取 CHGIS V6 县点 1700 年香山县（系统号 42226，今广东中山市）。",
          "coordinates": [
            22.52581,
            113.3736
          ]
        },
        {
          "id": "mingqing-shunde",
          "kind": "site",
          "name": "顺德",
          "original": "順德",
          "placeId": "顺德",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「順德曰仙，曰欣」「順德謂欺曰到」，并引《史记》《索隐》释「到」为欺。坐标取 CHGIS V6 县点 1700 年顺德县（系统号 42202，广东省顺德县）。",
          "coordinates": [
            22.84786,
            113.25392
          ]
        },
        {
          "id": "mingqing-xingning",
          "kind": "site",
          "name": "兴宁",
          "original": "興寧",
          "placeId": "兴宁",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「興寧、長樂人曰哎子」，兴宁、长乐并称，指粤东两县。坐标取 CHGIS V6 县点 1700 年兴宁县（系统号 42582，广东省兴宁市；同名湖南兴宁县为系统号 41697）。",
          "coordinates": [
            24.13869,
            115.72735
          ]
        },
        {
          "id": "mingqing-changle",
          "kind": "site",
          "name": "长乐",
          "original": "長樂",
          "placeId": "长乐",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "同上条，「興寧、長樂人曰哎子」。坐标取 CHGIS V6 县点 1700 年长乐县（系统号 42587，广东省五华县；同名福建长乐县为系统号 40828）。",
          "coordinates": [
            24.06605,
            115.61644
          ]
        },
        {
          "id": "mingqing-zengcheng",
          "kind": "site",
          "name": "增城",
          "original": "增城",
          "placeId": "增城",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「增城謂屋曰竄」，为该县特有的说法。坐标取 CHGIS V6 县点 1700 年增城县（系统号 42214，广东省增城县）。",
          "coordinates": [
            23.29256,
            113.82916
          ]
        },
        {
          "id": "mingqing-longmen",
          "kind": "site",
          "name": "龙门",
          "original": "龍門",
          "placeId": "龙门",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「龍門謂娶婦時置酒延賓以迎之，曰接路」。坐标取 CHGIS V6 县点 1700 年龙门县（系统号 42210，广东省龙门县；同名河北龙门县为系统号 88270）。",
          "coordinates": [
            23.73928,
            114.24309
          ]
        },
        {
          "id": "mingqing-gaoyao",
          "kind": "site",
          "name": "高要",
          "original": "高要",
          "placeId": "高要",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「高要人謂婿曰郎家」。高要为肇庆府附郭首县，坐标取 CHGIS V6 县点 1700 年高要县（系统号 42266，广东省高要县）。",
          "coordinates": [
            23.05692,
            112.45316
          ]
        },
        {
          "id": "mingqing-haifeng",
          "kind": "site",
          "name": "海丰",
          "original": "海豐",
          "placeId": "海丰",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「海豐方言，其濱海者，大約與潮相近……其屬於山者，語又不同」，一县之内已分滨海与山地两套说法。坐标取 CHGIS V6 县点 1700 年海丰县（系统号 42180，广东省海丰县；同名山东海丰县为系统号 85565）。",
          "coordinates": [
            22.97571,
            115.33481
          ]
        },
        {
          "id": "mingqing-xining",
          "kind": "site",
          "name": "西宁",
          "original": "西寧",
          "placeId": "西宁",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「西寧謂魚種曰魚口，小豬曰豬口」，与广州以「春」称卵、以「仔」称小物的格局不同。坐标取 CHGIS V6 县点 1700 年西宁县（系统号 42646，广东省郁南县南建城镇；同名山西西宁县为系统号 88272）。",
          "coordinates": [
            23.14552,
            111.54056
          ]
        },
        {
          "id": "mingqing-qiongzhou",
          "kind": "site",
          "name": "琼州",
          "original": "瓊",
          "placeId": "琼州",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「瓊語有數種，曰東語，又曰客語，似閩音」，是琼州府境内汉语方言分层的第一手记录。坐标取 CHGIS V6 县点 1700 年琼山县（系统号 42455，琼州府附郭首县）。",
          "coordinates": [
            20.00817,
            110.35794
          ]
        },
        {
          "id": "mingqing-nantou",
          "kind": "site",
          "name": "南头（新安）",
          "original": "東莞之南頭",
          "placeId": "南头",
          "date": "清康熙年间",
          "precision": "县级",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "chgis-v6-points"
          ],
          "basis": "「土言」记「東莞之南頭謂刀曰多」。南头为明代新安县治，屈大均仍沿旧属称「東莞之南頭」。坐标取 CHGIS V6 县点 1700 年新安县（系统号 42207，广东省深圳市南头）。",
          "coordinates": [
            22.54515,
            113.91858
          ]
        },
        {
          "id": "mingqing-hangzhou",
          "kind": "site",
          "name": "杭州",
          "original": "杭人",
          "placeId": "杭州",
          "date": "明嘉靖（1547 年前后）",
          "precision": "城址级",
          "sources": [
            "mingqing-xihu-25",
            "chgis-v6-points"
          ],
          "basis": "田汝成《西湖游览志余》卷二十五「委巷丛谈」屡以「杭人」「杭諺」「杭人市語」起首，所记为杭州城内的市井说法与谚语。坐标取 CHGIS V6 县点 1700 年钱塘县（系统号 40079，杭州府附郭首县）。",
          "coordinates": [
            30.29412,
            120.16862
          ]
        },
        {
          "id": "mingqing-fuzhou",
          "kind": "site",
          "name": "福州",
          "original": "閩中、吾郡",
          "placeId": "福州",
          "date": "明万历至天启年间",
          "precision": "城址级",
          "sources": [
            "mingqing-wuzazu-3",
            "chgis-v6-points"
          ],
          "basis": "谢肇淛为福建长乐人，《五杂俎》卷三以「吾閩」「吾郡」称福建、福州府；「吾郡城內外溫泉共十五處，而其一在湯門外」中的汤门为福州城东门，同卷「閩中方言：家中小巷謂之弄」亦属福州一带的说法。坐标取 CHGIS V6 县点 1700 年闽县（系统号 40172，福建省福州市）。",
          "coordinates": [
            26.07395,
            119.32158
          ]
        },
        {
          "id": "mingqing-taiwan",
          "kind": "site",
          "name": "台湾府（台湾县）",
          "original": "臺灣、郡治",
          "placeId": "台湾府",
          "date": "清康熙二十四年（1685）",
          "precision": "城址级",
          "sources": [
            "mingqing-taiwanfu-5",
            "mingqing-taiwanfu-6",
            "chgis-v6-points"
          ],
          "basis": "蒋毓英《台湾府志》卷五「风俗」称「民非土著，逋逃之淵藪，五方所集處，未盡同風而易俗」，并记「郭外之鄉……總名之曰草地」；卷六「岁时」所记贺正、闹厅、闹元宵、合福、上坟、洗佛、长命缕等均为台湾府治一带的岁时名目。坐标取 CHGIS V6 县点 1700 年台湾县（系统号 40348，台湾省台南市）。",
          "coordinates": [
            23.00415,
            120.20026
          ]
        },
        {
          "id": "mingqing-wu",
          "kind": "region",
          "name": "吴人",
          "original": "吳人",
          "placeId": "吴人",
          "date": "明万历（1617 年前后）",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "顾起元在「父母稱謂」条中以「吳人」与「留都」「閩人」「齊人」并举，只给出称谓的归属人群，未划界。此处以苏松嘉湖一带概示「吳人」所指。",
          "coordinates": [
            [
              31.6,
              120.2
            ],
            [
              31.4,
              121.3
            ],
            [
              30.8,
              121.6
            ],
            [
              30.3,
              121.0
            ],
            [
              30.2,
              120.0
            ],
            [
              30.7,
              119.6
            ],
            [
              31.3,
              119.9
            ]
          ]
        },
        {
          "id": "mingqing-minren",
          "kind": "region",
          "name": "闽人",
          "original": "閩人",
          "placeId": "闽人",
          "date": "明万历（1617 年前后）至清初",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-kezuo-1",
            "mingqing-minxiaoji"
          ],
          "basis": "顾起元「父母稱謂」条记「閩人曰郎罷」「閩人曰郎奶」，与「留都」「吳人」「齊人」并举，未指明具体州县。此处以今福建一带概示。又《闽小记》卷一「沒子」条以「閩地有小蟲若微塵」起首，「土筍」条称「閩人誤呼為筍」，「莆田宋去損祖謙閩酒曲」注称「閩人讀醅為妹」，均未限州县；《四库全书总目》称该书「自始至終，皆談閩事，究為方志之支流」。",
          "coordinates": [
            [
              28.3,
              116.0
            ],
            [
              28.0,
              119.5
            ],
            [
              26.5,
              120.0
            ],
            [
              25.0,
              118.8
            ],
            [
              23.8,
              117.3
            ],
            [
              24.6,
              116.0
            ],
            [
              26.5,
              116.0
            ]
          ]
        },
        {
          "id": "mingqing-qi",
          "kind": "region",
          "name": "齐人",
          "original": "齊人",
          "placeId": "齐人",
          "date": "明万历（1617 年前后）",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "顾起元「父母稱謂」条记「齊人曰阿㜷……又曰嬭」，与「留都」「吳人」「閩人」并举。「齊」在此为古称，未指明州县。此处以今山东一带概示。",
          "coordinates": [
            [
              37.5,
              116.0
            ],
            [
              37.6,
              119.5
            ],
            [
              36.5,
              120.3
            ],
            [
              35.5,
              119.0
            ],
            [
              35.0,
              116.5
            ],
            [
              36.0,
              115.5
            ]
          ]
        },
        {
          "id": "mingqing-zhangquan-contact",
          "kind": "contact",
          "name": "漳、泉言语入台湾",
          "original": "彰、泉言語、中州語",
          "date": "清康熙二十四年（1685）",
          "precision": "起讫城市示意",
          "sources": [
            "mingqing-taiwanfu-5",
            "chgis-v6-points"
          ],
          "basis": "《台湾府志》卷五「风俗」记「番中亦有聰慧能通彰、泉言語，間能作中州語者。若半線以上，則非使令之所能及也」，是漳、泉话与中州语在台湾府并行的直接记录。起点取 CHGIS V6 县点 1700 年龙溪县（系统号 40328，漳州府治）与晋江县（系统号 40257，泉州府治），终点取台湾县（系统号 40348）。",
          "direction": "漳州、泉州 → 台湾府；与中州语并行，未定单向",
          "coordinates": [
            [
              24.51174,
              117.65305
            ],
            [
              24.90964,
              118.58991
            ],
            [
              23.00415,
              120.20026
            ]
          ]
        },
        {
          "id": "mingqing-leqing",
          "kind": "site",
          "name": "乐清",
          "original": "樂清人",
          "placeId": "乐清",
          "date": "清初（周亮工 1612—1672）",
          "precision": "县级",
          "sources": [
            "mingqing-minxiaoji",
            "chgis-v6-points"
          ],
          "basis": "《闽小记》卷一「土筍」条记「謝在杭作泥筍，樂清人呼為沙蒜」，以「樂清人」与闽人并举，「樂清」即浙江温州府乐清县。坐标取 CHGIS V6 县点 1700 年乐清县（系统号 40680，今浙江乐清县治乐成镇）。",
          "coordinates": [
            28.13068,
            120.95769
          ]
        },
        {
          "id": "mingqing-yanping",
          "kind": "site",
          "name": "延平府（南平）",
          "original": "延平一郡、延人",
          "placeId": "延平府",
          "date": "清初（周亮工 1612—1672）",
          "precision": "县级",
          "sources": [
            "mingqing-minxiaoji",
            "chgis-v6-points"
          ],
          "basis": "《闽小记》卷一「線蟲」条以「延平一郡人皆接竹取水」起首，同卷「莆田宋去損祖謙閩酒曲」注又云「短白即延之水酒，延人至今猶用宋錢相貿易」，两处「延」均指延平府，府治为南平县。坐标取 CHGIS V6 县点 1700 年南平县（系统号 40308，福建省南平市）。",
          "coordinates": [
            26.64217,
            118.16918
          ]
        },
        {
          "id": "mingqing-jingshi",
          "kind": "site",
          "name": "京师（北京）",
          "original": "京師",
          "placeId": "京师",
          "date": "清初（周亮工 1612—1672）",
          "precision": "城址级",
          "sources": [
            "mingqing-minxiaoji",
            "osm-relation-288600"
          ],
          "basis": "《闽小记》卷一「沒子」条以「閩地」「江南」「京師」三地并举，「京師卑濕處亦有之，俗名金剛鑽」中的京师即北京。CHGIS V6 县点未收顺天府大兴、宛平两县，故坐标取 OpenStreetMap 关系 288600「北京市东城区」的中心点（Nominatim 检索「北京市东城区」所得，39.9269012, 116.4100395），即明清北京内城所在。",
          "coordinates": [
            39.9269012,
            116.4100395
          ]
        },
        {
          "id": "mingqing-jiangnan",
          "kind": "region",
          "name": "江南",
          "original": "江南人",
          "placeId": "江南",
          "date": "清初（周亮工 1612—1672）",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-minxiaoji"
          ],
          "basis": "《闽小记》卷一「沒子」条记闽地小虫「名沒子，江南人謂之莫」，「江南」与「閩地」「京師」并举，未指州县。此处以长江下游南岸（南京至杭州一带）概示。",
          "coordinates": [
            [
              32.0,
              118.6
            ],
            [
              31.7,
              120.6
            ],
            [
              31.0,
              121.4
            ],
            [
              30.3,
              120.6
            ],
            [
              29.9,
              119.4
            ],
            [
              30.4,
              118.0
            ],
            [
              31.3,
              117.2
            ],
            [
              32.0,
              117.8
            ]
          ]
        },
        {
          "id": "mingqing-hangzhou-bianyin",
          "kind": "contact",
          "name": "汴音入杭州城",
          "original": "汴人、汴音",
          "date": "明嘉靖（郎瑛 1487—1566）",
          "precision": "起讫城市示意",
          "sources": [
            "mingqing-qixiu-26",
            "chgis-v6-points"
          ],
          "basis": "郎瑛《七修类稿》卷二十六「杭音」记「城中語音，好於他郡，蓋初皆汴人，扈宋南渡，遂家焉。故至今與汴音頗相似」，「杭音」即该条标题，「城中」指杭州城，「汴」即北宋都城东京开封府。起点取 CHGIS V6 县点 1700 年祥符县（系统号 44316，开封府治），终点取钱塘县（系统号 40079，杭州府治）。",
          "direction": "汴京（开封）→ 杭州城；南渡汴人定居城中，江干一带仍存杭人旧音",
          "coordinates": [
            [
              34.79006,
              114.34618
            ],
            [
              30.29412,
              120.16862
            ]
          ]
        },
        {
          "id": "ming-qixiu-jianggan",
          "kind": "site",
          "name": "杭州江干「杭人旧音」",
          "original": "唯江幹人言語躁動，為杭人之舊音",
          "placeId": "杭州江干",
          "date": "明嘉靖（郎瑛 1487—1566）",
          "precision": "城址级",
          "sources": [
            "mingqing-qixiu-26"
          ],
          "basis": "《七修类稿》卷二十六「杭音」条在既有 mingqing-hangzhou-bianyin（汴音入杭州城）之外，另记「唯江幹人言語躁動，為杭人之舊音」，即钱塘江岸的江干一带仍保存杭州旧音，与城中的汴音形成同城内部对立。这是明代方言地理中最精细的一条记录，建议作为 mingqing-hangzhou-bianyin 的姐妹条目新增，不要合并。",
          "coordinates": [
            30.2941,
            120.1686
          ]
        },
        {
          "id": "ming-shuyuan-shu-hong",
          "kind": "site",
          "name": "蜀人谓水口为「洪」（射洪县）",
          "original": "蜀人謂水口為洪，梓潼水與涪江，合流如箭，故有射洪縣",
          "placeId": "四川射洪",
          "date": "明成化至弘治年间（陆容 1436—1494）",
          "precision": "县级",
          "sources": [
            "shuyuan-5"
          ],
          "basis": "《菽园杂记》卷五记「蜀人谓水口为洪」，并以射洪县得名说明之。这是蜀地方言词形直接进入地名的记录，补上现有明 11 条记录完全空缺的西南方向。",
          "coordinates": [
            30.9909,
            105.2832
          ]
        },
        {
          "id": "ming-bencao-qizhou",
          "kind": "site",
          "name": "蕲州「酸赭」",
          "original": "今蘄州俚人呼地榆為酸赭，又訛赭為棗",
          "placeId": "蕲州",
          "date": "明万历二十四年（1596，李时珍《本草纲目》）",
          "precision": "城址级",
          "sources": [
            "bencao-cao1"
          ],
          "basis": "《本草纲目》草部地榆条「时珍曰」记「今蕲州俚人呼地榆为酸赭，又讹赭为枣」，是李时珍本人在蕲州实地记录的俗名与音讹。李时珍为蕲州人，此条带自述性质。",
          "coordinates": [
            30.0625,
            115.3452
          ]
        },
        {
          "id": "qing-tongsu-suhang",
          "kind": "contact",
          "name": "苏杭互嘲「阿呆／空头」",
          "original": "今蘇杭人相嘲，蘇謂杭曰阿呆，杭謂蘇曰空頭",
          "date": "清乾隆年间（翟灝《通俗编》，1751 年前后）",
          "precision": "起讫城市示意",
          "sources": [
            "tongsu-02"
          ],
          "basis": "《通俗编》卷二「阿呆」条翟灝按语记「今苏杭人相嘲，苏谓杭曰阿呆，杭谓苏曰空头」，并引赵宦光《说文长笺》「浙省方言曰阿带」。这是清代吴语内部苏州、杭州两片互相以对方贬义词相称的记录，属吴语内部分区意识的直接证据，填补了清 26 条记录完全没有吴语覆盖的空白。",
          "direction": "苏州与杭州互相以对方方言贬义词相嘲，双向",
          "coordinates": [
            [
              31.3127,
              120.6186
            ],
            [
              30.2941,
              120.1686
            ]
          ]
        },
        {
          "id": "ming-yehuo-kouwai",
          "kind": "unlocated",
          "name": "山西「口外」",
          "original": "今呼為口外，蓋盡在居庸關之北也",
          "placeId": "山西、口外",
          "date": "明万历年间（沈德符 1578—1642）",
          "precision": "范围待考",
          "sources": [
            "yehuo-24"
          ],
          "basis": "《万历野获编》卷二十四记山西「四绝」所在的「山后云中一道」，「今呼为口外，盖尽在居庸关之北也」。「口外」是以关隘为参照的地域词形，一直沿用至现代，是明代北方地域称谓的直接记录。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「口外」指居庸关以北；上一轮取的 5 个点（大同府、朔州、蔚州、保安州、宣府镇）全部在口内，方向与原文相反，按裁决 7 转 unlocated。 上一轮曾取 明代大同府、朔州、蔚州、保安州、宣府镇 5 个治所点 作环，本轮按裁决弃用。"
        },
        {
          "id": "ming-shuyuan-beiren-huangji",
          "kind": "unlocated",
          "name": "北人「黄穄」",
          "original": "今北人謂黍為黃穄，又名黃米",
          "placeId": "北方",
          "date": "明成化至弘治年间（陆容 1436—1494）",
          "precision": "范围待考",
          "sources": [
            "shuyuan-4"
          ],
          "basis": "陆容《菽园杂记》卷四记「今北人谓黍为黄穄，又名黄米」，并据此论证「黍」之名为「穄」。陆容为苏州人，「今北人」是相对其本籍的地域指称。这是明代北方词形的直接记录，补上现有明 11 条记录完全空缺的北方方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「北人」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "ming-bencao-zhe-zheng",
          "kind": "unlocated",
          "name": "荆俗讹柘为郑",
          "original": "荊俗訛柘為鄭，呼為鄭礬，而江南又訛鄭為 也",
          "placeId": "荆地、江南",
          "date": "明万历二十四年（1596，李时珍《本草纲目》）",
          "precision": "范围待考",
          "sources": [
            "bencao-mu3"
          ],
          "basis": "《本草纲目》木部柘条「时珍曰」记「荆俗讹柘为郑，呼为郑矾，而江南又讹郑为□」，是一条链式音讹记录：荆地先讹「柘→郑」，江南再讹「郑→□」。这是明代方言地理中罕见的多级音变链，且跨越荆、江南两个区域。原文第二处讹字在库本中作缺字符号，导入前须校勘。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：第二点「江南」无 CHGIS 锚点；contact 折线两端都要有依据。 原候选 direction「荆地先讹「柘」为「郑」，江南再讹「郑」为另一音，音变自荆向江南扩散」已并入本 basis。"
        },
        {
          "id": "ming-yehuo-shanren",
          "kind": "unlocated",
          "name": "广西贵州「山总山老／山人」",
          "original": "呼為山總山老，其部落則名山人",
          "placeId": "广西、贵州",
          "date": "明万历年间（沈德符 1578—1642）",
          "precision": "范围待考",
          "sources": [
            "yehuo-23"
          ],
          "basis": "《万历野获编》卷二十三记「今广西贵州深僻之地，閤伏菁莽中，不夷不汉，粗纳粮税者，呼为山总山老，其部落则名山人」。沈德符以「不夷不汉」描述其族群与语言状态，是明代西南族群称谓的直接记录，补上现有明 11 条记录完全空缺的西南方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「广西贵州深僻之地」无对应政区，CHGIS V6 无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "qing-tongsu-budai",
          "kind": "unlocated",
          "name": "浙江「补代」语讹",
          "original": "語訛也，謂之補代",
          "placeId": "浙江",
          "date": "清乾隆年间（翟灝《通俗编》，1751 年前后）",
          "precision": "范围待考",
          "sources": [
            "tongsu-04"
          ],
          "basis": "《通俗编》卷四「补代」条记作者附舟入浙时同舟者解说「布袋」实为「补代」之语讹，「人家有女无子，巩世代自此而绝，不肯出嫁，招婿以补其世代耳」。这是清代浙江方言音变的直接记录，且与「赘婿」这一社会制度相连。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「浙江」是省名，CHGIS V6 点位层无对应条目；候选 4 点为示意轮廓。"
        },
        {
          "id": "qing-tongsu-yilang",
          "kind": "unlocated",
          "name": "北人「大丈」与南人「郎中」",
          "original": "北人謂醫曰大夫，南人謂之郎中",
          "placeId": "北方、南方",
          "date": "清康熙年间（顾炎武《日知录》，1690 年代）",
          "precision": "范围待考",
          "sources": [
            "tongsu-05"
          ],
          "basis": "《通俗编》卷五引顾炎武《日知录》「北人谓医曰大夫，南人谓之郎中，木工、金工、石工之属，皆为司务，盖起于宋时」，并引《老学庵笔记》「北人谓医为衙推，卜相为巡官」。这是清代南北职业称谓对立的记录，与既有 song-bei、song-nan（陆游《老学庵笔记》）形成延续关系，可补宋到清的称谓演变链条。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：两端都是宽泛地域指称，CHGIS V6 无法锚定；候选 2 点为示意值。 原候选 direction「北方「大夫」与南方「郎中」对立，未定单向」已并入本 basis。"
        }
      ]
    },
    {
      "id": "modern",
      "name": "近现代",
      "years": "1912年至今",
      "summary": "现代调查形成官话、晋语、吴语、徽语、赣语、湘语、闽语、粤语、客家话和平话土话等主要区域框架。"
    }
  ],
  "surveyChecks": [
    [
      "北京",
      116.12,
      39.94
    ],
    [
      "苏州",
      120.62,
      31.32
    ],
    [
      "广州",
      112.95,
      23.13
    ],
    [
      "福州",
      119.29,
      26.09
    ],
    [
      "成都",
      103.97,
      30.61
    ]
  ]
};
