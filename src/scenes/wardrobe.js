// Lemari baju pahlawan: anak memilih topi (dari peti dan bos) dan warna jubah. Pilihannya dipakai di semua game
// dan di layar hadiah (rig() memasangnya otomatis). Tidak perlu bisa membaca: semua pilihan berupa gambar,
// pahlawan besar di lemari langsung mencoba baju yang diketuk, melompat senang, dan menyebut namanya.
import { unit, fit, COLOR, burst, text } from "../core/ui.js";
import { sfx, speak, pick } from "../core/audio.js";
import { data } from "../core/progress.js";
import { rig, sparkle } from "../core/anim.js";
import { heroType } from "../core/hero.js";
import { HATS, ownedHats, wornHat, setWorn, hatIcon, wearHat } from "../core/hats.js";
import { CAPES, ownedCapes, wornCape, setCape, capeKey } from "../core/capes.js";
import { BOSSES } from "../core/bosses.js";

const L = 0x2B2350;

// Tombol lemari di bilah atas kota: kepala pahlawan kecil dengan jubah dan topi yang sedang dipakai.
export function wardrobeButton(scene, x, y, size, getHero){
  const { U } = unit(scene);
  const c = scene.add.container(x, y).setDepth(70);
  const plate = scene.add.circle(0, 0, size * 0.5, 0xFFF4E0).setStrokeStyle(U * 0.6, L);
  c.add(plate);
  let parts = [];
  c.refresh = () => {
    parts.forEach(p => p.destroy()); parts = [];
    const type = heroType(scene), cape = fit(scene.add.image(0, size * 0.16, capeKey(type, wornCape(scene.game))), size * 0.5);
    const head = fit(scene.add.image(0, -size * 0.02, type === "kid" ? "kidHeadHappy" : "marsHeadHappy"), size * 0.5);
    parts = [cape, head];
    const h = wornHat(scene.game);
    if (h >= 0){ const hi = hatIcon(scene, h, size * 0.3); hi.y = -size * 0.2; parts.push(hi); }
    c.add(parts);
  };
  c.refresh();
  c.setSize(size * 1.1, size * 1.1).setInteractive({ useHandCursor: true });
  c.on("pointerdown", () => {
    if (scene.entering || scene.chestOpen) return;
    sfx.pop();
    scene.tweens.add({ targets: c, scale: { from: 1.2, to: 1 }, duration: 260, ease: "Back.easeOut" });
    openWardrobe(scene, c, getHero);
  });
  // Sesekali bergoyang supaya anak tahu tombolnya bisa diketuk.
  scene.time.addEvent({ delay: 5200, loop: true, callback: () => { if (!scene.chestOpen) scene.tweens.add({ targets: c, angle: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => { c.angle = 0; } }); } });
  return c;
}

