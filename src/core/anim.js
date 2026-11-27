// Animasi yang membuat tokoh dan dunia terasa hidup.
// Prinsip yang dipakai (riset Fase 5): tokoh tidak pernah diam total (napas, kedip, ekor bergoyang),
// squash & stretch yang menjaga volume, ancang-ancang sebelum melompat, bagian yang "tertinggal" (ekor, jubah),
// reaksi wajah yang jelas, dan efek kecil (debu, bintang, getar) yang singkat. Semua dibuat ringan untuk HP kelas menengah.
import { ART } from "./art.js";
import { unit, COLOR, text } from "./ui.js";
import { sfx } from "./audio.js";

const TAU = Math.PI * 2;

// ---------- tokoh bertulang (Mars dan Super L) ----------
// px, py: titik putar bagian itu, dalam koordinat gambar utuh.
const RIGS = {
  mars: {
    w: 200, h: 250,
    parts: [
      { name: "cape", key: "marsCape", px: 100, py: 118 },
      { name: "tail", key: "marsTail", px: 150, py: 186 },
      { name: "body", key: "marsTorso", px: 100, py: 246 },
      { name: "head", key: "marsHead", px: 100, py: 150 }
    ],
    faces: { idle: "marsHead", blink: "marsHeadBlink", happy: "marsHeadHappy", wow: "marsHeadWow", sleepy: "marsHeadSleepy" },
    alias: { mars: "idle", marsHappy: "happy", marsWow: "wow", marsSleepy: "sleepy" }
  },
  kid: {
    w: 160, h: 250,
    parts: [
      { name: "cape", key: "kidCape", px: 80, py: 122 },
      { name: "body", key: "kidBody", px: 80, py: 240 },
      { name: "head", key: "kidHead", px: 80, py: 128 }
    ],
    faces: { idle: "kidHead", blink: "kidHeadBlink", happy: "kidHeadHappy", wow: "kidHead", sleepy: "kidHeadBlink" },
    alias: { kid: "idle" }
  }
};

