// Misi Lari Super Mars: Mars berlari sendiri di jalan Kota Jeruk menuju garis finis tempat Super L menunggu.
// Ketuk layar untuk melompat. Lompati kerucut, genangan air, tumpukan kotak dan bola yang menggelinding.
// Mulai tingkat 4 ada menara kotak tinggi: ketuk lagi di udara untuk lompat dua kali.
// Tidak ada kalah: Mars yang tersandung hanya terguling lucu lalu lari lagi; bintang dihitung dari tabrakan.
// Pertama kali main, waktu melambat di depan rintangan dan tangan menunjukkan kapan mengetuk.
import { inBeach } from "../core/world.js";
import { loadBeachThen } from "../core/beachart.js";
import { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text, hudY } from "../core/ui.js";
import { sfx, retro, retroReady, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, buddyType, heroName, heroShort, heroFaceKey } from "../core/hero.js";
import { rig, wipeIn, goTo, ring, dust, popNumber, dizzy, sweat } from "../core/anim.js";
import { homeButton, talker, endRound } from "../core/round.js";

// len: lama lari (detik). speed: U per detik. gap: jeda antar-rintangan (detik). kinds: rintangan yang muncul.
// double: boleh lompat dua kali. combo: kadang dua rintangan berdekatan. jeruk: deret jeruk di jalur lompatan.
export const TIERS = [
  { len: 20, speed: 32, gap: [2.6, 3.4], kinds: ["cone"], coach: true },
  { len: 24, speed: 36, gap: [2.2, 3.0], kinds: ["cone", "puddle"] },
  { len: 28, speed: 40, gap: [1.9, 2.6], kinds: ["cone", "puddle", "crate"] },
  { len: 30, speed: 44, gap: [1.7, 2.4], kinds: ["cone", "puddle", "crate", "ball", "tower"], double: true },
  { len: 34, speed: 50, gap: [1.45, 2.1], kinds: ["cone", "puddle", "crate", "ball", "tower"], double: true, combo: true }
];
// Level genap: sedikit lebih cepat, lebih panjang, rintangan lebih rapat.
const STEP = P => ({ ...P, len: P.len + 4, speed: P.speed * 1.08, gap: [P.gap[0] * 0.93, P.gap[1] * 0.93] });

// Fisika lompat dalam satuan tinggi Mars (mh). Puncak lompat biasa 1,4 mh (sekitar 1 detik di udara); lompat kedua menambah sekitar 1,15 mh.
const G = 10, V0 = 5.3, V2 = 4.8;
// Ukuran rintangan (lebar, tinggi) dalam mh.
const SIZE = { cone: [0.36, 0.42], puddle: [0.75, 0.06], crate: [0.48, 0.8], ball: [0.42, 0.42], tower: [0.5, 1.6] };
const CRATES = ["crateBlue", "crateGreen", "cratePink", "crateYellow"];

// Susun lintasan: daftar rintangan dengan jarak (detik dari mulai). Dipisah supaya bisa diuji tanpa layar.
export function makeCourse(P, rnd = Math.random){
  const out = [];
  let t = 2.2;
  const kinds = P.kinds;
  while (t < P.len - 2.5){
    // Rintangan berat lebih jarang supaya tetap menyenangkan.
    let k = kinds[Math.floor(rnd() * kinds.length)];
    if (k === "tower" && (out.length && out[out.length - 1].kind === "tower")) k = "cone";
    if (k === "ball") t += 0.5; // bola datang lebih cepat; beri ruang
    out.push({ kind: k, t });
    if (P.combo && rnd() < 0.3 && k !== "tower" && k !== "ball"){
      t += 1.25; out.push({ kind: rnd() < 0.5 ? "cone" : "puddle", t });
    }
    t += P.gap[0] + rnd() * (P.gap[1] - P.gap[0]);
  }
  return out;
}

export class Lari extends Phaser.Scene {
  constructor(){ super("lari"); }

