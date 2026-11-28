// Misi Jejak Pahlawan: telusuri titik-titik dengan jari. Mars ikut berjalan di jejak jari sampai ke jeruk di ujung.
// Latihan pra-menulis: garis lurus (tingkat 1), zig-zag (2), lengkung (3), bentuk (4), huruf (5, untuk usia 4+).
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, hush, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroShort } from "../core/hero.js";
import { rig, wipeIn, goTo, ring, popNumber } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// tol: jarak jari dari jejak yang masih dihitung "di jejak" (dalam U).
export const TIERS = [
  { set: "lurus", tol: 14 },
  { set: "zigzag", tol: 12 },
  { set: "lengkung", tol: 11 },
  { set: "bentuk", tol: 10 },
  { set: "huruf", tol: 9 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, tol: P.tol - 1 });
const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const wave = (n = 40, amp = 0.25, k = 2) => Array.from({ length: n + 1 }, (_, i) => [0.05 + 0.9 * i / n, 0.5 - Math.sin(i / n * Math.PI * k) * amp]);
// Jejak dalam koordinat 0..1. square: digambar di kotak persegi (bentuk dan huruf).
const PATHS = {
  lurus: [
    { name: "garis lurus", pts: [[0.05, 0.5], [0.95, 0.5]] },
    { name: "garis turun", pts: [[0.5, 0.05], [0.5, 0.95]], square: true },
    { name: "garis miring", pts: [[0.1, 0.15], [0.9, 0.85]] },
    { name: "garis naik", pts: [[0.1, 0.85], [0.9, 0.15]] }
  ],
  zigzag: [
    { name: "zig-zag", pts: [[0.05, 0.7], [0.3, 0.3], [0.55, 0.7], [0.8, 0.3], [0.95, 0.55]] },
    { name: "tangga", pts: [[0.05, 0.85], [0.35, 0.85], [0.35, 0.5], [0.65, 0.5], [0.65, 0.15], [0.95, 0.15]] },
    { name: "gunung", pts: [[0.1, 0.85], [0.5, 0.15], [0.9, 0.85]] }
  ],
  lengkung: [
    { name: "ombak", pts: wave(40, 0.25, 2) },
    { name: "pelangi", pts: arc(0.5, 0.75, 0.42, Math.PI, Math.PI * 2) },
    // Mangkuk: dari kiri turun ke bawah lalu naik ke kanan.
    { name: "mangkuk", pts: arc(0.5, 0.25, 0.42, Math.PI, 0) }
  ],
  bentuk: [
    // Bentuk tertutup berhenti sedikit sebelum titik awal, supaya jeruk tujuan tidak tertutup Mars di awal.
    { name: "lingkaran", pts: arc(0.5, 0.5, 0.4, -Math.PI / 2, Math.PI * 1.3, 36), square: true },
    { name: "kotak", pts: [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85], [0.15, 0.4]], square: true },
    { name: "segitiga", pts: [[0.5, 0.1], [0.9, 0.88], [0.1, 0.88], [0.36, 0.37]], square: true }
  ],
  huruf: [
    { name: "huruf L", letter: "L", pts: [[0.3, 0.1], [0.3, 0.9], [0.78, 0.9]], square: true },
    { name: "huruf M", letter: "M", pts: [[0.15, 0.9], [0.15, 0.1], [0.5, 0.6], [0.85, 0.1], [0.85, 0.9]], square: true },
    { name: "huruf U", letter: "U", pts: [[0.25, 0.1], [0.25, 0.6], ...arc(0.5, 0.6, 0.25, Math.PI, 0, 16).slice(1), [0.75, 0.1]], square: true },
    { name: "huruf Z", letter: "Z", pts: [[0.2, 0.15], [0.8, 0.15], [0.2, 0.85], [0.8, 0.85]], square: true },
    { name: "huruf W", letter: "W", pts: [[0.08, 0.15], [0.28, 0.85], [0.5, 0.4], [0.72, 0.85], [0.92, 0.15]], square: true },
    { name: "huruf S", letter: "S", pts: [...arc(0.5, 0.3, 0.2, -0.2, -Math.PI * 1.5, 18), ...arc(0.5, 0.7, 0.2, -Math.PI / 2, Math.PI * 0.95, 18).slice(1)], square: true }
  ]
};
const RAINBOW = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x6CCB5F, 0x3D8BFF, 0xA879F0];
const ROUND = 3;

export class Jejak extends Phaser.Scene {
  constructor(){ super("jejak"); }

