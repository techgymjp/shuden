// Google Play の紹介文を20言語で作る。使い方: node scripts/store/listing.js
// text/<言語>.txt の1行目=アプリ名 2行目=簡単な説明 3〜8行目=画像の見出し 9行目=リリースノート、「---」の下=詳しい説明。
// {hGoal} などはゲームの中の文章（js/i18n.js）で置きかえるので、画面と食い違わない。
import fs from 'node:fs';
globalThis.location = { search: '' };
const { TABLE } = await import('../../js/i18n.js'), { CONFIG } = await import('../../js/config.js');
const PLAY = { ja: ['ja-JP'], en: ['en-US'], es: ['es-ES', 'es-419'], pt: ['pt-BR'], de: ['de-DE'], fr: ['fr-FR'], it: ['it-IT'], ko: ['ko-KR'], 'zh-Hant': ['zh-TW'], id: ['id'], ru: ['ru-RU'], vi: ['vi'], tr: ['tr-TR'], th: ['th'], ar: ['ar'], hi: ['hi-IN'], bn: ['bn-BD'], ur: ['ur'], sw: ['sw'], ta: ['ta-IN'] };
const listings = {}, notes = {}, captions = {}, bad = [], len = s => [...s].length;
for (const l in PLAY) {
  const T = TABLE[l], raw = fs.readFileSync(new URL(`text/${l}.txt`, import.meta.url), 'utf8'), at = raw.indexOf('\n---\n'), head = raw.slice(0, at).split('\n');
  const parts = {
    how: [['gLR', 'aTurn'], ['gUD', 'aStraight'], ['gTap', 'aTap'], ['gDash', 'aDash'], ['gHold', 'aHold']].map(([g, a]) => `• ${T[g]}: ${T[a]}`).join('\n'),
    stations: [1, 2, 3, 4, 5].map(i => `${i}. ${T['n' + i]}: ${T['t' + i]}`).join('\n'),
  };
  const full = raw.slice(at + 5).trim().replace(/\{(\w+)\}/g, (_, k) => { const v = parts[k] ?? T[k]; if (!v) throw new Error(`${l}: {${k}}`); return v.replace('{s}', CONFIG.timeLimit); }).replace(/([.。।۔])\1+$/, '$1');
  const [title, short] = head, n = [len(title), len(short), len(full)];
  if (head.length !== 9 || n[0] > 30 || n[1] > 80 || n[2] < 3000 || n[2] > 4000 || len(head[8]) > 500) bad.push(`${l}: 行${head.length} 名前${n[0]} 簡単${n[1]} 詳しい${n[2]}`);
  for (const code of PLAY[l]) { listings[code] = { title, short, full }; notes[code] = head[8]; }
  captions[l] = { codes: PLAY[l], title: T.title, lines: head.slice(2, 8) };
}
if (bad.length) { console.log(bad.join('\n')); process.exit(1); }
const save = (f, o) => fs.writeFileSync(new URL(`../../docs/store/${f}`, import.meta.url), JSON.stringify(o, null, 2) + '\n');
fs.mkdirSync(new URL('../../docs/store/listings', import.meta.url), { recursive: true });
save('listings/listings.json', listings); save('listings/captions.json', captions); save('release-notes.json', notes);
console.log(Object.entries(listings).map(([c, t]) => `${c} ${len(t.title)}/${len(t.short)}/${len(t.full)}`).join('  '));
