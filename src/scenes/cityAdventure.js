// Bagian petualangan di Kota Jeruk: kado yang menutup tempat bermain yang belum terbuka, animasi membuka tempat baru,
// peti harta berisi topi, tombol ganti topi, dan Awan Cemberut (bos mini) di langit.
import { unit, fit, COLOR, burst, text } from "../core/ui.js";
import { sfx, speak, pick } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { sparkle, goTo } from "../core/anim.js";
import { MISSION_INFO } from "../core/missions.js";
import { MISSIONS } from "../core/save.js";
import { chestsReady, chestProgress, CHEST_EVERY, OPEN_EVERY, bossReady, bossNeed } from "../core/adventure.js";
import { HATS, hatFromChest, ownedHats, wornHat, nextHat, setWorn, drawHat, hatIcon, wearHat } from "../core/hats.js";
import { sunburst, popper, confettiRain } from "../core/party.js";
import { BOSSES, bossKind, makeBoss } from "../core/bosses.js";

const L = 0x2B2350;
let lastTalk = 0;
const talk = (scene, line, gap = 3500) => { const now = scene.time.now; if (now - lastTalk < gap) return; lastTalk = now; speak(line); };

// ---------- kado penutup tempat yang belum terbuka ----------
export function giftCover(scene, c, s, need){
  const { U } = unit(scene);
  c.list.forEach(o => { o.__a = o.alpha; o.setAlpha(0.22); });
  const gift = scene.add.container(0, -s * 0.32);
  const g = scene.add.graphics(), lw = Math.max(2.5, s * 0.03);
  const bw = s * 0.62, bh = s * 0.46;
  g.fillStyle(L, 0.15); g.fillEllipse(0, bh * 0.62, bw * 1.1, s * 0.12);
  g.fillStyle(0xA879F0, 1); g.fillRoundedRect(-bw / 2, -bh / 2 + s * 0.06, bw, bh, s * 0.05);
  g.lineStyle(lw, L, 1); g.strokeRoundedRect(-bw / 2, -bh / 2 + s * 0.06, bw, bh, s * 0.05);
  g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.06, -bh / 2 + s * 0.06, s * 0.12, bh);
  g.lineStyle(lw * 0.8, L, 1); g.strokeRect(-s * 0.06, -bh / 2 + s * 0.06, s * 0.12, bh);
  g.fillStyle(0xffffff, 0.5); [[-0.2, 0.05], [0.18, 0.18], [-0.15, 0.22]].forEach(([x, y]) => g.fillCircle(x * s, y * s, s * 0.025));
  const lid = scene.add.container(0, -bh / 2 + s * 0.06);
  const lg = scene.add.graphics();
  lg.fillStyle(0xC59BFF, 1); lg.fillRoundedRect(-bw * 0.56, -s * 0.12, bw * 1.12, s * 0.13, s * 0.04);
  lg.lineStyle(lw, L, 1); lg.strokeRoundedRect(-bw * 0.56, -s * 0.12, bw * 1.12, s * 0.13, s * 0.04);
  lg.fillStyle(0xFFD23F, 1); lg.fillRect(-s * 0.065, -s * 0.12, s * 0.13, s * 0.13);
  // Pita kupu-kupu di atas tutup.
  lg.fillStyle(0xFFD23F, 1); lg.lineStyle(lw * 0.8, L, 1);
  for (const sd of [-1, 1]){ lg.fillEllipse(sd * s * 0.1, -s * 0.18, s * 0.17, s * 0.11); lg.strokeEllipse(sd * s * 0.1, -s * 0.18, s * 0.17, s * 0.11); }
  lg.fillCircle(0, -s * 0.17, s * 0.045); lg.strokeCircle(0, -s * 0.17, s * 0.045);
  lid.add(lg);
  // Label tanpa angka: lima bintang kecil. Kado berikutnya terisi satu bintang setiap kali anak mendapat bintang;
  // kado yang masih jauh menunggu dengan bintang kosong.
  const tag = scene.add.container(0, bh * 0.5 + s * 0.12);
  const tg = scene.add.graphics(); tg.fillStyle(0xffffff, 1); tg.fillRoundedRect(-s * 0.36, -s * 0.09, s * 0.72, s * 0.18, s * 0.09);
  tg.lineStyle(lw * 0.8, L, 1); tg.strokeRoundedRect(-s * 0.36, -s * 0.09, s * 0.72, s * 0.18, s * 0.09);
  tag.add(tg);
  const have = Phaser.Math.Clamp(data(scene.game).stars - (need - OPEN_EVERY), 0, OPEN_EVERY);
  for (let k = 0; k < OPEN_EVERY; k++){
    const st = scene.add.star(-s * 0.26 + k * s * 0.13, 0, 5, s * 0.025, s * 0.055, k < have ? COLOR.kuning : 0xE6E9F0).setStrokeStyle(lw * 0.45, k < have ? 0xE0A800 : 0xC9CFDA);
    tag.add(st);
    if (k < have) scene.tweens.add({ targets: st, scale: 1.25, duration: 500, yoyo: true, repeat: -1, delay: k * 120, repeatDelay: 1800 });
  }
  gift.add([g, lid, tag]);
  c.add(gift);
  gift.lid = lid; gift.need = need;
  // Kado berdenyut pelan dan sesekali melompat kecil, seolah ada sesuatu di dalamnya.
  gift.idle = scene.tweens.add({ targets: lid, y: lid.y - s * 0.03, duration: 380, yoyo: true, repeat: -1, repeatDelay: 2200, delay: Math.random() * 1500, ease: "Quad.easeOut" });
  c.gift = gift;
  return gift;
}

