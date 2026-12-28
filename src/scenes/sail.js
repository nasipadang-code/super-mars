// Adegan berlayar Kapal Super antardunia. Perjalanan pertama paling lama 4 detik, berikutnya sekitar 2 detik.
// Ketuk di mana saja untuk langsung tiba (catatan Rendi: semua perjalanan bisa dilewati).
import { unit, sky, fit, COLOR, burst } from "../core/ui.js";
import { sfx, speak } from "../core/audio.js";
import { rig, wipeIn, goTo } from "../core/anim.js";
import { data, saveNow } from "../core/progress.js";
import { isKidHero } from "../core/hero.js";
import { isLite } from "../core/party.js";
import { loadBeachThen, beachBroken } from "../core/beachart.js";

export class Sail extends Phaser.Scene {
  constructor(){ super("sail"); }
  create(info){
    const { W, H, U } = unit(this);
    this.to = info && info.to === 1 ? 1 : 2;
    this.arrived = false;
    sky(this, this.to === 2 ? 0x7FD8F0 : 0x9FE0FF, 0xFFF4D6);
    if (loadBeachThen(this, "beach", info)) return;
    // Gambar pantai gagal dimuat: tidak berlayar, kembali ke Kota Jeruk.
    if (beachBroken(this.game)){ this.game.registry.set("world", 1); this.scene.start("city"); return; }
    wipeIn(this);
    const d = data(this.game);
    const dur = (d.trips || 0) === 0 ? 4000 : 1800;

    // Laut: tiga lapis ombak yang bergerak dengan kecepatan berbeda.
    const seaY = H * 0.62;
    const g = this.add.graphics();
    g.fillStyle(0x2FA8E0, 1); g.fillRect(0, seaY, W, H - seaY);
    g.fillStyle(0x5CC8F0, 1); g.fillRect(0, seaY, W, U * 4);
    const layers = [0.55, 0.45, 0.35].map((a, k) => {
      const w = this.add.graphics().setDepth(5 + k * 10);
      w.fillStyle(0xffffff, a);
      for (let x = -W; x < W * 2; x += U * 10) w.fillEllipse(x, seaY + U * (3 + k * 9), U * 8, U * 1.8);
      if (!isLite()) this.tweens.add({ targets: w, x: -U * 10 * (k + 1), duration: 900 - k * 150, repeat: -1 });
      return w;
    });
    // Pulau tujuan muncul di kanan: pantai berpasir dengan kelapa, atau kota dengan rumah-rumah jeruk.
    const isle = this.add.container(W + U * 20, seaY + U * 2).setDepth(4);
    const ig = this.add.graphics();
    ig.fillStyle(this.to === 2 ? 0xF6DFA6 : 0x7CCB6A, 1); ig.fillEllipse(0, 0, U * 40, U * 10);
    isle.add(ig);
    isle.add(fit(this.add.image(-U * 6, -U * 2, this.to === 2 ? "palm" : "tree"), U * 18).setOrigin(0.5, 1));
    isle.add(fit(this.add.image(U * 8, -U * 2, this.to === 2 ? "castle" : "tree"), U * 10).setOrigin(0.5, 1));
    this.tweens.add({ targets: isle, x: W * 0.8, duration: dur, ease: "Sine.easeOut" });

    // Kapal dengan Mars dan Super L di geladak, berayun di atas ombak.
    const bs = Math.min(W * 0.42, H * 0.45);
    const boat = this.add.container(-bs, seaY + bs * 0.08).setDepth(12);
    const heroKid = isKidHero(this);
    // Mars dan Super L berdiri di geladak, di depan layar (kaki di atas lambung), kiri dan kanan tiang.
    const deck = -bs * 0.26;
    const mars = rig(this, "mars", -bs * 0.26, deck, bs * (heroKid ? 0.34 : 0.42), "happy");
    const kid = rig(this, "kid", bs * 0.26, deck, bs * (heroKid ? 0.42 : 0.34), "happy");
    boat.add([fit(this.add.image(0, 0, "boatAwake"), bs).setOrigin(0.5, 0.85), mars, kid]);
    this.tweens.add({ targets: boat, angle: { from: -4, to: 4 }, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: boat, x: W * 0.42, duration: dur, ease: "Sine.easeInOut" });
    this.time.addEvent({ delay: 500, loop: true, callback: () => { if (!this.arrived) burst(this, boat.x - bs * 0.45, seaY + U * 2, U, 0xffffff, 4); } });
    // Satu camar menemani di langit.
    const gl = fit(this.add.image(-U * 10, H * 0.25, "gull"), U * 8).setDepth(3);
    this.tweens.add({ targets: gl, x: W + U * 10, duration: dur * 1.3 });
    this.tweens.add({ targets: gl, scaleY: gl.scale * 0.75, duration: 260, yoyo: true, repeat: -1 });

    sfx.splash();
    speak(this.to === 2 ? "Berlayar ke Pantai Ceria!" : "Pulang ke Kota Jeruk!");
    this.endT = this.time.delayedCall(dur, () => this.arrive(boat, mars, kid));
    // Lewati baru aktif setelah 1 dtk, supaya ketukan beruntun pada kapal tidak langsung melewatkan pelayaran.
    this.time.delayedCall(1000, () => this.input.once("pointerdown", () => this.arrive(boat, mars, kid)));
  }

  arrive(boat, mars, kid){
    if (this.arrived) return;
    this.arrived = true;
    if (this.endT) this.endT.remove(false);
    const { U } = unit(this);
    const d = data(this.game);
    d.world = this.to; d.trips = (d.trips || 0) + 1; saveNow(this.game);
    this.game.registry.set("world", this.to);
    sfx.star();
    mars.jump(mars.rigH * 0.2, { face: "happy", quiet: true }); kid.jump(kid.rigH * 0.2, { face: "happy", quiet: true });
    burst(this, boat.x, boat.y - U * 10, U, COLOR.kuning, 10);
    this.time.delayedCall(350, () => goTo(this, "city", null, boat.x, boat.y));
  }
}
