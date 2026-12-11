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
  "form-no-tane": {
    "commit": "a0903e865d2c7c2e2413b2b66938a7080b5a3f79",
    "mp4": "32dde0295227839c18734a4e531b156b7667bba9d7c1db4f43b0b0a39e664526",
    "vtt": "476f4ab2d991fa3f722ae470413cbcbd8e1ac58dc8fb3cef84bcc8d319b74515",
    "webp": "d0b991c1db1092b5be7f7636fe6817170f8e2dbf4aa91c9cf2ee141728d4334b",
    "label": "人物のいない見本動画を2本読み込み、同時再生・停止・コマ送りで比較する操作例"
  },
  "ijin-episode": {
    "commit": "c102a3eeef31b5619a5ea39b81e3fcb5a565a368",
    "mp4": "bab993bb2c4d38b2b5aaa6c6a6e7ff8c2cffa089d8540d89a13ab2b2641a519a",
    "vtt": "a6b65c9785f4591f5cea9e3d6a69b2f71f85836fb18f161f5189cc43ce658779",
    "webp": "5c8cb0b339e9aad94b99d9e11b91d9e16fdea430966130658a2f340146bdc43e",
    "label": "紫式部を検索し、想像図とエピソードを確認して本文の文字を大きくする操作例"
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
    entry=next(p for p in plan["items"] if p["id"]==app)
    entry["status"]="staged_for_review"
    entry["shots"]=candidate["shots"]
    entry["recordingNotes"]="公開版の実画面・操作状態・映像字幕を確認。フォームのたねは人物・音声・カメラを使わない自作図形の比較。"
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48687748220,"versionEvidence":record["version"],"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-batch5.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
フォームのたね（公開版実画面・2026年12月11日収録）
まなびたね制作。動画比較には収録用に生成した動く図形のみを使用。実在する人物の映像、カメラ、音声は使用していません。AI姿勢推定の精度を示す動画ではありません。
https://github.com/Kou-no1/form-no-tane/blob/a0903e865d2c7c2e2413b2b66938a7080b5a3f79/README.md

偉人エピソード図鑑（公開版実画面・2026年12月11日収録）
まなびたねの教材画面。肖像イラストは写真ではなく、紫式部はアプリ内で想像図と明記。参考資料は教材内のリンクを参照してください。
https://github.com/Kou-no1/ijin-episode/blob/c102a3eeef31b5619a5ea39b81e3fcb5a565a368/index.html
参考資料：https://www.kyohaku.go.jp/jp/exhibitions/special/2026_genji/
""")
print("Staged 2 checked video files, posters, transcripts, and credits.")
