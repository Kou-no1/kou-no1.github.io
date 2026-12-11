"""Read-only verification of the live official S09 release. No learner records or writes."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,time,sys
ROOT=Path(__file__).resolve().parents[2]
BASE='https://manabitane.jp/'
ID='kodomo-keizai-city'
def fetch(path):
    url=urljoin(BASE,path)
    req=Request(url,headers={'User-Agent':'Manabitane-publication-check/1.0','Cache-Control':'no-cache'})
    with urlopen(req,timeout=20) as r:
        if r.status!=200:raise ValueError(f'{url} HTTP {r.status}')
        if not r.geturl().startswith(BASE):raise ValueError('Unexpected redirect '+r.geturl())
        return r.read()
def sha(b):return hashlib.sha256(b).hexdigest()
# Wait only for the Pages deployment of the approved files to become visible.
for attempt in range(24):
    try:
        index=fetch(ID+'/index.html')
        worker=fetch(ID+'/sw.js?publication-check=rc34')
        if sha(index)!=sha((ROOT/ID/'index.html').read_bytes()) or sha(worker)!=sha((ROOT/ID/'sw.js').read_bytes()):raise ValueError('RC34 not visible yet')
        guide=fetch('guide/'+ID+'/').decode('utf-8')
        home=fetch('').decode('utf-8')
        learn=fetch('learn/').decode('utf-8')
        directory=fetch('guide/').decode('utf-8')
        assert 'data-material-id="'+ID+'"' in home and 'data-student-id="'+ID+'"' in learn
        assert 'https://manabitane.jp/guide/'+ID+'/' in directory
        assert guide.count('<video ')==3 and guide.count('class="guide-step-picture"')==3
        break
    except Exception as e:
        print('Pending deployment or HTTP check',attempt+1,type(e).__name__,str(e),flush=True)
        if attempt==23:raise
        time.sleep(10)
def check(path):
    actual=fetch(path)
    expected=(ROOT/path).read_bytes()
    if sha(actual)!=sha(expected):raise ValueError('Live file hash mismatch '+path)
    return len(actual)
# Main entry files, exact sample PDF, each app/official video and poster, and three guide stills.
critical=[ID+'/'+p for p in ['index.html','core.mjs','app.mjs','sw.js','guide.html','guide-ui.mjs','teacher.html','glossary.html','manifest.webmanifest','tutorial-media.json','docs/samples/keizai-free-sample.pdf']]
for stem in ['first-shopping','glossary','teacher-demo']:
    critical.extend([ID+'/assets/tutorial/'+stem+'.mp4',ID+'/assets/tutorial/'+stem+'-poster.png','portal/assets/demos/'+ID+'-'+stem+'.mp4','portal/assets/demos/'+ID+'-'+stem+'.png','portal/assets/demos/'+ID+'-'+stem+'.vtt'])
critical.extend(['guide/assets/steps/'+ID+f'/{i:02}.webp' for i in range(1,4)])
with ThreadPoolExecutor(max_workers=4) as pool:
    sizes=list(pool.map(check,critical))
print('PASS: live HTTPS app, official home, learner catalog, guide directory, three videos and illustrated steps; '+str(len(critical))+' files match the published commit by SHA-256; '+str(sum(sizes))+' bytes.')
