"""Read-only HTTPS guide/link/media audit for the official 46-work catalog."""
import argparse
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
BASE="https://manabitane.jp/"
def main():
    p=argparse.ArgumentParser()
    p.add_argument("--out",type=Path,required=True)
    a=p.parse_args()
    items=[i for i in json.loads((ROOT/"portal/_catalog.json").read_text(encoding="utf-8"))["items"] if i["status"]=="published" and i["review"]=="eligible"]
    assert items and len({i['id'] for i in items})==len(items)
    results=[]
    errors=[]
    a.out.parent.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel="chrome",headless=True)
        try:
            with browser.new_context(viewport={"width":390,"height":844},service_workers="block",locale="ja-JP") as ctx:
                page=ctx.new_page()
                directory=page.goto(BASE+"guide/#all-guides",wait_until="domcontentloaded",timeout=40000)
                assert directory and directory.ok
                guide_links=page.locator("a[href]").evaluate_all("els=>els.map(e=>e.href)")
                for item in items:
                    id=item["id"]; guide=item["guideUrl"]; demo=item.get("demo")
                    row={"id":id,"guide_url":guide,"demo":demo,"checks":{},"errors":[]}
                    def check(name, fn):
                        try:
                            row["checks"][name]=fn()
                        except Exception as e:
                            row["errors"].append(name+": "+str(e)[:400])
                    def directory_link():
                        assert guide in guide_links,guide
                        return True
                    def guide_http():
                        response=ctx.request.get(guide,timeout=25000)
                        assert response.ok,f"HTTP {response.status}"
                        assert urlsplit(response.url).scheme=="https"
                        assert "text/html" in response.headers.get("content-type",""),response.headers.get("content-type")
                        assert len(response.body())>500
                        return {"status":response.status,"url":response.url}
                    check("directory_link",directory_link)
                    check("guide_http",guide_http)
                    if demo:
                        src=urljoin(BASE,demo["src"]); poster=urljoin(BASE,demo["poster"])
                        def poster_http():
                            r=ctx.request.get(poster,timeout=25000)
                            assert r.ok and r.headers.get("content-type","").startswith("image/"),f"HTTP {r.status}"
                            assert len(r.body())>100
                            return {"status":r.status,"bytes":len(r.body())}
                        def playback():
                            # Decode and play the actual published MP4 in an isolated test element.
                            # The directory is read-only; this element is removed after each check.
                            result=page.evaluate("""async ({src,poster})=>{
                                const v=document.createElement('video');
                                v.muted=true;v.playsInline=true;v.preload='auto';v.poster=poster;
                                v.style.cssText='position:fixed;top:0;left:0;width:240px;height:135px;z-index:2147483647;background:#000';
                                document.body.append(v);
                                let timer;
                                try{
                                  await new Promise((resolve,reject)=>{
                                    timer=setTimeout(()=>reject(Error('media load timeout')),20000);
                                    v.addEventListener('loadeddata',resolve,{once:true});
                                    v.addEventListener('error',()=>reject(Error(v.error?.message||'media error')),{once:true});
                                    v.src=src;v.load();
                                  });
                                  clearTimeout(timer);
                                  await v.play();
                                  await new Promise((resolve,reject)=>{
                                    timer=setTimeout(()=>reject(Error('playback timeout')),12000);
                                    v.addEventListener('timeupdate',function tick(){if(v.currentTime>0.15){v.removeEventListener('timeupdate',tick);resolve()}});
                                  });
                                  return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,time:v.currentTime};
                                }finally{clearTimeout(timer);v.pause();v.removeAttribute('src');v.load();v.remove()}
                            }""",{"src":src,"poster":poster})
                            assert result["width"]>0 and result["height"]>0 and result["duration"]>0 and result["time"]>0.15,result
                            return result
                        check("poster_http",poster_http)
                        check("public_mp4_playback",playback)
                    else:
                        row["checks"]["public_mp4_playback"]="not registered"
                    results.append(row)
                    if row["errors"]:errors.append({"id":id,"errors":row["errors"]})
                    print(json.dumps({"id":id,"checks":row["checks"],"errors":row["errors"]},ensure_ascii=False),flush=True)
        finally:
            browser.close()
    report={"total":len(items),"guide_http_pass":sum("guide_http" in x["checks"] for x in results),
            "directory_links_pass":sum("directory_link" in x["checks"] for x in results),
            "registered_demos":sum(bool(x["demo"]) for x in results),
            "poster_pass":sum("poster_http" in x["checks"] for x in results),
            "playback_pass":sum(isinstance(x["checks"].get("public_mp4_playback"),dict) for x in results),
            "browser":"Google Chrome desktop with mobile viewport 390x844",
            "physical_devices":"not tested","errors":errors,"items":results}
    a.out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in report.items() if k!="items"},ensure_ascii=False),flush=True)
    if errors:raise SystemExit(1)
if __name__=="__main__":main()
