// Semangat bersama di semua misi: papan "Level N" di awal, Super L yang muncul dari pojok untuk bersorak,
// dan rentetan berhasil (combo) yang makin meriah. Misi cukup memanggil popNumber seperti biasa:
// popNumber mengirim tanda "good" dan modul ini yang menanggapinya.
import { unit, text, COLOR, burst } from "./ui.js";
import { sfx } from "./audio.js";
import { rig, ring } from "./anim.js";
import { firework } from "./juice.js";
import { modeOf, timed } from "./progress.js";

const STAR_COLORS = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xA879F0];

// Papan "Level N" yang meluncur masuk, memantul, lalu terbang ke atas.
export function levelBanner(scene, L){
  const { W, H, U } = unit(scene);
  const y = H * 0.34, w = U * 46, h = U * 15;
  const c = scene.add.container(W / 2, y).setDepth(900).setScale(0.1).setAngle(-12);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.15); g.fillRoundedRect(-w / 2 + U, -h / 2 + U * 1.4, w, h, h / 2);
  g.fillStyle(COLOR.oranye, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.fillStyle(0xFFB347, 1); g.fillRoundedRect(-w / 2 + U * 2, -h / 2 + U * 1.2, w - U * 4, h * 0.32, h * 0.16);
  g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const t = text(scene, 0, 0, "Level " + L, U * 9);
  const stars = [];
  for (let i = 0; i < 5; i++){
    const a = -Math.PI * (0.15 + 0.7 * i / 4);
    const s = scene.add.star(Math.cos(a) * w * 0.62, Math.sin(a) * h * 1.15, 5, U * 1.3, U * 3, STAR_COLORS[i]).setStrokeStyle(U * 0.4, COLOR.garis).setScale(0);
    stars.push(s);
  }
  c.add([g, t, ...stars]);
  sfx.swoosh();
  scene.tweens.add({ targets: c, scale: 1, angle: 0, duration: 520, ease: "Back.easeOut" });
  stars.forEach((s, i) => scene.tweens.add({ targets: s, scale: 1, angle: 144, duration: 300, delay: 300 + i * 70, ease: "Back.easeOut",
    onStart: () => i === 2 && sfx.star() }));
  scene.tweens.add({ targets: t, scaleX: 1.08, scaleY: 0.94, duration: 260, yoyo: true, repeat: 2, delay: 520, ease: "Sine.easeInOut" });
  scene.tweens.add({ targets: c, y: -h * 2, scale: 0.6, angle: 8, duration: 420, delay: 1900, ease: "Back.easeIn", onComplete: () => c.destroy() });
  return c;
}

// Super L di pojok kanan bawah: biasanya bersembunyi, lalu meloncat keluar untuk bersorak.
export function sidekick(scene){
  const { W, H, U } = unit(scene);
  const h = U * 24, x = W - U * 11, hideY = H + h * 1.05, showY = H - U * 0.5;
  const kid = rig(scene, "kid", x, hideY, h, "idle").setDepth(880);
  kid.fidget = false;
  let busy = false;
  kid.cheer = (big = false) => {
    if (busy || !kid.active) return false;
    busy = true;
    kid.setFace("happy"); kid.wag = 2.6;
    scene.tweens.add({ targets: kid, y: showY, duration: 240, ease: "Back.easeOut", onComplete: () => {
      sfx.giggle();
      kid.jump(h * (big ? 0.35 : 0.22), { face: "happy", quiet: true, back: false, done: () => {
        if (big) kid.jump(h * 0.25, { face: "happy", quiet: true, back: false, done: () => kid.poseFor("cheer", 900) });
        else kid.poseFor(Math.random() < 0.5 ? "cheer" : "wave", 900);
      }});
      for (let i = 0; i < (big ? 7 : 4); i++){
        const s = scene.add.star(kid.x, kid.y - h * 0.9, 5, U * 1, U * 2.4, STAR_COLORS[i % 5]).setDepth(881);
        const a = -Math.PI * (0.15 + 0.7 * Math.random());
        scene.tweens.add({ targets: s, x: s.x + Math.cos(a) * U * 14, y: s.y + Math.sin(a) * U * 12, angle: 200, alpha: 0, scale: 0.4,
          duration: 700, ease: "Quad.easeOut", onComplete: () => s.destroy() });
      }
    }});
    scene.time.delayedCall(big ? 1900 : 1300, () => {
      if (!kid.active) return;
      scene.tweens.add({ targets: kid, y: hideY, duration: 300, ease: "Back.easeIn", onComplete: () => {
        kid.wag = 1; kid.setFace(kid.restFace); busy = false;
      }});
    });
    return true;
  };
  // Salah sedikit: Super L mengintip dari pojok, tersandung lucu, lalu sembunyi lagi. Tidak menghukum, hanya lucu.
  kid.oops = () => {
    if (busy || !kid.active) return false;
    busy = true;
    scene.tweens.add({ targets: kid, y: showY, duration: 220, ease: "Back.easeOut", onComplete: () => {
      kid.react("oops");
      scene.time.delayedCall(1150, () => {
        if (!kid.active) return;
        scene.tweens.add({ targets: kid, y: hideY, duration: 280, ease: "Back.easeIn", onComplete: () => { kid.setFace(kid.restFace); busy = false; } });
      });
    }});
    return true;
  };
  return kid;
}

