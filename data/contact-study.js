// 资料口径、示意几何及编号分歧见 docs/adr/0004-contact-study.md。
// Leaflet 坐标顺序 [纬度, 经度]。两条特征线只概括论文讨论的交界中段。
(() => {
  const negative = [
    [31.97, 119.47], [32.01, 119.48], [32.04, 119.51], [32.05, 119.54],
    [32.07, 119.57], [32.09, 119.60], [32.10, 119.64]
  ];
  const tea = [
    [31.94, 119.50], [31.97, 119.54], [31.99, 119.58],
    [32.02, 119.61], [32.05, 119.64]
  ];
  window.CONTACT_STUDY = {
    source: {
      author: "史皓元（Simmons）",
      title: "The Distribution of Northern and Southern Lexicon in Danyang and Dantwu — A Preliminary Investigation",
      publication: "《中国语文研究》2003 年第 2 期，1–14 页",
      url: "https://www.cuhk.edu.hk/ics/clrc/scl_16/simmons.pdf",
      survey: "1999–2001 年调查",
      scope: "原文第 9 页注 1 明确给出采集年份，图框另标 1999–2003 年。丹徒、丹阳及润州共 184 点，地图选示 4 点。读法用原文归纳的形式，点位按图 1 概读到乡镇一带。"
    },
    records: [
      {
        id: "north", kind: "point", label: "北侧", name: "丹徒高资一带",
        position: [32.17, 119.30], dialect: "江淮官话型", forms: ["/peq/"],
        note: "图 1 西北部的圆点，否定词用双唇声母。与丹阳东部的三角点对读。",
        refs: [[3, "图 1"], [13, "附录高资组"]]
      },
      {
        id: "mixed", kind: "mixed", label: "混用点", name: "丹徒黄墟一带",
        position: [32.09, 119.60], dialect: "江淮官话型与吴语型并用", forms: ["/peq/", "/feq/"],
        note: "附录第 172 号并列两读，正文 §2.1 写作第 174 号。这里按附录标一处，具体村址待核，不向外推算混用范围。",
        refs: [[14, "附录 172、174"], [2, "正文 §2.1"], [3, "图 1"]]
      },
      {
        id: "south", kind: "point", label: "南侧", name: "丹阳东部",
        position: [31.97, 119.74], dialect: "吴语型", forms: ["/feq/"],
        note: "图 1 东部、北纬 32° 以南的三角点。图上没有逐点编号，保留读法与图位，不推断村名。",
        refs: [[3, "图 1"], [2, "正文 §2.1"]]
      },
      {
        id: "island", kind: "island", label: "方言岛", name: "丹阳南部",
        position: [31.82, 119.62], dialect: "官话岛", forms: ["/puh/"],
        note: "原文明确认定第 117 号为官话岛。图 1 中独立的方形点与北部官话型分布分离，岛的边界未载。",
        refs: [[13, "附录 117"], [2, "正文 §2.1"], [3, "图 1"]]
      },
      {
        id: "line", kind: "line", label: "同言线", name: "否定词的分界",
        position: [32.05, 119.54], coordinates: negative,
        note: "北侧多用江淮官话型 /peq/，南侧多用吴语型 /feq/。虚线概括图 1 的交界中段。它只区分这一项读法。",
        refs: [[3, "图 1"], [2, "正文 §2.1"], [9, "结论"]]
      },
      {
        id: "band", kind: "band", label: "过渡带", name: "词形与语音交错",
        position: [32.025, 119.56], coordinates: [...negative, ...tea.slice().reverse()],
        note: "“茶”的吴语浊流读法集中区比否定词分界偏南。色带概括两项特征错开的地段，带内各点未必都有两种说法。",
        refs: [[3, "图 1"], [4, "图 2"], [9, "结论"]]
      }
    ]
  };
})();
