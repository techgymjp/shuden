// Google Play の紹介文を20言語で作る。詳しい説明はゲームの中の文章から組み立てる。使い方: node scripts/store/listing.js
import fs from 'node:fs';
globalThis.location = { search: '' };
const { TABLE } = await import('../../js/i18n.js');
export const PLAY = { ja: 'ja-JP', en: 'en-US', es: 'es-419', pt: 'pt-BR', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', ko: 'ko-KR', 'zh-Hant': 'zh-TW', id: 'id', ru: 'ru-RU', vi: 'vi', tr: 'tr-TR', th: 'th', ar: 'ar', hi: 'hi-IN', bn: 'bn-BD', ur: 'ur', sw: 'sw', ta: 'ta-IN' };
const TITLE = { ja: '終電ダッシュ：迷宮駅を案内板で走り抜ける3Dゲーム', en: 'Last Train Dash: Station Maze' };
const SHORT = {
  ja: '頼れるのは頭上の案内板だけ。外へ出たら終わりの迷宮駅を走り、終電のホームへ飛び込め！指1本で遊べるゲーム',
  en: 'Read the signs, pick a passage, catch the last train. One wrong exit ends it!',
  es: 'Lee los carteles, elige el pasillo y alcanza el último tren en 45 segundos.',
  pt: 'Leia as placas, escolha o caminho e pegue o último trem em 45 segundos.',
  de: 'Schilder lesen, Weg wählen, letzten Zug erwischen. Dir bleiben 45 Sekunden!',
  fr: 'Lisez les panneaux, choisissez le couloir, attrapez le dernier train !',
  it: 'Leggi i cartelli, scegli il corridoio e prendi l’ultimo treno in 45 secondi.',
  ko: '머리 위 안내판만 믿고 미로 같은 역을 달려 45초 안에 막차를 타세요!',
  'zh-Hant': '只靠頭上的指示牌，在迷宮車站中奔跑，45秒內趕上末班車！',
  id: 'Baca papan petunjuk, pilih lorong, kejar kereta terakhir dalam 45 detik!',
  ru: 'Читайте указатели, выбирайте путь и успейте на последний поезд за 45 секунд!',
  vi: 'Đọc biển chỉ dẫn, chọn lối đi, kịp chuyến tàu cuối trong 45 giây!',
  tr: 'Tabelaları oku, koridoru seç, son trene 45 saniyede yetiş!',
  th: 'อ่านป้าย เลือกทาง แล้วขึ้นรถไฟเที่ยวสุดท้ายให้ทันใน 45 วินาที!',
  ar: 'اقرأ اللوحات، اختر الممر، والحق بالقطار الأخير خلال 45 ثانية!',
  hi: 'बोर्ड पढ़ें, रास्ता चुनें और 45 सेकंड में आख़िरी ट्रेन पकड़ें!',
  bn: 'সাইন পড়ুন, পথ বাছুন, ৪৫ সেকেন্ডে শেষ ট্রেন ধরুন!',
  ur: 'بورڈ پڑھیں، راستہ چنیں اور 45 سیکنڈ میں آخری ٹرین پکڑیں!',
  sw: 'Soma vibao, chagua njia, wahi treni ya mwisho ndani ya sekunde 45!',
  ta: 'பலகைகளைப் படி, வழியைத் தேர்ந்தெடு, 45 நொடிகளில் கடைசி ரயிலைப் பிடி!',
};
for (const l in PLAY) {
  const T = TABLE[l], s = k => T[k].replace('{s}', 45), out = { locale: PLAY[l], title: TITLE[l] || T.title, short: SHORT[l] };
  out.full = [s('hGoal'), `${s('hColor')}\n${s('hWrong')}`, [1, 2, 3, 4, 5].map(i => `■ ${T['n' + i]}\n${T['t' + i]}`).join('\n\n'), `■ ${T.daily}\n${T.once}`, T.walk].join('\n\n');
  const n = [[...out.title].length, [...out.short].length, [...out.full].length];
  if (n[0] > 30 || n[1] > 80 || n[2] > 4000) throw new Error(`長すぎる ${l}: ${n}`);
  fs.writeFileSync(new URL(`../../docs/store/play/text/${l}.json`, import.meta.url), JSON.stringify(out, null, 2) + '\n');
}
