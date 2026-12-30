// Album Stiker Super L: papan bergambar tempat anak menempel stiker hasil bermain.
// Tarik stiker dari laci bawah ke papan; stiker di papan bisa digeser, dan disentuh ia hidup (kucing mengeong, bebek berkwek,
// bola memantul, kereta berjalan). Tarik kembali ke laci untuk mencabutnya. Letak stiker tersimpan di perangkat.
import { unit, sky, fit, text, COLOR, iconButton, burst, onResize, hudX, hudY, hudS } from "../core/ui.js";
import { sfx, speak, pick } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { rig, goTo, wipeIn, breathe, sway, drifting, grass, dust } from "../core/anim.js";
import { MAX_PLACED, stickerAt, ownedStickers, isBeachSticker } from "../core/stickers.js";
import { loadBeachThen, beachBroken } from "../core/beachart.js";
import { world2Shown } from "../core/world.js";
import { lively } from "../core/cheer.js";
import { bunting, twinkles, PARTY } from "../core/party.js";
import { params } from "../core/testbot.js";

export class Album extends Phaser.Scene {
  constructor(){ super("album"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    // Stiker Pantai memakai gambar Dunia 2: dimuat dulu bila belum ada, lalu layar dibuka ulang.
    // Saklar Dunia 2 mati: stiker Pantai (dari uji di perangkat ini) tidak ditampilkan, tetap tersimpan.
    this.ids = ownedStickers(d.levels, world2Shown() ? d.beach : 0);
    if (this.ids.some(isBeachSticker) && loadBeachThen(this, "full")){ sky(this, COLOR.biruMuda, 0xFFF4E0); return; }
    // Gambar pantai gagal dimuat: stiker Pantai disembunyikan dulu (tetap tersimpan), album Kota Jeruk tetap jalan.
    if (beachBroken(this.game)) this.ids = this.ids.filter(i => !isBeachSticker(i));
    wipeIn(this);
    this.drag = null; this.placed = []; this.page = 0; this.__botStarted = false;
    this.count = this.ids.length;
    const fresh = Math.max(0, this.count - (d.albumSeen || 0));
    d.albumSeen = this.count; saveNow(this.game);

    // Papan: langit, matahari, awan, bukit, rumput.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const trayH = Math.max(U * 24, landscape ? H * 0.25 : H * 0.17);
    const trayTop = H - trayH;
    this.trayTop = trayTop; this.boardH = trayTop; this.boardW = W; // ukuran saat dibuat: dipakai saat menyimpan, juga ketika layar diputar
    const sun = fit(this.add.image(W - U * 14, U * 15, "sun"), U * 18).setInteractive();
    breathe(this, sun, 0.05, 1400); sway(this, sun, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    const clouds = [];
    [[0.2, 14, 10], [0.55, 22, 13], [0.85, 30, 9]].forEach(([fx, fy, sz], i) => { const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(0.85); c.speed = 1.5 + i; clouds.push(c); });
    drifting(this, clouds, U);
    const ground = trayTop * (landscape ? 0.58 : 0.62);
    const g = this.add.graphics();
    g.fillStyle(0x9ADB7E, 1); g.fillEllipse(W * 0.2, ground + U * 4, W * 0.8, U * 24); g.fillEllipse(W * 0.82, ground + U * 2, W * 0.8, U * 20);
    g.fillStyle(COLOR.hijau, 1); g.fillRect(0, ground + U * 6, W, H);
    g.fillStyle(0xA6E28A, 0.55);
    for (let i = 0; i < 10; i++) g.fillEllipse(((i * 0.37) % 1) * W, ground + U * 10 + ((i * 0.61) % 1) * (trayTop - ground - U * 10), U * 16, U * 5);
    for (let x = U * 6; x < W; x += Math.max(U * 24, W / 7)) grass(this, x, ground + U * 9 + Math.random() * U * 6, U, 0x5BB54E);
    bunting(this, U * 22, W - U * 26, -U * 0.5, { sag: U * 5, depth: 8, gap: U * 7 });
    twinkles(this, { x: 0, y: 0, w: W, h: ground }, { every: 700 });

    // Mars dan Super L ikut melihat dan bersorak setiap ada stiker baru di papan.
    const mh = Math.min(trayTop * 0.36, U * 30);
    this.mars = rig(this, "mars", W - mh * 0.55, trayTop - U * 1, mh).hitArea().setDepth(30);
    this.kid = rig(this, "kid", W - mh * 1.25, trayTop - U * 1, mh * 0.78).hitArea().setDepth(30);
    this.mars.on("pointerdown", () => { if (this.mars.react("happy")) sfx.meow(); });
    this.kid.on("pointerdown", () => { if (this.kid.jump(mh * 0.2, { face: "happy" })) sfx.giggle(); });

    iconButton(this, hudX(U), hudY(U), hudS(U), "iconHome", COLOR.kuning, () => goTo(this, "city")).setDepth(70);

    // Stiker yang sudah ditempel sebelumnya.
    for (const p of d.album) this.place(p.i, p.x * W, p.y * trayTop, p.s, p.r, false);
    lively(this, () => this.placed.filter(c => !c.busy && !(this.drag && this.drag.c === c)), { every: 1500, height: 2.5 });

    this.drawTray(trayTop, trayH);
    this.pd = 0; this.over = "-"; this.input.on("pointerdown", (p, over) => { this.pd++; this.over = over.map(o => (o.si ?? o.type) + "@" + o.depth).join(",") || "kosong"; });
    this.input.on("pointermove", p => this.moveDrag(p));
    this.input.on("pointerup", p => this.endDrag(p));
    this.input.on("pointerupoutside", p => this.endDrag(p));

    if (!this.count){
      this.time.delayedCall(600, () => speak("Selesaikan level di Kota Jeruk untuk dapat stiker!"));
    } else if (fresh){
      this.time.delayedCall(500, () => { sfx.star(); speak(fresh > 1 ? `Ada ${fresh} stiker baru! Tempel di papan, yuk!` : "Ada stiker baru! Tempel di papan, yuk!"); });
    } else if (!d.album.length){
      this.time.delayedCall(500, () => speak("Tarik stiker ke papan, yuk!"));
    }
    if (this.count && !d.album.length) this.dragHint();
    onResize(this, () => { this.saveAlbum(); this.scene.restart(); });
  }

  // ---------- stiker ----------
  sticker(i, h){
    const S = stickerAt(i);
    const c = this.add.container(0, 0);
    const img = fit(this.add.image(0, 0, S.k), h * 0.78);
    if (img.displayWidth > h * 0.95) fit(img, h * 0.78 * h * 0.95 / img.displayWidth);
    const w = img.displayWidth + h * 0.18, hh = img.displayHeight + h * 0.18, r = Math.min(w, hh) * 0.3;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.18); g.fillRoundedRect(-w / 2 + h * 0.04, -hh / 2 + h * 0.06, w, hh, r);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -hh / 2, w, hh, r);
    g.lineStyle(Math.max(1.5, h * 0.015), 0xD8E6F0, 1); g.strokeRoundedRect(-w / 2, -hh / 2, w, hh, r);
    c.add([g, img]);
    // Jangan pakai c.w: setPosition() milik Phaser mengisi ulang c.w dengan 0, sehingga stiker tak bisa disentuh.
    c.img = img; c.si = i; c.bw = w; c.bh = hh;
    c.setSize(w, hh);
    return c;
  }

