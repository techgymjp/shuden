// 終わったあとに見せる、上から見た駅の地図。
import { LINES } from './station.js';
import { badge, YELLOW, NAVY } from './sign.js';

export const lengthOf = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[2] - p[i - 1][2]) : 0, 0);

/** progress(0〜1) のところまで足あとを付ける。cv の高さは駅の形に合わせて変わる */
export function drawMap(cv, { st, trail, best, kind }, progress) {
  const N = Object.values(st.nodes), xs = N.map(n => n.x), zs = N.map(n => n.z);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), turn = z1 - z0 > x1 - x0; // 横長に置く
  const w = turn ? z1 - z0 : x1 - x0, h = turn ? x1 - x0 : z1 - z0, PAD = 46, W = 660, k = Math.min((W - PAD * 2) / w, 470 / h), H = Math.round(h * k + PAD * 2);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const ox = (W - w * k) / 2, c = cv.getContext('2d');
  const at = (x, z) => turn ? [ox + (z1 - z) * k, PAD + (x - x0) * k] : [ox + (x - x0) * k, PAD + (z - z0) * k];
  const line = (pts, color, width, dash = []) => { c.beginPath(); for (const p of pts) c.lineTo(...p); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); c.stroke(); c.setLineDash([]); };
  c.lineCap = c.lineJoin = 'round'; c.fillStyle = NAVY; c.fillRect(0, 0, W, H);

  // 深い階から順に通路を描く。階段は横線で示す
  const wide = 30;
  for (const e of [...st.edges].sort((a, b) => a.ya + a.yb - b.ya - b.yb)) {
    const a = st.nodes[e.a], b = st.nodes[e.b], p = at(a.x, a.z), q = at(b.x, b.z);
    line([p, q], NAVY, wide + 8); line([p, q], '#3b4a78', wide);
    if (a.y !== b.y) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d;
      for (let i = -2; i <= 2; i++) { const mx = (p[0] + q[0]) / 2 + ux * i * 7, my = (p[1] + q[1]) / 2 + uy * i * 7; line([[mx - uy * 12, my + ux * 12], [mx + uy * 12, my - ux * 12]], '#6a7aad', 2.5); } }
  }
  c.lineCap = 'butt'; line(best.map(p => at(p[0], p[2])), '#8fc0ff', 7, [15, 9]); c.lineCap = 'round';

  for (const n of N) {
    const [x, y] = at(n.x, n.z);
    if (n.type === 'exit') { c.fillStyle = YELLOW; c.beginPath(); c.roundRect(x - 20, y - 20, 40, 40, 7); c.fill(); label(c, n.exit, x, y, 30, '#111'); }
    else if (n.type === 'platform' || n.type === 'goal') {
      const r = n.type === 'goal' ? 31 : 20;
      c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - r, y - r, r * 2, r * 2, 8); c.fill();
      if (n.type === 'goal') { c.strokeStyle = LINES[n.line].color; c.lineWidth = 5; c.stroke(); }
      badge(c, n.line, x, y, r * .78);
    } else if (n.type === 'gate') { c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); }
  }

  // 足あと。行きと帰りが重ならないように、進む向きの右側へ寄せる
  const total = lengthOf(trail) * k, end = total * progress, prints = [], marks = [];
  let done = 0, tip = at(trail[0][0], trail[0][2]), track = [];
  for (let i = 1; i < trail.length && done < end; i++) {
    const p = at(trail[i - 1][0], trail[i - 1][2]), q = at(trail[i][0], trail[i][2]), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < .5) continue;
    const ux = (q[0] - p[0]) / d, uy = (q[1] - p[1]) / d, len = Math.min(d, end - done), rx = -uy * 8, ry = ux * 8;
    track.push([p[0] + rx, p[1] + ry]); tip = [p[0] + ux * len + rx, p[1] + uy * len + ry]; track.push(tip);
    for (let s = 14 - done % 14; s < len; s += 14) prints.push([p[0] + ux * s + rx, p[1] + uy * s + ry, ux, uy, Math.round((done + s) / 14) % 2 ? 1 : -1]);
    const n = trail[i + 1];
    if (n && len === d) { const r = at(n[0], n[2]); if ((r[0] - q[0]) * ux + (r[1] - q[1]) * uy < -1) marks.push(q); } // 引き返した場所
    done += d;
  }
  if (track.length) { line(track, NAVY, 13); line(track, '#ff7a45', 8); }
  c.fillStyle = '#ffe3d2';
  for (const [x, y, ux, uy, s] of prints) { c.beginPath(); c.ellipse(x - uy * s * 4.5, y + ux * s * 4.5, 5, 2.6, Math.atan2(uy, ux), 0, 7); c.fill(); }
  for (const [x, y] of marks) { c.fillStyle = '#e0303c'; c.beginPath(); c.arc(x, y - 30, 17, 0, 7); c.moveTo(x - 7, y - 16); c.lineTo(x, y - 5); c.lineTo(x + 7, y - 16); c.fill(); label(c, '!?', x, y - 30, 21, '#fff'); }
  // 今いる場所の顔
  const [x, y] = tip, sad = kind !== 'win' && progress === 1;
  c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, 22, 0, 7); c.fill();
  c.fillStyle = '#3a2418'; c.beginPath(); c.arc(x, y - 1, 18, 0, 7); c.arc(x + 9, y - 19, 7, 0, 7); c.fill();
  c.fillStyle = '#f0c39d'; c.beginPath(); c.ellipse(x, y + 4, 14, 12, 0, 0, 7); c.fill();
  c.fillStyle = '#2a1c18'; for (const s of [-5, 5]) { c.beginPath(); c.arc(x + s, y + 2, 2.4, 0, 7); c.fill(); }
  c.strokeStyle = '#a03a36'; c.lineWidth = 2.6; c.beginPath(); if (sad) c.arc(x, y + 14, 5, Math.PI * 1.15, Math.PI * 1.85); else c.arc(x, y + 7, 5, .15 * Math.PI, .85 * Math.PI); c.stroke();
}
function label(c, s, x, y, size, color) { c.font = `900 ${size}px system-ui,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color; c.fillText(s, x, y + size * .05); }
