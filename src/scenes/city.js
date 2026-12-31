// Kota Jeruk: layar utama untuk memilih permainan.
// Jalan pasir berkelok melewati delapan tempat bermain. Setiap tempat memperlihatkan permainannya (bebek berenang,
// kereta berjalan, balon melayang), jadi anak yang belum bisa membaca langsung tahu isinya.
// Ketuk sekali: tempat itu bereaksi, namanya diucapkan, Mars dan Super L berjalan ke sana, dan muncul gelembung main.
// Ketuk lagi (tempatnya atau gelembungnya): masuk permainan. Dua langkah ini mencegah masuk tanpa sengaja.
import { starJar } from "../core/starjar.js";
import { unit, sky, fit, COLOR, holdButton, burst, starCounter, onResize, FONT, tapGuard, hintHand, iconButton, text, puck, darker, hudY, hudS, hudXR, HUD } from "../core/ui.js";
import { sfx, speak, setPrefs, startMusic, pick, hush, setWorldTheme, waveSwell } from "../core/audio.js";
import { world2Shown, currentWorld } from "../core/world.js";
import { loadBeachThen, beachBroken, dropBeachExtras } from "../core/beachart.js";
import { beachGround, palms, castleDecor, gulls, crabs, shellPop, boatButton } from "./beach.js";
import { data, saveNow } from "../core/progress.js";
import { DECOR, unlockedDecor, reset, MISSIONS, ALL_MISSIONS } from "../core/save.js";
import { MISSION_INFO } from "../core/missions.js";
import { PALETTE } from "../core/art.js";
import { rig, goTo, wipeIn, sway, breathe, grass, bird, leaves, drifting } from "../core/anim.js";
import { landmark } from "./landmarks.js";
import { UJI, params } from "../core/testbot.js";
import { installState, promptInstall, isIOS } from "../core/install.js";
import { surpriseBalloons } from "../core/juice.js";
import { confettiRain, popper, rocket, skyShow, bunting, twinkles, flyIn, dance } from "../core/party.js";
import { LEVELS, unlockedLevel } from "../core/levels.js";
import { ownedStickers } from "../core/stickers.js";
import { isOpen, starsNeed, chestsReady } from "../core/adventure.js";
import { isKidHero } from "../core/hero.js";
import { wearHat } from "../core/hats.js";
import { tickle } from "../core/tickle.js";
import { giftCover, lockedTap, unlockHouse, chestButton, bossInSky } from "./cityAdventure.js";
import { wardrobeButton } from "./wardrobe.js";
import { restDue, restBreak } from "../core/rest.js";
import { idleHint } from "../core/round.js";

// Letak tempat bermain (bagian dari lebar dan tinggi layar), urut sepanjang jalan.
// Titik pulau dibuat otomatis untuk berapa pun misinya: jalan berkelok (ular) dari depan ke belakang.
const landscapeRows = n => n > 12 ? 3 : 2;
function citySpots(n, landscape, topMin = 0){
  const out = [];
  if (landscape){
    // Banyak tempat (lebih dari 12): tiga baris, supaya tiap tempat lebih besar dan bagian tengah layar tidak kosong.
    const nr = landscapeRows(n), per = Math.ceil(n / nr), rows = nr === 3 ? [0.9, 0.72, 0.54] : [0.86, 0.57];
    for (let i = 0; i < n; i++){
      const r = Math.floor(i / per), k = i % per, cnt = r < nr - 1 ? per : n - per * (nr - 1);
      const t = cnt > 1 ? k / (cnt - 1) : 0.5, x = 0.08 + 0.84 * (r % 2 ? 1 - t : t);
      out.push([x, rows[r] + (k % 2 ? 0.02 : 0) * (r % 2 ? -1 : 1)]);
    }
    return out;
  }
  const cols = n > 10 ? 3 : 2, xs = cols === 3 ? [0.18, 0.5, 0.82] : [0.27, 0.73], rows = Math.ceil(n / cols);
  // topMin: batas atas baris pertama (di bawah Kapal Super dan papannya), sebagai bagian dari tinggi layar.
  let step = rows > 1 ? Math.min(0.16, 0.53 / (rows - 1)) : 0, y0 = 0.91 - (rows - 1) * step;
  if (y0 < topMin){ y0 = Math.min(topMin, 0.91); step = rows > 1 ? (0.91 - y0) / (rows - 1) : 0; }
  for (let i = 0; i < n; i++){
    const r = Math.floor(i / cols), k = i % cols;
    out.push([xs[r % 2 ? cols - 1 - k : k], y0 + r * step]);
  }
  return out;
}

