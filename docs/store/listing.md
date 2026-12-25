# Google Play の掲載情報

言語ごとの文章は `play/text/*.json`（`title` = アプリ名、`short` = 簡単な説明、`full` = 詳しい説明）、画像は `play/<言語コード>/` にあります。

| 掲載欄 | 使うもの |
|---|---|
| アプリのアイコン | `icon-512.png` |
| フィーチャー グラフィック（1024×500） | `play/<言語>/feature-graphic.jpg` |
| 携帯電話版のスクリーンショット（1080×1920） | `play/<言語>/screenshots/1.jpg`〜`6.jpg` |
| カテゴリ | ゲーム → アーケード |
| パッケージ名 | `jp.techgym.shuden` |

文章は `node scripts/store/listing.js`、画像は `npm start` を動かしたまま `node scripts/store/shots.cjs ja en …` で作り直せます（要 Playwright）。

## 日本語

- アプリ名: 終電ダッシュ：迷宮駅を案内板で走り抜ける3Dゲーム
- 簡単な説明: 頼れるのは頭上の案内板だけ。外へ出たら終わりの迷宮駅を走り、終電のホームへ飛び込め！指1本で遊べるゲーム

## English

- App name: Last Train Dash: Station Maze
- Short description: Read the signs, pick a passage, catch the last train. One wrong exit ends it!

## Play Console「アプリのコンテンツ」の回答の目安

- **プライバシー ポリシー**: https://techgym.jp/privacy-policy/
- **広告**: 「はい、広告を含みます」
- **アプリのアクセス権**: 「制限なし（ログイン不要）」
- **ターゲット ユーザー**: 13 歳以上（13 歳未満を含めると広告に制限がかかる）
- **データ セーフティ**: アプリ自体は個人情報を集めないが、Google AdMob が「デバイスまたはその他の ID（広告 ID）」と「アプリの操作（広告の表示・クリック）」を広告とアナリティクスの目的で収集・共有する。通信は暗号化されている。※ AdMob の公式ガイドに従って最終確認すること
- **コンテンツのレーティング**: ゲーム → 暴力・性的表現・賭け事・利用者どうしのやり取りは、どれも「なし」

## 公開前に確かめること

- 名前の商標（J-PlatPat の第9類・第41類）はまだ調べていない
- 日本語以外の文章は、その言語を母語とする人の確認を受けていない
