// Bagian tampilan yang dipakai semua layar: ukuran, tombol, efek bintang, dan pengaman ganti ukuran layar.
import { sfx } from "./audio.js";
import { PALETTE } from "./art.js";
import { inBeach } from "./world.js";
import { MISSIONS } from "./save.js";
const MISSION_KEYS = new Set(MISSIONS);

export const FONT = '"Fredoka", "Arial Rounded MT Bold", "Nunito", "Varela Round", "Trebuchet MS", Arial, sans-serif';
// Huruf Fredoka (fonts/, lisensi OFL) dimuat dulu sebelum layar pertama, supaya semua tulisan sama bentuknya
// di semua HP. Bila lambat atau gagal, game tetap jalan dengan huruf cadangan setelah paling lama 2,5 detik.
export function fontReady(ms = 2500){
  try {
    if (!document.fonts || !document.fonts.load) return Promise.resolve(false);
    const go = Promise.all([document.fonts.load('700 40px "Fredoka"'), document.fonts.load('600 40px "Fredoka"')]).then(() => true, () => false);
    return Promise.race([go, new Promise(r => setTimeout(() => r(false), ms))]);
  } catch (e) { return Promise.resolve(false); }
}
const hex = c => Phaser.Display.Color.HexStringToColor(c).color;
export const COLOR = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, hex(v)]));

// ---------- Grid bar atas (HUD) ----------
// Semua tombol bar atas di semua layar memakai satu grid: tepi 3U dari pinggir layar, ukuran tombol 12,5U,
// pusat tombol 9,25U dari atas, jarak antartombol 3U. Jadi Rumah, papan bintang, tas dan roda gigi selalu sejajar.
export const HUD = { m: 3, s: 12.5, gap: 3 };
export const hudY = U => U * (HUD.m + HUD.s / 2);
export const hudX = (U, k = 0) => U * (HUD.m + HUD.s / 2 + k * (HUD.s + HUD.gap));      // tombol ke-k dari kiri
export const hudXR = (W, U, k = 0) => W - U * (HUD.m + HUD.s / 2 + k * (HUD.s + HUD.gap)); // tombol ke-k dari kanan
export const hudS = U => U * HUD.s;

// ---------- Gaya 2.5D kartun ----------
// Satu arah cahaya untuk semua benda: dari kiri atas. Jadi sorot terang selalu di kiri atas dan bayangan jatuh ke kanan bawah.
// Garis tepi satu warna (navy) dengan tebal sebanding ukuran benda. Benda timbul punya "sisi tebal" yang lebih gelap di bawahnya.
export const LIGHT = { dx: 0.06, dy: 0.2 };              // arah bayangan jatuh (bagian dari ukuran benda)
export const mixColor = (a, b, t) => [16, 8, 0].reduce((o, sh) => o | (Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh), 0);
export const darker = (c, t = 0.3) => mixColor(c, 0x2B2350, t);
export const lighter = (c, t = 0.35) => mixColor(c, 0xffffff, t);
export const edge = r => Math.max(2.5, r * 0.09);       // tebal garis tepi untuk benda berjari-jari r
// Lingkaran timbul: bayangan jatuh, sisi tebal gelap, muka, garis tepi, sorot kiri atas.
export function puck(g, x, y, r, fill, depth = 0.16){
  const dz = r * depth;
  g.fillStyle(0x2B2350, 0.18); g.fillEllipse(x + r * LIGHT.dx, y + dz + r * LIGHT.dy * 0.6, r * 2.05, r * 1.7);
  g.fillStyle(darker(fill, 0.32), 1); g.fillCircle(x, y + dz, r);
  g.fillRect(x - r, y, r * 2, dz);
  g.fillStyle(fill, 1); g.fillCircle(x, y, r);
  g.lineStyle(edge(r), 0x2B2350, 1);
  g.beginPath(); g.arc(x, y, r, Math.PI, 0, false); g.lineTo(x + r, y + dz); g.arc(x, y + dz, r, 0, Math.PI, false); g.closePath(); g.strokePath();
  g.fillStyle(0xffffff, 0.5); g.fillEllipse(x - r * 0.3, y - r * 0.44, r * 0.78, r * 0.36);
  g.fillStyle(0xffffff, 0.8); g.fillCircle(x - r * 0.58, y - r * 0.28, r * 0.08);
  return dz;
}

// U = 1% dari sisi layar terpendek (dalam piksel kanvas). Semua ukuran memakai U supaya pas di HP kecil sampai tablet.
export function unit(scene){
  const W = scene.scale.width, H = scene.scale.height;
  return { W, H, U: Math.min(W, H) / 100, landscape: W >= H };
}

// Ukuran tekstur dibuat sesuai tinggi tampil yang diminta.
export function fit(img, h){ img.setScale(h / img.height); return img; }

