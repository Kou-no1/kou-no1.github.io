"""Synchronize only the official S09 subdirectory with the previously verified RC83 candidate."""
import hashlib,json,shutil,sys
from pathlib import Path
ROOT=Path.cwd()
ID='kodomo-keizai-city'
SOURCE='b4407bf0c788a11812bbc645659a32cb2f5074d6'
INVENTORY_SHA='f918b9c99016110f52e9e93d678ce4936703b90e0e8e81ef91c1133a804ff58f'
pack=Path(sys.argv[1]).resolve()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def write(p,data):(ROOT/p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raw=(pack/'inventory.json').read_bytes()
assert sha(raw)==INVENTORY_SHA,'Inventory must match the verified RC83 artifact'
inv=json.loads(raw)
assert inv['commit']==SOURCE and inv['version']=='1.0.0-rc.83' and inv['site_files']==185 and inv['precache_files']==181
site=pack/'site'; paths={x['path'] for x in inv['files']}
assert len(paths)==185 and paths=={p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
for x in inv['files']:
    p=site/x['path']; assert p.stat().st_size==x['bytes'] and sha(p.read_bytes())==x['sha256'],x['path']
assert not any(x.startswith('assets/tutorial/') for x in paths)
assert 'REVIEW_ONLY.json' not in paths
target=ROOT/ID
assert target.is_dir() and not target.is_symlink()
assert "export const VERSION = '1.0.0-rc.82'" in (target/'core.mjs').read_text(),'unexpected existing official version: do not overwrite'
# Leave the old branch/commit and separately published portal guide media intact.
shutil.rmtree(target)
shutil.copytree(site,target)
assert paths=={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}
for x in inv['files']:assert sha((target/x['path']).read_bytes())==x['sha256'],x['path']
# Confirm the candidate contains only the public introduction and sample, not paid attachments.
assert {p for p in paths if p.endswith('.pdf')}=={'docs/samples/keizai-free-sample.pdf'}
model=(target/'learning-pack-model.mjs').read_text(encoding='utf-8')
assert "status:'preparing',noteUrl:''" in model
assert 'learning-pack.html' in paths and 'learning-pack-sample.html' in paths
assert not any(p.endswith(('.zip','.docx')) or 'REVIEW_ONLY' in p for p in paths)
cat=read('portal/_catalog.json')
item=next(x for x in cat['items'] if x['id']==ID)
assert item['appUrl']=='https://manabitane.jp/kodomo-keizai-city/'
item['updatedOn']='2026-12-12'
item['changeSummary']='RC83：RC82の職業・自由経営・学年別ストーリー・授業案に加え、家庭・先生向け印刷教材の紹介と無料見本を追加。教材セットの販売は準備中。'
item['evidence'][0]={'label':'検証済みRC83のソースと無料教材','url':'https://github.com/Kou-no1/kodomo-keizai-city/tree/'+SOURCE}
item['evidence'][2]={'label':'RC83技術検証（全9ジョブ合格）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/48976844066'}
for i,e in enumerate(item['evidence']):
    if e['label'].startswith('無料見本PDF'):
        item['evidence'][i]={'label':'無料見本（A4・3ページ、印刷・PDF保存）','url':'https://manabitane.jp/kodomo-keizai-city/learning-pack-sample.html'}
    elif e['label'].startswith('RC82配布検証'):
        item['evidence'][i]={'label':'RC83配布検証（185ファイル）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/48976844066/artifacts/16617218770'}
item['evidence'].append({'label':'家庭・先生向け教材セットの紹介（販売準備中）','url':'https://manabitane.jp/kodomo-keizai-city/learning-pack.html'})
write('portal/_catalog.json',cat)
guide=read('guide/_guide-content.json')
g=guide['items'][ID]
g[1]+=' RC83では無料見本の印刷・PDF保存と、14ワーク・26ページの家庭・授業向け教材紹介を追加しました。教材セットは販売準備中で、購入はまだできません。アプリは引き続き無料です。'
write('guide/_guide-content.json',guide)
write('portal/_s09-rc83-sync.json',{'id':ID,'sourceCommit':SOURCE,'sourceRun':48976844066,'inventorySha256':INVENTORY_SHA,'version':inv['version'],'siteFiles':185,'precacheFiles':181,'files':inv['files'],'previousVersion':'1.0.0-rc.82','oldGuideMedia':'RC34 reference only; no new unapproved video published','paidPack':'preparing; noteUrl empty; paid attachments excluded','status':'staged-not-live'})
print('PASS: exact RC83 inventory; 185 files match; public sample only; only S09 catalog/guide changed.')
