import * as THREE from '../lib/three.module.min.js';
import { CONFIG } from './config.js';
import { buildStation, choices, correctKey, other, heading, floorY, DIRS, shortestPath, TYPES, applyLook } from './station.js';
import { LANGS, t, setLang, detectLang, isRTL, getLang } from './i18n.js';
import { loadAudio, unlock, setMuted, play, loop, loopVolume, stopLoop } from './audio.js';
import { badge, drawSign, tower } from './sign.js';
import { drawMap, lengthOf } from './map.js';
import { buildWorld, buildStreet, yawOf } from './world.js';
import { buildRunner } from './people.js';

const $ = s => document.querySelector(s);
const mobile = matchMedia('(hover: none) and (pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem('shuden.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('shuden.' + k, v); } catch { /* 保存できなくても遊べる */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const opts = { sound: store.get('sound') !== '0', shake: store.get('shake') ? store.get('shake') === '1' : !calm };
const TAXI = [5980, 5420, 6420, 7180, 8640, 9300, 10260, 11840, 7760, 12500]; // [間に合わなかったとき, 1番出口, 2番出口, …]
const TURN_R = 2.5, END_GAP = 6;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const show = id => { for (const s of document.querySelectorAll('.screen')) { s.hidden = s.id !== id; s.scrollTop = 0; } };

let renderer, camera, st, world, runner, street, scene, G = { state: 'loading' }, last = 0, raf = 0, mapRaf = 0, fresh = false, kind = 0; // kind=駅の種類(0〜4)
const TEST = CONFIG.station ? clamp0(CONFIG.station - 1) : -1;
function clamp0(v) { return Math.min(TYPES.length - 1, Math.max(0, Math.round(v))); }
/** いま選べる駅の数 */
const opened = () => TEST >= 0 ? TYPES.length : clamp0((Number(store.get('open')) || 1) - 1) + 1;

// ---------------------------------------------------------------- 起動
async function boot() {
  const bar = $('.bar i'), prog = p => { bar.style.width = p * 100 + '%'; };
  setLang(detectLang(store.get('lang')));
  setMuted(!opts.sound);
  try {
    renderer = new THREE.WebGLRenderer({ canvas: $('#view'), antialias: !mobile, powerPreference: 'high-performance', stencil: false });
  } catch { $('#loading').textContent = 'WebGL is not available.'; $('#loading').style.color = '#fff'; return; }
  prog(.1);
  await loadAudio(p => prog(.1 + p * .6)); // 音が全部そろうまでタイトルを出さない
  camera = new THREE.PerspectiveCamera(70, 1, .1, 120); camera.rotation.order = 'YXZ';
  street = buildStreet(); runner = buildRunner(mobile); renderer.initTexture(street.tex); resize(); renderer.render(street.scene, camera);
  prog(.8); await new Promise(r => setTimeout(r));
  newStation(Math.max(0, TEST)); prog(1);
  setupUI(); applyLang(); toTitle();
}
/** 新しい駅を作り、走っている途中で引っかからないように絵と形を先に送っておく */
function newStation(type) {
  runner.root.removeFromParent(); world?.dispose();
  kind = type; st = buildStation(type); applyLook(st); world = buildWorld(st, mobile); fresh = true;
  for (const x of world.textures) renderer.initTexture(x);
  for (const k in world.chunks) { world.chunks[k].visible = true; world.chunks[k].traverse(o => { o.frustumCulled = false; }); }
  world.scene.add(runner.root); renderer.render(world.scene, camera);
  world.scene.traverse(o => { o.frustumCulled = true; });
}
let dpr = mobile ? Math.min(devicePixelRatio, CONFIG.mobilePixelRatio) : Math.min(devicePixelRatio, 2);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 66 : 58; camera.updateProjectionMatrix();
}
const draw = () => renderer.render(scene, camera);

