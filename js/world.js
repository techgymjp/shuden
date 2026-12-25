// 駅と夜の街の3Dモデル。
// 明るさは頂点に焼き込み、床と壁の映り込みは「通路は四角い筒」とみなして計算だけで出す。
// 影の描画や二重の描画をしないので、スマホでも軽い。
import * as THREE from '../lib/three.module.min.js';
import { CONFIG } from './config.js';
import { DIRS, STAIR_RUN, LINES, floorY, other, heading, signModel, walkerAt } from './station.js';
import { drawSign, drawPlate, drawExit } from './sign.js';
import { floorTexture, wallTexture, decoTexture, decoUV, trainTexture, trainUV, facadeTexture, glowTexture } from './textures.js';
import { buildPerson, rbox } from './people.js';

export const W = 3.2, H = 6.4;             // 通路の半分の幅、天井の高さ
const FOG = new THREE.Color('#d9ddd9'), TILE_H = 1.4, LAMP = 6;
const col = new THREE.Color();
export const yawOf = d => -d * Math.PI / 4;

// ---------------------------------------------------------------- 材質
const uTile = { value: new THREE.Color() }, uShine = { value: 1 };
/** 軽い表示：床と壁の映り込みの計算を止める */
export const setShine = on => { uShine.value = on ? 1 : 0; };
/** つやのある面。aLoc=通路の中での位置(奥行き,左右,高さ)  aDir=(通路の向きx,z,面の種類) 0:床 1:左壁 2:右壁 3:広場の床 4:その他 */
function glossy(map, base) {
  const m = new THREE.MeshBasicMaterial({ map, vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    s.uniforms.uTile = uTile; s.uniforms.uShine = uShine;
    s.vertexShader = 'attribute vec3 aLoc; attribute vec3 aDir; varying vec3 vLoc; varying vec3 vDir3; varying vec3 vRay;\n' + s.vertexShader
      .replace('#include <project_vertex>', '#include <project_vertex>\n vLoc = aLoc; vDir3 = aDir; vRay = (modelMatrix * vec4(position, 1.)).xyz - cameraPosition;');
    s.fragmentShader = 'uniform vec3 uTile; uniform float uShine; varying vec3 vLoc; varying vec3 vDir3; varying vec3 vRay;\n' + s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n float gl = dot(texture2D(map, vMapUv).rgb, vec3(.333));')
      .replace('#include <opaque_fragment>', `
        float mode = floor(vDir3.z + .5);
        if (uShine > .5 && mode < 3.5) {
          vec3 V = normalize(vRay); vec2 d = normalize(vDir3.xy);
          vec3 r = vec3(dot(V.xz, d), dot(V.xz, vec2(-d.y, d.x)), V.y);
          float c = mode < .5 || mode > 2.5 ? abs(r.z) : abs(r.y);
          if (mode < .5 || mode > 2.5) r.z = abs(r.z); else r.y = mode < 1.5 ? abs(r.y) : -abs(r.y);
          float tc = r.z > .001 ? (${H.toFixed(1)} - vLoc.z) / r.z : 1e3;
          float ts = mode > 2.5 ? 1e3 : ((r.y > 0. ? ${W.toFixed(1)} : -${W.toFixed(1)}) - vLoc.y) / (abs(r.y) < .001 ? .001 : r.y);
          vec3 hit;
          if (tc < ts) {
            float x = abs(vLoc.y + r.y * tc), q = mod(vLoc.x + r.x * tc - 3., ${LAMP.toFixed(1)}), e = .06 + min(tc, 40.) * .018;
            if (mode > 2.5) { q = 1.3; x = max(x, abs(vLoc.x + r.x * tc)); }
            float lit = (1. - smoothstep(.75 - e, .75 + e, x)) * smoothstep(-e, e, q) * (1. - smoothstep(2.6 - e, 2.6 + e, q));
            hit = mix(vec3(.5), vec3(2.6), lit);
          } else {
            float h = vLoc.z + r.z * ts, e = .05 + ts * .02;
            hit = mix(uTile * .55, vec3(.52), smoothstep(${TILE_H.toFixed(1)} - e, ${TILE_H.toFixed(1)} + e, h));
          }
          float f = ${base} + (1. - ${base}) * pow(1. - c, 5.);
          outgoingLight = mix(outgoingLight, hit, clamp(f * smoothstep(.35, .8, gl) * .72, 0., .8));
        }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'glossy' + base; return m;
}
let mats;
/** 材質は1度だけ作って、どの駅でも使い回す */
function materials() {
  if (mats) return mats;
  const opt = { vertexColors: true, side: THREE.DoubleSide };
  return (mats = { plain: new THREE.MeshBasicMaterial(opt), floor: glossy(floorTexture(), '.12'), wall: glossy(wallTexture(), '.05'), deco: new THREE.MeshBasicMaterial({ ...opt, map: decoTexture() }) });
}

// ---------------------------------------------------------------- 形をためる箱
class Geo {
  constructor() { this.p = []; this.c = []; this.u = []; this.l = []; this.d = []; }
  /** k: 4つの角の明るさ */
  quad(P, color, k = [1, 1, 1, 1], uv = [0, 0, 1, 1], loc, dir) {
    col.set(color); const U = uv.length === 8 ? uv : [uv[0], uv[1], uv[2], uv[1], uv[2], uv[3], uv[0], uv[3]];
    for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); this.c.push(col.r * k[i], col.g * k[i], col.b * k[i]); this.u.push(U[i * 2], U[i * 2 + 1]); if (loc) { this.l.push(...loc[i]); this.d.push(...dir); } }
  }
  add(g, color, x = 0, y = 0, z = 0, ry = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g.clone();
    g.scale(sx, sy, sz); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); g.rotateY(ry); g.translate(x, y, z);
    const p = g.attributes.position, n = g.attributes.normal; col.set(color);
    for (let i = 0; i < p.count; i++) { const s = .74 + .24 * n.getY(i) + .06 * n.getX(i) - .03 * n.getZ(i); this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.c.push(col.r * s, col.g * s, col.b * s); this.u.push(0, 0); }
    return this;
  }
  mesh(mat) {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('color', f(this.c, 3));
    if (mat.map) g.setAttribute('uv', f(this.u, 2));
    if (this.l.length) { g.setAttribute('aLoc', f(this.l, 3)); g.setAttribute('aDir', f(this.d, 3)); }
    g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.matrixAutoUpdate = false; return m;
  }
}
const BOX = new THREE.BoxGeometry(1, 1, 1), ROUND = rbox(.28, 14), TUBE = new THREE.CylinderGeometry(1, 1, 1, 14), TUBE_FLAT = new THREE.CylinderGeometry(1, 1, 1, 7, 1, true).toNonIndexed().attributes.position, CONE = new THREE.CylinderGeometry(.25, 1, 1, 12), BALL = new THREE.SphereGeometry(1, 14, 10);
function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv);
  const x = new THREE.CanvasTexture(cv); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; x.userData = { draw }; return x;
}
// 壁や床のきわほど暗くする
const edge = (d, r, a) => 1 - a * Math.exp(-Math.max(0, d) / r);
const FLOOR_X = [-W, -W + .22, -W + .8, 0, W - .8, W - .22, W], WALL_H = [0, .2, .7, TILE_H], WALL_H2 = [TILE_H + .14, 2.6, 4.4, H - .7, H - .15, H];
const lamp = s => { const q = ((s - 3) % LAMP + LAMP) % LAMP; return .93 + .07 * Math.cos((q - 1.3) / LAMP * Math.PI * 2); };

export function buildWorld(st, mobile) {
  const { plain, floor, wall, deco } = materials(), type = st.type.id;
  uTile.value.set(st.type.tile);
  const scene = new THREE.Scene(); scene.background = FOG; scene.fog = new THREE.Fog(FOG, 30, 92);
  scene.add(new THREE.HemisphereLight('#ffffff', '#a9aca6', 2.3)); const sun = new THREE.DirectionalLight('#fff8ec', 1.5); sun.position.set(.4, 1, .55); scene.add(sun);
  const chunks = {}, textures = [], people = [], doors = [], boards = [];
  let train, slide;
  const chunk = id => (chunks[id] = Object.assign(new THREE.Group(), { visible: false }));
  const finish = (g, P, F, L, D) => { for (const [G, m] of [[P, plain], [F, floor], [L, wall], [D, deco]]) if (G.p.length) g.add(G.mesh(m)); scene.add(g); };

  // ---- 通路 ----
  for (const e of st.edges) {
    const g = chunk('e' + e.id), P = new Geo(), F = new Geo(), L = new Geo(), Dc = new Geo(), A = st.nodes[e.a], B = st.nodes[e.b];
    const [dx, dz] = DIRS[e.dir], rx = -dz, rz = dx, ry = yawOf(e.dir);
    const at = (s, side, y) => [A.x + dx * s + rx * side, y, A.z + dz * s + rz * side];
    const s0 = A.type === 'junction' ? W : 0, s1 = B.type === 'junction' ? e.len - W : B.type === 'goal' ? e.len - 9 : e.len;
    const m0 = (e.len - STAIR_RUN) / 2, m1 = m0 + STAIR_RUN, sloped = e.ya !== e.yb;
    const cuts = sloped ? [s0, m0, m1, s1] : [s0, s1];
    const put = (geo, G, c, s, side, y, w, h, d) => { const q = at(s, side, y); G.add(geo, c, ...q, ry, w, h, d); };
    const box = (s, side, y, w, h, d, c) => put(BOX, P, c, s, side, y, w, h, d);
    const rod = (a, b, side, h, r, c) => { // 手すり
      const ya = floorY(e, a) + h, yb = floorY(e, b) + h, len = Math.hypot(b - a, yb - ya), q = at((a + b) / 2, side, (ya + yb) / 2);
      const T = TUBE_FLAT, n = T.count, ang = Math.atan2(yb - ya, b - a);
      for (let i = 0; i < n; i++) { const X = T.getX(i) * r, l = T.getY(i) * len, Z = T.getZ(i) * r, f = l * Math.cos(ang) - Z * Math.sin(ang), u = l * Math.sin(ang) + Z * Math.cos(ang); P.p.push(q[0] + rx * X + dx * f, q[1] + u, q[2] + rz * X + dz * f);
        const k = .72 + T.getZ(i) * .3; col.set(c); P.c.push(col.r * k, col.g * k, col.b * k); P.u.push(0, 0); }
    };
    for (let i = 0; i + 1 < cuts.length; i++) {
      const a = cuts[i], b = cuts[i + 1], slope = sloped && i === 1, n = Math.max(1, Math.round((b - a) / 2));
      for (let j = 0; j < n; j++) {
        const sa = a + (b - a) * j / n, sb = a + (b - a) * (j + 1) / n, ya = floorY(e, sa), yb = floorY(e, sb), ka = lamp(sa - s0), kb = lamp(sb - s0);
        if (!slope) for (let q = 0; q + 1 < FLOOR_X.length; q++) {
          const x = FLOOR_X[q], X = FLOOR_X[q + 1], f = v => edge(W - Math.abs(v), .3, .42);
          F.quad([at(sa, x, ya), at(sb, x, yb), at(sb, X, yb), at(sa, X, ya)], '#cfcfca', [f(x) * ka, f(x) * kb, f(X) * kb, f(X) * ka], [sa / 2, x / 2, sb / 2, x / 2, sb / 2, X / 2, sa / 2, X / 2], [[sa - s0, x, 0], [sb - s0, x, 0], [sb - s0, X, 0], [sa - s0, X, 0]], [dx, dz, 0]);
        }
        for (const side of [-1, 1]) {
          const strip = (G, lo, hi, c, glossyWall) => { const f = h => edge(h, .28, .45) * edge(H - h, .5, .3) * (.86 + .14 * Math.min(1, h / 3)) * (side > 0 ? 1 : .96);
            const X = side * W, pts = [at(sa, X, ya + lo), at(sb, X, yb + lo), at(sb, X, yb + hi), at(sa, X, ya + hi)], k = [f(lo) * ka, f(lo) * kb, f(hi) * kb, f(hi) * ka];
            if (glossyWall) G.quad(pts, c, k, [sa / 1.2, lo / 1.2, sb / 1.2, lo / 1.2, sb / 1.2, hi / 1.2, sa / 1.2, hi / 1.2], [[sa - s0, X, lo], [sb - s0, X, lo], [sb - s0, X, hi], [sa - s0, X, hi]], [dx, dz, side < 0 ? 1 : 2]); else G.quad(pts, c, k); };
          for (let q = 0; q + 1 < WALL_H.length; q++) strip(L, WALL_H[q], WALL_H[q + 1], st.type.tile, true);
          strip(P, TILE_H, TILE_H + .14, '#d8d9d4');
          for (let q = 0; q + 1 < WALL_H2.length; q++) strip(L, WALL_H2[q], WALL_H2[q + 1], '#eae7dd', true);
        }
        const cx = [-W, -W + .5, -1.05, 1.05, W - .5, W], fc = v => edge(W - Math.abs(v), .5, .35) * (Math.abs(v) < 1.2 ? 1 : .93);
        for (let q = 0; q + 1 < cx.length; q++) P.quad([at(sa, cx[q], ya + H), at(sb, cx[q], yb + H), at(sb, cx[q + 1], yb + H), at(sa, cx[q + 1], ya + H)], '#dfe1de', [fc(cx[q]) * ka, fc(cx[q]) * kb, fc(cx[q + 1]) * kb, fc(cx[q + 1]) * ka]);
        P.quad([at(sa, -W, ya + H - .012), at(sa + .035, -W, ya + H - .012), at(sa + .035, W, ya + H - .012), at(sa, W, ya + H - .012)], '#8f9491');
      }
      for (const x of [-1.05, 1.05]) P.quad([at(a, x - .03, floorY(e, a) + H - .015), at(b, x - .03, floorY(e, b) + H - .015), at(b, x + .03, floorY(e, b) + H - .015), at(a, x + .03, floorY(e, a) + H - .015)], '#a3a8a5');
      const rail = Math.max(.12, W - .13); for (const side of [-rail, rail]) rod(a + .1, b - .1, side, .86, .028, '#c9cfd2');
      if (!slope) { // 点字ブロック
        const uv = decoUV('tactile'), y = floorY(e, a) + .012; for (let s = a; s < b - .1; s += 2.4) { const E = Math.min(b, s + 2.4), u = uv[0] + (uv[2] - uv[0]) * (E - s) / 2.4; Dc.quad([at(s, -.15, y), at(E, -.15, y), at(E, .15, y), at(s, .15, y)], '#dcdcdc', [lamp(s - s0), lamp(E - s0), lamp(E - s0), lamp(s - s0)], [uv[0], uv[1], u, uv[3]]); }
      } else {
        const k = 24, ds = (b - a) / k, ya = floorY(e, a), dy = (floorY(e, b) - ya) / k;
        for (let j = 0; j < k; j++) {
          const sa = a + j * ds, sb = sa + ds, y = ya + (dy < 0 ? j : j + 1) * dy, lo = ya + j * dy, hi = lo + dy, r = dy < 0 ? sb : sa, near = dy < 0 ? sb : sa, far = dy < 0 ? sa : sb, nose = near + (dy < 0 ? -.07 : .07);
          for (const [x, X] of [[-W, -W + .5], [-W + .5, W - .5], [W - .5, W]]) { const fx = v => edge(W - Math.abs(v), .3, .4);
            P.quad([at(near, x, y), at(far, x, y), at(far, X, y), at(near, X, y)], '#b9bbb7', [fx(x), fx(x) * .74, fx(X) * .74, fx(X)]);
            P.quad([at(r, x, Math.min(lo, hi)), at(r, X, Math.min(lo, hi)), at(r, X, Math.max(lo, hi)), at(r, x, Math.max(lo, hi))], '#8b8f8d', [fx(x) * .62, fx(X) * .62, fx(X), fx(x)]); }
          P.quad([at(near, -W + .3, y + .006), at(nose, -W + .3, y + .006), at(nose, W - .3, y + .006), at(near, W - .3, y + .006)], '#4e5250');
        }
      }
    }
    for (let s = s0 + 3; s < s1 - 1.5; s += LAMP) { // 照明と柱
      const y = floorY(e, s), y2 = floorY(e, s + 2.6), bend = sloped && [m0, m1].some(m => s - .06 < m && s + 2.66 > m); // 天井の折れ目には照明を置かない
      if (!bend) {
      { const k = (y2 - y) / 2.6 * .06, u = y - k + H - .012, v = y2 + k + H - .012; P.quad([at(s - .06, -.81, u), at(s + 2.66, -.81, v), at(s + 2.66, .81, v), at(s - .06, .81, u)], '#7f8583'); }
      for (const x of [-.4, .4]) P.quad([at(s, x - .35, y + H - .04), at(s + 2.6, x - .35, y2 + H - .04), at(s + 2.6, x + .35, y2 + H - .04), at(s, x + .35, y + H - .04)], '#ffffff', [1.25, 1.25, 1.25, 1.25]);
      }
      for (const side of [-1, 1]) { box(s - .7, side * (W - .13), y + H / 2, .26, H, .62, '#d5d3ca'); box(s - .7, side * (W - .14), y + .5, .3, 1, .66, '#8d9498'); }
      if (!mobile) { put(TUBE, P, '#b9bdbb', s + 4.2, 1.9, floorY(e, s + 4.2) + H - .03, .16, .06, .16); put(BALL, P, '#23282b', s + 4.2, -1.9, floorY(e, s + 4.2) + H - .08, .09, .09, .09); }
    }
    // 壁ぎわのもの
    const stuck = (k, s, side, off, y0, w, h, light = 1) => { const uv = decoUV(k), X = side * (W - off), q = side > 0 ? [s - w / 2, s + w / 2] : [s + w / 2, s - w / 2]; // 正面から見て左右が正しくなる向き
      Dc.quad([at(q[0], X, y0), at(q[1], X, y0), at(q[1], X, y0 + h), at(q[0], X, y0 + h)], '#ffffff', [light * .9, light * .9, light, light], uv); };
    for (let s = s0 + 5.3, i = e.id; s < s1 - 3.4; s += LAMP, i++) {
      if (Math.abs(floorY(e, s - 2.4) - floorY(e, s + 2.4)) > .01) continue;
      const y = floorY(e, s), side = i % 2 ? 1 : -1;
      if (type === 'mall') for (const d of [-1, 1]) { // 店先
        stuck('shop' + (i + (d > 0 ? 1 : 0)) % 3, s, d, .06, y, 4.6, 2.75, 1.08);
        const c = ['#7a3f45', '#41525c', '#5c4334'][(i + (d > 0 ? 2 : 0)) % 3]; put(BOX, P, c, s, d * (W - .3), y + 2.86, .6, .1, 4.7); put(BOX, P, c, s, d * (W - .59), y + 2.72, .04, .26, 4.7);
      } else if (i % 4 === 2) {
        put(ROUND, P, '#e3e6e8', s, side * (W - .4), y + .98, .78, 1.96, 1.16); put(BOX, P, '#6d7478', s, side * (W - .4), y + .05, .7, .1, 1.08); stuck('vending', s, side, .797, y + .1, 1.06, 1.8, 1.05);
      } else if (i % 4 !== 3) for (const d of [-.72, .72]) {
        const k = 'art' + (i * 2 + (d > 0 ? 1 : 0)) % 4; put(BOX, P, '#9aa1a4', s + d, side * (W - .035), y + 2.55, .07, 1.72, 1.24); stuck(k, s + d, side, .075, y + 1.75, 1.14, 1.6, .98);
      } else { put(BOX, P, '#b8bdbf', s, side * (W - .06), y + 1.05, .12, .8, .5); put(TUBE, P, '#b3322f', s, side * (W - .16), y + .95, .09, .52, .09); put(TUBE, P, '#22282b', s, side * (W - .16), y + 1.25, .035, .1, .035); }
      if (type === 'works' && i % 2) { barrier(P, Dc, at, ry, s, -side * (W - .75), y, 1.5); cone(P, at(s + 1.4, -side * (W - .5), y)); cone(P, at(s - 1.4, -side * (W - .5), y)); }
    }
    // 端のつくり
    for (const [n, s, back] of [[A, 0, 1], [B, e.len, -1]]) {
      if (n.type === 'junction' || n.type === 'goal') continue;
      const y = n.y, S = k => s + back * k, face = (c, k0 = .8, k1 = 1) => L.quad([at(s, -W, y), at(s, W, y), at(s, W, y + H), at(s, -W, y + H)], c, [k0, k0, k1, k1], [0, 0, W * 2 / 1.2, H / 1.2], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [dx, dz, 4]);
      if (n.type === 'exit') { // 夜空の見える出口
        Dc.quad([at(s, -W, y), at(s, W, y), at(s, W, y + H), at(s, -W, y + H)], '#ffffff', [1, 1, 1, 1], decoUV('night'));
        put(BOX, P, '#c4c9cb', S(.4), 0, y + H - .5, W * 2, .5, .8); for (const x of [-1, 1]) put(BOX, P, '#aeb4b6', S(.4), x * (W - .2), y + H / 2, .4, H, .8);
      } else if (n.type === 'platform') { // 閉まったシャッター
        face('#eae7dd'); const uv = decoUV('shutter');
        for (const x of [-2.4, -.8, .8]) Dc.quad([at(S(.14), x * back, y), at(S(.14), (x + 1.6) * back, y), at(S(.14), (x + 1.6) * back, y + 3.35), at(S(.14), x * back, y + 3.35)], '#e6e6e6', [.62, .62, .95, .95], uv);
        for (const x of [-2.5, 2.5]) { box(S(.2), x, y + 1.7, .24, 3.4, .34, '#aab1b4'); box(S(.4), x, y + 1.7, .1, 3.4, .04, LINES[n.line].color); } box(S(.24), 0, y + 3.5, 5.24, .3, .42, '#9aa2a6');
      } else { // 改札
        face('#eae7dd');
        for (const x of [-2.4, -.8, .8, 2.4]) { put(ROUND, P, '#d3d8db', S(1.6), x, y + .5, .3, 1.04, 2); put(BOX, P, '#2b3338', S(1.6), x, y + 1.02, .24, .03, 1.7); put(BOX, P, '#3d86c6', S(2.3), x, y + 1.045, .16, .02, .24); put(BOX, P, '#51b27a', S(2.62), x, y + .72, .14, .1, .02); }
        for (const x of [-1.6, 0, 1.6]) for (const d of [-1, 1]) put(ROUND, P, '#c96a4b', S(1.5), x + d * .36, y + .72, .5, .5, .05);
      }
      if (n.type !== 'exit') {
        const tx = canvasTex(512, 160, cv => drawPlate(cv, n, st)); textures.push(tx);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
        m.position.set(...at(S(.36), 0, y + 4.7)); m.rotation.y = back < 0 ? ry : ry + Math.PI; g.add(m); box(S(.2), 0, y + 4.7, 5.14, 1.7, .26, '#596166');
      }
    }
    if (B.type === 'goal') buildPlatform(e, B, g, P, F, L, Dc, at, put, box, ry);
    finish(g, P, F, L, Dc);
  }
  function cone(P, [x, y, z]) { P.add(CONE, '#d8602a', x, y + .33, z, 0, .16, .6, .16); P.add(TUBE, '#f3f1ea', x, y + .36, z, 0, .105, .1, .105); P.add(BOX, '#b94f22', x, y + .02, z, 0, .4, .04, .4); }
  function barrier(P, Dc, at, ry, s, side, y, w) {
    const uv = decoUV('fence'), v = [uv[0], uv[3] - (uv[3] - uv[1]) * .72, uv[0] + (uv[2] - uv[0]) * w / 5, uv[3] - (uv[3] - uv[1]) * .56];
    for (const h of [.45, .82]) { P.add(BOX, '#e7e3db', ...at(s, side, y + h + .09), ry, .035, .2, w); for (const o of [-.021, .021]) Dc.quad([at(s - w / 2, side + o, y + h), at(s + w / 2, side + o, y + h), at(s + w / 2, side + o, y + h + .18), at(s - w / 2, side + o, y + h + .18)], '#f2f2f2', [.9, .9, 1, 1], v); }
    for (const d of [-w / 2 + .1, w / 2 - .1]) { P.add(TUBE, '#5d6468', ...at(s + d, side, y + .5), ry, .022, 1, .022); P.add(BOX, '#3c4245', ...at(s + d, side, y + .02), ry, .5, .04, .08); P.add(BALL, '#e08a34', ...at(s + d, side, y + 1.07), ry, .06, .08, .06); }
  }

  // ---- 終電のホーム ----

  function buildPlatform(e, n, g, P, F, L, Dc, at, put, box, ry) {
    const a = e.len - 9, b = e.len, R = 7, y = n.y, [dx, dz] = DIRS[e.dir], none = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], xs = [-R, -R + .5, -3.5, 0, 3.5, R - .5, R], ss = [a, a + .5, a + 4, b - .4];
    for (let i = 0; i + 1 < ss.length; i++) for (let j = 0; j + 1 < xs.length; j++) { const k = (s, x) => edge(R - Math.abs(x), .4, .4) * (s === a && Math.abs(x) > W ? .62 : 1);
      F.quad([at(ss[i], xs[j], y), at(ss[i + 1], xs[j], y), at(ss[i + 1], xs[j + 1], y), at(ss[i], xs[j + 1], y)], '#cfcfca', [k(ss[i], xs[j]), k(ss[i + 1], xs[j]), k(ss[i + 1], xs[j + 1]), k(ss[i], xs[j + 1])], [ss[i] / 2, xs[j] / 2, ss[i + 1] / 2, xs[j] / 2, ss[i + 1] / 2, xs[j + 1] / 2, ss[i] / 2, xs[j + 1] / 2], [[ss[i] - a, xs[j], 0], [ss[i + 1] - a, xs[j], 0], [ss[i + 1] - a, xs[j + 1], 0], [ss[i] - a, xs[j + 1], 0]], [dx, dz, 3]); }
    const uv = decoUV('tactile'); for (let x = -R; x < R; x += 2) Dc.quad([at(b - 1.35, x, y + .012), at(b - 1.35, x + 2, y + .012), at(b - 1.05, x + 2, y + .012), at(b - 1.35 + .3, x, y + .012)], '#e6e6e6', [1, 1, 1, 1], uv);
    box(b - .47, 0, y - .5, R * 2, 1, .14, '#a7acab'); P.quad([at(b - .55, -R, y + .008), at(b - .55, R, y + .008), at(b - .42, R, y + .008), at(b - .42, -R, y + .008)], '#f4f4f0');
    P.quad([at(a, -R, y + H), at(b + 4, -R, y + H), at(b + 4, R, y + H), at(a, R, y + H)], '#d2d5d2'); P.quad([at(b + 3.6, -R, y - 1.3), at(b + 3.6, R, y - 1.3), at(b + 3.6, R, y + H), at(b + 3.6, -R, y + H)], '#23282a', [.5, .5, 1, 1]); P.quad([at(b - .4, -R, y - 1.2), at(b + 3.6, -R, y - 1.2), at(b + 3.6, R, y - 1.2), at(b - .4, R, y - 1.2)], '#2b2c2a');
    for (const s of [1, 2.5]) box(b + s, 0, y - 1.1, R * 2, .14, .08, '#7d6a5a');
    for (const s of [-1, 1]) {
      L.quad([at(a, s * W, y), at(a, s * R, y), at(a, s * R, y + H), at(a, s * W, y + H)], '#eae7dd', [.8, .7, .9, .95], [0, 0, 3.2, H / 1.2], none, [dx, dz, 4]);
      L.quad([at(a, s * R, y - 1.2), at(b + 3.6, s * R, y - 1.2), at(b + 3.6, s * R, y + H), at(a, s * R, y + H)], '#d9d6cc', [.6, .45, .7, .9], [0, 0, 10, H / 1.2], none, [dx, dz, 4]);
      for (let k = 0; k < 4; k++) { put(ROUND, P, '#3f6f88', a + 1, s * (4.1 + k * .56), y + .47, .5, .09, .46); put(ROUND, P, '#3f6f88', a + .74, s * (4.1 + k * .56), y + .78, .5, .5, .07); } box(a + .95, s * 4.95, y + .22, 2, .06, .06, '#858d91');
      put(TUBE, P, '#d9dbd8', a + 4.6, s * 4.3, y + H / 2, .3, H, .3); put(TUBE, P, st.type.tile, a + 4.6, s * 4.3, y + .7, .31, 1.4, .31);
    }
    for (const x of [-4.6, 0, 4.6]) { box(a + 4, x, y + H - .06, 1.5, .08, 6.2, '#8c9290'); P.quad([at(a + 1, x - .65, y + H - .11), at(b - 2, x - .65, y + H - .11), at(b - 2, x + .65, y + H - .11), at(a + 1, x + .65, y + H - .11)], '#ffffff', [1.25, 1.25, 1.25, 1.25]); }
    // 電車（ドアは中央）
    slide = [-dz, dx]; train = new THREE.Group();
    const tt = trainTexture(LINES[n.line].color); textures.push(tt); const tm = new THREE.MeshBasicMaterial({ map: tt, vertexColors: true, side: THREE.DoubleSide }), T = new Geo(), S = new Geo(), f = (s, x0, x1, y0, y1, k, l = 1) => T.quad([at(s, x0, y + y0), at(s, x1, y + y0), at(s, x1, y + y1), at(s, x0, y + y1)], '#ffffff', [l * .82, l * .82, l, l], trainUV(k));
    f(b, .86, 7.4, -.35, 3.5, 'side'); f(b, -7.4, -.86, -.35, 3.5, 'side'); f(b, 7.4, 13.4, -.35, 3.5, 'side'); f(b, -13.4, -7.4, -.35, 3.5, 'side');
    f(b + 2.7, -6.5, 6.5, 0, 3, 'inside', 1.12); T.quad([at(b, -7, y), at(b + 2.7, -7, y), at(b + 2.7, 7, y), at(b, 7, y)], '#ffffff', [.85, .7, .7, .85], trainUV('floor'));
    const sb = (s, x, h, w, hh, d, c, geo = BOX) => S.add(geo, c, ...at(s, x, y + h), ry, w, hh, d);
    sb(b + .06, 0, 3, 1.74, 1, .12, '#c3cacd'); sb(b + .02, 0, 2.53, 1.74, .06, .1, '#5b6367'); sb(b + .02, 0, 2.72, .5, .1, .06, '#d6452f'); sb(b + 1.35, 0, 3.55, 26.8, .16, 2.8, '#aeb6ba', ROUND); sb(b + 1.35, 0, -.6, 26, .5, 2.2, '#2f3437');
    sb(b + 1.35, 0, 3.02, 13, .06, 2.7, '#f6f4ec'); for (const x of [-3, 0, 3]) sb(b + 1.35, x, 2.98, 2.2, .04, .3, '#ffffff'); for (const x of [-.92, .92]) for (const s of [.25, 2.3]) sb(b + s, x, 1.5, .022, 3, .022, '#d9b64e', TUBE); for (const x of [-7.4, 7.4]) sb(b + .7, x, 1.6, .1, 3.8, 1.4, '#5a6165');
    for (const s of [-1, 1]) {
      const D = new Geo(), uvd = trainUV('door'), p = (x, h) => [x, h, 0]; D.quad([p(-.44, 0), p(.44, 0), p(.44, 2.5), p(-.44, 2.5)], '#ffffff', [.85, .85, 1, 1], uvd);
      const m = D.mesh(tm); m.matrixAutoUpdate = true; m.rotation.y = ry; doors.push({ m, s, at, b, y }); train.add(m);
    }
    train.add(T.mesh(tm), S.mesh(plain)); g.add(train);
    const tx = canvasTex(512, 160, cv => drawPlate(cv, n, st)); textures.push(tx);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.38), new THREE.MeshBasicMaterial({ map: tx, fog: false }));
    m.position.set(...at(b - 1.7, 0, y + 4.7)); m.rotation.y = ry; g.add(m); box(b - 1.6, 0, y + 4.7, 4.52, 1.5, .16, '#596166'); for (const x of [-1.6, 1.6]) box(b - 1.6, x, y + 5.9, .05, 1.1, .05, '#8a9194');
  }
  const setDoors = k => doors.forEach(({ m, s, at, b, y }) => m.position.set(...at(b + .03, s * (.44 + k * .84), y)));
  const moveTrain = d => train.position.set(slide[0] * d, 0, slide[1] * d);
  setDoors(1);

  // ---- 分かれ道と案内板 ----
  for (const n of Object.values(st.nodes)) {
    if (n.type !== 'junction') continue;
    const g = chunk('n' + n.id), P = new Geo(), F = new Geo(), L = new Geo(), Dc = new Geo(), y = n.y, roads = n.links.map(e => heading(e, n.id)).sort((a, b) => a - b);
    const mouth = (d, s) => [DIRS[d][0] * W - DIRS[d][1] * s * W, DIRS[d][1] * W + DIRS[d][0] * s * W], pt = ([x, z], h) => [n.x + x, y + h, n.z + z];
    const fan = (p, q, k) => { // 中心から広がる床と天井
      const c = [0, 0], uv = ([x, z]) => [x / 2, z / 2], lo = ([x, z]) => [x, z, 0];
      F.quad([pt(c, 0), pt(p, 0), pt(q, 0), pt(q, 0)], '#cfcfca', [1, k, k, k], [...uv(c), ...uv(p), ...uv(q), ...uv(q)], [lo(c), lo(p), lo(q), lo(q)], [1, 0, 3]);
      P.quad([pt(c, H), pt(p, H), pt(q, H), pt(q, H)], '#dfe1de', [1, .85, .85, .85]);
    };
    roads.forEach((d, i) => {
      const nx = roads[(i + 1) % roads.length], l = mouth(d, -1), r = mouth(d, 1), q = mouth(nx, -1), len = Math.hypot(q[0] - r[0], q[1] - r[1]);
      fan(l, r, .92); if (len < .1) return; fan(r, q, .72);
      const dir = [(q[0] - r[0]) / len, (q[1] - r[1]) / len], N = Math.max(1, Math.round(len / 1.6));
      const strip = (G, lo, hi, c, gl) => { for (let j = 0; j < N; j++) { const p0 = [r[0] + dir[0] * len * j / N, r[1] + dir[1] * len * j / N], p1 = [r[0] + dir[0] * len * (j + 1) / N, r[1] + dir[1] * len * (j + 1) / N], f = h => edge(h, .28, .45) * edge(H - h, .5, .3) * .96, u = len * j / N / 1.2, v = len * (j + 1) / N / 1.2;
        const pts = [pt(p0, lo), pt(p1, lo), pt(p1, hi), pt(p0, hi)], k = [f(lo), f(lo), f(hi), f(hi)]; if (gl) G.quad(pts, c, k, [u, lo / 1.2, v, lo / 1.2, v, hi / 1.2, u, hi / 1.2], [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], [dir[0], dir[1], 4]); else G.quad(pts, c, k); } };
      for (let j = 0; j + 1 < WALL_H.length; j++) strip(L, WALL_H[j], WALL_H[j + 1], st.type.tile, true); strip(P, TILE_H, TILE_H + .14, '#d8d9d4'); for (let j = 0; j + 1 < WALL_H2.length; j++) strip(L, WALL_H2[j], WALL_H2[j + 1], '#eae7dd', true);
    });
    P.quad([[-.8, -.8], [.8, -.8], [.8, .8], [-.8, .8]].map(p => pt(p, H - .02)), '#7f8583'); P.quad([[-.74, -.74], [.74, -.74], [.74, .74], [-.74, .74]].map(p => pt(p, H - .03)), '#ffffff', [1.25, 1.25, 1.25, 1.25]);
    Dc.quad([[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].map(p => pt(p, .012)), '#e0e0e0', [1, 1, 1, 1], (([a, b, c, d]) => [a, b, a + (c - a) / 4, d])(decoUV('tactile')));
    if (n.shut !== undefined) { // 工事の囲い
      const [dx, dz] = DIRS[n.shut], q = (s, side, h) => [n.x + dx * s - dz * side, y + h, n.z + dz * s + dx * side], ry = yawOf(n.shut);
      Dc.quad([q(W - .25, -W, 0), q(W - .25, W, 0), q(W - .25, W, 3.1), q(W - .25, -W, 3.1)], '#f4f4f4', [.72, .72, 1, 1], decoUV('fence')); P.add(BOX, '#9aa1a4', ...q(W - .22, 0, 3.12), ry, W * 2, .08, .12);
      barrier(P, Dc, (s, side, h) => [q(1.9, s, 0)[0] + dx * side, h, q(1.9, s, 0)[2] + dz * side], ry + Math.PI / 2, 0, 0, y, 2.4); for (const x of [-1.9, 1.9]) cone(P, q(1.9, x, 0));
    }
    for (const e of n.links) {
      const h = heading(e, other(e, n.id)), [dx, dz] = DIRS[h], sw = CONFIG.signWidth, sh = sw * .55, cy = y + H - .1 - sh / 2;
      const px = n.x - dx * (W + .1), pz = n.z - dz * (W + .1), ry = yawOf(h);
      const board = new THREE.Group(), B = new Geo(); boards.push({ board, x: px, z: pz, dx, dz }); g.add(board);
      B.add(ROUND, '#4d565b', px + dx * .1, cy, pz + dz * .1, ry, sw + .16, sh + .14, .18);
      const model = signModel(st, e, n.id), tx = canvasTex(800, 440, cv => drawSign(cv, model)); textures.push(tx);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: tx, transparent: true, fog: false }));
      m.position.set(px, cy, pz); m.rotation.y = ry; board.add(B.mesh(plain), m);
      e.signs ||= {}; e.signs[n.id] = { mesh: m, model };
    }
    finish(g, P, F, L, Dc);
  }

  // ---- 通行人（壁ぎわを歩き、近づくと自分からよける） ----
  const per = mobile ? Math.min(1, CONFIG.peoplePerCorridor) : CONFIG.peoplePerCorridor;
  for (const e of st.edges) for (let i = 0; i < per; i++) {
    const who = buildPerson(e.id + i * 2, mobile); chunks['e' + e.id].add(who.root);
    people.push({ e, who, s: 8 + ((e.id * 7 + i * 11) % Math.max(1, e.len - 18)), side: (e.id + i) % 2 ? 1 : -1, off: 1.9, dir: (e.id + i) % 3 ? -1 : 1, ph: i * 2 + e.id });
  }
  // 通路のまん中を歩く人。走る人がよける相手なので、軽い表示でも消さない
  const walkers = st.edges.flatMap(e => e.walkers.map((w, i) => {
    const who = buildPerson(w.look, mobile); who.root.visible = false; scene.add(who.root); return { e, w, who, ph: i * 1.7, aside: 0 };
  }));
  /** t=今の通路に入ってからの秒数。近くの人だけを描く */
  function updateWalkers(dt, edge, t, px, pz) {
    for (const p of walkers) {
      const { e, w } = p, here = e === edge, s = walkerAt(w, here ? t : 0), A = st.nodes[e.a], [dx, dz] = DIRS[e.dir];
      p.aside += ((w.gone ? 1 : 0) - p.aside) * Math.min(1, dt * 9); // ぶつかりそうになった人は、自分から道をあける
      const x0 = w.lane * CONFIG.lane, side = x0 + (((w.lane || 1) * 2.35) - x0) * p.aside, x = A.x + dx * s - dz * side, z = A.z + dz * s + dx * side;
      p.who.root.visible = chunks['e' + e.id].visible && (x - px) ** 2 + (z - pz) ** 2 < 3000; if (!p.who.root.visible) continue;
      const moving = here && w.dir && t * .7 < 1.5 || p.aside > .02 && p.aside < .95;
      p.who.root.position.set(x, floorY(e, s), z); p.who.root.rotation.y = yawOf(e.dir) + (w.dir > 0 ? 0 : w.dir < 0 ? Math.PI : (p.e.id + w.look) % 2 * Math.PI); p.who.step(moving ? t * 5.4 + p.ph : 0);
    }
  }
  let crowd = true;
  const showPeople = on => { crowd = on; for (const p of people) p.who.root.visible = on; };
  function updatePeople(dt, time, px, pz) {
    if (!crowd) return;
    for (const p of people) {
      if (!chunks['e' + p.e.id].visible) continue;
      p.s += p.dir * dt * 1.15; if (p.s < 5) p.dir = 1; if (p.s > p.e.len - 11) p.dir = -1;
      const A = st.nodes[p.e.a], [dx, dz] = DIRS[p.e.dir], x = A.x + dx * p.s, z = A.z + dz * p.s, near = (x - px) ** 2 + (z - pz) ** 2 < 90, ph = time * 5.4 + p.ph;
      p.off += ((near ? 2.45 : 1.9) - p.off) * Math.min(1, dt * 5);
      p.who.root.position.set(x - dz * p.side * p.off, floorY(p.e, p.s) + Math.abs(Math.cos(ph)) * .03, z + dx * p.side * p.off);
      p.who.root.rotation.y = yawOf(p.e.dir) + (p.dir > 0 ? 0 : Math.PI); p.who.step(ph);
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
  const redraw = () => textures.forEach(x => { if (x.userData.draw) { x.userData.draw(x.image); x.needsUpdate = true; } });
  /** 板は字の見える側からだけ見せる。裏側と、通り過ぎる直前の板は視界をふさぐので隠す */
  const clearView = c => { for (const b of boards) b.board.visible = (b.x - c.x) * b.dx + (b.z - c.z) * b.dz > 3.2; };
  /** 次の駅を作る前に、この駅のぶんのメモリを返す */
  function dispose() {
    const keep = new Set(Object.values(mats)); [...people, ...walkers].forEach(p => p.who.root.removeFromParent());
    scene.traverse(o => { if (!o.isMesh || o.userData.runner) return; o.geometry.dispose(); if (!keep.has(o.material)) o.material.dispose(); });
    for (const x of textures) { x.dispose(); x.image.width = x.image.height = 0; }
  }
  return { scene, show, setDoors, moveTrain, showPeople, updatePeople, updateWalkers, textures, redraw, chunks, clearView, dispose };
}

/** 夜の街。背中を向けた先で、駅のシャッターが下りる */
export function buildStreet() {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0d1424'); scene.fog = new THREE.Fog('#141c30', 14, 46);
  scene.add(new THREE.HemisphereLight('#7f93c4', '#2a2e3c', 1.6)); const key = new THREE.DirectionalLight('#ffdca6', 2.2); key.position.set(-.5, 1.4, -1.2); scene.add(key);
  const { plain, deco } = materials(), town = new THREE.Group(), G = new Geo(), b = (c, x, y, z, w, h, d, geo = BOX) => G.add(geo, c, x, y, z, 0, w, h, d);
  [[-9.4, 13, -4, 4.6], [-4.9, 9.5, -4.6, 4.2], [5, 11.5, -4.6, 4.4], [9.8, 16, -4, 4.8], [-1.6, 20, -10, 5], [3.6, 17, -11, 4.6]].forEach(([x, h, z, w], i) => {
    const t = facadeTexture(i); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, h / 13);
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 4), new THREE.MeshBasicMaterial({ map: t, color: i > 3 ? '#8d93a8' : '#d8d8dc' })); m.position.set(x, h / 2, z); town.add(m);
    b('#3a4152', x, h + .12, z, w + .2, .24, 4.2); if (i < 4) b(['#7c4a3e', '#3f6a6e', '#8a6f45', '#4f5a7c'][i], x, 3, z + 2.35, w - .3, .5, .6);
  });
  b('#b9b6ad', 0, 4.65, -.4, 6.6, 1.7, 1.7); b('#8d8b84', 0, 5.55, -.4, 6.8, .12, 1.9); for (const s of [-1, 1]) { b('#a3a097', s * 2.8, 1.95, -.4, .95, 3.9, 1.7); b('#c9c6bd', s * 2.8, .15, -.4, 1.05, .3, 1.8); }
  b('#ffedc4', 0, 1.9, -2.2, 4.7, 3.8, .1); for (let k = 0; k < 8; k++) b(k % 2 ? '#8f8b80' : '#a5a196', 0, .06 + k * .2, -2.1 + k * .02, 4.6, .2, 1.4 - k * .1);
  // タクシー
  const tx = 4.15, tz = 5; b('#1f3b36', tx, .62, tz, 1.72, .56, 4.1, ROUND); b('#24463f', tx, .72, tz, 1.66, .4, 3.7, ROUND); b('#121a22', tx, 1.14, tz + .15, 1.46, .62, 2.2, ROUND); b('#24463f', tx, 1.42, tz + .2, 1.3, .1, 1.6, ROUND); b('#ffe39a', tx, 1.56, tz, .42, .16, .2, ROUND);
  for (const z of [-1.25, 1.3]) for (const s of [-1, 1]) { G.add(TUBE, '#0c0e12', tx + s * .8, .33, tz + z, 0, .33, .22, .33, 0, Math.PI / 2); G.add(TUBE, '#9aa3a8', tx + s * .9, .33, tz + z, 0, .19, .06, .19, 0, Math.PI / 2); }
  for (const s of [-1, 1]) { b('#fff6d6', tx + s * .6, .68, tz - 2.02, .34, .16, .08, ROUND); b('#ff5a44', tx + s * .62, .72, tz + 2.02, .3, .13, .06, ROUND); }
  b('#31384a', -4.1, 2.7, 3.4, .1, 5.4, .1, TUBE); b('#31384a', -3.75, 5.35, 3.4, .8, .07, .07); b('#fff3d0', -3.4, 5.28, 3.4, .44, .08, .2, ROUND);
  b('#5d5a54', 0, .06, 1.2, 60, .12, 2.6); const city = G.mesh(plain); town.add(city); scene.add(town);
  // ぬれた道に街が映る：上下を返した街を、半分すける地面ごしに見せる
  const mirror = town.clone(); mirror.scale.y = -1; mirror.traverse(o => { if (o.isMesh && !o.matrixAutoUpdate) o.matrixAutoUpdate = true; }); scene.add(mirror);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 50), new THREE.MeshBasicMaterial({ color: '#141926', transparent: true, opacity: .8 })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, .01, 10); ground.renderOrder = 1; scene.add(ground);
  const lines = new Geo(); for (let k = -3; k < 4; k++) lines.quad([[k * 1.1 - .28, .02, 5.6], [k * 1.1 + .28, .02, 5.6], [k * 1.1 + .28, .02, 9], [k * 1.1 - .28, .02, 9]], '#5a6172'); const lm = lines.mesh(plain); lm.renderOrder = 2; scene.add(lm);
  const glow = new THREE.SpriteMaterial({ map: glowTexture('rgba(255,226,170,.75)', 'rgba(255,200,120,0)'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), spot = (x, y, z, s) => { const p = new THREE.Sprite(glow); p.position.set(x, y, z); p.scale.setScalar(s); p.renderOrder = 3; scene.add(p); };
  spot(-3.4, 5.2, 3.5, 3.4); spot(-3.4, .1, 3.8, 2.6); for (const s of [-1, 1]) spot(tx + s * .6, .7, tz - 2.2, 1.1); spot(tx, 1.6, tz - .2, 1.2);
  const moon = new THREE.Mesh(BALL, new THREE.MeshBasicMaterial({ color: '#f1ead2', fog: false })); moon.position.set(-7.4, 21, -20); moon.scale.setScalar(.9); scene.add(moon);
  const S = new Geo(), uv = decoUV('shutter'); for (const x of [-2.3, -.767, .767]) S.quad([[x, -3.8, 0], [x + 1.534, -3.8, 0], [x + 1.534, 0, 0], [x, 0, 0]], '#c9ccd2', [.4, .4, .75, .75], uv); S.quad([[-2.3, -3.8, .02], [2.3, -3.8, .02], [2.3, -3.68, .02], [-2.3, -3.68, .02]], '#5a6066', [1, 1, 1, 1], decoUV('steel'));
  const shutter = S.mesh(deco); shutter.matrixAutoUpdate = true; scene.add(shutter);
  const inside = new THREE.Sprite(glow.clone()); inside.position.set(0, 1.7, .5); inside.scale.set(7, 5, 1); scene.add(inside);
  const tex = canvasTex(512, 128, cv => drawExit(cv, 1));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: tex, fog: false })); sign.position.set(0, 4.62, .47); scene.add(sign);
  return { scene, tex, setLight(on) { mirror.visible = !on; }, setExit(n) { drawExit(tex.image, n); tex.needsUpdate = true; }, setShutter(k) { shutter.position.set(0, 3.82, .3); shutter.scale.y = Math.max(.02, k); inside.material.opacity = 1 - k; } };
}
