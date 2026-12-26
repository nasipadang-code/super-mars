// Misi Mandikan Bebek: bebek-bebek kena lumpur. Ketuk bebek yang kotor, Mars menyemprotnya dengan air sampai bersih.
// Melatih membidik sasaran yang bergerak. Bebek yang sudah bersih jangan disemprot (mulai tingkat 3).
import { loadBeachThen } from "../core/beachart.js";
import { inBeach } from "../core/world.js";
import { seaBand } from "../scenes/beach.js";
import { unit, sky, fit, COLOR, burst, hintHand, onResize } from "../core/ui.js";
import { sfx, speak, sayNumber, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, heroShort } from "../core/hero.js";
import { rig, wipeIn, goTo, ring, popNumber } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// speed: U per detik. spots: berapa kali semprot untuk satu bebek. clean: bebek bersih yang tidak boleh disemprot.
export const TIERS = [
  { dirty: 2, clean: 0, spots: 1, speed: 0,  size: 30 },
  { dirty: 3, clean: 0, spots: 2, speed: 6,  size: 27 },
  { dirty: 3, clean: 1, spots: 2, speed: 10, size: 25 },
  { dirty: 4, clean: 1, spots: 2, speed: 14, size: 23, turn: true },
  { dirty: 4, clean: 2, spots: 3, speed: 18, size: 22, turn: true, dive: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, dirty: P.dirty + 1, speed: P.speed + 3 });
// Titik lumpur pada gambar bebek (piksel gambar, dihitung dari titik air di bawah badan).
const SPOTS = [[-38, -16], [10, -24], [-14, -36], [32, -62], [-48, -36]];
const HELP_SECONDS = 90;

export class Bebek extends Phaser.Scene {
  constructor(){ super("bebek"); }