// ---------------------------------------------------------------- 画面まわり
function applyLang() {
  document.documentElement.lang = getLang(); document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
  document.title = t('title');
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t, { s: CONFIG.timeLimit });
  // スマホでは指の操作だけ、PCではキーだけを載せる
  const ico = d => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
  $('#keys').className = mobile ? '' : 'pc';
  $('#keys').innerHTML = (mobile ? [
    [ico('M5 24h38M14 14L5 24l9 10M34 14l9 10-9 10') + `<dt>${t('gLR')}</dt>`, 'aTurn'],
    [ico('M24 5v38M14 14L24 5l10 9M14 34l10 9 10-9') + `<dt>${t('gUD')}</dt>`, 'aStraight'],
    [ico('M24 16a8 8 0 100 16 8 8 0 000-16zM24 5a19 19 0 100 38 19 19 0 000-38z') + `<dt>${t('gHold')}</dt>`, 'aHold'],
  ] : [['<dt><kbd>←</kbd><kbd>→</kbd></dt>', 'aTurn'], ['<dt><kbd>↑</kbd><kbd>↓</kbd></dt>', 'aStraight'], ['<dt><kbd>Space</kbd></dt>', 'aHold']])
    .map(([a, k]) => `<div>${a}<dd>${t(k)}</dd></div>`).join('');
}
function setupUI() {
  for (const [c, n] of LANGS) $('#lang').add(new Option(n, c));
  $('#lang').value = getLang();
  $('#lang').onchange = e => { store.set('lang', setLang(e.target.value)); applyLang(); world.redraw(); draw(); };
  const click = (id, fn) => { $(id).onclick = () => { unlock(); play('pick', .6); fn(); }; };
  click('#start', () => (opened() > 1 ? pickScreen() : begin(0))); click('#again', () => begin(kind)); click('#next', () => begin((kind + 1) % TYPES.length)); click('#pickBack', () => show('title')); click('#howBtn', () => show('howto')); click('#howBack', () => show('title')); click('#toTitle', toTitle);
  $('#share').onclick = share;
  $('#sound').checked = opts.sound; $('#shake').checked = opts.shake;
  $('#sound').onchange = e => { opts.sound = e.target.checked; setMuted(!opts.sound); unlock(); play('pick', .6); store.set('sound', +opts.sound); };
  $('#shake').onchange = e => { opts.shake = e.target.checked; store.set('shake', +opts.shake); };
  addEventListener('resize', () => { resize(); if (scene) draw(); });
  addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('pointerup', unlock);
  setupInput();
}
function toTitle() {
  cancelAnimationFrame(mapRaf);
  G = { state: 'title' }; scene = world.scene; scene.add(runner.root); world.show(st.edges[0]); world.setDoors(1);
  $('#hud').hidden = true; show('title');
  runner.root.position.set(.25, 0, -24); runner.root.rotation.y = 0; runner.pose(1.1, 1);
  camera.position.set(-1.25, 1.25, -20.4); camera.rotation.set(.13, -.2, 0); camera.fov = innerWidth < innerHeight ? 66 : 58; camera.updateProjectionMatrix();
  st.edges[0].signs.J1.mesh.material.opacity = 1; world.updatePeople(0, 1, 0, -24); world.clearView(camera.position); draw();
  stopLoop('hum'); stopLoop('bell');
}
let shareText = '', shareFile = null;
async function share() {
  unlock();
  const url = location.origin + location.pathname;
  if (navigator.share && mobile) { try {
    const pic = { files: [shareFile], text: `${shareText}\n${url}` };
    await navigator.share(shareFile && navigator.canShare?.(pic) ? pic : { title: t('title'), text: shareText, url });
  } catch { /* 取り消し */ } return; }
  const s = `${shareText}\n${url}`;
  try { await navigator.clipboard.writeText(s); } catch {
    const a = document.createElement('textarea'); a.value = s; document.body.append(a); a.select(); document.execCommand('copy'); a.remove();
  }
  const b = $('#share span'); b.textContent = t('copied'); setTimeout(() => { b.textContent = t('share'); }, 1600);
}

