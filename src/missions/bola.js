// Misi Bola Super: tarik ketapel, lepas, jatuhkan menara kotak. Setiap kotak yang jatuh dihitung bersama.
// Tidak ada kalah: kalau sudah banyak lemparan, Mars datang membantu.
import { unit, sky, fit, COLOR, iconButton, burst, hintHand, onResize, hudX, hudY, hudS } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush } from "../core/audio.js";
import { data, finishRound, setupLevel } from "../core/progress.js";
import { rig, goTo, wipeIn, ring, dust, popNumber, grass, drifting, breathe } from "../core/anim.js";

// preview: panjang garis bantuan bidikan (makin tinggi tingkat, makin pendek). help: lemparan sebelum Mars membantu.
export const TIERS = [
  { layout: "kolom",    preview: 45, help: 6 },
  { layout: "piramida", preview: 33, help: 7 },
  { layout: "panggung", preview: 24, help: 8 },
  { layout: "dua",      preview: 15, help: 9 },
  { layout: "tembok",   preview: 9,  help: 10 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const LEVEL_STEP = P => ({ ...P, preview: Math.round(P.preview * 0.7), help: P.help + 1 });
const CRATES = ["crateBlue", "crateGreen", "cratePink", "crateYellow"];
const STEP = 1000 / 60;

export class Bola extends Phaser.Scene {
  constructor(){
    super({ key: "bola", physics: { default: "matter", matter: {
      gravity: { y: 1 }, enableSleeping: false, positionIterations: 10, velocityIterations: 8, debug: false
    } } });
  }

  create(){
    this.noTrail = true; // jejak kilau jari dimatikan: layar ini punya garisnya sendiri
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "bola", TIERS, LEVEL_STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.bola === 0;
    this.shots = 0; this.knocked = 0; this.done = false; this.assisted = false; this.frozen = true;
    this.lastHit = 0; this.lastThud = 0; this.hand = null; this.ball = null; this.lastStretch = 0;
    this.releasedAt = -10000; this.trailTick = 0; this.eekShot = 0;
    wipeIn(this);

    // Gravitasi disesuaikan dengan tinggi layar, supaya lemparan terasa sama di HP dan tablet.
    this.gy = H / 320;
    this.matter.world.setGravity(0, this.gy);
    this.gStep = this.gy * 0.001 * STEP * STEP;

    // Latar: taman Kota Jeruk.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const clouds = [fit(this.add.image(W * 0.5, U * 16, "cloud"), U * 12).setAlpha(0.9), fit(this.add.image(W * 0.82, U * 10, "cloud"), U * 8).setAlpha(0.75)];
    clouds[0].speed = 2.2; clouds[1].speed = 1.2;
    drifting(this, clouds, U);
    // Di layar tegak, tanah dinaikkan supaya permainan tidak menumpuk di ujung bawah layar.
    this.groundY = landscape ? H - U * 14 : Math.min(H - U * 14, H * 0.5 + U * 40);
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.3, this.groundY + U * 2, W * 0.9, U * 18); g.fillEllipse(W * 0.85, this.groundY, W * 0.7, U * 16);
    g.fillStyle(COLOR.hijauTua, 1); g.fillRect(0, this.groundY, W, H - this.groundY);
    g.fillStyle(0x3E8F3A, 1); for (let x = 0; x < W; x += U * 6) g.fillTriangle(x, this.groundY, x + U * 2, this.groundY - U * 2, x + U * 4, this.groundY);
    for (let x = U * 4; x < W; x += Math.max(U * 26, W / 7)) grass(this, x + Math.random() * U * 8, this.groundY + U * 0.5, U, 0x3E8F3A);
    this.matter.add.rectangle(W / 2, this.groundY + U * 20, W * 4, U * 40, { isStatic: true, friction: 0.9, label: "ground" });

    // Ketapel dan Mars di sebelah kiri.
    this.c = Math.min(U * 11, W * 0.09);
    const sx = Math.max(W * 0.2, U * 27), slingH = U * 34;
    fit(this.add.image(sx, this.groundY + U, "sling").setOrigin(0.5, 1), slingH);
    this.anchor = { x: sx, y: this.groundY + U - slingH * 0.84 };
    this.forkL = { x: sx - slingH * 0.2, y: this.anchor.y - slingH * 0.03 };
    this.forkR = { x: sx + slingH * 0.2, y: this.anchor.y - slingH * 0.03 };
    this.mars = rig(this, "mars", sx - U * 15, this.groundY + U, U * 21);
    this.bands = this.add.graphics().setDepth(5);
    this.dots = this.add.graphics().setDepth(4);
    this.maxPull = U * 20;
    // Kecepatan terbesar cukup untuk mencapai sisi kanan layar.
    this.vmax = Math.sqrt(this.gStep * W * 1.05) * 1.08;

    this.buildTower(W, H, U);
    this.newBall();

    iconButton(this, hudX(U), hudY(U), hudS(U), "iconHome", COLOR.kuning, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.grab(p); });
    this.input.on("pointermove", p => this.drag(p));
    this.input.on("pointerup", () => this.release());
    this.input.on("pointerupoutside", () => this.release());

    this.matter.world.on("collisionstart", ev => this.onCollide(ev));

    const intro = this.tier === 1 ? "Tarik bolanya ke belakang, lalu lepas! Jatuhkan kotaknya!"
      : this.P.layout === "tembok" ? "Ada tembok! Lempar tinggi-tinggi!" : pick(["Jatuhkan semua kotak!", "Ayo, Bola Super! Jatuhkan menaranya!"]);
    this.time.delayedCall(400, () => speak(intro));
    if (this.firstTime) this.showHint();

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- menara ----------
  buildTower(W, H, U){
    const c = this.c, gy = this.groundY;
    this.crates = [];
    const add = (x, y) => {
      const key = CRATES[this.crates.length % CRATES.length];
      const fw = this.textures.get(key).getSourceImage().width, inner = fw * 100 / 110;
      const img = this.matter.add.image(x, y, key, null, {
        shape: { type: "rectangle", width: inner, height: inner }, friction: 0.7, frictionStatic: 1, restitution: 0.05, density: 0.001, label: "crate"
      });
      img.setScale(c / inner);
      img.setStatic(true);
      // Mata kotak: gambar terpisah yang mengikuti kotak (tubuh fisika kotak tidak diubah).
      const eyes = this.add.image(x, y, "crateEyes").setDepth(1);
      eyes.setScale(c * 0.72 / eyes.width);
      this.crates.push({ img, eyes, x0: x, y0: y, down: false, mood: "crateEyes" });
    };
    const column = (x, n, base) => { for (let i = 0; i < n; i++) add(x, base - c / 2 - i * (c + 1)); };
    const pyramid = (x, rows, base) => rows.forEach((k, r) => {
      for (let i = 0; i < k; i++) add(x + (i - (k - 1) / 2) * (c + 2), base - c / 2 - r * (c + 1));
    });
    const block = (x, y, w, h, color) => {
      this.matter.add.rectangle(x, y, w, h, { isStatic: true, friction: 0.9, label: "block" });
      const gg = this.add.graphics();
      gg.fillStyle(color, 1); gg.fillRoundedRect(x - w / 2, y - h / 2, w, h, U * 1.5);
      gg.lineStyle(U * 0.7, COLOR.garis, 1); gg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, U * 1.5);
    };
    switch (this.P.layout){
      case "kolom": column(W * 0.66, 3, gy); break;
      case "piramida": pyramid(W * 0.7, [3, 2], gy); break;
      case "panggung": {
        const ph = U * 16, px = W * 0.78;
        block(px, gy - ph / 2, c * 3.6, ph, 0xB8743A);
        pyramid(px, [3, 2, 1], gy - ph); break;
      }
      case "dua": column(W * 0.62, 3, gy); column(W * 0.84, 3, gy); break;
      case "tembok": {
        const wh = U * 30;
        block(W * 0.56, gy - wh / 2, U * 5, wh, 0xC9CFDA);
        pyramid(W * 0.8, [3, 2, 1], gy); break;
      }
    }
    this.total = this.crates.length;
    this.par = Math.ceil(this.total / 2);
    // Kotak berkedip sesekali.
    this.time.addEvent({ delay: 900, loop: true, callback: () => {
      const k = Phaser.Utils.Array.GetRandom(this.crates);
      if (!k || k.down || !k.eyes.active || k.mood !== "crateEyes") return;
      k.eyes.setTexture("crateEyesBlink");
      this.time.delayedCall(120, () => { if (k.eyes.active && k.mood === "crateEyes") k.eyes.setTexture("crateEyes"); });
    }});
  }

  // ---------- bola dan ketapel ----------
  newBall(){
    if (this.done) return;
    const key = "ball", fw = this.textures.get(key).getSourceImage().width;
    const r0 = fw * 52 / 120, rb = this.c * 0.42;
    const b = this.matter.add.image(this.anchor.x, this.anchor.y, key, null, {
      shape: { type: "circle", radius: r0 }, restitution: 0.35, friction: 0.4, frictionAir: 0, density: 0.006, label: "ball"
    });
    b.setScale(rb / r0).setStatic(true).setDepth(6).setAlpha(0);
    // Skala tubuh fisika tidak boleh dianimasikan (bisa merusak massa bola). Yang terlihat adalah gambar terpisah
    // yang mengikuti bola, jadi gambar itu boleh gepeng, memanjang, dan "bernapas".
    const vis = this.add.container(b.x, b.y).setDepth(6);
    vis.img = this.add.image(0, 0, key).setScale(rb / r0);
    vis.add(vis.img);
    vis.setScale(0.01);
    this.tweens.add({ targets: vis, scale: 1, duration: 320, ease: "Back.easeOut", onComplete: () => {
      if (this.ball === b && this.ballState === "ready") vis.idle = breathe(this, vis, 0.07, 500);
    } });
    b.vis = vis;
    this.ball = b; this.ballState = "ready"; this.launchedAt = 0; this.still = 0;
    this.time.delayedCall(10, () => sfx.pop());
  }

  grab(p){
    if (this.done || this.ballState !== "ready") return;
    const { W } = unit(this);
    // Boleh mulai menarik dari mana saja di separuh kiri layar (jari balita belum tepat).
    if (p.x > W * 0.55) return;
    this.ballState = "drag";
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const v = this.ball.vis;
    if (v.idle){ v.idle.remove(); v.idle = null; }
    this.tweens.killTweensOf(v); v.setScale(1);
    this.mars.lookAt(this.anchor.x);
    this.drag(p);
  }

  drag(p){
    if (this.ballState !== "drag") return;
    let dx = p.x - this.anchor.x, dy = p.y - this.anchor.y;
    const len = Math.hypot(dx, dy);
    if (len > this.maxPull){ dx *= this.maxPull / len; dy *= this.maxPull / len; }
    this.ball.setPosition(this.anchor.x + dx, this.anchor.y + dy);
    const power = Math.min(1, Math.hypot(dx, dy) / this.maxPull);
    // Bola ikut memanjang ke arah tarikan, seperti karet yang tegang.
    const v = this.ball.vis;
    v.rotation = Math.atan2(dy, dx); v.setScale(1 + power * 0.18, 1 - power * 0.12);
    if (!this.lastStretch || this.time.now - this.lastStretch > 90){ this.lastStretch = this.time.now; sfx.stretch(power); }
    this.drawPreview(dx, dy);
  }

  launchVel(dx, dy){
    const len = Math.hypot(dx, dy) || 1, power = Math.min(1, len / this.maxPull);
    const v = this.vmax * power;
    return { vx: -dx / len * v, vy: -dy / len * v, power };
  }

  drawPreview(dx, dy){
    this.dots.clear();
    const U = unit(this).U, { vx, vy, power } = this.launchVel(dx, dy);
    if (power < 0.15 || dx > -U) return;
    let x = this.anchor.x, y = this.anchor.y, v = vy;
    for (let i = 1; i <= this.P.preview; i++){
      v += this.gStep; x += vx; y += v;
      if (i % 3 === 0){ this.dots.fillStyle(0xffffff, 1 - i / (this.P.preview + 10)); this.dots.fillCircle(x, y, U * 1.1); }
    }
  }

  release(){
    if (this.ballState !== "drag") return;
    this.dots.clear();
    const U = unit(this).U;
    const dx = this.ball.x - this.anchor.x, dy = this.ball.y - this.anchor.y;
    const { vx, vy, power } = this.launchVel(dx, dy);
    // Tarikan terlalu kecil atau ke arah yang salah: bola kembali ke ketapel, tidak dihitung.
    if (power < 0.15 || dx > -U){
      this.ballState = "ready";
      this.ball.vis.setScale(1);
      this.tweens.add({ targets: this.ball, x: this.anchor.x, y: this.anchor.y, duration: 160, ease: "Back.easeOut" });
      return;
    }
    if (this.frozen){ this.frozen = false; this.crates.forEach(k => k.img.setStatic(false)); }
    this.ball.setPosition(this.anchor.x, this.anchor.y);
    this.ball.setStatic(false);
    this.ball.setVelocity(vx, vy);
    this.ball.setAngularVelocity(0.2);
    this.ballState = "flying"; this.launchedAt = this.time.now;
    this.shots++;
    sfx.whoosh(); sfx.boing();
    // Lepas: bola memanjang searah lemparan lalu kembali bulat; karet bergetar; debu kecil di ketapel.
    const v = this.ball.vis;
    v.rotation = Math.atan2(vy, vx); v.setScale(1.3, 0.78);
    this.tweens.add({ targets: v, scaleX: 1, scaleY: 1, duration: 280, ease: "Back.easeOut" });
    this.releasedAt = this.time.now;
    ring(this, this.anchor.x, this.anchor.y, U, 0xffffff, 2.5);
    dust(this, this.anchor.x, this.groundY + U, U * 18, 4);
    this.mars.react("wow");
    if (!this.assisted && this.shots >= this.P.help && this.knocked < this.total){
      this.time.delayedCall(2500, () => { if (!this.done && this.knocked < this.total) this.assist(); });
    }
  }

  onCollide(ev){
    const now = this.time.now;
    for (const pair of ev.pairs){
      const labels = [pair.bodyA.label, pair.bodyB.label];
      if (labels.includes("ball") && now - this.lastHit > 120){
        this.lastHit = now;
        if (labels.includes("crate")) sfx.thud(1); else sfx.boing();
        // Bola gepeng sesaat ketika membentur sesuatu, dan ada cincin benturan.
        const v = this.ball && this.ball.vis;
        if (v && v.active){
          this.tweens.killTweensOf(v); v.setScale(1);
          this.tweens.add({ targets: v, scaleX: 1.22, scaleY: 0.8, duration: 70, yoyo: true, ease: "Quad.easeOut" });
          ring(this, v.x, v.y, unit(this).U, 0xffffff, 2);
          if (labels.includes("crate")) this.cameras.main.shake(70, 0.003);
        }
      } else if (labels.includes("crate") && labels.includes("ground") && now - this.lastThud > 150 && !this.frozen){
        this.lastThud = now; sfx.thud(0.5);
        const go = (pair.bodyA.label === "crate" ? pair.bodyA : pair.bodyB).gameObject;
        if (go && go.active) dust(this, go.x, this.groundY, this.c * 1.4, 4);
      }
    }
  }

  update(){
    const { W, H, U } = unit(this), c = this.c;
    // Karet ketapel.
    this.bands.clear();
    const bx = this.ballState === "flying" || !this.ball ? null : this.ball;
    this.bands.lineStyle(U * 1.4, 0x7A3D12, 1);
    if (bx){
      this.bands.lineBetween(this.forkL.x, this.forkL.y, bx.x, bx.y);
      this.bands.lineBetween(this.forkR.x, this.forkR.y, bx.x, bx.y);
    } else {
      // Karet bergetar sebentar setelah dilepas.
      const t = (this.time.now - this.releasedAt) / 1000, mx = (this.forkL.x + this.forkR.x) / 2, my = (this.forkL.y + this.forkR.y) / 2;
      const off = t < 0.6 ? Math.sin(t * 45) * Math.exp(-t * 7) * U * 7 : 0;
      this.bands.lineBetween(this.forkL.x, this.forkL.y, mx + off, my + off * 0.3);
      this.bands.lineBetween(mx + off, my + off * 0.3, this.forkR.x, this.forkR.y);
    }
    // Gambar bola mengikuti tubuh fisikanya; jejak cahaya saat terbang.
    const ball = this.ball;
    if (ball && ball.vis && ball.vis.active){
      const v = ball.vis;
      v.setPosition(ball.x, ball.y);
      v.img.rotation = ball.rotation - v.rotation;
      if (this.ballState === "flying") this.mars.lookAt(ball.x);
      if (this.ballState === "flying" && ball.body.speed > 2 && (this.trailTick++ % 2 === 0)){
        const tr = this.add.circle(ball.x, ball.y, this.c * 0.32, 0xFFD08A, 0.55).setDepth(5);
        this.tweens.add({ targets: tr, scale: 0.2, alpha: 0, duration: 300, onComplete: () => tr.destroy() });
      }
    }
    // Mata kotak mengikuti kotak, melirik ke arah bola, kaget saat bola terbang mendekat.
    const coming = this.ballState === "flying" && ball && ball.x > W * 0.35 && ball.x < W;
    if (coming && this.eekShot !== this.shots){ this.eekShot = this.shots; sfx.eek(); }
    for (const k of this.crates){
      if (!k.eyes.active) continue;
      if (!k.img.active){ k.eyes.destroy(); continue; }
      const want = k.down ? "crateEyesDizzy" : coming ? "crateEyesWow" : k.mood === "crateEyesWow" || k.mood === "crateEyesDizzy" ? "crateEyes" : k.mood;
      if (want !== k.mood){ k.mood = want; k.eyes.setTexture(want); }
      const r = k.img.rotation, look = ball ? Phaser.Math.Clamp((ball.x - k.img.x) / W, -1, 1) * c * 0.05 : 0;
      const ox = look, oy = -c * 0.3;
      k.eyes.setPosition(k.img.x + ox * Math.cos(r) - oy * Math.sin(r), k.img.y + ox * Math.sin(r) + oy * Math.cos(r));
      k.eyes.rotation = r; k.eyes.setAlpha(k.img.alpha);
    }

    // Bola yang sudah dilempar: tunggu berhenti atau keluar layar, lalu bola baru.
    if (this.ballState === "flying" && this.ball){
      const b = this.ball, sp = b.body.speed;
      this.still = sp < 0.25 ? this.still + 1 : 0;
      const out = b.x > W + U * 10 || b.x < -U * 20 || b.y > H + U * 10;
      if (out || this.still > 40 || this.time.now - this.launchedAt > 7000){
        this.ballState = "gone";
        const old = b; this.ball = null;
        this.tweens.add({ targets: old.vis, alpha: 0, scale: 0.5, duration: 250, onComplete: () => { old.vis.destroy(); old.destroy(); } });
        this.time.delayedCall(450, () => this.newBall());
        if (this.knocked < this.total) this.mars.setFace("idle");
      }
    }

    // Hitung kotak yang jatuh.
    for (const k of this.crates){
      if (k.down || !k.img.active) continue;
      const rot = Math.abs(Phaser.Math.Angle.Wrap(k.img.rotation));
      if (Math.abs(k.img.x - k.x0) > c * 0.9 || k.img.y - k.y0 > c * 0.5 || rot > 0.6 || k.img.y > H){
        k.down = true; this.knocked++;
        sfx.count(this.knocked);
        sayNumber(this.knocked, this.english);
        burst(this, k.img.x, k.img.y, U, COLOR.kuning, 8);
        popNumber(this, k.img.x, k.img.y - c, this.knocked, U);
        k.img.setTint(0xFFF2B0);
        this.time.delayedCall(200, () => { if (k.img.active) k.img.clearTint(); });
        // Kotak yang sudah dihitung menghilang dengan "pop", supaya anak melihat jelas berapa yang tersisa.
        this.time.delayedCall(900, () => {
          if (!k.img.active) return;
          this.tweens.add({ targets: k.img, alpha: 0, duration: 200, onComplete: () => {
            if (!k.img.active) return;
            burst(this, k.img.x, k.img.y, U, COLOR.oranye, 6); sfx.pop(); k.img.destroy();
          }});
        });
        if (!this.mars.react("happy")) this.mars.setFace("happy");
        if (this.knocked >= this.total) this.time.delayedCall(1200, () => this.finish());
      }
    }
    // Kotak yang jatuh keluar layar dibuang supaya HP tetap ringan.
    for (const k of this.crates) if (k.img.active && k.img.y > H + U * 30) k.img.destroy();
  }

  assist(){
    if (this.assisted || this.done) return;
    this.assisted = true;
    const U = unit(this).U;
    speak("Mars bantu, ya! Hiyaaa!");
    sfx.meow();
    const left = this.crates.filter(k => !k.down && k.img.active);
    const tx = left.length ? Math.min(...left.map(k => k.img.x)) - this.c : this.mars.x;
    const startX = this.mars.x, startY = this.mars.y, m = this.mars;
    m.jumping = true; m.rest("happy");
    this.tweens.add({ targets: m.extra, lean: 15, duration: 300, yoyo: true, hold: 200 });
    this.tweens.add({ targets: m, x: tx, y: startY - U * 20, duration: 500, ease: "Quad.easeOut", onComplete: () => {
      sfx.plak();
      this.cameras.main.shake(120, 0.006);
      ring(this, m.x + U * 6, m.y - U * 10, U, COLOR.kuning, 4);
      left.forEach((k, i) => { k.img.setStatic(false); k.img.setVelocity(4 + i * 0.6, -6 - i); k.img.setAngularVelocity(0.15); });
      this.tweens.add({ targets: m, x: startX, y: startY, duration: 600, ease: "Quad.easeIn", delay: 300, onComplete: () => {
        m.jumping = false; dust(this, m.x, startY, m.rigH); sfx.land();
      } });
      // Pengaman: kalau ada kotak yang tersangkut, ronde tetap selesai.
      this.time.delayedCall(3500, () => this.finish());
    }});
  }

  showHint(){
    const U = unit(this).U;
    this.hand = hintHand(this, U);
    this.hand.setPosition(this.anchor.x, this.anchor.y);
    this.tweens.add({ targets: this.hand, x: this.anchor.x - U * 16, y: this.anchor.y + U * 6, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", hold: 300 });
  }

  finish(){
    if (this.done) return; this.done = true;
    const s = this.shots;
    const stars = this.assisted ? 1 : s <= this.par ? 3 : s <= this.par + 2 ? 2 : 1;
    const result = this.assisted ? "fail" : s <= this.par + 1 ? "win" : "ok";
    const r = finishRound(this.game, "bola", stars, result);
    if (r.newDecor) this.game.registry.set("newDecor", true);
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(unit(this).U * 8, { face: "happy", back: false }));
    this.time.delayedCall(1100, () => goTo(this, "celebrate", {
      mission: "bola", stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, newStickers: r.newStickers, count: this.total, gaveUp: false, assisted: this.assisted
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "levels", { mission: "bola" });
  }
}
