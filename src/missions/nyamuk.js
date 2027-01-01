// Misi Pasukan Nyamuk: tepuk nyamuk yang mengganggu tidur siang Mars, jangan tepuk kupu-kupu.
// Tidak ada yang "mati": nyamuk yang kena tepuk jadi pusing dan terbang pergi.
import { unit, sky, fit, text, COLOR, iconButton, burst, hintHand, onResize, hudX, hudY, hudS } from "../core/ui.js";
import { hudTray } from "../core/round.js";
import { sfx, speak, sayNumber, pick, hush } from "../core/audio.js";
import { data, finishRound, setupLevel } from "../core/progress.js";
import { rig, goTo, wipeIn, impact, ring, dust, popNumber } from "../core/anim.js";

// Kecepatan dalam U per detik (U = 1% sisi layar terpendek), waktu kabur dalam detik.
export const TIERS = [
  { need: 5, max: 1, speed: 20, escape: 12, bfly: 0, size: 19, spawn: 1400 },
  { need: 6, max: 2, speed: 30, escape: 10, bfly: 0, size: 18, spawn: 1300 },
  { need: 7, max: 2, speed: 38, escape: 9,  bfly: 1, size: 17, spawn: 1200 },
  { need: 8, max: 3, speed: 46, escape: 8,  bfly: 2, size: 16, spawn: 1100, zigzag: true },
  { need: 8, max: 3, speed: 55, escape: 7,  bfly: 2, size: 15, spawn: 1000, zigzag: true, dash: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: P.need + 1, speed: P.speed * 1.12, spawn: P.spawn * 0.9 });