export function lockedTap(scene, c){
  const d = data(scene.game), gift = c.gift;
  if (!gift) return;
  sfx.boing();
  scene.tweens.add({ targets: gift, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => { gift.angle = 0; } });
  const left = Math.max(1, gift.need - d.stars);
  talk(scene, left === 1 ? "Kado ini terbuka dengan satu bintang lagi! Ayo main!" : `Kumpulkan ${left} bintang lagi untuk membuka kado ini!`);
}

// Tempat baru terbuka: kado bergetar, tutupnya melompat, kertas warna meledak, tempatnya muncul memantul.
export function unlockHouse(scene, c, m, done){
  const gift = c.gift, { U } = unit(scene), s = c.s;
  if (!gift){ done && done(); return; }
  if (gift.idle) gift.idle.stop();
  scene.tweens.chain({ targets: gift, tweens: [
    { angle: -12, duration: 90, onStart: () => sfx.tick() }, { angle: 12, duration: 90 }, { angle: -14, duration: 90, onStart: () => sfx.tick() },
    { angle: 14, duration: 90 }, { angle: 0, scaleX: 1.2, scaleY: 0.8, duration: 160, onStart: () => sfx.tick() },
    { scaleX: 0.9, scaleY: 1.15, duration: 120 }
  ], onComplete: () => {
    sfx.pop(); sfx.star();
    const wx = c.x, wy = c.y - s * 0.32;
    // Tutup kado terbang berputar ke atas.
    const lid = gift.lid, lx = wx, ly = wy + lid.y;
    gift.remove(lid); lid.setPosition(lx, ly).setDepth(60); scene.add.existing(lid);
    scene.tweens.add({ targets: lid, y: ly - s * 1.4, x: lx + (Math.random() < 0.5 ? -1 : 1) * s * 0.6, angle: 540, alpha: 0, duration: 900, ease: "Quad.easeOut", onComplete: () => lid.destroy() });
    const sb = sunburst(scene, wx, wy, s * 0.9, { depth: 9 });
    scene.tweens.add({ targets: sb, alpha: 0, delay: 1100, duration: 500, onComplete: () => sb.destroy() });
    burst(scene, wx, wy, U, COLOR.kuning, 16); burst(scene, wx, wy, U, COLOR.merahMuda, 10);
    popper(scene, wx - s * 0.3, wy, -70, { depth: 60, n: 12, quiet: true }); popper(scene, wx + s * 0.3, wy, -110, { depth: 60, n: 12, quiet: true, color: COLOR.biru });
    gift.destroy(); c.gift = null;
    c.list.forEach(o => { scene.tweens.add({ targets: o, alpha: o.__a === undefined ? 1 : o.__a, duration: 300 }); });
    c.setScale(0.4);
    scene.tweens.add({ targets: c, scale: 1, duration: 650, ease: "Elastic.easeOut", easeParams: [1.1, 0.5] });
    sfx.cheer();
    speak("Hore! Tempat baru terbuka: " + MISSION_INFO[m].name);
    scene.time.delayedCall(900, () => done && done());
  }});
}

