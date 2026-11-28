// Topi hadiah dari peti harta. Digambar sendiri dengan Graphics dalam satuan tokoh (tinggi tokoh = 250),
// titik (0,0) = dasar topi di puncak kepala. Beberapa topi punya bagian yang bergerak (baling-baling, telinga kelinci).
import { data, saveNow } from "./progress.js";
import { wornCape } from "./capes.js";

const L = 0x2B2350, W5 = 5;
export const HATS = [
  { key: "pesta", name: "topi pesta" },
  { key: "baling", name: "topi baling-baling" },
  { key: "bunga", name: "mahkota bunga" },
  { key: "koboi", name: "topi koboi" },
  { key: "koki", name: "topi koki" },
  { key: "penyihir", name: "topi penyihir" },
  { key: "kelinci", name: "telinga kelinci" },
  { key: "mahkota", name: "mahkota raja", boss: true }
];
const CHEST_HATS = HATS.filter(h => !h.boss);

// Topi yang sudah dimiliki: satu dari setiap peti yang dibuka, mahkota dari mengalahkan bos.
export function ownedHats(d){
  const out = CHEST_HATS.slice(0, Math.min(CHEST_HATS.length, d.chests || 0)).map(h => HATS.indexOf(h));
  if ((d.boss || 0) > 0) out.push(HATS.findIndex(h => h.boss));
  return out;
}
// Peti ke-n (mulai 1) memberi topi ini; setelah semua topi didapat, peti memberi kilau saja (null).
export const hatFromChest = n => n >= 1 && n <= CHEST_HATS.length ? HATS.indexOf(CHEST_HATS[n - 1]) : null;
export const wornHat = game => { const d = data(game); return d && d.hat > 0 && ownedHats(d).includes(d.hat - 1) ? d.hat - 1 : -1; };
export function setWorn(game, idx){ const d = data(game); d.hat = idx >= 0 ? idx + 1 : 0; saveNow(game); }
// Ganti ke topi berikutnya yang dimiliki (lalu tanpa topi). Hasil: indeks topi baru atau -1.
export function nextHat(game){
  const d = data(game), own = ownedHats(d), cur = wornHat(game);
  const k = own.indexOf(cur), nx = k < 0 ? (own.length ? own[0] : -1) : (k + 1 < own.length ? own[k + 1] : -1);
  setWorn(game, nx);
  return nx;
}

