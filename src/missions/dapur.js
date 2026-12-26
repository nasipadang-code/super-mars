// Misi Dapur Pahlawan: kucing-kucing warga datang memesan buah lewat gambar dan suara ("dua jeruk").
// Anak mengetuk keranjang untuk menaruh buah di piring. Melatih berhitung, mendengar, dan (tingkat 5) mengingat.
import { unit, sky, fit, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush, angka } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring, popNumber } from "../core/anim.js";
import { FRUITS } from "../core/art2.js";
import { lively } from "../core/cheer.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// kinds: berapa macam buah dalam satu pesanan. max: jumlah terbanyak per macam. total: jumlah terbanyak semua buah.
// baskets: keranjang yang tersedia. memory: gambar pesanan disembunyikan setelah beberapa detik.
export const TIERS = [
  { orders: 3, kinds: 1, max: 2, total: 2, baskets: 2 },
  { orders: 3, kinds: 1, max: 3, total: 3, baskets: 3 },
  { orders: 3, kinds: 2, max: 2, total: 3, baskets: 3 },
  { orders: 4, kinds: 3, max: 3, total: 5, baskets: 4 },
  { orders: 4, kinds: 3, max: 3, total: 6, baskets: 5, memory: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, orders: P.orders + 1 });
const CATS = ["catOrange", "catWhite", "catBlack"];
const NUM_EN = ["zero", "one", "two", "three", "four", "five", "six"];

export class Dapur extends Phaser.Scene {
  constructor(){ super("dapur"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "dapur", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.dapur === 0;
    this.served = 0; this.mistakes = 0; this.done = false; this.hand = null; this.busy = true; this.serving = false;
    this.plate = []; this.order = null; this.cat = null;
    this.talk = talker(this, 3500);
    this.L = landscape;
    wipeIn(this);

    // Dapur: dinding krem bergaris, rak, jendela tempat pelanggan datang.
    sky(this, 0xFFF4E0, 0xFFE2B8);
    const g = this.add.graphics();
    g.fillStyle(0xFFE9C9, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, 0, U * 8, H);
    this.counterY = landscape ? H * 0.62 : H * 0.6;
    // Jendela pelanggan.
    const wx = landscape ? W * 0.72 : W * 0.7, wy = landscape ? H * 0.3 : H * 0.3;
    const ww = landscape ? W * 0.3 : W * 0.5, wh = landscape ? H * 0.42 : H * 0.24;
    this.win = { x: wx, y: wy, w: ww, h: wh };
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 4);
    g.fillStyle(0xA6E38F, 1); g.fillRoundedRect(wx - ww / 2, wy + wh * 0.2, ww, wh * 0.3, { tl: 0, tr: 0, bl: U * 4, br: U * 4 });
    g.lineStyle(U * 1.2, 0xffffff, 1); g.strokeRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 4);
    // Tenda garis-garis di atas jendela.
    for (let i = 0; i < 7; i++){
      g.fillStyle(i % 2 ? 0xffffff : COLOR.merah, 1);
      const sx = wx - ww / 2 - U * 2 + i * (ww + U * 4) / 7;
      g.fillRoundedRect(sx, wy - wh / 2 - U * 8, (ww + U * 4) / 7, U * 8, { tl: 0, tr: 0, bl: U * 3, br: U * 3 });
    }
    // Pelanggan muncul di jendela, di belakang meja jendela.
    this.catLayer = this.add.container(0, 0);
    const sill = this.add.graphics();
    sill.fillStyle(0xE7A86A, 1); sill.fillRect(wx - ww / 2 - U * 2, wy + wh / 2 - U * 4, ww + U * 4, U * 6);
    sill.lineStyle(U * 0.6, COLOR.garis, 1); sill.strokeRect(wx - ww / 2 - U * 2, wy + wh / 2 - U * 4, ww + U * 4, U * 6);
    // Mask: pelanggan hanya terlihat di dalam jendela.
    const mk = this.make.graphics(); mk.fillStyle(0xffffff); mk.fillRect(wx - ww / 2, wy - wh / 2, ww, wh - U * 2);
    this.catLayer.setMask(mk.createGeometryMask());

