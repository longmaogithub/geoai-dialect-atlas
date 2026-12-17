/* 古籍和字音表分开取数。地图只加点，分区仍由原始文献图层提供。 */
(() => {
  "use strict";

  const DATA_URL = "data/dialect-model-ui.json";
  const byId = id => document.getElementById(id);
  const api = () => window.atlasMap || null;

  window.atlasModel = { ready: false, error: "", data: null };

  let model = null;
  let sounds = null;
  let shownPeriod = null;
  const soundTables = id => Object.values(sounds?.tables || {}).filter(item => item.period === id);
  const pointsIn = period => [...period.points, ...soundTables(period.id)];
  let layer = null;
  let popup = null;
  let markers = new Map();
  const periodById = new Map();

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function link(url, text) {
    if (!url) return el("span", "", text);
    const node = el("a", "", text);
    node.href = url;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }

  const currentPeriodId = () => (api() ? api().periodId : "") || "";
  const inSearchView = () => {
    const shell = byId("mapShell");
    return Boolean(shell && shell.classList.contains("show-results"));
  };
  const periodData = () => model && model.periods.find(item => item.id === currentPeriodId()) || null;
  const periodName = id => (periodById.get(id) || {}).name || id;
  const familyLabel = text => String(text || "").replace(/^chain:/, "").replace(/\|/g, " ");

  function sourceNode(index) {
    const source = model.sources[index];
    if (!source) return null;
    return link(source.url, `${source.name}${source.locator || ""}`);
  }

  // ------------------------------------------------------------------ 地图

  function ensureLayer() {
    if (layer) return true;
    const atlas = api();
    if (!window.L || !atlas || !atlas.map) return false;
    layer = window.L.layerGroup().addTo(atlas.map);
    return true;
  }

  function closePopup() {
    const atlas = api();
    if (popup && atlas && atlas.map && atlas.map._popup === popup) atlas.map.closePopup(popup);
    popup = null;
  }

  function buildPopup(point, period) {
    const box = el("div", "model-popup");
    box.dataset.modelPoint = point.id;
    if (point.source) return soundPopup(box, point);
    box.append(el("p", "popup-kind", "古籍记载"));
    box.append(el("h4", "", point.place));

    const meta = el("dl", "popup-meta");
    const row = (name, value) => {
      meta.append(el("dt", "", name));
      const dd = el("dd", "");
      if (typeof value === "string") dd.textContent = value;
      else if (value) dd.append(value);
      meta.append(dd);
    };
    row("年代", `${period.name}（${period.years}）`);
    row("定位", `${point.precision || "未注明"}代表点`);
    const keys = el("div", "model-keys");
    for (const [type, sense, register] of point.keys) {
      keys.append(el("span", "", `${type} · ${sense} · ${register}`));
    }
    row("内容", keys);
    row("材料", `${point.materialIds.length} 条，出自 ${point.families.map(familyLabel).join("、")}`);
    box.append(meta);

    const excerpt = el("div", "model-excerpt");
    for (const id of point.materialIds) {
      const material = model.materials[id];
      if (!material) continue;
      const line = el("p", "", `「${material.text}」`);
      const source = sourceNode(material.source);
      if (source) line.append(source);
      excerpt.append(line);
    }
    box.append(excerpt);

    box.append(el("p", "popup-note", "这条材料能定位到当地，周边范围待考。"));
    return box;
  }

  function soundPopup(box, point) {
    box.append(el("p", "popup-kind", "字音表"), el("h4", "", point.place + " · " + (point.year || "近现代")));
    box.append(link(point.url, point.source));
    if (point.note) box.append(el("p", "", point.note));
    const pair = sounds.pairs.find(row => row.place === point.place);
    if (pair) {
      const button = el("button", "model-row", "对照两期字音 ↓");
      button.type = "button";
      button.onclick = () => {
        byId("modelCompareA").value = "qing";
        byId("modelCompareB").value = "modern";
        renderCompare(pair.place);
        byId("soundPanel").scrollIntoView({ block: "center" });
        byId("soundPlace").focus({ preventScroll: true });
      };
      box.append(button);
    }
    return box;
  }

  function openPopup(marker, point, period) {
    const atlas = api();
    if (!atlas || !atlas.map || !window.L) return;
    popup = window.L.popup({ className: "model-popup-shell", maxWidth: 320, minWidth: 250 })
      .setLatLng(marker.getLatLng())
      .setContent(buildPopup(point, period));
    popup.openOn(atlas.map);
  }

  function syncLayer() {
    if (!model || !ensureLayer()) return;
    const period = periodData();
    const points = period ? pointsIn(period) : [];
    const hide = inSearchView() || !points.length;
    byId("modelLayer").hidden = hide;
    byId("modelTools").hidden = inSearchView();
    const active = !hide && byId("modelToggle").checked ? period.id : "";
    if (shownPeriod === active) return;
    try {
      closePopup();
      layer.clearLayers();
      markers = new Map();
      shownPeriod = active;
      if (!active) return;
      for (const point of points) {
        const marker = window.L.marker([point.lat, point.lon], {
          pane: "pointsPane",
          keyboard: true,
          bubblingMouseEvents: false,
          icon: window.L.divIcon({
            className: "model-dot-wrap",
            html: "<i class=\"model-dot\"></i>",
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          })
        });
        marker.on("click", () => openPopup(marker, point, period));
        layer.addLayer(marker);
        const node = marker.getElement();
        // divIcon 不是图片，Leaflet 不会写 alt；读屏要的名字自己补上，地图上不写任何字。
        if (node) node.setAttribute("aria-label", `语料点 · ${point.place}`);
        markers.set(point.id, marker);
      }
    } catch (error) {
      console.warn("[atlas] 语料点加载失败", error);
    }
  }

  function focusPoint(point, period) {
    const atlas = api();
    if (!atlas || !atlas.map || !window.L) return;
    if (inSearchView()) byId("exitResults").click();
    byId("modelToggle").checked = true;
    syncLayer();
    byId("mapShell").scrollIntoView({ block: "start" });
    atlas.map.setView([point.lat, point.lon], Math.max(atlas.map.getZoom(), 8), { animate: false });
    const marker = markers.get(point.id);
    if (marker) openPopup(marker, point, period);
  }

  function groupedRows(target, rows, labelOf, reasonOf, withLevel) {
    const groups = new Map();
    for (const row of rows) {
      const reason = reasonOf(row);
      if (!groups.has(reason)) groups.set(reason, []);
      groups.get(reason).push(row);
    }
    for (const [reason, items] of groups) {
      const block = el("div", "model-group");
      const names = items.map(row => (withLevel ? `${labelOf(row)}（${row.level}）` : labelOf(row))).filter(Boolean);
      if (names.length) block.append(el("p", "model-group-names", names.join("、")));
      block.append(el("p", "model-group-reason", reason));
      target.append(block);
    }
  }

  function renderPeriod() {
    const period = periodData();
    const conclusion = byId("modelConclusion");
    if (!period || !conclusion) return;
    const tables = soundTables(period.id);
    conclusion.textContent = "地图当前显示" + period.name + (period.id === "modern" ? "" : " · 古籍语料点 " + period.points.length + " 处") +
      (tables.length ? " · 字音表 " + tables.length + " 份" : "");
    byId("modelArchiveTitle").textContent = "查看" + period.name + "资料";
    const points = byId("modelPointsList");
    points.replaceChildren();
    if (!pointsIn(period).length) points.append(el("p", "model-empty", "本期暂无可定位的语料。"));
    for (const point of pointsIn(period)) {
      const button = el("button", "model-row");
      button.type = "button";
      button.dataset.modelPoint = point.id;
      button.append(el("strong", "", point.place));
      button.append(el("span", "", point.source ? (point.year || "近现代") + " 字音表" :
        point.materialIds.length + " 条记载"));
      button.addEventListener("click", () => focusPoint(point, period));
      points.append(button);
    }
    byId("modelPointsTitle").textContent = "语料点（" + pointsIn(period).length + "）";

    const blanks = byId("modelBlanksList");
    blanks.replaceChildren();
    if (!period.blanks.length) blanks.append(el("p", "model-empty", "无"));
    else groupedRows(blanks, period.blanks, row => row.place, () => "这些地方缺少可核对的具体读音或说法。", false);
    byId("modelBlanksTitle").textContent = "资料不足（" + period.blanks.length + "）";

    const unplaced = byId("modelUnplacedList");
    unplaced.replaceChildren();
    if (!period.unplaced.length) unplaced.append(el("p", "model-empty", "无"));
    else groupedRows(unplaced, period.unplaced, row => row.place,
      row => row.level === "城邑" ? "具体位置待考。" : "记载范围较广，难以定位到城镇。", true);
    byId("modelUnplacedTitle").textContent = "位置待考（" + period.unplaced.length + "）";

    const commentaries = byId("modelCommentariesList");
    commentaries.replaceChildren();
    if (!period.commentaries.length) commentaries.append(el("p", "model-empty", "无"));
    for (const row of period.commentaries) {
      const item = el("div", "model-commentary");
      const scope = row.originalScope && row.originalScope !== row.region
        ? `${row.region}（原文作${row.originalScope}）`
        : row.region;
      item.append(el("p", "model-commentary-head", `${scope} · ${row.featureType} · ${row.sense}：${row.value}`));
      const material = model.materials[row.materialId];
      if (material) {
        const line = el("p", "model-commentary-text", `「${material.text}」`);
        const source = sourceNode(row.source);
        if (source) line.append(source);
        item.append(line);
      }
      commentaries.append(item);
    }
    byId("modelCommentariesTitle").textContent = `古人评音（${period.commentaries.length} 条）`;
  }

  function column(title) {
    const node = el("section", "model-col");
    node.dataset.modelColumn = title;
    node.append(el("h4", "", title));
    return node;
  }

  function line(parent, label, value) {
    const row = el("p", "model-line");
    if (label) row.append(el("strong", "", label));
    row.append(el("span", "", value));
    parent.append(row);
  }

  function renderTheme() {
    if (!model) return;
    const body = byId("modelThemeBody");
    body.replaceChildren();
    const theme = model.themes.find(item => item.themeId === byId("historyTrack")?.value);
    byId("modelTheme").hidden = !theme;
    if (!theme) return;
    const color = byId("historyReadout")?.style.getPropertyValue("--topic-color");
    const name = el("strong", "model-theme-name", theme.name);
    if (color) name.style.setProperty("--topic-color", color);
    const grid = el("div", "model-two-col");
    const cover = column("记录覆盖");
    const verdict = column("语言判定");
    for (const node of theme.placeNodes) {
      const parts = [];
      if (node.attestedPeriodIds.length) parts.push("有语料 · " + node.attestedPeriodIds.map(periodName).join("、"));
      if (node.recordOnlyPeriodIds.length) parts.push("仅提及 · " + node.recordOnlyPeriodIds.map(periodName).join("、"));
      line(cover, node.place, parts.join(" / ") || "待考");
    }
    if (theme.regions.length || theme.unplacedRows.length) {
      const scope = el("details", "model-scope");
      scope.append(el("summary", "", "查看原文地名"));
      for (const region of theme.regions) {
        line(scope, region.region, [region.upstreamScopes.join("、"), region.periodsMentioned.map(periodName).join("、")]
          .filter(Boolean).join(" · "));
      }
      for (const row of theme.unplacedRows) line(scope, row.place, row.level);
      cover.append(scope);
    }
    if (!theme.crossPeriodSharedKeyPairs) {
      line(verdict, "", "古籍里还找不到同一地点、两期都记下的同一种说法或读音。");
    }
    if (theme.themeId === "bashu") {
      line(verdict, "东汉到魏晋", "益州的辖境比记载蜀语的地点广。蜀语的范围有没有缩小，暂时无法判断。");
    }
    if (theme.themeId === "wu") {
      line(verdict, "隋唐五代到北宋", "“吴楚”是泛称，两浙路是行政区。吴地口音有没有向外扩展，暂时无法判断。");
      const paired = (sounds?.pairs || []).filter(p => ["宜兴", "上海"].includes(p.place));
      if (paired.length) line(verdict, "清代到近现代", paired.map(p => p.place).join("、") + "有字音表可逐字对照。");
    }
    grid.append(cover, verdict);
    body.append(name, grid);
  }

  function fillCompare() {
    const a = byId("modelCompareA");
    const b = byId("modelCompareB");
    for (const period of model.periods) {
      a.add(new Option(period.name, period.id));
      b.add(new Option(period.name, period.id));
    }
    a.value = "qing";
    b.value = "modern";
  }

  function renderCompare(preferred) {
    if (!model) return;
    const grid = byId("modelCompareGrid");
    const source = byId("modelCompareA").value;
    const target = byId("modelCompareB").value;
    grid.replaceChildren();
    byId("soundPanel").hidden = true;
    if (source === target) {
      grid.append(el("p", "model-compare-note", "请选择两个不同的年代。"));
      return;
    }
    const [a, b] = model.periods.filter(p => p.id === source || p.id === target);
    const records = column("记录变化");
    const speech = column("语言变化");
    const pending = column("仍待确认");
    const inPeriod = (p, id) => p.attested.includes(id) || p.recordOnly.includes(id);
    const places = model.places.filter(p => inPeriod(p, a.id) || inPeriod(p, b.id));
    const both = places.filter(p => inPeriod(p, a.id) && inPeriod(p, b.id));
    const describe = (title, subset) => {
      const text = subset.slice(0, 4).map(p => p.place).join("、");
      line(records, title, text + (subset.length > 4 ? "等 " + subset.length + " 处" : text ? "" : "无"));
    };
    const matched = both.flatMap(p => p.pairs.filter(group =>
      group.fromPeriodId === a.id && group.toPeriodId === b.id && group.independentKeys
    ).map(group => ({ place: p.place, ...group })));
    if (b.id === "modern") {
      describe(a.name + "文献提及", places);
    } else {
      describe("仅" + a.name + "提及", places.filter(p => !inPeriod(p, b.id)));
      describe("仅" + b.name + "提及", places.filter(p => !inPeriod(p, a.id)));
      describe("两期都提及", both);
    }
    const pairs = (sounds?.pairs || []).filter(p =>
      sounds.tables[p.left].period === a.id && sounds.tables[p.right].period === b.id);
    const tables = [...soundTables(a.id), ...soundTables(b.id)];
    const only = tables.filter(t => !pairs.some(p => p.place === t.place));
    for (const period of [a, b]) {
      const count = soundTables(period.id).length;
      if (count) line(records, period.name + "字音表", count + " 份");
    }
    for (const group of matched) {
      line(speech, group.place, group.independentKeys + " 项可比，" + group.same + " 项相同。");
      line(group.verdict === "暂时无法判断" ? pending : speech, group.place, group.verdict);
    }
    if (pairs.length) {
      const groups = pairs.flatMap(p => p.groups);
      const total = groups.reduce((sum, g) => sum + g.matches.length, 0);
      const different = groups.reduce((sum, g) => sum + g.different, 0);
      line(speech, pairs.map(p => p.place).join("、"), "可逐字对照。");
      line(speech, "", "对照 " + total + " 组读音，" + different + " 组的声母或韵尾不同。");
      line(pending, "", "调查点和记音方式也可能造成差异。");
      const place = byId("soundPlace");
      const selected = preferred || place.value;
      place.replaceChildren(...pairs.map(p => new Option(p.place, p.place)));
      if (pairs.some(p => p.place === selected)) place.value = selected;
      byId("soundPanel").hidden = false;
      fillSounds();
    } else if (!matched.length && (sounds || b.id !== "modern")) {
      line(speech, "", "缺少同一地点、同一读音或说法的两期记录。");
      line(pending, "", "两期记载范围不同，方言区是否变化仍待确认。");
    }
    if (only.length) line(pending, "缺另一期字音表", only.map(t => t.place).join("、"));
    if (both.length > matched.length) line(pending, "古籍", "有些同地记载的内容无法逐项对照。");
    if (!sounds && [a.id, b.id].some(id => id === "qing" || id === "modern")) {
      line(pending, "", "字音表未加载，本次仅列古籍。");
      if (speech.childElementCount === 1) line(speech, "", "暂无可用的对照资料。");
    }
    grid.append(records, speech, pending);
  }

  function selectedPair() {
    return sounds?.pairs.find(p => p.place === byId("soundPlace").value);
  }

  function fillSounds() {
    const pair = selectedPair();
    if (!pair) return;
    const picker = byId("soundGroup");
    const selected = picker.value;
    picker.replaceChildren(...pair.groups.map(g => new Option(g.name, g.id)));
    if (pair.groups.some(g => g.id === selected)) picker.value = selected;
    renderSounds();
  }

  function renderSounds() {
    const pair = selectedPair();
    if (!pair) return;
    const group = pair.groups.find(g => g.id === byId("soundGroup").value);
    const [left, right] = [sounds.tables[pair.left], sounds.tables[pair.right]];
    const body = byId("soundDetails");
    body.replaceChildren();
    const total = group.matches.length;
    const count = total + " 个字中，" + (total - group.different) + " 个相同，" + group.different + " 个不同";
    body.append(el("strong", "", group.name + " · " + count));
    if (left.note) line(body, "", left.note);
    const table = el("table", "sound-table");
    const heading = table.createTHead().insertRow();
    for (const label of ["字", left.year + " 年", "近现代", "对照结果"]) {
      const th = el("th", "", label);
      th.scope = "col";
      heading.append(th);
    }
    const rows = table.createTBody();
    for (const [glyph, a, b, oldName, newName] of group.matches) {
      const row = rows.insertRow();
      const th = el("th", "", glyph);
      th.scope = "row";
      row.append(th);
      for (const [source, n] of [[left, a], [right, b]]) {
        const ipa = source.rows[n][1];
        const ref = link(source.url + "#L" + n, ipa.split("〚")[0]);
        ref.title = source.source + " · 第 " + n + " 行 · " + ipa;
        row.insertCell().append(ref);
      }
      const diff = oldName !== newName;
      row.insertCell().textContent = diff ? oldName + " → " + newName : oldName + " 相同";
      if (diff) row.className = "sound-difference";
    }
    const viewport = el("div", "sound-scroll");
    viewport.append(table);
    body.append(viewport);
    line(body, "", "点音标查看原行。数字是原表调号，本次不比较声调。");
    for (const source of [left, right]) {
      const p = el("p", "model-line");
      p.append(el("strong", "", source.year || "近现代"), link(source.url, source.source));
      body.append(p);
    }
  }

  function fillFeature() {
    const select = byId("modelFeatureKey");
    if (!select || select.options.length) return;
    const keys = model.featureKeys.slice().sort((x, y) => y.observations.length - x.observations.length);
    for (const key of keys) {
      select.add(new Option(`${key.type} · ${key.sense} · ${key.register}（${key.observations.length} 条）`,
        `${key.type}\u0000${key.sense}\u0000${key.register}`));
    }
  }

  function renderFeature() {
    const body = byId("modelFeatureBody");
    const select = byId("modelFeatureKey");
    if (!body || !select || !model) return;
    body.replaceChildren();
    const value = select.value;
    const key = model.featureKeys.find(item => `${item.type}\u0000${item.sense}\u0000${item.register}` === value);
    if (!key) {
      body.append(el("p", "model-empty", "请选择比较内容。"));
      return;
    }
    const byPeriod = new Map();
    for (const [periodId, place, observation] of key.observations) {
      if (!byPeriod.has(periodId)) byPeriod.set(periodId, []);
      byPeriod.get(periodId).push(`${place}：${observation}`);
    }
    for (const period of model.periods) {
      const rows = byPeriod.get(period.id);
      if (!rows) continue;
      const line = el("p", "model-line");
      line.append(el("strong", "", period.name));
      line.append(el("span", "", rows.join("，") + "。"));
      body.append(line);
    }
    body.append(el("p", "model-line", "其他年代暂无记录。"));
  }

  // ------------------------------------------------------------------ 启动

  function renderAll() {
    syncLayer();
    renderPeriod();
    renderTheme();
    renderCompare();
    renderFeature();
  }

  function start() {
    const section = byId("modelResults");
    if (!section) return;
    document.addEventListener("atlas-period", () => {
      syncLayer();
      renderPeriod();
    });
    const shell = byId("mapShell");
    if (shell && window.MutationObserver) {
      new window.MutationObserver(() => syncLayer()).observe(shell, { attributes: true, attributeFilter: ["class"] });
    }
    const track = byId("historyTrack");
    if (track) track.addEventListener("change", renderTheme);
    for (const id of ["modelCompareA", "modelCompareB"]) {
      const node = byId(id);
      if (node) node.addEventListener("change", () => renderCompare());
    }
    byId("modelToggle").addEventListener("change", syncLayer);
    byId("goCompare").addEventListener("click", () => {
      section.scrollIntoView({ block: "start" });
      byId("modelCompareA").focus({ preventScroll: true });
    });
    byId("soundPlace").addEventListener("change", fillSounds);
    byId("soundGroup").addEventListener("change", renderSounds);
    const feature = byId("modelFeatureKey");
    if (feature) feature.addEventListener("change", renderFeature);

    const get = async url => {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    };
    const soundData = get("data/sound-comparison.json").then(data => {
      if (data.version !== 1 || !Array.isArray(data.pairs) || !data.tables) throw new Error("字音表格式错误");
      return data;
    }).catch(error => {
      console.warn("[atlas] 字音表加载失败", error);
      return null;
    });
    Promise.all([get(DATA_URL), soundData])
      .then(([data, sound]) => {
        sounds = sound;
        if (!data || data.version !== 1 || !Array.isArray(data.periods) || !Array.isArray(data.places)) {
          throw new Error("派生数据格式不对");
        }
        model = data;
        for (const period of model.periods) periodById.set(period.id, period);
        section.hidden = false;
        fillCompare();
        fillFeature();
        renderAll();
        window.atlasModel = {
          ready: true,
          error: "",
          data: model,
          sounds,
          // 验收用：当前画在地图上的标点，以及按 id 取标点。
          points: () => [...markers.entries()].map(([id, marker]) => ({
            id,
            lat: marker.getLatLng().lat,
            lon: marker.getLatLng().lng
          })),
          marker: id => markers.get(id) || null
        };
      })
      .catch(error => {
        section.hidden = false;
        byId("modelTools").hidden = true;
        section.replaceChildren(el("p", "model-empty", "对照资料加载失败，仍可查看原图。"));
        console.warn("[atlas] 对照资料不可用", error);
        window.atlasModel = { ready: false, error: String(error), data: null };
      });
  }

  try {
    start();
  } catch (error) {
    console.warn("[atlas] 新模型结果没有接上", error);
  }
})();
