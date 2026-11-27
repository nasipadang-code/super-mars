// Menyimpan hasil satu ronde: bintang, tingkat kesulitan adaptif, dan jumlah kemenangan.
import { save, unlockedDecor } from "./save.js";
import { createTracker, record } from "./difficulty.js";
import { stickerCount } from "./stickers.js";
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
  save(d);
  return { level: L, unlocked, changed: unlocked ? 1 : 0, stars, passed: res !== "fail", newDecor: unlockedDecor(d.stars) > before,
    newSticker: stickerCount(d.levels) > stickersBefore ? stickersBefore : -1 };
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
  const { tier, P } = paramsFor(TIERS, L, step);
  scene.level = L; scene.tier = tier; scene.P = P;
  return P;
}

export function saveNow(game){ save(data(game)); }
