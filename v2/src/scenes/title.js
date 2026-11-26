import { unit, sky, fit, text, COLOR, onResize } from "../core/ui.js";
import { unlock, setPrefs, startMusic, speak, sfx } from "../core/audio.js";
import { data } from "../core/progress.js";
import { rig, goTo, wipeIn, breathe, sway, drifting, bird, grass } from "../core/anim.js";

export class Title extends Phaser.Scene {
  constructor(){ super("title"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    wipeIn(this);
    const sun = fit(this.add.image(W - U * 16, U * 16, "sun"), U * 26);
    breathe(this, sun, 0.05, 1400); sway(this, sun, 6, 2600);
    const clouds = [];
    for (let i = 0; i < 3; i++){
      const c = fit(this.add.image(W * (0.12 + i * 0.33), H * (0.12 + (i % 2) * 0.1), "cloud"), U * (10 + i % 2 * 4)).setAlpha(0.8 + (i % 2) * 0.15);
      c.speed = 1.5 + (i % 2) * 1.5; clouds.push(c);
    }
    drifting(this, clouds, U);
    this.time.delayedCall(1200, () => bird(this, U, U * 22));
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.25, H * 1.02, W * 0.9, H * 0.42); g.fillEllipse(W * 0.8, H * 1.04, W * 0.9, H * 0.38);
    g.fillStyle(COLOR.hijauTua, 1); g.fillEllipse(W * 0.5, H * 1.1, W * 1.3, H * 0.3);
    for (let i = 0; i < 6; i++) grass(this, W * (0.06 + i * 0.18), H * (0.93 + (i % 2) * 0.03), U, 0x3E8F3A);

    const marsH = landscape ? H * 0.48 : H * 0.34;
    const mars = rig(this, "mars", W * (landscape ? 0.3 : 0.5), H * (landscape ? 0.6 : 0.58) + marsH / 2, marsH);
    // Mars menyambut: sesekali melompat kecil atau menoleh.
    const greet = this.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (Math.random() < 0.5) mars.jump(marsH * 0.12, { face: "happy", quiet: true }); else mars.lookAt(Math.random() * W);
    }});

    const tx = landscape ? W * 0.66 : W * 0.5, ty = landscape ? H * 0.32 : H * 0.18;
    // Judul: setiap huruf melompat bergantian seperti gelombang.
    const word = (str, y, size, color, d0) => {
      const letters = [...str].map(ch => text(this, 0, y, ch, size, color));
      const gap = -size * 0.1, total = letters.reduce((a, l) => a + l.width, 0) + gap * (letters.length - 1);
      let x = tx - total / 2;
      letters.forEach((l, i) => {
        l.x = x + l.width / 2; x += l.width + gap;
        l.setAngle(-4);
        this.tweens.add({ targets: l, y: y - size * 0.16, angle: 4, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: d0 + i * 110 });
      });
    };
    word("SUPER", ty, U * 13, "#FFD23F", 0);
    word("MARS", ty + U * 14, U * 16, "#FF8A1F", 300);

    // Tombol main besar. Ketuk di mana saja juga mulai (balita belum tentu tepat sasaran).
    const py = landscape ? H * 0.72 : H * 0.86, px = landscape ? W * 0.66 : W * 0.5, r = U * 13;
    const btn = this.add.container(px, py);
    const bg = this.add.graphics();
    bg.fillStyle(COLOR.garis, 0.25); bg.fillCircle(0, U, r); bg.fillStyle(COLOR.oranye, 1); bg.fillCircle(0, 0, r);
    bg.lineStyle(U, COLOR.garis, 1); bg.strokeCircle(0, 0, r);
    btn.add([bg, fit(this.add.image(U, 0, "iconPlay"), r * 1.1)]);
    this.tweens.add({ targets: btn, scale: 1.12, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    let going = false;
    this.input.once("pointerup", () => {
      if (going) return; going = true;
      unlock(); setPrefs(data(this.game).settings); startMusic(); sfx.meow();
      greet.remove();
      speak("Ayo, Super Mars! Kita ke Kota Jeruk!");
      mars.jumping = false; this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.y = mars.homeY;
      mars.jump(marsH * 0.3, { face: "happy", back: false });
      this.time.delayedCall(800, () => goTo(this, "city"));
    });
    onResize(this, () => { if (!going) this.scene.restart(); });
  }
}
