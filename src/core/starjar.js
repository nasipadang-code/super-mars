// Toples bintang: pengganti angka bintang. Toples kaca yang terisi bintang menuju hadiah berikutnya
// (kado tempat bermain baru, peti harta, atau bos yang akan bangun). Di sebelahnya gambar hadiah itu.
// Anak tidak perlu bisa membaca angka: makin penuh toplesnya, makin dekat hadiahnya. Saat penuh, toples bersinar.
import { unit, fit, COLOR, burst } from "./ui.js";
import { PALETTE } from "./art.js";
import { sfx } from "./audio.js";
import { data } from "./progress.js";
import { MISSIONS } from "./save.js";
import { starsNeed, CHEST_EVERY, OPEN_EVERY, bossNeed } from "./adventure.js";
import { BOSSES, bossKind, makeBoss } from "./bosses.js";

const L = PALETTE.garis;

// Hadiah terdekat setelah n bintang: { kind: "house" | "chest" | "boss", from, to }.
export function nextGoal(d, n){
  const goals = [];
  const houses = MISSIONS.map((m, i) => starsNeed({ ...d, stars: 0 }, i)).filter(v => v > n);
  if (houses.length){ const to = Math.min(...houses); goals.push({ kind: "house", from: to - OPEN_EVERY, to }); }
  const ct = (Math.floor(n / CHEST_EVERY) + 1) * CHEST_EVERY;
  goals.push({ kind: "chest", from: ct - CHEST_EVERY, to: ct });
  const bn = bossNeed(d);
  if (bn > n) goals.push({ kind: "boss", from: d.boss ? bossNeed({ boss: d.boss - 1 }) : 0, to: bn });
  goals.sort((a, b) => a.to - b.to);
  return goals[0];
}

function goalIcon(scene, kind, s, d){
  const c = scene.add.container(0, 0), g = scene.add.graphics(), lw = Math.max(2, s * 0.07);
  c.add(g);
  if (kind === "house"){
    g.fillStyle(0xA879F0, 1); g.fillRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6, s * 0.08);
    g.lineStyle(lw, L, 1); g.strokeRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6, s * 0.08);
    g.fillStyle(0xC59BFF, 1); g.fillRoundedRect(-s * 0.46, -s * 0.34, s * 0.92, s * 0.18, s * 0.06); g.strokeRoundedRect(-s * 0.46, -s * 0.34, s * 0.92, s * 0.18, s * 0.06);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.08, -s * 0.34, s * 0.16, s * 0.74);
    for (const sd of [-1, 1]){ g.fillEllipse(sd * s * 0.13, -s * 0.42, s * 0.22, s * 0.14); g.strokeEllipse(sd * s * 0.13, -s * 0.42, s * 0.22, s * 0.14); }
  } else if (kind === "chest"){
    g.fillStyle(0xB5703A, 1); g.fillRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.5, s * 0.06);
    g.lineStyle(lw, L, 1); g.strokeRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.5, s * 0.06);
    g.fillStyle(0xD58A4A, 1); g.fillRoundedRect(-s * 0.44, -s * 0.38, s * 0.88, s * 0.28, { tl: s * 0.2, tr: s * 0.2, bl: 0, br: 0 });
    g.strokeRoundedRect(-s * 0.44, -s * 0.38, s * 0.88, s * 0.28, { tl: s * 0.2, tr: s * 0.2, bl: 0, br: 0 });
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.08, -s * 0.2, s * 0.16, s * 0.2); g.strokeRect(-s * 0.08, -s * 0.2, s * 0.16, s * 0.2);
  } else {
    const b = makeBoss(scene, bossKind(d.boss || 0), s * (BOSSES[bossKind(d.boss || 0)].key === "robot" ? 0.8 : 1));
    b.setMood("sleep").setTint(0.45); c.add(b);
  }
  return c;
}

