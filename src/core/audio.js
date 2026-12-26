// Suara Super Mars 2.0. Efek dan musik dibuat dengan Web Audio (tanpa file, tanpa unduhan).
// Suara bicara memakai suara bawaan perangkat untuk sementara (placeholder sampai rekaman asli).

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
const state = { sfx: true, music: true, voice: true, musicOn: false };
let musicTimer = null, nextNote = 0, step = 0;

export function unlock(){
  if (!ctx){
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.8; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.22; musicBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  decodeRetro();
  // Beberapa perangkat baru memuat daftar suara setelah interaksi pertama.
  if ("speechSynthesis" in window) pickVoice();
}

export function setPrefs(p){
  state.sfx = !!p.sfx; state.voice = !!p.voice;
  if (p.music !== state.music){ state.music = !!p.music; p.music ? startMusic() : stopMusic(); }
}

// ---------- alat bantu ----------
function env(g, t, a, peak, d, end = 0.0001){
  g.gain.cancelScheduledValues(t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(end, t + a + d);
}
// J: geser nada acak kecil untuk efek yang sering diulang, supaya tidak terdengar seperti mesin.
let J = 1;
function tone(type, f0, f1, dur, vol, when = 0, bus = sfxBus){
  const t = ctx.currentTime + when, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0 * J, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1 * J, t + dur);
  env(g, t, 0.008, vol, dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, filterType, freq, q = 1, when = 0, bus = sfxBus, freqEnd){
  const t = ctx.currentTime + when, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = filterType; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  env(g, t, 0.004, vol, dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
const ok = () => ctx && state.sfx;

// ---------- efek ----------
export const sfx = {
  // tepukan tangan pada nyamuk: ledakan kecil + "boing" lucu
  plak(){ if (!ok()) return; noise(0.09, 0.9, "bandpass", 1800, 0.8); tone("triangle", 520, 180, 0.18, 0.35); tone("sine", 900, 1400, 0.12, 0.15, 0.05); },
  // nyamuk pusing berputar menjauh
  dizzy(){ if (!ok()) return; for (let i = 0; i < 4; i++) tone("sine", 1200 - i * 160, 900 - i * 160, 0.09, 0.12, 0.08 + i * 0.07); },
  // ketukan meleset: lembut, tidak menghukum
  soft(){ if (!ok()) return; tone("sine", 330, 300, 0.12, 0.14); },
  // nyamuk lolos lewat jendela
  escape(){ if (!ok()) return; tone("triangle", 700, 1400, 0.25, 0.12); noise(0.25, 0.08, "highpass", 3000); },
  buzz(){ if (!ok()) return; const t = ctx.currentTime, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.value = 520; l.frequency.value = 22; lg.gain.value = 40; l.connect(lg); lg.connect(o.frequency);
    const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 2;
    env(g, t, 0.05, 0.05, 0.6); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); l.start(t); o.stop(t + 0.7); l.stop(t + 0.7); },
  pop(){ if (!ok()) return; tone("sine", 600, 1500, 0.08, 0.35); noise(0.04, 0.3, "highpass", 2000); },
  tap(){ if (!ok()) return; tone("sine", 880, 1320, 0.07, 0.2); },
  // tarikan ketapel: nada naik mengikuti tarikan
  stretch(power){ if (!ok()) return; tone("triangle", 200 + power * 300, 220 + power * 320, 0.06, 0.06); },
  whoosh(){ if (!ok()) return; noise(0.35, 0.35, "bandpass", 500, 1.2, 0, sfxBus, 2400); },
  boing(){ if (!ok()) return; tone("sine", 160, 90, 0.25, 0.4); tone("triangle", 320, 640, 0.2, 0.12, 0.02); },
  thud(v = 1){ if (!ok()) return; tone("sine", 110, 55, 0.18, 0.35 * v); noise(0.08, 0.25 * v, "lowpass", 600); },
  // satu kotak jatuh: nada naik setiap kotak, seperti menghitung
  count(n){ if (!ok()) return; const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760]; const f = scale[Math.min(n - 1, 9)];
    tone("triangle", f, 0, 0.3, 0.3); tone("sine", f * 2, 0, 0.2, 0.08); },
  star(){ if (!ok()) return; [1047, 1319, 1568, 2093].forEach((f, i) => tone("triangle", f, 0, 0.25, 0.22, i * 0.07)); },
  cheer(){ if (!ok()) return; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => { tone("triangle", f, 0, 0.22, 0.25, i * 0.09); tone("sine", f / 2, 0, 0.22, 0.1, i * 0.09); });
    for (let i = 0; i < 10; i++) noise(0.05, 0.12, "highpass", 4000 + Math.random() * 3000, 1, 0.1 + Math.random() * 0.8); },
  meow(){ if (!ok()) return; const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(500, t); o.frequency.exponentialRampToValueAtTime(900, t + 0.15); o.frequency.exponentialRampToValueAtTime(420, t + 0.45);
    f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(2200, t + 0.15); f.frequency.exponentialRampToValueAtTime(800, t + 0.45);
    env(g, t, 0.04, 0.3, 0.45); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.55); },
  splash(){ if (!ok()) return; noise(0.4, 0.4, "lowpass", 2500, 1, 0, sfxBus, 400); },
  giggle(){ if (!ok()) return; [880, 1047, 880, 1175].forEach((f, i) => tone("sine", f, f * 1.1, 0.08, 0.15, i * 0.1)); },
  yawn(){ if (!ok()) return; tone("sawtooth", 300, 180, 0.9, 0.06); },
  // mendarat setelah melompat: "duk" lembut
  land(){ if (!ok()) return; tone("sine", 190, 90, 0.1, 0.16); },
  // burung kecil di langit kota
  chirp(){ if (!ok()) return; tone("sine", 2100, 2700, 0.06, 0.1); tone("sine", 2300, 3000, 0.06, 0.1, 0.09); },
  // kotak kaget waktu bola datang
  eek(){ if (!ok()) return; tone("triangle", 900, 1500, 0.1, 0.08); },
  // layar berganti: gelembung besar
  swoosh(){ if (!ok()) return; noise(0.3, 0.18, "bandpass", 700, 1, 0, sfxBus, 2200); tone("sine", 300, 700, 0.25, 0.08); },
  // bebek: "kwek" dua kali
  quack(){ if (!ok()) return; [0, 0.16].forEach(w => { const t = ctx.currentTime + w, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(420 * J, t); o.frequency.exponentialRampToValueAtTime(300 * J, t + 0.12);
    f.type = "bandpass"; f.Q.value = 4; f.frequency.value = 1100; env(g, t, 0.01, 0.22, 0.13);
    o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.2); }); },
  // semprotan air
  spray(){ if (!ok()) return; noise(0.28, 0.22, "bandpass", 3000, 0.8, 0, sfxBus, 1500); },
  // lumpur hilang: gelembung naik
  bubble(){ if (!ok()) return; [0, 0.06, 0.12].forEach((w, i) => tone("sine", 500 + i * 200, 1200 + i * 300, 0.07, 0.12, w)); },
  // peluit kereta: "tuut tuut"
  whistle(){ if (!ok()) return; [0, 0.42].forEach(w => { tone("square", 740, 760, 0.32, 0.06, w); tone("square", 932, 950, 0.32, 0.05, w); }); },
  // kereta berjalan: "cus cus"
  chug(){ if (!ok()) return; noise(0.09, 0.16, "bandpass", 1200, 1.5); },
  // kunyah / pesanan diterima: nada naik riang
  yum(){ if (!ok()) return; tone("sine", 440, 660, 0.1, 0.18); tone("sine", 660, 990, 0.12, 0.16, 0.12); },
  // bel dapur
  ding(){ if (!ok()) return; tone("sine", 1568, 0, 0.6, 0.22); tone("sine", 3136, 0, 0.3, 0.06); },
  // petir kecil (lucu, tidak menakutkan)
  zap(){ if (!ok()) return; noise(0.18, 0.25, "bandpass", 2600, 2, 0, sfxBus, 900); tone("square", 300, 120, 0.15, 0.05); },
  // menggambar jejak: nada naik mengikuti kemajuan (0 sampai 1)
  // Cat menempel: "slup" lembut. Krayon digores: gesekan pendek.
  paint(){ if (!ok()) return; noise(0.14, 0.28, "lowpass", 1400, 1, 0, sfxBus, 500); tone("sine", 260, 620, 0.13, 0.16); },
  scribble(){ if (!ok()) return; noise(0.07, 0.12, "bandpass", 2600, 1.2, 0, sfxBus, 3400); },
  // Klik puas saat potongan puzzle menempel.
  snap(){ if (!ok()) return; tone("square", 1400, 700, 0.04, 0.08); tone("triangle", 520, 880, 0.12, 0.2, 0.03); tone("sine", 1320, 0, 0.14, 0.08, 0.1); },
  // Bunyi lembut saat potongan mendekati tempatnya.
  tick(){ if (!ok()) return; tone("sine", 1800, 0, 0.05, 0.06); },
  pick(){ if (!ok()) return; tone("triangle", 660, 990, 0.09, 0.16); tone("sine", 1320, 0, 0.12, 0.06, 0.06); },
  mix(){ if (!ok()) return; [0, 0.08, 0.16, 0.24].forEach((w, i) => tone("sine", 400 + i * 180, 700 + i * 220, 0.12, 0.12, w)); noise(0.3, 0.12, "bandpass", 1200, 1, 0, sfxBus, 3000); },
  trace(p){ if (!ok()) return; tone("sine", 400 + p * 800, 0, 0.05, 0.07); },
  // Jawaban benar berlapis: nada naik setiap benar beruntun (n = urutan), kilau tinggi, dan dentum lembut di bawah.
  good(n = 1){ if (!ok()) return; const sc = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760], f = sc[Math.max(0, Math.min(9, n - 1))];
    tone("triangle", f, 0, 0.28, 0.26); tone("sine", f * 1.5, 0, 0.2, 0.08, 0.05); tone("sine", f * 2, 0, 0.16, 0.06, 0.1);
    tone("sine", f / 4, f / 4.4, 0.16, 0.16); noise(0.18, 0.06, "highpass", 6000, 1, 0.04);
    musicLift(n >= 3 ? 2 : 1); },
  // Salah: netral dan lembut ("hm-mm"), bukan bunyi gagal.
  oops(){ if (!ok()) return; tone("sine", 392, 370, 0.14, 0.12); tone("sine", 349, 330, 0.18, 0.1, 0.16); },
  // Kilau kecil: tiga ting tinggi berurutan.
  sparkle(){ if (!ok()) return; [2093, 2637, 3136].forEach((f, i) => tone("sine", f, 0, 0.12, 0.05, i * 0.05)); },
  // Kasih Makan Hewan: kunyah, dan suara tiap hewan (dibuat dari nada, bukan rekaman).
  chomp(){ if (!ok()) return; noise(0.07, 0.3, "bandpass", 900, 1.4, 0, sfxBus, 500); tone("sine", 240, 150, 0.08, 0.14); },
  moo(){ if (!ok()) return; const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(150 * J, t); o.frequency.linearRampToValueAtTime(190 * J, t + 0.25); o.frequency.linearRampToValueAtTime(120 * J, t + 0.9);
    f.type = "lowpass"; f.Q.value = 6; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(1100, t + 0.3); f.frequency.linearRampToValueAtTime(500, t + 0.9);
    env(g, t, 0.08, 0.3, 0.9); o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 1.05); },
  woof(){ if (!ok()) return; [0, 0.22].forEach(w => { const t = ctx.currentTime + w, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = "sawtooth"; o.frequency.setValueAtTime(320 * J, t); o.frequency.exponentialRampToValueAtTime(180 * J, t + 0.12);
    f.type = "bandpass"; f.Q.value = 2; f.frequency.value = 800; env(g, t, 0.01, 0.3, 0.12);
    o.connect(f); f.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.2); noise(0.06, 0.12, "bandpass", 1500, 1, w); }); },
  cluck(){ if (!ok()) return; [0, 0.12, 0.24, 0.42].forEach((w, i) => { tone("square", i === 3 ? 700 : 520, i === 3 ? 1000 : 440, i === 3 ? 0.18 : 0.06, 0.06, w); noise(0.04, 0.1, "bandpass", 2000, 2, w); }); },
  monkey(){ if (!ok()) return; [0, 0.16, 0.32].forEach((w, i) => tone("triangle", 500 + i * 60, 1100 + i * 120, 0.13, 0.16, w)); },
  bunny(){ if (!ok()) return; [0, 0.09, 0.18].forEach((w, i) => tone("sine", 1400 + i * 200, 1900 + i * 200, 0.06, 0.12, w)); },
  // Tombol ditekan: "pop" bulat + ketukan kayu + kilau.
  button(){ if (!ok()) return; tone("sine", 420, 980, 0.09, 0.3); noise(0.03, 0.18, "bandpass", 2400, 2); tone("sine", 1760, 0, 0.1, 0.05, 0.05); }
};
for (const k of ["plak", "dizzy", "soft", "pop", "tap", "boing", "thud", "giggle", "escape", "land", "chirp", "eek", "quack", "bubble", "chug", "yum", "chomp", "moo", "woof", "cluck", "monkey", "bunny"]){
  const fn = sfx[k];
  sfx[k] = (...a) => { J = 0.93 + Math.random() * 0.14; try { fn(...a); } finally { J = 1; } };
}
// ---------- batas lapis suara ----------
// Semua bunyi (efek, efek retro, nada alat musik) berbagi SATU kolam: paling banyak MAX_VOICES berbunyi bersamaan
// (catatan Rendi: maks ~4), supaya tidak riuh dan ringan di HP. Tiap bunyi lewat GainNode-nya sendiri, jadi bila kolam
// penuh, bunyi tertua diredam cepat (efek penting seperti "good" tidak diredam oleh efek biasa).
// Panjang tiap bunyi diukur dari jadwal start/stop node-nya sendiri, bukan ditebak.
// Suara hewan yang sama tidak dimulai ulang selama masih berbunyi (anak mengetuk sapi berkali-kali = satu "moo").
export const MAX_VOICES = 4;
const LOW = new Set(["trace", "stretch", "tick", "scribble", "chug", "tap", "chirp", "chomp"]);
const BIG = new Set(["good", "star", "cheer", "ding", "snap", "yum"]);
const SOLO = new Set(["moo", "woof", "cluck", "monkey", "bunny", "meow", "quack", "giggle", "eek"]);
const voices = [];
let capturing = false, capEnd = 0;
let hooked = false;
function hookNodes(){
  if (hooked) return; hooked = true;
  const protos = [typeof AudioScheduledSourceNode !== "undefined" ? AudioScheduledSourceNode.prototype : null,
    typeof OscillatorNode !== "undefined" ? OscillatorNode.prototype : null,
    typeof AudioBufferSourceNode !== "undefined" ? AudioBufferSourceNode.prototype : null].filter(Boolean);
  for (const P of protos){
    if (Object.prototype.hasOwnProperty.call(P, "__smHook")) continue;
    const st = P.start, sp = P.stop;
    if (!st || !sp) continue;
    Object.defineProperty(P, "__smHook", { value: true });
    P.start = function(when, off, dur){
      if (capturing && this.buffer && !this.loop){
        const rate = this.playbackRate ? this.playbackRate.value || 1 : 1;
        capEnd = Math.max(capEnd, (when || ctx.currentTime) + (dur || (this.buffer.duration - (off || 0))) / rate);
      }
      return st.apply(this, arguments);
    };
    P.stop = function(when){ if (capturing) capEnd = Math.max(capEnd, when || ctx.currentTime); return sp.apply(this, arguments); };
  }
}
function prune(t){ for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end <= t) voices.splice(i, 1); }
function hush1(v, t){
  try { v.out.gain.cancelScheduledValues(t); v.out.gain.setValueAtTime(v.out.gain.value, t); v.out.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) {}
  v.end = t;
}
// Minta satu tempat di kolam. null = tidak ada tempat (bunyi dilewati).
function claim(name, opts = {}){
  const t = ctx.currentTime;
  prune(t);
  if (SOLO.has(name) && voices.some(v => v.name === name)) return null;
  if (voices.length >= MAX_VOICES){
    if (opts.low) return null;
    const k = voices.findIndex(v => opts.big || !v.big);
    if (k < 0) return null;
    hush1(voices.splice(k, 1)[0], t);
  }
  const out = ctx.createGain(); out.gain.value = 1; out.connect(sfxBus);
  const v = { out, end: t + 0.4, name, big: !!opts.big };
  voices.push(v);
  return v;
}
// Jalankan pembuat bunyi dengan keluaran ke tempatnya sendiri, lalu catat kapan bunyinya selesai.
function playIn(v, fn){
  hookNodes();
  const saved = sfxBus, t = ctx.currentTime, wasCap = capturing, wasEnd = capEnd;
  sfxBus = v.out; capturing = true; capEnd = 0;
  try { fn(); } finally { sfxBus = saved; }
  v.end = capEnd > t ? capEnd : t + 0.4;
  capturing = wasCap; capEnd = Math.max(wasEnd, wasCap ? v.end : 0);
}
export const voicesNow = () => { if (!ctx) return 0; prune(ctx.currentTime); return voices.length; };
for (const k of Object.keys(sfx)){
  const fn = sfx[k], low = LOW.has(k), big = BIG.has(k);
  sfx[k] = (...a) => {
    if (!ok()) return;
    const v = claim(k, { low, big });
    if (v) playIn(v, () => fn(...a));
  };
}

