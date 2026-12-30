// Animasi yang membuat tokoh dan dunia terasa hidup.
// Prinsip yang dipakai (riset Fase 5): tokoh tidak pernah diam total (napas, kedip, ekor bergoyang),
// squash & stretch yang menjaga volume, ancang-ancang sebelum melompat, bagian yang "tertinggal" (ekor, jubah),
// reaksi wajah yang jelas, dan efek kecil (debu, bintang, getar) yang singkat. Semua dibuat ringan untuk HP kelas menengah.
import { ART, artReady } from "./art.js";
import { unit, COLOR, text } from "./ui.js";
import { sfx } from "./audio.js";
import { capeKey } from "./capes.js";
import { wearHat } from "./hats.js";
import { heroType } from "./hero.js";

const TAU = Math.PI * 2;

// ---------- tokoh bertulang (Mars dan Super L) ----------
// px, py: titik putar bagian itu, dalam koordinat gambar utuh.
const RIGS = {
  mars: {
    w: 200, h: 250,
    parts: [
      { name: "cape", key: "marsCape", px: 100, py: 118 },
      { name: "tail", key: "marsTail", px: 150, py: 186 },
      { name: "body", key: "marsTorso", px: 100, py: 246 },
      { name: "head", key: "marsHead", px: 100, py: 150 }
    ],
    hat: { dy: -106, s: 1.15 },
    faces: { idle: "marsHead", blink: "marsHeadBlink", happy: "marsHeadHappy", wow: "marsHeadWow", sleepy: "marsHeadSleepy", oops: "marsHeadWow", no: "marsHeadWow", yawn: "marsHeadSleepy" },
    alias: { mars: "idle", marsHappy: "happy", marsWow: "wow", marsSleepy: "sleepy" }
  },
  kid: {
    w: 160, h: 250,
    parts: [
      { name: "cape", key: "kidCape", px: 80, py: 122 },
      { name: "legL", key: "kidLegL", px: 65, py: 202 },
      { name: "legR", key: "kidLegR", px: 95, py: 202 },
      { name: "armL", key: "kidArmL", px: 44, py: 148 },
      { name: "armR", key: "kidArmR", px: 116, py: 148 },
      { name: "body", key: "kidBody", px: 80, py: 206 },
      { name: "head", key: "kidHead", px: 80, py: 128 }
    ],
    hat: { dy: -107, s: 1 },
    faces: { idle: "kidHead", blink: "kidHeadBlink", happy: "kidHeadHappy", wow: "kidHeadWow", sleepy: "kidHeadBlink", oops: "kidHeadOops", no: "kidHeadNo", yawn: "kidHeadYawn" },
    alias: { kid: "idle" }
  }
};

