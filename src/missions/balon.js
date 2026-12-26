// Misi Balon Lepas: balon pesta terbang ke langit. Ketuk balon yang diminta supaya kembali ke tangan Super L.
// Mengajarkan warna (tingkat 1-3) dan urutan angka (tingkat 4-5). Balon yang salah hanya menggeleng lucu.
import { loadBeachThen } from "../core/beachart.js";
import { inBeach } from "../core/world.js";
import { seaBand } from "../scenes/beach.js";
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring, popNumber, grass, drifting, breathe } from "../core/anim.js";
import { COLORS } from "../core/art2.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// speed: U per detik. colors: banyaknya warna yang muncul. mode: "any" (balon apa saja), "color", atau "number".
export const TIERS = [
  { mode: "any",    need: 5,  colors: 3, speed: 9,  max: 2, size: 24, spawn: 1700 },
  { mode: "color",  need: 5,  colors: 2, speed: 11, max: 3, size: 22, spawn: 1500 },
  { mode: "color",  need: 6,  colors: 3, speed: 13, max: 4, size: 20, spawn: 1300, switchAt: 3 },
  { mode: "number", need: 5,  colors: 4, speed: 10, max: 4, size: 20, spawn: 1300 },
  { mode: "number", need: 10, colors: 5, speed: 12, max: 4, size: 18, spawn: 1100 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: Math.min(10, P.need + (P.mode === "number" ? 2 : 1)), speed: P.speed * 1.12, spawn: P.spawn * 0.9 });
const BASE = ["oranye", "biru", "hijau", "merah", "kuning"];
const colorOf = k => COLORS.find(c => c.key === k);

export class Balon extends Phaser.Scene {
  constructor(){ super("balon"); }