// Membuat tokoh di (x, y) = titik di bawah kaki, setinggi h piksel.
// Hasilnya Container dengan: setFace / setTexture (nama lama tetap bisa dipakai), jump, react, lookAt, hitArea.
export function rig(scene, type, x, y, h, face = "idle"){
  const R = RIGS[type];
  const c = scene.add.container(x, y);
  const p = {};
  for (const d of R.parts){
    const a = ART[d.key], k = scene.textures.get(d.key).getSourceImage().width / a.w;
    const img = scene.add.image(d.px - R.w / 2, d.py - R.h, d.key)
      .setOrigin((d.px - a.ox) / a.w, (d.py - a.oy) / a.h).setScale(1 / k);
    img.bx = img.x; img.by = img.y; img.bs = 1 / k;
    c.add(img); p[d.name] = img;
  }
  c.parts = p;
  c.base = h / R.h;
  c.setScale(c.base);
  c.rigH = h; c.homeY = y;
  c.restFace = R.alias[face] || face;
  c.face = c.restFace;
  c.blinking = false;
  c.calm = 1;           // 1 biasa, kurang dari 1 = mengantuk (gerak lambat)
  c.look = 0; c.lookT = 0;
  c.extra = { head: 0, lean: 0 }; // dipakai tween reaksi (geleng kepala, condong)
  c.wag = 1; c.wagS = 1;  // kibasan ekor dan jubah (lebih dari 1 = bersemangat)
  c.fidget = true;        // gerak iseng saat diam; misi boleh mematikannya

  const show = () => p.head.setTexture(c.blinking ? R.faces.blink : (R.faces[c.face] || R.faces.idle));
  c.setFace = f => { c.face = R.alias[f] || f; show(); return c; };
  c.setTexture = c.setFace;
  c.rest = f => { c.restFace = R.alias[f] || f; return c.setFace(c.restFace); };
  show();

  // Kotak sentuh seukuran gambar (titik 0,0 wadah ada di kaki).
  c.setSize(R.w, R.h);
  c.hitArea = () => c.setInteractive(new Phaser.Geom.Rectangle(0, -R.h / 2, R.w, R.h), Phaser.Geom.Rectangle.Contains);

  // Kepala menoleh sedikit ke arah benda (misalnya nyamuk yang terbang).
  c.lookAt = wx => { c.lookT = Phaser.Math.Clamp((wx - c.x) / (scene.scale.width * 0.5), -1, 1) * 9; };

  // Gerak diam: napas, kepala mengangguk pelan, ekor dan jubah bergoyang dengan irama berbeda.
  const phase = Math.random() * 10;
  let prevY = y, vy = 0;
  const tick = (time, delta) => {
    if (!c.active) return;
    const dt = Math.min(delta, 50) / 1000, t = time / 1000 * c.calm + phase;
    vy += (((c.y - prevY) / (dt || 0.016)) / (c.rigH || 1) - vy) * 0.25; prevY = c.y; // kecepatan dalam "tinggi tubuh per detik"
    const br = Math.sin(t * TAU / 1.9);
    const deep = c.calm < 1 ? 1.8 : 1;
    p.body.scaleY = p.body.bs * (1 + 0.035 * br * deep);
    p.body.scaleX = p.body.bs * (1 - 0.016 * br * deep);
    p.head.y = p.head.by - 3.6 * br * deep;
    c.look += (c.lookT - c.look) * Math.min(1, dt * 5);
    p.head.angle = Math.sin(t * TAU / 3.3) * 2.5 + c.look + c.extra.head;
    const move = Phaser.Math.Clamp(vy, -3, 3);
    c.wagS += (c.wag - c.wagS) * Math.min(1, dt * 6);
    if (p.tail) p.tail.angle = Math.sin(t * TAU / 1.4 * (0.6 + c.wagS * 0.4)) * 12 * c.calm * c.wagS + move * 10;
    p.cape.angle = Math.sin(t * TAU / 2.4 + 1) * 2.5 * c.wagS + c.extra.lean * 0.5;
    p.cape.scaleY = p.cape.bs * (1 - move * 0.05);
    p.cape.x = p.cape.bx - move * 3;
    c.angle = c.extra.lean;
  };
  scene.events.on("update", tick);
  const off = () => scene.events.off("update", tick);
  c.once("destroy", off);
  scene.events.once("shutdown", off);

  // Kedip acak, kadang dua kali.
  const blink = () => {
    if (!c.active) return;
    if (c.face === "idle" || c.face === "wow"){
      const once = after => { c.blinking = true; show(); scene.time.delayedCall(110, () => { if (!c.active) return; c.blinking = false; show(); after && after(); }); };
      once(Math.random() < 0.25 ? () => scene.time.delayedCall(140, () => c.active && once()) : null);
    }
    scene.time.delayedCall(1800 + Math.random() * 3200, blink);
  };
  scene.time.delayedCall(600 + Math.random() * 2000, blink);

  // Gerak iseng saat diam, supaya tokoh tidak terasa seperti patung: menoleh kiri-kanan, memiringkan kepala,
  // memantul kecil di tempat, tersenyum sebentar, atau mengibas ekor dan jubah.
  const fidget = () => {
    if (!c.active) return;
    scene.time.delayedCall(2800 + Math.random() * 4000, fidget);
    if (!c.fidget || c.jumping || c.calm < 1 || c.face !== c.restFace || c.blinking) return;
    const k = Math.floor(Math.random() * 5);
    if (k === 0){
      const d = Math.random() < 0.5 ? -1 : 1;
      c.lookT = d * 9;
      scene.time.delayedCall(550, () => { c.lookT = -d * 9; scene.time.delayedCall(550, () => { c.lookT = 0; }); });
    } else if (k === 1){
      scene.tweens.add({ targets: c.extra, head: (Math.random() < 0.5 ? -1 : 1) * 13, duration: 260, yoyo: true, hold: 500, ease: "Sine.easeInOut" });
    } else if (k === 2){
      const s = c.base;
      scene.tweens.chain({ targets: c, tweens: [
        { scaleX: s * 1.08, scaleY: s * 0.92, duration: 110, ease: "Quad.easeOut" },
        { scaleX: s * 0.95, scaleY: s * 1.07, duration: 130 },
        { scaleX: s, scaleY: s, duration: 280, ease: "Back.easeOut" }
      ]});
    } else if (k === 3){
      c.setFace("happy");
      scene.time.delayedCall(800, () => { if (c.active && !c.jumping && c.face === (R.alias.happy || "happy")) c.setFace(c.restFace); });
    } else {
      c.wag = 2.6; scene.time.delayedCall(1000, () => { c.wag = 1; });
    }
  };
  scene.time.delayedCall(1500 + Math.random() * 3000, fidget);

  // Lompat: ancang-ancang (gepeng), melesat (memanjang), diam sebentar di puncak, turun, mendarat (gepeng) lalu memantul.
  c.jump = (height = h * 0.22, opts = {}) => {
    if (c.jumping) return false;
    c.jumping = true;
    const y0 = c.y, s = c.base;
    if (opts.face) c.setFace(opts.face);
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: s * 1.12, scaleY: s * 0.84, duration: 90, ease: "Quad.easeOut" },
      { y: y0 - height, scaleX: s * 0.9, scaleY: s * 1.12, duration: opts.up || 230, ease: "Quad.easeOut" },
      { scaleX: s, scaleY: s, duration: 70 },
      { y: y0, scaleX: s * 0.95, scaleY: s * 1.05, duration: opts.down || 190, ease: "Quad.easeIn" },
      { scaleX: s * 1.18, scaleY: s * 0.82, duration: 70, ease: "Quad.easeOut",
        onStart: () => { dust(scene, c.x, y0, h); if (!opts.quiet) sfx.land(); } },
      { scaleX: s, scaleY: s, duration: 240, ease: "Back.easeOut",
        onComplete: () => { c.jumping = false; if (opts.face && opts.back !== false) c.setFace(c.restFace); opts.done && opts.done(); } }
    ]});
    return true;
  };

  // Reaksi singkat: "happy" melompat gembira, "wow" kaget (tersentak), "no" menggeleng lembut.
  c.react = kind => {
    if (kind === "happy") return c.jump(h * 0.2, { face: "happy" });
    if (kind === "wow"){
      c.setFace("wow");
      if (!c.jumping){
        const s = c.base;
        scene.tweens.chain({ targets: c, tweens: [
          { scaleX: s * 0.9, scaleY: s * 1.12, duration: 80, ease: "Quad.easeOut" },
          { scaleX: s, scaleY: s, duration: 260, ease: "Back.easeOut" }
        ]});
      }
      scene.time.delayedCall(700, () => { if (c.active && c.face === "wow") c.setFace(c.restFace); });
      return true;
    }
    if (kind === "no"){
      c.setFace("wow");
      scene.tweens.add({ targets: c.extra, head: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2,
        onComplete: () => { c.extra.head = 0; if (c.active) c.setFace(c.restFace); } });
      return true;
    }
  };
  return c;
}

