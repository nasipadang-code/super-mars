import assert from "node:assert/strict";
import { createTracker, record } from "../src/core/difficulty.js";
import { sanitize, load, save, reset, unlockedDecor, DEFAULTS, MISSIONS } from "../src/core/save.js";
import { LEVELS, unlockedLevel, levelsFromTier, paramsFor, recordLevel, tierOfLevel } from "../src/core/levels.js";

// Adaptif
let t = createTracker(1);
assert.equal(record(t, "win").changed, 0);
assert.equal(record(t, "win").changed, 0);
assert.deepEqual(record(t, "win"), { tier: 2, changed: 1 });
assert.equal(record(t, "fail").changed, 0);
assert.deepEqual(record(t, "fail"), { tier: 1, changed: -1 });
assert.deepEqual(record(t, "fail"), { tier: 1, changed: 0 }, "tidak turun di bawah 1");
t = createTracker(5); for (let i=0;i<5;i++) record(t, "win"); assert.equal(t.tier, 5, "tidak naik di atas 5");
t = createTracker(2); record(t,"win"); record(t,"win"); record(t,"fail"); record(t,"win"); assert.equal(t.tier, 2, "beruntun direset");
assert.equal(createTracker(99).tier, 5); assert.equal(createTracker("x").tier, 1);

// Simpanan
const mem = {}; const st = { getItem:k=>k in mem?mem[k]:null, setItem:(k,v)=>{mem[k]=v}, removeItem:k=>{delete mem[k]} };
assert.deepEqual(load(st), DEFAULTS());
const d = load(st); d.stars = 12; d.tiers.bola = 3; d.settings.music = false; save(d, st);
const d2 = load(st); assert.equal(d2.stars, 12); assert.equal(d2.tiers.bola, 3); assert.equal(d2.settings.music, false);
mem.sm2 = "{rusak"; assert.deepEqual(load(st), DEFAULTS(), "JSON rusak -> bawaan");
assert.equal(sanitize({ stars: -5, tiers: { nyamuk: 9 } }).stars, 0);
assert.equal(sanitize({ tiers: { nyamuk: 9 } }).tiers.nyamuk, 5);
assert.equal(sanitize({ settings: { sfx: "ya" } }).settings.sfx, true);
reset(st); assert.equal(mem.sm2, undefined);
assert.equal(unlockedDecor(0), 0); assert.equal(unlockedDecor(12), 2); assert.equal(unlockedDecor(9999), 8);
// Simpanan lama (hanya dua misi) tetap terbaca, misi baru mulai dari tingkat 1.
const old = sanitize({ stars: 7, tiers: { nyamuk: 3, bola: 2 }, wins: { nyamuk: 4 } });
assert.equal(old.tiers.nyamuk, 3); assert.equal(old.tiers.balon, 1); assert.equal(old.tiers.jejak, 1);
assert.equal(old.wins.bebek, 0); assert.deepEqual(old.track.dapur, { wins: 0, fails: 0 });
// Ditambah satu permainan khas Pantai (penyu) yang tidak ada di jalan Kota Jeruk.
assert.equal(Object.keys(DEFAULTS().tiers).length, MISSIONS.length + 1);
assert.equal(MISSIONS.includes("penyu"), false);
assert.equal(sanitize({ levels: { penyu: [3, 2, 0, 0, 0, 0, 0, 0, 0, 0] } }).levels.penyu[1], 2);

