// Misi Puzzle Ajaib: gambar terpotong-potong melayang di nampan. Anak menyeret potongan ke bingkai.
// Potongan yang pas berbunyi "klik" dan menempel; kalau semua sudah terpasang, gambarnya hidup (melompat, tersenyum).
// Dari game lama Puzzle Belahan (pasangkan belahan kiri-kanan), dibuat bertingkat sampai 9 potong.
// Tidak ada gagal: potongan yang tidak cocok melayang pulang ke nampan, hanya bintang yang berkurang.
import { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti } from "../core/ui.js";
import { sfx, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo } from "../core/anim.js";
import { ART } from "../core/art.js";

// Phaser membaca data URI sebagai base64.
const svg64 = k => "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(ART[k].svg)));
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// cols x rows: potongan. extra: potongan pengecoh dari gambar lain. ghost: bayangan gambar di bingkai (petunjuk).
// rounds: jumlah gambar per level. snap: seberapa dekat potongan harus dilepas (dibanding ukuran potongan).
export const TIERS = [
  { cols: 2, rows: 1, extra: 0, ghost: 0.28, rounds: 3, snap: 0.75 },
  { cols: 2, rows: 1, extra: 1, ghost: 0.22, rounds: 3, snap: 0.65, mixSplit: true },
  { cols: 2, rows: 2, extra: 0, ghost: 0.2, rounds: 2, snap: 0.55 },
  { cols: 3, rows: 2, extra: 1, ghost: 0.12, rounds: 2, snap: 0.5 },
  { cols: 3, rows: 3, extra: 1, ghost: 0, rounds: 2, snap: 0.45 }
];
const STEP = P => P.extra === 0 && P.rows === 1 ? { ...P, rounds: P.rounds + 1 } : { ...P, extra: P.extra + 1 };
// Gambar puzzle: tekstur yang sudah ada di game, warna kartu latar, dan wajah gembira bila ada.
export const PICS = [
  { key: "fruit_jeruk", name: "jeruk", bg: 0xFFE2B8 },
  { key: "fruit_apel", name: "apel", bg: 0xFFD3D3 },
  { key: "fruit_pisang", name: "pisang", bg: 0xFFF3B0 },
  { key: "fruit_anggur", name: "anggur", bg: 0xE6D8FF },
  { key: "fruit_pir", name: "pir", bg: 0xDDF5C2 },
  { key: "catOrange", happy: "catOrangeHappy", name: "kucing oranye", bg: 0xCFEAFF, meow: true },
  { key: "catWhite", happy: "catWhiteHappy", name: "kucing putih", bg: 0xFFD9E6, meow: true },
  { key: "catBlack", happy: "catBlackHappy", name: "kucing hitam", bg: 0xFFF0C2, meow: true },
  { key: "duck", happy: "duckHappy", name: "bebek", bg: 0xC9F0F2 },
  { key: "butterfly", name: "kupu-kupu", bg: 0xE2F7D4 },
  { key: "marsHappy", name: "Super Mars", bg: 0xFFE7C2 },
  { key: "engine", name: "kereta", bg: 0xD8ECFF },
  { key: "sun", name: "matahari", bg: 0xCDEBFF },
  { key: "tree", name: "pohon jeruk", bg: 0xE4F6D2 }
];
const LINE = COLOR.garis;

// Bagi bingkai F x F menjadi potongan; tiap potongan tahu baris, kolom dan kotaknya.
export function cutPieces(cols, rows, F){
  const pw = F / cols, ph = F / rows, out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ c, r, x: c * pw, y: r * ph, w: pw, h: ph });
  return out;
}

export class Puzzle extends Phaser.Scene {
  constructor(){ super("puzzle"); }

