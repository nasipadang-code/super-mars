// Misi Labirin Kucing: seekor anak kucing tersesat di ujung labirin pagar tanaman. Seret jari, Mars mengikuti
// lorong menuju kucing. Ambil jeruk di jalan buntu untuk bintang penuh.
// Tingkat 3 ke atas: pagar berkunci, cari kunci emas dulu. Tingkat 4 ke atas: bola nakal menggelinding di lorong,
// tunggu saat yang tepat untuk lewat. Tidak ada kalah: tertabrak bola hanya membuat Mars mundur selangkah.
import { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text } from "../core/ui.js";
import { sfx, retro, speak, pick, hush } from "../core/audio.js";
import { data, setupLevel } from "../core/progress.js";
import { heroType, buddyType, heroShort, heroName } from "../core/hero.js";
import { rig, wipeIn, goTo, ring } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";

// cols x rows untuk layar tegak (layar mendatar ditukar). fruit: jeruk tersebar. key: pagar berkunci. balls: bola nakal.
export const TIERS = [
  { cols: 3, rows: 4, fruit: 1, rounds: 3, key: false, balls: 0, step: 190 },
  { cols: 4, rows: 5, fruit: 2, rounds: 2, key: false, balls: 0, step: 180 },
  { cols: 5, rows: 6, fruit: 2, rounds: 2, key: true,  balls: 0, step: 170 },
  { cols: 5, rows: 7, fruit: 3, rounds: 2, key: true,  balls: 1, step: 165, ballMs: 650 },
  { cols: 6, rows: 8, fruit: 3, rounds: 2, key: true,  balls: 2, step: 160, ballMs: 560 }
];
// Level genap: labirin satu baris lebih panjang dan satu jeruk lebih banyak.
const STEP = P => ({ ...P, rows: P.rows + 1, fruit: P.fruit + 1 });
const KITTENS = [["catOrange", "catOrangeHappy"], ["catWhite", "catWhiteHappy"], ["catBlack", "catBlackHappy"]];

