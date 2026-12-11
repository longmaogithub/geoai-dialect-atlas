const data = window.ATLAS_DATA;
const svgNS = "http://www.w3.org/2000/svg";
const regionsLayer = document.getElementById("regionsLayer");
const transitionLayer = document.getElementById("transitionLayer");
const migrationLayer = document.getElementById("migrationLayer");
const evidenceLayer = document.getElementById("evidenceLayer");
const searchPinLayer = document.getElementById("searchPinLayer");
const mapViewport = document.getElementById("mapViewport");
const mapStage = document.getElementById("mapStage");
const tooltip = document.getElementById("tooltip");
const precisionText = document.getElementById("precisionText");
const zoomState = document.getElementById("zoomState");

let currentEra = 4;
let scale = 1;
let offsetX = 0;
let offsetY = 0;
let dragging = false;
let dragStart = null;
let lexiconData = { concepts: [], eras: [], records: [] };
let currentSearchResults = [];

function project(lon, lat) {
  const x = 180 + ((lon - 73) / 62) * 1180;
  const y = 95 + ((54 - lat) / 36) * 720;
  return [x, y];
}

function createSvg(tag, attributes = {}) {
  const node = document.createElementNS(svgNS, tag);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}

function clear(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function renderRegions(era) {
  clear(regionsLayer);
  era.regions.forEach(([name, lon, lat, rx, ry, color]) => {
    const [cx, cy] = project(lon, lat);
    const pixelRx = (rx / 62) * 1180;
    const pixelRy = (ry / 36) * 720;
    const glow = createSvg("ellipse", {
      cx, cy, rx: pixelRx * 1.08, ry: pixelRy * 1.08,
      fill: color, class: "region-glow", filter: "url(#softGlow)"
    });
    const shape = createSvg("ellipse", {
      cx, cy, rx: pixelRx, ry: pixelRy,
      fill: color, stroke: color, class: "region-shape"
    });
    const label = createSvg("text", { x: cx, y: cy + 6, "text-anchor": "middle", class: "region-label" });
    label.textContent = name;
    regionsLayer.append(glow, shape, label);
  });
}

function renderContextLayers() {
  clear(transitionLayer);
  clear(migrationLayer);
  data.transitions.forEach(([name, lon1, lat1, lon2, lat2]) => {
    const [x1, y1] = project(lon1, lat1);
    const [x2, y2] = project(lon2, lat2);
    const line = createSvg("path", {
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 28} ${x2} ${y2}`,
      class: "transition-line"
    });
    const note = createSvg("text", { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 18, "text-anchor": "middle", class: "map-note" });
    note.textContent = name;
    transitionLayer.append(line, note);
  });
  data.migrations.forEach(([name, lon1, lat1, lon2, lat2]) => {
    const [x1, y1] = project(lon1, lat1);
    const [x2, y2] = project(lon2, lat2);
    const line = createSvg("path", {
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 45} ${x2} ${y2}`,
      class: "migration-line"
    });
    const note = createSvg("text", { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 24, "text-anchor": "middle", class: "map-note" });
    note.textContent = name;
    migrationLayer.append(line, note);
  });
}

function renderEvidence(eraName) {
  clear(evidenceLayer);
  data.evidence.filter(item => item[0] === eraName).forEach(([era, place, lon, lat, detail, type]) => {
    const [cx, cy] = project(lon, lat);
    const pulse = createSvg("circle", { cx, cy, r: 16, class: "evidence-pulse" });
    const dot = createSvg("circle", { cx, cy, r: 7, class: "evidence-dot", tabindex: "0" });
    const show = event => showTooltip(event, place, `${type}：${detail}`);
    dot.addEventListener("pointerenter", show);
    dot.addEventListener("pointermove", show);
    dot.addEventListener("pointerleave", hideTooltip);
    dot.addEventListener("focus", event => showTooltip(event, place, `${type}：${detail}`));
    dot.addEventListener("blur", hideTooltip);
    evidenceLayer.append(pulse, dot);
  });
}

function renderEra(index) {
  currentEra = index;
  const era = data.eras[index];
  clear(searchPinLayer);
  document.getElementById("eraYears").textContent = era.years;
  document.getElementById("eraTitle").textContent = era.name;
  document.getElementById("eraSummary").textContent = era.summary;
  renderRegions(era);
  renderEvidence(era.name);
  document.querySelectorAll(".timeline button").forEach((button, i) => button.classList.toggle("active", i === index));
  renderLegend(era);
  updateLayerVisibility();
}