export function starJar(scene, x, y, U, count){
  const c = scene.add.container(x, y), d = data(scene.game);
  const bg = scene.add.graphics();
  // Papan timbul 2.5D: bayangan jatuh, sisi tebal di bawah, muka putih, garis tepi navy.
  bg.fillStyle(0x2B2350, 0.16); bg.fillRoundedRect(-U * 1.4, -U * 4.6, U * 24, U * 12, U * 6);
  bg.fillStyle(0xD9DEEA, 1); bg.fillRoundedRect(-U * 2, -U * 4.8, U * 24, U * 12, U * 6);
  bg.lineStyle(U * 0.8, COLOR.garis, 1); bg.strokeRoundedRect(-U * 2, -U * 4.8, U * 24, U * 12, U * 6);
  bg.fillStyle(0xffffff, 1); bg.fillRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  bg.lineStyle(U * 0.8, COLOR.garis, 1); bg.strokeRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  const jw = U * 8, jh = U * 9.5, jx = U * 4, jy = U * 0.8; // toples: tengah jx, dasar jy + jh/2
  const glass = scene.add.graphics(), fill = scene.add.graphics(), front = scene.add.graphics();
  glass.fillStyle(0xE6F7FF, 0.95); glass.fillRoundedRect(jx - jw / 2, jy - jh / 2, jw, jh, U * 2);
  const glow = scene.add.circle(jx, jy, U * 7, 0xFFF4A0, 0).setBlendMode(Phaser.BlendModes.ADD);
  front.lineStyle(U * 0.6, L, 1); front.strokeRoundedRect(jx - jw / 2, jy - jh / 2, jw, jh, U * 2);
  front.fillStyle(0xffffff, 0.75); front.fillRoundedRect(jx - jw / 2 + U * 1, jy - jh / 2 + U * 1.5, U * 1.1, jh * 0.5, U * 0.5);
  front.fillStyle(COLOR.oranye, 1); front.fillRoundedRect(jx - jw * 0.42, jy - jh / 2 - U * 2, jw * 0.84, U * 2.4, U * 0.8);
  front.lineStyle(U * 0.5, L, 1); front.strokeRoundedRect(jx - jw * 0.42, jy - jh / 2 - U * 2, jw * 0.84, U * 2.4, U * 0.8);
  // Bintang kecil yang tampak menumpuk di dalam toples (muncul sesuai tinggi isinya).
  const minis = [];
  const spots = [[-0.25, 0.85], [0.2, 0.88], [0, 0.7], [-0.28, 0.55], [0.26, 0.58], [-0.05, 0.42], [0.22, 0.3], [-0.25, 0.25], [0.03, 0.13]];
  for (const [fx, fy] of spots){
    const m = scene.add.star(jx + fx * jw, jy + jh / 2 - fy * jh, 5, U * 0.6, U * 1.25, 0xFFF4A0).setStrokeStyle(U * 0.25, 0xE0A800);
    m.fy = fy; m.angle = Math.random() * 60; minis.push(m);
  }
  const goalBox = scene.add.container(U * 15.5, 0);
  c.add([bg, glow, glass, fill, ...minis, front, goalBox]);
  let n = count, k = 0, goal = null, shownK = 0;
  const paint = kk => {
    shownK = kk;
    const h = (jh - U * 1.2) * kk;
    fill.clear();
    if (h > 0.5){ fill.fillStyle(COLOR.kuning, 1); fill.fillRoundedRect(jx - jw / 2 + U * 0.6, jy + jh / 2 - U * 0.6 - h, jw - U * 1.2, h, Math.min(U * 1.4, h / 2)); }
    minis.forEach(m => m.setVisible(m.fy <= kk + 0.04 && kk > 0));
  };
  const setGoal = () => {
    goal = nextGoal(d, n);
    goalBox.removeAll(true);
    goalBox.add(goalIcon(scene, goal.kind, U * 9, d));
    k = Phaser.Math.Clamp((n - goal.from) / Math.max(1, goal.to - goal.from), 0, 1);
  };
  setGoal(); paint(k);
  scene.tweens.add({ targets: goalBox, angle: { from: -6, to: 6 }, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  c.icon = goalBox;
  // Satu bintang lagi masuk: isinya naik; kalau sampai penuh, toples bersinar dan hadiahnya melompat, lalu mulai lagi menuju hadiah berikutnya.
  c.set = v => {
    const old = goal;
    n = v;
    const kk = old ? Phaser.Math.Clamp((n - old.from) / Math.max(1, old.to - old.from), 0, 1) : 0;
    const o = { k: shownK };
    scene.tweens.add({ targets: o, k: kk, duration: 300, ease: "Back.easeOut", onUpdate: () => paint(o.k) });
    scene.tweens.add({ targets: [glass, front], scaleX: 1.06, duration: 90, yoyo: true });
    if (kk >= 1){
      sfx.ding();
      scene.tweens.add({ targets: glow, fillAlpha: { from: 0.9, to: 0 }, scale: { from: 0.6, to: 1.8 }, duration: 700 });
      scene.tweens.add({ targets: goalBox, y: -U * 3, scale: 1.3, duration: 220, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
      burst(scene, c.x + goalBox.x, c.y, U, COLOR.kuning, 8);
      scene.time.delayedCall(900, () => { if (!c.active) return; setGoal(); const o2 = { k: 1 }; scene.tweens.add({ targets: o2, k, duration: 500, onUpdate: () => paint(o2.k) }); });
    } else k = kk;
  };
  c.goal = () => goal;
  c.level = () => shownK;
  return c;
}
