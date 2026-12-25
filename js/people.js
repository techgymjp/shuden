// 人のモデル。関節ごとの部品を、なめらかな面で作る。
import * as THREE from '../lib/three.module.min.js';
import { glowTexture } from './textures.js';

const col = new THREE.Color(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = (x, y, z) => new THREE.Vector3(x, y, z);
/** 回転体。profile は [半径, 高さ] の並び */
const lathe = (profile, seg = 14) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const ball = (seg = 16) => new THREE.SphereGeometry(1, seg, Math.round(seg * .7));
/** 角の丸い箱 */
export function rbox(k = .4, seg = 16) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .75)), p = g.attributes.position, f = v => Math.sign(v) * Math.abs(v) ** k;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) / 2, f(p.getY(i)) / 2, f(p.getZ(i)) / 2);
  g.computeVertexNormals(); return g;
}
/** 上端が原点の、先細りの手足 */
const limb = (r0, r1, len, wrinkle = 0) => { const a = [[.001, r0 * .8]]; for (let i = 0; i <= 8; i++) { const t = i / 8; a.push([(r0 + (r1 - r0) * t) * (1 + .05 * Math.sin(t * Math.PI)) + (i % 2 ? wrinkle : 0), -len * t]); } a.push([r1 * .7, -len - r1 * .6], [.001, -len - r1 * .8]); return lathe(a.reverse(), 12); };

/** いくつもの形を1つにまとめる（描画の回数を減らす） */
export class Lit {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, color, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
    g = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(M.compose(V(x, y, z), Q.setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
    const p = g.attributes.position, n = g.attributes.normal; col.set(color);
    for (let i = 0; i < p.count; i++) { this.p.push(p.getX(i), p.getY(i), p.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i)); this.c.push(col.r, col.g, col.b); }
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere(); return g;
  }
}
let mat, shadeMat;
export function litMaterial(mobile) { return (mat ||= mobile ? new THREE.MeshLambertMaterial({ vertexColors: true }) : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78 })); }
export function footShadow(size) {
  shadeMat ||= new THREE.MeshBasicMaterial({ map: glowTexture('rgba(20,26,28,.62)', 'rgba(20,26,28,0)'), transparent: true, depthWrite: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.15), shadeMat); m.rotation.x = -Math.PI / 2; m.position.y = .025; return m;
}

// 上着：横に縫い目のあるダウン／すとんとした外とう
const quilt = [[.001, -.03], [.15, -.03], [.166, .0], [.156, .035], [.172, .075], [.16, .115], [.176, .155], [.165, .195], [.183, .24], [.173, .285], [.19, .33], [.18, .375], [.186, .42], [.165, .465], [.12, .505], [.066, .53], [.001, .535]];
const plainCoat = [[.001, -.24], [.185, -.24], [.182, -.1], [.165, .05], [.168, .2], [.18, .34], [.175, .42], [.14, .485], [.07, .53], [.001, .535]];
function head(G, y, skin, hair, bun) {
  const b = ball(18);
  G.add(lathe([[.058, -.09], [.05, -.02], [.055, .05]], 12), skin, [0, y - .1, .012]);
  G.add(b, skin, [0, y + .02, 0], [.083, .108, .096]).add(b, skin, [0, y - .035, -.018], [.062, .07, .076]).add(b, skin, [0, y + .005, -.097], [.012, .02, .016]); // 頭・あご・鼻
  for (const s of [-1, 1]) G.add(b, skin, [s * .083, y + .005, .008], [.014, .028, .019]).add(b, '#f4f1ec', [s * .032, y + .028, -.084], [.014, .008, .008]).add(b, '#2a1d18', [s * .032, y + .028, -.09], [.0065, .008, .005]).add(b, hair, [s * .033, y + .052, -.088], [.018, .004, .006]);
  G.add(b, '#b3655a', [0, y - .042, -.086], [.02, .006, .006]);
  G.add(b, hair, [0, y + .052, .02], [.096, .098, .102]).add(b, hair, [0, y + .012, .046], [.09, .1, .074]).add(b, hair, [.018, y + .1, -.062], [.07, .034, .042], [.35, .2, .2]);
  if (bun) G.add(b, hair, [0, y + .125, .085], [.047, .044, .047]).add(new THREE.TorusGeometry(.03, .009, 6, 12), '#c9574a', [0, y + .1, .068], [1, 1, 1], [.9, 0, 0]);
}
const shoe = (G, y, main, sole) => G.add(rbox(.5), main, [0, y, -.045], [.092, .078, .235]).add(rbox(.3), sole, [0, y - .036, -.047], [.1, .03, .255]).add(rbox(.5), sole, [0, y + .025, -.1], [.05, .02, .07]);

