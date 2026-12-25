// 今日の駅。日付だけから駅が決まるので、通信なしで全員が同じ駅になる。
import { TYPES } from './station.js';

const two = n => String(n).padStart(2, '0');
/** その端末の日付。例 "2026-12-25" */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const at = key => { const [y, m, d] = key.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
/** key から n 日ずらした日付 */
export const shift = (key, n) => new Date((at(key) + n) * 864e5).toISOString().slice(0, 10);
/** その日の駅。種類は毎日変わり、5日で一回りする */
export const stationOf = key => ({ type: at(key) % TYPES.length, seed: Number(key.replaceAll('-', '')) });
/** 続けて走った日数。今日がまだなら、昨日までの日数 */
export function streak(days, today) {
  let n = 0, k = days[today] ? today : shift(today, -1);
  while (days[k]) { n++; k = shift(k, -1); }
  return n;
}
/** 日付が変わるまでの時間 "h:mm" */
export function untilNext(now = new Date()) {
  const m = Math.max(1, Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 6e4));
  return `${Math.floor(m / 60)}:${two(m % 60)}`;
}
