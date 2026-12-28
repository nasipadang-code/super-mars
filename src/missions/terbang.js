// Misi Terbang Super Mars: Mars terbang di langit Kota Jeruk. Ketuk atau seret ke atas dan ke bawah,
// Mars terbang ke sana untuk mengambil jeruk. Mulai tingkat 3 ada awan petir cemberut yang perlu dihindari.
import { loadBeachThen } from "../core/beachart.js";
import { inBeach } from "../core/world.js";
import { beachTown, seaBand } from "../scenes/beach.js";
import { unit, sky, fit, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroName } from "../core/hero.js";
import { rig, wipeIn, goTo, ring, popNumber } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// speed: U per detik (kecepatan jeruk melintas). every: jeda munculnya jeruk (ms). storms: awan petir per 10 jeruk.
export const TIERS = [
  { need: 5,  speed: 20, every: 1700, storms: 0, lanes: 3 },
  { need: 7,  speed: 26, every: 1500, storms: 0 },
  { need: 8,  speed: 30, every: 1400, storms: 3 },
  { need: 10, speed: 34, every: 1300, storms: 4, moving: true },
  { need: 10, speed: 40, every: 1150, storms: 5, moving: true, arcs: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: P.need + 2, speed: P.speed * 1.1, every: P.every * 0.92 });

export class Terbang extends Phaser.Scene {
  constructor(){ super("terbang"); }

