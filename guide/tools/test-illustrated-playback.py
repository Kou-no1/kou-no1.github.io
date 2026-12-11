"""Check actual video decoding, poster loading and stills in desktop Chrome viewports."""
import json,functools,http.server,threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
DATA=json.loads((ROOT/"guide/_illustrated-steps.json").read_text(encoding="utf-8"))["items"]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
rows=[]
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="chrome",headless=True)
        for width,height in [(390,844),(768,1024),(1280,900)]:
            with browser.new_context(viewport={"width":width,"height":height}) as ctx:
                page=ctx.new_page()
                for id,data in DATA.items():
                    response=page.goto(base+"/guide/"+id+"/",wait_until="domcontentloaded")
                    assert response.ok,id
                    video=page.locator('video[src="'+data["newDemo"]["src"]+'"]')
                    expect(video).to_have_attribute("src",data["newDemo"]["src"])
                    video.scroll_into_view_if_needed()
                    info=video.evaluate("""async v=>{
                        v.muted=true;
                        await v.play();
                        await new Promise(r=>setTimeout(r,350));
                        const result={width:v.videoWidth,height:v.videoHeight,time:v.currentTime,duration:v.duration,error:v.error?.message||null};
                        v.pause();
                        return result;
                    }""")
                    assert info["width"]==1280 and info["height"]==720 and info["time"]>0 and not info["error"],(id,info)
                    assert abs(info["duration"]-data["duration"])<.25
                    assert page.evaluate("(url)=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth>0);i.onerror=()=>r(false);i.src=url;})",data["newDemo"]["poster"]),id
                    rows.append({"id":id,"width":width,"height":height,"pass":True,**info})
        browser.close()
finally:server.shutdown()
out=ROOT/"release-qa";out.mkdir(exist_ok=True)
(out/"playback.json").write_text(json.dumps({"passed":len(rows),"checks":rows,"physical_devices":"not tested"},ensure_ascii=False,indent=2),encoding="utf-8")
assert len(rows)==len(DATA)*3
print("Playback passed",len(rows))
