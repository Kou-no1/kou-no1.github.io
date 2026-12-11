"""Stage hash-pinned, visually reviewed videos and real-screen stills; preserve earlier batches."""
import hashlib,json,shutil,subprocess,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
PLAN=json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
INPUT=Path(sys.argv[2]).resolve()
EXTS=("mp4","vtt","webp")
def read(p):return json.loads(p.read_text(encoding="utf-8"))
def write(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def probe(p):return json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)],text=True))
def ff(*args):subprocess.run(["ffmpeg","-v","error","-nostdin","-y",*map(str,args)],check=True)
catpath=ROOT/"portal/_catalog.json"
guidepath=ROOT/"guide/_guide-content.json"
recordpath=ROOT/"guide/_illustrated-steps.json"
cat,guide,record=map(read,(catpath,guidepath,recordpath))
crop=PLAN["crop"]
added={}
for id,item in PLAN["items"].items():
    assert id not in record["items"],id
    source=INPUT/(PLAN["artifactPrefix"]+id)
    c=source/"candidate"
    capture=read(source/"capture.json")
    meta=read(c/"candidate.json")
    assert capture["version"]["commit"]==item["version"] and capture["public_url"]=="https://manabitane.jp/"+id+"/",id
    assert meta["id"]==id and meta["appUrl"]==capture["public_url"],id
    for ext,expected in zip(EXTS,item["hashes"]):
        name=id+"."+ext
        assert sha(c/name)==expected and meta["files"][name]==expected,(id,ext)
    entry=next(x for x in cat["items"] if x["id"]==id)
    assert entry["appUrl"]==capture["public_url"],id
    previous=entry["demo"].copy()
    new={ext:ROOT/"portal/assets/demos"/(id+"-first-use-v21."+ext) for ext in EXTS}
    assert not any(p.exists() for p in new.values()),id
    for ext in EXTS:shutil.copyfile(c/(id+"."+ext),new[ext])
    media=probe(new["mp4"]);stream=next(s for s in media["streams"] if s["codec_type"]=="video")
    duration=float(media["format"]["duration"])
    assert (stream["width"],stream["height"],stream["codec_name"])==(1280,720,"h264"),id
    assert not any(s["codec_type"]=="audio" for s in media["streams"])
    assert abs(duration-float(meta["duration"]))<.25
    folder=ROOT/"guide/assets/steps"/id
    folder.mkdir(parents=True,exist_ok=True)
    steps=[]
    for n,(timestamp,label,body,alt) in enumerate(item["shots"],1):
        p=folder/f"{n:02}.webp"
        assert 0<timestamp<duration and not p.exists()
        ff("-ss",timestamp,"-i",new["mp4"],"-frames:v","1","-vf",f"crop={crop['width']}:{crop['height']}:{crop['x']}:{crop['y']}","-c:v","libwebp","-q:v","90",p)
        img=probe(p)["streams"][0]
        assert (img["width"],img["height"])==(crop["width"],crop["height"]),id
        steps.append({"path":"/"+p.relative_to(ROOT).as_posix(),"alt":alt,"time":timestamp,"width":img["width"],"height":img["height"],"sha256":sha(p)})
    assert len(steps)==3
    guide["items"][id][0]=[label+"｜"+body for _,label,body,_ in item["shots"]]
    entry["demo"]["src"]="/"+new["mp4"].relative_to(ROOT).as_posix()
    entry["demo"]["poster"]="/"+new["webp"].relative_to(ROOT).as_posix()
    added[id]={"steps":steps,"sourceCommit":item["version"],"sourceRun":PLAN["sourceRun"],"previousDemo":previous,"newDemo":entry["demo"],"duration":duration,"mediaSha256":{ext:sha(p) for ext,p in new.items()},"sourceMediaSha256":dict(zip(EXTS,item["hashes"]))}
record["items"].update(added)
record.setdefault("batches",[]).append({"id":PLAN["batch"],"sourceRun":PLAN["sourceRun"],"sourceCommit":PLAN["sourceCommit"],"items":list(added),"status":"release_candidate_browser_review","reviewScope":PLAN["reviewScope"],"physicalDevices":"not tested"})
record["status"]="additional_batch_browser_review"
write(catpath,cat);write(guidepath,guide);write(recordpath,record)
with (ROOT/"portal/assets/demos/credits.txt").open("a",encoding="utf-8") as f:
    f.write("\n2026-12-11 初回操作の改訂動画・実画面ガイド（"+PLAN["batch"]+"）\n")
    f.write("既存の作品別出典・ライセンスを引き継いで実画面を抜粋。読書・観察の記録は架空の見本。肖像は想像図。動画右下にまなびたねのクレジットを追加。\n")
    for id,item in PLAN["items"].items():f.write(f"{id}: https://github.com/Kou-no1/{id}/tree/{item['version']}\n")
print("Prepared",len(added),"videos and",sum(len(x["steps"]) for x in added.values()),"stills; cumulative",len(record["items"]))
