// Pantai Ceria (Dunia 2) di layar utama: laut berombak, pasir, kelapa, kepiting, kerang, camar, istana pasir,
// dan Kapal Super yang membawa anak pindah dunia. Tata letak tempat bermain, tombol MAIN, tas, toples bintang
// dan pengaturan tetap milik city.js, jadi anak tidak perlu belajar ulang tombol yang mana.
import { unit, fit, COLOR, burst, text } from "../core/ui.js";
import { sfx, speak } from "../core/audio.js";
import { sway, breathe, goTo } from "../core/anim.js";
import { world2Open, boatProgress } from "../core/world.js";
import { isLite } from "../core/party.js";

// Laut di cakrawala dan pasir di bawahnya. Ombak bergerak pelan (diam di mode hemat).
export function beachGround(scene, horizon){
  const { W, H, U } = unit(scene);
  const g = scene.add.graphics();
  g.fillStyle(0x2FA8E0, 1); g.fillRect(0, horizon - U * 3, W, U * 12);
  g.fillStyle(0x5CC8F0, 1); g.fillRect(0, horizon - U * 3, W, U * 3);
  g.fillStyle(0xF6DFA6, 1); g.fillRect(0, horizon + U * 7, W, H);
  g.fillEllipse(W * 0.5, horizon + U * 8, W * 1.2, U * 6);
  g.fillStyle(0xFBEBC4, 0.8);
  for (let i = 0; i < 14; i++) g.fillEllipse(((i * 0.37) % 1) * W, horizon + U * 12 + ((i * 0.61) % 1) * (H - horizon - U * 12), U * 14, U * 4);
  g.fillStyle(0xE8C98A, 0.7);
  for (let i = 0; i < 30; i++) g.fillCircle(((i * 0.53) % 1) * W, horizon + U * 12 + ((i * 0.29) % 1) * (H - horizon - U * 12), U * 0.5);
  // Garis buih di tepi air dan puncak ombak.
  const foam = scene.add.graphics().setDepth(1);
  const crest = (gg, y, a) => { gg.fillStyle(0xffffff, a); for (let x = -U * 8; x < W + U * 8; x += U * 8) gg.fillEllipse(x, y, U * 7, U * 1.6); };
  crest(foam, horizon + U * 7.5, 0.9);
  const waves = scene.add.graphics().setDepth(1);
  crest(waves, horizon + U * 1.5, 0.55); crest(waves, horizon + U * 4.5, 0.45);
  if (!isLite()){
    scene.tweens.add({ targets: waves, x: U * 4, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: foam, y: U * 0.8, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }
  return g;
}

// Pohon kelapa di kiri dan kanan cakrawala. Disentuh: bergoyang dan sebutir kelapa jatuh memantul.
export function palms(scene, horizon){
  const { W, U, landscape } = unit(scene);
  const h = U * (landscape ? 30 : 26);
  [[landscape ? 0.03 : 0.04, 1], [landscape ? 0.97 : 0.96, -1]].forEach(([fx, flip]) => {
    const p = fit(scene.add.image(W * fx, horizon + U * 9, "palm"), h).setOrigin(0.5, 1).setDepth(4).setInteractive({ useHandCursor: true });
    p.setScale(p.scale * flip, p.scale);
    sway(scene, p, 2.5, 2400);
    p.on("pointerdown", () => {
      sfx.soft();
      scene.tweens.add({ targets: p, angle: { from: -6, to: 6 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => sway(scene, p, 2.5, 2400) });
      const c = fit(scene.add.image(p.x + flip * U * 2, p.y - h * 0.5, "coconut"), U * 4.5).setDepth(9);
      scene.tweens.add({ targets: c, y: p.y + U * 2, duration: 520, ease: "Bounce.easeOut", onComplete: () => {
        sfx.boing && sfx.boing();
        scene.tweens.add({ targets: c, alpha: 0, delay: 900, duration: 400, onComplete: () => c.destroy() });
      } });
    });
  });
}

// Istana pasir sebagai hiasan yang tumbuh tiap 5 bintang (pengganti hiasan Kota Jeruk). Yang belum: kerang kecil.
export function castleDecor(scene, i, x, y, open){
  const { U } = unit(scene);
  const o = open ? fit(scene.add.image(x, y + U * 1.5, "castle"), U * (11 + (i % 3) * 1.5)).setOrigin(0.5, 1)
    : fit(scene.add.image(x, y + U * 1, "shell"), U * 5).setOrigin(0.5, 1).setAlpha(0.7);
  o.baseScale = o.scale; o.setInteractive({ useHandCursor: true });
  if (open) breathe(scene, o, 0.03, 1600 + i * 120);
  o.on("pointerdown", () => {
    sfx.pop(); burst(scene, x, y - U * 6, U, open ? COLOR.kuning : COLOR.merahMuda, 6);
    scene.tweens.add({ targets: o, scaleX: o.baseScale * 1.15, scaleY: o.baseScale * 0.9, duration: 110, yoyo: true });
    if (!open && scene.time.now - (scene.__castleTalk || -1e9) > 5000){ scene.__castleTalk = scene.time.now; speak("Kumpulkan bintang, istana pasir baru akan muncul!"); }
  });
  return o;
}

// Camar terbang melintas langit. Disentuh: berkoak dan menukik kecil.
export function gulls(scene, horizon){
  if (isLite()) return;
  const { W, U } = unit(scene);
  const fly = () => {
    if (!scene.scene.isActive()) return;
    const dir = Math.random() < 0.5 ? 1 : -1, y = U * 18 + Math.random() * Math.max(U * 4, horizon - U * 34);
    const gl = fit(scene.add.image(dir > 0 ? -U * 10 : W + U * 10, y, "gull"), U * 7).setDepth(3).setInteractive({ useHandCursor: true });
    gl.setScale(gl.scale * dir, gl.scale);
    scene.tweens.add({ targets: gl, scaleY: gl.scale * 0.75, duration: 260, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: gl, x: dir > 0 ? W + U * 10 : -U * 10, duration: 9000, onComplete: () => gl.destroy() });
    gl.on("pointerdown", () => { sfx.chirp(); scene.tweens.add({ targets: gl, y: gl.y + U * 5, duration: 220, yoyo: true, ease: "Quad.easeOut" }); });
  };
  scene.time.delayedCall(1500, fly);
  scene.time.addEvent({ delay: 7000, loop: true, callback: fly });
}

// Kepiting berjalan menyamping di pasir bawah. Disentuh: capit menjepit, tertawa, melompat.
export function crabs(scene){
  const { W, H, U } = unit(scene);
  const ys = [H - U * 6];
  ys.forEach((y, k) => {
    const c = fit(scene.add.image(W * (0.2 + k * 0.5), y, "crab"), U * 7).setOrigin(0.5, 1).setDepth(9).setInteractive({ useHandCursor: true });
    const base = c.scale;
    if (!isLite()) scene.tweens.add({ targets: c, x: W * (0.8 - k * 0.5), duration: 7000 + k * 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    if (!isLite()) scene.tweens.add({ targets: c, angle: { from: -4, to: 4 }, duration: 180, yoyo: true, repeat: -1 });
    c.on("pointerdown", () => {
      sfx.giggle(); c.setTexture("crabPinch");
      scene.tweens.add({ targets: c, y: y - U * 4, duration: 180, yoyo: true, ease: "Quad.easeOut", onComplete: () => { c.setTexture("crab"); c.setScale(base); } });
    });
  });
}

// Ketuk pasir kosong: kerang muncul, membuka, dan mutiaranya berkilau (pengganti bunga di Kota Jeruk).
export function shellPop(scene, x, y, list){
  const { U } = unit(scene);
  const s = fit(scene.add.image(x, y, "shell"), U * 6).setOrigin(0.5, 1).setDepth(8 + y / unit(scene).H * 2);
  const base = s.scale; s.setScale(base * 0.1, 0);
  scene.tweens.add({ targets: s, scaleX: base, scaleY: base, duration: 300, ease: "Back.easeOut", onComplete: () => {
    scene.time.delayedCall(250, () => { if (!s.active) return; s.setTexture("shellOpen"); fit(s, U * 7); burst(scene, x, y - U * 5, U, 0xFFFFFF, 5); sfx.ding ? sfx.ding() : sfx.pop(); });
  } });
  (list.length % 2 ? sfx.pop : sfx.chirp)();
  list.push(s);
  if (list.length > 8){ const old = list.shift(); scene.tweens.add({ targets: old, scale: 0, alpha: 0, duration: 300, onComplete: () => old.destroy() }); }
}

// Kapal Super di cakrawala. Sebelum 50 bintang: tidur (Zzz) dengan bilah bintang tanpa angka sebagai tujuan.
// Setelah 50 bintang: bangun, berayun pelan; diketuk = berlayar ke dunia lain.
export function boatButton(scene, horizon, d, world, onGo){
  const { W, U, landscape } = unit(scene);
  const open = world2Open(d), size = Math.max(U * (landscape ? 18 : 22), 84);
  const x = W * (landscape ? 0.88 : 0.84), y = horizon + U * 6;
  const b = scene.add.container(x, y).setDepth(26);
  const img = fit(scene.add.image(0, 0, open ? "boatAwake" : "boatSleep"), size).setOrigin(0.5, 0.9);
  b.add(img);
  // Area sentuh dibuat sedikit lebih besar dari kapalnya.
  b.setSize(size * 1.3, size * 1.2).setInteractive({ useHandCursor: true });
  b.input.hitArea.y -= size * 0.45;
  scene.tweens.add({ targets: img, angle: { from: -3, to: 3 }, y: { from: 0, to: U * 0.8 }, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  if (!open){
    // Bilah bintang: makin penuh makin dekat kapal bangun.
    const bw = size * 0.8, bh = U * 2.2, by = U * 2.5;
    const bar = scene.add.graphics();
    bar.fillStyle(0xffffff, 0.9); bar.fillRoundedRect(-bw / 2, by, bw, bh, bh / 2);
    bar.fillStyle(COLOR.kuning, 1); bar.fillRoundedRect(-bw / 2, by, Math.max(bh, bw * boatProgress(d)), bh, bh / 2);
    bar.lineStyle(U * 0.4, COLOR.garis, 1); bar.strokeRoundedRect(-bw / 2, by, bw, bh, bh / 2);
    b.add(bar);
    const z = text(scene, size * 0.25, -size * 0.75, "z", U * 3.5, "#ffffff").setAlpha(0);
    b.add(z);
    if (!isLite()) scene.tweens.add({ targets: z, alpha: { from: 0, to: 1 }, y: -size * 0.95, x: size * 0.35, duration: 1400, repeat: -1, repeatDelay: 600 });
  } else if (!isLite()) scene.tweens.add({ targets: b, scale: { from: 1, to: 1.06 }, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  b.on("pointerdown", () => {
    if (scene.entering || scene.resting) return;
    if (!open){
      sfx.soft();
      scene.tweens.add({ targets: img, scaleY: img.scaleY * 0.9, duration: 160, yoyo: true });
      if (scene.time.now - (scene.__boatTalk || -1e9) > 4000){ scene.__boatTalk = scene.time.now; speak("Sst, Kapal Super masih tidur. Kumpulkan bintang supaya kapalnya bangun!"); }
      return;
    }
    sfx.splash(); burst(scene, b.x, b.y, U, 0x8ED8FF, 10);
    onGo(b.x, b.y - size * 0.4);
  });
  return b;
}

// Deretan pondok pantai beratap belang dan istana pasir berbendera, alasnya di baseY. Dipakai game yang berlatar kota.
export function beachTown(scene, baseY, width, k = 1){
  const { U } = unit(scene);
  const town = scene.add.graphics();
  const roofs = [0xFF5C7A, 0x4FC3F0, 0xFFD23F, 0x6CCB5F, 0xA879F0];
  for (let i = 0, x = U * 2; x < width; i++){
    town.lineStyle(U * 0.5, COLOR.garis, 0.7);
    if (i % 3 === 2){
      const cw = U * 14 * k, ch = U * 10 * k, tw = U * 6 * k;
      town.fillStyle(0xF6D58E, 1);
      town.fillRect(x, baseY - ch, cw, ch); town.strokeRect(x, baseY - ch, cw, ch);
      town.fillRect(x + cw * 0.3, baseY - ch - tw, cw * 0.4, tw); town.strokeRect(x + cw * 0.3, baseY - ch - tw, cw * 0.4, tw);
      town.fillStyle(0xC98A4B, 1); town.fillRoundedRect(x + cw * 0.4, baseY - U * 5 * k, cw * 0.2, U * 5 * k, { tl: U * 1.4, tr: U * 1.4, bl: 0, br: 0 });
      town.lineStyle(U * 0.4, COLOR.garis, 1); town.lineBetween(x + cw / 2, baseY - ch - tw, x + cw / 2, baseY - ch - tw - U * 5 * k);
      town.fillStyle(0xFF5C7A, 1); town.fillTriangle(x + cw / 2, baseY - ch - tw - U * 5 * k, x + cw / 2 + U * 4 * k, baseY - ch - tw - U * 3.5 * k, x + cw / 2, baseY - ch - tw - U * 2 * k);
      x += cw + U * 6;
    } else {
      const bw = U * (12 + (i * 5) % 5) * k, bh = U * (10 + (i * 7) % 6) * k, rc = roofs[i % roofs.length], rh = U * 8 * k;
      town.fillStyle(0xFFF4E0, 1); town.fillRect(x, baseY - bh, bw, bh); town.strokeRect(x, baseY - bh, bw, bh);
      town.fillStyle(rc, 1);
      town.fillTriangle(x - U * 2, baseY - bh, x + bw + U * 2, baseY - bh, x + bw / 2, baseY - bh - rh);
      town.strokeTriangle(x - U * 2, baseY - bh, x + bw + U * 2, baseY - bh, x + bw / 2, baseY - bh - rh);
      town.fillStyle(0xffffff, 0.8); town.fillTriangle(x + bw * 0.3, baseY - bh, x + bw * 0.5, baseY - bh, x + bw / 2, baseY - bh - rh);
      town.fillStyle(0x8ED8FF, 1); town.fillRoundedRect(x + bw * 0.2, baseY - bh * 0.75, bw * 0.25, bh * 0.3, U);
      town.fillStyle(0xC98A4B, 1); town.fillRoundedRect(x + bw * 0.58, baseY - bh * 0.6, bw * 0.24, bh * 0.6, U);
      x += bw + U * 8;
    }
  }
  return town;
}

// Pita laut (dua warna) dari top sampai bottom, dengan buih yang bisa digeser terus (geser kembali tiap U*9).
export function seaBand(scene, top, bottom){
  const { W, U } = unit(scene);
  const sea = scene.add.graphics();
  sea.fillStyle(0x4FC3F0, 1); sea.fillRect(0, top, W, bottom - top);
  sea.fillStyle(0x2FA8DE, 1); sea.fillRect(0, top + U * 7, W, Math.max(0, bottom - top - U * 7));
  const foam = scene.add.graphics();
  foam.fillStyle(0xffffff, 0.75);
  for (let x = 0; x < W + U * 18; x += U * 9) foam.fillEllipse(x, top + U, U * 7, U * 1.6);
  for (let x = U * 4; x < W + U * 18; x += U * 9) foam.fillEllipse(x, top + U * 8, U * 6, U * 1.3);
  return { sea, foam, wrap: U * 9 };
}
