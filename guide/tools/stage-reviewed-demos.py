"""Stage the three previously reviewed real-screen videos. No production publication."""
import hashlib
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[2]
SOURCE=Path(sys.argv[1]).resolve()
APP={
 "denki-no-hoshi": {
   "commit":"4601f973d82dda3547ef63e4fce43778a6749ea0",
   "mp4":"1813176247549fa8c25b1f28178c0649502ddea17ee48b60d1bcc24c3e63dddb",
   "webp":"9f2e691738cf58098665b491f6b93801422b5fa5fbe089b554ca9b885cd9df82",
   "vtt":"67200889747fa1962e378bc1c399cec8b7a7703246df3403ecfb39f4d7039639",
   "label":"小3の回路で電池と豆電球をつなぎ、比較実験室で電池のつなぎ方による違いを調べる操作例"
 },
 "uchu-scale": {
   "commit":"71c6b4bfd71a011d995a102a4313c6fa77902f84",
   "mp4":"be0b8d7972351fdb1fe5141b945d559ab652d94c040608dc11f9ddc1a2acb913",
   "webp":"30969b0ad31cc2a8a67772f6922b834a4fc459343e203ff124fcbd01f3cb23d2",
   "vtt":"80706181f2af8f4892d130afd83bfcf041bd3c6ff4adeee010dfdbaf67aa3bcd",
   "label":"地球と月、地球と木星を同じ縮尺で並べ、直径の比を確認する操作例"
 },
 "kazu-no-scale": {
   "commit":"b1bfff35eefc13268aded41a45a68a3ffc34f8fc",
   "mp4":"132d8c7ef28084b3aafbbf81cd10c96b67722e7c2a005ee97554da964387c282",
   "webp":"0d7a9a47853e532b31c7f28c6392a709f4274e436da9b69884d2ec5fd4392682",
   "vtt":"9f50c3f31f20a3ab8d8d27f4002b6023bab0b8bd0869ef8a292e558ddfa1e3f9",
   "label":"りんごを1個から10個、100個へ増やし、集める場合と一列に並べる場合を比較する操作例"
 }
}
def read(p): return json.loads(p.read_text(encoding="utf-8"))
def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def write(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
catalog=ROOT/"portal/_catalog.json"
data=read(catalog)
plan_path=ROOT/"guide/_video-plan.json"
plan=read(plan_path)
media=ROOT/"portal/assets/demos"
ledger=[]
for app,spec in APP.items():
    src=SOURCE/("guide-video-"+app)
    record=read(src/"capture.json")
    assert record["version"]["commit"]==spec["commit"]
    assert record["id"]==app and record["public_url"]=="https://manabitane.jp/"+app+"/"
    item=next(i for i in data["items"] if i["id"]==app)
    assert item["status"]=="published" and item["review"]=="eligible" and not item.get("demo")
    candidate=read(src/"candidate/candidate.json")
    assert candidate["id"]==app and candidate["appUrl"]==item["appUrl"]
    for ext in ["mp4","webp","vtt"]:
        name=f"{app}.{ext}"
        p=src/"candidate"/name
        assert digest(p)==spec[ext]==candidate["files"][name],name
        assert not (media/name).exists(),name
        shutil.copyfile(p,media/name)
    v=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(media/(app+".mp4"))],text=True))
    stream=next(s for s in v["streams"] if s["codec_type"]=="video")
    assert (stream["codec_name"],stream["width"],stream["height"])==("h264",1280,720)
    assert 30<=float(v["format"]["duration"])<=45
    assert not any(s["codec_type"]=="audio" for s in v["streams"])
    item["demo"]={"src":"/portal/assets/demos/"+app+".mp4","poster":"/portal/assets/demos/"+app+".webp","label":spec["label"]}
    next(p for p in plan["items"] if p["id"]==app)["status"]="staged_for_review"
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48678217111,"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-batch1.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
でんきのほし（公開版実画面・2026年12月11日収録）
まなびたね制作の仮想実験・GPT Imagesによる学習用イラスト。実物の配線図ではありません。
https://github.com/Kou-no1/denki-no-hoshi/blob/4601f973d82dda3547ef63e4fce43778a6749ea0/README.md

宇宙のものさし（公開版実画面・2026年12月11日収録）
地球：NASA（PIA18033）
https://science.nasa.gov/resource/earth-by-suomi-npp/
月：NASA/JPL/USGS（PIA00405）
https://science.nasa.gov/photojournal/earths-moon/
木星：NASA/JPL/University of Arizona（PIA02873）
https://science.nasa.gov/photojournal/pj-high-resolution-globe-of-jupiter/
天体画像は教材の情報表示用で、直径比は数値と表示枠で比較します。NASA、JPL等による推奨・承認を意味しません。第三者資料を広告・商品素材へ転用しないでください。
https://www.nasa.gov/nasa-brand-center/images-and-media/
https://www.jpl.nasa.gov/jpl-image-use-policy/

かずのものさし（公開版実画面・2026年12月11日収録）
まなびたね制作、ChatGPT Imagesによるイラスト背景・図鑑。背景は縮尺外です。
https://github.com/Kou-no1/kazu-no-scale/blob/b1bfff35eefc13268aded41a45a68a3ffc34f8fc/README.md
""")
print("Staged 3 checked video files, posters, transcripts, and credits.")
