// Efek kecil yang membuat seluruh game terasa ajaib saat disentuh. Dipasang sekali untuk semua layar (lihat main.js).
// Semua efek pendek dan jumlahnya dibatasi supaya tetap ringan di HP kelas menengah.
import { unit, fit, COLOR, burst, confetti } from "./ui.js";
import { sfx, musicFor } from "./audio.js";
import { isLite } from "./party.js";

const SPARK = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xffffff, 0xA879F0];

// Sentuhan di mana pun: riak cincin kecil dan percikan bintang. Jari yang digeser meninggalkan jejak kilau.
export function touchMagic(scene){
  if (scene.__magic) return;
  scene.__magic = true;
  scene.events.once("shutdown", () => { scene.__magic = false; });
  let alive = 0, lastX = 0, lastY = 0, lastT = 0, down = false;
  const spark = (x, y, size, life, spread) => {
    if (alive > 34) return;
    alive++;
    const col = SPARK[(Math.random() * SPARK.length) | 0];
    const s = scene.add.star(x, y, 4, size * 0.35, size, col).setDepth(950).setAngle(Math.random() * 90);
    const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.5);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - spread * 0.3, angle: s.angle + 120, scale: 0.1, alpha: 0,
      duration: life, ease: "Quad.easeOut", onComplete: () => { s.destroy(); alive--; } });
  };
  scene.input.on("pointerdown", p => {
    const { U } = unit(scene);
    down = true; lastX = p.x; lastY = p.y; lastT = scene.time.now;
    const r = scene.add.circle(p.x, p.y, U * 2.5, 0xffffff, 0).setStrokeStyle(U * 0.6, 0xffffff, 0.9).setDepth(950);
    scene.tweens.add({ targets: r, scale: 2.6, alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => r.destroy() });
    // Mode hemat: tanpa percikan, cukup cincin.
    if (!isLite()) for (let i = 0; i < 5; i++) spark(p.x, p.y, U * 1.3, 420 + Math.random() * 200, U * 7);
  });
  // Benda yang disentuh selalu "kenyal": gepeng sebentar lalu memantul kembali ke ukuran aslinya.
  // Dilewati bila benda itu sedang punya gerakan sendiri (supaya ukurannya tidak rusak) atau ditandai noSquish.
  scene.input.on("gameobjectdown", (p, o) => {
    if (!o || o.noSquish || o.type === "Zone" || o.setPose || !o.visible || scene.tweens.isTweening(o)) return;
    const sx = o.scaleX, sy = o.scaleY;
    if (!sx || !sy) return;
    scene.tweens.chain({ targets: o, tweens: [
      { scaleX: sx * 1.14, scaleY: sy * 0.86, duration: 70, ease: "Quad.easeOut" },
      { scaleX: sx * 0.94, scaleY: sy * 1.07, duration: 90, ease: "Quad.easeInOut" },
      { scaleX: sx, scaleY: sy, duration: 160, ease: "Back.easeOut" }
    ], onComplete: () => { if (o.active) o.setScale(sx, sy); } });
  });
  scene.input.on("pointermove", p => {
    if (!down || !p.isDown || scene.noTrail || isLite()) return;
    const { U } = unit(scene), now = scene.time.now;
    if (now - lastT < 40 || Math.hypot(p.x - lastX, p.y - lastY) < U * 2) return;
    lastX = p.x; lastY = p.y; lastT = now;
    spark(p.x, p.y, U * 1.1, 500, U * 3);
  });
  const up = () => { down = false; };
  scene.input.on("pointerup", up);
  scene.input.on("pointerupoutside", up);
}

// Kembang api kecil: cincin, bintang memancar, lalu kilau jatuh.
export function firework(scene, x, y, U, color){
  const col = color || SPARK[(Math.random() * 4) | 0];
  sfx.pop();
  const r = scene.add.circle(x, y, U * 2, col, 0).setStrokeStyle(U * 0.8, col, 1).setDepth(5);
  scene.tweens.add({ targets: r, scale: 5, alpha: 0, duration: 600, ease: "Cubic.easeOut", onComplete: () => r.destroy() });
  burst(scene, x, y, U, col, 10);
  for (let i = 0; i < 6; i++){
    const d = scene.add.circle(x + (Math.random() - 0.5) * U * 14, y + (Math.random() - 0.5) * U * 8, U * 0.7, col).setDepth(5);
    scene.tweens.add({ targets: d, y: d.y + U * 14, alpha: 0, duration: 900 + Math.random() * 400, delay: 200, ease: "Quad.easeIn", onComplete: () => d.destroy() });
  }
}

// Kejutan kecil sesekali: balon terbang naik dari bawah. Disentuh: meletus jadi bintang dan kertas warna.
export function surpriseBalloons(scene, opts = {}){
  const colors = ["oranye", "biru", "hijau", "merah", "kuning", "ungu"];
  const one = () => {
    const { W, H, U } = unit(scene);
    if (!scene.textures.exists("balloon_oranye")) return;
    const x = W * (0.1 + Math.random() * 0.8), h = U * (12 + Math.random() * 4);
    const b = fit(scene.add.image(x, H + h, "balloon_" + colors[(Math.random() * colors.length) | 0]), h).setDepth(opts.depth || 45).setInteractive({ useHandCursor: true });
    const dur = 9000 + Math.random() * 3000;
    scene.tweens.add({ targets: b, y: -h, duration: dur, onComplete: () => b.destroy() });
    scene.tweens.add({ targets: b, x: x + U * 6, angle: 6, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    b.once("pointerdown", () => {
      scene.tweens.killTweensOf(b);
      sfx.pop(); sfx.giggle();
      burst(scene, b.x, b.y, U, COLOR.kuning, 12);
      confetti(scene, U, 18);
      scene.tweens.add({ targets: b, scale: b.scale * 1.5, alpha: 0, duration: 120, onComplete: () => b.destroy() });
      opts.onPop && opts.onPop(b);
    });
  };
  return scene.time.addEvent({ delay: opts.every || 15000, startAt: opts.first ? (opts.every || 15000) - opts.first : 0, loop: true, callback: one });
}

// Memasang sentuhan ajaib di setiap layar setiap kali layar itu dibuat.
export function installJuice(game){
  const hook = s => s.events.on("create", () => { touchMagic(s); musicFor(s.scene.key); });
  game.scene.scenes.forEach(hook);
}