// ---------- efek retro 8-bit ----------
// Berkas WAV kecil di folder sfx/, dibuat sendiri oleh tools/sfxr.mjs, ikut tersimpan untuk main tanpa internet.
// Tetap tunduk pada tombol suara: kalau efek dimatikan, tidak ada yang berbunyi.
export const RETRO = ["lompat", "lompat2", "jeruk", "bintang", "benar", "salah", "tabrak", "mendarat", "ciprat", "hitung", "mulai", "ketuk", "kunci", "langkah", "menang"];
const retroRaw = {}, retroBuf = {};
let retroDecoding = false;
if (typeof window !== "undefined" && typeof fetch === "function"){
  RETRO.forEach(n => fetch("sfx/" + n + ".wav").then(r => r.ok ? r.arrayBuffer() : null).then(a => { if (a){ retroRaw[n] = a; if (ctx) decodeOne(n); } }).catch(() => {}));
}
function decodeOne(n){
  const a = retroRaw[n]; if (!a || retroBuf[n]) return;
  delete retroRaw[n];
  const done = b => { if (b) retroBuf[n] = b; };
  try { const p = ctx.decodeAudioData(a, done, () => {}); if (p && p.then) p.then(done, () => {}); } catch (e) {}
}
function decodeRetro(){ if (retroDecoding) return; retroDecoding = true; Object.keys(retroRaw).forEach(decodeOne); }
// Volume sengaja lebih kecil dari efek lain: gelombang kotak terdengar lebih nyaring di telinga.
export function retro(name, opts = {}){
  if (!ok()) return;
  const b = retroBuf[name];
  if (!b){ if (opts.fallback) opts.fallback(); return; }
  const v = claim("retro:" + name, { low: name === "langkah" || name === "ketuk" });
  if (!v) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime + (opts.when || 0);
  s.buffer = b; s.playbackRate.value = opts.rate || 1;
  g.gain.value = 0.5 * (opts.vol == null ? 1 : opts.vol);
  s.connect(g); g.connect(v.out); s.start(t);
  v.end = t + b.duration / (opts.rate || 1);
}
export const retroReady = () => `${Object.keys(retroBuf).length}/${RETRO.length}${ctx ? "" : " mati"}${state.sfx ? "" : " bisu"}`;

