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
  "keisan-flash": {
    "commit": "4b2833c6d5fff8225132a176873c56029d30900f",
    "mp4": "18e0961beca934f16a681e822252814cd55ad8de38eeaf554c914cc0de5be8bd",
    "vtt": "918b351e34a45bd38e895a47b09a118d524695f3adf12f19756dc654615b5b41",
    "webp": "737e37ec50a50784c780e1419a2f5930e7b2d41a1e7e4a2afa53157b5ba419dd",
    "label": "たし算の種類を選び、自分のペースで答えを確かめ、5問の練習結果を見る操作例"
  },
  "kazu-no-tane": {
    "commit": "753f1a9956f07e428e67df9809c6839ee39872da",
    "mp4": "93803b4b496f8a6735baf0e3e57994be35115fa27bb3a5c4471f9a4d635d1624",
    "vtt": "85eb1f1fc7d09d8e7b3c6b91cfd739094790980141f3b358f9f7e2f7399a5c8f",
    "webp": "dc5335d30653d0def8de8b5fa7bd19a2c7c4d35e9030af1e57f345bdbe137782",
    "label": "「いくつある？」で絵を一つずつタップして数え、答えを選ぶ操作例"
  },
  "junbi-no-tane": {
    "commit": "289bc20eca9154e4065f8f518534e4c054200c22",
    "mp4": "ce7784a49ed83eaeaf24b6cbeb26d81ee9203f2c1596585969e49b425dfb5992",
    "vtt": "082772e71cb4b04f8142df31fb4a415b1d495138a22174f9dc3bd389a7a8cf8f",
    "webp": "0694f2920416b923e7b4b19776db566aba10217e7fb63489bdf4c7bfae55c856",
    "label": "準備する場面を選び、順番を変更して開始し、一つずつ完了にする操作例"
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
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48679901076,"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-batch2.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
けいさんフラッシュ（公開版実画面・2026年12月11日収録）
まなびたね制作の計算練習。無音の操作例。
https://github.com/Kou-no1/keisan-flash/blob/4b2833c6d5fff8225132a176873c56029d30900f/README.md

かずのたね（公開版実画面・2026年12月11日収録）
まなびたね制作、ChatGPT Imagesによる表紙イラスト。数量の絵はプログラムによる描画。
https://github.com/Kou-no1/kazu-no-tane/blob/753f1a9956f07e428e67df9809c6839ee39872da/README.md

じゅんびのたね（公開版実画面・2026年12月11日収録）
まなびたね制作の準備リストと絵カードの操作例。既定の見本リストのみ。実在する利用者情報・写真・音声は使用していません。
https://github.com/Kou-no1/junbi-no-tane/blob/289bc20eca9154e4065f8f518534e4c054200c22/README.md
""")
print("Staged 3 checked video files, posters, transcripts, and credits.")