// Membuat gambar topi. Hasilnya Container; .anim(t) dipanggil setiap bingkai untuk bagian yang bergerak.
export function drawHat(scene, idx){
  const c = scene.add.container(0, 0), g = scene.add.graphics();
  c.add(g); c.anim = null;
  const key = HATS[idx] && HATS[idx].key;
  g.lineStyle(W5, L, 1);
  if (key === "pesta"){
    g.fillStyle(0xFF8FB1, 1); g.fillTriangle(-34, 4, 34, 4, 4, -92); g.strokeTriangle(-34, 4, 34, 4, 4, -92);
    g.fillStyle(0xFFD23F, 1); g.fillTriangle(-21, -30, 23, -30, 12, -56); g.fillTriangle(-30, -6, 31, -6, 25, -18);
    g.fillStyle(0x5BC0F8, 1); [[-12, -12], [14, -40], [2, -70]].forEach(([x, y]) => g.fillCircle(x, y, 5));
    const pom = scene.add.circle(4, -96, 12, 0xFFD23F).setStrokeStyle(W5, L); c.add(pom);
    c.anim = t => { pom.setScale(1 + Math.sin(t * 9) * 0.08); };
  } else if (key === "baling"){
    g.fillStyle(0x5BC0F8, 1); g.slice(0, 4, 40, Math.PI, 0, false); g.fillPath();
    g.beginPath(); g.arc(0, 4, 40, Math.PI, 0, false); g.strokePath(); g.lineBetween(-40, 4, 40, 4);
    g.fillStyle(0xFFD23F, 1); g.slice(0, 4, 40, Math.PI * 1.33, Math.PI * 1.66, false); g.fillPath();
    g.fillStyle(0xFF5A5A, 1); g.slice(0, 4, 40, Math.PI, Math.PI * 1.33, false); g.fillPath();
    g.slice(0, 4, 40, Math.PI * 1.66, Math.PI * 2, false); g.fillPath();
    g.lineStyle(W5, L, 1); g.beginPath(); g.arc(0, 4, 40, Math.PI, 0, false); g.strokePath();
    g.fillStyle(L, 1); g.fillRect(-3, -50, 6, 16);
    const prop = scene.add.graphics(); prop.y = -52; c.add(prop);
    prop.fillStyle(0xFF8A1F, 1); prop.lineStyle(4, L, 1);
    prop.fillEllipse(-26, 0, 50, 13); prop.strokeEllipse(-26, 0, 50, 13); prop.fillEllipse(26, 0, 50, 13); prop.strokeEllipse(26, 0, 50, 13);
    prop.fillStyle(0xFFD23F, 1); prop.fillCircle(0, 0, 7); prop.strokeCircle(0, 0, 7);
    c.anim = t => { prop.scaleX = Math.cos(t * 16); };
  } else if (key === "bunga"){
    g.lineStyle(7, 0x4FA84A, 1); g.beginPath(); g.arc(0, 30, 52, Math.PI * 1.12, Math.PI * 1.88, false); g.strokePath();
    const cols = [0xFF8FB1, 0xFFD23F, 0xA879F0, 0xFF8A1F, 0x5BC0F8];
    const fl = [];
    cols.forEach((col, k) => {
      const a = Math.PI * (1.16 + k * 0.17), x = Math.cos(a) * 52, y = 30 + Math.sin(a) * 52;
      const f = scene.add.container(x, y), fg = scene.add.graphics();
      fg.fillStyle(col, 1); fg.lineStyle(3.5, L, 1);
      for (let p = 0; p < 5; p++){ const q = p * Math.PI * 0.4; fg.fillCircle(Math.cos(q) * 9, Math.sin(q) * 9, 8); fg.strokeCircle(Math.cos(q) * 9, Math.sin(q) * 9, 8); }
      fg.fillStyle(0xFFF4E0, 1); fg.fillCircle(0, 0, 7); fg.strokeCircle(0, 0, 7);
      f.add(fg); c.add(f); fl.push(f);
    });
    c.anim = t => fl.forEach((f, k) => { f.angle = Math.sin(t * 2.2 + k) * 14; });
  } else if (key === "koboi"){
    g.fillStyle(0xB5703A, 1); g.fillEllipse(0, 0, 130, 26); g.strokeEllipse(0, 0, 130, 26);
    g.fillRoundedRect(-34, -52, 68, 54, 18); g.strokeRoundedRect(-34, -52, 68, 54, 18);
    g.fillStyle(0xFF5A5A, 1); g.fillRect(-34, -14, 68, 11); g.lineBetween(-34, -14, 34, -14); g.lineBetween(-34, -3, 34, -3);
    const st = scene.add.star(0, -30, 5, 6, 13, 0xFFD23F).setStrokeStyle(3, L); c.add(st);
    c.anim = t => { st.angle = Math.sin(t * 3) * 12; };
  } else if (key === "koki"){
    g.fillStyle(0xffffff, 1);
    [[-24, -46, 26], [24, -46, 26], [0, -64, 30]].forEach(([x, y, r]) => { g.fillCircle(x, y, r); g.strokeCircle(x, y, r); });
    g.fillRect(-36, -40, 72, 44); g.strokeRect(-36, -40, 72, 44);
    g.fillStyle(0xffffff, 1); [[-24, -46, 22], [24, -46, 22], [0, -62, 26]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    g.lineStyle(3, 0xC9CFDA, 1); g.lineBetween(-14, -30, -14, 0); g.lineBetween(14, -30, 14, 0);
    c.anim = t => { g.scaleY = 1 + Math.sin(t * 4) * 0.04; };
  } else if (key === "penyihir"){
    g.fillStyle(0xA879F0, 1); g.fillEllipse(0, 0, 120, 24); g.strokeEllipse(0, 0, 120, 24);
    g.fillTriangle(-38, -2, 38, -2, 18, -110); g.strokeTriangle(-38, -2, 38, -2, 18, -110);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-36, -18, 70, 12); g.strokeRect(-36, -18, 70, 12);
    const s1 = scene.add.star(2, -52, 5, 5, 11, 0xFFD23F).setStrokeStyle(3, L), s2 = scene.add.star(16, -82, 5, 3, 7, 0xffffff).setStrokeStyle(2.5, L);
    c.add([s1, s2]);
    c.anim = t => { s1.setScale(1 + Math.sin(t * 5) * 0.2); s2.setAlpha(0.6 + Math.sin(t * 7) * 0.4); };
  } else if (key === "kelinci"){
    const ear = side => {
      const e = scene.add.container(side * 22, 4), eg = scene.add.graphics();
      eg.fillStyle(0xffffff, 1); eg.lineStyle(W5, L, 1); eg.fillEllipse(0, -46, 30, 92); eg.strokeEllipse(0, -46, 30, 92);
      eg.fillStyle(0xFF8FB1, 1); eg.fillEllipse(0, -46, 14, 66);
      e.add(eg); c.add(e); return e;
    };
    const a = ear(-1), b = ear(1);
    g.fillStyle(0xFF8FB1, 1); g.fillRoundedRect(-44, -4, 88, 12, 6); g.strokeRoundedRect(-44, -4, 88, 12, 6);
    c.bringToTop(g);
    c.anim = t => { a.angle = -10 + Math.sin(t * 3.4) * 9; b.angle = 10 + Math.sin(t * 3.4 + 1.3) * 9; };
  } else if (key === "mahkota"){
    g.fillStyle(0xFFD23F, 1);
    g.beginPath(); g.moveTo(-40, 4); g.lineTo(-44, -44); g.lineTo(-22, -20); g.lineTo(0, -56); g.lineTo(22, -20); g.lineTo(44, -44); g.lineTo(40, 4); g.closePath(); g.fillPath(); g.strokePath();
    g.fillStyle(0xFF5A5A, 1); g.fillCircle(0, -14, 8); g.strokeCircle(0, -14, 8);
    g.fillStyle(0x5BC0F8, 1); g.fillCircle(-26, -6, 6); g.fillCircle(26, -6, 6);
    const shine = scene.add.star(-30, -36, 4, 2, 9, 0xffffff); c.add(shine);
    c.anim = t => { const k = (t * 0.7) % 1; shine.setAlpha(k < 0.3 ? Math.sin(k / 0.3 * Math.PI) : 0); shine.angle = t * 90; };
  }
  return c;
}

// Topi kecil sebagai ikon tombol (ukuran h piksel).
export function hatIcon(scene, idx, h){
  const c = drawHat(scene, idx); c.setScale(h / 120);
  const tick = (time) => { if (c.active && c.anim) c.anim(time / 1000); };
  scene.events.on("update", tick); c.once("destroy", () => scene.events.off("update", tick));
  return c;
}

// Pasang baju pahlawan yang sedang dipakai: topi (kalau ada) dan warna jubah. Dipanggil otomatis oleh rig() untuk pahlawan.
export function wearHat(scene, c){
  const i = wornHat(scene.game);
  c.setHat(i >= 0 ? drawHat(scene, i) : null);
  if (c.setCape) c.setCape(wornCape(scene.game));
  return i;
}
// Lepas semua (untuk tokoh yang bukan pahlawan, misalnya setelah anak mengganti pahlawan di Home).
export function takeOff(c){ c.setHat(null); if (c.setCape) c.setCape(0); }