// ---------- peti harta ----------
function chestArt(scene, S){
  const c = scene.add.container(0, 0), lw = Math.max(2.5, S * 0.06);
  const body = scene.add.graphics();
  body.fillStyle(0xB5703A, 1); body.fillRoundedRect(-S * 0.5, -S * 0.12, S, S * 0.55, S * 0.08);
  body.lineStyle(lw, L, 1); body.strokeRoundedRect(-S * 0.5, -S * 0.12, S, S * 0.55, S * 0.08);
  body.fillStyle(0xFFD23F, 1); body.fillRect(-S * 0.36, -S * 0.12, S * 0.12, S * 0.55); body.fillRect(S * 0.24, -S * 0.12, S * 0.12, S * 0.55);
  body.lineStyle(lw * 0.6, L, 1); body.strokeRect(-S * 0.36, -S * 0.12, S * 0.12, S * 0.55); body.strokeRect(S * 0.24, -S * 0.12, S * 0.12, S * 0.55);
  body.fillStyle(0xFFD23F, 1); body.fillRoundedRect(-S * 0.1, -S * 0.08, S * 0.2, S * 0.2, S * 0.04); body.strokeRoundedRect(-S * 0.1, -S * 0.08, S * 0.2, S * 0.2, S * 0.04);
  body.fillStyle(L, 1); body.fillCircle(0, S * 0.02, S * 0.035);
  // Tutup melengkung; titik putarnya di engsel belakang supaya bisa terbuka ke atas.
  const lid = scene.add.container(0, -S * 0.12), lg = scene.add.graphics();
  lg.fillStyle(0xD08A4C, 1); lg.slice(0, 0, S * 0.5, Math.PI, 0, false); lg.fillPath();
  lg.lineStyle(lw, L, 1); lg.beginPath(); lg.arc(0, 0, S * 0.5, Math.PI, 0, false); lg.closePath(); lg.strokePath();
  lg.fillStyle(0xFFD23F, 1); lg.fillRect(-S * 0.36, -S * 0.36, S * 0.12, S * 0.36); lg.fillRect(S * 0.24, -S * 0.36, S * 0.12, S * 0.36);
  lid.add(lg);
  c.add([body, lid]); c.lid = lid;
  return c;
}

