// Pesta di layar utama: bendera segitiga yang berkibar, hujan kertas warna, kembang api di langit,
// terompet kertas (party popper) dari pojok, sinar matahari berputar, dan tokoh yang berjoget.
// Semua partikel digerakkan satu pengatur (bukan ratusan tween) dan jumlahnya dibatasi supaya ringan di HP.
import { unit, COLOR, burst } from "./ui.js";
import { sfx } from "./audio.js";
import { dust, impact } from "./anim.js";

export const PARTY = [0xFF8A1F, 0xFFD23F, 0xFF8FB1, 0x5BC0F8, 0x7ED957, 0xA879F0, 0xFF6B6B];
const rnd = (a, b) => a + Math.random() * (b - a);
const pickCol = () => PARTY[(Math.random() * PARTY.length) | 0];

// Mode ringan: dinyalakan otomatis bila HP kesulitan (FPS rendah beberapa detik). Pesta tetap ada, partikelnya lebih sedikit.
let LITE = false;
export const isLite = () => LITE;
export function setLite(v){ LITE = !!v; window.__lite = LITE; }

// ---------- pengatur partikel: gravitasi, putaran, dan kibasan "kertas" ----------
function manager(scene){
  if (scene.__pm) return scene.__pm;
  const list = [];
  const pm = { list, cap: 120 };
  const tick = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000, H = scene.scale.height;
    for (let i = list.length - 1; i >= 0; i--){
      const p = list[i], o = p.o;
      p.t += dt;
      p.vy += p.g * dt; p.vx *= (1 - p.drag * dt); p.vy *= (1 - p.drag * dt * 0.6);
      o.x += (p.vx + Math.sin(p.t * p.ws + p.ph) * p.wob) * dt;
      o.y += p.vy * dt;
      o.angle += p.spin * dt;
      if (p.flutter) o.scaleX = p.sx * Math.cos(p.t * p.flutter + p.ph);
      if (p.fade && p.t > p.life - p.fade) o.alpha = Math.max(0, (p.life - p.t) / p.fade);
      if (p.t > p.life || o.y > H + 60){ o.destroy(); list.splice(i, 1); }
    }
  };
  scene.events.on("update", tick);
  scene.events.once("shutdown", () => { scene.events.off("update", tick); list.length = 0; scene.__pm = null; });
  scene.__pm = pm;
  return pm;
}
function add(scene, o, p){
  const pm = manager(scene);
  if (pm.list.length >= (LITE ? 45 : pm.cap)){ o.destroy(); return null; }
  pm.list.push(Object.assign({ o, t: 0, vx: 0, vy: 0, g: 0, drag: 0, spin: 0, flutter: 0, sx: o.scaleX, wob: 0, ws: 3, ph: Math.random() * 6, life: 6, fade: 0 }, p));
  return o;
}
function paper(scene, x, y, U, depth){
  const w = U * rnd(1.1, 1.8), h = U * rnd(1.8, 2.8);
  return Math.random() < 0.25
    ? scene.add.circle(x, y, U * rnd(0.6, 0.9), pickCol()).setDepth(depth)
    : scene.add.rectangle(x, y, w, h, pickCol()).setAngle(Math.random() * 360).setDepth(depth);
}

// Hujan kertas warna yang lembut dan terus-menerus (berhenti sendiri saat layar ditutup).
export function confettiRain(scene, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 6;
  return scene.time.addEvent({ delay: opts.every || 200, loop: true, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    const pm = manager(scene);
    if (pm.list.length > (opts.max || 40) * (LITE ? 0.4 : 1) || (LITE && Math.random() < 0.5)) return;
    const W = scene.scale.width;
    const o = paper(scene, Math.random() * W, -U * 4, U, depth);
    add(scene, o, { vy: U * rnd(7, 12), g: 0, spin: rnd(-120, 120), flutter: rnd(4, 8), wob: U * rnd(3, 8), ws: rnd(1.5, 3), life: 30 });
  }});
}

