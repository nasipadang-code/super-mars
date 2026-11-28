// Galeri bos mini yang datang bergiliran setiap 20 bintang: Awan Cemberut, Raja Nyamuk, Robot Karat (lalu kembali, lebih kuat).
// Setiap bos digambar sendiri dengan Graphics, ukuran S = lebar bos. Semua punya antarmuka sama:
// setMood(grumpy | angry | ouch | happy | sleep), setTint(0 = masih nakal, 1 = sudah ceria dan bersih), mood(), body, S, anim(t).
// Setiap bos juga punya "peluru" sendiri yang bisa diketuk anak: tetes hujan, nyamuk kecil, mur dan baut.
const L = 0x2B2350;
export const lerpCol = (a, b, t) => {
  const ca = Phaser.Display.Color.ValueToColor(a), cb = Phaser.Display.Color.ValueToColor(b);
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(ca, cb, 100, Math.round(Phaser.Math.Clamp(t, 0, 1) * 100));
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
};

// Awan bermuka. S = lebar awan. setMood: grumpy, angry, ouch, happy, sleep. setTint(0 = abu kelabu, 1 = putih bersih).
export function grumpyCloud(scene, S){
  const c = scene.add.container(0, 0);
  const shadow = scene.add.graphics(), body = scene.add.graphics(), face = scene.add.graphics();
  c.add([shadow, body, face]);
  const blobs = [[-0.3, 0.06, 0.25], [-0.08, -0.12, 0.3], [0.2, -0.06, 0.27], [0.36, 0.1, 0.2], [-0.42, 0.14, 0.16]];
  let tint = 0, mood = "grumpy";
  const drawBody = () => {
    const col = lerpCol(0x8790A8, 0xffffff, tint);
    shadow.clear(); shadow.fillStyle(L, 0.18); shadow.fillEllipse(S * 0.03, S * 0.26, S * 0.95, S * 0.2);
    body.clear();
    body.lineStyle(Math.max(3, S * 0.025), L, 1);
    for (const [x, y, r] of blobs) body.strokeCircle(x * S, y * S, r * S);
    body.strokeRoundedRect(-S * 0.47, 0, S * 0.94, S * 0.26, S * 0.13);
    body.fillStyle(col, 1);
    for (const [x, y, r] of blobs) body.fillCircle(x * S, y * S, r * S);
    body.fillRoundedRect(-S * 0.47, 0, S * 0.94, S * 0.26, S * 0.13);
    body.fillStyle(0xffffff, 0.35 + 0.3 * tint); body.fillEllipse(-S * 0.14, -S * 0.26, S * 0.22, S * 0.08);
  };
  const drawFace = () => {
    const f = face, e = S * 0.055, ex = S * 0.13, ey = S * 0.02, lw = Math.max(3, S * 0.022);
    f.clear(); f.lineStyle(lw, L, 1); f.fillStyle(L, 1);
    if (mood === "happy"){
      for (const s of [-1, 1]){ f.beginPath(); f.arc(s * ex, ey + e * 0.4, e, Math.PI * 1.1, Math.PI * 1.9, false); f.strokePath(); }
      f.fillStyle(0xFF5A5A, 1); f.slice(0, S * 0.1, S * 0.13, 0, Math.PI, false); f.fillPath();
      f.lineStyle(lw, L, 1); f.beginPath(); f.arc(0, S * 0.1, S * 0.13, 0, Math.PI, false); f.closePath(); f.strokePath();
      f.fillStyle(0xFF8FB1, 0.8); f.fillCircle(-S * 0.26, S * 0.11, S * 0.05); f.fillCircle(S * 0.26, S * 0.11, S * 0.05);
    } else if (mood === "sleep"){
      for (const s of [-1, 1]) f.lineBetween(s * ex - e * 0.8, ey + e * 0.3, s * ex + e * 0.8, ey + e * 0.3);
      f.strokeCircle(0, S * 0.14, S * 0.03);
    } else if (mood === "ouch"){
      for (const s of [-1, 1]){ const tip = s * ex - s * e * 0.6, b = s * ex + s * e * 0.8; f.lineBetween(b, ey - e * 0.7, tip, ey); f.lineBetween(b, ey + e * 0.7, tip, ey); }
      f.fillStyle(0xFF5A5A, 1); f.fillEllipse(0, S * 0.15, S * 0.12, S * 0.1); f.strokeEllipse(0, S * 0.15, S * 0.12, S * 0.1);
      f.fillStyle(0xFF8FB1, 0.7); f.fillCircle(-S * 0.26, S * 0.1, S * 0.045); f.fillCircle(S * 0.26, S * 0.1, S * 0.045);
    } else {
      // Cemberut (dan marah: alis lebih miring, pipi merah, mulut bergerigi).
      const angry = mood === "angry";
      for (const s of [-1, 1]){
        f.fillStyle(0xffffff, 1); f.fillCircle(s * ex, ey, e); f.strokeCircle(s * ex, ey, e);
        f.fillStyle(L, 1); f.fillCircle(s * ex - s * e * 0.15, ey + e * 0.2, e * 0.5);
        f.lineBetween(s * (ex + e * 1.2), ey - e * (angry ? 1.9 : 1.5), s * (ex - e * 0.9), ey - e * (angry ? 0.9 : 1.1));
      }
      if (angry){
        f.fillStyle(0xFF5A5A, 0.55); f.fillCircle(-S * 0.27, S * 0.1, S * 0.06); f.fillCircle(S * 0.27, S * 0.1, S * 0.06);
        f.beginPath(); f.moveTo(-S * 0.1, S * 0.16); f.lineTo(-S * 0.05, S * 0.12); f.lineTo(0, S * 0.16); f.lineTo(S * 0.05, S * 0.12); f.lineTo(S * 0.1, S * 0.16); f.strokePath();
      } else { f.beginPath(); f.arc(0, S * 0.2, S * 0.08, Math.PI * 1.15, Math.PI * 1.85, false); f.strokePath(); }
    }
  };
  c.setMood = m => { mood = m; drawFace(); return c; };
  c.setTint = t => { tint = t; drawBody(); return c; };
  c.mood = () => mood;
  c.body = body; c.S = S;
  drawBody(); drawFace();
  return c;
}


