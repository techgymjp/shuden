// 調整する数値はすべてここにまとめる。
// 公開後もURLで試せる。例: ?speed=9&timeLimit=50
/** URLで数値を変えているか。変えているときは「今日の駅」の記録を残さない */
export let custom = false;
export const CONFIG = {
  seed: 0,              // 駅の番号。0なら毎回ちがう駅、数字を入れると同じ駅になる
  station: 0,           // 1〜5で、その種類の駅だけを試せる
  bellTime: 10,         // 残り何秒から、遠くで発車ベルが聞こえるか
  retries: 3,           // 1回のゲームで、広告を見てやり直せる回数（アプリだけ）
  timeLimit: 45,        // 制限時間（秒）
  speed: 11,            // 走る速さ（m/秒）
  dashSpeed: 16,        // ダッシュ中の速さ（m/秒）
  dashTime: 2.5,        // ダッシュを続けられる時間（秒）
  dashRest: 5,          // 息が完全に戻るまでの時間（秒）
  lane: 1.5,            // よけるときに横へ動く幅（m）
  walkerGap: 10,        // 前から来る通行人どうしの間（m）。短いほどむずかしい
  bumpTime: 0.7,        // 通行人とぶつかりそうになって、足が止まる時間（秒）
  corridor: 44,         // 分かれ道から次の分かれ道までの長さ（m）。長いほど考える時間が増える
  deadEnd: 0.95,        // 間違えた道の長さ（corridorに対する割合）。長いほど損が大きい
  turnBackPause: 1.5,   // 行き止まりで引き返すまでの間（秒）
  signWidth: 6,         // 案内板の横幅（m）。大きいほど遠くから読める
  signFadeFar: 32,      // 案内板が見え始める距離（m）
  signFadeNear: 24,     // 案内板がはっきり読める距離（m）。speedで割ると読める秒数
  signRows: 3,          // 案内板の1方向あたりの最大行数
  waitDistance: 9,      // 突き当たりで、選ばずに立ち止まる位置（m手前）
  holdDelay: 0.22,      // 押し続けたと見なすまでの時間（秒）
  swipePixels: 26,      // なぞったと見なす長さ（px）
  shake: 0.035,         // 画面の揺れの大きさ（m）
  mobilePixelRatio: 1.5,// スマホの描画の細かさの上限（重いときは自動で下がる）
  peoplePerCorridor: 3, // 壁ぎわを歩く、当たらない通行人の数（スマホでは1人）
};
// 分かれ道の数と駅の作り方は station.js の TURNS と plan で変える。
if (typeof location !== 'undefined') for (const [k, v] of new URLSearchParams(location.search)) if (Object.hasOwn(CONFIG, k) && Number(v) > 0) { CONFIG[k] = Number(v); custom = true; } // @web-only
