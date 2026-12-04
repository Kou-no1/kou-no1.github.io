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

  // Normalize full-width characters and katakana so both Japanese input modes work.
  function normalize(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, kana =>
      String.fromCharCode(kana.charCodeAt(0) - 0x60)
    );
  }

  const index = new Map(catalog.items.map(item => {
    const gradeNames = item.grades.flatMap(grade => ["小" + grade, "小学" + grade + "年生", grade + "年生"]);
    const searchText = [item.name, item.description, ...item.aliases, ...item.subjects,
      ...item.audiences.map(audience => audience + "向け"), item.gradeLabel, ...gradeNames];
    return [item.id, normalize(searchText.join(" "))];
  }));

  function filter() {
    const subject = fields.subject.value;
    const grade = fields.grade.value;
    const audience = fields.audience.value;
    const words = normalize(fields.q.value).trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const card of cards) {
      const id = card.dataset.materialId;
      const item = items.get(id);
      // With per-subject assignments, a missing assignment means the grade is unspecified.
      const grades = subject && item.subjectGrades ? item.subjectGrades[subject] ?? [] : item.grades;
      const unspecified = grades.length === 0 || (!subject && item.subjectGrades
        && item.subjects.some(name => !item.subjectGrades[name]?.length));
      const gradeMatches = !grade || (grade === "unspecified" ? unspecified : grades.includes(Number(grade)));
      const matches = (!subject || item.subjects.includes(subject))
        && gradeMatches
        && (!audience || item.audiences.includes(audience))
        && words.every(word => index.get(id).includes(word));
      if (!matches && !card.hidden) {
        const demo = card.querySelector(".card-demo video");
        if (demo && !demo.paused) demo.pause();
      }
      card.hidden = !matches;
      if (matches) visible++;
    }
    count.textContent = visible + "件の教材";
    emptyResult.hidden = visible !== 0;
    for (const shortcut of document.querySelectorAll("[data-shortcut]")) {
      shortcut.setAttribute("aria-pressed", String(fields[shortcut.dataset.shortcut].value === shortcut.dataset.value));
    }
  }

  // Some controls belong to the form through the form attribute and live outside it.
  function filterOnInput(event) {
    if (event.target.form === form && !event.isComposing) filter();
  }
  document.addEventListener("input", filterOnInput);
  document.addEventListener("change", filterOnInput);
  document.addEventListener("compositionend", filterOnInput);
  form.addEventListener("submit", event => {
    event.preventDefault();
    filter();
    collection.focus();
  });
  form.addEventListener("reset", () => {
    // The reset event fires before controls regain their initial values.
    queueMicrotask(filter);
  });

  const keys = {
    recent: "manabitane.portal.v1.recent",
    favorites: "manabitane.portal.v1.favorites"
  };
  const collections = Object.keys(keys);
  const memory = { recent: [], favorites: [] };
  const pendingWrite = new Set();
  const recentLimit = 8;

  function storageNotice() {
    const note = document.querySelector("[data-storage-notice]");
    note.hidden = false;
    note.textContent = "このブラウザでは端末への保存ができません。このページを開いている間は利用できます。";
  }

  function readSaved(kind) {
    if (pendingWrite.has(kind)) return memory[kind];
    let raw;
    try {
      raw = window.localStorage.getItem(keys[kind]);
    } catch {
      storageNotice();
      return memory[kind];
    }
    let list;
    try {
      list = JSON.parse(raw);
    } catch {
      list = [];
    }
    const ids = Array.isArray(list) ? [...new Set(list.filter(id => items.has(id)))] : [];
    return kind === "recent" ? ids.slice(0, recentLimit) : ids;
  }

  function save(kind, ids) {
    memory[kind] = ids;
    try {
      if (ids.length) window.localStorage.setItem(keys[kind], JSON.stringify(ids));
      else window.localStorage.removeItem(keys[kind]);
      pendingWrite.delete(kind);
    } catch {
      pendingWrite.add(kind);
      storageNotice();
    }
  }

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

  function renderSaved(kind) {
    const ids = memory[kind];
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
    for (const kind of collections) {
      const previous = memory[kind];
      const ids = readSaved(kind);
      memory[kind] = ids;
      if (force || ids.length !== previous.length || ids.some((id, i) => id !== previous[i])) renderSaved(kind);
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

  function recordLaunch(link) {
    const id = link.dataset.launch;
    if (!items.has(id)) return;
    const ids = readSaved("recent").filter(previous => previous !== id);
    save("recent", [id, ...ids].slice(0, recentLimit));
    // Keep the native link in the document until its default navigation has run.
    window.setTimeout(() => renderSaved("recent"), 0);
  }

  document.addEventListener("click", event => {
    const control = event.target.closest("a, button");
    if (!control || event.defaultPrevented || event.button !== 0) return;
    if (control.matches("a[data-launch]")) {
      recordLaunch(control);
    } else if (control.matches("[data-shortcut]")) {
      event.preventDefault();
      fields[control.dataset.shortcut].value = control.dataset.value;
      filter();
      collection.focus();
    } else if (control.matches("[data-filter-reset]")) {
      event.preventDefault();
      form.reset();
      control.focus({ preventScroll: true });
    } else if (control.matches("[data-favorite]")) {
      const id = control.dataset.favorite;
      const ids = readSaved("favorites");
      const present = ids.includes(id);
      save("favorites", present ? ids.filter(saved => saved !== id) : [id, ...ids]);
      renderSaved("favorites");
      status.textContent = items.get(id).name + (present ? "をお気に入りから削除しました。" : "をお気に入りに登録しました。");
    } else if (control.matches("[data-remove]")) {
      const { from: kind, remove: id } = control.dataset;
      save(kind, readSaved(kind).filter(saved => saved !== id));
      renderSaved(kind);
      status.textContent = items.get(id).name + "を一覧から削除しました。";
    } else if (control.matches("[data-personal-clear]")) {
      const kind = control.dataset.personalClear;
      save(kind, []);
      renderSaved(kind);
      status.textContent = (kind === "recent" ? "最近使ったアプリ" : "お気に入り") + "を消去しました。";
    }
  });
  document.addEventListener("auxclick", event => {
    const link = event.target.closest("a[data-launch]");
    if (link && !event.defaultPrevented && event.button === 1) recordLaunch(link);
  });
  window.addEventListener("storage", event => {
    if (event.key === null || Object.values(keys).includes(event.key)) refreshSaved();
  });
  function resume() {
    refreshSaved();
    filter();
    updateSeason();
  }
  window.addEventListener("pageshow", resume);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") resume();
  });

  filter();
  refreshSaved(true);
  updateSeason();
  document.documentElement.classList.add("js");
})();