    // Meja dapur.
    const cg = this.add.graphics().setDepth(2);
    cg.fillStyle(0xFFB347, 1); cg.fillRect(0, this.counterY, W, H - this.counterY);
    cg.fillStyle(0xE0610A, 1); cg.fillRect(0, this.counterY, W, U * 3);
    // Pintu lemari dibagi rata selebar layar (tidak terpotong di tepi).
    const nd = Math.max(2, Math.round((W - U * 8) / (U * 30))), dw = (W - U * 8) / nd;
    cg.fillStyle(0xFFC46B, 1);
    for (let i = 0; i < nd; i++) cg.fillRoundedRect(U * 4 + i * dw + U * 3, this.counterY + U * 8, dw - U * 6, H - this.counterY - U * 12, U * 3);

    // Piring di tengah meja.
    this.plateX = landscape ? W * 0.42 : W * 0.5; this.plateY = this.counterY - U * 2;
    this.plateW = landscape ? U * 52 : Math.min(W * 0.7, U * 60);
    const pg = this.add.graphics().setDepth(3);
    pg.fillStyle(0x2B2350, 0.15); pg.fillEllipse(this.plateX, this.plateY + U * 2.5, this.plateW, U * 11);
    pg.fillStyle(0xffffff, 1); pg.fillEllipse(this.plateX, this.plateY, this.plateW, U * 11);
    pg.lineStyle(U * 0.7, COLOR.garis, 1); pg.strokeEllipse(this.plateX, this.plateY, this.plateW, U * 11);
    pg.lineStyle(U * 0.5, 0xBFE3FA, 1); pg.strokeEllipse(this.plateX, this.plateY, this.plateW * 0.8, U * 7.5);
    this.plateZone = this.add.zone(this.plateX, this.plateY - U * 6, this.plateW, U * 20).setDepth(4);

    // Mars membantu di samping piring.
    const mh = landscape ? H * 0.3 : H * 0.15;
    this.mars = rig(this, "mars", landscape ? W * 0.12 : W * 0.15, this.counterY + U * 1, mh).setDepth(1);

    // Keranjang buah di bagian bawah meja.
    this.kinds = Phaser.Utils.Array.Shuffle(FRUITS.slice()).slice(0, this.P.baskets);
    const by = landscape ? H * 0.86 : H * 0.84;
    const bw = Math.min(U * 24, (W - U * 8) / this.P.baskets * 0.85);
    this.baskets = this.kinds.map((f, i) => this.basket(f, U * 4 + (W - U * 8) * (i + 0.5) / this.P.baskets, by, bw));
    this.fsz = bw * 0.55;
    // Buah di keranjang sesekali melompat kecil sendiri, supaya dapur terasa hidup.
    lively(this, () => this.baskets.flatMap(b => b.fr));
    // Awan berjalan di balik jendela pelanggan.
    for (let i = 0; i < 2; i++){
      const cl = fit(this.add.image(wx - ww / 2 + ww * (0.25 + i * 0.5), wy - wh * (0.25 - i * 0.12), "cloud"), wh * 0.18);
      this.catLayer.add(cl);
      this.tweens.add({ targets: cl, x: cl.x + ww * 0.25, duration: 9000 + i * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    this.dots = progressDots(this, this.P.orders, "catOrangeHappy");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tapAt(p.x, p.y); });

    this.time.delayedCall(300, () => speak(this.tier === 1 ? "Selamat datang di Dapur Pahlawan! Ada pelanggan lapar. Lihat pesanannya!" : "Dapur Pahlawan buka! Siapkan pesanan pelanggan, ya!"));
    this.time.delayedCall(1500, () => this.nextCustomer());
    this.idle = idleHint(this, () => this.hint(), 6000);
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  basket(f, x, y, bw){
    const U = unit(this).U;
    const c = this.add.container(x, y).setDepth(6);
    const g = this.add.graphics();
    g.fillStyle(0xC98A4B, 1); g.fillRoundedRect(-bw / 2, -bw * 0.2, bw, bw * 0.5, U * 3);
    g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-bw / 2, -bw * 0.2, bw, bw * 0.5, U * 3);
    g.lineStyle(U * 0.4, 0x9A5B2A, 1);
    for (let k = -2; k <= 2; k++) g.lineBetween(k * bw / 5, -bw * 0.2, k * bw / 5, bw * 0.3);
    const fr = [];
    [[-0.22, -0.28], [0.22, -0.28], [0, -0.42]].forEach(([dx, dy]) => fr.push(fit(this.add.image(dx * bw, dy * bw, "fruit_" + f.key), bw * 0.42)));
    c.add([...fr.slice(0, 2), fr[2], g]);
    c.setSize(bw, bw).setInteractive(new Phaser.Geom.Rectangle(0, 0, bw, bw * 1.1), Phaser.Geom.Rectangle.Contains);
    const b = { c, f, bw, fr };
    c.on("pointerdown", () => this.add1(b));
    return b;
  }

