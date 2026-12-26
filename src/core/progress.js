// Menyimpan hasil satu ronde: bintang, tingkat kesulitan adaptif, dan jumlah kemenangan.
import { save, unlockedDecor } from "./save.js";
import { createTracker, record } from "./difficulty.js";
import { stickerCount, BEACH_BASE } from "./stickers.js";
import { inBeach, beachWin } from "./world.js";
import { recordLevel, unlockedLevel, tierOfLevel, paramsFor } from "./levels.js";

export function data(game){ return game.registry.get("save"); }

// result: "win" | "fail" | "ok" (ok = tidak mengubah tingkat). stars: 1 sampai 3.
export function finishRound(game, mission, stars, result){
  const d = data(game);
  const L = playLevel(game, mission);
  const before = unlockedDecor(d.stars), stickersBefore = stickerCount(d.levels);
  // Anak kecil tidak boleh terjebak: kalau level yang sama belum berhasil dua kali berturut-turut, yang kedua dihitung lulus.
  const fails = game.registry.get("fails") || {}, key = mission + L;
  let res = result;
  if (result === "fail"){ fails[key] = (fails[key] || 0) + 1; if (fails[key] >= 2){ res = "ok"; fails[key] = 0; } }
  else fails[key] = 0;
  game.registry.set("fails", fails);
  const unlocked = recordLevel(d.levels[mission], L, stars, res);
  // Tingkat ikut level tertinggi yang terbuka (dipakai simpanan lama dan uji).
  d.tiers[mission] = tierOfLevel(unlockedLevel(d.levels[mission]));
  d.stars += stars;
  d.wins[mission] += 1;
  // Mode Jagoan: catat waktu ronde dan rekor pribadi per level (detik, makin cepat makin baik).
  const st = game.registry.get("roundStart");
  game.registry.set("lastRecord", null);
  if (mode(d) === "jagoan" && st && st.mission === mission && timed(mission)){
    const secs = Math.max(1, Math.round((Date.now() - st.t) / 1000)), key = mission + L, best = d.best[key] || 0;
    const record = res !== "fail" && (!best || secs < best);
    if (record) d.best[key] = secs;
    game.registry.set("lastRecord", { mission, level: L, secs, best, record });
  }
  // Pantai Ceria: setiap ronde yang berhasil di pantai memberi satu stiker Pantai (paling banyak 10).
  const beachNew = res !== "fail" && inBeach(game) ? beachWin(d) : -1;
  save(d);
  const cityNew = stickerCount(d.levels) > stickersBefore ? stickersBefore : -1;
  return { level: L, unlocked, changed: unlocked ? 1 : 0, stars, passed: res !== "fail", newDecor: unlockedDecor(d.stars) > before,
    newSticker: cityNew >= 0 ? cityNew : beachNew >= 0 ? BEACH_BASE + beachNew : -1,
    // Satu ronde bisa memberi stiker Kota dan stiker Pantai sekaligus: perayaan menunjukkan keduanya berurutan.
    newStickers: [cityNew, beachNew >= 0 ? BEACH_BASE + beachNew : -1].filter(i => i >= 0) };
}

// Level yang sedang dimainkan: yang dipilih di peta level, atau level terbaru yang terbuka.
export function playLevel(game, mission){
  const p = game.registry.get("play"), d = data(game);
  const top = unlockedLevel(d.levels[mission]);
  const L = p && p.mission === mission ? p.level : top;
  return Math.max(1, Math.min(top, L | 0 || 1));
}

// Dipanggil di awal setiap misi: tentukan level, tingkat, dan parameternya.
export function setupLevel(scene, mission, TIERS, step){
  const L = playLevel(scene.game, mission);
  scene.game.registry.set("play", { mission, level: L });
  scene.game.registry.set("roundStart", { mission, t: Date.now() });
  // Mode tantangan dari area orang tua: Kecil memakai aturan dua level lebih mudah, Jagoan dua level lebih sulit.
  const eff = Math.max(1, Math.min(10, L + MODE_SHIFT[mode(data(scene.game))]));
  const { tier, P } = paramsFor(TIERS, eff, step);
  scene.level = L; scene.tier = tier; scene.P = P;
  return P;
}

export const MODE_SHIFT = { kecil: -2, biasa: 0, jagoan: 2 };
export const mode = d => (d && d.settings && MODE_SHIFT[d.settings.mode] !== undefined) ? d.settings.mode : "biasa";
export const modeOf = game => mode(data(game));
// Permainan kreatif (mewarnai, menggambar) tidak diberi stopwatch.
export const timed = m => m !== "warna" && m !== "gambar";

export function saveNow(game){ save(data(game)); }