// Membuat tokoh di (x, y) = titik di bawah kaki, setinggi h piksel.
// Hasilnya Container dengan: setFace / setTexture (nama lama tetap bisa dipakai), jump, react, lookAt, hitArea.
export function rig(scene, type, x, y, h, face = "idle", opts = {}){
  const R = RIGS[type];
  const c = scene.add.container(x, y);
  const p = {};
  for (const d of R.parts){
    const a = ART[d.key], k = scene.textures.get(d.key).getSourceImage().width / a.w;
    const img = scene.add.image(d.px - R.w / 2, d.py - R.h, d.key)
      .setOrigin((d.px - a.ox) / a.w, (d.py - a.oy) / a.h).setScale(1 / k);
    img.bx = img.x; img.by = img.y; img.bs = 1 / k;
    c.add(img); p[d.name] = img;
  }
  c.parts = p;
  c.base = h / R.h;
  c.setScale(c.base);
  c.rigH = h; c.homeY = y;
  c.restFace = R.alias[face] || face;
  c.face = c.restFace;
  c.blinking = false;
  c.calm = 1;           // 1 biasa, kurang dari 1 = mengantuk (gerak lambat)
  c.look = 0; c.lookT = 0;
  c.extra = { head: 0, lean: 0 }; // dipakai tween reaksi (geleng kepala, condong)
  c.wag = 1; c.wagS = 1;  // kibasan ekor dan jubah (lebih dari 1 = bersemangat)
  c.fidget = true;        // gerak iseng saat diam; misi boleh mematikannya
  // Topi hadiah (lihat hats.js): ikut kepala setiap bingkai, termasuk menoleh dan memantul.
  c.hat = null;
  c.setHat = hat => {
    if (c.hat) c.hat.destroy();
    c.hat = hat;
    if (hat){ hat.setScale(R.hat.s); c.addAt(hat, c.getIndex(p.head) + 1); }
    return c;
  };
  // Warna jubah (lihat capes.js): ganti tekstur jubah; ukuran dan titik putarnya sama untuk semua warna.
  c.setCape = i => {
    if (!p.cape) return c;
    const k = capeKey(type, i || 0);
    p.cape.setTexture(scene.textures.exists(k) ? k : capeKey(type, 0));
    return c;
  };

  const show = () => p.head.setTexture(c.blinking ? R.faces.blink : (R.faces[c.face] || R.faces.idle));
  c.setFace = f => { c.face = R.alias[f] || f; show(); return c; };
  c.setTexture = c.setFace;
  c.rest = f => { c.restFace = R.alias[f] || f; return c.setFace(c.restFace); };
  show();

  // Kotak sentuh seukuran gambar (titik 0,0 wadah ada di kaki).
  c.setSize(R.w, R.h);
  // min (piksel, boleh kosong): kotak sentuh paling kecil sekian, supaya tokoh kecil tetap mudah diketuk jari.
  c.hitArea = (min = 0) => {
    const k = Math.abs(c.scaleX) || 1, w = Math.max(R.w, min / k), h = Math.max(R.h, min / k);
    return c.setInteractive(new Phaser.Geom.Rectangle((R.w - w) / 2, -R.h / 2 - (h - R.h), w, h), Phaser.Geom.Rectangle.Contains);
  };

  // Kepala menoleh sedikit ke arah benda (misalnya nyamuk yang terbang).
  c.lookAt = wx => { c.lookT = Phaser.Math.Clamp((wx - c.x) / (scene.scale.width * 0.5), -1, 1) * 9; };

  // ---------- pose tangan dan kaki (tokoh yang punya tangan dan kaki, yaitu Super L) ----------
  // Pose dasar (idle, run, cheer) dipasang dengan setPose; pose sementara (wave, oops, surprise) dengan poseFor.
  // Setiap bingkai sudut tangan dan angkatan kaki bergerak halus ke sasaran pose, jadi pergantian pose tidak patah-patah.
  const limbs = !!p.armL;
  const J = { aL: 8, aR: -8, lL: 0, lR: 0, rL: 0, rR: 0, bob: 0, tilt: 0, flap: 0 };
  let runPh = 0, lastStep = 0;
  c.pose = "idle"; c.tPose = null; c.tPoseUntil = 0; c.runRate = 2.6; c.runDir = 0; c.runDust = true; c.runWide = 1; c.runDustN = 2;
  c.setPose = (name, dir) => { c.pose = name; if (dir !== undefined) c.runDir = dir; return c; };
  c.poseFor = (name, ms = 900) => { c.tPose = name; c.tPoseUntil = scene.time.now + ms; return c; };
  c.poseNow = () => {
    if (c.tPose && scene.time.now < c.tPoseUntil && (c.tPose === "oops" || !c.jumping)) return c.tPose;
    if (c.jumping) return "jump";
    return c.pose;
  };
  const poseTarget = (name, t, dt) => {
    const T = { aL: 8, aR: -8, lL: 0, lR: 0, rL: 0, rR: 0, bob: 0, tilt: 0, flap: 0, k: 12 };
    if (name === "run"){
      runPh += dt * TAU * c.runRate;
      const sn = Math.sin(runPh), Wd = c.runWide;
      // runWide > 1: ayunan tangan dan kaki lebih lebar (dipakai di Lari supaya larinya terlihat jelas dari jauh).
      T.aL = 24 + sn * 38 * Wd; T.aR = -(24 - sn * 38 * Wd);
      T.lL = Math.min(0.62, Math.max(0, -sn) * 0.42 * Wd); T.lR = Math.min(0.62, Math.max(0, sn) * 0.42 * Wd);
      T.rL = -sn * 9 * Wd - 4; T.rR = -sn * 9 * Wd + 4;
      T.bob = -Math.abs(sn) * 9 * Wd; T.tilt = sn * 3 * Wd + c.runDir * 8; T.flap = 1; T.k = 24 + (Wd - 1) * 10;
      // Debu kecil setiap kali satu kaki menapak.
      const step = Math.sign(sn);
      if (step && step !== lastStep){
        lastStep = step;
        if (c.runDust && c.visible && c.alpha > 0.5) dust(scene, c.x - c.runDir * h * 0.08 + step * h * 0.05, c.y, h * 0.55 * (c.runWide > 1 ? 1.3 : 1), c.runDustN);
      }
    } else if (name === "jump"){
      const ph = c.jumpPhase || "up";
      if (ph === "crouch"){ T.aL = -18; T.aR = 18; T.lL = T.lR = 0.22; T.rL = -6; T.rR = 6; T.k = 30; }
      else if (ph === "up"){ T.aL = 155; T.aR = -155; T.lL = T.lR = 0.5; T.rL = -14; T.rR = 14; T.flap = 1; T.k = 20; }
      else if (ph === "down"){ T.aL = 100; T.aR = -100; T.lL = T.lR = 0.08; T.rL = -5; T.rR = 5; T.flap = 0.6; T.k = 14; }
      else { T.aL = 55; T.aR = -55; T.lL = T.lR = 0.25; T.rL = -10; T.rR = 10; T.k = 30; }
    } else if (name === "air"){
      // Melayang di udara yang diatur fisika misi (Lari): naik = tangan ke atas, turun = tangan terbuka.
      if ((c.airVy || 0) < 0){ T.aL = 150; T.aR = -150; T.lL = T.lR = 0.45; T.rL = -12; T.rR = 12; T.flap = 1; T.k = 18; }
      else { T.aL = 105; T.aR = -105; T.lL = T.lR = 0.1; T.rL = -5; T.rR = 5; T.flap = 0.7; T.k = 12; }
      T.tilt = c.runDir * 6;
    } else if (name === "fly"){
      // Gaya terbang pahlawan: satu tangan lurus ke depan atas, kaki terayun ke belakang, jubah berkibar.
      const w = Math.sin(t * TAU * 1.4);
      T.aL = 30 + w * 6; T.aR = -168; T.lL = 0.18 + w * 0.05; T.lR = 0.1 - w * 0.05; T.rL = 14; T.rR = 18;
      T.tilt = c.runDir * 10 + w * 2; T.bob = w * 3; T.flap = 1.2; T.k = 10;
    } else if (name === "point"){
      // Menunjuk atau menyemprot ke arah benda: tangan di sisi itu terangkat lurus, badan sedikit condong.
      const d = c.pointDir || 1;
      if (d > 0){ T.aR = -100; T.aL = 15; } else { T.aL = 100; T.aR = -15; }
      T.tilt = d * 5; T.k = 22;
    } else if (name === "cheer"){
      const w = Math.sin(t * TAU * 3);
      T.aL = 145 + w * 18; T.aR = -(145 - w * 18);
      T.bob = -Math.abs(Math.sin(t * TAU * 1.6)) * 7; T.tilt = w * 3; T.k = 16;
    } else if (name === "wave"){
      T.aL = 12; T.aR = -(138 + Math.sin(t * TAU * 3.4) * 24); T.tilt = 4; T.k = 14;
    } else if (name === "disco"){
      const d = c.discoSide || 1;
      T.aL = d > 0 ? 150 : 25; T.aR = d > 0 ? -25 : -150; T.lL = d > 0 ? 0 : 0.25; T.lR = d > 0 ? 0.25 : 0; T.tilt = -d * 7; T.k = 16;
    } else if (name === "oops"){
      const f = Math.sin(t * TAU * 5.5);
      T.aL = 75 + f * 50; T.aR = -(75 - f * 50);
      T.lL = Math.max(0, f) * 0.35; T.lR = Math.max(0, -f) * 0.35; T.rL = f * 12; T.rR = f * 12;
      T.tilt = Math.sin(t * TAU * 2.6) * 10; T.flap = 0.8; T.k = 26;
    } else if (name === "surprise"){
      T.aL = 118; T.aR = -118; T.lL = T.lR = 0.06; T.bob = -4; T.k = 28;
    } else if (name === "ready"){
      // Kuda-kuda siap lari: badan merunduk, tangan ke belakang, sedikit bergoyang tidak sabar.
      const w = Math.sin(t * TAU * 2.2);
      T.aL = -28 + w * 4; T.aR = 28 - w * 4; T.lL = 0.2; T.lR = 0.12; T.rL = -8; T.rR = 4; T.bob = 4 + w * 1.5; T.tilt = c.runDir * 9; T.k = 10;
    } else if (name === "shrug"){
      T.aL = 48; T.aR = -48; T.bob = -2; T.k = 16;
    } else if (name === "sad"){
      T.aL = 2; T.aR = -2; T.bob = 3; T.tilt = 0; T.k = 6;
    } else {
      const br = Math.sin(t * TAU / 1.9);
      T.aL = 8 + br * 3; T.aR = -(8 + br * 3);
    }
    return T;
  };

  // Gerak diam: napas, kepala mengangguk pelan, ekor dan jubah bergoyang dengan irama berbeda.
  const phase = Math.random() * 10;
  let prevY = y, vy = 0;
  const tick = (time, delta) => {
    if (!c.active) return;
    const dt = Math.min(delta, 50) / 1000, t = time / 1000 * c.calm + phase;
    vy += (((c.y - prevY) / (dt || 0.016)) / (c.rigH || 1) - vy) * 0.25; prevY = c.y; // kecepatan dalam "tinggi tubuh per detik"
    const br = Math.sin(t * TAU / 1.9);
    const deep = c.calm < 1 ? 1.8 : 1;
    p.body.scaleY = p.body.bs * (1 + 0.035 * br * deep);
    p.body.scaleX = p.body.bs * (1 - 0.016 * br * deep);
    p.head.y = p.head.by - 3.6 * br * deep;
    c.look += (c.lookT - c.look) * Math.min(1, dt * 5);
    p.head.angle = Math.sin(t * TAU / 3.3) * 2.5 + c.look + c.extra.head;
    const move = Phaser.Math.Clamp(vy, -3, 3);
    c.wagS += (c.wag - c.wagS) * Math.min(1, dt * 6);
    if (p.tail) p.tail.angle = Math.sin(t * TAU / 1.4 * (0.6 + c.wagS * 0.4)) * 12 * c.calm * c.wagS + move * 10;
    p.cape.angle = Math.sin(t * TAU / 2.4 + 1) * 2.5 * c.wagS + c.extra.lean * 0.5;
    p.cape.scaleY = p.cape.bs * (1 - move * 0.05);
    p.cape.x = p.cape.bx - move * 3;
    let tilt = 0;
    if (!limbs){
      // Tokoh tanpa tangan dan kaki (Mars) tetap ikut irama pose: memantul dan condong saat lari, bersorak, kaget.
      const T = poseTarget(c.poseNow(), time / 1000, dt), k = Math.min(1, dt * T.k);
      J.bob += (T.bob - J.bob) * k; J.tilt += (T.tilt - J.tilt) * k;
      if (Math.abs(J.bob) > 0.01){ for (const n of ["cape", "tail", "body"]) if (p[n]) p[n].y = p[n].by + J.bob; p.head.y += J.bob; }
      tilt = J.tilt;
    }
    if (limbs){
      const T = poseTarget(c.poseNow(), time / 1000, dt), k = Math.min(1, dt * T.k);
      for (const n in J) J[n] += (T[n] - J[n]) * k;
      p.armL.angle = J.aL; p.armR.angle = J.aR;
      p.legL.angle = J.rL; p.legR.angle = J.rR;
      p.legL.scaleY = p.legL.bs * (1 - J.lL); p.legR.scaleY = p.legR.bs * (1 - J.lR);
      const b = J.bob;
      for (const n of ["cape", "legL", "legR", "body"]) p[n].y = p[n].by + b;
      p.armL.y = p.armL.by + b - br * 1.6 * deep; p.armR.y = p.armR.by + b - br * 1.6 * deep;
      p.head.y += b * 1.08;
      p.head.angle += J.tilt * 0.6;
      // Jubah berkibar saat berlari dan di udara (bagian yang "tertinggal" di belakang gerak).
      if (J.flap > 0.02){
        p.cape.angle += (Math.sin(t * TAU * 3.1) * 7 - c.runDir * 12) * J.flap;
        p.cape.scaleX = p.cape.bs * (1 + Math.sin(t * TAU * 2.3) * 0.07 * J.flap);
      } else p.cape.scaleX = p.cape.bs;
      tilt = J.tilt;
    }
    c.angle = c.extra.lean + tilt;
    if (c.hat && c.hat.active){
      const a = p.head.angle * Math.PI / 180, dy = R.hat.dy;
      c.hat.x = p.head.x - dy * Math.sin(a);
      c.hat.y = p.head.y + dy * Math.cos(a);
      c.hat.angle = p.head.angle;
      if (c.hat.anim) c.hat.anim(time / 1000);
    }
  };
  scene.events.on("update", tick);
  const off = () => scene.events.off("update", tick);
  c.once("destroy", off);
  scene.events.once("shutdown", off);

  // Kedip acak, kadang dua kali.
  const blink = () => {
    if (!c.active) return;
    if (c.face === "idle" || c.face === "wow"){
      const once = after => { c.blinking = true; show(); scene.time.delayedCall(110, () => { if (!c.active) return; c.blinking = false; show(); after && after(); }); };
      once(Math.random() < 0.25 ? () => scene.time.delayedCall(140, () => c.active && once()) : null);
    }
    scene.time.delayedCall(1800 + Math.random() * 3200, blink);
  };
  scene.time.delayedCall(600 + Math.random() * 2000, blink);

  // Gerak iseng saat diam, supaya tokoh tidak terasa seperti patung: menoleh kiri-kanan, memiringkan kepala,
  // memantul kecil di tempat, tersenyum sebentar, atau mengibas ekor dan jubah.
  const fidget = () => {
    if (!c.active) return;
    scene.time.delayedCall(2800 + Math.random() * 4000, fidget);
    if (!c.fidget || c.jumping || c.calm < 1 || c.face !== c.restFace || c.blinking) return;
    const k = Math.floor(Math.random() * (limbs ? 7 : 5));
    if (k >= 5){
      // Melambai atau menari kecil sambil tersenyum.
      c.setFace("happy");
      if (k === 5) c.poseFor("wave", 1500); else { c.discoSide = Math.random() < 0.5 ? 1 : -1; c.poseFor("disco", 700); }
      scene.time.delayedCall(1500, () => { if (c.active && !c.jumping && c.face === "happy") c.setFace(c.restFace); });
      return;
    }
    if (k === 0){
      const d = Math.random() < 0.5 ? -1 : 1;
      c.lookT = d * 9;
      scene.time.delayedCall(550, () => { c.lookT = -d * 9; scene.time.delayedCall(550, () => { c.lookT = 0; }); });
    } else if (k === 1){
      scene.tweens.add({ targets: c.extra, head: (Math.random() < 0.5 ? -1 : 1) * 13, duration: 260, yoyo: true, hold: 500, ease: "Sine.easeInOut" });
    } else if (k === 2){
      const s = c.base;
      scene.tweens.chain({ targets: c, tweens: [
        { scaleX: s * 1.08, scaleY: s * 0.92, duration: 110, ease: "Quad.easeOut" },
        { scaleX: s * 0.95, scaleY: s * 1.07, duration: 130 },
        { scaleX: s, scaleY: s, duration: 280, ease: "Back.easeOut" }
      ]});
    } else if (k === 3){
      c.setFace("happy");
      scene.time.delayedCall(800, () => { if (c.active && !c.jumping && c.face === (R.alias.happy || "happy")) c.setFace(c.restFace); });
    } else {
      c.wag = 2.6; scene.time.delayedCall(1000, () => { c.wag = 1; });
    }
  };
  scene.time.delayedCall(1500 + Math.random() * 3000, fidget);

  // Lompat: ancang-ancang (gepeng), melesat (memanjang), diam sebentar di puncak, turun, mendarat (gepeng) lalu memantul.
  c.jump = (height = h * 0.22, opts = {}) => {
    if (c.jumping) return false;
    c.jumping = true;
    const y0 = c.y, s = c.base;
    if (opts.face) c.setFace(opts.face);
    const sx = Math.sign(c.scaleX) || 1; // tokoh yang sedang menghadap ke kiri tetap menghadap ke kiri
    c.jumpPhase = "crouch";
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: sx * s * 1.12, scaleY: s * 0.84, duration: opts.crouch || 90, ease: "Quad.easeOut" },
      { y: y0 - height, scaleX: sx * s * 0.9, scaleY: s * 1.12, duration: opts.up || 230, ease: "Quad.easeOut", onStart: () => { c.jumpPhase = "up"; } },
      { scaleX: sx * s, scaleY: s, duration: 70, onStart: () => { c.jumpPhase = "down"; } },
      { y: y0, scaleX: sx * s * 0.95, scaleY: s * 1.05, duration: opts.down || 190, ease: "Quad.easeIn" },
      { scaleX: sx * s * 1.18, scaleY: s * 0.82, duration: 70, ease: "Quad.easeOut",
        onStart: () => { c.jumpPhase = "land"; dust(scene, c.x, y0, h); if (!opts.quiet) sfx.land(); } },
      { scaleX: sx * s, scaleY: s, duration: 240, ease: "Back.easeOut",
        onComplete: () => { c.jumping = false; c.jumpPhase = null; if (opts.face && opts.back !== false) c.setFace(c.restFace); opts.done && opts.done(); } }
    ]});
    return true;
  };

  // Reaksi singkat: "happy" melompat gembira lalu bersorak, "wow" kaget (tersentak), "no" menggeleng lembut,
  // "oops" tersandung lucu (tangan mengepak, oleng, bintang berputar di kepala), "win" sorakan menang besar.
  const backFace = (f, ms) => scene.time.delayedCall(ms, () => { if (c.active && !c.jumping && c.face === f) c.setFace(c.restFace); });
  c.react = kind => {
    if (kind === "happy"){
      if (!limbs) return c.jump(h * 0.2, { face: "happy" });
      const ok = c.jump(h * 0.22, { face: "happy", back: false, done: () => { c.poseFor("cheer", 950); backFace("happy", 1000); } });
      if (ok) scene.time.delayedCall(260, () => c.active && sparkle(scene, c, 6));
      return ok;
    }
    if (kind === "win"){
      c.setFace("happy");
      const hop = n => c.active && c.jump(h * (n ? 0.26 : 0.36), { face: "happy", back: false, up: 260, done: () => {
        if (n < 2) hop(n + 1); else { c.poseFor("cheer", 1600); backFace("happy", 1700); }
      }});
      hop(0);
      [0, 450, 900].forEach(d => scene.time.delayedCall(d + 250, () => c.active && sparkle(scene, c, 8, true)));
      return true;
    }
    if (kind === "oops"){
      c.setFace("oops");
      if (limbs) c.poseFor("oops", 950);
      const s = c.base, sx = Math.sign(c.scaleX) || 1;
      if (!c.jumping) scene.tweens.chain({ targets: c, tweens: [
        { scaleX: sx * s * 1.14, scaleY: s * 0.82, duration: 90, ease: "Quad.easeOut" },
        { scaleX: sx * s * 0.94, scaleY: s * 1.08, duration: 140 },
        { scaleX: sx * s, scaleY: s, duration: 260, ease: "Back.easeOut" }
      ]});
      if (!limbs) scene.tweens.add({ targets: c.extra, lean: { from: -12, to: 12 }, duration: 150, yoyo: true, repeat: 2, ease: "Sine.easeInOut",
        onComplete: () => { c.extra.lean = 0; } });
      dizzy(scene, c, 900);
      sweat(scene, c);
      backFace("oops", 1050);
      return true;
    }
    if (kind === "wow"){
      c.setFace("wow");
      if (limbs) c.poseFor("surprise", 650);
      if (!c.jumping){
        const s = c.base;
        scene.tweens.chain({ targets: c, tweens: [
          { scaleX: s * 0.9, scaleY: s * 1.12, duration: 80, ease: "Quad.easeOut" },
          { scaleX: s, scaleY: s, duration: 260, ease: "Back.easeOut" }
        ]});
      }
      scene.time.delayedCall(700, () => { if (c.active && c.face === "wow") c.setFace(c.restFace); });
      return true;
    }
    if (kind === "no"){
      c.setFace("no");
      if (limbs) c.poseFor("shrug", 750);
      scene.tweens.add({ targets: c.extra, head: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2,
        onComplete: () => { c.extra.head = 0; if (c.active) c.setFace(c.restFace); } });
      return true;
    }
  };
  // Pahlawan selalu memakai topi dan jubah pilihan anak, di semua game dan layar hadiah.
  // opts.plain: tokoh polos (misalnya untuk membuat gambar pose di tombol).
  if (!opts.plain && type === heroType(scene) && scene.game) wearHat(scene, c);
  return c;
}