// ---------- labirin (tanpa layar, bisa diuji) ----------
// right[r][c]: ada dinding antara (c, r) dan (c+1, r). down[r][c]: ada dinding antara (c, r) dan (c, r+1).
export function makeMaze(cols, rows, rnd = Math.random){
  const right = [...Array(rows)].map(() => Array(cols).fill(true));
  const down = [...Array(rows)].map(() => Array(cols).fill(true));
  const seen = [...Array(rows)].map(() => Array(cols).fill(false));
  const stack = [[0, rows - 1]]; seen[rows - 1][0] = true;
  while (stack.length){
    const [c, r] = stack[stack.length - 1];
    const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !seen[y][x]);
    if (!nb.length){ stack.pop(); continue; }
    const [x, y] = nb[Math.floor(rnd() * nb.length)];
    if (x !== c) right[r][Math.min(x, c)] = false; else down[Math.min(y, r)][c] = false;
    seen[y][x] = true; stack.push([x, y]);
  }
  return { cols, rows, right, down };
}
export function open(m, c, r, dc, dr, gate){
  const x = c + dc, y = r + dr;
  if (c < 0 || r < 0 || c >= m.cols || r >= m.rows || x < 0 || y < 0 || x >= m.cols || y >= m.rows) return false;
  if (gate && gate.closed && ((gate.a[0] === c && gate.a[1] === r && gate.b[0] === x && gate.b[1] === y) || (gate.b[0] === c && gate.b[1] === r && gate.a[0] === x && gate.a[1] === y))) return false;
  if (dc) return !m.right[r][Math.min(c, x)];
  return !m.down[Math.min(r, y)][c];
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export function bfs(m, from, gate){
  const dist = [...Array(m.rows)].map(() => Array(m.cols).fill(-1)), prev = {};
  const q = [from]; dist[from[1]][from[0]] = 0;
  while (q.length){
    const [c, r] = q.shift();
    for (const [dc, dr] of DIRS) if (open(m, c, r, dc, dr, gate) && dist[r + dr][c + dc] < 0){
      dist[r + dr][c + dc] = dist[r][c] + 1; prev[(c + dc) + "," + (r + dr)] = [c, r]; q.push([c + dc, r + dr]);
    }
  }
  const path = to => { const out = [to]; let k = to; while (prev[k[0] + "," + k[1]]){ k = prev[k[0] + "," + k[1]]; out.unshift(k); } return out; };
  return { dist, path };
}
// Susun satu ronde: labirin, kucing, pagar dan kunci, jeruk, lorong bola.
export function makeRound(P, cols, rows, rnd = Math.random){
  const m = makeMaze(cols, rows, rnd);
  const start = [0, rows - 1];
  const b = bfs(m, start);
  let goal = start, far = -1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (b.dist[r][c] > far){ far = b.dist[r][c]; goal = [c, r]; }
  const sol = b.path(goal);
  const key = (c, r) => c + "," + r;
  const used = new Set([key(...start), key(...goal)]);
  const deg = (c, r) => DIRS.filter(([dc, dr]) => open(m, c, r, dc, dr)).length;
  let gate = null, keyCell = null;
  if (P.key && sol.length >= 5){
    const i = Math.max(2, Math.floor(sol.length * 0.65));
    gate = { a: sol[i - 1], b: sol[i], closed: true };
    const side = bfs(m, start, gate);
    const onSol = new Set(sol.map(p => key(...p)));
    let best = null, bd = -1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++){
      const dd = side.dist[r][c];
      if (dd < 1 || used.has(key(c, r))) continue;
      const score = dd + (onSol.has(key(c, r)) ? -6 : 0) + (deg(c, r) === 1 ? 4 : 0);
      if (score > bd){ bd = score; best = [c, r]; }
    }
    keyCell = best; if (keyCell) used.add(key(...keyCell)); else gate = null;
  }
  // Jeruk: utamakan jalan buntu, lalu sel acak.
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!used.has(key(c, r))) cells.push([c, r]);
  cells.sort((p, q) => (deg(...p) === 1 ? 0 : 1) - (deg(...q) === 1 ? 0 : 1) || rnd() - 0.5);
  const fruit = cells.slice(0, P.fruit);
  fruit.forEach(p => used.add(key(...p)));
  // Lorong bola: deret lurus terbuka sepanjang 3 sel atau lebih, tidak lewat awal, kucing, kunci.
  const lanes = [];
  const block = new Set([key(...start), key(...goal), keyCell ? key(...keyCell) : ""]);
  for (const [dc, dr] of [[1, 0], [0, 1]]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++){
    if (open(m, c - dc, r - dr, dc, dr)) continue; // bukan awal deret
    const run = [[c, r]];
    let x = c, y = r;
    while (open(m, x, y, dc, dr)){ x += dc; y += dr; run.push([x, y]); }
    const ok = run.filter(p => !block.has(key(...p)));
    if (ok.length === run.length && run.length >= 3) lanes.push(run);
  }
  lanes.sort(() => rnd() - 0.5);
  const balls = lanes.slice(0, P.balls || 0);
  return { m, start, goal, sol, gate, keyCell, fruit, balls };
}

export class Labirin extends Phaser.Scene {
  constructor(){ super("labirin"); }

  create(){
    this.botOn = false;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "labirin", TIERS, STEP);
    this.firstTime = d.wins.labirin === 0;
    this.round = 0; this.got = 0; this.totalFruit = 0; this.hits = 0; this.hints = 0; this.done = false; this.hand = null;
    this.talk = talker(this, 3500);
    wipeIn(this);
    sky(this, 0xA6E38F, 0x7CCB6A);
    // Rumput: titik-titik bunga kecil.
    const g = this.add.graphics();
    for (let i = 0; i < 60; i++){
      g.fillStyle([0xffffff, 0xFFD23F, 0xFF8FB1][i % 3], 0.7);
      g.fillCircle(((i * 0.37) % 1) * W, ((i * 0.61) % 1) * H, U * (0.5 + (i % 3) * 0.3));
    }
    this.cols = landscape ? this.P.rows : this.P.cols;
    this.rows = landscape ? this.P.cols : this.P.rows;
    // Area labirin; di layar mendatar Mars dan Super L menonton di samping.
    const top = U * 18, side = landscape ? W * 0.14 : U * 4;
    const aw = W - side * 2, ah = H - top - (landscape ? U * 4 : U * 16);
    this.cell = Math.min(aw / this.cols, ah / this.rows);
    this.ox = W / 2 - this.cell * this.cols / 2;
    this.oy = top + (ah - this.cell * this.rows) / 2;
    this.kid = rig(this, buddyType(this), landscape ? side * 0.5 : W * 0.86, landscape ? H * 0.9 : H - U * 1.5, landscape ? H * 0.22 : U * 13).setDepth(5);