export class Nyamuk extends Phaser.Scene {
  constructor(){ super("nyamuk"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "nyamuk", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.nyamuk === 0;
    this.swatted = 0; this.escaped = 0; this.mistakes = 0; this.spawned = 0;
    this.flyers = []; this.done = false; this.lastTalk = 0; this.hand = null;
    wipeIn(this);

    // Kamar Mars.
    sky(this, 0xFFF1D6, 0xFFD9A8);
    const g = this.add.graphics();
    const floorY = H * 0.82;
    g.fillStyle(0xE7A86A, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xD08C4E, 1); for (let x = 0; x < W; x += U * 18) g.fillRect(x, floorY, U * 0.8, H);
    // Jendela di kanan: jalan keluar nyamuk.
    const wx = W * (landscape ? 0.86 : 0.8), wy = H * 0.32, ww = Math.min(W * 0.2, U * 34), wh = U * 34;
    this.win = { x: wx, y: wy };
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 3);
    g.lineStyle(U * 1.4, 0xFFFFFF, 1); g.strokeRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 3);
    g.lineBetween(wx, wy - wh / 2, wx, wy + wh / 2); g.lineBetween(wx - ww / 2, wy, wx + ww / 2, wy);
    // Cahaya matahari dari jendela, berdenyut pelan, dengan debu yang melayang di dalamnya.
    const beam = this.add.graphics().setAlpha(0.18);
    beam.fillStyle(0xFFF7C2, 1);
    beam.fillPoints([{ x: wx - ww / 2, y: wy - wh / 2 }, { x: wx + ww / 2, y: wy - wh / 2 }, { x: wx - ww * 0.2, y: floorY }, { x: wx - ww * 2.2, y: floorY }], true);
    this.tweens.add({ targets: beam, alpha: 0.3, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    for (let i = 0; i < 7; i++){
      const m = this.add.circle(wx - ww * (0.2 + Math.random() * 1.6), wy + Math.random() * (floorY - wy), U * (0.35 + Math.random() * 0.35), 0xffffff, 0.7);
      this.tweens.add({ targets: m, x: m.x + U * (4 + Math.random() * 6), y: m.y - U * (4 + Math.random() * 8), alpha: 0.15,
        duration: 3000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 2000 });
    }
    // Tirai: dua kain yang bergoyang tertiup angin dari jendela (titik putar di atas).
    const curtain = (cx, flip) => {
      const cg = this.add.graphics({ x: cx, y: wy - wh / 2 - U * 4 });
      cg.fillStyle(COLOR.oranye, 1); cg.fillRoundedRect(-U * 4.5, 0, U * 9, wh + U * 12, U * 3);
      cg.fillStyle(0xFFB347, 1); cg.fillRoundedRect(-U * 1.5, U * 2, U * 2, wh + U * 8, U);
      cg.fillStyle(COLOR.oranyeTua, 1); cg.fillRoundedRect(-U * 5.5, -U * 1.5, U * 11, U * 3, U * 1.5);
      cg.setAngle(flip * 2);
      this.tweens.add({ targets: cg, angle: -flip * 3, scaleX: 1.08, duration: 1800 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    };
    curtain(wx - ww / 2 - U * 3.5, 1); curtain(wx + ww / 2 + U * 3.5, -1);
    // Sofa dan Mars yang ingin tidur siang.
    const sx = W * (landscape ? 0.2 : 0.26), sw = U * 44;
    g.fillStyle(COLOR.biru, 1); g.fillRoundedRect(sx - sw / 2, floorY - U * 22, sw, U * 18, U * 5);
    g.fillStyle(0x2B5FC0, 1); g.fillRoundedRect(sx - sw / 2 - U * 3, floorY - U * 12, sw + U * 6, U * 12, U * 5);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(sx - sw / 2, floorY - U * 22, sw, U * 18, U * 5);
    g.strokeRoundedRect(sx - sw / 2 - U * 3, floorY - U * 12, sw + U * 6, U * 12, U * 5);
    // Mars duduk di sofa: bernapas, berkedip, dan menoleh ke nyamuk terdekat.
    this.mars = rig(this, "mars", sx, floorY - U * 16, U * 30, "idle");
    this.marsBase = this.mars.y;

    // Wilayah terbang nyamuk.
    this.area = { x0: U * 8, x1: W - U * 8, y0: U * 26, y1: floorY - U * 6 };

    // Kotak hitungan di atas: satu kotak untuk setiap nyamuk yang harus ditepuk.
    this.slots = [];
    const slot = Math.min(U * 10, (W - U * 40) / this.P.need);
    const sx0 = W / 2 - (this.P.need - 1) * slot / 2;
    hudTray(this, this.P.need, slot, hudY(U));
    for (let i = 0; i < this.P.need; i++){
      const b = this.add.circle(sx0 + i * slot, hudY(U), slot * 0.4, 0xEEF2F8, 1).setStrokeStyle(U * 0.45, COLOR.garis).setDepth(60);
      const m = fit(this.add.image(b.x, b.y, "mosquito"), slot * 0.62).setAlpha(0.3).setDepth(61);
      this.slots.push({ b, m });
    }
    iconButton(this, hudX(U), hudY(U), hudS(U), "iconHome", COLOR.kuning, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    // Pembuka.
    const intro = this.tier === 1 ? "Ada nyamuk! Tepuk nyamuknya!" : pick(["Pasukan nyamuk datang lagi! Tepuk semua!", "Awas, nyamuknya makin cepat! Ayo tepuk!"]);
    const bfly = this.P.bfly ? " Jangan tepuk kupu-kupu, ya." : "";
    this.time.delayedCall(400, () => speak(intro + bfly));
    this.time.delayedCall(1500, () => this.spawn());
    this.spawnEv = this.time.addEvent({ delay: this.P.spawn, loop: true, callback: () => this.spawn() });
    this.buzzEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { if (this.flyers.some(f => f.kind === "m" && f.state === "fly")) sfx.buzz(); } });
    for (let i = 0; i < this.P.bfly; i++) this.time.delayedCall(2500 + i * 1500, () => this.addButterfly());

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  activeMosquitoes(){ return this.flyers.filter(f => f.kind === "m" && (f.state === "fly" || f.state === "leave")).length; }

  spawn(){
    if (this.done) return;
    // Jangan munculkan lebih banyak dari yang masih dibutuhkan.
    const left = this.P.need - this.swatted;
    if (this.activeMosquitoes() >= Math.min(this.P.max, left)) return;
    const { W, U } = unit(this);
    const c = this.add.container(this.area.x0 + Math.random() * (W * 0.6), -U * 12);
    const size = this.P.size * U;
    const w1 = fit(this.add.image(U * 2, -size * 0.28, "wing"), size * 0.36).setAngle(-20).setAlpha(0.9);
    const w2 = fit(this.add.image(U * 6, -size * 0.3, "wing"), size * 0.4).setAngle(20).setAlpha(0.9);
    const body = fit(this.add.image(0, 0, "mosquito"), size);
    c.add([w1, body, w2]);
    this.tweens.add({ targets: [w1, w2], scaleY: w1.scaleY * 0.3, duration: 45, yoyo: true, repeat: -1 });
    // Badan nyamuk ikut "berdengung": memanjang-memendek cepat, supaya terasa hidup.
    body.bs = body.scale;
    this.tweens.add({ targets: body, scaleY: body.bs * 1.07, scaleX: body.bs * 0.96, duration: 140, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const slow = this.firstTime && this.spawned === 0;
    const f = { kind: "m", c, body, wings: [w1, w2], state: "fly", born: this.time.now, size,
      speed: this.P.speed * U * (slow ? 0.5 : 1), life: this.P.escape * 1000 * (slow ? 2 : 1),
      vx: 0, vy: 0, phase: Math.random() * 6, dashUntil: 0 };
    this.newTarget(f);
    this.flyers.push(f);
    this.spawned++;
    if (this.spawned === 1 || Math.random() < 0.4) this.time.delayedCall(300, () => { if (!this.done) this.mars.react("wow"); });
    if (slow && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = f; }
  }

  addButterfly(){
    if (this.done) return;
    const { W, U } = unit(this);
    const c = this.add.container(-U * 10, this.area.y0 + Math.random() * (this.area.y1 - this.area.y0) * 0.6);
    const body = fit(this.add.image(0, 0, "butterfly"), U * 13);
    c.add(body);
    this.tweens.add({ targets: body, scaleX: body.scaleX * 0.6, duration: 160, yoyo: true, repeat: -1 });
    const f = { kind: "b", c, body, state: "fly", speed: 14 * U, vx: 0, vy: 0, phase: Math.random() * 6 };
    this.newTarget(f);
    this.flyers.push(f);
  }

  newTarget(f){
    const a = this.area;
    f.tx = a.x0 + Math.random() * (a.x1 - a.x0);
    f.ty = a.y0 + Math.random() * (a.y1 - a.y0);
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U;
    if (this.hand && this.hand.follow){
      const t = this.hand.follow;
      if (t.state === "fly") this.hand.setPosition(t.c.x + U * 2, t.c.y + U * 4); else { this.hand.destroy(); this.hand = null; }
    }
    for (const f of this.flyers){
      if (f.state !== "fly" && f.state !== "leave") continue;
      if (f.kind === "m" && f.state === "fly" && time - f.born > f.life){
        f.state = "leave"; f.tx = this.win.x; f.ty = this.win.y;
      }
      let sp = f.speed * (f.state === "leave" ? 1.3 : 1);
      if (this.P.dash && f.kind === "m"){
        if (time > f.dashUntil + 1800 && Math.random() < 0.01) f.dashUntil = time + 400;
        if (time < f.dashUntil) sp *= 2;
      }
      const dx = f.tx - f.c.x, dy = f.ty - f.c.y, dist = Math.hypot(dx, dy);
      if (dist < U * 3){
        if (f.state === "leave"){ this.escape(f); continue; }
        this.newTarget(f);
      }
      // Belok perlahan menuju sasaran, supaya geraknya halus dan bisa diikuti mata balita.
      const tvx = dx / (dist || 1) * sp, tvy = dy / (dist || 1) * sp;
      const k = Math.min(1, dt * 3);
      f.vx += (tvx - f.vx) * k; f.vy += (tvy - f.vy) * k;
      f.phase += dt * 6;
      let ox = 0, oy = Math.sin(f.phase) * U * 0.6;
      if (this.P.zigzag && f.kind === "m"){ const z = Math.sin(f.phase * 1.3) * sp * 0.6; ox = -f.vy / (sp || 1) * z * dt; oy += f.vx / (sp || 1) * z * dt; }
      f.c.x += f.vx * dt + ox; f.c.y += f.vy * dt + oy;
      if (Math.abs(f.vx) > U) f.c.scaleX = f.vx > 0 ? -1 : 1; // gambar menghadap kiri
      f.c.angle = Math.max(-12, Math.min(12, f.vy / (sp || 1) * 10));
    }
    this.flyers = this.flyers.filter(f => f.state !== "gone");
    // Mars menoleh ke nyamuk yang paling dekat.
    let near = null, nd = Infinity;
    for (const f of this.flyers) if (f.kind === "m" && f.state === "fly"){ const d = Math.abs(f.c.x - this.mars.x); if (d < nd){ nd = d; near = f; } }
    if (near) this.mars.lookAt(near.c.x); else this.mars.lookT = 0;
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const f of this.flyers){
      if (f.state !== "fly" && f.state !== "leave") continue;
      const r = f.kind === "m" ? Math.max(U * 13, f.size * 0.7) : U * 8;
      const dd = Math.hypot(f.c.x - x, f.c.y - y);
      // Nyamuk diutamakan: kupu-kupu hanya "kena" jika tidak ada nyamuk di dekat jari.
      const score = dd + (f.kind === "b" ? U * 6 : 0);
      if (dd < r && score < bd){ bd = score; best = f; }
    }
    if (!best){
      sfx.soft();
      ring(this, x, y, U);
      return;
    }
    if (best.kind === "m") this.swat(best, x, y); else this.oops(best);
  }

  swat(f, x, y){
    const { H, U } = unit(this);
    f.state = "dizzy";
    sfx.plak(); this.time.delayedCall(140, () => sfx.dizzy());
    impact(this, f.c.x, f.c.y, U);
    burst(this, f.c.x, f.c.y, U, COLOR.kuning, 12);
    this.cameras.main.shake(110, 0.005);
    f.body.setTexture("mosquitoDizzy");
    this.tweens.killTweensOf(f.wings); this.tweens.killTweensOf(f.body);
    // Berhenti sejenak (gepeng) saat kena, baru kemudian berputar pusing: tepukan terasa "kena".
    f.body.setScale(f.body.bs * 1.35, f.body.bs * 0.6);
    this.tweens.add({ targets: f.body, scaleX: f.body.bs, scaleY: f.body.bs, duration: 260, delay: 110, ease: "Back.easeOut" });
    // Bintang kecil berputar di atas kepalanya.
    const halo = this.add.container(0, -f.size * 0.45);
    for (let i = 0; i < 3; i++){
      const a = i * Math.PI * 2 / 3;
      halo.add(this.add.star(Math.cos(a) * f.size * 0.3, Math.sin(a) * f.size * 0.1, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis));
    }
    f.c.add(halo);
    this.tweens.add({ targets: halo, angle: 360, duration: 500, repeat: -1 });
    this.tweens.add({ targets: f.c, angle: 720, duration: 1000, delay: 120, ease: "Cubic.easeIn" });
    this.tweens.add({ targets: f.c, y: H + U * 20, x: f.c.x + (Math.random() - 0.5) * U * 20, alpha: 0.4, duration: 1000, delay: 220, ease: "Back.easeIn",
      onComplete: () => { f.state = "gone"; f.c.destroy(); } });
    popNumber(this, f.c.x, f.c.y - f.size * 0.6, this.swatted + 1, U);
    this.swatted++;
    const s = this.slots[this.swatted - 1];
    if (s){
      s.m.setAlpha(1); s.b.setFillStyle(COLOR.kuning, 1);
      this.tweens.add({ targets: [s.b, s.m], scale: "*=1.3", duration: 140, yoyo: true });
      this.time.delayedCall(150, () => burst(this, s.b.x, s.b.y, U, COLOR.oranye, 6));
    }
    sayNumber(this.swatted, this.english);
    this.marsHop();
    if (this.swatted >= this.P.need) this.finish(false);
  }

  oops(f){
    const U = unit(this).U;
    this.mistakes++;
    sfx.soft();
    f.body.setTexture("butterflySad");
    // Kupu-kupu tersentak, Mars menggeleng pelan: tanda "bukan yang itu", tanpa hukuman.
    this.tweens.add({ targets: f.c, y: f.c.y - U * 6, duration: 160, yoyo: true, ease: "Quad.easeOut" });
    this.mars.react("no");
    f.tx = f.c.x + (Math.random() - 0.5) * U * 30; f.ty = this.area.y0;
    this.time.delayedCall(900, () => { if (f.body.active) f.body.setTexture("butterfly"); });
    this.talk("Eh, itu kupu-kupu! Kupu-kupu teman kita.");
  }

  escape(f){
    f.state = "gone";
    dust(this, f.c.x, f.c.y + f.size * 0.2, f.size * 1.4, 5);
    this.tweens.add({ targets: f.c, scale: 0.1, alpha: 0, duration: 300, onComplete: () => f.c.destroy() });
    this.escaped++;
    sfx.escape();
    if (this.escaped === 1) this.talk("Yah, ada yang kabur. Tidak apa-apa!");
    // Jika terlalu banyak yang lolos, ronde selesai dengan lembut supaya anak tidak frustrasi.
    if (this.escaped >= this.P.need + 3) this.finish(true);
  }

  talk(line){
    const now = this.time.now;
    if (now - this.lastTalk < 5000) return;
    this.lastTalk = now; speak(line, { interrupt: false });
  }

  marsHop(){
    const U = unit(this).U;
    if (!this.mars.jump(U * 7, { face: "happy", up: 180, down: 160, quiet: true })) this.mars.setFace("happy");
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.spawnEv.remove(); this.buzzEv.remove();
    // Nyamuk yang tersisa terbang pulang lewat jendela; kupu-kupu ikut terbang pergi.
    for (const f of this.flyers) if (f.state === "fly" || f.state === "leave"){
      f.state = "out";
      this.tweens.add({ targets: f.c, x: this.win.x, y: this.win.y, scale: 0.2, alpha: 0, duration: 700, onComplete: () => f.c.destroy() });
    }
    const e = this.escaped;
    const stars = gaveUp ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = gaveUp || e >= 5 ? "fail" : (e <= 2 && this.mistakes <= 1 ? "win" : "ok");
    const r = finishRound(this.game, "nyamuk", stars, result);
    if (r.newDecor) this.game.registry.set("newDecor", true);
    this.mars.rest("happy");
    this.time.delayedCall(850, () => this.mars.jump(U * 10, { face: "happy", back: false }));
    if (gaveUp) speak("Nyamuknya pulang semua! Kamu sudah berani mencoba.");
    this.time.delayedCall(gaveUp ? 1800 : 1700, () => goTo(this, "celebrate", {
      mission: "nyamuk", stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, newStickers: r.newStickers, count: this.swatted, gaveUp
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "levels", { mission: "nyamuk" });
  }
}
