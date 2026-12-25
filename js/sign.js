// 案内板と札を描く。色だけに頼らず、番号・形・絵を必ず付ける。
import { LINES } from './station.js';
import { t } from './i18n.js';

export const BLUE = '#1450d2', YELLOW = '#ffd400', NAVY = '#101c3d';
const FONT = 'system-ui,-apple-system,"Hiragino Sans","Noto Sans JP","Noto Sans",sans-serif';

const poly = (c, x, y, r, n, rot) => {
  c.beginPath();
  for (let i = 0; i < n; i++) { const a = rot + i * 2 * Math.PI / n; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
  c.closePath();
};
export function badge(c, line, x, y, r) {
  const { color, shape } = LINES[line];
  let ty = y;
  if (shape === 'circle') { c.beginPath(); c.arc(x, y, r, 0, 7); }
  else if (shape === 'square') { c.beginPath(); c.roundRect(x - r * .88, y - r * .88, r * 1.76, r * 1.76, r * .2); }
  else if (shape === 'triangle') { poly(c, x, y + r * .22, r * 1.25, 3, -Math.PI / 2); ty = y + r * .28; }
  else if (shape === 'diamond') poly(c, x, y, r * 1.12, 4, 0);
  else poly(c, x, y, r * 1.03, 6, 0);
  c.fillStyle = color; c.fill();
  text(c, line, x, ty, shape === 'triangle' ? r * 1.15 : r * 1.4, r * 2, '#fff', 'center');
}
function text(c, s, x, y, size, max, color, align = 'left') {
  c.font = `800 ${size}px ${FONT}`;
  const w = c.measureText(s).width;
  if (w > max) c.font = `800 ${Math.max(6, size * max / w)}px ${FONT}`;
  c.fillStyle = color; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y + size * .04);
}
function arrow(c, key, stairs, x, y, r) {
  c.save(); c.translate(x, y); c.strokeStyle = '#fff'; c.lineWidth = r * .32; c.lineCap = c.lineJoin = 'round';
  if (key === 'F' && stairs) { // 階段の絵と、上り下りの向き
    c.beginPath(); c.moveTo(-r * 1.5, -r * .75);
    for (let i = 0; i < 3; i++) { c.lineTo(-r * 1.5 + (i + 1) * r * .55, -r * .75 + i * r * .55); c.lineTo(-r * 1.5 + (i + 1) * r * .55, -r * .75 + (i + 1) * r * .55); }
    c.lineWidth = r * .2; c.stroke(); c.translate(r * .75, 0); c.lineWidth = r * .32;
    if (stairs < 0) c.rotate(Math.PI);
  } else c.rotate({ L: -Math.PI / 2, F: 0, R: Math.PI / 2 }[key]);
  c.beginPath(); c.moveTo(0, r * .9); c.lineTo(0, -r * .85); c.moveTo(-r * .72, -r * .15); c.lineTo(0, -r * .9); c.lineTo(r * .72, -r * .15); c.stroke();
  c.restore();
}
function exitIcon(c, x, y, r) { // 開いた扉と、外へ向かう矢印
  c.strokeStyle = c.fillStyle = '#111'; c.lineWidth = r * .22; c.lineJoin = 'round';
  c.strokeRect(x - r * .8, y - r * .85, r * 1.0, r * 1.7);
  c.beginPath(); c.moveTo(x - r * .4, y); c.lineTo(x + r * .8, y); c.moveTo(x + r * .4, y - r * .42); c.lineTo(x + r * .9, y); c.lineTo(x + r * .4, y + r * .42); c.stroke();
}
function row(c, r, x, y, w, h, noBadge) {
  const exit = r.kind === 'exit', pad = h * .1, cy = y + h / 2, R = h * .38;
  c.fillStyle = exit ? YELLOW : r.kind === 'gate' ? '#dfe4ee' : BLUE;
  c.beginPath(); c.roundRect(x, y, w, h, h * .12); c.fill();
  if (r.kind === 'gate') return text(c, t('gate'), x + w / 2, cy, h * .4, w - pad * 2, '#111', 'center');
  const col = exit ? '#111' : '#fff', num = exit ? String(r.n) : r.platforms.join('·'), word = t(exit ? 'exit' : 'platform');
  let nx = x + pad * 1.5;
  if (exit) { exitIcon(c, x + pad + R, cy, R * .95); nx = x + pad * 2.4 + R * 2; }
  else if (!noBadge) {
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x + pad * .6, y + pad * .6, h - pad * 1.2, h - pad * 1.2, h * .09); c.fill();
    badge(c, r.line, x + h / 2, cy, R); nx = x + h + pad * .5;
  }
  c.font = `800 ${h * .78}px ${FONT}`;
  const nw = c.measureText(num).width, max = x + w - nx - pad;
  text(c, num, nx, cy, h * .78, max * .62, col);
  const wx = nx + Math.min(nw, max * .62) + pad * .7, room = x + w - pad - wx;
  c.font = `800 ${h * .3}px ${FONT}`; // 小さすぎて読めない文字は載せない（色と印で分かる）
  if (c.measureText(word).width * .55 < room) text(c, word, wx, cy + h * .12, h * .3, room, col);
}
/** hint を付けると自分の路線だけを目立たせる（間違えたあとの振り返り用） */
export function drawSign(cv, model, hint = false) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, n = model.cols.length, g = W * .014, cw = (W - g * (n + 1)) / n;
  c.direction = 'ltr'; // 並びは常に実際の左右どおり。アラビア文字は1語の中で正しくつながる
  c.clearRect(0, 0, W, H); c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H * .012); c.fillRect(0, H * .988, W, H * .012);
  const top = H * .235, rh = (H - top - g * 2) / 3;
  model.cols.forEach((col, i) => {
    const x = g + i * (cw + g);
    if (i) { c.fillStyle = '#44527c'; c.fillRect(x - g * .65, H * .06, g * .3, H * .88); }
    arrow(c, col.key, col.stairs, x + cw / 2, H * .125, H * .08);
    col.rows.forEach((r, j) => {
      c.globalAlpha = hint && !r.goal ? .22 : 1;
      row(c, r, x, top + j * rh, cw, rh - g, model.platformsOnly);
      c.globalAlpha = 1;
      if (hint && r.goal) { c.strokeStyle = '#fff'; c.lineWidth = g * .8; c.beginPath(); c.roundRect(x, top + j * rh, cw, rh - g, rh * .12); c.stroke(); }
    });
  });
}
/** 行き止まりやホームの札 */
export function drawPlate(cv, node) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  if (node.type === 'gate') return text(c, t('gate'), W / 2, H / 2, H * .42, W * .85, '#fff', 'center');
  const goal = node.type === 'goal', h = goal ? H * .8 : H * .58;
  row(c, { kind: 'line', line: node.line, platforms: [node.platform] }, W * .18, H * (goal ? .1 : .06), W * .64, h, false);
  if (!goal) text(c, t('closed'), W / 2, H * .82, H * .19, W * .92, '#fff', 'center');
}
export function drawExit(cv, n) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = YELLOW; c.fillRect(0, 0, W, H);
  exitIcon(c, W * .14, H / 2, H * .34);
  text(c, String(n), W * .3, H / 2, H * .85, W * .2, '#111');
  text(c, t('exit'), W * .5, H / 2, H * .5, W * .45, '#111');
}
