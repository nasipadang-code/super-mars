// Misi Menggambar: hubungkan titik bernomor dengan jari. Garisnya berubah jadi gambar yang hidup,
// lalu di akhir level anak bebas mencoret dan memberi cap bintang untuk menghias gambarnya.
// Tingkat 1: 3-4 titik tanpa angka, 2-4: titik bernomor makin banyak, 5: hitung loncat dua (2, 4, 6, ...).
import { unit, sky, text, COLOR, burst, hintHand, onResize, confetti, iconButton } from "../core/ui.js";
import { sfx, speak, pick, hush, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { animateAlive } from "../core/alive.js";
import { PAINT, fillShape, strokeShape } from "./warna.js";

export const TIERS = [
  { min: 3, max: 4, numbers: false, by: 1 },
  { min: 5, max: 6, numbers: true, by: 1 },
  { min: 7, max: 8, numbers: true, by: 1 },
  { min: 9, max: 10, numbers: true, by: 1 },
  { min: 9, max: 11, numbers: true, by: 2 }
];
const STEP = P => ({ ...P, min: P.min + 1, max: P.max + 1 });
const ROUND = 2;

const C = (x, y, r) => ({ t: "c", x, y, r });
const R = (x, y, w, h, rr = 0) => ({ t: "r", x, y, w, h, rr });
const P = (...pts) => ({ t: "p", pts: pts.map(([x, y]) => ({ x, y })) });
const starPts = (cx, cy, r0, r1, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r0 : r1; return [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]; });