// Latar gradien. Digambar ke tekstur kanvas karena gradien Graphics tidak tampil di semua perangkat (mode Canvas).
// Pantai Ceria (Dunia 2): latar game ikut bernuansa pantai. Lima game mendapat pohon kelapa di tepi,
// semua game mendapat langit pantai dan pita laut di bawah. Cara main tidak berubah.
const BEACH_SKIP = new Set(["makan", "musik", "tiru"]);       // punya panggung/pantai sendiri
// Lari, Terbang, Balon, Bebek dan Umpet kini menggambar pantainya sendiri (laut, pasir, kelapa), jadi tak perlu kelapa tambahan di sini.
const BEACH_STRONG = new Set();
const mix = (a, b, t) => [16, 8, 0].reduce((o, sh) => o | (Math.round(((a >> sh) & 255) * (1 - t) + ((b >> sh) & 255) * t) << sh), 0);
export function beachSky(scene){
  const key = scene.scene.key;
  return MISSION_KEYS.has(key) && !BEACH_SKIP.has(key) && inBeach(scene.game);
}
export function sky(scene, top, bottom){
  const { W, H, U } = unit(scene);
  const beach = beachSky(scene);
  if (beach){ top = mix(top, 0x7FD8F0, 0.55); bottom = mix(bottom, 0xFFF1CC, 0.5); }
  const key = `sky_${top}_${bottom}_${Math.round(H)}`;
  if (!scene.textures.exists(key)){
    const c = document.createElement("canvas"); c.width = 4; c.height = Math.max(2, Math.round(H));
    const ctx = c.getContext("2d"), gr = ctx.createLinearGradient(0, 0, 0, c.height);
    const css = n => "#" + n.toString(16).padStart(6, "0");
    gr.addColorStop(0, css(top)); gr.addColorStop(1, css(bottom));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, c.width, c.height);
    scene.textures.addCanvas(key, c);
  }
  const img = scene.add.image(0, 0, key).setOrigin(0).setDisplaySize(W, H);
  if (beach){
    // Pita laut tipis di bawah dengan buih, di belakang semua isi game.
    const g = scene.add.graphics();
    g.fillStyle(0x5CC8F0, 0.55); g.fillRect(0, H - U * 5, W, U * 5);
    g.fillStyle(0xffffff, 0.7); for (let x = 0; x < W + U * 8; x += U * 8) g.fillEllipse(x, H - U * 5, U * 7, U * 1.6);
    if (BEACH_STRONG.has(scene.scene.key) && scene.textures.exists("palm")){
      [[U * 4, 1], [W - U * 4, -1]].forEach(([x, f]) => {
        const p = fit(scene.add.image(x, H, "palm"), U * 34).setOrigin(0.5, 1).setAlpha(0.9);
        p.setScale(p.scale * f, p.scale);
      });
    }
  }
  return img;
}

export function text(scene, x, y, str, size, color = "#ffffff", stroke = PALETTE.garis){
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: Math.round(size) + "px", fontStyle: "bold", color,
    stroke, strokeThickness: Math.max(2, Math.round(size * 0.16)), align: "center",
    // Huruf timbul: bayangan navy tepat di bawahnya, satu arah cahaya dengan benda lain.
    shadow: size >= 18 ? { offsetX: Math.round(size * 0.02), offsetY: Math.round(size * 0.09), color: "#2B2350", blur: 0, stroke: true, fill: true } : undefined
  }).setOrigin(0.5).setPadding(4, 4, 4, Math.max(4, Math.round(size * 0.12)));
}

// Tombol hanya bereaksi jika jari mulai menekan di tombol itu juga (bukan geser dari tempat lain).
// Pasang sekali per tombol; hasilnya fungsi pengecek untuk dipakai di pointerup.
export function tapGuard(obj){
  obj.on("pointerdown", p => { obj.__downAt = p.downTime; });
  return p => obj.__downAt !== undefined && obj.__downAt === p.downTime;
}

// Tombol bulat besar dengan ikon. Area sentuh sedikit lebih besar dari gambarnya.
export function iconButton(scene, x, y, size, iconKey, fill, onTap){
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  puck(g, 0, -size * 0.04, size / 2, fill, 0.14);
  const icon = fit(scene.add.image(0, -size * 0.04, iconKey), size * 0.56);
  c.add([g, icon]);
  c.setSize(size * 1.15, size * 1.15);
  c.setInteractive(new Phaser.Geom.Circle(size * 0.575, size * 0.575, size * 0.575), Phaser.Geom.Circle.Contains);
  let busy = false;
  const pressed = tapGuard(c);
  c.on("pointerdown", () => { scene.tweens.add({ targets: c, scale: 0.88, duration: 80, yoyo: true }); sfx.tap(); });
  c.on("pointerup", p => {
    if (busy || !pressed(p)) return; busy = true;
    scene.time.delayedCall(450, () => { busy = false; });
    onTap && onTap();
  });
  return c;
}

