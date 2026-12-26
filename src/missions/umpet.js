// Misi Petak Umpet Kucing: anak kucing melompat masuk ke semak, kardus, atau pot bunga. Anak mencari dan mengetuk
// tempat persembunyiannya: "Ciluk... ba!" kucing melompat keluar. Telinga kucing kadang mengintip sebagai petunjuk.
// Di level tinggi ada beberapa kucing sekaligus, dan tempatnya bertukar posisi (melatih perhatian dan ingatan).
// Tema dari game lama (Ingat Kartu, Hitung Kucing), dibuat jadi permainan cilukba yang bisa disentuh.
// Tidak ada gagal: ketukan yang salah memunculkan kejutan lucu (kupu-kupu, daun), hanya bintang yang berkurang.
import { inBeach } from "../core/world.js";
import { unit, sky, fit, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, popNumber, dust, drifting } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// spots: jumlah tempat sembunyi. cats: kucing per ronde. rounds: berapa kali sembunyi. swaps: tempat bertukar posisi.
// peek: seberapa sering telinga mengintip (petunjuk). speed: lama satu pertukaran (ms).
export const TIERS = [
  { spots: 3, cats: 1, rounds: 3, swaps: 0, peek: 1, speed: 900 },
  { spots: 4, cats: 1, rounds: 4, swaps: 0, peek: 0.8, speed: 900 },
  { spots: 4, cats: 2, rounds: 3, swaps: 0, peek: 0.6, speed: 850 },
  { spots: 5, cats: 2, rounds: 3, swaps: 2, peek: 0.5, speed: 750 },
  { spots: 5, cats: 3, rounds: 3, swaps: 3, peek: 0.4, speed: 650 }
];
const STEP = P => P.cats === 1 ? { ...P, rounds: P.rounds + 1 } : { ...P, swaps: P.swaps + 1 };
// Tempat sembunyi berganti tiap level supaya tidak monoton.
const KINDS = ["bush", "box", "pot"];
// Di Pantai Ceria: batu karang berumput laut, ember pasir, dan istana pasir.
const KINDS_PANTAI = ["rock", "bucket", "castle"];
const CATS = ["catOrange", "catWhite", "catBlack"];
const FUR = { catOrange: [0xFFB347, 0xFFE2B8], catWhite: [0xFFFFFF, 0xFFE9F0], catBlack: [0x4A4466, 0xC9CFDA] };
const LINE = COLOR.garis;