// ---------- efek kecil ----------
// Debu bulat di kaki saat mendarat.
export function dust(scene, x, y, size, n = 6){
  for (let i = 0; i < n; i++){
    const dir = i % 2 ? 1 : -1, r = size * (0.04 + Math.random() * 0.035);
    const d = scene.add.circle(x + dir * size * 0.12, y - r * 0.4, r, 0xffffff, 0.9);
    scene.tweens.add({ targets: d, x: d.x + dir * size * (0.15 + Math.random() * 0.22), y: d.y - size * (0.02 + Math.random() * 0.07),
      scale: 1.7, alpha: 0, duration: 380 + Math.random() * 220, ease: "Quad.easeOut", onComplete: () => d.destroy() });
  }
}

// Kilau bintang berwarna yang memancar dari atas kepala tokoh (senang, menang).
const SPARK = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xA879F0, 0x7CE38B];
export function sparkle(scene, c, n = 6, big = false){
  const h = c.rigH, x = c.x, y = c.y - h * 1.02;
  for (let i = 0; i < n; i++){
    const a = -Math.PI * (0.08 + 0.84 * (i + Math.random() * 0.6) / n), r = h * (big ? 0.12 : 0.08);
    const sh = i % 3 === 2 ? scene.add.circle(x, y, r * 0.35, SPARK[i % 6]) : scene.add.star(x, y, 5, r * 0.4, r, SPARK[i % 6]);
    sh.setStrokeStyle(Math.max(1, h * 0.008), 0x2B2350).setDepth((c.depth || 0) + 1).setScale(0.2);
    const d = h * (big ? 0.75 : 0.5) * (0.7 + Math.random() * 0.5);
    scene.tweens.add({ targets: sh, scale: 1, duration: 140, ease: "Back.easeOut" });
    scene.tweens.add({ targets: sh, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, angle: 220, duration: 650, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: sh, alpha: 0, scale: 0.3, delay: 420, duration: 380, onComplete: () => sh.destroy() });
  }
}

