# 終電ダッシュ

頭上の案内板だけを頼りに、通行人をよけながら45秒以内に終電のホームへ飛び込む3Dゲームです。
公開先: https://techgymjp.github.io/shuden/

## Android アプリ

ウェブ版と同じ中身を [Capacitor](https://capacitorjs.com/) で包んだアプリです（パッケージ名 `jp.techgym.shuden`）。
mainへプッシュすると GitHub Actions が動作確認用の APK（テスト広告）を作り、下のページに載せます。

- Google Play: https://play.google.com/store/apps/details?id=jp.techgym.shuden
- リリース画面: https://github.com/techgymjp/shuden/releases/tag/android-latest
- APKを直接ダウンロード: https://github.com/techgymjp/shuden/releases/latest/download/shuden.apk

![APKのQRコード](docs/apk-qr.png)

手元で作るときは `npm ci` のあと `npm run android:sync`、`npm run android:open`（Android Studio）です。
署名鍵を Actions の Secrets（`ANDROID_KEYSTORE_BASE64`、`ANDROID_KEYSTORE_PASSWORD`、`ANDROID_KEY_ALIAS`、`ANDROID_KEY_PASSWORD`）に登録すると、Google Play 用の AAB（`shuden-release-aab`）も作ります。鍵とパスワードはリポジトリに入れません。
広告のIDは `js/ads.js` の `production` と `scripts/android-names.js` の `ADMOB_APP_ID` に入れます。空のあいだ、製品版に広告は出ません。
`@web-only` と書いた行はアプリに入りません。ストアの掲載情報は `docs/store/listing.md` にあります。

## 数値の調整

走る速さ、ダッシュ、通行人の間隔、板が読める距離、制限時間、間違えたときの損などは `js/config.js` にまとめています。
`https://techgymjp.github.io/shuden/?speed=12&timeLimit=50` のように、URLに項目名を書いて試せます。
分かれ道の数と駅の形は `js/station.js` の `TURNS` と `plan` で変えます。`?seed=11` のように駅の番号を付けると同じ駅を、`?station=3` を付けるとその種類の駅だけを試せます。5種類の特徴は `TYPES` にあります。案内板の中身は駅の形から自動で作るため、うそは書けません。

## 開発

ビルドは不要です。`npm start` で http://localhost:8000 が開き、`npm test` で案内板・駅の形・翻訳の抜けを確かめます。

| ファイル | 役割 |
|---|---|
| `js/config.js` | 調整する数値 |
| `js/station.js` | 駅の形、案内板の中身 |
| `js/sign.js` | 案内板の絵 |
| `js/world.js` | 駅、電車、夜の街の3Dモデル |
| `js/daily.js` | 今日の駅（日付から駅を決める。連続日数） |
| `js/people.js` | 走る人と通行人 |
| `js/textures.js` | 床・壁・ポスター・電車の質感（起動時に描く） |
| `js/map.js` | 足あと地図 |
| `js/audio.js` | 音（起動時に計算して用意） |
| `js/ads.js` | アプリ版の広告 |
| `js/i18n.js` | 20言語の文言 |
| `js/main.js` | 操作と進行 |

## ライセンス

[LICENSE](LICENSE) を見てください。3D描画に [three.js](https://threejs.org/)（MIT、`lib/THREE-LICENSE`）を使っています。

## 今日の駅

端末の日付だけから駅が決まるので、通信なしで全員が同じ駅になります。1日1回で、途中で閉じても続きから走れます。記録は端末の中だけに残ります。
`js/station.js` の駅の作り方や `js/config.js` の `corridor`・`deadEnd` を変えると、今日の駅の形も変わります。URLで数値を変えているあいだは記録しません。

## 軽さと画面酔い

動きが重いと、描画の細かさ、通行人、床と壁の映り込みの順に自動で軽くします（`js/main.js` の `LEVELS`）。遊び方ページで「動きを軽くする」「画面酔いをおさえる」を選ぶこともできます。
