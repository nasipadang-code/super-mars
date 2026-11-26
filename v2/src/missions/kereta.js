// Misi Kereta Buah: masukkan buah ke gerbong yang warnanya sama (tingkat 5: bentuk yang sama), lalu kereta berangkat.
// Bisa diseret, atau diketuk buahnya lalu diketuk gerbongnya (lebih mudah untuk jari balita).
import { unit, sky, fit, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { rig, wipeIn, goTo, ring, popNumber, drifting, grass, dust } from "../core/anim.js";
import { COLORS, FRUITS, SHAPES, SHAPES_EN } from "../core/art2.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// wagons: jumlah gerbong. each: barang per gerbong. time: detik sebelum kereta harus berangkat (0 = tanpa batas).
export const TIERS = [
  { wagons: 2, each: 2, time: 0 },
  { wagons: 3, each: 2, time: 0 },
  { wagons: 3, each: 2, time: 60 },
  { wagons: 4, each: 2, time: 70 },
  { wagons: 4, each: 2, time: 80, shapes: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = (P, tier) => tier <= 2 ? { ...P, each: 3 } : { ...P, time: Math.round(P.time * 0.85) };
const colorOf = k => COLORS.find(c => c.key === k);
const hex = s => Phaser.Display.Color.HexStringToColor(s).color;

export class Kereta extends Phaser.Scene {
  constructor(){ super("kereta"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "kereta", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.kereta === 0;
    this.loaded = 0; this.mistakes = 0; this.done = false; this.ready = false; this.hand = null; this.assisted = false;
    this.items = []; this.held = null; this.selected = null; this.t0 = 0;
    this.talk = talker(this, 4000);
    this.total = this.P.wagons * this.P.each;
    wipeIn(this);

    // Stasiun: langit, bukit, rel.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const clouds = [[0.2, 10, 11, 1.4], [0.7, 16, 14, 2]].map(([fx, fy, s, sp]) => { const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * s).setAlpha(0.85); c.speed = sp; return c; });
    drifting(this, clouds, U);
    this.trackY = landscape ? H * 0.86 : H * 0.76;
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.3, this.trackY - U * 30, W * 1.1, U * 30); g.fillEllipse(W * 0.85, this.trackY - U * 26, W * 0.8, U * 26);
    g.fillRect(0, this.trackY - U * 22, W, H);
    g.fillStyle(0xC9A27A, 1); g.fillRect(0, this.trackY - U * 1, W, U * 7);
    g.fillStyle(0x8A5A2B, 1); for (let x = 0; x < W; x += U * 7) g.fillRoundedRect(x, this.trackY + U * 0.5, U * 4, U * 4, U);
    g.fillStyle(0x737C92, 1); g.fillRect(0, this.trackY, W, U * 1.2);
    for (let x = U * 8; x < W; x += Math.max(U * 26, W / 6)) grass(this, x, this.trackY - U * 2, U);

    // Meja buah (barang yang akan dimasukkan).
    const tableY = landscape ? H * 0.42 : H * 0.42;
    this.tableY = tableY;
    const tx0 = landscape ? W * 0.2 : U * 6, tx1 = W - U * 6;
    g.fillStyle(0xFFD9A8, 1); g.fillRoundedRect(tx0 - U * 2, tableY - U * 2, tx1 - tx0 + U * 4, U * 6, U * 2);
    g.lineStyle(U * 0.7, COLOR.garis, 1); g.strokeRoundedRect(tx0 - U * 2, tableY - U * 2, tx1 - tx0 + U * 4, U * 6, U * 2);
    g.fillStyle(0xE7A86A, 1); [tx0 + U * 4, tx1 - U * 4].forEach(x => g.fillRect(x - U, tableY + U * 4, U * 2, U * 12));

    // Mars si kondektur berdiri dekat meja dan memberi tanda.
    const mh = landscape ? H * 0.3 : H * 0.14;
    // Layar tegak: Mars berdiri di rumput di bawah rel, supaya tidak menutupi buah.
    this.mars = rig(this, "mars", landscape ? W * 0.09 : W * 0.22, landscape ? tableY + U * 14 : H * 0.96, mh).setDepth(5);

    // Isi ronde: warna (atau bentuk) setiap gerbong, dan barang yang harus dimasukkan.
    if (this.P.shapes){
      this.kinds = Phaser.Utils.Array.Shuffle(SHAPES.slice()).slice(0, this.P.wagons);
    } else {
      this.kinds = Phaser.Utils.Array.Shuffle(FRUITS.slice()).slice(0, this.P.wagons).map(f => f.key);
    }
    const goods = [];
    this.kinds.forEach(k => { for (let i = 0; i < this.P.each; i++) goods.push(k); });
    Phaser.Utils.Array.Shuffle(goods);

    // Barang diletakkan di atas meja (satu atau dua baris).
    const isz = Math.min(U * 16, (tx1 - tx0) / Math.min(goods.length, landscape ? 8 : 4) * 0.8);
    this.isz = isz;
    const perRow = landscape ? goods.length : Math.min(4, goods.length), rows = Math.ceil(goods.length / perRow);
    goods.forEach((k, i) => {
      const r = Math.floor(i / perRow), cidx = i % perRow, inRow = Math.min(perRow, goods.length - r * perRow);
      const x = tx0 + (tx1 - tx0) * (cidx + 0.5) / inRow;
      const y = tableY - isz * 0.45 - (rows - 1 - r) * isz * 1.05;
      this.addItem(k, x, y);
    });

    // Kereta masuk stasiun dari kiri.
    this.buildTrain(W, H, U, landscape);

    this.dots = progressDots(this, this.total, this.P.shapes ? "shape_bintang" : "fruit_jeruk");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.down(p.x, p.y); });
    this.input.on("pointermove", p => this.move(p.x, p.y));
    this.input.on("pointerup", p => this.up(p.x, p.y));

    const intro = this.P.shapes ? "Kereta bentuk datang! Masukkan ke gerbong yang bentuknya sama!"
      : this.tier === 1 ? "Tuut tuut! Masukkan buah ke gerbong yang warnanya sama!"
      : pick(["Kereta buah datang! Ayo isi gerbongnya!", "Tuut! Bantu Mars isi kereta buah, warnanya harus sama!"]);
    this.time.delayedCall(300, () => speak(intro));
    this.idle = idleHint(this, () => this.hint());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  addItem(kind, x, y){
    const tex = this.P.shapes ? "shape_" + kind : "fruit_" + kind;
    const img = fit(this.add.image(x, y, tex), this.isz).setDepth(20);
    img.bs = img.scale;
    const it = { img, kind, home: { x, y }, state: "idle" };
    it.bob = this.tweens.add({ targets: img, y: y - this.isz * 0.06, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 600 });
    this.items.push(it);
  }

  buildTrain(W, H, U, landscape){
    const n = this.P.wagons;
    const avail = W * 0.96;
    let ww = Math.min(U * 26, avail / (n + 1.3)), wh = ww * 0.62;
    const ew = ww * 1.25, eh = ew * 0.75, gap = ww * 0.06;
    const total = ew + n * (ww + gap);
    this.train = this.add.container(0, 0).setDepth(10);
    this.wagons = [];
    this.wheels = [];
    const wheel = (x, r) => {
      const w = this.add.container(x, this.trackY - r);
      const gg = this.add.graphics();
      gg.fillStyle(0x2B2350, 1); gg.fillCircle(0, 0, r); gg.fillStyle(0xFFD23F, 1); gg.fillCircle(0, 0, r * 0.72);
      gg.lineStyle(r * 0.18, 0x2B2350, 1); gg.lineBetween(-r * 0.7, 0, r * 0.7, 0); gg.lineBetween(0, -r * 0.7, 0, r * 0.7);
      w.add(gg); this.train.add(w); this.wheels.push(w);
    };
    // Gerbong di kiri, lokomotif paling kanan (kereta berjalan ke kanan).
    let x = 0;
    this.kinds.forEach((k, i) => {
      const box = this.add.container(x + ww / 2, this.trackY - wh * 0.5 - ww * 0.16);
      const gg = this.add.graphics();
      const base = this.P.shapes ? 0x3D8BFF : hex(colorOf(FRUITS.find(f => f.key === k).color).fill);
      const dark = this.P.shapes ? 0x1F5FC4 : hex(colorOf(FRUITS.find(f => f.key === k).color).dark);
      gg.fillStyle(dark, 1); gg.fillRoundedRect(-ww / 2, -wh / 2, ww, wh, U * 2.5);
      gg.fillStyle(base, 1); gg.fillRoundedRect(-ww / 2 + U, -wh / 2 + U, ww - U * 2, wh - U * 3, U * 2);
      gg.lineStyle(U * 0.7, COLOR.garis, 1); gg.strokeRoundedRect(-ww / 2, -wh / 2, ww, wh, U * 2.5);
      gg.fillStyle(0xffffff, 0.9); gg.fillCircle(0, wh * 0.05, wh * 0.3); gg.lineStyle(U * 0.5, COLOR.garis, 1); gg.strokeCircle(0, wh * 0.05, wh * 0.3);
      const icon = fit(this.add.image(0, wh * 0.05, this.P.shapes ? "shapeG_" + k : "fruit_" + k), wh * 0.46);
      const pile = this.add.container(0, -wh / 2);
      box.add([gg, icon, pile]);
      this.train.add(box);
      this.wagons.push({ box, kind: k, pile, count: 0, w: ww, h: wh });
      wheel(x + ww * 0.25, ww * 0.14); wheel(x + ww * 0.75, ww * 0.14);
      // Penyambung antar gerbong.
      const link = this.add.rectangle(x + ww + gap / 2, this.trackY - ww * 0.2, gap * 1.6, U * 1.2, 0x2B2350);
      this.train.add(link);
      x += ww + gap;
    });
    this.engine = fit(this.add.image(x + ew / 2, this.trackY - ww * 0.1, "engine").setOrigin(0.5, 1), eh).setFlipX(true);
    this.train.add(this.engine);
    wheel(x + ew * 0.3, ww * 0.17); wheel(x + ew * 0.7, ww * 0.17);
    this.chimney = { x: x + ew * 0.78, y: this.trackY - ww * 0.1 - eh * 0.92 };
    // Kereta masuk: dari luar layar kiri ke tengah, roda berputar, asap mengepul.
    const stopX = (W - total) / 2;
    this.train.x = -total - U * 10;
    this.moving = true;
    sfx.whistle();
    this.puffEv = this.time.addEvent({ delay: 260, loop: true, callback: () => { if (this.moving) this.puff(); } });
    this.tweens.add({ targets: this.train, x: stopX, duration: 1800, ease: "Cubic.easeOut", onComplete: () => {
      this.moving = false; this.ready = true; this.t0 = this.time.now;
      this.tweens.add({ targets: this.train, y: -U * 0.6, duration: 120, yoyo: true });
      if (this.firstTime) this.showHint();
    }});
  }

  puff(){
    const U = unit(this).U;
    const x = this.train.x + this.chimney.x, y = this.chimney.y;
    const p = this.add.circle(x, y, U * (1.8 + Math.random()), 0xffffff, 0.9).setDepth(9);
    this.tweens.add({ targets: p, x: x - U * (6 + Math.random() * 6), y: y - U * (10 + Math.random() * 6), scale: 2.4, alpha: 0, duration: 900, onComplete: () => p.destroy() });
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000;
    if (this.moving) for (const w of this.wheels) w.angle += dt * 600;
    if (this.hand && this.hand.anim){
      const a = this.hand.anim, t = ((time - a.t0) % 1800) / 1800;
      const u = Math.min(1, t * 1.4);
      this.hand.setPosition(a.from.x + (a.to.x - a.from.x) * u, a.from.y + (a.to.y - a.from.y) * u);
      this.hand.setAlpha(t > 0.85 ? 0 : 1);
    }
    // Batas waktu (tingkat 3 ke atas): asap mengepul makin sering saat kereta hampir berangkat.
    if (this.P.time && this.ready && !this.done){
      const left = this.P.time - (time - this.t0) / 1000;
      if (left < 12 && !this.warned){ this.warned = true; sfx.whistle(); speak("Keretanya mau berangkat! Ayo cepat!"); }
      if (left < 12 && Math.random() < dt * 4) this.puff();
      if (left <= 0) this.help();
    }
    const it = this.items.find(k => k.state === "idle");
    if (it) this.mars.lookAt(it.img.x);
  }

  wagonAt(x, y){
    const U = unit(this).U;
    for (const w of this.wagons){
      const cx = this.train.x + w.box.x, cy = this.train.y + w.box.y;
      if (Math.abs(x - cx) < w.w / 2 + U * 4 && Math.abs(y - cy) < w.h / 2 + U * 10) return w;
    }
    return null;
  }

  itemAt(x, y){
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const it of this.items){
      if (it.state !== "idle" && it.state !== "picked") continue;
      const dd = Math.hypot(it.img.x - x, it.img.y - y);
      if (dd < Math.max(U * 9, this.isz * 0.62) && dd < bd){ bd = dd; best = it; }
    }
    return best;
  }

  down(x, y){
    if (this.done || !this.ready) return;
    const U = unit(this).U;
    const it = this.itemAt(x, y);
    if (it){
      this.held = { it, sx: x, sy: y, drag: false };
      this.lift(it);
      return;
    }
    const w = this.wagonAt(x, y);
    if (w && this.selected){ const s = this.selected; this.selected = null; return this.drop(s, w); }
    if (w){ this.honk(w); return; }
    sfx.soft(); ring(this, x, y, U);
  }

  move(x, y){
    if (!this.held) return;
    const U = unit(this).U, h = this.held;
    if (!h.drag && Math.hypot(x - h.sx, y - h.sy) > U * 2.5){ h.drag = true; if (this.selected && this.selected !== h.it) this.unselect(this.selected); }
    if (h.drag){ h.it.img.setPosition(x, y - this.isz * 0.2); }
  }

  up(x, y){
    if (!this.held) return;
    const h = this.held; this.held = null;
    if (!h.drag){
      // Ketuk tanpa seret: pilih barang ini, lalu ketuk gerbongnya.
      if (this.selected && this.selected !== h.it) this.unselect(this.selected);
      this.selected = h.it; h.it.state = "picked";
      this.tweens.add({ targets: h.it.img, y: h.it.home.y - this.isz * 0.3, duration: 150, ease: "Back.easeOut" });
      sfx.pop();
      this.sayKind(h.it.kind);
      return;
    }
    const w = this.wagonAt(x, y);
    if (w) this.drop(h.it, w); else this.back(h.it);
  }

  lift(it){
    it.bob.pause();
    this.tweens.add({ targets: it.img, scaleX: it.img.bs * 1.2, scaleY: it.img.bs * 1.2, duration: 120, ease: "Back.easeOut" });
    it.img.setDepth(40);
    sfx.tap();
  }

  unselect(it){ if (it.state === "picked") this.back(it); if (this.selected === it) this.selected = null; }

  back(it){
    it.state = "idle";
    it.img.setDepth(20);
    this.tweens.add({ targets: it.img, x: it.home.x, y: it.home.y, scaleX: it.img.bs, scaleY: it.img.bs, duration: 320, ease: "Back.easeOut", onComplete: () => it.bob.resume() });
  }

  label(kind){
    if (this.P.shapes) return { id: kind, en: SHAPES_EN[kind] };
    const f = FRUITS.find(k => k.key === kind), c = colorOf(f.color);
    return { id: f.name, color: c.id, en: c.en };
  }

  sayKind(kind){
    const l = this.label(kind);
    if (this.P.shapes){ if (this.talk(`Bentuk ${l.id}!`, { force: true }) && this.english) speak(l.en + "!", { lang: "en", interrupt: false }); return; }
    if (this.talk(`${l.id}, warnanya ${l.color}!`, { force: true }) && this.english) speak(l.en + "!", { lang: "en", interrupt: false });
  }

  honk(w){
    const U = unit(this).U;
    sfx.boing();
    this.tweens.add({ targets: w.box, y: w.box.y - U * 2, duration: 100, yoyo: true });
    if (this.P.shapes) this.talk(`Gerbong ${w.kind}!`); else this.talk(`Gerbong ${colorOf(FRUITS.find(f => f.key === w.kind).color).id}!`);
  }

  drop(it, w){
    const U = unit(this).U;
    if (it.kind !== w.kind){
      this.mistakes++;
      sfx.boing();
      this.tweens.add({ targets: w.box, angle: { from: -5, to: 5 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => w.box.setAngle(0) });
      this.mars.react("no");
      this.back(it);
      const l = this.label(it.kind);
      if (this.P.shapes) this.talk(`Ini ${l.id}. Cari gerbong ${l.id}!`);
      else this.talk(`${l.id} warnanya ${l.color}. Masukkan ke gerbong ${l.color}!`);
      return;
    }
    it.state = "loaded";
    if (this.selected === it) this.selected = null;
    const k = w.count++;
    const px = (k - (this.P.each - 1) / 2) * w.w * 0.36, py = -this.isz * 0.15;
    const wx = this.train.x + w.box.x + px, wy = this.train.y + w.box.y - w.h / 2 + py;
    this.tweens.add({ targets: it.img, x: wx, y: wy, scaleX: it.img.bs * 0.75, scaleY: it.img.bs * 0.75, duration: 300, ease: "Quad.easeIn", onComplete: () => {
      // Pindahkan ke dalam gerbong supaya ikut bergerak bersama kereta.
      const img = fit(this.add.image(px, py, it.img.texture.key), this.isz * 0.75);
      w.pile.add(img); it.img.destroy();
      this.tweens.add({ targets: w.box, scaleY: 0.9, scaleX: 1.06, duration: 90, yoyo: true });
      dust(this, wx, wy + this.isz * 0.2, this.isz * 1.3, 4);
    }});
    this.loaded++;
    sfx.count(this.loaded);
    this.time.delayedCall(300, () => { burst(this, wx, wy, U, COLOR.kuning, 8); popNumber(this, wx, wy - this.isz * 0.6, this.loaded, U); });
    this.dots.fill(this.loaded - 1, it.img.texture.key);
    sayNumber(this.loaded, this.english);
    if (!this.mars.jump(U * 4, { face: "happy", quiet: true })) this.mars.setFace("happy");
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.loaded >= this.total) this.time.delayedCall(500, () => this.finish());
  }

  showHint(){
    const it = this.items.find(k => k.state === "idle");
    if (!it || this.hand) return;
    const w = this.wagons.find(k => k.kind === it.kind);
    this.hand = hintHand(this, unit(this).U);
    this.hand.anim = { from: { x: it.img.x, y: it.img.y }, to: { x: this.train.x + w.box.x, y: this.train.y + w.box.y }, t0: this.time.now };
  }

  hint(){
    if (this.done || !this.ready) return;
    const it = this.items.find(k => k.state === "idle" || k.state === "picked");
    if (!it) return;
    this.sayKind(it.kind);
    if (!this.hand){ this.showHint(); this.time.delayedCall(3600, () => { if (this.hand && this.loaded < this.total){ this.hand.destroy(); this.hand = null; } }); }
  }

  // Waktu habis: sisa barang melompat sendiri ke gerbongnya. Tidak ada yang tertinggal.
  help(){
    if (this.done || this.assisted) return;
    this.assisted = true;
    this.held = null; this.selected = null;
    speak("Mars bantu, ya! Hop hop!");
    let i = 0;
    for (const it of this.items) if (it.state === "idle" || it.state === "picked"){
      const w = this.wagons.find(k => k.kind === it.kind);
      this.time.delayedCall(300 + i++ * 300, () => this.drop(it, w));
    }
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U, W = unit(this).W;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.assisted ? 1 : this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    const result = this.assisted || this.mistakes >= 4 ? "fail" : (this.mistakes <= 1 ? "win" : "ok");
    sfx.whistle();
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    // Kereta berangkat ke kanan dengan semua muatannya.
    this.time.delayedCall(600, () => {
      this.moving = true;
      const chug = this.time.addEvent({ delay: 220, loop: true, callback: () => sfx.chug() });
      this.tweens.add({ targets: this.train, x: W + U * 20, duration: 2200, ease: "Cubic.easeIn", onComplete: () => chug.remove() });
      this.wagons.forEach(w => this.tweens.add({ targets: w.pile.list, y: "-=" + U * 2, duration: 140, yoyo: true, repeat: 6 }));
    });
    endRound(this, "kereta", stars, result, { count: this.loaded, assisted: this.assisted, shapes: !!this.P.shapes }, 2600);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "kereta" }); }

  ujiStatus(){ return `kereta t${this.tier} muat=${this.loaded}/${this.total} salah=${this.mistakes} bantu=${this.assisted} siap=${this.ready}`; }
  ujiBot(){
    if (this.done || !this.ready || this.held) return;
    const it = this.items.find(k => k.state === "idle");
    if (!it) return;
    const right = this.wagons.find(k => k.kind === it.kind);
    const w = Math.random() < 0.15 ? pick(this.wagons) : right;
    const wx = this.train.x + w.box.x, wy = this.train.y + w.box.y;
    // Bergantian: seret, atau ketuk lalu ketuk gerbong.
    if (Math.random() < 0.5){
      this.down(it.img.x, it.img.y); this.move((it.img.x + wx) / 2, (it.img.y + wy) / 2); this.move(wx, wy); this.up(wx, wy);
    } else { this.down(it.img.x, it.img.y); this.up(it.img.x, it.img.y); setTimeout(() => this.down(wx, wy), 300); }
  }
}
