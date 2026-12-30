// Tempat bermain di Kota Jeruk. Setiap tempat memperlihatkan permainannya sendiri (balon melayang, bebek berenang,
// kereta berjalan) supaya anak yang belum bisa membaca langsung tahu isinya. Semua digambar di sekitar titik (0,0) =
// tengah pulau rumput, dengan s = lebar pulau. Setiap tempat punya gerak diam sendiri dan reaksi saat disentuh.
import { fit, COLOR, burst, FONT } from "../core/ui.js";
import { sfx, playNote } from "../core/audio.js";

const LINE = COLOR.garis;

// Pulau rumput tempat setiap permainan berdiri: pulau timbul gaya 2.5D kartun. Muka rumput di atas, sisi tanah yang tebal
// di bawahnya, bayangan jatuh ke kanan bawah (satu arah cahaya untuk semua benda), garis tepi navy satu tebal.
// Di Pantai Ceria sisi pulau berupa pasir. Warna khas tiap permainan ada di bangunannya sendiri.
function pad(scene, c, s, accent){
  const g = scene.add.graphics();
  const w = s * 0.96, h = s * 0.3, dz = s * 0.075, lw = Math.max(2, s * 0.018);
  const beach = scene.game.registry.get("curWorld") === 2;
  const side = beach ? 0xE0B872 : 0xB9824F, sideDark = beach ? 0xC99A55 : 0x8F6137;
  g.fillStyle(0x2B2350, 0.16); g.fillEllipse(s * 0.04, dz + s * 0.05, w * 1.04, h * 1.12);
  // Sisi tebal (tanah/pasir): elips bawah + persegi penghubung, dengan garis lapisan tanah.
  g.fillStyle(side, 1); g.fillEllipse(0, dz, w, h); g.fillRect(-w / 2, 0, w, dz);
  g.fillStyle(sideDark, 1); g.fillEllipse(0, dz + h * 0.06, w * 0.9, h * 0.62);
  g.fillStyle(side, 1); g.fillEllipse(0, dz - h * 0.04, w * 0.92, h * 0.7);
  // Muka rumput dengan sorot kiri atas.
  g.fillStyle(0x6CC257, 1); g.fillEllipse(0, 0, w, h);
  g.fillStyle(0x8ED870, 1); g.fillEllipse(-s * 0.02, -h * 0.06, w * 0.94, h * 0.84);
  g.fillStyle(0xC4F0AE, 0.75); g.fillEllipse(-s * 0.16, -h * 0.22, w * 0.42, h * 0.26);
  // Garis tepi siluet: muka di atas, sisi tebal di bawah.
  g.lineStyle(lw, LINE, 1);
  g.strokeEllipse(0, 0, w, h);
  g.beginPath(); g.moveTo(-w / 2, 0); g.lineTo(-w / 2, dz); g.strokePath();
  g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, dz); g.strokePath();
  g.beginPath();
  for (let k = 0; k <= 24; k++){ const a = Math.PI * k / 24, px = Math.cos(a) * w / 2, py = dz + Math.sin(a) * h / 2; k ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.strokePath();
  c.add(g);
  return g;
}

