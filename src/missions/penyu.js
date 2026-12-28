// Misi Antar Tukik ke Laut (Dunia 2 Pantai Ceria): telur penyu menetas di sarang pasir, lalu tukik (bayi penyu)
// merangkak sendiri menuju laut, seperti di alam. Tugas anak: menjaga jalan mereka. Ketuk sampah (botol, kaleng,
// kantong plastik) supaya terbang masuk tong sampah, usir kepiting yang lewat, dan usir camar usil yang mengintai.
// Telur boleh diketuk supaya cepat menetas. Tidak ada gagal: tukik yang terhalang hanya menunggu, bintang
// dihitung dari berapa lama tukik menunggu. Fakta yang dibawa: tukik berjalan sendiri ke laut, pantai harus bersih.
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroShort } from "../core/hero.js";
import { rig, wipeIn, goTo, popNumber } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { loadBeachThen } from "../core/beachart.js";
import { seaBand } from "../scenes/beach.js";

// n: jumlah tukik. trash: jumlah sampah di jalan. crabs, gulls: pengganggu. speed: kecepatan merangkak (U per detik).
export const TIERS = [
  { n: 2, trash: 2, crabs: 0, gulls: 0, speed: 7 },
  { n: 3, trash: 3, crabs: 1, gulls: 0, speed: 7 },
  { n: 3, trash: 4, crabs: 1, gulls: 1, speed: 8 },
  { n: 4, trash: 5, crabs: 2, gulls: 1, speed: 8.5 },
  { n: 5, trash: 6, crabs: 2, gulls: 2, speed: 9 }
];
// Level genap: satu sampah lagi.
const STEP = P => ({ ...P, trash: P.trash + 1 });
const LINE = COLOR.garis;
const TRASH = ["botol", "kaleng", "kantong"];

export class Penyu extends Phaser.Scene {
  constructor(){ super("penyu"); }

  create(){
    if (loadBeachThen(this, "beach", this.sys.settings.data)) return;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "penyu", TIERS, STEP);
    this.firstTime = (d.wins.penyu || 0) === 0;
    this.done = false; this.home = 0; this.waited = 0; this.taps = 0; this.hand = null;
    this.tuks = []; this.trash = []; this.crabs = []; this.gulls = [];
    this.talk = talker(this, 4500);
    wipeIn(this);

    // ---------- pantai ----------
    sky(this, 0x8ED8FF, 0xEAFBFF);
    this.seaTop = H * (landscape ? 0.16 : 0.17);
    this.shore = H * (landscape ? 0.34 : 0.3);
    const sb = seaBand(this, this.seaTop, this.shore + U * 2);
    this.tweens.add({ targets: sb.foam, x: -sb.wrap, duration: 2600, repeat: -1 });
    const sand = this.add.graphics();
    sand.fillStyle(0xE9C98A, 1); sand.fillRect(0, this.shore, W, U * 5);
    sand.fillStyle(0xFFE6A8, 1); sand.fillRect(0, this.shore + U * 5, W, H);
    sand.fillStyle(0xF2D49B, 1);
    for (let i = 0; i < 30; i++) sand.fillEllipse((i * 37 % 100) / 100 * W, this.shore + U * 8 + (i * 53 % 100) / 100 * (H - this.shore), U * 2.4, U);
    // Ombak kecil yang naik turun di garis pantai.
    const wash = this.add.graphics();
    wash.fillStyle(0xffffff, 0.85);
    for (let x = -U * 6; x < W + U * 12; x += U * 12) wash.fillEllipse(x, this.shore + U * 1.5, U * 10, U * 2.2);
    this.tweens.add({ targets: wash, y: U * 2.2, x: U * 3, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Sarang telur di bawah tengah.
    this.ts = landscape ? U * 9 : U * 8;
    this.nestX = W / 2; this.nestY = H - (landscape ? U * 12 : U * 16);
    const nest = this.add.graphics().setDepth(4);
    nest.fillStyle(0xE2BC78, 1); nest.fillEllipse(this.nestX, this.nestY + U * 2, U * 34, U * 12);
    nest.fillStyle(0xC9A063, 1); nest.fillEllipse(this.nestX, this.nestY + U * 1, U * 26, U * 7);
    // Tong sampah di pojok kanan bawah: sampah yang diketuk terbang ke sini.
    this.bin = this.makeBin(landscape ? W - U * 14 : W - U * 8.5, H - U * 6);

    // Jalur tukik: sejajar, dari sarang ke laut.
    const n = this.P.n;
    const span = landscape ? 0.56 : 0.6;
    this.lanes = Array.from({ length: n }, (_, i) => W * (0.5 + span * (n === 1 ? 0 : i / (n - 1) - 0.5)));
    this.startY = this.nestY - U * 10;

    // Telur: satu per tukik, menetas bergiliran (atau saat diketuk).
    this.eggs = this.lanes.map((lx, i) => this.makeEgg(this.nestX + (i - (n - 1) / 2) * U * 6.5, this.nestY - U * 1.5, i));
    this.placeTrash();
    for (let i = 0; i < this.P.crabs; i++) this.makeCrab(i);
    for (let i = 0; i < this.P.gulls; i++) this.makeGull(i);

    // Jagoan menyemangati dari pinggir.
    // Jagoan berdiri di pojok kiri bawah, lebih kecil dan di bawah tukik, supaya tukik lajur kiri tidak tertutup.
    const mh = landscape ? H * 0.22 : H * 0.11;
    this.hero = rig(this, heroType(this), landscape ? W * 0.06 : W * 0.09, H - U, mh, "happy").setDepth(11);
    this.hero.hitArea();
    this.hero.on("pointerdown", () => { this.hero.react("happy"); this.talk("Ayo, tukik! Laut di depan!", { force: true }); });

    this.dots = progressDots(this, n, "tukikIcon");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5000);
    this.input.on("pointerdown", () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });

    this.hatchAt = 0;
    this.time.delayedCall(600, () => {
      this.talk(this.firstTime && this.level <= 2
        ? "Telur penyu menetas! Tukik mau pulang ke laut. Ketuk sampahnya supaya jalannya bersih!"
        : pick(["Tukik mau ke laut! Jaga jalannya, ya!", "Bersihkan pantai, antar tukik ke laut!"]), { force: true });
    });
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- gambar ----------
  // Tukik: tempurung hijau berpola, kepala bermata besar, empat sirip yang mengayuh bergantian saat merangkak.
  makeTukik(x, y){
    const s = this.ts, lw = Math.max(2, s * 0.06);
    const c = this.add.container(x, y).setDepth(12);
    const fl = [[-0.38, -0.18, -30], [0.38, -0.18, 30], [-0.3, 0.28, -150], [0.3, 0.28, 150]].map(([fx, fy, a]) => {
      const f = this.add.graphics();
      f.fillStyle(LINE, 1); f.fillEllipse(0, -s * 0.12, s * 0.2 + lw * 2, s * 0.34 + lw * 2);
      f.fillStyle(0x5FBF7A, 1); f.fillEllipse(0, -s * 0.12, s * 0.2, s * 0.34);
      f.setPosition(fx * s, fy * s).setAngle(a); f.base = a; return f;
    });
    const head = this.add.container(0, -s * 0.42);
    const hg = this.add.graphics();
    hg.fillStyle(LINE, 1); hg.fillCircle(0, 0, s * 0.2 + lw);
    hg.fillStyle(0x7ED18A, 1); hg.fillCircle(0, 0, s * 0.2);
    hg.fillStyle(0xffffff, 1); hg.fillCircle(-s * 0.08, -s * 0.04, s * 0.07); hg.fillCircle(s * 0.08, -s * 0.04, s * 0.07);
    hg.fillStyle(LINE, 1); hg.fillCircle(-s * 0.075, -s * 0.05, s * 0.04); hg.fillCircle(s * 0.085, -s * 0.05, s * 0.04);
    hg.fillStyle(0xffffff, 1); hg.fillCircle(-s * 0.06, -s * 0.065, s * 0.014); hg.fillCircle(s * 0.1, -s * 0.065, s * 0.014);
    hg.fillStyle(0xFF8FB1, 0.7); hg.fillEllipse(-s * 0.13, s * 0.06, s * 0.07, s * 0.04); hg.fillEllipse(s * 0.13, s * 0.06, s * 0.07, s * 0.04);
    hg.lineStyle(lw * 0.7, LINE, 1); hg.beginPath(); hg.arc(0, s * 0.05, s * 0.06, 0.3, Math.PI - 0.3); hg.strokePath();
    head.add(hg);
    const shell = this.add.graphics();
    shell.fillStyle(LINE, 1); shell.fillEllipse(0, 0, s * 0.7 + lw * 2, s * 0.8 + lw * 2);
    shell.fillStyle(0x3E8F5A, 1); shell.fillEllipse(0, 0, s * 0.7, s * 0.8);
    shell.fillStyle(0x6CC28A, 1);
    for (const [px, py, r] of [[0, 0, 0.13], [0, -0.24, 0.09], [0, 0.24, 0.09], [-0.2, -0.1, 0.08], [0.2, -0.1, 0.08], [-0.2, 0.13, 0.08], [0.2, 0.13, 0.08]]) shell.fillCircle(px * s, py * s, r * s);
    shell.fillStyle(0xffffff, 0.35); shell.fillEllipse(-s * 0.12, -s * 0.18, s * 0.18, s * 0.1);
    // Tanda seru kecil saat tukik terhalang, supaya anak tahu tukik itu butuh bantuan.
    const ex = text(this, s * 0.45, -s * 0.75, "!", s * 0.5, "#FF5A5A").setVisible(false);
    c.add([...fl, head, shell, ex]);
    c.flips = fl; c.head = head; c.shell = shell; c.ex = ex;
    c.setSize(s * 1.6, s * 1.6).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.tapTukik(c));
    return c;
  }

  makeEgg(x, y, i){
    const { U } = unit(this);
    const r = U * 3;
    const c = this.add.container(x, y).setDepth(5);
    const g = this.add.graphics();
    g.fillStyle(LINE, 1); g.fillEllipse(0, 0, r * 2 + U * 0.6, r * 2.4 + U * 0.6);
    g.fillStyle(0xFFFBF0, 1); g.fillEllipse(0, 0, r * 2, r * 2.4);
    g.fillStyle(0xffffff, 1); g.fillEllipse(-r * 0.35, -r * 0.45, r * 0.6, r * 0.4);
    c.add(g);
    c.setSize(r * 4.2, r * 4.4).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.hatch(i, true));
    this.tweens.add({ targets: c, angle: { from: -4, to: 4 }, duration: 260 + i * 40, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 150 });
    c.i = i; c.hatched = false;
    return c;
  }

  makeBin(x, y){
    const { U } = unit(this);
    const c = this.add.container(x, y).setDepth(8);
    const g = this.add.graphics();
    g.fillStyle(LINE, 1); g.fillRoundedRect(-U * 6.5, -U * 12.5, U * 13, U * 13, U * 2);
    g.fillStyle(0x4CB86B, 1); g.fillRoundedRect(-U * 6, -U * 12, U * 12, U * 12, U * 1.8);
    g.fillStyle(0x3E9B58, 1); for (const fx of [-3, 0, 3]) g.fillRoundedRect(fx * U - U * 0.6, -U * 10, U * 1.2, U * 8, U * 0.6);
    const lid = this.add.graphics();
    // Tutup berengsel di kiri: titik putarnya di ujung kiri, jadi terbuka seperti tutup tong sungguhan.
    lid.fillStyle(LINE, 1); lid.fillRoundedRect(0, -U * 1.4, U * 15, U * 2.8, U * 1.2);
    lid.fillStyle(0x6CD08A, 1); lid.fillRoundedRect(U * 0.5, -U, U * 14, U * 2, U);
    lid.fillStyle(LINE, 1); lid.fillRoundedRect(U * 6, -U * 2.6, U * 3, U * 1.6, U * 0.6);
    lid.setPosition(-U * 7.5, -U * 12.5);
    c.add([g, lid]); c.lid = lid; c.ty = y - U * 13;
    return c;
  }

  drawTrash(g, k, s){
    const lw = Math.max(2, s * 0.06);
    g.lineStyle(lw, LINE, 1);
    if (k === "botol"){
      g.fillStyle(0x9ADFF5, 0.95); g.fillRoundedRect(-s * 0.42, -s * 0.18, s * 0.66, s * 0.36, s * 0.12); g.strokeRoundedRect(-s * 0.42, -s * 0.18, s * 0.66, s * 0.36, s * 0.12);
      g.fillRect(s * 0.22, -s * 0.09, s * 0.14, s * 0.18); g.strokeRect(s * 0.22, -s * 0.09, s * 0.14, s * 0.18);
      g.fillStyle(0x2F7BEA, 1); g.fillRect(s * 0.34, -s * 0.11, s * 0.1, s * 0.22);
      g.fillStyle(0xffffff, 0.6); g.fillRect(-s * 0.34, -s * 0.1, s * 0.4, s * 0.05);
    } else if (k === "kaleng"){
      g.fillStyle(0xFF5C7A, 1); g.fillRoundedRect(-s * 0.3, -s * 0.18, s * 0.6, s * 0.36, s * 0.06); g.strokeRoundedRect(-s * 0.3, -s * 0.18, s * 0.6, s * 0.36, s * 0.06);
      g.fillStyle(0xD9DEE8, 1); g.fillEllipse(s * 0.3, 0, s * 0.14, s * 0.36); g.strokeEllipse(s * 0.3, 0, s * 0.14, s * 0.36);
      g.fillStyle(0xffffff, 1); g.fillRect(-s * 0.2, -s * 0.05, s * 0.34, s * 0.1);
    } else {
      // Kantong plastik kusut dengan dua pegangan.
      g.lineStyle(lw, LINE, 1);
      g.beginPath(); g.arc(-s * 0.12, -s * 0.16, s * 0.08, Math.PI, 0); g.strokePath();
      g.beginPath(); g.arc(s * 0.12, -s * 0.16, s * 0.08, Math.PI, 0); g.strokePath();
      const pts = [{ x: -s * 0.24, y: -s * 0.16 }, { x: s * 0.24, y: -s * 0.16 }, { x: s * 0.32, y: s * 0.16 }, { x: s * 0.18, y: s * 0.24 }, { x: 0, y: s * 0.19 }, { x: -s * 0.18, y: s * 0.25 }, { x: -s * 0.32, y: s * 0.16 }];
      g.fillStyle(0xF4F7FF, 0.95); g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.lineStyle(lw * 0.6, 0x9AA4B8, 1); g.lineBetween(-s * 0.12, -s * 0.04, -s * 0.04, s * 0.12); g.lineBetween(s * 0.1, -s * 0.06, s * 0.14, s * 0.1);
    }
  }

  placeTrash(){
    const { U } = unit(this);
    const n = this.P.n, perLane = Array(n).fill(0);
    const order = [];
    for (let k = 0; k < this.P.trash; k++) order.push(k % n);
    order.forEach(l => perLane[l]++);
    const top = this.shore + U * 10, bot = this.startY - U * 8;
    perLane.forEach((cnt, l) => {
      for (let j = 0; j < cnt; j++){
        const y = cnt === 1 ? (top + bot) / 2 + (l % 2 ? U * 4 : -U * 4) : top + (bot - top) * (j + 0.5) / cnt;
        const k = TRASH[(l + j * 2) % TRASH.length];
        // Di atas tukik (kedalaman 12) supaya ketukan pada sampah tetap kena walau area sentuh tukik lebar.
        const c = this.add.container(this.lanes[l] + (Math.random() - 0.5) * U * 2, y).setDepth(13);
        const g = this.add.graphics(); this.drawTrash(g, k, this.ts * 1.5); c.add(g);
        c.setAngle((Math.random() - 0.5) * 30);
        c.setSize(this.ts * 1.8, this.ts * 1.4).setInteractive({ useHandCursor: true });
        c.on("pointerdown", () => this.tapTrash(c));
        c.lane = l; c.kind = k; c.gone = false;
        this.trash.push(c);
      }
    });
  }

  makeCrab(i){
    const { W, U } = unit(this);
    // Di atas tukik dan sampah dalam urutan sentuh (kedalaman 14), supaya kepiting yang lewat di atas tukik tetap bisa diketuk.
    const c = fit(this.add.image(-U * 20, 0, "crab"), this.ts * 1.1).setDepth(14);
    // Area sentuh lingkaran (lebih besar dari gambarnya): paling kecil ~1,7 tukik atau 15,2 U (~55 px di HP tegak 360 px).
    const hr = Math.max(this.ts * 0.85, U * 7.6) / c.scale;
    c.setInteractive({ hitArea: new Phaser.Geom.Circle(c.width / 2, c.height / 2, hr), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true });
    c.state = "wait"; c.until = this.time.now + 2500 + i * 3500; c.dir = 1; c.spd = 0;
    c.on("pointerdown", () => this.tapCrab(c));
    c.W = W;
    this.crabs.push(c);
  }

  makeGull(i){
    const { U } = unit(this);
    const c = fit(this.add.image(-U * 30, -U * 30, "gull"), this.ts * 1.4).setDepth(40);
    const hr = Math.max(this.ts * 0.95, U * 8) / c.scale;
    c.setInteractive({ hitArea: new Phaser.Geom.Circle(c.width / 2, c.height / 2, hr), hitAreaCallback: Phaser.Geom.Circle.Contains, useHandCursor: true });
    c.shadow = this.add.ellipse(0, 0, this.ts, this.ts * 0.3, 0x000000, 0.15).setDepth(10).setVisible(false);
    c.state = "away"; c.until = this.time.now + 6000 + i * 5000; c.target = null;
    c.on("pointerdown", () => this.tapGull(c));
    this.tweens.add({ targets: c, scaleY: c.scaleY * 0.8, duration: 240, yoyo: true, repeat: -1 });
    this.gulls.push(c);
  }

  // ---------- jalannya permainan ----------
  hatch(i, byTap){
    const e = this.eggs[i];
    if (!e || e.hatched || this.done) return;
    e.hatched = true; this.idle.poke();
    if (byTap) this.taps++;
    this.tweens.killTweensOf(e);
    this.tweens.add({ targets: e, angle: { from: -18, to: 18 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => {
      const { U } = unit(this);
      sfx.pop(); burst(this, e.x, e.y, U, 0xFFFBF0, 8);
      // Cangkang terbelah dua.
      for (const dx of [-1, 1]){
        const half = this.add.ellipse(e.x + dx * U, e.y, U * 3, U * 3.4, 0xFFFBF0).setStrokeStyle(U * 0.3, LINE).setDepth(5);
        this.tweens.add({ targets: half, x: half.x + dx * U * 4, y: half.y + U, angle: dx * 60, alpha: 0, duration: 700, delay: 200, onComplete: () => half.destroy() });
      }
      e.destroy();
      const t = this.makeTukik(e.x, e.y);
      t.lane = i; t.state = "out"; t.wait = 0; t.blocked = null;
      t.setScale(0.2);
      sfx.giggle();
      this.tweens.add({ targets: t, scale: 1, y: e.y - U * 3, duration: 380, ease: "Back.easeOut", onComplete: () => {
        this.tweens.add({ targets: t, x: this.lanes[i], y: this.startY, duration: 700, ease: "Sine.easeInOut", onComplete: () => { t.state = "crawl"; } });
      } });
      this.paddle(t, true);
      this.tuks.push(t);
    } });
  }

  paddle(t, on){
    if (on === t.paddling) return;
    t.paddling = on;
    for (const f of t.flips){
      this.tweens.killTweensOf(f); f.setAngle(f.base);
      if (on) this.tweens.add({ targets: f, angle: f.base + (f.base > 0 ? -28 : 28), duration: 220, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.abs(f.base) > 90 ? 110 : 0 });
    }
    this.tweens.killTweensOf(t.shell);
    t.shell.setAngle(0);
    if (on) this.tweens.add({ targets: t.shell, angle: { from: -4, to: 4 }, duration: 220, yoyo: true, repeat: -1 });
  }

  tapTukik(t){
    if (this.done || t.state === "swim") return;
    sfx.giggle(); this.idle.poke();
    this.tweens.add({ targets: t, scaleX: 1.15, scaleY: 0.88, duration: 110, yoyo: true });
    if (t.blocked === "trash") this.talk("Ada sampah di depan tukik! Ketuk sampahnya!");
    else if (t.blocked === "crab"){
      // Ketukan yang jatuh ke tukik padahal kepitingnya di situ: kepitingnya yang minggir.
      const cr = this.crabs.find(c => c.state === "walk" && Math.abs(c.x - t.x) < this.ts * 1.3 && Math.abs(c.y - t.y) < this.ts * 1.3);
      if (cr) return this.tapCrab(cr);
      this.talk("Kepitingnya lewat! Ketuk kepitingnya supaya minggir.");
    }
    else if (t.blocked === "gull") this.talk("Camar usil! Ketuk camarnya!");
    else this.talk(pick(["Ayo tukik, semangat!", "Sedikit lagi sampai laut!"]));
  }

  tapTrash(c){
    if (c.gone || this.done) return;
    c.gone = true; this.taps++; this.idle.poke();
    c.disableInteractive();
    const { U } = unit(this);
    sfx.whoosh();
    const bx = this.bin.x, by = this.bin.ty;
    this.tweens.add({ targets: this.bin.lid, angle: -40, duration: 160, yoyo: true, hold: 450, delay: 250 });
    this.tweens.add({ targets: c, x: bx, duration: 650, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: c, y: { from: c.y, to: by }, duration: 650, ease: "Back.easeIn" });
    this.tweens.add({ targets: c, angle: c.angle + 540, scale: 0.45, duration: 650, onComplete: () => {
      sfx.thud(0.6); burst(this, bx, by, U, COLOR.hijau, 8);
      this.tweens.add({ targets: this.bin, scaleX: 1.12, scaleY: 0.9, duration: 100, yoyo: true });
      c.destroy();
    } });
    const left = this.trash.filter(o => !o.gone).length;
    if (left === 0) this.time.delayedCall(500, () => this.talk("Pantainya bersih! Hebat!", { force: true }));
    else if (Math.random() < 0.35) this.talk(pick(["Masuk tong sampah!", "Bersih!", "Hebat, pantainya makin bersih!"]));
  }

  tapCrab(c){
    if (this.done || c.state !== "walk") return;
    this.taps++; this.idle.poke();
    c.state = "run"; c.setTexture("crabPinch");
    sfx.eek();
    const { W } = unit(this);
    c.dir = c.x > W / 2 ? 1 : -1; c.spd = 3.5;
    if (Math.random() < 0.5) this.talk("Kepiting minggir dulu, ya!");
  }

  tapGull(c){
    if (this.done || (c.state !== "come" && c.state !== "hover")) return;
    this.taps++; this.idle.poke();
    c.state = "flee"; sfx.swoosh();
    const { W, U } = unit(this);
    c.shadow.setVisible(false);
    if (c.target){ c.target.hide = false; c.target = null; }
    this.tweens.killTweensOf(c, ["x", "y"]);
    this.tweens.add({ targets: c, x: c.x > W / 2 ? W + U * 30 : -U * 30, y: -U * 30, duration: 900, ease: "Quad.easeIn", onComplete: () => { c.state = "away"; c.until = this.time.now + 7000 + Math.random() * 4000; } });
    this.talk(pick(["Hus, camar! Jangan ganggu tukik!", "Camarnya terbang pergi!"]));
  }

  // Apa yang menghalangi tukik ini sekarang?
  blocker(t){
    const s = this.ts;
    if (t.hide) return "gull";
    for (const o of this.trash) if (!o.gone && o.lane === t.lane && t.y > o.y && t.y - o.y < s * 1.05) return "trash";
    for (const c of this.crabs) if (c.state === "walk" && Math.abs(c.x - t.x) < s * 1.1 && t.y > c.y - s * 0.3 && t.y - c.y < s * 1.2) return "crab";
    return null;
  }

  update(time, delta){
    if (!this.tuks || this.done) return;
    const dt = Math.min(delta, 50) / 1000;
    const { W, U } = unit(this);
    // Telur menetas sendiri bergiliran.
    if (time > this.hatchAt){
      const e = this.eggs.find(o => o.active && !o.hatched);
      if (e){ this.hatch(e.i, false); this.hatchAt = time + 2200; }
    }
    for (const t of this.tuks){
      if (t.state !== "crawl") continue;
      const b = this.blocker(t);
      if (b !== t.blocked){
        t.blocked = b; this.paddle(t, !b);
        this.tweens.killTweensOf(t.head);
        this.tweens.killTweensOf(t.ex);
        t.ex.setVisible(!!b).setScale(1);
        if (b){
          this.tweens.add({ targets: t.head, y: -this.ts * (b === "gull" ? 0.22 : 0.36), duration: 200 });
          this.tweens.add({ targets: t.ex, scale: 1.3, duration: 300, yoyo: true, repeat: -1 });
        } else t.head.setY(-this.ts * 0.42);
        if (b === "trash") this.talk(this.firstTime ? "Tukiknya terhalang sampah! Ketuk sampahnya!" : pick(["Ada sampah! Ketuk, ya!", "Tukik menunggu, singkirkan sampahnya!"]));
      }
      if (b){ t.wait += dt; this.waited += dt; continue; }
      t.y -= this.P.speed * U * dt;
      if (t.y <= this.shore + U * 2) this.reachSea(t);
    }
    // Kepiting berjalan menyamping di pasir.
    for (const c of this.crabs){
      if (c.state === "wait"){
        if (time > c.until){
          c.state = "walk"; c.dir = Math.random() < 0.5 ? 1 : -1; c.spd = 1;
          c.x = c.dir > 0 ? -U * 10 : W + U * 10;
          c.y = this.shore + U * 12 + Math.random() * (this.startY - this.shore - U * 22);
          c.setTexture("crab");
        }
        continue;
      }
      c.x += c.dir * c.spd * U * 9 * dt;
      c.setAngle(Math.sin(time / 90) * 6);
      if (c.x < -U * 14 || c.x > W + U * 14){ c.state = "wait"; c.until = time + (c.spd > 1 ? 6000 : 2500) + Math.random() * 2000; }
    }
    // Camar mengintai tukik yang sedang merangkak.
    for (const g of this.gulls){
      if (g.state === "away" && time > g.until){
        const prey = this.tuks.filter(t => t.state === "crawl" && !t.hide && !this.gulls.some(o => o.target === t));
        if (!prey.length){ g.until = time + 1500; continue; }
        const t = prey[(Math.random() * prey.length) | 0];
        g.state = "come"; g.target = t;
        g.setPosition(t.x + (Math.random() < 0.5 ? -1 : 1) * W * 0.4, -U * 20);
        g.shadow.setVisible(true).setScale(0.3);
        this.tweens.add({ targets: g, x: t.x, y: t.y - this.ts * 2, duration: 1500, ease: "Sine.easeOut", onComplete: () => {
          if (g.state !== "come") return;
          g.state = "hover";
          if (g.target && g.target.state === "crawl") g.target.hide = true;
          this.talk(this.firstTime ? "Camar usil mengintai tukik! Ketuk camarnya!" : pick(["Camar usil! Usir, yuk!", "Hus, camar!"]));
        } });
      }
      if (g.state === "come" || g.state === "hover"){
        const t = g.target;
        if (!t || t.state !== "crawl"){ if (t) t.hide = false; this.tapGullAway(g); continue; }
        g.shadow.setPosition(t.x, t.y + this.ts * 0.5).setScale(Math.min(1, g.shadow.scale + dt));
        if (g.state === "hover"){ g.x = t.x + Math.sin(time / 300) * U * 2; g.y = t.y - this.ts * 2 + Math.sin(time / 200) * U; }
      }
    }
  }

  // Camar pergi sendiri (tukiknya sudah sampai laut).
  tapGullAway(g){
    const { W, U } = unit(this);
    g.state = "flee"; g.target = null; g.shadow.setVisible(false);
    this.tweens.killTweensOf(g, ["x", "y"]);
    this.tweens.add({ targets: g, x: W + U * 30, y: -U * 30, duration: 1100, onComplete: () => { g.state = "away"; g.until = this.time.now + 6000; } });
  }

  reachSea(t){
    const { U } = unit(this);
    t.state = "swim"; t.blocked = null; t.hide = false; t.ex.setVisible(false);
    t.disableInteractive();
    this.paddle(t, true);
    sfx.splash(); burst(this, t.x, t.y, U, 0x8ED8FF, 10);
    const ring = this.add.ellipse(t.x, t.y, this.ts, this.ts * 0.4).setStrokeStyle(U * 0.5, 0xffffff).setDepth(11);
    this.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 800, onComplete: () => ring.destroy() });
    // Berenang menjauh: makin kecil dan pudar, sambil melambai dengan sirip depan.
    this.tweens.add({ targets: t, y: this.seaTop + U * 4, scale: 0.5, duration: 1800, ease: "Sine.easeOut" });
    this.tweens.add({ targets: t, alpha: 0, duration: 600, delay: 1400, onComplete: () => t.destroy() });
    this.dots.fill(this.home);
    popNumber(this, t.x, t.y - this.ts, this.home + 1, U);
    this.home++;
    this.hero.react("happy");
    if (this.home >= this.P.n) this.finish();
    else this.talk(pick(["Tukik sampai di laut!", "Hore, satu tukik berenang!", "Selamat jalan, tukik!"]));
  }

  finish(){
    if (this.done) return;
    this.done = true; this.idle.stop();
    // Waktu tunggu yang wajar: sekitar 4 detik untuk setiap rintangan yang harus disingkirkan anak.
    const avg = this.waited / this.P.n, fair = Math.max(3, 4 * (this.P.trash + this.P.crabs + this.P.gulls * 1.5) / this.P.n);
    const stars = avg < fair ? 3 : avg < fair * 2.5 ? 2 : 1;
    this.time.delayedCall(300, () => speak(`Hore! Semua tukik sampai di laut! Terima kasih, ${heroShort(this)}!`));
    this.hero.react("win");
    endRound(this, "penyu", stars, "win", { count: this.P.n }, 2200);
  }

  hint(){
    if (this.done) return;
    const { U } = unit(this);
    const g = this.gulls.find(o => o.state === "hover");
    const tk = this.tuks.find(o => o.state === "crawl" && o.blocked === "trash");
    const tr = tk && this.trash.filter(o => !o.gone && o.lane === tk.lane && tk.y > o.y).sort((a, b) => b.y - a.y)[0];
    const cr = this.crabs.find(c => c.state === "walk" && this.tuks.some(o => o.blocked === "crab"));
    const egg = this.eggs.find(o => o.active && !o.hatched);
    const at = g || tr || cr || egg;
    if (!at) return;
    if (this.hand) this.hand.destroy();
    this.hand = hintHand(this, U).setPosition(at.x + U * 3, at.y + U * 3).setDepth(90);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "penyu" }); }

  ujiStatus(){ return `penyu t${this.tier} L${this.level} sampai=${this.home}/${this.P ? this.P.n : "?"} sampah=${this.trash ? this.trash.filter(o => !o.gone).length : "?"} tunggu=${(this.waited || 0).toFixed(1)}d ketuk=${this.taps}`; }
  ujiBot(){
    if (this.done || !this.tuks) return;
    const g = this.gulls.find(o => o.state === "hover");
    if (g) return this.tapGull(g);
    const tk = this.tuks.find(o => o.state === "crawl" && o.blocked === "trash");
    if (tk){ const tr = this.trash.filter(o => !o.gone && o.lane === tk.lane && tk.y > o.y).sort((a, b) => b.y - a.y)[0]; if (tr) return this.tapTrash(tr); }
    const cr = this.crabs.find(c => c.state === "walk" && this.tuks.some(o => o.blocked === "crab" && Math.abs(c.x - o.x) < this.ts * 1.2));
    if (cr) return this.tapCrab(cr);
    if (Math.random() < 0.2){ const e = this.eggs.find(o => o.active && !o.hatched); if (e) this.hatch(e.i, true); }
  }
}