// ---------------------------------------------------------------- 操作
function setupInput() {
  const cv = $('#view'); let p = null;
  cv.addEventListener('pointerdown', e => {
    if (G.state === 'brief') { go(); return; }
    p = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false }; G.press = 0;
    try { cv.setPointerCapture(e.pointerId); } catch { /* 古い端末 */ }
  });
  cv.addEventListener('pointermove', e => {
    if (!p || p.used || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < CONFIG.swipePixels) return;
    p.used = true; G.press = null;
    choose(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy < 0 ? 'U' : 'D');
  });
  const end = e => { if (p && e.pointerId === p.id) { p = null; G.press = null; } };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  $('#brief').addEventListener('pointerdown', () => { if (G.state === 'brief') go(); });
  addEventListener('blur', () => { p = null; G.press = null; });
  addEventListener('keydown', e => {
    if (!['brief', 'run', 'uturn'].includes(G.state)) return;
    const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', a: 'L', d: 'R', w: 'U', s: 'D' }[e.key];
    if (k) { e.preventDefault(); if (!e.repeat) choose(k); }
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) { if (G.state === 'brief') go(); else G.press = CONFIG.holdDelay; } }
  });
  addEventListener('keyup', e => { if (e.key === ' ') G.press = null; });
}
function choose(k) {
  if (!['run', 'uturn'].includes(G.state) || G.turn || G.locked) return;
  // 引き返している途中は、次に着く分かれ道の道を選ぶ
  const e = G.e, at = G.state === 'uturn' ? G.from : other(e, G.from);
  if (st.nodes[at].type !== 'junction') return;
  const ch = choices(st, e, at), key = k === 'U' || k === 'D' ? 'F' : k;
  if (!ch[key] || (k === 'D' && ch.F.stairs >= 0)) return;
  G.key = key; play('pick', .5); showPick(ch[key]);
}
function showPick(way) {
  const el = $('#pick'); el.classList.toggle('on', !!way);
  if (way) el.firstElementChild.setAttribute('transform', `rotate(${way.a ? way.a * 45 : way.stairs < 0 ? 180 : 0})`);
}

// ---------------------------------------------------------------- 1回の流れ
/** 駅を選ぶ画面。1つ抜けるたびに次が開く */
function pickScreen() {
  const n = opened();
  $('#stations').innerHTML = TYPES.map((T, i) => {
    const b = Number(store.get('best' + i)) || 0;
    return `<button data-i="${i}" ${i < n ? '' : 'disabled'}><i style="background:${T.tile}">${i + 1}</i><span>${t('n' + (i + 1))}</span><b dir="ltr">${b ? b.toFixed(1) : ''}</b>${i < n ? '' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3"/></svg>'}</button>`;
  }).join('');
  for (const b of $('#stations').children) b.onclick = () => { unlock(); play('pick', .6); begin(Number(b.dataset.i)); };
  show('stationsPage');
}
async function begin(type) {
  document.activeElement?.blur(); cancelAnimationFrame(raf); cancelAnimationFrame(mapRaf); G = { state: 'wait' };
  if (!fresh || type !== kind) { $('#shade').classList.add('on'); show(''); await new Promise(r => setTimeout(r, 240)); newStation(type); }
  fresh = false; const goal = st.goal;
  for (const id of ['#goalBadge', '#briefBadge']) { const cv = $(id), w = cv.width, c = cv.getContext('2d'); c.clearRect(0, 0, w, w); badge(c, goal.line, w / 2, w / 2, w * .4); }
  $('#goalNum').textContent = goal.platform;
  $('#briefName').textContent = t('n' + (kind + 1)); $('#briefTip').textContent = t('t' + (kind + 1));
  $('#briefTower').hidden = !goal.building;
  if (goal.building) { const cv = $('#briefTower canvas'); cv.getContext('2d').clearRect(0, 0, 96, 96); tower(cv.getContext('2d'), goal.building, 48, 48, 44, '#fff', '#1450d2'); $('#briefTower span').textContent = t('b' + goal.building); }
  scene = world.scene; scene.add(runner.root); world.setDoors(1); world.moveTrain(0);
  G = { state: 'brief', t: 0, time: CONFIG.timeLimit, e: st.edges[0], from: 'S', s: 6, v: 0, key: null, press: null, miss: null, phase: 0, back: 4.2, camY: 0, clockTxt: '', trail: [] };
  G.trail.push(posOn(G.e, 'S', G.s));
  G.yaw = G.camYaw = yawOf(G.e.dir); world.show(G.e);
  $('#briefGoal').textContent = t('goal', { l: goal.line, p: goal.platform }); $('#briefTime').textContent = t('limit', { s: CONFIG.timeLimit });
  $('#hud').hidden = true; $('#toast').classList.remove('on'); $('#shade').classList.remove('on'); showPick(null); show('brief');
  loop('hum', .35); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
}
function go() { G.state = 'run'; G.t = 0; show(''); $('#hud').hidden = false; play('go', .8); }

