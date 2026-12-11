"""Record four priority public guides, with source verification and real UI assertions."""
import argparse,hashlib,json,runpy,subprocess,tempfile,time
from pathlib import Path
from urllib.parse import urlsplit,unquote
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2]
PLAN=ROOT/"guide/_video-plan-first-use-batch3.json"
H=runpy.run_path(str(ROOT/"guide/tools/capture-first-use.py"),run_name="guide_capture_helpers")
click=H["guided_click"]
activate=H["activate"]
settle=H["settle"]
def show(loc):
    loc.evaluate("el=>el.scrollIntoView({block:'center',behavior:'instant'})")
def sha(b):return hashlib.sha256(b).hexdigest()
def wait(page,ms=1300):page.wait_for_timeout(ms)
def verified_response(ctx,url):
    r=ctx.request.get(url,timeout=30000)
    assert r.ok,(url,r.status)
    assert r.url==url,(url,r.url)
    return r.body()
def verify(ctx,entry,dist=None,loaded=None):
    app=entry["id"];url=entry["appUrl"];commit=entry["version"]
    hashes={}
    if entry["build"]=="vite":
        assert dist and dist.is_dir()
        paths={"index.html"}
        for u in loaded or []:
            p=unquote(urlsplit(u).path)
            prefix=urlsplit(url).path
            if u.startswith(url) and p.startswith(prefix) and p.endswith((".js",".css")):
                paths.add(p[len(prefix):])
        if loaded is not None:assert any(x.endswith(".js") for x in paths),"no JS bundle observed"
        for p in sorted(paths):
            expected=(dist/p).read_bytes()
            live=verified_response(ctx,url if p=="index.html" else url+p)
            assert sha(expected)==sha(live),("built runtime mismatch",p)
            hashes[p]=sha(live)
    else:
        for p in entry["files"]:
            expected=verified_response(ctx,f"https://raw.githubusercontent.com/Kou-no1/{app}/{commit}/{p}")
            live=verified_response(ctx,url+p)
            assert sha(expected)==sha(live),("public release mismatch",p)
            hashes[p]=sha(live)
    return {"commit":commit,"files":hashes,"scope":"actual deployed HTML and observed JS/CSS match pinned Vite build" if entry["build"]=="vite" else "selected actual public runtime files match pinned release"}

def geometry(page,shot):
    if shot==1:
        click(page.locator('[data-section="problems"]'))
        search=page.locator('[data-search]')
        expect(search).to_be_visible()
        search.fill("くるっと")
        wait(page,650)
        click(page.locator('a[href="#task/puzzle-turn"]').first)
        expect(page.locator(".puzzle-board")).to_be_visible()
        expect(page.locator('[data-challenge="1"]')).to_have_attribute("aria-pressed","true")
        show(page.locator(".puzzle-board"))
    elif shot==2:
        shape=page.locator('[data-piece="0"] polygon')
        before=shape.get_attribute("points")
        click(page.locator('[data-action="rotate"]'))
        expect(page.locator(".puzzle-feedback")).to_contain_text("くるっと")
        assert shape.get_attribute("points")!=before
        show(page.locator(".puzzle-board"))
    else:
        board=page.locator(".puzzle-board")
        show(board)
        assert board.get_attribute("viewBox")=="0 0 640 420"
        points=board.evaluate("""el=>[[160,160],[460,160]].map(([x,y])=>{const p=new DOMPoint(x,y).matrixTransform(el.getScreenCTM());return [p.x,p.y]})""")
        start,end=points
        page.mouse.move(*start);page.mouse.down()
        page.mouse.move(*end,steps=35);page.mouse.up()
        wait(page,650)
        click(page.locator('[data-action="check"]'))
        expect(page.locator(".puzzle-feedback")).to_contain_text("ぴったり")
        show(page.locator(".puzzle-feedback"))
        wait(page,1600)

def kanken(page,shot):
    if shot==1:
        expect(page.locator('#grade-title')).to_be_visible(timeout=25000)
        click(page.locator('[data-grade-choice="10"]'))
        expect(page.locator('#home-title')).to_be_visible(timeout=25000)
        # A real navigation reload resets the per-document marker helper.
        activate(page)
        click(page.locator('a.study-tool[href="#/strokes"]'))
        expect(page.locator(".stroke-tile").first).to_be_visible(timeout=25000)
        show(page.locator('[data-stroke-grid]'))
    elif shot==2:
        click(page.get_by_role("button",name="一、1画",exact=True))
        expect(page.locator('[data-stroke-panel] h2')).to_contain_text("一")
        click(page.get_by_role("button",name="一画すすむ",exact=True))
        expect(page.locator(".stroke-status")).to_contain_text("1 / 1")
        show(page.locator(".stroke-columns"))
    else:
        ink=page.locator(".stroke-ink")
        show(ink)
        box=ink.bounding_box();assert box and box["width"]>100
        x,y,w,h=box["x"],box["y"],box["width"],box["height"]
        page.mouse.move(x+w*.2,y+h*.5);page.mouse.down()
        page.mouse.move(x+w*.8,y+h*.5,steps=35);page.mouse.up()
        # Confirm actual nontransparent pixels from user input, not an automatic score.
        assert ink.evaluate("el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.some((v,i)=>i%4===3&&v>0)")
        expect(page.locator(".stroke-page")).to_contain_text("自動採点や筆順の判定は行いません")
        show(page.locator(".stroke-columns"))
        wait(page,1500)

