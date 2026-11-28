// Misi Kartu Ingat: kartu dibagikan di meja, gambarnya dibuka sebentar, lalu ditutup. Anak membalik dua kartu.
// Gambar yang sama: kedua kartu melompat, gambarnya hidup dan namanya diucapkan. Beda: kartu menggeleng lalu tertutup lagi.
// Dari game lama Ingat Kartu (4 sampai 12 kartu), dibuat dengan kartu yang berbalik sungguhan dan gambar yang hidup.
// Tidak ada gagal: kartu yang tidak cocok hanya mengurangi bintang.
import { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti } from "../core/ui.js";
import { sfx, retro, speak, pick, hush, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { isDuo, turnMarker, starPile, duoEndLine, DUO_NAMES } from "../core/duo.js";

// pairs: pasangan kartu. preview: lama semua kartu dibuka di awal (ms). rounds: jumlah meja per level.
export const TIERS = [
  { pairs: 2, preview: 2600, rounds: 2 },
  { pairs: 3, preview: 2200, rounds: 2 },
  { pairs: 4, preview: 1800, rounds: 2 },
  { pairs: 5, preview: 1200, rounds: 1 },
  { pairs: 6, preview: 0, rounds: 1 }
];
const STEP = P => P.preview > 0 ? { ...P, preview: Math.max(0, P.preview - 800) } : { ...P, pairs: P.pairs + 1 };
export const CARDS = [
  { key: "fruit_jeruk", name: "jeruk" }, { key: "fruit_apel", name: "apel" }, { key: "fruit_pisang", name: "pisang" },
  { key: "fruit_anggur", name: "anggur" }, { key: "fruit_pir", name: "pir" },
  { key: "catOrange", happy: "catOrangeHappy", name: "kucing oranye", meow: true },
  { key: "catWhite", happy: "catWhiteHappy", name: "kucing putih", meow: true },
  { key: "catBlack", happy: "catBlackHappy", name: "kucing hitam", meow: true },
  { key: "duck", happy: "duckHappy", name: "bebek" }, { key: "butterfly", name: "kupu-kupu" },
  { key: "ball", name: "bola" }, { key: "balloonN_merah", name: "balon merah" }, { key: "balloonN_biru", name: "balon biru" },
  { key: "sun", name: "matahari" }, { key: "tree", name: "pohon" }, { key: "marsHappy", name: "Super Mars" }
];
const LINE = COLOR.garis;

// Kisi meja: jumlah kolom yang membuat kartu paling besar di area itu.
export function bestGrid(n, aw, ah, ratio = 1.3){
  let best = null;
  for (let cols = 1; cols <= n; cols++){
    const rows = Math.ceil(n / cols), w = Math.min(aw / cols * 0.86, ah / rows * 0.86 / ratio);
    if (!best || w > best.w) best = { cols, rows, w, h: w * ratio };
  }
  return best;
}

export class Kartu extends Phaser.Scene {
  constructor(){ super("kartu"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "kartu", TIERS, STEP);
    this.firstTime = d.wins.kartu === 0;
    this.round = 0; this.misses = 0; this.done = false; this.busy = true; this.hand = null; this.cards = []; this.open = [];
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Ruang keluarga: dinding hangat, jendela bulan, meja kayu dengan taplak.
    sky(this, 0xFFE9C9, 0xFFD9A8);
    const g = this.add.graphics();
    g.fillStyle(0xFFFFFF, 0.25); for (let x = 0; x < W; x += U * 8) g.fillRect(x, 0, U * 4, H);
    const wx = landscape ? W * 0.88 : W * 0.85, wy = landscape ? H * 0.2 : U * 26;
    g.fillStyle(0x2B3A7A, 1); g.fillRoundedRect(wx - U * 8, wy - U * 8, U * 16, U * 16, U * 2);
    g.fillStyle(0xFFF2B0, 1); g.fillCircle(wx + U * 2, wy - U * 2, U * 3.5);
    g.fillStyle(0x2B3A7A, 1); g.fillCircle(wx + U * 3.5, wy - U * 3, U * 3);
    g.fillStyle(0xFFFFFF, 1); for (const [sx, sy] of [[-5, -4], [-2, 4], [4, 5]]) g.fillCircle(wx + U * sx, wy + U * sy, U * 0.5);
    g.lineStyle(U * 0.8, 0xFFFFFF, 1); g.strokeRoundedRect(wx - U * 8, wy - U * 8, U * 16, U * 16, U * 2); g.lineBetween(wx, wy - U * 8, wx, wy + U * 8); g.lineBetween(wx - U * 8, wy, wx + U * 8, wy);
    g.lineStyle(U * 0.5, LINE, 1); g.strokeRoundedRect(wx - U * 8.4, wy - U * 8.4, U * 16.8, U * 16.8, U * 2);

    let area;
    if (landscape) area = { x0: W * 0.2, y0: H * 0.17, x1: W * 0.84, y1: H * 0.96 };
    else area = { x0: U * 4, y0: U * 19, x1: W - U * 4, y1: H * 0.8 };
    this.area = area;
    // Meja: taplak kotak-kotak di bawah kartu.
    const t = this.add.graphics();
    t.fillStyle(0xC98A4B, 1); t.fillRoundedRect(area.x0 - U * 2, area.y0 - U * 1, area.x1 - area.x0 + U * 4, area.y1 - area.y0 + U * 1, U * 3);
    t.fillStyle(0xFFF4E0, 1); t.fillRoundedRect(area.x0, area.y0 + U, area.x1 - area.x0, area.y1 - area.y0 - U * 2, U * 2);
    t.fillStyle(0xFFB5B5, 0.45);
    for (let x = area.x0, i = 0; x < area.x1; x += U * 5, i++) t.fillRect(x, area.y0 + U, U * 2.5, area.y1 - area.y0 - U * 2);
    for (let y = area.y0 + U, i = 0; y < area.y1 - U; y += U * 5, i++) t.fillRect(area.x0, y, area.x1 - area.x0, U * 2.5);
    t.lineStyle(U * 0.5, LINE, 1); t.strokeRoundedRect(area.x0 - U * 2, area.y0 - U * 1, area.x1 - area.x0 + U * 4, area.y1 - area.y0 + U * 1, U * 3);

    const mh = U * (landscape ? 24 : 15), footY = landscape ? H * 0.97 : H * 0.985;
    this.mars = rig(this, "mars", landscape ? U * 11 : W * 0.2, footY, mh).setDepth(10);
    this.kid = rig(this, "kid", landscape ? W - U * 10 : W * 0.8, footY, mh * 0.8).setDepth(10);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Cari dua gambar yang sama!", { force: true }); });

    // Mode berdua: Super L (anak) dan Mars (Ayah atau Ibu) bergiliran. Cocok: boleh membalik lagi. Beda: giliran pindah.
    // Pasangan yang ketemu terbang ke tumpukan pemainnya.
    this.duo = isDuo(this, "kartu");
    this.who = 0; this.score = [0, 0];
    if (this.duo){
      this.marker = turnMarker(this, U);
      // Tumpukan bintang: di atas kepala (layar lebar, di atas panah giliran) atau di samping kaki (layar tegak).
      const at = (c, dir) => landscape ? [c.x, footY - mh * 1.85] : [c.x + dir * mh * 0.95, footY - U * 7];
      this.piles = [
        starPile(this, ...at(this.kid, -1), U, DUO_NAMES[0], "#FFD23F", -1),
        starPile(this, ...at(this.mars, 1), U, DUO_NAMES[1], "#FF8A1F", 1)
      ];
      this.kid.hitArea(); this.kid.on("pointerdown", () => this.kid.react("happy"));
    }

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 7000);
    this.time.delayedCall(500, () => this.deal());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- membagikan kartu ----------
  deal(){
    const { U } = unit(this);
    const P = this.P, a = this.area;
    let pool = Phaser.Utils.Array.Shuffle(CARDS.slice());
    if (this.firstTime && this.round === 0){ pool = [CARDS[0], ...pool.filter(o => o !== CARDS[0])]; }
    const pics = pool.slice(0, P.pairs);
    const deck = Phaser.Utils.Array.Shuffle([...pics, ...pics]);
    const grid = bestGrid(deck.length, a.x1 - a.x0, a.y1 - a.y0);
    this.cw = grid.w; this.ch = grid.h;
    const cellW = (a.x1 - a.x0) / grid.cols, cellH = (a.y1 - a.y0) / grid.rows;
    this.found = 0; this.open = [];
    this.cards = deck.map((pic, i) => {
      const r = Math.floor(i / grid.cols), k = i % grid.cols, inRow = Math.min(grid.cols, deck.length - r * grid.cols);
      const x = (a.x0 + a.x1) / 2 + (k - (inRow - 1) / 2) * cellW, y = a.y0 + cellH * (r + 0.5);
      const c = this.makeCard(pic, x, y);
      // Kartu meluncur dari tumpukan di tangan Mars ke meja.
      c.setPosition(this.mars.x, this.mars.y - this.mh * 0.5).setScale(0.3).setAngle(-30);
      this.tweens.add({ targets: c, x, y, scale: 1, angle: (Math.random() - 0.5) * 6, duration: 420, delay: 120 * i, ease: "Cubic.easeOut", onStart: () => sfx.whoosh() });
      return c;
    });
    const dealt = 120 * deck.length + 450;
    if (this.round === 0) this.talk(this.firstTime ? "Ayo main kartu ingat! Cari dua gambar yang sama." : pick(["Kartunya dibagikan! Siap mengingat?", "Ayo cari pasangannya!"]), { force: true });
    if (P.preview > 0){
      // Semua kartu dibuka sebentar: anak mengingat letaknya.
      this.time.delayedCall(dealt, () => {
        this.cards.forEach((c, i) => this.time.delayedCall(i * 40, () => this.flip(c, true, true)));
        this.talk("Ingat-ingat, ya!", { force: true });
      });
      this.time.delayedCall(dealt + 400 + P.preview, () => {
        this.cards.forEach((c, i) => this.time.delayedCall(i * 40, () => this.flip(c, false, true)));
        this.time.delayedCall(450, () => this.start());
      });
    } else this.time.delayedCall(dealt, () => this.start());
  }
  start(){
    this.busy = false;
    this.idle.poke();
    if (this.duo) this.setTurn(this.round === 0 ? 0 : this.who, true);
    if (this.firstTime && this.round === 0) this.time.delayedCall(800, () => this.hint());
  }

  makeCard(pic, x, y){
    const U = unit(this).U, w = this.cw, h = this.ch;
    const c = this.add.container(x, y).setDepth(5);
    const shadow = this.add.graphics(); shadow.fillStyle(LINE, 0.18); shadow.fillRoundedRect(-w / 2 + U * 0.6, -h / 2 + U, w, h, U * 2);
    // Punggung kartu: oranye dengan bintang dan titik.
    const back = this.add.container(0, 0);
    const bg = this.add.graphics();
    bg.fillStyle(0xFF8A1F, 1); bg.fillRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    bg.fillStyle(0xFFB347, 1); for (let yy = -h / 2 + w * 0.15; yy < h / 2; yy += w * 0.3) for (let xx = -w / 2 + w * 0.15; xx < w / 2; xx += w * 0.3) bg.fillCircle(xx, yy, w * 0.05);
    bg.lineStyle(U * 0.5, 0xFFFFFF, 1); bg.strokeRoundedRect(-w / 2 + U * 1.2, -h / 2 + U * 1.2, w - U * 2.4, h - U * 2.4, U * 1.4);
    bg.lineStyle(U * 0.55, LINE, 1); bg.strokeRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    const st = this.add.star(0, 0, 5, w * 0.13, w * 0.28, 0xFFD23F).setStrokeStyle(U * 0.45, LINE);
    back.add([bg, st]);
    this.tweens.add({ targets: st, angle: 360, duration: 6000 + Math.random() * 2000, repeat: -1 });
    // Muka kartu: putih dengan gambar.
    const face = this.add.container(0, 0).setVisible(false);
    const fg = this.add.graphics();
    fg.fillStyle(0xFFFFFF, 1); fg.fillRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    fg.lineStyle(U * 0.55, LINE, 1); fg.strokeRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    const img = fit(this.add.image(0, 0, pic.key), Math.min(h * 0.62, w * 0.9));
    if (img.displayWidth > w * 0.85) img.setScale(img.scale * w * 0.85 / img.displayWidth);
    face.add([fg, img]);
    c.add([shadow, back, face]);
    c.back = back; c.face = face; c.img = img; c.pic = pic; c.up = false; c.matched = false;
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.tap(c));
    // Kartu tertutup bernapas pelan supaya meja terasa hidup.
    c.breath = this.tweens.add({ targets: back, scale: 1.025, duration: 1100 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 900 });
    return c;
  }

  // Membalik kartu: menyempit, ganti sisi, melebar lagi.
  flip(c, up, quiet){
    if (!c.active || c.up === up) return;
    c.up = up;
    if (!quiet) sfx.pick();
    const lift = unit(this).U * 2;
    this.tweens.add({ targets: c, scaleX: 0, y: c.y - lift, duration: 120, ease: "Quad.easeIn", onComplete: () => {
      c.back.setVisible(!up); c.face.setVisible(up);
      this.tweens.add({ targets: c, scaleX: 1, y: c.y + lift, duration: 140, ease: "Quad.easeOut" });
    } });
  }

  tap(c){
    if (this.done || this.busy || c.up || c.matched || this.open.length >= 2) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    c.seen = true;
    this.flip(c, true);
    this.open.push(c);
    if (this.open.length === 1){ if (this.firstTime && Math.random() < 0.5) this.talk(`${cap(c.pic.name)}! Mana yang sama?`); return; }
    const [a, b] = this.open;
    this.busy = true;
    if (a.pic === b.pic) this.time.delayedCall(350, () => this.match(a, b));
    else this.time.delayedCall(950, () => this.miss(a, b));
  }

  match(a, b){
    const U = unit(this).U;
    this.open = []; this.found++;
    for (const c of [a, b]){
      c.matched = true; c.disableInteractive(); c.setDepth(8);
      this.tweens.add({ targets: c, y: c.y - U * 4, scale: 1.12, duration: 200, yoyo: true, ease: "Quad.easeOut" });
      burst(this, c.x, c.y, U, COLOR.kuning, 7);
      // Gambarnya hidup: wajah gembira, bergoyang.
      if (c.pic.happy) c.img.setTexture(c.pic.happy);
      this.tweens.add({ targets: c.img, angle: { from: -10, to: 10 }, duration: 260, yoyo: true, repeat: 3, ease: "Sine.easeInOut", onComplete: () => c.img.setAngle(0) });
      // Bingkai emas tanda sudah ketemu.
      const gl = this.add.graphics(); gl.lineStyle(U * 0.9, 0xFFD23F, 1); gl.strokeRoundedRect(-this.cw / 2 - U * 0.6, -this.ch / 2 - U * 0.6, this.cw + U * 1.2, this.ch + U * 1.2, U * 2.4);
      c.addAt(gl, 1);
    }
    retro("benar", { fallback: () => sfx.snap() });
    if (a.pic.meow) this.time.delayedCall(200, () => sfx.meow());
    if (this.duo){
      // Pasangan terbang ke tumpukan pemain yang menemukannya; pemain itu boleh membalik lagi.
      const p = this.who, pile = this.piles[p], who = p ? this.mars : this.kid;
      this.score[p]++;
      who.react("happy");
      for (const c of [a, b]) this.time.delayedCall(650, () => {
        if (!c.active) return;
        this.tweens.add({ targets: c, x: pile.x, y: pile.y - U * 4, scale: 0.25, angle: 20, duration: 420, ease: "Cubic.easeIn", onComplete: () => { c.setVisible(false); } });
      });
      this.time.delayedCall(1050, () => pile.add1(pile.x, pile.y - U * 4));
      if (this.found < this.P.pairs) this.talk(`${DUO_NAMES[p]} dapat ${a.pic.name}! Ayo ${DUO_NAMES[p]}, buka lagi!`, { force: true });
      if (this.found >= this.P.pairs) return this.time.delayedCall(1200, () => this.boardDone());
      this.time.delayedCall(700, () => { this.busy = false; });
      return;
    }
    this.kid.react("happy");
    const pairs = this.P.pairs;
    if (this.found >= pairs) return this.time.delayedCall(600, () => this.boardDone());
    this.talk(pick([`Dua ${a.pic.name}! Cocok!`, `Hore, ${a.pic.name} ketemu temannya!`, "Sama! Pintar!"]), { force: true });
    this.time.delayedCall(450, () => { this.busy = false; });
  }

  miss(a, b){
    this.misses++;
    this.open = [];
    retro("salah", { vol: 0.8, fallback: () => sfx.boing() }); this.events.emit("miss");
    for (const c of [a, b]) this.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => c.setAngle(0) });
    if (this.duo){
      this.time.delayedCall(700, () => this.setTurn(1 - this.who));
    } else {
      if (Math.random() < 0.35) this.mars.react("no");
      if (this.misses % 3 === 1) this.talk(pick(["Belum sama. Ingat letaknya, ya!", "Hmm, beda. Coba lagi!"]), { force: true });
    }
    this.time.delayedCall(320, () => { this.flip(a, false, true); this.flip(b, false, true); });
    this.time.delayedCall(this.duo ? 900 : 650, () => { this.busy = false; });
  }

  // Giliran berpindah: penanda melompat ke pemain berikutnya dan namanya dipanggil.
  setTurn(p, first){
    this.who = p;
    const c = p ? this.mars : this.kid;
    this.marker.to(c);
    c.jump(c.rigH * 0.15, { face: "happy", quiet: true });
    this.talk(first ? `${DUO_NAMES[p]} duluan! Balik dua kartu.` : pick([`Giliran ${DUO_NAMES[p]}!`, `Sekarang ${DUO_NAMES[p]}!`]), { force: true });
  }

  // Semua pasangan ketemu: kartu melompat bergelombang, lalu terbang dari meja.
  boardDone(){
    const { U, H } = unit(this);
    this.dots.fill(this.round);
    sfx.cheer(); confetti(this, U, 36);
    if (this.duo){ this.piles.forEach(p => p.cheer()); speak(this.round + 1 >= this.P.rounds ? duoEndLine(this.score[0], this.score[1]) : "Semua kartu ketemu! Meja berikutnya!", { interrupt: true }); }
    else speak(pick(["Semua kartu ketemu pasangannya!", `Hore! ${cap(angka(this.P.pairs))} pasang ketemu semua!`]), { interrupt: true });
    this.mars.jump(this.mh * 0.3, { face: "happy" });
    this.time.delayedCall(200, () => this.kid.react("win"));
    this.cards.forEach((c, i) => this.time.delayedCall(i * 70, () => { sfx.count(Math.min(10, i + 1)); this.tweens.add({ targets: c, y: c.y - U * 5, duration: 160, yoyo: true, ease: "Quad.easeOut" }); }));
    const wait = this.cards.length * 70 + (this.duo ? 2600 : 1300);
    this.time.delayedCall(wait, () => {
      this.round++;
      this.cards.forEach((c, i) => this.tweens.add({ targets: c, y: H + this.ch, angle: (i % 2 ? 1 : -1) * 40, duration: 500, delay: i * 40, ease: "Back.easeIn", onComplete: () => c.destroy() }));
      if (this.round >= this.P.rounds) return this.time.delayedCall(500, () => this.finish());
      this.time.delayedCall(700, () => this.deal());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const per = this.P.pairs * this.P.rounds;
    const stars = this.misses <= per ? 3 : this.misses <= per * 2 ? 2 : 1;
    if (this.duo){ this.marker.hide(); this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win")); }
    endRound(this, "kartu", this.duo ? 3 : stars, this.duo || stars >= 2 ? "win" : "ok", { count: per, pairs: this.P.pairs, duo: this.duo ? this.score.slice() : null }, this.duo ? 2200 : 1200);
  }

  // Petunjuk: satu kartu dari pasangan yang belum ketemu berkilau dan sedikit mengintip.
  hint(){
    if (this.done || this.busy) return;
    const U = unit(this).U;
    const first = this.open[0];
    const c = first ? this.cards.find(o => o !== first && o.pic === first.pic) : this.cards.find(o => !o.matched);
    if (!c) return;
    this.talk(first ? `Di mana ${first.pic.name} yang satu lagi?` : "Ketuk satu kartu!", { force: true });
    if (first){
      // Kartu pasangannya mengintip sebentar (terbuka sedikit lalu tertutup).
      this.tweens.add({ targets: c, scaleX: 0.15, duration: 150, yoyo: true, hold: 300, onYoyo: () => { c.face.setVisible(true); c.back.setVisible(false); }, onComplete: () => { if (!c.up){ c.face.setVisible(false); c.back.setVisible(true); } } });
    }
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h; h.setPosition(c.x, c.y);
    this.time.delayedCall(2400, () => { if (this.hand === h){ h.destroy(); this.hand = null; } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "kartu" }); }

  ujiStatus(){ return `kartu${this.duo ? " berdua giliran=" + DUO_NAMES[this.who] + " skor=" + this.score.join(":") : ""} t${this.tier} L${this.level} pasang=${this.found || 0}/${this.P.pairs} kartu=${this.cards.length} ronde=${this.round}/${this.P.rounds} salah=${this.misses} buka=${this.open.length}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const left = this.cards.filter(c => !c.matched && !c.up);
    if (!left.length) return;
    if (this.open.length === 0) return this.tap(left[0]);
    const a = this.open[0];
    const mate = left.find(c => c.pic === a.pic);
    const other = left.find(c => c.pic !== a.pic);
    this.tap(other && Math.random() < 0.25 ? other : mate);
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