// Terompet kertas dari pojok: kerucut kecil menyentak, lalu kertas warna dan pita menyembur.
export function popper(scene, x, y, dir, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 60, n = opts.n || 26, sp = opts.speed || 1;
  const cone = scene.add.triangle(x, y, 0, 0, U * 7, -U * 2.2, U * 7, U * 2.2, opts.color || COLOR.oranye)
    .setStrokeStyle(U * 0.5, COLOR.garis).setOrigin(0, 0.5).setDepth(depth).setAngle(dir).setScale(0.2);
  scene.tweens.chain({ targets: cone, tweens: [
    { scale: 1.15, duration: 140, ease: "Back.easeOut" },
    { scale: 1, duration: 200 },
    { alpha: 0, duration: 400, delay: 700, onComplete: () => cone.destroy() }
  ]});
  sfx.pop(); if (!opts.quiet) sfx.boing();
  const a0 = Phaser.Math.DegToRad(dir), mx = x + Math.cos(a0) * U * 7, my = y + Math.sin(a0) * U * 7;
  for (let i = 0; i < n; i++){
    const a = a0 + rnd(-0.38, 0.38), v = U * rnd(55, 95) * sp;
    const o = i % 7 === 0
      ? scene.add.star(mx, my, 5, U * 0.8, U * 1.8, pickCol()).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(depth)
      : paper(scene, mx, my, U, depth);
    add(scene, o, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 70, drag: 1.6, spin: rnd(-400, 400), flutter: o.type === "Star" ? 0 : rnd(5, 10),
      wob: U * rnd(2, 5), ws: rnd(2, 4), life: rnd(2.6, 3.6), fade: 0.6 });
  }
  // dua pita keriting
  for (let k = 0; k < 2; k++){
    const g = scene.add.graphics().setDepth(depth).setPosition(mx, my);
    const col = pickCol(), len = U * rnd(10, 14);
    g.lineStyle(U * 0.6, col, 1); g.beginPath(); g.moveTo(0, 0);
    for (let i = 1; i <= 12; i++) g.lineTo(i / 12 * len, Math.sin(i * 1.3) * U * 1.2);
    g.strokePath();
    const a = a0 + rnd(-0.3, 0.3), v = U * rnd(45, 70) * sp;
    g.setAngle(Phaser.Math.RadToDeg(a));
    add(scene, g, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 55, drag: 1.8, spin: rnd(-150, 150), life: 3, fade: 0.7 });
  }
}

// Kembang api di langit: roket kecil naik meninggalkan jejak, lalu mekar jadi bunga warna-warni.
export function rocket(scene, x, peakY, opts = {}){
  const { U, H } = unit(scene);
  const depth = opts.depth ?? 4, col = opts.color || pickCol();
  const r = scene.add.circle(x, H * 0.75, U * 0.9, 0xffffff).setDepth(depth);
  const dur = opts.dur || 750;
  const trail = scene.time.addEvent({ delay: 45, loop: true, callback: () => {
    const s = scene.add.circle(r.x + rnd(-U * 0.4, U * 0.4), r.y + U, U * 0.55, col).setDepth(depth);
    scene.tweens.add({ targets: s, alpha: 0, scale: 0.2, y: s.y + U * 3, duration: 380, onComplete: () => s.destroy() });
  }});
  scene.tweens.add({ targets: r, y: peakY, x: x + rnd(-U * 3, U * 3), duration: dur, ease: "Quad.easeOut", onComplete: () => {
    trail.remove(); r.destroy();
    bloom(scene, r.x, r.y, col, opts);
  }});
}
export function bloom(scene, x, y, col, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 4, n = opts.n || 18, big = opts.big ? 1.4 : 1;
  if (!opts.quiet) sfx.pop();
  const ring = scene.add.circle(x, y, U * 2, col, 0).setStrokeStyle(U * 0.7, col, 1).setDepth(depth);
  scene.tweens.add({ targets: ring, scale: 6 * big, alpha: 0, duration: 650, ease: "Cubic.easeOut", onComplete: () => ring.destroy() });
  const flash = scene.add.circle(x, y, U * 3 * big, 0xffffff, 0.9).setDepth(depth);
  scene.tweens.add({ targets: flash, scale: 2, alpha: 0, duration: 260, onComplete: () => flash.destroy() });
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, v = U * rnd(26, 34) * big;
    const c2 = i % 3 === 0 ? 0xffffff : col;
    const o = i % 2 ? scene.add.star(x, y, 4, U * 0.5, U * 1.3, c2).setDepth(depth) : scene.add.circle(x, y, U * 0.75, c2).setDepth(depth);
    add(scene, o, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 18, drag: 1.8, spin: 200, life: rnd(1.2, 1.6), fade: 0.7 });
  }
}
// Kembang api berulang di bagian langit.
export function skyShow(scene, opts = {}){
  const { W, H } = unit(scene);
  const top = opts.top ?? H * 0.08, bottom = opts.bottom ?? H * 0.28;
  return scene.time.addEvent({ delay: opts.every || 3600, loop: true, startAt: opts.startAt || 0, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    if (scene.quietParty || (LITE && Math.random() < 0.5)) return;
    rocket(scene, W * rnd(0.15, 0.85), rnd(top, bottom), { depth: opts.depth, quiet: opts.quiet });
  }});
}