// dots: titik yang dihubungkan berurutan, lalu kembali ke titik pertama. fill: warna isi.
// under/over: hiasan yang muncul sebagai hadiah di bawah atau di atas gambar setelah selesai.
export const SHAPES = [
  { key: "layar", name: "perahu layar", fill: "merah", alive: "laut", say: "Perahunya berlayar!",
    dots: [[100, 24], [100, 140], [34, 140]],
    under: [["cokelat", R(97, 20, 6, 128)], ["biru", R(0, 178, 200, 22, 8)], ["cokelat", P([20, 146], [180, 146], [156, 180], [44, 180])]] },
  { key: "eskrim", name: "es krim", fill: "oranye", alive: "goyang", say: "Es krimnya bergoyang, nyam!",
    dots: [[56, 92], [144, 92], [100, 190]],
    under: [["merahmuda", C(100, 76, 44)]], over: [["merah", C(100, 30, 10)]] },
  { key: "kado", name: "kado", fill: "merahmuda", alive: "lompat", say: "Kadonya melompat! Apa isinya ya?",
    dots: [[48, 72], [152, 72], [152, 172], [48, 172]],
    over: [["kuning", R(93, 72, 14, 100)], ["kuning", R(48, 115, 104, 14)], ["kuning", C(86, 60, 13)], ["kuning", C(114, 60, 13)]] },
  { key: "layang", name: "layang-layang", fill: "biru", alive: "terbang", say: "Layang-layangnya terbang tinggi!",
    dots: [[100, 16], [160, 86], [100, 160], [40, 86]],
    over: [["kuning", P([100, 160], [92, 176], [108, 176])], ["merah", P([96, 178], [84, 190], [100, 192])]] },
  { key: "rumah", name: "rumah", fill: "kuning", alive: "lompat", say: "Rumahnya melompat gembira!",
    dots: [[40, 180], [40, 96], [100, 38], [160, 96], [160, 180]],
    over: [["cokelat", R(86, 130, 28, 50, 6)], ["biru", R(54, 110, 24, 22, 3)], ["biru", R(122, 110, 24, 22, 3)]] },
  { key: "pensil", name: "pensil", fill: "kuning", alive: "goyang", say: "Pensilnya menari!",
    dots: [[70, 24], [130, 24], [130, 140], [100, 188], [70, 140]],
    over: [["merahmuda", R(70, 24, 60, 22, 4)], ["cokelat", P([88, 168], [112, 168], [100, 188])]] },
  { key: "tenda", name: "tenda", fill: "oranye", alive: "goyang", say: "Tendanya bergoyang ditiup angin!",
    dots: [[20, 172], [100, 36], [180, 172], [124, 172], [100, 120], [76, 172]],
    under: [["hijau", R(0, 170, 200, 26, 8)]], over: [["merah", P([100, 36], [100, 14], [124, 22])]] },
  { key: "ikan", name: "ikan", fill: "biru", alive: "renang", say: "Ikannya berenang!",
    dots: [[20, 100], [72, 58], [130, 88], [178, 58], [178, 142], [130, 112], [72, 142]],
    eyes: [[54, 92, 8]] },
  { key: "roket", name: "roket", fill: "merah", alive: "terbang", say: "Roketnya meluncur, wuuush!",
    dots: [[100, 14], [130, 60], [130, 148], [162, 182], [38, 182], [70, 148], [70, 60]],
    over: [["kuning", C(100, 86, 16)]], under: [["oranye", P([78, 182], [100, 198], [122, 182])]] },
  { key: "mahkota", name: "mahkota", fill: "kuning", alive: "kelip", say: "Mahkotanya berkilau!",
    dots: [[30, 160], [30, 68], [66, 110], [100, 48], [134, 110], [170, 68], [170, 160]],
    over: [["merah", C(100, 136, 11)], ["biru", C(60, 138, 9)], ["hijau", C(140, 138, 9)]] },
  { key: "kucing", name: "kucing", fill: "oranye", alive: "goyang", say: "Kucingnya mengeong! Meong!",
    dots: [[50, 172], [28, 110], [40, 26], [80, 66], [120, 66], [160, 26], [172, 110], [150, 172]],
    eyes: [[76, 104, 10], [124, 104, 10]], smile: [100, 140, 16], over: [["merahmuda", P([92, 122], [108, 122], [100, 132])]] },
  { key: "mobil", name: "mobil", fill: "merah", alive: "jalan", say: "Mobilnya berjalan, brum brum!",
    dots: [[18, 150], [18, 110], [60, 104], [80, 66], [140, 66], [160, 104], [184, 110], [184, 150]],
    over: [["cokelat", C(56, 152, 19)], ["cokelat", C(146, 152, 19)], ["biru", P([74, 102], [88, 76], [132, 76], [146, 102])]] },
  { key: "jamur", name: "jamur", fill: "merah", alive: "lompat", say: "Jamurnya melompat-lompat!",
    dots: [[26, 104], [48, 52], [100, 28], [152, 52], [174, 104], [122, 104], [126, 176], [74, 176], [78, 104]],
    over: [["kuning", C(64, 76, 10)], ["kuning", C(104, 56, 12)], ["kuning", C(142, 80, 10)]], eyes: [[88, 136, 6], [112, 136, 6]] },
  { key: "bintang", name: "bintang", fill: "kuning", alive: "putar", say: "Bintangnya berputar dan berkilau!",
    dots: starPts(100, 104, 40, 92), eyes: [[86, 100, 7], [114, 100, 7]], smile: [100, 116, 14] },
  { key: "hati", name: "hati", fill: "merah", alive: "kelip", say: "Hatinya berdebar, sayang semuanya!",
    dots: [[100, 182], [40, 124], [22, 82], [32, 48], [64, 34], [100, 58], [136, 34], [168, 48], [178, 82], [160, 124]],
    eyes: [[78, 92, 8], [122, 92, 8]], smile: [100, 112, 14] },
  { key: "cemara", name: "pohon cemara", fill: "hijau", alive: "kelip", say: "Pohonnya berkelip-kelip!",
    dots: [[100, 16], [142, 68], [120, 68], [158, 116], [132, 116], [170, 162], [30, 162], [68, 116], [42, 116], [80, 68], [58, 68]],
    under: [["cokelat", R(88, 160, 24, 32, 4)]], over: [["merah", C(84, 104, 6)], ["biru", C(120, 132, 6)], ["kuning", C(100, 76, 6)]] }
];

