// Peta petualangan bertahap: aturan rumah yang terbuka, peti hadiah, dan bos mini.
// Prinsip: tidak pernah mengunci permainan yang sudah pernah dimainkan anak. Delapan tempat pertama selalu terbuka;
// sesudahnya satu tempat baru terbuka setiap OPEN_EVERY bintang, supaya selalu ada yang dinanti.
import { MISSIONS } from "./save.js";

export const OPEN_START = 8;
export const OPEN_EVERY = 5;
export const CHEST_EVERY = 8;
export const BOSS_FIRST = 20;
export const BOSS_NEXT = 20;

export const played = (d, m) => (d.wins[m] || 0) > 0 || (d.levels[m] || []).some(v => v > 0);
export const openCount = d => Math.min(MISSIONS.length, OPEN_START + Math.floor(d.stars / OPEN_EVERY));
// Tempat yang pernah terlihat terbuka (openSeen) tidak pernah terkunci lagi, walau daftar permainan bertambah.
export const isOpen = (d, i) => i < openCount(d) || played(d, MISSIONS[i]) || (Array.isArray(d.openSeen) && d.openSeen.includes(MISSIONS[i]));
// Bintang total yang dibutuhkan supaya tempat ke-i terbuka (0 = sudah terbuka).
export function starsNeed(d, i){
  if (isOpen(d, i)) return 0;
  return (i - OPEN_START + 1) * OPEN_EVERY;
}
export const openSet = d => MISSIONS.filter((m, i) => isOpen(d, i));

// Peti hadiah: satu setiap CHEST_EVERY bintang. ready = peti yang siap dibuka sekarang.
export const chestsEarned = d => Math.floor(d.stars / CHEST_EVERY);
export const chestsReady = d => Math.max(0, chestsEarned(d) - (d.chests || 0));
export const chestProgress = d => (d.stars % CHEST_EVERY) / CHEST_EVERY;

// Bos mini bergiliran (Awan Cemberut, Raja Nyamuk, Robot Karat): bos pertama di BOSS_FIRST bintang, lalu bos baru setiap BOSS_NEXT bintang.
export const bossNeed = d => BOSS_FIRST + (d.boss || 0) * BOSS_NEXT;
export const bossReady = d => d.stars >= bossNeed(d);