  // Pantai Ceria: laut berombak di belakang, pondok pantai dan istana pasir, pohon kelapa, jalan papan kayu di atas pasir.
  beachWorld(W, H, U, gy, mh){
    const sea = this.add.graphics();
    const sy = gy - U * 20;
    sea.fillStyle(0x4FC3F0, 1); sea.fillRect(0, sy, W, gy - sy);
    sea.fillStyle(0x2FA8DE, 1); sea.fillRect(0, sy + U * 8, W, gy - sy - U * 8);
    // Buih ombak bergeser pelan (selebar layar ditambah satu jarak buih, lalu diulang).
    const foam = this.add.graphics();
    foam.fillStyle(0xffffff, 0.75);
    for (let x = 0; x < W + U * 18; x += U * 9) foam.fillEllipse(x, sy + U, U * 7, U * 1.6);
    for (let x = U * 4; x < W + U * 18; x += U * 9) foam.fillEllipse(x, sy + U * 9, U * 6, U * 1.3);
    this.layers.push({ obj: foam, speed: 0.08, wrap: U * 9 });
    this.tweens.add({ targets: sea, y: U * 0.6, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const town = this.add.graphics();
    const roofs = [0xFF5C7A, 0x4FC3F0, 0xFFD23F, 0x6CCB5F, 0xA879F0];
    for (let i = 0, x = U * 2; x < W * 2 + U * 40; i++){
      town.lineStyle(U * 0.5, COLOR.garis, 0.7);
      if (i % 3 === 2){
        // Istana pasir dengan bendera.
        const cw = U * 14, ch = U * 10;
        town.fillStyle(0xF6D58E, 1);
        town.fillRect(x, gy - ch, cw, ch); town.strokeRect(x, gy - ch, cw, ch);
        town.fillRect(x + cw * 0.3, gy - ch - U * 6, cw * 0.4, U * 6); town.strokeRect(x + cw * 0.3, gy - ch - U * 6, cw * 0.4, U * 6);
        town.fillStyle(0xC98A4B, 1); town.fillRoundedRect(x + cw * 0.4, gy - U * 5, cw * 0.2, U * 5, { tl: U * 1.4, tr: U * 1.4, bl: 0, br: 0 });
        town.lineStyle(U * 0.4, COLOR.garis, 1); town.lineBetween(x + cw / 2, gy - ch - U * 6, x + cw / 2, gy - ch - U * 11);
        town.fillStyle(0xFF5C7A, 1); town.fillTriangle(x + cw / 2, gy - ch - U * 11, x + cw / 2 + U * 4, gy - ch - U * 9.5, x + cw / 2, gy - ch - U * 8);
        x += cw + U * 6;
      } else {
        // Pondok pantai berwarna dengan atap belang.
        const bw = U * (12 + (i * 5) % 5), bh = U * (10 + (i * 7) % 6), rc = roofs[i % roofs.length];
        town.fillStyle(0xFFF4E0, 1); town.fillRect(x, gy - bh, bw, bh); town.strokeRect(x, gy - bh, bw, bh);
        town.fillStyle(rc, 1);
        town.fillTriangle(x - U * 2, gy - bh, x + bw + U * 2, gy - bh, x + bw / 2, gy - bh - U * 8);
        town.strokeTriangle(x - U * 2, gy - bh, x + bw + U * 2, gy - bh, x + bw / 2, gy - bh - U * 8);
        town.fillStyle(0xffffff, 0.8); town.fillTriangle(x + bw * 0.3, gy - bh, x + bw * 0.5, gy - bh, x + bw / 2, gy - bh - U * 8);
        town.fillStyle(0x8ED8FF, 1); town.fillRoundedRect(x + bw * 0.2, gy - bh * 0.75, bw * 0.25, bh * 0.3, U);
        town.fillStyle(0xC98A4B, 1); town.fillRoundedRect(x + bw * 0.58, gy - bh * 0.6, bw * 0.24, bh * 0.6, U);
        x += bw + U * 8;
      }
    }
    this.layers.push({ obj: town, speed: 0.3, wrap: W });
    this.trees = [];
    const key = this.textures.exists("palm") ? "palm" : "tree";
    for (let i = 0; i < 4; i++){
      const t = fit(this.add.image(i * W * 0.36 + U * 10, gy + U * 0.5, key), mh * (key === "palm" ? 1.7 : 1.25)).setOrigin(0.5, 1).setDepth(3);
      this.trees.push(t);
    }
    // Jalan papan kayu di atas pasir; celah papan ikut bergerak.
    const road = this.add.graphics().setDepth(4);
    road.fillStyle(0xFFE6A8, 1); road.fillRect(0, gy, W, H - gy);
    road.fillStyle(0xD9A066, 1); road.fillRect(0, gy + U * 2, W, U * 14);
    road.lineStyle(U * 0.5, COLOR.garis, 0.8); road.lineBetween(0, gy + U * 2, W, gy + U * 2); road.lineBetween(0, gy + U * 16, W, gy + U * 16);
    road.fillStyle(0xF2D49B, 1);
    for (let i = 0; i < 18; i++) road.fillEllipse((i * 53 % 100) / 100 * W, gy + U * 20 + (i * 37 % 10) * U, U * 3, U * 1.2);
    this.dash = this.add.graphics().setDepth(5);
    this.dashP = U * 8;
    this.dash.fillStyle(0x9C6B3C, 0.9);
    for (let x = 0; x < W + this.dashP * 2; x += this.dashP) this.dash.fillRect(x, gy + U * 2.5, U * 0.7, U * 13);
  }

  create(){
    if (inBeach(this.game) && loadBeachThen(this, "beach", this.sys.settings.data)) return;
    this.botOn = false;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "lari", TIERS, STEP);
    this.firstTime = d.wins.lari === 0;
    this.done = false; this.running = false; this.hand = null;
    this.hits = 0; this.got = 0; this.jumps = 0; this.dist = 0; this.slow = 1; this.slowWant = 1;
    this.coachLeft = this.firstTime || this.P.coach ? 2 : 0;
    this.things = []; this.fruits = [];
    this.talk = talker(this, 4000);
    wipeIn(this);

    // ---------- dunia ----------
    sky(this, 0x7CCBFF, 0xFFE9C4);
    this.ground = landscape ? H * 0.82 : H * 0.7;
    const gy = this.ground;
    const mh = landscape ? H * 0.19 : Math.min(H * 0.105, W * 0.2);
    this.mh = mh;
    this.mx = landscape ? W * 0.2 : W * 0.24;
    this.sp = this.P.speed * U;
    this.layers = [];
    const sun = fit(this.add.image(W * 0.82, U * 22, "sun"), U * 16);
    this.tweens.add({ targets: sun, angle: 360, duration: 30000, repeat: -1 });
    this.clouds = [];
    for (let i = 0; i < 4; i++){
      const c = fit(this.add.image(Math.random() * W, U * (14 + Math.random() * 30), "cloud"), U * (8 + Math.random() * 8)).setAlpha(0.85);
      c.speed = 0.05 + Math.random() * 0.06; this.clouds.push(c);
    }
    this.beach = inBeach(this.game);
    if (this.beach) this.beachWorld(W, H, U, gy, mh); else {
    const hills = this.add.graphics();
    hills.fillStyle(0x9ED98C, 1);
    for (let i = 0; i < 8; i++) hills.fillEllipse(i * W * 0.4, gy - U * 2, W * 0.5, U * 34);
    this.layers.push({ obj: hills, speed: 0.12, wrap: W * 0.4 });
    const town = this.add.graphics();
    const cols = [0xFFB347, 0xFF8FB1, 0x8ED8FF, 0xFFD23F, 0xA6E38F];
    for (let i = 0, x = 0; x < W * 2 + U * 40; i++){
      const bw = U * (10 + (i * 7) % 9), bh = U * (14 + (i * 13) % 20);
      town.fillStyle(cols[i % cols.length], 1); town.fillRoundedRect(x, gy - bh, bw, bh + U * 2, U * 2);
      town.lineStyle(U * 0.5, COLOR.garis, 0.5); town.strokeRoundedRect(x, gy - bh, bw, bh + U * 2, U * 2);
      town.fillStyle(0xffffff, 0.75);
      for (let r = 0; r < Math.floor(bh / (U * 7)) - 1; r++) town.fillRoundedRect(x + bw * 0.25, gy - bh + U * 3 + r * U * 7, bw * 0.5, U * 3, U);
      x += bw + U * 3;
    }
    this.layers.push({ obj: town, speed: 0.3, wrap: W });
    // Pohon jeruk di pinggir jalan, bergerak bersama jalan.
    this.trees = [];
    for (let i = 0; i < 4; i++){
      const t = fit(this.add.image(i * W * 0.36 + U * 10, gy + U * 0.5, "tree"), mh * 1.25).setOrigin(0.5, 1).setDepth(3);
      this.trees.push(t);
    }
    // Jalan: trotoar, aspal, garis putus-putus yang ikut bergerak.
    const road = this.add.graphics().setDepth(4);
    road.fillStyle(0xF4D7A8, 1); road.fillRect(0, gy, W, U * 4);
    road.lineStyle(U * 0.5, COLOR.garis, 0.8); road.lineBetween(0, gy, W, gy);
    road.fillStyle(0x7D8597, 1); road.fillRect(0, gy + U * 4, W, H - gy);
    road.fillStyle(0x6CCB5F, 1); road.fillRect(0, Math.max(gy + U * 22, H - U * 10), W, H);
    this.dash = this.add.graphics().setDepth(5);
    this.dashP = U * 14;
    this.dash.fillStyle(0xffffff, 0.9);
    for (let x = 0; x < W + this.dashP * 2; x += this.dashP) this.dash.fillRoundedRect(x, gy + U * 11, U * 7, U * 1.6, U * 0.8);
    }

    // ---------- tokoh ----------
    // Tokoh utama: jagoan pilihan anak di Home (Super Mars atau Super L). Temannya menyemangati dari garis mulai dan finis.
    this.heroN = heroName(this); this.heroS = heroShort(this);
    this.mars = rig(this, heroType(this), this.mx, gy, mh, "happy").setDepth(20);
    this.heroLimbs = !!this.mars.parts.armL;
    this.mars.fidget = false; this.mars.wag = 2.6;
    this.my = gy; this.vy = 0; this.air = false; this.jumpsLeft = 0; this.bufferUntil = 0; this.hurtUntil = 0; this.stepT = 0;
    this.shadow = this.add.ellipse(this.mx, gy + U * 0.5, mh * 0.5, U * 2, 0x000000, 0.18).setDepth(6);

    // ---------- lintasan ----------
    this.course = makeCourse(this.P);
    this.next = 0;
    this.finishX = this.P.len * this.sp;
    this.finishMade = false;

    // ---------- HUD: garis jarak, jeruk ----------
    homeButton(this, () => this.leave());
    const bx0 = U * 22, bx1 = W - U * 30, by = hudY(U);
    this.bar = { x0: bx0, x1: bx1, y: by };
    const bar = this.add.graphics().setDepth(60);
    bar.fillStyle(0xffffff, 0.85); bar.fillRoundedRect(bx0 - U, by - U * 2, bx1 - bx0 + U * 2, U * 4, U * 2);
    bar.lineStyle(U * 0.5, COLOR.garis, 1); bar.strokeRoundedRect(bx0 - U, by - U * 2, bx1 - bx0 + U * 2, U * 4, U * 2);
    this.barFill = this.add.graphics().setDepth(61);
    this.flagIcon(bx1 + U * 2, by, U * 5).setDepth(62);
    this.head = fit(this.add.image(bx0, by, heroFaceKey(this)), U * 8).setDepth(63);
    this.fruitIcon = fit(this.add.image(W - U * 18, by, "fruit_jeruk"), U * 8).setDepth(60);
    this.fruitText = text(this, W - U * 8, by, "0", U * 6, "#FF8A1F").setDepth(60);

    // ---------- kendali ----------
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.press(); });
    this.input.keyboard && this.input.keyboard.on("keydown-SPACE", () => this.press());

