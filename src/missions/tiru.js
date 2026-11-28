// Misi Tiru Gerakan Super L: Super L menari di panggung mengikuti ketukan (lompat, jongkok, ke kiri, ke kanan, tepuk tangan).
// Setiap gerakan muncul sebagai kartu bergambar pose Super L (lompat, jongkok, lambai, putar, tepuk); di mode Jagoan kartunya
// berupa panah yang lebih abstrak. Lalu giliran anak: ketuk tombol bergambar pose atau geser layar,
// dan Mars meniru apa yang anak lakukan. Gerakan yang pas dengan ketukan mendapat kilau "Pas!".
// Tidak ada gagal: gerakan yang keliru membuat Mars tersandung lucu, kartu yang benar berkedip sebagai petunjuk, lalu anak mencoba lagi.
// Level tinggi: urutan lebih panjang, ketukan lebih cepat, dan kartu ditutup lagi setelah Super L selesai (harus diingat).
import { unit, sky, COLOR, burst, hintHand, onResize, text } from "../core/ui.js";
import { sfx, speak, pick } from "../core/audio.js";
import { data, setupLevel, modeOf } from "../core/progress.js";
import { rig, wipeIn, goTo, popNumber, sparkle, ring, dust } from "../core/anim.js";
import { progressDots, homeButton, talker, endRound, idleHint } from "../core/round.js";
import { wearHat } from "../core/hats.js";
import { isKidHero } from "../core/hero.js";
import { isDuo, turnMarker, starPile, duoEndLine, DUO_NAMES } from "../core/duo.js";

export const TIERS = [
  { moves: ["up", "clap"], len: 2, beat: 820, rounds: 3, hide: false },
  { moves: ["up", "down", "clap"], len: 3, beat: 760, rounds: 4, hide: false },
  { moves: ["up", "down", "left", "right"], len: 3, beat: 700, rounds: 4, hide: false },
  { moves: ["up", "down", "left", "right", "clap"], len: 4, beat: 650, rounds: 4, hide: true },
  { moves: ["up", "down", "left", "right", "clap"], len: 5, beat: 600, rounds: 5, hide: true }
];
const STEP = P => ({ ...P, len: Math.min(6, P.len + 1) });
const L = COLOR.garis;
export const MOVE = {
  up:    { name: "Lompat!", col: 0xFFD23F, note: 5 },
  down:  { name: "Jongkok!", col: 0x5BC0F8, note: 1 },
  left:  { name: "Ke kiri!", col: 0x7ED36B, note: 3 },
  right: { name: "Ke kanan!", col: 0xFF8FB1, note: 4 },
  clap:  { name: "Tepuk!", col: 0xFF8A1F, note: 6 }
};
// Mode biasa: kiri dan kanan menjadi gerakan pose yang mudah dikenali anak kecil.
const POSE_NAME = { up: "Lompat!", down: "Jongkok!", left: "Lambai!", right: "Putar!", clap: "Tepuk!" };

// Gambar pose Super L untuk kartu dan tombol: tokoh sungguhan dipotret sekali ke tekstur (tiruPose_<gerak>).
const POSE = {
  up:    { aL: 155, aR: -155, lL: 0.45, lR: 0.45, rL: -14, rR: 14, tilt: 0, sy: 1, dy: -0.08 },
  down:  { aL: 78, aR: -78, lL: 0.42, lR: 0.42, rL: -10, rR: 10, tilt: 0, sy: 0.8, dy: 0 },
  left:  { aL: 10, aR: -150, lL: 0, lR: 0, rL: 0, rR: 0, tilt: 5, sy: 1, dy: 0 },
  right: { aL: 150, aR: -25, lL: 0, lR: 0.25, rL: 0, rR: 6, tilt: -7, sy: 1, dy: 0 },
  clap:  { aL: 128, aR: -128, lL: 0, lR: 0, rL: -4, rR: 4, tilt: 0, sy: 1, dy: 0 }
};
export function poseTextures(scene){
  const S = 200;
  for (const m in POSE){
    const key = "tiruPose_" + m;
    if (scene.textures.exists(key)) continue;
    const P = POSE[m], c = rig(scene, "kid", 0, 0, S * 0.7, "happy", { plain: true }), p = c.parts;
    c.fidget = false;
    p.armL.angle = P.aL; p.armR.angle = P.aR; p.legL.angle = P.rL; p.legR.angle = P.rR;
    p.legL.scaleY = p.legL.bs * (1 - P.lL); p.legR.scaleY = p.legR.bs * (1 - P.lR);
    c.angle = P.tilt; c.scaleY = c.base * P.sy; c.scaleX = c.base * (P.sy < 1 ? 1.08 : 1);
    const dt = scene.textures.addDynamicTexture(key, S, S);
    const fx = scene.add.graphics(), cx = S / 2, fy = S * 0.9 + P.dy * S;
    fx.lineStyle(S * 0.03, 0xffffff, 1);
    if (m === "up"){ fx.lineBetween(cx - S * 0.12, S * 0.97, cx - S * 0.08, S * 0.9); fx.lineBetween(cx + S * 0.12, S * 0.97, cx + S * 0.08, S * 0.9); }
    if (m === "down"){ fx.lineBetween(cx - S * 0.36, S * 0.5, cx - S * 0.36, S * 0.66); fx.lineBetween(cx + S * 0.36, S * 0.5, cx + S * 0.36, S * 0.66); }
    if (m === "left"){ for (const k of [0, 1]){ fx.beginPath(); fx.arc(cx + S * 0.2, S * 0.2, S * (0.09 + k * 0.07), -1.9, -0.6, false); fx.strokePath(); } }
    if (m === "right"){ fx.beginPath(); fx.arc(cx, S * 0.55, S * 0.4, 0.3, 2.8, false); fx.strokePath(); fx.fillStyle(0xffffff, 1); fx.fillTriangle(cx - S * 0.36, S * 0.68, cx - S * 0.43, S * 0.56, cx - S * 0.28, S * 0.58); }
    if (m === "clap"){ for (const a of [-0.7, 0, 0.7]) fx.lineBetween(cx + Math.sin(a) * S * 0.2, S * 0.1 - Math.cos(a) * S * 0.02 + S * 0.06, cx + Math.sin(a) * S * 0.3, S * 0.02 + S * 0.06 - Math.cos(a) * S * 0.05); }
    dt.draw(c, cx, fy);
    dt.draw(fx, 0, 0);
    c.destroy(); fx.destroy();
  }
}

