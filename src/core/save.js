// Simpanan progres di perangkat (localStorage). Tidak ada data anak yang dikirim ke mana pun.
import { clamp } from "./difficulty.js";
import { LEVELS, emptyLevels, levelsFromTier } from "./levels.js";
import { cleanAlbum } from "./stickers.js";

const KEY = "sm2";
// Semua misi di Kota Jeruk. Urutan ini juga urutan rumah di kota.
export const MISSIONS = ["nyamuk", "bola", "musik", "balon", "makan", "bebek", "kereta", "terbang", "dapur", "tiru", "jejak", "gigi", "umpet", "warna", "gambar", "puzzle", "pola", "kartu", "lari", "labirin"];
// Permainan khas Dunia 2 Pantai Ceria: tidak ada di jalan Kota Jeruk, dibuka dari Home Pantai (lihat city.js).
export const BEACH_MISSIONS = ["penyu"];
export const ALL_MISSIONS = [...MISSIONS, ...BEACH_MISSIONS];
const each = f => Object.fromEntries(ALL_MISSIONS.map(m => [m, f(m)]));
export const DEFAULTS = () => ({
  v: 1,
  stars: 0,
  tiers: each(() => 1),
  wins: each(() => 0),
  track: each(() => ({ wins: 0, fails: 0 })),
  levels: each(() => emptyLevels()),
  album: [],
  albumSeen: 0,
  settings: { sfx: true, music: true, voice: true, english: false, hero: "mars", mode: "biasa", rest: true },
  // Peta petualangan: peti hadiah yang sudah dibuka, bos mini yang sudah dikalahkan, rekor waktu pribadi (detik).
  chests: 0,
  boss: 0,
  best: {},
  hat: 0,          // topi yang dipakai (0 = tanpa topi, n = topi ke n-1 di hats.js)
  cape: 0,         // warna jubah (indeks di capes.js; 0 = oranye)
  world: 1,        // dunia terakhir: 1 Kota Jeruk, 2 Pantai Ceria (lihat world.js)
  beach: 0,        // stiker Pantai yang sudah didapat (lihat world.js, BEACH_STICKERS)
  trips: 0,        // berapa kali Kapal Super sudah berlayar (perjalanan pertama lebih panjang)
  openSeen: null   // tempat bermain yang sudah anak lihat terbuka (null = belum dicatat; diisi diam-diam pertama kali)
});

// Bersihkan data apa pun yang dibaca, supaya data rusak tidak membuat game macet.
export function sanitize(raw){
  const d = DEFAULTS();
  if (!raw || typeof raw !== "object") return d;
  const n = x => (Number.isFinite(Number(x)) && Number(x) >= 0) ? Math.floor(Number(x)) : 0;
  d.stars = Math.min(n(raw.stars), 99999);
  for (const m of ALL_MISSIONS){
    if (raw.tiers) d.tiers[m] = clamp(raw.tiers[m]);
    if (raw.wins) d.wins[m] = n(raw.wins[m]);
    // Bintang terbaik per level. Simpanan lama tanpa level: buka level sesuai tingkat yang sudah dicapai.
    if (raw.levels && Array.isArray(raw.levels[m])) for (let i = 0; i < LEVELS; i++) d.levels[m][i] = Math.min(3, n(raw.levels[m][i]));
    else if (raw.tiers) d.levels[m] = levelsFromTier(d.tiers[m]);
    if (raw.track && raw.track[m]){
      d.track[m].wins = Math.min(n(raw.track[m].wins), 2);
      d.track[m].fails = Math.min(n(raw.track[m].fails), 1);
    }
  }
  d.album = cleanAlbum(raw.album);
  d.albumSeen = Math.min(n(raw.albumSeen), 999);
  if (raw.settings) for (const k of ["sfx", "music", "voice", "english", "rest"]) if (typeof raw.settings[k] === "boolean") d.settings[k] = raw.settings[k];
  if (raw.settings && raw.settings.hero === "kid") d.settings.hero = "kid";
  if (raw.settings && ["kecil", "biasa", "jagoan"].includes(raw.settings.mode)) d.settings.mode = raw.settings.mode;
  d.chests = Math.min(n(raw.chests), 999);
  d.boss = Math.min(n(raw.boss), 999);
  d.hat = Math.min(n(raw.hat), 20);
  d.cape = Math.min(n(raw.cape), 20);
  d.world = raw.world === 2 ? 2 : 1;
  d.trips = Math.min(n(raw.trips), 9999);
  d.beach = Math.min(n(raw.beach), 10);
  if (Array.isArray(raw.openSeen)) d.openSeen = MISSIONS.filter(m => raw.openSeen.includes(m));
  if (raw.best && typeof raw.best === "object") for (const [k, v] of Object.entries(raw.best).slice(0, 400)) if (/^[a-z]+\d{1,2}[a-z]?$/.test(k) && n(v) > 0) d.best[k] = Math.min(n(v), 9999);
  return d;
}

export function load(storage){
  storage = storage || safeStorage();
  try { return sanitize(JSON.parse(storage.getItem(KEY) || "null")); }
  catch (e) { return DEFAULTS(); }
}

export function save(data, storage){
  storage = storage || safeStorage();
  try { storage.setItem(KEY, JSON.stringify(sanitize(data))); return true; }
  catch (e) { return false; }
}

export function reset(storage){
  storage = storage || safeStorage();
  try { storage.removeItem(KEY); } catch (e) {}
  return DEFAULTS();
}

function safeStorage(){
  try { const s = globalThis.localStorage; s.getItem("x"); return s; }
  catch (e) {
    const mem = {};
    return { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  }
}

// Hadiah kota: setiap N bintang membuka satu hiasan baru di Kota Jeruk.
export const DECOR_EVERY = 5;
export const DECOR = ["pohon jeruk", "tumpukan jeruk", "balon", "bunga", "pohon jeruk", "pelangi", "balon", "bunga"];
export function unlockedDecor(stars){ return Math.min(DECOR.length, Math.floor(stars / DECOR_EVERY)); }
