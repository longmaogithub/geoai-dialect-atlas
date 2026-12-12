/* 课堂视图保留标准地图原图；与研究视图共享词表和县级属性，按需打开外部位置参照。 */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const query = $("query"), results = $("evidence"), stats = $("stats");
  let mode = "word", index, failed = false;
  const choices = {word: ["甘薯", "太阳", "茄子", "老虎"], county: ["台湾省", "江苏省", "广东省", "八步区"]};
  const values = {word: query.value, county:"台湾省"};
  const el = (tag, value) => {
    const e = document.createElement(tag);
    e.textContent = value;
    return e;
  };
  function link(parent, label, url) {
    if (!/^https:\/\//i.test(url || "")) return;
    const a = el("a", label + " ↗");
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.href = url;
    parent.append(a);
  }
  // 与建库时的县界变换相对应。只换算大陆调查地的视窗中心，不改动源坐标。
  // 不在外部 iframe 上叠图。调查地精度由原文决定。
  function viewCenter(lng, lat) {
    const x = lng-105, y = lat-35, rad = Math.PI, sin = t => Math.sin(t*rad);
    const wave = (20*sin(6*x) + 20*sin(2*x))*2/3;
    const root = Math.sqrt(Math.abs(x));
    let dy = -100+2*x+3*y+.2*y*y+.1*x*y+.2*root+wave
      +(20*sin(y)+40*sin(y/3)+160*sin(y/12)+320*sin(y/30))*2/3;
    let dx = 300+x+2*y+.1*x*x+.1*x*y+.1*root+wave
      +(20*sin(x)+40*sin(x/3)+150*sin(x/12)+300*sin(x/30))*2/3;
    const e = .006693421622965943, a = 6378245, r = lat*rad/180;
    const m = 1-e*Math.sin(r)**2;
    return [(lng+dx*180*Math.sqrt(m)/(a*Math.cos(r)*rad)).toFixed(5),
            (lat+dy*180*m**1.5/(a*(1-e)*rad)).toFixed(5)];
  }
  const originalHint = $("hint").textContent;
  function showBase(amap, row, selected) {
    const frame = $("amap");
    const [lng,lat] = row ? viewCenter(row.longitude,row.latitude) : ["105.5","34.5"];
    document.querySelector("figure img").hidden = amap;
    $("originalNote").hidden = amap;
    $("amapNote").hidden = $("homeAmap").hidden = frame.hidden = !amap;
    $("showAmap").setAttribute("aria-pressed",String(amap));
    $("showOriginal").setAttribute("aria-pressed",String(!amap));
    results.querySelectorAll(".active").forEach(a => a.classList.remove("active"));
    $("amapName").textContent = row ? row.placeName+" · "+(row.form||row.concept) : "";
    if (selected) selected.classList.add("active");
    $("hint").textContent = amap ? "选词例中的“在图中查看”可切换到调查地附近。高德视窗供位置参照，调查地不定位到门牌。若网络不通，可切回中国标准地图。" : originalHint;
    if (amap) {
      const params = new URLSearchParams({lng,lat,zoom:row?"9":"3",maptype:"roadmap",platform:"pc",src:"geoai-dialect-atlas"});
      frame.src = "https://www.amap.com/ssr/embed/view?" + params;
      if (selected) document.querySelector(".basepick").scrollIntoView({block:"nearest"});
    } else frame.removeAttribute("src");
  }
  $("showAmap").onclick = $("homeAmap").onclick = () => showBase(true);
  $("showOriginal").onclick = () => showBase(false);
  if (new URLSearchParams(location.search).get("map") === "amap") showBase(true);

  function card(row) {
    const article = document.createElement("article");
    if (mode === "word") {
      article.append(el("strong", row.placeName + "　" + (row.form || row.ipa || "有音无字")));
      article.append(el("p", [row.era, row.group, row.concept, row.form && row.ipa].filter(Boolean).join(" · ")));
      article.append(el("p", [row.sourceName, row.page && "第 " + row.page + " 页"].filter(Boolean).join("，")));
      if (row.type !== "survey" && row.sourceDetail) article.append(el("p", row.sourceDetail));
      link(article, "查看出处", row.sourceUrl);
      if (row.type === "survey" && Number.isFinite(row.longitude) && Number.isFinite(row.latitude)) {
        const url = new URL("https://uri.amap.com/marker");
        url.search = new URLSearchParams({position:row.longitude + "," + row.latitude,
          name:row.placeName + "（调查地概位）",coordinate:"wgs84",src:"geoai-dialect-atlas",callnative:"0"});
        const locate = el("button", "在图中查看");
        locate.className = "where";
        locate.type = "button";
        locate.onclick = () => showBase(true,row,article);
        article.append(document.createElement("br"),locate);
        link(article,"打开高德",url.href);
      }
    } else {
      article.append(el("strong", row.province + "　" + row.name));
      row.records.forEach(r => {
        const names = [...new Set([r.groupName, r.area, r.branch, r.sub].filter(Boolean))];
        article.append(el("p", names.join(" · ") + "（原表第 " + r.rows.join("、") + " 行）"));
      });
      link(article, "核对地图集整理表", "https://doi.org/10.5281/zenodo.15897647");
    }
    return article;
  }
  function render() {
    const q = query.value.trim();
    if ($("amapName").textContent) showBase(true);
    results.replaceChildren();
    results.scrollTop = 0;
    if (mode === "word" && !index) {
      stats.textContent = failed ? "词表未载入，请刷新重试。仍可查看县级归属。" : "正在读取词表…";
      return;
    }
    const rows = mode === "word" ? LexiconSearch.search(index, {query:q})
      : DIALECT_ATLAS.units.filter(u => [u.province, u.city, u.name, ...u.groupNames].join(" ").includes(q));
    const info = mode === "word" ? rows.length + " 条词例，涉及 " + LexiconSearch.summarize(rows).places + " 个资料地。"
      : rows.length + " 个原表单位。地名沿用资料记法，含旧地名和地级汇总。";
    let offset = 0;
    function more() {
      const old = results.querySelector(":scope > button");
      if (old) old.remove();
      const next = Math.min(rows.length,offset+40);
      for (; offset < next; offset++) results.append(card(rows[offset]));
      stats.textContent = rows.length ? info + (offset < rows.length ? " 已显示 " + offset + " 条。" : "") : "没有匹配记录，请换一个词或地名。";
      if (offset < rows.length) {
        const btn = el("button", "继续显示");
        btn.onclick = more;
        results.append(btn);
      }
    }
    more();
  }
  function change(next) {
    values[mode] = query.value;
    mode = next;
    query.value = values[next];
    query.placeholder = mode === "word" ? "概念、词形或地名" : "省、市、县名或方言大区";
    document.querySelector(".classroom h1").textContent = mode === "word" ? "同一个词，各地怎么说？" : "一个县有哪些方言？";
    document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode===mode)));
    $("examples").replaceChildren(...choices[mode].map(value => {
      const b = el("button", value);
      b.onclick = () => {query.value = value;render();};
      return b;
    }));
    render();
  }
  if (!document.fullscreenEnabled) $("full").hidden = true;
  $("full").onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  };
  document.addEventListener("fullscreenchange",() => {$("full").textContent = document.fullscreenElement ? "退出全屏" : "全屏展示";});
  query.oninput = render;
  document.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => change(b.dataset.mode));
  change(mode);
  fetch("data/lexicon-records.json").then(res => res.json()).then(d => {
    index = LexiconSearch.createIndex(d);
    render();
  }).catch(() => { failed = true; render(); });
})();
