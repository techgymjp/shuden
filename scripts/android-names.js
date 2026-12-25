// ホーム画面の名前を、ゲームの題名と同じ20言語で作る。使い方: node scripts/android-names.js
import fs from 'node:fs';
globalThis.location = { search: '' };
const { TABLE } = await import('../js/i18n.js');
const RES = new URL('../android/app/src/main/res/', import.meta.url).pathname, CODE = { 'zh-Hant': 'b+zh+Hant', id: 'in' };
const ADMOB_APP_ID = 'ca-app-pub-3940256099942544~3347511713'; // Google のテスト用。AdMob に登録したら、もらったアプリ ID に置き換える
const esc = s => s.replace(/&/g, '&amp;').replace(/'/g, "\\'");
const save = (dir, name, more = '') => { fs.mkdirSync(RES + dir, { recursive: true }); fs.writeFileSync(`${RES}${dir}/strings.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <string name="app_name">${esc(name)}</string>\n    <string name="title_activity_main">${esc(name)}</string>\n${more}</resources>\n`); };
save('values', TABLE.en.title, `    <string name="package_name">jp.techgym.shuden</string>\n    <string name="custom_url_scheme">jp.techgym.shuden</string>\n    <string name="admob_app_id">${ADMOB_APP_ID}</string>\n`);
for (const l in TABLE) if (l !== 'en') save('values-' + (CODE[l] || l), TABLE[l].title);
