// The map remains the single source of truth for period and search state.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const shell = byId("mapShell");
  const timeline = byId("timeline");
  const player = byId("playEras");
  const focus = byId("focusMap");
  const back = byId("returnMap");
  const model = byId("modelResults");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const periods = () => [...timeline.querySelectorAll("button[data-period]")];
  let timer;

  function jump(id) {
    stop();
    const target = id === "lexicon" ? byId("wordSearch") :
      id === "atlas" ? timeline.querySelector(".active") || focus :
      byId(id).querySelector("h2");
    if (target.tagName === "H2") target.tabIndex = -1;
    target.focus({preventScroll:true});
    byId(id).scrollIntoView({behavior:reduced.matches ? "instant" : "smooth"});
  }
  for (const button of [...document.querySelectorAll(".masthead nav button"), back]) {
    button.addEventListener("click", () => jump(button.getAttribute("aria-controls")));
  }
  const syncModel = () => { byId("navCompare").hidden = model.hidden; };
  new MutationObserver(syncModel).observe(model, {attributes:true,attributeFilter:["hidden"]});
  syncModel();
  new IntersectionObserver(([entry]) => {
    back.hidden = entry.intersectionRatio > .45;
    if (!back.hidden) stop();
  }, {threshold:[0,.45]}).observe(shell);

  const largeLegend = byId("largeLegend");
  function sizeLegend(large) {
    largeLegend.setAttribute("aria-pressed",String(large));
    byId("layerPanel").classList.toggle("enlarged",large);
  }
  largeLegend.addEventListener("click", () => sizeLegend(largeLegend.getAttribute("aria-pressed") !== "true"));
  byId("layerPanelToggle").addEventListener("click", () => sizeLegend(false));
  // 选择地图目标后先让出视野，再由目标的点击处理程序计算定位范围。
  byId("layerPanel").addEventListener("click", event => {
    if (largeLegend.getAttribute("aria-pressed") === "true" &&
        event.target.closest(".layer-name,.dialect-node-name,.branch-name,#reconLocate,#locateTrack")) {
      sizeLegend(false);
      const body = byId("layerPanelBody");
      const target = event.target.closest("button");
      const id = target.closest("[data-layer-id]")?.dataset.layerId;
      requestAnimationFrame(() => {
        const row = target.isConnected ? target :
          id && body.querySelector('[data-layer-id="' + CSS.escape(id) + '"]');
        if (!row?.getClientRects().length) return;
        const item = row.getBoundingClientRect();
        const frame = body.getBoundingClientRect();
        if (item.top < frame.top || item.bottom > frame.bottom) {
          body.scrollTop += (item.top + item.bottom - frame.top - frame.bottom) / 2;
        }
      });
    }
  }, true);

  function toggleFocus() {
    const active = shell.classList.toggle("reading-map");
    focus.setAttribute("aria-pressed", String(active));
    focus.title = active ? "退出专注看图（Esc）" : focus.textContent;
    if (active) {
      stop();
      sizeLegend(false);
      window.atlasMap?.map?.closePopup();
      byId("historyList").hidden = true;
    }
    window.dispatchEvent(new Event("resize"));
  }
  focus.addEventListener("click", toggleFocus);
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (timer || shell.classList.contains("reading-map") || largeLegend.getAttribute("aria-pressed") === "true") {
      event.stopPropagation();
      if (timer) stop();
      else if (shell.classList.contains("reading-map")) toggleFocus();
      else sizeLegend(false);
    }
  }, true);

  function stop() {
    clearInterval(timer);
    timer = null;
    player.setAttribute("aria-pressed","false");
    player.title = player.textContent;
    player.setAttribute("aria-label", player.title);
  }
  function step() {
    const list = periods();
    if (!list.length || shell.classList.contains("show-results")) return stop();
    const next = (list.findIndex(b => b.classList.contains("active")) + 1) % list.length;
    window.atlasMap.setPeriod(next);
    if (next === list.length - 1) stop();
  }
  player.addEventListener("click", () => {
    if (timer || !window.atlasMap) return stop();
    player.setAttribute("aria-pressed","true");
    player.title = "暂停播放";
    player.setAttribute("aria-label", player.title);
    timer = setInterval(step, 4000);
    step();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);
  shell.addEventListener("pointerdown", event => {
    if (timer && !player.contains(event.target)) stop();
  }, true);
  new MutationObserver(() => {
    if (shell.classList.contains("show-results")) stop();
  }).observe(shell, {attributes:true,attributeFilter:["class"]});
  timeline.addEventListener("click", stop);
  timeline.addEventListener("keydown", event => {
    const list = periods();
    const i = list.indexOf(event.target);
    if (i < 0) return;
    const next = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:list.length-1}[event.key];
    if (next == null) return;
    event.preventDefault();
    const button = list[(next+list.length)%list.length];
    button.focus({preventScroll:true});
    button.click();
  });
  document.addEventListener("atlas-period", ({detail}) => {
    const list = periods();
    timeline.style.setProperty("--position", (detail.index+.5)*100/list.length + "%");
    timeline.style.setProperty("--count", list.length);
    if (!timer) {
      player.title = player.textContent;
      player.setAttribute("aria-label", player.title);
    }
    if (!shell.classList.contains("reading-map")) focus.title = focus.textContent;
  });
})();
