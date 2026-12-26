// Dunia petualangan: 1 = Kota Jeruk, 2 = Pantai Ceria.
// Pantai Ceria terbuka di 50 bintang; Kapal Super sudah terlihat "tidur" di Kota Jeruk sejak awal sebagai tujuan.
// Bintang dan level dipakai bersama di semua dunia, jadi tidak ada progres yang terbelah.
// Belum dirilis untuk anak (menunggu uji): hanya muncul dengan ?uji=...&dunia=1|2. Ganti WORLD2_LIVE ke true untuk rilis.
// Murni logika (tanpa Phaser) supaya bisa diuji di node.

export const WORLD2_STARS = 50;
export const WORLD2_LIVE = false;
export const BEACH_STICKERS = 10;
let flag = null;
try {
  const q = new URLSearchParams(globalThis.location ? globalThis.location.search : "");
  flag = q.get("uji") ? q.get("dunia") : null;
} catch (e) {}
export function setWorldFlag(v){ flag = v; } // untuk uji di node

export const world2Shown = () => WORLD2_LIVE || flag === "1" || flag === "2";
// ?dunia=2 memaksa Pantai Ceria terbuka (uji tanpa 50 bintang).
export const world2Open = d => world2Shown() && (flag === "2" || d.stars >= WORLD2_STARS);
export const boatProgress = d => Math.min(1, d.stars / WORLD2_STARS);
export function currentWorld(game, d){
  if (!world2Open(d) || game.registry.get("beachArtBroken")) return 1;
  const r = game.registry.get("world");
  if (r === 1 || r === 2) return r;
  if (flag === "2" && !game.registry.get("worldSet")){ game.registry.set("worldSet", true); return 2; }
  return d.world === 2 ? 2 : 1;
}
// Sedang di Pantai Ceria? (City mencatat dunia yang tampil di registry "curWorld".)
// Uji: misi yang dibuka langsung dengan ?uji=<misi>&dunia=2 juga dianggap di pantai.
export function inBeach(game){
  if (!world2Shown() || game.registry.get("beachArtBroken")) return false;
  const cw = game.registry.get("curWorld");
  return cw === 2 || (cw === undefined && flag === "2");
}
// Stiker Pantai: satu untuk setiap ronde yang dimenangkan di Pantai Ceria, paling banyak BEACH_STICKERS.
export function beachWin(d){
  const before = Math.min(BEACH_STICKERS, d.beach || 0);
  if (before >= BEACH_STICKERS) return -1;
  d.beach = before + 1;
  return before;
}
