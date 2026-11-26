import { loadArt } from "../core/art.js";
import { load } from "../core/save.js";
import { text, unit } from "../core/ui.js";

export class Boot extends Phaser.Scene {
  constructor(){ super("boot"); }
  create(){
    const { W, H, U } = unit(this);
    this.cameras.main.setBackgroundColor("#E6F7FF");
    const t = text(this, W / 2, H / 2, "Memuat…", U * 7, "#FF8A1F", "#ffffff");
    this.tweens.add({ targets: t, scale: 1.1, duration: 400, yoyo: true, repeat: -1 });
    this.game.registry.set("save", load());
    this.game.registry.set("sessionStart", Date.now());
    // Tekstur cukup tajam untuk tampilan terbesar yang dipakai (sekitar setengah tinggi layar).
    const scale = Math.max(1, Math.min(3, Math.min(W, H) / 420));
    loadArt(this, scale).then(() => this.scene.start("title"));
  }
}
