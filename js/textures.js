// 床・壁・貼り物・電車の質感。画像ファイルは使わず、起動時に1回だけ描いて使い回す。
import * as THREE from '../lib/three.module.min.js';

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const gray = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
function make(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8;
  if (repeat) x.wrapS = x.wrapT = THREE.RepeatWrapping;
  return x;
}
const lin = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s)); return g; };

/** 磨いた石の床。2m四方ぶん */
export const floorTexture = () => make(512, 512, (c, W) => {
  const n = 4, s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = gray(222 + rnd() * 18); c.fillRect(i * s, j * s, s, s); }
  for (let i = 0; i < 9000; i++) { const v = rnd(); c.fillStyle = v < .45 ? gray(120 + rnd() * 50, .5) : v < .8 ? gray(255, .55) : `rgba(150,125,100,.35)`; const r = .6 + rnd() * 1.7; c.fillRect(rnd() * W, rnd() * W, r, r); }
  for (let i = 0; i < 26; i++) { c.fillStyle = gray(rnd() < .5 ? 90 : 255, .035); c.beginPath(); c.ellipse(rnd() * W, rnd() * W, 30 + rnd() * 70, 12 + rnd() * 30, rnd() * 3, 0, 7); c.fill(); }
  c.fillStyle = gray(120, .85); for (let i = 0; i < n; i++) { c.fillRect(i * s - 1, 0, 2, W); c.fillRect(0, i * s - 1, W, 2); }
}, true);

/** つやのある陶器タイルの壁。1.2m四方ぶん */
export const wallTexture = () => make(512, 512, (c, W) => {
  const nx = 4, ny = 8, w = W / nx, h = W / ny;
  c.fillStyle = gray(168); c.fillRect(0, 0, W, W);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const v = 226 + rnd() * 22, x = i * w + 1.5, y = j * h + 1.5;
    c.fillStyle = lin(c, x, y, x, y + h, gray(v + 7), gray(v), gray(v - 9)); c.fillRect(x, y, w - 3, h - 3);
    c.fillStyle = gray(255, .55); c.fillRect(x, y, w - 3, 2); c.fillStyle = gray(90, .22); c.fillRect(x, y + h - 5, w - 3, 2);
  }
}, true);

// 貼り物をまとめた1枚。[左, 上, 幅, 高さ]
export const DECO = { vending: [0, 0, 256, 460], art0: [260, 0, 180, 256], art1: [444, 0, 180, 256], art2: [628, 0, 180, 256], art3: [812, 0, 180, 256],
  tactile: [260, 262, 512, 64], night: [260, 330, 640, 126], steel: [780, 262, 120, 120], shutter: [904, 262, 116, 190], shop0: [0, 470, 508, 270], shop1: [512, 470, 508, 270], shop2: [0, 746, 508, 270], fence: [512, 746, 508, 270] };
