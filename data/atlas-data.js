// 史料的空间表达按时期组织。coordinates 为 Leaflet [纬度, 经度]；名录项不提供坐标。
// 释地和取舍见 docs/adr/0005-historical-geography.md。placeId 对接旧词表，不读取其区域中心。
window.ATLAS_DATA = {
  crs: {
    surveyPoints: "EPSG:4326",
    historicalPoints: "EPSG:4326",
    display: "GCJ-02 / Web Mercator",
    offsetCorrection: "WGS84 to GCJ-02 at display time"
  },
  sources: {
    fangyan: ["扬雄《方言》卷八「虎」", "https://zh.wikisource.org/wiki/方言/卷八"],
    hanshu: ["班固《汉书》卷二十八下·地理志下「秦地」", "https://zh.wikisource.org/wiki/漢書/卷028下"],
    changan: ["西安市文物局·国家重点文物保护单位第 6 项", "https://wwj.xa.gov.cn/xxgk/wbxx/5fbb551ff8fd1c59664b3711.html"],
    changling: ["《咸阳市渭城区志》建置沿革", "https://dfz.shaanxi.gov.cn/zslm/fzzlk/xbsxsxz/xbsxz/xys_16200/201405/P020240923609330993780.pdf#page=139"],
    fengcao: ["颜之推《颜氏家训》卷二·风操", "https://zh.wikisource.org/wiki/顏氏家訓/卷第2#風操第六"],
    yan: ["颜之推《颜氏家训》卷七·音辞", "https://zh.wikisource.org/wiki/顏氏家訓/卷第7"],
    songshu: ["沈约《宋书》卷三十五·州郡志一「南徐州」", "https://zh.wikisource.org/wiki/宋書/卷35"],
    jiankang: ["南京市政府·建康城西街遗址考古报道", "https://www.nanjing.gov.cn/zzb/ywdt/njxx/202402/t20240227_4174368.html"],
    luoyang: ["《洛阳市汉魏故城保护管理条例》保护范围", "https://lysrd.henanrd.gov.cn/2019/01-10/173791.html"],
    wang: ["王辟之《渑水燕谈录》卷九「钱镠」", "https://zh.wikisource.org/wiki/澠水燕談錄/卷九"],
    wangSiku: ["王辟之《渑水燕谈录》四库本卷十「钱镠」", "https://zh.wikisource.org/wiki/澠水燕談録_(四庫全書本)/卷10#:~:text=杭人為諱之乃稱茄為落蘇"],
    lu: ["陆游《老学庵笔记》卷二茄子条", "https://zh.wikisource.org/wiki/老學庵筆記/卷二#:~:text=今吳人正謂之落蘇"],
    lingwai: ["周去非《岭外代答》卷四「方言」", "https://zh.wikisource.org/wiki/嶺外代答_(四庫全書本)/卷04#:~:text=早曰朝時晚曰晡時"],
    hangzhou: ["徐越《杭州方言是宋韵文化的主要载体和历史坐标》2022 年第 9 期，摘要及注 4–5", "https://zjsh.cbpt.cnki.net/portal/journal/portal/client/paper/75ff36c424eed39bb9cfebdecc7b839b"],
    south: ["吴中杰《客语分布格局的形成年代管论》靖康之难段", "https://hakka.ncu.edu.tw/HAKKA_Periodical/upload/2021/05/11-2-2-吳中杰-客語分布格局的形成年代管論_抽印本電子檔.pdf#page=9"],
    guangdong: ["屈大均《广东新语》卷二十七「广州茄」", "https://zh.wikisource.org/wiki/廣東新語/卷27"],
    nongzheng: ["徐光启《农政全书》甘藷条，见《古今图书集成·草木典》第 54 卷", "https://zh.wikisource.org/wiki/欽定古今圖書集成/博物彙編/草木典/第054卷"],
    sichuan: ["周及徐《传播与演变——明代以来四川方言形成概述》页 76–79", "https://liter.sicnu.edu.cn/_db_file/news_x638379052036110358/638379052409550444/a传播与演变——明代以来四川方言形成概述_周及徐.pdf#page=4"],
    chengdu: ["成都皇城坝、贡院沿革，PDF 第 74 页起", "https://www.gdszx.gov.cn/attachment/0/0/345/36183.pdf#page=74"]
  },
  eras: [
    {
      id: "han", name: "汉代", years: "前202年至220年",
      summary: "《方言》按大片地域记载虎的异名。西汉迁户入关，长安附近的陵邑成为多地居民相遇之处。",
      records: [
        {
          id: "han-chen", kind: "region", name: "陈魏宋楚", original: "陳魏宋楚之間", placeId: "陈、魏、宋、楚之间",
          date: "西汉末前后", precision: "跨地域示意", sources: ["fangyan"],
          basis: "“李父”条并举四个旧国名。取豫东、皖北至楚地北缘作示意，不按单座国都定位。",
          coordinates: [[35.6,113.2],[35,116.4],[33.6,117.3],[32,115.5],[31.9,112.5],[33.2,112]]
        },
        {
          id: "han-huai", kind: "region", name: "江淮南楚", original: "江淮南楚之間", placeId: "江淮南楚之间",
          date: "西汉末前后", precision: "跨流域示意", sources: ["fangyan"],
          basis: "据“李耳”等异名所系的江、淮水系及南楚旧称，概示江淮与长江中游南侧。范围可与邻条重叠。",
          coordinates: [[33,116],[32.5,119.5],[30,118],[28,114],[28.6,111.5],[30.8,113.5]]
        },
        {
          id: "han-changan", kind: "site", name: "长安", original: "長安",
          date: "西汉", precision: "城址级示意", sources: ["hanshu","changan"],
          basis: "《汉书》记汉初立都长安。按今西安西北部汉长安城遗址标示都城，不指具体住所或采词地点。",
          coordinates: [34.32,108.89]
        },
        {
          id: "han-belt", kind: "contact", name: "关中陵邑", original: "長陵、諸陵",
          date: "西汉初至其后诸朝", precision: "聚居地带示意", sources: ["hanshu","changling"],
          basis: "据迁户与“五方杂厝”的记述，概示今咸阳渭北陵邑。文献支持人口接触，未记录具体语音变化。",
          direction: "多地汇入陵邑", coordinates: [[34.38,108.59],[34.41,108.83],[34.44,108.97]]
        },
        {
          id: "han-move", kind: "migration", name: "齐人西迁", original: "齊、長陵",
          date: "西汉初", precision: "起讫地域示意", sources: ["hanshu","changling"],
          basis: "《汉书》列出迁往长陵的齐地田氏等人。取今鲁中齐地至咸阳渭北表示其中一支。",
          direction: "齐地 → 长陵", coordinates: [[36.7,118.2],[34.41,108.87]]
        },
        {
          id: "han-pass", kind: "unlocated", name: "关东西", original: "自關東西", placeId: "关东西",
          date: "西汉末前后", precision: "范围待考", sources: ["fangyan"],
          basis: "“伯都”条泛称关之东西，原文未列两侧所及地域。保留原名，暂不画界。"
        }
      ]
    },
    {
      id: "weijin", name: "魏晋南北朝", years: "220年至589年",
      summary: "永嘉年间，北方流民越淮渡江。到六世纪，颜之推以金陵、洛下比较南北语音，还记下河北士人和江南乡间对外祖父母的称呼“家公”“家母”。",
      records: [
        {
          id: "weijin-hebei", kind: "region", name: "河北", original: "河北",
          date: "六世纪后期", precision: "流域方位示意", sources: ["yan","fengcao"],
          basis: "《风操》记河北士人的称谓，《音辞》另记河北读“焉”混同一音。按黄河以北、邺城一带概示，不能套用今天的河北省界。",
          coordinates: [[39.5,114],[39.2,117],[37.2,117.6],[35.6,115],[35.8,113],[37.5,112.8]]
        },
        {
          id: "weijin-jiangnan", kind: "region", name: "江南", original: "江南",
          date: "六世纪后期", precision: "流域方位示意", sources: ["yan","fengcao"],
          basis: "《风操》记江南田里间的称谓，《音辞》另记江南保留“焉”的两种读法。依书中所谈南朝都邑与吴越，概示长江下游南岸一带。",
          coordinates: [[31.7,117.3],[32.1,119.3],[31.8,121.5],[30.4,121],[29,119.4],[29.3,116.1],[30.7,116]]
        },
        {
          id: "weijin-jinling", kind: "site", name: "金陵", original: "金陵",
          date: "六世纪南朝", precision: "城址级示意", sources: ["yan","jiankang"],
          basis: "《音辞》所举南方都邑，按今南京六朝建康城旧址标示。西街遗址可核对梁代都城位置。",
          coordinates: [32.04,118.79]
        },
        {
          id: "weijin-luoxia", kind: "site", name: "洛下", original: "洛下",
          date: "六世纪北朝", precision: "城址级示意", sources: ["yan","luoyang"],
          basis: "颜之推用以参校方音的北方都邑。按今洛阳城区以东、白马寺至首阳山间的汉魏洛阳故城概示。",
          coordinates: [34.74,112.63]
        },
        {
          id: "weijin-belt", kind: "contact", name: "吴越与金陵", original: "南染吳、越",
          date: "六世纪后期", precision: "接触背景示意", sources: ["yan"],
          basis: "颜之推认为南方都邑语音受吴越影响。按金陵至太湖的相邻方位提示接触，宽度不代表语言边界。",
          direction: "吴越方音影响南方都邑", coordinates: [[32.04,118.79],[31.65,120.1],[30.86,120.35]]
        },
        {
          id: "weijin-move", kind: "migration", name: "永嘉南渡", original: "徐州之淮北、晉陵郡界",
          date: "西晋永嘉年间及其后（四世纪初）", precision: "起讫地域示意", sources: ["songshu"],
          basis: "《宋书》列数州流民过淮、部分过江。选徐州淮北至今苏南晋陵郡境的一支概示。",
          direction: "徐州淮北 → 晋陵郡境", coordinates: [[34.4,117.2],[31.85,119.7]]
        }
      ]
    },
    {
      id: "song", name: "宋代", years: "960年至1279年",
      summary: "陆游记吴人称茄为“落苏”。宋室南渡后，临安城里的北来官话与本地吴语相遇。",
      records: [
        {
          id: "song-wu", kind: "region", name: "吴地", original: "吳人", placeId: "吴地",
          date: "南宋", precision: "区域示意", sources: ["lu"],
          basis: "陆游记录当时吴人称茄为“落苏”。以太湖流域至钱塘江下游概示吴地，不据此推断各县说法。",
          coordinates: [[31.9,119.3],[31.8,121.3],[30.9,121.6],[30,120.8],[29.9,119.6],[31,119.1]]
        },
        {
          id: "song-hang", kind: "region", name: "钱塘一带", original: "錢塘、杭人", placeId: "杭州一带",
          date: "北宋笔记追述五代", precision: "地域示意", sources: ["wangSiku","wang","lu"],
          basis: "王辟之以钱塘旧事解释杭人称“落苏”，陆游对避讳说存疑。按杭州一带标示人群所系地域。",
          coordinates: [[30.5,119.9],[30.52,120.36],[30.25,120.48],[30.03,120.1],[30.22,119.8]]
        },
        {
          id: "song-guangxi", kind: "region", name: "广西", original: "廣西",
          date: "南宋", precision: "区域示意", sources: ["lingwai"],
          basis: "周去非分述地方语与城郭居民语，列“朝时”“晡时”等例。按广南西路内陆部分概示，城镇间差异待考。",
          coordinates: [[25.9,109],[25.5,111.4],[23.5,111.2],[22,109],[22.5,106.5],[24.3,106.7]]
        },
        {
          id: "song-linan", kind: "site", name: "临安", original: "臨安",
          date: "南宋", precision: "城址级示意", sources: ["south","hangzhou"],
          basis: "南宋都城在今杭州老城区，以西湖东侧旧城概示，区别于今杭州市临安区。",
          coordinates: [30.23,120.17]
        },
        {
          id: "song-belt", kind: "contact", name: "临安城内外", original: "杭州老城区",
          date: "南宋", precision: "城域接触示意", sources: ["hangzhou","south"],
          basis: "据杭州方言接触形成研究，以旧城及近郊交接处示意北来官话与吴语接触。图带宽度无实测含义。",
          direction: "官话与吴语接触，未定单向", coordinates: [[30.2,120.18],[30.245,120.17],[30.29,120.16]]
        },
        {
          id: "song-move", kind: "migration", name: "宋室南渡", original: "汴梁、臨安",
          date: "靖康之难后（十二世纪）", precision: "起讫城市示意", sources: ["south"],
          basis: "据宋室及官民南渡的叙述，汴梁对应今开封，临安对应今杭州。箭头概括迁移方向，省略中间驻地。",
          direction: "汴梁 → 临安", coordinates: [[34.8,114.35],[30.23,120.17]]
        }
      ]
    },
    {
      id: "mingqing", name: "明清", years: "1368年至1912年",
      summary: "明清湖广移民入川，成都一带可对照湖广话与南路话的接触。东南另有“矮瓜”和“番藷”的文献记录。",
      records: [
        {
          id: "mingqing-yue", kind: "region", name: "广州与东莞", original: "廣州、東莞", placeId: "广州、东莞",
          date: "清初", precision: "府县一带示意", sources: ["guangdong"],
          basis: "屈大均记广州茄又称“矮瓜”，另记东莞所产的形状。按珠江口北部概示，未指明称谓的村镇分布。",
          coordinates: [[23.5,113.05],[23.4,113.8],[23.1,114.1],[22.75,113.78],[22.85,113.17]]
        },
        {
          id: "mingqing-min", kind: "region", name: "闽地", original: "閩、廣之境", placeId: "福建",
          date: "明末", precision: "区域示意", sources: ["nongzheng"],
          basis: "徐光启记番藷移植至闽、广。此处选取闽地，以今福建一带概示栽培记载，不能据此划出词语传播界线。",
          coordinates: [[27.6,117.6],[27.1,119.6],[26.1,119.5],[24.5,118],[24,117],[25.3,116.4],[26.7,116.9]]
        },
        {
          id: "mingqing-chengdu", kind: "site", name: "成都", original: "成都",
          date: "清前期", precision: "城址级示意", sources: ["sichuan","chengdu"],
          basis: "周及徐将成都话的形成联系到清前期移民。取今成都老城皇城坝、清代贡院一带为城址参照。",
          coordinates: [30.66,104.06]
        },
        {
          id: "mingqing-belt", kind: "contact", name: "川西交界", original: "成都、岷江",
          date: "清前期以来", precision: "接触地带示意", sources: ["sichuan"],
          basis: "据周及徐对成都所处结合部的解释，概示成都平原西缘岷江一带，不将当代调查界线回推至清代。",
          direction: "湖广话与南路话接触，未定单向", coordinates: [[30.98,103.65],[30.68,103.79],[30.43,103.81]]
        },
        {
          id: "mingqing-move", kind: "migration", name: "湖广填四川", original: "湖廣、四川",
          date: "明初及清前期", precision: "起讫地域示意", sources: ["sichuan"],
          basis: "据两湖向四川的移民研究，选江汉平原至四川盆地的西迁方向。不同批次和个别家族路线不作细分。",
          direction: "湖广 → 四川盆地", coordinates: [[30.5,112.3],[30.6,105.3]]
        },
        {
          id: "mingqing-jianghu", kind: "unlocated", name: "江、湖、闽中", original: "江、湖、閩中", placeId: "江、湖、闽中",
          date: "明末转引《图经》", precision: "范围待考", sources: ["nongzheng"],
          basis: "此条列甘藷产地。“江”“湖”所指及各自范围待考，保留三地原称，避免合并为一个地点。"
        },
        {
          id: "mingqing-overseas", kind: "unlocated", name: "海外", original: "海外",
          date: "明末", precision: "位置待考", sources: ["nongzheng"],
          basis: "元扈先生所记传闻未指明番藷种源的具体港口，保留原称。"
        }
      ]
    },
    {
      id: "modern", name: "近现代", years: "1912年至今",
      summary: "现代调查形成官话、晋语、吴语、徽语、赣语、湘语、闽语、粤语、客家话和平话土话等主要区域框架。"
    }
  ],
  // 校核整理版坐标，不生成调查点。
  surveyChecks: [
    ["北京", 116.12, 39.94], ["苏州", 120.62, 31.32], ["广州", 112.95, 23.13],
    ["福州", 119.29, 26.09], ["成都", 103.97, 30.61]
  ]
};
