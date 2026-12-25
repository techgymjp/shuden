// アプリに入れるファイルを www/ にまとめる。ウェブ版（GitHub Pages）はリポジトリの一番上をそのまま使う。
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..'), out = path.join(root, 'www');
fs.rmSync(out, { recursive: true, force: true });
for (const item of ['index.html', 'style.css', 'icon.svg', 'js', 'lib']) fs.cpSync(path.join(root, item), path.join(out, item), { recursive: true });

// Google Play 用のビルドでは本番の広告を使う
const mode = process.env.ADMOB_MODE === 'production' ? 'production' : 'test';
fs.writeFileSync(path.join(out, 'js/ads-config.js'), `// ビルド時に生成\nwindow.AD_MODE = '${mode}';\n`);
// 遊び方ページに出すバージョン
const { version } = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')), { VERSION_NAME, VERSION_CODE } = process.env;
const label = VERSION_CODE ? `v${VERSION_NAME || version} (build ${VERSION_CODE})` : 'dev';
fs.writeFileSync(path.join(out, 'js/build-info.js'), `// ビルド時に生成\nwindow.APP_VERSION = '${label}';\n`);
// 撮影やテスト用の入口など、ウェブ版だけの行（@web-only）はアプリに入れない
const app = process.argv.includes('--app');
if (app) for (const f of ['js/main.js', 'js/config.js', 'index.html']) {
  const p = path.join(out, f), lines = fs.readFileSync(p, 'utf8').split('\n'), kept = lines.filter(l => !l.includes('@web-only'));
  if (kept.length === lines.length) throw new Error(`@web-only が見つからない: ${f}`);
  fs.writeFileSync(p, kept.join('\n'));
}
console.log(`www/ を作成（${app ? 'app' : 'web'}, 広告: ${mode}, ${label}）`);