export const decoUV = k => { const [x, y, w, h] = DECO[k]; return [(x + 1) / 1024, 1 - (y + h - 1) / 1024, (x + w - 1) / 1024, 1 - (y + 1) / 1024]; };
export const decoTexture = () => make(1024, 1024, c => {
  const at = (k, f) => { const [x, y, w, h] = DECO[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
  at('vending', (w, h) => {
    c.fillStyle = lin(c, 0, 0, w, 0, '#c9ced2', '#f2f4f5', '#d5dadd'); c.fillRect(0, 0, w, h);
    c.fillStyle = lin(c, 0, 14, 0, 270, '#fdfefe', '#dcebf0'); c.fillRect(14, 14, w - 28, 262);
    const cs = ['#b5383a', '#2d6a8e', '#d9a43b', '#4b7d4a', '#7a4a34', '#d8dcdf', '#33475f', '#c56a3a'];
    for (let r = 0; r < 3; r++) { for (let i = 0; i < 8; i++) { const x = 24 + i * 27, y = 24 + r * 84, k = cs[(i * 3 + r * 5) % 8];
      c.fillStyle = k; c.beginPath(); c.roundRect(x, y + 12, 19, 48, 4); c.fill(); c.fillStyle = '#eceff0'; c.fillRect(x + 5, y + 5, 9, 8); c.fillRect(x, y + 28, 19, 12);
      c.fillStyle = gray(255, .4); c.fillRect(x + 3, y + 13, 3, 45); c.fillStyle = '#2f6fb3'; c.fillRect(x + 2, y + 65, 15, 5); } c.fillStyle = gray(120, .5); c.fillRect(14, 24 + r * 84 + 61, w - 28, 3); }
    c.fillStyle = '#3c4348'; c.fillRect(w - 74, 296, 50, 34); c.fillStyle = '#9fd4a0'; c.fillRect(w - 68, 302, 38, 12);
    c.fillStyle = '#262b2f'; c.beginPath(); c.roundRect(28, 372, w - 56, 54, 6); c.fill(); c.fillStyle = gray(255, .12); c.fillRect(34, 378, w - 68, 10);
  });
  const text = (x, y, w, n, col) => { c.fillStyle = col; for (let i = 0; i < n; i++) c.fillRect(x, y + i * 9, w * (1 - (i % 3) * .17), 3.5); };
  at('art0', (w, h) => { c.fillStyle = lin(c, 0, 0, 0, h, '#7fa9c9', '#e9d6bf', '#d9a98a'); c.fillRect(0, 0, w, h); // 山と湖
    for (const [y, a, col] of [[120, 34, '#8496a8'], [146, 24, '#5f7688'], [168, 14, '#3f5a62']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 4) c.lineTo(x, y - Math.abs(Math.sin(x * .021 + y)) * a - Math.sin(x * .13) * 3); c.lineTo(w, h); c.fill(); }
    c.fillStyle = lin(c, 0, 176, 0, h, '#9db6c0', '#48656f'); c.fillRect(0, 176, w, 60); c.fillStyle = '#f6f3ea'; c.fillRect(0, 222, w, 34); text(12, 230, 110, 2, '#4a5a60'); });
  at('art1', (w, h) => { c.fillStyle = '#efe7da'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(90, 128, 8, 90, 128, 66); g.addColorStop(0, '#5a3521'); g.addColorStop(.7, '#7a4a2d'); g.addColorStop(.74, '#fbf8f2'); g.addColorStop(1, '#d9d2c6'); // コーヒー
    c.fillStyle = gray(60, .18); c.beginPath(); c.ellipse(98, 140, 72, 68, 0, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(90, 128, 66, 0, 7); c.fill(); c.strokeStyle = '#d8b48c'; c.lineWidth = 5; c.beginPath(); c.arc(90, 126, 22, .4, 5); c.stroke(); text(24, 20, 130, 2, '#6a4a38'); text(24, 218, 90, 3, '#a08a78'); });
  at('art2', (w, h) => { c.fillStyle = lin(c, 0, 0, 0, h, '#2b3a5a', '#8a5f7c', '#e2a183'); c.fillRect(0, 0, w, h); // 夕暮れの街
    for (let i = 0; i < 16; i++) { const x = i * 12, y = 110 + ((i * 53) % 60); c.fillStyle = i % 2 ? '#2a3048' : '#363c58'; c.fillRect(x, y, 13, h); for (let k = 0; k < 8; k++) if ((i + k * 3) % 3) { c.fillStyle = '#e8c98a'; c.fillRect(x + 3, y + 8 + k * 14, 3, 4); } } text(14, 18, 120, 3, '#f2e4dc'); });
  at('art3', (w, h) => { c.fillStyle = '#dfe6da'; c.fillRect(0, 0, w, h); // 花
    for (let i = 0; i < 34; i++) { const x = rnd() * w, y = 60 + rnd() * 150, r = 10 + rnd() * 12; c.fillStyle = ['#c98a96', '#e0b3b0', '#b46f82', '#efd6cc'][i % 4]; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.257) * r * .6, y + Math.sin(k * 1.257) * r * .6, r * .5, r * .38, k * 1.257, 0, 7); c.fill(); } c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(x, y, r * .22, 0, 7); c.fill(); }
    c.fillStyle = '#f7f7f2'; c.fillRect(0, 218, w, 38); text(12, 227, 130, 2, '#5d6d58'); });
  at('tactile', (w, h) => { c.fillStyle = '#c9a94c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { c.fillStyle = gray(60, .25); c.fillRect(i * 64, 0, 1.5, h); for (let k = 0; k < 4; k++) { const y = 8 + k * 14; c.fillStyle = 'rgba(95,72,20,.5)'; c.beginPath(); c.roundRect(i * 64 + 6, y + 2, 52, 8, 4); c.fill(); c.fillStyle = '#dcc069'; c.beginPath(); c.roundRect(i * 64 + 6, y, 52, 7, 4); c.fill(); } } });
  at('night', (w, h) => { // ピントの合っていない夜の街
    c.fillStyle = lin(c, 0, 0, 0, h, '#0c1322', '#1a2540', '#3a3a4e', '#1a1c24'); c.fillRect(0, 0, w, h);
    for (let i = 0; i < 13; i++) { const x = i * 52 - 10, y = 14 + (i * 37 % 46), W = 40 + i % 3 * 12; c.fillStyle = lin(c, x, 0, x + W, 0, '#141c2e', '#222c44', '#161e30'); c.fillRect(x, y, W, h * .78 - y); for (let k = 0; k < 40; k++) if (rnd() < .42) { c.fillStyle = rnd() < .7 ? 'rgba(255,214,140,.75)' : 'rgba(190,220,240,.6)'; c.fillRect(x + 5 + (k % 5) * W / 6, y + 5 + Math.floor(k / 5) * 9, 4.5, 3.6); } }
    c.fillStyle = lin(c, 0, h * .76, 0, h, '#3b3638', '#20232d', '#2c2e38'); c.fillRect(0, h * .76, w, h);
    for (let i = 0; i < 46; i++) { const x = rnd() * w, y = h * (.62 + rnd() * .16), r = 1.4 + rnd() * 2.2; c.fillStyle = ['rgba(255,190,110,.42)', 'rgba(255,240,205,.4)', 'rgba(230,90,70,.35)', 'rgba(130,200,190,.3)'][i % 4]; c.beginPath(); c.ellipse(x, y, r * 5, r, 0, 0, 7); c.fill(); c.fillRect(x - 2, h * .8, 4, h * .16 * rnd()); } });
  at('steel', (w, h) => { c.fillStyle = lin(c, 0, 0, w, 0, '#8d979d', '#dfe5e8', '#aab3b8', '#eef1f2', '#929ca2'); c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = gray(rnd() < .5 ? 70 : 255, .06); c.fillRect(0, rnd() * h, w, 1); } });
  at('shutter', (w, h) => { for (let i = 0; i < 14; i++) { const y = i * h / 14, k = h / 14; c.fillStyle = lin(c, 0, y, 0, y + k, '#dde2e4', '#b4bcc0', '#7d878d'); c.fillRect(0, y, w, k + 1); } for (let i = 0; i < 30; i++) { c.fillStyle = gray(60, .05); c.fillRect(rnd() * w, 0, 1 + rnd() * 3, h); } });
  const shop = (k, wall, glow, item) => at(k, (w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h); c.fillStyle = lin(c, 0, 0, 0, 46, gray(255, .18), gray(0, .1)); c.fillRect(0, 0, w, 46); text(w / 2 - 70, 16, 140, 2, glow);
    c.fillStyle = lin(c, 0, 54, 0, h, glow, '#b98f5e'); c.fillRect(14, 54, w - 28, h - 66);
    for (let r = 0; r < 3; r++) { const y = 112 + r * 52; for (let i = 0; i < 15; i++) item(26 + i * 31, y, i + r * 4); c.fillStyle = '#7b5a3d'; c.fillRect(18, y, w - 36, 6); c.fillStyle = gray(0, .16); c.fillRect(18, y + 6, w - 36, 10); }
    c.fillStyle = lin(c, 14, 54, w * .7, h, gray(255, .3), gray(255, 0), gray(255, .12), gray(255, 0)); c.fillRect(14, 54, w - 28, h - 66);
    c.strokeStyle = '#4b4f52'; c.lineWidth = 7; c.strokeRect(14, 54, w - 28, h - 64); c.beginPath(); c.moveTo(w * .34, 54); c.lineTo(w * .34, h); c.moveTo(w * .67, 54); c.lineTo(w * .67, h); c.lineWidth = 4; c.stroke(); });
  shop('shop0', '#5c4334', '#fff0cf', (x, y, i) => { c.fillStyle = ['#c98a4a', '#b26a35', '#dcb37a'][i % 3]; c.beginPath(); c.ellipse(x + 11, y - 7, 12, 8 + i % 3 * 2, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(90,50,20,.5)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x + 5, y - 11); c.lineTo(x + 15, y - 5); c.stroke(); });
  shop('shop1', '#41525c', '#f3f7f6', (x, y, i) => { c.fillStyle = ['#8f4f55', '#4f6f86', '#c7a86a', '#6f7f5e', '#d5cfc4'][i % 5]; c.fillRect(x, y - 22 - i % 4 * 4, 9, 22 + i % 4 * 4); c.fillRect(x + 11, y - 26, 7, 26); c.fillStyle = gray(255, .5); c.fillRect(x + 2, y - 18, 5, 3); });
  shop('shop2', '#6d3c43', '#ffeadb', (x, y, i) => { c.fillStyle = ['#a9656d', '#d9b0a0', '#6e8f7a', '#e2cf9a'][i % 4]; c.beginPath(); c.roundRect(x, y - 24, 22, 24, 3); c.fill(); c.fillStyle = '#f7efe4'; c.fillRect(x + 9, y - 24, 4, 24); c.fillRect(x, y - 15, 22, 3); });
  at('fence', (w, h) => { c.fillStyle = lin(c, 0, 0, 0, h, '#eef0f0', '#cfd4d6'); c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = gray(90, .35); c.fillRect(i * w / 5, 0, 2, h); c.fillStyle = gray(255, .7); c.fillRect(i * w / 5 + 2, 0, 3, h); }
    c.save(); c.beginPath(); c.rect(0, 150, w, 46); c.clip(); c.fillStyle = '#f6f3ee'; c.fillRect(0, 150, w, 46); c.fillStyle = '#d9682a'; for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(i * 48, 196); c.lineTo(i * 48 + 24, 196); c.lineTo(i * 48 + 60, 150); c.lineTo(i * 48 + 36, 150); c.fill(); } c.restore();
    for (let i = 0; i < 40; i++) { c.fillStyle = gray(70, .06); c.fillRect(rnd() * w, h - rnd() * 60, 2 + rnd() * 20, 2); } });
});

