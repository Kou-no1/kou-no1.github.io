(() => {
  "use strict";
  function setupHero() {
    const video = document.querySelector("#hero-video");
    const button = document.querySelector(".hero-motion");
    if (!video || !button || !("IntersectionObserver" in window)) return;

    const mobile = matchMedia(document.querySelector(".hero-art source").media);
    const motion = matchMedia("screen and (prefers-reduced-motion: no-preference)");
    const forcedColors = matchMedia("(forced-colors: active)");
    const connection = navigator.connection;
    const format = video.canPlayType('video/webm; codecs="vp9"') ? "webm" : "mp4";
    const icon = button.querySelector("use");
    let visible = false;
    let pausedByUser = false;
    let failed = false;

    function showControl(paused) {
      const label = paused ? "背景動画を再生" : "背景動画を一時停止";
      button.title = label;
      button.setAttribute("aria-label", label);
      icon.setAttribute("href", paused ? "#guide-icon-play" : "#guide-icon-pause");
      button.hidden = false;
    }

    // Leave the responsive picture in place until a real frame is playing.
    function showPoster() {
      button.hidden = true;
      video.classList.remove("ready");
      if (video.hasAttribute("src")) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
    }

    async function syncPlayback() {
      if (!motion.matches || forcedColors.matches || connection?.saveData || failed) {
        showPoster();
        return;
      }
      if (!visible || document.hidden || pausedByUser) {
        video.pause();
        if (pausedByUser) showControl(true);
        return;
      }
      if (!video.hasAttribute("src")) {
        video.muted = true;
        video.src = `assets/hero/hero-${mobile.matches ? "mobile" : "desktop"}.${format}`;
      }
      try {
        await video.play();
      } catch (error) {
        if (error.name === "AbortError") return;
        if (error.name === "NotAllowedError") {
          pausedByUser = true;
          showControl(true);
        } else {
          failed = true;
          showPoster();
        }
      }
    }

    video.addEventListener("playing", () => {
      video.classList.add("ready");
      showControl(false);
    });
    video.addEventListener("error", () => {
      if (!video.hasAttribute("src")) return;
      failed = true;
      showPoster();
    });
    button.addEventListener("click", () => {
      pausedByUser = !pausedByUser;
      syncPlayback();
    });
    mobile.addEventListener?.("change", () => {
      failed = false;
      showPoster();
      syncPlayback();
    });
    motion.addEventListener?.("change", syncPlayback);
    forcedColors.addEventListener?.("change", syncPlayback);
    connection?.addEventListener?.("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }).observe(video.parentElement);
  }
  setupHero();

  const imageDialog = document.querySelector("#image-dialog");
  let opener = null;
  function openDialog(dialog, trigger) {
    opener = trigger;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  {
    const dialog = imageDialog;
    dialog.addEventListener("close", () => opener?.focus());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
        dialog.close();
    });
    for (const button of dialog.querySelectorAll("[data-close]"))
      button.addEventListener("click", () => dialog.close());
  }
  for (const trigger of document.querySelectorAll("[data-image]")) {
    trigger.addEventListener("click", () => {
      document.querySelector("#expanded-image").src = trigger.dataset.image;
      document.querySelector("#expanded-image").alt = trigger.dataset.alt;
      document.querySelector("#expanded-caption").textContent =
        trigger.dataset.alt;
      openDialog(imageDialog, trigger);
    });
  }
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  function selectTab(tab, focus = false) {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden =
        !selected;
    }
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (event) => {
      let target;
      if (event.key === "ArrowRight") target = tabs[(index + 1) % tabs.length];
      if (event.key === "ArrowLeft")
        target = tabs[(index + tabs.length - 1) % tabs.length];
      if (event.key === "Home") target = tabs[0];
      if (event.key === "End") target = tabs.at(-1);
      if (target) {
        event.preventDefault();
        selectTab(target, true);
      }
    });
  });
})();
