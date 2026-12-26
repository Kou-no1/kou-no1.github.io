import { keys, purposes, readFilters, resultUrl, refine } from "./catalog-filters.mjs";
import { createEngine, extractGrades, normalize } from "./search-core.mjs";

(() => {
  "use strict";

  const catalog = JSON.parse(document.querySelector("#portal-data").textContent);
  const items = new Map(catalog.items.map(item => [item.id, item]));
  const form = document.querySelector("#material-search");
  const collection = document.querySelector("#catalog");
  const cards = document.querySelectorAll("#catalog-list [data-material-id]");
  const fields = form.elements;
  const count = document.querySelector("[data-filter-count]");
  const emptyResult = document.querySelector("[data-filter-empty]");
  const status = document.querySelector("[data-portal-status]");

  const engine = createEngine(catalog);

  const list = document.querySelector("#catalog-list");
  const toggle = document.querySelector("#catalog-toggle");
  const title = document.querySelector("#catalog-title");
  let expanded = false;
  function displayList(filtered) {
    if (filtered) expanded = false;
    toggle.hidden = filtered;
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "一覧を閉じる" : cards.length + "件をすべて見る";
    list.hidden = !filtered && !expanded;
    if (list.hidden) {
      for (const video of list.querySelectorAll("video")) {
        if (!video.paused) video.pause();
      }
    }
  }
  toggle.addEventListener("click", () => {
    expanded = !expanded;
    displayList(false);
    history.replaceState({ ...history.state, catalogOpen: expanded }, "");
    if (!expanded) {
      title.focus({ preventScroll: true });
      collection.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });

  const byId = new Map(Array.from(cards, card => [card.dataset.materialId, card]));
  const suggestions = document.createElement("div");
  suggestions.dataset.relaxGrade = "";
  suggestions.setAttribute("aria-live", "polite");
  emptyResult.after(suggestions);
  let composing = false;
  const panel = collection.querySelector(".refine");
  const state = () => Object.fromEntries(keys.map(k => [k, fields[k].value]));
  let typing = false;
  function restore() {
    expanded = history.state?.catalogOpen ?? (location.hash === "#catalog");
    const saved = readFilters(new URL(location.href));
    for (const key of ["q", "subject", "grade", "audience"]) fields[key].value = saved[key];
    typing = false;
    filter(saved);
  }
  function updateOptions(select, label, options, value) {
    select.replaceChildren(new Option(label, ""), ...options);
    select.value = value;
    select.disabled = !options.length;
  }
  function apply(isTyping = false) {
    if (composing) return;
    expanded = false;
    filter();
    const url = new URL(resultUrl(location.href, state()));
    if (url.hash === "#catalog") url.hash = "";
    const next = url.href;
    if (next !== location.href) {
      history[typing && isTyping ? "replaceState" : "pushState"](null, "", next);
    }
    if (history.state?.catalogOpen) history.replaceState({ ...history.state, catalogOpen: false }, "");
    typing = isTyping;
  }
  window.addEventListener("popstate", restore);
  fields.q.addEventListener("compositionstart", () => { composing = true; });
  fields.q.addEventListener("compositionend", () => { composing = false; });

  function filter(saved = state()) {
    if (composing) return;
    const values = { ...state(), unit: saved.unit, purpose: saved.purpose };
    const { grade } = values;
    const result = refine(catalog, engine.search(values.q), values);
    updateOptions(fields.unit, "すべての単元", result.units.map(u =>
      new Option((grade ? "" : "小" + u.grade + " ") + (values.subject ? "" : u.subject + " ") + u.name, u.id)), result.unit);
    updateOptions(fields.purpose, "すべての目的", result.options.map(k => new Option(purposes[k], k)), result.purpose);
    const labels = keys.slice(1).filter(k => fields[k].value).map(k => fields[k].selectedOptions[0].text);
    panel.querySelector("summary").textContent = labels.length ? "条件　" + labels.join(" ／ ") : "学年・教科・単元・目的で絞り込む";
    const hits = new Set(result.matches.map(i => i.id));
    let next = list.firstElementChild;
    for (const { id } of result.matches) {
      const card = byId.get(id);
      if (card !== next) list.insertBefore(card, next);
      next = card.nextElementSibling;
    }
    let visible = 0;
    for (const card of cards) {
      const matches = hits.has(card.dataset.materialId);
      if (!matches && !card.hidden) {
        const demo = card.querySelector(".card-demo video");
        if (demo && !demo.paused) demo.pause();
      }
      card.hidden = !matches;
      if (matches) visible++;
    }
    const term = fields.q.value.trim();
    displayList(Boolean(term || labels.length));
    title.textContent = term ? "「" + term + "」の検索結果" : "全教材一覧";
    count.textContent = visible + "件の教材";
    emptyResult.hidden = visible !== 0;
    suggestions.replaceChildren();
    if (!visible) {
      const { grades, stages, rest } = extractGrades(normalize(fields.q.value));
      if (grade || grades.length || stages.length) {
        const alternatives = refine(catalog, engine.search(rest), { ...state(), grade: "" }).matches;
        if (alternatives.length) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = "学年を外して" + alternatives.length + "件を見る";
          button.addEventListener("click", () => {
            fields.grade.value = "";
            if (grades.length || stages.length) fields.q.value = rest;
            showResults();
          });
          const preview = document.createElement("p");
          preview.textContent = "学年を外した候補　" + alternatives.slice(0, 3)
            .map(hit => items.get(hit.id).name).join("、");
          suggestions.append(preview, button);
        }
      }
    }
    for (const shortcut of document.querySelectorAll("[data-shortcut]")) {
      shortcut.setAttribute("aria-pressed", String(fields[shortcut.dataset.shortcut].value === shortcut.dataset.value));
    }
  }

  // Some controls belong to the form through the form attribute and live outside it.
  document.addEventListener("input", event => {
    if (event.target === fields.q && !event.isComposing) apply(true);
  });
  fields.q.addEventListener("compositionend", () => apply(true));
  fields.q.addEventListener("blur", () => { typing = false; });
  document.addEventListener("change", event => {
    if (event.target.form === form && event.target !== fields.q) apply();
  });
  function showResults() {
    apply();
    panel.open = false;
    collection.focus({ preventScroll: true });
    collection.scrollIntoView({ block: "start", behavior: "instant" });
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    showResults();
  });
  form.addEventListener("reset", () => {
    // The reset event fires before controls regain their initial values.
    queueMicrotask(() => apply());
  });

  const { lists, restrictToCatalog } = window.manabitaneSaved;
  restrictToCatalog(items);
  const rendered = { recent: [], favorites: [] };

  function personalEntry(kind, id) {
    const item = items.get(id);
    const row = document.createElement("li");
    row.className = "personal-entry";
    row.dataset.personalId = id;
    const img = document.createElement("img");
    img.src = item.images[0].path;
    img.alt = "";
    img.width = 48;
    img.height = 48;
    const copy = document.createElement("div");
    copy.className = "personal-copy";
    const title = document.createElement("a");
    title.className = "title";
    title.href = item.appUrl;
    title.dataset.launch = id;
    title.textContent = item.name;
    title.setAttribute("aria-label", item.name + "のアプリを開く");
    copy.append(title);
    if (item.guideUrl) {
      const guide = document.createElement("a");
      guide.className = "personal-guide";
      guide.href = item.guideUrl;
      guide.textContent = "使い方を見る";
      guide.setAttribute("aria-label", item.name + "の使い方を見る");
      copy.append(guide);
    }
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "personal-remove";
    remove.dataset.remove = id;
    remove.dataset.from = kind;
    remove.textContent = "削除";
    remove.setAttribute("aria-label", item.name + "を" + (kind === "recent" ? "履歴" : "お気に入り") + "から削除");
    row.append(img, copy, remove);
    return row;
  }

  function renderSaved(kind, ids = lists[kind].read()) {
    rendered[kind] = ids;
    const list = document.querySelector('[data-personal-list="' + kind + '"]');
    const empty = document.querySelector('[data-personal-empty="' + kind + '"]');
    const clear = document.querySelector('[data-personal-clear="' + kind + '"]');
    const focused = document.activeElement;
    const focusedRow = list.contains(focused) ? focused.closest(".personal-entry") : null;
    const position = focusedRow ? Array.from(list.children).indexOf(focusedRow) : -1;
    list.replaceChildren(...ids.map(id => personalEntry(kind, id)));
    list.hidden = !ids.length;
    empty.hidden = Boolean(ids.length);
    clear.hidden = !ids.length;
    if ((focused === clear || focusedRow) && !ids.length) {
      empty.tabIndex = -1;
      empty.focus({ preventScroll: true });
    } else if (focusedRow) {
      const row = Array.from(list.children).find(entry => entry.dataset.personalId === focusedRow.dataset.personalId)
        ?? list.children[Math.min(position, ids.length - 1)];
      const equivalent = Array.from(row.querySelectorAll("a,button")).find(child => child.className === focused.className);
      (equivalent ?? row.querySelector(".title")).focus({ preventScroll: true });
    }
    if (kind === "favorites") {
      for (const button of document.querySelectorAll("[data-favorite]")) {
        const item = items.get(button.dataset.favorite);
        const pressed = ids.includes(item.id);
        button.setAttribute("aria-pressed", String(pressed));
        button.setAttribute("aria-label", item.name + "のお気に入り");
      }
    }
  }

  function refreshSaved(force = false) {
    for (const kind of Object.keys(lists)) {
      const previous = rendered[kind];
      const ids = lists[kind].read();
      if (force || ids.length !== previous.length || ids.some((id, i) => id !== previous[i])) renderSaved(kind, ids);
    }
  }

  let seasonTimer;
  function updateSeason() {
    const japanMonth = Number(new Intl.DateTimeFormat("en", { month: "numeric", timeZone: "Asia/Tokyo" }).format(new Date()));
    const active = catalog.items.filter(item => item.seasonalFeature?.months.includes(japanMonth))
      .sort((a, b) => a.seasonalFeature.priority - b.seasonalFeature.priority)[0];
    for (const panel of document.querySelectorAll("[data-season-id]")) panel.hidden = panel.dataset.seasonId !== active?.id;
    const fallback = document.querySelector("[data-season-fallback]");
    if (fallback) fallback.hidden = Boolean(active);
    // Re-evaluate at midnight in Japan if the tab stays open across seasons.
    const day = 24 * 60 * 60 * 1000;
    const untilMidnight = day - ((Date.now() + 9 * 60 * 60 * 1000) % day);
    window.clearTimeout(seasonTimer);
    seasonTimer = window.setTimeout(updateSeason, untilMidnight + 100);
  }

  document.addEventListener("click", event => {
    const control = event.target.closest("a, button");
    if (!control || event.defaultPrevented || event.button !== 0) return;
    if (control.matches('a[href="#catalog"]')) {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      const url = new URL(resultUrl(location.href, {}));
      url.hash = "catalog";
      history[url.href === location.href ? "replaceState" : "pushState"]({ catalogOpen: true }, "", url);
      restore();
      panel.open = false;
      collection.focus({ preventScroll: true });
      collection.scrollIntoView({ block: "start", behavior: "instant" });
    } else if (control.matches("[data-shortcut]")) {
      event.preventDefault();
      fields[control.dataset.shortcut].value = control.dataset.value;
      showResults();
    } else if (control.matches("[data-filter-reset]")) {
      event.preventDefault();
      form.reset();
      control.focus({ preventScroll: true });
    } else if (control.matches("[data-favorite]")) {
      const id = control.dataset.favorite;
      const ids = lists.favorites.read();
      const present = ids.includes(id);
      lists.favorites.write(present ? ids.filter(saved => saved !== id) : [id, ...ids]);
      renderSaved("favorites");
      status.textContent = items.get(id).name + (present ? "をお気に入りから削除しました。" : "をお気に入りに登録しました。");
    } else if (control.matches("[data-remove]")) {
      const { from: kind, remove: id } = control.dataset;
      lists[kind].write(lists[kind].read().filter(saved => saved !== id));
      renderSaved(kind);
      status.textContent = items.get(id).name + "を一覧から削除しました。";
    } else if (control.matches("[data-personal-clear]")) {
      const kind = control.dataset.personalClear;
      lists[kind].write([]);
      renderSaved(kind);
      status.textContent = (kind === "recent" ? "最近使ったアプリ" : "お気に入り") + "を消去しました。";
    }
  });
  document.addEventListener("manabitane:recentchange", () => renderSaved("recent"));
  window.addEventListener("storage", event => {
    if (event.key === null || Object.values(lists).some(list => list.key === event.key)) refreshSaved();
  });
  function resume() {
    refreshSaved();
    filter();
    updateSeason();
  }
  // Anchor to the clicked link: adding a recent app can change the height above it.
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || link.getAttribute("href").startsWith("#")) return;
    const section = ["#catalog", ".recommended", ".updates", "#recent", "#favorites", ".hero"]
      .find(selector => link.closest(selector));
    if (!section) return;
    const position = {
      section,
      archive: document.querySelector(".update-archive")?.open,
      href: link.href,
      top: link.getBoundingClientRect().top,
      y: scrollY,
      panel: panel.open
    };
    history.replaceState({ ...history.state, catalogOpen: expanded, position }, "");
  });
  window.addEventListener("pageshow", event => {
    restore();
    resume();
    const position = history.state?.position;
    if (!position || (!event.persisted && performance.getEntriesByType("navigation")[0]?.type !== "back_forward")) return;
    panel.open = position.panel;
    const archive = document.querySelector(".update-archive");
    if (archive) archive.open = position.archive;
    requestAnimationFrame(() => {
      const links = document.querySelector(position.section)?.querySelectorAll("a") ?? [];
      const link = Array.from(links).find(a => a.href === position.href && a.offsetHeight);
      const top = link ? scrollY + link.getBoundingClientRect().top - position.top : position.y;
      window.scrollTo({ top, behavior: "instant" });
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resume();
  });

  restore();
  refreshSaved(true);
  updateSeason();
  document.documentElement.classList.add("js");
  document.documentElement.classList.remove("catalog-loading");
  initCatalogNav();

  function initCatalogNav() {
    const nav = document.querySelector(".catalog-nav");
    if (!nav) return;
    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    const root = document.documentElement;
    let frame = 0;
    let current = -1;
    let inset = -1;

    function sync() {
      frame = 0;
      const height = getComputedStyle(nav).position === "sticky" ? nav.offsetHeight : 0;
      if (height !== inset) {
        inset = height;
        root.style.setProperty("--catalog-nav-height", height + "px");
      }
      // Use the same reading position as native fragment navigation, just below the bar.
      const readingLine = parseFloat(getComputedStyle(root).scrollPaddingTop) + 1;
      const next = sections.findIndex(section => {
        const bounds = section.getBoundingClientRect();
        if (bounds.top <= readingLine) return readingLine < bounds.bottom;
        // A short list of results can reach the end of the page before its heading reaches the bar.
        return section === collection && bounds.top < root.clientHeight
          && window.scrollY + root.clientHeight >= root.scrollHeight - 1;
      });
      if (next === current) return;
      if (current >= 0) links[current].removeAttribute("aria-current");
      if (next >= 0) links[next].setAttribute("aria-current", "location");
      current = next;
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync);
    }
    sync();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    if ("ResizeObserver" in window) {
      const observer = new ResizeObserver(schedule);
      observer.observe(nav);
      observer.observe(document.getElementById("main"));
    }
  }
})();
