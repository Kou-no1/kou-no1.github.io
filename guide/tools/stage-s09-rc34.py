"""Stage the exact S09 RC34 verified runtime and official guide assets. Local checkout only."""
import hashlib,json,shutil,subprocess,sys
from pathlib import Path
root=Path.cwd()
pack=Path(sys.argv[1]).resolve()
source=Path(sys.argv[2]).resolve()
inv=json.loads((pack/'release-inventory.json').read_text())
assert inv['version']=='1.0.0-rc.34' and len(inv['files'])==141 and inv['totalBytes']==8418095
id='kodomo-keizai-city'
target=root/id
assert not target.exists(), 'Refuse to overwrite existing app'
shutil.copytree(pack/'site',target)
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
actual={p.relative_to(target).as_posix() for p in target.rglob('*') if p.is_file()}
assert actual=={x['path'] for x in inv['files']}
for f in inv['files']:
    p=target/f['path']
    assert p.stat().st_size==f['bytes'] and sha(p)==f['sha256'],f['path']
# Check each packaged file against the exact already-reviewed runtime staging commit.
staging=source/'verified-runtime'
assert {p.relative_to(staging).as_posix() for p in staging.rglob('*') if p.is_file()}==actual
for f in inv['files']:
    assert sha(staging/f['path'])==f['sha256'],f['path']
cat=json.loads((root/'portal/_catalog.json').read_text())
item=next(x for x in cat['items'] if x['id']==id)
videos=json.loads((target/'tutorial-media.json').read_text())
assert videos['status']=='reviewed'
for row in videos['videos']:
    stem=id+'-'+row['id']
    for src,dst in [(row['src'],stem+'.mp4'),(row['poster'],stem+'.png'),(row['captions'],stem+'.vtt')]:
        out=root/'portal/assets/demos'/dst
        assert not out.exists()
        shutil.copyfile(target/src,out)
        assert sha(out)==sha(target/src)
    subprocess.run(['ffmpeg','-v','error','-i',str(root/'portal/assets/demos'/(stem+'.mp4')),'-f','null','-'],check=True)
# Three stills from the reviewed actual-screen recording; no generated mock screen.
folder=root/'guide/assets/steps'/id
folder.mkdir(parents=True,exist_ok=False)
rows=[]
for n,(ts,alt) in enumerate([(2.0,'W01から20コインのおつかいを始める画面'),(14.0,'水とパンを選んで代金10Cと残額を確かめる画面'),(31.0,'おつりが合ったことを確認し、記録を残す画面')],1):
    file=folder/f'{n:02}.webp'
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(ts),'-i',str(target/'assets/tutorial/first-shopping.mp4'),'-frames:v','1','-vf','scale=1064:600','-c:v','libwebp','-quality','90',str(file)],check=True)
    assert file.is_file() and file.stat().st_size>1000
    rows.append({'path':'/'+file.relative_to(root).as_posix(),'alt':alt,'time':ts,'sha256':sha(file)})
p=root/'guide/_illustrated-steps.json'
d=json.loads(p.read_text())
assert id not in d['items']
d['items'][id]={'steps':rows,'sourceCommit':'04b3456dc7601edcfa3c1b141ad4634dcc9a86bd','sourceRun':48687257353,'previousDemo':None,'newDemo':item['demo'],'duration':34,'mediaSha256':{ext:sha(root/'portal/assets/demos'/(id+'-first-shopping.'+ext)) for ext in ['mp4','png','vtt']},'captionCorrection':None}
p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Verified 141 identical runtime files; 3 portal MP4s, posters, captions and 3 real-screen stills.')