// Super L yang sudah ada di layar: cukup melompat gembira dengan bintang.
function hostCheer(scene, k){
  const U = unit(scene).U;
  return { cheer(big){
    if (!k.active || k.jumping) return false;
    if (!k.visible) return false;
    k.jump(k.rigH * (big ? 0.3 : 0.2), { face: "happy", quiet: true, back: false, done: () => {
      if (k.poseFor) k.poseFor("cheer", big ? 1200 : 800);
      k.scene && k.scene.time.delayedCall(big ? 1250 : 850, () => { if (k.active && !k.jumping && k.face === "happy") k.setFace(k.restFace); });
    }});
    for (let i = 0; i < (big ? 7 : 4); i++){
      const s = scene.add.star(k.x, k.y - k.rigH, 5, U, U * 2.4, STAR_COLORS[i % 5]).setDepth(881);
      const a = -Math.PI * (0.1 + 0.8 * Math.random());
      scene.tweens.add({ targets: s, x: s.x + Math.cos(a) * U * 14, y: s.y + Math.sin(a) * U * 12, angle: 200, alpha: 0, scale: 0.4,
        duration: 700, ease: "Quad.easeOut", onComplete: () => s.destroy() });
    }
    return true;
  }, oops(){
    if (!k.active || !k.visible || k.jumping) return false;
    return k.react("oops");
  }};
}

// Dipasang di setiap misi setelah misi itu selesai dibuat.
export function missionFlair(scene){
  if (scene.noFlair) return;
  const { U } = unit(scene);
  if (scene.level) scene.time.delayedCall(250, () => levelBanner(scene, scene.level));
  const jagoan = modeOf(scene.game) === "jagoan";
  if (jagoan && timed(scene.scene.key)) stopwatch(scene);
  // Misi yang sudah punya Super L sendiri (Balon) memakai tokoh itu, supaya tidak ada dua Super L.
  const kid = scene.kid && scene.kid.jump ? hostCheer(scene, scene.kid) : sidekick(scene);
  let combo = 0, last = -1e9, total = 0;
  const cam = scene.cameras.main;
  const onGood = (x, y) => {
    const now = scene.time.now;
    combo = now - last < 3200 ? combo + 1 : 1;
    last = now; total++;
    // Dorongan kecil di kamera: layar ikut "berdetak" senang.
    if (!cam.shakeEffect.isRunning) cam.zoomTo(1.018, 70, "Quad.easeOut", true, (c, p) => { if (p === 1) cam.zoomTo(1, 200, "Back.easeOut", true); });
    if (combo >= 2){
      ring(scene, x, y, U, STAR_COLORS[combo % 5], 4 + combo);
      if (combo >= 3) firework(scene, x, y - U * 6, U, STAR_COLORS[combo % 5]);
    }
    if (total === 1 || combo === 3 || combo === 5) kid.cheer(combo >= 5);
    if (combo >= 3) comboText(scene, x, y, combo, jagoan);
  };
  // Misi memberi tanda "miss" saat anak salah: Super L ikut tersandung lucu, paling sering sekali tiap 2,5 detik.
  let lastMiss = -1e9;
  const onMiss = () => {
    if (scene.time.now - lastMiss < 2500) return;
    lastMiss = scene.time.now; combo = 0;
    kid.oops && kid.oops();
  };
  // Hal terakhir dikumpulkan: Super L bersorak besar.
  const onAll = () => scene.time.delayedCall(200, () => kid.cheer(true));
  scene.events.on("good", onGood); scene.events.on("miss", onMiss); scene.events.on("allDone", onAll);
  // Pendengar dilepas saat layar ditutup. Tanpa ini, setiap kali level diulang pendengar lama (dengan kamera lama yang
  // sudah dibuang) ikut terpanggil dan bisa membuat permainan macet.
  scene.events.once("shutdown", () => { scene.events.off("good", onGood); scene.events.off("miss", onMiss); scene.events.off("allDone", onAll); });
}

