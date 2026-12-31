// Layar perayaan setelah satu ronde: pujian yang spesifik, bintang terbang ke penghitung, lalu main lagi atau pulang.
import { starJar } from "../core/starjar.js";
import { restDue, restBreak } from "../core/rest.js";
import { unit, sky, fit, text, COLOR, iconButton, confetti, starCounter, onResize, burst, hintHand, hudY, HUD } from "../core/ui.js";
import { sfx, speak, angka, pick } from "../core/audio.js";
import { data } from "../core/progress.js";
import { rig, goTo, wipeIn, sparkle } from "../core/anim.js";
import { praise } from "../core/missions.js";
import { firework } from "../core/juice.js";
import { stickerAt, isBeachSticker } from "../core/stickers.js";
import { loadBeachThen } from "../core/beachart.js";
import { sunburst, bloom } from "../core/party.js";

export class Celebrate extends Phaser.Scene {
  constructor(){ super("celebrate"); }
  init(info){ this.info = info || { mission: "nyamuk", stars: 1, changed: 0, count: 0 }; }

  create(){
    // Objek scene dipakai ulang oleh Phaser, jadi semua keadaan direset di sini.
    this.leaving = false;
    const { W, H, U, landscape } = unit(this);
    const info = this.info, d = data(this.game);
    // Stiker Pantai butuh gambar pantai; biasanya sudah dimuat Home Pantai, ini cadangan bila belum.
    if ((info.newStickers || [info.newSticker]).some(i => i >= 0 && isBeachSticker(i)) && loadBeachThen(this, "full", info)){ sky(this, 0xFFE7B0, 0xFFF8EC); return; }
    wipeIn(this);
    sky(this, 0xFFE7B0, 0xFFF8EC);
    // Sinar matahari berputar di belakang Mars.
    const rays = this.add.graphics({ x: W * (landscape ? 0.3 : 0.5), y: H * (landscape ? 0.62 : 0.68) });
    for (let i = 0; i < 12; i++){
      const a = i * Math.PI / 6;
      rays.fillStyle(i % 2 ? 0xFFD23F : 0xFFE58A, 0.55);
      rays.fillTriangle(0, 0, Math.cos(a - 0.2) * W, Math.sin(a - 0.2) * W, Math.cos(a + 0.2) * W, Math.sin(a + 0.2) * W);
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 20000, repeat: -1 });

