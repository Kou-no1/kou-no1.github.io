"""Targeted QA of the staged official subpath. Synthetic browser data only."""
import functools,http.server,threading,json,hashlib,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path.cwd();id='kodomo-keizai-city';app=root/id
inv=json.loads((root/'portal/_s09-rc90-sync.json').read_text())
assert len(inv['files'])==200
for row in inv['files']:
    p=app/row['path'];assert p.stat().st_size==row['bytes'] and hashlib.sha256(p.read_bytes()).hexdigest()==row['sha256']
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='chrome',headless=True)
        for width,height in [(320,740),(390,844),(768,1024),(1280,900)]:
            c=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
            page=c.new_page();page.set_default_timeout(20000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            for url,selector in [('/',f'[data-material-id="{id}"]'),('/learn/',f'[data-student-id="{id}"]'),('/guide/','#all-guides'),('/guide/'+id+'/', '#how-to')]:
                r=page.goto(base+url,wait_until='domcontentloaded');assert r.ok,(url,r.status)
                expect(page.locator(selector)).to_have_count(1)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(url,width)
            assert '旧版RC34' in page.locator('body').inner_text()
            assert 'RC90' in page.locator('body').inner_text()
            # The generated official guide must expose both links, not merely list them in JSON.
            for path in ('learning-pack.html','learning-pack-sample.html','shop-pack.html','shop-pack-sample.html','class-pack.html','class-pack-sample.html'):
                link=page.locator(f'#s09-learning-pack a[href="https://manabitane.jp/kodomo-keizai-city/{path}"]')
                expect(link).to_have_count(1)
                expect(link).to_be_visible()
                href=link.get_attribute('href')
                assert href.endswith('/'+path)
            assert '最新の販売状況・価格・購入方法は教材紹介ページで確認してください。' in page.locator('#s09-learning-pack').inner_text()
            page.goto(base+'/'+id+'/');page.locator('#town-heading').wait_for()
            page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'",timeout=60000)
            assert page.evaluate("async()=> (await import('./core.mjs')).VERSION")=='1.0.0-rc.90'
            key='manabitane.s09.economy-city.v1'
            old=page.evaluate('k=>localStorage.getItem(k)',key)
            page.goto(base+'/'+id+'/city-free.html');page.locator('[data-free-scenario="normal"]').wait_for()
            page.locator('[data-free-scenario="normal"]').click()
            page.locator('[data-free-field="produce"][data-free-dir="up"]').click()
            page.locator('[data-free-confirm]').click()
            page.locator('[data-free-save]').click()
            savekey='manabitane.s09.free-city.v1'
            raw=page.evaluate('k=>localStorage.getItem(k)',savekey);assert json.loads(raw)['state']['phase']=='report'
            c.set_offline(True);page.reload();page.locator('[data-free-resume]').click()
            page.locator('[data-free-phase="report"]').wait_for()
            assert page.evaluate('k=>localStorage.getItem(k)',savekey)==raw
            assert page.evaluate('k=>localStorage.getItem(k)',key)==old
            page.goto(base+'/'+id+'/learning-pack.html')
            page.locator('[data-pack-preparing]').wait_for()
            assert page.locator('[data-pack-topic]').count()==14
            assert page.locator('[data-pack-purchase]').count()==0
            config=page.evaluate("async()=>{const c=(await import('./learning-pack-sale-config.mjs')).SALE_CONFIG;const m=await import('./learning-pack-model.mjs');return {config:c,offer:m.purchaseInfo(),revision:m.PACK_REVISION};}")
            assert config=={'config':{'status':'preparing','price':None,'noteUrl':'','publicationReview':None},'offer':None,'revision':'S09-PACK-01-RC83-official-qr-r2'}

            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),('pack',width)
            page.locator('a[href="learning-pack-sample.html"]').click()
            page.locator('[data-pack-sample-worksheet]').wait_for()
            assert page.locator('.pack-print-sheet').count()==3
            canonical='https://manabitane.jp/kodomo-keizai-city/index.html?worksheet=S09-W01'
            assert page.locator('[data-pack-official-link]').evaluate_all('els=>els.map(e=>e.href)')==[canonical,canonical]
            qrs=page.locator('img[src="assets/pack-w01-qr.svg"]')
            assert qrs.count()==2
            assert qrs.evaluate_all("async els=>{await Promise.all(els.map(e=>e.decode()));return els.every(e=>e.naturalWidth>0)}")
            if width==1280:
                pdf=page.pdf(format='A4',prefer_css_page_size=True,print_background=True)
                assert len(re.findall(rb"/Type\s*/Page\b",pdf))==3
                assert canonical.encode('ascii') in pdf
                print('PASS: official subpath actual A4 three-page PDF and canonical annotation',flush=True)

            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),('sample',width)
            assert page.evaluate('k=>localStorage.getItem(k)',key)==old
            assert page.evaluate('k=>localStorage.getItem(k)',savekey)==raw
            all_configs=page.evaluate("async()=> (await import('./learning-pack-sale-config.mjs')).PACK_SALE_CONFIGS")
            assert all_configs=={k:{'status':'preparing','price':None,'noteUrl':'','publicationReview':None} for k in ['S09-PACK-01','S09-PACK-02','S09-PACK-03']}
            page.goto(base+'/'+id+'/shop-pack.html')
            page.locator('[data-shop-pack-preparing]').wait_for()
            assert page.locator('[data-shop-pack-topic]').count()==10
            assert page.locator('[data-shop-pack-purchase]').count()==0
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            page.locator('a[href="shop-pack-sample.html"]').click()
            page.locator('[data-shop-sample-worksheet]').wait_for()
            assert page.locator('.pack-print-sheet').count()==2
            assert page.locator('#shop-sample-answers tr').count()==5
            if width==1280:
                pdf=page.pdf(format='A4',prefer_css_page_size=True,print_background=True)
                assert len(re.findall(rb"/Type\s*/Page\b",pdf))==2
            assert page.evaluate('k=>localStorage.getItem(k)',key)==old
            assert page.evaluate('k=>localStorage.getItem(k)',savekey)==raw
            page.goto(base+'/'+id+'/class-pack.html')
            page.locator('[data-class-pack-preparing]').wait_for()
            assert page.locator('[data-class-pack-topic]').count()==8
            assert page.locator('[data-class-pack-role]').count()==7
            assert page.locator('[data-class-pack-purchase]').count()==0
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            page.locator('a[href="class-pack-sample.html"]').click()
            page.locator('[data-class-sample-worksheet]').wait_for()
            assert page.locator('.pack-print-sheet').count()==2
            assert page.locator('#class-sample-transactions tr').count()==4
            assert page.locator('#class-sample-answers tr').count()==8
            if width==1280:
                pdf=page.pdf(format='A4',prefer_css_page_size=True,print_background=True)
                assert len(re.findall(rb"/Type\s*/Page\b",pdf))==2
                assert b'https://manabitane.jp/kodomo-keizai-city/city-free.html' in pdf
            assert page.evaluate('k=>localStorage.getItem(k)',key)==old
            assert page.evaluate('k=>localStorage.getItem(k)',savekey)==raw
            page.goto(base+'/'+id+'/pack-catalog.html')
            page.locator('[data-catalog-pack="S09-PACK-03"]').wait_for()
            assert page.locator('[data-catalog-pack]').count()==3
            for path in ['learning-pack','shop-pack','class-pack']:
                assert page.locator(f'a[href="{path}.html"]').count()==1
                assert page.locator(f'a[href="{path}-sample.html"]').count()==1
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            assert page.evaluate('k=>localStorage.getItem(k)',key)==old
            c.set_offline(False);page.goto(base+'/'+id+'/guide.html?audience=family')
            page.locator('[data-tutorial=first-shopping]').wait_for()
            assert page.locator('.tutorial-play').count()==0
            assert not errors,errors
            c.close();print('PASS: official catalog, guide, RC90 subpath, save/offline at',width,flush=True)
        browser.close()
finally:
    server.shutdown();server.server_close()
