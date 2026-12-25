// 駅の形と、案内板の中身。描画には依存しない。
// 案内板は「その先に本当にあるもの」だけから作るので、うそをつけない。
import { CONFIG } from './config.js';

const D = Math.SQRT1_2;
export const DIRS = [[0, -1], [D, -D], [1, 0], [D, D], [0, 1], [-D, D], [-1, 0], [-D, -D]]; // 北から時計回りに45度ずつ (x,z)
export const STAIR_RUN = 14;
export const LEVEL = 7;

// 路線は色・形・番号の3つで区別する（すべて架空）
const BASE = {
  1: { color: '#d8343c', shape: 'square' },
  2: { color: '#1f9250', shape: 'triangle' },
  3: { color: '#1658d8', shape: 'circle' },
  4: { color: '#e0701a', shape: 'diamond' },
  5: { color: '#8a3fb0', shape: 'hexagon' },
  6: { color: '#8c5a2b', shape: 'square' },
  8: { color: '#1f8fc4', shape: 'circle' }, // 3号線とまぎらわしい
};
export const LINES = { ...BASE };
/** この駅の路線の見た目に切り替える */
export const applyLook = st => { for (const l in BASE) LINES[l] = st.type.look?.[l] || BASE[l]; };
const round = color => ({ color, shape: 'circle' });

/**
 * 駅の種類。
 * roads: 分かれ道の形の候補（-2=左 -1=斜め左 0=まっすぐ 1=斜め右 2=右）
 * lines: 路線の数、または使う路線  rows: 案内板の行数（少ないほど字が大きい）
 * blind: ホーム番号だけの板が1枚ある  trap: 目的地と同じ番号の出口がある
 * closed: 工事で閉まった道がある分かれ道の数  mall: ビルの印だけの板の数  tile: 壁の色
 */
export const TYPES = [
  { id: 'first', roads: [[-2, 0], [0, 2], [-2, 2]], lines: 3, rows: 2, tile: '#3f9c96' },
  { id: 'five', roads: [[-2, 0, 2]], lines: [2, 3, 5, 6, 8], blind: true, trap: true, tile: '#8b7296',
    look: { 2: round('#148a9a'), 3: round('#1658d8'), 5: round('#5a4fd0'), 6: round('#27408b'), 8: round('#1f8fc4') } },
  { id: 'works', roads: [[-2, 0, 2]], lines: 7, closed: 4, trap: true, tile: '#b08a5e' },
  { id: 'mall', roads: [[-2, 0, 2]], lines: 7, mall: 3, trap: true, tile: '#b3686c' },
  { id: 'slant', roads: [[-1, 1], [-1, 2], [-2, 1], [-1, 1], [-2, 0, 2]], lines: 7, blind: true, trap: true, tile: '#66905f' },
];

const TURNS = 7;                           // 分かれ道の数
const LOOKALIKE = { 1: 6, 6: 1, 3: 8, 8: 3 }; // 形が同じでまぎらわしい路線
export const keyOf = a => (a < 0 ? 'L' : a > 0 ? 'R' : 'F');

