// Peta level satu permainan: 10 batu loncatan di jalan berkelok. Batu yang sudah terbuka berwarna dan bisa disentuh,
// yang belum terbuka abu-abu dengan gembok. Mars dan Super L berdiri di level yang dipilih, dengan gelembung main di atasnya.
// Ketuk batu lain: mereka melompat batu demi batu ke sana. Ketuk gelembung (atau batu yang sama lagi): mulai main.
import { unit, sky, fit, text, COLOR, iconButton, burst, onResize, hintHand, hudX, hudY, hudS } from "../core/ui.js";
import { sfx, speak, angka } from "../core/audio.js";
import { data } from "../core/progress.js";
import { MISSION_INFO } from "../core/missions.js";
import { PALETTE } from "../core/art.js";
import { rig, goTo, wipeIn, sway, grass, bird, drifting, dust, ring } from "../core/anim.js";
import { landmark } from "./landmarks.js";
import { inBeach } from "../core/world.js";
import { seaBand } from "./beach.js";
import { LEVELS, unlockedLevel } from "../core/levels.js";
import { params } from "../core/testbot.js";
import { surpriseBalloons } from "../core/juice.js";
import { DUO_GAMES, duoButton } from "../core/duo.js";

// Warna batu bergantian supaya jalan terlihat ceria; batu terakhir emas.
const STONE = [0xFF8A1F, 0x38C1C9, 0xA879F0, 0x7ED36B, 0xFF8FB1, 0x2F7BEA, 0xFFB347, 0x38C1C9, 0xFF5A5A, 0xFFD23F];

export class Levels extends Phaser.Scene {
  constructor(){ super("levels"); }
  init(info){ this.mission = (info && info.mission) || this.game.registry.get("lastMission") || "nyamuk"; }

  create(){
    this.leaving = false; this.hopping = false; this.__botStarted = false;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game), m = this.mission;
    const best = d.levels[m];
    this.top = unlockedLevel(best);
    wipeIn(this);

    // Latar: langit, awan berjalan, bukit, padang rumput.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const horizon = H * (landscape ? 0.44 : 0.3);
    const clouds = [];
    for (let i = 0; i < 3; i++){
      const c = fit(this.add.image(W * (0.15 + i * 0.35), H * (0.06 + (i % 2) * 0.08), "cloud"), U * (9 + i * 3)).setAlpha(0.95);
      c.speed = 1.2 + i * 0.6; clouds.push(c);
    }
    drifting(this, clouds, U);
    // Di Pantai Ceria peta level berlatar pantai: laut di cakrawala, pasir, dan bintang laut kecil.
    const beach = inBeach(this.game);
    const hills = this.add.graphics();
    if (beach){
      const sb = seaBand(this, horizon - U * 12, horizon + U * 2);
      this.tweens.add({ targets: sb.foam, x: -sb.wrap, duration: 2600, repeat: -1 });
      hills.fillStyle(0xF6DFA6, 1);
      for (let i = -1; i < 5; i++) hills.fillEllipse(W * (i * 0.28 + 0.1), horizon + U * 3, W * 0.42, U * 12);
      hills.fillStyle(0xFFE6A8, 1); hills.fillRect(0, horizon + U * 2, W, H - horizon);
      for (let x = U * 8, i = 0; x < W; x += Math.max(U * 24, W / 8), i++){
        const y = horizon + U * 8 + ((i * 37) % 10) / 10 * (H - horizon) * 0.85, r = U * 1.8, pts = [];
        for (let q = 0; q < 10; q++){ const a = -Math.PI / 2 + q * Math.PI / 5, rr = q % 2 ? r * 0.45 : r; pts.push({ x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr }); }
        hills.fillStyle(i % 2 ? 0xFF8FB1 : 0xFF8A1F, 1); hills.fillPoints(pts, true);
      }
    } else {
    hills.fillStyle(0xA6DD8C, 1);
    for (let i = -1; i < 5; i++) hills.fillEllipse(W * (i * 0.28 + 0.1), horizon + U * 4, W * 0.42, U * 22);
    hills.fillStyle(COLOR.hijau, 1); hills.fillRect(0, horizon, W, H - horizon);
    for (let x = U * 5; x < W; x += Math.max(U * 24, W / 8)) grass(this, x + Math.random() * U * 5, horizon + U * 6 + Math.random() * (H - horizon) * 0.9, U, 0x5BB54E);
    }
    this.time.addEvent({ delay: 7000, loop: true, callback: () => bird(this, U, H * (0.08 + Math.random() * 0.12)) });

