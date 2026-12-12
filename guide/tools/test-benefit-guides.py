"""Check the benefit-led guide content and actual rendered layout at representative widths."""
import argparse
import functools
import http.server
import json
import threading
from pathlib import Path
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[2]
CAT=json.loads((ROOT/"portal/_catalog.json").read_text(encoding="utf-8"))
BEN=json.loads((ROOT/"guide/_benefits.json").read_text(encoding="utf-8"))["items"]
WORKS=[i for i in CAT["items"] if i["status"]=="published" and i["review"]=="eligible"]
ILLUSTRATED=json.loads((ROOT/"guide/_illustrated-steps.json").read_text(encoding="utf-8"))["items"]
SAMPLE={"dokkai-tanteidan","taiiku-navi","math-portal","genso-no-hoshi","inochi-no-chizu","keisan-no-hoshi","nawatobi-card","todofuken","katachi-no-hoshi","junbi-no-tane","teacherchi","denki-no-hoshi","manabi-no-mebae","ruby-transparent-generator"}
WIDTHS=[(320,720),(390,844),(768,1024),(1280,900)]

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--out",type=Path,required=True)
    args=parser.parse_args()
    out=args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    errors=[]
    records=[]
    assert len(BEN)==len(WORKS) and set(BEN)=={i["id"] for i in WORKS}
    server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(QuietHandler,directory=str(ROOT)))
    t=threading.Thread(target=server.serve_forever,daemon=True)
    t.start()
    base=f"http://127.0.0.1:{server.server_port}"
    try:
        with sync_playwright() as p:
            browser=p.chromium.launch(channel="chrome",headless=True)
            for width,height in WIDTHS:
                with browser.new_context(viewport={"width":width,"height":height},reduced_motion="reduce",service_workers="block") as ctx:
                    ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base+"/") else route.abort())
                    page=ctx.new_page()
                    page.set_default_timeout(7000)
                    response=page.goto(base+"/guide/#all-guides",wait_until="domcontentloaded")
                    assert response.ok
                    expect(page.locator(".guide-directory-card")).to_have_count(len(WORKS))
                    expect(page.locator(".guide-directory-card .benefit-directory-headline")).to_have_count(len(WORKS))
                    for item in WORKS:
                        card=page.locator(".guide-directory-card").filter(has=page.locator(f'a[href="{item["guideUrl"]}"]'))
                        expect(card).to_have_count(1)
                        expect(card.locator(".benefit-directory-headline")).to_have_text(BEN[item["id"]]["headline"])
                        if item.get("demo"):
                            expect(card.locator(f'a[href="{item["demo"]["src"]}"]')).to_have_count(1)
                        else:
                            expect(card.locator(".guide-preparing")).to_have_text("動画準備中")
                    if width in (390,1280):
                        page.locator(".guide-directory-card").first.scroll_into_view_if_needed()
                        page.screenshot(path=str(out/f"directory-{width}.png"))
                    for i in WORKS:
                        id=i["id"]
                        b=BEN[id]
                        url=urlsplit(i["guideUrl"])
                        result={"id":id,"width":width,"height":height,"pass":False}
                        try:
                            assert url.scheme=="https" and url.netloc=="manabitane.jp"
                            response=page.goto(base+url.path,wait_until="domcontentloaded",timeout=25000)
                            assert response.ok,f"HTTP {response.status}"
                            expect(page.locator("#benefits")).to_have_count(1)
                            expect(page.locator("#benefit-title")).to_have_text(b["headline"])
                            expect(page.locator("#benefits .benefit-pain")).to_contain_text(b["pain"])
                            expect(page.locator("#benefits .benefit-value")).to_have_count(3)
                            expect(page.locator("#benefits .benefit-scene")).to_have_count(len(b["scenes"]))
                            expect(page.locator("#benefits .benefit-outcome")).to_contain_text(b["outcome"])
                            for index,(title,body) in enumerate(b["values"]):
                                value=page.locator(".benefit-value").nth(index)
                                expect(value.locator("h3")).to_have_text(title)
                                expect(value.locator("p")).to_have_text(body)
                            cta=page.locator("#benefits .benefit-cta")
                            expect(cta).to_have_attribute("href",i["appUrl"])
                            expect(cta).to_contain_text(b["cta"])
                            expect(cta).to_be_visible()
                            box=cta.bounding_box()
                            assert box and box["height"]>=47 and box["width"]>=47,box
                            # App/guide URLs are unchanged except for the five reviewed local guide wrappers.
                            if i.get("demo"):
                                video=page.locator('video[src="'+i["demo"]["src"]+'"]')
                                expect(video).to_have_count(1)
                                expect(video).to_have_attribute("poster",i["demo"]["poster"])
                                expect(video).to_be_visible()
                            else:
                                expect(page.locator("#demo video")).to_have_count(0)
                                expect(page.locator("#demo")).to_contain_text("操作動画は準備中")
                            # Preserve existing custom hero; new generated hero communicates outcome and action.
                            if id not in {"nawatobi-card","keisan-no-hoshi","todofuken"}:
                                expect(page.locator(".guide-benefit-headline")).to_have_text(b["headline"])
                                expect(page.locator(".guide-hero .action")).to_have_text(b["cta"])
                                expect(page.locator(".guide-steps li")).to_have_count(3)
                                expect(page.locator("#how-to .guide-step-copy strong")).to_have_count(3)
                                pictures=page.locator("#how-to .guide-step-picture img")
                                expect(pictures).to_have_count(3 if id in ILLUSTRATED else 0)
                                if id in ILLUSTRATED:
                                    for index in range(3):
                                        picture=pictures.nth(index)
                                        picture.scroll_into_view_if_needed()
                                        expect(picture).to_have_attribute("alt",ILLUSTRATED[id]["steps"][index]["alt"])
                                        expect(picture).to_have_attribute("src",ILLUSTRATED[id]["steps"][index]["path"])
                                        page.wait_for_function("(img)=>img.complete && img.naturalWidth===Number(img.getAttribute(\"width\")) && img.naturalHeight===Number(img.getAttribute(\"height\"))",arg=picture.element_handle())
                                        assert picture.evaluate("el=>{const r=el.getBoundingClientRect(); return r.left>=0 && r.right<=innerWidth+1 && r.width>0}")
                                    if width in (390,1280):
                                        page.locator("#how-to").screenshot(path=str(out/f"{id}-{width}-illustrated.png"),animations="disabled")

                                expect(page.locator("#how-to a[href='#demo']")).to_be_visible()
                                expect(page.locator("#how-to .action")).to_have_attribute("href",i["appUrl"])
                                assert page.locator("#how-to").evaluate("el=>Boolean(el.compareDocumentPosition(document.querySelector('#demo')) & Node.DOCUMENT_POSITION_FOLLOWING)")
                                assert page.locator("#demo").evaluate("el=>Boolean(el.compareDocumentPosition(document.querySelector('#benefits')) & Node.DOCUMENT_POSITION_FOLLOWING)")
                                assert page.locator("#how-to").evaluate("el=>el.scrollWidth <= el.clientWidth + 2")
                                if id in SAMPLE and width in (390,1280):
                                    page.locator("#how-to").screenshot(path=str(out/f"{id}-{width}-first-use.png"),animations="disabled")

                            page.evaluate("document.fonts.ready")
                            bounds=page.locator("#benefits").evaluate("""el=>{
                              const root=el.getBoundingClientRect(), bad=[];
                              for(const n of el.querySelectorAll('h2,h3,p,a,.benefit-value,.benefit-scene,.benefit-outcome,video')){
                                const r=n.getBoundingClientRect();
                                if(r.width>0&&(r.left<root.left-1||r.right>root.right+1||n.scrollWidth>n.clientWidth+2))bad.push([n.className||n.tagName,Math.round(r.width),n.scrollWidth,n.clientWidth]);
                              }
                              return {left:root.left,right:root.right,width:innerWidth,bad,documentWidth:document.documentElement.scrollWidth};
                            }""")
                            assert bounds["left"]>=-1 and bounds["right"]<=width+1 and not bounds["bad"],bounds
                            # Existing special pages may have layout outside the new section; record separately.
                            result["documentOverflow"]=bounds["documentWidth"]>width+2
                            if id not in {"nawatobi-card","keisan-no-hoshi","todofuken"}:
                                assert not result["documentOverflow"],bounds
                            if id in SAMPLE and width in (390,1280):
                                page.locator("#benefits").scroll_into_view_if_needed()
                                page.locator("#benefits").screenshot(path=str(out/f"{id}-{width}-benefits.png"),animations="disabled")
                                page.evaluate("scrollTo(0,0)")
                                page.screenshot(path=str(out/f"{id}-{width}-hero.png"),animations="disabled")
                            result["pass"]=True
                        except Exception as exc:
                            result["error"]=str(exc)[:1000]
                            errors.append(result.copy())
                        records.append(result)
                        print(json.dumps(result,ensure_ascii=False),flush=True)
            browser.close()
    finally:
        server.shutdown()
    report={"works":len(WORKS),"widths":WIDTHS,"checks":len(records),"passed":sum(r["pass"] for r in records),"errors":errors,"physical_devices":"not tested","learner_outcome_study":"not conducted","results":records}
    (out/"report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="results"},ensure_ascii=False),flush=True)
    if errors: raise SystemExit(1)

if __name__=="__main__": main()
