import * as THREE from '../lib/three.module.min.js';
import { CONFIG, custom } from './config.js';
import { buildStation, choices, correctKey, other, heading, floorY, DIRS, shortestPath, TYPES, applyLook, walkerAt } from './station.js';
import { LANGS, t, setLang, detectLang, isRTL, getLang } from './i18n.js';
import { Ads } from './ads.js';
import { loadAudio, hold, unlock, setMuted, play, loop, loopVolume, stopLoop, music } from './audio.js';
import { badge, drawSign, tower } from './sign.js';
import { drawMap, lengthOf } from './map.js';
import { buildWorld, buildStreet, setShine, yawOf } from './world.js';
import { buildRunner } from './people.js';
import { dayKey, shift, stationOf, streak, untilNext } from './daily.js';

// Androidアプリ（Capacitor）の中で動いているとき
const APP = !!window.Capacitor?.isNativePlatform?.(), plugin = n => (APP ? window.Capacitor.Plugins?.[n] : null);
const $ = s => document.querySelector(s);
const mobile = matchMedia('(hover: none) and (pointer: coarse)').matches;
const store = { get(k) { try { return localStorage.getItem('shuden.' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('shuden.' + k, v); } catch { /* 保存できなくても遊べる */ } } };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const opts = { sound: store.get('sound') !== '0', shake: store.get('shake') ? store.get('shake') === '1' : true, calm: store.get('calm') ? store.get('calm') === '1' : calm, light: store.get('light') === '1' };
const shaky = () => opts.shake && !opts.calm;
const json = k => { try { return JSON.parse(store.get(k)) || {}; } catch { return {}; } };
const TAXI = [5980, 5420, 6420, 7180, 8640, 9300, 10260, 11840, 7760, 12500]; // [間に合わなかったとき, 1番出口, 2番出口, …]
const TURN_R = 2.5, END_GAP = 6;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const BANNER = ['title', 'howto', 'paused', 'result']; // 広告のバナーを出す画面
const show = id => { for (const s of document.querySelectorAll('.screen')) { s.hidden = s.id !== id; s.scrollTop = 0; } Ads.setBanner(BANNER.includes(id)); };
const hudOn = on => { $('#hud').hidden = !on; $('#dash').hidden = !on; };
let busy = false;
/** 全画面広告（アプリだけ）を見せてから次へ進む */
async function withAd(fn) {
  if (busy) return;
  busy = true; try { await Ads.showInterstitial(); } finally { busy = false; }
  fn();
}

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
  newStation(Math.max(0, TEST)); setLevel(level); store.set('level', level); prog(1);
  setupUI(); applyLang(); toTitle();
}
/** 新しい駅を作り、走っている途中で引っかからないように絵と形を先に送っておく */
function newStation(type, seed) {
  runner.root.removeFromParent(); world?.dispose();
  kind = type; st = buildStation(type, seed); applyLook(st); world = buildWorld(st, mobile); fresh = true;
  for (const x of world.textures) renderer.initTexture(x);
  for (const k in world.chunks) { world.chunks[k].visible = true; world.chunks[k].traverse(o => { o.frustumCulled = false; }); }
  world.scene.add(runner.root); renderer.render(world.scene, camera);
  world.scene.traverse(o => { o.frustumCulled = true; }); world.showPeople(!light());
}
// 重い端末では、上から順に1段ずつ軽くする。light=通行人と映り込みをなくす
const TOP = Math.min(devicePixelRatio, mobile ? CONFIG.mobilePixelRatio : 2);
const LEVELS = [{ dpr: TOP }, { dpr: 1 }, { dpr: 1, light: true }, { dpr: .8, light: true }, { dpr: .6, light: true }].filter((l, i) => i !== 1 || TOP > 1);
let level = clamp((Number(store.get('level')) || (navigator.deviceMemory <= 2 ? 3 : 0)) - 1, 0, LEVELS.length - 1); // 次に開いたときは1段だけ戻して試す
let dpr = TOP;
const light = () => opts.light || !!LEVELS[level].light;
function setLevel(n) {
  level = n; dpr = Math.min(TOP, LEVELS[n].dpr, opts.light ? 1 : 9); resize();
  setShine(!light()); world.showPeople(!light()); street.setLight(light()); $('#lens').hidden = light();
}
let slow = 0, frames = 0, base = null, settled = false;
/** 45コマごとに速さを見る。軽くしても速くならない端末（省電力で30コマに抑えている等）では、きれいなほうへ戻す */
function watchSpeed(real) {
  if (settled || real > .3) return;
  slow += real; if (++frames < 45) return;
  const avg = slow / 45; slow = frames = 0;
  if (avg <= .022) return;
  base ||= { avg, level };
  const tried = level > base.level && LEVELS[level].light;
  if (tried && avg > base.avg * .95 && avg < .036) { settled = true; setLevel(base.level); }
  else if (level < LEVELS.length - 1) setLevel(level + 1); else settled = true;
  store.set('level', level);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w < h ? 66 : 58; camera.updateProjectionMatrix();
}
const draw = () => renderer.render(scene, camera);