    // Tempat bermainnya sendiri di atas, sebagai "gerbang" peta ini.
    const ls = landscape ? Math.min(W * 0.13, H * 0.22) : Math.min(W * 0.3, H * 0.15);
    const lx = W * 0.5, ly = landscape ? H * 0.31 : H * 0.235;
    const mark = landmark(this, m, lx, ly, ls).setDepth(5);
    const mz = this.add.zone(lx, ly - ls * 0.3, ls * 1.05, ls * 1.2).setInteractive({ useHandCursor: true }).setDepth(6);
    mz.on("pointerdown", () => { mark.poke(); speak(MISSION_INFO[m].name); });
    this.mark = mark;
    const title = text(this, W / 2, landscape ? H * 0.07 : H * 0.055, MISSION_INFO[m].name, U * (landscape ? 7 : 6.5), "#FF8A1F", "#ffffff").setDepth(40);
    this.tweens.add({ targets: title, angle: { from: -2, to: 2 }, duration: 1400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Batu-batu level.
    this.pts = this.layout(W, H, landscape);
    this.r = landscape ? Math.min(W * 0.036, H * 0.068) : Math.min(W * 0.095, H * 0.046);
    this.drawPath(U);
    this.stones = this.pts.map((p, i) => this.stone(i, p, best[i] || 0, U));

    // Mars dan Super L berdiri di level yang dipilih (tadi dimainkan, atau yang terbaru).
    const play = this.game.registry.get("play");
    const fresh = this.game.registry.get("justUnlocked");
    this.game.registry.set("justUnlocked", null);
    let at = play && play.mission === m ? play.level : this.top;
    at = Math.max(1, Math.min(this.top, at || this.top));
    this.at = at;
    const r = this.r, mh = r * 2.6, kh = r * 2.1;
    this.mh = mh;
    const sp = this.standAt(at);
    this.kid = rig(this, "kid", sp.kx, sp.y, kh).hitArea().setDepth(31);
    this.mars = rig(this, "mars", sp.mx, sp.y, mh).hitArea().setDepth(32);
    this.mars.on("pointerdown", () => { if (this.mars.react("happy")) { sfx.boing(); burst(this, this.mars.x, this.mars.y - mh * 0.6, U, COLOR.oranye, 6); } });
    this.kid.on("pointerdown", () => { if (this.kid.react("happy")) sfx.giggle(); });

    this.bubble = this.makeBubble(U);

    // Tombol pulang ke Kota Jeruk.
    iconButton(this, hudX(U), hudY(U), hudS(U), "iconHome", COLOR.kuning, () => this.go("city")).setDepth(70);
    // Tiru Gerakan dan Kartu Ingat bisa dimainkan berdua: Super L (anak) lawan Mars (Ayah atau Ibu).
    // Saat menyala, Super L dan Mars di batu saling tos.
    if (DUO_GAMES.includes(m)){
      this.duoBtn = duoButton(this, W - U * 13, landscape ? U * 9 : U * 21, U * 12, on => {
        if (!on || this.hopping) return;
        this.kid.lookAt(this.mars.x); this.mars.lookAt(this.kid.x);
        this.kid.jump(this.mh * 0.2, { face: "happy", quiet: true });
        this.time.delayedCall(160, () => this.mars.jump(this.mh * 0.2, { face: "happy", quiet: true }));
      }).setDepth(70);
    }

    // Sentuhan di tempat kosong: bintang kecil memercik, supaya seluruh layar terasa hidup.
    this.input.on("pointerdown", (p, over) => { if (!over.length) { burst(this, p.x, p.y, U, COLOR.kuning, 6); sfx.pop(); } });

    // Baru terbuka: gembok lepas dengan meriah, lalu Mars melompat ke sana.
    if (fresh && fresh.mission === m && fresh.level === this.top && this.top > 1){
      const st = this.stones[this.top - 1];
      st.lockUp(true);
      this.showBubble(at);
      this.time.delayedCall(700, () => this.unlockShow(st));
      this.time.delayedCall(1700, () => this.hopTo(this.top, true));
    } else {
      this.showBubble(at);
      this.time.delayedCall(450, () => speak(at === 1 && this.top === 1 ? `${MISSION_INFO[m].name} Ayo main level satu!` : `Level ${angka(at)}! Ketuk untuk main.`));
    }
    if (!d.wins[m]){
      const hh = hintHand(this, U).setDepth(60);
      this.hint = hh;
      this.time.addEvent({ delay: 30, loop: true, callback: () => { if (hh.active && this.bubble.visible) hh.setPosition(this.bubble.x + U * 2, this.bubble.y + U * 2); } });
    }

    // Batu level yang berikutnya sesekali melompat kecil mengajak dimainkan.
    this.time.addEvent({ delay: 4000, loop: true, callback: () => { const s = this.stones[this.top - 1]; if (s && !this.hopping) s.hop(); } });

    // Kejutan: sesekali balon terbang lewat, bisa diletuskan.
    surpriseBalloons(this, { every: 14000, first: 6000 });

    onResize(this, () => this.scene.restart({ mission: m }));
  }

  // Titik batu: zig-zag dua kolom di layar tegak, gelombang mendatar di layar lebar.
  layout(W, H, landscape){
    const pts = [];
    for (let i = 0; i < LEVELS; i++){
      if (landscape){
        const t = i / (LEVELS - 1);
        pts.push({ x: W * (0.08 + 0.84 * t), y: H * (0.74 + 0.1 * Math.sin(t * Math.PI * 2.6 + 0.4)) });
      } else {
        pts.push({ x: W * (i % 2 ? 0.7 : 0.3), y: H * (0.38 + 0.058 * i) });
      }
    }
    return pts;
  }

  // Jalan pasir yang menghubungkan batu-batu.
  drawPath(U){
    const knots = [];
    this.pts.forEach(p => knots.push(p.x, p.y));
    const curve = new Phaser.Curves.Spline(knots);
    const pts = curve.getSpacedPoints(Math.round(curve.getLength() / Math.max(2, U * 0.8)));
    const g = this.add.graphics().setDepth(8), w = this.r * 0.75;
    g.fillStyle(0xC98F4F, 1); pts.forEach(p => g.fillCircle(p.x, p.y + w * 0.12, w * 0.62));
    g.fillStyle(0xF6D28F, 1); pts.forEach(p => g.fillCircle(p.x, p.y, w * 0.5));
    g.fillStyle(0xFFE7B5, 1); pts.forEach((p, i) => { if (i % 7 < 2) g.fillCircle(p.x, p.y - w * 0.1, w * 0.12); });
  }

  stone(i, p, stars, U){
    const L = i + 1, r = this.r * (L === LEVELS ? 1.18 : 1), open = L <= this.top;
    const c = this.add.container(p.x, p.y).setDepth(20 + p.y / this.scale.height * 5);
    const body = this.add.container(0, 0);
    const g = this.add.graphics();
    const col = open ? STONE[i] : COLOR.abuMuda;
    g.fillStyle(0x000000, 0.16); g.fillEllipse(0, r * 0.3, r * 2.1, r * 0.9);
    g.fillStyle(open ? Phaser.Display.Color.ValueToColor(col).darken(18).color : COLOR.abu, 1); g.fillEllipse(0, r * 0.14, r * 2, r * 1.5);
    g.fillStyle(col, 1); g.fillEllipse(0, 0, r * 2, r * 1.4);
    g.lineStyle(Math.max(2, r * 0.08), COLOR.garis, 1); g.strokeEllipse(0, r * 0.07, r * 2, r * 1.52);
    g.fillStyle(0xffffff, open ? 0.4 : 0.25); g.fillEllipse(-r * 0.4, -r * 0.3, r * 0.7, r * 0.26);
    body.add(g);
    if (L === LEVELS){
      // Level terakhir: mahkota bintang di atas batu.
      const crown = fit(this.add.image(0, -r * 0.9, "iconStar"), r * 0.9).setAlpha(open ? 1 : 0.5);
      body.add(crown);
      this.tweens.add({ targets: crown, angle: { from: -10, to: 10 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }
    const num = text(this, 0, -r * 0.05, String(L), r * 0.95, open ? "#ffffff" : "#F2F4F8", open ? PALETTE.garis : PALETTE.abuTua);
    body.add(num);
    c.add(body);

    // Gembok untuk batu yang belum terbuka.
    const lock = this.add.container(r * 0.62, -r * 0.5);
    const lg = this.add.graphics();
    lg.lineStyle(r * 0.13, COLOR.garis, 1); lg.beginPath(); lg.arc(0, -r * 0.18, r * 0.22, Math.PI, 0); lg.strokePath();
    lg.lineStyle(r * 0.07, 0xD0D5E0, 1); lg.beginPath(); lg.arc(0, -r * 0.18, r * 0.22, Math.PI, 0); lg.strokePath();
    lg.fillStyle(COLOR.kuning, 1); lg.fillRoundedRect(-r * 0.32, -r * 0.2, r * 0.64, r * 0.5, r * 0.1);
    lg.lineStyle(Math.max(2, r * 0.06), COLOR.garis, 1); lg.strokeRoundedRect(-r * 0.32, -r * 0.2, r * 0.64, r * 0.5, r * 0.1);
    lg.fillStyle(COLOR.garis, 1); lg.fillCircle(0, r * 0.02, r * 0.07);
    lock.add(lg); lock.setVisible(!open);
    c.add(lock);

    // Bintang terbaik di bawah batu (yang kosong berupa garis bintang).
    const starRow = this.add.container(0, r * 0.95);
    if (open && stars > 0){
      for (let k = 0; k < 3; k++){
        const x = (k - 1) * r * 0.62;
        if (k < stars){
          const st = fit(this.add.image(x, k === 1 ? r * 0.05 : 0, "iconStar"), r * 0.55);
          starRow.add(st);
          // Kilau sesekali.
          this.time.addEvent({ delay: 2500 + Math.random() * 3000, loop: true, callback: () => this.tweens.add({ targets: st, scale: st.scale * 1.35, angle: 30, duration: 150, yoyo: true }) });
        } else starRow.add(this.add.star(x, 0, 5, r * 0.11, r * 0.25).setStrokeStyle(Math.max(1.5, r * 0.05), COLOR.abuTua).setFillStyle(0xffffff, 0.55));
      }
    }
    c.add(starRow);

    // Batu bergoyang pelan seperti terapung, dengan irama sendiri-sendiri.
    this.tweens.add({ targets: body, y: -r * 0.06, duration: 1100 + i * 37, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 130 });

    c.setSize(r * 2.3, r * 2.3).setInteractive(new Phaser.Geom.Circle(r * 1.15, r * 1.15, r * 1.15), Phaser.Geom.Circle.Contains);
    c.on("pointerdown", () => this.tapStone(L));
    c.level = L; c.body = body; c.lock = lock; c.r = r; c.num = num;
    c.squash = () => {
      this.tweens.chain({ targets: body, tweens: [
        { scaleX: 1.18, scaleY: 0.8, duration: 80, ease: "Quad.easeOut" },
        { scaleX: 0.92, scaleY: 1.1, duration: 120 },
        { scaleX: 1, scaleY: 1, duration: 220, ease: "Back.easeOut" }
      ]});
    };
    c.hop = () => {
      this.tweens.chain({ targets: c, tweens: [
        { y: p.y - r * 0.35, duration: 180, ease: "Quad.easeOut" },
        { y: p.y, duration: 220, ease: "Bounce.easeOut" }
      ]});
    };
    c.lockUp = closed => { lock.setVisible(closed); num.setColor(closed ? "#F2F4F8" : "#ffffff").setStroke(closed ? PALETTE.abuTua : PALETTE.garis, num.style.strokeThickness); };
    return c;
  }

  // Posisi kaki Mars dan Super L di atas sebuah batu.
  standAt(L){
    const p = this.pts[L - 1], r = this.r, { W, landscape } = unit(this);
    // Super L berdiri di sisi luar supaya tidak tertutup Mars dan tidak menghalangi gelembung main.
    const out = landscape ? -1 : (p.x < W / 2 ? -1 : 1);
    return { mx: p.x - out * r * 0.25, kx: p.x + out * r * 1.1, y: p.y + r * 0.1 };
  }

  makeBubble(U){
    const r = Math.max(this.r * 0.9, 34);
    const b = this.add.container(0, 0).setDepth(55).setVisible(false);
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
    b.on("pointerdown", () => this.start());
    this.tweens.add({ targets: ringC, scale: 1.5, alpha: 0, duration: 900, repeat: -1 });
    this.tweens.add({ targets: g, scale: 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: icon, scale: icon.scale * 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    b.r = r;
    return b;
  }

  // Gelembung main di atas kepala Mars, tidak keluar layar.
  showBubble(L){
    const b = this.bubble, p = this.pts[L - 1], { W, landscape } = unit(this);
    // Layar lebar: di atas kepala Mars. Layar tegak: di tengah antara dua lajur batu, setinggi kepala Mars.
    // Layar lebar: di samping kanan kepala Mars (di atasnya bila dekat tepi kanan), supaya tidak menutupi tempat bermain.
    const side = landscape && p.x < W * 0.82;
    const x = !landscape ? W / 2 : side ? p.x + this.r * 0.3 + this.mh * 0.4 + b.r * 1.1 : Phaser.Math.Clamp(p.x - this.r * 0.25, b.r * 1.3, W - b.r * 1.3);
    const y = !landscape ? p.y - this.mh * 0.7 : side ? p.y - this.mh * 0.75 : Math.max(b.r * 1.3, p.y - this.mh - b.r * 1.15);
    b.setPosition(x, y).setVisible(true).setScale(0.2);
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 1, duration: 320, ease: "Back.easeOut" });
  }

  hideBubble(){
    const b = this.bubble;
    if (!b.visible) return;
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 0.1, duration: 150, onComplete: () => b.setVisible(false) });
  }

  tapStone(L){
    if (this.leaving) return;
    const st = this.stones[L - 1];
    st.squash();
    if (L > this.top){
      // Belum terbuka: batu menggeleng, gembok bergoyang, Mars menggeleng lembut.
      sfx.soft();
      this.tweens.add({ targets: st.body, x: { from: -st.r * 0.12, to: st.r * 0.12 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => st.body.setX(0) });
      this.tweens.add({ targets: st.lock, angle: { from: -18, to: 18 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => st.lock.setAngle(0) });
      this.mars.react("no");
      speak(`Belum terbuka. Main level ${angka(this.top)} dulu ya!`);
      return;
    }
    if (L === this.at && !this.hopping){ this.start(); return; }
    sfx.boing();
    this.hopTo(L);
  }

  // Mars dan Super L melompat batu demi batu sampai ke level L.
  hopTo(L, celebrate){
    if (this.hopping || L === this.at){ if (celebrate) speak(`Level ${angka(L)} terbuka!`); return; }
    this.hopping = true;
    this.hideBubble();
    if (this.hint){ this.hint.destroy(); this.hint = null; }
    const dir = L > this.at ? 1 : -1;
    const steps = Math.abs(L - this.at);
    const dur = steps > 4 ? 170 : 240;
    const one = () => {
      const next = this.at + dir;
      const sp = this.standAt(next), st = this.stones[next - 1];
      const mars = this.mars, kid = this.kid, h = this.mh;
      this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.jumping = false;
      mars.setFace("happy");
      this.tweens.add({ targets: mars, x: sp.mx, duration: dur * 2, ease: "Sine.easeInOut" });
      this.tweens.chain({ targets: mars, tweens: [
        { y: Math.min(mars.y, sp.y) - h * 0.35, duration: dur, ease: "Quad.easeOut" },
        { y: sp.y, duration: dur, ease: "Quad.easeIn", onComplete: () => {
          dust(this, sp.mx, sp.y, h, 4); sfx.land(); st.squash();
          sfx.count(next);
          this.at = next;
          if (this.at !== L) one();
          else this.arrive(L, celebrate);
        } }
      ]});
      // Super L mengikuti sedikit terlambat.
      this.time.delayedCall(dur * 0.5, () => {
        this.tweens.killTweensOf(kid); kid.setScale(kid.base); kid.jumping = true; kid.jumpPhase = "up";
        this.tweens.add({ targets: kid, x: sp.kx, duration: dur * 1.6, ease: "Sine.easeInOut" });
        this.tweens.chain({ targets: kid, tweens: [
          { y: Math.min(kid.y, sp.y) - h * 0.3, duration: dur * 0.8, ease: "Quad.easeOut" },
          { y: sp.y, duration: dur * 0.8, ease: "Quad.easeIn", onStart: () => { kid.jumpPhase = "down"; },
            onComplete: () => { kid.jumping = false; kid.jumpPhase = null; dust(this, kid.x, kid.y, h * 0.6, 3); } }
        ]});
      });
      mars.lookAt(sp.mx + dir * 100); kid.lookAt(sp.kx + dir * 100);
    };
    one();
  }

  arrive(L, celebrate){
    this.hopping = false;
    this.mars.setFace(this.mars.restFace);
    this.game.registry.set("play", { mission: this.mission, level: L });
    this.showBubble(L);
    const st = this.stones[L - 1];
    ring(this, st.x, st.y, unit(this).U, 0xffffff, 4);
    speak(celebrate ? `Level ${angka(L)} terbuka! Ayo main!` : `Level ${angka(L)}!`);
  }

  // Gembok baru terbuka: melompat, berputar, dan jatuh, batu berganti warna dengan percikan bintang.
  unlockShow(st){
    const U = unit(this).U;
    sfx.ding();
    const lk = st.lock;
    this.tweens.chain({ targets: lk, tweens: [
      { scale: 1.4, duration: 160, ease: "Quad.easeOut" },
      { y: lk.y - st.r * 1.6, angle: 200, alpha: 0, duration: 520, ease: "Quad.easeIn" }
    ], onComplete: () => { st.lockUp(false); lk.setAlpha(1).setScale(1).setAngle(0); lk.y += st.r * 1.6; lk.setVisible(false); } });
    this.time.delayedCall(220, () => { burst(this, st.x, st.y, U, COLOR.kuning, 14); sfx.star(); st.squash(); st.hop(); });
  }

  start(){
    if (this.leaving || this.hopping) return;
    this.leaving = true;
    const L = this.at, m = this.mission;
    this.game.registry.set("play", { mission: m, level: L });
    this.game.registry.set("lastMission", m);
    sfx.cheer();
    this.hideBubble();
    const mars = this.mars;
    this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.jumping = true; mars.setFace("happy");
    this.tweens.add({ targets: mars, y: mars.y - this.mh * 0.5, duration: 240, yoyo: true, ease: "Quad.easeOut" });
    this.kid.jump(this.mh * 0.2, { face: "happy", quiet: true });
    burst(this, mars.x, mars.y - this.mh * 0.5, unit(this).U, COLOR.kuning, 12);
    this.time.delayedCall(450, () => goTo(this, m, undefined, mars.x, mars.y - this.mh * 0.5));
  }

  go(key){
    if (this.leaving) return; this.leaving = true;
    goTo(this, key);
  }

  ujiStatus(){
    const d = data(this.game);
    return `levels ${this.mission} terbuka=${this.top} di=${this.at} lompat=${this.hopping} terbaik=${d.levels[this.mission].join("")}`;
  }

  // ?pilih=...: uji otomatis menekan gelembung main. ?lvl=N: lompat dulu ke level N.
  ujiBot(){
    if (!params.get("pilih") || this.__botStarted) return;
    this.__botStarted = true;
    const want = Number(params.get("lvl"));
    if (want) this.time.delayedCall(1200, () => this.tapStone(want));
    if (params.get("main") !== "0") this.time.delayedCall(want ? 4200 : 2200, () => this.start());
  }
}