// Bendera segitiga warna-warni pada tali melengkung. Setiap bendera berkibar dengan irama bergelombang.
// Disentuh: bendera berputar satu per satu seperti ombak sambil berbunyi naik.
export function bunting(scene, x0, x1, y, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 8, sag = opts.sag ?? U * 6, gap = opts.gap || U * 7.5;
  const n = Math.max(3, Math.round((x1 - x0) / gap));
  const line = scene.add.graphics().setDepth(depth);
  const at = t => ({ x: x0 + (x1 - x0) * t, y: y + Math.sin(t * Math.PI) * sag });
  line.lineStyle(U * 0.45, COLOR.garis, 1); line.beginPath();
  for (let i = 0; i <= 24; i++){ const p = at(i / 24); i ? line.lineTo(p.x, p.y) : line.moveTo(p.x, p.y); }
  line.strokePath();
  const flags = [];
  const fw = U * 3.4, fh = U * 4.6;
  for (let i = 0; i < n; i++){
    const p = at((i + 0.5) / n);
    const f = scene.add.triangle(p.x, p.y, -fw, 0, fw, 0, 0, fh, PARTY[i % PARTY.length]).setOrigin(0.5, 0).setDepth(depth)
      .setStrokeStyle(U * 0.35, COLOR.garis);
    const dot = scene.add.circle(p.x, p.y + fh * 0.32, U * 0.55, 0xffffff, 0.85).setDepth(depth);
    f.dot = dot;
    scene.tweens.add({ targets: [f, dot], angle: { from: -9, to: 9 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 120 });
    flags.push(f);
  }
  const notes = [523, 587, 659, 784, 880, 1047];
  const zone = scene.add.zone((x0 + x1) / 2, y + sag / 2 + fh / 2, x1 - x0, sag + fh * 1.4).setDepth(depth).setInteractive();
  let busy = false;
  const wave = () => {
    if (busy) return; busy = true;
    flags.forEach((f, i) => scene.time.delayedCall(i * 55, () => {
      if (!f.active) return;
      sfx.count((i % 6) + 1);
      scene.tweens.add({ targets: f, scaleX: { from: 1, to: -1 }, duration: 160, yoyo: true, ease: "Sine.easeInOut",
        onComplete: () => { f.scaleX = 1; if (i === flags.length - 1) busy = false; } });
    }));
  };
  zone.on("pointerdown", wave);
  return { flags, wave, zone, notes };
}

// Sinar matahari berputar pelan di belakang sesuatu (tombol main, judul).
export function sunburst(scene, x, y, r, opts = {}){
  const g = scene.add.graphics().setPosition(x, y).setDepth(opts.depth ?? 1);
  const n = opts.n || 14, col = opts.color ?? 0xffffff;
  g.fillStyle(col, opts.alpha ?? 0.35);
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, w = Math.PI / n * 0.6;
    g.fillTriangle(0, 0, Math.cos(a - w) * r, Math.sin(a - w) * r, Math.cos(a + w) * r, Math.sin(a + w) * r);
  }
  scene.tweens.add({ targets: g, angle: 360, duration: opts.dur || 24000, repeat: -1 });
  scene.tweens.add({ targets: g, scale: { from: 0.94, to: 1.06 }, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  return g;
}

// Bintang-bintang kecil yang berputar mengelilingi sebuah titik.
export function orbit(scene, x, y, r, n = 5, opts = {}){
  const { U } = unit(scene);
  const holder = { a: 0 };
  const stars = [];
  for (let i = 0; i < n; i++) stars.push(scene.add.star(x, y, 5, U * 0.9, U * 2, PARTY[i % PARTY.length]).setStrokeStyle(U * 0.35, COLOR.garis).setDepth(opts.depth ?? 3));
  scene.tweens.add({ targets: holder, a: Math.PI * 2, duration: opts.dur || 5000, repeat: -1, onUpdate: () => {
    stars.forEach((s, i) => {
      const a = holder.a + i / n * Math.PI * 2;
      s.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
      s.angle = Phaser.Math.RadToDeg(holder.a) * 2;
      s.setScale(0.8 + 0.3 * Math.sin(a * 2));
    });
  }});
  return stars;
}

// Kerlip kecil di langit yang muncul dan hilang.
export function twinkles(scene, area, opts = {}){
  const { U } = unit(scene);
  return scene.time.addEvent({ delay: opts.every || 350, loop: true, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    const s = scene.add.star(area.x + Math.random() * area.w, area.y + Math.random() * area.h, 4, U * 0.4, U * 1.4, 0xffffff).setDepth(opts.depth ?? 2).setScale(0).setAlpha(0.95);
    scene.tweens.add({ targets: s, scale: 1, angle: 90, duration: 380, yoyo: true, ease: "Sine.easeInOut", onComplete: () => s.destroy() });
  }});
}

// Tokoh terbang masuk dari langit seperti pahlawan super, lalu mendarat dengan debu dan bintang.
export function flyIn(scene, c, fromX, fromY, opts = {}){
  const { U } = unit(scene);
  const x = c.x, y = c.y, dur = opts.dur || 900;
  c.setPosition(fromX, fromY);
  c.extra.lean = opts.lean ?? 24; c.wag = 3; c.setFace("happy"); c.jumping = true;
  scene.time.delayedCall(opts.delay || 0, () => {
    if (!c.active) return;
    sfx.whoosh();
    scene.tweens.add({ targets: c, x, duration: dur, ease: "Sine.easeOut" });
    scene.tweens.add({ targets: c, y, duration: dur, ease: "Back.easeIn", easeParams: [0.8] });
    scene.tweens.add({ targets: c.extra, lean: 0, duration: dur, ease: "Sine.easeInOut", onComplete: () => {
      const s = c.base;
      sfx.thud(); dust(scene, x, y, c.rigH, 10); impact(scene, x, y - c.rigH * 0.05, U);
      burst(scene, x, y - c.rigH * 0.5, U, COLOR.kuning, 8);
      scene.tweens.chain({ targets: c, tweens: [
        { scaleX: s * 1.22, scaleY: s * 0.78, duration: 90, ease: "Quad.easeOut" },
        { scaleX: s, scaleY: s, duration: 320, ease: "Back.easeOut", onComplete: () => { c.jumping = false; c.wag = 1.6; opts.done && opts.done(); } }
      ]});
    }});
  });
}

// Joget mengikuti irama lagu (100 ketukan per menit): lompat, goyang kiri, lompat, goyang kanan, kadang berputar.
export function dance(scene, c, opts = {}){
  const beat = opts.beat || 600;
  let k = opts.offset || 0;
  return scene.time.addEvent({ delay: beat, loop: true, callback: () => {
    if (!c.active || c.jumping || scene.quietParty || (opts.when && !opts.when())) return;
    const step = k++ % 8;
    const s = c.base;
    if (step === 0 || step === 4) c.jump(c.rigH * 0.12, { quiet: true, up: 170, down: 150 });
    else if (step === 2 || step === 6) scene.tweens.add({ targets: c.extra, lean: step === 2 ? -10 : 10, head: step === 2 ? 8 : -8, duration: beat * 0.45, yoyo: true, ease: "Sine.easeInOut" });
    else if ((step === 1 || step === 5) && c.poseFor){ c.discoSide = step === 1 ? 1 : -1; c.poseFor("disco", beat * 0.9); }
    else if (step === 3 && c.poseFor) c.poseFor(Math.random() < 0.5 ? "cheer" : "wave", beat * 0.9);
    else if (step === 7 && Math.random() < 0.45){
      c.jumping = true; c.setFace("happy");
      scene.tweens.add({ targets: c, scaleX: { from: s, to: -s }, duration: beat * 0.35, yoyo: true, ease: "Sine.easeInOut",
        onComplete: () => { c.scaleX = s; c.jumping = false; c.setFace(c.restFace); } });
    }
  }});
}