export function chestButton(scene, x, y, size, getHero){
  const { U } = unit(scene);
  const c = scene.add.container(x, y).setDepth(70);
  const glow = scene.add.circle(0, 0, size * 0.62, 0xFFE27A, 0.9);
  const plate = scene.add.circle(0, 0, size * 0.5, 0xffffff).setStrokeStyle(U * 0.6, L);
  const art = chestArt(scene, size * 0.62); art.y = -size * 0.05;
  const prog = scene.add.graphics();
  const badge = scene.add.container(size * 0.38, -size * 0.36);
  const bd = scene.add.circle(0, 0, size * 0.2, COLOR.merah).setStrokeStyle(U * 0.45, L), bt = text(scene, 0, 0, "", size * 0.24);
  badge.add([bd, bt]);
  c.add([glow, plate, prog, art, badge]);
  c.setSize(size * 1.2, size * 1.2).setInteractive();
  let pulse = null, hopEv = null;
  c.refresh = () => {
    const d = data(scene.game), n = chestsReady(d);
    prog.clear();
    if (pulse){ pulse.stop(); pulse = null; } if (hopEv){ hopEv.remove(); hopEv = null; }
    glow.setVisible(n > 0); badge.setVisible(n > 0); bt.setText(String(n));
    if (n > 0){
      pulse = scene.tweens.add({ targets: glow, scale: { from: 0.85, to: 1.2 }, alpha: { from: 0.9, to: 0.3 }, duration: 700, yoyo: true, repeat: -1 });
      hopEv = scene.time.addEvent({ delay: 1500, loop: true, callback: () => {
        scene.tweens.chain({ targets: art, tweens: [{ y: art.y - size * 0.14, angle: -8, duration: 160, ease: "Quad.easeOut" }, { y: -size * 0.05, angle: 0, duration: 260, ease: "Bounce.easeOut" }] });
        scene.tweens.add({ targets: art.lid, angle: -18, duration: 140, yoyo: true });
        if (c.visible) burst(scene, c.x, c.y - size * 0.2, U, COLOR.kuning, 4);
      }});
      art.setAlpha(1);
    } else {
      // Busur kuning di sekeliling: berapa dekat menuju peti berikutnya.
      const k = chestProgress(d);
      prog.lineStyle(U * 1.1, 0xE8EBF2, 1); prog.beginPath(); prog.arc(0, 0, size * 0.5, 0, Math.PI * 2); prog.strokePath();
      if (k > 0){ prog.lineStyle(U * 1.1, COLOR.kuning, 1); prog.beginPath(); prog.arc(0, 0, size * 0.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); prog.strokePath(); }
      art.setAlpha(0.75);
    }
  };
  c.refresh();
  c.on("pointerdown", () => {
    const d = data(scene.game);
    if (scene.entering || scene.chestOpen) return;
    if (chestsReady(d) > 0) return openChest(scene, c, getHero);
    sfx.soft();
    scene.tweens.add({ targets: art, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => { art.angle = 0; } });
    const left = CHEST_EVERY - (d.stars % CHEST_EVERY);
    talk(scene, left === 1 ? "Satu bintang lagi, peti harta terbuka!" : `Peti harta! Kumpulkan ${left} bintang lagi.`);
  });
  return c;
}

