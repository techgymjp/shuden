// ストア用の画像を撮る。先に npm start と node scripts/store/listing.js を済ませておく。使い方: node scripts/store/shots.cjs ja en …
// 上に見出し（text/<言語>.txt）、下に実際のゲーム画面。1080×1920。
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), CAP = JSON.parse(fs.readFileSync(`${root}/docs/store/listings/captions.json`));
const Q = 'http://localhost:8000/?speed=0.01&dashSpeed=0.01&dashTime=9999&mobilePixelRatio=3&seed=9', TOP = 104, NAMES = ['signs', 'dash', 'mall', 'train', 'exit', 'map'];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const l of process.argv.slice(2)) {
    const { codes, title, lines } = CAP[l], [code, ...same] = codes, dir = `${root}/docs/store/play/${code}`, rtl = l === 'ar' || l === 'ur';
    fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir + '/screenshots', { recursive: true });
    const open = async o => { const c = await b.newContext(o); await c.addInitScript(() => localStorage.setItem('shuden.dodged', '1')); await c.route('**/js/main.js', async r => { const s = fs.readFileSync(root + '/js/main.js', 'utf8'), t = s.replace('if (settled ||', 'if (true ||'); if (s === t) throw new Error('main.js'); r.fulfill({ contentType: 'text/javascript', body: t }); });
      const p = await c.newPage(); p.on('pageerror', e => { console.log(l, e.stack); process.exit(1); }); await p.goto(`${Q}&lang=${l}`); await p.waitForSelector('#title:not([hidden])', { timeout: 60000 }); return p; };
    const p = await open({ viewport: { width: 360, height: 640 - TOP }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const frame = await (await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3 })).newPage();
    let i = 0;
    const snap = async () => {
      const img = (await p.screenshot()).toString('base64');
      await frame.setContent(`<html lang="${l}" dir="${rtl ? 'rtl' : 'ltr'}"><style>body{margin:0;background:#101c3d;font-family:system-ui,"Noto Sans CJK JP",sans-serif}h1{box-sizing:border-box;height:${TOP}px;margin:0;padding:6px 14px;display:flex;align-items:center;justify-content:center;text-align:center;color:#fff;font-weight:900;font-size:29px;line-height:1.3;border-bottom:5px solid #ffd400;text-wrap:balance;word-break:auto-phrase}:lang(zh-Hant),:lang(ko){word-break:keep-all}:lang(zh-Hant) h1,:lang(ko) h1{word-break:keep-all}:lang(ur) h1{line-height:1.9;padding:0 14px 10px}img{display:block;width:360px}</style><h1><span></span></h1><img src="data:image/png;base64,${img}">`);
      await frame.evaluate(async t => { const s = document.querySelector('span'), h = document.querySelector('h1'); s.textContent = t; let f = 29; while ((s.offsetHeight > (document.documentElement.lang === 'ur' ? 60 : 80) || s.scrollWidth > 332) && f > 16) h.style.fontSize = --f + 'px'; await document.querySelector('img').decode(); }, lines[i]);
      await frame.screenshot({ path: `${dir}/screenshots/${i + 1}-${NAMES[i]}.jpg`, type: 'jpeg', quality: 86 }); i++;
    };
    // 駅の種類、いる通路（分かれ道の番号）、手前の距離、残り時間、横の位置、ダッシュ中か
    for (const [type, at, near, time, x, dash] of [[0, 2, 15, 41.6, 0, 0], [1, 4, 34, 27.4, 0, 1], [3, 3, 15, 30.8, 0, 0], [4, 8, 26, 3.4, 0, 1]]) {
      await p.evaluate(async ([type, at, near, time, x, dash]) => {
        await shuden.begin(type); const G = shuden.live, st = shuden.station, to = at === 8 ? 'G' : 'J' + at, from = at === 1 ? 'S' : 'J' + (at - 1), e = st.edges.find(e => e.a === from && e.b === to);
        document.querySelector('#brief').hidden = true; for (const q of ['#hud', '#dash']) document.querySelector(q).hidden = false;
        if (at === 4) { const s = e.len - near; e.walkers.forEach((w, i) => { const [d, k] = [[4.6, 1], [7.5, -1], [11, 1], [15, 0], [19, -1]][i] || [24 + i * 3, i % 2]; Object.assign(w, { s: s + d, lane: k, dir: i % 2 ? 0 : -1, look: i, lo: 0, hi: e.len }); }); } // 人ごみの場面
        Object.assign(G, { state: 'run', e, from, s: e.len - near, time, v: .01, phase: 1.15, miss: null, lane: x, x: x * 1.5, dash: !!dash, breath: .7, since: 0 });
        G.yaw = G.camYaw = -e.dir * Math.PI / 4; G.camY = shuden.floorAt(e, G.s); G.trail = []; shuden.show(e);
      }, [type, at, near, time, x, dash]);
      const f = await p.evaluate(() => shuden.info.frame); await p.waitForFunction(f => shuden.info.frame > f + 12, f, { timeout: 60000 }); await snap();
    }
    // 出口の夜の街と、足あとの地図
    await p.evaluate(async () => { await shuden.begin(1); const G = shuden.live; document.querySelector('#brief').hidden = true; document.querySelector('#dash').hidden = true; const N = shuden.station.nodes, x = Object.values(N).find(n => n.type === 'exit'); shuden.exit(x.exit); Object.assign(G, { state: 'street', t: .3, exit: x.exit }); });
    await p.waitForFunction(() => shuden.live.t > 1.15, null, { timeout: 60000 }); await snap();
    await p.evaluate(async () => { await shuden.begin(1); const G = shuden.live, N = shuden.station.nodes, q = n => [n.x, n.y, n.z], bad = i => Object.values(N).find(n => n.id.startsWith(`J${i}-`)); document.querySelector('#brief').hidden = true;
      Object.assign(G, { time: 0.8, e: shuden.station.edges.at(-1), from: 'J7' }); G.s = G.e.len; G.trail = ['S', 'J1', 'J2'].map(k => q(N[k])).concat([q(bad(2)), q(N.J2), q(N.J3), q(N.J4), q(N.J5), q(bad(5)), q(N.J5), q(N.J6), q(N.J7)]); shuden.finish('win'); });
    await p.waitForTimeout(3600); await snap(); await p.context().close(); await frame.context().close();
    const g = await open({ viewport: { width: 1024, height: 500 } });
    await g.addStyleTag({ content: '.menu{display:none!important}#title{justify-content:center!important;gap:14px!important}h1{margin:0!important;max-width:820px!important;font-size:68px!important}#sub{padding:8px 22px;background:var(--yellow);color:#111;font-size:28px;font-weight:800;border-radius:8px}' });
    await g.evaluate(t => { const e = document.createElement('p'); e.id = 'sub'; e.textContent = t; document.querySelector('#title h1').after(e); }, lines[3]); await g.waitForTimeout(200);
    await g.screenshot({ path: `${dir}/feature-graphic.png` }); await g.context().close();
    for (const c of same) { fs.rmSync(`${root}/docs/store/play/${c}`, { recursive: true, force: true }); fs.cpSync(dir, `${root}/docs/store/play/${c}`, { recursive: true }); }
    console.log(l, title);
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
