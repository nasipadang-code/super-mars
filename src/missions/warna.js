// Misi Mewarnai: pilih krayon, ketuk bagian gambar, catnya menyebar dari jari. Gambar yang selesai jadi hidup.
// Tingkat 1 bebas, 2 ikuti titik warna, 3 dengarkan pesanan Mars, 4 campur warna (kuning + biru = hijau),
// 5 pesanan yang harus dicampur dulu.
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize, confetti } from "../core/ui.js";
import { sfx, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { animateAlive } from "../core/alive.js";

export const PAINT = {
  merah: 0xFF5A5A, oranye: 0xFF9F1C, kuning: 0xFFD23F, hijau: 0x5CCB5F,
  biru: 0x3D8BFF, ungu: 0xA879F0, merahmuda: 0xFF8FB1, cokelat: 0xA0673A
};
export const PAINT_NAME = { merah: "merah", oranye: "oranye", kuning: "kuning", hijau: "hijau", biru: "biru", ungu: "ungu", merahmuda: "merah muda", cokelat: "cokelat" };
// Warna campuran: dua warna dasar yang membuatnya.
export const MIX = { oranye: ["merah", "kuning"], hijau: ["kuning", "biru"], ungu: ["merah", "biru"] };
export function mixOf(a, b){
  for (const k in MIX) if (MIX[k].includes(a) && MIX[k].includes(b) && a !== b) return k;
  return null;
}
const ALL8 = ["merah", "oranye", "kuning", "hijau", "biru", "ungu", "merahmuda", "cokelat"];
const MIXPAL = ["merah", "kuning", "biru", "merahmuda", "cokelat"];

export const TIERS = [
  { mode: "bebas", pal: ["merah", "kuning", "biru", "hijau"], minR: 2, maxR: 3 },
  { mode: "titik", pal: ALL8, minR: 3, maxR: 5 },
  { mode: "pesan", pal: ALL8, minR: 4, maxR: 6 },
  { mode: "campur", pal: MIXPAL, minR: 2, maxR: 4 },
  { mode: "pesancampur", pal: MIXPAL, minR: 4, maxR: 6 }
];
// Level genap: gambar dengan bagian lebih banyak (dan satu krayon tambahan di tingkat 1).
const STEP = P => ({ ...P, minR: P.minR + 1, maxR: P.maxR + 1, pal: P.mode === "bebas" ? [...P.pal, "oranye", "ungu"] : P.pal });
const ROUND = 2;

// ---------- gambar ----------
// Koordinat dalam kotak 200 x 200. Bentuk: c lingkaran, e elips (rx, ry), r kotak (sudut membulat rr), p segi banyak.
const C = (x, y, r) => ({ t: "c", x, y, r });
const E = (x, y, rx, ry) => ({ t: "e", x, y, rx, ry });
const R = (x, y, w, h, rr = 0) => ({ t: "r", x, y, w, h, rr });
const P = (...pts) => ({ t: "p", pts: pts.map(([x, y]) => ({ x, y })) });
// Pita lengkung pelangi.
const band = (cx, cy, r0, r1, n = 22) => {
  const pts = [];
  for (let i = 0; i <= n; i++){ const a = Math.PI + Math.PI * i / n; pts.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
  for (let i = n; i >= 0; i--){ const a = Math.PI + Math.PI * i / n; pts.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); }
  return P(...pts);
};
const rays = (cx, cy, r0, r1, n, w) => Array.from({ length: n }, (_, k) => {
  const a = k * Math.PI * 2 / n;
  return P([cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]);
});
const petals = (cx, cy, d, r, n) => Array.from({ length: n }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / n; return C(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r); });