// Membuka peti: peti besar di tengah, bergetar, tutup terbuka dengan cahaya, topi baru terbang ke kepala pahlawan.
export function openChest(scene, btn, getHero){
  const { W, H, U } = unit(scene), d = data(scene.game);
  scene.chestOpen = true;
  const layer = scene.add.container(0, 0).setDepth(110);
  const shade = scene.add.rectangle(0, 0, W, H, L, 0).setOrigin(0).setInteractive();
  scene.tweens.add({ targets: shade, fillAlpha: 0.55, duration: 300 });
  const S = Math.min(W, H) * 0.42, cx = W / 2, cy = H * 0.55;
  const chest = chestArt(scene, S); chest.setPosition(btn.x, btn.y).setScale(0.2);
  layer.add([shade, chest]);
  sfx.whoosh();
  scene.tweens.add({ targets: chest, x: cx, y: cy, scale: 1, duration: 520, ease: "Back.easeOut" });
  speak("Peti harta! Ketuk petinya!");
  let taps = 0, opened = false;
  const shake = () => {
    if (opened) return;
    taps++; sfx.tick();
    scene.tweens.killTweensOf(chest);
    chest.setPosition(cx, cy).setScale(1);
    scene.tweens.chain({ targets: chest, tweens: [
      { angle: -8, scaleX: 1.08, scaleY: 0.92, duration: 70 }, { angle: 8, duration: 70 }, { angle: 0, scaleX: 1, scaleY: 1, duration: 120, ease: "Back.easeOut" }
    ]});
    scene.tweens.add({ targets: chest.lid, angle: -12 - taps * 6, duration: 90, yoyo: true });
    burst(scene, cx, cy - S * 0.2, U, COLOR.kuning, 4 + taps * 2);
    if (taps >= 3) open();
  };
  // Anak mengetuk peti tiga kali (setiap ketukan getarannya makin kuat). Kalau tidak diketuk, terbuka sendiri.
  const hit = scene.add.zone(cx, cy, S * 1.4, S * 1.2).setInteractive(); layer.add(hit);
  hit.on("pointerdown", shake);
  const auto = scene.time.delayedCall(4500, () => { while (!opened && taps < 3) shake(); });
  const open = () => {
    opened = true; auto.remove();
    sfx.pop(); sfx.star(); sfx.cheer();
    const rays = sunburst(scene, cx, cy - S * 0.15, S * 1.1, { depth: 109 });
    scene.tweens.add({ targets: chest.lid, angle: -115, duration: 380, ease: "Back.easeOut" });
    confettiRain(scene, { every: 120, max: 26, depth: 115 });
    popper(scene, -U, H + U, -60, { depth: 115 }); popper(scene, W + U, H + U, -120, { depth: 115, quiet: true, color: COLOR.biru });
    d.chests = (d.chests || 0) + 1;
    const hi = hatFromChest(d.chests);
    const hero = getHero();
    if (hi !== null){
      setWorn(scene.game, hi);
      saveNow(scene.game);
      const hat = drawHat(scene, hi).setPosition(cx, cy - S * 0.1).setScale(0.1).setDepth(112);
      layer.add(hat);
      const tick = time => { if (hat.active && hat.anim) hat.anim(time / 1000); };
      scene.events.on("update", tick);
      scene.tweens.add({ targets: hat, y: cy - S * 0.75, scale: S / 110, angle: 360, duration: 800, ease: "Back.easeOut", delay: 200 });
      scene.time.delayedCall(700, () => speak("Hore! Kamu dapat " + HATS[hi].name + "!"));
      scene.time.delayedCall(2300, () => {
        layer.remove(hat); scene.add.existing(hat); hat.setDepth(120);
        scene.tweens.add({ targets: shade, fillAlpha: 0, duration: 400 });
        scene.tweens.add({ targets: chest, alpha: 0, scale: 0.6, duration: 400 });
        if (rays && rays.destroy) scene.tweens.add({ targets: rays, alpha: 0, duration: 300, onComplete: () => rays.destroy() });
        const tx = hero.x, ty = hero.y - hero.rigH * 1.02;
        scene.tweens.add({ targets: hat, x: tx, y: ty, scale: hero.base * 1.05, angle: 720, duration: 650, ease: "Quad.easeIn", onComplete: () => {
          scene.events.off("update", tick); hat.destroy();
          wearHat(scene, hero); sparkle(scene, hero, 10, true); sfx.ding();
          hero.react("happy");
          layer.destroy(); scene.chestOpen = false; btn.refresh(); scene.hatBtn && scene.hatBtn.refresh();
        }});
      });
    } else {
      // Semua topi sudah didapat: peti berisi hujan bintang kejutan.
      saveNow(scene.game);
      for (let k = 0; k < 14; k++) scene.time.delayedCall(k * 60, () => {
        const st = scene.add.star(cx, cy - S * 0.2, 5, U * 1.5, U * 3.4, Phaser.Utils.Array.GetRandom([COLOR.kuning, COLOR.oranye, COLOR.merahMuda])).setStrokeStyle(U * 0.4, L).setDepth(113);
        scene.tweens.add({ targets: st, x: cx + (Math.random() - 0.5) * W * 0.8, y: cy - S * (0.5 + Math.random()), angle: 360, alpha: 0, duration: 1100, ease: "Quad.easeOut", onComplete: () => st.destroy() });
      });
      speak("Wah, peti penuh bintang kejutan!");
      scene.time.delayedCall(2200, () => {
        scene.tweens.add({ targets: layer, alpha: 0, duration: 400, onComplete: () => { layer.destroy(); scene.chestOpen = false; btn.refresh(); if (rays && rays.destroy) rays.destroy(); } });
        hero.react("happy");
      });
    }
  };
}

