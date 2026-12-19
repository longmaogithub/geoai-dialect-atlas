/* 历史地图：主图只画原图这一套实线边框和填色，同一地区跨年代沿用追踪名和配色。
   词例留在地图下方的查词区，地图上不写词例。文献要素、检索和近现代图层仍由 map.js 管理。 */
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const order = ["area", "local", "people", "reading", "broad", "context"];

  window.HistoricalComparison = function ({
    map, parent, shell, el, periods, recordIndex, focusHistory, inspectHistory,
    recordDisplayName, regionLabelPoint, recordGeometry, refresh
  }) {
    const panel = byId("historyCompare");
    if (!panel) return null;
    const track = byId("historyTrack");
    const wordPanel = byId("historyWords");
    const wordList = byId("historyWordList");
    const concept = byId("historyConcept");
    const locate = byId("locateTrack");
    const readout = byId("historyReadout");
    const overlay = L.layerGroup().addTo(parent);
    const labels = [];
    const names = new Map(periods.map(p => [p.id, p.name]));
    const index = new Map(periods.map((p, i) => [p.id, i]));
    const byConcept = new Map();
    const byRecord = new Map();
    const record = id => recordIndex.get(id)?.record;
    let model, last = "", failed = false, active = false, drawn = [];
    // 综合重建接管主图时关掉追踪名与读数；查词区照旧更新。
    let enabled = true;

    function setEnabled(value) {
      const next = Boolean(value);
      if (next === enabled) return;
      enabled = next;
      last = "";
    }

    // 多部件坐标压平成一串 [纬度, 经度]，供 latLngBounds 使用。
    function flatten(coordinates) {
      if (!Array.isArray(coordinates) || !coordinates.length) return [];
      return typeof coordinates[0][0] === "number" ? coordinates : coordinates.flatMap(flatten);
    }

    // 追踪名写在区域自己的锚点上：优先用平滑边界带的 labelPoint，取不到再退回几何中心。
    function anchor(r) {
      const point = regionLabelPoint(r);
      if (point) return point;
      const flat = flatten(recordGeometry(r));
      return flat.length ? L.latLngBounds(flat).getCenter() : null;
    }

    function control(text, onClick, className = "") {
      const button = el("button", className, text);
      button.type = "button";
      button.addEventListener("click", onClick);
      return button;
    }

    function load(data) {
      // 旁挂表与图谱分开发布或浏览器缓存过期时，整套退回原图，避免出现半张新图。
      if (data.version !== 1 ||
          [...recordIndex.values()].some(({record: r}) => r.kind === "region" && !data.records[r.id]) ||
          Object.entries(data.records).some(([id, r]) => record(id)?.kind !== "region" ||
            !data.tracks[r.track] || !data.roles[r.role]) ||
          data.words.some(w => !record(w.record) ||
            !data.sources[w.source]?.[1]?.startsWith("https://") || !names.has(w.period))) {
        throw new Error("跨期数据与图谱不匹配");
      }
      track.add(new Option("全部地区", ""));
      Object.entries(data.tracks).forEach(([id, t]) => track.add(new Option(t.name, id)));
      for (const word of data.words) {
        if (!byConcept.has(word.concept)) byConcept.set(word.concept, []);
        byConcept.get(word.concept).push(word);
        if (!byRecord.has(word.record)) byRecord.set(word.record, []);
        byRecord.get(word.record).push(word);
      }
      const list = [...byConcept].map(([name, words]) => {
        words.sort((a, b) => index.get(a.period) - index.get(b.period));
        return { name, count: new Set(words.map(w => w.period)).size };
      }).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "zh-CN"));
      list.forEach(({name}) => concept.add(new Option(name, name)));
      model = data;
      // 词例晚到：综合重建的气泡里已经摆好的「词例」折叠块要补上内容。
      document.dispatchEvent(new CustomEvent("atlas-comparison"));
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
        track.hidden = true;
        readout.replaceChildren(el("p", "compare-hint", "跨期数据加载失败，只显示原图。"));
      })
      .then(refresh);

    function change() {
      map.closePopup();
      last = "";
      refresh();
    }

    track.addEventListener("change", change);
    concept.addEventListener("change", change);
    locate.addEventListener("click", () => {
      const key = track.value;
      if (!key) return;
      const own = drawn.filter(id => model.records[id]?.track === key);
      // 本年代没有画出这一地区时，退回它在各年代的全部范围，视野不会因为换年代而跳。
      const ids = own.length ? own : Object.keys(model.records).filter(id => model.records[id].track === key);
      const bounds = L.latLngBounds([]);
      ids.forEach(id => bounds.extend(L.latLngBounds(flatten(recordGeometry(record(id))))));
      if (bounds.isValid()) map.fitBounds(bounds, {padding: [54, 54], maxZoom: 7, animate: false});
    });

    function label(point, name, color, rid) {
      if (!point) return;
      const box = el("span", "comparison-title", name);
      box.style.setProperty("--topic-color", color);
      const layer = L.circleMarker(point, {
        pane: "regionsPane", radius: 0, stroke: false, fill: false, interactive: false
      });
      layer.bindTooltip(box, {permanent: true, direction: "center", className: "region-label comparison-label",
        pane: "labelsPane", interactive: Boolean(rid)});
      if (rid) layer.getTooltip().on("click", () => inspectHistory(record(rid), L.latLng(point)));
      overlay.addLayer(layer);
      labels.push({layer, latlng: L.latLng(point), base: [0, 0]});
    }

    function note(text) {
      readout.append(el("p", "compare-hint", text));
    }

    function caption(id) {
      const r = record(id);
      const row = model.records[id];
      if (row.summary) return row.summary;
      const alias = row.role === "context" ? r.name : recordDisplayName(r);
      return ["area", "local", "people"].includes(row.role) ? alias : alias + " · " + model.roles[row.role];
    }

    // 每个地区只写一个追踪名：同一地区换到哪个年代都叫同一个名字，颜色也沿用同一套。
    function drawTracks(period, visible) {
      const groups = new Map();
      for (const id of visible) {
        const row = model.records[id];
        if (!row || (track.value && track.value !== row.track)) continue;
        if (!groups.has(row.track)) groups.set(row.track, []);
        groups.get(row.track).push(id);
      }
      const pin = track.value;
      if (pin) readout.style.setProperty("--topic-color", model.tracks[pin].color);
      else readout.style.removeProperty("--topic-color");
      const hasCurrent = Boolean(pin) && period.own.some(id => model.records[id]?.track === pin);
      if (pin && !hasCurrent) groups.set(pin, []);
      for (const [key, ids] of groups) {
        ids.sort((a, b) => order.indexOf(model.records[a].role) - order.indexOf(model.records[b].role));
        const id = ids[0];
        if (!id) continue;
        const topic = model.tracks[key];
        label(anchor(record(id)), topic.name, topic.color, id);
      }
      if (pin && !groups.get(pin)?.length) note(hasCurrent ? "图例已隐藏相关记录" : period.name + "暂无记载");
    }

    // 词例只列在地图下方：写明年代、说法和出处，点开才看具体资料。
    function listWords(period) {
      wordList.replaceChildren();
      for (const word of byConcept.get(concept.value) || []) {
        const id = word.record;
        const r = record(id);
        const entry = el("div", "compare-word" + (word.period === period?.id ? " is-current" : ""));
        const text = names.get(word.period) + " · " + word.form + (r.coordinates ? "" : "（地点待考）");
        entry.append(control(text, () => {
          // 综合重建接管主图时，词例也开在综合重建的气泡里，不跳回文献原图。
          const recon = window.atlasReconstruction;
          if (!(recon && recon.focusWord && recon.focusWord(id, word))) focusHistory(id, word);
          shell.scrollIntoView({block: "start"});
        }, "compare-record"));
        const [book, url] = model.sources[word.source];
        const link = el("a", "", "原文 ↗");
        link.title = book;
        link.setAttribute("aria-label", "查看原文 " + book);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        entry.append(link, el("span", "", word.scope || r.name));
        wordList.append(entry);
      }
    }

    function syncLegend() {
      if (!model) return;
      for (const button of shell.querySelectorAll(".history-region .history-key")) {
        const row = model.records[button.dataset.history];
        const swatch = button.querySelector(".legend-swatch");
        if (!row || !swatch) continue;
        swatch.style.background = model.tracks[row.track].color;
      }
    }

    function render(period, features, searching) {
      const historical = !!period && period.id !== "modern" && !searching;
      wordPanel.hidden = !model || searching;
      panel.hidden = !historical || (!model && !failed);
      active = Boolean(historical && model && enabled);
      if (!model) return false;
      const visible = historical ? period.own.filter(id => features.get("history:" + id)?.visible) : [];
      const key = JSON.stringify([historical && period.id, track.value, concept.value, visible, enabled]);
      if (key === last) return active;
      last = key;
      syncLegend();
      labels.length = 0;
      overlay.clearLayers();
      readout.replaceChildren();
      listWords(period);
      drawn = visible;
      if (!historical || !enabled) return active;
      locate.hidden = !track.value;
      drawTracks(period, visible);
      return active;
    }

    // 区域只有一套画法：实线边框 + 填色，颜色取追踪色。锁定某一地区时，其余地区让位。
    function style(node, id, enabled) {
      const row = model?.records[id];
      if (!active || !enabled || !row) {
        if (node.hasAttribute("data-scope")) {
          node.removeAttribute("data-scope");
          node.style.removeProperty("--topic-color");
        }
        return;
      }
      node.dataset.scope = track.value && row.track !== track.value ? "muted" : "region";
      node.style.setProperty("--topic-color", model.tracks[row.track].color);
    }

    function summary(r) {
      const row = model?.records[r.id];
      if (!row || !active) return null;
      return {name: model.tracks[row.track].name, text: caption(r.id)};
    }

    // 一条记载下挂着的词例，以及词例的出处：综合重建的气泡按记载查。
    function wordsOf(id) {
      return byRecord.get(id) || [];
    }

    function sourceOf(key) {
      return model && model.sources[key] ? model.sources[key] : null;
    }

    return {render, labels, style, summary, syncLegend, setEnabled, wordsOf, sourceOf,
      invalidate() { last = ""; }, get active() { return active; }};
  };
})();
