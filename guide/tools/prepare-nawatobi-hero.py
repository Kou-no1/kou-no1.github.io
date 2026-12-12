"""Restore and verify only user-supplied, approved media; do not store the source share link."""
import hashlib,json,shutil,subprocess,tempfile,zlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
TRANSFER=ROOT/".nawatobi-media-transfer"
OUT=ROOT/"guide/nawatobi-card/assets/hero"
PLAN=json.loads((ROOT/"guide/nawatobi-card/hero-source-manifest.json").read_text())
RESULT=OUT/"manifest.json"
def sha(b):return hashlib.sha256(b).hexdigest()
def gitsha(b):return hashlib.sha1(f"blob {len(b)}\0".encode()+b).hexdigest()
def run(*args):subprocess.run(args,check=True)
def probe(p):
    m=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(p)],text=True))
    return m,next(x for x in m["streams"] if x["codec_type"]=="video")
if not RESULT.exists():
    OUT.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        tmp=Path(tmp)
        for item in PLAN["items"]:
            parts=[]
            for c in item["chunks"]:
                b=(TRANSFER/c["path"]).read_bytes();assert gitsha(b)==c["sha"],c["path"];parts.append(b)
            b=b"".join(parts)[item["skip"]:item["skip"]+item["size"]]
            assert len(b)==item["size"]
            data=zlib.decompress(b,wbits=-15)
            assert len(data)==item["outputSize"] and sha(data)==item["sha256"],item["name"]
            (tmp/item["name"]).write_bytes(data)
        shutil.copyfile(tmp/"hero-desktop.mp4",OUT/"hero-desktop.mp4")
        run("ffmpeg","-v","error","-nostdin","-y","-i",str(tmp/"hero-mobile.mp4"),"-an","-vf","scale=720:900:flags=lanczos","-c:v","libx264","-preset","medium","-crf","23","-pix_fmt","yuv420p","-threads","2","-movflags","+faststart",str(OUT/"hero-mobile.mp4"))
        for name,dim in [("poster-desktop.webp","1680:720"),("poster-mobile.webp","720:900")]:
            run("ffmpeg","-v","error","-nostdin","-y","-i",str(tmp/name),"-vf","scale="+dim+":flags=lanczos","-frames:v","1","-c:v","libwebp","-quality","82",str(OUT/name))
    result={"sourceArchive":"digital-nawatobi-hero.zip","sourceArchiveSha256":PLAN["archiveSha256"],"assets":{}}
    for item in PLAN["items"]:
        p=OUT/item["name"];m,v=probe(p)
        result["assets"][item["name"]]={"sourceSha256":item["sha256"],"sha256":sha(p.read_bytes()),"bytes":p.stat().st_size,"width":v["width"],"height":v["height"],"codec":v["codec_name"],"duration":float(m["format"]["duration"]) if p.suffix==".mp4" else None}
    RESULT.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
result=json.loads(RESULT.read_text())
assert result["sourceArchiveSha256"]==PLAN["archiveSha256"]
sizes={"hero-desktop.mp4":(1680,720),"hero-mobile.mp4":(720,900),"poster-desktop.webp":(1680,720),"poster-mobile.webp":(720,900)}
assert set(result["assets"])==set(sizes)
for name,dim in sizes.items():
    p=OUT/name;meta=result["assets"][name];m,v=probe(p)
    assert sha(p.read_bytes())==meta["sha256"] and p.stat().st_size==meta["bytes"]
    assert (v["width"],v["height"])==dim
    if p.suffix==".mp4":
        assert v["codec_name"]=="h264" and v["pix_fmt"]=="yuv420p"
        assert abs(float(m["format"]["duration"])-12)<.15
        assert not any(s["codec_type"]=="audio" for s in m["streams"])
        run("ffmpeg","-v","error","-xerror","-nostdin","-i",str(p),"-f","null","-")
    else:assert v["codec_name"]=="webp"
if TRANSFER.exists():shutil.rmtree(TRANSFER)
print(json.dumps(result,ensure_ascii=False,indent=2))