function renderLegend(era) {
  const legend = document.getElementById("legend");
  legend.innerHTML = "";
  era.regions.slice(0, 10).forEach(([name,,,,, color]) => {
    const item = document.createElement("span");
    item.className = "legend-item";
    item.innerHTML = `<i class="legend-swatch" style="background:${color}"></i>${name}`;
    legend.appendChild(item);
  });
}

function buildTimeline() {
  const timeline = document.getElementById("timeline");
  data.eras.forEach((era, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = `<strong>${era.name}</strong><span>${era.years}</span>`;
    button.addEventListener("click", () => renderEra(index));
    timeline.appendChild(button);
  });
}

function updateLayerVisibility() {
  transitionLayer.style.display = scale >= 1.45 ? "block" : "none";
  migrationLayer.style.display = scale >= 1.45 ? "block" : "none";
  evidenceLayer.style.display = scale >= 2.25 ? "block" : "none";
  if (scale < 1.45) {
    zoomState.textContent = "总览层";
    precisionText.textContent = "当前显示主要方言区域";
  } else if (scale < 2.25) {
    zoomState.textContent = "区域层";
    precisionText.textContent = "当前显示接触带和迁徙方向";
  } else {
    zoomState.textContent = "证据层";
    precisionText.textContent = "当前显示历史文献和调查点";
  }
}

function applyTransform() {
  mapStage.style.transform = `translate(${offsetX}px, ${offsetY}px) scale(${scale})`;
  updateLayerVisibility();
}

function setZoom(next, anchorX = mapViewport.clientWidth / 2, anchorY = mapViewport.clientHeight / 2) {
  const previous = scale;
  scale = Math.max(1, Math.min(3.4, next));
  const ratio = scale / previous;
  offsetX = anchorX - (anchorX - offsetX) * ratio;
  offsetY = anchorY - (anchorY - offsetY) * ratio;
  if (scale === 1) offsetX = offsetY = 0;
  applyTransform();
}

function showTooltip(event, title, text) {
  tooltip.innerHTML = `<strong>${title}</strong>${text}`;
  const x = event.clientX || window.innerWidth / 2;
  const y = event.clientY || window.innerHeight / 2;
  tooltip.style.left = `${Math.min(x, window.innerWidth - 270)}px`;
  tooltip.style.top = `${Math.min(y, window.innerHeight - 110)}px`;
  tooltip.classList.add("visible");
}
function hideTooltip() { tooltip.classList.remove("visible"); }

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function focusSearchRecord(record) {
  const eraIndex = data.eras.findIndex(era => era.name === record.era);
  renderEra(eraIndex >= 0 ? eraIndex : data.eras.length - 1);
  scale = 2.7;
  const [svgX, svgY] = project(record.longitude, record.latitude);
  const width = mapViewport.clientWidth;
  const height = mapViewport.clientHeight;
  const pointX = svgX / 1590 * width;
  const pointY = svgY / 1031 * height;
  offsetX = -(pointX - width / 2) * scale;
  offsetY = -(pointY - height / 2) * scale;
  applyTransform();
  clear(searchPinLayer);
  const pulse = createSvg("circle", { cx: svgX, cy: svgY, r: 22, class: "search-pin-pulse" });
  const pin = createSvg("circle", { cx: svgX, cy: svgY, r: 10, class: "search-pin" });
  const label = createSvg("text", { x: svgX + 18, y: svgY - 16, class: "search-pin-label" });
  label.textContent = `${record.place}：${record.form}`;
  searchPinLayer.append(pulse, pin, label);
  document.getElementById("atlas").scrollIntoView({ behavior: "smooth", block: "start" });
}

function populateSearchFilters() {
  const eraFilter = document.getElementById("eraFilter");
  lexiconData.eras.forEach(era => {
    const option = document.createElement("option");
    option.value = era;
    option.textContent = era;
    eraFilter.appendChild(option);
  });
  const groups = [...new Set(lexiconData.records.map(record => record.dialectGroup))].sort();
  const dialectFilter = document.getElementById("dialectFilter");
  groups.forEach(group => {
    const option = document.createElement("option");
    option.value = group;
    option.textContent = group;
    dialectFilter.appendChild(option);
  });
  const quickWords = document.getElementById("quickWords");
  lexiconData.concepts.forEach(concept => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = concept;
    button.addEventListener("click", () => {
      const input = document.getElementById("wordSearch");
      input.value = input.value === concept ? "" : concept;
      renderSearchResults();
    });
    quickWords.appendChild(button);
  });
}

