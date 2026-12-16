/* 历史地图的三种读法。文献要素、检索和近现代图层仍由 map.js 管理。 */
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const order = ["area", "local", "people", "reading", "broad", "context"];

  window.HistoricalComparison = function ({
    map, parent, shell, el, periods, recordIndex, focusHistory, inspectHistory,
    recordDisplayName, regionLabelPoint, refresh, cacheRegionProjection
  }) {
    const panel = byId("historyCompare");
    if (!panel) return null;
    const track = byId("historyTrack");
    const concept = byId("historyConcept");
    const locate = byId("locateTrack");
    const readout = byId("historyReadout");
    const buttons = panel.querySelectorAll("[data-view]");
    const overlay = L.layerGroup().addTo(parent);
    const labels = [];
    const names = new Map(periods.map(p => [p.id, p.name]));
    const index = new Map(periods.map((p, i) => [p.id, i]));
    const byConcept = new Map();
    const record = id => recordIndex.get(id)?.record;
    const anchor = r => regionLabelPoint(r) || L.latLngBounds(r.coordinates).getCenter();
    let model, view = "compare", active = false, last = "", failed = false;
    let selectedWords = new Set();

    function control(text, onClick, className = "") {
      const button = el("button", className, text);
      button.type = "button";
      button.addEventListener("click", onClick);
      return button;
    }

    function valid(shape) {
      return Array.isArray(shape?.point) && shape.point.length === 2 &&
        shape.point.every(Number.isFinite) && Array.isArray(shape.coordinates) &&
        shape.coordinates.length && shape.coordinates.every(part =>
          Array.isArray(part) && part.length && part.every(ring => Array.isArray(ring) &&
            ring.length > 3 && ring.every(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))));
    }

    function load(data) {
      // 旁挂表与图谱分开发布或浏览器缓存过期时，整套退回原图，避免出现半张新图。
      if (data.version !== 1 || !data.shapes.every(valid) ||
          [...recordIndex.values()].some(({record: r}) => r.kind === "region" && !data.records[r.id]) ||
          Object.entries(data.records).some(([id, r]) => record(id)?.kind !== "region" ||
            !data.tracks[r.track] || !data.roles[r.role]) ||
          Object.values(data.tracks).some(t => t.reference != null && !data.shapes[t.reference]) ||
          data.zones.some(z => !data.shapes[z.overlap] || !Number.isFinite(z.support) ||
            !z.records.length || z.records.some(id => data.records[id]?.role !== "area")) ||
          !Array.isArray(data.matches) || data.words.some(w => !record(w.record) ||
            !data.sources[w.source]?.[1]?.startsWith("https://") || !names.has(w.period))) {
        throw new Error("跨期数据与图谱不匹配");
      }
      track.add(new Option("全部地区", ""));
      Object.entries(data.tracks).forEach(([id, t]) => track.add(new Option(t.name, id)));
      for (const word of data.words) {
        if (!byConcept.has(word.concept)) byConcept.set(word.concept, []);
        byConcept.get(word.concept).push(word);
      }
      const list = [...byConcept].map(([name, words]) => {
        words.sort((a, b) => index.get(a.period) - index.get(b.period));
        return { name, count: new Set(words.map(w => w.period)).size };
      }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-CN"));
      list.forEach(({name}) => concept.add(new Option(name, name)));
      if (byConcept.has("茄子")) concept.value = "茄子";
      model = data;
    }

    fetch("data/historical-comparison.json", {cache: "no-cache"})
      .then(res => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(load)
      .catch(error => {
        console.warn("[atlas] 跨期对照不可用", error);
        failed = true;
        panel.replaceChildren(el("p", "compare-hint", "对比数据加载失败，已切回原图。"));
      })
      .then(refresh);

    function change() {
      map.closePopup();
      last = "";
      refresh();
    }

    buttons.forEach(button => button.addEventListener("click", () => {
      view = button.dataset.view;
      change();
    }));
    track.addEventListener("change", change);
    concept.addEventListener("change", change);
    locate.addEventListener("click", () => {
      const outline = model.shapes[model.tracks[track.value]?.reference];
      const bounds = L.latLngBounds([]);
      if (outline) bounds.extend(L.polygon(outline.coordinates).getBounds());
      else for (const [id, row] of Object.entries(model.records)) {
        if (row.track === track.value) bounds.extend(L.polygon(record(id).coordinates).getBounds());
      }
      if (bounds.isValid()) map.fitBounds(bounds, {padding: [54, 54], maxZoom: 7, animate: false});
    });

    function label(point, name, sub, color, rid, word) {
      if (!point) return;
      const box = el("span", "comparison-title", name);
      box.style.setProperty("--topic-color", color);
      if (sub) box.append(el("small", "", sub));
      const layer = L.circleMarker(point, {
        pane: "regionsPane", radius: 0, stroke: false, fill: false, interactive: false
      });
      layer.bindTooltip(box, {permanent: true, direction: "center", className: "region-label comparison-label",
        pane: "labelsPane", interactive: Boolean(rid)});
      if (rid) layer.getTooltip().on("click", () => inspectHistory(record(rid), L.latLng(point), word));
      overlay.addLayer(layer);
      labels.push({layer, latlng: L.latLng(point), base: [0, 0]});
    }

    function drawShape(shape, color, kind, support, rid) {
      if (!shape) return;
      const overlap = kind === "overlap";
      const layer = L.polygon(shape.coordinates, {
        pane: "regionsPane", className: "comparison-shape comparison-" + kind,
        color, weight: overlap ? 1 : 1.6, opacity: overlap ? 0.65 : 0.84,
        fillOpacity: overlap ? 0.15 + 0.32 * support : 0,
        dashArray: overlap ? null : "5 4", interactive: overlap, bubblingMouseEvents: false
      });
      cacheRegionProjection(layer);
      if (overlap) layer.on("click", e => inspectHistory(record(rid), e.latlng));
      overlay.addLayer(layer);
    }

    function note(text, kind = "") {
      const line = el("p", "compare-hint", text);
      if (kind) line.prepend(el("i", "compare-key " + kind));
      readout.append(line);
    }

    function caption(id) {
      const r = record(id);
      const row = model.records[id];
      if (row.summary) return row.summary;
      const alias = row.role === "context" ? r.name : recordDisplayName(r);
      return ["area", "local", "people"].includes(row.role) ? alias : alias + " · " + model.roles[row.role];
    }

    function drawTracks(period, visible) {
      const groups = new Map();
      let hasReference = false, hasOverlap = false, hasLocal = false;
      for (const id of visible) {
        const row = model.records[id];
        if (!row || (track.value && track.value !== row.track)) continue;
        if (!groups.has(row.track)) groups.set(row.track, []);
        groups.get(row.track).push(id);
      }
      const pin = track.value;
      if (pin) readout.style.setProperty("--topic-color", model.tracks[pin].color);
      else readout.style.removeProperty("--topic-color");
      const hasCurrent = pin && period.own.some(id => model.records[id]?.track === pin);
      if (pin && !hasCurrent) groups.set(pin, []);
      for (const [key, ids] of groups) {
        const topic = model.tracks[key];
        const reference = model.shapes[topic.reference];
        const row = id => model.records[id];
        ids.sort((a,b) => order.indexOf(row(a).role) - order.indexOf(row(b).role));
        const id = ids[0];
        const role = id && row(id).role;
        if (role === "context" && !pin && !reference) continue;
        if (reference) {
          hasReference = true;
          drawShape(reference, topic.color, "reference");
          for (const zone of model.zones) {
            const item = zone.records.find(rid => ids.includes(rid));
            if (!item) continue;
            hasOverlap = true;
            drawShape(model.shapes[zone.overlap], topic.color, "overlap", zone.support, item);
          }
        }
        if (ids.some(rid => row(rid).role === "local")) hasLocal = true;
        const point = reference?.point || (id && anchor(record(id)));
        if (role === "broad" && !pin && !reference) continue;
        label(point, topic.name, id ? caption(id) : "暂无记载", topic.color, id);
      }
      if (hasReference) note("历代记载重合的地方", "outline");
      if (hasOverlap) note("当时也有方言记载的部分", "shaded");
      if (hasLocal && pin) note("当时提到的具体地点", "local");
      if (!pin) return;
      const current = groups.get(pin) || [];
      if (!current.length) {
        note(hasCurrent ? "图例已隐藏相关记录" : period.name + "暂无记载");
      }
      for (const id of current) {
        readout.append(control(caption(id), () => focusHistory(id), "compare-record"));
      }
      for (const match of model.matches.filter(m => m.track === pin)) {
        readout.append(control("比较各地怎么说“" + match.concept + "”", () => {
          concept.value = match.concept;
          view = "words";
          change();
        }, "compare-record compare-jump"));
      }
    }

    function drawWords(period, visible) {
      const words = byConcept.get(concept.value) || [];
      const current = words.filter(w => w.period === period.id);
      const onMap = new Set(visible);
      selectedWords = new Set(current.map(w => w.record));
      if (!current.length) note(period.name + "暂无记载");
      const seen = new Set();
      for (const word of words) {
        const id = word.record;
        const r = record(id);
        const row = model.records[id];
        if (word.period === period.id && !seen.has(id) && onMap.has(id) && r.coordinates) {
          const forms = [...new Set(current.filter(w => w.record === id).map(w => w.form))];
          const color = row ? model.tracks[row.track].color : "#a14625";
          const point = r.kind === "site" ? r.coordinates : anchor(r);
          if (r.kind === "site" || r.kind === "contact") {
            const options = {pane: "pointsPane", className: "comparison-mark", color, bubblingMouseEvents: false};
            const mark = r.kind === "site" ? L.circleMarker(point, {...options, radius: 12}) :
              L.polyline(r.coordinates, {...options, weight: 5});
            mark.on("click", e => inspectHistory(r, e.latlng, word));
            overlay.addLayer(mark);
          }
          label(point, forms.join("、"), r.name, color, id, word);
          seen.add(id);
        }
        const entry = el("div", "compare-word" + (word.period === period.id ? " is-current" : ""));
        const text = names.get(word.period) + " · " + word.form + (r.coordinates ? "" : "（地点待考）");
        entry.append(control(text, () => focusHistory(id, word), "compare-record"));
        const [book, url] = model.sources[word.source];
        const link = el("a", "", "原文 ↗");
        link.title = book;
        link.setAttribute("aria-label", "查看原文 " + book);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        entry.append(link, el("span", "", word.scope || r.name));
        readout.append(entry);
      }
    }

    function syncLegend() {
      if (!model) return;
      for (const button of shell.querySelectorAll(".history-region:not(.is-earlier) .history-key")) {
        const row = model.records[button.dataset.history];
        if (!row) continue;
        const swatch = button.querySelector(".legend-swatch");
        swatch.style.setProperty("--topic-color", row.role === "context" ? "#736e64" : model.tracks[row.track].color);
        swatch.dataset.role = row.role;
      }
    }

    function render(period, features, searching) {
      const historical = !!period && period.id !== "modern" && !searching;
      panel.hidden = !historical || (!model && !failed);
      active = Boolean(historical && model && view !== "original");
      shell.dataset.historyView = active ? view : "original";
      if (!model) return false;
      const visible = historical ? period.own.filter(id => features.get("history:" + id)?.visible) : [];
      const key = JSON.stringify([historical && period.id, view, track.value, concept.value, visible]);
      if (key === last) return active;
      last = key;
      syncLegend();
      labels.length = 0;
      overlay.clearLayers();
      selectedWords.clear();
      readout.replaceChildren();
      if (!historical) return false;
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.view === view)));
      track.hidden = view !== "compare";
      locate.hidden = track.hidden || !track.value;
      concept.hidden = view !== "words";
      if (view === "compare") drawTracks(period, visible);
      if (view === "words") drawWords(period, visible);
      return active;
    }

    function style(node, id, enabled) {
      const row = model?.records[id];
      if (!active || !enabled || !row) {
        if (node.hasAttribute("data-scope")) {
          node.removeAttribute("data-scope");
          node.style.removeProperty("--topic-color");
        }
        return;
      }
      const dim = view === "words" ? !selectedWords.has(id) : track.value && row.track !== track.value;
      const highlight = view === "words" && ["area", "local"].includes(row.role);
      node.dataset.scope = dim ? "muted" : highlight ? "feature" : row.role;
      node.style.setProperty("--topic-color", model.tracks[row.track].color);
    }

    function summary(r) {
      const row = model?.records[r.id];
      if (!row || !active) return null;
      return {name: model.tracks[row.track].name, text: caption(r.id)};
    }
    return {render, labels, style, summary, syncLegend, invalidate() { last = ""; }, get active() { return active; }};
  };
})();
