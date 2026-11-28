// Mode berdua orang tua dan anak: Super L (anak) lawan Mars (Ayah, Ibu, atau kakak) bergiliran di layar yang sama.
// Dipakai Tiru Gerakan dan Kartu Ingat. Tidak ada yang kalah: tiap pemain mengumpulkan tumpukan bintang tanpa angka,
// dan di akhir keduanya dirayakan.
import { fit, text, COLOR, burst } from "./ui.js";
import { sfx, speak } from "./audio.js";
import { params } from "./testbot.js";

export const DUO_GAMES = ["tiru", "kartu"];
export const DUO_NAMES = ["Super L", "Mars"];

export function duoOn(game){
  if (params.has("duo")) return params.get("duo") !== "0";
  return !!game.registry.get("duo");
}
export function isDuo(scene, mission){ return DUO_GAMES.includes(mission) && duoOn(scene.game); }
export function setDuo(game, on){ game.registry.set("duo", !!on); }

// Tombol "Berdua": dua kepala (Super L dan Mars) di kapsul. Menyala kuning saat mode berdua aktif.
export function duoButton(scene, x, y, size, onChange){
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const w = size * 1.7, h = size;
  const kid = fit(scene.add.image(-w * 0.2, -h * 0.02, "kidHeadHappy"), h * 0.72);
  const mars = fit(scene.add.image(w * 0.2, h * 0.02, "marsHeadHappy"), h * 0.66);
  const plus = scene.add.star(0, h * 0.28, 5, h * 0.07, h * 0.15, 0xFFD23F).setStrokeStyle(Math.max(1.5, h * 0.03), COLOR.garis);
  const tick = scene.add.container(w * 0.46, -h * 0.4);
  const tg = scene.add.graphics();
  tg.fillStyle(0x7ED36B, 1); tg.fillCircle(0, 0, h * 0.2); tg.lineStyle(Math.max(2, h * 0.05), COLOR.garis, 1); tg.strokeCircle(0, 0, h * 0.2);
  tg.lineStyle(Math.max(2, h * 0.06), 0xffffff, 1); tg.beginPath(); tg.moveTo(-h * 0.09, 0); tg.lineTo(-h * 0.02, h * 0.07); tg.lineTo(h * 0.1, -h * 0.07); tg.strokePath();
  tick.add(tg);
  c.add([g, kid, mars, plus, tick]);
  const paint = on => {
    g.clear();
    g.fillStyle(COLOR.garis, 0.22); g.fillRoundedRect(-w / 2, -h / 2 + h * 0.07, w, h, h / 2);
    g.fillStyle(on ? COLOR.kuning : 0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(Math.max(3, h * 0.06), COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(0xffffff, 0.4); g.fillEllipse(-w * 0.2, -h * 0.28, w * 0.4, h * 0.14);
    tick.setVisible(on);
    kid.setAlpha(on ? 1 : 0.85); mars.setAlpha(on ? 1 : 0.85);
  };
  let on = duoOn(scene.game);
  paint(on);
  c.setSize(w * 1.1, h * 1.2).setInteractive({ useHandCursor: true });
  // Kedua kepala bergantian mengangguk, mengajak main bersama.
  scene.tweens.add({ targets: kid, angle: { from: -10, to: 10 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  scene.tweens.add({ targets: mars, angle: { from: 10, to: -10 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 300 });
  c.on("pointerdown", () => {
    on = !on; setDuo(scene.game, on); paint(on);
    scene.tweens.add({ targets: c, scale: { from: 0.85, to: 1 }, duration: 260, ease: "Back.easeOut" });
    if (on){ sfx.star(); burst(scene, x, y, h * 0.12, COLOR.kuning, 10); speak("Main berdua! Super L lawan Mars. Ajak Ayah atau Ibu jadi Mars!", { interrupt: true }); }
    else { sfx.pop(); speak("Main sendiri.", { interrupt: true }); }
    onChange && onChange(on);
  });
  c.isOn = () => on;
  return c;
}

// Penanda giliran: lingkaran cahaya di kaki pemain dan panah yang memantul di atas kepalanya.
export function turnMarker(scene, U){
  const glow = scene.add.ellipse(0, 0, U * 20, U * 5, 0xFFF4A0, 0.75).setDepth(9).setVisible(false);
  const arrow = scene.add.container(0, 0).setDepth(45).setVisible(false);
  const g = scene.add.graphics();
  g.fillStyle(COLOR.kuning, 1); g.lineStyle(Math.max(2, U * 0.5), COLOR.garis, 1);
  const pts = [{ x: -U * 2.6, y: -U * 2 }, { x: U * 2.6, y: -U * 2 }, { x: 0, y: U * 2 }];
  g.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y); g.strokeTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y);
  arrow.add(g);
  scene.tweens.add({ targets: glow, alpha: { from: 0.45, to: 0.85 }, duration: 500, yoyo: true, repeat: -1 });
  const bob = { v: 0 };
  scene.tweens.add({ targets: bob, v: 1, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  let who = null, top = 0;
  scene.events.on("update", () => {
    if (!who || !who.active) return;
    glow.setPosition(who.x, who.homeY !== undefined ? who.homeY : who.y);
    arrow.setPosition(who.x, top - bob.v * U * 2);
  });
  return {
    to(c, w = c.rigH * 1.1){
      who = c; top = (c.homeY !== undefined ? c.homeY : c.y) - c.rigH * 1.18;
      glow.setVisible(true).setSize(w, w * 0.25); glow.width = w; glow.height = w * 0.25;
      arrow.setVisible(true).setScale(0.2);
      scene.tweens.add({ targets: arrow, scale: 1, duration: 300, ease: "Back.easeOut" });
      sfx.tap();
    },
    hide(){ who = null; glow.setVisible(false); arrow.setVisible(false); }
  };
}

// Tumpukan bintang tanpa angka untuk satu pemain: bintang terbang masuk dan menumpuk jadi menara kecil.
export function starPile(scene, x, y, U, label, color = "#FFD23F", dir = 1){
  const c = scene.add.container(x, y).setDepth(40);
  const base = scene.add.graphics();
  base.fillStyle(0xffffff, 0.85); base.fillRoundedRect(-U * 6, -U * 1.2, U * 12, U * 2.6, U * 1.3);
  base.lineStyle(U * 0.4, COLOR.garis, 1); base.strokeRoundedRect(-U * 6, -U * 1.2, U * 12, U * 2.6, U * 1.3);
  const tag = text(scene, 0, U * 3.6, label, U * 3.2, color);
  c.add([base, tag]);
  c.count = 0;
  const stars = [];
  c.add1 = (fx, fy) => {
    const k = c.count++;
    // Menara: 3 bintang per baris, bergeser sedikit supaya tampak ditumpuk tangan.
    const row = Math.floor(k / 3), col = k % 3;
    const tx = (col - 1) * U * 3.2 + (row % 2 ? dir * U * 1.2 : 0), ty = -U * 2.6 - row * U * 2.6;
    const s = scene.add.star(fx - c.x, fy - c.y, 5, U * 0.9, U * 1.9, 0xFFD23F).setStrokeStyle(U * 0.35, 0xE0A800);
    c.add(s); stars.push(s);
    scene.tweens.add({ targets: s, x: tx, y: ty, angle: 360, duration: 520, ease: "Cubic.easeOut", onComplete: () => {
      sfx.pop(); burst(scene, c.x + tx, c.y + ty, U * 0.6, COLOR.kuning, 4);
      scene.tweens.add({ targets: c, scaleY: 0.9, duration: 70, yoyo: true });
    } });
    return s;
  };
  c.cheer = () => stars.forEach((s, i) => scene.tweens.add({ targets: s, scale: 1.5, duration: 140, yoyo: true, delay: i * 50 }));
  return c;
}

// Kalimat akhir yang merayakan keduanya, tanpa kata kalah.
export function duoEndLine(a, b){
  if (a === b) return "Sama banyak! Super L dan Mars sama-sama hebat!";
  return `${a > b ? "Super L" : "Mars"} dapat paling banyak bintang! ${a > b ? "Mars" : "Super L"} juga hebat! Tos dulu!`;
}