// ---------- tombol ganti topi ----------
export function hatButton(scene, x, y, size, getHero){
  const { U } = unit(scene);
  const c = scene.add.container(x, y).setDepth(70);
  const plate = scene.add.circle(0, 0, size * 0.5, 0xFFF4E0).setStrokeStyle(U * 0.6, L);
  c.add(plate);
  let icon = null;
  c.refresh = () => {
    const d = data(scene.game), own = ownedHats(d);
    c.setVisible(own.length > 0);
    if (icon){ icon.destroy(); icon = null; }
    if (!own.length) return;
    const w = wornHat(scene.game), show = w >= 0 ? w : own[0];
    icon = hatIcon(scene, show, size * 0.62); icon.y = size * 0.2; icon.setAlpha(w >= 0 ? 1 : 0.4);
    c.add(icon);
  };
  c.refresh();
  c.setSize(size * 1.1, size * 1.1).setInteractive();
  c.on("pointerdown", () => {
    if (scene.entering || scene.chestOpen) return;
    const hero = getHero(), i = nextHat(scene.game);
    sfx.pop();
    burst(scene, hero.x, hero.y - hero.rigH, U, COLOR.kuning, 8);
    wearHat(scene, hero);
    if (hero.hat){ const t = hero.hat.scale; hero.hat.setScale(0.1); scene.tweens.add({ targets: hero.hat, scale: t, duration: 300, ease: "Back.easeOut" }); }
    hero.jump(hero.rigH * 0.15, { face: "happy", quiet: true });
    talk(scene, i >= 0 ? pick(["Pakai ", "Sekarang pakai "]) + HATS[i].name + "!" : "Tanpa topi!", 600);
    scene.tweens.add({ targets: c, scale: { from: 1.2, to: 1 }, duration: 260, ease: "Back.easeOut" });
    c.refresh();
  });
  return c;
}

// ---------- Awan Cemberut di langit kota ----------
export function bossInSky(scene, x, y, S){
  const { U } = unit(scene), d = data(scene.game);
  // Selalu tampil bos berikutnya dalam giliran: tidur sampai bintangnya cukup, lalu bangun dan berbuat ulah.
  const ready = bossReady(d), B = BOSSES[bossKind(d.boss || 0)];
  if (B.key === "robot") S *= 0.78; // robot lebih tinggi daripada awan
  const c = makeBoss(scene, bossKind(d.boss || 0), S).setPosition(x, y).setDepth(4);
  c.setMood(ready ? "grumpy" : "sleep").setTint(ready ? 0 : 0.45);
  c.setSize(S * 1.1, S * 0.95).setInteractive({ useHandCursor: true });
  const base = { x, y };
  scene.tweens.add({ targets: c, y: y - U * 1.5, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  if (ready){
    // Ulah kecil yang sesuai bosnya (gerimis, nyamuk kecil, uap dan baut) dan alis yang sesekali makin marah.
    scene.time.addEvent({ delay: B.key === "awan" ? 320 : 520, loop: true, callback: () => {
      const dx = c.x + (Math.random() - 0.5) * S * 0.7, dy = c.y + S * 0.25;
      if (B.key === "awan"){
        const dr = scene.add.ellipse(dx, dy, U * 1.1, U * 1.8, 0x5BC0F8).setDepth(3).setAlpha(0.85);
        scene.tweens.add({ targets: dr, y: dy + U * 14, alpha: 0, duration: 700, ease: "Quad.easeIn", onComplete: () => dr.destroy() });
      } else if (B.key === "nyamuk"){
        const m = fit(scene.add.image(c.x, c.y, "mosquito"), U * 4).setDepth(5);
        scene.tweens.add({ targets: m, x: dx + (Math.random() - 0.5) * S, y: dy - Math.random() * S * 0.6, alpha: 0, duration: 1100, ease: "Sine.easeOut", onComplete: () => m.destroy() });
      } else {
        const p = scene.add.circle(c.x + (Math.random() - 0.5) * S * 0.3, c.y - S * 0.45, U * 1.6, 0xffffff, 0.7).setDepth(3);
        scene.tweens.add({ targets: p, y: p.y - U * 10, scale: 2.2, alpha: 0, duration: 900, onComplete: () => p.destroy() });
      }
    }});
    scene.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (scene.bossArmed) return;
      c.setMood("angry");
      scene.tweens.add({ targets: c, x: { from: base.x - U, to: base.x + U }, duration: 60, yoyo: true, repeat: 4, onComplete: () => { c.x = base.x; } });
      scene.time.delayedCall(700, () => c.active && c.setMood("grumpy"));
    }});
    const bang = text(scene, x + S * 0.45, y - S * 0.32, "!", S * 0.3, "#FF5A5A").setDepth(5);
    scene.tweens.add({ targets: bang, scale: { from: 0.8, to: 1.2 }, duration: 380, yoyo: true, repeat: -1 });
    c.bang = bang;
  } else {
    // Belum waktunya: bos tidur (zzz). Di bawahnya bilah bintang tanpa angka yang terisi menuju kedatangannya.
    const prev = d.boss ? bossNeed({ boss: d.boss - 1 }) : 0, k = Phaser.Math.Clamp((d.stars - prev) / (bossNeed(d) - prev), 0, 1);
    c.progress = starBar(scene, x, y + S * 0.48, S * 0.62, S * 0.12, k).setDepth(5);
    scene.time.addEvent({ delay: 1400, loop: true, callback: () => {
      const z = text(scene, c.x + S * 0.3, c.y - S * 0.2, "z", S * 0.16, "#ffffff").setDepth(5);
      scene.tweens.add({ targets: z, x: z.x + S * 0.15, y: z.y - S * 0.3, alpha: 0, scale: 1.6, duration: 1300, onComplete: () => z.destroy() });
    }});
  }
  c.on("pointerdown", () => {
    if (scene.entering || scene.chestOpen) return;
    if (!ready){
      sfx.soft();
      scene.tweens.add({ targets: c.body, scaleX: 1.1, scaleY: 0.9, duration: 120, yoyo: true });
      c.setMood("sleep");
      if (c.progress) c.progress.poke();
      talk(scene, pick([`${B.name} masih tidur. Kumpulkan bintang untuk membangunkannya!`, `Sst, ${B.name} sedang tidur. Kalau bintangnya penuh, dia bangun!`]));
      return;
    }
    if (!scene.bossArmed){
      scene.bossArmed = true; sfx.thud();
      c.setMood("angry");
      scene.tweens.add({ targets: c, scale: { from: 1.15, to: 1 }, duration: 300, ease: "Back.easeOut" });
      speak(`${B.name} datang! Ketuk lagi untuk menolong Kota Jeruk!`);
      scene.time.delayedCall(6000, () => { scene.bossArmed = false; if (c.active) c.setMood("grumpy"); });
      return;
    }
    scene.entering = true; sfx.cheer();
    scene.time.delayedCall(250, () => scene.scene.isActive() && goToBoss(scene, c));
  });
  return c;
}

