"""Synchronize only the official S09 subdirectory with the previously verified RC82 candidate."""
import hashlib,json,shutil,sys
from pathlib import Path
ROOT=Path.cwd()
ID='kodomo-keizai-city'
SOURCE='b2793b5d6075dda40efcc812fd1f6dc852c91f26'
INVENTORY_SHA='1b3d67964dd8b5b3b12c66c2776d4a81725b44a6a4d52f4b4cbe1b78aaf57697'
pack=Path(sys.argv[1]).resolve()
def sha(b):return hashlib.sha256(b).hexdigest()
def read(p):return json.loads((ROOT/p).read_text(encoding='utf-8'))
def write(p,data):(ROOT/p).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
raw=(pack/'inventory.json').read_bytes()
assert sha(raw)==INVENTORY_SHA,'Inventory must match the verified RC82 artifact'
inv=json.loads(raw)
assert inv['commit']==SOURCE and inv['version']=='1.0.0-rc.82' and inv['site_files']==179 and inv['precache_files']==175
site=pack/'site'; paths={x['path'] for x in inv['files']}
assert len(paths)==179 and paths=={p.relative_to(site).as_posix() for p in site.rglob('*') if p.is_file()}
for x in inv['files']:
    p=site/x['path']; assert p.stat().st_size==x['bytes'] and sha(p.read_bytes())==x['sha256'],x['path']
assert not any(x.startswith('assets/tutorial/') for x in paths)
assert 'REVIEW_ONLY.json' not in paths
target=ROOT/ID
assert target.is_dir() and not target.is_symlink()
assert "export const VERSION = '1.0.0-rc.34'" in (target/'core.mjs').read_text(),'unexpected existing official version: do not overwrite'
# Leave the old branch/commit and separately published portal guide media intact.
shutil.rmtree(target)
shutil.copytree(site,target)
assert paths=={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}
for x in inv['files']:assert sha((target/x['path']).read_bytes())==x['sha256'],x['path']
cat=read('portal/_catalog.json')
item=next(x for x in cat['items'] if x['id']==ID)
assert item['appUrl']=='https://manabitane.jp/kodomo-keizai-city/'
item['description']='架空の街で買い物・銀行・税・物流・貿易を体験。7つの役割、5日間の自由経営、学年別ストーリーで選んだ理由を説明しよう。'
item['updatedOn']='2026-12-12'
item['changeSummary']='RC82：職業・イベント研究所、5日間の自由経営、24種類のまなびパスポート、学年別8章、授業案と印刷ワーク、保存・読み上げを追加。'
item['evidence'][0]={'label':'検証済みRC82のソースと無料教材','url':'https://github.com/Kou-no1/kodomo-keizai-city/tree/'+SOURCE}
item['evidence'][2]={'label':'RC82技術検証（全9ジョブ合格）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/48968545984'}
item['evidence'].append({'label':'RC82配布検証（179ファイル）','url':'https://github.com/Kou-no1/kodomo-keizai-city/actions/runs/48968545984/artifacts/16614647257'})
item['evidence'].append({'label':'学年別ストーリーと授業準備','url':'https://manabitane.jp/kodomo-keizai-city/learning-stories.html?mode=teacher'})
# Existing previously published portal videos are clearly marked as old UI.
for v in [item['demo'],*item.get('additionalDemos',[])]:v['label']='旧版RC34の操作例：'+v['label']
for im in item['images']:
    if im['kind']=='screenshot':im['alt']='旧版RC34の実画面：'+im['alt']
write('portal/_catalog.json',cat)
guide=read('guide/_guide-content.json')
g=guide['items'][ID]
g[0]=['おつかいをはじめる｜アプリの買い物通りか、W01の入口から体験を始めます。','水とパンをかごへ｜水4C、パン6Cを1つずつ選び、代金10Cと残額を確かめてレジへ進みます。','おつりを確かめる｜20Cを選び、おつりトレーで10Cを作って確かめます。結果を振り返り、記録を残します。']
g[1]+=' RC82では職業・イベント研究所、5日間の自由経営、学年別ストーリー、まなびパスポート、先生向け印刷ワークも利用できます。掲載中の図と動画は旧版RC34の操作例であり、現在の画面とは一部異なります。'
g[2]+=' RC82の更新は従来の保存キーを維持しています。自由経営と振り返りスタンプは専用の保存枠で別管理します。'
write('guide/_guide-content.json',guide)
ill=read('guide/_illustrated-steps.json')
for row in ill['items'][ID]['steps']:row['alt']='旧版RC34の操作例：'+row['alt']
write('guide/_illustrated-steps.json',ill)
write('portal/_s09-rc82-sync.json',{'id':ID,'sourceCommit':SOURCE,'sourceRun':48968545984,'sourcePagesRun':48971213143,'inventorySha256':INVENTORY_SHA,'version':inv['version'],'siteFiles':179,'precacheFiles':175,'files':inv['files'],'previousVersion':'1.0.0-rc.34','oldGuideMedia':'RC34 reference only; no new unapproved video published','status':'staged-not-live'})
print('PASS: exact previously verified RC82 inventory; 179 files match; only S09 catalog/guide changed.')
