"""Exercise the homepage's real H.264 hero in the Actions runner's Chrome."""

import functools
import json
import shutil
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "hero-qa-output"
VIDEO = "video[data-hero-video]"
POSTER = ".dewdrop-photo img"
TRACK_EVENTS = """
window.heroEvents = {playing: 0, ended: 0, errors: 0};
for (const type of ['playing', 'ended', 'error']) {
  document.addEventListener(type, event => {
    if (!event.target.matches?.('video[data-hero-video]')) return;
    const key = type === 'error' ? 'errors' : type;
    window.heroEvents[key]++;
    if (type === 'ended') {
      window.heroEvents.endedTime = event.target.currentTime;
      window.heroEvents.duration = event.target.duration;
    }
  }, true);
}
"""
SAVE_DATA = """
Object.defineProperty(navigator, 'connection', {
  configurable: true, value: Object.assign(new EventTarget(), {saveData: true})
});
"""
REJECT_AUTOPLAY = """
const originalPlay = HTMLMediaElement.prototype.play;
window.heroPlayRejected = 0;
HTMLMediaElement.prototype.play = function () {
  if (!this.matches('video[data-hero-video]')) return originalPlay.call(this);
  window.heroPlayRejected++;
  return Promise.reject(new DOMException('Blocked for fallback test', 'NotAllowedError'));
};
"""


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args):
        pass


def check(condition, description):
    if not condition:
        raise AssertionError(description)


def still_visible(page):
    page.wait_for_function("""() => {
      const v = document.querySelector('video[data-hero-video]');
      const p = document.querySelector('.dewdrop-photo img');
      return v.hidden && !v.hasAttribute('src') && p.complete && p.naturalWidth > 0;
    }""")
    check(page.locator('[data-hero-stop]').is_hidden(), "Stop control remains visible")


def scroll_without_replay(page, requests):
    before = len(requests)
    page.evaluate("scrollTo(0, document.body.scrollHeight)")
    page.wait_for_timeout(200)
    page.evaluate("scrollTo(0, 0)")
    page.wait_for_timeout(300)
    still_visible(page)
    check(len(requests) == before, "Returning to the hero requested another video")


