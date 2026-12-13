"""Synchronize only the official S09 subdirectory with the previously verified RC84 candidate."""
import hashlib,json,shutil,sys
from pathlib import Path
ROOT=Path.cwd()
ID='kodomo-keizai-city'
SOURCE='ef4147901ce6f747dd54ef7a97182300d11f10be'
INVENTORY_SHA='1bde9c43a85dd91c0e7a76309546864f608ab77f2acdf31303ca66a6edff0064'
pack=Path(sys.argv[1]).resolve()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def write(p,data):(ROOT/p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raw=(pack/'inventory.json').read_bytes()
assert sha(raw)==INVENTORY_SHA,'Inventory must match the verified RC84 artifact'
inv=json.loads(raw)
assert inv['commit']==SOURCE and inv['version']=='1.0.0-rc.84' and inv['site_files']==186 and inv['precache_files']==182
site=pack/'site'; paths={x['path'] for x in inv['files']}
assert len(paths)==186 and paths=={p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
for x in inv['files']:
    p=site/x['path']; assert p.stat().st_size==x['bytes'] and sha(p.read_bytes())==x['sha256'],x['path']
assert not any(x.startswith('assets/tutorial/') for x in paths)
assert 'REVIEW_ONLY.json' not in paths
target=ROOT/ID
assert target.is_dir() and not target.is_symlink()
assert "export const VERSION = '1.0.0-rc.83'" in (target/'core.mjs').read_text(),'unexpected existing official version: do not overwrite'
# Leave the old branch/commit and separately published portal guide media intact.
shutil.rmtree(target)
shutil.copytree(site,target)
assert paths=={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}
for x in inv['files']:assert sha((target/x['path']).read_bytes())==x['sha256'],x['path']
# Confirm the candidate contains only the public introduction and sample, not paid attachments.
assert {p for p in paths if p.endswith('.pdf')}=={'docs/samples/keizai-free-sample.pdf'}
model=(target/'learning-pack-model.mjs').read_text(encoding='utf-8')
assert "price:null,status:'preparing',noteUrl:'',publicationReview:null" in model
assert 'learning-pack.html' in paths and 'learning-pack-sample.html' in paths
assert not any(p.endswith(('.zip','.docx')) or 'REVIEW_ONLY' in p for p in paths)
sample=(target/'learning-pack-sample.html').read_text(encoding='utf-8')
canonical='https://manabitane.jp/kodomo-keizai-city/index.html?worksheet=S09-W01'
assert sample.count('data-pack-official-link href="'+canonical+'"')==2
assert 'kou-no1.github.io' not in sample
assert 'assets/pack-w01-qr.svg' in paths
cat=read('portal/_catalog.json')
item=next(x for x in cat['items'] if x['id']==ID)
assert item['appUrl']=='https://manabitane.jp/kodomo-keizai-city/'
item['updatedOn']='2026-12-13'
item['changeSummary']='RC84：無料印刷見本に公式URLのQRコードを追加。A4・3ページの出力を検証し、note記事・価格・購入者限定添付の確認を購入リンクの条件に追加。販売は準備中。'
evidence=item['evidence']
for i,e in enumerate(evidence):
    if e['label'].startswith('検証済みRC83'):
        evidence[i]={'label':'検証済みRC84のソースと無料教材','url':'https://github.com/Kou-no1/kodomo-keizai-city/tree/'+SOURCE}
    elif e['label'].startswith('RC83技術検証'):
        evidence[i]={'label':'RC84技術検証（全9ジョブ合格）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/49032520736'}
    elif e['label'].startswith('RC83配布検証'):
        evidence[i]={'label':'RC84配布検証（186ファイル）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/49032520736/artifacts/16641951125'}
assert any(e['url']=='https://manabitane.jp/kodomo-keizai-city/learning-pack.html' for e in evidence[:8])
assert any(e['url']=='https://manabitane.jp/kodomo-keizai-city/learning-pack-sample.html' for e in evidence[:8])
write('portal/_catalog.json',cat)
guide=read('guide/_guide-content.json')
g=guide['items'][ID]
g[1]+=' RC84の無料見本はA4・3ページで、紙面のQRコードから公式サイトで体験できます。note記事・販売価格・購入者限定添付を確認できるまで販売準備中のままです。'
write('guide/_guide-content.json',guide)
write('portal/_s09-rc84-sync.json',{'id':ID,'sourceCommit':SOURCE,'sourceRun':49032520736,'inventorySha256':INVENTORY_SHA,'version':inv['version'],'siteFiles':186,'precacheFiles':182,'files':inv['files'],'previousVersion':'1.0.0-rc.83','oldGuideMedia':'RC34 reference only; no new unapproved video published','paidPack':'preparing; noteUrl empty; price null; review null; paid attachments excluded','status':'staged-not-live'})
print('PASS: exact RC84 inventory; 186 files match; public sample QR; sale remains preparing; only S09 catalog/guide changed.')
