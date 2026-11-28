import { tickle } from "../core/tickle.js";
import { wearHat, takeOff } from "../core/hats.js";
import { unit, sky, fit, text, COLOR, onResize, burst } from "../core/ui.js";
import { unlock, setPrefs, startMusic, speak, sfx } from "../core/audio.js";
import { data } from "../core/progress.js";
import { rig, goTo, wipeIn, breathe, sway, drifting, bird, grass, sparkle } from "../core/anim.js";
import { heroType, setHero } from "../core/hero.js";
import { surpriseBalloons } from "../core/juice.js";
import { confettiRain, popper, rocket, bloom, skyShow, bunting, sunburst, orbit, twinkles, flyIn, dance, PARTY } from "../core/party.js";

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

    // Pesta dimulai begitu layar terbuka: bendera berkibar, Super L dan Mars terbang masuk, huruf judul berjatuhan,
    // terompet kertas meletus dari pojok, kembang api di langit, lalu semua berjoget mengikuti lagu.
    this.__partyTap = -1e9;
    const flags = bunting(this, -U * 2, landscape ? W - U * 30 : W - U * 28, -U * 0.5, { sag: U * 8, depth: 8 });
    flags.zone.on("pointerdown", () => { this.__partyTap = this.time.now; });
    flags.flags.forEach((f, i) => { f.y -= U * 12; f.dot.y -= U * 12;
      this.tweens.add({ targets: [f, f.dot], y: "+=" + U * 12, duration: 520, delay: 100 + i * 45, ease: "Bounce.easeOut" }); });
    twinkles(this, { x: 0, y: 0, w: W, h: H * 0.45 }, { every: 420 });

    const marsH = landscape ? H * 0.48 : H * 0.34, kidH = marsH * 0.78;
    const mx = W * (landscape ? 0.33 : 0.64), my = H * (landscape ? 0.6 : 0.58) + marsH / 2;
    const kx = W * (landscape ? 0.13 : 0.27), ky = my;
    const kid = rig(this, "kid", kx, ky, kidH).hitArea().setDepth(20);
    const mars = rig(this, "mars", mx, my, marsH).hitArea().setDepth(21);
    kid.fidget = mars.fidget = false;
    flyIn(this, kid, -W * 0.2, -H * 0.3, { delay: 150, dur: 850 });
    flyIn(this, mars, -W * 0.1, -H * 0.5, { delay: 450, dur: 950, done: () => {
      dance(this, mars, { offset: 0 }); dance(this, kid, { offset: 4 });
    }});
    // Disentuh: tokoh melompat tinggi sambil berputar (tidak langsung masuk kota).
    const spin = (c, snd) => {
      this.__partyTap = this.time.now;
      if (c.jumping) return;
      snd(); bloom(this, c.x, c.y - c.rigH * 1.1, PARTY[(Math.random() * PARTY.length) | 0], { depth: 30, n: 12, quiet: true });
      c.jump(c.rigH * 0.35, { face: "happy", quiet: true });
    };
    // Pilih jagoan: tokoh yang dipilih berdiri di lingkaran cahaya dengan bintang memantul di atas kepalanya.
    // Menyentuh tokoh lain memilih tokoh itu (tersimpan), lalu tokoh itu melompat girang.
    const spot = this.add.ellipse(0, 0, 10, 10, 0xFFE27A, 0.55).setDepth(19).setStrokeStyle(U * 0.6, 0xFFD23F, 0.9).setAlpha(0);
    const pointer = this.add.star(0, 0, 5, U * 1.6, U * 3.6, COLOR.kuning).setStrokeStyle(U * 0.5, COLOR.garis).setDepth(32).setAlpha(0);
    const tag = text(this, 0, 0, "Aku main!", U * 3.6, "#FFD23F").setDepth(32).setAlpha(0);
    this.tweens.add({ targets: spot, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: pointer, angle: 360, duration: 3000, repeat: -1 });
    let chosen = heroType(this) === "kid" ? kid : mars;
    const follow = () => {
      if (!chosen.active) return;
      const bounce = Math.abs(Math.sin(this.time.now / 260)) * U * 1.6;
      spot.setPosition(chosen.x, chosen.homeY);
      pointer.setPosition(chosen.x, chosen.y - chosen.rigH * 1.18 - bounce);
      tag.setPosition(chosen.x, chosen.homeY + U * 4.5);
    };
    const sizeSpot = () => spot.setSize(chosen.rigH * 0.8, chosen.rigH * 0.17);
    sizeSpot();
    this.events.on("update", follow);
    this.time.delayedCall(1500, () => this.tweens.add({ targets: [spot, pointer, tag], alpha: 1, duration: 400 }));
    const choose = c => {
      if (c === chosen) return false;
      chosen = c; sizeSpot(); setHero(this.game, c === kid ? "kid" : "mars");
      sparkle(this, c, 10, true); follow();
      [pointer, tag].forEach(o => { o.setScale(0.2); this.tweens.add({ targets: o, scale: 1, duration: 420, ease: "Back.easeOut" }); });
      speak(c === kid ? "Super L siap beraksi!" : "Super Mars siap beraksi!");
      return true;
    };
    // Tokoh yang sudah dipilih: setiap sentuhan gerakan baru (melambai, berjoget, berputar...). Topi hadiah ikut dipakai.
    const tm = tickle(this, mars, "mars"), tk = tickle(this, kid, "kid");
    wearHat(this, chosen);
    const pickOrTickle = (c, other, t, snd) => {
      this.__partyTap = this.time.now;
      if (choose(c)){ takeOff(other); wearHat(this, c); spin(c, snd); }
      else t();
    };
    mars.on("pointerdown", () => pickOrTickle(mars, kid, tm, () => sfx.meow()));
    kid.on("pointerdown", () => pickOrTickle(kid, mars, tk, () => sfx.giggle()));

    const tx = landscape ? W * 0.66 : W * 0.5, ty = landscape ? H * 0.32 : H * 0.18;
    sunburst(this, tx, ty + U * 7, U * (landscape ? 42 : 34), { depth: 1, alpha: 0.32 });
    // Judul: huruf berjatuhan satu per satu, memantul, lalu melompat bergantian seperti gelombang.
    const word = (str, y, size, color, d0) => {
      const letters = [...str].map(ch => text(this, 0, y, ch, size, color).setDepth(10));
      const gap = -size * 0.1, total = letters.reduce((a, l) => a + l.width, 0) + gap * (letters.length - 1);
      let x = tx - total / 2;
      letters.forEach((l, i) => {
        l.x = x + l.width / 2; x += l.width + gap;
        l.setAngle(-4); l.y = y - H * 0.7;
        // Huruf judul bisa disentuh: melonjak, membesar, berputar, dan berbunyi nada.
        l.setInteractive({ useHandCursor: true });
        l.on("pointerdown", () => {
          this.__partyTap = this.time.now;
          if (l.__poke) return; l.__poke = true;
          sfx.count(i + 1 + (d0 > 1000 ? 5 : 0));
          burst(this, l.x, l.y, U, PARTY[(i + 2) % PARTY.length], 6);
          this.tweens.add({ targets: l, scale: 1.45, duration: 140, yoyo: true, ease: "Quad.easeOut" });
          this.tweens.add({ targets: l, rotation: l.rotation + Math.PI * 2, duration: 450, ease: "Back.easeOut", onComplete: () => { l.__poke = false; } });
        });
        const d = d0 + i * 110;
        this.tweens.add({ targets: l, y, duration: 700, delay: d, ease: "Bounce.easeOut", onStart: () => sfx.count(i + 1 + (d0 ? 5 : 0)),
          onComplete: () => {
            burst(this, l.x, y + size * 0.4, U, PARTY[i % PARTY.length], 4);
            this.tweens.add({ targets: l, y: y - size * 0.16, angle: 4, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 110 });
          }});
        // Sesekali satu huruf melompat sambil berputar penuh (tidak dibalik, supaya huruf tidak pernah tampak tipis atau patah).
        this.time.addEvent({ delay: 4000 + Math.random() * 3000, loop: true, startAt: Math.random() * 2000, callback: () => {
          if (this.tweens.isTweening(l) && l.__spin) return;
          l.__spin = true;
          this.tweens.add({ targets: l, scale: 1.25, duration: 160, yoyo: true, ease: "Quad.easeOut" });
          this.tweens.add({ targets: l, rotation: l.rotation + Math.PI * 2, duration: 420, ease: "Back.easeOut", onComplete: () => { l.__spin = false; } });
        }});
      });
    };
    word("SUPER", ty, U * 13, "#FFD23F", 700);
    word("MARS", ty + U * 14, U * 16, "#FF8A1F", 1250);

    // Tombol main besar dengan sinar berputar dan bintang mengorbit. Ketuk di mana saja juga mulai.
    const py = landscape ? H * 0.72 : H * 0.86, px = landscape ? W * 0.66 : W * 0.5, r = U * 13;
    sunburst(this, px, py, r * 2.1, { depth: 1, color: COLOR.kuning, alpha: 0.55, n: 12, dur: 9000 });
    const btn = this.add.container(px, py).setDepth(12).setScale(0);
    const bg = this.add.graphics();
    bg.fillStyle(COLOR.garis, 0.25); bg.fillCircle(0, U, r); bg.fillStyle(COLOR.oranye, 1); bg.fillCircle(0, 0, r);
    bg.lineStyle(U, COLOR.garis, 1); bg.strokeCircle(0, 0, r);
    bg.fillStyle(0xffffff, 0.35); bg.fillEllipse(-r * 0.35, -r * 0.45, r * 0.7, r * 0.36);
    btn.add([bg, fit(this.add.image(U, 0, "iconPlay"), r * 1.1)]);
    this.tweens.add({ targets: btn, scale: 1, duration: 600, delay: 1900, ease: "Back.easeOut", onComplete: () => {
      this.tweens.add({ targets: btn, scale: 1.12, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }});
    orbit(this, px, py, r * 1.45, 6, { depth: 13, dur: 4200 });

    // Terompet kertas dari dua pojok bawah, kembang api pembuka, lalu pesta yang terus berjalan.
    this.time.delayedCall(1700, () => {
      popper(this, -U * 1, H + U * 1, -58, { depth: 40, quiet: true });
      popper(this, W + U * 1, H + U * 1, -122, { depth: 40, quiet: true, color: COLOR.biru });
    });
    [0, 350, 700].forEach((d, i) => this.time.delayedCall(2100 + d, () => rocket(this, W * (0.22 + i * 0.28), H * (0.1 + (i % 2) * 0.08), { depth: 3 })));
    this.time.delayedCall(2400, () => {
      confettiRain(this, { every: 240, max: 34, depth: 6 });
      skyShow(this, { every: 3000, top: H * 0.06, bottom: H * 0.24, depth: 3 });
    });
    surpriseBalloons(this, { every: 2600, first: 2800, depth: 7, onPop: () => { this.__partyTap = this.time.now; } });

    let going = false;
    this.input.on("pointerup", () => {
      // Letusan balon, sentuhan bendera atau tokoh tidak langsung memulai; sentuhan di tempat lain ya.
      if (going || this.time.now - this.__partyTap < 700) return;
      going = true; this.quietParty = true;
      unlock(); setPrefs(data(this.game).settings); startMusic(); sfx.meow(); sfx.cheer();
      speak("Ayo, Super Mars! Kita ke Kota Jeruk!");
      this.game.registry.set("cityParade", true);
      [[0.25, 0.25], [0.5, 0.15], [0.75, 0.25]].forEach(([fx, fy], i) => this.time.delayedCall(i * 120, () => bloom(this, W * fx, H * fy, PARTY[i * 2], { depth: 30, big: true, quiet: i > 0 })));
      popper(this, -U, H + U, -55, { depth: 40, quiet: true }); popper(this, W + U, H + U, -125, { depth: 40, quiet: true, color: COLOR.biru });
      [[mars, mx], [kid, kx]].forEach(([c, hx]) => { c.jumping = false; c.x = hx; this.tweens.killTweensOf(c); this.tweens.killTweensOf(c.extra); c.extra.lean = 0; c.setScale(c.base); c.y = c.homeY; });
      mars.jump(marsH * 0.3, { face: "happy", back: false });
      this.time.delayedCall(120, () => kid.jump(kidH * 0.3, { face: "happy", back: false, quiet: true }));
      this.time.delayedCall(1000, () => goTo(this, "city"));
    });
    onResize(this, () => { if (!going) this.scene.restart(); });
  }
}
