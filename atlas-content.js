/* Load the public JSON (or a same-tab, explicitly requested preview) before indexing. */
(() => {
  "use strict";
  window.atlasMap = null; // Prevent the map element ID from masquerading as the API during startup.
  const core = window.EditorCore;
  const byId = id => document.getElementById(id);
  const read = async name => {
    const res = await fetch("data/" + name + ".json", {cache:"no-cache"});
    if (!res.ok) throw Error(name+" HTTP "+res.status);
    return res.text();
  };
  const preview = new URLSearchParams(location.search).has("preview");
  const content = (async () => {
    if (preview) {
      const local = sessionStorage.getItem(core.storageKey+":preview");
      if (local) return core.parse(local);
    }
    return core.parse(await read("editor"));
  })().catch(error => { console.warn("无法读取网站编辑内容", error); return {edits:{}}; });
  window.__atlasSiteCopy = Promise.all([read("site-copy"),content])
    .then(([raw,doc]) => core.copyOf(JSON.parse(raw),doc.edits)).catch(()=>null);

  function applyData(edits) {
    const {pick} = core;
    for (const period of window.ATLAS_PERIODS?.periods || []) pick(period, edits["period:"+period.id],"name years summary");
    for (const era of window.ATLAS_DATA.eras) for (const row of era.records || []) {
      const patch = edits["history:"+row.id];
      pick(row,patch,"name dialectName date original precision direction");
      if (patch?.label || patch?.dialectName || patch?.name) {
        window.ATLAS_HISTORY_LABELS[row.id] = patch.label || patch.dialectName || patch.name;
      }
    }
    for (const [id,book] of Object.entries(window.ATLAS_DATA.sources)) {
      const patch = edits["book:"+id];
      if (patch?.name) book[0] = patch.name;
      if (patch?.url) book[1] = patch.url;
    }
    const atlas = window.DIALECT_ATLAS;
    if (!atlas) return;
    for (const node of atlas.nodes) pick(node,edits["node:"+node.id],"name");
    for (const {properties:p} of atlas.ranges.features) pick(p,edits["node:g:"+p.id],"name");
    for (const unit of atlas.units) {
      unit.groupNames = unit.groupIds.map((id,i) => edits["node:g:"+id]?.name || unit.groupNames[i]);
    }
  }

  function controls(edits) {
    for (const [id,path] of Object.entries(core.controls)) {
      const patch = edits["button:"+id], button = byId(id);
      if (!patch || !button) continue;
      if (patch.hidden) button.classList.add("editor-hidden");
      if (patch.label && !path.includes(".")) button.textContent = patch.label;
    }
    for (const id of Object.keys(core.labels)) {
      const node = document.querySelector('[data-editor="'+id+'"]') || byId(id);
      if (!node) continue;
      const patch = edits["label:"+id];
      if (patch?.text) node.textContent = patch.text;
      if (patch?.hidden) node.closest("label")?.classList.add("editor-hidden");
      if (typeof patch?.checked === "boolean") byId(id).checked = patch.checked;
    }
    for (const row of core.collection([],edits,"action","label action value position")) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = row.label;
      button.onclick = () => {
        if (row.action === "link" && core.validURL(row.value)) window.open(row.value,"_blank","noopener,noreferrer");
        else if (row.action === "period") window.atlasMap.setPeriod(row.value);
        else if (row.action === "search") {
          const input = byId("wordSearch");
          input.value = row.value;
          input.dispatchEvent(new Event("input",{bubbles:true}));
          byId("lexicon").scrollIntoView();
        } else if (["atlas","lexicon","about","modelResults"].includes(row.action)) byId(row.action).scrollIntoView();
        else if (Object.hasOwn(core.controls,row.action)) byId(row.action).click();
      };
      (row.position === "panel" ? byId("panelActions") : byId("mapActions")).append(button);
    }
  }

  function extras(edits) {
    const rows = core.collection([],edits,"symbol","label color hint shape period latitude longitude url checked");
    if (!rows.length) return;
    const {map} = window.atlasMap;
    if (!map || !window.L) return;
    const markers = window.L.layerGroup().addTo(map);
    function refresh() {
      markers.clearLayers();
      const host = byId("extraLegend");
      host.replaceChildren();
      for (const row of rows) {
        if (row.period && row.period !== "all" && row.period !== window.atlasMap.periodId) continue;
        const line = document.createElement("div"), mark = document.createElement("i");
        mark.style.backgroundColor = row.color;
        mark.className = "symbol-"+row.shape;
        const title = document.createElement("span");
        title.textContent = row.label;
        const detail = document.createElement("small");
        detail.textContent = row.hint || "";
        title.append(detail);
        if (row.shape === "point") {
          const point = L.circleMarker([row.latitude,row.longitude],{radius:7, color:"#fff",weight:2,
            fillColor:row.color,fillOpacity:1});
          const card = document.createElement("article");
          card.className = "point-popup";
          for (const [tag, cls, value] of [["p","popup-kind","地图标注"],["h4","",row.label],["p","",row.hint]]) {
            if (!value) continue;
            const line = document.createElement(tag);
            line.className = cls;
            line.textContent = value;
            card.append(line);
          }
          if (core.validURL(row.url)) {
            const link = document.createElement("a");
            link.href = row.url; link.textContent = "查看资料"; link.target = "_blank"; link.rel = "noopener";
            card.append(link);
          }
          point.bindPopup(card, {offset: [0,-9]});
          point.on("popupopen", ({popup}) => {
            Object.assign(popup.options, window.atlasMap.popupLayout());
            popup.update();
          });
          const toggle = document.createElement("input");
          toggle.type = "checkbox"; toggle.checked = row.checked !== false;
          toggle.setAttribute("aria-label","显示"+row.label);
          toggle.onchange = () => toggle.checked ? markers.addLayer(point) : markers.removeLayer(point);
          toggle.onchange();
          const locate = document.createElement("button");
          locate.append(mark,title);
          locate.onclick = () => { toggle.checked = true; toggle.onchange(); map.panTo(point.getLatLng()); point.openPopup(); };
          line.append(toggle,locate);
        } else line.append(mark,title);
        host.append(line);
      }
    }
    document.addEventListener("atlas-period",refresh);
    refresh();
  }

  window.startAtlas = async () => {
    const [{edits},copy] = await Promise.all([content,window.__atlasSiteCopy]);
    window.initialAtlasCopy = copy;
    window.atlasEdits = edits;
    applyData(edits);
    controls(edits);
    // Classic scripts share globals. async=false preserves their original order.
    for (const node of byId("atlasScripts").content.querySelectorAll("script")) {
      const script = document.createElement("script");
      script.async = false;
      script.src = node.src;
      if (node.hasAttribute("data-last")) script.onload = () => {
        extras(edits);
        const load = () => {
          const s = document.createElement("script");
          s.src = node.dataset.modelSrc;
          document.body.append(s);
        };
        if (window.requestIdleCallback) requestIdleCallback(load,{timeout:1500});
        else setTimeout(load,300);
      };
      document.body.append(script);
    }
  };
})();