// eyes: mata yang berkedip; smile: senyum [x, y, lebar]; alive: cara gambar hidup saat selesai.
export const PICTURES = [
  { key: "matahari", name: "matahari", alive: "putar", say: "Mataharinya berputar senang!",
    regions: [
      { n: "sinar", want: "oranye", s: rays(100, 100, 52, 94, 8, 0.24) },
      { n: "wajah", want: "kuning", s: [C(100, 100, 50)] }
    ], eyes: [[83, 92, 7], [117, 92, 7]], smile: [100, 110, 20] },
  { key: "ikan", name: "ikan", alive: "renang", say: "Ikannya berenang!",
    regions: [
      { n: "ekor", want: "oranye", s: [P([140, 100], [188, 62], [180, 100], [188, 138])] },
      { n: "sirip", want: "kuning", s: [P([66, 66], [100, 34], [122, 70])] },
      { n: "badan", want: "biru", s: [E(90, 102, 64, 44)] }
    ], eyes: [[58, 92, 8]], smile: [52, 114, 12] },
  { key: "balon", name: "balon", alive: "terbang", say: "Balonnya terbang!",
    regions: [
      { n: "balon kiri", want: "merah", s: [E(62, 76, 34, 40)] },
      { n: "balon kanan", want: "biru", s: [E(138, 70, 34, 40)] },
      { n: "balon tengah", want: "kuning", s: [E(100, 104, 34, 40)] }
    ], strings: [[62, 116, 100, 192], [138, 110, 100, 192], [100, 144, 100, 192]] },
  { key: "kupu", name: "kupu-kupu", alive: "kepak", say: "Kupu-kupunya terbang!",
    regions: [
      { n: "sayap atas", want: "ungu", s: [E(62, 72, 40, 34), E(138, 72, 40, 34)] },
      { n: "sayap bawah", want: "biru", s: [E(70, 132, 30, 28), E(130, 132, 30, 28)] },
      { n: "badan", want: "cokelat", s: [E(100, 104, 11, 56)] }
    ], eyes: [[94, 60, 4], [106, 60, 4]], antennae: true },
  { key: "pohon", name: "pohon jeruk", alive: "goyang", say: "Pohonnya bergoyang, jeruknya jatuh!",
    regions: [
      { n: "batang", want: "cokelat", s: [R(86, 116, 28, 76, 6)] },
      { n: "daun", want: "hijau", s: [C(100, 76, 50), C(60, 98, 34), C(140, 98, 34)] },
      { n: "jeruk", want: "oranye", s: [C(76, 76, 12), C(118, 60, 12), C(128, 104, 12), C(88, 112, 11)] }
    ] },
  { key: "bunga", name: "bunga", alive: "goyang", say: "Bunganya menari!",
    regions: [
      { n: "batang", want: "hijau", s: [R(94, 100, 12, 96, 5)] },
      { n: "daun", want: "hijau", s: [P([100, 160], [56, 134], [70, 170]), P([100, 146], [146, 122], [134, 158])] },
      { n: "kelopak", want: "merahmuda", s: petals(100, 70, 34, 24, 5) },
      { n: "tengah bunga", want: "kuning", s: [C(100, 70, 22)] }
    ], eyes: [[92, 66, 4], [108, 66, 4]], smile: [100, 76, 8] },
  { key: "roket", name: "roket", alive: "terbang", say: "Roketnya meluncur!",
    regions: [
      { n: "sayap", want: "merah", s: [P([72, 118], [38, 172], [76, 160]), P([128, 118], [162, 172], [124, 160])] },
      { n: "api", want: "oranye", s: [P([80, 160], [100, 198], [120, 160])] },
      { n: "badan roket", want: "biru", s: [P([100, 10], [128, 48], [130, 162], [70, 162], [72, 48])] },
      { n: "jendela", want: "kuning", s: [C(100, 80, 17)] }
    ] },
  { key: "rumah", name: "rumah", alive: "lompat", say: "Rumahnya melompat gembira!",
    regions: [
      { n: "tanah", want: "hijau", s: [R(6, 170, 188, 26, 10)] },
      { n: "dinding", want: "kuning", s: [R(40, 96, 120, 76)] },
      { n: "atap", want: "merah", s: [P([22, 102], [100, 34], [178, 102])] },
      { n: "pintu", want: "cokelat", s: [R(86, 124, 28, 48, 6)] },
      { n: "jendela", want: "biru", s: [R(52, 112, 24, 22, 3), R(124, 112, 24, 22, 3)] }
    ] },
  { key: "mobil", name: "mobil", alive: "jalan", say: "Mobilnya berjalan, brum brum!",
    regions: [
      { n: "atap", want: "kuning", s: [P([46, 104], [68, 58], [132, 58], [154, 104])] },
      { n: "badan mobil", want: "merah", s: [R(14, 100, 172, 52, 14)] },
      { n: "kaca", want: "biru", s: [P([62, 100], [76, 70], [124, 70], [138, 100])] },
      { n: "roda", want: "cokelat", s: [C(56, 154, 20), C(144, 154, 20)] },
      { n: "lampu", want: "oranye", s: [C(174, 118, 8)] }
    ], eyes: [[84, 86, 5], [116, 86, 5]] },
  { key: "kapal", name: "kapal", alive: "laut", say: "Kapalnya berlayar!",
    regions: [
      { n: "laut", want: "biru", s: [R(0, 160, 200, 40, 8)] },
      { n: "layar besar", want: "kuning", s: [P([106, 26], [106, 116], [168, 116])] },
      { n: "layar kecil", want: "merah", s: [P([96, 40], [96, 116], [46, 116])] },
      { n: "badan kapal", want: "cokelat", s: [P([24, 120], [176, 120], [152, 162], [48, 162])] },
      { n: "bendera", want: "hijau", s: [P([106, 10], [132, 18], [106, 26])] }
    ] },
  { key: "pelangi", name: "pelangi", alive: "kelip", say: "Pelanginya berkilau!",
    regions: [
      { n: "garis atas", want: "merah", s: [band(100, 168, 78, 96)] },
      { n: "garis kedua", want: "oranye", s: [band(100, 168, 60, 78)] },
      { n: "garis tengah", want: "kuning", s: [band(100, 168, 42, 60)] },
      { n: "garis keempat", want: "hijau", s: [band(100, 168, 24, 42)] },
      { n: "awan", want: "biru", s: [C(24, 170, 18), C(44, 162, 20), C(160, 166, 20), C(180, 172, 18)] }
    ] },
  { key: "kucing", name: "kucing", alive: "goyang", say: "Kucingnya mengeong! Meong!",
    regions: [
      { n: "telinga", want: "merahmuda", s: [P([40, 78], [52, 20], [90, 56]), P([160, 78], [148, 20], [110, 56])] },
      { n: "kepala", want: "oranye", s: [E(100, 108, 72, 62)] },
      { n: "topeng", want: "biru", s: [P([32, 92], [100, 80], [168, 92], [166, 116], [100, 106], [34, 116])] },
      { n: "hidung", want: "merahmuda", s: [P([90, 126], [110, 126], [100, 138])] },
      { n: "kalung", want: "kuning", s: [C(100, 172, 12)] }
    ], eyes: [[74, 100, 9], [126, 100, 9]], smile: [100, 146, 16] },
  { key: "kue", name: "kue ulang tahun", alive: "kelip", say: "Kuenya siap! Selamat ulang tahun!",
    regions: [
      { n: "piring", want: "biru", s: [E(100, 182, 88, 13)] },
      { n: "kue bawah", want: "merahmuda", s: [R(34, 122, 132, 58, 10)] },
      { n: "kue atas", want: "cokelat", s: [R(56, 84, 88, 42, 10)] },
      { n: "lilin", want: "ungu", s: [R(76, 50, 10, 34, 3), R(114, 50, 10, 34, 3)] },
      { n: "api lilin", want: "kuning", s: [E(81, 38, 7, 11), E(119, 38, 7, 11)] },
      { n: "ceri", want: "merah", s: [C(100, 76, 10)] }
    ] }
];

