// Bagian yang sama di semua misi baru: baris hitungan di atas, tombol pulang, bicara yang tidak berebut, dan akhir ronde.
import { unit, fit, COLOR, iconButton, burst, hudX, hudY, hudS } from "./ui.js";
import { speak, sfx } from "./audio.js";
import { finishRound } from "./progress.js";
import { goTo } from "./anim.js";
import { pulseLast } from "./cheer.js";

// Baris lingkaran di atas layar: satu lingkaran untuk setiap hal yang harus dikumpulkan.
// iconKey boleh berupa fungsi (i) => kunci tekstur, supaya tiap lingkaran bisa berbeda.
// Baki timbul di belakang lingkaran-lingkaran kemajuan, sejajar dengan tombol Rumah di grid bar atas: satu kelompok rapi.
export function hudTray(scene, n, slot, y){
  const { W, U } = unit(scene);
  const tw = n * slot + slot * 0.3, th = slot * 1.12, tx = W / 2 - tw / 2, ty = y - th / 2, rr = th / 2, dz = U * 1;
  const t = scene.add.graphics().setDepth(59);
  t.fillStyle(0x2B2350, 0.14); t.fillRoundedRect(tx + U * 0.6, ty + dz + U * 0.8, tw, th, rr);
  t.fillStyle(0xD9DEEA, 1); t.fillRoundedRect(tx, ty + dz, tw, th, rr);
  t.lineStyle(U * 0.6, COLOR.garis, 1); t.strokeRoundedRect(tx, ty + dz, tw, th, rr);
  t.fillStyle(0xffffff, 0.95); t.fillRoundedRect(tx, ty, tw, th, rr);
  t.lineStyle(U * 0.6, COLOR.garis, 1); t.strokeRoundedRect(tx, ty, tw, th, rr);
  return t;
}

export function progressDots(scene, n, iconKey, opts = {}){
  const { W, U } = unit(scene);
  const y = opts.y || hudY(U);
  const slot = Math.min(U * 10, (W - U * 40) / n);
  const x0 = W / 2 - (n - 1) * slot / 2;
  const slots = [];
  hudTray(scene, n, slot, y);
  for (let i = 0; i < n; i++){
    const b = scene.add.circle(x0 + i * slot, y, slot * 0.4, 0xEEF2F8, 1).setStrokeStyle(U * 0.45, COLOR.garis).setDepth(60);
    const key = typeof iconKey === "function" ? iconKey(i) : iconKey;
    const m = fit(scene.add.image(b.x, b.y, key), slot * 0.62).setAlpha(0.3).setDepth(61);
    slots.push({ b, m, bs: b.scale, ms: m.scale });
  }
  return {
    slots,
    fill(i, tex){
      const s = slots[i]; if (!s || s.full) return;
      s.full = true;
      if (s.pulsing){ s.pulsing.stop(); s.pulsing = null; s.b.setScale(s.bs); s.m.setScale(s.ms); }
      if (tex) s.m.setTexture(tex);
      s.m.setAlpha(1); s.b.setFillStyle(COLOR.kuning, 1);
      // Nada "benar" berlapis yang naik setiap kali satu lagi terkumpul; musik ikut naik satu lapis.
      sfx.good(slots.filter(o => o.full).length);
      scene.tweens.add({ targets: [s.b, s.m], scale: "*=1.3", duration: 140, yoyo: true });
      scene.time.delayedCall(150, () => burst(scene, s.b.x, s.b.y, U, COLOR.oranye, 6));
      const empty = slots.filter(o => !o.full);
      if (empty.length === 1 && slots.length > 2) scene.time.delayedCall(400, () => pulseLast(scene, empty[0]));
      if (!empty.length) scene.events.emit("allDone");
    },
    pos(i){ const s = slots[Math.min(i, slots.length - 1)]; return { x: s.b.x, y: s.b.y }; }
  };
}

// Tombol pulang di misi: kembali ke peta level permainan itu.
export function homeButton(scene, onLeave){
  const U = unit(scene).U;
  return iconButton(scene, hudX(U), hudY(U), hudS(U), "iconHome", COLOR.kuning, onLeave).setDepth(70);
}

// Bicara yang tidak menumpuk: kalimat yang sama jenisnya paling cepat sekali tiap `gap` milidetik.
export function talker(scene, gap = 4500){
  let last = -1e9;
  return (line, opts = {}) => {
    const now = scene.time.now;
    if (!opts.force && now - last < gap) return false;
    last = now; speak(line, { interrupt: opts.interrupt !== false ? true : false, lang: opts.lang });
    return true;
  };
}

// Mengakhiri ronde: simpan bintang dan tingkat, lalu pindah ke layar perayaan.
export function endRound(scene, mission, stars, result, info = {}, delay = 1600){
  const r = finishRound(scene.game, mission, stars, result);
  if (r.newDecor) scene.game.registry.set("newDecor", true);
  scene.time.delayedCall(delay, () => goTo(scene, "celebrate", { mission, stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, newStickers: r.newStickers, ...info }));
  return r;
}

// Petunjuk bila anak diam 5 detik (aturan GDD). fn dipanggil setiap kali anak diam selama itu.
export function idleHint(scene, fn, ms = 5000){
  let lastAct = scene.time.now;
  scene.input.on("pointerdown", () => { lastAct = scene.time.now; });
  const ev = scene.time.addEvent({ delay: 500, loop: true, callback: () => {
    if (scene.time.now - lastAct >= ms){ lastAct = scene.time.now; fn(); }
  }});
  return { poke(){ lastAct = scene.time.now; }, stop(){ ev.remove(); } };
}