// 電車の側面 [左, 上, 幅, 高さ]
const TRAIN = { side: [0, 0, 768, 460], door: [772, 0, 124, 340], inside: [0, 464, 768, 300], floor: [772, 464, 200, 200] };
export const trainUV = k => { const [x, y, w, h] = TRAIN[k]; return [(x + 1) / 1024, 1 - (y + h - 1) / 768, (x + w - 1) / 1024, 1 - (y + 1) / 768]; };
export const trainTexture = color => make(1024, 768, c => {
  const at = (k, f) => { const [x, y, w, h] = TRAIN[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); };
  const steel = (w, h) => { c.fillStyle = lin(c, 0, 0, 0, h, '#c2c9cd', '#eff2f3', '#c9d0d3', '#aeb7bb', '#8c969b'); c.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { c.fillStyle = gray(rnd() < .5 ? 80 : 255, .05); c.fillRect(0, rnd() * h, w, 1); } };
  const glass = (x, y, w, h) => { c.fillStyle = '#23282c'; c.beginPath(); c.roundRect(x - 6, y - 6, w + 12, h + 12, 14); c.fill();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 9); c.clip(); c.fillStyle = lin(c, 0, y, 0, y + h, '#fff7e2', '#e9dcc0', '#8d8674'); c.fillRect(x, y, w, h);
    c.fillStyle = '#5b625f'; for (let i = 0; i < w; i += 46) { c.beginPath(); c.arc(x + i + 24, y + h - 26, 11, 0, 7); c.fill(); c.fillRect(x + i + 8, y + h - 16, 32, 20); }
    c.fillStyle = lin(c, x, y, x + w, y + h, gray(255, .42), gray(255, .03), gray(255, .2), gray(255, 0)); c.fillRect(x, y, w, h); c.restore(); };
  at('side', (w, h) => { steel(w, h); c.fillStyle = color; c.fillRect(0, 40, w, 24); c.fillRect(0, 318, w, 44); c.fillStyle = gray(255, .25); c.fillRect(0, 318, w, 8);
    glass(60, 110, 250, 150); glass(360, 110, 250, 150); c.fillStyle = gray(60, .35); for (const x of [4, 332, 700]) c.fillRect(x, 0, 2, h); c.fillStyle = gray(30, .5); c.fillRect(0, h - 40, w, 40); });
  at('door', (w, h) => { steel(w, h); glass(24, 44, w - 48, 130); c.fillStyle = color; c.fillRect(0, 214, w, 30); c.fillStyle = '#2b3034'; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); });
  at('inside', (w, h) => { c.fillStyle = lin(c, 0, 0, 0, h, '#fffaf0', '#efe9da', '#d6cfbd'); c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { c.fillStyle = lin(c, 0, 50, 0, 160, '#1c2436', '#303a52'); c.beginPath(); c.roundRect(22 + i * 190, 50, 154, 106, 10); c.fill(); c.fillStyle = gray(255, .14); c.fillRect(32 + i * 190, 56, 40, 94); }
    c.fillStyle = lin(c, 0, 176, 0, 256, '#55897c', '#3b6a5f'); for (let i = 0; i < 16; i++) { c.beginPath(); c.roundRect(4 + i * 48, 176, 45, 84, 9); c.fill(); } c.fillStyle = gray(80, .4); c.fillRect(0, 262, w, 38);
    for (let i = 0; i < 20; i++) { const x = 20 + i * 38; c.strokeStyle = '#8d9396'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 26); c.stroke(); c.beginPath(); c.arc(x, 34, 8, 0, 7); c.stroke(); } });
  at('floor', (w, h) => { c.fillStyle = '#9c9f9b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = gray(rnd() * 255, .2); c.fillRect(rnd() * w, rnd() * h, 2, 2); } });
});