  place(i, x, y, s = 1, r = 0, fx = true){
    const { U } = unit(this);
    const base = U * 17;
    const c = this.sticker(i, base).setPosition(x, y).setAngle(r).setDepth(40);
    c.ss = s; c.setScale(s);
    if (this.trayTop) this.keepIn(c);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, c.bw, c.bh), Phaser.Geom.Rectangle.Contains);
    c.on("pointerdown", p => this.startDrag(c, p, false));
    this.placed.push(c);
    if (fx){
      if (this.hint){ this.hint.destroy(); this.hint = null; }
      c.setScale(s * 1.35);
      this.tweens.add({ targets: c, scale: s, duration: 320, ease: "Bounce.easeOut" });
      sfx.pop(); burst(this, x, y, U, PARTY[i % PARTY.length], 8);
      if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
    }
    return c;
  }

  // Stiker utuh di dalam papan: tidak terpotong tepi layar dan tidak masuk ke laci.
  keepIn(c){
    const { W, U } = unit(this);
    const hw = c.bw * (c.ss || 1) / 2, hh = c.bh * (c.ss || 1) / 2;
    c.x = Phaser.Math.Clamp(c.x, hw + U, W - hw - U);
    c.y = Phaser.Math.Clamp(c.y, hh + U, Math.max(hh + U, this.trayTop - hh * 0.6));
  }

  unstick(c){
    const { U } = unit(this);
    this.placed = this.placed.filter(o => o !== c);
    this.tweens.killTweensOf(c);
    sfx.whoosh(); dust(this, c.x, c.y, U * 12, 6);
    this.tweens.add({ targets: c, scale: 0, angle: c.angle + 180, alpha: 0, duration: 260, ease: "Back.easeIn", onComplete: () => c.destroy() });
  }

  saveAlbum(){
    const W = this.boardW || unit(this).W;
    const d = data(this.game);
    d.album = this.placed.filter(c => c.active).map(c => ({ i: c.si, x: +(c.x / W).toFixed(4), y: +(c.y / this.boardH).toFixed(4), s: c.ss, r: Math.round(Phaser.Math.Clamp(c.angle, -30, 30)) }));
    saveNow(this.game);
  }

  // ---------- laci stiker di bawah ----------
  drawTray(top, h){
    const { W, U } = unit(this);
    const g = this.add.graphics().setDepth(60);
    g.fillStyle(0x000000, 0.12); g.fillRoundedRect(U * 1, top + U * 1.5, W - U * 2, h, U * 5);
    g.fillStyle(0xFFE3C2, 1); g.fillRoundedRect(U * 1, top + U * 0.5, W - U * 2, h, U * 5);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(U * 1, top + U * 0.5, W - U * 2, h, U * 5);
    g.fillStyle(0xFFD6A8, 1);
    for (let x = U * 6; x < W - U * 4; x += U * 8) g.fillCircle(x, top + U * 3, U * 0.9);
    this.trayItems = [];
    if (!this.count){
      // Belum ada stiker: Mars mengajak bermain dulu.
      const b = iconButton(this, W / 2, top + h * 0.55, Math.min(h * 0.62, U * 18), "iconPlay", COLOR.oranye, () => goTo(this, "city")).setDepth(61);
      this.tweens.add({ targets: b, scale: 1.1, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return;
    }
    const arrow = U * 11, room = W - U * 6 - arrow * 2;
    // Paling sedikit empat stiker per halaman, supaya di HP tegak tidak terlalu banyak halaman.
    const slot = Math.min(h * 0.74, U * 20, room / (4 * 1.08));
    const per = Math.max(1, Math.floor(room / (slot * 1.08) + 0.01));
    this.per = per; this.slot = slot; this.trayY = top + U * 0.5 + h * 0.52;
    const pages = Math.ceil(this.count / per);
    if (pages > 1){
      this.prev = iconButton(this, U * 2 + arrow * 0.6, this.trayY, arrow, "iconPlay", COLOR.biru, () => this.showPage(this.page - 1)).setDepth(62);
      this.prev.list[1].setFlipX(true);
      this.next = iconButton(this, W - U * 2 - arrow * 0.6, this.trayY, arrow, "iconPlay", COLOR.biru, () => this.showPage(this.page + 1)).setDepth(62);
    }
    this.pages = pages;
    // Buka halaman terakhir: stiker terbaru ada di sana.
    this.showPage(pages - 1);
  }

  showPage(n){
    const { W, U } = unit(this);
    n = (n + this.pages) % this.pages;
    this.page = n;
    this.trayItems.forEach(o => o.destroy());
    this.trayItems = [];
    const start = n * this.per, end = Math.min(this.count, start + this.per);
    const shown = end - start, span = shown * this.slot * 1.08;
    for (let k = 0; k < shown; k++){
      const i = this.ids[start + k];
      const c = this.sticker(i, this.slot).setDepth(61);
      c.setPosition(W / 2 - span / 2 + (k + 0.5) * this.slot * 1.08, this.trayY).setAngle((k % 2 ? 1 : -1) * 4);
      c.setInteractive(new Phaser.Geom.Rectangle(0, 0, c.bw, c.bh), Phaser.Geom.Rectangle.Contains);
      c.on("pointerdown", p => this.fromTray(i, c, p));
      c.setScale(0);
      this.tweens.add({ targets: c, scale: 1, duration: 300, delay: k * 50, ease: "Back.easeOut" });
      // Sesekali stiker di laci melambai supaya anak tergoda menariknya.
      this.tweens.add({ targets: c, angle: { from: c.angle, to: -c.angle }, duration: 900 + k * 70, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 300 });
      this.trayItems.push(c);
    }
    if (this.pages > 1) sfx.swoosh();
  }

  // ---------- menarik dan melepas ----------
  fromTray(i, slotObj, p){
    if (this.drag) return;
    const { U } = unit(this);
    sfx.tap();
    this.tweens.add({ targets: slotObj, scale: 0.85, duration: 90, yoyo: true });
    const c = this.place(i, p.x, p.y, 1, Phaser.Math.Between(-12, 12), false);
    this.placed.pop();
    c.setDepth(500).setScale(0.6);
    this.tweens.add({ targets: c, scale: 1.18, duration: 160, ease: "Back.easeOut" });
    this.drag = { c, dx: 0, dy: -U * 4, fromTray: true, x0: p.x, y0: p.y, t0: this.time.now };
    c.y = p.y - U * 4;
    this.mars.lookAt(p.x); this.kid.lookAt(p.x);
    if (this.hint){ this.hint.destroy(); this.hint = null; }
  }

  startDrag(c, p){
    if (this.drag) return;
    this.tweens.killTweensOf(c);
    if (c.busy){
      // Stiker sedang beraksi: hentikan aksinya dan kembalikan ke tempatnya dulu, baru ditarik.
      c.playId = (c.playId || 0) + 1; c.busy = false;
      if (c.proxy){ c.proxy.stop(); c.proxy = null; }
      const S = stickerAt(c.si); if (S.h) c.img.setTexture(S.k);
      if (c.home){ c.setPosition(c.home.x, c.home.y); c.angle = c.home.a; }
    }
    c.__hop = false; c.setScale(c.ss);
    c.setDepth(500);
    this.drag = { c, dx: c.x - p.x, dy: c.y - p.y, fromTray: false, x0: p.x, y0: p.y, t0: this.time.now };
    this.tweens.add({ targets: c, scale: c.ss * 1.12, duration: 120, ease: "Quad.easeOut" });
  }

  moveDrag(p){
    const dr = this.drag;
    if (!dr || !p.isDown) return;
    const { U } = unit(this);
    dr.c.setPosition(p.x + dr.dx, p.y + dr.dy);
    // Stiker sedikit miring mengikuti arah tarikan, seperti kertas yang dibawa.
    const vx = p.x - (dr.lx ?? p.x); dr.lx = p.x;
    dr.c.angle += (Phaser.Math.Clamp(vx * 0.6, -14, 14) - dr.c.angle) * 0.2;
    if (Math.hypot(p.x - dr.x0, p.y - dr.y0) > U * 2.5) dr.moved = true;
    this.mars.lookAt(p.x); this.kid.lookAt(p.x);
  }

  endDrag(p){
    const dr = this.drag;
    if (!dr) return;
    this.drag = null;
    const { W, U } = unit(this);
    const c = dr.c;
    c.setDepth(40);
    if (!dr.fromTray && !dr.moved && this.time.now - dr.t0 < 400){
      this.tweens.add({ targets: c, scale: c.ss, duration: 120 });
      this.play(c);
      return;
    }
    if (dr.fromTray && !dr.moved){
      // Anak hanya mengetuk stiker di laci: stiker terbang sendiri ke tempat kosong di papan.
      this.flyToBoard(c);
      return;
    }
    if (c.y > this.trayTop - U * 3){
      // Kembali ke laci.
      if (dr.fromTray){ this.tweens.add({ targets: c, scale: 0, alpha: 0, duration: 200, onComplete: () => c.destroy() }); sfx.soft(); }
      else { this.unstick(c); this.saveAlbum(); }
      return;
    }
    c.ss = c.ss || 1;
    this.keepIn(c);
    if (dr.fromTray){
      this.placed.push(c);
      c.setScale(c.ss * 1.35);
      this.tweens.add({ targets: c, scale: c.ss, duration: 320, ease: "Bounce.easeOut" });
      sfx.pop(); burst(this, c.x, c.y, U, PARTY[c.si % PARTY.length], 10);
      if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
      this.cheer(c);
    } else {
      this.tweens.add({ targets: c, scale: c.ss, duration: 220, ease: "Back.easeOut" });
      sfx.tap();
    }
    this.saveAlbum();
  }

  // Cari tempat paling lapang di papan (jauh dari stiker lain, Mars dan Super L), lalu terbangkan stiker ke sana.
  freeSpot(){
    const { W, U } = unit(this);
    const others = this.placed.filter(o => o.active).map(o => [o.x, o.y]).concat([[this.mars.x, this.mars.y - this.mars.rigH * 0.5], [this.kid.x, this.kid.y - this.kid.rigH * 0.5]]);
    let best = null, bestD = -1;
    for (let k = 0; k < 24; k++){
      const x = Phaser.Math.Between(U * 12, W - U * 12), y = Phaser.Math.Between(U * 24, Math.max(U * 26, this.trayTop - U * 12));
      const d = others.length ? Math.min(...others.map(([ox, oy]) => Math.hypot(ox - x, oy - y))) : 1e9;
      if (d > bestD){ bestD = d; best = { x, y }; }
    }
    return best;
  }
  flyToBoard(c){
    const { U } = unit(this);
    const to = this.freeSpot();
    const x0 = c.x, y0 = c.y, top = Math.min(y0, to.y) - U * 18, t = { k: 0 }, spin = Phaser.Math.Between(-12, 12);
    this.tweens.killTweensOf(c);
    this.placed.push(c);
    c.busy = true; c.setDepth(500); c.home = null;
    sfx.whoosh();
    this.mars.lookAt(to.x); this.kid.lookAt(to.x);
    c.proxy = this.tweens.add({ targets: t, k: 1, duration: 560, ease: "Sine.easeInOut",
      onUpdate: () => {
        const k = t.k, q = 1 - k;
        c.x = q * q * x0 + 2 * q * k * ((x0 + to.x) / 2) + k * k * to.x;
        c.y = q * q * y0 + 2 * q * k * top + k * k * to.y;
        c.angle = spin + Math.sin(k * Math.PI) * 25;
        c.setScale(c.ss * (1 + Math.sin(k * Math.PI) * 0.3));
      },
      onComplete: () => {
        c.proxy = null; c.busy = false; c.setDepth(40); c.angle = spin;
        if (!c.active) return;
        c.setScale(c.ss * 1.35);
        this.tweens.add({ targets: c, scale: c.ss, duration: 320, ease: "Bounce.easeOut" });
        sfx.pop(); burst(this, c.x, c.y, U, PARTY[c.si % PARTY.length], 10);
        if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
        this.cheer(c); this.saveAlbum();
      } });
  }

  cheer(c){
    const n = this.placed.length;
    if (n === 1 || n % 4 === 0){
      this.mars.react("happy"); this.time.delayedCall(150, () => this.kid.jump(this.kid.rigH * 0.22, { face: "happy", quiet: true }));
      sfx.giggle();
    } else if (Math.random() < 0.5) this.mars.react("wow");
    this.time.delayedCall(250, () => speak(stickerAt(c.si).n + "!"));
  }

  // ---------- stiker hidup saat disentuh ----------
  play(c){
    if (c.busy) return;
    c.busy = true;
    const { U } = unit(this);
    const S = stickerAt(c.si), s = c.ss, x = c.x, y = c.y, a = c.angle;
    // Nomor putaran: kalau anak keburu menarik stiker yang sedang beraksi, sisa aksinya tidak boleh menariknya kembali.
    const id = c.playId = (c.playId || 0) + 1;
    c.home = { x, y, a };
    const done = () => { if (c.playId !== id) return; c.busy = false; if (!c.active) return; c.setScale(s); c.setPosition(x, y); c.angle = a; if (S.h) c.img.setTexture(S.k); };
    speak(S.n);
    const sq = [{ scaleX: s * 1.15, scaleY: s * 0.85, duration: 90 }, { scaleX: s, scaleY: s, duration: 260, ease: "Back.easeOut" }];
    switch (S.a){
      case "cat": case "duck":
        if (S.h) c.img.setTexture(S.h);
        S.a === "duck" ? sfx.quack() : sfx.meow();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 7, scaleX: s * 0.92, scaleY: s * 1.1, duration: 200, ease: "Quad.easeOut" },
          { y, scaleX: s, scaleY: s, duration: 200, ease: "Quad.easeIn" },
          { angle: a - 8, duration: 90 }, { angle: a + 8, duration: 120 }, { angle: a, duration: 90 }
        ], onComplete: () => this.time.delayedCall(500, done) });
        break;
      case "fruit":
        sfx.yum();
        this.tweens.chain({ targets: c, tweens: [...sq, { angle: a + 360, duration: 420, ease: "Back.easeOut" }], onComplete: done });
        break;
      case "ball":
        sfx.boing();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 12, duration: 220, ease: "Quad.easeOut" }, { y, duration: 220, ease: "Quad.easeIn" },
          { scaleX: s * 1.2, scaleY: s * 0.8, duration: 70 }, { scaleX: s, scaleY: s, duration: 70 },
          { y: y - U * 5, duration: 160, ease: "Quad.easeOut" }, { y, duration: 160, ease: "Quad.easeIn", onComplete: () => sfx.boing() }
        ], onComplete: done });
        break;
      case "balloon":
        sfx.giggle();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 10, angle: a + 10, duration: 500, ease: "Sine.easeOut" },
          { angle: a - 10, duration: 400, ease: "Sine.easeInOut" },
          { y, angle: a, duration: 500, ease: "Sine.easeIn" }
        ], onComplete: done });
        break;
      case "fly": {
        sfx.chirp();
        const t = { k: 0 };
        c.proxy = this.tweens.add({ targets: t, k: 1, duration: 1100, ease: "Sine.easeInOut", onUpdate: () => {
          const q = t.k * Math.PI * 2;
          c.setPosition(x + Math.sin(q) * U * 9, y + Math.sin(q * 2) * U * 4);
          c.angle = a + Math.cos(q) * 15;
          c.scaleX = s * (0.8 + 0.2 * Math.abs(Math.cos(q * 6)));
        }, onComplete: done });
        break;
      }
      case "engine":
        sfx.whistle();
        for (let k = 0; k < 4; k++) this.time.delayedCall(k * 180, () => {
          const puff = this.add.circle(c.x - U * 3, c.y - U * 7, U * 2, 0xffffff, 0.9).setDepth(41);
          this.tweens.add({ targets: puff, y: puff.y - U * 8, scale: 2, alpha: 0, duration: 700, onComplete: () => puff.destroy() });
        });
        this.tweens.chain({ targets: c, tweens: [
          { x: x + U * 9, duration: 450, ease: "Sine.easeInOut" }, { x, duration: 450, ease: "Sine.easeInOut" }
        ], onComplete: done });
        break;
      case "tree": {
        sfx.thud(0.6);
        const f = fit(this.add.image(x + U * 3, y - U * 2, "fruit_jeruk"), U * 4).setDepth(41);
        this.tweens.add({ targets: f, y: y + U * 8, angle: 180, duration: 500, ease: "Bounce.easeOut", onComplete: () => this.tweens.add({ targets: f, alpha: 0, delay: 400, duration: 300, onComplete: () => f.destroy() }) });
        this.tweens.chain({ targets: c, tweens: [{ angle: a - 7, duration: 120 }, { angle: a + 7, duration: 160 }, { angle: a, duration: 140 }], onComplete: done });
        break;
      }
      case "cloud":
        sfx.whoosh();
        this.tweens.chain({ targets: c, tweens: [{ scaleX: s * 1.25, scaleY: s * 0.85, duration: 160 }, { scaleX: s * 0.9, scaleY: s * 1.1, duration: 160 }, { scaleX: s, scaleY: s, duration: 220, ease: "Back.easeOut" }], onComplete: done });
        break;
      case "kid":
        sfx.giggle();
        this.tweens.chain({ targets: c, tweens: [{ y: y - U * 8, duration: 220, ease: "Quad.easeOut" }, { y, duration: 220, ease: "Quad.easeIn" }, ...sq], onComplete: done });
        break;
      default:
        sfx.star(); burst(this, x, y, U, PARTY[c.si % PARTY.length], 8);
        this.tweens.add({ targets: c, angle: a + 360, duration: 600, ease: "Back.easeOut", onComplete: done });
    }
  }

  // Tangan petunjuk: dari laci ke papan, berulang, sampai anak menarik stiker pertama.
  dragHint(){
    const { W, U } = unit(this);
    const from = this.trayItems[0];
    if (!from) return;
    const h = this.add.container(0, 0).setDepth(600);
    const f = this.add.graphics();
    f.fillStyle(0xffffff, 1); f.lineStyle(U * 0.7, COLOR.garis, 1);
    f.fillRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2); f.strokeRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2);
    f.fillRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3); f.strokeRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3);
    h.add(f);
    this.hint = h;
    const loop = () => {
      if (!h.active) return;
      h.setPosition(from.x, from.y).setAlpha(1);
      this.tweens.chain({ targets: h, tweens: [
        { scale: 0.85, duration: 200, yoyo: true },
        { x: W * 0.4, y: this.trayTop * 0.5, duration: 900, ease: "Sine.easeInOut" },
        { alpha: 0, duration: 300, delay: 200 }
      ], onComplete: () => this.time.delayedCall(500, loop) });
    };
    this.time.delayedCall(800, loop);
  }

  ujiStatus(){ if (!this.placed) return "album memuat"; return `album stiker=${this.count} tempel=${this.placed.length} halaman=${this.page + 1}/${this.pages || 0} sentuh=${this.pd} kena=${this.over} tarik=${this.drag ? 1 : 0}`; }
  // ?bot=1: tempel beberapa stiker lalu sentuh satu per satu.
  ujiBot(){
    if (this.__botStarted || !this.count || params.get("bot") !== "1") return;
    this.__botStarted = true;
    const { W } = unit(this);
    const n = Math.min(this.count, 6);
    for (let k = 0; k < n; k++) this.time.delayedCall(400 + k * 500, () => {
      const c = this.place(this.ids[this.count - 1 - k], W * (0.12 + 0.13 * k), this.trayTop * (0.3 + 0.35 * (k % 2)), 1, (k % 2 ? 8 : -8));
      this.cheer(c); this.saveAlbum();
    });
    for (let k = 0; k < n; k++) this.time.delayedCall(400 + n * 500 + k * 900, () => { const c = this.placed[this.placed.length - n + k]; c && this.play(c); });
    // Jalur sentuhan yang sama dengan jari: tarik stiker dari laci ke papan, lalu tarik satu stiker kembali ke laci.
    const t0 = 400 + n * 1400 + 600;
    const path = (pts, k0) => pts.forEach((p, j) => this.time.delayedCall(k0 + j * 60, () => {
      const q = { x: p[0], y: p[1], isDown: j < pts.length - 1 };
      if (j === 0) p[2](q); else if (j < pts.length - 1) this.moveDrag(q); else this.endDrag(q);
    }));
    this.time.delayedCall(t0, () => {
      const slot = this.trayItems[0]; if (!slot) return;
      const pts = [[slot.x, slot.y, q => this.fromTray(slot.si, slot, q)]];
      for (let j = 1; j <= 10; j++) pts.push([Phaser.Math.Linear(slot.x, W * 0.5, j / 10), Phaser.Math.Linear(slot.y, this.trayTop * 0.45, j / 10)]);
      path(pts, 0);
    });
    this.time.delayedCall(t0 + 1500, () => {
      const c = this.placed[0]; if (!c) return;
      const pts = [[c.x, c.y, q => this.startDrag(c, q)]];
      for (let j = 1; j <= 10; j++) pts.push([c.x, Phaser.Math.Linear(c.y, this.trayY, j / 10)]);
      path(pts, 0);
    });
  }
}