// ---------- musik: lagu berbeda untuk tiap tempat, berlapis ----------
// Semua dibuat langsung dengan Web Audio (tidak ada berkas yang diunduh). Tiap tempat punya tempo, akor dan alat musiknya sendiri.
// Lapisan bertambah saat anak berhasil: 1 bas+shaker, 2 + akor, 3 + melodi, 4 + lonceng dan tepuk. Kembali turun pelan bila diam.
const THEMES = {
  kota:   { bpm: 100, ch: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], lead: "marimba", mel: [2, 0, 1, 0, 2, 1, 0, 0, 1, 0, 0, 2, 1, 0, 2, 0] },
  alam:   { bpm: 112, ch: [[53, 57, 60], [60, 64, 67], [62, 65, 69], [58, 62, 65]], lead: "flute",   mel: [0, 1, 2, 0, 2, 1, 0, 0, 2, 0, 1, 2, 0, 1, 0, 0] },
  rumah:  { bpm: 96,  ch: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], lead: "bell",    mel: [2, 0, 0, 1, 0, 2, 0, 0, 1, 0, 2, 0, 1, 0, 0, 0] },
  jalan:  { bpm: 124, ch: [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]], lead: "pluck",   mel: [0, 0, 2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2, 0, 1, 0] },
  bos:    { bpm: 120, ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], lead: "pluck",   mel: [0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 2, 0, 1, 0, 2], heavy: true },
  // Pantai Ceria: gaya steel drum, santai dan berayun (nada sinkop).
  pantai: { bpm: 108, ch: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], lead: "bell",    mel: [2, 0, 1, 2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2, 0, 0] },
  pesta:  { bpm: 132, ch: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], lead: "marimba", mel: [2, 1, 0, 1, 2, 2, 2, 0, 1, 1, 1, 0, 2, 0, 2, 0] }
};
// Tempat (kunci layar) -> lagu. Layar yang tidak tercantum memakai lagu kota.
const THEME_OF = {
  city: "kota", title: "kota", levels: "kota", album: "kota", panggung: "kota",
  bebek: "alam", nyamuk: "alam", terbang: "alam", jejak: "alam", lari: "alam", umpet: "alam", balon: "alam",
  dapur: "rumah", gigi: "rumah", warna: "rumah", gambar: "rumah", kartu: "rumah", pola: "rumah", puzzle: "rumah",
  kereta: "jalan", bola: "jalan", labirin: "jalan", tiru: "jalan",
  bos: "bos", celebrate: "pesta", musik: null, makan: "alam", sail: "pantai", penyu: "pantai"
};
// Di Pantai Ceria, layar menu (kota, peta level) memakai lagu pantai.
let worldTheme = null;
// Ombak berdesir pelan untuk Home Pantai: derau yang naik lalu surut, di jalur musik (ikut mati bila musik dimatikan).
export function waveSwell(){
  // Tidak berdesir saat narator atau Super L sedang bicara, supaya ucapannya tetap jelas.
  if (!ctx || !state.music || !noiseBuf || isSpeaking()) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; f.type = "lowpass";
  f.frequency.setValueAtTime(280, t); f.frequency.linearRampToValueAtTime(1000, t + 1.4); f.frequency.linearRampToValueAtTime(240, t + 3.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, t + 1.4); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.6);
  s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random() * 0.5); s.stop(t + 3.7);
}
export function setWorldTheme(n){ worldTheme = n === 2 ? "pantai" : null; }
let theme = THEMES.kota, nextTheme = null, eighth = 60 / 100 / 2, silentHere = false;
let layer = 2, layerUntil = 0;
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function voiceNote(kind, f, t, vol){
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (kind === "flute"){
    const v = ctx.createOscillator(), vg = ctx.createGain();
    o.type = "sine"; o.frequency.value = f; v.frequency.value = 5.5; vg.gain.value = f * 0.012; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 0.8, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + eighth * 1.8);
    v.start(t); v.stop(t + eighth * 2);
  } else if (kind === "bell"){
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 2.76;
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.35, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o2.connect(g2); g2.connect(musicBus); o2.start(t); o2.stop(t + 0.4);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
  } else if (kind === "pluck"){
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.25);
    o.type = "sawtooth"; o.frequency.value = f; o.disconnect(); o.connect(lp); lp.connect(g);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 0.55, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    g.connect(musicBus); o.start(t); o.stop(t + 0.35); return;
  } else {
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 4;
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    o2.connect(g2); g2.connect(musicBus); o2.start(t); o2.stop(t + 0.1);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  }
  o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 1);
}
function bass(f, t){
  const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = theme.heavy ? "sawtooth" : "triangle"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = theme.heavy ? 380 : 500;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(theme.heavy ? 0.4 : 0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + eighth * 1.8);
  o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(t); o.stop(t + eighth * 2);
}
function shaker(t, v, freq = 6000, len = 0.05){
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
}
function kick(t){
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(50, t + 0.12);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.2);
}
function schedule(){
  while (nextNote < ctx.currentTime + 0.2){
    // Ganti lagu hanya di awal bar, supaya perpindahannya mulus.
    if (step % 8 === 0 && nextTheme){ theme = nextTheme; nextTheme = null; eighth = 60 / theme.bpm / 2; step = 0; }
    if (layer > 2 && ctx.currentTime > layerUntil){ layer--; layerUntil = ctx.currentTime + 6; }
    const bar = Math.floor(step / 8) % 4, s = step % 8, chord = theme.ch[bar];
    if (s === 0 || s === 4) bass(hz(chord[0] - 24), nextNote);
    if (theme.heavy && s === 6) bass(hz(chord[0] - 24), nextNote);
    if (layer >= 2 && (s === 2 || s === 6)) chord.forEach(n => voiceNote("marimba", hz(n), nextNote, 0.07));
    if (layer >= 3){ const k = theme.mel[(bar % 2) * 8 + s]; if (k || s === 0) voiceNote(theme.lead, hz(chord[k || 0] + 12), nextNote, 0.15); }
    if (layer >= 4){
      if (s % 2 === 1) voiceNote("bell", hz(chord[(s >> 1) % 3] + 24), nextNote, 0.05);
      if (s === 0 || s === 4) kick(nextNote);
      if (s === 2 || s === 6) shaker(nextNote, 0.12, 1500, 0.09);
    }
    shaker(nextNote, s % 2 ? 0.04 : 0.08);
    nextNote += eighth; step++;
  }
}
export function startMusic(){
  state.musicOn = true;
  if (!ctx || !state.music || musicTimer || silentHere) return;
  nextNote = ctx.currentTime + 0.1; step = 0;
  musicTimer = setInterval(schedule, 50);
}
// Dipanggil setiap layar dibuat: pilih lagu tempat itu. null = tanpa musik (misalnya game musik, anak membuat lagunya sendiri).
export function musicFor(key){
  let name = key in THEME_OF ? THEME_OF[key] : "kota";
  if (worldTheme && name === "kota") name = worldTheme;
  silentHere = name === null;
  if (name === null){ if (musicTimer){ clearInterval(musicTimer); musicTimer = null; } return; }
  const t = THEMES[name];
  if (t === theme && !nextTheme){ if (!musicTimer && isMusicWanted()) startMusic(); return; }
  if (!musicTimer){ theme = t; eighth = 60 / t.bpm / 2; if (isMusicWanted()) startMusic(); }
  else nextTheme = t;
  layer = 2;
}
// Anak berhasil: musik "naik" satu lapisan untuk beberapa detik (paling tinggi 4).
export function musicLift(n = 1){
  layer = Math.min(4, Math.max(layer, 2) + n);
  if (ctx) layerUntil = ctx.currentTime + 8;
}
export const musicLayer = () => layer;
// pause = true: berhenti sementara (aplikasi ditinggal), musik lanjut saat kembali.
export function stopMusic(pause){
  if (!pause) state.musicOn = false;
  if (musicTimer){ clearInterval(musicTimer); musicTimer = null; }
}
export const isMusicWanted = () => state.musicOn && state.music;
// Musik dikecilkan saat ada suara bicara.
// Saat narator bicara: musik turun jauh, efek dan nada turun sedikit, supaya kalimatnya tetap terdengar.
function duck(on){
  if (!ctx) return;
  if (musicBus) musicBus.gain.setTargetAtTime(on ? 0.07 : 0.22, ctx.currentTime, 0.15);
  if (sfxBus) sfxBus.gain.setTargetAtTime(on ? 0.5 : 0.8, ctx.currentTime, 0.1);
}

