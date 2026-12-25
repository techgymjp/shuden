// 駅・夜の街・人の3Dモデル。形と陰影は頂点に焼き込み、光の計算も影も使わない（スマホで軽くするため）。
import * as THREE from '../lib/three.module.min.js';
import { CONFIG } from './config.js';
import { DIRS, STAIR_RUN, LINES, floorY, other, heading, signModel } from './station.js';
import { drawSign, drawPlate, drawExit, NAVY } from './sign.js';

export const W = 3.2, H = 6.4;             // 通路の半分の幅、天井の高さ
export const FOG = new THREE.Color('#e9efe8');
const col = new THREE.Color();
const C = { floor: '#cfd3cd', ceil: '#eef1ec', wall: '#f4f1e4', tile: '#3f9c96', band: '#f7f7f2', light: '#ffffff', tact: '#c9b46c', rib: '#dcdccf', step: '#bfc5c2', riser: '#8e9a9b' };
export const yawOf = d => -d * Math.PI / 2;

class Geo {
  constructor() { this.p = []; this.c = []; this.u = []; }
  quad(a, b, c, d, color, shade = 1, uv = [0, 0, 1, 1]) {
    col.set(color).multiplyScalar(shade);
    const [u0, v0, u1, v1] = uv, U = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], P = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); this.c.push(col.r, col.g, col.b); this.u.push(...U[i]); }
  }
  /** three の形を、上からの光で陰影を付けて足す */
  add(g, color, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1) {
    g = g.index ? g.toNonIndexed() : g.clone();
    g.scale(sx, sy, sz); g.rotateY(ry); g.translate(x, y, z); g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal; col.set(color);
    for (let i = 0; i < p.count; i++) {
      const s = .8 + .2 * n.getY(i) + .07 * n.getX(i);
      this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.c.push(col.r * s, col.g * s, col.b * s); this.u.push(0, 0);
    }
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (mat.map) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; return m;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(1, 10, 7), TUBE = new THREE.CylinderGeometry(1, 1, 1, 9);

function tileTexture() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64;
  const c = cv.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64);
  c.fillStyle = '#d3d6d2'; c.fillRect(0, 0, 64, 2); c.fillRect(0, 0, 2, 64);
  c.fillStyle = '#f3f3f0'; c.fillRect(2, 2, 62, 4);
  const x = new THREE.CanvasTexture(cv); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.userData = { draw }; return x;
}

const opt = { vertexColors: true, side: THREE.DoubleSide };
export const plain = new THREE.MeshBasicMaterial(opt);
let tiled;