export class Umpet extends Phaser.Scene {
  constructor(){ super("umpet"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "umpet", TIERS, STEP);
    this.firstTime = d.wins.umpet === 0;
    this.found = 0; this.mistakes = 0; this.roundMiss = 0; this.round = 0;
    this.done = false; this.phase = "intro"; this.hand = null; this.cats = [];
    this.total = this.P.cats * this.P.rounds;
    this.talk = talker(this, 3500);
    this.beach = inBeach(this.game);
    this.kind = (this.beach ? KINDS_PANTAI : KINDS)[(this.level - 1) % KINDS.length];
    wipeIn(this);

    // Taman: langit, matahari, awan berjalan, bukit, rumput, pagar.
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const sun = this.add.container(W * 0.9, H * 0.13);
    const rays = this.add.graphics();
    rays.fillStyle(0xFFE27A, 1);
    for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5; rays.fillTriangle(Math.cos(a - 0.15) * U * 7.5, Math.sin(a - 0.15) * U * 7.5, Math.cos(a + 0.15) * U * 7.5, Math.sin(a + 0.15) * U * 7.5, Math.cos(a) * U * 11, Math.sin(a) * U * 11); }
    const face = this.add.graphics();
    face.fillStyle(0xFFD23F, 1); face.fillCircle(0, 0, U * 7); face.lineStyle(U * 0.6, LINE, 1); face.strokeCircle(0, 0, U * 7);
    face.fillStyle(LINE, 1); face.fillCircle(-U * 2.2, -U * 1, U * 0.8); face.fillCircle(U * 2.2, -U * 1, U * 0.8);
    face.lineStyle(U * 0.6, LINE, 1); face.beginPath(); face.arc(0, U * 0.8, U * 2.4, 0.3, Math.PI - 0.3); face.strokePath();
    face.fillStyle(0xFF8FB1, 0.7); face.fillCircle(-U * 4, U * 1.5, U * 1.1); face.fillCircle(U * 4, U * 1.5, U * 1.1);
    sun.add([rays, face]);
    this.tweens.add({ targets: rays, angle: 360, duration: 20000, repeat: -1 });
    this.tweens.add({ targets: face, scale: 1.06, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    // Matahari bisa disentuh: berputar dan tertawa.
    sun.setSize(U * 22, U * 22).setInteractive(new Phaser.Geom.Rectangle(0, 0, U * 22, U * 22), Phaser.Geom.Rectangle.Contains);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: { from: -15, to: 15 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => sun.setAngle(0) }); });
    const clouds = [0.2, 0.55, 0.8].map((f, i) => { const c = fit(this.add.image(W * f, H * (0.12 + i * 0.07), "cloud"), U * (9 + i * 2)); c.speed = 1.2 + i * 0.6; return c; });
    drifting(this, clouds, U);
    const groundY = landscape ? H * 0.5 : H * 0.3;
    const g = this.add.graphics();
    if (this.beach) this.beachGround(g, W, H, U, groundY); else {
    g.fillStyle(0x9BDB7E, 1); g.fillEllipse(W * 0.25, groundY + U * 4, W * 0.8, U * 26); g.fillEllipse(W * 0.8, groundY + U * 6, W * 0.7, U * 22);
    g.fillStyle(0x7ACB5F, 1); g.fillRect(0, groundY + U * 6, W, H);
    g.fillStyle(0x6DBF55, 1); for (let i = 0; i < 26; i++) g.fillEllipse(Math.random() * W, groundY + U * 10 + Math.random() * (H - groundY), U * 3, U * 1.2);
    // Pagar kayu putih di belakang.
    const fy = groundY + U * 2;
    g.fillStyle(0xFFF4E0, 1); g.lineStyle(U * 0.5, LINE, 1);
    for (let x = U * 2; x < W; x += U * 7){ g.fillRoundedRect(x, fy - U * 9, U * 4, U * 11, U * 1.5); g.strokeRoundedRect(x, fy - U * 9, U * 4, U * 11, U * 1.5); }
    g.fillRect(0, fy - U * 6, W, U * 1.4); g.fillRect(0, fy - U * 1.5, W, U * 1.4);
    }
    // Kupu-kupu yang lewat sesekali (hiasan).
    this.time.addEvent({ delay: 7000, loop: true, startAt: 4000, callback: () => this.flutter(Math.random() * W, H + U * 5, false) });

    // Posisi tempat sembunyi.
    const n = this.P.spots;
    let pos, s;
    if (landscape){
      s = Math.min(W * 0.56 / n * 0.85, H * 0.28);
      pos = Array.from({ length: n }, (_, i) => ({ x: W * (0.3 + 0.56 * (n === 1 ? 0.5 : i / (n - 1))), y: H * (i % 2 ? 0.85 : 0.89) }));
      this.lineY = H * 0.55; this.lineX = [W * 0.35, W * 0.85];
    } else if (n <= 3){
      s = Math.min(W * 0.27, H * 0.18);
      pos = Array.from({ length: n }, (_, i) => ({ x: W * (0.2 + 0.6 * i / (n - 1)), y: H * 0.78 }));
      this.lineY = H * 0.5; this.lineX = [W * 0.3, W * 0.8];
    } else {
      s = Math.min(W * 0.26, H * 0.15);
      const top = Math.ceil(n / 2), bot = n - top;
      pos = [];
      for (let i = 0; i < top; i++) pos.push({ x: W * (top === 2 ? [0.3, 0.7][i] : [0.18, 0.5, 0.82][i]), y: H * 0.66 });
      for (let i = 0; i < bot; i++) pos.push({ x: W * (bot === 2 ? [0.32, 0.68][i] : 0.5), y: H * 0.88 });
      this.lineY = H * 0.46; this.lineX = [W * 0.32, W * 0.82];
    }
    this.s = s; this.h = s * 0.8;
    this.spots = pos.map(p => this.makeSpot(p.x, p.y));

    // Mars ikut mencari: menoleh ke tempat yang diketuk, bersorak saat kucing ketemu.
    const mh = landscape ? U * 28 : U * 21;
    this.mars = rig(this, "mars", landscape ? W * 0.1 : W * 0.13, landscape ? H * 0.95 : H * 0.5, mh).setDepth(8);
    this.mh = mh;
    this.mars.hitArea();
    this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Ayo cari kucingnya!", { force: true }); });

    this.dots = progressDots(this, this.total, i => CATS[i % CATS.length]);
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5000);
    // Telinga yang mengintip sesekali sebagai petunjuk.
    this.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (this.phase !== "find" || Math.random() > 0.2 * this.P.peek) return;
      const hid = this.spots.filter(o => o.cat && !o.found);
      if (hid.length) this.peek(hid[(Math.random() * hid.length) | 0], Math.random() < 0.4);
    }});

    this.time.delayedCall(700, () => this.startRound());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // Pantai: laut berombak di belakang, pasir hangat, kerang dan bintang laut kecil, pelampung tali sebagai pagar.
  beachGround(g, W, H, U, groundY){
    const seaY = groundY - U * 10;
    g.fillStyle(0x4FC3F0, 1); g.fillRect(0, seaY, W, U * 18);
    g.fillStyle(0x2FA8DE, 1); g.fillRect(0, seaY + U * 7, W, U * 11);
    const foam = this.add.graphics();
    foam.fillStyle(0xffffff, 0.8);
    for (let x = -U * 9; x < W + U * 18; x += U * 9) foam.fillEllipse(x, seaY + U * 0.5, U * 7, U * 1.6);
    this.tweens.add({ targets: foam, x: U * 9, duration: 2600, repeat: -1 });
    g.fillStyle(0xFFE6A8, 1); g.fillRect(0, groundY + U * 4, W, H);
    g.fillStyle(0xFFF4D6, 1); g.fillEllipse(W * 0.5, groundY + U * 4, W * 1.2, U * 6);
    g.fillStyle(0xF2D49B, 1); for (let i = 0; i < 26; i++) g.fillEllipse(Math.random() * W, groundY + U * 10 + Math.random() * (H - groundY), U * 2.4, U * 1);
    // Bintang laut dan kerang kecil di pasir.
    for (let i = 0; i < 5; i++){
      const x = (0.1 + i * 0.21) * W, y = groundY + U * (8 + (i % 2) * 5), r = U * 1.8;
      g.fillStyle(i % 2 ? 0xFF8FB1 : 0xFF8A1F, 1); g.lineStyle(U * 0.35, LINE, 1);
      const pts = [];
      for (let p = 0; p < 10; p++){ const a = -Math.PI / 2 + p * Math.PI / 5, rr = p % 2 ? r * 0.45 : r; pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr }); }
      g.fillPoints(pts, true); g.strokePoints(pts, true);
    }
    // Tali pelampung di depan laut.
    const fy = groundY + U * 2;
    g.lineStyle(U * 0.6, 0xC98A4B, 1); g.lineBetween(0, fy - U * 3, W, fy - U * 3);
    for (let x = U * 4, i = 0; x < W; x += U * 12, i++){
      g.fillStyle(i % 2 ? 0xFF5C7A : 0xFFFFFF, 1); g.lineStyle(U * 0.4, LINE, 1);
      g.fillCircle(x, fy - U * 3, U * 1.8); g.strokeCircle(x, fy - U * 3, U * 1.8);
    }
  }

  // ---------- tempat sembunyi ----------
  makeSpot(x, y){
    const { H } = unit(this), s = this.s, h = this.h, k = this.kind;
    const c = this.add.container(x, y).setDepth(10 + y / H * 5);
    // Telinga kucing di belakang gambar tempat sembunyi: naik untuk mengintip.
    const top = { box: 0.7, pot: 1.02, bush: 0.86, rock: 0.8, bucket: 0.78, castle: 0.98 }[k];
    const ears = this.add.graphics();
    const body = this.add.container(0, 0);
    const gr = this.add.graphics();
    this.drawSpot(gr, k, s, h);
    body.add(gr);
    c.add([ears, body]);
    const spot = { c, body, ears, x, y, top, cat: null, found: false, earDown: -h * (top - 0.35), earUp: -h * (top + 0.12) };
    ears.y = spot.earDown;
    // Tempat sembunyi bernapas pelan, tidak kaku.
    this.tweens.add({ targets: body, scaleY: 1.03, scaleX: 0.985, duration: 1200 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 800 });
    const sw = s * 1.15, sh = h * (top + 0.25);
    c.setSize(sw, sh);
    c.setInteractive(new Phaser.Geom.Rectangle(0, -sh / 2 + sh * 0.12, sw, sh), Phaser.Geom.Rectangle.Contains);
    c.on("pointerdown", () => this.tapSpot(spot));
    return spot;
  }

  drawSpot(g, k, s, h){
    const lw = Math.max(2, s * 0.025);
    g.fillStyle(0x000000, 0.13); g.fillEllipse(0, h * 0.02, s * 1.05, h * 0.22);
    if (k === "bush"){
      const blobs = [[-0.3, -0.34, 0.3], [0.3, -0.34, 0.3], [0, -0.58, 0.34], [-0.15, -0.2, 0.3], [0.16, -0.2, 0.3]];
      g.fillStyle(LINE, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s + lw);
      g.fillStyle(0x4FAE45, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s);
      g.fillStyle(0x76CC5E, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s - r * s * 0.25, by * h - r * s * 0.3, r * s * 0.55);
      const fl = [[-0.32, -0.5, 0xFF8FB1], [0.12, -0.78, 0xFFD23F], [0.34, -0.3, 0xFF8FB1], [-0.08, -0.32, 0xffffff]];
      for (const [fx, fy, col] of fl){ g.fillStyle(col, 1); g.fillCircle(fx * s, fy * h, s * 0.045); g.fillStyle(0xFFD23F, 1); g.fillCircle(fx * s, fy * h, s * 0.018); }
    } else if (k === "box"){
      const w = s * 0.84, bh = h * 0.7;
      g.fillStyle(0xC48A50, 1); g.lineStyle(lw, LINE, 1);
      // Tutup kardus yang terbuka.
      g.fillPoints([{ x: -w / 2, y: -bh }, { x: -w * 0.06, y: -bh }, { x: -w * 0.2, y: -bh - h * 0.22 }, { x: -w * 0.66, y: -bh - h * 0.14 }], true);
      g.strokePoints([{ x: -w / 2, y: -bh }, { x: -w * 0.06, y: -bh }, { x: -w * 0.2, y: -bh - h * 0.22 }, { x: -w * 0.66, y: -bh - h * 0.14 }], true);
      g.fillPoints([{ x: w / 2, y: -bh }, { x: w * 0.06, y: -bh }, { x: w * 0.2, y: -bh - h * 0.22 }, { x: w * 0.66, y: -bh - h * 0.14 }], true);
      g.strokePoints([{ x: w / 2, y: -bh }, { x: w * 0.06, y: -bh }, { x: w * 0.2, y: -bh - h * 0.22 }, { x: w * 0.66, y: -bh - h * 0.14 }], true);
      g.fillStyle(0xDDA56A, 1); g.fillRoundedRect(-w / 2, -bh, w, bh, s * 0.03); g.strokeRoundedRect(-w / 2, -bh, w, bh, s * 0.03);
      g.fillStyle(0xF2D49B, 1); g.fillRect(-w * 0.08, -bh, w * 0.16, bh * 0.45);
      // Wajah senyum kecil di kardus, supaya terasa ramah.
      g.fillStyle(LINE, 1); g.fillCircle(-w * 0.16, -bh * 0.3, s * 0.022); g.fillCircle(w * 0.16, -bh * 0.3, s * 0.022);
      g.lineStyle(lw * 0.8, LINE, 1); g.beginPath(); g.arc(0, -bh * 0.27, s * 0.07, 0.4, Math.PI - 0.4); g.strokePath();
      g.fillStyle(0xFF8FB1, 0.5); g.fillEllipse(-w * 0.28, -bh * 0.22, s * 0.08, s * 0.045); g.fillEllipse(w * 0.28, -bh * 0.22, s * 0.08, s * 0.045);
    } else if (k === "rock"){
      // Batu karang abu-abu dengan rumput laut dan teritip.
      g.fillStyle(0x3FA35A, 1); g.lineStyle(lw, LINE, 1);
      for (const [x0, d] of [[-0.25, -1], [0.05, 1], [0.3, -1]]){
        g.beginPath(); g.moveTo(x0 * s, -h * 0.4);
        g.lineTo(x0 * s + d * s * 0.08, -h * 0.75); g.lineTo(x0 * s + s * 0.02, -h * 0.98); g.lineTo(x0 * s + s * 0.08, -h * 0.4);
        g.closePath(); g.fillPath(); g.strokePath();
      }
      const blobs = [[-0.22, -0.3, 0.3], [0.22, -0.32, 0.3], [0, -0.48, 0.32], [0, -0.2, 0.36]];
      g.fillStyle(LINE, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s + lw);
      g.fillStyle(0x9AA4B8, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s);
      g.fillStyle(0xC3CAD8, 1); g.fillEllipse(-s * 0.12, -h * 0.58, s * 0.26, h * 0.12);
      g.fillStyle(0xFFF4E0, 1); for (const [bx, by] of [[-0.3, -0.22], [0.26, -0.4], [0.1, -0.15]]) g.fillCircle(bx * s, by * h, s * 0.035);
    } else if (k === "bucket"){
      // Ember pasir biru dengan sekop.
      const tw = s * 0.8, bw = s * 0.6, bh = h * 0.72;
      g.lineStyle(lw, LINE, 1);
      g.beginPath(); g.arc(0, -bh, tw * 0.42, Math.PI, 0); g.strokePath();
      g.fillStyle(0xFFD23F, 1); g.fillRect(s * 0.18, -bh - h * 0.42, s * 0.06, h * 0.5); g.strokeRect(s * 0.18, -bh - h * 0.42, s * 0.06, h * 0.5);
      g.fillEllipse(s * 0.21, -bh - h * 0.42, s * 0.18, h * 0.16); g.strokeEllipse(s * 0.21, -bh - h * 0.42, s * 0.18, h * 0.16);
      const pts = [{ x: -tw / 2, y: -bh }, { x: tw / 2, y: -bh }, { x: bw / 2, y: 0 }, { x: -bw / 2, y: 0 }];
      g.fillStyle(0x4FC3F0, 1); g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.fillStyle(0x2FA8DE, 1); g.fillRect(-tw / 2 + lw, -bh, tw - lw * 2, h * 0.1);
      g.fillStyle(0xF6D58E, 1); g.fillEllipse(0, -bh, tw * 0.9, h * 0.12);
      g.fillStyle(LINE, 1); g.fillCircle(-s * 0.1, -bh * 0.55, s * 0.025); g.fillCircle(s * 0.1, -bh * 0.55, s * 0.025);
      g.fillStyle(0xffffff, 1); g.fillCircle(-s * 0.09, -bh * 0.57, s * 0.009); g.fillCircle(s * 0.11, -bh * 0.57, s * 0.009);
      g.lineStyle(lw * 0.8, LINE, 1); g.beginPath(); g.arc(0, -bh * 0.47, s * 0.07, 0.4, Math.PI - 0.4); g.strokePath();
      g.fillStyle(0xFF8FB1, 0.6); g.fillEllipse(-s * 0.2, -bh * 0.42, s * 0.08, s * 0.045); g.fillEllipse(s * 0.2, -bh * 0.42, s * 0.08, s * 0.045);
      g.fillStyle(0xffffff, 0.8); g.fillCircle(-s * 0.18, -bh * 0.18, s * 0.03); g.fillCircle(s * 0.14, -bh * 0.12, s * 0.025);
    } else if (k === "castle"){
      // Istana pasir dengan menara dan bendera.
      const w = s * 0.86, bh = h * 0.55;
      g.fillStyle(0xF6D58E, 1); g.lineStyle(lw, LINE, 1);
      g.fillRect(-w / 2, -bh, w, bh); g.strokeRect(-w / 2, -bh, w, bh);
      for (const tx of [-w * 0.38, w * 0.38]){
        g.fillRect(tx - w * 0.12, -bh - h * 0.18, w * 0.24, h * 0.18); g.strokeRect(tx - w * 0.12, -bh - h * 0.18, w * 0.24, h * 0.18);
      }
      g.fillRect(-w * 0.16, -bh - h * 0.34, w * 0.32, h * 0.34); g.strokeRect(-w * 0.16, -bh - h * 0.34, w * 0.32, h * 0.34);
      g.lineBetween(0, -bh - h * 0.34, 0, -h * 1.04);
      g.fillStyle(0xFF5C7A, 1); g.fillTriangle(0, -h * 1.04, s * 0.16, -h * 0.98, 0, -h * 0.92);
      g.fillStyle(0xC98A4B, 1); g.fillRoundedRect(-w * 0.1, -bh * 0.5, w * 0.2, bh * 0.5, { tl: s * 0.08, tr: s * 0.08, bl: 0, br: 0 });
      g.fillStyle(0xffffff, 0.7); g.fillCircle(-w * 0.3, -bh * 0.4, s * 0.025); g.fillCircle(w * 0.3, -bh * 0.6, s * 0.025);
      g.fillStyle(LINE, 1); g.fillCircle(-w * 0.38, -bh - h * 0.06, s * 0.02); g.fillCircle(w * 0.38, -bh - h * 0.06, s * 0.02);
    } else {
      // Pot bunga dengan tanaman lebat.
      const leaves = [[-0.25, -0.75, -30], [0.25, -0.75, 30], [0, -0.92, 0], [-0.12, -0.85, -12], [0.13, -0.86, 14]];
      for (const [lx, ly, a] of leaves){
        g.fillStyle(LINE, 1); g.fillEllipse(lx * s, ly * h, s * 0.26 + lw * 2, h * 0.36 + lw * 2);
        g.fillStyle(0x4FAE45, 1); g.fillEllipse(lx * s, ly * h, s * 0.26, h * 0.36);
        g.fillStyle(0x76CC5E, 1); g.fillEllipse(lx * s - s * 0.03, ly * h - h * 0.05, s * 0.1, h * 0.16);
      }
      const fl = [[-0.3, -0.98, 0xFF5A5A], [0.05, -1.08, 0xFFD23F], [0.32, -0.95, 0xA879F0]];
      for (const [fx, fy, col] of fl){
        g.fillStyle(col, 1); for (let p = 0; p < 5; p++){ const a = p * Math.PI * 0.4; g.fillCircle(fx * s + Math.cos(a) * s * 0.04, fy * h + Math.sin(a) * s * 0.04, s * 0.035); }
        g.fillStyle(0xFFF4E0, 1); g.fillCircle(fx * s, fy * h, s * 0.025);
      }
      g.fillStyle(0xE07A4F, 1); g.lineStyle(lw, LINE, 1);
      const pts = [{ x: -s * 0.38, y: -h * 0.55 }, { x: s * 0.38, y: -h * 0.55 }, { x: s * 0.28, y: 0 }, { x: -s * 0.28, y: 0 }];
      g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.fillStyle(0xC8643C, 1); g.fillRoundedRect(-s * 0.44, -h * 0.66, s * 0.88, h * 0.15, s * 0.03); g.strokeRoundedRect(-s * 0.44, -h * 0.66, s * 0.88, h * 0.15, s * 0.03);
      g.fillStyle(0xFFB08A, 1); g.fillCircle(-s * 0.14, -h * 0.3, s * 0.035); g.fillCircle(s * 0.14, -h * 0.3, s * 0.035); g.fillCircle(0, -h * 0.18, s * 0.035);
    }
  }

  drawEars(spot, key){
    const fur = FUR[key][0], s = this.s, g = spot.ears, lw = Math.max(2, s * 0.022);
    g.clear();
    for (const d of [-1, 1]){
      const x = d * s * 0.13;
      g.fillStyle(fur, 1); g.lineStyle(lw, LINE, 1);
      const pts = [{ x: x - s * 0.08, y: 0 }, { x: x + s * 0.08, y: 0 }, { x: x + d * s * 0.03, y: -s * 0.17 }];
      g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.fillStyle(0xFF8FB1, 1); g.fillTriangle(x - s * 0.04, -s * 0.01, x + s * 0.04, -s * 0.01, x + d * s * 0.02, -s * 0.11);
    }
    // Ubun-ubun kepala di antara telinga.
    g.fillStyle(fur, 1); g.fillEllipse(0, s * 0.02, s * 0.36, s * 0.1);
  }

  rustle(spot, amt = 1){
    const { U } = unit(this);
    this.tweens.killTweensOf(spot.c);
    spot.c.setAngle(0).setScale(1);
    this.tweens.add({ targets: spot.c, angle: { from: -6 * amt, to: 6 * amt }, duration: 70, yoyo: true, repeat: 2, onComplete: () => spot.c.setAngle(0) });
    this.tweens.add({ targets: spot.c, scaleX: 1 + 0.08 * amt, scaleY: 1 - 0.08 * amt, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    if (this.kind === "bush"){
      for (let i = 0; i < 4; i++){
        const l = this.add.ellipse(spot.c.x + (Math.random() - 0.5) * this.s * 0.8, spot.c.y - this.h * (0.4 + Math.random() * 0.4), U * 2.2, U * 1.1, 0x5DBB4A).setStrokeStyle(U * 0.25, LINE).setDepth(25).setAngle(Math.random() * 180);
        this.tweens.add({ targets: l, x: l.x + (Math.random() - 0.5) * U * 14, y: l.y + U * (6 + Math.random() * 8), angle: l.angle + 200, alpha: 0, duration: 900 + Math.random() * 400, ease: "Sine.easeIn", onComplete: () => l.destroy() });
      }
      sfx.whoosh();
    } else if (this.kind === "castle" || this.kind === "bucket"){
      // Butir pasir berhamburan.
      for (let i = 0; i < 5; i++){
        const b = this.add.circle(spot.c.x + (Math.random() - 0.5) * this.s * 0.6, spot.c.y - this.h * (0.5 + Math.random() * 0.3), U * (0.6 + Math.random() * 0.6), 0xE8C27A).setDepth(25);
        this.tweens.add({ targets: b, x: b.x + (Math.random() - 0.5) * U * 12, y: spot.c.y + U * 2, alpha: 0, duration: 600 + Math.random() * 300, ease: "Quad.easeIn", onComplete: () => b.destroy() });
      }
      sfx.whoosh();
    } else if (this.kind === "box" || this.kind === "rock") sfx.thud(0.6);
    else sfx.tap();
  }

  peek(spot, meow){
    if (!spot.cat || spot.found || spot.peeking) return;
    spot.peeking = true;
    if (meow) sfx.meow();
    this.tweens.add({ targets: spot.ears, y: spot.earUp, duration: 260, ease: "Back.easeOut", yoyo: true, hold: 900,
      onYoyo: () => this.tweens.add({ targets: spot.ears, angle: { from: -6, to: 6 }, duration: 160, yoyo: true, repeat: 1 }),
      onComplete: () => { spot.peeking = false; spot.ears.setAngle(0); } });
    this.tweens.add({ targets: spot.body, angle: { from: -2, to: 2 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => spot.body.setAngle(0) });
  }

  // ---------- ronde ----------
  catImg(key, x, y){
    const ch = this.s * 0.62;
    const img = fit(this.add.image(x, y, key), ch).setOrigin(0.5, 0.92).setDepth(30);
    img.key = key; img.bs = img.scale;
    return img;
  }

  startRound(){
    if (this.done) return;
    this.round++; this.roundMiss = 0; this.phase = "hide";
    const n = this.P.cats, { U } = unit(this);
    // Kucing berdiri berjajar dulu, supaya anak melihat siapa yang akan sembunyi.
    const xs = Array.from({ length: n }, (_, i) => n === 1 ? (this.lineX[0] + this.lineX[1]) / 2 : this.lineX[0] + (this.lineX[1] - this.lineX[0]) * i / (n - 1));
    if (this.cats.length !== n){
      this.cats.forEach(c => c.destroy());
      this.cats = xs.map((x, i) => {
        const c = this.catImg(CATS[(this.level + i) % CATS.length], x, this.lineY);
        c.setScale(0);
        this.tweens.add({ targets: c, scale: c.bs, duration: 380, delay: i * 140, ease: "Back.easeOut", onStart: () => sfx.pop(), onComplete: () => this.bob(c) });
        return c;
      });
    } else this.cats.forEach(c => { c.setTexture(c.key).setVisible(true); this.bob(c); });
    this.time.delayedCall(250, () => sfx.meow());
    const line = this.round === 1
      ? (this.firstTime ? "Ayo main petak umpet! Kucing sembunyi, kamu yang cari!" : pick(["Petak umpet lagi! Lihat ke mana kucingnya sembunyi!", "Kucing mau sembunyi. Lihat baik-baik!"]))
      : pick(["Sembunyi lagi! Lihat baik-baik!", "Ssst... kucingnya sembunyi lagi!", "Satu, dua, tiga... sembunyi!"]);
    speak(line);
    // Pilih tempat sembunyi secara acak, lalu tiap kucing melompat masuk.
    const free = Phaser.Utils.Array.Shuffle(this.spots.slice());
    this.cats.forEach((c, i) => this.time.delayedCall(1600 + i * 650, () => this.hideInto(c, free[i])));
    const after = 1600 + n * 650 + 700;
    this.time.delayedCall(after, () => this.P.swaps ? this.doSwaps(this.P.swaps, () => this.startFind()) : this.startFind());
  }

  bob(c){
    this.tweens.killTweensOf(c);
    c.setScale(c.bs).setAngle(0);
    c.bobT = this.tweens.add({ targets: c, scaleY: c.bs * 1.05, scaleX: c.bs * 0.97, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  hideInto(c, spot){
    if (this.done) return;
    this.tweens.killTweensOf(c);
    c.setScale(c.bs);
    const x0 = c.x, y0 = c.y, x1 = spot.c.x, y1 = spot.c.y - this.h * spot.top * 0.6, peakY = Math.min(y0, y1) - this.h * 0.9;
    // Ancang-ancang gepeng, lalu melompat melengkung dan menghilang ke dalam tempat sembunyi.
    this.tweens.chain({ targets: c, tweens: [
      { scaleX: c.bs * 1.15, scaleY: c.bs * 0.85, duration: 120, ease: "Quad.easeOut" },
      { scaleX: c.bs * 0.9, scaleY: c.bs * 1.1, duration: 80 },
      { t: 1, duration: 520, ease: "Sine.easeInOut",
        onStart: () => { c.t = 0; sfx.whoosh(); },
        onUpdate: () => { const t = c.t; c.x = x0 + (x1 - x0) * t; c.y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * peakY + t * t * y1; c.angle = (x1 > x0 ? 1 : -1) * 20 * Math.sin(t * Math.PI); },
        onComplete: () => {
          c.setVisible(false).setAngle(0);
          spot.cat = c; spot.found = false;
          this.drawEars(spot, c.key);
          this.rustle(spot, 1.2);
          this.time.delayedCall(250, () => this.peek(spot, false));
        } }
    ]});
    c.t = 0;
  }

  doSwaps(k, done){
    if (this.done) return;
    if (k <= 0) return done();
    if (k === this.P.swaps) speak(pick(["Awas, tempatnya bertukar! Ikuti dengan mata!", "Lihat, tempatnya berputar!"]));
    const [a, b] = Phaser.Utils.Array.Shuffle(this.spots.slice()).slice(0, 2);
    const ax = a.c.x, ay = a.c.y, bx = b.c.x, by = b.c.y, dur = this.P.speed, lift = this.h * 0.5;
    sfx.whoosh();
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: dur, ease: "Sine.easeInOut",
      onUpdate: () => {
        const t = o.t, arc = Math.sin(t * Math.PI) * lift;
        a.c.setPosition(ax + (bx - ax) * t, ay + (by - ay) * t - arc);
        b.c.setPosition(bx + (ax - bx) * t, by + (ay - by) * t + arc * 0.3);
        a.c.setAngle(Math.sin(t * Math.PI) * 8);
      },
      onComplete: () => {
        const H = unit(this).H;
        a.c.setAngle(0);
        [a, b].forEach(sp => { sp.c.setDepth(10 + sp.c.y / H * 5); dust(this, sp.c.x, sp.c.y, this.s * 0.8, 4); });
        sfx.land();
        this.time.delayedCall(180, () => this.doSwaps(k - 1, done));
      } });
  }

  startFind(){
    if (this.done) return;
    this.phase = "find"; this.idle.poke();
    this.talk(this.P.cats > 1 ? `Di mana ${["", "satu", "dua", "tiga"][this.P.cats]} kucingnya? Cari!` : "Di mana kucingnya? Ketuk!", { force: true });
    this.mars.lookAt(this.spots[0].c.x);
    if (this.firstTime && this.round === 1){
      const sp = this.spots.find(o => o.cat && !o.found);
      if (sp){ this.peek(sp, true); this.showHand(sp); }
    }
  }

  tapSpot(spot){
    if (this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.mars.lookAt(spot.c.x);
    if (this.phase !== "find"){ this.rustle(spot, 0.4); return; }
    if (spot.cat && !spot.found) return this.catFound(spot);
    if (spot.found){ this.rustle(spot, 0.5); sfx.giggle(); return; }
    this.wrong(spot);
  }

  catFound(spot){
    const { U } = unit(this);
    const c = spot.cat;
    spot.found = true;
    this.found++;
    this.tweens.killTweensOf(spot.ears); spot.ears.y = spot.earDown; spot.peeking = false;
    this.rustle(spot, 1.3);
    // "Ciluk... ba!": kucing melompat keluar dengan wajah senang.
    const yIn = spot.c.y - this.h * spot.top * 0.5, yOut = spot.c.y - this.h * spot.top * 0.92;
    c.setTexture(c.key + "Happy").setVisible(true).setPosition(spot.c.x, yIn).setScale(c.bs * 0.4).setDepth(spot.c.depth + 0.5);
    this.tweens.add({ targets: c, y: yOut - this.h * 0.35, scaleX: c.bs * 1.1, scaleY: c.bs * 1.15, duration: 260, ease: "Quad.easeOut" });
    this.tweens.add({ targets: c, y: yOut, scaleX: c.bs, scaleY: c.bs, duration: 260, delay: 260, ease: "Bounce.easeOut",
      onComplete: () => { if (c.active) this.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 380, yoyo: true, repeat: -1, ease: "Sine.easeInOut" }); } });
    sfx.pop(); this.time.delayedCall(120, () => sfx.meow());
    speak(pick(["Ciluk... ba!", "Ketemu!", "Ini dia!", "Ciluk ba! Hihi!"]), { interrupt: true });
    burst(this, spot.c.x, yOut - this.h * 0.4, U, COLOR.kuning, 10);
    for (let i = 0; i < 3; i++){
      const hrt = this.add.star(spot.c.x + (i - 1) * U * 4, yOut - this.h * 0.5, 5, U * 0.9, U * 2, 0xFF8FB1).setDepth(40);
      this.tweens.add({ targets: hrt, y: hrt.y - U * 12, alpha: 0, angle: 120, duration: 900, delay: i * 90, onComplete: () => hrt.destroy() });
    }
    popNumber(this, spot.c.x, yOut - this.h * 0.9, this.found, U);
    this.dots.fill(this.found - 1, c.key + "Happy");
    if (!this.mars.jumping) this.mars.react("happy");
    // Semua kucing ronde ini ketemu?
    if (this.spots.filter(o => o.cat && !o.found).length === 0){
      this.phase = "party";
      this.time.delayedCall(1100, () => this.endOfRound());
    }
  }

  wrong(spot){
    this.mistakes++; this.roundMiss++;
    this.rustle(spot, 1);
    sfx.boing();
    // Kejutan lucu dari tempat yang kosong: kupu-kupu terbang keluar.
    this.flutter(spot.c.x, spot.c.y - this.h * spot.top * 0.6, true);
    this.talk(pick(["Kosong! Coba yang lain!", "Bukan di situ... cari lagi!", "Ups, cuma kupu-kupu!"]));
    if (!this.mars.jumping) this.mars.react("no");
    // Setelah dua kali salah, kucing yang asli mengintip dan mengeong sebagai bantuan.
    if (this.roundMiss >= 2){
      const hid = this.spots.filter(o => o.cat && !o.found);
      if (hid.length) this.time.delayedCall(700, () => this.peek(hid[0], true));
    }
  }

  flutter(x, y, big){
    const { W, U } = unit(this);
    if (!this.textures.exists("butterfly")) return;
    const b = fit(this.add.image(x, y, "butterfly"), U * (big ? 9 : 6)).setDepth(big ? 45 : 7);
    this.tweens.add({ targets: b, scaleX: b.scaleX * 0.4, duration: 110, yoyo: true, repeat: -1 });
    const tx = big ? x + (Math.random() < 0.5 ? -1 : 1) * W * 0.3 : Math.random() * W;
    this.tweens.add({ targets: b, x: tx, duration: big ? 1800 : 6000, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: b, y: -U * 10, duration: big ? 1800 : 6000, ease: big ? "Quad.easeIn" : "Linear", onComplete: () => b.destroy() });
  }

  endOfRound(){
    if (this.done) return;
    const { U } = unit(this);
    // Kucing yang ketemu menari, lalu berlari kembali ke barisan.
    this.cats.forEach((c, i) => {
      this.tweens.killTweensOf(c);
      c.setAngle(0).setScale(c.bs).setDepth(30);
      this.tweens.add({ targets: c, y: c.y - U * 6, duration: 200, yoyo: true, repeat: 1, delay: i * 120, ease: "Quad.easeOut" });
    });
    this.spots.forEach(o => { o.cat = null; o.found = false; });
    sfx.star();
    if (this.round >= this.P.rounds) return this.time.delayedCall(700, () => this.finish());
    this.time.delayedCall(800, () => {
      const n = this.cats.length;
      this.cats.forEach((c, i) => {
        const x = n === 1 ? (this.lineX[0] + this.lineX[1]) / 2 : this.lineX[0] + (this.lineX[1] - this.lineX[0]) * i / (n - 1);
        this.tweens.add({ targets: c, x, y: this.lineY, duration: 500, ease: "Quad.easeInOut", onComplete: () => c.setTexture(c.key) });
      });
      this.time.delayedCall(650, () => this.startRound());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true; this.phase = "done";
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const { U } = unit(this);
    speak(pick(["Semua kucing ketemu! Kamu pandai mencari!", "Hore! Petak umpetnya kamu menang!"]));
    this.mars.jump(this.mh * 0.3, { face: "happy", back: false });
    this.cats.forEach((c, i) => this.tweens.add({ targets: c, y: c.y - U * 8, angle: 360, duration: 600, delay: i * 150, yoyo: true, ease: "Quad.easeOut" }));
    const per = this.mistakes / this.total;
    const stars = per <= 0.34 ? 3 : per <= 1 ? 2 : 1;
    endRound(this, "umpet", stars, per <= 0.5 ? "win" : "ok", { count: this.found }, 2600);
  }

  showHand(sp){
    const U = unit(this).U;
    if (this.hand) this.hand.destroy();
    this.hand = hintHand(this, U).setDepth(60).setPosition(sp.c.x + U * 2, sp.c.y - this.h * 0.4);
  }

  hint(){
    if (this.done || this.phase !== "find") return;
    const sp = this.spots.find(o => o.cat && !o.found); if (!sp) return;
    this.peek(sp, true);
    this.talk(pick(["Dengar... meong! Di mana ya?", "Lihat, ada telinga yang mengintip!"]), { force: true });
    if (this.mistakes > 0 || this.round > 1) this.showHand(sp);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "umpet" }); }

  ujiStatus(){ return `umpet t${this.tier} L${this.level} ${this.kind} ronde=${this.round}/${this.P.rounds} ketemu=${this.found}/${this.total} salah=${this.mistakes} fase=${this.phase}`; }
  ujiBot(){
    if (this.done || this.phase !== "find") return;
    const empty = this.spots.filter(o => !o.cat);
    if (empty.length && Math.random() < 0.2) return this.tapSpot(empty[0]);
    const sp = this.spots.find(o => o.cat && !o.found);
    if (sp) this.tapSpot(sp);
  }
}