function renderSearchResults() {
  const input = document.getElementById("wordSearch");
  const query = input.value.trim().toLowerCase();
  const era = document.getElementById("eraFilter").value;
  const dialect = document.getElementById("dialectFilter").value;
  currentSearchResults = lexiconData.records.filter(record => {
    const haystack = [record.concept, record.form, record.place, record.region, record.dialectGroup, record.reading].join(" ").toLowerCase();
    return (!query || haystack.includes(query)) && (!era || record.era === era) && (!dialect || record.dialectGroup === dialect);
  }).sort((a, b) => lexiconData.eras.indexOf(a.era) - lexiconData.eras.indexOf(b.era) || a.place.localeCompare(b.place, "zh-CN"));

  document.getElementById("searchCount").textContent = currentSearchResults.length;
  document.getElementById("searchTitle").textContent = query ? `“${input.value.trim()}”的时空记录` : "全部词语记录";
  document.querySelectorAll(".quick-words button").forEach(button => button.classList.toggle("active", button.textContent === input.value.trim()));
  const results = document.getElementById("searchResults");
  results.innerHTML = "";
  if (!currentSearchResults.length) {
    results.innerHTML = '<div class="empty-search">换一个概念、称谓或地区继续查找</div>';
    return;
  }
  currentSearchResults.slice(0, 40).forEach((record, index) => {
    const card = document.createElement("article");
    card.className = "record-card";
    const reading = record.reading ? `<p>读音：${escapeHtml(record.reading)}</p>` : "";
    card.innerHTML = `
      <div class="record-form">${escapeHtml(record.form)}</div>
      <div>
        <div class="record-meta"><span>${escapeHtml(record.concept)}</span><span>${escapeHtml(record.era)}</span><span>${escapeHtml(record.recordType)}</span></div>
        <h4>${escapeHtml(record.place)}｜${escapeHtml(record.dialectGroup)}</h4>
        ${reading}
        <p class="record-source">${escapeHtml(record.source)}：${escapeHtml(record.sourceDetail)}</p>
        <div class="record-actions">
          <button type="button">在地图中查看</button>
          <a href="${escapeHtml(record.sourceUrl)}" target="_blank" rel="noopener">打开资料出处</a>
        </div>
      </div>`;
    card.querySelector("button").addEventListener("click", () => focusSearchRecord(currentSearchResults[index]));
    results.appendChild(card);
  });
}

async function initializeLexicon() {
  try {
    const response = await fetch("data/lexicon-records.json");
    lexiconData = await response.json();
    populateSearchFilters();
    renderSearchResults();
  } catch (error) {
    document.getElementById("searchResults").innerHTML = '<div class="empty-search">词语数据正在载入</div>';
  }
}

document.getElementById("zoomIn").addEventListener("click", () => setZoom(scale + .45));
document.getElementById("zoomOut").addEventListener("click", () => setZoom(scale - .45));
document.getElementById("resetMap").addEventListener("click", () => { scale = 1; offsetX = offsetY = 0; applyTransform(); });
mapViewport.addEventListener("wheel", event => {
  event.preventDefault();
  const rect = mapViewport.getBoundingClientRect();
  setZoom(scale + (event.deltaY < 0 ? .18 : -.18), event.clientX - rect.left, event.clientY - rect.top);
}, { passive: false });
mapViewport.addEventListener("pointerdown", event => {
  if (event.target.classList.contains("evidence-dot")) return;
  dragging = true;
  dragStart = [event.clientX - offsetX, event.clientY - offsetY];
  mapViewport.classList.add("dragging");
  mapViewport.setPointerCapture(event.pointerId);
});
mapViewport.addEventListener("pointermove", event => {
  if (!dragging || scale === 1) return;
  offsetX = event.clientX - dragStart[0];
  offsetY = event.clientY - dragStart[1];
  applyTransform();
});
mapViewport.addEventListener("pointerup", () => {
  dragging = false;
  mapViewport.classList.remove("dragging");
});
document.getElementById("wordSearch").addEventListener("input", renderSearchResults);
document.getElementById("eraFilter").addEventListener("change", renderSearchResults);
document.getElementById("dialectFilter").addEventListener("change", renderSearchResults);
document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "";
  document.getElementById("dialectFilter").value = "";
  renderSearchResults();
});

buildTimeline();
renderContextLayers();
renderEra(currentEra);
applyTransform();
initializeLexicon();