export function buildWorld(st, mobile) {
  const scene = new THREE.Scene(); scene.background = FOG; scene.fog = new THREE.Fog(FOG, 26, 82);
  tiled ||= new THREE.MeshBasicMaterial({ ...opt, map: tileTexture() });
  const chunks = {}, textures = [], people = [], doors = [], boards = [];
  const chunk = id => (chunks[id] = Object.assign(new THREE.Group(), { visible: false }));

  // ---- 通路 ----
  for (const e of st.edges) {
    const g = chunk('e' + e.id), P = new Geo(), T = new Geo(), A = st.nodes[e.a], B = st.nodes[e.b];
    const [dx, dz] = DIRS[e.dir], rx = -dz, rz = dx;
    const at = (s, side, y) => [A.x + dx * s + rx * side, y, A.z + dz * s + rz * side];
    const s0 = A.type === 'junction' ? W : 0, s1 = B.type === 'junction' ? e.len - W : B.type === 'goal' ? e.len - 9 : e.len;
    const m0 = (e.len - STAIR_RUN) / 2, m1 = m0 + STAIR_RUN, sloped = e.ya !== e.yb;
    const cuts = sloped ? [s0, m0, m1, s1] : [s0, s1], shadeSide = rx ? .97 : .92;
    const ry = yawOf(e.dir), box = (s, side, y, w, h, d, c) => { const q = at(s, side, y); P.add(BOX, c, ...q, ry, w, h, d); };
    for (let i = 0; i + 1 < cuts.length; i++) {
      const a = cuts[i], b = cuts[i + 1], ya = floorY(e, a), yb = floorY(e, b), slope = ya !== yb;
      if (!slope) {
        T.quad(at(a, -W, ya), at(b, -W, yb), at(b, W, yb), at(a, W, ya), C.floor, 1, [a, 0, b, W * 2]);
        P.quad(at(a, -.16, ya + .015), at(b, -.16, yb + .015), at(b, .16, yb + .015), at(a, .16, ya + .015), C.tact);
      } else {
        const n = 20, ds = (b - a) / n, dy = (yb - ya) / n;
        for (let k = 0; k < n; k++) {
          const sa = a + k * ds, sb = sa + ds, y = ya + (dy < 0 ? k : k + 1) * dy, lo = ya + k * dy, hi = lo + dy, r = dy < 0 ? sb : sa;
          P.quad(at(sa, -W, y), at(sb, -W, y), at(sb, W, y), at(sa, W, y), C.step);
          P.quad(at(r, -W, lo), at(r, W, lo), at(r, W, hi), at(r, -W, hi), C.riser);
        }
        for (const side of [-W + .25, W - .25]) P.quad(at(a, side, ya + .95), at(b, side, yb + .95), at(b, side, yb + 1.05), at(a, side, ya + 1.05), '#5b6c78');
      }
      P.quad(at(a, -W, ya + H), at(b, -W, yb + H), at(b, W, yb + H), at(a, W, ya + H), C.ceil, .93);
      for (const side of [-W, W]) {
        const wall = (G, lo, hi, c, k = 1) => G.quad(at(a, side, ya + lo), at(b, side, yb + lo), at(b, side, yb + hi), at(a, side, ya + hi), c, k * shadeSide, [a, lo, b, hi]);
        wall(T, 0, 1.4, C.tile); wall(P, 1.4, 1.56, C.band); wall(T, 1.56, H, C.wall);
      }
    }
    for (let s = s0 + 3; s < s1 - 1.5; s += 6) { // 蛍光灯と柱
      const y = floorY(e, s), y2 = floorY(e, s + 2.6);
      P.quad(at(s, -.9, y + H - .03), at(s + 2.6, -.9, y2 + H - .03), at(s + 2.6, .9, y2 + H - .03), at(s, .9, y + H - .03), C.light);
      if (!mobile && y === y2) P.quad(at(s, -.8, y + .008), at(s + 2.6, -.8, y + .008), at(s + 2.6, .8, y + .008), at(s, .8, y + .008), '#dfe3dd');
      for (const side of [-W + .1, W - .1]) box(s - .6, side, y + H / 2, .2, H, .5, C.rib);
    }
    // 壁の絵と自動販売機（色は案内板より控えめ）
    const art = ['#e7a99a', '#a9c9b7', '#a8b9d6', '#d9c7e0', '#e4d2a4'];
    for (let s = s0 + 5.4, i = e.id; s < s1 - 4; s += 6, i++) {
      if (floorY(e, s - 2) !== floorY(e, s + 2)) continue;
      const y = floorY(e, s), side = i % 2 ? 1 : -1;
      if (i % 4 === 2) {
        box(s, side * (W - .4), y + 1, .8, 2, 1.3, ['#e8ecee', '#c9707a', '#6d93b8'][i % 3]);
        box(s, side * (W - .81), y + 1.35, .02, .9, 1.05, '#dff0f2');
        for (let k = 0; k < 8; k++) box(s - .39 + (k % 4) * .26, side * (W - .84), y + 1.2 + (k > 3 ? .42 : 0), .04, .26, .14, art[(k + i) % 5]);
      } else if (i % 4 < 2) {
        const c = art[i % 5];
        box(s, side * (W - .03), y + 2.45, .06, 1.5, 1.1, '#8a8f8c'); box(s, side * (W - .05), y + 2.45, .06, 1.38, .98, '#fbfaf4');
        box(s, side * (W - .07), y + 2.65, .06, .7, .8, c); box(s, side * (W - .07), y + 2.05, .06, .08, .7, '#9aa39f'); box(s, side * (W - .07), y + 1.9, .06, .06, .5, '#c3c9c5');
      }
    }
    // 端のつくり
    for (const [n, s, back] of [[A, 0, 1], [B, e.len, -1]]) {
      if (n.type === 'junction' || n.type === 'goal') continue;
      const y = n.y, S = k => s + back * k;
      if (n.type === 'exit') { // 夜空の見える出口
        P.quad(at(s, -W, y), at(s, W, y), at(s, W, y + H), at(s, -W, y + H), '#111a38');
        for (let k = 0; k < 14; k++) box(S(.03), ((k * 37) % 60) / 10 - 3, y + 2.6 + ((k * 53) % 30) / 10, .05, .05, .02, '#f4f2d8');
        for (let k = 0; k < 5; k++) box(S(.05), -2.6 + k * 1.3, y + 1 + (k * 7 % 4) * .25, 1.1, 2 + (k * 7 % 4) * .5, .04, '#1d2950');
      } else if (n.type === 'platform') { // 閉まったシャッター
        T.quad(at(s, -W, y), at(s, W, y), at(s, W, y + H), at(s, -W, y + H), C.wall, .9, [0, 0, W * 2, H]);
        for (let k = 0; k < 12; k++) box(S(.12), 0, y + .14 + k * .27, 4.8, .22, .1, k % 2 ? '#aab4b8' : '#9ba6ab');
        for (const side of [-2.5, 2.5]) box(S(.2), side, y + 1.7, .22, 3.4, .3, LINES[n.line].color);
      } else { // 改札
        T.quad(at(s, -W, y), at(s, W, y), at(s, W, y + H), at(s, -W, y + H), C.wall, .9, [0, 0, W * 2, H]);
        for (const side of [-2.4, -.8, .8, 2.4]) { box(S(1.5), side, y + .5, .35, 1, 1.9, '#e9edf0'); box(S(1.5), side, y + 1.03, .36, .06, 1.9, '#3a6ea8'); }
      }
      if (n.type !== 'exit') {
        const tx = canvasTex(512, 160, cv => drawPlate(cv, n)); textures.push(tx);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
        m.position.set(...at(S(.3), 0, y + 4.3)); m.rotation.y = back < 0 ? ry : ry + Math.PI; g.add(m);
      }
    }
    if (B.type === 'goal') buildPlatform(e, B, g, P, T, at, box, ry);
    g.add(P.mesh(plain), T.mesh(tiled)); scene.add(g);
  }

  // ---- 終電のホーム ----

  function buildPlatform(e, n, g, P, T, at, box, ry) {
    const a = e.len - 9, b = e.len, R = 7, y = n.y;
    T.quad(at(a, -R, y), at(b, -R, y), at(b, R, y), at(a, R, y), C.floor, 1, [0, 0, 9, R * 2]);
    P.quad(at(b - 1.1, -R, y + .02), at(b - .7, -R, y + .02), at(b - .7, R, y + .02), at(b - 1.1, R, y + .02), C.tact);
    P.quad(at(a, -R, y + H), at(b + 3, -R, y + H), at(b + 3, R, y + H), at(a, R, y + H), C.ceil, .93);
    for (const s of [-1, 1]) {
      T.quad(at(a, s * W, y), at(a, s * R, y), at(a, s * R, y + H), at(a, s * W, y + H), C.wall, .92, [0, 0, 4, H]);
      T.quad(at(a, s * R, y), at(b + 3, s * R, y), at(b + 3, s * R, y + H), at(a, s * R, y + H), C.wall, .86, [0, 0, 9, H]);
      box(a + 4, s * 4.6, y + .45, 2.4, .12, .6, '#8a6a48'); box(a + 4, s * 4.6, y + .2, 2, .4, .1, '#5b6c78');
      box(a + 3, s * 3.6, y + H / 2, .5, H, .5, C.rib);
    }
    for (const s of [-4, 0, 4]) P.quad(at(a + 1, s - 1, y + H - .03), at(b - 2, s - 1, y + H - .03), at(b - 2, s + 1, y + H - .03), at(a + 1, s + 1, y + H - .03), C.light);
    // 電車（ドアは中央）
    const G = new Geo(), tb = (s, side, h, w, hh, d, c) => G.add(BOX, c, ...at(s, side, y + h), ry, w, hh, d);
    for (const s of [-1, 1]) {
      tb(b + .1, s * 4, 1.8, 6, 3.6, .2, '#e8eef2'); tb(b - .02, s * 4, .75, 6, .5, .06, LINES[n.line].color); tb(b - .02, s * 4, 3.3, 6, .2, .06, LINES[n.line].color);
      for (const w of [2.1, 3.9, 5.7]) { tb(b - .02, s * w, 2, 1.4, 1.2, .06, '#ffeebb'); tb(b - .06, s * w, 1.62, .7, .5, .04, '#5c6f94'); }
    }
    tb(b + .1, 0, 3.15, 2, .9, .2, '#e8eef2'); tb(b + 1.6, 0, 0, 14, .1, 3, '#b9bfc2'); tb(b + 3, 0, 1.6, 14, 3.4, .1, '#fff6dc');
    tb(b + 2.6, 0, .5, 12, .25, .7, '#3d7a6c'); tb(b + 2.95, 0, 1.9, 1.6, 1, .06, '#26304f'); tb(b + 1.6, 0, 3.5, 14, .1, 3, '#fffdf2');
    const train = new THREE.Group(); train.add(G.mesh(plain));
    for (const s of [-1, 1]) {
      const D = new Geo().add(BOX, '#d3dde4', 0, 1.35, 0, 0, 1, 2.7, .1).add(BOX, '#ffeebb', 0, 1.8, .03, 0, .6, 1, .1);
      const m = D.mesh(plain); m.matrixAutoUpdate = true; m.rotation.y = ry; doors.push({ m, s, at, b, y }); train.add(m);
    }
    g.add(train);
    const tx = canvasTex(512, 160, cv => drawPlate(cv, n)); textures.push(tx);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.38), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
    m.position.set(...at(b - .4, 0, y + 4.6)); m.rotation.y = ry; g.add(m);
  }
  const setDoors = k => doors.forEach(({ m, s, at, b, y }) => { m.position.set(...at(b - .06, s * (.5 + k * .98), y)); });
  setDoors(1);

  // ---- 分かれ道と案内板 ----
  for (const n of Object.values(st.nodes)) {
    if (n.type !== 'junction') continue;
    const g = chunk('n' + n.id), P = new Geo(), T = new Geo(), y = n.y, q = (sx, sz, h) => [n.x + sx * W, y + h, n.z + sz * W];
    T.quad(q(-1, -1, 0), q(1, -1, 0), q(1, 1, 0), q(-1, 1, 0), C.floor, 1.05, [0, 0, W * 2, W * 2]);
    P.quad(q(-1, -1, H), q(1, -1, H), q(1, 1, H), q(-1, 1, H), C.ceil, .95);
    P.quad(...[[-.6, -.6], [.6, -.6], [.6, .6], [-.6, .6]].map(([a, b]) => q(a, b, H - .03)), C.light);
    P.quad(...[[-.12, -.12], [.12, -.12], [.12, .12], [-.12, .12]].map(([a, b]) => q(a, b, .015)), C.tact);
    const open = n.links.map(e => heading(e, n.id));
    DIRS.forEach(([dx, dz], d) => {
      if (open.includes(d)) return;
      const w = (G, lo, hi, c) => G.quad(q(dx - dz, dz + dx, lo), q(dx + dz, dz - dx, lo), q(dx + dz, dz - dx, hi), q(dx - dz, dz + dx, hi), c, .9, [0, lo, W * 2, hi]);
      w(T, 0, 1.4, C.tile); w(P, 1.4, 1.56, C.band); w(T, 1.56, H, C.wall);
    });
    for (const e of n.links) {
      const h = heading(e, other(e, n.id)), [dx, dz] = DIRS[h], sw = CONFIG.signWidth, sh = sw * .55, cy = y + H - .1 - sh / 2;
      const px = n.x - dx * (W + .1), pz = n.z - dz * (W + .1), ry = yawOf(h);
      const board = new THREE.Group(), B = new Geo(); boards.push({ board, x: px, z: pz, dx, dz }); g.add(board);
      B.add(BOX, NAVY, px + dx * .08, cy, pz + dz * .08, ry, sw + .12, sh + .12, .1);
      for (const s of [-1, 1]) B.add(BOX, '#6d7886', px + dx * .08 - dz * s * 1.8, cy + sh / 2 + .05, pz + dz * .08 + dx * s * 1.8, 0, .06, .3, .06);
      const model = signModel(st, e, n.id), tx = canvasTex(800, 440, cv => drawSign(cv, model)); textures.push(tx);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false }));
      m.position.set(px, cy, pz); m.rotation.y = ry; board.add(B.mesh(plain), m);
      e.signs ||= {}; e.signs[n.id] = { mesh: m, model };
    }
    g.add(P.mesh(plain), T.mesh(tiled)); scene.add(g);
  }

  // ---- 通行人（壁ぎわを歩き、近づくと自分からよける） ----
  const looks = [['#4a5a78', '#2b2f3a', '#3b2a20'], ['#b7626b', '#4b4250', '#1f1b1b'], ['#7b9a6a', '#5a4b3a', '#6b4a2c'], ['#d9c9a8', '#46546b', '#26201c']].map(([coat, leg, hair]) => {
    const G = new Geo();
    G.add(TUBE, coat, 0, 1.08, 0, 0, .25, .72, .18).add(BALL, '#e8bd98', 0, 1.62, 0, 0, .15, .17, .15).add(BOX, '#2a1c18', .06, 1.63, .145, 0, .03, .05, .03).add(BOX, '#2a1c18', -.06, 1.63, .145, 0, .03, .05, .03).add(BALL, hair, 0, 1.68, -.03, 0, .165, .15, .165)
      .add(BOX, coat, .31, 1.08, 0, 0, .1, .6, .13).add(BOX, coat, -.31, 1.08, 0, 0, .1, .6, .13).add(BOX, '#6a4a35', .36, .68, .05, 0, .1, .24, .32)
      .add(BOX, leg, .1, .4, .08, 0, .15, .8, .17).add(BOX, leg, -.1, .4, -.08, 0, .15, .8, .17);
    return G.mesh(plain).geometry;
  });
  const per = mobile ? Math.min(1, CONFIG.peoplePerCorridor) : CONFIG.peoplePerCorridor;
  for (const e of st.edges) for (let i = 0; i < per; i++) {
    const m = new THREE.Mesh(looks[(e.id + i) % 4], plain); chunks['e' + e.id].add(m);
    people.push({ e, m, s: 8 + ((e.id * 7 + i * 11) % Math.max(1, e.len - 18)), side: (e.id + i) % 2 ? 1 : -1, off: 1.9, dir: (e.id + i) % 3 ? -1 : 1, ph: i * 2 + e.id });
  }
  function updatePeople(dt, time, px, pz) {
    for (const p of people) {
      if (!chunks['e' + p.e.id].visible) continue;
      p.s += p.dir * dt * .9; if (p.s < 5) p.dir = 1; if (p.s > p.e.len - 11) p.dir = -1;
      const A = st.nodes[p.e.a], [dx, dz] = DIRS[p.e.dir], x = A.x + dx * p.s, z = A.z + dz * p.s, near = (x - px) ** 2 + (z - pz) ** 2 < 90;
      p.off += ((near ? 2.55 : 1.9) - p.off) * Math.min(1, dt * 5);
      p.m.position.set(x - dz * p.side * p.off, floorY(p.e, p.s) + Math.abs(Math.sin(time * 5 + p.ph)) * .04, z + dx * p.side * p.off);
      p.m.rotation.y = yawOf(p.e.dir) + (p.dir > 0 ? Math.PI : 0) + Math.sin(time * 5 + p.ph) * .06;
    }
  }

  /** 今いる通路の近くだけを描く */
  function show(e) {
    for (const k in chunks) chunks[k].visible = false;
    chunks['e' + e.id].visible = true;
    for (const id of [e.a, e.b]) {
      if (st.nodes[id].type !== 'junction') continue;
      chunks['n' + id].visible = true;
      for (const f of st.nodes[id].links) { chunks['e' + f.id].visible = true; const o = other(f, id); if (chunks['n' + o]) chunks['n' + o].visible = true; }
    }
  }
  const redraw = () => textures.forEach(x => { x.userData.draw(x.image); x.needsUpdate = true; });
  /** 板は字の見える側からだけ見せる。裏側と、通り過ぎる直前の板は視界をふさぐので隠す */
  const clearView = c => { for (const b of boards) b.board.visible = (b.x - c.x) * b.dx + (b.z - c.z) * b.dz > 3.2; };
  /** 次の駅を作る前に、この駅のぶんのメモリを返す */
  function dispose() {
    scene.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); if (o.material !== plain && o.material !== tiled) o.material.dispose(); });
    for (const x of textures) { x.dispose(); x.image.width = x.image.height = 0; }
  }
  return { scene, show, setDoors, updatePeople, textures, redraw, chunks, clearView, dispose };
}

