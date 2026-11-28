// Membuat efek suara retro Super Mars ke folder sfx/ (berkas WAV kecil, tersimpan offline).
// Mesin suaranya ditulis ulang di sini mengikuti cara kerja sfxr klasik (gelombang kotak, gergaji,
// sinus dan desis, dengan amplop, geser nada, arpeggio dan filter). Tidak memakai paket dari luar.
// Jalankan: node tools/sfxr.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const RATE = 44100, OUT_RATE = 22050;

// Angka acak yang selalu sama setiap dijalankan, supaya berkasnya tidak berubah-ubah.
function rng(seed){ let s = seed >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) / 4294967296); }; }

const WAVE = { kotak: 0, gergaji: 1, sinus: 2, desis: 3 };
// Nada dalam Hz menjadi angka base_freq ala sfxr (periode dihitung per 8 sub-sampel).
const fq = hz => Math.sqrt(Math.max(0, hz / 3528 - 0.001));

function synth(p, seed = 7){
  const P = Object.assign({
    wave: "kotak", attack: 0, sustain: 0.3, punch: 0, decay: 0.4,
    base: 0.3, limit: 0, ramp: 0, dramp: 0, vibStr: 0, vibSpd: 0,
    arpMod: 0, arpSpd: 0, duty: 0, dutyRamp: 0, repeat: 0,
    phaOff: 0, phaRamp: 0, lpf: 1, lpfRamp: 0, lpfRes: 0, hpf: 0, hpfRamp: 0, vol: 0.5
  }, p);
  const rnd = rng(seed), wave = WAVE[P.wave];
  let fperiod, fmaxperiod, fslide, fdslide, period, squareDuty, squareSlide, arpMod, arpTime, arpLimit;
  let fltp, fltdp, fltw, fltwD, fltdmp, fltphp, flthp, flthpD, vibPhase, vibSpeed, vibAmp;
  let envVol, envStage, envTime, envLen, fphase, fdphase, iphase, ipp, repTime, repLimit;
  const phaserBuf = new Float32Array(1024), noiseBuf = new Float32Array(32);
  let phase = 0;
  function reset(restart){
    fperiod = 100 / (P.base * P.base + 0.001); period = fperiod | 0;
    fmaxperiod = 100 / (P.limit * P.limit + 0.001);
    fslide = 1 - Math.pow(P.ramp, 3) * 0.01; fdslide = -Math.pow(P.dramp, 3) * 0.000001;
    squareDuty = 0.5 - P.duty * 0.5; squareSlide = -P.dutyRamp * 0.00005;
    arpMod = P.arpMod >= 0 ? 1 - P.arpMod * P.arpMod * 0.9 : 1 + P.arpMod * P.arpMod * 10;
    arpTime = 0; arpLimit = (Math.pow(1 - P.arpSpd, 2) * 20000 + 32) | 0; if (P.arpSpd === 1) arpLimit = 0;
    if (restart) return;
    fltp = 0; fltdp = 0; fltw = Math.pow(P.lpf, 3) * 0.1; fltwD = 1 + P.lpfRamp * 0.0001;
    fltdmp = Math.min(0.8, 5 / (1 + P.lpfRes * P.lpfRes * 20) * (0.01 + fltw));
    fltphp = 0; flthp = P.hpf * P.hpf * 0.1; flthpD = 1 + P.hpfRamp * 0.0003;
    vibPhase = 0; vibSpeed = P.vibSpd * P.vibSpd * 0.01; vibAmp = P.vibStr * 0.5;
    envVol = 0; envStage = 0; envTime = 0;
    envLen = [(P.attack * P.attack * 100000) | 0, (P.sustain * P.sustain * 100000) | 0, (P.decay * P.decay * 100000) | 0];
    fphase = P.phaOff * P.phaOff * 1020; if (P.phaOff < 0) fphase = -fphase;
    fdphase = P.phaRamp * P.phaRamp; if (P.phaRamp < 0) fdphase = -fdphase;
    iphase = Math.abs(fphase | 0); ipp = 0; phaserBuf.fill(0);
    for (let i = 0; i < 32; i++) noiseBuf[i] = rnd() * 2 - 1;
    repTime = 0; repLimit = (Math.pow(1 - P.repeat, 2) * 20000 + 32) | 0; if (P.repeat === 0) repLimit = 0;
  }
  reset(false);
  const out = [];
  for (let n = 0; n < RATE * 3; n++){
    repTime++; if (repLimit && repTime >= repLimit){ repTime = 0; reset(true); }
    arpTime++; if (arpLimit && arpTime >= arpLimit){ arpLimit = 0; fperiod *= arpMod; }
    fslide += fdslide; fperiod *= fslide;
    if (fperiod > fmaxperiod){ fperiod = fmaxperiod; if (P.limit > 0) break; }
    let rf = fperiod; if (vibAmp > 0){ vibPhase += vibSpeed; rf = fperiod * (1 + Math.sin(vibPhase) * vibAmp); }
    period = Math.max(8, rf | 0);
    squareDuty = Math.min(0.5, Math.max(0, squareDuty + squareSlide));
    envTime++;
    if (envTime > envLen[envStage]){ envTime = 0; envStage++; if (envStage === 3) break; }
    if (envStage === 0) envVol = envTime / envLen[0];
    else if (envStage === 1) envVol = 1 + (1 - envTime / envLen[1]) * 2 * P.punch;
    else envVol = 1 - envTime / envLen[2];
    fphase += fdphase; iphase = Math.min(1023, Math.abs(fphase | 0));
    if (flthpD !== 0){ flthp = Math.min(0.1, Math.max(0.00001, flthp * flthpD)); }
    let ss = 0;
    for (let si = 0; si < 8; si++){
      let s = 0; phase++;
      if (phase >= period){ phase %= period; if (wave === 3) for (let i = 0; i < 32; i++) noiseBuf[i] = rnd() * 2 - 1; }
      const fp = phase / period;
      if (wave === 0) s = fp < squareDuty ? 0.5 : -0.5;
      else if (wave === 1) s = 1 - fp * 2;
      else if (wave === 2) s = Math.sin(fp * 2 * Math.PI);
      else s = noiseBuf[(phase * 32 / period) | 0];
      const pp = fltp;
      fltw = Math.min(0.1, Math.max(0, fltw * fltwD));
      if (P.lpf !== 1){ fltdp += (s - fltp) * fltw; fltdp -= fltdp * fltdmp; } else { fltp = s; fltdp = 0; }
      fltp += fltdp;
      fltphp += fltp - pp; fltphp -= fltphp * flthp; s = fltphp;
      phaserBuf[ipp & 1023] = s; s += phaserBuf[(ipp - iphase + 1024) & 1023]; ipp = (ipp + 1) & 1023;
      ss += s * envVol;
    }
    out.push(Math.max(-1, Math.min(1, ss / 8 * 0.05 * 2 * P.vol * 8)));
  }
  return Float32Array.from(out);
}