export function chooseShapes(P, n = ROUND){
  let ok = SHAPES.filter(s => s.dots.length >= P.min && s.dots.length <= P.max);
  if (ok.length < n) ok = SHAPES.filter(s => s.dots.length >= P.min - 1 && s.dots.length <= P.max + 1);
  return Phaser.Utils.Array.Shuffle(ok.slice()).slice(0, n);
}
const BRUSH = ["merah", "oranye", "kuning", "hijau", "biru", "ungu", "merahmuda"];

export class Gambar extends Phaser.Scene {
  constructor(){ super("gambar"); }

  create(){
    this.noTrail = true;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "gambar", TIERS, STEP);
    this.firstTime = d.wins.gambar === 0;
    this.mistakes = 0; this.doneCount = 0; this.done = false; this.hand = null; this.pressing = false; this.phase = "dots";
    this.talk = talker(this, 3500);
    this.queue = chooseShapes(this.P);
    wipeIn(this);

    // Meja gambar: papan tulis kapur hijau di dinding biru muda.
    sky(this, 0xD9F1FF, 0xBDE4FA);
    const g = this.add.graphics();
    g.fillStyle(0xE9B07A, 1); g.fillRect(0, H * 0.9, W, H * 0.1);
    if (landscape){ this.size = Math.min(H * 0.8, W * 0.55); this.cx = W * 0.5; this.cy = H * 0.53; }
    else { this.size = Math.min(W * 0.9, H * 0.52); this.cx = W / 2; this.cy = U * 20 + this.size / 2 + Math.max(0, H - U * 48 - U * 20 - this.size) * 0.35; }
    const S = this.size;
    // Kertas gambar berkisi lembut.
    const paper = this.add.graphics().setDepth(1);
    paper.fillStyle(0x2B2350, 0.12); paper.fillRoundedRect(this.cx - S * 0.54 + U, this.cy - S * 0.54 + U * 1.5, S * 1.08, S * 1.08, U * 4);
    paper.fillStyle(0xFFFDF6, 1); paper.fillRoundedRect(this.cx - S * 0.54, this.cy - S * 0.54, S * 1.08, S * 1.08, U * 4);
    paper.lineStyle(U * 0.25, 0xCFE8F7, 1);
    for (let t = 0.1; t < 1.05; t += 0.1){ paper.lineBetween(this.cx - S * 0.52, this.cy - S * 0.54 + S * 1.08 * t, this.cx + S * 0.52, this.cy - S * 0.54 + S * 1.08 * t); }
    paper.lineStyle(U * 0.6, COLOR.garis, 1); paper.strokeRoundedRect(this.cx - S * 0.54, this.cy - S * 0.54, S * 1.08, S * 1.08, U * 4);
    this.paperBox = { x0: this.cx - S * 0.54, y0: this.cy - S * 0.54, x1: this.cx + S * 0.54, y1: this.cy + S * 0.54 };