    // Layar tegak: tokoh sedikit lebih kecil supaya lompatannya tidak sampai ke tombol Main dan Ulang.
    const mh = landscape ? H * 0.5 : Math.min(H * 0.27, W * 0.6);
    // Mars dan Super L menari: melompat bergantian sambil bergoyang ke kiri dan kanan.
    const mars = rig(this, "mars", rays.x, rays.y + mh / 2, mh, "happy");
    const kid = rig(this, "kid", rays.x - mh * 0.55, rays.y + mh * 0.08 + mh * 0.375, mh * 0.75, "happy");
    this.tweens.add({ targets: mars.extra, lean: { from: -7, to: 7 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: kid.extra, lean: { from: 6, to: -6 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    let beat = 0;
    this.time.addEvent({ delay: 520, loop: true, callback: () => {
      beat++;
      if (beat % 2){ mars.jump(mh * 0.14, { quiet: true, up: 200, down: 170 }); kid.discoSide = beat % 4 === 1 ? 1 : -1; kid.poseFor("disco", 500); }
      else kid.jump(mh * 0.12, { quiet: true, up: 190, down: 160 });
      if (beat % 6 === 0) sparkle(this, kid, 6, true);
    }});

    confetti(this, U, 70);
    // Kembang api kecil beberapa kali di langit.
    this.time.addEvent({ delay: 450, repeat: 3, callback: () => firework(this, W * (0.12 + Math.random() * 0.76), H * (0.08 + Math.random() * 0.3), U) });
    sfx.cheer();

    // Kalimat pujian sesuai apa yang baru dilakukan anak.
    let line = praise(info);
    const L = info.level || 0;
    if (info.unlocked){ line += ` Level ${angka(info.unlocked)} terbuka!`; this.game.registry.set("justUnlocked", { mission: info.mission, level: info.unlocked }); }
    else if (L === 10 && info.passed) line += " Semua level selesai! Kamu jagoan super!";
    else if (info.passed === false) line += " Ayo coba lagi, pasti bisa!";
    // Mode Jagoan: rekor waktu pribadi untuk level ini.
    const rec = this.game.registry.get("lastRecord");
    const recHere = rec && rec.mission === info.mission && rec.level === L ? rec : null;
    if (recHere && recHere.record) line += ` Rekor baru, ${angka(recHere.secs)} detik!`;
    this.time.delayedCall(300, () => speak(line));

    const cx = landscape ? W * 0.7 : W * 0.5, cy = landscape ? H * 0.3 : H * 0.205;
    // Kartu hasil timbul (2.5D) di belakang judul, bintang dan level: satu papan rapi, bukan tulisan melayang.
    {
      const cw = Math.min(W * (landscape ? 0.5 : 0.8), U * 66), top = cy - U * 19.5, ch = U * (recHere ? 47 : L ? 41.5 : 34), rr = U * 5, dz = U * 1.6;
      const card = this.add.graphics();
      card.fillStyle(0x2B2350, 0.14); card.fillRoundedRect(cx - cw / 2 + U * 1, top + dz + U * 1.2, cw, ch, rr);
      card.fillStyle(0xF3D9A8, 1); card.fillRoundedRect(cx - cw / 2, top + dz, cw, ch, rr);
      card.lineStyle(U * 0.7, COLOR.garis, 1); card.strokeRoundedRect(cx - cw / 2, top + dz, cw, ch, rr);
      card.fillStyle(0xFFF8EC, 1); card.fillRoundedRect(cx - cw / 2, top, cw, ch, rr);
      card.lineStyle(U * 0.7, COLOR.garis, 1); card.strokeRoundedRect(cx - cw / 2, top, cw, ch, rr);
      card.fillStyle(0xffffff, 0.7); card.fillRoundedRect(cx - cw / 2 + U * 2, top + U * 1.4, cw * 0.55, U * 1.6, U * 0.8);
      card.setScale(0.9).setAlpha(0);
      card.x = cx * 0.1; card.y = top * 0.1 + ch * 0.05;
      this.tweens.add({ targets: card, scale: 1, x: 0, y: 0, alpha: 1, duration: 320, ease: "Back.easeOut" });
    }
    text(this, cx, cy - U * 12, pick(["Hebat!", "Hore!", "Keren!"]), U * 12, "#FF8A1F");
    if (recHere){
      const ry = cy + U * (L ? 24.5 : 17);
      const rb = this.add.container(cx, ry).setDepth(20);
      const g = this.add.graphics(), w = U * 50, h = U * 8.4;
      g.fillStyle(recHere.record ? COLOR.merahMuda : 0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      const msg = recHere.record ? `Rekor baru! ${recHere.secs} detik` : `${recHere.secs} detik (rekor ${recHere.best})`;
      rb.add([g, text(this, 0, 0, msg, U * 4.6, "#ffffff")]);
      rb.setScale(0);
      this.tweens.add({ targets: rb, scale: 1, duration: 500, delay: 900, ease: "Back.easeOut" });
      if (recHere.record){
        this.tweens.add({ targets: rb, angle: { from: -4, to: 4 }, duration: 300, yoyo: true, repeat: -1, delay: 1400 });
        this.time.delayedCall(1100, () => { sfx.ding(); [0, 250, 500].forEach(t => this.time.delayedCall(t, () => firework(this, cx + (Math.random() - 0.5) * U * 50, ry - U * 10, U))); });
      }
    }
    if (L){
      const lv = text(this, cx, cy + U * 18, `Level ${L}`, U * 6, "#ffffff", "#E0610A");
      this.tweens.add({ targets: lv, scale: { from: 0.9, to: 1.08 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Bintang ronde ini muncul satu per satu, lalu terbang ke penghitung.
    const before = d.stars - info.stars;
    const counter = starJar(this, U * (HUD.m + 2), hudY(U), U, before);
    let shown = before;
    // Perayaan singkat (sekitar 2 detik) dan bisa dilewati: ketuk di mana saja, bintang langsung terbang dan tombol langsung muncul.
    const flyers = [];
    this.skip = () => {
      if (this.skipped) return; this.skipped = true;
      flyers.forEach(f => f()); flyers.length = 0;
      if (this.showButtons){ this.showButtonsEv && this.showButtonsEv.remove(); this.showButtons(); }
    };
    this.skipped = false;
    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.skip(); });
    for (let i = 0; i < 3; i++){
      const sx = cx + (i - 1) * U * 17;
      const empty = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setAlpha(0.22);
      if (i >= info.stars) continue;
      const st = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setScale(0.01);
      const full = empty.scale;
      this.time.delayedCall(250 + i * 250, () => {
        sfx.good(i + 3);
        this.tweens.chain({ targets: st, tweens: [
          { scale: full * 1.3, angle: 360, duration: 260, ease: "Quad.easeOut" },
          { scaleX: full * 1.2, scaleY: full * 0.8, duration: 80 },
          { scaleX: full, scaleY: full, duration: 260, ease: "Back.easeOut" }
        ]});
      });
      let flown = false;
      const flyNow = () => {
        if (flown) return; flown = true;
        const fly = fit(this.add.image(st.x, st.y, "iconStar"), U * 10);
        this.tweens.add({ targets: fly, x: counter.x + U * 4, y: counter.y, scale: fly.scale * 0.6, duration: 450, ease: "Cubic.easeIn",
          onComplete: () => { fly.destroy(); sfx.tap(); shown++; counter.set(shown); } });
      };
      flyers.push(flyNow);
      this.time.delayedCall(1200 + i * 200, flyNow);
    }

    // Tombol: level berikutnya (besar, bila ada), main lagi, dan kembali ke peta level.
    // Ada stiker baru: tombol muncul setelah stiker selesai ditunjukkan, supaya hadiahnya tidak terlewat.
    const list = (info.newStickers || (info.newSticker >= 0 ? [info.newSticker] : [])).filter(i => !!stickerAt(i) && this.textures.exists(stickerAt(i).k));
    const hasSticker = list.length > 0, extra = Math.max(0, list.length - 1) * 2200;
    this.showButtons = () => {
      if (this.buttonsShown) return; this.buttonsShown = true;
      const by = landscape ? H * 0.72 : H * 0.415;
      const next = info.passed !== false && L && L < 10;
      const btns = [];
      if (next) btns.push(iconButton(this, cx - U * 22, by, U * 22, "iconPlay", COLOR.oranye, () => this.play(L + 1)));
      btns.push(iconButton(this, next ? cx : cx - U * 13, by, next ? U * 16 : U * 20, "iconReplay", 0x38C1C9, () => this.play(L || 0)));
      btns.push(iconButton(this, next ? cx + U * 19 : cx + U * 13, by, U * 15, "iconHome", COLOR.kuning, () => this.go("levels", { mission: info.mission })));
      btns.forEach((b, i) => { b.setScale(0.01); this.tweens.add({ targets: b, scale: 1, duration: 300, delay: i * 120, ease: "Back.easeOut" }); });
      this.tweens.add({ targets: btns[0], scale: 1.08, duration: 600, yoyo: true, repeat: -1, delay: 500, ease: "Sine.easeInOut" });
      if (next) this.time.delayedCall(400, () => burst(this, btns[0].x, btns[0].y, U, COLOR.kuning, 8));
      // Tombol utama ditunjuk tangan bila anak diam sebentar.
      this.time.delayedCall(4500, () => { if (!this.leaving && btns[0].active) hintHand(this, U).setPosition(btns[0].x + U * 4, btns[0].y + U * 3).setDepth(90); });
    };
    this.buttonsShown = false;
    this.showButtonsEv = this.time.delayedCall(hasSticker ? 3700 + extra : 1700, () => this.showButtons());

    // Stiker baru (level ini baru pertama kali lulus): muncul besar di tengah, berputar, lalu terbang ke album.
    list.forEach((i, n) => this.time.delayedCall(1600 + n * 2200, () => this.newSticker(i)));
    // Sudah sekitar 25 menit bermain: setelah perayaan selesai, Super L mengajak istirahat sebentar (lihat core/rest.js).
    if (restDue(this.game)) this.time.delayedCall(hasSticker ? 5200 + extra : 3200, () => { if (restDue(this.game)) restBreak(this); });

    onResize(this, () => this.go("levels", { mission: info.mission }));
  }

  newSticker(i){
    const { W, H, U } = unit(this);
    const S = stickerAt(i);
    const box = this.add.container(W / 2, H * 0.45).setDepth(800);
    const rays = sunburst(this, 0, 0, U * 30, { depth: 800, color: 0xffffff, alpha: 0.6, n: 16, dur: 6000 });
    box.add(rays);
    const sz = U * 30;
    const img = fit(this.add.image(0, 0, S.k), sz * 0.72);
    if (img.displayWidth > sz * 0.9) fit(img, sz * 0.72 * sz * 0.9 / img.displayWidth);
    const w = img.displayWidth + sz * 0.16, h = img.displayHeight + sz * 0.16;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2); g.fillRoundedRect(-w / 2 + U, -h / 2 + U * 1.4, w, h, Math.min(w, h) * 0.3);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.3);
    const lab = text(this, 0, h / 2 + U * 6, "Stiker baru!", U * 7, "#FF8A1F");
    box.add([g, img, lab]);
    box.setScale(0).setAngle(-30);
    sfx.star(); sfx.giggle();
    this.tweens.add({ targets: box, scale: 1, angle: 0, duration: 600, ease: "Back.easeOut", onComplete: () => {
      bloom(this, W / 2, H * 0.45, COLOR.kuning, { depth: 799, big: true, quiet: true });
      if (S.h) img.setTexture(S.h);
      this.tweens.add({ targets: img, scaleX: img.scaleX * 1.1, scaleY: img.scaleY * 0.9, duration: 160, yoyo: true, repeat: 3 });
    }});
    this.time.delayedCall(700, () => speak("Stiker baru! " + S.n + "!"));
    this.tweens.add({ targets: box, scale: 0.15, x: U * 6, y: H - U * 6, angle: 360, alpha: 0.2, duration: 550, delay: 1500, ease: "Back.easeIn",
      onComplete: () => { sfx.pop(); burst(this, U * 6, H - U * 6, U, COLOR.merahMuda, 8); box.destroy(); } });
  }

  go(key, data){
    if (this.leaving) return; this.leaving = true;
    goTo(this, key, data);
  }

  // Main level tertentu dari permainan ini (0 = level yang baru saja dimainkan).
  play(L){
    if (L) this.game.registry.set("play", { mission: this.info.mission, level: L });
    this.go(this.info.mission);
  }
}