// ---------- Raja Nyamuk ----------
// Nyamuk raksasa bermahkota dengan sayap mengepak. Saat ceria warnanya jadi lilac cerah dan belalainya melengkung senyum.
export function mosquitoKing(scene, S){
  const c = scene.add.container(0, 0);
  const shadow = scene.add.graphics(), wings = scene.add.graphics(), body = scene.add.graphics(), face = scene.add.graphics(), crown = scene.add.graphics();
  c.add([shadow, wings, body, face, crown]);
  let tint = 0, mood = "grumpy";
  const lw = Math.max(3, S * 0.022);
  const drawWings = () => {
    wings.clear(); wings.lineStyle(lw * 0.8, L, 1); wings.fillStyle(0xDDF3FF, 0.85);
    for (const s of [-1, 1]){ wings.fillEllipse(s * S * 0.2, -S * 0.2, S * 0.36, S * 0.2); wings.strokeEllipse(s * S * 0.2, -S * 0.2, S * 0.36, S * 0.2); }
    wings.fillStyle(0xffffff, 0.6); wings.fillEllipse(-S * 0.24, -S * 0.23, S * 0.14, S * 0.05); wings.fillEllipse(S * 0.16, -S * 0.23, S * 0.14, S * 0.05);
  };
  const drawBody = () => {
    const col = lerpCol(0x6E5C8F, 0xC8A8F0, tint), dark = lerpCol(0x4A3D63, 0xA27AD8, tint);
    shadow.clear(); shadow.fillStyle(L, 0.15); shadow.fillEllipse(0, S * 0.36, S * 0.7, S * 0.1);
    body.clear(); body.lineStyle(lw, L, 1);
    // Kaki tipis.
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++){ const x0 = s * S * (0.06 + k * 0.05); body.lineBetween(x0, S * 0.08, x0 + s * S * 0.12, S * 0.3); }
    // Perut bergaris di belakang, dada, kepala.
    body.fillStyle(col, 1); body.fillEllipse(S * 0.26, S * 0.06, S * 0.42, S * 0.24); body.strokeEllipse(S * 0.26, S * 0.06, S * 0.42, S * 0.24);
    body.fillStyle(dark, 1); for (const x of [0.2, 0.3, 0.4]) body.fillRect(S * x - S * 0.018, -S * 0.04, S * 0.036, S * 0.2);
    body.lineStyle(lw, L, 1); body.strokeEllipse(S * 0.26, S * 0.06, S * 0.42, S * 0.24);
    body.fillStyle(col, 1); body.fillCircle(0, 0, S * 0.15); body.strokeCircle(0, 0, S * 0.15);
    body.fillCircle(-S * 0.17, -S * 0.08, S * 0.17); body.strokeCircle(-S * 0.17, -S * 0.08, S * 0.17);
    body.fillStyle(0xffffff, 0.3 + tint * 0.3); body.fillEllipse(-S * 0.22, -S * 0.17, S * 0.1, S * 0.05);
  };
  const drawFace = () => {
    const f = face, ex = -S * 0.17, ey = -S * 0.1, e = S * 0.045;
    f.clear(); f.lineStyle(lw, L, 1);
    // Belalai: lurus menunjuk saat nakal, melengkung senyum saat ceria.
    if (mood === "happy"){ f.beginPath(); f.arc(-S * 0.36, -S * 0.02, S * 0.06, -0.4, 2.4, false); f.strokePath(); }
    else f.lineBetween(-S * 0.3, -S * 0.02, -S * 0.5, S * (mood === "sleep" ? 0.1 : 0.03));
    for (const s of [-1, 1]){
      const x = ex + s * S * 0.065;
      if (mood === "happy"){ f.beginPath(); f.arc(x, ey + e * 0.4, e, Math.PI * 1.1, Math.PI * 1.9, false); f.strokePath(); }
      else if (mood === "sleep") f.lineBetween(x - e, ey, x + e, ey);
      else if (mood === "ouch"){ f.lineBetween(x - e * 0.7, ey - e * 0.7, x + e * 0.7, ey + e * 0.7); f.lineBetween(x - e * 0.7, ey + e * 0.7, x + e * 0.7, ey - e * 0.7); }
      else {
        f.fillStyle(0xFFE07A, 1); f.fillCircle(x, ey, e * 1.1); f.strokeCircle(x, ey, e * 1.1);
        f.fillStyle(mood === "angry" ? 0xFF5A5A : L, 1); f.fillCircle(x - e * 0.2, ey + e * 0.15, e * 0.5);
        f.lineBetween(x - s * e * 1.3, ey - e * (mood === "angry" ? 2 : 1.6), x + s * e * 1.1, ey - e * (mood === "angry" ? 1.1 : 1.3));
      }
    }
    if (mood === "happy"){ f.fillStyle(0xFF8FB1, 0.8); f.fillCircle(ex - S * 0.11, ey + S * 0.07, S * 0.03); f.fillCircle(ex + S * 0.12, ey + S * 0.07, S * 0.03); }
  };
  const drawCrown = () => {
    crown.clear(); crown.fillStyle(0xFFD23F, 1); crown.lineStyle(lw * 0.8, L, 1);
    const x = -S * 0.17, y = -S * 0.22, w = S * 0.18;
    crown.beginPath(); crown.moveTo(x - w / 2, y); crown.lineTo(x - w / 2, y - S * 0.08); crown.lineTo(x - w / 4, y - S * 0.04); crown.lineTo(x, y - S * 0.1);
    crown.lineTo(x + w / 4, y - S * 0.04); crown.lineTo(x + w / 2, y - S * 0.08); crown.lineTo(x + w / 2, y); crown.closePath(); crown.fillPath(); crown.strokePath();
    crown.fillStyle(0xFF5A5A, 1); crown.fillCircle(x, y - S * 0.03, S * 0.018);
  };
  c.setMood = m => { mood = m; drawFace(); return c; };
  c.setTint = t => { tint = t; drawBody(); return c; };
  c.mood = () => mood;
  c.anim = t => { const k = mood === "sleep" ? 0.25 : 1; wings.scaleY = 1 - Math.abs(Math.sin(t * 22 * k)) * 0.55; wings.y = -S * 0.2 * (1 - wings.scaleY); };
  c.body = body; c.S = S;
  drawWings(); drawBody(); drawFace(); drawCrown();
  return c;
}

