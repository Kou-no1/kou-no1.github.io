"""Stage visually reviewed recordings and stills on the unpublished release branch."""
import hashlib
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
PLAN=json.loads((ROOT/"guide/_illustrated-release-plan.json").read_text(encoding="utf-8"))
INPUT=Path(sys.argv[1]).resolve()
EXTS=("mp4","vtt","webp")

def load(p):return json.loads(p.read_text(encoding="utf-8"))
def write(p,x):p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def ff(*args):subprocess.run(["ffmpeg","-v","error","-nostdin","-y",*map(str,args)],check=True)
def probe(p):
    return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)],text=True))
def seconds(s):
    h,m,sec=s.split(":");return int(h)*3600+int(m)*60+float(sec)

catpath=ROOT/"portal/_catalog.json"
cat=load(catpath)
guidepath=ROOT/"guide/_guide-content.json"
guide=load(guidepath)
credits=ROOT/"portal/assets/demos/credits.txt"
out={"schemaVersion":1,"sourceRun":PLAN["sourceRun"],"status":"release_candidate_browser_review","items":{}}
for id,item in PLAN["items"].items():
    source=INPUT/("first-use-video-"+id)
    c=source/"candidate"
    metadata=load(c/"candidate.json")
    capture=load(source/"capture.json")
    assert capture["version"]["commit"]==item["version"],id
    assert capture["public_url"]=="https://manabitane.jp/"+id+"/",id
    assert metadata["id"]==id,id
    for ext,expected in zip(EXTS,item["hashes"]):
        name=id+"."+ext
        assert sha(c/name)==expected and metadata["files"][name]==expected,(id,ext)
    entry=next(x for x in cat["items"] if x["id"]==id)
    assert entry["appUrl"]==capture["public_url"],id
    old=entry["demo"].copy()
    assetroot=ROOT/"portal/assets/demos"
    prefix=id+"-first-use-v2"
    new={ext:assetroot/(prefix+"."+ext) for ext in EXTS}
    assert not any(p.exists() for p in new.values()),id
    # Preserve original release files. Change only references to these new filenames.
    if id=="english-station":
        vtt=(c/(id+".vtt")).read_text(encoding="utf-8")
        assert vtt.count("知っていた")==1
        vtt=vtt.replace("知っていた","合っていた")
        new["vtt"].write_text(vtt,encoding="utf-8")
        # Redraw only the final independent subtitle band, never the app screen.
        cues=list(re.finditer(r"(\d\d:\d\d:\d\d\.\d+) --> (\d\d:\d\d:\d\d\.\d+)\n([^\n]+)\n([^\n]+)",vtt))
        assert len(cues)==3
        a,b=map(seconds,cues[-1].groups()[:2])
        line1="03　"+cues[-1].group(3)
        line2=cues[-1].group(4)
        with tempfile.TemporaryDirectory() as temp:
            p1=Path(temp)/"line1.txt";p2=Path(temp)/"line2.txt"
            p1.write_text(line1,encoding="utf-8");p2.write_text(line2,encoding="utf-8")
            font="/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
            assert Path(font).is_file()
            enable=f"between(t,{a:.3f},{b:.3f})"
            vf=f"drawbox=x=0:y=604:w=1280:h=116:color=0x10171a:t=fill:enable='{enable}',drawtext=fontfile={font}:textfile={p1}:fontsize=46:fontcolor=white:x=(w-tw)/2:y=608:enable='{enable}',drawtext=fontfile={font}:textfile={p2}:fontsize=46:fontcolor=white:x=(w-tw)/2:y=660:enable='{enable}'"
            ff("-i",c/(id+".mp4"),"-map","0:v:0","-an","-vf",vf,"-c:v","libx264","-preset","fast","-crf","20","-pix_fmt","yuv420p","-movflags","+faststart",new["mp4"])
        shutil.copyfile(c/(id+".webp"),new["webp"])
    else:
        for ext in EXTS:shutil.copyfile(c/(id+"."+ext),new[ext])
    media=probe(new["mp4"])
    stream=next(s for s in media["streams"] if s["codec_type"]=="video")
    duration=float(media["format"]["duration"])
    assert (stream["width"],stream["height"],stream["codec_name"])==(1280,720,"h264")
    assert not any(s["codec_type"]=="audio" for s in media["streams"])
    assert abs(duration-float(metadata["duration"]))<.25
    folder=ROOT/"guide/assets/steps"/id
    folder.mkdir(parents=True,exist_ok=True)
    steps=[]
    for n,(timestamp,label,body,alt) in enumerate(item["shots"],1):
        p=folder/f"{n:02}.webp"
        assert 0<timestamp<duration
        ff("-ss",timestamp,"-i",new["mp4"],"-frames:v","1","-vf","crop=1064:600:108:0","-c:v","libwebp","-q:v","90",p)
        image=probe(p)["streams"][0]
        assert (image["width"],image["height"])==(1064,600)
        steps.append({"path":"/"+p.relative_to(ROOT).as_posix(),"alt":alt,"time":timestamp,"sha256":sha(p)})
    guide["items"][id][0]=[label+"｜"+body for _,label,body,_ in item["shots"]]
    entry["demo"]["src"]="/"+new["mp4"].relative_to(ROOT).as_posix()
    entry["demo"]["poster"]="/"+new["webp"].relative_to(ROOT).as_posix()
    out["items"][id]={"steps":steps,"sourceCommit":item["version"],"sourceRun":PLAN["sourceRun"],"previousDemo":old,"newDemo":entry["demo"],"duration":duration,"mediaSha256":{ext:sha(p) for ext,p in new.items()},"sourceMediaSha256":dict(zip(EXTS,item["hashes"])),"captionCorrection":"知っていた → 合っていた" if id=="english-station" else None}
write(catpath,cat)
write(guidepath,guide)
write(ROOT/"guide/_illustrated-steps.json",out)
with credits.open("a",encoding="utf-8") as f:
    f.write("\n2026-12-11 初回操作の改訂動画・実画面ガイド（8作品）\n")
    f.write("上記各作品の公開版の素材出典を引き継ぎ、同じ確認済みソース版の操作映像から各3枚の実画面を抜粋しています。動画の画面と教材図版は従来記載のライセンスに従います。\n")
    for id,item in PLAN["items"].items():f.write(f"{id}: https://github.com/Kou-no1/{id}/tree/{item['version']}\n")
print("Prepared",len(out["items"]),"videos and",sum(len(x["steps"]) for x in out["items"].values()),"verified stills")
