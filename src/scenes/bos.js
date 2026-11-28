// Bos mini: Awan Cemberut. Ia marah dan membuat hujan di Kota Jeruk.
// Anak mengetuk awan: pahlawan melempar bintang yang menggelitik awan sampai ia tertawa dan berubah jadi Awan Ceria.
// Tetes hujan yang jatuh bisa diketuk supaya pecah jadi kilau; tetes yang mengenai pahlawan hanya membuatnya basah (tidak ada kalah).
// Setiap tiga gelitikan awan merajuk: bergetar, kilat lembut menyambar jauh dari pahlawan, dan hujan turun lebih banyak.
// Setiap kali dikalahkan, Awan Cemberut kembali nanti dengan lebih kuat (lebih banyak gelitikan, hujan lebih cepat).
import { unit, sky, fit, COLOR, burst, onResize, text, hintHand } from "../core/ui.js";
import { sfx, speak, pick, startMusic } from "../core/audio.js";
import { data, saveNow } from "../core/progress.js";
import { rig, goTo, wipeIn, impact, ring, sparkle, grass } from "../core/anim.js";
import { heroType, buddyType, heroShort, isKidHero } from "../core/hero.js";
import { wearHat, HATS, setWorn, drawHat } from "../core/hats.js";
import { confettiRain, popper, rocket, bloom } from "../core/party.js";
import { homeButton } from "../core/round.js";