// Urutan gerakan untuk satu ronde: tidak ada gerakan sama tiga kali berturut-turut.
export function makeSeq(P, rnd = Math.random){
  const out = [];
  while (out.length < P.len){
    const m = P.moves[Math.floor(rnd() * P.moves.length)];
    if (out.length >= 2 && out[out.length - 1] === m && out[out.length - 2] === m) continue;
    out.push(m);
  }
  return out;
}

// Gambar ikon gerakan (panah atau tangan bertepuk) pada Graphics, di tengah (0,0), ukuran r.
function drawIcon(g, kind, r){
  g.fillStyle(0xffffff, 1); g.lineStyle(Math.max(2, r * 0.12), L, 1);
  if (kind === "clap"){
    for (const s of [-1, 1]){
      g.fillRoundedRect(s * r * 0.08 - (s < 0 ? r * 0.42 : 0), -r * 0.5, r * 0.42, r * 0.85, r * 0.18);
      g.strokeRoundedRect(s * r * 0.08 - (s < 0 ? r * 0.42 : 0), -r * 0.5, r * 0.42, r * 0.85, r * 0.18);
    }
    g.lineStyle(Math.max(2, r * 0.1), 0xffffff, 1);
    for (const a of [-0.6, 0, 0.6]) g.lineBetween(Math.sin(a) * r * 0.62, -r * 0.62 - Math.cos(a) * r * 0.05, Math.sin(a) * r * 0.85, -r * 0.62 - Math.cos(a) * r * 0.25);
    return;
  }
  const rot = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[kind];
  const P = [[0, -0.62], [0.55, -0.02], [0.22, -0.02], [0.22, 0.6], [-0.22, 0.6], [-0.22, -0.02], [-0.55, -0.02]]
    .map(([x, y]) => ({ x: (x * Math.cos(rot) - y * Math.sin(rot)) * r, y: (x * Math.sin(rot) + y * Math.cos(rot)) * r }));
  g.fillPoints(P, true); g.strokePoints(P, true);
}

// Ikon gerakan sesuai mode: gambar pose Super L (biasa) atau panah (Jagoan). Hasilnya objek yang ditaruh di wadah.
function iconFor(scene, kind, r, arrows){
  if (arrows){ const g = scene.add.graphics(); drawIcon(g, kind, r); return g; }
  const img = scene.add.image(0, 0, "tiruPose_" + kind);
  img.setScale(r * 3.1 / img.width);
  return img;
}

// Latar tombol berbeda tiap gerakan (selain warnanya), supaya anak yang belum kenal warna pun bisa membedakan:
// lompat = sinar ke atas, jongkok = garis mendatar, lambai = gelombang, putar = pusaran, tepuk = bintik bintang.
function movePattern(g, m, r){
  g.lineStyle(Math.max(2, r * 0.07), 0xffffff, 0.32); g.fillStyle(0xffffff, 0.3);
  if (m === "up") for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) g.lineBetween(Math.sin(a) * r * 0.25, r * 0.85, Math.sin(a) * r * 0.85, r * 0.85 - Math.cos(a) * r * 1.55);
  else if (m === "down") for (let y = -0.55; y <= 0.75; y += 0.32) g.lineBetween(-r * 0.78, y * r, r * 0.78, y * r);
  else if (m === "left") for (let y = -0.5; y <= 0.7; y += 0.4){ g.beginPath(); for (let x = -0.78; x <= 0.781; x += 0.06){ const yy = (y + Math.sin(x * 7) * 0.09) * r; x === -0.78 ? g.moveTo(x * r, yy) : g.lineTo(x * r, yy); } g.strokePath(); }
  else if (m === "right"){ g.beginPath(); for (let t = 0; t < 15; t += 0.25){ const rad = r * 0.06 * t, x = Math.cos(t) * rad, y = Math.sin(t) * rad; if (Math.abs(x) > r * 0.8 || Math.abs(y) > r * 0.8) break; t === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); }
  else for (const [x, y] of [[-0.6, -0.55], [0.55, -0.6], [-0.65, 0.5], [0.6, 0.55], [0, -0.75], [-0.1, 0.72], [0.7, 0], [-0.72, 0]]) g.fillCircle(x * r, y * r, r * 0.08);
}

