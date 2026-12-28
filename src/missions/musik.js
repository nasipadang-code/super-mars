// Misi Musik Super L: panggung dengan xilofon pelangi, drum, dan kucing penyanyi. Tidak ada jawaban salah yang menghukum.
// Tingkat 1: main bebas (setiap ketukan adalah musik). Tingkat 2-3: Super L memainkan nada, anak menirukan (ingatan dan urutan).
// Tingkat 4-5: lagu anak lama (bebas hak cipta) dimainkan bersama, bilah berikutnya menyala.
// Di akhir ronde lagu anak diputar ulang, sementara Mars dan Super L berjoget: "rekam lalu putar" tanpa mikrofon,
// jadi tidak ada izin yang diminta dan tidak ada suara yang direkam.
import { unit, sky, fit, text, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, pick, playNote, musicLift } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroShort } from "../core/hero.js";
import { rig, wipeIn, goTo, ring } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { bunting } from "../core/party.js";

export const TIERS = [
  { mode: "bebas", taps: 16 },
  { mode: "ikuti", len: 2, top: 5, rounds: 4 },
  { mode: "ikuti", len: 3, top: 8, rounds: 4 },
  { mode: "lagu", songs: ["bintang", "domba"], hand: true },
  { mode: "lagu", songs: ["gembira", "bangun"], hand: false }
];
const STEP = P => P.mode === "bebas" ? { ...P, taps: P.taps + 4 } : P.mode === "ikuti" ? { ...P, len: P.len + 1 } : { ...P, songs: [P.songs[1], P.songs[0]] };

// Delapan bilah: C D E F G A B C (nomor MIDI), warna pelangi, nama nada untuk anak yang lebih besar.
const NOTES = [60, 62, 64, 65, 67, 69, 71, 72];
const BAR_COL = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED957, 0x38C1C9, 0x3D8BFF, 0xA879F0, 0xFF8FB1];
const DO = ["do", "re", "mi", "fa", "sol", "la", "si", "do"];
// Lagu anak lama yang bebas hak cipta, dibagi empat bagian (satu bagian = satu lingkaran di atas).
const SONGS = {
  bintang: { name: "Lagu Bintang Berkelip", parts: [[0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0], [4, 4, 3, 3, 2, 2, 1], [3, 3, 2, 2, 1, 1, 0]] },
  domba:   { name: "Lagu Domba Kecil", parts: [[2, 1, 0, 1, 2, 2, 2], [1, 1, 1, 2, 4, 4], [2, 1, 0, 1, 2, 2, 2, 2], [1, 1, 2, 1, 0]] },
  gembira: { name: "Lagu Gembira", parts: [[2, 2, 3, 4, 4, 3, 2, 1], [0, 0, 1, 2, 2, 1, 1], [2, 2, 3, 4, 4, 3, 2, 1], [0, 0, 1, 2, 1, 0, 0]] },
  bangun:  { name: "Lagu Bangun Pagi", parts: [[0, 1, 2, 0, 0, 1, 2, 0], [2, 3, 4, 2, 3, 4], [4, 5, 4, 3, 2, 0], [0, 4, 0, 0, 4, 0]] }
};

