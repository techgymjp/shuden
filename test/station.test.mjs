import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStation, choices, signModel, correctKey, other, reachable, floorY, overlaps, shortestPath, TYPES, DIRS, walkerAt } from '../js/station.js';
import { CONFIG } from '../js/config.js';
import { dayKey, shift, stationOf, streak, untilNext } from '../js/daily.js';
import { LANGS, KEYS, TABLE } from '../js/i18n.js';
const SEEDS = Array.from({ length: 1500 }, (_, i) => i + 1), stations = SEEDS.map(s => buildStation(s % TYPES.length, s));
const every = fn => () => { for (const st of stations) try { fn(st); } catch (e) { e.message = `${st.type.id} seed ${st.seed}: ${e.message}`; throw e; } };

test('分かれ道は7回', every(st => assert.equal(Object.values(st.nodes).filter(n => n.type === 'junction').length, 7)));

test('案内板どおりに進むと、どこからでも必ずホームに着く', every(st => {
  for (const start of st.edges) for (const from of [start.a, start.b]) {
    let e = start, at = other(e, from), steps = 0;
    while (st.nodes[at].type === 'junction') {
      const key = correctKey(signModel(st, e, at));
      if (!key) { assert.notEqual(from, 'S'); at = other(e, at); break; } // 逆走中。行き止まりで引き返す
      e = choices(st, e, at)[key].edge; at = other(e, at);
      assert.ok(++steps < 20);
    }
    if (from === 'S') { assert.equal(at, 'G'); assert.equal(steps, 7); }
  }
}));

test('案内板はうそをつかない', every(st => {
  for (const e of st.edges) for (const at of [e.a, e.b]) {
    if (st.nodes[at].type !== 'junction') continue;
    const ch = choices(st, e, at);
    for (const c of signModel(st, e, at).cols) {
      if (c.shut) { assert.ok(!ch[c.key]); assert.ok(!c.rows.some(r => r.goal)); continue; } // 閉まった道は本当に無い
      const real = reachable(st, ch[c.key].edge, at);
      assert.ok(c.rows.length >= 1 && c.rows.length <= CONFIG.signRows);
      assert.equal(c.rows.some(r => r.goal), real.some(n => n.type === 'goal'));
      for (const r of c.rows) {
        if (r.kind === 'exit') assert.ok(real.some(n => n.exit === r.n));
        if (r.kind === 'line') for (const p of r.platforms) assert.ok(real.some(n => n.line === r.line && n.platform === p));
      }
    }
  }
}));

test('通路は重ならない', every(st => assert.deepEqual(overlaps(st), [])));

test('最短の道の長さは毎回同じ。間違えなければ必ず間に合う', every(st => {
  const p = shortestPath(st), len = p.reduce((s, n, i) => i ? s + Math.hypot(n.x - p[i - 1].x, n.z - p[i - 1].z) : 0, 0);
  assert.ok(Math.abs(len - 8 * CONFIG.corridor) < 1e-6);
  assert.ok(len / CONFIG.speed < CONFIG.timeLimit - 10);
}));

test('出口番号とホーム番号はそれぞれ1つずつ', every(st => {
  const N = Object.values(st.nodes);
  for (const k of ['exit', 'platform']) { const v = N.map(n => n[k]).filter(x => x !== undefined); assert.ok(v.every(x => x >= 1 && x <= 9), k + v); assert.equal(new Set(v).size, v.length, k + v); }
}));

test('駅は毎回ちがい、番号が同じなら同じ駅になる', () => {
  const shape = st => JSON.stringify(Object.values(st.nodes).map(n => [n.x, n.z, n.y, n.line, n.platform, n.exit]));
  assert.ok(new Set(stations.map(shape)).size > 1490);
  assert.equal(shape(buildStation(4, 7)), shape(buildStation(4, 7)));
  assert.ok(new Set(stations.map(s => s.goal.line)).size >= 7);
});

test('床の高さは両端で一致', every(st => { for (const e of st.edges) { assert.equal(floorY(e, 0), e.ya); assert.equal(floorY(e, e.len), e.yb); } }));

test('間違い1回で8〜12秒失う', () => {
  const loss = (2 * (CONFIG.corridor * CONFIG.deadEnd - 6)) / CONFIG.speed + CONFIG.turnBackPause;
  assert.ok(loss >= 8 && loss <= 12, String(loss));
  assert.ok(8 * CONFIG.corridor / CONFIG.speed + loss < CONFIG.timeLimit);
});

test('20言語すべてに同じ項目と差し込みがある', () => {
  assert.equal(LANGS.length, 20);
  const vars = s => (s.match(/\{\w\}/g) || []).sort().join();
  for (const [code] of LANGS) KEYS.forEach(k => {
    assert.ok(TABLE[code][k], `${code}.${k}`);
    assert.equal(vars(TABLE[code][k]), vars(TABLE.ja[k]), `${code}.${k}`);
  });
});