function random(seed) { // 同じ seed なら同じ駅になる乱数
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = n => Math.floor(next() * n);
  return { next, int, pick: a => a[int(a.length)], shuffle: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
}

/** 道順と間違いの道を決める。罠はどれも、番号か印を読めば見分けられる */
function plan(r, T) {
  const C = CONFIG.corridor, nine = [1, 2, 3, 4, 5, 6, 7, 8, 9], all = Object.keys(BASE).map(Number);
  const set = Array.isArray(T.lines) ? T.lines : r.shuffle(all).slice(0, T.lines);
  const line = r.pick(set), platform = 1 + r.int(8), sister = platform % 2 ? platform + 1 : platform - 1;
  // まっすぐが正解の分かれ道は1〜2回。1回目は左右だけの、やさしい形にする
  const ahead = r.shuffle([2, 3, 4, 5, 6, 7]).slice(0, 1 + r.int(2)), sisterAt = T.mall ? 7 : 5 + r.int(3);
  // 印を減らした板は、反対ホームと分かれる前にだけ置く（同じ印が2方向に出ないように）
  const free = r.shuffle([3, 4, 5, 6].filter(i => i < sisterAt));
  const blind = T.blind ? free[0] : 0, malls = free.slice(0, T.mall || 0), closed = r.shuffle([2, 3, 4, 5, 6, 7]).slice(0, T.closed || 0);
  const lens = r.shuffle([.82, .82, 1, 1, 1, 1.18, 1.18]); // 合計は毎回同じなので、最短の時間も同じ
  let others = r.shuffle(set.filter(l => l !== line));
  const like = others.indexOf(LOOKALIKE[line]); if (like > 2) { const k = r.int(3); [others[k], others[like]] = [others[like], others[k]]; }
  others = [...others, ...others, ...others]; // 路線が少ない駅では、同じ路線のホームがいくつかに分かれる
  const platforms = r.shuffle(nine.filter(p => p !== platform && p !== sister)), exits = r.shuffle(nine.filter(n => n !== platform && n !== line));
  const lineTrap = T.trap ? 2 : 0, platTrap = T.trap ? blind || r.pick([4, 5, 6]) : 0, turns = [];
  let single = r.int(2);
  for (let i = 1; i <= TURNS; i++) {
    let roads = i === 1 ? (T.id === 'slant' ? [-1, 1] : [-2, 2]) : r.pick(T.roads);
    if (T.id === 'first' && ahead.includes(i)) roads = r.pick(T.roads.filter(x => x.includes(0)));
    const right = roads.includes(0) && ahead.includes(i) ? 0 : r.pick(roads.filter(a => a));
    let wrong = r.shuffle(roads.filter(a => a !== right)), shut = null;
    if (closed.includes(i) && wrong.length > 1) shut = wrong.pop();
    const mkLine = () => (i === sisterAt ? { line, platform: sister } : { line: others.shift(), platform: platforms.pop() });
    const mkExit = () => ({ exit: i === platTrap ? platform : i === lineTrap && line !== platform ? line : exits.pop() });
    // 道が1本だけのときは、ホームと出口を交互にする
    const kinds = wrong.length > 1 ? [mkLine, mkExit] : [i === 1 || i === sisterAt ? mkLine : i === platTrap || i === lineTrap || single++ % 2 ? mkExit : mkLine];
    turns.push({ a: right, wrong: wrong.map((a, n) => ({ a, ...kinds[n]() })), shut, len: lens[i - 1] * C, slot: r.int(3),
      climb: i === TURNS ? -1 : right === 0 && r.next() < .75 ? r.pick([-1, -1, 1]) : 0, // 最後は必ず、ホームへ下りる階段
      show: i === blind ? 'platform' : malls.includes(i) ? 'building' : 'all' });
  }
  const buildings = {}; if (T.mall) { const b = r.shuffle([1, 2, 3, 4, 5, 6, 7]); all.forEach((l, i) => { buildings[l] = b[i]; }); }
  return { line, platform, turns, buildings, type: T };
}

function assemble(p) {
  const nodes = {}, edges = [], C = CONFIG.corridor;
  const link = (a, b, dir, len) => {
    const e = { id: edges.length, a: a.id, b: b.id, dir, len, ya: a.y, yb: b.y };
    edges.push(e); a.links.push(e); b.links.push(e);
  };
  const node = (from, dir, len, dy, id, extra) => (nodes[id] = { id, x: from.x + DIRS[dir][0] * len, z: from.z + DIRS[dir][1] * len, y: from.y + dy, links: [], ...extra });
  const start = node({ x: 0, y: 0, z: 0 }, 0, 0, 0, 'S', { type: 'gate' });
  let dir = 0, cur = node(start, 0, C, 0, 'J1', { type: 'junction' });
  link(start, cur, 0, C);
  p.turns.forEach((t, i) => {
    cur.show = t.show; cur.slot = t.slot;
    if (t.shut !== null) cur.shut = (dir + t.shut + 8) % 8;
    for (const w of t.wrong) {
      const d = (dir + w.a + 8) % 8, L = C * CONFIG.deadEnd;
      const leaf = node(cur, d, L, w.exit ? LEVEL : 0, `${cur.id}-${w.a}`, w.exit ? { type: 'exit', exit: w.exit } : { type: 'platform', line: w.line, platform: w.platform });
      link(cur, leaf, d, L);
    }
    dir = (dir + t.a + 8) % 8;
    const last = i === TURNS - 1, next = node(cur, dir, t.len, t.climb * LEVEL, last ? 'G' : `J${i + 2}`, last ? { type: 'goal', line: p.line, platform: p.platform } : { type: 'junction' });
    link(cur, next, dir, t.len); cur = next;
  });
  return { nodes, edges, type: p.type, buildings: p.buildings, goal: { line: p.line, platform: p.platform, building: p.buildings[p.line] } };
}

/** 重なっている通路の組。空なら歩ける駅 */
export function overlaps(st) {
  const HALF = 3.3, HIGH = 6.5, out = [], N = st.nodes;
  const box = (e, a, b, w, pad) => { const [dx, dz] = DIRS[e.dir]; return { e, x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, dx, dz, l: Math.hypot(a.x - b.x, a.z - b.z) / 2 + pad, w, lo: Math.min(a.y, b.y), hi: Math.max(a.y, b.y) + HIGH }; };
  const all = st.edges.map(e => box(e, N[e.a], N[e.b], HALF, HALF));
  all.push(box(N.G.links[0], N.G, N.G, 9, 9)); // ホームは通路より広い
  const apart = (p, q, ax, az) => { // 軸 (ax,az) の上で離れているか
    const r = b => b.l * Math.abs(b.dx * ax + b.dz * az) + b.w * Math.abs(-b.dz * ax + b.dx * az);
    return Math.abs((p.x - q.x) * ax + (p.z - q.z) * az) >= r(p) + r(q);
  };
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const p = all[i], q = all[j], e = p.e, f = q.e;
    if (p.lo >= q.hi || q.lo >= p.hi || [e.a, e.b].some(n => n === f.a || n === f.b)) continue;
    if (![[p.dx, p.dz], [-p.dz, p.dx], [q.dx, q.dz], [-q.dz, q.dx]].some(([x, z]) => apart(p, q, x, z))) out.push(`${e.a}-${e.b} / ${f.a}-${f.b}`);
  }
  return out;
}