// ---------- efek kecil ----------
// Debu bulat di kaki saat mendarat.
export function dust(scene, x, y, size, n = 6){
  for (let i = 0; i < n; i++){
    const dir = i % 2 ? 1 : -1, r = size * (0.04 + Math.random() * 0.035);
    const d = scene.add.circle(x + dir * size * 0.12, y - r * 0.4, r, 0xffffff, 0.9);
    scene.tweens.add({ targets: d, x: d.x + dir * size * (0.15 + Math.random() * 0.22), y: d.y - size * (0.02 + Math.random() * 0.07),
      scale: 1.7, alpha: 0, duration: 380 + Math.random() * 220, ease: "Quad.easeOut", onComplete: () => d.destroy() });
  }
}

// Bintang "PLAK" bergerigi di titik tepukan: muncul cepat, membesar, lalu hilang.
export function impact(scene, x, y, U, color = COLOR.kuning){
  const s = scene.add.star(x, y, 9, U * 4, U * 9, color).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(40).setScale(0.3).setAngle(Math.random() * 40);
  const w = scene.add.star(x, y, 9, U * 2, U * 4.5, 0xffffff).setDepth(41).setScale(0.3).setAngle(s.angle);
  scene.tweens.add({ targets: [s, w], scale: 1.15, duration: 90, ease: "Back.easeOut" });
  scene.tweens.add({ targets: [s, w], alpha: 0, scale: 1.4, duration: 220, delay: 150, onComplete: () => { s.destroy(); w.destroy(); } });
}

