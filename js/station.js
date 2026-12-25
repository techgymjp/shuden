// 駅の形と、案内板の中身。描画には依存しない。
// 案内板は「その先に本当にあるもの」だけから作るので、うそをつけない。
import { CONFIG } from './config.js';

export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // 北 東 南 西 (x,z)
export const GOAL = { line: 3, platform: 4 };
export const STAIR_RUN = 14;
export const LEVEL = 6;

// 路線は色・形・番号の3つで区別する（すべて架空）
export const LINES = {
  1: { color: '#d8343c', shape: 'square' },
  2: { color: '#1f9250', shape: 'triangle' },
  3: { color: '#1658d8', shape: 'circle' },
  4: { color: '#e0701a', shape: 'diamond' },
  5: { color: '#8a3fb0', shape: 'hexagon' },
  6: { color: '#8c5a2b', shape: 'square' },
  8: { color: '#1f8fc4', shape: 'circle' }, // 3号線とまぎらわしい
};

// 正しい道順。dir は次へ進む向き、drop は下り階段、wrong は間違いの道
// platformsOnly: 路線の印がなく、ホーム番号だけの案内板
const ROUTE = [
  { id: 'S', dir: 0 },
  { id: 'J1', dir: 1, wrong: [{ dir: 3, line: 1, platform: 1 }] },
  { id: 'J2', dir: 0, wrong: [{ dir: 1, exit: 2 }, { dir: 2, line: 2, platform: 2 }] },
  { id: 'J3', dir: 0, drop: true, wrong: [{ dir: 3, exit: 3 }, { dir: 1, line: 8, platform: 8 }] },
  { id: 'J4', dir: 1, wrong: [{ dir: 3, line: 5, platform: 5 }, { dir: 0, exit: 5 }] },
  { id: 'J5', dir: 2, platformsOnly: true, wrong: [{ dir: 1, line: 6, platform: 6 }, { dir: 0, exit: 4 }] },
  { id: 'J6', dir: 1, wrong: [{ dir: 3, line: 4, platform: 7 }, { dir: 2, exit: 6 }] },
  { id: 'J7', dir: 0, wrong: [{ dir: 1, exit: 7 }, { dir: 2, line: 3, platform: 3 }] },
];

export function buildStation() {
  const nodes = {}, edges = [], C = CONFIG.corridor;
  const link = (a, b, dir, len) => {
    const e = { id: edges.length, a: a.id, b: b.id, dir, len, ya: a.y, yb: b.y };
    edges.push(e); a.links.push(e); b.links.push(e);
  };
  const node = (id, x, z, y, extra) => (nodes[id] = { id, x, z, y, links: [], ...extra });
  let cur = node('S', 0, 0, 0, { type: 'gate' });
  ROUTE.forEach((r, i) => {
    const [dx, dz] = DIRS[r.dir], last = i === ROUTE.length - 1;
    if (r.wrong) cur.platformsOnly = !!r.platformsOnly;
    for (const w of r.wrong || []) {
      const [wx, wz] = DIRS[w.dir], L = C * CONFIG.deadEnd;
      const leaf = node(`${r.id}-${w.dir}`, cur.x + wx * L, cur.z + wz * L, cur.y + (w.exit ? LEVEL : 0),
        w.exit ? { type: 'exit', exit: w.exit } : { type: 'platform', line: w.line, platform: w.platform });
      link(cur, leaf, w.dir, L);
    }
    const next = node(last ? 'G' : ROUTE[i + 1].id, cur.x + dx * C, cur.z + dz * C, cur.y - (r.drop ? LEVEL : 0),
      last ? { type: 'goal', ...GOAL } : { type: 'junction' });
    link(cur, next, r.dir, C);
    cur = next;
  });
  return { nodes, edges };
}

export const other = (e, id) => (e.a === id ? e.b : e.a);
export const heading = (e, from) => (e.a === from ? e.dir : (e.dir + 2) % 4);

/** a側からの距離 s における床の高さ */
export function floorY(e, s) {
  if (e.ya === e.yb) return e.ya;
  const t = (s - (e.len - STAIR_RUN) / 2) / STAIR_RUN;
  return e.ya + (e.yb - e.ya) * Math.min(1, Math.max(0, t));
}

/** 通路 e を通って at に着いたときに選べる道。{L,F,R} */
export function choices(st, e, at) {
  const h = heading(e, other(e, at)), out = {};
  for (const n of st.nodes[at].links) {
    if (n === e) continue;
    const rel = (heading(n, at) - h + 4) % 4, key = { 1: 'R', 3: 'L', 0: 'F' }[rel];
    const dy = st.nodes[other(n, at)].y - st.nodes[at].y;
    out[key] = { edge: n, stairs: Math.sign(dy) };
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
  const cols = [], ch = choices(st, e, at), node = st.nodes[at];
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
    const rest = rows.filter(r => r !== goal).slice(0, CONFIG.signRows - (goal ? 1 : 0));
    // 自分の路線がいつも先頭だと読まずに済むので、分かれ道ごとに位置を変える
    if (goal) rest.splice((at.charCodeAt(1) * 2) % (rest.length + 1), 0, goal);
    cols.push({ key, stairs: ch[key].stairs, rows: rest });
  }
  return { cols, platformsOnly: node.platformsOnly };
}

/** at から見て目的のホームへ続く道 */
export const correctKey = model => model.cols.find(c => c.rows.some(r => r.goal))?.key;