// ---------- suara bicara (sementara: suara perangkat) ----------
let voice = null, enVoice = null;
function pickVoice(){
  const vs = speechSynthesis.getVoices();
  if (!vs.length) return;
  const en = vs.filter(v => /^en/i.test(v.lang));
  enVoice = en.find(v => /female|samantha|karen|zira|aria|jenny/i.test(v.name)) || en.find(v => /en.US/i.test(v.lang)) || en[0] || null;
  const id = vs.filter(v => /^id|ind/i.test(v.lang));
  // Utamakan suara wanita yang dikenal (lebih lembut untuk balita); jika tidak ada, suara Indonesia apa saja.
  voice = id.find(v => /damayanti|gadis|female|wanita|perempuan/i.test(v.name)) || id.find(v => /google/i.test(v.name)) || id[0] || null;
}
if (typeof window !== "undefined" && "speechSynthesis" in window){
  pickVoice(); speechSynthesis.onvoiceschanged = pickVoice;
}
export function speak(text, opts = {}){
  if (!state.voice || !("speechSynthesis" in window)) return;
  try {
    if (opts.interrupt !== false) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (opts.lang === "en"){ u.lang = "en-US"; if (enVoice) u.voice = enVoice; }
    else { u.lang = "id-ID"; if (voice) u.voice = voice; }
    u.rate = opts.rate || 0.92; u.pitch = opts.pitch || 1.25; u.volume = 1;
    u.onstart = () => duck(true); u.onend = u.onerror = () => duck(false);
    speechSynthesis.speak(u);
  } catch (e) {}
}
// Narator sedang bicara? (nama makanan dsb. dilewati daripada antre dan terdengar terlambat)
export function isSpeaking(){ try { return !!("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) { return false; } }
export function hush(){ try { speechSynthesis.cancel(); } catch (e) {} duck(false); }

// Menyebut angka 1 sampai 10, dengan pilihan ikut diucapkan dalam bahasa Inggris.
const ANGKA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export function sayNumber(n, english){
  if (n < 0 || n > 10) return;
  speak(ANGKA[n] + "!", { rate: 1 });
  if (english) speak(NUM[n] + "!", { lang: "en", interrupt: false, rate: 0.95 });
}
export const angka = n => ANGKA[n] || String(n);

// Kalimat pujian spesifik, dipilih acak supaya tidak monoton.
export function pick(list){ return list[Math.floor(Math.random() * list.length)]; }

// ---------- alat musik untuk game Musik Super L ----------
// Satu nada (nomor MIDI). Paling banyak 4 nada berbunyi bersamaan: nada tertua dipotong halus, jadi ketukan cepat tetap terdengar.
export function playNote(midi, kind = "xylo", vol = 0.32){
  if (!ok()) return;
  const t = ctx.currentTime, f = hz(midi);
  // Nada alat musik memakai kolam yang sama dengan efek (lihat batas lapis suara), nada tertua diredam dulu.
  const v = claim("note", {});
  if (!v) return;
  const out = v.out;
  v.end = t + (kind === "xylo" ? 0.7 : kind === "sing" ? 0.5 : 0.3);
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (kind === "xylo"){
    // Xilofon: badan nada bulat + ketukan kayu tinggi yang cepat hilang.
    const o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 3.9;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
    g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.45, t + 0.002); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o2.connect(g2); g2.connect(out); o2.start(t); o2.stop(t + 0.1);
    const s = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    s.buffer = noiseBuf; nf.type = "bandpass"; nf.frequency.value = 3000; ng.gain.setValueAtTime(vol * 0.25, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);
    s.connect(nf); nf.connect(ng); ng.connect(out); s.start(t); s.stop(t + 0.03);
  } else if (kind === "sing"){
    // Kucing bernyanyi: "miaw" bernada.
    const fl = ctx.createBiquadFilter(); fl.type = "bandpass"; fl.Q.value = 3;
    o.type = "sawtooth"; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.08); o.frequency.exponentialRampToValueAtTime(f * 0.9, t + 0.4);
    fl.frequency.setValueAtTime(f * 2, t); fl.frequency.exponentialRampToValueAtTime(f * 4, t + 0.1); fl.frequency.exponentialRampToValueAtTime(f * 1.6, t + 0.42);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 0.8, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45);
    o.connect(fl); fl.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5);
    return;
  } else if (kind === "drum"){
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * 1.8, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    const s = ctx.createBufferSource(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    s.buffer = noiseBuf; nf.type = "lowpass"; nf.frequency.value = 1200; ng.gain.setValueAtTime(vol * 0.6, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    s.connect(nf); nf.connect(ng); ng.connect(out); s.start(t); s.stop(t + 0.1);
  }
  o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.8);
}
