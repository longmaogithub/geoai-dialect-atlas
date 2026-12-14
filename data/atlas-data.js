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
    ],
    "houhanshu-109": [
      "范晔《后汉书》（维基文库点校本）卷一〇九·郡国志一（司隶校尉部；志出司马彪《续汉书》）",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7109"
    ],
    "houhanshu-110": [
      "范晔《后汉书》（维基文库点校本）卷一一〇·郡国志二（豫州刺史部、冀州刺史部；志出司马彪《续汉书》）",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7110"
    ],
    "houhanshu-111": [
      "范晔《后汉书》（维基文库点校本）卷一一一·郡国志三（兖州刺史部、徐州刺史部；志出司马彪《续汉书》）",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7111"
    ],
    "houhanshu-112": [
      "范晔《后汉书》（维基文库点校本）卷一一二·郡国志四（青州刺史部、荆州刺史部、扬州刺史部；志出司马彪《续汉书》）",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7112"
    ],
    "houhanshu-113": [
      "范晔《后汉书》（维基文库点校本）卷一一三·郡国志五（益州刺史部、凉州刺史部、并州刺史部、幽州刺史部、交州刺史部；志出司马彪《续汉书》）",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7113"
    ],
    "houhanshu-118": [
      "范晔《后汉书》（维基文库点校本）卷一一八·百官五",
      "https://zh.wikisource.org/wiki/%E5%BE%8C%E6%BC%A2%E6%9B%B8_%28%E7%B6%AD%E5%9F%BA%E6%96%87%E5%BA%AB%E9%BB%9E%E6%A0%A1%E6%9C%AC%29/%E5%8D%B7118"
    ],
    "shuowen-8": [
      "许慎《说文解字》卷8（大徐本，维基文库段落版）",
      "https://zh.wikisource.org/wiki/%E8%AA%AA%E6%96%87%E8%A7%A3%E5%AD%97/08"
    ],
    "songshu-36": [
      "沈约《宋书》卷三十六·州郡志二",
      "https://zh.wikisource.org/wiki/宋書_(維基文庫點校本)/卷36"
    ],
    "songshu-37": [
      "沈约《宋书》卷三十七·州郡志三",
      "https://zh.wikisource.org/wiki/宋書_(維基文庫點校本)/卷37"
    ],
    "songshu-38": [
      "沈约《宋书》卷三十八·州郡志四",
      "https://zh.wikisource.org/wiki/宋書_(維基文庫點校本)/卷38"
    ],
    "weishu-106a": [
      "魏收《魏书》卷一〇六上·地形志上",
      "https://zh.wikisource.org/wiki/魏書_(維基文庫點校本)/卷106上"
    ],
    "weishu-106b": [
      "魏收《魏书》卷一〇六下·地形志下",
      "https://zh.wikisource.org/wiki/魏書_(維基文庫點校本)/卷106下"
    ],
    "suitang-suishu-29": [
      "魏徵等《隋书》卷二十九·地理志上（梁州、雍州）",
      "https://zh.wikisource.org/wiki/隋書_(維基文庫點校本)/卷29"
    ],
    "suitang-suishu-30": [
      "魏徵等《隋书》卷三十·地理志中（冀州、豫州、青州、兖州、徐州）",
      "https://zh.wikisource.org/wiki/隋書_(維基文庫點校本)/卷30"
    ],
    "suitang-suishu-31": [
      "魏徵等《隋书》卷三十一·地理志下（扬州、荆州、岭南）",
      "https://zh.wikisource.org/wiki/隋書_(維基文庫點校本)/卷31"
    ],
    "suitang-jiutangshu-38": [
      "刘昫等《旧唐书》卷三十八·地理志一（十道名目）",
      "https://zh.wikisource.org/wiki/舊唐書_(維基文庫點校本)/卷38"
    ],
    "suitang-jiutangshu-39": [
      "刘昫等《旧唐书》卷三十九·地理志二（河东道、河北道、山南道）",
      "https://zh.wikisource.org/wiki/舊唐書_(維基文庫點校本)/卷39"
    ],
    "suitang-jiutangshu-41": [
      "刘昫等《旧唐书》卷四十一·地理志四（剑南道、岭南道）",
      "https://zh.wikisource.org/wiki/舊唐書_(維基文庫點校本)/卷41"
    ],
    "mengxi-bubitan": [
      "沈括《梦溪笔谈·补笔谈》",
      "https://zh.wikisource.org/wiki/夢溪筆談/補筆談"
    ],
    "mengxi-5": [
      "沈括《梦溪笔谈》卷五",
      "https://zh.wikisource.org/wiki/夢溪筆談/卷05"
    ],
    "songshi-85": [
      "脱脱等《宋史》卷八五·地理一",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷085"
    ],
    "songshi-86": [
      "脱脱等《宋史》卷八六·地理二",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷086"
    ],
    "songshi-87": [
      "脱脱等《宋史》卷八七·地理三",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷087"
    ],
    "songshi-88": [
      "脱脱等《宋史》卷八八·地理四",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷088"
    ],
    "songshi-89": [
      "脱脱等《宋史》卷八九·地理五",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷089"
    ],
    "songshi-90": [
      "脱脱等《宋史》卷九〇·地理六",
      "https://zh.wikisource.org/wiki/宋史_(維基文庫點校本)/卷090"
    ],
    "song-pingzhou-3": [
      "朱彧《萍洲可谈》卷三",
      "https://zh.wikisource.org/wiki/萍洲可談/卷三"
    ],
    "airizhai-5": [
      "《爱日斋丛抄》卷五",
      "https://zh.wikisource.org/wiki/愛日齋叢抄/5"
    ],
    "yuan-yuanshi-58": [
      "宋濂等《元史》卷五十八·地理志一（中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷058"
    ],
    "yuan-yuanshi-59": [
      "宋濂等《元史》卷五十九·地理志二（辽阳等处行中书省、河南江北等处行中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷059"
    ],
    "yuan-yuanshi-60": [
      "宋濂等《元史》卷六十·地理志三（陕西、四川、甘肃等处行中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷060"
    ],
    "yuan-yuanshi-62": [
      "宋濂等《元史》卷六十二·地理志五（江浙、江西等处行中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷062"
    ],
    "yuan-yuanshi-63": [
      "宋濂等《元史》卷六十三·地理志六（湖广等处行中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷063"
    ],
    "yuan-zhongyuan-yinyun-shuhou": [
      "周德清《中原音韵》后序·书中原音韵后（江讷庵撰，正统辛酉）",
      "https://zh.wikisource.org/wiki/中原音韻#書中原音韻後"
    ],
    "mingshi-40": [
      "张廷玉等《明史》卷四〇·地理一（京师、南京）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷40"
    ],
    "mingshi-41": [
      "张廷玉等《明史》卷四一·地理二（山东、山西）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷41"
    ],
    "mingshi-42": [
      "张廷玉等《明史》卷四二·地理三（河南、陕西）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷42"
    ],
    "mingshi-43": [
      "张廷玉等《明史》卷四三·地理四（四川、江西）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷43"
    ],
    "mingshi-44": [
      "张廷玉等《明史》卷四四·地理五（湖广、浙江）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷44"
    ],
    "mingshi-45": [
      "张廷玉等《明史》卷四五·地理六（福建、广东、广西）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷45"
    ],
    "mingshi-46": [
      "张廷玉等《明史》卷四六·地理七（云南、贵州）",
      "https://zh.wikisource.org/wiki/明史_(維基文庫點校本)/卷46"
    ],
    "ming-hongwuzhengyun-xu": [
      "宋濂《洪武正韵》原序",
      "https://zh.wikisource.org/wiki/洪武正韻_(維基文庫點校本)"
    ],
    "qingshigao-54": [
      "赵尔巽等《清史稿》卷五四·志二十九 地理一 直隶",
      "https://zh.wikisource.org/wiki/清史稿/卷54"
    ],
    "qingshigao-58": [
      "赵尔巽等《清史稿》卷五八·志三十三 地理五 江苏",
      "https://zh.wikisource.org/wiki/清史稿/卷58"
    ],
    "qingshigao-61": [
      "赵尔巽等《清史稿》卷六一·志三十六 地理八 山东",
      "https://zh.wikisource.org/wiki/清史稿/卷61"
    ],
    "qingshigao-62": [
      "赵尔巽等《清史稿》卷六二·志三十七 地理九 河南",
      "https://zh.wikisource.org/wiki/清史稿/卷62"
    ],
    "qingshigao-68": [
      "赵尔巽等《清史稿》卷六八·志四十三 地理十五 湖南",
      "https://zh.wikisource.org/wiki/清史稿/卷68"
    ],
    "qingshigao-dilizhi-xu": [
      "赵尔巽等《清史稿·地理志序》",
      "https://zh.wikisource.org/wiki/清史稿/地理志序"
    ],
    "qingshigao-59": [
      "赵尔巽等《清史稿》卷五九·志三十四 地理六 安徽",
      "https://zh.wikisource.org/wiki/清史稿/卷59"
    ],
    "qingshigao-60": [
      "赵尔巽等《清史稿》卷六〇·志三十五 地理七 山西",
      "https://zh.wikisource.org/wiki/清史稿/卷60"
    ],
    "qingshigao-63": [
      "赵尔巽等《清史稿》卷六三·志三十八 地理十 陕西",
      "https://zh.wikisource.org/wiki/清史稿/卷63"
    ],
    "qingshigao-64": [
      "赵尔巽等《清史稿》卷六四·志三十九 地理十一 甘肃",
      "https://zh.wikisource.org/wiki/清史稿/卷64"
    ],
    "qingshigao-65": [
      "赵尔巽等《清史稿》卷六五·志四十 地理十二 浙江",
      "https://zh.wikisource.org/wiki/清史稿/卷65"
    ],
    "qingshigao-66": [
      "赵尔巽等《清史稿》卷六六·志四十一 地理十三 江西",
      "https://zh.wikisource.org/wiki/清史稿/卷66"
    ],
    "qingshigao-67": [
      "赵尔巽等《清史稿》卷六七·志四十二 地理十四 湖北",
      "https://zh.wikisource.org/wiki/清史稿/卷67"
    ],
    "qingshigao-69": [
      "赵尔巽等《清史稿》卷六九·志四十四 地理十六 四川",
      "https://zh.wikisource.org/wiki/清史稿/卷69"
    ],
    "qingshigao-73": [
      "赵尔巽等《清史稿》卷七三·志四十八 地理二十 广西",
      "https://zh.wikisource.org/wiki/清史稿/卷73"
    ],
    "qingshigao-74": [
      "赵尔巽等《清史稿》卷七四·志四十九 地理二十一 云南",
      "https://zh.wikisource.org/wiki/清史稿/卷74"
    ],
    "qingshigao-75": [
      "赵尔巽等《清史稿》卷七五·志五十 地理二十二 贵州",
      "https://zh.wikisource.org/wiki/清史稿/卷75"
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
          "dialectName": "陈魏宋楚方言",
          "dialectNameBasis": "《方言》卷八「虎，陈魏宋楚之间或谓之李父」",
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
          "dialectName": "江淮南楚方言",
          "dialectNameBasis": "《方言》卷八「江淮南楚之间谓之李耳」；横跨楚与南楚两区",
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
          "dialectName": "秦晋语",
          "dialectNameBasis": "《方言》卷一径称「秦晋语」，学界汉代方言区划亦列秦晋区",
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
          "dialectName": "东齐海岱方言",
          "dialectNameBasis": "《方言》卷一郭注「岱，太山」；学界称东齐海岱方言区",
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
          "dialectName": "赵魏方言",
          "dialectNameBasis": "《方言》屡以「赵魏之间」为区；学界称赵魏方言区",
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
          "dialectName": "梁益方言",
          "dialectNameBasis": "《方言》屡以「梁益之间」单列为区；学界归入秦晋大区",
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
          "dialectName": "吴扬方言",
          "dialectNameBasis": "《方言》卷五「吴扬之间谓之鬲」；学界通称吴越方言区",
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
          "dialectName": "南楚方言",
          "dialectNameBasis": "《方言》卷一郭注「湘，水名，今在零陵」；学界称南楚方言区",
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
          "dialectName": "中夏语",
          "dialectNameBasis": "《方言》卷十径称「中夏语」；学界十二区方案未单列中夏",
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
          "dialectName": "南楚方言（湘潭）",
          "dialectNameBasis": "《方言》卷十作「湘潭之原荆之南鄙」；学界列其为南楚区次方言",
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
          "dialectName": "宋鲁语",
          "dialectNameBasis": "《方言》卷一直称「宋鲁语」；学界则把宋、鲁分属两个方言区",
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
          "dialectName": "齐鲁方言",
          "dialectNameBasis": "《方言》以「齐鲁之间」为区；学界称齐鲁方言区",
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
          "dialectName": "燕齐方言",
          "dialectNameBasis": "青、幽是刺史部名；《方言》屡以「燕齊之間」为区，地理相当，据此推断",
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
          "dialectName": "荆扬方言",
          "dialectNameBasis": "《方言》卷二「荆扬之间凡言广大者谓之恒慨」；学界无此区名",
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
          "dialectName": "秦陇方言",
          "dialectNameBasis": "凉州是刺史部名；《方言》卷六、卷八以「秦隴」为区，据此推断",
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
          "dialectName": "关西方言",
          "dialectNameBasis": "《方言》卷一「自關而西秦晉之故都曰妍」、卷六「自關而西曰𡩡」，三辅在自关而西之内",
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
          "dialectName": "关东方言",
          "dialectNameBasis": "《方言》以「自关而东」与关西对举；学界不设关东区",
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
          "dialectName": "韩郑方言",
          "dialectNameBasis": "《说文》卷十「憮」条以「韓鄭曰憮」标方音",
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
        },
        {
          "id": "donghan-guanzhong",
          "kind": "region",
          "name": "司隶·关东",
          "original": "司隸·關東",
          "dialectName": "关东方言",
          "dialectNameBasis": "《说文》五次以「關東」标方音，如卷二「關東曰逆」",
          "coordinates": [
            [
              33.9099,
              111.6045
            ],
            [
              33.9679,
              110.9837
            ],
            [
              34.5235,
              110.0432
            ],
            [
              36.7311,
              110.6057
            ],
            [
              36.8274,
              111.7234
            ],
            [
              36.161,
              114.3746
            ],
            [
              36.0339,
              114.4138
            ],
            [
              35.9019,
              114.4485
            ],
            [
              34.7143,
              113.9981
            ],
            [
              34.4546,
              113.723
            ],
            [
              34.1578,
              112.7991
            ],
            [
              34.0596,
              112.4235
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-109",
            "shuowen-2",
            "shuowen-6",
            "shiming-1"
          ],
          "basis": "以《续汉书·郡国志》司隶校尉部所领河南尹、河内郡、河东郡、弘农郡四郡为代理，取今河南省三门峡、洛阳、济源、焦作、郑州（除登封）、新乡与安阳、鹤壁大部，山西省运城、临汾，晋城沁水、阳城，晋中灵石，陕西省渭南华阴。证据 A 级：《说文解字》卷二辵部「逆：迎也。从辵屰声。关东曰逆，关西曰迎」、卷六木部「槌：关东谓之槌，关西谓之㭙」，《释名》卷一「天，豫司兖冀以舌腹言之」。缺口：「关东」在《说文》中是泛称而非政区名，实际关东范围应更宽（含兖、豫、冀），本区仅以司隶关东四郡作代理；华阴市（今弘农郡华阴县）因现代县域与灵宝不相邻而成为飞地。"
        },
        {
          "id": "donghan-sanfu",
          "kind": "region",
          "name": "关西·三辅",
          "original": "關西·三輔",
          "dialectName": "关西方言",
          "dialectNameBasis": "《说文》四次以「關西」标方音，与「關東」成对",
          "coordinates": [
            [
              33.3776,
              109.0641
            ],
            [
              33.9889,
              106.7542
            ],
            [
              34.871,
              106.7634
            ],
            [
              35.1343,
              107.8613
            ],
            [
              35.3796,
              109.1931
            ],
            [
              35.5743,
              110.3808
            ],
            [
              33.407,
              110.7518
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-109",
            "shuowen-2",
            "shuowen-5",
            "shuowen-6"
          ],
          "basis": "以《续汉书·郡国志》司隶校尉部所领京兆尹、左冯翊、右扶风为代理，取今陕西省西安、咸阳、宝鸡、铜川、渭南（除华阴）、商洛。证据 A 级：《说文解字》卷五竹部「篇：书也。一曰关西谓榜曰篇」、卷六木部「栚：槌之横者也。关西谓之㯢」，与「关东」诸条对举；卷二辵部「逆：关东曰逆，关西曰迎」同证关东／关西对立。缺口：三辅与凉州（陇西、汉阳）在《说文》中同属「关西／秦」范围，二者界线只能以政区硬切，与实际方言界线不重合。"
        },
        {
          "id": "donghan-yuzhou",
          "kind": "region",
          "name": "豫州",
          "original": "豫州",
          "dialectName": "豫方言",
          "dialectNameBasis": "《释名》把「豫」与司、兖、冀并列为同一发音类型",
          "coordinates": [
            [
              31.6425,
              114.8471
            ],
            [
              32.048,
              113.9564
            ],
            [
              32.864,
              113.4139
            ],
            [
              33.8887,
              112.8841
            ],
            [
              34.414,
              113.0287
            ],
            [
              35.6106,
              117.0194
            ],
            [
              35.6349,
              117.3336
            ],
            [
              34.8668,
              117.5969
            ],
            [
              34.5819,
              117.6261
            ],
            [
              33.7221,
              117.1458
            ],
            [
              32.6586,
              116.2536
            ],
            [
              31.7627,
              115.3626
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-110",
            "shuowen-3",
            "shuowen-5",
            "shuowen-6",
            "shiming-1"
          ],
          "basis": "以《续汉书·郡国志》豫州刺史部所领颍川郡、汝南郡、梁国、沛国、陈国、鲁国六郡国为代理，取今河南省许昌、漯河、周口、商丘、驻马店、信阳，安徽省亳州、淮北、阜阳，山东省枣庄，以及平顶山大部、济宁曲阜邹城泗水、宿州埇桥萧县砀山、郑州登封。证据 A 级：《说文解字》卷三又部「叔：拾也……汝南名收芌为叔」、卷五竹部「䈰：陈留谓饭帚曰䈰」，《释名》卷一「天，豫司兖冀以舌腹言之」把豫州与司隶、兖州、冀州并列为同一发音类型。缺口：陈留在《后汉书》属兖州，而《说文》「陈留」与「宋魏」连称，两说并存；鲁国（枣庄、曲阜、邹城、泗水）在政区上被兖州、徐州包围，成为飞地。"
        },
        {
          "id": "donghan-yanji",
          "kind": "region",
          "name": "兖州·冀州",
          "original": "兗州·冀州",
          "dialectName": "兖冀方言",
          "dialectNameBasis": "《释名》两以「兗冀」标语音，《说文》作「沇冀」",
          "coordinates": [
            [
              34.3832,
              114.1484
            ],
            [
              36.5882,
              113.7331
            ],
            [
              37.8411,
              113.7576
            ],
            [
              38.4004,
              113.8614
            ],
            [
              38.8866,
              114.1519
            ],
            [
              39.3598,
              114.7173
            ],
            [
              39.3759,
              117.6502
            ],
            [
              35.7404,
              118.0241
            ],
            [
              35.2449,
              117.9381
            ],
            [
              34.8856,
              116.9743
            ],
            [
              34.7347,
              116.1098
            ],
            [
              34.4362,
              114.4902
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-111",
            "houhanshu-110",
            "shiming-1",
            "shiming-7",
            "shuowen-6",
            "shuowen-3"
          ],
          "basis": "以《续汉书·郡国志》兖州刺史部（陈留、东郡、东平国、任城国、泰山郡、济北国、山阳郡、济阴郡）与冀州刺史部（魏郡、巨鹿郡、常山国、中山国、安平国、河间国、清河国、赵国、勃海郡）为代理，取今河南省开封、濮阳，山东省聊城、菏泽、泰安，河北省邯郸、邢台、石家庄、衡水、沧州、保定与廊坊大部，天津大部，以及新乡延津封丘长垣、安阳滑县内黄、鹤壁浚县、济宁八县区、临沂费县平邑蒙阴、济南平阴长清莱芜钢城、阳泉平定。证据 A 级：《释名》卷一「天，豫司兖冀以舌腹言之」「风，兖豫司冀横口合唇言之」，与「青徐以舌头言之」构成东汉最清楚的二分格局。缺口：《说文》另以「宋魏」为一组（卷六「㭉：两刃臿也……宋魏曰㭉也」），与《释名》的兖冀分组不完全重合，两套分组并列保留。本条替换原「兗冀」（范围待考）记录，并入其《释名》证据：《释名》歌「人聲曰歌歌柯也所歌之言是其質也以聲吟詠有上下如草木之有柯葉也故兗冀言歌聲如柯也」；《释名》車枕「齊人謂車枕以前曰縮言局縮也兗冀曰育御者坐中執御育育然也」。「故兗冀言歌聲如柯也」是《释名》第三条以语音区分地域的记录（另两条为释天的「天」「風」）。"
        },
        {
          "id": "donghan-qingzhou",
          "kind": "region",
          "name": "青州·齐",
          "original": "靑州·齊",
          "dialectName": "东齐方言",
          "dialectNameBasis": "《说文》三次以「東齊」标方音，卷三、卷八、卷十三",
          "coordinates": [
            [
              36.1285,
              118.1915
            ],
            [
              36.5795,
              116.9652
            ],
            [
              37.0103,
              116.0255
            ],
            [
              37.2374,
              116.0784
            ],
            [
              37.4343,
              116.3763
            ],
            [
              37.6806,
              116.7996
            ],
            [
              37.9693,
              117.8034
            ],
            [
              37.9719,
              118.602
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              36.0652,
              120.36
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-4",
            "shuowen-6",
            "shuowen-8",
            "shuowen-11",
            "shuowen-12",
            "shuowen-13",
            "shiming-4"
          ],
          "basis": "以《续汉书·郡国志》青州刺史部所领齐国、济南国、平原郡、乐安国、北海国、东莱郡为代理，取今山东省淄博、东营、滨州、烟台、威海、德州、济南（除平阴、长清、莱芜、钢城）、潍坊（除诸城）、青岛（除黄岛）。证据 A 级：《说文解字》齐地音注密度最高——卷四肉部「脙：齐人谓臞脙也」、卷十一雨部「霣：雨也。齐人谓雷为霣」、卷十二「𠃉：玄鸟也。齐鲁谓之𠃉」、卷十三糸部「绫：东齐谓布帛之细曰绫」、卷八人部「倩：东齐壻谓之倩」，《释名》卷四「豉，嗜也……故齐人谓豉声如嗜也」。缺口：泰山郡在《后汉书》属兖州，但泰山以南在《说文》语料中常与齐连称，政区切分与语料不完全吻合。"
        },
        {
          "id": "donghan-xu",
          "kind": "region",
          "name": "徐州",
          "original": "徐州",
          "dialectName": "东楚方言",
          "dialectNameBasis": "《说文》卷十二、卷十三两次以「東楚」标方音",
          "coordinates": [
            [
              32.0364,
              120.2647
            ],
            [
              32.3861,
              119.19
            ],
            [
              33.6864,
              117.5301
            ],
            [
              34.6917,
              116.6035
            ],
            [
              35.9092,
              118.5957
            ],
            [
              36.0057,
              119.405
            ],
            [
              35.8577,
              119.8776
            ],
            [
              31.8568,
              121.6991
            ],
            [
              31.9561,
              120.8986
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-111",
            "shiming-1",
            "shuowen-3"
          ],
          "basis": "以《续汉书·郡国志》徐州刺史部所领东海郡、琅邪国、彭城国、广陵郡、下邳国为代理，取今江苏省徐州、连云港、宿迁、淮安、盐城、扬州、泰州、南通，山东省日照、临沂（除费县、平邑、蒙阴），青岛黄岛、潍坊诸城，安徽省宿州泗县灵璧、滁州天长。证据 A 级：《释名》卷一「天……青徐以舌头言之」「风……青徐言风，踧口开唇推气言之」——「舌头／舌腹」「踧口开唇／横口合唇」是东汉文献中唯一给出明确发音方法差异的一组对立。缺口：《释名》以「青徐」连称，本区依《后汉书》政区与青州拆开，连称事实需在图层上另行标注。"
        },
        {
          "id": "donghan-liangzhou",
          "kind": "region",
          "name": "凉州",
          "original": "涼州",
          "dialectName": "凉州方言",
          "dialectNameBasis": "《说文》卷三以「涼州」标方音，全书仅此一条",
          "coordinates": [
            [
              33.2801,
              105.6263
            ],
            [
              33.2867,
              105.1253
            ],
            [
              35.4227,
              102.076
            ],
            [
              40.3609,
              94.1216
            ],
            [
              40.726,
              95.7712
            ],
            [
              40.3726,
              99.1732
            ],
            [
              39.18,
              106.6494
            ],
            [
              36.0015,
              108.2979
            ],
            [
              35.4058,
              108.3624
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-113",
            "shuowen-3"
          ],
          "basis": "以《续汉书·郡国志》凉州刺史部所领陇西、汉阳、武都、金城、安定、北地、武威、张掖、酒泉、敦煌十郡为代理（张掖属国、张掖居延属国无现代县级对应），取今甘肃省兰州、天水、定西、临夏、甘南、平凉、庆阳、白银、武威、金昌、张掖、酒泉、嘉峪关、陇南（除文县），宁夏银川、吴忠、石嘴山、固原、中卫，青海西宁、海东、海北、海南、黄南。证据 A 级：《说文解字》卷三食部「𩱷：凉州谓鬻为𩱸。从𩰲𥽘声」，以州名直接给出地域音注，是《说文》地域音注中最明确的一条。缺口：《说文》仅此一条，州内部分布无据；张掖居延属国（今内蒙古额济纳、阿拉善一带）现代县级单元缺失，无法表示。"
        },
        {
          "id": "donghan-yizhou-region",
          "kind": "region",
          "name": "益州",
          "original": "益州",
          "dialectName": "巴蜀方言",
          "dialectNameBasis": "《说文》四条以「益州」标方音，避政区名改取「巴蜀」",
          "coordinates": [
            [
              21.7336,
              101.4516
            ],
            [
              22.2907,
              99.4681
            ],
            [
              24.0353,
              97.8055
            ],
            [
              32.0519,
              99.7706
            ],
            [
              33.3126,
              103.9252
            ],
            [
              33.6096,
              106.9516
            ],
            [
              32.8622,
              110.7244
            ],
            [
              24.4777,
              108.5369
            ],
            [
              23.5372,
              107.5664
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-113",
            "shuowen-4"
          ],
          "basis": "以《续汉书·郡国志》益州刺史部所领汉中、巴、广汉、蜀、犍为、牂牁、越巂、益州、永昌九郡及广汉、蜀郡、犍为三属国为代理，取今四川省（阿坝、甘孜仅取汉代设治部分）、重庆市（除巫山、酉阳、秀山）、云南省全省、贵州省大部、陕西省汉中安康、广西百色河池，以及湖北十堰西部、神农架、甘肃陇南文县、贵州铜仁东部。证据 A 级：《说文解字》卷四目部「矔：目多精也。从目瞿声。益州谓瞋目曰矔」、同卷肉部「䑋：益州鄙言人盛，讳其肥谓之䑋」，两条均以「益州」为地域标签。缺口：益州南部（牂牁、越巂、益州、永昌）在《说文》中无语料；阿坝、甘孜北部为羌夷地未纳入；汉中在《说文》语料中与巴蜀同俗而政区属益州。"
        },
        {
          "id": "donghan-jing-jianghan",
          "kind": "region",
          "name": "荆州·江汉",
          "original": "荊州·江漢",
          "dialectName": "楚方言",
          "dialectNameBasis": "《说文》十余次以「楚」标方音，如卷五「楚人謂虎爲烏䖘」",
          "coordinates": [
            [
              29.4927,
              112.6374
            ],
            [
              30.1718,
              110.702
            ],
            [
              31.1174,
              109.897
            ],
            [
              33.4845,
              111.4267
            ],
            [
              33.7439,
              112.7268
            ],
            [
              33.5457,
              113.3368
            ],
            [
              30.8685,
              115.7612
            ],
            [
              29.9946,
              115.9298
            ],
            [
              29.5544,
              114.6033
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-3",
            "shuowen-4",
            "shuowen-5",
            "shuowen-7"
          ],
          "basis": "以《续汉书·郡国志》荆州刺史部江北三郡（南阳郡、南郡、江夏郡）为代理，取今河南省南阳，湖北省襄阳、随州、宜昌、荆门、武汉、鄂州、黄冈、黄石、孝感、天门、潜江、仙桃、荆州（除公安）、咸宁（除通城、崇阳），以及平顶山叶县鲁山、十堰丹江口、岳阳华容、重庆巫山。证据 A 级：《说文解字》卷四目部「瞯：戴目也。从目閒声。江淮之间谓眄曰瞯」、卷三又部「𢍉：楚人谓卜问吉凶曰𢍉」、卷五食部「飵：楚人相谒食麦曰飵」、卷七宀部「𡫽：楚人谓寐曰𡫽」。缺口：「江淮之间」在《说文》中是泛称，与荆州江北三郡不完全重合，本区仅取其交集；巫山县（今南郡巫县）因现代县域与秭归不相邻而成为飞地。"
        },
        {
          "id": "donghan-jing-jiangxiang",
          "kind": "region",
          "name": "荆州·江湘",
          "original": "荊州·江湘",
          "dialectName": "南楚方言",
          "dialectNameBasis": "《说文》四次以「南楚」标方音，如卷四「南楚謂眄曰睇」",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1024,
              110.356
            ],
            [
              25.3025,
              110.0611
            ],
            [
              27.3306,
              108.9794
            ],
            [
              27.7236,
              108.7656
            ],
            [
              30.2352,
              108.8166
            ],
            [
              30.8201,
              110.2884
            ],
            [
              29.4593,
              114.0558
            ],
            [
              25.9831,
              113.8962
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-2",
            "shuowen-5",
            "shuowen-9"
          ],
          "basis": "以《续汉书·郡国志》荆州刺史部江南四郡（武陵郡、长沙郡、零陵郡、桂阳郡）为代理，取今湖南省全省（除岳阳华容），湖北省恩施、荆州公安、咸宁通城崇阳，重庆市酉阳、秀山，贵州省铜仁东部，广西桂林北部十一县区。证据 A 级：《说文解字》卷五虎部「䖘：楚人谓虎为乌䖘。从虎兔声」、卷二口部「咷：楚谓儿泣不止曰噭咷」、卷九鬼部「𩴪：鬼俗也。从鬼幾声。《淮南传》曰：吴人鬼，越人𩴪」。缺口：《说文》「楚」是泛称，未区分江汉与江湘，两区的方言差异程度并无文献直接支持；零陵郡南界与交州桂阳、苍梧的界线只能以政区切分。"
        },
        {
          "id": "donghan-yang-wu",
          "kind": "region",
          "name": "扬州·吴会",
          "original": "揚州·吳會",
          "dialectName": "吴方言",
          "dialectNameBasis": "《说文》六次以「吳」标方音，如卷五「吳人謂祭曰餽」",
          "coordinates": [
            [
              23.6751,
              117.4077
            ],
            [
              23.8491,
              117.1347
            ],
            [
              25.1343,
              116.126
            ],
            [
              30.0293,
              116.9937
            ],
            [
              32.0564,
              118.5588
            ],
            [
              32.3959,
              118.8362
            ],
            [
              32.1818,
              119.8337
            ],
            [
              31.5928,
              121.6095
            ],
            [
              30.6998,
              122.2735
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ],
            [
              25.5351,
              119.7542
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-4",
            "shuowen-5",
            "shuowen-9",
            "shuowen-13"
          ],
          "basis": "以《续汉书·郡国志》扬州刺史部之丹阳郡、吴郡、会稽郡为代理，取今江苏省南京、镇江、常州、无锡、苏州，上海市全市，浙江省全省，福建省全省，安徽省宣城、黄山、池州、马鞍山、芜湖（除无为）、铜陵（除枞阳）。证据 A 级：《说文解字》卷四目部「眮：吴楚谓瞋目、顾视曰眮」、卷五食部「餽：吴人谓祭曰餽」、卷十三糸部「緍：钓鱼𦅾也……吴人解衣相被，谓之緍」、卷九鬼部「吴人鬼，越人𩴪」。缺口：会稽以南（章安、瓯越）在《说文》中以「越人」标签出现，与「吴人」对举，是否另成一区无据；福建全域依谭其骧《中国历史地图集》系于会稽郡东冶、候官；舟山定海、普陀、岱山与泉州金门为海岛飞地。"
        },
        {
          "id": "donghan-yang-huainan",
          "kind": "region",
          "name": "扬州·淮南豫章",
          "original": "揚州·淮南豫章",
          "dialectName": "江淮方言",
          "dialectNameBasis": "《说文》三次以「江淮之間」标方音；豫章无东汉语料，此名属推断",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              32.2526,
              116.1814
            ],
            [
              32.7869,
              116.5722
            ],
            [
              33.2842,
              117.3396
            ],
            [
              33.1497,
              117.7776
            ],
            [
              32.4685,
              118.5215
            ],
            [
              28.3622,
              118.2661
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-4"
          ],
          "basis": "以《续汉书·郡国志》扬州刺史部之九江郡、庐江郡、豫章郡为代理，取今安徽省合肥、淮南、蚌埠、六安、安庆、滁州（除天长）、芜湖无为、铜陵枞阳，江西省全省。证据 B 级：《说文解字》只有卷四目部「瞯：江淮之间谓眄曰瞯」一条泛称可覆盖九江、庐江，豫章郡完全没有东汉文献语料，因此本区仅有政区代理。缺口：豫章是否应独立于淮南，《后汉书》政区同属扬州而地理上分隔，需更多材料才能裁决；马鞍山市和县（历阳，九江郡刺史治所）在现代县级单元中缺失，无法表示。"
        },
        {
          "id": "donghan-bingyou",
          "kind": "region",
          "name": "并州·幽州",
          "original": "并州·幽州",
          "dialectName": "燕代方言",
          "dialectNameBasis": "《说文》卷三「燕、代、東齊」并举；「燕代」为古籍常称",
          "coordinates": [
            [
              35.6229,
              108.9398
            ],
            [
              37.3784,
              107.7425
            ],
            [
              39.5338,
              106.6995
            ],
            [
              41.5227,
              106.409
            ],
            [
              43.6521,
              122.2672
            ],
            [
              42.2669,
              127.612
            ],
            [
              41.5764,
              127.8525
            ],
            [
              39.1803,
              122.6838
            ],
            [
              35.4647,
              112.8583
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-113",
            "shuowen-2",
            "shuowen-3",
            "shuowen-4",
            "shuowen-7"
          ],
          "basis": "以《续汉书·郡国志》并州刺史部（上党、太原、上郡、西河、五原、云中、定襄、雁门、朔方）与幽州刺史部（涿郡、广阳郡、代郡、上谷、渔阳、右北平、辽西、辽东、玄菟、辽东属国）为代理，取今山西省（除运城、临汾、沁水、阳城、灵石、平定），河北省张家口、承德、唐山、秦皇岛，北京市全市，内蒙古中西部，辽宁省全省，吉林省通化、白山，陕西省榆林、延安，以及保定涿州高碑店定兴涞水、廊坊北部、天津蓟州武清宝坻。证据 A 级：《说文解字》卷三言部「訦：燕、代、东齐谓信訦」、卷四肉部「腒：北方谓鸟腊曰腒」、卷七穴部「𥥊：北方谓地空，因以为土穴」、卷四「癆：朝鲜谓药毒曰癆」、卷二口部「咺：朝鲜谓儿泣不止曰咺」，燕、代、北方、朝鲜四组标签互相吻合。缺口：乐浪郡（今朝鲜半岛北部）无现代县级对应；玄菟郡北部与夫余地未纳入；内蒙古赤峰、通辽北部及锡林郭勒、兴安为鲜卑、乌桓地，未纳入。"
        },
        {
          "id": "donghan-jiaozhou",
          "kind": "region",
          "name": "交州",
          "original": "交州",
          "dialectName": "南越方言",
          "dialectNameBasis": "《说文》《释名》无交州音注，据「南越」学界通称推断",
          "coordinates": [
            [
              20.4223,
              110.2414
            ],
            [
              22.0913,
              106.8297
            ],
            [
              23.1138,
              107.0701
            ],
            [
              25.7442,
              109.4983
            ],
            [
              25.8655,
              109.9969
            ],
            [
              25.1867,
              114.376
            ],
            [
              24.6787,
              116.1847
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.4367,
              117.0591
            ],
            [
              22.0059,
              115.8385
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-113",
            "houhanshu-118"
          ],
          "basis": "以《续汉书·郡国志》交州刺史部所领南海、苍梧、郁林、合浦四郡为代理，取今广东省全省、广西壮族自治区（除百色、河池及桂林北部十一县区）。证据 B 级：《说文解字》《释名》两部东汉核心语料中完全没有交州地域音注，本区仅有政区代理；刺史部为十三之数据《后汉书》卷一一八·百官五「外十二州，每州刺史一人……孝武帝初置刺史十三人」。缺口：交阯、九真、日南三郡（今越南中北部）无现代县级对应；海南岛依谭其骧《自汉至唐海南岛历史政治地理》考证两汉未设治，故未纳入。"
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
          "dialectName": "河北音",
          "dialectNameBasis": "颜之推以「河北」为次方言区并记其音",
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
          "dialectName": "江南音",
          "dialectNameBasis": "颜之推以「江南」为次方言区并记其音",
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
          "dialectName": "江东音",
          "dialectNameBasis": "郭璞《方言注》径称「今江東音」",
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
          "dialectName": "关西语",
          "dialectNameBasis": "郭璞《方言注》径称「今關西語」",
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
          "dialectName": "陇右方言",
          "dialectNameBasis": "郭璞《方言注》以「今隴右人」称其方言",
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
          "dialectName": "淮南方言",
          "dialectNameBasis": "汪启明九大方言区之一即「淮南方言区」",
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
          "dialectName": "吴楚方言",
          "dialectNameBasis": "《切韵》序以「吴楚」为方音分区，称其音「时伤轻浅」",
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
          "dialectName": "燕赵方言",
          "dialectNameBasis": "《切韵》序以「燕赵」为方音分区，称其音「多伤重浊」",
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
          "dialectName": "秦陇方言",
          "dialectNameBasis": "《切韵》序以「秦陇」为方音分区，称其「去声为入」",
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
          "dialectName": "梁益方言",
          "dialectNameBasis": "《切韵》序以「梁益」为方音分区，称其「平声似去」",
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
          "dialectName": "齐言",
          "dialectNameBasis": "颜之推《音辞》径称「齊言」",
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
          "dialectName": "北语",
          "dialectNameBasis": "葛洪《抱朴子·讥惑》径称「北語」",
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
          "dialectName": "秦语",
          "dialectNameBasis": "扬雄《方言》卷一径称「此秦語也」",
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
          "dialectName": "秦晋方言",
          "dialectNameBasis": "扬雄《方言》以「秦晉之間」为一方言区",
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
          "dialectName": "陈宋方言",
          "dialectNameBasis": "扬雄《方言》以「陳宋之間」为一方言区",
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
          "dialectName": "宋卫方言",
          "dialectNameBasis": "扬雄《方言》以「宋衞之間」为区，兖州即宋卫故地",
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
          "dialectName": "东齐方言",
          "dialectNameBasis": "扬雄《方言》屡以「東齊海岱之間」为一方言区",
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
          "dialectName": "吴扬方言",
          "dialectNameBasis": "扬雄《方言》以「吳揚之間」为一方言区",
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
          "dialectName": "荆楚方言",
          "dialectNameBasis": "汪启明分魏晋南北朝为九大方言区，其一即荆楚方言区",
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
          "dialectName": "北燕方言",
          "dialectNameBasis": "扬雄《方言》以「北燕朝鮮之間」为一方言区",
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
          "dialectName": "海岱方言",
          "dialectNameBasis": "扬雄《方言》以「海岱之間」为一方言区",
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
          "dialectName": "燕代方言",
          "dialectNameBasis": "扬雄《方言》以「燕代朝鮮洌水之間」为一方言区",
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
          "dialectName": "蜀语",
          "dialectNameBasis": "葛洪《抱朴子·道意》径称「蜀語」",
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
          "dialectName": "南越方言",
          "dialectNameBasis": "汪启明九大方言区之一即「南越方言区」",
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
        },
        {
          "id": "nanbei-jinling",
          "kind": "region",
          "name": "金陵（扬州）",
          "original": "金陵（揚州）",
          "dialectName": "金陵音",
          "dialectNameBasis": "颜之推以「金陵」与「洛下」并列为正音之准",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "songshu-35",
            "songshu-37"
          ],
          "basis": "《颜氏家训·音辞》以「金陵」与「洛下」对举为南北两大标准音所在，可判 A 级。政区代理取《宋书·州郡志》南朝宋扬州（治建康）所辖丹阳、宣城、吴、吴兴、会稽、东阳、新安、临海、永嘉诸郡，映射为今南京、苏州、上海、马鞍山、宣城、芜湖、黄山、杭州、嘉兴、湖州、绍兴、宁波、金华、衢州、台州、温州、丽水，共 143 县。已知缺口：颜之推只给出「标准音」定位，未给出金陵音的具体音系特征；舟山群岛为海岛飞地未入模；与已发布 weijin-jiangnan（流域方位示意）重合 51.0%，两者建模方式不同，未按重合规则跳过。",
          "coordinates": [
            [
              27.3988,
              120.4421
            ],
            [
              27.6274,
              119.1454
            ],
            [
              29.8687,
              117.588
            ],
            [
              31.2452,
              117.7918
            ],
            [
              32.3959,
              118.8362
            ],
            [
              31.5928,
              121.6095
            ],
            [
              31.0885,
              121.7442
            ],
            [
              29.8656,
              121.8824
            ],
            [
              29.3807,
              121.8456
            ],
            [
              28.3918,
              121.4231
            ],
            [
              27.9086,
              121.0465
            ]
          ]
        },
        {
          "id": "nanbei-luoxia",
          "kind": "region",
          "name": "洛下（司州）",
          "original": "洛下（司州）",
          "dialectName": "洛下音",
          "dialectNameBasis": "颜之推以「洛下」与「金陵」并列为正音之准",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "weishu-106a"
          ],
          "basis": "《颜氏家训·音辞》以「洛下」与「金陵」对举为南北两大标准音，又记「北人之音，多以举、莒为矩」，可判 A 级。政区代理取《魏书·地形志》河南、河内、弘农、河东诸郡，映射为今洛阳、焦作、济源、三门峡、运城，共 44 县。已知缺口：《魏书·地形志》司州治邺城而非洛阳，与「洛下」存在错位，落地时须标注；与已发布 weijin-beitu（北土通称）重合 50.6%，北土为跨地域通称，不构成重复。",
          "coordinates": [
            [
              33.9099,
              111.6045
            ],
            [
              33.9679,
              110.9837
            ],
            [
              34.8872,
              110.4761
            ],
            [
              35.6254,
              110.6953
            ],
            [
              35.6255,
              111.1606
            ],
            [
              35.3137,
              113.3547
            ],
            [
              35.2947,
              113.3613
            ],
            [
              35.0488,
              113.3931
            ],
            [
              34.0596,
              112.4235
            ]
          ]
        },
        {
          "id": "nanbei-yingzhou",
          "kind": "region",
          "name": "郢州·江淮",
          "original": "郢州·江淮",
          "dialectName": "楚郢方言",
          "dialectNameBasis": "扬雄《方言》以「楚郢」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "songshu-36",
            "songshu-37"
          ],
          "basis": "《颜氏家训·音辞》记梁世一侯以「郢州」为「永州」之讹（影母／以母混同），直接指向郢州一带的读音，可判 A 级。政区代理取《宋书·州郡志》郢州所辖江夏、竟陵、随、武陵、天门、巴陵、武昌、西阳诸郡，映射为今武汉、黄石、鄂州、黄冈、咸宁、随州、天门、潜江、仙桃、荆门京山与钟祥，及常德、张家界、岳阳，共 68 县。已知缺口：仅一条音注，且系于侯景之乱，时间落在梁末；武陵、天门二郡隔洞庭湖与主体不连通，形成 13 县、27736.8 km² 的飞地，须在图上标注为同一政区代理的两块。",
          "coordinates": [
            [
              28.7034,
              112.7906
            ],
            [
              28.9142,
              111.2577
            ],
            [
              29.1221,
              110.4558
            ],
            [
              29.5643,
              110.1761
            ],
            [
              31.9499,
              113.2449
            ],
            [
              31.214,
              115.0775
            ],
            [
              30.8685,
              115.7612
            ],
            [
              29.9946,
              115.9298
            ],
            [
              28.7588,
              113.7084
            ]
          ]
        },
        {
          "id": "nanbei-jiangling",
          "kind": "region",
          "name": "荆州·江陵",
          "original": "荊州·江陵",
          "dialectName": "江陵音",
          "dialectNameBasis": "颜之推《音辞》记江陵一地之音",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "songshu-36",
            "songshu-37"
          ],
          "basis": "《颜氏家训·音辞》「岐山当音为奇，江南皆呼为神祇之祇。江陵陷没，此音被于关中」，把江陵与江南音绑定并记其向关中的扩散，可判 A 级。政区代理取《宋书·州郡志》荆州所辖南郡、襄阳、南阳、顺阳、新野、竟陵、沅陵、武陵、天门、长沙、衡阳、湘东、零陵、桂阳、邵陵诸郡，映射为今荆州、宜昌、襄阳、南阳、荆门东宝／掇刀／沙洋，及长沙、株洲、湘潭、衡阳、邵阳、娄底、永州、郴州、怀化、湘西、益阳，共 146 县。已知缺口：荆州地域辽阔，颜之推只给出江陵一点，无法据此推断区内差异。",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1971,
              111.2399
            ],
            [
              26.2117,
              109.7321
            ],
            [
              27.2311,
              109.1569
            ],
            [
              29.2217,
              109.5042
            ],
            [
              33.4845,
              111.4267
            ],
            [
              33.469,
              112.3833
            ],
            [
              33.2971,
              113.0048
            ],
            [
              32.4921,
              113.4218
            ],
            [
              25.9831,
              113.8962
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ]
        },
        {
          "id": "nanbei-ye",
          "kind": "region",
          "name": "邺（相州）",
          "original": "鄴（相州）",
          "dialectName": "赵魏方言",
          "dialectNameBasis": "扬雄《方言》以「趙魏之間」为区，邺即赵魏故地",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "weishu-106a"
          ],
          "basis": "《颜氏家训·音辞》「至邺已来，唯见崔子约、崔瞻叔侄，李祖仁、李蔚兄弟，颇事言词，少为切正」，直接以邺为地域单元评述语音正讹，可判 A 级。政区代理取《魏书·地形志》相州所辖魏郡、阳平、广平、汲郡、顿丘，映射为今邯郸、安阳、新乡、濮阳、聊城，共 53 县。已知缺口：此条记的是「少为切正」，是负面评价而非特征描写；与已发布 weijin-hebei（流域方位示意）重合 68.4%，已越过 60% 阈值，但两者一为政区代理、一为方位示意且证据不同，本次未按重合规则跳过，需复核。",
          "coordinates": [
            [
              35.0237,
              113.9445
            ],
            [
              35.1973,
              113.6395
            ],
            [
              36.5882,
              113.7331
            ],
            [
              36.7418,
              114.0454
            ],
            [
              36.8661,
              114.8588
            ],
            [
              36.8331,
              116.2454
            ],
            [
              36.3223,
              116.2837
            ],
            [
              35.9572,
              115.861
            ],
            [
              35.2121,
              114.7569
            ],
            [
              35.0339,
              114.4781
            ]
          ]
        },
        {
          "id": "nanbei-youying",
          "kind": "region",
          "name": "幽州·营州",
          "original": "幽州·營州",
          "dialectName": "北燕朝鲜方言",
          "dialectNameBasis": "扬雄《方言》以「北燕朝鮮之間」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "weishu-106a",
            "weishu-106b"
          ],
          "basis": "政区代理取《魏书·地形志》幽州（范阳、燕、北平、上谷、广宁、代、辽西）与营州（昌黎、辽东、乐浪、玄菟、带方），映射为今北京、天津、张家口、承德、唐山、秦皇岛、廊坊、朝阳、锦州、阜新、葫芦岛，共 117 县。证据 B 级：本次核实的南北朝文献中无幽、营方言材料，仅有政区代理。已知缺口：东北边地为汉语与鲜卑语接触带；乐浪、玄菟、带方在今朝鲜半岛，无现代县级单元，未入；CHGIS 在 317–589 窗口内覆盖稀疏（117 县中 114 县无活跃点），属本地交叉校验的已知局限，不据此增删县。",
          "coordinates": [
            [
              38.6611,
              116.5781
            ],
            [
              39.8736,
              114.6991
            ],
            [
              40.132,
              114.3795
            ],
            [
              41.1197,
              114.1408
            ],
            [
              41.7751,
              114.5925
            ],
            [
              42.5152,
              122.4607
            ],
            [
              41.7901,
              122.2476
            ],
            [
              40.7323,
              120.8978
            ],
            [
              39.3379,
              118.9393
            ],
            [
              38.9096,
              117.5888
            ]
          ]
        },
        {
          "id": "nanbei-bingzhou",
          "kind": "region",
          "name": "并州",
          "original": "并州",
          "dialectName": "晋赵方言",
          "dialectNameBasis": "扬雄《方言》以「晉趙之間」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "weishu-106a"
          ],
          "basis": "政区代理取《魏书·地形志》并州所辖太原、上党、雁门、西河、乐平、新兴诸郡，映射为今太原、晋中、阳泉、长治、晋城、忻州、吕梁、朔州，共 77 县。证据 B 级：本次核实的南北朝文献中无并州方言材料，仅有政区代理。已知缺口：并州在北朝为鲜卑与汉人杂居重镇，无直接文献可依；全域 100% 落在已发布 weijin-beitu（北土通称）之内，但北土是跨地域通称而非政区代理，不构成重复，需复核。",
          "coordinates": [
            [
              35.421,
              112.347
            ],
            [
              37.0285,
              110.7391
            ],
            [
              37.9537,
              110.8898
            ],
            [
              38.8802,
              111.1294
            ],
            [
              39.1988,
              111.347
            ],
            [
              40.0001,
              112.4077
            ],
            [
              39.7849,
              113.0954
            ],
            [
              39.198,
              113.5875
            ],
            [
              37.8411,
              113.7576
            ],
            [
              36.2147,
              113.5188
            ],
            [
              35.6832,
              113.3311
            ],
            [
              35.4647,
              112.8583
            ]
          ]
        },
        {
          "id": "nanbei-liang-qin",
          "kind": "region",
          "name": "凉州·秦州",
          "original": "涼州·秦州",
          "dialectName": "秦陇方言",
          "dialectNameBasis": "陆法言《切韵》序以「秦隴」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "weishu-106b"
          ],
          "basis": "政区代理取《魏书·地形志》凉州（武威、张掖、酒泉、敦煌、金城、西平）与秦州（天水、略阳、陇西、南安、武都），映射为今武威、张掖、酒泉、嘉峪关、金昌、兰州、白银、定西、天水、陇南、平凉、临夏、西宁、海东，共 80 县。证据 B 级：本次核实的南北朝文献中无凉、秦方言材料，仅有政区代理。已知缺口：河西与陇右的方言分布无文献可依；与已发布 weijin-guanzhong 仅重合 0.9%，两者不冲突；嘉峪关市在模型中无区县单元，酒泉、临夏、白银三市缺部分区县，其未被区县覆盖的市域余块（合计约 9.0 万 km²）按工具 dedupe 后的残差单元保留，否则河西会出现大块空洞。",
          "coordinates": [
            [
              32.9422,
              104.7737
            ],
            [
              40.3609,
              94.1216
            ],
            [
              40.726,
              95.7712
            ],
            [
              40.3726,
              99.1732
            ],
            [
              38.8284,
              103.1836
            ],
            [
              35.348,
              107.4313
            ],
            [
              35.0683,
              107.3987
            ],
            [
              33.9021,
              106.3886
            ],
            [
              33.2801,
              105.6263
            ]
          ]
        },
        {
          "id": "nanbei-liang-yi",
          "kind": "region",
          "name": "梁州·益州",
          "original": "梁州·益州",
          "dialectName": "梁益方言",
          "dialectNameBasis": "陆法言《切韵》序以「梁益」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "songshu-37",
            "songshu-38",
            "weishu-106b"
          ],
          "basis": "政区代理取《宋书·州郡志》梁州（汉中、梓潼、巴西、巴、巴东、涪陵、广汉）与益州（蜀、犍为、汶山、越巂、牂牁、益州、永昌），参《魏书·地形志》益州、南岐州、东益州，映射为今汉中、成都、德阳、绵阳、广元、巴中、达州、南充、遂宁、资阳、内江、自贡、泸州、宜宾、乐山、眉山、雅安、凉山、阿坝茂县／汶川／理县及重庆，共 193 县。证据 B 级：本次核实的南北朝文献中无蜀地方言材料，仅有政区代理。已知缺口：蜀地为南北政权拉锯区，政区归属本身不稳定；益州郡、永昌郡在今云南、牂牁在今贵州北部，未入；成都市在模型中缺温江区，其未被区县覆盖的市域余块（340.9 km²）按残差单元保留。",
          "coordinates": [
            [
              26.5699,
              102.7339
            ],
            [
              26.5863,
              102.2512
            ],
            [
              27.6017,
              101.4596
            ],
            [
              28.355,
              100.9467
            ],
            [
              31.5757,
              103.0127
            ],
            [
              32.443,
              104.3956
            ],
            [
              33.3777,
              106.1513
            ],
            [
              33.6096,
              106.9516
            ],
            [
              33.5447,
              107.9192
            ],
            [
              31.1174,
              109.897
            ],
            [
              28.4935,
              109.0123
            ]
          ]
        },
        {
          "id": "nanbei-qing-xu-yan",
          "kind": "region",
          "name": "青州·徐州·兖州",
          "original": "靑州·徐州·兗州",
          "dialectName": "青徐方言",
          "dialectNameBasis": "扬雄《方言》以「青徐之間」为一方言区",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "songshu-35",
            "songshu-38"
          ],
          "basis": "政区代理取《宋书·州郡志》青州（东阳、齐、北海、东莱、乐安）、徐州（彭城、下邳、东海、琅邪）与兖州（瑕丘、鲁、泰山、济北、东平、任城），映射为今济南、青岛、淄博、枣庄、东营、烟台、潍坊、济宁、泰安、威海、日照、临沂、德州、菏泽巨野／郓城、徐州、连云港、宿迁、宿州、淮北，共 144 县。证据 B 级：本次核实的南北朝文献中无此区方言材料，仅有政区代理。已知缺口：南朝宋之青、徐、兖多为侨置州郡，侨民与土著比例无法从政区判断，是本期最不稳的一区；广陵郡属南兖州，未入本条（故不含扬州、泰州）；本条按《宋书·州郡志》青、徐、兖三州政区取代理，范围大于已发布的 weijin-shandong（山东，跨地域示意），两者标签与证据不同，并存不合并。",
          "coordinates": [
            [
              33.4108,
              118.2997
            ],
            [
              33.6506,
              116.6966
            ],
            [
              35.6047,
              115.883
            ],
            [
              37.2374,
              116.0784
            ],
            [
              37.6806,
              116.7996
            ],
            [
              37.9719,
              118.602
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              34.1708,
              119.4324
            ]
          ]
        },
        {
          "id": "nanbei-jiangzhou",
          "kind": "region",
          "name": "江州·江西",
          "original": "江州·江西",
          "dialectName": "傒语",
          "dialectNameBasis": "《南史·胡谐之传》径称「傒語」「傒音」",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              28.9972,
              114.4331
            ],
            [
              29.627,
              115.4496
            ],
            [
              29.8314,
              116.6158
            ],
            [
              29.5528,
              117.2957
            ],
            [
              28.7557,
              118.1587
            ],
            [
              28.3622,
              118.2661
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "南北朝",
          "sources": [
            "songshu-36",
            "yanshi-2",
            "songshu-35"
          ],
          "basis": "政区代理取《宋书》卷三十六·州郡志二「江州」条：志云「領郡九」，实列寻阳、豫章、鄱阳、临川、庐陵、安成、南康、南新蔡、建安、晋安十郡。取寻阳（柴桑、彭泽、松滋）、豫章（南昌、新淦、丰城、建城、望蔡、吴平、永脩、建昌、豫寧、康乐、新吴、艾）、鄱阳（广晋、鄱阳、餘干、上饶、葛阳、乐安）、临川（临汝、西丰、新建、永城、宜黄、南城、南丰、东兴、安浦）、庐陵（石阳、西昌、东昌、吉阳、巴丘、兴平、阳丰、高昌、遂兴）、安成（平都、新喻、宜阳、永新、安复、萍乡、广兴）、南康（赣、宁都、雩都、平固、南康、陂阳、南野、虔化）七郡共六十六县，按 CHGIS v6 点位今地落入今江西省，映射为江西省全境共 99 县、163771.5 km²。已剔除婺源县（2965.9 km²）：汉属丹阳郡歙县，吴孙权分歙立休阳县，《宋书》卷三十五·州郡志一「扬州·新安太守」领县五（始新、遂安、歙、海寧、黟）之「海寧令，孫權分歙為休陽縣，晉武帝太康元年更名」即此，CHGIS 海寧縣 280–597 在今安徽休宁县东万安，婺源东邻休宁；唐属歙州婺源县，民国二十三年（1934）方由安徽划归江西，故刘宋属扬州新安郡，不属江州。建安、晋安二郡（今福建）另立 nanbei-jinan；南新蔡为侨郡（侨治寻阳，领苞信、慎、宋、阳唐四县），无今地对应，未入本条。证据 B 级：仓库 nanbeichao 期已有 site 记录 weijin-yuzhang（豫章）、weijin-jiangzhou（江州），来源键 yanshi-2（《颜氏家训》卷二·风操），但所记为豫章熊康、梁孝元牧江州二事，属礼俗而非语音；已核《颜氏家训·音辞》全篇无豫章、江州、江西字样，故无南北朝方言直接材料。过宽之处：99 县中仅 31 个单元有宋志郡县点落入（含 6 个 c: 市域残差块），其余 68 县无可靠郡县对应，按省域近似保留；其中玉山、广丰、铅山三县证据分歧——玉山东部与广丰东部属扬州东阳郡信安、定阳，西境属江州鄱阳郡葛阳；铅山西北属葛阳、东南属江州建安郡邵武，故一律保留不删。缺口：安成郡南境与桂阳、长沙接壤，豫章郡北境与庐江、武昌接壤，郡界跨省而整省代理不辨；CHGIS 在 317–589 窗口内 99 县中 47 县无活跃点，属本地交叉校验的已知局限。"
        },
        {
          "id": "nanbei-jinan",
          "kind": "region",
          "name": "晋安·建安（闽）",
          "original": "晉安·建安（閩）",
          "dialectName": "东瓯方言",
          "dialectNameBasis": "扬雄有「東甌之間」区，建安晋安在其南缘，据此推断",
          "coordinates": [
            [
              23.6751,
              117.4077
            ],
            [
              23.8491,
              117.1347
            ],
            [
              25.1343,
              116.126
            ],
            [
              26.8179,
              116.7794
            ],
            [
              27.6527,
              117.3423
            ],
            [
              27.9409,
              118.5128
            ],
            [
              27.219,
              120.195
            ],
            [
              25.5351,
              119.7542
            ]
          ],
          "precision": "政区代理示意",
          "date": "南北朝",
          "sources": [
            "songshu-36",
            "songshu-35"
          ],
          "basis": "政区代理取《宋书》卷三十六·州郡志二「江州」条下的建安郡（志云领县七，实列吴兴、将乐、邵武、建阳、绥成、沙村六县，卷内校勘记谓脱建安县）与晋安郡（领县五：候官、原丰、晋安、罗江、温麻），映射为今福建省全境，共 84 县、124812.6 km²。已核卷三十五·州郡志一「扬州」条郡目为丹阳尹、会稽、吴郡、吴兴、淮南、宣城、东阳、临海、永嘉、新安，无晋安、建安，故此二郡实属江州而非扬州。闽南归属已查明、不删：CHGIS 晋安县 282–588 在今泉州南安市东丰州，同安县 282–418 在今厦门同安区，绥安县 413–591 在今漳州诏安县东北梅州，义安郡 479–501 亦治诏安梅州，莆田县 567–589 在今莆田，新罗县 282–420 在今三明清流县东南罗口；梁天监间所置龙溪县（CHGIS 510–785，今漳州市南古县）本晋安县地，唐初龙岩新罗县亦晋安郡故地。故漳州、厦门、龙岩在刘宋俱属晋安郡晋安县境，整省代理无过宽之嫌，不作收窄。证据 B 级：仓库 nanbeichao 期无闽地记录，已核《颜氏家训·音辞》《风操》均无建安、晋安、闽字样，仅有政区代理。过宽之处：84 县中仅 8 个单元有二郡县点落入（c:南平市残差块=建安、吴兴、建阳，c:三明市=将乐、沙村，c:宁德市=罗江、温麻，c:漳州市=绥安，c:福州市=候官、原丰、晋安郡治，及建宁县、邵武市、南安市），其余 76 县无可靠郡县点对应，按省域近似保留。缺口：金门县为海岛，构成 171.7 km² 的独立连通分量（主体 83 县 124911.0 km²），须在图上标注；南平市在 county-geometry.json 中缺建瓯市，其未被区县覆盖的市域余块以 c:福建省:南平市:南平市 残差单元保留（4246.3 km²），CHGIS 建安郡治点正落在该残块内；CHGIS 在 317–589 窗口内 84 县中 65 县无活跃点。"
        },
        {
          "id": "nanbei-ningzhou",
          "kind": "region",
          "name": "宁州（南中）",
          "original": "寧州（南中）",
          "dialectName": "南中方言",
          "dialectNameBasis": "《华阳国志·南中志》「南人謂之『屯下』」；无分区专名，据地域通称推断",
          "coordinates": [
            [
              21.7336,
              101.4516
            ],
            [
              21.9574,
              100.3297
            ],
            [
              22.2907,
              99.4681
            ],
            [
              24.0353,
              97.8055
            ],
            [
              27.8876,
              98.5028
            ],
            [
              28.3501,
              99.024
            ],
            [
              28.9309,
              107.6058
            ],
            [
              28.622,
              108.3335
            ],
            [
              26.9214,
              109.2505
            ],
            [
              26.1541,
              109.062
            ],
            [
              25.7158,
              108.7186
            ],
            [
              23.223,
              104.8928
            ]
          ],
          "precision": "政区代理示意",
          "date": "南北朝",
          "sources": [
            "songshu-38",
            "huayang-4"
          ],
          "basis": "政区代理取《宋书》卷三十八·州郡志四「寧州」条：志云「今領郡十五」，实列建宁、晋宁、䍧牱（牂牁）、平蛮、夜郎、朱提、南广、建都、西平、西河阳、东河阳、云南、兴宁、兴古、梁水十五郡，映射为今云南省与贵州省（剔除铜仁东部五县），共 212 县、551955.7 km²。同卷「益州」条列越嶲太守，且寧州条明记「越嶲後還益州」，故越巂（今四川凉山）不写入本条。牂牁郡与黔东南已复核：卷三十八「䍧牱太守，漢武帝元鼎六年立。領縣六」确在「今領郡十五」之内，领万寿、故且兰、毋斂、晋乐、丹南、新宁六县；CHGIS 故且蘭/且蘭縣 420–547 在今贵州福泉县东黄平县西的重安江畔，丹南縣 348–547 在今雷山县境，萬壽縣在瓮安县东草塘，毋斂縣、新寧縣在独山县境，晉樂縣在贵阳市。故黔东南西部与中部属宁州牂牁郡，前稿「黔东南不在宋志郡县内」之说不能成立，黔东南全州保留。已剔除铜仁东部碧江区、万山区、江口县、玉屏侗族自治县、松桃苗族自治县（合计 7121.1 km²）：宁州十五郡八十一县的 CHGIS 今地无一落入铜仁市域；卷三十七·州郡志三「武陵太守，領縣十」含辰阳男相、舞阳令、沅陵令、迁陵侯相、酉阳长，CHGIS 辰陽縣 420–588 在今湖南辰溪县西南潭湾镇杉林村，舞陽縣 405–478 在今湖南洪江市安江镇西南；辰水上游即今铜仁锦江，《铜仁府志》《松桃厅志》《玉屏县志》并载汉晋南朝属武陵郡辰阳县地，属荆州而非宁州。证据 A 级：仓库 nanbeichao 期 site 记录 weijin-huayang-jianning 引来源键 huayang-4（《华阳国志》卷四《南中志》）「建寧郡治，故庲降都督屯也，南人謂之『屯下』」，是建宁郡（寧州首郡）的地域词形直接材料，已核该卷原文。过宽之处：212 县中仅 29 个单元（云南 18、贵州 11）有宁州郡县点落入，其余 183 县无可靠郡县对应，按省域近似保留；其中铜仁西部思南、印江、石阡、德江、沿河五县（10906.8 km²）方志载属涪陵郡万宁县、汉复县地，而涪陵郡不见于卷三十八「益州」郡目（益州实列二十八郡），与平蛮郡鄨县（今遵义红花岗区金鼎镇）之界不可考，此片无可靠今地对应，按省域近似保留；黔东南东境天柱、锦屏、黎平、从江、榕江、三穗、镇远、岑巩八县汉晋属武陵郡镡成县而宋志武陵郡十县已无镡成（省并），《汉书·地理志》班固注又云「沅水出牂牁郡故且兰县东北」，两说并存，亦按近似保留；保山、临沧、普洱、西双版纳、德宏一带永昌郡不见于十五郡，但 CHGIS 有永昌郡、不韋縣 479–547（保山市金鸡村）与哀牢縣 69–478、西城縣 479–547（盈江县境），刘宋中后期该郡仍存，其与十五郡之界不可考，一并保留。缺口：南广、朱提二郡部分县在今四川宜宾、凉山（盐源），未入本条；CHGIS 在 317–589 窗口内 212 县中 162 县无活跃点，属覆盖稀疏的已知局限。"
        },
        {
          "id": "suitang-hebei",
          "kind": "region",
          "name": "河北",
          "original": "河北",
          "dialectName": "河北方言",
          "dialectNameBasis": "《切韵》序以「河北」与「江东」对举论取韵之殊",
          "coordinates": [
            [
              34.7055,
              110.6059
            ],
            [
              34.8872,
              110.4761
            ],
            [
              36.7311,
              110.6057
            ],
            [
              38.8802,
              111.1294
            ],
            [
              39.1988,
              111.347
            ],
            [
              40.0001,
              112.4077
            ],
            [
              40.2608,
              113.1785
            ],
            [
              40.3829,
              114.1503
            ],
            [
              39.37,
              114.2015
            ],
            [
              35.6832,
              113.3311
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "qieyun-xu",
            "suitang-suishu-30",
            "suitang-jiutangshu-39"
          ],
          "basis": "以《隋书·地理志中》冀州条所领河东、绛郡、文城、临汾、龙泉、西河、离石、雁门、马邑、定襄、楼烦、太原、长平、上党十四郡为代理，取今山西省全境（十一地级市，117 县）。证据 A 级：《切韵序》「江东取韵，与河北复殊」以「河北」与「江东」对举；同卷风俗条明言「河东、绛郡、文城、临汾、龙泉、西河，土地沃少瘠多……其俗刚强」「太原山川重复……俗与上党颇同，人性劲悍，习于戎马」「离石、雁门、马邑、定襄、楼烦……皆连接边郡，习尚与太原同俗」。缺口：隋代「河北」指黄河以北，与唐代河北道不重合，本条以河东诸郡为主；与已发布 weijin-yanzhao（燕赵，其 basis 含太原、上党、雁门）重合 48.8%（占本条面积），未达 60% 跳过阈值，故保留。"
        },
        {
          "id": "suitang-zhongyuan",
          "kind": "region",
          "name": "中原·洛汴",
          "original": "中原·洛汴",
          "dialectName": "中州音",
          "dialectNameBasis": "澄观以「秦洛」为中华中夏之音，可洪称「中州人」",
          "coordinates": [
            [
              32.5439,
              114.4843
            ],
            [
              32.7015,
              113.9599
            ],
            [
              32.864,
              113.4139
            ],
            [
              33.9099,
              111.6045
            ],
            [
              34.3424,
              111.4945
            ],
            [
              34.8314,
              112.1159
            ],
            [
              35.5494,
              115.5401
            ],
            [
              35.6047,
              115.883
            ],
            [
              35.2727,
              116.026
            ],
            [
              33.2194,
              116.579
            ],
            [
              32.6586,
              116.2536
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-30",
            "suitang-jiutangshu-38"
          ],
          "basis": "以《隋书·地理志中》豫州所领河南、荥阳、梁、谯、济阴、襄城、颍川、汝南、淮阳、汝阴诸郡为代理，取今河南省洛阳、郑州、开封、商丘、许昌、漯河、平顶山、驻马店、周口九市，安徽省亳州、阜阳两市与山东省菏泽市（106 县）。证据 B 级（风俗分组，非语音）：同卷风俗条「谯郡、济阴、襄城、颍川、汝南、淮阳、汝阴，其风颇同」是隋代文献中唯一给出郡级风俗分组的记载，另有「洛阳得土之中……其俗尚商贾，机巧成俗」「荥阳古之郑地，梁郡梁孝故都……今则好尚稼穑，重于礼文」。缺口：此区在《切韵序》中无对应标签，隋唐文献未给出其语音特征；隋代鲁郡、彭城郡、濮阳郡、东平郡不在本条郡名清单内，今济宁、枣庄、徐州、宿州、濮阳一带留空；谯郡以亳州市代理，淮北市未纳入。"
        },
        {
          "id": "suitang-qi",
          "kind": "region",
          "name": "齐",
          "original": "齊",
          "dialectName": "齐鲁方言",
          "dialectNameBasis": "慧琳《一切经音义》以「齐鲁」为地域方音标签",
          "coordinates": [
            [
              36.1966,
              116.4114
            ],
            [
              37.319,
              117.1961
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              36.0652,
              120.36
            ],
            [
              35.8577,
              119.8776
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-30",
            "suitang-jiutangshu-38"
          ],
          "basis": "以《隋书·地理志中》青州所领北海、齐郡、东莱、高密四郡为代理，取今山东省济南、青岛、淄博、潍坊、烟台、威海六市及东营市广饶县（56 县），并剔除济南市莱芜、钢城两区（隋属泰山郡、嬴郡，不在四郡内）。证据 B 级：同卷风俗条「齐郡旧曰济南，其俗好教饰子女淫哇之音，能使骨腾肉飞，倾诡人目。俗云『齐倡』，本出此也」「东莱人尤朴鲁，故特少文义」——虽涉及「音」，但指乐音而非语音，故降级。缺口：齐地在隋唐文献中无语音记载；隋代平原、渤海、济北、鲁、琅邪诸郡不在本条郡名清单内，今德州、滨州、聊城、泰安、济宁、临沂、日照一带留空。"
        },
        {
          "id": "suitang-nanyang",
          "kind": "region",
          "name": "南阳·上洛弘农",
          "original": "南陽·上洛弘農",
          "dialectName": "襄邓方言",
          "dialectNameBasis": "储泰松 2004 唐代方音分区有「吴楚襄邓」，襄邓即南阳一带，据此推断",
          "coordinates": [
            [
              32.5496,
              112.4037
            ],
            [
              33.3776,
              109.0641
            ],
            [
              33.6914,
              109.2682
            ],
            [
              34.7679,
              111.2675
            ],
            [
              34.8346,
              111.7911
            ],
            [
              34.7441,
              111.8938
            ],
            [
              33.2971,
              113.0048
            ],
            [
              32.4921,
              113.4218
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-30",
            "suitang-jiutangshu-39"
          ],
          "basis": "以《隋书·地理志中》豫州之南阳、淯阳与雍州之上洛、弘农、淅阳五郡为代理，取今河南省南阳市、三门峡市与陕西省商洛市（26 县）。证据 B 级：同卷风俗条「南阳古帝乡，搢绅所出，自三方鼎立，地处边疆，戎马所萃，失其旧俗。上洛、弘农，本与三辅同俗。自汉高发巴蜀之人，定三秦，迁巴之渠率七姓，居于商洛之地，由是风俗不改其壤。其人自巴来者，风俗犹同巴郡。淅阳、淯阳，亦颇同其俗云」——记载的是移民造成的风俗叠置，是隋书中「移民造成方言层次」的唯一实例。缺口：弘农郡以三门峡市代理，与河东诸郡的交界（芮城、平陆）未细分；本条与同期其它区域无重叠。"
        },
        {
          "id": "suitang-yuzhang",
          "kind": "region",
          "name": "豫章",
          "original": "豫章",
          "dialectName": "江西音",
          "dialectNameBasis": "五代可洪《随函录》引「江西音」为方音标签",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              28.9972,
              114.4331
            ],
            [
              29.627,
              115.4496
            ],
            [
              30.2537,
              118.0912
            ],
            [
              29.4837,
              119.3679
            ],
            [
              27.3221,
              118.9622
            ],
            [
              26.5876,
              118.2441
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-31",
            "suitang-jiutangshu-39"
          ],
          "basis": "以《隋书·地理志下》扬州之豫章、鄱阳、临川、庐陵、南康、宜春、九江、新安、建安、遂安诸郡为代理，取今江西省全境十一市、安徽省黄山市、福建省南平市及浙江省杭州市淳安县、建德市（119 县）。证据 B 级：同卷风俗条「豫章之俗，颇同吴中……新安、永嘉、建安、遂安、鄱阳、九江、临川、庐陵、南康、宜春，其俗又颇同豫章」给出明确的郡级风俗分组。缺口：豫章在《切韵序》中归入「吴楚」还是另立，隋唐文献无据；与已发布 weijin-wuchu 重合 33.4%（占本条面积）；新安郡同时见于候选清单的「吴」条，本条按《隋书》风俗条归入豫章组；隋代东阳郡、信安郡、临汀郡不在本条郡名清单内，今金华、衢州、丽水、三明、龙岩一带留空。"
        },
        {
          "id": "suitang-lingnan",
          "kind": "region",
          "name": "岭南",
          "original": "嶺南",
          "dialectName": "岭南方言",
          "dialectNameBasis": "唐代文献只以「岭南」称其地，无语音专名；据地域称谓推断",
          "coordinates": [
            [
              18.2712,
              109.5836
            ],
            [
              18.371,
              109.1201
            ],
            [
              18.9969,
              108.8151
            ],
            [
              22.0494,
              107.8924
            ],
            [
              23.105,
              107.6859
            ],
            [
              25.3395,
              109.0469
            ],
            [
              25.7442,
              109.4983
            ],
            [
              26.0642,
              110.5847
            ],
            [
              24.6787,
              116.1847
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.4367,
              117.0591
            ],
            [
              22.0059,
              115.8385
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-31",
            "suitang-jiutangshu-41"
          ],
          "basis": "以《隋书·地理志下》扬州之岭南诸郡（南海、龙川、义安、高凉、信安、永熙、苍梧、始安、永平、郁林、合浦、珠崖、甯越）与《旧唐书·地理志四》岭南道为代理，取今广东省全省、海南省全省与广西桂林、柳州、梧州、北海、防城港、钦州、贵港、玉林、南宁、来宾十市（226 县）。证据 B 级：隋唐文献（含本次核实的《隋书》《旧唐书》地理志）中无岭南方言记载。缺口：交趾、九真、日南三郡在今越南，现代县级几何覆盖不到；隋代桂阳、零陵、江华、临贺、漳州诸郡不在本条郡名清单内，今郴州、永州、贺州、河池、百色、崇左、漳州一带留空；海南岛（26 县）与南澳县为独立连通分量（飞地）。"
        },
        {
          "id": "suitang-qianzhong",
          "kind": "region",
          "name": "黔中",
          "original": "黔中",
          "dialectName": "蛮语",
          "dialectNameBasis": "刘禹锡《蛮子歌》「蛮语钩輈音」；唐代黔中无汉语方言专名，据此推断",
          "coordinates": [
            [
              25.4155,
              106.6998
            ],
            [
              25.8614,
              105.5565
            ],
            [
              26.3425,
              105.7314
            ],
            [
              31.272,
              108.3777
            ],
            [
              31.1174,
              109.897
            ],
            [
              29.4447,
              112.1503
            ],
            [
              28.862,
              112.0306
            ],
            [
              26.2117,
              109.7321
            ],
            [
              25.7158,
              108.7186
            ],
            [
              25.3978,
              107.9197
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-suishu-29",
            "suitang-suishu-31",
            "suitang-jiutangshu-41"
          ],
          "basis": "以《隋书·地理志上》梁州之黔安、牂柯郡，卷三十一下扬州之清江、沅陵、武陵郡，及梁州之巴东郡为代理，取今湖南省怀化、湘西、常德、张家界四市州，湖北省恩施州，贵州省贵阳、安顺、黔东南、黔南四市州，及重庆市黔江、彭水、酉阳、秀山、石柱、奉节、巫山、万州、开州、云阳十区县（95 县）。证据 B 级：隋唐文献中无黔中方言记载，《隋书》仅有「言语不通」的泛称。缺口：黔中为蛮左杂居区，无法给出具体方言边界；隋代牂柯郡实际辖境在黔东，毕节、遵义、铜仁、黔西南、六盘水未纳入；与已发布 weijin-wuchu 重合 20.4%、与 weijin-liangyi 重合 3.7%（占本条面积）。"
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
          "dialectName": "吴音",
          "dialectNameBasis": "陆游称钱塘人因「吴音握恶相乱」而讹「握发殿」为「恶发殿」",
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
          "dialectName": "吴语",
          "dialectNameBasis": "唐人称淮水以南为「吴语」，钱塘流域属之",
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
          "dialectName": "蔞语",
          "dialectNameBasis": "周去非称广西土人语为「广西之蔞语」",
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
          "dialectName": "闽音",
          "dialectNameBasis": "陆游称「冬住」盖闽音，周去非记钦州射耕人「尽闽音」",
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
          "dialectName": "秦音",
          "dialectNameBasis": "祝穆《方舆胜览》记均州「民多秦音」、兴州「人已作秦音」",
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
          "dialectName": "蜀语",
          "dialectNameBasis": "陆游记「蜀语鲜翠犹言鲜明」，洪迈记蜀人「作蜀音声喏」",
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
          "dialectName": "北语",
          "dialectNameBasis": "陆游记南人入京师效「北语」，与南人对举",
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
          "dialectName": "南音",
          "dialectNameBasis": "周去非记钦州北人「杂以南音」，陆游称湖湘人「其语南音」",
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
          "dialectName": "浙音",
          "dialectNameBasis": "陈鹄《耆旧续闻》称陆德明反切「亦多浙音」",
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
          "dialectName": "吴音（江东）",
          "dialectNameBasis": "庄绰以「江南」与浙人、西北并举；曾极诗称建康「吴音」",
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
          "dialectName": "西北方言",
          "dialectNameBasis": "庄绰以「西北」「浙人」「江南」并举记方言词",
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
          "dialectName": "白人语",
          "dialectNameBasis": "李京《云南志略》专列「白人语」词条七则",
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
          "dialectName": "罗罗语",
          "dialectNameBasis": "元人李京以「罗罗」称本区域族群，推断其语言可称罗罗语。",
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
          "dialectName": "末些语",
          "dialectNameBasis": "元人李京以「末些蛮」称金沙江畔族群，推断其语言可称末些语。",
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
        },
        {
          "id": "beisong-jingdong",
          "kind": "region",
          "name": "京畿·京东路",
          "original": "京畿·京東路",
          "dialectName": "齐鲁音",
          "dialectNameBasis": "沈括《补笔谈》记「此齐鲁人音也，至今齐谓注为咒」",
          "coordinates": [
            [
              34.007,
              114.1912
            ],
            [
              34.7143,
              113.9981
            ],
            [
              35.0237,
              113.9445
            ],
            [
              35.2723,
              114.2315
            ],
            [
              37.2262,
              116.8885
            ],
            [
              37.9719,
              118.602
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              33.805,
              118.3235
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-bubitan",
            "songshi-85"
          ],
          "basis": "以《宋史·地理志一》京城（开封府）、京畿路、京东东路、京东西路所辖府州为代理，取今山东大部、江苏徐州与宿迁一部、河南开封与商丘及新乡、濮阳、许昌、周口、郑州部分县。证据 A 级：沈括《梦溪笔谈·补笔谈》以「齐鲁人音」为地域标签并举「今人」实例。缺口：补笔谈未区分京东东、西两路，本条合并；今江苏宿迁的泗阳、泗洪、沭阳按泗州、海州划归淮南路。"
        },
        {
          "id": "beisong-jingxi",
          "kind": "region",
          "name": "京西路",
          "original": "京西路",
          "dialectName": "中州音",
          "dialectNameBasis": "陆游称「中原惟洛阳语音最正」，学界称「中州音」",
          "coordinates": [
            [
              31.0818,
              113.1005
            ],
            [
              31.9377,
              109.4463
            ],
            [
              32.4458,
              108.4341
            ],
            [
              33.0598,
              108.2383
            ],
            [
              33.5318,
              108.4396
            ],
            [
              35.0994,
              112.3921
            ],
            [
              35.4658,
              114.6616
            ],
            [
              32.6586,
              116.2536
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-85"
          ],
          "basis": "以《宋史·地理志一》京西南路、京西北路所辖府州为代理，取今河南洛阳、平顶山、漯河、南阳、驻马店、济源及郑州、许昌、周口、焦作、安阳、三门峡、信阳诸市一部，湖北十堰、襄阳、随州与荆门钟祥、京山，陕西安康，安徽阜阳。证据 B 级：本次核实的北宋文献未给京西路方言材料。缺口：滑州（今河南滑县）在河北路包围中成飞地，已在报告中单列；金州北宋属京西南路，未并入利州路。"
        },
        {
          "id": "beisong-hebei",
          "kind": "region",
          "name": "河北路",
          "original": "河北路",
          "dialectName": "河朔音",
          "dialectNameBasis": "沈括《补笔谈》以「河朔人」「北人音」并举实例",
          "coordinates": [
            [
              35.0488,
              113.3931
            ],
            [
              35.1284,
              112.8751
            ],
            [
              38.4004,
              113.8614
            ],
            [
              38.8967,
              114.7929
            ],
            [
              40.0023,
              117.4275
            ],
            [
              37.6931,
              118.412
            ],
            [
              37.4177,
              117.9707
            ],
            [
              35.5861,
              115.1449
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-bubitan",
            "songshi-86"
          ],
          "basis": "以《宋史·地理志二》河北东路、河北西路所辖府州为代理，取今天津、河北石家庄、邯郸、邢台、沧州、衡水、保定与廊坊大部，河南鹤壁、安阳、新乡、焦作、濮阳一部，山东德州、聊城、滨州一部及济南商河、东营利津。证据 A 级：沈括《梦溪笔谈·补笔谈》以「河朔」为地域标签并举今人实例。缺口：「河朔」是泛称，与河北两路政区边界不完全重合；今保定涿州、高碑店、定兴、涞水、易县、涞源、阜平与廊坊三河、香河、大厂属辽南京道，未划入。"
        },
        {
          "id": "beisong-hedong",
          "kind": "region",
          "name": "河东路",
          "original": "河東路",
          "dialectName": "晋绛方言",
          "dialectNameBasis": "储泰松 2004 北方片标签有「晋绛以北」，地当河东南部，据此推断",
          "coordinates": [
            [
              35.217,
              111.813
            ],
            [
              35.5908,
              110.9528
            ],
            [
              36.1523,
              110.7142
            ],
            [
              38.0695,
              110.363
            ],
            [
              38.8193,
              110.3227
            ],
            [
              39.7851,
              110.872
            ],
            [
              39.198,
              113.5875
            ],
            [
              37.8411,
              113.7576
            ],
            [
              37.5561,
              113.7376
            ],
            [
              36.2147,
              113.5188
            ],
            [
              35.6832,
              113.3311
            ],
            [
              35.4647,
              112.8583
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-86"
          ],
          "basis": "以《宋史·地理志二》河东路所辖府州为代理，取今山西太原、阳泉、长治、晋城、晋中、忻州、临汾、吕梁八市与运城四县，陕西榆林神木、府谷、佳县、吴堡，内蒙古鄂尔多斯准格尔旗（丰州）。证据 B 级：本次核实的北宋文献无河东路方言材料。缺口：今山西大同、朔州属辽西京道，未划入；丰州仅以准格尔旗示意，辖境不可考。"
        },
        {
          "id": "beisong-shanxi",
          "kind": "region",
          "name": "陕西路",
          "original": "陝西路",
          "dialectName": "秦音",
          "dialectNameBasis": "沈括《补笔谈》记「此秦人音也，至今秦人谓尚为常」",
          "coordinates": [
            [
              33.407,
              110.7518
            ],
            [
              33.2867,
              105.1253
            ],
            [
              35.9984,
              101.4331
            ],
            [
              36.617,
              101.1682
            ],
            [
              37.1309,
              101.4591
            ],
            [
              38.3834,
              109.6367
            ],
            [
              37.5136,
              110.3834
            ],
            [
              35.3696,
              111.3072
            ],
            [
              34.6394,
              111.3647
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-bubitan",
            "songshi-87"
          ],
          "basis": "以《宋史·地理志三》永兴军路、秦凤路、鄜延路、泾原路、环庆路、熙河路所辖府州为代理，取今陕西西安、铜川、宝鸡、咸阳、渭南、延安、商洛与榆林大部，甘肃兰州、白银、天水、平凉、庆阳、定西、陇南、临夏、甘南，青海西宁、海东与海南州贵德县，宁夏固原与中卫海原县。证据 A 级：沈括《梦溪笔谈·补笔谈》以「秦人音」为地域标签并举今人实例。缺口：「秦人」是泛称；熙河路为熙宁五年后新拓，辖境与吐蕃诸部犬牙相错，甘南、青海部分仅为示意。"
        },
        {
          "id": "beisong-liangzhe",
          "kind": "region",
          "name": "两浙路",
          "original": "兩浙路",
          "dialectName": "吴音",
          "dialectNameBasis": "沈括《补笔谈》记反切「皆吴音也」，卷五称「江吴间」",
          "coordinates": [
            [
              27.3988,
              120.4421
            ],
            [
              27.6274,
              119.1454
            ],
            [
              28.5785,
              118.5948
            ],
            [
              29.1869,
              118.3203
            ],
            [
              32.1836,
              119.4092
            ],
            [
              32.1818,
              119.8337
            ],
            [
              31.5928,
              121.6095
            ],
            [
              30.6998,
              122.2735
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ],
            [
              27.9086,
              121.0465
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-bubitan",
            "mengxi-5",
            "songshi-88"
          ],
          "basis": "以《宋史·地理志四》两浙路所辖府州为代理，取今上海全市、浙江全省与江苏无锡、常州、苏州、镇江四市。证据 A 级：沈括《梦溪笔谈·补笔谈》以「吴音」为地域标签并给出两个反切，卷五又记「今《虞美人操》盛行于江吴间」。缺口：「江吴间」指长江下游，与两浙路政区不完全重合；舟山群岛（定海、普陀、岱山）隔海成飞地。"
        },
        {
          "id": "beisong-huainan",
          "kind": "region",
          "name": "淮南路",
          "original": "淮南路",
          "dialectName": "淮音",
          "dialectNameBasis": "刘一止《苕溪集》「巳覺淮音近吴語」；诗作于南宋初，据以回溯北宋淮南（推断）",
          "coordinates": [
            [
              30.0112,
              115.6153
            ],
            [
              30.5127,
              114.9375
            ],
            [
              30.98,
              114.3494
            ],
            [
              31.9378,
              114.8307
            ],
            [
              33.7782,
              115.8004
            ],
            [
              34.8856,
              119.0355
            ],
            [
              34.6219,
              119.4205
            ],
            [
              34.0932,
              120.0242
            ],
            [
              31.8568,
              121.6991
            ],
            [
              30.2413,
              116.6771
            ],
            [
              29.9946,
              115.9298
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-88"
          ],
          "basis": "以《宋史·地理志四》淮南东路、淮南西路所辖府州为代理，取今江苏南通、连云港、淮安、盐城、扬州、泰州与宿迁三县、南京六合，安徽合肥、蚌埠、淮南、淮北、安庆、滁州、六安、亳州与宿州、芜湖、铜陵部分县，河南信阳光州五县，湖北黄冈与武汉黄陂、新洲。证据 B 级：本次核实的北宋文献无淮南路方言材料。缺口：和州（今安徽和县、含山县）在 county-geometry.json 中无对应单元，无法表示。"
        },
        {
          "id": "beisong-jiangnan",
          "kind": "region",
          "name": "江南路",
          "original": "江南路",
          "dialectName": "吴音（江南）",
          "dialectNameBasis": "宋人视江西为吴语区；沈括以「江吴」并称（推断）",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              30.0684,
              114.8342
            ],
            [
              32.0564,
              118.5588
            ],
            [
              32.1597,
              118.9505
            ],
            [
              31.9291,
              119.1942
            ],
            [
              31.4225,
              119.3706
            ],
            [
              30.888,
              119.352
            ],
            [
              28.3622,
              118.2661
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-88",
            "song-pingzhou-2"
          ],
          "basis": "以《宋史·地理志四》江南东路、江南西路所辖府州为代理，取今江西全省、江苏南京与镇江句容、常州溧阳，安徽马鞍山、黄山、池州、宣城与芜湖、铜陵部分县，湖北黄石大冶、阳新与咸宁通山（兴国军）。证据 B 级：《萍洲可谈》卷二「中州人每笑东南人食蛙」只提供「东南」泛称的风俗佐证，非语音材料。缺口：北宋文献未给出江南东、西两路的语音特征。"
        },
        {
          "id": "beisong-jinghu",
          "kind": "region",
          "name": "荆湖路",
          "original": "荊湖路",
          "dialectName": "湖湘方言",
          "dialectNameBasis": "沈括《梦溪笔谈》卷三记湖、湘句尾语助皆称「些」",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1971,
              111.2399
            ],
            [
              26.2117,
              109.7321
            ],
            [
              27.2311,
              109.1569
            ],
            [
              29.2217,
              109.5042
            ],
            [
              31.5929,
              110.4758
            ],
            [
              31.5729,
              114.2985
            ],
            [
              30.1793,
              115.161
            ],
            [
              25.9831,
              113.8962
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-3",
            "song-pingzhou-2",
            "songshi-88"
          ],
          "basis": "以《宋史·地理志四》荆湖南路、荆湖北路所辖府州为代理，取今湖南全省与湖北武汉、宜昌、鄂州、孝感、荆州、仙桃、潜江、天门、神农架及荆门、黄石、咸宁部分县。证据 A 级：沈括《梦溪笔谈》卷三以「湖、湘」为地域标签并给出句尾语助特征，《萍洲可谈》卷二又记湖湘食蛤蚧。缺口：《梦溪笔谈》把「夔、峡」与「湖、湘」并列，本条按政区拆开；神农架北部宋代属房州，暂归京西路。"
        },
        {
          "id": "beisong-chengdu",
          "kind": "region",
          "name": "成都府路·潼川府路",
          "original": "成都府路·潼川府路",
          "dialectName": "蜀音",
          "dialectNameBasis": "宋人称四川方言为「蜀音」「巴音」，见朱弁《曲洧旧闻》",
          "coordinates": [
            [
              26.4511,
              101.7061
            ],
            [
              26.6153,
              101.5464
            ],
            [
              28.355,
              100.9467
            ],
            [
              31.5757,
              103.0127
            ],
            [
              31.8481,
              103.6304
            ],
            [
              31.9392,
              104.2625
            ],
            [
              30.9436,
              106.9769
            ],
            [
              30.2595,
              106.9929
            ],
            [
              27.9783,
              105.9274
            ],
            [
              26.5699,
              102.7339
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-89"
          ],
          "basis": "以《宋史·地理志五》成都府路、潼川府路所辖府州为代理，取今四川成都、自贡、攀枝花、泸州、德阳、遂宁、内江、乐山、眉山、宜宾、广安、雅安、资阳与凉山州，以及重庆潼南、铜梁、合川、大足、荣昌、永川，南充、绵阳、达州部分县，阿坝州汶川、理县、茂县。证据 B 级：本次核实的北宋文献无成都府路方言材料，李实《蜀语》为明末著作，不能前推。缺口：凉山州宋代为黎州羁縻嶲州，仅为示意。"
        },
        {
          "id": "beisong-lizhou",
          "kind": "region",
          "name": "利州路",
          "original": "利州路",
          "dialectName": "梁益方言",
          "dialectNameBasis": "周振鹤、游汝杰拟测宋金北方「梁益」区",
          "coordinates": [
            [
              31.0002,
              106.4205
            ],
            [
              31.6497,
              105.1851
            ],
            [
              32.443,
              104.3956
            ],
            [
              32.9422,
              104.7737
            ],
            [
              33.3777,
              106.1513
            ],
            [
              33.6096,
              106.9516
            ],
            [
              33.5447,
              107.9192
            ],
            [
              32.5124,
              107.873
            ],
            [
              31.5935,
              107.1555
            ],
            [
              31.1592,
              106.7087
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-89"
          ],
          "basis": "以《宋史·地理志五》利州路所辖府州为代理，取今四川广元、巴中与南充阆中、南部、营山、仪陇、蓬安，绵阳梓潼、江油、平武，陕西汉中，甘肃陇南文县。证据 B 级：本次核实的北宋文献无利州路方言材料。缺口：北宋利州路不含金州、阶州、凤州（分属京西南路、秦凤路），南渡后才并入；平武一带为龙州羁縻境。"
        },
        {
          "id": "beisong-kuizhou",
          "kind": "region",
          "name": "夔州路",
          "original": "夔州路",
          "dialectName": "夔峡方言",
          "dialectNameBasis": "沈括《梦溪笔谈》卷三记夔、峡句尾语助皆称「些」",
          "coordinates": [
            [
              25.4155,
              106.6998
            ],
            [
              25.7682,
              104.6579
            ],
            [
              26.9093,
              104.1295
            ],
            [
              31.361,
              107.4336
            ],
            [
              31.9826,
              107.9837
            ],
            [
              31.8844,
              108.7306
            ],
            [
              31.5057,
              109.3486
            ],
            [
              31.1174,
              109.897
            ],
            [
              30.8201,
              110.2884
            ],
            [
              29.9165,
              110.1882
            ],
            [
              27.5508,
              109.1381
            ],
            [
              25.3978,
              107.9197
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "mengxi-3",
            "songshi-89"
          ],
          "basis": "以《宋史·地理志五》夔州路所辖府州为代理，取今重庆大部、四川达州大部、湖北恩施州与贵州贵阳、六盘水、遵义、安顺、毕节、铜仁、黔南。证据 A 级：沈括《梦溪笔谈》卷三以「夔、峡」为地域标签，与「湖、湘」并列记句尾语助。缺口：「夔、峡」指峡江一带，与夔州路政区不完全重合；贵州大部为黔州羁縻州，仅为示意。"
        },
        {
          "id": "beisong-fujian",
          "kind": "region",
          "name": "福建路",
          "original": "福建路",
          "dialectName": "闽音",
          "dialectNameBasis": "北宋《青箱杂记》记闽人「语颇獠」，学界通称「闽音」",
          "coordinates": [
            [
              23.6751,
              117.4077
            ],
            [
              23.8491,
              117.1347
            ],
            [
              25.1343,
              116.126
            ],
            [
              26.8179,
              116.7794
            ],
            [
              27.6527,
              117.3423
            ],
            [
              27.9409,
              118.5128
            ],
            [
              27.219,
              120.195
            ],
            [
              25.5351,
              119.7542
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "song-pingzhou-3",
            "song-pingzhou-2",
            "songshi-89"
          ],
          "basis": "以《宋史·地理志五》福建路所辖府州为代理，取今福建全省。证据 A 级：朱彧《萍洲可谈》卷三「中州人每为闽人所窘」以「闽人」与「中州人」对举，卷二「闽、浙人食蛙」又把闽与浙并列。缺口：《萍洲可谈》只给群体标签，未给闽语语音特征；金门县隔海成飞地。"
        },
        {
          "id": "beisong-guangnan",
          "kind": "region",
          "name": "广南路",
          "original": "廣南路",
          "dialectName": "岭南方言",
          "dialectNameBasis": "北宋文献无广南路语音专名；广南即岭南，据地域称谓推断",
          "coordinates": [
            [
              18.2712,
              109.5836
            ],
            [
              18.371,
              109.1201
            ],
            [
              23.2442,
              105.8228
            ],
            [
              24.3898,
              105.087
            ],
            [
              24.9992,
              104.8486
            ],
            [
              25.7237,
              104.9902
            ],
            [
              27.3611,
              108.6953
            ],
            [
              24.6787,
              116.1847
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.4367,
              117.0591
            ],
            [
              22.0059,
              115.8385
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "song-pingzhou-2",
            "songshi-90"
          ],
          "basis": "以《宋史·地理志六》广南东路、广南西路所辖府州为代理，取今广东、广西、海南全省与贵州黔东南、黔西南。证据 B 级：《萍洲可谈》卷二「广南食蛇，市中鬻蛇羹」仅为风俗记述，非语音材料，周去非《岭外代答》为南宋著作不能前推。缺口：海南岛与南澳岛隔海成飞地；《宋史·地理志四》把靖州列在荆湖北路，黔东南仅东部（天柱、锦屏、黎平、从江一带）属靖州，其余为邕州羁縻州之地，县级几何无法按靖州／羁縻州分界，故黔东南、黔西南整体仍作广南路示意代理。"
        },
        {
          "id": "nansong-li-kui",
          "kind": "region",
          "name": "利州路·夔州路",
          "original": "利州路·夔州路",
          "dialectName": "巴音",
          "dialectNameBasis": "利州旧志称「自城以南纯带巴音，由城以北杂以秦语」",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "songshi-89"
          ],
          "basis": "政区代理取《宋史·地理志五》利州路（兴元府、利、阆、巴、金、洋）与夔州路（夔、万、忠、涪、黔、施、播、重庆），映射为今汉中、安康、广元、巴中、达州、南充阆中／蓬安／营山、重庆、恩施、遵义，共 103 县。证据 B 级：陆游《老学庵笔记》只给出「蜀人」泛称，未涉及利州路、夔州路与成都府路的区别。已知缺口：此区与成都府路、潼川府路的界线在南宋文献中无据；与已发布 song-shu（蜀地）重合 36.8%，未达阈值。",
          "coordinates": [
            [
              27.3923,
              107.6969
            ],
            [
              27.5113,
              106.8104
            ],
            [
              27.8369,
              106.3387
            ],
            [
              29.4677,
              105.5029
            ],
            [
              32.5125,
              105.1751
            ],
            [
              33.3777,
              106.1513
            ],
            [
              33.6096,
              106.9516
            ],
            [
              33.5318,
              108.4396
            ],
            [
              32.7278,
              109.9066
            ],
            [
              30.8201,
              110.2884
            ],
            [
              29.9165,
              110.1882
            ],
            [
              28.4935,
              109.0123
            ]
          ]
        },
        {
          "id": "nansong-jinghu",
          "kind": "region",
          "name": "荆湖路",
          "original": "荊湖路",
          "dialectName": "湖湘方言",
          "dialectNameBasis": "周去非以「湖湘」与福建、中州并举论方言",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "song-lingwai-4",
            "song-laoxuean-6",
            "songshi-88"
          ],
          "basis": "周去非《岭外代答》卷四「方言」以「湖湘」与「福建」「中州」对举（「至城郭居民语乃平易，自福建、湖湘皆不及也」），陆游《老学庵笔记》卷六亦以「四方之音有讹者」通论，可判 A 级。政区代理取《宋史·地理志四》荆湖南路、荆湖北路，映射为今湖南 14 市州与湖北武汉、黄石、荆州、宜昌、孝感、咸宁、鄂州、天门、仙桃、潜江、荆门东宝／掇刀／沙洋，共 184 县。已知缺口：《岭外代答》未给出湖湘的语音特征，只有相对评价；全域 94.0% 落在已发布 song-nan（南人通称）之内，但南人是人群通称、basis 明写可与吴地、广西等条重叠，不构成重复；孝感市在模型中缺汉川市，其未被区县覆盖的市域余块（1683.7 km²）按残差单元保留。",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1971,
              111.2399
            ],
            [
              26.2117,
              109.7321
            ],
            [
              27.2311,
              109.1569
            ],
            [
              29.2217,
              109.5042
            ],
            [
              31.318,
              110.8104
            ],
            [
              31.5729,
              114.2985
            ],
            [
              30.1793,
              115.161
            ],
            [
              29.825,
              115.1298
            ],
            [
              25.9831,
              113.8962
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ]
        },
        {
          "id": "nansong-huainan",
          "kind": "region",
          "name": "淮南路",
          "original": "淮南路",
          "dialectName": "淮音",
          "dialectNameBasis": "刘一止诗称淮南语音「淮音近吴语」",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "songshi-88"
          ],
          "basis": "政区代理取《宋史·地理志四》淮南东路（楚、泗、泰、滁、真、扬）与淮南西路（寿、庐、舒、蕲、黄、光、无为、和），映射为今扬州、泰州、淮安、盐城、南通、宿迁、合肥、滁州、蚌埠、淮南、六安、安庆、芜湖无为、黄冈，及信阳潢川／固始／息／商城／淮滨，共 104 县。证据 B 级：本次核实的南宋文献中无淮南路方言材料。已知缺口：南宋淮南为宋金前线，政区本身不稳定；和州、含山在 county-geometry.json 中无对应单元，未入；与已发布 song-jiangnan 重合 56.9%、与 song-nan 重合 47.7%，均未达阈值。",
          "coordinates": [
            [
              30.0112,
              115.6153
            ],
            [
              30.5127,
              114.9375
            ],
            [
              31.2855,
              114.6159
            ],
            [
              32.4078,
              114.8591
            ],
            [
              34.0045,
              118.3534
            ],
            [
              34.1499,
              118.8465
            ],
            [
              34.2337,
              119.7898
            ],
            [
              34.0932,
              120.0242
            ],
            [
              31.8568,
              121.6991
            ],
            [
              30.2413,
              116.6771
            ],
            [
              29.9946,
              115.9298
            ]
          ]
        },
        {
          "id": "nansong-guangdong",
          "kind": "region",
          "name": "广南东路",
          "original": "廣南東路",
          "dialectName": "广中方言",
          "dialectNameBasis": "朱熹《朱子语类》以「广中人」与闽浙、洛中并举论四方声音",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "songshi-90"
          ],
          "basis": "政区代理取《宋史·地理志六》广南东路（肇庆府、广州、韶、循、潮、连、梅、南雄、英、贺、封、新、康、南恩、惠），映射为今广东全省 19 市及广西贺州，共 114 县；汕头南澳县为海岛飞地，已排除。证据 B 级：《岭外代答》卷四只论广西未及广东，南宋文献中广东无方言记载。已知缺口：雷、化、高、窦诸州在两路之间的归属需再核，本条按今广东省整省取代理；与已发布 song-guangxi 仅重合 3.7%；东莞、中山两市在模型中无区县单元，按市域残差单元保留（合计 4253.6 km²）。",
          "coordinates": [
            [
              21.714,
              111.5975
            ],
            [
              24.1041,
              110.9632
            ],
            [
              24.8877,
              111.2989
            ],
            [
              25.2457,
              113.2387
            ],
            [
              25.1867,
              114.376
            ],
            [
              24.6787,
              116.1847
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.8348,
              116.9071
            ],
            [
              23.5229,
              116.8108
            ],
            [
              23.2761,
              116.7112
            ],
            [
              22.0059,
              115.8385
            ]
          ]
        },
        {
          "id": "nansong-jingxi",
          "kind": "region",
          "name": "京西路",
          "original": "京西路",
          "dialectName": "秦楚方言",
          "dialectNameBasis": "祝穆《方舆胜览》记房州「兼秦楚之俗」、均州「民多秦音」",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "songshi-85"
          ],
          "basis": "政区代理取《宋史·地理志一》京西路，南宋仅存京西南路（襄、随、房、均、郢、信阳、邓、唐），映射为今襄阳、随州、十堰、南阳，及荆门钟祥／京山、信阳浉河／平桥／罗山，共 38 县。证据 B 级：本次核实的南宋文献中无京西路方言材料。已知缺口：京西南路在南宋为抗金前线，政区极不稳定；京西北路（河南府、颍昌、淮宁、蔡、郑、许）南宋初已陷于金，其方言记录改由 nansong-zhongyuan 承担；与已发布 song-nan 重合 52.4%，未达阈值。",
          "coordinates": [
            [
              31.0818,
              113.1005
            ],
            [
              32.0312,
              109.781
            ],
            [
              33.0437,
              110.1376
            ],
            [
              33.4845,
              111.4267
            ],
            [
              33.469,
              112.3833
            ],
            [
              33.2971,
              113.0048
            ],
            [
              32.0271,
              114.431
            ]
          ]
        },
        {
          "id": "nansong-zhongyuan",
          "kind": "region",
          "name": "中原·洛阳",
          "original": "中原·洛陽",
          "dialectName": "中原方言",
          "dialectNameBasis": "陆游称「中原惟洛阳得天地之中，语音最正」",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "song-laoxuean-6",
            "airizhai-5"
          ],
          "basis": "陆游《老学庵笔记》卷六「中原惟洛阳得天地之中，语音最正，然谓『弦』为『玄』、谓『玄』为『弦』、谓『犬』为『遣』、谓『遣』为『犬』之类，亦自不少」，给出四组具体音变；《爱日斋丛抄》卷五载楼钥语「此关中方言也」为同期旁证，可判 A 级。政区代理取河南府及京西北路、东京路、南京路在今河南的部分，映射为今洛阳、郑州、开封、商丘、许昌、漯河、平顶山、周口、驻马店，共 85 县。已知缺口：南宋时中原已属金，陆游所记为北方语音现状而非南宋疆域内方言；「语音最正」带士人主观色彩；与已发布 song-bei（北人通称）重合 45.8%，不构成重复；驻马店市在模型中缺泌阳县，其未被区县覆盖的市域余块（2417.1 km²）按残差单元保留。",
          "coordinates": [
            [
              32.5439,
              114.4843
            ],
            [
              32.7015,
              113.9599
            ],
            [
              32.864,
              113.4139
            ],
            [
              33.9099,
              111.6045
            ],
            [
              34.3424,
              111.4945
            ],
            [
              34.8314,
              112.1159
            ],
            [
              34.8906,
              113.6151
            ],
            [
              34.8763,
              114.9645
            ],
            [
              34.3627,
              115.9014
            ],
            [
              34.2189,
              116.1442
            ],
            [
              33.9674,
              116.3181
            ],
            [
              32.7793,
              114.9379
            ]
          ]
        },
        {
          "id": "yuan-zhongshu",
          "kind": "region",
          "name": "中书省·腹里",
          "original": "中書省·腹裏",
          "dialectName": "中州音",
          "dialectNameBasis": "虞集称周德清所著为《中州音韵》，音节「为中州之正」",
          "coordinates": [
            [
              34.7055,
              110.6059
            ],
            [
              34.8872,
              110.4761
            ],
            [
              36.7311,
              110.6057
            ],
            [
              42.285,
              111.5795
            ],
            [
              42.1798,
              116.4775
            ],
            [
              42.1026,
              117.532
            ],
            [
              41.0679,
              118.7243
            ],
            [
              37.1147,
              122.3996
            ],
            [
              34.6255,
              118.3179
            ],
            [
              34.5819,
              117.6261
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-zhongyuan-yinyun-shuhou",
            "yuan-yuanshi-58"
          ],
          "basis": "以《元史·地理志一》所载中书省直辖大都、上都、兴和、永平、保定、真定、顺德、广平、彰德、大名、怀庆、卫辉、河间诸路，东平、东昌、济宁、曹州、濮州、高唐州、泰安州、德州、恩州、冠州，山东东西道宣慰司（益都、济南、般阳府路、宁海州）与河东山西道宣慰使司（大同、冀宁、晋宁路）为代理，取今北京市、天津市、河北省全省、山西省全省、山东省全省，河南省安阳、鹤壁、新乡、焦作、濮阳、济源六市，内蒙古乌兰察布市及锡林郭勒盟多伦县、太仆寺旗（508 县）。证据 A 级：《中原音韵》〈书中原音韵后〉「四方之音，万有不同，惟中州为得其正……盖欲矫四方之弊，一归于中州之正」，以「入派三声」给出中州音系特征。缺口：「中州」在《中原音韵》中是语音概念而非政区名，与中书省腹里不完全重合；德宁、净州、泰宁、集宁、应昌、全宁、宁昌诸路与砂井总管府、和宁路（和林，今蒙古国）现代县级几何覆盖不到；应昌、全宁、泰宁三路在今赤峰北部，本条未纳入（见 yuan-liaoyang）。"
        },
        {
          "id": "yuan-henan",
          "kind": "region",
          "name": "河南江北行中书省",
          "original": "河南江北等處行中書省",
          "dialectName": "中原音",
          "dialectNameBasis": "周德清自序称「欲正言语，必宗中原之音」",
          "coordinates": [
            [
              29.7342,
              112.5012
            ],
            [
              30.1718,
              110.702
            ],
            [
              32.0312,
              109.781
            ],
            [
              34.4321,
              110.7678
            ],
            [
              34.7679,
              111.2675
            ],
            [
              34.8856,
              119.0355
            ],
            [
              34.0932,
              120.0242
            ],
            [
              31.8568,
              121.6991
            ],
            [
              29.9946,
              115.9298
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-59"
          ],
          "basis": "以《元史·地理志二》河南江北等处行中书省所领汴梁、河南府、南阳、汝宁、归德、襄阳、蕲州、黄州、庐州、安丰、安庆、扬州、淮安、中兴、峡州诸路与高邮、安陆、沔阳、德安四府、荆门州为代理，取今河南省郑州、开封、洛阳、平顶山、许昌、漯河、南阳、商丘、信阳、周口、驻马店、三门峡十二市，湖北省襄阳、十堰、荆门、随州、孝感、黄冈、仙桃、潜江、天门、荆州、宜昌十一市，安徽省合肥、亳州、阜阳、淮南、蚌埠、滁州、六安、宿州、安庆、淮北十市，江苏省扬州、泰州、南通、盐城、淮安、连云港、徐州、宿迁八市，另加安徽省芜湖市无为市、江苏省南京市六合区（305 县）。证据 B 级：本次核实《元史·地理志》卷五八至六三中「风俗」「语音」均命中 0 次，仅能作政区代理。缺口：河南江北行省跨江淮，是元代最复杂的一省，其内部方言分布无文献可依；归州（秭归、兴山、巴东）元属湖广行省，本条不含，三县已归入 yuan-huguang（飞地分量）；汉川县元属汉阳府（湖广），本条以孝感市整体代理德安府，存归属误差。"
        },
        {
          "id": "yuan-jiangzhe",
          "kind": "region",
          "name": "江浙等处行中书省",
          "original": "江浙等處行中書省",
          "dialectName": "吴音",
          "dialectNameBasis": "熊忠《古今韵会举要》凡例以「吴音」与「雅音」「蒙古韵」对举",
          "coordinates": [
            [
              23.6751,
              117.4077
            ],
            [
              23.8491,
              117.1347
            ],
            [
              25.1343,
              116.126
            ],
            [
              28.6799,
              116.6074
            ],
            [
              30.8519,
              117.3072
            ],
            [
              32.0564,
              118.5588
            ],
            [
              32.1597,
              118.9505
            ],
            [
              32.1818,
              119.8337
            ],
            [
              31.5928,
              121.6095
            ],
            [
              30.6998,
              122.2735
            ],
            [
              29.8646,
              122.2622
            ],
            [
              25.5351,
              119.7542
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-62"
          ],
          "basis": "以《元史·地理志五》江浙等处行中书省所领杭州、湖州、嘉兴、平江、常州、镇江、建德、庆元、衢州、婺州、绍兴、温州、台州、处州、宁国、徽州、饶州、集庆、太平、池州、信州、广德诸路与松江府、江阴州、铅山州，及福建道宣慰使司之福州、建宁、泉州、兴化、邵武、延平、汀州、漳州诸路为代理，取今浙江省全省、福建省全省、上海市，江苏省南京（除六合区）、苏州、无锡、常州、镇江五市，安徽省宣城、黄山、池州、铜陵、马鞍山、芜湖（除无为市）六市，江西省上饶、景德镇、鹰潭三市（275 县）。证据 B 级：元代文献中无江浙方言记载。缺口：江浙行省兼领福建，闽语在元代的分布无文献可依；崇明州元属扬州路（河南江北），本条以上海市整体归入江浙行省（松江府），存归属误差；舟山（定海、普陀、岱山）与金门县为独立岛屿连通分量。"
        },
        {
          "id": "yuan-jiangxi",
          "kind": "region",
          "name": "江西等处行中书省",
          "original": "江西等處行中書省",
          "dialectName": "江右方言",
          "dialectNameBasis": "「江右」是江西的雅称而非政区名，推断其汉语方言可称江右方言。",
          "coordinates": [
            [
              21.714,
              111.5975
            ],
            [
              22.6876,
              111.481
            ],
            [
              23.5569,
              111.7115
            ],
            [
              24.5151,
              112.0899
            ],
            [
              28.9972,
              114.4331
            ],
            [
              29.627,
              115.4496
            ],
            [
              29.7314,
              116.0101
            ],
            [
              29.8314,
              116.6158
            ],
            [
              27.7415,
              117.0243
            ],
            [
              23.4367,
              117.0591
            ],
            [
              22.0059,
              115.8385
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-62"
          ],
          "basis": "以《元史·地理志五》江西等处行中书省所领龙兴、吉安、瑞州、袁州、临江、抚州、江州、南康、赣州、建昌、南安诸路与南丰州，及广东道宣慰使司之广州、韶州、惠州、南雄、潮州、德庆、肇庆诸路与英德州、梅州、南恩州、封州、新州、桂阳州、连州、循州为代理，取今江西省南昌、九江、宜春、新余、吉安、抚州、赣州、萍乡八市与广东省广州、深圳、珠海、汕头、佛山、韶关、河源、梅州、惠州、汕尾、东莞、中山、江门、阳江、肇庆、清远、潮州、揭阳、云浮十九市（191 县）。证据 B 级：元代文献中无江西方言记载。缺口：江西行省兼领广东，粤语在元代的分布无文献可依；雷州、化州、高州三路元属湖广行省海北海南道宣慰司，故湛江、茂名两市归入 yuan-huguang；饶州、信州、铅山州元属江浙行省，故上饶、景德镇、鹰潭三市归入 yuan-jiangzhe；南澳县为独立岛屿连通分量。"
        },
        {
          "id": "yuan-huguang",
          "kind": "region",
          "name": "湖广等处行中书省",
          "original": "湖廣等處行中書省",
          "dialectName": "楚方言",
          "dialectNameBasis": "虞集《中原音韵序》以「吴、楚」为五方言语之一",
          "coordinates": [
            [
              18.2712,
              109.5836
            ],
            [
              18.371,
              109.1201
            ],
            [
              24.3898,
              105.087
            ],
            [
              28.491,
              105.9129
            ],
            [
              31.318,
              110.8104
            ],
            [
              30.98,
              114.3494
            ],
            [
              30.8024,
              114.7484
            ],
            [
              30.1793,
              115.161
            ],
            [
              29.825,
              115.1298
            ],
            [
              25.9831,
              113.8962
            ],
            [
              18.8321,
              110.319
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-63"
          ],
          "basis": "以《元史·地理志六》湖广等处行中书省所领武昌、岳州、常德、澧州、辰州、沅州、兴国、靖州、天临、衡州、道州、永州、郴州、全州、宝庆、武冈、桂阳、静江、南宁、梧州、浔州、柳州诸路与汉阳、平乐二府，茶陵、耒阳、常宁、郁林、容、象、宾、横、融、藤、贺、贵诸州，思明、太平、田州、来安、镇安诸路，归州（领秭归、巴东、兴山三县），思州军民安抚司、播州宣慰司（「思、播州元隶四川，近改入湖广」），及海北海南道宣慰司之雷州、化州、高州、钦州、廉州诸路与乾宁军民安抚司、南宁军、万安军、吉阳军为代理，取今湖北省武汉、鄂州、黄石、咸宁四市与宜昌市秭归、兴山及恩施州巴东三县，湖南省全省十四市州，广西壮族自治区全省十四市，广东省湛江、茂名两市，海南省全省，贵州省黔东南、铜仁、遵义三市州（344 县）。证据 B 级：元代文献中无湖广方言记载。缺口：湖广行省兼领广西，岭南方言在元代的分布无文献可依；贵州中西部（顺元、八番、乌撒、乌蒙一带）已由已发布的 yuan-yunnan-luoluo 覆盖，为免重复本轮不纳入；思州、播州以今黔东南、铜仁、遵义三市州整体代理，与八番、新添葛蛮诸安抚司的界线只能按现代市州硬切；归州三县（秭归、兴山、巴东）嵌在河南江北行省峡州路与四川行省夔路之间，按县级几何无法与湖广主体连通，为独立飞地分量。本条共三个连通分量：主体（含新增的思州、播州三市州）、海南岛、归州飞地。"
        },
        {
          "id": "yuan-shanxi",
          "kind": "region",
          "name": "陕西等处行中书省",
          "original": "陝西等處行中書省",
          "dialectName": "秦陇方言",
          "dialectNameBasis": "虞集《中原音韵序》以「秦、陇」为五方言语之一",
          "coordinates": [
            [
              31.9377,
              109.4463
            ],
            [
              32.9422,
              104.7737
            ],
            [
              36.2782,
              103.1082
            ],
            [
              36.603,
              103.2488
            ],
            [
              37.1383,
              104.0488
            ],
            [
              39.1798,
              110.8561
            ],
            [
              33.407,
              110.7518
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-60"
          ],
          "basis": "以《元史·地理志三》陕西等处行中书省所领奉元、延安、兴元三路与凤翔府，巩昌等处总帅府所统巩昌、平凉、临洮、庆阳四府及秦、陇、宁、定西、镇原、阶、成、西和、兰、会、环、金、德顺、徽、金洋诸州，邠州、泾州、开成州、庄浪州为代理，取今陕西省全省十市，甘肃省天水、定西、平凉、庆阳、陇南、兰州、白银七市与宁夏回族自治区固原市（160 县）。证据 B 级：元代文献中无陕西方言记载。缺口：关中方言在元代的分布无文献可依；河州路、雅州、黎州、洮州、贵德州、茂州、岷州、脱思麻路元隶陕西行省土蕃等处宣慰司都元帅府，今临夏、甘南、雅安、阿坝一带未纳入（雅安、茂县、理县、汶川嵌在四川行省成都路与嘉定路之间，按县级几何会造成不连通）；庄浪州元隶陕西行省平凉路，候选清单误列于甘肃行省，本条按《元史》卷六〇归入陕西。"
        },
        {
          "id": "yuan-sichuan",
          "kind": "region",
          "name": "四川等处行中书省",
          "original": "四川等處行中書省",
          "dialectName": "梁益方言",
          "dialectNameBasis": "虞集《中原音韵序》以「梁、益」为五方言语之一",
          "coordinates": [
            [
              27.9783,
              105.9274
            ],
            [
              28.039,
              104.5796
            ],
            [
              28.2849,
              103.4938
            ],
            [
              29.2876,
              103.0636
            ],
            [
              30.6166,
              103.3637
            ],
            [
              32.443,
              104.3956
            ],
            [
              32.6559,
              105.9517
            ],
            [
              31.8844,
              108.7306
            ],
            [
              31.5057,
              109.3486
            ],
            [
              31.1174,
              109.897
            ],
            [
              29.9165,
              110.1882
            ],
            [
              28.4935,
              109.0123
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-60"
          ],
          "basis": "以《元史·地理志三》四川等处行中书省所领成都、嘉定府、广元、顺庆、重庆、夔、叙州诸路与潼川府、绍庆府、怀德府，泸州、忠州、涪州、合州、达州、梁山州、万州、云阳州、大宁州、开州、施州、巴州、剑州、龙州、沔州、蓬州、渠州、遂宁州、绵州、简州、崇庆州、威州、灌州、彭州、汉州、安州诸州及马湖路为代理，取今四川省成都、德阳、绵阳、广元、巴中、达州、南充、广安、遂宁、资阳、内江、自贡、眉山、乐山、宜宾、泸州十六市与凉山州雷波县，重庆市全市，湖北省恩施州（除巴东县）（168 县）。证据 B 级：元代文献中无四川方言记载。缺口：蜀语在元代的分布无文献可依；罗罗斯宣慰司（凉山、攀枝花）元属云南诸路行中书省，现有 yuan-yunnan-luoluo 已含越巂（西昌），本轮未纳入；雅州、黎州元隶陕西行省土蕃宣慰司，阿坝州茂州亦然，均未纳入；甘孜、阿坝其余部分属宣政院，未纳入。"
        },
        {
          "id": "yuan-gansu",
          "kind": "region",
          "name": "甘肃等处行中书省",
          "original": "甘肅等處行中書省",
          "dialectName": "河西方言",
          "dialectNameBasis": "「河西」是元人对本区域的习称，推断其汉语方言可称河西方言。",
          "coordinates": [
            [
              35.7178,
              102.4655
            ],
            [
              40.3609,
              94.1216
            ],
            [
              40.726,
              95.7712
            ],
            [
              40.3726,
              99.1732
            ],
            [
              39.18,
              106.6494
            ],
            [
              37.6232,
              107.0545
            ],
            [
              36.5157,
              105.7912
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-60"
          ],
          "basis": "以《元史·地理志三》甘肃等处行中书省所领甘州、永昌、肃州、沙州、亦集乃、宁夏府诸路与山丹州、西宁州及瓜州、灵州、鸣沙州、应理州、西凉州为代理，取今甘肃省张掖、酒泉、武威、金昌四市，宁夏回族自治区银川、石嘴山、吴忠、中卫四市，青海省西宁、海东两市（48 县）。证据 B 级：元代文献中无甘肃方言记载。缺口：河西走廊在元代是汉语、蒙古语、回回语接触带，无文献可依；亦集乃路在今内蒙古额济纳旗，兀刺海路《元史》阙载其地，两路现代县级几何均覆盖不到；庄浪州元隶陕西行省平凉路，候选清单误列于甘肃行省，本条未纳入；本条为两个连通分量——河西走廊（连同西宁州）与宁夏府路，中间被陕西行省之兰州、会州隔开。"
        },
        {
          "id": "yuan-liaoyang",
          "kind": "region",
          "name": "辽阳等处行中书省",
          "original": "遼陽等處行中書省",
          "dialectName": "辽东方言",
          "dialectNameBasis": "「辽东」是元人对本区域的习称，推断其汉语方言可称辽东方言。",
          "coordinates": [
            [
              38.857,
              121.2469
            ],
            [
              40.9707,
              119.2569
            ],
            [
              43.2398,
              117.3462
            ],
            [
              43.7538,
              118.1
            ],
            [
              45.9784,
              123.4913
            ],
            [
              44.8699,
              126.5897
            ],
            [
              43.5302,
              129.9291
            ],
            [
              43.0704,
              130.6876
            ],
            [
              41.5764,
              127.8525
            ],
            [
              39.1803,
              122.6838
            ],
            [
              38.9,
              121.6767
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-59"
          ],
          "basis": "以《元史·地理志二》辽阳等处行中书省所领辽阳、广宁府、大宁、沈阳、开元诸路与咸平府，及盖州、懿州、义州、兴中州、瑞州、高州、锦州、利州、惠州、川州、建州诸州为代理，取今辽宁省全省十四市、吉林省全省九市与内蒙古自治区赤峰市（172 县）。证据 B 级：元代文献中无辽阳方言记载。缺口：辽阳行省是汉语、蒙古语、女真语接触带，无文献可依；东宁路（高丽平壤）与都护府在今朝鲜半岛，现代县级几何覆盖不到；合兰府水达达等路在今黑龙江、吉林东部，黑龙江省未纳入；应昌、全宁、泰宁三路在今赤峰北部，与中书省有分合，本条按大宁路辖境取赤峰市全境，边界存误差；CHGIS v6 在 1280–1367 窗口内辽东无活跃点位（仅河北永平路、大都路落入缓冲），「清单内无活跃点」系 CHGIS 覆盖缺口而非多划；长海县为独立岛屿连通分量。"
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
          "dialectName": "广州语（东莞）",
          "dialectNameBasis": "《广东新语》卷十一记东莞音变，以广州语为纲",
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
          "dialectName": "闽粤方言（闽地）",
          "dialectNameBasis": "《问奇集》八地之一「闽粤」，此取其闽",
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
          "dialectName": "吴音（吴人）",
          "dialectNameBasis": "《客座赘语》以「吴人」标方音；《洪武正韵》称吴音",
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
          "dialectName": "闽粤方言（闽人）",
          "dialectNameBasis": "《客座赘语》卷一以「闽人」标方音差别",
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
          "dialectName": "齐鲁方言（齐人）",
          "dialectNameBasis": "《客座赘语》卷一以「齐人」标方音差别",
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
          "dialectName": "吴音（江南）",
          "dialectNameBasis": "同上，松江、苏州、嘉兴土音「均为吴音」",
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
        },
        {
          "id": "ming-beizhi",
          "kind": "region",
          "name": "京师·北直隶",
          "original": "京師·北直隸",
          "dialectName": "燕赵方言",
          "dialectNameBasis": "张位《问奇集》列八地乡音，燕赵为其一",
          "coordinates": [
            [
              36.2446,
              114.9254
            ],
            [
              36.3617,
              114.1713
            ],
            [
              36.5882,
              113.7331
            ],
            [
              41.1197,
              114.1408
            ],
            [
              41.7751,
              114.5925
            ],
            [
              41.5709,
              115.6207
            ],
            [
              40.3471,
              119.1281
            ],
            [
              40.0165,
              119.7402
            ],
            [
              38.1357,
              117.553
            ],
            [
              36.3043,
              115.2371
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-40"
          ],
          "basis": "以《明史》卷四〇·地理一京师、北直隶所辖顺天、保定、河间、真定、顺德、广平、大名、永平八府及万全都指挥使司、延庆州、保安州为代理，取今北京市、天津市与河北省全境（不含承德市，明代为朵颜三卫地）；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代北京音的文献材料本次未能核实，延庆、保安等州与万全都司只作整市代理。"
        },
        {
          "id": "ming-nanzhi",
          "kind": "region",
          "name": "南京·南直隶",
          "original": "南京·南直隸",
          "dialectName": "南都方言",
          "dialectNameBasis": "顾起元《客座赘语》卷一径称「南都方言」",
          "coordinates": [
            [
              29.6636,
              118.078
            ],
            [
              30.1035,
              116.2422
            ],
            [
              32.9065,
              115.2363
            ],
            [
              33.7782,
              115.8004
            ],
            [
              34.6917,
              116.6035
            ],
            [
              34.8856,
              119.0355
            ],
            [
              34.0932,
              120.0242
            ],
            [
              31.8568,
              121.6991
            ],
            [
              31.0885,
              121.7442
            ],
            [
              30.8985,
              121.5583
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-40",
            "mingqing-kezuo-1"
          ],
          "basis": "以《明史》卷四〇·地理一南京、南直隶所辖应天、凤阳、苏州、松江、常州、镇江、扬州、淮安、庐州、安庆、太平、宁国、池州、徽州十四府为代理，取今江苏省、安徽省、上海市全境；证据 A 级（顾起元《客座赘语》卷一以「南都／留都」为地域单元给出音义与称谓），缺口：《客座赘语》只写南京城内，未覆盖南直隶全境；今省界与明代府界不完全重合，只作整省代理。"
        },
        {
          "id": "ming-shandong",
          "kind": "region",
          "name": "山东布政使司",
          "original": "山東布政使司",
          "dialectName": "齐鲁方言",
          "dialectNameBasis": "《问奇集》八地之一「齐鲁」；《客座赘语》亦言齐人",
          "coordinates": [
            [
              34.5819,
              117.6261
            ],
            [
              34.8214,
              115.5422
            ],
            [
              35.1752,
              115.065
            ],
            [
              36.5297,
              115.5275
            ],
            [
              37.2374,
              116.0784
            ],
            [
              37.6806,
              116.7996
            ],
            [
              37.9693,
              117.8034
            ],
            [
              37.9719,
              118.602
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              34.6255,
              118.3179
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-41",
            "mingqing-kezuo-1"
          ],
          "basis": "以《明史》卷四一·地理二山东等处承宣布政使司所辖济南、兖州、东昌、青州、登州、莱州六府为代理，取今山东省全境；证据 A 级（顾起元《客座赘语》卷一「父母称谓」条以「齐人」为地域标签给出称谓词），缺口：《客座赘语》为南京视角，「齐人」是泛称，与山东布政使司不完全重合；与已发布 mingqing-qi 重合 57.9%，未达 60% 跳过线故保留。"
        },
        {
          "id": "ming-shanxi",
          "kind": "region",
          "name": "山西布政使司",
          "original": "山西布政使司",
          "dialectName": "秦晋方言（晋）",
          "dialectNameBasis": "《问奇集》八地之一「秦晋」，此取其晋",
          "coordinates": [
            [
              34.7055,
              110.6059
            ],
            [
              34.8872,
              110.4761
            ],
            [
              36.7311,
              110.6057
            ],
            [
              38.8802,
              111.1294
            ],
            [
              39.1988,
              111.347
            ],
            [
              40.0001,
              112.4077
            ],
            [
              40.2608,
              113.1785
            ],
            [
              40.3829,
              114.1503
            ],
            [
              39.37,
              114.2015
            ],
            [
              35.6832,
              113.3311
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-41"
          ],
          "basis": "以《明史》卷四一·地理二山西等处承宣布政使司所辖太原、平阳、汾州、潞安、大同、朔州、蒲州诸府及泽州、沁州、辽州、宁武府、偏头关为代理，取今山西省全境；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代晋语的文献材料本次未能核实，大同、朔州以北的边镇卫所只作整省代理。"
        },
        {
          "id": "ming-henan",
          "kind": "region",
          "name": "河南布政使司",
          "original": "河南布政使司",
          "dialectName": "梁宋方言",
          "dialectNameBasis": "《问奇集》八地之一「梁宋」，即河南一带",
          "coordinates": [
            [
              31.6425,
              114.8471
            ],
            [
              32.6807,
              112.0453
            ],
            [
              32.9869,
              111.4334
            ],
            [
              34.4321,
              110.7678
            ],
            [
              34.7679,
              111.2675
            ],
            [
              36.0077,
              113.8481
            ],
            [
              36.161,
              114.3746
            ],
            [
              36.0903,
              115.2346
            ],
            [
              35.9572,
              115.861
            ],
            [
              33.9674,
              116.3181
            ],
            [
              32.1323,
              115.6988
            ],
            [
              31.7627,
              115.3626
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-42"
          ],
          "basis": "以《明史》卷四二·地理三河南等处承宣布政使司所辖开封、河南、归德、汝宁、南阳、怀庆、卫辉、彰德八府及汝州、许州、禹州、郑州、陕州、光州为代理，取今河南省全境；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代中原音的文献材料本次未能核实；今濮阳、范县一带明代分属北直隶大名府与山东东昌府，只作整省代理。"
        },
        {
          "id": "ming-shanxi2",
          "kind": "region",
          "name": "陕西布政使司",
          "original": "陝西布政使司",
          "dialectName": "秦晋方言（秦）",
          "dialectNameBasis": "《问奇集》八地之一「秦晋」，此取其秦",
          "coordinates": [
            [
              31.9377,
              109.4463
            ],
            [
              32.9422,
              104.7737
            ],
            [
              40.3609,
              94.1216
            ],
            [
              40.726,
              95.7712
            ],
            [
              39.1798,
              110.8561
            ],
            [
              33.407,
              110.7518
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-42"
          ],
          "basis": "以《明史》卷四二·地理三陕西等处承宣布政使司所辖西安、凤翔、汉中、延安、庆阳、平凉、巩昌、临洮诸府及兴安州、延绥镇、宁夏镇、甘肃镇为代理，取今陕西省、甘肃省、宁夏回族自治区全境并加青海省西宁、海东、海北、黄南、海南五市州；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代关中方言的文献材料本次未能核实；河西与青海东部在明代分属陕西布政使司与西宁卫等，只作整省代理。"
        },
        {
          "id": "ming-zhejiang",
          "kind": "region",
          "name": "浙江布政使司",
          "original": "浙江布政使司",
          "dialectName": "吴音",
          "dialectNameBasis": "宋濂《洪武正韵》原序称沈约韵「大抵多吴音」",
          "coordinates": [
            [
              27.3988,
              120.4421
            ],
            [
              27.6274,
              119.1454
            ],
            [
              28.5785,
              118.5948
            ],
            [
              29.1869,
              118.3203
            ],
            [
              30.979,
              119.8084
            ],
            [
              30.9023,
              120.898
            ],
            [
              30.6998,
              122.2735
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ],
            [
              28.1726,
              121.2556
            ],
            [
              27.9086,
              121.0465
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-44",
            "mingqing-qixiu-26",
            "ming-hongwuzhengyun-xu"
          ],
          "basis": "以《明史》卷四四·地理五浙江等处承宣布政使司所辖杭州、绍兴、宁波、台州、温州、金华、衢州、处州、严州、湖州、嘉兴十一府为代理，取今浙江省全境；证据 A 级（郎瑛《七修类稿》卷二十六「杭音」给出汴人移民层与江干土著层的方言层次，宋濂《洪武正韵》原序「大抵多吴音」为旁证），缺口：《七修类稿》只写杭州城内与江干，未覆盖浙江全省；舟山四县为海岛飞地，形成 3 个额外连通分量。"
        },
        {
          "id": "ming-jiangxi",
          "kind": "region",
          "name": "江西布政使司",
          "original": "江西布政使司",
          "dialectName": "江右方言",
          "dialectNameBasis": "推断。明代文献无江西方言专名，《广志绎》只以「江右」称其地",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              28.9972,
              114.4331
            ],
            [
              29.627,
              115.4496
            ],
            [
              29.8314,
              116.6158
            ],
            [
              29.3246,
              117.7747
            ],
            [
              28.7557,
              118.1587
            ],
            [
              28.3622,
              118.2661
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-43"
          ],
          "basis": "以《明史》卷四三·地理四江西等处承宣布政使司所辖南昌、饶州、广信、南康、九江、建昌、抚州、临江、吉安、瑞州、袁州、赣州、南安十三府为代理，取今江西省全境；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代赣语的文献材料本次未能核实；今省界与明代府界略有出入，只作整省代理。"
        },
        {
          "id": "ming-huguang",
          "kind": "region",
          "name": "湖广布政使司",
          "original": "湖廣布政使司",
          "dialectName": "二楚方言",
          "dialectNameBasis": "《问奇集》八地之一，作「二楚」（一作三楚）",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1971,
              111.2399
            ],
            [
              26.2117,
              109.7321
            ],
            [
              27.2311,
              109.1569
            ],
            [
              30.2352,
              108.8166
            ],
            [
              33.0437,
              110.1376
            ],
            [
              31.5729,
              114.2985
            ],
            [
              30.8685,
              115.7612
            ],
            [
              29.9946,
              115.9298
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-44"
          ],
          "basis": "以《明史》卷四四·地理五湖广等处承宣布政使司所辖武昌、汉阳、襄阳、荆州、德安、黄州、承天、岳州、常德、辰州、永顺、衡州、永州、宝庆诸府及靖州、郴州为代理，取今湖北省、湖南省全境；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代湘语的文献材料本次未能核实；今恩施、宜昌西部明代分属施州卫与四川夔州府，只作整省代理。"
        },
        {
          "id": "ming-sichuan",
          "kind": "region",
          "name": "四川布政使司",
          "original": "四川布政使司",
          "dialectName": "西蜀方言",
          "dialectNameBasis": "《问奇集》八地之一「西蜀」",
          "coordinates": [
            [
              26.1378,
              103.07
            ],
            [
              26.4511,
              101.7061
            ],
            [
              26.6153,
              101.5464
            ],
            [
              28.355,
              100.9467
            ],
            [
              32.1501,
              101.0499
            ],
            [
              32.8806,
              101.762
            ],
            [
              33.6572,
              102.8872
            ],
            [
              31.8844,
              108.7306
            ],
            [
              31.5057,
              109.3486
            ],
            [
              31.1174,
              109.897
            ],
            [
              28.4935,
              109.0123
            ],
            [
              27.3923,
              107.6969
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-43"
          ],
          "basis": "以《明史》卷四三·地理四四川等处承宣布政使司所辖成都、保宁、顺庆、叙州、重庆、夔州、龙安、马湖诸府及潼川州、眉州、邛州、嘉定州、泸州、雅州、黎州安抚司、松潘卫、播州宣慰司为代理，并依同卷补入镇雄、乌蒙、乌撒、东川四军民府与遵义军民府，取今四川省（不含甘孜藏族自治州，明代属朵甘都指挥使司）、重庆市、贵州省遵义市、云南省昭通市及曲靖会泽、昆明东川、毕节威宁；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代蜀语的文献材料本次未能核实（《蜀语》未能核实），是本期最大空白之一。"
        },
        {
          "id": "ming-guangdong",
          "kind": "region",
          "name": "广东布政使司",
          "original": "廣東布政使司",
          "dialectName": "闽粤方言（粤）",
          "dialectNameBasis": "《问奇集》八地之一「闽粤」，此取其粤",
          "coordinates": [
            [
              18.2712,
              109.5836
            ],
            [
              18.371,
              109.1201
            ],
            [
              18.9969,
              108.8151
            ],
            [
              22.0494,
              107.8924
            ],
            [
              24.9349,
              112.4478
            ],
            [
              25.2457,
              113.2387
            ],
            [
              25.1867,
              114.376
            ],
            [
              24.6787,
              116.1847
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.8348,
              116.9071
            ],
            [
              23.4367,
              117.0591
            ],
            [
              22.0059,
              115.8385
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-45"
          ],
          "basis": "以《明史》卷四五·地理六广东等处承宣布政使司所辖广州、肇庆、韶州、南雄、惠州、潮州、高州、雷州、廉州、琼州十府及罗定州、连州、程乡县为代理，取今广东省、海南省全境并加广西北海、钦州、防城港三市（明代廉州府）；证据 B 级（屈大均《广东新语》为清初著作，不能用于明代），缺口：明代粤语的文献材料本次未能核实；海南与南澳为海岛飞地，环面积与县并集面积之比 1.66 偏松。"
        },
        {
          "id": "ming-guangxi",
          "kind": "region",
          "name": "广西布政使司",
          "original": "廣西布政使司",
          "dialectName": "广右方言",
          "dialectNameBasis": "推断。明代文献无广西方言专名，《广志绎》只以「广右」称其地",
          "coordinates": [
            [
              22.0023,
              107.2854
            ],
            [
              22.0913,
              106.8297
            ],
            [
              23.2442,
              105.8228
            ],
            [
              24.3898,
              105.087
            ],
            [
              24.6773,
              105.2984
            ],
            [
              26.0642,
              110.5847
            ],
            [
              25.933,
              111.0124
            ],
            [
              24.3316,
              111.7721
            ],
            [
              23.2289,
              111.2736
            ],
            [
              22.9236,
              111.0173
            ],
            [
              22.2466,
              110.2605
            ],
            [
              22.0632,
              109.8689
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-45"
          ],
          "basis": "以《明史》卷四五·地理六广西等处承宣布政使司所辖桂林、柳州、庆远、平乐、梧州、浔州、南宁、太平、思明、思恩、镇安、泗城诸府及融州、宾州为代理，取今广西壮族自治区（不含北海、钦州、防城港三市，明代属广东廉州府）；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代广西方言的文献材料本次未能核实。"
        },
        {
          "id": "ming-yungui",
          "kind": "region",
          "name": "云南·贵州布政使司",
          "original": "雲南·貴州布政使司",
          "dialectName": "滇黔方言",
          "dialectNameBasis": "推断。明代文献无云贵方言专名，《广志绎》只以「滇、贵」「黔中」称其地",
          "coordinates": [
            [
              21.7336,
              101.4516
            ],
            [
              22.2907,
              99.4681
            ],
            [
              24.0353,
              97.8055
            ],
            [
              27.8876,
              98.5028
            ],
            [
              28.3501,
              99.024
            ],
            [
              28.622,
              108.3335
            ],
            [
              28.1249,
              109.0321
            ],
            [
              26.9214,
              109.2505
            ],
            [
              25.7158,
              108.7186
            ],
            [
              23.223,
              104.8928
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingshi-46"
          ],
          "basis": "以《明史》卷四六·地理七云南、贵州二布政使司所辖云南、大理、临安、楚雄、澄江、蒙化、景东、广西、顺宁、永昌、鹤庆、丽江、姚安、武定、寻甸诸府及贵阳、思南、思州、镇远、铜仁、石阡、黎平诸府、普安州、普定州、安顺州为代理，取今云南省（剔除昭通市、曲靖会泽县、昆明东川区）与贵州省（剔除遵义市、毕节威宁县）；证据 B 级（《明史》地理志无风俗、方言记载），缺口：明代西南汉语方言分布无文献可依；候选清单原将乌撒、乌蒙、芒部三府列入云南，按《明史》卷四三实属四川布政使司，已改归 ming-sichuan。"
        },
        {
          "id": "qing-zhili",
          "kind": "region",
          "name": "直隶",
          "original": "直隸",
          "dialectName": "京语",
          "dialectNameBasis": "《清稗类钞》上海方言条屡以「京语」称北京话",
          "coordinates": [
            [
              36.2613,
              114.575
            ],
            [
              36.3617,
              114.1713
            ],
            [
              36.5882,
              113.7331
            ],
            [
              41.1197,
              114.1408
            ],
            [
              41.7751,
              114.5925
            ],
            [
              42.1026,
              117.532
            ],
            [
              41.0679,
              118.7243
            ],
            [
              40.0165,
              119.7402
            ],
            [
              38.1357,
              117.553
            ],
            [
              36.3043,
              115.2371
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-54"
          ],
          "basis": "以《清史稿》卷五四·志二十九地理一直隶所辖顺天、保定、正定、顺德、广平、大名、永平、河间、天津、宣化十府及遵化州、易州、定州、深州、冀州、赵州为代理，取今河北省、北京市、天津市全境；证据 B 级（该卷无风俗、方言记载），缺口：清代北京官话的直接文献材料本次未能核实；口北三厅与承德一带清代属直隶，但今内蒙古部分未计入。"
        },
        {
          "id": "qing-jiangsu",
          "kind": "region",
          "name": "江苏",
          "original": "江蘇",
          "dialectName": "吴音",
          "dialectNameBasis": "《清稗类钞》松江土音条：「大率均为吴音」",
          "coordinates": [
            [
              30.8204,
              121.2518
            ],
            [
              31.3326,
              118.9617
            ],
            [
              34.6917,
              116.6035
            ],
            [
              34.8856,
              119.0355
            ],
            [
              34.6219,
              119.4205
            ],
            [
              34.0932,
              120.0242
            ],
            [
              31.8568,
              121.6991
            ],
            [
              31.0885,
              121.7442
            ],
            [
              30.8985,
              121.5583
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-58"
          ],
          "basis": "以《清史稿》卷五八·志三十三地理五江苏所辖江宁、苏州、松江、常州、镇江、扬州、淮安、徐州八府及海州、通州、太仓州、邳州为代理，取今江苏省、上海市全境；证据 B 级（该卷无风俗、方言记载），缺口：清代吴语的直接文献材料本次未能核实（胡文英《吴下方言考》、王有光《吴下谚联》均未能核实）；与已发布 mingqing-jiangnan 重合 19.7%，故保留。"
        },
        {
          "id": "qing-shandong",
          "kind": "region",
          "name": "山东",
          "original": "山東",
          "dialectName": "北方话（齐鲁）",
          "dialectNameBasis": "《清稗类钞》「北方话」含京、津、山、陕，山即山东（推断）",
          "coordinates": [
            [
              34.5819,
              117.6261
            ],
            [
              34.8214,
              115.5422
            ],
            [
              35.1752,
              115.065
            ],
            [
              36.5297,
              115.5275
            ],
            [
              37.2374,
              116.0784
            ],
            [
              37.6806,
              116.7996
            ],
            [
              37.9693,
              117.8034
            ],
            [
              37.9719,
              118.602
            ],
            [
              37.6801,
              120.8299
            ],
            [
              37.378,
              122.1095
            ],
            [
              37.1147,
              122.3996
            ],
            [
              34.6255,
              118.3179
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-61"
          ],
          "basis": "以《清史稿》卷六一·志三十六地理八山东所辖济南、兖州、东昌、青州、登州、莱州、泰安、武定、沂州、曹州十府及济宁州、胶州、滨州为代理，取今山东省全境；证据 B 级（该卷无风俗、方言记载），缺口：清代山东方言的直接文献材料本次未能核实；与已发布 mingqing-qi 重合 57.9%，未达 60% 跳过线故保留。"
        },
        {
          "id": "qing-henan",
          "kind": "region",
          "name": "河南",
          "original": "河南",
          "dialectName": "河南言语",
          "dialectNameBasis": "《清稗类钞》立「河南言语减缩」条",
          "coordinates": [
            [
              31.6425,
              114.8471
            ],
            [
              32.6807,
              112.0453
            ],
            [
              32.9869,
              111.4334
            ],
            [
              34.4321,
              110.7678
            ],
            [
              34.7679,
              111.2675
            ],
            [
              36.0077,
              113.8481
            ],
            [
              36.161,
              114.3746
            ],
            [
              36.0903,
              115.2346
            ],
            [
              35.9572,
              115.861
            ],
            [
              33.9674,
              116.3181
            ],
            [
              32.1323,
              115.6988
            ],
            [
              31.7627,
              115.3626
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-62"
          ],
          "basis": "以《清史稿》卷六二·志三十七地理九河南所辖开封、河南、归德、陈州、许州、南阳、汝宁、怀庆、卫辉、彰德诸府及郑州、禹州、光州、陕州、汝州为代理，取今河南省全境；证据 B 级（该卷无风俗、方言记载），缺口：清代河南方言的直接文献材料本次未能核实；今濮阳、范县一带清代分属直隶大名府与山东曹州府，只作整省代理。"
        },
        {
          "id": "qing-hunan",
          "kind": "region",
          "name": "湖南",
          "original": "湖南",
          "dialectName": "楚方言（潇湘）",
          "dialectNameBasis": "推断。李渔《闲情偶寄》以「楚」为语音各别之地，无湖南专名",
          "coordinates": [
            [
              24.9742,
              111.7397
            ],
            [
              25.1971,
              111.2399
            ],
            [
              26.2117,
              109.7321
            ],
            [
              27.2311,
              109.1569
            ],
            [
              29.2217,
              109.5042
            ],
            [
              29.5643,
              110.1761
            ],
            [
              29.7986,
              111.0328
            ],
            [
              29.4934,
              113.5095
            ],
            [
              28.7588,
              113.7084
            ],
            [
              25.9831,
              113.8962
            ],
            [
              25.5533,
              113.6651
            ],
            [
              25.2673,
              112.9212
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-68"
          ],
          "basis": "以《清史稿》卷六八·志四十三地理十五湖南所辖长沙、宝庆、岳州、常德、辰州、沅州、衡州、永州、郴州九府及靖州、澧州、桂阳州、茶陵州为代理，取今湖南省全境；证据 B 级（该卷无风俗、方言记载），缺口：清代湘语的直接文献材料本次未能核实。"
        },
        {
          "id": "qing-dongbei",
          "kind": "region",
          "name": "东三省",
          "original": "東三省",
          "dialectName": "关东方言",
          "dialectNameBasis": "推断。清代文献无东北汉语方言专名，只通称「关东」",
          "coordinates": [
            [
              38.857,
              121.2469
            ],
            [
              40.9707,
              119.2569
            ],
            [
              48.6209,
              116.775
            ],
            [
              49.535,
              117.5536
            ],
            [
              52.9337,
              122.6959
            ],
            [
              52.7062,
              124.6252
            ],
            [
              47.9614,
              134.2664
            ],
            [
              47.1243,
              133.7866
            ],
            [
              43.0704,
              130.6876
            ],
            [
              41.5764,
              127.8525
            ],
            [
              39.1803,
              122.6838
            ],
            [
              38.9,
              121.6767
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-dilizhi-xu"
          ],
          "basis": "以《清史稿·地理志序》「奉天、吉林、黑龙江改为东三省」为代理，取今辽宁省、吉林省、黑龙江省全境并加内蒙古自治区呼伦贝尔市；证据 B 级（《地理志序》为概述，未给方言材料，东三省具体卷次本次未能核实），缺口：东三省在清代是汉语、满语、蒙古语接触带，无汉语方言文献可依；大连长海县为海岛飞地（139.0 km²），构成分量 2。"
        },
        {
          "id": "qing-guangzhou",
          "kind": "region",
          "name": "广东·广州府",
          "original": "廣東·廣州府",
          "dialectName": "广州语",
          "dialectNameBasis": "屈大均《广东新语》：「广州语多与吴趋相近」",
          "coordinates": [
            [
              22.0155,
              112.7065
            ],
            [
              23.91,
              112.824
            ],
            [
              23.6629,
              114.127
            ],
            [
              22.9353,
              113.8741
            ],
            [
              22.2254,
              113.5905
            ],
            [
              22.0339,
              113.2753
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "以候选清单所列清代广州府领南海、番禺、顺德、东莞、从化、龙门、新宁、增城、香山、新会、三水、清远、花县十三县为代理，取今广州市、东莞市、中山市、珠海市全境及佛山市南海区、禅城区、顺德区、三水区、江门市新会区、蓬江区、江海区、台山市、惠州市龙门县、清远市清城区、清新区；证据 A 级（屈大均《广东新语》卷十一「土言」以「广州」为地域单元给出地域词），缺口：《广东新语》为康熙初年著作，只覆盖广州一府；新安县（今深圳市与香港）按候选清单未计入，且香港无几何。"
        },
        {
          "id": "qing-chaozhou",
          "kind": "region",
          "name": "广东·潮州府·海丰县",
          "original": "廣東·潮州府·海豐縣",
          "dialectName": "潮语",
          "dialectNameBasis": "《清稗类钞》有「潮语」条；《广东新语》海丰近潮",
          "coordinates": [
            [
              22.962,
              115.2742
            ],
            [
              24.344,
              116.6521
            ],
            [
              23.8348,
              116.9071
            ],
            [
              23.4367,
              117.0591
            ],
            [
              23.0289,
              116.2208
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "以候选清单所列清代潮州府领海阳、潮阳、揭阳、饶平、澄海、普宁、丰顺、大埔八县及惠州府海丰县为代理，取今潮州市、汕头市、揭阳市全境及梅州市丰顺县、大埔县、汕尾市海丰县；证据 A 级（屈大均《广东新语》卷十一「土言」记海丰滨海与山区方言差异并附词表），缺口：《广东新语》只写海丰一县，未覆盖潮州府全境；惠来县按候选清单未计入；海丰县与南澳县为飞地，构成连通分量 2、3。"
        },
        {
          "id": "qing-qiongzhou",
          "kind": "region",
          "name": "广东·琼州府",
          "original": "廣東·瓊州府",
          "dialectName": "琼语",
          "dialectNameBasis": "屈大均《广东新语》：「琼语有数种」",
          "coordinates": [
            [
              18.2712,
              109.5836
            ],
            [
              18.371,
              109.1201
            ],
            [
              18.9969,
              108.8151
            ],
            [
              19.2272,
              108.9916
            ],
            [
              19.5813,
              109.3867
            ],
            [
              19.8125,
              109.7111
            ],
            [
              19.9104,
              110.2255
            ],
            [
              19.9596,
              110.5144
            ],
            [
              19.7491,
              110.7849
            ],
            [
              18.8321,
              110.319
            ],
            [
              18.3662,
              109.7284
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "以候选清单所列清代琼州府领琼山、澄迈、临高、定安、文昌、会同、乐会、万州、陵水、崖州、感恩、昌化十二州县为代理，取今海南省全境；证据 A 级（屈大均《广东新语》卷十一「土言」以「黎岐人」「蛋人」为地域人群标签给出词表），缺口：此区主体是黎语与蛋家话，非汉语方言，清代海南汉语方言（琼文话）的分布无文献可依；儋州市无区县级单元，以整市代理。"
        },
        {
          "id": "qing-shanxi",
          "kind": "region",
          "name": "山西",
          "original": "山西",
          "dialectName": "晋音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「晋音无真文」",
          "coordinates": [
            [
              34.7055,
              110.6059
            ],
            [
              34.8872,
              110.4761
            ],
            [
              36.7311,
              110.6057
            ],
            [
              38.8802,
              111.1294
            ],
            [
              39.1988,
              111.347
            ],
            [
              40.0001,
              112.4077
            ],
            [
              40.2608,
              113.1785
            ],
            [
              40.3829,
              114.1503
            ],
            [
              39.37,
              114.2015
            ],
            [
              35.6832,
              113.3311
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-60"
          ],
          "basis": "以《清史稿》卷六〇·志三十五地理七山西所辖太原、汾州、潞安、泽州、平阳、蒲州、大同、朔平、宁武九府及辽、沁、平定、解、绛、隰、霍、忻、代、保德十直隶州为代理，取今山西省全境；证据 B 级（该卷无风俗、方言记载，清代晋语材料本次未能核实），缺口：归化城、萨拉齐、清水河、丰镇、托克托、宁远、和林格尔、兴和、陶林、武川、五原、东胜十二厅今属内蒙古，按今省域未计入，故本条略小于清代山西省域。"
        },
        {
          "id": "qing-shaanxi",
          "kind": "region",
          "name": "陕西",
          "original": "陝西",
          "dialectName": "秦音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「秦音无东钟」",
          "coordinates": [
            [
              31.9377,
              109.4463
            ],
            [
              32.9083,
              106.134
            ],
            [
              33.3777,
              106.1513
            ],
            [
              37.3784,
              107.7425
            ],
            [
              39.1798,
              110.8561
            ],
            [
              33.407,
              110.7518
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-63"
          ],
          "basis": "以《清史稿》卷六三·志三十八地理十陕西所辖西安、同州、凤翔、汉中、兴安、延安、榆林七府及乾、商、邠、鄜、绥德五直隶州为代理，取今陕西省全境；证据 B 级（该卷无风俗、方言记载，清代关中方言材料本次未能核实），缺口：孝义、宁陕、潼关、留坝、定远、佛坪、汉阴七厅系乾嘉以后新设，其中佛坪厅在 CHGIS 点位层无匹配；渭南市临渭区等个别县级单元几何缺失，只作整省代理。"
        },
        {
          "id": "qing-gansu",
          "kind": "region",
          "name": "甘肃",
          "original": "甘肅",
          "dialectName": "陇右方言",
          "dialectNameBasis": "推断。「陇右」是甘肃旧时别称，清代无甘肃方言专名",
          "coordinates": [
            [
              32.9422,
              104.7737
            ],
            [
              40.3609,
              94.1216
            ],
            [
              40.726,
              95.7712
            ],
            [
              40.3726,
              99.1732
            ],
            [
              39.18,
              106.6494
            ],
            [
              36.0015,
              108.2979
            ],
            [
              35.4058,
              108.3624
            ],
            [
              33.2801,
              105.6263
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-64"
          ],
          "basis": "以《清史稿》卷六四·志三十九地理十一甘肃所辖兰州、平凉、巩昌、庆阳、宁夏、西宁、凉州、甘州八府及泾、固原、阶、秦、肃、安西六直隶州、化平川直隶厅为代理，取今甘肃省、宁夏回族自治区全境并加青海省西宁、海东及海北门源、海南贵德、黄南同仁（清代西宁府）；证据 B 级（该卷无风俗、方言记载，清代陇右方言材料本次未能核实），缺口：同卷明载光绪十二年新疆改建行省、割迪化镇西往属，故新疆不计入；甘南州仅存临潭县、定西缺安定区与通渭县，县级几何缺失使本条偏小。"
        },
        {
          "id": "qing-anhui",
          "kind": "region",
          "name": "安徽",
          "original": "安徽",
          "dialectName": "安徽土音",
          "dialectNameBasis": "《清稗类钞》：「福建、安徽土音」",
          "coordinates": [
            [
              29.6636,
              118.078
            ],
            [
              30.1035,
              116.2422
            ],
            [
              32.9065,
              115.2363
            ],
            [
              33.2246,
              115.3873
            ],
            [
              33.7782,
              115.8004
            ],
            [
              34.4497,
              116.4089
            ],
            [
              33.5405,
              117.8786
            ],
            [
              32.7152,
              118.9628
            ],
            [
              30.888,
              119.352
            ],
            [
              29.868,
              118.5633
            ],
            [
              29.7416,
              118.2912
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-59"
          ],
          "basis": "以《清史稿》卷五九·志三十四地理六安徽所辖安庆、庐州、凤阳、颍州、徽州、宁国、池州、太平八府及广德、滁、和、六安、泗五直隶州为代理，取今安徽省全境；证据 B 级（该卷无风俗、方言记载，清代徽语与江淮官话材料本次未能核实），缺口：泗州直隶州所领盱眙、天长、五河今属江苏，按今省域未计入；CHGIS 点位层把太平府治所误配到广西崇左江州区，当涂县已在清单内。"
        },
        {
          "id": "qing-zhejiang",
          "kind": "region",
          "name": "浙江",
          "original": "浙江",
          "dialectName": "越语",
          "dialectNameBasis": "李渔《闲情偶寄》：「吴有吴音，越有越语」",
          "coordinates": [
            [
              27.3988,
              120.4421
            ],
            [
              27.6274,
              119.1454
            ],
            [
              28.5785,
              118.5948
            ],
            [
              29.1869,
              118.3203
            ],
            [
              30.979,
              119.8084
            ],
            [
              30.9023,
              120.898
            ],
            [
              30.6998,
              122.2735
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ],
            [
              28.1726,
              121.2556
            ],
            [
              27.9086,
              121.0465
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-65",
            "mingqing-minxiaoji",
            "tongsu-04"
          ],
          "basis": "以《清史稿》卷六五·志四十地理十二浙江所辖杭州、嘉兴、湖州、宁波、绍兴、台州、金华、衢州、严州、温州、处州十一府及定海直隶厅为代理，取今浙江省全境；证据 A 级（周亮工《闽小记》卷一记温州府乐清县「樂清人呼為沙蒜」，翟灝《通俗编》卷四记入浙所闻「补代」之语讹，二者均为清代浙江方言的直接记录），缺口：两条材料一及乐清一县、一及一次舟行所闻，未覆盖全省；定海直隶厅即今舟山四县区，为海岛飞地，形成 3 个额外连通分量。"
        },
        {
          "id": "qing-jiangxi",
          "kind": "region",
          "name": "江西",
          "original": "江西",
          "dialectName": "江右方言",
          "dialectNameBasis": "李渔《闲情偶寄》：「江右之方言」",
          "coordinates": [
            [
              24.7702,
              114.7216
            ],
            [
              24.8464,
              114.508
            ],
            [
              25.6759,
              114.1872
            ],
            [
              27.5152,
              113.7185
            ],
            [
              28.9972,
              114.4331
            ],
            [
              29.627,
              115.4496
            ],
            [
              29.8314,
              116.6158
            ],
            [
              29.3246,
              117.7747
            ],
            [
              28.7557,
              118.1587
            ],
            [
              28.3622,
              118.2661
            ],
            [
              24.9025,
              115.6548
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-66"
          ],
          "basis": "以《清史稿》卷六六·志四十一地理十三江西所辖南昌、饶州、广信、南康、九江、建昌、抚州、临江、瑞州、袁州、吉安、赣州、南安十三府及宁都直隶州为代理，取今江西省全境；证据 B 级（该卷无风俗、方言记载，清代赣语材料本次未能核实），缺口：莲花、定南、虔南、铜鼓四厅系乾嘉以后新设；CHGIS 点位层把临江府治所误配到黑龙江同江市，樟树市已在清单内。"
        },
        {
          "id": "qing-hubei",
          "kind": "region",
          "name": "湖北",
          "original": "湖北",
          "dialectName": "楚方言（江汉）",
          "dialectNameBasis": "推断。李渔《闲情偶寄》以「楚」为语音各别之地，无湖北专名",
          "coordinates": [
            [
              29.4223,
              109.2335
            ],
            [
              29.7342,
              108.9935
            ],
            [
              30.2352,
              108.8166
            ],
            [
              33.0437,
              110.1376
            ],
            [
              32.8622,
              110.7244
            ],
            [
              31.5729,
              114.2985
            ],
            [
              31.214,
              115.0775
            ],
            [
              30.8685,
              115.7612
            ],
            [
              29.9946,
              115.9298
            ],
            [
              29.227,
              113.8416
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-67"
          ],
          "basis": "以《清史稿》卷六七·志四十二地理十四湖北所辖武昌、汉阳、黄州、安陆、德安、荆州、襄阳、郧阳、宜昌、施南十府及荆门直隶州、鹤峰直隶厅为代理，取今湖北省全境；证据 B 级（该卷无风俗、方言记载，清代湖北方言材料本次未能核实），缺口：施南府（今恩施州）在 CHGIS 点位层无匹配；孝感市汉川市几何缺失，以整市残片补足。"
        },
        {
          "id": "qing-sichuan",
          "kind": "region",
          "name": "四川",
          "original": "四川",
          "dialectName": "蜀方言",
          "dialectNameBasis": "李渔列「蜀」为乡音各别之地；《清稗类钞》有成都方言条",
          "coordinates": [
            [
              26.4511,
              101.7061
            ],
            [
              28.7309,
              99.3175
            ],
            [
              33.1904,
              98.1937
            ],
            [
              33.6572,
              102.8872
            ],
            [
              31.8844,
              108.7306
            ],
            [
              31.5057,
              109.3486
            ],
            [
              31.1174,
              109.897
            ],
            [
              28.4935,
              109.0123
            ],
            [
              26.5699,
              102.7339
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-69",
            "sichuan"
          ],
          "basis": "以《清史稿》卷六九·志四十四地理十六四川所辖成都、重庆、保宁、顺庆、叙州、夔州、龙安、宁远、雅州、潼川、嘉定、绥定、康定、巴安、登科十五府及邛、绵、资、茂、忠、酉阳、眉、泸、永宁九直隶州、松潘、石砫、理番三直隶厅为代理，取今四川省、重庆市全境；证据 A 级（周及徐《传播与演变——明代以来四川方言形成概述》以成都话与川西交界的形成说明清前期四川方言格局），缺口：康定、巴安、登科三府与松潘、理番、懋功屯务厅系川边改流之地，材料只及成都与川西一隅；成都市有区县几何缺失，以整市残片补足。"
        },
        {
          "id": "qing-guangxi",
          "kind": "region",
          "name": "广西",
          "original": "廣西",
          "dialectName": "桂语",
          "dialectNameBasis": "《清稗类钞》有「桂语」「桂林正音」条",
          "coordinates": [
            [
              21.4154,
              109.1371
            ],
            [
              21.6182,
              108.0572
            ],
            [
              22.0913,
              106.8297
            ],
            [
              23.2442,
              105.8228
            ],
            [
              24.3898,
              105.087
            ],
            [
              24.6773,
              105.2984
            ],
            [
              26.0642,
              110.5847
            ],
            [
              25.933,
              111.0124
            ],
            [
              24.3316,
              111.7721
            ],
            [
              23.2289,
              111.2736
            ],
            [
              22.9236,
              111.0173
            ],
            [
              21.5491,
              109.4719
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-73"
          ],
          "basis": "以《清史稿》卷七三·志四十八地理二十广西所辖桂林、柳州、庆远、思恩、泗城、平乐、梧州、浔州、南宁、太平、镇安十一府及郁林、归顺二直隶州、百色、上思二直隶厅为代理，取今广西壮族自治区全境；证据 B 级（该卷无风俗、方言记载，清代广西方言材料本次未能核实），缺口：清代廉州府（今北海、钦州、防城港）属广东，按今省域未计入；土州二十四、土县四、土司十三无对应县级单元。"
        },
        {
          "id": "qing-yunnan",
          "kind": "region",
          "name": "云南",
          "original": "雲南",
          "dialectName": "滇南方言",
          "dialectNameBasis": "推断。清代云南方言写本《滇南同音字汇》即以「滇南」名其地",
          "coordinates": [
            [
              21.7336,
              101.4516
            ],
            [
              21.9574,
              100.3297
            ],
            [
              22.2907,
              99.4681
            ],
            [
              24.0353,
              97.8055
            ],
            [
              27.8876,
              98.5028
            ],
            [
              28.3501,
              99.024
            ],
            [
              28.5086,
              104.2186
            ],
            [
              27.8882,
              105.0419
            ],
            [
              23.7068,
              105.7406
            ],
            [
              23.223,
              104.8928
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-74"
          ],
          "basis": "以《清史稿》卷七四·志四十九地理二十一云南所辖云南、大理、丽江、楚雄、永昌、顺宁、曲靖、东川、昭通、澂江、临安、广南、开化、普洱十四府及武定、镇雄、广西、元江四直隶州（镇雄于光绪二十四年升直隶厅）、永北、蒙化、景东、镇沅、镇边五直隶厅为代理，取今云南省全境；证据 B 级（该卷无风俗、方言记载，清代云南方言材料本次未能核实），缺口：土府一、土州三、土司十八无对应县级单元；滇西、滇南边界曲折，环面积与县并集面积之比 1.24 偏松。"
        },
        {
          "id": "qing-guizhou",
          "kind": "region",
          "name": "贵州",
          "original": "貴州",
          "dialectName": "黔方言",
          "dialectNameBasis": "李渔《闲情偶寄》列「黔」为声音各别之地",
          "coordinates": [
            [
              24.922,
              105.8275
            ],
            [
              24.9992,
              104.8486
            ],
            [
              26.9093,
              104.1295
            ],
            [
              28.491,
              105.9129
            ],
            [
              28.9309,
              107.6058
            ],
            [
              28.622,
              108.3335
            ],
            [
              28.1249,
              109.0321
            ],
            [
              27.7191,
              109.2051
            ],
            [
              26.9214,
              109.2505
            ],
            [
              26.1541,
              109.062
            ],
            [
              25.7158,
              108.7186
            ],
            [
              25.3978,
              107.9197
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-75"
          ],
          "basis": "以《清史稿》卷七五·志五十地理二十二贵州所辖贵阳、安顺、都匀、镇远、思南、思州、铜仁、遵义、石阡、黎平、大定、兴义十二府及平越直隶州、松桃直隶厅为代理，取今贵州省全境；证据 B 级（该卷无风俗、方言记载，清代贵州方言材料本次未能核实），缺口：赤水、盘州二厅曾升直隶厅，光绪三十四年降厅仍隶大定、兴义二府；土司五十三无对应县级单元；遵义府清雍正间改隶贵州，明代属四川。"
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
