// Gambar yang selesai "hidup": berputar, berenang, terbang, mengepak, melompat, berjalan, berlayar, berkilau atau bergoyang.
// pic = wadah gambar (titik 0,0 di pojok kiri atas kotak 200 x 200, skala k). done dipanggil setelah gerakan selesai
// dan gambar sudah kembali ke tempatnya.
import { unit, fit, COLOR } from "./ui.js";
import { sfx } from "./audio.js";

export function animateAlive(scene, pic, kind, opts = {}){
  const U = unit(scene).U, k = pic.scaleX, S = 200 * k;
  const x0 = pic.x, y0 = pic.y;
  // Pindahkan titik putar ke tengah gambar supaya berputar dan bergoyang dari tengah.
  pic.x += S / 2; pic.y += S / 2; pic.each(o => { o.x -= 100; o.y -= 100; });
  const cx = pic.x, cy = pic.y;
  const back = () => { if (!pic.active) return; scene.tweens.killTweensOf(pic); pic.each(o => { o.x += 100; o.y += 100; }); pic.setPosition(x0, y0).setAngle(0).setScale(k).setAlpha(1); };
  const end = ms => scene.time.delayedCall(ms, () => { back(); opts.done && opts.done(); });
  const bubbles = (x, y, n) => { for (let i = 0; i < n; i++) scene.time.delayedCall(i * 150, () => {
    const b = scene.add.circle(x + (Math.random() - 0.5) * U * 8, y, U * (1 + Math.random() * 1.5), 0xffffff, 0.8).setStrokeStyle(U * 0.4, 0x8ED8FF).setDepth(12);
    sfx.bubble();
    scene.tweens.add({ targets: b, y: y - U * 30, alpha: 0, duration: 1100, onComplete: () => b.destroy() });
  }); };
  const sparks = (x, y, n, spread = U * 8, up = false) => { for (let i = 0; i < n; i++) scene.time.delayedCall(i * 70, () => {
    const s = scene.add.star(x + (Math.random() - 0.5) * spread * 2, y + (Math.random() - 0.5) * spread, 5, U * 0.8, U * 2, [COLOR.kuning, COLOR.oranye, 0xFF8FB1, 0x8ED8FF][i % 4]).setDepth(12);
    scene.tweens.add({ targets: s, y: s.y + (up ? -U * 8 : U * 10), angle: 180, alpha: 0, scale: 1.5, duration: 700, onComplete: () => s.destroy() });
  }); };
  switch (kind){
    case "putar":
      scene.tweens.add({ targets: pic, angle: 360, duration: 1600, ease: "Cubic.easeInOut" });
      scene.tweens.add({ targets: pic, scale: k * 1.12, duration: 400, yoyo: true, repeat: 1 });
      return end(2000);
    case "renang":
      scene.tweens.add({ targets: pic, x: { from: cx, to: cx - S * 0.18 }, duration: 600, yoyo: true, repeat: 1, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, angle: { from: -8, to: 8 }, duration: 200, yoyo: true, repeat: 5, ease: "Sine.easeInOut" });
      bubbles(cx - S * 0.35, cy, 8);
      return end(2500);
    case "terbang":
      scene.tweens.chain({ targets: pic, tweens: [
        { y: cy + S * 0.04, scaleY: k * 0.92, duration: 180 },
        { y: cy - S * 0.35, scaleY: k * 1.05, duration: 700, ease: "Quad.easeOut" },
        { y: cy, scaleY: k, duration: 900, ease: "Bounce.easeOut" }
      ] });
      sparks(cx, cy + S * 0.4, 10);
      return end(2200);
    case "kepak":
      scene.tweens.add({ targets: pic, scaleX: { from: k, to: k * 0.55 }, duration: 160, yoyo: true, repeat: 6, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.18, duration: 900, yoyo: true, ease: "Sine.easeInOut" });
      return end(2400);
    case "lompat":
      scene.tweens.chain({ targets: pic, tweens: [0, 1, 2].flatMap(() => [
        { scaleX: k * 1.1, scaleY: k * 0.88, duration: 110 },
        { y: cy - S * 0.16, scaleX: k * 0.95, scaleY: k * 1.06, duration: 220, ease: "Quad.easeOut" },
        { y: cy, scaleX: k, scaleY: k, duration: 220, ease: "Quad.easeIn" }
      ]) });
      sfx.boing();
      return end(2100);
    case "jalan":
      scene.tweens.add({ targets: pic, x: cx + S * 0.2, duration: 500, yoyo: true, repeat: 1, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.02, duration: 80, yoyo: true, repeat: 11 });
      [0, 300, 600].forEach(t => scene.time.delayedCall(t, () => sfx.chug()));
      return end(2200);
    case "laut":
      scene.tweens.add({ targets: pic, angle: { from: -7, to: 7 }, duration: 450, yoyo: true, repeat: 3, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.04, duration: 450, yoyo: true, repeat: 3, ease: "Sine.easeInOut" });
      sfx.splash();
      return end(2200);
    case "kelip":
      scene.tweens.add({ targets: pic, scale: k * 1.08, duration: 300, yoyo: true, repeat: 2, ease: "Sine.easeInOut" });
      sparks(cx, cy, 16, S * 0.5, true);
      sfx.ding();
      return end(2100);
    default: // goyang
      scene.tweens.add({ targets: pic, angle: { from: -9, to: 9 }, duration: 240, yoyo: true, repeat: 4, ease: "Sine.easeInOut" });
      if (opts.oranges) for (let i = 0; i < 3; i++) scene.time.delayedCall(250 + i * 220, () => {
        const o = fit(scene.add.image(cx + (i - 1) * S * 0.2, cy - S * 0.15, "fruit_jeruk"), U * 8).setDepth(12);
        sfx.thud(0.5);
        scene.tweens.add({ targets: o, y: cy + S * 0.45, angle: 200, duration: 700, ease: "Bounce.easeOut", onComplete: () => scene.tweens.add({ targets: o, alpha: 0, duration: 600, delay: 500, onComplete: () => o.destroy() }) });
      });
      return end(2200);
  }
}
