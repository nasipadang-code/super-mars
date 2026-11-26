import { unit, sky, fit, text, COLOR, onResize } from "../core/ui.js";
import { unlock, setPrefs, startMusic, speak, sfx } from "../core/audio.js";
import { data } from "../core/progress.js";

export class Title extends Phaser.Scene {
  constructor(){ super("title"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    fit(this.add.image(W - U * 16, U * 16, "sun"), U * 26);
    for (let i = 0; i < 3; i++){
      const c = fit(this.add.image(W * (0.15 + i * 0.32), H * (0.12 + (i % 2) * 0.1), "cloud"), U * 12).setAlpha(0.95);
      this.tweens.add({ targets: c, x: c.x + U * 12, duration: 5000 + i * 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.25, H * 1.02, W * 0.9, H * 0.42); g.fillEllipse(W * 0.8, H * 1.04, W * 0.9, H * 0.38);
    g.fillStyle(COLOR.hijauTua, 1); g.fillEllipse(W * 0.5, H * 1.1, W * 1.3, H * 0.3);

    const marsH = landscape ? H * 0.48 : H * 0.34;
    const mars = fit(this.add.image(W * (landscape ? 0.3 : 0.5), H * (landscape ? 0.6 : 0.58), "mars"), marsH);
    this.tweens.add({ targets: mars, y: mars.y - U * 3, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    const tx = landscape ? W * 0.66 : W * 0.5, ty = landscape ? H * 0.32 : H * 0.18;
    const t1 = text(this, tx, ty, "SUPER", U * 13, "#FFD23F");
    const t2 = text(this, tx, ty + U * 13, "MARS", U * 16, "#FF8A1F");
    this.tweens.add({ targets: [t1, t2], angle: { from: -3, to: 3 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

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
      this.tweens.killTweensOf(mars);
      mars.setTexture("marsHappy");
      speak("Ayo, Super Mars! Kita ke Kota Jeruk!");
      this.tweens.add({ targets: mars, y: mars.y - U * 14, duration: 300, yoyo: true });
      this.time.delayedCall(700, () => {
        this.cameras.main.fadeOut(300, 255, 255, 255);
        this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("city"));
      });
    });
    onResize(this, () => { if (!going) this.scene.restart(); });
  }
}
