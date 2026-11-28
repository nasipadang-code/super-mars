// Bos mini bergiliran: Awan Cemberut, Raja Nyamuk, Robot Karat (lihat core/bosses.js). Satu bos baru setiap 20 bintang.
// Setiap pertarungan punya tiga fase yang memakai gerakan game lain, dan tidak pernah ada kalah:
//   1. Gelitik: ketuk bos, pahlawan melempar bintang (seperti Lempar Bola) sampai bos tertawa.
//   2. Perisai: bos bersembunyi di gelembung; ketuk "peluru"-nya (tetes, nyamuk kecil, mur) seperti Tepuk Nyamuk untuk memecahkan gelembung.
//   3. Titik bintang: titik bersinar muncul di badan bos dan pindah-pindah; ketuk titiknya tepat waktu (seperti Petak Umpet).
// Peluru yang mengenai pahlawan hanya membuatnya basah atau kaget. Bos yang kembali lagi menjadi sedikit lebih kuat.
import { unit, sky, fit, COLOR, burst, onResize, text, hintHand } from "../core/ui.js";
import { sfx, speak, pick, startMusic } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { rig, goTo, wipeIn, impact, ring, sparkle, grass } from "../core/anim.js";
import { heroType, buddyType, heroShort, isKidHero } from "../core/hero.js";
import { wearHat, HATS, setWorn, drawHat } from "../core/hats.js";
import { CAPES, setCape } from "../core/capes.js";
import { confettiRain, popper, rocket, bloom } from "../core/party.js";
import { homeButton } from "../core/round.js";
import { BOSSES, bossKind, makeBoss, projectile, lerpCol } from "../core/bosses.js";

const L = 0x2B2350;
// Kotak sentuh tiap bos (dikali S): setengah lebar, setengah tinggi, geser y. Dibuat longgar untuk jari kecil.
const BOX = { awan: [0.58, 0.38, 0], nyamuk: [0.56, 0.36, -0.02], robot: [0.5, 0.48, 0] };
// Tempat titik bintang fase 3 (dikali S), di atas badan bos.
const SPOTS = {
  awan: [[-0.3, -0.05], [0.28, -0.08], [0, -0.2], [-0.12, 0.12], [0.16, 0.1], [0.38, 0.06]],
  nyamuk: [[-0.17, -0.1], [0.26, 0.05], [0.02, 0.02], [-0.3, 0.02], [0.38, 0.08], [0.1, -0.08]],
  robot: [[0, -0.24], [-0.2, 0.15], [0.2, 0.15], [0, 0.28], [-0.37, 0.13], [0.37, 0.13]]
};

export class Bos extends Phaser.Scene {
  constructor(){ super("bos"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game), mode = d.settings.mode || "biasa";
    wipeIn(this); startMusic();
    this.done = false; this.hits = 0; this.popped = 0; this.wet = 0; this.drops = []; this.__bot = null; this.leaving = false; this.canLeave = false;
    this.phase = 1; this.got = 0; this.spot = null; this.bubble = null; this.cracks = 0; this.spotMiss = 0;
    const lvl = this.lvl = d.boss || 0;
    const kind = this.kind = bossKind(lvl), B = this.B = BOSSES[kind];
    const round = Math.floor(lvl / BOSSES.length); // berapa kali bos ini sudah kembali
    const mk = { kecil: 0.7, biasa: 1, jagoan: 1.35 }[mode] || 1;
    const maxHp = Math.round((mode === "kecil" ? 6 : mode === "jagoan" ? 12 : 8) + lvl * (mode === "kecil" ? 0.6 : 1.2));
    this.p1 = Math.max(3, Math.round(maxHp * 0.45));
    this.p3 = Math.max(3, maxHp - this.p1);
    this.shieldNeed = (mode === "kecil" ? 3 : mode === "jagoan" ? 7 : 5) + Math.min(3, round);
    this.total = this.p1 + this.shieldNeed + this.p3;
    this.spotMs = Math.max(1300, (mode === "kecil" ? 3600 : mode === "jagoan" ? 2000 : 2700) - round * 250);
    this.dropEvery = Math.max(550, (mode === "kecil" ? 2300 : mode === "jagoan" ? 1150 : 1600) - lvl * 60);
    this.dropSpeed = U * (24 + Math.min(6, lvl) * 2) * mk;

    // Langit muram yang pelan-pelan cerah saat bos tertawa. Warnanya mengikuti bos.
    this.skyG = this.add.graphics().setDepth(-10);
    this.paintSky(0);
    const groundY = this.groundY = H * (landscape ? 0.84 : 0.85);
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x6FBF5E, 1); g.fillEllipse(W * 0.25, groundY + U * 2, W * 0.9, U * 16); g.fillEllipse(W * 0.85, groundY + U * 3, W * 0.8, U * 14);
    g.fillStyle(COLOR.hijau, 1); g.fillRect(0, groundY + U * 3, W, H);
    for (let x = U * 5; x < W; x += Math.max(U * 22, W / 6)) grass(this, x, groundY + U * 6, U, 0x5BB54E);