// Tiap pembuat mengembalikan { poke() } dan memasang animasi diamnya sendiri.
const BUILD = {
  nyamuk(scene, c, s){
    pad(scene, c, s, 0xA879F0);
    const g = scene.add.graphics();
    g.fillStyle(0xFFF4E0, 1); g.fillRoundedRect(-s * 0.27, -s * 0.5, s * 0.54, s * 0.46, s * 0.04);
    g.lineStyle(s * 0.022, LINE, 1); g.strokeRoundedRect(-s * 0.27, -s * 0.5, s * 0.54, s * 0.46, s * 0.04);
    g.fillStyle(0xA879F0, 1); g.fillTriangle(-s * 0.36, -s * 0.47, s * 0.36, -s * 0.47, 0, -s * 0.8);
    g.strokeTriangle(-s * 0.36, -s * 0.47, s * 0.36, -s * 0.47, 0, -s * 0.8);
    // Jendela malam dengan bulan: rumah tempat Mars mau tidur siang.
    g.fillStyle(0x2B2350, 1); g.fillCircle(0, -s * 0.29, s * 0.12); g.strokeCircle(0, -s * 0.29, s * 0.12);
    g.fillStyle(0xFFD23F, 1); g.fillCircle(-s * 0.02, -s * 0.31, s * 0.06);
    g.fillStyle(0x2B2350, 1); g.fillCircle(s * 0.015, -s * 0.33, s * 0.05);
    g.fillStyle(0xffffff, 1); g.fillCircle(s * 0.06, -s * 0.24, s * 0.012); g.fillCircle(-s * 0.06, -s * 0.22, s * 0.01);
    c.add(g);
    const m = fit(scene.add.image(0, 0, "mosquito"), s * 0.24);
    c.add(m);
    let t = Math.random() * 6, spin = 0;
    const tick = (time, delta) => {
      if (!m.active) return;
      t += delta / 1000 * 1.6;
      const x = Math.sin(t) * s * 0.42, y = -s * 0.62 + Math.sin(t * 2) * s * 0.12;
      m.setFlipX(Math.cos(t) < 0); m.setPosition(x, y + Math.sin(time / 70) * s * 0.01);
      if (spin > 0){ spin -= delta; m.angle += delta * 0.9; if (spin <= 0){ m.angle = 0; m.setTexture("mosquito"); } }
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){ m.setTexture("mosquitoDizzy"); spin = 900; sfx.dizzy(); } };
  },

  bola(scene, c, s){
    pad(scene, c, s, 0xFF8A1F);
    const cs = s * 0.24, crates = [];
    [["crateYellow", -0.13, -0.12], ["cratePink", 0.13, -0.12], ["crateBlue", 0, -0.37]].forEach(([k, x, y]) => {
      const box = scene.add.container(x * s, y * s);
      const img = fit(scene.add.image(0, 0, k), cs);
      const eyes = scene.add.image(0, -cs * 0.05, "crateEyes"); eyes.setScale(cs * 0.72 / eyes.width);
      box.add([img, eyes]); c.add(box); crates.push({ box, eyes });
    });
    // Kotak berkedip dan melirik bola.
    scene.time.addEvent({ delay: 2300, loop: true, callback: () => {
      const k = crates[Math.floor(Math.random() * crates.length)];
      if (!k.eyes.active || k.eyes.texture.key !== "crateEyes") return;
      k.eyes.setTexture("crateEyesBlink"); scene.time.delayedCall(120, () => { if (k.eyes.active && k.eyes.texture.key === "crateEyesBlink") k.eyes.setTexture("crateEyes"); });
    }});
    const ball = fit(scene.add.image(s * 0.36, -s * 0.1, "ball"), s * 0.17);
    c.add(ball);
    const bounce = (h, dur) => scene.tweens.add({ targets: ball, y: -s * 0.1 - h, duration: dur, yoyo: true, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: ball, y: -s * 0.3, duration: 420, yoyo: true, repeat: -1, ease: "Quad.easeOut", repeatDelay: 500 });
    return { poke(){
      sfx.boing();
      crates.forEach((k, i) => {
        k.eyes.setTexture("crateEyesWow");
        scene.tweens.add({ targets: k.box, angle: { from: -9, to: 9 }, duration: 90, yoyo: true, repeat: 2, delay: i * 50,
          onComplete: () => { k.box.angle = 0; if (k.eyes.active) k.eyes.setTexture("crateEyes"); } });
      });
      bounce(s * 0.2, 300);
    } };
  },

  balon(scene, c, s){
    pad(scene, c, s, 0xFF8FB1);
    const strings = scene.add.graphics(); c.add(strings);
    const knot = { x: 0, y: -s * 0.06 };
    const g = scene.add.graphics();
    g.fillStyle(0xFF8A1F, 1); g.fillRoundedRect(-s * 0.07, -s * 0.12, s * 0.14, s * 0.1, s * 0.02);
    g.lineStyle(s * 0.018, LINE, 1); g.strokeRoundedRect(-s * 0.07, -s * 0.12, s * 0.14, s * 0.1, s * 0.02);
    c.add(g);
    const bh = s * 0.36, ball = [];
    [["merah", -0.2, -0.6], ["kuning", 0, -0.76], ["biru", 0.2, -0.6]].forEach(([k, x, y], i) => {
      const b = fit(scene.add.image(x * s, y * s, "balloon_" + k), bh);
      b.y0 = b.y; c.add(b); ball.push(b);
      scene.tweens.add({ targets: b, y: b.y0 - s * 0.04, angle: { from: -5, to: 5 }, duration: 1100 + i * 230, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 300 });
    });
    const tick = () => {
      if (!strings.active) return;
      strings.clear(); strings.lineStyle(Math.max(1.5, s * 0.012), LINE, 1);
      for (const b of ball){
        const bx = b.x - Math.sin(b.rotation) * bh * -0.5, by = b.y + Math.cos(b.rotation) * bh * 0.5;
        strings.beginPath(); strings.moveTo(bx, by);
        strings.lineTo((bx + knot.x) / 2 + s * 0.02, (by + knot.y - s * 0.06) / 2); strings.lineTo(knot.x, knot.y - s * 0.06); strings.strokePath();
      }
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){
      sfx.pop();
      const b = ball[1];
      scene.tweens.killTweensOf(b);
      scene.tweens.chain({ targets: b, tweens: [
        { y: b.y0 - s * 0.3, scaleX: b.scaleX * 1.08, scaleY: b.scaleY * 1.08, duration: 380, ease: "Quad.easeOut" },
        { y: b.y0, scaleX: b.scaleX, scaleY: b.scaleY, duration: 600, ease: "Bounce.easeOut" }
      ], onComplete: () => scene.tweens.add({ targets: b, y: b.y0 - s * 0.04, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" }) });
    } };
  },

  bebek(scene, c, s){
    pad(scene, c, s, 0x38C1C9);
    const g = scene.add.graphics();
    g.fillStyle(0x7FD3F0, 1); g.fillEllipse(0, -s * 0.04, s * 0.8, s * 0.27);
    g.fillStyle(0xB5E8FA, 1); g.fillEllipse(-s * 0.12, -s * 0.07, s * 0.36, s * 0.09);
    g.lineStyle(s * 0.02, LINE, 1); g.strokeEllipse(0, -s * 0.04, s * 0.8, s * 0.27);
    c.add(g);
    const ripples = scene.add.graphics(); c.add(ripples);
    const duck = fit(scene.add.image(0, -s * 0.06, "duck"), s * 0.36).setOrigin(0.5, 0.8);
    duck.y0 = duck.y; c.add(duck);
    scene.tweens.add({ targets: duck, y: duck.y0 - s * 0.02, angle: { from: -4, to: 4 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: duck, x: { from: -s * 0.14, to: s * 0.14 }, duration: 3200, yoyo: true, repeat: -1, ease: "Sine.easeInOut",
      onYoyo: () => duck.setFlipX(true), onRepeat: () => duck.setFlipX(false) });
    // Riak air pelan.
    let r = 0;
    const tick = (time, delta) => {
      if (!ripples.active) return;
      r = (r + delta / 2200) % 1;
      ripples.clear(); ripples.lineStyle(Math.max(1.5, s * 0.012), 0xffffff, 0.8 * (1 - r));
      ripples.strokeEllipse(duck.x, -s * 0.04, s * (0.2 + r * 0.4), s * (0.06 + r * 0.12));
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){
      sfx.quack(); duck.setTexture("duckHappy");
      scene.tweens.add({ targets: duck, scaleY: duck.scaleY * 1.15, scaleX: duck.scaleX * 0.9, y: duck.y - s * 0.16, duration: 200, yoyo: true, ease: "Quad.easeOut",
        onComplete: () => { sfx.splash(); if (duck.active) duck.setTexture("duck"); } });
      for (let i = 0; i < 6; i++){
        const d = scene.add.circle(duck.x, -s * 0.04, s * 0.02, 0x7FD3F0).setStrokeStyle(s * 0.008, LINE); c.add(d);
        const a = -Math.PI * (0.15 + 0.7 * i / 5);
        scene.tweens.add({ targets: d, x: duck.x + Math.cos(a) * s * 0.25, y: -s * 0.04 + Math.sin(a) * s * 0.2, alpha: 0, duration: 450, delay: 300, onComplete: () => d.destroy() });
      }
    } };
  },

  kereta(scene, c, s){
    pad(scene, c, s, 0x6CCB5F);
    const g = scene.add.graphics();
    // Stasiun kecil di belakang rel.
    g.fillStyle(0xFFF4E0, 1); g.fillRect(-s * 0.36, -s * 0.5, s * 0.22, s * 0.34);
    g.lineStyle(s * 0.018, LINE, 1); g.strokeRect(-s * 0.36, -s * 0.5, s * 0.22, s * 0.34);
    g.fillStyle(0xFF5A5A, 1); g.fillTriangle(-s * 0.4, -s * 0.48, -s * 0.1, -s * 0.48, -s * 0.25, -s * 0.64);
    g.strokeTriangle(-s * 0.4, -s * 0.48, -s * 0.1, -s * 0.48, -s * 0.25, -s * 0.64);
    g.fillStyle(0x8FD8FF, 1); g.fillRect(-s * 0.3, -s * 0.42, s * 0.1, s * 0.09); g.strokeRect(-s * 0.3, -s * 0.42, s * 0.1, s * 0.09);
    // Rel.
    g.fillStyle(0x8A5A2B, 1); for (let x = -0.42; x <= 0.42; x += 0.09) g.fillRect(x * s - s * 0.02, -s * 0.09, s * 0.04, s * 0.05);
    g.fillStyle(0x737C92, 1); g.fillRect(-s * 0.46, -s * 0.085, s * 0.92, s * 0.018);
    c.add(g);
    const eh = s * 0.3;
    const eng = fit(scene.add.image(0, -s * 0.07, "engine").setOrigin(0.5, 1), eh).setFlipX(true);
    c.add(eng);
    let dir = 1, puffT = 0, speed = 1;
    const ew = eh * 200 / 150, lim = s * 0.18;
    const puff = big => {
      const cx = eng.x + dir * (0.28) * ew, cy = eng.y - eh * 0.92;
      const p = scene.add.circle(cx, cy, s * (big ? 0.05 : 0.035), 0xffffff, 0.95).setStrokeStyle(s * 0.008, 0xBFD3E6);
      c.add(p);
      scene.tweens.add({ targets: p, y: cy - s * (big ? 0.3 : 0.18), x: cx - dir * s * 0.06, scale: big ? 2 : 1.6, alpha: 0, duration: big ? 900 : 1100, onComplete: () => p.destroy() });
    };
    const tick = (time, delta) => {
      if (!eng.active) return;
      eng.x += dir * s * 0.09 * speed * delta / 1000;
      if (eng.x > lim){ eng.x = lim; dir = -1; eng.setFlipX(false); }
      if (eng.x < -lim * 0.4){ eng.x = -lim * 0.4; dir = 1; eng.setFlipX(true); }
      eng.y = -s * 0.07 - Math.abs(Math.sin(time / 110)) * s * 0.006;
      puffT -= delta; if (puffT <= 0){ puffT = 700 / speed; puff(false); }
      if (speed > 1) speed = Math.max(1, speed - delta / 600);
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){
      sfx.whistle(); speed = 4;
      for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 140, () => eng.active && puff(true));
      scene.tweens.add({ targets: eng, scaleY: eng.scaleY * 1.1, scaleX: eng.scaleX * 0.94, duration: 120, yoyo: true });
    } };
  },

  terbang(scene, c, s){
    pad(scene, c, s, 0x3D8BFF);
    const cloud = fit(scene.add.image(0, -s * 0.48, "cloud"), s * 0.4);
    cloud.y0 = cloud.y; c.add(cloud);
    scene.tweens.add({ targets: cloud, y: cloud.y0 - s * 0.04, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const fruits = [0, 1].map(i => { const f = fit(scene.add.image(0, 0, "fruit_jeruk"), s * 0.13); c.add(f); return f; });
    // Bukit kecil dengan landasan.
    const g = scene.add.graphics();
    g.fillStyle(0x5BB54E, 1); g.fillEllipse(s * 0.18, -s * 0.06, s * 0.34, s * 0.14);
    g.fillStyle(0xFF8A1F, 1); g.fillRect(s * 0.1, -s * 0.13, s * 0.16, s * 0.025);
    c.add(g);
    const trail = scene.add.graphics(); c.add(trail);
    const mars = fit(scene.add.image(0, 0, "marsHappy"), s * 0.38);
    c.add(mars);
    let t = 0, fast = 0;
    const tick = (time, delta) => {
      if (!mars.active) return;
      t += delta / 1000 * (1.2 + fast * 3); if (fast > 0) fast = Math.max(0, fast - delta / 900);
      const x = Math.cos(t) * s * 0.3, y = -s * 0.44 + Math.sin(t) * s * 0.17;
      const vx = -Math.sin(t), vy = Math.cos(t);
      mars.setPosition(x, y); mars.setFlipX(vx < 0); mars.angle = vy * 15 * (vx < 0 ? -1 : 1);
      fruits.forEach((f, i) => { const a = t * 0.5 + i * Math.PI; f.setPosition(Math.cos(a) * s * 0.22, -s * 0.66 + Math.sin(a * 2) * s * 0.05); });
      trail.clear(); trail.lineStyle(Math.max(1.5, s * 0.014), 0xffffff, 0.9);
      for (let k = 0; k < 3; k++){
        const yy = y - s * 0.04 + k * s * 0.04, x0 = x - Math.sign(vx || 1) * s * (0.12 + k * 0.02);
        trail.lineBetween(x0, yy, x0 - Math.sign(vx || 1) * s * 0.08, yy);
      }
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){ sfx.swoosh(); fast = 1; } };
  },

  dapur(scene, c, s){
    pad(scene, c, s, 0xFF5A5A);
    const cat = fit(scene.add.image(0, -s * 0.22, "catOrange").setOrigin(0.5, 1), s * 0.42);
    cat.y0 = cat.y; c.add(cat);
    scene.tweens.add({ targets: cat, y: cat.y0 + s * 0.06, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut", hold: 600, repeatDelay: 800 });
    const g = scene.add.graphics();
    // Tiang dan tenda garis-garis.
    g.fillStyle(0xE7A86A, 1); g.fillRect(-s * 0.37, -s * 0.78, s * 0.035, s * 0.5); g.fillRect(s * 0.335, -s * 0.78, s * 0.035, s * 0.5);
    for (let i = 0; i < 6; i++){
      g.fillStyle(i % 2 ? 0xffffff : 0xFF5A5A, 1);
      const x0 = -s * 0.42 + i * s * 0.14;
      g.fillRect(x0, -s * 0.86, s * 0.14, s * 0.08); g.fillCircle(x0 + s * 0.07, -s * 0.78, s * 0.07);
    }
    g.lineStyle(s * 0.018, LINE, 1); g.strokeRect(-s * 0.42, -s * 0.86, s * 0.84, s * 0.08);
    // Meja jual di depan kucing.
    g.fillStyle(0xFFC46B, 1); g.fillRoundedRect(-s * 0.36, -s * 0.3, s * 0.72, s * 0.28, s * 0.03);
    g.strokeRoundedRect(-s * 0.36, -s * 0.3, s * 0.72, s * 0.28, s * 0.03);
    g.fillStyle(0xE7A86A, 1); g.fillRoundedRect(-s * 0.4, -s * 0.34, s * 0.8, s * 0.06, s * 0.02);
    g.strokeRoundedRect(-s * 0.4, -s * 0.34, s * 0.8, s * 0.06, s * 0.02);
    c.add(g);
    const fr = [["apel", -0.26], ["pisang", 0.24]].map(([k, x]) => { const f = fit(scene.add.image(x * s, -s * 0.4, "fruit_" + k), s * 0.15); c.add(f); return f; });
    fr.forEach((f, i) => scene.tweens.add({ targets: f, y: f.y - s * 0.02, duration: 700, yoyo: true, repeat: -1, delay: i * 350, ease: "Sine.easeInOut" }));
    return { poke(){
      sfx.meow(); cat.setTexture("catOrangeHappy");
      scene.tweens.killTweensOf(cat);
      scene.tweens.add({ targets: cat, y: cat.y0 - s * 0.08, duration: 220, yoyo: true, hold: 500, ease: "Back.easeOut",
        onComplete: () => { if (!cat.active) return; cat.setTexture("catOrange");
          scene.tweens.add({ targets: cat, y: cat.y0 + s * 0.06, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut", hold: 600, repeatDelay: 800 }); } });
      scene.time.delayedCall(250, () => sfx.yum());
    } };
  },

  tiru(scene, c, s){
    pad(scene, c, s, 0xA879F0);
    // Panggung mini: lantai kayu, lampu warna-warni; kepala Super L menari kiri-kanan, not musik melayang.
    const lw = Math.max(2, s * 0.018), g = scene.add.graphics();
    g.fillStyle(0xC98B52, 1); g.fillRoundedRect(-s * 0.36, -s * 0.16, s * 0.72, s * 0.12, s * 0.03);
    g.fillStyle(0xE8A66B, 1); g.fillRect(-s * 0.34, -s * 0.16, s * 0.68, s * 0.03);
    g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-s * 0.36, -s * 0.16, s * 0.72, s * 0.12, s * 0.03);
    g.fillStyle(0xE0414F, 1); g.fillRect(-s * 0.38, -s * 0.66, s * 0.08, s * 0.5); g.fillRect(s * 0.3, -s * 0.66, s * 0.08, s * 0.5);
    g.fillRect(-s * 0.38, -s * 0.7, s * 0.76, s * 0.07);
    g.strokeRect(-s * 0.38, -s * 0.66, s * 0.08, s * 0.5); g.strokeRect(s * 0.3, -s * 0.66, s * 0.08, s * 0.5); g.strokeRect(-s * 0.38, -s * 0.7, s * 0.76, s * 0.07);
    c.add(g);
    const bulbs = [0xFFD23F, 0x5BC0F8, 0xFF8FB1, 0x7ED36B, 0xFF8A1F].map((col, k) => { const b = scene.add.circle(-s * 0.28 + k * s * 0.14, -s * 0.665, s * 0.022, col).setStrokeStyle(Math.max(1, s * 0.008), LINE); c.add(b); return b; });
    const kid = fit(scene.add.image(0, -s * 0.36, "kidHeadHappy"), s * 0.3); c.add(kid);
    const ky = kid.y;
    scene.tweens.add({ targets: kid, angle: { from: -12, to: 12 }, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: kid, y: ky - s * 0.05, duration: 210, yoyo: true, repeat: -1, ease: "Quad.easeOut" });
    let k = 0;
    const note = () => {
      if (!c.active) return;
      const n = scene.add.text((k % 2 ? 1 : -1) * s * 0.2, -s * 0.4, k % 3 ? "\u266A" : "\u266B", { fontFamily: "Arial", fontSize: Math.round(s * 0.16) + "px", color: "#ffffff", stroke: "#2B2350", strokeThickness: Math.max(2, s * 0.02) }).setOrigin(0.5);
      c.add(n); k++;
      scene.tweens.add({ targets: n, y: n.y - s * 0.3, x: n.x + (k % 2 ? -1 : 1) * s * 0.08, alpha: 0, duration: 1600, onComplete: () => n.destroy() });
      bulbs.forEach((b, i) => b.setAlpha((i + k) % 2 ? 1 : 0.45));
    };
    const ev = scene.time.addEvent({ delay: 650, loop: true, callback: note });
    c.once("destroy", () => ev.remove());
    return { poke(){
      sfx.count(5); scene.time.delayedCall(120, () => sfx.count(8)); note(); note();
      scene.tweens.add({ targets: kid, scaleX: -kid.scaleX, duration: 160, yoyo: true, repeat: 1 });
      burst(scene, c.x, c.y - s * 0.4, s * 0.08, 0xFF8FB1, 8);
    } };
  },

  jejak(scene, c, s){
    pad(scene, c, s, 0xFFD23F);
    const g = scene.add.graphics();
    g.lineStyle(s * 0.035, 0xC98A4B, 1);
    g.lineBetween(-s * 0.2, -s * 0.02, -s * 0.12, -s * 0.5); g.lineBetween(s * 0.2, -s * 0.02, s * 0.12, -s * 0.5);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-s * 0.34, -s * 0.86, s * 0.68, s * 0.5, s * 0.04);
    g.lineStyle(s * 0.008, 0xBFE3FA, 1);
    for (let x = -0.28; x < 0.33; x += 0.08) g.lineBetween(x * s, -s * 0.84, x * s, -s * 0.38);
    for (let y = -0.8; y < -0.37; y += 0.08) g.lineBetween(-s * 0.32, y * s, s * 0.32, y * s);
    g.lineStyle(s * 0.022, LINE, 1); g.strokeRoundedRect(-s * 0.34, -s * 0.86, s * 0.68, s * 0.5, s * 0.04);
    c.add(g);
    const ink = scene.add.graphics(); c.add(ink);
    const goal = fit(scene.add.image(s * 0.24, -s * 0.61, "fruit_jeruk"), s * 0.12); c.add(goal);
    const pen = fit(scene.add.image(0, 0, "iconStar"), s * 0.09); c.add(pen);
    const cols = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x6CCB5F, 0x3D8BFF];
    const pt = u => [(-0.24 + u * 0.48) * s, -s * 0.61 + Math.sin(u * Math.PI * 2) * s * 0.1];
    let p = 0, rate = 1;
    const tick = (time, delta) => {
      if (!ink.active) return;
      p += delta / 2600 * rate;
      if (p > 1.45){ p = 0; rate = 1; }
      const u = Math.min(1, p);
      ink.clear();
      const n = 30, upto = Math.floor(u * n);
      for (let i = 0; i < upto; i++){
        const [x0, y0] = pt(i / n), [x1, y1] = pt((i + 1) / n);
        ink.lineStyle(s * 0.04, cols[Math.floor(i / n * cols.length)], 1); ink.lineBetween(x0, y0, x1, y1);
      }
      const [px, py] = pt(u); pen.setPosition(px, py - s * 0.02).setAngle(time / 4);
      goal.alpha = u >= 1 ? 0.5 + 0.5 * Math.abs(Math.sin(time / 150)) : 1;
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){ sfx.ding(); p = 0; rate = 3; } };
  },
  umpet(scene, c, s){
    pad(scene, c, s, 0xFF8FB1);
    // Semak besar; anak kucing oranye mengintip dari belakangnya, lalu bersembunyi lagi.
    const cat = fit(scene.add.image(s * 0.05, -s * 0.18, "catOrange"), s * 0.42).setOrigin(0.5, 1);
    c.add(cat);
    const g = scene.add.graphics(), lw = Math.max(2, s * 0.02);
    const blobs = [[-0.22, -0.2, 0.17], [0.22, -0.2, 0.17], [0, -0.33, 0.2], [-0.08, -0.12, 0.17], [0.1, -0.12, 0.17]];
    g.fillStyle(LINE, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * s, r * s + lw);
    g.fillStyle(0x4FAE45, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * s, r * s);
    g.fillStyle(0x76CC5E, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s - r * s * 0.25, by * s - r * s * 0.3, r * s * 0.55);
    for (const [fx, fy, col] of [[-0.2, -0.3, 0xFF8FB1], [0.12, -0.42, 0xFFD23F], [0.25, -0.16, 0xFF8FB1]]){ g.fillStyle(col, 1); g.fillCircle(fx * s, fy * s, s * 0.03); }
    c.add(g);
    scene.tweens.add({ targets: g, scaleY: 1.03, scaleX: 0.985, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const lowY = -s * 0.18, upY = -s * 0.42, earY = -s * 0.3;
    let busy = false;
    const peek = (y, hold) => {
      if (busy || !cat.active) return; busy = true;
      scene.tweens.add({ targets: cat, y, duration: 260, ease: "Back.easeOut", yoyo: true, hold, onComplete: () => { busy = false; cat.setTexture("catOrange"); } });
      scene.tweens.add({ targets: g, angle: { from: -3, to: 3 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => g.setAngle(0) });
    };
    const ev = scene.time.addEvent({ delay: 3200, loop: true, callback: () => peek(earY, 700) });
    c.once("destroy", () => ev.remove());
    return { poke(){
      sfx.meow();
      busy = false; scene.tweens.killTweensOf(cat); cat.y = lowY;
      cat.setTexture("catOrangeHappy"); peek(upY, 900);
      burst(scene, c.x, c.y - s * 0.5, s * 0.08, COLOR.kuning, 8);
    } };
  },
  gigi(scene, c, s){
    pad(scene, c, s, 0x38C1C9);
    // Gigi besar tersenyum yang disikat bolak-balik, busa sabun melayang.
    const tooth = scene.add.container(0, -s * 0.36);
    const g = scene.add.graphics(), w = s * 0.42, h = s * 0.48;
    g.fillStyle(0xffffff, 1); g.lineStyle(s * 0.022, LINE, 1);
    g.beginPath();
    g.moveTo(-w * 0.5, -h * 0.25);
    g.arc(-w * 0.25, -h * 0.25, w * 0.25, Math.PI, Math.PI * 1.95);
    g.arc(w * 0.25, -h * 0.25, w * 0.25, Math.PI * 1.05, 0);
    g.lineTo(w * 0.42, h * 0.2); g.lineTo(w * 0.28, h * 0.5); g.lineTo(w * 0.12, h * 0.5); g.lineTo(0, h * 0.25);
    g.lineTo(-w * 0.12, h * 0.5); g.lineTo(-w * 0.28, h * 0.5); g.lineTo(-w * 0.42, h * 0.2);
    g.closePath(); g.fillPath(); g.strokePath();
    g.fillStyle(LINE, 1); g.fillCircle(-w * 0.16, -h * 0.08, s * 0.022); g.fillCircle(w * 0.16, -h * 0.08, s * 0.022);
    g.lineStyle(s * 0.018, LINE, 1); g.beginPath(); g.arc(0, h * 0.02, w * 0.14, 0.3, Math.PI - 0.3); g.strokePath();
    g.fillStyle(0xFF8FB1, 0.6); g.fillEllipse(-w * 0.3, h * 0.05, w * 0.16, w * 0.09); g.fillEllipse(w * 0.3, h * 0.05, w * 0.16, w * 0.09);
    tooth.add(g); c.add(tooth);
    scene.tweens.add({ targets: tooth, scaleY: 1.04, scaleX: 0.97, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const br = scene.add.graphics();
    br.fillStyle(COLOR.oranye, 1); br.fillRoundedRect(0, -s * 0.025, s * 0.32, s * 0.05, s * 0.025);
    br.lineStyle(s * 0.012, LINE, 1); br.strokeRoundedRect(0, -s * 0.025, s * 0.32, s * 0.05, s * 0.025);
    br.fillStyle(0xffffff, 1); br.fillRoundedRect(-s * 0.1, -s * 0.035, s * 0.11, s * 0.07, s * 0.015);
    br.fillStyle(0x8ED8FF, 1); for (let k = 0; k < 4; k++) br.fillRect(-s * 0.095 + k * s * 0.027, -s * 0.075, s * 0.014, s * 0.04);
    br.setPosition(w * 0.45, -s * 0.38).setAngle(-25);
    c.add(br);
    let fast = 1;
    const scrub = () => scene.tweens.add({ targets: br, x: { from: w * 0.35, to: w * 0.6 }, y: { from: -s * 0.42, to: -s * 0.34 }, duration: 260 / fast, yoyo: true, repeat: 3,
      onComplete: () => { if (!br.active) return; fast = 1; scene.time.delayedCall(900, scrub); } });
    scrub();
    const bubbleEv = scene.time.addEvent({ delay: 500, loop: true, callback: () => {
      if (!c.active) return;
      const b = scene.add.circle(w * 0.3 + Math.random() * s * 0.1, -s * 0.45, s * (0.02 + Math.random() * 0.025), 0xffffff, 0.9).setStrokeStyle(s * 0.006, 0x8ED8FF);
      c.add(b);
      scene.tweens.add({ targets: b, y: -s * 0.85, x: b.x + (Math.random() - 0.5) * s * 0.2, alpha: 0, duration: 1600, onComplete: () => b.destroy() });
    }});
    c.once("destroy", () => bubbleEv.remove());
    return { poke(){
      sfx.bubble(); fast = 3;
      scene.tweens.add({ targets: tooth, angle: { from: -8, to: 8 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => tooth.setAngle(0) });
      for (let k = 0; k < 6; k++){
        const st = scene.add.star((Math.random() - 0.5) * w, -s * 0.36 + (Math.random() - 0.5) * h, 4, s * 0.015, s * 0.05, 0xffffff).setStrokeStyle(s * 0.006, 0x8ED8FF);
        c.add(st);
        scene.tweens.add({ targets: st, scale: { from: 0.2, to: 1.3 }, alpha: 0, angle: 90, duration: 600, delay: k * 60, onComplete: () => st.destroy() });
      }
    } };
  },
  warna(scene, c, s){
    pad(scene, c, s, 0xFF5A5A);
    // Kuda-kuda dengan kanvas; bercak cat muncul bergantian, kuas menari di depannya.
    const g = scene.add.graphics(), lw = Math.max(2, s * 0.018);
    g.lineStyle(s * 0.03, 0xA0673A, 1); g.lineBetween(-s * 0.2, -s * 0.05, -s * 0.08, -s * 0.72); g.lineBetween(s * 0.2, -s * 0.05, s * 0.08, -s * 0.72); g.lineBetween(0, -s * 0.05, 0, -s * 0.3);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-s * 0.24, -s * 0.74, s * 0.48, s * 0.42, s * 0.03);
    g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-s * 0.24, -s * 0.74, s * 0.48, s * 0.42, s * 0.03);
    c.add(g);
    const cols = [0xFF5A5A, 0xFFD23F, 0x3D8BFF, 0x5CCB5F, 0xA879F0, 0xFF9F1C];
    const spots = [[-0.12, -0.62, 0.07], [0.1, -0.6, 0.06], [-0.02, -0.46, 0.08], [0.13, -0.42, 0.05], [-0.14, -0.42, 0.05]];
    const blobs = spots.map(([x, y, r], i) => { const b = scene.add.circle(x * s, y * s, r * s, cols[i % cols.length]).setStrokeStyle(lw * 0.6, LINE); c.add(b); return b; });
    let turn = 0;
    const ev = scene.time.addEvent({ delay: 700, loop: true, callback: () => {
      const b = blobs[turn % blobs.length]; turn++;
      if (!b.active) return;
      b.setFillStyle(cols[(turn * 2) % cols.length]);
      scene.tweens.add({ targets: b, scale: { from: 0.3, to: 1 }, duration: 260, ease: "Back.easeOut" });
    }});
    c.once("destroy", () => ev.remove());
    const brush = scene.add.graphics();
    brush.fillStyle(0xA0673A, 1); brush.fillRoundedRect(-s * 0.015, -s * 0.18, s * 0.03, s * 0.18, s * 0.01);
    brush.fillStyle(0xC9CED6, 1); brush.fillRect(-s * 0.02, -s * 0.22, s * 0.04, s * 0.05);
    brush.fillStyle(0xFF5A5A, 1); brush.fillTriangle(-s * 0.02, -s * 0.22, s * 0.02, -s * 0.22, 0, -s * 0.3);
    brush.setPosition(s * 0.3, -s * 0.2).setAngle(20);
    c.add(brush);
    scene.tweens.add({ targets: brush, angle: { from: 5, to: 35 }, y: -s * 0.26, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    return { poke(){
      sfx.paint();
      blobs.forEach((b, i) => scene.time.delayedCall(i * 60, () => { if (!b.active) return; b.setFillStyle(cols[(i + turn) % cols.length]); scene.tweens.add({ targets: b, scale: { from: 1.6, to: 1 }, duration: 300, ease: "Back.easeOut" }); }));
      burst(scene, c.x, c.y - s * 0.5, s * 0.08, 0xFF8FB1, 10);
    } };
  },
  gambar(scene, c, s){
    pad(scene, c, s, 0x3D8BFF);
    // Kertas di papan; pensil menyambung titik menjadi bintang, lalu bintangnya berwarna.
    const g = scene.add.graphics(), lw = Math.max(2, s * 0.018);
    g.fillStyle(0xA0673A, 1); g.fillRoundedRect(-s * 0.28, -s * 0.78, s * 0.56, s * 0.56, s * 0.04);
    g.fillStyle(0xFFFDF6, 1); g.fillRoundedRect(-s * 0.24, -s * 0.74, s * 0.48, s * 0.48, s * 0.03);
    g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-s * 0.28, -s * 0.78, s * 0.56, s * 0.56, s * 0.04);
    c.add(g);
    const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.08 : s * 0.19; return [Math.cos(a) * r, -s * 0.5 + Math.sin(a) * r]; });
    const fill = scene.add.graphics(), ink = scene.add.graphics();
    c.add([fill, ink]);
    const dotsG = scene.add.graphics(); dotsG.fillStyle(LINE, 1); for (const [x, y] of pts) dotsG.fillCircle(x, y, s * 0.012); c.add(dotsG);
    const pen = scene.add.graphics();
    pen.fillStyle(0xFFD23F, 1); pen.fillRect(-s * 0.018, -s * 0.2, s * 0.036, s * 0.16);
    pen.fillStyle(0xF3C9A0, 1); pen.fillTriangle(-s * 0.018, -s * 0.04, s * 0.018, -s * 0.04, 0, 0);
    pen.fillStyle(0xFF8FB1, 1); pen.fillRect(-s * 0.018, -s * 0.23, s * 0.036, s * 0.035);
    pen.setAngle(25); c.add(pen);
    let u = 0, rate = 1;
    const tick = (time, dt) => {
      if (!c.active) return;
      u += dt / 3200 * rate;
      if (u > 1.5){ u = 0; rate = 1; fill.clear(); }
      const t = Math.min(1, u), seg = t * pts.length, n = Math.floor(seg);
      ink.clear(); ink.lineStyle(s * 0.022, 0x3D8BFF, 1); ink.beginPath(); ink.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i <= Math.min(n, pts.length); i++){ const p = pts[i % pts.length]; ink.lineTo(p[0], p[1]); }
      let px = pts[0][0], py = pts[0][1];
      if (n < pts.length){ const a = pts[n], b = pts[(n + 1) % pts.length], f = seg - n; px = a[0] + (b[0] - a[0]) * f; py = a[1] + (b[1] - a[1]) * f; ink.lineTo(px, py); }
      ink.strokePath();
      if (t >= 1 && !fill.done){ fill.done = true; fill.fillStyle(0xFFD23F, 1); fill.fillPoints(pts.map(([x, y]) => ({ x, y })), true); }
      if (t < 1) fill.done = false;
      pen.setPosition(px + s * 0.02, py);
    };
    scene.events.on("update", tick); scene.events.once("shutdown", () => scene.events.off("update", tick));
    return { poke(){ sfx.scribble(); rate = 4; burst(scene, c.x, c.y - s * 0.5, s * 0.08, 0x3D8BFF, 8); } };
  },
  puzzle(scene, c, s){
    pad(scene, c, s, 0x6CCB5F);
    // Empat keping puzzle besar yang saling mengunci; satu keping melayang lepas lalu kembali ke tempatnya.
    const lw = Math.max(2, s * 0.018), q = s * 0.2, ox = -q, oy = -s * 0.62;
    const cols = [0xFF8A1F, 0x3D8BFF, 0xFFD23F, 0xFF8FB1];
    const piece = (col) => { const g = scene.add.graphics(); g.fillStyle(col, 1); g.fillRoundedRect(-q / 2, -q / 2, q, q, q * 0.12); g.fillCircle(q / 2, 0, q * 0.17); g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-q / 2, -q / 2, q, q, q * 0.12); return g; };
    const ps = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b], i) => { const g = piece(cols[i]); g.setPosition(ox + q / 2 + a * q, oy + q / 2 + b * q); g.hx = g.x; g.hy = g.y; c.add(g); return g; });
    const face = scene.add.graphics(); face.fillStyle(LINE, 1); face.fillCircle(-q * 0.35, oy + q * 0.95, s * 0.015); face.fillCircle(q * 0.35, oy + q * 0.95, s * 0.015);
    face.lineStyle(lw, LINE, 1); face.beginPath(); face.arc(0, oy + q * 1.1, q * 0.25, 0.3, Math.PI - 0.3); face.strokePath(); c.add(face);
    const loose = ps[3];
    const ev = scene.time.addEvent({ delay: 2400, loop: true, callback: () => {
      if (!loose.active) return;
      scene.tweens.chain({ targets: loose, tweens: [
        { x: loose.hx + q * 0.9, y: loose.hy - q * 0.8, angle: 25, duration: 500, ease: "Sine.easeOut" },
        { x: loose.hx, y: loose.hy, angle: 0, duration: 400, delay: 500, ease: "Back.easeIn" }
      ] });
    } });
    c.once("destroy", () => ev.remove());
    return { poke(){
      sfx.snap();
      ps.forEach((g, i) => scene.tweens.add({ targets: g, x: g.hx + (i % 2 ? 1 : -1) * q * 0.5, y: g.hy + (i < 2 ? -1 : 1) * q * 0.5, duration: 180, yoyo: true, hold: 120, ease: "Quad.easeOut" }));
      burst(scene, c.x, c.y - s * 0.45, s * 0.08, 0x6CCB5F, 8);
    } };
  },
  pola(scene, c, s){
    pad(scene, c, s, 0xA879F0);
    // Barisan kecil berpola (merah, kuning, merah, kuning) berbaris naik turun di atas panggung.
    const lw = Math.max(2, s * 0.018), cols = [0xFF5A5A, 0xFFD23F, 0xFF5A5A, 0xFFD23F, 0x3D8BFF];
    const g = scene.add.graphics(); g.fillStyle(0xA879F0, 1); g.fillRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.1, s * 0.03); g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.1, s * 0.03); c.add(g);
    const beads = cols.map((col, i) => {
      const b = scene.add.container(-s * 0.32 + i * s * 0.16, -s * 0.3);
      const shape = i === 4 ? scene.add.text(0, 0, "?", { fontFamily: FONT, fontSize: Math.round(s * 0.16) + "px", fontStyle: "bold", color: "#3D8BFF", stroke: "#2B2350", strokeThickness: Math.max(2, s * 0.02) }).setOrigin(0.5)
        : scene.add.circle(0, 0, s * 0.065, col).setStrokeStyle(lw, LINE);
      b.add(shape); c.add(b); return b;
    });
    let beat = 0;
    const ev = scene.time.addEvent({ delay: 380, loop: true, callback: () => {
      beat++;
      beads.forEach((b, i) => { if (b.active) scene.tweens.add({ targets: b, y: -s * 0.3 - ((beat + i) % 2 ? s * 0.06 : 0), duration: 170, ease: "Sine.easeOut" }); });
    } });
    c.once("destroy", () => ev.remove());
    return { poke(){
      beads.forEach((b, i) => scene.time.delayedCall(i * 110, () => { if (!b.active) return; sfx.count([1, 3, 1, 3, 5][i]); scene.tweens.add({ targets: b, y: -s * 0.5, duration: 140, yoyo: true, ease: "Quad.easeOut" }); }));
    } };
  },
  lari(scene, c, s){
    pad(scene, c, s, 0xFF5A5A);
    // Lintasan kecil: kerucut dan bendera finis; bola jeruk melompati kerucut berulang-ulang.
    const lw = Math.max(2, s * 0.018);
    const g = scene.add.graphics();
    g.fillStyle(0x7D8597, 1); g.fillRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.09, s * 0.03);
    g.fillStyle(0xffffff, 1); for (let i = 0; i < 4; i++) g.fillRect(-s * 0.36 + i * s * 0.2, -s * 0.085, s * 0.09, s * 0.018);
    g.lineStyle(lw, LINE, 1); g.strokeRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.09, s * 0.03);
    // Kerucut.
    g.fillStyle(0xFF8A1F, 1); g.fillTriangle(-s * 0.05, -s * 0.12, s * 0.05, -s * 0.12, 0, -s * 0.27); g.strokeTriangle(-s * 0.05, -s * 0.12, s * 0.05, -s * 0.12, 0, -s * 0.27);
    g.fillStyle(0xffffff, 1); g.fillRect(-s * 0.03, -s * 0.2, s * 0.06, s * 0.02);
    // Bendera finis kotak-kotak.
    g.lineStyle(lw, LINE, 1); g.lineBetween(s * 0.34, -s * 0.12, s * 0.34, -s * 0.5);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++){ g.fillStyle((r + k) % 2 ? 0x2B2350 : 0xffffff, 1); g.fillRect(s * 0.34 + k * s * 0.05, -s * 0.5 + r * s * 0.05, s * 0.05, s * 0.05); }
    g.strokeRect(s * 0.34, -s * 0.5, s * 0.15, s * 0.1);
    c.add(g);
    const ball = fit(scene.add.image(-s * 0.3, -s * 0.18, "fruit_jeruk"), s * 0.13); c.add(ball);
    const hop = () => {
      if (!ball.active) return;
      ball.setPosition(-s * 0.3, -s * 0.18);
      scene.tweens.add({ targets: ball, x: s * 0.24, duration: 900, ease: "Linear" });
      scene.tweens.add({ targets: ball, y: -s * 0.42, duration: 450, yoyo: true, ease: "Quad.easeOut" });
      scene.tweens.add({ targets: ball, angle: "+=360", duration: 900 });
    };
    hop();
    const ev = scene.time.addEvent({ delay: 1500, loop: true, callback: hop });
    c.once("destroy", () => ev.remove());
    return { poke(){ sfx.swoosh(); hop(); burst(scene, c.x + s * 0.34, c.y - s * 0.5, s * 0.08, 0xFFD23F, 8); } };
  },
  labirin(scene, c, s){
    pad(scene, c, s, 0x4FA84A);
    // Labirin pagar tanaman mini dengan anak kucing yang mengintip di sudutnya.
    const lw = Math.max(2, s * 0.018), q = s * 0.11, x0 = -s * 0.3, y0 = -s * 0.5;
    const g = scene.add.graphics();
    g.fillStyle(0xFBE7C2, 1); g.fillRect(x0, y0, q * 5.4, q * 3.4);
    const walls = [[0, 0, 5.4, 0], [0, 3.4, 5.4, 3.4], [0, 0, 0, 3.4], [5.4, 0, 5.4, 2.2], [1.6, 0, 1.6, 2.2], [3.2, 1.2, 3.2, 3.4], [1.6, 2.2, 2.4, 2.2], [4.2, 1.2, 5.4, 1.2]];
    for (const [w, col] of [[s * 0.06, LINE], [s * 0.045, 0x4FA84A]]){ g.lineStyle(w, col, 1); for (const [a, b, cc, d] of walls) g.lineBetween(x0 + a * q, y0 + b * q, x0 + cc * q, y0 + d * q); }
    c.add(g);
    const cat = fit(scene.add.image(x0 + q * 4.4, y0 + q * 2.9, "catOrange"), s * 0.2).setOrigin(0.5, 1); c.add(cat);
    const dot = scene.add.circle(x0 + q * 0.8, y0 + q * 2.8, s * 0.035, 0xFFD23F).setStrokeStyle(lw, LINE); c.add(dot);
    const route = [[0.8, 2.8], [0.8, 0.7], [2.4, 0.7], [2.4, 1.6], [4.2, 2.3], [0.8, 2.8]];
    let k = 0;
    const ev = scene.time.addEvent({ delay: 450, loop: true, callback: () => { if (!dot.active) return; k = (k + 1) % route.length; scene.tweens.add({ targets: dot, x: x0 + route[k][0] * q, y: y0 + route[k][1] * q, duration: 380, ease: "Sine.easeInOut" }); } });
    c.once("destroy", () => ev.remove());
    return { poke(){ sfx.meow(); scene.tweens.add({ targets: cat, y: cat.y - s * 0.1, duration: 140, yoyo: true, repeat: 1 }); } };
  },
  musik(scene, c, s){
    pad(scene, c, s, 0xA879F0);
    // Xilofon pelangi mini; bilahnya bergantian melonjak dan not musik melayang naik.
    const cols = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED957, 0x3D8BFF];
    const bw = s * 0.1, gap = s * 0.025, x0 = -2 * (bw + gap);
    const g = scene.add.graphics();
    g.fillStyle(0x8A5A2B, 1); g.lineStyle(Math.max(2, s * 0.016), LINE, 1);
    g.fillRoundedRect(x0 - bw * 0.7, -s * 0.36, (bw + gap) * 5 + bw * 0.4, s * 0.04, s * 0.02);
    g.strokeRoundedRect(x0 - bw * 0.7, -s * 0.36, (bw + gap) * 5 + bw * 0.4, s * 0.04, s * 0.02);
    c.add(g);
    const bars = cols.map((col, i) => {
      const h = s * (0.3 - i * 0.025), b = scene.add.graphics({ x: x0 + i * (bw + gap), y: -s * 0.34 });
      b.fillStyle(col, 1); b.fillRoundedRect(-bw / 2, -h / 2, bw, h, bw * 0.3);
      b.lineStyle(Math.max(2, s * 0.016), LINE, 1); b.strokeRoundedRect(-bw / 2, -h / 2, bw, h, bw * 0.3);
      c.add(b); return b;
    });
    const note = (x, col) => {
      const n = scene.add.container(x, -s * 0.5), ng = scene.add.graphics();
      ng.fillStyle(col, 1); ng.lineStyle(Math.max(1.5, s * 0.012), LINE, 1);
      ng.fillEllipse(0, 0, s * 0.08, s * 0.06); ng.strokeEllipse(0, 0, s * 0.08, s * 0.06);
      ng.fillRect(s * 0.03, -s * 0.12, s * 0.016, s * 0.12);
      n.add(ng); c.add(n);
      scene.tweens.add({ targets: n, y: -s * 0.78, x: x + s * 0.06, alpha: 0, duration: 1200, onComplete: () => n.destroy() });
    };
    let k = 0;
    const ev = scene.time.addEvent({ delay: 380, loop: true, callback: () => {
      const b = bars[k % 5]; if (!b.active) return;
      scene.tweens.add({ targets: b, y: b.y - s * 0.04, duration: 110, yoyo: true });
      if (k % 3 === 0) note(b.x, cols[k % 5]);
      k = (k + 1) % 5;
    }});
    c.once("destroy", () => ev.remove());
    return { poke(){ [0, 1, 2, 3, 4].forEach(i => scene.time.delayedCall(i * 70, () => { playNote([60, 64, 67, 72, 76][i], "xylo", 0.2); if (bars[i].active) scene.tweens.add({ targets: bars[i], y: bars[i].y - s * 0.06, duration: 90, yoyo: true }); })); } };
  },
  makan(scene, c, s){
    pad(scene, c, s, 0x7ED957);
    // Pagar kebun mini; kucing oranye di baliknya membuka mulut setiap ikan kecil melompat masuk, lalu muncul hati.
    const lw = Math.max(2, s * 0.016);
    const cat = fit(scene.add.image(0, -s * 0.3, "catOrange"), s * 0.36).setOrigin(0.5, 1); c.add(cat);
    const g = scene.add.graphics();
    g.fillStyle(0xF4D7A1, 1); g.lineStyle(lw, LINE, 1);
    g.fillRoundedRect(-s * 0.36, -s * 0.38, s * 0.72, s * 0.05, s * 0.02); g.strokeRoundedRect(-s * 0.36, -s * 0.38, s * 0.72, s * 0.05, s * 0.02);
    [-0.3, -0.12, 0.06, 0.24].forEach(fx => { g.fillRoundedRect(fx * s, -s * 0.46, s * 0.07, s * 0.18, s * 0.02); g.strokeRoundedRect(fx * s, -s * 0.46, s * 0.07, s * 0.18, s * 0.02); });
    c.add(g);
    const fish = scene.add.graphics(); fish.fillStyle(0x6FB1FF, 1); fish.lineStyle(lw, LINE, 1);
    fish.fillEllipse(0, 0, s * 0.12, s * 0.07); fish.strokeEllipse(0, 0, s * 0.12, s * 0.07);
    fish.fillTriangle(s * 0.05, 0, s * 0.1, -s * 0.04, s * 0.1, s * 0.04); fish.strokeTriangle(s * 0.05, 0, s * 0.1, -s * 0.04, s * 0.1, s * 0.04);
    c.add(fish);
    const heart = scene.add.text(0, -s * 0.66, "\u2764", { fontSize: Math.round(s * 0.14) + "px", color: "#FF5A8A" }).setOrigin(0.5).setAlpha(0); c.add(heart);
    const feed = () => {
      if (!fish.active) return;
      fish.setPosition(s * 0.34, -s * 0.3).setAlpha(1).setScale(1);
      scene.tweens.add({ targets: fish, x: 0, y: -s * 0.4, angle: -360, scale: 0.4, duration: 600, ease: "Sine.easeIn", onComplete: () => {
        if (!cat.active) return;
        fish.setAlpha(0); cat.setTexture("catOrangeHappy");
        scene.tweens.add({ targets: cat, scaleY: cat.scaleY * 0.9, duration: 90, yoyo: true, repeat: 2, onComplete: () => cat.active && cat.setTexture("catOrange") });
        heart.setAlpha(1).setY(-s * 0.66); scene.tweens.add({ targets: heart, y: -s * 0.8, alpha: 0, duration: 800 });
      } });
    };
    const ev = scene.time.addEvent({ delay: 2200, loop: true, callback: feed });
    c.once("destroy", () => ev.remove());
    return { poke(){ sfx.meow(); feed(); } };
  },
  penyu(scene, c, s){
    // Pulau pasir (bukan rumput) dengan pinggir biru laut.
    const pg = pad(scene, c, s, 0x4FC3F0);
    pg.fillStyle(0xFFE6A8, 1); pg.fillEllipse(0, -s * 0.01, s * 0.9, s * 0.29);
    // Sarang pasir dengan dua telur; seekor tukik merangkak bolak-balik sambil mengayuh siripnya.
    const lw = Math.max(2, s * 0.018);
    const g = scene.add.graphics();
    g.fillStyle(0xE2BC78, 1); g.fillEllipse(-s * 0.18, -s * 0.06, s * 0.44, s * 0.14);
    for (const [ex, ey] of [[-0.27, -0.16], [-0.1, -0.17]]){
      g.fillStyle(LINE, 1); g.fillEllipse(ex * s, ey * s, s * 0.16 + lw * 2, s * 0.2 + lw * 2);
      g.fillStyle(0xFFFBF0, 1); g.fillEllipse(ex * s, ey * s, s * 0.16, s * 0.2);
      g.fillStyle(0xffffff, 1); g.fillEllipse(ex * s - s * 0.03, ey * s - s * 0.04, s * 0.05, s * 0.035);
    }
    c.add(g);
    const t = scene.add.container(s * 0.14, -s * 0.16);
    const tg = scene.add.graphics();
    tg.fillStyle(LINE, 1); for (const [fx, fy] of [[-0.11, -0.05], [0.11, -0.05], [-0.09, 0.08], [0.09, 0.08]]) tg.fillEllipse(fx * s, fy * s, s * 0.09 + lw, s * 0.13 + lw);
    tg.fillStyle(0x5FBF7A, 1); for (const [fx, fy] of [[-0.11, -0.05], [0.11, -0.05], [-0.09, 0.08], [0.09, 0.08]]) tg.fillEllipse(fx * s, fy * s, s * 0.09, s * 0.13);
    tg.fillStyle(LINE, 1); tg.fillCircle(0, -s * 0.15, s * 0.07 + lw);
    tg.fillStyle(0x7ED18A, 1); tg.fillCircle(0, -s * 0.15, s * 0.07);
    tg.fillStyle(LINE, 1); tg.fillCircle(-s * 0.025, -s * 0.16, s * 0.016); tg.fillCircle(s * 0.025, -s * 0.16, s * 0.016);
    tg.fillStyle(LINE, 1); tg.fillEllipse(0, 0, s * 0.24 + lw * 2, s * 0.27 + lw * 2);
    tg.fillStyle(0x3E8F5A, 1); tg.fillEllipse(0, 0, s * 0.24, s * 0.27);
    tg.fillStyle(0x6CC28A, 1); tg.fillCircle(0, 0, s * 0.05); tg.fillCircle(0, -s * 0.08, s * 0.03); tg.fillCircle(0, s * 0.08, s * 0.03);
    t.add(tg); c.add(t);
    scene.tweens.add({ targets: t, x: s * 0.3, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: t, angle: { from: -8, to: 8 }, duration: 200, yoyo: true, repeat: -1 });
    return { poke(){ sfx.giggle(); scene.tweens.add({ targets: t, y: t.y - s * 0.08, duration: 160, yoyo: true }); } };
  },
  kartu(scene, c, s){
    pad(scene, c, s, 0xFF8A1F);
    // Tiga kartu berdiri; kartu tengah berbalik bergantian memperlihatkan jeruk.
    const lw = Math.max(2, s * 0.018), w = s * 0.2, h = s * 0.27;
    const card = (x, ang) => {
      const k = scene.add.container(x, -s * 0.38).setAngle(ang);
      const back = scene.add.graphics(); back.fillStyle(0xFF8A1F, 1); back.fillRoundedRect(-w / 2, -h / 2, w, h, w * 0.12); back.lineStyle(lw, LINE, 1); back.strokeRoundedRect(-w / 2, -h / 2, w, h, w * 0.12);
      back.fillStyle(0xFFD23F, 1); back.fillCircle(0, 0, w * 0.18);
      const face = scene.add.container(0, 0).setVisible(false);
      const fg = scene.add.graphics(); fg.fillStyle(0xFFFFFF, 1); fg.fillRoundedRect(-w / 2, -h / 2, w, h, w * 0.12); fg.lineStyle(lw, LINE, 1); fg.strokeRoundedRect(-w / 2, -h / 2, w, h, w * 0.12);
      face.add([fg, fit(scene.add.image(0, 0, "fruit_jeruk"), w * 0.75)]);
      k.add([back, face]); k.back = back; k.face = face; c.add(k); return k;
    };
    const cards = [card(-s * 0.22, -12), card(s * 0.22, 12), card(0, 0)];
    const flip = k => { if (!k.active) return; scene.tweens.add({ targets: k, scaleX: 0, duration: 140, yoyo: true, onYoyo: () => { const up = !k.face.visible; k.face.setVisible(up); k.back.setVisible(!up); } }); };
    let n = 0;
    const ev = scene.time.addEvent({ delay: 1500, loop: true, callback: () => flip(cards[n++ % 3]) });
    c.once("destroy", () => ev.remove());
    return { poke(){ sfx.pick(); cards.forEach((k, i) => scene.time.delayedCall(i * 120, () => flip(k))); } };
  }
};

// Membuat satu tempat bermain. Kembalikan wadahnya dengan fungsi poke() (reaksi saat disentuh) dan hop() (melambai).
export function landmark(scene, mission, x, y, s){
  const c = scene.add.container(x, y);
  const api = BUILD[mission](scene, c, s);
  c.poke = () => {
    api.poke();
    scene.tweens.add({ targets: c, scaleX: 1.08, scaleY: 0.92, duration: 110, yoyo: true, ease: "Quad.easeOut" });
  };
  c.hop = () => {
    if (c.hopping) return; c.hopping = true;
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: 1.06, scaleY: 0.94, duration: 90 },
      { y: y - s * 0.07, scaleX: 0.97, scaleY: 1.04, duration: 200, ease: "Quad.easeOut" },
      { y, scaleX: 1, scaleY: 1, duration: 260, ease: "Bounce.easeOut" }
    ], onComplete: () => { c.hopping = false; } });
  };
  c.s = s;
  return c;
}
