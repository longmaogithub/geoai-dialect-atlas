/* 词语时空检索：读取 data/lexicon-records.json，按概念、称谓、时代和方言区筛选。 */
let lexiconIndex = null;
let currentSearchResults = [];
let renderedCount = 0;
const MATCH_LABELS = { form: "词形", concept: "概念", place: "地点", reading: "音标" };

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function focusSearchRecord(record) {
  if (window.atlasMap && window.atlasMap.focusRecord(record)) return;
  document.getElementById("atlas").scrollIntoView({ behavior: "smooth", block: "start" });
}

function populateSearchFilters() {
  const eraFilter = document.getElementById("eraFilter");
  lexiconIndex.eras.forEach(era => {
    const option = document.createElement("option");
    option.value = era;
    option.textContent = era;
    eraFilter.appendChild(option);
  });
  const dialectFilter = document.getElementById("dialectFilter");
  lexiconIndex.groups.forEach(group => {
    const option = document.createElement("option");
    option.value = group;
    option.textContent = group;
    dialectFilter.appendChild(option);
  });
  const quickWords = document.getElementById("quickWords");
  lexiconIndex.examples.forEach(word => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = word;
    button.addEventListener("click", () => {
      const input = document.getElementById("wordSearch");
      input.value = input.value === word ? "" : word;
      renderSearchResults();
    });
    quickWords.appendChild(button);
  });
}

function renderProvenance() {
  const meta = lexiconIndex.meta;
  const upstream = meta.upstream;
  const counts = meta.counts;
  const line = document.getElementById("lexiconProvenance");
  const link = document.createElement("a");
  link.href = upstream.doiUrl;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = `${upstream.name} ${upstream.version}`;
  line.append("数据：", link,
    `（DOI ${upstream.doi}，${upstream.license}），共 ${counts.records} 条记录、${counts.concepts} 个概念。`,
    `原始著录：${meta.original.citationZh}调查年代 ${meta.original.surveyPeriod}，出版年份 ${meta.original.publishedYear}。`);
}

function createRecordCard(record, query) {
  const card = document.createElement("article");
  card.className = "record-card";
  const field = query ? LexiconSearch.matchField(record, query) : "";
  const chips = [
    `<span class="chip-concept">概念：${escapeHtml(record.concept)}</span>`,
    `<span>${escapeHtml(record.era)}</span>`,
    `<span>${record.type === "survey" ? "现代调查" : "历史文献"}</span>`
  ];
  if (field) chips.push(`<span class="chip-match">按${MATCH_LABELS[field]}命中</span>`);
  const lines = [];
  if (record.ipa) lines.push(`<p class="record-reading">音标：${escapeHtml(record.ipa)}</p>`);
  if (record.sourceForm && record.sourceForm !== record.form) {
    lines.push(`<p class="record-variant">原书词形：${escapeHtml(record.sourceForm)}</p>`);
  }
  if (record.note) lines.push(`<p class="record-variant">原书注：${escapeHtml(record.note)}</p>`);
  const source = record.type === "survey"
    ? `<p class="record-source">出处：${escapeHtml(record.sourceName)}，第 ${escapeHtml(record.page)} 页</p>` +
      `<p class="record-source-meta">调查年代：${escapeHtml(record.surveyPeriod)}；出版年份：${escapeHtml(record.publishedYear)}；整理版：${escapeHtml(record.edition)}</p>`
    : `<p class="record-source">出处：${escapeHtml(record.sourceName)}</p>` +
      `<p class="record-source-meta">${escapeHtml(record.sourceDetail)}；可信度：${escapeHtml(record.confidence)}</p>`;
  const place = [record.placeName, record.group, record.region].filter(Boolean).map(escapeHtml).join("｜");
  card.innerHTML = `
      <div class="record-form${record.written ? "" : " unwritten"}">${escapeHtml(record.written ? record.form : "无字形")}</div>
      <div>
        <div class="record-meta">${chips.join("")}</div>
        <h4>${place}</h4>
        ${lines.join("")}
        ${source}
        <div class="record-actions"></div>
      </div>`;
  const actions = card.querySelector(".record-actions");
  const mapButton = document.createElement("button");
  mapButton.type = "button";
  mapButton.textContent = "在地图中查看";
  mapButton.addEventListener("click", () => focusSearchRecord(record));
  actions.appendChild(mapButton);
  if (record.sourceUrl) {
    const link = document.createElement("a");
    link.href = record.sourceUrl;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = "打开资料出处";
    actions.appendChild(link);
  }
  return card;
}

