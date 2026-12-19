/* Form descriptors are shared by editing and validation. IDs stay stable across renames. */
window.buildCatalog = function(copy, corpus, recon, sim) {
  const C = window.EditorCore;
  const periods = Object.fromEntries(ATLAS_PERIODS.periods.map(p=>[p.id,p.name]));
  const sections = [
    ["图层与图例","layer","label","symbol"],
    ["方言区名称","area","node"],
    ["历代资料","history","period","book"],
    ["语料库","word","place","source"],
    ["网站文案","copy","para","ref","quick","link"],
    ["按钮管理","button","action"],
    ["草稿与发布","changes"]
  ];
  const tabs = {};
  function tab(id,title,fields,seed,tip="") {
    const group = {id,title,fields,seed,tip,items:new Map()};
    tabs[id] = group;
    return (key,base,groupName,subtitle="",titleField="name") => {
      group.items.set(String(key),{base,groupName,subtitle,titleField});
    };
  }
  const field = (key,label,type="text",required=false) => ({key,label,type,required});
  const txt = (k,l) => field(k,l,"text",true);
  const area = (k,l) => field(k,l,"textarea");
  const url = field("url","资料链接","url");
  const color = field("color","图例颜色","color");
  const legend = field("legend","在图例中列出","checkbox");
  const checked = field("checked","默认勾选","checkbox");
  const order = field("order","排列顺序（小的在前）","number");
  const name = txt("name","名称");
  const label = txt("label","显示文字");
  const coordinates = [field("longitude","经度（WGS84）","longitude",true),field("latitude","纬度（WGS84）","latitude",true)];
  const layer = tab("layer","基础图层",[label,area("hint","悬停说明"),checked,legend],null,
    "图层名称、提示和初始勾选状态由这里设置。方言区的名称和颜色可在「方言区名称」中调整。");
  for (const row of copy.layers) {
    const historic = row.id.startsWith("history-");
    layer(row.id,{...row,legend:true,label:copy.map.legendGroups[row.id.replace(/^history-/,"")]||row.label,checked:true},historic?"历史图层":row.id==="search-results"?"检索":"近现代",row.hint,"label");
  }
  const caption = tab("label","开关与标题",r=>[txt("text","显示文字"),...("checked" in r?[checked]:[])]);
  for (const [id,text] of Object.entries(C.labels)) {
    const base = {text};
    if (["reconPoints","reconMoves","modelToggle"].includes(id)) base.checked = id!=="reconMoves";
    caption(id,base,("checked" in base || id==="modeSource")?"图层开关":"标题与说明",text,"text");
  }
  tab("symbol","自定义图例",r=>[label,field("shape","图例符号",{point:"地图资料点",square:"色块说明",circle:"圆点说明",line:"线条说明"}),
    color,field("period","显示年代",{all:"全部年代",...periods}),area("hint","图例说明"),
    ...(r.shape==="point"?[...coordinates,url,checked]:[]),order],
    {label:"新图例",shape:"square",color:"#177666",hint:"",period:"all",checked:true,order:100},
    "选择地图资料点并填写经纬度后，可在图例里勾选和定位。其余符号用于补充读图说明。");
  const region = tab("area","历史方言区",r=>[txt("name","地区选择框名称"),color,legend,
    ...Object.entries(periods).filter(([k])=>k in r).map(([k,v])=>txt(k,v+"显示名"))],null,
    "地图标签、重建图例和详情按年代取名。同一地区跨年代共用一种颜色。");
  for (const a of recon.areas) {
    const base = {name:a.name,color:a.color,legend:true};
    for (const [id,row] of Object.entries(a.periods)) {
      if (row) base[id] = row.displayName || a.name;
    }
    const first = sim.areas.find(x=>x.id===a.id);
    if (first) base.xihan = first.displayName || a.name;
    region(a.id,base,"综合重建",[...new Set(Object.keys(periods).map(k=>base[k]).filter(Boolean))].join("、"));
  }
  const node = tab("node","近现代分区",r=>[name,...(r.color?[color]:[]),...("checked" in r?[checked]:[]),...("legend" in r?[legend]:[])],null,
    "名称随层级保存。大区颜色用于示意范围和县级填色，原始区划编号保持不变。");
  for (const n of DIALECT_ATLAS.nodes) {
    const base = {name:n.name};
    if (n.level!=="sub") base.legend=true;
    if (n.level==="group") {
      base.color = C.palette[n.groupId];
      if (DIALECT_ATLAS.meta.legend.find(g=>g.id===n.groupId)?.hasRange) base.checked=true;
    }
    node(n.id,base,{group:"方言大区",area:"方言区",branch:"方言片",sub:"小片"}[n.level],
      n.parentId ? DIALECT_ATLAS.nodes.find(x=>x.id===n.parentId)?.name : "近现代");
  }
  const record = tab("history","文献要素",r=>[txt("label","地图与图例短名"),name,field("dialectName","方言名称"),
    field("original","文献原称"),field("date","记载年代"),field("precision","位置精度"),
    ...("direction" in r ? [field("direction","方向")]:[]),area("note","详情补充说明"),...(r.color?[color]:[]),checked,legend],
    null,"勾选设置用于文献原图的本年代图层。已有边界沿用研究数据。");
  let i = 0;
  for (const era of ATLAS_DATA.eras) for (const r of era.records || []) {
    const base = {label:window.ATLAS_HISTORY_LABELS[r.id] || r.dialectName || r.name, checked:true, legend:true};
    C.pick(base,r,"name dialectName original date precision direction");
    if (r.kind==="region") base.color=["#397c77","#b55b32","#92618d"][i++%3];
    record(r.id,base,era.name,copy.map.legendGroups[r.kind]+" / "+r.original,"label");
  }
  const period = tab("period","时间轴",[name,txt("years","起止年代"),area("summary","时期简介")]);
  for (const p of ATLAS_PERIODS.periods) period(p.id,{name:p.name,years:p.years,summary:p.summary},"年代",p.years);
  const book = tab("book","地图出处",[name,field("url","原文链接","url",true)]);
  for (const [id,[name,url]] of Object.entries(ATLAS_DATA.sources)) book(id,{name,url},"引文",id);

  const word = tab("word","词语与字音",(r,isNew)=>[
    ...(isNew?[field("type","资料类型",{survey:"近现代调查",historical:"历史文献"})]:[]),
    txt("concept","概念"),field("form","词形"),field("ipa","音标"),
    ...(r.type==="historical"?[...(isNew?[field("era","时代",Object.fromEntries(corpus.eras.filter(e=>e!=="近现代").map(e=>[e,e])))]:[]),
      field("date","年代"),field("scope","所指地域"),area("quote","引文")]:[field("sourceForm","原书词形")]),
    ...(isNew||r.type==="survey"?[field("place","调查地或文献地点","place",true),field("source","语料来源","source",true)]:[]),
    field("page","页码"),area("note","注释"),...(r.ext||isNew&&r.type==="survey"?[
      field("entry","条目类型",{word:"词语",character:"字音"}),area("glossText","释义或记音方式"),
      area("locatorText","逐条出处"),field("extUrl","原始记录链接","url"),field("confidenceText","可信度")]:[])],
    {type:"survey",era:"近现代",entry:"word",form:"",concept:"",ipa:"",place:"",source:""},
    "搜索词形、概念、地点、音标或出处。删除会移出网站检索，原始词表保留。新增历史词例使用已有文献地点。");
  const places = new Map(corpus.places.map(p=>[p.id,p]));
  for (const r of corpus.records) {
    word(r.id,r,r.type==="historical"?"历史文献":r.entry==="character"?"字音":"现代词语",
      [r.concept,places.get(r.place)?.name,corpus.sources[r.source]?.name].filter(Boolean).join(" / "),"form");
  }
  const place = tab("place","调查地",r=>[name,...(r.kind==="survey"?[...coordinates,field("province","省份"),
    field("atlasGroup","方言大区"),field("region","方言区"),field("subregion","方言片"),field("sub","小片")]:[]),
    field("precision","位置精度")],{name:"",kind:"survey"},"新增调查地后，在词语与字音中关联语料。");
  for (const p of places.values()) place(p.id,{...p,atlasGroup:p.atlasGroup||p.group},p.kind==="survey"?"调查地":"文献地点",p.province||p.nameUpstream);
  const source = tab("source","语料来源",[name,area("detail","作者及出版信息"),url,field("locator","卷次或页码"),
    field("surveyPeriod","调查年代"),field("publishedYear","出版年份"),field("edition","版本")],{name:""});
  for (const [id,row] of Object.entries(corpus.sources)) source(id,row,"资料来源",row.edition || id);

  const text = tab("copy","界面文字",[field("text","文案","textarea",true)],null,
    "花括号中的字段由网站自动填入。按钮文字请在「按钮管理」中修改。");
  function walk(obj,path="") {
    for (const [key,v] of Object.entries(obj)) {
      const k=path?path+"."+key:key;
      if (/^map[.]legendGroups[.](region|site|migration|unlocated|contact)$/.test(k)) continue;
      if (["version","extensions","extensionEntries","feedback.repo"].includes(k) || Array.isArray(v)) continue;
      if (typeof v==="object") walk(v,k);
      else if (typeof v==="string" && !Object.values(C.controls).includes(k)) {
        const group = {site:"站点",map:"地图",search:"检索",about:"关于",feedback:"纠错",footer:"页脚"}[k.split(".")[0]];
        text(k,{text:v},group,k,"text");
      }
    }
  }
  walk(copy);
  const para = tab("para","介绍段落",[field("text","正文","textarea",true),order],{text:"",order:100});
  const ref = tab("ref","资料链接",[name,url,order],{name:"",order:100});
  const quick = tab("quick","快捷检索",[txt("text","词语"),order],{text:"",order:100});
  const link = tab("link","页脚链接",[label,field("href","网址","url",true),order],{label:"",order:100});
  copy.about.paragraphs.forEach((text,i)=>para(i,{text,order:100},"关于","第 "+(i+1)+" 段","text"));
  copy.sources.forEach((r,i)=>ref(i,{...r,order:100},"资料来源",r.url));
  copy.search.quickWords.forEach((text,i)=>quick(i,{text,order:100},"词语","快捷检索","text"));
  copy.footer.links.forEach((r,i)=>link(i,{...r,order:100},"页脚",r.href,"label"));

  const button = tab("button","内置按钮",[label],null,"移除内置按钮会隐藏入口，保留原有功能和快捷键。可随时恢复。");
  const actions={atlas:"回到地图",lexicon:"跳到词语检索",about:"查看资料来源",modelResults:"方言变迁",search:"检索指定词语",period:"切换年代",link:"打开外部网页"};
  for (const [id,path] of Object.entries(C.controls)) {
    const label = path.includes(".") ? path.split(".").reduce((o,k)=>o[k],copy) : path;
    const caption = {zoomIn:"放大地图",zoomOut:"缩小地图",zoomApply:"按倍数定位",reconLocate:"定位重建地区",locateTrack:"定位文献地区"}[id] || label;
    button(id,{label},"功能入口",caption,"label");
    if (["zoomIn","zoomOut","resetMap","layerPanelToggle","goCompare","clearSearch"].includes(id)) actions[id]=caption;
  }
  tab("action","新增按钮",r=>[label,field("position","放置位置",{top:"地图左上角",panel:"图例面板"}),
    field("action","点击后执行",actions),...(["search","period","link"].includes(r.action)?
      [field("value",r.action==="link"?"网址":r.action==="period"?"年代":"检索词",r.action==="link"?"url":r.action==="period"?periods:"text",true)]:[]),order],
    {label:"新按钮",position:"top",action:"lexicon",order:100});
  tab("changes","待发布",[]);
  return {tabs,sections};
};