test('自分の路線は、その板に書かれたことだけで見分けられる', every(st => {
  const look = (m, r) => (r.kind !== 'line' ? null : m.show === 'platform' ? r.platforms.join() : m.show === 'building' ? 'b' + r.building : r.line + ':' + r.platforms.join());
  for (const e of st.edges) for (const at of [e.a, e.b]) {
    if (st.nodes[at].type !== 'junction') continue;
    const m = signModel(st, e, at), col = m.cols.find(c => c.rows.some(r => r.goal)); if (!col) continue;
    const g = col.rows.find(r => r.goal); assert.ok(g.platforms.includes(st.goal.platform));
    for (const c of m.cols) if (c !== col && !c.shut) for (const r of c.rows) assert.notEqual(look(m, r), look(m, g), at);
  }
}));

test('駅の種類ごとの特徴がある', every(st => {
  const N = Object.values(st.nodes), lines = new Set(N.map(n => n.line).filter(Boolean)).size;
  if (st.type.id === 'first') assert.ok(lines <= 3);
  if (st.type.id === 'five') assert.ok(lines <= 5);
  if (st.type.id === 'works') assert.equal(N.filter(n => n.shut !== undefined).length, 4);
  if (st.type.id === 'mall') assert.equal(N.filter(n => n.show === 'building').length, 3);
  if (st.type.id === 'slant') assert.ok(st.edges.some(e => e.dir % 2));
  assert.equal(st.nodes.G.links[0].ya - st.nodes.G.links[0].yb, 7); // 最後は必ず下り階段
}));

test('道どうしは90度以上離れている', every(st => {
  for (const n of Object.values(st.nodes)) { if (n.type !== 'junction') continue;
    const d = n.links.map(e => (e.a === n.id ? e.dir : (e.dir + 4) % 8)).sort((a, b) => a - b);
    d.forEach((x, i) => assert.ok(((d[(i + 1) % d.length] - x + 8) % 8) >= 2)); }
}));

test('通行人：横に必ず空きがあり、よけるだけの間がある', every(st => {
  let n = 0;
  for (const e of st.edges) {
    const rows = [...new Set(e.walkers.map(w => w.s))].sort((a, b) => a - b); n += e.walkers.length;
    rows.forEach((s, i) => {
      const lanes = e.walkers.filter(w => w.s === s).map(w => w.lane); assert.ok(new Set(lanes).size === lanes.length && lanes.length <= 2, `e${e.id}`);
      if (i) assert.ok(s - rows[i - 1] >= 10, `e${e.id} 間 ${s - rows[i - 1]}`);
      for (const w of e.walkers) for (const t of [0, 5, 60]) { const p = walkerAt(w, t); assert.ok(p >= 9 && p <= e.len - 11); assert.ok(e.ya === e.yb || Math.abs(p - e.len / 2) >= 8 - 1e-9, `階段の上 ${p}`); }
    });
  }
  assert.ok(n >= 8, `${n}人`);
}));

test('今日の駅：日付だけで決まり、毎日ちがい、種類は5日で一回りする', () => {
  const seen = new Set(), shape = st => JSON.stringify([st.goal, st.edges.map(e => [e.a, e.b, e.dir, e.len])]);
  for (let i = 0, k = '2026-12-25'; i < 800; i++, k = shift(k, 1)) {
    const { type, seed } = stationOf(k), a = shape(buildStation(type, seed));
    assert.equal(a, shape(buildStation(type, seed))); assert.ok(!seen.has(a), k); seen.add(a);
    assert.equal(stationOf(shift(k, 1)).type, (type + 1) % TYPES.length);
  }
});
test('今日の駅：連続日数と、次の駅までの時間', () => {
  const d = { '2026-12-30': 1, '2026-12-31': 1, '2027-01-01': 1, '2026-12-28': 1 };
  assert.equal(streak(d, '2027-01-01'), 3); assert.equal(streak(d, '2027-01-02'), 3); assert.equal(streak(d, '2027-01-03'), 0); assert.equal(streak({}, '2027-01-01'), 0);
  assert.equal(shift('2028-02-28', 1), '2028-02-29'); assert.equal(dayKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05');
  assert.equal(untilNext(new Date(2026, 11, 31, 18, 55)), '5:05'); assert.equal(untilNext(new Date(2026, 11, 31, 23, 59, 59)), '0:01');
});

test('音とBGMを全部つくれる', async () => {
  const names = [], node = () => ({ gain: { value: 0 }, connect: n => n }), errors = [], was = console.error;
  globalThis.document ??= { addEventListener() {}, hidden: false }; globalThis.window ??= globalThis;
  window.AudioContext = class { destination = {}; state = 'running'; createGain() { return node(); } createBuffer(c, n, sr) { const d = new Float32Array(n); names.push(d); return { getChannelData: () => d }; } };
  console.error = (...a) => errors.push(a.join(' '));
  let last = 0; const { loadAudio } = await import('../js/audio.js'); await loadAudio(p => { last = p; }); console.error = was;
  assert.deepEqual(errors, []); assert.equal(last, 1); assert.ok(names.length >= 18, `${names.length}個`);
  for (const d of names) { assert.ok(d.every(Number.isFinite)); assert.ok(d.some(x => Math.abs(x) > .02), '無音'); }
});