  create(){
    if (inBeach(this.game) && loadBeachThen(this, "beach", this.sys.settings.data)) return;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "bebek", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.bebek === 0;
    this.cleaned = 0; this.misses = 0; this.mistakes = 0; this.done = false; this.hand = null; this.assisted = false;
    this.ducks = []; this.t0 = this.time.now;
    this.talk = talker(this, 4500);
    wipeIn(this);

    // Kamar mandi: dinding ubin, lantai, bak mandi besar.
    // Pantai Ceria: bak mandi menjadi kolam karang di pantai.
    const beach = this.beach = inBeach(this.game);
    sky(this, beach ? 0x8ED8FF : 0xD6F4F7, beach ? 0xE8FAFF : 0xBCE8EE);
    const floorY = landscape ? H * 0.88 : H * 0.86;
    let g;
    if (beach){
      const sb = seaBand(this, H * 0.22, floorY);
      this.tweens.add({ targets: sb.foam, x: -sb.wrap, duration: 2600, repeat: -1 });
      g = this.add.graphics();
      g.fillStyle(0xFFE6A8, 1); g.fillRect(0, floorY - U * 3, W, H - floorY + U * 3);
      g.fillStyle(0xF2D49B, 1); for (let i = 0; i < 14; i++) g.fillEllipse((i * 37 % 100) / 100 * W, floorY + (i * 23 % 10) / 10 * (H - floorY), U * 2.4, U);
    } else {
    g = this.add.graphics();
    g.lineStyle(U * 0.4, 0xffffff, 0.8);
    for (let x = 0; x < W; x += U * 12) g.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += U * 12) g.lineBetween(0, y, W, y);
    g.fillStyle(0xF6D7A7, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xE8C08A, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, floorY, U * 0.6, H);
    // Jendela kecil dengan langit.
    const wx = landscape ? W * 0.12 : W * 0.82, wy = landscape ? H * 0.2 : H * 0.22;
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - U * 9, wy - U * 9, U * 18, U * 18, U * 3);
    g.lineStyle(U * 1, 0xffffff, 1); g.strokeRoundedRect(wx - U * 9, wy - U * 9, U * 18, U * 18, U * 3);
    g.lineBetween(wx, wy - U * 9, wx, wy + U * 9); g.lineBetween(wx - U * 9, wy, wx + U * 9, wy);
    }

    const tx0 = landscape ? W * 0.26 : U * 4, tx1 = landscape ? W - U * 6 : W - U * 4;
    const tTop = landscape ? H * 0.36 : H * 0.34, tBot = landscape ? floorY - U * 2 : H * 0.7;
    this.tub = { x0: tx0, x1: tx1, top: tTop, bot: tBot };
    const back = this.add.graphics();
    back.fillStyle(beach ? 0xB8EEF4 : 0xffffff, 1); back.fillRoundedRect(tx0, tTop, tx1 - tx0, tBot - tTop, U * 8);
    back.lineStyle(U * 0.8, COLOR.garis, 1); back.strokeRoundedRect(tx0, tTop, tx1 - tx0, tBot - tTop, U * 8);
    // Kaki bak.
    if (beach){
      // Batu karang di sisi kolam, rumput laut, dan bintang laut yang menempel.
      const rk = this.add.graphics().setDepth(14);
      for (const [x, y, r] of [[tx0, tBot - U * 4, U * 7], [tx1, tBot - U * 5, U * 8], [tx0 + U * 6, tBot + U * 1, U * 5], [tx1 - U * 7, tBot + U, U * 5]]){
        rk.fillStyle(COLOR.garis, 1); rk.fillCircle(x, y, r + U * 0.6);
        rk.fillStyle(0x9AA4B8, 1); rk.fillCircle(x, y, r);
        rk.fillStyle(0xC3CAD8, 1); rk.fillEllipse(x - r * 0.3, y - r * 0.4, r * 0.8, r * 0.4);
      }
      const sx = tx1 - U * 3, sy = tBot - U * 8, sr = U * 3, pts = [];
      for (let p = 0; p < 10; p++){ const a = -Math.PI / 2 + p * Math.PI / 5, rr = p % 2 ? sr * 0.45 : sr; pts.push({ x: sx + Math.cos(a) * rr, y: sy + Math.sin(a) * rr }); }
      rk.fillStyle(0xFF8A1F, 1); rk.lineStyle(U * 0.4, COLOR.garis, 1); rk.fillPoints(pts, true); rk.strokePoints(pts, true);
    } else if (!landscape || tBot < floorY - U * 4){
      g.fillStyle(0xFFD23F, 1);
      [tx0 + U * 10, tx1 - U * 10].forEach(x => { g.fillRoundedRect(x - U * 3, tBot - U * 2, U * 6, U * 8, U * 2); });
    }

    // Dua jalur bebek: belakang (lebih tinggi) dan depan. Air digambar di depan setiap jalur.
    const perLane = Math.ceil((this.P.dirty + this.P.clean) / 2);
    const size = Math.min(this.P.size * U, (tx1 - tx0) / (perLane * 1.2 + 0.3));
    this.size = size;
    const surf0 = tTop + U * 5 + size * 0.7, surf1 = surf0 + Math.min(size * 0.85, (tBot - surf0) * 0.55);
    this.lanes = [{ y: surf0, depth: 10 }, { y: surf1, depth: 12 }];
    this.water = this.lanes.map((ln, i) => ({ g: this.add.graphics().setDepth(ln.depth + 1), y: ln.y, phase: i * 2 }));
    this.rim = this.add.graphics().setDepth(14);
    if (beach){
      // Pinggir kolam dari batu karang bulat.
      const r = U * 3.4;
      this.rim.fillStyle(COLOR.garis, 1);
      for (let x = tx0; x <= tx1 + 1; x += r * 1.5) this.rim.fillCircle(x, tTop + U, r + U * 0.6);
      for (let x = tx0, i = 0; x <= tx1 + 1; x += r * 1.5, i++){
        this.rim.fillStyle(i % 3 ? 0x9AA4B8 : 0xAEB6C8, 1); this.rim.fillCircle(x, tTop + U, r);
        this.rim.fillStyle(0xC3CAD8, 1); this.rim.fillEllipse(x - r * 0.3, tTop + U - r * 0.4, r * 0.8, r * 0.4);
      }
    } else {
    this.rim.fillStyle(0xffffff, 1); this.rim.fillRoundedRect(tx0 - U * 2, tTop - U * 2, tx1 - tx0 + U * 4, U * 6, U * 3);
    this.rim.lineStyle(U * 0.8, COLOR.garis, 1); this.rim.strokeRoundedRect(tx0 - U * 2, tTop - U * 2, tx1 - tx0 + U * 4, U * 6, U * 3);
    }
    // Busa sabun di pinggir bak.
    for (let i = 0; i < 9; i++){
      const fx = tx0 + U * 4 + Math.random() * (tx1 - tx0 - U * 8);
      const f = this.add.circle(fx, tTop + U * 1, U * (1.8 + Math.random() * 2), 0xffffff, 1).setStrokeStyle(U * 0.4, 0xBFE3FA).setDepth(15);
      this.tweens.add({ targets: f, y: f.y - U * 1.5, scale: 1.15, duration: 900 + Math.random() * 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 800 });
    }

    // Mars memegang selang di sebelah kiri bak (layar lebar) atau di depan bak (layar tegak).
    const mh = landscape ? H * 0.34 : H * 0.17;
    const mx = landscape ? W * 0.13 : W * 0.2;
    this.mars = rig(this, heroType(this), mx, floorY + U * 2, mh).setDepth(16);
    this.nozzle = { x: mx + mh * 0.34, y: floorY + U * 2 - mh * 0.52 };
    const hose = this.add.graphics().setDepth(15);
    // Selang melengkung dari tangan Mars ke lantai, lalu keluar layar ke kiri (garis tepi supaya terbaca sebagai benda).
    const hc = new Phaser.Curves.Spline([this.nozzle.x, this.nozzle.y, this.nozzle.x + U * 3, this.nozzle.y + U * 10,
      mx + mh * 0.45, floorY + U * 5, mx - mh * 0.2, floorY + U * 8, -U * 6, floorY + U * 7]);
    const hp = hc.getPoints(40);
    hose.lineStyle(U * 3.4, COLOR.garis, 1); hose.strokePoints(hp);
    hose.lineStyle(U * 2.2, 0x2F7BEA, 1); hose.strokePoints(hp);
    this.noz = this.add.container(this.nozzle.x, this.nozzle.y).setDepth(17);
    const nz = this.add.graphics();
    nz.fillStyle(0xFFD23F, 1); nz.fillRoundedRect(-U * 1.6, -U * 1.6, U * 7, U * 3.2, U * 1.2);
    nz.lineStyle(U * 0.5, COLOR.garis, 1); nz.strokeRoundedRect(-U * 1.6, -U * 1.6, U * 7, U * 3.2, U * 1.2);
    this.noz.add(nz); this.noz.setAngle(-40);

    // Bebek: yang kotor dulu, lalu yang bersih. Dibagi ke dua jalur.
    const n = this.P.dirty + this.P.clean;
    const kinds = [...Array(this.P.dirty).fill(true), ...Array(this.P.clean).fill(false)];
    Phaser.Utils.Array.Shuffle(kinds);
    kinds.forEach((dirty, i) => this.addDuck(dirty, i % 2, i, n));

    this.dots = progressDots(this, this.P.dirty, "duck");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    const intro = this.P.clean ? "Ada bebek kena lumpur! Semprot yang kotor. Bebek yang bersih jangan disemprot, ya."
      : pick([`Bebek-bebek kena lumpur! Ketuk bebeknya, ${heroShort(this)} semprot sampai bersih!`, "Waktunya mandi! Semprot bebek yang kotor!"]);
    this.time.delayedCall(400, () => speak(intro));
    if (this.firstTime) this.time.delayedCall(1500, () => { const t = this.ducks.find(k => k.dirty); if (t && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = t; } });
    this.idle = idleHint(this, () => this.hint());
    this.quackEv = this.time.addEvent({ delay: 3800, loop: true, callback: () => { if (!this.done && Math.random() < 0.5) sfx.quack(); } });

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  addDuck(dirty, lane, i, n){
    const U = unit(this).U, ln = this.lanes[lane], t = this.tub;
    const size = this.size * (lane === 0 ? 0.88 : 1);
    const span = t.x1 - t.x0 - size * 1.2;
    const perLane = Math.ceil(n / 2), k = Math.floor(i / 2);
    const x = t.x0 + size * 0.6 + span * (perLane === 1 ? 0.5 : (k + 0.5) / perLane) + (lane ? size * 0.25 : -size * 0.25);
    const c = this.add.container(x, ln.y).setDepth(ln.depth);
    const img = fit(this.add.image(0, 0, "duck").setOrigin(0.5, 0.75), size);
    const mud = this.add.graphics();
    c.add([img, mud]);
    const dk = { c, img, mud, dirty, startedClean: !dirty, lane, size, spots: [], pending: 0, state: "swim",
      vx: (Math.random() < 0.5 ? -1 : 1) * this.P.speed * U * (0.8 + Math.random() * 0.4), phase: Math.random() * 6, nextTurn: 0, nextDive: this.time.now + 4000 + Math.random() * 5000 };
    if (dirty){
      const pts = Phaser.Utils.Array.Shuffle(SPOTS.slice()).slice(0, this.P.spots);
      dk.spots = pts.map(([px, py]) => ({ x: px * img.scale, y: py * img.scale, r: size * (0.07 + Math.random() * 0.03), alive: true }));
      this.drawMud(dk);
    }
    if (dk.vx < 0) c.scaleX = -1;
    this.ducks.push(dk);
  }

  drawMud(dk){
    dk.mud.clear();
    for (const s of dk.spots){
      if (!s.alive) continue;
      dk.mud.fillStyle(0x8A5A2B, 1);
      dk.mud.fillCircle(s.x, s.y, s.r); dk.mud.fillCircle(s.x + s.r * 0.8, s.y + s.r * 0.3, s.r * 0.7); dk.mud.fillCircle(s.x - s.r * 0.7, s.y + s.r * 0.4, s.r * 0.6);
      dk.mud.fillStyle(0xA87240, 1); dk.mud.fillCircle(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.35);
    }
  }

  center(dk){ return { x: dk.c.x, y: dk.c.y - dk.size * 0.3 }; }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U, t = this.tub;
    if (this.hand && this.hand.follow){
      const f = this.hand.follow, p = this.center(f);
      if (f.dirty) this.hand.setPosition(p.x + U * 2, p.y + U * 3); else { this.hand.destroy(); this.hand = null; }
    }
    // Air bergelombang di depan setiap jalur.
    for (const w of this.water){
      w.phase += dt * 2.2;
      w.g.clear(); w.g.fillStyle(0x7FD3F0, 0.82); w.g.beginPath();
      w.g.moveTo(t.x0 + U * 0.6, t.bot - U * 4);
      for (let x = t.x0 + U * 0.6; x <= t.x1 - U * 0.6; x += U * 3) w.g.lineTo(x, w.y + Math.sin(x / (U * 9) + w.phase) * U * 0.9);
      w.g.lineTo(t.x1 - U * 0.6, t.bot - U * 4); w.g.closePath(); w.g.fillPath();
      w.g.fillStyle(0xffffff, 0.5);
      for (let x = t.x0 + U * 6; x < t.x1 - U * 4; x += U * 14) w.g.fillEllipse(x + Math.sin(w.phase + x) * U, w.y + Math.sin(x / (U * 9) + w.phase) * U * 0.9 + U * 1.2, U * 5, U * 1.2);
    }
    if (this.time.now - this.t0 > HELP_SECONDS * 1000 && !this.done) this.help();
    for (const dk of this.ducks){
      dk.phase += dt * 3;
      // Mengapung naik-turun dan sedikit bergoyang.
      dk.img.y = Math.sin(dk.phase) * U * 0.7;
      dk.img.angle = Math.sin(dk.phase * 0.7) * 4;
      if (dk.state !== "swim" || !this.P.speed) continue;
      let sp = dk.vx * (dk.dirty ? 1 : 1.15);
      dk.c.x += sp * dt;
      const lo = t.x0 + dk.size * 0.6, hi = t.x1 - dk.size * 0.6;
      if (dk.c.x < lo){ dk.c.x = lo; dk.vx = Math.abs(dk.vx); }
      if (dk.c.x > hi){ dk.c.x = hi; dk.vx = -Math.abs(dk.vx); }
      // Bebek di jalur yang sama tidak saling menembus: berbalik arah bila terlalu dekat.
      for (const o of this.ducks) if (o !== dk && o.lane === dk.lane && Math.abs(o.c.x - dk.c.x) < dk.size * 0.75 && Math.sign(o.c.x - dk.c.x) === Math.sign(dk.vx)) dk.vx = -dk.vx;
      if (this.P.turn && time > dk.nextTurn){ dk.nextTurn = time + 1500 + Math.random() * 2500; if (Math.random() < 0.4) dk.vx = -dk.vx; }
      dk.c.scaleX = dk.vx < 0 ? -1 : 1;
      if (this.P.dive && dk.dirty && time > dk.nextDive && !dk.pending) this.dive(dk);
    }
    const tgt = this.ducks.find(k => k.dirty && k.state === "swim");
    if (tgt) this.mars.lookAt(tgt.c.x);
  }

  // Tingkat 5: bebek kotor kadang menyelam sebentar (tidak bisa disemprot saat di bawah air).
  dive(dk){
    const U = unit(this).U;
    dk.state = "dive"; dk.nextDive = this.time.now + 6000 + Math.random() * 5000;
    // Turun secukupnya supaya tetap di dalam bak, dan memudar seperti di bawah air.
    const down = Math.max(U * 2, Math.min(dk.size * 0.7, this.tub.bot - U * 2 - this.lanes[dk.lane].y - dk.size * 0.25));
    this.tweens.add({ targets: dk.c, y: this.lanes[dk.lane].y + down, alpha: 0.35, duration: 280, ease: "Quad.easeIn" });
    this.bubbles(dk.c.x, this.lanes[dk.lane].y, 5);
    this.time.delayedCall(1300, () => {
      if (!dk.c.active) return;
      this.tweens.add({ targets: dk.c, y: this.lanes[dk.lane].y, alpha: 1, duration: 320, ease: "Back.easeOut", onComplete: () => { dk.state = "swim"; } });
      this.splash(dk.c.x, this.lanes[dk.lane].y, U, 6); sfx.splash();
    });
  }

  hint(){
    if (this.done) return;
    this.talk("Ketuk bebek yang kotor!", { force: true });
    const t = this.ducks.find(k => k.dirty && k.state === "swim");
    if (!t || this.hand) return;
    this.hand = hintHand(this, unit(this).U); this.hand.follow = t;
    this.time.delayedCall(2500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const dk of this.ducks){
      if (dk.state !== "swim") continue;
      const p = this.center(dk), dd = Math.hypot(p.x - x, p.y - y);
      const score = dd - (dk.dirty ? U * 5 : 0);
      if (dd < Math.max(U * 13, dk.size * 0.62) && score < bd){ bd = score; best = dk; }
    }
    this.aimAt(best ? this.center(best).x : x, best ? this.center(best).y : y);
    sfx.spray();
    this.mars.extra.lean = best && best.c.x < this.mars.x ? -6 : 6;
    this.mars.pointDir = best && best.c.x < this.mars.x ? -1 : 1; this.mars.poseFor("point", 420);
    this.time.delayedCall(260, () => { this.mars.extra.lean = 0; });
    if (!best){
      this.misses++;
      this.stream(() => ({ x, y }), () => { this.splash(x, y, U, 5); sfx.splash(); });
      return;
    }
    if (best.dirty){
      if (best.pending >= best.spots.filter(s => s.alive).length) return;
      best.pending++;
      this.stream(() => this.center(best), () => this.wash(best));
    } else this.stream(() => this.center(best), () => this.oops(best));
  }

  aimAt(x, y){
    const a = Phaser.Math.RadToDeg(Math.atan2(y - this.nozzle.y, x - this.nozzle.x));
    this.tweens.add({ targets: this.noz, angle: Phaser.Math.Clamp(a, -150, 20), duration: 80 });
  }

  // Semburan air: butir-butir air terbang melengkung dari selang ke sasaran (sasaran boleh bergerak).
  stream(getTo, onArrive){
    const U = unit(this).U, from = this.nozzle;
    const N = 9;
    for (let i = 0; i < N; i++){
      const drop = this.add.circle(from.x, from.y, U * (1.6 - i * 0.08), 0x7FD3F0, 1).setStrokeStyle(U * 0.3, 0xffffff).setDepth(30);
      const o = { t: 0 };
      this.tweens.add({ targets: o, t: 1, duration: 300, delay: i * 22, ease: "Sine.easeIn",
        onUpdate: () => {
          const to = getTo(), mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - U * 18;
          const u = o.t, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
          drop.setPosition(a * from.x + b * mx + c * to.x, a * from.y + b * my + c * to.y);
        },
        onComplete: () => { drop.destroy(); if (i === N - 1) onArrive(); } });
    }
  }

  splash(x, y, U, n = 8){
    ring(this, x, y, U, 0x7FD3F0, 3);
    for (let i = 0; i < n; i++){
      const a = -Math.PI * (0.15 + Math.random() * 0.7), d = U * (5 + Math.random() * 6);
      const s = this.add.circle(x, y, U * (0.8 + Math.random() * 0.6), 0x7FD3F0, 1).setDepth(31);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => s.destroy() });
    }
  }

  bubbles(x, y, n = 6){
    const U = unit(this).U;
    for (let i = 0; i < n; i++){
      const b = this.add.circle(x + (Math.random() - 0.5) * U * 12, y, U * (1 + Math.random() * 1.6), 0xffffff, 0.2).setStrokeStyle(U * 0.4, 0xffffff).setDepth(32);
      this.tweens.add({ targets: b, y: y - U * (8 + Math.random() * 12), x: b.x + (Math.random() - 0.5) * U * 6, alpha: 0, duration: 700 + Math.random() * 500, delay: i * 50, onComplete: () => b.destroy() });
    }
  }

  wash(dk){
    if (!dk.c.active || !dk.dirty) return;
    const U = unit(this).U, p = this.center(dk);
    dk.pending = Math.max(0, dk.pending - 1);
    this.splash(p.x, p.y, U, 6); sfx.splash();
    const s = dk.spots.find(k => k.alive);
    if (!s) return;
    s.alive = false; this.drawMud(dk);
    this.bubbles(p.x, p.y, 5); sfx.bubble();
    // Bebek kaget kena air, lalu tertawa.
    dk.img.setTexture("duckWow");
    const sx = dk.img.scaleX, sy = dk.img.scaleY;
    this.tweens.add({ targets: dk.img, scaleX: sx * 1.15, scaleY: sy * 0.88, duration: 90, yoyo: true });
    this.time.delayedCall(350, () => { if (dk.img.active && dk.dirty) dk.img.setTexture("duck"); });
    if (dk.spots.some(k => k.alive)) return;
    // Bersih!
    dk.dirty = false; dk.pending = 0;
    this.cleaned++;
    dk.img.setTexture("duckHappy");
    sfx.quack(); this.time.delayedCall(200, () => sfx.star());
    burst(this, p.x, p.y, U, 0xffffff, 12);
    popNumber(this, p.x, p.y - dk.size * 0.5, this.cleaned, U);
    this.dots.fill(this.cleaned - 1, "duckHappy");
    sayNumber(this.cleaned, this.english);
    // Melompat kecil keluar air sambil berputar, lalu mengapung gembira.
    const by = dk.c.y;
    dk.state = "jump";
    this.tweens.chain({ targets: dk.c, tweens: [
      { y: by - dk.size * 0.45, duration: 260, ease: "Quad.easeOut" },
      { y: by, duration: 260, ease: "Quad.easeIn", onComplete: () => { this.splash(dk.c.x, this.lanes[dk.lane].y, U, 6); dk.state = "swim"; } }
    ]});
    this.tweens.add({ targets: dk.img, angle: 360, duration: 520 });
    this.marsCheer();
    if (this.cleaned >= this.P.dirty) this.finish();
  }

  oops(dk){
    if (!dk.c.active) return;
    const U = unit(this).U, p = this.center(dk);
    this.splash(p.x, p.y, U, 6); sfx.splash();
    if (!dk.startedClean){ sfx.giggle(); return; }
    this.mistakes++;
    sfx.quack();
    dk.img.setTexture("duckWow");
    // Bebek bersih mengibas-ngibaskan air: "aku sudah bersih!"
    this.tweens.add({ targets: dk.img, angle: { from: -14, to: 14 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => { if (dk.img.active) dk.img.setTexture("duck"); } });
    this.mars.react("no");
    this.talk("Eh, bebek ini sudah bersih! Cari yang kotor.");
  }

  marsCheer(){
    const U = unit(this).U;
    if (!this.mars.jump(U * 5, { face: "happy", quiet: true })) this.mars.setFace("happy");
  }

  // Terlalu lama: hujan sabun dari Mars membersihkan sisa bebek. Ronde tetap selesai dengan senang.
  help(){
    if (this.done || this.assisted) return;
    this.assisted = true;
    const U = unit(this).U, { W } = unit(this);
    speak(`${heroShort(this)} bantu, ya! Hujan air!`);
    for (let i = 0; i < 40; i++){
      const r = this.add.circle(Math.random() * W, -U * 5, U * 1.2, 0x7FD3F0, 1).setDepth(33);
      this.tweens.add({ targets: r, y: this.tub.bot, duration: 700 + Math.random() * 500, delay: Math.random() * 900, onComplete: () => r.destroy() });
    }
    this.time.delayedCall(1300, () => {
      for (const dk of this.ducks) if (dk.dirty){ dk.spots.forEach(s => { s.alive = false; }); dk.spots.push({ alive: true, x: 0, y: 0, r: 0 }); this.wash(dk); }
    });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop(); this.quackEv.remove();
    for (const dk of this.ducks){ dk.img.setTexture("duckHappy"); this.time.delayedCall(Math.random() * 400, () => sfx.quack()); }
    const e = this.mistakes + Math.floor(this.misses / 4);
    const stars = this.assisted ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = this.assisted || this.mistakes >= 3 || this.misses >= this.P.dirty * 5 ? "fail"
      : (this.mistakes <= 1 && this.misses <= this.P.dirty * 2 ? "win" : "ok");
    this.mars.rest("happy");
    this.time.delayedCall(700, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    this.time.delayedCall(300, () => this.bubbles(W2(this) / 2, this.tub.top, 14));
    endRound(this, "bebek", stars, result, { count: this.cleaned, assisted: this.assisted }, 1900);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "bebek" }); }

  ujiStatus(){ return `bebek t${this.tier} bersih=${this.cleaned}/${this.P.dirty} meleset=${this.misses} salah=${this.mistakes} bantu=${this.assisted}`; }
  ujiBot(){
    if (this.done) return;
    const r = Math.random(), sw = this.ducks.filter(k => k.state === "swim");
    if (r < 0.1){ const k = sw.find(z => !z.dirty); if (k){ const p = this.center(k); return this.tap(p.x, p.y); } }
    if (r < 0.25) return this.tap(this.tub.x0 + Math.random() * (this.tub.x1 - this.tub.x0), this.tub.bot - unit(this).U * 3);
    const t = sw.find(k => k.dirty);
    if (t){ const p = this.center(t); this.tap(p.x + (Math.random() - 0.5) * 20, p.y + (Math.random() - 0.5) * 20); }
  }
}
const W2 = s => unit(s).W;