// Level per permainan
assert.equal(LEVELS, 10);
assert.deepEqual([1,2,3,4,5,6,7,8,9,10].map(tierOfLevel), [1,1,2,2,3,3,4,4,5,5]);
let b = Array(10).fill(0);
assert.equal(unlockedLevel(b), 1);
assert.equal(recordLevel(b, 1, 2, "fail"), 0, "gagal tidak membuka");
assert.equal(recordLevel(b, 1, 2, "ok"), 2, "lulus membuka level 2");
assert.equal(recordLevel(b, 1, 3, "win"), 0); assert.equal(b[0], 3, "bintang terbaik disimpan");
assert.equal(recordLevel(b, 1, 1, "win"), 0); assert.equal(b[0], 3, "bintang tidak turun");
for (let L = 2; L <= 10; L++) recordLevel(b, L, 1, "win");
assert.equal(unlockedLevel(b), 10, "tidak lebih dari 10");
assert.deepEqual(levelsFromTier(3), [1,1,1,1,0,0,0,0,0,0]); assert.equal(unlockedLevel(levelsFromTier(1)), 1);
const T = [{ n: 1 }, { n: 2 }, { n: 3 }, { n: 4 }, { n: 5 }];
assert.deepEqual(paramsFor(T, 3, p => ({ ...p, n: p.n + 0.5 })), { tier: 2, P: { n: 2 } });
assert.deepEqual(paramsFor(T, 4, p => ({ ...p, n: p.n + 0.5 })), { tier: 2, P: { n: 2.5 } }, "level genap lebih sulit sedikit");
assert.equal(T[1].n, 2, "tabel asli tidak berubah");
const mig = sanitize({ stars: 1, tiers: { nyamuk: 2 } });
assert.equal(unlockedLevel(mig.levels.nyamuk), 3, "simpanan lama tingkat 2 membuka level 3");
assert.equal(unlockedLevel(mig.levels.bola), 1);
const keep = sanitize({ levels: { nyamuk: [3, 2, 9, -1, "x"] } });
assert.deepEqual(keep.levels.nyamuk, [3, 2, 3, 0, 0, 0, 0, 0, 0, 0]);
// Album stiker
import("../src/core/stickers.js").then(({ STICKERS, stickerCount, cleanAlbum, MAX_PLACED }) => {
  assert.equal(stickerCount(DEFAULTS().levels), 0);
  const lv = DEFAULTS().levels; lv.nyamuk[0] = 2; lv.bola[0] = 1; lv.bola[1] = 3;
  assert.equal(stickerCount(lv), 3);
  for (const m in lv) lv[m] = lv[m].map(() => 1);
  assert.equal(stickerCount(lv), STICKERS.length, "tidak lebih dari jumlah stiker");
  assert.deepEqual(cleanAlbum("x"), []);
  assert.deepEqual(cleanAlbum([{ i: 1, x: 2, y: -1, s: 9, r: 99 }, { i: 999 }, null, { i: "1" }]), [{ i: 1, x: 1, y: 0, s: 1.6, r: 30 }]);
  assert.equal(cleanAlbum(Array.from({ length: 60 }, () => ({ i: 0 }))).length, MAX_PLACED);
  assert.deepEqual(sanitize({ album: [{ i: 2, x: 0.3, y: 0.4, s: 1, r: 0 }] }).album, [{ i: 2, x: 0.3, y: 0.4, s: 1, r: 0 }]);
  assert.deepEqual(DEFAULTS().album, []);
  console.log("logic ok");
});

// Peta petualangan: tempat yang pernah dimainkan tidak pernah terkunci; peti dan bos ikut jumlah bintang.
import("../src/core/adventure.js").then(A => {
  const d = DEFAULTS();
  assert.equal(A.openCount(d), 8);
  assert.ok(A.isOpen(d, 7) && !A.isOpen(d, 8));
  assert.equal(A.starsNeed(d, 8), 5); assert.equal(A.starsNeed(d, 16), 45);
  d.wins.labirin = 1; assert.ok(A.isOpen(d, MISSIONS.indexOf("labirin")), "sudah dimainkan = terbuka");
  d.levels.kartu[0] = 1; assert.ok(A.isOpen(d, MISSIONS.indexOf("kartu")));
  d.stars = 10; assert.equal(A.openCount(d), 10);
  d.stars = 999; assert.equal(A.openCount(d), MISSIONS.length);
  const e = DEFAULTS(); e.stars = 17; assert.equal(A.chestsReady(e), 2); e.chests = 2; assert.equal(A.chestsReady(e), 0);
  assert.ok(!A.bossReady({ stars: 19, boss: 0 })); assert.ok(A.bossReady({ stars: 20, boss: 0 })); assert.ok(!A.bossReady({ stars: 39, boss: 1 })); assert.ok(A.bossReady({ stars: 40, boss: 1 }));
  const s2 = sanitize({ hat: 3, openSeen: ["nyamuk", "xxx", "bola"], chests: 2 });
  assert.equal(s2.hat, 3); assert.deepEqual(s2.openSeen, ["nyamuk", "bola"]); assert.equal(sanitize({}).openSeen, null);
  console.log("petualangan ok");
});

// Dunia 2: simpanan dunia terakhir dan jumlah perjalanan kapal.
{
  const w = sanitize({ world: 2, trips: 3 });
  assert.equal(w.world, 2); assert.equal(w.trips, 3);
  assert.equal(sanitize({ world: "2", trips: -1 }).world, 1); assert.equal(sanitize({ trips: -1 }).trips, 0);
  assert.equal(DEFAULTS().world, 1);
  console.log("dunia ok");
}

