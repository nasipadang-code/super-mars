// Menyimpan hasil satu ronde: bintang, tingkat kesulitan adaptif, dan jumlah kemenangan.
import { save, unlockedDecor } from "./save.js";
import { createTracker, record } from "./difficulty.js";

export function data(game){ return game.registry.get("save"); }

// result: "win" | "fail" | "ok" (ok = tidak mengubah tingkat). stars: 1 sampai 3.
export function finishRound(game, mission, stars, result){
  const d = data(game);
  const tr = createTracker(d.tiers[mission]);
  tr.wins = d.track[mission].wins; tr.fails = d.track[mission].fails;
  const before = unlockedDecor(d.stars);
  const { tier, changed } = record(tr, result);
  d.tiers[mission] = tier;
  d.track[mission] = { wins: tr.wins, fails: tr.fails };
  d.stars += stars;
  d.wins[mission] += 1;
  save(d);
  return { tier, changed, stars, newDecor: unlockedDecor(d.stars) > before };
}

export function saveNow(game){ save(data(game)); }