  create(){
    if (inBeach(this.game) && loadBeachThen(this, "beach", this.sys.settings.data)) return;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "balon", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.balon === 0;
    this.caught = 0; this.missed = 0; this.mistakes = 0; this.spawned = 0;
    this.balloons = []; this.bunch = []; this.done = false; this.hand = null;
    this.talk = talker(this, 4000);
    // Warna yang dipakai ronde ini. Warna sasaran selalu termasuk.
    const pal = Phaser.Utils.Array.Shuffle(BASE.slice());
    this.palette = pal.slice(0, this.P.colors);
    this.target = this.palette[0];
    this.next = 1;
    wipeIn(this);

    // Taman pesta: langit, awan, bukit, bendera segitiga.
    sky(this, 0x9FE0FF, 0xFFF4E0);
    const clouds = [[0.15, 18, 12, 1.4], [0.6, 12, 15, 2.2], [0.9, 26, 10, 1]].map(([fx, fy, s, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * s).setAlpha(0.85); c.speed = sp; return c;
    });
    drifting(this, clouds, U);
    this.groundY = H - (landscape ? U * 16 : U * 22);
    const beach = inBeach(this.game);
    if (beach){
      // Pantai Ceria: laut di belakang bukit pasir, buihnya bergeser pelan.
      const sb = seaBand(this, this.groundY - U * 14, this.groundY + U * 6);
      this.tweens.add({ targets: sb.foam, x: -sb.wrap, duration: 2400, repeat: -1 });
    }
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(beach ? 0xFFE6A8 : COLOR.hijau, 1); g.fillEllipse(W * 0.25, this.groundY + U * 4, W * 0.9, U * 20); g.fillEllipse(W * 0.8, this.groundY + U * 2, W * 0.8, U * 18);
    g.fillRect(0, this.groundY + U * 4, W, H);
    if (beach){
      // Bintang laut dan kerang kecil di pasir.
      for (let x = U * 8, i = 0; x < W; x += Math.max(U * 24, W / 7), i++){
        const y = this.groundY + U * (6 + (i % 2) * 4), r = U * 2;
        if (i % 2){ g.fillStyle(0xFFB3C7, 1); g.lineStyle(U * 0.35, COLOR.garis, 1); g.fillEllipse(x, y, r * 2, r * 1.6); g.strokeEllipse(x, y, r * 2, r * 1.6); }
        else {
          const pts = [];
          for (let p = 0; p < 10; p++){ const a = -Math.PI / 2 + p * Math.PI / 5, rr = p % 2 ? r * 0.45 : r; pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr }); }
          g.fillStyle(0xFF8A1F, 1); g.lineStyle(U * 0.35, COLOR.garis, 1); g.fillPoints(pts, true); g.strokePoints(pts, true);
        }
      }
    } else for (let x = U * 5; x < W; x += Math.max(U * 24, W / 7)) grass(this, x + Math.random() * U * 5, this.groundY + U * 6, U).setDepth(21);
    // Untaian bendera pesta di atas.
    const fl = this.add.graphics().setDepth(1);
    fl.lineStyle(U * 0.5, COLOR.garis, 0.6); fl.beginPath(); fl.moveTo(0, U * 20);
    for (let x = 0; x <= W; x += U * 4) fl.lineTo(x, U * 20 + Math.sin(x / W * Math.PI) * U * 6);
    fl.strokePath();
    const fcols = [COLOR.oranye, COLOR.kuning, COLOR.biru, COLOR.merahMuda, COLOR.hijau];
    for (let x = U * 6, i = 0; x < W; x += U * 12, i++){
      const y = U * 20 + Math.sin(x / W * Math.PI) * U * 6;
      const f = this.add.triangle(x, y, -U * 3, 0, U * 3, 0, 0, U * 6, fcols[i % 5]).setOrigin(0, 0).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(1);
      this.tweens.add({ targets: f, angle: { from: -6, to: 6 }, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Super L di tengah memegang untaian balon yang sudah tertangkap. Mars di sampingnya bersorak.
    const kh = landscape ? H * 0.26 : H * 0.17;
    const kx = W * 0.5;
    this.kid = rig(this, "kid", kx, this.groundY + U * 5, kh).setDepth(25);
    this.handPt = { x: kx + kh * 0.28, y: this.groundY + U * 5 - kh * 0.5 };
    this.bunchPt = { x: this.handPt.x + U * 2, y: this.handPt.y - kh * 0.75 };
    this.mars = rig(this, "mars", kx + (landscape ? -W * 0.2 : -W * 0.3), this.groundY + U * 6, kh * 1.05).setDepth(25);
    this.strings = this.add.graphics().setDepth(24);

    this.area = { x0: U * 12, x1: W - U * 12, top: -U * 20, bottom: this.groundY + U * 10 };

    // Petunjuk sasaran di kanan atas: balon berwarna sasaran, atau balon dengan angka berikutnya.
    this.goal = this.add.container(W - U * 12, U * 30).setDepth(60);
    const goalBg = this.add.circle(0, 0, U * 9, 0xffffff, 0.9).setStrokeStyle(U * 0.6, COLOR.garis);
    this.goalImg = fit(this.add.image(0, -U * 0.5, "balloon_" + this.target), U * 13);
    this.goalNum = text(this, 0, -U * 1.8, "1", U * 6.5, "#ffffff");
    this.goal.add([goalBg, this.goalImg, this.goalNum]);
    breathe(this, this.goal, 0.08, 600);
    this.updateGoal();
    if (this.P.mode === "any") this.goal.setVisible(false);
    this.goal.setSize(U * 18, U * 18).setInteractive(new Phaser.Geom.Circle(U * 9, U * 9, U * 9), Phaser.Geom.Circle.Contains);
    this.goal.on("pointerdown", () => this.sayGoal(true));

    const dotKey = this.P.mode === "number" ? "balloonN_oranye" : this.P.mode === "color" ? null : "balloon_oranye";
    this.dots = progressDots(this, this.P.need, i => dotKey || "balloon_" + this.target, { y: U * 9 });
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    const intro = this.P.mode === "any" ? "Balon pestanya lepas! Ketuk balonnya, ya!"
      : this.P.mode === "color" ? `Balonnya terbang! Tangkap balon ${colorOf(this.target).id}!`
      : `Balon angka terbang! Tangkap nomor satu dulu!`;
    this.time.delayedCall(400, () => {
      speak(intro);
      if (this.english && this.P.mode === "color") speak(colorOf(this.target).en + "!", { lang: "en", interrupt: false });
    });
    this.time.delayedCall(1200, () => this.spawn());
    this.spawnEv = this.time.addEvent({ delay: this.P.spawn, loop: true, callback: () => this.spawn() });
    this.idle = idleHint(this, () => this.hint());

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  isTarget(b){
    if (this.P.mode === "any") return true;
    if (this.P.mode === "color") return b.color === this.target;
    return b.num === this.next;
  }

  updateGoal(){
    if (this.P.mode === "number"){
      this.goalImg.setTexture("balloonN_" + this.palette[(this.next - 1) % this.palette.length]);
      this.goalNum.setText(String(this.next)).setVisible(true);
    } else {
      this.goalImg.setTexture("balloon_" + this.target);
      this.goalNum.setVisible(false);
    }
  }

  sayGoal(force){
    if (this.P.mode === "any") return this.talk("Ketuk balon yang terbang!", { force });
    if (this.P.mode === "color"){
      const c = colorOf(this.target);
      if (this.talk(`Cari balon ${c.id}!`, { force }) && this.english) speak(c.en + "!", { lang: "en", interrupt: false });
      return;
    }
    if (this.talk(`Cari nomor ${angka(this.next)}!`, { force }) && this.english) speak(["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][this.next] + "!", { lang: "en", interrupt: false });
  }

  hint(){
    if (this.done) return;
    this.sayGoal(true);
    const t = this.balloons.find(b => b.state === "fly" && this.isTarget(b));
    if (!t || this.hand) return;
    this.hand = hintHand(this, unit(this).U); this.hand.follow = t;
    this.time.delayedCall(2500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  flying(){ return this.balloons.filter(b => b.state === "fly"); }

  spawn(){
    if (this.done) return;
    const fly = this.flying();
    if (fly.length >= this.P.max) return;
    const { W, U } = unit(this);
    let color, num = 0;
    const hasTarget = fly.some(b => this.isTarget(b));
    if (this.P.mode === "number"){
      // Angka berikutnya selalu ada di layar; balon lain membawa angka sesudahnya.
      const onScreen = new Set(fly.map(b => b.num));
      const want = !onScreen.has(this.next) ? this.next
        : [this.next + 1, this.next + 2, this.next + 3].filter(n => n <= this.P.need && !onScreen.has(n))[0];
      if (!want) return;
      num = want; color = this.palette[(num - 1) % this.palette.length];
    } else if (this.P.mode === "color"){
      color = !hasTarget || Math.random() < 0.5 ? this.target : pick(this.palette.filter(c => c !== this.target));
    } else color = pick(this.palette);

    const size = this.P.size * U;
    const slow = this.firstTime && this.spawned === 0;
    // Muncul dari balik bukit, di posisi acak yang tidak bertumpuk dengan balon lain.
    let x = 0;
    for (let tries = 0; tries < 8; tries++){
      x = this.area.x0 + Math.random() * (this.area.x1 - this.area.x0);
      if (fly.every(b => Math.abs(b.c.x - x) > size * 0.9)) break;
    }
    const c = this.add.container(x, this.area.bottom).setDepth(10);
    const str = this.add.graphics();
    const img = fit(this.add.image(0, 0, (num ? "balloonN_" : "balloon_") + color), size);
    c.add([str, img]);
    if (num) c.add(text(this, 0, -size * 0.06, String(num), size * 0.42, "#ffffff"));
    img.bs = img.scale;
    this.tweens.add({ targets: img, scaleX: img.bs * 1.04, scaleY: img.bs * 0.97, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const b = { c, img, str, color, num, state: "fly", size, phase: Math.random() * 6,
      speed: this.P.speed * U * (slow ? 0.6 : 1) * (0.85 + Math.random() * 0.3), x0: x };
    this.balloons.push(b);
    this.spawned++;
    if (slow && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = b; }
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U;
    if (this.hand && this.hand.follow){
      const t = this.hand.follow;
      if (t.state === "fly") this.hand.setPosition(t.c.x + U * 3, t.c.y + U * 2); else { this.hand.destroy(); this.hand = null; }
    }
    let near = null, nd = Infinity;
    for (const b of this.balloons){
      if (b.state !== "fly") continue;
      b.phase += dt * 1.6;
      b.c.y -= b.speed * dt;
      b.c.x = b.x0 + Math.sin(b.phase) * U * 4;
      b.c.angle = Math.cos(b.phase) * 6;
      // Tali balon melambai.
      b.str.clear(); b.str.lineStyle(U * 0.45, COLOR.garis, 0.8); b.str.beginPath();
      const top = b.size * 0.48;
      b.str.moveTo(0, top);
      for (let k = 1; k <= 6; k++) b.str.lineTo(Math.sin(b.phase * 2 + k) * U * 1.2, top + k * U * 2.2);
      b.str.strokePath();
      if (b.c.y < this.area.top) this.escape(b);
      if (this.isTarget(b) && b.c.y < nd){ nd = b.c.y; near = b; }
    }
    this.balloons = this.balloons.filter(b => b.state !== "gone");
    if (near){ this.mars.lookAt(near.c.x); this.kid.lookAt(near.c.x); }
    // Tali untaian balon dari tangan Super L.
    this.strings.clear(); this.strings.lineStyle(U * 0.45, COLOR.garis, 0.8);
    for (const k of this.bunch) if (k.active) this.strings.lineBetween(this.handPt.x, this.handPt.y, k.x, k.y + k.displayHeight * 0.45);
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const b of this.balloons){
      if (b.state !== "fly") continue;
      const dd = Math.hypot(b.c.x - x, b.c.y - y);
      // Sasaran sedikit diutamakan supaya jari balita yang kurang tepat tetap "kena".
      const score = dd - (this.isTarget(b) ? U * 4 : 0);
      if (dd < Math.max(U * 12, b.size * 0.7) && score < bd){ bd = score; best = b; }
    }
    if (!best){ sfx.soft(); ring(this, x, y, U); return; }
    if (this.isTarget(best)) this.catch(best); else this.wrong(best);
  }

  catch(b){
    const U = unit(this).U;
    b.state = "caught";
    sfx.pop(); this.time.delayedCall(90, () => sfx.chirp());
    ring(this, b.c.x, b.c.y, U, COLOR.kuning, 5);
    burst(this, b.c.x, b.c.y, U, COLOR.kuning, 10);
    this.caught++;
    popNumber(this, b.c.x, b.c.y - b.size * 0.5, this.P.mode === "number" ? b.num : this.caught, U);
    // Balon tertarik turun ke tangan Super L dan ikut diuntai.
    const i = this.bunch.length;
    const ang = (i % 5 - 2) * 0.32, row = Math.floor(i / 5);
    const tx = this.bunchPt.x + Math.sin(ang) * U * (10 + row * 6), ty = this.bunchPt.y - Math.cos(ang) * U * (4 + row * 6) - row * U * 4;
    b.str.clear();
    this.tweens.killTweensOf(b.img);
    this.tweens.add({ targets: b.c, x: tx, y: ty, angle: 0, duration: 520, ease: "Back.easeOut", onComplete: () => {
      const keep = fit(this.add.image(b.c.x, b.c.y, b.img.texture.key), b.size * 0.55).setDepth(23 - row);
      this.bunch.push(keep);
      this.tweens.add({ targets: keep, angle: { from: -5, to: 5 }, duration: 1300 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      b.c.destroy(); b.state = "gone";
    }});
    this.tweens.add({ targets: b.c, scale: 0.55, duration: 520 });
    this.dots.fill(this.caught - 1, this.P.mode === "number" ? "balloonN_" + b.color : "balloon_" + b.color);
    this.kid.jump(U * 5, { face: "happy", quiet: true });
    this.mars.react("happy");
    if (this.P.mode === "number"){
      sayNumber(b.num, this.english);
      this.next++;
      if (this.next <= this.P.need) this.updateGoal();
    } else if (this.P.mode === "color"){
      const c = colorOf(b.color);
      speak(pick(["Dapat! ", "Hore! ", ""]) + c.id + "!", { rate: 1 });
      if (this.english) speak(c.en + "!", { lang: "en", interrupt: false });
      // Tingkat 3: setelah beberapa balon, warna sasaran berganti.
      if (this.P.switchAt && this.caught === this.P.switchAt){
        this.target = pick(this.palette.filter(k => k !== this.target));
        this.updateGoal();
        this.tweens.add({ targets: this.goal, angle: 360, duration: 500 });
        this.time.delayedCall(900, () => { speak(`Sekarang balon ${colorOf(this.target).id}!`); if (this.english) speak(colorOf(this.target).en + "!", { lang: "en", interrupt: false }); });
        this.dots.slots.slice(this.caught).forEach(s => s.m.setTexture("balloon_" + this.target));
      }
    } else sayNumber(this.caught, this.english);
    if (this.caught >= this.P.need) this.finish(false);
  }

  wrong(b){
    const U = unit(this).U;
    this.mistakes++;
    sfx.boing();
    // Balon yang bukan sasaran menggeleng dan sedikit melonjak, tanpa hukuman.
    this.tweens.add({ targets: b.img, angle: { from: -18, to: 18 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => b.img.setAngle(0) });
    b.c.y -= U * 3;
    this.mars.react("no");
    if (this.P.mode === "color") this.talk(`Itu ${colorOf(b.color).id}. Cari yang ${colorOf(this.target).id}!`);
    else this.talk(`Itu nomor ${angka(b.num)}. Cari nomor ${angka(this.next)}!`);
  }

  escape(b){
    b.state = "gone";
    const U = unit(this).U;
    this.tweens.add({ targets: b.c, scale: 0.2, alpha: 0, duration: 300, onComplete: () => b.c.destroy() });
    if (!this.isTarget(b) && this.P.mode !== "any") return;
    this.missed++;
    sfx.whoosh();
    if (this.missed === 1) this.talk("Yah, terbang tinggi. Tidak apa-apa, masih banyak!");
    if (this.missed >= this.P.need + 4) this.finish(true);
    if (U && this.missed % 2 === 0) this.mars.react("wow");
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.spawnEv.remove(); this.idle.stop();
    for (const b of this.balloons) if (b.state === "fly"){
      b.state = "out";
      this.tweens.add({ targets: b.c, y: -U * 30, alpha: 0, duration: 900, onComplete: () => b.c.destroy() });
    }
    const e = this.missed + Math.floor(this.mistakes / 2);
    const stars = gaveUp ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = gaveUp || this.missed >= 5 || this.mistakes >= 5 ? "fail" : (this.missed <= 2 && this.mistakes <= 1 ? "win" : "ok");
    // Untaian balon bergoyang gembira, Super L dan Mars melompat.
    this.tweens.add({ targets: this.bunch, y: "-=" + U * 3, duration: 300, yoyo: true, repeat: 2 });
    this.kid.rest("happy"); this.mars.rest("happy");
    this.time.delayedCall(500, () => { this.kid.jump(U * 8, { face: "happy", back: false }); this.mars.jump(U * 10, { face: "happy", back: false }); });
    if (gaveUp) speak("Balonnya terbang tinggi sekali! Kamu sudah berani mencoba.");
    endRound(this, "balon", stars, result, { count: this.caught, gaveUp, mode: this.P.mode }, 1700);
  }

  leave(){ this.done = true; this.goHome(); }
  goHome(){ goTo(this, "levels", { mission: "balon" }); }

  // Untuk mode uji otomatis.
  ujiStatus(){ return `balon t${this.tier} ${this.P.mode} dapat=${this.caught}/${this.P.need} lolos=${this.missed} salah=${this.mistakes} sasaran=${this.P.mode === "number" ? this.next : this.target}`; }
  ujiBot(){
    if (this.done) return;
    const r = Math.random();
    const fly = this.flying();
    if (r < 0.12 && fly.length) { const w = pick(fly); return this.tap(w.c.x, w.c.y); }
    const t = fly.filter(b => this.isTarget(b)).sort((a, b) => a.c.y - b.c.y)[0];
    if (t && t.c.y < this.groundY - unit(this).U * 10) this.tap(t.c.x + (Math.random() - 0.5) * 16, t.c.y + (Math.random() - 0.5) * 16);
  }
}
