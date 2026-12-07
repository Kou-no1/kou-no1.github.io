(() => {
  const picture = document.querySelector("picture[data-turn-src]");
  const media = "screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)";
  if (!picture || !matchMedia(media).matches || navigator.connection?.saveData) return;

  const image = picture.querySelector("img");
  if (!image || !("IntersectionObserver" in window)) return;
  let inView = false;
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    startWhenVisible();
  });

  function startWhenVisible() {
    if (!inView || document.hidden) return;
    observer.disconnect();
    document.removeEventListener("visibilitychange", startWhenVisible);
    if (navigator.connection?.saveData || !matchMedia(media).matches) return;

    // The WebP plays once. <picture> restores the still if motion settings change.
    const source = document.createElement("source");
    source.type = "image/webp";
    source.media = media;
    source.srcset = picture.dataset.turnSrc;
    image.addEventListener("error", () => source.remove(), { once: true });
    image.before(source);
  }

  observer.observe(picture);
  document.addEventListener("visibilitychange", startWhenVisible);
})();