/** 夜のビルの窓 */
export const facadeTexture = n => make(256, 512, (c, w, h) => {
  c.fillStyle = ['#20283a', '#2a2f3d', '#1b2334'][n % 3]; c.fillRect(0, 0, w, h);
  const cols = 6 + n % 3, rows = 14, cw = w / cols, rh = h / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const v = rnd(), x = i * cw + 5, y = j * rh + 8;
    c.fillStyle = v < .34 ? lin(c, 0, y, 0, y + rh, '#ffe9b8', '#c89a58') : v < .46 ? lin(c, 0, y, 0, y + rh, '#dff0f6', '#8fb0c2') : lin(c, x, y, x + cw, y + rh, '#33415c', '#1a2236'); c.fillRect(x, y, cw - 10, rh - 13);
    if (v < .46) { c.fillStyle = gray(30, .35); c.fillRect(x + rnd() * cw * .5, y + rh * .3, 5 + rnd() * 9, rh * .33); } c.fillStyle = gray(0, .35); c.fillRect(x + cw / 2 - 6, y, 1.5, rh - 13); }
  c.fillStyle = gray(255, .05); for (let j = 0; j < rows; j++) c.fillRect(0, j * rh, w, 3);
});
/** 光のにじみ・足もとの影に使う、まるいぼかし */
export const glowTexture = (inner, outer) => make(128, 128, c => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, inner); g.addColorStop(1, outer); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
