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

`_video-plan.json` は未収録15作品のテロップ台本と確認基準。公開版の実画面を録画し、画面と字幕のタイミングを確認してから登録する。既存の31本は日本語字幕付き実画面デモを再利用する。未収録作品の架空の画面や動画は公開しない。動画の公開時は `portal/assets/demos/credits.txt` とカタログの demo を更新し、上のコマンドを実行する。動画の版が古い場合は撮影時点の表示として明記し、再録画する。

## テロップ付き動画の編集ツール

Python 3、FFmpeg/ffprobe（libx264・libass・libwebp）、Noto Sans CJK JPを用意してください。台本の3場面を公開版の実画面で別々に録画し、各クリップを2〜25秒にトリミングします。次の例では公開ディレクトリの外に候補を書き出します。

```sh
python3 guide/tools/prepare-demo.py --plan guide/_video-plan.json --id denki-no-hoshi --clip ../recordings/01.mp4 --clip ../recordings/02.mp4 --clip ../recordings/03.mp4 --out ../demo-candidates/denki-no-hoshi
```

1280×720の無音H.264 MP4、WebPポスター、WebVTT字幕、候補台帳（SHA-256）を出力します。字幕は画面を覆わない下部帯に配置します。候補台帳の確認条件を満たすまで公開しないでください。合成色面のテスト素材3本による編集パイプラインの確認は完了していますが、実アプリの収録・内容と実機の検査は別途必要です。
