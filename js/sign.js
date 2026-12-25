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
/** a は45度単位の向き。まっすぐで階段があるときは階段の絵を添える */
function arrow(c, a, stairs, x, y, r, color = '#fff') {
  c.save(); c.translate(x, y); c.strokeStyle = color; c.lineWidth = r * .32; c.lineCap = c.lineJoin = 'round';
  if (a === 0 && stairs) {
    c.beginPath(); c.moveTo(-r * 1.5, -r * .75);
    for (let i = 0; i < 3; i++) { c.lineTo(-r * 1.5 + (i + 1) * r * .55, -r * .75 + i * r * .55); c.lineTo(-r * 1.5 + (i + 1) * r * .55, -r * .75 + (i + 1) * r * .55); }
    c.lineWidth = r * .2; c.stroke(); c.translate(r * .75, 0); c.lineWidth = r * .32;
    if (stairs < 0) c.rotate(Math.PI);
  } else c.rotate(a * Math.PI / 4);
  c.beginPath(); c.moveTo(0, r * .9); c.lineTo(0, -r * .85); c.moveTo(-r * .72, -r * .15); c.lineTo(0, -r * .9); c.lineTo(r * .72, -r * .15); c.stroke();
  c.restore();
}
/** ビルの印。屋上に 星・月・太陽・魚・葉・傘・冠 のどれかが付く */
export function tower(c, n, x, y, r, wall = '#2b3a63', mark = '#fff') {
  c.fillStyle = wall; c.beginPath(); c.roundRect(x - r * .82, y - r, r * 1.64, r * 2, r * .14); c.fill();
  for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,.42)'; c.fillRect(x - r * .6 + i * r * .33, y + r * .58, r * .2, r * .24); }
  const Y = y - r * .22, R = r * .6; c.fillStyle = c.strokeStyle = mark; c.lineWidth = R * .2; c.lineCap = c.lineJoin = 'round'; c.beginPath();
  if (n === 1) { for (let i = 0; i < 10; i++) { const k = i % 2 ? .45 : 1.08, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(x + Math.cos(a) * R * k, Y + Math.sin(a) * R * k); } c.fill(); }
  else if (n === 2) { c.arc(x, Y, R, .3 * Math.PI, 1.7 * Math.PI); c.quadraticCurveTo(x - R * .35, Y, x + R * .59, Y + R * .81); c.fill(); }
  else if (n === 3) { c.arc(x, Y, R * .5, 0, 7); c.fill(); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; c.moveTo(x + Math.cos(a) * R * .74, Y + Math.sin(a) * R * .74); c.lineTo(x + Math.cos(a) * R * 1.05, Y + Math.sin(a) * R * 1.05); } c.stroke(); }
  else if (n === 4) { c.ellipse(x - R * .2, Y, R * .8, R * .5, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x + R * .4, Y); c.lineTo(x + R * 1.1, Y - R * .5); c.lineTo(x + R * 1.1, Y + R * .5); c.fill(); c.fillStyle = wall; c.beginPath(); c.arc(x - R * .6, Y - R * .1, R * .1, 0, 7); c.fill(); }
  else if (n === 5) { c.moveTo(x - R * .8, Y + R * .85); c.quadraticCurveTo(x - R * 1.05, Y - R * .8, x + R * .95, Y - R * .95); c.quadraticCurveTo(x + R * .9, Y + R * .95, x - R * .8, Y + R * .85); c.fill(); c.strokeStyle = wall; c.lineWidth = R * .12; c.beginPath(); c.moveTo(x - R * .6, Y + R * .65); c.lineTo(x + R * .45, Y - R * .45); c.stroke(); }
  else if (n === 6) { c.arc(x, Y, R, Math.PI, 0); c.closePath(); c.fill(); c.beginPath(); c.moveTo(x, Y); c.lineTo(x, Y + R * .8); c.arc(x + R * .22, Y + R * .8, R * .22, Math.PI, 0, true); c.stroke(); }
  else { c.moveTo(x - R, Y + R * .75); c.lineTo(x - R, Y - R * .6); c.lineTo(x - R * .45, Y); c.lineTo(x, Y - R * .85); c.lineTo(x + R * .45, Y); c.lineTo(x + R, Y - R * .6); c.lineTo(x + R, Y + R * .75); c.closePath(); c.fill(); }
}
function exitIcon(c, x, y, r) { // 開いた扉と、外へ向かう矢印
  c.strokeStyle = c.fillStyle = '#111'; c.lineWidth = r * .22; c.lineJoin = 'round';
  c.strokeRect(x - r * .8, y - r * .85, r * 1.0, r * 1.7);
  c.beginPath(); c.moveTo(x - r * .4, y); c.lineTo(x + r * .8, y); c.moveTo(x + r * .4, y - r * .42); c.lineTo(x + r * .9, y); c.lineTo(x + r * .4, y + r * .42); c.stroke();
}
function row(c, r, x, y, w, h, show = 'all') {
  const noBadge = show === 'platform';
  const exit = r.kind === 'exit', pad = h * .1, cy = y + h / 2, R = h * .38;
  c.fillStyle = exit ? YELLOW : r.kind === 'gate' ? '#dfe4ee' : BLUE;
  c.beginPath(); c.roundRect(x, y, w, h, h * .12); c.fill();
  if (r.kind === 'gate') return text(c, t('gate'), x + w / 2, cy, h * .4, w - pad * 2, '#111', 'center');
  if (!exit && show === 'building') { tower(c, r.building, x + h / 2, cy, h * .42, '#fff', BLUE); return text(c, t('b' + r.building), x + h * .98, cy, h * .4, w - h * 1.06, '#fff'); }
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
  if (r.building && !exit) { if (room > h * .5) tower(c, r.building, wx + h * .36, cy, h * .38, '#fff', BLUE); return; }
  c.font = `800 ${h * .3}px ${FONT}`; // 小さすぎて読めない文字は載せない（色と印で分かる）
  if (c.measureText(word).width * .55 < room) text(c, word, wx, cy + h * .12, h * .3, room, col);
}
/** 仮の案内：白い紙を貼って、すみをテープで留める */
function paper(c, x, y, w, h) {
  c.save(); c.translate(x + w / 2, y + h / 2); c.rotate(-.008); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-w / 2 + 5, -h / 2 + 7, w, h); c.fillStyle = '#f7f5ee'; c.fillRect(-w / 2, -h / 2, w, h);
  c.fillStyle = 'rgba(216,150,90,.85)'; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.save(); c.translate(a * (w / 2 - 6), b * (h / 2 - 5)); c.rotate(a * b * -.75); c.fillRect(-24, -8, 48, 16); c.restore(); } c.restore();
}
/** 閉まった道：元の案内の上に×と工事の札 */
function closedMark(c, x, w, H) {
  c.fillStyle = 'rgba(16,28,61,.62)'; c.fillRect(x, H * .02, w, H * .96);
  c.strokeStyle = '#e2443c'; c.lineWidth = H * .045; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * .12, H * .1); c.lineTo(x + w * .88, H * .9); c.moveTo(x + w * .88, H * .1); c.lineTo(x + w * .12, H * .9); c.stroke();
  const y = H * .42, h = H * .16; c.fillStyle = '#f4f1ea'; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h * .16); c.rect(x, y + h * .84, w, h * .16); c.clip(); c.fillStyle = '#dd6a2b'; for (let i = -2; i < 20; i++) { c.beginPath(); c.moveTo(x + i * 26, y + h); c.lineTo(x + i * 26 + 13, y + h); c.lineTo(x + i * 26 + 38, y); c.lineTo(x + i * 26 + 25, y); c.fill(); } c.restore();
  text(c, t('work'), x + w / 2, y + h / 2, h * .5, w * .86, '#1a1d24', 'center');
}
/** hint を付けると自分の路線だけを目立たせる（間違えたあとの振り返り用） */
export function drawSign(cv, model, hint = false) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height, n = model.cols.length, g = W * .014, cw = (W - g * (n + 1)) / n;
  c.direction = 'ltr'; // 並びは常に実際の左右どおり。アラビア文字は1語の中で正しくつながる
  c.clearRect(0, 0, W, H); c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  c.fillStyle = '#fff'; c.fillRect(0, 0, W, H * .012); c.fillRect(0, H * .988, W, H * .012);
  const top = H * .235, rh = (H - top - g * 2) / model.max;
  model.cols.forEach((col, i) => {
    const x = g + i * (cw + g);
    if (i) { c.fillStyle = '#44527c'; c.fillRect(x - g * .65, H * .06, g * .3, H * .88); }
    if (col.temporary) paper(c, x, H * .02, cw, H * .96);
    arrow(c, col.a, col.stairs, x + cw / 2, H * .125, H * .08, col.temporary ? '#1a1d24' : '#fff');
    col.rows.forEach((r, j) => {
      c.globalAlpha = hint && !r.goal ? .22 : 1;
      if (col.temporary && !r.goal) c.globalAlpha *= .9;
      const m = col.temporary ? cw * .045 : 0; row(c, r, x + m, top + j * rh, cw - m * 2, rh - g, model.show);
      c.globalAlpha = 1;
      if (hint && r.goal) { c.strokeStyle = '#fff'; c.lineWidth = g * .8; c.beginPath(); c.roundRect(x, top + j * rh, cw, rh - g, rh * .12); c.stroke(); }
    });
    if (col.shut) closedMark(c, x, cw, H);
  });
}
/** 行き止まりやホームの札 */
export function drawPlate(cv, node, st) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = NAVY; c.fillRect(0, 0, W, H);
  if (node.type === 'gate') return text(c, t('gate'), W / 2, H / 2, H * .42, W * .85, '#fff', 'center');
  const goal = node.type === 'goal', h = goal ? H * .8 : H * .58;
  row(c, { kind: 'line', line: node.line, platforms: [node.platform], building: st?.buildings[node.line] }, W * .18, H * (goal ? .1 : .06), W * .64, h);
  if (!goal) text(c, t('closed'), W / 2, H * .82, H * .19, W * .92, '#fff', 'center');
}
export function drawExit(cv, n) {
  const c = cv.getContext('2d'), W = cv.width, H = cv.height;
  c.fillStyle = YELLOW; c.fillRect(0, 0, W, H);
  exitIcon(c, W * .14, H / 2, H * .34);
  text(c, String(n), W * .3, H / 2, H * .85, W * .2, '#111');
  text(c, t('exit'), W * .5, H / 2, H * .5, W * .45, '#111');
}
