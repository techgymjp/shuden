import test from 'node:test';
import assert from 'node:assert/strict';
import { buildStation, choices, signModel, correctKey, other, reachable, floorY } from '../js/station.js';
import { CONFIG } from '../js/config.js';
import { LANGS, KEYS, TABLE } from '../js/i18n.js';
const st = buildStation();

test('分かれ道は7回', () => assert.equal(Object.values(st.nodes).filter(n => n.type === 'junction').length, 7));

test('案内板どおりに進むと、どこからでも必ずホームに着く', () => {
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
});

test('案内板はうそをつかない', () => {
  for (const e of st.edges) for (const at of [e.a, e.b]) {
    if (st.nodes[at].type !== 'junction') continue;
    const ch = choices(st, e, at);
    for (const c of signModel(st, e, at).cols) {
      const real = reachable(st, ch[c.key].edge, at);
      assert.ok(c.rows.length >= 1 && c.rows.length <= CONFIG.signRows);
      assert.equal(c.rows.some(r => r.goal), real.some(n => n.type === 'goal'));
      for (const r of c.rows) {
        if (r.kind === 'exit') assert.ok(real.some(n => n.exit === r.n));
        if (r.kind === 'line') for (const p of r.platforms) assert.ok(real.some(n => n.line === r.line && n.platform === p));
      }
    }
  }
});

test('同じ高さの通路は重ならない', () => {
  const box = e => { const a = st.nodes[e.a], b = st.nodes[e.b], w = 3.3;
    return [Math.min(a.x, b.x) - w, Math.max(a.x, b.x) + w, Math.min(a.z, b.z) - w, Math.max(a.z, b.z) + w, Math.min(a.y, b.y), Math.max(a.y, b.y) + 5.8]; };
  for (const e of st.edges) for (const f of st.edges) {
    if (e.id >= f.id || [e.a, e.b].some(n => n === f.a || n === f.b)) continue;
    const p = box(e), q = box(f);
    assert.ok(!(p[0] < q[1] && q[0] < p[1] && p[2] < q[3] && q[2] < p[3] && p[4] < q[5] && q[4] < p[5]), `${e.a}-${e.b} / ${f.a}-${f.b}`);
  }
});

test('床の高さは両端で一致', () => { for (const e of st.edges) { assert.equal(floorY(e, 0), e.ya); assert.equal(floorY(e, e.len), e.yb); } });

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
