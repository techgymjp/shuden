# 終電ダッシュ

頭上の案内板だけを頼りに、60秒以内に終電のホームへ飛び込む3Dゲームです。
公開先: https://techgymjp.github.io/shuden/

いまは企画書の「段階3」（駅5種類、発車ベル、ホームへ駆け下りる最後の階段）まで作っています。

## 数値の調整

速さ、板が読める距離、制限時間、間違えたときの損などは `js/config.js` にまとめています。
`https://techgymjp.github.io/shuden/?speed=9&timeLimit=50` のように、URLに項目名を書いて試せます。
分かれ道の数と駅の形は `js/station.js` の `TURNS` と `plan` で変えます。`?seed=11` のように駅の番号を付けると同じ駅を、`?station=3` を付けるとその種類の駅だけを試せます。5種類の特徴は `TYPES` にあります。案内板の中身は駅の形から自動で作るため、うそは書けません。

## 開発

ビルドは不要です。`npm start` で http://localhost:8000 が開き、`npm test` で案内板・駅の形・翻訳の抜けを確かめます。

| ファイル | 役割 |
|---|---|
| `js/config.js` | 調整する数値 |
| `js/station.js` | 駅の形、案内板の中身 |
| `js/sign.js` | 案内板の絵 |
| `js/world.js` | 駅、電車、夜の街の3Dモデル |
| `js/people.js` | 走る人と通行人 |
| `js/textures.js` | 床・壁・ポスター・電車の質感（起動時に描く） |
| `js/map.js` | 足あと地図 |
| `js/audio.js` | 音（起動時に計算して用意） |
| `js/i18n.js` | 20言語の文言 |
| `js/main.js` | 操作と進行 |

3D描画に [three.js](https://threejs.org/)（MIT、`lib/THREE-LICENSE`）を使っています。