// ---------- Robot Karat ----------
// Robot kotak berkarat dengan layar wajah. Setiap gelitikan menggosok karat; saat ceria ia jadi Robot Kilap biru mengilap.
export function rustyRobot(scene, S){
  const c = scene.add.container(0, 0);
  const shadow = scene.add.graphics(), body = scene.add.graphics(), rust = scene.add.graphics(), face = scene.add.graphics(), bulb = scene.add.circle(0, -S * 0.5, S * 0.04, 0xFF5A5A);
  c.add([shadow, body, rust, face, bulb]);
  let tint = 0, mood = "grumpy";
  const lw = Math.max(3, S * 0.022);
  const spots = [[-0.22, 0.12, 0.07], [0.18, 0.2, 0.06], [0.05, 0.02, 0.05], [-0.12, -0.32, 0.05], [0.2, -0.22, 0.045], [-0.3, -0.1, 0.04]];
  const drawBody = () => {
    const col = lerpCol(0x9C7A5E, 0x8FC3EA, tint), dark = lerpCol(0x6E5240, 0x4E86B8, tint);
    shadow.clear(); shadow.fillStyle(L, 0.15); shadow.fillEllipse(0, S * 0.42, S * 0.7, S * 0.1);
    body.clear(); body.lineStyle(lw, L, 1);
    body.lineBetween(0, -S * 0.36, 0, -S * 0.47);
    // Tangan, badan, kepala.
    body.fillStyle(dark, 1);
    for (const s of [-1, 1]){ body.fillRoundedRect(s > 0 ? S * 0.32 : -S * 0.42, -S * 0.02, S * 0.1, S * 0.3, S * 0.05); body.strokeRoundedRect(s > 0 ? S * 0.32 : -S * 0.42, -S * 0.02, S * 0.1, S * 0.3, S * 0.05); }
    body.fillStyle(col, 1); body.fillRoundedRect(-S * 0.32, -S * 0.04, S * 0.64, S * 0.42, S * 0.06); body.strokeRoundedRect(-S * 0.32, -S * 0.04, S * 0.64, S * 0.42, S * 0.06);
    body.fillRoundedRect(-S * 0.3, -S * 0.38, S * 0.6, S * 0.32, S * 0.07); body.strokeRoundedRect(-S * 0.3, -S * 0.38, S * 0.6, S * 0.32, S * 0.07);
    body.fillStyle(0x2B3550, 1); body.fillRoundedRect(-S * 0.23, -S * 0.32, S * 0.46, S * 0.2, S * 0.04);
    body.fillStyle(dark, 1); for (const [x, y] of [[-0.26, 0.0], [0.26, 0.0], [-0.26, 0.33], [0.26, 0.33]]) body.fillCircle(S * x, S * y, S * 0.02);
    body.fillStyle(lerpCol(0xC9A47E, 0xFFD23F, tint), 1); body.fillCircle(0, S * 0.16, S * 0.07); body.strokeCircle(0, S * 0.16, S * 0.07);
    body.fillStyle(0xffffff, 0.2 + tint * 0.45); body.fillRect(-S * 0.27, -S * 0.36, S * 0.08, S * 0.28);
    rust.clear(); rust.fillStyle(0xB5582A, 1 - tint);
    for (const [x, y, r] of spots){ rust.fillCircle(S * x, S * y, S * r); rust.fillCircle(S * (x + r * 0.7), S * (y + r * 0.4), S * r * 0.6); }
  };
  const drawFace = () => {
    const f = face, ey = -S * 0.23, ex = S * 0.1, cyan = mood === "angry" ? 0xFF5A5A : 0x6CF0FF;
    f.clear(); f.lineStyle(lw * 1.1, cyan, 1); f.fillStyle(cyan, 1);
    for (const s of [-1, 1]){
      const x = s * ex;
      if (mood === "happy"){ f.beginPath(); f.arc(x, ey + S * 0.02, S * 0.035, Math.PI * 1.1, Math.PI * 1.9, false); f.strokePath(); }
      else if (mood === "sleep") f.lineBetween(x - S * 0.035, ey, x + S * 0.035, ey);
      else if (mood === "ouch"){ f.lineBetween(x - S * 0.03, ey - S * 0.03, x + S * 0.03, ey + S * 0.03); f.lineBetween(x - S * 0.03, ey + S * 0.03, x + S * 0.03, ey - S * 0.03); }
      else { f.fillRect(x - S * 0.035, ey - S * 0.015, S * 0.07, S * 0.03); f.lineBetween(x - s * S * 0.04, ey - S * (mood === "angry" ? 0.06 : 0.045), x + s * S * 0.04, ey - S * 0.03); }
    }
    if (mood === "happy"){ f.beginPath(); f.arc(0, -S * 0.17, S * 0.05, 0.2, Math.PI - 0.2, false); f.strokePath(); }
    else if (mood !== "sleep") f.lineBetween(-S * 0.05, -S * 0.155, S * 0.05, -S * 0.155);
  };
  c.setMood = m => { mood = m; drawFace(); return c; };
  c.setTint = t => { tint = t; drawBody(); return c; };
  c.mood = () => mood;
  c.anim = t => { bulb.setFillStyle(mood === "happy" ? 0x7ED36B : mood === "sleep" ? 0x8899AA : 0xFF5A5A, 1); bulb.setAlpha(mood === "sleep" ? 0.5 : 0.6 + Math.sin(t * 8) * 0.4); };
  c.body = body; c.S = S;
  drawBody(); drawFace();
  return c;
}

