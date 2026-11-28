// Panggung Super L: semua gerakan Super L sekaligus, untuk diperiksa orang tua dan penguji (?uji=panggung).
// Tidak muncul di menu anak. Setiap tokoh bisa disentuh untuk mengulang gerakannya.
import { unit, sky, text } from "../core/ui.js";
import { rig } from "../core/anim.js";
import { drawHat } from "../core/hats.js";
import { params } from "../core/testbot.js";

const MOVES = [
  ["Diam", k => {}],
  ["Lari", k => k.setPose("run", 1)],
  ["Lompat", k => k.jump(k.rigH * 0.3), 1500],
  ["Bersorak", k => { k.setFace("happy"); k.setPose("cheer"); }],
  ["Melambai", k => { k.setFace("happy"); k.poseFor("wave", 1600); }, 2200],
  ["Tersandung", k => { k.rest("oops"); k.react("oops"); }, 2200],
  ["Kaget", k => { k.rest("wow"); k.react("wow"); }, 1800],
  ["Senang", k => k.react("happy"), 2200],
  ["Menang", k => k.react("win"), 4200],
  ["Siap lari", k => { k.setFace("happy"); k.setPose("ready", 1); }],
  ["Menari", k => { k.discoSide = -(k.discoSide || 1); k.poseFor("disco", 600); }, 700],
  ["Tidak", k => { k.rest("no"); k.react("no"); }, 1800]
];

export class Panggung extends Phaser.Scene {
  constructor(){ super("panggung"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const cols = landscape ? 6 : 3, rows = Math.ceil(MOVES.length / cols);
    const cw = W / cols, ch = (H - U * 6) / rows, h = Math.min(ch * 0.62, cw * 1.1);
    MOVES.forEach(([name, act, every], i) => {
      const x = cw * (i % cols + 0.5), y = U * 6 + ch * (Math.floor(i / cols) + 0.78);
      this.add.ellipse(x, y + U * 0.3, h * 0.5, U * 1.8, 0x000000, 0.15);
      const k = rig(this, params.get("tokoh") === "mars" ? "mars" : "kid", x, y, h).hitArea();
      // ?topi=semua: setiap tokoh memakai topi berbeda (untuk memeriksa letak topi).
      if (params.get("topi") === "semua") k.setHat(drawHat(this, i % 8));
      k.fidget = i === 0;
      text(this, x, y + U * 3.5, name, U * 3.6);
      const go = () => act(k);
      k.on("pointerdown", go);
      this.time.delayedCall(400 + i * 120, go);
      if (every) this.time.addEvent({ delay: every, loop: true, startAt: 0, callback: go });
    });
    text(this, W / 2, U * 3, "Panggung Super L", U * 5, "#FF8A1F");
  }
}