/** 毎回ちがう駅を作る。通路が重なる形は捨てて作り直す */
export function buildStation(type = 0, seed = CONFIG.seed || 1 + Math.floor(Math.random() * 1e9)) {
  const r = random(seed);
  for (let i = 0; i < 5000; i++) {
    const st = assemble(plan(r, TYPES[type]));
    if (!overlaps(st).length) { addWalkers(st, random(seed ^ 0x5bd1e995)); return Object.assign(st, { seed, index: type }); }
  }
  throw new Error('station: no layout');
}

/** 通路のまん中を歩く人。横に3つ並べる幅のうち、必ず1つは空ける。同じ駅なら同じ場所にいる */
function addWalkers(st, r) {
  for (const e of st.edges) {
    e.walkers = []; const A = st.nodes[e.a], B = st.nodes[e.b], lo = A.type === 'gate' ? 18 : 9, hi = e.len - (B.type === 'goal' ? 14 : 11), mid = (e.len - STAIR_RUN) / 2;
    const zones = e.ya === e.yb ? [[lo, hi]] : [[lo, mid - 1], [mid + STAIR_RUN + 1, hi]]; // 階段の上には立たせない
    for (const [a, b] of zones) for (let s = a + r.next() * 3; s <= b; s += CONFIG.walkerGap + r.next() * 3) {
      const lanes = r.shuffle([-1, 0, 1]).slice(0, st.type.id === 'first' || r.next() < .5 ? 1 : 2);
      for (const lane of lanes) e.walkers.push({ s, lane, dir: r.pick([-1, 0, 1]), look: r.int(5), lo: a, hi: b });
    }
  }
}
/** 歩いている人の、通路の中での位置（t=この通路に入ってからの秒数）。前後の人とは近づきすぎない */
export const walkerAt = (w, t) => Math.min(w.hi, Math.max(w.lo, w.s + w.dir * Math.min(1.5, t * .7)));

