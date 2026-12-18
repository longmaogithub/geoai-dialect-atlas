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
      "扬雄《方言》卷六",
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
      "赵彦卫《云麓漫钞》卷三",
      "https://zh.wikisource.org/wiki/雲麓漫鈔"
    ],
    "song-lengzhai-1": [
      "释惠洪《冷斋夜话》卷一「诗多用方言」",
      "https://zh.wikisource.org/wiki/冷齋夜話/卷一"
    ],
    "song-jilei-xia": [
      "庄绰《鸡肋编》卷下",
      "https://www.gutenberg.org/cache/epub/27398/pg27398-images.html"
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
      "郦道元《水经注》卷三十八「資水」",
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
    ],
    "xianqing-xiyong-4": [
      "李渔《闲情偶寄》声容部·习技第四「正音」（清康熙间刻本）",
      "https://zh.wikisource.org/wiki/閑情偶寄/聲容部/習技第四"
    ],
    "xianqing-binbai-4": [
      "李渔《闲情偶寄》词曲部·宾白第四（清康熙间刻本）",
      "https://zh.wikisource.org/wiki/閑情偶寄/詞曲部/賓白第四"
    ],
    "qingbaileichao-046": [
      "徐珂《清稗类钞》方言类（民国六年成书，材料多出晚清）",
      "https://zh.wikisource.org/wiki/清稗類鈔/046"
    ],
    "suitang-jiutangshu-40": [
      "刘昫等《旧唐书》卷四十·地理志三（淮南道、江南道、陇右道）",
      "https://zh.wikisource.org/wiki/舊唐書_(維基文庫點校本)/卷40"
    ],
    "nanshi-47": [
      "李延寿《南史》卷四十七·列传第三十七《胡谐之传》",
      "https://zh.wikisource.org/wiki/南史/卷47"
    ],
    "song-qingxiang-6": [
      "吴处厚《青箱杂记》卷六",
      "https://zh.wikisource.org/wiki/青箱雜記/卷六"
    ],
    "song-zhuzi-138": [
      "朱熹《朱子语类》卷一百三十八",
      "https://zh.wikisource.org/wiki/朱子語類/138"
    ],
    "yuan-yuanshi-61": [
      "宋濂等《元史》卷六十一·地理志四（云南诸路行中书省）",
      "https://zh.wikisource.org/wiki/元史_(維基文庫點校本)/卷061"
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
          "basis": "“李父”条并举四个旧国名。取豫东、皖北至楚地北缘。范围待考裁决（2026-12-18）：保持待考。理由：本条在 data/historical-tracks.json 里 role 为 broad（泛称），泛称记录本就不定义范围；《方言》“李父”条只并举陳、魏、宋、楚四个旧国名，未给任何政区或水系限定，四个旧国在汉代分属淮陽國、魏郡、梁國、楚國等互不相邻的建置，取并集会横跨兗、豫、冀、徐四部，并与 han-zhaowei、han-songlu、han-nanchu 三条重合。basis 原有的“取豫东、皖北至楚地北缘”是编者推断，无文献依据。",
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
          "basis": "据“李耳”等异名所系的江、淮水系及南楚旧称，概示江淮与长江中游南侧。范围可与邻条重叠。范围待考裁决（2026-12-18）：保持待考。理由一，本条依据的是“李耳”等异名所系的江、淮水系与南楚旧称，水系名加通称并举，不是政区名；sources 只有 fangyan，未引《漢書》，原 basis 也无定位参考。理由二，《漢書·地理志下》吴地条与楚地条是分野归类且各自跨刺史部（吴地条八郡含徐州的臨淮郡，楚地条含益州的漢中郡与豫州的汝南郡），取并集会同时覆盖 han-wuyang、han-nanchu、han-jingyang 三条，属《方言》自身的多重切分。理由三，《方言》卷九“矛，吳揚江淮南楚五湖之間謂之鍦”把吳揚、江淮、南楚、五湖并列，四者互不构成上下层级，无法据此切出独立范围。",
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
          "dialectNameBasis": "《方言》卷一径称「秦晉語也」；郭注「秦舊都，今扶風雍丘也。晉舊都，今太原晉陽也」定点",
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
          "basis": "《方言》使用最多的地域限定之一，如卷一「秦晉之間凡好而輕者謂之娥」「逝，秦晉語也」「自關而西秦晉之故都曰妍」、卷五「秦晉之郊謂之㿿」、卷六「周晉秦隴謂之公，或謂之翁」。郭璞注以「秦舊都，今扶風雍丘也。晉舊都，今太原晉陽也」定其两端；《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西」。据此概示渭水中下游至汾水流域。定位参考：京兆尹、弘农郡、河东郡、太原郡、上党郡、雁门郡、陇西郡、天水郡、安定郡、北地郡、上郡（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：天水郡在现代县几何无落点，本轮 keep 不重算现代县，故不阻断；右扶风核心区（雍县、美阳县）缺位同理，若日后重算须人工指定现代县。范围待考裁决（2026-12-18）：保持待考。理由一，本条在 data/historical-tracks.json 里 role 为 broad（泛称）；郭璞注只给“秦舊都，今扶風雍丘也。晉舊都，今太原晉陽也”两个定点，两端之间是连续过渡带，《方言》并未给出中间界限。理由二，《漢書·地理志下》秦地条“其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡、西河、安定、天水、隴西”是分野归类，跨司隸、涼州与并州（西河郡、上郡），同条“皆宜屬焉”的名单里还混有益州诸郡。理由三，本条 qaResolution 已自认天水郡在现代县几何无落点、右扶风核心区（雍县、美阳县）缺位。理由四，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部单位，仓库无“汉郡县名→今县级单元”对照表。",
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
          "dialectNameBasis": "《方言》卷一郭注「岱，太山」；卷十「東齊謂之顙」；卷五「齊右平原以東」",
          "placeId": "东齐海岱",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-5",
            "fangyan-6",
            "fangyan-7",
            "fangyan-8",
            "fangyan-10",
            "fangyan-11",
            "guopu",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「東齊海岱之間曰靖」、卷五「齊之東北海岱之間謂之儋」、卷八「東齊海岱謂之螔䗔」等条；卷十「𩔣、頟、顏，顙也……中夏之謂頟，東齊謂之顙」以「東齊」与「中夏」对举。郭注「岱，太山」把「海岱」直接锚在泰山郡。《汉书·地理志下》齐地条「東有甾川、東萊、琅邪、高密、膠東，南有泰山、城陽」。据此概示泰山以东至胶东半岛。定位参考：齐国、北海郡、东莱郡、琅邪郡、胶东国、济南郡、泰山郡（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：琅邪郡治所 52.8 km 歧义（东武／黄岛区），本轮 keep 不重算几何，不阻断；若日后重算现代县须先人工裁定。范围待考裁决（2026-12-18）：保持待考。理由一，“東齊海岱之間”是地理通称加山名（郭璞注“岱，太山”），不是政区名。理由二，《漢書·地理志下》齊地条“東有甾川、東萊、琅邪、高密、膠東，南有泰山、城陽，北有千乘，清河以南，勃海之高樂、高城、重合、陽信，西有濟南、平原，皆齊分也”是分野归类，跨青州、冀州（清河以南、勃海部分县）与兗州（泰山郡）。理由三，定位参考列齐国、北海郡、東萊郡、琅邪郡、膠東國、濟南郡、泰山郡，既漏了齊地条点名的甾川國、高密國、城陽國、千乘郡、平原郡，又把《漢書·地理志》元始二年断限内的“齊郡”（縣十二）写作“齐国”。理由四，本条 qaResolution 已记琅邪郡治所五十二点八公里歧义（東武／黄岛区）未裁定。理由五，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部单位，仓库无“汉郡县名→今县级单元”对照表。",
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
          "dialectNameBasis": "《方言》卷一、卷三、卷五屡以「趙魏之間」为区",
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
          "basis": "《方言》卷一「自關而東趙魏之間謂之黠，或謂之鬼」「趙魏燕代之間曰姝，或曰妦」、卷三「自關而東趙魏之間謂之孿生」「趙魏之郊謂之大芥」、卷五「自關而東趙魏之間曰椷，或曰盞，或曰䀀」「趙魏之間謂之椸」。据《汉书·地理志下》赵地条「北有信都、真定、常山、中山…南至浮水、繁陽、內黃、斥丘」与魏地条「其界自高陵以東，盡河東、河內」，概示漳河以南、黄河以北的冀南豫北一带。定位参考：赵国、魏郡、常山郡、巨鹿郡、广平郡、清河国、勃海郡、河间国、中山国、真定国、广川国（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：河间国、中山国、真定国、广川国严格说属「燕赵」而非「赵魏」，提案列入是为与 han-zhaoweiyandai 形成层级，该动机不成立（han-zhaoweiyandai 本轮 defer）；本轮 keep 不改单元表，若日后按最小范围收窄，须同步复核承袭表上屏边 han-zhaowei → nanbei-ye（A 级）。范围待考裁决（2026-12-18）：保持待考。理由一，《漢書·地理志下》趙地条与魏地条是分野归类而非刺史部名单，两条合起来横跨冀州、并州（太原、定襄、雲中、五原、上黨）、司隸（魏地条“其界自高陵以東，盡河東、河內”）、兗州（陳留郡）与豫州（汝南、潁川、河南部分县），收不成一部之域。理由二，趙地条本身是把不同郡国拆开取部分县——“北有信都、真定、常山、中山”“東有廣平、鉅鹿、清河、河間”“南至浮水、繁陽、內黃、斥丘”，边界无法逐县划定。理由三，本条 qaResolution 已自认河間國、中山國、真定國、廣川國属“燕赵”而非“赵魏”，定位参考与记录名不自洽；且廣川國在《漢書·地理志》元始二年断限内已不存，廣川是信都國属县（信都國縣十七），定位参考含过时建置。理由四，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部单位，仓库无“汉郡县名→今县级单元”对照表。",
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
          "dialectNameBasis": "《方言》卷十一径称「西南梁益之間」；卷五「西南蜀漢之郊」可互证",
          "placeId": "梁益之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-4",
            "fangyan-5",
            "fangyan-6",
            "fangyan-11",
            "fangyan-12",
            "hanshu-28x"
          ],
          "basis": "《方言》卷二「梁益之間凡人言盛及其所愛曰偉其肥𦟠謂之䑋」、卷六「梁益之間瞋目曰矔」、卷十一「蚍蜉，齊魯之間謂之蚼蟓，西南梁益之間謂之玄蚼，燕謂之蛾蝆」、卷五「俎，几也。西南蜀漢之郊曰杫」、卷十二「水中可居為洲。三輔謂之淤，蜀漢謂之嬖」。《汉书·地理志下》秦地条「南有巴、蜀、廣漢、犍為、武都」。据此概示四川盆地及汉中一带。定位参考：蜀郡、广汉郡、巴郡、汉中郡、犍为郡、越嶲郡、汶山郡、沈黎郡、武都郡（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：犍为郡今地标注「贵州省盐津县东」中「贵州」疑为笔误（盐津实属云南昭通），本轮 keep 不重算，不阻断；若重算须按四川筠连并在 note 记笔误。范围待考裁决（2026-12-18）：保持待考。理由一，“梁益之間”并举梁、益两个刺史部名，是过渡带限定而非任何一级政区；《漢書·地理志上》序只作“改雍曰涼，改梁曰益，凡十三郡，置刺史”，全志郡国条目只记户、口与属县名，无逐郡州属标注，无法从该志逐郡判定哪些郡属“梁益之間”。理由二，《漢書·地理志下》秦地条“南有巴、蜀、廣漢、犍為、武都”属分野归类而非刺史部名单——同条“皆宜屬焉”的名单里同时有司隸的京兆、扶風、馮翊与益州的巴、蜀，不能当作州属依据。理由三，越巂郡、汶山郡、沈黎郡是否计入“梁益之間”无文献依据。理由四，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部九个单位，仓库既有的“面层并集→现代县（县质心被覆盖，或被覆盖面积占比≥0.35）”配方无法复现；仓库内亦无“汉郡县名→今县级单元”对照表。定位参考仍只作定位参考。",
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
          "dialectNameBasis": "《方言》卷五径称「吳揚之間」；卷九「東南丹陽會稽之間」可互证",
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
          "basis": "《方言》卷五「鍑，北燕朝鮮洌水之間或謂之錪，或謂之鉼。江淮陳楚之間謂之錡，或謂之鏤。吳揚之間謂之鬲」把北燕朝鲜、江淮陈楚、吴扬三段并列，是《方言》自己的南北三段式分区；卷八「吳揚之間謂之豬子」、卷九「矛，吳揚江淮南楚五湖之間謂之鍦」「東南丹陽會稽之間謂艖為欚」直接给出郡名。《汉书·地理志下》吴地条「今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也」。据此概示长江下游南岸至太湖、钱塘江流域。定位参考：会稽郡、丹阳郡、广陵国、豫章郡（仅作定位参考，本轮未按政区落地；该年历史政区面层四郡国俱全，未缺）。qaResolution：与新增 han-dongnandanyangkuaiji 在会稽郡、丹阳郡上完全重合，属父子层级；「吳越之間」（卷五）是否与「吳揚之間」同指学界有分歧，本轮不单列。范围待考裁决（2026-12-18）：保持待考。理由一，《漢書·地理志下》吴地条作“今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也”，八郡跨揚州与徐州（臨淮郡），与本条定位参考的四郡国不一致；定位参考是编者取舍。理由二，本条 qaResolution 已自认与 han-dongnandanyangkuaiji 在会稽郡、丹阳郡上完全重合，属父子层级；该条已按历史政区边界图层 Y-0100 府州切片落地为二百四十七个现代县，本条单列会完全重合、父子层级倒置。理由三，han-dongnandanyangkuaiji 的现代县清单已知含福建八十县（会稽郡面层伸入闽地未剔除），复用会放大缺口。理由四，豫章郡、廣陵國在仓库内无现代县级映射，无法逐县说清。",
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
          "dialectNameBasis": "《方言》卷一郭注「湘，水名，今在零陵」；卷六「南楚謂之父，或謂之父老」",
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
          "basis": "《方言》卷一「南楚江湘之間謂之嘽咺」、卷六「𠋢、艾、長，老也……南楚謂之父，或謂之父老」、卷十「凡相竊視南楚謂之闚」「曾、訾，何也。湘潭之原荊之南鄙謂何為曾，或謂之訾」。郭璞注以「西楚，謂今汝南彭城」与南楚相别，并以「湘，水名，今在零陵」把「南楚」锚在零陵郡。据江湘、沅湘等水系限定，概示洞庭湖流域至湘资流域一带。定位参考：长沙国、桂阳郡、零陵郡、武陵郡（仅作定位参考，本轮未按政区落地；该年历史政区面层四郡国俱全，未缺）。qaResolution：无。范围待考裁决（2026-12-18）：保持待考。理由一，“南楚”是通称而非政区名，《方言》只以“江湘之間”“湘潭之原荊之南鄙”一类水系与方位语限定，郭璞注仅以“湘，水名，今在零陵”定点一处。理由二，《漢書·地理志下》楚地条“今之南郡、江夏、零陵、桂陽、武陵、長沙及漢中、汝南郡，盡楚分也”是分野归类，跨荊州、益州（漢中郡）与豫州（汝南郡），不是刺史部名单。理由三，定位参考的长沙國、零陵郡、武陵郡已由 han-yuanxiangzhinan 按历史政区边界图层 Y-0100 府州切片落地为一百五十六个现代县，本条单列会与之完全重合、父子层级倒置；剩下的桂陽郡（縣十一：郴、臨武、便、南平、耒陽、桂陽、陽山、曲江、含洭、湞陽、陰山）在仓库内无现代县级映射，无法逐县说清。",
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
          "basis": "《方言》卷十「𩔣、頟、顏，顙也。湘江之間謂之𩔣，中夏之謂頟，東齊謂之顙，汝潁淮泗之間謂之顏」，同卷「𣛒，中夏語也」「曾、訾，何也…若中夏言何為也」。中夏为与南楚、东齐相对的通语区，据汝颍淮泗与河洛的并举，概示黄河中游至淮北的中原腹地。范围待考裁决（2026-12-18）：保持待考。理由：“中夏”在《方言》里是与南楚、东齐对举的通语区名，不是地名；卷十原文只作“中夏之謂頟”“若中夏言何為也”，同卷另有“𣛒，中夏語也”，三处都没有政区或水系限定。本条 basis 原有的“据汝颍淮泗与河洛的并举”是编者推断——该条并举的“湘江之間”“東齊”“汝潁淮泗之間”都是被记词形的地域限定，不是中夏本身的四至。按不得靠推断制造范围的口径，保持待考。",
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
          "dialectNameBasis": "《方言》卷十作「湘潭之原荊之南鄙」；郭注「湘，水名，今在零陵」",
          "placeId": "湘潭之原、荆之南鄙",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-10",
            "guopu"
          ],
          "basis": "《方言》卷十「曾、訾，何也。湘潭之原荊之南鄙謂何為曾，或謂之訾，若中夏言何為也」。郭璞注「湘，水名，今在零陵」。据此概示湘水流域至荆地南缘（今湖南中北部至鄂南），与「南楚」条范围部分重叠。定位参考：长沙国、桂阳郡、零陵郡、南郡（仅作定位参考，本轮未按政区落地；该年历史政区面层四郡俱全，未缺）。qaResolution：「湘潭之原」的「原」是平原还是水源学界有不同读法，本条按「湘水上游平原」处理。范围待考裁决（2026-12-18）：保持待考。理由一，“湘潭之原荊之南鄙”是水名加方位语，不是政区名；本条 qaResolution 已自认“原”的读法（平原／水源）学界有分歧，起点即不确定。理由二，定位参考的长沙國、桂陽郡、零陵郡、南郡虽同属荊州，但《漢書·地理志》郡国条目只记户、口与属县名，无逐郡州属标注，四郡与“湘潭之原荊之南鄙”的对应关系无文献依据。理由三，本条与 han-nanchu、han-yuanxiangzhinan 在长沙國、桂陽郡、零陵郡上大面积重合，单列会父子层级倒置。理由四，桂陽郡、南郡在仓库内无现代县级映射，无法逐县说清。",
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
          "dialectNameBasis": "《方言》卷一直称「宋魯語也」",
          "placeId": "宋鲁之间",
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
          "basis": "《方言》卷一「適，宋魯語也」、卷三「東魯謂之菈𦿚」、卷七「宋魯凡相惡謂之諄憎，若秦晉言可惡矣」。《汉书·地理志下》宋地条记宋故地分属魏、齐、楚，卫地条「今之東郡及魏郡黎陽，河內之野王、朝歌，皆衛分也」。据此概示鲁西南至豫东、皖北一带。定位参考：砀郡、济阴郡、山阳郡、鲁县（鲁国）、泰山郡、东平国（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：该年切片无「鲁国」「东平国」「定陶国」（后两者 -52 年才置），本条以鲁县县级点代理鲁国；「宋」在汉初为梁国故地，历史政区图层记为砀郡。范围待考裁决（2026-12-18）：保持待考。理由一，《漢書·地理志下》宋地条作“今之沛、梁、楚、山陽、濟陰、東平及東郡之須昌、壽張，皆宋分也”，与本条定位参考（砀郡、济阴郡、山阳郡、鲁县（鲁国）、泰山郡、东平国）不一致：宋地条无砀郡、无泰山郡、无魯國，却有沛郡、梁國、楚國；定位参考是编者取舍，不是文献名单。理由二，魯地条班固自注“東平、須昌、壽良，皆在濟東，屬魯，非宋地也，當考”，宋、鲁分界连《漢書》自己都存疑。理由三，本条 qaResolution 已自认该年切片无魯國、東平國、定陶國（后两者前五十二年才置），以鲁县县级点代理鲁国，层级不齐。理由四，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部单位，仓库无“汉郡县名→今县级单元”对照表。",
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
          "dialectNameBasis": "《方言》卷一「齊魯曰勗茲」；卷十一「齊魯之間謂之蚼蟓」",
          "placeId": "齐鲁之间",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-2",
            "fangyan-3",
            "fangyan-5",
            "fangyan-11",
            "hanshu-28x"
          ],
          "basis": "《方言》卷一「釗、薄，勉也……自關而東周鄭之間曰勔釗，齊魯曰勗茲」、卷十一「蚍蜉，齊魯之間謂之蚼蟓」、卷三「魯齊之郊謂之蕘」。《汉书·地理志下》齐地条「南有泰山、城陽，北有千乘，清河以南，勃海之高樂、高城、重合、陽信，西有濟南、平原，皆齊分也」。据此概示泰山南北至鲁中、鲁西一带，与 han-dongqi 条东侧重叠。定位参考：齐国、济南郡、泰山郡、鲁县（鲁国）、北海郡、平原郡（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：与 han-dongqi、han-songlu 在齐国／济南郡／泰山郡／鲁国上重合，属《方言》自身的多重切分，须按层级分层并声明重叠。范围待考裁决（2026-12-18）：保持待考。理由一，本条 qaResolution 已自认与 han-dongqi、han-songlu 在齐国／濟南郡／泰山郡／鲁国上重合，属《方言》自身的多重切分，须按层级分层；分层须先有可落地的更小政区，而汉县今地无法逐条核。理由二，齊地条与魯地条合起来跨青州、兗州（泰山郡）、徐州（魯地条“得臨淮之下相、睢陵、僮、取慮”）与冀州（清河以南、勃海部分县）。理由三，定位参考把“鲁县（鲁国）”这一县级点与郡国并列，层级不齐，无法直接并集。理由四，本条 basis 已记历史政区边界图层 Y-0100 府州切片缺定位参考的全部单位，仓库无“汉郡县名→今县级单元”对照表。",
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
          "basis": "《方言》卷一「墳，地大也。青幽之間凡土而高且大者謂之墳」、卷二「青齊兖冀之間謂之葼」。青州、幽州为汉刺史部名，据《汉书·地理志下》燕地条「東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門」与齐地条所列郡国，概示今山东北部至河北北部、辽西一带。范围待考裁决（2026-12-18）：保持待考。理由：本条在 data/historical-tracks.json 里 role 为 broad（泛称）；“青幽之間”并举两个刺史部名，而《漢書·地理志》全志郡国条目只记户、口与属县名，无逐郡州属标注。燕地条“東有漁陽、右北平、遼西，遼東，西有上谷、代郡、雁門，南得涿郡之易、容城、范陽、北新城、故安、涿縣、良鄉、新昌，及勃海之安次，皆燕分也。樂浪、玄菟，亦宜屬焉”跨幽州、并州（代郡、雁門郡）与冀州（涿郡、勃海郡安次），齐地条又跨青州、冀州、兗州，合起来横跨幽、并、冀、青、兖五部，且含樂浪郡、玄菟郡这类远超方言区尺度的单位。",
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
          "dialectNameBasis": "《方言》卷二径称「荆扬之间」；卷十「荊揚之鄙」可互证",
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
          "basis": "《方言》卷二「荊揚之間凡言廣大者謂之恒慨」、卷六「荊揚之間及山之東西雙聾者謂之聳」、卷十「膊，兄也。荊揚之鄙謂之膊」。《汉书·地理志下》楚地条「今之南郡、江夏、零陵、桂陽、武陵、長沙及漢中、汝南郡，盡楚分也」与吴地条「今之會稽、九江、丹陽、豫章、廬江、廣陵、六安、臨淮郡，盡吳分也」。据此概示长江中游至下游。定位参考：南郡、长沙国、桂阳郡、零陵郡、武陵郡（荆）＋会稽郡、丹阳郡、豫章郡、庐江郡、九江郡（扬）（仅作定位参考，本轮未按政区落地；历史政区面层缺庐江郡、九江郡）。qaResolution：与 han-huai、han-wuyang、han-nanchu 大面积重叠，是《方言》自身的多重切分，须声明重叠并按层级分层。范围待考裁决（2026-12-18）：保持待考。理由：本条在 data/historical-tracks.json 里 role 为 broad（泛称）；“荊揚之間”并举两个刺史部名，而《漢書·地理志》全志郡国条目只记户、口与属县名，无逐郡州属标注，卷二十八上序也只给“凡十三郡，置刺史”的总数。楚地条与吴地条是分野归类且各自跨刺史部（楚地条含益州漢中郡、豫州汝南郡，吴地条含徐州臨淮郡），不能当作荊、揚的郡名单。本条 qaResolution 已自认与 han-huai、han-wuyang、han-nanchu 大面积重叠。",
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
          "basis": "《方言》卷三「膠、譎、詐也。涼州西南之間曰膠」。凉州为汉刺史部名，《汉书·地理志下》秦地条「西有金城、武威、張掖、酒泉、敦煌」，又记「自武威以西…初置四郡」。据此概示河西走廊至陇右一带。范围待考裁决（2026-12-18）：保持待考。理由一，《漢書·地理志》全志郡国条目只记户、口与属县名，无逐郡州属标注；卷二十八上序只作“改雍曰涼，改梁曰益，凡十三郡，置刺史”，《晉書·地理志上》概述同一段作“凡爲十三部”，两种表述都只给总数、不给郡名单。理由二，秦地条“西有金城、武威、張掖、酒泉、敦煌”属分野归类，同条“皆宜屬焉”的名单里同时有司隸的京兆、扶風、馮翊与益州的巴、蜀、廣漢、犍為、武都，不能当作涼州郡名单；同条“自武威以西…初置四郡”只记河西四郡的置郡时间。理由三，《晉書·地理志上》涼州条只给“漢置張掖、酒泉、敦煌、武威郡。其後又置金城郡，謂之河西五郡”，未说隴西、天水、安定、北地、武都是否属漢涼州，且该志是晉代政区（涼州統郡八含漢獻帝興平二年才置的西海郡）。理由四，网络二手编制互相矛盾：十郡说含西海郡（该郡不见《漢書·地理志》郡国条，该志以元始二年为断限），八郡说含武都郡而不含北地郡、武威郡。理由五，不得套用 donghan-liangzhou 的一百一十三个现代县：该清单自述以《续汉书·郡国志》凉州刺史部所领陇西、汉阳、武都、金城、安定、北地、武威、张掖、酒泉、敦煌十郡为代理，文本、断限与郡国名（汉阳／天水）都与《漢書》不同。",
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
          "dialectName": "关西方言（三辅）",
          "dialectNameBasis": "《方言》卷十二径称「三輔謂之淤」；卷一「自關而西秦晉之故都曰妍」郭注定点",
          "placeId": "三辅",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "跨地域示意",
          "sources": [
            "fangyan-1",
            "fangyan-12",
            "guopu",
            "hanshu-28x"
          ],
          "basis": "《方言》卷十二「水中可居為洲。三輔謂之淤，蜀漢謂之嬖」直接用「三輔」作区名；卷一「自關而西秦晉之故都曰妍」，郭注「秦舊都，今扶風雍丘也。晉舊都，今太原晉陽也」。《汉书·地理志下》秦地条「其界自弘農故關以西，京兆、扶風、馮翊、北地、上郡」，三輔即京兆、扶风、冯翊三郡。据此概示渭水中下游的关中平原，与 han-changan、han-qinjin 两条范围部分重叠。定位参考：京兆尹、左冯翊、右扶风（仅作定位参考，本轮未按政区落地；历史政区面层缺上述全部单位）。qaResolution：右扶风核心区（雍县、美阳县）缺位，本轮 keep 不改几何则不阻断；三辅完整辖境（京兆 12 县、左冯翊 24 县、右扶风 21 县）须按《汉书·地理志》属县补齐。范围待考裁决（2026-12-18）：保持待考。郡县名单一侧已不缺：三輔即京兆尹、左馮翊、右扶風（《漢書·地理志下》秦地条并举“京兆、扶風、馮翊”；《晉書·地理志上》引《漢書》作“武帝改河上、渭南、中地以爲京兆、馮翊、扶風，是爲三輔也”），属县已逐字核对——京兆尹縣十二：長安、新豐、船司空、藍田、華陰、鄭、湖、下邽、南陵、奉明、霸陵、杜陵；左馮翊縣二十四：高陵、櫟陽、翟道、池陽、夏陽、衙、粟邑、谷口、蓮勺、頻陽、臨晉、重泉、郃陽、祋祤、武城、沈陽、褱德、徵、雲陵、萬年、長陵、陽陵、雲陽；右扶風縣二十一：渭城、槐里、鄠、盩厔、斄、郁夷、美陽、郿、雍、漆、栒邑、隃麋、陳倉、杜陽、汧、好畤、虢、安陵、茂陵、平陵、武功；合计五十七县。缺的是映射一侧：历史政区边界图层 Y-0100 府州切片无京兆尹、左馮翊、右扶風三个单位；仓库无“汉县名→今县级单元”对照表；可查的二手今地表内部自相矛盾（同一来源西汉栏作“鄭縣，今陝西省華陰市西北3里”，魏晋栏作“鄭縣，今陝西省華縣”，两地分属不同现代县），且左馮翊、右扶風两栏今地表未取得；陵邑县（長陵、陽陵、茂陵、平陵、安陵、萬年、雲陵）与祋祤、沈陽、褱德、徵、武城、翟道、斄、郁夷、隃麋、杜陽诸县今地学界有分歧。按映射无法逐条说清即保持范围待考，本条不落地。另注：弘農郡縣十一含上雒、商，西汉三辅不含商洛；donghan-sanfu 的现代县清单自述取自《續漢書·郡國志》且含商洛，不得套用。",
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
          "kind": "unlocated",
          "name": "自关而东",
          "original": "自關而東",
          "dialectName": "",
          "dialectNameBasis": "「自关而东」是《方言》的地域限定而非方言区名（《方言》自己再细分为河济、赵魏、周洛韩魏、周郑四段）",
          "placeId": "自关而东",
          "date": "西汉末前后（扬雄《方言》成书）",
          "precision": "范围待考",
          "sources": [
            "fangyan-1",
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
          "basis": "《方言》常见限定，如卷三「逞、曉、恔、苦，快也。自關而東或曰曉，或曰逞」、卷四「自關而東或謂之襬」、卷九「箭，自關而東謂之矢」。「關」指函谷关，郭璞注以「秦舊都，今扶風…」定关西；关东据周洛韩魏、赵魏、东齐海岱诸条并举，概示黄河中下游至淮泗。《方言》自己把「自關而東」再细分：卷一「自關而東河濟之間謂之媌，或謂之姣」、卷五「自關而東趙魏之間曰椷，或曰盞，或曰䀀」、卷五「繘，自關而東周洛韓魏之間謂之綆，或謂之絡；關西謂之繘綆」、卷九「舟，自關而西謂之船，自關而東或謂之舟，或謂之航」——四段下位区（河济、赵魏、周洛韩魏、周郑）才是分区词，「自關而東」是上位方位限定。"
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
          "basis": "《史记·陈涉世家》记「楚人谓多为夥，故天下传之，夥涉为王，由陈涉始」，是楚地词汇「夥」在秦末汉初已通行并向天下扩散的记录，补《方言》南楚条之外的一条独立西汉证据。以江汉平原至淮河上游概示楚地。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「楚地」为宽泛地域指称，历史政区治所点位库无对应政区；候选 4 点是示意轮廓，逐点无依据，按约定标示意并排除入库。"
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
          "basis": "《说文解字》咺「朝鮮謂兒泣不止曰咺。从口，宣省聲。」；《说文解字》盱「張目也。从目于聲。一曰朝鮮謂盧童子曰盱。」；《说文解字》錪「朝鮮謂釜曰錪。从金典聲。」；《说文解字》癆「朝鮮謂藥毒曰癆。从疒勞聲。」。《说文》「朝鮮」四条（咺、盱、錪、癆）分属口、目、金、疒四部，是《说文》里「朝鮮」出现最集中的一组。历史政区治所点位库的县级点与府州级点全库检索「朝鮮」「樂浪」「玄菟」均为 0 条，时间序列点位不覆盖汉代朝鲜；候选本就不带坐标，kind=unlocated 且无 coordinates，与仓库既有 han-chaoxian（朝鮮洌水之間，unlocated／范围待考）处理一致。"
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
          "basis": "《说文解字》唴「秦晉謂兒泣不止曰唴。从口羌聲。」；《说文解字》蜹「秦晉謂之蜹，楚謂之蚊。从虫芮聲。」；《说文解字》娥「帝堯之女，舜妻娥皇字也。秦晉謂好曰娙娥。从女我聲。」 「秦」「晉」在东汉已不是政区名而是地域旧称，历史政区治所点位库只按政区名建点，无对应条目。"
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
          "basis": "《说文解字》筆「秦謂之筆。从聿从竹。」；《说文解字》榱「秦名爲屋椽，周謂之榱，齊魯謂之桷。从木衰聲。」；《说文解字》楣「秦名屋𣝼聯也。齊謂之檐，楚謂之梠。从木眉聲。」；《说文解字》厃「仰也。从人在厂上。一曰屋梠也，秦謂之桷，齊謂之厃。」；《说文解字》䭡「秦人謂相謁而食麥曰䭡䭓。从食㥯聲。」；《说文解字》眄「目偏合也。一曰衺視也。秦語。从目丏聲。」。同条「周謂之榱」的「周」朝代名／地域名两可，未据此建地域记录，见 pendingVerification。 候选坐标沿用仓库 han-sanfu（三辅）示意多边形，逐点无点位库依据。"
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
          "basis": "《说文解字》咷「楚謂兒泣不止曰噭咷。从口兆聲。」；《说文解字》聿「所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲。」；《说文解字》楣「秦名屋𣝼聯也。齊謂之檐，楚謂之梠。从木眉聲。」；《说文解字》蜹「秦晉謂之蜹，楚謂之蚊。从虫芮聲。」；《说文解字》瘌「楚人謂藥毒曰痛瘌。从疒剌聲。」；《说文解字》飵「楚人相謁食麥曰飵。从食乍聲。」；《说文解字》訏「詭譌也。从言于聲。一曰訏，𧪰。齊、楚謂信曰訏。」。四部丛刊本「蜹」条作「楚謂之蚑」，「瘌」条作「楚人調藥毒」，均为 OCR 讹字；四库全书本与段落版、ctext 一致作「蚊」「謂」，本条从段落版。 「楚」在东汉是文化地域旧称而非政区名，历史政区治所点位库无对应条目。"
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
          "basis": "《说文解字》睇「目小視也。从目弟聲。南楚謂眄曰睇。」；《说文解字》嫷「南楚之外謂好曰嫷。从女隋聲。」；《说文解字》㩃「拔取也。南楚語。从手寒聲。」 「南楚」不是政区名，历史政区治所点位库无对应条目。"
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
          "basis": "《说文解字》喑「宋齊謂兒泣不止曰喑。从口音聲。」 「宋」在东汉无同名政区（点位库梁国 SYS_ID=210767 只存 -202—前180，已亡）。",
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
          "basis": "《说文解字》矔「目多精也。从目雚聲。益州謂瞋目曰矔。」历史政区治所点位库的府州级点在 100—121 窗口内按名称精确命中唯一一条「益州」（SYS_ID=211050，TYPE_CH=州，BEG_YR=25，END_YR=185，PRES_LOC 今四川省广汉县北外乡），即益州刺史部治所（雒县）。另有一条子串命中「益州郡」（SYS_ID=80724，23—224，今云南省晋宁县治东北晋城镇）是南中郡，与刺史部无关，已剔除。",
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
          "basis": "《说文解字》聿「所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲。」历史政区治所点位库的县级点在 100—121 窗口内「吳」命中 2 条，剔除假阳性（吴房县，今河南遂平）后唯一命中吴县（SYS_ID=40404，BEG_YR=23，END_YR=590，PRES_LOC 今江苏苏州市区），与本条自述「《说文》「吳」指吴郡—会稽一带」相符。旁证：点位库会稽郡 SYS_ID=32052（-222—128）治所点与吴县同点（31.3127, 120.6186），汉代会稽郡治吴县；吴郡 SYS_ID=32054（129—548）年代不覆盖 100—121。",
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
          "basis": "《说文解字》姐「蜀謂母曰姐，淮南謂之社。从女且聲。」历史政区治所点位库的府州级点在 100—121 窗口内「蜀」唯一命中蜀郡（SYS_ID=211047，BEG_YR=36，END_YR=288，PRES_LOC 今四川省成都市），与本条自述「《说文》「蜀」指蜀郡（成都一带）」相符；另一条蜀郡 SYS_ID=211046（-316—24）年代不覆盖窗口，蜀郡属国 SYS_ID=211135（122—167）亦不覆盖。",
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
          "basis": "《释名》簂「簂，恢也，恢廓覆髮上也。魯人曰頍；頍，傾也，著之傾近前也。齊人曰幌，飾形貌也。」历史政区治所点位库的县级点在 150—220 窗口内「魯」命中 2 条，剔除假阳性（鲁阳县，今河南鲁山）后唯一命中鲁县（SYS_ID=45180，BEG_YR=-182，END_YR=582，PRES_LOC 今山东曲阜市），与本条自述「「魯」为鲁国（曲阜一带）」相符。点位库全库无「鲁国」条目，鲁县即汉鲁国治所。",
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
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。历史政区治所点位库在 100—121 窗口内「南方」0 命中。按口径 3（宽泛地域指称改 unlocated、保留文字证据、不画几何）改判 kind=unlocated，不写 coordinates。"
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
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。历史政区治所点位库在 100—121 窗口内「東方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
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
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。历史政区治所点位库在 100—121 窗口内「北方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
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
          "basis": "《说文解字》雉「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲。从隹矢聲。」。《说文》雉条是全书唯一一条同时并举六个方位异名的条目，与释名卷五释衣服「褘衣／鷂翬」条可对读。 《说文》雉条「有十四種：盧諸雉，喬雉，鳪雉，鷩雉，秩秩海雉，翟山雉，翰雉，卓雉，伊洛而南曰翬，江淮而南曰搖，南方曰𢏚，東方曰甾，北方曰稀，西方曰蹲」是全书唯一一条同时并举六个方位异名的条目。历史政区治所点位库在 100—121 窗口内「西方」0 命中。按口径 3 改判 kind=unlocated，不写 coordinates。"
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
          "basis": "《释名》𦩍「三百斛曰𦩍𦩍貂也貂短也江南所名短而廣安不傾危者也」 《释名》𦩍条「三百斛曰𦩍，𦩍貂也，貂短也，江南所名短而廣安不傾危者也」。历史政区治所点位库在 150—220 窗口内「江南」0 命中（子串检索亦为 0）。「江南」属口径 3 点名的宽泛地域指称，改判 kind=unlocated，保留文字证据，不画几何。"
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
            "shiming-3",
            "shuowen-3",
            "shuowen-12",
            "shuowen-13"
          ],
          "basis": "以《续汉书·郡国志》徐州刺史部所领东海郡、琅邪国、彭城国、广陵郡、下邳国为代理，取今江苏省徐州、连云港、宿迁、淮安、盐城、扬州、泰州、南通，山东省日照、临沂（除费县、平邑、蒙阴），青岛黄岛、潍坊诸城，安徽省宿州泗县灵璧、滁州天长。证据 A 级：《释名》卷一「天，豫司兗冀以舌腹言之…青徐以舌頭言之」「風，兗豫司冀橫口合脣言之…青徐言風，踧口開脣推氣言之」——「舌头／舌腹」「踧口开唇／横口合唇」是东汉文献中唯一给出明确发音方法差异的一组对立；《释名》卷三「青徐州曰：娪；娪，忤也」「兄，荒也；荒，大也。故青徐人謂兄為荒也」。证据链修复：《说文解字》卷十二甾部「甾：東楚名缶曰甾。象形。凡甾之屬皆从甾」、卷十三土部「圯：東楚謂橋爲圯。从土巳聲」两条「東楚」本次核到原文，补登记 shuowen-12、shuowen-13（两者已在仓库 sources 中登记），dialectName「东楚方言」与原 dialectNameBasis 保留。缺口：《释名》以「青徐」连称，涉及青徐两州、与本条「徐州」范围不符，本条只取徐州部分，连称事实需在图层上另行标注；琅邪国（80—215）治所今临沂市区（开阳），与西汉琅邪郡治东武不同，且该年府州面层缺琅邪国要素（仅点层），未计入。"
        },
        {
          "id": "donghan-liangzhou",
          "kind": "region",
          "name": "凉州",
          "original": "涼州",
          "dialectName": "凉州方言",
          "dialectNameBasis": "《说文》卷三「凉州谓鬻为𩱸」，全书仅此一条以州名直接给出地域音注",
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
          "basis": "以《续汉书·郡国志》凉州刺史部所领陇西、汉阳、武都、金城、安定、北地、武威、张掖、酒泉、敦煌十郡为代理（张掖属国、张掖居延属国无现代县级对应），取今甘肃省兰州、天水、定西、临夏、甘南、平凉、庆阳、白银、武威、金昌、张掖、酒泉、嘉峪关、陇南（除文县），宁夏银川、吴忠、石嘴山、固原、中卫，青海西宁、海东、海北、海南、黄南。证据 A 级：《说文解字》卷三食部「𩱷：涼州謂鬻爲𩱸。从𩰲𥽘聲」，以州名直接给出地域音注，是《说文》地域音注中最明确的一条。缺口：《说文》仅此一条，州内部分布无据；张掖居延属国（今内蒙古额济纳、阿拉善一带）现代县级单元缺失，无法表示。qaResolution：张掖属国、张掖居延属国无条目且居延属国现代县级单元缺失，须在 coverage 标注；与 donghan-qin（秦）在陇西、汉阳、武都、安定、北地上重合。本轮 keep，几何与 precision 不变。"
        },
        {
          "id": "donghan-yizhou-region",
          "kind": "region",
          "name": "益州",
          "original": "益州",
          "dialectName": "巴蜀方言",
          "dialectNameBasis": "《说文》十五卷以「益州」标方音者 3 条（矔、䑋、坥），另有 1 条残缺（䒢「益州云」）与 5 条政区／地理条目；避政区名改取「巴蜀」",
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
          "basis": "以《续汉书·郡国志》益州刺史部所领汉中、巴、广汉、蜀、犍为、牂牁、越巂、益州、永昌九郡及广汉、蜀郡、犍为三属国为代理，取今四川省（阿坝、甘孜仅取汉代设治部分）、重庆市（除巫山、酉阳、秀山）、云南省全省、贵州省大部、陕西省汉中安康、广西百色河池，以及湖北十堰西部、神农架、甘肃陇南文县、贵州铜仁东部。证据 A 级：《说文解字》卷四目部「矔：目多精也。从目雚聲。益州謂瞋目曰矔。」、同卷肉部「䑋：益州鄙言人盛，諱其𦘺謂之䑋。从肉襄聲。」，两条均以「益州」为地域标签；《说文》十五卷中「益州」共见 3 条方音（矔、䑋、卷十三土部「坥：益州部謂螾場曰坥。从土且聲。」）＋1 条残缺（卷一艸部「䒢：昌蒲也。从艸卬聲。益州云。」，文意不完整，本轮不作方音证据）＋5 条政区／地理条目（卷六「棳」「梇」、卷八「伶」、卷十一「滇」「涂」）；「梁益之間」在《说文》十五卷中的出现情况本轮未核，不作结论。缺口：益州南部（牂牁、越巂、益州、永昌）在《说文》中无语料；阿坝、甘孜北部为羌夷地未纳入；汉中在《说文》语料中与巴蜀同俗而政区属益州。"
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
          "dialectName": "南楚音",
          "dialectNameBasis": "《说文》三次以「南楚」标方音（卷四「睇」、卷十二「嫷」「㩃」）",
          "coordinates": [
            [
              25.3893,
              114.0099
            ],
            [
              25.2545,
              114.0287
            ],
            [
              25.3174,
              114.3822
            ],
            [
              25.4182,
              114.53
            ],
            [
              25.2796,
              114.7326
            ],
            [
              25.1726,
              114.6773
            ],
            [
              25.1196,
              114.7261
            ],
            [
              24.9518,
              114.3906
            ],
            [
              24.7478,
              114.3267
            ],
            [
              24.6728,
              114.1697
            ],
            [
              24.5598,
              114.3809
            ],
            [
              24.3958,
              114.4122
            ],
            [
              23.9285,
              113.893
            ],
            [
              23.9648,
              113.5106
            ],
            [
              23.8446,
              113.2617
            ],
            [
              23.959,
              112.9884
            ],
            [
              24.3142,
              112.7609
            ],
            [
              24.2078,
              112.7085
            ],
            [
              24.2137,
              112.6142
            ],
            [
              23.9743,
              112.5675
            ],
            [
              24.1308,
              112.4194
            ],
            [
              24.2712,
              112.4464
            ],
            [
              24.376,
              112.3381
            ],
            [
              24.3983,
              112.246
            ],
            [
              24.2477,
              112.2462
            ],
            [
              24.1826,
              112.1615
            ],
            [
              24.2638,
              112.0708
            ],
            [
              24.1894,
              112.0291
            ],
            [
              24.2358,
              111.9304
            ],
            [
              24.3648,
              112.0571
            ],
            [
              24.6883,
              111.9374
            ],
            [
              24.9153,
              112.1673
            ],
            [
              25.0531,
              112.1415
            ],
            [
              25.0451,
              111.9126
            ],
            [
              25.2188,
              111.9774
            ],
            [
              25.155,
              111.7946
            ],
            [
              25.3254,
              111.6108
            ],
            [
              25.2968,
              111.4648
            ],
            [
              25.4807,
              111.3002
            ],
            [
              25.296,
              111.1215
            ],
            [
              25.1794,
              110.7925
            ],
            [
              25.2166,
              110.7218
            ],
            [
              25.3095,
              110.7388
            ],
            [
              25.3474,
              110.5523
            ],
            [
              25.5009,
              110.5044
            ],
            [
              25.5715,
              110.3408
            ],
            [
              25.7898,
              110.2331
            ],
            [
              25.5389,
              110.1108
            ],
            [
              25.4936,
              109.7771
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.9871,
              109.7182
            ],
            [
              26.0487,
              109.6364
            ],
            [
              25.97,
              109.404
            ],
            [
              25.7235,
              109.2772
            ],
            [
              25.9931,
              109.0505
            ],
            [
              25.8777,
              108.9209
            ],
            [
              25.9643,
              108.8751
            ],
            [
              26.035,
              108.2342
            ],
            [
              26.1672,
              108.2124
            ],
            [
              26.4271,
              108.3239
            ],
            [
              26.6298,
              108.1217
            ],
            [
              26.7761,
              108.1139
            ],
            [
              26.8416,
              108.194
            ],
            [
              27.0369,
              107.898
            ],
            [
              27.1813,
              107.8797
            ],
            [
              27.2612,
              108.0355
            ],
            [
              27.3572,
              107.945
            ],
            [
              27.3321,
              107.8051
            ],
            [
              27.4627,
              107.751
            ],
            [
              27.5791,
              107.9015
            ],
            [
              28.0048,
              107.9294
            ],
            [
              28.0905,
              107.7819
            ],
            [
              28.33,
              107.8091
            ],
            [
              28.3505,
              107.6098
            ],
            [
              28.552,
              107.6333
            ],
            [
              28.9966,
              107.879
            ],
            [
              29.0866,
              108.0731
            ],
            [
              29.0314,
              108.2345
            ],
            [
              29.0951,
              108.3033
            ],
            [
              28.792,
              108.3833
            ],
            [
              28.6771,
              108.3374
            ],
            [
              28.654,
              108.6526
            ],
            [
              28.4731,
              108.6509
            ],
            [
              28.5007,
              108.7127
            ],
            [
              28.3887,
              108.762
            ],
            [
              28.4096,
              108.8187
            ],
            [
              28.7211,
              109.0535
            ],
            [
              28.9273,
              108.981
            ],
            [
              29.3581,
              109.0107
            ],
            [
              29.3255,
              108.9093
            ],
            [
              29.5481,
              108.8773
            ],
            [
              29.8614,
              109.6376
            ],
            [
              30.0139,
              109.7713
            ],
            [
              30.2461,
              110.2715
            ],
            [
              30.1167,
              110.7455
            ],
            [
              30.1558,
              111.1686
            ],
            [
              30.0628,
              111.7482
            ],
            [
              30.1231,
              111.9396
            ],
            [
              30.0767,
              112.1488
            ],
            [
              29.535,
              112.4887
            ],
            [
              29.2121,
              112.4456
            ],
            [
              29.1825,
              112.7158
            ],
            [
              29.4585,
              112.8753
            ],
            [
              29.5095,
              113.0353
            ],
            [
              29.4356,
              113.0687
            ],
            [
              29.4485,
              113.1437
            ],
            [
              29.9033,
              113.6272
            ],
            [
              29.9261,
              113.8068
            ],
            [
              30.0821,
              114.0542
            ],
            [
              29.7236,
              114.1632
            ],
            [
              29.6785,
              114.3478
            ],
            [
              29.4884,
              114.2344
            ],
            [
              29.3937,
              114.3459
            ],
            [
              29.3483,
              114.2543
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.0938,
              113.9467
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.8203,
              114.1458
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.3869,
              114.2546
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.177,
              113.988
            ],
            [
              28.0678,
              114.0367
            ],
            [
              28.0193,
              113.9262
            ],
            [
              27.9556,
              113.9975
            ],
            [
              27.848,
              113.9071
            ],
            [
              27.7586,
              113.9912
            ],
            [
              27.7715,
              114.1209
            ],
            [
              27.5496,
              114.3503
            ],
            [
              27.6121,
              114.4971
            ],
            [
              27.5365,
              114.6261
            ],
            [
              27.6061,
              114.7218
            ],
            [
              27.3644,
              114.7876
            ],
            [
              27.2151,
              114.6141
            ],
            [
              27.1246,
              114.6222
            ],
            [
              27.0793,
              114.4979
            ],
            [
              27.0718,
              114.4187
            ],
            [
              27.2089,
              114.3022
            ],
            [
              27.2188,
              114.0976
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.6215,
              113.9017
            ],
            [
              26.5738,
              114.1022
            ],
            [
              26.1651,
              113.9383
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.0709,
              114.0361
            ],
            [
              25.7291,
              113.9107
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-2",
            "shuowen-4",
            "shuowen-5",
            "shuowen-9",
            "shuowen-12"
          ],
          "basis": "《说文》「南楚」是泛称、未给郡名；四郡范围按《续汉书·郡国志》荆州刺史部江南四郡推定，属政区推定而非文献给出的边界。落地范围：历史政区边界图层 Y0100 府州切片的武陵郡、长沙郡、零陵郡、桂阳郡四郡并集（《后汉书》卷一一二「右荆州刺史部，郡七，縣、邑、侯國百一十七」）。证据 A 级：《说文解字》卷四目部「睇：目小視也。从目弟聲。南楚謂眄曰睇」、卷十二女部「嫷：南楚之外謂好曰嫷。从女隋聲」、卷十二手部「㩃：拔取也。南楚語。从手寒聲」、卷二口部「咷：楚謂兒泣不止曰噭咷。从口兆聲」、卷五虎部「䖘：楚人謂虎爲烏䖘。从虎兔聲」、卷九鬼部「𩴪：鬼俗也。从鬼幾聲。《淮南傳》曰：吳人鬼，越人𩴪」。缺口：《说文》「楚」是泛称，未区分江汉与江湘，两区的方言差异程度并无文献直接支持；「南楚之外」（嫷条）范围不明，未纳入；零陵郡南界与交州桂阳、苍梧的界线只能以政区切分。仓库既有 unlocated 记录 donghan-nanchu（南楚，范围待考）与本条并存，两条不合并、不删除。"
        },
        {
          "id": "donghan-yang-wu",
          "kind": "region",
          "name": "扬州·吴会",
          "original": "揚州·吳會",
          "dialectName": "吴音",
          "dialectNameBasis": "《说文》以「吳」标方音的条目本次核到五条（卷三「聿」、卷四「眮」、卷五「餽」、卷九「𩴪」、卷十三「緍」）；《释名》卷七「江南所名短而廣安不傾危者也」可互证",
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
              30.0293,
              116.9937
            ],
            [
              32.0835,
              118.755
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
              31.9041,
              120.6236
            ],
            [
              31.0885,
              121.7442
            ],
            [
              30.3199,
              122.2312
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shiming-7",
            "shuowen-3",
            "shuowen-4",
            "shuowen-5",
            "shuowen-9",
            "shuowen-13"
          ],
          "basis": "《说文》以「吳」标方音的条目本次核到五条：卷三聿部「聿：所以書也。楚謂之聿，吳謂之不律，燕謂之弗。从𦘒一聲」、卷四目部「眮：吳楚謂瞋目、顧視曰眮。从目同聲」、卷五食部「餽：吳人謂祭曰餽。从食从鬼，鬼亦聲」、卷九鬼部「𩴪：鬼俗也。从鬼幾聲。《淮南傳》曰：吳人鬼，越人𩴪」、卷十三糸部「緍：釣魚𦅾也。从糸昏聲。吳人解衣相被，謂之緍」；《释名》卷七「三百斛曰𦩍，𦩍貂也，貂短也，江南所名短而廣安不傾危者也」可互证。落地范围：历史政区边界图层 Y0100 府州切片的丹阳郡、会稽郡两郡并集（《后汉书》卷一一二「右揚州刺史部，郡六、縣邑、侯國九十二」，100 年无吴郡）。未含吴郡与吴县：吴郡在东汉永建三年（128 年）才分置，100 年该地仍属会稽郡，按裁定删去。缺口：会稽以南（章安、瓯越）在《说文》中以「越人」标签出现，与「吴人」对举，是否另成一区无据；该年会稽郡面层含福建（东冶、候官）一带，本轮不计入：文献标签依据是《说文》里「吴人」与「越人」对举（卷九鬼部「𩴪」条引《淮南传》）、越人标签、《方言》「东瓯之间」这类标签只支持丹阳、会稽一带，《说文》《释名》两部东汉核心语料里没有一条把东冶、候官与丹阳、会稽并举；据此本条以现代县清单 data/historical-region-counties.json 为准，county list 优先于历史政区面层，面层只作参考。仓库既有 site 记录 donghan-wu（吴，县级）与本条并存，两条不合并、不删除。"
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
              30.1035,
              116.2422
            ],
            [
              31.4753,
              115.7669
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
              31.2452,
              117.7918
            ],
            [
              30.5573,
              117.1703
            ],
            [
              30.2413,
              116.6771
            ]
          ],
          "precision": "政区代理示意",
          "date": "东汉",
          "sources": [
            "houhanshu-112",
            "shuowen-4"
          ],
          "basis": "以《续汉书·郡国志》扬州刺史部之九江郡、庐江郡为代理，只取其今安徽部分：合肥、淮南、蚌埠、六安、安庆、滁州（除天长）、芜湖无为、铜陵枞阳；豫章郡不取，理由是东汉文献里豫章没有对应语料。证据 B 级：《说文解字》只有卷四目部「瞯：江淮之间谓眄曰瞯」一条泛称可覆盖九江、庐江，因此本区仅有政区代理。缺口：马鞍山市和县（历阳，九江郡刺史治所）在现代县级单元中缺失，无法表示；庐江郡的寻阳、柴桑等缺口（今江西九江一带）不在本轮取用的现代县级单元内，未计入。"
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
        },
        {
          "id": "han-yuanxiangzhinan",
          "kind": "region",
          "name": "沅湘之南",
          "original": "沅湘之南",
          "dialectName": "沅湘之南方言",
          "dialectNameBasis": "《方言》卷三径称「沅湘之南」；郭注「今長沙人呼野蘓為𦵯，音車轄」把「沅湘之南」锚在长沙",
          "coordinates": [
            [
              25.8958,
              112.2182
            ],
            [
              25.6356,
              112.2506
            ],
            [
              25.3871,
              112.0726
            ],
            [
              25.2693,
              112.0815
            ],
            [
              25.1981,
              111.9968
            ],
            [
              25.2303,
              111.9212
            ],
            [
              25.155,
              111.7946
            ],
            [
              25.3254,
              111.6108
            ],
            [
              25.2968,
              111.4648
            ],
            [
              25.3874,
              111.437
            ],
            [
              25.3944,
              111.3661
            ],
            [
              25.4807,
              111.3002
            ],
            [
              25.296,
              111.1215
            ],
            [
              25.2327,
              110.8718
            ],
            [
              25.1765,
              110.8144
            ],
            [
              25.2128,
              110.7246
            ],
            [
              25.3039,
              110.742
            ],
            [
              25.3468,
              110.6852
            ],
            [
              25.3474,
              110.5523
            ],
            [
              25.5009,
              110.5044
            ],
            [
              25.5873,
              110.3916
            ],
            [
              25.5715,
              110.3408
            ],
            [
              25.7898,
              110.2331
            ],
            [
              25.5389,
              110.1108
            ],
            [
              25.4796,
              109.9443
            ],
            [
              25.4936,
              109.7771
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.9871,
              109.7182
            ],
            [
              26.0487,
              109.6364
            ],
            [
              25.9988,
              109.5244
            ],
            [
              26.0325,
              109.4782
            ],
            [
              25.97,
              109.404
            ],
            [
              25.935,
              109.4298
            ],
            [
              25.8314,
              109.331
            ],
            [
              25.7412,
              109.332
            ],
            [
              25.7235,
              109.2772
            ],
            [
              25.7374,
              109.2035
            ],
            [
              25.8588,
              109.1784
            ],
            [
              25.9931,
              109.0505
            ],
            [
              25.8777,
              108.9209
            ],
            [
              25.9643,
              108.8751
            ],
            [
              25.9314,
              108.7786
            ],
            [
              25.9969,
              108.7101
            ],
            [
              25.9613,
              108.5862
            ],
            [
              26.0444,
              108.2198
            ],
            [
              26.1672,
              108.2124
            ],
            [
              26.2172,
              108.2736
            ],
            [
              26.3849,
              108.279
            ],
            [
              26.4271,
              108.3239
            ],
            [
              26.627,
              108.169
            ],
            [
              26.6298,
              108.1217
            ],
            [
              26.7761,
              108.1139
            ],
            [
              26.8416,
              108.194
            ],
            [
              26.8935,
              108.1722
            ],
            [
              26.9206,
              108.0328
            ],
            [
              27.0333,
              107.9585
            ],
            [
              27.0369,
              107.898
            ],
            [
              27.1273,
              107.924
            ],
            [
              27.1813,
              107.8797
            ],
            [
              27.2612,
              108.0355
            ],
            [
              27.3572,
              107.945
            ],
            [
              27.3321,
              107.8051
            ],
            [
              27.4413,
              107.794
            ],
            [
              27.4627,
              107.751
            ],
            [
              27.5791,
              107.9015
            ],
            [
              27.778,
              107.9452
            ],
            [
              27.8808,
              107.8814
            ],
            [
              28.0048,
              107.9294
            ],
            [
              28.0905,
              107.7819
            ],
            [
              28.33,
              107.8091
            ],
            [
              28.3041,
              107.6336
            ],
            [
              28.3505,
              107.6098
            ],
            [
              28.552,
              107.6333
            ],
            [
              28.7105,
              107.7698
            ],
            [
              28.8768,
              107.7996
            ],
            [
              29.0021,
              107.8832
            ],
            [
              29.0866,
              108.0731
            ],
            [
              29.0314,
              108.2345
            ],
            [
              29.0951,
              108.3033
            ],
            [
              28.792,
              108.3833
            ],
            [
              28.6771,
              108.3374
            ],
            [
              28.6287,
              108.4831
            ],
            [
              28.654,
              108.6526
            ],
            [
              28.6096,
              108.6974
            ],
            [
              28.4731,
              108.6509
            ],
            [
              28.5007,
              108.7127
            ],
            [
              28.3887,
              108.762
            ],
            [
              28.4096,
              108.8187
            ],
            [
              28.7211,
              109.0535
            ],
            [
              28.9273,
              108.981
            ],
            [
              29.3581,
              109.0107
            ],
            [
              29.3255,
              108.9093
            ],
            [
              29.4189,
              108.9332
            ],
            [
              29.4521,
              108.8645
            ],
            [
              29.5481,
              108.8773
            ],
            [
              29.6466,
              109.0529
            ],
            [
              29.6776,
              109.2412
            ],
            [
              29.8614,
              109.5237
            ],
            [
              29.8614,
              109.6376
            ],
            [
              30.0139,
              109.7713
            ],
            [
              30.2357,
              110.2505
            ],
            [
              30.4862,
              110.3244
            ],
            [
              30.5208,
              110.4218
            ],
            [
              30.5563,
              111.0404
            ],
            [
              30.4124,
              111.3786
            ],
            [
              30.3232,
              111.3959
            ],
            [
              30.1939,
              111.3221
            ],
            [
              30.1261,
              111.3826
            ],
            [
              30.0628,
              111.7482
            ],
            [
              30.1231,
              111.9396
            ],
            [
              30.0767,
              112.1488
            ],
            [
              29.9669,
              112.2607
            ],
            [
              29.7419,
              112.3246
            ],
            [
              29.6079,
              112.4593
            ],
            [
              29.4181,
              112.504
            ],
            [
              29.4118,
              112.5485
            ],
            [
              29.3943,
              112.8096
            ],
            [
              29.4891,
              112.9335
            ],
            [
              29.5095,
              113.0353
            ],
            [
              29.437,
              113.0664
            ],
            [
              29.4717,
              113.0875
            ],
            [
              29.4447,
              113.1364
            ],
            [
              29.9033,
              113.6272
            ],
            [
              29.9261,
              113.8068
            ],
            [
              30.0215,
              113.8889
            ],
            [
              30.0821,
              114.0542
            ],
            [
              29.8681,
              114.1694
            ],
            [
              29.7236,
              114.1632
            ],
            [
              29.7185,
              114.2204
            ],
            [
              29.6617,
              114.2488
            ],
            [
              29.6785,
              114.3478
            ],
            [
              29.4884,
              114.2344
            ],
            [
              29.3937,
              114.3459
            ],
            [
              29.3483,
              114.2543
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.0938,
              113.9467
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.9563,
              114.0003
            ],
            [
              28.8471,
              114.061
            ],
            [
              28.8203,
              114.1458
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.4373,
              114.1702
            ],
            [
              28.3869,
              114.2546
            ],
            [
              28.3272,
              114.2479
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.177,
              113.988
            ],
            [
              28.0678,
              114.0367
            ],
            [
              28.0193,
              113.9262
            ],
            [
              27.9556,
              113.9975
            ],
            [
              27.848,
              113.9071
            ],
            [
              27.7586,
              113.9912
            ],
            [
              27.7715,
              114.1209
            ],
            [
              27.6325,
              114.1979
            ],
            [
              27.5496,
              114.3503
            ],
            [
              27.5668,
              114.4646
            ],
            [
              27.6121,
              114.4971
            ],
            [
              27.5365,
              114.6261
            ],
            [
              27.6061,
              114.7218
            ],
            [
              27.3306,
              114.7857
            ],
            [
              27.2188,
              114.6784
            ],
            [
              27.2151,
              114.6141
            ],
            [
              27.1246,
              114.6222
            ],
            [
              27.0815,
              114.5076
            ],
            [
              27.0718,
              114.4187
            ],
            [
              27.2089,
              114.3022
            ],
            [
              27.2286,
              114.1182
            ],
            [
              27.1264,
              114.0003
            ],
            [
              26.8023,
              113.8347
            ],
            [
              26.6215,
              113.9017
            ],
            [
              26.5802,
              114.1
            ],
            [
              26.4147,
              114.0822
            ],
            [
              26.3838,
              114.0288
            ],
            [
              26.1726,
              113.9435
            ],
            [
              26.0871,
              113.8198
            ],
            [
              26.1019,
              113.7805
            ],
            [
              26.047,
              113.7515
            ],
            [
              26.086,
              113.4794
            ],
            [
              25.9417,
              113.0648
            ],
            [
              25.9556,
              112.7663
            ]
          ],
          "precision": "政区代理示意",
          "date": "西汉末前后（扬雄《方言》成书）",
          "sources": [
            "fangyan-3",
            "guopu"
          ],
          "basis": "《方言》卷三「沅湘之南或謂之𦵯」，郭注「今長沙人呼野蘓為𦵯，音車轄。沅，水名，在武陵」把「沅湘之南」锚在长沙与武陵。落地范围：历史政区边界图层 Y-0100 府州切片的武陵郡、长沙国、零陵郡三郡并集（武陵郡当沅水，长沙国、零陵郡当湘水）。未含牂柯郡：牂柯郡是否属「沅湘之南」学界无定说，按裁定收窄为三郡；该年府州面层切片亦无牂柯郡要素（仅点层）。与 han-nanchu、han-xiangtan 范围部分重合。"
        },
        {
          "id": "han-dongnandanyangkuaiji",
          "kind": "region",
          "name": "东南丹阳会稽之间",
          "original": "東南丹陽會稽之間",
          "dialectName": "丹阳会稽方言",
          "dialectNameBasis": "《方言》卷九径称「東南丹陽會稽之間」，是《方言》里唯一直接用两个郡名连举的区名",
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
              30.0293,
              116.9937
            ],
            [
              32.0835,
              118.755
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
              31.9041,
              120.6236
            ],
            [
              31.0885,
              121.7442
            ],
            [
              30.3199,
              122.2312
            ],
            [
              29.8646,
              122.2622
            ],
            [
              28.3918,
              121.4231
            ]
          ],
          "precision": "政区代理示意",
          "date": "西汉末前后（扬雄《方言》成书）",
          "sources": [
            "fangyan-9"
          ],
          "basis": "《方言》卷九「東南丹陽會稽之間謂艖為欚」，是《方言》里唯一一条直接用两个郡名连举的区名，政区落点无歧义。落地范围：历史政区边界图层 Y-0100 府州切片的丹阳郡、会稽郡两郡并集。与 han-wuyang（吴扬之间）在会稽郡、丹阳郡上完全重合，属父子层级，本条为次区；「吳越之間」（卷五）是否与「吳揚之間」同指学界有分歧，本轮不单列。注：该年会稽郡面层含福建（东冶、候官）一带，本轮不计入：文献标签依据是《说文》里「吴人」与「越人」对举（卷九鬼部「𩴪」条引《淮南传》）、越人标签、《方言》「东瓯之间」这类标签只支持丹阳、会稽一带，《说文》《释名》两部东汉核心语料里没有一条把东冶、候官与丹阳、会稽并举；据此本条以现代县清单 data/historical-region-counties.json 为准，county list 优先于历史政区面层，面层只作参考。"
        },
        {
          "id": "han-xutusiqi",
          "kind": "region",
          "name": "徐土邳圻之间",
          "original": "徐土邳圻之間",
          "dialectName": "徐土邳圻方言",
          "dialectNameBasis": "《方言》卷四径称「徐土邳圻之間」；郭注「今下邳也。圻，音祁」把「邳圻」定点到下邳县",
          "coordinates": [
            [
              34.4866,
              119.8069
            ],
            [
              34.2531,
              119.812
            ],
            [
              34.1665,
              119.7887
            ],
            [
              34.1052,
              119.7121
            ],
            [
              34.0036,
              119.6618
            ],
            [
              33.9,
              119.7628
            ],
            [
              33.6398,
              119.8893
            ],
            [
              33.5442,
              120.0261
            ],
            [
              33.405,
              120.1132
            ],
            [
              33.2618,
              120.3218
            ],
            [
              32.9759,
              120.3677
            ],
            [
              32.7833,
              120.4709
            ],
            [
              32.703,
              120.5593
            ],
            [
              32.6127,
              120.7539
            ],
            [
              32.5469,
              120.801
            ],
            [
              32.4242,
              120.7063
            ],
            [
              32.3748,
              120.5414
            ],
            [
              32.2622,
              120.327
            ],
            [
              32.1261,
              120.2822
            ],
            [
              32.0735,
              120.0856
            ],
            [
              31.968,
              120.0169
            ],
            [
              32.0151,
              119.9683
            ],
            [
              32.024,
              119.8945
            ],
            [
              32.0902,
              119.8987
            ],
            [
              32.1314,
              119.839
            ],
            [
              32.2491,
              119.859
            ],
            [
              32.302,
              119.8131
            ],
            [
              32.4244,
              119.8674
            ],
            [
              32.4681,
              119.8461
            ],
            [
              32.4708,
              119.81
            ],
            [
              32.6041,
              119.8144
            ],
            [
              32.5995,
              119.7305
            ],
            [
              32.6554,
              119.6775
            ],
            [
              32.7993,
              119.8267
            ],
            [
              32.8116,
              119.7849
            ],
            [
              32.9549,
              119.7799
            ],
            [
              33.0115,
              119.6863
            ],
            [
              33.1118,
              119.6851
            ],
            [
              33.1068,
              119.6408
            ],
            [
              33.272,
              119.6503
            ],
            [
              33.3072,
              119.5382
            ],
            [
              33.3958,
              119.4832
            ],
            [
              33.3203,
              119.428
            ],
            [
              33.311,
              119.2542
            ],
            [
              33.2126,
              119.1395
            ],
            [
              33.2059,
              118.9662
            ],
            [
              33.0813,
              118.9313
            ],
            [
              33.0757,
              118.965
            ],
            [
              32.9072,
              119.0125
            ],
            [
              32.912,
              119.0388
            ],
            [
              32.8258,
              119.1041
            ],
            [
              32.8327,
              119.1784
            ],
            [
              32.6744,
              119.1871
            ],
            [
              32.5923,
              119.2295
            ],
            [
              32.5905,
              119.3093
            ],
            [
              32.5172,
              119.2755
            ],
            [
              32.4974,
              119.3066
            ],
            [
              32.2298,
              119.3616
            ],
            [
              32.2429,
              119.0815
            ],
            [
              32.1865,
              118.9947
            ],
            [
              32.18,
              118.9244
            ],
            [
              32.2097,
              118.8039
            ],
            [
              32.0947,
              118.7191
            ],
            [
              32.2273,
              118.6166
            ],
            [
              32.4838,
              118.5463
            ],
            [
              32.5638,
              118.5389
            ],
            [
              32.5912,
              118.5688
            ],
            [
              32.6071,
              118.5475
            ],
            [
              32.6498,
              118.4075
            ],
            [
              32.62,
              118.3673
            ],
            [
              32.6372,
              118.2303
            ],
            [
              32.5657,
              118.1697
            ],
            [
              32.5474,
              118.0992
            ],
            [
              32.5584,
              118.0653
            ],
            [
              32.6084,
              118.0635
            ],
            [
              32.6451,
              117.9298
            ],
            [
              32.7724,
              117.9414
            ],
            [
              32.8218,
              117.8982
            ],
            [
              33.0054,
              117.9275
            ],
            [
              33.0062,
              117.8597
            ],
            [
              33.1492,
              117.9024
            ],
            [
              33.1387,
              117.9535
            ],
            [
              33.1482,
              117.9847
            ],
            [
              33.1375,
              118.0172
            ],
            [
              33.1421,
              118.0374
            ],
            [
              33.1802,
              117.9825
            ],
            [
              33.2259,
              117.9768
            ],
            [
              33.2332,
              117.9321
            ],
            [
              33.314,
              117.9803
            ],
            [
              33.349,
              117.961
            ],
            [
              33.3754,
              118.0195
            ],
            [
              33.5478,
              118.0551
            ],
            [
              33.6983,
              117.9569
            ],
            [
              33.739,
              117.7927
            ],
            [
              33.8387,
              117.6671
            ],
            [
              33.8895,
              117.6356
            ],
            [
              33.9548,
              117.6563
            ],
            [
              34.0229,
              117.5941
            ],
            [
              34.0373,
              117.6148
            ],
            [
              34.0633,
              117.505
            ],
            [
              34.0385,
              117.3963
            ],
            [
              33.8969,
              117.4257
            ],
            [
              33.8238,
              117.4241
            ],
            [
              33.7852,
              117.3748
            ],
            [
              33.6854,
              117.3972
            ],
            [
              33.6672,
              117.2076
            ],
            [
              33.6919,
              117.1376
            ],
            [
              33.6693,
              117.0367
            ],
            [
              33.691,
              116.9193
            ],
            [
              33.8829,
              116.9484
            ],
            [
              33.9366,
              116.9916
            ],
            [
              34.0554,
              116.9476
            ],
            [
              34.1517,
              116.9741
            ],
            [
              34.2365,
              117.0503
            ],
            [
              34.282,
              116.9653
            ],
            [
              34.3629,
              116.9728
            ],
            [
              34.3968,
              116.9406
            ],
            [
              34.8765,
              116.9619
            ],
            [
              34.9387,
              117.0082
            ],
            [
              34.9355,
              117.1009
            ],
            [
              35.1693,
              117.5705
            ],
            [
              35.2116,
              117.4919
            ],
            [
              35.3603,
              117.5155
            ],
            [
              35.463,
              117.4204
            ],
            [
              35.516,
              117.4644
            ],
            [
              35.5192,
              117.5192
            ],
            [
              35.554,
              117.495
            ],
            [
              35.5646,
              117.5826
            ],
            [
              35.6823,
              117.6043
            ],
            [
              35.7259,
              117.6969
            ],
            [
              35.7127,
              117.7463
            ],
            [
              35.661,
              117.7614
            ],
            [
              35.5694,
              117.8809
            ],
            [
              35.5374,
              118.0074
            ],
            [
              35.4721,
              118.0337
            ],
            [
              35.4869,
              118.0679
            ],
            [
              35.4473,
              118.1657
            ],
            [
              35.4773,
              118.2108
            ],
            [
              35.4612,
              118.2819
            ],
            [
              35.4071,
              118.3873
            ],
            [
              35.3187,
              118.4427
            ],
            [
              35.3492,
              118.5009
            ],
            [
              35.315,
              118.579
            ],
            [
              35.2828,
              118.5594
            ],
            [
              35.2459,
              118.5982
            ],
            [
              35.2068,
              118.7792
            ],
            [
              35.0037,
              118.8564
            ],
            [
              34.8494,
              119.1789
            ],
            [
              34.7967,
              119.2136
            ],
            [
              34.7418,
              119.1966
            ],
            [
              34.7759,
              119.2232
            ],
            [
              34.7454,
              119.2979
            ],
            [
              34.7757,
              119.3492
            ],
            [
              34.7487,
              119.4584
            ],
            [
              34.7106,
              119.4816
            ],
            [
              34.6831,
              119.4503
            ],
            [
              34.5569,
              119.6559
            ],
            [
              34.5031,
              119.6092
            ],
            [
              34.4968,
              119.5557
            ],
            [
              34.4688,
              119.6167
            ],
            [
              34.5384,
              119.7011
            ]
          ],
          "precision": "政区代理示意",
          "date": "西汉末前后（扬雄《方言》成书）",
          "sources": [
            "fangyan-4",
            "guopu"
          ],
          "basis": "《方言》卷四「徐土邳圻之間大麤謂之𩊅角」，郭注「今下邳也。圻，音祁」把「邳圻」直接锚在下邳县。落地范围：历史政区边界图层 Y-0100 府州切片的东海郡、临淮郡、泗水国、楚国四郡国并集；下邳县为县级单元、该年府州面层无此要素，西汉下邳县属临淮郡且为郡治，已由临淮郡覆盖，不额外加几何。「徐土」是否专指徐州刺史部还是泛指徐夷故地学界有分歧，本条按「徐州刺史部＋下邳」处理。与 han-chudonghai 范围高度重合。"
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
            "hanshu-28x",
            "suitang-huilin-yinyi-1",
            "suitang-huilin-yinyi-7"
          ],
          "basis": "陆法言《切韵序》「吳楚則時傷輕淺，燕趙則多傷重濁，秦隴則去聲為入，梁益則平聲似去」，以四区并列论方音。同序另有「江東取韻，與河北復殊」一句，与吴地直接相关。陆法言为魏郡臨漳人（同页小传「法言名慈，以字行，魏郡臨漳人」），非吴地，其「吳楚」评语属外籍人评音；「吳楚」为跨地域泛称，不得据此单独划出吴地范围。序作于隋仁寿元年（601），所记为开皇初年（581年后）刘臻、颜之推等南北朝人论音之语，反映南北朝方音格局。范围据《汉书·地理志下》吴地、楚地两条所列郡国，概示长江中下游。 慧琳《一切经音义》卷第一「覆载」条「覆載上敷務反見韻英秦音也諸字書音為敷救反吳楚之音也」、卷第七「浮囊」条「浮囊附無反。玉篇音扶尤反陸法言音薄謀反下二皆吳楚之音也。今並不取。」——这两条是反切音注的取舍说明（哪些切音不取），不等于对当时口语方言区的描写；与新增的 suitang-jiangnan（江南东道·吴音）概念重叠，图例须区分「音韵学分区」与「口语方言区」。",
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
          "basis": "《古今注》卷中记兖州人以「赤骥、青马、玄驹、白騏、黄雉」称各色鲤鱼，是一组完整的地域词形系统，明显不同于中原通语。 几何：按《晋书·地理志》西晋兖州所辖郡国（陈留、濮阳、济阴、高平、任城、东平、泰山、济北）的治所点作凸包，示意该州范围；刺史治廪丘一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。",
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
          "basis": "《古今注》卷中「鸟兽第四」记青州人以「麞」称「麕」，是同物异名并存的地域词。可与陆机《毛诗义疏》青州条（weijin-luji-qingzhou）合并成同一地域的多来源证据。 几何：按《晋书·地理志》西晋青州所辖郡国（齐国、济南、乐安、城阳、东莱）的治所点作凸包，示意该州范围；刺史治临淄一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 城阳郡在历史政区治所点位库的点位层没有魏晋条目，按裁决以莒县县级点（SYS_ID=85619，23—1368）代郡治。",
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
          "basis": "《古今注》卷下「草木第六」记扬州人称蒻（魔芋类）为「斑杖」，并说「不知食之」，是地域物名加饮食习俗的并记。 几何：按《晋书·地理志》西晋扬州所辖郡国（淮南、庐江、宣城、吴郡、吴兴、会稽、东阳、临海、建安、豫章、临川、庐陵、鄱阳、安成）的治所点作凸包，示意该州范围；丹阳郡不取点位库郡点，改取该郡下辖十一县的县治所点（裁决 3）。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 3，丹阳郡不取点位库郡点（SYS_ID=32363，281—317，落在秣陵），改取《晋书·地理志》丹阳郡统县十一（建邺、江宁、丹杨、于湖、芜湖、永世、溧阳、江乘、句容、湖熟、秣陵）的县治所点重算环；重算后郡治建邺（SYS_ID=40524）落在环内，点位库郡点 32363 亦落在环内，故保留 region。",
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
          "basis": "《古今注》卷下「草木第六」记荆人称「⿱」为「蕺」（即鱼腥草），「蕺」至今仍是西南官话与湘语中的通行词，是一条可直接延续到现代方言的词条。原文「⿱」字在四库本中缺字形，须在校勘时补正。 几何：按《晋书·地理志》西晋荆州所辖郡国（江夏、武昌、襄阳、义阳、新城、上庸、建平、宜都、南平、天门、武陵、长沙、衡阳、湘东、零陵、桂阳、邵陵、以及裁决 4 补入的顺阳郡、魏兴郡）的治所点作凸包，示意该州范围；刺史治江陵一并列入取点集。襄阳郡不取点位库郡点，改取该郡下辖县的县治所点（裁决 3）。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 3，襄阳郡不取点位库郡点（SYS_ID=34536，265—316，落在宜城），改取《晋书·地理志》襄阳郡统县八（宜城、中庐、临沮、邔、襄阳、山都、邓城、鄾）的县治所点重算环；重算后郡治襄阳（SYS_ID=45651）落在环内，点位库郡点 34536 亦落在环内，故保留 region。鄾县在历史政区治所点位库的点位层查无条目，未取。 按裁决 4 补入顺阳郡（SYS_ID=34552，284—349）与魏兴郡（SYS_ID=34553，282—294）治所点后重算环。",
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
          "basis": "《三国志·蜀书·简雍传》裴松之注记简雍本姓耿，因「幽州人语谓耿为简」而随音改姓。这不是名物材料，而是幽州方言音变（耿／简同音或近音）的直接记录，是魏晋时期罕见的「音变型」方言地理证据。 几何：按《晋书·地理志》西晋幽州所辖郡国（范阳、燕国、北平、上谷、广宁、代郡、辽西）的治所点作凸包，示意该州范围；刺史治蓟（燕国）一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 上谷郡在历史政区治所点位库的点位层没有魏晋条目，按裁决以沮阳县县级点（SYS_ID=87111，23—316）代郡治。",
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
          "basis": "陆机《毛诗义疏》记苦菜「青州谓之𦬊」。陆机为西晋吴郡人，其《毛诗义疏》以记录各地异名著称，是魏晋时期最系统的地域词形汇编，但原书已佚，今赖《齐民要术》转引。 几何：按《晋书·地理志》西晋青州所辖郡国（齐国、济南、乐安、城阳、东莱）的治所点作凸包，示意该州范围；刺史治临淄一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 城阳郡在历史政区治所点位库的点位层没有魏晋条目，按裁决以莒县县级点（SYS_ID=85619，23—1368）代郡治。",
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
          "basis": "陆机《毛诗义疏》在《齐民要术》卷十中留下四条独立的幽州异名（苕、薍、櫐、苓耳），说明幽州在西晋已是一个词形高度特异的区域。这是魏晋时期单一地域词形密度最高的一组证据，可与《三国志》裴注「幽州人语谓耿为简」合并成幽州专题。 几何：按《晋书·地理志》西晋幽州所辖郡国（范阳、燕国、北平、上谷、广宁、代郡、辽西）的治所点作凸包，示意该州范围；刺史治蓟（燕国）一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 上谷郡在历史政区治所点位库的点位层没有魏晋条目，按裁决以沮阳县县级点（SYS_ID=87111，23—316）代郡治。",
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
          "dialectNameBasis": "葛洪《抱朴子·道意》径称「蜀語」——该句出处本轮未核到，暂不作已核证据，dialectName「蜀语」待核",
          "placeId": "蜀",
          "date": "四世纪初（东晋，郭璞《尔雅注》）",
          "precision": "区域示意",
          "sources": [
            "qmss-10"
          ],
          "basis": "郭璞《尔雅注》记「茶」在蜀地称「苦荼」。这是魏晋时期关于「茶」字地域分布最早的明确记录之一，直接关系到后世「茶／荼」词形分界，且补上了现有 7 条魏晋记录中完全没有的巴蜀方向。 几何：按《晋书·地理志》「益州统郡八，县四十四」所列八郡（蜀郡、犍为郡、汶山郡、汉嘉郡、江阳郡、朱提郡、越巂郡、牂柯郡）的治所点作凸包，示意「蜀」的范围；益州刺史部／蜀郡治成都一并列入取点集。各点点位库 SYS_ID 与年代窗口见 recordMeta.coordinateBasis。 原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。 按裁决 5，引文原文作「蜀人名之『苦荼』」（《齐民要术》卷十「茶」条转引郭璞《尔雅注》），不是「蜀郡」；同卷他处另有「蜀郡楊樸之薑」「蜀中」之语，可见本条「蜀」指整个巴蜀地域，故按《晋书·地理志》「益州统郡八，县四十四」补全益州所辖郡国治所点（蜀郡、犍为、汶山、汉嘉、江阳、朱提、越巂、牂柯）。 【证据强度】《齐民要术》卷十「茶」条是转引（郭璞《尔雅注》→ 贾思勰），强度不高于郭璞原注，且原文只说「蜀人」，不是「蜀郡」；陆羽《茶经》一之源另引郭璞语作「早取爲荼，晚取爲茗，或一曰荈耳」，无「蜀人名之苦荼」一句，可见转引文本不止一种；郭璞《尔雅注》单行本原文未核到，「郭璞原注」一环目前只能由《齐民要术》与《尔雅注疏》两处转引互证。",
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
          "dialectName": "",
          "dialectNameBasis": "置空待考：沈怀远《南越志》只记「南越謂之鹿角」，未给分区专名；仓库原值「南越方言」出自现代学术框架（汪启明九大方言区之一），非南北朝文献原词，故置空。",
          "placeId": "南越",
          "date": "五世纪（南朝宋，沈怀远《南越志》）",
          "precision": "区域示意",
          "sources": [
            "qmss-10",
            "songshu-38"
          ],
          "basis": "沈怀远《南越志》记猴葵「南越谓之鹿角」（《齐民要术》卷第十「鹿角」条转引：「猴葵，色赤，生石上。南越謂之「鹿角」」），是南越一带的地域词形；「南越」是地域泛称，不是方言名。定位参考：现有凸包取点所据的郡为南海（刺史治番禺）、始兴、临贺、晋康、高凉、新会、东官、苍梧八郡治所点（仅作定位参考，本轮未按政区落地；「南越」为地域泛称，按裁定几何不换）。原始环为治所点凸包，仅作证据范围；显示轮廓按县级模型重算。郡目据《宋書》卷三十八·州郡志四「廣州刺史，吳孫休永安七年，分交州立。領郡十七，縣一百三十六」，其郡目含南海、蒼梧、晉康、高涼、新會、東官；始興、臨賀二郡在宋志归湘州（卷三十七，分别作「廣興公相」「臨慶內史」），仅元嘉二十九年至三十年间一度度属广州，故仓库原 basis「南朝宋广州刺史部所辖郡（始兴、临贺、…）」的归属表述须按此更正。",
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
          "basis": "《世说新语·豪爽》记王敦少时「旧有田舍名，语音亦楚」。这是南朝文献中直接以「楚」标示语音类型的记录，补上现有南北朝记录（颜之推、宋书、魏书）之外的一条独立来源，且把「楚语」这一范畴上推到东晋初年。 几何：取王敦本籍琅琊临沂（点位库临沂县 SYS_ID=85589，-154—555）与江东建康（点位库建康县 SYS_ID=40525，313—588）两点连线，示意候选 placeId「琅琊、江东」两端。",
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
          "basis": "张华《博物志》卷三「异草木」记江南诸山郡以「椹」称断木所生之菌。张华为西晋人，《博物志》是魏晋时期独立于《方言》与郭璞注的博物类著作，可作为江南方向的第二条独立来源。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江南诸山郡」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "陆机《毛诗义疏》记「茆」在江南称「蓴菜」或「水葵」，是同一物在江南的两个并行词形。陆机本为吴郡人，此条带自述性质。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江南」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "裴渊《广州记》记岭外槟榔小于交阯所产，「土人亦呼为槟榔」，说明岭南已用「槟榔」这一外来词的本地化词形。补上现有魏晋记录完全没有的华南方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「岭外」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "顾微《广州记》记「緗」在岭北称「木罗勒」。顾微为南朝宋人，此条属南北朝；与裴渊《广州记》的岭外条构成南岭两侧的词形对照。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「岭北」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "刘孝标注「今之水牛，唯生江淮间，故谓之吴牛也」，以「吴」命名江淮间的物产，说明南朝人眼中的「吴」已延伸到江淮之间，与《方言》系统里「吴扬之间」的旧界有别。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江淮之间」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "裴松之《三国志注》记「今东人呼母为负」。「今」字表明这是裴氏当代的江东称呼，是魏晋南北朝时期罕见的亲属称谓方言记录，可与《颜氏家训·风操》所记江南称谓互补。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「江东」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "崔豹《古今注》卷中「鱼虫第五」记辽东人对蜻蜓的称呼。崔豹为西晋人，此书是魏晋时期独立于《方言》系统的方言记录，可填补现有 7 条魏晋记录全赖郭璞注的结构性缺口，尤其补上东北方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：历史政区治所点位库的时间序列点位不覆盖魏晋辽东：全库检索「襄平」只有 SYS_ID=82155（14—22）且 PRES_LOC 记「今河南睢县」，与辽东不符；「辽阳」只有 SYS_ID=95307（526—558，今山西左权，北魏太原郡辽阳）；距候选点最近的同年代条目是辽西郡 SYS_ID=210393，约 385 km。候选 4 点为示意轮廓。"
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
          "basis": "《三国志·魏书·乌丸鲜卑东夷传》记辰韩「其言语不与马韩同」，并列举「邦、弧、寇、行觞、徒」等词与秦人语相似，且「非但燕、齐之名物」，说明作者已具备跨方言比较的框架。这是魏晋时期唯一一条明确以「言语不同」为观察对象的记录，同时填补东北—朝鲜半岛的空白。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：历史政区治所点位库与仓库 data/county-geometry.json 均不覆盖朝鲜半岛，无任何可核对的点位；候选 2 点为示意值。 原候选 direction「辰韩与马韩言语不同；辰韩语与秦人语有相似成分，未定单向」已并入本 basis。"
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
          "basis": "《古今注》卷中记蟋蟀「一云济南呼为懒妇」，是济南一地的专名，与兖州、青州条目构成晋人眼中的山东半岛词形分布。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：历史政区治所点位库内部冲突：候选依据称「晋济南郡治东平陵」，点位库东平陵县 SYS_ID=45020 在 36.7122N/117.5224E（今山东章丘明水镇西城角头），但点位库济南郡 SYS_ID=210447（282—582）的治所点记在 36.6660N/116.9768E（今山东省济南市治），两者相距约 50 km。site 记录只能给一个点，需人工裁定取哪一个。"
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
          "basis": "顾齐之《新收一切藏经音义序》（开成五年 840）以「秦人／吴人」对立描述去声与上声相混，是唐代文献里少见的、以「地域＋调类」为观察对象的直接表述。取长安（秦）与苏州（吴）两点概示。【坐标核对】历史政区治所点位库的县级点与府州级点在 840—840 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 4 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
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
          "basis": "景审《一切经音义序》批评时人「吴音与秦音莫辩，清韵与浊韵难明」，并说明慧琳音义「近有元庭坚韵英及张戩考声切韵，今之所音取则于此」，是唐代音韵学地域分派的直接记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 800—830 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 5 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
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
          "basis": "慧琳以《韵英》与「诸字书」对校，把同一个字的两种反切分别判为「秦音」与「吴楚之音」，是唐代字书音切地域归属的明确标注。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「关中」未命中；「秦」未命中；「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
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
          "basis": "慧琳把《玉篇》与陆法言《切韵》的两个反切一并判为「吴楚之音」并弃用，是唐代人明确把隋《切韵》音系归入吴楚方言的证据，可与项目既有的四条《切韵序》记录互相参证。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；故不写校正坐标。"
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
          "basis": "慧琳记录「打」字吴音读「顶」，并以《集训》德冷反为正音。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「江南」未命中；「吴」命中 5 条未唯一；故不写校正坐标。"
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
          "basis": "同一种腌制菜，中原叫「韲」、江南叫「葅」，慧琳以「今……皆言／悉言」句式明确标出南北词形对立，是唐代地域词形记录中最干净的一条。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「中原」未命中；「中国」未命中；「江南」未命中；故不写校正坐标。"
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
          "basis": "「洒水」一义，江南作「灒」、山东作「𣾅」，慧琳并注两字读音，是典型的同义异地词。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「江南」未命中；「山东」未命中；故不写校正坐标。"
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
          "basis": "皮肤上的热疮，江南叫「沸子」、山东叫「㿎沮」，慧琳并注两字音切。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「江南」未命中；「山东」未命中；故不写校正坐标。"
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
          "basis": "慧琳明确把「甘蔗」判为通语、「竿蔗」判为蜀人语，是唐代「通语／方言」二分法的实例。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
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
          "basis": "同一「池」义，慧琳一次给出山东、关中、幽州三地说法，并以「今关中亦名濼」标示唐代现状，是本批候选里地域覆盖最广、最接近方言地理志的一条。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「山东」未命中；「关中」未命中；「幽州」唯一命中（SYS_ID=210408，已锚定）；故不写校正坐标。"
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
          "basis": "慧琳以「吴音」标目，并加「今江南见行此音」，说明这是他当时的实况记录而非文献转抄。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「江南」未命中；「吴」命中 5 条未唯一；故不写校正坐标。"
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
          "basis": "慧琳考订「䢼亭湖／䣏亭湖／宫亭湖」的字形分歧，直接归因于「吴楚语讹」，并引曹氏《郡国志》定位在洪州豫章郡，是「地名用字＋地域语音」结合的实例。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「吴」命中 5 条未唯一；「楚」命中 3 条未唯一；「洪州」唯一命中（SYS_ID=32588，已锚定）；「豫章」未命中；故不写校正坐标。"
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
          "basis": "慧琳为「枹」字同时标出秦音两读与吴音一读，并声明「任随乡音，今且不取」，是唐代人把「乡音」当作需要规范的变量的明证。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「关中」未命中；「秦」未命中；「江南」未命中；「吴」命中 5 条未唯一；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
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
          "basis": "慧琳明确记录蜀人把「粽」读作去声，是唐代文献里极少见到的、以「地域＋调类」为对象的观察（本批另一条同类材料只有顾齐之序）。【坐标核对】历史政区治所点位库的县级点与府州级点在 780—817 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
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
          "basis": "玄应以「北人行此音／江南行此音」的对句标出同一字的两套反切，是唐代最早的「南北音对立」表述之一。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「北方」未命中；「江南」未命中；故不写校正坐标。"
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
          "basis": "玄应为「厭」字注出山东音，是唐代山东方音的单字记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「山东」未命中；故不写校正坐标。"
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
          "basis": "玄应明确用「通语／江南」二分，并给出江南读音，是唐代「通语」概念的直接用例。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江南」未命中；故不写校正坐标。"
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
          "basis": "「孵卵」一义，江北说「菢」、江南说「蓲」，玄应用「今……通谓／江南曰」句式，是唐初最典型的南北词形对立记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江北」未命中；「江南」未命中；故不写校正坐标。"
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
          "basis": "锡杖下端的铁件，关中叫「钻」、江南叫「鐏」，玄应并注两字音切。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「关中」未命中；「江南」未命中；「长安」唯一命中（SYS_ID=70624，已锚定）；故不写校正坐标。"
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
          "basis": "「傖」本是吴人对中原人的贬称，玄应加按语说唐代「俗又总谓江淮间杂楚为傖」，是地域贬称词在唐代的扩散记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江淮」未命中；「杂楚」未命中；「楚」命中 3 条未唯一；故不写校正坐标。"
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
          "basis": "玄应记录「相扑」在南方的说法，并同卷另记「今江南凡言打物破碎为磕破」，两条同卷江南材料可合并。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「南方」命中 2 条未唯一；「江南」未命中；故不写校正坐标。"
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
          "basis": "「结跏趺坐」的「趺」，山东说「甲趺」、江南说「跘跨」，玄应并注两字音切，是唐代佛教术语的地域词形。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「山东」未命中；「江南」未命中；故不写校正坐标。"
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
          "basis": "同卷两条：肿物江南叫「脪肿」；咽喉的「胭」是北人对「颈」的称呼。两条并置可作一条「南／北」词形对立记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江南」未命中；「北方」未命中；故不写校正坐标。"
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
          "basis": "玄应为一个虫名同时给出关西、山东两读，并明确「东西通语」这一层次，是唐代三层（关西／山东／通语）音系描写的孤例。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「关西」未命中；「山东」未命中；故不写校正坐标。"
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
          "basis": "同一个盛谷竹器名，玄应给出江南、中国两套读音，与同卷「江南言辢／中国言辛」可合成一条江南—中原对照。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江南」未命中；「中原」未命中；「中国」未命中；故不写校正坐标。"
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
          "basis": "「辣」这个味道，江南说「辢」、中原说「辛」，玄应用「江南言……中国言……」句式，是唐代南北词形对立最典型的用例之一。【坐标核对】历史政区治所点位库的县级点与府州级点在 627—649 窗口内：「江南」未命中；「中原」未命中；「中国」未命中；故不写校正坐标。"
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
          "basis": "可洪在比较孙愐、浙西本、西川《玉篇》、应和尚、郭迻、鄜州本、萇筠本七种反切后，指出「似赐反」是吴音，并说明吴人「呼寺为字」（邪母与从母混）以及上声与去声相混。这是五代最完整的一段吴音描写。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「江南」未命中；「吴」命中 4 条未唯一；故不写校正坐标。【定位】第二十五冊·賢聖集音義第七之五·轉函·新華嚴經音義兩卷·下卷「霑漬」条，CBETA 0525a02–0525a06；该卷署「漢中沙門可洪撰　依河府方山延祚藏」，可洪为汉中人、在河府方山延祚寺撰书，对吴人用法的记述属外籍人记录；书内纪年只核到第三十冊「施冊入藏䟽文一道」末署「天福五年九月十五日施冊沙門可洪䟽」（CBETA 0727c04），公元换算未核，date 中的「约 940–945」为仓库推定。"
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
          "basis": "可洪以「晋绛以北人」为参照，说明该地人把「胮」（滂母）读作「滂」，是五代文献里界线最明确的一条地域音变记录（晋州、绛州即唐河东道南部）。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「晋州」唯一命中（SYS_ID=210203，已锚定）；「绛州」唯一命中（SYS_ID=210148，已锚定）；故写进校正坐标。 【本轮裁决】只标南界（晋州—绛州一线），北界无文献依据，范围待考；两点折线按历史政区治所点位库的府州级治所点（晋州 SYS_ID=210203、绛州 SYS_ID=210148）派生。",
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
          "basis": "同一种豆制饼食，可洪一次给出关西、山东、鄜延三个地名说法，是五代最接近「方言地理志」体例的一条。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「关西」未命中；「山东」未命中；「鄜州」唯一命中（SYS_ID=211410，已锚定）；「延州」唯一命中（SYS_ID=211390，已锚定）；故不写校正坐标。"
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
          "basis": "可洪记录第二人称「你」在秦地的写法与读音（奴礼反／奴里反），是五代关中口语词的直接记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「关中」未命中；「秦」唯一命中但语义不符、未采用；「长安」唯一命中（SYS_ID=70626，已锚定）；故不写校正坐标。"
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
          "basis": "可洪给「傖」字三个层次：楚人的自称、吴人对楚人的贬称、以及「中州人」一说，是五代对地域贬称词的元语言说明。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「楚」命中 3 条未唯一；「吴」命中 4 条未唯一；「中州」未命中；故不写校正坐标。"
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
          "basis": "可洪记「辽豆」为南梁人的叫法，并写下「此乃物体无差，方言有异耳，任呼」的方法论断语，是五代对方言差异最自觉的表述。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「南梁」未命中；「梁州」未命中；故不写校正坐标。"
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
          "basis": "可洪把「川音」「土音」「江西经音」三种写法并置对校，说明五代已把「川音」「江西音」当作可比较的音系单位。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；「川」命中 33 条未唯一；「江西」未命中；故不写校正坐标。"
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
          "basis": "可洪记录「菌」在汉上与蜀地共用的一个俗音，并用「楚夏音讹」解释其来源，是五代地域音的又一明确记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 940—945 窗口内：「汉上」未命中；「蜀」唯一命中但语义不符、未采用；「成都」命中 2 条未唯一；故不写校正坐标。"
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
          "basis": "樊绰以「语音正不正」为尺度给南诏各部排序，并指出「名物或与汉不同」和「四声讹重」两点，是唐代对西南族群语言最系统的描写，也是本批唯一一条涉及声调的西南材料。【坐标核对】历史政区治所点位库的县级点与府州级点在 863—864 窗口内：「南诏」未命中；「白蛮」未命中；「蒙舍」未命中；「诸部落」未命中；故不写校正坐标。"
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
          "basis": "樊绰一次给出东爨语六个词（城、竹、盐、地、请、酸）的汉语对音，并明确「言语并与白蛮不同」，是唐代西南语言记录中词表最完整的一条。【坐标核对】历史政区治所点位库的县级点与府州级点在 863—864 窗口内：「东爨」未命中；「爨」未命中；「曲靖」未命中；故不写校正坐标。"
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
          "basis": "刘恂以「南人谓之……江淮谓之……」对举同一鱼名的两种叫法，是唐代岭南文献里少见的南北词形对照。【坐标核对】历史政区治所点位库的县级点与府州级点在 860—874 窗口内：「南方」未命中；「江淮」未命中；故不写校正坐标。"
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
          "basis": "刘恂记录「彭螖」在吴地的变读「彭越」，并直接归因于「语讹」，是唐代语音讹变的明确记录。【坐标核对】历史政区治所点位库的县级点与府州级点在 860—874 窗口内：「吴」命中 4 条未唯一；故不写校正坐标。"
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
          "basis": "段公路记录「市」在岭南被叫作「虚」，并说明「今三里一虚」，是唐代岭南集市的地域词形。【坐标核对】历史政区治所点位库的县级点与府州级点在 860—874 窗口内：「岭南」未命中；「潘州」唯一命中（SYS_ID=34056，已锚定）；故不写校正坐标。"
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
          "basis": "《旧唐书·卢钧传》记岭南「土人与蛮獠杂居，婚娶相通」，卢钧到任后立法禁止，是唐代岭南汉蛮接触的直接记录，可作 contact 类候选。【坐标核对】历史政区治所点位库的县级点与府州级点在 945—945 窗口内：「岭南」未命中；「广州」唯一命中（SYS_ID=34004，已锚定）；故不写校正坐标。"
        },
        {
          "id": "nanbei-jinling",
          "kind": "region",
          "name": "金陵（丹阳尹·建康）",
          "original": "金陵（揚州）",
          "dialectName": "金陵音",
          "dialectNameBasis": "《颜氏家训》卷七·音辞第十八：「共以帝王都邑，參校方俗，考覈古今，為之折衷。搉而量之，獨金陵與洛下耳。」以「金陵」与「洛下」对举为南北两大正音之准；「金陵音」是本条的归纳词，不是文献原词。",
          "date": "南北朝",
          "precision": "政区代理示意",
          "sources": [
            "yan",
            "yanshi-7",
            "songshu-35",
            "songshu-37"
          ],
          "basis": "《颜氏家训》卷七·音辞第十八：「共以帝王都邑，參校方俗，考覈古今，為之折衷。搉而量之，獨金陵與洛下耳。」以「金陵」与「洛下」对举为南北两大标准音所在，可判 A 级。「金陵」即建康，南朝宋属扬州丹阳尹（《宋書》卷三十五·州郡志一「丹陽尹，秦鄣郡……晉武帝太康二年，分丹陽為宣城郡……元帝太興元年，改為尹。領縣八」）。本轮按丹阳尹一郡重画（历史政区边界图层 Y500 府州切片，1 单元、历史并集 7084.5 km²、1 部件、现代县 11 个），由原南朝宋扬州九郡（丹阳、宣城、吴、吴兴、会稽、东阳、新安、临海、永嘉，143 县）收窄。已知缺口：颜之推只给出「标准音」定位，未给出金陵音的具体音系特征；与已发布 weijin-jiangnan（流域方位示意）的重合度须按新几何重算；仓库原 sources 里的 songshu-37（卷三十七·州郡志三，荆、郢、湘、雍、梁、秦诸州）不含丹阳尹，丹阳尹据卷三十五，该键按「不删已登记来源」保留不动。",
          "coordinates": [
            [
              31.3046,
              118.698
            ],
            [
              31.2823,
              118.7209
            ],
            [
              31.2794,
              118.7553
            ],
            [
              31.2323,
              118.784
            ],
            [
              31.2395,
              118.8103
            ],
            [
              31.2347,
              118.8301
            ],
            [
              31.2411,
              118.8745
            ],
            [
              31.23,
              118.8942
            ],
            [
              31.244,
              118.9296
            ],
            [
              31.2338,
              118.9884
            ],
            [
              31.2461,
              119.0189
            ],
            [
              31.2376,
              119.0426
            ],
            [
              31.2424,
              119.0598
            ],
            [
              31.2356,
              119.0851
            ],
            [
              31.2576,
              119.1071
            ],
            [
              31.2708,
              119.1369
            ],
            [
              31.3007,
              119.1597
            ],
            [
              31.3048,
              119.1755
            ],
            [
              31.2944,
              119.1918
            ],
            [
              31.2734,
              119.1952
            ],
            [
              31.2731,
              119.2147
            ],
            [
              31.2517,
              119.2387
            ],
            [
              31.2637,
              119.2553
            ],
            [
              31.2536,
              119.2724
            ],
            [
              31.266,
              119.3112
            ],
            [
              31.263,
              119.3355
            ],
            [
              31.3018,
              119.3529
            ],
            [
              31.2678,
              119.381
            ],
            [
              31.2349,
              119.3626
            ],
            [
              31.2106,
              119.3595
            ],
            [
              31.1956,
              119.373
            ],
            [
              31.2031,
              119.4006
            ],
            [
              31.1816,
              119.386
            ],
            [
              31.1871,
              119.4296
            ],
            [
              31.1582,
              119.4772
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.1849,
              119.548
            ],
            [
              31.2226,
              119.5458
            ],
            [
              31.2629,
              119.5252
            ],
            [
              31.312,
              119.5156
            ],
            [
              31.3361,
              119.5316
            ],
            [
              31.3566,
              119.5195
            ],
            [
              31.389,
              119.5329
            ],
            [
              31.4078,
              119.532
            ],
            [
              31.4168,
              119.545
            ],
            [
              31.4308,
              119.5463
            ],
            [
              31.429,
              119.5749
            ],
            [
              31.4425,
              119.5851
            ],
            [
              31.4645,
              119.579
            ],
            [
              31.4766,
              119.5645
            ],
            [
              31.4977,
              119.5629
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.54,
              119.5495
            ],
            [
              31.5582,
              119.5388
            ],
            [
              31.573,
              119.5422
            ],
            [
              31.5832,
              119.4443
            ],
            [
              31.5911,
              119.4419
            ],
            [
              31.5982,
              119.4165
            ],
            [
              31.6361,
              119.3897
            ],
            [
              31.639,
              119.3767
            ],
            [
              31.6327,
              119.3654
            ],
            [
              31.6379,
              119.3511
            ],
            [
              31.6863,
              119.3151
            ],
            [
              31.7288,
              119.3202
            ],
            [
              31.7541,
              119.3004
            ],
            [
              31.7938,
              119.3164
            ],
            [
              31.8379,
              119.31
            ],
            [
              31.8607,
              119.333
            ],
            [
              31.9624,
              119.3441
            ],
            [
              31.976,
              119.3778
            ],
            [
              32.004,
              119.3617
            ],
            [
              32.0291,
              119.3712
            ],
            [
              32.0654,
              119.3558
            ],
            [
              32.0734,
              119.335
            ],
            [
              32.0964,
              119.3192
            ],
            [
              32.1009,
              119.2908
            ],
            [
              32.1253,
              119.2726
            ],
            [
              32.139,
              119.2419
            ],
            [
              32.1797,
              119.2459
            ],
            [
              32.1979,
              119.2664
            ],
            [
              32.2159,
              119.2507
            ],
            [
              32.2282,
              119.2223
            ],
            [
              32.2463,
              119.1502
            ],
            [
              32.2429,
              119.0815
            ],
            [
              32.1918,
              119.007
            ],
            [
              32.1816,
              118.9584
            ],
            [
              32.1829,
              118.8764
            ],
            [
              32.2102,
              118.8264
            ],
            [
              32.2045,
              118.7884
            ],
            [
              32.1842,
              118.7605
            ],
            [
              32.1305,
              118.7554
            ],
            [
              32.1189,
              118.7352
            ],
            [
              32.0874,
              118.7155
            ],
            [
              32.0592,
              118.6836
            ],
            [
              31.9791,
              118.6459
            ],
            [
              31.947,
              118.6156
            ],
            [
              31.8818,
              118.5241
            ],
            [
              31.8588,
              118.503
            ],
            [
              31.8294,
              118.5069
            ],
            [
              31.8111,
              118.4857
            ],
            [
              31.7958,
              118.4814
            ],
            [
              31.7583,
              118.535
            ],
            [
              31.7459,
              118.5251
            ],
            [
              31.7377,
              118.5563
            ],
            [
              31.7604,
              118.5955
            ],
            [
              31.7673,
              118.6242
            ],
            [
              31.7424,
              118.65
            ],
            [
              31.7298,
              118.6753
            ],
            [
              31.7099,
              118.6874
            ],
            [
              31.6798,
              118.6426
            ],
            [
              31.6482,
              118.6499
            ],
            [
              31.6366,
              118.7218
            ],
            [
              31.6819,
              118.747
            ],
            [
              31.6856,
              118.7696
            ],
            [
              31.6716,
              118.79
            ],
            [
              31.657,
              118.7809
            ],
            [
              31.6265,
              118.7959
            ],
            [
              31.624,
              118.805
            ],
            [
              31.6366,
              118.8287
            ],
            [
              31.6207,
              118.8638
            ],
            [
              31.5802,
              118.8744
            ],
            [
              31.549,
              118.8688
            ],
            [
              31.5194,
              118.8845
            ],
            [
              31.429,
              118.867
            ],
            [
              31.3852,
              118.8185
            ],
            [
              31.3745,
              118.777
            ],
            [
              31.3594,
              118.7633
            ],
            [
              31.3669,
              118.7424
            ],
            [
              31.3277,
              118.7138
            ],
            [
              31.3051,
              118.7119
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
          "basis": "《颜氏家训·音辞》「岐山当音为奇，江南皆呼为神祇之祇。江陵陷没，此音被于关中」，把江陵与江南音绑定并记其向关中的扩散，可判 A 级。政区代理取《宋书·州郡志》荆州所辖南郡、襄阳、南阳、顺阳、新野、竟陵诸郡，映射为今荆州、宜昌、襄阳、南阳、荆门东宝／掇刀／沙洋，共 46 县（湖北 33、河南 13）。原清单另有洞庭湖以南及武陵诸郡（长沙、衡阳、湘东、零陵、桂阳、邵陵、沅陵、武陵）对应的今湖南 100 县，与「江陵」无涉，已从清单剔除（原 146 县）。已知缺口：仍宽于南郡，因为没有南郡面层，本条不是精确到江陵郡；颜之推只给出江陵一点，无法据此推断区内差异；郡与今县的对应沿用原清单的映射，本轮未据《宋书·州郡志》重新逐郡核对。",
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
              30.9,
              110.6729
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
              29.9975,
              113.5313
            ],
            [
              29.847,
              112.9944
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
          "basis": "政区代理取《魏书·地形志》幽州（范阳、燕、北平、上谷、广宁、代、辽西）与营州（昌黎、辽东、乐浪、玄菟、带方），映射为今北京、天津、张家口、承德、唐山、秦皇岛、廊坊、朝阳、锦州、阜新、葫芦岛，共 117 县。证据 B 级：本次核实的南北朝文献中无幽、营方言材料，仅有政区代理。已知缺口：东北边地为汉语与鲜卑语接触带；乐浪、玄菟、带方在今朝鲜半岛，无现代县级单元，未入；点位库在 317–589 窗口内覆盖稀疏（117 县中 114 县无活跃点），属本地交叉校验的已知局限，不据此增删县。",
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
          "name": "江州·江西（豫章郡）",
          "original": "江州·江西",
          "dialectName": "傒语",
          "dialectNameBasis": "《南史》卷四十七·列传第三十七《胡谐之传》径称「傒音」「傒語」：「以諧之家人語傒音不正，乃遣宮內四五人往諧之家教子女語……遂使宮人頓成傒語」，是原词。",
          "coordinates": [
            [
              28.3248,
              116.5008
            ],
            [
              28.3199,
              116.5462
            ],
            [
              28.3537,
              116.5828
            ],
            [
              28.4011,
              116.5394
            ],
            [
              28.4564,
              116.5555
            ],
            [
              28.5026,
              116.5497
            ],
            [
              28.5866,
              116.4693
            ],
            [
              28.6772,
              116.4544
            ],
            [
              28.7203,
              116.4266
            ],
            [
              28.7258,
              116.3844
            ],
            [
              28.7608,
              116.3521
            ],
            [
              28.7609,
              116.3268
            ],
            [
              28.8116,
              116.3473
            ],
            [
              28.8885,
              116.3512
            ],
            [
              28.953,
              116.3917
            ],
            [
              29.0472,
              116.4016
            ],
            [
              29.0735,
              116.372
            ],
            [
              29.0845,
              116.3315
            ],
            [
              29.1384,
              116.2727
            ],
            [
              29.2247,
              116.2291
            ],
            [
              29.2464,
              116.0784
            ],
            [
              29.3011,
              116.0393
            ],
            [
              29.2772,
              115.9842
            ],
            [
              29.2369,
              115.9739
            ],
            [
              29.2292,
              115.8814
            ],
            [
              29.2059,
              115.8423
            ],
            [
              29.2408,
              115.8175
            ],
            [
              29.2381,
              115.7688
            ],
            [
              29.2759,
              115.724
            ],
            [
              29.2718,
              115.6879
            ],
            [
              29.2904,
              115.6798
            ],
            [
              29.297,
              115.6444
            ],
            [
              29.3165,
              115.6276
            ],
            [
              29.3112,
              115.5474
            ],
            [
              29.3265,
              115.4488
            ],
            [
              29.3582,
              115.3969
            ],
            [
              29.3935,
              115.3724
            ],
            [
              29.4083,
              115.3099
            ],
            [
              29.4546,
              115.3145
            ],
            [
              29.5052,
              115.2955
            ],
            [
              29.4998,
              115.2377
            ],
            [
              29.4808,
              115.2029
            ],
            [
              29.5169,
              115.1524
            ],
            [
              29.5288,
              115.0697
            ],
            [
              29.564,
              115.0918
            ],
            [
              29.5555,
              115.033
            ],
            [
              29.5751,
              114.9962
            ],
            [
              29.5424,
              114.9438
            ],
            [
              29.5299,
              114.9398
            ],
            [
              29.5261,
              114.9607
            ],
            [
              29.5033,
              114.9492
            ],
            [
              29.5256,
              114.9181
            ],
            [
              29.5187,
              114.9016
            ],
            [
              29.533,
              114.8973
            ],
            [
              29.4862,
              114.8655
            ],
            [
              29.449,
              114.8869
            ],
            [
              29.4571,
              114.9134
            ],
            [
              29.473,
              114.8986
            ],
            [
              29.4856,
              114.9141
            ],
            [
              29.4775,
              114.937
            ],
            [
              29.3983,
              114.8885
            ],
            [
              29.4057,
              114.8497
            ],
            [
              29.3854,
              114.7699
            ],
            [
              29.3662,
              114.7483
            ],
            [
              29.3967,
              114.7279
            ],
            [
              29.3988,
              114.6685
            ],
            [
              29.3257,
              114.5067
            ],
            [
              29.3419,
              114.3973
            ],
            [
              29.3273,
              114.3442
            ],
            [
              29.3591,
              114.3168
            ],
            [
              29.366,
              114.2881
            ],
            [
              29.3425,
              114.2514
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.1561,
              114.0294
            ],
            [
              29.1476,
              114.0003
            ],
            [
              29.0938,
              113.9467
            ],
            [
              29.0373,
              113.9404
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.9563,
              114.0003
            ],
            [
              28.9054,
              114.0189
            ],
            [
              28.8975,
              114.0587
            ],
            [
              28.8471,
              114.061
            ],
            [
              28.8426,
              114.1166
            ],
            [
              28.8203,
              114.1458
            ],
            [
              28.7899,
              114.1313
            ],
            [
              28.7554,
              114.147
            ],
            [
              28.6884,
              114.1221
            ],
            [
              28.6075,
              114.1229
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.5392,
              114.1198
            ],
            [
              28.5075,
              114.1486
            ],
            [
              28.4904,
              114.2045
            ],
            [
              28.4696,
              114.2078
            ],
            [
              28.4373,
              114.1702
            ],
            [
              28.3926,
              114.2544
            ],
            [
              28.3272,
              114.2479
            ],
            [
              28.2952,
              114.1984
            ],
            [
              28.2602,
              114.1751
            ],
            [
              28.2498,
              114.1394
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.1888,
              114.0003
            ],
            [
              28.1739,
              113.9861
            ],
            [
              28.0659,
              114.035
            ],
            [
              28.0816,
              114.078
            ],
            [
              28.0634,
              114.1057
            ],
            [
              28.0361,
              114.0883
            ],
            [
              28.0243,
              114.096
            ],
            [
              28.0054,
              114.1444
            ],
            [
              28.0175,
              114.1825
            ],
            [
              28.0452,
              114.202
            ],
            [
              28.0539,
              114.2628
            ],
            [
              28.0313,
              114.3599
            ],
            [
              28.0485,
              114.4746
            ],
            [
              28.0397,
              114.4912
            ],
            [
              28.1126,
              114.6706
            ],
            [
              28.1023,
              114.7039
            ],
            [
              28.1137,
              114.7703
            ],
            [
              28.0833,
              114.7797
            ],
            [
              28.0594,
              114.7674
            ],
            [
              28.039,
              114.7969
            ],
            [
              28.0558,
              114.8433
            ],
            [
              28.0511,
              114.8687
            ],
            [
              28.0303,
              114.8759
            ],
            [
              28.0357,
              114.9069
            ],
            [
              28.0994,
              114.972
            ],
            [
              28.0791,
              114.9919
            ],
            [
              28.0875,
              115.1239
            ],
            [
              28.055,
              115.1613
            ],
            [
              28.044,
              115.2444
            ],
            [
              28.0027,
              115.2672
            ],
            [
              27.9882,
              115.3221
            ],
            [
              28.0339,
              115.447
            ],
            [
              28.0851,
              115.4855
            ],
            [
              28.0868,
              115.5227
            ],
            [
              28.0197,
              115.5045
            ],
            [
              27.9998,
              115.4763
            ],
            [
              27.9345,
              115.4655
            ],
            [
              27.9329,
              115.4386
            ],
            [
              27.9663,
              115.4253
            ],
            [
              27.9466,
              115.3849
            ],
            [
              27.8852,
              115.3952
            ],
            [
              27.8705,
              115.3583
            ],
            [
              27.7739,
              115.2845
            ],
            [
              27.7549,
              115.1904
            ],
            [
              27.7166,
              115.1386
            ],
            [
              27.7355,
              115.12
            ],
            [
              27.6995,
              115.0419
            ],
            [
              27.6631,
              115.0066
            ],
            [
              27.6771,
              114.9732
            ],
            [
              27.6555,
              114.9242
            ],
            [
              27.6293,
              114.9222
            ],
            [
              27.6026,
              114.8737
            ],
            [
              27.5462,
              114.8814
            ],
            [
              27.5427,
              114.9466
            ],
            [
              27.5222,
              114.9958
            ],
            [
              27.5386,
              115.0718
            ],
            [
              27.5725,
              115.1246
            ],
            [
              27.5745,
              115.1875
            ],
            [
              27.5232,
              115.2208
            ],
            [
              27.5166,
              115.2729
            ],
            [
              27.4814,
              115.2854
            ],
            [
              27.4128,
              115.35
            ],
            [
              27.4359,
              115.3786
            ],
            [
              27.4835,
              115.514
            ],
            [
              27.5172,
              115.5792
            ],
            [
              27.6197,
              115.6216
            ],
            [
              27.7335,
              115.7256
            ],
            [
              27.7434,
              115.7645
            ],
            [
              27.7312,
              115.8314
            ],
            [
              27.8628,
              115.858
            ],
            [
              27.8636,
              115.8828
            ],
            [
              27.8884,
              115.8985
            ],
            [
              27.9069,
              115.9987
            ],
            [
              27.9372,
              116.0588
            ],
            [
              28.0092,
              116.1114
            ],
            [
              28.1338,
              116.1464
            ],
            [
              28.1886,
              116.1195
            ],
            [
              28.2405,
              116.0525
            ],
            [
              28.2741,
              116.0341
            ],
            [
              28.3565,
              116.0809
            ],
            [
              28.3755,
              116.1331
            ],
            [
              28.3415,
              116.1637
            ],
            [
              28.3071,
              116.1576
            ],
            [
              28.3055,
              116.2057
            ],
            [
              28.2755,
              116.2386
            ],
            [
              28.219,
              116.2654
            ],
            [
              28.2227,
              116.3059
            ],
            [
              28.2492,
              116.3216
            ],
            [
              28.2356,
              116.3475
            ],
            [
              28.2094,
              116.3566
            ],
            [
              28.2457,
              116.386
            ],
            [
              28.2553,
              116.4623
            ]
          ],
          "precision": "政区代理示意",
          "date": "南北朝",
          "sources": [
            "songshu-36",
            "yanshi-2",
            "songshu-35",
            "nanshi-47"
          ],
          "basis": "《南史》卷四十七·列传第三十七《胡谐之传》：「胡諧之，豫章南昌人也。」「上方欲獎以貴族盛姻，以諧之家人語傒音不正，乃遣宮內四五人往諧之家教子女語。二年後，帝問曰：「卿家人語音已正未？」諧之答曰：「宮人少，臣家人多，非唯不能得正音，遂使宮人頓成傒語。」帝大笑，遍向朝臣説之。」这是南北朝文献中「傒语」唯一的直接材料，锚点在豫章南昌（事在齐武帝建元二年，480）。按《宋書》卷三十六·州郡志二「江州刺史……領郡九，縣六十五」「豫章太守……今領縣十二」，本轮收窄为豫章郡一郡（历史政区边界图层 Y500 府州切片，1 单元、历史并集 35451.2 km²、1 部件、现代县 24 个），由原江州七郡（江西省全境 99 县、163771.5 km²）收窄。须注意：《南史》成书于唐，材料系追记南齐事。收窄后丢掉寻阳、鄱阳、临川、庐陵、安成、南康诸郡，若认为「傒语」应覆盖江州全域，须撤销本条收窄。仓库既有 site 记录 weijin-yuzhang（豫章）、weijin-jiangzhou（江州）一律保留不动。"
        },
        {
          "id": "nanbei-jinan",
          "kind": "region",
          "name": "晋安·建安（闽）",
          "original": "晉安·建安（閩）",
          "dialectName": "",
          "dialectNameBasis": "置空待考：本次核实的南北朝文献中无闽地方言材料，仅有政区代理；仓库原值「东瓯方言」出自西汉《方言》「東甌之間」分区的推断，非南北朝文献原词，故置空。",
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
          "basis": "政区代理取《宋书》卷三十六·州郡志二「江州」条下的建安郡（志云领县七，实列吴兴、将乐、邵武、建阳、绥成、沙村六县，卷内校勘记谓脱建安县）与晋安郡（领县五：候官、原丰、晋安、罗江、温麻），映射为今福建省全境，共 84 县、124812.6 km²。已核卷三十五·州郡志一「扬州」条郡目为丹阳尹、会稽、吴郡、吴兴、淮南、宣城、东阳、临海、永嘉、新安，无晋安、建安，故此二郡实属江州而非扬州。闽南归属已查明、不删：点位库晋安县 282–588 在今泉州南安市东丰州，同安县 282–418 在今厦门同安区，绥安县 413–591 在今漳州诏安县东北梅州，义安郡 479–501 亦治诏安梅州，莆田县 567–589 在今莆田，新罗县 282–420 在今三明清流县东南罗口；梁天监间所置龙溪县（点位库510–785，今漳州市南古县）本晋安县地，唐初龙岩新罗县亦晋安郡故地。故漳州、厦门、龙岩在刘宋俱属晋安郡晋安县境，整省代理无过宽之嫌，不作收窄。证据 B 级：仓库 nanbeichao 期无闽地记录，已核《颜氏家训·音辞》《风操》均无建安、晋安、闽字样，仅有政区代理。过宽之处：84 县中仅 8 个单元有二郡县点落入（c:南平市残差块=建安、吴兴、建阳，c:三明市=将乐、沙村，c:宁德市=罗江、温麻，c:漳州市=绥安，c:福州市=候官、原丰、晋安郡治，及建宁县、邵武市、南安市），其余 76 县无可靠郡县点对应，按省域近似保留。缺口：金门县为海岛，构成 171.7 km² 的独立连通分量（主体 83 县 124911.0 km²），须在图上标注；南平市在 county-geometry.json 中缺建瓯市，其未被区县覆盖的市域余块以 c:福建省:南平市:南平市 残差单元保留（4246.3 km²），点位库建安郡治点正落在该残块内；点位库在 317–589 窗口内 84 县中 65 县无活跃点。 本轮几何不换；dialectName 置空待考。"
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
          "basis": "政区代理取《宋书》卷三十八·州郡志四「寧州」条：志云「今領郡十五」，实列建宁、晋宁、䍧牱（牂牁）、平蛮、夜郎、朱提、南广、建都、西平、西河阳、东河阳、云南、兴宁、兴古、梁水十五郡，映射为今云南省与贵州省（剔除铜仁东部五县），共 212 县、551955.7 km²。同卷「益州」条列越嶲太守，且寧州条明记「越嶲後還益州」，故越巂（今四川凉山）不写入本条。牂牁郡与黔东南已复核：卷三十八「䍧牱太守，漢武帝元鼎六年立。領縣六」确在「今領郡十五」之内，领万寿、故且兰、毋斂、晋乐、丹南、新宁六县；点位库故且蘭/且蘭縣 420–547 在今贵州福泉县东黄平县西的重安江畔，丹南縣 348–547 在今雷山县境，萬壽縣在瓮安县东草塘，毋斂縣、新寧縣在独山县境，晉樂縣在贵阳市。故黔东南西部与中部属宁州牂牁郡，前稿「黔东南不在宋志郡县内」之说不能成立，黔东南全州保留。已剔除铜仁东部碧江区、万山区、江口县、玉屏侗族自治县、松桃苗族自治县（合计 7121.1 km²）：宁州十五郡八十一县的点位库今地无一落入铜仁市域；卷三十七·州郡志三「武陵太守，領縣十」含辰阳男相、舞阳令、沅陵令、迁陵侯相、酉阳长，点位库辰陽縣 420–588 在今湖南辰溪县西南潭湾镇杉林村，舞陽縣 405–478 在今湖南洪江市安江镇西南；辰水上游即今铜仁锦江，《铜仁府志》《松桃厅志》《玉屏县志》并载汉晋南朝属武陵郡辰阳县地，属荆州而非宁州。证据 A 级：仓库 nanbeichao 期 site 记录 weijin-huayang-jianning 引来源键 huayang-4（《华阳国志》卷四《南中志》）「建寧郡治，故庲降都督屯也，南人謂之『屯下』」，是建宁郡（寧州首郡）的地域词形直接材料，已核该卷原文。过宽之处：212 县中仅 29 个单元（云南 18、贵州 11）有宁州郡县点落入，其余 183 县无可靠郡县对应，按省域近似保留；其中铜仁西部思南、印江、石阡、德江、沿河五县（10906.8 km²）方志载属涪陵郡万宁县、汉复县地，而涪陵郡不见于卷三十八「益州」郡目（益州实列二十八郡），与平蛮郡鄨县（今遵义红花岗区金鼎镇）之界不可考，此片无可靠今地对应，按省域近似保留；黔东南东境天柱、锦屏、黎平、从江、榕江、三穗、镇远、岑巩八县汉晋属武陵郡镡成县而宋志武陵郡十县已无镡成（省并），《汉书·地理志》班固注又云「沅水出牂牁郡故且兰县东北」，两说并存，亦按近似保留；保山、临沧、普洱、西双版纳、德宏一带永昌郡不见于十五郡，但点位库有永昌郡、不韋縣 479–547（保山市金鸡村）与哀牢縣 69–478、西城縣 479–547（盈江县境），刘宋中后期该郡仍存，其与十五郡之界不可考，一并保留。缺口：南广、朱提二郡部分县在今四川宜宾、凉山（盐源），未入本条；点位库在 317–589 窗口内 212 县中 162 县无活跃点，属覆盖稀疏的已知局限。"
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
        },
        {
          "id": "weijin-changsha-jun",
          "kind": "region",
          "name": "长沙郡",
          "original": "今長沙人呼野蘓為𦵯",
          "dialectName": "",
          "dialectNameBasis": "置空待考：郭璞注只说「今長沙人呼野蘓為𦵯」，只给单条词形，未给分区专名。",
          "coordinates": [
            [
              26.4202,
              113.3901
            ],
            [
              26.3501,
              113.4309
            ],
            [
              26.3527,
              113.519
            ],
            [
              26.3085,
              113.5499
            ],
            [
              26.2268,
              113.72
            ],
            [
              26.1623,
              113.7314
            ],
            [
              26.0988,
              113.6882
            ],
            [
              26.0494,
              113.7235
            ],
            [
              26.0682,
              113.7756
            ],
            [
              26.1019,
              113.7805
            ],
            [
              26.0988,
              113.8401
            ],
            [
              26.2475,
              113.9961
            ],
            [
              26.3838,
              114.0288
            ],
            [
              26.4147,
              114.0822
            ],
            [
              26.4755,
              114.0949
            ],
            [
              26.489,
              114.0694
            ],
            [
              26.5802,
              114.1
            ],
            [
              26.6187,
              113.9068
            ],
            [
              26.6577,
              113.8611
            ],
            [
              26.8023,
              113.8347
            ],
            [
              27.0574,
              113.9875
            ],
            [
              27.1264,
              114.0003
            ],
            [
              27.2286,
              114.1182
            ],
            [
              27.1997,
              114.1422
            ],
            [
              27.2089,
              114.3022
            ],
            [
              27.0718,
              114.4187
            ],
            [
              27.0815,
              114.5076
            ],
            [
              27.1246,
              114.6222
            ],
            [
              27.2151,
              114.6141
            ],
            [
              27.2188,
              114.6784
            ],
            [
              27.3306,
              114.7857
            ],
            [
              27.4492,
              114.7695
            ],
            [
              27.5122,
              114.7143
            ],
            [
              27.5595,
              114.7391
            ],
            [
              27.6061,
              114.7218
            ],
            [
              27.5365,
              114.6261
            ],
            [
              27.6121,
              114.4971
            ],
            [
              27.5668,
              114.4646
            ],
            [
              27.5496,
              114.3503
            ],
            [
              27.6325,
              114.1979
            ],
            [
              27.682,
              114.202
            ],
            [
              27.7715,
              114.1209
            ],
            [
              27.7586,
              113.9912
            ],
            [
              27.848,
              113.9071
            ],
            [
              27.8897,
              113.9061
            ],
            [
              27.9556,
              113.9975
            ],
            [
              27.9998,
              113.9186
            ],
            [
              28.0193,
              113.9262
            ],
            [
              28.0678,
              114.0367
            ],
            [
              28.177,
              113.988
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.3272,
              114.2479
            ],
            [
              28.3869,
              114.2546
            ],
            [
              28.4373,
              114.1702
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.6075,
              114.1229
            ],
            [
              28.8203,
              114.1458
            ],
            [
              28.8471,
              114.061
            ],
            [
              28.8975,
              114.0587
            ],
            [
              28.9054,
              114.0189
            ],
            [
              28.9563,
              114.0003
            ],
            [
              28.9494,
              113.9583
            ],
            [
              29.0938,
              113.9467
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.3483,
              114.2543
            ],
            [
              29.3937,
              114.3459
            ],
            [
              29.4489,
              114.3106
            ],
            [
              29.4884,
              114.2344
            ],
            [
              29.6785,
              114.3478
            ],
            [
              29.6617,
              114.2488
            ],
            [
              29.7185,
              114.2204
            ],
            [
              29.7236,
              114.1632
            ],
            [
              29.8681,
              114.1694
            ],
            [
              30.0821,
              114.0542
            ],
            [
              30.0215,
              113.8889
            ],
            [
              29.9261,
              113.8068
            ],
            [
              29.9033,
              113.6272
            ],
            [
              29.7029,
              113.3706
            ],
            [
              29.4485,
              113.1437
            ],
            [
              29.4717,
              113.0875
            ],
            [
              29.4356,
              113.0687
            ],
            [
              29.5095,
              113.0353
            ],
            [
              29.4585,
              112.8753
            ],
            [
              29.3943,
              112.8096
            ],
            [
              29.1825,
              112.7158
            ],
            [
              29.2479,
              112.2293
            ],
            [
              29.2101,
              112.2011
            ],
            [
              29.2322,
              112.1126
            ],
            [
              29.1556,
              112.1246
            ],
            [
              29.1166,
              112.229
            ],
            [
              29.0613,
              112.2847
            ],
            [
              28.874,
              112.2665
            ],
            [
              28.7998,
              112.3008
            ],
            [
              28.732,
              112.2771
            ],
            [
              28.6781,
              112.1928
            ],
            [
              28.6408,
              112.0943
            ],
            [
              28.6793,
              112.0283
            ],
            [
              28.6402,
              112.0231
            ],
            [
              28.6761,
              111.9143
            ],
            [
              28.6431,
              111.903
            ],
            [
              28.6174,
              111.8323
            ],
            [
              28.6522,
              111.7273
            ],
            [
              28.5926,
              111.6863
            ],
            [
              28.628,
              111.6538
            ],
            [
              28.6344,
              111.5638
            ],
            [
              28.5607,
              111.4728
            ],
            [
              28.5204,
              111.3248
            ],
            [
              28.5335,
              111.2118
            ],
            [
              28.5149,
              111.1503
            ],
            [
              28.4625,
              111.1093
            ],
            [
              28.4067,
              110.86
            ],
            [
              28.3046,
              110.7191
            ],
            [
              28.2717,
              110.7926
            ],
            [
              28.2085,
              110.8083
            ],
            [
              28.2037,
              110.8505
            ],
            [
              28.0896,
              110.8183
            ],
            [
              28.0691,
              110.8833
            ],
            [
              27.9312,
              110.8048
            ],
            [
              27.9128,
              111.153
            ],
            [
              27.8567,
              111.3231
            ],
            [
              27.8829,
              111.4807
            ],
            [
              27.8212,
              111.6151
            ],
            [
              27.8306,
              111.7223
            ],
            [
              27.7259,
              111.9282
            ],
            [
              27.5903,
              112.0501
            ],
            [
              27.6556,
              112.0959
            ],
            [
              27.6476,
              112.1614
            ],
            [
              27.7167,
              112.2349
            ],
            [
              27.7073,
              112.2901
            ],
            [
              27.825,
              112.424
            ],
            [
              27.8209,
              112.5082
            ],
            [
              27.7492,
              112.6306
            ],
            [
              27.6355,
              112.6502
            ],
            [
              27.4594,
              112.5832
            ],
            [
              27.0959,
              112.5602
            ],
            [
              27.0161,
              112.5256
            ],
            [
              26.8552,
              112.37
            ],
            [
              26.5921,
              112.3735
            ],
            [
              26.3734,
              112.2944
            ],
            [
              26.222,
              112.181
            ],
            [
              26.1206,
              112.2218
            ],
            [
              26.1616,
              112.3508
            ],
            [
              26.2033,
              112.3763
            ],
            [
              26.1781,
              112.4708
            ],
            [
              26.1359,
              112.4968
            ],
            [
              26.1645,
              112.5689
            ],
            [
              26.3045,
              112.577
            ],
            [
              26.4056,
              112.7772
            ],
            [
              26.5323,
              112.7835
            ],
            [
              26.5821,
              112.8296
            ],
            [
              26.5878,
              112.8868
            ],
            [
              26.8191,
              112.9321
            ],
            [
              26.9792,
              113.0326
            ],
            [
              27.0523,
              113.1408
            ],
            [
              27.0767,
              113.3211
            ],
            [
              26.985,
              113.4085
            ],
            [
              26.8543,
              113.4347
            ],
            [
              26.6856,
              113.3757
            ],
            [
              26.5633,
              113.4217
            ]
          ],
          "precision": "政区代理示意",
          "date": "四世纪初（晋）",
          "sources": [
            "fangyan-3",
            "guopu"
          ],
          "basis": "郭璞《方言注》卷三「沅湘之南或謂之𦵯」，注云「今長沙人呼野蘓為𦵯，音車轄。沅，水名，在武陵」，以晋长沙郡人称说立论。晋长沙郡治临湘县，在今湖南省长沙市。几何按长沙郡一郡取面（历史政区边界图层 Y250 府州切片，1 单元、历史并集 73277.5 km²、1 部件、现代县 58 个）；区域边界完全由政区给定而非由方言材料给定（材料只有一条词形）。与仓库既有记录 weijin-gujin-jing（荆，《古今注》荆人称「⿱」为「蕺」，按西晋荆州郡国治所点凸包示意）在长沙郡境内重叠，两条并存、建模方式不同，图例须区分。"
        },
        {
          "id": "nanbei-lingling-jun",
          "kind": "region",
          "name": "零陵郡",
          "original": "俗謂蘭爲都梁",
          "dialectName": "",
          "dialectNameBasis": "置空待考：《水经注》只记「俗謂蘭爲都梁」，未给分区专名。",
          "coordinates": [
            [
              26.0208,
              110.1509
            ],
            [
              26.0633,
              110.1772
            ],
            [
              26.0711,
              110.1921
            ],
            [
              26.046,
              110.2077
            ],
            [
              26.0252,
              110.2408
            ],
            [
              26.0066,
              110.2469
            ],
            [
              25.968,
              110.2438
            ],
            [
              25.9643,
              110.2573
            ],
            [
              25.9785,
              110.3211
            ],
            [
              26.0426,
              110.3519
            ],
            [
              26.0575,
              110.3487
            ],
            [
              26.0972,
              110.3725
            ],
            [
              26.1815,
              110.4668
            ],
            [
              26.1829,
              110.4731
            ],
            [
              26.1685,
              110.486
            ],
            [
              26.1797,
              110.5032
            ],
            [
              26.2243,
              110.5383
            ],
            [
              26.2476,
              110.5437
            ],
            [
              26.2654,
              110.5379
            ],
            [
              26.2675,
              110.5718
            ],
            [
              26.309,
              110.5827
            ],
            [
              26.337,
              110.608
            ],
            [
              26.3359,
              110.6167
            ],
            [
              26.3189,
              110.6214
            ],
            [
              26.3137,
              110.6307
            ],
            [
              26.3184,
              110.6769
            ],
            [
              26.3119,
              110.6933
            ],
            [
              26.295,
              110.7064
            ],
            [
              26.317,
              110.7371
            ],
            [
              26.2969,
              110.7457
            ],
            [
              26.2724,
              110.7278
            ],
            [
              26.2522,
              110.7568
            ],
            [
              26.2615,
              110.784
            ],
            [
              26.2593,
              110.832
            ],
            [
              26.2714,
              110.8511
            ],
            [
              26.2764,
              110.8939
            ],
            [
              26.2582,
              110.9173
            ],
            [
              26.2817,
              110.9309
            ],
            [
              26.3191,
              110.923
            ],
            [
              26.3325,
              110.9398
            ],
            [
              26.3695,
              110.9347
            ],
            [
              26.3803,
              110.9446
            ],
            [
              26.386,
              110.9725
            ],
            [
              26.3583,
              110.9895
            ],
            [
              26.3603,
              111.0087
            ],
            [
              26.3689,
              111.0307
            ],
            [
              26.4624,
              111.1418
            ],
            [
              26.4599,
              111.1779
            ],
            [
              26.4517,
              111.1856
            ],
            [
              26.4696,
              111.1934
            ],
            [
              26.4693,
              111.2307
            ],
            [
              26.4813,
              111.2297
            ],
            [
              26.479,
              111.2468
            ],
            [
              26.4921,
              111.2521
            ],
            [
              26.4963,
              111.2642
            ],
            [
              26.489,
              111.268
            ],
            [
              26.4895,
              111.2788
            ],
            [
              26.5175,
              111.2892
            ],
            [
              26.5496,
              111.2773
            ],
            [
              26.5825,
              111.2974
            ],
            [
              26.6039,
              111.2928
            ],
            [
              26.6305,
              111.3016
            ],
            [
              26.6816,
              111.2738
            ],
            [
              26.7105,
              111.3081
            ],
            [
              26.7452,
              111.3203
            ],
            [
              26.8058,
              111.3106
            ],
            [
              26.8363,
              111.317
            ],
            [
              26.8658,
              111.3531
            ],
            [
              26.8699,
              111.4375
            ],
            [
              26.8587,
              111.4796
            ],
            [
              26.8661,
              111.5132
            ],
            [
              26.8386,
              111.5393
            ],
            [
              26.863,
              111.5437
            ],
            [
              26.8906,
              111.5801
            ],
            [
              26.9241,
              111.5732
            ],
            [
              26.9326,
              111.5647
            ],
            [
              26.9677,
              111.5703
            ],
            [
              26.9595,
              111.6081
            ],
            [
              26.9774,
              111.6427
            ],
            [
              27.0022,
              111.6479
            ],
            [
              27.0224,
              111.6397
            ],
            [
              27.036,
              111.6646
            ],
            [
              27.0367,
              111.6823
            ],
            [
              27.0732,
              111.7199
            ],
            [
              27.0578,
              111.7592
            ],
            [
              27.0408,
              111.7751
            ],
            [
              27.0325,
              111.8061
            ],
            [
              27.0144,
              111.8264
            ],
            [
              27.012,
              111.8747
            ],
            [
              27.0366,
              111.9295
            ],
            [
              27.0977,
              111.9857
            ],
            [
              27.0692,
              112.0196
            ],
            [
              27.0391,
              112.095
            ],
            [
              26.984,
              112.1835
            ],
            [
              26.9522,
              112.2777
            ],
            [
              26.9255,
              112.3229
            ],
            [
              26.8954,
              112.3493
            ],
            [
              26.8552,
              112.37
            ],
            [
              26.8001,
              112.3662
            ],
            [
              26.7315,
              112.3832
            ],
            [
              26.6529,
              112.3719
            ],
            [
              26.5921,
              112.3735
            ],
            [
              26.5406,
              112.3418
            ],
            [
              26.3734,
              112.2944
            ],
            [
              26.316,
              112.2497
            ],
            [
              26.2562,
              112.2176
            ],
            [
              26.222,
              112.181
            ],
            [
              26.1818,
              112.1806
            ],
            [
              26.1438,
              112.212
            ],
            [
              26.1206,
              112.2218
            ],
            [
              26.0876,
              112.2226
            ],
            [
              26.1063,
              112.2173
            ],
            [
              26.0958,
              112.1716
            ],
            [
              26.0507,
              112.1127
            ],
            [
              26.0397,
              112.0848
            ],
            [
              26.0763,
              112.0918
            ],
            [
              26.1369,
              112.0509
            ],
            [
              26.1334,
              112.0348
            ],
            [
              26.1068,
              112.0296
            ],
            [
              26.0933,
              111.9957
            ],
            [
              26.1036,
              111.9732
            ],
            [
              26.1195,
              111.9598
            ],
            [
              26.1262,
              111.9352
            ],
            [
              26.1193,
              111.8867
            ],
            [
              26.1666,
              111.8299
            ],
            [
              26.1408,
              111.7479
            ],
            [
              26.0936,
              111.7375
            ],
            [
              26.0876,
              111.6787
            ],
            [
              26.0735,
              111.6695
            ],
            [
              26.0554,
              111.639
            ],
            [
              26.0235,
              111.619
            ],
            [
              25.9567,
              111.6061
            ],
            [
              25.9469,
              111.5875
            ],
            [
              25.9305,
              111.5795
            ],
            [
              25.8811,
              111.5035
            ],
            [
              25.8598,
              111.4828
            ],
            [
              25.836,
              111.4198
            ],
            [
              25.7722,
              111.4349
            ],
            [
              25.7707,
              111.4108
            ],
            [
              25.7438,
              111.3951
            ],
            [
              25.7362,
              111.3826
            ],
            [
              25.7345,
              111.3206
            ],
            [
              25.7156,
              111.2996
            ],
            [
              25.6853,
              111.3088
            ],
            [
              25.6414,
              111.3041
            ],
            [
              25.6059,
              111.3342
            ],
            [
              25.5594,
              111.3112
            ],
            [
              25.5303,
              111.3232
            ],
            [
              25.4909,
              111.3
            ],
            [
              25.4441,
              111.2915
            ],
            [
              25.4164,
              111.2561
            ],
            [
              25.3789,
              111.2311
            ],
            [
              25.3599,
              111.2008
            ],
            [
              25.3614,
              111.1757
            ],
            [
              25.3011,
              111.1283
            ],
            [
              25.2613,
              111.0565
            ],
            [
              25.2597,
              111.0336
            ],
            [
              25.2319,
              110.9513
            ],
            [
              25.2404,
              110.9161
            ],
            [
              25.2355,
              110.88
            ],
            [
              25.2134,
              110.849
            ],
            [
              25.1898,
              110.8418
            ],
            [
              25.1775,
              110.8251
            ],
            [
              25.1794,
              110.7925
            ],
            [
              25.1959,
              110.7829
            ],
            [
              25.1945,
              110.7645
            ],
            [
              25.2166,
              110.7218
            ],
            [
              25.2379,
              110.7177
            ],
            [
              25.244,
              110.7389
            ],
            [
              25.2684,
              110.7292
            ],
            [
              25.2879,
              110.7405
            ],
            [
              25.3095,
              110.7388
            ],
            [
              25.323,
              110.7071
            ],
            [
              25.3479,
              110.6812
            ],
            [
              25.3377,
              110.6552
            ],
            [
              25.3588,
              110.622
            ],
            [
              25.3426,
              110.5718
            ],
            [
              25.3474,
              110.5523
            ],
            [
              25.3795,
              110.5491
            ],
            [
              25.4298,
              110.497
            ],
            [
              25.5009,
              110.5044
            ],
            [
              25.5058,
              110.4532
            ],
            [
              25.5563,
              110.4259
            ],
            [
              25.5873,
              110.3916
            ],
            [
              25.5844,
              110.3794
            ],
            [
              25.5674,
              110.3696
            ],
            [
              25.5715,
              110.3408
            ],
            [
              25.6015,
              110.337
            ],
            [
              25.6176,
              110.3018
            ],
            [
              25.633,
              110.2871
            ],
            [
              25.6642,
              110.2922
            ],
            [
              25.6926,
              110.274
            ],
            [
              25.7369,
              110.2691
            ],
            [
              25.7604,
              110.2432
            ],
            [
              25.7792,
              110.2481
            ],
            [
              25.7898,
              110.2331
            ],
            [
              25.785,
              110.2064
            ],
            [
              25.8011,
              110.2007
            ],
            [
              25.9684,
              110.1929
            ],
            [
              26.001,
              110.1635
            ]
          ],
          "precision": "政区代理示意",
          "date": "六世纪前期（郦道元《水经注》，北魏）",
          "sources": [
            "shuijing-38",
            "songshu-37"
          ],
          "basis": "《水经注》卷三十八「資水」条：「出零陵都梁縣路山……縣西有小山，山上有渟水，既清且淺，其中悉生蘭草，緑葉紫莖，芳風藻川，蘭馨遠馥，俗謂蘭爲都梁，山因以號，縣受名焉」，以「俗謂」标示零陵一带的口语词形。零陵郡治泉陵，在今湖南永州零陵区；《宋書》卷三十七·州郡志三「零陵內史，漢武帝元鼎六年立。領縣七」（宋制称「內史」不称「太守」）。几何按零陵郡一郡取面（历史政区边界图层 Y500 府州切片，1 单元、历史并集 21602.0 km²、2 部件、现代县 9 个）；该郡面跨今湖南永州与广西全州、兴安、灌阳、资源（汉晋零陵郡辖洮阳、观阳等县），故整面计入。"
        },
        {
          "id": "suitang-jiangnan",
          "kind": "region",
          "name": "江南东道·吴音",
          "original": "江南",
          "dialectName": "吴音（江南音）",
          "dialectNameBasis": "慧琳《一切经音义》径称「吳音」（卷十二「打治」条「打吳音為頂今不取」、卷七十九「牛湩」条「吳音呼乳汁為湩今江南見行此音」、卷七「浮囊」条「下二皆吳楚之音也。今並不取」），玄应径称「江南」（卷六十四「關中名鑽江南名鐏」、卷七十一「山東言甲趺江南言跘跨」、卷四十四「今江北通謂伏卵為菢江南日蓲」、卷三十一「江南言櫼子林反」）；两者所指为同一区，故合为「吴音（江南音）」。须注意慧琳「吳音」有时专指陆法言《切韵》的反切音而非当时口语，本条在图上宜标「音义书所记音注」。",
          "coordinates": [
            [
              28.3807,
              121.1722
            ],
            [
              28.2853,
              121.1164
            ],
            [
              28.297,
              121.0362
            ],
            [
              28.2481,
              121.1319
            ],
            [
              27.9817,
              120.9659
            ],
            [
              27.9717,
              120.8116
            ],
            [
              27.8763,
              120.859
            ],
            [
              27.586,
              120.5969
            ],
            [
              27.4796,
              120.6876
            ],
            [
              27.3687,
              120.6504
            ],
            [
              27.4029,
              120.5463
            ],
            [
              27.1689,
              120.4751
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.5378,
              119.3722
            ],
            [
              27.4266,
              119.2472
            ],
            [
              27.4997,
              119.0067
            ],
            [
              27.4613,
              118.9118
            ],
            [
              27.5254,
              118.8551
            ],
            [
              27.7171,
              118.8918
            ],
            [
              27.9785,
              118.7233
            ],
            [
              28.2466,
              118.7989
            ],
            [
              28.3124,
              118.705
            ],
            [
              28.2422,
              118.4801
            ],
            [
              28.5327,
              118.4239
            ],
            [
              28.6417,
              117.9198
            ],
            [
              28.9138,
              117.8626
            ],
            [
              28.9179,
              118.0426
            ],
            [
              28.9934,
              118.0969
            ],
            [
              29.1787,
              118.0286
            ],
            [
              29.2858,
              118.0711
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.0287,
              117.5677
            ],
            [
              29.1652,
              117.4853
            ],
            [
              29.1564,
              117.3887
            ],
            [
              29.3989,
              117.4812
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.5959,
              117.6763
            ],
            [
              29.5995,
              117.5361
            ],
            [
              29.8875,
              117.3598
            ],
            [
              29.9298,
              117.2012
            ],
            [
              29.8363,
              117.073
            ],
            [
              29.952,
              116.8956
            ],
            [
              30.316,
              117.1643
            ],
            [
              30.3923,
              117.1043
            ],
            [
              30.507,
              117.2314
            ],
            [
              30.6278,
              117.2096
            ],
            [
              30.7967,
              117.6959
            ],
            [
              31.0576,
              117.7441
            ],
            [
              31.0943,
              117.9849
            ],
            [
              31.2818,
              118.0317
            ],
            [
              31.2153,
              118.0808
            ],
            [
              31.3051,
              118.3465
            ],
            [
              31.7251,
              118.4119
            ],
            [
              32.2045,
              118.7884
            ],
            [
              32.2649,
              119.4577
            ],
            [
              32.2552,
              119.5992
            ],
            [
              32.1944,
              119.6214
            ],
            [
              32.2657,
              119.6933
            ],
            [
              31.968,
              120.0169
            ],
            [
              32.0436,
              120.4885
            ],
            [
              31.8326,
              120.7492
            ],
            [
              31.6761,
              121.1642
            ],
            [
              31.1809,
              121.7879
            ],
            [
              30.8669,
              121.8299
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.3756,
              120.9051
            ],
            [
              30.3795,
              120.4393
            ],
            [
              30.2575,
              120.2379
            ],
            [
              30.1247,
              120.8132
            ],
            [
              30.3138,
              121.3188
            ],
            [
              29.9571,
              121.6984
            ],
            [
              29.9019,
              122.1324
            ],
            [
              29.7758,
              121.8776
            ],
            [
              29.5646,
              121.7015
            ],
            [
              29.5075,
              121.5254
            ],
            [
              29.557,
              121.5131
            ],
            [
              29.4665,
              121.4261
            ],
            [
              29.4214,
              121.4628
            ],
            [
              29.4917,
              121.5078
            ],
            [
              29.391,
              121.4904
            ],
            [
              29.5412,
              121.723
            ],
            [
              29.4776,
              121.8029
            ],
            [
              29.5388,
              121.8591
            ],
            [
              29.5435,
              121.7445
            ],
            [
              29.6054,
              121.7941
            ],
            [
              29.6011,
              121.9913
            ],
            [
              29.5323,
              121.9166
            ],
            [
              29.4526,
              121.9842
            ],
            [
              29.3844,
              121.8968
            ],
            [
              29.2239,
              121.9739
            ],
            [
              29.199,
              121.8001
            ],
            [
              29.3782,
              121.8062
            ],
            [
              29.1918,
              121.7498
            ],
            [
              29.1853,
              121.6563
            ],
            [
              29.3232,
              121.6718
            ],
            [
              29.1828,
              121.638
            ],
            [
              29.2786,
              121.5394
            ],
            [
              29.1886,
              121.5315
            ],
            [
              29.1696,
              121.4202
            ],
            [
              29.0982,
              121.4673
            ],
            [
              29.1024,
              121.6465
            ],
            [
              29.0435,
              121.6295
            ],
            [
              29.0589,
              121.5347
            ],
            [
              29.0011,
              121.5298
            ],
            [
              29.0512,
              121.5703
            ],
            [
              29.0142,
              121.7128
            ],
            [
              28.9118,
              121.6947
            ],
            [
              28.9562,
              121.5415
            ],
            [
              28.9393,
              121.5148
            ],
            [
              28.8672,
              121.6816
            ],
            [
              28.7919,
              121.6817
            ],
            [
              28.6705,
              121.4829
            ],
            [
              28.3657,
              121.5933
            ],
            [
              28.351,
              121.6685
            ],
            [
              28.2844,
              121.6406
            ],
            [
              28.3096,
              121.4019
            ],
            [
              28.1386,
              121.3493
            ],
            [
              28.3318,
              121.2147
            ],
            [
              28.3658,
              121.2772
            ]
          ],
          "precision": "政区代理示意",
          "date": "隋唐五代",
          "sources": [
            "suitang-huilin-yinyi-12",
            "suitang-huilin-yinyi-79",
            "suitang-huilin-yinyi-7",
            "suitang-xuanying-yinyi-64",
            "suitang-xuanying-yinyi-71",
            "suitang-xuanying-yinyi-44",
            "suitang-xuanying-yinyi-31",
            "suitang-kehong-suihanlu",
            "suitang-lingbiao-3",
            "suitang-jiutangshu-40"
          ],
          "basis": "以唐江南道润州、常州、苏州、湖州、杭州、越州、台州、婺州、衢州、睦州、歙州、括州、温州及宣州十四州为代理，按 700 年州界取并集（历史政区边界图层 Y700 府州切片，15 单元中 14 州命中、历史并集 170303.6 km²、35 部件、现代县 166 个），不含福建（慧琳、玄应「江南」用例均不涉闽）。《旧唐书》卷四十·地理志三「江南道」下分江南东道、江南西道列州：东道领润、常、苏、湖、杭、越、明、台、婺、衢、信、睦、歙、处、温、福、泉、建、汀、漳；宣州属江南西道。明州（开元二十六年置）、信州（乾元元年置）在 700 年尚未置州；池州于武德七年置、贞观元年废入宣州、永泰元年（765）割宣州之秋浦、青阳、至德三县复置，故 700 年无池州、其地属宣州——本条几何未含池州即因此，非面层缺失。处州即括州（武德四年置括州，大历十四年改处州），700 年称括州。证据 A 级：慧琳卷十二「打治」条「打吳音為頂今不取集訓音德冷反」、卷七十九「牛湩」条「牛湩家用反吳音呼乳汁為湩今江南見行此音從水重聲」、卷七「浮囊」条「浮囊附無反。玉篇音扶尤反陸法言音薄謀反下二皆吳楚之音也。今並不取。」；玄应卷六十四「錫杖」条「錫杖下頭䥫也應作鑽子亂反關中名鑽江南名鐏鐏音在困反」、卷七十一「加趺」条「山東言甲趺江南言跘跨跘音平患反跨口瓜反」、卷四十四「烏伏」条「今江北通謂伏卵為菢江南日蓲音央富反」、卷三十一「因榍」条「因榍又作𣓔同先結反江南言櫼子林反𣓔通語也」；可洪《新集藏经音义随函录》第二十五册「又似賜反者吴音也吴人呼寺為字」。卷次说明：上文卷三十一、四十四、六十四、七十一是慧琳《一切经音义》一百卷本的卷次，其中玄应撰诸段以「玄應」「沙門玄應撰」「翻經沙門玄應撰」署名嵌入（玄应《一切经音义》本身只有二十五卷），本条实际依据的是一部多作者合编的音义书（慧琳撰、玄應撰、大乘基撰诸段并见）。缺口：慧琳「吳音」有时专指《切韵》反切音而非当时口语，图上宜标「音义书所记音注」；玄应「江南」与「江北」的分界即长江，而唐代江南道含宣、歙（皖南）、江北不含，须在图例说明；与 weijin-wuchu（吴楚，跨地域示意）、song-hang（钱塘一带，地域示意）、weijin-jiangnan（江南，流域方位示意）重叠，须分两层；仓库已有 unlocated 记录 suitang-huilin-j79-niudong、suitang-xuanying-j31-xie、suitang-xuanying-j44-bao、suitang-xuanying-j64-zuan、suitang-xuanying-j71-jiafu 引同批材料，一律保留不动。"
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
          "name": "两浙路（吴地）",
          "original": "吳人",
          "dialectName": "吴音",
          "dialectNameBasis": "陆游《老学庵笔记》卷二「錢王名其居曰握髮殿，吳音『握』『惡』相亂，錢塘人遂謂其處曰：『此錢大王惡發殿也』」；卷六「吳人訛『魚』字，則一韻皆開口」",
          "placeId": "吴地",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "lu",
            "song-laoxuean-6",
            "songshi-88"
          ],
          "basis": "由泛称「吴地」改为政区代理：按《宋史》卷八十八·地理四两浙路南渡后东、西两路建置取并集（临安府、平江府、镇江府、嘉兴府、安吉州、常州、严州、江阴军、绍兴府、庆元府、瑞安府、婺州、台州、衢州、处州）。证据 A 级：陆游《老学庵笔记》卷二「今吳人正謂之落蘇」「錢王名其居曰握髮殿，吳音『握』『惡』相亂，錢塘人遂謂其處曰：『此錢大王惡發殿也』」，卷六「吳人訛『魚』字，則一韻皆開口」。缺口：陆游笔下「吴人」是人群称，政区代理是落地方式而非文献结论；皖南（江南东路）是否属「吴」仍有争议，与 song-jiangnan 的分界依《宋史》路界而非文献方言界；舟山群岛隔海成飞地；《宋史》「紹興、慶元里安三府」中的「里安」当为「瑞安」之讹，本条按瑞安府处理。",
          "coordinates": [
            [
              28.3789,
              121.1787
            ],
            [
              28.2853,
              121.1164
            ],
            [
              28.297,
              121.0362
            ],
            [
              28.2481,
              121.1319
            ],
            [
              27.9817,
              120.9659
            ],
            [
              27.9717,
              120.8116
            ],
            [
              27.8763,
              120.859
            ],
            [
              27.586,
              120.5969
            ],
            [
              27.4796,
              120.6876
            ],
            [
              27.3687,
              120.6504
            ],
            [
              27.4029,
              120.5463
            ],
            [
              27.1689,
              120.4751
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.4244,
              119.2401
            ],
            [
              27.4868,
              119.1195
            ],
            [
              27.4629,
              118.9085
            ],
            [
              27.7171,
              118.8918
            ],
            [
              28.0561,
              118.7123
            ],
            [
              28.2408,
              118.8031
            ],
            [
              28.3121,
              118.7091
            ],
            [
              28.2758,
              118.4307
            ],
            [
              28.6739,
              118.4326
            ],
            [
              28.9169,
              118.2668
            ],
            [
              28.9973,
              118.0934
            ],
            [
              29.2099,
              118.035
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.5176,
              118.4808
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.955,
              118.893
            ],
            [
              30.3257,
              118.8869
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.6526,
              119.4397
            ],
            [
              31.0216,
              119.6296
            ],
            [
              31.1392,
              119.6325
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.6863,
              119.3151
            ],
            [
              31.9717,
              119.3655
            ],
            [
              32.2295,
              119.225
            ],
            [
              32.2552,
              119.5992
            ],
            [
              32.1964,
              119.6391
            ],
            [
              32.3243,
              119.7651
            ],
            [
              32.2729,
              119.8518
            ],
            [
              32.0256,
              119.8932
            ],
            [
              31.9702,
              120.0114
            ],
            [
              32.0376,
              120.5051
            ],
            [
              31.8326,
              120.7492
            ],
            [
              31.6645,
              121.1814
            ],
            [
              31.144,
              121.8094
            ],
            [
              30.8669,
              121.8299
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.3756,
              120.9051
            ],
            [
              30.3795,
              120.4393
            ],
            [
              30.2575,
              120.2379
            ],
            [
              30.1247,
              120.8132
            ],
            [
              30.3138,
              121.3188
            ],
            [
              29.9571,
              121.6984
            ],
            [
              29.9019,
              122.1324
            ],
            [
              29.7758,
              121.8776
            ],
            [
              29.5646,
              121.7015
            ],
            [
              29.5075,
              121.5254
            ],
            [
              29.557,
              121.5131
            ],
            [
              29.4665,
              121.4261
            ],
            [
              29.4214,
              121.4628
            ],
            [
              29.4917,
              121.5078
            ],
            [
              29.391,
              121.4904
            ],
            [
              29.5412,
              121.723
            ],
            [
              29.4776,
              121.8029
            ],
            [
              29.5388,
              121.8591
            ],
            [
              29.5435,
              121.7445
            ],
            [
              29.6054,
              121.7941
            ],
            [
              29.6011,
              121.9913
            ],
            [
              29.5323,
              121.9166
            ],
            [
              29.4526,
              121.9842
            ],
            [
              29.3844,
              121.8968
            ],
            [
              29.2239,
              121.9739
            ],
            [
              29.199,
              121.8001
            ],
            [
              29.3782,
              121.8062
            ],
            [
              29.1918,
              121.7498
            ],
            [
              29.1853,
              121.6563
            ],
            [
              29.3232,
              121.6718
            ],
            [
              29.1828,
              121.638
            ],
            [
              29.2786,
              121.5394
            ],
            [
              29.1886,
              121.5315
            ],
            [
              29.1696,
              121.4202
            ],
            [
              29.0982,
              121.4673
            ],
            [
              29.1024,
              121.6465
            ],
            [
              29.0435,
              121.6295
            ],
            [
              29.0589,
              121.5347
            ],
            [
              29.0011,
              121.5298
            ],
            [
              29.0512,
              121.5703
            ],
            [
              29.0142,
              121.7128
            ],
            [
              28.9118,
              121.6947
            ],
            [
              28.9562,
              121.5415
            ],
            [
              28.9393,
              121.5148
            ],
            [
              28.8672,
              121.6816
            ],
            [
              28.7919,
              121.6817
            ],
            [
              28.6705,
              121.4829
            ],
            [
              28.3657,
              121.5933
            ],
            [
              28.351,
              121.6685
            ],
            [
              28.2844,
              121.6406
            ],
            [
              28.3096,
              121.4019
            ],
            [
              28.1386,
              121.3493
            ],
            [
              28.3318,
              121.2147
            ],
            [
              28.3658,
              121.2772
            ]
          ]
        },
        {
          "id": "song-hang",
          "kind": "region",
          "name": "钱塘一带",
          "original": "錢塘、杭人",
          "dialectName": "吴语",
          "dialectNameBasis": "「唐人称淮水以南为『吴语』，钱塘流域属之」——该句出处本轮未核到，暂不作已核证据，dialectName「吴语」待核（所据三条来源原文均未出现「吴语」字样）",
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
            "song-laoxuean-6"
          ],
          "basis": "陆游称「中原惟洛陽得天地之中，語音最正」，并举弦与玄、犬与遣相混之例，指宋代西京河南府治洛阳县。历史政区治所点位库的县点（系统号 82840，名称“洛阳县”，起止 1087–1911）标注其治所为今河南洛阳市，坐标取该点。",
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
            "song-laoxuean-8"
          ],
          "basis": "陆游记游成都过木行街，见市肆署「郭家鮮翠紅紫鋪」，问土人乃知蜀语「鮮翠」犹言「鮮明」。宋代成都府治成都县，历史政区治所点位库的县点（系统号 44394，名称“成都县”）标注为今四川成都市旧城区。木行街的街口位置无考，故以府治标示。",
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
            "song-laoxuean-1"
          ],
          "basis": "陆游自述在南郑见西邮俚俗称父为「老子」，并以之解释西人称范仲淹父子为大小范老子。南宋时南郑为兴元府治所，历史政区治所点位库的县点（系统号 200046，名称“南郑县”，起止 581–1218）标注为今陕西汉中市东二里。",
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
            "song-dongjing-3"
          ],
          "basis": "《东京梦华录》记东京外城诸门俗呼与正名，并记州桥夜市「都人謂之『裏頭』」，所述即北宋都城开封府。历史政区治所点位库的县点（系统号 44323，名称“开封县”，起止 712–1367）标注为今河南开封市。",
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
            "song-pingzhou-2"
          ],
          "basis": "朱彧记广州市舶亭枕水、海舶帆席方言称「加突」，以及「諸國人至廣州」不归者称「住唐」。宋代广州治南海县，历史政区治所点位库的县点（系统号 42197，名称“南海县”，起止 972–1911）标注为广东省广州市。",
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
            "song-yunlu"
          ],
          "basis": "赵彦卫记朱勔之父朱冲为「吳中常賣人」，方言以微细物博易于乡市中自唱曰常卖，一日至虎丘。宋代平江府治吴县、长洲县，历史政区治所点位库的县点（系统号 40406、40407）标注为今江苏苏州市区。虎丘在今苏州西北，文献未给方位，故以府治标示。",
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
            "song-dongpo-3"
          ],
          "basis": "苏轼记眉州青神县道侧小佛屋俗谓「豬母佛」，因蜀人谓牝猪为母而得名。历史政区治所点位库的县点（系统号 96190，名称“青神县”，起止 625–1376）标注为今四川省青神县治。",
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
            "song-dongpo-4"
          ],
          "basis": "苏轼居黄州时记「今黃州都十五里許有永安城，而俗謂之『女王城』」。宋代黄州治黄冈县，历史政区治所点位库的县点（系统号 43510，名称“黄冈县”，起止 885–1911）标注为今湖北黄州市。",
          "coordinates": [
            30.44699,
            114.86549
          ]
        },
        {
          "id": "song-min",
          "kind": "region",
          "name": "福建路（闽）",
          "original": "閩人、閩音",
          "dialectName": "闽音",
          "dialectNameBasis": "陆游《老学庵笔记》卷六「閩人訛『高』字，則謂『高』為『歌』，謂『勞』為『羅』」；卷八「陳師錫家享儀，謂冬至前一日為『冬住』……蓋閩音也」",
          "placeId": "闽",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "song-laoxuean-6",
            "song-laoxuean-8",
            "songshi-89"
          ],
          "basis": "由泛称「闽」改为政区代理：按《宋史》卷八十九·地理五福建路南渡后建置取并集（福州、建宁府、泉州、南剑州、漳州、汀州、邵武军、兴化军）。证据 A 级：陆游《老学庵笔记》卷六「閩人訛『高』字，則謂『高』為『歌』，謂『勞』為『羅』」，卷八「陳師錫家享儀，謂冬至前一日為『冬住』，與歲除夜為對，蓋閩音也」。缺口：陆游两条都只到「閩人」层级、未指州县，政区代理是落地方式而非文献结论；金门县隔海成飞地；周去非《岭外代答》所记钦州「盡閩音」属移民飞地，不在本条范围内（本轮未核到原文，未登记为来源）；南平市在模型中无区县单元，按市域残差单元保留。",
          "coordinates": [
            [
              24.4924,
              118.0447
            ],
            [
              24.4797,
              117.7757
            ],
            [
              24.3759,
              117.9022
            ],
            [
              24.414,
              118.0585
            ],
            [
              24.3325,
              118.0196
            ],
            [
              24.3598,
              118.0979
            ],
            [
              24.2722,
              118.1388
            ],
            [
              24.1589,
              117.9715
            ],
            [
              24.2295,
              117.9579
            ],
            [
              24.1918,
              117.9115
            ],
            [
              24.0395,
              117.9051
            ],
            [
              23.9045,
              117.7495
            ],
            [
              24.0122,
              117.7978
            ],
            [
              24.0447,
              117.7093
            ],
            [
              23.722,
              117.5912
            ],
            [
              23.8863,
              117.5984
            ],
            [
              23.9438,
              117.3864
            ],
            [
              23.866,
              117.5046
            ],
            [
              23.7383,
              117.4342
            ],
            [
              23.7378,
              117.5355
            ],
            [
              23.6484,
              117.4216
            ],
            [
              23.5802,
              117.4387
            ],
            [
              23.572,
              117.3143
            ],
            [
              23.6724,
              117.4148
            ],
            [
              23.6836,
              117.3384
            ],
            [
              23.7906,
              117.3956
            ],
            [
              23.7782,
              117.2871
            ],
            [
              23.6084,
              117.2528
            ],
            [
              23.691,
              117.2328
            ],
            [
              23.6213,
              117.1904
            ],
            [
              23.7106,
              117.0427
            ],
            [
              24.0769,
              116.9215
            ],
            [
              24.1811,
              116.9891
            ],
            [
              24.5455,
              116.7522
            ],
            [
              24.6776,
              116.7934
            ],
            [
              24.6089,
              116.5156
            ],
            [
              24.8741,
              116.3894
            ],
            [
              24.7924,
              116.2394
            ],
            [
              24.8648,
              116.1925
            ],
            [
              24.9286,
              115.8844
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.6902,
              116.0511
            ],
            [
              25.7772,
              116.1747
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.9677,
              116.3616
            ],
            [
              26.1271,
              116.4874
            ],
            [
              26.1852,
              116.3913
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.4042,
              116.5132
            ],
            [
              26.3858,
              116.602
            ],
            [
              26.4774,
              116.6338
            ],
            [
              26.7114,
              116.5076
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.9898,
              116.6905
            ],
            [
              27.0252,
              116.9357
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.6637,
              117.0207
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8067,
              117.7358
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.9665,
              118.0897
            ],
            [
              28.0585,
              118.1211
            ],
            [
              28.0958,
              118.3372
            ],
            [
              28.2756,
              118.3744
            ],
            [
              28.2411,
              118.4858
            ],
            [
              28.3121,
              118.7091
            ],
            [
              28.2408,
              118.8031
            ],
            [
              28.0561,
              118.7123
            ],
            [
              27.7171,
              118.8918
            ],
            [
              27.4674,
              118.9011
            ],
            [
              27.4868,
              119.1195
            ],
            [
              27.4244,
              119.2401
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.1662,
              120.4359
            ],
            [
              27.2502,
              120.3666
            ],
            [
              27.2325,
              120.2977
            ],
            [
              27.3209,
              120.2875
            ],
            [
              27.2794,
              120.187
            ],
            [
              27.2134,
              120.1836
            ],
            [
              27.2385,
              120.3588
            ],
            [
              27.1731,
              120.3453
            ],
            [
              27.1541,
              120.443
            ],
            [
              27.0832,
              120.3835
            ],
            [
              27.1287,
              120.2545
            ],
            [
              26.9958,
              120.2688
            ],
            [
              26.9772,
              120.17
            ],
            [
              26.9675,
              120.2461
            ],
            [
              26.9119,
              120.2261
            ],
            [
              26.8751,
              120.0304
            ],
            [
              26.8008,
              120.1361
            ],
            [
              26.6521,
              120.1356
            ],
            [
              26.5171,
              119.8867
            ],
            [
              26.5886,
              119.8449
            ],
            [
              26.6142,
              119.9511
            ],
            [
              26.806,
              120.0755
            ],
            [
              26.7889,
              119.9231
            ],
            [
              26.6481,
              119.8667
            ],
            [
              26.7238,
              119.8553
            ],
            [
              26.7086,
              119.7868
            ],
            [
              26.7818,
              119.8538
            ],
            [
              26.8151,
              119.7855
            ],
            [
              26.8493,
              119.8543
            ],
            [
              26.8615,
              119.8453
            ],
            [
              26.837,
              119.7706
            ],
            [
              26.7046,
              119.7306
            ],
            [
              26.7973,
              119.6188
            ],
            [
              26.7598,
              119.5532
            ],
            [
              26.7043,
              119.5517
            ],
            [
              26.7427,
              119.636
            ],
            [
              26.6471,
              119.601
            ],
            [
              26.6626,
              119.5277
            ],
            [
              26.6014,
              119.5654
            ],
            [
              26.5868,
              119.7819
            ],
            [
              26.4508,
              119.8288
            ],
            [
              26.4073,
              119.7675
            ],
            [
              26.508,
              119.6469
            ],
            [
              26.4832,
              119.566
            ],
            [
              26.4428,
              119.6562
            ],
            [
              26.3134,
              119.6842
            ],
            [
              26.4265,
              119.8184
            ],
            [
              26.3519,
              119.8588
            ],
            [
              26.3729,
              119.9552
            ],
            [
              26.2662,
              119.631
            ],
            [
              26.2074,
              119.655
            ],
            [
              26.0832,
              119.5116
            ],
            [
              26.0162,
              119.7138
            ],
            [
              25.8556,
              119.5823
            ],
            [
              25.7052,
              119.6039
            ],
            [
              25.6427,
              119.4353
            ],
            [
              25.5565,
              119.5073
            ],
            [
              25.5954,
              119.6032
            ],
            [
              25.506,
              119.5516
            ],
            [
              25.4772,
              119.6389
            ],
            [
              25.3433,
              119.6401
            ],
            [
              25.4626,
              119.5662
            ],
            [
              25.3676,
              119.4856
            ],
            [
              25.4698,
              119.5089
            ],
            [
              25.4381,
              119.432
            ],
            [
              25.5124,
              119.4611
            ],
            [
              25.6216,
              119.3197
            ],
            [
              25.4367,
              119.3428
            ],
            [
              25.4601,
              119.276
            ],
            [
              25.5693,
              119.3245
            ],
            [
              25.5804,
              119.2882
            ],
            [
              25.4014,
              119.1239
            ],
            [
              25.3604,
              119.2161
            ],
            [
              25.267,
              119.208
            ],
            [
              25.3296,
              119.2856
            ],
            [
              25.2517,
              119.3631
            ],
            [
              25.2432,
              119.2803
            ],
            [
              25.1733,
              119.2743
            ],
            [
              25.187,
              119.1705
            ],
            [
              25.2665,
              119.1367
            ],
            [
              25.1127,
              119.1028
            ],
            [
              25.1385,
              119.0249
            ],
            [
              25.2519,
              119.0723
            ],
            [
              25.2302,
              118.9762
            ],
            [
              25.2675,
              118.9917
            ],
            [
              25.2597,
              119.0406
            ],
            [
              25.2893,
              119.0638
            ],
            [
              25.2471,
              118.8669
            ],
            [
              25.1722,
              118.9771
            ],
            [
              25.0843,
              118.8484
            ],
            [
              25.0075,
              118.9497
            ],
            [
              25.057,
              119.0062
            ],
            [
              24.9619,
              119.0226
            ],
            [
              24.9487,
              118.8875
            ],
            [
              24.885,
              118.9774
            ],
            [
              24.8487,
              118.717
            ],
            [
              24.9145,
              118.7443
            ],
            [
              24.9814,
              118.6573
            ],
            [
              24.8151,
              118.6205
            ],
            [
              24.7788,
              118.7821
            ],
            [
              24.6655,
              118.6374
            ],
            [
              24.5598,
              118.6508
            ],
            [
              24.5147,
              118.5709
            ],
            [
              24.5772,
              118.5921
            ],
            [
              24.6291,
              118.444
            ],
            [
              24.7108,
              118.458
            ],
            [
              24.7353,
              118.426
            ],
            [
              24.6077,
              118.4166
            ],
            [
              24.544,
              118.239
            ],
            [
              24.694,
              118.1628
            ],
            [
              24.5686,
              118.0286
            ]
          ]
        },
        {
          "id": "song-qin",
          "kind": "region",
          "name": "秦地",
          "original": "秦人",
          "dialectName": "秦音",
          "dialectNameBasis": "陆游《老学庵笔记》卷六「秦人訛『青』字，則謂『青』為『萋』，謂『經』為『稽』」；祝穆《方舆胜览》所记均州「民多秦音」、沔州「人已作秦音」两条州级证据本轮未核到原文，待核（均州属京西南路、沔州属利州路，已分别归 nansong-jingxi、nansong-li-kui，本条不另建区）",
          "placeId": "秦地",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-6"
          ],
          "basis": "陆游记「秦人訛青字，則謂青為萋，謂經為稽」。「秦」在宋人笔下指关中及邻近的旧秦地，原文未限州县。以渭河中下游至关中盆地概示。缺口：本条几何落在渭河中下游，南宋时该地已属金，与南宋疆域不重合，图例须注明；祝穆《方舆胜览》的州级「秦音」证据本轮未核到原文，待核。",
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
          "dialectName": "",
          "dialectNameBasis": "「北人」是人群称，非方言名，不计入方言区计数。原 basis 所引「南人入京师效『北语』」一语本轮未核到原文，已删去；赵彦卫《云麓漫钞》「且以言為話，南人之方言，非北人語也」已核到原文，但该条在《云麓漫钞》卷三，仓库 sources 登记为「卷四」，标签须更正",
          "placeId": "北人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-3",
            "song-laoxuean-7",
            "song-yunlu",
            "song-laoxuean-6"
          ],
          "basis": "陆游以「北人謂之牌子」「北人謂向為望」，赵彦卫以「南人之方言，非北人語也」等条与南人对举，均指黄河流域的北方汉语人群，未限州县。以黄河中下游概示。「北人」是人群称、非方言名，不计入方言区计数；本条与 nansong-zhongyuan 并存，不重复计数。",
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
          "dialectName": "",
          "dialectNameBasis": "「南人」是人群称，非方言名，不计入方言区计数。原 basis 所引周去非「杂以南音」、陆游「其语南音」两语本轮未核到原文，已删去；赵彦卫《云麓漫钞》卷三「且以言為話，南人之方言，非北人語也」已核到原文",
          "placeId": "南人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-laoxuean-3",
            "song-yunlu",
            "song-lengzhai-1",
            "song-laoxuean-6"
          ],
          "basis": "陆游以「南人謂之簡版」与北人对举，赵彦卫称「以言為話，南人之方言，非北人語也」，惠洪记南人称象牙为白暗、犀为黑暗、睡美为黑甜、饮酒为软饱。三条均以南北对举立说，未限州县。以长江中下游及其以南概示，可与吴地、广西等条重叠。「南人」是人群称、非方言名，不计入方言区计数。",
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
          "dialectName": "",
          "dialectNameBasis": "「浙人」是人群称，非方言名，不计入方言区计数。原 basis 所引陈鹄《耆旧续闻》「亦多浙音」一语本轮未核到原文，已删去；庄绰《鸡肋编》卷下「浙人呼爲『貼身』，或曰『橫床』」已核到原文（卷下）",
          "placeId": "浙人",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-jilei-xia"
          ],
          "basis": "庄绰记「浙人呼爲『貼身』，或曰『橫床』」，与西北、江南并列，所指为两浙路人群（已核到原文（卷下））。以今浙江全省概示。「浙人」是人群称、非方言名，不计入方言区计数；本条与 song-wu（两浙路政区代理）并存，不合并、不删除。",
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
          "name": "江南东路（江南）",
          "original": "江南",
          "dialectName": "吴音（江东）",
          "dialectNameBasis": "庄绰《鸡肋编》卷下以「江南」与浙人、西北并举记词形差异（本轮未核到原文，待核）；原 basis 所引曾极诗称建康「吴音」一语本轮未核到原文，已删去，待核补",
          "placeId": "江南",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "song-jilei-xia",
            "songshi-88"
          ],
          "basis": "由泛称「江南」改为政区代理：按《宋史》卷八十八·地理四江南东路南渡后建置取并集（建康府、宁国府、徽州、池州、饶州、信州、太平州、南康军、广德军）。证据 B 级：庄绰《鸡肋编》卷下记媵妾「江南又云『橫門』」，与西北、浙人并列（本轮未核到原文，待核）。缺口：与 song-wu（两浙路）的分界依《宋史》路界而非文献方言界；江南西路（江西）本期仍无文献、未建区；原 basis 所引曾极诗称建康「吴音」一语本轮未核到原文，已删去。",
          "coordinates": [
            [
              28.9903,
              118.1196
            ],
            [
              28.9755,
              118.1879
            ],
            [
              28.941,
              118.2168
            ],
            [
              28.9097,
              118.195
            ],
            [
              28.9121,
              118.2718
            ],
            [
              28.8358,
              118.2972
            ],
            [
              28.8081,
              118.3654
            ],
            [
              28.6739,
              118.4326
            ],
            [
              28.5011,
              118.4152
            ],
            [
              28.4732,
              118.4678
            ],
            [
              28.4087,
              118.4394
            ],
            [
              28.3355,
              118.4814
            ],
            [
              28.2312,
              118.3172
            ],
            [
              28.1906,
              118.3695
            ],
            [
              28.1037,
              118.3457
            ],
            [
              28.0585,
              118.1211
            ],
            [
              27.9665,
              118.0897
            ],
            [
              27.9911,
              118.0248
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.8989,
              117.7845
            ],
            [
              27.8067,
              117.7358
            ],
            [
              27.8736,
              117.5993
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8644,
              117.3454
            ],
            [
              27.9035,
              117.3208
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.7155,
              117.1985
            ],
            [
              27.8098,
              117.106
            ],
            [
              27.8966,
              117.0872
            ],
            [
              27.8616,
              117.0195
            ],
            [
              27.8941,
              117.0041
            ],
            [
              27.9693,
              117.0406
            ],
            [
              28.0537,
              116.9322
            ],
            [
              28.1056,
              116.9249
            ],
            [
              28.0755,
              116.9009
            ],
            [
              28.1058,
              116.8015
            ],
            [
              28.2193,
              116.6877
            ],
            [
              28.2653,
              116.7266
            ],
            [
              28.2585,
              116.8023
            ],
            [
              28.2941,
              116.8128
            ],
            [
              28.3688,
              116.7696
            ],
            [
              28.3804,
              116.6359
            ],
            [
              28.3537,
              116.5828
            ],
            [
              28.3929,
              116.5445
            ],
            [
              28.5026,
              116.5497
            ],
            [
              28.5866,
              116.4693
            ],
            [
              28.6811,
              116.4524
            ],
            [
              28.7203,
              116.4266
            ],
            [
              28.7609,
              116.3268
            ],
            [
              29.0472,
              116.4016
            ],
            [
              29.1384,
              116.2727
            ],
            [
              29.2247,
              116.2291
            ],
            [
              29.2464,
              116.0784
            ],
            [
              29.3011,
              116.0393
            ],
            [
              29.2843,
              115.9924
            ],
            [
              29.2528,
              115.9814
            ],
            [
              29.2041,
              116.0269
            ],
            [
              29.1695,
              115.971
            ],
            [
              29.0868,
              115.9501
            ],
            [
              28.995,
              115.8708
            ],
            [
              28.9804,
              115.8125
            ],
            [
              28.9183,
              115.8074
            ],
            [
              28.9082,
              115.7491
            ],
            [
              28.851,
              115.7663
            ],
            [
              28.8086,
              115.6741
            ],
            [
              28.7094,
              115.6391
            ],
            [
              28.7379,
              115.6128
            ],
            [
              28.7306,
              115.4585
            ],
            [
              28.7622,
              115.4407
            ],
            [
              28.8651,
              115.5238
            ],
            [
              29.0267,
              115.4625
            ],
            [
              29.045,
              115.4303
            ],
            [
              29.1175,
              115.4431
            ],
            [
              29.3463,
              115.3814
            ],
            [
              29.3165,
              115.6276
            ],
            [
              29.2325,
              115.791
            ],
            [
              29.2678,
              115.8314
            ],
            [
              29.3804,
              115.816
            ],
            [
              29.3464,
              115.8439
            ],
            [
              29.4324,
              115.8544
            ],
            [
              29.545,
              115.9876
            ],
            [
              29.6195,
              116.0221
            ],
            [
              29.6291,
              116.1433
            ],
            [
              29.5282,
              116.1296
            ],
            [
              29.5079,
              116.1708
            ],
            [
              29.5306,
              116.2192
            ],
            [
              29.5006,
              116.28
            ],
            [
              29.5824,
              116.2824
            ],
            [
              29.5479,
              116.3541
            ],
            [
              29.6347,
              116.4878
            ],
            [
              29.5738,
              116.5919
            ],
            [
              29.6037,
              116.6813
            ],
            [
              29.6438,
              116.6465
            ],
            [
              29.685,
              116.6757
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.8001,
              116.7474
            ],
            [
              29.8141,
              116.8077
            ],
            [
              29.9432,
              116.8939
            ],
            [
              30.0561,
              116.7343
            ],
            [
              30.137,
              116.8354
            ],
            [
              30.2724,
              116.9252
            ],
            [
              30.4174,
              116.8947
            ],
            [
              30.4959,
              117.0125
            ],
            [
              30.4719,
              117.199
            ],
            [
              30.5662,
              117.2472
            ],
            [
              30.6306,
              117.2126
            ],
            [
              30.7249,
              117.4251
            ],
            [
              30.7967,
              117.6959
            ],
            [
              30.8631,
              117.7296
            ],
            [
              31.0576,
              117.7441
            ],
            [
              31.1151,
              117.857
            ],
            [
              31.0705,
              117.9158
            ],
            [
              31.0943,
              117.9849
            ],
            [
              31.2818,
              118.0317
            ],
            [
              31.2153,
              118.0808
            ],
            [
              31.2855,
              118.2117
            ],
            [
              31.3001,
              118.341
            ],
            [
              31.4361,
              118.318
            ],
            [
              31.5442,
              118.3765
            ],
            [
              31.7251,
              118.4119
            ],
            [
              31.9791,
              118.6459
            ],
            [
              32.1305,
              118.7554
            ],
            [
              32.1842,
              118.7605
            ],
            [
              32.2103,
              118.8209
            ],
            [
              32.1829,
              118.8764
            ],
            [
              32.1839,
              118.9849
            ],
            [
              32.2419,
              119.0783
            ],
            [
              32.2438,
              119.1639
            ],
            [
              32.2019,
              119.2649
            ],
            [
              32.139,
              119.2419
            ],
            [
              32.0623,
              119.345
            ],
            [
              31.9683,
              119.3659
            ],
            [
              31.8379,
              119.31
            ],
            [
              31.6863,
              119.3151
            ],
            [
              31.5832,
              119.4443
            ],
            [
              31.5767,
              119.5436
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.4382,
              119.5839
            ],
            [
              31.4295,
              119.5444
            ],
            [
              31.3616,
              119.5197
            ],
            [
              31.194,
              119.5513
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.1155,
              119.6449
            ],
            [
              31.0164,
              119.6274
            ],
            [
              30.9219,
              119.5607
            ],
            [
              30.8441,
              119.5726
            ],
            [
              30.7841,
              119.5316
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.7177,
              119.4869
            ],
            [
              30.6526,
              119.4397
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6241,
              119.3117
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.5821,
              119.2639
            ],
            [
              30.5398,
              119.2393
            ],
            [
              30.5152,
              119.2702
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3294,
              119.0856
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.3639,
              118.9532
            ],
            [
              30.3257,
              118.8869
            ],
            [
              30.2388,
              118.8887
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.1625,
              118.8473
            ],
            [
              30.1556,
              118.8925
            ],
            [
              30.1081,
              118.866
            ],
            [
              29.955,
              118.893
            ],
            [
              29.9413,
              118.8354
            ],
            [
              29.8915,
              118.8314
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.6485,
              118.6436
            ],
            [
              29.6377,
              118.5728
            ],
            [
              29.5176,
              118.4808
            ],
            [
              29.5053,
              118.4026
            ],
            [
              29.4799,
              118.3976
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.4269,
              118.3059
            ],
            [
              29.4212,
              118.2154
            ],
            [
              29.395,
              118.1898
            ],
            [
              29.3506,
              118.2063
            ],
            [
              29.2882,
              118.1532
            ],
            [
              29.2936,
              118.074
            ],
            [
              29.2285,
              118.0749
            ],
            [
              29.1787,
              118.0286
            ],
            [
              29.1027,
              118.0394
            ]
          ]
        },
        {
          "id": "song-xibei",
          "kind": "region",
          "name": "西北",
          "original": "西北",
          "dialectName": "",
          "dialectNameBasis": "「西北」是方位泛称，非方言名，不计入方言区计数。庄绰《鸡肋编》卷下「今世俗西北名曰『祗候人』，或云『左右人』」已核到原文（卷下）",
          "placeId": "西北",
          "date": "南宋",
          "precision": "跨地域示意",
          "sources": [
            "song-jilei-xia"
          ],
          "basis": "庄绰记「今世俗西北名曰『祗候人』，或云『左右人』」，与浙人、江南并举（已核到原文（卷下））。以今陕甘宁一带概示，未指具体州县。「西北」是方位泛称、非方言名，不计入方言区计数。",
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
          "dialectNameBasis": "李京《云南志略》诸夷风俗专列「白人語」词条七则，逐词给出汉译对应（着衣曰衣衣、喫飯曰咽羹茹、樵採曰折薪、帛曰幕、酒曰尊、鞍曰悼泥、牆曰磚垣），「白人語」是文献原词，保留；该词兼作族称与语名，区域边界由政区给定（中庆路、威楚路、大理路），不是按语词分布推定。",
          "placeId": "中庆、威楚、大理、永昌",
          "date": "元",
          "precision": "政区代理示意",
          "sources": [
            "yuan-yunnan-zhilue",
            "yuan-yuanshi-61"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：中庆（昆明）、威楚（楚雄）、大理、永昌（保山）—— 滇中至滇西。备注：元代对白族语的成组词汇记录，7 个词条全部给出汉译对应。`kind` 用 `region`；若想更细，也可另开一条 `site`（大理）。几何：按中庆路、威楚路、大理路三路政区代理（《元史》卷六十一云南诸路行中书省）；永昌府面层缺，其境已在大理路面层内（《元史》大理路军民总管府领府二：永昌府、腾冲府），未另加几何。备注：来源页写作「楚威」（通行作「威楚」，即今云南楚雄），本条 name / placeId 仍按「威楚路」（楚雄）处理。",
          "coordinates": [
            [
              24.4861,
              102.012
            ],
            [
              24.3881,
              101.9848
            ],
            [
              24.2879,
              101.8011
            ],
            [
              24.336,
              101.715
            ],
            [
              24.3198,
              101.4656
            ],
            [
              24.43,
              101.3993
            ],
            [
              24.3596,
              101.3814
            ],
            [
              24.299,
              101.2524
            ],
            [
              24.2146,
              101.234
            ],
            [
              24.1951,
              101.343
            ],
            [
              23.9346,
              101.4991
            ],
            [
              23.7642,
              101.3781
            ],
            [
              23.6127,
              101.3838
            ],
            [
              23.5107,
              101.2639
            ],
            [
              23.3654,
              101.2819
            ],
            [
              23.2177,
              101.1148
            ],
            [
              23.209,
              100.9272
            ],
            [
              23.0938,
              100.7206
            ],
            [
              22.983,
              100.6072
            ],
            [
              22.8849,
              100.6107
            ],
            [
              22.8155,
              100.5076
            ],
            [
              22.8609,
              100.3279
            ],
            [
              22.9566,
              100.3091
            ],
            [
              23.0648,
              100.1456
            ],
            [
              23.1598,
              100.1185
            ],
            [
              23.2202,
              100.0418
            ],
            [
              23.6494,
              100.1941
            ],
            [
              23.8755,
              100.4029
            ],
            [
              24.0535,
              100.3655
            ],
            [
              24.091,
              100.4967
            ],
            [
              24.4247,
              100.5066
            ],
            [
              24.4757,
              100.5488
            ],
            [
              24.753,
              100.3625
            ],
            [
              24.7396,
              100.1924
            ],
            [
              24.6747,
              100.1048
            ],
            [
              24.9685,
              100.2146
            ],
            [
              24.993,
              100.1074
            ],
            [
              24.9551,
              100.0323
            ],
            [
              25.0404,
              99.9946
            ],
            [
              25.057,
              100.0505
            ],
            [
              25.1017,
              100.0389
            ],
            [
              25.1223,
              99.9682
            ],
            [
              25.2075,
              99.933
            ],
            [
              25.178,
              99.8549
            ],
            [
              25.0968,
              99.8261
            ],
            [
              25.0563,
              99.7143
            ],
            [
              25.1108,
              99.5795
            ],
            [
              24.8423,
              99.6119
            ],
            [
              24.7956,
              99.4089
            ],
            [
              24.6377,
              99.3405
            ],
            [
              24.5964,
              99.1836
            ],
            [
              24.5989,
              99.0683
            ],
            [
              24.6891,
              99.0442
            ],
            [
              24.7475,
              98.9529
            ],
            [
              24.982,
              98.879
            ],
            [
              24.9509,
              98.7433
            ],
            [
              24.8466,
              98.6773
            ],
            [
              24.8999,
              98.5245
            ],
            [
              24.8952,
              98.3538
            ],
            [
              24.9518,
              98.3192
            ],
            [
              24.862,
              98.2035
            ],
            [
              25.0098,
              97.9616
            ],
            [
              25.003,
              97.7175
            ],
            [
              25.0834,
              97.72
            ],
            [
              25.1125,
              97.7731
            ],
            [
              25.2639,
              97.835
            ],
            [
              25.2106,
              97.932
            ],
            [
              25.3863,
              98.1427
            ],
            [
              25.623,
              98.1701
            ],
            [
              25.5473,
              98.3176
            ],
            [
              25.6015,
              98.4046
            ],
            [
              25.8467,
              98.5453
            ],
            [
              25.8003,
              98.6395
            ],
            [
              25.8604,
              98.7155
            ],
            [
              25.7017,
              98.7525
            ],
            [
              25.768,
              98.8647
            ],
            [
              25.6407,
              98.8881
            ],
            [
              25.6329,
              99.0114
            ],
            [
              25.5687,
              99.0034
            ],
            [
              25.5564,
              99.0599
            ],
            [
              25.4658,
              99.0962
            ],
            [
              25.5276,
              99.1711
            ],
            [
              25.5208,
              99.3321
            ],
            [
              25.5981,
              99.333
            ],
            [
              25.5774,
              99.4042
            ],
            [
              25.6304,
              99.4171
            ],
            [
              25.6513,
              99.6663
            ],
            [
              25.7119,
              99.63
            ],
            [
              25.7612,
              99.7595
            ],
            [
              25.8196,
              99.7539
            ],
            [
              25.8983,
              99.8273
            ],
            [
              26.0602,
              99.7312
            ],
            [
              26.0145,
              99.7863
            ],
            [
              26.0285,
              99.8371
            ],
            [
              26.1545,
              99.8277
            ],
            [
              26.2249,
              99.9008
            ],
            [
              26.3467,
              99.9209
            ],
            [
              26.4301,
              100.0985
            ],
            [
              26.2309,
              100.104
            ],
            [
              26.1679,
              100.2639
            ],
            [
              26.3012,
              100.4065
            ],
            [
              26.1971,
              100.4634
            ],
            [
              26.2251,
              100.551
            ],
            [
              26.073,
              100.5473
            ],
            [
              26.0189,
              100.4949
            ],
            [
              25.9881,
              100.5706
            ],
            [
              26.0035,
              100.664
            ],
            [
              26.0974,
              100.6492
            ],
            [
              26.194,
              100.7743
            ],
            [
              26.1656,
              100.9073
            ],
            [
              25.8913,
              100.9978
            ],
            [
              25.7981,
              100.9574
            ],
            [
              25.6594,
              101.0093
            ],
            [
              25.4127,
              100.8884
            ],
            [
              25.3039,
              100.8953
            ],
            [
              25.2855,
              100.9713
            ],
            [
              25.3297,
              100.962
            ],
            [
              25.3487,
              101.0426
            ],
            [
              25.3031,
              101.0919
            ],
            [
              25.3459,
              101.1583
            ],
            [
              25.3059,
              101.2385
            ],
            [
              25.3573,
              101.3338
            ],
            [
              25.5427,
              101.4377
            ],
            [
              25.545,
              101.6148
            ],
            [
              25.6196,
              101.6343
            ],
            [
              25.6676,
              101.7342
            ],
            [
              25.5618,
              101.8265
            ],
            [
              25.303,
              101.9325
            ],
            [
              25.3743,
              102.1129
            ],
            [
              25.3476,
              102.1854
            ],
            [
              25.4387,
              102.1907
            ],
            [
              25.5034,
              102.253
            ],
            [
              25.379,
              102.4056
            ],
            [
              25.4628,
              102.5744
            ],
            [
              25.3841,
              102.6306
            ],
            [
              25.3663,
              102.7172
            ],
            [
              25.3892,
              102.8398
            ],
            [
              25.4556,
              102.8605
            ],
            [
              25.4547,
              103.051
            ],
            [
              25.3773,
              103.0895
            ],
            [
              25.3962,
              103.2249
            ],
            [
              25.2824,
              103.2183
            ],
            [
              25.2546,
              103.265
            ],
            [
              25.1717,
              103.2059
            ],
            [
              25.0225,
              103.2483
            ],
            [
              24.9609,
              103.1557
            ],
            [
              24.9754,
              103.2523
            ],
            [
              24.8136,
              103.2434
            ],
            [
              24.7577,
              103.1985
            ],
            [
              24.7608,
              103.0156
            ],
            [
              24.8897,
              103.0529
            ],
            [
              24.9425,
              103.0361
            ],
            [
              24.9416,
              102.9856
            ],
            [
              24.7654,
              102.9072
            ],
            [
              24.7467,
              102.8437
            ],
            [
              24.6425,
              102.7997
            ],
            [
              24.6298,
              102.7389
            ],
            [
              24.4828,
              102.7363
            ],
            [
              24.4703,
              102.6886
            ],
            [
              24.54,
              102.6196
            ],
            [
              24.5344,
              102.5104
            ],
            [
              24.3953,
              102.3057
            ],
            [
              24.5225,
              102.1102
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
          "basis": "《太平寰宇记》卷三十六记贺兰山「山上多有白草，遥望青白如骏马，北人呼骏马为贺兰」，并说「鲜卑之类，多依山谷为氏族，今贺兰姓者皆以此山名」。这是北方民族语词形进入汉语地名的记录，补上北宋记录完全空缺的西北方向。 几何：贺兰山是山脉，历史政区治所点位库的点位层无对应条目；按内容改 kind 为 site，取本条出处所属政区灵州的治所（点位库灵州 SYS_ID=211557，758—1001，今宁夏吴忠市古城）单点。原文记贺兰山在宏静县西九十三里。",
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
          "dialectName": "",
          "dialectNameBasis": "李京《云南志略》诸夷风俗只记「末些蠻，在大理北，與吐蕃接界，臨金沙江」的族称与地域，未记语词；《元史》卷六十一亦只作「昔麼蠻、些蠻居之」，无方言名可据，置空待考。",
          "placeId": "末些蛮",
          "date": "元",
          "precision": "政区代理示意",
          "sources": [
            "yuan-yunnan-zhilue",
            "yuan-yuanshi-61"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：今丽江、迪庆一带（金沙江流域）。几何：改用丽江路政区代理（《元史》卷六十一丽江路军民宣抚司「昔麼蠻、些蠻居之」，领府一、州七）；巨津州、宝山州、通安州、临西县、兰州五个属州治所点均落在丽江路面层内，由丽江路覆盖，不额外加几何；北胜府、顺州、蒗蕖州、永宁州面层缺，未计入。",
          "coordinates": [
            [
              26.3935,
              101.43
            ],
            [
              26.4525,
              101.4832
            ],
            [
              26.5589,
              101.395
            ],
            [
              26.5991,
              101.3953
            ],
            [
              26.6095,
              101.4649
            ],
            [
              26.6764,
              101.4854
            ],
            [
              26.708,
              101.4541
            ],
            [
              26.7671,
              101.5141
            ],
            [
              26.7855,
              101.452
            ],
            [
              26.7364,
              101.4606
            ],
            [
              26.7252,
              101.3928
            ],
            [
              26.7754,
              101.3621
            ],
            [
              26.8413,
              101.4005
            ],
            [
              26.8872,
              101.3666
            ],
            [
              26.9064,
              101.2703
            ],
            [
              26.9535,
              101.2664
            ],
            [
              27.0277,
              101.1434
            ],
            [
              27.206,
              101.1663
            ],
            [
              27.1967,
              101.0675
            ],
            [
              27.2226,
              101.0467
            ],
            [
              27.29,
              101.057
            ],
            [
              27.3167,
              101.0104
            ],
            [
              27.4741,
              100.9367
            ],
            [
              27.4749,
              100.881
            ],
            [
              27.6112,
              100.8792
            ],
            [
              27.6206,
              100.8293
            ],
            [
              27.6801,
              100.842
            ],
            [
              27.6862,
              100.7873
            ],
            [
              27.9262,
              100.6776
            ],
            [
              27.8709,
              100.4314
            ],
            [
              27.7592,
              100.3776
            ],
            [
              27.7218,
              100.3254
            ],
            [
              27.7385,
              100.3017
            ],
            [
              27.5737,
              100.2494
            ],
            [
              27.4738,
              100.1763
            ],
            [
              27.3169,
              100.2379
            ],
            [
              27.1599,
              100.0611
            ],
            [
              26.9451,
              100.0613
            ],
            [
              26.8776,
              99.9659
            ],
            [
              26.9817,
              99.9634
            ],
            [
              27.0848,
              99.8931
            ],
            [
              27.3269,
              99.6411
            ],
            [
              27.3624,
              99.657
            ],
            [
              27.4816,
              99.5686
            ],
            [
              27.638,
              99.523
            ],
            [
              27.6356,
              99.4954
            ],
            [
              27.7329,
              99.4397
            ],
            [
              27.8251,
              99.4602
            ],
            [
              27.9439,
              99.4221
            ],
            [
              28.0158,
              99.4367
            ],
            [
              28.1133,
              99.381
            ],
            [
              28.1539,
              99.4017
            ],
            [
              28.2187,
              99.3123
            ],
            [
              28.2996,
              99.285
            ],
            [
              28.4152,
              99.1734
            ],
            [
              28.5898,
              99.1816
            ],
            [
              28.8094,
              99.1077
            ],
            [
              28.9448,
              99.1313
            ],
            [
              29.2509,
              99.1123
            ],
            [
              29.1871,
              98.9629
            ],
            [
              29.0554,
              99.0191
            ],
            [
              28.9781,
              98.9209
            ],
            [
              28.9052,
              98.9158
            ],
            [
              28.873,
              98.9727
            ],
            [
              28.8298,
              98.9611
            ],
            [
              28.8105,
              98.8407
            ],
            [
              29.0029,
              98.7783
            ],
            [
              28.9688,
              98.7061
            ],
            [
              28.9749,
              98.6312
            ],
            [
              28.7362,
              98.688
            ],
            [
              28.6729,
              98.5928
            ],
            [
              28.505,
              98.6216
            ],
            [
              28.474,
              98.6817
            ],
            [
              28.3382,
              98.753
            ],
            [
              28.3055,
              98.7134
            ],
            [
              28.2393,
              98.7121
            ],
            [
              28.1627,
              98.6242
            ],
            [
              28.1815,
              98.5494
            ],
            [
              28.1064,
              98.404
            ],
            [
              28.2931,
              98.3589
            ],
            [
              28.3931,
              98.2786
            ],
            [
              28.3551,
              98.2033
            ],
            [
              28.2455,
              98.2661
            ],
            [
              28.2075,
              98.1666
            ],
            [
              28.1712,
              98.1752
            ],
            [
              28.1474,
              98.1373
            ],
            [
              28.1019,
              98.1605
            ],
            [
              27.9845,
              98.1356
            ],
            [
              27.941,
              98.155
            ],
            [
              27.9411,
              98.1884
            ],
            [
              27.8866,
              98.2068
            ],
            [
              27.8375,
              98.1752
            ],
            [
              27.8124,
              98.2271
            ],
            [
              27.7364,
              98.2461
            ],
            [
              27.7167,
              98.2252
            ],
            [
              27.6304,
              98.2972
            ],
            [
              27.519,
              98.3277
            ],
            [
              27.5117,
              98.376
            ],
            [
              27.5601,
              98.4298
            ],
            [
              27.6692,
              98.4375
            ],
            [
              27.6241,
              98.5295
            ],
            [
              27.6487,
              98.5591
            ],
            [
              27.5719,
              98.5851
            ],
            [
              27.5931,
              98.6699
            ],
            [
              27.5674,
              98.703
            ],
            [
              27.4324,
              98.6907
            ],
            [
              27.3169,
              98.7408
            ],
            [
              27.1991,
              98.6966
            ],
            [
              27.078,
              98.7139
            ],
            [
              27.0434,
              98.7658
            ],
            [
              26.8533,
              98.7344
            ],
            [
              26.6194,
              98.7816
            ],
            [
              26.3922,
              98.7448
            ],
            [
              26.3504,
              99.0166
            ],
            [
              26.145,
              99.0279
            ],
            [
              26.1546,
              99.0773
            ],
            [
              26.1072,
              99.2018
            ],
            [
              26.1546,
              99.1571
            ],
            [
              26.2464,
              99.3206
            ],
            [
              26.3172,
              99.3235
            ],
            [
              26.3813,
              99.4732
            ],
            [
              26.444,
              99.5246
            ],
            [
              26.5682,
              99.4909
            ],
            [
              26.6272,
              99.6222
            ],
            [
              26.6824,
              99.6475
            ],
            [
              26.6238,
              99.7225
            ],
            [
              26.6484,
              99.7842
            ],
            [
              26.623,
              99.8717
            ],
            [
              26.6523,
              99.9094
            ],
            [
              26.5835,
              100.0149
            ],
            [
              26.6005,
              100.0599
            ],
            [
              26.6465,
              100.0606
            ],
            [
              26.6105,
              100.1467
            ],
            [
              26.6881,
              100.2029
            ],
            [
              26.7035,
              100.2492
            ],
            [
              26.6352,
              100.2555
            ],
            [
              26.6276,
              100.3442
            ],
            [
              26.5925,
              100.3425
            ],
            [
              26.5442,
              100.4462
            ],
            [
              26.4922,
              100.4764
            ],
            [
              26.4876,
              100.4367
            ],
            [
              26.3582,
              100.4538
            ],
            [
              26.3045,
              100.3992
            ],
            [
              26.1971,
              100.4634
            ],
            [
              26.2251,
              100.551
            ],
            [
              26.073,
              100.5473
            ],
            [
              26.0189,
              100.4949
            ],
            [
              26.0125,
              100.5669
            ],
            [
              25.9881,
              100.5706
            ],
            [
              26.0035,
              100.664
            ],
            [
              26.0974,
              100.6492
            ],
            [
              26.194,
              100.7743
            ],
            [
              26.2048,
              100.8175
            ],
            [
              26.1611,
              100.9049
            ],
            [
              26.3174,
              101.069
            ],
            [
              26.3665,
              101.2012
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
          "basis": "《梦溪笔谈》卷三记「越人谓淖沙为範河，北人谓之活沙」，是同一自然现象在南北两地的词形对立，且沈括本人曾「过无定河，度活沙」，有实地印证。这是北宋时期最典型的方言地理型记录之一。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：两端都是宽泛地域指称或自然地物，历史政区治所点位库的点位层无对应条目；候选 2 点为示意值。 原候选 direction「越地词形「範河」与北方词形「活沙」对立，未定单向」已并入本 basis。"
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
          "basis": "出处：周德清《中原音韵》起例（自序，泰定甲子 1324）。所指地域：中原（作为「正音」基准的北方中原地区）。备注：与 `song-luoyang`（陆游「中原惟洛陽得天地之中，語音最正」）构成宋元同一命题的两代见证；可作 `lineage` 候选。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「中原」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "yuan-minhai",
          "kind": "region",
          "name": "闽、海",
          "original": "闽、海",
          "placeId": "闽、海",
          "date": "泰定甲子（1324）",
          "precision": "政区代理示意",
          "sources": [
            "yuan-zhongyuan-yinyun-qili",
            "yuan-yuanshi-62"
          ],
          "basis": "出处：《中原音韵·正语作词起例》同条。所指地域：闽、海（福建至东南沿海）。备注：可与 `song-min`（陆游「閩人訛高字」）构成宋元延续。注意这是周德清反对以闽海音为准的修辞，不是说闽海音本身。几何：由 unlocated 升为 region，按福建道宣慰使司八路（福州、建宁、泉州、兴化、邵武、南剑、汀州、漳州）政区代理；《元史》卷六十二「福建閩海道肅政廉訪司」可证「闽海」即福建道，故不含潮州路（属江西行省广东道）。",
          "dialectName": "闽海之音",
          "dialectNameBasis": "周德清《中原音韵》正语作词起例径称「閩、海之音」（「不獨中原，盡使天下之人俱為閩、海之音，可乎？」）；《元史》卷六十二政区名「福建閩海道肅政廉訪司」可证「闽海」即福建道。",
          "coordinates": [
            [
              24.5686,
              118.0286
            ],
            [
              24.4484,
              118.0354
            ],
            [
              24.4797,
              117.7757
            ],
            [
              24.3759,
              117.9022
            ],
            [
              24.414,
              118.0585
            ],
            [
              24.3325,
              118.0196
            ],
            [
              24.3598,
              118.0979
            ],
            [
              24.2722,
              118.1388
            ],
            [
              24.1589,
              117.9715
            ],
            [
              24.2295,
              117.9579
            ],
            [
              24.1918,
              117.9115
            ],
            [
              24.0395,
              117.9051
            ],
            [
              23.9045,
              117.7495
            ],
            [
              24.0122,
              117.7978
            ],
            [
              24.0447,
              117.7093
            ],
            [
              23.722,
              117.5912
            ],
            [
              23.8863,
              117.5984
            ],
            [
              23.9438,
              117.3864
            ],
            [
              23.866,
              117.5046
            ],
            [
              23.7383,
              117.4342
            ],
            [
              23.7378,
              117.5355
            ],
            [
              23.6484,
              117.4216
            ],
            [
              23.5802,
              117.4387
            ],
            [
              23.572,
              117.3143
            ],
            [
              23.6724,
              117.4148
            ],
            [
              23.6836,
              117.3384
            ],
            [
              23.7906,
              117.3956
            ],
            [
              23.7782,
              117.2871
            ],
            [
              23.6084,
              117.2528
            ],
            [
              23.691,
              117.2328
            ],
            [
              23.6213,
              117.1904
            ],
            [
              23.7106,
              117.0427
            ],
            [
              24.0769,
              116.9215
            ],
            [
              24.1811,
              116.9891
            ],
            [
              24.5455,
              116.7522
            ],
            [
              24.6776,
              116.7934
            ],
            [
              24.6089,
              116.5156
            ],
            [
              24.8741,
              116.3894
            ],
            [
              24.7924,
              116.2394
            ],
            [
              24.8648,
              116.1925
            ],
            [
              24.9286,
              115.8844
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.6902,
              116.0511
            ],
            [
              25.7772,
              116.1747
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.9677,
              116.3616
            ],
            [
              26.1271,
              116.4874
            ],
            [
              26.1852,
              116.3913
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.4042,
              116.5132
            ],
            [
              26.3858,
              116.602
            ],
            [
              26.4774,
              116.6338
            ],
            [
              26.7114,
              116.5076
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.9898,
              116.6905
            ],
            [
              27.0252,
              116.9357
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.6637,
              117.0207
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8067,
              117.7358
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.9665,
              118.0897
            ],
            [
              28.0585,
              118.1211
            ],
            [
              28.0958,
              118.3372
            ],
            [
              28.2756,
              118.3744
            ],
            [
              28.2411,
              118.4858
            ],
            [
              28.3121,
              118.7091
            ],
            [
              28.2408,
              118.8031
            ],
            [
              28.0561,
              118.7123
            ],
            [
              27.7171,
              118.8918
            ],
            [
              27.4674,
              118.9011
            ],
            [
              27.4868,
              119.1195
            ],
            [
              27.4244,
              119.2401
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.1662,
              120.4359
            ],
            [
              27.2502,
              120.3666
            ],
            [
              27.2325,
              120.2977
            ],
            [
              27.3209,
              120.2875
            ],
            [
              27.2794,
              120.187
            ],
            [
              27.2134,
              120.1836
            ],
            [
              27.2385,
              120.3588
            ],
            [
              27.1731,
              120.3453
            ],
            [
              27.1541,
              120.443
            ],
            [
              27.0832,
              120.3835
            ],
            [
              27.1287,
              120.2545
            ],
            [
              26.9958,
              120.2688
            ],
            [
              26.9772,
              120.17
            ],
            [
              26.9675,
              120.2461
            ],
            [
              26.9119,
              120.2261
            ],
            [
              26.8751,
              120.0304
            ],
            [
              26.8008,
              120.1361
            ],
            [
              26.6521,
              120.1356
            ],
            [
              26.5171,
              119.8867
            ],
            [
              26.5886,
              119.8449
            ],
            [
              26.6142,
              119.9511
            ],
            [
              26.806,
              120.0755
            ],
            [
              26.7889,
              119.9231
            ],
            [
              26.6481,
              119.8667
            ],
            [
              26.7238,
              119.8553
            ],
            [
              26.7086,
              119.7868
            ],
            [
              26.7818,
              119.8538
            ],
            [
              26.8151,
              119.7855
            ],
            [
              26.8493,
              119.8543
            ],
            [
              26.8615,
              119.8453
            ],
            [
              26.837,
              119.7706
            ],
            [
              26.7046,
              119.7306
            ],
            [
              26.7973,
              119.6188
            ],
            [
              26.7598,
              119.5532
            ],
            [
              26.7043,
              119.5517
            ],
            [
              26.7427,
              119.636
            ],
            [
              26.6471,
              119.601
            ],
            [
              26.6626,
              119.5277
            ],
            [
              26.6014,
              119.5654
            ],
            [
              26.5868,
              119.7819
            ],
            [
              26.4508,
              119.8288
            ],
            [
              26.4073,
              119.7675
            ],
            [
              26.508,
              119.6469
            ],
            [
              26.4832,
              119.566
            ],
            [
              26.4428,
              119.6562
            ],
            [
              26.3134,
              119.6842
            ],
            [
              26.4265,
              119.8184
            ],
            [
              26.3519,
              119.8588
            ],
            [
              26.3729,
              119.9552
            ],
            [
              26.2662,
              119.631
            ],
            [
              26.2074,
              119.655
            ],
            [
              26.0832,
              119.5116
            ],
            [
              26.0162,
              119.7138
            ],
            [
              25.8556,
              119.5823
            ],
            [
              25.7052,
              119.6039
            ],
            [
              25.6427,
              119.4353
            ],
            [
              25.5565,
              119.5073
            ],
            [
              25.5954,
              119.6032
            ],
            [
              25.506,
              119.5516
            ],
            [
              25.4772,
              119.6389
            ],
            [
              25.3433,
              119.6401
            ],
            [
              25.4626,
              119.5662
            ],
            [
              25.3676,
              119.4856
            ],
            [
              25.4698,
              119.5089
            ],
            [
              25.4381,
              119.432
            ],
            [
              25.5124,
              119.4611
            ],
            [
              25.6216,
              119.3197
            ],
            [
              25.4367,
              119.3428
            ],
            [
              25.4601,
              119.276
            ],
            [
              25.5693,
              119.3245
            ],
            [
              25.5804,
              119.2882
            ],
            [
              25.4014,
              119.1239
            ],
            [
              25.3604,
              119.2161
            ],
            [
              25.267,
              119.208
            ],
            [
              25.3296,
              119.2856
            ],
            [
              25.2517,
              119.3631
            ],
            [
              25.2432,
              119.2803
            ],
            [
              25.1733,
              119.2743
            ],
            [
              25.187,
              119.1705
            ],
            [
              25.2665,
              119.1367
            ],
            [
              25.1127,
              119.1028
            ],
            [
              25.1385,
              119.0249
            ],
            [
              25.2519,
              119.0723
            ],
            [
              25.2302,
              118.9762
            ],
            [
              25.2675,
              118.9917
            ],
            [
              25.2597,
              119.0406
            ],
            [
              25.2893,
              119.0638
            ],
            [
              25.2471,
              118.8669
            ],
            [
              25.1722,
              118.9771
            ],
            [
              25.0843,
              118.8484
            ],
            [
              25.0075,
              118.9497
            ],
            [
              25.057,
              119.0062
            ],
            [
              24.9619,
              119.0226
            ],
            [
              24.9487,
              118.8875
            ],
            [
              24.885,
              118.9774
            ],
            [
              24.8487,
              118.717
            ],
            [
              24.9145,
              118.7443
            ],
            [
              24.9814,
              118.6573
            ],
            [
              24.8151,
              118.6205
            ],
            [
              24.7788,
              118.7821
            ],
            [
              24.6655,
              118.6374
            ],
            [
              24.5598,
              118.6508
            ],
            [
              24.5147,
              118.5709
            ],
            [
              24.5772,
              118.5921
            ],
            [
              24.6291,
              118.444
            ],
            [
              24.7108,
              118.458
            ],
            [
              24.7353,
              118.426
            ],
            [
              24.6077,
              118.4166
            ],
            [
              24.5444,
              118.2224
            ],
            [
              24.697,
              118.1714
            ]
          ]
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
          "basis": "出处：《中原音韵·正语作词起例》「亳州友人孙德卿」条。所指地域：南方（未限州县）。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「南方」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
        },
        {
          "id": "yuan-wuren",
          "kind": "region",
          "name": "吴",
          "original": "吴",
          "placeId": "吴",
          "date": "十四世纪前期",
          "precision": "政区代理示意",
          "sources": [
            "yuan-zhongyuan-yinyun-yuji"
          ],
          "basis": "出处：虞集《中原音韵序》。所指地域：吴（太湖流域至钱塘江下游）。备注：四个具体音例，是元代吴语音变的硬证据（饶→尧 即 *n-/*l- 混；武→姥 即疑母与明母混；如→鱼 即鱼模与支思/日母；珍→丁、心 即知组读端组）。可与 `song-wu`（陆游「今吳人正謂之落蘇」）构成宋元吴语延续。几何：由 unlocated 升为 region，按平江路、嘉兴路、湖州路、杭州路四路政区代理；华亭县（松江府倚郭）面层缺，未含松江府。常州路、镇江路、江阴路是否属「吴」文献无据，未纳入。",
          "dialectName": "吴音",
          "dialectNameBasis": "虞集《中原音韵序》「吳人呼『饒』為『堯』，讀『武』為『姥』，說『如』近『魚』，切『珍』為『丁、心』之類，正音豈不誤哉！」四例音变；熊忠《古今韵会举要》凡例「吴音」原文本轮未核，不作依据。",
          "coordinates": [
            [
              30.1687,
              118.8499
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.2344,
              118.8902
            ],
            [
              30.3167,
              118.8795
            ],
            [
              30.363,
              118.9445
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.3294,
              119.0856
            ],
            [
              30.2951,
              119.2208
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.3487,
              119.2836
            ],
            [
              30.376,
              119.3232
            ],
            [
              30.3557,
              119.3642
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.5152,
              119.2702
            ],
            [
              30.5398,
              119.2393
            ],
            [
              30.5821,
              119.2639
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.6241,
              119.3117
            ],
            [
              30.6719,
              119.3436
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6484,
              119.4104
            ],
            [
              30.6465,
              119.4287
            ],
            [
              30.7131,
              119.4851
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.7841,
              119.5316
            ],
            [
              30.8441,
              119.5726
            ],
            [
              30.9164,
              119.5594
            ],
            [
              30.9708,
              119.583
            ],
            [
              31.0216,
              119.6296
            ],
            [
              31.1515,
              119.6375
            ],
            [
              31.1826,
              119.7801
            ],
            [
              31.1641,
              119.7949
            ],
            [
              31.1787,
              119.8311
            ],
            [
              31.1726,
              119.9139
            ],
            [
              31.3852,
              120.2981
            ],
            [
              31.4456,
              120.497
            ],
            [
              31.4696,
              120.5346
            ],
            [
              31.5066,
              120.5505
            ],
            [
              31.5226,
              120.5949
            ],
            [
              31.584,
              120.5852
            ],
            [
              31.5711,
              120.5514
            ],
            [
              31.5907,
              120.538
            ],
            [
              31.6242,
              120.5932
            ],
            [
              31.6499,
              120.5919
            ],
            [
              31.6589,
              120.561
            ],
            [
              31.6762,
              120.5568
            ],
            [
              31.7068,
              120.5932
            ],
            [
              31.7242,
              120.5767
            ],
            [
              31.7804,
              120.5861
            ],
            [
              31.8363,
              120.5576
            ],
            [
              32.003,
              120.5582
            ],
            [
              31.9004,
              120.654
            ],
            [
              31.8858,
              120.692
            ],
            [
              31.8408,
              120.7353
            ],
            [
              31.8045,
              120.8456
            ],
            [
              31.7881,
              120.9748
            ],
            [
              31.7597,
              120.974
            ],
            [
              31.7251,
              121.0816
            ],
            [
              31.6248,
              121.2323
            ],
            [
              31.5162,
              121.3046
            ],
            [
              31.4591,
              121.4338
            ],
            [
              31.3918,
              121.5075
            ],
            [
              31.3717,
              121.5814
            ],
            [
              31.313,
              121.6816
            ],
            [
              31.1809,
              121.7879
            ],
            [
              31.0492,
              121.8532
            ],
            [
              30.9635,
              121.8675
            ],
            [
              30.8814,
              121.8547
            ],
            [
              30.8604,
              121.7962
            ],
            [
              30.8617,
              121.5924
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.7276,
              121.3631
            ],
            [
              30.6999,
              121.2586
            ],
            [
              30.6512,
              121.1743
            ],
            [
              30.6024,
              121.1401
            ],
            [
              30.5925,
              121.0454
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.4909,
              120.9362
            ],
            [
              30.452,
              120.9378
            ],
            [
              30.4399,
              120.9598
            ],
            [
              30.4165,
              120.9361
            ],
            [
              30.4168,
              120.9059
            ],
            [
              30.4049,
              120.8999
            ],
            [
              30.3917,
              120.9182
            ],
            [
              30.3756,
              120.9051
            ],
            [
              30.3692,
              120.855
            ],
            [
              30.3331,
              120.788
            ],
            [
              30.3845,
              120.7222
            ],
            [
              30.4004,
              120.6645
            ],
            [
              30.3867,
              120.6529
            ],
            [
              30.3916,
              120.5531
            ],
            [
              30.3729,
              120.403
            ],
            [
              30.3349,
              120.3916
            ],
            [
              30.2913,
              120.3393
            ],
            [
              30.2792,
              120.2773
            ],
            [
              30.1931,
              120.1252
            ],
            [
              30.1582,
              120.1209
            ],
            [
              30.1103,
              120.1752
            ],
            [
              30.0854,
              120.1276
            ],
            [
              30.0078,
              120.127
            ],
            [
              29.8924,
              120.074
            ],
            [
              29.8324,
              120.0991
            ],
            [
              29.8189,
              120.0919
            ],
            [
              29.8337,
              120.0284
            ],
            [
              29.7716,
              120.0231
            ],
            [
              29.7545,
              120.0004
            ],
            [
              29.7656,
              119.9708
            ],
            [
              29.7472,
              119.9242
            ],
            [
              29.7661,
              119.8994
            ],
            [
              29.7693,
              119.8628
            ],
            [
              29.7941,
              119.8549
            ],
            [
              29.8053,
              119.8759
            ],
            [
              29.844,
              119.8784
            ],
            [
              29.8411,
              119.8482
            ],
            [
              29.8767,
              119.8178
            ],
            [
              29.8682,
              119.7235
            ],
            [
              29.8778,
              119.693
            ],
            [
              29.9227,
              119.673
            ],
            [
              29.9247,
              119.6321
            ],
            [
              29.9496,
              119.6117
            ],
            [
              30.0304,
              119.6063
            ],
            [
              30.0195,
              119.589
            ],
            [
              30.0392,
              119.562
            ],
            [
              30.0411,
              119.4952
            ],
            [
              29.9877,
              119.4739
            ],
            [
              29.9701,
              119.4294
            ],
            [
              29.9769,
              119.4063
            ],
            [
              29.995,
              119.4179
            ],
            [
              30.0101,
              119.2817
            ],
            [
              29.9994,
              119.2435
            ],
            [
              29.9535,
              119.2519
            ],
            [
              29.945,
              119.2444
            ],
            [
              29.9791,
              119.1105
            ],
            [
              30.0121,
              119.1029
            ],
            [
              30.0071,
              119.0383
            ],
            [
              30.0328,
              119.0194
            ],
            [
              30.0156,
              118.9042
            ],
            [
              30.1081,
              118.866
            ],
            [
              30.1556,
              118.8925
            ],
            [
              30.1538,
              118.8581
            ]
          ]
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
          "basis": "《诸蕃志》卷上记毗舍耶「语言不通，商贩不及」，并说泉州海岛澎湖隶晋江县、「与其国密迩，烟火相望」，淳熙间毗舍耶人曾至泉州水澳、围头等村劫掠。这是南宋时期泉州—澎湖—海外族群语言接触的直接记录，补上现有南宋记录完全空缺的东南海外方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：澎湖一侧无任何可核对的点位（历史政区治所点位库与仓库县级几何均不覆盖）；泉州一侧可锚定，但 contact 折线两端都要有依据。 原候选 direction「澎湖（晋江县）与毗舍耶隔海相望，双向接触，语言不通」已并入本 basis。"
        },
        {
          "id": "yuan-yunnan-jinchi",
          "kind": "region",
          "name": "金齿",
          "original": "金齿",
          "placeId": "金齿",
          "date": "元",
          "precision": "政区代理示意",
          "sources": [
            "yuan-yunnan-zhilue",
            "yuan-yuanshi-61"
          ],
          "basis": "出处：李京《云南志略》诸夷风俗（大德五年 1301 奉使宣慰乌蛮）。所指地域：金齿（今滇西德宏、保山至缅甸北部）。几何：由 unlocated 升为 region，按《元史》卷六十一金齿等处宣抚司所领六路（平缅路、麓川路、柔远路、茫施路、镇康路、镇西路）政区代理；南睒、孟定路、木邦路面层缺，未计入。李京「北接吐蕃，南抵交趾」是泛称，本条不向临安、元江、车里方向外推。",
          "dialectName": "",
          "dialectNameBasis": "李京《云南志略》诸夷风俗只给「金齒蠻」「漆齒蠻」「繡面蠻」「花脚蠻」「花角蠻」等族称与「白夷」泛称，未记语词，置空待考。",
          "coordinates": [
            [
              24.0256,
              97.9745
            ],
            [
              24.0152,
              97.9057
            ],
            [
              24.0058,
              97.8993
            ],
            [
              23.975,
              97.9097
            ],
            [
              23.8939,
              97.8736
            ],
            [
              23.8129,
              97.7555
            ],
            [
              23.7409,
              97.5554
            ],
            [
              23.7439,
              97.4832
            ],
            [
              23.7799,
              97.4471
            ],
            [
              23.9329,
              97.4143
            ],
            [
              24.05,
              97.4012
            ],
            [
              24.176,
              97.4275
            ],
            [
              24.233,
              97.4636
            ],
            [
              24.272,
              97.5062
            ],
            [
              24.32,
              97.5816
            ],
            [
              24.3433,
              97.6689
            ],
            [
              24.345,
              97.7034
            ],
            [
              24.356,
              97.7168
            ],
            [
              24.3661,
              97.7635
            ],
            [
              24.406,
              97.8497
            ],
            [
              24.4993,
              98.0028
            ],
            [
              24.5317,
              97.9684
            ],
            [
              24.6657,
              97.7423
            ],
            [
              24.6876,
              97.6477
            ],
            [
              24.7126,
              97.5718
            ],
            [
              24.7268,
              97.5536
            ],
            [
              24.7378,
              97.5519
            ],
            [
              24.7632,
              97.5761
            ],
            [
              24.7911,
              97.6467
            ],
            [
              24.8351,
              97.7003
            ],
            [
              24.8231,
              97.7619
            ],
            [
              24.8433,
              97.7968
            ],
            [
              24.8555,
              97.7995
            ],
            [
              24.8798,
              97.7821
            ],
            [
              24.888,
              97.7548
            ],
            [
              24.9132,
              97.7305
            ],
            [
              24.9566,
              97.7308
            ],
            [
              24.9829,
              97.7155
            ],
            [
              25.003,
              97.7175
            ],
            [
              25.0103,
              97.7552
            ],
            [
              25.0098,
              97.9616
            ],
            [
              24.9889,
              98.0204
            ],
            [
              24.9549,
              98.0817
            ],
            [
              24.8716,
              98.1954
            ],
            [
              24.862,
              98.2035
            ],
            [
              24.8221,
              98.1672
            ],
            [
              24.7969,
              98.1788
            ],
            [
              24.7832,
              98.1983
            ],
            [
              24.762,
              98.1909
            ],
            [
              24.7324,
              98.1928
            ],
            [
              24.6985,
              98.2124
            ],
            [
              24.6705,
              98.2178
            ],
            [
              24.64,
              98.1717
            ],
            [
              24.641,
              98.152
            ],
            [
              24.631,
              98.1254
            ],
            [
              24.6186,
              98.1257
            ],
            [
              24.6028,
              98.1334
            ],
            [
              24.5938,
              98.1486
            ],
            [
              24.5694,
              98.136
            ],
            [
              24.5484,
              98.1366
            ],
            [
              24.5255,
              98.211
            ],
            [
              24.5331,
              98.2483
            ],
            [
              24.5237,
              98.2635
            ],
            [
              24.5244,
              98.2837
            ],
            [
              24.5428,
              98.3022
            ],
            [
              24.5661,
              98.3104
            ],
            [
              24.5869,
              98.3422
            ],
            [
              24.5887,
              98.3937
            ],
            [
              24.599,
              98.4123
            ],
            [
              24.619,
              98.4212
            ],
            [
              24.6461,
              98.4164
            ],
            [
              24.6648,
              98.4297
            ],
            [
              24.6724,
              98.4499
            ],
            [
              24.6743,
              98.4624
            ],
            [
              24.66,
              98.4875
            ],
            [
              24.6623,
              98.5186
            ],
            [
              24.6323,
              98.5688
            ],
            [
              24.6317,
              98.6229
            ],
            [
              24.6533,
              98.6482
            ],
            [
              24.6695,
              98.6513
            ],
            [
              24.6841,
              98.6686
            ],
            [
              24.7264,
              98.675
            ],
            [
              24.7863,
              98.6437
            ],
            [
              24.8076,
              98.6431
            ],
            [
              24.836,
              98.6738
            ],
            [
              24.8739,
              98.6862
            ],
            [
              24.8978,
              98.6775
            ],
            [
              24.9654,
              98.7672
            ],
            [
              24.982,
              98.879
            ],
            [
              24.9712,
              98.8923
            ],
            [
              24.9393,
              98.8847
            ],
            [
              24.9315,
              98.9034
            ],
            [
              24.8744,
              98.8962
            ],
            [
              24.8308,
              98.9168
            ],
            [
              24.7805,
              98.9533
            ],
            [
              24.7475,
              98.9529
            ],
            [
              24.7353,
              98.9874
            ],
            [
              24.7031,
              99.0135
            ],
            [
              24.6891,
              99.0442
            ],
            [
              24.6613,
              99.0552
            ],
            [
              24.6359,
              99.0508
            ],
            [
              24.5989,
              99.0683
            ],
            [
              24.5964,
              99.1836
            ],
            [
              24.6032,
              99.2303
            ],
            [
              24.6219,
              99.264
            ],
            [
              24.6485,
              99.4106
            ],
            [
              24.6762,
              99.5012
            ],
            [
              24.6771,
              99.5356
            ],
            [
              24.6601,
              99.5986
            ],
            [
              24.5745,
              99.6458
            ],
            [
              24.5672,
              99.6719
            ],
            [
              24.5518,
              99.6713
            ],
            [
              24.5195,
              99.6902
            ],
            [
              24.4977,
              99.6817
            ],
            [
              24.4942,
              99.6945
            ],
            [
              24.4858,
              99.6771
            ],
            [
              24.4759,
              99.6856
            ],
            [
              24.4469,
              99.6861
            ],
            [
              24.4541,
              99.6502
            ],
            [
              24.4493,
              99.6359
            ],
            [
              24.4101,
              99.6029
            ],
            [
              24.3592,
              99.5893
            ],
            [
              24.3294,
              99.5497
            ],
            [
              24.3212,
              99.5168
            ],
            [
              24.2972,
              99.5255
            ],
            [
              24.2953,
              99.5371
            ],
            [
              24.2725,
              99.5475
            ],
            [
              24.2834,
              99.6489
            ],
            [
              24.2582,
              99.6977
            ],
            [
              24.2113,
              99.6644
            ],
            [
              24.1438,
              99.6589
            ],
            [
              24.1188,
              99.6452
            ],
            [
              23.9764,
              99.5504
            ],
            [
              23.9505,
              99.5222
            ],
            [
              23.9105,
              99.4529
            ],
            [
              23.8772,
              99.4237
            ],
            [
              23.8506,
              99.3827
            ],
            [
              23.8456,
              99.3526
            ],
            [
              23.8266,
              99.3093
            ],
            [
              23.6914,
              99.2646
            ],
            [
              23.656,
              99.1881
            ],
            [
              23.6553,
              99.1546
            ],
            [
              23.64,
              99.1082
            ],
            [
              23.6473,
              99.0961
            ],
            [
              23.635,
              99.0692
            ],
            [
              23.6313,
              98.9785
            ],
            [
              23.6408,
              98.9523
            ],
            [
              23.6596,
              98.9307
            ],
            [
              23.6812,
              98.9224
            ],
            [
              23.7026,
              98.9303
            ],
            [
              23.7289,
              98.8928
            ],
            [
              23.7068,
              98.8621
            ],
            [
              23.708,
              98.7265
            ],
            [
              23.7015,
              98.7011
            ],
            [
              23.7067,
              98.6135
            ],
            [
              23.7312,
              98.5613
            ],
            [
              23.755,
              98.5559
            ],
            [
              23.7983,
              98.5939
            ],
            [
              23.8623,
              98.5883
            ],
            [
              23.897,
              98.5975
            ],
            [
              23.9243,
              98.6273
            ],
            [
              23.9443,
              98.5992
            ],
            [
              23.9628,
              98.6123
            ],
            [
              23.9949,
              98.6068
            ],
            [
              24.0173,
              98.584
            ],
            [
              24.0556,
              98.5875
            ],
            [
              24.0839,
              98.603
            ],
            [
              24.1277,
              98.5464
            ],
            [
              24.1282,
              98.4561
            ],
            [
              24.115,
              98.3754
            ],
            [
              24.1009,
              98.3575
            ],
            [
              24.1144,
              98.215
            ],
            [
              24.101,
              98.1911
            ],
            [
              24.1064,
              98.1754
            ],
            [
              24.0968,
              98.1758
            ],
            [
              24.0932,
              98.1231
            ],
            [
              24.073,
              98.0468
            ]
          ]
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
          "dialectNameBasis": "沈括《梦溪笔谈·补笔谈》卷一·辩证「陸德明，吳人，多從吳音……如打字音丁梗反，罷字音部買反，皆吳音也」；另《梦溪笔谈》卷五（正编，非《补笔谈》）「今《虞美人操》盛行于江吳間」",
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
          "basis": "以《宋史·地理志四》两浙路所辖府州为代理，取今上海全市、浙江全省与江苏无锡、常州、苏州、镇江四市。证据 A 级：沈括《梦溪笔谈·补笔谈》卷一·辩证以「吴音」为地域标签并给出两个反切；《梦溪笔谈》卷五（正编，非《补笔谈》）另记「今《虞美人操》盛行于江吴间」。缺口：沈括原文只作「陸德明，吳人，多從吳音」，「苏州人」为本仓库自加；《补笔谈》卷一对河朔、齐、秦三地都给「至今…」的当代口语陈述，唯独对「吳音」只举反切（丁梗反、部買反），属音注传统，未必等于两浙路全境口语；卷五「皆吳音也」「今《虞美人操》盛行于江吳間」属乐律语境（「吳音」指曲调声律，非字音），不能与卷一的音注语境混用；「江吴间」指长江下游，与两浙路政区不完全重合；舟山群岛（定海、普陀、岱山）隔海成飞地。"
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
          "dialectNameBasis": "原据沈括「陸德明，吳人，多從吳音」——该句说的是陆德明（苏州人）的反切音注，与江南路无关，名实不符；「宋人视江西为吴语区」「沈括以『江吴』并称」两说本轮未核到直接文献，待核",
          "coordinates": [
            [
              25.2545,
              114.0287
            ],
            [
              25.7291,
              113.9107
            ],
            [
              26.0709,
              114.0361
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.9544,
              113.9233
            ],
            [
              27.0995,
              113.7667
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.9428,
              113.7564
            ],
            [
              28.0532,
              114.0307
            ],
            [
              28.177,
              113.988
            ],
            [
              28.3291,
              114.2489
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.8255,
              114.1443
            ],
            [
              28.9494,
              113.9583
            ],
            [
              29.0938,
              113.9467
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.2432,
              114.2482
            ],
            [
              29.3483,
              114.2543
            ],
            [
              29.4002,
              114.3458
            ],
            [
              29.4884,
              114.2344
            ],
            [
              29.6785,
              114.3478
            ],
            [
              29.7633,
              114.595
            ],
            [
              29.8999,
              114.7229
            ],
            [
              29.8774,
              114.7927
            ],
            [
              30.2544,
              114.6531
            ],
            [
              30.332,
              114.7197
            ],
            [
              30.2958,
              115.0346
            ],
            [
              30.2077,
              115.0678
            ],
            [
              30.1521,
              115.2703
            ],
            [
              29.8616,
              115.4553
            ],
            [
              29.8622,
              115.7493
            ],
            [
              29.733,
              115.9066
            ],
            [
              29.8847,
              115.8981
            ],
            [
              29.852,
              115.9917
            ],
            [
              29.7472,
              115.999
            ],
            [
              29.9002,
              116.5333
            ],
            [
              30.065,
              116.5948
            ],
            [
              30.0561,
              116.7343
            ],
            [
              30.137,
              116.8354
            ],
            [
              30.2779,
              116.9268
            ],
            [
              30.421,
              116.8987
            ],
            [
              30.4959,
              117.0125
            ],
            [
              30.4719,
              117.199
            ],
            [
              30.6306,
              117.2126
            ],
            [
              30.7967,
              117.6959
            ],
            [
              31.0576,
              117.7441
            ],
            [
              31.0943,
              117.9849
            ],
            [
              31.2818,
              118.0317
            ],
            [
              31.2153,
              118.0808
            ],
            [
              31.3051,
              118.3465
            ],
            [
              31.7251,
              118.4119
            ],
            [
              32.1924,
              118.7685
            ],
            [
              32.2159,
              119.2507
            ],
            [
              31.9717,
              119.3655
            ],
            [
              31.6863,
              119.3151
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.1392,
              119.6325
            ],
            [
              31.0216,
              119.6296
            ],
            [
              30.6526,
              119.4397
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3257,
              118.8869
            ],
            [
              29.955,
              118.893
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.5176,
              118.4808
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.2099,
              118.035
            ],
            [
              28.9973,
              118.0934
            ],
            [
              28.7879,
              118.3796
            ],
            [
              28.3304,
              118.4801
            ],
            [
              28.2312,
              118.3172
            ],
            [
              28.1,
              118.3423
            ],
            [
              28.0585,
              118.1211
            ],
            [
              27.9665,
              118.0897
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.8064,
              117.7278
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.6534,
              117.0127
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.0252,
              116.9357
            ],
            [
              26.9898,
              116.6905
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.5683,
              116.5354
            ],
            [
              26.471,
              116.6325
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.1137,
              116.4832
            ],
            [
              25.9677,
              116.3616
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.7772,
              116.1747
            ],
            [
              25.6902,
              116.0511
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.0219,
              115.8686
            ],
            [
              24.8778,
              115.896
            ],
            [
              24.9025,
              115.8122
            ],
            [
              24.741,
              115.7518
            ],
            [
              24.5651,
              115.8319
            ],
            [
              24.5402,
              115.7135
            ],
            [
              24.7805,
              115.4111
            ],
            [
              24.6631,
              115.1082
            ],
            [
              24.6627,
              114.9061
            ],
            [
              24.5602,
              114.8652
            ],
            [
              24.6133,
              114.7413
            ],
            [
              24.5295,
              114.7049
            ],
            [
              24.5778,
              114.654
            ],
            [
              24.4904,
              114.4177
            ],
            [
              24.6728,
              114.1697
            ],
            [
              24.7478,
              114.3267
            ],
            [
              24.9518,
              114.3906
            ],
            [
              25.1196,
              114.7261
            ],
            [
              25.1726,
              114.6773
            ],
            [
              25.2796,
              114.7326
            ],
            [
              25.4182,
              114.53
            ],
            [
              25.3174,
              114.3822
            ]
          ],
          "precision": "政区代理示意",
          "date": "北宋",
          "sources": [
            "songshi-88",
            "song-pingzhou-2"
          ],
          "basis": "以《宋史·地理志四》江南东路、江南西路所辖府州为代理，取今江西全省、江苏南京与镇江句容、常州溧阳，安徽马鞍山、黄山、池州、宣城与芜湖、铜陵部分县，湖北黄石大冶、阳新与咸宁通山（兴国军）。证据 B 级：《萍洲可谈》卷二「中州人每笑东南人食蛙」只提供「东南」泛称的风俗佐证，非语音材料。缺口：北宋文献未给出江南东、西两路的语音特征；江南东路与江南西路合并为一个方言区并无文献支持，本条只是「江南路」这一政区代理；提案拟据庄绰《鸡肋编》卷下「江南又云『橫門』」把 dialectName 改为「江南音」，但《鸡肋编》所记下限已入南宋、用于北宋期属时代越界，且本轮未核到原文，未采纳。"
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
          "basis": "以《宋史·地理志四》荆湖南路、荆湖北路所辖府州为代理，取今湖南全省与湖北武汉、宜昌、鄂州、孝感、荆州、仙桃、潜江、天门、神农架及荆门、黄石、咸宁部分县。证据 A 级：沈括《梦溪笔谈》卷三以「湖、湘」为地域标签并给出句尾语助特征，《萍洲可谈》卷二又记湖湘食蛤蚧。缺口：《梦溪笔谈》把「夔、峡」与「湖、湘」并列，本条按政区拆开；神农架北部宋代属房州，暂归京西路。原文逐字核对（维基文库《夢溪筆談》卷三，2026-12-18 核）：《楚詞·招魂》尾句皆曰「些」，〈蘇個反〉今夔、峽、湖、湘及南、北江獠人，凡禁咒句尾皆稱「些」；《萍洲可談》卷二：閩、浙人食蛙，湖湘人食蛤蚧，大蛙也。两条都只把「湖、湘／湖湘」当作并列的地域标签，没有给出任何边界，也没有一处把它限定在洞庭湖与湘水流域，因此无法据文献收窄到湖南，本条仍按荆湖南路、荆湖北路全境代理；另需注意该特征是禁咒句尾语助，不是日常句尾语助。"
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
          "dialectNameBasis": "北宋吴处厚《青箱杂记》卷六「劉昌言下第詩」条：言者谓「昌言，閩人，語頗獠，恐奏對間陛下難會」——此为政敌贬称，非语音描述；学界通称「闽音」",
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
            "songshi-89",
            "song-qingxiang-6"
          ],
          "basis": "以《宋史·地理志五》福建路所辖府州为代理，取今福建全省。证据 A 级：朱彧《萍洲可谈》卷三「中州人每为闽人所窘」以「闽人」与「中州人」对举，卷二「闽、浙人食蛙」又把闽与浙并列。补充：吴处厚《青箱杂记》卷六「劉昌言下第詩」条原文「昌言，閩人，語頗獠，恐奏對間陛下難會」，是言者以闽人语音为辞阻刘昌言骤迁，属政敌贬称，只能作「闽人语音与中州有别」的旁证，不构成闽语音系特征。缺口：《萍洲可谈》只给群体标签，未给闽语语音特征；金门县隔海成飞地。"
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
          "basis": "周去非《岭外代答》卷四「方言」以「湖湘」与「福建」「中州」对举（「至城郭居民語乃平易，自福建、湖湘皆不及也」），陆游《老学庵笔记》卷六亦以「四方之音有讹者」通论，可判 A 级。政区代理取《宋史·地理志四》荆湖南路、荆湖北路南渡后建置，映射为今湖北 59 个、湖南 118 个、贵州 4 个现代县单元，共 181 个（含孝感市市域残差单元）。已知缺口：《岭外代答》未给出湖湘的语音特征，只有相对评价；寿昌军（鄂州武昌县南渡后升军）与全州（荆湖南路州七之一）两单元在历史政区边界图层 Y1200 府州切片中缺，未计入；茶陵军（荆湖南路南渡后增）在面层缺，由衡州覆盖；与 song-nan 不再重复计数——「南人」是人群通称，本轮已按人群称把 song-nan 的 dialectName 置空。原文逐字核对（维基文库《嶺外代答》四庫全書本卷四「方言」条，2026-12-18 核）：至城郭居民語乃平易自福建湖湘皆不及也（四庫全書本无标点，上面引文里的标点是为便于阅读补的）。原文只把「湖湘」与「福建」并举作比较对象，没有给出任何边界，无法据以收窄到洞庭湖与湘水流域，本条仍按荆湖南路、荆湖北路全境代理。另核《老學庵筆記》卷六：四方之音有訛者，則一韻盡訛，该条举的是閩、秦、蜀、吳与中原洛陽，全卷没有出现「湖湘」或「湘」字样，只能作通论性旁证，不能作为湖湘范围的依据。",
          "coordinates": [
            [
              25.2017,
              112.2
            ],
            [
              24.8393,
              112.1493
            ],
            [
              24.7397,
              112.0161
            ],
            [
              24.7854,
              111.7004
            ],
            [
              24.6339,
              111.5201
            ],
            [
              24.6808,
              111.4231
            ],
            [
              25.0155,
              111.4637
            ],
            [
              25.1308,
              111.3899
            ],
            [
              25.1454,
              111.2632
            ],
            [
              24.9224,
              110.9919
            ],
            [
              25.1509,
              110.9863
            ],
            [
              25.4441,
              111.2915
            ],
            [
              25.7156,
              111.2996
            ],
            [
              25.8655,
              111.4869
            ],
            [
              25.8667,
              111.2417
            ],
            [
              25.9648,
              111.1922
            ],
            [
              26.2545,
              111.282
            ],
            [
              26.3234,
              110.9927
            ],
            [
              26.3844,
              110.9773
            ],
            [
              26.2582,
              110.9173
            ],
            [
              26.2522,
              110.7568
            ],
            [
              26.317,
              110.7371
            ],
            [
              26.337,
              110.608
            ],
            [
              25.9733,
              110.3089
            ],
            [
              26.0711,
              110.1921
            ],
            [
              26.0222,
              110.0933
            ],
            [
              26.1709,
              110.0815
            ],
            [
              26.1987,
              109.962
            ],
            [
              26.0202,
              109.7874
            ],
            [
              25.8687,
              109.7748
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.9871,
              109.7182
            ],
            [
              26.0487,
              109.6364
            ],
            [
              25.9987,
              109.5198
            ],
            [
              26.0805,
              109.4636
            ],
            [
              26.1373,
              108.9756
            ],
            [
              26.4808,
              109.0632
            ],
            [
              26.7002,
              109.0161
            ],
            [
              26.7578,
              108.914
            ],
            [
              26.9593,
              109.061
            ],
            [
              27.0834,
              108.7833
            ],
            [
              27.1371,
              108.8949
            ],
            [
              27.3149,
              108.9459
            ],
            [
              27.4484,
              109.1383
            ],
            [
              27.427,
              109.2955
            ],
            [
              27.5799,
              109.4517
            ],
            [
              27.7435,
              109.4329
            ],
            [
              27.7849,
              109.3114
            ],
            [
              28.1815,
              109.3372
            ],
            [
              28.1954,
              109.4159
            ],
            [
              28.3661,
              109.4996
            ],
            [
              28.3456,
              109.6034
            ],
            [
              28.4807,
              109.8232
            ],
            [
              28.4122,
              109.9689
            ],
            [
              28.5975,
              109.9686
            ],
            [
              28.6796,
              110.0642
            ],
            [
              28.6464,
              110.2355
            ],
            [
              28.8804,
              110.3836
            ],
            [
              29.0923,
              110.2975
            ],
            [
              29.1829,
              110.1738
            ],
            [
              29.1463,
              110.0863
            ],
            [
              29.2921,
              110.1106
            ],
            [
              29.3279,
              109.8511
            ],
            [
              29.6118,
              109.7568
            ],
            [
              29.6085,
              109.4987
            ],
            [
              29.1198,
              109.2309
            ],
            [
              29.2028,
              109.108
            ],
            [
              29.3954,
              109.065
            ],
            [
              29.3255,
              108.9093
            ],
            [
              29.7676,
              108.8353
            ],
            [
              29.8699,
              108.8791
            ],
            [
              29.8908,
              109.0711
            ],
            [
              29.7559,
              110.1897
            ],
            [
              29.8724,
              110.4874
            ],
            [
              30.0623,
              110.523
            ],
            [
              30.0389,
              110.7134
            ],
            [
              30.1194,
              110.749
            ],
            [
              30.128,
              110.8506
            ],
            [
              30.0665,
              110.9281
            ],
            [
              30.053,
              111.3117
            ],
            [
              30.1381,
              111.3288
            ],
            [
              30.1393,
              111.1046
            ],
            [
              30.2946,
              111.0108
            ],
            [
              30.2568,
              110.765
            ],
            [
              30.3506,
              110.5153
            ],
            [
              30.2081,
              110.5405
            ],
            [
              30.2283,
              110.2028
            ],
            [
              30.3149,
              110.1758
            ],
            [
              30.2807,
              110.1034
            ],
            [
              30.6561,
              110.0887
            ],
            [
              30.8146,
              110.2222
            ],
            [
              30.8503,
              110.1058
            ],
            [
              30.9813,
              110.1644
            ],
            [
              31.0945,
              110.1159
            ],
            [
              31.1612,
              110.1913
            ],
            [
              31.3954,
              110.1384
            ],
            [
              31.4364,
              110.0333
            ],
            [
              31.4979,
              110.1619
            ],
            [
              31.453,
              110.2832
            ],
            [
              31.6306,
              110.5539
            ],
            [
              31.6741,
              110.9396
            ],
            [
              31.4253,
              111.0792
            ],
            [
              31.4703,
              111.2259
            ],
            [
              31.3042,
              111.5068
            ],
            [
              31.3725,
              111.7354
            ],
            [
              31.2351,
              111.8398
            ],
            [
              31.267,
              111.9313
            ],
            [
              31.4566,
              111.9428
            ],
            [
              31.5642,
              112.0547
            ],
            [
              31.5045,
              112.4132
            ],
            [
              31.4116,
              112.4768
            ],
            [
              31.2397,
              112.2687
            ],
            [
              31.1793,
              112.3353
            ],
            [
              30.9883,
              112.3095
            ],
            [
              30.8855,
              112.3938
            ],
            [
              30.9329,
              112.5543
            ],
            [
              30.8401,
              112.6705
            ],
            [
              30.6778,
              112.5876
            ],
            [
              30.6568,
              112.7099
            ],
            [
              30.5498,
              112.6938
            ],
            [
              30.7902,
              112.9948
            ],
            [
              30.8929,
              113.3292
            ],
            [
              31.0472,
              113.4532
            ],
            [
              31.1983,
              113.4843
            ],
            [
              31.3409,
              113.3134
            ],
            [
              31.4189,
              113.3274
            ],
            [
              31.4267,
              113.5912
            ],
            [
              31.7577,
              113.5301
            ],
            [
              32.0877,
              113.7231
            ],
            [
              31.8532,
              113.837
            ],
            [
              31.8798,
              113.9248
            ],
            [
              31.7568,
              113.9762
            ],
            [
              31.8548,
              114.1724
            ],
            [
              31.7245,
              114.334
            ],
            [
              31.2613,
              114.1758
            ],
            [
              31.1903,
              114.2406
            ],
            [
              31.0276,
              114.15
            ],
            [
              30.6944,
              114.1845
            ],
            [
              30.6905,
              114.493
            ],
            [
              30.5559,
              114.6175
            ],
            [
              30.6169,
              114.7842
            ],
            [
              30.4344,
              114.8529
            ],
            [
              30.3812,
              115.059
            ],
            [
              30.2178,
              115.095
            ],
            [
              30.3211,
              114.9649
            ],
            [
              30.3277,
              114.711
            ],
            [
              30.238,
              114.6495
            ],
            [
              30.0663,
              114.7586
            ],
            [
              30.0434,
              114.6783
            ],
            [
              30.0327,
              114.7484
            ],
            [
              29.8774,
              114.7927
            ],
            [
              29.8999,
              114.7229
            ],
            [
              29.7633,
              114.595
            ],
            [
              29.6785,
              114.3478
            ],
            [
              29.4884,
              114.2344
            ],
            [
              29.4002,
              114.3458
            ],
            [
              29.3483,
              114.2543
            ],
            [
              29.2432,
              114.2482
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.0983,
              113.9485
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.8255,
              114.1443
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.3291,
              114.2489
            ],
            [
              28.177,
              113.988
            ],
            [
              28.0532,
              114.0307
            ],
            [
              27.9428,
              113.7564
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.0995,
              113.7667
            ],
            [
              26.9544,
              113.9233
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.0161,
              114.0065
            ],
            [
              25.7254,
              113.9099
            ],
            [
              25.5497,
              113.9852
            ],
            [
              25.3303,
              113.818
            ],
            [
              25.3144,
              113.57
            ],
            [
              25.5149,
              113.2275
            ],
            [
              25.3481,
              113.0153
            ],
            [
              25.3291,
              112.853
            ],
            [
              25.2474,
              112.8628
            ],
            [
              25.1997,
              113.0277
            ],
            [
              25.1568,
              112.9605
            ],
            [
              24.921,
              112.9884
            ],
            [
              24.8967,
              112.7742
            ],
            [
              25.1313,
              112.6512
            ],
            [
              25.1821,
              112.4392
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
            "songshi-90",
            "song-zhuzi-138"
          ],
          "basis": "政区代理取《宋史》卷九十·地理六广南东路南渡后建置（肇庆府、德庆府、英德府、广州、韶州、循州、潮州、连州、封州、新州、南恩州、梅州、南雄州、惠州），映射为今广东 111 个、湖南 1 个现代县单元，共 112 个（含东莞市、中山市市域残差单元）。证据 A 级：朱熹《朱子语类》卷一百三十八「因說四方聲音多訛，曰：『卻是廣中人說得聲音尚好，蓋彼中地尚中正。自洛中脊來，只是太邊南去，故有些熱。若閩浙則皆邊東角矣，閩浙聲音尤不正。』」——原文作「自洛中脊來」「只是太邊南去」「若閩浙則皆邊東角矣」，与提案转录有三处字差。已知缺口：雷、化、高、窦诸州在南宋已划归广南西路，本条不含；南雄州（广南东路）与河北路雄州（金境）同名不同路，落地检索须按路区分；汕头南澳县为海岛飞地，已排除；湖南省宜章县仅质心落入并集（面积占比 1.4%），按几何配方保留。",
          "coordinates": [
            [
              21.979,
              112.3722
            ],
            [
              21.7322,
              112.4038
            ],
            [
              21.7013,
              112.24
            ],
            [
              21.8471,
              112.2207
            ],
            [
              21.7918,
              112.1979
            ],
            [
              21.7888,
              112.0236
            ],
            [
              21.8276,
              112.0096
            ],
            [
              21.8555,
              112.0511
            ],
            [
              21.8794,
              112.0508
            ],
            [
              21.7885,
              111.9528
            ],
            [
              21.7583,
              112.0232
            ],
            [
              21.6732,
              111.8587
            ],
            [
              21.7709,
              111.8503
            ],
            [
              21.7505,
              111.8026
            ],
            [
              21.7805,
              111.7831
            ],
            [
              21.7541,
              111.7718
            ],
            [
              21.779,
              111.7064
            ],
            [
              21.7692,
              111.6511
            ],
            [
              21.7106,
              111.7849
            ],
            [
              21.6123,
              111.7899
            ],
            [
              21.5104,
              111.6509
            ],
            [
              21.5593,
              111.5924
            ],
            [
              21.5279,
              111.628
            ],
            [
              21.5009,
              111.4743
            ],
            [
              21.7474,
              111.3851
            ],
            [
              21.8436,
              111.423
            ],
            [
              21.9352,
              111.2848
            ],
            [
              22.2708,
              111.3692
            ],
            [
              22.5601,
              110.9852
            ],
            [
              22.7308,
              111.0541
            ],
            [
              22.8016,
              111.2786
            ],
            [
              23.0379,
              111.425
            ],
            [
              23.3383,
              111.3554
            ],
            [
              23.6318,
              111.4831
            ],
            [
              23.6451,
              111.6113
            ],
            [
              23.82,
              111.6419
            ],
            [
              23.8149,
              111.8002
            ],
            [
              23.9681,
              111.9233
            ],
            [
              24.2193,
              111.8669
            ],
            [
              24.3648,
              112.0571
            ],
            [
              24.6355,
              111.9221
            ],
            [
              24.8393,
              112.1493
            ],
            [
              24.9845,
              112.1104
            ],
            [
              25.2017,
              112.2
            ],
            [
              25.1313,
              112.6512
            ],
            [
              24.8967,
              112.7742
            ],
            [
              24.8966,
              112.8556
            ],
            [
              24.93,
              113.0011
            ],
            [
              25.1568,
              112.9605
            ],
            [
              25.1953,
              113.0279
            ],
            [
              25.2474,
              112.8628
            ],
            [
              25.3313,
              112.8543
            ],
            [
              25.3481,
              113.0153
            ],
            [
              25.5149,
              113.2275
            ],
            [
              25.3132,
              113.574
            ],
            [
              25.3278,
              113.8123
            ],
            [
              25.457,
              113.9595
            ],
            [
              25.2545,
              114.0287
            ],
            [
              25.3174,
              114.3822
            ],
            [
              25.4185,
              114.5397
            ],
            [
              25.2796,
              114.7326
            ],
            [
              25.1726,
              114.6773
            ],
            [
              25.1291,
              114.7319
            ],
            [
              24.9518,
              114.3906
            ],
            [
              24.7478,
              114.3267
            ],
            [
              24.6728,
              114.1697
            ],
            [
              24.4867,
              114.4264
            ],
            [
              24.5778,
              114.654
            ],
            [
              24.5295,
              114.7049
            ],
            [
              24.6133,
              114.7413
            ],
            [
              24.5602,
              114.8652
            ],
            [
              24.6627,
              114.9061
            ],
            [
              24.6631,
              115.1082
            ],
            [
              24.7805,
              115.4111
            ],
            [
              24.5402,
              115.7135
            ],
            [
              24.5651,
              115.8319
            ],
            [
              24.746,
              115.752
            ],
            [
              24.9355,
              115.8776
            ],
            [
              24.8648,
              116.1925
            ],
            [
              24.7924,
              116.2394
            ],
            [
              24.8741,
              116.3894
            ],
            [
              24.6089,
              116.5156
            ],
            [
              24.6776,
              116.7934
            ],
            [
              24.5455,
              116.7522
            ],
            [
              24.1811,
              116.9891
            ],
            [
              24.0877,
              116.9202
            ],
            [
              23.9041,
              116.9648
            ],
            [
              23.703,
              117.0465
            ],
            [
              23.6213,
              117.1904
            ],
            [
              23.5484,
              117.0882
            ],
            [
              23.6293,
              116.9869
            ],
            [
              23.5095,
              116.9918
            ],
            [
              23.5525,
              116.8839
            ],
            [
              23.4151,
              116.8621
            ],
            [
              23.3453,
              116.7439
            ],
            [
              23.4133,
              116.5517
            ],
            [
              23.3035,
              116.5988
            ],
            [
              23.339,
              116.7351
            ],
            [
              23.2373,
              116.8105
            ],
            [
              23.2118,
              116.787
            ],
            [
              23.2771,
              116.7245
            ],
            [
              23.2824,
              116.6874
            ],
            [
              23.2504,
              116.7349
            ],
            [
              23.1663,
              116.6477
            ],
            [
              23.1847,
              116.6065
            ],
            [
              23.2182,
              116.6184
            ],
            [
              23.2372,
              116.5946
            ],
            [
              23.2251,
              116.5261
            ],
            [
              23.2122,
              116.6102
            ],
            [
              22.941,
              116.5024
            ],
            [
              22.9823,
              116.1991
            ],
            [
              22.9665,
              116.2963
            ],
            [
              22.822,
              116.0976
            ],
            [
              22.9007,
              116.1448
            ],
            [
              22.9198,
              116.0731
            ],
            [
              22.8518,
              116.075
            ],
            [
              22.7388,
              115.8166
            ],
            [
              22.8193,
              115.8186
            ],
            [
              22.9034,
              115.6779
            ],
            [
              22.7576,
              115.5177
            ],
            [
              22.7574,
              115.6021
            ],
            [
              22.66,
              115.5667
            ],
            [
              22.7062,
              115.3616
            ],
            [
              22.7995,
              115.4025
            ],
            [
              22.7851,
              115.231
            ],
            [
              22.867,
              115.3254
            ],
            [
              22.906,
              115.3194
            ],
            [
              22.7837,
              115.1919
            ],
            [
              22.8196,
              115.0191
            ],
            [
              22.6916,
              114.9828
            ],
            [
              22.7666,
              114.8709
            ],
            [
              22.6807,
              114.9692
            ],
            [
              22.5467,
              114.888
            ],
            [
              22.6066,
              114.8588
            ],
            [
              22.5886,
              114.7467
            ],
            [
              22.7385,
              114.7432
            ],
            [
              22.7906,
              114.8239
            ],
            [
              22.8428,
              114.7701
            ],
            [
              22.7788,
              114.7475
            ],
            [
              22.7376,
              114.5227
            ],
            [
              22.7089,
              114.5698
            ],
            [
              22.6472,
              114.4964
            ],
            [
              22.653,
              114.5905
            ],
            [
              22.569,
              114.4898
            ],
            [
              22.4994,
              114.6093
            ],
            [
              22.4533,
              114.4951
            ],
            [
              22.6179,
              114.3914
            ],
            [
              22.5458,
              114.2208
            ],
            [
              22.5059,
              114.3359
            ],
            [
              22.4545,
              114.1621
            ],
            [
              22.3809,
              114.1913
            ],
            [
              22.4779,
              114.3168
            ],
            [
              22.4382,
              114.3991
            ],
            [
              22.3688,
              114.3909
            ],
            [
              22.3581,
              114.2534
            ],
            [
              22.2629,
              114.2976
            ],
            [
              22.3721,
              114.1153
            ],
            [
              22.3683,
              113.9281
            ],
            [
              22.5185,
              114.0424
            ],
            [
              22.5316,
              113.9343
            ],
            [
              22.4658,
              113.8887
            ],
            [
              22.7488,
              113.7729
            ],
            [
              22.7809,
              113.5259
            ],
            [
              22.7325,
              113.4363
            ],
            [
              22.5966,
              113.5647
            ],
            [
              22.4027,
              113.533
            ],
            [
              22.3736,
              113.6252
            ],
            [
              22.1912,
              113.5585
            ],
            [
              22.222,
              113.3788
            ],
            [
              21.9548,
              113.1988
            ],
            [
              22.0727,
              113.2079
            ],
            [
              22.079,
              113.1113
            ],
            [
              22.1931,
              113.0783
            ],
            [
              21.8826,
              112.9836
            ],
            [
              21.8459,
              112.9021
            ],
            [
              21.9714,
              112.8339
            ],
            [
              21.7535,
              112.5924
            ],
            [
              21.831,
              112.4239
            ],
            [
              21.9103,
              112.4221
            ],
            [
              21.9274,
              112.4977
            ],
            [
              21.9529,
              112.515
            ],
            [
              21.9414,
              112.396
            ],
            [
              22.0796,
              112.404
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
          "dialectNameBasis": "陆游《老学庵笔记》卷六「中原惟洛陽得天地之中，語音最正，然謂『弦』為『玄』、謂『玄』為『弦』、謂『犬』為『遣』、謂『遣』為『犬』之類，亦自不少」——「語音最正」带士人主观色彩",
          "date": "南宋",
          "precision": "政区代理示意",
          "sources": [
            "song-laoxuean-6",
            "airizhai-5"
          ],
          "basis": "陆游《老学庵笔记》卷六「中原惟洛陽得天地之中，語音最正，然謂『弦』為『玄』、謂『玄』為『弦』、謂『犬』為『遣』、謂『遣』為『犬』之類，亦自不少」，给出四组具体音变；《爱日斋丛抄》卷五载楼钥（大防）语「此關中方言也」为同期旁证，可判 A 级。政区代理取河南府及京西北路、东京路、南京路在今河南的部分，映射为今洛阳、郑州、开封、商丘、许昌、漯河、平顶山、周口、驻马店，共 85 县；本条单元按《宋史》北宋建置登记，其中属金者逐条注明。已知缺口：南宋时中原已属金，陆游所记为北方语音现状而非南宋疆域内方言；「語音最正」带士人主观色彩；与 song-bei（北人，人群称，本轮 dialectName 已置空）不再重复计数；驻马店市在模型中缺泌阳县，其未被区县覆盖的市域余块按残差单元保留。",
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
          "dialectName": "",
          "dialectNameBasis": "原「吴音」依虞集《中原音韵序》移至 yuan-wuren；本条是行省级政区代理，元代文献无江浙方言记载，置空待考（熊忠《古今韵会举要》凡例「吴音」原文本轮未核，不作依据）。",
          "coordinates": [
            [
              28.3901,
              121.1938
            ],
            [
              28.2853,
              121.1164
            ],
            [
              28.297,
              121.0362
            ],
            [
              28.2481,
              121.1319
            ],
            [
              27.9817,
              120.9659
            ],
            [
              27.9717,
              120.8116
            ],
            [
              27.8763,
              120.859
            ],
            [
              27.586,
              120.5969
            ],
            [
              27.4796,
              120.6876
            ],
            [
              27.3687,
              120.6504
            ],
            [
              27.4029,
              120.5463
            ],
            [
              27.1689,
              120.4751
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.4244,
              119.2401
            ],
            [
              27.4868,
              119.1195
            ],
            [
              27.4674,
              118.9011
            ],
            [
              27.7171,
              118.8918
            ],
            [
              28.0561,
              118.7123
            ],
            [
              28.2408,
              118.8031
            ],
            [
              28.3112,
              118.713
            ],
            [
              28.2411,
              118.4858
            ],
            [
              28.2756,
              118.3744
            ],
            [
              28.0958,
              118.3372
            ],
            [
              28.0585,
              118.1211
            ],
            [
              27.9665,
              118.0897
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.8067,
              117.7358
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.7155,
              117.1985
            ],
            [
              27.8966,
              117.0872
            ],
            [
              27.8616,
              117.0195
            ],
            [
              27.9693,
              117.0406
            ],
            [
              28.1056,
              116.9249
            ],
            [
              28.1058,
              116.8015
            ],
            [
              28.2193,
              116.6877
            ],
            [
              28.2585,
              116.8023
            ],
            [
              28.3688,
              116.7696
            ],
            [
              28.3929,
              116.5445
            ],
            [
              28.6811,
              116.4524
            ],
            [
              28.7609,
              116.3268
            ],
            [
              29.1372,
              116.4211
            ],
            [
              29.2372,
              116.5923
            ],
            [
              29.588,
              116.4963
            ],
            [
              29.6037,
              116.6813
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.9179,
              116.8864
            ],
            [
              30.0561,
              116.7343
            ],
            [
              30.2724,
              116.9252
            ],
            [
              30.4142,
              116.8925
            ],
            [
              30.4959,
              117.0125
            ],
            [
              30.4719,
              117.199
            ],
            [
              30.6306,
              117.2126
            ],
            [
              30.7967,
              117.6959
            ],
            [
              31.0576,
              117.7441
            ],
            [
              31.0943,
              117.9849
            ],
            [
              31.2818,
              118.0317
            ],
            [
              31.2153,
              118.0808
            ],
            [
              31.3051,
              118.3465
            ],
            [
              31.7251,
              118.4119
            ],
            [
              32.2045,
              118.7884
            ],
            [
              32.2649,
              119.4577
            ],
            [
              32.2552,
              119.5992
            ],
            [
              32.1944,
              119.6214
            ],
            [
              32.3179,
              119.7897
            ],
            [
              32.0209,
              119.8995
            ],
            [
              31.9685,
              120.0697
            ],
            [
              32.0376,
              120.5051
            ],
            [
              31.8326,
              120.7492
            ],
            [
              31.6761,
              121.1642
            ],
            [
              31.1809,
              121.7879
            ],
            [
              30.8669,
              121.8299
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.3756,
              120.9051
            ],
            [
              30.3795,
              120.4393
            ],
            [
              30.2575,
              120.2379
            ],
            [
              30.1247,
              120.8132
            ],
            [
              30.3138,
              121.3188
            ],
            [
              29.9571,
              121.6984
            ],
            [
              29.9019,
              122.1324
            ],
            [
              29.7758,
              121.8776
            ],
            [
              29.5646,
              121.7015
            ],
            [
              29.5075,
              121.5254
            ],
            [
              29.557,
              121.5131
            ],
            [
              29.4665,
              121.4261
            ],
            [
              29.4214,
              121.4628
            ],
            [
              29.4917,
              121.5078
            ],
            [
              29.391,
              121.4904
            ],
            [
              29.5412,
              121.723
            ],
            [
              29.4776,
              121.8029
            ],
            [
              29.5388,
              121.8591
            ],
            [
              29.5435,
              121.7445
            ],
            [
              29.6054,
              121.7941
            ],
            [
              29.6011,
              121.9913
            ],
            [
              29.5323,
              121.9166
            ],
            [
              29.4526,
              121.9842
            ],
            [
              29.3844,
              121.8968
            ],
            [
              29.2239,
              121.9739
            ],
            [
              29.199,
              121.8001
            ],
            [
              29.3782,
              121.8062
            ],
            [
              29.1918,
              121.7498
            ],
            [
              29.1853,
              121.6563
            ],
            [
              29.3232,
              121.6718
            ],
            [
              29.1828,
              121.638
            ],
            [
              29.2786,
              121.5394
            ],
            [
              29.1886,
              121.5315
            ],
            [
              29.1696,
              121.4202
            ],
            [
              29.0982,
              121.4673
            ],
            [
              29.1024,
              121.6465
            ],
            [
              29.0435,
              121.6295
            ],
            [
              29.0589,
              121.5347
            ],
            [
              29.0011,
              121.5298
            ],
            [
              29.0512,
              121.5703
            ],
            [
              29.0142,
              121.7128
            ],
            [
              28.9118,
              121.6947
            ],
            [
              28.9562,
              121.5415
            ],
            [
              28.9393,
              121.5148
            ],
            [
              28.8672,
              121.6816
            ],
            [
              28.7919,
              121.6817
            ],
            [
              28.6705,
              121.4829
            ],
            [
              28.3657,
              121.5933
            ],
            [
              28.351,
              121.6685
            ],
            [
              28.2844,
              121.6406
            ],
            [
              28.3096,
              121.4019
            ],
            [
              28.1386,
              121.3493
            ],
            [
              28.3318,
              121.2147
            ],
            [
              28.3658,
              121.2772
            ]
          ],
          "precision": "政区代理示意",
          "date": "元",
          "sources": [
            "yuan-yuanshi-62"
          ],
          "basis": "以《元史·地理志五》江浙等处行中书省所领诸路为据，扣除已移入 yuan-minhai 的福建道八路（福州、建宁、泉州、兴化、邵武、延平、汀州、漳州），余杭州、湖州、嘉兴、平江、常州、镇江、建德、庆元、衢州、婺州、绍兴、温州、台州、处州、宁国、徽州、饶州、集庆（切片作建康）、太平、池州、信州、广德诸路与江阴州（切片作江阴路）、铅山州共 24 单元为代理；松江府（华亭县）面层缺，未计入。元代文献中无江浙方言记载。"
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
          "basis": "以《元史·地理志二》辽阳等处行中书省所领辽阳、广宁府、大宁、沈阳、开元诸路与咸平府，及盖州、懿州、义州、兴中州、瑞州、高州、锦州、利州、惠州、川州、建州诸州为代理，取今辽宁省全省十四市、吉林省全省九市与内蒙古自治区赤峰市（172 县）。证据 B 级：元代文献中无辽阳方言记载。缺口：辽阳行省是汉语、蒙古语、女真语接触带，无文献可依；东宁路（高丽平壤）与都护府在今朝鲜半岛，现代县级几何覆盖不到；合兰府水达达等路在今黑龙江、吉林东部，黑龙江省未纳入；应昌、全宁、泰宁三路在今赤峰北部，与中书省有分合，本条按大宁路辖境取赤峰市全境，边界存误差；历史政区治所点位库在 1280–1367 窗口内辽东无活跃点位（仅河北永平路、大都路落入缓冲），「清单内无活跃点」系点位库覆盖缺口而非多划；长海县为独立岛屿连通分量。"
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
          "placeId": "福建",
          "date": "明末",
          "precision": "区域示意",
          "sources": [
            "nongzheng"
          ],
          "basis": "徐光启记番藷移植至闽、广。此处选取闽地，以今福建一带概示栽培记载。本条与 mingqing-minren 范围高度重合（同一「闽地」所指），本轮按决策不删记录，方言名已置空待考。",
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
            "mingqing-kezuo-1"
          ],
          "basis": "顾起元为南京人，卷一「方言」「辨訛」「鳥獸呼音」皆以「南都」「留都」起首，「市井」条并举三山街、斗门桥、三牌楼、弓箭坊、木匠营、钞库街、应天府街等明代街巷，可证所记为南京城内外。坐标取历史政区治所点位库的县点 1700 年上元县（系统号 40547，今江苏南京市区）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "《广东新语》卷十一「土言」以「廣州謂……」起首的条目最多，所记为广州城一带的通行说法；同条并称「番愚（番禺）謂人曰寅」，番禺与南海同为广州附郭首县。坐标取历史政区治所点位库的县点 1700 年南海县（系统号 42197，广东省广州市）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」有数条径以「東莞」起首（女子称谓、曾祖称谓、语讹、形容词），并记「東莞之南頭」一语。坐标取历史政区治所点位库的县点 1700 年东莞县（系统号 42205，广东省东莞县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「陽春謂外祖父曰翁爹，外祖母曰婆爹，自稱則曰儂」，为该县特有的亲属称谓。坐标取历史政区治所点位库的县点 1700 年阳春县（系统号 42291，广东省阳春县北春湾镇）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「高明謂外祖父曰公低，外祖母曰婆低」，与阳春的「翁爹／婆爹」形成对照。坐标取历史政区治所点位库的县点 1700 年高明县（系统号 42325，广东省高明县明城镇）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「新會則曰長仔，或曰屘」「新會曰流，指何處曰蓬蓬」，又记「新會音多以平仄相易，如通作痛，痛作通」。坐标取历史政区治所点位库的县点 1700 年新会县（系统号 42218，广东省新会县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记奴仆「惠州曰賴子，言主人所賴者也」。惠州为府名，府治归善县，坐标取历史政区治所点位库的县点 1700 年归善县（系统号 42168，今广东惠州市）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「香山謂佃而服役者曰入倩，謂田主曰使頭」「香山謂人曰能」，并记香山中秋与发引的习俗名目。坐标取历史政区治所点位库的县点 1700 年香山县（系统号 42226，今广东中山市）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「順德曰仙，曰欣」「順德謂欺曰到」，并引《史记》《索隐》释「到」为欺。坐标取历史政区治所点位库的县点 1700 年顺德县（系统号 42202，广东省顺德县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「興寧、長樂人曰哎子」，兴宁、长乐并称，指粤东两县。坐标取历史政区治所点位库的县点 1700 年兴宁县（系统号 42582，广东省兴宁市；同名湖南兴宁县为系统号 41697）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "同上条，「興寧、長樂人曰哎子」。坐标取历史政区治所点位库的县点 1700 年长乐县（系统号 42587，广东省五华县；同名福建长乐县为系统号 40828）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「增城謂屋曰竄」，为该县特有的说法。坐标取历史政区治所点位库的县点 1700 年增城县（系统号 42214，广东省增城县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「龍門謂娶婦時置酒延賓以迎之，曰接路」。坐标取历史政区治所点位库的县点 1700 年龙门县（系统号 42210，广东省龙门县；同名河北龙门县为系统号 88270）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「高要人謂婿曰郎家」。高要为肇庆府附郭首县，坐标取历史政区治所点位库的县点 1700 年高要县（系统号 42266，广东省高要县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「海豐方言，其濱海者，大約與潮相近……其屬於山者，語又不同」，一县之内已分滨海与山地两套说法。坐标取历史政区治所点位库的县点 1700 年海丰县（系统号 42180，广东省海丰县；同名山东海丰县为系统号 85565）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「西寧謂魚種曰魚口，小豬曰豬口」，与广州以「春」称卵、以「仔」称小物的格局不同。坐标取历史政区治所点位库的县点 1700 年西宁县（系统号 42646，广东省郁南县南建城镇；同名山西西宁县为系统号 88272）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「瓊語有數種，曰東語，又曰客語，似閩音」，是琼州府境内汉语方言分层的第一手记录。坐标取历史政区治所点位库的县点 1700 年琼山县（系统号 42455，琼州府附郭首县）。",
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
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "「土言」记「東莞之南頭謂刀曰多」。南头为明代新安县治，屈大均仍沿旧属称「東莞之南頭」。坐标取历史政区治所点位库的县点 1700 年新安县（系统号 42207，广东省深圳市南头）。",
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
            "mingqing-xihu-25"
          ],
          "basis": "田汝成《西湖游览志余》卷二十五「委巷丛谈」屡以「杭人」「杭諺」「杭人市語」起首，所记为杭州城内的市井说法与谚语。坐标取历史政区治所点位库的县点 1700 年钱塘县（系统号 40079，杭州府附郭首县）。",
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
            "mingqing-wuzazu-3"
          ],
          "basis": "谢肇淛为福建长乐人，《五杂俎》卷三以「吾閩」「吾郡」称福建、福州府；「吾郡城內外溫泉共十五處，而其一在湯門外」中的汤门为福州城东门，同卷「閩中方言：家中小巷謂之弄」亦属福州一带的说法。坐标取历史政区治所点位库的县点 1700 年闽县（系统号 40172，福建省福州市）。",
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
            "mingqing-taiwanfu-6"
          ],
          "basis": "蒋毓英《台湾府志》卷五「风俗」称「民非土著，逋逃之淵藪，五方所集處，未盡同風而易俗」，并记「郭外之鄉……總名之曰草地」；卷六「岁时」所记贺正、闹厅、闹元宵、合福、上坟、洗佛、长命缕等均为台湾府治一带的岁时名目。坐标取历史政区治所点位库的县点 1700 年台湾县（系统号 40348，台湾省台南市）。",
          "coordinates": [
            23.00415,
            120.20026
          ]
        },
        {
          "id": "mingqing-wu",
          "kind": "region",
          "name": "吴人（苏松嘉湖常）",
          "original": "吳人（蘇松嘉湖常）",
          "dialectName": "吴人土音",
          "dialectNameBasis": "顾起元《客座赘语》卷一以「吳人」标方音差别",
          "placeId": "吴人",
          "date": "明万历（1617 年前后）",
          "precision": "政区代理示意",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "范围为「苏松嘉湖常」五府（苏州府、松江府、常州府、嘉兴府、湖州府），与修订后的 ming-zhejiang（杭州府）不重叠。原依据《洪武正韵》「吴音」已删去，改以《客座赘语》卷一以「吳人」标方音差别为据。本轮按重划口径把原 7 点「跨地域示意」改为五府并集的有界区域，precision 随之改为仓库既有取值「政区代理示意」。几何取历史政区边界图层 Y1500 府州切片所列 5 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。",
          "coordinates": [
            [
              30.6758,
              121.2167
            ],
            [
              30.6384,
              121.1562
            ],
            [
              30.6024,
              121.1401
            ],
            [
              30.5925,
              121.0454
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.4909,
              120.9362
            ],
            [
              30.452,
              120.9378
            ],
            [
              30.4399,
              120.9598
            ],
            [
              30.4165,
              120.9361
            ],
            [
              30.4168,
              120.9059
            ],
            [
              30.3816,
              120.9143
            ],
            [
              30.3692,
              120.855
            ],
            [
              30.3499,
              120.8358
            ],
            [
              30.3829,
              120.8125
            ],
            [
              30.4197,
              120.8173
            ],
            [
              30.5043,
              120.7844
            ],
            [
              30.5362,
              120.6657
            ],
            [
              30.5527,
              120.6562
            ],
            [
              30.5341,
              120.6434
            ],
            [
              30.5223,
              120.5786
            ],
            [
              30.4882,
              120.5577
            ],
            [
              30.4838,
              120.518
            ],
            [
              30.5026,
              120.4686
            ],
            [
              30.4988,
              120.4256
            ],
            [
              30.481,
              120.4186
            ],
            [
              30.4961,
              120.3816
            ],
            [
              30.4749,
              120.3287
            ],
            [
              30.5142,
              120.3069
            ],
            [
              30.5073,
              120.21
            ],
            [
              30.5274,
              120.1938
            ],
            [
              30.4762,
              120.177
            ],
            [
              30.4932,
              120.0588
            ],
            [
              30.4609,
              120.0486
            ],
            [
              30.4459,
              120.0665
            ],
            [
              30.4326,
              120.0605
            ],
            [
              30.4453,
              119.9828
            ],
            [
              30.4345,
              119.9627
            ],
            [
              30.4582,
              119.9258
            ],
            [
              30.4596,
              119.8797
            ],
            [
              30.4953,
              119.8544
            ],
            [
              30.5103,
              119.8001
            ],
            [
              30.5401,
              119.7862
            ],
            [
              30.5555,
              119.712
            ],
            [
              30.4398,
              119.6995
            ],
            [
              30.4031,
              119.6686
            ],
            [
              30.4088,
              119.6311
            ],
            [
              30.4517,
              119.6406
            ],
            [
              30.4276,
              119.6009
            ],
            [
              30.4471,
              119.555
            ],
            [
              30.4073,
              119.5194
            ],
            [
              30.4182,
              119.4525
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.3946,
              119.3726
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.5152,
              119.2702
            ],
            [
              30.5398,
              119.2393
            ],
            [
              30.5821,
              119.2639
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.6241,
              119.3117
            ],
            [
              30.6719,
              119.3436
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6484,
              119.4104
            ],
            [
              30.6526,
              119.4397
            ],
            [
              30.7177,
              119.4869
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.7807,
              119.5265
            ],
            [
              30.8387,
              119.5707
            ],
            [
              30.9219,
              119.5607
            ],
            [
              31.0164,
              119.6274
            ],
            [
              31.0876,
              119.6251
            ],
            [
              31.1155,
              119.6449
            ],
            [
              31.1392,
              119.6325
            ],
            [
              31.1363,
              119.5775
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.194,
              119.5513
            ],
            [
              31.3056,
              119.5157
            ],
            [
              31.3361,
              119.5316
            ],
            [
              31.3616,
              119.5197
            ],
            [
              31.4295,
              119.5444
            ],
            [
              31.429,
              119.5749
            ],
            [
              31.4464,
              119.5853
            ],
            [
              31.4766,
              119.5645
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.5647,
              119.5388
            ],
            [
              31.5981,
              119.5755
            ],
            [
              31.5767,
              119.6319
            ],
            [
              31.6076,
              119.6404
            ],
            [
              31.6175,
              119.6687
            ],
            [
              31.6623,
              119.6974
            ],
            [
              31.7041,
              119.6933
            ],
            [
              31.7033,
              119.7362
            ],
            [
              31.7739,
              119.7354
            ],
            [
              31.8509,
              119.8102
            ],
            [
              31.8616,
              119.7679
            ],
            [
              31.8824,
              119.7558
            ],
            [
              31.9194,
              119.7813
            ],
            [
              31.965,
              119.7669
            ],
            [
              32.0558,
              119.7911
            ],
            [
              32.062,
              119.8489
            ],
            [
              32.0129,
              119.9187
            ],
            [
              32.0151,
              119.9683
            ],
            [
              31.968,
              120.0169
            ],
            [
              32.0147,
              120.0627
            ],
            [
              32.0465,
              120.0561
            ],
            [
              32.0755,
              120.0909
            ],
            [
              32.0937,
              120.225
            ],
            [
              32.1446,
              120.3006
            ],
            [
              32.1204,
              120.4183
            ],
            [
              32.1271,
              120.4366
            ],
            [
              32.1018,
              120.4536
            ],
            [
              32.0834,
              120.5163
            ],
            [
              32.064,
              120.5114
            ],
            [
              32.0443,
              120.5486
            ],
            [
              32.0244,
              120.516
            ],
            [
              31.981,
              120.5922
            ],
            [
              31.9341,
              120.6173
            ],
            [
              31.8408,
              120.7353
            ],
            [
              31.8045,
              120.8456
            ],
            [
              31.7881,
              120.9748
            ],
            [
              31.7597,
              120.974
            ],
            [
              31.7251,
              121.0816
            ],
            [
              31.6248,
              121.2323
            ],
            [
              31.5162,
              121.3046
            ],
            [
              31.4591,
              121.4338
            ],
            [
              31.3918,
              121.5075
            ],
            [
              31.3717,
              121.5814
            ],
            [
              31.2726,
              121.7251
            ],
            [
              31.0492,
              121.8532
            ],
            [
              30.9635,
              121.8675
            ],
            [
              30.8814,
              121.8547
            ],
            [
              30.8604,
              121.7962
            ],
            [
              30.8542,
              121.5687
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.7276,
              121.3631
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
          "dialectName": "",
          "dialectNameBasis": "与修订后的 ming-shandong 同源同指（两条均只引顾起元《客座赘语》卷一「父母稱謂」条同一句），本轮按决策不删记录，方言名暂留待考",
          "placeId": "齐人",
          "date": "明万历（1617 年前后）",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "顾起元「父母稱謂」条记「齊人曰阿㜷……又曰嬭」，与「留都」「吳人」「閩人」并举。「齊」在此为古称，未指明州县。此处以今山东一带概示。本条与修订后的 ming-shandong 同源同指（两条均只引《客座赘语》卷一「父母稱謂」条同一句），本轮按决策不删记录，方言名已置空待考。",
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
            "mingqing-taiwanfu-5"
          ],
          "basis": "《台湾府志》卷五「风俗」记「番中亦有聰慧能通彰、泉言語，間能作中州語者。若半線以上，則非使令之所能及也」，是漳、泉话与中州语在台湾府并行的直接记录。起点取历史政区治所点位库的县点 1700 年龙溪县（系统号 40328，漳州府治）与晋江县（系统号 40257，泉州府治），终点取台湾县（系统号 40348）。",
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
            "mingqing-minxiaoji"
          ],
          "basis": "《闽小记》卷一「土筍」条记「謝在杭作泥筍，樂清人呼為沙蒜」，以「樂清人」与闽人并举，「樂清」即浙江温州府乐清县。坐标取历史政区治所点位库的县点 1700 年乐清县（系统号 40680，今浙江乐清县治乐成镇）。",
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
            "mingqing-minxiaoji"
          ],
          "basis": "《闽小记》卷一「線蟲」条以「延平一郡人皆接竹取水」起首，同卷「莆田宋去損祖謙閩酒曲」注又云「短白即延之水酒，延人至今猶用宋錢相貿易」，两处「延」均指延平府，府治为南平县。坐标取历史政区治所点位库的县点 1700 年南平县（系统号 40308，福建省南平市）。",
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
          "basis": "《闽小记》卷一「沒子」条以「閩地」「江南」「京師」三地并举，「京師卑濕處亦有之，俗名金剛鑽」中的京师即北京。历史政区治所点位库的县点未收顺天府大兴、宛平两县，故坐标取 OpenStreetMap 关系 288600「北京市东城区」的中心点（Nominatim 检索「北京市东城区」所得，39.9269012, 116.4100395），即明清北京内城所在。",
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
          "dialectName": "江南人土音",
          "dialectNameBasis": "周亮工《闽小记》卷一：「名沒子，江南人謂之莫」",
          "placeId": "江南",
          "date": "清初（周亮工 1612—1672）",
          "precision": "跨地域示意",
          "sources": [
            "mingqing-minxiaoji"
          ],
          "basis": "范围不变（8 点、precision 跨地域示意）。订正 dialectNameBasis：原写「同上，松江、苏州、嘉兴土音『均为吴音』」，出自《清稗类钞》，但本条 sources 只有《闽小记》，依据与来源不匹配。",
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
            "mingqing-qixiu-26"
          ],
          "basis": "郎瑛《七修类稿》卷二十六「杭音」记「城中語音，好於他郡，蓋初皆汴人，扈宋南渡，遂家焉。故至今與汴音頗相似」，「杭音」即该条标题，「城中」指杭州城，「汴」即北宋都城东京开封府。起点取历史政区治所点位库的县点 1700 年祥符县（系统号 44316，开封府治），终点取钱塘县（系统号 40079，杭州府治）。",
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
          "basis": "陆容《菽园杂记》卷四记「今北人谓黍为黄穄，又名黄米」，并据此论证「黍」之名为「穄」。陆容为苏州人，「今北人」是相对其本籍的地域指称。这是明代北方词形的直接记录，补上现有明 11 条记录完全空缺的北方方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「北人」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "《本草纲目》木部柘条「时珍曰」记「荆俗讹柘为郑，呼为郑矾，而江南又讹郑为□」，是一条链式音讹记录：荆地先讹「柘→郑」，江南再讹「郑→□」。这是明代方言地理中罕见的多级音变链，且跨越荆、江南两个区域。原文第二处讹字在库本中作缺字符号，导入前须校勘。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：第二点「江南」无点位库锚点；contact 折线两端都要有依据。 原候选 direction「荆地先讹「柘」为「郑」，江南再讹「郑」为另一音，音变自荆向江南扩散」已并入本 basis。"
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
          "basis": "《万历野获编》卷二十三记「今广西贵州深僻之地，閤伏菁莽中，不夷不汉，粗纳粮税者，呼为山总山老，其部落则名山人」。沈德符以「不夷不汉」描述其族群与语言状态，是明代西南族群称谓的直接记录，补上现有明 11 条记录完全空缺的西南方向。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「广西贵州深僻之地」无对应政区，历史政区治所点位库无法锚定；候选 4 点为示意轮廓。"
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
          "basis": "《通俗编》卷四「补代」条记作者附舟入浙时同舟者解说「布袋」实为「补代」之语讹，「人家有女无子，巩世代自此而绝，不肯出嫁，招婿以补其世代耳」。这是清代浙江方言音变的直接记录，且与「赘婿」这一社会制度相连。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：「浙江」是省名，历史政区治所点位库的点位层无对应条目；候选 4 点为示意轮廓。"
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
          "basis": "《通俗编》卷五引顾炎武《日知录》「北人谓医曰大夫，南人谓之郎中，木工、金工、石工之属，皆为司务，盖起于宋时」，并引《老学庵笔记》「北人谓医为衙推，卜相为巡官」。这是清代南北职业称谓对立的记录，与既有 song-bei、song-nan（陆游《老学庵笔记》）形成延续关系，可补宋到清的称谓演变链条。 本条不画几何（kind=unlocated、precision=范围待考、记录本体不写 coordinates）：两端都是宽泛地域指称，历史政区治所点位库无法锚定；候选 2 点为示意值。 原候选 direction「北方「大夫」与南方「郎中」对立，未定单向」已并入本 basis。"
        },
        {
          "id": "ming-beizhi",
          "kind": "region",
          "name": "京师·北直隶",
          "original": "京師·北直隸",
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "name": "南京·应天府（留都）",
          "original": "南京·應天府（留都）",
          "dialectName": "南都方言",
          "dialectNameBasis": "顾起元《客座赘语》卷一径称「南都方言」",
          "coordinates": [
            [
              31.3003,
              119.1843
            ],
            [
              31.2734,
              119.1952
            ],
            [
              31.2731,
              119.2147
            ],
            [
              31.2514,
              119.2419
            ],
            [
              31.2637,
              119.2553
            ],
            [
              31.2536,
              119.2724
            ],
            [
              31.266,
              119.3112
            ],
            [
              31.2643,
              119.339
            ],
            [
              31.3002,
              119.3558
            ],
            [
              31.2678,
              119.381
            ],
            [
              31.2349,
              119.3626
            ],
            [
              31.2106,
              119.3595
            ],
            [
              31.1956,
              119.373
            ],
            [
              31.2031,
              119.4006
            ],
            [
              31.1816,
              119.386
            ],
            [
              31.1871,
              119.4296
            ],
            [
              31.1582,
              119.4772
            ],
            [
              31.165,
              119.5294
            ],
            [
              31.1885,
              119.55
            ],
            [
              31.312,
              119.5156
            ],
            [
              31.3361,
              119.5316
            ],
            [
              31.3566,
              119.5195
            ],
            [
              31.389,
              119.5329
            ],
            [
              31.4078,
              119.532
            ],
            [
              31.4168,
              119.545
            ],
            [
              31.4308,
              119.5463
            ],
            [
              31.429,
              119.5749
            ],
            [
              31.4425,
              119.5851
            ],
            [
              31.4645,
              119.579
            ],
            [
              31.4766,
              119.5645
            ],
            [
              31.4977,
              119.5629
            ],
            [
              31.521,
              119.5738
            ],
            [
              31.5582,
              119.5388
            ],
            [
              31.5767,
              119.5436
            ],
            [
              31.5818,
              119.4478
            ],
            [
              31.5911,
              119.4419
            ],
            [
              31.5982,
              119.4165
            ],
            [
              31.6361,
              119.3897
            ],
            [
              31.639,
              119.3767
            ],
            [
              31.6327,
              119.3654
            ],
            [
              31.6379,
              119.3511
            ],
            [
              31.6863,
              119.3151
            ],
            [
              31.7288,
              119.3202
            ],
            [
              31.7486,
              119.3013
            ],
            [
              31.7938,
              119.3164
            ],
            [
              31.8379,
              119.31
            ],
            [
              31.8607,
              119.333
            ],
            [
              31.9588,
              119.3424
            ],
            [
              31.976,
              119.3778
            ],
            [
              32.004,
              119.3617
            ],
            [
              32.0245,
              119.3717
            ],
            [
              32.0577,
              119.3623
            ],
            [
              32.0734,
              119.335
            ],
            [
              32.0964,
              119.3192
            ],
            [
              32.1009,
              119.2908
            ],
            [
              32.1253,
              119.2726
            ],
            [
              32.139,
              119.2419
            ],
            [
              32.1797,
              119.2459
            ],
            [
              32.1961,
              119.2666
            ],
            [
              32.2159,
              119.2507
            ],
            [
              32.2452,
              119.1577
            ],
            [
              32.2424,
              119.0858
            ],
            [
              32.2578,
              119.0333
            ],
            [
              32.3351,
              119.0335
            ],
            [
              32.3484,
              119.0198
            ],
            [
              32.3671,
              119.0376
            ],
            [
              32.3785,
              119.0151
            ],
            [
              32.386,
              119.0326
            ],
            [
              32.3985,
              119.0132
            ],
            [
              32.4105,
              119.0094
            ],
            [
              32.4305,
              119.0196
            ],
            [
              32.4524,
              119.0166
            ],
            [
              32.4656,
              119.0581
            ],
            [
              32.4821,
              119.0582
            ],
            [
              32.5154,
              119.0323
            ],
            [
              32.5188,
              119.0053
            ],
            [
              32.5083,
              118.975
            ],
            [
              32.5593,
              118.9298
            ],
            [
              32.5531,
              118.9007
            ],
            [
              32.5586,
              118.8849
            ],
            [
              32.588,
              118.9007
            ],
            [
              32.5931,
              118.8951
            ],
            [
              32.5899,
              118.8785
            ],
            [
              32.5752,
              118.8663
            ],
            [
              32.5707,
              118.8337
            ],
            [
              32.5859,
              118.8126
            ],
            [
              32.5984,
              118.8202
            ],
            [
              32.6072,
              118.8149
            ],
            [
              32.5854,
              118.7825
            ],
            [
              32.5911,
              118.7699
            ],
            [
              32.6043,
              118.7648
            ],
            [
              32.5931,
              118.7301
            ],
            [
              32.6114,
              118.7148
            ],
            [
              32.6101,
              118.6954
            ],
            [
              32.5862,
              118.686
            ],
            [
              32.5991,
              118.6461
            ],
            [
              32.5843,
              118.6256
            ],
            [
              32.6011,
              118.5852
            ],
            [
              32.5718,
              118.5462
            ],
            [
              32.5542,
              118.5371
            ],
            [
              32.5287,
              118.549
            ],
            [
              32.4838,
              118.5463
            ],
            [
              32.4692,
              118.5608
            ],
            [
              32.4405,
              118.5615
            ],
            [
              32.4372,
              118.5692
            ],
            [
              32.4272,
              118.5606
            ],
            [
              32.4034,
              118.5802
            ],
            [
              32.3627,
              118.5838
            ],
            [
              32.3297,
              118.5997
            ],
            [
              32.3308,
              118.6065
            ],
            [
              32.247,
              118.612
            ],
            [
              32.2273,
              118.6166
            ],
            [
              32.2098,
              118.6333
            ],
            [
              32.1977,
              118.5736
            ],
            [
              32.2052,
              118.5657
            ],
            [
              32.199,
              118.5553
            ],
            [
              32.1961,
              118.5019
            ],
            [
              32.1642,
              118.4827
            ],
            [
              32.1252,
              118.4937
            ],
            [
              32.1233,
              118.4682
            ],
            [
              32.1078,
              118.4589
            ],
            [
              32.0831,
              118.3881
            ],
            [
              32.0352,
              118.3808
            ],
            [
              32.0236,
              118.3909
            ],
            [
              31.9654,
              118.3614
            ],
            [
              31.937,
              118.3645
            ],
            [
              31.9227,
              118.3772
            ],
            [
              31.9149,
              118.4039
            ],
            [
              31.8962,
              118.4107
            ],
            [
              31.896,
              118.4374
            ],
            [
              31.8527,
              118.4625
            ],
            [
              31.8431,
              118.4883
            ],
            [
              31.8466,
              118.5021
            ],
            [
              31.8294,
              118.5069
            ],
            [
              31.8111,
              118.4857
            ],
            [
              31.7958,
              118.4814
            ],
            [
              31.7583,
              118.535
            ],
            [
              31.7434,
              118.5289
            ],
            [
              31.7377,
              118.5563
            ],
            [
              31.7604,
              118.5955
            ],
            [
              31.7673,
              118.6242
            ],
            [
              31.7399,
              118.6535
            ],
            [
              31.733,
              118.6724
            ],
            [
              31.7099,
              118.6874
            ],
            [
              31.6798,
              118.6426
            ],
            [
              31.6482,
              118.6499
            ],
            [
              31.6366,
              118.7218
            ],
            [
              31.6819,
              118.747
            ],
            [
              31.6856,
              118.7696
            ],
            [
              31.6716,
              118.79
            ],
            [
              31.657,
              118.7809
            ],
            [
              31.6265,
              118.7959
            ],
            [
              31.624,
              118.805
            ],
            [
              31.6366,
              118.8287
            ],
            [
              31.6207,
              118.8638
            ],
            [
              31.5802,
              118.8744
            ],
            [
              31.549,
              118.8688
            ],
            [
              31.5194,
              118.8845
            ],
            [
              31.4374,
              118.8713
            ],
            [
              31.41,
              118.8522
            ],
            [
              31.3852,
              118.8185
            ],
            [
              31.3745,
              118.777
            ],
            [
              31.3594,
              118.7633
            ],
            [
              31.3669,
              118.7424
            ],
            [
              31.3277,
              118.7138
            ],
            [
              31.3051,
              118.7119
            ],
            [
              31.2998,
              118.7027
            ],
            [
              31.2823,
              118.7209
            ],
            [
              31.2794,
              118.7553
            ],
            [
              31.2323,
              118.784
            ],
            [
              31.2395,
              118.8103
            ],
            [
              31.2347,
              118.8301
            ],
            [
              31.2411,
              118.8745
            ],
            [
              31.23,
              118.8942
            ],
            [
              31.244,
              118.9296
            ],
            [
              31.2338,
              118.9884
            ],
            [
              31.2461,
              119.0189
            ],
            [
              31.2376,
              119.0426
            ],
            [
              31.2424,
              119.0598
            ],
            [
              31.2356,
              119.0851
            ],
            [
              31.2576,
              119.1071
            ],
            [
              31.2708,
              119.1369
            ],
            [
              31.2924,
              119.1489
            ],
            [
              31.2855,
              119.168
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "由「南直隶十四府（今江苏、安徽、上海全境）」缩为应天府一府。《客座赘语》卷一三条材料（「方言」「辨讹」「父母稱謂」）所记全部限于南京城内，最远不过上元、江宁两县。几何取历史政区边界图层 Y1500 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "ming-shandong",
          "kind": "region",
          "name": "山东布政使司",
          "original": "山東布政使司",
          "dialectName": "齐鲁方言",
          "dialectNameBasis": "顾起元《客座赘语》卷一以「齊人」标方音差别",
          "coordinates": [
            [
              35.0157,
              118.8544
            ],
            [
              34.7642,
              118.7164
            ],
            [
              34.7291,
              118.7685
            ],
            [
              34.5662,
              118.4645
            ],
            [
              34.4379,
              118.4001
            ],
            [
              34.4092,
              118.2612
            ],
            [
              34.4897,
              118.1298
            ],
            [
              34.5506,
              118.1683
            ],
            [
              34.5595,
              118.0753
            ],
            [
              34.6515,
              118.0929
            ],
            [
              34.6787,
              117.9473
            ],
            [
              34.6512,
              117.8047
            ],
            [
              34.5221,
              117.7957
            ],
            [
              34.4014,
              117.4648
            ],
            [
              34.489,
              117.4798
            ],
            [
              34.6022,
              117.3642
            ],
            [
              34.5659,
              117.2748
            ],
            [
              34.7592,
              117.1385
            ],
            [
              34.8287,
              117.1789
            ],
            [
              34.9422,
              117.0879
            ],
            [
              34.8765,
              116.9619
            ],
            [
              34.944,
              116.7798
            ],
            [
              34.9024,
              116.4459
            ],
            [
              34.6408,
              116.369
            ],
            [
              34.5526,
              116.233
            ],
            [
              34.6269,
              115.9199
            ],
            [
              34.5471,
              115.7136
            ],
            [
              34.5882,
              115.5085
            ],
            [
              34.7962,
              115.4253
            ],
            [
              34.8512,
              115.2466
            ],
            [
              35.0018,
              115.1262
            ],
            [
              35.0651,
              115.2469
            ],
            [
              35.1341,
              115.2223
            ],
            [
              35.1126,
              115.4357
            ],
            [
              35.1849,
              115.4168
            ],
            [
              35.1868,
              115.2634
            ],
            [
              35.4487,
              115.2232
            ],
            [
              35.4923,
              115.3456
            ],
            [
              35.9663,
              115.3488
            ],
            [
              36.1193,
              115.4815
            ],
            [
              36.465,
              115.3021
            ],
            [
              36.4929,
              115.1134
            ],
            [
              36.6321,
              115.2145
            ],
            [
              36.7821,
              115.0747
            ],
            [
              36.9095,
              115.0703
            ],
            [
              36.7727,
              115.2865
            ],
            [
              36.8691,
              115.3208
            ],
            [
              36.9199,
              115.4563
            ],
            [
              36.9249,
              115.763
            ],
            [
              37.0563,
              115.85
            ],
            [
              37.141,
              115.7644
            ],
            [
              37.3178,
              115.7759
            ],
            [
              37.36,
              116.2397
            ],
            [
              37.4748,
              116.2016
            ],
            [
              37.6841,
              116.383
            ],
            [
              37.4646,
              116.4515
            ],
            [
              37.5825,
              116.6924
            ],
            [
              37.6068,
              116.9947
            ],
            [
              37.8388,
              116.9409
            ],
            [
              37.8554,
              117.3165
            ],
            [
              37.6487,
              117.3579
            ],
            [
              37.6526,
              117.4777
            ],
            [
              37.8395,
              117.601
            ],
            [
              37.9316,
              117.5234
            ],
            [
              38.1527,
              117.5361
            ],
            [
              38.1356,
              117.657
            ],
            [
              38.2357,
              117.7765
            ],
            [
              38.1053,
              117.7233
            ],
            [
              38.213,
              117.8408
            ],
            [
              38.1242,
              117.8432
            ],
            [
              38.16,
              117.8892
            ],
            [
              38.1498,
              117.9113
            ],
            [
              38.1087,
              117.8607
            ],
            [
              38.1226,
              117.9857
            ],
            [
              38.0643,
              117.8825
            ],
            [
              38.0739,
              118.0304
            ],
            [
              37.8437,
              118.0083
            ],
            [
              37.9673,
              118.0773
            ],
            [
              37.9586,
              118.1736
            ],
            [
              38.0992,
              118.2032
            ],
            [
              38.0145,
              118.2796
            ],
            [
              38.1128,
              118.4675
            ],
            [
              38.0196,
              118.4383
            ],
            [
              37.972,
              118.5356
            ],
            [
              38.1538,
              118.7919
            ],
            [
              37.9832,
              118.8241
            ],
            [
              38.0758,
              118.942
            ],
            [
              37.8932,
              118.9942
            ],
            [
              37.8029,
              118.8783
            ],
            [
              37.7157,
              119.0643
            ],
            [
              37.7032,
              118.9808
            ],
            [
              37.4403,
              118.9312
            ],
            [
              37.3279,
              118.7801
            ],
            [
              37.3355,
              118.925
            ],
            [
              37.2778,
              118.8126
            ],
            [
              37.2585,
              119.0133
            ],
            [
              37.1927,
              118.9888
            ],
            [
              37.0832,
              119.3282
            ],
            [
              37.1079,
              119.733
            ],
            [
              37.2652,
              119.9063
            ],
            [
              37.3607,
              119.8467
            ],
            [
              37.5936,
              120.3044
            ],
            [
              37.6636,
              120.3182
            ],
            [
              37.6849,
              120.2192
            ],
            [
              37.8331,
              120.7409
            ],
            [
              37.8212,
              120.9325
            ],
            [
              37.5449,
              121.2854
            ],
            [
              37.6243,
              121.3824
            ],
            [
              37.5524,
              121.3738
            ],
            [
              37.4276,
              121.5562
            ],
            [
              37.433,
              121.9914
            ],
            [
              37.4851,
              121.9621
            ],
            [
              37.564,
              122.1176
            ],
            [
              37.4238,
              122.1575
            ],
            [
              37.4088,
              122.6985
            ],
            [
              37.3316,
              122.544
            ],
            [
              37.1974,
              122.6206
            ],
            [
              37.1434,
              122.4511
            ],
            [
              37.0294,
              122.3808
            ],
            [
              37.0434,
              122.57
            ],
            [
              36.9446,
              122.5197
            ],
            [
              36.94,
              122.3907
            ],
            [
              36.8777,
              122.4351
            ],
            [
              36.8336,
              122.3445
            ],
            [
              36.8506,
              122.1822
            ],
            [
              36.9073,
              122.2773
            ],
            [
              36.9438,
              122.1439
            ],
            [
              37.0404,
              122.2196
            ],
            [
              36.8979,
              122.0352
            ],
            [
              37.0238,
              121.944
            ],
            [
              36.9389,
              121.9463
            ],
            [
              36.8368,
              121.6329
            ],
            [
              36.7328,
              121.6326
            ],
            [
              36.7742,
              121.4789
            ],
            [
              36.8514,
              121.6134
            ],
            [
              36.8045,
              121.4946
            ],
            [
              36.8686,
              121.4525
            ],
            [
              36.7661,
              121.473
            ],
            [
              36.704,
              121.3771
            ],
            [
              36.7141,
              121.1731
            ],
            [
              36.5849,
              121.0247
            ],
            [
              36.6661,
              120.8982
            ],
            [
              36.6326,
              120.7839
            ],
            [
              36.5452,
              120.7668
            ],
            [
              36.6107,
              120.8463
            ],
            [
              36.5431,
              120.9768
            ],
            [
              36.3715,
              120.8799
            ],
            [
              36.4878,
              120.809
            ],
            [
              36.4505,
              120.7026
            ],
            [
              36.332,
              120.7285
            ],
            [
              36.3212,
              120.6415
            ],
            [
              36.1312,
              120.7052
            ],
            [
              36.0528,
              120.2908
            ],
            [
              36.1725,
              120.3722
            ],
            [
              36.2867,
              120.3275
            ],
            [
              36.1853,
              120.3054
            ],
            [
              36.2334,
              120.0954
            ],
            [
              35.9792,
              120.1714
            ],
            [
              36.0165,
              120.287
            ],
            [
              35.971,
              120.2946
            ],
            [
              35.8866,
              120.0435
            ],
            [
              35.7265,
              120.0119
            ],
            [
              35.7632,
              119.9133
            ],
            [
              35.6152,
              119.8694
            ],
            [
              35.6755,
              119.8276
            ],
            [
              35.5899,
              119.7643
            ],
            [
              35.6702,
              119.7362
            ],
            [
              35.6101,
              119.6186
            ],
            [
              35.5824,
              119.6441
            ],
            [
              35.3878,
              119.56
            ],
            [
              35.3056,
              119.3981
            ],
            [
              35.0947,
              119.3474
            ],
            [
              35.1188,
              119.192
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingqing-kezuo-1"
          ],
          "basis": "范围为山东布政使司六府（济南、兖州、东昌、青州、登州、莱州）。原依据《问奇集》「齐鲁」未能核实，已删去，改以《客座赘语》卷一「父母稱謂」条「齊人曰阿㜷……又曰嬭」为据。几何取历史政区边界图层 Y1500 府州切片所列 6 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "ming-shanxi",
          "kind": "region",
          "name": "山西布政使司",
          "original": "山西布政使司",
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "name": "浙江布政使司·杭州府",
          "original": "浙江布政使司·杭州府",
          "dialectName": "杭音",
          "dialectNameBasis": "郎瑛《七修类稿》卷二十六立「杭音」条",
          "coordinates": [
            [
              30.1625,
              118.8473
            ],
            [
              30.1538,
              118.8581
            ],
            [
              30.1636,
              118.8877
            ],
            [
              30.1556,
              118.8925
            ],
            [
              30.1398,
              118.8946
            ],
            [
              30.1081,
              118.866
            ],
            [
              30.0177,
              118.8995
            ],
            [
              30.0128,
              118.9236
            ],
            [
              30.0271,
              118.9579
            ],
            [
              30.0207,
              118.9915
            ],
            [
              30.0328,
              119.0194
            ],
            [
              30.0071,
              119.0383
            ],
            [
              30.0155,
              119.0772
            ],
            [
              30.0121,
              119.1029
            ],
            [
              29.9791,
              119.1105
            ],
            [
              29.9543,
              119.2384
            ],
            [
              29.945,
              119.2444
            ],
            [
              29.9535,
              119.2519
            ],
            [
              29.9994,
              119.2435
            ],
            [
              30.0101,
              119.2817
            ],
            [
              30.0006,
              119.3083
            ],
            [
              30.0094,
              119.3395
            ],
            [
              29.993,
              119.3764
            ],
            [
              29.9897,
              119.4092
            ],
            [
              29.995,
              119.4179
            ],
            [
              29.9769,
              119.4063
            ],
            [
              29.9701,
              119.4294
            ],
            [
              29.9877,
              119.4739
            ],
            [
              30.0411,
              119.4952
            ],
            [
              30.0466,
              119.516
            ],
            [
              30.0308,
              119.5582
            ],
            [
              30.0392,
              119.562
            ],
            [
              30.0195,
              119.589
            ],
            [
              30.0304,
              119.6063
            ],
            [
              30.0144,
              119.6143
            ],
            [
              29.9496,
              119.6117
            ],
            [
              29.9247,
              119.6321
            ],
            [
              29.9294,
              119.6564
            ],
            [
              29.9227,
              119.673
            ],
            [
              29.8963,
              119.6764
            ],
            [
              29.8778,
              119.693
            ],
            [
              29.8682,
              119.7235
            ],
            [
              29.8767,
              119.8178
            ],
            [
              29.8411,
              119.8482
            ],
            [
              29.844,
              119.8784
            ],
            [
              29.8053,
              119.8759
            ],
            [
              29.7941,
              119.8549
            ],
            [
              29.7693,
              119.8628
            ],
            [
              29.7661,
              119.8994
            ],
            [
              29.7472,
              119.9242
            ],
            [
              29.7607,
              119.9408
            ],
            [
              29.758,
              119.9523
            ],
            [
              29.7656,
              119.9708
            ],
            [
              29.7545,
              120.0004
            ],
            [
              29.7716,
              120.0231
            ],
            [
              29.8337,
              120.0284
            ],
            [
              29.8189,
              120.0919
            ],
            [
              29.8324,
              120.0991
            ],
            [
              29.8444,
              120.1001
            ],
            [
              29.8775,
              120.0736
            ],
            [
              29.8924,
              120.074
            ],
            [
              29.9448,
              120.1036
            ],
            [
              29.9745,
              120.1006
            ],
            [
              30.0078,
              120.127
            ],
            [
              30.0854,
              120.1276
            ],
            [
              30.1103,
              120.1752
            ],
            [
              30.1582,
              120.1209
            ],
            [
              30.181,
              120.1151
            ],
            [
              30.1931,
              120.1252
            ],
            [
              30.2176,
              120.1873
            ],
            [
              30.2517,
              120.2245
            ],
            [
              30.2792,
              120.2773
            ],
            [
              30.2779,
              120.308
            ],
            [
              30.2913,
              120.3393
            ],
            [
              30.3349,
              120.3916
            ],
            [
              30.3729,
              120.403
            ],
            [
              30.3916,
              120.5531
            ],
            [
              30.3867,
              120.6529
            ],
            [
              30.4004,
              120.6645
            ],
            [
              30.3845,
              120.7222
            ],
            [
              30.349,
              120.7561
            ],
            [
              30.3482,
              120.7835
            ],
            [
              30.3331,
              120.788
            ],
            [
              30.343,
              120.7937
            ],
            [
              30.3567,
              120.822
            ],
            [
              30.3508,
              120.8327
            ],
            [
              30.3609,
              120.8346
            ],
            [
              30.3829,
              120.8125
            ],
            [
              30.4197,
              120.8173
            ],
            [
              30.4537,
              120.7931
            ],
            [
              30.5043,
              120.7844
            ],
            [
              30.5073,
              120.7591
            ],
            [
              30.5268,
              120.7339
            ],
            [
              30.5362,
              120.6657
            ],
            [
              30.5527,
              120.6562
            ],
            [
              30.5341,
              120.6434
            ],
            [
              30.5223,
              120.5786
            ],
            [
              30.4882,
              120.5577
            ],
            [
              30.4838,
              120.518
            ],
            [
              30.5026,
              120.4686
            ],
            [
              30.4988,
              120.4256
            ],
            [
              30.481,
              120.4186
            ],
            [
              30.4961,
              120.3816
            ],
            [
              30.4795,
              120.3631
            ],
            [
              30.4749,
              120.3287
            ],
            [
              30.4792,
              120.3195
            ],
            [
              30.5063,
              120.3186
            ],
            [
              30.5142,
              120.3069
            ],
            [
              30.5068,
              120.2677
            ],
            [
              30.5073,
              120.21
            ],
            [
              30.5274,
              120.1938
            ],
            [
              30.4905,
              120.1913
            ],
            [
              30.4762,
              120.177
            ],
            [
              30.474,
              120.1539
            ],
            [
              30.4917,
              120.091
            ],
            [
              30.4932,
              120.0588
            ],
            [
              30.4609,
              120.0486
            ],
            [
              30.4472,
              120.0566
            ],
            [
              30.4459,
              120.0665
            ],
            [
              30.4326,
              120.0605
            ],
            [
              30.4354,
              120.0139
            ],
            [
              30.4453,
              119.9828
            ],
            [
              30.4345,
              119.9627
            ],
            [
              30.4582,
              119.9258
            ],
            [
              30.4596,
              119.8797
            ],
            [
              30.4953,
              119.8544
            ],
            [
              30.5102,
              119.8184
            ],
            [
              30.5103,
              119.8001
            ],
            [
              30.5401,
              119.7862
            ],
            [
              30.556,
              119.7168
            ],
            [
              30.5535,
              119.7082
            ],
            [
              30.5415,
              119.705
            ],
            [
              30.4398,
              119.6995
            ],
            [
              30.4105,
              119.6813
            ],
            [
              30.4016,
              119.6653
            ],
            [
              30.4012,
              119.6409
            ],
            [
              30.413,
              119.6289
            ],
            [
              30.4511,
              119.6461
            ],
            [
              30.4319,
              119.6199
            ],
            [
              30.4276,
              119.6009
            ],
            [
              30.4471,
              119.555
            ],
            [
              30.4095,
              119.5243
            ],
            [
              30.4182,
              119.4525
            ],
            [
              30.3892,
              119.4315
            ],
            [
              30.3557,
              119.3642
            ],
            [
              30.3571,
              119.3483
            ],
            [
              30.376,
              119.3232
            ],
            [
              30.3487,
              119.2836
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3117,
              119.1208
            ],
            [
              30.3294,
              119.0856
            ],
            [
              30.3082,
              119.0535
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.331,
              119.0032
            ],
            [
              30.3537,
              118.9781
            ],
            [
              30.363,
              118.9445
            ],
            [
              30.3167,
              118.8795
            ],
            [
              30.2858,
              118.8755
            ],
            [
              30.2626,
              118.8879
            ],
            [
              30.2344,
              118.8902
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.1911,
              118.9
            ]
          ],
          "precision": "政区代理示意",
          "date": "明",
          "sources": [
            "mingqing-qixiu-26"
          ],
          "basis": "由「浙江布政使司十一府（今浙江省全境）」缩为杭州府一府，dialectName 由「吴音」改为文献原词「杭音」。几何取历史政区边界图层 Y1500 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "ming-jiangxi",
          "kind": "region",
          "name": "江西布政使司",
          "original": "江西布政使司",
          "dialectName": "",
          "dialectNameBasis": "原 dialectNameBasis 自述为「推断」，本次未找到可核的明代江西方言材料，暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原拟名出自张位《问奇集》八地乡音（转引，本次未核到原文），暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原 dialectNameBasis 自述为「推断」，本次未找到可核的明代广西方言材料，暂留政区代理待考",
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
          "dialectName": "",
          "dialectNameBasis": "原 dialectNameBasis 自述为「推断」，本次未找到可核的明代云贵方言材料，暂留政区代理待考",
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
          "name": "直隶·顺天府（京师）",
          "original": "直隸·順天府（京師）",
          "dialectName": "京语",
          "dialectNameBasis": "《清稗类钞》上海、苏州方言条以「京语」称北京话",
          "coordinates": [
            [
              39.8171,
              115.33
            ],
            [
              39.9105,
              115.4005
            ],
            [
              40.0263,
              115.4412
            ],
            [
              40.0979,
              115.5503
            ],
            [
              40.0945,
              115.5867
            ],
            [
              40.1159,
              115.5984
            ],
            [
              40.1169,
              115.6198
            ],
            [
              40.183,
              115.6302
            ],
            [
              40.1884,
              115.6993
            ],
            [
              40.1659,
              115.7534
            ],
            [
              40.1954,
              115.7856
            ],
            [
              40.2569,
              115.7997
            ],
            [
              40.2454,
              115.895
            ],
            [
              40.2628,
              115.9449
            ],
            [
              40.2457,
              116.1248
            ],
            [
              40.3598,
              116.1449
            ],
            [
              40.3741,
              116.2405
            ],
            [
              40.4045,
              116.2616
            ],
            [
              40.4184,
              116.3631
            ],
            [
              40.4529,
              116.4082
            ],
            [
              40.4579,
              116.5011
            ],
            [
              40.4219,
              116.6231
            ],
            [
              40.4583,
              116.7243
            ],
            [
              40.498,
              116.7404
            ],
            [
              40.5302,
              116.7976
            ],
            [
              40.6133,
              116.8357
            ],
            [
              40.6444,
              116.8251
            ],
            [
              40.6487,
              116.8582
            ],
            [
              40.7275,
              116.9175
            ],
            [
              40.7018,
              116.9372
            ],
            [
              40.6761,
              117.0007
            ],
            [
              40.6691,
              117.0776
            ],
            [
              40.7019,
              117.1411
            ],
            [
              40.654,
              117.3064
            ],
            [
              40.6793,
              117.3969
            ],
            [
              40.6709,
              117.4887
            ],
            [
              40.6368,
              117.4957
            ],
            [
              40.652,
              117.439
            ],
            [
              40.627,
              117.4212
            ],
            [
              40.5781,
              117.4382
            ],
            [
              40.5649,
              117.3743
            ],
            [
              40.5774,
              117.3002
            ],
            [
              40.5465,
              117.2358
            ],
            [
              40.5145,
              117.2471
            ],
            [
              40.5058,
              117.1998
            ],
            [
              40.4362,
              117.2302
            ],
            [
              40.3768,
              117.2168
            ],
            [
              40.3477,
              117.2389
            ],
            [
              40.3281,
              117.2015
            ],
            [
              40.2663,
              117.2045
            ],
            [
              40.242,
              117.2566
            ],
            [
              40.2636,
              117.3202
            ],
            [
              40.227,
              117.3643
            ],
            [
              40.2418,
              117.4565
            ],
            [
              40.13,
              117.644
            ],
            [
              40.0795,
              117.6475
            ],
            [
              40.0193,
              117.6248
            ],
            [
              39.9879,
              117.6035
            ],
            [
              39.9865,
              117.5463
            ],
            [
              39.9298,
              117.5217
            ],
            [
              39.8835,
              117.5147
            ],
            [
              39.8172,
              117.5571
            ],
            [
              39.7727,
              117.5491
            ],
            [
              39.7462,
              117.5938
            ],
            [
              39.7253,
              117.5791
            ],
            [
              39.6989,
              117.6485
            ],
            [
              39.6659,
              117.6667
            ],
            [
              39.6398,
              117.6655
            ],
            [
              39.6004,
              117.6188
            ],
            [
              39.5919,
              117.6504
            ],
            [
              39.5756,
              117.6498
            ],
            [
              39.5854,
              117.6829
            ],
            [
              39.5701,
              117.7074
            ],
            [
              39.5771,
              117.7416
            ],
            [
              39.5436,
              117.7294
            ],
            [
              39.5373,
              117.7552
            ],
            [
              39.5924,
              117.8296
            ],
            [
              39.598,
              117.876
            ],
            [
              39.5762,
              117.9334
            ],
            [
              39.4485,
              117.8697
            ],
            [
              39.3281,
              117.8757
            ],
            [
              39.3235,
              117.9298
            ],
            [
              39.3015,
              117.9525
            ],
            [
              39.2162,
              117.9388
            ],
            [
              39.1773,
              117.827
            ],
            [
              39.1145,
              117.7611
            ],
            [
              39.1056,
              117.7252
            ],
            [
              39.0565,
              117.7439
            ],
            [
              39.0205,
              117.7332
            ],
            [
              39.0075,
              117.7636
            ],
            [
              38.9856,
              117.7709
            ],
            [
              39.0057,
              117.7031
            ],
            [
              38.9891,
              117.6772
            ],
            [
              39.0116,
              117.6681
            ],
            [
              39.0225,
              117.6218
            ],
            [
              38.9866,
              117.5879
            ],
            [
              39.0045,
              117.5689
            ],
            [
              39.018,
              117.4681
            ],
            [
              39.0879,
              117.4414
            ],
            [
              39.1574,
              117.3814
            ],
            [
              39.2505,
              117.3525
            ],
            [
              39.2877,
              117.3004
            ],
            [
              39.3336,
              117.3099
            ],
            [
              39.3578,
              117.234
            ],
            [
              39.3063,
              117.1575
            ],
            [
              39.3095,
              117.0891
            ],
            [
              39.2833,
              117.0047
            ],
            [
              39.1891,
              116.9481
            ],
            [
              39.1486,
              116.9512
            ],
            [
              39.1367,
              116.9308
            ],
            [
              39.1594,
              116.9188
            ],
            [
              39.1649,
              116.865
            ],
            [
              39.129,
              116.8511
            ],
            [
              39.0747,
              116.86
            ],
            [
              39.0504,
              116.8145
            ],
            [
              38.9747,
              116.7594
            ],
            [
              38.9225,
              116.7506
            ],
            [
              38.8649,
              116.7662
            ],
            [
              38.6995,
              116.7388
            ],
            [
              38.6635,
              116.7688
            ],
            [
              38.6443,
              116.7658
            ],
            [
              38.6144,
              116.6842
            ],
            [
              38.4779,
              116.5883
            ],
            [
              38.5734,
              116.5684
            ],
            [
              38.6239,
              116.5132
            ],
            [
              38.6622,
              116.5001
            ],
            [
              38.7114,
              116.4985
            ],
            [
              38.7552,
              116.5382
            ],
            [
              38.7744,
              116.5044
            ],
            [
              38.7758,
              116.4223
            ],
            [
              38.806,
              116.3327
            ],
            [
              38.8546,
              116.3548
            ],
            [
              38.9219,
              116.3506
            ],
            [
              38.9877,
              116.3087
            ],
            [
              39.0116,
              116.2659
            ],
            [
              39.0358,
              116.3122
            ],
            [
              39.064,
              116.3213
            ],
            [
              39.1372,
              116.2569
            ],
            [
              39.1563,
              116.2057
            ],
            [
              39.1993,
              116.2039
            ],
            [
              39.2214,
              116.1804
            ],
            [
              39.2623,
              116.1989
            ],
            [
              39.3502,
              116.1926
            ],
            [
              39.3809,
              115.8332
            ],
            [
              39.4417,
              115.7621
            ],
            [
              39.5118,
              115.7505
            ],
            [
              39.5513,
              115.7253
            ],
            [
              39.5662,
              115.692
            ],
            [
              39.6301,
              115.6598
            ],
            [
              39.6245,
              115.6435
            ],
            [
              39.6537,
              115.6139
            ],
            [
              39.6361,
              115.5972
            ],
            [
              39.6483,
              115.5795
            ],
            [
              39.6408,
              115.548
            ],
            [
              39.6629,
              115.5261
            ],
            [
              39.6618,
              115.4858
            ],
            [
              39.7474,
              115.4809
            ],
            [
              39.7562,
              115.4316
            ],
            [
              39.7981,
              115.396
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046",
            "mingqing-minxiaoji"
          ],
          "basis": "由「直隶十府＋六直隶州（今河北、北京、天津全境）」缩为顺天府一府。几何取历史政区边界图层 Y1820 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-jiangsu",
          "kind": "region",
          "name": "江苏·苏松（苏州府、松江府、太仓州）",
          "original": "江蘇·蘇松（蘇州府、松江府、太倉州）",
          "dialectName": "吴音",
          "dialectNameBasis": "《清稗类钞》「松江土音」条：「大率均為吳音而微別耳」",
          "coordinates": [
            [
              31.313,
              121.6816
            ],
            [
              31.2749,
              121.7144
            ],
            [
              31.2726,
              121.7251
            ],
            [
              31.1809,
              121.7879
            ],
            [
              31.0492,
              121.8532
            ],
            [
              30.9635,
              121.8675
            ],
            [
              30.9071,
              121.8653
            ],
            [
              30.8814,
              121.8547
            ],
            [
              30.8669,
              121.8299
            ],
            [
              30.8604,
              121.7962
            ],
            [
              30.8617,
              121.5924
            ],
            [
              30.8393,
              121.5248
            ],
            [
              30.8157,
              121.4857
            ],
            [
              30.808,
              121.4636
            ],
            [
              30.8123,
              121.4538
            ],
            [
              30.7656,
              121.395
            ],
            [
              30.7276,
              121.3631
            ],
            [
              30.7094,
              121.3238
            ],
            [
              30.7014,
              121.2681
            ],
            [
              30.7338,
              121.264
            ],
            [
              30.7556,
              121.2346
            ],
            [
              30.781,
              121.2223
            ],
            [
              30.7835,
              121.202
            ],
            [
              30.7746,
              121.1725
            ],
            [
              30.7838,
              121.119
            ],
            [
              30.8044,
              121.1177
            ],
            [
              30.8291,
              121.1326
            ],
            [
              30.8526,
              121.115
            ],
            [
              30.8492,
              121.0619
            ],
            [
              30.826,
              121.0368
            ],
            [
              30.838,
              121.009
            ],
            [
              30.8263,
              120.9852
            ],
            [
              30.8385,
              120.9866
            ],
            [
              30.863,
              121.0094
            ],
            [
              30.8906,
              121.0123
            ],
            [
              30.8951,
              120.9819
            ],
            [
              30.9082,
              120.99
            ],
            [
              30.9609,
              120.9857
            ],
            [
              31.0013,
              120.9954
            ],
            [
              31.0258,
              120.958
            ],
            [
              31.0142,
              120.8997
            ],
            [
              30.9839,
              120.8395
            ],
            [
              31.008,
              120.8216
            ],
            [
              31.0091,
              120.8047
            ],
            [
              30.9966,
              120.7678
            ],
            [
              30.9804,
              120.7623
            ],
            [
              30.9654,
              120.7397
            ],
            [
              30.9727,
              120.702
            ],
            [
              30.9542,
              120.683
            ],
            [
              30.936,
              120.7038
            ],
            [
              30.9005,
              120.7057
            ],
            [
              30.8812,
              120.672
            ],
            [
              30.8534,
              120.6465
            ],
            [
              30.8589,
              120.5819
            ],
            [
              30.7585,
              120.498
            ],
            [
              30.7683,
              120.4807
            ],
            [
              30.7959,
              120.4705
            ],
            [
              30.8164,
              120.4487
            ],
            [
              30.8411,
              120.4539
            ],
            [
              30.8571,
              120.4364
            ],
            [
              30.8739,
              120.4442
            ],
            [
              30.9278,
              120.4196
            ],
            [
              30.9215,
              120.4082
            ],
            [
              30.8926,
              120.4083
            ],
            [
              30.8874,
              120.351
            ],
            [
              30.9602,
              120.3632
            ],
            [
              30.9963,
              120.2783
            ],
            [
              31.0171,
              120.1747
            ],
            [
              31.0491,
              120.0719
            ],
            [
              31.092,
              120.0258
            ],
            [
              31.1618,
              119.9859
            ],
            [
              31.2201,
              119.9946
            ],
            [
              31.2252,
              120.0029
            ],
            [
              31.2595,
              120.0866
            ],
            [
              31.2973,
              120.1529
            ],
            [
              31.3462,
              120.2187
            ],
            [
              31.3852,
              120.2981
            ],
            [
              31.4066,
              120.383
            ],
            [
              31.4323,
              120.4225
            ],
            [
              31.4456,
              120.497
            ],
            [
              31.4696,
              120.5346
            ],
            [
              31.5066,
              120.5505
            ],
            [
              31.5241,
              120.583
            ],
            [
              31.5226,
              120.5949
            ],
            [
              31.5464,
              120.6001
            ],
            [
              31.5575,
              120.5892
            ],
            [
              31.584,
              120.5852
            ],
            [
              31.5711,
              120.5514
            ],
            [
              31.5907,
              120.538
            ],
            [
              31.6032,
              120.5423
            ],
            [
              31.6025,
              120.5568
            ],
            [
              31.6162,
              120.5697
            ],
            [
              31.6242,
              120.5932
            ],
            [
              31.6499,
              120.5919
            ],
            [
              31.6589,
              120.561
            ],
            [
              31.6762,
              120.5568
            ],
            [
              31.6861,
              120.558
            ],
            [
              31.7068,
              120.5932
            ],
            [
              31.7242,
              120.5767
            ],
            [
              31.7566,
              120.5912
            ],
            [
              31.7804,
              120.5861
            ],
            [
              31.8137,
              120.5604
            ],
            [
              31.8363,
              120.5576
            ],
            [
              31.9502,
              120.5653
            ],
            [
              32.003,
              120.5582
            ],
            [
              31.981,
              120.5922
            ],
            [
              31.9476,
              120.6063
            ],
            [
              31.9004,
              120.654
            ],
            [
              31.8858,
              120.692
            ],
            [
              31.8408,
              120.7353
            ],
            [
              31.821,
              120.7708
            ],
            [
              31.8268,
              120.7973
            ],
            [
              31.8045,
              120.8456
            ],
            [
              31.804,
              120.9189
            ],
            [
              31.7881,
              120.9748
            ],
            [
              31.7597,
              120.974
            ],
            [
              31.7605,
              120.9968
            ],
            [
              31.7366,
              121.0388
            ],
            [
              31.7251,
              121.0816
            ],
            [
              31.6868,
              121.1347
            ],
            [
              31.6761,
              121.1642
            ],
            [
              31.6489,
              121.1922
            ],
            [
              31.6248,
              121.2323
            ],
            [
              31.574,
              121.2732
            ],
            [
              31.5162,
              121.3046
            ],
            [
              31.4975,
              121.3534
            ],
            [
              31.4812,
              121.3703
            ],
            [
              31.4591,
              121.4338
            ],
            [
              31.4291,
              121.4601
            ],
            [
              31.4078,
              121.5
            ],
            [
              31.3918,
              121.5075
            ],
            [
              31.3717,
              121.5814
            ],
            [
              31.3144,
              121.668
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046",
            "xianqing-xiyong-4"
          ],
          "basis": "由「江苏八府＋四直隶州（今江苏、上海全境）」缩为苏州府、松江府、太仓州三单元。常州府未并入：李渔《闲情偶寄》两条旁证不是吴音边界的陈述，计入即凑数，留待办。几何取历史政区边界图层 Y1820 府州切片所列 3 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-shandong",
          "kind": "region",
          "name": "山东",
          "original": "山東",
          "dialectName": "",
          "dialectNameBasis": "本次未找到可核的清代方言材料，暂留政区代理待考：原拟名「北方话（齐鲁）」出自《清稗类钞》「上海語言分五類」条「四、北方話。京、津、山、陝富商大賈及優伶一派所流衍者」，「山」指山东还是山西无法确定；且「北方话」是现代方言学标签，贴到清代山东属时代错置",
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
          "dialectNameBasis": "《清稗类钞》立「河南言語減縮」条",
          "coordinates": [
            [
              32.4222,
              113.7107
            ],
            [
              32.275,
              113.4175
            ],
            [
              32.4295,
              113.2066
            ],
            [
              32.3798,
              113.1345
            ],
            [
              32.4268,
              113.0203
            ],
            [
              32.3744,
              112.9824
            ],
            [
              32.4001,
              112.865
            ],
            [
              32.345,
              112.75
            ],
            [
              32.4113,
              112.541
            ],
            [
              32.3282,
              112.3182
            ],
            [
              32.6369,
              111.6353
            ],
            [
              32.6033,
              111.5536
            ],
            [
              32.7317,
              111.4167
            ],
            [
              32.7756,
              111.4633
            ],
            [
              32.7623,
              111.41
            ],
            [
              32.9029,
              111.2803
            ],
            [
              32.8904,
              111.2408
            ],
            [
              32.9897,
              111.2639
            ],
            [
              33.0426,
              111.2326
            ],
            [
              33.0441,
              111.1426
            ],
            [
              33.0733,
              111.1873
            ],
            [
              33.1213,
              111.1593
            ],
            [
              33.182,
              111.0884
            ],
            [
              33.1626,
              111.0317
            ],
            [
              33.1943,
              111.051
            ],
            [
              33.2596,
              110.9779
            ],
            [
              33.3409,
              111.0245
            ],
            [
              33.5836,
              110.9979
            ],
            [
              33.6747,
              110.8275
            ],
            [
              33.8018,
              110.7723
            ],
            [
              33.8596,
              110.6032
            ],
            [
              33.902,
              110.5913
            ],
            [
              33.9541,
              110.6714
            ],
            [
              34.0335,
              110.5807
            ],
            [
              34.164,
              110.6393
            ],
            [
              34.2471,
              110.4368
            ],
            [
              34.289,
              110.4228
            ],
            [
              34.3367,
              110.4954
            ],
            [
              34.4151,
              110.4756
            ],
            [
              34.3974,
              110.2873
            ],
            [
              34.443,
              110.2397
            ],
            [
              34.6173,
              110.2927
            ],
            [
              34.5925,
              110.6743
            ],
            [
              34.6564,
              110.7523
            ],
            [
              34.662,
              110.8959
            ],
            [
              34.7336,
              110.9236
            ],
            [
              34.7046,
              110.9605
            ],
            [
              34.8082,
              111.1504
            ],
            [
              34.8487,
              111.5669
            ],
            [
              34.9907,
              111.6677
            ],
            [
              35.078,
              111.915
            ],
            [
              35.2818,
              112.0565
            ],
            [
              35.2169,
              112.3282
            ],
            [
              35.2476,
              112.3929
            ],
            [
              35.2218,
              112.6135
            ],
            [
              35.2675,
              112.6472
            ],
            [
              35.2054,
              112.7615
            ],
            [
              35.2572,
              112.8101
            ],
            [
              35.2499,
              112.9221
            ],
            [
              35.352,
              112.9869
            ],
            [
              35.3341,
              113.1114
            ],
            [
              35.4419,
              113.2031
            ],
            [
              35.4252,
              113.2936
            ],
            [
              35.477,
              113.2947
            ],
            [
              35.5305,
              113.4909
            ],
            [
              35.6477,
              113.5448
            ],
            [
              35.6365,
              113.6189
            ],
            [
              35.8178,
              113.5694
            ],
            [
              35.8309,
              113.6492
            ],
            [
              35.9886,
              113.632
            ],
            [
              36.0,
              113.6934
            ],
            [
              36.1234,
              113.6475
            ],
            [
              36.1372,
              113.6998
            ],
            [
              36.1658,
              113.6512
            ],
            [
              36.3246,
              113.7304
            ],
            [
              36.4233,
              113.7023
            ],
            [
              36.496,
              113.5489
            ],
            [
              36.5627,
              113.5822
            ],
            [
              36.6404,
              113.4728
            ],
            [
              36.7046,
              113.5008
            ],
            [
              36.7074,
              113.459
            ],
            [
              36.7545,
              113.5494
            ],
            [
              36.6626,
              113.6065
            ],
            [
              36.68,
              113.7773
            ],
            [
              36.7724,
              113.8486
            ],
            [
              36.7799,
              113.7697
            ],
            [
              36.9557,
              113.7556
            ],
            [
              37.0148,
              113.8536
            ],
            [
              36.8432,
              114.1109
            ],
            [
              36.8504,
              114.362
            ],
            [
              36.8202,
              114.3845
            ],
            [
              36.5418,
              114.2862
            ],
            [
              36.5633,
              114.0917
            ],
            [
              36.3777,
              113.9031
            ],
            [
              36.2378,
              114.2935
            ],
            [
              36.3946,
              114.5398
            ],
            [
              36.3466,
              114.6977
            ],
            [
              36.2942,
              114.7483
            ],
            [
              36.1439,
              114.7463
            ],
            [
              36.1347,
              114.8959
            ],
            [
              36.0602,
              114.8949
            ],
            [
              35.9782,
              114.9784
            ],
            [
              35.8071,
              114.8966
            ],
            [
              35.825,
              114.6758
            ],
            [
              35.681,
              114.9151
            ],
            [
              35.6152,
              114.8745
            ],
            [
              35.5725,
              114.9578
            ],
            [
              35.3584,
              114.9693
            ],
            [
              35.276,
              114.875
            ],
            [
              35.2884,
              114.5636
            ],
            [
              35.1871,
              114.4873
            ],
            [
              35.1281,
              114.615
            ],
            [
              34.978,
              114.7574
            ],
            [
              35.021,
              114.8588
            ],
            [
              34.9748,
              114.9139
            ],
            [
              35.0109,
              115.109
            ],
            [
              34.9645,
              115.2097
            ],
            [
              34.8548,
              115.2415
            ],
            [
              34.8691,
              115.2932
            ],
            [
              34.7962,
              115.4253
            ],
            [
              34.6735,
              115.44
            ],
            [
              34.5789,
              115.5319
            ],
            [
              34.5546,
              115.785
            ],
            [
              34.6269,
              115.9199
            ],
            [
              34.5803,
              115.9858
            ],
            [
              34.5567,
              116.1912
            ],
            [
              34.4635,
              116.1549
            ],
            [
              34.3833,
              116.2085
            ],
            [
              34.3179,
              116.3583
            ],
            [
              34.2736,
              116.3584
            ],
            [
              34.2793,
              116.5741
            ],
            [
              34.117,
              116.5224
            ],
            [
              33.9638,
              116.6474
            ],
            [
              33.8916,
              116.6363
            ],
            [
              33.9089,
              116.5592
            ],
            [
              33.8543,
              116.4368
            ],
            [
              33.8055,
              116.4306
            ],
            [
              33.7094,
              116.156
            ],
            [
              33.9114,
              115.9755
            ],
            [
              34.0035,
              115.9626
            ],
            [
              34.0342,
              115.8823
            ],
            [
              34.0062,
              115.8449
            ],
            [
              34.0743,
              115.7991
            ],
            [
              34.0672,
              115.6451
            ],
            [
              33.8825,
              115.5421
            ],
            [
              33.872,
              115.6267
            ],
            [
              33.7842,
              115.6107
            ],
            [
              33.7768,
              115.5609
            ],
            [
              33.5867,
              115.6323
            ],
            [
              33.5674,
              115.4359
            ],
            [
              33.504,
              115.3399
            ],
            [
              33.3794,
              115.3089
            ],
            [
              33.3287,
              115.3583
            ],
            [
              33.1375,
              115.2874
            ],
            [
              33.0835,
              115.1124
            ],
            [
              33.1034,
              114.9901
            ],
            [
              33.1571,
              114.9507
            ],
            [
              33.1296,
              114.899
            ],
            [
              33.0215,
              114.9244
            ],
            [
              32.9783,
              114.8797
            ],
            [
              32.8517,
              115.195
            ],
            [
              32.593,
              115.1859
            ],
            [
              32.5874,
              115.2971
            ],
            [
              32.5538,
              115.2977
            ],
            [
              32.5829,
              115.3991
            ],
            [
              32.4048,
              115.5453
            ],
            [
              32.4124,
              115.6551
            ],
            [
              32.4968,
              115.6857
            ],
            [
              32.4904,
              115.8754
            ],
            [
              32.0758,
              115.935
            ],
            [
              31.7521,
              115.8941
            ],
            [
              31.5429,
              115.7255
            ],
            [
              31.2123,
              115.6582
            ],
            [
              31.1472,
              115.5862
            ],
            [
              31.3475,
              115.4339
            ],
            [
              31.3473,
              115.3822
            ],
            [
              31.3986,
              115.3799
            ],
            [
              31.4246,
              115.2156
            ],
            [
              31.5557,
              115.2302
            ],
            [
              31.6055,
              115.157
            ],
            [
              31.5136,
              115.0895
            ],
            [
              31.5244,
              115.0132
            ],
            [
              31.4722,
              115.0002
            ],
            [
              31.4999,
              114.968
            ],
            [
              31.4621,
              114.8303
            ],
            [
              31.5916,
              114.6177
            ],
            [
              31.556,
              114.565
            ],
            [
              31.5801,
              114.4342
            ],
            [
              31.4965,
              114.3058
            ],
            [
              31.5031,
              114.2276
            ],
            [
              31.6319,
              114.3421
            ],
            [
              31.7245,
              114.334
            ],
            [
              31.8535,
              114.1824
            ],
            [
              31.7566,
              113.9807
            ],
            [
              31.8798,
              113.9248
            ],
            [
              31.8532,
              113.837
            ],
            [
              32.099,
              113.7197
            ],
            [
              32.2007,
              113.7784
            ],
            [
              32.2502,
              113.7351
            ],
            [
              32.3675,
              113.7659
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "范围为河南省域（开封、河南、归德、陈州、许州、南阳、汝宁、怀庆、卫辉、彰德、光州、陕州、汝州）；原记录未给出可核引文，本轮补出《清稗类钞》「河南言語減縮」条。几何取历史政区边界图层 Y1820 府州切片所列 13 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-hunan",
          "kind": "region",
          "name": "湖南",
          "original": "湖南",
          "dialectName": "楚音（湖南）",
          "dialectNameBasis": "李渔《闲情偶寄》以「楚」为四方声音各别之地",
          "coordinates": [
            [
              25.2017,
              112.2
            ],
            [
              24.8393,
              112.1493
            ],
            [
              24.7397,
              112.0161
            ],
            [
              24.7854,
              111.7004
            ],
            [
              24.6339,
              111.5201
            ],
            [
              24.6808,
              111.4231
            ],
            [
              25.0155,
              111.4637
            ],
            [
              25.1308,
              111.3899
            ],
            [
              25.1454,
              111.2632
            ],
            [
              24.9224,
              110.9919
            ],
            [
              25.1509,
              110.9863
            ],
            [
              25.4441,
              111.2915
            ],
            [
              25.7156,
              111.2996
            ],
            [
              25.8655,
              111.4869
            ],
            [
              25.8976,
              111.2156
            ],
            [
              26.2637,
              111.2679
            ],
            [
              26.3234,
              110.9927
            ],
            [
              26.3873,
              110.9658
            ],
            [
              26.2582,
              110.9173
            ],
            [
              26.2522,
              110.7568
            ],
            [
              26.317,
              110.7371
            ],
            [
              26.337,
              110.608
            ],
            [
              25.9643,
              110.2573
            ],
            [
              26.0711,
              110.1921
            ],
            [
              26.0242,
              110.0908
            ],
            [
              26.1709,
              110.0815
            ],
            [
              26.1987,
              109.962
            ],
            [
              26.0202,
              109.7874
            ],
            [
              25.8687,
              109.7748
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.9871,
              109.7182
            ],
            [
              26.0487,
              109.6364
            ],
            [
              26.0325,
              109.4782
            ],
            [
              26.3138,
              109.4613
            ],
            [
              26.256,
              109.3376
            ],
            [
              26.3185,
              109.2702
            ],
            [
              26.5401,
              109.4042
            ],
            [
              26.7018,
              109.2794
            ],
            [
              26.7152,
              109.3814
            ],
            [
              26.9947,
              109.4739
            ],
            [
              27.138,
              109.4682
            ],
            [
              27.1626,
              109.4001
            ],
            [
              27.3186,
              109.435
            ],
            [
              27.4787,
              109.2986
            ],
            [
              27.5799,
              109.4517
            ],
            [
              27.8043,
              109.4475
            ],
            [
              28.0428,
              109.7948
            ],
            [
              28.1512,
              109.6704
            ],
            [
              28.151,
              109.8203
            ],
            [
              28.4443,
              110.0604
            ],
            [
              28.3978,
              109.9147
            ],
            [
              28.4807,
              109.8232
            ],
            [
              28.4078,
              109.6455
            ],
            [
              28.4504,
              109.5573
            ],
            [
              28.6199,
              109.5839
            ],
            [
              28.5584,
              109.3463
            ],
            [
              28.6115,
              109.1837
            ],
            [
              28.7333,
              109.3002
            ],
            [
              28.7799,
              109.2379
            ],
            [
              29.0448,
              109.3159
            ],
            [
              29.0963,
              109.2238
            ],
            [
              29.2267,
              109.254
            ],
            [
              29.6085,
              109.4987
            ],
            [
              29.6106,
              109.7151
            ],
            [
              29.7659,
              109.7873
            ],
            [
              29.7919,
              110.1087
            ],
            [
              29.6366,
              110.3629
            ],
            [
              29.7151,
              110.5582
            ],
            [
              29.777,
              110.6368
            ],
            [
              30.0311,
              110.493
            ],
            [
              30.0446,
              110.736
            ],
            [
              30.1246,
              110.7623
            ],
            [
              30.0432,
              111.2449
            ],
            [
              29.9187,
              111.3862
            ],
            [
              29.9087,
              111.7922
            ],
            [
              29.7729,
              112.06
            ],
            [
              29.6835,
              112.0612
            ],
            [
              29.6642,
              112.2391
            ],
            [
              29.4979,
              112.2809
            ],
            [
              29.6351,
              112.4434
            ],
            [
              29.5967,
              112.6784
            ],
            [
              29.8004,
              112.8846
            ],
            [
              29.7584,
              113.0234
            ],
            [
              29.5337,
              112.8805
            ],
            [
              29.4702,
              112.9457
            ],
            [
              29.5052,
              113.0493
            ],
            [
              29.4344,
              113.0725
            ],
            [
              29.7523,
              113.425
            ],
            [
              29.6816,
              113.6599
            ],
            [
              29.5823,
              113.7336
            ],
            [
              29.5198,
              113.626
            ],
            [
              29.4502,
              113.7453
            ],
            [
              29.2594,
              113.5969
            ],
            [
              29.231,
              113.6914
            ],
            [
              29.0877,
              113.6814
            ],
            [
              29.0481,
              113.9404
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.8291,
              114.1426
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.3926,
              114.2544
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.177,
              113.988
            ],
            [
              28.0532,
              114.0307
            ],
            [
              27.9428,
              113.7564
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.0995,
              113.7667
            ],
            [
              26.9544,
              113.9233
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.0161,
              114.0065
            ],
            [
              25.7254,
              113.9099
            ],
            [
              25.457,
              113.9595
            ],
            [
              25.3278,
              113.8123
            ],
            [
              25.3132,
              113.574
            ],
            [
              25.5149,
              113.2275
            ],
            [
              25.3481,
              113.0153
            ],
            [
              25.3329,
              112.8561
            ],
            [
              25.2474,
              112.8628
            ],
            [
              25.1997,
              113.0277
            ],
            [
              25.1568,
              112.9605
            ],
            [
              24.921,
              112.9884
            ],
            [
              24.8967,
              112.7742
            ],
            [
              25.1313,
              112.6512
            ],
            [
              25.1821,
              112.4392
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-xiyong-4",
            "xianqing-binbai-4"
          ],
          "basis": "范围为湖南省域（长沙、宝庆、岳州、常德、辰州、沅州、衡州、永州、永顺、郴州、澧州、靖州、桂阳州）；dialectName 由「楚方言（潇湘）」改为「楚音（湖南）」，依据由推断改为李渔《闲情偶寄》可核引文。本条与 qing-hubei 同据《闲情偶寄》同一段「楚」材料，清代「楚」涵盖鄂湘两省，两条同源不同指、分属两省域，故并存。几何取历史政区边界图层 Y1820 府州切片所列 13 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-hunan-dilizhi",
          "kind": "region",
          "name": "湖南（地理志）",
          "original": "湖南",
          "dialectName": "",
          "dialectNameBasis": "《清史稿》卷六八只记建置、疆域、山川、津梁、驿路，无风俗、方言、言语记载（逐字检索「風俗」「方言」「言語」「土音」「語音」均为 0 处），故不拟方言名",
          "coordinates": [
            [
              25.2017,
              112.2
            ],
            [
              24.8393,
              112.1493
            ],
            [
              24.7397,
              112.0161
            ],
            [
              24.7854,
              111.7004
            ],
            [
              24.6339,
              111.5201
            ],
            [
              24.6808,
              111.4231
            ],
            [
              25.0155,
              111.4637
            ],
            [
              25.1308,
              111.3899
            ],
            [
              25.1454,
              111.2632
            ],
            [
              24.9224,
              110.9919
            ],
            [
              25.1509,
              110.9863
            ],
            [
              25.4441,
              111.2915
            ],
            [
              25.7156,
              111.2996
            ],
            [
              25.8655,
              111.4869
            ],
            [
              25.8976,
              111.2156
            ],
            [
              26.2637,
              111.2679
            ],
            [
              26.3234,
              110.9927
            ],
            [
              26.3873,
              110.9658
            ],
            [
              26.2582,
              110.9173
            ],
            [
              26.2522,
              110.7568
            ],
            [
              26.317,
              110.7371
            ],
            [
              26.337,
              110.608
            ],
            [
              25.9643,
              110.2573
            ],
            [
              26.0711,
              110.1921
            ],
            [
              26.0242,
              110.0908
            ],
            [
              26.1709,
              110.0815
            ],
            [
              26.1987,
              109.962
            ],
            [
              26.0202,
              109.7874
            ],
            [
              25.8687,
              109.7748
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.9871,
              109.7182
            ],
            [
              26.0487,
              109.6364
            ],
            [
              26.0325,
              109.4782
            ],
            [
              26.3138,
              109.4613
            ],
            [
              26.256,
              109.3376
            ],
            [
              26.3185,
              109.2702
            ],
            [
              26.5401,
              109.4042
            ],
            [
              26.7018,
              109.2794
            ],
            [
              26.7152,
              109.3814
            ],
            [
              26.9947,
              109.4739
            ],
            [
              27.138,
              109.4682
            ],
            [
              27.1626,
              109.4001
            ],
            [
              27.3186,
              109.435
            ],
            [
              27.4787,
              109.2986
            ],
            [
              27.5799,
              109.4517
            ],
            [
              27.8043,
              109.4475
            ],
            [
              28.0428,
              109.7948
            ],
            [
              28.1512,
              109.6704
            ],
            [
              28.151,
              109.8203
            ],
            [
              28.4443,
              110.0604
            ],
            [
              28.3978,
              109.9147
            ],
            [
              28.4807,
              109.8232
            ],
            [
              28.4078,
              109.6455
            ],
            [
              28.4504,
              109.5573
            ],
            [
              28.6199,
              109.5839
            ],
            [
              28.5584,
              109.3463
            ],
            [
              28.6115,
              109.1837
            ],
            [
              28.7333,
              109.3002
            ],
            [
              28.7799,
              109.2379
            ],
            [
              29.0448,
              109.3159
            ],
            [
              29.0963,
              109.2238
            ],
            [
              29.2267,
              109.254
            ],
            [
              29.6085,
              109.4987
            ],
            [
              29.6106,
              109.7151
            ],
            [
              29.7659,
              109.7873
            ],
            [
              29.7919,
              110.1087
            ],
            [
              29.6366,
              110.3629
            ],
            [
              29.7151,
              110.5582
            ],
            [
              29.777,
              110.6368
            ],
            [
              30.0311,
              110.493
            ],
            [
              30.0446,
              110.736
            ],
            [
              30.1246,
              110.7623
            ],
            [
              30.0432,
              111.2449
            ],
            [
              29.9187,
              111.3862
            ],
            [
              29.9087,
              111.7922
            ],
            [
              29.7729,
              112.06
            ],
            [
              29.6835,
              112.0612
            ],
            [
              29.6642,
              112.2391
            ],
            [
              29.4979,
              112.2809
            ],
            [
              29.6351,
              112.4434
            ],
            [
              29.5967,
              112.6784
            ],
            [
              29.8004,
              112.8846
            ],
            [
              29.7584,
              113.0234
            ],
            [
              29.5337,
              112.8805
            ],
            [
              29.4702,
              112.9457
            ],
            [
              29.5052,
              113.0493
            ],
            [
              29.4344,
              113.0725
            ],
            [
              29.7523,
              113.425
            ],
            [
              29.6816,
              113.6599
            ],
            [
              29.5823,
              113.7336
            ],
            [
              29.5198,
              113.626
            ],
            [
              29.4502,
              113.7453
            ],
            [
              29.2594,
              113.5969
            ],
            [
              29.231,
              113.6914
            ],
            [
              29.0877,
              113.6814
            ],
            [
              29.0481,
              113.9404
            ],
            [
              28.9494,
              113.9583
            ],
            [
              28.8291,
              114.1426
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.3926,
              114.2544
            ],
            [
              28.1888,
              114.0903
            ],
            [
              28.177,
              113.988
            ],
            [
              28.0532,
              114.0307
            ],
            [
              27.9428,
              113.7564
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.0995,
              113.7667
            ],
            [
              26.9544,
              113.9233
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.0161,
              114.0065
            ],
            [
              25.7254,
              113.9099
            ],
            [
              25.457,
              113.9595
            ],
            [
              25.3278,
              113.8123
            ],
            [
              25.3132,
              113.574
            ],
            [
              25.5149,
              113.2275
            ],
            [
              25.3481,
              113.0153
            ],
            [
              25.3329,
              112.8561
            ],
            [
              25.2474,
              112.8628
            ],
            [
              25.1997,
              113.0277
            ],
            [
              25.1568,
              112.9605
            ],
            [
              24.921,
              112.9884
            ],
            [
              24.8967,
              112.7742
            ],
            [
              25.1313,
              112.6512
            ],
            [
              25.1821,
              112.4392
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-68"
          ],
          "basis": "以《清史稿》卷六八·志四十三地理十五湖南「領府九，直隸廳五，直隸州四，屬州三，縣六十四」所列长沙、宝庆、岳州、常德、衡州、永州、辰州、沅州、永顺九府与澧州、桂阳、郴州、靖州四直隶州为代理（属州三：茶陵州属长沙府，武冈州属宝庆府，道州属永州府）；取今湖南省全境，与 qing-hunan 同一释地清单。证据 B 级（该卷无风俗、方言记载）。缺口：乾州、凤凰、永绥、晃州四直隶厅（今吉首市、凤凰县、花垣县、新晃侗族自治县）不在现有释地清单内，本条未计入；南州直隶厅（今南县）已在清单内。与 qing-hunan 的分工：qing-hunan 记李渔《闲情偶寄》「楚」条材料，本条只作地理志政区代理，两条几何相同。"
        },
        {
          "id": "qing-dongbei",
          "kind": "region",
          "name": "东三省",
          "original": "東三省",
          "dialectName": "",
          "dialectNameBasis": "本次未找到可核的清代方言材料，暂留政区代理待考：原拟名「关东方言」中的「关东」在清代只是山海关以东的地理通称，不是方言名；且与汉代「关东」（函谷关以东，中原）同名异指，保留会在跨期对比里制造假连续",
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
          "name": "广东·广州府（除花县、龙门、清远、新安四县）",
          "original": "廣東·廣州府（除花縣、龍門、清遠、新安四縣）",
          "dialectName": "广州语",
          "dialectNameBasis": "屈大均《广东新语》卷十一：「廣州語多與吳趨相近」",
          "coordinates": [
            [
              22.0388,
              112.3763
            ],
            [
              22.135,
              112.3761
            ],
            [
              22.1005,
              112.4113
            ],
            [
              22.1071,
              112.4721
            ],
            [
              22.0205,
              112.4796
            ],
            [
              22.0086,
              112.5548
            ],
            [
              21.9666,
              112.6008
            ],
            [
              22.037,
              112.6274
            ],
            [
              22.0714,
              112.5864
            ],
            [
              22.1298,
              112.6214
            ],
            [
              22.2773,
              112.574
            ],
            [
              22.2992,
              112.6444
            ],
            [
              22.3565,
              112.6473
            ],
            [
              22.3141,
              112.6729
            ],
            [
              22.3872,
              112.7577
            ],
            [
              22.4417,
              112.7566
            ],
            [
              22.4378,
              112.8089
            ],
            [
              22.5518,
              112.7917
            ],
            [
              22.5751,
              112.9645
            ],
            [
              22.6042,
              112.9687
            ],
            [
              22.6308,
              112.921
            ],
            [
              22.7086,
              113.0162
            ],
            [
              22.8099,
              113.0314
            ],
            [
              22.8043,
              112.9752
            ],
            [
              22.8544,
              112.9234
            ],
            [
              22.8466,
              112.8408
            ],
            [
              22.8807,
              112.8555
            ],
            [
              22.8649,
              112.9042
            ],
            [
              22.8908,
              112.9088
            ],
            [
              23.1919,
              112.7605
            ],
            [
              23.2256,
              112.7709
            ],
            [
              23.205,
              112.8065
            ],
            [
              23.2724,
              112.8349
            ],
            [
              23.3382,
              112.8391
            ],
            [
              23.3846,
              112.7816
            ],
            [
              23.5138,
              112.844
            ],
            [
              23.553,
              112.8224
            ],
            [
              23.578,
              112.8578
            ],
            [
              23.5666,
              112.9132
            ],
            [
              23.5019,
              112.8928
            ],
            [
              23.4661,
              112.9653
            ],
            [
              23.3676,
              112.9809
            ],
            [
              23.3523,
              113.0341
            ],
            [
              23.2515,
              113.0385
            ],
            [
              23.2333,
              113.0657
            ],
            [
              23.2905,
              113.0745
            ],
            [
              23.3081,
              113.1425
            ],
            [
              23.3648,
              113.1815
            ],
            [
              23.3488,
              113.2267
            ],
            [
              23.4172,
              113.3653
            ],
            [
              23.4035,
              113.4036
            ],
            [
              23.4487,
              113.4154
            ],
            [
              23.431,
              113.465
            ],
            [
              23.5354,
              113.4365
            ],
            [
              23.5599,
              113.3412
            ],
            [
              23.619,
              113.4023
            ],
            [
              23.6253,
              113.4874
            ],
            [
              23.7028,
              113.5376
            ],
            [
              23.6748,
              113.5992
            ],
            [
              23.8196,
              113.6382
            ],
            [
              23.8204,
              113.7024
            ],
            [
              23.8594,
              113.7095
            ],
            [
              23.9298,
              113.8515
            ],
            [
              23.9245,
              114.0337
            ],
            [
              23.7741,
              114.0405
            ],
            [
              23.7372,
              113.9163
            ],
            [
              23.6559,
              113.8173
            ],
            [
              23.5167,
              113.8902
            ],
            [
              23.4835,
              113.9725
            ],
            [
              23.448,
              113.9512
            ],
            [
              23.4041,
              113.9913
            ],
            [
              23.3378,
              113.9746
            ],
            [
              23.3435,
              113.8861
            ],
            [
              23.1817,
              113.8902
            ],
            [
              23.1167,
              113.848
            ],
            [
              23.1124,
              113.9738
            ],
            [
              23.0842,
              114.018
            ],
            [
              23.1019,
              114.0694
            ],
            [
              23.0019,
              114.1607
            ],
            [
              22.9854,
              114.2105
            ],
            [
              22.8218,
              114.2299
            ],
            [
              22.786,
              114.1733
            ],
            [
              22.7415,
              114.2059
            ],
            [
              22.6433,
              114.151
            ],
            [
              22.6013,
              114.1597
            ],
            [
              22.7129,
              113.985
            ],
            [
              22.8043,
              113.9728
            ],
            [
              22.7897,
              113.7964
            ],
            [
              22.7395,
              113.7678
            ],
            [
              22.7714,
              113.7205
            ],
            [
              22.7442,
              113.67
            ],
            [
              22.7846,
              113.6662
            ],
            [
              22.7942,
              113.6355
            ],
            [
              22.7425,
              113.6069
            ],
            [
              22.7813,
              113.5256
            ],
            [
              22.7631,
              113.4772
            ],
            [
              22.7328,
              113.4361
            ],
            [
              22.6546,
              113.527
            ],
            [
              22.5583,
              113.572
            ],
            [
              22.403,
              113.5327
            ],
            [
              22.3739,
              113.6249
            ],
            [
              22.2884,
              113.5698
            ],
            [
              22.2468,
              113.5904
            ],
            [
              22.2171,
              113.5514
            ],
            [
              22.1958,
              113.5624
            ],
            [
              22.1755,
              113.5285
            ],
            [
              22.2066,
              113.5413
            ],
            [
              22.2363,
              113.5212
            ],
            [
              22.23,
              113.4807
            ],
            [
              22.2335,
              113.5147
            ],
            [
              22.1916,
              113.5304
            ],
            [
              22.1645,
              113.4596
            ],
            [
              22.2174,
              113.4233
            ],
            [
              22.2224,
              113.3785
            ],
            [
              22.1865,
              113.3915
            ],
            [
              22.0636,
              113.3098
            ],
            [
              22.0445,
              113.2451
            ],
            [
              22.0027,
              113.2512
            ],
            [
              21.9854,
              113.2017
            ],
            [
              21.9552,
              113.1986
            ],
            [
              22.0731,
              113.2076
            ],
            [
              22.0547,
              113.1694
            ],
            [
              22.0793,
              113.111
            ],
            [
              22.1877,
              113.1239
            ],
            [
              22.1935,
              113.0781
            ],
            [
              22.125,
              113.0087
            ],
            [
              22.0381,
              112.9999
            ],
            [
              21.9782,
              112.8385
            ],
            [
              21.9446,
              112.8199
            ],
            [
              21.9443,
              112.7676
            ],
            [
              21.8874,
              112.7475
            ],
            [
              21.8451,
              112.6501
            ],
            [
              21.7795,
              112.645
            ],
            [
              21.7539,
              112.5922
            ],
            [
              21.794,
              112.4969
            ],
            [
              21.8191,
              112.5026
            ],
            [
              21.8003,
              112.485
            ],
            [
              21.8314,
              112.4236
            ],
            [
              21.8634,
              112.4308
            ],
            [
              21.8536,
              112.4591
            ],
            [
              21.9107,
              112.4219
            ],
            [
              21.9278,
              112.4974
            ],
            [
              21.9533,
              112.5148
            ],
            [
              21.9733,
              112.4898
            ],
            [
              21.9448,
              112.4898
            ],
            [
              21.9305,
              112.4062
            ],
            [
              21.9893,
              112.3726
            ],
            [
              22.0067,
              112.4104
            ],
            [
              22.0225,
              112.3869
            ],
            [
              22.064,
              112.4159
            ],
            [
              22.0534,
              112.4002
            ],
            [
              22.08,
              112.4038
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "mingqing-guangdongxinyu-11",
            "qingbaileichao-046"
          ],
          "basis": "由「广州府十三县」改为「广州府减花县、龙门县、清远县、新安县四县」。其中花县、龙门、清远三县据《清稗类钞》「廣東有客話」条属客话区，已划入新增的 qing-kehua；新安县（今深圳、香港）按提案不计入。整区改用历史政区边界图层 1911 县级切片聚合（广州府十四县减花县、龙门县、清远县、新安县），县界据 1911 年图层，仅作拆分代理；单元清单见 data/historical-redraw-units.json，现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-chaozhou",
          "kind": "region",
          "name": "广东·潮州府（除大埔、丰顺二县）＋惠州府海丰县",
          "original": "廣東·潮州府（除大埔、豐順二縣）＋惠州府海豐縣",
          "dialectName": "潮语（福语）",
          "dialectNameBasis": "《清稗类钞》「潮語」条：粤省土语三种之一「福語」即潮州语",
          "coordinates": [
            [
              23.1214,
              116.5338
            ],
            [
              23.0883,
              116.5551
            ],
            [
              23.0333,
              116.5525
            ],
            [
              23.0189,
              116.5674
            ],
            [
              23.0052,
              116.5285
            ],
            [
              22.944,
              116.5057
            ],
            [
              22.9355,
              116.4842
            ],
            [
              22.9514,
              116.4565
            ],
            [
              22.9291,
              116.3739
            ],
            [
              22.9768,
              116.2922
            ],
            [
              22.9827,
              116.1988
            ],
            [
              22.9576,
              116.2509
            ],
            [
              22.9669,
              116.296
            ],
            [
              22.9247,
              116.2232
            ],
            [
              22.9269,
              116.1741
            ],
            [
              22.8887,
              116.1603
            ],
            [
              22.9465,
              116.0097
            ],
            [
              22.9472,
              115.9689
            ],
            [
              22.9836,
              115.9334
            ],
            [
              23.0213,
              115.9528
            ],
            [
              23.0196,
              115.9304
            ],
            [
              23.0483,
              115.9559
            ],
            [
              23.0778,
              115.9237
            ],
            [
              23.1744,
              115.9095
            ],
            [
              23.1942,
              115.8762
            ],
            [
              23.2463,
              115.8527
            ],
            [
              23.3087,
              115.867
            ],
            [
              23.3366,
              115.8021
            ],
            [
              23.361,
              115.8132
            ],
            [
              23.4511,
              115.7799
            ],
            [
              23.461,
              115.7594
            ],
            [
              23.5266,
              115.7445
            ],
            [
              23.5309,
              115.7785
            ],
            [
              23.5775,
              115.7872
            ],
            [
              23.5778,
              115.8091
            ],
            [
              23.6172,
              115.7962
            ],
            [
              23.6676,
              115.8354
            ],
            [
              23.625,
              115.891
            ],
            [
              23.6314,
              115.934
            ],
            [
              23.6718,
              115.9788
            ],
            [
              23.6329,
              116.0299
            ],
            [
              23.639,
              116.056
            ],
            [
              23.6195,
              116.1452
            ],
            [
              23.6408,
              116.1808
            ],
            [
              23.6884,
              116.1757
            ],
            [
              23.7667,
              116.2722
            ],
            [
              23.7737,
              116.324
            ],
            [
              23.734,
              116.3611
            ],
            [
              23.7798,
              116.4106
            ],
            [
              23.7591,
              116.4896
            ],
            [
              23.8373,
              116.522
            ],
            [
              23.8756,
              116.5003
            ],
            [
              23.916,
              116.5933
            ],
            [
              23.9424,
              116.5907
            ],
            [
              23.9928,
              116.6429
            ],
            [
              24.0393,
              116.6199
            ],
            [
              24.109,
              116.6121
            ],
            [
              24.124,
              116.762
            ],
            [
              24.1679,
              116.8062
            ],
            [
              24.1804,
              116.8424
            ],
            [
              24.1698,
              116.8697
            ],
            [
              24.1927,
              116.8926
            ],
            [
              24.2204,
              116.8943
            ],
            [
              24.2247,
              116.9302
            ],
            [
              24.1815,
              116.9888
            ],
            [
              24.1215,
              116.9285
            ],
            [
              24.0772,
              116.9211
            ],
            [
              24.0556,
              116.9286
            ],
            [
              24.0561,
              116.9432
            ],
            [
              24.0049,
              116.9545
            ],
            [
              24.0,
              116.9757
            ],
            [
              23.9044,
              116.9644
            ],
            [
              23.8574,
              116.9864
            ],
            [
              23.8391,
              117.0151
            ],
            [
              23.711,
              117.0424
            ],
            [
              23.6711,
              117.0884
            ],
            [
              23.6377,
              117.1811
            ],
            [
              23.6217,
              117.19
            ],
            [
              23.567,
              117.1232
            ],
            [
              23.5626,
              117.0911
            ],
            [
              23.5487,
              117.0879
            ],
            [
              23.6181,
              117.0715
            ],
            [
              23.6138,
              117.0041
            ],
            [
              23.6297,
              116.9866
            ],
            [
              23.61,
              116.9616
            ],
            [
              23.6005,
              116.9739
            ],
            [
              23.5542,
              116.9638
            ],
            [
              23.5743,
              117.0129
            ],
            [
              23.5598,
              117.0187
            ],
            [
              23.5452,
              116.9988
            ],
            [
              23.5098,
              116.9915
            ],
            [
              23.5164,
              116.9422
            ],
            [
              23.5375,
              116.935
            ],
            [
              23.5477,
              116.965
            ],
            [
              23.5398,
              116.9326
            ],
            [
              23.5553,
              116.9159
            ],
            [
              23.5529,
              116.8836
            ],
            [
              23.5396,
              116.8958
            ],
            [
              23.4994,
              116.8622
            ],
            [
              23.471,
              116.8748
            ],
            [
              23.4634,
              116.8555
            ],
            [
              23.4154,
              116.8618
            ],
            [
              23.4236,
              116.8354
            ],
            [
              23.3854,
              116.8174
            ],
            [
              23.3456,
              116.7435
            ],
            [
              23.3499,
              116.6607
            ],
            [
              23.3787,
              116.6583
            ],
            [
              23.3533,
              116.6504
            ],
            [
              23.3594,
              116.6203
            ],
            [
              23.4136,
              116.5514
            ],
            [
              23.3857,
              116.547
            ],
            [
              23.3038,
              116.5985
            ],
            [
              23.3458,
              116.6771
            ],
            [
              23.3251,
              116.707
            ],
            [
              23.3238,
              116.7274
            ],
            [
              23.3394,
              116.7348
            ],
            [
              23.2986,
              116.7684
            ],
            [
              23.2458,
              116.7758
            ],
            [
              23.2377,
              116.8102
            ],
            [
              23.2121,
              116.7867
            ],
            [
              23.2291,
              116.7557
            ],
            [
              23.2534,
              116.7559
            ],
            [
              23.2775,
              116.7241
            ],
            [
              23.2828,
              116.6871
            ],
            [
              23.275,
              116.7192
            ],
            [
              23.2507,
              116.7346
            ],
            [
              23.2166,
              116.6724
            ],
            [
              23.1666,
              116.6474
            ],
            [
              23.1851,
              116.6062
            ],
            [
              23.2185,
              116.6181
            ],
            [
              23.2375,
              116.5943
            ],
            [
              23.2295,
              116.5313
            ],
            [
              23.2215,
              116.6093
            ],
            [
              23.1957,
              116.6003
            ],
            [
              23.1644,
              116.555
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046",
            "mingqing-guangdongxinyu-11"
          ],
          "basis": "由「潮州府八县＋惠州府海丰县」改为「潮州府减大埔、丰顺二县＋海丰县」，dialectName 由「潮语」补全为「潮语（福语）」。大埔、丰顺二县据《清稗类钞》「廣東有客話」条属客话，已划入新增的 qing-kehua。整区改用历史政区边界图层 1911 县级切片聚合（潮州府九县减大埔县、丰顺县，加惠州府海丰县），县界据 1911 年图层，仅作拆分代理；单元清单见 data/historical-redraw-units.json，现代县清单见 data/historical-region-counties.json。海丰县按整县计入：屈大均原文分「濱海者」与「屬於山者」两片，县级多边形无法表达，暂不切分；1911 县级切片缺南澳厅，本区不含今南澳县。"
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
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「晉音無真文」",
          "coordinates": [
            [
              34.987,
              111.6659
            ],
            [
              34.8487,
              111.5669
            ],
            [
              34.8082,
              111.1504
            ],
            [
              34.5941,
              110.6826
            ],
            [
              34.6097,
              110.3118
            ],
            [
              34.6927,
              110.2469
            ],
            [
              34.9687,
              110.2708
            ],
            [
              35.6307,
              110.6086
            ],
            [
              36.1648,
              110.4449
            ],
            [
              36.5811,
              110.5003
            ],
            [
              36.6796,
              110.3883
            ],
            [
              36.73,
              110.4504
            ],
            [
              36.7701,
              110.38
            ],
            [
              36.9641,
              110.4254
            ],
            [
              37.0156,
              110.3693
            ],
            [
              37.0072,
              110.4484
            ],
            [
              37.0345,
              110.4118
            ],
            [
              37.2799,
              110.6865
            ],
            [
              37.343,
              110.7013
            ],
            [
              37.3682,
              110.6314
            ],
            [
              37.4298,
              110.6379
            ],
            [
              37.4502,
              110.7362
            ],
            [
              37.5511,
              110.786
            ],
            [
              37.6374,
              110.7565
            ],
            [
              37.659,
              110.794
            ],
            [
              37.7113,
              110.6985
            ],
            [
              37.755,
              110.7473
            ],
            [
              37.9612,
              110.5133
            ],
            [
              38.1799,
              110.5027
            ],
            [
              38.3022,
              110.5797
            ],
            [
              38.3044,
              110.6562
            ],
            [
              38.4486,
              110.7822
            ],
            [
              38.4576,
              110.8705
            ],
            [
              38.5813,
              110.9171
            ],
            [
              38.6506,
              110.8834
            ],
            [
              38.8786,
              111.014
            ],
            [
              38.976,
              110.9753
            ],
            [
              39.0525,
              111.1208
            ],
            [
              39.3,
              111.2471
            ],
            [
              39.3718,
              111.1136
            ],
            [
              39.6732,
              111.0837
            ],
            [
              39.7066,
              111.3735
            ],
            [
              39.6392,
              111.4312
            ],
            [
              39.6553,
              111.5365
            ],
            [
              39.59,
              111.7608
            ],
            [
              39.6154,
              111.9196
            ],
            [
              39.7873,
              111.9644
            ],
            [
              40.2551,
              112.3288
            ],
            [
              40.449,
              112.2021
            ],
            [
              40.5607,
              112.0377
            ],
            [
              40.5855,
              112.0859
            ],
            [
              40.6501,
              112.0337
            ],
            [
              40.6894,
              112.1242
            ],
            [
              40.7305,
              112.0823
            ],
            [
              40.8132,
              112.1787
            ],
            [
              40.913,
              112.1332
            ],
            [
              41.3052,
              112.164
            ],
            [
              41.52,
              112.0867
            ],
            [
              41.6531,
              112.148
            ],
            [
              41.6821,
              112.295
            ],
            [
              41.6385,
              112.4155
            ],
            [
              41.7904,
              112.5249
            ],
            [
              41.8115,
              112.7848
            ],
            [
              41.8896,
              112.7849
            ],
            [
              41.9973,
              112.9538
            ],
            [
              41.8271,
              113.3115
            ],
            [
              41.5661,
              113.5739
            ],
            [
              41.3297,
              113.7368
            ],
            [
              41.096,
              113.8128
            ],
            [
              40.9815,
              113.9667
            ],
            [
              40.8557,
              114.067
            ],
            [
              40.8064,
              114.0492
            ],
            [
              40.5873,
              114.2775
            ],
            [
              40.429,
              114.2736
            ],
            [
              40.2488,
              114.3564
            ],
            [
              40.179,
              114.0621
            ],
            [
              40.0208,
              114.0671
            ],
            [
              39.9104,
              114.1039
            ],
            [
              39.8638,
              114.2245
            ],
            [
              39.8672,
              114.3867
            ],
            [
              39.7925,
              114.4322
            ],
            [
              39.6507,
              114.402
            ],
            [
              39.5475,
              114.5457
            ],
            [
              39.2971,
              114.4121
            ],
            [
              39.2106,
              114.4535
            ],
            [
              39.0841,
              114.3397
            ],
            [
              39.1219,
              114.2743
            ],
            [
              39.0495,
              114.1909
            ],
            [
              39.0512,
              114.1024
            ],
            [
              39.1364,
              114.0372
            ],
            [
              38.9862,
              113.7704
            ],
            [
              38.7578,
              113.8335
            ],
            [
              38.7087,
              113.7072
            ],
            [
              38.6547,
              113.7035
            ],
            [
              38.6456,
              113.6067
            ],
            [
              38.3825,
              113.5191
            ],
            [
              38.237,
              113.5642
            ],
            [
              38.1583,
              113.8279
            ],
            [
              38.1145,
              113.8099
            ],
            [
              37.9227,
              113.9307
            ],
            [
              37.8249,
              114.052
            ],
            [
              37.8216,
              114.1973
            ],
            [
              37.7771,
              114.2052
            ],
            [
              37.2387,
              113.8806
            ],
            [
              37.1441,
              113.7613
            ],
            [
              36.786,
              113.7677
            ],
            [
              36.7724,
              113.8486
            ],
            [
              36.6594,
              113.7088
            ],
            [
              36.6706,
              113.5858
            ],
            [
              36.7545,
              113.5494
            ],
            [
              36.7074,
              113.459
            ],
            [
              36.7046,
              113.5008
            ],
            [
              36.6404,
              113.4728
            ],
            [
              36.5627,
              113.5822
            ],
            [
              36.496,
              113.5489
            ],
            [
              36.3726,
              113.7256
            ],
            [
              36.1658,
              113.6512
            ],
            [
              36.1372,
              113.6998
            ],
            [
              36.1234,
              113.6475
            ],
            [
              36.0,
              113.6934
            ],
            [
              35.9886,
              113.632
            ],
            [
              35.8368,
              113.651
            ],
            [
              35.8178,
              113.5694
            ],
            [
              35.6365,
              113.6189
            ],
            [
              35.6477,
              113.5448
            ],
            [
              35.5305,
              113.4909
            ],
            [
              35.477,
              113.2947
            ],
            [
              35.4268,
              113.297
            ],
            [
              35.4419,
              113.2031
            ],
            [
              35.3341,
              113.1114
            ],
            [
              35.3607,
              113.0081
            ],
            [
              35.2499,
              112.9221
            ],
            [
              35.2572,
              112.8101
            ],
            [
              35.2054,
              112.7615
            ],
            [
              35.2675,
              112.6472
            ],
            [
              35.2218,
              112.6135
            ],
            [
              35.2476,
              112.3929
            ],
            [
              35.2169,
              112.3282
            ],
            [
              35.2818,
              112.0565
            ],
            [
              35.078,
              111.915
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-xiyong-4"
          ],
          "basis": "范围为山西省域（太原、汾州、潞安、泽州、平阳、蒲州、大同、朔平、宁武、霍州、代州、平定州、忻州、沁州、隰州、保德州、解州、绛州、辽州）；订正出处定位：李渔《闲情偶寄》「正音」条在声容部·习技第四，不在词曲部。几何取历史政区边界图层 Y1820 府州切片所列 19 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-shaanxi",
          "kind": "region",
          "name": "陕西",
          "original": "陝西",
          "dialectName": "秦音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「秦音無東鐘」",
          "coordinates": [
            [
              32.2719,
              108.4762
            ],
            [
              32.1491,
              107.9732
            ],
            [
              32.4026,
              107.6539
            ],
            [
              32.4207,
              107.4499
            ],
            [
              32.7824,
              107.2563
            ],
            [
              32.7103,
              107.0586
            ],
            [
              32.7338,
              106.7381
            ],
            [
              32.6162,
              106.4134
            ],
            [
              32.7267,
              106.111
            ],
            [
              32.8681,
              106.0457
            ],
            [
              32.6997,
              105.5926
            ],
            [
              32.9106,
              105.4955
            ],
            [
              32.8815,
              105.6348
            ],
            [
              32.9959,
              105.9139
            ],
            [
              33.1486,
              105.8936
            ],
            [
              33.2064,
              105.9616
            ],
            [
              33.2618,
              105.7923
            ],
            [
              33.3824,
              105.7053
            ],
            [
              33.3818,
              105.8235
            ],
            [
              33.6101,
              105.9556
            ],
            [
              33.548,
              106.1832
            ],
            [
              33.6205,
              106.4272
            ],
            [
              33.5011,
              106.5198
            ],
            [
              33.5843,
              106.5843
            ],
            [
              33.8956,
              106.4155
            ],
            [
              34.1064,
              106.4978
            ],
            [
              34.1391,
              106.5882
            ],
            [
              34.2565,
              106.4925
            ],
            [
              34.2474,
              106.666
            ],
            [
              34.3609,
              106.7126
            ],
            [
              34.581,
              106.3093
            ],
            [
              34.6488,
              106.4635
            ],
            [
              34.9475,
              106.4438
            ],
            [
              35.0877,
              106.5459
            ],
            [
              35.0952,
              106.9163
            ],
            [
              34.8825,
              107.1964
            ],
            [
              34.9372,
              107.2908
            ],
            [
              34.9108,
              107.5194
            ],
            [
              34.9717,
              107.5646
            ],
            [
              34.9282,
              107.6364
            ],
            [
              34.9962,
              107.8531
            ],
            [
              35.2447,
              107.6487
            ],
            [
              35.3094,
              107.75
            ],
            [
              35.2396,
              107.9769
            ],
            [
              35.3423,
              108.6044
            ],
            [
              35.8853,
              108.4972
            ],
            [
              36.0213,
              108.6841
            ],
            [
              36.2621,
              108.645
            ],
            [
              36.3623,
              108.7143
            ],
            [
              36.5774,
              108.2058
            ],
            [
              36.8097,
              108.2014
            ],
            [
              36.8859,
              108.2921
            ],
            [
              36.8937,
              107.83
            ],
            [
              36.962,
              107.7331
            ],
            [
              36.816,
              107.6485
            ],
            [
              36.9225,
              107.2943
            ],
            [
              37.1574,
              107.3278
            ],
            [
              37.3396,
              107.2519
            ],
            [
              37.5551,
              107.3605
            ],
            [
              37.6115,
              107.3006
            ],
            [
              37.7287,
              107.4866
            ],
            [
              37.5406,
              107.6973
            ],
            [
              37.5517,
              108.0806
            ],
            [
              37.3847,
              108.3416
            ],
            [
              37.543,
              108.3693
            ],
            [
              37.6308,
              108.9572
            ],
            [
              38.0207,
              109.2753
            ],
            [
              38.6259,
              110.2344
            ],
            [
              38.9279,
              110.4047
            ],
            [
              39.1712,
              110.7638
            ],
            [
              39.3277,
              110.723
            ],
            [
              39.3675,
              111.1523
            ],
            [
              39.3,
              111.2471
            ],
            [
              39.0525,
              111.1208
            ],
            [
              38.976,
              110.9753
            ],
            [
              38.4624,
              110.8736
            ],
            [
              38.3022,
              110.5797
            ],
            [
              38.1799,
              110.5027
            ],
            [
              37.9612,
              110.5133
            ],
            [
              37.6531,
              110.7941
            ],
            [
              37.4585,
              110.7436
            ],
            [
              37.4298,
              110.6379
            ],
            [
              37.2799,
              110.6865
            ],
            [
              37.0072,
              110.4484
            ],
            [
              37.0156,
              110.3693
            ],
            [
              36.7701,
              110.38
            ],
            [
              36.73,
              110.4504
            ],
            [
              36.6796,
              110.3883
            ],
            [
              36.5811,
              110.5003
            ],
            [
              36.1648,
              110.4449
            ],
            [
              35.6307,
              110.6086
            ],
            [
              34.9687,
              110.2708
            ],
            [
              34.443,
              110.2397
            ],
            [
              34.4151,
              110.4756
            ],
            [
              34.2471,
              110.4368
            ],
            [
              34.164,
              110.6393
            ],
            [
              34.0335,
              110.5807
            ],
            [
              33.9541,
              110.6714
            ],
            [
              33.8795,
              110.5927
            ],
            [
              33.5836,
              110.9979
            ],
            [
              33.338,
              111.024
            ],
            [
              33.0975,
              110.706
            ],
            [
              33.2567,
              110.5591
            ],
            [
              33.1609,
              110.2274
            ],
            [
              33.2775,
              109.6315
            ],
            [
              33.2322,
              109.5023
            ],
            [
              33.1537,
              109.4339
            ],
            [
              33.0717,
              109.7865
            ],
            [
              32.9096,
              109.7591
            ],
            [
              32.8106,
              110.1358
            ],
            [
              32.635,
              110.2015
            ],
            [
              32.549,
              110.0128
            ],
            [
              32.5953,
              109.6147
            ],
            [
              32.3025,
              109.4906
            ],
            [
              32.1049,
              109.6177
            ],
            [
              31.733,
              109.5768
            ],
            [
              31.7186,
              109.2847
            ],
            [
              31.8739,
              109.1713
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-xiyong-4"
          ],
          "basis": "范围为陕西省域（西安、同州、凤翔、汉中、兴安、延安、榆林、乾州、商州、邠州、鄜州、绥德州）；订正出处定位同 qing-shanxi，「正音」在声容部·习技第四。几何取历史政区边界图层 Y1820 府州切片所列 12 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-gansu",
          "kind": "region",
          "name": "甘肃",
          "original": "甘肅",
          "dialectName": "",
          "dialectNameBasis": "本次未找到可核的清代方言材料，暂留政区代理待考：原拟名「陇右方言」的「陇右」是甘肃旧时地理别称，不是方言名；唯一来源《清史稿》卷六四为地理志，无方言内容",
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
          "dialectNameBasis": "《清稗类钞》：「福建、安徽土音，亦不可以對公府施文章也」",
          "coordinates": [
            [
              29.9291,
              117.1986
            ],
            [
              29.8344,
              117.0683
            ],
            [
              29.7831,
              117.1305
            ],
            [
              29.7143,
              117.1079
            ],
            [
              29.6857,
              116.9913
            ],
            [
              29.5733,
              116.8363
            ],
            [
              29.6014,
              116.7558
            ],
            [
              29.5674,
              116.7167
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.8698,
              116.8567
            ],
            [
              29.9693,
              116.8857
            ],
            [
              30.079,
              116.6242
            ],
            [
              29.9002,
              116.5333
            ],
            [
              29.8922,
              116.3767
            ],
            [
              29.7844,
              116.2568
            ],
            [
              29.8336,
              116.1998
            ],
            [
              29.8247,
              116.13
            ],
            [
              29.9655,
              116.0691
            ],
            [
              30.2068,
              116.0605
            ],
            [
              30.2982,
              115.9762
            ],
            [
              30.3162,
              115.8981
            ],
            [
              30.3848,
              115.8794
            ],
            [
              30.4272,
              115.9395
            ],
            [
              30.4552,
              115.8901
            ],
            [
              30.5887,
              115.8688
            ],
            [
              30.5979,
              115.8072
            ],
            [
              30.6741,
              115.7613
            ],
            [
              30.519,
              115.6332
            ],
            [
              30.5816,
              115.6141
            ],
            [
              30.5924,
              115.5535
            ],
            [
              30.7466,
              115.6181
            ],
            [
              30.8143,
              115.6108
            ],
            [
              30.7982,
              115.5401
            ],
            [
              30.83,
              115.5433
            ],
            [
              31.0082,
              115.7122
            ],
            [
              31.0643,
              115.7064
            ],
            [
              31.0893,
              115.7701
            ],
            [
              31.2123,
              115.6582
            ],
            [
              31.3637,
              115.6647
            ],
            [
              31.5429,
              115.7255
            ],
            [
              31.7521,
              115.8941
            ],
            [
              32.0758,
              115.935
            ],
            [
              32.4904,
              115.8754
            ],
            [
              32.4968,
              115.6857
            ],
            [
              32.4124,
              115.6551
            ],
            [
              32.4048,
              115.5453
            ],
            [
              32.5829,
              115.3991
            ],
            [
              32.5538,
              115.2977
            ],
            [
              32.5874,
              115.2971
            ],
            [
              32.597,
              115.1821
            ],
            [
              32.8567,
              115.1917
            ],
            [
              32.9854,
              114.8755
            ],
            [
              33.0215,
              114.9244
            ],
            [
              33.0884,
              114.8902
            ],
            [
              33.16,
              114.9315
            ],
            [
              33.0882,
              115.0262
            ],
            [
              33.1359,
              115.286
            ],
            [
              33.3287,
              115.3583
            ],
            [
              33.3794,
              115.3089
            ],
            [
              33.504,
              115.3399
            ],
            [
              33.5674,
              115.4359
            ],
            [
              33.5867,
              115.6323
            ],
            [
              33.7768,
              115.5609
            ],
            [
              33.7842,
              115.6107
            ],
            [
              33.872,
              115.6267
            ],
            [
              33.8825,
              115.5421
            ],
            [
              34.0672,
              115.6451
            ],
            [
              34.0743,
              115.7991
            ],
            [
              34.0062,
              115.8449
            ],
            [
              34.0342,
              115.8823
            ],
            [
              34.0035,
              115.9626
            ],
            [
              33.9114,
              115.9755
            ],
            [
              33.7094,
              116.156
            ],
            [
              33.8055,
              116.4306
            ],
            [
              33.8543,
              116.4368
            ],
            [
              33.9089,
              116.5592
            ],
            [
              33.8916,
              116.6363
            ],
            [
              34.0233,
              116.6011
            ],
            [
              34.0041,
              116.8583
            ],
            [
              33.9366,
              116.9916
            ],
            [
              33.9874,
              117.0395
            ],
            [
              33.9551,
              117.2498
            ],
            [
              33.8828,
              117.3428
            ],
            [
              33.9353,
              117.3994
            ],
            [
              34.0385,
              117.3963
            ],
            [
              34.0373,
              117.6148
            ],
            [
              33.8737,
              117.6422
            ],
            [
              33.739,
              117.7927
            ],
            [
              33.7644,
              118.112
            ],
            [
              33.6257,
              118.2005
            ],
            [
              33.6143,
              118.2977
            ],
            [
              33.2167,
              118.648
            ],
            [
              33.1555,
              118.5942
            ],
            [
              33.1612,
              118.8146
            ],
            [
              32.945,
              118.8861
            ],
            [
              32.9613,
              119.0127
            ],
            [
              32.8274,
              119.1014
            ],
            [
              32.8327,
              119.1784
            ],
            [
              32.6138,
              119.2137
            ],
            [
              32.5993,
              119.2842
            ],
            [
              32.5449,
              119.2669
            ],
            [
              32.4543,
              119.0773
            ],
            [
              32.5173,
              119.0288
            ],
            [
              32.5586,
              118.8849
            ],
            [
              32.5924,
              118.8986
            ],
            [
              32.5926,
              118.5704
            ],
            [
              32.4838,
              118.5463
            ],
            [
              32.2098,
              118.6333
            ],
            [
              32.1961,
              118.5019
            ],
            [
              32.1252,
              118.4937
            ],
            [
              32.0831,
              118.3881
            ],
            [
              31.9515,
              118.3596
            ],
            [
              31.8466,
              118.5021
            ],
            [
              31.7459,
              118.5251
            ],
            [
              31.7673,
              118.6242
            ],
            [
              31.733,
              118.6724
            ],
            [
              31.6482,
              118.6499
            ],
            [
              31.6366,
              118.7218
            ],
            [
              31.6856,
              118.7696
            ],
            [
              31.6265,
              118.7959
            ],
            [
              31.6207,
              118.8638
            ],
            [
              31.429,
              118.867
            ],
            [
              31.3046,
              118.698
            ],
            [
              31.2323,
              118.784
            ],
            [
              31.2356,
              119.0851
            ],
            [
              31.3048,
              119.1755
            ],
            [
              31.2538,
              119.2761
            ],
            [
              31.3018,
              119.3529
            ],
            [
              31.1816,
              119.386
            ],
            [
              31.1392,
              119.6325
            ],
            [
              30.8387,
              119.5707
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.6526,
              119.4397
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.5398,
              119.2393
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.3639,
              118.9532
            ],
            [
              30.3257,
              118.8869
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.1625,
              118.8473
            ],
            [
              30.1556,
              118.8925
            ],
            [
              29.955,
              118.893
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.6377,
              118.5728
            ],
            [
              29.5176,
              118.4808
            ],
            [
              29.4799,
              118.3976
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.4269,
              118.3059
            ],
            [
              29.4212,
              118.2154
            ],
            [
              29.2882,
              118.1532
            ],
            [
              29.2816,
              118.0334
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.0287,
              117.5677
            ],
            [
              29.1255,
              117.4691
            ],
            [
              29.1652,
              117.4853
            ],
            [
              29.1385,
              117.4225
            ],
            [
              29.1977,
              117.3662
            ],
            [
              29.4016,
              117.4834
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.6143,
              117.6566
            ],
            [
              29.5868,
              117.5848
            ],
            [
              29.6235,
              117.51
            ],
            [
              29.6565,
              117.5256
            ],
            [
              29.6938,
              117.4473
            ],
            [
              29.8512,
              117.4157
            ],
            [
              29.8148,
              117.354
            ],
            [
              29.8524,
              117.3316
            ],
            [
              29.8334,
              117.2531
            ],
            [
              29.9113,
              117.2487
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "范围为安徽省域（安庆、庐州、凤阳、颍州、徽州、宁国、池州、太平、广德州、滁州、和州、六安州、泗州），补出《清稗类钞》「福建、安徽土音」可核引文。徽州府同时构成新增的 qing-xinan（新安乡音）的全部范围，本条为省名泛称代理、qing-xinan 为其有界子区，两条在徽州府内有意重叠。几何取历史政区边界图层 Y1820 府州切片所列 13 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-anhui-dilizhi",
          "kind": "region",
          "name": "安徽（地理志）",
          "original": "安徽",
          "dialectName": "",
          "dialectNameBasis": "《清史稿》卷五九只记建置、疆域、山川、津梁、驿路，无风俗、方言、言语记载（逐字检索「風俗」「方言」「言語」「土音」「語音」均为 0 处），故不拟方言名",
          "coordinates": [
            [
              29.9291,
              117.1986
            ],
            [
              29.8344,
              117.0683
            ],
            [
              29.7831,
              117.1305
            ],
            [
              29.7143,
              117.1079
            ],
            [
              29.6857,
              116.9913
            ],
            [
              29.5733,
              116.8363
            ],
            [
              29.6014,
              116.7558
            ],
            [
              29.5674,
              116.7167
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.8698,
              116.8567
            ],
            [
              29.9693,
              116.8857
            ],
            [
              30.079,
              116.6242
            ],
            [
              29.9002,
              116.5333
            ],
            [
              29.8922,
              116.3767
            ],
            [
              29.7844,
              116.2568
            ],
            [
              29.8336,
              116.1998
            ],
            [
              29.8247,
              116.13
            ],
            [
              29.9655,
              116.0691
            ],
            [
              30.2068,
              116.0605
            ],
            [
              30.2982,
              115.9762
            ],
            [
              30.3162,
              115.8981
            ],
            [
              30.3848,
              115.8794
            ],
            [
              30.4272,
              115.9395
            ],
            [
              30.4552,
              115.8901
            ],
            [
              30.5887,
              115.8688
            ],
            [
              30.5979,
              115.8072
            ],
            [
              30.6741,
              115.7613
            ],
            [
              30.519,
              115.6332
            ],
            [
              30.5816,
              115.6141
            ],
            [
              30.5924,
              115.5535
            ],
            [
              30.7466,
              115.6181
            ],
            [
              30.8143,
              115.6108
            ],
            [
              30.7982,
              115.5401
            ],
            [
              30.83,
              115.5433
            ],
            [
              31.0082,
              115.7122
            ],
            [
              31.0643,
              115.7064
            ],
            [
              31.0893,
              115.7701
            ],
            [
              31.2123,
              115.6582
            ],
            [
              31.3637,
              115.6647
            ],
            [
              31.5429,
              115.7255
            ],
            [
              31.7521,
              115.8941
            ],
            [
              32.0758,
              115.935
            ],
            [
              32.4904,
              115.8754
            ],
            [
              32.4968,
              115.6857
            ],
            [
              32.4124,
              115.6551
            ],
            [
              32.4048,
              115.5453
            ],
            [
              32.5829,
              115.3991
            ],
            [
              32.5538,
              115.2977
            ],
            [
              32.5874,
              115.2971
            ],
            [
              32.597,
              115.1821
            ],
            [
              32.8567,
              115.1917
            ],
            [
              32.9854,
              114.8755
            ],
            [
              33.0215,
              114.9244
            ],
            [
              33.0884,
              114.8902
            ],
            [
              33.16,
              114.9315
            ],
            [
              33.0882,
              115.0262
            ],
            [
              33.1359,
              115.286
            ],
            [
              33.3287,
              115.3583
            ],
            [
              33.3794,
              115.3089
            ],
            [
              33.504,
              115.3399
            ],
            [
              33.5674,
              115.4359
            ],
            [
              33.5867,
              115.6323
            ],
            [
              33.7768,
              115.5609
            ],
            [
              33.7842,
              115.6107
            ],
            [
              33.872,
              115.6267
            ],
            [
              33.8825,
              115.5421
            ],
            [
              34.0672,
              115.6451
            ],
            [
              34.0743,
              115.7991
            ],
            [
              34.0062,
              115.8449
            ],
            [
              34.0342,
              115.8823
            ],
            [
              34.0035,
              115.9626
            ],
            [
              33.9114,
              115.9755
            ],
            [
              33.7094,
              116.156
            ],
            [
              33.8055,
              116.4306
            ],
            [
              33.8543,
              116.4368
            ],
            [
              33.9089,
              116.5592
            ],
            [
              33.8916,
              116.6363
            ],
            [
              34.0233,
              116.6011
            ],
            [
              34.0041,
              116.8583
            ],
            [
              33.9366,
              116.9916
            ],
            [
              33.9874,
              117.0395
            ],
            [
              33.9551,
              117.2498
            ],
            [
              33.8828,
              117.3428
            ],
            [
              33.9353,
              117.3994
            ],
            [
              34.0385,
              117.3963
            ],
            [
              34.0373,
              117.6148
            ],
            [
              33.8737,
              117.6422
            ],
            [
              33.739,
              117.7927
            ],
            [
              33.7644,
              118.112
            ],
            [
              33.6257,
              118.2005
            ],
            [
              33.6143,
              118.2977
            ],
            [
              33.2167,
              118.648
            ],
            [
              33.1555,
              118.5942
            ],
            [
              33.1612,
              118.8146
            ],
            [
              32.945,
              118.8861
            ],
            [
              32.9613,
              119.0127
            ],
            [
              32.8274,
              119.1014
            ],
            [
              32.8327,
              119.1784
            ],
            [
              32.6138,
              119.2137
            ],
            [
              32.5993,
              119.2842
            ],
            [
              32.5449,
              119.2669
            ],
            [
              32.4543,
              119.0773
            ],
            [
              32.5173,
              119.0288
            ],
            [
              32.5586,
              118.8849
            ],
            [
              32.5924,
              118.8986
            ],
            [
              32.5926,
              118.5704
            ],
            [
              32.4838,
              118.5463
            ],
            [
              32.2098,
              118.6333
            ],
            [
              32.1961,
              118.5019
            ],
            [
              32.1252,
              118.4937
            ],
            [
              32.0831,
              118.3881
            ],
            [
              31.9515,
              118.3596
            ],
            [
              31.8466,
              118.5021
            ],
            [
              31.7459,
              118.5251
            ],
            [
              31.7673,
              118.6242
            ],
            [
              31.733,
              118.6724
            ],
            [
              31.6482,
              118.6499
            ],
            [
              31.6366,
              118.7218
            ],
            [
              31.6856,
              118.7696
            ],
            [
              31.6265,
              118.7959
            ],
            [
              31.6207,
              118.8638
            ],
            [
              31.429,
              118.867
            ],
            [
              31.3046,
              118.698
            ],
            [
              31.2323,
              118.784
            ],
            [
              31.2356,
              119.0851
            ],
            [
              31.3048,
              119.1755
            ],
            [
              31.2538,
              119.2761
            ],
            [
              31.3018,
              119.3529
            ],
            [
              31.1816,
              119.386
            ],
            [
              31.1392,
              119.6325
            ],
            [
              30.8387,
              119.5707
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.6526,
              119.4397
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6175,
              119.2386
            ],
            [
              30.5398,
              119.2393
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.3639,
              118.9532
            ],
            [
              30.3257,
              118.8869
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.1625,
              118.8473
            ],
            [
              30.1556,
              118.8925
            ],
            [
              29.955,
              118.893
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.6377,
              118.5728
            ],
            [
              29.5176,
              118.4808
            ],
            [
              29.4799,
              118.3976
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.4269,
              118.3059
            ],
            [
              29.4212,
              118.2154
            ],
            [
              29.2882,
              118.1532
            ],
            [
              29.2816,
              118.0334
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.0287,
              117.5677
            ],
            [
              29.1255,
              117.4691
            ],
            [
              29.1652,
              117.4853
            ],
            [
              29.1385,
              117.4225
            ],
            [
              29.1977,
              117.3662
            ],
            [
              29.4016,
              117.4834
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.6143,
              117.6566
            ],
            [
              29.5868,
              117.5848
            ],
            [
              29.6235,
              117.51
            ],
            [
              29.6565,
              117.5256
            ],
            [
              29.6938,
              117.4473
            ],
            [
              29.8512,
              117.4157
            ],
            [
              29.8148,
              117.354
            ],
            [
              29.8524,
              117.3316
            ],
            [
              29.8334,
              117.2531
            ],
            [
              29.9113,
              117.2487
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-59"
          ],
          "basis": "以《清史稿》卷五九·志三十四地理六安徽「領府八，直隸州五，屬州四，縣五十一」所列安庆、庐州、凤阳、颍州、徽州、宁国、池州、太平八府与广德、滁州、和州、六安、泗州五直隶州为代理（属州四：无为州属庐州府，寿州、宿州属凤阳府，亳州属颍州府）；取今安徽省全境，与 qing-anhui 同一释地清单。证据 B 级（该卷无风俗、方言记载）。与 qing-anhui 的分工：qing-anhui 记《清稗类钞》「福建、安徽土音」的省名泛称，本条只作地理志政区代理，两条几何相同。"
        },
        {
          "id": "qing-zhejiang",
          "kind": "region",
          "name": "浙江·嘉湖（嘉兴府、湖州府）",
          "original": "浙江·嘉湖（嘉興府、湖州府）",
          "dialectName": "吴音",
          "dialectNameBasis": "《清稗类钞》「松江土音」条以嘉善、平湖为吴音区南缘",
          "coordinates": [
            [
              30.7585,
              120.498
            ],
            [
              30.8589,
              120.5819
            ],
            [
              30.8534,
              120.6465
            ],
            [
              30.8812,
              120.672
            ],
            [
              30.9005,
              120.7057
            ],
            [
              30.936,
              120.7038
            ],
            [
              30.9542,
              120.683
            ],
            [
              30.9727,
              120.702
            ],
            [
              30.9654,
              120.7397
            ],
            [
              30.9804,
              120.7623
            ],
            [
              30.9966,
              120.7678
            ],
            [
              31.0091,
              120.8047
            ],
            [
              31.008,
              120.8216
            ],
            [
              30.9839,
              120.8395
            ],
            [
              31.0142,
              120.8997
            ],
            [
              31.0258,
              120.958
            ],
            [
              31.0013,
              120.9954
            ],
            [
              30.9609,
              120.9857
            ],
            [
              30.9082,
              120.99
            ],
            [
              30.8951,
              120.9819
            ],
            [
              30.8906,
              121.0123
            ],
            [
              30.863,
              121.0094
            ],
            [
              30.8385,
              120.9866
            ],
            [
              30.8263,
              120.9852
            ],
            [
              30.838,
              121.009
            ],
            [
              30.826,
              121.0368
            ],
            [
              30.8492,
              121.0619
            ],
            [
              30.8526,
              121.115
            ],
            [
              30.8291,
              121.1326
            ],
            [
              30.8044,
              121.1177
            ],
            [
              30.7838,
              121.119
            ],
            [
              30.7746,
              121.1725
            ],
            [
              30.7835,
              121.202
            ],
            [
              30.781,
              121.2223
            ],
            [
              30.7556,
              121.2346
            ],
            [
              30.7338,
              121.264
            ],
            [
              30.7014,
              121.2681
            ],
            [
              30.6384,
              121.1562
            ],
            [
              30.6024,
              121.1401
            ],
            [
              30.5925,
              121.0454
            ],
            [
              30.5522,
              120.9832
            ],
            [
              30.4909,
              120.9362
            ],
            [
              30.452,
              120.9378
            ],
            [
              30.4426,
              120.9437
            ],
            [
              30.4399,
              120.9598
            ],
            [
              30.4291,
              120.9517
            ],
            [
              30.4291,
              120.9408
            ],
            [
              30.422,
              120.9446
            ],
            [
              30.4165,
              120.9361
            ],
            [
              30.4219,
              120.9191
            ],
            [
              30.4168,
              120.9059
            ],
            [
              30.4049,
              120.8999
            ],
            [
              30.3916,
              120.9082
            ],
            [
              30.3917,
              120.9182
            ],
            [
              30.3816,
              120.9143
            ],
            [
              30.3692,
              120.855
            ],
            [
              30.3499,
              120.8358
            ],
            [
              30.3716,
              120.8294
            ],
            [
              30.3829,
              120.8125
            ],
            [
              30.4197,
              120.8173
            ],
            [
              30.4537,
              120.7931
            ],
            [
              30.5043,
              120.7844
            ],
            [
              30.5073,
              120.7591
            ],
            [
              30.5268,
              120.7339
            ],
            [
              30.5362,
              120.6657
            ],
            [
              30.5527,
              120.6562
            ],
            [
              30.5341,
              120.6434
            ],
            [
              30.5223,
              120.5786
            ],
            [
              30.4882,
              120.5577
            ],
            [
              30.4838,
              120.518
            ],
            [
              30.5026,
              120.4686
            ],
            [
              30.4988,
              120.4256
            ],
            [
              30.481,
              120.4186
            ],
            [
              30.4961,
              120.3816
            ],
            [
              30.4795,
              120.3631
            ],
            [
              30.4749,
              120.3287
            ],
            [
              30.4792,
              120.3195
            ],
            [
              30.5063,
              120.3186
            ],
            [
              30.5142,
              120.3069
            ],
            [
              30.5068,
              120.2677
            ],
            [
              30.5073,
              120.21
            ],
            [
              30.5274,
              120.1938
            ],
            [
              30.4905,
              120.1913
            ],
            [
              30.4762,
              120.177
            ],
            [
              30.474,
              120.1539
            ],
            [
              30.4917,
              120.091
            ],
            [
              30.4932,
              120.0588
            ],
            [
              30.4609,
              120.0486
            ],
            [
              30.4472,
              120.0566
            ],
            [
              30.4459,
              120.0665
            ],
            [
              30.4326,
              120.0605
            ],
            [
              30.4354,
              120.0139
            ],
            [
              30.4453,
              119.9828
            ],
            [
              30.4345,
              119.9627
            ],
            [
              30.4582,
              119.9258
            ],
            [
              30.4596,
              119.8797
            ],
            [
              30.4953,
              119.8544
            ],
            [
              30.5102,
              119.8184
            ],
            [
              30.5103,
              119.8001
            ],
            [
              30.5401,
              119.7862
            ],
            [
              30.5555,
              119.712
            ],
            [
              30.5415,
              119.705
            ],
            [
              30.4437,
              119.7005
            ],
            [
              30.4075,
              119.677
            ],
            [
              30.4003,
              119.6544
            ],
            [
              30.4088,
              119.6311
            ],
            [
              30.4181,
              119.6275
            ],
            [
              30.4423,
              119.6476
            ],
            [
              30.4511,
              119.6461
            ],
            [
              30.4319,
              119.6199
            ],
            [
              30.4276,
              119.6009
            ],
            [
              30.4471,
              119.555
            ],
            [
              30.4095,
              119.5243
            ],
            [
              30.4182,
              119.4525
            ],
            [
              30.3932,
              119.4362
            ],
            [
              30.3814,
              119.411
            ],
            [
              30.3916,
              119.3774
            ],
            [
              30.4109,
              119.3645
            ],
            [
              30.42,
              119.3463
            ],
            [
              30.4417,
              119.3464
            ],
            [
              30.4617,
              119.3335
            ],
            [
              30.5106,
              119.3341
            ],
            [
              30.5337,
              119.3234
            ],
            [
              30.5361,
              119.3141
            ],
            [
              30.5229,
              119.2994
            ],
            [
              30.5152,
              119.2702
            ],
            [
              30.5437,
              119.2374
            ],
            [
              30.5821,
              119.2639
            ],
            [
              30.6109,
              119.2394
            ],
            [
              30.6196,
              119.2405
            ],
            [
              30.6241,
              119.3117
            ],
            [
              30.6719,
              119.3436
            ],
            [
              30.688,
              119.3809
            ],
            [
              30.6819,
              119.3974
            ],
            [
              30.6484,
              119.4104
            ],
            [
              30.6465,
              119.4287
            ],
            [
              30.7131,
              119.4851
            ],
            [
              30.7828,
              119.4856
            ],
            [
              30.7907,
              119.4966
            ],
            [
              30.7778,
              119.5122
            ],
            [
              30.7807,
              119.5265
            ],
            [
              30.8387,
              119.5707
            ],
            [
              30.8567,
              119.5727
            ],
            [
              30.8892,
              119.5549
            ],
            [
              30.9219,
              119.5607
            ],
            [
              30.9708,
              119.583
            ],
            [
              31.0164,
              119.6274
            ],
            [
              31.0876,
              119.6251
            ],
            [
              31.1155,
              119.6449
            ],
            [
              31.1392,
              119.6325
            ],
            [
              31.1515,
              119.6375
            ],
            [
              31.1671,
              119.6678
            ],
            [
              31.1584,
              119.6933
            ],
            [
              31.1729,
              119.7205
            ],
            [
              31.1826,
              119.7801
            ],
            [
              31.1641,
              119.7949
            ],
            [
              31.1787,
              119.8311
            ],
            [
              31.1682,
              119.8869
            ],
            [
              31.1726,
              119.9139
            ],
            [
              31.2201,
              119.9946
            ],
            [
              31.1618,
              119.9859
            ],
            [
              31.138,
              119.9947
            ],
            [
              31.0562,
              120.0611
            ],
            [
              31.0331,
              120.114
            ],
            [
              30.9963,
              120.2783
            ],
            [
              30.9602,
              120.3632
            ],
            [
              30.9483,
              120.3663
            ],
            [
              30.8988,
              120.3499
            ],
            [
              30.8852,
              120.3561
            ],
            [
              30.894,
              120.4106
            ],
            [
              30.9215,
              120.4082
            ],
            [
              30.9294,
              120.4174
            ],
            [
              30.8739,
              120.4442
            ],
            [
              30.8571,
              120.4364
            ],
            [
              30.8411,
              120.4539
            ],
            [
              30.8146,
              120.4496
            ],
            [
              30.7959,
              120.4705
            ],
            [
              30.7683,
              120.4807
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "由「浙江十一府＋定海直隶厅（今浙江省全境）」缩为嘉兴府、湖州府二府；dialectName 由「越语」改为「吴音」；原「越语」另立 qing-ningshao（宁绍）。几何取历史政区边界图层 Y1820 府州切片所列 2 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-jiangxi",
          "kind": "region",
          "name": "江西",
          "original": "江西",
          "dialectName": "江右乡音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「惟八閩、江右二省…較他處為稍難」",
          "coordinates": [
            [
              25.6902,
              116.0511
            ],
            [
              25.4636,
              115.9879
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.0219,
              115.8686
            ],
            [
              24.8778,
              115.896
            ],
            [
              24.9025,
              115.8122
            ],
            [
              24.7974,
              115.762
            ],
            [
              24.6881,
              115.7981
            ],
            [
              24.6651,
              115.7625
            ],
            [
              24.5651,
              115.8319
            ],
            [
              24.5402,
              115.7135
            ],
            [
              24.7805,
              115.4111
            ],
            [
              24.6631,
              115.1082
            ],
            [
              24.7056,
              115.0641
            ],
            [
              24.6627,
              114.9061
            ],
            [
              24.5602,
              114.8652
            ],
            [
              24.6133,
              114.7413
            ],
            [
              24.5295,
              114.7049
            ],
            [
              24.5778,
              114.654
            ],
            [
              24.4867,
              114.4264
            ],
            [
              24.5875,
              114.3524
            ],
            [
              24.5723,
              114.3035
            ],
            [
              24.628,
              114.275
            ],
            [
              24.6523,
              114.1873
            ],
            [
              24.7539,
              114.3314
            ],
            [
              24.9518,
              114.3906
            ],
            [
              25.0226,
              114.5291
            ],
            [
              25.0852,
              114.5578
            ],
            [
              25.1196,
              114.7261
            ],
            [
              25.1726,
              114.6773
            ],
            [
              25.2584,
              114.7385
            ],
            [
              25.4185,
              114.5397
            ],
            [
              25.3174,
              114.3822
            ],
            [
              25.3119,
              114.1184
            ],
            [
              25.2599,
              114.0182
            ],
            [
              25.3629,
              114.0346
            ],
            [
              25.4806,
              113.9376
            ],
            [
              25.5618,
              113.9859
            ],
            [
              25.7291,
              113.9107
            ],
            [
              25.8989,
              114.017
            ],
            [
              26.0709,
              114.0361
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1657,
              114.0789
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.3126,
              114.0315
            ],
            [
              26.3838,
              114.0288
            ],
            [
              26.4147,
              114.0822
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.9544,
              113.9233
            ],
            [
              27.0995,
              113.7667
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.4708,
              113.5866
            ],
            [
              27.5133,
              113.6221
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.9428,
              113.7564
            ],
            [
              28.0532,
              114.0307
            ],
            [
              28.177,
              113.988
            ],
            [
              28.1859,
              114.086
            ],
            [
              28.3291,
              114.2489
            ],
            [
              28.3959,
              114.2524
            ],
            [
              28.4373,
              114.1702
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.8255,
              114.1443
            ],
            [
              28.8442,
              114.0646
            ],
            [
              28.8975,
              114.0587
            ],
            [
              28.9703,
              113.952
            ],
            [
              29.0983,
              113.9485
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.366,
              114.2881
            ],
            [
              29.3273,
              114.3442
            ],
            [
              29.3257,
              114.5067
            ],
            [
              29.3988,
              114.6685
            ],
            [
              29.3662,
              114.7483
            ],
            [
              29.3983,
              114.8885
            ],
            [
              29.4775,
              114.937
            ],
            [
              29.449,
              114.8869
            ],
            [
              29.4862,
              114.8655
            ],
            [
              29.533,
              114.8973
            ],
            [
              29.5033,
              114.9492
            ],
            [
              29.574,
              114.9905
            ],
            [
              29.564,
              115.0918
            ],
            [
              29.5288,
              115.0697
            ],
            [
              29.4808,
              115.2029
            ],
            [
              29.5018,
              115.2994
            ],
            [
              29.5472,
              115.2983
            ],
            [
              29.5443,
              115.1577
            ],
            [
              29.6815,
              115.1026
            ],
            [
              29.6622,
              115.2609
            ],
            [
              29.6264,
              115.2838
            ],
            [
              29.742,
              115.4655
            ],
            [
              29.8416,
              115.5055
            ],
            [
              29.8622,
              115.7493
            ],
            [
              29.733,
              115.9066
            ],
            [
              29.8847,
              115.8981
            ],
            [
              29.852,
              115.9917
            ],
            [
              29.7472,
              115.999
            ],
            [
              29.8367,
              116.173
            ],
            [
              29.7844,
              116.2568
            ],
            [
              29.8922,
              116.3767
            ],
            [
              29.9053,
              116.5408
            ],
            [
              30.0561,
              116.586
            ],
            [
              30.0802,
              116.6436
            ],
            [
              29.952,
              116.8956
            ],
            [
              29.8141,
              116.8077
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.5674,
              116.7167
            ],
            [
              29.6014,
              116.7558
            ],
            [
              29.5733,
              116.8363
            ],
            [
              29.6857,
              116.9913
            ],
            [
              29.7143,
              117.1079
            ],
            [
              29.7831,
              117.1305
            ],
            [
              29.8344,
              117.0683
            ],
            [
              29.9298,
              117.2012
            ],
            [
              29.9113,
              117.2487
            ],
            [
              29.8334,
              117.2531
            ],
            [
              29.8524,
              117.3316
            ],
            [
              29.8148,
              117.354
            ],
            [
              29.8512,
              117.4157
            ],
            [
              29.6903,
              117.4489
            ],
            [
              29.6565,
              117.5256
            ],
            [
              29.5995,
              117.5361
            ],
            [
              29.5959,
              117.6763
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.4016,
              117.4834
            ],
            [
              29.1977,
              117.3662
            ],
            [
              29.1385,
              117.4225
            ],
            [
              29.1617,
              117.4894
            ],
            [
              29.1255,
              117.4691
            ],
            [
              29.0352,
              117.548
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.2858,
              118.0711
            ],
            [
              29.0981,
              118.0407
            ],
            [
              28.9934,
              118.0969
            ],
            [
              28.9821,
              118.1816
            ],
            [
              28.9097,
              118.195
            ],
            [
              28.9242,
              118.2584
            ],
            [
              28.8358,
              118.2972
            ],
            [
              28.7879,
              118.3796
            ],
            [
              28.3355,
              118.4814
            ],
            [
              28.2312,
              118.3172
            ],
            [
              28.1906,
              118.3695
            ],
            [
              28.1,
              118.3423
            ],
            [
              28.0585,
              118.1211
            ],
            [
              27.9665,
              118.0897
            ],
            [
              27.9911,
              118.0248
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.8064,
              117.7278
            ],
            [
              27.8736,
              117.5993
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8644,
              117.3454
            ],
            [
              27.9035,
              117.3208
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.6866,
              117.1019
            ],
            [
              27.6304,
              117.0949
            ],
            [
              27.6637,
              117.0207
            ],
            [
              27.5656,
              117.0158
            ],
            [
              27.569,
              117.0753
            ],
            [
              27.4462,
              117.1209
            ],
            [
              27.3362,
              117.0991
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.0252,
              116.9357
            ],
            [
              26.9898,
              116.6905
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.7114,
              116.5076
            ],
            [
              26.6455,
              116.5645
            ],
            [
              26.5683,
              116.5354
            ],
            [
              26.4774,
              116.6338
            ],
            [
              26.3858,
              116.602
            ],
            [
              26.4042,
              116.5132
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.1852,
              116.3913
            ],
            [
              26.1783,
              116.4627
            ],
            [
              26.1137,
              116.4832
            ],
            [
              26.0428,
              116.3856
            ],
            [
              25.9677,
              116.3616
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.7697,
              116.1728
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-xiyong-4"
          ],
          "basis": "范围为江西省域（南昌、饶州、广信、南康、九江、建昌、抚州、临江、瑞州、袁州、吉安、赣州、南安、宁都州）；更换依据：删去被误用的「江右之方言」，改引李渔《闲情偶寄》声容部·习技第四「正音」条。几何取历史政区边界图层 Y1820 府州切片所列 14 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-jiangxi-dilizhi",
          "kind": "region",
          "name": "江西（地理志）",
          "original": "江西",
          "dialectName": "",
          "dialectNameBasis": "《清史稿》卷六六只记建置、疆域、山川、津梁、驿路，无风俗、方言、言语记载（逐字检索「風俗」「方言」「言語」「土音」「語音」均为 0 处），故不拟方言名",
          "coordinates": [
            [
              25.6902,
              116.0511
            ],
            [
              25.4636,
              115.9879
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.0219,
              115.8686
            ],
            [
              24.8778,
              115.896
            ],
            [
              24.9025,
              115.8122
            ],
            [
              24.7974,
              115.762
            ],
            [
              24.6881,
              115.7981
            ],
            [
              24.6651,
              115.7625
            ],
            [
              24.5651,
              115.8319
            ],
            [
              24.5402,
              115.7135
            ],
            [
              24.7805,
              115.4111
            ],
            [
              24.6631,
              115.1082
            ],
            [
              24.7056,
              115.0641
            ],
            [
              24.6627,
              114.9061
            ],
            [
              24.5602,
              114.8652
            ],
            [
              24.6133,
              114.7413
            ],
            [
              24.5295,
              114.7049
            ],
            [
              24.5778,
              114.654
            ],
            [
              24.4867,
              114.4264
            ],
            [
              24.5875,
              114.3524
            ],
            [
              24.5723,
              114.3035
            ],
            [
              24.628,
              114.275
            ],
            [
              24.6523,
              114.1873
            ],
            [
              24.7539,
              114.3314
            ],
            [
              24.9518,
              114.3906
            ],
            [
              25.0226,
              114.5291
            ],
            [
              25.0852,
              114.5578
            ],
            [
              25.1196,
              114.7261
            ],
            [
              25.1726,
              114.6773
            ],
            [
              25.2584,
              114.7385
            ],
            [
              25.4185,
              114.5397
            ],
            [
              25.3174,
              114.3822
            ],
            [
              25.3119,
              114.1184
            ],
            [
              25.2599,
              114.0182
            ],
            [
              25.3629,
              114.0346
            ],
            [
              25.4806,
              113.9376
            ],
            [
              25.5618,
              113.9859
            ],
            [
              25.7291,
              113.9107
            ],
            [
              25.8989,
              114.017
            ],
            [
              26.0709,
              114.0361
            ],
            [
              26.1538,
              114.2282
            ],
            [
              26.2119,
              114.168
            ],
            [
              26.1657,
              114.0789
            ],
            [
              26.1685,
              113.9366
            ],
            [
              26.3126,
              114.0315
            ],
            [
              26.3838,
              114.0288
            ],
            [
              26.4147,
              114.0822
            ],
            [
              26.5779,
              114.1015
            ],
            [
              26.6621,
              113.8594
            ],
            [
              26.8071,
              113.835
            ],
            [
              26.9544,
              113.9233
            ],
            [
              27.0995,
              113.7667
            ],
            [
              27.3852,
              113.8712
            ],
            [
              27.3486,
              113.6116
            ],
            [
              27.4708,
              113.5866
            ],
            [
              27.5133,
              113.6221
            ],
            [
              27.5484,
              113.5737
            ],
            [
              27.8023,
              113.758
            ],
            [
              27.9428,
              113.7564
            ],
            [
              28.0532,
              114.0307
            ],
            [
              28.177,
              113.988
            ],
            [
              28.1859,
              114.086
            ],
            [
              28.3291,
              114.2489
            ],
            [
              28.3959,
              114.2524
            ],
            [
              28.4373,
              114.1702
            ],
            [
              28.4869,
              114.2083
            ],
            [
              28.5522,
              114.0783
            ],
            [
              28.8255,
              114.1443
            ],
            [
              28.8442,
              114.0646
            ],
            [
              28.8975,
              114.0587
            ],
            [
              28.9703,
              113.952
            ],
            [
              29.0983,
              113.9485
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.366,
              114.2881
            ],
            [
              29.3273,
              114.3442
            ],
            [
              29.3257,
              114.5067
            ],
            [
              29.3988,
              114.6685
            ],
            [
              29.3662,
              114.7483
            ],
            [
              29.3983,
              114.8885
            ],
            [
              29.4775,
              114.937
            ],
            [
              29.449,
              114.8869
            ],
            [
              29.4862,
              114.8655
            ],
            [
              29.533,
              114.8973
            ],
            [
              29.5033,
              114.9492
            ],
            [
              29.574,
              114.9905
            ],
            [
              29.564,
              115.0918
            ],
            [
              29.5288,
              115.0697
            ],
            [
              29.4808,
              115.2029
            ],
            [
              29.5018,
              115.2994
            ],
            [
              29.5472,
              115.2983
            ],
            [
              29.5443,
              115.1577
            ],
            [
              29.6815,
              115.1026
            ],
            [
              29.6622,
              115.2609
            ],
            [
              29.6264,
              115.2838
            ],
            [
              29.742,
              115.4655
            ],
            [
              29.8416,
              115.5055
            ],
            [
              29.8622,
              115.7493
            ],
            [
              29.733,
              115.9066
            ],
            [
              29.8847,
              115.8981
            ],
            [
              29.852,
              115.9917
            ],
            [
              29.7472,
              115.999
            ],
            [
              29.8367,
              116.173
            ],
            [
              29.7844,
              116.2568
            ],
            [
              29.8922,
              116.3767
            ],
            [
              29.9053,
              116.5408
            ],
            [
              30.0561,
              116.586
            ],
            [
              30.0802,
              116.6436
            ],
            [
              29.952,
              116.8956
            ],
            [
              29.8141,
              116.8077
            ],
            [
              29.6972,
              116.6496
            ],
            [
              29.5674,
              116.7167
            ],
            [
              29.6014,
              116.7558
            ],
            [
              29.5733,
              116.8363
            ],
            [
              29.6857,
              116.9913
            ],
            [
              29.7143,
              117.1079
            ],
            [
              29.7831,
              117.1305
            ],
            [
              29.8344,
              117.0683
            ],
            [
              29.9298,
              117.2012
            ],
            [
              29.9113,
              117.2487
            ],
            [
              29.8334,
              117.2531
            ],
            [
              29.8524,
              117.3316
            ],
            [
              29.8148,
              117.354
            ],
            [
              29.8512,
              117.4157
            ],
            [
              29.6903,
              117.4489
            ],
            [
              29.6565,
              117.5256
            ],
            [
              29.5995,
              117.5361
            ],
            [
              29.5959,
              117.6763
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.4016,
              117.4834
            ],
            [
              29.1977,
              117.3662
            ],
            [
              29.1385,
              117.4225
            ],
            [
              29.1617,
              117.4894
            ],
            [
              29.1255,
              117.4691
            ],
            [
              29.0352,
              117.548
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.2858,
              118.0711
            ],
            [
              29.0981,
              118.0407
            ],
            [
              28.9934,
              118.0969
            ],
            [
              28.9821,
              118.1816
            ],
            [
              28.9097,
              118.195
            ],
            [
              28.9242,
              118.2584
            ],
            [
              28.8358,
              118.2972
            ],
            [
              28.7879,
              118.3796
            ],
            [
              28.3355,
              118.4814
            ],
            [
              28.2312,
              118.3172
            ],
            [
              28.1906,
              118.3695
            ],
            [
              28.1,
              118.3423
            ],
            [
              28.0585,
              118.1211
            ],
            [
              27.9665,
              118.0897
            ],
            [
              27.9911,
              118.0248
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.8064,
              117.7278
            ],
            [
              27.8736,
              117.5993
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8644,
              117.3454
            ],
            [
              27.9035,
              117.3208
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.6866,
              117.1019
            ],
            [
              27.6304,
              117.0949
            ],
            [
              27.6637,
              117.0207
            ],
            [
              27.5656,
              117.0158
            ],
            [
              27.569,
              117.0753
            ],
            [
              27.4462,
              117.1209
            ],
            [
              27.3362,
              117.0991
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.0252,
              116.9357
            ],
            [
              26.9898,
              116.6905
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.7114,
              116.5076
            ],
            [
              26.6455,
              116.5645
            ],
            [
              26.5683,
              116.5354
            ],
            [
              26.4774,
              116.6338
            ],
            [
              26.3858,
              116.602
            ],
            [
              26.4042,
              116.5132
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.1852,
              116.3913
            ],
            [
              26.1783,
              116.4627
            ],
            [
              26.1137,
              116.4832
            ],
            [
              26.0428,
              116.3856
            ],
            [
              25.9677,
              116.3616
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.7697,
              116.1728
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-66"
          ],
          "basis": "以《清史稿》卷六六·志四十一地理十三江西「凡領府十三，直隸州一，廳四，州一，縣七十四」所列南昌、饶州、广信、南康、九江、建昌、抚州、临江、瑞州、袁州、吉安、赣州、南安十三府与宁都直隶州为代理（属厅四：铜鼓厅属瑞州府，莲花厅属吉安府，定南厅、虔南厅属赣州府；属州一：义宁州属南昌府）；取今江西省全境，与 qing-jiangxi 同一释地清单。证据 B 级（该卷无风俗、方言记载）。与 qing-jiangxi 的分工：qing-jiangxi 记李渔《闲情偶寄》「正音」条的江右乡音，本条只作地理志政区代理，两条几何相同。"
        },
        {
          "id": "qing-hubei",
          "kind": "region",
          "name": "湖北",
          "original": "湖北",
          "dialectName": "楚音（湖北）",
          "dialectNameBasis": "李渔《闲情偶寄》以「楚」为四方声音各别之地",
          "coordinates": [
            [
              30.0131,
              110.5007
            ],
            [
              29.7603,
              110.6302
            ],
            [
              29.6366,
              110.3629
            ],
            [
              29.7919,
              110.1087
            ],
            [
              29.7602,
              109.7749
            ],
            [
              29.6106,
              109.7151
            ],
            [
              29.6216,
              109.5147
            ],
            [
              29.5329,
              109.4293
            ],
            [
              29.1155,
              109.2416
            ],
            [
              29.2028,
              109.108
            ],
            [
              29.3954,
              109.065
            ],
            [
              29.3255,
              108.9093
            ],
            [
              29.6297,
              108.8765
            ],
            [
              29.6935,
              108.6751
            ],
            [
              29.851,
              108.6569
            ],
            [
              29.8777,
              108.5172
            ],
            [
              30.2537,
              108.5696
            ],
            [
              30.3842,
              108.3998
            ],
            [
              30.4903,
              108.4226
            ],
            [
              30.4934,
              108.5443
            ],
            [
              30.3477,
              108.6494
            ],
            [
              30.4234,
              108.7343
            ],
            [
              30.5912,
              108.6733
            ],
            [
              30.3793,
              108.973
            ],
            [
              30.4324,
              109.1217
            ],
            [
              30.5352,
              109.1404
            ],
            [
              30.6353,
              109.299
            ],
            [
              30.5039,
              109.3594
            ],
            [
              30.8525,
              109.7737
            ],
            [
              30.9016,
              110.0
            ],
            [
              30.8017,
              110.0669
            ],
            [
              30.9131,
              110.1447
            ],
            [
              31.3934,
              110.1395
            ],
            [
              31.5188,
              109.9728
            ],
            [
              31.5555,
              109.7239
            ],
            [
              31.7015,
              109.7282
            ],
            [
              31.733,
              109.5768
            ],
            [
              32.1049,
              109.6177
            ],
            [
              32.3025,
              109.4906
            ],
            [
              32.5998,
              109.6202
            ],
            [
              32.549,
              110.0128
            ],
            [
              32.635,
              110.2015
            ],
            [
              32.8106,
              110.1358
            ],
            [
              32.9096,
              109.7591
            ],
            [
              33.0717,
              109.7865
            ],
            [
              33.1537,
              109.4339
            ],
            [
              33.2772,
              109.6154
            ],
            [
              33.1609,
              110.2274
            ],
            [
              33.2567,
              110.5591
            ],
            [
              33.0975,
              110.706
            ],
            [
              33.2596,
              110.9779
            ],
            [
              32.6033,
              111.5536
            ],
            [
              32.6369,
              111.6353
            ],
            [
              32.3282,
              112.3182
            ],
            [
              32.4113,
              112.541
            ],
            [
              32.345,
              112.75
            ],
            [
              32.4295,
              113.2066
            ],
            [
              32.275,
              113.4175
            ],
            [
              32.4225,
              113.7207
            ],
            [
              32.2007,
              113.7784
            ],
            [
              32.099,
              113.7197
            ],
            [
              31.8532,
              113.837
            ],
            [
              31.8798,
              113.9248
            ],
            [
              31.7566,
              113.9807
            ],
            [
              31.8535,
              114.1824
            ],
            [
              31.7245,
              114.334
            ],
            [
              31.5031,
              114.2276
            ],
            [
              31.5916,
              114.6177
            ],
            [
              31.4621,
              114.8303
            ],
            [
              31.4722,
              115.0002
            ],
            [
              31.6055,
              115.157
            ],
            [
              31.5557,
              115.2302
            ],
            [
              31.4314,
              115.2094
            ],
            [
              31.3986,
              115.3799
            ],
            [
              31.1595,
              115.5577
            ],
            [
              31.1767,
              115.7232
            ],
            [
              31.0833,
              115.7675
            ],
            [
              30.8105,
              115.5359
            ],
            [
              30.8143,
              115.6108
            ],
            [
              30.7466,
              115.6181
            ],
            [
              30.5924,
              115.5535
            ],
            [
              30.519,
              115.6332
            ],
            [
              30.6741,
              115.7613
            ],
            [
              30.5887,
              115.8688
            ],
            [
              30.4272,
              115.9395
            ],
            [
              30.3162,
              115.8981
            ],
            [
              30.2068,
              116.0605
            ],
            [
              29.8247,
              116.13
            ],
            [
              29.7472,
              115.999
            ],
            [
              29.852,
              115.9917
            ],
            [
              29.8847,
              115.8981
            ],
            [
              29.733,
              115.9066
            ],
            [
              29.8622,
              115.7493
            ],
            [
              29.8416,
              115.5055
            ],
            [
              29.6264,
              115.2838
            ],
            [
              29.6815,
              115.1026
            ],
            [
              29.5443,
              115.1577
            ],
            [
              29.5472,
              115.2983
            ],
            [
              29.5018,
              115.2994
            ],
            [
              29.5751,
              114.9962
            ],
            [
              29.5007,
              114.9446
            ],
            [
              29.5297,
              114.8925
            ],
            [
              29.3958,
              114.8816
            ],
            [
              29.3257,
              114.5067
            ],
            [
              29.366,
              114.2881
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.0352,
              113.882
            ],
            [
              29.1054,
              113.8174
            ],
            [
              29.0877,
              113.6814
            ],
            [
              29.231,
              113.6914
            ],
            [
              29.2594,
              113.5969
            ],
            [
              29.4502,
              113.7453
            ],
            [
              29.5228,
              113.6254
            ],
            [
              29.5949,
              113.7327
            ],
            [
              29.7597,
              113.4839
            ],
            [
              29.4447,
              113.1364
            ],
            [
              29.5337,
              112.8805
            ],
            [
              29.7584,
              113.0234
            ],
            [
              29.8004,
              112.8871
            ],
            [
              29.5967,
              112.6784
            ],
            [
              29.6351,
              112.4434
            ],
            [
              29.4979,
              112.2809
            ],
            [
              29.6642,
              112.2391
            ],
            [
              29.6835,
              112.0612
            ],
            [
              29.7365,
              112.0719
            ],
            [
              29.7729,
              112.06
            ],
            [
              29.9112,
              111.7851
            ],
            [
              29.9187,
              111.3862
            ],
            [
              30.0432,
              111.2449
            ],
            [
              30.128,
              110.8506
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-xiyong-4",
            "xianqing-binbai-4"
          ],
          "basis": "范围为湖北省域（武昌、汉阳、黄州、安陆、德安、荆州、襄阳、郧阳、宜昌、施南、荆门州）；dialectName 由「楚方言（江汉）」改为「楚音（湖北）」，依据由推断改为李渔《闲情偶寄》可核引文。本条与 qing-hunan 同据《闲情偶寄》同一段「楚」材料，清代「楚」涵盖鄂湘两省，两条同源不同指、分属两省域，故并存。几何取历史政区边界图层 Y1820 府州切片所列 11 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-hubei-dilizhi",
          "kind": "region",
          "name": "湖北（地理志）",
          "original": "湖北",
          "dialectName": "",
          "dialectNameBasis": "《清史稿》卷六七只记建置、疆域、山川、津梁、驿路，无风俗、方言、言语记载（逐字检索「風俗」「方言」「言語」「土音」「語音」均为 0 处），故不拟方言名",
          "coordinates": [
            [
              30.0131,
              110.5007
            ],
            [
              29.7603,
              110.6302
            ],
            [
              29.6366,
              110.3629
            ],
            [
              29.7919,
              110.1087
            ],
            [
              29.7602,
              109.7749
            ],
            [
              29.6106,
              109.7151
            ],
            [
              29.6216,
              109.5147
            ],
            [
              29.5329,
              109.4293
            ],
            [
              29.1155,
              109.2416
            ],
            [
              29.2028,
              109.108
            ],
            [
              29.3954,
              109.065
            ],
            [
              29.3255,
              108.9093
            ],
            [
              29.6297,
              108.8765
            ],
            [
              29.6935,
              108.6751
            ],
            [
              29.851,
              108.6569
            ],
            [
              29.8777,
              108.5172
            ],
            [
              30.2537,
              108.5696
            ],
            [
              30.3842,
              108.3998
            ],
            [
              30.4903,
              108.4226
            ],
            [
              30.4934,
              108.5443
            ],
            [
              30.3477,
              108.6494
            ],
            [
              30.4234,
              108.7343
            ],
            [
              30.5912,
              108.6733
            ],
            [
              30.3793,
              108.973
            ],
            [
              30.4324,
              109.1217
            ],
            [
              30.5352,
              109.1404
            ],
            [
              30.6353,
              109.299
            ],
            [
              30.5039,
              109.3594
            ],
            [
              30.8525,
              109.7737
            ],
            [
              30.9016,
              110.0
            ],
            [
              30.8017,
              110.0669
            ],
            [
              30.9131,
              110.1447
            ],
            [
              31.3934,
              110.1395
            ],
            [
              31.5188,
              109.9728
            ],
            [
              31.5555,
              109.7239
            ],
            [
              31.7015,
              109.7282
            ],
            [
              31.733,
              109.5768
            ],
            [
              32.1049,
              109.6177
            ],
            [
              32.3025,
              109.4906
            ],
            [
              32.5998,
              109.6202
            ],
            [
              32.549,
              110.0128
            ],
            [
              32.635,
              110.2015
            ],
            [
              32.8106,
              110.1358
            ],
            [
              32.9096,
              109.7591
            ],
            [
              33.0717,
              109.7865
            ],
            [
              33.1537,
              109.4339
            ],
            [
              33.2772,
              109.6154
            ],
            [
              33.1609,
              110.2274
            ],
            [
              33.2567,
              110.5591
            ],
            [
              33.0975,
              110.706
            ],
            [
              33.2596,
              110.9779
            ],
            [
              32.6033,
              111.5536
            ],
            [
              32.6369,
              111.6353
            ],
            [
              32.3282,
              112.3182
            ],
            [
              32.4113,
              112.541
            ],
            [
              32.345,
              112.75
            ],
            [
              32.4295,
              113.2066
            ],
            [
              32.275,
              113.4175
            ],
            [
              32.4225,
              113.7207
            ],
            [
              32.2007,
              113.7784
            ],
            [
              32.099,
              113.7197
            ],
            [
              31.8532,
              113.837
            ],
            [
              31.8798,
              113.9248
            ],
            [
              31.7566,
              113.9807
            ],
            [
              31.8535,
              114.1824
            ],
            [
              31.7245,
              114.334
            ],
            [
              31.5031,
              114.2276
            ],
            [
              31.5916,
              114.6177
            ],
            [
              31.4621,
              114.8303
            ],
            [
              31.4722,
              115.0002
            ],
            [
              31.6055,
              115.157
            ],
            [
              31.5557,
              115.2302
            ],
            [
              31.4314,
              115.2094
            ],
            [
              31.3986,
              115.3799
            ],
            [
              31.1595,
              115.5577
            ],
            [
              31.1767,
              115.7232
            ],
            [
              31.0833,
              115.7675
            ],
            [
              30.8105,
              115.5359
            ],
            [
              30.8143,
              115.6108
            ],
            [
              30.7466,
              115.6181
            ],
            [
              30.5924,
              115.5535
            ],
            [
              30.519,
              115.6332
            ],
            [
              30.6741,
              115.7613
            ],
            [
              30.5887,
              115.8688
            ],
            [
              30.4272,
              115.9395
            ],
            [
              30.3162,
              115.8981
            ],
            [
              30.2068,
              116.0605
            ],
            [
              29.8247,
              116.13
            ],
            [
              29.7472,
              115.999
            ],
            [
              29.852,
              115.9917
            ],
            [
              29.8847,
              115.8981
            ],
            [
              29.733,
              115.9066
            ],
            [
              29.8622,
              115.7493
            ],
            [
              29.8416,
              115.5055
            ],
            [
              29.6264,
              115.2838
            ],
            [
              29.6815,
              115.1026
            ],
            [
              29.5443,
              115.1577
            ],
            [
              29.5472,
              115.2983
            ],
            [
              29.5018,
              115.2994
            ],
            [
              29.5751,
              114.9962
            ],
            [
              29.5007,
              114.9446
            ],
            [
              29.5297,
              114.8925
            ],
            [
              29.3958,
              114.8816
            ],
            [
              29.3257,
              114.5067
            ],
            [
              29.366,
              114.2881
            ],
            [
              29.2383,
              114.2437
            ],
            [
              29.2114,
              114.0614
            ],
            [
              29.0352,
              113.882
            ],
            [
              29.1054,
              113.8174
            ],
            [
              29.0877,
              113.6814
            ],
            [
              29.231,
              113.6914
            ],
            [
              29.2594,
              113.5969
            ],
            [
              29.4502,
              113.7453
            ],
            [
              29.5228,
              113.6254
            ],
            [
              29.5949,
              113.7327
            ],
            [
              29.7597,
              113.4839
            ],
            [
              29.4447,
              113.1364
            ],
            [
              29.5337,
              112.8805
            ],
            [
              29.7584,
              113.0234
            ],
            [
              29.8004,
              112.8871
            ],
            [
              29.5967,
              112.6784
            ],
            [
              29.6351,
              112.4434
            ],
            [
              29.4979,
              112.2809
            ],
            [
              29.6642,
              112.2391
            ],
            [
              29.6835,
              112.0612
            ],
            [
              29.7365,
              112.0719
            ],
            [
              29.7729,
              112.06
            ],
            [
              29.9112,
              111.7851
            ],
            [
              29.9187,
              111.3862
            ],
            [
              30.0432,
              111.2449
            ],
            [
              30.128,
              110.8506
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingshigao-67"
          ],
          "basis": "以《清史稿》卷六七·志四十二地理十四湖北「共領府十，直隸州一，直隸廳一，縣六十」所列武昌、汉阳、黄州、安陆、德安、荆州、襄阳、郧阳、宜昌、施南十府与荆门直隶州、鹤峰直隶厅为代理（属州：兴国州属武昌府，沔阳州属汉阳府，蕲州属黄州府，随州属德安府，均州属襄阳府，归州属宜昌府；属厅：夏口厅属汉阳府；安陆府领县四、无属州）；取今湖北省全境，与 qing-hubei 同一释地清单。证据 B 级（该卷无风俗、方言记载）。与 qing-hubei 的分工：qing-hubei 记李渔《闲情偶寄》「楚」条材料，本条只作地理志政区代理，两条几何相同。"
        },
        {
          "id": "qing-sichuan",
          "kind": "region",
          "name": "四川·成都府",
          "original": "四川·成都府",
          "dialectName": "成都言语",
          "dialectNameBasis": "《清稗类钞》立「成都方言」条",
          "coordinates": [
            [
              31.4182,
              103.7444
            ],
            [
              31.406,
              103.7356
            ],
            [
              31.3945,
              103.698
            ],
            [
              31.3613,
              103.6695
            ],
            [
              31.3545,
              103.5969
            ],
            [
              31.3341,
              103.569
            ],
            [
              31.2117,
              103.579
            ],
            [
              31.1793,
              103.5661
            ],
            [
              31.1747,
              103.5886
            ],
            [
              31.1683,
              103.5905
            ],
            [
              31.0448,
              103.5747
            ],
            [
              31.0376,
              103.57
            ],
            [
              31.0364,
              103.5526
            ],
            [
              31.0197,
              103.5415
            ],
            [
              31.0185,
              103.4808
            ],
            [
              30.9874,
              103.4511
            ],
            [
              30.9643,
              103.3841
            ],
            [
              30.934,
              103.3804
            ],
            [
              30.9141,
              103.4232
            ],
            [
              30.885,
              103.4407
            ],
            [
              30.8529,
              103.3574
            ],
            [
              30.8147,
              103.3092
            ],
            [
              30.838,
              103.2618
            ],
            [
              30.8486,
              103.1701
            ],
            [
              30.7971,
              103.1164
            ],
            [
              30.7763,
              103.1234
            ],
            [
              30.7632,
              103.1394
            ],
            [
              30.7437,
              103.1908
            ],
            [
              30.7525,
              103.2405
            ],
            [
              30.7209,
              103.2761
            ],
            [
              30.7265,
              103.3152
            ],
            [
              30.7123,
              103.3322
            ],
            [
              30.7339,
              103.3524
            ],
            [
              30.7319,
              103.4156
            ],
            [
              30.7165,
              103.4414
            ],
            [
              30.717,
              103.4821
            ],
            [
              30.6978,
              103.5283
            ],
            [
              30.6732,
              103.5509
            ],
            [
              30.634,
              103.5546
            ],
            [
              30.6109,
              103.5702
            ],
            [
              30.5446,
              103.5627
            ],
            [
              30.5373,
              103.5834
            ],
            [
              30.543,
              103.6147
            ],
            [
              30.5189,
              103.6319
            ],
            [
              30.5358,
              103.6635
            ],
            [
              30.5494,
              103.6688
            ],
            [
              30.5647,
              103.702
            ],
            [
              30.5458,
              103.7351
            ],
            [
              30.5238,
              103.7515
            ],
            [
              30.5029,
              103.7592
            ],
            [
              30.4931,
              103.7411
            ],
            [
              30.4535,
              103.732
            ],
            [
              30.4322,
              103.7039
            ],
            [
              30.3773,
              103.7472
            ],
            [
              30.3588,
              103.745
            ],
            [
              30.3482,
              103.7281
            ],
            [
              30.3409,
              103.728
            ],
            [
              30.3305,
              103.7731
            ],
            [
              30.353,
              103.797
            ],
            [
              30.3545,
              103.8618
            ],
            [
              30.3382,
              103.8807
            ],
            [
              30.3355,
              103.8964
            ],
            [
              30.3406,
              103.9101
            ],
            [
              30.3973,
              103.9305
            ],
            [
              30.3853,
              104.0043
            ],
            [
              30.39,
              104.0528
            ],
            [
              30.3662,
              104.0849
            ],
            [
              30.328,
              104.0851
            ],
            [
              30.2876,
              104.1396
            ],
            [
              30.2814,
              104.1568
            ],
            [
              30.3352,
              104.1893
            ],
            [
              30.3149,
              104.2262
            ],
            [
              30.289,
              104.221
            ],
            [
              30.2733,
              104.2408
            ],
            [
              30.246,
              104.2403
            ],
            [
              30.2399,
              104.2677
            ],
            [
              30.2146,
              104.2895
            ],
            [
              30.2071,
              104.3069
            ],
            [
              30.2053,
              104.3425
            ],
            [
              30.1726,
              104.3605
            ],
            [
              30.1573,
              104.3871
            ],
            [
              30.0938,
              104.4224
            ],
            [
              30.1037,
              104.4494
            ],
            [
              30.1267,
              104.4489
            ],
            [
              30.1805,
              104.485
            ],
            [
              30.1861,
              104.5033
            ],
            [
              30.1788,
              104.5231
            ],
            [
              30.2034,
              104.5233
            ],
            [
              30.1926,
              104.5541
            ],
            [
              30.2336,
              104.6088
            ],
            [
              30.2401,
              104.6533
            ],
            [
              30.2513,
              104.6568
            ],
            [
              30.2718,
              104.6473
            ],
            [
              30.2789,
              104.6818
            ],
            [
              30.3018,
              104.7056
            ],
            [
              30.2994,
              104.7701
            ],
            [
              30.2867,
              104.7967
            ],
            [
              30.2929,
              104.824
            ],
            [
              30.3209,
              104.8463
            ],
            [
              30.3666,
              104.8552
            ],
            [
              30.3705,
              104.8814
            ],
            [
              30.4275,
              104.8693
            ],
            [
              30.5103,
              104.8717
            ],
            [
              30.5282,
              104.8879
            ],
            [
              30.5518,
              104.8911
            ],
            [
              30.5661,
              104.8684
            ],
            [
              30.5934,
              104.8557
            ],
            [
              30.5909,
              104.8175
            ],
            [
              30.5989,
              104.8143
            ],
            [
              30.6225,
              104.8387
            ],
            [
              30.6351,
              104.8385
            ],
            [
              30.6452,
              104.8178
            ],
            [
              30.6755,
              104.8109
            ],
            [
              30.6925,
              104.7934
            ],
            [
              30.7198,
              104.7905
            ],
            [
              30.7301,
              104.7591
            ],
            [
              30.7721,
              104.7296
            ],
            [
              30.7812,
              104.7084
            ],
            [
              30.8159,
              104.6988
            ],
            [
              30.834,
              104.6685
            ],
            [
              30.863,
              104.5743
            ],
            [
              30.8893,
              104.5306
            ],
            [
              30.899,
              104.5229
            ],
            [
              30.9246,
              104.5228
            ],
            [
              30.94,
              104.4911
            ],
            [
              31.0008,
              104.4737
            ],
            [
              31.0257,
              104.4436
            ],
            [
              31.0287,
              104.4191
            ],
            [
              31.0477,
              104.3894
            ],
            [
              31.0571,
              104.3517
            ],
            [
              31.0955,
              104.3264
            ],
            [
              31.1467,
              104.2758
            ],
            [
              31.2164,
              104.2604
            ],
            [
              31.2455,
              104.2657
            ],
            [
              31.2647,
              104.2781
            ],
            [
              31.2783,
              104.3007
            ],
            [
              31.3183,
              104.3154
            ],
            [
              31.3514,
              104.3432
            ],
            [
              31.3787,
              104.3333
            ],
            [
              31.3876,
              104.3427
            ],
            [
              31.4074,
              104.3279
            ],
            [
              31.4568,
              104.2668
            ],
            [
              31.4654,
              104.2387
            ],
            [
              31.5248,
              104.1888
            ],
            [
              31.5226,
              104.1617
            ],
            [
              31.5002,
              104.1742
            ],
            [
              31.4913,
              104.1663
            ],
            [
              31.4862,
              104.1404
            ],
            [
              31.4659,
              104.122
            ],
            [
              31.4481,
              104.0633
            ],
            [
              31.4578,
              104.0464
            ],
            [
              31.5388,
              104.0175
            ],
            [
              31.5622,
              103.9952
            ],
            [
              31.5584,
              103.9568
            ],
            [
              31.5287,
              103.932
            ],
            [
              31.5355,
              103.9258
            ],
            [
              31.5614,
              103.9141
            ],
            [
              31.6235,
              103.9163
            ],
            [
              31.5572,
              103.8436
            ],
            [
              31.5261,
              103.8459
            ],
            [
              31.479,
              103.7957
            ],
            [
              31.4406,
              103.7915
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046",
            "xianqing-binbai-4"
          ],
          "basis": "由「四川十五府＋九直隶州＋三直隶厅（今四川、重庆全境）」缩为成都府一府，dialectName 由「蜀方言」改为文献原词「成都言语」。几何取历史政区边界图层 Y1820 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-guangxi",
          "kind": "region",
          "name": "广西·桂林正音（桂林府、柳州府、庆远府、平乐府）",
          "original": "廣西·桂林正音（桂林府、柳州府、慶遠府、平樂府）",
          "dialectName": "桂林正音",
          "dialectNameBasis": "《清稗类钞》「桂林正音」条：「自昭平以上，皆桂林正音，柳慶亦然」",
          "coordinates": [
            [
              25.2775,
              111.093
            ],
            [
              25.2162,
              111.0991
            ],
            [
              25.1603,
              110.9926
            ],
            [
              25.0507,
              110.9427
            ],
            [
              24.9224,
              110.9919
            ],
            [
              24.9442,
              111.0922
            ],
            [
              25.0311,
              111.0941
            ],
            [
              25.1454,
              111.2632
            ],
            [
              25.0969,
              111.3384
            ],
            [
              25.1327,
              111.3818
            ],
            [
              25.0219,
              111.4631
            ],
            [
              24.975,
              111.4258
            ],
            [
              24.8001,
              111.4743
            ],
            [
              24.6707,
              111.4327
            ],
            [
              24.639,
              111.5583
            ],
            [
              24.7854,
              111.7004
            ],
            [
              24.7397,
              112.0161
            ],
            [
              24.7161,
              111.9531
            ],
            [
              24.631,
              111.9211
            ],
            [
              24.5489,
              111.9964
            ],
            [
              24.4683,
              111.9808
            ],
            [
              24.3568,
              112.0553
            ],
            [
              24.2593,
              111.9742
            ],
            [
              24.2259,
              111.87
            ],
            [
              23.9763,
              111.9264
            ],
            [
              23.9496,
              111.8482
            ],
            [
              23.8205,
              111.808
            ],
            [
              23.8313,
              111.6587
            ],
            [
              23.9544,
              111.641
            ],
            [
              24.0292,
              111.5335
            ],
            [
              24.1426,
              111.5707
            ],
            [
              24.174,
              111.4994
            ],
            [
              24.0953,
              111.4691
            ],
            [
              24.0776,
              111.3914
            ],
            [
              23.9526,
              111.4074
            ],
            [
              23.8677,
              111.3613
            ],
            [
              23.9446,
              111.1512
            ],
            [
              23.7263,
              110.9537
            ],
            [
              23.6513,
              110.9515
            ],
            [
              23.71,
              110.8874
            ],
            [
              23.8969,
              110.8525
            ],
            [
              23.9521,
              110.7634
            ],
            [
              23.8854,
              110.7189
            ],
            [
              23.8582,
              110.6263
            ],
            [
              24.0542,
              110.4817
            ],
            [
              24.0139,
              110.4388
            ],
            [
              24.0512,
              110.3771
            ],
            [
              24.0209,
              110.305
            ],
            [
              23.8605,
              110.293
            ],
            [
              23.9126,
              110.2065
            ],
            [
              23.8633,
              110.1858
            ],
            [
              23.88,
              110.1376
            ],
            [
              23.7711,
              109.9832
            ],
            [
              23.6906,
              109.9434
            ],
            [
              23.7293,
              109.8691
            ],
            [
              23.6729,
              109.8528
            ],
            [
              23.8745,
              109.8291
            ],
            [
              23.8886,
              109.7679
            ],
            [
              23.8653,
              109.7378
            ],
            [
              23.7853,
              109.7656
            ],
            [
              23.795,
              109.7049
            ],
            [
              23.9268,
              109.6379
            ],
            [
              23.8321,
              109.5205
            ],
            [
              23.7779,
              109.5798
            ],
            [
              23.7083,
              109.5393
            ],
            [
              23.6582,
              109.592
            ],
            [
              23.5464,
              109.4692
            ],
            [
              23.3937,
              109.4781
            ],
            [
              23.3684,
              109.4201
            ],
            [
              23.4192,
              109.345
            ],
            [
              23.44,
              109.1221
            ],
            [
              23.5529,
              109.0962
            ],
            [
              23.6665,
              108.9638
            ],
            [
              23.8099,
              109.1551
            ],
            [
              24.0589,
              109.1204
            ],
            [
              24.0554,
              109.0511
            ],
            [
              23.9006,
              108.9992
            ],
            [
              23.9355,
              108.8951
            ],
            [
              23.8195,
              108.8016
            ],
            [
              23.8428,
              108.7063
            ],
            [
              23.9767,
              108.5948
            ],
            [
              23.9941,
              108.4966
            ],
            [
              24.1415,
              108.4799
            ],
            [
              24.2253,
              108.3866
            ],
            [
              24.2551,
              108.2132
            ],
            [
              24.2044,
              108.0955
            ],
            [
              24.1537,
              107.5677
            ],
            [
              24.079,
              107.4923
            ],
            [
              24.1996,
              107.1575
            ],
            [
              24.3221,
              107.1101
            ],
            [
              24.3413,
              106.9868
            ],
            [
              24.4664,
              106.996
            ],
            [
              24.5439,
              106.929
            ],
            [
              24.639,
              106.9499
            ],
            [
              24.8289,
              106.8997
            ],
            [
              25.0249,
              107.0502
            ],
            [
              25.1868,
              106.9799
            ],
            [
              25.3496,
              107.0093
            ],
            [
              25.4367,
              106.9596
            ],
            [
              25.5185,
              107.0665
            ],
            [
              25.5617,
              107.0589
            ],
            [
              25.6076,
              107.2246
            ],
            [
              25.5592,
              107.2284
            ],
            [
              25.4887,
              107.336
            ],
            [
              25.4287,
              107.3067
            ],
            [
              25.3955,
              107.4167
            ],
            [
              25.2916,
              107.4285
            ],
            [
              25.3027,
              107.4774
            ],
            [
              25.2164,
              107.471
            ],
            [
              25.318,
              107.6611
            ],
            [
              25.2005,
              107.6906
            ],
            [
              25.2438,
              107.7492
            ],
            [
              25.1243,
              107.7731
            ],
            [
              25.1233,
              107.8466
            ],
            [
              25.1992,
              107.998
            ],
            [
              25.205,
              108.1097
            ],
            [
              25.38,
              108.1325
            ],
            [
              25.4063,
              108.1824
            ],
            [
              25.441,
              108.1459
            ],
            [
              25.4269,
              108.2364
            ],
            [
              25.5329,
              108.3163
            ],
            [
              25.4407,
              108.4114
            ],
            [
              25.4519,
              108.4869
            ],
            [
              25.3238,
              108.5957
            ],
            [
              25.4667,
              108.5948
            ],
            [
              25.5218,
              108.6792
            ],
            [
              25.5738,
              108.6599
            ],
            [
              25.6221,
              108.7082
            ],
            [
              25.631,
              108.7801
            ],
            [
              25.5281,
              108.8051
            ],
            [
              25.5583,
              108.9343
            ],
            [
              25.5178,
              109.0281
            ],
            [
              25.548,
              109.0703
            ],
            [
              25.6476,
              109.0303
            ],
            [
              25.7365,
              109.0688
            ],
            [
              25.6734,
              108.9378
            ],
            [
              25.7121,
              108.8932
            ],
            [
              25.808,
              109.109
            ],
            [
              25.7501,
              109.1303
            ],
            [
              25.7656,
              109.1762
            ],
            [
              25.8072,
              109.1654
            ],
            [
              25.7248,
              109.2335
            ],
            [
              25.7384,
              109.33
            ],
            [
              25.8314,
              109.331
            ],
            [
              26.0325,
              109.4782
            ],
            [
              25.9988,
              109.5244
            ],
            [
              26.0487,
              109.6364
            ],
            [
              25.9871,
              109.7182
            ],
            [
              25.8834,
              109.6572
            ],
            [
              25.8778,
              109.8019
            ],
            [
              26.0202,
              109.7874
            ],
            [
              26.0339,
              109.8647
            ],
            [
              26.1987,
              109.962
            ],
            [
              26.1709,
              110.0815
            ],
            [
              26.0528,
              110.0603
            ],
            [
              26.0222,
              110.0933
            ],
            [
              26.0711,
              110.1921
            ],
            [
              25.968,
              110.2438
            ],
            [
              25.9759,
              110.3163
            ],
            [
              26.0972,
              110.3725
            ],
            [
              26.1797,
              110.5032
            ],
            [
              26.337,
              110.608
            ],
            [
              26.317,
              110.7371
            ],
            [
              26.2522,
              110.7568
            ],
            [
              26.2582,
              110.9173
            ],
            [
              26.3873,
              110.9658
            ],
            [
              26.3234,
              110.9927
            ],
            [
              26.26,
              111.2754
            ],
            [
              26.1167,
              111.2671
            ],
            [
              25.9773,
              111.1937
            ],
            [
              25.8976,
              111.2156
            ],
            [
              25.8544,
              111.2768
            ],
            [
              25.9017,
              111.3253
            ],
            [
              25.8699,
              111.4866
            ],
            [
              25.836,
              111.4198
            ],
            [
              25.7722,
              111.4349
            ],
            [
              25.7156,
              111.2996
            ],
            [
              25.6059,
              111.3342
            ],
            [
              25.4441,
              111.2915
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "由「广西十一府＋二直隶州＋二直隶厅（今广西全境）」缩为桂林府、柳州府、庆远府、平乐府四府；dialectName 由「桂语」改为「桂林正音」；粤东音部分另立 qing-guangxi-yue。几何取历史政区边界图层 Y1820 府州切片所列 4 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-yunnan",
          "kind": "region",
          "name": "云南",
          "original": "雲南",
          "dialectName": "",
          "dialectNameBasis": "本次未找到可核的清代方言材料，暂留政区代理待考：原拟名「滇南方言」只据《滇南同音字汇》的书名，本次未能核对该书作者、成书年代与内容；《清稗类钞》方言类的云南诸条均为苗语、彝语等非汉语记录，不得作为汉语方言依据",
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
          "dialectName": "黔音",
          "dialectNameBasis": "李渔《闲情偶寄》宾白第四：「晉、楚、燕、秦以至黔、蜀，在在皆然」",
          "coordinates": [
            [
              25.5135,
              108.2991
            ],
            [
              25.4269,
              108.2364
            ],
            [
              25.4375,
              108.1438
            ],
            [
              25.205,
              108.1097
            ],
            [
              25.1222,
              107.7779
            ],
            [
              25.318,
              107.6611
            ],
            [
              25.2213,
              107.465
            ],
            [
              25.3027,
              107.4774
            ],
            [
              25.4287,
              107.3067
            ],
            [
              25.4887,
              107.336
            ],
            [
              25.6076,
              107.2246
            ],
            [
              25.5712,
              107.0828
            ],
            [
              25.4367,
              106.9596
            ],
            [
              25.2438,
              106.9856
            ],
            [
              24.9646,
              106.148
            ],
            [
              24.7705,
              106.1726
            ],
            [
              24.6413,
              106.0207
            ],
            [
              24.7295,
              105.9293
            ],
            [
              24.7059,
              105.8077
            ],
            [
              24.8098,
              105.5068
            ],
            [
              24.936,
              105.4237
            ],
            [
              24.9984,
              105.1999
            ],
            [
              24.9192,
              105.0722
            ],
            [
              25.3999,
              104.848
            ],
            [
              25.5199,
              104.9108
            ],
            [
              25.6244,
              104.8592
            ],
            [
              25.6859,
              104.9435
            ],
            [
              26.0858,
              104.898
            ],
            [
              26.1371,
              104.6339
            ],
            [
              26.3004,
              104.578
            ],
            [
              26.3765,
              104.678
            ],
            [
              26.5686,
              104.5751
            ],
            [
              26.5904,
              104.4698
            ],
            [
              26.7136,
              104.4045
            ],
            [
              26.6236,
              104.3385
            ],
            [
              26.6465,
              104.1275
            ],
            [
              26.5189,
              104.0077
            ],
            [
              26.5389,
              103.8114
            ],
            [
              26.8088,
              103.6995
            ],
            [
              26.9541,
              103.7744
            ],
            [
              27.0685,
              103.6001
            ],
            [
              27.4441,
              103.9316
            ],
            [
              27.2711,
              104.1803
            ],
            [
              27.469,
              104.3581
            ],
            [
              27.3349,
              104.5403
            ],
            [
              27.3544,
              104.8139
            ],
            [
              27.2934,
              104.8639
            ],
            [
              27.42,
              105.0724
            ],
            [
              27.3762,
              105.1899
            ],
            [
              27.7089,
              105.3003
            ],
            [
              27.7664,
              105.396
            ],
            [
              27.7696,
              105.5043
            ],
            [
              27.6609,
              105.631
            ],
            [
              27.8174,
              106.3216
            ],
            [
              27.9761,
              106.3174
            ],
            [
              28.1374,
              106.1997
            ],
            [
              28.1253,
              105.9727
            ],
            [
              28.7046,
              106.0216
            ],
            [
              28.4818,
              106.3725
            ],
            [
              28.5733,
              106.3937
            ],
            [
              28.5408,
              106.4961
            ],
            [
              28.8374,
              106.4694
            ],
            [
              28.6626,
              106.6534
            ],
            [
              28.494,
              106.565
            ],
            [
              28.4539,
              106.7136
            ],
            [
              28.6237,
              106.7699
            ],
            [
              28.6315,
              106.8594
            ],
            [
              28.7429,
              106.8161
            ],
            [
              28.8101,
              106.8889
            ],
            [
              28.7684,
              106.9683
            ],
            [
              28.8798,
              107.0213
            ],
            [
              28.8941,
              107.1131
            ],
            [
              28.7719,
              107.2435
            ],
            [
              28.8568,
              107.3847
            ],
            [
              28.9508,
              107.4364
            ],
            [
              29.0935,
              107.3681
            ],
            [
              29.2033,
              107.4408
            ],
            [
              29.1425,
              107.6808
            ],
            [
              29.189,
              107.7528
            ],
            [
              28.9926,
              107.8092
            ],
            [
              29.0866,
              108.0731
            ],
            [
              29.0314,
              108.2345
            ],
            [
              29.0951,
              108.3033
            ],
            [
              28.792,
              108.3833
            ],
            [
              28.6816,
              108.332
            ],
            [
              28.6413,
              108.6315
            ],
            [
              28.3615,
              108.5741
            ],
            [
              28.3425,
              108.6696
            ],
            [
              28.4655,
              108.64
            ],
            [
              28.5007,
              108.7127
            ],
            [
              28.2006,
              108.7564
            ],
            [
              28.2463,
              108.8068
            ],
            [
              28.1639,
              108.991
            ],
            [
              28.194,
              109.0879
            ],
            [
              28.4124,
              109.15
            ],
            [
              28.5036,
              109.2701
            ],
            [
              28.3164,
              109.2686
            ],
            [
              28.2725,
              109.3786
            ],
            [
              28.0574,
              109.2964
            ],
            [
              28.0324,
              109.3733
            ],
            [
              27.9575,
              109.2991
            ],
            [
              27.7849,
              109.3114
            ],
            [
              27.7435,
              109.4329
            ],
            [
              27.5799,
              109.4517
            ],
            [
              27.427,
              109.2955
            ],
            [
              27.4484,
              109.1383
            ],
            [
              27.3149,
              108.9459
            ],
            [
              27.1371,
              108.8949
            ],
            [
              27.0834,
              108.7833
            ],
            [
              27.0003,
              108.8739
            ],
            [
              27.1566,
              109.2438
            ],
            [
              27.138,
              109.4682
            ],
            [
              26.7152,
              109.3814
            ],
            [
              26.7018,
              109.2794
            ],
            [
              26.5401,
              109.4042
            ],
            [
              26.3309,
              109.2671
            ],
            [
              26.256,
              109.3376
            ],
            [
              26.3138,
              109.4613
            ],
            [
              26.1207,
              109.5057
            ],
            [
              25.7384,
              109.33
            ],
            [
              25.7248,
              109.2335
            ],
            [
              25.8072,
              109.1654
            ],
            [
              25.7501,
              109.1303
            ],
            [
              25.808,
              109.109
            ],
            [
              25.7121,
              108.8932
            ],
            [
              25.7365,
              109.0688
            ],
            [
              25.5178,
              109.0281
            ],
            [
              25.5281,
              108.8051
            ],
            [
              25.631,
              108.7801
            ],
            [
              25.6221,
              108.7082
            ],
            [
              25.4667,
              108.5948
            ],
            [
              25.3238,
              108.5957
            ],
            [
              25.4519,
              108.4869
            ]
          ],
          "precision": "政区代理示意",
          "date": "清",
          "sources": [
            "xianqing-binbai-4"
          ],
          "basis": "范围为贵州省域（贵阳、安顺、都匀、镇远、思南、思州、铜仁、遵义、石阡、黎平、大定、兴义、平越州、松桃厅）；订正出处定位并把 dialectName 由「黔方言」改为「黔音」，据李渔《闲情偶寄》词曲部·宾白第四。几何取历史政区边界图层 Y1820 府州切片所列 14 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-kehua",
          "kind": "region",
          "name": "广东·客话区（南雄州、韶州府、连州、惠州府、嘉应州，及广州之花县、龙门、清远，潮州之大埔、丰顺）",
          "original": "廣東·客話區（南雄州、韶州府、連州、惠州府、嘉應州，及廣州之花縣、龍門、清遠，潮州之大埔、豐順）",
          "dialectName": "客话",
          "dialectNameBasis": "《清稗类钞》「廣東有客話」条：五属及七县「均操客話」",
          "coordinates": [
            [
              23.3333,
              113.9643
            ],
            [
              23.4835,
              113.9725
            ],
            [
              23.5167,
              113.8902
            ],
            [
              23.652,
              113.8166
            ],
            [
              23.7741,
              114.0405
            ],
            [
              23.9245,
              114.0337
            ],
            [
              23.9083,
              113.7956
            ],
            [
              24.0,
              113.7121
            ],
            [
              24.0618,
              113.7399
            ],
            [
              24.1145,
              113.6121
            ],
            [
              24.0545,
              113.5277
            ],
            [
              23.9654,
              113.5208
            ],
            [
              23.8952,
              113.3372
            ],
            [
              23.8558,
              113.3422
            ],
            [
              23.7466,
              113.6294
            ],
            [
              23.6708,
              113.5943
            ],
            [
              23.7028,
              113.5376
            ],
            [
              23.6253,
              113.4874
            ],
            [
              23.619,
              113.4023
            ],
            [
              23.5599,
              113.3412
            ],
            [
              23.5354,
              113.4365
            ],
            [
              23.431,
              113.465
            ],
            [
              23.4487,
              113.4154
            ],
            [
              23.4035,
              113.4036
            ],
            [
              23.3688,
              113.1898
            ],
            [
              23.2905,
              113.0745
            ],
            [
              23.2368,
              113.0717
            ],
            [
              23.2515,
              113.0385
            ],
            [
              23.3523,
              113.0341
            ],
            [
              23.3676,
              112.9809
            ],
            [
              23.4661,
              112.9653
            ],
            [
              23.5019,
              112.8928
            ],
            [
              23.5666,
              112.9132
            ],
            [
              23.5526,
              112.8019
            ],
            [
              23.6102,
              112.7515
            ],
            [
              23.6734,
              112.7736
            ],
            [
              23.6693,
              112.7331
            ],
            [
              23.8067,
              112.6946
            ],
            [
              23.8118,
              112.6479
            ],
            [
              23.9241,
              112.6828
            ],
            [
              23.9755,
              112.5165
            ],
            [
              24.117,
              112.4772
            ],
            [
              24.1311,
              112.4192
            ],
            [
              24.2715,
              112.4462
            ],
            [
              24.3299,
              112.383
            ],
            [
              24.4139,
              112.4807
            ],
            [
              24.4668,
              112.3669
            ],
            [
              24.6141,
              112.3889
            ],
            [
              24.7137,
              112.2647
            ],
            [
              24.8706,
              112.2748
            ],
            [
              24.9669,
              112.1088
            ],
            [
              25.1958,
              112.1907
            ],
            [
              25.1316,
              112.651
            ],
            [
              24.897,
              112.7739
            ],
            [
              24.8969,
              112.8554
            ],
            [
              24.9303,
              113.0009
            ],
            [
              25.0258,
              112.9716
            ],
            [
              25.0844,
              113.0065
            ],
            [
              25.1571,
              112.9602
            ],
            [
              25.1956,
              113.0277
            ],
            [
              25.2544,
              112.974
            ],
            [
              25.2477,
              112.8625
            ],
            [
              25.3316,
              112.8541
            ],
            [
              25.3024,
              112.9148
            ],
            [
              25.3484,
              113.0151
            ],
            [
              25.5152,
              113.2273
            ],
            [
              25.5203,
              113.2918
            ],
            [
              25.4471,
              113.3022
            ],
            [
              25.4007,
              113.3646
            ],
            [
              25.3659,
              113.5348
            ],
            [
              25.3135,
              113.5738
            ],
            [
              25.3631,
              113.7453
            ],
            [
              25.3281,
              113.8121
            ],
            [
              25.4364,
              113.8838
            ],
            [
              25.4573,
              113.9592
            ],
            [
              25.3632,
              114.0343
            ],
            [
              25.2548,
              114.0285
            ],
            [
              25.3122,
              114.1181
            ],
            [
              25.3177,
              114.3819
            ],
            [
              25.4188,
              114.5394
            ],
            [
              25.2799,
              114.7323
            ],
            [
              25.1729,
              114.677
            ],
            [
              25.1294,
              114.7316
            ],
            [
              25.0776,
              114.6437
            ],
            [
              25.0855,
              114.5575
            ],
            [
              25.0229,
              114.5288
            ],
            [
              24.9521,
              114.3903
            ],
            [
              24.7481,
              114.3264
            ],
            [
              24.7776,
              114.1986
            ],
            [
              24.6879,
              114.1634
            ],
            [
              24.5726,
              114.3032
            ],
            [
              24.5878,
              114.3522
            ],
            [
              24.487,
              114.4262
            ],
            [
              24.5781,
              114.6537
            ],
            [
              24.5299,
              114.7046
            ],
            [
              24.6137,
              114.741
            ],
            [
              24.5605,
              114.8649
            ],
            [
              24.663,
              114.9058
            ],
            [
              24.7059,
              115.0638
            ],
            [
              24.6634,
              115.1079
            ],
            [
              24.7808,
              115.4108
            ],
            [
              24.5405,
              115.7132
            ],
            [
              24.5654,
              115.8316
            ],
            [
              24.7463,
              115.7517
            ],
            [
              24.9028,
              115.8119
            ],
            [
              24.8781,
              115.8957
            ],
            [
              24.9358,
              115.8773
            ],
            [
              24.8527,
              116.0666
            ],
            [
              24.8651,
              116.1922
            ],
            [
              24.7927,
              116.2391
            ],
            [
              24.8744,
              116.3891
            ],
            [
              24.8407,
              116.4128
            ],
            [
              24.8016,
              116.3708
            ],
            [
              24.7127,
              116.4851
            ],
            [
              24.6092,
              116.5152
            ],
            [
              24.6621,
              116.8026
            ],
            [
              24.5458,
              116.7519
            ],
            [
              24.365,
              116.9068
            ],
            [
              24.2247,
              116.9302
            ],
            [
              24.124,
              116.762
            ],
            [
              24.109,
              116.6121
            ],
            [
              23.9928,
              116.6429
            ],
            [
              23.8756,
              116.5003
            ],
            [
              23.7591,
              116.4896
            ],
            [
              23.7798,
              116.4106
            ],
            [
              23.734,
              116.3611
            ],
            [
              23.7667,
              116.2722
            ],
            [
              23.6195,
              116.1452
            ],
            [
              23.6718,
              115.9788
            ],
            [
              23.625,
              115.891
            ],
            [
              23.6676,
              115.8354
            ],
            [
              23.5266,
              115.7445
            ],
            [
              23.0573,
              115.9541
            ],
            [
              22.9744,
              115.9362
            ],
            [
              22.9202,
              116.0727
            ],
            [
              22.8522,
              116.0747
            ],
            [
              22.8026,
              115.9478
            ],
            [
              22.8293,
              115.9693
            ],
            [
              22.8346,
              115.9588
            ],
            [
              22.7392,
              115.8163
            ],
            [
              22.8197,
              115.8183
            ],
            [
              22.8506,
              115.6991
            ],
            [
              22.882,
              115.6593
            ],
            [
              22.9025,
              115.6926
            ],
            [
              22.8478,
              115.5413
            ],
            [
              22.9241,
              115.4697
            ],
            [
              23.0659,
              115.5242
            ],
            [
              23.2091,
              115.5004
            ],
            [
              23.2416,
              115.4116
            ],
            [
              23.0008,
              115.1476
            ],
            [
              23.0048,
              115.0681
            ],
            [
              22.9147,
              114.9156
            ],
            [
              22.8015,
              114.9477
            ],
            [
              22.802,
              115.0419
            ],
            [
              22.757,
              115.0425
            ],
            [
              22.6913,
              114.9766
            ],
            [
              22.7761,
              114.9389
            ],
            [
              22.7637,
              114.8681
            ],
            [
              22.6811,
              114.9689
            ],
            [
              22.5556,
              114.9106
            ],
            [
              22.6069,
              114.8585
            ],
            [
              22.589,
              114.7464
            ],
            [
              22.7389,
              114.7429
            ],
            [
              22.791,
              114.8236
            ],
            [
              22.8431,
              114.7699
            ],
            [
              22.7792,
              114.7473
            ],
            [
              22.738,
              114.5224
            ],
            [
              22.7093,
              114.5695
            ],
            [
              22.7093,
              114.5194
            ],
            [
              22.6507,
              114.4942
            ],
            [
              22.6499,
              114.5742
            ],
            [
              22.6382,
              114.5106
            ],
            [
              22.6698,
              114.3168
            ],
            [
              22.6013,
              114.1597
            ],
            [
              22.7415,
              114.2059
            ],
            [
              22.786,
              114.1733
            ],
            [
              22.8218,
              114.2299
            ],
            [
              22.9854,
              114.2105
            ],
            [
              23.1019,
              114.0694
            ],
            [
              23.1167,
              113.848
            ],
            [
              23.1817,
              113.8902
            ],
            [
              23.3435,
              113.8861
            ]
          ],
          "precision": "政区代理示意",
          "date": "清末",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "按《清稗类钞》「廣東有客話」条所列单元建模：南雄州、韶州府、连州、惠州府、嘉应州五属，加广州府的花县、龙门、清远三县，加潮州府的大埔、丰顺二县；惠州府所辖陆丰县一并计入（《清稗类钞》只点名「惠州」属客话，海丰县则据《广东新语》归潮语区）。整区改用历史政区边界图层 1911 县级切片聚合（南雄州、韶州府、连州、惠州府减海丰县、嘉应州，加花县、龙门县、清远县、大埔县、丰顺县），县界据 1911 年图层，仅作拆分代理；单元清单见 data/historical-redraw-units.json，现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-ningshao",
          "kind": "region",
          "name": "浙江·宁绍（绍兴府、宁波府）",
          "original": "浙江·寧紹（紹興府、寧波府）",
          "dialectName": "越语",
          "dialectNameBasis": "李渔《闲情偶寄》宾白第四：「吳有吳音，越有越語」",
          "coordinates": [
            [
              29.4178,
              121.2271
            ],
            [
              29.3581,
              121.2224
            ],
            [
              29.3435,
              121.1996
            ],
            [
              29.3187,
              121.1826
            ],
            [
              29.3358,
              121.1203
            ],
            [
              29.3322,
              121.112
            ],
            [
              29.3123,
              121.1103
            ],
            [
              29.3059,
              121.1023
            ],
            [
              29.3185,
              121.0866
            ],
            [
              29.3206,
              121.0585
            ],
            [
              29.3062,
              121.0202
            ],
            [
              29.3199,
              121.0078
            ],
            [
              29.3204,
              120.9966
            ],
            [
              29.3081,
              120.9848
            ],
            [
              29.3094,
              120.9693
            ],
            [
              29.2831,
              120.9497
            ],
            [
              29.2963,
              120.9187
            ],
            [
              29.2945,
              120.9062
            ],
            [
              29.2344,
              120.8835
            ],
            [
              29.2484,
              120.8467
            ],
            [
              29.2324,
              120.8228
            ],
            [
              29.2319,
              120.7973
            ],
            [
              29.2221,
              120.7777
            ],
            [
              29.2297,
              120.7678
            ],
            [
              29.274,
              120.7795
            ],
            [
              29.2802,
              120.7521
            ],
            [
              29.306,
              120.7698
            ],
            [
              29.313,
              120.7515
            ],
            [
              29.3083,
              120.6989
            ],
            [
              29.342,
              120.6993
            ],
            [
              29.3279,
              120.6574
            ],
            [
              29.3512,
              120.5616
            ],
            [
              29.3624,
              120.551
            ],
            [
              29.3857,
              120.547
            ],
            [
              29.4084,
              120.5125
            ],
            [
              29.4837,
              120.4793
            ],
            [
              29.4729,
              120.4161
            ],
            [
              29.4587,
              120.406
            ],
            [
              29.4246,
              120.4015
            ],
            [
              29.3749,
              120.2903
            ],
            [
              29.3888,
              120.2673
            ],
            [
              29.4364,
              120.2724
            ],
            [
              29.4535,
              120.2561
            ],
            [
              29.4901,
              120.2603
            ],
            [
              29.5059,
              120.239
            ],
            [
              29.5109,
              120.2084
            ],
            [
              29.5441,
              120.2018
            ],
            [
              29.5441,
              120.1831
            ],
            [
              29.5157,
              120.1577
            ],
            [
              29.5165,
              120.1251
            ],
            [
              29.4994,
              120.0986
            ],
            [
              29.5017,
              120.0809
            ],
            [
              29.5108,
              120.0759
            ],
            [
              29.5328,
              120.0838
            ],
            [
              29.5435,
              120.054
            ],
            [
              29.5594,
              120.0396
            ],
            [
              29.5701,
              120.0161
            ],
            [
              29.5916,
              120.0035
            ],
            [
              29.7171,
              120.0285
            ],
            [
              29.7639,
              120.0175
            ],
            [
              29.7896,
              120.0264
            ],
            [
              29.8313,
              120.0266
            ],
            [
              29.8191,
              120.0898
            ],
            [
              29.8236,
              120.0965
            ],
            [
              29.8444,
              120.1001
            ],
            [
              29.8775,
              120.0736
            ],
            [
              29.8924,
              120.074
            ],
            [
              29.9448,
              120.1036
            ],
            [
              29.9745,
              120.1006
            ],
            [
              30.0078,
              120.127
            ],
            [
              30.0854,
              120.1276
            ],
            [
              30.1103,
              120.1752
            ],
            [
              30.1582,
              120.1209
            ],
            [
              30.1878,
              120.1183
            ],
            [
              30.2176,
              120.1873
            ],
            [
              30.2517,
              120.2245
            ],
            [
              30.2813,
              120.2846
            ],
            [
              30.2791,
              120.2968
            ],
            [
              30.248,
              120.3125
            ],
            [
              30.25,
              120.3503
            ],
            [
              30.2699,
              120.3812
            ],
            [
              30.2909,
              120.3975
            ],
            [
              30.3697,
              120.3992
            ],
            [
              30.3869,
              120.4944
            ],
            [
              30.3923,
              120.6131
            ],
            [
              30.3867,
              120.6529
            ],
            [
              30.3465,
              120.612
            ],
            [
              30.2564,
              120.6268
            ],
            [
              30.2146,
              120.6494
            ],
            [
              30.2019,
              120.6659
            ],
            [
              30.1628,
              120.6625
            ],
            [
              30.1377,
              120.6439
            ],
            [
              30.1462,
              120.6925
            ],
            [
              30.1247,
              120.8132
            ],
            [
              30.1413,
              120.8324
            ],
            [
              30.1918,
              120.9601
            ],
            [
              30.1898,
              120.97
            ],
            [
              30.1996,
              120.9754
            ],
            [
              30.2599,
              121.0769
            ],
            [
              30.2684,
              121.0812
            ],
            [
              30.3053,
              121.1657
            ],
            [
              30.3173,
              121.205
            ],
            [
              30.3076,
              121.3108
            ],
            [
              30.3138,
              121.3188
            ],
            [
              30.2903,
              121.3405
            ],
            [
              30.2837,
              121.3596
            ],
            [
              30.2889,
              121.3686
            ],
            [
              30.2805,
              121.3723
            ],
            [
              30.2505,
              121.4255
            ],
            [
              30.2024,
              121.4721
            ],
            [
              30.1862,
              121.5009
            ],
            [
              30.1086,
              121.5514
            ],
            [
              30.1035,
              121.5741
            ],
            [
              30.0602,
              121.5893
            ],
            [
              29.9571,
              121.6984
            ],
            [
              29.9678,
              121.7251
            ],
            [
              29.9605,
              121.7251
            ],
            [
              29.9714,
              121.7464
            ],
            [
              29.9725,
              121.7766
            ],
            [
              29.9677,
              121.7732
            ],
            [
              29.9672,
              121.7895
            ],
            [
              29.955,
              121.8093
            ],
            [
              29.9486,
              121.8069
            ],
            [
              29.9332,
              121.8234
            ],
            [
              29.9409,
              121.8501
            ],
            [
              29.9288,
              121.8443
            ],
            [
              29.919,
              121.9044
            ],
            [
              29.9054,
              121.9257
            ],
            [
              29.8912,
              121.9298
            ],
            [
              29.8933,
              122.0039
            ],
            [
              29.877,
              122.0115
            ],
            [
              29.8927,
              122.024
            ],
            [
              29.8877,
              122.0703
            ],
            [
              29.9097,
              122.1129
            ],
            [
              29.9019,
              122.1324
            ],
            [
              29.8806,
              122.1317
            ],
            [
              29.8518,
              122.0598
            ],
            [
              29.8327,
              122.0321
            ],
            [
              29.8221,
              121.9904
            ],
            [
              29.7883,
              121.9321
            ],
            [
              29.7464,
              121.9073
            ],
            [
              29.7583,
              121.8884
            ],
            [
              29.7758,
              121.8776
            ],
            [
              29.7376,
              121.8575
            ],
            [
              29.6985,
              121.8515
            ],
            [
              29.6667,
              121.7915
            ],
            [
              29.6115,
              121.7452
            ],
            [
              29.5898,
              121.7155
            ],
            [
              29.5985,
              121.6992
            ],
            [
              29.574,
              121.7065
            ],
            [
              29.5646,
              121.7015
            ],
            [
              29.5656,
              121.6862
            ],
            [
              29.55,
              121.6531
            ],
            [
              29.5785,
              121.6407
            ],
            [
              29.5484,
              121.6421
            ],
            [
              29.5489,
              121.6197
            ],
            [
              29.5398,
              121.5953
            ],
            [
              29.5508,
              121.5716
            ],
            [
              29.5075,
              121.5254
            ],
            [
              29.5082,
              121.517
            ],
            [
              29.5151,
              121.5225
            ],
            [
              29.557,
              121.5131
            ],
            [
              29.541,
              121.4839
            ],
            [
              29.5206,
              121.4707
            ],
            [
              29.5252,
              121.4597
            ],
            [
              29.5154,
              121.4475
            ],
            [
              29.5107,
              121.4176
            ],
            [
              29.5247,
              121.3954
            ],
            [
              29.4879,
              121.3583
            ],
            [
              29.4942,
              121.326
            ],
            [
              29.474,
              121.2969
            ],
            [
              29.4733,
              121.2746
            ],
            [
              29.4598,
              121.2527
            ]
          ],
          "precision": "政区代理示意",
          "date": "清康熙年间（李渔《闲情偶寄》，1671 年前后）",
          "sources": [
            "xianqing-binbai-4",
            "qingbaileichao-046"
          ],
          "basis": "把原 qing-zhejiang 的「越语」标签落到绍兴府、宁波府二府，与修订后的 qing-zhejiang（嘉湖·吴音）分开。几何取历史政区边界图层 Y1820 府州切片所列 2 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-hangzhou",
          "kind": "region",
          "name": "浙江·杭州府",
          "original": "浙江·杭州府",
          "dialectName": "武林乡音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「新安、武林二郡，較他處為稍難」",
          "coordinates": [
            [
              30.1625,
              118.8473
            ],
            [
              30.1538,
              118.8581
            ],
            [
              30.1636,
              118.8877
            ],
            [
              30.1556,
              118.8925
            ],
            [
              30.1398,
              118.8946
            ],
            [
              30.1081,
              118.866
            ],
            [
              30.0177,
              118.8995
            ],
            [
              30.0128,
              118.9236
            ],
            [
              30.0271,
              118.9579
            ],
            [
              30.0207,
              118.9915
            ],
            [
              30.0328,
              119.0194
            ],
            [
              30.0071,
              119.0383
            ],
            [
              30.0155,
              119.0772
            ],
            [
              30.0121,
              119.1029
            ],
            [
              29.9791,
              119.1105
            ],
            [
              29.9543,
              119.2384
            ],
            [
              29.945,
              119.2444
            ],
            [
              29.9535,
              119.2519
            ],
            [
              29.9994,
              119.2435
            ],
            [
              30.0101,
              119.2817
            ],
            [
              30.0006,
              119.3083
            ],
            [
              30.0094,
              119.3395
            ],
            [
              29.993,
              119.3764
            ],
            [
              29.9897,
              119.4092
            ],
            [
              29.995,
              119.4179
            ],
            [
              29.9769,
              119.4063
            ],
            [
              29.9701,
              119.4294
            ],
            [
              29.9877,
              119.4739
            ],
            [
              30.0411,
              119.4952
            ],
            [
              30.0466,
              119.516
            ],
            [
              30.0308,
              119.5582
            ],
            [
              30.0392,
              119.562
            ],
            [
              30.0195,
              119.589
            ],
            [
              30.0304,
              119.6063
            ],
            [
              30.0144,
              119.6143
            ],
            [
              29.9496,
              119.6117
            ],
            [
              29.9247,
              119.6321
            ],
            [
              29.9294,
              119.6564
            ],
            [
              29.9227,
              119.673
            ],
            [
              29.8963,
              119.6764
            ],
            [
              29.8778,
              119.693
            ],
            [
              29.8682,
              119.7235
            ],
            [
              29.8767,
              119.8178
            ],
            [
              29.8411,
              119.8482
            ],
            [
              29.844,
              119.8784
            ],
            [
              29.8053,
              119.8759
            ],
            [
              29.7941,
              119.8549
            ],
            [
              29.7693,
              119.8628
            ],
            [
              29.7661,
              119.8994
            ],
            [
              29.7472,
              119.9242
            ],
            [
              29.7607,
              119.9408
            ],
            [
              29.758,
              119.9523
            ],
            [
              29.7656,
              119.9708
            ],
            [
              29.7545,
              120.0004
            ],
            [
              29.7716,
              120.0231
            ],
            [
              29.8337,
              120.0284
            ],
            [
              29.8189,
              120.0919
            ],
            [
              29.8324,
              120.0991
            ],
            [
              29.8444,
              120.1001
            ],
            [
              29.8775,
              120.0736
            ],
            [
              29.8924,
              120.074
            ],
            [
              29.9448,
              120.1036
            ],
            [
              29.9745,
              120.1006
            ],
            [
              30.0078,
              120.127
            ],
            [
              30.0854,
              120.1276
            ],
            [
              30.1103,
              120.1752
            ],
            [
              30.1582,
              120.1209
            ],
            [
              30.181,
              120.1151
            ],
            [
              30.1931,
              120.1252
            ],
            [
              30.2176,
              120.1873
            ],
            [
              30.2517,
              120.2245
            ],
            [
              30.2813,
              120.2846
            ],
            [
              30.2791,
              120.2968
            ],
            [
              30.2579,
              120.3029
            ],
            [
              30.2456,
              120.3187
            ],
            [
              30.2547,
              120.3589
            ],
            [
              30.2909,
              120.3975
            ],
            [
              30.3514,
              120.3942
            ],
            [
              30.3729,
              120.403
            ],
            [
              30.3916,
              120.5531
            ],
            [
              30.3867,
              120.6529
            ],
            [
              30.4004,
              120.6645
            ],
            [
              30.3845,
              120.7222
            ],
            [
              30.349,
              120.7561
            ],
            [
              30.3482,
              120.7835
            ],
            [
              30.3331,
              120.788
            ],
            [
              30.343,
              120.7937
            ],
            [
              30.3567,
              120.822
            ],
            [
              30.3508,
              120.8327
            ],
            [
              30.3609,
              120.8346
            ],
            [
              30.3829,
              120.8125
            ],
            [
              30.4197,
              120.8173
            ],
            [
              30.4537,
              120.7931
            ],
            [
              30.5043,
              120.7844
            ],
            [
              30.5073,
              120.7591
            ],
            [
              30.5268,
              120.7339
            ],
            [
              30.5362,
              120.6657
            ],
            [
              30.5527,
              120.6562
            ],
            [
              30.5341,
              120.6434
            ],
            [
              30.5223,
              120.5786
            ],
            [
              30.4882,
              120.5577
            ],
            [
              30.4838,
              120.518
            ],
            [
              30.5026,
              120.4686
            ],
            [
              30.4988,
              120.4256
            ],
            [
              30.481,
              120.4186
            ],
            [
              30.4961,
              120.3816
            ],
            [
              30.4795,
              120.3631
            ],
            [
              30.4749,
              120.3287
            ],
            [
              30.4792,
              120.3195
            ],
            [
              30.5063,
              120.3186
            ],
            [
              30.5142,
              120.3069
            ],
            [
              30.5068,
              120.2677
            ],
            [
              30.5073,
              120.21
            ],
            [
              30.5274,
              120.1938
            ],
            [
              30.4905,
              120.1913
            ],
            [
              30.4762,
              120.177
            ],
            [
              30.474,
              120.1539
            ],
            [
              30.4917,
              120.091
            ],
            [
              30.4932,
              120.0588
            ],
            [
              30.4609,
              120.0486
            ],
            [
              30.4472,
              120.0566
            ],
            [
              30.4459,
              120.0665
            ],
            [
              30.4326,
              120.0605
            ],
            [
              30.4354,
              120.0139
            ],
            [
              30.4453,
              119.9828
            ],
            [
              30.4345,
              119.9627
            ],
            [
              30.4582,
              119.9258
            ],
            [
              30.4596,
              119.8797
            ],
            [
              30.4953,
              119.8544
            ],
            [
              30.5102,
              119.8184
            ],
            [
              30.5103,
              119.8001
            ],
            [
              30.5401,
              119.7862
            ],
            [
              30.556,
              119.7168
            ],
            [
              30.5535,
              119.7082
            ],
            [
              30.5415,
              119.705
            ],
            [
              30.4398,
              119.6995
            ],
            [
              30.4105,
              119.6813
            ],
            [
              30.4016,
              119.6653
            ],
            [
              30.4012,
              119.6409
            ],
            [
              30.413,
              119.6289
            ],
            [
              30.4511,
              119.6461
            ],
            [
              30.4319,
              119.6199
            ],
            [
              30.4276,
              119.6009
            ],
            [
              30.4471,
              119.555
            ],
            [
              30.4095,
              119.5243
            ],
            [
              30.4182,
              119.4525
            ],
            [
              30.3892,
              119.4315
            ],
            [
              30.3557,
              119.3642
            ],
            [
              30.3571,
              119.3483
            ],
            [
              30.376,
              119.3232
            ],
            [
              30.3487,
              119.2836
            ],
            [
              30.3461,
              119.2489
            ],
            [
              30.2953,
              119.2256
            ],
            [
              30.3117,
              119.1208
            ],
            [
              30.3294,
              119.0856
            ],
            [
              30.3082,
              119.0535
            ],
            [
              30.3103,
              119.0426
            ],
            [
              30.331,
              119.0032
            ],
            [
              30.3537,
              118.9781
            ],
            [
              30.363,
              118.9445
            ],
            [
              30.3167,
              118.8795
            ],
            [
              30.2858,
              118.8755
            ],
            [
              30.2626,
              118.8879
            ],
            [
              30.2344,
              118.8902
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.1911,
              118.9
            ]
          ],
          "precision": "政区代理示意",
          "date": "清康熙年间（李渔《闲情偶寄》，1671 年前后）",
          "sources": [
            "xianqing-xiyong-4"
          ],
          "basis": "以杭州府一府建模，对应李渔《闲情偶寄》声容部·习技第四「正音」条所说的「武林」。几何取历史政区边界图层 Y1820 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-xinan",
          "kind": "region",
          "name": "安徽·徽州府",
          "original": "安徽·徽州府",
          "dialectName": "新安乡音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「新安、武林二郡，較他處為稍難」",
          "coordinates": [
            [
              29.5053,
              118.4026
            ],
            [
              29.5119,
              118.4645
            ],
            [
              29.5204,
              118.4837
            ],
            [
              29.5665,
              118.4959
            ],
            [
              29.6377,
              118.5728
            ],
            [
              29.6526,
              118.6154
            ],
            [
              29.6485,
              118.6436
            ],
            [
              29.6997,
              118.6914
            ],
            [
              29.7164,
              118.7228
            ],
            [
              29.7504,
              118.7425
            ],
            [
              29.8042,
              118.7309
            ],
            [
              29.818,
              118.7365
            ],
            [
              29.8228,
              118.7549
            ],
            [
              29.8423,
              118.7502
            ],
            [
              29.8503,
              118.7605
            ],
            [
              29.8437,
              118.7718
            ],
            [
              29.848,
              118.78
            ],
            [
              29.8915,
              118.8314
            ],
            [
              29.9096,
              118.8415
            ],
            [
              29.9413,
              118.8354
            ],
            [
              29.9511,
              118.8919
            ],
            [
              30.0141,
              118.8888
            ],
            [
              30.0267,
              118.8986
            ],
            [
              30.1081,
              118.866
            ],
            [
              30.1398,
              118.8946
            ],
            [
              30.1556,
              118.8925
            ],
            [
              30.1636,
              118.8877
            ],
            [
              30.1538,
              118.8581
            ],
            [
              30.1625,
              118.8473
            ],
            [
              30.1911,
              118.9
            ],
            [
              30.2144,
              118.9214
            ],
            [
              30.2344,
              118.8902
            ],
            [
              30.2626,
              118.8879
            ],
            [
              30.2858,
              118.8755
            ],
            [
              30.3167,
              118.8795
            ],
            [
              30.3062,
              118.8457
            ],
            [
              30.2885,
              118.8191
            ],
            [
              30.2875,
              118.7828
            ],
            [
              30.2487,
              118.7583
            ],
            [
              30.2402,
              118.7284
            ],
            [
              30.2481,
              118.6989
            ],
            [
              30.2618,
              118.6878
            ],
            [
              30.2544,
              118.6818
            ],
            [
              30.2577,
              118.666
            ],
            [
              30.2782,
              118.6608
            ],
            [
              30.3347,
              118.6675
            ],
            [
              30.3397,
              118.6584
            ],
            [
              30.3344,
              118.641
            ],
            [
              30.2719,
              118.5962
            ],
            [
              30.2588,
              118.5956
            ],
            [
              30.2473,
              118.5688
            ],
            [
              30.2252,
              118.5515
            ],
            [
              30.2113,
              118.4839
            ],
            [
              30.2181,
              118.4433
            ],
            [
              30.2053,
              118.4305
            ],
            [
              30.1831,
              118.4288
            ],
            [
              30.1255,
              118.3846
            ],
            [
              30.1254,
              118.3573
            ],
            [
              30.1111,
              118.3464
            ],
            [
              30.0964,
              118.3138
            ],
            [
              30.1499,
              118.2522
            ],
            [
              30.1465,
              118.1494
            ],
            [
              30.1338,
              118.1308
            ],
            [
              30.0907,
              118.1093
            ],
            [
              30.0843,
              118.0601
            ],
            [
              30.0681,
              118.0169
            ],
            [
              30.0729,
              117.9829
            ],
            [
              30.0503,
              117.9478
            ],
            [
              30.0626,
              117.8199
            ],
            [
              30.0529,
              117.7818
            ],
            [
              30.0451,
              117.6591
            ],
            [
              30.0523,
              117.5915
            ],
            [
              30.0358,
              117.5401
            ],
            [
              30.0497,
              117.526
            ],
            [
              30.0373,
              117.4943
            ],
            [
              30.0401,
              117.4566
            ],
            [
              30.023,
              117.431
            ],
            [
              30.0338,
              117.3958
            ],
            [
              30.0291,
              117.3857
            ],
            [
              30.0113,
              117.3793
            ],
            [
              30.0104,
              117.3447
            ],
            [
              29.9729,
              117.1993
            ],
            [
              29.9298,
              117.2012
            ],
            [
              29.9174,
              117.2413
            ],
            [
              29.9033,
              117.2523
            ],
            [
              29.883,
              117.2568
            ],
            [
              29.8484,
              117.2444
            ],
            [
              29.837,
              117.248
            ],
            [
              29.8251,
              117.2875
            ],
            [
              29.8414,
              117.2949
            ],
            [
              29.8524,
              117.3316
            ],
            [
              29.8148,
              117.354
            ],
            [
              29.8202,
              117.3708
            ],
            [
              29.8458,
              117.3789
            ],
            [
              29.8525,
              117.4136
            ],
            [
              29.8368,
              117.4196
            ],
            [
              29.7974,
              117.4046
            ],
            [
              29.7633,
              117.4295
            ],
            [
              29.7513,
              117.45
            ],
            [
              29.6938,
              117.4473
            ],
            [
              29.6636,
              117.4819
            ],
            [
              29.6666,
              117.5081
            ],
            [
              29.6565,
              117.5256
            ],
            [
              29.6366,
              117.5093
            ],
            [
              29.6235,
              117.51
            ],
            [
              29.6147,
              117.5275
            ],
            [
              29.5995,
              117.5361
            ],
            [
              29.5868,
              117.5848
            ],
            [
              29.6159,
              117.6371
            ],
            [
              29.6143,
              117.6566
            ],
            [
              29.5994,
              117.6641
            ],
            [
              29.5959,
              117.6763
            ],
            [
              29.5583,
              117.6856
            ],
            [
              29.5514,
              117.7027
            ],
            [
              29.4505,
              117.5452
            ],
            [
              29.4088,
              117.5095
            ],
            [
              29.4016,
              117.4834
            ],
            [
              29.3637,
              117.4761
            ],
            [
              29.3489,
              117.4853
            ],
            [
              29.313,
              117.4267
            ],
            [
              29.279,
              117.4475
            ],
            [
              29.2381,
              117.3831
            ],
            [
              29.2159,
              117.3801
            ],
            [
              29.1977,
              117.3662
            ],
            [
              29.1501,
              117.3933
            ],
            [
              29.1385,
              117.4225
            ],
            [
              29.1407,
              117.4319
            ],
            [
              29.1621,
              117.4417
            ],
            [
              29.1617,
              117.4894
            ],
            [
              29.152,
              117.4931
            ],
            [
              29.1338,
              117.4674
            ],
            [
              29.1255,
              117.4691
            ],
            [
              29.1042,
              117.498
            ],
            [
              29.0863,
              117.4966
            ],
            [
              29.0599,
              117.5144
            ],
            [
              29.0589,
              117.5307
            ],
            [
              29.0448,
              117.5377
            ],
            [
              29.0279,
              117.563
            ],
            [
              29.033,
              117.5764
            ],
            [
              29.0541,
              117.591
            ],
            [
              29.0443,
              117.6172
            ],
            [
              29.0633,
              117.6317
            ],
            [
              29.0795,
              117.6872
            ],
            [
              29.0878,
              117.6921
            ],
            [
              29.0754,
              117.7099
            ],
            [
              29.0772,
              117.7473
            ],
            [
              29.0929,
              117.7662
            ],
            [
              29.0946,
              117.7838
            ],
            [
              29.1154,
              117.8209
            ],
            [
              29.1395,
              117.8339
            ],
            [
              29.151,
              117.9125
            ],
            [
              29.1737,
              117.9232
            ],
            [
              29.1902,
              117.9623
            ],
            [
              29.2124,
              117.983
            ],
            [
              29.2447,
              117.9932
            ],
            [
              29.2556,
              118.026
            ],
            [
              29.2816,
              118.0334
            ],
            [
              29.2767,
              118.0545
            ],
            [
              29.2943,
              118.0776
            ],
            [
              29.2873,
              118.0924
            ],
            [
              29.2954,
              118.112
            ],
            [
              29.2871,
              118.1448
            ],
            [
              29.2988,
              118.1662
            ],
            [
              29.3183,
              118.1645
            ],
            [
              29.354,
              118.2074
            ],
            [
              29.395,
              118.1898
            ],
            [
              29.433,
              118.2356
            ],
            [
              29.4269,
              118.3059
            ],
            [
              29.4431,
              118.3117
            ],
            [
              29.483,
              118.302
            ],
            [
              29.4963,
              118.3122
            ],
            [
              29.4799,
              118.3472
            ],
            [
              29.4899,
              118.3819
            ],
            [
              29.4799,
              118.3976
            ]
          ],
          "precision": "政区代理示意",
          "date": "清康熙年间（李渔《闲情偶寄》，1671 年前后）",
          "sources": [
            "xianqing-xiyong-4"
          ],
          "basis": "以徽州府一府建模，对应李渔《闲情偶寄》声容部·习技第四「正音」条所说的「新安」；作为 qing-anhui（安徽土音，省名泛称代理）的有界子区，两条在徽州府内有意重叠。几何取历史政区边界图层 Y1820 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-fujian",
          "kind": "region",
          "name": "福建（八闽）",
          "original": "福建（八閩）",
          "dialectName": "八闽乡音",
          "dialectNameBasis": "李渔《闲情偶寄》「正音」：「惟八閩、江右二省…較他處為稍難」",
          "coordinates": [
            [
              24.4494,
              118.0397
            ],
            [
              24.4797,
              117.7757
            ],
            [
              24.3759,
              117.9022
            ],
            [
              24.414,
              118.0585
            ],
            [
              24.3325,
              118.0196
            ],
            [
              24.3598,
              118.0979
            ],
            [
              24.2722,
              118.1388
            ],
            [
              24.1589,
              117.9715
            ],
            [
              24.2295,
              117.9579
            ],
            [
              24.1918,
              117.9115
            ],
            [
              24.0395,
              117.9051
            ],
            [
              23.9045,
              117.7495
            ],
            [
              24.0122,
              117.7978
            ],
            [
              24.0447,
              117.7093
            ],
            [
              23.722,
              117.5912
            ],
            [
              23.8863,
              117.5984
            ],
            [
              23.9438,
              117.3864
            ],
            [
              23.866,
              117.5046
            ],
            [
              23.7383,
              117.4342
            ],
            [
              23.7378,
              117.5355
            ],
            [
              23.6484,
              117.4216
            ],
            [
              23.5802,
              117.4387
            ],
            [
              23.572,
              117.3143
            ],
            [
              23.6724,
              117.4148
            ],
            [
              23.6836,
              117.3384
            ],
            [
              23.7906,
              117.3956
            ],
            [
              23.7782,
              117.2871
            ],
            [
              23.6084,
              117.2528
            ],
            [
              23.691,
              117.2328
            ],
            [
              23.6213,
              117.1904
            ],
            [
              23.7106,
              117.0427
            ],
            [
              24.0769,
              116.9215
            ],
            [
              24.1811,
              116.9891
            ],
            [
              24.5455,
              116.7522
            ],
            [
              24.6776,
              116.7934
            ],
            [
              24.6089,
              116.5156
            ],
            [
              24.8741,
              116.3894
            ],
            [
              24.7924,
              116.2394
            ],
            [
              24.8648,
              116.1925
            ],
            [
              24.9286,
              115.8844
            ],
            [
              25.054,
              115.9267
            ],
            [
              25.2128,
              115.8518
            ],
            [
              25.325,
              116.0074
            ],
            [
              25.6902,
              116.0511
            ],
            [
              25.7772,
              116.1747
            ],
            [
              25.8613,
              116.1261
            ],
            [
              25.9677,
              116.3616
            ],
            [
              26.1271,
              116.4874
            ],
            [
              26.1852,
              116.3913
            ],
            [
              26.2714,
              116.3949
            ],
            [
              26.4042,
              116.5132
            ],
            [
              26.3858,
              116.602
            ],
            [
              26.4774,
              116.6338
            ],
            [
              26.7114,
              116.5076
            ],
            [
              26.8432,
              116.5444
            ],
            [
              26.9898,
              116.6905
            ],
            [
              27.0252,
              116.9357
            ],
            [
              27.2769,
              117.1628
            ],
            [
              27.6637,
              117.0207
            ],
            [
              27.6882,
              117.1986
            ],
            [
              27.7786,
              117.2954
            ],
            [
              27.8748,
              117.282
            ],
            [
              27.9917,
              117.5179
            ],
            [
              27.8067,
              117.7358
            ],
            [
              27.9501,
              117.8522
            ],
            [
              27.9665,
              118.0897
            ],
            [
              28.0585,
              118.1211
            ],
            [
              28.0958,
              118.3372
            ],
            [
              28.2756,
              118.3744
            ],
            [
              28.2411,
              118.4858
            ],
            [
              28.3121,
              118.7091
            ],
            [
              28.2408,
              118.8031
            ],
            [
              28.0561,
              118.7123
            ],
            [
              27.7171,
              118.8918
            ],
            [
              27.4674,
              118.9011
            ],
            [
              27.4868,
              119.1195
            ],
            [
              27.4244,
              119.2401
            ],
            [
              27.5293,
              119.462
            ],
            [
              27.6601,
              119.4896
            ],
            [
              27.6767,
              119.625
            ],
            [
              27.3096,
              119.7656
            ],
            [
              27.4345,
              120.2497
            ],
            [
              27.3957,
              120.347
            ],
            [
              27.1662,
              120.4359
            ],
            [
              27.2502,
              120.3666
            ],
            [
              27.2325,
              120.2977
            ],
            [
              27.3209,
              120.2875
            ],
            [
              27.2794,
              120.187
            ],
            [
              27.2134,
              120.1836
            ],
            [
              27.2385,
              120.3588
            ],
            [
              27.1731,
              120.3453
            ],
            [
              27.1541,
              120.443
            ],
            [
              27.0832,
              120.3835
            ],
            [
              27.1287,
              120.2545
            ],
            [
              26.9958,
              120.2688
            ],
            [
              26.9772,
              120.17
            ],
            [
              26.9675,
              120.2461
            ],
            [
              26.9119,
              120.2261
            ],
            [
              26.8751,
              120.0304
            ],
            [
              26.8008,
              120.1361
            ],
            [
              26.6521,
              120.1356
            ],
            [
              26.5171,
              119.8867
            ],
            [
              26.5886,
              119.8449
            ],
            [
              26.6142,
              119.9511
            ],
            [
              26.806,
              120.0755
            ],
            [
              26.7889,
              119.9231
            ],
            [
              26.6481,
              119.8667
            ],
            [
              26.7238,
              119.8553
            ],
            [
              26.7086,
              119.7868
            ],
            [
              26.7818,
              119.8538
            ],
            [
              26.8151,
              119.7855
            ],
            [
              26.8493,
              119.8543
            ],
            [
              26.8615,
              119.8453
            ],
            [
              26.837,
              119.7706
            ],
            [
              26.7046,
              119.7306
            ],
            [
              26.7973,
              119.6188
            ],
            [
              26.7598,
              119.5532
            ],
            [
              26.7043,
              119.5517
            ],
            [
              26.7427,
              119.636
            ],
            [
              26.6471,
              119.601
            ],
            [
              26.6626,
              119.5277
            ],
            [
              26.6014,
              119.5654
            ],
            [
              26.5868,
              119.7819
            ],
            [
              26.4508,
              119.8288
            ],
            [
              26.4073,
              119.7675
            ],
            [
              26.508,
              119.6469
            ],
            [
              26.4832,
              119.566
            ],
            [
              26.4428,
              119.6562
            ],
            [
              26.3134,
              119.6842
            ],
            [
              26.4265,
              119.8184
            ],
            [
              26.3519,
              119.8588
            ],
            [
              26.3729,
              119.9552
            ],
            [
              26.2662,
              119.631
            ],
            [
              26.2074,
              119.655
            ],
            [
              26.0832,
              119.5116
            ],
            [
              26.0162,
              119.7138
            ],
            [
              25.8556,
              119.5823
            ],
            [
              25.7052,
              119.6039
            ],
            [
              25.6427,
              119.4353
            ],
            [
              25.5565,
              119.5073
            ],
            [
              25.5954,
              119.6032
            ],
            [
              25.506,
              119.5516
            ],
            [
              25.4772,
              119.6389
            ],
            [
              25.3433,
              119.6401
            ],
            [
              25.4626,
              119.5662
            ],
            [
              25.3676,
              119.4856
            ],
            [
              25.4698,
              119.5089
            ],
            [
              25.4381,
              119.432
            ],
            [
              25.5124,
              119.4611
            ],
            [
              25.6216,
              119.3197
            ],
            [
              25.4367,
              119.3428
            ],
            [
              25.4601,
              119.276
            ],
            [
              25.5693,
              119.3245
            ],
            [
              25.5804,
              119.2882
            ],
            [
              25.4014,
              119.1239
            ],
            [
              25.3604,
              119.2161
            ],
            [
              25.267,
              119.208
            ],
            [
              25.3296,
              119.2856
            ],
            [
              25.2517,
              119.3631
            ],
            [
              25.2432,
              119.2803
            ],
            [
              25.1733,
              119.2743
            ],
            [
              25.187,
              119.1705
            ],
            [
              25.2665,
              119.1367
            ],
            [
              25.1127,
              119.1028
            ],
            [
              25.1385,
              119.0249
            ],
            [
              25.2519,
              119.0723
            ],
            [
              25.2302,
              118.9762
            ],
            [
              25.2675,
              118.9917
            ],
            [
              25.2597,
              119.0406
            ],
            [
              25.2893,
              119.0638
            ],
            [
              25.2471,
              118.8669
            ],
            [
              25.1722,
              118.9771
            ],
            [
              25.0843,
              118.8484
            ],
            [
              25.0075,
              118.9497
            ],
            [
              25.057,
              119.0062
            ],
            [
              24.9619,
              119.0226
            ],
            [
              24.9487,
              118.8875
            ],
            [
              24.885,
              118.9774
            ],
            [
              24.8487,
              118.717
            ],
            [
              24.9145,
              118.7443
            ],
            [
              24.9814,
              118.6573
            ],
            [
              24.8151,
              118.6205
            ],
            [
              24.7788,
              118.7821
            ],
            [
              24.6655,
              118.6374
            ],
            [
              24.5598,
              118.6508
            ],
            [
              24.5147,
              118.5709
            ],
            [
              24.5772,
              118.5921
            ],
            [
              24.6291,
              118.444
            ],
            [
              24.7108,
              118.458
            ],
            [
              24.7353,
              118.426
            ],
            [
              24.6077,
              118.4166
            ],
            [
              24.5444,
              118.2224
            ],
            [
              24.697,
              118.1714
            ],
            [
              24.5686,
              118.0286
            ]
          ],
          "precision": "政区代理示意",
          "date": "清康熙年间（李渔《闲情偶寄》，1671 年前后）",
          "sources": [
            "xianqing-xiyong-4",
            "qingbaileichao-046"
          ],
          "basis": "以福建九府二州建模（福州、建宁、泉州、漳州、延平、汀州、兴化、邵武、福宁九府，与永春州、龙岩州），对应李渔《闲情偶寄》声容部·习技第四「正音」条所说的「八閩」。几何取历史政区边界图层 Y1820 府州切片所列 11 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-tianjin",
          "kind": "region",
          "name": "直隶·天津府",
          "original": "直隸·天津府",
          "dialectName": "天津方言",
          "dialectNameBasis": "《清稗类钞》立「天津方言」条",
          "coordinates": [
            [
              38.1909,
              117.7165
            ],
            [
              38.2235,
              117.7202
            ],
            [
              38.2344,
              117.7007
            ],
            [
              38.2397,
              117.7058
            ],
            [
              38.2359,
              117.725
            ],
            [
              38.2439,
              117.7205
            ],
            [
              38.2395,
              117.7319
            ],
            [
              38.2485,
              117.7508
            ],
            [
              38.2629,
              117.7475
            ],
            [
              38.27,
              117.7223
            ],
            [
              38.273,
              117.7377
            ],
            [
              38.2885,
              117.7358
            ],
            [
              38.2609,
              117.7679
            ],
            [
              38.2977,
              117.8056
            ],
            [
              38.3806,
              117.7043
            ],
            [
              38.5826,
              117.5802
            ],
            [
              38.6115,
              117.5591
            ],
            [
              38.612,
              117.5457
            ],
            [
              38.6474,
              117.5566
            ],
            [
              38.6826,
              117.554
            ],
            [
              38.6929,
              117.5312
            ],
            [
              38.7,
              117.554
            ],
            [
              38.8355,
              117.6
            ],
            [
              38.8405,
              117.6218
            ],
            [
              38.8508,
              117.6209
            ],
            [
              38.8875,
              117.6476
            ],
            [
              38.9282,
              117.6818
            ],
            [
              38.9509,
              117.7128
            ],
            [
              38.9732,
              117.7182
            ],
            [
              38.9884,
              117.7066
            ],
            [
              38.9891,
              117.6772
            ],
            [
              39.0116,
              117.6681
            ],
            [
              39.0212,
              117.6309
            ],
            [
              39.011,
              117.602
            ],
            [
              38.9866,
              117.5879
            ],
            [
              39.0045,
              117.5689
            ],
            [
              39.0,
              117.5483
            ],
            [
              39.0071,
              117.5293
            ],
            [
              39.0052,
              117.5061
            ],
            [
              39.018,
              117.4681
            ],
            [
              39.0879,
              117.4414
            ],
            [
              39.1034,
              117.4194
            ],
            [
              39.1298,
              117.4078
            ],
            [
              39.1574,
              117.3814
            ],
            [
              39.2505,
              117.3525
            ],
            [
              39.2749,
              117.3326
            ],
            [
              39.2794,
              117.3079
            ],
            [
              39.2877,
              117.3004
            ],
            [
              39.3336,
              117.3099
            ],
            [
              39.3572,
              117.2464
            ],
            [
              39.3559,
              117.2239
            ],
            [
              39.3328,
              117.1816
            ],
            [
              39.3063,
              117.1575
            ],
            [
              39.3095,
              117.0891
            ],
            [
              39.2833,
              117.0047
            ],
            [
              39.245,
              116.9934
            ],
            [
              39.1891,
              116.9481
            ],
            [
              39.1486,
              116.9512
            ],
            [
              39.1367,
              116.9308
            ],
            [
              39.1515,
              116.9298
            ],
            [
              39.1594,
              116.9188
            ],
            [
              39.1649,
              116.865
            ],
            [
              39.129,
              116.8511
            ],
            [
              39.0747,
              116.86
            ],
            [
              39.0556,
              116.8431
            ],
            [
              39.0504,
              116.8145
            ],
            [
              39.0218,
              116.8054
            ],
            [
              38.9747,
              116.7594
            ],
            [
              38.9225,
              116.7506
            ],
            [
              38.8649,
              116.7662
            ],
            [
              38.836,
              116.7557
            ],
            [
              38.7477,
              116.7535
            ],
            [
              38.6995,
              116.7388
            ],
            [
              38.6704,
              116.7648
            ],
            [
              38.6516,
              116.7685
            ],
            [
              38.6401,
              116.7599
            ],
            [
              38.6296,
              116.7057
            ],
            [
              38.6144,
              116.6842
            ],
            [
              38.5281,
              116.6245
            ],
            [
              38.5008,
              116.6172
            ],
            [
              38.4779,
              116.5883
            ],
            [
              38.4546,
              116.6275
            ],
            [
              38.4155,
              116.6109
            ],
            [
              38.3831,
              116.6148
            ],
            [
              38.3354,
              116.597
            ],
            [
              38.2803,
              116.5917
            ],
            [
              38.2549,
              116.6267
            ],
            [
              38.2384,
              116.6951
            ],
            [
              38.2061,
              116.7643
            ],
            [
              38.1594,
              116.7216
            ],
            [
              38.1313,
              116.6684
            ],
            [
              38.1279,
              116.6447
            ],
            [
              38.113,
              116.6332
            ],
            [
              38.1137,
              116.5945
            ],
            [
              38.1079,
              116.5866
            ],
            [
              38.0724,
              116.576
            ],
            [
              38.041,
              116.5493
            ],
            [
              38.0184,
              116.5534
            ],
            [
              38.0276,
              116.6489
            ],
            [
              37.9772,
              116.7094
            ],
            [
              37.9584,
              116.8168
            ],
            [
              37.8923,
              116.7746
            ],
            [
              37.8415,
              116.7003
            ],
            [
              37.783,
              116.6853
            ],
            [
              37.7796,
              116.7375
            ],
            [
              37.8146,
              116.7707
            ],
            [
              37.8342,
              116.8066
            ],
            [
              37.8294,
              116.8388
            ],
            [
              37.8443,
              116.8945
            ],
            [
              37.8293,
              117.0325
            ],
            [
              37.8469,
              117.0795
            ],
            [
              37.8378,
              117.1433
            ],
            [
              37.8443,
              117.1865
            ],
            [
              37.8392,
              117.2754
            ],
            [
              37.8554,
              117.3165
            ],
            [
              37.8364,
              117.3415
            ],
            [
              37.7324,
              117.3474
            ],
            [
              37.6924,
              117.3626
            ],
            [
              37.6487,
              117.3579
            ],
            [
              37.6488,
              117.4695
            ],
            [
              37.6795,
              117.4872
            ],
            [
              37.7083,
              117.5381
            ],
            [
              37.7351,
              117.5407
            ],
            [
              37.7576,
              117.5199
            ],
            [
              37.7703,
              117.5242
            ],
            [
              37.8395,
              117.601
            ],
            [
              37.8796,
              117.569
            ],
            [
              37.8826,
              117.5416
            ],
            [
              37.9316,
              117.5234
            ],
            [
              37.9462,
              117.5622
            ],
            [
              37.9567,
              117.565
            ],
            [
              37.998,
              117.5579
            ],
            [
              38.0107,
              117.5341
            ],
            [
              38.0706,
              117.5141
            ],
            [
              38.1227,
              117.5377
            ],
            [
              38.1527,
              117.5361
            ],
            [
              38.1684,
              117.5543
            ],
            [
              38.171,
              117.5857
            ],
            [
              38.1356,
              117.657
            ],
            [
              38.151,
              117.6862
            ]
          ],
          "precision": "政区代理示意",
          "date": "清末",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "以天津府一府建模，据《清稗类钞》「天津方言」条。几何取历史政区边界图层 Y1820 府州切片所列 1 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-guangxi-yue",
          "kind": "region",
          "name": "广西·粤东音（梧州府、浔州府、南宁府、太平府、镇安府、泗城府、思恩府、郁林州）",
          "original": "廣西·粵東音（梧州府、潯州府、南寧府、太平府、鎮安府、泗城府、思恩府、鬱林州）",
          "dialectName": "粤东音",
          "dialectNameBasis": "《清稗类钞》「桂林正音」条：「自悟州以達龍州，言語皆粵東音」",
          "coordinates": [
            [
              21.9057,
              110.3853
            ],
            [
              21.8795,
              109.9795
            ],
            [
              21.6533,
              109.895
            ],
            [
              21.6752,
              109.6959
            ],
            [
              21.9075,
              109.7025
            ],
            [
              21.9237,
              109.5896
            ],
            [
              22.1452,
              109.5489
            ],
            [
              22.2926,
              109.5893
            ],
            [
              22.3796,
              109.7195
            ],
            [
              22.3199,
              109.8365
            ],
            [
              22.568,
              109.8389
            ],
            [
              22.5559,
              109.7292
            ],
            [
              22.6862,
              109.582
            ],
            [
              22.6351,
              109.3578
            ],
            [
              22.4953,
              109.2723
            ],
            [
              22.5517,
              109.1656
            ],
            [
              22.5263,
              108.7797
            ],
            [
              22.7247,
              108.5446
            ],
            [
              22.5743,
              108.4775
            ],
            [
              22.4561,
              108.27
            ],
            [
              22.3755,
              108.568
            ],
            [
              22.4554,
              108.6384
            ],
            [
              22.3868,
              108.698
            ],
            [
              22.3216,
              108.6295
            ],
            [
              22.3487,
              108.5383
            ],
            [
              22.2418,
              108.4846
            ],
            [
              22.1991,
              108.2324
            ],
            [
              21.9855,
              108.1864
            ],
            [
              21.5981,
              107.3621
            ],
            [
              21.7387,
              107.3017
            ],
            [
              21.7067,
              107.2126
            ],
            [
              21.8216,
              107.0141
            ],
            [
              21.9435,
              107.0209
            ],
            [
              21.9893,
              106.6737
            ],
            [
              22.2761,
              106.6887
            ],
            [
              22.3477,
              106.557
            ],
            [
              22.448,
              106.5561
            ],
            [
              22.6058,
              106.6004
            ],
            [
              22.5924,
              106.7271
            ],
            [
              22.8165,
              106.8208
            ],
            [
              22.9516,
              106.5195
            ],
            [
              22.8695,
              106.2839
            ],
            [
              22.9964,
              106.1475
            ],
            [
              22.9203,
              105.8759
            ],
            [
              23.0635,
              105.7091
            ],
            [
              23.0852,
              105.5477
            ],
            [
              23.2469,
              105.5246
            ],
            [
              23.3314,
              105.6892
            ],
            [
              23.4011,
              105.6474
            ],
            [
              23.5294,
              105.8493
            ],
            [
              23.4503,
              105.9965
            ],
            [
              23.5718,
              106.138
            ],
            [
              23.8735,
              106.1943
            ],
            [
              24.0994,
              106.0413
            ],
            [
              24.1249,
              105.9163
            ],
            [
              24.0307,
              105.8382
            ],
            [
              24.0452,
              105.6605
            ],
            [
              24.1416,
              105.6043
            ],
            [
              24.0253,
              105.4829
            ],
            [
              24.1209,
              105.3185
            ],
            [
              24.075,
              105.2526
            ],
            [
              24.1427,
              105.1789
            ],
            [
              24.3396,
              105.1933
            ],
            [
              24.4319,
              105.0906
            ],
            [
              24.4609,
              104.752
            ],
            [
              24.324,
              104.7067
            ],
            [
              24.3806,
              104.6092
            ],
            [
              24.6545,
              104.4808
            ],
            [
              24.7191,
              104.5151
            ],
            [
              24.6233,
              104.7302
            ],
            [
              24.7975,
              105.033
            ],
            [
              24.9192,
              105.0722
            ],
            [
              24.9983,
              105.2082
            ],
            [
              24.936,
              105.4237
            ],
            [
              24.8098,
              105.5068
            ],
            [
              24.7059,
              105.8077
            ],
            [
              24.7295,
              105.9293
            ],
            [
              24.6413,
              106.0207
            ],
            [
              24.7705,
              106.1726
            ],
            [
              24.9646,
              106.148
            ],
            [
              25.2516,
              106.9469
            ],
            [
              25.0249,
              107.0502
            ],
            [
              24.8289,
              106.8997
            ],
            [
              24.5439,
              106.929
            ],
            [
              24.3413,
              106.9868
            ],
            [
              24.3221,
              107.1101
            ],
            [
              24.1996,
              107.1575
            ],
            [
              24.0738,
              107.5167
            ],
            [
              24.1537,
              107.5677
            ],
            [
              24.2551,
              108.2132
            ],
            [
              24.2163,
              108.4258
            ],
            [
              23.9941,
              108.4966
            ],
            [
              23.8195,
              108.8016
            ],
            [
              23.9355,
              108.8951
            ],
            [
              23.9006,
              108.9992
            ],
            [
              24.0554,
              109.0511
            ],
            [
              24.0589,
              109.1204
            ],
            [
              23.8099,
              109.1551
            ],
            [
              23.6665,
              108.9638
            ],
            [
              23.44,
              109.1221
            ],
            [
              23.3684,
              109.4201
            ],
            [
              23.3937,
              109.4781
            ],
            [
              23.5464,
              109.4692
            ],
            [
              23.6582,
              109.592
            ],
            [
              23.8321,
              109.5205
            ],
            [
              23.9268,
              109.6379
            ],
            [
              23.795,
              109.7049
            ],
            [
              23.8745,
              109.8291
            ],
            [
              23.6729,
              109.8528
            ],
            [
              23.9126,
              110.2065
            ],
            [
              23.8605,
              110.293
            ],
            [
              24.0209,
              110.305
            ],
            [
              24.0542,
              110.4817
            ],
            [
              23.8582,
              110.6263
            ],
            [
              23.9521,
              110.7634
            ],
            [
              23.8969,
              110.8525
            ],
            [
              23.6513,
              110.9515
            ],
            [
              23.9446,
              111.1512
            ],
            [
              23.8677,
              111.3613
            ],
            [
              24.0812,
              111.3939
            ],
            [
              24.1705,
              111.4891
            ],
            [
              24.1489,
              111.5648
            ],
            [
              24.0292,
              111.5335
            ],
            [
              23.9477,
              111.6444
            ],
            [
              23.714,
              111.6604
            ],
            [
              23.6318,
              111.4831
            ],
            [
              23.449,
              111.3861
            ],
            [
              23.2874,
              111.3514
            ],
            [
              23.0535,
              111.4262
            ],
            [
              22.9057,
              111.3599
            ],
            [
              22.7499,
              111.2123
            ],
            [
              22.6176,
              110.7249
            ],
            [
              22.4722,
              110.6817
            ],
            [
              22.2838,
              110.783
            ],
            [
              22.2763,
              110.694
            ],
            [
              22.1481,
              110.6282
            ],
            [
              22.1926,
              110.3385
            ]
          ],
          "precision": "政区代理示意",
          "date": "清末",
          "sources": [
            "qingbaileichao-046"
          ],
          "basis": "按《清稗类钞》「桂林正音」条所给界线，把广西分为粤东音区与桂林正音区；本条为粤东音区，桂林正音部分见 qing-guangxi。引文「自悟州以達龍州」原文即作「悟州」，即梧州。几何取历史政区边界图层 Y1820 府州切片所列 8 个府／州的并集（按 NAME_CH 匹配，单元清单见 data/historical-redraw-units.json），现代县清单见 data/historical-region-counties.json。"
        },
        {
          "id": "qing-jiangning",
          "kind": "region",
          "name": "江苏·江宁府",
          "original": "江蘇·江寧府",
          "dialectName": "江寧語",
          "dialectNameBasis": "《清稗类钞》卷046「上海方言」条径称「江寧語」：「拆梢之語，猶杭州語之敲竹槓，江寧語之敲釘錘兒是也。」",
          "coordinates": [
            [
              31.3326,
              118.9617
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
              31.9291,
              119.1942
            ]
          ],
          "precision": "政区代理示意",
          "date": "清末",
          "sources": [
            "qingbaileichao-046",
            "qingshigao-58"
          ],
          "basis": "《清史稿》卷五十八·志三十三·地理五·江苏记江寧府「領縣七」：上元、江寧、句容、溧水、江浦、六合、高淳；同卷又记「雍正八年，改溧陽屬鎮江」，故本条不取溧阳。方言名「江寧語」与词例「敲釘錘兒」出自《清稗类钞》卷046「上海方言」条：「拆梢之語，猶杭州語之敲竹槓，江寧語之敲釘錘兒是也。」当前没有历史政区面层，几何改用现代县清单代理（12 个县级单元，见 data/historical-region-counties.json 的 qing-jiangning），环由 analysis/make_countylist_ring.py 取县级单元质心凸包生成，仅作示意。已知缺口：一、上元、江寧两县清代同城分治，现代县级单元无法按清代县界拆分，南京市主城各区整体代理；二、溧阳在雍正八年以前属江宁府，本条按雍正八年后的建置不计入，若要复原雍正八年以前的范围须另立记录；三、清代江宁府的方言材料目前只核到《清稗类钞》一条词例，府内七县之间的语音差异无材料，未作区分。"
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
