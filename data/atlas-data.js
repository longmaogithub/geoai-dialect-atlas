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
          "basis": "“李父”条并举四个旧国名。取豫东、皖北至楚地北缘作示意，不按单座国都定位。",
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
          "basis": "《汉书》记汉初立都长安。按今西安西北部汉长安城遗址标示都城，不指具体住所或采词地点。",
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
          "basis": "据迁户与“五方杂厝”的记述，概示今咸阳渭北陵邑。文献支持人口接触，未记录具体语音变化。",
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
          "basis": "“伯都”条泛称关之东西，原文未列两侧所及地域。保留原名，暂不画界。"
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
          "basis": "《方言》卷九「三刃枝，南楚宛郢謂之匽戟」以宛、郢并举；《汉书·地理志下》韩地条记「宛，西通武關，東受江、淮，一都之會也」。汉南阳郡治宛县，郡治即今河南省南阳市宛城区；坐标取维基数据 Q1198725（宛城区治所），为今行政区中心，非汉宛县城址实测点。",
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
          "basis": "《方言》卷三「楚東海之間亭父謂之亭公。卒謂之弩父，或謂之褚」以「東海」郡名指地域。汉东海郡治郯县；郯国故城遗址在今山东省郯城县，坐标取维基数据 Q17007660。原文以郡名立说，此处以郡治标示，不是称谓发生的具体地点。",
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
          "basis": "《汉书·地理志下》燕地条「薊，南通齊、趙，勃、碣之間一都會也」。汉广阳国都蓟县，在今北京市城区；坐标取维基数据 Q956（北京市），为市域中心，非汉蓟城实测点。",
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
          "basis": "《方言》卷一「自關而西秦晉之故都曰妍」，郭璞注「秦舊都，今扶風雍丘也」。汉右扶风治雍县，在今陕西省宝鸡市凤翔区；坐标取维基数据 Q1201619。郭注作「雍丘」，与传世本「雍縣」有出入，此处按汉右扶风郡治定位，不代为改定郭注文字。",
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
          "basis": "《方言》使用最多的地域限定之一，如卷一「秦晉之間凡好而輕者謂之娥」、卷五「秦晉之郊謂之㿿」、卷六「周晉秦隴謂之公，或謂之翁」。郭璞注以「秦舊都，今扶風…」「晉舊都，今太原晉陽」定其两端；《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西」。据此概示渭水中下游至汾水流域，不按郡界画线。",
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
          "basis": "《方言》卷一「東齊海岱之間曰靖」、卷五「齊之東北海岱之間謂之儋」、卷八「東齊海岱謂之螔䗔」等条。《汉书·地理志下》齐地条「東有甾川、東萊、琅邪、高密、膠東，南有泰山、城陽」。据此概示泰山以东至胶东半岛，不按郡界画线。",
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
          "basis": "《方言》卷二「梁益之間凡人言盛及其所愛曰偉」、卷六「梁益之間瞋目曰矔」、卷十一「西南梁益之間謂之玄蚼」。《汉书·地理志下》秦地条「南有巴、蜀、廣漢、犍為、武都」。据此概示四川盆地及汉中一带，不按郡界画线。",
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
          "basis": "《方言》卷一「南楚江湘之間謂之嘽咺」、卷六「南楚謂之父，或謂之父老」、卷十「凡相竊視南楚謂之闚」。郭璞注以「西楚，謂今汝南彭城」与南楚相别。据江湘、沅湘等水系限定，概示洞庭湖流域至湘资流域一带，不按郡界画线。",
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
          "basis": "《方言》卷十「𩔣、頟、顏，顙也。湘江之間謂之𩔣，中夏之謂頟，東齊謂之顙，汝潁淮泗之間謂之顏」，同卷「𣛒，中夏語也」「曾、訾，何也…若中夏言何為也」。中夏为与南楚、东齐相对的通语区，据汝颍淮泗与河洛的并举，概示黄河中游至淮北的中原腹地，不按郡界画线。",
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
          "basis": "《方言》卷十「曾、訾，何也。湘潭之原荊之南鄙謂何為曾，或謂之訾，若中夏言何為也」。郭璞注「湘，水名，今在零陵」。据此概示湘水流域至荆地南缘（今湖南中北部至鄂南），与「南楚」条范围部分重叠，不作边界划分。",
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
          "basis": "《方言》卷一「適，宋魯語也」、卷七「宋魯凡相惡謂之諄憎，若秦晉言可惡矣」。《汉书·地理志下》宋地条记宋故地分属魏、齐、楚，卫地条「今之東郡及魏郡黎陽，河內之野王、朝歌，皆衛分也」。据此概示鲁西南至豫东、皖北一带，不按郡界画线。",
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
          "basis": "《方言》卷一「齊魯曰勗茲」、卷十一「蚍蜉，齊魯之間謂之蚼蟓」。《汉书·地理志下》齐地条「南有泰山、城陽，北有千乘，清河以南，勃海之高樂、高城、重合、陽信，西有濟南、平原，皆齊分也」。据此概示泰山南北至鲁中、鲁西一带，与 han-dongqi 条东侧重叠，不作边界划分。",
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
          "basis": "《方言》卷一「墳，地大也。青幽之間凡土而高且大者謂之墳」、卷二「青齊兖冀之間謂之葼」。青州、幽州为汉刺史部名，据《汉书·地理志下》燕地条「東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門」与齐地条所列郡国，概示今山东北部至河北北部、辽西一带，不按郡界画线。",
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
          "basis": "《方言》卷三「荊揚之間凡言廣大者謂之恒慨」、卷六「荊揚之間及山之東西雙聾者謂之聳」、卷十「膊，兄也。荊揚之鄙謂之膊」。《汉书·地理志下》楚地条「今之南郡、江夏、零陵、桂陽、武陵、長沙及漢中、汝南郡，盡楚分也」与吴地条「今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也」。据此概示长江中游至下游，不按郡界画线。",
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
          "basis": "《方言》卷三「膠、譎、詐也。涼州西南之間曰膠」。凉州为汉刺史部名，《汉书·地理志下》秦地条「西有金城、武威、張掖、酒泉、敦煌」，又记「自武威以西…初置四郡」。据此概示河西走廊至陇右一带，不按郡界画线。",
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
          "basis": "《方言》卷十二「水中可居為洲。三輔謂之淤，蜀漢謂之嬖」。《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡」，三輔即京兆、扶风、冯翊三郡。据此概示渭水中下游的关中平原，与 han-changan、han-qinjin 两条范围部分重叠，不按郡界画线。",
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
          "basis": "《方言》常见限定，如卷三「逞、曉、恔、苦，快也。自關而東或曰曉，或曰逞」、卷四「自關而東或謂之襬」、卷九「箭，自關而東謂之矢」。「關」指函谷关，郭璞注以「秦舊都，今扶風…」定关西；关东据周洛韩魏、赵魏、东齐海岱诸条并举，概示黄河中下游至淮泗，不按郡界画线。",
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
          "basis": "《方言》卷一「允、訦、恂、展、諒、穆，信也…西甌毒屋黃石野之間曰穆」。西甌一般比定在今广西中部至越南北部，「毒屋」「黃石野」地望无考，三者也不宜合并为一点，故保留原称、不给坐标。"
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
          "basis": "《汉书·地理志下》秦地条「漢興，立都長安，徙齊諸田，楚昭、屈、景及諸功臣家於長陵」。楚昭、屈、景为楚地大姓，取江汉平原至咸阳渭北长陵标示其中一支；长陵邑在今陕西省咸阳市渭城区（维基数据 Q1201166）。与既有 han-move 条并列，不重复。",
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
          "basis": "《汉书·地理志下》秦地条「自武威以西，本匈奴昆邪王、休屠王地，武帝時攘之，初置四郡，以通西域，鬲絕南羌、匈奴。其民或以關東下貧，或以報怨過當，或以誖逆亡道，家屬徙焉」。取关东（今山东、河南一带）至武威、张掖、酒泉、敦煌一线标示西迁方向；原文未逐户记录，线宽无实测含义。",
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
          "basis": "《汉书·地理志下》韩地条「秦既滅韓，徙天下不軌之民於南陽，故其俗夸奢，上氣力，好商賈漁獵，藏匿難制御也」。原文未指明迁出地，取关东至南阳示意，并说明出地未详；南阳郡治宛县见维基数据 Q1198725。",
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
          "basis": "《汉书·地理志下》赵地条「定襄、雲中、五原，本戎狄地，頗有趙、齊、衛、楚之徙。其民鄙朴，少禮文，好射獵」。取赵（今河北邯郸一带）、齐（今山东淄博一带）至阴山南麓的定襄、云中、五原（今内蒙古和林格尔至包头一带）标示；原文未记路线，线宽无实测含义。",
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
          "basis": "《汉书·地理志下》赵地条以邯郸为「漳、河之間一都會也」，记其「北通燕、涿，南有鄭、衛」，并称「其土廣俗雜」。按邯郸至蓟、涿与至郑、卫两个方向示意都会间往来，线宽无实测含义。",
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
          "basis": "《汉书·地理志下》楚地条「而漢中淫失枝柱，與巴蜀同俗」。取南郑与成都之间的汉水—岷江走廊示意，宽度不代表语言边界。",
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
          "basis": "《汉书·地理志下》吴地条「本吳粵與楚接比，數相并兼，故民俗略同」。取会稽—丹阳—江陵一线示意两地相邻，不据此推断词语传播界线。",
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
          "basis": "《汉书·地理志下》齐地条「臨甾，海、岱之間一都會也，其中具五民云」。「五民」指五方之民杂处，以临淄故城内外短带示意，不标具体来源地；城址坐标取维基数据 Q865988。",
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
          "basis": "《风操》记河北士人的称谓，《音辞》另记河北读“焉”混同一音。按黄河以北、邺城一带概示，不能套用今天的河北省界。",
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
          "basis": "颜之推认为南方都邑语音受吴越影响。按金陵至太湖的相邻方位提示接触，宽度不代表语言边界。",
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
          "basis": "郭璞《方言注》屡以「今江東」立说，如卷二「今江東人呼快為愃，相緣反」、卷三「今江東人呼荏為䓊，音魚」「今江東名為溫菘」「今江東亦呼葰耳」、卷四「江東通呼巾𢁥耳」。郭璞河东闻喜人而南渡建康，江东据此概示长江下游南岸（苏南、浙北、皖南），不按郡界画线。",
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
          "basis": "郭璞《方言注》卷一「今關西人亦呼好爲媌，莫交反」「今關西人呼打爲㨆，音廩，或洛感反」「今關西人呼食欲包爲䭡䭓」、卷四「音碑，今關西語然也」。「關」指函谷关，关西据此概示渭水流域至陇右，与「秦陇」区相邻，不按郡界画线。",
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
          "basis": "郭璞《方言注》卷三「倯猶保倯也。今隴右人名孏為倯，相容反」。陇右据此概示陇山以西至河西，与「秦陇」区部分重叠，不按郡界画线。",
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
          "basis": "郭璞《方言注》卷三「今淮南人亦呼壯。壯，傷也」。淮南据此概示淮水以南、长江以北的淮南郡一带，不按郡界画线。",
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
          "basis": "陆法言《切韵序》「吳楚則時傷輕淺，燕趙則多傷重濁，秦隴則去聲為入，梁益則平聲似去」，以四区并列论方音。序作于隋仁寿元年（601），所记为开皇初年（581年后）刘臻、颜之推等南北朝人论音之语，反映南北朝方音格局。范围据《汉书·地理志下》吴地、楚地两条所列郡国，概示长江中下游，不按郡界画线。",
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
          "basis": "《切韵序》「燕趙則多傷重濁」。范围据《汉书·地理志下》燕地条「東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門」与赵地条「北有信都、真定、常山、中山…西有太原、定襄、雲中、五原、上黨」，概示今河北至山西北部、辽西一带，不按郡界画线。",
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
          "basis": "《切韵序》「秦隴則去聲為入」。秦指关中，陇指陇右；范围据《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西」，概示渭水流域至陇山以西，不按郡界画线。",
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
          "basis": "《切韵序》「梁益則平聲似去」。梁、益为魏晋所置梁州、益州；范围据《汉书·地理志下》秦地条「南有巴、蜀、廣漢、犍為、武都」，概示汉中至四川盆地，不按郡界画线。",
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
          "basis": "《颜氏家训·风操》「江南喪哭，時有哀訴之言耳；山東重喪，則唯呼蒼天，期功以下，則唯呼痛深，便是號而不哭」。「山東」在此指太行山以东的齐、鲁旧地，与「北土」不完全重合；概示今山东及冀南、豫东一带，不按当时州郡画线。",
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
          "basis": "《颜氏家训·风操》「北土多有名兒爲驢駒、豚子者」「北土人多呼爲姪」「北土風俗，都不行此」。「北土」为与江南相对的北朝境内通称，概示黄河流域至太行以东，不按当时州郡画线。",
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
          "basis": "《颜氏家训·音辞》记江南读音「江陵陷沒，此音被於關中，不知二者何所承案」；《风操》记北朝议曹语「豈得尙作關中舊意」。关中概示渭水中下游，与《切韵序》「秦隴則去聲為入」的秦陇区相邻，不按郡界画线。",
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
          "basis": "《颜氏家训·音辞》「岐山當音為奇，江南皆呼為神祇之祇。江陵陷沒，此音被於關中，不知二者何所承案」。西魏破江陵在梁承圣三年（554），江陵士人多被迁入关中，颜之推记江南读音由此北传。取江陵至今陕西关中示意；江陵坐标取维基数据 Q1198838。",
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
          "basis": "《颜氏家训·风操》「太山羊侃，梁初入南；吾近至鄴，其兄子肅訪侃委曲」。羊侃自泰山郡南入梁，取泰山至建康示意；原文未记其路线，线宽无实测含义。",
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
          "basis": "《颜氏家训·风操》「北朝頓丘李構，母劉氏，夫人亡後，所住之堂，終身鎖閉，弗忍開入也。夫人，宋廣州刺史纂之孫女，故構猶染江南風教」。以顿丘（今河南省清丰县，Q432146）与江南之间的连线示意风教北传，宽度无实测含义。",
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
          "basis": "《宋书·州郡志一》「自夷狄亂華，司、冀、雍、涼、青、并、兗、豫、幽、平諸州一時淪沒，遺民南渡，並僑置牧司，非舊土也」；南徐州条「其徙過江南及留在江北者，並立僑郡縣以司牧之…故南徐州備有徐、兗、幽、冀、青、并、揚七州郡邑」。以京口（Q57958）、晋陵一带示意侨郡县与江南土著杂处，不据此推断语言边界。",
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
          "basis": "《颜氏家训·音辞》「而南染吳、越，北雜夷虜，皆有深弊，不可具論」。「夷虜」指北朝境内的鲜卑等族，以平城—邺—洛阳一线示意北方方音的接触背景，宽度不代表语言边界。",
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
          "basis": "陆游记录当时吴人称茄为“落苏”。以太湖流域至钱塘江下游概示吴地，不据此推断各县说法。",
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
          "basis": "据杭州方言接触形成研究，以旧城及近郊交接处示意北来官话与吴语接触。图带宽度无实测含义。",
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
          "basis": "据宋室及官民南渡的叙述，汴梁对应今开封，临安对应今杭州。箭头概括迁移方向，省略中间驻地。",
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
          "basis": "陆游举「閩人訛高字」与陈师锡家称冬至前一日为「冬住」（盖闽音）两例，均以人群或家礼为限，未指州县。以今福建全省概示闽人聚居范围，不据此推断各县读音。",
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
          "basis": "陆游以「北人謂之牌子」「北人謂向為望」，赵彦卫以「南人之方言，非北人語也」等条与南人对举，均指黄河流域的北方汉语人群，未限州县。以黄河中下游概示，不套用今日省界。",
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
          "basis": "庄绰记「浙人呼爲『貼身』，或曰『橫床』」，与西北、江南并列，所指为两浙路人群。以今浙江全省概示，未区分两浙东、西路。",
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
          "basis": "庄绰记媵妾「江南又云『橫門』」，与西北、浙人并列。按其与浙人、西北并举的次序，指长江下游南岸而与两浙相区别的地域。以长江下游南岸至皖南、赣北概示，不套用后世行政区划。",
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
          "basis": "朱彧记「北人過海外，是歲不還者，謂之『住蕃』；諸國人至廣州，是歲不歸者，謂之『住唐』」，接触点系于广州市舶亭一带。图上仅示意广州城域的往来，不表示海外航线或港口。",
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
          "basis": "徐光启记番藷移植至闽、广。此处选取闽地，以今福建一带概示栽培记载，不能据此划出词语传播界线。",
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
          "basis": "据周及徐对成都所处结合部的解释，概示成都平原西缘岷江一带，不将当代调查界线回推至清代。",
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
          "basis": "据两湖向四川的移民研究，选江汉平原至四川盆地的西迁方向。不同批次和个别家族路线不作细分。",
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
          "basis": "此条列甘藷产地。“江”“湖”所指及各自范围待考，保留三地原称，避免合并为一个地点。"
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
          "basis": "「土言」记「興寧、長樂人曰哎子」，兴宁、长乐并称，指粤东两县。坐标取 CHGIS V6 县点 1700 年兴宁县（系统号 42582，广东省兴宁市；同名湖南兴宁县为系统号 41697，不取）。",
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
          "basis": "同上条，「興寧、長樂人曰哎子」。坐标取 CHGIS V6 县点 1700 年长乐县（系统号 42587，广东省五华县；同名福建长乐县为系统号 40828，不取）。",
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
          "basis": "「土言」记「龍門謂娶婦時置酒延賓以迎之，曰接路」。坐标取 CHGIS V6 县点 1700 年龙门县（系统号 42210，广东省龙门县；同名河北龙门县为系统号 88270，不取）。",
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
          "basis": "「土言」记「海豐方言，其濱海者，大約與潮相近……其屬於山者，語又不同」，一县之内已分滨海与山地两套说法。坐标取 CHGIS V6 县点 1700 年海丰县（系统号 42180，广东省海丰县；同名山东海丰县为系统号 85565，不取）。",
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
          "basis": "「土言」记「西寧謂魚種曰魚口，小豬曰豬口」，与广州以「春」称卵、以「仔」称小物的格局不同。坐标取 CHGIS V6 县点 1700 年西宁县（系统号 42646，广东省郁南县南建城镇；同名山西西宁县为系统号 88272，不取）。",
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
          "basis": "顾起元在「父母稱謂」条中以「吳人」与「留都」「閩人」「齊人」并举，只给出称谓的归属人群，未划界。此处以苏松嘉湖一带概示「吳人」所指，面为示意轮廓，不作方言分区界线。",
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
          "basis": "顾起元「父母稱謂」条记「閩人曰郎罷」「閩人曰郎奶」，与「留都」「吳人」「齊人」并举，未指明具体州县。此处以今福建一带概示，轮廓为示意，不作方言分区界线。又《闽小记》卷一「沒子」条以「閩地有小蟲若微塵」起首，「土筍」条称「閩人誤呼為筍」，「莆田宋去損祖謙閩酒曲」注称「閩人讀醅為妹」，均未限州县；《四库全书总目》称该书「自始至終，皆談閩事，究為方志之支流」。",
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
          "basis": "顾起元「父母稱謂」条记「齊人曰阿㜷……又曰嬭」，与「留都」「吳人」「閩人」并举。「齊」在此为古称，未指明州县。此处以今山东一带概示，轮廓为示意。",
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
          "basis": "《台湾府志》卷五「风俗」记「番中亦有聰慧能通彰、泉言語，間能作中州語者。若半線以上，則非使令之所能及也」，是漳、泉话与中州语在台湾府并行的直接记录。起点取 CHGIS V6 县点 1700 年龙溪县（系统号 40328，漳州府治）与晋江县（系统号 40257，泉州府治），终点取台湾县（系统号 40348）。仅为起讫示意，不代表实际航线。",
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
          "basis": "《闽小记》卷一「沒子」条记闽地小虫「名沒子，江南人謂之莫」，「江南」与「閩地」「京師」并举，未指州县。此处以长江下游南岸（南京至杭州一带）概示，轮廓为示意，不作方言分区界线。",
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
          "basis": "郎瑛《七修类稿》卷二十六「杭音」记「城中語音，好於他郡，蓋初皆汴人，扈宋南渡，遂家焉。故至今與汴音頗相似」，「杭音」即该条标题，「城中」指杭州城，「汴」即北宋都城东京开封府。起点取 CHGIS V6 县点 1700 年祥符县（系统号 44316，开封府治），终点取钱塘县（系统号 40079，杭州府治）。仅为起讫示意，不代表实际路线。",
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
