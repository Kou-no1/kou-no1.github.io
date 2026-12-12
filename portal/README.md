# トップページの教材を更新する

## トップのシネマティックバナー

採用済みの双葉と水滴の地球の映像は `portal/assets/manabitane-cinematic-hero.mp4`（1280×720、10秒）、幅680px以下では `manabitane-cinematic-hero-mobile.mp4`（854×480）を使います。ポスターは同名の `-poster.jpg` です。

`portal/hero-video.js` が画面内で一度だけ、無音・インラインで再生します。再生終了・「動きを止める」・画面外への移動・タブの非表示・再生エラーでは、採用済みの地球の静止画を残します。動きを減らす設定、データ節約、高コントラスト表示、JavaScript無効時は動画を取得しません。バナーのHTMLを変更した場合も、以下のビルドで `index.html` を再生成してください。

## 教材カタログの更新手順

1. `portal/_catalog.json` の `items` に1件追加するか、対象の1件を編集する。`id` は履歴とお気に入りに使う固定値。教材名が変わっても維持する。
2. 本体の公開先、作者の利用案内、教材画像の出典、個人情報の取り扱いを確かめ、確認先を `evidence`、画像の出典を `images[].sourceUrl` に記録する。掲載条件を確認できた教材は `review: "eligible"`、掲載する教材は `status: "published"` にする。掲載検討中は `status: "draft"` で管理する。校内専用・個人情報を扱う校務ツール・第三者アプリは公開ポータルでの掲載実績だけで追加しない。
3. リポジトリのルートで `python3 portal/build.py` を実行し、生成されたトップページ、学習一覧（`learn/index.html`）、カタログの差分を一緒に確認する。カード・分類・特集の教材情報はこのJSONから生成する。

ソースカタログは GitHub Pages の配信対象から外れる名前にしています。リポジトリは公開されているため、下書きにも児童の氏名・個人記録・校内限定のURLを記入しないでください。

## 表示する内容

- `name`、`description`、`aliases` に正式名、短い説明、検索用の別名を指定する。`appUrl` はアプリ本体、`guideUrl` は公式の紹介ページ。紹介ページがない教材には `null` を指定する。旧版の記録案内は任意の `legacyGuideUrl` に分け、履歴は現行アプリのIDに紐付ける。
- `subjects`、`grades`、`audiences` で絞り込みを設定する。`audiences` の値は「家庭」「授業」「先生」。世界遺産ちきゅうぎのように教科で学年が異なる場合は `subjectGrades` も記入する。公開開始日は `publishedOn`、本体の更新日は `updatedOn` に日本時間の年月日を記す。未確認日は `null` にする。
- 新着・更新アプリは公開日・更新日の確認済みの教材を日付順に並べ、最初の4件と、展開して見られる残りの教材に分ける。各教材の最新日付のみを表示し、未確認の日付を推測で追加しない。JavaScriptなしでも展開できる。
- `quickLabel` と `quickOrder` はページ上段の短い入口名と表示順。`recommended` はおすすめ欄への掲載指定。`seasonalFeature` に特集名、対象月（1〜12）、優先順、紹介文、画像と代替テキストを指定する。季節指定がない教材は `null` にする。
- `images` には本物のアプリアイコンまたは公開用のサンプル画面を登録する。画像の `path` はサイトのルート基準。既存のガイドに同じ画像があればそのパスを使う。

## こども・がくしゅうの一覧

学習者が自分で開ける教材には、同じ項目に `student` を追加する。`description` は子どもに伝わる短い説明、`stages` は教材が使える段階を表す。

| 設定値 | 表示 |
| --- | --- |
| `early` | ようじ |
| `lower` | 小学1・2年 |
| `middle` | 小学3・4年 |
| `upper` | 小学5・6年 |
| `junior` | 中学生 |
| `senior` | 高校生 |

`uses` には各段階の値をキーとして、実際に取り組める課題や活用例を書く。作者による対象学年は既存の `grades`、`gradeLabel` に残す。特定の学年の課題を直接開ける場合は、確認したURLを `stageUrls` に同じキーで設定できる。学習者向け一覧と総合トップは同じ教材ID・アプリ本体・ガイド・デモを使う。

## カードに操作デモを載せる

1. 提供された動画を `portal/assets/demos/` に置く。再生前に表示したい画像があれば、同じディレクトリに置く。
2. 対象教材の `demo` に、動画の `src`、任意の画像 `poster`、何を実演するかを伝える短い日本語の `label` を指定する。記入例は `{"src":"/portal/assets/demos/keisan.mp4","poster":"/portal/assets/demos/keisan.webp","label":"九九の段を選んで練習を始める操作デモ"}`。動画にはMP4・WebMなど、画像にはPNG・JPEG・WebPなどの実ファイルを指定する。映像と音声の圧縮形式は掲載先のブラウザーで再生を確認する。
3. 先生ポータルだけの教材は `_catalog.json` 直下の任意の配列 `teacherDemos` に `{"appUrl":"先生ポータルの起動リンクと同じHTTPS URL","demo":{…}}` の形で追加する。両方のポータルにある教材は教材本体の `demo` を共有する。
4. `python3 portal/build.py` を実行する。トップページと先生ポータルが取得する `portal/demo-media.json` が生成される。カードのデモは利用者が再生ボタンを押すと始まる。動画がない教材では `demo` を省略する。

## 初回掲載の出典

なわとびと計算のアイコン・画面は各公式ガイドの配布画像。都道府県のアイコンは本体の512px版と同一で、地図素材の出典と許諾文は既存ガイドにある。動画は都道府県の紹介ページから利用できる。けいさんのほしは現行の公開先と旧版の記録案内を公式ガイドで確認した。 [なわとび](https://manabitane.jp/guide/nawatobi-card/)・[けいさんのほし](https://manabitane.jp/guide/keisan-no-hoshi/)・[都道府県](https://manabitane.jp/guide/todofuken.html)・[地図の出典と許諾文](../guide/assets/map-notice.txt)

世界遺産ちきゅうぎは作者が公開する試作教材。ポータルには本体のアイコンを採用した。地球儀データ・航空写真・地図表示ライブラリの条件は作者のREADMEに掲載されている。 [公式アイコン](https://manabitane.jp/sekaiisan/apple-touch-icon.png)・[作者の説明と素材別の出典](https://github.com/Kou-no1/sekaiisan/blob/d30e22194e9f2993860327969a408b5e7d491be4/README.md)

季節特集の冬の挿絵は今回のトップページ用に生成した作品。明るい背景用のブランドマークは、公式ガイドの芽と軌道のマークをもとに配色を調整した。 [公式ガイドのマーク](../guide/assets/seed-orbit.svg)

## 使い方ガイドの整備

未整備の教材は `guide/_guide-content.json` に3ステップ・活用例・注意事項を追加し、`guide/README.md` の手順でガイドを生成してください。操作デモ未収録分は `guide/_video-plan.json` で管理し、実画面の録画と字幕の確認後に掲載します。
