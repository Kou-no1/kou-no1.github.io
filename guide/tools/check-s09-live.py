"""Verify the official S09 runtime against the exact approved RC90 inventory."""
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.parse import urljoin
from concurrent.futures import ThreadPoolExecutor
import hashlib,json,time
ROOT=Path(__file__).resolve().parents[2]
BASE='https://manabitane.jp/'
ID='kodomo-keizai-city'
def fetch(path):
    url=urljoin(BASE,path)
    req=Request(url,headers={'User-Agent':'Manabitane-publication-check/1.0','Cache-Control':'no-cache'})
    with urlopen(req,timeout=20) as r:
        if r.status!=200 or not r.geturl().startswith(BASE):raise ValueError('Unexpected response '+r.geturl())
        return r.read()
def sha(b):return hashlib.sha256(b).hexdigest()
manifest=ROOT/'portal/_s09-rc90-sync.json'
assert manifest.exists(),'missing verified release inventory'
inv=json.loads(manifest.read_text(encoding='utf-8'))
assert inv['version']=='1.0.0-rc.90' and inv['siteFiles']==200 and len(inv['files'])==200
rows=inv['files']
for attempt in range(24):
    try:
        for name in ['index.html','core.mjs','sw.js','learning-pack.html','learning-pack-sample.html','learning-pack-model.mjs','learning-pack-sale-config.mjs','assets/pack-w01-qr.svg','shop-pack.html','shop-pack-model.mjs','shop-pack-sample.html','class-pack.html','class-pack-model.mjs','class-pack-sample.html','pack-catalog.html']:
            row=next(x for x in rows if x['path']==name)
            assert sha(fetch(ID+'/'+name+'?publication-check=rc90'))==row['sha256'],name
        guide=fetch('guide/'+ID+'/').decode('utf-8')
        home=fetch('').decode('utf-8')
        learn=fetch('learn/').decode('utf-8')
        directory=fetch('guide/').decode('utf-8')
        assert 'data-material-id="'+ID+'"' in home and 'data-student-id="'+ID+'"' in learn
        assert 'https://manabitane.jp/guide/'+ID+'/' in directory
        assert 'RC90' in guide and '旧版RC34' in guide and '最新の販売状況・価格・購入方法は教材紹介ページで確認してください。' in guide,'guide sale-status source missing'
        assert 'id="s09-learning-pack"' in guide,'official guide pack CTA section missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/learning-pack.html"' in guide,'official guide pack link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/learning-pack-sample.html"' in guide,'official guide sample link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/shop-pack.html"' in guide,'second pack link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/shop-pack-sample.html"' in guide,'second sample link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/class-pack.html"' in guide,'third pack link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/class-pack-sample.html"' in guide,'third sample link missing'
        assert 'href="https://manabitane.jp/kodomo-keizai-city/pack-catalog.html"' in guide
        break
    except Exception as e:
        print('Pending deployment or HTTP check',attempt+1,str(e),flush=True)
        if attempt==23:raise
        time.sleep(10)
def check(row):
    rel=row['path']; data=fetch(ID+'/'+rel+'?publication-check=rc90')
    assert len(data)==row['bytes'] and sha(data)==row['sha256'],rel
    return len(data)
# .nojekyll controls Pages building and need not be publicly served.
with ThreadPoolExecutor(max_workers=6) as pool:sizes=list(pool.map(check,[r for r in rows if r['path']!='.nojekyll']))
print('PASS: public official S09 RC90; all '+str(len(sizes))+' served runtime files match the verified inventory; '+str(sum(sizes))+' bytes; catalog and guide routes match.')
