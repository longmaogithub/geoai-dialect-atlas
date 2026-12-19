window.startEditor = function(publishAtlas) {
  "use strict";
  const $ = id => document.getElementById(id);
  const C = window.EditorCore, key = C.storageKey;
  const pageSize = 40;
  let tabs, sections, published, edits, current, selected, rows=[], page=0, draftConflict=false;
  const undo = [], redo = [];
  const clone = v => structuredClone(v);
  const encoded = x => JSON.stringify(x);
  const split = id => [id.slice(0,id.indexOf(":")),id.slice(id.indexOf(":")+1)];
  const changed = () => [...new Set([...Object.keys(published),...Object.keys(edits)])]
    .filter(id=>encoded(published[id])!==encoded(edits[id]));
  const file = () => JSON.stringify({version:1,edits},null,2)+"\n";
  function el(tag,text,cls) {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className=cls;
    return node;
  }
  function button(text,fn,cls) {
    const b=el("button",text,cls);
    b.type="button"; b.onclick=fn;
    return b;
  }
  let timer;
  function toast(msg) {
    $("toast").textContent=msg; $("toast").hidden=false;
    clearTimeout(timer); timer=setTimeout(()=>$("toast").hidden=true,3900);
  }
  function describe(id) {
    const [group,k]=split(id), t=tabs[group];
    const meta=t.items.get(k);
    const base=meta?.base || t.seed || {};
    const value={...base,...edits[id]};
    const title=value[meta?.titleField || ({word:"form",para:"text",quick:"text",place:"name",source:"name",ref:"name"}[group]||"label")] ||
      value.ipa || value.concept || "未命名";
    const desc=meta?.subtitle || value.hint || (k.startsWith("new-")?"自建条目":k);
    return {group,k,t,meta,base,value,title,desc};
  }
  function status(save=true) {
    const count=changed().length;
    $("state").textContent=count ? "本机草稿已保存　"+count+" 项待发布" : "与已载入版本一致";
    $("undo").disabled=!undo.length;
    $("redo").disabled=!redo.length;
    $("preview").disabled=false;
    $("publish").disabled=!count || draftConflict;
    if (save && !draftConflict) {
      try {
        if (count) localStorage.setItem(key,encoded({base:published,edits}));
        else localStorage.removeItem(key);
      } catch { $("state").textContent="存储空间不足，请导出备份"; }
    }
    if (draftConflict) $("state").textContent="已保留旧草稿，请先处理版本冲突";
  }
  function change(id,next,coalesce=false) {
    if (!coalesce || undo.at(-1)?.id !== id) {
      undo.push({id,old:clone(edits[id])});
      if (undo.length>120) undo.shift();
    }
    redo.length=0;
    if (next && Object.keys(next).length) edits[id]=next;
    else delete edits[id];
    status();
  }
  function step(from,to) {
    const item=from.pop();
    if (!item) return;
    to.push({id:item.id,old:clone(edits[item.id])});
    if (item.old) edits[item.id]=item.old; else delete edits[item.id];
    status(); open(split(item.id)[0],item.id);
  }
  function collect(t) {
    const ids=[...t.items.keys()].map(k=>t.id+":"+k);
    if (t.seed) for (const id of Object.keys(edits)) if(id.startsWith(t.id+":new-")) ids.unshift(id);
    return ids;
  }
  function fields(t,value,k) {
    return typeof t.fields==="function" ? t.fields(value,k.startsWith("new-")) : t.fields;
  }
  function options(type,r) {
    if (typeof type==="object") return type;
    if (!["source","place"].includes(type)) return null;
    const list={};
    for(const id of collect(tabs[type])) {
      const {value:v,k}=describe(id);
      if (type==="place" && (v.kind==="survey") !== (r.type==="survey")) continue;
      list[k]=[v.name,v.province || v.locator || v.edition].filter(Boolean).join(" / ")+"  ("+k+")";
    }
    return list;
  }
  function validate() {
    try { C.parse(file()); } catch(e) { toast(e.message); return false; }
    for (const id of Object.keys(edits)) {
      const {t,value:v,k,base}=describe(id);
      const fail = msg => { open(t.id,id); toast(msg); return false; };
      if (v.hidden) continue;
      if (t.id==="word" && !v.form?.trim() && !v.ipa?.trim()) return fail("请填写词形或音标");
      for (const f of fields(t,v,k)) {
        const x=v[f.key], opts=options(f.type,v);
        if (f.required && !(String(x??"").trim())) return fail("请填写"+f.label);
        if (x!=null && opts && !Object.hasOwn(opts,x)) return fail("请重新选择"+f.label);
        if (f.type==="url" && x && !C.validURL(x)) return fail("请填写 http 或 https 链接");
        const limit={longitude:180,latitude:90}[f.type];
        if (limit && (!Number.isFinite(x)||Math.abs(x)>limit)) return fail("请核对"+f.label);
        if (t.id==="copy") {
          for(const token of String(base.text).match(/\{\w+\}/g)||[]) if(!x.includes(token)) return fail("请保留 "+token);
        }
      }
    }
    return true;
  }
  const icons = [
    "m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
    "m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15M15 6v15",
    "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    "M3 6h18v13H3zM3 10h18M9 10v9M3 14h18",
    "M5 4h14v4M5 4v4M12 4v16M8 20h8",
    "M5 3l15 10-7 1-3 7zM15 16l4 5",
    "M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"
  ];
  function open(id,focus) {
    current=tabs[id];
    const index=sections.findIndex(s=>s.includes(id)), section=sections[index];
    $("nav").replaceChildren(...sections.map(([title,first],j)=>{
      const b=button(title,()=>open(first),index===j?"active":"");
      const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
      svg.setAttribute("viewBox","0 0 24 24");
      const path=document.createElementNS(svg.namespaceURI,"path"); path.setAttribute("d",icons[j]);
      svg.append(path); b.prepend(svg);
      return b;
    }));
    $("heading").textContent=section[0];
    $("tabs").replaceChildren(...section.slice(1).map(k=>button(tabs[k].title,()=>open(k),k===id?"active":"")));
    $("add").hidden=!current.seed && !["button","layer","label"].includes(id);
    const addId=id==="button"?"action":current.seed?id:"symbol";
    $("add").textContent="+ 新增"+({symbol:"图例",action:"按钮",word:"语料",place:"调查地",source:"来源",para:"段落",quick:"快捷词",ref:"链接",link:"链接"}[addId]||"条目");
    $("add").onclick=()=>{
      const key=addId+":new-"+crypto.randomUUID();
      change(key,clone(tabs[addId].seed)); open(addId,key);
    };
    $("query").value="";
    $("query").placeholder=id==="word"?"词形、音标、地点或来源":"搜索名称或内容";
    const groups=[...new Set([...current.items.values()].map(m=>m.groupName).filter(Boolean))];
    $("scope").replaceChildren(new Option("全部分类",""),...groups.map(g=>new Option(g,g)));
    $("scope").hidden=groups.length<2;
    $("work").classList.toggle("review",id==="changes");
    refresh(focus);
  }

  function refresh(focus) {
    const q=$("query").value.toLowerCase().trim().split(/\s+/), scope=$("scope").value;
    const all=current.id==="changes"?changed():collect(current);
    rows=all.filter(id=>{
      if (!scope && !q[0]) return true;
      const [group,k]=split(id),meta=tabs[group].items.get(k);
      if(scope && meta?.groupName!==scope) return false;
      if(!q[0]) return true;
      const hay=[id,meta?.subtitle,...Object.values(meta?.base||{}),...Object.values(edits[id]||{})].join(" ").toLowerCase();
      return q.every(w=>hay.includes(w));
    });
    page=Math.max(0,Math.floor(rows.indexOf(focus)/pageSize));
    selected=rows.includes(focus)?focus:rows[0];
    drawList(); drawDetail();
  }
  function drawList() {
    $("rows").replaceChildren(...rows.slice(page*pageSize,(page+1)*pageSize).map(id=>{
      const {title,desc,value:v,t}=describe(id);
      const b=button("",()=>{selected=id;drawList();drawDetail();},id===selected?"active":"");
      const text=el("span");
      const badge=v.hidden?"已移除":encoded(edits[id])!==encoded(published[id])?"草稿":"";
      if (v.color) {
        const dot=el("i"); dot.style.backgroundColor=v.color; b.append(dot);
      }
      text.append(el("b",title),el("small",current.id==="changes"?t.title:desc));
      b.append(text);
      if (badge) b.append(el("em",badge));
      return b;
    }));
    $("total").textContent=rows.length.toLocaleString()+" 条";
    $("page").textContent=(rows.length?page+1:0)+" / "+Math.ceil(rows.length/pageSize);
    $("prev").disabled=page===0; $("next").disabled=(page+1)*pageSize>=rows.length;
    $("rows").scrollTop=0;
    const active = $("rows").querySelector(".active");
    if (active) $("rows").scrollTop = Math.max(0, active.getBoundingClientRect().top-$("rows").getBoundingClientRect().top-$("rows").clientHeight/2);
  }
  function inputFor(id,field,r,base) {
    const {label,key:k,type}=field, opts=options(type,r);
    const wrap=el("label",label+(field.required?" *":""));
    const input=el(opts?"select":type==="textarea"?"textarea":"input");
    input.name=k;
    if (opts) {
      if (typeof type==="string") input.add(new Option("请选择",""));
      for(const [key,text] of Object.entries(opts)) input.add(new Option(text,key));
    } else if (type!=="textarea") input.type=["longitude","latitude"].includes(type)?"number":type;
    if (input.type==="number") input.step="any";
    if (type==="checkbox") {input.checked=!!r[k]; wrap.className="check";}
    else input.value=r[k]??"";
    if(type==="textarea") { wrap.className="wide"; input.rows=Math.min(9,Math.max(3,Math.ceil(input.value.length/30))); }
    if(opts && typeof type==="string") wrap.className="wide";
    if(type==="color") {
      const sample=el("output",input.value); wrap.append(sample);
      input.addEventListener("input",()=>sample.textContent=input.value);
    }
    let editing=false;
    input.onblur=()=>editing=false;
    input.oninput=()=>{
      const patch={...edits[id]};
      let v=type==="checkbox"?input.checked:input.type==="number" && input.value!==""?Number(input.value):input.value;
      patch[k]=v;
      if (!id.includes(":new-") && v===base[k]) delete patch[k];
      if (k==="action") patch.value=v==="period"?"modern":"";
      if (k==="shape" && v!=="point") {
        delete patch.longitude; delete patch.latitude; delete patch.url;
      }
      if (k==="type") {patch.era=v==="survey"?"近现代":"汉代";patch.place="";patch.source="";}
      change(id,patch,editing);
      editing=!opts && type!=="checkbox";
      const scroll=$("rows").scrollTop; drawList(); $("rows").scrollTop=scroll;
      if(["action","type","shape"].includes(k)) drawDetail();
      else updateSample(id);
    };
    wrap.append(input);
    return wrap;
  }
  function updateSample(id) {
    const {title,desc,value:v,group}=describe(id);
    const sample=$("sample");
    sample.replaceChildren();
    const label=el("strong",title);
    const marker=el("i");
    if (v.color) {marker.style.background=v.color;marker.className=v.shape||"";sample.append(marker);}
    if(["action","button"].includes(group)) label.className="demo-button";
    const text=el("div");
    text.append(label);
    const sub=group==="word"?[v.concept,v.ipa,v.note].filter(Boolean).join(" / "):v.hint || v.years || (desc!==title?desc:"");
    if (sub) text.append(el("small",sub));
    sample.append(text);
  }
  function drawDetail() {
    const host=$("detail");
    host.replaceChildren(); host.scrollTop=0;
    if (current.id==="changes") return review(host);
    if (!selected) {
      host.append(el("h2",current.seed && !$("query").value?"在这里新增第一条内容":"没有匹配的条目"),el("p",current.tip));
      return;
    }
    const id=selected, {value:r,group,k,t,base,meta}=describe(id);
    const top=el("div",null,"detailTop");
    top.append(el("h2",meta?.groupName || t.title));
    const reset=button("恢复原值",()=>{change(id,null);refresh(id);});
    const remove=button(r.hidden?"恢复显示":"移除",()=>{
      if (!r.hidden && !confirm("移除「"+describe(id).title+"」？发布前可撤销。")) return;
      if (!meta) change(id,null);
      else {
        const patch={...edits[id]};
        if(r.hidden) delete patch.hidden; else patch.hidden=true;
        change(id,patch);
      }
      refresh(id);
    },"danger");
    if (meta) top.append(reset);
    if (["word","para","ref","quick","link","symbol","action","button"].includes(group) ||
      group==="label"&&"checked" in r) top.append(remove);
    const sample=el("div");sample.id="sample";
    host.append(top,sample);
    updateSample(id);
    if (r.hidden) {host.append(el("p","已从网站移除。可以恢复显示，或恢复原值。"));return;}
    const form=el("div",null,"fields");
    form.append(...fields(t,r,k).map(f=>inputFor(id,f,r,base)));
    if (form.children.length===1) form.firstChild.className="wide";
    host.append(form);
    if (t.tip) host.append(el("p",t.tip,"tip"));
    if (meta && group==="word" && r.type==="historical") host.append(el("p","出处与地点　"+meta.subtitle));
  }
  function review(host) {
    host.append(el("h2","待发布更改　"+changed().length+" 项"),
      el("p","编辑会自动保存在当前浏览器。预览用于核对草稿，确认发布后才会更新公开网站。"));
    if (selected) {
      const {base,t}=describe(selected);
      const before=published[selected]||{}, after=edits[selected]||{};
      const labels=Object.fromEntries(fields(t,{...base,...after},split(selected)[1]).map(f=>[f.key,f.label]));
      for(const k of new Set([...Object.keys(before),...Object.keys(after)])) {
        if(before[k]===after[k]) continue;
        const line=el("div",null,"difference");
        const show=x=>x===true?"是":x===false?"否":String(x??"空");
        line.append(el("b",labels[k]||({hidden:"移除"}[k]||k)),el("del",show(before[k]??base[k])),el("span",show(after[k]??base[k])));
        host.append(line);
      }
      host.append(button("撤销此项更改",()=>{change(selected,published[selected]);refresh();}));
    }
    const action=el("div",null,"actions");
    action.append(button("导出内容备份",()=>{
      const a=el("a");a.download="editor.json";
      a.href=URL.createObjectURL(new Blob([file()],{type:"application/json"}));a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),3000);
    }),button("放弃全部草稿",()=>{
      if(!confirm("清空本机草稿并载入网站版本？")) return;
      edits=clone(published);draftConflict=false;
      undo.length=redo.length=0;$("error").hidden=true;status();refresh();
    },"danger"));
    host.append(action);
  }

  window.addEventListener("storage",event=>{
    if (event.key!==key || event.newValue===encoded({base:published,edits})) return;
    draftConflict=true;
    $("error").hidden=false;
    $("error").textContent="另一个标签页更新了草稿。请先导出本页备份，再刷新载入新的草稿。";
    status(false);
  });
  $("undo").onclick=()=>step(undo,redo);
  $("redo").onclick=()=>step(redo,undo);
  $("query").oninput=$("scope").onchange=()=>refresh();
  for (const [id,delta] of [["prev",-1],["next",1]]) $(id).onclick=()=>{
    page+=delta; selected=rows[page*pageSize]; drawList();drawDetail();
  };
  $("preview").onclick=()=>{
    if(!validate()) return;
    try {sessionStorage.setItem(key+":preview",file());}
    catch {return toast("预览空间不足，请导出备份");}
    $("frame").src="./?preview=1";
    $("stage").showModal();
  };
  $("stage").onclose=()=>{$("frame").src="about:blank";sessionStorage.removeItem(key+":preview");};
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  $("publish").onclick=()=>{
    if (!validate()) return;
    $("diff").textContent="将发布 "+changed().length+" 项修改。可先在「草稿与发布」核对差异。";
    $("message").textContent="";
    $("send").disabled=false;
    $("publishBox").showModal();
  };
  $("send").onclick=async()=>{
    const dialog = $("publishBox");
    dialog.oncancel=e=>e.preventDefault();
    dialog.querySelector("[data-close]").disabled=true;
    $("send").disabled=true;
    $("message").textContent="正在核对仓库版本…";
    try {
      const result=await publishAtlas(file(),published);
      if (!dialog.isConnected) return;
      published=clone(edits); undo.length=redo.length=0;status();refresh(selected);
      $("state").textContent="已提交，等待 Pages 部署";
      $("message").textContent="已提交 "+result+"。部署完成后刷新公开地图。";
    } catch(error) {
      // A 401 removes the workspace before the rejected request settles.
      if (dialog.isConnected) $("message").textContent=error.message;
    } finally {
      if (dialog.isConnected) {
        dialog.oncancel=null;
        dialog.querySelector("[data-close]").disabled=false;
        $("send").disabled=!changed().length;
      }
    }
  };
  async function init() {
    const json = async name=>{
      const r=await fetch("data/"+name+".json",{cache:"no-cache"});
      if(!r.ok) throw Error("读取失败："+name);
      return r.text();
    };
    const [data,copy,corpus,recon,sim]=await Promise.all([json("editor"),json("site-copy"),LexiconSearch.loadExtended(),
      json("dialect-reconstruction"),json("xihan-simulation")]);
    if(!corpus?.meta?.ext || corpus.supplementMissing) throw Error("词库未完整载入，请刷新重试");
    ({tabs,sections}=buildCatalog(JSON.parse(copy),corpus,JSON.parse(recon),JSON.parse(sim)));
    published=C.parse(data).edits; edits=clone(published);
    let local;
    try { local=localStorage.getItem(key); } catch { toast("浏览器禁止本地存储，请及时导出备份"); }
    if (local) {
      const saved=JSON.parse(local);
      edits=C.parse(encoded({version:1,edits:saved.edits})).edits;
      if(encoded(saved.base)!==encoded(published) && changed().length) {
        draftConflict=true;
        $("error").hidden=false;
        $("error").textContent="发布版本已更新。为避免覆盖，已暂停发布。请到「草稿与发布」导出备份，再放弃旧草稿并重新核对。";
      }
    }
    open("layer");status(false);
  }
  init().catch(e=>{
    $("state").textContent="载入失败";
    $("error").hidden=false;$("error").textContent=e.message;
    console.error(e);
  });
};
