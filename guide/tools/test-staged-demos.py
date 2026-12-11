"""Local staging playback test (desktop and simulated mobile widths; no physical device)."""
import contextlib
import functools
import http.server
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[2]
IDS=["keisan-flash","kazu-no-tane","junbi-no-tane"]
import re
class MediaHandler(http.server.SimpleHTTPRequestHandler):
    # Emulate the byte-range semantics of static hosting for the MP4 player.
    def send_head(self):
        self.remaining = None
        path=Path(self.translate_path(self.path))
        if path.suffix.lower() != ".mp4" or not path.is_file():
            return super().send_head()
        total=path.stat().st_size
        header=self.headers.get("Range")
        start,end=0,total-1
        if header:
            m=re.fullmatch(r"bytes=(\d*)-(\d*)",header)
            if not m or not any(m.groups()):
                self.send_error(416)
                return None
            if m[1]:
                start=int(m[1])
                end=min(total-1,int(m[2])) if m[2] else total-1
            else:
                start=max(0,total-int(m[2]))
            if start>end or start>=total:
                self.send_response(416)
                self.send_header("Content-Range",f"bytes */{total}")
                self.end_headers()
                return None
        file=path.open("rb")
        file.seek(start)
        self.remaining=end-start+1
        self.send_response(206 if header else 200)
        self.send_header("Content-Type","video/mp4")
        self.send_header("Accept-Ranges","bytes")
        self.send_header("Content-Length",str(self.remaining))
        if header:
            self.send_header("Content-Range",f"bytes {start}-{end}/{total}")
        self.end_headers()
        return file
    def copyfile(self,source,out):
        if self.remaining is None:
            return super().copyfile(source,out)
        while self.remaining:
            chunk=source.read(min(65536,self.remaining))
            if not chunk:
                break
            out.write(chunk)
            self.remaining-=len(chunk)
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(MediaHandler,directory=str(ROOT)))
thread=threading.Thread(target=server.serve_forever,daemon=True)
thread.start()
base=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True)
        for w,h in [(390,844),(768,1024),(1280,900)]:
            with browser.new_context(viewport={"width":w,"height":h}, service_workers="block") as context:
                page=context.new_page()
                page.goto(base+"/")
                for app in IDS:
                    expect(page.locator('[data-material-id="'+app+'"] video')).to_have_attribute("src","/portal/assets/demos/"+app+".mp4")
                for app in IDS:
                    if app=="junbi-no-tane":
                        # Its existing full guide is hosted on the app's own repo; test official card.
                        page.goto(base+"/guide/")
                        expect(page.locator('a[href="/portal/assets/demos/junbi-no-tane.mp4"]')).to_be_visible()
                        page.goto(base+"/")
                        video=page.locator('[data-material-id="'+app+'"] video')
                    else:
                        page.goto(base+"/guide/"+app+"/")
                        video=page.locator("video")
                    expect(video).to_be_visible()
                    video.scroll_into_view_if_needed()
                    assert video.evaluate("v=>v.getBoundingClientRect().width <= window.innerWidth"),app
                    video.evaluate("v=>{v.preload='auto';v.load()}")
                    video.evaluate("v=>new Promise((resolve,reject)=>{if(v.readyState>=2)resolve();else if(v.error)reject(Error(v.error.message));else{v.addEventListener('loadeddata',()=>resolve(),{once:true});v.addEventListener('error',()=>reject(Error(v.error?.message)),{once:true});setTimeout(()=>reject(Error('video readiness timeout')),20000)}})")
                    diagnostic=video.evaluate("v=>({ready:v.readyState,error:v.error?.message,code:v.error?.code,canPlay:v.canPlayType('video/mp4; codecs=avc1.42001E'),duration:v.duration})")
                    assert diagnostic["ready"]>=2 and not diagnostic["error"],diagnostic
                    assert video.evaluate("v=>v.videoWidth===1280&&v.videoHeight===720&&v.duration>=30&&v.duration<=45")
                    video.evaluate("v=>{v.muted=true;return v.play()}")
                    video.evaluate("v=>new Promise((resolve,reject)=>{const i=setInterval(()=>{if(v.currentTime>0.2){clearInterval(i);resolve()}},100);setTimeout(()=>{clearInterval(i);reject(Error('playback timeout'))},15000)})")
                    video.evaluate("v=>v.pause()")
                    print(f"PASS {app} viewport {w}x{h}")
        browser.close()
finally:
    server.shutdown()