// Bintang kecil berputar mengitari kepala setelah tersandung (lucu, tidak menakutkan).
export function dizzy(scene, c, ms = 900){
  const R = c.rigH ? c.rigH / c.base : 250, top = -R * 0.98, ring = scene.add.container(0, top);
  const stars = [0, 1, 2].map(i => scene.add.star(0, 0, 5, R * 0.03, R * 0.07, SPARK[i]).setStrokeStyle(R * 0.012, 0x2B2350));
  ring.add(stars); c.add(ring);
  const o = { a: 0 };
  scene.tweens.add({ targets: o, a: TAU * 2.2, duration: ms, onUpdate: () => {
    stars.forEach((s, i) => { const q = o.a + i * TAU / 3; s.x = Math.cos(q) * R * 0.3; s.y = Math.sin(q) * R * 0.08; s.angle = q * 60; s.setScale(0.75 + 0.25 * Math.sin(q)); });
  }});
  scene.tweens.add({ targets: ring, alpha: 0, delay: ms - 200, duration: 200, onComplete: () => ring.destroy() });
}

// Tetes keringat biru yang meluncur dari samping kepala.
export function sweat(scene, c){
  const R = c.rigH ? c.rigH / c.base : 250;
  const d = scene.add.ellipse(R * 0.28, -R * 0.82, R * 0.05, R * 0.075, 0x8ED8FF).setStrokeStyle(R * 0.01, 0x2B2350).setScale(0.2);
  c.add(d);
  scene.tweens.add({ targets: d, scale: 1, duration: 140, ease: "Back.easeOut" });
  scene.tweens.add({ targets: d, x: d.x + R * 0.06, y: d.y + R * 0.16, alpha: 0, delay: 200, duration: 520, ease: "Quad.easeIn", onComplete: () => d.destroy() });
}

