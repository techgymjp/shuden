// 音はすべて起動時に波形を計算して AudioBuffer にしておく。遊んでいる間は再生するだけ。
import { renderMusic } from './music.js';

const SR = 22050;
let ctx, master, muted = false;
const buf = {}, loops = {};
const rnd = () => Math.random() * 2 - 1;
const tone = (f, t) => Math.sin(2 * Math.PI * f * t);

function make(name, sec, fn) {
  const b = ctx.createBuffer(1, Math.ceil(sec * SR), SR), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = fn(i / SR, i / d.length);
  buf[name] = b;
}
const lowpass = a => { let y = 0; return x => (y += (x - y) * a); };
const chime = (notes, gap, decay) => t => notes.reduce((s, f, i) => {
  const u = t - i * gap;
  return u < 0 ? s : s + (tone(f, u) + 0.3 * tone(f * 2, u)) * Math.exp(-u * decay) * Math.min(1, u * 200) * 0.22;
}, 0);

const RECIPES = [
  () => { const l = lowpass(0.25); make('step', 0.12, t => (l(rnd()) * 1.2 + tone(95, t) * 0.6) * Math.exp(-t * 42)); },
  () => { const l = lowpass(0.5); make('stair', 0.1, t => (l(rnd()) + tone(170, t) * 0.6) * Math.exp(-t * 50)); },
  () => make('pick', 0.09, t => tone(880 + t * 3000, t) * Math.exp(-t * 45) * 0.35),
  () => { const l = lowpass(0.12); make('turn', 0.3, (t, p) => l(rnd()) * Math.sin(Math.PI * p) * 0.9); },
  () => make('wrong', 0.5, t => (Math.sign(tone(t < 0.18 ? 233 : 175, t)) * 0.13) * Math.min(1, (0.5 - t) * 12)),
  () => { const l = lowpass(0.4); make('shutter', 1.7, (t, p) => {
    const rattle = l(rnd()) * (0.35 + 0.35 * Math.max(0, tone(17, t))) * (p < 0.88 ? 1 : 0);
    const u = t - 1.5; return rattle + (u > 0 ? (tone(62, u) + l(rnd()) * 0.8) * Math.exp(-u * 18) : 0); }); },
  () => make('door', 0.7, (t, p) => (rnd() * 0.12 * (1 - p)) + (t > 0.45 ? tone(80, t) * Math.exp(-(t - 0.45) * 26) * 0.9 : 0)),
  () => make('win', 1.8, chime([523, 659, 784, 1047], 0.13, 3.2)),
  () => make('lose', 1.6, chime([392, 330, 262], 0.24, 3)),
  () => make('bell', 1.2, t => { const k = t * 18 % 1, f = t * 18 % 2 < 1 ? 1180 : 940; return (tone(f, t) + .5 * tone(f * 2.76, t) + .25 * tone(f * 5.4, t)) * Math.exp(-k * 1.6) * .16; }), // 1.2秒でつなぎ目なく回る
  () => { const l = lowpass(0.05); make('oops', .3, (t, p) => (l(rnd()) * 5 + tone(320 - p * 140, t) * .3) * (1 - p) ** 2); },
  () => make('tick', .06, t => tone(1500, t) * Math.exp(-t * 90) * .4),
  () => make('go', 0.8, chime([659, 880], 0.14, 6)),
  () => { const l = lowpass(0.02); make('leave', 3.2, (t, p) => (l(rnd()) * 5 + (tone(110 + p * 90, t * (1 + p)) + .4 * tone(330 + p * 270, t * (1 + p))) * .09) * Math.sin(Math.PI * Math.min(1, p * 1.05))); },
  () => { const l = lowpass(0.16), h = lowpass(0.05); make('breath', 0.42, (t, p) => { const n = rnd(); return (l(n) - h(n)) * Math.sin(Math.PI * p) ** 2 * 0.8; }); },
  () => { // つなぎ目が分からない周期の、空調の低いうなり
    const l = lowpass(0.03), n = 4 * SR, a = new Float32Array(n + SR); for (let i = 0; i < a.length; i++) a[i] = l(rnd());
    make('hum', 4, t => { const i = Math.min(n - 1, Math.round(t * SR)), k = Math.min(1, i / SR);
      return (a[i] * k + (i < SR ? a[n + i] * (1 - k) : 0)) * 1.1 + tone(100, t) * 0.02; }); },
];

/** 全部の音を用意する。1つできるたびに progress(0〜1) を呼ぶ */
export async function loadAudio(progress) {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ctx = new AC({ latencyHint: 'interactive' });
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
    const all = RECIPES.length + 16, rest = () => new Promise(r => setTimeout(r));
    for (let i = 0; i < RECIPES.length; i++) {
      try { RECIPES[i](); } catch (e) { console.error('音を作れない', i, e); } // 1つの失敗で全部を無音にしない
      progress((i + 1) / all); await rest();
    }
    const song = renderMusic(SR); let i = RECIPES.length, r;
    while (!(r = song.next()).done) { progress(++i / all); await rest(); }
    for (const k of ['base', 'drive']) { const b = ctx.createBuffer(1, r.value[k].length, SR); b.getChannelData(0).set(r.value[k]); buf[k] = b; }
  } catch { ctx = null; }
}
/** 指を離した瞬間に呼ぶ（ブラウザは操作があるまで音を出せない） */
export function unlock() { if (ctx && !holds.size && ctx.state !== 'running') ctx.resume().catch(() => {}); }
export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.8; }
export function play(name, vol = 1, rate = 1) {
  if (!ctx || muted || !buf[name] || ctx.state !== 'running') return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[name]; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(master); s.start();
}
export function loop(name, vol) {
  if (!ctx || loops[name]) return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[name]; s.loop = true; g.gain.value = vol; s.connect(g).connect(master); s.start();
  loops[name] = s; s.gainNode = g;
}
export function loopVolume(name, v) { const g = loops[name]?.gainNode; if (g) g.gain.setTargetAtTime(v, ctx.currentTime, .15); }
export function stopLoop(name) { loops[name]?.stop(); delete loops[name]; }
// BGM [土台の大きさ, 走る部分の大きさ, 速さ]。最後の10秒は半音上がって速くなる
const MOODS = { calm: [.7, 0, 1], run: [.75, .8, 1], rush: [.75, .95, 2 ** (1 / 12)] };
let tune, mood;
export function music(name) {
  if (!ctx || !buf.drive || mood === name) return;
  mood = name;
  if (!tune) { const at = ctx.currentTime + .05; tune = ['base', 'drive'].map(k => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(master); s.start(at); return { s, g }; }); }
  const [a, b, rate] = MOODS[name], now = ctx.currentTime;
  tune.forEach(({ s, g }, i) => { g.gain.setTargetAtTime([a, b][i], now, .25); s.playbackRate.setValueAtTime(rate, now); });
}
document.addEventListener('visibilitychange', () => {
  hold('hidden', document.hidden); });
const holds = new Set();
/** 音を止めておく理由（広告、ひと休み、別のアプリ）が1つでもあれば止める */
export function hold(why, on) {
  if (on) holds.add(why); else holds.delete(why);
  if (ctx) (holds.size ? ctx.suspend() : ctx.resume()).catch(() => {});
}