    const mh = U * (landscape ? 24 : 20), footY = landscape ? H * 0.95 : H - U * 24;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 13, footY, mh).setDepth(20);
    this.kid = rig(this, "kid", landscape ? W - U * 14 : W - U * 13, footY, landscape ? mh * 0.85 : mh * 0.8).setDepth(20);
    this.mars.hitArea().on("pointerdown", () => { this.mars.react("happy"); this.say(true); });
    this.kid.hitArea().on("pointerdown", () => { this.kid.react("happy"); sfx.giggle(); });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());

    this.rubber = this.add.graphics().setDepth(6);
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.touch(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing) this.touch(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; this.rubber.clear(); this.lastPt = null; });

    this.idle = idleHint(this, () => this.hint());
    this.time.delayedCall(350, () => this.showShape(this.queue[0], true));
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  label(i){ return (i + 1) * this.P.by; }

  showShape(def, first){
    const U = unit(this).U, S = this.size, k = S / 200;
    this.def = def; this.k = k;
    const pic = this.add.container(this.cx - S / 2, this.cy - S / 2).setDepth(2);
    this.pic = pic;
    this.underG = this.add.graphics(); this.fillG = this.add.graphics(); this.ink = this.add.graphics(); this.overG = this.add.graphics();
    this.deco = this.add.container(0, 0);
    this.dotLayer = this.add.container(0, 0);
    pic.add([this.underG, this.fillG, this.ink, this.overG, this.deco, this.dotLayer]);
    this.pts = def.dots.map(([x, y]) => ({ x, y }));
    this.at = -1; this.active = true;
    // Titik-titik: angka di luar bentuk, titik berikutnya berdenyut.
    const cxm = this.pts.reduce((a, p) => a + p.x, 0) / this.pts.length, cym = this.pts.reduce((a, p) => a + p.y, 0) / this.pts.length;
    this.dotObjs = this.pts.map((p, i) => {
      const o = this.add.circle(p.x, p.y, 6.5, 0xffffff).setStrokeStyle(3, COLOR.garis);
      this.dotLayer.add(o);
      if (this.P.numbers){
        const a = Math.atan2(p.y - cym, p.x - cxm);
        const tx = Phaser.Math.Clamp(p.x + Math.cos(a) * 15, 14, 186), ty = Phaser.Math.Clamp(p.y + Math.sin(a) * 15, 10, 190);
        const t = text(this, tx, ty, String(this.label(i)), 15, "#3D8BFF", "#ffffff");
        this.dotLayer.add(t); o.num = t;
      }
      o.setScale(0); this.tweens.add({ targets: o, scale: 1, duration: 250, delay: 100 + i * 70, ease: "Back.easeOut" });
      return o;
    });
    this.pulse = this.add.circle(0, 0, 13, 0xFFD23F, 0.5).setStrokeStyle(3, COLOR.oranye); this.dotLayer.addAt(this.pulse, 0);
    this.tweens.add({ targets: this.pulse, scale: 1.5, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.movePulse();
    pic.setScale(k * 0.3).setAlpha(0);
    this.tweens.add({ targets: pic, scale: k, alpha: 1, duration: 400, ease: "Back.easeOut" });
    sfx.swoosh();
    const startWord = this.P.numbers ? `angka ${angka(this.label(0))}` : "titik yang berkedip";
    this.time.delayedCall(first ? 600 : 300, () => this.talk(`Ayo gambar! Mulai dari ${startWord}, lalu sambung titiknya.`, { force: true }));
    if (this.firstTime && first) this.time.delayedCall(2400, () => this.hint());
  }

  // Titik berikutnya yang dituju (setelah titik terakhir: kembali ke titik pertama).
  nextIdx(){ return this.at + 1 >= this.pts.length ? 0 : this.at + 1; }
  movePulse(){
    const p = this.pts[this.at < 0 ? 0 : this.nextIdx()];
    this.pulse.setPosition(p.x, p.y);
  }
  local(x, y){ return { x: (x - this.pic.x) / this.k, y: (y - this.pic.y) / this.k }; }

  touch(x, y, tap){
    if (this.phase === "hias") return this.scribble(x, y, tap);
    if (!this.active || this.done) return;
    const U = unit(this).U, q = this.local(x, y), tol = Math.max(14, U * 7 / this.k);
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const near = this.pts.findIndex(p => Math.hypot(p.x - q.x, p.y - q.y) < tol);
    if (this.at < 0){
      if (near === 0) return this.reach(0);
      if (tap){ if (near > 0){ this.wrong(near); } else { sfx.soft(); ring(this, x, y, U); } }
      return;
    }
    const want = this.nextIdx();
    if (near === want) return this.reach(want);
    if (tap && near >= 0 && near !== this.at){ this.wrong(near); return; }
    // Garis karet dari titik terakhir ke jari.
    const a = this.pts[this.at];
    this.rubber.clear();
    this.rubber.lineStyle(U * 1.2, PAINT[BRUSH[(this.at) % BRUSH.length]], 0.6);
    this.rubber.lineBetween(this.pic.x + a.x * this.k, this.pic.y + a.y * this.k, x, y);
  }

  wrong(i){
    this.mistakes++;
    const o = this.dotObjs[i];
    this.tweens.add({ targets: o, x: o.x + 4, duration: 50, yoyo: true, repeat: 3 });
    sfx.soft();
    const want = this.at < 0 ? 0 : this.nextIdx();
    this.talk(this.P.numbers ? `Cari angka ${angka(this.label(want))}!` : "Cari titik yang berkedip!", { force: true });
    this.mars.react("no");
  }

  reach(i){
    const U = unit(this).U;
    const prev = this.at;
    const o = this.dotObjs[i];
    if (prev >= 0){
      const a = this.pts[prev], b = this.pts[i];
      const col = PAINT[BRUSH[prev % BRUSH.length]];
      // Garis tumbuh dari titik lama ke titik baru.
      const seg = { t: 0 };
      this.tweens.add({ targets: seg, t: 1, duration: 160, onUpdate: () => {
        this.ink.lineStyle(6, col, 1);
        this.ink.lineBetween(a.x, a.y, a.x + (b.x - a.x) * seg.t, a.y + (b.y - a.y) * seg.t);
      } });
    }
    this.rubber.clear();
    o.setFillStyle(COLOR.kuning);
    this.tweens.add({ targets: o, scale: 1.8, duration: 120, yoyo: true });
    const wx = this.pic.x + o.x * this.k, wy = this.pic.y + o.y * this.k;
    burst(this, wx, wy, U, COLOR.kuning, 5);
    const closing = prev === this.pts.length - 1 && i === 0;
    const count = closing ? this.pts.length : i + 1;
    sfx.count(Math.min(10, count));
    if (this.P.numbers && !closing) speak(angka(this.label(i)), { interrupt: true, rate: 1.1 });
    this.at = i;
    // Tunggu garis terakhir selesai tumbuh dulu, supaya garis tepi akhirnya tidak tertimpa.
    if (closing){ this.active = false; this.pressing = false; this.time.delayedCall(190, () => { if (!this.done) this.complete(); }); return; }
    if (prev === this.pts.length - 2) this.time.delayedCall(250, () => this.talk(this.P.numbers ? `Kembali ke angka ${angka(this.label(0))}!` : "Kembali ke titik pertama!", { force: true }));
    this.movePulse();
  }

  complete(){
    const U = unit(this).U, def = this.def;
    this.active = false; this.pressing = false;
    this.doneCount++;
    this.dots.fill(this.doneCount - 1);
    this.pulse.destroy();
    this.tweens.add({ targets: this.dotLayer, alpha: 0, duration: 300 });
    // Isi bentuk tumbuh dari tengah, lalu hiasan hadiah muncul satu per satu.
    const poly = P(...def.dots);
    const cxm = this.pts.reduce((a, p) => a + p.x, 0) / this.pts.length, cym = this.pts.reduce((a, p) => a + p.y, 0) / this.pts.length;
    this.fillG.clear(); this.fillG.fillStyle(PAINT[def.fill], 1); fillShape(this.fillG, poly, cxm, cym);
    this.fillG.setPosition(cxm, cym).setScale(0);
    this.tweens.add({ targets: this.fillG, scale: 1, duration: 380, ease: "Back.easeOut" });
    this.ink.clear(); this.ink.lineStyle(5, COLOR.garis, 1); strokeShape(this.ink, poly);
    sfx.paint();
    const pieces = [...(def.under || []).map(p => [p, this.underG]), ...(def.over || []).map(p => [p, this.overG])];
    pieces.forEach(([[col, s], g], n) => this.time.delayedCall(300 + n * 140, () => {
      g.fillStyle(PAINT[col], 1); fillShape(g, s); g.lineStyle(3.5, COLOR.garis, 1); strokeShape(g, s); sfx.pop();
    }));
    for (const [ex, ey, er] of def.eyes || []){
      const w = this.add.circle(ex, ey, er, 0xffffff).setStrokeStyle(2.5, COLOR.garis), pu = this.add.circle(ex + er * 0.15, ey + er * 0.1, er * 0.55, COLOR.garis);
      this.deco.add([w, pu]); w.setScale(0); pu.setScale(0);
      this.tweens.add({ targets: [w, pu], scale: 1, duration: 250, delay: 500, ease: "Back.easeOut" });
    }
    if (def.smile){ const [sx, sy, sw] = def.smile; const sm = this.add.graphics(); sm.lineStyle(3.2, COLOR.garis, 1); sm.beginPath(); sm.arc(sx, sy - sw * 0.5, sw * 0.6, 0.5, Math.PI - 0.5); sm.strokePath(); this.deco.add(sm); }
    const wait = 500 + pieces.length * 140;
    this.time.delayedCall(wait, () => {
      sfx.cheer(); confetti(this, U, 36);
      this.mars.jump(U * 8, { face: "happy" }); this.time.delayedCall(200, () => this.kid.react("happy"));
      speak(def.say, { interrupt: true });
      if (def.key === "kucing") sfx.meow();
      animateAlive(this, this.pic, def.alive, { done: () => this.afterAlive() });
    });
  }

  afterAlive(){
    if (this.done) return;
    if (this.doneCount < ROUND){
      const old = this.pic;
      this.tweens.add({ targets: old, x: old.x + this.size * 1.4, angle: 25, alpha: 0, duration: 450, ease: "Back.easeIn", onComplete: () => old.destroy() });
      this.time.delayedCall(250, () => { if (!this.done) this.showShape(this.queue[this.doneCount], false); });
      return;
    }
    this.startHias();
  }

  // ---------- menghias bebas ----------
  startHias(){
    const { W, H, U, landscape } = unit(this);
    this.phase = "hias"; this.strokes = 0; this.brush = 0;
    this.paintG = this.add.graphics().setDepth(5);
    // Krayon bulat untuk menghias.
    this.brushBtns = BRUSH.map((k, i) => {
      const n = BRUSH.length, step = landscape ? Math.min(H * 0.7 / n, U * 11) : Math.min((W - U * 30) / n, U * 11);
      const x = landscape ? W - U * 30 : W / 2 - step * n / 2 + step * (i + 0.5) - U * 6;
      const y = landscape ? H / 2 - step * n / 2 + step * (i + 0.5) : H - U * 8;
      const b = this.add.circle(x, y, step * 0.4, PAINT[k]).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(30).setInteractive({ useHandCursor: true });
      b.setScale(0); this.tweens.add({ targets: b, scale: i === 0 ? 1.25 : 1, duration: 250, delay: i * 50, ease: "Back.easeOut" });
      b.on("pointerdown", () => { this.brush = i; sfx.pick(); speak(k === "merahmuda" ? "merah muda!" : k + "!", { interrupt: true }); this.brushBtns.forEach((o, j) => o.setScale(j === i ? 1.25 : 1)); });
      return b;
    });
    const bx = landscape ? W - U * 30 : W - U * 12, by = landscape ? H - U * 12 : H - U * 8;
    this.doneBtn = iconButton(this, bx, by, U * 15, "iconCheck", COLOR.hijau || 0x5CCB5F, () => this.endHias()).setDepth(31);
    this.doneBtn.setScale(0); this.tweens.add({ targets: this.doneBtn, scale: 1, duration: 300, ease: "Back.easeOut", delay: 400 });
    this.talk("Sekarang hias gambarmu! Coret sesukamu, atau ketuk untuk cap bintang.", { force: true });
    this.hiasIdle = 0;
  }

  scribble(x, y, tap){
    const U = unit(this).U, b = this.paperBox;
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1){ this.lastPt = null; return; }
    this.idle.poke(); this.hiasIdle = 0;
    const col = PAINT[BRUSH[this.brush]];
    if (tap){
      // Ketuk = cap bintang kecil; geser = garis krayon.
      this.lastPt = { x, y, t: this.time.now };
      const st = this.add.star(x, y, 5, U * 1.4, U * 3.2, col).setStrokeStyle(U * 0.4, COLOR.garis).setDepth(5).setScale(0);
      this.tweens.add({ targets: st, scale: 1, angle: 72, duration: 220, ease: "Back.easeOut" });
      this.stamps = (this.stamps || []); this.stamps.push(st);
      sfx.pop(); this.strokes++;
      return;
    }
    if (!this.lastPt){ this.lastPt = { x, y }; return; }
    const d = Math.hypot(x - this.lastPt.x, y - this.lastPt.y);
    if (d < U * 0.8) return;
    this.paintG.lineStyle(U * 2.2, col, 1);
    this.paintG.lineBetween(this.lastPt.x, this.lastPt.y, x, y);
    this.paintG.fillStyle(col, 1); this.paintG.fillCircle(x, y, U * 1.1);
    this.lastPt = { x, y };
    if (!this.scrT || this.time.now - this.scrT > 110){ this.scrT = this.time.now; sfx.scribble(); this.strokes++; }
    if (Math.random() < 0.08) burst(this, x, y, U * 0.6, col, 3);
    if (this.strokes === 12) this.talk("Bagus! Kalau sudah, ketuk tanda centang.", { force: true });
  }

  endHias(){
    if (this.done) return;
    const U = unit(this).U;
    this.phase = "end";
    this.brushBtns.forEach(b => b.disableInteractive());
    sfx.star(); confetti(this, U, 30);
    speak(this.strokes > 3 ? "Wah, gambarmu cantik sekali!" : "Gambarnya selesai!", { interrupt: true });
    // Gambar dan coretan melompat bersama sebagai penutup.
    const all = [this.pic, this.paintG, ...(this.stamps || [])];
    this.tweens.add({ targets: all, y: "-=" + U * 3, duration: 180, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    this.finish();
  }

  hint(){
    if (this.done) return;
    const U = unit(this).U;
    if (this.phase === "hias"){
      this.hiasIdle = (this.hiasIdle || 0) + 1;
      if (this.hiasIdle >= 3) return this.endHias();
      this.talk("Coret-coret di kertas, atau ketuk centang kalau sudah.", { force: true });
      return;
    }
    if (!this.active) return;
    const i = this.at < 0 ? 0 : this.nextIdx();
    this.talk(this.P.numbers ? `Sambung ke angka ${angka(this.label(i))}!` : "Geser jarimu ke titik yang berkedip!", { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const from = this.at < 0 ? this.pts[0] : this.pts[this.at], to = this.pts[i];
    const fx = this.pic.x + from.x * this.k, fy = this.pic.y + from.y * this.k, tx = this.pic.x + to.x * this.k, ty = this.pic.y + to.y * this.k;
    this.hand.setPosition(fx + U * 2, fy + U * 2);
    this.tweens.add({ targets: this.hand, x: tx + U * 2, y: ty + U * 2, duration: 1100, delay: 300, repeat: 1, repeatDelay: 300,
      onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  say(){ if (this.phase === "hias") return this.hint(); if (this.active) this.hint(); }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per <= 3 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "gambar", stars, result, { count: this.doneCount, by: this.P.by }, 1800);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "gambar" }); }

  ujiStatus(){
    return `gambar t${this.tier} ${this.def ? this.def.key : "-"} fase=${this.phase} titik=${this.at + 1}/${this.pts ? this.pts.length : 0} selesai=${this.doneCount}/${ROUND} salah=${this.mistakes} coret=${this.strokes || 0}`;
  }
  ujiBot(){
    if (this.done) return;
    if (this.phase === "hias"){
      const b = this.paperBox, x = Phaser.Math.Between(b.x0 + 20, b.x1 - 20), y = Phaser.Math.Between(b.y0 + 20, b.y1 - 20);
      if ((this.strokes || 0) < 8){ this.scribble(x, y, true); this.lastPt = { x, y }; this.scribble(x + 30, y + 10, false); this.scribble(x + 60, y - 10, false); }
      else this.endHias();
      return;
    }
    if (!this.active) return;
    const i = this.at < 0 ? 0 : this.nextIdx();
    let p = this.pts[i];
    if (Math.random() < 0.1 && this.pts.length > 3) p = this.pts[(i + 2) % this.pts.length];
    this.touch(this.pic.x + p.x * this.k, this.pic.y + p.y * this.k, true);
  }
}
