// Kota Jeruk: layar utama. Delapan rumah misi, kota yang tumbuh dari bintang, dan banyak benda yang bisa disentuh.
import { unit, sky, fit, text, COLOR, iconButton, holdButton, burst, starCounter, onResize, FONT, tapGuard } from "../core/ui.js";
import { sfx, speak, setPrefs, startMusic, pick, hush } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { DECOR, unlockedDecor, reset, MISSIONS } from "../core/save.js";
import { MISSION_INFO } from "../core/missions.js";
import { PALETTE } from "../core/art.js";
import { rig, goTo, wipeIn, sway, breathe, grass, bird, leaves, drifting } from "../core/anim.js";

const REST_MINUTES = 20;

export class City extends Phaser.Scene {
  constructor(){ super("city"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.lastCraneTalk = 0; this.resting = false;
    wipeIn(this);
    startMusic();
    sky(this, COLOR.biruMuda, 0xFFF4E0);

    // Matahari dan awan bisa disentuh.
    // Matahari "bernapas" dan bergoyang pelan di wadahnya; disentuh: berputar sambil tertawa.
    const sunBox = this.add.container(W - U * 15, U * 30);
    const sun = fit(this.add.image(0, 0, "sun"), U * 22).setInteractive({ useHandCursor: true });
    sunBox.add(sun);
    breathe(this, sunBox, 0.05, 1400); sway(this, sunBox, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    // Awan berjalan terus. Yang kecil dan pucat lebih lambat, seolah lebih jauh.
    const clouds = [];
    [[0.1, 12, 9, 0.7, 1.2], [0.45, 20, 13, 0.95, 2.6], [0.75, 10, 8, 0.65, 1], [0.95, 26, 11, 0.9, 2]].forEach(([fx, fy, sz, al, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(al).setInteractive();
      c.speed = sp; clouds.push(c);
      c.on("pointerdown", () => { sfx.pop(); this.tweens.add({ targets: c, scaleX: c.scaleX * 1.25, scaleY: c.scaleY * 0.8, duration: 120, yoyo: true }); });
    });
    drifting(this, clouds, U);
    // Burung sesekali melintas; bisa disentuh.
    this.time.delayedCall(1800, () => bird(this, U, U * (12 + Math.random() * 14)));
    this.time.addEvent({ delay: 8000, loop: true, callback: () => bird(this, U, U * (10 + Math.random() * 18)) });

    // Tanah dan jalan.
    const horizon = landscape ? H * 0.42 : H * 0.36;
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.2, horizon + U * 6, W * 0.8, U * 24); g.fillEllipse(W * 0.75, horizon + U * 4, W * 0.9, U * 22);
    g.fillRect(0, horizon + U * 6, W, H);
    g.fillStyle(0xF6D7A7, 1); g.fillRoundedRect(-U * 10, H - U * 22, W + U * 20, U * 14, U * 7);
    g.fillStyle(0xffffff, 0.8); for (let x = U * 4; x < W; x += U * 16) g.fillRoundedRect(x, H - U * 16, U * 8, U * 2, U);
    // Rumput yang bergoyang tertiup angin.
    for (let x = U * 6; x < W; x += Math.max(U * 22, W / 8)) grass(this, x + Math.random() * U * 6, H - U * 23, U);
    for (let x = U * 14; x < W; x += Math.max(U * 30, W / 6)) grass(this, x, horizon + U * 9 + Math.random() * U * 4, U, 0x5BB54E);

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

    // Delapan rumah misi: kisi 4 x 2. Di layar lebar dibagi kiri dan kanan supaya Mars dan Si Kecil di tengah.
    const hs = landscape ? Math.min(H * 0.2, W * 0.15) : Math.min(W * 0.2, H * 0.15);
    const r0 = horizon + U * 3 + hs * 0.55, r1 = r0 + hs * (landscape ? 1.22 : 1.25);
    const cols = landscape ? [0.09, 0.27, 0.73, 0.91] : [0.125, 0.375, 0.625, 0.875];
    MISSIONS.forEach((m, i) => {
      const info = MISSION_INFO[m];
      this.house(info.house, W * cols[i % 4], i < 4 ? r0 : r1, hs, m, info.name, d.tiers[m], i);
    });

    // Mars dan Si Kecil di tengah. Disentuh: melompat dan mengeong.
    const ch = landscape ? H * 0.32 : H * 0.15, cy = landscape ? H * 0.8 : H * 0.86;
    const kid = rig(this, "kid", W * 0.5 - ch * 0.38, cy + ch * 0.425, ch * 0.85).hitArea();
    const mars = rig(this, "mars", W * 0.5 + ch * 0.22, cy + ch * 0.5, ch).hitArea();
    this.mars = mars; this.kid = kid;
    mars.on("pointerdown", () => { if (mars.react("happy")){ sfx.meow(); speak(pick(["Halo! Aku Super Mars!", "Meong! Ayo main!", "Aku suka jeruk!"])); kid.lookAt(mars.x); } });
    kid.on("pointerdown", () => { if (kid.jump(ch * 0.2, { face: "happy" })){ sfx.giggle(); speak(pick(["Hai, pahlawan cilik!", "Kamu hebat!"])); mars.lookAt(kid.x); } });
    // Sesekali mereka menoleh atau melompat kecil sendiri, supaya kota terasa hidup walau tidak disentuh.
    this.time.addEvent({ delay: 3500, loop: true, callback: () => {
      if (this.resting) return;
      const r = Math.random();
      if (r < 0.45){ mars.lookAt(Math.random() * W); kid.lookAt(Math.random() * W); }
      else if (r < 0.6) kid.jump(ch * 0.1, { quiet: true });
      else if (r < 0.7) mars.jump(ch * 0.08, { quiet: true });
      else { mars.lookAt(mars.x); kid.lookAt(kid.x); }
    }});
    leaves(this, U, { max: 4, every: 2400, bottom: H - U * 8 });

    // Atas: penghitung bintang dan tombol orang tua (tahan 3 detik).
    this.counter = starCounter(this, U * 6, U * 9, U, d.stars);
    holdButton(this, W - U * 9, U * 9, U * 12, "iconGear", 3, () => this.settings());

    const first = !this.game.registry.get("cityVisited");
    this.game.registry.set("cityVisited", true);
    if (first && !fresh) this.time.delayedCall(500, () => speak("Ini Kota Jeruk! Ada delapan rumah permainan. Pilih yang kamu suka!"));

    // Ajakan istirahat setelah 20 menit. Tidak mengunci game; keputusan tetap di orang tua.
    const mins = (Date.now() - this.game.registry.get("sessionStart")) / 60000;
    if (mins >= REST_MINUTES && !this.game.registry.get("restShown")){
      this.game.registry.set("restShown", true);
      this.time.delayedCall(fresh ? 3500 : 800, () => this.restPrompt());
    }
    onResize(this, () => this.scene.restart());
  }

  house(key, x, y, size, scene, name, tier, i = 0){
    const h = fit(this.add.image(x, y, key), size).setInteractive({ useHandCursor: true });
    h.baseScale = h.scale;
    breathe(this, h, 0.04, 800, i * 170);
    // Bintang kecil di bawah rumah menunjukkan tingkat saat ini (untuk orang tua; anak cukup melihat bintangnya bertambah).
    const U = unit(this).U, ss = U * Math.min(4, size / U / 5.5);
    for (let k = 0; k < tier; k++) fit(this.add.image(x - (tier - 1) * ss * 0.55 + k * ss * 1.1, y + size * 0.56, "iconStar"), ss);
    let going = false;
    h.on("pointerdown", () => {
      if (going) return; going = true;
      sfx.tap(); speak(name);
      this.tweens.killTweensOf(h);
      this.tweens.add({ targets: h, scaleX: h.baseScale * 1.15, scaleY: h.baseScale * 0.9, duration: 120, yoyo: true });
      this.mars.react("happy"); this.kid.jump(unit(this).U * 4, { face: "happy", quiet: true });
      this.time.delayedCall(650, () => goTo(this, scene, undefined, x, y));
    });
  }

  crane(x, y, U){
    const c = fit(this.add.image(x, y + U * 0.5, "crane"), U * 9).setOrigin(0.5, 1).setAlpha(0.6).setInteractive();
    c.baseScale = c.scale;
    sway(this, c, 1.5, 2200);
    c.on("pointerdown", () => {
      sfx.soft();
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => sway(this, c, 1.5, 2200) });
      const now = this.time.now;
      if (!this.lastCraneTalk || now - this.lastCraneTalk > 5000){ this.lastCraneTalk = now; speak("Sedang dibangun. Kumpulkan bintang, ya!"); }
    });
    return c;
  }

