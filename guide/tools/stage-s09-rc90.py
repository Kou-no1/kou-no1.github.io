"""Synchronize only the official S09 subdirectory with the previously verified RC90 candidate."""
import hashlib,json,shutil,sys
from pathlib import Path
ROOT=Path.cwd()
ID='kodomo-keizai-city'
SOURCE='543ed56504c5e0eac5dc66bd6772707a7e82db13'
INVENTORY_SHA='9f6906747fbdfa80c5ff7eb413f194afeaf1887996e5c990e4b6f01824d21bd5'
pack=Path(sys.argv[1]).resolve()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def write(p,data):(ROOT/p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raw=(pack/'inventory.json').read_bytes()
assert sha(raw)==INVENTORY_SHA,'Inventory must match the verified RC90 artifact'
inv=json.loads(raw)
assert inv['commit']==SOURCE and inv['version']=='1.0.0-rc.90' and inv['site_files']==200 and inv['precache_files']==196
site=pack/'site'; paths={x['path'] for x in inv['files']}
assert len(paths)==200 and paths=={p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
for x in inv['files']:
    p=site/x['path']; assert p.stat().st_size==x['bytes'] and sha(p.read_bytes())==x['sha256'],x['path']
assert not any(x.startswith('assets/tutorial/') for x in paths)
assert 'REVIEW_ONLY.json' not in paths
target=ROOT/ID
assert target.is_dir() and not target.is_symlink()
assert "export const VERSION = '1.0.0-rc.89'" in (target/'core.mjs').read_text(),'unexpected existing official version: do not overwrite'
# Leave the old branch/commit and separately published portal guide media intact.
shutil.rmtree(target)
shutil.copytree(site,target)
assert paths=={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}
for x in inv['files']:assert sha((target/x['path']).read_bytes())==x['sha256'],x['path']
# Confirm the candidate contains only the public introduction and sample, not paid attachments.
assert {p for p in paths if p.endswith('.pdf')}=={'docs/samples/keizai-free-sample.pdf'}
model=(target/'learning-pack-model.mjs').read_text(encoding='utf-8')
assert "import {SALE_CONFIG} from './learning-pack-sale-config.mjs';" in model
assert '...SALE_CONFIG' in model
assert "export const PACK_REVISION='S09-PACK-01-RC83-official-qr-r2';" in model
config=(target/'learning-pack-sale-config.mjs').read_text(encoding='utf-8')
sales=json.loads(config.split('export const PACK_SALE_CONFIGS=Object.freeze(',1)[1].split(');',1)[0])
assert sales=={k:{'status':'preparing','price':None,'noteUrl':'','publicationReview':None} for k in ['S09-PACK-01','S09-PACK-02','S09-PACK-03']}
assert 'learning-pack-sale-config.mjs' in paths
assert not any(p.startswith(('scripts/','tests/')) for p in paths)
assert 'learning-pack.html' in paths and 'learning-pack-sample.html' in paths
assert not any(p.endswith(('.zip','.docx')) or 'REVIEW_ONLY' in p for p in paths)
sample=(target/'learning-pack-sample.html').read_text(encoding='utf-8')
canonical='https://manabitane.jp/kodomo-keizai-city/index.html?worksheet=S09-W01'
assert sample.count('data-pack-official-link href="'+canonical+'"')==2
assert 'kou-no1.github.io' not in sample
assert 'assets/pack-w01-qr.svg' in paths
assert {'shop-pack.html','shop-pack-model.mjs','shop-pack-ui.mjs','shop-pack-sample.html','shop-pack-sample.mjs'} <= paths
shop=(target/'shop-pack-model.mjs').read_text(encoding='utf-8')
assert "revision:'S09-PACK-02-R1',...saleConfigFor('S09-PACK-02')" in shop
assert {'class-pack.html','class-pack-model.mjs','class-pack-ui.mjs','class-pack-sample.html','class-pack-sample.mjs'} <= paths
class_pack=(target/'class-pack-model.mjs').read_text(encoding='utf-8')
assert "revision:'S09-PACK-03-R1',...saleConfigFor('S09-PACK-03')" in class_pack
cat=read('portal/_catalog.json')
item=next(x for x in cat['items'] if x['id']==ID)
assert item['appUrl']=='https://manabitane.jp/kodomo-keizai-city/'
item['updatedOn']='2026-12-13'
item['changeSummary']='RC90：3商品の教材総合ページを追加。目的・学年・無料見本を比較できます。'
evidence=item['evidence']
for i,e in enumerate(evidence):
    if e['label'].startswith('検証済みRC89'):
        evidence[i]={'label':'検証済みRC90のソースと無料教材','url':'https://github.com/Kou-no1/kodomo-keizai-city/tree/'+SOURCE}
    elif e['label'].startswith('RC89技術検証'):
        evidence[i]={'label':'RC90技術検証（全9ジョブ合格）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/49096933919'}
    elif e['label'].startswith('RC89配布検証'):
        evidence[i]={'label':'RC90配布検証（200ファイル）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/49096933919/artifacts/16669232305'}
assert any(e['url']=='https://manabitane.jp/kodomo-keizai-city/learning-pack.html' for e in evidence[:8])
assert any(e['url']=='https://manabitane.jp/kodomo-keizai-city/learning-pack-sample.html' for e in evidence[:8])
assert any(e['url'].endswith('/shop-pack.html') for e in evidence)
assert any(e['url'].endswith('/class-pack.html') for e in evidence)
assert len({e['url'] for e in evidence})==len(evidence)
assert {'pack-catalog.html','pack-catalog.mjs','pack-catalog.css'} <= paths
evidence.insert(0,{'label':'3商品の教材総合ページ','url':item['appUrl']+'pack-catalog.html'})
write('portal/_catalog.json',cat)
guide=read('guide/_guide-content.json')
g=guide['items'][ID]
assert '最新の販売状況・価格・購入方法は教材紹介ページで確認してください。' in g[1]
g[1]+=' RC90では3商品の教材総合ページを追加しました。'
write('guide/_guide-content.json',guide)
write('portal/_s09-rc90-sync.json',{'id':ID,'sourceCommit':SOURCE,'sourceRun':49096933919,'inventorySha256':INVENTORY_SHA,'version':inv['version'],'siteFiles':200,'precacheFiles':196,'files':inv['files'],'previousVersion':'1.0.0-rc.89','oldGuideMedia':'RC34 reference only; no new unapproved video published','paidPack':'preparing; noteUrl empty; price null; review null; paid attachments excluded','status':'staged-not-live'})
print('PASS: exact RC90 inventory; 200 files match; independent sale config preparing; only S09 catalog/guide changed.')