// Cincin yang melebar (benturan, ketukan).
export function ring(scene, x, y, U, color = 0xffffff, r = 3){
  const o = scene.add.circle(x, y, U * r, 0xffffff, 0).setStrokeStyle(U * 0.7, color).setDepth(30);
  scene.tweens.add({ targets: o, scale: 2.4, alpha: 0, duration: 320, ease: "Quad.easeOut", onComplete: () => o.destroy() });
}

// Angka besar yang muncul lalu melayang naik, supaya anak melihat hitungan, bukan hanya mendengar.
export function popNumber(scene, x, y, n, U, color = "#FFD23F"){
  scene.events.emit("good", x, y, n); // misi: tanda berhasil untuk sorakan Super L dan combo (lihat cheer.js)
  const t = text(scene, x, y, String(n), U * 11, color).setDepth(45).setScale(0.2);
  scene.tweens.chain({ targets: t, tweens: [
    { scaleX: 1.25, scaleY: 0.85, duration: 120, ease: "Quad.easeOut" },
    { scaleX: 0.9, scaleY: 1.15, duration: 110 },
    { scaleX: 1, scaleY: 1, duration: 140, ease: "Back.easeOut" },
    { y: y - U * 14, alpha: 0, duration: 700, delay: 250, ease: "Quad.easeIn", onComplete: () => t.destroy() }
  ]});
  return t;
}

// ---------- gerak latar ----------
// Bergoyang pelan bolak-balik (pohon, bunga, balon, rumput). Titik putar = titik asal objek.
export function sway(scene, obj, deg = 3, dur = 1600){
  obj.setAngle(-deg);
  return scene.tweens.add({ targets: obj, angle: deg, duration: dur * (0.85 + Math.random() * 0.3), yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay: Math.random() * dur });
}

// "Bernapas": memanjang dan memendek bergantian, volume tetap terasa sama.
export function breathe(scene, obj, amt = 0.04, dur = 1200, delay = 0){
  const sx = obj.scaleX, sy = obj.scaleY;
  return scene.tweens.add({ targets: obj, scaleY: sy * (1 + amt), scaleX: sx * (1 - amt * 0.6), duration: dur, yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay });
}

// Rumput kecil di (x, y) yang bergoyang.
export function grass(scene, x, y, U, color = COLOR.hijauTua){
  const g = scene.add.graphics({ x, y });
  g.fillStyle(color, 1);
  g.fillTriangle(-U * 1.6, 0, -U * 0.6, 0, -U * 1.8, -U * 3.2);
  g.fillTriangle(-U * 0.5, 0, U * 0.5, 0, 0, -U * 4.2);
  g.fillTriangle(U * 0.6, 0, U * 1.6, 0, U * 1.9, -U * 3);
  sway(scene, g, 7, 1300);
  return g;
}

// Burung kecil yang sesekali terbang melintas. Bisa disentuh: bercuit dan terbang naik.
export function bird(scene, U, y, depth = 2){
  const { W } = unit(scene);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const b = scene.add.container(dir > 0 ? -U * 8 : W + U * 8, y).setDepth(depth);
  const wing = side => {
    const g = scene.add.graphics();
    g.lineStyle(U * 0.9, COLOR.garis, 1);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(side * U * 1.6, -U * 1.3); g.lineTo(side * U * 3.4, -U * 0.4); g.strokePath();
    return g;
  };
  const wl = wing(-1), wr = wing(1);
  const body = scene.add.ellipse(0, U * 0.2, U * 2.2, U * 1.5, 0xFF8A1F).setStrokeStyle(U * 0.4, COLOR.garis);
  b.add([wl, wr, body]);
  scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  const span = W + U * 16, dur = 9000 + Math.random() * 4000;
  scene.tweens.add({ targets: b, x: b.x + dir * span, duration: dur, onComplete: () => b.destroy() });
  scene.tweens.add({ targets: b, y: y - U * 3, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  b.setSize(U * 10, U * 8).setInteractive();
  b.on("pointerdown", () => {
    sfx.chirp();
    scene.tweens.killTweensOf(b);
    scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 70, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: b, y: -U * 12, x: b.x + dir * U * 20, angle: -dir * 20, duration: 900, ease: "Quad.easeIn", onComplete: () => b.destroy() });
  });
  return b;
}