    const hh = Math.min(H * 0.2, W * 0.32);
    const hero = this.hero = rig(this, heroType(this), W * 0.42, groundY + U * 2, hh).setDepth(20);
    wearHat(this, hero);
    const buddy = this.buddy = rig(this, buddyType(this), W * 0.64, groundY + U * 3, hh * 0.85).setDepth(19);
    buddy.lookAt(W * 0.5); hero.lookAt(W * 0.5);
    if (isKidHero(this)) hero.setPose("ready", 0);

    const S = this.S = Math.min(W * (landscape ? 0.36 : 0.6), H * 0.4);
    this.cloudY = Math.max(U * 26, H * (landscape ? 0.3 : 0.27));
    const boss = this.cloud = makeBoss(this, kind, S).setPosition(W / 2, this.cloudY).setDepth(10);
    boss.setScale(0.1);
    this.tweens.add({ targets: boss, scale: 1, duration: 700, ease: "Back.easeOut", delay: 300 });
    this.t = 0; this.angry = 0;

    // Meteran ceria: pelangi yang terisi setiap kali bos tertawa, dengan tiga bulatan fase di depannya.
    this.meter = this.add.graphics().setDepth(60);
    this.mw = Math.min(W * 0.5, U * 62); this.mx = W / 2 - this.mw / 2 + U * 5; this.my = U * 9;
    this.sunIcon = fit(this.add.image(this.mx + this.mw + U * 4, this.my, "sun"), U * 9).setDepth(61);
    this.drawMeter();

