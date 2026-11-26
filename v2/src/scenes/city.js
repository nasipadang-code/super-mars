// Kota Jeruk: layar utama. Dua rumah misi, kota yang tumbuh dari bintang, dan banyak benda yang bisa disentuh.
import { unit, sky, fit, text, COLOR, iconButton, holdButton, burst, starCounter, onResize, FONT, tapGuard } from "../core/ui.js";
import { sfx, speak, setPrefs, startMusic, pick, hush } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { DECOR, unlockedDecor, reset } from "../core/save.js";
import { PALETTE } from "../core/art.js";

const REST_MINUTES = 20;

export class City extends Phaser.Scene {
  constructor(){ super("city"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.lastCraneTalk = 0;
    this.cameras.main.fadeIn(250, 255, 255, 255);
    startMusic();
    sky(this, COLOR.biruMuda, 0xFFF4E0);

    // Matahari dan awan bisa disentuh.
    const sun = fit(this.add.image(W - U * 15, U * 30, "sun"), U * 22).setInteractive({ useHandCursor: true });
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    for (let i = 0; i < 3; i++){
      const c = fit(this.add.image(W * (0.12 + i * 0.3), U * (14 + (i % 2) * 10), "cloud"), U * 11).setInteractive();
      this.tweens.add({ targets: c, x: c.x + U * 10, duration: 6000 + i * 1200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      c.on("pointerdown", () => { sfx.pop(); this.tweens.add({ targets: c, scaleX: c.scaleX * 1.25, scaleY: c.scaleY * 0.8, duration: 120, yoyo: true }); });
    }

    // Tanah dan jalan.
    const horizon = landscape ? H * 0.45 : H * 0.4;
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.2, horizon + U * 6, W * 0.8, U * 24); g.fillEllipse(W * 0.75, horizon + U * 4, W * 0.9, U * 22);
    g.fillRect(0, horizon + U * 6, W, H);
    g.fillStyle(0xF6D7A7, 1); g.fillRoundedRect(-U * 10, H - U * 22, W + U * 20, U * 14, U * 7);
    g.fillStyle(0xffffff, 0.8); for (let x = U * 4; x < W; x += U * 16) g.fillRoundedRect(x, H - U * 16, U * 8, U * 2, U);

    // Petak kota: hiasan terbuka setiap 5 bintang; petak yang belum terbuka menampilkan derek pembangunan.
    this.plots = [];
    const open = unlockedDecor(d.stars);
    const fresh = this.game.registry.get("newDecor");
    this.game.registry.set("newDecor", false);
    for (let i = 0; i < DECOR.length; i++){
      const x = W * (0.06 + i * (0.88 / (DECOR.length - 1))), y = horizon + U * 2;
      const isNew = fresh && i === open - 1;
      const obj = i < open ? this.decor(i, x, y, U) : this.crane(x, y, U);
      if (isNew){ obj.setScale(0.01); this.time.delayedCall(700, () => {
        this.tweens.add({ targets: obj, scale: obj.baseScale, duration: 600, ease: "Back.easeOut" });
        burst(this, x, y - U * 8, U, COLOR.kuning, 14); sfx.star();
        speak("Hore! Kota Jeruk punya " + DECOR[i] + " baru!");
      }); }
    }

    // Rumah misi.
    // Rumah diletakkan di bawah garis bukit supaya hiasan kota di bukit tidak tertutup atap.
    const hs = landscape ? Math.min(H * 0.38, W * 0.26) : Math.min(W * 0.4, H * 0.24);
    const hy = horizon + U * 3 + hs * 0.55;
    this.house("houseNyamuk", landscape ? W * 0.2 : W * 0.27, hy, hs, "nyamuk", "Pasukan Nyamuk!", d.tiers.nyamuk);
    this.house("houseBola", landscape ? W * 0.8 : W * 0.73, hy, hs, "bola", "Bola Super!", d.tiers.bola);

    // Mars dan Si Kecil di tengah. Disentuh: melompat dan mengeong.
    const ch = landscape ? H * 0.32 : H * 0.2, cy = landscape ? H * 0.8 : H * 0.82;
    const kid = fit(this.add.image(W * 0.5 - ch * 0.38, cy, "kid"), ch * 0.85).setInteractive();
    const mars = fit(this.add.image(W * 0.5 + ch * 0.22, cy, "mars"), ch).setInteractive();
    this.mars = mars;
    this.tweens.add({ targets: [mars, kid], y: "-=" + U * 1.5, duration: 800, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    mars.on("pointerdown", () => this.hop(mars, "marsHappy", "mars", () => { sfx.meow(); speak(pick(["Halo! Aku Super Mars!", "Meong! Ayo main!", "Aku suka jeruk!"])); }));
    kid.on("pointerdown", () => this.hop(kid, null, null, () => { sfx.giggle(); speak(pick(["Hai, pahlawan cilik!", "Kamu hebat!"])); }));

    // Atas: penghitung bintang dan tombol orang tua (tahan 3 detik).
    this.counter = starCounter(this, U * 6, U * 9, U, d.stars);
    holdButton(this, W - U * 9, U * 9, U * 12, "iconGear", 3, () => this.settings());

    const first = !this.game.registry.get("cityVisited");
    this.game.registry.set("cityVisited", true);
    if (first && !fresh) this.time.delayedCall(500, () => speak("Ini Kota Jeruk! Pilih rumah nyamuk, atau rumah bola."));

    // Ajakan istirahat setelah 20 menit. Tidak mengunci game; keputusan tetap di orang tua.
    const mins = (Date.now() - this.game.registry.get("sessionStart")) / 60000;
    if (mins >= REST_MINUTES && !this.game.registry.get("restShown")){
      this.game.registry.set("restShown", true);
      this.time.delayedCall(fresh ? 3500 : 800, () => this.restPrompt());
    }
    onResize(this, () => this.scene.restart());
  }

  hop(obj, faceTex, backTex, fx){
    if (obj.hopping) return; obj.hopping = true;
    fx && fx();
    if (faceTex) obj.setTexture(faceTex);
    const U = unit(this).U;
    this.tweens.add({ targets: obj, y: obj.y - U * 8, duration: 220, yoyo: true, ease: "Quad.easeOut", onComplete: () => {
      obj.hopping = false; if (backTex) obj.setTexture(backTex);
    }});
  }

  house(key, x, y, size, scene, name, tier){
    const h = fit(this.add.image(x, y, key), size).setInteractive({ useHandCursor: true });
    h.baseScale = h.scale;
    this.tweens.add({ targets: h, scale: h.scale * 1.05, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: scene === "bola" ? 350 : 0 });
    // Bintang kecil di atap menunjukkan tingkat saat ini (untuk orang tua; anak cukup melihat bintangnya bertambah).
    const U = unit(this).U;
    for (let i = 0; i < tier; i++) fit(this.add.image(x - (tier - 1) * U * 2.6 + i * U * 5.2, y + size * 0.56, "iconStar"), U * 5);
    let going = false;
    h.on("pointerdown", () => {
      if (going) return; going = true;
      sfx.tap(); speak(name);
      this.tweens.killTweensOf(h);
      this.tweens.add({ targets: h, scaleX: h.baseScale * 1.15, scaleY: h.baseScale * 0.9, duration: 120, yoyo: true });
      this.time.delayedCall(650, () => {
        this.cameras.main.fadeOut(250, 255, 255, 255);
        this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(scene));
      });
    });
  }

  crane(x, y, U){
    const c = fit(this.add.image(x, y - U * 4, "crane"), U * 9).setAlpha(0.6).setInteractive();
    c.baseScale = c.scale;
    c.on("pointerdown", () => {
      sfx.soft();
      this.tweens.add({ targets: c, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => c.setAngle(0) });
      const now = this.time.now;
      if (!this.lastCraneTalk || now - this.lastCraneTalk > 5000){ this.lastCraneTalk = now; speak("Sedang dibangun. Kumpulkan bintang, ya!"); }
    });
    return c;
  }

  decor(i, x, y, U){
    const kind = DECOR[i];
    let obj;
    if (kind === "pohon jeruk") obj = fit(this.add.image(x, y - U * 6, "tree"), U * 15);
    else if (kind === "tumpukan jeruk"){
      obj = this.add.container(x, y);
      [[-3, 0], [3, 0], [0, -4.5]].forEach(([dx, dy]) => obj.add(fit(this.add.image(dx * U, dy * U, "orange"), U * 6)));
    } else if (kind === "balon"){
      obj = this.add.container(x, y);
      const cols = [COLOR.merahMuda, COLOR.kuning, COLOR.biru];
      const gg = this.add.graphics(); obj.add(gg);
      cols.forEach((col, k) => {
        const bx = (k - 1) * U * 3.5, by = -U * (12 + (k % 2) * 3);
        gg.lineStyle(U * 0.4, COLOR.garis, 1); gg.lineBetween(bx, by + U * 3, 0, 0);
        gg.fillStyle(col, 1); gg.fillEllipse(bx, by, U * 5, U * 6); gg.strokeEllipse(bx, by, U * 5, U * 6);
        gg.fillStyle(0xffffff, 0.6); gg.fillEllipse(bx - U, by - U * 1.4, U * 1.4, U * 1);
      });
    } else if (kind === "bunga"){
      obj = this.add.container(x, y);
      const gg = this.add.graphics(); obj.add(gg);
      [-4, 0, 4].forEach((dx, k) => {
        gg.lineStyle(U * 0.6, COLOR.hijauTua, 1); gg.lineBetween(dx * U, 0, dx * U, -U * 6);
        gg.fillStyle([COLOR.oranye, COLOR.merahMuda, COLOR.kuning][k], 1);
        for (let p = 0; p < 5; p++){ const a = p * Math.PI * 0.4; gg.fillCircle(dx * U + Math.cos(a) * U * 1.4, -U * 6 + Math.sin(a) * U * 1.4, U * 1.2); }
        gg.fillStyle(0xFFF4E0, 1); gg.fillCircle(dx * U, -U * 6, U * 0.9);
      });
    } else if (kind === "pelangi"){
      obj = this.add.container(x, y);
      const gg = this.add.graphics(); obj.add(gg);
      [COLOR.merahMuda, COLOR.oranye, COLOR.kuning, COLOR.hijau, COLOR.biru].forEach((col, k) => {
        gg.lineStyle(U * 1.3, col, 1); gg.beginPath(); gg.arc(0, 0, U * (9 - k * 1.3), Math.PI, 0); gg.strokePath();
      });
    }
    obj.baseScale = obj.scale;
    if (obj.type === "Container"){
      // Titik (0,0) wadah berada di tengah ukurannya, jadi kotak sentuh digeser setengah ukuran.
      obj.setSize(U * 14, U * 16);
      obj.setInteractive(new Phaser.Geom.Rectangle(0, -U * 8, U * 14, U * 17), Phaser.Geom.Rectangle.Contains);
    } else obj.setInteractive();
    obj.on("pointerdown", () => {
      sfx.pop(); burst(this, x, y - U * 8, U, COLOR.oranye, 6);
      this.tweens.add({ targets: obj, scaleX: obj.baseScale * 1.15, scaleY: obj.baseScale * 0.9, duration: 110, yoyo: true });
    });
    return obj;
  }

  restPrompt(){
    const { W, H, U } = unit(this);
    hush();
    this.mars.setTexture("marsSleepy"); sfx.yawn();
    speak("Mars mengantuk. Istirahat dulu, yuk! Main lagi nanti.");
    const z = fit(this.add.image(this.mars.x + U * 10, this.mars.y - U * 16, "iconZzz"), U * 12);
    this.tweens.add({ targets: z, y: z.y - U * 6, alpha: 0.3, duration: 1200, yoyo: true, repeat: 4, onComplete: () => { z.destroy(); this.mars.setTexture("mars"); } });
  }

  // Panel pengaturan untuk orang tua (dibuka dengan menahan tombol roda gigi 3 detik).
  settings(){
    const { W, H, U } = unit(this);
    const d = data(this.game), s = d.settings;
    const layer = this.add.container(0, 0).setDepth(100);
    const shade = this.add.rectangle(0, 0, W, H, COLOR.garis, 0.6).setOrigin(0).setInteractive();
    const pw = Math.min(W * 0.9, U * 120), ph = Math.min(H * 0.92, U * 96);
    const px = (W - pw) / 2, py = (H - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 1); panel.fillRoundedRect(px, py, pw, ph, U * 4);
    panel.lineStyle(U * 0.8, COLOR.garis, 1); panel.strokeRoundedRect(px, py, pw, ph, U * 4);
    layer.add([shade, panel]);
    const title = this.add.text(W / 2, py + U * 7, "Pengaturan orang tua", { fontFamily: FONT, fontSize: Math.round(U * 5.5) + "px", fontStyle: "bold", color: PALETTE.garis }).setOrigin(0.5);
    layer.add(title);

    const rowH = Math.min(U * 12, (ph - U * 20) / 6.2), bw = pw - U * 12;
    const rows = [
      ["sfx", "Efek suara"], ["music", "Musik"], ["voice", "Suara bicara"], ["english", "Hitung juga dalam bahasa Inggris"]
    ];
    rows.forEach(([k, label], i) => {
      const y = py + U * 15 + rowH * 1.1 * i + rowH / 2;
      const b = this.pill(W / 2, y, bw, rowH, () => `${label}: ${s[k] ? "Nyala" : "Mati"}`, () => s[k] ? COLOR.hijau : COLOR.abuMuda, () => {
        s[k] = !s[k]; saveNow(this.game); setPrefs(s); if (k === "music" && s.music) startMusic();
      });
      layer.add(b);
    });
    // Hapus progres: harus ditahan 3 detik supaya tidak terhapus tak sengaja.
    const ry = py + U * 15 + rowH * 1.1 * 4 + rowH / 2;
    const resetBtn = this.pill(W / 2, ry, bw, rowH, () => "Tahan 3 detik: hapus semua bintang", () => 0xFFD9D9, null, 3, () => {
      const fresh = reset(); fresh.settings = s; this.game.registry.set("save", fresh); saveNow(this.game);
      layer.destroy(); this.scene.restart();
    });
    layer.add(resetBtn);
    const cy = py + U * 15 + rowH * 1.1 * 5 + rowH / 2;
    const close = this.pill(W / 2, cy, bw * 0.6, rowH, () => "Selesai", () => COLOR.oranye, () => {
      layer.destroy(); this.counter.set(data(this.game).stars);
    });
    layer.add(close);
  }

  // Tombol teks lebar. Jika holdSec diisi, tombol harus ditahan selama itu.
  pill(x, y, w, h, labelFn, colorFn, onTap, holdSec, onHold){
    const U = unit(this).U;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const t = this.add.text(0, 0, "", { fontFamily: FONT, fontSize: Math.round(Math.min(h * 0.38, U * 4.6)) + "px", fontStyle: "bold", color: PALETTE.garis, align: "center", wordWrap: { width: w - U * 6 } }).setOrigin(0.5);
    const prog = this.add.graphics();
    const draw = () => {
      g.clear(); g.fillStyle(colorFn(), 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      t.setText(labelFn());
    };
    draw();
    c.add([g, prog, t]);
    c.setSize(w, h).setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    if (holdSec){
      let t0 = 0, holding = false;
      const stop = () => { holding = false; prog.clear(); };
      c.on("pointerdown", () => { holding = true; t0 = this.time.now; });
      c.on("pointerup", stop); c.on("pointerout", stop);
      const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => {
        if (!holding) return;
        const p = Math.min(1, (this.time.now - t0) / (holdSec * 1000));
        prog.clear(); prog.fillStyle(0xFF8A8A, 1); prog.fillRoundedRect(-w / 2, -h / 2, Math.max(h, w * p), h, h / 2);
        if (p >= 1){ stop(); sfx.star(); onHold(); }
      }});
      c.once("destroy", () => ev.remove());
    } else {
      const pressed = tapGuard(c);
      c.on("pointerup", p => { if (!pressed(p)) return; sfx.tap(); onTap(); if (c.active) draw(); });
    }
    return c;
  }
}