const posOn = (e, from, s) => {
  const a = st.nodes[from], [dx, dz] = DIRS[heading(e, from)];
  return [a.x + dx * s, floorY(e, from === e.a ? s : e.len - s), a.z + dz * s];
};
function lockTurn() { // 分かれ道に入った。もう選び直せない
  const at = other(G.e, G.from), ch = choices(st, G.e, at), key = ch[G.key] ? G.key : 'F', model = G.e.signs[at].model, right = correctKey(model);
  if (right && key !== right) G.miss = model; else if (key === right) G.miss = null;
  G.locked = { key, next: ch[key].edge, at };
  if (key !== 'F') { G.turn = { u: 0, a: ch[key].a }; play('turn', .6); }
}
function enter(next, at, s) {
  G.trail.push(next === G.e ? posOn(G.e, G.from, G.s) : posOn(next, at, 0)); // 足あと
  G.e = next; G.from = at; G.s = s; G.turn = G.locked = null; G.key = null; showPick(null); world.show(next); }

function run(dt) {
  const len = G.e.len, at = other(G.e, G.from), node = st.nodes[at], junction = node.type === 'junction';
  if (G.press !== null) G.press += dt;
  const holding = G.press !== null && G.press >= CONFIG.holdDelay && !G.turn;
  let stop = holding;
  if (junction && !G.locked && !G.key && G.s >= len - CONFIG.waitDistance && !choices(st, G.e, at).F) stop = true;
  G.stopped = stop;
  G.v += ((stop ? 0 : CONFIG.speed) - G.v) * Math.min(1, dt * (stop ? 14 : 9));
  const step = G.v * dt;
  if (G.turn) {
    G.turn.u += step / (TURN_R * (2 - .19 * Math.abs(G.turn.a)));
    if (G.turn.u >= 1) enter(G.locked.next, G.locked.at, TURN_R);
  } else {
    G.s += step;
    if (junction && !G.locked && G.s >= len - TURN_R) lockTurn();
    if (G.locked?.key === 'F' && G.s >= len) enter(G.locked.next, G.locked.at, G.s - len);
  }
  if (junction || G.turn) return;
  if (node.type === 'goal') { if (G.s > len - .4) { G.state = 'win'; G.t = 0; } }
  else if (node.type === 'exit') {
    if (G.s > len - 6 && !G.exitDrawn) { G.exitDrawn = true; street.setExit(node.exit); }
    if (G.s > len - 1.2) { G.state = 'street'; G.t = 0; G.exit = node.exit; $('#shade').classList.add('on'); $('#hud').hidden = true; showPick(null); }
  } else if (G.s > len - END_GAP) { G.state = 'uturn'; G.t = 0; G.turned = false; G.yaw0 = G.yaw; play('wrong', .7); toastMiss(); }
}
function toastMiss(head = t('dead')) {
  const el = $('#toast'); el.children[0].textContent = head; el.children[1].textContent = G.miss ? t('missed') : '';
  el.classList.toggle('plain', !G.miss); if (G.miss) drawSign(el.children[2], G.miss, true);
  el.classList.add('on');
}
function uturn(dt) {
  G.v *= Math.exp(-dt * 12); G.s += G.v * dt;
  const k = clamp((G.t - .35) / .55, 0, 1);
  G.yaw = G.yaw0 + Math.PI * k * k * (3 - 2 * k);
  if (G.t < CONFIG.turnBackPause) return;
  const e = G.e, key = G.key; enter(e, other(e, G.from), e.len - G.s); G.yaw = yawOf(heading(e, G.from));
  G.state = 'run'; $('#toast').classList.remove('on');
  if (key) { G.key = key; showPick(choices(st, e, other(e, G.from))[key]); }
}