function appendSearchResults() {
  if (!lexiconIndex || !currentSearchResults.length) return;
  const results = document.getElementById("searchResults");
  const more = document.getElementById("searchMore");
  const query = document.getElementById("wordSearch").value.trim();
  LexiconSearch.page(currentSearchResults, renderedCount).forEach(record => {
    results.insertBefore(createRecordCard(record, query), more);
  });
  renderedCount = Math.min(renderedCount + LexiconSearch.PAGE_SIZE, currentSearchResults.length);
  updateSearchStatus();
}

function updateSearchStatus() {
  const query = document.getElementById("wordSearch").value.trim();
  const total = currentSearchResults.length;
  const summary = LexiconSearch.summarize(currentSearchResults);
  document.getElementById("searchCount").textContent = total;
  document.getElementById("searchTitle").textContent = query ? `“${query}”的时空记录` : "全部词语记录";
  document.getElementById("searchMeta").textContent = total
    ? `涉及 ${summary.concepts} 个概念、${summary.places} 个地点；已显示 ${renderedCount} 条，每页 ${LexiconSearch.PAGE_SIZE} 条`
    : "没有符合条件的记录";
  document.querySelectorAll(".quick-words button").forEach(button => {
    button.classList.toggle("active", button.textContent === query);
  });
  const remaining = total - renderedCount;
  const more = document.getElementById("searchMore");
  more.hidden = remaining <= 0;
  document.getElementById("loadMore").textContent = `加载更多（剩余 ${remaining} 条）`;
}

function renderSearchResults() {
  if (!lexiconIndex) return;
  const query = document.getElementById("wordSearch").value.trim();
  const era = document.getElementById("eraFilter").value;
  const group = document.getElementById("dialectFilter").value;
  currentSearchResults = LexiconSearch.search(lexiconIndex, { query, era, group });
  renderedCount = 0;
  const results = document.getElementById("searchResults");
  [...results.children].forEach(child => {
    if (child.id !== "searchMore") child.remove();
  });
  const more = document.getElementById("searchMore");
  if (!currentSearchResults.length) {
    const empty = document.createElement("div");
    empty.className = "empty-search";
    empty.textContent = "换一个概念、称谓或地区继续查找";
    results.insertBefore(empty, more);
    updateSearchStatus();
    return;
  }
  appendSearchResults();
}

function observeSearchEnd() {
  const results = document.getElementById("searchResults");
  const more = document.getElementById("searchMore");
  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) appendSearchResults();
    });
  }, { root: results, rootMargin: "160px" });
  observer.observe(more);
}

async function initializeLexicon() {
  const results = document.getElementById("searchResults");
  const more = document.getElementById("searchMore");
  try {
    const response = await fetch("data/lexicon-records.json");
    lexiconIndex = LexiconSearch.createIndex(await response.json());
    populateSearchFilters();
    renderProvenance();
    renderSearchResults();
    observeSearchEnd();
  } catch (error) {
    const empty = document.createElement("div");
    empty.className = "empty-search";
    empty.textContent = "词语数据载入失败，请确认 data/lexicon-records.json 可以读取";
    results.insertBefore(empty, more);
    more.hidden = true;
  }
}

document.getElementById("wordSearch").addEventListener("input", renderSearchResults);
document.getElementById("eraFilter").addEventListener("change", renderSearchResults);
document.getElementById("dialectFilter").addEventListener("change", renderSearchResults);
document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "";
  document.getElementById("dialectFilter").value = "";
  renderSearchResults();
});
document.getElementById("loadMore").addEventListener("click", appendSearchResults);

initializeLexicon();
