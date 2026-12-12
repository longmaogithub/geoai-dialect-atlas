/* 近现代交界调查。与词表、县界分别管理，按原资料的尺度显示。 */
(() => {
  "use strict";
  const api = window.atlasMap;
  const study = window.CONTACT_STUDY;
  if (!api?.map || !study) return;
  const { map, dialect } = api;
  const { records, source } = study;
  const studyBox = document.getElementById("contactStudy");
  const legend = document.getElementById("contactLegend");
  const notice = document.getElementById("contactNotice");
  const focus = document.getElementById("contactFocus");
  const viewport = document.getElementById("mapViewport");
  const detailZoom = 8.5;
  const streetCutoff = 12;
  const pane = "contactPane";
  map.createPane(pane).style.zIndex = "435";
  const boundaries = L.featureGroup();
  const sites = L.featureGroup();
  let popup = null;

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function link(label, href) {
    const node = element("a", label);
    node.href = href;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }

  function key(record) {
    const icon = element("i", "", `contact-key contact-${record.kind}`);
    icon.setAttribute("aria-hidden", "true");
    return icon;
  }

  function content(record) {
    const card = element("article", "", "contact-card");
    card.dataset.contact = record.id;
    card.append(element("small", `${source.survey} · ${record.coordinates ? "县域局部示意" : "乡镇一带示意"}`));
    const title = element("h3", `${record.label} · ${record.name}`);
    title.prepend(key(record));
    card.append(title);
    if (record.forms) {
      card.append(element("strong", `${record.dialect} · 否定词 ${record.forms.join("、")}`));
    }
    card.append(element("p", record.note));
    const refs = element("div", source.author + " 2003 ", "contact-refs");
    for (const [page, label] of record.refs) {
      const ref = link(`${label} p.${page}`, `${source.url}#page=${page}`);
      ref.title = `${source.author} · ${source.title} · ${source.publication}`;
      refs.append(ref);
    }
    card.append(refs);
    const browse = element("div", "", "contact-browse");
    for (const item of records) {
      const button = element("button", item.label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(item === record));
      button.addEventListener("click", () => inspect(item));
      browse.append(button);
    }
    card.append(browse);
    return card;
  }

  function frameStudy() {
    map.closePopup();
    dialect.clear();
    map.fitBounds(sites.getBounds().extend(boundaries.getBounds()), {
      paddingTopLeft: [40, 146], paddingBottomRight: [40, 110], maxZoom: 10.5, animate: false
    });
    viewport.scrollIntoView({ block: "center", behavior: "instant" });
  }

  function inspect(record, location) {
    if (map.getZoom() < detailZoom || map.getZoom() >= streetCutoff) frameStudy();
    if (dialect.state.selectedUnitId || dialect.state.selectedNodeId) dialect.clear();
    const top = viewport.querySelector(".map-search-shortcut").getBoundingClientRect().bottom
      - viewport.getBoundingClientRect().top + 8;
    const width = Math.min(320, viewport.clientWidth - 74);
    map.closePopup();
    popup = L.popup({
      className: "contact-popup", minWidth: width, maxWidth: width,
      maxHeight: Math.max(120, viewport.clientHeight - top - 115),
      autoPanPaddingTopLeft: [12, top], autoPanPaddingBottomRight: [12, 45], offset: [0, -8]
    }).setLatLng(location || record.position).setContent(content(record)).openOn(map);
  }

  function addBoundary(record) {
    const band = record.kind === "band";
    const group = band ? L.polygon : L.polyline;
    const layer = group(record.coordinates, {
      pane, className: `contact-shape contact-${record.kind}`,
      color: band ? "#c18417" : "#5b3078", weight: band ? 1 : 4,
      fillOpacity: 0.38, dashArray: band ? null : "7 5", bubblingMouseEvents: false
    });
    layer.bindTooltip(`${record.label} · ${record.name}（示意）`);
    layer.on("dblclick", L.DomEvent.stopPropagation);
    layer.on("click", event => inspect(record, event.latlng)).addTo(boundaries);
  }

  function addSite(record) {
    const symbol = element("span", "", "contact-symbol");
    symbol.append(key(record), element("span", record.label));
    const icon = L.divIcon({ className: `contact-site site-${record.id}`, html: symbol, iconSize: [40, 40] });
    const title = `${record.label} · ${record.name} · ${record.dialect}`;
    L.marker(record.position, { pane: "pointsPane", icon, title, alt: title, riseOnHover: true })
      .on("dblclick", L.DomEvent.stopPropagation)
      .on("click", () => inspect(record)).addTo(sites);
  }

  for (const record of records) {
    if (!record.coordinates) addSite(record);
    const button = element("button", record.label);
    button.type = "button";
    button.prepend(key(record));
    button.dataset.contact = record.id;
    button.addEventListener("click", () => {
      frameStudy();
      inspect(record);
    });
    legend.append(button);
  }

  // 先画面后画线，保证共边处的线仍可点选。
  records.filter(item => item.kind === "band").forEach(addBoundary);
  records.filter(item => item.kind === "line").forEach(addBoundary);
  focus.addEventListener("click", frameStudy);

  const shortcut = element("button", "", "contact-shortcut");
  shortcut.type = "button";
  shortcut.setAttribute("aria-label", "查看丹徒—丹阳交界调查");
  shortcut.append(element("strong", "丹徒—丹阳交界 ↗"));
  for (const [kind, label] of [["line", "线"], ["band", "带"], ["point", "点"]]) {
    shortcut.append(key({ kind }), label);
  }
  shortcut.addEventListener("click", frameStudy);
  viewport.append(shortcut);

  const details = element("details", "");
  details.append(element("summary", "资料尺度、县级对照与缺口"));
  details.append(element("p", `${source.survey}。${source.scope}`));
  details.append(link(`${source.author} · ${source.title} · ${source.publication}`, source.url));
  details.append(element("p", "线、带据图 1、图 2 和结论概括，未测定村界。其他地段留白，未入选的点可查原文附录。"));
  details.append(element("p", "2012 年地图集整理表把丹徒和丹阳都列入江淮官话洪巢片。县级归属与局部词形的尺度不同，图上分别保留。"));
  details.append(link("2012 地图集整理表 · 第 2104、2105 行", "https://doi.org/10.5281/zenodo.15897647"));
  studyBox.append(details);

  function update({ isModern }) {
    studyBox.hidden = shortcut.hidden = !isModern;
    const zoom = map.getZoom();
    const visible = isModern && zoom < streetCutoff;
    const local = visible && zoom >= detailZoom;
    if (visible) boundaries.addTo(map);
    else boundaries.remove();
    if (local) sites.addTo(map);
    else {
      sites.remove();
      if (popup && map.hasLayer(popup)) popup.remove();
    }
    notice.textContent = !visible
      ? "已超出资料尺度，点上方按钮返回交界。"
      : local ? "4 个调查点 · 线带为局部示意，点选看出处。"
        : "全国图概览 · 放大到交界看两侧与混用点。";
  }
  dialect.subscribe(update);
})();