def worksheet(page,shot):
    if shot==1:
        expect(page.locator("#kanjiGrid")).to_be_visible()
        click(page.locator('#gradebar [data-grade="2"]'))
        page.locator("#kanjiSearch").fill("星")
        click(page.locator('#kanjiGrid [data-kanji="星"]'))
        expect(page.locator("#pickedKanji")).to_contain_text("星")
        show(page.locator("#pickedKanji"))
    elif shot==2:
        mode=page.locator('#modes input[data-mode="kanji"]')
        expect(mode).to_be_attached()
        for other in page.locator('#modes input[data-mode]:checked').all():
            if other.get_attribute("data-mode")!="kanji":
                click(other.locator(".."))
        if not mode.is_checked():click(mode.locator(".."))
        expect(mode).to_be_checked()
        expect(page.locator('#modes input[data-mode]:checked')).to_have_count(1)
        show(mode.locator(".."))
    else:
        expect(page.locator("#preview .sheet").first).to_be_visible(timeout=25000)
        expect(page.locator("#preview")).to_contain_text("星")
        show(page.locator("#previewPanel"))
        expect(page.locator("#printBtn")).to_be_visible()
        # Keep the real preview and print entry visible; do not open a native print dialog.
        page.locator("#previewPanel").evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
        wait(page,2400)

def detective(page,shot):
    if shot==1:
        click(page.locator('[data-action="mode"][data-mode="standard"]').first)
        grade=page.locator('#standardGradeTabs [data-action="grade"][data-grade="3"]')
        if grade.is_visible():click(grade)
        click(page.locator('.unit-card[data-action="unit"][data-unit="g3_01"]').first)
        expect(page.locator('#caseTitle')).to_contain_text("じしゃく")
        expect(page.locator('.story')).to_contain_text("落とし物")
        show(page.locator(".inc-file"))
    elif shot==2:
        for id,word in [("c1","鉄のクリップ"),("c2","プラスチックの定規")]:
            loc=page.locator(f'[data-action="clue"][data-choice="{id}"]')
            expect(loc).to_contain_text(word);click(loc)
            expect(loc).to_have_attribute("aria-pressed","true")
        show(page.locator(".clue-grid"))
    else:
        click(page.locator('[data-action="hyp"][data-choice="h1"]'))
        reason=page.locator('[data-action="reason"]').filter(has_text="材質の違う二つの物で結果が違った")
        expect(reason).to_have_count(1);click(reason)
        click(page.locator("#submitBtn"))
        expect(page.locator("#resultTitle")).to_have_text("事件解決！")
        show(page.locator("#resultArea"))
        wait(page,1800)

HANDLERS={"katachi-no-hoshi":geometry,"kanken":kanken,"kotoba-no-tane":worksheet,"detective-science":detective}

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--id",required=True,choices=sorted(HANDLERS))
    p.add_argument("--out",required=True,type=Path)
    p.add_argument("--dist",type=Path)
    a=p.parse_args()
    entry=next(e for e in json.loads(PLAN.read_text(encoding="utf-8"))["items"] if e["id"]==a.id)
    url=entry["appUrl"];out=a.out.resolve()
    assert url==f"https://manabitane.jp/{a.id}/"
    assert not out.exists() or not any(out.iterdir())
    out.mkdir(parents=True,exist_ok=True)
    evidence=out/"evidence";evidence.mkdir()
    with tempfile.TemporaryDirectory(prefix="priority-guide-") as tmp,sync_playwright() as pw:
        temp=Path(tmp);browser=pw.chromium.launch(headless=True)
        try:
            with browser.new_context() as ctx:
                version=verify(ctx,entry,a.dist)
            viewport={"width":1440,"height":810}
            ranges=[];errors=[];loaded=set()
            with browser.new_context(viewport=viewport,device_scale_factor=1,record_video_dir=str(temp/"raw"),record_video_size=viewport,locale="ja-JP",reduced_motion="reduce",service_workers="block",permissions=[]) as ctx:
                ctx.add_init_script(H["CLICK_INDICATOR"])
                page=ctx.new_page()
                page.on("pageerror",lambda e:errors.append(str(e)))
                page.on("requestfinished",lambda req:loaded.add(req.url))
                response=page.goto(url,wait_until="domcontentloaded",timeout=45000)
                assert response and response.ok and page.url.startswith(url)
                page.evaluate("document.fonts.ready")
                activate(page)
                for shot in range(1,4):
                    start=time.monotonic();wait(page,1400)
                    HANDLERS[a.id](page,shot)
                    wait(page,1500);settle(page)
                    page.screenshot(path=str(evidence/f"{shot:02}.png"))
                    wait(page,2100);ranges.append((start,time.monotonic()))
                assert not errors,errors
                if entry["build"]=="vite":
                    version=verify(ctx,entry,a.dist,loaded)
                record_stop=time.monotonic();recorded=page.video
            # Anchor the captured time ranges to recording end; verification network
            # time is included in the offset, not in the selected clips.
            source=Path(recorded.path());total=H["duration"](source);clips=[]
            for n,(start,end) in enumerate(ranges,1):
                clip=temp/f"{n:02}.mp4"
                H["trim_recording"](source,clip,max(0,total-(record_stop-start)),end-start)
                clips.append(clip)
        finally:browser.close()
        cmd=["python3",str(ROOT/"guide/tools/prepare-first-use-demo-credited.py"),"--plan",str(PLAN),"--id",a.id]
        for clip in clips:cmd.extend(["--clip",str(clip)])
        cmd.extend(["--out",str(out/"candidate")]);subprocess.run(cmd,check=True)
    metadata={"id":a.id,"public_url":url,"version":version,"status":"recorded_candidate_needs_visual_review","checks":["public release/source match","three real UI operations","isolated browser session","no browser JS exceptions"],"physical_devices":"not tested"}
    (out/"capture.json").write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
if __name__=="__main__":main()
