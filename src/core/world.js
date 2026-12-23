// Dunia petualangan: 1 = Kota Jeruk, 2 = Pantai Ceria.
// Pantai Ceria terbuka di 50 bintang; Kapal Super sudah terlihat "tidur" di Kota Jeruk sejak awal sebagai tujuan.
// Bintang dan level dipakai bersama di semua dunia, jadi tidak ada progres yang terbelah.
// Belum dirilis untuk anak (menunggu uji): hanya muncul dengan ?uji=...&dunia=1|2. Ganti WORLD2_LIVE ke true untuk rilis.
import { UJI, params } from "./testbot.js";

export const WORLD2_STARS = 50;
export const WORLD2_LIVE = false;
const flag = UJI ? params.get("dunia") : null;

export const world2Shown = () => WORLD2_LIVE || flag === "1" || flag === "2";
// ?dunia=2 memaksa Pantai Ceria terbuka (uji tanpa 50 bintang).
export const world2Open = d => world2Shown() && (flag === "2" || d.stars >= WORLD2_STARS);
export const boatProgress = d => Math.min(1, d.stars / WORLD2_STARS);
export function currentWorld(game, d){
  if (!world2Open(d)) return 1;
  const r = game.registry.get("world");
  if (r === 1 || r === 2) return r;
  if (flag === "2" && !game.registry.get("worldSet")){ game.registry.set("worldSet", true); return 2; }
  return d.world === 2 ? 2 : 1;
}
