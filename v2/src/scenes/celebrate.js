// Layar perayaan setelah satu ronde: pujian yang spesifik, bintang terbang ke penghitung, lalu main lagi atau pulang.
import { unit, sky, fit, text, COLOR, iconButton, confetti, starCounter, onResize } from "../core/ui.js";
import { sfx, speak, angka, pick } from "../core/audio.js";
import { data } from "../core/progress.js";

export class Celebrate extends Phaser.Scene {
  constructor(){ super("celebrate"); }
  init(info){ this.info = info || { mission: "nyamuk", stars: 1, changed: 0, count: 0 }; }

  create(){
    // Objek scene dipakai ulang oleh Phaser, jadi semua keadaan direset di sini.
    this.leaving = false;
    const { W, H, U, landscape } = unit(this);
    const info = this.info, d = data(this.game);
    this.cameras.main.fadeIn(250, 255, 255, 255);
    sky(this, 0xFFE7B0, 0xFFF8EC);
    // Sinar matahari berputar di belakang Mars.
    const rays = this.add.graphics({ x: W * (landscape ? 0.3 : 0.5), y: H * (landscape ? 0.62 : 0.66) });
    for (let i = 0; i < 12; i++){
      const a = i * Math.PI / 6;
      rays.fillStyle(i % 2 ? 0xFFD23F : 0xFFE58A, 0.55);
      rays.fillTriangle(0, 0, Math.cos(a - 0.2) * W, Math.sin(a - 0.2) * W, Math.cos(a + 0.2) * W, Math.sin(a + 0.2) * W);
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 20000, repeat: -1 });

    const mh = landscape ? H * 0.5 : H * 0.32;
    const mars = fit(this.add.image(rays.x, rays.y, "marsHappy"), mh);
    this.tweens.add({ targets: mars, y: mars.y - U * 7, duration: 380, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
    const kid = fit(this.add.image(rays.x - mh * 0.55, rays.y + mh * 0.08, "kid"), mh * 0.75);
    this.tweens.add({ targets: kid, y: kid.y - U * 5, duration: 380, yoyo: true, repeat: -1, ease: "Quad.easeOut", delay: 190 });

    confetti(this, U, 70);
    sfx.cheer();

    // Kalimat pujian sesuai apa yang baru dilakukan anak.
    let line;
    if (info.mission === "nyamuk"){
      line = info.gaveUp ? "Kamu sudah berani mencoba! Nanti kita tepuk lagi, ya."
        : `Hebat! Kamu menepuk ${angka(info.count)} nyamuk! Mars bisa tidur siang sekarang.`;
    } else {
      line = info.assisted ? "Kita jatuhkan bersama-sama! Kerja sama yang hebat!"
        : `Wah! ${angka(info.count)} kotak jatuh semua! Lemparanmu kuat sekali!`;
    }
    if (info.changed === 1) line += " Kamu makin jago! Nanti lebih seru lagi.";
    this.time.delayedCall(500, () => speak(line));

    const cx = landscape ? W * 0.7 : W * 0.5, cy = landscape ? H * 0.3 : H * 0.17;
    text(this, cx, cy - U * 12, pick(["Hebat!", "Hore!", "Keren!"]), U * 12, "#FF8A1F");

    // Bintang ronde ini muncul satu per satu, lalu terbang ke penghitung.
    const before = d.stars - info.stars;
    const counter = starCounter(this, U * 6, U * 9, U, before);
    let shown = before;
    for (let i = 0; i < 3; i++){
      const sx = cx + (i - 1) * U * 17;
      const empty = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setTint(0xD8D8D8).setAlpha(0.6);
      if (i >= info.stars) continue;
      const st = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setScale(0.01);
      const full = empty.scale;
      this.time.delayedCall(700 + i * 450, () => {
        sfx.star();
        this.tweens.add({ targets: st, scale: full, angle: 360, duration: 380, ease: "Back.easeOut" });
      });
      this.time.delayedCall(2300 + i * 250, () => {
        const fly = fit(this.add.image(st.x, st.y, "iconStar"), U * 10);
        this.tweens.add({ targets: fly, x: counter.x + U * 4, y: counter.y, scale: fly.scale * 0.6, duration: 500, ease: "Cubic.easeIn",
          onComplete: () => { fly.destroy(); sfx.tap(); shown++; counter.set(shown); } });
      });
    }

    // Tombol: main lagi (besar) dan pulang ke kota.
    this.time.delayedCall(2600, () => {
      const by = landscape ? H * 0.72 : H * 0.36;
      const again = iconButton(this, cx - U * 13, by, U * 20, "iconReplay", COLOR.hijau, () => this.go(info.mission));
      const home = iconButton(this, cx + U * 13, by, U * 16, "iconHome", COLOR.kuning, () => this.go("city"));
      [again, home].forEach((b, i) => { b.setScale(0.01); this.tweens.add({ targets: b, scale: 1, duration: 300, delay: i * 120, ease: "Back.easeOut" }); });
      this.tweens.add({ targets: again, scale: 1.08, duration: 600, yoyo: true, repeat: -1, delay: 500, ease: "Sine.easeInOut" });
    });

    onResize(this, () => this.go("city"));
  }

  go(key){
    if (this.leaving) return; this.leaving = true;
    this.cameras.main.fadeOut(220, 255, 255, 255);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(key));
  }
}