// Beberapa bunyi digabung berurutan (atau bertumpuk) untuk lagu pendek.
function mix(parts){
  const len = Math.max(...parts.map(([buf, at]) => Math.round(at * RATE) + buf.length));
  const out = new Float32Array(len);
  for (const [buf, at, g = 1] of parts){ const o = Math.round(at * RATE); for (let i = 0; i < buf.length; i++) out[o + i] += buf[i] * g; }
  return out;
}
const note = (hz, len, extra = {}, seed) => synth(Object.assign({ wave: "kotak", duty: 0.35, base: fq(hz), sustain: Math.sqrt(len * 0.6 * RATE / 100000), decay: Math.sqrt(len * 0.4 * RATE / 100000), punch: 0.25, hpf: 0.05 }, extra), seed);

// Ramah anak: puncak dibatasi, awal dan akhir dihaluskan supaya tidak ada "klik", ekor sunyi dibuang.
function finish(buf, peak){
  let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v));
  // buang geser DC (penyaring lolos-atas sangat rendah) supaya speaker HP tidak "dug"
  let x1 = 0, y1 = 0; buf = buf.map(x => { const y = x - x1 + 0.995 * y1; x1 = x; y1 = y; return y; });
  m = 0; for (const v of buf) m = Math.max(m, Math.abs(v));
  const k2 = m > 0 ? peak / m : 1;
  let end = buf.length; while (end > 1 && Math.abs(buf[end - 1] * k2) < 0.002) end--;
  const b = buf.slice(0, end).map(v => v * k2);
  const fadeIn = Math.min(44, b.length), fadeOut = Math.min(441, b.length);
  for (let i = 0; i < fadeIn; i++) b[i] *= i / fadeIn;
  for (let i = 0; i < fadeOut; i++) b[b.length - 1 - i] *= i / fadeOut;
  // turun ke 22050 Hz (rata-rata dua sampel)
  const o = new Float32Array(b.length >> 1);
  for (let i = 0; i < o.length; i++) o[i] = (b[2 * i] + b[2 * i + 1]) / 2;
  return o;
}
function wav(samples){
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((v, i) => data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), i * 2));
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(OUT_RATE, 24);
  h.writeUInt32LE(OUT_RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

// Daftar efek. peak = keras maksimum (0 sampai 1); semuanya dibuat lembut untuk telinga anak.
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568, A5 = 880, D6 = 1174.7, F5 = 698.46;
export const SOUNDS = {
  // lompat: kotak naik cepat
  lompat: [() => synth({ wave: "kotak", duty: 0.45, base: fq(260), ramp: 0.22, sustain: 0.22, decay: 0.2, hpf: 0.1 }), 0.55],
  // lompat ganda: lebih tinggi, dengan loncatan nada
  lompat2: [() => synth({ wave: "kotak", duty: 0.3, base: fq(420), ramp: 0.25, sustain: 0.2, decay: 0.22, arpMod: -0.35, arpSpd: 0.62, hpf: 0.1 }), 0.55],
  // ambil jeruk: "kling" koin klasik
  jeruk: [() => synth({ wave: "kotak", duty: 0.25, base: fq(988), sustain: 0.06, punch: 0.45, decay: 0.28, arpMod: 0.42, arpSpd: 0.62 }), 0.5],
  // jeruk emas / bintang: kilau naik bergetar
  bintang: [() => mix([[note(C6, 0.07), 0], [note(E6, 0.07), 0.07], [note(G6, 0.07), 0.14], [synth({ wave: "kotak", duty: 0.3, base: fq(2093), sustain: 0.2, decay: 0.35, vibStr: 0.18, vibSpd: 0.55, punch: 0.3 }), 0.21, 0.8]]), 0.5],
  // jawaban benar: dua nada naik
  benar: [() => mix([[note(G5, 0.08), 0], [note(C6, 0.16, { punch: 0.4 }), 0.09]]), 0.5],
  // belum tepat: lembut menurun, bukan bunyi hukuman
  salah: [() => mix([[synth({ wave: "sinus", base: fq(392), sustain: 0.18, decay: 0.15 }), 0], [synth({ wave: "sinus", base: fq(311), ramp: -0.05, sustain: 0.22, decay: 0.2 }), 0.15]]), 0.38],
  // tersandung: "duk" turun pendek, tidak mengagetkan
  tabrak: [() => mix([[synth({ wave: "kotak", duty: 0.5, base: fq(330), ramp: -0.35, sustain: 0.15, decay: 0.25, lpf: 0.55 }), 0], [synth({ wave: "desis", base: 0.45, ramp: -0.2, sustain: 0.05, decay: 0.15, lpf: 0.4 }, 3), 0, 0.6]]), 0.42],
  // mendarat
  mendarat: [() => synth({ wave: "desis", base: 0.25, sustain: 0.06, decay: 0.2, lpf: 0.3 }, 5), 0.3],
  // percikan genangan air
  ciprat: [() => synth({ wave: "desis", base: 0.62, ramp: -0.12, sustain: 0.08, punch: 0.2, decay: 0.32, lpf: 0.65, lpfRamp: -0.25 }, 9), 0.4],
  // hitung mundur "3, 2, 1"
  hitung: [() => note(A5, 0.12, { duty: 0.5 }), 0.42],
  // "Lari!" mulai
  mulai: [() => note(1760, 0.3, { duty: 0.5, punch: 0.4 }), 0.45],
  // ketukan tombol
  ketuk: [() => synth({ wave: "kotak", duty: 0.5, base: fq(1320), sustain: 0.1, decay: 0.15, hpf: 0.15 }), 0.35],
  // dapat kunci / gerbang terbuka
  kunci: [() => synth({ wave: "kotak", duty: 0.4, base: fq(440), ramp: 0.18, sustain: 0.25, decay: 0.35, vibStr: 0.12, vibSpd: 0.5, repeat: 0.55, hpf: 0.05 }), 0.45],
  // langkah kecil di labirin
  langkah: [() => synth({ wave: "kotak", duty: 0.5, base: fq(620), ramp: 0.1, sustain: 0.08, decay: 0.12, hpf: 0.2 }), 0.25],
  // menang: lagu kemenangan pendek
  menang: [() => mix([
    [note(C5, 0.1), 0], [note(E5, 0.1), 0.11], [note(G5, 0.1), 0.22], [note(C6, 0.2), 0.33],
    [note(A5, 0.1), 0.56], [note(C6, 0.1), 0.67], [note(D6, 0.45, { vibStr: 0.08, vibSpd: 0.45 }), 0.78],
    [note(F5 / 2, 0.3, { wave: "gergaji", lpf: 0.4 }), 0, 0.5], [note(G5 / 2, 0.55, { wave: "gergaji", lpf: 0.4 }), 0.56, 0.5]
  ]), 0.5]
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)){
  mkdirSync(join(root, "sfx"), { recursive: true });
  let total = 0;
  for (const [name, [make, peak]] of Object.entries(SOUNDS)){
    const buf = wav(finish(make(), peak));
    writeFileSync(join(root, "sfx", name + ".wav"), buf); total += buf.length;
    console.log(name.padEnd(9), (buf.length / 1024).toFixed(1) + " KB", ((buf.length - 44) / 2 / OUT_RATE).toFixed(2) + " s");
  }
  console.log(Object.keys(SOUNDS).length, "efek,", (total / 1024).toFixed(0), "KB total");
}