export function openWardrobe(scene, btn, getHero){
  const { W, H, U, landscape } = unit(scene), d = data(scene.game), type = heroType(scene);
  scene.chestOpen = true;
  const layer = scene.add.container(0, 0).setDepth(110);
  const shade = scene.add.rectangle(0, 0, W, H, L, 0).setOrigin(0).setInteractive();
  scene.tweens.add({ targets: shade, fillAlpha: 0.55, duration: 250 });
  const pw = Math.min(W * 0.94, U * 165), ph = Math.min(H * 0.9, landscape ? U * 92 : U * 175);
  const px = W / 2, py = H / 2;
  const panel = scene.add.container(px, py);
  const g = scene.add.graphics();
  // Lemari kayu: badan, dua pintu terbuka ke samping, gantungan di atas.
  g.fillStyle(0xB5703A, 1); g.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, U * 4);
  g.fillStyle(0xFFF4E0, 1); g.fillRoundedRect(-pw / 2 + U * 2.5, -ph / 2 + U * 2.5, pw - U * 5, ph - U * 5, U * 3);
  g.lineStyle(U * 0.8, L, 1); g.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, U * 4);
  g.lineStyle(U * 0.5, 0xE7D3B5, 1);
  for (let k = 1; k < 6; k++){ const yy = -ph / 2 + ph * k / 6; g.lineBetween(-pw / 2 + U * 4, yy, pw / 2 - U * 4, yy); }
  // Ketukan di dalam lemari tidak menutupnya (hanya ketukan di luar atau tombol centang).
  const eat = scene.add.rectangle(0, 0, pw, ph, 0xffffff, 0.001).setInteractive();
  panel.add([eat, g]);
  layer.add([shade, panel]);
  panel.setScale(0.2).setAlpha(0);
  scene.tweens.add({ targets: panel, scale: 1, alpha: 1, duration: 380, ease: "Back.easeOut" });
  sfx.whoosh();

  // Pahlawan besar yang mencoba baju.
  const prevW = landscape ? pw * 0.34 : pw, prevH = landscape ? ph : ph * 0.42;
  const pcx = landscape ? -pw / 2 + prevW / 2 + U * 2 : 0, pfy = landscape ? ph / 2 - U * 10 : -ph / 2 + prevH - U * 3;
  const spot = scene.add.ellipse(pcx, pfy + U, prevW * 0.6, U * 5, 0xFFD23F, 0.5);
  const hh = Math.min(prevH * 0.72, prevW * 1.05);
  const model = rig(scene, type, pcx, pfy, hh);
  panel.add([spot, model]);
  scene.tweens.add({ targets: spot, scaleX: 1.15, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  const wiggle = () => { if (type === "kid"){ model.poseFor(pick(["cheer", "wave", "disco"]), 900); } model.jump(hh * 0.12, { face: "happy", quiet: true }); };
  scene.time.delayedCall(350, () => { speak(pick(["Mau pakai apa hari ini?", "Pilih topi dan jubahmu!"])); wiggle(); });

  // Kotak-kotak pilihan.
  const gx0 = landscape ? -pw / 2 + prevW + U * 4 : -pw / 2 + U * 5, gw = landscape ? pw - prevW - U * 9 : pw - U * 10;
  const gy0 = landscape ? -ph / 2 + U * 8 : -ph / 2 + prevH + U * 2;
  const sw = Math.min(U * 15, gw / 5.4), gap = sw * 0.18, per = Math.max(3, Math.floor((gw + gap) / (sw + gap)));
  const slots = [];
  const mkRow = (y, items, kind) => {
    items.forEach((it, i) => {
      const col = i % per, row = Math.floor(i / per);
      const x = gx0 + sw / 2 + col * (sw + gap), yy = y + sw / 2 + row * (sw + gap);
      const s = scene.add.container(x, yy);
      const bg = scene.add.graphics();
      s.draw = on => {
        bg.clear(); bg.fillStyle(on ? 0xFFE58A : 0xffffff, 1); bg.fillRoundedRect(-sw / 2, -sw / 2, sw, sw, sw * 0.22);
        bg.lineStyle(on ? U * 0.9 : U * 0.5, on ? COLOR.oranye : L, 1); bg.strokeRoundedRect(-sw / 2, -sw / 2, sw, sw, sw * 0.22);
      };
      s.add(bg); s.draw(false);
      s.add(it.icon(sw));
      if (it.locked){
        s.list[1].setAlpha(0.25);
        const lk = scene.add.graphics(); lk.fillStyle(0x9AA3B5, 1); lk.lineStyle(U * 0.4, L, 1);
        lk.fillRoundedRect(-sw * 0.16, -sw * 0.02, sw * 0.32, sw * 0.26, sw * 0.05); lk.strokeRoundedRect(-sw * 0.16, -sw * 0.02, sw * 0.32, sw * 0.26, sw * 0.05);
        lk.beginPath(); lk.arc(0, -sw * 0.02, sw * 0.1, Math.PI, 0, false); lk.strokePath();
        s.add(lk);
      }
      s.setSize(sw, sw).setInteractive({ useHandCursor: true });
      s.kind = kind; s.it = it;
      s.on("pointerdown", () => choose(s));
      panel.add(s); slots.push(s);
      s.setScale(0); scene.tweens.add({ targets: s, scale: 1, duration: 260, delay: 200 + slots.length * 25, ease: "Back.easeOut" });
    });
    return y + Math.ceil(items.length / per) * (sw + gap);
  };
  const label = (y, icon) => {
    const ic = icon(); ic.setPosition(gx0 + U * 3, y + U * 3); panel.add(ic); return y + U * 7;
  };
  // Baris topi: tanpa topi + topi yang dimiliki (topi yang belum dimiliki tidak ditampilkan, supaya kejutan peti tetap seru).
  const hats = [{ hat: -1, icon: sz => { const t = scene.add.graphics(); t.lineStyle(sz * 0.07, 0xC9CFDA, 1); t.strokeCircle(0, 0, sz * 0.26); t.lineBetween(-sz * 0.18, sz * 0.18, sz * 0.18, -sz * 0.18); return t; } },
    ...ownedHats(d).map(i => ({ hat: i, icon: sz => { const h = hatIcon(scene, i, sz * 0.62); h.y = sz * 0.22; return h; } }))];
  const capes = CAPES.map((cp, i) => ({ cape: i, locked: !ownedCapes(d).includes(i), icon: sz => fit(scene.add.image(0, 0, capeKey(type, i)), sz * 0.72) }));
  let y = gy0;
  y = label(y, () => { const h = hatIcon(scene, HATS.findIndex(x => x.key === "pesta"), U * 6); return h; });
  y = mkRow(y, hats, "hat") + U * 2;
  y = label(y, () => fit(scene.add.image(0, 0, capeKey(type, 0)), U * 6));
  mkRow(y, capes, "cape");

  const refresh = () => slots.forEach(s => s.draw(s.kind === "hat" ? s.it.hat === wornHat(scene.game) : s.it.cape === wornCape(scene.game)));
  refresh();

  function choose(s){
    const it = s.it;
    scene.tweens.add({ targets: s, scale: { from: 1.25, to: 1 }, duration: 240, ease: "Back.easeOut" });
    if (it.locked){
      sfx.soft();
      const bi = CAPES[it.cape].boss - 1, b = BOSSES[bi % BOSSES.length];
      speak(`${CAPES[it.cape].name} hadiah dari ${b.name}. Kumpulkan bintang untuk menemuinya!`);
      return;
    }
    sfx.pop(); sfx.chirp();
    if (s.kind === "hat"){ setWorn(scene.game, it.hat); speak(it.hat >= 0 ? HATS[it.hat].name + "!" : "Tanpa topi!"); }
    else { setCape(scene.game, it.cape); speak(CAPES[it.cape].name + "!"); }
    wearHat(scene, model);
    const hero = getHero && getHero(); if (hero) wearHat(scene, hero);
    burst(scene, px + model.x, py + model.y - hh * 0.6, U, COLOR.kuning, 8);
    wiggle(); refresh(); btn.refresh();
  }

  // Tombol selesai: centang hijau di pojok lemari.
  const ok = scene.add.container(pw / 2 - U * 7, -ph / 2 + U * 7);
  const okc = scene.add.circle(0, 0, U * 6, COLOR.hijau).setStrokeStyle(U * 0.7, L);
  ok.add([okc, fit(scene.add.image(0, 0, "iconCheck"), U * 7)]);
  ok.setSize(U * 13, U * 13).setInteractive({ useHandCursor: true });
  panel.add(ok);
  scene.tweens.add({ targets: ok, scale: 1.12, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  let closing = false;
  const close = () => {
    if (closing) return; closing = true;
    sfx.whoosh();
    const hero = getHero && getHero();
    if (hero){ sparkle(scene, hero, 8, true); hero.jump(hero.rigH * 0.15, { face: "happy", quiet: true }); }
    scene.tweens.add({ targets: panel, scale: 0.2, alpha: 0, x: btn.x, y: btn.y, duration: 300, ease: "Back.easeIn" });
    scene.tweens.add({ targets: shade, fillAlpha: 0, duration: 300, onComplete: () => { layer.destroy(); scene.chestOpen = false; } });
  };
  ok.on("pointerdown", close);
  shade.on("pointerdown", close);
  scene.wardrobe = { close, choose: i => choose(slots[i]), slots };
  return layer;
}