let slow = 0, frames = 0;
function frame(now) {
  raf = requestAnimationFrame(frame);
  const real = (now - last) / 1000, dt = Math.min(.1, real); last = now;
  // 重い端末では、描画の細かさを自動で下げる
  if (real < .3) { slow += real; if (++frames === 45) { if (slow / 45 > .022 && dpr > .8) { dpr = Math.max(.8, dpr * .85); resize(); } slow = frames = 0; } }
  G.t += dt; G.clock = (G.clock || 0) + dt;
  if (G.state === 'brief' && G.t > 4.5) go();
  if (G.state === 'run' || G.state === 'uturn') {
    G.time -= dt;
    if (G.state === 'run') run(dt); else uturn(dt);
    if (G.time <= 0 && (G.state === 'run' || G.state === 'uturn')) { G.time = 0; G.state = 'late'; G.t = 0; stopLoop('bell'); play('door', .7); play('leave', .9); $('#toast').classList.remove('on'); showPick(null); }
    hud(dt);
  }
  if (G.state === 'late') { G.v *= Math.exp(-dt * 8); if (!G.turn && G.s < G.e.len - 4) G.s += G.v * dt; 
    if (last10()) { world.setDoors(Math.max(0, G.shutTo - G.t * 3)); world.moveTrain(Math.max(0, G.t - .5) ** 2 * 3.2); } // 目の前で終電が出ていく
    if (G.t > (last10() ? 2.8 : 1.3)) return finish('late');
  }
  if (G.state === 'win') {
    G.s = Math.min(G.e.len + 1.5, G.s + CONFIG.speed * .8 * dt);
    if (G.t > .35 && !G.shut) { G.shut = true; stopLoop('bell'); play('door', .9); G.v = 0; }
    world.setDoors(Math.min(G.shutTo, 1 - clamp((G.t - .35) / .3, 0, 1))); if (G.t > 1.4) return finish('win');
  }
  if (G.state === 'street') { if (!streetStep()) return; } else pose(dt);
  draw();
}
/** ホームへ下りる最後の通路にいるか */
const last10 = () => !G.turn && other(G.e, G.from) === 'G';
function bell() { // 発車ベル。残りわずかになると遠くで、最後の階段では大きく鳴る
  const near = last10();
  if (near || G.time < CONFIG.bellTime) { if (!G.bell) { G.bell = true; loop('bell', 0); } loopVolume('bell', near ? .3 + .4 * clamp(G.s / G.e.len, 0, 1) : .1); }
  else if (G.bell) { G.bell = false; stopLoop('bell'); }
  G.shutTo = clamp(.4 + G.time * .3, .4, 1); if (near) world.setDoors(G.shutTo); // 残り2秒を切ると、ドアが閉まりかける
}
function hud(dt) {
  bell(); const n = Math.ceil(G.time); if (n <= 10 && n !== G.tick) { G.tick = n; play('tick', .5, n < 4 ? 1.3 : 1); }
  const s = Math.max(0, G.time).toFixed(1);
  if (s !== G.clockTxt) { $('#clock').textContent = G.clockTxt = s; $('#clock').classList.toggle('low', G.time < 10); }
  if (G.time < 25) { G.breath = (G.breath || 0) - dt; if (G.breath < 0) { G.breath = .42 + G.time * .022; play('breath', clamp((28 - G.time) / 40, .1, .6), 1.25 - G.time * .01); } }
}
function pose(dt) {
  let x, y, z;
  if (G.turn) {
    const u = Math.min(1, G.turn.u), n = st.nodes[G.locked.at], h0 = DIRS[heading(G.e, G.from)], h1 = DIRS[heading(G.locked.next, G.locked.at)], a = (1 - u) ** 2 * TURN_R, b = u * u * TURN_R;
    x = n.x - h0[0] * a + h1[0] * b; z = n.z - h0[1] * a + h1[1] * b; y = n.y;
    const y0 = yawOf(heading(G.e, G.from)); G.yaw = y0 - G.turn.a * Math.PI / 4 * u;
  } else {
    [x, y, z] = posOn(G.e, G.from, G.s);
    if (G.state === 'run') G.yaw = yawOf(heading(G.e, G.from));
  }
  const moving = G.state === 'win' ? (G.s < G.e.len + 1.4 ? 1 : 0) : clamp(G.v / CONFIG.speed, 0, 1), before = Math.floor(G.phase / Math.PI);
  G.phase += dt * Math.PI * CONFIG.speed / 1.9 * moving;
  if (Math.floor(G.phase / Math.PI) !== before && moving > .3) play(G.e.ya !== G.e.yb && Math.abs(G.s - G.e.len / 2) < 7 ? 'stair' : 'step', .55, .93 + Math.random() * .14);
  runner.root.position.set(x, y, z); runner.root.rotation.y = G.yaw; runner.pose(G.phase, moving);
  // カメラ：背中を追う。止まっているときは、板が画面に入るまで後ろへ引く
  const at = other(G.e, G.from), sg = st.nodes[at].type === 'junction' ? G.e.len - G.s - 3.3 : 99;
  let back = 4.2; if (G.stopped && sg > 0) back = clamp(10.5 - sg, 4.2, 9); if (G.state === 'uturn') back = 2.5; if (G.state === 'win') back = 7.5 + G.s - G.e.len;
  G.back += (back - G.back) * Math.min(1, dt * 6);
  const wide = (innerWidth < innerHeight ? 66 : 58) + (opts.shake && last10() && G.state === 'run' ? 7 : 0); // 最後の階段は少しだけ視野を広げて速く見せる
  if (Math.abs(camera.fov - wide) > .05) { camera.fov += (wide - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  let d = (G.yaw - G.camYaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  G.camYaw += d * (1 - Math.exp(-dt * 9)); G.camY += (y - G.camY) * (1 - Math.exp(-dt * 7));
  const bob = opts.shake ? Math.abs(Math.sin(G.phase)) * CONFIG.shake * moving : 0;
  camera.position.set(x + Math.sin(G.camYaw) * G.back, G.camY + 2.6 + bob, z + Math.cos(G.camYaw) * G.back);
  camera.rotation.set(clamp((y - G.camY) * .12, -.14, .1), G.camYaw, 0);
  world.clearView(camera.position);
  const s = G.e.signs?.[at]; // 遠い板は無地で、近づくと読める
  if (s) s.mesh.material.opacity = clamp((CONFIG.signFadeFar - (G.e.len - G.s - 3.3)) / (CONFIG.signFadeFar - CONFIG.signFadeNear), 0, 1);
  world.updatePeople(dt, G.clock, x, z);
}
function streetStep() {
  const T = G.t;
  if (T < .28) return true;
  if (scene !== street.scene) {
    scene = street.scene; scene.add(runner.root); $('#shade').classList.remove('on'); stopLoop('hum'); stopLoop('bell'); play('shutter', .9);
    camera.position.set(-.9, 2.1, 10.8); camera.rotation.set(.13, -.06, 0);
  }
  runner.root.position.set(0, .03, 2.6 + Math.min(1, (T - .28) * 1.6) * 1.6); runner.root.rotation.y = 0; runner.pose(T < .9 ? T * 11 : 0, T < .9 ? .7 : 0);
  street.setShutter(clamp((T - .5) / 1.35, 0, 1));
  if (T > 1.9 && G.miss && !G.told) { G.told = true; toastMiss(t('out', { n: G.exit })); }
  if (T > (G.miss ? 4 : 2.7)) { $('#toast').classList.remove('on'); draw(); finish('exit'); return false; }
  return true;
}
function finish(how) {
  draw(); cancelAnimationFrame(raf); G.state = 'result'; stopLoop('hum'); stopLoop('bell'); $('#hud').hidden = true; showPick(null);
  const sec = G.time.toFixed(1); let head, main, best = '';
  if (how === 'win') {
    head = t('win'); if (TEST < 0) store.set('open', Math.max(opened(), Math.min(TYPES.length, kind + 2))); main = t('left', { t: sec }); play('win', .9);
    const b = Math.max(G.time, Number(store.get('best' + kind)) || 0); store.set('best' + kind, b); best = kind === TYPES.length - 1 ? t('clear') : `${t('best')}: ${b.toFixed(1)}`;
  } else {
    head = how === 'exit' ? t('out', { n: G.exit }) : t('late'); main = t('taxi', { y: TAXI[how === 'exit' ? G.exit : 0].toLocaleString('en-US') }); play('lose', .8);
  }
  $('#rHead').textContent = head; $('#rMain').textContent = main; $('#rBest').textContent = best; $('#rName').textContent = t('n' + (kind + 1));
  const more = how === 'win' && kind < TYPES.length - 1; $('#next').hidden = !more; $('#again').classList.toggle('main', !more);
  shareText = `${t('title')} - ${t('n' + (kind + 1))}\n${head}\n${main}`;
  show('result'); showMap(how, head, main);
}
/** 上から見た地図に、最短の道と足あとを重ねる */
function showMap(how, head, main) {
  const trail = [...G.trail, G.turn ? posOn(G.locked.next, G.locked.at, 0) : posOn(G.e, G.from, Math.min(G.s, G.e.len))];
  const best = shortestPath(st).map(n => [n.x, n.y, n.z]); best[0] = trail[0];
  const m = p => `${Math.round(lengthOf(p))} m`, cv = $('#rMap'), data = { st, trail, best, kind: how };
  $('#rTrail').textContent = m(trail); $('#rShort').textContent = m(best);
  // シェア用の絵は先に作っておく（押した瞬間に渡さないと開かない端末がある）
  shareFile = null;
  const pic = document.createElement('canvas'); pic.width = pic.height = 1080; const c = pic.getContext('2d'), map = document.createElement('canvas');
  drawMap(map, data, 1);
  c.fillStyle = '#101c3d'; c.fillRect(0, 0, 1080, 1080); c.textAlign = 'center'; c.textBaseline = 'middle';
  const line = (s, y, size, color) => { c.font = `900 ${size}px system-ui,sans-serif`; const w = c.measureText(s).width; if (w > 980) c.font = `900 ${size * 980 / w}px system-ui,sans-serif`; c.fillStyle = color; c.fillText(s, 540, y); };
  line(`${t('title')} - ${t('n' + (kind + 1))}`, 80, 48, '#fff'); line(head, 176, 62, '#ffd400'); line(main, 256, 50, '#fff');
  const k = Math.min(1020 / map.width, 740 / map.height); c.drawImage(map, 540 - map.width * k / 2, 680 - map.height * k / 2, map.width * k, map.height * k);
  pic.toBlob(b => { if (b) try { shareFile = new File([b], 'last-train.png', { type: 'image/png' }); } catch { /* 絵なしで共有する */ } });
  if (calm) return drawMap(cv, data, 1);
  const t0 = performance.now(), dur = 1200 + trail.length * 130;
  const step = now => { const p = clamp((now - t0) / dur, 0, 1); drawMap(cv, data, p); if (p < 1) mapRaf = requestAnimationFrame(step); };
  cancelAnimationFrame(mapRaf); step(t0);
}
// 自動テスト用に状態だけを見せる
window.shuden = { get state() { return { ...G }; }, get station() { return st; }, get info() { return { ...renderer.info.render, dpr }; } };
boot();
