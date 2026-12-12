"""Verify the cinematic parent-facing guide with the actual supplied video assets."""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
ASSETS=ROOT/"guide/nawatobi-card/assets/hero"
for name in ("hero-desktop.mp4","hero-mobile.mp4","poster-desktop.webp","poster-mobile.webp"):
    assert (ASSETS/name).is_file(),f"Missing supplied media: {name}"
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f"http://127.0.0.1:{server.server_port}/guide/nawatobi-card/"
out=ROOT/"nawatobi-hero-qa";out.mkdir(exist_ok=True);results=[]
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True)
        for width,height in [(320,800),(390,844),(768,1024),(1280,900)]:
            with browser.new_context(viewport={"width":width,"height":height},reduced_motion="no-preference") as ctx:
                page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(url,wait_until="load")
                page.evaluate("document.fonts.ready")
                expect(page.locator("#hero-title")).to_be_visible()
                expect(page.locator(".cinema-primary")).to_have_attribute("href","https://manabitane.jp/nawatobi-card/")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
                expect(page.locator(".rope-step")).to_have_count(3)
                assert page.locator("#start").evaluate("el=>Boolean(el.compareDocumentPosition(document.querySelector('#benefits')) & Node.DOCUMENT_POSITION_FOLLOWING)")
                page.wait_for_function("()=>{const v=document.querySelector('[data-rope-video]');return !v.hidden && v.currentTime>0.1 && v.videoWidth>0}")
                expected="hero-mobile.mp4" if width<=760 else "hero-desktop.mp4"
                assert page.locator("[data-rope-video]").evaluate("v=>v.currentSrc").endswith(expected)
                assert page.locator("[data-rope-video]").evaluate("v=>Math.abs(v.duration-12)<0.15 && v.muted && !v.loop")
                assert page.locator(".cinema-copy").evaluate("el=>{const b=el.getBoundingClientRect(); return b.left>=0&&b.right<=innerWidth+1}")
                assert page.locator(".cinema-controls").evaluate("el=>{const a=el.getBoundingClientRect(), b=document.querySelector('.cinema-copy').getBoundingClientRect();return a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right}")
                page.locator(".cinema-stage").screenshot(path=str(out/f"{width}-hero.png"))
                page.locator("[data-rope-motion]").click()
                expect(page.locator("[data-rope-video]")).to_be_hidden()
                expect(page.locator("[data-rope-motion]")).to_have_text("映像を再生")
                page.locator("[data-rope-motion]").click()
                page.wait_for_function("()=>{const v=document.querySelector('[data-rope-video]');return !v.hidden && v.currentTime>0.1}")
                page.locator("[data-rope-motion]").click()
                assert not errors,errors
                results.append({"width":width,"pass":True,"source":expected})
        with browser.new_context(viewport={"width":1280,"height":900}) as ctx:
            page=ctx.new_page();page.goto(url,wait_until="load")
            page.wait_for_function("()=>{const v=document.querySelector('[data-rope-video]');return !v.hidden && v.currentTime>0.1}")
            page.wait_for_function("()=>document.querySelector('[data-rope-video]').hidden",timeout=18000)
            expect(page.locator("[data-rope-motion]")).to_have_text("映像を再生")
            assert page.locator(".cinema-poster").evaluate("img=>img.complete&&img.naturalWidth>0")
            results.append({"mode":"natural-end","pass":True})
        for mode in ("reduced-motion","save-data","no-js","media-error"):
            with browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce" if mode=="reduced-motion" else "no-preference",java_script_enabled=mode!="no-js") as ctx:
                if mode=="save-data":ctx.add_init_script("Object.defineProperty(navigator,'connection',{value:Object.assign(new EventTarget(),{saveData:true}),configurable:true})")
                page=ctx.new_page();req=[]
                page.on("request",lambda x:req.append(x.url) if "/assets/hero/" in x.url and x.url.endswith(".mp4") else None)
                if mode=="media-error":page.route("**/assets/hero/*.mp4",lambda route:route.abort())
                page.goto(url,wait_until="load")
                page.evaluate("document.fonts.ready")
                page.wait_for_function("document.querySelector('.cinema-poster').naturalWidth>0")
                page.wait_for_timeout(900)
                expect(page.locator("[data-rope-video]")).to_be_hidden()
                if mode!="media-error":assert not req
                results.append({"mode":mode,"pass":True})
        browser.close()
finally:server.shutdown()
(out/"report.json").write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding="utf-8")
print("Passed",len(results),"hero checks; physical devices not tested")