  // Pesanan acak sesuai tingkat. Hasil: [{ key, n }], disusun dari macam buah yang ada di keranjang.
  makeOrder(){
    const P = this.P;
    const kinds = Phaser.Utils.Array.Shuffle(this.kinds.slice()).slice(0, Math.max(1, Math.min(P.kinds, 1 + Math.floor(Math.random() * P.kinds))));
    if (P.kinds > 1 && kinds.length < 2) kinds.push(this.kinds.find(k => !kinds.includes(k)));
    let left = P.total;
    const out = [];
    kinds.forEach((f, i) => {
      const room = left - (kinds.length - 1 - i);
      const n = Math.max(1, Math.min(P.max, room, 1 + Math.floor(Math.random() * Math.min(P.max, room))));
      out.push({ key: f.key, n, f }); left -= n;
    });
    return out;
  }

  orderLine(o, en){
    if (en) return o.map(x => `${NUM_EN[x.n]} ${x.f.en}${x.n > 1 && !/s$/.test(x.f.en) ? (x.f.en === "grapes" ? "" : "s") : ""}`).join(" and ") + ", please!";
    return "Aku mau " + o.map(x => `${angka(x.n)} ${x.f.name}`).join(" dan ") + "!";
  }

  sayOrder(){
    if (!this.order) return;
    speak(this.orderLine(this.order, false));
    if (this.english) speak(this.orderLine(this.order, true), { lang: "en", interrupt: false });
  }

