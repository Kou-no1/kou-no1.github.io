"""Targeted HTTP QA of the exact staged portal and RC34. No real learner data."""
import functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path.cwd()
id='kodomo-keizai-city'
cat=json.loads((root/'portal/_catalog.json').read_text())
assert len([x for x in cat['items'] if x['id']==id])==1
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
try:
    with sync_playwright() as p:
        b=p.chromium.launch(channel='chrome',headless=True)
        for width,height in [(320,740),(390,844),(768,1024),(1280,900)]:
            c=b.new_context(viewport={'width':width,'height':height});page=c.new_page();page.set_default_timeout(15000)
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            for url,selector in [('/',f'[data-material-id="{id}"]'),('/learn/',f'[data-student-id="{id}"]'),('/guide/','#all-guides'),('/guide/'+id+'/', '#how-to')]:
                r=page.goto(base+url,wait_until='domcontentloaded');assert r.ok,(url,r.status);expect(page.locator(selector)).to_have_count(1)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(url,width)
            expect(page.locator('.guide-steps li')).to_have_count(3)
            expect(page.locator('.guide-step-picture img')).to_have_count(3)
            expect(page.locator('#benefits .benefit-value')).to_have_count(3)
            expect(page.locator('#demo video')).to_have_count(1)
            expect(page.locator('#more-demos video')).to_have_count(2)
            assert page.locator('.guide-step-picture img').evaluate_all('async els=>{await Promise.all(els.map(e=>{e.loading="eager";return e.decode()}));return els.every(e=>e.naturalWidth>0)}')
            for n,seconds in enumerate([34,29,34]):
                v=page.locator('#demo video,#more-demos video').nth(n)
                info=v.evaluate('''async v=>{v.muted=true;await v.play();await new Promise(r=>setTimeout(r,250));v.pause();return {width:v.videoWidth,height:v.videoHeight,duration:v.duration,time:v.currentTime}}''')
                assert info['width']==1280 and info['height']==720 and abs(info['duration']-seconds)<.2 and info['time']>0,info
            page.goto(base+'/'+id+'/');page.locator('.learning-path').wait_for()
            page.wait_for_function("navigator.serviceWorker.controller?.state==='activated'",timeout=60000)
            assert page.evaluate("async()=> (await import('./core.mjs')).VERSION")=='1.0.0-rc.34'
            page.locator('[data-action=grade][data-id=p1]').click()
            page.locator('[data-path-step="1"] [data-path-cta]').click()
            page.locator('[data-action=market-adjust][data-id=water][data-by="1"]').click()
            page.locator('header [data-action=home]').click()
            key='manabitane.s09.economy-city.v1'
            saved=page.evaluate('k=>localStorage.getItem(k)',key)
            assert json.loads(saved)['shopping']['draft']['cart']['water']==1
            c.set_offline(True);page.reload();page.locator('.learning-path').wait_for()
            assert page.evaluate('k=>localStorage.getItem(k)',key)==saved
            c.set_offline(False);page.goto(base+'/'+id+'/guide.html?audience=family');page.locator('[data-tutorial=first-shopping]').wait_for()
            assert page.locator('.tutorial-play').count()==3
            assert not errors,errors
            c.close();print('PASS: portal, learn, directory, illustrated guide, three MP4s and runtime at',width)
        b.close()
finally:
    server.shutdown();server.server_close()
