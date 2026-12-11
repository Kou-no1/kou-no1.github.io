# 教材ガイド・操作動画の整備

既存の保護者向けガイド（計算・なわとび・都道府県）とアプリ内のガイドは維持する。未登録の教材は `_guide-content.json` に教材別の3ステップ、活用例、注意事項を登録する。カタログの `guideUrl` は実際のガイドURLを設定し、既存ID・起動URL・画像の出典・動画は維持する。

## 生成

リポジトリのルートで:

```sh
node guide/build.mjs
python3 portal/build.py
node guide/build.mjs --check
```

ガイド一覧の既存特集は維持する。自動生成部分・サイトマップ・トップ・こども一覧とカタログを同じコミットに含める。新規公開作品は、公開条件と素材の出典を確認した後に追加する。

## 操作動画

`_video-plan.json` は追加制作15作品のテロップ台本・登録状態と確認基準。公開版の実画面を録画し、画面と字幕のタイミングを確認してから登録する。既存の31本は日本語字幕付き実画面デモを再利用する。未収録作品の架空の画面や動画は公開しない。動画の公開時は `portal/assets/demos/credits.txt` とカタログの demo を更新し、上のコマンドを実行する。動画の版が古い場合は撮影時点の表示として明記し、再録画する。

## テロップ付き動画の編集ツール

Python 3、FFmpeg/ffprobe（libx264・libass・libwebp）、Noto Sans CJK JPを用意してください。台本の3場面を公開版の実画面で別々に録画し、各クリップを2〜25秒にトリミングします。次の例では公開ディレクトリの外に候補を書き出します。

```sh
python3 guide/tools/prepare-demo.py --plan guide/_video-plan.json --id denki-no-hoshi --clip ../recordings/01.mp4 --clip ../recordings/02.mp4 --clip ../recordings/03.mp4 --out ../demo-candidates/denki-no-hoshi
```

1280×720の無音H.264 MP4、WebPポスター、WebVTT字幕、候補台帳（SHA-256）を出力します。字幕は画面を覆わない下部帯に配置します。候補台帳の確認条件を満たすまで公開しないでください。15作品の実画面収録を完了し、各 `_video-review-*.json` に元版・素材ハッシュ・再生検証結果を記録しています。物理端末での検査は別途必要です。

## 2026-12-11 整備完了時点

掲載対象46作品すべてに guideUrl と実画面 demo を登録。従来31本は維持し、15本を新規収録。まなびのめばえ・透過ルビジェネレーターには公式サイト内のガイドを追加し、従来資料へのリンクは残した。まなびのめばえの公開版受入は [実HTTPS起動・オフライン検証](https://github.com/Kou-no1/kou-no1.github.io/actions/runs/48696556993)（69活動・16オフライン起動）。録画は [収録用ブランチ](https://github.com/Kou-no1/kou-no1.github.io/tree/22d40c59119696acac0a95c6dbdf763be2ec6238/guide/tools) の実画面収録スクリプトを使用。ソース版が変わった場合は照合するコミット、操作セレクター、素材出典を確認して更新する。

## 本番の一括検査

本番配信完了後、GitHub Actions の「Audit actual public catalog and guide media」を Run workflow で実行（読み取り専用）。または Python Playwright と Google Chrome を用意して:

```sh
python -m pip install playwright==1.51.0
python guide/tools/audit-public-catalog.py --out ../guide-audit/report.json
````

ガイド一覧のリンク・HTTPS応答・サムネイル・実MP4の読み込み/再生を公開サイトで確認する。公開対象の作品数はカタログから読み取る。新規動画を追加した場合は3画面幅の個別再生検査も実施。HTTP 429 はリンク切れと区別する。物理iOS/Android端末の確認・教材内容の専門的レビューは別工程。

## ベネフィット中心のガイド（2026-12-11）
マスター指示書 v2.7 の v2.4 価値設計・v2.3 CTA仕様をガイドに適用。全掲載作品の `_benefits.json` に、困り事・主価値と補強価値（3項目）・対象別の活用場面・最初に確かめられる成果・行動CTAを登録する。学習効果や時短を未計測の数値で保証しない。全作品の既存動画・出典・起動URL・保存データを維持。アプリ内の案内があった5作品は公式ガイドへ入口を統一し、元資料へのリンクは残す。既存3特集のデザインと文章は維持し、専用セクションを生成する。新規作品を掲載する場合は `_guide-content.json` と `_benefits.json` に内容を揃える。

## 初回操作の改善
標準43ページは、価値説明の前に具体的な3ステップと実画面動画を表示する。手順は「短い操作見出し｜説明」。専用特集3ページは既存構成を保つ。保存データや起動URLは変更しない。公開前に生成・画面検査と最新実画面との照合が必要。

## 初回操作動画の再収録候補
`_video-plan-first-use.json` の8作品を、公開版のソースハッシュ照合後に収録する。クリック位置の輪、2行以内の日本語テロップ、操作開始前と終了後の間を設ける。新しいMP4・ポスター・WebVTTはActionsの未公開成果物に出力する。目視・端末再生・素材出典の確認を終えるまで既存動画と差し替えない。