// Bintang "PLAK" bergerigi di titik tepukan: muncul cepat, membesar, lalu hilang.
export function impact(scene, x, y, U, color = COLOR.kuning){
  const s = scene.add.star(x, y, 9, U * 4, U * 9, color).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(40).setScale(0.3).setAngle(Math.random() * 40);
  const w = scene.add.star(x, y, 9, U * 2, U * 4.5, 0xffffff).setDepth(41).setScale(0.3).setAngle(s.angle);
  scene.tweens.add({ targets: [s, w], scale: 1.15, duration: 90, ease: "Back.easeOut" });
  scene.tweens.add({ targets: [s, w], alpha: 0, scale: 1.4, duration: 220, delay: 150, onComplete: () => { s.destroy(); w.destroy(); } });
}

// Cincin yang melebar (benturan, ketukan).
export function ring(scene, x, y, U, color = 0xffffff, r = 3){
  const o = scene.add.circle(x, y, U * r, 0xffffff, 0).setStrokeStyle(U * 0.7, color).setDepth(30);
  scene.tweens.add({ targets: o, scale: 2.4, alpha: 0, duration: 320, ease: "Quad.easeOut", onComplete: () => o.destroy() });
}

// Angka besar yang muncul lalu melayang naik, supaya anak melihat hitungan, bukan hanya mendengar.
export function popNumber(scene, x, y, n, U, color = "#FFD23F"){
  scene.events.emit("good", x, y, n); // misi: tanda berhasil untuk sorakan Super L dan combo (lihat cheer.js)
  const t = text(scene, x, y, String(n), U * 11, color).setDepth(45).setScale(0.2);
  scene.tweens.chain({ targets: t, tweens: [
    { scaleX: 1.25, scaleY: 0.85, duration: 120, ease: "Quad.easeOut" },
    { scaleX: 0.9, scaleY: 1.15, duration: 110 },
    { scaleX: 1, scaleY: 1, duration: 140, ease: "Back.easeOut" },
    { y: y - U * 14, alpha: 0, duration: 700, delay: 250, ease: "Quad.easeIn", onComplete: () => t.destroy() }
  ]});
  return t;
}

