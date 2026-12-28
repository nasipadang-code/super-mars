// Misi Kasih Makan Hewan: hewan-hewan lapar mengintip di balik pagar kebun. Anak memberi tiap hewan makanan kesukaannya.
// Dua cara main, keduanya selalu bisa: seret makanan ke hewan, atau ketuk makanan lalu ketuk hewannya (untuk anak yang
// belum bisa menyeret). Salah pilih tidak dihukum: hewannya menggeleng lucu, makanan memantul kembali ke keranjang.
// Tingkat 1-2: gelembung pikiran menunjukkan makanan yang diinginkan. Tingkat 3 dan 5: gelembungnya hilang setelah
// sebentar (anak mengingat siapa suka apa; ketuk hewan untuk mengintip). Tingkat 4-5: tiap hewan mau dua.
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, musicLift, isSpeaking } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroShort } from "../core/hero.js";
import { rig, wipeIn, goTo, ring, breathe, grass, drifting, bird } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { loadArt3, dropArt3 } from "../core/art3.js";
import { loadArt4 } from "../core/art4.js";
import { beachReady, beachFakeFail } from "../core/beachart.js";
import { loadArt5 } from "../core/art5.js";
import { inBeach } from "../core/world.js";
import { ANIMALS_PANTAI, FOODS_PANTAI } from "../core/pantai.js";

export const TIERS = [
  { animals: 2, extra: 0, bubble: "show", need: 1, rounds: 3 },
  { animals: 3, extra: 0, bubble: "show", need: 1, rounds: 3 },
  { animals: 3, extra: 1, bubble: "peek", need: 1, rounds: 3 },
  { animals: 3, extra: 1, bubble: "show", need: 2, rounds: 3 },
  { animals: 4, extra: 1, bubble: "peek", need: 2, rounds: 3 }
];
// Level genap: satu makanan pengecoh lagi di keranjang (paling banyak dua).
const STEP = P => ({ ...P, extra: Math.min(2, P.extra + 1) });