    this.dots = progressDots(this, this.P.rounds, "catOrange");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 6500);

    // Kendali: tekan dan seret; Mars berjalan ke arah jari, selangkah demi selangkah lewat lorong yang terbuka.
    this.pointer = null;
    this.input.on("pointerdown", (p, over) => { if (over.length) return; this.pointer = p; this.stepToward(); });
    this.input.on("pointerup", () => { this.pointer = null; });
    if (this.input.keyboard) for (const [k, dc, dr] of [["LEFT", -1, 0], ["RIGHT", 1, 0], ["UP", 0, -1], ["DOWN", 0, 1]]) this.input.keyboard.on("keydown-" + k, () => this.tryMove(dc, dr));

    this.time.delayedCall(300, () => this.build());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  cx(c){ return this.ox + (c + 0.5) * this.cell; }
  cy(r){ return this.oy + (r + 0.5) * this.cell; }

  // ---------- satu ronde ----------
  build(){
    const { U } = unit(this);
    const R = makeRound(this.P, this.cols, this.rows);
    Object.assign(this, { m: R.m, gate: R.gate, goalCell: R.goal });
    this.hasKey = !R.gate;
    this.layer = this.add.container(0, 0).setDepth(2);
    const cs = this.cell, lw = Math.max(U * 1.6, cs * 0.16);
    // Lantai: ubin pasir lembut.
    const floor = this.add.graphics();
    floor.fillStyle(0x4FA84A, 1); floor.fillRoundedRect(this.ox - lw, this.oy - lw, cs * this.cols + lw * 2, cs * this.rows + lw * 2, lw);
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++){
      floor.fillStyle((r + c) % 2 ? 0xFBE7C2 : 0xF6DDB0, 1);
      floor.fillRect(this.ox + c * cs, this.oy + r * cs, cs + 1, cs + 1);
    }
    // Pagar tanaman: garis tebal hijau tua dengan bulatan di ujung, lalu hijau muda di atasnya.
    const hedge = this.add.graphics();
    const segs = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++){
      if (c < this.cols - 1 && this.m.right[r][c]) segs.push([this.ox + (c + 1) * cs, this.oy + r * cs, this.ox + (c + 1) * cs, this.oy + (r + 1) * cs]);
      if (r < this.rows - 1 && this.m.down[r][c]) segs.push([this.ox + c * cs, this.oy + (r + 1) * cs, this.ox + (c + 1) * cs, this.oy + (r + 1) * cs]);
    }
    const X0 = this.ox, Y0 = this.oy, X1 = this.ox + cs * this.cols, Y1 = this.oy + cs * this.rows;
    segs.push([X0, Y0, X1, Y0], [X0, Y1, X1, Y1], [X0, Y0, X0, Y1], [X1, Y0, X1, Y1]);
    for (const [w, col] of [[lw + U * 0.8, 0x2B2350], [lw, 0x4FA84A], [lw * 0.45, 0x7ED36B]]){
      hedge.lineStyle(w, col, 1);
      for (const s of segs){ hedge.lineBetween(...s); hedge.fillStyle(col, 1); hedge.fillCircle(s[0], s[1], w / 2); hedge.fillCircle(s[2], s[3], w / 2); }
    }
    // Bunga kecil di pagar.
    for (let i = 0; i < segs.length; i += 3){
      const s = segs[i], t = 0.3 + (i % 5) * 0.1;
      hedge.fillStyle([0xFF8FB1, 0xFFD23F, 0xffffff][i % 3], 1); hedge.fillCircle(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, lw * 0.18);
    }
    this.layer.add([floor, hedge]);
    this.trail = this.add.graphics(); this.layer.add(this.trail); this.trailPts = [];

    // Kucing di kardus di ujung labirin.
    const [kc, kr] = R.goal;
    const kit = KITTENS[this.round % KITTENS.length];
    const box = this.add.graphics();
    box.fillStyle(0xC98A4B, 1); box.fillRoundedRect(this.cx(kc) - cs * 0.32, this.cy(kr) + cs * 0.02, cs * 0.64, cs * 0.34, cs * 0.05);
    box.lineStyle(U * 0.4, COLOR.garis, 1); box.strokeRoundedRect(this.cx(kc) - cs * 0.32, this.cy(kr) + cs * 0.02, cs * 0.64, cs * 0.34, cs * 0.05);
    this.kitten = fit(this.add.image(this.cx(kc), this.cy(kr) + cs * 0.12, kit[0]), cs * 0.68).setOrigin(0.5, 1);
    this.kitten.happyKey = kit[1];
    this.layer.add([this.kitten, box]);
    this.tweens.add({ targets: this.kitten, y: this.kitten.y - cs * 0.05, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.meowEv = this.time.addEvent({ delay: 3800, loop: true, callback: () => this.meowCall() });

    // Pagar berkunci dan kunci emas.
    if (this.gate){
      const [a, b] = [this.gate.a, this.gate.b];
      const gx = (this.cx(a[0]) + this.cx(b[0])) / 2, gy = (this.cy(a[1]) + this.cy(b[1])) / 2;
      const horiz = a[1] !== b[1]; // pagar melintang di lorong tegak
      const gc = this.add.container(gx, gy).setAngle(horiz ? 0 : 90);
      const fg = this.add.graphics();
      fg.fillStyle(0xFFB347, 1); fg.lineStyle(U * 0.4, COLOR.garis, 1);
      for (let i = -2; i <= 2; i++){ fg.fillRoundedRect(i * cs * 0.17 - cs * 0.05, -cs * 0.17, cs * 0.1, cs * 0.34, cs * 0.03); fg.strokeRoundedRect(i * cs * 0.17 - cs * 0.05, -cs * 0.17, cs * 0.1, cs * 0.34, cs * 0.03); }
      fg.fillRect(-cs * 0.45, -cs * 0.07, cs * 0.9, cs * 0.06); fg.strokeRect(-cs * 0.45, -cs * 0.07, cs * 0.9, cs * 0.06);
      const lock = this.add.container(0, cs * 0.02).setAngle(horiz ? 0 : -90);
      const lg = this.add.graphics();
      lg.lineStyle(cs * 0.04, COLOR.garis, 1); lg.strokeCircle(0, -cs * 0.08, cs * 0.07);
      lg.fillStyle(0xFFD23F, 1); lg.fillRoundedRect(-cs * 0.11, -cs * 0.06, cs * 0.22, cs * 0.17, cs * 0.03); lg.lineStyle(U * 0.35, COLOR.garis, 1); lg.strokeRoundedRect(-cs * 0.11, -cs * 0.06, cs * 0.22, cs * 0.17, cs * 0.03);
      lg.fillStyle(COLOR.garis, 1); lg.fillCircle(0, cs * 0.02, cs * 0.025);
      lock.add(lg); gc.add([fg, lock]);
      this.layer.add(gc); this.gateObj = gc; this.lock = lock;
      const [qc, qr] = R.keyCell;
      this.keyObj = this.drawKey(this.cx(qc), this.cy(qr), cs * 0.5);
      this.keyCell = R.keyCell;
      this.layer.add(this.keyObj);
      this.tweens.add({ targets: this.keyObj, angle: { from: -12, to: 12 }, y: this.keyObj.y - cs * 0.06, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Jeruk.
    this.fruits = R.fruit.map(([c, r]) => {
      const f = fit(this.add.image(this.cx(c), this.cy(r), "fruit_jeruk"), cs * 0.5);
      this.tweens.add({ targets: f, scale: f.scale * 1.1, duration: 500 + Math.random() * 200, yoyo: true, repeat: -1 });
      this.layer.add(f); return { c, r, img: f, got: false };
    });
    this.totalFruit += R.fruit.length;

    // Bola nakal bolak-balik di lorong.
    this.balls = R.balls.map((lane, i) => {
      const img = fit(this.add.image(this.cx(lane[0][0]), this.cy(lane[0][1]), "ball"), cs * 0.58);
      this.layer.add(img);
      const o = { lane, i: 0, dir: 1, img, c: lane[0][0], r: lane[0][1] };
      o.ev = this.time.addEvent({ delay: this.P.ballMs + i * 90, loop: true, callback: () => this.rollBall(o) });
      return o;
    });

    // Mars di pintu masuk.
    const [sc, sr] = R.start;
    this.mc = sc; this.mr = sr; this.moving = false;
    this.mars = rig(this, heroType(this), this.cx(sc), this.cy(sr) + cs * 0.38, cs * 0.82, "happy").setDepth(10);
    this.mars.fidget = false;
    this.mars.setScale(0.01); this.tweens.add({ targets: this.mars, scale: this.mars.base, duration: 380, ease: "Back.easeOut" });
    this.carry = null;

    this.layer.setAlpha(0); this.tweens.add({ targets: this.layer, alpha: 1, duration: 350 });
    if (this.round === 0) this.talk(this.firstTime ? `Anak kucing tersesat! Seret jarimu, bawa ${heroShort(this)} ke kucingnya.` : pick(["Ayo cari jalan ke anak kucing!", "Kucingnya memanggil! Ayo ke sana!"]), { force: true });
    else this.talk(pick(["Labirin baru! Ayo!", "Ada kucing lagi yang tersesat!"]), { force: true });
    if (this.gate && this.round === 0) this.time.delayedCall(2600, () => this.talk("Ada pagar terkunci! Cari kunci emasnya dulu.", { force: true }));
    if (this.firstTime && this.round === 0) this.time.delayedCall(1500, () => this.hint());
    this.busy = false;
  }

  drawKey(x, y, s){
    const c = this.add.container(x, y);
    const g = this.add.graphics(), lw = Math.max(2, s * 0.08);
    g.fillStyle(0xFFD23F, 1); g.lineStyle(lw, COLOR.garis, 1);
    g.fillCircle(-s * 0.25, 0, s * 0.22); g.strokeCircle(-s * 0.25, 0, s * 0.22);
    g.fillStyle(0xFFF6C8, 1); g.fillCircle(-s * 0.25, 0, s * 0.08);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.05, -s * 0.06, s * 0.5, s * 0.12); g.strokeRect(-s * 0.05, -s * 0.06, s * 0.5, s * 0.12);
    g.fillRect(s * 0.3, 0, s * 0.08, s * 0.16); g.strokeRect(s * 0.3, 0, s * 0.08, s * 0.16);
    g.fillRect(s * 0.15, 0, s * 0.08, s * 0.12); g.strokeRect(s * 0.15, 0, s * 0.08, s * 0.12);
    c.add(g);
    const glint = this.add.star(-s * 0.35, -s * 0.15, 4, s * 0.03, s * 0.1, 0xffffff);
    this.tweens.add({ targets: glint, scale: { from: 0.2, to: 1.2 }, alpha: { from: 1, to: 0 }, duration: 600, repeat: -1, repeatDelay: 900 });
    c.add(glint);
    return c;
  }

  meowCall(){
    if (this.done || this.busy || !this.kitten) return;
    sfx.meow();
    const cs = this.cell, U = unit(this).U;
    const b = text(this, this.kitten.x + cs * 0.3, this.kitten.y - cs * 0.75, "Meong!", Math.max(U * 3.2, cs * 0.18), "#FF8A1F").setDepth(12).setScale(0.3);
    this.tweens.add({ targets: b, scale: 1, y: b.y - cs * 0.1, duration: 260, ease: "Back.easeOut" });
    this.tweens.add({ targets: b, alpha: 0, delay: 900, duration: 300, onComplete: () => b.destroy() });
    this.mars.lookAt(this.kitten.x);
  }

  // ---------- gerak ----------
  update(){
    if (this.pointer && this.pointer.isDown && !this.moving) this.stepToward();
    if (this.carry && this.mars){ this.carry.setPosition(this.mars.x + this.cell * 0.28, this.mars.y - this.cell * 0.85); }
  }

  stepToward(){
    if (!this.pointer || this.moving || this.busy || this.done || !this.mars) return;
    const p = this.pointer, cs = this.cell;
    const dx = p.x - this.cx(this.mc), dy = p.y - this.cy(this.mr);
    if (Math.abs(dx) < cs * 0.45 && Math.abs(dy) < cs * 0.45) return;
    const first = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    const second = Math.abs(dx) >= Math.abs(dy) ? [0, Math.sign(dy)] : [Math.sign(dx), 0];
    const minor = Math.abs(dx) >= Math.abs(dy) ? Math.abs(dy) : Math.abs(dx);
    if (this.canGo(...first)) return this.move(...first);
    if (minor > cs * 0.45 && this.canGo(...second)) return this.move(...second);
    this.bonk(...first);
  }

  tryMove(dc, dr){ if (!this.m || !this.mars || this.moving || this.busy || this.done) return; if (this.canGo(dc, dr)) this.move(dc, dr); else this.bonk(dc, dr); }
  canGo(dc, dr){ return (dc || dr) && open(this.m, this.mc, this.mr, dc, dr, this.gate && !this.hasKey ? this.gate : null); }

  bonk(dc, dr){
    if (this.bonkAt && this.time.now - this.bonkAt < 450) return;
    this.bonkAt = this.time.now;
    const U = unit(this).U, cs = this.cell;
    // Menabrak pagar terkunci: gemboknya bergoyang.
    if (this.gate && this.gate.closed && !this.hasKey && open(this.m, this.mc, this.mr, dc, dr)){
      retro("salah", { vol: 0.8, fallback: () => sfx.tick() }); this.events.emit("miss"); this.tweens.add({ targets: this.lock, angle: { from: this.lock.angle - 15, to: this.lock.angle + 15 }, duration: 80, yoyo: true, repeat: 2 });
      this.mars.react("no");
      this.talk("Pagarnya terkunci! Cari kunci emas dulu.", { force: true });
      return;
    }
    sfx.thud();
    this.tweens.add({ targets: this.mars, x: this.mars.x + dc * cs * 0.12, y: this.mars.y + dr * cs * 0.12, duration: 70, yoyo: true });
    const leaf = this.add.circle(this.mars.x + dc * cs * 0.45, this.mars.y - cs * 0.4 + dr * cs * 0.45, U * 0.8, 0x7ED36B).setDepth(11);
    this.tweens.add({ targets: leaf, y: leaf.y + cs * 0.3, x: leaf.x + U * 2, alpha: 0, duration: 600, onComplete: () => leaf.destroy() });
  }

  move(dc, dr){
    const cs = this.cell;
    this.moving = true;
    const fc = this.mc, fr = this.mr;
    this.prevCell = [fc, fr];
    this.mc += dc; this.mr += dr;
    if (this.hand){ this.hand.destroy(); this.hand = null; this.pathDots && this.pathDots.destroy(); this.pathDots = null; }
    this.idle.poke();
    if (dc) this.mars.extra.lean = dc * 6;
    // Super L berlari dengan kakinya sendiri di setiap langkah.
    if (this.mars.parts.armL){ this.mars.runDir = dc * 0.6; this.mars.runRate = 3.6; this.mars.poseFor("run", this.P.step + 90); }
    retro("langkah", { rate: 0.94 + Math.random() * 0.12, fallback: () => sfx.tap() });
    this.trailPts.push([this.cx(fc), this.cy(fr) + cs * 0.3]);
    this.drawTrail();
    this.tweens.add({ targets: this.mars, x: this.cx(this.mc), y: this.cy(this.mr) + cs * 0.38, duration: this.P.step, ease: "Sine.easeInOut",
      onUpdate: tw => { const k = tw.progress; this.mars.homeY = this.mars.y; this.mars.extra.head = Math.sin(k * Math.PI) * 4; },
      onComplete: () => { this.moving = false; this.mars.extra.lean = 0; this.arrive(); } });
    // Langkah kecil: memantul.
    const s = this.mars.base;
    this.tweens.add({ targets: this.mars, scaleY: s * 1.08, scaleX: s * 0.94, duration: this.P.step / 2, yoyo: true, onComplete: () => this.mars.setScale(s) });
  }

  drawTrail(){
    const g = this.trail, cs = this.cell; g.clear();
    const pts = this.trailPts.slice(-14);
    pts.forEach(([x, y], i) => { g.fillStyle(0xC98A4B, 0.15 + i / pts.length * 0.35); g.fillEllipse(x + (i % 2 ? cs * 0.06 : -cs * 0.06), y, cs * 0.1, cs * 0.06); });
  }

  arrive(){
    const U = unit(this).U, cs = this.cell;
    // Jeruk.
    const f = this.fruits.find(o => !o.got && o.c === this.mc && o.r === this.mr);
    if (f){
      f.got = true; this.got++;
      retro("jeruk", { rate: 1 + Math.min(5, this.got) * 0.06, fallback: () => { sfx.yum(); sfx.count(this.got); } });
      burst(this, f.img.x, f.img.y, U, COLOR.oranye, 8);
      this.tweens.killTweensOf(f.img);
      this.tweens.add({ targets: f.img, y: f.img.y - cs * 0.6, scale: 0, duration: 380, ease: "Back.easeIn", onComplete: () => f.img.destroy() });
      this.mars.setFace("happy");
      if (this.fruits.every(o => o.got) && this.fruits.length > 1) this.talk("Semua jeruk terkumpul!", { force: true });
    }
    // Kunci.
    if (this.keyObj && !this.hasKey && this.keyCell[0] === this.mc && this.keyCell[1] === this.mr){
      this.hasKey = true;
      retro("kunci", { fallback: () => sfx.ding() }); ring(this, this.keyObj.x, this.keyObj.y, U, COLOR.kuning, 5);
      this.tweens.killTweensOf(this.keyObj);
      this.layer.remove(this.keyObj); this.keyObj.setDepth(12).setScale(0.75).setAngle(0);
      this.carry = this.keyObj;
      this.mars.react("happy");
      this.talk("Dapat kuncinya! Sekarang buka pagarnya!", { force: true });
    }
    // Lewat pagar sambil membawa kunci: pagar terbuka.
    if (this.gate && this.gate.closed && this.hasKey && this.prevCell){
      const g = this.gate, p = this.prevCell, here = [this.mc, this.mr];
      const same = (a, b) => a[0] === b[0] && a[1] === b[1];
      if ((same(g.a, p) && same(g.b, here)) || (same(g.b, p) && same(g.a, here))) this.openGate();
    }
    this.checkBall();
    if (this.mc === this.goalCell[0] && this.mr === this.goalCell[1]) this.rescue();
    else if (this.pointer && this.pointer.isDown) this.stepToward();
  }

  openGate(){
    const U = unit(this).U;
    this.gate.closed = false;
    retro("benar", { fallback: () => { sfx.snap(); this.time.delayedCall(120, () => sfx.ding()); } });
    if (this.carry){ const k = this.carry; this.carry = null; this.tweens.add({ targets: k, x: this.gateObj.x, y: this.gateObj.y, scale: 0, duration: 300, onComplete: () => k.destroy() }); }
    this.tweens.add({ targets: this.lock, y: this.lock.y + this.cell * 0.5, alpha: 0, angle: "+=60", duration: 450, ease: "Quad.easeIn" });
    this.tweens.add({ targets: this.gateObj, scaleX: 0.05, alpha: 0.2, duration: 420, delay: 150, ease: "Back.easeIn" });
    burst(this, this.gateObj.x, this.gateObj.y, U, COLOR.kuning, 10);
  }

  rollBall(o){
    if (this.done || this.busy) return;
    if (o.i + o.dir < 0 || o.i + o.dir >= o.lane.length) o.dir *= -1;
    o.i += o.dir;
    const [c, r] = o.lane[o.i];
    o.c = c; o.r = r;
    this.tweens.add({ targets: o.img, x: this.cx(c), y: this.cy(r), angle: o.img.angle + 120 * o.dir, duration: this.P.ballMs * 0.75, ease: "Sine.easeInOut", onComplete: () => this.checkBall() });
  }

  checkBall(){
    if (this.done || this.busy || this.hurtUntil > this.time.now || !this.balls) return;
    const b = this.balls.find(o => o.c === this.mc && o.r === this.mr);
    if (!b) return;
    const U = unit(this).U, cs = this.cell;
    this.hits++; this.hurtUntil = this.time.now + 1200;
    retro("tabrak", { fallback: () => sfx.boing() }); this.cameras.main.shake(120, 0.004); this.events.emit("miss");
    this.mars.react("wow");
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - cs * 0.8, 5, U * 0.6, U * 1.4, COLOR.kuning).setStrokeStyle(U * 0.25, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 6, y: s.y + Math.sin(i * 1.6) * U * 4, angle: 180, alpha: 0, duration: 700, onComplete: () => s.destroy() });
    }
    // Mars terdorong mundur ke sel sebelumnya.
    const back = this.prevCell && !(this.prevCell[0] === this.mc && this.prevCell[1] === this.mr) ? this.prevCell : null;
    if (back){
      this.tweens.killTweensOf(this.mars);
      this.moving = true;
      this.mc = back[0]; this.mr = back[1];
      this.tweens.add({ targets: this.mars, x: this.cx(this.mc), y: this.cy(this.mr) + cs * 0.38, duration: 260, ease: "Back.easeOut", onComplete: () => { this.moving = false; this.mars.setScale(this.mars.base); } });
    }
    if (this.hits === 1) this.talk("Ups, bolanya lewat! Tunggu bolanya pergi, lalu jalan.", { force: true });
  }

  rescue(){
    const U = unit(this).U, cs = this.cell;
    this.busy = true; this.pointer = null;
    this.meowEv.remove();
    this.round++;
    sfx.meow(); this.time.delayedCall(250, () => retro("bintang", { fallback: () => sfx.cheer() }));
    this.tweens.killTweensOf(this.kitten);
    this.kitten.setTexture(this.kitten.happyKey);
    this.tweens.add({ targets: this.kitten, y: this.kitten.y - cs * 0.45, duration: 260, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    for (let i = 0; i < 6; i++){
      const h = text(this, this.kitten.x + (Math.random() - 0.5) * cs, this.kitten.y - cs * 0.6, "♥", U * (3 + Math.random() * 2), "#FF5A8A").setDepth(20);
      this.tweens.add({ targets: h, y: h.y - cs * (0.6 + Math.random() * 0.6), alpha: 0, duration: 900, delay: i * 80, onComplete: () => h.destroy() });
    }
    this.mars.react("happy"); this.kid.react("happy");
    this.dots.fill(this.round - 1, this.kitten.happyKey);
    if (this.round >= this.P.rounds) return this.finish();
    speak(pick(["Ketemu! Kucingnya senang!", "Hore! Kucingnya selamat!", `Meong! Terima kasih, ${heroName(this)}!`]));
    this.time.delayedCall(1700, () => {
      for (const o of this.balls) o.ev.remove();
      this.tweens.add({ targets: [this.layer, this.mars], alpha: 0, duration: 300, onComplete: () => { this.layer.destroy(); this.mars.destroy(); if (this.carry) this.carry.destroy(); this.build(); } });
    });
  }

  hint(){
    if (this.done || this.busy || !this.m) return;
    const U = unit(this).U;
    this.hints++;
    const target = !this.hasKey && this.keyCell ? this.keyCell : this.goalCell;
    const b = bfs(this.m, [this.mc, this.mr], this.gate && !this.hasKey ? this.gate : null);
    const path = b.path(target).slice(1, 5);
    if (!path.length) return;
    if (this.pathDots) this.pathDots.destroy();
    const g = this.pathDots = this.add.container(0, 0).setDepth(9);
    path.forEach(([c, r], i) => {
      const d = this.add.circle(this.cx(c), this.cy(r), this.cell * 0.1, 0xFFD23F).setStrokeStyle(U * 0.3, COLOR.garis).setAlpha(0);
      g.add(d); this.tweens.add({ targets: d, alpha: 1, scale: { from: 0.3, to: 1 }, delay: i * 160, duration: 220, yoyo: true, hold: 1600, ease: "Back.easeOut" });
    });
    this.time.delayedCall(2600, () => { if (this.pathDots === g){ g.destroy(); this.pathDots = null; } });
    const [nc, nr] = path[0];
    if (this.hand) this.hand.destroy();
    this.hand = hintHand(this, U); this.hand.setPosition(this.cx(nc), this.cy(nr) + U * 3);
    this.talk(target === this.keyCell ? "Ambil kunci emasnya dulu!" : "Seret ke sini! Kucingnya menunggu.", { force: true });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    for (const o of this.balls) o.ev.remove();
    confetti(this, U, 50);
    const missed = this.totalFruit - this.got;
    const stars = missed === 0 && this.hits <= 1 ? 3 : missed <= Math.ceil(this.totalFruit / 2) && this.hits <= 3 ? 2 : 1;
    const result = stars === 3 ? "win" : stars === 2 ? "ok" : this.hits >= 5 ? "fail" : "ok";
    speak(missed === 0 ? "Hebat! Semua kucing pulang, semua jeruk terkumpul!" : "Hore! Semua kucing pulang! Lain kali ambil semua jeruknya, ya.");
    endRound(this, "labirin", stars, result, { count: this.P.rounds, fruit: this.got }, 2000);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "labirin" }); }

  ujiStatus(){ return `labirin t${this.tier} L${this.level} ${this.cols}x${this.rows} ronde=${this.round}/${this.P.rounds} jeruk=${this.got}/${this.totalFruit} kunci=${this.gate ? (this.hasKey ? "ya" : "belum") : "-"} bola=${this.balls ? this.balls.length : 0} tabrak=${this.hits} sel=${this.mc},${this.mr}`; }
  // Bot uji: ambil jeruk terdekat, lalu kunci, lalu kucing; tunggu kalau bola ada di sel berikutnya.
  ujiBot(){
    if (this.botOn) return; this.botOn = true;
    this.time.addEvent({ delay: 120, loop: true, callback: () => {
      if (this.done || this.busy || this.moving || !this.m) return;
      const gate = this.gate && !this.hasKey ? this.gate : null;
      const b = bfs(this.m, [this.mc, this.mr], gate);
      const targets = this.fruits.filter(f => !f.got && b.dist[f.r][f.c] > 0).map(f => [f.c, f.r]);
      if (!this.hasKey && this.keyCell) targets.push(this.keyCell);
      targets.sort((p, q) => b.dist[p[1]][p[0]] - b.dist[q[1]][q[0]]);
      const t = targets[0] || this.goalCell;
      const next = b.path(t)[1];
      if (!next) return;
      if (this.balls.some(o => (o.c === next[0] && o.r === next[1]) || o.lane[Math.max(0, Math.min(o.lane.length - 1, o.i + o.dir))].join() === next.join())) return;
      this.tryMove(next[0] - this.mc, next[1] - this.mr);
    } });
  }
}