// ---------- gerak latar ----------
// Bergoyang pelan bolak-balik (pohon, bunga, balon, rumput). Titik putar = titik asal objek.
export function sway(scene, obj, deg = 3, dur = 1600){
  obj.setAngle(-deg);
  return scene.tweens.add({ targets: obj, angle: deg, duration: dur * (0.85 + Math.random() * 0.3), yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay: Math.random() * dur });
}

// "Bernapas": memanjang dan memendek bergantian, volume tetap terasa sama.
export function breathe(scene, obj, amt = 0.04, dur = 1200, delay = 0){
  const sx = obj.scaleX, sy = obj.scaleY;
  return scene.tweens.add({ targets: obj, scaleY: sy * (1 + amt), scaleX: sx * (1 - amt * 0.6), duration: dur, yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay });
}

// Rumput kecil di (x, y) yang bergoyang.
export function grass(scene, x, y, U, color = COLOR.hijauTua){
  const g = scene.add.graphics({ x, y });
  g.fillStyle(color, 1);
  g.fillTriangle(-U * 1.6, 0, -U * 0.6, 0, -U * 1.8, -U * 3.2);
  g.fillTriangle(-U * 0.5, 0, U * 0.5, 0, 0, -U * 4.2);
  g.fillTriangle(U * 0.6, 0, U * 1.6, 0, U * 1.9, -U * 3);
  sway(scene, g, 7, 1300);
  return g;
}