// Tulisan "Combo xN!" yang meletup dan bergoyang; di mode Jagoan lebih besar dan berbunyi.
function comboText(scene, x, y, n, big){
  const { W, U } = unit(scene);
  const t = text(scene, Phaser.Math.Clamp(x, U * 22, W - U * 22), Math.max(U * 24, y - U * 16), `Combo x${n}!`, U * (big ? 8 : 6), "#FFD23F").setDepth(46).setScale(0.2).setAngle(-10);
  if (big) sfx.ding();
  scene.tweens.chain({ targets: t, tweens: [
    { scale: 1.25, angle: 6, duration: 160, ease: "Back.easeOut" },
    { scale: 1, angle: 0, duration: 140 },
    { y: t.y - U * 10, alpha: 0, delay: 500, duration: 450, ease: "Quad.easeIn", onComplete: () => t.destroy() }
  ]});
}

// Stopwatch mode Jagoan di pojok kanan atas: jarum berputar dan angka detik berjalan.
function stopwatch(scene){
  const { W, U } = unit(scene), t0 = Date.now();
  const c = scene.add.container(W - U * 13, U * 9).setDepth(75);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 1); g.fillRoundedRect(-U * 11, -U * 5, U * 22, U * 10, U * 5);
  g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-U * 11, -U * 5, U * 22, U * 10, U * 5);
  g.fillStyle(COLOR.oranye, 1); g.fillCircle(-U * 6, 0, U * 3.6); g.strokeCircle(-U * 6, 0, U * 3.6); g.fillRect(-U * 6.8, -U * 5.4, U * 1.6, U * 1.4);
  const hand = scene.add.rectangle(-U * 6, 0, U * 0.6, U * 2.8, COLOR.garis).setOrigin(0.5, 1);
  const tx = scene.add.text(U * 3, 0, "0", { fontFamily: '"Fredoka", "Arial Rounded MT Bold", Arial, sans-serif', fontSize: Math.round(U * 5) + "px", fontStyle: "bold", color: "#2B2350" }).setOrigin(0.5);
  c.add([g, hand, tx]);
  scene.time.addEvent({ delay: 200, loop: true, callback: () => {
    const sec = Math.floor((Date.now() - t0) / 1000);
    hand.angle = (Date.now() - t0) / 1000 * 360 / 4;
    if (tx.text !== String(sec)){ tx.setText(String(sec)); if (sec % 10 === 0 && sec) scene.tweens.add({ targets: c, scale: 1.15, duration: 120, yoyo: true }); }
  }});
  return c;
}

// Lingkaran terakhir yang masih kosong ikut berdenyut, supaya anak tahu tinggal satu lagi.
export function pulseLast(scene, slot){
  if (!slot || slot.pulsing) return;
  slot.pulsing = scene.tweens.add({ targets: [slot.b, slot.m], scale: "*=1.18", duration: 380, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  burst(scene, slot.b.x, slot.b.y, unit(scene).U, COLOR.kuning, 5);
}

// Benda diam ikut hidup: sesekali satu benda (buah, kotak, mainan) melompat kecil atau bergoyang sendiri.
// getItems mengembalikan daftar objek; benda yang sedang dipakai (sedang ber-tween) dilewati.
export function lively(scene, getItems, opts = {}){
  const { U } = unit(scene);
  return scene.time.addEvent({ delay: opts.every || 1300, loop: true, callback: () => {
    if (scene.done || Math.random() < 0.25) return;
    const list = getItems().filter(o => o && o.active && o.visible && !o.__hop && !scene.tweens.isTweening(o));
    if (!list.length) return;
    hop(scene, list[(Math.random() * list.length) | 0], (opts.height || 3) * U);
  }});
}

export function hop(scene, o, h){
  o.__hop = true;
  const y0 = o.y, sx = o.scaleX, sy = o.scaleY;
  const end = () => { o.__hop = false; };
  if (Math.random() < 0.65){
    scene.tweens.chain({ targets: o, tweens: [
      { scaleX: sx * 1.14, scaleY: sy * 0.86, duration: 90, ease: "Quad.easeOut" },
      { y: y0 - h, scaleX: sx * 0.92, scaleY: sy * 1.1, duration: 200, ease: "Quad.easeOut" },
      { y: y0, scaleX: sx, scaleY: sy, duration: 180, ease: "Quad.easeIn" },
      { scaleX: sx * 1.1, scaleY: sy * 0.9, duration: 70 },
      { scaleX: sx, scaleY: sy, duration: 170, ease: "Back.easeOut", onComplete: end }
    ]});
  } else {
    const a0 = o.angle;
    scene.tweens.add({ targets: o, angle: { from: a0 - 9, to: a0 + 9 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => { o.setAngle(a0); end(); } });
  }
}