// Dunia 2 tahap 2: stiker Pantai, menang di pantai, hewan laut dan makanannya.
Promise.all([import("../src/core/world.js"), import("../src/core/stickers.js"), import("../src/core/pantai.js"),
  import("../src/core/art3.js"), import("../src/core/art4.js"), import("../src/core/art5.js")]).then(([Wd, St, Pn, A3, A4, A5]) => {
  const reg = m => ({ registry: { get: k => m[k], set: (k, v) => { m[k] = v; } } });
  // Saklar rilis: tanpa parameter uji, kapal tampil dan pantai baru terbuka di 50 bintang.
  Wd.setWorldFlag(null);
  assert.equal(Wd.WORLD2_LIVE, true);
  assert.ok(Wd.world2Shown()); assert.ok(!Wd.world2Open({ stars: 49 })); assert.ok(Wd.world2Open({ stars: 50 }));
  assert.equal(Wd.currentWorld(reg({}), { stars: 49, world: 2 }), 1);
  assert.equal(Wd.currentWorld(reg({}), { stars: 50, world: 2 }), 2);
  assert.ok(!Wd.inBeach(reg({})));
  // Gambar pantai gagal dimuat: tetap di Kota Jeruk.
  assert.equal(Wd.currentWorld(reg({ beachArtBroken: true }), { stars: 999, world: 2 }), 1);
  assert.ok(!Wd.inBeach(reg({ curWorld: 2, beachArtBroken: true })));
  // Saklar uji dunia=1: kapal tampil, pantai baru terbuka di 50 bintang.
  Wd.setWorldFlag("1");
  assert.ok(Wd.world2Shown()); assert.ok(!Wd.world2Open({ stars: 49 })); assert.ok(Wd.world2Open({ stars: 50 }));
  assert.equal(Wd.currentWorld(reg({}), { stars: 49, world: 2 }), 1);
  assert.equal(Wd.currentWorld(reg({}), { stars: 50, world: 2 }), 2);
  assert.equal(Wd.currentWorld(reg({ world: 1 }), { stars: 50, world: 2 }), 1);
  assert.ok(Wd.inBeach(reg({ curWorld: 2 }))); assert.ok(!Wd.inBeach(reg({ curWorld: 1 }))); assert.ok(!Wd.inBeach(reg({})));
  assert.equal(Wd.boatProgress({ stars: 25 }), 0.5); assert.equal(Wd.boatProgress({ stars: 80 }), 1);
  // dunia=2: pantai terbuka tanpa bintang; misi yang dibuka langsung dianggap di pantai.
  Wd.setWorldFlag("2");
  assert.ok(Wd.world2Open({ stars: 0 })); assert.ok(Wd.inBeach(reg({})));
  Wd.setWorldFlag(null);
  // Menang di pantai: satu stiker per ronde, berhenti di 10.
  const d = { beach: 0 };
  for (let i = 0; i < 10; i++) assert.equal(Wd.beachWin(d), i);
  assert.equal(Wd.beachWin(d), -1); assert.equal(d.beach, 10);
  // Stiker Pantai: 10 buah, nomor mulai BEACH_BASE, ikut tersimpan di album, gambar ada di art4/art5.
  assert.equal(St.PANTAI.length, Wd.BEACH_STICKERS);
  assert.deepEqual(St.ownedStickers({ a: [3, 0] }, 2), [0, St.BEACH_BASE, St.BEACH_BASE + 1]);
  assert.equal(St.stickerAt(St.BEACH_BASE + 4).n, "Penyu"); assert.equal(St.stickerAt(0), St.STICKERS[0]);
  assert.equal(St.cleanAlbum([{ i: St.BEACH_BASE + 9 }, { i: St.BEACH_BASE + 10 }, { i: 500 }]).length, 1);
  const tex = new Set([...A3.ART3_KEYS, ...A4.ART4_KEYS, ...A5.ART5_KEYS, "catOrange", "catOrangeHappy", "fruit_pisang"]);
  for (const S of St.PANTAI){ assert.ok(tex.has(S.k), S.k); if (S.h) assert.ok(tex.has(S.h), S.h); }
  // Hewan laut: 6 hewan, makanan unik dan bergambar, cukup untuk tingkat tersulit (4 hewan + 2 makanan pengecoh).
  assert.equal(Pn.ANIMALS_PANTAI.length, 6);
  assert.equal(new Set(Pn.ANIMALS_PANTAI.map(a => a.food)).size, 6);
  for (const a of Pn.ANIMALS_PANTAI){
    assert.ok(tex.has(a.img) && tex.has(a.open), a.k);
    const f = Pn.FOODS_PANTAI[a.food] || (a.food === "ikan" ? { tex: "m_ikan" } : null);
    assert.ok(f && tex.has(f.tex), a.food);
  }
  assert.equal(Pn.ANIMALS_PANTAI.find(a => a.k === "duyung").food, "lamun");
  assert.equal(Pn.ANIMALS_PANTAI.find(a => a.k === "penyu").food, "ubur-ubur");
  console.log("dunia 2 tahap 2 ok");
});