/** 走る人。橙の上着、なびく襟巻き、背中の鞄 */
export function buildRunner(mat) {
  const root = new THREE.Group(), parts = {}, skin = '#f0c39d', coat = '#f0562f', pants = '#2c3e66';
  const add = (name, G, x, y, z) => { const m = G.mesh(mat); m.matrixAutoUpdate = true; m.position.set(x, y, z); root.add(m); parts[name] = m; };
  add('body', new Geo().add(TUBE, coat, 0, .28, 0, 0, .27, .62, .19).add(TUBE, coat, 0, 0, 0, 0, .29, .16, .21)
    .add(BOX, '#2f7f78', 0, .32, .26, 0, .42, .52, .22).add(BOX, '#e9d9a8', 0, .2, .38, 0, .3, .2, .05).add(BOX, '#24605b', 0, .54, .3, 0, .44, .1, .24)
    .add(BALL, skin, 0, .82, -.02, 0, .19, .21, .19).add(BOX, '#2a1c18', .075, .83, -.2, 0, .035, .06, .03).add(BOX, '#2a1c18', -.075, .83, -.2, 0, .035, .06, .03).add(BOX, '#c9605a', 0, .74, -.19, 0, .07, .025, .03)
    .add(BALL, '#3a2418', 0, .89, .03, 0, .215, .19, .21).add(BALL, '#3a2418', .06, 1.05, .1, .5, .09, .07, .1)
    .add(TUBE, '#fff3d6', 0, .62, 0, 0, .2, .11, .19), 0, .92, 0);
  add('scarf', new Geo().add(BOX, '#fff3d6', 0, 0, .3, 0, .13, .05, .6).add(BOX, '#e3c98c', 0, 0, .56, 0, .135, .055, .08), .1, 1.56, .14);
  for (const s of [-1, 1]) {
    add('arm' + s, new Geo().add(BOX, coat, 0, -.17, 0, 0, .13, .4, .15).add(BOX, coat, 0, -.36, -.13, 0, .12, .13, .34).add(BALL, skin, 0, -.36, -.33, 0, .07, .07, .07), s * .34, 1.44, 0);
    add('leg' + s, new Geo().add(BOX, pants, 0, -.36, 0, 0, .19, .74, .21).add(BOX, '#fafafa', 0, -.8, -.05, 0, .2, .13, .34).add(BOX, coat, 0, -.86, -.05, 0, .21, .04, .35), s * .13, .88, 0);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.42, 16), new THREE.MeshBasicMaterial({ color: '#3c4a4a', transparent: true, opacity: .28, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = .03; root.add(shadow);
  return { root, pose(phase, run) {
    const a = Math.sin(phase) * .95 * run;
    parts['leg-1'].rotation.x = a; parts.leg1.rotation.x = -a; parts['arm-1'].rotation.x = -a * .9; parts.arm1.rotation.x = a * .9;
    const hop = Math.abs(Math.cos(phase)) * .09 * run;
    parts.body.position.y = .92 + hop; parts.body.rotation.x = -.16 * run; parts['arm-1'].position.y = parts.arm1.position.y = 1.44 + hop; parts.scarf.position.y = 1.56 + hop;
    parts.scarf.rotation.x = run ? -.1 + Math.sin(phase * 1.3) * .22 : .95;
  } };
}

/** 夜の街。背中を向けた先で、駅のシャッターが下りる */
export function buildStreet() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#141c3c');
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), G = new Geo(), b = (c, x, y, z, w, h, d) => G.add(BOX, c, x, y, z, 0, w, h, d);
  b('#2a3357', 0, -.05, 4, 60, .1, 40); b('#3a4570', 0, .01, 4, 11, .06, 8.5);
  [[-9, 13, '#232d56'], [-4.6, 9, '#2b3766'], [4.8, 11, '#263160'], [9.6, 15, '#1f2950'], [0, 19, '#1b2447']].forEach(([x, h, c], i) => {
    b(c, x, h / 2, i === 4 ? -9 : -4.5, 4.4, h, 4);
    for (let k = 0; k < 24; k++) if ((k * 7 + i * 5) % 3 && 5.9 + Math.floor(k / 4) * 1.35 < h) b((k + i) % 4 ? '#e8c873' : '#46548a', x - 1.4 + (k % 4) * .93, 5.2 + Math.floor(k / 4) * 1.35, i === 4 ? -6.97 : -2.47, .5, .7, .03);
  });
  b('#dfe3e6', 0, 4.6, -.4, 6.4, 1.6, 1.6); for (const s of [-1, 1]) b('#c5ccd2', s * 2.75, 1.9, -.4, .9, 3.8, 1.6);
  b('#fff8df', 0, 1.9, -1.6, 4.7, 3.8, .1); for (let k = 0; k < 7; k++) b(k % 2 ? '#aebcc4' : '#8fa0aa', 0, .1 + k * .25, -1.5 + k * .02, 4.6, .24, .5);
  // タクシー
  b('#2fa58c', 4, .75, 5, 1.7, .6, 3.6); b('#eef5f3', 4, 1.3, 5.1, 1.45, .6, 1.9); b('#1b2a44', 4, 1.32, 5.1, 1.5, .38, 1.6); b('#fff0a8', 4, 1.72, 5.1, .5, .2, .25);
  for (const z of [3.8, 6.2]) for (const x of [3.2, 4.8]) b('#11152a', x, .35, z, .25, .65, .65);
  for (const x of [3.45, 4.55]) b('#fff6c4', x, .8, 3.18, .3, .18, .05);
  b('#59648f', -4.2, 2.6, 4, .12, 5.2, .12); b('#fff2bd', -4.2, 5.2, 4, .5, .35, .5);
  G.add(BALL, '#f6f0cf', -5.4, 17, -14, 0, 1.4, 1.4, 1.4);
  for (let k = 0; k < 30; k++) b('#cfd6f5', ((k * 47) % 40) - 20, 15 + (k * 29 % 16), -16, .09, .09, .09);
  scene.add(G.mesh(mat));
  const S = new Geo(); for (let k = 0; k < 14; k++) S.add(BOX, k % 2 ? '#a3adb5' : '#8f9aa4', 0, -.13 - k * .27, 0, 0, 4.6, .25, .1);
  const shutter = S.mesh(mat); shutter.matrixAutoUpdate = true; scene.add(shutter);
  const tex = canvasTex(512, 128, cv => drawExit(cv, 1));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: tex })); sign.position.set(0, 4.55, .42); scene.add(sign);
  return { scene, tex, setExit(n) { drawExit(tex.image, n); tex.needsUpdate = true; },
    setShutter(k) { shutter.position.set(0, 3.8, .3); shutter.scale.y = Math.max(.02, k); } };
}
