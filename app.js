/* 词语时空检索。地图与检索共用同一套调查地和来源 ID。 */
let lexiconIndex = null;
let currentSearchResults = [];
let renderedCount = 0;
let firstResult = 0;
let distribution = null;
let copyQuickWords = [];
const MATCH_LABELS = { form: "词形", concept: "概念", place: "地点", reading: "音标", reference: "原记录" };

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function renderQuickWords(words) {
  const quickWords = document.getElementById("quickWords");
  if (!quickWords || !Array.isArray(words) || !words.length) return;
  quickWords.replaceChildren();
  words.forEach(word => {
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

/* 说明、出处和页脚链接都来自 data/site-copy.json，缺失时保留 HTML 里的默认值。 */
function renderSiteCopy() {
  const copy = window.SiteCopy && window.SiteCopy.get();
  if (!copy) return;
  const about = document.getElementById("aboutParagraphs");
  const paragraphs = copy.about && Array.isArray(copy.about.paragraphs) ? copy.about.paragraphs : [];
  if (about && paragraphs.length) {
    about.replaceChildren(...paragraphs.map(text => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }));
  }
  const list = document.getElementById("sourceList");
  if (list && Array.isArray(copy.sources)) {
    list.replaceChildren(...copy.sources.map(item => {
      const li = document.createElement("li");
      if (item && item.url) {
        const link = document.createElement("a");
        link.href = item.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = item.name || item.url;
        li.append(link);
      } else {
        li.textContent = (item && item.name) || "";
      }
      return li;
    }));
  }
  const links = document.getElementById("footerLinks");
  const footerLinks = copy.footer && Array.isArray(copy.footer.links) ? copy.footer.links : [];
  if (links && footerLinks.length) {
    links.replaceChildren(...footerLinks.map(item => {
      const link = document.createElement("a");
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.label;
      return link;
    }));
  }
  const quick = copy.search && Array.isArray(copy.search.quickWords) ? copy.search.quickWords : [];
  if (quick.length) {
    copyQuickWords = quick;
    renderQuickWords(quick);
  }
}

function focusSearchRecord(record) {
  selectSearchRecord(record);
  if (window.atlasMap && window.atlasMap.focusRecord(record)) return;
  document.getElementById("atlas").scrollIntoView({ behavior: "smooth", block: "start" });
}

function selectSearchRecord(record) {
  const index = currentSearchResults.indexOf(record);
  if (index < 0) return;
  // 从地图直接跳到目标页，不建立数万张中间卡片。原排序和前后页都保留。
  if (index < firstResult || index >= renderedCount) {
    resetSearchPage(index - index % LexiconSearch.PAGE_SIZE);
    appendSearchResults();
  }
  const results = document.getElementById("searchResults");
  results.querySelector("[aria-current]")?.removeAttribute("aria-current");
  const selected = results.querySelectorAll(".record-card")[index - firstResult];
  selected.setAttribute("aria-current", "true");
  results.scrollTop += selected.getBoundingClientRect().top - results.getBoundingClientRect().top - 12;
}

function backToResults() {
  const target = document.querySelector("#searchResults [aria-current]") || document.getElementById("wordSearch");
  target.focus({preventScroll: true});
  target.scrollIntoView({block: "center", behavior: "instant"});
}

function populateSearchFilters(places, sources) {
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
  const placeFilter = document.getElementById("placeFilter");
  places.forEach(place => placeFilter.add(new Option([place.province, place.name].filter(Boolean).join(" · "), place.id)));
  const works = document.createElement("optgroup");
  works.label = "历史文献";
  for (const [key, source] of Object.entries(sources)) {
    if (source.locator) works.append(new Option(source.name, key));
  }
  document.getElementById("sourceFilter").append(works);
  renderQuickWords(copyQuickWords.length ? copyQuickWords : lexiconIndex.examples);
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
  line.append(`共 ${counts.records} 条记录（现代调查 ${counts.survey} 条，历史文献 ${counts.historical} 条）。`,
    meta.original.citationZh, `调查年代 ${meta.original.surveyPeriod}。 `, link, `（${upstream.license}）。`);
  if (meta.supplement) {
    const source = meta.supplement;
    const liu = link.cloneNode(false);
    liu.href = source.url;
    liu.textContent = source.edition;
    line.append(source.detail, "调查年代未注明。", liu, `（${source.license}）。`);
  }
}

function selectSurvey({placeId = "", region = ""}) {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "近现代";
  document.getElementById("dialectFilter").value = region;
  document.getElementById("placeFilter").value = placeId;
  document.getElementById("sourceFilter").value = "";
  renderSearchResults();
  document.getElementById("lexiconWorkspace").scrollIntoView({block: "start"});
}

async function showCoverage(payload, places) {
  const output = document.getElementById("coverageDetail");
  if (payload.supplementMissing) {
    output.textContent = "补充词表未载入。当前地图和检索使用北大词表，请刷新重试。";
    document.querySelector('#sourceFilter option[value="liu2007"]').disabled = true;
    return;
  }
  const select = document.getElementById("coverageSelect");
  const dialect = document.getElementById("dialectFilter");
  const response = await fetch("data/survey-coverage.json");
  if (!response.ok) throw new Error("未载入调查点清单");
  const report = await response.json();
  const entries = new Map(report.nodes.map(n => [n.id, n]));
  for (const [level, label] of [["group", "方言大区"], ["area", "方言区"]]) {
    const options = document.createElement("optgroup");
    options.label = label;
    report.nodes.filter(n => n.level === level).forEach(node => {
      options.append(new Option(`${node.name} · ${node.after.points} 处`, node.id));
      if (level === "area" && !lexiconIndex.groups.includes(node.name) && node.after.points) {
        dialect.add(new Option(node.name, node.id));
      }
    });
    select.append(options);
  }
  const join = list => list.join("、") || "无";
  function render() {
    const node = entries.get(select.value);
    const {before, after} = node || report.total;
    const sourceNames = row => join(row.sourceIds.map(id => payload.sources[id].short));
    output.replaceChildren();
    const line = text => {
      const p = document.createElement("p");
      p.textContent = text;
      output.append(p);
    };
    line(`北大词表 → 两部词表　地点 ${before.points} → ${after.points}　概念 ${before.concepts} → ${after.concepts}　来源 ${before.sources}（${sourceNames(before)}）→ ${after.sources}（${sourceNames(after)}）`);
    const links = document.createElement("div");
    links.className = "coverage-places";
    function button(text, filter, added) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.classList.toggle("added", added);
      b.onclick = () => selectSurvey(filter);
      links.append(b);
    }
    if (node && after.points) {
      const region = node.level === "group" || lexiconIndex.groups.includes(node.name) ? node.name : node.id;
      button("检索全区", {region}, false);
    }
    for (const place of places.filter(p => after.places.includes(p.id))) {
      const added = !before.places.includes(place.id);
      button((added ? "＋" : "") + place.name, {placeId: place.id}, added);
    }
    output.append(links);
    if (!node) {
      const pending = report.nodes.filter(n => n.level === "area" && !n.after.points);
      line(`＋ 为新增调查地。选择地点查看词例。待补方言区有${join(pending.map(n => n.name))}。`);
    } else {
      if (!after.points) line("该区尚无可核对的词表调查点。");
      line(`待补省区按地图集统计。扩充前为${join(before.missing)}，扩充后为${join(after.missing)}。`);
      if (after.places.includes("Guilin")) line("桂林按刘等整理版的 Pinghua 标签列入平话。");
      if (node.id.includes(":mandarin")) line("官话细分参照地图集，完整清单列出参考行号。");
    }
    line("同地多词、多来源合计一处。概念按校订后的中文检索名去重，调查地不代表整个省区。");
  }
  select.disabled = false;
  select.onchange = render;
  render();
}

function createRecordCard(record, query) {
  const card = document.createElement("article");
  card.className = "record-card";
  card.dataset.recordId = record.id;
  card.tabIndex = -1;
  const field = query ? LexiconSearch.matchField(record, query) : "";
  const chips = [
    `<span class="chip-concept">概念：${escapeHtml(record.concept)}</span>`,
    `<span>${escapeHtml(record.era)}</span>`,
    `<span>${record.type === "survey" ? "现代调查" : "历史文献"}</span>`
  ];
  if (field) chips.push(`<span class="chip-match">按${MATCH_LABELS[field]}命中</span>`);
  const unmapped = record.unlocated || distribution?.unmapped.has(record);
  if (unmapped) chips.push('<span class="chip-unmapped">位置待考 · 未上图</span>');
  const lines = [];
  if (record.ipa) lines.push(`<p class="record-reading">音标：${escapeHtml(record.ipa)}</p>`);
  if (record.sourceForm && record.sourceForm !== record.form) {
    lines.push(`<p class="record-variant">原书词形：${escapeHtml(record.sourceForm)}</p>`);
  }
  const historical = record.type === "historical";
  if (historical) {
    lines.push(`<p>原称：${escapeHtml(record.placeNameUpstream)} · ${escapeHtml(record.precision)}</p>`,
      `<p class="record-reading">原文：${escapeHtml(record.quote)}</p>`);
  }
  if (record.note) lines.push(`<p class="record-variant">${historical ? "释义" : "原书注"}：${escapeHtml(record.note)}</p>`);
  const page = record.page ? `，第 ${escapeHtml(record.page)} 页` : "";
  const source = record.type === "survey"
    ? `<p class="record-source">出处：${escapeHtml(record.sourceName)}${page}</p>` +
      `<p class="record-source-meta">调查年代：${escapeHtml(record.surveyPeriod)} · ${escapeHtml(record.publishedYear)} 年出版 · ${escapeHtml(record.precision)}</p>` +
      `<p class="record-source-meta">${escapeHtml(record.edition)} · ${escapeHtml(record.originalId)}</p>`
    : `<p class="record-source">出处：${escapeHtml(record.sourceName)}${escapeHtml(record.locator)}</p>` +
      `<p class="record-source-meta">${escapeHtml(record.edition)}</p>`;
  const place = historical ? [record.scope || record.placeName, record.date].map(escapeHtml).join(" · ")
    : [...new Set([record.province, record.placeName, record.group, record.region])].filter(Boolean).map(escapeHtml).join("｜");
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
  mapButton.textContent = record.unlocated ? "查看待考名录" : "在地图中查看";
  mapButton.addEventListener("click", () => focusSearchRecord(record));
  if (!unmapped || record.unlocated) actions.appendChild(mapButton);
  card.addEventListener("click", event => {
    if (event.target.closest("a,button") || window.getSelection()?.toString()) return;
    if (!unmapped || record.unlocated) focusSearchRecord(record);
  });
  function addSource(url, title) {
    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = title;
    actions.appendChild(link);
  }
  if (record.sourceUrl) addSource(record.sourceUrl, historical ? "打开原文" : "打开资料出处");
  for (const {url, edition} of record.parallels || []) addSource(url, "对读 · " + edition);
  if (record.sourceLine) {
    const link = document.createElement("a");
    link.href = "data/upstream/liusinitic/cldf/forms.csv";
    link.textContent = `原表第 ${record.sourceLine} 行`;
    link.download = "liusinitic-forms.csv";
    actions.append(link);
  }
  return card;
}

function resetSearchPage(start) {
  const results = document.getElementById("searchResults");
  results.querySelectorAll(".record-card, .empty-search").forEach(card => card.remove());
  results.scrollTop = 0;
  firstResult = renderedCount = start;
}

function appendSearchResults(previous = false) {
  if (!lexiconIndex || !currentSearchResults.length) return;
  const results = document.getElementById("searchResults");
  const before = previous ? results.querySelector(".record-card") : document.getElementById("searchMore");
  const query = document.getElementById("wordSearch").value.trim();
  if (previous) firstResult = Math.max(0, firstResult - LexiconSearch.PAGE_SIZE);
  const rows = LexiconSearch.page(currentSearchResults, previous ? firstResult : renderedCount);
  for (const row of rows) results.insertBefore(createRecordCard(row, query), before);
  if (!previous) renderedCount += rows.length;
  updateSearchStatus();
}

function updateSearchStatus() {
  const query = document.getElementById("wordSearch").value.trim();
  const total = currentSearchResults.length;
  const summary = LexiconSearch.summarize(currentSearchResults);
  document.getElementById("searchCount").textContent = total;
  document.getElementById("searchTitle").textContent = query ? `“${query}”的时空记录` : "全部词语记录";
  const progress = firstResult ? `第 ${firstResult + 1}–${renderedCount} 条` : `已显示 ${renderedCount} 条`;
  document.getElementById("searchMeta").textContent = total
    ? `${summary.concepts} 个概念 · ${progress}，每页 ${LexiconSearch.PAGE_SIZE} 条`
    : "没有符合条件的记录";
  document.querySelectorAll(".quick-words button").forEach(button => {
    button.classList.toggle("active", button.textContent === query);
  });
  const remaining = total - renderedCount;
  document.getElementById("searchEarlier").hidden = !firstResult;
  const more = document.getElementById("searchMore");
  more.hidden = remaining <= 0;
  document.getElementById("loadMore").textContent = `加载更多（剩余 ${remaining} 条）`;
}

function renderSearchResults() {
  if (!lexiconIndex) return;
  const query = document.getElementById("wordSearch").value.trim();
  const era = document.getElementById("eraFilter").value;
  const group = document.getElementById("dialectFilter").value;
  const placeId = document.getElementById("placeFilter").value;
  const sourceId = document.getElementById("sourceFilter").value;
  const region = group.startsWith("a:") ? {area: group.split(":")[2]} : {group};
  currentSearchResults = LexiconSearch.search(lexiconIndex, { query, era, placeId, sourceId, ...region });
  resetSearchPage(0);
  const active = Boolean(query || era || group || placeId || sourceId);
  distribution = active ? LexiconSearch.distribution(currentSearchResults, window.ATLAS_DATA?.eras || []) : null;
  document.getElementById("resultLink").hidden = !active;
  if (active) {
    const {total, points, regions, unmapped} = distribution;
    const count = `${total} 条 · ${points} 个调查点 · ${regions} 个文献区域 · ${unmapped.size} 条位置待考`;
    document.getElementById("resultCounts").textContent = count;
    document.getElementById("resultSummary").textContent = count + "。同地多条合为一处。";
    const tags = ["eraFilter", "dialectFilter", "placeFilter", "sourceFilter"]
      .map(id => document.getElementById(id)).filter(node => node.value)
      .map(node => node.selectedOptions[0].text);
    document.getElementById("resultQuery").textContent = [query && `“${query}”`, ...tags].filter(Boolean).join(" · ");
    document.getElementById("showDistribution").hidden = !distribution.groups.size || !window.atlasMap?.map;
  }
  window.atlasMap?.showResults(distribution, era, selectSearchRecord);
  const results = document.getElementById("searchResults");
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
    const payload = await LexiconSearch.load();
    const places = payload.places.filter(p => p.kind === "survey").sort((a,b) => a.name.localeCompare(b.name, "zh-CN"));
    lexiconIndex = LexiconSearch.createIndex(payload);
    populateSearchFilters(places, payload.sources);
    renderProvenance();
    renderSearchResults();
    observeSearchEnd();
    showCoverage(payload, places).catch(() => {
      document.getElementById("coverageDetail").textContent = "清单未载入，可打开完整清单核对。";
    });
  } catch (error) {
    document.getElementById("coverageDetail").textContent = "词表未载入，可打开完整清单核对。";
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
document.getElementById("placeFilter").addEventListener("change", renderSearchResults);
document.getElementById("sourceFilter").addEventListener("change", renderSearchResults);
document.addEventListener("survey-place", event => selectSurvey(event.detail));
document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "";
  document.getElementById("dialectFilter").value = "";
  document.getElementById("placeFilter").value = "";
  document.getElementById("sourceFilter").value = "";
  renderSearchResults();
});
document.getElementById("loadMore").addEventListener("click", () => appendSearchResults());
document.getElementById("loadEarlier").addEventListener("click", () => appendSearchResults(true));
document.getElementById("showDistribution").addEventListener("click", () => window.atlasMap.fitResults(true));
document.getElementById("backToResults").addEventListener("click", backToResults);
document.getElementById("exitResults").addEventListener("click", () => document.getElementById("clearSearch").click());
document.getElementById("allResultEras").addEventListener("click", () => {
  document.getElementById("eraFilter").value = "";
  renderSearchResults();
});

initializeLexicon();
if (window.SiteCopy) window.SiteCopy.load().then(renderSiteCopy);
