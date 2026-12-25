// BGM。楽譜から起動時に計算する。base=土台（いつも鳴る） drive=走っている間だけ重ねる打楽器とアルペジオ。
// 同じ長さなので、同時に回せばずれない。音の余韻は頭へ回りこませ、つなぎ目をなくす。
const BPM = 132, BARS = 16, S16 = 60 / BPM / 4;
const hz = m => 440 * 2 ** ((m - 69) / 12);
// 2小節ずつの和音 [低音, 和音の音…]。前半は急ぎ足、後半は少し開ける
const CHORDS = [[45, 60, 64, 67, 71], [41, 60, 64, 65, 69], [38, 60, 62, 65, 69], [40, 59, 62, 64, 68], [41, 60, 65, 69, 72], [43, 59, 62, 67, 71], [40, 59, 64, 67, 71], [45, 60, 64, 69, 72]];
const BASS = [0, null, 0, 0, null, 0, 12, null, 0, null, 0, 0, null, 7, 12, 10];
const ARP = [0, 2, 3, 1, 2, 3, 0, 2, 1, 3, 2, 0, 3, 1, 2, 3];
// 旋律 [小節, 16分の位置, 音, 長さ]
const TUNE = [[0, 0, 76, 6], [0, 6, 79, 4], [0, 12, 76, 4], [1, 0, 74, 8], [2, 0, 72, 6], [2, 6, 76, 4], [2, 12, 72, 4], [3, 0, 69, 10], [4, 0, 77, 6], [4, 6, 76, 4], [4, 12, 74, 4], [5, 0, 72, 8], [6, 0, 71, 6], [6, 6, 74, 4], [6, 12, 71, 4], [7, 0, 68, 6], [7, 8, 71, 6],
  [8, 0, 81, 8], [8, 8, 79, 4], [8, 12, 77, 4], [9, 0, 76, 12], [10, 0, 79, 8], [10, 8, 77, 4], [10, 12, 76, 4], [11, 0, 74, 12], [12, 0, 76, 6], [12, 6, 79, 6], [12, 12, 83, 4], [13, 0, 81, 6], [13, 8, 79, 6], [14, 0, 76, 6], [14, 6, 72, 4], [14, 12, 69, 4], [15, 0, 69, 12]];

/** 少し計算するたびに yield する。最後に { base, drive } を返す */
export function* renderMusic(SR) {
  const n = Math.round(BARS * 16 * S16 * SR), base = new Float32Array(n), drive = new Float32Array(n);
  let seed = 7; const noise = () => (seed = (seed * 16807) % 2147483647) / 1073741824 - 1;
  const add = (out, step, sec, fn) => { const at = Math.round(step * S16 * SR), m = Math.floor(sec * SR); for (let i = 0; i < m; i++) out[(at + i) % n] += fn(i / SR, i / m); };
  const sin = (f, t) => Math.sin(6.283185 * f * t), out = p => Math.min(1, (1 - p) * 12);
  for (let bar = 0; bar < BARS; bar++) {
    const [root, ...ch] = CHORDS[bar >> 1], b = bar * 16;
    if (bar % 2 === 0) for (const m of ch) { const f = hz(m); add(base, b, S16 * 33, (t, p) => (sin(f, t) + sin(f * 1.004, t) + .25 * sin(f * 2, t)) * .028 * Math.min(1, t * 3) * Math.min(1, (1 - p) * 6)); }
    for (let s = 0; s < 16; s++) {
      if (BASS[s] !== null) { const f = hz(root + BASS[s]); add(base, b + s, S16 * 1.7, (t, p) => (sin(f, t) + .55 * sin(f * 2, t) + .3 * sin(f * 3, t) + .14 * sin(f * 5, t)) * .13 * Math.min(1, t * 300) * Math.exp(-t * 7) * out(p)); }
      const f = hz(ch[ARP[s]] + 12), v = s % 4 === 0 ? .075 : .05; // 木琴のような粒
      add(drive, b + s, .22, (t, p) => (sin(f, t) * Math.exp(-t * 16) + .35 * sin(f * 4, t) * Math.exp(-t * 45)) * v * Math.min(1, t * 700) * out(p));
      let y = 0; add(drive, b + s, s % 4 === 2 ? .09 : .035, (t, p) => { const x = noise(), h = x - y; y = x; return h * (s % 4 === 2 ? .045 : .022) * Math.exp(-t * 45) * out(p); }); // ハイハット
      if (s % 4 === 0) add(drive, b + s, .2, (t, p) => Math.sin(6.283185 * (52 * t + 5 * (1 - Math.exp(-t * 32)))) * .3 * Math.exp(-t * 17) * out(p)); // バスドラム
      if (s === 4 || s === 12) add(drive, b + s, .13, (t, p) => (noise() * .11 + sin(210, t) * .1) * Math.exp(-t * 32) * out(p)); // スネア
    }
    yield;
  }
  for (const [bar, s, m, l] of TUNE) { const f = hz(m); add(base, bar * 16 + s, S16 * l + .35, (t, p) => (sin(f, t) + .4 * sin(f * 2, t) * Math.exp(-t * 5) + .15 * sin(f * 3, t) * Math.exp(-t * 9)) * .062 * Math.min(1, t * 120) * Math.exp(-t * 2.6) * out(p)); }
  return { base, drive };
}