const P0 = scene => scene.P;

export class Tiru extends Phaser.Scene {
  constructor(){ super("tiru"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "tiru", TIERS, STEP);
    this.firstTime = d.wins.tiru === 0;
    this.__bot = null; this.leaving = false; this.metro = null; this.cardPulse = null; this.cards = null;
    this.round = 0; this.mistakes = 0; this.onBeat = 0; this.done = false; this.turn = false; this.busy = true; this.hand = null;
    this.talk = talker(this, 3000);
    // Mode Jagoan memakai panah (lebih abstrak); mode lain memakai gambar pose yang langsung dikenali.
    this.arrows = modeOf(this.game) === "jagoan";
    poseTextures(this);
    this.moveName = m => this.arrows ? MOVE[m].name : POSE_NAME[m];
    wipeIn(this);

    // Panggung: langit senja ungu, lampu sorot yang bergoyang, lantai papan, tirai di kiri dan kanan.
    sky(this, 0x7A5CC9, 0xFFB5CB);
    const floorY = this.floorY = H * (landscape ? 0.62 : 0.5);
    const g = this.add.graphics();
    g.fillStyle(0xC98B52, 1); g.fillRect(0, floorY, W, H);
    g.fillStyle(0xB5703A, 1); for (let y = floorY + U * 4; y < H; y += U * 6) g.fillRect(0, y, W, U * 0.6);
    g.fillStyle(0xE8A66B, 1); g.fillRect(0, floorY, W, U * 2.2);
    g.lineStyle(U * 0.6, L, 1); g.lineBetween(0, floorY, W, floorY);
    for (const s of [0, 1]){
      const cg = this.add.graphics().setDepth(2), x0 = s ? W : 0, dir = s ? -1 : 1;
      cg.fillStyle(0xE0414F, 1);
      cg.beginPath(); cg.moveTo(x0, 0); cg.lineTo(x0 + dir * W * 0.14, 0); cg.lineTo(x0 + dir * W * 0.06, floorY * 0.7); cg.lineTo(x0 + dir * W * 0.1, floorY + U * 2); cg.lineTo(x0, floorY + U * 2); cg.closePath(); cg.fillPath();
      cg.lineStyle(U * 0.5, L, 1); cg.strokePath();
      cg.lineStyle(U * 0.4, 0xB02A3A, 1); for (let k = 1; k < 4; k++) cg.lineBetween(x0 + dir * W * 0.035 * k, 0, x0 + dir * W * 0.02 * k, floorY);
    }
    const spot = (x, col, ph) => {
      const sp = this.add.graphics().setPosition(x, -U * 2).setDepth(1).setAlpha(0.32);
      sp.fillStyle(col, 1); sp.fillTriangle(0, 0, -W * 0.13, floorY + U * 4, W * 0.13, floorY + U * 4);
      this.tweens.add({ targets: sp, angle: { from: -14, to: 14 }, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: ph });
      return sp;
    };
    this.spots = [spot(W * 0.3, 0xFFF4A0, 0), spot(W * 0.7, 0xA0E8FF, 900)];
    // Bintang kecil di langit berkedip mengikuti irama.
    this.twk = [];
    for (let i = 0; i < 9; i++){ const t = this.add.star(W * (0.15 + Math.random() * 0.7), floorY * (0.08 + Math.random() * 0.4), 5, U * 0.6, U * 1.4, 0xffffff).setAlpha(0.6); this.twk.push(t); }

    // Super L di kiri memperagakan; Mars di kanan meniru gerakan anak.
    const h = Math.min(floorY * 0.62, W * (landscape ? 0.2 : 0.34));
    this.lx = W * (landscape ? 0.36 : 0.3); this.mx = W * (landscape ? 0.64 : 0.7);
    this.kid = rig(this, "kid", this.lx, floorY + U * 1.5, h).setDepth(10);
    this.mars = rig(this, "mars", this.mx, floorY + U * 1.5, h * 0.95).setDepth(10);
    this.kid.fidget = this.mars.fidget = false;
    this.kid.lookAt(this.mx); this.mars.lookAt(this.lx);
    if (isKidHero(this)) wearHat(this, this.kid); else wearHat(this, this.mars);
    // Mode berdua: Super L (anak) dan Mars (Ayah atau Ibu) bergantian jadi pemimpin tarian. Pemimpin mengetuk gerakan,
    // yang lain menirunya. Setiap gerakan yang ditiru dengan benar menambah bintang di tumpukan peniru.
    this.duo = isDuo(this, "tiru");
    this.rounds = this.duo ? Math.max(2, Math.ceil(P0(this).rounds / 2) * 2) : P0(this).rounds;
    this.tagL = text(this, this.lx, floorY + U * 6, "Super L", U * 4, "#FFD23F").setDepth(11);
    this.tagM = text(this, this.mx, floorY + U * 6, this.duo ? "Mars" : "Kamu + Mars", U * 4, "#ffffff").setDepth(11);
    if (this.duo){
      this.score = [0, 0];
      this.marker = turnMarker(this, U);
      const py = floorY - h * 1.35;
      this.piles = [starPile(this, this.lx - h * 0.62, Math.max(U * 22, py), U, DUO_NAMES[0], "#FFD23F", -1), starPile(this, this.mx + h * 0.62, Math.max(U * 22, py), U, DUO_NAMES[1], "#FF8A1F", 1)];
      this.piles.forEach(p => p.setScale(0.8));
    }

    // Kartu gerakan di tengah, tombol besar di bawah.
    const P = this.P;
    // Layar mendatar: kartu melayang di atas kepala tokoh (lantai terlalu sempit). Layar tegak: kartu di lantai.
    const headTop = floorY - h * 1.12;
    if (landscape){ this.cardMax = Math.max(U * 8, (headTop - U * 16) * 0.9); this.cardY = (U * 16 + headTop) / 2 + U; }
    else { this.cardMax = U * 13; this.cardY = floorY + (H - floorY) * 0.32; }
    this.btnY = H - Math.min(U * 15, (H - floorY) * 0.28);
    this.buttons = this.makeButtons(P.moves);

    this.dots = progressDots(this, this.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5500);

    // Geser di panggung = gerakan. Ketuk singkat = tepuk (kalau tepuk dipakai di level ini).
    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.swipe0 = { x: p.x, y: p.y, t: this.time.now }; });
    this.input.on("pointerup", p => {
      const s = this.swipe0; this.swipe0 = null;
      if (!s || !this.turn) return;
      const dx = p.x - s.x, dy = p.y - s.y, dist = Math.hypot(dx, dy);
      if (dist > U * 7) this.input2(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
      else if (P.moves.includes("clap") && this.time.now - s.t < 400) this.input2("clap");
    });

    this.time.delayedCall(700, () => {
      if (this.duo) speak("Main berdua! Pemimpin mengetuk gerakan, yang lain meniru. Super L memimpin duluan!");
      else speak(this.firstTime ? "Lihat Super L menari! Lalu tiru gerakannya. Geser layar atau ketuk tombolnya!" : pick(["Ayo menari bersama Super L!", "Siap? Lihat dan tiru!"]));
      this.time.delayedCall(this.duo ? 4200 : this.firstTime ? 3600 : 1800, () => this.newRound());
    });
    onResize(this, () => this.scene.restart());
  }

  makeButtons(moves){
    const { W, H, U, landscape } = unit(this);
    const n = moves.length, gap = Math.min(U * 23, (W - U * 8) / n);
    // Tombol sebesar mungkin: dibatasi lebar layar, dan (layar tegak) ruang antara kartu dan tepi bawah.
    const room = landscape ? (H - this.floorY) * 0.42 : (H - (this.cardY + this.cardMax * 0.6) - U * 3) / 2.25;
    const r = Math.max(U * 6, Math.min(U * 10.5, gap * 0.45, room));
    this.btnY = Math.min(this.btnY, H - r * 1.12 - U * 2);
    return moves.map((m, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * gap;
      const b = this.add.container(x, this.btnY).setDepth(30);
      const bg = this.add.graphics(), rr = r * 0.42;
      bg.fillStyle(L, 0.22); bg.fillRoundedRect(-r, -r + U * 0.9, r * 2, r * 2, rr);
      bg.fillStyle(MOVE[m].col, 1); bg.fillRoundedRect(-r, -r, r * 2, r * 2, rr);
      if (!this.arrows) movePattern(bg, m, r);
      bg.lineStyle(U * 0.7, L, 1); bg.strokeRoundedRect(-r, -r, r * 2, r * 2, rr);
      bg.fillStyle(0xffffff, 0.35); bg.fillEllipse(-r * 0.4, -r * 0.66, r * 0.8, r * 0.22);
      // Gambar pose di dalam "pemegang", supaya goyangan diam dan gerakan saat disentuh tidak saling menimpa.
      const hold = this.add.container(0, this.arrows ? 0 : r * 0.02);
      const ic = iconFor(this, m, this.arrows ? r * 0.6 : r * 0.86, this.arrows);
      hold.add(ic);
      b.add([bg, hold]); b.r = r; b.move = m; b.ic = ic; b.hold = hold;
      // Gambar pose di tombol bergoyang pelan bergantian, seperti sedang menari.
      if (!this.arrows) this.tweens.add({ targets: ic, angle: { from: -6, to: 6 }, duration: 700 + i * 90, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      b.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
      b.on("pointerdown", () => {
        this.tweens.add({ targets: b, scale: 0.88, duration: 70, yoyo: true });
        this.miniMove(b);
        if (!this.turn){
          // Bukan giliran anak: Super L di panggung memperagakan gerakan tombol itu (kecuali saat sedang memberi contoh).
          if (!this.busy && !this.duo && !this.done && !this.kid.jumping) this.perform(this.kid, m, this.lx);
          return;
        }
        this.input2(m);
      });
      return b;
    });
  }

  // Super L kecil di tombol ikut memperagakan gerakannya.
  miniMove(b){
    const h = b.hold, r = b.r, m = b.move;
    this.tweens.killTweensOf(h); h.setPosition(0, this.arrows ? 0 : r * 0.02).setScale(1).setAngle(0);
    if (this.arrows) return this.tweens.add({ targets: h, scale: 1.2, duration: 100, yoyo: true });
    if (m === "up") this.tweens.add({ targets: h, y: h.y - r * 0.32, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    else if (m === "down") this.tweens.add({ targets: h, scaleY: 0.72, scaleX: 1.15, y: h.y + r * 0.12, duration: 110, yoyo: true, hold: 90, ease: "Quad.easeOut" });
    else if (m === "left") this.tweens.add({ targets: h, angle: { from: -16, to: 16 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => h.setAngle(0) });
    else if (m === "right") this.tweens.chain({ targets: h, tweens: [{ scaleX: -1, duration: 100 }, { scaleX: 1, duration: 100 }, { scaleX: -1, duration: 100 }, { scaleX: 1, duration: 110, ease: "Back.easeOut" }] });
    else {
      this.tweens.add({ targets: h, scale: 1.18, duration: 80, yoyo: true, repeat: 1 });
      burst(this, b.x, b.y - r * 0.5, unit(this).U * 0.7, 0xffffff, 5);
    }
  }

  // Kartu kosong sebanyak gerakan di ronde ini.
  makeCards(n){
    const { W, U } = unit(this);
    if (this.cards) this.cards.forEach(c => c.destroy());
    const gap = Math.min(U * 15, (W - U * 12) / n), sz = Math.min(gap * 0.82, this.cardMax);
    this.cards = Array.from({ length: n }, (_, i) => {
      const c = this.add.container(W / 2 + (i - (n - 1) / 2) * gap, this.cardY).setDepth(25);
      const bg = this.add.graphics(), q = text(this, 0, 0, "?", sz * 0.5, "#ffffff");
      c.add([bg, q]); c.bg = bg; c.ic = null; c.q = q; c.sz = sz;
      c.paint = (move, state) => {
        bg.clear(); if (c.ic){ c.ic.destroy(); c.ic = null; }
        const col = state === "ok" ? 0x7ED36B : move ? MOVE[move].col : 0xffffff;
        bg.fillStyle(L, 0.2); bg.fillRoundedRect(-sz / 2 + U * 0.5, -sz / 2 + U * 0.8, sz, sz, sz * 0.2);
        bg.fillStyle(col, move || state === "ok" ? 1 : 0.55); bg.fillRoundedRect(-sz / 2, -sz / 2, sz, sz, sz * 0.2);
        bg.lineStyle(U * 0.6, L, 1); bg.strokeRoundedRect(-sz / 2, -sz / 2, sz, sz, sz * 0.2);
        q.setVisible(!move);
        if (move){ c.ic = iconFor(this, move, this.arrows ? sz * 0.32 : sz * 0.46, this.arrows); c.add(c.ic); }
      };
      c.paint(null);
      c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 300, delay: i * 70, ease: "Back.easeOut" });
      return c;
    });
  }

  newRound(){
    if (this.done) return;
    if (this.duo) return this.duoRound();
    this.seq = makeSeq(this.P);
    this.pos = 0; this.turn = false; this.busy = true;
    this.makeCards(this.seq.length);
    this.tagL.setColor("#FFD23F"); this.tagM.setColor("#ffffff");
    this.talk(pick(["Lihat Super L!", "Perhatikan, ya!", "Lihat baik-baik!"]), { force: true });
    // Super L memperagakan gerakan satu per satu tepat di ketukan; kartunya terbuka bersamaan.
    const beat = this.P.beat, t0 = 900;
    this.seq.forEach((m, i) => this.time.delayedCall(t0 + i * beat, () => {
      if (this.done) return;
      this.tick(true);
      this.perform(this.kid, m, this.lx);
      const c = this.cards[i]; c.paint(m); this.tweens.add({ targets: c, scale: 1.2, duration: 110, yoyo: true });
    }));
    this.time.delayedCall(t0 + this.seq.length * beat + 250, () => {
      if (this.done) return;
      // Level tinggi: kartu ditutup lagi, anak harus mengingat urutannya.
      if (this.P.hide) this.cards.forEach((c, i) => this.time.delayedCall(i * 60, () => { c.paint(null); this.tweens.add({ targets: c, scaleX: 0, duration: 90, yoyo: true }); }));
      this.kid.lookAt(this.mx);
      this.tagL.setColor("#ffffff"); this.tagM.setColor("#FFD23F");
      this.talk(this.P.hide ? "Ingat urutannya? Giliranmu!" : "Giliranmu! Tiru Super L!", { force: true });
      this.turn = true; this.busy = false; this.turnStart = this.time.now;
      this.idle.poke();
      // Ketukan tetap berbunyi pelan selama giliran anak, untuk irama.
      if (this.metro) this.metro.remove();
      this.metro = this.time.addEvent({ delay: beat, loop: true, callback: () => this.tick(false) });
      this.lastBeat = this.time.now;
      this.pulseCard();
    });
  }

  // Ketukan irama: lampu dan bintang berdenyut, bunyi tik.
  tick(loud){
    this.lastBeat = this.time.now;
    if (loud) sfx.tick();
    this.twk.forEach((t, i) => { if ((i + this.round) % 2 === (this.beatN = (this.beatN || 0) + 1) % 2) this.tweens.add({ targets: t, scale: 1.8, alpha: 1, duration: 90, yoyo: true }); });
    this.spots.forEach(s => this.tweens.add({ targets: s, alpha: 0.5, duration: 90, yoyo: true }));
  }

  // Tokoh melakukan satu gerakan.
  perform(c, m, homeX){
    const { U } = unit(this), h = c.rigH, limbs = !!c.parts.armL;
    sfx.count(MOVE[m].note);
    this.tweens.killTweensOf(c); this.tweens.killTweensOf(c.extra);
    c.setScale(c.base); c.y = c.homeY; c.x = homeX; c.extra.lean = 0; c.jumping = false;
    if (m === "up"){ c.jump(h * 0.32, { face: "happy", up: 200, down: 170 }); }
    else if (m === "down"){
      c.setFace("happy"); if (limbs) c.poseFor("ready", 420);
      this.tweens.add({ targets: c, scaleY: c.base * 0.72, scaleX: c.base * 1.15, duration: 120, yoyo: true, hold: 160, ease: "Quad.easeOut" });
      dust(this, c.x, c.y, h * 0.8, 4); sfx.thud();
    } else if (!this.arrows && m === "left"){
      // Lambai: Super L melambai dengan tangan tinggi; Mars (tanpa tangan) memiringkan badan kiri-kanan sambil mengibas ekor.
      c.setFace("happy"); sfx.chirp();
      if (limbs) c.poseFor("wave", 650);
      else { c.wag = 3; this.time.delayedCall(650, () => { if (c.active) c.wag = 1; }); this.tweens.add({ targets: c.extra, lean: { from: -12, to: 12 }, duration: 160, yoyo: true, repeat: 1, onComplete: () => { c.extra.lean = 0; } }); }
      this.tweens.add({ targets: c, y: c.homeY - h * 0.06, duration: 150, yoyo: true, ease: "Quad.easeOut" });
    } else if (!this.arrows && m === "right"){
      // Putar: berbalik dua kali (balik badan) sambil sedikit melayang.
      const s0 = c.base; sfx.whoosh(); c.setFace("happy");
      if (limbs){ c.discoSide = 1; c.poseFor("disco", 520); }
      this.tweens.chain({ targets: c, tweens: [
        { scaleX: -s0, duration: 110, ease: "Sine.easeInOut" }, { scaleX: s0, duration: 110, ease: "Sine.easeInOut" },
        { scaleX: -s0, duration: 110, ease: "Sine.easeInOut" }, { scaleX: s0, duration: 130, ease: "Back.easeOut" }
      ]});
      this.tweens.add({ targets: c, y: c.homeY - h * 0.12, duration: 230, yoyo: true, ease: "Quad.easeOut" });
      ring(this, c.x, c.y - h * 0.45, U, 0xA0E8FF, 3);
    } else if (m === "left" || m === "right"){
      const dir = m === "left" ? -1 : 1;
      c.setFace("happy"); if (limbs){ c.setPose("run", dir); this.time.delayedCall(380, () => c.active && c.setPose("idle", 0)); }
      this.tweens.add({ targets: c, x: homeX + dir * h * 0.3, duration: 170, yoyo: true, hold: 60, ease: "Quad.easeOut" });
      this.tweens.add({ targets: c.extra, lean: dir * 14, duration: 170, yoyo: true, hold: 60 });
      sfx.whoosh();
    } else {
      c.setFace("happy"); if (limbs) c.poseFor("cheer", 450);
      sfx.snap(); this.time.delayedCall(120, () => sfx.snap());
      sparkle(this, c, 5);
      ring(this, c.x, c.y - h * 0.6, unit(this).U, 0xFFD23F, 3);
    }
    this.time.delayedCall(560, () => { if (c.active && !c.jumping) c.setFace(c.restFace); });
  }

  // ---------- mode berdua ----------
  side(p){ return p ? { c: this.mars, x: this.mx, tag: this.tagM } : { c: this.kid, x: this.lx, tag: this.tagL }; }
  duoRound(){
    this.leader = this.round % 2;
    this.phase = "lead"; this.seq = []; this.pos = 0;
    const L = this.side(this.leader), F = this.side(1 - this.leader);
    this.makeCards(this.P.len);
    L.c.lookAt(F.x); F.c.lookAt(L.x);
    this.tagL.setColor(this.leader ? "#ffffff" : "#FFD23F"); this.tagM.setColor(this.leader ? "#FFD23F" : "#ffffff");
    this.marker.to(L.c);
    L.c.jump(L.c.rigH * 0.15, { face: "happy", quiet: true });
    this.talk(`${DUO_NAMES[this.leader]} memimpin! Ketuk ${this.P.len} gerakan.`, { force: true });
    this.turn = true; this.busy = false; this.idle.poke();
    if (this.metro) this.metro.remove();
    this.metro = this.time.addEvent({ delay: this.P.beat, loop: true, callback: () => this.tick(false) });
    this.pulseCard();
  }
  duoInput(m){
    const { U } = unit(this), card = this.cards[this.pos];
    if (this.phase === "lead"){
      const L = this.side(this.leader);
      this.seq.push(m);
      this.perform(L.c, m, L.x);
      card.paint(m); this.tweens.add({ targets: card, scale: 1.2, duration: 110, yoyo: true });
      this.pos++;
      if (this.pos < this.P.len) return this.pulseCard();
      // Tarian selesai dibuat: giliran yang lain meniru.
      this.turn = false; this.busy = true;
      if (this.cardPulse){ this.cardPulse.stop(); this.cardPulse = null; this.cards.forEach(c => c.setScale(1)); }
      this.time.delayedCall(700, () => {
        if (this.done) return;
        const F = this.side(1 - this.leader);
        if (this.P.hide) this.cards.forEach((c, i) => this.time.delayedCall(i * 60, () => { c.paint(null); this.tweens.add({ targets: c, scaleX: 0, duration: 90, yoyo: true }); }));
        this.phase = "copy"; this.pos = 0;
        this.tagL.setColor(this.leader ? "#FFD23F" : "#ffffff"); this.tagM.setColor(this.leader ? "#ffffff" : "#FFD23F");
        this.marker.to(F.c);
        this.talk(`Sekarang ${DUO_NAMES[1 - this.leader]} meniru!`, { force: true });
        this.turn = true; this.busy = false; this.idle.poke();
        this.pulseCard();
      });
      return;
    }
    const F = this.side(1 - this.leader), want = this.seq[this.pos];
    this.perform(F.c, m, F.x);
    if (m === want){
      card.paint(m, "ok");
      this.tweens.add({ targets: card, scale: 1.25, duration: 120, yoyo: true });
      popNumber(this, (this.lx + this.mx) / 2, this.floorY - U * 5, this.pos + 1, U);
      const pile = this.piles[1 - this.leader];
      this.score[1 - this.leader]++;
      pile.add1(card.x, card.y);
      this.pos++;
      if (this.pos >= this.seq.length) this.roundDone();
      else this.pulseCard();
    } else {
      this.mistakes++;
      this.events.emit("miss");
      this.time.delayedCall(200, () => F.c.react("oops"));
      card.paint(want);
      this.tweens.add({ targets: card, x: card.x + U, duration: 50, yoyo: true, repeat: 3 });
      this.talk(pick(["Hampir! ", "Ups! ", "Coba lagi! "]) + this.moveName(want), { force: true });
      this.flashButton(want);
    }
  }

  input2(m){
    if (!this.turn || this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.duo) return this.duoInput(m);
    const { U } = unit(this), want = this.seq[this.pos], card = this.cards[this.pos];
    this.perform(this.mars, m, this.mx);
    if (m === want){
      // Pas dengan ketukan (dekat ketukan sebelumnya atau berikutnya): kilau ekstra.
      const ph = (this.time.now - this.lastBeat) % this.P.beat, near = Math.min(ph, this.P.beat - ph) < 190;
      card.paint(m, "ok");
      this.tweens.add({ targets: card, scale: 1.25, duration: 120, yoyo: true });
      // Angka dan combo muncul di tengah panggung, di antara kedua tokoh, supaya tidak menutupi kartu.
      popNumber(this, (this.lx + this.mx) / 2, this.floorY - U * 5, this.pos + 1, U);
      if (near){
        this.onBeat++;
        const t = text(this, card.x, card.y + card.sz * 0.75, "Pas!", U * 4.4, "#FFD23F").setDepth(40).setScale(0.3);
        this.tweens.add({ targets: t, scale: 1, duration: 140, ease: "Back.easeOut" });
        this.tweens.add({ targets: t, alpha: 0, y: t.y + U * 4, delay: 400, duration: 300, onComplete: () => t.destroy() });
      }
      this.pos++;
      if (this.pos >= this.seq.length) this.roundDone();
      else this.pulseCard();
    } else {
      this.mistakes++;
      this.events.emit("miss");
      this.time.delayedCall(200, () => this.mars.react("oops"));
      // Kartu yang benar terbuka dan berkedip sebagai petunjuk.
      card.paint(want);
      this.tweens.add({ targets: card, x: card.x + U, duration: 50, yoyo: true, repeat: 3 });
      this.talk(pick(["Hampir! ", "Ups! ", "Coba lagi! "]) + this.moveName(want), { force: true });
      this.flashButton(want);
    }
  }

  pulseCard(){
    if (this.cardPulse){ this.cardPulse.stop(); this.cards.forEach(c => c.setScale(1)); }
    const c = this.cards[this.pos];
    if (c) this.cardPulse = this.tweens.add({ targets: c, scale: 1.12, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  flashButton(m){
    const b = this.buttons.find(x => x.move === m);
    if (b) this.tweens.add({ targets: b, scale: 1.25, duration: 160, yoyo: true, repeat: 2 });
  }

  hint(){
    if (!this.turn || this.done) return;
    if (this.duo && this.phase === "lead"){
      this.talk(`${DUO_NAMES[this.leader]}, pilih gerakan!`, { force: true });
      this.buttons.forEach((b, i) => this.time.delayedCall(i * 120, () => this.tweens.add({ targets: b, scale: 1.2, duration: 120, yoyo: true })));
      return;
    }
    const want = this.seq[this.pos], b = this.buttons.find(x => x.move === want);
    this.cards[this.pos].paint(want);
    this.talk(this.moveName(want), { force: true });
    if (b && !this.hand) this.hand = hintHand(this, unit(this).U).setPosition(b.x + b.r * 0.3, b.y + b.r * 0.2).setDepth(60);
  }

  roundDone(){
    this.turn = false; this.busy = true;
    if (this.metro){ this.metro.remove(); this.metro = null; }
    if (this.cardPulse){ this.cardPulse.stop(); this.cardPulse = null; }
    this.dots.fill(this.round);
    this.round++;
    // Super L dan Mars berjoget bersama sebentar.
    sfx.cheer();
    this.kid.react("happy"); this.time.delayedCall(150, () => this.mars.react("happy"));
    this.cards.forEach((c, i) => this.time.delayedCall(i * 80, () => { burst(this, c.x, c.y, unit(this).U, MOVE[this.seq[i]].col, 6); }));
    if (this.duo){ this.piles[1 - this.leader].cheer(); if (this.round < this.rounds) this.talk(pick([`Hebat, ${DUO_NAMES[1 - this.leader]}! Sama persis!`, "Hore! Kalian kompak!", "Keren! Ganti pemimpin!"]), { force: true }); }
    else this.talk(pick(["Hebat! Kamu menari seperti Super L!", "Keren! Tarianmu sama persis!", "Hore! Kalian kompak!"]), { force: true });
    if (this.round >= this.rounds) return this.finish();
    this.time.delayedCall(1700, () => this.newRound());
  }

  finish(){
    this.done = true; this.idle.stop();
    if (this.duo){
      this.marker.hide(); this.piles.forEach(p => p.cheer());
      speak(duoEndLine(this.score[0], this.score[1]), { interrupt: true });
      this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win"));
      endRound(this, "tiru", 3, "win", { count: this.round, onBeat: this.onBeat, duo: this.score.slice() }, 3600);
      return;
    }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    const result = this.mistakes <= this.P.rounds ? "win" : "ok";
    this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win"));
    endRound(this, "tiru", stars, result, { count: this.round, onBeat: this.onBeat }, 2200);
  }

  leave(){ if (!this.leaving){ this.leaving = true; goTo(this, "levels", { mission: "tiru" }); } }

  ujiStatus(){ return `tiru${this.duo ? " berdua " + this.phase + " pemimpin=" + DUO_NAMES[this.leader] + " skor=" + this.score.join(":") : ""} t${this.tier} ronde=${this.round}/${this.rounds} pos=${this.pos || 0}/${this.seq ? this.seq.length : 0} giliran=${this.turn} salah=${this.mistakes} pas=${this.onBeat}`; }
  ujiBot(){
    if (this.__bot) return;
    this.__bot = this.time.addEvent({ delay: 450, loop: true, callback: () => {
      if (!this.turn || this.done) return;
      if (this.duo && this.phase === "lead") return this.input2(Phaser.Utils.Array.GetRandom(this.P.moves));
      const want = this.seq[this.pos];
      this.input2(Math.random() < 0.12 ? Phaser.Utils.Array.GetRandom(this.P.moves) : want);
    }});
  }
}
