import assert from "node:assert/strict";
import { createTracker, record } from "../src/core/difficulty.js";
import { sanitize, load, save, reset, unlockedDecor, DEFAULTS } from "../src/core/save.js";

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
assert.equal(Object.keys(DEFAULTS().tiers).length, 8);
console.log("logic ok");
