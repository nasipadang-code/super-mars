// Pengingat istirahat yang lembut. Setelah sekitar 25 menit bermain, Super L menguap dan mengajak minum air
// atau meregangkan badan bersama. Tidak ada hukuman, tidak ada hitungan hari, dan tidak ada yang terkunci:
// tombol "Sudah!" selalu ada, dan setelah itu hitungan waktunya mulai lagi dari nol.
// Orang tua bisa mematikannya di Pengaturan (settings.rest).
import { unit, fit, COLOR, burst, text } from "./ui.js";
import { sfx, speak, hush, pick } from "./audio.js";
import { data } from "./progress.js";
import { rig, sparkle } from "./anim.js";

const L = 0x2B2350;
export const REST_MINUTES = 25;

export const playMinutes = game => (Date.now() - (game.registry.get("sessionStart") || Date.now())) / 60000;
export function restDue(game){
  const d = data(game);
  return !!d && d.settings.rest !== false && playMinutes(game) >= REST_MINUTES && !game.registry.get("restOpen");
}

export function restBreak(scene, onDone){
  const { W, H, U, landscape } = unit(scene), game = scene.game;
  game.registry.set("restOpen", true);
  scene.events.once("shutdown", () => game.registry.set("restOpen", false));
  scene.resting = true;
  hush();
  const layer = scene.add.container(0, 0).setDepth(130);
  const shade = scene.add.rectangle(0, 0, W, H, 0x2E3A6E, 0).setOrigin(0).setInteractive();
  scene.tweens.add({ targets: shade, fillAlpha: 0.72, duration: 600 });
  layer.add(shade);
  // Langit malam kecil: bulan sabit dan bintang berkelip pelan, supaya suasananya tenang.
  const moon = scene.add.container(W * 0.86, H * 0.16);
  const mg = scene.add.graphics();
  mg.fillStyle(0xFFF4C2, 1); mg.fillCircle(0, 0, U * 7); mg.fillStyle(0x2E3A6E, 1); mg.fillCircle(U * 3.2, -U * 2, U * 6);
  moon.add(mg); layer.add(moon); moon.setAlpha(0);
  scene.tweens.add({ targets: moon, alpha: 1, duration: 900 });
  for (let i = 0; i < 9; i++){
    const st = scene.add.star(W * (0.05 + Math.random() * 0.9), H * (0.05 + Math.random() * 0.3), 5, U * 0.5, U * 1.1, 0xFFF4C2).setAlpha(0);
    layer.add(st);
    scene.tweens.add({ targets: st, alpha: { from: 0.2, to: 1 }, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 800 });
  }

  const hh = Math.min(H * (landscape ? 0.5 : 0.36), W * (landscape ? 0.3 : 0.5));
  const kx = landscape ? W * 0.32 : W * 0.5, ky = landscape ? H * 0.86 : H * 0.6;
  const pad = scene.add.ellipse(kx, ky + U, hh * 0.7, U * 5, 0xFFD23F, 0.35);
  const kid = rig(scene, "kid", kx, ky, hh);
  layer.add([pad, kid]);
  kid.setScale(kid.base * 0.2);
  scene.tweens.add({ targets: kid, scale: kid.base, duration: 500, ease: "Back.easeOut" });

  const bubble = (line, ms = 1600) => {
    const t = text(scene, kx, ky - hh * 1.12, line, U * 6, "#ffffff").setScale(0.3);
    layer.add(t);
    scene.tweens.add({ targets: t, scale: 1, duration: 260, ease: "Back.easeOut" });
    scene.tweens.add({ targets: t, alpha: 0, y: t.y - U * 4, delay: ms, duration: 400, onComplete: () => t.destroy() });
  };
  // Menguap: tangan meregang ke atas, mulut terbuka lebar, badan memanjang pelan.
  const yawn = () => {
    kid.calm = 0.5; kid.setFace("yawn"); kid.poseFor("cheer", 1500); sfx.yawn();
    scene.tweens.add({ targets: kid, scaleY: kid.base * 1.08, scaleX: kid.base * 0.95, duration: 700, yoyo: true, ease: "Sine.easeInOut" });
    bubble("Huaaam...");
    scene.time.delayedCall(1500, () => { if (kid.active){ kid.setFace("idle"); kid.calm = 1; } });
  };
  scene.time.delayedCall(550, yawn);
  scene.time.delayedCall(900, () => speak("Huaaam... Kita sudah lama bermain. Yuk istirahat sebentar! Minum air, lalu meregangkan badan bersama Super L."));

  // Pilihan bergambar: segelas air dan peregangan. Keduanya boleh, urutannya bebas.
  const cs = Math.min(U * 24, landscape ? H * 0.28 : W * 0.3);
  const cards = [];
  const card = (x, y, draw, act) => {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-cs / 2, -cs / 2, cs, cs, cs * 0.2);
    g.lineStyle(U * 0.8, L, 1); g.strokeRoundedRect(-cs / 2, -cs / 2, cs, cs, cs * 0.2);
    c.add(g); draw(c, cs);
    const tick = scene.add.circle(cs * 0.4, -cs * 0.4, cs * 0.14, COLOR.hijau).setStrokeStyle(U * 0.5, L).setVisible(false);
    const tk = fit(scene.add.image(cs * 0.4, -cs * 0.4, "iconCheck"), cs * 0.16).setVisible(false);
    c.add([tick, tk]); c.done = () => { tick.setVisible(true); tk.setVisible(true); };
    c.setSize(cs, cs).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => { if (busy) return; scene.tweens.add({ targets: c, scale: { from: 1.15, to: 1 }, duration: 220, ease: "Back.easeOut" }); act(c); });
    c.setScale(0); scene.tweens.add({ targets: c, scale: 1, duration: 360, delay: 1300 + cards.length * 150, ease: "Back.easeOut" });
    scene.tweens.add({ targets: c, angle: { from: -3, to: 3 }, duration: 1200, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 1700 });
    layer.add(c); cards.push(c);
    return c;
  };
  const drawGlass = (c, s) => {
    const g = scene.add.graphics();
    g.fillStyle(0xE6F7FF, 1); g.fillRoundedRect(-s * 0.2, -s * 0.3, s * 0.4, s * 0.6, s * 0.06);
    g.fillStyle(0x5BC0F8, 1); g.fillRoundedRect(-s * 0.17, -s * 0.08, s * 0.34, s * 0.35, s * 0.05);
    g.lineStyle(Math.max(2, s * 0.03), L, 1); g.strokeRoundedRect(-s * 0.2, -s * 0.3, s * 0.4, s * 0.6, s * 0.06);
    g.lineStyle(s * 0.04, 0xFF5A5A, 1); g.lineBetween(s * 0.05, s * 0.1, s * 0.16, -s * 0.42);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(-s * 0.08, s * 0.05, s * 0.03); g.fillCircle(s * 0.02, s * 0.14, s * 0.02);
    c.add(g);
  };
  const drawStretch = (c, s) => {
    const g = scene.add.graphics(), lw = s * 0.07;
    g.lineStyle(lw, 0x2F7BEA, 1);
    g.lineBetween(-s * 0.08, -s * 0.02, -s * 0.24, -s * 0.36); g.lineBetween(s * 0.08, -s * 0.02, s * 0.24, -s * 0.36);
    g.lineBetween(-s * 0.06, s * 0.2, -s * 0.16, s * 0.38); g.lineBetween(s * 0.06, s * 0.2, s * 0.16, s * 0.38);
    g.fillStyle(0x2F7BEA, 1); g.fillRoundedRect(-s * 0.11, -s * 0.06, s * 0.22, s * 0.3, s * 0.06);
    g.lineStyle(Math.max(2, s * 0.025), 0xffffff, 0.9);
    for (const sd of [-1, 1]){ g.beginPath(); g.arc(sd * s * 0.3, -s * 0.28, s * 0.08, sd > 0 ? -1.2 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 1.2, false); g.strokePath(); }
    c.add(g);
    c.add(fit(scene.add.image(0, -s * 0.16, "kidHeadHappy"), s * 0.3));
  };
  const cx = landscape ? W * 0.68 : W * 0.5, cy = landscape ? H * 0.42 : H * 0.8;
  const gap = cs * 1.2;
  let busy = false, did = 0;

  // Minum: segelas air terbang ke tangan Super L, dimiringkan ke mulut, airnya surut sambil berbunyi glek-glek.
  const water = card(cx - gap / 2, cy, drawGlass, c => {
    busy = true; speak(pick(["Ambil air minum, yuk!", "Minum air dulu, yuk!"]));
    const gl = scene.add.container(c.x, c.y); drawGlass(gl, cs * 0.55); layer.add(gl);
    const mx = kx + hh * 0.12, my = ky - hh * 0.72;
    scene.tweens.add({ targets: gl, x: mx, y: my, duration: 600, ease: "Cubic.easeOut", onComplete: () => {
      kid.poseFor("point", 1800); kid.setFace("happy");
      scene.tweens.add({ targets: gl, angle: -55, duration: 400 });
      [0, 450, 900].forEach(t => scene.time.delayedCall(400 + t, () => { sfx.bubble(); bubble(pick(["Glek!", "Glek, glek!"]), 350); }));
      scene.time.delayedCall(1700, () => {
        scene.tweens.add({ targets: gl, alpha: 0, y: gl.y - U * 6, duration: 400, onComplete: () => gl.destroy() });
        kid.jump(hh * 0.12, { face: "happy", quiet: true }); sfx.chirp(); speak("Segar!"); sparkle(scene, kid, 6, true);
        c.done(); did++; busy = false; pulseDone();
      });
    } });
  });

  // Peregangan: Super L memimpin, anak menirukan. Tangan ke atas, ke kiri, ke kanan, jongkok, lompat kecil.
  const stretch = card(cx + gap / 2, cy, drawStretch, c => {
    busy = true;
    const steps = [
      ["Tangan ke atas!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid, scaleY: kid.base * 1.08, duration: 500, yoyo: true }); }],
      ["Miring ke kiri!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid.extra, lean: -14, duration: 500, yoyo: true, hold: 300 }); scene.tweens.add({ targets: kid, angle: -10, duration: 500, yoyo: true, hold: 300 }); }],
      ["Miring ke kanan!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid.extra, lean: 14, duration: 500, yoyo: true, hold: 300 }); scene.tweens.add({ targets: kid, angle: 10, duration: 500, yoyo: true, hold: 300 }); }],
      ["Jongkok!", () => { kid.poseFor("ready", 1300); scene.tweens.add({ targets: kid, scaleY: kid.base * 0.82, y: ky, duration: 450, yoyo: true, hold: 350 }); }],
      ["Lompat kecil!", () => { kid.jump(hh * 0.2, { face: "happy" }); }]
    ];
    steps.forEach(([line, act], i) => scene.time.delayedCall(i * 1600, () => { if (!kid.active) return; sfx.count(i + 1); speak(line); bubble(line, 1100); act(); }));
    scene.time.delayedCall(steps.length * 1600 + 300, () => {
      if (!kid.active) return;
      kid.angle = 0; kid.setScale(kid.base);
      sfx.cheer(); speak("Hebat! Badan jadi segar!"); sparkle(scene, kid, 8, true);
      c.done(); did++; busy = false; pulseDone();
    });
  });

  // Tombol Sudah: selalu ada. Setelah anak minum atau meregang, tombolnya berdenyut mengajak.
  const okY = landscape ? H * 0.8 : H * 0.92, okX = landscape ? cx : W * 0.5;
  const ok = scene.add.container(okX, landscape ? okY : Math.min(okY, cy + cs * 0.5 + U * 12));
  const bw = U * 34, bh = U * 13;
  const og = scene.add.graphics();
  og.fillStyle(COLOR.hijau, 1); og.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  og.lineStyle(U * 0.8, L, 1); og.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  ok.add([og, fit(scene.add.image(-bw * 0.3, 0, "iconCheck"), bh * 0.6), text(scene, bw * 0.1, 0, "Sudah!", bh * 0.48, "#ffffff")]);
  ok.setSize(bw, bh).setInteractive({ useHandCursor: true });
  ok.setScale(0); scene.tweens.add({ targets: ok, scale: 1, duration: 360, delay: 1800, ease: "Back.easeOut" });
  layer.add(ok);
  if (!landscape){ water.y = cy - U * 4; stretch.y = cy - U * 4; }
  let pulse = null;
  const pulseDone = () => { if (!pulse) pulse = scene.tweens.add({ targets: ok, scale: 1.1, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" }); };
  let closing = false;
  const finish = () => {
    if (closing || busy) return; closing = true;
    // Hitungan mulai lagi dari nol: pengingat berikutnya baru muncul setelah 25 menit bermain lagi.
    game.registry.set("sessionStart", Date.now());
    game.registry.set("restOpen", false);
    sfx.cheer(); speak(did ? "Hore! Segar lagi! Ayo main!" : "Oke! Ayo main lagi!");
    kid.jump(hh * 0.18, { face: "happy" }); burst(scene, kx, ky - hh * 0.5, U, COLOR.kuning, 10);
    scene.time.delayedCall(700, () => {
      scene.tweens.add({ targets: layer, alpha: 0, duration: 400, onComplete: () => { layer.destroy(); scene.resting = false; if (onDone) onDone(); } });
    });
  };
  ok.on("pointerdown", finish);
  scene.restUi = { water, stretch, ok, finish, kid };
  return layer;
}
