// Misi Parade Pola: barisan buah, balon, kucing atau bentuk berbaris berpola dan berjalan masuk. Ada tempat kosong "?".
// Anak mengetuk gelembung berisi benda yang tepat, benda itu melompat masuk ke barisan, lalu parade bernyanyi:
// tiap benda melompat bergiliran dengan nadanya sendiri, jadi polanya terdengar seperti lagu.
// Dari game lama Lanjutkan Pola, dibuat jadi parade yang hidup. Tidak ada gagal: salah pilih hanya mengurangi bintang.
import { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text } from "../core/ui.js";
import { sfx, retro, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, drifting } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// kinds: pola yang dipakai. choices: jumlah gelembung pilihan. gaps: tempat kosong. mid: kosong boleh di tengah.
export const TIERS = [
  { kinds: ["ab"], choices: 2, gaps: 1, mid: false, rounds: 3, sets: ["balon", "buah"] },
  { kinds: ["ab"], choices: 3, gaps: 1, mid: false, rounds: 4, sets: ["buah", "kucing", "balon"] },
  { kinds: ["aab", "abb"], choices: 3, gaps: 1, mid: false, rounds: 4, sets: ["buah", "kucing", "balon", "bentuk"] },
  { kinds: ["abc", "aabb"], choices: 3, gaps: 1, mid: true, rounds: 4, sets: ["buah", "balon", "bentuk"] },
  { kinds: ["abc", "aab", "abb", "aabb"], choices: 4, gaps: 2, mid: true, rounds: 4, sets: ["buah", "balon", "bentuk", "kucing"] }
];
const STEP = P => P.choices < 4 ? { ...P, choices: P.choices + 1 } : { ...P, rounds: P.rounds + 1 };
export const UNITS = { ab: [0, 1], aab: [0, 0, 1], abb: [0, 1, 1], abc: [0, 1, 2], aabb: [0, 0, 1, 1] };
// Kumpulan benda: tekstur dan nama yang diucapkan.
export const SETS = {
  buah: [["fruit_jeruk", "jeruk"], ["fruit_apel", "apel"], ["fruit_pisang", "pisang"], ["fruit_anggur", "anggur"], ["fruit_pir", "pir"]],
  balon: [["balloonN_merah", "balon merah"], ["balloonN_biru", "balon biru"], ["balloonN_kuning", "balon kuning"], ["balloonN_hijau", "balon hijau"], ["balloonN_ungu", "balon ungu"], ["balloonN_oranye", "balon oranye"]],
  kucing: [["catOrange", "kucing oranye"], ["catWhite", "kucing putih"], ["catBlack", "kucing hitam"]],
  bentuk: [["shapeC_bintang_kuning", "bintang kuning"], ["shapeC_hati_merah", "hati merah"], ["shapeC_lingkaran_biru", "lingkaran biru"], ["shapeC_kotak_hijau", "kotak hijau"], ["shapeC_bintang_ungu", "bintang ungu"]]
};
// Nada tiap jenis benda di barisan: A, B, C (do, mi, sol).
const NOTE = [1, 3, 5];
const LINE = COLOR.garis;

// Susun satu soal: barisan berpola, letak tempat kosong, dan pilihan jawaban.
export function makePattern(P, rnd = Math.random){
  const kind = P.kinds[Math.floor(rnd() * P.kinds.length)];
  const unitArr = UNITS[kind], types = Math.max(...unitArr) + 1;
  const len = Math.max(6, unitArr.length * 2 + (unitArr.length > 2 ? 1 : 0));
  const seq = Array.from({ length: len }, (_, i) => unitArr[i % unitArr.length]);
  const gaps = [];
  if (P.mid && P.gaps > 1){
    gaps.push(len - 1);
    // Satu lagi di tengah, tidak di awal (anak perlu melihat polanya dulu).
    const lo = unitArr.length, hi = len - 2;
    gaps.unshift(lo + Math.floor(rnd() * (hi - lo + 1)));
  } else if (P.mid && rnd() < 0.5){
    const lo = unitArr.length;
    gaps.push(lo + Math.floor(rnd() * (len - lo)));
  } else gaps.push(len - 1);
  return { kind, seq, gaps, types };
}

