// Jagoan yang dimainkan anak: Super Mars (kucing) atau Super L. Dipilih di Home, tersimpan di perangkat.
// Misi aksi memakai heroType untuk tokoh utama dan buddyType untuk teman yang menyemangati.
import { data, saveNow } from "./progress.js";

// ?jagoan=kid atau ?jagoan=mars di alamat uji memaksa pilihan tanpa mengubah simpanan.
const FORCED = typeof location !== "undefined" ? new URLSearchParams(location.search).get("jagoan") : null;
export function heroType(scene){
  if (FORCED === "kid" || FORCED === "mars") return FORCED;
  const d = data(scene.game);
  return d && d.settings && d.settings.hero === "kid" ? "kid" : "mars";
}
export const buddyType = scene => heroType(scene) === "kid" ? "mars" : "kid";
export const isKidHero = scene => heroType(scene) === "kid";
// Nama lengkap dan nama pendek untuk kalimat ("Super Mars mau lari", "Mars akan melompat").
export const heroName = scene => isKidHero(scene) ? "Super L" : "Super Mars";
export const heroShort = scene => isKidHero(scene) ? "Super L" : "Mars";
export const heroFaceKey = (scene, face = "happy") => isKidHero(scene) ? (face === "happy" ? "kidHeadHappy" : "kidHead") : (face === "happy" ? "marsHeadHappy" : "marsHead");

export function setHero(game, type){
  const d = data(game);
  if (!d) return;
  d.settings.hero = type === "kid" ? "kid" : "mars";
  saveNow(game);
}
