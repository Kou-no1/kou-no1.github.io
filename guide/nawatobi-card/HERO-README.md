# デジたるなわとびカード・紹介ページの映像刷新

対象は公式ガイド /guide/nawatobi-card/ のみ。アプリ本体・保存キー・段位・計測の仕様は変更しない。
素材はユーザー提供の digital-nawatobi-hero.zip。SHA-256 c947efba6d140e88d0ca53117695a90c072d56850d7834f9296a9dd3e7f406bb。元のDrive共有リンクは公開コードに保存しない。

- assets/hero/hero-desktop.mp4: 提供素材 1680×720 / 12秒 / H.264 / 無音。
- assets/hero/hero-mobile.mp4: 提供素材を720×900に軽量化 / 12秒 / H.264 / 無音。
- assets/hero/poster-desktop.webp: 1680×720、poster-mobile.webp: 720×900に最適化。

映像の数値・ホログラムはAI生成の紹介イメージで実際の機能・記録・跳び方のお手本ではない。実画面の操作例・出典・従来のガイドを維持。自動再生は一度だけ、再生・停止は任意、動き軽減・通信節約・強制配色・JS無効時は静止画。元のZIPや編集可能なDrive URLは公開しない。

公開前：4つの映像素材を配置して、node guide/build.mjs --check と GitHub Actions の映像・表示検査を通す。物理端末は別途確認。

素材転送は元ZIPから必要な4メンバーの圧縮データだけを分割し、Git blobと展開後SHA-256を検証。公開候補では分割データを削除し、最適化済みの4ファイルと検証台帳のみを配信する。
