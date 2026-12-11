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
  "manabi-no-mebae": {
    "commit": "a539bf0c4258e44f33e7a9f49d16bfdd6fae98e7",
    "mp4": "ad865a4d96c0d97cfde72b38ef5d93b19c5cfea3c1911a2a57f8eb12c0721bdb",
    "vtt": "965cc7e5b36102ccde9a57af828e4f96eca7dcbf6cdae03c8eb3c1805a288eeb",
    "webp": "10d7adb86087c6bd9688b6337a612dd5949edc807d048b7ce0810018bba5b45c",
    "label": "8つの学びの庭から数あそびを選び、絵を数えて答え、親子で遊ぶ方法を確認する操作例"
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
    acceptance=read(src/"mebae-public-acceptance.json")
    assert acceptance["status"]=="pass" and acceptance["online_activity_routes"]==69
    assert acceptance["portal_cache_offline_launches"]==8 and acceptance["child_cache_offline_launches"]==8 and acceptance["js_errors"]==0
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
    entry["recordingNotes"]="公開版の実画面・操作状態・映像字幕を確認。69活動のオンライン起動、ポータルキャッシュ・領域キャッシュでのオフライン起動各8件に合格。物理端末未確認。"
    ledger.append({"id":app,"version":spec["commit"],"sourceRun":48696556993,"publicAcceptance":acceptance,"versionEvidence":record["version"],"sha256":{k:spec[k] for k in ["mp4","webp","vtt"]},"duration":candidate["duration"],"review":"sampled frames and caption checked; browser playback tested by staging workflow; physical device check pending"})
# Keep the former app/README help as evidence; prefer stable same-origin guides.
content_path=ROOT/"guide/_guide-content.json"
guide_content=read(content_path)
guide_steps={
 "manabi-no-mebae":[
   ["8つの学びの庭から、子どもが気になる領域を選ぶ（数・量の比較・図形・空間認識・言葉・推理と記憶・生活と自然・手先と製作）。",
    "好きな遊びを開き、絵やカードを操作する。数あそびでは一つずつタップして数え、答えを選ぶ。",
    "「← もりへ」で戻り、「おうちのひとと」で実物を使った遊びや声かけを確認する。"],
   "3〜6歳ごろの親子向け。8領域・62メニュー（サイコロの細分化を含む69活動）から好きなものを選べます。画面と積み木などの実物を行き来して、理由を聞きながら遊びましょう。詳しい記録連携や無料工作プリントは元の保護者向け案内を参照してください。",
   "年齢は目安であり発達・学力・入学準備の診断ではありません。小さな部品、はさみ、水、ひもなどは大人と安全に扱ってください。記録は端末内に保存され、別端末やブラウザーとは自動同期されません。初回オンライン利用とキャッシュ準備が必要です。端末による違いは個別にご確認ください。"
 ],
 "ruby-transparent-generator":[
   ["ルビ付き文章を blocks JSON で用意し、貼り付けるかJSONファイルを読み込む。content の各要素は text と ruby（読みが不要なら null）を指定する。",
    "プレビューで読み・文字サイズ・行間・文字色・縦横比・配置・余白を確認する。export_preset は省略できます。",
    "透過PNGまたはカードPNGを保存する。一括の場合はZIP生成後、容量を確認して「名前を付けてZIP保存」または「通常ダウンロード」で保存する。"],
   "読み仮名付きの掲示物や教材の文章を画像として、スライド・ワークシートに配置すると便利です。JSONの詳しい書式や一括保存の仕様は開発元READMEを参照してください。",
   "入力JSONはブラウザー内で処理されます。個人情報は入れず、読み・字形・文字の配置を確認してから教材に使用してください。保存先ダイアログはブラウザーに依存します。端末内の保存だけに頼らず完成画像や元JSONも保管しましょう。"
 ]
}
for id,steps in guide_steps.items():
    item=next(i for i in data["items"] if i["id"]==id)
    original=item["guideUrl"]
    assert original.startswith("https://")
    assert id not in guide_content["items"]
    item["guideUrl"]="https://manabitane.jp/guide/"+id+"/"
    if not any(e["url"]==original for e in item.get("evidence",[])):
        item.setdefault("evidence",[]).append({"label":"従来の詳しい使い方・仕様の案内","url":original})
    guide_content["items"][id]=steps
    for entry in plan["items"]:
        if entry["id"]==id:
            if "guideUrl" in entry: entry["guideUrl"]=item["guideUrl"]
write(content_path,guide_content)
write(catalog,data)
write(plan_path,plan)
write(ROOT/"guide/_video-review-final.json",{"schemaVersion":1,"status":"review_candidate","items":ledger})
credits=media/"credits.txt"
with credits.open("a",encoding="utf-8") as f:
    f.write("""
まなびのめばえ（公開版実画面・2026年12月11日収録）
まなびたね制作の統合ポータルと数あそび。森・各領域のイラストは同梱済みのGPT Images制作素材。数量・正答判定はプログラムで描画・計算。実在する利用者の記録は使用していません。
https://github.com/Kou-no1/manabi-no-mebae/blob/a539bf0c4258e44f33e7a9f49d16bfdd6fae98e7/docs/RELEASE-CHECK.md
""")
print("Staged 1 checked video files, posters, transcripts, and credits.")