/** 改札からホームまでの最短の道（節の並び） */
export function shortestPath(st) {
  const walk = (id, via) => { if (id === 'G') return [id]; for (const e of st.nodes[id].links) if (e !== via) { const p = walk(other(e, id), e); if (p) return [id, ...p]; } return null; };
  return walk('S', null).map(id => st.nodes[id]);
}

export const other = (e, id) => (e.a === id ? e.b : e.a);
export const heading = (e, from) => (e.a === from ? e.dir : (e.dir + 4) % 8);

/** a側からの距離 s における床の高さ */
export function floorY(e, s) {
  if (e.ya === e.yb) return e.ya;
  const t = (s - (e.len - STAIR_RUN) / 2) / STAIR_RUN;
  return e.ya + (e.yb - e.ya) * Math.min(1, Math.max(0, t));
}

const relative = (dir, h) => ((dir - h + 12) % 8) - 4; // 進む向き h から見た角度（45度単位、右が正）
/** 通路 e を通って at に着いたときに選べる道。{L,F,R} */
export function choices(st, e, at) {
  const h = heading(e, other(e, at)), out = {};
  for (const n of st.nodes[at].links) {
    if (n === e) continue;
    const a = relative(heading(n, at), h), dy = st.nodes[other(n, at)].y - st.nodes[at].y;
    out[keyOf(a)] = { edge: n, a, stairs: Math.sign(dy) };
  }
  return out;
}

/** 通路 e を from から進んだ先にある行き先（近い順） */
export function reachable(st, e, from) {
  const out = [], q = [[e, from]];
  while (q.length) {
    const [ed, f] = q.shift(), t = other(ed, f), n = st.nodes[t];
    if (n.type !== 'junction') out.push(n);
    else for (const x of n.links) if (x !== ed) q.push([x, t]);
  }
  return out;
}

const isGoal = n => n.type === 'goal';

/** 案内板の中身。行は {kind:'line'|'exit'|'gate', ...}。goal:true が自分の路線 */
export function signModel(st, e, at) {
  const max = Math.min(CONFIG.signRows, st.type.rows || 9), cols = [], ch = choices(st, e, at), node = st.nodes[at];
  for (const key of ['L', 'F', 'R']) {
    if (!ch[key]) continue;
    const rows = [], byLine = {};
    for (const d of reachable(st, ch[key].edge, at)) {
      if (d.type === 'exit') rows.push({ kind: 'exit', n: d.exit });
      else if (d.type === 'gate') rows.push({ kind: 'gate' });
      else if (byLine[d.line]) { byLine[d.line].platforms.push(d.platform); byLine[d.line].goal ||= isGoal(d); }
      else rows.push(byLine[d.line] = { kind: 'line', line: d.line, platforms: [d.platform], goal: isGoal(d) });
    }
    for (const r of rows) r.platforms?.sort();
    const goal = rows.find(r => r.goal);
    const rest = rows.filter(r => r !== goal).slice(0, max - (goal ? 1 : 0));
    // 自分の路線がいつも先頭だと読まずに済むので、分かれ道ごとに位置を変える
    if (goal) rest.splice(node.slot % (rest.length + 1), 0, goal);
    for (const r of rest) if (r.kind === 'line') r.building = st.buildings[r.line];
    cols.push({ key, a: ch[key].a, stairs: ch[key].stairs, rows: rest });
  }
  if (node.shut !== undefined) { // 工事で閉まった道。元の案内が×印つきで残り、本当の道は仮の札で示す
    const a = relative(node.shut, heading(e, other(e, at))), right = cols.find(c => c.rows.some(r => r.goal));
    if (right) right.temporary = true;
    cols.push({ key: keyOf(a), a, stairs: 0, shut: true, rows: (right || cols[0]).rows.map(r => ({ ...r, goal: false })) });
    cols.sort((p, q) => p.a - q.a);
  }
  return { cols, show: node.show, max };
}

/** at から見て目的のホームへ続く道 */
export const correctKey = model => model.cols.find(c => c.rows.some(r => r.goal))?.key;