const L = 0x2B2350;
const lerpCol = (a, b, t) => {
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

export class Bos extends Phaser.Scene {
  constructor(){ super("bos"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game), mode = d.settings.mode || "biasa";
    wipeIn(this); startMusic();
    this.done = false; this.hits = 0; this.popped = 0; this.wet = 0; this.drops = []; this.__bot = null; this.leaving = false; this.canLeave = false;
    const lvl = this.lvl = d.boss || 0;
    const mk = { kecil: 0.7, biasa: 1, jagoan: 1.35 }[mode] || 1;
    this.maxHp = Math.round((mode === "kecil" ? 6 : mode === "jagoan" ? 12 : 8) + lvl * (mode === "kecil" ? 1 : 2));
    this.hp = this.maxHp;
    this.dropEvery = Math.max(550, (mode === "kecil" ? 2300 : mode === "jagoan" ? 1150 : 1600) - lvl * 120);
    this.dropSpeed = U * (24 + lvl * 3) * mk;

    // Langit mendung yang pelan-pelan cerah saat awan tertawa.
    this.skyG = this.add.graphics().setDepth(-10);
    this.paintSky(0);
    const groundY = this.groundY = H * (landscape ? 0.84 : 0.85);
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x6FBF5E, 1); g.fillEllipse(W * 0.25, groundY + U * 2, W * 0.9, U * 16); g.fillEllipse(W * 0.85, groundY + U * 3, W * 0.8, U * 14);
    g.fillStyle(COLOR.hijau, 1); g.fillRect(0, groundY + U * 3, W, H);
    for (let x = U * 5; x < W; x += Math.max(U * 22, W / 6)) grass(this, x, groundY + U * 6, U, 0x5BB54E);

    const hh = Math.min(H * 0.2, W * 0.32);
    const hero = this.hero = rig(this, heroType(this), W * 0.42, groundY + U * 2, hh).setDepth(20);
    wearHat(this, hero);
    const buddy = this.buddy = rig(this, buddyType(this), W * 0.64, groundY + U * 3, hh * 0.85).setDepth(19);
    buddy.lookAt(W * 0.5); hero.lookAt(W * 0.5);
    if (isKidHero(this)) hero.setPose("ready", 0);

    const S = this.S = Math.min(W * (landscape ? 0.36 : 0.6), H * 0.4);
    this.cloudY = Math.max(U * 26, H * (landscape ? 0.3 : 0.27));
    const cloud = this.cloud = grumpyCloud(this, S).setPosition(W / 2, this.cloudY).setDepth(10);
    cloud.setScale(0.1);
    this.tweens.add({ targets: cloud, scale: 1, duration: 700, ease: "Back.easeOut", delay: 300 });
    this.t = 0; this.angry = 0;

    // Meteran ceria: pelangi yang terisi setiap kali awan tertawa.
    this.meter = this.add.graphics().setDepth(60);
    this.mw = Math.min(W * 0.55, U * 70); this.mx = W / 2 - this.mw / 2; this.my = U * 9;
    this.sunIcon = fit(this.add.image(this.mx + this.mw + U * 4, this.my, "sun"), U * 9).setDepth(61);
    this.drawMeter();

    homeButton(this, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });

    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.tap(p.x, p.y); });
    this.time.delayedCall(600, () => speak(lvl ? "Awan Cemberut datang lagi, lebih kuat! Lempar bintang supaya dia tertawa!" : "Awan Cemberut bikin hujan! Ketuk awannya, lempar bintang supaya dia tertawa!"));
    this.hand = hintHand(this, U).setPosition(W / 2 + U * 4, this.cloudY + U * 4).setDepth(70);
    this.dropTimer = this.time.addEvent({ delay: this.dropEvery, startAt: 0, loop: true, callback: () => this.drop() });
    onResize(this, () => this.scene.restart());
  }

  paintSky(t){
    const { W, H } = unit(this), g = this.skyG;
    g.clear();
    // Pita-pita warna (gradasi buatan sendiri, supaya juga tampil di HP yang memakai kanvas biasa).
    const top = lerpCol(0x6F7A9E, 0x8ED8FF, t), bot = lerpCol(0xC5CCDC, 0xFFF4E0, t), n = 16;
    for (let i = 0; i < n; i++){ g.fillStyle(lerpCol(top, bot, i / (n - 1)), 1); g.fillRect(0, H * i / n, W, H / n + 1); }
  }

  drawMeter(){
    const { U } = unit(this), g = this.meter, k = (this.maxHp - this.hp) / this.maxHp, h = U * 5;
    g.clear();
    g.fillStyle(0xffffff, 0.9); g.fillRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
    const cols = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED36B, 0x5BC0F8, 0xA879F0];
    const fw = this.mw * k;
    if (fw > 1){
      const seg = this.mw / cols.length;
      cols.forEach((col, i) => { const x0 = this.mx + i * seg, w = Math.min(seg, fw - i * seg); if (w > 0){ g.fillStyle(col, 1); g.fillRect(x0, this.my - h / 2 + U * 0.5, w, h - U); } });
    }
    g.lineStyle(U * 0.6, L, 1); g.strokeRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
  }

  update(time, delta){
    if (!this.cloud) return;
    const { W, U } = unit(this), dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const c = this.cloud;
    if (!this.done){
      const sp = 0.55 + this.lvl * 0.08 + (this.hits / this.maxHp) * 0.35;
      c.x = W / 2 + Math.sin(this.t * sp) * (W / 2 - this.S * 0.64) + (this.angry > 0 ? Math.sin(this.t * 60) * U * 1.2 : 0);
      c.y = this.cloudY + Math.sin(this.t * 1.7) * U * 2.5;
      c.angle = Math.sin(this.t * sp) * -4;
      if (this.angry > 0) this.angry -= dt;
      if (this.hand) this.hand.setPosition(c.x + U * 4, c.y + U * 4);
    }
    // Tetes hujan jatuh; yang mengenai pahlawan membuatnya basah, yang jatuh ke tanah menumbuhkan bunga kecil.
    const hero = this.hero, top = hero.y - hero.rigH * 0.85;
    for (const dr of this.drops){
      if (!dr.active) continue;
      dr.y += dr.vy * dt; dr.x += dr.vx * dt;
      if (dr.y > top && Math.abs(dr.x - hero.x) < hero.rigH * 0.28){ this.splash(dr, true); continue; }
      if (dr.y > this.groundY + U * 2) this.splash(dr, false);
    }
    this.drops = this.drops.filter(x => x.active);
  }

  drop(){
    if (this.done || !this.cloud) return;
    const { U } = unit(this), c = this.cloud;
    const x = c.x + (Math.random() - 0.5) * this.S * 0.7, y = c.y + this.S * 0.22;
    const dr = this.add.container(x, y).setDepth(15);
    const g = this.add.graphics();
    g.fillStyle(0x5BC0F8, 1); g.lineStyle(U * 0.5, L, 1);
    g.fillTriangle(-U * 1.8, 0, U * 1.8, 0, 0, -U * 4); g.fillCircle(0, U * 0.6, U * 2); g.strokeCircle(0, U * 0.6, U * 2);
    g.fillStyle(0xffffff, 0.7); g.fillCircle(-U * 0.7, 0, U * 0.6);
    dr.add(g); dr.setScale(0.2);
    this.tweens.add({ targets: dr, scale: 1.25, duration: 200, ease: "Back.easeOut" });
    // Sebagian tetes membidik pahlawan, supaya anak terdorong mengetuknya.
    const aim = Math.random() < 0.55 ? this.hero.x : x;
    const fall = (this.groundY - y) / this.dropSpeed;
    dr.vy = this.dropSpeed; dr.vx = (aim - x) / Math.max(0.6, fall) * 0.8;
    this.drops.push(dr);
  }

  splash(dr, onHero){
    const { U } = unit(this);
    for (let i = 0; i < 5; i++){
      const p = this.add.circle(dr.x, dr.y, U * 0.8, 0x8ED8FF).setDepth(16);
      this.tweens.add({ targets: p, x: p.x + (i - 2) * U * 2.2, y: p.y - U * (2 + Math.random() * 3), alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => p.destroy() });
    }
    if (onHero){
      this.wet++; sfx.splash();
      this.hero.react("oops");
      if (this.wet % 3 === 1) speak(pick(["Brrr, basah!", "Aduh, kena hujan!", "Ketuk tetes hujannya!"]));
    } else if (Math.random() < 0.5) bloom(this, dr.x, this.groundY + U * 4, Phaser.Utils.Array.GetRandom([COLOR.merahMuda, COLOR.kuning, COLOR.ungu]), { depth: 3 });
    dr.destroy();
  }

  tap(x, y){
    if (this.done){ if (this.canLeave && !this.leaving){ this.leaving = true; goTo(this, "city"); } return; }
    const { U } = unit(this);
    // Tetes hujan dulu (lebih kecil, butuh ketukan tepat), lalu awan. Kotak sentuh dibuat longgar untuk jari kecil.
    let best = null, bd = U * 9;
    for (const dr of this.drops){ const dd = Math.hypot(dr.x - x, dr.y - y); if (dd < bd){ bd = dd; best = dr; } }
    if (best){ this.pop(best); return; }
    const c = this.cloud;
    if (Math.abs(x - c.x) < this.S * 0.58 && Math.abs(y - c.y) < this.S * 0.38) this.throwStar(x, y);
    else ring(this, x, y, U, 0xffffff, 2);
  }

  pop(dr){
    const { U } = unit(this);
    this.popped++; sfx.pop(); ring(this, dr.x, dr.y, U, 0x8ED8FF, 2.5); burst(this, dr.x, dr.y, U, COLOR.kuning, 5);
    this.drops = this.drops.filter(x => x !== dr); dr.destroy();
  }

  throwStar(tx, ty){
    const { U } = unit(this), hero = this.hero;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const dir = tx < hero.x ? -1 : 1;
    if (isKidHero(this)){ hero.pointDir = dir; hero.poseFor("point", 380); }
    else hero.jump(hero.rigH * 0.12, { quiet: true });
    hero.lookAt(tx);
    const sx = hero.x + dir * hero.rigH * 0.25, sy = hero.y - hero.rigH * 0.62;
    const st = this.add.star(sx, sy, 5, U * 1.6, U * 3.6, COLOR.kuning).setStrokeStyle(U * 0.5, L).setDepth(30);
    sfx.whoosh();
    const trail = this.time.addEvent({ delay: 40, loop: true, callback: () => {
      const p = this.add.circle(st.x, st.y, U * 0.9, 0xFFF4A0, 0.9).setDepth(29);
      this.tweens.add({ targets: p, scale: 0.1, alpha: 0, duration: 260, onComplete: () => p.destroy() });
    }});
    // Bintang terbang melengkung ke titik ketukan, sambil berputar.
    const mid = { x: (sx + tx) / 2, y: Math.min(sy, ty) - U * 10 };
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(sx, sy), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(tx, ty));
    const o = { k: 0 };
    this.tweens.add({ targets: o, k: 1, duration: 260, ease: "Quad.easeIn", onUpdate: () => { const p = curve.getPoint(o.k); st.setPosition(p.x, p.y); st.angle += 25; },
      onComplete: () => { trail.remove(); st.destroy(); this.hit(tx, ty); } });
  }

  hit(x, y){
    if (this.done) return;
    const { U } = unit(this), c = this.cloud;
    impact(this, x, y, U); sparkle(this, { x, y: y + U * 12, rigH: U * 14, depth: 20 }, 5);
    this.hp = Math.max(0, this.hp - 1); this.hits++;
    c.setTint(this.hits / this.maxHp * 0.85);
    this.paintSky(this.hits / this.maxHp * 0.6);
    this.drawMeter();
    this.tweens.killTweensOf(c.body);
    this.tweens.add({ targets: c.body, scaleX: 1.12, scaleY: 0.86, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    const was = c.mood();
    c.setMood("ouch");
    (this.hits % 2 ? sfx.giggle : sfx.boing)();
    const lines = ["Hihihi!", "Geli!", "Hahaha!", "Hihi, berhenti!"];
    const t = text(this, c.x, c.y - this.S * 0.4, pick(lines), U * 6, "#FFD23F").setDepth(40).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 160, ease: "Back.easeOut" });
    this.tweens.add({ targets: t, y: t.y - U * 8, alpha: 0, delay: 450, duration: 500, onComplete: () => t.destroy() });
    if (this.hp <= 0) return this.win();
    this.time.delayedCall(320, () => { if (!this.done && c.mood() === "ouch") c.setMood(was === "angry" && this.angry > 0 ? "angry" : "grumpy"); });
    if (this.hits % 3 === 0) this.time.delayedCall(350, () => this.tantrum());
  }

  // Awan merajuk: bergetar, kilat lembut menyambar jauh dari pahlawan, lalu hujan deras sebentar.
  tantrum(){
    if (this.done) return;
    const { W, H, U } = unit(this), c = this.cloud;
    c.setMood("angry"); this.angry = 1.1; sfx.thud();
    const flash = this.add.rectangle(0, 0, W, H, 0xffffff, 0.35).setOrigin(0).setDepth(50);
    this.tweens.add({ targets: flash, alpha: 0, duration: 380, onComplete: () => flash.destroy() });
    const bx = this.hero.x < W / 2 ? W * (0.75 + Math.random() * 0.15) : W * (0.1 + Math.random() * 0.15);
    const bolt = this.add.graphics().setDepth(12);
    bolt.lineStyle(U * 2, COLOR.kuning, 1);
    const pts = [[c.x, c.y + this.S * 0.2]];
    for (let k = 1; k <= 5; k++) pts.push([Phaser.Math.Linear(c.x, bx, k / 5) + (k % 2 ? 1 : -1) * U * 3, Phaser.Math.Linear(c.y + this.S * 0.2, this.groundY, k / 5)]);
    bolt.beginPath(); bolt.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => bolt.lineTo(p[0], p[1])); bolt.strokePath();
    sfx.zap();
    this.tweens.add({ targets: bolt, alpha: 0, duration: 420, delay: 120, onComplete: () => bolt.destroy() });
    burst(this, bx, this.groundY, U, COLOR.kuning, 8);
    this.hero.react("wow"); this.buddy.react("wow");
    const n = 3 + Math.min(4, this.lvl);
    for (let k = 0; k < n; k++) this.time.delayedCall(150 + k * 170, () => this.drop());
    if (this.hits === 3) speak("Awannya merajuk! Ketuk tetes hujannya!");
    this.time.delayedCall(1100, () => { if (!this.done && c.mood() === "angry") c.setMood("grumpy"); });
  }

  win(){
    this.done = true;
    const { W, H, U } = unit(this), c = this.cloud, d = data(this.game);
    if (this.dropTimer){ this.dropTimer.remove(); this.dropTimer = null; }
    this.drops.forEach(dr => this.pop(dr)); this.drops = [];
    c.setMood("happy"); c.setTint(1); this.paintSky(1);
    this.tweens.add({ targets: c, x: W / 2, y: this.cloudY + U * 4, angle: 0, duration: 700, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: c, scale: 1.12, duration: 300, yoyo: true, repeat: 3, delay: 700 });
    // Pelangi melengkung dari balik awan dan matahari muncul.
    const rb = this.add.graphics().setDepth(5).setPosition(W / 2, this.groundY);
    const R = Math.min(W * 0.48, (this.groundY - U * 14));
    [COLOR.merahMuda, COLOR.oranye, COLOR.kuning, COLOR.hijau, COLOR.biru, COLOR.ungu].forEach((col, k) => {
      rb.lineStyle(U * 2.6, col, 1); rb.beginPath(); rb.arc(0, 0, R - k * U * 2.5, Math.PI, 0); rb.strokePath();
    });
    rb.setScale(0.01); this.tweens.add({ targets: rb, scale: 1, duration: 900, ease: "Back.easeOut", delay: 300 });
    const sun = fit(this.add.image(W * 0.85, this.cloudY + U * 20, "sun"), U * 22).setDepth(4).setAlpha(0);
    this.tweens.add({ targets: sun, y: U * 22, alpha: 1, angle: 90, duration: 1200, ease: "Back.easeOut", delay: 400 });
    sfx.cheer(); sfx.star();
    confettiRain(this, { every: 220, max: 30, depth: 55 });
    popper(this, -U, H + U, -55, { depth: 60 }); popper(this, W + U, H + U, -125, { depth: 60, quiet: true, color: COLOR.biru });
    [0, 400, 800].forEach((t, i) => this.time.delayedCall(600 + t, () => rocket(this, W * (0.2 + i * 0.3), U * (10 + (i % 2) * 6), { depth: 6, quiet: i > 0 })));
    this.hero.setPose("idle", 0); this.hero.react("win"); this.time.delayedCall(300, () => this.buddy.react("happy"));
    const first = !d.boss;
    d.boss = (d.boss || 0) + 1;
    speak(`Hore! Awan Cemberut jadi Awan Ceria! Terima kasih, ${heroShort(this)}!`);
    if (first){
      // Hadiah pertama kali: mahkota raja terbang dari awan ke kepala pahlawan.
      const ci = HATS.findIndex(h => h.boss);
      setWorn(this.game, ci);
      const crown = drawHat(this, ci).setDepth(45).setPosition(c.x, c.y).setScale(U * 0.12);
      this.tweens.add({ targets: crown, scale: U * 0.22, angle: 360, duration: 600, delay: 1400, ease: "Back.easeOut" });
      this.tweens.add({ targets: crown, x: this.hero.x, y: this.hero.y - this.hero.rigH * 1.05, scale: this.hero.base * 1, angle: 720, duration: 700, delay: 2300, ease: "Quad.easeIn",
        onComplete: () => { crown.destroy(); wearHat(this, this.hero); sparkle(this, this.hero, 10, true); sfx.ding(); speak("Kamu dapat mahkota raja!"); } });
    }
    saveNow(this.game);
    this.time.delayedCall(2600, () => { this.canLeave = true; });
    this.time.delayedCall(first ? 7500 : 6000, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });
  }

  ujiStatus(){ return `bos hp=${this.hp}/${this.maxHp} lvl=${this.lvl} gelitik=${this.hits} pecah=${this.popped} basah=${this.wet} selesai=${this.done}`; }
  ujiBot(){
    if (this.__bot) return;
    this.__bot = this.time.addEvent({ delay: 600, loop: true, callback: () => {
      if (this.done) return;
      const dr = this.drops.find(x => x.y > this.cloud.y + this.S * 0.3);
      if (dr && Math.random() < 0.6) this.tap(dr.x, dr.y);
      else this.tap(this.cloud.x + (Math.random() - 0.5) * this.S * 0.3, this.cloud.y);
    }});
  }
}
