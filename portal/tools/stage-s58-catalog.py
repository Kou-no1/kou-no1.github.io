"""Read-only live verification, then add S58 to a review branch; no learner data."""
import hashlib,json,time
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
ID="shikumi-museum"
BASE="https://manabitane.jp/"+ID+"/"
folder=ROOT/ID
def fetch(rel):
    req=Request(urljoin(BASE,rel),headers={"User-Agent":"Manabitane-publication-check/1.0","Cache-Control":"no-cache"})
    with urlopen(req,timeout=25) as r:
        assert r.status==200 and r.geturl().startswith(BASE),(r.status,r.geturl())
        return r.read()
def check(rel):
    b=fetch(rel)
    assert hashlib.sha256(b).digest()==hashlib.sha256((folder/rel).read_bytes()).digest(),rel
    return len(b)
for attempt in range(5):
    try:
        check("index.html")
        break
    except Exception as e:
        print("Live entry check",attempt+1,repr(e),flush=True)
        if attempt==4:raise
        time.sleep(5)
files=sorted(str(p.relative_to(folder)) for p in folder.rglob("*") if p.is_file())
assert len(files)==93,len(files)
# Deployment provenance JSON is not a runtime dependency; report its HTTP status separately.
# All 92 executable/learning/media files must still match byte for byte.
from urllib.error import HTTPError
try:
    check("deployment-info.json")
    print("PASS optional deployment metadata",flush=True)
except HTTPError as e:
    if e.code!=404:raise
    print("NOTICE: optional deployment-info.json returns HTTP 404; runtime verification remains mandatory",flush=True)
runtime=[p for p in files if p!="deployment-info.json"]
assert len(runtime)==92
with ThreadPoolExecutor(max_workers=6) as pool:
    sizes=list(pool.map(check,runtime))
print("PASS live HTTPS exact hashes",len(runtime),"runtime files",sum(sizes),"bytes",flush=True)
with sync_playwright() as p:
    browser=p.chromium.launch(channel="chrome",headless=True)
    with browser.new_context(viewport={"width":390,"height":844},reduced_motion="reduce",service_workers="block") as ctx:
        page=ctx.new_page()
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.goto(BASE,wait_until="domcontentloaded",timeout=30000)
        page.locator("#museum-hero-title").wait_for()
        assert "v1.0.0" in page.locator("footer").inner_text()
        assert page.locator("#banner-toggle").is_disabled()
        page.wait_for_function("document.querySelector('#museum-poster').naturalWidth>0")
        page.goto(BASE+"#/gallery/ballpoint",wait_until="domcontentloaded")
        page.wait_for_function("document.body.dataset.view==='gallery'")
        assert page.locator("#gallery-model").count()==1
        page.goto(BASE+"guide.html?object=ballpoint",wait_until="domcontentloaded")
        page.wait_for_function("document.querySelectorAll('#guide-objects button').length===30")
        assert "ボールペン" in page.locator("#guide-title").inner_text()
        page.wait_for_function("document.querySelector('#guide-sheet-image').naturalWidth>0")
        assert not errors,errors
    with browser.new_context(viewport={"width":1440,"height":1000},reduced_motion="no-preference",service_workers="block") as ctx:
        page=ctx.new_page()
        page.goto(BASE,wait_until="domcontentloaded")
        page.locator("#museum-video").scroll_into_view_if_needed()
        if page.locator("#banner-toggle").get_attribute("aria-pressed")!="true":
            page.locator("#banner-toggle").click()
        page.wait_for_function("(()=>{const v=document.querySelector('#museum-video');return v&&!v.paused&&v.currentTime>0.5&&v.videoWidth>0})()",timeout=25000)
        page.locator("#banner-toggle").click()
        page.wait_for_function("document.querySelector('#museum-video').paused")
    browser.close()