  nextCustomer(){
    if (this.done) return;
    const U = unit(this).U, w = this.win;
    this.order = this.makeOrder();
    this.plate = [];
    const key = CATS[this.served % CATS.length];
    const size = Math.min(w.h * 0.95, w.w * 0.6);
    const cat = fit(this.add.image(w.x + w.w * 0.18, w.y + w.h / 2 + size, key).setOrigin(0.5, 1), size);
    this.catLayer.add(cat);
    this.cat = cat; this.catKey = key;
    cat.setInteractive({ useHandCursor: true });
    cat.on("pointerdown", () => { this.sayOrder(); this.showBubble(true); this.tweens.add({ targets: cat, scaleY: cat.scaleY * 1.05, duration: 100, yoyo: true }); });
    sfx.meow();
    this.tweens.add({ targets: cat, y: w.y + w.h / 2 + U * 2, duration: 500, ease: "Back.easeOut", onComplete: () => {
      this.tweens.add({ targets: cat, scaleY: cat.scaleY * 1.03, scaleX: cat.scaleX * 0.98, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.showBubble(false);
      this.sayOrder();
      this.busy = false; this.serving = false;
      if (this.firstTime && this.served === 0) this.time.delayedCall(1500, () => this.hint());
    }});
  }

  // Gelembung pesanan: gambar buah sebanyak yang dipesan. Tingkat 5: gelembung hilang setelah 4 detik (mengingat).
  showBubble(again){
    const U = unit(this).U, w = this.win;
    if (this.bubble) this.bubble.destroy();
    const icons = [];
    this.order.forEach(o => { for (let i = 0; i < o.n; i++) icons.push(o.key); });
    const isz = U * (icons.length > 4 ? 8 : 10);
    const perRow = icons.length > 3 ? 3 : icons.length, rows = Math.ceil(icons.length / perRow);
    const bw = perRow * isz * 1.15 + U * 6, bh = rows * isz * 1.1 + U * 6;
    const bx = Math.max(bw / 2 + U * 3, w.x - w.w / 2 - bw / 2 + U * 14), by = w.y - w.h * 0.08;
    const c = this.add.container(bx, by).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, U * 4);
    g.fillTriangle(bw * 0.32, bh * 0.3, bw / 2 + U * 6, bh * 0.1, bw * 0.38, -bh * 0.1);
    g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, U * 4);
    c.add(g);
    let k = 0, prev = null;
    icons.forEach((key, i) => {
      const r = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, icons.length - r * perRow);
      // Jarak kecil di antara macam buah yang berbeda supaya mudah dihitung per macam.
      if (prev && prev !== key) k++;
      prev = key;
      const x = (col - (inRow - 1) / 2) * isz * 1.15, y = (r - (rows - 1) / 2) * isz * 1.1;
      const im = fit(this.add.image(x, y, "fruit_" + key), isz).setScale(0.01);
      c.add(im);
      this.tweens.add({ targets: im, scale: isz / im.height, duration: 260, delay: 100 + i * 90, ease: "Back.easeOut" });
    });
    c.setScale(0.2);
    this.tweens.add({ targets: c, scale: 1, duration: 260, ease: "Back.easeOut" });
    this.bubble = c;
    if (this.P.memory){
      if (this.memEv) this.memEv.remove();
      this.memEv = this.time.delayedCall(again ? 3000 : 4000, () => {
        if (!c.active) return;
        this.tweens.add({ targets: c, scale: 0.01, duration: 220, onComplete: () => { c.destroy(); if (this.bubble === c) this.bubble = null; } });
        if (!again) this.talk("Ingat pesanannya? Ketuk kucingnya kalau lupa.", { force: true });
      });
    }
  }

  need(key){ const o = this.order && this.order.find(x => x.key === key); return o ? o.n : 0; }
  have(key){ return this.plate.filter(p => p.key === key).length; }

  add1(b){
    if (this.done || this.busy || !this.order) return;
    const U = unit(this).U, key = b.f.key;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.tweens.add({ targets: b.c, scaleX: 1.1, scaleY: 0.9, duration: 80, yoyo: true });
    // Buah keluar dari keranjang dan melompat ke piring.
    const img = fit(this.add.image(b.c.x, b.c.y - b.bw * 0.35, "fruit_" + key), this.fsz).setDepth(20);
    const n = this.plate.length;
    const slotX = this.plateX + (n - 2.5) * Math.min(this.fsz * 0.85, this.plateW / 7), slotY = this.plateY - this.fsz * 0.3;
    const wrong = this.have(key) >= this.need(key);
    if (wrong){
      // Bukan pesanan, atau sudah cukup: buah memantul di piring lalu pulang ke keranjang.
      this.mistakes++;
      this.busy = true;
      this.tweens.chain({ targets: img, tweens: [
        { x: this.plateX, y: slotY - U * 10, duration: 260, ease: "Quad.easeOut" },
        { y: slotY, duration: 180, ease: "Quad.easeIn", onComplete: () => { sfx.boing(); this.catNo(); } },
        { x: b.c.x, y: b.c.y - b.bw * 0.35, duration: 380, ease: "Sine.easeInOut", onComplete: () => { img.destroy(); if (!this.serving) this.busy = false; } }
      ]});
      const need = this.need(key);
      this.time.delayedCall(450, () => this.talk(need ? `Cukup ${angka(need)} ${b.f.name} saja!` : `Aku tidak pesan ${b.f.name}. Lihat pesanannya, ya!`, { force: true }));
      return;
    }
    const p = { key, img };
    this.plate.push(p);
    sfx.pop();
    this.tweens.chain({ targets: img, tweens: [
      { x: (b.c.x + slotX) / 2, y: Math.min(b.c.y, slotY) - U * 16, duration: 200, ease: "Quad.easeOut" },
      { x: slotX, y: slotY, duration: 200, ease: "Quad.easeIn", onComplete: () => {
        sfx.count(this.have(key));
        this.tweens.add({ targets: img, scaleY: img.scaleY * 0.8, scaleX: img.scaleX * 1.15, duration: 80, yoyo: true });
        ring(this, slotX, slotY, U, COLOR.kuning, 3);
      } }
    ]});
    const cnt = this.have(key);
    popNumber(this, slotX, slotY - U * 12, cnt, U);
    sayNumber(cnt, this.english);
    this.mars.lookAt(slotX);
    // Pesanan lengkap: tahan ketukan berikutnya sampai pelanggan dilayani (mencegah dua kali melayani satu kucing).
    if (this.order.every(o => this.have(o.key) === o.n)){ this.busy = true; this.serving = true; this.time.delayedCall(700, () => this.serve()); }
  }

  catNo(){
    if (!this.cat) return;
    this.tweens.add({ targets: this.cat, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => this.cat && this.cat.setAngle(0) });
    this.mars.react("no");
  }

  tapAt(x, y){
    if (this.done) return;
    const U = unit(this).U;
    // Ketuk buah di piring: buah kembali ke keranjang (untuk membetulkan).
    const p = this.plate.slice().reverse().find(q => Math.hypot(q.img.x - x, q.img.y - y) < this.fsz * 0.6);
    if (p && !this.busy){
      this.plate.splice(this.plate.indexOf(p), 1);
      const b = this.baskets.find(k => k.f.key === p.key);
      this.tweens.add({ targets: p.img, x: b.c.x, y: b.c.y - b.bw * 0.35, duration: 320, onComplete: () => p.img.destroy() });
      sfx.soft();
      return;
    }
    sfx.soft(); ring(this, x, y, U);
  }

  serve(){
    if (this.done || !this.cat) return;
    const U = unit(this).U, cat = this.cat;
    this.busy = true;
    sfx.ding();
    if (this.bubble){ this.bubble.destroy(); this.bubble = null; }
    // Buah terbang ke pelanggan, kucing senang dan makan.
    this.plate.forEach((p, i) => this.tweens.add({ targets: p.img, x: cat.x, y: cat.y - cat.displayHeight * 0.4, scale: p.img.scale * 0.5, alpha: 0, duration: 380, delay: i * 90, ease: "Cubic.easeIn", onComplete: () => p.img.destroy() }));
    this.plate = [];
    this.time.delayedCall(400, () => {
      cat.setTexture(this.catKey + "Happy");
      sfx.yum(); this.time.delayedCall(150, () => sfx.meow());
      for (let i = 0; i < 5; i++){
        const h = this.add.text(cat.x + (Math.random() - 0.5) * U * 16, cat.y - cat.displayHeight * 0.6, "♥", { fontSize: Math.round(U * 7) + "px", color: "#FF5A8A" }).setDepth(31).setOrigin(0.5);
        this.tweens.add({ targets: h, y: h.y - U * 16, alpha: 0, duration: 900, delay: i * 120, onComplete: () => h.destroy() });
      }
      burst(this, cat.x, cat.y - cat.displayHeight * 0.5, U, COLOR.merahMuda, 10);
      speak(pick(["Terima kasih! Enak sekali!", "Hore! Pesananku pas!", "Nyam nyam! Terima kasih, pahlawan!"]));
      this.served++;
      this.dots.fill(this.served - 1, this.catKey + "Happy");
      if (!this.mars.jump(U * 6, { face: "happy", quiet: true })) this.mars.setFace("happy");
    });
    this.time.delayedCall(1800, () => {
      this.tweens.add({ targets: cat, y: this.win.y + this.win.h / 2 + cat.displayHeight * 1.1, duration: 400, ease: "Back.easeIn", onComplete: () => {
        cat.destroy(); this.cat = null;
        if (this.served >= this.P.orders) this.finish(); else this.nextCustomer();
      }});
    });
  }

  hint(){
    if (this.done || this.busy || !this.order) return;
    const o = this.order.find(x => this.have(x.key) < x.n);
    if (!o) return;
    this.sayOrder();
    if (this.P.memory && !this.bubble) this.showBubble(true);
    const b = this.baskets.find(k => k.f.key === o.key);
    if (!this.hand){ this.hand = hintHand(this, unit(this).U); this.hand.setPosition(b.c.x + unit(this).U * 2, b.c.y); this.time.delayedCall(2600, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } }); }
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / this.P.orders;
    const stars = per <= 0.34 ? 3 : per <= 1 ? 2 : 1;
    const result = per >= 1.5 ? "fail" : (per <= 0.34 ? "win" : "ok");
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    endRound(this, "dapur", stars, result, { count: this.served }, 1500);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "dapur" }); }

  ujiStatus(){ return `dapur t${this.tier} dilayani=${this.served}/${this.P.orders} salah=${this.mistakes} pesanan=${this.order ? this.order.map(o => o.n + o.key).join("+") : "-"} piring=${this.plate.length}`; }
  ujiBot(){
    if (this.done || this.busy || !this.order) return;
    if (Math.random() < 0.12) return this.add1(pick(this.baskets));
    const o = this.order.find(x => this.have(x.key) < x.n);
    if (o) this.add1(this.baskets.find(k => k.f.key === o.key));
  }
}