  create(){
    if (inBeach(this.game) && loadBeachThen(this, "beach", this.sys.settings.data)) return;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "terbang", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.terbang === 0;
    this.got = 0; this.passed = 0; this.hits = 0; this.spawned = 0; this.done = false; this.hand = null;
    this.things = []; this.hurtUntil = 0; this.arcLeft = 0;
    this.talk = talker(this, 4500);
    wipeIn(this);

    sky(this, 0x7CCBFF, 0xFFE9C4);
    // Latar berlapis yang bergerak dengan kecepatan berbeda: terasa sedang terbang.
    this.layers = [];
    if (inBeach(this.game)){
      // Pantai Ceria: terbang di atas laut, pondok pantai dan istana pasir di pasir bawah.
      const sb = seaBand(this, H - U * 30, H);
      this.layers.push({ obj: sb.foam, speed: 0.15, wrap: sb.wrap });
      const sand = this.add.graphics();
      sand.fillStyle(0xFFE6A8, 1); sand.fillRect(0, H - U * 6, W, U * 6);
      sand.lineStyle(U * 0.5, COLOR.garis, 0.5); sand.lineBetween(0, H - U * 6, W, H - U * 6);
      const town = beachTown(this, H - U * 5, W * 2 + U * 40, 0.9);
      this.layers.push({ obj: town, speed: 0.35, wrap: W });
    } else {
    const hills = this.add.graphics();
    hills.fillStyle(0x9ED98C, 1);
    for (let i = 0; i < 6; i++) hills.fillEllipse(i * W * 0.4, H - U * 4, W * 0.5, U * 30);
    this.layers.push({ obj: hills, speed: 0.15, wrap: W * 0.4 });
    const town = this.add.graphics();
    const cols = [0xFFB347, 0xFF8FB1, 0x8ED8FF, 0xFFD23F, 0xA6E38F];
    for (let i = 0, x = 0; x < W * 2 + U * 40; i++){
      const bw = U * (10 + (i * 7) % 9), bh = U * (10 + (i * 13) % 16);
      town.fillStyle(cols[i % cols.length], 1); town.fillRoundedRect(x, H - bh, bw, bh + U * 2, U * 2);
      town.lineStyle(U * 0.5, COLOR.garis, 0.6); town.strokeRoundedRect(x, H - bh, bw, bh + U * 2, U * 2);
      town.fillStyle(0xffffff, 0.7); town.fillRoundedRect(x + bw * 0.3, H - bh + U * 3, bw * 0.4, U * 3, U);
      x += bw + U * 3;
    }
    this.layers.push({ obj: town, speed: 0.35, wrap: W });
    }
    this.clouds = [];
    for (let i = 0; i < 4; i++){
      const c = fit(this.add.image(Math.random() * W, U * (10 + Math.random() * 40), "cloud"), U * (8 + Math.random() * 8)).setAlpha(0.8);
      c.speed = 0.5 + Math.random() * 0.3; this.clouds.push(c);
    }

    // Wilayah terbang.
    this.top = U * 22; this.bottom = H - U * 24;
    const mh = landscape ? H * 0.2 : H * 0.11;
    this.mx = landscape ? W * 0.2 : W * 0.24;
    this.mars = rig(this, heroType(this), this.mx, (this.top + this.bottom) / 2 + mh * 0.5, mh, "happy").setDepth(20);
    // Super L terbang dengan gaya pahlawan: satu tangan lurus ke depan, jubah berkibar.
    if (this.mars.parts.armL) this.mars.setPose("fly", 0.5);
    this.mars.extra.lean = 14;
    this.mh = mh;
    this.ty = this.mars.y; this.vy = 0;
    // Garis-garis kecepatan di belakang Mars.
    this.trail = this.add.graphics().setDepth(19);

    this.dots = progressDots(this, this.P.need, "fruit_jeruk");
    homeButton(this, () => this.leave());

    // Kendali: jari di layar = Mars terbang ke ketinggian jari.
    this.pressing = false;
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.setTarget(p.y); this.boost(); });
    this.input.on("pointermove", p => { if (this.pressing) this.setTarget(p.y); });
    this.input.on("pointerup", () => { this.pressing = false; });

    const intro = this.P.storms ? "Ayo terbang! Ambil jeruknya, hindari awan petir yang cemberut!" : `${heroName(this)} terbang! Ketuk ke atas atau ke bawah, ambil jeruknya!`;
    this.time.delayedCall(400, () => speak(intro));
    this.spawnEv = this.time.addEvent({ delay: this.P.every, loop: true, startAt: this.P.every - 900, callback: () => this.spawn() });
    this.idle = idleHint(this, () => this.hint(), 6000);
    this.windEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { if (!this.done) sfx.whoosh(); } });
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  setTarget(y){ this.ty = Phaser.Math.Clamp(y + this.mh * 0.5, this.top + this.mh, this.bottom + this.mh * 0.5); }
  boost(){
    const U = unit(this).U;
    if (this.hurtUntil > this.time.now) return;
    sfx.swoosh();
    this.puffs(this.mars.x - this.mh * 0.3, this.mars.y - this.mh * 0.4, 3);
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (U) this.mars.extra.head = 0;
  }

  puffs(x, y, n){
    const U = unit(this).U;
    for (let i = 0; i < n; i++){
      const p = this.add.circle(x, y + (Math.random() - 0.5) * U * 4, U * (1.4 + Math.random()), 0xffffff, 0.9).setDepth(18);
      this.tweens.add({ targets: p, x: x - U * (8 + Math.random() * 8), scale: 2, alpha: 0, duration: 500, onComplete: () => p.destroy() });
    }
  }

  laneY(i, n){ return this.top + (this.bottom - this.top) * (i + 0.5) / n; }

  spawn(){
    if (this.done) return;
    const { W, U } = unit(this);
    // Batas jeruk: setelah dua kali jumlah yang dibutuhkan, ronde selesai dengan lembut.
    if (this.spawned >= this.P.need * 2){ if (!this.things.some(t => t.kind === "o" && t.state === "fly")) this.finish(true); return; }
    let y;
    if (this.P.lanes) y = this.laneY(Math.floor(Math.random() * this.P.lanes) + (this.P.lanes === 3 ? 0 : 0), this.P.lanes);
    else y = this.top + U * 4 + Math.random() * (this.bottom - this.top - U * 8);
    // Tingkat 5: kadang jeruk datang berderet membentuk lengkungan.
    if (this.P.arcs && this.arcLeft <= 0 && Math.random() < 0.35) this.arcLeft = 3;
    if (this.arcLeft > 0){
      this.arcBase = this.arcBase || y;
      y = Phaser.Math.Clamp(this.arcBase + Math.sin((3 - this.arcLeft) * 1.2) * U * 18, this.top + U * 4, this.bottom - U * 4);
      this.arcLeft--; if (!this.arcLeft) this.arcBase = 0;
      this.spawnEv.delay = this.P.every * 0.5;
    } else this.spawnEv.delay = this.P.every;
    const size = U * 11;
    const img = fit(this.add.image(W + U * 10, y, "fruit_jeruk"), size).setDepth(15);
    const glow = this.add.circle(img.x, y, size * 0.75, 0xFFE58A, 0.35).setDepth(14);
    this.tweens.add({ targets: glow, scale: 1.25, alpha: 0.15, duration: 600, yoyo: true, repeat: -1 });
    this.things.push({ kind: "o", img, glow, y0: y, state: "fly", phase: Math.random() * 6, size });
    this.spawned++;
    if (this.firstTime && this.spawned === 1) this.time.delayedCall(500, () => this.hint());
    // Awan petir di antara jeruk, tidak tepat di atas jeruk.
    if (this.P.storms && Math.random() < this.P.storms / 10 + 0.1){
      let sy = this.top + Math.random() * (this.bottom - this.top);
      if (Math.abs(sy - y) < U * 20) sy = y < (this.top + this.bottom) / 2 ? y + U * 24 : y - U * 24;
      sy = Phaser.Math.Clamp(sy, this.top + U * 4, this.bottom - U * 4);
      this.time.delayedCall(this.P.every * 0.5, () => this.spawnStorm(sy));
    }
  }

  spawnStorm(y){
    if (this.done) return;
    const { W, U } = unit(this);
    // Paling banyak 2 (tingkat 5: 3) awan di layar, dan tidak menumpuk dengan awan yang baru masuk.
    const live = this.things.filter(t => t.kind === "s" && t.state === "fly");
    if (live.length >= (this.P.arcs ? 3 : 2)) return;
    if (live.some(t => t.c.x > W - U * 34 && Math.abs(t.y0 - y) < U * 16)) return;
    const c = this.add.container(W + U * 16, y).setDepth(16);
    const img = fit(this.add.image(0, 0, "storm"), U * 18);
    const zap = fit(this.add.image(U * 1, U * 8, "zap"), U * 8).setAlpha(0);
    c.add([zap, img]);
    this.tweens.add({ targets: zap, alpha: 1, duration: 90, yoyo: true, hold: 120, repeat: -1, repeatDelay: 900 + Math.random() * 600 });
    this.tweens.add({ targets: img, scaleX: img.scaleX * 1.05, scaleY: img.scaleY * 0.95, duration: 500, yoyo: true, repeat: -1 });
    this.things.push({ kind: "s", c, img, y0: y, state: "fly", phase: Math.random() * 6, w: U * 18, h: U * 10 });
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000;
    const { W, U } = unit(this);
    const sp = this.P.speed * U;
    for (const l of this.layers){ l.obj.x -= sp * l.speed * dt; if (l.obj.x < -l.wrap) l.obj.x += l.wrap; }
    for (const c of this.clouds){ c.x -= sp * c.speed * dt; if (c.x < -U * 20){ c.x = W + U * 20; c.y = U * (10 + Math.random() * 40); } }
    if (this.hand && this.hand.follow){
      const o = this.hand.follow;
      if (o.state === "fly") this.hand.setPosition(this.mx + U * 18, o.img.y + U * 2); else { this.hand.destroy(); this.hand = null; }
    }
    // Mars mendekati ketinggian sasaran dengan halus (pegas lembut), sedikit miring saat naik atau turun.
    const hurt = this.hurtUntil > time;
    if (!this.done){
      const k = hurt ? 0.5 : 7;
      this.vy += ((this.ty - this.mars.y) * k - this.vy * 4.5) * dt * (hurt ? 1 : 1.6);
      this.mars.y += this.vy * dt;
      this.mars.homeY = this.mars.y;
      this.mars.extra.lean = Phaser.Math.Clamp(14 + this.vy / (U * 4), -6, 30);
      this.mars.x = this.mx + Math.sin(time / 500) * U * 1.2;
    }
    this.trail.clear(); this.trail.lineStyle(U * 0.6, 0xffffff, 0.8);
    for (let i = 0; i < 3; i++){
      const yy = this.mars.y - this.mh * (0.25 + i * 0.2), len = U * (6 + ((time / 60 + i * 3) % 6));
      this.trail.lineBetween(this.mars.x - this.mh * 0.45 - len, yy, this.mars.x - this.mh * 0.45, yy);
    }
    const mcx = this.mars.x + this.mh * 0.05, mcy = this.mars.y - this.mh * 0.5;
    for (const t of this.things){
      if (t.state !== "fly") continue;
      t.phase += dt * 3;
      const o = t.kind === "o" ? t.img : t.c;
      o.x -= sp * dt;
      if (t.kind === "o"){ o.y = t.y0 + Math.sin(t.phase) * U * 1.2; o.angle = Math.sin(t.phase * 0.8) * 8; t.glow.setPosition(o.x, o.y); }
      else if (this.P.moving) o.y = t.y0 + Math.sin(t.phase * 0.6) * U * 10;
      if (t.kind === "o" && Math.hypot(o.x - mcx, o.y - mcy) < this.mh * 0.5 + t.size * 0.45) this.collect(t);
      else if (t.kind === "s" && !hurt && Math.abs(o.x - mcx) < t.w * 0.42 + this.mh * 0.2 && Math.abs(o.y - mcy) < t.h * 0.5 + this.mh * 0.25) this.zap(t);
      else if (o.x < -U * 20){
        t.state = "gone"; o.destroy(); if (t.glow) t.glow.destroy();
        if (t.kind === "o"){ this.passed++; if (this.passed === 2) this.talk("Jeruknya lewat. Terbang ke jeruk, ya!"); }
      }
    }
    this.things = this.things.filter(t => t.state === "fly");
    this.mars.setAlpha(hurt ? (Math.floor(time / 100) % 2 ? 0.45 : 1) : 1);
  }

  collect(t){
    const U = unit(this).U;
    t.state = "got"; t.glow.destroy();
    this.got++;
    sfx.count(this.got); this.time.delayedCall(80, () => sfx.yum());
    burst(this, t.img.x, t.img.y, U, COLOR.oranye, 10);
    ring(this, t.img.x, t.img.y, U, COLOR.kuning, 4);
    popNumber(this, t.img.x, t.img.y - U * 8, this.got, U);
    const p = this.dots.pos(this.got - 1), n = this.got;
    this.tweens.add({ targets: t.img, x: p.x, y: p.y, scale: t.img.scale * 0.6, duration: 450, ease: "Cubic.easeIn", onComplete: () => { t.img.destroy(); this.dots.fill(n - 1); } });
    sayNumber(this.got, this.english);
    this.mars.setFace("happy");
    const b = this.mars.base; this.tweens.add({ targets: this.mars, scaleX: b * 1.12, scaleY: b * 0.9, duration: 90, yoyo: true, onComplete: () => this.mars.setScale(b) });
    if (this.got >= this.P.need) this.finish(false);
  }

  zap(t){
    const U = unit(this).U;
    this.hits++;
    this.hurtUntil = this.time.now + 1100;
    sfx.zap(); this.time.delayedCall(150, () => sfx.boing());
    t.img.setTexture("stormDizzy");
    this.cameras.main.shake(140, 0.006);
    this.mars.react("wow");
    // Mars terpental lembut ke arah menjauhi awan, tanpa kehilangan jeruk.
    this.vy = (this.mars.y - this.mh * 0.5 < t.c.y ? -1 : 1) * U * 60;
    this.ty = Phaser.Math.Clamp(this.mars.y + Math.sign(this.vy) * U * 14, this.top + this.mh, this.bottom + this.mh * 0.5);
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - this.mh, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 8, y: s.y + Math.sin(i * 1.6) * U * 5, angle: 180, alpha: 0, duration: 800, onComplete: () => s.destroy() });
    }
    if (this.hits === 1) this.talk("Ups, kena awan petir! Tidak sakit kok. Terbang menjauh, ya.");
  }

  hint(){
    if (this.done) return;
    const o = this.things.find(t => t.kind === "o" && t.state === "fly");
    if (!o) return;
    this.talk(o.img.y < this.mars.y - this.mh * 0.5 ? "Ketuk ke atas! Jeruknya di atas." : "Ketuk ke bawah! Jeruknya di bawah.", { force: true });
    if (!this.hand){ this.hand = hintHand(this, unit(this).U); this.hand.follow = o; }
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U, W = unit(this).W;
    this.spawnEv.remove(); this.idle.stop(); this.windEv.remove();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const e = this.passed + this.hits;
    const stars = gaveUp ? 1 : e <= 2 ? 3 : e <= 5 ? 2 : 1;
    const result = gaveUp || this.hits >= 4 || this.passed >= this.P.need ? "fail" : (this.passed <= 3 && this.hits <= 1 ? "win" : "ok");
    this.mars.setAlpha(1); this.mars.setFace("happy");
    // Mars berputar gembira lalu melesat keluar layar.
    this.tweens.add({ targets: this.mars.extra, lean: 380, duration: 700, ease: "Cubic.easeOut" });
    this.time.delayedCall(800, () => {
      sfx.swoosh();
      this.tweens.add({ targets: this.mars, x: W + U * 30, y: this.mars.y - U * 20, duration: 700, ease: "Cubic.easeIn" });
    });
    if (gaveUp) speak("Wah, kita sudah terbang jauh! Hebat!");
    endRound(this, "terbang", stars, result, { count: this.got, gaveUp }, 1900);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "terbang" }); }

  ujiStatus(){ if (!this.P) return "terbang memuat"; return `terbang t${this.tier} jeruk=${this.got}/${this.P.need} lewat=${this.passed} petir=${this.hits} muncul=${this.spawned}`; }
  ujiBot(){
    if (this.done) return;
    const U = unit(this).U;
    const o = this.things.filter(t => t.kind === "o" && t.state === "fly" && t.img.x > this.mx).sort((a, b) => a.img.x - b.img.x)[0];
    if (!o) return;
    let y = o.img.y;
    // Hindari awan petir yang ada di antara Mars dan jeruk.
    const s = this.things.find(t => t.kind === "s" && t.c.x > this.mx && t.c.x < o.img.x && Math.abs(t.c.y - y) < U * 14);
    if (s) y = s.c.y > y ? y - U * 6 : y + U * 6;
    if (Math.random() < 0.85){ this.pressing = true; this.setTarget(y); this.pressing = false; }
  }
}
