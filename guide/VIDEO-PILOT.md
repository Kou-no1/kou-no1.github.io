# 実画面操作動画・収録パイロット
公開済みコミットを照合した3作品（でんきのほし・宇宙のものさし・かずのものさし）を、隔離した新規ブラウザープロファイルで操作して実画面録画する。公開版と確認済みソースのSHA-256が異なる場合は停止する。ローカルで録画する場合はPython Playwright、Chromium、FFmpeg、Noto Sans CJK JPが必要。

```sh
python guide/tools/capture-pilot.py --id denki-no-hoshi --out ../demo-candidates/denki-no-hoshi
```

GitHub Actionsは専用ブランチ上で候補のみ生成し、アプリや公開サイトを変更しない。候補はActions成果物（14日間）に保存する。実画面・字幕・操作順・素材の帰属表示・端末再生を目視確認してから掲載する。宇宙のものさしの地球・月・木星の画像は教材のNASA／NASA/JPL/USGS／NASA/JPL/University of Arizonaのクレジットと原典を照合すること。素材が読込不可の場合は代替表示の映像をそのまま公開しない。

未収録15本のうち3本の試行。残る12本も公開版の実操作・成功条件を確認してから追加する。