// Bilah bintang tanpa angka: kapsul putih yang terisi kuning, dengan bintang di ujungnya.
// k = 0..1. Ketuk (poke) membuat isinya berkilau dan bintangnya memantul.
export function starBar(scene, x, y, w, h, k){
  const c = scene.add.container(x, y), g = scene.add.graphics(), lw = Math.max(2, h * 0.16);
  g.fillStyle(0xffffff, 0.95); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const fill = scene.add.graphics();
  const fw = Math.max(h * 0.7, (w - h * 0.3) * k);
  fill.fillStyle(COLOR.kuning, 1); fill.fillRoundedRect(-w / 2 + h * 0.15, -h / 2 + h * 0.15, fw, h * 0.7, h * 0.35);
  fill.fillStyle(0xffffff, 0.55); fill.fillRoundedRect(-w / 2 + h * 0.3, -h / 2 + h * 0.22, Math.max(0, fw - h * 0.3), h * 0.18, h * 0.09);
  const line = scene.add.graphics(); line.lineStyle(lw, L, 1); line.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const st = fit(scene.add.image(w / 2, 0, "iconStar"), h * 1.7);
  c.add([g, fill, line, st]);
  scene.tweens.add({ targets: st, angle: { from: -10, to: 10 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  c.poke = () => {
    sfx.tick();
    scene.tweens.add({ targets: st, scale: st.scale * 1.4, duration: 140, yoyo: true, ease: "Back.easeOut" });
    const sh = scene.add.rectangle(-w / 2 + h * 0.15, 0, h * 0.5, h * 0.7, 0xffffff, 0.8);
    c.add(sh);
    scene.tweens.add({ targets: sh, x: -w / 2 + h * 0.15 + fw, alpha: 0, duration: 450, onComplete: () => sh.destroy() });
  };
  return c;
}

function goToBoss(scene, c){ goTo(scene, "bos", null, c.x, c.y); }