print("PASS real live browser: reduced motion, poster, gallery, 30 guide cards, image, hero playback and pause",flush=True)
# Register a new entry without altering any existing item's fields.
item=json.loads("{\"id\":\"shikumi-museum\",\"name\":\"しくみ解剖ミュージアム\",\"description\":\"身近な30の道具と102の部品を、学習用の模型で観察。予想、部品探検、組み立て、クイズを通して、しくみを自分の言葉で説明します。家庭・授業用の観察ワークも印刷できます。\",\"subjects\":[\"理科\"],\"grades\":[],\"gradeScope\":\"unspecified\",\"gradeLabel\":\"幼児〜高校・大人（学年は目安）\",\"audiences\":[\"家庭\",\"授業\"],\"appUrl\":\"https://manabitane.jp/shikumi-museum/\",\"guideUrl\":\"https://manabitane.jp/guide/shikumi-museum/\",\"images\":[{\"kind\":\"icon\",\"path\":\"/shikumi-museum/assets/icon-192.png\",\"alt\":\"しくみ解剖ミュージアムのアプリアイコン\",\"sourceUrl\":\"https://manabitane.jp/shikumi-museum/assets/icon-192.png\"}],\"aliases\":[\"しくみ\",\"仕組み\",\"分解\",\"部品\",\"機械\",\"道具\",\"歯車\",\"てこ\",\"電気\",\"レンズ\",\"自由研究\",\"観察\"],\"publishedOn\":\"2026-12-12\",\"updatedOn\":null,\"changeSummary\":\"V1.0.0を公開。30展示・102部品、5入門活動、6つの活用コース、児童用と解答付き観察ワーク60面。\",\"seasonalFeature\":null,\"recommended\":false,\"status\":\"published\",\"review\":\"eligible\",\"evidence\":[{\"label\":\"家庭・授業向け観察ガイドと印刷\",\"url\":\"https://manabitane.jp/shikumi-museum/guide.html\"},{\"label\":\"ボールペンの観察模型\",\"url\":\"https://manabitane.jp/shikumi-museum/#/gallery/ballpoint\"},{\"label\":\"正式版の仕様・安全・素材の扱い\",\"url\":\"https://github.com/Kou-no1/shikumi-museum/tree/a4ce930ff66c5645afa0806b7c9cf6c0b7060a48\"},{\"label\":\"最終自動QA（PWA更新・印刷60面を含む）\",\"url\":\"https://github.com/Kou-no1/shikumi-museum/actions/runs/48960964952\"},{\"label\":\"公式サイトの本番配信成功\",\"url\":\"https://github.com/Kou-no1/kou-no1.github.io/actions/runs/48963233017\"}],\"quickLabel\":null,\"quickOrder\":null,\"legacyGuideUrl\":null,\"student\":{\"stages\":[\"early\",\"lower\",\"middle\",\"upper\",\"junior\",\"senior\"],\"description\":\"いつもの道具の中には、どんな部品があるかな？ 模型を動かして、見つけた部品の働きを考えよう。\",\"uses\":{\"early\":\"おうちの人と身近な道具を選び、絵や動きを見て話そう。\",\"lower\":\"部品を選び、どこで何が動くのかを見つけよう。\",\"middle\":\"予想と観察を比べ、部品の働きを説明しよう。\",\"upper\":\"歯車やポンプなどの条件を比べ、結果を観察ワークにまとめよう。\",\"junior\":\"力・電気・光の学習に関連する一般化した模型を比べ、しくみと条件の関係を考えよう。\",\"senior\":\"身近な機械の仕組みを探究する入口として、モデルの前提と実物の違いを資料と比較しよう。\"}}}")
guide=json.loads("[[\"道具を選ぶ｜展示室や検索から、ボールペン・自転車など気になる道具を一つ選ぶ。\",\"中のしくみを予想する｜動作模型や部品観察レンズで、どの部品がどんな働きをするか比べる。\",\"わかったことを説明する｜部品クイズに取り組み、家庭・授業向け観察ガイドで理由を話すか紙に書く。\"],\"最初は一つの道具に絞り、予想と観察の違いを話しましょう。アプリ内の観察ガイドでは児童用と解答付きA4ワークを印刷できます。\",\"模型は一般化された学習用の概念図です。実物の分解・修理・通電はしないでください。発見数は理解度そのものではありません。記録は端末内に保存され、別端末には自動同期されません。年齢・学年は目安。\"]")
benefit=json.loads("{\"headline\":\"見えない中身を、開いて動かそう。\",\"pain\":\"身の回りの道具がどうして動くのか、説明を読むだけではイメージしにくい。\",\"values\":[[\"部品の働きを見つける\",\"30展示の模式図と部品観察レンズを使い、102部品の働きを確かめる。\"],[\"予想と結果を比べる\",\"動作の段階を切り替え、予想した仕組みと観察結果を比べる。\"],[\"自分の言葉で説明する\",\"部品クイズや印刷できる観察ワークで、気づいた理由を整理する。\"]],\"scenes\":[[\"家庭\",\"身近な道具の中身を予想し、模型を見た後で理由を話す。\"],[\"授業\",\"一般化された歯車・電気・ポンプの模型を提示し、条件の違いを比べる。\"]],\"outcome\":\"一つの道具について、どの部品が何のために働くのか説明できるか確かめる。\",\"cta\":\"道具の中のしくみを調べる\"}")
def load(rel):
    return json.loads((ROOT/rel).read_text(encoding="utf-8"))
def save(rel,obj):
    (ROOT/rel).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
cat=load("portal/_catalog.json")
assert not any(i["id"]==ID for i in cat["items"])
count=len(cat["items"])
cat["items"].append(item)
save("portal/_catalog.json",cat)
for rel,record in [("guide/_guide-content.json",guide),("guide/_benefits.json",benefit)]:
    data=load(rel)
    assert ID not in data["items"]
    data["items"][ID]=record
    save(rel,data)
print("Staged",count,"existing entries plus S58",flush=True)