export const BOSSES = [
  { key: "awan", name: "Awan Cemberut", friend: "Awan Ceria", make: grumpyCloud, proj: "drop", projName: "tetes hujannya",
    sky: [0x6F7A9E, 0xC5CCDC], hit: ["Hihihi!", "Geli!", "Hahaha!", "Hihi, berhenti!"],
    intro: "Awan Cemberut bikin hujan! Ketuk awannya, lempar bintang supaya dia tertawa!",
    phase2: "Awannya bersembunyi di gelembung! Pecahkan tetes hujannya!", phase3: "Ketuk titik bintang yang bersinar di awan!" },
  { key: "nyamuk", name: "Raja Nyamuk", friend: "Raja Nyamuk yang baik", make: mosquitoKing, proj: "mosquito", projName: "nyamuk kecilnya",
    sky: [0x5E4E7E, 0xC7B9D8], hit: ["Hihi, geli!", "Nguing! Geli!", "Hahaha!", "Ampun, geli!"],
    intro: "Raja Nyamuk datang membawa pasukan! Ketuk rajanya, lempar bintang supaya dia tertawa!",
    phase2: "Raja Nyamuk bersembunyi! Tangkap nyamuk-nyamuk kecilnya!", phase3: "Ketuk titik bintang yang bersinar di Raja Nyamuk!" },
  { key: "robot", name: "Robot Karat", friend: "Robot Kilap", make: rustyRobot, proj: "nut", projName: "mur dan bautnya",
    sky: [0x7A6A5A, 0xD8C9B5], hit: ["Bip! Geli!", "Hihi, bip bip!", "Kriet... hahaha!", "Bzzt! Geli!"],
    intro: "Robot Karat menjatuhkan mur dan baut! Ketuk robotnya, lempar bintang untuk menggosok karatnya!",
    phase2: "Robot Karat memasang perisai! Tangkap mur dan bautnya!", phase3: "Ketuk titik bintang yang bersinar di robot!" }
];
export const bossKind = n => ((n || 0) % BOSSES.length + BOSSES.length) % BOSSES.length;
export function makeBoss(scene, kind, S){
  const c = BOSSES[kind].make(scene, S);
  if (c.anim){
    const tick = time => { if (c.active) c.anim(time / 1000); };
    scene.events.on("update", tick); c.once("destroy", () => scene.events.off("update", tick));
  }
  return c;
}

