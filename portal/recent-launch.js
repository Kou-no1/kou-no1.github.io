(() => {
  "use strict";

  // The student directory shows only part of the catalog. Keep saved IDs for other audiences.
  let catalog;
  function accepts(id) {
    return catalog ? catalog.has(id) : typeof id === "string" && id.trim().length > 0;
  }

  function storageNotice() {
    const note = document.querySelector("[data-storage-notice]");
    if (!note) return;
    note.hidden = false;
    note.textContent = "このブラウザでは端末への保存ができません。このページを開いている間は利用できます。";
  }

  function savedList(key, limit = Infinity) {
    let memory = [];
    let pendingWrite = false;

    function read() {
      if (pendingWrite) return memory;
      let raw;
      try {
        raw = window.localStorage.getItem(key);
      } catch {
        storageNotice();
        return memory;
      }
      let list;
      try {
        list = JSON.parse(raw);
      } catch {
        list = [];
      }
      memory = Array.isArray(list) ? [...new Set(list.filter(accepts))].slice(0, limit) : [];
      return memory;
    }

    function write(ids) {
      memory = ids.slice(0, limit);
      try {
        if (memory.length) window.localStorage.setItem(key, JSON.stringify(memory));
        else window.localStorage.removeItem(key);
        pendingWrite = false;
      } catch {
        pendingWrite = true;
        storageNotice();
      }
    }

    return { key, read, write };
  }

  const lists = {
    recent: savedList("manabitane.portal.v1.recent", 8),
    favorites: savedList("manabitane.portal.v1.favorites")
  };
  window.manabitaneSaved = { lists, restrictToCatalog(items) { catalog = items; } };

  function recordLaunch(event) {
    if (event.defaultPrevented || event.button !== (event.type === "auxclick" ? 1 : 0)) return;
    const link = event.target.closest("a[href][data-launch]");
    if (!link || !accepts(link.dataset.launch)) return;
    const id = link.dataset.launch;
    lists.recent.write([id, ...lists.recent.read().filter(saved => saved !== id)]);
    // Rebuilding recent links during the event could interrupt their native navigation.
    window.setTimeout(() => document.dispatchEvent(new Event("manabitane:recentchange")), 0);
  }

  document.addEventListener("click", recordLaunch);
  document.addEventListener("auxclick", recordLaunch);
})();
