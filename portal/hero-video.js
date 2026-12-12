(() => {
  const video = document.querySelector("video[data-hero-video]");
  const stopButton = document.querySelector("[data-hero-stop]");
  const motion = matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const connection = navigator.connection;
  const allowed = () => motion.matches && !connection?.saveData;
  if (!video || !stopButton || !allowed() || !("IntersectionObserver" in window)) return;

  let started = false;
  let finished = false;
  let inView = false;

  // The poster is always present, including without JavaScript or video support.
  // Stop permanently for this page visit, leaving the approved Earth still.
  function finish() {
    if (finished) return;
    finished = true;
    observer.disconnect();
    video.hidden = true;
    stopButton.hidden = true;
    video.pause();
    video.removeAttribute("src");
    video.load();
    document.removeEventListener("visibilitychange", visibilityChanged);
    motion.removeEventListener?.("change", preferencesChanged);
    connection?.removeEventListener?.("change", preferencesChanged);
  }

  function start() {
    if (started || finished || !inView || document.hidden) return;
    if (!allowed()) return finish();
    started = true;
    video.muted = true;
    video.loop = false;
    // No media request is made before this point; use just one rendition.
    video.src = matchMedia("(max-width: 680px)").matches
      ? video.dataset.mobileSrc
      : video.dataset.desktopSrc;
    video.hidden = false;
    const playing = video.play();
    playing?.catch(finish);
  }

  function visibilityChanged() {
    if (document.hidden && started) finish();
    else start();
  }

  function preferencesChanged() {
    if (!allowed()) finish();
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView && started) finish();
    else start();
  });

  video.addEventListener("playing", () => {
    if (!finished) stopButton.hidden = false;
  }, { once: true });
  video.addEventListener("ended", finish, { once: true });
  video.addEventListener("error", finish, { once: true });
  stopButton.addEventListener("click", finish, { once: true });
  document.addEventListener("visibilitychange", visibilityChanged);
  motion.addEventListener?.("change", preferencesChanged);
  connection?.addEventListener?.("change", preferencesChanged);
  observer.observe(video.parentElement);
})();