// ---------------------------------------------------------------- 画面まわり
function applyLang() {
  document.documentElement.lang = getLang(); document.documentElement.dir = isRTL() ? 'rtl' : 'ltr';
  document.title = t('title'); $('#dash').setAttribute('aria-label', t('gDash')); $('#privacy').href = `https://techgym.jp/privacy-policy${getLang() === 'ja' ? '' : '-en'}/`;
  for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t, { s: CONFIG.timeLimit });
  // スマホでは指の操作だけ、PCではキーだけを載せる
  const ico = d => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true"><path d="${d}"/></svg>`;
  $('#keys').className = mobile ? '' : 'pc';
  $('#keys').innerHTML = (mobile ? [
    [ico('M5 24h38M14 14L5 24l9 10M34 14l9 10-9 10') + `<dt>${t('gLR')}</dt>`, 'aTurn'],
    [ico('M24 5v38M14 14L24 5l10 9M14 34l10 9 10-9') + `<dt>${t('gUD')}</dt>`, 'aStraight'],
    [ico('M6 14v20M42 14v20M24 18a6 6 0 100 12 6 6 0 000-12z') + `<dt>${t('gTap')}</dt>`, 'aTap'],
    [ico('M27 5L11 27h11l-2 16 17-23H26z') + `<dt>${t('gDash')}</dt>`, 'aDash'],
    [ico('M24 16a8 8 0 100 16 8 8 0 000-16zM24 5a19 19 0 100 38 19 19 0 000-38z') + `<dt>${t('gHold')}</dt>`, 'aHold'],
  ] : [['<dt><kbd>←</kbd><kbd>→</kbd></dt>', 'aTurn'], ['<dt><kbd>↑</kbd><kbd>↓</kbd></dt>', 'aStraight'], ['<dt><kbd>A</kbd><kbd>D</kbd></dt>', 'aTap'], ['<dt><kbd>Shift</kbd></dt>', 'aDash'], ['<dt><kbd>Space</kbd></dt>', 'aHold']])
    .map(([a, k]) => `<div>${a}<dd>${t(k)}</dd></div>`).join('');
}
function setupUI() {
  for (const [c, n] of LANGS) $('#lang').add(new Option(n, c));
  $('#lang').value = getLang();
  $('#lang').onchange = e => { store.set('lang', setLang(e.target.value)); applyLang(); world.redraw(); draw(); };
  const click = (id, fn) => { $(id).onclick = () => { unlock(); play('pick', .6); fn(); }; };
  click('#start', () => (opened() > 1 ? pickScreen() : withAd(() => begin(0)))); click('#again', () => withAd(() => begin(kind))); click('#next', () => withAd(() => begin((kind + 1) % TYPES.length))); click('#pickBack', () => show('title')); click('#dailyBtn', dailyPage); click('#dBack', toTitle); click('#howBtn', () => show('howto')); click('#howBack', () => withAd(toTitle)); click('#toTitle', () => withAd(toTitle));
  click('#pauseBtn', pause); click('#resume', resume); click('#quit', () => withAd(() => { hold('pause', false); toTitle(); }));
  click('#adset', () => Ads.showPrivacyOptions()); Ads.initDone.then(() => { $('#adset').hidden = !Ads.privacyOptionsRequired; });
  $('#version').textContent = window.APP_VERSION || '';
  $('#share').onclick = share;
  $('#sound').checked = opts.sound; $('#shake').checked = opts.shake; $('#calm').checked = opts.calm; $('#light').checked = opts.light; $('#shake').disabled = opts.calm;
  $('#sound').onchange = e => { opts.sound = e.target.checked; setMuted(!opts.sound); unlock(); play('pick', .6); store.set('sound', +opts.sound); };
  $('#shake').onchange = e => { opts.shake = e.target.checked; store.set('shake', +opts.shake); };
  $('#calm').onchange = e => { opts.calm = e.target.checked; $('#shake').disabled = opts.calm; store.set('calm', +opts.calm); };
  $('#light').onchange = e => { opts.light = e.target.checked; store.set('light', +opts.light); setLevel(level); draw(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { saveRun(); pause(); } });
  addEventListener('pagehide', saveRun);
  addEventListener('resize', () => { resize(); if (scene) draw(); });
  addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('pointerup', unlock);
  setupInput();
}
function toTitle() {
  cancelAnimationFrame(mapRaf); applyLook(st); $('#dailyBtn svg').toggleAttribute('hidden', !json('days')[dayKey()]);
  G = { state: 'title' }; scene = world.scene; scene.add(runner.root); world.show(st.edges[0]); world.setDoors(1);
  hudOn(false); show('title');
  runner.root.position.set(.25, 0, -24); runner.root.rotation.y = 0; runner.pose(1.1, 1);
  camera.position.set(-1.25, 1.25, -20.4); camera.rotation.set(.13, -.2, 0); camera.fov = innerWidth < innerHeight ? 66 : 58; camera.updateProjectionMatrix();
  st.edges[0].signs.J1.mesh.material.opacity = 1; world.updatePeople(0, 1, 0, -24); world.updateWalkers(0, null, 0, 0, -24); world.clearView(camera.position); draw();
  stopLoop('hum'); stopLoop('bell'); music('calm');
}
let shareText = '', shareFile = null;
const base64 = f => new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result.split(',')[1]); r.onerror = () => done(''); r.readAsDataURL(f); });
async function share() {
  unlock(); const text = `${shareText}\n#techgym`; // どの言語にも同じハッシュタグを1つ
  const url = APP ? 'https://techgymjp.github.io/shuden/' : location.origin + location.pathname;
  if (APP) { try { // 絵を一時フォルダへ書き出してから、共有メニューに渡す
    const pic = shareFile && await plugin('Filesystem').writeFile({ path: 'last-train.png', data: await base64(shareFile), directory: 'CACHE' }).catch(() => null);
    await plugin('Share').share({ text: `${text}\n${url}`, ...(pic ? { files: [pic.uri] } : {}) });
  } catch { /* 取り消し */ } return; }
  if (navigator.share && mobile) { try {
    const pic = { files: [shareFile], text: `${text}\n${url}` };
    await navigator.share(shareFile && navigator.canShare?.(pic) ? pic : { title: t('title'), text, url });
  } catch { /* 取り消し */ } return; }
  const s = `${text}\n${url}`;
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
  cv.addEventListener('pointerup', e => { // 動かさずに短く触れたら、その側へよける
    if (p && e.pointerId === p.id && !p.used && G.press !== null && G.press < CONFIG.holdDelay) dodge(e.clientX < innerWidth / 2 ? -1 : 1);
    end(e);
  });
  const btn = $('#dash'), off = () => { G.dash = false; };
  btn.addEventListener('pointerdown', e => { G.dash = true; try { btn.setPointerCapture(e.pointerId); } catch { /* 古い端末 */ } });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) btn.addEventListener(n, off); cv.addEventListener('pointercancel', end);
  $('#brief').addEventListener('pointerdown', () => { if (G.state === 'brief') go(); });
  addEventListener('blur', () => { p = null; G.press = null; G.dash = false; });
  addEventListener('keydown', e => {
    if (!['brief', 'run', 'uturn'].includes(G.state)) return;
    const k = { ArrowLeft: 'L', ArrowRight: 'R', ArrowUp: 'U', ArrowDown: 'D', w: 'U', s: 'D' }[e.key], side = { a: -1, d: 1 }[e.key.toLowerCase()];
    if (side && !e.repeat) dodge(side);
    if (e.key === 'Shift') G.dash = true;
    if (k) { e.preventDefault(); if (!e.repeat) choose(k); }
    if (e.key === ' ') { e.preventDefault(); if (!e.repeat) { if (G.state === 'brief') go(); else G.press = CONFIG.holdDelay; } }
  });
  addEventListener('keyup', e => { if (e.key === ' ') G.press = null; if (e.key === 'Shift') G.dash = false; });
}
/** 1歩ぶん横へ動いて、通行人をよける */
function dodge(side) {
  if (G.state !== 'run' || G.turn) return;
  G.lane = clamp(G.lane + side, -1, 1); play('turn', .35); if (!store.get('dodged')) { store.set('dodged', 1); $('#toast').classList.remove('on'); }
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
  for (const b of $('#stations').children) b.onclick = () => { unlock(); play('pick', .6); withAd(() => begin(Number(b.dataset.i))); };
  show('stationsPage');
}
/** 今日の駅の入口。走り終えた日は、結果と次の駅までの時間を見せる */
function dailyPage() {
  const today = dayKey(), days = json('days'), rec = days[today], { type } = stationOf(today), n = streak(days, today), noon = k => new Date(k + 'T12:00');
  const fmt = (o, k) => new Intl.DateTimeFormat(getLang(), o).format(noon(k));
  $('#dDate').textContent = fmt({ month: 'long', day: 'numeric', weekday: 'long' }, today);
  $('#dName').textContent = t('n' + (type + 1)); $('#dName').style.background = '#101c3d';
  $('#week').innerHTML = [-6, -5, -4, -3, -2, -1, 0].map(i => { const k = shift(today, i), d = days[k];
    return `<li>${fmt({ weekday: 'narrow' }, k)}<i class="${d ? (d.h === 'win' ? 'win' : 'lose') : ''}">${d ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d.h === 'win' ? 'M5 12.5l5 5L19 7' : 'M6 6l12 12M18 6L6 18'}"/></svg>` : ''}</i></li>`; }).join('');
  $('#dStreak').textContent = n > 1 ? t('streak', { n }) : ''; $('#dMain').textContent = rec ? wording(rec).main : '';
  $('#dGo').hidden = !!rec && !rec.trail; // 時差で日付が戻ったとき、足あとはもう残っていない
  $('#dGo').textContent = t(rec ? 'trail' : 'start'); $('#dNote').textContent = rec ? t('wait', { t: untilNext().split(':').map((v, i) => new Intl.NumberFormat(getLang(), { style: 'unit', unit: i ? 'minute' : 'hour', unitDisplay: 'short' }).format(v)).join(' ') }) : t('once');
  $('#dGo').onclick = () => { unlock(); play('pick', .6); if (dayKey() !== today) return dailyPage(); // 開いたまま日付が変わった
    if (!rec) return withAd(() => begin(type, today));
    const { seed } = stationOf(today), s = buildStation(type, seed); applyLook(s); result({ ...rec, day: today, type }, s); };
  show('dailyPage');
}
/** 今日の駅を走っている途中を残す。電話や再読み込みで切れても、続きから走れる（やり直しはできない） */
function saveRun() {
  if (!G.day || custom || !['run', 'uturn'].includes(G.state)) return;
  const [e, from, s] = G.turn ? [G.locked.next, G.locked.at, TURN_R] : [G.e, G.from, G.s];
  store.set('run', JSON.stringify({ day: G.day, time: G.time, e: e.id, from, s, trail: G.trail, marks: G.marks }));
}
async function begin(type, day) {
  document.activeElement?.blur(); cancelAnimationFrame(raf); cancelAnimationFrame(mapRaf); G = { state: 'wait' };
  if (!fresh || type !== kind || day) { $('#shade').classList.add('on'); show(''); await new Promise(r => setTimeout(r, 240)); newStation(type, day && stationOf(day).seed); }
  fresh = false; const goal = st.goal;
  for (const id of ['#goalBadge', '#briefBadge']) { const cv = $(id), w = cv.width, c = cv.getContext('2d'); c.clearRect(0, 0, w, w); badge(c, goal.line, w / 2, w / 2, w * .4); }
  $('#goalNum').textContent = goal.platform;
  $('#briefName').textContent = t('n' + (kind + 1)); $('#briefTip').textContent = t('t' + (kind + 1));
  $('#briefTower').hidden = !goal.building;
  if (goal.building) { const cv = $('#briefTower canvas'); cv.getContext('2d').clearRect(0, 0, 96, 96); tower(cv.getContext('2d'), goal.building, 48, 48, 44, '#fff', '#1450d2'); $('#briefTower span').textContent = t('b' + goal.building); }
  scene = world.scene; scene.add(runner.root); world.setDoors(1); world.moveTrain(0);
  G = { state: 'brief', t: 0, time: CONFIG.timeLimit, e: st.edges[0], from: 'S', s: 6, v: 0, key: null, press: null, miss: null, phase: 0, back: 4.2, camY: 0, clockTxt: '', trail: [], marks: '', undo: [], retries: 0, lane: 0, x: 0, since: 0, breath: 1, day };
  for (const e of st.edges) for (const w of e.walkers) w.gone = false;
  const old = day && !custom ? json('run') : {};
  if (old.day === day && day && st.edges[old.e]) Object.assign(G, { time: old.time, e: st.edges[old.e], from: old.from, s: old.s, trail: old.trail, marks: old.marks });
  else G.trail.push(posOn(G.e, 'S', G.s));
  G.camY = posOn(G.e, G.from, G.s)[1];
  G.yaw = G.camYaw = yawOf(heading(G.e, G.from)); world.show(G.e);
  $('#briefGoal').textContent = t('goal', { l: goal.line, p: goal.platform }); $('#briefTime').textContent = t('limit', { s: Math.ceil(G.time) });
  hudOn(false); $('#toast').classList.remove('on'); $('#shade').classList.remove('on'); showPick(null); show('brief');
  loop('hum', .35); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
}
function go() { G.state = 'run'; G.t = 0; show(''); hudOn(true); play('go', .8); saveRun(); }

const posOn = (e, from, s) => {
  const a = st.nodes[from], [dx, dz] = DIRS[heading(e, from)];
  return [a.x + dx * s, floorY(e, from === e.a ? s : e.len - s), a.z + dz * s];
};
function lockTurn() { // 分かれ道に入った。もう選び直せない
  const at = other(G.e, G.from), ch = choices(st, G.e, at), key = ch[G.key] ? G.key : 'F', model = G.e.signs[at].model, right = correctKey(model);
  if (right && key !== right) G.miss = model; else if (key === right) G.miss = null;
  if (right && key !== right) { // 間違えた分かれ道。ここの少し手前へ戻れるように残す
    const s = Math.max(TURN_R, G.e.len - 24);
    G.undo.push({ e: G.e, from: G.from, at, s, time: G.time + (G.s - s) / CONFIG.speed, trail: [...G.trail], marks: G.marks });
  }
  if (right) G.marks += key === right ? '⭕' : '❌';
  G.locked = { key, next: ch[key].edge, at };
  if (key !== 'F') { G.turn = { u: 0, a: ch[key].a }; play('turn', .6); }
}
function enter(next, at, s) {
  G.trail.push(next === G.e ? posOn(G.e, G.from, G.s) : posOn(next, at, 0)); // 足あと
  G.e = next; G.from = at; G.s = s; G.turn = G.locked = null; G.key = null; G.since = 0; showPick(null); world.show(next); }

/** 横の位置。分かれ道や行き先の手前では、まん中へ戻る */
function sideways(dt) {
  G.since += dt; if (G.turn || G.e.len - G.s < 9) G.lane = 0;
  const d = G.lane * CONFIG.lane - G.x; G.x += clamp(d, -dt * 9, dt * 9);
}
/** すぐ前にいて、このままだとぶつかる人 */
function tooClose() {
  const back = G.from !== G.e.a, s = back ? G.e.len - G.s : G.s, x = back ? -G.x : G.x;
  return G.e.walkers.find(w => { const d = (walkerAt(w, G.since) - s) * (back ? -1 : 1); return !w.gone && d > 0 && d < 1.1 + G.v * .05 && Math.abs(w.lane * CONFIG.lane - x) < .8; });
}
function bump(w) { // ぶつかる前に足が止まり、相手が道をあける
  w.gone = true; G.bump = CONFIG.bumpTime; G.v *= .2; play('oops', .7);
  if (store.get('dodged')) return;
  const el = $('#toast'), g = G; el.children[0].textContent = mobile ? t('gTap') : 'A / D'; el.children[1].textContent = t('aTap'); el.classList.add('on', 'plain', 'low');
  setTimeout(() => { if (G === g && el.classList.contains('low')) el.classList.remove('on', 'low'); }, 2600);
}

function run(dt) {
  const len = G.e.len, at = other(G.e, G.from), node = st.nodes[at], junction = node.type === 'junction';
  if (G.press !== null) G.press += dt;
  const holding = G.press !== null && G.press >= CONFIG.holdDelay && !G.turn;
  let stop = holding;
  if (junction && !G.locked && !G.key && G.s >= len - CONFIG.waitDistance && !choices(st, G.e, at).F) stop = true;
  G.stopped = stop;
  sideways(dt);
  const hit = G.turn || G.bump > 0 ? null : tooClose(); if (hit) bump(hit);
  G.bump = Math.max(0, (G.bump || 0) - dt); if (G.bump) stop = G.stopped = true;
  // ダッシュ：息が続く間だけ。切れたら3割戻るまで使えない
  if (G.breath <= 0) G.tired = true; else if (G.breath > .3) G.tired = false;
  const dash = G.dash && !G.tired && !stop; G.dashing = dash;
  G.breath = clamp(G.breath + (dash ? -dt / CONFIG.dashTime : dt / CONFIG.dashRest), 0, 1);
  G.v += ((stop ? 0 : dash ? CONFIG.dashSpeed : CONFIG.speed) - G.v) * Math.min(1, dt * (stop ? 14 : 9));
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
    if (G.s > len - 1.2) { G.state = 'street'; G.t = 0; G.exit = node.exit; $('#shade').classList.add('on'); hudOn(false); showPick(null); }
  } else if (G.s > len - END_GAP) { G.state = 'uturn'; G.t = 0; G.turned = false; G.yaw0 = G.yaw; play('wrong', .7); toastMiss(); }
}
function toastMiss(head = t('dead')) {
  const el = $('#toast'); el.classList.remove('low'); el.children[0].textContent = head; el.children[1].textContent = G.miss ? t('missed') : '';
  el.classList.toggle('plain', !G.miss); if (G.miss) drawSign(el.children[2], G.miss, true);
  el.classList.add('on');
}
function uturn(dt) {
  G.v *= Math.exp(-dt * 12); G.s += G.v * dt;
  const k = clamp((G.t - .35) / .55, 0, 1);
  if (opts.calm) { // 画面を回さず、暗くしてから向きを変える
    $('#shade').classList.toggle('on', G.t > .35 && G.t < .75);
    if (G.t > .65 && !G.turned) { G.turned = true; G.yaw = G.camYaw = G.yaw0 + Math.PI; }
  } else G.yaw = G.yaw0 + Math.PI * k * k * (3 - 2 * k);
  if (G.t < CONFIG.turnBackPause) return;
  const e = G.e, key = G.key; G.x = -G.x; G.lane = 0; enter(e, other(e, G.from), e.len - G.s); G.yaw = yawOf(heading(e, G.from));
  G.state = 'run'; $('#toast').classList.remove('on');
  if (key) { G.key = key; showPick(choices(st, e, other(e, G.from))[key]); }
}

function frame(now) {
  raf = requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const real = (now - last) / 1000, dt = Math.min(.1, real); last = now;
  watchSpeed(real);
  G.t += dt; G.clock = (G.clock || 0) + dt;
  if (G.state === 'brief' && G.t > 4.5) go();
  if (G.state === 'run' || G.state === 'uturn') {
    G.time -= dt;
    if (G.state === 'run') run(dt); else uturn(dt);
    if (G.time <= 0 && (G.state === 'run' || G.state === 'uturn')) { G.time = 0; G.state = 'late'; G.t = 0; stopLoop('bell'); play('door', .7); play('leave', .9); $('#toast').classList.remove('on'); showPick(null); }
    hud(dt);
    if ((G.saved = (G.saved || 0) + dt) > 1) { G.saved = 0; saveRun(); }
  }
  if (G.state === 'late') { G.v *= Math.exp(-dt * 8); if (!G.turn && G.s < G.e.len - 4) G.s += G.v * dt; 
    if (last10()) { world.setDoors(Math.max(0, G.shutTo - G.t * 3)); world.moveTrain(Math.max(0, G.t - .5) ** 2 * 3.2); } // 目の前で終電が出ていく
    if (G.t > (last10() ? 2.8 : 1.3)) return fail('late');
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
  music(G.state !== 'run' && G.state !== 'uturn' ? 'calm' : G.time < 10 ? 'rush' : 'run');
  bell(); const n = Math.ceil(G.time); if (n <= 10 && n !== G.tick) { G.tick = n; play('tick', .5, n < 4 ? 1.3 : 1); }
  const s = Math.max(0, G.time).toFixed(1);
  const ring = Math.round(G.breath * 100); if (ring !== G.ring) { G.ring = ring; $('#breath').style.strokeDashoffset = 100 - ring; }
  $('#dash').classList.toggle('on', !!G.dashing); $('#dash').classList.toggle('tired', !!G.tired);
  if (s !== G.clockTxt) { $('#clock').textContent = G.clockTxt = s; $('#clock').classList.toggle('low', G.time < 10); }
  if (G.time < 20 || G.breath < .5) { G.puff = (G.puff || 0) - dt; if (G.puff < 0) { G.puff = .42 + Math.min(20, G.time) * .022; play('breath', clamp((28 - G.time) / 40, .1, .6), 1.25 - G.time * .01); } }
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
  if (G.x) { x += Math.cos(G.yaw) * G.x; z -= Math.sin(G.yaw) * G.x; } // よけたぶんだけ右へ(+)ずらす
  const moving = G.state === 'win' ? (G.s < G.e.len + 1.4 ? 1 : 0) : clamp(G.v / CONFIG.speed, 0, 1), before = Math.floor(G.phase / Math.PI);
  const v = G.state === 'win' ? CONFIG.speed * .8 : G.v; G.phase += dt * Math.PI * v / (1.6 + v * .08) * (moving ? 1 : 0); // 速いほど歩幅ものびる
  if (Math.floor(G.phase / Math.PI) !== before && moving > .3) play(G.e.ya !== G.e.yb && Math.abs(G.s - G.e.len / 2) < 7 ? 'stair' : 'step', .55, .93 + Math.random() * .14);
  runner.root.position.set(x, y, z); runner.root.rotation.y = G.yaw; runner.pose(G.phase, moving);
  // カメラ：背中を追う。止まっているときは、板が画面に入るまで後ろへ引く
  const at = other(G.e, G.from), sg = st.nodes[at].type === 'junction' ? G.e.len - G.s - 3.3 : 99;
  let back = 4.2; if (G.stopped && sg > 0) back = clamp(10.5 - sg, 4.2, 9); if (G.state === 'uturn') back = 2.5; if (G.state === 'win') back = 7.5 + G.s - G.e.len;
  G.back += (back - G.back) * Math.min(1, dt * 6);
  const wide = (innerWidth < innerHeight ? 66 : 58) + (shaky() && G.state === 'run' ? (last10() ? 7 : 0) + (G.dashing ? 6 : 0) : 0); // 最後の階段は少しだけ視野を広げて速く見せる
  if (Math.abs(camera.fov - wide) > .05) { camera.fov += (wide - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  let d = (G.yaw - G.camYaw) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
  G.camYaw += d * (1 - Math.exp(-dt * 9)); G.camY += (y - G.camY) * (1 - Math.exp(-dt * 7));
  const bob = shaky() ? Math.abs(Math.sin(G.phase)) * CONFIG.shake * moving : 0;
  const cx = x - Math.cos(G.yaw) * G.x * .5, cz = z + Math.sin(G.yaw) * G.x * .5; // カメラは半分だけ付いていく
  camera.position.set(cx + Math.sin(G.camYaw) * G.back, G.camY + 2.6 + bob, cz + Math.cos(G.camYaw) * G.back);
  camera.rotation.set(clamp((y - G.camY) * .12, -.14, .1), G.camYaw, 0);
  $('#comfort').classList.toggle('on', opts.calm && G.state !== 'uturn' && (!!G.turn || Math.abs(d) > .12)); // 曲がる間だけ、まわりを隠す
  world.clearView(camera.position);
  const s = G.e.signs?.[at]; // 遠い板は無地で、近づくと読める
  if (s) s.mesh.material.opacity = clamp((CONFIG.signFadeFar - (G.e.len - G.s - 3.3)) / (CONFIG.signFadeFar - CONFIG.signFadeNear), 0, 1);
  world.updatePeople(dt, G.clock, x, z); world.updateWalkers(dt, G.e, G.since, x, z);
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
  if (T > (G.miss ? 4 : 2.7)) { $('#toast').classList.remove('on'); draw(); fail('exit'); return false; }
  return true;
}
/** ひと休み。止めている間に案内板を読めないよう、画面は隠す */
function pause() {
  if (!['run', 'uturn'].includes(G.state) || G.paused) return;
  G.paused = true; G.press = null; saveRun(); cancelAnimationFrame(raf); hold('pause', true); hudOn(false); show('paused');
}
function resume() {
  if (G.paused) withAd(() => { G.paused = false; hold('pause', false); show(''); hudOn(true); last = performance.now(); raf = requestAnimationFrame(frame); });
}
/** 間違えた分かれ道のうち、戻ればまだ間に合う、いちばん新しい所 */
function lastChance() {
  if (!Ads.available || G.day || G.retries >= CONFIG.retries) return null; // 今日の駅は1日1回なので、やり直しなし
  const way = shortestPath(st);
  for (let i = G.undo.length - 1; i >= 0; i--) {
    const u = G.undo[i], k = way.findIndex(n => n.id === u.at);
    let d = u.e.len - u.s; for (let j = k; j + 1 < way.length; j++) d += Math.hypot(way[j + 1].x - way[j].x, way[j + 1].z - way[j].z);
    if (k >= 0 && d / CONFIG.speed + 2 < u.time) return i;
  }
  return null;
}
let giveUp = null;
/** 失敗。戻れる所があれば、広告を見てやり直すかを聞く（アプリだけ） */
function fail(how) {
  const i = lastChance(); if (i === null) return finish(how);
  cancelAnimationFrame(raf); G.state = 'offer'; music('calm'); stopLoop('hum'); stopLoop('bell'); hudOn(false);
  $('#oHead').textContent = wording({ h: how, x: G.exit }).head; $('#oTime').classList.remove('on'); show('offer'); void $('#oTime').offsetWidth; $('#oTime').classList.add('on');
  const me = G, close = fn => () => { if (G !== me || !giveUp) return; clearTimeout(timer); giveUp = null; fn(); }, out = close(() => finish(how));
  const timer = setTimeout(out, 8000); giveUp = out; $('#giveUp').onclick = out;
  $('#retry').onclick = close(async () => {
    $('#oTime').classList.remove('on'); busy = true; const got = await Ads.showRewarded().catch(() => ''); busy = false;
    if (got === 'rewarded') rewind(i); else finish(how);
  });
}
function rewind(i) {
  const { e, from, s, time, trail, marks } = G.undo[i];
  Object.assign(G, { state: 'run', t: 0, e, from, s, time, trail: [...trail], marks, undo: G.undo.slice(0, i), retries: G.retries + 1, v: 0, lane: 0, x: 0, since: 0, breath: 1, tired: false, bump: 0, dash: false, key: null, press: null, miss: null, turn: null, locked: null, bell: false, tick: 0, exit: 0, exitDrawn: false, told: false, clockTxt: '' });
  scene = world.scene; scene.add(runner.root); world.setDoors(1); world.moveTrain(0); world.show(e); G.yaw = G.camYaw = yawOf(heading(e, from)); G.camY = posOn(e, from, s)[1];
  $('#toast').classList.remove('on'); $('#shade').classList.remove('on'); show(''); hudOn(true); loop('hum', .35); play('go', .8); last = performance.now(); raf = requestAnimationFrame(frame);
}
/** 結果の見出しと、その下の1行 */
function wording({ h, t: sec, x }) {
  return h === 'win' ? { head: t('win'), main: t('left', { t: (sec || 0).toFixed(1) }) }
    : { head: h === 'exit' ? t('out', { n: x }) : t('late'), main: t('taxi', { y: TAXI[h === 'exit' ? x : 0].toLocaleString('en-US') }) };
}
function finish(how) {
  draw(); cancelAnimationFrame(raf); G.state = 'result'; music('calm'); stopLoop('hum'); stopLoop('bell'); hudOn(false); showPick(null); $('#comfort').classList.remove('on');
  play(how === 'win' ? 'win' : 'lose', how === 'win' ? .9 : .8);
  const trail = [...G.trail, G.turn ? posOn(G.locked.next, G.locked.at, 0) : posOn(G.e, G.from, Math.min(G.s, G.e.len))];
  const rec = { h: how, t: G.time, x: G.exit, trail: trail.map(p => p.map(v => Math.round(v * 10) / 10)), m: G.marks + { win: '🚃', exit: '🚪', late: '⏰' }[how] };
  let best = '';
  if (G.day) { if (!custom) { // 足あとは今日のぶんだけ残す
    const days = json('days'); for (const k in days) { delete days[k].trail; delete days[k].m; }
    days[G.day] = rec; store.set('days', JSON.stringify(days)); store.set('run', ''); } }
  else if (how === 'win') {
    if (TEST < 0) store.set('open', Math.max(opened(), Math.min(TYPES.length, kind + 2)));
    const old = Number(store.get('best' + kind)) || 0, b = G.retries ? old : Math.max(G.time, old); if (b) store.set('best' + kind, b); // やり直した回は記録にしない
    if (b || kind === TYPES.length - 1) best = kind === TYPES.length - 1 ? t('clear') : `${t('best')}: ${b.toFixed(1)}`;
  }
  result({ ...rec, day: G.day, type: kind, best, redo: G.retries }, st);
}
function result(rec, station) {
  const { day, type, h } = rec, { head, main } = wording(rec), name = t('n' + (type + 1)), n = day ? streak(json('days'), day) : 0;
  const date = day ? new Intl.DateTimeFormat(getLang(), { year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date(day + 'T12:00')) : '';
  $('#rHead').textContent = head; $('#rMain').textContent = main; $('#rName').textContent = day ? `${t('daily')} ${date}` : name;
  $('#rBest').textContent = day ? (n > 1 ? t('streak', { n }) : '') : [rec.best, rec.redo && t('retries', { n: rec.redo })].filter(Boolean).join(' / '); $('#rMarks').textContent = day ? rec.m : '';
  const more = !day && h === 'win' && type < TYPES.length - 1; $('#next').hidden = !more; $('#again').hidden = !!day; $('#again').classList.toggle('main', !more); $('#share').classList.toggle('main', !!day);
  const title = `${t('title')} - ${day ? `${t('daily')} ${date}` : name}`;
  shareText = `${title}\n${head}\n${main}${day ? '\n' + rec.m : ''}${rec.redo ? '\n' + t('retries', { n: rec.redo }) : ''}`;
  show('result'); showMap(rec, station, title, head, main);
}
/** 上から見た地図に、最短の道と足あとを重ねる */
function showMap({ h: how, trail, day, m: marks }, station, title, head, main) {
  const best = shortestPath(station).map(n => [n.x, n.y, n.z]); best[0] = trail[0];
  const m = p => `${Math.round(lengthOf(p))} m`, cv = $('#rMap'), data = { st: station, trail, best, kind: how };
  $('#rTrail').textContent = m(trail); $('#rShort').textContent = m(best);
  // シェア用の絵は先に作っておく（押した瞬間に渡さないと開かない端末がある）
  shareFile = null;
  const pic = document.createElement('canvas'); pic.width = pic.height = 1080; const c = pic.getContext('2d'), map = document.createElement('canvas');
  drawMap(map, data, 1);
  c.fillStyle = '#101c3d'; c.fillRect(0, 0, 1080, 1080); c.textAlign = 'center'; c.textBaseline = 'middle';
  const line = (s, y, size, color) => { c.font = `900 ${size}px system-ui,sans-serif`; const w = c.measureText(s).width; if (w > 980) c.font = `900 ${size * 980 / w}px system-ui,sans-serif`; c.fillStyle = color; c.fillText(s, 540, y); };
  line(title, 80, 48, '#fff'); line(head, 176, 62, '#ffd400'); line(main, 256, 50, '#fff');
  // 今日の駅は、これから走る人に道が分からないよう、地図のかわりに結果の並びだけを載せる
  if (day) { c.fillStyle = '#1b2a57'; c.beginPath(); c.roundRect(60, 380, 960, 520, 24); c.fill(); const L = [...marks], per = L.length > 8 ? Math.ceil(L.length / Math.ceil(L.length / 8)) : 8, rows = Math.ceil(L.length / per); for (let i = 0; i < rows; i++) line(L.slice(i * per, i * per + per).join(' '), 640 + (i - (rows - 1) / 2) * Math.min(130, 460 / rows), 88, '#fff'); }
  else { const k = Math.min(1020 / map.width, 740 / map.height); c.drawImage(map, 540 - map.width * k / 2, 680 - map.height * k / 2, map.width * k, map.height * k); }
  pic.toBlob(b => { if (b) try { shareFile = new File([b], 'last-train.png', { type: 'image/png' }); } catch { /* 絵なしで共有する */ } });
  if (calm) return drawMap(cv, data, 1);
  const t0 = performance.now(), dur = 1200 + trail.length * 130;
  const step = now => { const p = clamp((now - t0) / dur, 0, 1); drawMap(cv, data, p); if (p < 1) mapRaf = requestAnimationFrame(step); };
  cancelAnimationFrame(mapRaf); step(t0);
}
/** Androidの「戻る」：走っている間はひと休み、タイトルと結果ではアプリを閉じる */
function goBack() {
  if (busy) return;
  const at = [...document.querySelectorAll('.screen')].find(s => !s.hidden)?.id;
  if (at === 'title' || at === 'result') plugin('App').exitApp();
  else if (at === 'howto') withAd(toTitle);
  else if (at === 'stationsPage' || at === 'dailyPage') toTitle();
  else if (at === 'offer') giveUp?.();
  else if (at === 'paused') resume();
  else pause();
}
plugin('App')?.addListener('backButton', goBack);
// 自動テストと撮影で使う
window.shuden = { get state() { return { ...G }; }, get live() { return G; }, get station() { return st; }, get info() { return { ...renderer.info.render, dpr }; }, begin, finish, floorAt: floorY, show: e => world.show(e), exit: n => street.setExit(n) }; // @web-only
boot();
