// Album Stiker: hadiah yang bisa dimainkan. Setiap level yang pertama kali lulus memberi satu stiker baru (urutan tetap).
// Tidak ada kotak misteri, hitung mundur, atau pembelian: stiker hanya untuk ditempel dan dimainkan di papan.
// Murni logika supaya bisa diuji di node.
export const STICKERS = [
  { k: "catOrange", h: "catOrangeHappy", a: "cat", n: "Kucing oranye" },
  { k: "duck", h: "duckHappy", a: "duck", n: "Bebek" },
  { k: "fruit_jeruk", a: "fruit", n: "Jeruk" },
  { k: "ball", a: "ball", n: "Bola" },
  { k: "balloon_merah", a: "balloon", n: "Balon merah" },
  { k: "butterfly", a: "fly", n: "Kupu-kupu" },
  { k: "sun", a: "spin", n: "Matahari" },
  { k: "catWhite", h: "catWhiteHappy", a: "cat", n: "Kucing putih" },
  { k: "engine", a: "engine", n: "Kereta" },
  { k: "fruit_apel", a: "fruit", n: "Apel" },
  { k: "shape_bintang", a: "spin", n: "Bintang" },
  { k: "balloon_biru", a: "balloon", n: "Balon biru" },
  { k: "tree", a: "tree", n: "Pohon jeruk" },
  { k: "catBlack", h: "catBlackHappy", a: "cat", n: "Kucing hitam" },
  { k: "fruit_pisang", a: "fruit", n: "Pisang" },
  { k: "cloud", a: "cloud", n: "Awan" },
  { k: "shape_hati", a: "spin", n: "Hati" },
  { k: "balloon_kuning", a: "balloon", n: "Balon kuning" },
  { k: "fruit_anggur", a: "fruit", n: "Anggur" },
  { k: "mars", h: "marsHappy", a: "cat", n: "Super Mars" },
  { k: "balloon_hijau", a: "balloon", n: "Balon hijau" },
  { k: "fruit_pir", a: "fruit", n: "Pir" },
  { k: "shape_lingkaran", a: "spin", n: "Lingkaran" },
  { k: "balloon_ungu", a: "balloon", n: "Balon ungu" },
  { k: "kid", a: "kid", n: "Super L" },
  { k: "shape_kotak", a: "spin", n: "Kotak" },
  { k: "balloon_oranye", a: "balloon", n: "Balon oranye" }
];
// Stiker tambahan supaya hadiah tidak berhenti setelah 27 level. Urutan dicampur supaya tiap stiker baru terasa berbeda.
const BENTUK = { lingkaran: "Lingkaran", bintang: "Bintang", hati: "Hati", kotak: "Kotak" };
const WARNA = [["biru", "biru"], ["hijau", "hijau"], ["merah", "merah"], ["kuning", "kuning"], ["ungu", "ungu"]];
const extra = [
  [{ k: "mosquito", h: "mosquitoDizzy", a: "fly", n: "Nyamuk lucu" }, { k: "houseNyamuk", a: "spin", n: "Rumah Nyamuk" }, { k: "crateBlue", a: "ball", n: "Peti biru" }, { k: "storm", h: "stormDizzy", a: "cloud", n: "Awan petir" }],
  [{ k: "marsWow", h: "marsHappy", a: "cat", n: "Mars kaget" }, { k: "houseBola", a: "spin", n: "Rumah Bola" }, { k: "crateGreen", a: "ball", n: "Peti hijau" }, { k: "duckWow", h: "duckHappy", a: "duck", n: "Bebek kaget" }],
  [{ k: "houseBalon", a: "spin", n: "Rumah Balon" }, { k: "cratePink", a: "ball", n: "Peti merah muda" }, { k: "houseBebek", a: "spin", n: "Rumah Bebek" }, { k: "crateYellow", a: "ball", n: "Peti kuning" }],
  [{ k: "houseKereta", a: "spin", n: "Rumah Kereta" }, { k: "houseTerbang", a: "spin", n: "Rumah Terbang" }, { k: "houseDapur", a: "spin", n: "Rumah Dapur" }, { k: "houseJejak", a: "spin", n: "Rumah Jejak" }]
];
const shapes = [];
for (const [w, wn] of WARNA) for (const b of Object.keys(BENTUK)) shapes.push({ k: `shapeC_${b}_${w}`, a: "spin", n: `${BENTUK[b]} ${wn}` });
// Satu barang istimewa, lalu beberapa bentuk warna, bergantian.
for (let i = 0; i < 16 || shapes.length; i++){
  const row = extra[(i / 4) | 0];
  if (row && row[i % 4]) STICKERS.push(row[i % 4]);
  STICKERS.push(...shapes.splice(0, row && row[i % 4] ? 1 : 2));
  if (!row && !shapes.length) break;
}
export const MAX_PLACED = 40;

// Stiker Pantai Ceria (Dunia 2): nomornya mulai BEACH_BASE supaya tidak bertabrakan dengan stiker Kota Jeruk.
// Satu stiker untuk setiap ronde yang dimenangkan di pantai (lihat world.js beachWin), urutan tetap.
// Gambarnya dari art4.js dan art5.js (dimuat oleh album/perayaan bila perlu).
export const BEACH_BASE = 1000;
export const PANTAI = [
  { k: "crab", h: "crabPinch", a: "kid", n: "Kepiting" },
  { k: "shellOpen", a: "spin", n: "Kerang mutiara" },
  { k: "gull", a: "fly", n: "Burung camar" },
  { k: "castle", a: "spin", n: "Istana pasir" },
  { k: "h_penyu", h: "h_penyuO", a: "kid", n: "Penyu" },
  { k: "palm", a: "balloon", n: "Pohon kelapa" },
  { k: "coconut", a: "ball", n: "Kelapa" },
  { k: "h_paus", h: "h_pausO", a: "kid", n: "Paus" },
  { k: "h_duyung", h: "h_duyungO", a: "kid", n: "Duyung" },
  { k: "boatAwake", a: "engine", n: "Kapal Super" }
];
export const isBeachSticker = i => i >= BEACH_BASE && i < BEACH_BASE + PANTAI.length;
export const stickerAt = i => isBeachSticker(i) ? PANTAI[i - BEACH_BASE] : STICKERS[i];
// Daftar stiker yang sudah didapat: stiker Kota Jeruk dulu, lalu stiker Pantai.
export function ownedStickers(levels, beach){
  const out = [];
  for (let i = 0; i < stickerCount(levels); i++) out.push(i);
  for (let i = 0; i < Math.min(PANTAI.length, beach || 0); i++) out.push(BEACH_BASE + i);
  return out;
}

// Jumlah stiker yang sudah didapat = jumlah level yang sudah lulus di semua permainan (paling banyak sebanyak stiker).
export function stickerCount(levels){
  let n = 0;
  for (const m in levels) for (const s of levels[m] || []) if (s > 0) n++;
  return Math.min(STICKERS.length, n);
}

// Stiker yang ditempel: indeks stiker, letak (bagian dari lebar/tinggi papan), besar dan kemiringan.
export function cleanAlbum(raw){
  if (!Array.isArray(raw)) return [];
  const num = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
  return raw.slice(-MAX_PLACED).filter(p => p && Number.isInteger(p.i) && p.i >= 0 && (p.i < STICKERS.length || isBeachSticker(p.i)))
    .map(p => ({ i: p.i, x: num(p.x, 0, 1, 0.5), y: num(p.y, 0, 1, 0.5), s: num(p.s, 0.6, 1.6, 1), r: num(p.r, -30, 30, 0) }));
}
