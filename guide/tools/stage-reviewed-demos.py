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
  "moji-no-tane": {
    "commit": "48f73cb80a457256d26f1113839ef2d255e3f737",
    "mp4": "0833926a48d9b4fa6eafcea271d3acc91c9aa70f76fe11bfadba6e121a798767",
    "vtt": "8c3e5858b17dc8c7e49cf523010c3de07707bf3b137d91ae52bcda0b8cfa35cc",
    "webp": "14a953e0312edbe95f8479759530400f95a22c550d7ca5682d852ade735b00ab",
    "label": "横線をなぞって確認し、ひらがな「あ」の筆順と形を練習する操作例"
  },
  "kazoekata": {
    "commit": "037f088a1dd87ebf16726edb408ec089eeb807e2",
    "mp4": "0ccb0784c04cfa46107aec7135ad54bc2278b17a988f727a7a58c5e57736e156",
    "vtt": "a4cd7c632e0823befc09afb78af5d8f612be722cf604f148c2f348d6a4412fe8",
    "webp": "a076449af29db3a4434bfefe2594dd3797ea79b5478ceffdbd5dd379d9903a16",
    "label": "鉛筆の数え方や魚の場面による助数詞の違いを見比べ、クイズで確かめる操作例"
  },
  "kotoba-no-tatsujin": {
    "commit": "c31b66c94cc3ee1b952bdd00c2a4ca5a5e6d742c",
    "mp4": "ba80314e3cba345952a5776a1b094fdfee88bd194ca0f25fe1414f1305a28159",
    "vtt": "77a1b95d229449524b93df2f27b062473b787255390a7d712f239d47007db67a",
    "webp": "ce2596a8ec3d0f64ca391597b7df8a085594204b668876d28e51c7c14e900a14",
    "label": "ことば図鑑で意味・例文・やさしい説明を読み、意味から言葉を選ぶクイズに取り組む操作例"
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
    entry["recordingNotes"]="公開版の実画面・操作状態・映像字幕を確認。ことばの達人は公開静的資産と画面の版表示を照合（ビルド済みJSの全バイトは未照合）。"
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48681078678,"versionEvidence":record["version"],"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-batch3.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
もじのたね（公開版実画面・2026年12月11日収録）
線なぞり・アプリUIはまなびたねの教材。動画に表示されるかな筆順データは KanjiVG by Ulrich Apel and contributors, Copyright 2009–2024、CC BY-SA 3.0 Unported。funclosure/kanakana-strokesからの抽出を含む。JSONからJavaScriptへの変換・抽出・画面表示を経たもの。動画内のKanjiVG由来筆順図・その派生部分も同ライセンスに従います。
https://kanjivg.tagaini.net/
https://github.com/KanjiVG/kanjivg
https://github.com/funclosure/kanakana-strokes
https://creativecommons.org/licenses/by-sa/3.0/
https://github.com/Kou-no1/moji-no-tane/blob/48f73cb80a457256d26f1113839ef2d255e3f737/THIRD_PARTY.md
筆順判定は教材内の目安であり、教科書の字形・筆順指導や成績評価に代わるものではありません。

かぞえかた名人（公開版実画面・2026年12月11日収録）
まなびたねの独自教材・イラスト。鉛筆・りんごの画像はGPT Imagesによる制作素材、その他の比較・クイズは独自の図解を使用。
https://github.com/Kou-no1/kazoekata/blob/037f088a1dd87ebf16726edb408ec089eeb807e2/README.md

ことばの達人（公開版実画面・2026年12月11日収録）
まなびたねの独自制作の語彙教材・イラスト。開発版v0.9.23の画面例。公式検定・受験範囲の保証ではありません。
https://github.com/Kou-no1/kotoba-no-tatsujin/tree/c31b66c94cc3ee1b952bdd00c2a4ca5a5e6d742c
""")
print("Staged 3 checked video files, posters, transcripts, and credits.")
