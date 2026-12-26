// Uji batas lapis suara dengan Web Audio tiruan: berapa bunyi yang masih terdengar (belum diredam) pada satu waktu.
import assert from "node:assert/strict";
let now = 0;
const sources = [];
class Param { constructor(v){ this.value = v; this.target = null; }
  setValueAtTime(v){ this.value = v; } exponentialRampToValueAtTime(){} linearRampToValueAtTime(){} cancelScheduledValues(){}
  setTargetAtTime(v){ this.target = v; } }
class Node { constructor(){ this.outs = []; } connect(n){ this.outs.push(n); return n; } disconnect(){} }
class Gain extends Node { constructor(){ super(); this.gain = new Param(1); } }
class AudioScheduledSourceNode extends Node {
  start(t){ this.t0 = t ?? now; sources.push(this); }
  stop(t){ this.t1 = t ?? now; }
}
class OscillatorNode extends AudioScheduledSourceNode { constructor(){ super(); this.frequency = new Param(440); this.type = "sine"; } }
class AudioBufferSourceNode extends AudioScheduledSourceNode { constructor(){ super(); this.playbackRate = new Param(1); this.buffer = null; this.loop = false; } }
class Ctx {
  constructor(){ this.state = "running"; this.sampleRate = 8000; this.destination = new Node(); }
  get currentTime(){ return now; }
  createGain(){ return new Gain(); } createOscillator(){ return new OscillatorNode(); } createBufferSource(){ return new AudioBufferSourceNode(); }
  createBiquadFilter(){ const n = new Node(); n.frequency = new Param(1000); n.Q = new Param(1); n.gain = new Param(0); return n; }
  createDynamicsCompressor(){ const n = new Node(); n.threshold = new Param(0); n.ratio = new Param(1); return n; }
  createBuffer(ch, len){ return { duration: len / 8000, getChannelData: () => new Float32Array(len) }; }
  resume(){}
}
Object.assign(globalThis, { AudioScheduledSourceNode, OscillatorNode, AudioBufferSourceNode, window: { AudioContext: Ctx } });
const A = await import("../src/core/audio.js");
A.unlock();
// Bunyi yang masih terdengar: sumber yang sedang jalan, dan jalur gain-nya tidak diredam.
const muted = n => n.gain && n.gain.target !== null && n.gain.target < 0.01;
function reaches(n, seen = new Set()){ if (seen.has(n)) return true; seen.add(n); if (muted(n)) return false; if (!n.outs.length) return true; return n.outs.some(o => reaches(o, seen)); }
const audible = () => { const groups = new Set(); for (const s of sources) if (s.t0 <= now && (s.t1 === undefined || s.t1 > now) && reaches(s)) groups.add(s.voice || s); return groups.size; };
// Kelompokkan node per bunyi: setiap bunyi memakai GainNode sendiri (tempat di kolam).
const voiceOf = s => { let n = s, path = new Set(); while (n && n.outs && n.outs.length && !path.has(n)){ path.add(n); n = n.outs[0]; if (n.__voice) return n; } return null; };
const layers = () => { const vs = new Set(); for (const s of sources) if (s.t0 <= now && (s.t1 === undefined || s.t1 > now) && reaches(s)) vs.add(voiceOf(s) || s); return vs.size; };
// Tandai GainNode tempat bunyi: anak langsung dari sfxBus (gain 0.8) yang dibuat per bunyi.
const mark = () => { for (const s of sources) { let n = s; const seen = new Set(); while (n && n.outs.length && !seen.has(n)){ seen.add(n); const nx = n.outs[0]; if (nx.gain && nx.gain.value === 0.8){ n.__voice = true; break; } n = nx; } } };

// 1) Anak mengetuk sapi 3 kali cepat: hanya satu "moo".
A.sfx.moo(); now += 0.1; A.sfx.moo(); now += 0.1; A.sfx.moo();
mark(); assert.equal(layers(), 1, "moo bertumpuk");
// 2) Makan diketuk cepat: moo, monkey, whoosh, meow, good, chomp, woof -> tetap paling banyak 4 lapis.
for (const k of ["monkey", "whoosh", "meow", "good", "chomp", "woof", "cluck", "pop"]){ now += 0.05; A.sfx[k](); }
mark(); assert.ok(layers() <= A.MAX_VOICES, "Makan lapis " + layers());
assert.ok(A.voicesNow() <= A.MAX_VOICES);
// 3) Musik: 8 nada cepat + efek -> paling banyak 4.
now += 2;
for (let i = 0; i < 8; i++){ now += 0.06; A.playNote(60 + i, "xylo"); if (i === 3) A.sfx.land(); }
mark(); assert.ok(layers() <= A.MAX_VOICES, "Musik lapis " + layers());
// 4) Efek penting (good) tetap berbunyi walau kolam penuh nada.
now += 0.01; const before = sources.length; A.sfx.good(3); assert.ok(sources.length > before, "good harus berbunyi");
// 5) Efek kecil (chomp) dilewati bila kolam penuh, tidak meredam yang lain.
const b2 = sources.length; A.sfx.chomp(); assert.equal(sources.length, b2);
// 6) Setelah semua selesai berbunyi, kolam kosong lagi.
now += 5; assert.equal(A.voicesNow(), 0);
console.log("suara ok");