  create(){
    this.noTrail = true; // jejak kilau jari dimatikan: layar ini punya garisnya sendiri
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "jejak", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.jejak === 0;
    this.doneCount = 0; this.slips = 0; this.done = false; this.hand = null; this.pressing = false; this.onPath = false;
    this.talk = talker(this, 4500);
    this.queue = Phaser.Utils.Array.Shuffle(PATHS[this.P.set].slice()).slice(0, ROUND);
    while (this.queue.length < ROUND) this.queue.push(pick(PATHS[this.P.set]));
    wipeIn(this);

    // Papan gambar: kertas krem dengan kisi lembut di atas meja kayu.
    sky(this, 0xFFE7C2, 0xFFD7A0);
    const g = this.add.graphics();
    const bx0 = landscape ? U * 22 : U * 5, bx1 = W - (landscape ? U * 14 : U * 5);
    const by0 = landscape ? U * 20 : H * 0.17, by1 = landscape ? H - U * 8 : H * 0.84;
    g.fillStyle(0x2B2350, 0.12); g.fillRoundedRect(bx0 + U, by0 + U * 1.5, bx1 - bx0, by1 - by0, U * 5);
    g.fillStyle(0xFFFDF6, 1); g.fillRoundedRect(bx0, by0, bx1 - bx0, by1 - by0, U * 5);
    g.lineStyle(U * 0.3, 0xBFE3FA, 1);
    for (let x = bx0 + U * 8; x < bx1; x += U * 8) g.lineBetween(x, by0 + U * 2, x, by1 - U * 2);
    for (let y = by0 + U * 8; y < by1; y += U * 8) g.lineBetween(bx0 + U * 2, y, bx1 - U * 2, y);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(bx0, by0, bx1 - bx0, by1 - by0, U * 5);
    // Krayon hiasan di pojok.
    const cr = this.add.graphics();
    RAINBOW.slice(0, 4).forEach((c, i) => { cr.fillStyle(c, 1); cr.fillRoundedRect(bx1 - U * 22 + i * U * 5, by1 + U * 1.5, U * 4, U * 12, U * 1.5); });
    cr.setDepth(1);
    // Coretan lucu di pojok kertas: bergoyang, dan meletup gembira saat disentuh.
    const doodles = [[bx0 + U * 7, by0 + U * 7, 0xFFD23F, 5], [bx1 - U * 7, by0 + U * 7, 0xFF8FB1, 6], [bx0 + U * 7, by1 - U * 7, 0x8ED8FF, 8]];
    doodles.forEach(([dx, dy, col, pts], i) => {
      const d = this.add.star(dx, dy, pts, U * 1.8, U * 4, col).setStrokeStyle(U * 0.5, COLOR.garis).setDepth(1).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: d, angle: { from: -12, to: 12 }, duration: 900 + i * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: d, scale: 1.12, duration: 700 + i * 150, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      d.on("pointerdown", () => { sfx.pop(); burst(this, d.x, d.y, U, col, 8); this.tweens.add({ targets: d, scale: 1.6, duration: 120, yoyo: true }); });
    });
    const m = U * 12;
    this.box = { x0: bx0 + m, x1: bx1 - m, y0: by0 + m, y1: by1 - m };

    this.guide = this.add.graphics().setDepth(2);
    this.ink = this.add.graphics().setDepth(3);
    this.dotLayer = this.add.container(0, 0).setDepth(4);
    this.letter = text(this, 0, 0, "", U * 10, "#F3E6D3", "#F3E6D3").setDepth(1).setVisible(false);

    const mh = U * (landscape ? 16 : 14);
    this.mh = mh;
    this.mars = rig(this, heroType(this), 0, 0, mh).setDepth(10);
    this.goal = fit(this.add.image(0, 0, "fruit_jeruk"), U * 13).setDepth(9);
    this.tweens.add({ targets: this.goal, scale: this.goal.scale * 1.12, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.startRing = this.add.circle(0, 0, U * 9, 0xffffff, 0).setStrokeStyle(U * 0.8, COLOR.oranye).setDepth(8);
    this.tweens.add({ targets: this.startRing, scale: 1.5, alpha: 0, duration: 900, repeat: -1 });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.trace(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing) this.trace(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; this.onPath = false; });

    this.setPath(this.queue[0]);
    this.idle = idleHint(this, () => this.hint());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // Ubah jejak 0..1 menjadi titik-titik rapat di layar.
  setPath(def){
    const U = unit(this).U, b = this.box;
    let x0 = b.x0, y0 = b.y0, w = b.x1 - b.x0, h = b.y1 - b.y0;
    if (def.square){ const s = Math.min(w, h); x0 += (w - s) / 2; y0 += (h - s) / 2; w = h = s; }
    const way = def.pts.map(([x, y]) => [x0 + x * w, y0 + y * h]);
    const pts = [];
    const step = U * 1.5;
    for (let i = 0; i < way.length - 1; i++){
      const [ax, ay] = way[i], [bx, by] = way[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / step));
      for (let k = 0; k < n; k++) pts.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n });
    }
    pts.push({ x: way[way.length - 1][0], y: way[way.length - 1][1] });
    this.pts = pts; this.i = 0; this.def = def; this.active = true; this.lastSound = 0;
    // Jalur pucat lebar + titik-titik putih.
    this.guide.clear(); this.ink.clear(); this.dotLayer.removeAll(true);
    this.guide.lineStyle(this.P.tol * U * 1.3, 0xFFD9A8, 0.55); this.strokePts(this.guide, pts);
    this.dotObjs = [];
    const every = Math.max(3, Math.round(U * 6 / step));
    for (let k = 0; k < pts.length; k += every){
      const o = this.add.circle(pts[k].x, pts[k].y, U * 1.5, 0xffffff, 1).setStrokeStyle(U * 0.5, COLOR.garis);
      o.k = k; this.dotLayer.add(o); this.dotObjs.push(o);
    }
    // Panah kecil di awal menunjukkan arah.
    const a = Math.atan2(pts[Math.min(6, pts.length - 1)].y - pts[0].y, pts[Math.min(6, pts.length - 1)].x - pts[0].x);
    const arr = this.add.triangle(pts[0].x + Math.cos(a) * U * 13, pts[0].y + Math.sin(a) * U * 13, 0, -U * 2.5, U * 4, 0, 0, U * 2.5, COLOR.oranye).setAngle(Phaser.Math.RadToDeg(a)).setStrokeStyle(U * 0.4, COLOR.garis);
    this.dotLayer.add(arr);
    this.tweens.add({ targets: arr, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });
    this.arrow = arr;
    // Gelombang kecil berjalan di sepanjang titik-titik: "ikuti aku!" (hanya titik yang belum dilewati).
    if (this.waveEv) this.waveEv.remove();
    this.waveEv = this.time.addEvent({ delay: 2800, loop: true, callback: () => {
      if (this.pressing || this.done || !this.active) return;
      this.dotObjs.forEach((o, n) => { if (o.k > this.i) this.time.delayedCall(n * 45, () => o.active && this.tweens.add({ targets: o, scale: { from: 1, to: 1.7 }, duration: 110, yoyo: true, ease: "Quad.easeOut" })); });
    }});
    const end = pts[pts.length - 1];
    this.goal.setPosition(end.x, end.y).setVisible(true).setAlpha(1);
    this.placeMars(0, true);
    if (def.letter){ this.letter.setText(def.letter).setFontSize(Math.round(Math.min(w, h) * 1.1)).setPosition(x0 + w / 2, y0 + h / 2).setVisible(true); }
    else this.letter.setVisible(false);
    const say = def.letter ? `Ayo tulis ${def.name}!` : `Ikuti ${def.name}, bawa Mars ke jeruk!`;
    this.time.delayedCall(this.doneCount ? 300 : 500, () => speak(say));
    if (this.firstTime && this.doneCount === 0) this.time.delayedCall(1600, () => this.hint());
  }

  strokePts(g, pts){ g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts) g.lineTo(p.x, p.y); g.strokePath(); }

  placeMars(i, snap){
    const p = this.pts[i], q = this.pts[Math.min(i + 4, this.pts.length - 1)];
    const x = p.x, y = p.y + this.mh * 0.45;
    if (snap){ this.mars.setPosition(x, y); this.startRing.setPosition(p.x, p.y); }
    else {
      // Super L berlari mengikuti jari dengan kakinya sendiri.
      if (this.mars.parts.armL && Math.abs(x - this.mars.x) + Math.abs(y - this.mars.y) > 1){ this.mars.runDir = Phaser.Math.Clamp((x - this.mars.x) / 8, -0.6, 0.6); this.mars.runRate = 3.4; this.mars.poseFor("run", 220); }
      this.mars.x += (x - this.mars.x) * 0.6; this.mars.y += (y - this.mars.y) * 0.6;
    }
    this.mars.homeY = this.mars.y;
    this.mars.extra.lean = Phaser.Math.Clamp((q.x - p.x) / (unit(this).U * 6) * 10, -14, 14);
  }

  trace(x, y, start){
    if (!this.active || this.done) return;
    const U = unit(this).U, tol = this.P.tol * U;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    // Cari titik terdekat di depan posisi Mars (tidak boleh melompat terlalu jauh).
    let best = -1, bd = Infinity;
    const look = Math.round(tol / (U * 1.5)) * 3;
    for (let j = this.i; j <= Math.min(this.pts.length - 1, this.i + look); j++){
      const dd = Math.hypot(this.pts[j].x - x, this.pts[j].y - y);
      if (dd < bd){ bd = dd; best = j; }
    }
    if (bd < tol){
      this.onPath = true;
      if (best > this.i) this.advance(best);
    } else if (bd > tol * 1.5){
      if (this.onPath){ this.slips++; this.onPath = false; if (this.slips % 3 === 1) this.talk("Pelan-pelan, ikuti titiknya, ya."); }
      if (start){ sfx.soft(); ring(this, x, y, U); }
    }
  }

  advance(j){
    const U = unit(this).U;
    const from = this.i;
    this.i = j;
    // Tinta pelangi di belakang Mars.
    for (let k = from; k < j; k++){
      const c = RAINBOW[Math.floor(k / 10) % RAINBOW.length];
      this.ink.lineStyle(U * 3.2, c, 1);
      this.ink.lineBetween(this.pts[k].x, this.pts[k].y, this.pts[k + 1].x, this.pts[k + 1].y);
    }
    for (const o of this.dotObjs) if (!o.lit && o.k <= j){
      o.lit = true;
      o.setFillStyle(RAINBOW[Math.floor(o.k / 10) % RAINBOW.length], 1);
      this.tweens.killTweensOf(o); this.tweens.add({ targets: o, scale: { from: 1, to: 1.8 }, duration: 120, yoyo: true });
    }
    if (this.arrow && j > 4){ this.arrow.destroy(); this.arrow = null; this.startRing.setVisible(false); }
    const prog = j / (this.pts.length - 1);
    if (this.time.now - this.lastSound > 90){ this.lastSound = this.time.now; sfx.trace(prog); }
    // Bintang kecil berkilau di jari.
    if (Math.random() < 0.5){
      const p = this.pts[j];
      const s = this.add.star(p.x, p.y, 5, U * 0.7, U * 1.6, 0xFFD23F).setDepth(12);
      this.tweens.add({ targets: s, y: s.y - U * 5, x: s.x + (Math.random() - 0.5) * U * 6, alpha: 0, angle: 120, duration: 500, onComplete: () => s.destroy() });
    }
    this.placeMars(j, false);
    if (j >= this.pts.length - 1) this.complete();
  }

  complete(){
    const U = unit(this).U;
    this.active = false; this.pressing = false;
    this.doneCount++;
    const end = this.pts[this.pts.length - 1];
    this.placeMars(this.pts.length - 1, true);
    sfx.star(); this.time.delayedCall(120, () => sfx.yum());
    burst(this, end.x, end.y, U, COLOR.oranye, 14);
    ring(this, end.x, end.y, U, COLOR.kuning, 6);
    this.tweens.add({ targets: this.goal, scale: 0.01, duration: 250, ease: "Back.easeIn" });
    popNumber(this, end.x, end.y - U * 14, this.doneCount, U);
    this.dots.fill(this.doneCount - 1);
    this.mars.jump(U * 6, { face: "happy" });
    // Jejak yang selesai berkilau sekali dari awal ke akhir.
    this.dotObjs.forEach((o, i) => this.tweens.add({ targets: o, scale: 1.6, duration: 120, yoyo: true, delay: i * 25 }));
    const line = this.def.letter ? `Hebat! Kamu menulis ${this.def.name}!` : pick([`Hore! ${heroShort(this)} dapat jeruk!`, "Pintar! Jejaknya pas sekali!", "Keren! Garisnya rapi!"]);
    speak(line);
    if (this.doneCount >= ROUND) return this.time.delayedCall(900, () => this.finish());
    this.time.delayedCall(1900, () => { if (!this.done) this.setPath(this.queue[this.doneCount]); });
  }

  hint(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    this.talk(this.def.letter ? `Ikuti titiknya untuk ${this.def.name}.` : `Taruh jari di ${heroShort(this)}, lalu geser mengikuti titik!`, { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const pts = this.pts, i0 = this.i, i1 = Math.min(pts.length - 1, this.i + 30);
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: 1600, repeat: 1, onUpdate: () => {
      if (!this.hand) return;
      const p = pts[Math.round(i0 + (i1 - i0) * o.t)];
      this.hand.setPosition(p.x + U * 2, p.y + U * 2);
    }, onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.slips / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per >= 5 ? "fail" : per <= 1.5 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "jejak", stars, result, { count: this.doneCount, set: this.P.set }, 1500);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "jejak" }); }

  ujiStatus(){ return `jejak t${this.tier} ${this.def ? this.def.name : ""} selesai=${this.doneCount}/${ROUND} titik=${this.i}/${this.pts ? this.pts.length - 1 : 0} meleset=${this.slips}`; }
  ujiBot(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    // Jari "balita": bergerak maju sepanjang jejak dengan sedikit goyang, kadang keluar jalur.
    const j = Math.min(this.pts.length - 1, this.i + 8), p = this.pts[j];
    const off = Math.random() < 0.1 ? U * 20 : U * 3;
    this.trace(this.pts[this.i].x, this.pts[this.i].y, true);
    this.trace(p.x + (Math.random() - 0.5) * off, p.y + (Math.random() - 0.5) * off, false);
  }
}
