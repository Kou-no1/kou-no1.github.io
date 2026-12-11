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
  "english-station": {
    "commit": "03dffc8499ef79e85ddcf95cb0fa1c9c7b19c77d",
    "mp4": "590072d5413764e0eeccfa14e1c635d18569014b80c83d2b4592218ce495639c",
    "vtt": "592d835d05bf4c751368e65e45add55267a234b5bd9546b71a8c6a19d25bd227",
    "webp": "696e163659a4c0594cc53a5e37c69fd360cd8d2b0f34f4e2a6012cf9b0e729b4",
    "label": "学年を選び、単語の絵と英語を見比べ、自分で確認して次の単語に進む操作例"
  },
  "kansatsu-garden": {
    "commit": "951364230632c435d30747ebee2b29da14f1238d",
    "mp4": "c51a061c4ec708a8e10c40f91a890e3d1af272376c223df4897aa9c7c4afee34",
    "vtt": "7e79197288c18bcde4a40dab17299408056c159a150ffe240c79c6075b9028d2",
    "webp": "ad0d0dbec59c9fa2d5a08922b3693d67c925fa96861cf6c878c4560c1551228b",
    "label": "植物図鑑でヒマワリを調べ、架空の観察記録から成長グラフを確認する操作例"
  },
  "dokusho-no-tane": {
    "commit": "7f10560c4aaed60836f678314bd1ece6903cc369",
    "mp4": "0ecde20d59c771e8e96fb30d28d41a78a21cb307114864d40385e0ddedec7e98",
    "vtt": "c2432164297d3972644ce647252067610471a7efe2a9fc322e895e5208bba838",
    "webp": "a18bb1a0d985f0b2e594e863f583e578ab0eb52131be38a54f3bad075e7e7947",
    "label": "架空の本の名前・ページ数・感想を記録して、本棚と読書カレンダーを見る操作例"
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
    entry["recordingNotes"]="公開版の実画面・操作状態・映像字幕を確認。英語音声は収録せず、植物と読書の記録には架空の見本だけを使用。"
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48686859062,"versionEvidence":record["version"],"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-batch4.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
星間通信局（公開版実画面・2026年12月11日収録）
まなびたねの英語学習アプリの画面操作例。無音のため発音練習の音声は収録していません。
https://github.com/Kou-no1/english-station/blob/03dffc8499ef79e85ddcf95cb0fa1c9c7b19c77d/README.md

かんさつガーデン（公開版実画面・2026年12月11日収録）
まなびたねの植物学習・観察記録画面。植物図鑑のイラストはアプリ内素材。ヒマワリの解説はアプリ内に示された参考資料を参照しています。観察の数値・文章は撮影用の架空の見本で、実測値ではありません。
https://github.com/Kou-no1/kansatsu-garden/tree/951364230632c435d30747ebee2b29da14f1238d
参考資料：東京学芸大学 https://www2.u-gakugei.ac.jp/~planttgu/dokodemo/pc/066.htm

どくしょのたね（公開版実画面・2026年12月11日収録）
まなびたね制作の読書記録アプリ、オリジナルの図書館イラスト。本の題名・ページ数・感想はすべて架空の見本。実在する利用者の記録や書籍の表紙画像は使用していません。
https://github.com/Kou-no1/dokusho-no-tane/blob/7f10560c4aaed60836f678314bd1ece6903cc369/README.md
""")
print("Staged 3 checked video files, posters, transcripts, and credits.")