// ---------- bentuk: gambar, hit, titik tengah ----------
export function fillShape(g, s, dx = 0, dy = 0){
  if (s.t === "c") g.fillCircle(s.x - dx, s.y - dy, s.r);
  else if (s.t === "e") g.fillEllipse(s.x - dx, s.y - dy, s.rx * 2, s.ry * 2, 32);
  else if (s.t === "r") s.rr ? g.fillRoundedRect(s.x - dx, s.y - dy, s.w, s.h, s.rr) : g.fillRect(s.x - dx, s.y - dy, s.w, s.h);
  else g.fillPoints(s.pts.map(p => ({ x: p.x - dx, y: p.y - dy })), true);
}
export function strokeShape(g, s){
  if (s.t === "c") g.strokeCircle(s.x, s.y, s.r);
  else if (s.t === "e") g.strokeEllipse(s.x, s.y, s.rx * 2, s.ry * 2, 32);
  else if (s.t === "r") s.rr ? g.strokeRoundedRect(s.x, s.y, s.w, s.h, s.rr) : g.strokeRect(s.x, s.y, s.w, s.h);
  else g.strokePoints(s.pts, true, true);
}
export function shapeHit(s, x, y){
  if (s.t === "c") return (x - s.x) ** 2 + (y - s.y) ** 2 <= s.r * s.r;
  if (s.t === "e") return ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1;
  if (s.t === "r") return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  let inside = false; const p = s.pts;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++){
    if (((p[i].y > y) !== (p[j].y > y)) && (x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x)) inside = !inside;
  }
  return inside;
}
function center(s){
  if (s.t === "c" || s.t === "e") return { x: s.x, y: s.y, r: s.t === "c" ? s.r : Math.min(s.rx, s.ry) };
  if (s.t === "r") return { x: s.x + s.w / 2, y: s.y + s.h / 2, r: Math.min(s.w, s.h) / 2 };
  const n = s.pts.length, x = s.pts.reduce((a, p) => a + p.x, 0) / n, y = s.pts.reduce((a, p) => a + p.y, 0) / n;
  const xs = s.pts.map(p => p.x), ys = s.pts.map(p => p.y);
  return { x, y, r: Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 3 };
}
// Titik di dalam bentuk yang aman untuk diketuk (dipakai bot dan tangan petunjuk).
function inner(s){
  const c = center(s);
  if (shapeHit(s, c.x, c.y)) return c;
  for (const p of s.pts || []) { const q = { x: p.x * 0.7 + c.x * 0.3, y: p.y * 0.7 + c.y * 0.3 }; if (shapeHit(s, q.x, q.y)) return q; }
  return c;
}
function bbox(s){
  if (s.t === "c") return { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  if (s.t === "e") return { x0: s.x - s.rx, y0: s.y - s.ry, x1: s.x + s.rx, y1: s.y + s.ry };
  if (s.t === "r") return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.h };
  const xs = s.pts.map(p => p.x), ys = s.pts.map(p => p.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
// Titik bentuk s yang benar-benar terlihat (tidak tertutup bagian lain di atasnya), sedekat mungkin ke tengah.
// Contoh: tengah dinding rumah tertutup pintu, jadi titiknya digeser ke samping pintu.
export function visibleSpot(regions, s){
  const owner = regions.find(r => r.s.includes(s));
  const top = (x, y) => { for (let i = regions.length - 1; i >= 0; i--) if (regions[i].s.some(o => shapeHit(o, x, y))) return regions[i]; return null; };
  const c = inner(s);
  if (top(c.x, c.y) === owner) return c;
  const b = bbox(s), out = [];
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++){
    const x = b.x0 + (b.x1 - b.x0) * i / 12, y = b.y0 + (b.y1 - b.y0) * j / 12;
    if (!shapeHit(s, x, y) || top(x, y) !== owner) continue;
    // Jauhi tepi: titik yang tetangganya juga milik bagian ini lebih aman diketuk.
    const d = 3, safe = [[d, 0], [-d, 0], [0, d], [0, -d]].every(([u, v]) => top(x + u, y + v) === owner);
    out.push({ x, y, cost: (x - c.x) ** 2 + (y - c.y) ** 2 + (safe ? 0 : 1e6) });
  }
  out.sort((a, b2) => a.cost - b2.cost);
  return out[0] || c;
}

// Pilih gambar untuk satu level: jumlah bagian sesuai tingkat; tingkat campur butuh warna campuran.
export function choosePictures(P, n = ROUND){
  const mixMode = P.mode === "campur" || P.mode === "pesancampur";
  let ok = PICTURES.filter(p => p.regions.length >= P.minR && p.regions.length <= P.maxR);
  if (mixMode) ok = ok.filter(p => p.regions.some(r => MIX[r.want]) && p.regions.every(r => P.pal.includes(r.want) || MIX[r.want]));
  if (ok.length < n) ok = PICTURES.filter(p => p.regions.length <= P.maxR + 1 && (!mixMode || p.regions.some(r => MIX[r.want])));
  return Phaser.Utils.Array.Shuffle(ok.slice()).slice(0, n);
}

export class Warna extends Phaser.Scene {
  constructor(){ super("warna"); }

  create(){
    this.noTrail = true;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "warna", TIERS, STEP);
    this.firstTime = d.wins.warna === 0;
    this.mistakes = 0; this.doneCount = 0; this.done = false; this.busy = false; this.hand = null; this.pressing = false;
    this.talk = talker(this, 3500);
    this.queue = choosePictures(this.P);
    wipeIn(this);

    // Ruang seni: dinding kuning lembut, lantai kayu, kanvas di kuda-kuda.
    sky(this, 0xFFF3D6, 0xFFE0B2);
    const g = this.add.graphics();
    g.fillStyle(0xE9B07A, 1); g.fillRect(0, H * 0.88, W, H * 0.12);
    g.fillStyle(0xD99A62, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, H * 0.88, U * 0.6, H * 0.12);
    // Cipratan cat hiasan di dinding.
    const spl = [[0.06, 0.2, "merah"], [0.94, 0.16, "biru"], [0.9, 0.5, "kuning"], [0.08, 0.6, "hijau"]];
    for (const [fx, fy, k] of spl){ g.fillStyle(PAINT[k], 0.25); g.fillCircle(W * fx, H * fy, U * 5); g.fillCircle(W * fx + U * 5, H * fy + U * 3, U * 2); g.fillCircle(W * fx - U * 4, H * fy + U * 4, U * 1.5); }

    // Ukuran kanvas, krayon dan tokoh.
    const n = this.P.pal.length;
    if (landscape){
      this.size = Math.min(H * 0.8, W * 0.52);
      this.cx = W * 0.49; this.cy = H * 0.53;
    } else {
      this.size = Math.min(W * 0.9, H * 0.48);
      this.cx = W / 2; this.cy = U * 20 + this.size / 2 + (H - U * 50 - U * 20 - this.size) * 0.35;
    }
    const S = this.size;
    // Kertas dengan bayangan dan selotip di pojok.
    const paper = this.add.graphics().setDepth(1);
    paper.fillStyle(0x2B2350, 0.12); paper.fillRoundedRect(this.cx - S * 0.53 + U, this.cy - S * 0.53 + U * 1.5, S * 1.06, S * 1.06, U * 4);
    paper.fillStyle(0xffffff, 1); paper.fillRoundedRect(this.cx - S * 0.53, this.cy - S * 0.53, S * 1.06, S * 1.06, U * 4);
    paper.lineStyle(U * 0.6, COLOR.garis, 1); paper.strokeRoundedRect(this.cx - S * 0.53, this.cy - S * 0.53, S * 1.06, S * 1.06, U * 4);
    paper.fillStyle(0xFFE9A8, 0.85);
    for (const [sx, sy] of [[-1, -1], [1, -1]]) paper.fillRect(this.cx + sx * S * 0.5 - U * 5, this.cy + sy * S * 0.53 - U * 2, U * 10, U * 4);

    this.makePalette(landscape, W, H, U, n);

    const mh = U * (landscape ? 24 : 20);
    const footY = landscape ? H * 0.95 : H - U * 26;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 13, footY, mh).setDepth(20);
    this.kid = rig(this, "kid", landscape ? U * 26 : W - U * 13, footY, landscape ? U * 17 : mh * 0.8).setDepth(20);
    this.mars.hitArea().on("pointerdown", () => { this.mars.react("happy"); this.say(true); });
    this.kid.hitArea().on("pointerdown", () => { this.kid.react("happy"); sfx.giggle(); });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (over.length) return; this.pressing = true; this.paintAt(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing && this.P.mode === "bebas") this.paintAt(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; });

    this.idle = idleHint(this, () => this.hint());
    this.time.delayedCall(350, () => this.showPicture(this.queue[0], true));
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- krayon ----------
  makePalette(landscape, W, H, U, n){
    this.crayons = [];
    const along = landscape ? H * 0.78 : W - U * 8;
    const step = Math.min(along / n, U * (landscape ? 15 : 17));
    const cw = step * 0.72, ch = landscape ? U * 22 : U * 24;
    // Kotak krayon.
    const box = this.add.graphics().setDepth(4);
    // Kotak krayon hanya menutup pangkal krayon, supaya krayonnya terlihat jelas dan mengundang disentuh.
    const deep = U * 8, len = step * n + U * 4;
    if (landscape){
      const x0 = W - deep, y0 = H / 2 - len / 2;
      box.fillStyle(0x3D8BFF, 1); box.fillRoundedRect(x0, y0, deep + U * 4, len, U * 3);
      box.fillStyle(0xFFD23F, 1); box.fillRect(x0 + U * 2.5, y0 + U * 2, U * 2, len - U * 4);
      box.lineStyle(U * 0.6, COLOR.garis, 1); box.strokeRoundedRect(x0, y0, deep + U * 4, len, U * 3);
    } else {
      const y0 = H - deep, x0 = W / 2 - len / 2;
      box.fillStyle(0x3D8BFF, 1); box.fillRoundedRect(x0, y0, len, deep + U * 4, U * 3);
      box.fillStyle(0xFFD23F, 1); box.fillRect(x0 + U * 2, y0 + U * 2.5, len - U * 4, U * 2);
      box.lineStyle(U * 0.6, COLOR.garis, 1); box.strokeRoundedRect(x0, y0, len, deep + U * 4, U * 3);
    }
    this.P.pal.forEach((k, i) => {
      const c = this.add.container(0, 0).setDepth(3);
      const g = this.add.graphics();
      const col = PAINT[k], w = cw, h = ch, r = w * 0.25;
      g.fillStyle(0x000000, 0.15); g.fillRoundedRect(-w / 2 + U * 0.6, -h * 0.35 + U, w, h, r);
      g.fillStyle(col, 1); g.fillRoundedRect(-w / 2, -h * 0.35, w, h, r);
      g.fillTriangle(-w * 0.42, -h * 0.35 + 2, w * 0.42, -h * 0.35 + 2, 0, -h * 0.62);
      g.lineStyle(U * 0.5, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h * 0.35, w, h, r);
      g.strokeTriangle(-w * 0.42, -h * 0.35 + 2, w * 0.42, -h * 0.35 + 2, 0, -h * 0.62);
      // Kertas pembungkus dan kilau.
      g.fillStyle(0xffffff, 0.55); g.fillRect(-w / 2 + U * 0.3, -h * 0.05, w - U * 0.6, h * 0.22);
      g.fillStyle(col, 1); g.fillCircle(0, h * 0.06, w * 0.16);
      g.fillStyle(0xffffff, 0.35); g.fillRoundedRect(-w * 0.32, -h * 0.3, w * 0.16, h * 0.55, w * 0.08);
      c.add(g);
      if (landscape){ c.setAngle(-90); c.setPosition(W - U * 11, H / 2 - step * n / 2 + step * (i + 0.5)); }
      else c.setPosition(W / 2 - step * n / 2 + step * (i + 0.5), H - U * 4);
      c.home = { x: c.x, y: c.y };
      c.key = k;
      c.setSize(landscape ? h : w * 1.3, landscape ? w * 1.3 : h);
      // Kotak sentuh tegak lurus layar, lebih lebar dari krayonnya.
      const z = this.add.zone(c.x, landscape ? c.y : c.y - h * 0.15, landscape ? h * 1.1 : step, landscape ? step : h * 1.2).setDepth(5).setInteractive({ useHandCursor: true });
      z.on("pointerdown", () => this.choose(i));
      c.zone = z;
      // Krayon bergoyang sesekali supaya terlihat hidup.
      this.tweens.add({ targets: c, angle: (landscape ? -90 : 0) + (i % 2 ? 4 : -4), duration: 900 + i * 90, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 120 });
      this.crayons.push(c);
    });
    this.landscape = landscape;
    this.sel = -1;
    this.choose(0, true);
  }

  choose(i, quiet){
    if (this.done) return;
    const U = unit(this).U;
    const prev = this.crayons[this.sel];
    if (prev && prev !== this.crayons[i]) this.tweens.add({ targets: prev, x: prev.home.x, y: prev.home.y, scale: 1, duration: 200, ease: "Quad.easeOut" });
    this.sel = i;
    const c = this.crayons[i];
    const out = this.landscape ? { x: c.home.x - U * 6, y: c.home.y } : { x: c.home.x, y: c.home.y - U * 7 };
    this.tweens.add({ targets: c, ...out, scale: 1.15, duration: 260, ease: "Back.easeOut" });
    this.color = c.key;
    if (quiet) return;
    this.idle.poke();
    sfx.pick();
    // Nama warnanya diucapkan: anak belajar nama warna sambil bermain.
    speak(PAINT_NAME[c.key] + "!", { interrupt: true });
    burst(this, out.x, out.y - (this.landscape ? 0 : U * 6), U, PAINT[c.key], 6);
  }

  // ---------- gambar ----------
  showPicture(def, first){
    const U = unit(this).U, S = this.size, k = S / 200;
    this.def = def;
    const pic = this.add.container(this.cx - S / 2, this.cy - S / 2).setDepth(2);
    this.pic = pic; this.k = k;
    this.regions = def.regions.map((r, idx) => ({ ...r, idx, cur: null, ok: false, fill: null }));
    // Lapisan: isi tiap bagian (urut), garis tepi, hiasan (mata, senyum), titik warna, cahaya pesanan.
    // Tiap bagian bertumpuk: alas putih, cat, lalu garis tepinya. Bagian berikutnya menutupi garis bagian sebelumnya,
    // jadi gambar tampak rapi (sayap bawah di depan sayap atas) dan cocok dengan bagian yang kena sentuh.
    this.fills = this.regions.map(r => {
      const base = this.add.graphics(); base.fillStyle(0xffffff, 1); for (const s of r.s) fillShape(base, s);
      const f = this.add.graphics();
      const edge = this.add.graphics(); edge.lineStyle(4.2, COLOR.garis, 1); for (const s of r.s) strokeShape(edge, s);
      pic.add([base, f, edge]);
      return f;
    });
    const line = this.add.graphics();
    if (def.strings){ line.lineStyle(2.5, COLOR.garis, 1); for (const [x0, y0, x1, y1] of def.strings) line.lineBetween(x0, y0, x1, y1); }
    if (def.antennae){ line.lineStyle(3, COLOR.garis, 1); line.lineBetween(96, 50, 84, 28); line.lineBetween(104, 50, 116, 28); line.fillStyle(COLOR.garis, 1); line.fillCircle(84, 28, 4); line.fillCircle(116, 28, 4); }
    pic.add(line);
    const deco = this.add.container(0, 0); pic.add(deco); this.deco = deco;
    this.eyes = [];
    for (const [ex, ey, er] of def.eyes || []){
      const w = this.add.circle(ex, ey, er, 0xffffff).setStrokeStyle(2.5, COLOR.garis);
      const pu = this.add.circle(ex + er * 0.15, ey + er * 0.1, er * 0.55, COLOR.garis);
      const sh = this.add.circle(ex + er * 0.35, ey - er * 0.2, er * 0.2, 0xffffff);
      deco.add([w, pu, sh]); this.eyes.push([w, pu, sh]);
    }
    if (def.smile){ const [sx, sy, sw] = def.smile; const sm = this.add.graphics(); sm.lineStyle(3.2, COLOR.garis, 1); sm.beginPath(); sm.arc(sx, sy - sw * 0.5, sw * 0.6, 0.5, Math.PI - 0.5); sm.strokePath(); deco.add(sm); }
    // Kedip sesekali: gambar belum diwarnai pun sudah terasa hidup.
    if (this.blinkEv) this.blinkEv.remove();
    this.blinkEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { for (const e of this.eyes) this.tweens.add({ targets: e, scaleY: 0.1, duration: 90, yoyo: true }); } });
    this.marks = this.add.container(0, 0); pic.add(this.marks);
    this.glow = this.add.graphics(); pic.add(this.glow);
    pic.setScale(k * 0.2).setAlpha(0);
    pic.x = this.cx - S * 0.1; pic.y = this.cy - S * 0.1;
    this.tweens.add({ targets: pic, scale: k, alpha: 1, x: this.cx - S / 2, y: this.cy - S / 2, duration: 450, ease: "Back.easeOut" });
    sfx.swoosh();

    const m = this.P.mode;
    if (m === "titik" || m === "campur") this.showMarks();
    this.order = (m === "pesan" || m === "pesancampur") ? Phaser.Utils.Array.Shuffle(this.regions.slice()) : null;
    this.active = true;
    this.time.delayedCall(first ? 500 : 250, () => { this.say(false); if (this.order) this.nextRequest(); });
    if (this.firstTime && first) this.time.delayedCall(2600, () => this.hint());
  }

  say(again){
    const m = this.P.mode, nm = this.def.name;
    if (!this.active) return;
    if (this.order && this.req) return this.request(true);
    if (m === "bebas") this.talk(again ? `Pilih krayon, lalu ketuk ${nm}nya!` : `Ayo warnai ${nm}! Pilih warna kesukaanmu.`, { force: true });
    else if (m === "titik") this.talk(`Warnai ${nm} sesuai titik warnanya!`, { force: true });
    else if (m === "campur") this.talk(again ? "Campur dua warna supaya jadi warna titiknya!" : `Ada warna yang harus dicampur! Ayo warnai ${nm}.`, { force: true });
  }

  showMarks(){
    this.marks.removeAll(true);
    for (const r of this.regions){
      if (r.ok) continue;
      for (const s of r.s){
        const c = center(s);
        const q = visibleSpot(this.regions, s), rad = Math.max(4, Math.min(9, c.r * 0.45));
        const dot = this.add.circle(q.x, q.y, rad, PAINT[r.want]).setStrokeStyle(2.4, COLOR.garis);
        dot.region = r.idx;
        this.marks.add(dot);
        this.tweens.add({ targets: dot, scale: 1.25, duration: 600 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      }
    }
  }

  // ---------- pesanan (tingkat 3 dan 5) ----------
  nextRequest(){
    this.req = this.order.find(r => !r.ok) || null;
    this.drawGlow();
    if (this.req) this.request(false);
  }
  request(again){
    const r = this.req; if (!r) return;
    const w = PAINT_NAME[r.want];
    const line = again ? `Mars minta ${r.n} warna ${w}.` : pick([`Warnai ${r.n} warna ${w}!`, `Sekarang ${r.n}, warna ${w}!`, `${r.n} warnanya ${w}, ya!`]);
    this.talk(line, { force: true });
    this.mars.react("wow");
  }
  drawGlow(){
    const gl = this.glow; gl.clear(); this.tweens.killTweensOf(gl); gl.setAlpha(1);
    if (!this.req) return;
    gl.lineStyle(12, 0xFFFFFF, 0.9); for (const s of this.req.s) strokeShape(gl, s);
    gl.lineStyle(6, COLOR.oranye, 1); for (const s of this.req.s) strokeShape(gl, s);
    this.tweens.add({ targets: gl, alpha: 0.25, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  // ---------- mengecat ----------
  regionAt(x, y){
    const lx = (x - this.pic.x) / this.k, ly = (y - this.pic.y) / this.k;
    for (let i = this.regions.length - 1; i >= 0; i--) if (this.regions[i].s.some(s => shapeHit(s, lx, ly))) return { r: this.regions[i], lx, ly };
    return null;
  }

  paintAt(x, y, tap){
    if (!this.active || this.done || this.busy) return;
    const hit = this.regionAt(x, y);
    if (!hit){ if (tap){ sfx.soft(); ring(this, x, y, unit(this).U); } return; }
    const { r, lx, ly } = hit, col = this.color, m = this.P.mode;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.idle.poke();
    if (m === "bebas"){
      if (r.cur === col) return;
      this.fillRegion(r, col, lx, ly);
      r.cur = col; r.ok = true;
      this.cheerSmall(x, y, col);
      return this.checkDone();
    }
    if (!tap) return;
    if (r.ok){ this.wobble(r); return; }
    if (this.order && r !== this.req){
      // Bagian lain menunggu giliran: tunjuk bagian yang sedang diminta.
      this.wobble(this.req); this.request(true); return;
    }
    const mixMode = m === "campur" || m === "pesancampur";
    if (col === r.want) return this.correct(r, col, lx, ly, x, y);
    if (mixMode && MIX[r.want] && MIX[r.want].includes(col)){
      if (!r.cur){
        // Warna pertama campuran: menempel setengah jalan, Mars memberi semangat.
        this.fillRegion(r, col, lx, ly);
        r.cur = col;
        sfx.paint();
        const other = MIX[r.want].find(c => c !== col);
        this.talk(m === "campur" ? `Bagus! Tambah ${PAINT_NAME[other]}, jadi ${PAINT_NAME[r.want]}!` : "Bagus! Sekarang tambah satu warna lagi!", { force: true });
        return;
      }
      if (r.cur !== col && MIX[r.want].includes(r.cur)){
        const a = r.cur;
        this.swirl(x, y);
        sfx.mix();
        this.time.delayedCall(120, () => speak(`Wah! ${PAINT_NAME[a]} dan ${PAINT_NAME[col]} jadi ${PAINT_NAME[r.want]}!`, { interrupt: true }));
        return this.correct(r, r.want, lx, ly, x, y, true);
      }
      this.wobble(r); return;
    }
    // Warna salah: catnya meleleh turun lalu hilang. Tidak ada hukuman, hanya ajakan mencoba lagi.
    this.mistakes++;
    const mixed = mixMode && r.cur ? mixOf(r.cur, col) : null;
    this.drip(r, mixed || col, lx, ly);
    if (mixed){ r.cur = null; this.fillRegion(r, null, lx, ly); }
    this.mars.react("no");
    const w = PAINT_NAME[r.want];
    this.talk(mixed ? `Ups, jadi ${PAINT_NAME[mixed]}! Kita mau ${w}. Coba lagi!` : `Itu ${PAINT_NAME[col]}. Yang ini ${w}, ya!`, { force: true });
  }

  correct(r, col, lx, ly, x, y, mixed){
    this.fillRegion(r, col, lx, ly);
    r.cur = col; r.ok = true;
    this.marks.list.filter(o => o.region === r.idx).forEach(o => { this.tweens.killTweensOf(o); this.tweens.add({ targets: o, scale: 0, duration: 200, onComplete: () => o.destroy() }); });
    this.cheerSmall(x, y, PAINT[col] !== undefined ? col : this.color);
    if (!mixed && !this.order) { if (Math.random() < 0.4) this.talk(pick(["Pas!", "Cantik!", "Hebat!", "Bagus sekali!"])); }
    if (this.order){
      this.talk(pick(["Pintar!", "Betul!", "Hebat!"]), { force: !mixed });
      if (this.regions.every(o => o.ok)) { this.req = null; this.drawGlow(); return this.checkDone(); }
      this.time.delayedCall(mixed ? 1600 : 700, () => { if (!this.done && this.active) this.nextRequest(); });
      return;
    }
    this.checkDone();
  }

  cheerSmall(x, y, colKey){
    const U = unit(this).U;
    sfx.paint();
    burst(this, x, y, U, PAINT[colKey] || COLOR.kuning, 7);
    if (Math.random() < 0.35) this.kid.react("happy");
  }

  // Cat baru tumbuh dari titik sentuh mengisi bagian itu (tanpa topeng: bentuk diperbesar dari titik di dalamnya).
  fillRegion(r, col, lx, ly){
    const idx = this.regions.indexOf(r);
    const old = this.fills[idx];
    const f = this.add.graphics();
    f.fillStyle(col ? PAINT[col] : 0xffffff, 1);
    for (const s of r.s) fillShape(f, s, lx, ly);
    if (col){ f.fillStyle(0xffffff, 0.22); for (const s of r.s){ const c = center(s); f.fillCircle(c.x - lx - c.r * 0.3, c.y - ly - c.r * 0.3, c.r * 0.35); } }
    f.setPosition(lx, ly).setScale(0.05);
    this.pic.addAt(f, this.pic.getIndex(old) + 1);
    this.fills[idx] = f;
    this.tweens.add({ targets: f, scale: 1, duration: 280, ease: "Cubic.easeOut", onComplete: () => { if (old && old !== f) old.destroy(); } });
  }

  // Cat yang tidak cocok meleleh dan jatuh.
  drip(r, col, lx, ly){
    const f = this.add.graphics();
    f.fillStyle(PAINT[col], 0.9);
    for (const s of r.s) fillShape(f, s, lx, ly);
    f.setPosition(lx, ly).setScale(0.6);
    this.pic.add(f);
    sfx.boing();
    this.tweens.chain({ targets: f, tweens: [
      { scale: 1, duration: 160, ease: "Quad.easeOut" },
      { y: ly + 60, scaleY: 1.3, alpha: 0, duration: 650, ease: "Quad.easeIn" }
    ], onComplete: () => f.destroy() });
    this.wobble(r);
  }

  wobble(r){
    if (!r || !this.pic) return;
    const pic = this.pic;
    if (pic.wob) return; pic.wob = true;
    this.tweens.add({ targets: pic, angle: { from: -2, to: 2 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => { pic.setAngle(0); pic.wob = false; } });
  }

  swirl(x, y){
    const U = unit(this).U;
    for (let i = 0; i < 8; i++){
      const a = i * Math.PI / 4, st = this.add.star(x, y, 5, U * 0.8, U * 2, [PAINT.merah, PAINT.kuning, PAINT.biru][i % 3]).setDepth(12);
      this.tweens.add({ targets: st, x: x + Math.cos(a) * U * 12, y: y + Math.sin(a) * U * 12, angle: 360, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => st.destroy() });
    }
    ring(this, x, y, U, 0xffffff, 5);
  }

  checkDone(){
    if (!this.regions.every(r => r.ok)) return;
    this.active = false;
    this.doneCount++;
    this.dots.fill(this.doneCount - 1);
    this.marks.removeAll(true);
    this.time.delayedCall(300, () => this.comeAlive());
  }

  // ---------- gambar hidup ----------
  comeAlive(){
    const U = unit(this).U, def = this.def;
    sfx.cheer(); confetti(this, U, 40);
    this.mars.jump(U * 8, { face: "happy" }); this.time.delayedCall(200, () => this.kid.react("happy"));
    speak(def.say, { interrupt: true });
    // Mata terbuka lebar lalu berkedip senang.
    for (const e of this.eyes) this.tweens.add({ targets: e, scale: 1.4, duration: 200, yoyo: true, repeat: 1 });
    if (def.key === "kucing") sfx.meow();
    animateAlive(this, this.pic, def.alive, { oranges: def.key === "pohon", done: () => this.next() });
  }

  next(){
    if (this.doneCount >= ROUND) return this.finish();
    const old = this.pic;
    this.tweens.add({ targets: old, x: old.x + this.size * 1.4, angle: 25, alpha: 0, duration: 450, ease: "Back.easeIn", onComplete: () => old.destroy() });
    this.time.delayedCall(250, () => { if (!this.done) this.showPicture(this.queue[this.doneCount], false); });
  }

  hint(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    let r;
    if (this.order) r = this.req;
    else r = this.regions.find(o => !o.ok);
    if (!r) return;
    const m = this.P.mode;
    let colKey = r.want;
    if ((m === "campur" || m === "pesancampur") && MIX[r.want]) colKey = r.cur ? MIX[r.want].find(c => c !== r.cur) : MIX[r.want][0];
    if (m === "bebas") colKey = this.color;
    this.say(true);
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const ci = this.P.pal.indexOf(colKey);
    const cr = this.crayons[ci >= 0 ? ci : 0];
    const q = visibleSpot(this.regions, r.s[0]);
    const tx = this.pic.x + q.x * this.k, ty = this.pic.y + q.y * this.k;
    const pts = m === "bebas" || this.color === colKey ? [[tx, ty]] : [[cr.x, cr.y], [tx, ty]];
    let i = 0;
    const hop = () => {
      if (!this.hand) return;
      const [x, y] = pts[i % pts.length]; i++;
      this.hand.setPosition(x + U * 2, y + U * 2);
      if (i < pts.length * 2) this.time.delayedCall(900, hop);
      else this.time.delayedCall(900, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
    };
    hop();
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per <= 2 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "warna", stars, result, { count: this.doneCount, mode: this.P.mode }, 1300);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "warna" }); }

  ujiStatus(){
    const ok = this.regions ? this.regions.filter(r => r.ok).length : 0;
    return `warna t${this.tier} ${this.P.mode} gambar=${this.def ? this.def.key : "-"} selesai=${this.doneCount}/${ROUND} bagian=${ok}/${this.regions ? this.regions.length : 0} krayon=${this.color} salah=${this.mistakes} pinta=${this.req ? this.req.n : "-"}`;
  }
  ujiBot(){
    if (this.done || !this.active || this.busy) return;
    const m = this.P.mode;
    const r = this.order ? this.req : this.regions.find(o => !o.ok);
    if (!r) return;
    let colKey = m === "bebas" ? pick(this.P.pal) : r.want;
    if ((m === "campur" || m === "pesancampur") && MIX[r.want]) colKey = r.cur ? MIX[r.want].find(c => c !== r.cur) : MIX[r.want][0];
    // Sesekali salah warna, seperti anak sungguhan.
    if (m !== "bebas" && Math.random() < 0.12) colKey = pick(this.P.pal);
    const ci = this.P.pal.indexOf(colKey);
    if (ci >= 0 && this.sel !== ci){ this.choose(ci); return; }
    const q = visibleSpot(this.regions, r.s[Math.floor(Math.random() * r.s.length)]);
    this.paintAt(this.pic.x + q.x * this.k, this.pic.y + q.y * this.k, true);
  }
}
