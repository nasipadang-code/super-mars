// Misi Sikat Gigi: kucing membuka mulut lebar, kuman lucu menempel di giginya. Anak menggosok kuman dengan sikat
// (geser jari bolak-balik, atau ketuk-ketuk), busa muncul, kuman tertawa geli lalu terpental. Setelah semua bersih:
// ketuk gelas untuk berkumur, gigi berkilau. Tema dari game lama "Aku Bisa Sendiri: sikat gigi", dibuat jadi aksi.
// Tidak ada gagal: anak kecil selalu berhasil, kecepatannya hanya menentukan bintang.
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring, popNumber } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// germs: jumlah kuman. rub: lama menggosok satu kuman (dalam "detik gosok"). move: kuman berpindah gigi.
export const TIERS = [
  { germs: 2, rub: 0.6, move: 0 },
  { germs: 3, rub: 0.8, move: 0 },
  { germs: 4, rub: 0.9, move: 0 },
  { germs: 5, rub: 1.0, move: 1 },
  { germs: 6, rub: 1.1, move: 1 }
];
const STEP = P => ({ ...P, germs: Math.min(8, P.germs + 1) });
// Pasien berganti tiap level supaya tidak monoton.
const PATIENTS = [
  { name: "Kucing Oranye", fur: 0xFFA24C, dark: 0xE0610A, inner: 0xFFD7B0 },
  { name: "Kucing Putih", fur: 0xFFFFFF, dark: 0xC9CFDA, inner: 0xFFE3EC },
  { name: "Kucing Hitam", fur: 0x4A4560, dark: 0x2B2350, inner: 0x8C83A8 }
];
const GERM = [0x7ED36B, 0xA879F0, 0x38C1C9, 0xFF8FB1];
const LINE = COLOR.garis;