export class City extends Phaser.Scene {
  constructor(){ super("city"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    // Dunia 2 (Pantai Ceria): gambar pantai dimuat dulu bila belum ada, lalu layar dibuka ulang.
    // Kota Jeruk cukup memuat Kapal Super; Home Pantai memuat semua gambar pantai. Bila gambar gagal dimuat,
    // beachBroken membuat anak tetap di Kota Jeruk tanpa kapal.
    const world = this.world = currentWorld(this.game, d);
    this.game.registry.set("world", world);
    const w2 = world2Shown() && !beachBroken(this.game);
    if (w2 && loadBeachThen(this, world === 2 ? "full" : "boat")){ sky(this, COLOR.biruMuda, 0xFFF4E0); return; }
    if (world === 1) dropBeachExtras(this);
    this.game.registry.set("curWorld", world);
    setWorldTheme(world);
    const beach = world === 2;
    this.lastCraneTalk = 0; this.resting = false;
    this.sel = -1; this.walking = false; this.entering = false; this.__botStarted = false;
    wipeIn(this);
    startMusic();
    sky(this, beach ? 0x7FD8F0 : COLOR.biruMuda, beach ? 0xFFF4D6 : 0xFFF4E0);

    // Matahari "bernapas" dan bergoyang pelan; disentuh: berputar sambil tertawa.
    const sunBox = this.add.container(W - U * 15, U * 28);
    const sun = fit(this.add.image(0, 0, "sun"), U * 20).setInteractive({ useHandCursor: true });
    sunBox.add(sun);
    breathe(this, sunBox, 0.05, 1400); sway(this, sunBox, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    const clouds = [];
    [[0.1, 12, 9, 0.7, 1.2], [0.45, 19, 12, 0.95, 2.6], [0.75, 10, 8, 0.65, 1], [0.95, 24, 10, 0.9, 2]].forEach(([fx, fy, sz, al, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(al).setInteractive();
      c.speed = sp; clouds.push(c);
      c.on("pointerdown", () => { sfx.pop(); this.tweens.add({ targets: c, scaleX: c.scaleX * 1.25, scaleY: c.scaleY * 0.8, duration: 120, yoyo: true }); });
    });
    drifting(this, clouds, U);
    if (!beach){
      this.time.delayedCall(1800, () => bird(this, U, U * (10 + Math.random() * 12)));
      this.time.addEvent({ delay: 8000, loop: true, callback: () => bird(this, U, U * (8 + Math.random() * 14)) });
    }

    // Tanah: bukit di cakrawala, padang rumput dengan bercak terang.
    const horizon = landscape ? H * 0.3 : H * 0.27;
    if (beach) beachGround(this, horizon);
    else {
      // Bukit jauh berlapis (makin jauh makin pucat), lalu padang rumput bergradien: gelap di cakrawala, terang di depan,
      // dengan bercak rumput yang makin kecil ke arah cakrawala supaya terasa dalam (2.5D).
      const g = this.add.graphics();
      g.fillStyle(0xBDE8A6, 1); g.fillEllipse(W * 0.7, horizon + U * 2, W * 0.9, U * 22);
      g.fillStyle(0x9ADB7E, 1); g.fillEllipse(W * 0.15, horizon + U * 5, W * 0.7, U * 22); g.fillEllipse(W * 0.95, horizon + U * 5, W * 0.6, U * 18);
      const gk = "ground_" + Math.round(W) + "_" + Math.round(H) + "_" + Math.round(horizon);
      if (!this.textures.exists(gk)){
        const cv = document.createElement("canvas"); cv.width = 4; cv.height = Math.max(2, Math.round(H - horizon - U * 6));
        const ctx = cv.getContext("2d"), gr = ctx.createLinearGradient(0, 0, 0, cv.height);
        gr.addColorStop(0, "#63BE52"); gr.addColorStop(0.35, "#7ED36B"); gr.addColorStop(1, "#97E07F");
        ctx.fillStyle = gr; ctx.fillRect(0, 0, cv.width, cv.height); this.textures.addCanvas(gk, cv);
      }
      this.add.image(0, horizon + U * 6, gk).setOrigin(0).setDisplaySize(W, H - horizon - U * 6);
      g.fillStyle(0x63BE52, 1); g.fillEllipse(W * 0.5, horizon + U * 7, W * 1.2, U * 8);
      const gp = this.add.graphics();
      for (let i = 0; i < 16; i++){
        const t = ((i * 0.61) % 1), y = horizon + U * 10 + t * (H - horizon - U * 10), k = 0.45 + t * 0.9;
        gp.fillStyle(0xB2E894, 0.4 + t * 0.25); gp.fillEllipse(((i * 0.37) % 1) * W, y, U * 16 * k, U * 4.6 * k);
      }
    }

    // Hiasan kota di cakrawala: terbuka setiap 5 bintang; yang belum terbuka berupa derek pembangunan.
    const open = unlockedDecor(d.stars);
    const fresh = this.game.registry.get("newDecor");
    this.game.registry.set("newDecor", false);
    for (let i = 0; i < DECOR.length; i++){
      // Kapal Super di kanan cakrawala: hiasan digeser supaya tidak tertutup kapal.
      const x = W * (0.06 + i * ((w2 ? 0.7 : 0.88) / (DECOR.length - 1))), y = horizon + U * 2;
      const isNew = fresh && i === open - 1;
      const obj = beach ? castleDecor(this, i, x, y, i < open) : i < open ? this.decor(i, x, y, U) : this.crane(x, y, U);
      if (isNew){ obj.setScale(0.01); this.time.delayedCall(700, () => {
        this.tweens.add({ targets: obj, scale: obj.baseScale, duration: 600, ease: "Back.easeOut" });
        burst(this, x, y - U * 8, U, COLOR.kuning, 14); sfx.star();
        speak(beach ? "Hore! Ada istana pasir baru di Pantai Ceria!" : "Hore! Kota Jeruk punya " + DECOR[i] + " baru!");
      }); }
    }

    // Ukuran pulau tempat bermain dan titik-titiknya.
    // Yang tampil hanya tempat yang sudah terbuka ditambah SATU kado berikutnya (bukan sepuluh kado ungu berjajar).
    // Makin sedikit tempat, makin besar ukurannya, jadi lebih mudah dipilih jari kecil.
    // Di Pantai Ceria, Antar Tukik ke Laut ikut menjadi tempat bermain terakhir di jalan (selalu terbuka),
    // supaya letaknya diatur bersama tempat lain dan tidak pernah menimpa tempat bermain lain.
    const M = this.M = beach ? ALL_MISSIONS : MISSIONS;
    const opened = i => M[i] === "penyu" || isOpen(d, i);
    const vis = []; let nextGift = -1;
    M.forEach((m, i) => { if (opened(i)) vis.push(i); else if (nextGift < 0) nextGift = i; });
    if (nextGift >= 0) vis.push(nextGift);
    vis.sort((a, b) => a - b);
    this.vis = vis; this.slot = {}; vis.forEach((i, k) => { this.slot[i] = k; });
    const N = vis.length, per = Math.ceil(N / (landscape ? landscapeRows(N) : 2));
    const s = landscape ? Math.min(W * Math.min(0.105, 0.62 / per), H * (landscapeRows(N) === 3 ? 0.15 : 0.19))
      : Math.min(W * (N > 10 ? 0.19 : 0.22), H * (N > 12 ? 0.1 : 0.105));
    this.s = s;
    // Baris pertama selalu di bawah Kapal Super, papan tidurnya dan kotak sentuhnya, supaya tak ada yang saling menimpa.
    const boatSize = Math.max(U * (landscape ? 18 : 22), 84), boatBottom = horizon + U * 6 + Math.max(U * 4.7, boatSize * 0.15);
    const topMin = w2 && !landscape ? (boatBottom + U * 2 + s * 0.85) / H : 0;
    const spots = citySpots(N, landscape, topMin).map(([fx, fy]) => ({ x: W * fx, y: H * fy }));
    // Ukuran gambar tempat bermain: bila baris jalan rapat (banyak tempat di HP tegak), gambarnya sedikit diperkecil
    // supaya tiap tempat punya ruang napas dan tidak saling menimpa. Kotak sentuh dan jalan tetap memakai ukuran s.
    const rowGap = spots.length > 1 ? Math.min(...spots.slice(1).map((p, k) => Math.abs(p.y - spots[k].y)).filter(v => v > 1)) : H;
    const sa = this.sa = landscape ? s : Math.min(s, rowGap * 0.85);
    // Celah mendatar terkecil antara dua tempat bermain di baris yang sama (untuk letak jagoan).
    const dxs = spots.slice(1).map((p, k) => Math.abs(p.y - spots[k].y) < s * 0.3 ? Math.abs(p.x - spots[k].x) : 0).filter(v => v > 1);
    this.gap = dxs.length ? Math.min(...dxs) : s * 2;
    this.spots = spots;
    // Jalan lewat di depan setiap pulau; tokoh berdiri di jalan, di kiri dan kanan tempat bermain.
    const roadOff = s * 0.32;
    const knots = spots.map(p => new Phaser.Math.Vector2(p.x, p.y + roadOff));
    const first = knots[0], last = knots[knots.length - 1];
    knots.unshift(new Phaser.Math.Vector2(-s * 0.6, first.y + (landscape ? 0 : s * 0.1)));
    // Ujung jalan keluar di tepi terdekat tempat terakhir, supaya jalan tidak balik melintas di bawah baris terakhir.
    knots.push(new Phaser.Math.Vector2(last.x > W / 2 ? W + s * 0.6 : -s * 0.6, last.y - (landscape ? s * 0.1 : 0)));
    this.road = new Phaser.Curves.Spline(knots);
    this.knotN = knots.length;
    this.roadLen = this.road.getLength();
    this.drawRoad(s, U, beach);

    // Semua tempat bermain.
    this.recIdx = this.recommend(d);
    const seen = d.openSeen; this.freshOpen = [];
    this.marks = M.map((m, i) => {
      if (!(i in this.slot)) return null;
      const p = spots[this.slot[i]];
      const c = landmark(this, m, p.x, p.y, sa).setDepth(10 + p.y / H * 10);
      // Lencana angka di depan pulau = level terbaru yang terbuka; bintang bila semua level sudah selesai.
      // Tempat yang belum terbuka ditutup kado; tempat yang pernah dimainkan tidak pernah dikunci.
      // Kado yang baru boleh dibuka (belum pernah dilihat terbuka) tetap dipasang dulu, lalu dibuka dengan animasi.
      const open = opened(i), fresh = open && seen && m !== "penyu" && !seen.includes(m);
      if (open && !fresh) c.add(this.levelBadge(d.levels[m], sa));
      else giftCover(this, c, sa, open ? 0 : starsNeed(d, i));
      if (fresh) this.freshOpen.push(i);
      // Kotak sentuh dibuat lebih besar dari gambarnya, supaya mudah untuk jari kecil.
      const zh = landscape ? (landscapeRows(N) === 3 ? Math.min(s * 1.45, H * 0.15) : s * 1.45) : Math.min(s * 1.22, rowGap * 0.98);
      // Tegak: kotak sentuh tepat menutupi gambar tempat dan lencananya (dari atap sampai lencana), tanpa masuk ke baris lain.
      const z = this.add.zone(p.x, landscape ? p.y - s * 0.3 : p.y - sa * 0.27, s * 1.4, zh).setDepth(32).setInteractive({ useHandCursor: true });
      z.on("pointerdown", () => this.tapMark(i));
      c.zone = z;
      return c;
    });

    if (!seen){ d.openSeen = MISSIONS.filter((m, i) => isOpen(d, i)); saveNow(this.game); }

    // Mars dan Super L mulai di tempat terakhir dimainkan, atau di tempat yang disarankan.
    const lastM = M.indexOf(this.game.registry.get("lastMission"));
    this.at = lastM >= 0 && lastM in this.slot ? lastM : this.recIdx;
    this.u = this.knotT(this.at);
    // Jagoan pilihan anak berjalan paling depan dan dibuat besar; temannya lebih kecil, mengikuti di belakang.
    const heroKid = isKidHero(this);
    const mh = Math.min(sa * 0.95, this.gap * 0.42), kh = mh * 0.62;
    this.mh = mh;
    const sp = this.standPoints(this.u, this.u);
    const kid = rig(this, "kid", (heroKid ? sp.mars : sp.kid).x, (heroKid ? sp.mars : sp.kid).y, heroKid ? mh : kh).hitArea(52).setDepth(heroKid ? 31 : 30);
    const mars = rig(this, "mars", (heroKid ? sp.kid : sp.mars).x, (heroKid ? sp.kid : sp.mars).y, heroKid ? kh : mh).hitArea(52).setDepth(heroKid ? 30 : 31);
    this.mars = mars; this.kid = kid;
    this.hero = heroKid ? kid : mars;
    this.lead = this.hero; this.follow = heroKid ? mars : kid;
    wearHat(this, this.hero);
    // Disentuh: setiap ketukan gerakan berbeda; diketuk cepat berkali-kali jadi pusing lucu.
    const tm = tickle(this, mars, "mars"), tk = tickle(this, kid, "kid");
    mars.on("pointerdown", () => { if (!this.walking && tm()) kid.lookAt(mars.x); });
    kid.on("pointerdown", () => { if (!this.walking && tk()) mars.lookAt(kid.x); });
    // Sesekali mereka menoleh, melompat kecil, atau tempat yang disarankan melambai sendiri.
    this.time.addEvent({ delay: 3500, loop: true, callback: () => {
      if (this.resting || this.walking || this.entering) return;
      const r = Math.random();
      if (r < 0.45){ mars.lookAt(Math.random() * W); kid.lookAt(Math.random() * W); }
      else if (r < 0.6) kid.jump(kh * 0.12, { quiet: true });
      else if (r < 0.7) mars.jump(mh * 0.1, { quiet: true });
      else { mars.lookAt(mars.x); kid.lookAt(kid.x); }
    }});
    this.time.addEvent({ delay: 5000, loop: true, callback: () => {
      if (this.resting || this.walking || this.entering || this.sel >= 0) return;
      const c = this.marks[this.recIdx];
      c.hop(); burst(this, c.x, c.y - s * 0.6, U, COLOR.kuning, 6);
    }});

    // Rumput dan langit yang kosong juga bereaksi: di rumput tumbuh bunga kecil, di langit memercik bintang.
    this.flowers = [];
    this.input.on("pointerdown", (p, objs) => {
      if (objs.length || this.entering || this.chestOpen || this.resting) return;
      if (p.y > horizon + U * 8){ if (beach) shellPop(this, p.x, p.y, this.flowers); else this.flower(p.x, p.y); }
      else if (p.y > U * 18){ burst(this, p.x, p.y, U, COLOR.kuning, 7); sfx.tick(); }
    });

    // Gelembung main lama tidak dipakai lagi (sekarang sekali ketuk langsung main), tetap dibuat tersembunyi.
    this.bubble = this.makeBubble(s, U);
    // Tombol MAIN besar: satu-satunya tombol yang berdenyut, langsung masuk ke permainan yang disarankan.
    this.mainBtn = this.mainButton(U, horizon, landscape);
    this.butterfly(U, horizon);

    // Rumput bergoyang di tepi layar.
    if (beach){ palms(this, horizon); crabs(this); gulls(this, horizon); }
    else {
      for (let x = U * 6; x < W; x += Math.max(U * 26, W / 7)) grass(this, x + Math.random() * U * 6, horizon + U * 10 + Math.random() * U * 6, U, 0x5BB54E);
      leaves(this, U, { max: 4, every: 2400, bottom: H - U * 6 });
    }
    // Kapal Super: tidur sampai 50 bintang, lalu membawa anak berlayar ke dunia lain.
    if (w2) this.boat = boatButton(this, horizon, d, world, (x, y) => { this.entering = true; goTo(this, "sail", { to: beach ? 1 : 2 }, x, y); });
    // Pantai Ceria: sarang penyu di pasir membuka permainan khas pantai, dan ombak berdesir pelan di latar.
    if (beach){
      this.time.addEvent({ delay: 5200, loop: true, startAt: 2500, callback: () => { if (!this.entering) waveSwell(); } });
    }

    // Atas: penghitung bintang dan tombol orang tua (tahan 3 detik).
    this.counter = starJar(this, U * (HUD.m + 2), hudY(U), U, d.stars);
    holdButton(this, hudXR(W, U), hudY(U), hudS(U), "iconGear", 3, () => this.settings());
    if (UJI && params.get("atur") === "1") this.time.delayedCall(800, () => this.settings()); // uji: buka pengaturan
    if (UJI && params.get("lemari") === "1") this.time.delayedCall(900, () => this.hatBtn.emit("pointerdown")); // uji: buka lemari baju
    // Album Stiker: tombol bergambar kucing di samping penghitung bintang. Ada stiker baru: tombolnya memantul dan berkilau.
    const nSt = ownedStickers(d.levels, world2Shown() ? d.beach : 0).length;
    const ab = iconButton(this, U * 26, U * 26, U * 12.5, "catOrangeHappy", COLOR.merahMuda, () => {
      if (this.entering) return; this.entering = true; goTo(this, "album", null, ab.x, ab.y);
    }).setDepth(70);
    if (nSt){
      const bd = this.add.circle(U * 5.2, U * 4.2, U * 3, COLOR.oranye).setStrokeStyle(U * 0.5, COLOR.garis);
      ab.add([bd, text(this, U * 5.2, U * 4.2, String(nSt), U * 3.4)]);
    }
    if (nSt > (d.albumSeen || 0)){
      this.tweens.add({ targets: ab, scale: { from: 1, to: 1.18 }, angle: { from: -8, to: 8 }, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 1500 });
      this.time.addEvent({ delay: 1800, loop: true, startAt: 600, callback: () => { if (ab.visible) burst(this, ab.x, ab.y, U, COLOR.merahMuda, 6); } });
    } else this.time.addEvent({ delay: 6000, loop: true, callback: () => this.tweens.add({ targets: ab, angle: { from: -10, to: 10 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => { ab.angle = 0; } }) });

    // Peti harta dan tombol topi di bar atas; Awan Cemberut (bos mini) di langit.
    this.chestBtn = chestButton(this, U * 26, U * 26, U * 12.5, () => this.hero);
    this.hatBtn = wardrobeButton(this, U * 26, U * 26, U * 11, () => this.hero);
    // Album, peti dan lemari topi masuk ke satu tas di bar atas, supaya bar atas tidak penuh ikon yang membingungkan.
    this.bag = this.bagDrawer(U, [ab, this.chestBtn, this.hatBtn], nSt > (d.albumSeen || 0));
    const by = (U * 17 + horizon) / 2, bS = Math.min(U * 22, (horizon - U * 17) * 1.45);
    this.boss = bossInSky(this, W * (landscape ? 0.34 : 0.2), by, Math.min(bS, W * 0.3));

    const paraded = this.party(U, horizon, s, sp);
    if (this.freshOpen.length) this.time.delayedCall(paraded ? 1100 + this.vis.length * 110 : 900, () => this.openFresh());

    const firstVisit = !this.game.registry.get("cityVisited");
    this.game.registry.set("cityVisited", true);
    if (firstVisit && !fresh){
      this.time.delayedCall(500, () => speak(beach ? "Ini Pantai Ceria! Ketuk tombol oranye yang besar untuk main!" : "Ini Kota Jeruk! Ketuk tombol oranye yang besar untuk main!"));
      this.pointMain();
    }
    // Anak diam 6 detik: tangan menunjuk tombol MAIN lagi dan Super L mengajak.
    idleHint(this, () => { if (!this.entering && !this.resting && !this.chestOpen && !this.bag.open){ this.pointMain(); speak("Ketuk tombol oranye untuk main!"); } }, 6000);

    // Ajakan istirahat yang lembut setelah sekitar 25 menit bermain (lihat core/rest.js). Tidak mengunci apa pun.
    if (restDue(this.game)) this.time.delayedCall(fresh ? 3500 : 1200, () => { if (restDue(this.game) && !this.entering) restBreak(this); });
    // Kejutan: sesekali balon terbang lewat, bisa diletuskan.
    surpriseBalloons(this, { every: 16000, first: 9000 });
    onResize(this, () => this.scene.restart());
  }

  // Kota Jeruk selalu meriah: bendera di langit, kertas warna berjatuhan pelan, kembang api sesekali, Mars dan Super L berjoget.
  // Datang dari layar judul (atau pertama kali): parade, tempat bermain muncul satu per satu di sepanjang jalan dan tokoh terbang masuk.
  // Pulang dari permainan: terompet kertas dan kembang api menyambut.
  party(U, horizon, s, sp){
    const { W, H } = unit(this);
    if (UJI && params.get("tanpa") === "pesta") return; // uji: ukur kota tanpa pesta
    const parade = this.game.registry.get("cityParade") || !this.game.registry.get("cityVisited");
    this.game.registry.set("cityParade", false);
    bunting(this, U * 47, W - U * 18, -U * 0.5, { sag: U * 6, depth: 40, gap: U * 7 });
    twinkles(this, { x: 0, y: 0, w: W, h: horizon }, { every: 650, depth: 1 });
    confettiRain(this, { every: 480, max: 14, depth: 6 });
    skyShow(this, { every: 4800, startAt: 1500, top: U * 6, bottom: Math.max(U * 10, horizon - U * 6), depth: 3 });
    const { mars, kid } = this;
    const idle = () => !this.walking && !this.entering && !this.resting && !this.arriving;
    const groove = () => {
      dance(this, mars, { offset: 0, beat: 600, when: idle });
      dance(this, kid, { offset: 4, beat: 600, when: idle });
    };
    if (parade){
      this.arriving = true;
      this.marks.filter(Boolean).forEach((c, i) => {
        c.setScale(0);
        this.time.delayedCall(250 + i * 110, () => {
          sfx.count(Math.min(10, i + 1));
          this.tweens.add({ targets: c, scale: 1, duration: 420, ease: "Back.easeOut" });
          burst(this, c.x, c.y - s * 0.4, U, COLOR.kuning, 5);
        });
      });
      flyIn(this, kid, -W * 0.15, -H * 0.3, { delay: 200, dur: 800 });
      flyIn(this, mars, -W * 0.1, -H * 0.45, { delay: 380, dur: 850, done: () => { this.arriving = false; groove(); } });
      const t0 = 250 + this.vis.length * 110;
      this.time.delayedCall(t0, () => {
        popper(this, -U, H + U, -55, { depth: 60 });
        popper(this, W + U, H + U, -125, { depth: 60, quiet: true, color: COLOR.biru });
      });
      [0, 300, 600].forEach((d, i) => this.time.delayedCall(t0 + 300 + d, () => rocket(this, W * (0.2 + i * 0.3), U * (8 + (i % 2) * 5), { depth: 3, quiet: i > 0 })));
      return true;
    } else {
      this.time.delayedCall(250, () => {
        popper(this, -U, H + U, -55, { depth: 60, n: 18 });
        popper(this, W + U, H + U, -125, { depth: 60, n: 18, quiet: true, color: COLOR.biru });
        mars.jump(this.mh * 0.2, { face: "happy", quiet: true }); kid.jump(this.mh * 0.2, { face: "happy", quiet: true });
      });
      this.time.delayedCall(700, () => rocket(this, W * 0.5, U * 9, { depth: 3 }));
      this.time.delayedCall(1300, groove);
    }
  }

  // Tempat yang baru terbuka sejak kunjungan terakhir: kado dibuka satu per satu, lalu Mars dan Super L berjalan ke sana.
  openFresh(){
    const d = data(this.game), list = this.freshOpen.slice();
    this.freshOpen = []; this.unlocking = true;
    const step = k => {
      if (k >= list.length || !this.scene.isActive()){
        this.unlocking = false;
        d.openSeen = MISSIONS.filter((m, i) => isOpen(d, i)); saveNow(this.game);
        const last = list[list.length - 1];
        if (last !== undefined && !this.entering){ this.recIdx = last; this.mainBtn.setMission(last); this.walkTo(last); }
        return;
      }
      const i = list[k], c = this.marks[i];
      unlockHouse(this, c, MISSIONS[i], () => { c.add(this.levelBadge(d.levels[MISSIONS[i]], this.sa || this.s)); this.time.delayedCall(700, () => step(k + 1)); });
    };
    step(0);
  }

  // Tempat yang disarankan = yang paling jarang dimainkan.
  recommend(d){
    let best = 0;
    MISSIONS.forEach((m, i) => { if (isOpen(d, i) && (d.wins[m] || 0) < (d.wins[MISSIONS[best]] || 0)) best = i; });
    return best;
  }

  knotT(i){ return ((this.slot[i] ?? 0) + 1) / (this.knotN - 1); }

  // Tokoh berdiri di jalan, di sisi tempat bermain yang menghadap tengah layar, supaya tidak menutupi isinya.
  // Saat berjalan, sisi itu berpindah pelan dari satu tempat ke tempat berikutnya. uk boleh tertinggal di belakang Mars.
  sideAt(u){
    const W = unit(this).W, n = this.spots.length;
    const fi = Phaser.Math.Clamp(u * (this.knotN - 1) - 1, 0, n - 1), i0 = Math.floor(fi), i1 = Math.min(n - 1, i0 + 1);
    const side = i => this.spots[i].x < W / 2 ? 1 : -1;
    return Phaser.Math.Linear(side(i0), side(i1), fi - i0);
  }
  standPoints(um, uk){
    const s = this.s, pm = this.road.getPoint(um), pk = this.road.getPoint(uk);
    // Jarak dari tempat bermain: jagoan dan temannya berdiri di celah antartempat (teman di sisi yang jauh dari
    // tempatnya), jadi lencana level tempat itu tetap terlihat. Kotak sentuh tempat bermain berada di atas tokoh,
    // jadi ketukan di tempat atau lencananya selalu membuka game.
    const gap = this.gap || s * 2;
    return { road: pm, mars: { x: pm.x + this.sideAt(um) * gap * 0.44, y: pm.y }, kid: { x: pk.x + this.sideAt(uk) * gap * 0.66, y: pk.y } };
  }

  // Kota Jeruk: jalan pasir. Pantai Ceria: jalan papan kayu.
  drawRoad(s, U, beach){
    const pts = this.road.getSpacedPoints(Math.ceil(this.roadLen / (s * 0.04)));
    const g = this.add.graphics().setDepth(5);
    const r = s * 0.11;
    const [edge, body, shine] = beach ? [0x8A5A2B, 0xD9A066, 0xEFC48A] : [0xE3B77C, 0xF6D7A7, 0xFFF4E0];
    // Jalan sedikit timbul: sisi gelap di bawah (bayangan ke bawah, satu arah cahaya), lalu tepi dan muka jalan.
    g.fillStyle(darker(edge, 0.35), 1); for (const p of pts) g.fillCircle(p.x + r * 0.08, p.y + r * 0.32, r + Math.max(2, s * 0.025));
    g.fillStyle(edge, 1); for (const p of pts) g.fillCircle(p.x, p.y, r + Math.max(2, s * 0.025));
    g.fillStyle(body, 1); for (const p of pts) g.fillCircle(p.x, p.y, r);
    g.fillStyle(shine, 1); for (const p of pts) g.fillCircle(p.x, p.y - r * 0.35, r * 0.35);
    if (beach){
      // Celah antarpapan kayu.
      g.fillStyle(edge, 0.8);
      pts.forEach((p, i) => { if (i % 5 === 0) g.fillRect(p.x - r * 0.08, p.y - r * 0.9, r * 0.16, r * 1.8); });
      return;
    }
    // Garis putus-putus di tengah jalan.
    g.fillStyle(0xffffff, 0.9);
    pts.forEach((p, i) => { if (i % 6 < 2) g.fillCircle(p.x, p.y, Math.max(1.5, r * 0.14)); });
    // Kerikil kecil di pinggir jalan.
    g.fillStyle(0xD2A26A, 1);
    pts.forEach((p, i) => { if (i % 9 === 0) g.fillCircle(p.x + ((i * 7) % 5 - 2) * r * 0.25, p.y + r * 0.6, Math.max(1.5, r * 0.12)); });
  }

  makeBubble(s, U){
    // Cukup besar untuk jari kecil (sekitar 2 cm), tapi tidak menutupi tempat bermain lain.
    const r = Math.max(s * 0.32, 40);
    const b = this.add.container(0, 0).setDepth(55).setVisible(false);
    // Ekor gelembung menunjuk ke tempat bermain yang dipilih (diputar saat gelembung muncul).
    const tail = this.add.graphics();
    tail.fillStyle(COLOR.oranye, 1); tail.lineStyle(Math.max(3, r * 0.1), COLOR.garis, 1);
    tail.fillTriangle(-r * 0.3, r * 0.75, r * 0.3, r * 0.75, 0, r * 1.4);
    tail.lineBetween(-r * 0.3, r * 0.82, 0, r * 1.4); tail.lineBetween(r * 0.3, r * 0.82, 0, r * 1.4);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.15); g.fillCircle(r * 0.08, r * 0.12, r);
    g.fillStyle(COLOR.oranye, 1); g.fillCircle(0, 0, r);
    g.lineStyle(Math.max(3, r * 0.1), COLOR.garis, 1); g.strokeCircle(0, 0, r);
    g.fillStyle(0xffffff, 0.35); g.fillEllipse(-r * 0.35, -r * 0.45, r * 0.6, r * 0.32);
    const icon = fit(this.add.image(r * 0.06, 0, "iconPlay"), r * 1.1);
    const ringC = this.add.circle(0, 0, r, 0xffffff, 0).setStrokeStyle(Math.max(3, r * 0.1), 0xffffff, 0.9);
    b.add([ringC, tail, g, icon]);
    b.setSize(r * 2.4, r * 2.4).setInteractive(new Phaser.Geom.Circle(r * 1.2, r * 1.2, r * 1.2), Phaser.Geom.Circle.Contains);
    b.on("pointerdown", () => { if (this.sel >= 0) this.enter(this.sel); });
    this.tweens.add({ targets: ringC, scale: 1.5, alpha: 0, duration: 900, repeat: -1 });
    this.tweens.add({ targets: g, scale: 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: icon, scale: icon.scale * 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    b.r = r; b.tail = tail;
    return b;
  }

  showBubble(i){
    const c = this.marks[i], b = this.bubble, s = this.s, { W, landscape } = unit(this);
    let x, y;
    if (landscape){ x = c.x; y = Math.max(b.r * 1.2, c.y - s * 1.02); }
    else {
      // Layar tegak: di sisi luar tempat bermain, supaya tidak menutupi baris di atasnya.
      const side = c.x < W / 2 ? -1 : 1;
      x = Phaser.Math.Clamp(c.x + side * (s * 0.5 + b.r * 1.05), b.r * 1.3, W - b.r * 1.3); y = c.y - s * 0.5;
    }
    b.setPosition(x, y).setVisible(true).setScale(0.2);
    b.tail.rotation = Math.atan2(c.y - s * 0.3 - y, c.x - x) - Math.PI / 2;
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 1, duration: 320, ease: "Back.easeOut" });
  }

  hideBubble(){
    const b = this.bubble;
    if (!b.visible) return;
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 0.1, duration: 160, onComplete: () => b.setVisible(false) });
  }

  // Ketukan pada tempat bermain: SEKALI ketuk langsung main. Namanya diucapkan, jagoan berlari ke sana, lalu masuk.
  tapMark(i){
    if (this.entering) return;
    const c = this.marks[i], m = this.M[i];
    if (!c){ this.enter(i); return; }
    if (c.gift){ if (!this.unlocking) lockedTap(this, c); return; }
    this.dropHand();
    c.poke();
    speak(MISSION_INFO[m].name + "!");
    this.goPlay(i);
  }

  // Berlari ke tempat i (bila belum di sana), lalu masuk permainan. Ketukan lain di tengah jalan mengganti tujuan.
  goPlay(i){
    if (this.entering) return;
    this.goal = i;
    if (this.at === i && !this.walking){ this.enter(i); return; }
    this.walkTo(i, () => { if (this.goal === i) this.enter(i); });
  }

  dropHand(){ if (this.hand){ this.hand.destroy(); this.hand = null; } }
  pointMain(){
    const b = this.mainBtn, U = unit(this).U;
    if (!b || this.hand) return;
    this.hand = hintHand(this, U).setPosition(b.x + b.r * 0.35, b.y + b.r * 0.25).setDepth(75);
    this.tweens.add({ targets: b, scale: 1.18, duration: 200, yoyo: true, repeat: 1 });
    this.time.delayedCall(4500, () => this.dropHand());
  }

  // Tombol MAIN: lingkaran oranye besar (lebih dari 2 cm) dengan segitiga main dan gambar kecil tempat yang disarankan.
  mainButton(U, horizon, landscape){
    const { W } = unit(this);
    const r = Math.max(U * (landscape ? 8.5 : 10), 42);
    const x = landscape ? W * 0.64 : W * 0.5;
    const y = Math.max(U * 17 + r * 0.9, Math.min(horizon - r * 0.15, landscape ? (U * 17 + horizon) / 2 + r * 0.2 : horizon * 0.62));
    const b = this.add.container(x, y).setDepth(72);
    const halo = this.add.circle(0, 0, r * 1.25, 0xFFE27A, 0.75);
    const ring = this.add.circle(0, 0, r, 0xffffff, 0).setStrokeStyle(Math.max(3, r * 0.1), 0xffffff, 0.9);
    const g = this.add.graphics();
    puck(g, 0, 0, r, COLOR.oranye, 0.16);
    const icon = fit(this.add.image(r * 0.08, 0, "iconPlay"), r * 1.05);
    const thumbBg = this.add.circle(-r * 0.82, -r * 0.62, r * 0.46, 0xffffff).setStrokeStyle(Math.max(2, r * 0.07), COLOR.garis);
    b.add([halo, ring, g, icon, thumbBg]);
    let thumb = null;
    b.setMission = i => {
      if (thumb) thumb.destroy();
      thumb = landmark(this, this.M[i], -r * 0.82, -r * 0.62 + r * 0.26, r * 0.62);
      b.add(thumb);
    };
    b.setMission(this.recIdx);
    b.r = r;
    b.setSize(r * 2.6, r * 2.6).setInteractive(new Phaser.Geom.Circle(r * 1.3, r * 1.3, r * 1.3), Phaser.Geom.Circle.Contains);
    b.noSquish = true;
    b.on("pointerdown", () => {
      if (this.entering || this.unlocking) return;
      this.dropHand(); sfx.button();
      this.tweens.add({ targets: g, scale: { from: 0.86, to: 1 }, duration: 260, ease: "Back.easeOut" });
      burst(this, b.x, b.y, U, COLOR.kuning, 10);
      speak("Ayo main " + MISSION_INFO[this.M[this.recIdx]].name + "!");
      this.goPlay(this.recIdx);
    });
    // Denyut terus-menerus: tombol membesar-mengecil pelan dan cincin putih memancar (sekitar sekali per detik).
    this.tweens.add({ targets: [g, icon], scale: "*=1.07", duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 1100, repeat: -1 });
    this.tweens.add({ targets: halo, scale: { from: 0.95, to: 1.12 }, alpha: { from: 0.75, to: 0.35 }, duration: 900, yoyo: true, repeat: -1 });
    return b;
  }

  // Tas di bar atas: sekali ketuk terbuka ke bawah (album stiker, peti hadiah, lemari topi), ketuk lagi atau di luar untuk menutup.
  // Ada isi baru (stiker baru atau peti siap dibuka): tas bergoyang dan berbintik merah.
  bagDrawer(U, items, fresh){
    const x = U * (HUD.m + 24 + HUD.gap + HUD.s / 2), y = hudY(U), size = hudS(U); // di grid bar atas, tepat setelah papan bintang
    const c = this.add.container(x, y).setDepth(74);
    const plate = this.add.graphics(); puck(plate, 0, 0, size * 0.5, 0xFFF4E0, 0.14);
    const g = this.add.graphics();
    // Gambar tas ransel sederhana.
    const w = size * 0.56, h = size * 0.52;
    g.fillStyle(0xE0610A, 1); g.lineStyle(U * 0.45, COLOR.garis, 1);
    g.strokeRoundedRect(-w * 0.22, -h * 0.72, w * 0.44, h * 0.34, w * 0.14);
    g.fillRoundedRect(-w / 2, -h * 0.5, w, h, w * 0.22); g.strokeRoundedRect(-w / 2, -h * 0.5, w, h, w * 0.22);
    g.fillStyle(COLOR.kuning, 1); g.fillRoundedRect(-w * 0.32, -h * 0.05, w * 0.64, h * 0.38, w * 0.1); g.strokeRoundedRect(-w * 0.32, -h * 0.05, w * 0.64, h * 0.38, w * 0.1);
    g.fillStyle(0xffffff, 1); g.fillCircle(0, h * 0.14, w * 0.06);
    const dot = this.add.circle(size * 0.36, -size * 0.34, size * 0.14, COLOR.merah).setStrokeStyle(U * 0.4, COLOR.garis);
    c.add([plate, g, dot]);
    c.setSize(size * 1.2, size * 1.2).setInteractive({ useHandCursor: true });
    const panel = this.add.graphics().setDepth(71).setVisible(false);
    const gap = U * 15, y0 = y + U * 15;
    panel.fillStyle(0xffffff, 0.92); panel.lineStyle(U * 0.6, COLOR.garis, 1);
    panel.fillRoundedRect(x - U * 9, y + U * 6, U * 18, gap * items.length + U * 4, U * 6);
    panel.strokeRoundedRect(x - U * 9, y + U * 6, U * 18, gap * items.length + U * 4, U * 6);
    items.forEach((it, k) => { it.setPosition(x, y0 + k * gap).setVisible(false); it.homeY = it.y; });
    const news = () => fresh || chestsReady(data(this.game)) > 0;
    let wig = null;
    const mark = () => {
      dot.setVisible(news() && !c.open);
      if (wig){ wig.stop(); wig = null; c.angle = 0; }
      if (news() && !c.open) wig = this.tweens.add({ targets: c, angle: { from: -10, to: 10 }, duration: 160, yoyo: true, repeat: -1, repeatDelay: 1500 });
    };
    c.open = false;
    c.toggle = (on = !c.open) => {
      if (on === c.open) return;
      c.open = on; sfx.button();
      panel.setVisible(on);
      items.forEach((it, k) => {
        this.tweens.killTweensOf(it, ["y", "alpha"]);
        if (on){ it.setVisible(true).setAlpha(0); it.y = y; this.tweens.add({ targets: it, y: it.homeY, alpha: 1, duration: 260, delay: k * 60, ease: "Back.easeOut" }); }
        else it.setVisible(false);
      });
      if (on) fresh = false;
      mark();
      if (this.bagTimer) this.bagTimer.remove();
      if (on) this.bagTimer = this.time.delayedCall(8000, () => c.toggle(false));
    };
    c.on("pointerdown", () => { if (!this.entering && !this.chestOpen) c.toggle(); });
    // Ketuk di luar tas menutupnya.
    this.input.on("pointerdown", (p, objs) => { if (c.open && !objs.some(o => o === c || items.includes(o))) c.toggle(false); });
    mark();
    return c;
  }

  clearSel(){
    this.sel = -1; this.hideBubble();
    if (this.bubbleHand){ this.bubbleHand.destroy(); this.bubbleHand = null; }
  }

  // Mars berjalan sepanjang jalan ke tempat i; Super L mengikuti sedikit di belakang.
  walkTo(i, done){
    const target = this.knotT(i), from = this.u, U = unit(this).U;
    if (this.walkTween) this.walkTween.stop();
    const dist = Math.abs(target - from) * this.roadLen;
    const dur = Phaser.Math.Clamp(dist / (U * 55) * 1000, done ? 300 : 500, done ? 1100 : 1600);
    const dir = Math.sign(target - from) || 1, lag = 0.35 / (this.knotN - 1);
    const mars = this.lead, kid = this.follow, mh = this.mh;
    this.walking = true; this.at = i;
    this.tweens.killTweensOf([mars, kid, mars.extra, kid.extra]); mars.setScale(mars.base); kid.setScale(kid.base); mars.jumping = kid.jumping = false;
    mars.extra.head = kid.extra.head = 0; this.arriving = false;
    mars.setFace("happy"); kid.setFace("happy");
    // Keduanya benar-benar berlari: kaki dan tangan berayun, debu di tiap langkah.
    mars.setPose("run", dir); mars.runRate = 2.4; mars.runWide = 1.3; mars.runDustN = 2;
    kid.setPose("run", dir); kid.runRate = 3;
    const proxy = { u: from };
    let stepT = 0;
    this.walkTween = this.tweens.add({ targets: proxy, u: target, duration: dur, ease: "Sine.easeInOut",
      onUpdate: tw => {
        this.u = proxy.u;
        const k = tw.progress;
        const uk = Phaser.Math.Linear(proxy.u - dir * lag * Math.sin(k * Math.PI), proxy.u, k * k);
        const sp = this.standPoints(proxy.u, Phaser.Math.Clamp(uk, 0, 1));
        mars.setPosition(sp.mars.x, sp.mars.y); kid.setPosition(sp.kid.x, sp.kid.y);
        const ahead = this.road.getPoint(Phaser.Math.Clamp(proxy.u + dir * 0.01, 0, 1));
        mars.lookAt(ahead.x + (ahead.x - sp.mars.x) * 20); kid.lookAt(mars.x);
        mars.extra.lean = Phaser.Math.Clamp((ahead.x - sp.road.x) * 0.8, -8, 8);
        kid.extra.lean = mars.extra.lean * 0.7;
        stepT += 1; if (stepT % 9 === 0) sfx.tap();
      },
      onComplete: () => {
        this.walking = false; this.walkTween = null;
        mars.extra.lean = 0; kid.extra.lean = 0; kid.setPose("idle", 0); mars.setPose("idle", 0); mars.runWide = 1;
        mars.homeY = mars.y; kid.homeY = kid.y;
        const c = this.marks[i];
        mars.lookAt(c.x); kid.lookAt(c.x);
        if (done){ done(); return; }
        mars.react("happy"); this.time.delayedCall(120, () => kid.jump(mh * 0.15, { face: "happy", quiet: true }));
      }
    });
  }

  levelBadge(best, s){
    // Lencana level: lingkaran putih dengan bayangan tipis dan cincin oranye, sama di semua tempat bermain.
    const r = Math.max(s * 0.12, 11), b = this.add.container(s * 0.38, s * 0.08);
    const g = this.add.graphics();
    puck(g, 0, 0, r, 0xffffff, 0.2);
    g.lineStyle(Math.max(1.5, r * 0.12), COLOR.oranye, 1); g.strokeCircle(0, 0, r * 0.76);
    b.add(g);
    if (best[LEVELS - 1] > 0) b.add(fit(this.add.image(0, 0, "iconStar"), r * 1.5));
    else {
      const t = this.add.text(0, r * 0.04, String(unlockedLevel(best)), { fontFamily: FONT, fontSize: Math.round(r * 1.1) + "px", fontStyle: "bold", color: PALETTE.oranyeTua }).setOrigin(0.5);
      b.add(t);
    }
    return b;
  }

  // Masuk permainan: Mars melompat ke tempat bermain, lalu layar berganti.
  enter(i){
    if (this.entering) return;
    this.entering = true;
    const m = this.M[i], s = this.s;
    const c = this.marks[i] || { x: this.lead.x, y: this.lead.y + s * 0.3 };
    if (this.walkTween){ this.walkTween.stop(); this.walkTween = null; this.walking = false; }
    if (this.selTimer) this.selTimer.remove();
    if (this.bubbleHand){ this.bubbleHand.destroy(); this.bubbleHand = null; }
    this.game.registry.set("lastMission", m);
    // Langsung ke level terbaru yang terbuka (peta level tetap bisa dibuka dari tombol rumah di dalam permainan).
    this.game.registry.set("play", { mission: m, level: unlockedLevel(data(this.game).levels[m]) });
    this.dropHand();
    sfx.cheer();
    this.hideBubble();
    const mars = this.lead;
    this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.jumping = true; mars.setPose("idle", 0); this.follow.setPose("idle", 0);
    mars.setFace("happy");
    this.tweens.add({ targets: mars, x: c.x, duration: 420, ease: "Quad.easeInOut" });
    this.tweens.add({ targets: mars, y: c.y - s * 0.55, duration: 260, yoyo: true, ease: "Quad.easeOut" });
    this.follow.jump(this.mh * 0.2, { face: "happy", quiet: true });
    burst(this, c.x, c.y - s * 0.4, unit(this).U, COLOR.kuning, 12);
    this.time.delayedCall(480, () => goTo(this, m, undefined, c.x, c.y - s * 0.4));
  }

  // Bunga kecil tumbuh dari rumput di titik sentuhan, bergoyang, lalu (bila sudah banyak) yang tertua layu.
  flower(x, y){
    const { U } = unit(this);
    const f = this.add.container(x, y).setDepth(8 + y / unit(this).H * 2), g = this.add.graphics(), head = this.add.graphics();
    const col = Phaser.Utils.Array.GetRandom([COLOR.merahMuda, COLOR.kuning, COLOR.ungu, COLOR.oranye, 0x8ED8FF]);
    g.lineStyle(U * 0.8, COLOR.hijauTua, 1); g.lineBetween(0, 0, 0, -U * 5);
    g.fillStyle(COLOR.hijauTua, 1); g.fillEllipse(U * 1.4, -U * 2, U * 2.6, U * 1.2);
    head.y = -U * 5; head.fillStyle(col, 1); head.lineStyle(U * 0.35, COLOR.garis, 1);
    for (let k = 0; k < 5; k++){ const a = k * Math.PI * 0.4; head.fillCircle(Math.cos(a) * U * 1.5, Math.sin(a) * U * 1.5, U * 1.3); head.strokeCircle(Math.cos(a) * U * 1.5, Math.sin(a) * U * 1.5, U * 1.3); }
    head.fillStyle(0xFFF4E0, 1); head.fillCircle(0, 0, U * 1); head.strokeCircle(0, 0, U * 1);
    f.add([g, head]); f.setScale(0.1, 0);
    this.tweens.add({ targets: f, scaleX: 1, scaleY: 1, duration: 420, ease: "Back.easeOut" });
    this.tweens.add({ targets: head, angle: 360, duration: 600, ease: "Back.easeOut" });
    this.tweens.add({ targets: f, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 420 });
    burst(this, x, y - U * 5, U, col, 5);
    (this.flowers.length % 2 ? sfx.pop : sfx.chirp)();
    this.flowers.push(f);
    if (this.flowers.length > 10){
      const old = this.flowers.shift();
      this.tweens.add({ targets: old, scale: 0, alpha: 0, duration: 300, onComplete: () => old.destroy() });
    }
  }

  // Kupu-kupu yang melayang di atas padang. Disentuh: terbang menjauh lalu kembali.
  butterfly(U, horizon){
    const { W, H } = unit(this);
    const b = fit(this.add.image(W * 0.5, horizon + U * 10, "butterfly"), U * 7).setDepth(45).setInteractive();
    const base = b.scaleX;
    let tx = b.x, ty = b.y, scared = 0;
    const pickT = () => { tx = U * 10 + Math.random() * (W - U * 20); ty = horizon + U * 6 + Math.random() * (H - horizon - U * 14); };
    pickT();
    const tick = (time, delta) => {
      if (!b.active) return;
      const sp = (scared > 0 ? U * 60 : U * 9) * delta / 1000;
      const dx = tx - b.x, dy = ty - b.y, dd = Math.hypot(dx, dy);
      if (dd < sp * 2){ pickT(); }
      else { b.x += dx / dd * sp; b.y += dy / dd * sp + Math.sin(time / 180) * U * 0.15; b.setFlipX(dx < 0); }
      b.scaleY = base * (0.6 + 0.4 * Math.abs(Math.sin(time / (scared > 0 ? 40 : 90))));
      if (scared > 0) scared -= delta;
    };
    this.events.on("update", tick); this.events.once("shutdown", () => this.events.off("update", tick));
    b.on("pointerdown", () => {
      sfx.chirp(); scared = 1200;
      tx = Math.random() < 0.5 ? U * 8 : W - U * 8; ty = horizon + U * 4;
      burst(this, b.x, b.y, U, COLOR.merahMuda, 5);
      this.time.delayedCall(1300, pickT);
    });
  }

  ujiStatus(){
    if (!this.M) return "city memuat";
    const d = data(this.game);
    let z = "";
    if (params.get("zonacek") === "1") z = " " + this.zoneCheck();
    return `city bintang=${d.stars} pilih=${this.sel >= 0 ? this.M[this.sel] : "-"} mars=${this.M[this.at]} jalan=${this.walking} saran=${this.M[this.recIdx]}${z}`;
  }

  // Uji ?zonacek=1: untuk tiap tempat yang tampil, ketukan di pusat gambar, di atap dan di lencananya harus jatuh ke
  // kotak sentuh tempat itu sendiri (bukan ke tempat lain, tokoh atau kapal). Hasil: benar/semua dan daftar yang salah.
  zoneCheck(){
    const sa = this.sa || this.s, bad = []; let ok = 0, n = 0;
    const cam = this.cameras.main, ptr = this.input.activePointer;
    const top = (x, y) => {
      const fake = { x, y, worldX: x, worldY: y, camera: cam, updateWorldPoint(){ return this; }, positionToCamera(c, o){ o = o || {}; o.x = x; o.y = y; return o; } };
      const hits = this.input.manager.hitTest(fake, this.input._list.filter(o => o.input && o.input.enabled && o.visible !== false), cam);
      return this.input.sortGameObjects ? this.input.sortGameObjects(hits, ptr)[0] : hits[0];
    };
    this.marks.forEach((c, i) => {
      if (!c || !c.zone) return;
      const pts = [[c.x, c.y - sa * 0.3, "pusat"], [c.x, c.y - sa * 0.7, "atap"], [c.x + sa * 0.38, c.y + sa * 0.08, "lencana"]];
      for (const [x, y, nm] of pts){ n++; const t = top(x, y); if (t === c.zone) ok++; else bad.push(this.M[i] + ":" + nm + ">" + (t ? (this.marks.findIndex(m => m && m.zone === t) >= 0 ? this.M[this.marks.findIndex(m => m && m.zone === t)] : t === this.boat ? "kapal" : t === this.mars ? "mars" : t === this.kid ? "kid" : t.type || "lain") : "kosong")); }
    });
    return `zona=${ok}/${n}` + (bad.length ? " salah=" + bad.slice(0, 6).join(",") : "");
  }

  // ?pilih=<misi> (atau "semua"): uji otomatis memilih dan masuk ke permainan lewat dua ketukan.
  ujiBot(){
    const want = params.get("pilih");
    if (!want || this.__botStarted) return;
    this.__botStarted = true;
    let m = want;
    if (want === "bos"){ this.time.delayedCall(1500, () => this.boss.emit("pointerdown")); this.time.delayedCall(2600, () => this.boss.emit("pointerdown")); return; }
    if (want === "peti"){ this.time.delayedCall(1500, () => this.chestBtn.emit("pointerdown")); return; }
    if (want === "semua"){ const n = this.game.registry.get("botIdx") || 0; m = MISSIONS[n % MISSIONS.length]; this.game.registry.set("botIdx", n + 1); }
    const i = this.M.indexOf(m);
    if (i < 0) return;
    this.time.delayedCall(1200, () => this.tapMark(i));
    if (params.get("masuk") !== "0") this.time.delayedCall(3600, () => this.tapMark(i));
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

    const rowH = Math.min(U * 12, (ph - U * 20) / 9.5), bw = pw - U * 12;
    const rows = [
      ["sfx", "Efek suara"], ["music", "Musik"], ["voice", "Suara bicara"], ["english", "Hitung juga dalam bahasa Inggris"], ["rest", "Ajakan istirahat tiap 25 menit"]
    ];
    rows.forEach(([k, label], i) => {
      const y = py + U * 15 + rowH * 1.1 * i + rowH / 2;
      const b = this.pill(W / 2, y, bw, rowH, () => `${label}: ${s[k] ? "Nyala" : "Mati"}`, () => s[k] ? COLOR.hijau : COLOR.abuMuda, () => {
        s[k] = !s[k]; saveNow(this.game); setPrefs(s); if (k === "music" && s.music) startMusic();
      });
      layer.add(b);
    });
    // Mode tantangan: Kecil (lebih mudah, untuk adik), Biasa, Jagoan (lebih sulit, stopwatch dan rekor waktu).
    const MODES = ["kecil", "biasa", "jagoan"], MODE_NAME = { kecil: "Kecil (lebih mudah)", biasa: "Biasa", jagoan: "Jagoan (stopwatch dan rekor)" };
    const my = py + U * 15 + rowH * 1.1 * 5 + rowH / 2;
    layer.add(this.pill(W / 2, my, bw, rowH, () => `Tantangan: ${MODE_NAME[s.mode] || "Biasa"}`,
      () => ({ kecil: COLOR.hijau, biasa: COLOR.kuning, jagoan: COLOR.oranye })[s.mode] || COLOR.kuning, () => {
        s.mode = MODES[(MODES.indexOf(s.mode) + 1) % 3]; saveNow(this.game);
      }));
    // Pasang di layar HP: memakai tawaran pasang dari browser bila ada; kalau tidak, tunjukkan langkahnya.
    let tip = "";
    const iy = py + U * 15 + rowH * 1.1 * 6 + rowH / 2;
    const installLabel = () => {
      if (tip) return tip;
      const st = installState();
      return st === "terpasang" ? "Sudah terpasang di layar HP" : "Pasang di layar HP (bisa main tanpa internet)";
    };
    const inst = this.pill(W / 2, iy, bw, rowH, installLabel, () => installState() === "terpasang" ? COLOR.hijau : COLOR.kuning, () => {
      const st = installState();
      if (st === "siap"){
        tip = "Ikuti jendela pemasangan yang muncul";
        promptInstall().then(ok => { tip = ok ? "Terpasang! Cari ikon Super Mars di layar HP" : ""; if (inst.active) inst.redraw(); });
      }
      else if (st === "manual") tip = isIOS() ? "Ketuk tombol Bagikan, lalu Tambah ke Layar Utama" : "Buka menu browser (titik tiga), lalu Instal aplikasi";
    });
    layer.add(inst);
    // Hapus progres: harus ditahan 3 detik supaya tidak terhapus tak sengaja.
    const ry = py + U * 15 + rowH * 1.1 * 7 + rowH / 2;
    const resetBtn = this.pill(W / 2, ry, bw, rowH, () => "Tahan 3 detik: hapus semua bintang", () => 0xFFD9D9, null, 3, () => {
      const fresh = reset(); fresh.settings = s; this.game.registry.set("save", fresh); saveNow(this.game);
      layer.destroy(); this.scene.restart();
    });
    layer.add(resetBtn);
    const cy = py + U * 15 + rowH * 1.1 * 8 + rowH / 2;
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
    c.redraw = draw;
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
