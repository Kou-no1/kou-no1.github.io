"""Local staging playback test (desktop and simulated mobile widths; no physical device)."""
import contextlib
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]
IDS=["denki-no-hoshi","uchu-scale","kazu-no-scale"]
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT)))
thread=threading.Thread(target=server.serve_forever,daemon=True)
thread.start()
base=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True)
        for w,h in [(390,844),(768,1024),(1280,900)]:
            with browser.new_context(viewport={"width":w,"height":h}, service_workers="block") as context:
                page=context.new_page()
                page.goto(base+"/")
                for app in IDS:
                    expect(page.locator('[data-material-id="'+app+'"] video')).to_have_attribute("src","/portal/assets/demos/"+app+".mp4")
                for app in IDS:
                    page.goto(base+"/guide/"+app+"/")
                    video=page.locator("video")
                    expect(video).to_be_visible()
                    video.scroll_into_view_if_needed()
                    assert video.evaluate("v=>v.getBoundingClientRect().width <= window.innerWidth"),app
                    video.evaluate("v=>{v.preload='auto';v.load()}")
                    page.wait_for_function("document.querySelector('video').readyState>=2",timeout=20000)
                    assert video.evaluate("v=>v.videoWidth===1280&&v.videoHeight===720&&v.duration>=30&&v.duration<=45")
                    video.evaluate("v=>{v.muted=true;return v.play()}")
                    page.wait_for_function("document.querySelector('video').currentTime>0.2",timeout=15000)
                    video.evaluate("v=>v.pause()")
                    print(f"PASS {app} viewport {w}x{h}")
        browser.close()
finally:
    server.shutdown()
