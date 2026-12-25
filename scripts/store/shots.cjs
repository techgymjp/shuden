// ストア用の画像を撮る。先に npm start を動かしておく。使い方: node scripts/store/shots.cjs ja en …
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '../..'), text = l => JSON.parse(fs.readFileSync(`${root}/docs/store/play/text/${l}.json`));
const Q = 'http://localhost:8000/?speed=0.01&mobilePixelRatio=3&seed=9';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const l of process.argv.slice(2)) {
    const dir = `${root}/docs/store/play/${text(l).locale}`; fs.mkdirSync(dir + '/screenshots', { recursive: true });
    const open = async o => { const c = await b.newContext(o); await c.route('**/js/main.js', async r => { const s = fs.readFileSync(root + '/js/main.js', 'utf8'), t = s.replace('if (settled ||', 'if (true ||'); if (s === t) throw new Error('main.js'); r.fulfill({ contentType: 'text/javascript', body: t }); });
      const p = await c.newPage(); p.on('pageerror', e => { console.log(l, e.stack); process.exit(1); }); await p.goto(`${Q}&lang=${l}`); await p.waitForSelector('#title:not([hidden])', { timeout: 60000 }); return p; };
    const p = await open({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const snap = n => p.screenshot({ path: `${dir}/screenshots/${n}.jpg`, type: 'jpeg', quality: 82 });
    // 駅の種類、いる通路（分かれ道の番号）、手前の距離、残り時間
    for (const [n, type, at, near, time] of [[1, 0, 2, 15, 47.6], [2, 2, 3, 15, 39.2], [3, 3, 3, 15, 33.8], [4, 4, 8, 26, 3.4]]) {
      await p.evaluate(async ([type, at, near, time]) => {
        await shuden.begin(type); const G = shuden.live, st = shuden.station, to = at === 8 ? 'G' : 'J' + at, from = at === 1 ? 'S' : 'J' + (at - 1), e = st.edges.find(e => e.a === from && e.b === to);
        document.querySelector('#brief').hidden = true; document.querySelector('#hud').hidden = false;  document.querySelector('#dash').hidden = false;
        Object.assign(G, { state: 'run', e, from, s: e.len - near, time, v: .01, phase: 1.15, miss: null }); const d = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]][e.dir];
        G.yaw = G.camYaw = -e.dir * Math.PI / 4; const a = st.nodes[from], k = Math.hypot(...d); G.camY = shuden.floorAt(e, G.s); G.trail = []; void a; void k; shuden.show(e);
      }, [type, at, near, time]);
      const f = await p.evaluate(() => shuden.info.frame); await p.waitForFunction(f => shuden.info.frame > f + 12, f, { timeout: 60000 }); await snap(n);
    }
    // 出口の夜の街と、足あとの地図
    await p.evaluate(async () => { await shuden.begin(1); const G = shuden.live; document.querySelector('#brief').hidden = true; const N = shuden.station.nodes, x = Object.values(N).find(n => n.type === 'exit'); shuden.exit(x.exit); Object.assign(G, { state: 'street', t: .3, exit: x.exit }); });
    await p.waitForFunction(() => shuden.live.t > 1.15, null, { timeout: 60000 }); await snap(5);
    await p.evaluate(async () => { await shuden.begin(1); const G = shuden.live, N = shuden.station.nodes, q = n => [n.x, n.y, n.z], bad = i => Object.values(N).find(n => n.id.startsWith(`J${i}-`)); document.querySelector('#brief').hidden = true;
      Object.assign(G, { time: 0.8, e: shuden.station.edges.at(-1), from: 'J7' }); G.s = G.e.len; G.trail = ['S', 'J1', 'J2'].map(k => q(N[k])).concat([q(bad(2)), q(N.J2), q(N.J3), q(N.J4), q(N.J5), q(bad(5)), q(N.J5), q(N.J6), q(N.J7)]); shuden.finish('win'); });
    await p.waitForTimeout(3600); await snap(6); await p.context().close();
    const g = await open({ viewport: { width: 1024, height: 500 } });
    await g.addStyleTag({ content: '.menu{display:none!important}#title{justify-content:center!important}h1{margin:0!important;max-width:760px!important;font-size:68px!important}' }); await g.waitForTimeout(200);
    await g.screenshot({ path: `${dir}/feature-graphic.jpg`, type: 'jpeg', quality: 88 }); await g.context().close(); console.log(l);
  }
  await b.close();
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
