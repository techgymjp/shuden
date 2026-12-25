# Google Play の掲載情報

20言語ぶんの文章と画像を、`techgymjp/play-publisher` の「Upload store listing」で登録します（スペイン語は `es-ES` と `es-419` に同じものを使います）。

| 掲載欄 | 使うもの |
|---|---|
| アプリ名・簡単な説明・詳しい説明 | `listings/listings.json` |
| リリースノート | `release-notes.json` |
| アイコン | `play/icon-512.png` |
| フィーチャー グラフィック（1024×500） | `play/<言語>/feature-graphic.png` |
| 携帯電話版のスクリーンショット（1080×1920） | `play/<言語>/screenshots/` の6枚 |
| カテゴリ | ゲーム → アーケード |
| パッケージ名 | `jp.techgym.shuden` |

文章の元は `scripts/store/text/<言語>.txt` です。直したら `node scripts/store/listing.js` で作り直します（文字数も確かめます）。操作と駅の名前はゲームの中の文章から差し込みます。
画像は `npm start` を動かしたまま `node scripts/store/shots.cjs ja en …` で撮り直せます（要 Playwright）。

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