export class Musik extends Phaser.Scene {
  constructor(){ super("musik"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "musik", TIERS, STEP);
    this.done = false; this.hand = null; this.taps = 0; this.mistakes = 0; this.misses = 0;
    this.rec = []; this.t0 = this.time.now; this.busy = false; this.turn = false; this.replaying = false; this.notesAlive = 0; this.song = null; this.skipReplay = null; this.finishing = false;
    this.talk = talker(this, 4000);
    this.noTrail = true;
    wipeIn(this);

    // Panggung: dinding ungu lembut, tirai merah yang bergoyang, lantai kayu, dan lampu sorot yang berayun.
    sky(this, 0xB9A6FF, 0xFFD9F2);
    const floorY = H * (landscape ? 0.58 : 0.6);
    const g = this.add.graphics();
    g.fillStyle(0xC98A4B, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xB57A3E, 1);
    for (let y = floorY + U * 6; y < H; y += U * 7) g.fillRect(0, y, W, U * 0.6);
    g.fillStyle(0xE3A863, 1); g.fillRect(0, floorY, W, U * 2);
    const spots = [];
    [0.3, 0.7].forEach((fx, i) => {
      const sp = this.add.graphics({ x: W * fx, y: -U * 2 }).setAlpha(0.22);
      sp.fillStyle(0xFFFFFF, 1); sp.fillTriangle(0, 0, -W * 0.13, floorY + U * 8, W * 0.13, floorY + U * 8);
      if (!window.__lite) this.tweens.add({ targets: sp, angle: { from: i ? 10 : -10, to: i ? -10 : 10 }, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      spots.push(sp);
    });
    this.spots = spots;
    [-1, 1].forEach(side => {
      const c = this.add.graphics({ x: side < 0 ? 0 : W, y: 0 }).setDepth(40);
      const cw = W * 0.09;
      c.fillStyle(0xD6334A, 1); c.lineStyle(U * 0.5, COLOR.garis, 1);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(side * cw * 1.3, 0); c.lineTo(side * cw * 0.6, H * 0.45); c.lineTo(side * cw * 0.9, H * 0.85); c.lineTo(0, H * 0.85); c.closePath(); c.fillPath(); c.strokePath();
      c.fillStyle(0xFFD23F, 1); c.fillCircle(side * cw * 0.62, H * 0.45, U * 1.6); c.strokeCircle(side * cw * 0.62, H * 0.45, U * 1.6);
      if (!window.__lite) this.tweens.add({ targets: c, scaleX: { from: 1, to: 1.06 }, duration: 1800 + (side > 0 ? 300 : 0), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
    bunting(this, W * 0.12, W * 0.88, U * 18, { sag: U * 5, depth: 39, gap: U * 7 });

    // Jagoan pilihan anak di kiri, temannya di kanan, keduanya berjoget mengikuti setiap nada.
    const hh = H * (landscape ? 0.3 : 0.2);
    const heroT = heroType(this), other = heroT === "kid" ? "mars" : "kid";
    this.hero = rig(this, heroT, W * (landscape ? 0.27 : 0.3), floorY + U * 2, hh, "happy").setDepth(10);
    this.pal = rig(this, other, W * (landscape ? 0.73 : 0.7), floorY + U * 2, hh * (other === "kid" ? 0.78 : 1), "happy").setDepth(10);
    this.hh = hh;

    // Drum besar di samping jagoan, kucing penyanyi di samping temannya: disentuh, ikut bermain musik.
    const dr = hh * 0.42;
    // Di layar tegak drum dinaikkan sedikit supaya kotak sentuhnya tidak menimpa bilah do di baris atas.
    this.drum = this.add.container(W * 0.12, floorY - dr * (landscape ? 0.1 : 0.7)).setDepth(12);
    const dg = this.add.graphics();
    dg.fillStyle(0x2F7BEA, 1); dg.lineStyle(U * 0.6, COLOR.garis, 1);
    dg.fillRoundedRect(-dr, -dr * 0.2, dr * 2, dr * 1.1, dr * 0.2); dg.strokeRoundedRect(-dr, -dr * 0.2, dr * 2, dr * 1.1, dr * 0.2);
    dg.lineStyle(U * 0.45, 0xFFD23F, 1); for (let k = -3; k < 3; k++) dg.lineBetween(-dr + (k + 3.5) * dr / 3, -dr * 0.15, -dr + (k + 3) * dr / 3, dr * 0.85);
    dg.fillStyle(0xFFF4E0, 1); dg.lineStyle(U * 0.6, COLOR.garis, 1); dg.fillEllipse(0, -dr * 0.2, dr * 2, dr * 0.6); dg.strokeEllipse(0, -dr * 0.2, dr * 2, dr * 0.6);
    this.drum.add(dg);
    this.drum.setSize(dr * 2.4, dr * 2.2).setInteractive({ useHandCursor: true });
    this.drum.on("pointerdown", () => this.hitDrum());
    this.cat = fit(this.add.image(W * 0.88, floorY + U * 2, "catOrange"), hh * 0.55).setOrigin(0.5, 1).setDepth(12).setInteractive({ useHandCursor: true });
    this.cat.on("pointerdown", () => this.catSing());
    this.lastNote = 64;

    // Xilofon pelangi: delapan bilah besar, makin ke kanan makin pendek dan makin tinggi nadanya.
    // Layar mendatar: satu baris. Layar tegak: dua baris berisi empat bilah, supaya tiap bilah tetap selebar ~2 cm jari anak.
    const n = NOTES.length, rows = landscape ? 1 : 2, per = n / rows, span = W * (landscape ? 0.8 : 0.96);
    const bw = span / (per + (per - 1) * 0.16), gap = bw * 0.16;
    const bh0 = landscape ? Math.min(H * 0.34, bw * 3.4) : Math.min(H * 0.15, bw * 1.75);
    const x0 = W / 2 - span / 2 + bw / 2, yLast = H - bh0 * 0.62 - U * 3, rowGap = bh0 * 1.14;
    const rowY = r => yLast - (rows - 1 - r) * rowGap;
    const rail = this.add.graphics().setDepth(15);
    rail.fillStyle(0x8A5A2B, 1); rail.lineStyle(U * 0.5, COLOR.garis, 1);
    for (let r = 0; r < rows; r++) [-0.28, 0.28].forEach(k => { const y = rowY(r) + k * bh0 - U * 1.2; rail.fillRoundedRect(W / 2 - span / 2 - U * 3, y, span + U * 6, U * 2.4, U); rail.strokeRoundedRect(W / 2 - span / 2 - U * 3, y, span + U * 6, U * 2.4, U); });
    this.bars = NOTES.map((midi, i) => {
      const bh = bh0 * (1 - i * (rows > 1 ? 0.03 : 0.045)), r = Math.floor(i / per), k = i % per;
      const c = this.add.container(x0 + k * (bw + gap), rowY(r)).setDepth(16);
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.18); bg.fillRoundedRect(-bw / 2 + U * 0.6, -bh / 2 + U, bw, bh, bw * 0.28);
      bg.fillStyle(BAR_COL[i], 1); bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      bg.lineStyle(U * 0.6, COLOR.garis, 1); bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      bg.fillStyle(0xffffff, 0.35); bg.fillRoundedRect(-bw * 0.3, -bh * 0.44, bw * 0.18, bh * 0.6, bw * 0.09);
      bg.fillStyle(0xE8EBF2, 1); bg.fillCircle(0, -bh * 0.28, bw * 0.08); bg.fillCircle(0, bh * 0.28, bw * 0.08);
      const glow = this.add.graphics().setAlpha(0);
      glow.fillStyle(0xffffff, 1); glow.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      const halo = this.add.graphics().setAlpha(0);
      halo.lineStyle(U * 1.2, 0xFFF4A0, 1); halo.strokeRoundedRect(-bw / 2 - U * 1.2, -bh / 2 - U * 1.2, bw + U * 2.4, bh + U * 2.4, bw * 0.34);
      const lab = text(this, 0, bh * 0.02, DO[i], Math.min(bw * 0.3, U * 4.4), "#ffffff").setAlpha(this.tier >= 3 ? 1 : 0);
      c.add([halo, bg, glow, lab]);
      c.setSize(bw + gap, Math.min(bh + U * 4, rows > 1 ? rowGap : 1e9)).setInteractive({ useHandCursor: true });
      c.noSquish = true;
      c.on("pointerdown", () => this.tapBar(i, true));
      Object.assign(c, { i, bw, bh, glow, halo, midi });
      return c;
    });

    // Kotak sentuh drum tidak boleh menimpa bilah teratas (di layar apa pun): drum dinaikkan bila perlu.
    // Kotak sentuh bilah 2U lebih tinggi dari gambarnya, jadi drum dijaga di atas kotak sentuh itu (bukan gambarnya).
    const barTop = Math.min(...this.bars.map(b => b.y - b.bh / 2)) - U * 2;
    if (this.drum.y + dr * 1.1 > barTop) this.drum.y = barTop - dr * 1.1;
    const parts = this.P.mode === "bebas" ? 4 : this.P.mode === "ikuti" ? this.P.rounds : 4;
    this.dots = progressDots(this, parts, "iconStar");
    this.parts = parts; this.got = 0;
    homeButton(this, () => this.leave());

    // Setiap beberapa detik, si kucing bersenandung pelan dan bilah memantul kecil, supaya panggung selalu "hidup".
    this.time.addEvent({ delay: 2400, loop: true, callback: () => {
      if (this.done || this.busy) return;
      const b = this.bars[(Math.random() * 8) | 0];
      this.tweens.add({ targets: b, y: b.y - U * 1.2, duration: 160, yoyo: true, ease: "Quad.easeOut" });
    }});

    this.idle = idleHint(this, () => this.hint(), 6000);
    this.time.delayedCall(400, () => this.begin());
    // Layar diputar saat lagu akhir diputar ulang: kemenangan tidak hilang, langsung ke perayaan.
    onResize(this, () => { if (this.finishing && !this.done){ this.finish(); if (this.skipReplay) this.skipReplay(); return; } if (this.done){ if (this.replaying && this.skipReplay) this.skipReplay(); return; } this.scene.restart(); });
  }

  begin(){
    const m = this.P.mode;
    if (m === "bebas"){ speak(`Ketuk bilah warna-warni! Ayo bikin lagu bersama ${heroShort(this)}!`); this.turn = true; this.time.delayedCall(1200, () => this.hint()); }
    else if (m === "ikuti"){ speak(`Dengarkan ${heroShort(this)}, lalu tirukan!`); this.time.delayedCall(1800, () => this.newSeq()); }
    else {
      this.song = SONGS[this.P.songs[0]]; this.part = 0; this.k = 0;
      speak(`Kita main ${this.song.name}! Ketuk bilah yang menyala!`);
      this.time.delayedCall(1600, () => { this.turn = true; this.showNext(); });
    }
  }

  // Satu ketukan bilah: nadanya berbunyi, bilah gepeng lalu memantul, not musik melayang, tokoh berjoget.
  tapBar(i, byKid){
    if (this.done && !this.replaying) return;
    const b = this.bars[i], U = unit(this).U;
    playNote(b.midi, "xylo");
    this.lastNote = b.midi;
    this.tweens.killTweensOf(b, ["scaleX", "scaleY"]);
    b.setScale(1);
    this.tweens.chain({ targets: b, tweens: [
      { scaleY: 0.86, scaleX: 1.06, duration: 60, ease: "Quad.easeOut" },
      { scaleY: 1, scaleX: 1, duration: 260, ease: "Back.easeOut" }
    ]});
    b.glow.setAlpha(0.7); this.tweens.add({ targets: b.glow, alpha: 0, duration: 260 });
    this.floatNote(b.x, b.y - b.bh * 0.55, BAR_COL[i]);
    this.dance(i);
    if (!byKid) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.rec.length < 64) this.rec.push({ t: this.time.now - this.t0, i });
    const m = this.P.mode;
    if (m === "bebas") this.freeTap();
    else if (m === "ikuti") this.copyTap(i);
    else this.songTap(i);
  }

  floatNote(x, y, col){
    const { U } = unit(this);
    if ((this.notesAlive || 0) > 10) return;
    this.notesAlive = (this.notesAlive || 0) + 1;
    const c = this.add.container(x, y).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(col, 1); g.lineStyle(U * 0.45, COLOR.garis, 1);
    g.fillEllipse(0, 0, U * 4.2, U * 3.2); g.strokeEllipse(0, 0, U * 4.2, U * 3.2);
    g.fillRect(U * 1.5, -U * 7, U * 0.9, U * 7); g.strokeRect(U * 1.5, -U * 7, U * 0.9, U * 7);
    g.fillTriangle(U * 2.4, -U * 7, U * 4.6, -U * 5, U * 2.4, -U * 4.4);
    c.add(g); c.setScale(0.4).setAngle(-15 + Math.random() * 30);
    this.tweens.add({ targets: c, scale: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: c, y: y - U * (22 + Math.random() * 10), x: x + (Math.random() - 0.5) * U * 14, alpha: 0, duration: 1300, ease: "Sine.easeOut",
      onComplete: () => { c.destroy(); this.notesAlive--; } });
  }

  // Setiap nada membuat tokoh bergerak: nada rendah = lompat, nada tinggi = joget ke samping, lampu sorot ikut berayun.
  dance(i){
    const who = i % 2 ? this.pal : this.hero, hh = this.hh;
    if (i < 3 && !who.jumping) who.jump(hh * 0.12, { quiet: true, face: "happy", up: 160, down: 140 });
    else { who.discoSide = i % 3 === 0 ? -1 : 1; who.poseFor("disco", 420); }
    if (i === 7 || i === 0) this.tweens.add({ targets: this.cat, angle: { from: -8, to: 8 }, duration: 120, yoyo: true, onComplete: () => this.cat.setAngle(0) });
  }

  hitDrum(){
    if (this.done) return;
    const U = unit(this).U;
    playNote(0, "drum");
    this.tweens.add({ targets: this.drum, scaleY: 0.85, scaleX: 1.1, duration: 70, yoyo: true, ease: "Quad.easeOut" });
    ring(this, this.drum.x, this.drum.y - U * 3, U, 0xffffff, 3);
    this.hero.jump(this.hh * 0.08, { quiet: true, up: 120, down: 110 });
    if (!window.__lite) this.cameras.main.shake(60, 0.002);
    this.idle.poke();
    if (this.P.mode === "bebas" && this.rec.length < 64) this.rec.push({ t: this.time.now - this.t0, i: -1 });
    if (this.P.mode === "bebas") this.freeTap();
  }

  catSing(){
    if (this.done) return;
    playNote(this.lastNote + 12, "sing");
    this.cat.setTexture("catOrangeHappy");
    this.tweens.add({ targets: this.cat, scaleY: this.cat.scaleY * 1.12, duration: 160, yoyo: true, onComplete: () => this.cat.setTexture("catOrange") });
    this.floatNote(this.cat.x, this.cat.y - this.cat.displayHeight, 0xFF8FB1);
    this.idle.poke();
    if (this.P.mode === "bebas") this.freeTap();
  }

  // ---------- main bebas ----------
  freeTap(){
    this.taps++;
    const per = Math.ceil(this.P.taps / this.parts);
    if (this.taps % per === 0 && this.got < this.parts){
      this.dots.fill(this.got++);
      this.talk(pick(["Lagumu bagus sekali!", "Wah, nadanya indah!", "Ayo terus, kamu pemusik hebat!", "Super L ikut berjoget!"]));
      if (this.got >= this.parts){ this.finishing = true; this.time.delayedCall(400, () => this.finish()); }
    }
  }

  // ---------- dengar lalu tirukan ----------
  newSeq(){
    if (this.done) return;
    const top = this.P.top, len = this.P.len, seq = [];
    while (seq.length < len){ const v = (Math.random() * top) | 0; if (seq.length && v === seq[seq.length - 1] && Math.random() < 0.6) continue; seq.push(v); }
    this.seq = seq; this.at = 0;
    this.playSeq();
  }
  playSeq(){
    this.busy = true; this.turn = false;
    this.hero.setFace("happy");
    this.seq.forEach((v, k) => this.time.delayedCall(k * 620, () => {
      if (this.done) return;
      this.tapBar(v, false);
      const b = this.bars[v];
      b.halo.setAlpha(1); this.tweens.add({ targets: b.halo, alpha: 0, duration: 520 });
    }));
    this.time.delayedCall(this.seq.length * 620 + 250, () => {
      if (this.done) return;
      this.busy = false; this.turn = true; this.at = 0;
      this.talk("Giliranmu!", { force: true });
    });
  }
  copyTap(i){
    if (!this.turn || this.busy) return;
    if (i === this.seq[this.at]){
      this.at++;
      if (this.at >= this.seq.length){
        this.turn = false;
        sfx.good(this.got + 2);
        this.dots.fill(this.got++);
        this.pal.react("happy");
        speak(pick([`Pas sekali! ${this.seq.length > 2 ? "Kamu ingat semua nadanya!" : "Sama persis!"}`, "Hebat, sama dengan lagunya!", "Telingamu tajam!"]));
        if (this.got >= this.parts){ this.finishing = true; return this.time.delayedCall(500, () => this.finish()); }
        this.time.delayedCall(1500, () => this.newSeq());
      }
    } else {
      // Salah: tidak ada hukuman. Bunyi lembut, lalu nadanya diulang supaya anak bisa mendengar lagi.
      this.mistakes++; this.turn = false;
      sfx.oops();
      this.talk("Hmm, dengarkan lagi ya.", { force: true });
      this.time.delayedCall(900, () => this.playSeq());
    }
  }

  // ---------- main lagu bersama ----------
  showNext(){
    this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
    const want = this.song.parts[this.part][this.k], b = this.bars[want];
    this.tweens.add({ targets: b.halo, alpha: { from: 1, to: 0.25 }, duration: 380, yoyo: true, repeat: -1 });
    this.want = want; this.missRun = 0;
  }
  songTap(i){
    if (!this.turn) return;
    if (i !== this.want){
      // Nada lain tetap berbunyi (ini musik), tapi lagunya menunggu bilah yang menyala.
      this.misses++; this.missRun++;
      if (this.missRun >= 2) this.hint();
      return;
    }
    this.k++;
    const part = this.song.parts[this.part];
    if (this.k >= part.length){
      this.turn = false;
      this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
      sfx.good(this.part + 2);
      this.dots.fill(this.got++);
      this.part++; this.k = 0;
      if (this.part >= this.song.parts.length){ this.finishing = true; return this.time.delayedCall(400, () => this.finish()); }
      this.talk(pick(["Satu bagian selesai! Lanjut!", "Merdu sekali!", "Ayo bagian berikutnya!"]), { force: true });
      this.time.delayedCall(1100, () => { this.turn = true; this.showNext(); });
    } else this.showNext();
  }

  hint(){
    if (this.done || this.busy) return;
    const U = unit(this).U, m = this.P.mode;
    let i = 3;
    if (m === "ikuti"){ if (!this.turn) return; i = this.seq[this.at]; this.talk("Ketuk bilah yang tadi berbunyi!", { force: true }); }
    else if (m === "lagu"){ if (!this.turn) return; i = this.want; if (this.P.hand === false && this.missRun < 2){ this.talk("Ketuk bilah yang menyala!", { force: true }); return; } this.talk("Ketuk bilah yang menyala!", { force: true }); }
    else { i = (Math.random() * 8) | 0; this.talk("Ketuk bilahnya, tung ting tung!", { force: true }); }
    if (this.hand) this.hand.destroy();
    const b = this.bars[i];
    this.hand = hintHand(this, U).setPosition(b.x + U * 2, b.y + U * 2).setDepth(60);
    this.time.delayedCall(3500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  // Akhir ronde: lagu anak diputar ulang (paling lama sekitar 6 detik) sambil semua berjoget, lalu perayaan.
  // Ketuk di mana saja untuk langsung ke perayaan.
  finish(){
    if (this.done) return;
    this.busy = true; this.turn = false;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
    musicLift(2);
    const MAX = 5000;
    const song = this.P.mode === "lagu" ? this.song.parts.flat().map((i, k) => ({ t: k * 380, i })).filter(n => n.t <= MAX) : this.replayList(MAX);
    speak(this.P.mode === "lagu" ? `${this.song.name}! Dengarkan lagumu!` : "Dengarkan lagumu!");
    const start = 600;
    this.done = true; this.replaying = true;
    const timers = song.map(n => this.time.delayedCall(start + n.t, () => { if (this.replaying) n.i < 0 ? this.replayDrum() : this.tapBar(n.i, false); }));
    let ended = false;
    const wrap = () => {
      if (ended) return; ended = true;
      this.replaying = false;
      timers.forEach(t => t.remove(false)); endT.remove(false);
      this.input.off("pointerdown", skip);
      this.hero.jump(this.hh * 0.2, { face: "happy" }); this.pal.jump(this.hh * 0.2, { face: "happy", quiet: true });
      burst(this, this.hero.x, this.hero.y - this.hh, unit(this).U, COLOR.kuning, 12);
      const m = this.P.mode;
      const stars = m === "ikuti" ? (this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1) : 3;
      endRound(this, "musik", stars, stars >= 2 ? "win" : "ok", { count: this.got, mode: m, song: this.song ? this.song.name : "" }, 400);
    };
    this.skipReplay = wrap;
    const skip = () => { if (this.replaying) wrap(); };
    const end = start + (song.length ? song[song.length - 1].t : 0) + 300;
    const endT = this.time.delayedCall(end, wrap);
    // Ketukan yang menutup ronde tidak ikut melewati: lewati baru aktif sedikit setelah putar ulang dimulai.
    this.time.delayedCall(400, () => { if (this.replaying) this.input.on("pointerdown", skip); });
    this.events.once("shutdown", () => this.input.off("pointerdown", skip));
  }
  // Pukulan drum anak (mode bebas) ikut diputar ulang.
  replayDrum(){
    playNote(0, "drum");
    this.tweens.add({ targets: this.drum, scaleY: 0.85, scaleX: 1.1, duration: 70, yoyo: true, ease: "Quad.easeOut" });
  }
  // Ketukan anak diputar ulang dengan irama aslinya, dipadatkan supaya paling lama sekitar 6 detik.
  replayList(max = 6000){
    const r = this.rec.slice(-16);
    if (!r.length) return [];
    const out = [];
    let t = 0;
    r.forEach((n, k) => { if (k) t += Math.min(600, Math.max(160, n.t - r[k - 1].t)); out.push({ t, i: n.i }); });
    const f = t > max ? max / t : 1;
    return out.map(n => ({ t: n.t * f, i: n.i }));
  }

  // Tombol Rumah saat lagu akhir diputar ulang: ronde sudah dimenangkan, jadi hasilnya selalu disimpan dan perayaan tampil.
  leave(){
    // Rumah ditekan di jeda pendek antara ronde selesai dan putar ulang: kemenangan tetap disimpan, langsung ke perayaan.
    if (this.finishing && !this.done){ this.finish(); if (this.skipReplay) return this.skipReplay(); }
    if (this.replaying && this.skipReplay) return this.skipReplay();
    if (this.done) return;
    this.done = true; goTo(this, "levels", { mission: "musik" });
  }

  ujiStatus(){ return `musik t${this.tier} L${this.level} ${this.P.mode} dapat=${this.got}/${this.parts} ketuk=${this.taps} salah=${this.mistakes} giliran=${this.turn}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const m = this.P.mode;
    if (m === "bebas") return this.tapBar((Math.random() * 8) | 0, true);
    if (!this.turn) return;
    if (m === "ikuti") return this.tapBar(Math.random() < 0.08 ? (this.seq[this.at] + 1) % 8 : this.seq[this.at], true);
    this.tapBar(Math.random() < 0.1 ? (this.want + 2) % 8 : this.want, true);
  }
}