export class Gigi extends Phaser.Scene {
  constructor(){ super("gigi"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "gigi", TIERS, STEP);
    this.firstTime = d.wins.gigi === 0;
    this.done = false; this.rinsing = false; this.pressing = false; this.cleaned = 0; this.hand = null;
    this.t0 = this.time.now; this.foamN = 0; this.lastRubSfx = 0;
    this.talk = talker(this, 4000);
    this.pat = PATIENTS[(this.level - 1) % PATIENTS.length];
    wipeIn(this);

    // Kamar mandi: ubin biru muda, handuk, gelembung sabun melayang.
    sky(this, 0xE4F6FF, 0xBFE6FA);
    const tile = this.add.graphics();
    tile.lineStyle(U * 0.3, 0xffffff, 0.8);
    const ts = U * 12;
    for (let x = ts; x < W; x += ts) tile.lineBetween(x, 0, x, H);
    for (let y = ts; y < H; y += ts) tile.lineBetween(0, y, W, y);
    tile.fillStyle(0x9ED5F0, 1); tile.fillRect(0, H * 0.9, W, H * 0.1);
    this.time.addEvent({ delay: 900, loop: true, callback: () => this.ambientBubble() });

    // Wajah pasien besar di tengah.
    const R = landscape ? H * 0.4 : W * 0.43;
    const cx = landscape ? W * 0.56 : W * 0.5, cy = landscape ? H * 0.52 : H * 0.44;
    this.face = this.add.container(cx, cy).setDepth(5);
    this.R = R;
    this.drawFace(R);
    this.tweens.add({ targets: this.face, scaleY: 1.015, scaleX: 0.99, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Gigi: lima di atas, lima di bawah, mengikuti bentuk mulut.
    const mx = 0, my = R * 0.28, a = R * 0.62, b = R * 0.36;
    this.mouth = { x: cx + mx, y: cy + my, a, b };
    const tw = a * 2 * 0.78 / 5, th = b * 0.62;
    this.teeth = [];
    for (const row of [-1, 1]){
      for (let k = 0; k < 5; k++){
        const dx = (k - 2) * tw * 1.02;
        const edge = b * Math.sqrt(Math.max(0, 1 - (dx / a) ** 2));
        const y = my + row * (edge - th * 0.5);
        const t = this.add.graphics();
        t.fillStyle(0xffffff, 1); t.fillRoundedRect(-tw * 0.45, -th * 0.5, tw * 0.9, th, tw * 0.3);
        t.lineStyle(Math.max(2, R * 0.012), LINE, 1); t.strokeRoundedRect(-tw * 0.45, -th * 0.5, tw * 0.9, th, tw * 0.3);
        t.fillStyle(0xE8F4FF, 1); t.fillRoundedRect(-tw * 0.3, -th * 0.32, tw * 0.18, th * 0.5, tw * 0.08);
        t.setPosition(dx, y);
        this.face.add(t);
        this.teeth.push({ g: t, x: cx + dx, y: cy + y, w: tw, h: th });
      }
    }

    // Kuman di gigi-gigi acak.
    const spots = Phaser.Utils.Array.Shuffle([...this.teeth.keys()]).slice(0, this.P.germs);
    this.germs = spots.map((ti, i) => this.makeGerm(ti, GERM[i % GERM.length], tw * 0.78));

    // Mars menyemangati di pojok.
    const mh = landscape ? H * 0.3 : H * 0.17;
    this.mh = mh;
    this.mars = rig(this, "mars", landscape ? W * 0.13 : W * 0.15, landscape ? H * 0.94 : H * 0.97, mh).setDepth(8);

    // Sikat gigi: diam di tempatnya sambil bergoyang, mengikuti jari saat ditekan.
    this.brushRest = landscape ? { x: W * 0.88, y: H * 0.62 } : { x: W * 0.78, y: H * 0.86 };
    this.brush = this.makeBrush(R * 0.5).setPosition(this.brushRest.x, this.brushRest.y).setDepth(30);
    this.brushT = { ...this.brushRest };
    this.restWiggle = this.tweens.add({ targets: this.brush, angle: { from: -12, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.events.on("update", this.tick, this);
    this.events.once("shutdown", () => this.events.off("update", this.tick, this));

    // Gelas kumur (muncul di akhir).
    this.cup = this.makeCup(R * 0.32).setPosition(landscape ? W * 0.88 : W * 0.5, landscape ? H * 0.3 : H * 0.8).setDepth(29).setVisible(false);

    this.dots = progressDots(this, this.P.germs, "iconStar");
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => {
      if (this.done) return;
      if (over.includes(this.cup)) return;
      this.pressing = true; this.lastP = { x: p.x, y: p.y };
      this.tweens.killTweensOf(this.brush); this.brush.setAngle(-20);
      this.brushT = { x: p.x, y: p.y };
      this.tapAt(p.x, p.y);
    });
    this.input.on("pointermove", p => {
      if (!this.pressing || this.done) return;
      this.brushT = { x: p.x, y: p.y };
      const dist = Math.hypot(p.x - this.lastP.x, p.y - this.lastP.y);
      this.lastP = { x: p.x, y: p.y };
      this.scrub(p.x, p.y, dist);
    });
    const up = () => { if (!this.pressing) return; this.pressing = false; this.brushT = { ...this.brushRest }; this.restWiggle = this.tweens.add({ targets: this.brush, angle: { from: -12, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 400 }); };
    this.input.on("pointerup", up);
    this.input.on("pointerupoutside", up);

    this.idle = idleHint(this, () => this.hint());
    const intro = `${this.pat.name} mau sikat gigi! Ada kuman nakal. Ayo gosok sampai bersih!`;
    this.time.delayedCall(450, () => speak(intro));
    this.time.delayedCall(600, () => this.mars.react("wow"));
    if (this.firstTime) this.time.delayedCall(2600, () => this.hint());
    onResize(this, () => this.scene.restart());
  }

  drawFace(R){
    const p = this.pat, g = this.add.graphics(), lw = Math.max(3, R * 0.025);
    // Telinga.
    for (const s of [-1, 1]){
      g.fillStyle(p.fur, 1); g.lineStyle(lw, LINE, 1);
      g.fillTriangle(s * R * 0.85, -R * 0.35, s * R * 0.35, -R * 0.82, s * R * 0.92, -R * 1.02);
      g.strokeTriangle(s * R * 0.85, -R * 0.35, s * R * 0.35, -R * 0.82, s * R * 0.92, -R * 1.02);
      g.fillStyle(0xFF8FB1, 1); g.fillTriangle(s * R * 0.78, -R * 0.45, s * R * 0.48, -R * 0.76, s * R * 0.84, -R * 0.88);
    }
    g.fillStyle(p.fur, 1); g.fillEllipse(0, 0, R * 2, R * 1.8);
    g.lineStyle(lw, LINE, 1); g.strokeEllipse(0, 0, R * 2, R * 1.8);
    // Garis bulu di dahi.
    g.lineStyle(lw * 1.2, p.dark, 1);
    for (let k = -1; k <= 1; k++){ g.beginPath(); g.moveTo(k * R * 0.14, -R * 0.82); g.lineTo(k * R * 0.12, -R * 0.62); g.strokePath(); }
    // Pipi.
    g.fillStyle(0xFF8FB1, 0.55); g.fillEllipse(-R * 0.62, R * 0.08, R * 0.3, R * 0.18); g.fillEllipse(R * 0.62, R * 0.08, R * 0.3, R * 0.18);
    // Mulut terbuka lebar.
    const my = R * 0.28, a = R * 0.62, b = R * 0.36;
    g.fillStyle(0x8E2D3A, 1); g.fillEllipse(0, my, a * 2, b * 2);
    g.fillStyle(0xFF7A93, 1); g.fillEllipse(0, my + b * 0.45, a * 1.1, b * 0.8);
    g.lineStyle(lw, LINE, 1); g.strokeEllipse(0, my, a * 2, b * 2);
    this.face.add(g);
    // Mata (bisa berkedip dan berubah).
    this.eyes = this.add.graphics();
    this.face.add(this.eyes);
    this.setEyes("open");
    // Kumis.
    const wk = this.add.graphics();
    wk.lineStyle(lw * 0.8, LINE, 1);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]){ wk.lineBetween(s * R * 0.7, R * 0.1 + k * R * 0.07, s * R * 1.12, R * 0.02 + k * R * 0.13); }
    this.face.add(wk);
    // Kedip.
    const blink = () => { if (!this.scene.isActive()) return; if (this.eyeMode === "open"){ this.setEyes("closed"); this.time.delayedCall(120, () => this.eyeMode === "closed" && this.setEyes("open")); } this.time.delayedCall(2200 + Math.random() * 2500, blink); };
    this.time.delayedCall(1800, blink);
  }

  setEyes(mode){
    const R = this.R, e = this.eyes, lw = Math.max(3, R * 0.03);
    this.eyeMode = mode;
    e.clear();
    for (const s of [-1, 1]){
      const x = s * R * 0.36, y = -R * 0.22;
      if (mode === "open"){
        e.fillStyle(0xffffff, 1); e.fillCircle(x, y, R * 0.13);
        e.lineStyle(lw, LINE, 1); e.strokeCircle(x, y, R * 0.13);
        e.fillStyle(LINE, 1); e.fillCircle(x + s * R * 0.01, y + R * 0.02, R * 0.07);
        e.fillStyle(0xffffff, 1); e.fillCircle(x + R * 0.03, y - R * 0.02, R * 0.025);
      } else if (mode === "happy"){
        e.lineStyle(lw * 1.3, LINE, 1); e.beginPath(); e.arc(x, y + R * 0.04, R * 0.1, Math.PI * 1.1, Math.PI * 1.9); e.strokePath();
      } else if (mode === "giggle"){
        // Mata "> <" karena geli.
        e.lineStyle(lw * 1.3, LINE, 1);
        e.beginPath(); e.moveTo(x - s * R * 0.09, y - R * 0.07); e.lineTo(x + s * R * 0.05, y); e.lineTo(x - s * R * 0.09, y + R * 0.07); e.strokePath();
      } else {
        e.lineStyle(lw * 1.3, LINE, 1); e.lineBetween(x - R * 0.1, y, x + R * 0.1, y);
      }
    }
  }

  makeGerm(ti, color, size){
    const t = this.teeth[ti];
    const c = this.add.container(t.x, t.y).setDepth(12);
    const body = this.add.graphics();
    const r = size * 0.42;
    body.fillStyle(color, 1); body.lineStyle(Math.max(2, r * 0.12), LINE, 1);
    for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; body.fillCircle(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.32); body.strokeCircle(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.32); }
    body.fillCircle(0, 0, r); body.strokeCircle(0, 0, r);
    const face = this.add.graphics();
    c.add([body, face]);
    c.r = r; c.ti = ti; c.dirt = 1; c.alive = true; c.face = face; c.body = body;
    c.draw = mode => {
      face.clear();
      const ew = r * 0.22;
      if (mode === "giggle"){
        face.lineStyle(Math.max(2, r * 0.12), LINE, 1);
        face.lineBetween(-r * 0.45, -r * 0.2, -r * 0.15, -r * 0.05); face.lineBetween(-r * 0.45, r * 0.1, -r * 0.15, -r * 0.05);
        face.lineBetween(r * 0.45, -r * 0.2, r * 0.15, -r * 0.05); face.lineBetween(r * 0.45, r * 0.1, r * 0.15, -r * 0.05);
        face.fillStyle(LINE, 1); face.fillEllipse(0, r * 0.38, r * 0.5, r * 0.34);
      } else {
        face.fillStyle(0xffffff, 1); face.fillCircle(-r * 0.3, -r * 0.1, ew); face.fillCircle(r * 0.3, -r * 0.1, ew);
        face.fillStyle(LINE, 1); face.fillCircle(-r * 0.27, -r * 0.08, ew * 0.55); face.fillCircle(r * 0.33, -r * 0.08, ew * 0.55);
        face.lineStyle(Math.max(2, r * 0.1), LINE, 1); face.beginPath(); face.arc(0, r * 0.22, r * 0.25, 0.2, Math.PI - 0.2); face.strokePath();
      }
    };
    c.draw("idle");
    // Kuman bergoyang menari (napas dan miring), muncul dengan meletup.
    c.setScale(0.01);
    this.tweens.add({ targets: c, scale: 1, duration: 380, delay: 300 + Math.random() * 400, ease: "Back.easeOut" });
    c.dance = this.tweens.add({ targets: c, angle: { from: -12, to: 12 }, duration: 380 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    // Kuman berpindah gigi (tingkat atas).
    if (this.P.move) c.hopEv = this.time.addEvent({ delay: 3200 + Math.random() * 2000, loop: true, callback: () => this.germHop(c) });
    return c;
  }

  germHop(c){
    if (!c.alive || this.pressing && this.nearBrush(c)) return;
    const used = new Set(this.germs.filter(g => g.alive).map(g => g.ti));
    const row = Math.floor(c.ti / 5);
    const near = [c.ti - 1, c.ti + 1].filter(i => Math.floor(i / 5) === row).concat([c.ti + 5, c.ti - 5]).filter(i => i >= 0 && i < 10 && !used.has(i));
    if (!near.length) return;
    const ti = pick(near), t = this.teeth[ti];
    c.ti = ti; sfx.boing();
    this.tweens.add({ targets: c, x: t.x, duration: 420, ease: "Sine.easeInOut" });
    this.tweens.chain({ targets: c, tweens: [{ y: Math.min(c.y, t.y) - this.R * 0.15, duration: 210, ease: "Quad.easeOut" }, { y: t.y, duration: 210, ease: "Quad.easeIn" }] });
  }

  nearBrush(c){ const h = this.brushHead(); return Math.hypot(h.x - c.x, h.y - c.y) < c.r * 2.2; }
  brushHead(){ return { x: this.brush.x, y: this.brush.y }; }

  makeBrush(len){
    const c = this.add.container(0, 0);
    const g = this.add.graphics(), w = len * 0.16;
    // Titik (0,0) = kepala sikat, gagang memanjang ke kanan bawah.
    g.fillStyle(0x000000, 0.12); g.fillRoundedRect(w * 0.3, w * 0.5, len, w, w * 0.5);
    g.fillStyle(COLOR.oranye, 1); g.fillRoundedRect(w * 0.2, -w * 0.5, len, w, w * 0.5);
    g.lineStyle(Math.max(2, w * 0.16), LINE, 1); g.strokeRoundedRect(w * 0.2, -w * 0.5, len, w, w * 0.5);
    g.fillStyle(COLOR.kuning, 1); g.fillCircle(len * 0.8, 0, w * 0.25);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w * 1.6, -w * 0.6, w * 2, w * 1.2, w * 0.3);
    g.lineStyle(Math.max(2, w * 0.14), LINE, 1); g.strokeRoundedRect(-w * 1.6, -w * 0.6, w * 2, w * 1.2, w * 0.3);
    g.fillStyle(0x8ED8FF, 1);
    for (let k = 0; k < 5; k++) g.fillRoundedRect(-w * 1.5 + k * w * 0.38, -w * 1.35, w * 0.26, w * 0.8, w * 0.1);
    c.add(g);
    c.setAngle(-20);
    return c;
  }

  makeCup(s){
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12); g.fillEllipse(0, s * 0.62, s * 1.1, s * 0.24);
    g.fillStyle(0xFFFFFF, 0.9); g.fillRoundedRect(-s * 0.45, -s * 0.55, s * 0.9, s * 1.15, s * 0.15);
    g.fillStyle(0x8ED8FF, 1); g.fillRoundedRect(-s * 0.4, -s * 0.15, s * 0.8, s * 0.7, s * 0.12);
    g.lineStyle(Math.max(2, s * 0.06), LINE, 1); g.strokeRoundedRect(-s * 0.45, -s * 0.55, s * 0.9, s * 1.15, s * 0.15);
    g.fillStyle(0xffffff, 0.6); g.fillRoundedRect(-s * 0.3, -s * 0.45, s * 0.12, s * 0.8, s * 0.05);
    c.add(g);
    c.setSize(s * 1.6, s * 1.8).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.rinse());
    return c;
  }

  // Sikat mengejar jari dengan halus dan miring mengikuti arah gerak, supaya terasa seperti benda sungguhan.
  tick(time, delta){
    const b = this.brush; if (!b || !b.active) return;
    const k = Math.min(1, delta / 1000 * (this.pressing ? 22 : 8));
    const vx = (this.brushT.x - b.x) * k;
    b.x += vx; b.y += (this.brushT.y - b.y) * k;
    if (this.pressing) b.angle += ((-20 + Phaser.Math.Clamp(vx * 1.5, -25, 25)) - b.angle) * 0.3;
  }

  tapAt(x, y){
    // Ketukan di kuman juga menggosok sedikit (untuk anak yang belum bisa menggeser).
    const g = this.germAt(x, y);
    if (g) return this.rubGerm(g, 0.3);
    // Ketukan di wajah (bukan mulut): pasien tertawa geli.
    const f = this.face, R = this.R;
    const inMouth = ((x - this.mouth.x) / this.mouth.a) ** 2 + ((y - this.mouth.y) / this.mouth.b) ** 2 < 1;
    if (!inMouth && ((x - f.x) / R) ** 2 + ((y - f.y) / (R * 0.9)) ** 2 < 1) this.tickle();
  }

  tickle(){
    if (this.tickling) return;
    this.tickling = true;
    sfx.giggle();
    this.setEyes("giggle");
    this.tweens.add({ targets: this.face, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => { this.face.setAngle(0); this.setEyes("open"); this.tickling = false; } });
    this.talk(pick(["Hihihi, geli!", "Hihi! Giginya di mulut!", "Geli, geli!"]));
  }

  germAt(x, y){
    let best = null, bd = 1e9;
    for (const g of this.germs){ if (!g.alive) continue; const dd = Math.hypot(g.x - x, g.y - y); if (dd < g.r * 2.2 && dd < bd){ best = g; bd = dd; } }
    return best;
  }

  scrub(x, y, dist){
    const U = unit(this).U;
    const inMouth = ((x - this.mouth.x) / (this.mouth.a * 1.1)) ** 2 + ((y - this.mouth.y) / (this.mouth.b * 1.25)) ** 2 < 1;
    if (inMouth && dist > U * 0.5) this.foam(x, y);
    const g = this.germAt(x, y);
    if (g) this.rubGerm(g, dist / (U * 55 * this.P.rub));
  }

  rubGerm(g, amt){
    if (!g.alive || this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    g.dirt -= amt;
    // Kuman menggeliat geli dan mengecil.
    g.draw("giggle");
    if (g.calm) g.calm.remove();
    g.calm = this.time.delayedCall(400, () => g.alive && g.draw("idle"));
    g.setScale(0.55 + 0.45 * Math.max(0, g.dirt));
    g.x = this.teeth[g.ti].x + (Math.random() - 0.5) * g.r * 0.4;
    const now = this.time.now;
    if (now - this.lastRubSfx > 260){ this.lastRubSfx = now; sfx.bubble(); if (Math.random() < 0.35) sfx.giggle(); }
    if (g.dirt <= 0) this.popGerm(g);
  }

  popGerm(g){
    const U = unit(this).U;
    g.alive = false;
    if (g.hopEv) g.hopEv.remove();
    g.dance.stop();
    this.cleaned++;
    sfx.eek(); sfx.count(this.cleaned);
    burst(this, g.x, g.y, U, COLOR.kuning, 10);
    popNumber(this, g.x, g.y - g.r * 2, this.cleaned, U);
    this.dots.fill(this.cleaned - 1);
    // Kuman terpental keluar layar sambil berputar.
    const dir = g.x < this.face.x ? -1 : 1, { W, H } = unit(this);
    this.tweens.add({ targets: g, x: g.x + dir * W * 0.6, angle: dir * 720, duration: 900, ease: "Quad.easeIn" });
    this.tweens.chain({ targets: g, tweens: [{ y: g.y - H * 0.25, duration: 380, ease: "Quad.easeOut" }, { y: H * 1.2, duration: 520, ease: "Quad.easeIn", onComplete: () => g.destroy() }] });
    // Gigi di bawahnya berkilau.
    const t = this.teeth[g.ti];
    this.sparkle(t.x, t.y, U);
    this.mars.react("happy");
    this.setEyes("happy"); this.time.delayedCall(700, () => !this.done && this.setEyes("open"));
    if (this.cleaned >= this.P.germs) this.time.delayedCall(700, () => this.askRinse());
    else this.talk(pick(["Kumannya kabur!", "Bersih!", "Hore, satu lagi!", "Wangi!"]));
  }

  sparkle(x, y, U){
    const s = this.add.star(x, y, 4, U * 0.8, U * 3, 0xffffff).setStrokeStyle(U * 0.3, 0x8ED8FF).setDepth(14).setScale(0.1);
    sfx.ding();
    this.tweens.chain({ targets: s, tweens: [{ scale: 1.2, angle: 90, duration: 220, ease: "Back.easeOut" }, { scale: 0, angle: 180, duration: 400, delay: 200, onComplete: () => s.destroy() }] });
  }

  foam(x, y){
    if (this.foamN > 40) return;
    const U = unit(this).U;
    this.foamN++;
    const f = this.add.circle(x + (Math.random() - 0.5) * U * 6, y + (Math.random() - 0.5) * U * 4, U * (0.8 + Math.random() * 1.6), 0xffffff, 0.95).setStrokeStyle(U * 0.2, 0xBFE3FA).setDepth(11);
    this.tweens.add({ targets: f, scale: { from: 0.2, to: 1 }, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: f, alpha: 0, y: f.y - U * 2, duration: 600, delay: 900 + Math.random() * 600, onComplete: () => { f.destroy(); this.foamN--; } });
  }

  ambientBubble(){
    const { W, H, U } = unit(this);
    const b = this.add.circle(Math.random() * W, H + U * 4, U * (1 + Math.random() * 2), 0xffffff, 0.35).setStrokeStyle(U * 0.3, 0xffffff, 0.9).setDepth(1).setInteractive();
    this.tweens.add({ targets: b, y: -U * 6, x: b.x + (Math.random() - 0.5) * U * 20, duration: 6000 + Math.random() * 3000, onComplete: () => b.destroy() });
    b.once("pointerdown", () => { sfx.pop(); this.tweens.killTweensOf(b); this.tweens.add({ targets: b, scale: 1.8, alpha: 0, duration: 120, onComplete: () => b.destroy() }); });
  }

  askRinse(){
    if (this.done) return;
    this.rinsing = true;
    const U = unit(this).U;
    this.pressing = false; this.brushT = { ...this.brushRest };
    this.cup.setVisible(true).setScale(0.01);
    this.tweens.add({ targets: this.cup, scale: 1, duration: 400, ease: "Back.easeOut" });
    this.cupBob = this.tweens.add({ targets: this.cup, y: this.cup.y - U * 2.5, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 400 });
    speak("Semua kuman kabur! Sekarang kumur-kumur. Ketuk gelasnya!");
  }

  rinse(){
    if (this.done || !this.rinsing) return;
    this.done = true;
    const { U } = unit(this);
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.cupBob && this.cupBob.stop();
    sfx.splash();
    // Gelas miring, air memancur ke mulut, lalu gelembung kumur.
    this.tweens.add({ targets: this.cup, angle: -50, x: this.mouth.x + this.R * 0.9, y: this.mouth.y - this.R * 0.5, duration: 400, ease: "Quad.easeOut" });
    for (let i = 0; i < 16; i++){
      const w = this.add.circle(this.mouth.x + this.R * 0.7, this.mouth.y - this.R * 0.5, U * (0.8 + Math.random()), 0x8ED8FF).setDepth(13);
      this.tweens.add({ targets: w, x: this.mouth.x + (Math.random() - 0.5) * this.mouth.a, y: this.mouth.y + (Math.random() - 0.3) * this.mouth.b, duration: 380, delay: 350 + i * 30, ease: "Quad.easeIn", onComplete: () => w.destroy() });
    }
    this.time.delayedCall(800, () => {
      sfx.bubble();
      this.tweens.add({ targets: this.face, scaleX: 1.06, scaleY: 0.95, duration: 140, yoyo: true, repeat: 3 });
      this.setEyes("happy");
      for (let i = 0; i < 10; i++) this.time.delayedCall(i * 60, () => this.foam(this.mouth.x + (Math.random() - 0.5) * this.mouth.a, this.mouth.y));
    });
    this.time.delayedCall(1500, () => {
      // Semua gigi berkilau satu per satu.
      this.teeth.forEach((t, i) => this.time.delayedCall(i * 70, () => this.sparkle(t.x, t.y, U)));
      speak(pick([`Giginya ${this.pat.name} bersih dan berkilau!`, "Wah, giginya kinclong!", "Bersih sekali! Senyum!"]));
      this.mars.jump(this.mh * 0.25, { face: "happy", back: false });
    });
    const secs = (this.time.now - this.t0) / 1000 / this.P.germs;
    const stars = secs <= 5 ? 3 : secs <= 9 ? 2 : 1;
    const result = secs <= 6 ? "win" : "ok";
    endRound(this, "gigi", stars, result, { count: this.cleaned, patient: this.pat.name }, 2700);
  }

  hint(){
    if (this.done) return;
    const U = unit(this).U;
    if (this.rinsing){
      this.talk("Ketuk gelasnya untuk kumur!", { force: true });
      if (!this.hand){ this.hand = hintHand(this, U).setDepth(60); this.hand.setPosition(this.cup.x + U * 2, this.cup.y + U * 2); }
      return;
    }
    const g = this.germs.find(x => x.alive); if (!g) return;
    this.talk("Gosok kumannya bolak-balik!", { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U).setDepth(60).setPosition(g.x - U * 5, g.y + U * 2);
    this.tweens.add({ targets: this.hand, x: g.x + U * 5, duration: 300, yoyo: true, repeat: 4, onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "gigi" }); }

  ujiStatus(){ return `gigi t${this.tier} L${this.level} bersih=${this.cleaned}/${this.P.germs} kumur=${this.rinsing} selesai=${this.done}`; }
  ujiBot(){
    if (this.done) return;
    if (this.rinsing) return this.rinse();
    const g = this.germs.find(x => x.alive); if (!g) return;
    const U = unit(this).U;
    // Menggosok bolak-balik beberapa kali di atas kuman.
    this.pressing = true;
    for (let k = 0; k < 6; k++){ const x = g.x + (k % 2 ? 1 : -1) * U * 4; this.brushT = { x, y: g.y }; this.scrub(x, g.y, U * 8); }
    this.pressing = false;
  }
}