  // Gambar puzzle dibuat ulang dalam resolusi besar supaya tetap tajam saat memenuhi bingkai.
  preload(){
    const S = Math.ceil(Math.min(1400, Math.min(this.scale.width, this.scale.height) * 0.72));
    for (const p of PICS) for (const k of [p.key, p.happy]){
      if (!k || !ART[k] || this.textures.exists("pz_" + k)) continue;
      const r = ART[k].h / ART[k].w;
      this.load.svg("pz_" + k, svg64(k), r > 1 ? { width: Math.ceil(S / r), height: S } : { width: S, height: Math.ceil(S * r) });
    }
  }
  big(k){ return this.textures.exists("pz_" + k) ? "pz_" + k : k; }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "puzzle", TIERS, STEP);
    this.firstTime = d.wins.puzzle === 0;
    this.round = 0; this.mistakes = 0; this.done = false; this.busy = true; this.hand = null; this.pieces = [];
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Ruang bermain: dinding pastel berbintik, karpet bundar, rak mainan.
    sky(this, 0xFFF1DC, 0xFFE2C2);
    const g = this.add.graphics();
    g.fillStyle(0xFFFFFF, 0.35); for (let i = 0; i < 30; i++) g.fillCircle(((i * 0.37) % 1) * W, ((i * 0.61) % 1) * H * 0.7, U * (0.6 + (i % 3) * 0.3));
    g.fillStyle(0xF4C9A0, 1); g.fillRect(0, H * 0.86, W, H * 0.14);
    g.fillStyle(0xA8D8F0, 1); g.fillEllipse(W / 2, H * 0.95, W * 0.9, H * 0.12);
    g.fillStyle(0xC9E9F8, 1); g.fillEllipse(W / 2, H * 0.95, W * 0.7, H * 0.08);

    // Bingkai dan nampan.
    let F, fx, fy, tray;
    if (landscape){
      F = Math.min(H * 0.66, W * 0.36); fx = W * 0.42; fy = H * 0.54;
      tray = { x0: W * 0.65, y0: H * 0.18, x1: W - U * 4, y1: H * 0.92 };
    } else {
      F = Math.min(W * 0.78, H * 0.42); fx = W / 2; fy = U * 20 + F / 2;
      tray = { x0: U * 4, y0: fy + F / 2 + U * 5, x1: W - U * 4, y1: H * 0.86 - U * 2 };
    }
    this.F = F; this.fx = fx; this.fy = fy; this.tray = tray;
    this.frame0 = { x: fx - F / 2, y: fy - F / 2 };
    const fr = this.add.graphics().setDepth(2);
    fr.fillStyle(LINE, 0.15); fr.fillRoundedRect(fx - F / 2 - U * 2 + U, fy - F / 2 - U * 2 + U * 1.5, F + U * 4, F + U * 4, U * 4);
    fr.fillStyle(0xC98A4B, 1); fr.fillRoundedRect(fx - F / 2 - U * 2, fy - F / 2 - U * 2, F + U * 4, F + U * 4, U * 4);
    fr.fillStyle(0xFFFDF6, 1); fr.fillRect(fx - F / 2, fy - F / 2, F, F);
    fr.lineStyle(U * 0.6, LINE, 1); fr.strokeRoundedRect(fx - F / 2 - U * 2, fy - F / 2 - U * 2, F + U * 4, F + U * 4, U * 4);
    // Paku hias di sudut bingkai.
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fr.fillStyle(0xFFD23F, 1).fillCircle(fx + sx * (F / 2 + U), fy + sy * (F / 2 + U), U * 0.9);
    this.slotG = this.add.graphics().setDepth(3);
    this.ghost = this.add.container(fx - F / 2, fy - F / 2).setDepth(3);

    const mh = U * (landscape ? 24 : 15), footY = landscape ? H * 0.95 : H * 0.97;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 9, footY, mh).setDepth(4);
    this.kid = rig(this, "kid", landscape ? U * 25 : W - U * 9, footY, mh * 0.8).setDepth(4);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Ayo pasang potongannya!", { force: true }); });

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5000);

    // Seret potongan.
    this.input.on("dragstart", (p, o) => this.lift(o));
    this.input.on("drag", (p, o, x, y) => { if (o.held){ o.x = x; o.y = y; this.moved(o, p); } });
    this.input.on("dragend", (p, o) => this.drop(o, p));

    this.order = Phaser.Utils.Array.Shuffle(PICS.slice());
    if (this.firstTime) this.order.sort((a, b) => (a.key === "fruit_jeruk" ? -1 : 0) - (b.key === "fruit_jeruk" ? -1 : 0));
    this.time.delayedCall(600, () => this.startPicture());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- satu gambar ----------
  startPicture(){
    const { U } = unit(this);
    const P = this.P, F = this.F;
    const pic = this.order[this.round % this.order.length];
    this.pic = pic;
    let cols = P.cols, rows = P.rows;
    if (P.mixSplit && Math.random() < 0.5){ cols = 1; rows = 2; }
    this.cols = cols; this.rows = rows;
    const cuts = cutPieces(cols, rows, F);
    // Gambar di dalam kartu: diperkecil supaya muat dengan sedikit pinggir.
    this.layout = this.fitPic(this.big(pic.key), F);

    // Petak sasaran: garis putus-putus, bayangan gambar samar sebagai petunjuk.
    this.ghost.removeAll(true);
    if (P.ghost > 0){
      const gb = this.add.graphics(); gb.fillStyle(pic.bg, P.ghost * 1.6); gb.fillRect(0, 0, F, F);
      const gi = this.picImage(this.big(pic.key), this.layout).setAlpha(P.ghost);
      this.ghost.add([gb, gi]);
      this.ghost.setAlpha(0); this.tweens.add({ targets: this.ghost, alpha: 1, duration: 400 });
    }
    this.drawSlots(cuts, null);

    // Potongan asli dan pengecoh dari gambar lain.
    const others = PICS.filter(o => o !== pic);
    const parts = cuts.map(cut => this.makePiece(pic, this.layout, cut, true));
    for (let i = 0; i < P.extra; i++){
      const o = pick(others), cut = pick(cuts);
      parts.push(this.makePiece(o, this.fitPic(this.big(o.key), F), cut, false));
    }
    this.pieces = parts;
    this.placed = 0; this.need = cuts.length;
    this.scatter(parts);
    this.busy = false;
    const first = this.round === 0;
    if (first) this.talk(this.firstTime ? "Gambarnya terpotong! Seret potongannya ke bingkai, ya." : pick(["Ayo susun puzzlenya!", "Potongannya ke mana, ya?"]), { force: true });
    else this.talk(pick(["Gambar baru! Ayo susun!", "Ini gambar apa, ya? Ayo pasang!"]), { force: true });
    if (this.firstTime && first) this.time.delayedCall(1400, () => this.hint());
  }

  fitPic(key, F){
    const tex = this.textures.get(key).getSourceImage();
    const k = Math.min(F * 0.86 / tex.width, F * 0.86 / tex.height);
    return { sc: k, x0: (F - tex.width * k) / 2, y0: (F - tex.height * k) / 2, tw: tex.width, th: tex.height };
  }
  picImage(key, L){ return this.add.image(L.x0, L.y0, key).setOrigin(0).setScale(L.sc); }

  drawSlots(cuts, filled){
    const U = unit(this).U, g = this.slotG, x0 = this.frame0.x, y0 = this.frame0.y;
    g.clear();
    g.lineStyle(U * 0.45, LINE, 0.35);
    for (const c of cuts){
      // Garis putus-putus di tepi tiap petak.
      const pts = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h], [c.x, c.y]];
      for (let i = 0; i < 4; i++){
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.floor(len / (U * 2.4)));
        for (let j = 0; j < n; j += 2) g.lineBetween(x0 + ax + (bx - ax) * j / n, y0 + ay + (by - ay) * j / n, x0 + ax + (bx - ax) * (j + 1) / n, y0 + ay + (by - ay) * (j + 1) / n);
      }
    }
  }

  // Potongan: kartu latar berwarna + bagian gambar yang dipotong, dengan bingkai tebal supaya mudah dilihat.
  makePiece(pic, L, cut, real){
    const U = unit(this).U;
    const c = this.add.container(0, 0).setDepth(20);
    const shadow = this.add.graphics(); shadow.fillStyle(LINE, 0.18); shadow.fillRoundedRect(-cut.w / 2 + U * 0.8, -cut.h / 2 + U * 1.2, cut.w, cut.h, U * 1.5);
    const bg = this.add.graphics(); bg.fillStyle(pic.bg, 1); bg.fillRect(-cut.w / 2, -cut.h / 2, cut.w, cut.h);
    c.add([shadow, bg]);
    // Bagian gambar: gambar utuh digeser lalu dipotong sesuai petak.
    const ix0 = Math.max(cut.x, L.x0), iy0 = Math.max(cut.y, L.y0);
    const ix1 = Math.min(cut.x + cut.w, L.x0 + L.tw * L.sc), iy1 = Math.min(cut.y + cut.h, L.y0 + L.th * L.sc);
    if (ix1 > ix0 && iy1 > iy0){
      const img = this.add.image(L.x0 - cut.x - cut.w / 2, L.y0 - cut.y - cut.h / 2, this.big(pic.key)).setOrigin(0).setScale(L.sc);
      img.setCrop((ix0 - L.x0) / L.sc, (iy0 - L.y0) / L.sc, (ix1 - ix0) / L.sc, (iy1 - iy0) / L.sc);
      c.add(img);
    }
    const edge = this.add.graphics(); edge.lineStyle(U * 0.55, LINE, 1); edge.strokeRect(-cut.w / 2, -cut.h / 2, cut.w, cut.h);
    c.add(edge);
    c.cut = cut; c.real = real; c.pic = pic; c.shadow = shadow; c.edge = edge;
    c.target = { x: this.frame0.x + cut.x + cut.w / 2, y: this.frame0.y + cut.y + cut.h / 2 };
    c.setSize(cut.w, cut.h);
    c.setInteractive({ useHandCursor: true, draggable: true });
    c.on("pointerdown", () => { c.downAt = this.time.now; });
    c.on("pointerup", () => { if (!c.wasDragged && !c.done && this.time.now - (c.downAt || 0) < 400) this.tapPiece(c); c.wasDragged = false; });
    return c;
  }

  // Potongan diacak di nampan, sedikit miring, lalu bergoyang pelan supaya terasa hidup.
  scatter(parts){
    const { U } = unit(this), t = this.tray;
    const n = parts.length, tw = t.x1 - t.x0, th = t.y1 - t.y0;
    const big = Math.max(parts[0].cut.w, parts[0].cut.h);
    let cols = 1, rows = n, sc = 1;
    for (let c = 1; c <= n; c++){
      const r = Math.ceil(n / c), s = Math.min(1, tw / c / (big * 1.15), th / r / (big * 1.15));
      if (s > sc * 1.001 || c === 1){ sc = s; cols = c; rows = r; }
    }
    this.trayScale = sc;
    const spots = [];
    for (let i = 0; i < n; i++){
      const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols);
      spots.push({ x: t.x0 + tw / 2 + (k - (inRow - 1) / 2) * tw / cols, y: t.y0 + th / 2 + (r - (rows - 1) / 2) * th / rows });
    }
    Phaser.Utils.Array.Shuffle(spots);
    parts.forEach((c, i) => {
      const s = spots[i];
      c.home = { x: s.x + (Math.random() - 0.5) * U * 2, y: s.y + (Math.random() - 0.5) * U * 2, a: (Math.random() - 0.5) * 16 };
      c.setPosition(c.home.x, -c.cut.h).setScale(sc).setAngle(c.home.a);
      // Potongan jatuh ke nampan satu per satu.
      this.tweens.add({ targets: c, y: c.home.y, duration: 500, delay: 80 * i, ease: "Bounce.easeOut", onStart: () => { if (i % 2 === 0) sfx.pop(); } });
      this.bob(c, 600 + 80 * i);
    });
  }
  bob(c, delay = 0){
    if (c.bobT) c.bobT.stop();
    const U = unit(this).U;
    c.bobT = this.tweens.add({ targets: c, angle: c.home.a + (Math.random() < 0.5 ? 4 : -4), y: c.home.y - U * 0.8, duration: 1100 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay });
  }

  // ---------- seret ----------
  lift(c){
    if (this.done || this.busy || c.done){ c.held = false; return; }
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    c.held = true; c.wasDragged = true;
    if (c.bobT){ c.bobT.stop(); c.bobT = null; }
    this.tweens.killTweensOf(c);
    c.setDepth(40);
    this.tweens.add({ targets: c, scale: 1.06, angle: 0, duration: 140, ease: "Back.easeOut" });
    c.shadow.setPosition(U2(this) * 1.2, U2(this) * 1.6);
    sfx.pick();
  }
  moved(c){
    // Petak sasaran berkilau saat potongan yang benar sudah dekat.
    const near = c.real && Phaser.Math.Distance.Between(c.x, c.y, c.target.x, c.target.y) < c.cut.w * this.P.snap;
    if (near !== c.near){ c.near = near; if (near) sfx.tick(); }
  }
  drop(c){
    if (!c.held) return;
    c.held = false;
    c.shadow.setPosition(0, 0);
    const P = this.P;
    const d = Phaser.Math.Distance.Between(c.x, c.y, c.target.x, c.target.y);
    const inFrame = Math.abs(c.x - this.fx) < this.F / 2 && Math.abs(c.y - this.fy) < this.F / 2;
    if (c.real && d < Math.max(c.cut.w, c.cut.h) * P.snap) return this.place(c);
    if (inFrame){
      // Salah tempat atau bukan potongan gambar ini: potongannya menggeleng lalu pulang.
      this.mistakes++;
      sfx.boing();
      this.mars.react("no");
      this.talk(c.real ? pick(["Hmm, bukan di situ. Coba tempat lain!", "Hampir! Cari tempat yang pas."]) : pick([`Ups, itu potongan ${c.pic.name}!`, "Itu dari gambar lain, lho!"]), { force: true });
      this.tweens.add({ targets: c, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => this.goHome(c) });
      return;
    }
    this.goHome(c);
  }
  goHome(c){
    this.tweens.add({ targets: c, x: c.home.x, y: c.home.y, angle: c.home.a, scale: this.trayScale, duration: 380, ease: "Back.easeOut", onComplete: () => { c.setDepth(20); this.bob(c); } });
  }

  // Ketuk saja (tanpa menyeret): potongan melompat dan petak tujuannya berkedip.
  tapPiece(c){
    if (this.done || this.busy) return;
    this.idle.poke();
    sfx.pop();
    this.tweens.add({ targets: c, y: c.y - unit(this).U * 3, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    if (!c.real){ this.talk(`Ini potongan ${c.pic.name}. Bukan gambar ini!`, { force: true }); return; }
    this.flashSlot(c);
    this.talk("Seret ke bingkai, ya!", { interrupt: false });
  }
  flashSlot(c){
    const U = unit(this).U, f = this.add.graphics().setDepth(5);
    f.fillStyle(0xFFD23F, 0.55); f.fillRect(c.target.x - c.cut.w / 2, c.target.y - c.cut.h / 2, c.cut.w, c.cut.h);
    f.lineStyle(U * 0.8, 0xFF8A1F, 1); f.strokeRect(c.target.x - c.cut.w / 2, c.target.y - c.cut.h / 2, c.cut.w, c.cut.h);
    this.tweens.add({ targets: f, alpha: 0, duration: 300, yoyo: true, repeat: 1, onComplete: () => f.destroy() });
  }

  place(c){
    const U = unit(this).U;
    c.done = true; c.disableInteractive();
    if (c.bobT){ c.bobT.stop(); c.bobT = null; }
    this.tweens.killTweensOf(c);
    c.setDepth(6);
    c.shadow.setVisible(false);
    this.tweens.add({ targets: c, x: c.target.x, y: c.target.y, angle: 0, scale: 1, duration: 160, ease: "Quad.easeOut", onComplete: () => {
      // Klik! Potongan memantul kecil dan memercikkan bintang.
      this.tweens.add({ targets: c, scale: 1.06, duration: 90, yoyo: true });
      burst(this, c.x, c.y, U, COLOR.kuning, 6);
    } });
    sfx.snap();
    this.placed++;
    this.kid.react("happy");
    if (this.placed >= this.need) return this.time.delayedCall(300, () => this.completePicture());
    if (Math.random() < 0.45) this.talk(pick(["Klik! Pas!", "Pintar!", "Cocok!", "Hore, pas sekali!"]));
  }

  // ---------- gambar jadi dan hidup ----------
  completePicture(){
    const { U } = unit(this);
    this.busy = true;
    this.idle.poke();
    const pic = this.pic, F = this.F;
    // Potongan pengecoh terbang pergi.
    for (const c of this.pieces) if (!c.done) this.tweens.add({ targets: c, y: c.y + unit(this).H, angle: 90, duration: 500, ease: "Quad.easeIn", onComplete: () => c.destroy() });
    // Garis potongan menghilang: gambar utuh muncul di atasnya.
    const full = this.add.container(this.fx, this.fy).setDepth(8);
    const bg = this.add.graphics(); bg.fillStyle(pic.bg, 1); bg.fillRect(-F / 2, -F / 2, F, F);
    const img = this.add.image(this.layout.x0 - F / 2 + this.layout.tw * this.layout.sc / 2, this.layout.y0 - F / 2 + this.layout.th * this.layout.sc, this.big(pic.key))
      .setOrigin(0.5, 1).setScale(this.layout.sc);
    full.add([bg, img]); full.setAlpha(0);
    this.slotG.clear();
    this.tweens.add({ targets: full, alpha: 1, duration: 250, onComplete: () => {
      for (const c of this.pieces) if (c.done) c.destroy();
      this.ghost.removeAll(true);
    } });
    const flash = this.add.rectangle(this.fx, this.fy, F, F, 0xffffff, 0.9).setDepth(9);
    this.tweens.add({ targets: flash, alpha: 0, duration: 450, onComplete: () => flash.destroy() });
    sfx.cheer(); confetti(this, U, 30);
    this.dots.fill(this.round);
    this.time.delayedCall(250, () => {
      if (pic.happy) img.setTexture(this.big(pic.happy));
      // Gambarnya hidup: melompat, memantul, berputar sedikit.
      const by = img.y;
      this.tweens.chain({ targets: img, tweens: [
        { scaleY: this.layout.sc * 0.8, scaleX: this.layout.sc * 1.15, duration: 140, ease: "Quad.easeOut" },
        { y: by - F * 0.18, scaleY: this.layout.sc * 1.1, scaleX: this.layout.sc * 0.92, duration: 260, ease: "Quad.easeOut" },
        { y: by, scaleX: this.layout.sc, scaleY: this.layout.sc, duration: 240, ease: "Bounce.easeOut" },
        { angle: -8, duration: 140, yoyo: true, repeat: 1 }
      ] });
      if (pic.meow) sfx.meow(); else sfx.pop();
      speak(pick([`${cap(pic.name)}! Puzzlenya jadi!`, `Hore! Itu ${pic.name}!`, `Wah, ${pic.name}! Kamu hebat menyusun!`]), { interrupt: true });
      this.mars.jump(this.mh * 0.3, { face: "happy" });
      this.time.delayedCall(250, () => this.kid.jump(this.mh * 0.25, { face: "happy" }));
    });
    this.time.delayedCall(2300, () => {
      this.round++;
      if (this.round >= this.P.rounds) return this.finish(full);
      this.tweens.add({ targets: full, x: full.x - unit(this).W, angle: -20, duration: 500, ease: "Back.easeIn", onComplete: () => full.destroy() });
      this.time.delayedCall(400, () => this.startPicture());
    });
  }

  finish(full){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    this.tweens.add({ targets: full, scale: 1.08, angle: 4, duration: 300, yoyo: true, repeat: 1 });
    endRound(this, "puzzle", stars, stars >= 2 ? "win" : "ok", { count: this.P.rounds, pieces: this.cols * this.rows }, 1300);
  }

  // ---------- petunjuk ----------
  hint(){
    if (this.done || this.busy) return;
    const { U } = unit(this);
    const c = this.pieces.find(o => o.real && !o.done && !o.held);
    if (!c) return;
    this.flashSlot(c);
    this.talk(pick(["Seret potongan ini ke bingkai!", "Coba yang ini. Taruh di tempat yang berkedip!"]));
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h;
    h.setPosition(c.x, c.y);
    this.tweens.add({ targets: h, x: c.target.x, y: c.target.y, duration: 1100, delay: 300, ease: "Sine.easeInOut", repeat: 1, repeatDelay: 400,
      onRepeat: () => h.setPosition(c.x, c.y), onComplete: () => { if (this.hand === h){ h.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "puzzle" }); }

  ujiStatus(){ return `puzzle t${this.tier} L${this.level} ${this.cols}x${this.rows} gambar=${this.pic ? this.pic.name : "-"} ronde=${this.round}/${this.P.rounds} pasang=${this.placed}/${this.need} sisa=${this.pieces.filter(o => !o.done).length} salah=${this.mistakes}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const left = this.pieces.filter(o => !o.done);
    // Sesekali menaruh pengecoh di bingkai, seperti anak sungguhan.
    const fake = left.find(o => !o.real);
    const c = fake && Math.random() < 0.15 ? fake : left.find(o => o.real);
    if (!c) return;
    this.lift(c);
    c.setPosition(c.real ? c.target.x + 3 : this.fx, c.real ? c.target.y - 2 : this.fy);
    this.drop(c);
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const U2 = scene => unit(scene).U;