def run_case(browser, base_url, name, width=390, mode="viewport"):
    settings = {"viewport": {"width": width, "height": 900}, "device_scale_factor": 1}
    if mode == "reduced-motion":
        settings["reduced_motion"] = "reduce"
    if mode == "forced-colors":
        settings["forced_colors"] = "active"
    if mode == "no-js":
        settings["java_script_enabled"] = False
    context = browser.new_context(**settings)
    page = context.new_page()
    page.set_default_timeout(10000)
    requests, errors = [], []
    page.on("request", lambda request: requests.append(request.url)
            if "manabitane-cinematic-hero" in request.url and ".mp4" in request.url else None)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(TRACK_EVENTS)
    if mode == "save-data":
        page.add_init_script(SAVE_DATA)
    if mode == "autoplay-rejected":
        page.add_init_script(REJECT_AUTOPLAY)
    if mode == "media-error":
        page.route("**/manabitane-cinematic-hero*.mp4", lambda route: route.abort())
    result = {"case": name, "width": width, "mode": mode}
    try:
        page.goto(base_url, wait_until="load")
        page.wait_for_function("document.querySelector('.dewdrop-photo img').naturalWidth > 0")
        check(page.evaluate("document.documentElement.scrollWidth <= innerWidth"), "Horizontal overflow")
        if mode in {"reduced-motion", "forced-colors", "no-js", "save-data"}:
            page.wait_for_timeout(500)
            still_visible(page)
            check(not requests, "Static mode downloaded an MP4")
        elif mode in {"autoplay-rejected", "media-error"}:
            proof = "window.heroPlayRejected === 1" if mode == "autoplay-rejected" else "window.heroEvents.errors > 0"
            page.wait_for_function(proof)
            still_visible(page)
            if mode == "media-error":
                check(bool(requests), "Media error did not exercise an actual video request")
        else:
            page.wait_for_function("""() => {
              const v = document.querySelector('video[data-hero-video]');
              return !v.hidden && !v.paused && v.currentTime > 0.1;
            }""")
            check(page.get_by_role("button", name="動きを止める").is_visible(), "Missing stop control")
            check(page.evaluate("""() => {
              const control = document.querySelector('[data-hero-stop]').getBoundingClientRect();
              const hero = document.querySelector('.lead-composition').getBoundingClientRect();
              const search = document.querySelector('#material-search').getBoundingClientRect();
              if (control.width < 44 || control.height < 44 ||
                  control.top < hero.bottom + 8 || control.bottom > search.top - 8) return false;
              return [...document.querySelectorAll('.lead-copy .label, .lead-copy h1')].every(element => {
                const range = document.createRange();
                range.selectNodeContents(element);
                return [...range.getClientRects()].every(text =>
                  text.width === 0 || text.height === 0 || text.right <= control.left ||
                  text.left >= control.right || text.bottom <= control.top || text.top >= control.bottom);
              });
            }"""), "Check stop control size, spacing and hero text overlap")
            expected = "manabitane-cinematic-hero-mobile.mp4" if width <= 680 else "manabitane-cinematic-hero.mp4"
            source = page.locator(VIDEO).evaluate("video => video.currentSrc")
            check(source.endswith(expected), f"Wrong video rendition: {source}")
            check(all(url.endswith(expected) for url in requests), "Downloaded both video renditions")
            result["source"] = source
            page.screenshot(path=str(OUTPUT / f"{name}-playing.png"))
            page.locator(".lead-composition").screenshot(path=str(OUTPUT / f"{name}-hero.png"))
            if mode == "natural-end":
                page.wait_for_function("window.heroEvents.ended === 1", timeout=30000)
                result["events"] = page.evaluate("window.heroEvents")
                check(result["events"]["endedTime"] >= 9.8, "Playback ended before the complete 10-second clip")
            elif mode == "preference-change":
                page.emulate_media(reduced_motion="reduce")
            else:
                page.get_by_role("button", name="動きを止める").click()
            still_visible(page)
            if mode == "preference-change":
                page.emulate_media(reduced_motion="no-preference")
            scroll_without_replay(page, requests)
            if mode in {"viewport", "natural-end"}:
                page.locator("#query").fill("九九")
                page.locator('#material-search button[type="submit"]').click()
                page.wait_for_timeout(200)
                titles = page.locator("#catalog-list .material-card:visible h3").all_inner_texts()
                check("けいさんのほし" in titles, f"Search did not find the expected app: {titles}")
                result["searchResults"] = titles
                page.evaluate("scrollTo(0, 0)")
        check(not errors, f"JavaScript errors: {errors}")
        result["status"] = "passed"
    except Exception as error:
        result.update(status="failed", error=str(error))
    finally:
        result.update(videoRequests=requests, pageErrors=errors)
        page.screenshot(path=str(OUTPUT / f"{name}-final.png"))
        context.close()
    return result


def main():
    OUTPUT.mkdir(exist_ok=True)
    reports = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(QuietHandler, directory=str(ROOT)))
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        chrome = shutil.which("google-chrome")
        if not chrome:
            raise RuntimeError("The QA runner must provide google-chrome; no browser download is performed")
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=chrome, headless=True, args=["--no-sandbox"])
            base_url = f"http://127.0.0.1:{server.server_port}/"
            cases = [(f"viewport-{w}", w, "natural-end" if w == 1280 else "viewport") for w in (320, 390, 680, 1280)]
            cases += [(mode, 390, mode) for mode in ("reduced-motion", "save-data", "forced-colors", "no-js", "media-error", "autoplay-rejected", "preference-change")]
            for name, width, mode in cases:
                report = run_case(browser, base_url, name, width, mode)
                reports.append(report)
                print(json.dumps(report, ensure_ascii=False), flush=True)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=5)
        (OUTPUT / "report.json").write_text(json.dumps(reports, ensure_ascii=False, indent=2) + "\n")
    check(len(reports) == 11 and all(item["status"] == "passed" for item in reports), "Hero QA failed; see hero-qa-output/report.json")


if __name__ == "__main__":
    main()
