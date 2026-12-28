// Gambar Dunia 2 Pantai Ceria dimuat sesuai kebutuhan layar, lalu sebagian dibuang lagi saat anak kembali ke Kota Jeruk.
// "boat": hanya Kapal Super (dipakai Kota Jeruk). "beach": semua gambar art4 (kelapa, kepiting, istana pasir...).
// "full": art4 + hewan laut art5 (Home Pantai, perayaan stiker Pantai, Album, Kasih Makan versi laut).
// Bila gambar gagal dimuat, layar hanya dicoba ulang sekali; sesudah itu Pantai dianggap tidak tersedia
// (registry "beachArtBroken") dan anak tetap bermain di Kota Jeruk, tanpa layar yang terus memuat ulang.
import { ART4_KEYS, loadArt4 } from "./art4.js";
import { ART5_KEYS, loadArt5 } from "./art5.js";

// Uji: ?uji=...&pantaigagal=1 berpura-pura gambar pantai gagal dimuat.
let FAKE_FAIL = false;
try { const q = new URLSearchParams(globalThis.location ? globalThis.location.search : ""); FAKE_FAIL = !!q.get("uji") && q.get("pantaigagal") === "1"; } catch (e) {}

export const beachFakeFail = () => FAKE_FAIL;
export const BOAT_KEYS = ["boatAwake", "boatSleep"];
const need = level => level === "boat" ? BOAT_KEYS : level === "beach" ? ART4_KEYS : [...ART4_KEYS, ...ART5_KEYS];
export const beachBroken = game => !!game.registry.get("beachArtBroken");
export const beachReady = (scene, level) => need(level).every(k => scene.textures.exists(k));

// true = layar sedang memuat dan akan dimulai ulang sendiri; pemanggil harus berhenti (return) dulu.
export function loadBeachThen(scene, level, data){
  if (beachBroken(scene.game) || beachReady(scene, level)) return false;
  // Selama memuat, update layar dimatikan (isi layar belum dibuat), lalu dikembalikan saat mulai ulang.
  scene.update = () => {};
  const jobs = FAKE_FAIL ? [] : [loadArt4(scene, level === "boat" ? BOAT_KEYS : ART4_KEYS)];
  if (level === "full" && !FAKE_FAIL) jobs.push(loadArt5(scene));
  Promise.all(jobs).then(() => {
    delete scene.update;
    if (!beachReady(scene, level)) scene.game.registry.set("beachArtBroken", true);
    if (scene.sys.isActive()) scene.scene.restart(data);
  });
  return true;
}

// Kembali di Kota Jeruk: buang gambar pantai kecuali Kapal Super (sekitar 4-5 MB memori gambar kembali bebas).
export function dropBeachExtras(scene){
  const tx = scene.textures;
  for (const k of [...ART4_KEYS, ...ART5_KEYS]) if (!BOAT_KEYS.includes(k) && tx.exists(k)) tx.remove(k);
}