// Daun atau kelopak bunga yang jatuh melayang. Jumlahnya dibatasi supaya tetap ringan.
export function leaves(scene, U, opts = {}){
  const { W, H } = unit(scene);
  const cols = opts.colors || [0xFF8A1F, 0x7ED36B, 0xFF8FB1, 0xFFD23F];
  const max = opts.max || 5, bottom = opts.bottom || H;
  let alive = 0;
  const one = () => {
    if (alive >= max) return;
    alive++;
    const x = Math.random() * W, l = scene.add.ellipse(x, -U * 3, U * 1.4, U * 2.4, cols[Math.floor(Math.random() * cols.length)]).setDepth(opts.depth || 3);
    const dur = 7000 + Math.random() * 4000;
    scene.tweens.add({ targets: l, y: bottom - U * (2 + Math.random() * 6), duration: dur, ease: "Sine.easeIn",
      onComplete: () => scene.tweens.add({ targets: l, alpha: 0, duration: 800, onComplete: () => { l.destroy(); alive--; } }) });
    scene.tweens.add({ targets: l, x: x + U * (6 + Math.random() * 6), duration: 1400 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: l, angle: 160, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  };
  return scene.time.addEvent({ delay: opts.every || 1600, loop: true, callback: one });
}

// Awan yang terus berjalan pelan ke kanan lalu muncul lagi dari kiri. Awan kecil lebih lambat (seolah lebih jauh).
export function drifting(scene, clouds, U){
  const { W } = unit(scene);
  const tick = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    for (const c of clouds){
      if (!c.active) continue;
      c.x += c.speed * U * dt;
      if (c.x - c.displayWidth / 2 > W) c.x = -c.displayWidth / 2;
    }
  };
  scene.events.on("update", tick);
  scene.events.once("shutdown", () => scene.events.off("update", tick));
}

// ---------- pindah layar: gelembung oranye dan kuning ----------
// Keluar: dua lingkaran tumbuh dari titik sentuh menutup layar. Masuk: lingkaran mengecil membuka layar baru.
export function goTo(scene, key, info, x, y){
  if (scene.__going) return false;
  scene.__going = true;
  const { W, H } = unit(scene);
  if (x === undefined){ x = W / 2; y = H / 2; }
  const R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 10;
  // Penghalang sentuhan selama pindah layar.
  scene.add.zone(0, 0, W, H).setOrigin(0).setDepth(999).setInteractive();
  sfx.swoosh();
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(x, y, R, col).setDepth(1000 + i).setScale(0.001);
    scene.tweens.add({ targets: o, scale: 1, duration: 360, delay: i * 80, ease: "Cubic.easeIn",
      onComplete: i ? () => { scene.game.registry.set("wipe", true); scene.scene.start(key, info); } : null });
  });
  return true;
}

export function wipeIn(scene){
  scene.__going = false;
  if (!scene.game.registry.get("wipe")) return;
  scene.game.registry.set("wipe", false);
  const { W, H } = unit(scene);
  const R = Math.hypot(W, H) / 2 + 10;
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(W / 2, H / 2, R, col).setDepth(1000 + i);
    scene.tweens.add({ targets: o, scale: 0.001, duration: 380, delay: (1 - i) * 90 + 40, ease: "Cubic.easeOut", onComplete: () => o.destroy() });
  });
}
