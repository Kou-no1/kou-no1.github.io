"""Update official listings from pinned, reviewed release evidence; skip unverifiable public endpoints."""
import json, hashlib, re, shutil, subprocess, time
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urlsplit,urljoin
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
PLAN=json.loads((ROOT/"portal/_verified-sync-round3-20261212.json").read_text(encoding="utf-8"))
def load(p):return json.loads((ROOT/p).read_text(encoding="utf-8"))
def write(p,d):(ROOT/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def sha(b):return hashlib.sha256(b).hexdigest()
def fetch(url,limit=20_000_000):
    assert urlsplit(url).scheme=="https",url
    for n in range(3):
        try:
            with urlopen(Request(url,headers={"User-Agent":"Manabitane-public-catalog-audit/1.0","Accept":"*/*","Cache-Control":"no-cache"}),timeout=25) as response:
                final=response.geturl()
                assert response.status==200 and urlsplit(final).scheme=="https",final
                data=response.read(limit+1);assert 0<len(data)<=limit,url
                return data,final,response.headers.get_content_type()
        except Exception:
            if n==2:raise
            time.sleep(1+n)
def official_bytes(item,app_url):
    live,final,kind=fetch(app_url)
    assert urlsplit(final).hostname==urlsplit(app_url).hostname,final
    if item.get("build")=="sites":
        # Sites can wrap the HTML document. Verify the executable public files
        # byte-for-byte and check the actual live version and title in Chrome.
        for path in item["runtimeFiles"]:
            source=f"https://raw.githubusercontent.com/Kou-no1/{item['repo']}/{item['version']}/{path}"
            expected,_,_=fetch(source)
            body,target,kind=fetch(urljoin(app_url,path))
            assert sha(body)==sha(expected),("Sites runtime mismatch",path,target)
            print("Verified Sites runtime",path,sha(body),flush=True)
    elif item.get("build")!="vite":
        path="index.html"
        source=f"https://raw.githubusercontent.com/Kou-no1/{item['repo']}/{item['version']}/{path}"
        expected,_,_=fetch(source)
        assert sha(live)==sha(expected),("published HTML does not match pinned source",app_url)
    if item["id"] in {"karada-daibouken","tsukumogami-tankentai"}:
        with urlopen(Request(app_url.replace("https://","http://",1),headers={"User-Agent":"Manabitane-public-catalog-audit/1.0"}),timeout=20) as response:
            assert response.geturl()==app_url and response.status==200,("HTTP canonical redirect failed",item["id"])
    if item.get("build")!="sites":
        for path in item.get("runtimeFiles",[]):
            expected,_,_=fetch(f"https://raw.githubusercontent.com/Kou-no1/{item['repo']}/{item['version']}/{path}")
            actual,_,_=fetch(urljoin(app_url,path))
            assert sha(actual)==sha(expected),("published runtime mismatch",item["id"],path)
    return live,final
cat=load("portal/_catalog.json");guide=load("guide/_guide-content.json");ben=load("guide/_benefits.json")
old_items={x["id"]:json.loads(json.dumps(x)) for x in cat["items"]}
report={"base":PLAN["base"],"new":[],"updates":[],"skipped":[],"held":PLAN["hold"],"physicalDevices":"not tested","sourceReview":"Sites live version / pinned executable modules and icon / HTTPS browser check"}
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True)
    for item in PLAN["newItems"]:
        id=item["id"]
        if id in old_items:raise RuntimeError("Duplicate candidate "+id)
        try:
            live,final=official_bytes(item,item["appUrl"])
            text=live.decode("utf-8",errors="strict")
            if item.get("build")!="sites":assert item["titleMatch"] in text,("title mismatch",id)
            icon_url=urljoin(item["appUrl"],item["icon"])
            asset,actual,kind=fetch(icon_url,limit=2_000_000)
            expected,_,_=fetch(item["iconSource"],limit=2_000_000)
            assert sha(asset)==sha(expected),("icon differs from pinned source",id)
            ext=Path(item["icon"]).suffix.lower()
            assert ext in (".png",".svg")
            if ext==".png":assert asset.startswith(b"\x89PNG\r\n\x1a\n")
            else:
                svg=asset.decode("utf-8")
                assert "<svg" in svg and not re.search(r"<script|onload\s*=|<foreignObject|javascript:",svg,re.I)
            with browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce",service_workers="block",permissions=[]) as ctx:
                page=ctx.new_page();errors=[]
                page.on("pageerror",lambda err:errors.append(str(err)))
                response=page.goto(item["appUrl"],wait_until="domcontentloaded",timeout=35000)
                assert response and response.ok
                page.wait_for_timeout(1000)
                assert item["titleMatch"] in page.title(),(id,page.title())
                if item.get("build")=="sites":
                    page.wait_for_function("(v)=>document.querySelector('footer')?.innerText.includes(v)",arg=item["versionText"])
                    page.wait_for_function("()=>document.querySelector('#main')?.innerText.trim().length>40")
                    assert page.locator("#nav").inner_text().strip()
                assert page.locator("body").inner_text().strip(),("empty body",id)
                assert not errors,errors
                page.evaluate("document.fonts.ready")
                out=ROOT/"catalog-sync-qa";out.mkdir(exist_ok=True)
                page.screenshot(path=str(out/(id+"-live-390.png")),animations="disabled")
            folder=ROOT/"portal/assets/catalog-sync";folder.mkdir(parents=True,exist_ok=True)
            local=folder/(id+ext);local.write_bytes(asset)
            entry={k:item[k] for k in ["id","name","description","subjects","grades","gradeLabel","audiences","appUrl","guideUrl","aliases","publishedOn","updatedOn","changeSummary","student"]}
            entry.update(gradeScope="specified",images=[{"kind":"icon","path":"/"+local.relative_to(ROOT).as_posix(),"alt":item["name"]+"のアイコン","sourceUrl":icon_url}],seasonalFeature=None,recommended=False,status="published",review="eligible",quickLabel=None,quickOrder=None,legacyGuideUrl=None,evidence=[{"label":"公開した版のソース","url":item["publicSource"]},{"label":"公開ページ（HTTPS・実行ファイル照合）","url":item["appUrl"]},{"label":"アイコンの出典","url":icon_url}])
            if item["run"]:entry["evidence"].append({"label":"本番配信・公開検査の成功","url":f"https://github.com/Kou-no1/{item['repo']}/actions/runs/{item['run']}"})
            else:entry["evidence"].append({"label":"Sites公開版の配信構成・検証条件","url":f"https://github.com/Kou-no1/{item['repo']}/blob/{item['version']}/docs/phase-100.md"})
            existing=[x for x in cat.get("teacherDemos",[]) if x["appUrl"]==entry["appUrl"]]
            if existing:
                assert len(existing)==1
                entry["demo"]=existing[0]["demo"]
                cat["teacherDemos"].remove(existing[0])
            cat["items"].append(entry)
            guide["items"][id]=[item["steps"],item["tip"],item["caution"]]
            ben["items"][id]=item["benefit"]
            report["new"].append({"id":id,"url":final,"commit":item["version"],"run":item["run"],"htmlSha256":sha(live),"iconSha256":sha(asset),"demo":"existing" if "demo" in entry else "not recorded"})
        except Exception as exc:
            report["skipped"].append({"id":id,"reason":str(exc)[:500]})
    for item in PLAN["updates"]:
        id=item["id"];entry=next(x for x in cat["items"] if x["id"]==id)
        try:
            live,final=official_bytes(item,entry["appUrl"])
            # The compiled geometry app has no byte-identical HTML in the source;
            # bind it to the verified deployment and verify its title in the live browser.
            if item.get("build")=="vite":
                with browser.new_context(reduced_motion="reduce",service_workers="block") as ctx:
                    page=ctx.new_page();response=page.goto(entry["appUrl"],wait_until="domcontentloaded",timeout=35000)
                    assert response and response.ok and "カタチ" in page.title()
            for label,url in item.get("extra",[]):
                fetch(url)
            entry["updatedOn"]=item["date"];entry["changeSummary"]=item["change"]
            if item["description"]:entry["description"]=item["description"]
            if item["tip"]:guide["items"][id][1]=item["tip"]
            if id=="kanken":
                entry["student"]["uses"]["senior"]="準2級・2級の練習や、準1級・1級の上級学習ページへ進もう。"
            if id=="kazoekata":
                entry["student"]["description"]="写真や図解を見ながら、ものや場面に合った数え方を見つけよう。"
                ben["items"][id]["values"][0]=["写真・絵と助数詞を結ぶ","図鑑で物と「本・枚・足」などの数え方を確かめる。"]
            if id=="detective-science":
                guide["items"][id][0][1]="証拠を集める｜実験や証拠マップで観察結果を調べる。"
                entry["grades"]=[3,4,5,6]
                entry["gradeLabel"]="小3〜6・中学"
                entry["student"]={"stages":["middle","upper","junior"],"description":"学年に合った事件を選び、科学の証拠から謎を解き明かそう。","uses":{"middle":"3・4年の事件から、観察したことを説明しよう。","upper":"5・6年の事件で、実験結果から結論を考えよう。","junior":"中学校の事件や自由探究で、根拠と結論を整理しよう。"}}
            if "demo" in entry and "収録時点" not in entry["demo"]["label"]:
                entry["demo"]["label"]+="（収録時点の画面）"
            evidence=[{"label":"最新の公開版コミット","url":f"https://github.com/Kou-no1/{item['repo']}/commit/{item['version']}"},{"label":"最新の配信成功","url":f"https://github.com/Kou-no1/{item['repo']}/actions/runs/{item['run']}"}]+[{"label":label,"url":url} for label,url in item.get("extra",[])]
            for ev in evidence:
                if not any(x["url"]==ev["url"] for x in entry["evidence"]):entry["evidence"].append(ev)
            report["updates"].append({"id":id,"url":final,"run":item["run"],"commit":item["version"],"htmlSha256":sha(live)})
        except Exception as exc:
            report["skipped"].append({"id":id,"reason":str(exc)[:500]})
    browser.close()
# Existing unrelated records must remain identical.
changed={x["id"] for x in report["updates"]}
new={x["id"] for x in report["new"]}
if not changed|new:
    write("portal/_verified-sync-round3-result-20261212.json",report)
    print(json.dumps(report,ensure_ascii=False,indent=2))
    raise SystemExit(1)
assert all(x==old_items[x["id"]] for x in cat["items"] if x["id"] in old_items and x["id"] not in changed)
assert len(cat["items"])==len(old_items)+len(new)
assert len({x["appUrl"] for x in cat["items"]})==len(cat["items"])
assert {x["id"] for x in report["new"]+report["updates"]} <= {"inochi-no-chizu","denki-no-hoshi","detective-science","karada-daibouken","tsukumogami-tankentai"}
cat["reviewedOn"]="2026-12-12"
write("portal/_catalog.json",cat);write("guide/_guide-content.json",guide);write("guide/_benefits.json",ben)
report["catalogCount"]=len(cat["items"]);report["newCount"]=len(new);report["updateCount"]=len(changed)
write("portal/_verified-sync-round3-result-20261212.json",report)
print(json.dumps(report,ensure_ascii=False,indent=2))