    homeButton(this, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });

    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.tap(p.x, p.y); });
    this.time.delayedCall(600, () => speak(round ? `${B.name} datang lagi, lebih kuat! Ketuk dia, lempar bintang supaya dia tertawa!` : B.intro));
    this.hand = hintHand(this, U).setPosition(W / 2 + U * 4, this.cloudY + U * 4).setDepth(70);
    this.setRain(this.dropEvery);
    onResize(this, () => this.scene.restart());
  }

  setRain(ms){
    if (this.dropTimer) this.dropTimer.remove();
    this.dropTimer = this.time.addEvent({ delay: ms, loop: true, callback: () => this.drop() });
  }

  paintSky(t){
    const { W, H } = unit(this), g = this.skyG, B = this.B;
    g.clear();
    // Pita-pita warna (gradasi buatan sendiri, supaya juga tampil di HP yang memakai kanvas biasa).
    const top = lerpCol(B.sky[0], 0x8ED8FF, t), bot = lerpCol(B.sky[1], 0xFFF4E0, t), n = 16;
    for (let i = 0; i < n; i++){ g.fillStyle(lerpCol(top, bot, i / (n - 1)), 1); g.fillRect(0, H * i / n, W, H / n + 1); }
  }

  drawMeter(){
    const { U } = unit(this), g = this.meter, k = this.got / this.total, h = U * 5;
    g.clear();
    g.fillStyle(0xffffff, 0.9); g.fillRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
    const cols = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED36B, 0x5BC0F8, 0xA879F0];
    const fw = this.mw * k;
    if (fw > 1){
      const seg = this.mw / cols.length;
      cols.forEach((col, i) => { const x0 = this.mx + i * seg, w = Math.min(seg, fw - i * seg); if (w > 0){ g.fillStyle(col, 1); g.fillRect(x0, this.my - h / 2 + U * 0.5, w, h - U); } });
    }
    g.lineStyle(U * 0.6, L, 1); g.strokeRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
    // Tiga bulatan fase: yang sudah lewat hijau bercentang, yang sekarang kuning besar.
    for (let i = 0; i < 3; i++){
      const x = this.mx - U * 14 + i * U * 4.6, now = i + 1 === this.phase, past = i + 1 < this.phase || this.done;
      const r = U * (now ? 1.9 : 1.4);
      g.fillStyle(past ? COLOR.hijau : now ? COLOR.kuning : 0xffffff, 1); g.fillCircle(x, this.my, r);
      g.lineStyle(U * 0.45, L, 1); g.strokeCircle(x, this.my, r);
    }
  }

  update(time, delta){
    if (!this.cloud) return;
    const { W, U } = unit(this), dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const c = this.cloud;
    if (!this.done){
      const sp = (this.phase === 2 ? 0.45 : 0.55) + Math.min(6, this.lvl) * 0.05 + (this.got / this.total) * 0.35;
      const swing = this.phase === 3 ? 0.75 : 1;
      c.x = W / 2 + Math.sin(this.t * sp) * (W / 2 - this.S * 0.64) * swing + (this.angry > 0 ? Math.sin(this.t * 60) * U * 1.2 : 0);
      c.y = this.cloudY + Math.sin(this.t * 1.7) * U * 2.5;
      c.angle = Math.sin(this.t * sp) * -4;
      if (this.angry > 0) this.angry -= dt;
      if (this.hand) this.hand.setPosition(c.x + U * 4, c.y + U * 4);
    }
    // Peluru jatuh; yang mengenai pahlawan membuatnya basah atau kaget, yang jatuh ke tanah jadi bunga kecil.
    const hero = this.hero, top = hero.y - hero.rigH * 0.85;
    for (const dr of this.drops){
      if (!dr.active) continue;
      dr.y += dr.vy * dt; dr.x += dr.vx * dt;
      if (dr.wobble){ dr.age = (dr.age || 0) + dt; dr.x += Math.sin(dr.age * 7) * U * 12 * dt; dr.flipX = Math.cos(dr.age * 7) < 0; dr.list[0].setFlipX(dr.flipX); }
      if (dr.spin) dr.angle += 260 * dt;
      if (dr.y > top && Math.abs(dr.x - hero.x) < hero.rigH * 0.28){ this.splash(dr, true); continue; }
      if (dr.y > this.groundY + U * 2) this.splash(dr, false);
    }
    this.drops = this.drops.filter(x => x.active);
  }

  drop(){
    if (this.done || !this.cloud) return;
    const { U } = unit(this), c = this.cloud;
    const x = c.x + (Math.random() - 0.5) * this.S * 0.7, y = c.y + this.S * (this.B.key === "robot" ? 0.3 : 0.2);
    const dr = projectile(this, this.B.proj, x, y, U).setDepth(15);
    dr.setScale(0.2);
    this.tweens.add({ targets: dr, scale: 1.25, duration: 200, ease: "Back.easeOut" });
    // Sebagian peluru membidik pahlawan, supaya anak terdorong mengetuknya.
    const aim = Math.random() < 0.55 ? this.hero.x : x;
    const sp = this.dropSpeed * (dr.wobble ? 0.7 : 1) * (this.phase === 2 ? 0.85 : 1);
    const fall = (this.groundY - y) / sp;
    dr.vy = sp; dr.vx = (aim - x) / Math.max(0.6, fall) * 0.8;
    if (this.B.proj === "mosquito") sfx.buzz && sfx.buzz();
    this.drops.push(dr);
  }

  splash(dr, onHero){
    const { U } = unit(this);
    const col = this.B.proj === "drop" ? 0x8ED8FF : this.B.proj === "nut" ? 0xC9CFDA : 0xC8A8F0;
    for (let i = 0; i < 5; i++){
      const p = this.add.circle(dr.x, dr.y, U * 0.8, col).setDepth(16);
      this.tweens.add({ targets: p, x: p.x + (i - 2) * U * 2.2, y: p.y - U * (2 + Math.random() * 3), alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => p.destroy() });
    }
    if (onHero){
      this.wet++;
      (this.B.proj === "drop" ? sfx.splash : this.B.proj === "nut" ? sfx.boing : sfx.eek)();
      this.hero.react("oops");
      if (this.wet % 3 === 1) speak(this.B.proj === "drop" ? pick(["Brrr, basah!", "Aduh, kena hujan!", "Ketuk tetes hujannya!"])
        : this.B.proj === "nut" ? pick(["Aduh, kena baut!", "Tuing! Ketuk murnya!"]) : pick(["Nguing! Geli!", "Tangkap nyamuk kecilnya!"]));
    } else if (Math.random() < 0.5) bloom(this, dr.x, this.groundY + U * 4, Phaser.Utils.Array.GetRandom([COLOR.merahMuda, COLOR.kuning, COLOR.ungu]), { depth: 3 });
    dr.destroy();
  }

  inBoss(x, y){
    const c = this.cloud, [bw, bh, by] = BOX[this.B.key];
    return Math.abs(x - c.x) < this.S * bw && Math.abs(y - (c.y + this.S * by)) < this.S * bh;
  }

  spotPos(){
    if (!this.spot) return null;
    const m = this.spot.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty };
  }

  tap(x, y){
    if (this.done){ if (this.canLeave && !this.leaving){ this.leaving = true; goTo(this, "city"); } return; }
    const { U } = unit(this);
    // Peluru dulu (lebih kecil, butuh ketukan tepat), lalu bos.
    let best = null, bd = U * 9;
    for (const dr of this.drops){ const dd = Math.hypot(dr.x - x, dr.y - y); if (dd < bd){ bd = dd; best = dr; } }
    if (best){ this.pop(best); return; }
    if (this.phase === 3){
      const sp = this.spotPos();
      if (sp && Math.hypot(sp.x - x, sp.y - y) < Math.max(U * 10, this.S * 0.16)){ this.throwStar(sp.x, sp.y); return; }
      if (this.inBoss(x, y)) return this.missSpot(x, y);
    } else if (this.inBoss(x, y)){
      if (this.phase === 2) return this.bounce(x, y);
      return this.throwStar(x, y);
    }
    ring(this, x, y, U, 0xffffff, 2);
  }

  pop(dr){
    const { U } = unit(this);
    this.popped++; sfx.pop();
    ring(this, dr.x, dr.y, U, this.B.proj === "drop" ? 0x8ED8FF : 0xFFFFFF, 2.5); burst(this, dr.x, dr.y, U, COLOR.kuning, 5);
    this.drops = this.drops.filter(x => x !== dr); dr.destroy();
    if (this.phase === 2) this.crack();
  }

  // ---------- Fase 2: perisai gelembung ----------
  startShield(){
    if (this.done) return;
    const { U } = unit(this), c = this.cloud, S = this.S, B = this.B;
    this.phase = 2; this.drawMeter();
    c.setMood("angry"); this.angry = 0.8; sfx.whoosh(); sfx.bubble();
    const bub = this.bubble = this.add.container(0, 0);
    const g = this.add.graphics(), r = S * 0.62;
    g.fillStyle(0xBEEBFF, 0.25); g.fillCircle(0, 0, r);
    g.lineStyle(U * 0.9, 0xffffff, 0.85); g.strokeCircle(0, 0, r);
    g.lineStyle(U * 1.4, 0xffffff, 0.7); g.beginPath(); g.arc(0, 0, r * 0.82, Math.PI * 1.15, Math.PI * 1.45, false); g.strokePath();
    g.fillStyle(0xffffff, 0.8); g.fillCircle(-r * 0.5, -r * 0.55, U * 1.6);
    this.crackG = this.add.graphics();
    bub.add([g, this.crackG]); c.add(bub);
    bub.setScale(0.1);
    this.tweens.add({ targets: bub, scale: 1, duration: 500, ease: "Back.easeOut" });
    this.tweens.add({ targets: bub, scaleX: 1.05, scaleY: 0.95, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 500 });
    this.hero.react("wow");
    this.time.delayedCall(400, () => speak(B.phase2));
    this.setRain(Math.max(450, this.dropEvery * 0.55));
    for (let k = 0; k < 3; k++) this.time.delayedCall(300 + k * 220, () => this.drop());
  }

  // Bintang memantul dari gelembung: belum bisa menggelitik, tapi tetap seru (bunyi ting dan kilau).
  bounce(x, y){
    const { U } = unit(this);
    sfx.ding(); ring(this, x, y, U, 0xBEEBFF, 3);
    const t = text(this, x, y - U * 6, "Ting!", U * 5, "#ffffff").setDepth(40).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, y: t.y - U * 6, duration: 300, ease: "Back.easeOut" });
    this.tweens.add({ targets: t, alpha: 0, delay: 450, duration: 300, onComplete: () => t.destroy() });
    if (this.bubble) this.tweens.add({ targets: this.bubble, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 1 });
    if (this.scene.isActive() && (this.spotMiss++ % 3 === 0)) speak(`Pecahkan dulu ${this.B.projName}!`);
  }

  crack(){
    const { U } = unit(this), S = this.S;
    this.cracks++; this.got++; this.drawMeter();
    this.cloud.setTint(this.got / this.total * 0.85); this.paintSky(this.got / this.total * 0.6);
    // Retakan baru di gelembung.
    const a = Math.random() * Math.PI * 2, r = S * 0.62, g = this.crackG;
    g.lineStyle(U * 0.6, 0xffffff, 1);
    const x0 = Math.cos(a) * r, y0 = Math.sin(a) * r;
    g.beginPath(); g.moveTo(x0, y0);
    for (let k = 1; k <= 3; k++){ const rr = r * (1 - k * 0.14), aa = a + (k % 2 ? 0.18 : -0.18); g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    g.strokePath();
    if (this.bubble) this.tweens.add({ targets: this.bubble, alpha: { from: 0.5, to: 1 }, duration: 160 });
    if (this.cracks >= this.shieldNeed) this.breakShield();
  }

  breakShield(){
    const { U } = unit(this), c = this.cloud;
    const bub = this.bubble; this.bubble = null;
    if (bub){
      this.tweens.killTweensOf(bub);
      for (let i = 0; i < 12; i++){
        const a = i / 12 * Math.PI * 2, p = this.add.circle(c.x + Math.cos(a) * this.S * 0.6, c.y + Math.sin(a) * this.S * 0.6, U * 1.3, 0xDDF3FF).setDepth(30);
        this.tweens.add({ targets: p, x: p.x + Math.cos(a) * U * 14, y: p.y + Math.sin(a) * U * 14, alpha: 0, scale: 0.3, duration: 600, ease: "Quad.easeOut", onComplete: () => p.destroy() });
      }
      bub.destroy();
    }
    sfx.pop(); sfx.cheer(); burst(this, c.x, c.y, U, COLOR.biru, 12);
    c.setMood("ouch");
    this.tweens.add({ targets: c, angle: 360, duration: 700, ease: "Cubic.easeOut", onComplete: () => { c.angle = 0; } });
    this.hero.react("happy"); this.buddy.react("happy");
    speak("Gelembungnya pecah!");
    this.setRain(this.dropEvery * 1.4);
    this.time.delayedCall(900, () => this.startSpots());
  }

  // ---------- Fase 3: titik bintang bersinar ----------
  startSpots(){
    if (this.done) return;
    const { U } = unit(this), c = this.cloud;
    this.phase = 3; this.drawMeter();
    c.setMood("grumpy");
    const sp = this.spot = this.add.container(0, 0);
    const glow = this.add.circle(0, 0, this.S * 0.11, 0xFFF4A0, 0.55);
    const st = this.add.star(0, 0, 5, this.S * 0.04, this.S * 0.085, COLOR.kuning).setStrokeStyle(U * 0.5, L);
    sp.add([glow, st]); c.add(sp);
    this.tweens.add({ targets: glow, scale: 1.35, alpha: 0.2, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: st, angle: 360, duration: 2400, repeat: -1 });
    this.spotIdx = -1;
    this.moveSpot(true);
    this.time.delayedCall(300, () => speak(this.B.phase3));
  }

  moveSpot(first){
    if (!this.spot || this.done) return;
    const list = SPOTS[this.B.key];
    let i; do { i = Math.floor(Math.random() * list.length); } while (i === this.spotIdx && list.length > 1);
    this.spotIdx = i;
    const [x, y] = list[i], sp = this.spot;
    if (!first) sfx.tick();
    sp.setPosition(this.S * x, this.S * y).setScale(0.2);
    this.tweens.add({ targets: sp, scale: 1, duration: 260, ease: "Back.easeOut" });
    if (this.spotTimer) this.spotTimer.remove();
    this.spotTimer = this.time.delayedCall(this.spotMs, () => this.moveSpot(false));
  }

  missSpot(x, y){
    const { U } = unit(this);
    sfx.soft(); ring(this, x, y, U, 0xFFF4A0, 2);
    if (this.spot) this.tweens.add({ targets: this.spot, scale: 1.6, duration: 150, yoyo: true });
    if (this.spotMiss++ % 3 === 0) speak("Ketuk bintangnya yang bersinar!");
  }

  throwStar(tx, ty){
    const { U } = unit(this), hero = this.hero;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const dir = tx < hero.x ? -1 : 1;
    if (isKidHero(this)){ hero.pointDir = dir; hero.poseFor("point", 380); }
    else hero.jump(hero.rigH * 0.12, { quiet: true });
    hero.lookAt(tx);
    const sx = hero.x + dir * hero.rigH * 0.25, sy = hero.y - hero.rigH * 0.62;
    const st = this.add.star(sx, sy, 5, U * 1.6, U * 3.6, COLOR.kuning).setStrokeStyle(U * 0.5, L).setDepth(30);
    sfx.whoosh();
    const trail = this.time.addEvent({ delay: 40, loop: true, callback: () => {
      const p = this.add.circle(st.x, st.y, U * 0.9, 0xFFF4A0, 0.9).setDepth(29);
      this.tweens.add({ targets: p, scale: 0.1, alpha: 0, duration: 260, onComplete: () => p.destroy() });
    }});
    // Bintang terbang melengkung ke titik ketukan, sambil berputar.
    const mid = { x: (sx + tx) / 2, y: Math.min(sy, ty) - U * 10 };
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(sx, sy), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(tx, ty));
    const o = { k: 0 }, phase = this.phase;
    if (phase === 3 && this.spotTimer){ this.spotTimer.remove(); this.spotTimer = null; } // titik menunggu bintangnya tiba
    this.tweens.add({ targets: o, k: 1, duration: 260, ease: "Quad.easeIn", onUpdate: () => { const p = curve.getPoint(o.k); st.setPosition(p.x, p.y); st.angle += 25; },
      onComplete: () => { trail.remove(); st.destroy(); this.hit(tx, ty, phase); } });
  }

  hit(x, y, phase){
    if (this.done || phase !== this.phase) return;
    const { U } = unit(this), c = this.cloud;
    impact(this, x, y, U); sparkle(this, { x, y: y + U * 12, rigH: U * 14, depth: 20 }, 5);
    this.hits++; this.got++;
    c.setTint(this.got / this.total * 0.85);
    this.paintSky(this.got / this.total * 0.6);
    this.drawMeter();
    this.tweens.killTweensOf(c.body);
    this.tweens.add({ targets: c.body, scaleX: 1.12, scaleY: 0.86, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    const was = c.mood();
    c.setMood("ouch");
    (this.hits % 2 ? sfx.giggle : sfx.boing)();
    const t = text(this, c.x, Math.max(this.my + U * 9, c.y - this.S * 0.4), pick(this.B.hit), U * 6, "#FFD23F").setDepth(40).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 160, ease: "Back.easeOut" });
    this.tweens.add({ targets: t, y: t.y - U * 8, alpha: 0, delay: 450, duration: 500, onComplete: () => t.destroy() });
    if (phase === 1){
      if (this.hits >= this.p1) return this.time.delayedCall(450, () => this.startShield());
      this.time.delayedCall(320, () => { if (!this.done && c.mood() === "ouch") c.setMood(was === "angry" && this.angry > 0 ? "angry" : "grumpy"); });
      if (this.hits % 3 === 0) this.time.delayedCall(350, () => this.tantrum());
    } else {
      if (this.got >= this.total) return this.win();
      this.time.delayedCall(320, () => { if (!this.done && c.mood() === "ouch") c.setMood("grumpy"); });
      this.time.delayedCall(260, () => this.moveSpot(false));
    }
  }

  // Bos merajuk: bergetar, kilat lembut menyambar jauh dari pahlawan, lalu peluru turun lebih banyak sebentar.
  tantrum(){
    if (this.done || this.phase !== 1) return;
    const { W, H, U } = unit(this), c = this.cloud;
    c.setMood("angry"); this.angry = 1.1; sfx.thud();
    const flash = this.add.rectangle(0, 0, W, H, 0xffffff, 0.35).setOrigin(0).setDepth(50);
    this.tweens.add({ targets: flash, alpha: 0, duration: 380, onComplete: () => flash.destroy() });
    const bx = this.hero.x < W / 2 ? W * (0.75 + Math.random() * 0.15) : W * (0.1 + Math.random() * 0.15);
    const bolt = this.add.graphics().setDepth(12);
    bolt.lineStyle(U * 2, this.B.key === "nyamuk" ? COLOR.ungu : COLOR.kuning, 1);
    const pts = [[c.x, c.y + this.S * 0.2]];
    for (let k = 1; k <= 5; k++) pts.push([Phaser.Math.Linear(c.x, bx, k / 5) + (k % 2 ? 1 : -1) * U * 3, Phaser.Math.Linear(c.y + this.S * 0.2, this.groundY, k / 5)]);
    bolt.beginPath(); bolt.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => bolt.lineTo(p[0], p[1])); bolt.strokePath();
    sfx.zap();
    this.tweens.add({ targets: bolt, alpha: 0, duration: 420, delay: 120, onComplete: () => bolt.destroy() });
    burst(this, bx, this.groundY, U, COLOR.kuning, 8);
    this.hero.react("wow"); this.buddy.react("wow");
    const n = 3 + Math.min(4, this.lvl);
    for (let k = 0; k < n; k++) this.time.delayedCall(150 + k * 170, () => this.drop());
    if (this.hits === 3) speak(`${this.B.name} merajuk! Ketuk ${this.B.projName}!`);
    this.time.delayedCall(1100, () => { if (!this.done && c.mood() === "angry") c.setMood("grumpy"); });
  }

  win(){
    this.done = true;
    const { W, H, U } = unit(this), c = this.cloud, d = data(this.game), B = this.B;
    if (this.dropTimer){ this.dropTimer.remove(); this.dropTimer = null; }
    if (this.spotTimer){ this.spotTimer.remove(); this.spotTimer = null; }
    if (this.spot){ this.spot.destroy(); this.spot = null; }
    this.drops.forEach(dr => this.pop(dr)); this.drops = [];
    c.setMood("happy"); c.setTint(1); this.paintSky(1); this.drawMeter();
    this.tweens.add({ targets: c, x: W / 2, y: this.cloudY + U * 4, angle: 0, duration: 700, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: c, scale: 1.12, duration: 300, yoyo: true, repeat: 3, delay: 700 });
    // Pelangi melengkung dari balik bos dan matahari muncul.
    const rb = this.add.graphics().setDepth(5).setPosition(W / 2, this.groundY);
    const R = Math.min(W * 0.48, (this.groundY - U * 14));
    [COLOR.merahMuda, COLOR.oranye, COLOR.kuning, COLOR.hijau, COLOR.biru, COLOR.ungu].forEach((col, k) => {
      rb.lineStyle(U * 2.6, col, 1); rb.beginPath(); rb.arc(0, 0, R - k * U * 2.5, Math.PI, 0); rb.strokePath();
    });
    rb.setScale(0.01); this.tweens.add({ targets: rb, scale: 1, duration: 900, ease: "Back.easeOut", delay: 300 });
    const sun = fit(this.add.image(W * 0.85, this.cloudY + U * 20, "sun"), U * 22).setDepth(4).setAlpha(0);
    this.tweens.add({ targets: sun, y: U * 22, alpha: 1, angle: 90, duration: 1200, ease: "Back.easeOut", delay: 400 });
    sfx.cheer(); sfx.star();
    confettiRain(this, { every: 220, max: 30, depth: 55 });
    popper(this, -U, H + U, -55, { depth: 60 }); popper(this, W + U, H + U, -125, { depth: 60, quiet: true, color: COLOR.biru });
    [0, 400, 800].forEach((t, i) => this.time.delayedCall(600 + t, () => rocket(this, W * (0.2 + i * 0.3), U * (10 + (i % 2) * 6), { depth: 6, quiet: i > 0 })));
    this.hero.setPose("idle", 0); this.hero.react("win"); this.time.delayedCall(300, () => this.buddy.react("happy"));
    const lvl = d.boss || 0, first = lvl < BOSSES.length;
    d.boss = lvl + 1;
    speak(`Hore! ${B.name} jadi ${B.friend}! Terima kasih, ${heroShort(this)}!`);
    if (first) this.reward(lvl);
    saveNow(this.game);
    this.time.delayedCall(2600, () => { this.canLeave = true; });
    this.time.delayedCall(first ? 7500 : 6000, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });
  }

  // Hadiah pertama kali mengalahkan setiap bos: mahkota (Awan), jubah emas (Raja Nyamuk), jubah pelangi (Robot Karat).
  // Hadiahnya terbang dari bos ke pahlawan dan langsung dipakai.
  reward(lvl){
    const { U } = unit(this), c = this.cloud, hero = this.hero;
    let item, line;
    if (lvl === 0){
      const ci = HATS.findIndex(h => h.boss);
      setWorn(this.game, ci);
      item = drawHat(this, ci).setScale(U * 0.12); line = "Kamu dapat mahkota raja!";
    } else {
      const key = lvl === 1 ? "emas" : "pelangi", ci = CAPES.findIndex(k => k.key === key);
      setCape(this.game, ci);
      const tex = (heroType(this) === "kid" ? "kidCape_" : "marsCape_") + key;
      item = fit(this.add.image(0, 0, tex), U * 10); line = `Kamu dapat ${CAPES[ci].name}!`;
    }
    const s0 = item.scale;
    item.setDepth(45).setPosition(c.x, c.y).setScale(s0 * 0.5);
    this.tweens.add({ targets: item, scale: s0 * 1.8, angle: 360, duration: 600, delay: 1400, ease: "Back.easeOut" });
    this.tweens.add({ targets: item, x: hero.x, y: hero.y - hero.rigH * (lvl === 0 ? 1.05 : 0.55), scale: lvl === 0 ? hero.base : s0, angle: 720, duration: 700, delay: 2300, ease: "Quad.easeIn",
      onComplete: () => { item.destroy(); wearHat(this, hero); sparkle(this, hero, 10, true); sfx.ding(); speak(line); } });
  }

  ujiStatus(){ return `bos ${this.B.key} fase=${this.phase} dapat=${this.got}/${this.total} lvl=${this.lvl} gelitik=${this.hits} pecah=${this.popped} basah=${this.wet} selesai=${this.done}`; }
  ujiBot(){
    if (this.__bot) return;
    this.__bot = this.time.addEvent({ delay: 600, loop: true, callback: () => {
      if (this.done) return;
      const dr = this.drops.find(x => x.y > this.cloud.y + this.S * 0.3);
      if (dr && (this.phase === 2 || Math.random() < 0.6)) return this.tap(dr.x, dr.y);
      if (this.phase === 3){ const sp = this.spotPos(); if (sp && Math.random() < 0.8) return this.tap(sp.x, sp.y); }
      if (this.phase !== 2) this.tap(this.cloud.x + (Math.random() - 0.5) * this.S * 0.3, this.cloud.y);
    }});
  }
}