export class Pola extends Phaser.Scene {
  constructor(){ super("pola"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "pola", TIERS, STEP);
    this.firstTime = d.wins.pola === 0;
    this.round = 0; this.mistakes = 0; this.done = false; this.busy = true; this.hand = null;
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Jalan parade: langit, awan, gedung warna-warni, bendera segitiga, jalan bergaris.
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const clouds = [0.15, 0.5, 0.85].map((f, i) => { const c = fit(this.add.image(W * f, H * (0.1 + i * 0.05), "cloud"), U * (8 + i * 2)); c.speed = 1 + i * 0.5; return c; });
    drifting(this, clouds, U);
    const trackY = landscape ? H * 0.5 : H * 0.42;
    this.trackY = trackY;
    const g = this.add.graphics();
    const cols = [0xFFB5CB, 0xFFE58A, 0xA6E38F, 0xBFE9FF, 0xD9C2FF, 0xFFC99A];
    for (let i = 0, x = -U * 2; x < W; i++){
      const bw = U * (12 + (i * 7) % 8), bh = U * (14 + (i * 11) % 14);
      g.fillStyle(cols[i % cols.length], 1); g.fillRoundedRect(x, trackY - U * 4 - bh, bw, bh + U * 4, { tl: U * 2, tr: U * 2, bl: 0, br: 0 });
      g.lineStyle(U * 0.45, LINE, 1); g.strokeRoundedRect(x, trackY - U * 4 - bh, bw, bh + U * 4, { tl: U * 2, tr: U * 2, bl: 0, br: 0 });
      g.fillStyle(0xFFFFFF, 0.85);
      for (let wy = trackY - bh + U * 1; wy < trackY - U * 8; wy += U * 6) for (let wx = x + U * 2.5; wx < x + bw - U * 3; wx += U * 5) g.fillRoundedRect(wx, wy, U * 2.6, U * 3, U * 0.6);
      x += bw + U * 1.5;
    }
    g.fillStyle(0x8C93A8, 1); g.fillRect(0, trackY - U * 2, W, U * 14);
    g.fillStyle(0xFFFFFF, 0.9); for (let x = U * 2; x < W; x += U * 10) g.fillRect(x, trackY + U * 4.5, U * 5, U * 1);
    g.fillStyle(0xD7DCE6, 1); g.fillRect(0, trackY + U * 12, W, U * 2);
    g.fillStyle(0x7ACB5F, 1); g.fillRect(0, trackY + U * 14, W, H);
    // Bendera segitiga berayun di atas jalan.
    const flags = this.add.container(0, 0).setDepth(2);
    const fy = trackY - U * (landscape ? 26 : 30), fl = this.add.graphics();
    fl.lineStyle(U * 0.4, LINE, 1); fl.beginPath(); fl.moveTo(0, fy);
    for (let x = 0; x <= W; x += U * 4) fl.lineTo(x, fy + Math.sin(x / W * Math.PI) * U * 4); fl.strokePath();
    flags.add(fl);
    for (let x = U * 3, i = 0; x < W; x += U * 7, i++){
      const y = fy + Math.sin(x / W * Math.PI) * U * 4, f = this.add.triangle(x, y, -U * 2.2, 0, U * 2.2, 0, 0, U * 4.5, [0xFF5A5A, 0xFFD23F, 0x3D8BFF, 0x6CCB5F, 0xA879F0][i % 5]).setOrigin(0.5, 0).setStrokeStyle(U * 0.3, LINE);
      flags.add(f);
      this.tweens.add({ targets: f, angle: { from: -8, to: 8 }, duration: 900 + i * 37, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Gelembung pilihan di bawah jalan.
    this.choiceY = landscape ? H * 0.8 : H * 0.68;
    this.landscape = landscape;
    const mh = U * (landscape ? 22 : 17), footY = H * 0.97;
    this.mars = rig(this, "mars", landscape ? U * 11 : U * 11, footY, mh).setDepth(10);
    this.kid = rig(this, "kid", landscape ? W - U * 11 : W - U * 11, footY, mh * 0.8).setDepth(10);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.sayPattern(); });

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 6000);
    this.time.delayedCall(500, () => this.startRound());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- satu parade ----------
  startRound(){
    const { W, U } = unit(this);
    const P = this.P;
    const pat = makePattern(P);
    // Pilih benda: satu kumpulan, beberapa jenis untuk pola, sisanya untuk pengecoh.
    const setName = this.round === 0 && this.firstTime ? "buah" : pick(P.sets);
    const pool = Phaser.Utils.Array.Shuffle(SETS[setName].slice());
    if (setName === "buah" && this.firstTime && this.round === 0){ const j = pool.findIndex(x => x[1] === "jeruk"); if (j > 0) [pool[0], pool[j]] = [pool[j], pool[0]]; }
    this.items = pool.slice(0, pat.types);
    const outsiders = pool.slice(pat.types);
    this.pat = pat; this.setName = setName;
    this.gapsLeft = pat.gaps.slice();

    const len = pat.seq.length, trackW = W - U * 10;
    const s = Math.min(trackW / len * 0.9, U * 15);
    this.s = s;
    const parade = this.add.container(0, 0).setDepth(5);
    this.parade = parade;
    const x0 = W / 2 - (len - 1) * trackW / len / 2, step = trackW / len;
    this.slots = pat.seq.map((t, i) => {
      const x = x0 + i * step, y = this.trackY + U * 2;
      const c = this.add.container(x, y);
      if (pat.gaps.includes(i)){
        // Tempat kosong: lingkaran putus-putus dan tanda tanya yang berdenyut.
        const ring = this.add.graphics();
        ring.fillStyle(0xFFFFFF, 0.65); ring.fillCircle(0, -s * 0.45, s * 0.46);
        ring.lineStyle(U * 0.5, LINE, 1);
        for (let k = 0; k < 16; k += 2){ ring.beginPath(); ring.arc(0, -s * 0.45, s * 0.46, k / 16 * Math.PI * 2, (k + 1) / 16 * Math.PI * 2); ring.strokePath(); }
        const q = text(this, 0, -s * 0.45, "?", s * 0.55, "#FF8A1F", "#2B2350").setOrigin(0.5);
        c.add([ring, q]); c.q = q; c.gap = true;
        this.tweens.add({ targets: q, scale: 1.2, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } else c.add(this.makeItem(t, s));
      c.t = t; c.i = i;
      parade.add(c);
      return c;
    });
    // Barisan berjalan masuk dari kiri sambil melangkah.
    parade.x = -W;
    sfx.whoosh();
    this.tweens.add({ targets: parade, x: 0, duration: 1300, ease: "Cubic.easeOut", onComplete: () => this.ready() });
    this.marching = true;
    this.march();

    // Pilihan: semua jenis di pola, ditambah pengecoh dari kumpulan yang sama.
    const opts = this.items.map((_, t) => t);
    for (let k = 0; opts.length < P.choices && k < outsiders.length; k++) opts.push(-(k + 1));
    this.outsiders = outsiders;
    Phaser.Utils.Array.Shuffle(opts);
    this.makeChoices(opts);
  }

  makeItem(t, s){
    const [key] = t >= 0 ? this.items[t] : this.outsiders[-t - 1];
    const img = fit(this.add.image(0, 0, key).setOrigin(0.5, 1), s * 0.9);
    if (img.displayWidth > s * 0.95) img.setScale(img.scale * s * 0.95 / img.displayWidth);
    return img;
  }
  nameOf(t){ return t >= 0 ? this.items[t][1] : this.outsiders[-t - 1][1]; }

  // Langkah parade: tiap benda naik turun bergantian, seperti berbaris.
  march(){
    const U = unit(this).U;
    if (this.marchT) this.marchT.remove();
    let beat = 0;
    this.marchT = this.time.addEvent({ delay: 330, loop: true, callback: () => {
      beat++;
      for (const c of this.slots || []){
        if (c.gap || !c.list[0] || c.jumping) continue;
        const up = (beat + c.i) % 2 === 0;
        this.tweens.add({ targets: c.list[0], y: up ? -U * 1.2 : 0, angle: up ? -4 : 4, duration: 160, ease: "Sine.easeOut" });
      }
    } });
  }

  ready(){
    if (this.done) return;
    this.busy = false;
    this.idle.poke();
    if (this.round === 0) this.talk(this.firstTime ? "Paradenya datang! Ada yang hilang. Apa yang cocok di tanda tanya?" : "Ayo lanjutkan polanya!", { force: true });
    this.time.delayedCall(this.round === 0 ? 2600 : 200, () => this.sayPattern());
    if (this.firstTime && this.round === 0) this.time.delayedCall(5200, () => this.hint());
  }

  // Ucapkan barisan sampai tempat kosong pertama, sambil benda yang disebut melompat kecil.
  sayPattern(){
    if (this.done || !this.pat) return;
    const gap = this.gapsLeft[0];
    if (gap === undefined) return;
    const names = [];
    for (let i = 0; i < gap && names.length < 6; i++) names.push(this.nameOf(this.pat.seq[i]));
    const start = Math.max(0, gap - names.length);
    this.talk(names.join(", ") + ", ... apa berikutnya?", { force: true });
    names.forEach((_, k) => this.time.delayedCall(k * 520, () => this.hop(this.slots[start + k])));
  }
  hop(c){
    if (!c || c.gap || !c.list[0]) return;
    const U = unit(this).U, img = c.list[0];
    c.jumping = true;
    this.tweens.add({ targets: img, y: -U * 4, duration: 150, yoyo: true, ease: "Quad.easeOut", onComplete: () => { c.jumping = false; } });
  }

  makeChoices(opts){
    const { W, U } = unit(this);
    if (this.choices) this.choices.forEach(b => b.destroy());
    const n = opts.length, r = Math.min(U * 10, (W - U * 30) / n / 2.3);
    const gapX = r * 2.5;
    this.choices = opts.map((t, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * gapX, y = this.choiceY;
      const b = this.add.container(x, y + U * 30).setDepth(12);
      const bub = this.add.graphics();
      bub.fillStyle(0xFFFFFF, 0.92); bub.fillCircle(0, 0, r);
      bub.lineStyle(U * 0.6, LINE, 1); bub.strokeCircle(0, 0, r);
      bub.fillStyle(0xFFFFFF, 1); bub.fillEllipse(-r * 0.42, -r * 0.5, r * 0.35, r * 0.2);
      const img = this.makeItem(t, r * 1.3); img.y = r * 0.62;
      b.add([bub, img]); b.t = t; b.img = img; b.r = r; b.hx = x; b.hy = y;
      b.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
      b.on("pointerdown", () => this.choose(b));
      this.tweens.add({ targets: b, y, duration: 500, delay: 900 + i * 110, ease: "Back.easeOut", onComplete: () => {
        this.tweens.add({ targets: b, y: y - U * 1.4, duration: 1000 + i * 130, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } });
      return b;
    });
  }

  choose(b){
    if (this.done || this.busy || b.used) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const gi = this.gapsLeft[0];
    if (gi === undefined) return;
    const want = this.pat.seq[gi];
    if (b.t !== want){
      // Salah: gelembung bergoyang, bendanya menggeleng.
      this.mistakes++;
      retro("salah", { vol: 0.8, fallback: () => sfx.boing() });
      this.mars.react("no");
      this.tweens.add({ targets: b, angle: { from: -12, to: 12 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => b.setAngle(0) });
      this.tweens.add({ targets: b.img, scaleX: -b.img.scaleX, duration: 120, yoyo: true, repeat: 1 });
      this.talk(pick([`Hmm, bukan ${this.nameOf(b.t)}. Dengarkan polanya lagi!`, "Coba lagi! Lihat urutannya, ya."]), { force: true });
      this.time.delayedCall(1300, () => this.sayPattern());
      return;
    }
    this.busy = true;
    const U = unit(this).U, slot = this.slots[gi];
    // Gelembung pecah, benda melompat melengkung ke tempat kosong.
    sfx.pop();
    burst(this, b.x, b.y, U, COLOR.kuning, 6);
    const fly = this.makeItem(want, this.s);
    fly.setPosition(b.x, b.y + b.r * 0.6).setDepth(30);
    b.img.setVisible(false);
    this.tweens.add({ targets: b, scale: 0, duration: 200, onComplete: () => { b.setScale(1); b.img.setVisible(true); } });
    const tx = this.parade.x + slot.x, ty = this.parade.y + slot.y;
    const mid = { x: (fly.x + tx) / 2, y: Math.min(fly.y, ty) - U * 18 };
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(fly.x, fly.y), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(tx, ty));
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: 550, ease: "Sine.easeInOut", onUpdate: () => { const p = curve.getPoint(o.t); fly.setPosition(p.x, p.y); fly.angle = o.t * 360; }, onComplete: () => {
      fly.destroy();
      this.tweens.killTweensOf(slot.q);
      slot.removeAll(true);
      const img = this.makeItem(want, this.s);
      slot.add(img); slot.gap = false;
      img.setScale(img.scale * 1.4);
      this.tweens.add({ targets: img, scale: img.scale / 1.4, duration: 260, ease: "Back.easeOut" });
      retro("benar", { fallback: () => sfx.snap() });
      burst(this, tx, ty - this.s * 0.4, U, COLOR.oranye, 8);
      this.kid.react("happy");
      this.gapsLeft.shift();
      if (this.gapsLeft.length){ this.busy = false; this.talk("Pintar! Masih ada satu lagi!", { force: true }); this.time.delayedCall(1200, () => this.sayPattern()); return; }
      this.sing();
    } });
  }

  // Polanya lengkap: parade bernyanyi. Tiap benda melompat bergiliran dengan nadanya.
  sing(){
    const { U, W } = unit(this);
    this.talk(pick(["Hore! Polanya lengkap! Dengarkan lagunya!", "Pas sekali! Paradenya bernyanyi!"]), { force: true });
    this.dots.fill(this.round);
    const order = this.slots;
    order.forEach((c, k) => this.time.delayedCall(900 + k * 260, () => {
      sfx.count(NOTE[c.t] || 1);
      this.hop(c);
      if (c.list[0]) this.tweens.add({ targets: c.list[0], angle: { from: -15, to: 15 }, duration: 120, yoyo: true });
    }));
    const end = 900 + order.length * 260 + 300;
    this.time.delayedCall(end, () => {
      sfx.cheer(); confetti(this, U, 34);
      this.mars.jump(this.mh * 0.3, { face: "happy" });
      this.time.delayedCall(200, () => this.kid.jump(this.mh * 0.25, { face: "happy" }));
    });
    this.time.delayedCall(end + 900, () => {
      // Parade berjalan keluar ke kanan.
      this.choices.forEach((b, i) => this.tweens.add({ targets: b, y: b.y + U * 40, duration: 400, delay: i * 60, ease: "Back.easeIn" }));
      const old = this.parade;
      this.tweens.add({ targets: old, x: W * 1.1, duration: 1200, ease: "Cubic.easeIn", onComplete: () => old.destroy() });
      sfx.whoosh();
      this.round++;
      if (this.round >= this.P.rounds) return this.time.delayedCall(700, () => this.finish());
      this.time.delayedCall(900, () => this.startRound());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.marchT) this.marchT.remove();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    speak(pick(["Semua parade lengkap! Kamu jago pola!", "Hebat! Kamu menemukan semua polanya!"]), { interrupt: true });
    endRound(this, "pola", stars, stars >= 2 ? "win" : "ok", { count: this.P.rounds, kind: this.P.kinds[0] }, 1500);
  }

  hint(){
    if (this.done || this.busy || !this.choices) return;
    const U = unit(this).U;
    const want = this.pat.seq[this.gapsLeft[0]];
    const b = this.choices.find(o => o.t === want);
    if (!b) return;
    this.sayPattern();
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h;
    h.setPosition(b.x, b.y);
    this.time.delayedCall(2600, () => { if (this.hand === h){ h.destroy(); this.hand = null; } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "pola" }); }

  ujiStatus(){
    const p = this.pat;
    return `pola t${this.tier} L${this.level} ${p ? p.kind : "-"} ${this.setName || "-"} pola=${p ? p.seq.join("") : "-"} kosong=${this.gapsLeft ? this.gapsLeft.join(",") : "-"} pilihan=${this.choices ? this.choices.length : 0} ronde=${this.round}/${this.P.rounds} salah=${this.mistakes}`;
  }
  ujiBot(){
    if (this.done || this.busy || !this.choices) return;
    const want = this.pat.seq[this.gapsLeft[0]];
    const wrong = this.choices.find(o => o.t !== want);
    const b = wrong && Math.random() < 0.12 ? wrong : this.choices.find(o => o.t === want);
    if (b) this.choose(b);
  }
}
