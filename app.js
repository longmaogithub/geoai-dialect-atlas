/* 词语时空检索。地图与检索共用同一套调查地和来源 ID。 */
let lexiconIndex = null;
let currentSearchResults = [];
let renderedCount = 0;
let firstResult = 0;
let distribution = null;
let copyQuickWords = null;
/* 调查地行政区划（data/place-admin.json）与「省 → 市 → 区县」三级联动的树。 */
let placeAdmin = null;
let placeTree = null;
/* 来源表只用来给同名调查地加年份后缀，不参与筛选逻辑。 */
let placeSources = {};

/* 页面文案一律来自 data/site-copy.json；读不到时用这里的默认值，站点照常工作。 */
function copyText(path, fallback = "") {
  const value = window.SiteCopy ? window.SiteCopy.path(path) : undefined;
  return typeof value === "string" && value !== "" ? value : fallback;
}

function fill(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (all, key) => (key in values ? values[key] : all));
}

function matchLabel(field) {
  const labels = window.SiteCopy && window.SiteCopy.path("search.record.matchLabels");
  return (labels && labels[field]) || { form: "词形", concept: "概念", place: "地点", reading: "音标", reference: "原记录" }[field] || field;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>'"]/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
  })[char]);
}

function renderQuickWords(words) {
  const quickWords = document.getElementById("quickWords");
  if (!quickWords || !Array.isArray(words)) return;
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
  if (about && Array.isArray(copy.about?.paragraphs)) {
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
  if (links && Array.isArray(copy.footer?.links)) {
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
  if (Array.isArray(copy.search?.quickWords)) {
    copyQuickWords = quick;
    renderQuickWords(quick);
  }
  // 文案到位后重画一次，检索区改用外置文案。
  if (lexiconIndex) {
    renderProvenance();
    renderSearchResults();
  }
  // 占位项的文案也是外置的：下拉外壳的显示要跟着换。
  refreshFilterCombos();
}

function focusSearchRecord(record) {
  selectSearchRecord(record);
  window.atlasMap?.focusRecord(record);
  // Move focus out of the results before scrolling, including after a successful pin.
  const atlas = document.getElementById("atlas");
  atlas.focus({preventScroll: true});
  atlas.scrollIntoView({
    block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
  });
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

function addOption(select, value, text) {
  // 「来源」筛选项已经平铺成一层；这里仍然兼容 select 与 optgroup 两种容器。
  const options = select.options ? [...select.options] : [...select.children].filter(node => node.tagName === "OPTION");
  if (options.some(option => option.value === value)) return;
  select.append(new Option(text, value));
}

/* 「来源」下拉：同一部书按卷/条拆成多个 sourceId，选项只留一项，value 取这一组里的第一个 id，
   选中时按整组 id 的并集筛选。历史文献在前、近现代补充语料在后，不再分小标题。 */
let sourceOptionGroups = new Map();

/* 筛选项可以重复调用：扩展语料到达后只补新的选项，读者已有的选择不动。 */
function populateSearchFilters(places, sources) {
  const eraFilter = document.getElementById("eraFilter");
  lexiconIndex.eras.forEach(era => addOption(eraFilter, era, era));
  const dialectFilter = document.getElementById("dialectFilter");
  lexiconIndex.groups.forEach(group => addOption(dialectFilter, group, group));
  const placeFilter = document.getElementById("placeFilter");
  places.forEach(place => addOption(placeFilter, place.id, place.province
    ? fill(copyText("search.placeOption", "{name}（{province}）"), { name: place.name, province: place.province })
    : place.name));
  const sourceFilter = document.getElementById("sourceFilter");
  // 只有真正带记录的来源进「来源」筛选项；只提供调查点坐标的专著在地图气泡里列出。
  const withRecords = new Set(lexiconIndex.records.map(record => record.sourceId));
  // 按书名归并：同名的一组 sourceId 共用一个选项。两遍遍历保证历史文献在前、近现代在后。
  const groups = new Map();
  for (const modern of [false, true]) {
    for (const [key, source] of Object.entries(sources)) {
      if (Boolean(source.modern) !== modern) continue;
      if (modern ? !withRecords.has(key) : !source.locator) continue;
      const ids = groups.get(source.name);
      if (ids) ids.push(key);
      else groups.set(source.name, [key]);
    }
  }
  sourceOptionGroups = new Map();
  for (const [name, ids] of groups) {
    // 近现代项写成「机构或作者《书名》（年份）」：年份只加在下拉文案里，数据 name 不带年份，
    // 记录卡片另有「{年份} 年出版」一行，不重复。
    const source = sources[ids[0]] || {};
    const label = source.modern && source.publishedYear ? `${name}（${source.publishedYear}）` : name;
    addOption(sourceFilter, ids[0], label);
    sourceOptionGroups.set(ids[0], ids);
  }
  renderQuickWords(copyQuickWords ?? lexiconIndex.examples);
  renderPlaceCascade(places, sources);
  renderBranchOptions();
}

/* ---------- 调查地：省 → 市 → 区县三级联动 ---------- */

/* data/place-admin.json 是行政区划旁挂表；读不到时退回原来的全量下拉，站点照常工作。 */
async function loadPlaceAdmin() {
  try {
    const response = await fetch("data/place-admin.json", { cache: "no-cache" });
    if (!response.ok) throw new Error("place-admin HTTP " + response.status);
    const payload = await response.json();
    if (!payload || typeof payload.places !== "object" || !payload.places) throw new Error("place-admin 结构不对");
    return payload.places;
  } catch (error) {
    console.warn("[place-admin] 行政区划未载入，调查地退回全量下拉", error);
    return null;
  }
}

function sortByName(values) {
  return [...values].sort((a, b) => String(a).localeCompare(String(b), "zh-CN"));
}

/* 省 → 市 → 区县（区县下挂调查地）。没有行政区划的调查地归到「未注明」，不会悄悄消失。 */
function buildPlaceTree(places) {
  const unknown = copyText("search.placeUnknownAdmin", "未注明行政区划");
  const tree = new Map();
  for (const place of places) {
    const admin = placeAdmin[place.id] || {};
    const province = admin.province || unknown;
    const city = admin.city || province;
    // 东莞这类不设区的市、以及只到市一级的调查点，区县留空，联动里按市名归组。
    const county = admin.county || city;
    if (!tree.has(province)) tree.set(province, new Map());
    const cities = tree.get(province);
    if (!cities.has(city)) cities.set(city, new Map());
    const counties = cities.get(city);
    if (!counties.has(county)) counties.set(county, []);
    counties.get(county).push(place);
  }
  return tree;
}

/* 只清掉动态补进去的选项。省份保留第一个「全部省份」占位项连同它的 data-copy；
   城市和区县没有占位项，选中之前一律留空，避免第一项被浏览器自动选中后看着像已经筛选。 */
function clearSelectOptions(select, keepPlaceholder = false) {
  const first = keepPlaceholder ? select.options[0] : null;
  [...select.children].forEach(node => { if (node !== first) node.remove(); });
  if (keepPlaceholder) select.value = "";
  else select.selectedIndex = -1;
}

function renderPlaceProvinces() {
  const select = document.getElementById("provinceFilter");
  if (!select || !placeTree) return;
  const current = select.value;
  clearSelectOptions(select, true);
  for (const province of sortByName(placeTree.keys())) select.append(new Option(province, province));
  select.value = placeTree.has(current) ? current : "";
}

function renderPlaceCities() {
  const select = document.getElementById("cityFilter");
  if (!select || !placeTree) return;
  const province = document.getElementById("provinceFilter").value;
  const cities = province ? placeTree.get(province) : null;
  clearSelectOptions(select);
  select.disabled = !cities;
  if (cities) for (const city of sortByName(cities.keys())) select.append(new Option(city, city));
  // 空值保留上一级的检索范围，允许从具体地点退回全省。
  select.prepend(new Option(cities ? "全部城市" : "先选省份", "", true, true));
}

/* 同一座城市里出现同名调查地（不同调查来源各记一个点）时，用来源出版年份区分，
   否则下拉里会出现两个一模一样的选项，读者无从分辨。 */
function placeOptionLabel(place, duplicated) {
  if (!duplicated) return place.name;
  const years = [...new Set((place.sourceIds || [])
    .map(id => (placeSources[id] || {}).publishedYear)
    .filter(Boolean))].sort((a, b) => Number(a) - Number(b));
  return years.length ? `${place.name}（${years.join("、")}）` : `${place.name}（${place.id}）`;
}

function renderPlaceCounties() {
  const select = document.getElementById("countyFilter");
  if (!select || !placeTree) return;
  const province = document.getElementById("provinceFilter").value;
  const city = document.getElementById("cityFilter").value;
  const counties = province && city ? (placeTree.get(province) || new Map()).get(city) : null;
  clearSelectOptions(select);
  select.disabled = !counties;
  select.append(new Option(counties ? "全部区县" : "先选城市", "", true, true));
  if (!counties) return;
  const times = new Map();
  for (const list of counties.values()) {
    for (const place of list) times.set(place.name, (times.get(place.name) || 0) + 1);
  }
  for (const county of sortByName(counties.keys())) {
    const group = document.createElement("optgroup");
    group.label = county;
    const places = [...counties.get(county)].sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
    for (const place of places) group.append(new Option(placeOptionLabel(place, times.get(place.name) > 1), place.id));
    select.append(group);
  }
}

/* 选中调查地：仍然写 #placeFilter 并派发 change，取值语义和后台逻辑都不变。
   联动自己发起的改动不再回头同步，否则刚选好的省会被清掉。 */
let cascadeDriving = false;

function applyPlaceFilter(placeId) {
  const placeFilter = document.getElementById("placeFilter");
  if (placeFilter.value === placeId) return;
  cascadeDriving = true;
  try {
    placeFilter.value = placeId;
    placeFilter.dispatchEvent(new Event("change", { bubbles: true }));
  } finally {
    cascadeDriving = false;
  }
}

/* 改动省或市时，调查地的选择要作废：范围已经变了，再留着某个具体调查点会和新的范围打架。
   这里只改值不派发 change，重画交给调用方，免得一次操作渲染两遍。 */
function clearPlaceSelection() {
  const placeFilter = document.getElementById("placeFilter");
  if (!placeFilter.value) return;
  cascadeDriving = true;
  try {
    placeFilter.value = "";
  } finally {
    cascadeDriving = false;
  }
}

/* 省、市本身也是筛选条件：选到省就按全省的调查点筛，选到市就按全市的调查点筛，
   选到调查地仍按这一个点筛。返回 null 表示没有范围筛选（单个调查地由 placeId 负责）。 */
function placeScopeIds() {
  if (document.getElementById("placeFilter").value) return null;
  if (!placeTree) return null;
  const province = document.getElementById("provinceFilter").value;
  if (!province || !placeTree.has(province)) return null;
  const cities = placeTree.get(province);
  const city = document.getElementById("cityFilter").value;
  const scoped = city && cities.has(city) ? [cities.get(city)] : [...cities.values()];
  const ids = [];
  for (const counties of scoped) {
    for (const list of counties.values()) for (const place of list) ids.push(place.id);
  }
  return ids;
}

/* 结果栏里显示的范围名：选中调查地时显示调查地名，否则显示省、市。 */
function placeScopeTags() {
  const placeFilter = document.getElementById("placeFilter");
  if (placeFilter.value) {
    const option = placeFilter.selectedOptions[0];
    return [option ? option.text : placeFilter.value];
  }
  const province = document.getElementById("provinceFilter").value;
  const city = document.getElementById("cityFilter").value;
  return [province, city].filter(Boolean);
}

/* 调查地被别处改写时（地图气泡、深链接），三级联动跟着回到对应的省、市、区县。 */
function syncPlaceCascade() {
  if (!placeTree) return;
  const provinceSelect = document.getElementById("provinceFilter");
  const citySelect = document.getElementById("cityFilter");
  const countySelect = document.getElementById("countyFilter");
  if (!provinceSelect || !citySelect || !countySelect) return;
  const placeId = document.getElementById("placeFilter").value;
  const admin = placeId ? (placeAdmin[placeId] || {}) : {};
  const province = placeTree.has(admin.province) ? admin.province : "";
  provinceSelect.value = province;
  renderPlaceCities();
  const cities = province ? placeTree.get(province) : null;
  const city = cities && cities.has(admin.city) ? admin.city : "";
  citySelect.value = city;
  renderPlaceCounties();
  countySelect.value = [...countySelect.options].some(option => option.value === placeId) ? placeId : "";
}

function renderPlaceCascade(places, sources) {
  const cascade = document.getElementById("placeCascade");
  const placeFilter = document.getElementById("placeFilter");
  const label = document.getElementById("placeFilterLabel");
  if (!cascade || !placeFilter) return;
  placeSources = sources || {};
  if (!placeAdmin) {
    // 没有行政区划数据就退回原来的全量下拉，三级联动整块收起。
    cascade.hidden = true;
    placeFilter.classList.remove("sr-only");
    placeFilter.removeAttribute("aria-hidden");
    placeFilter.removeAttribute("tabindex");
    if (label) label.classList.remove("sr-only");
    return;
  }
  // 刷新调查点之前记住范围，避免扩展语料到达时清掉省市筛选。
  const provinceSelect = document.getElementById("provinceFilter");
  const citySelect = document.getElementById("cityFilter");
  const province = provinceSelect ? provinceSelect.value : "";
  const city = citySelect ? citySelect.value : "";
  placeTree = buildPlaceTree(places);
  cascade.hidden = false;
  renderPlaceProvinces();
  syncPlaceCascade();
  if (!placeFilter.value && placeTree.has(province)) {
    provinceSelect.value = province;
    renderPlaceCities();
    const cities = placeTree.get(province);
    if (cities && cities.has(city)) {
      citySelect.value = city;
      renderPlaceCounties();
    }
  }
}

function renderProvenance() {
  const meta = lexiconIndex.meta;
  const upstream = meta.upstream;
  const counts = meta.counts;
  const line = document.getElementById("lexiconProvenance");
  line.replaceChildren();
  const link = document.createElement("a");
  link.href = upstream.doiUrl;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = `${upstream.name} ${upstream.version}`;
  line.append(
    fill(copyText("search.provenancePrefix", "共 {records} 条记录（现代调查 {survey} 条，历史文献 {historical} 条）。"), counts),
    meta.original.citationZh, `调查年代 ${meta.original.surveyPeriod}。 `, link, `（${upstream.license}）。`);
  if (meta.supplement) {
    const source = meta.supplement;
    const liu = link.cloneNode(false);
    liu.href = source.url;
    liu.textContent = source.edition;
    line.append(source.detail, "调查年代未注明。", liu, `（${source.license}）。`);
  }
  if (meta.ext) {
    line.append(" ", fill(copyText("search.provenanceExt", "另有近现代补充语料 {records} 条、{places} 个调查点，已并入检索与地图。"), meta.ext));
  }
}

function selectSurvey({placeId = "", region = ""}) {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "近现代";
  document.getElementById("dialectFilter").value = region;
  document.getElementById("branchFilter").value = "";
  document.getElementById("subFilter").value = "";
  document.getElementById("placeFilter").value = placeId;
  document.getElementById("sourceFilter").value = "";
  syncPlaceCascade();
  renderBranchOptions();
  renderSearchResults();
  document.getElementById("lexiconWorkspace").scrollIntoView({block: "start"});
}

/* 「方言类别」下拉里的方言区选项来自覆盖清单：词表没有单独成组的方言区也能按区筛。
   清单读不到时只少这几项，其余筛选照常。 */
async function addDialectAreaOptions(payload) {
  if (payload.supplementMissing) {
    document.querySelector('#sourceFilter option[value="liu2007"]').disabled = true;
    return;
  }
  const dialect = document.getElementById("dialectFilter");
  const response = await fetch("data/survey-coverage.json");
  if (!response.ok) throw new Error("未载入调查点清单");
  const report = await response.json();
  for (const node of report.nodes) {
    if (node.level !== "area" || !node.after.points || lexiconIndex.groups.includes(node.name)) continue;
    addOption(dialect, node.id, node.name);
  }
  refreshFilterCombos();
}

/* 「方言片」「小片」两个下拉：选项只来自真正有调查点的层级组合（lexicon-search 建索引时
   去重算好的 hierarchy）。联动口径与调查地的省 → 市 → 区县一致：父级没选时子级禁用、
   没有任何选项；父级一变，子级原来的选择就作废。占位项（「全部方言片」「全部小片」）节点
   留一份引用，重画时原样放回去，data-copy 与已套用的文案都不会丢。 */
function dialectScope() {
  const value = document.getElementById("dialectFilter").value;
  if (!value) return () => true;
  if (value.startsWith("a:")) {
    const area = value.split(":")[2];
    return row => row.region === area;
  }
  return row => row.group === value;
}

/* 每个下拉的占位项节点：禁用期间它不在 DOM 里，但引用留着，重画时原样放回。 */
const dialectPlaceholders = new Map();

function dialectPlaceholder(select) {
  if (!dialectPlaceholders.has(select)) {
    const first = select.querySelector("option");
    if (first) dialectPlaceholders.set(select, first);
  }
  return dialectPlaceholders.get(select) || null;
}

/* 占位项的显示文字：节点可能已经摘出 DOM，这里按文案键现取，免得晚到的文案刷不到。 */
function placeholderText(select) {
  const placeholder = dialectPlaceholder(select);
  if (!placeholder) return "";
  const key = placeholder.dataset.copy;
  const text = placeholder.textContent.trim();
  return key ? copyText(key, text) : text;
}

/* values 为 null 表示父级没选：整块禁用、连占位项都不留；否则是占位项 + 排序后的取值，
   原来的选中项还在就留着，不在了就回到占位项。 */
function fillCascadeSelect(select, values) {
  // 先把占位项节点留住：下面清空选项之后它就不在 DOM 里了。
  const placeholder = dialectPlaceholder(select);
  if (!values) {
    select.replaceChildren();
    select.selectedIndex = -1;
    select.disabled = true;
    return;
  }
  const keep = select.value;
  const options = [];
  if (placeholder) {
    const key = placeholder.dataset.copy;
    if (key) placeholder.textContent = copyText(key, placeholder.textContent.trim());
    options.push(placeholder);
  }
  for (const value of sortByName(new Set(values))) options.push(new Option(value, value));
  select.replaceChildren(...options);
  select.disabled = false;
  select.value = options.some(option => option.value === keep) ? keep : "";
}

/* 小片只取决于「方言片」：没选片就禁用，选了片只列这个片下面的。 */
function renderSubOptions() {
  const subSelect = document.getElementById("subFilter");
  if (!subSelect) return;
  const branch = document.getElementById("branchFilter").value;
  const rows = lexiconIndex ? (lexiconIndex.hierarchy || []).filter(dialectScope()) : [];
  fillCascadeSelect(subSelect, branch
    ? rows.filter(row => row.branch === branch).map(row => row.sub).filter(Boolean)
    : null);
  refreshFilterCombos();
}

/* 方言片只取决于「方言类别」：没选类别就禁用，选了类别只列该大区 / 方言区下面的片。 */
function renderBranchOptions() {
  const branchSelect = document.getElementById("branchFilter");
  if (!branchSelect) return;
  const dialect = document.getElementById("dialectFilter").value;
  const rows = lexiconIndex ? (lexiconIndex.hierarchy || []).filter(dialectScope()) : [];
  fillCascadeSelect(branchSelect, dialect ? rows.map(row => row.branch).filter(Boolean) : null);
  renderSubOptions();
}

/* ---------- 方言三个下拉的可搜索外壳（combobox） ---------- */

/* 原生 <select> 仍是唯一数据源：id、选项与 data-copy 都不动，只是视觉上收起来。
   外壳只负责「点开能搜」：显示当前选中项的文字，选项变化时跟着刷新。 */
const FILTER_COMBO_IDS = ["dialectFilter", "branchFilter", "subFilter"];
const filterCombos = new Map();

function comboDisplayText(select) {
  const option = select.selectedOptions[0];
  if (option) return option.textContent.trim();
  // 禁用且没有选项时显示占位文案，免得变成一个空白框，看着像坏了。
  return placeholderText(select);
}

function paintComboActive(combo) {
  const nodes = [...combo.list.querySelectorAll(".filter-combo-option")];
  nodes.forEach((node, index) => node.classList.toggle("is-active", index === combo.active));
  const active = nodes[combo.active];
  if (active) {
    combo.search.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  } else {
    combo.search.removeAttribute("aria-activedescendant");
  }
}

function renderComboOptions(combo) {
  const query = combo.search.value.trim().toLowerCase();
  const items = [...combo.select.options]
    .filter(option => option.textContent.trim().toLowerCase().includes(query));
  combo.items = items;
  combo.list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "filter-combo-empty";
    empty.textContent = copyText("search.comboNoMatch", "没有匹配的选项");
    combo.list.append(empty);
    combo.active = -1;
    combo.search.removeAttribute("aria-activedescendant");
    return;
  }
  items.forEach((option, index) => {
    const node = document.createElement("div");
    node.className = "filter-combo-option";
    node.id = `${combo.select.id}ComboOption${index}`;
    node.setAttribute("role", "option");
    node.setAttribute("aria-selected", String(option.value === combo.select.value));
    node.textContent = option.textContent.trim();
    node.addEventListener("click", () => chooseComboOption(combo, option.value));
    combo.list.append(node);
  });
  const selected = items.findIndex(option => option.value === combo.select.value);
  combo.active = selected >= 0 ? selected : 0;
  paintComboActive(combo);
}

function moveComboActive(combo, step) {
  const count = combo.items.length;
  if (!count) return;
  combo.active = (combo.active + step + count) % count;
  paintComboActive(combo);
}

function openCombo(combo) {
  if (combo.select.disabled || combo.open) return;
  filterCombos.forEach(other => { if (other !== combo) closeCombo(other); });
  combo.open = true;
  combo.popup.hidden = false;
  const bounds = combo.trigger.getBoundingClientRect();
  const workspace = combo.wrap.closest(".lexicon-workspace").getBoundingClientRect();
  const roomBelow = Math.min(innerHeight, workspace.bottom) - bounds.bottom;
  const roomAbove = bounds.top - Math.max(0, workspace.top);
  combo.popup.classList.toggle("above", roomBelow < 300 && roomAbove > roomBelow);
  combo.list.style.maxHeight = Math.min(220, Math.max(92, Math.max(roomAbove, roomBelow) - 80)) + "px";
  combo.trigger.setAttribute("aria-expanded", "true");
  combo.search.value = "";
  renderComboOptions(combo);
  combo.search.focus({ preventScroll: true });
}

function closeCombo(combo, focusTrigger = false) {
  if (!combo.open) return;
  combo.open = false;
  combo.popup.hidden = true;
  combo.trigger.setAttribute("aria-expanded", "false");
  combo.search.removeAttribute("aria-activedescendant");
  if (focusTrigger) combo.trigger.focus({ preventScroll: true });
}

/* 外壳里选中一项：写回原生 select 并派发 change，脚本与后台逻辑照旧按原口径走。 */
function chooseComboOption(combo, value) {
  const select = combo.select;
  if (select.disabled) return;
  const changed = select.value !== value;
  select.value = value;
  if (changed) select.dispatchEvent(new Event("change", { bubbles: true }));
  closeCombo(combo, true);
  refreshFilterCombo(combo);
}

function refreshFilterCombo(combo) {
  const { select, trigger, value } = combo;
  value.textContent = comboDisplayText(select);
  trigger.setAttribute("aria-disabled", String(select.disabled));
  trigger.classList.toggle("is-disabled", select.disabled);
  if (select.disabled) closeCombo(combo);
  else if (combo.open) renderComboOptions(combo);
}

function refreshFilterCombos() {
  filterCombos.forEach(refreshFilterCombo);
}

function buildFilterCombo(select) {
  if (filterCombos.has(select)) return filterCombos.get(select);
  // 占位项节点必须先留一份引用：禁用期间它会被摘出 DOM，晚了就找不回来。
  dialectPlaceholder(select);
  const label = document.querySelector(`label[for="${select.id}"]`);
  const labelText = label ? label.textContent.trim() : "";

  const wrap = document.createElement("div");
  wrap.className = "filter-combo";
  wrap.dataset.comboFor = select.id;

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "filter-combo-trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", `${select.id}ComboList`);
  const value = document.createElement("span");
  value.className = "filter-combo-value";
  const caret = document.createElement("span");
  caret.className = "filter-combo-caret";
  caret.setAttribute("aria-hidden", "true");
  trigger.append(value, caret);
  if (label) {
    label.id = label.id || `${select.id}Label`;
    value.id = `${select.id}Value`;
    trigger.setAttribute("aria-labelledby", `${label.id} ${value.id}`);
  } else {
    trigger.setAttribute("aria-label", labelText || "选择");
  }

  const popup = document.createElement("div");
  popup.className = "filter-combo-popup";
  popup.hidden = true;
  const search = document.createElement("input");
  search.type = "text";
  search.className = "filter-combo-search";
  search.autocomplete = "off";
  search.placeholder = "搜索" + (labelText || "选项");
  search.setAttribute("role", "combobox");
  search.setAttribute("aria-expanded", "true");
  search.setAttribute("aria-controls", select.id + "ComboList");
  search.setAttribute("aria-autocomplete", "list");
  search.setAttribute("aria-label", `搜索${labelText || "选项"}`);
  const list = document.createElement("div");
  list.className = "filter-combo-list";
  list.id = `${select.id}ComboList`;
  list.setAttribute("role", "listbox");
  popup.append(search, list);

  wrap.append(trigger, popup);
  select.after(wrap);
  // 外壳建好之后原生下拉才收起来：中途出错时界面仍是原来的下拉。
  select.classList.add("sr-only");
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");

  const combo = { select, wrap, trigger, value, popup, search, list, open: false, active: -1, items: [] };
  filterCombos.set(select, combo);

  trigger.addEventListener("click", () => (combo.open ? closeCombo(combo) : openCombo(combo)));
  trigger.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openCombo(combo);
    } else if (event.key === "Escape") {
      closeCombo(combo);
    }
  });
  wrap.addEventListener("focusout", event => {
    if (event.relatedTarget && !wrap.contains(event.relatedTarget)) closeCombo(combo);
  });
  search.addEventListener("input", () => renderComboOptions(combo));
  search.addEventListener("keydown", event => {
    if (event.isComposing) return;
    if (event.key === "Escape") {
      event.stopPropagation();
      event.preventDefault();
      closeCombo(combo, true);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      moveComboActive(combo, 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveComboActive(combo, -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const option = combo.items[combo.active];
      if (option) chooseComboOption(combo, option.value);
    }
  });
  // 脚本或 Playwright 直接改原生 select 时，外壳的显示要跟着回去。
  select.addEventListener("change", () => refreshFilterCombo(combo));
  if ("MutationObserver" in window) {
    new MutationObserver(() => refreshFilterCombo(combo))
      .observe(select, { childList: true, subtree: true });
  }
  refreshFilterCombo(combo);
  return combo;
}

function initFilterCombos() {
  FILTER_COMBO_IDS.forEach(id => {
    const select = document.getElementById(id);
    if (select) buildFilterCombo(select);
  });
  document.addEventListener("click", event => {
    filterCombos.forEach(combo => {
      if (combo.open && !combo.wrap.contains(event.target)) closeCombo(combo);
    });
  });
}

function locatorDisplay(record) {
  const text = record.locatorText || "";
  const cut = text.indexOf(" — ");
  // 逐条出处开头是数据集地址，卡片里只留后面的条目定位，地址放在「打开资料出处」链接上。
  return cut > 0 ? text.slice(cut + 3) : text.replace(/^https?:\/\/\S+\s*/, "");
}

/* ---------- 导出 CSV 与资料反馈 ---------- */

// 列顺序固定，历史词例和现代调查缺的字段留空，整行不会错位。
const CSV_COLUMNS = ["id", "originalId", "type", "concept", "form", "sourceForm", "ipa", "place",
  "placeUpstream", "era", "source", "locator", "url"];

function csvCell(value) {
  const text = String(value == null ? "" : value);
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

function recordTypeLabel(record) {
  if (record.entry === "character") return copyText("search.record.characterChip", "");
  return record.type === "historical"
    ? copyText("search.record.historicalChip", "")
    : copyText("search.record.surveyChip", "");
}

function csvLocator(record) {
  const parts = [];
  if (record.page !== "" && record.page != null) {
    const page = fill(copyText("search.exportCsv.pageLabel", ""), { page: record.page });
    if (page) parts.push(page);
  }
  if (record.sourceLine) {
    const line = fill(copyText("search.record.sourceLineLabel", ""), { line: record.sourceLine });
    if (line) parts.push(line);
  }
  if (record.locatorText) parts.push(record.locatorText);
  else if (record.locator) parts.push(record.locator);
  return parts.join(" / ");
}

const CSV_FIELDS = {
  id: record => record.id,
  originalId: record => record.originalId,
  type: recordTypeLabel,
  concept: record => record.concept,
  form: record => record.form,
  sourceForm: record => record.sourceForm,
  ipa: record => record.ipa,
  place: record => record.placeName,
  placeUpstream: record => record.placeNameUpstream,
  era: record => record.era,
  source: record => record.sourceName,
  locator: csvLocator,
  url: record => record.sourceUrl
};

function exportFileName() {
  const prefix = copyText("search.exportCsv.filenamePrefix", "");
  const query = document.getElementById("wordSearch").value.trim();
  const era = document.getElementById("eraFilter").value;
  const subject = [query, era].filter(Boolean).join("_") || copyText("search.exportCsv.allLabel", "");
  const now = new Date();
  const pad = value => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}`;
  const clean = text => text.replace(/[\\/:*?"<>|\s]+/g, "-").slice(0, 40);
  return [prefix, clean(subject), stamp].filter(Boolean).join("_") + ".csv";
}

/* 导出当前检索命中的全部记录，不是当前页。UTF-8 带 BOM，Excel 打开中文不乱码。 */
function exportRecordsCsv() {
  if (!lexiconIndex || !currentSearchResults.length) return false;
  const headers = window.SiteCopy && window.SiteCopy.path("search.exportCsv.headers");
  if (!headers || typeof headers !== "object") return false;
  const rows = [CSV_COLUMNS.map(column => csvCell(headers[column] || column))];
  for (const record of currentSearchResults) {
    rows.push(CSV_COLUMNS.map(column => csvCell(CSV_FIELDS[column](record))));
  }
  const csv = "\uFEFF" + rows.map(row => row.join(",")).join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = exportFileName();
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

function updateExportButton() {
  const button = document.getElementById("exportCsv");
  if (!button) return;
  const label = copyText("search.exportCsv.label", "");
  if (label) button.textContent = label;
  button.hidden = !label || !currentSearchResults.length;
}

function feedbackValues(record) {
  return {
    id: record.id || "",
    originalId: record.originalId || "",
    place: record.placeName || "",
    form: record.form || "",
    concept: record.concept || "",
    era: record.era || "",
    source: record.sourceName || "",
    locator: csvLocator(record),
    url: record.sourceUrl || ""
  };
}

/* 静态站没有可写的后端，纠错走 GitHub Issue 预填链接，仓库地址由文案文件给出。 */
function feedbackLink(record) {
  const repo = window.SiteCopy && window.SiteCopy.path("feedback.repo");
  const label = copyText("feedback.label", "");
  const title = copyText("feedback.title", "");
  const body = copyText("feedback.body", "");
  if (typeof repo !== "string" || !repo || !label || !title || !body) return null;
  const base = /^https?:\/\//i.test(repo)
    ? repo.replace(/\/+$/, "")
    : `https://github.com/${repo.replace(/^\/+|\/+$/g, "")}`;
  const values = feedbackValues(record);
  const link = document.createElement("a");
  link.className = "record-report";
  link.href = `${base}/issues/new?title=${encodeURIComponent(fill(title, values))}&body=${encodeURIComponent(fill(body, values))}`;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = label;
  return link;
}

function createRecordCard(record, query) {
  const card = document.createElement("article");
  card.className = "record-card";
  card.dataset.recordId = record.id;
  card.tabIndex = -1;
  const field = query ? LexiconSearch.matchField(record, query) : "";
  const historical = record.type === "historical";
  const character = record.entry === "character";
  const chips = [
    character
      ? `<span class="chip-char">${escapeHtml(copyText("search.record.characterChip", "字音"))}</span>`
      : `<span class="chip-concept">${escapeHtml(fill(copyText("search.record.conceptChip", "概念：{concept}"), { concept: record.concept }))}</span>`,
    `<span>${escapeHtml(record.era)}</span>`,
    `<span>${escapeHtml(historical ? copyText("search.record.historicalChip", "历史文献") : copyText("search.record.surveyChip", "现代调查"))}</span>`
  ];
  if (field) chips.push(`<span class="chip-match">${escapeHtml(fill(copyText("search.record.matchChip", "按{field}命中"), { field: matchLabel(field) }))}</span>`);
  const unmapped = record.unlocated || distribution?.unmapped.has(record);
  if (unmapped) chips.push(`<span class="chip-unmapped">${escapeHtml(copyText("search.record.unmappedChip", "位置待考，未上图"))}</span>`);
  const lines = [];
  if (record.ipa) {
    // 字音的 gloss 是「嚴式／宽式」这类记音方式，跟在读音后面。
    const notation = character && record.glossText ? `（${escapeHtml(record.glossText)}）` : "";
    lines.push(`<p class="record-reading">${escapeHtml(copyText("search.record.readingLabel", "音标："))}${escapeHtml(record.ipa)}${notation}</p>`);
  }
  if (record.sourceForm && record.sourceForm !== record.form) {
    lines.push(`<p class="record-variant">${escapeHtml(copyText("search.record.sourceFormLabel", "原书词形："))}${escapeHtml(record.sourceForm)}</p>`);
  }
  if (historical) {
    lines.push(`<p>${escapeHtml(fill(copyText("search.record.originalNameLabel", "原称：{name}（{precision}）"), { name: record.placeNameUpstream, precision: record.precision }))}</p>`,
      `<p class="record-reading">${escapeHtml(copyText("search.record.quoteLabel", "原文："))}${escapeHtml(record.quote)}</p>`);
  }
  if (record.note) {
    lines.push(`<p class="record-variant">${escapeHtml(historical ? copyText("search.record.glossLabel", "释义：") : copyText("search.record.noteLabel", "原书注："))}${escapeHtml(record.note)}</p>`);
  }
  // 字音的释义就是 concept；词条的概念释义来自扩展语料的 gloss 字段。
  const meaning = character ? record.concept : record.ext ? record.glossText : "";
  if (meaning) {
    lines.push(`<p class="record-gloss" title="${escapeHtml(meaning)}">${escapeHtml(copyText("search.record.glossLabel", "释义："))}${escapeHtml(meaning)}</p>`);
  }
  if (!record.written && record.form) {
    lines.push(`<p class="record-variant">${escapeHtml(copyText("search.record.glyphLabel", "字形描述："))}${escapeHtml(record.form)}</p>`);
  }
  const page = record.page ? escapeHtml(fill(copyText("search.record.pageLabel", "，第 {page} 页"), { page: record.page })) : "";
  let source;
  if (record.ext) {
    const locator = locatorDisplay(record);
    const period = [
      record.surveyPeriod && `调查年代：${record.surveyPeriod}`,
      record.publishedYear && `${record.publishedYear} 年出版`,
      record.precision
    ].filter(Boolean).join("，");
    source = `<p class="record-source">${escapeHtml(copyText("search.record.sourceLabel", "出处："))}${escapeHtml(record.sourceName)}</p>` +
      (locator ? `<p class="record-source-meta">${escapeHtml(copyText("search.record.locatorLabel", "逐条出处："))}${escapeHtml(locator)}</p>` : "") +
      (period ? `<p class="record-source-meta">${escapeHtml(period)}</p>` : "") +
      (record.confidenceText ? `<p class="record-source-meta">${escapeHtml(fill(copyText("search.record.confidenceLabel", "可信度：{confidence}"), { confidence: record.confidenceText }))}</p>` : "");
  } else if (record.type === "survey") {
    source = `<p class="record-source">${escapeHtml(copyText("search.record.sourceLabel", "出处："))}${escapeHtml(record.sourceName)}${page}</p>` +
      `<p class="record-source-meta">${escapeHtml(fill(copyText("search.record.surveyPeriodLabel", "调查年代：{period}，{year} 年出版，{precision}"), { period: record.surveyPeriod, year: record.publishedYear, precision: record.precision }))}</p>` +
      `<p class="record-source-meta">${escapeHtml(fill(copyText("search.record.editionLabel", "{edition}（{id}）"), { edition: record.edition, id: record.originalId }))}</p>`;
  } else {
    source = `<p class="record-source">${escapeHtml(copyText("search.record.sourceLabel", "出处："))}${escapeHtml(record.sourceName)}${escapeHtml(record.locator)}</p>` +
      `<p class="record-source-meta">${escapeHtml(record.edition)}</p>`;
  }
  const place = historical
    ? [record.scope || record.placeName, record.date].map(escapeHtml).join(" · ")
    : [...new Set([record.province, record.placeName, record.group, record.region])].filter(Boolean).map(escapeHtml).join("｜");
  card.innerHTML = `
      <div class="record-form${record.written ? "" : " unwritten"}">${escapeHtml(record.written ? record.form : copyText("search.record.noWrittenForm", "无字形"))}</div>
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
  mapButton.textContent = record.unlocated ? copyText("search.showUnlocated", "查看待考名录") : copyText("search.showOnMap", "在地图中查看");
  mapButton.addEventListener("click", () => focusSearchRecord(record));
  const control = record.unlocated ? "showUnlocated" : "showOnMap";
  if ((!unmapped || record.unlocated) && !window.atlasEdits?.["button:"+control]?.hidden) actions.appendChild(mapButton);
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
  if (record.sourceUrl) addSource(record.sourceUrl, historical ? copyText("search.record.openOriginal", "打开原文") : copyText("search.record.openSource", "打开资料出处"));
  for (const {url, edition} of record.parallels || []) addSource(url, fill(copyText("search.record.parallelLabel", "对读：{edition}"), { edition }));
  if (record.sourceLine) {
    const link = document.createElement("a");
    link.href = "data/upstream/liusinitic/cldf/forms.csv";
    link.textContent = fill(copyText("search.record.sourceLineLabel", "原表第 {line} 行"), { line: record.sourceLine });
    link.download = "liusinitic-forms.csv";
    actions.append(link);
  }
  // 纠错入口放在卡片最末，只是一个小字链接，不挤占主要信息。
  const report = feedbackLink(record);
  if (report && !window.atlasEdits?.["button:feedback"]?.hidden) actions.appendChild(report);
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
  document.getElementById("searchTitle").textContent = query
    ? fill(copyText("search.resultTitle", "“{query}”的记录"), { query })
    : copyText("search.allTitle", "全部词语记录");
  const shown = firstResult ? `${firstResult + 1}–${renderedCount}` : String(renderedCount);
  const ext = lexiconIndex.meta && lexiconIndex.meta.ext;
  const hiddenCharacters = ext && ext.characters ? Math.max(0, ext.characters - summary.characters) : 0;
  const hint = hiddenCharacters && !distribution
    ? " " + fill(copyText("search.characterHint", "另有 {count} 条字音记录，按汉字检索可见。"), { count: hiddenCharacters })
    : "";
  document.getElementById("searchMeta").textContent = total
    ? fill(copyText("search.metaLine", "{concepts} 个概念，已显示 {shown} 条，每页 {page} 条"), { concepts: summary.concepts, shown, page: LexiconSearch.PAGE_SIZE }) + hint
    : copyText("search.noResults", "没有符合条件的记录") + hint;
  document.querySelectorAll(".quick-words button").forEach(button => {
    button.classList.toggle("active", button.textContent === query);
  });
  const remaining = total - renderedCount;
  document.getElementById("searchEarlier").hidden = !firstResult;
  const more = document.getElementById("searchMore");
  more.hidden = remaining <= 0;
  document.getElementById("loadMore").textContent = fill(copyText("search.loadMore", "加载更多（剩余 {count} 条）"), { count: remaining });
  updateExportButton();
}

function renderSearchResults() {
  if (!lexiconIndex) return;
  const query = document.getElementById("wordSearch").value.trim();
  const era = document.getElementById("eraFilter").value;
  const group = document.getElementById("dialectFilter").value;
  const branch = document.getElementById("branchFilter").value;
  const sub = document.getElementById("subFilter").value;
  const placeId = document.getElementById("placeFilter").value;
  const sourceId = document.getElementById("sourceFilter").value;
  // 选中的是合并后的一项：按这一组 sourceId 的并集筛；静态的单个来源仍是原来的单 id。
  const sourceFilter = sourceId ? (sourceOptionGroups.get(sourceId) || [sourceId]) : sourceId;
  const placeIds = placeScopeIds();
  const region = group.startsWith("a:") ? {area: group.split(":")[2]} : {group};
  currentSearchResults = LexiconSearch.search(lexiconIndex, { query, era, placeId, placeIds, sourceId: sourceFilter, branch, sub, ...region });
  resetSearchPage(0);
  const active = Boolean(query || era || group || branch || sub || placeId || placeIds || sourceId);
  document.getElementById("placeReset").disabled = !document.getElementById("provinceFilter").value;
  distribution = active ? LexiconSearch.distribution(currentSearchResults, window.ATLAS_DATA?.eras || []) : null;
  document.getElementById("resultLink").hidden = !active;
  if (active) {
    const {total, points, regions, unmapped} = distribution;
    const count = fill(copyText("search.resultCounts", "{total} 条记录，{points} 条来自调查点，{regions} 条来自文献，{unmapped} 条位置待考"),
      { total, points, regions, unmapped: unmapped.size });
    document.getElementById("resultCounts").textContent = count;
    document.getElementById("resultSummary").textContent = count;
    const pick = id => {
      const node = document.getElementById(id);
      const option = node && node.value ? node.selectedOptions[0] : null;
      return option ? option.text : "";
    };
    const tags = [pick("eraFilter"), pick("dialectFilter"), pick("branchFilter"), pick("subFilter"),
      ...placeScopeTags(), pick("sourceFilter")].filter(Boolean);
    document.getElementById("resultQuery").textContent = [query && `“${query}”`, ...tags].filter(Boolean).join("，");
    document.getElementById("showDistribution").hidden = !distribution.groups.size || !window.atlasMap?.map;
  }
  window.atlasMap?.showResults(distribution, era, selectSearchRecord);
  const results = document.getElementById("searchResults");
  const more = document.getElementById("searchMore");
  if (!currentSearchResults.length) {
    const empty = document.createElement("div");
    empty.className = "empty-search";
    empty.textContent = copyText("search.emptyText", "换一个概念、称谓或地区继续查找");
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

function surveyPlaces(payload) {
  return payload.places.filter(p => p.kind === "survey").sort((a, b) => a.name.localeCompare(b.name, "zh-CN"));
}

/* 扩展语料有 1.1 万条、3.7MB。首屏先出地图和词表检索，语料放到空闲时再取，
   到达后重建索引、补筛选项并重画调查点。读不到或数据损坏时保持原样。 */
function scheduleCorpus(payload) {
  const done = records => { window.__atlasCorpus = { loaded: true, records }; };
  const start = () => {
    LexiconSearch.loadExtended().then(merged => {
      if (!merged || merged === payload || merged.records.length === payload.records.length) return done(0);
      const places = surveyPlaces(merged);
      window.atlasMap?.reloadPoints(merged);
      lexiconIndex = LexiconSearch.createIndex(merged);
      populateSearchFilters(places, merged.sources);
      renderProvenance();
      renderSearchResults();
      done(merged.meta.ext ? merged.meta.ext.records : 0);
    }).catch(() => done(0));
  };
  if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 1200 });
  else window.setTimeout(start, 300);
}

async function initializeLexicon() {
  const results = document.getElementById("searchResults");
  const more = document.getElementById("searchMore");
  try {
    const [payload, admin] = await Promise.all([LexiconSearch.load(), loadPlaceAdmin()]);
    placeAdmin = admin;
    const places = surveyPlaces(payload);
    lexiconIndex = LexiconSearch.createIndex(payload);
    populateSearchFilters(places, payload.sources);
    renderProvenance();
    renderSearchResults();
    observeSearchEnd();
    addDialectAreaOptions(payload).catch(() => {});
    scheduleCorpus(payload);
  } catch (error) {
    window.__atlasCorpus = { loaded: true, records: 0 };
    placeAdmin = null;
    renderPlaceCascade([]);
    const empty = document.createElement("div");
    empty.className = "empty-search";
    empty.textContent = copyText("search.loadError", "词语数据载入失败，请确认 data/lexicon-records.json 可以读取");
    results.insertBefore(empty, more);
    more.hidden = true;
  }
}

document.getElementById("wordSearch").addEventListener("input", renderSearchResults);
document.getElementById("eraFilter").addEventListener("change", renderSearchResults);
document.getElementById("dialectFilter").addEventListener("change", () => {
  // 换了方言大区或方言区，片与小片原来的选择都作废：范围变了，再留着旧片会和新范围打架。
  document.getElementById("branchFilter").value = "";
  document.getElementById("subFilter").value = "";
  renderBranchOptions();
  renderSearchResults();
});
document.getElementById("branchFilter").addEventListener("change", () => {
  // 换了片，小片的选择同样作废，只留新片下面的小片。
  document.getElementById("subFilter").value = "";
  renderSubOptions();
  renderSearchResults();
});
document.getElementById("subFilter").addEventListener("change", renderSearchResults);
document.getElementById("placeFilter").addEventListener("change", () => {
  // 先让三级联动回到与调查地一致的位置，再重画：省、市也是筛选条件，顺序反了会按旧范围筛一遍。
  if (!cascadeDriving) syncPlaceCascade();
  renderSearchResults();
});
document.getElementById("sourceFilter").addEventListener("change", renderSearchResults);
document.getElementById("provinceFilter").addEventListener("change", () => {
  renderPlaceCities();
  renderPlaceCounties();
  clearPlaceSelection();
  renderSearchResults();
});
document.getElementById("cityFilter").addEventListener("change", () => {
  renderPlaceCounties();
  clearPlaceSelection();
  renderSearchResults();
});
document.getElementById("countyFilter").addEventListener("change", event => applyPlaceFilter(event.target.value));
document.getElementById("placeReset").addEventListener("click", () => {
  document.getElementById("provinceFilter").value = "";
  renderPlaceCities();
  renderPlaceCounties();
  clearPlaceSelection();
  renderSearchResults();
});
document.addEventListener("survey-place", event => selectSurvey(event.detail));
document.getElementById("clearSearch").addEventListener("click", () => {
  document.getElementById("wordSearch").value = "";
  document.getElementById("eraFilter").value = "";
  document.getElementById("dialectFilter").value = "";
  document.getElementById("branchFilter").value = "";
  document.getElementById("subFilter").value = "";
  document.getElementById("placeFilter").value = "";
  document.getElementById("sourceFilter").value = "";
  syncPlaceCascade();
  renderBranchOptions();
  renderSearchResults();
});
function jumpToMatches() {
  const title = document.getElementById("searchTitle");
  title.focus({preventScroll:true});
  title.scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
}
document.getElementById("jumpMatches").addEventListener("click", jumpToMatches);
document.getElementById("wordSearch").addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.isComposing) jumpToMatches();
});
document.getElementById("loadMore").addEventListener("click", () => appendSearchResults());
document.getElementById("loadEarlier").addEventListener("click", () => appendSearchResults(true));
document.getElementById("exportCsv")?.addEventListener("click", exportRecordsCsv);
document.getElementById("showDistribution").addEventListener("click", () => window.atlasMap.fitResults(true));
document.getElementById("backToResults").addEventListener("click", backToResults);
document.getElementById("exitResults").addEventListener("click", () => document.getElementById("clearSearch").click());
document.getElementById("allResultEras").addEventListener("click", () => {
  document.getElementById("eraFilter").value = "";
  renderSearchResults();
});

initFilterCombos();
// 数据没到之前，片与小片先按「父级没选」置灰，不给读者一个只有占位项的空下拉。
renderBranchOptions();
initializeLexicon();
if (window.SiteCopy) window.SiteCopy.load().then(renderSiteCopy);