  decor(i, x, y, U){
    const kind = DECOR[i];
    let obj;
    if (kind === "pohon jeruk") obj = fit(this.add.image(x, y + U * 1.5, "tree"), U * 15).setOrigin(0.5, 1);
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
    // Setiap hiasan bergoyang dengan caranya sendiri.
    sway(this, obj, { "pohon jeruk": 2, "tumpukan jeruk": 2, balon: 6, bunga: 4, pelangi: 1.5 }[kind] || 2, kind === "balon" ? 2000 : 1500);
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
    this.resting = true;
    this.mars.rest("sleepy"); this.mars.calm = 0.45; this.kid.rest("sleepy"); this.kid.calm = 0.45; sfx.yawn();
    speak("Mars mengantuk. Istirahat dulu, yuk! Main lagi nanti.");
    const z = fit(this.add.image(this.mars.x + U * 10, this.mars.y - this.mars.rigH - U * 2, "iconZzz"), U * 12);
    this.tweens.add({ targets: z, y: z.y - U * 6, alpha: 0.3, duration: 1200, yoyo: true, repeat: 4, onComplete: () => {
      z.destroy(); this.resting = false;
      this.mars.rest("idle"); this.mars.calm = 1; this.kid.rest("idle"); this.kid.calm = 1;
    } });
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
