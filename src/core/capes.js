// Warna jubah pahlawan. Enam warna bebas dipilih sejak awal; dua jubah istimewa didapat dari bos:
// jubah emas dari Raja Nyamuk (bos ke-2) dan jubah pelangi dari Robot Karat (bos ke-3).
// Teksturnya dibuat di art.js (kidCape_<key>, marsCape_<key>). Simpanan: d.cape = indeks jubah yang dipakai.
import { data, saveNow } from "./progress.js";

export const CAPES = [
  { key: "oranye", name: "jubah oranye", col: 0xFF8A1F },
  { key: "merah", name: "jubah merah", col: 0xFF5A5A },
  { key: "merahMuda", name: "jubah merah muda", col: 0xFF8FB1 },
  { key: "ungu", name: "jubah ungu", col: 0xA879F0 },
  { key: "biru", name: "jubah biru", col: 0x2F7BEA },
  { key: "hijau", name: "jubah hijau", col: 0x4FA84A },
  { key: "emas", name: "jubah emas", col: 0xFFD23F, boss: 2 },
  { key: "pelangi", name: "jubah pelangi", col: 0x7ED36B, boss: 3 }
];
// boss: jumlah bos yang harus dikalahkan dulu (d.boss).
export const ownedCapes = d => CAPES.map((c, i) => i).filter(i => !CAPES[i].boss || (d.boss || 0) >= CAPES[i].boss);
export const wornCape = game => { const d = data(game); const i = d && Number.isInteger(d.cape) ? d.cape : 0; return d && ownedCapes(d).includes(i) ? i : 0; };
export function setCape(game, i){ const d = data(game); d.cape = i; saveNow(game); }
export const capeKey = (type, i) => (type === "kid" ? "kidCape" : "marsCape") + (i > 0 ? "_" + CAPES[i].key : "");