// Tombol orang tua: harus ditahan beberapa detik. Balita jarang menahan selama itu, jadi pengaturan aman.
export function holdButton(scene, x, y, size, iconKey, seconds, onDone){
  const c = iconButton(scene, x, y, size, iconKey, 0xffffff, null);
  const ring = scene.add.graphics(); c.add(ring);
  let t0 = 0, holding = false;
  const draw = p => {
    ring.clear(); if (p <= 0) return;
    ring.lineStyle(size * 0.12, COLOR.oranye, 1);
    ring.beginPath(); ring.arc(0, 0, size * 0.62, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ring.strokePath();
  };
  const stop = () => { holding = false; draw(0); };
  c.on("pointerdown", () => { holding = true; t0 = scene.time.now; });
  c.on("pointerup", stop); c.on("pointerout", stop);
  const ev = scene.time.addEvent({ delay: 30, loop: true, callback: () => {
    if (!holding) return;
    const p = (scene.time.now - t0) / (seconds * 1000);
    draw(Math.min(1, p));
    if (p >= 1){ stop(); sfx.star(); onDone && onDone(); }
  }});
  c.once("destroy", () => ev.remove());
  return c;
}

// Ledakan bintang kecil di titik sentuh.
export function burst(scene, x, y, U, color = COLOR.kuning, n = 10){
  if (typeof window !== "undefined" && window.__lite) n = Math.min(n, 3); // mode hemat: percikan sedikit saja
  for (let i = 0; i < n; i++){
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = U * (8 + Math.random() * 8);
    const s = scene.add.star(x, y, 5, U * 0.9, U * 2, i % 2 ? color : 0xffffff).setStrokeStyle(U * 0.4, COLOR.garis);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, angle: 180, alpha: 0, scale: 0.4,
      duration: 450 + Math.random() * 200, ease: "Cubic.easeOut", onComplete: () => s.destroy() });
  }
}

export function confetti(scene, U, n = 60){
  const { W, H } = unit(scene);
  const cols = [COLOR.oranye, COLOR.kuning, COLOR.biru, COLOR.hijau, COLOR.merahMuda, 0xffffff];
  for (let i = 0; i < n; i++){
    const r = scene.add.rectangle(Math.random() * W, -U * 5 - Math.random() * H * 0.5, U * 1.6, U * 2.6, cols[i % cols.length]).setAngle(Math.random() * 360);
    scene.tweens.add({ targets: r, y: H + U * 10, x: r.x + (Math.random() - 0.5) * U * 30, angle: r.angle + 360 + Math.random() * 360,
      duration: 1800 + Math.random() * 1600, ease: "Sine.easeIn", onComplete: () => r.destroy() });
  }
}

// Penghitung bintang di pojok kiri atas.
export function starCounter(scene, x, y, U, count){
  const c = scene.add.container(x, y);
  const bg = scene.add.graphics();
  bg.fillStyle(0xffffff, 0.92); bg.fillRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  bg.lineStyle(U * 0.8, COLOR.garis, 1); bg.strokeRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  const icon = fit(scene.add.image(U * 4, 0, "iconStar"), U * 10);
  const t = text(scene, U * 14, 0, String(count), U * 7, PALETTE.oranyeTua, "#ffffff");
  c.add([bg, icon, t]);
  c.icon = icon;
  c.set = n => { t.setText(String(n)); scene.tweens.add({ targets: icon, scale: icon.scale * 1.3, duration: 120, yoyo: true }); };
  return c;
}

// Saat layar diputar atau ukurannya berubah: tunggu sebentar lalu jalankan fn (biasanya mulai ulang tata letak).
export function onResize(scene, fn){
  let timer = null;
  // Hanya kalau ukurannya benar-benar berubah (misalnya HP diputar); peristiwa resize tanpa perubahan diabaikan,
  // supaya permainan tidak mulai ulang sendiri di tengah jalan.
  const w0 = scene.scale.width, h0 = scene.scale.height;
  const h = () => {
    if (timer) timer.remove();
    timer = scene.time.delayedCall(250, () => { if (Math.abs(scene.scale.width - w0) > 2 || Math.abs(scene.scale.height - h0) > 2) fn(); });
  };
  scene.scale.on("resize", h);
  scene.events.once("shutdown", () => scene.scale.off("resize", h));
}

// Tangan petunjuk yang mengetuk-ngetuk, untuk pemain pertama kali.
export function hintHand(scene, U){
  const g = scene.add.container(0, 0).setDepth(50);
  const ring = scene.add.circle(0, 0, U * 6, 0xffffff, 0).setStrokeStyle(U * 0.8, 0xffffff);
  const finger = scene.add.graphics();
  finger.fillStyle(0xffffff, 1); finger.lineStyle(U * 0.7, COLOR.garis, 1);
  finger.fillRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2); finger.strokeRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2);
  finger.fillRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3); finger.strokeRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3);
  g.add([ring, finger]);
  scene.tweens.add({ targets: finger, y: U * 2, duration: 350, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 700, repeat: -1 });
  return g;
}
