// Tingkat kesulitan adaptif. Murni logika supaya bisa diuji di node.
// Aturan GDD: 3 keberhasilan beruntun -> naik satu tingkat; 2 kegagalan beruntun -> turun satu tingkat.
export const MIN_TIER = 1;
export const MAX_TIER = 5;

export function createTracker(tier){
  return { tier: clamp(tier || 1), wins: 0, fails: 0 };
}

// result: "win" (ronde selesai dengan baik) atau "fail" (ronde terasa berat: banyak yang lolos).
// Mengembalikan { tier, changed: -1|0|1 }.
export function record(tracker, result){
  let changed = 0;
  if (result === "win"){
    tracker.wins++; tracker.fails = 0;
    if (tracker.wins >= 3 && tracker.tier < MAX_TIER){ tracker.tier++; tracker.wins = 0; changed = 1; }
  } else if (result === "fail"){
    tracker.fails++; tracker.wins = 0;
    if (tracker.fails >= 2 && tracker.tier > MIN_TIER){ tracker.tier--; tracker.fails = 0; changed = -1; }
  }
  return { tier: tracker.tier, changed };
}

export function clamp(t){
  t = Math.round(Number(t) || 1);
  return Math.max(MIN_TIER, Math.min(MAX_TIER, t));
}