// Peluru bos yang bisa diketuk. Wadah di (x, y); kind: drop, mosquito, nut.
export function projectile(scene, kind, x, y, U){
  const dr = scene.add.container(x, y);
  if (kind === "mosquito"){
    const m = scene.add.image(0, 0, "mosquito"); m.setScale(U * 9 / m.width); dr.add(m); dr.wobble = 1;
  } else if (kind === "nut"){
    const g = scene.add.graphics(), r = U * 2.4;
    g.fillStyle(0xB8C2CC, 1); g.lineStyle(U * 0.5, L, 1);
    const pts = Array.from({ length: 6 }, (_, k) => ({ x: Math.cos(k * Math.PI / 3) * r, y: Math.sin(k * Math.PI / 3) * r }));
    g.fillPoints(pts, true); g.strokePoints(pts, true);
    g.fillStyle(0x6B7785, 1); g.fillCircle(0, 0, r * 0.42); g.strokeCircle(0, 0, r * 0.42);
    dr.add(g); dr.spin = 1;
  } else {
    const g = scene.add.graphics();
    g.fillStyle(0x5BC0F8, 1); g.lineStyle(U * 0.5, L, 1);
    g.fillTriangle(-U * 1.8, 0, U * 1.8, 0, 0, -U * 4); g.fillCircle(0, U * 0.6, U * 2); g.strokeCircle(0, U * 0.6, U * 2);
    g.fillStyle(0xffffff, 0.7); g.fillCircle(-U * 0.7, 0, U * 0.6);
    dr.add(g);
  }
  return dr;
}