// Burung kecil yang sesekali terbang melintas. Bisa disentuh: bercuit dan terbang naik.
export function bird(scene, U, y, depth = 2){
  const { W } = unit(scene);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const b = scene.add.container(dir > 0 ? -U * 8 : W + U * 8, y).setDepth(depth);
  const wing = side => {
    const g = scene.add.graphics();
    g.lineStyle(U * 0.9, COLOR.garis, 1);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(side * U * 1.6, -U * 1.3); g.lineTo(side * U * 3.4, -U * 0.4); g.strokePath();
    return g;
  };
  const wl = wing(-1), wr = wing(1);
  const body = scene.add.ellipse(0, U * 0.2, U * 2.2, U * 1.5, 0xFF8A1F).setStrokeStyle(U * 0.4, COLOR.garis);
  b.add([wl, wr, body]);
  scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  const span = W + U * 16, dur = 9000 + Math.random() * 4000;
  scene.tweens.add({ targets: b, x: b.x + dir * span, duration: dur, onComplete: () => b.destroy() });
  scene.tweens.add({ targets: b, y: y - U * 3, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  b.setSize(U * 10, U * 8).setInteractive();
  b.on("pointerdown", () => {
    sfx.chirp();
    scene.tweens.killTweensOf(b);
    scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 70, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: b, y: -U * 12, x: b.x + dir * U * 20, angle: -dir * 20, duration: 900, ease: "Quad.easeIn", onComplete: () => b.destroy() });
  });
  return b;
}

