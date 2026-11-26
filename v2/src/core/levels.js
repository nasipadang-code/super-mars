// Level per permainan: 10 level, terbuka satu per satu. Murni logika supaya bisa diuji di node.
// Level 1-2 memakai tingkat 1, level 3-4 tingkat 2, dan seterusnya. Level genap adalah versi "naik sedikit"
// dari level ganjil sebelumnya (fungsi step dari tiap misi), jadi kesulitan naik pelan dan rata.
export const LEVELS = 10;
export const tierOfLevel = L => Math.min(5, Math.max(1, Math.ceil(L / 2)));

// Bintang terbaik per level (0 = belum lulus). Level yang bisa dimainkan: semua yang sudah lulus + satu berikutnya.
export function unlockedLevel(best){
  let n = 1;
  for (let i = 0; i < LEVELS; i++){ if ((best && best[i]) > 0) n = Math.min(LEVELS, i + 2); else break; }
  return n;
}

export function emptyLevels(){ return Array(LEVELS).fill(0); }

// Simpanan lama hanya punya tingkat 1-5. Level sebelum tingkat itu dianggap lulus dengan 1 bintang.
export function levelsFromTier(tier){
  const b = emptyLevels();
  for (let i = 0; i < (tier - 1) * 2 && i < LEVELS; i++) b[i] = 1;
  return b;
}

// Parameter satu level dari tabel tingkat misi.
export function paramsFor(TIERS, L, step){
  const tier = tierOfLevel(L);
  const base = { ...TIERS[tier - 1] };
  return { tier, P: (L % 2 === 0 && step) ? step(base, tier) : base };
}

// Mencatat hasil satu level. Lulus kalau hasilnya bukan "fail". Mengembalikan level yang baru terbuka (0 bila tidak ada).
export function recordLevel(best, L, stars, result){
  const before = unlockedLevel(best);
  if (result !== "fail") best[L - 1] = Math.max(best[L - 1] || 0, Math.max(1, Math.min(3, stars)));
  const after = unlockedLevel(best);
  return after > before ? after : 0;
}