    // Super L memberi aba-aba.
    this.kid = rig(this, buddyType(this), this.mx + mh * 0.9, gy, mh * 0.8).setDepth(19);
    this.time.delayedCall(450, () => this.countdown());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  flagIcon(x, y, s){
    const g = this.add.container(x, y);
    const f = this.add.graphics();
    const U = s / 5;
    f.lineStyle(U * 0.6, COLOR.garis, 1); f.lineBetween(-s * 0.4, s * 0.6, -s * 0.4, -s * 0.7);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++){ f.fillStyle((r + c) % 2 ? 0x2B2350 : 0xffffff, 1); f.fillRect(-s * 0.4 + c * s * 0.25, -s * 0.7 + r * s * 0.22, s * 0.25, s * 0.22); }
    f.strokeRect(-s * 0.4, -s * 0.7, s, s * 0.66);
    g.add(f); return g;
  }

  countdown(){
    const { W, H, U } = unit(this);
    this.talk(this.firstTime ? `${this.heroN} mau lari ke garis finis! Ketuk layar untuk melompat!` : pick(["Siap lari? Ketuk untuk melompat!", "Ayo lari secepat kilat!"]), { force: true });
    const say = (n, i) => this.time.delayedCall(1400 + i * 800, () => {
      const t = text(this, W / 2, H * 0.4, n, U * (n.length > 1 ? 16 : 22), "#FFD23F").setDepth(80).setScale(0.3);
      this.tweens.add({ targets: t, scale: 1, duration: 260, ease: "Back.easeOut" });
      this.tweens.add({ targets: t, alpha: 0, scale: 1.4, delay: 520, duration: 220, onComplete: () => t.destroy() });
      if (n.length > 1){ retro("mulai", { fallback: () => sfx.whistle() }); this.go(); } else retro("hitung", { fallback: () => sfx.count(4 - Number(n)) });
    });
    ["3", "2", "1", "Lari!"].forEach(say);
    // Super L melambai, melompat gembira, lalu pasang kuda-kuda siap lari.
    const k = this.kid;
    k.setFace("happy"); k.poseFor("wave", 1300);
    this.time.delayedCall(1300, () => k.react("happy"));
    this.time.delayedCall(2600, () => { k.setFace("happy"); k.setPose("ready", 1); if (this.heroLimbs) this.mars.setPose("ready", 1); });
  }

  go(){
    this.running = true;
    this.mars.setFace("happy");
    // Super L melesat duluan ke garis finis (kaki berlari, jubah berkibar, debu di belakang), lalu menunggu di sana.
    const k = this.kid, { W } = unit(this);
    k.setPose("run", 1); k.runRate = 3.6; k.setFace("happy");
    this.tweens.add({ targets: k, x: W + this.mh * 1.5, duration: 1300, ease: "Quad.easeIn", onComplete: () => { k.setVisible(false); k.setPose("idle", 0); } });
  }

  press(){
    if (!this.running || this.done) return;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.slowWant < 1){ this.slowWant = 1; this.slow = 1; this.coached = true; }
    if (!this.air){ this.jump(V0); return; }
    if (this.P.double && this.jumpsLeft > 0){ this.jumpsLeft--; this.jump(V2, true); return; }
    // Ketukan sedikit sebelum mendarat diingat, supaya lompat langsung saat kaki menyentuh jalan.
    this.bufferUntil = this.time.now + 140;
  }

  jump(v, second){
    const U = unit(this).U;
    this.air = true; this.vy = -v * this.mh; this.jumps++;
    if (!second) this.jumpsLeft = this.P.double ? 1 : 0;
    if (second) retro("lompat2", { fallback: () => sfx.boing() });
    else retro("lompat", { rate: 0.96 + Math.random() * 0.08, fallback: () => sfx.swoosh() });
    dust(this, this.mars.x, this.my, this.mh, second ? 0 : 5);
    if (second){
      // Lompat kedua: Mars berputar satu kali dan meninggalkan cincin bintang.
      ring(this, this.mars.x, this.mars.y - this.mh * 0.4, U, COLOR.kuning, 4);
      this.spin(0, 360, 420);
    }
    const s = this.mars.base;
    this.tweens.killTweensOf(this.mars);
    this.tweens.add({ targets: this.mars, scaleX: s * 0.88, scaleY: s * 1.14, duration: 120, yoyo: true, onComplete: () => this.mars.setScale(s) });
  }

  // Putaran Mars (lompat kedua atau terguling); selama berputar, kemiringan lari tidak ditimpa.
  spin(from, to, ms){
    this.spinning = true;
    this.tweens.killTweensOf(this.mars.extra);
    this.mars.extra.lean = from;
    this.tweens.add({ targets: this.mars.extra, lean: to, duration: ms, ease: to ? "Quad.easeOut" : "Back.easeOut", onComplete: () => { this.spinning = false; this.mars.extra.lean = 0; } });
  }

  land(){
    this.air = false; this.vy = 0; this.my = this.ground;
    retro("mendarat", { vol: 0.8, fallback: () => sfx.land() }); dust(this, this.mars.x, this.ground, this.mh * 1.3, 7);
    // Mendarat empuk: gepeng, lalu memantul sedikit memanjang sebelum kembali normal.
    const s = this.mars.base;
    this.tweens.killTweensOf(this.mars);
    this.tweens.chain({ targets: this.mars, tweens: [
      { scaleX: s * 1.24, scaleY: s * 0.76, duration: 70, ease: "Quad.easeOut" },
      { scaleX: s * 0.94, scaleY: s * 1.07, duration: 90, ease: "Quad.easeInOut" },
      { scaleX: s, scaleY: s, duration: 90, ease: "Back.easeOut" }
    ]});
    if (this.bufferUntil > this.time.now){ this.bufferUntil = 0; this.jump(V0); }
  }

  // ---------- rintangan ----------
  spawn(item){
    const { U } = unit(this), mh = this.mh, gy = this.ground;
    const [wf, hf] = SIZE[item.kind];
    const w = wf * mh, h = hf * mh;
    const c = this.add.container(0, gy).setDepth(item.kind === "puddle" ? 7 : 12);
    const o = { kind: item.kind, x: item.t * this.sp + this.mx, w, h, c, state: "live", roll: 0, parts: [] };
    const lw = Math.max(2, U * 0.5);
    if (item.kind === "cone"){
      const g = this.add.graphics();
      g.fillStyle(0xFF8A1F, 1); g.fillTriangle(-w * 0.38, 0, w * 0.38, 0, 0, -h);
      g.fillStyle(0xffffff, 1); g.fillTriangle(-w * 0.21, -h * 0.45, w * 0.21, -h * 0.45, 0, -h * 0.98);
      g.fillStyle(0xFF8A1F, 1); g.fillTriangle(-w * 0.13, -h * 0.66, w * 0.13, -h * 0.66, 0, -h);
      g.lineStyle(lw, COLOR.garis, 1); g.strokeTriangle(-w * 0.38, 0, w * 0.38, 0, 0, -h);
      g.fillStyle(0xE0610A, 1); g.fillRoundedRect(-w / 2, -h * 0.1, w, h * 0.12, h * 0.04); g.strokeRoundedRect(-w / 2, -h * 0.1, w, h * 0.12, h * 0.04);
      // Wajah kecil yang kaget saat Mars datang.
      const eyes = this.add.graphics(); eyes.fillStyle(COLOR.garis, 1); eyes.fillCircle(-w * 0.09, -h * 0.3, lw * 0.9); eyes.fillCircle(w * 0.09, -h * 0.3, lw * 0.9);
      c.add([g, eyes]); o.parts.push(eyes);
    } else if (item.kind === "puddle"){
      const g = this.add.graphics();
      g.fillStyle(0x4FB3F0, 1); g.fillEllipse(w / 2 - w / 2, U * 1.2, w, U * 4.2);
      g.fillStyle(0xA8E2FF, 1); g.fillEllipse(-w * 0.12, U * 0.7, w * 0.45, U * 1.4);
      g.lineStyle(lw, COLOR.garis, 0.7); g.strokeEllipse(0, U * 1.2, w, U * 4.2);
      const rip = this.add.ellipse(w * 0.15, U * 1.3, w * 0.3, U * 1.2).setStrokeStyle(lw * 0.6, 0xffffff, 0.9);
      this.tweens.add({ targets: rip, scale: 1.8, alpha: 0, duration: 1100, repeat: -1 });
      c.add([g, rip]);
    } else if (item.kind === "crate" || item.kind === "tower"){
      const n = item.kind === "crate" ? 2 : 3, sz = h / n;
      for (let i = 0; i < n; i++){
        const key = CRATES[(i + Math.floor(item.t)) % CRATES.length];
        const im = this.add.image(0, -sz * (i + 0.5), key);
        im.setScale(sz / (im.width * 100 / 110));
        c.add(im); o.parts.push(im);
      }
      const eyes = this.add.image(0, -sz * (n - 0.5), "crateEyes"); eyes.setScale(sz * 0.72 / eyes.width);
      c.add(eyes); o.eyes = eyes;
      this.tweens.add({ targets: c, scaleY: 1.03, scaleX: 0.98, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    } else if (item.kind === "ball"){
      const b = fit(this.add.image(0, -h / 2, "ball"), h);
      c.add(b); o.ball = b;
    }
    // Tanda seru kecil di atas rintangan untuk pemain kecil (tingkat 1 dan 2).
    if (this.tier <= 2 && item.kind !== "puddle"){
      const bang = text(this, 0, -h - U * 6, "!", U * 6, "#FF5A5A").setAlpha(0);
      c.add(bang); o.bang = bang;
    }
    // Jeruk di jalur lompatan: lompat tepat waktu = jeruk terambil.
    const peak = item.kind === "tower" ? 2.2 : 1.25;
    const n = item.kind === "tower" ? 1 : 3;
    for (let i = 0; i < n; i++){
      const f = (i - (n - 1) / 2) * 0.55 * mh;
      const fy = gy - mh * (peak - Math.abs(f) / mh * 0.6) - mh * 0.15;
      this.addFruit(o.x + f, fy, item.kind === "tower");
    }
    this.things.push(o);
    return o;
  }

  addFruit(x, y, gold){
    const U = unit(this).U;
    const img = fit(this.add.image(0, y, gold ? "iconStar" : "fruit_jeruk"), U * (gold ? 9 : 7)).setDepth(15);
    this.tweens.add({ targets: img, y: y - U * 1.2, duration: 500 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.fruits.push({ x, img, gold, state: "live" });
  }

  makeFinish(){
    const { U } = unit(this), gy = this.ground, mh = this.mh;
    this.finishMade = true;
    const c = this.add.container(0, gy).setDepth(11);
    const g = this.add.graphics();
    const hgt = mh * 1.9, half = mh * 0.75;
    g.fillStyle(0xffffff, 1); g.fillRect(-half - U, -hgt, U * 2, hgt); g.fillRect(half - U, -hgt, U * 2, hgt);
    g.lineStyle(U * 0.5, COLOR.garis, 1); g.strokeRect(-half - U, -hgt, U * 2, hgt); g.strokeRect(half - U, -hgt, U * 2, hgt);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++){ g.fillStyle((r + k) % 2 ? 0x2B2350 : 0xffffff, 1); g.fillRect(-half - U + k * (half * 2 + U * 2) / 10, -hgt - U * 8 + r * U * 4, (half * 2 + U * 2) / 10, U * 4); }
    g.strokeRect(-half - U, -hgt - U * 8, half * 2 + U * 2, U * 8);
    // Pita finis yang putus saat Mars lewat.
    const tape = this.add.rectangle(0, -mh * 0.55, half * 2, U * 1.4, 0xFF5A5A).setStrokeStyle(U * 0.3, COLOR.garis);
    c.add([g, tape]);
    this.finish = { c, tape, x: this.finishX + this.mx };
    this.kid.setVisible(true).setPosition(0, gy).setDepth(13);
    this.kid.extra.lean = 0; this.kid.setPose("idle", 0); this.kidCalled = false;
  }

  update(time, delta){
    const dtReal = Math.min(delta, 50) / 1000;
    const { W, U } = unit(this);
    this.slow += (this.slowWant - this.slow) * Math.min(1, dtReal * (this.slowWant < 1 ? 6 : 3));
    const dt = dtReal * this.slow;
    const hurt = this.hurtUntil > time;
    const v = this.running ? this.sp * (hurt ? 0.55 : 1) : 0;
    this.dist += v * dt;
    for (const l of this.layers){ l.obj.x -= v * l.speed * dt; if (l.obj.x < -l.wrap) l.obj.x += l.wrap; }
    for (const c of this.clouds){ c.x -= (v * c.speed + U * 2) * dt; if (c.x < -U * 20){ c.x = W + U * 20; } }
    for (const t of this.trees){ t.x -= v * 0.85 * dt; if (t.x < -U * 20) t.x += W * 1.44; }
    this.dash.x -= v * dt; if (this.dash.x < -this.dashP) this.dash.x += this.dashP;

    // Munculkan rintangan yang sudah dekat layar.
    while (this.next < this.course.length && this.course[this.next].t * this.sp + this.mx - this.dist < W + U * 30) this.spawn(this.course[this.next++]);
    if (!this.finishMade && this.finishX + this.mx - this.dist < W + U * 40) this.makeFinish();

    // Mars: lari (memantul kecil tiap langkah) atau melayang.
    if (this.air){
      this.vy += G * this.mh * dt;
      this.my += this.vy * dt;
      if (this.my >= this.ground){ this.my = this.ground; this.land(); }
    }
    this.stepT += dt * (this.running ? 9 : 0);
    // Super L punya kaki sendiri (pose lari dan melayang); Mars memantul dari sini.
    if (this.heroLimbs && !this.done){
      this.mars.airVy = this.vy;
      this.mars.setPose(this.running ? (this.air ? "air" : "run") : (this.mars.pose === "ready" ? "ready" : "idle"), this.running ? 0.4 : 0);
      this.mars.runRate = 3.2; this.mars.runWide = 1.55; this.mars.runDustN = 3;
    }
    const bob = !this.heroLimbs && !this.air && this.running ? Math.abs(Math.sin(this.stepT)) * this.mh * 0.07 : 0;
    this.mars.y = this.my - bob; this.mars.homeY = this.mars.y;
    if (!this.heroLimbs && !this.air && this.running && Math.sin(this.stepT) * Math.sin(this.stepT - dt * 9) < 0 && Math.random() < 0.5) dust(this, this.mars.x - this.mh * 0.2, this.ground, this.mh * 0.5, 2);
    if (!this.done && !this.spinning) this.mars.extra.lean = this.running ? (this.air ? Phaser.Math.Clamp(this.vy / this.mh * 2, -12, 18) : (this.heroLimbs ? 4 : 12)) : 0;
    this.shadow.setPosition(this.mars.x, this.ground + U * 0.5).setScale(Phaser.Math.Clamp(1 - (this.ground - this.my) / (this.mh * 3), 0.35, 1), 1);
    this.mars.setAlpha(hurt ? (Math.floor(time / 90) % 2 ? 0.5 : 1) : 1);

    // Garis jarak di atas.
    const pct = Phaser.Math.Clamp(this.dist / this.finishX, 0, 1);
    this.head.x = this.bar.x0 + (this.bar.x1 - this.bar.x0) * pct;
    this.barFill.clear(); this.barFill.fillStyle(COLOR.oranye, 1); this.barFill.fillRoundedRect(this.bar.x0 - U * 0.5, this.bar.y - U * 1.3, Math.max(U * 2, this.head.x - this.bar.x0 + U), U * 2.6, U * 1.3);

    // Rintangan bergerak, ditabrak atau dilewati.
    const mL = this.mx - this.mh * 0.16, mR = this.mx + this.mh * 0.16, feet = this.my;
    for (const o of this.things){
      if (o.state === "gone") continue;
      if (o.kind === "ball" && o.state === "live"){ o.x -= this.sp * 0.45 * dt * (this.running ? 1 : 0); o.ball.angle -= (this.sp * 1.45 / (o.h / 2)) * dt * 57.3; }
      const sx = o.x - this.dist;
      o.c.x = sx;
      if (sx < -U * 40){ o.state = "gone"; o.c.destroy(); continue; }
      if (o.state !== "live") continue;
      const left = sx - o.w * 0.4, right = sx + o.w * 0.4;
      const ahead = left - mR;
      // Pelatih: pertama kali, waktu melambat dan tangan muncul tepat saat harus mengetuk.
      const lead = this.sp * (o.kind === "ball" ? 0.42 : 0.3) + (o.kind === "puddle" ? 0 : 0);
      if (o.bang && ahead < this.sp * 1.1 && o.bang.alpha === 0) this.tweens.add({ targets: o.bang, alpha: 1, y: o.bang.y - U * 2, duration: 200, yoyo: true, repeat: 2 });
      if (this.coachLeft > 0 && !o.coached && !this.air && ahead < lead && ahead > 0){
        o.coached = true; this.coachLeft--;
        // Waktu berhenti sebentar sampai anak mengetuk.
        this.slowWant = 0; this.slow = 0;
        this.hand = hintHand(this, U); this.hand.setPosition(this.mx + this.mh * 0.6, this.ground - this.mh * 1.6);
        this.talk(o.kind === "tower" ? "Ketuk, lalu ketuk lagi!" : "Sekarang! Ketuk untuk melompat!", { force: true });
      }
      if (o.kind === "cone" && o.parts[0] && ahead < this.sp * 0.6) o.parts[0].setScale(1.3);
      if (right < mL){ o.state = "passed"; this.passed(o); continue; }
      if (hurt || this.done) continue;
      if (o.kind === "puddle"){
        if (!this.air && sx + o.w * 0.3 > this.mx - this.mh * 0.12 && sx - o.w * 0.3 < this.mx + this.mh * 0.12) this.splash(o);
      } else if (right > mL && left < mR && feet > this.ground - o.h + this.mh * 0.08) this.bump(o);
    }
    this.things = this.things.filter(o => o.state !== "gone");

    // Jeruk.
    const mcy = this.mars.y - this.mh * 0.5;
    for (const f of this.fruits){
      if (f.state !== "live") continue;
      const sx = f.x - this.dist; f.img.x = sx;
      if (sx < -U * 20){ f.state = "gone"; f.img.destroy(); continue; }
      if (Math.abs(sx - this.mx) < this.mh * 0.42 && Math.abs(f.img.y - mcy) < this.mh * 0.62) this.collect(f);
    }
    this.fruits = this.fruits.filter(f => f.state === "live");

    // Finis.
    if (this.finish){
      const fx = this.finish.x - this.dist;
      this.finish.c.x = fx;
      if (!this.done) this.kid.x = fx + this.mh * 1.15;
      // Mars sudah dekat: Super L bersorak memanggil dari garis finis.
      if (!this.done && !this.kidCalled && fx - this.mx < W * 0.55){ this.kidCalled = true; this.kid.setFace("happy"); this.kid.setPose("cheer", 0); }
      if (!this.done && fx <= this.mx) this.cross();
    }
    if (this.hand && this.slowWant >= 1){ this.hand.destroy(); this.hand = null; }
  }

  passed(o){
    if (o.eyes) o.eyes.setTexture("crateEyesWow");
    if (this.tier >= 3 && Math.random() < 0.25) this.talk(pick(["Hop! Hebat!", "Wus! Lewat!", "Lompatan super!"]));
  }

  collect(f){
    const U = unit(this).U;
    f.state = "got";
    this.got += f.gold ? 3 : 1;
    // Jeruk beruntun berbunyi makin tinggi, seperti koin di game klasik.
    this.chain = this.time.now - (this.lastFruit || 0) < 900 ? Math.min(6, (this.chain || 0) + 1) : 0;
    this.lastFruit = this.time.now;
    if (!f.gold) retro("jeruk", { rate: 1 + this.chain * 0.06, fallback: () => sfx.count(Math.min(10, (this.got % 10) + 1)) });
    if (f.gold){ retro("bintang", { fallback: () => sfx.star() }); ring(this, f.img.x, f.img.y, U, COLOR.kuning, 6); popNumber(this, f.img.x, f.img.y - U * 6, 3, U); }
    burst(this, f.img.x, f.img.y, U, f.gold ? COLOR.kuning : COLOR.oranye, 6);
    this.tweens.killTweensOf(f.img);
    this.tweens.add({ targets: f.img, x: this.fruitIcon.x, y: this.fruitIcon.y, scale: f.img.scale * 0.5, duration: 420, ease: "Cubic.easeIn", onComplete: () => {
      f.img.destroy(); this.fruitText.setText(String(this.got));
      this.tweens.add({ targets: this.fruitIcon, scale: this.fruitIcon.scale * 1.3, duration: 90, yoyo: true });
    } });
  }

  hurt(o, line){
    const U = unit(this).U;
    this.hits++;
    this.hurtUntil = this.time.now + 1200;
    o.state = "hit";
    this.cameras.main.shake(130, 0.005);
    this.mars.setFace("wow"); this.time.delayedCall(900, () => { if (!this.done) this.mars.setFace("happy"); });
    dizzy(this, this.mars, 1000); sweat(this, this.mars);
    // Super L yang menunggu di finis ikut kaget lucu kalau terlihat.
    if (this.kid.visible && this.finish) this.kid.react("oops");
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - this.mh, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 8, y: s.y + Math.sin(i * 1.6) * U * 5, angle: 180, alpha: 0, duration: 800, onComplete: () => s.destroy() });
    }
    if (this.hits === 1) this.talk(line, { force: true });
    else if (this.hits === 3) this.talk("Tidak apa-apa! Ketuk sebelum sampai, ya.");
  }

  bump(o){
    const U = unit(this).U;
    retro("tabrak", { fallback: () => { sfx.boing(); this.time.delayedCall(80, () => sfx.thud()); } });
    // Mars terguling kecil ke belakang lalu bangun lagi.
    this.spin(-40, 0, 500);
    if (!this.air){ this.air = true; this.vy = -this.mh * 3.2; this.jumpsLeft = 0; }
    if (o.kind === "cone"){
      this.tweens.add({ targets: o.c, angle: 80, x: "+=" + U * 4, duration: 380, ease: "Quad.easeOut" });
      o.x += U * 14;
    } else if (o.kind === "ball"){
      o.state = "hit";
      this.tweens.add({ targets: o.ball, y: o.ball.y - this.mh * 1.5, duration: 350, yoyo: true, ease: "Quad.easeOut" });
      o.x += U * 30;
    } else {
      if (o.eyes) o.eyes.setTexture("crateEyesDizzy");
      const top = o.parts[o.parts.length - 1];
      this.tweens.add({ targets: [top, o.eyes], x: "+=" + U * 10, angle: 50, duration: 380, ease: "Quad.easeOut" });
    }
    this.hurt(o, o.kind === "cone" ? `Ups, kena kerucut! Ketuk sebelum sampai, ${this.heroS} akan melompat.` : o.kind === "tower" ? "Menaranya tinggi! Ketuk, lalu ketuk lagi di udara." : "Ups, tersandung! Tidak sakit kok. Ayo lompat!");
  }

  splash(o){
    const U = unit(this).U;
    retro("ciprat", { fallback: () => sfx.splash() });
    for (let i = 0; i < 10; i++){
      const p = this.add.circle(this.mars.x, this.ground, U * (0.8 + Math.random()), 0x4FB3F0).setDepth(25);
      this.tweens.add({ targets: p, x: p.x + (Math.random() - 0.3) * U * 14, y: p.y - U * (4 + Math.random() * 10), alpha: 0, duration: 500, ease: "Quad.easeOut", onComplete: () => p.destroy() });
    }
    this.hurt(o, `Byur! ${this.heroS} kecipratan. Lompati genangannya, ya!`);
  }

  cross(){
    if (this.done) return; this.done = true; this.running = false;
    const { W, U } = unit(this);
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.slowWant = 1; this.mars.setAlpha(1);
    retro("menang", { fallback: () => { sfx.whistle(); sfx.cheer(); } });
    const t = this.finish.tape;
    this.tweens.add({ targets: t, scaleX: 0.1, alpha: 0, duration: 300 });
    burst(this, this.mars.x, this.ground - this.mh * 0.6, U, COLOR.merah, 12);
    confetti(this, U, 50);
    this.mars.setFace("happy"); this.mars.extra.lean = 0;
    this.kid.setPose("idle", 0); this.mars.setPose("idle", 0);
    this.time.delayedCall(250, () => { this.mars.jump(this.mh * 0.4, { face: "happy" }); this.kid.react("win"); });
    this.time.delayedCall(900, () => { this.mars.jump(this.mh * 0.3, { face: "happy" }); });
    const stars = this.hits <= 1 ? 3 : this.hits <= 3 ? 2 : 1;
    const result = this.hits <= 2 ? "win" : this.hits <= 5 ? "ok" : "fail";
    speak(stars === 3 ? `Hore! ${this.heroN} sampai di finis! Lompatanmu hebat sekali!` : "Sampai di finis! Hebat, kamu terus berlari!");
    endRound(this, "lari", stars, result, { count: this.got, hits: this.hits }, 2400);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "lari" }); }

  ujiStatus(){ return `lari t${this.tier} L${this.level} jarak=${Math.round(this.dist / this.finishX * 100)}% tabrak=${this.hits} jeruk=${this.got} lompat=${this.jumps} rintangan=${this.course.length} suara=${retroReady()}`; }
  // Bot uji: pasang autopilot yang mengetuk tepat sebelum rintangan (dan lagi di udara untuk menara).
  ujiBot(){
    if (this.botOn) return; this.botOn = true;
    this.time.addEvent({ delay: 30, loop: true, callback: () => {
      if (!this.running || this.done) return;
      // Pelatih menghentikan waktu dan menunggu ketukan: bot mengetuk seperti anak.
      if (this.slowWant < 1 && this.hand) return this.press();
      const mR = this.mx + this.mh * 0.2;
      const o = this.things.find(t => t.state === "live" && t.x - this.dist + t.w / 2 > this.mx);
      if (!o) return;
      const ahead = o.x - this.dist - o.w / 2 - mR;
      const lead = this.sp * (o.kind === "ball" ? 0.4 : o.kind === "puddle" ? 0.22 : 0.27);
      if (!this.air && ahead < lead && ahead > -this.mh * 0.1) this.press();
      else if (this.air && o.kind === "tower" && this.vy > -this.mh * 0.4 && this.jumpsLeft > 0 && ahead < this.sp * 0.3) this.press();
    } });
  }
}