// Daun atau kelopak bunga yang jatuh melayang. Jumlahnya dibatasi supaya tetap ringan.
export function leaves(scene, U, opts = {}){
  const { W, H } = unit(scene);
  const cols = opts.colors || [0xFF8A1F, 0x7ED36B, 0xFF8FB1, 0xFFD23F];
  const max = opts.max || 5, bottom = opts.bottom || H;
  let alive = 0;
  const one = () => {
    if (alive >= max) return;
    alive++;
    const x = Math.random() * W, l = scene.add.ellipse(x, -U * 3, U * 1.4, U * 2.4, cols[Math.floor(Math.random() * cols.length)]).setDepth(opts.depth || 3);
    const dur = 7000 + Math.random() * 4000;
    scene.tweens.add({ targets: l, y: bottom - U * (2 + Math.random() * 6), duration: dur, ease: "Sine.easeIn",
      onComplete: () => scene.tweens.add({ targets: l, alpha: 0, duration: 800, onComplete: () => { l.destroy(); alive--; } }) });
    scene.tweens.add({ targets: l, x: x + U * (6 + Math.random() * 6), duration: 1400 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: l, angle: 160, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  };
  return scene.time.addEvent({ delay: opts.every || 1600, loop: true, callback: one });
}

// Awan yang terus berjalan pelan ke kanan lalu muncul lagi dari kiri. Awan kecil lebih lambat (seolah lebih jauh).
export function drifting(scene, clouds, U){
  const { W } = unit(scene);
  if (typeof window !== "undefined" && window.__lite) return; // mode hemat: latar diam
  const tick = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    for (const c of clouds){
      if (!c.active) continue;
      c.x += c.speed * U * dt;
      if (c.x - c.displayWidth / 2 > W) c.x = -c.displayWidth / 2;
    }
  };
  scene.events.on("update", tick);
  scene.events.once("shutdown", () => scene.events.off("update", tick));
}

// ---------- pindah layar: gelembung oranye dan kuning ----------
// Keluar: dua lingkaran tumbuh dari titik sentuh menutup layar. Masuk: lingkaran mengecil membuka layar baru.
export function goTo(scene, key, info, x, y){
  if (scene.__going) return false;
  scene.__going = true;
  const { W, H } = unit(scene);
  if (x === undefined){ x = W / 2; y = H / 2; }
  const R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 10;
  // Penghalang sentuhan selama pindah layar.
  scene.add.zone(0, 0, W, H).setOrigin(0).setDepth(999).setInteractive();
  sfx.swoosh();
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(x, y, R, col).setDepth(1000 + i).setScale(0.001);
    scene.tweens.add({ targets: o, scale: 1, duration: 360, delay: i * 80, ease: "Cubic.easeIn",
      onComplete: i ? () => { scene.game.registry.set("wipe", true); artReady().then(() => scene.scene.isActive() && scene.scene.start(key, info)); } : null });
  });
  return true;
}

export function wipeIn(scene){
  scene.__going = false;
  if (!scene.game.registry.get("wipe")) return;
  scene.game.registry.set("wipe", false);
  const { W, H } = unit(scene);
  const R = Math.hypot(W, H) / 2 + 10;
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(W / 2, H / 2, R, col).setDepth(1000 + i);
    scene.tweens.add({ targets: o, scale: 0.001, duration: 380, delay: (1 - i) * 90 + 40, ease: "Cubic.easeOut", onComplete: () => o.destroy() });
  });
}