// Hewan, makanan kesukaannya, suaranya, dan gerakan senangnya.
const ANIMALS = [
  { k: "kelinci", img: "h_kelinci", open: "h_kelinciO", food: "wortel", sound: "bunny", joy: "hop" },
  { k: "monyet", img: "h_monyet", open: "h_monyetO", food: "pisang", sound: "monkey", joy: "spin" },
  { k: "anjing", img: "h_anjing", open: "h_anjingO", food: "tulang", sound: "woof", joy: "wag" },
  { k: "sapi", img: "h_sapi", open: "h_sapiO", food: "rumput", sound: "moo", joy: "bounce" },
  { k: "ayam", img: "h_ayam", open: "h_ayamO", food: "jagung", sound: "cluck", joy: "flap" },
  { k: "kucing", img: "catOrange", open: "catOrangeHappy", food: "ikan", sound: "meow", joy: "hop" }
];
const FOODS = {
  ...FOODS_PANTAI,
  wortel: { tex: "m_wortel", col: 0xFF8A1F },
  pisang: { tex: "fruit_pisang", col: 0xFFD23F },
  tulang: { tex: "m_tulang", col: 0xFFF1DC },
  rumput: { tex: "m_rumput", col: 0x7ED957 },
  jagung: { tex: "m_jagung", col: 0xFFE066 },
  ikan: { tex: "m_ikan", col: 0x6FB1FF }
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s[0].toUpperCase() + s.slice(1);

export class Makan extends Phaser.Scene {
  constructor(){ super("makan"); }

  create(){
    this.ready = false;
    // Tekstur dibuang setelah layar benar-benar tertutup (bukan saat mulai ulang level yang sama).
    this.events.once("shutdown", () => setTimeout(() => { if (!this.sys.isActive()) dropArt3(this); }, 50));
    // Gambar hewan dimuat saat permainan dibuka (sekejap), supaya tidak memakan memori di layar lain.
    this.beach = inBeach(this.game);
    this.AN = this.beach ? ANIMALS_PANTAI : ANIMALS;
    const need = !this.textures.exists("m_ikan") || (this.beach && !beachReady(this, "full"));
    if (need){
      const { W, H, U } = unit(this);
      sky(this, 0x9FE3FF, 0xE8FAFF);
      const t = text(this, W / 2, H / 2, "…", U * 10, "#FF8A1F", "#ffffff");
      this.tweens.add({ targets: t, scale: 1.2, duration: 300, yoyo: true, repeat: -1 });
      const loads = [loadArt3(this)];
      if (this.beach && !beachFakeFail()) loads.push(loadArt4(this), loadArt5(this));
      Promise.all(loads).then(() => {
        if (!this.sys.isActive()) return;
        // Gambar laut gagal dimuat: Pantai dimatikan untuk sesi ini dan game dibuka ulang versi Kota Jeruk.
        if (this.beach && !beachReady(this, "full")){ this.game.registry.set("beachArtBroken", true); this.scene.restart(this.sys.settings.data); return; }
        t.destroy(); this.build();
      });
      return;
    }
    this.build();
  }

  build(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "makan", TIERS, STEP);
    this.done = false; this.hand = null; this.mistakes = 0; this.peeks = 0; this.round = 0; this.fed = 0;
    this.sel = null; this.feeding = false; this.roundBusy = true; this.hintCount = 0;
    this.talk = talker(this, 3000);
    this.say = talker(this, 1100);
    this.noTrail = true;
    this.L = landscape;
    wipeIn(this);

    // Kebun: langit, matahari, bukit, lumbung merah, rumput, dan pagar kayu tempat hewan mengintip.
    // Di Pantai Ceria: laut di belakang, pasir, pohon kelapa, dan dermaga kayu tempat hewan laut mengintip.
    const beach = this.beach;
    sky(this, beach ? 0x7FD8F0 : 0x9FE3FF, beach ? 0xFFF4D6 : 0xE8FAFF);
    const g = this.add.graphics();
    const fenceY = H * (landscape ? 0.6 : 0.52);
    this.fenceY = fenceY;
    if (beach){
      g.fillStyle(0x2FA8E0, 1); g.fillRect(0, fenceY - U * 20, W, U * 16);
      g.fillStyle(0x5CC8F0, 1); g.fillRect(0, fenceY - U * 20, W, U * 3);
      g.fillStyle(0xffffff, 0.5); for (let x = 0; x < W; x += U * 9) g.fillEllipse(x, fenceY - U * 12, U * 6, U * 1.4);
      g.fillStyle(0xF6DFA6, 1); g.fillRect(0, fenceY - U * 6, W, H - fenceY + U * 6);
      g.fillStyle(0xFBEBC4, 1); for (let k = 0; k < 14; k++) g.fillEllipse(Math.random() * W, fenceY + Math.random() * (H - fenceY), U * 10, U * 3);
    } else {
      g.fillStyle(0xB6EB8F, 1); g.fillEllipse(W * 0.2, H * 0.52, W * 0.8, H * 0.34); g.fillEllipse(W * 0.8, H * 0.54, W * 0.9, H * 0.3);
      g.fillStyle(0x8FD96B, 1); g.fillRect(0, fenceY - U * 6, W, H - fenceY + U * 6);
      g.fillStyle(0x7ACB58, 1); for (let k = 0; k < 14; k++) g.fillEllipse(Math.random() * W, fenceY + Math.random() * (H - fenceY), U * 10, U * 3);
    }
    // Lumbung di kejauhan (di pantai: pohon kelapa).
    const bx = landscape ? W * 0.86 : W * 0.82, by = fenceY - U * 5, bw = U * 22, bh = U * 17;
    if (beach) fit(this.add.image(bx, by + U * 2, "palm"), U * 30).setOrigin(0.5, 1).setDepth(1);
    else {
    g.fillStyle(0xE8504A, 1); g.lineStyle(U * 0.6, COLOR.garis, 1);
    g.fillRect(bx - bw / 2, by - bh, bw, bh); g.strokeRect(bx - bw / 2, by - bh, bw, bh);
    g.fillStyle(0x9A2F2F, 1); g.fillTriangle(bx - bw * 0.62, by - bh, bx + bw * 0.62, by - bh, bx, by - bh - U * 11);
    g.strokeTriangle(bx - bw * 0.62, by - bh, bx + bw * 0.62, by - bh, bx, by - bh - U * 11);
    g.fillStyle(0xffffff, 1); g.fillRect(bx - U * 4, by - U * 9, U * 8, U * 9);
    g.lineStyle(U * 0.5, 0xE8504A, 1); g.lineBetween(bx - U * 4, by - U * 9, bx + U * 4, by); g.lineBetween(bx + U * 4, by - U * 9, bx - U * 4, by);
    }
    const sun = this.add.image(landscape ? W * 0.74 : W * 0.85, landscape ? U * 14 : U * 26, "sun");
    fit(sun, U * 16);
    if (!window.__lite) this.tweens.add({ targets: sun, angle: 360, duration: 24000, repeat: -1 });
    const clouds = [0.15, 0.48, 0.8].map((fx, i) => { const c = fit(this.add.image(W * fx, U * (10 + i * 5), "cloud"), U * (8 + i * 2)).setAlpha(0.9); c.speed = 1.2 + i * 0.5; return c; });
    drifting(this, clouds, U);
    if (!window.__lite){
      if (!beach){
        for (let k = 0; k < 7; k++) grass(this, (k + 0.5) * W / 7 + (Math.random() - 0.5) * U * 6, H - U * 1, U).setDepth(3);
        this.time.addEvent({ delay: 9000, loop: true, callback: () => { if (!this.done) bird(this, U, U * (18 + Math.random() * 10), 2); } });
      }
    }
    // Pagar di depan hewan (hewan berdiri di belakangnya, jadi hanya kepala dan dadanya yang terlihat).
    const f = this.add.graphics().setDepth(20);
    f.fillStyle(beach ? 0xC98A4B : 0xF4D7A1, 1); f.lineStyle(U * 0.6, COLOR.garis, 1);
    [-U * 1.5, U * 4].forEach(dy => { f.fillRoundedRect(-U * 2, fenceY + dy, W + U * 4, U * 3, U); f.strokeRoundedRect(-U * 2, fenceY + dy, W + U * 4, U * 3, U); });
    // Tiang pagar pendek, supaya mulut hewan selalu terlihat di atasnya.
    for (let x = U * 3; x < W; x += U * 12){
      f.fillRoundedRect(x, fenceY - U * 3, U * 4, U * 13, U * 1.4); f.strokeRoundedRect(x, fenceY - U * 3, U * 4, U * 13, U * 1.4);
      f.fillTriangle(x, fenceY - U * 3, x + U * 4, fenceY - U * 3, x + U * 2, fenceY - U * 5.5);
    }

    // Jagoan berdiri di ujung kiri pagar dan ikut bergembira setiap hewan kenyang.
    const hh = H * (landscape ? 0.3 : 0.17);
    this.hero = rig(this, heroType(this), W * (landscape ? 0.08 : 0.1), fenceY + U * 12, hh, "happy").setDepth(22);
    this.hh = hh;

    // Keranjang makanan di bawah.
    this.nA = landscape ? this.P.animals : Math.min(3, this.P.animals);
    const kinds = this.nA + this.P.extra;
    const perRow = landscape ? kinds : Math.min(kinds, 3), rows = Math.ceil(kinds / perRow);
    const span = W * (landscape ? 0.74 : 0.92);
    const s = Math.min(U * (landscape ? 17 : 20), span / (perRow * 1.2), (H - fenceY - U * 16) / (rows * 1.25));
    this.fs = s;
    const tray = this.add.graphics().setDepth(24);
    const ty0 = H - rows * s * 1.25 - U * 4, tx0 = W / 2 + (landscape ? W * 0.06 : 0) - span / 2;
    tray.fillStyle(0xC98A4B, 1); tray.lineStyle(U * 0.7, COLOR.garis, 1);
    tray.fillRoundedRect(tx0, ty0, span, H - ty0 + U * 4, U * 5); tray.strokeRoundedRect(tx0, ty0, span, H - ty0 + U * 4, U * 5);
    tray.lineStyle(U * 0.5, 0xA86E36, 1);
    for (let y = ty0 + U * 4; y < H; y += U * 4) tray.lineBetween(tx0 + U * 3, y, tx0 + span - U * 3, y);
    this.slots = [];
    for (let i = 0; i < kinds; i++){
      const r = Math.floor(i / perRow), inRow = Math.min(perRow, kinds - r * perRow), c = i % perRow;
      const x = tx0 + span / 2 + (c - (inRow - 1) / 2) * s * 1.2, y = ty0 + s * 0.62 + r * s * 1.2;
      this.slots.push({ x, y, food: null, kind: null });
    }

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.animals = [];

    // Seret: makanan mengikuti jari; dilepas di dekat hewan berarti diberikan.
    this.input.on("dragstart", (p, o) => { if (o.isFood) this.select(o); });
    this.input.on("drag", (p, o, x, y) => {
      if (!o.isFood || this.feeding || o.flying) return;
      if (o.glow) o.glow.setVisible(false);
      o.setPosition(x, y); o.moved = Math.max(o.moved || 0, Math.hypot(x - o.homeX, y - o.homeY));
      const a = this.animalAt(x, y);
      this.animals.forEach(b => b.img.setTint(b === a ? 0xFFF4C2 : 0xffffff));
    });
    this.input.on("dragend", (p, o) => {
      if (!o.isFood || o.flying) return;
      this.animals.forEach(b => b.img.clearTint());
      const a = (o.moved || 0) > U * 5 ? this.animalAt(o.x, o.y) : null;
      o.moved = 0;
      // Hewan sedang mengunyah atau makanan lain masih terbang: makanan kembali ke keranjang, tidak tertinggal di tengah layar.
      if (a && this.feed(o, a)) return;
      if (o.glow) o.glow.setVisible(true);
      this.tweens.add({ targets: o, x: o.homeX, y: o.homeY - (this.sel === o ? U * 3 : 0), duration: 220, ease: "Back.easeOut" });
    });

    this.idle = idleHint(this, () => this.hint(), 6000);
    this.ready = true;
    this.time.delayedCall(300, () => {
      speak(this.P.bubble === "peek" ? "Hewan-hewan lapar! Ingat ya, siapa suka makan apa?" : "Hewan-hewan lapar! Ayo kasih makan!");
      this.newRound();
    });
    onResize(this, () => this.scene.restart());
  }

  // ---------- ronde ----------
  newRound(){
    const { W, U } = unit(this);
    // Layar tegak: paling banyak 3 hewan, supaya tiap hewan tetap besar untuk jari kecil.
    const n = this.nA;
    const pickA = shuffle(this.AN.slice()).slice(0, n);
    const others = this.AN.filter(a => !pickA.includes(a)).map(a => a.food);
    const kinds = shuffle(pickA.map(a => a.food).concat(shuffle(others).slice(0, this.P.extra)));
    this.slots.forEach((sl, i) => { sl.kind = kinds[i]; this.spawnFood(sl, i * 90); });

    const x0 = W * (this.L ? 0.18 : 0.24), x1 = W * (this.L ? 0.84 : 0.97);
    const slotW = (x1 - x0) / n;
    const ha = Math.min(this.L ? this.hh * 0.95 : this.hh * 1.25, slotW * 0.92 * 170 / 180);
    this.animals = pickA.map((A, i) => {
      const x = x0 + slotW * (i + 0.5), bottom = this.fenceY + ha * 0.04;
      const c = this.add.container(W + U * 20 + i * U * 18, bottom).setDepth(10);
      const img = fit(this.add.image(0, 0, A.img), ha * (A.hs || 1)).setOrigin(0.5, 1);
      c.add(img);
      const a = { A, c, img, x, bottom, ha, slotW, need: this.P.need, s0: img.scale, eating: false, full: false };
      img.setInteractive({ useHandCursor: true }); img.noSquish = true;
      img.on("pointerdown", () => this.tapAnimal(a));
      // Hewan datang melompat-lompat dari kanan ke tempatnya.
      const dur = 900 + i * 220;
      this.tweens.add({ targets: c, x, duration: dur, ease: "Sine.easeOut" });
      this.tweens.add({ targets: img, y: -ha * 0.12, duration: 150, yoyo: true, repeat: Math.floor(dur / 300), ease: "Quad.easeOut" });
      this.time.delayedCall(dur + 100, () => { a.breath = breathe(this, img, 0.035, 1100 + i * 130); this.bubble(a); });
      return a;
    });
    const last = 900 + (n - 1) * 220 + 400;
    this.time.delayedCall(last, () => {
      this.roundBusy = false;
      if (this.round === 0 && data(this.game).wins.makan === 0) this.time.delayedCall(800, () => this.hint());
      if (this.P.bubble === "peek") this.time.delayedCall(2600, () => this.animals.forEach(a => this.hideBubble(a)));
    });
  }

  // Gelembung pikiran di atas kepala: gambar makanan yang diinginkan (satu atau dua).
  bubble(a){
    const U = unit(this).U, need = a.need;
    if (a.bub) a.bub.destroy();
    const bs = a.ha * 0.42, w = bs * (need > 1 ? 1.75 : 1.15), h = bs * 1.05;
    const b = this.add.container(a.x + a.ha * 0.18, a.bottom - a.ha - h * 0.35).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.lineStyle(U * 0.6, COLOR.garis, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h * 0.45); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h * 0.45);
    g.fillCircle(-w * 0.28, h * 0.62, U * 1.6); g.strokeCircle(-w * 0.28, h * 0.62, U * 1.6);
    g.fillCircle(-w * 0.4, h * 0.9, U * 0.9); g.strokeCircle(-w * 0.4, h * 0.9, U * 0.9);
    b.add(g);
    a.icons = [];
    for (let k = 0; k < need; k++){
      const ic = fit(this.add.image(need > 1 ? (k - 0.5) * bs * 0.78 : 0, 0, FOODS[a.A.food].tex), bs * 0.72);
      b.add(ic); a.icons.push(ic);
    }
    a.bub = b;
    b.setScale(0);
    this.tweens.add({ targets: b, scale: 1, duration: 320, ease: "Back.easeOut" });
    sfx.pop();
  }
  hideBubble(a){ if (a.bub && !a.full) this.tweens.add({ targets: a.bub, scale: 0, duration: 220, ease: "Back.easeIn" }); }
  peek(a, ms = 1500){
    if (!a.bub || a.full) return;
    this.tweens.killTweensOf(a.bub);
    this.tweens.add({ targets: a.bub, scale: 1, duration: 220, ease: "Back.easeOut" });
    if (this.P.bubble === "peek") this.time.delayedCall(ms, () => { if (!a.full && !this.done) this.hideBubble(a); });
  }

  // Makanan baru muncul di keranjang dengan meletup.
  spawnFood(sl, delay = 0){
    const s = this.fs;
    if (sl.food) sl.food.destroy();
    const o = this.add.container(sl.x, sl.y).setDepth(26);
    const sh = this.add.ellipse(0, s * 0.36, s * 0.7, s * 0.16, 0x000000, 0.15);
    const img = fit(this.add.image(0, 0, FOODS[sl.kind].tex), s * 0.82);
    o.add([sh, img]);
    o.setSize(s * 1.1, s * 1.1).setInteractive({ useHandCursor: true, draggable: true });
    Object.assign(o, { isFood: true, kind: sl.kind, slot: sl, homeX: sl.x, homeY: sl.y, img, noSquish: true });
    o.setScale(0);
    this.tweens.add({ targets: o, scale: 1, duration: 300, delay, ease: "Back.easeOut" });
    o.wob = this.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 900 + Math.random() * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 600 });
    o.on("pointerdown", () => this.select(o));
    sl.food = o;
    return o;
  }

  animalAt(x, y){
    let best = null, bd = 1e9;
    for (const a of this.animals){
      if (a.full || !a.c.active) continue;
      const mx = a.c.x, my = a.bottom - a.ha * 0.45;
      const dd = Math.hypot(x - mx, y - my);
      if (dd < Math.max(a.ha * 0.62, a.slotW * 0.5) && dd < bd){ bd = dd; best = a; }
    }
    return best;
  }

  // Ketuk makanan: makanan terangkat dan bersinar, hewan-hewan membuka mulut menunggu (semuanya, jadi tidak membocorkan jawaban).
  select(o){
    if (this.done || this.feeding) return;
    const U = unit(this).U;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.sel && this.sel !== o) this.unselect();
    if (this.sel === o) return;
    this.sel = o;
    sfx.pick();
    // Nama makanan hanya diucapkan bila narator diam: tidak memotong kalimat, dan tidak terdengar terlambat.
    if (!isSpeaking()) this.say(cap(o.kind) + "!", { interrupt: false });
    this.tweens.add({ targets: o, y: o.homeY - U * 3, scale: 1.15, duration: 160, ease: "Back.easeOut" });
    o.glow = this.add.circle(o.homeX, o.homeY - U * 3, this.fs * 0.6, 0xFFF4A0, 0.55).setDepth(25);
    this.tweens.add({ targets: o.glow, scale: { from: 0.9, to: 1.15 }, alpha: { from: 0.6, to: 0.25 }, duration: 500, yoyo: true, repeat: -1 });
    this.animals.forEach(a => { if (!a.full && !a.eating) a.img.setTexture(a.A.open); });
  }
  unselect(){
    const o = this.sel; this.sel = null;
    if (!o) return;
    if (o.glow){ o.glow.destroy(); o.glow = null; }
    if (o.active && !o.flying) this.tweens.add({ targets: o, y: o.homeY, x: o.homeX, scale: 1, duration: 160 });
    this.animals.forEach(a => { if (!a.full && !a.eating) a.img.setTexture(a.A.img); });
  }

  tapAnimal(a){
    if (this.done || !this.ready || a.full) return;
    this.idle.poke();
    if (this.sel && !this.feeding) return this.feed(this.sel, a);
    // Tanpa makanan terpilih: hewannya bersuara dan melompat kecil; di tingkat "ingat", gelembungnya mengintip sebentar.
    sfx[a.A.sound]();
    this.tweens.add({ targets: a.img, y: -a.ha * 0.1, duration: 130, yoyo: true, ease: "Quad.easeOut" });
    if (this.P.bubble === "peek" && a.bub && a.bub.scale < 0.5){ this.peeks++; this.peek(a); }
    else this.talk(`${cap(a.A.k)} lapar! Pilih makanannya dulu, lalu ketuk ${a.A.k}.`);
  }

  // Makanan terbang melengkung ke mulut hewan.
  feed(o, a){
    if (this.feeding || this.done || a.full || a.eating) return false;
    const U = unit(this).U;
    this.feeding = true;
    if (o.glow){ o.glow.destroy(); o.glow = null; }
    this.sel = null;
    o.flying = true; o.disableInteractive();
    const mx = a.c.x, my = a.bottom - a.ha * 0.34;
    const sx = o.x, sy = o.y, peak = Math.min(sy, my) - U * 14;
    const right = o.kind === a.A.food;
    this.animals.forEach(b => { if (b !== a && !b.full && !b.eating) b.img.setTexture(b.A.img); });
    a.img.setTexture(right ? a.A.open : a.A.img);
    sfx.whoosh();
    const t = { v: 0 };
    this.tweens.add({ targets: t, v: 1, duration: 420, ease: "Sine.easeInOut",
      onUpdate: () => { const v = t.v; o.x = sx + (mx - sx) * v; o.y = (1 - v) * (1 - v) * sy + 2 * (1 - v) * v * peak + v * v * my; o.angle = v * 360; },
      onComplete: () => right ? this.eat(o, a) : this.refuse(o, a) });
    this.tweens.add({ targets: o, scale: right ? 0.6 : 0.8, duration: 420 });
    return true;
  }

  eat(o, a){
    const U = unit(this).U, col = FOODS[o.kind].col;
    a.eating = true;
    this.tweens.add({ targets: o, scale: 0.1, alpha: 0, duration: 120, onComplete: () => o.destroy() });
    this.time.delayedCall(500, () => { if (!this.done) this.spawnFood(o.slot); });
    this.feeding = false;
    // Kunyah tiga kali: mulut buka-tutup, badan gepeng-memanjang, remah berjatuhan.
    if (a.breath){ a.breath.stop(); a.breath = null; }
    a.img.setScale(a.s0);
    for (let k = 0; k < 3; k++) this.time.delayedCall(k * 170, () => {
      if (!a.img.active) return;
      a.img.setTexture(k % 2 ? a.A.open : a.A.img);
      sfx.chomp();
      this.tweens.add({ targets: a.img, scaleY: a.s0 * 0.9, scaleX: a.s0 * 1.07, duration: 80, yoyo: true });
      this.crumbs(a.c.x, a.bottom - a.ha * 0.3, col);
    });
    this.time.delayedCall(560, () => {
      if (!a.img.active) return;
      a.need--;
      const ic = a.icons[a.need];
      if (ic){ this.tweens.add({ targets: ic, scale: ic.scale * 1.5, alpha: 0, duration: 260 }); }
      this.heart(a.c.x + a.ha * 0.2, a.bottom - a.ha * 0.9);
      this.hero.react && this.hero.react("happy");
      if (a.need > 0){
        sfx.yum(); a.img.setTexture(a.A.open);
        this.say(pick(["Nyam nyam!", "Enak! Mau lagi!", "Lagi, lagi!"]));
        this.time.delayedCall(500, () => { a.eating = false; if (a.img.active) a.img.setTexture(this.sel ? a.A.open : a.A.img); a.breath = breathe(this, a.img, 0.035, 1100); });
        if (this.P.bubble === "peek") this.peek(a, 1200);
        return;
      }
      this.fullUp(a);
    });
  }

  // Hewan kenyang: suara khasnya, gerakan senang, gelembung berubah jadi hati.
  fullUp(a){
    const U = unit(this).U;
    a.full = true; a.eating = false; this.fed++;
    a.img.setTexture(a.A.open);
    sfx[a.A.sound]();
    sfx.good(this.animals.filter(b => b.full).length + 1);
    musicLift(1);
    this.talk(pick([`${cap(a.A.k)} suka ${a.A.food}!`, `Hore, ${a.A.k} kenyang!`, `Terima kasih kata ${a.A.k}!`]), { force: true });
    burst(this, a.c.x, a.bottom - a.ha * 0.7, U, COLOR.kuning, 8);
    if (a.bub){
      this.tweens.killTweensOf(a.bub);
      a.bub.removeAll(true);
      const hg = this.add.graphics(); this.drawHeart(hg, 0, 0, a.ha * 0.16, 0xFF5A8A);
      a.bub.add(hg); a.bub.setScale(0);
      this.tweens.add({ targets: a.bub, scale: 1, duration: 300, ease: "Back.easeOut" });
      this.tweens.add({ targets: hg, scale: 1.15, duration: 400, yoyo: true, repeat: -1 });
    }
    this.joy(a);
    this.time.delayedCall(900, () => { if (a.img.active && !this.done) a.breath = breathe(this, a.img, 0.03, 1300); });
    if (this.animals.every(b => b.full)) this.time.delayedCall(900, () => this.roundDone());
  }

  joy(a){
    const img = a.img, h = a.ha, s0 = a.s0;
    const T = this.tweens;
    switch (a.A.joy){
      case "spin": T.add({ targets: img, y: -h * 0.2, duration: 220, yoyo: true, ease: "Quad.easeOut" }); T.add({ targets: img, angle: 360, duration: 440, onComplete: () => img.setAngle(0) }); break;
      case "wag": T.add({ targets: img, angle: { from: -9, to: 9 }, duration: 90, yoyo: true, repeat: 4, onComplete: () => img.setAngle(0) }); break;
      case "bounce": T.add({ targets: img, scaleY: s0 * 1.15, scaleX: s0 * 0.92, duration: 260, yoyo: true, repeat: 1, ease: "Sine.easeInOut" }); break;
      case "flap": T.add({ targets: img, y: -h * 0.1, duration: 110, yoyo: true, repeat: 3, ease: "Quad.easeOut" }); this.crumbs(a.c.x, a.bottom - h * 0.5, 0xffffff); break;
      default: T.add({ targets: img, y: -h * 0.18, duration: 160, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    }
  }

  // Salah: hewan menggeleng lucu, makanan memantul kembali. Di tingkat 1-2, hewan yang suka makanan itu melambai.
  refuse(o, a){
    const U = unit(this).U;
    this.mistakes++;
    sfx.oops();
    a.img.setTexture(a.A.img);
    this.tweens.add({ targets: a.img, angle: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => a.img.setAngle(0) });
    const fan = this.animals.find(b => !b.full && b.A.food === o.kind);
    if (this.P.bubble === "show" && fan){
      this.talk(`Hmm, ${a.A.k} tidak mau ${o.kind}. Itu untuk ${fan.A.k}!`, { force: true });
      this.time.delayedCall(500, () => { if (fan.img.active) this.tweens.add({ targets: fan.img, y: -fan.ha * 0.12, duration: 140, yoyo: true, repeat: 1 }); });
    } else {
      this.talk(pick([`Hmm, ${a.A.k} tidak mau itu. Coba yang lain!`, "Bukan itu, coba lagi ya!"]), { force: true });
      if (this.P.bubble === "peek") this.peek(a, 1500);
    }
    sfx.boing();
    this.tweens.add({ targets: o, x: o.homeX, y: o.homeY, scale: 1, angle: 0, duration: 520, ease: "Bounce.easeOut",
      onComplete: () => { o.flying = false; if (o.active) o.setInteractive({ useHandCursor: true, draggable: true }); this.feeding = false;
        this.animals.forEach(b => { if (!b.full && !b.eating) b.img.setTexture(b.A.img); }); } });
  }

  roundDone(){
    if (this.done) return;
    const { W, U } = unit(this);
    this.roundBusy = true;
    this.unselect();
    this.dots.fill(this.round++);
    this.hero.jump(this.hh * 0.2, { face: "happy" });
    if (this.round >= this.P.rounds) return this.finish();
    speak(pick(["Semua kenyang! Hebat!", "Wah, semua senang! Ada yang lapar lagi!", "Pintar! Ayo, ada teman baru!"]));
    // Hewan kenyang melompat pergi ke kiri, makanan lama hilang, lalu hewan baru datang.
    this.animals.forEach((a, i) => {
      if (a.bub) this.tweens.add({ targets: a.bub, scale: 0, duration: 200, onComplete: () => a.bub.destroy() });
      this.time.delayedCall(300 + i * 120, () => {
        this.tweens.add({ targets: a.c, x: -U * 30, duration: 1000, ease: "Sine.easeIn", onComplete: () => a.c.destroy() });
        this.tweens.add({ targets: a.img, y: -a.ha * 0.12, duration: 150, yoyo: true, repeat: 3 });
      });
    });
    this.slots.forEach(sl => { if (sl.food) this.tweens.add({ targets: sl.food, scale: 0, duration: 200 }); });
    this.time.delayedCall(1700, () => { if (!this.done) this.newRound(); });
  }

  finish(){
    if (this.done) return;
    this.done = true; this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const U = unit(this).U;
    musicLift(2);
    speak(pick(["Semua hewan kenyang dan senang! Kamu penyayang hewan!", "Hore! Kebunnya bahagia berkat kamu!"]));
    this.animals.forEach((a, i) => this.time.delayedCall(i * 160, () => { if (!a.img.active) return; sfx[a.A.sound](); this.joy(a); this.heart(a.c.x, a.bottom - a.ha); }));
    burst(this, this.hero.x, this.hero.y - this.hh, U, COLOR.kuning, 12);
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    endRound(this, "makan", stars, stars >= 2 ? "win" : "ok", { count: this.round * this.nA }, 1400);
  }

  // ---------- hiasan ----------
  crumbs(x, y, col){
    const U = unit(this).U, n = window.__lite ? 2 : 5;
    for (let k = 0; k < n; k++){
      const c = this.add.circle(x + (Math.random() - 0.5) * U * 4, y, U * (0.6 + Math.random() * 0.6), col).setStrokeStyle(U * 0.25, COLOR.garis).setDepth(31);
      this.tweens.add({ targets: c, x: c.x + (Math.random() - 0.5) * U * 12, duration: 500 });
      this.tweens.add({ targets: c, y: y + U * (6 + Math.random() * 6), alpha: 0, duration: 500, ease: "Quad.easeIn", onComplete: () => c.destroy() });
    }
  }
  drawHeart(g, x, y, r, col){
    g.fillStyle(col, 1); g.lineStyle(r * 0.18, COLOR.garis, 1);
    g.beginPath(); g.moveTo(x, y + r * 0.9);
    for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.2){
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      g.lineTo(x + hx * r / 16, y + hy * r / 16);
    }
    g.closePath(); g.fillPath(); g.strokePath();
  }
  heart(x, y){
    const U = unit(this).U;
    const g = this.add.graphics({ x, y }).setDepth(32);
    this.drawHeart(g, 0, 0, U * 3, 0xFF5A8A);
    g.setScale(0.3);
    this.tweens.add({ targets: g, scale: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: g, y: y - U * 14, alpha: 0, duration: 1100, delay: 200, ease: "Sine.easeOut", onComplete: () => g.destroy() });
  }

  // Petunjuk: pertama gelembung mengintip (di tingkat "ingat"), lalu tangan menyeret makanan yang benar ke hewan.
  hint(){
    if (this.done || this.roundBusy || this.feeding) return;
    const U = unit(this).U;
    const a = this.animals.find(b => !b.full && !b.eating); if (!a) return;
    this.hintCount++;
    if (this.P.bubble === "peek" && this.hintCount % 2 === 1){
      this.animals.forEach(b => this.peek(b, 1800));
      this.talk("Lihat, mereka mau makan apa?", { force: true });
      return;
    }
    const sl = this.slots.find(s => s.kind === a.A.food && s.food && s.food.active && !s.food.flying); if (!sl) return;
    this.talk(`Seret ${a.A.food} ke ${a.A.k}! Atau ketuk ${a.A.food}, lalu ketuk ${a.A.k}.`, { force: true });
    if (this.hand) this.hand.destroy();
    const h = this.hand = hintHand(this, U).setDepth(60).setPosition(sl.x + U * 2, sl.y);
    this.tweens.add({ targets: h, x: a.c.x + U * 2, y: a.bottom - a.ha * 0.4, duration: 1100, delay: 500, ease: "Sine.easeInOut", repeat: 1, repeatDelay: 400,
      onRepeat: () => h.setPosition(sl.x + U * 2, sl.y), onComplete: () => { if (this.hand === h){ h.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "makan" }); }

  ujiStatus(){ return `makan t${this.tier} L${this.level} ronde=${this.round}/${this.P ? this.P.rounds : "?"} kenyang=${this.fed} salah=${this.mistakes} siap=${this.ready}`; }
  ujiBot(){
    if (!this.ready || this.done || this.feeding || this.roundBusy) return;
    const a = this.animals.find(b => !b.full && !b.eating); if (!a) return;
    const wrong = Math.random() < 0.12;
    const sl = this.slots.find(s => s.food && s.food.active && !s.food.flying && (wrong ? s.kind !== a.A.food : s.kind === a.A.food));
    if (!sl) return;
    this.select(sl.food);
    this.time.delayedCall(150, () => this.tapAnimal(a));
  }
}