/** 走る人 */
export function buildRunner(mobile) {
  const root = new THREE.Group(), m = litMaterial(mobile), J = {}, coat = '#d9552f', pants = '#33425c', skin = '#e3b18f', hair = '#2b1c15';
  const joint = (name, parent, x, y, z, G) => { const g = new THREE.Group(); g.position.set(x, y, z); if (G) g.add(new THREE.Mesh(G.geometry(), m)); parent.add(g); J[name] = g; return g; };
  const hips = joint('hips', root, 0, .92, 0, new Lit().add(ball(), pants, [0, -.02, 0], [.15, .11, .115]));
  const T = new Lit().add(lathe(quilt, 20), coat, [0, .02, 0], [1.06, 1, .74]).add(lathe([[.075, 0], [.088, .03], [.08, .075]], 14), '#eee3cb', [0, .515, .005], [1.05, 1, 1.05]);
  for (const s of [-1, 1]) T.add(ball(), coat, [s * .165, .435, .005], [.07, .072, .075]).add(rbox(.4), '#1f4f4b', [s * .1, .34, -.125], [.035, .3, .03], [.12, 0, s * -.08]);
  T.add(rbox(.42, 20), '#2a6a63', [0, .28, .205], [.31, .43, .19]).add(rbox(.4), '#215650', [0, .19, .3], [.235, .18, .07]).add(rbox(.5), '#d9c79a', [0, .245, .337], [.19, .01, .012]) // 背負った鞄
    .add(new THREE.TorusGeometry(.035, .009, 6, 12, Math.PI), '#1b4642', [0, .49, .2]).add(rbox(.5), '#e9e5d8', [.06, .4, .302], [.045, .028, .008]);
  head(T, .72, skin, hair, true);
  const torso = joint('torso', hips, 0, .02, 0, T);
  joint('scarf', torso, .05, .53, .08, new Lit().add(rbox(.35), '#eee3cb', [0, -.01, .16], [.085, .022, .34]).add(rbox(.35), '#b98a5a', [0, -.01, .29], [.087, .024, .03]));
  joint('scarf2', J.scarf, 0, -.01, .32, new Lit().add(rbox(.35), '#eee3cb', [0, 0, .11], [.085, .02, .24]).add(rbox(.35), '#b98a5a', [0, 0, .18], [.087, .022, .03]));
  for (const s of [-1, 1]) {
    const a = joint('arm' + s, torso, s * .205, .43, 0, new Lit().add(limb(.062, .052, .25, .005), coat));
    joint('fore' + s, a, 0, -.26, 0, new Lit().add(limb(.052, .042, .2, .005), coat).add(ball(12), skin, [0, -.25, -.004], [.034, .048, .042]));
    const l = joint('leg' + s, hips, s * .085, -.03, 0, new Lit().add(limb(.09, .062, .41), pants));
    joint('shin' + s, l, 0, -.42, 0, shoe(new Lit().add(limb(.063, .046, .38), pants), -.435, '#f1f1ee', '#cfd2d0'));
  }
  root.add(footShadow(1));
  return { root, pose(phase, run) {
    const s = Math.sin(phase), c = Math.cos(phase);
    hips.position.y = .925 + Math.abs(c) * .055 * run - .03 * run; hips.rotation.set(0, s * .12 * run, 0);
    torso.rotation.set(-.2 * run, -s * .26 * run, s * .03 * run);
    for (const k of [-1, 1]) {
      const a = s * k, lift = Math.max(0, c * k);
      J['leg' + k].rotation.x = (a * .85 + .18) * run; J['shin' + k].rotation.x = -(.25 + Math.max(0, -c * k) * 1.55 + lift * .15) * run;
      J['arm' + k].rotation.set((-a * .85 - .12) * run, 0, k * (.12 + .05 * run)); J['fore' + k].rotation.x = .12 + 1.45 * run;
    }
    J.scarf.rotation.x = run > .2 ? .1 + Math.sin(phase * 1.3) * .16 : 1.25; J.scarf2.rotation.x = run > .2 ? Math.sin(phase * 1.3 - 1) * .3 : .1;
  } };
}

/** 通行人。形は使い回し、足だけ動かす */
const LOOKS = [['#39424f', '#272b33', '#2a1f19', '#dcae8c', 1], ['#8a5a4f', '#3c3a42', '#191516', '#ecc3a2', .93], ['#6c7560', '#4b4238', '#4a3626', '#dfb08c', 1.02], ['#b8a888', '#39445a', '#1e1917', '#e6bb98', .95], ['#5a6b80', '#2f3136', '#6f6a66', '#dba888', .98]];
let kit;
export function buildPerson(i, mobile) {
  const m = litMaterial(mobile);
  kit ||= LOOKS.map(([coat, leg, hair, skin]) => {
    const T = new Lit().add(lathe(plainCoat, 16), coat, [0, .94, 0], [1.05, 1, .74]).add(rbox(.4), '#e9e6de', [0, 1.4, -.1], [.06, .12, .04]);
    for (const s of [-1, 1]) T.add(ball(12), coat, [s * .17, 1.36, 0], [.068, .07, .072]).add(limb(.058, .042, .5), coat, [s * .215, 1.35, 0], [1, 1, 1], [s * -.1, 0, s * .06]).add(ball(10), skin, [s * .247, .83, s * .05], [.032, .05, .038]);
    T.add(rbox(.35), '#4a372b', [.27, .62, .04], [.075, .25, .34]).add(new THREE.TorusGeometry(.05, .008, 5, 10, Math.PI), '#33261e', [.265, .75, .04], [1, 1, 1], [0, Math.PI / 2, 0]);
    head(T, 1.63, skin, hair, false);
    return { body: T.geometry(), leg: shoe(new Lit().add(limb(.088, .05, .78), leg), -.83, '#241f1d', '#151312').geometry() };
  });
  const k = i % LOOKS.length, g = new THREE.Group(), legs = [-1, 1].map(s => { const l = new THREE.Mesh(kit[k].leg, m); l.position.set(s * .085, .88, 0); return l; });
  g.add(new THREE.Mesh(kit[k].body, m), ...legs, footShadow(.9)); g.scale.setScalar(LOOKS[k][4]); g.userData.shared = true;
  return { root: g, step(p) { legs[0].rotation.x = Math.sin(p) * .42; legs[1].rotation.x = -Math.sin(p) * .42; } };
}
