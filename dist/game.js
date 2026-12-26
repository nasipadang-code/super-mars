// Dibuat otomatis oleh tools/bundle.mjs dari src/. Jangan diubah langsung.
(function(){ "use strict";
const __defs = {
"src/main.js": function(__exp, __req){
// Super Mars 2.0 (prototipe). Titik masuk: menyiapkan Phaser dan semua layar.
const { Boot } = __req("src/scenes/boot.js");
const { Title } = __req("src/scenes/title.js");
const { City } = __req("src/scenes/city.js");
const { Levels } = __req("src/scenes/levels.js");
const { Celebrate } = __req("src/scenes/celebrate.js");
const { Album } = __req("src/scenes/album.js");
const { Nyamuk } = __req("src/missions/nyamuk.js");
const { Bola } = __req("src/missions/bola.js");
const { Balon } = __req("src/missions/balon.js");
const { Bebek } = __req("src/missions/bebek.js");
const { Kereta } = __req("src/missions/kereta.js");
const { Terbang } = __req("src/missions/terbang.js");
const { Dapur } = __req("src/missions/dapur.js");
const { Jejak } = __req("src/missions/jejak.js");
const { Tiru } = __req("src/missions/tiru.js");
const { Gigi } = __req("src/missions/gigi.js");
const { Umpet } = __req("src/missions/umpet.js");
const { Warna } = __req("src/missions/warna.js");
const { Gambar } = __req("src/missions/gambar.js");
const { Puzzle } = __req("src/missions/puzzle.js");
const { Pola } = __req("src/missions/pola.js");
const { Kartu } = __req("src/missions/kartu.js");
const { Lari } = __req("src/missions/lari.js");
const { Labirin } = __req("src/missions/labirin.js");
const { Musik } = __req("src/missions/musik.js");
const { Makan } = __req("src/missions/makan.js");
const { Panggung } = __req("src/scenes/panggung.js");
const { Bos } = __req("src/scenes/bos.js");
const { setup: setupUji, profiler } = __req("src/core/testbot.js");
const { installJuice } = __req("src/core/juice.js");
const { missionFlair } = __req("src/core/cheer.js");
const { MISSIONS } = __req("src/core/save.js");
const { setLite, isLite } = __req("src/core/party.js");
const { installGraphicsCache } = __req("src/core/gcache.js");
const { fpsMeter } = __req("src/core/fpsmeter.js");
const { registerSW } = __req("src/core/install.js");
const { unlock, startMusic, stopMusic, isMusicWanted } = __req("src/core/audio.js");

// Kanvas digambar dengan kerapatan piksel layar, paling tinggi 1,5x di HP dan tablet (layar sentuh) dan 2x di laptop:
// di HP, beda 1,5x dan 3x hampir tidak terlihat, padahal 3x berarti empat kali lebih banyak piksel yang digambar.
// Mode hemat (kerapatan 1,25x dan partikel lebih sedikit) langsung dipakai bila:
// - HP-nya lemah (memori 3 GB atau kurang, atau 4 inti prosesor atau kurang), atau
// - HP ini pernah tersendat sebelumnya (diingat di penyimpanan).
const Q = new URLSearchParams(location.search);
const LITE_KEY = "sm2-hemat";
const remembered = (() => { try { return localStorage.getItem(LITE_KEY) === "1"; } catch (e){ return false; } })();
const weak = (navigator.deviceMemory > 0 && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
const startLite = Q.get("ringan") === "1" || ((remembered || weak) && Q.get("ringan") !== "0");
const touch = (() => { try { return matchMedia("(pointer: coarse)").matches; } catch (e){ return false; } })();
const MAX_DPR = touch ? 1.5 : 2;
const LITE_DPR = 1.25;
let DPR = Math.min(window.devicePixelRatio || 1, startLite ? LITE_DPR : MAX_DPR);
setLite(startLite);
const size = () => ({ w: Math.max(320, window.innerWidth), h: Math.max(320, window.innerHeight) });
const s = size();

const game = new Phaser.Game({
  type: Q.get("gl") === "1" ? Phaser.WEBGL : Q.get("gl") === "0" ? Phaser.CANVAS : Phaser.AUTO,
  parent: "game",
  backgroundColor: "#E6F7FF",
  width: Math.round(s.w * DPR),
  height: Math.round(s.h * DPR),
  zoom: 1 / DPR,
  scale: { mode: Phaser.Scale.NONE },
  input: { activePointers: 3 },
  render: { antialias: true, powerPreference: "default" },
  fps: { target: 60 },
  disableContextMenu: true,
  banner: false,
  scene: [Boot, Title, City, Levels, Nyamuk, Bola, Balon, Bebek, Kereta, Terbang, Dapur, Tiru, Jejak, Gigi, Umpet, Warna, Gambar, Puzzle, Pola, Kartu, Lari, Labirin, Musik, Makan, Celebrate, Album, Panggung, Bos]
});

let t = null;
window.addEventListener("resize", () => {
  clearTimeout(t);
  t = setTimeout(() => { const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); game.scale.setZoom(1 / DPR); }, 120);
});
// Musik dan suara berhenti saat aplikasi ditinggal (misalnya HP dikunci).
document.addEventListener("visibilitychange", () => {
  if (document.hidden){
    game.loop.sleep(); stopMusic(true);
    try { speechSynthesis.cancel(); } catch (e) {}
  } else {
    game.loop.wake(); unlock();
    if (isMusicWanted()) startMusic();
  }
});
// Setiap sentuhan memastikan suara siap (HP sering menidurkan suara setelah diganggu telepon atau notifikasi).
["pointerdown", "mousedown", "touchend", "keydown"].forEach(n => window.addEventListener(n, () => unlock(), { passive: true }));
// Graphics yang diam dipotret jadi tekstur (?gc=0 mematikannya, untuk membandingkan).
installGraphicsCache(game, Q.get("gc") === "0");
setupUji(game);
profiler(game);
fpsMeter(game);
// Bisa dipasang di layar HP dan dibuka tanpa internet (tidak dipakai saat uji, kecuali ?sw=1).
if (!new URLSearchParams(location.search).has("uji") || new URLSearchParams(location.search).get("sw") === "1") registerSW();
// Sentuhan ajaib (riak dan kilau) di semua layar.
game.events.once("ready", () => {
  // Jam setiap layar disetel ke waktu sekarang saat layar dibuka. Tanpa ini, kunjungan pertama ke sebuah misi
  // membaca jam lama (waktu game baru menyala), sehingga misalnya Bebek langsung "dibantu" dan dianggap gagal.
  game.scene.scenes.forEach(sc => sc.sys.events.on("start", () => { sc.time.now = game.loop.time; }));
  installJuice(game);
  // Penjaga kelancaran: bila FPS di bawah 45 selama 3 detik berturut-turut (setelah 6 detik pertama, saat semua sedang dimuat),
  // game beralih ke mode hemat: partikel lebih sedikit dan kanvas digambar dengan kerapatan 1,25x (jauh lebih ringan
  // untuk HP berlayar tajam). Pilihan ini diingat untuk pembukaan berikutnya. Kerapatan baru dipasang saat layar menu
  // (judul, kota, peta level, album) tampil, supaya permainan yang sedang berjalan tidak dimulai ulang.
  let slowSec = 0, pendingDpr = false;
  const MENU = ["title", "city", "levels", "album"];
  const applyDpr = () => {
    const want = Math.min(window.devicePixelRatio || 1, LITE_DPR);
    if (want >= DPR - 0.01) { pendingDpr = false; return; }
    const act = game.scene.getScenes(true)[0];
    if (!act || !MENU.includes(act.scene.key)) { pendingDpr = true; return; }
    pendingDpr = false; DPR = want;
    const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); game.scale.setZoom(1 / DPR);
  };
  game.scene.scenes.forEach(sc => sc.sys.events.on("create", () => { if (pendingDpr && MENU.includes(sc.scene.key)) setTimeout(applyDpr, 400); }));
  const born = performance.now();
  setInterval(() => {
    if (document.hidden || isLite() || performance.now() - born < 6000) return;
    slowSec = game.loop.actualFps < 45 ? slowSec + 1 : 0;
    if (slowSec >= 3){
      setLite(true);
      try { localStorage.setItem(LITE_KEY, "1"); } catch (e) {}
      applyDpr();
    }
  }, 1000);
  // Papan level, Super L yang bersorak, dan combo di setiap misi.
  MISSIONS.forEach(k => { const sc = game.scene.getScene(k); sc && sc.events.on("create", () => missionFlair(sc)); });
  // Uji: ?lambat=0.2 memperlambat semua animasi supaya bisa dipotret.
  const slow = parseFloat(new URLSearchParams(location.search).get("lambat"));
  if (slow > 0) game.scene.scenes.forEach(sc => sc.events.on("create", () => { sc.time.timeScale = slow; sc.tweens.timeScale = slow; }));
});

Object.defineProperties(__exp, {  });
},
"src/scenes/boot.js": function(__exp, __req){
const { loadArt, loadArtLater, ART } = __req("src/core/art.js");
const { isLite } = __req("src/core/party.js");
const { wornCape, capeKey } = __req("src/core/capes.js");
const { markLoad } = __req("src/core/fpsmeter.js");
const { load, MISSIONS } = __req("src/core/save.js");
const { levelsFromTier } = __req("src/core/levels.js");
const { text, unit } = __req("src/core/ui.js");
const { UJI, params, runQA } = __req("src/core/testbot.js");

class Boot extends Phaser.Scene {
  constructor(){ super("boot"); }
  create(){
    const { W, H, U } = unit(this);
    this.cameras.main.setBackgroundColor("#E6F7FF");
    const t = text(this, W / 2, H / 2, "Memuat…", U * 7, "#FF8A1F", "#ffffff");
    this.tweens.add({ targets: t, scale: 1.1, duration: 400, yoyo: true, repeat: -1 });
    this.game.registry.set("save", load());
    this.game.registry.set("sessionStart", Date.now());
    // Tekstur cukup tajam untuk tampilan terbesar yang dipakai (sekitar setengah tinggi layar), tapi paling besar 2x
    // (1,5x di mode hemat): di atas itu bedanya tidak terlihat di HP, sedangkan memorinya naik lebih dari dua kali lipat.
    const scale = Math.max(1, Math.min(isLite() ? 1.5 : 2, Math.min(W, H) / 420));
    this.game.registry.set("artScale", scale);
    // Yang dimuat dulu hanya gambar untuk layar judul: tubuh Super L dan Mars dengan jubah yang dipakai, ikon, matahari,
    // awan dan balon. Sisanya dimuat di belakang layar sambil layar judul tampil.
    const cape = wornCape(this.game);
    const first = Object.keys(ART).filter(k =>
      (/^(kid|mars)(Head|Body|Arm|Leg|Torso|Tail|Cape$)/.test(k)) || k === capeKey("kid", cape) || k === capeKey("mars", cape) ||
      /^icon/.test(k) || /^balloon_/.test(k) || ["sun", "cloud", "orange", "fruit_jeruk", "tree"].includes(k));
    const rest = Object.keys(ART).filter(k => !first.includes(k));
    loadArt(this, scale, UJI ? Object.keys(ART) : first).then(() => {
      markLoad("judul");
      if (!UJI) loadArtLater(this.game, scale, rest, Number(params.get("muatpelan")) || 3).then(() => markLoad("semua gambar"));
      // Mode uji: langsung ke layar tertentu, dengan tingkat dan bintang yang diminta.
      if (UJI){
        const d = this.game.registry.get("save");
        const t = Number(params.get("tier")); if (t) for (const m of MISSIONS){ d.tiers[m] = Math.max(1, Math.min(5, t)); d.levels[m] = levelsFromTier(d.tiers[m]); }
        // ?level=N: level 1 sampai N-1 dianggap lulus (2 bintang), level N yang dimainkan.
        const lv = Number(params.get("level")); if (lv) for (const m of MISSIONS){ d.levels[m] = d.levels[m].map((_, i) => i < lv - 1 ? 2 : 0); this.game.registry.set("play", { mission: params.get("misi") || UJI, level: lv }); }
        if (params.get("kosong") === "1") for (const m of MISSIONS){ d.levels[m] = d.levels[m].map(() => 0); d.wins[m] = 0; }
        if (params.has("peti")) d.chests = Number(params.get("peti")) || 0;
        if (params.has("bos")) d.boss = Number(params.get("bos")) || 0;
        if (params.has("lihat")) d.openSeen = MISSIONS.slice(0, Number(params.get("lihat")) || 0);
        if (["kecil", "biasa", "jagoan"].includes(params.get("modus"))) d.settings.mode = params.get("modus");
        if (params.has("topi")) d.hat = Number(params.get("topi")) || 0;
        if (params.has("jubah")) d.cape = Number(params.get("jubah")) || 0;
        if (params.has("bintang")) d.stars = Number(params.get("bintang")) || 0;
        if (params.get("baru") === "1") for (const m of MISSIONS) d.wins[m] = 0;
        if (params.has("menit")) this.game.registry.set("sessionStart", Date.now() - Number(params.get("menit")) * 60000);
        if (UJI === "celebrate"){ const L = Number(params.get("level")) || 3; if (params.has("rekor")){ const sec = Number(params.get("rekor")) || 24, best = Number(params.get("terbaik")) || sec; this.game.registry.set("lastRecord", { mission: params.get("misi") || "nyamuk", level: L, secs: sec, best, record: sec <= best }); } for (const m of MISSIONS) d.levels[m] = d.levels[m].map((_, i) => i < L ? 2 : 0); return this.scene.start("celebrate", { mission: params.get("misi") || "nyamuk", stars: 3, changed: 1, count: 5, level: L, unlocked: L < 10 ? L + 1 : 0, passed: params.get("gagal") !== "1", newSticker: params.has("stiker") ? Number(params.get("stiker")) : -1 }); }
        if (UJI === "qa") return runQA(this.game, MISSIONS);
        if (UJI === "levels") return this.scene.start("levels", { mission: params.get("misi") || "nyamuk" });
        return this.scene.start(UJI);
      }
      this.scene.start("title");
    });
  }
}

Object.defineProperties(__exp, { Boot: { get: () => Boot, enumerable: true } });
},
"src/core/art.js": function(__exp, __req){
// Super Mars 2.0: semua gambar dibuat sebagai SVG di sini, lalu diubah menjadi tekstur Phaser.
// Satu sumber dipakai dua kali: oleh game, dan oleh lembar desain (desain.html).
const { ART2 } = __req("src/core/art2.js");

const PALETTE = {
  garis:   "#2B2350",
  oranye:  "#FF8A1F", oranyeMuda: "#FFB347", oranyeTua: "#E0610A",
  kuning:  "#FFD23F",
  biru:    "#2F7BEA", biruMuda: "#8ED8FF", langit: "#E6F7FF",
  hijau:   "#7ED36B", hijauTua: "#4FA84A",
  abu:     "#9AA3B5", abuTua: "#737C92", abuMuda: "#C9CFDA",
  merahMuda: "#FF8FB1",
  krem:    "#FFF4E0",
  merah:   "#FF5A5A", ungu: "#A879F0", toska: "#38C1C9"
};
const L = PALETTE.garis;

function svg(w, h, body){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
}

// ---------- Mars si kucing pahlawan ----------
function marsBody(face){
  return `
  <defs>
    <linearGradient id="cape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="1" stop-color="#E0610A"/></linearGradient>
    <radialGradient id="fur" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#C4CAD6"/><stop offset="0.6" stop-color="#9AA3B5"/><stop offset="1" stop-color="#7A8398"/></radialGradient>
    <radialGradient id="eye" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#F2A516"/></radialGradient>
  </defs>
  <path d="M58 128 Q100 112 142 128 L176 226 Q100 246 24 226 Z" fill="url(#cape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M150 196 Q196 186 188 146 Q184 128 170 134 Q178 160 146 176 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="100" cy="180" rx="56" ry="50" fill="url(#fur)" stroke="${L}" stroke-width="6"/>
  <ellipse cx="100" cy="190" rx="32" ry="30" fill="#D9DEE7"/>
  <path d="M100 166 l8 16 17 2 -13 11 4 17 -16 -9 -16 9 4 -17 -13 -11 17 -2 z" fill="#FFD23F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="74" cy="226" rx="20" ry="12" fill="#B3BAC8" stroke="${L}" stroke-width="6"/>
  <ellipse cx="126" cy="226" rx="20" ry="12" fill="#B3BAC8" stroke="${L}" stroke-width="6"/>
  <path d="M44 74 L36 14 Q38 6 46 10 L88 44 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M156 74 L164 14 Q162 6 154 10 L112 44 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M50 56 L46 26 L72 46 Z" fill="#FF9DBA"/>
  <path d="M150 56 L154 26 L128 46 Z" fill="#FF9DBA"/>
  <ellipse cx="100" cy="96" rx="70" ry="60" fill="url(#fur)" stroke="${L}" stroke-width="6"/>
  ${face}
  `;
}
const MASK = `<path d="M30 86 Q100 58 170 86 L168 112 Q100 96 32 112 Z" fill="#2F7BEA" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M42 90 Q52 84 60 88" stroke="#6FA6F5" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const WHISKERS = `<g stroke="${L}" stroke-width="4" stroke-linecap="round" opacity="0.75">
  <path d="M38 124 L6 118"/><path d="M38 132 L8 138"/><path d="M162 124 L194 118"/><path d="M162 132 L192 138"/></g>
  <ellipse cx="56" cy="128" rx="12" ry="7" fill="#FF8FB1" opacity="0.7"/><ellipse cx="144" cy="128" rx="12" ry="7" fill="#FF8FB1" opacity="0.7"/>`;
const NOSE = `<path d="M92 116 h16 l-8 9 z" fill="#FF7AA0" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;

const marsIdleFace = `${MASK}
  <circle cx="72" cy="96" r="17" fill="url(#eye)" stroke="${L}" stroke-width="5"/>
  <circle cx="128" cy="96" r="17" fill="url(#eye)" stroke="${L}" stroke-width="5"/>
  <circle cx="74" cy="98" r="9" fill="${L}"/><circle cx="130" cy="98" r="9" fill="${L}"/>
  <circle cx="78" cy="93" r="4" fill="#fff"/><circle cx="134" cy="93" r="4" fill="#fff"/>
  ${NOSE}
  <path d="M86 128 Q93 136 100 128 Q107 136 114 128" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${WHISKERS}`;
const marsHappyFace = `${MASK}
  <path d="M58 100 Q72 84 86 100" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M114 100 Q128 84 142 100" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${NOSE}
  <path d="M80 128 Q100 160 120 128 Z" fill="#C2185B" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M90 140 Q100 150 110 140 Q100 136 90 140" fill="#FF8FB1"/>
  ${WHISKERS}`;
const marsWowFace = `${MASK}
  <circle cx="72" cy="96" r="19" fill="#fff" stroke="${L}" stroke-width="5"/>
  <circle cx="128" cy="96" r="19" fill="#fff" stroke="${L}" stroke-width="5"/>
  <circle cx="72" cy="96" r="8" fill="${L}"/><circle cx="128" cy="96" r="8" fill="${L}"/>
  ${NOSE}
  <ellipse cx="100" cy="138" rx="11" ry="13" fill="#C2185B" stroke="${L}" stroke-width="5"/>
  ${WHISKERS}`;
const marsSleepyFace = `${MASK}
  <path d="M58 98 Q72 106 86 98" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M114 98 Q128 106 142 98" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${NOSE}
  <ellipse cx="100" cy="136" rx="14" ry="10" fill="#C2185B" stroke="${L}" stroke-width="5"/>
  ${WHISKERS}`;

// ---------- Super L, pahlawan cilik ----------
// Tangan dan kaki digambar terpisah supaya bisa diayun (lari, lompat, bersorak).
const KID_ARM = (x) => `<rect x="${x - 10}" y="140" width="20" height="44" rx="10" fill="#2F7BEA" stroke="${L}" stroke-width="6"/>
  <circle cx="${x}" cy="189" r="10.5" fill="#FFD9B8" stroke="${L}" stroke-width="5"/>`;
const KID_ARM_L = KID_ARM(44), KID_ARM_R = KID_ARM(116);
const KID_LEG = (x) => `<rect x="${x - 11}" y="196" width="22" height="38" rx="10" fill="#2B5FC0" stroke="${L}" stroke-width="6"/>
  <path d="M${x - 15} 238 Q${x - 15} 226 ${x} 226 Q${x + 17} 226 ${x + 17} 238 Z" fill="#FF8A1F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
const KID_LEG_L = KID_LEG(65), KID_LEG_R = KID_LEG(95);
const KID_TORSO = `<rect x="48" y="136" width="64" height="70" rx="28" fill="#2F7BEA" stroke="${L}" stroke-width="6"/>
  <circle cx="80" cy="168" r="16" fill="#FFD23F" stroke="${L}" stroke-width="4"/><path d="M74 158 L74 177 L88 177" stroke="#E0610A" stroke-width="5.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
function kid(face){
  return `
  <defs>
    <linearGradient id="kcape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="1" stop-color="#E0610A"/></linearGradient>
    <radialGradient id="skin" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFE0C2"/><stop offset="1" stop-color="#F0B98E"/></radialGradient>
  </defs>
  <path d="M50 120 L20 236 Q80 250 140 236 L110 120 Z" fill="url(#kcape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  ${KID_LEG_L}${KID_LEG_R}${KID_ARM_L}${KID_ARM_R}
  ${KID_TORSO}
  <circle cx="80" cy="78" r="54" fill="url(#skin)" stroke="${L}" stroke-width="6"/>
  <path d="M28 70 Q30 20 80 20 Q130 20 132 70 Q118 46 96 44 L104 28 L86 42 L78 24 L70 44 Q42 46 28 70 Z" fill="#3B2A22" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30 74 Q80 56 130 74 L128 96 Q80 84 32 96 Z" fill="#FF8A1F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  ${face}
  <ellipse cx="46" cy="106" rx="9" ry="6" fill="#FF8FB1" opacity="0.7"/><ellipse cx="114" cy="106" rx="9" ry="6" fill="#FF8FB1" opacity="0.7"/>`;
}
const kidFace = `<circle cx="60" cy="82" r="11" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="100" cy="82" r="11" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="62" cy="84" r="6" fill="${L}"/><circle cx="102" cy="84" r="6" fill="${L}"/>
  <path d="M66 108 Q80 122 94 108" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;

// ---------- Bagian tubuh untuk animasi ----------
// Mars dan Super L dipecah menjadi beberapa bagian (jubah, ekor, badan, kepala) supaya bisa bernapas,
// berkedip, dan bergoyang sendiri-sendiri. Setiap bagian memakai koordinat gambar utuhnya (viewBox dipotong),
// jadi posisi bagian di layar bisa dihitung dari angka yang sama dengan gambar aslinya.
function part(ox, oy, w, h, body){
  return { w, h, ox, oy, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${ox} ${oy} ${w} ${h}">${body}</svg>` };
}
const MARS_DEFS = `<defs>
    <linearGradient id="cape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="1" stop-color="#E0610A"/></linearGradient>
    <radialGradient id="fur" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#C4CAD6"/><stop offset="0.6" stop-color="#9AA3B5"/><stop offset="1" stop-color="#7A8398"/></radialGradient>
    <radialGradient id="eye" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#F2A516"/></radialGradient>
  </defs>`;
const marsHeadPart = face => part(0, 0, 200, 166, `${MARS_DEFS}
  <path d="M44 74 L36 14 Q38 6 46 10 L88 44 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M156 74 L164 14 Q162 6 154 10 L112 44 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M50 56 L46 26 L72 46 Z" fill="#FF9DBA"/>
  <path d="M150 56 L154 26 L128 46 Z" fill="#FF9DBA"/>
  <ellipse cx="100" cy="96" rx="70" ry="60" fill="url(#fur)" stroke="${L}" stroke-width="6"/>
  ${face}`);
const marsBlinkFace = `${MASK}
  <path d="M58 96 Q72 104 86 96" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M114 96 Q128 104 142 96" stroke="${L}" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${NOSE}
  <path d="M86 128 Q93 136 100 128 Q107 136 114 128" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${WHISKERS}`;
const MARS_PARTS = {
  marsCape:  part(16, 106, 170, 144, `${MARS_DEFS}<path d="M58 128 Q100 112 142 128 L176 226 Q100 246 24 226 Z" fill="url(#cape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`),
  marsTail:  part(138, 124, 60, 80, `${MARS_DEFS}<path d="M150 196 Q196 186 188 146 Q184 128 170 134 Q178 160 146 176 Z" fill="url(#fur)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`),
  marsTorso: part(40, 124, 120, 124, `${MARS_DEFS}
  <ellipse cx="100" cy="180" rx="56" ry="50" fill="url(#fur)" stroke="${L}" stroke-width="6"/>
  <ellipse cx="100" cy="190" rx="32" ry="30" fill="#D9DEE7"/>
  <path d="M100 166 l8 16 17 2 -13 11 4 17 -16 -9 -16 9 4 -17 -13 -11 17 -2 z" fill="#FFD23F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="74" cy="226" rx="20" ry="12" fill="#B3BAC8" stroke="${L}" stroke-width="6"/>
  <ellipse cx="126" cy="226" rx="20" ry="12" fill="#B3BAC8" stroke="${L}" stroke-width="6"/>`),
  marsHead:       marsHeadPart(marsIdleFace),
  marsHeadBlink:  marsHeadPart(marsBlinkFace),
  marsHeadHappy:  marsHeadPart(marsHappyFace),
  marsHeadWow:    marsHeadPart(marsWowFace),
  marsHeadSleepy: marsHeadPart(marsSleepyFace)
};
const KID_DEFS = `<defs>
    <linearGradient id="kcape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="1" stop-color="#E0610A"/></linearGradient>
    <radialGradient id="skin" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFE0C2"/><stop offset="1" stop-color="#F0B98E"/></radialGradient>
  </defs>`;
const kidHeadPart = face => part(20, 14, 120, 130, `${KID_DEFS}
  <circle cx="80" cy="78" r="54" fill="url(#skin)" stroke="${L}" stroke-width="6"/>
  <path d="M28 70 Q30 20 80 20 Q130 20 132 70 Q118 46 96 44 L104 28 L86 42 L78 24 L70 44 Q42 46 28 70 Z" fill="#3B2A22" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30 74 Q80 56 130 74 L128 96 Q80 84 32 96 Z" fill="#FF8A1F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  ${face}
  <ellipse cx="46" cy="106" rx="9" ry="6" fill="#FF8FB1" opacity="0.7"/><ellipse cx="114" cy="106" rx="9" ry="6" fill="#FF8FB1" opacity="0.7"/>`);
const KID_MOUTH = `<path d="M66 108 Q80 122 94 108" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const kidBlinkFace = `<path d="M50 82 Q60 90 70 82" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M90 82 Q100 90 110 82" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>${KID_MOUTH}`;
const kidHappyFace = `<path d="M50 86 Q60 74 70 86" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M90 86 Q100 74 110 86" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M64 104 Q80 128 96 104 Z" fill="#C2185B" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`;
// Kaget: mata bulat besar dan mulut "o". Ups: mata terpejam rapat dan mulut miring, lucu bukan sedih.
const kidWowFace = `<path d="M44 62 Q58 52 72 60" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M88 60 Q102 52 116 62" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="59" cy="82" r="15" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="101" cy="82" r="15" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="59" cy="84" r="4.5" fill="${L}"/><circle cx="101" cy="84" r="4.5" fill="${L}"/>
  <ellipse cx="80" cy="115" rx="10" ry="13" fill="#C2185B" stroke="${L}" stroke-width="4"/><ellipse cx="80" cy="121" rx="5" ry="3.5" fill="#FF8FB1"/>`;
// Tidak: mata setengah terpejam melirik, pipi menggembung, mulut cemberut kecil yang lucu.
const kidNoFace = `<path d="M48 80 L72 80" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="M88 80 L112 80" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
  <path d="M50 81 Q60 92 70 81 Z" fill="#fff" stroke="${L}" stroke-width="3.5"/><path d="M90 81 Q100 92 110 81 Z" fill="#fff" stroke="${L}" stroke-width="3.5"/>
  <circle cx="64" cy="84" r="3.2" fill="${L}"/><circle cx="104" cy="84" r="3.2" fill="${L}"/>
  <path d="M70 116 Q80 108 90 116" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const kidOopsFace = `<path d="M50 78 L68 86 L50 92" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M110 78 L92 86 L110 92" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M64 112 Q72 106 80 112 Q88 118 96 110" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
// Menguap: mata terpejam rapat, mulut terbuka lebar lonjong, alis naik santai.
const kidYawnFace = `<path d="M50 84 Q60 90 70 84" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M90 84 Q100 90 110 84" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M48 66 Q58 60 68 64" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M92 64 Q102 60 112 66" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <ellipse cx="80" cy="114" rx="11" ry="15" fill="#C2185B" stroke="${L}" stroke-width="4"/><ellipse cx="80" cy="121" rx="6" ry="5" fill="#FF8FB1"/>`;
const KID_PARTS = {
  kidCape: part(14, 114, 132, 136, `${KID_DEFS}<path d="M50 120 L20 236 Q80 250 140 236 L110 120 Z" fill="url(#kcape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`),
  kidBody: part(42, 130, 76, 80, KID_TORSO),
  kidArmL: part(28, 133, 32, 70, KID_ARM_L),
  kidArmR: part(100, 133, 32, 70, KID_ARM_R),
  kidLegL: part(46, 190, 40, 54, KID_LEG_L),
  kidLegR: part(76, 190, 40, 54, KID_LEG_R),
  kidHead: kidHeadPart(kidFace), kidHeadBlink: kidHeadPart(kidBlinkFace), kidHeadHappy: kidHeadPart(kidHappyFace),
  kidHeadWow: kidHeadPart(kidWowFace), kidHeadOops: kidHeadPart(kidOopsFace), kidHeadNo: kidHeadPart(kidNoFace), kidHeadYawn: kidHeadPart(kidYawnFace)
};

// ---------- Warna jubah ----------
// Jubah pahlawan bisa diganti warnanya di lemari baju. Setiap warna jadi tekstur sendiri (kidCape_<k>, marsCape_<k>)
// dengan gradasi SVG, supaya tetap tampak lembut dan bergaris tepi seperti jubah asli.
const CAPE_COLORS = {
  oranye:    ["#FFA640", "#E0610A"],
  merah:     ["#FF7A7A", "#D93A3A"],
  merahMuda: ["#FFB3CB", "#F06A96"],
  ungu:      ["#C9A5FF", "#8455D9"],
  biru:      ["#8ED8FF", "#2F7BEA"],
  hijau:     ["#A8E98F", "#3F9E3A"],
  emas:      ["#FFF1A8", "#FFD23F", "#D99A00"],
  pelangi:   ["#FF5A5A", "#FF8A1F", "#FFD23F", "#7ED36B", "#5BC0F8", "#A879F0"]
};
const capeDefs = (id, cols) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${cols.map((c, i) => `<stop offset="${(i / (cols.length - 1)).toFixed(3)}" stop-color="${c}"/>`).join("")}</linearGradient></defs>`;
const capeShine = (k, kid) => k === "emas" ? (kid
  ? `<path d="M60 150 l5 10 11 1 -8 7 3 11 -11 -6 -10 6 3 -11 -8 -7 11 -1 z M96 196 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#fff" opacity="0.85"/>`
  : `<path d="M70 150 l5 10 11 1 -8 7 3 11 -11 -6 -10 6 3 -11 -8 -7 11 -1 z M124 186 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#fff" opacity="0.85"/>`) : "";
const CAPE_PARTS = Object.fromEntries(Object.entries(CAPE_COLORS).flatMap(([k, cols]) => [
  [`kidCape_${k}`, part(14, 114, 132, 136, `${capeDefs("kc_" + k, cols)}<path d="M50 120 L20 236 Q80 250 140 236 L110 120 Z" fill="url(#kc_${k})" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>${capeShine(k, true)}`)],
  [`marsCape_${k}`, part(16, 106, 170, 144, `${capeDefs("mc_" + k, cols)}<path d="M58 128 Q100 112 142 128 L176 226 Q100 246 24 226 Z" fill="url(#mc_${k})" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>${capeShine(k, false)}`)]
]));

// ---------- Nyamuk dan kupu-kupu ----------
function mosquito(eyes, tint){
  const body = tint || "#6E5BA8";
  return `
  <defs><radialGradient id="mb" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#A99BD8"/><stop offset="1" stop-color="${body}"/></radialGradient></defs>
  <g stroke="${L}" stroke-width="4" stroke-linecap="round"><path d="M70 120 L54 150"/><path d="M90 124 L90 156"/><path d="M110 120 L126 150"/></g>
  <ellipse cx="128" cy="92" rx="34" ry="22" fill="url(#mb)" stroke="${L}" stroke-width="5" transform="rotate(20 128 92)"/>
  <path d="M110 80 Q118 98 112 110 M126 82 Q134 100 128 112 M142 88 Q148 102 144 114" stroke="#4A3B80" stroke-width="5" fill="none"/>
  <circle cx="72" cy="88" r="34" fill="url(#mb)" stroke="${L}" stroke-width="5"/>
  <path d="M40 98 L8 112" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
  ${eyes}`;
}
const mosqEyes = `<circle cx="60" cy="80" r="13" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="86" cy="80" r="13" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="58" cy="82" r="6" fill="${L}"/><circle cx="84" cy="82" r="6" fill="${L}"/>
  <path d="M48 64 L70 70 M98 64 L76 70" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
  <path d="M62 104 Q72 98 82 104" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const mosqDizzy = `<g stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round">
  <path d="M60 80 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -4 -6"/><path d="M86 80 m-8 0 a8 8 0 1 1 8 8 a5 5 0 1 1 -4 -6"/>
  <path d="M60 104 Q66 98 72 104 Q78 110 84 104"/></g>`;
const WING = svg(90, 70, `<ellipse cx="45" cy="35" rx="40" ry="26" fill="#D8F1FF" fill-opacity="0.85" stroke="${L}" stroke-width="4"/><path d="M20 30 Q40 22 62 28" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`);

function butterfly(face){
  return `
  <defs><radialGradient id="bw" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF8FB1"/></radialGradient></defs>
  <ellipse cx="50" cy="54" rx="40" ry="34" fill="url(#bw)" stroke="${L}" stroke-width="5"/>
  <ellipse cx="130" cy="54" rx="40" ry="34" fill="url(#bw)" stroke="${L}" stroke-width="5"/>
  <ellipse cx="58" cy="112" rx="30" ry="24" fill="url(#bw)" stroke="${L}" stroke-width="5"/>
  <ellipse cx="122" cy="112" rx="30" ry="24" fill="url(#bw)" stroke="${L}" stroke-width="5"/>
  <circle cx="46" cy="52" r="10" fill="#fff" opacity="0.8"/><circle cx="134" cy="52" r="10" fill="#fff" opacity="0.8"/>
  <rect x="78" y="40" width="24" height="100" rx="12" fill="#7A4FC0" stroke="${L}" stroke-width="5"/>
  <path d="M84 40 Q76 14 64 12 M96 40 Q104 14 116 12" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>
  <circle cx="64" cy="12" r="5" fill="${L}"/><circle cx="116" cy="12" r="5" fill="${L}"/>
  ${face}`;
}
const bflyFace = `<circle cx="85" cy="62" r="4" fill="#fff"/><circle cx="95" cy="62" r="4" fill="#fff"/><path d="M84 74 Q90 80 96 74" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
const bflySad = `<circle cx="85" cy="62" r="4" fill="#fff"/><circle cx="95" cy="62" r="4" fill="#fff"/><path d="M84 78 Q90 72 96 78" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;

// ---------- Benda ----------
const BALL = svg(120, 120, `
  <defs><radialGradient id="bl" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFD08A"/><stop offset="0.5" stop-color="#FF8A1F"/><stop offset="1" stop-color="#D95A06"/></radialGradient></defs>
  <circle cx="60" cy="60" r="52" fill="url(#bl)" stroke="${L}" stroke-width="6"/>
  <path d="M60 32 l8 16 17 2 -13 11 4 17 -16 -9 -16 9 4 -17 -13 -11 17 -2 z" fill="#FFD23F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="40" cy="34" rx="12" ry="7" fill="#fff" opacity="0.6" transform="rotate(-30 40 34)"/>`);

function crate(c1, c2, mark){
  return svg(110, 110, `
  <defs><linearGradient id="cr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>
  <rect x="5" y="5" width="100" height="100" rx="20" fill="url(#cr)" stroke="${L}" stroke-width="6"/>
  <rect x="16" y="14" width="78" height="14" rx="7" fill="#fff" opacity="0.35"/>
  ${mark}`);
}
const MARK_STAR = `<path d="M55 34 l7 15 16 2 -12 11 4 16 -15 -8 -15 8 4 -16 -12 -11 16 -2 z" fill="#fff" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;
const MARK_DOT = `<circle cx="55" cy="58" r="20" fill="#fff" stroke="${L}" stroke-width="4"/>`;
const MARK_HEART = `<path d="M55 80 C20 58 34 30 55 46 C76 30 90 58 55 80 Z" fill="#fff" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;


// Mata kecil yang ditempel di kotak (mengikuti kotak saat jatuh), supaya kotak terasa seperti tokoh.
const crateEyes = inner => svg(64, 32, inner);
const CRATE_EYES = {
  crateEyes: crateEyes(`<circle cx="18" cy="16" r="11" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="46" cy="16" r="11" fill="#fff" stroke="${L}" stroke-width="4"/>
    <circle cx="20" cy="18" r="5.5" fill="${L}"/><circle cx="48" cy="18" r="5.5" fill="${L}"/><circle cx="22" cy="15" r="2" fill="#fff"/><circle cx="50" cy="15" r="2" fill="#fff"/>`),
  crateEyesBlink: crateEyes(`<path d="M8 16 Q18 22 28 16 M36 16 Q46 22 56 16" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  crateEyesWow: crateEyes(`<circle cx="18" cy="16" r="13" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="46" cy="16" r="13" fill="#fff" stroke="${L}" stroke-width="4"/>
    <circle cx="18" cy="16" r="4" fill="${L}"/><circle cx="46" cy="16" r="4" fill="${L}"/>`),
  crateEyesDizzy: crateEyes(`<g stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M18 16 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -5"/><path d="M46 16 m-7 0 a7 7 0 1 1 7 7 a4 4 0 1 1 -3 -5"/></g>`)
};

const SLING = svg(120, 220, `
  <defs><linearGradient id="wd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B8743A"/><stop offset="1" stop-color="#8A5022"/></linearGradient></defs>
  <path d="M48 216 L52 110 Q20 80 14 20 Q14 8 26 10 Q36 12 36 24 Q40 70 60 92 Q80 70 84 24 Q84 12 94 10 Q106 8 106 20 Q100 80 68 110 L72 216 Z" fill="url(#wd)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <rect x="10" y="26" width="30" height="16" rx="6" fill="#FF8A1F" stroke="${L}" stroke-width="4"/>
  <rect x="80" y="26" width="30" height="16" rx="6" fill="#FF8A1F" stroke="${L}" stroke-width="4"/>`);

const CLOUD = svg(220, 120, `
  <path d="M40 100 Q8 100 10 74 Q12 50 42 52 Q46 18 84 18 Q116 18 126 44 Q140 30 162 36 Q186 42 186 66 Q212 70 210 90 Q208 104 186 104 Z" fill="#fff" stroke="#BFE3FA" stroke-width="5"/>
  <ellipse cx="70" cy="44" rx="20" ry="8" fill="#fff" opacity="0.9"/>`);

const SUN = svg(200, 200, `
  <defs><radialGradient id="sn" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#FFF3A6"/><stop offset="1" stop-color="#FFC21F"/></radialGradient></defs>
  <g stroke="#FFC21F" stroke-width="12" stroke-linecap="round">
    <path d="M100 8 v22"/><path d="M100 170 v22"/><path d="M8 100 h22"/><path d="M170 100 h22"/>
    <path d="M35 35 l16 16"/><path d="M149 149 l16 16"/><path d="M35 165 l16 -16"/><path d="M149 51 l16 -16"/></g>
  <circle cx="100" cy="100" r="60" fill="url(#sn)" stroke="#F2A516" stroke-width="5"/>
  <circle cx="80" cy="92" r="7" fill="${L}"/><circle cx="120" cy="92" r="7" fill="${L}"/>
  <path d="M78 116 Q100 136 122 116" stroke="${L}" stroke-width="6" fill="none" stroke-linecap="round"/>
  <ellipse cx="66" cy="112" rx="9" ry="5" fill="#FF8FB1" opacity="0.7"/><ellipse cx="134" cy="112" rx="9" ry="5" fill="#FF8FB1" opacity="0.7"/>`);

const TREE = svg(160, 200, `
  <defs><radialGradient id="tg" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#9BE07F"/><stop offset="1" stop-color="#3E9A3F"/></radialGradient></defs>
  <rect x="68" y="110" width="26" height="84" rx="10" fill="#9A5B2A" stroke="${L}" stroke-width="5"/>
  <circle cx="80" cy="84" r="70" fill="url(#tg)" stroke="${L}" stroke-width="5"/>
  <circle cx="48" cy="70" r="13" fill="#FF8A1F" stroke="${L}" stroke-width="4"/><circle cx="104" cy="54" r="13" fill="#FF8A1F" stroke="${L}" stroke-width="4"/>
  <circle cx="110" cy="106" r="13" fill="#FF8A1F" stroke="${L}" stroke-width="4"/><circle cx="62" cy="116" r="13" fill="#FF8A1F" stroke="${L}" stroke-width="4"/>`);

const ORANGE = svg(60, 64, `<circle cx="30" cy="36" r="24" fill="#FF8A1F" stroke="${L}" stroke-width="5"/><ellipse cx="22" cy="28" rx="7" ry="4" fill="#fff" opacity="0.6"/>
  <path d="M30 14 Q38 4 48 8 Q42 18 30 14 Z" fill="#4FA84A" stroke="${L}" stroke-width="3"/>`);

function house(roof, wall, icon){
  return svg(240, 240, `
  <defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="#FFE2B8"/></linearGradient></defs>
  <rect x="30" y="100" width="180" height="130" rx="22" fill="url(#hw)" stroke="${L}" stroke-width="6"/>
  <path d="M14 112 Q120 -6 226 112 Z" fill="${roof}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M60 80 Q120 30 180 80" stroke="#fff" stroke-width="7" opacity="0.35" fill="none" stroke-linecap="round"/>
  <path d="M96 230 L96 180 Q120 156 144 180 L144 230 Z" fill="#9A5B2A" stroke="${L}" stroke-width="6"/>
  <circle cx="134" cy="200" r="4" fill="#FFD23F"/>
  <circle cx="120" cy="134" r="30" fill="#fff" stroke="${L}" stroke-width="5"/>
  ${icon}`);
}

const ICONS = {
  home: svg(100, 100, `<path d="M18 50 L50 20 L82 50 L82 84 L18 84 Z" fill="#fff" stroke="${L}" stroke-width="8" stroke-linejoin="round"/><rect x="40" y="58" width="20" height="26" rx="4" fill="#FF8A1F" stroke="${L}" stroke-width="6"/>`),
  replay: svg(100, 100, `<path d="M74 34 A30 30 0 1 0 80 62" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/><path d="M62 18 L84 34 L60 44 Z" fill="${L}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`),
  play: svg(100, 100, `<path d="M34 20 L84 50 L34 80 Z" fill="#fff" stroke="${L}" stroke-width="8" stroke-linejoin="round"/>`),
  gear: svg(100, 100, `<g fill="#fff" stroke="${L}" stroke-width="6" stroke-linejoin="round"><path d="M44 10h12l3 12 10 4 10-7 9 9-7 10 4 10 12 3v12l-12 3-4 10 7 10-9 9-10-7-10 4-3 12H44l-3-12-10-4-10 7-9-9 7-10-4-10-12-3V44l12-3 4-10-7-10 9-9 10 7 10-4z"/></g><circle cx="50" cy="50" r="14" fill="#FF8A1F" stroke="${L}" stroke-width="6"/>`),
  star: svg(100, 100, `<path d="M50 6 l13 27 30 4 -22 21 6 30 -27 -15 -27 15 6 -30 -22 -21 30 -4 z" fill="#FFD23F" stroke="${L}" stroke-width="6" stroke-linejoin="round"/><ellipse cx="40" cy="34" rx="8" ry="5" fill="#fff" opacity="0.7"/>`),
  check: svg(100, 100, `<path d="M20 52 L42 74 L82 28" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`),
  zzz: svg(100, 100, `<text x="20" y="70" font-family="Arial Rounded MT Bold, Arial, sans-serif" font-weight="900" font-size="56" fill="#fff" stroke="${L}" stroke-width="4">z</text><text x="56" y="44" font-family="Arial, sans-serif" font-weight="900" font-size="36" fill="#fff" stroke="${L}" stroke-width="3">z</text>`),
  crane: svg(160, 160, `<rect x="20" y="120" width="120" height="30" rx="10" fill="#FFD23F" stroke="${L}" stroke-width="5"/><path d="M40 120 L40 20 L130 20" fill="none" stroke="${L}" stroke-width="8"/><path d="M40 20 L40 120" stroke="#FF8A1F" stroke-width="4"/><path d="M118 20 L118 70" stroke="${L}" stroke-width="4"/><rect x="104" y="70" width="28" height="22" rx="5" fill="#2F7BEA" stroke="${L}" stroke-width="4"/>`)
};

const ART = {
  mars:        { w: 200, h: 250, svg: svg(200, 250, marsBody(marsIdleFace)) },
  marsHappy:   { w: 200, h: 250, svg: svg(200, 250, marsBody(marsHappyFace)) },
  marsWow:     { w: 200, h: 250, svg: svg(200, 250, marsBody(marsWowFace)) },
  marsSleepy:  { w: 200, h: 250, svg: svg(200, 250, marsBody(marsSleepyFace)) },
  kid:         { w: 160, h: 250, svg: svg(160, 250, kid(kidFace)) },
  mosquito:    { w: 170, h: 160, svg: svg(170, 160, mosquito(mosqEyes)) },
  mosquitoDizzy: { w: 170, h: 160, svg: svg(170, 160, mosquito(mosqDizzy)) },
  wing:        { w: 90,  h: 70,  svg: WING },
  butterfly:   { w: 180, h: 150, svg: svg(180, 150, butterfly(bflyFace)) },
  butterflySad:{ w: 180, h: 150, svg: svg(180, 150, butterfly(bflySad)) },
  ball:        { w: 120, h: 120, svg: BALL },
  crateBlue:   { w: 110, h: 110, svg: crate("#6FB1FF", "#2F7BEA", MARK_STAR) },
  crateGreen:  { w: 110, h: 110, svg: crate("#A6E38F", "#4FA84A", MARK_DOT) },
  cratePink:   { w: 110, h: 110, svg: crate("#FFB5CB", "#F0628F", MARK_HEART) },
  crateYellow: { w: 110, h: 110, svg: crate("#FFE58A", "#F2B516", MARK_STAR) },
  sling:       { w: 120, h: 220, svg: SLING },
  cloud:       { w: 220, h: 120, svg: CLOUD },
  sun:         { w: 200, h: 200, svg: SUN },
  tree:        { w: 160, h: 200, svg: TREE },
  orange:      { w: 60,  h: 64,  svg: ORANGE },
  houseNyamuk: { w: 240, h: 240, svg: house("#FF8A1F", "#FFF4E0", `<g transform="translate(84 104) scale(0.42)">${mosquito(mosqEyes)}</g>`) },
  houseBola:   { w: 240, h: 240, svg: house("#2F7BEA", "#FFF4E0", `<g transform="translate(96 110) scale(0.4)"><circle cx="60" cy="60" r="52" fill="#FF8A1F" stroke="${L}" stroke-width="10"/><path d="M60 32 l8 16 17 2 -13 11 4 17 -16 -9 -16 9 4 -17 -13 -11 17 -2 z" fill="#FFD23F" stroke="${L}" stroke-width="6"/></g>`) },
  iconHome:    { w: 100, h: 100, svg: ICONS.home },
  iconReplay:  { w: 100, h: 100, svg: ICONS.replay },
  iconPlay:    { w: 100, h: 100, svg: ICONS.play },
  iconGear:    { w: 100, h: 100, svg: ICONS.gear },
  iconStar:    { w: 100, h: 100, svg: ICONS.star },
  iconCheck:   { w: 100, h: 100, svg: ICONS.check },
  iconZzz:     { w: 100, h: 100, svg: ICONS.zzz },
  crane:       { w: 160, h: 160, svg: ICONS.crane },
  ...MARS_PARTS, ...KID_PARTS, ...CAPE_PARTS, ...ART2,
  ...Object.fromEntries(Object.entries(CRATE_EYES).map(([k, v]) => [k, { w: 64, h: 32, svg: v }]))
};

function svgUrl(key){
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ART[key].svg);
}

// Gambar SVG ke kanvas dengan resolusi tertentu, lalu daftarkan sebagai tekstur Phaser.
// Skala dipilih dari ukuran layar supaya tetap tajam di HP beresolusi tinggi tanpa memboroskan memori.
// Satu gambar SVG digambar ke kanvas dengan skala tertentu lalu didaftarkan sebagai tekstur.
function drawOne(textures, key, scale){
  return new Promise(resolve => {
    if (textures.exists(key) || !ART[key]) return resolve();
    const a = ART[key], img = new Image();
    img.onload = () => {
      if (!textures.exists(key)){
        const c = document.createElement("canvas");
        c.width = Math.ceil(a.w * scale); c.height = Math.ceil(a.h * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        textures.addCanvas(key, c);
      }
      resolve();
    };
    img.onerror = () => { console.warn("gambar gagal dimuat:", key); resolve(); };
    img.src = svgUrl(key);
  });
}

// keys kosong: semua gambar sekaligus (dipakai mode uji).
function loadArt(scene, scale, keys = Object.keys(ART)){
  return Promise.all(keys.map(key => drawOne(scene.textures, key, scale)));
}

// Sisa gambar dimuat pelan-pelan di belakang layar (beberapa per bingkai), supaya layar judul langsung tampil
// dan animasinya tidak tersendat. Pindah layar (goTo) menunggu sampai semuanya siap.
let ready = Promise.resolve();
const artReady = () => ready;
function loadArtLater(game, scale, keys, perStep = 3){
  const todo = keys.filter(k => !game.textures.exists(k));
  ready = new Promise(resolve => {
    const step = () => {
      if (!todo.length) return resolve();
      Promise.all(todo.splice(0, perStep).map(k => drawOne(game.textures, k, scale))).then(() => requestAnimationFrame(step));
    };
    requestAnimationFrame(step);
  });
  return ready;
}

Object.defineProperties(__exp, { PALETTE: { get: () => PALETTE, enumerable: true }, CAPE_COLORS: { get: () => CAPE_COLORS, enumerable: true }, ART: { get: () => ART, enumerable: true }, svgUrl: { get: () => svgUrl, enumerable: true }, loadArt: { get: () => loadArt, enumerable: true }, artReady: { get: () => artReady, enumerable: true }, loadArtLater: { get: () => loadArtLater, enumerable: true } });
},
"src/core/art2.js": function(__exp, __req){
// Gambar untuk enam misi baru (balon, bebek, buah, kereta, awan petir, kucing pelanggan, rumah misi).
// Semua digambar sendiri dalam SVG (tidak memakai aset berhak cipta orang lain).
const L = "#2B2350";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
// Menempelkan gambar lain (dengan viewBox sendiri) di dalam gambar ini.
const nest = (x, y, w, h, vw, vh, body) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`;

// ---------- Warna yang dipakai untuk mengajar nama warna ----------
const COLORS = [
  { key: "oranye", id: "oranye", en: "orange", fill: "#FF8A1F", dark: "#D95A06" },
  { key: "biru", id: "biru", en: "blue", fill: "#3D8BFF", dark: "#1F5FC4" },
  { key: "hijau", id: "hijau", en: "green", fill: "#6CCB5F", dark: "#3E9A3F" },
  { key: "merah", id: "merah", en: "red", fill: "#FF5A5A", dark: "#C93636" },
  { key: "kuning", id: "kuning", en: "yellow", fill: "#FFD23F", dark: "#E0A800" },
  { key: "ungu", id: "ungu", en: "purple", fill: "#A879F0", dark: "#7445C2" }
];

// ---------- Balon ----------
const BALLOON_SHAPE = `M50 6 C80 6 94 32 92 56 C90 86 68 106 50 108 C32 106 10 86 8 56 C6 32 20 6 50 6 Z`;
function balloon(c, face){
  return svg(100, 122, `
  <defs><radialGradient id="bg" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="0.35" stop-color="${c.fill}"/><stop offset="1" stop-color="${c.dark}"/></radialGradient></defs>
  <path d="${BALLOON_SHAPE}" fill="url(#bg)" stroke="${L}" stroke-width="5"/>
  <path d="M43 107 L57 107 L53 118 L47 118 Z" fill="${c.dark}" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>
  <ellipse cx="31" cy="32" rx="8" ry="14" fill="#fff" opacity="0.6" transform="rotate(-22 31 32)"/>
  ${face ? `<circle cx="37" cy="54" r="7" fill="${L}"/><circle cx="63" cy="54" r="7" fill="${L}"/><circle cx="39" cy="51" r="2.5" fill="#fff"/><circle cx="65" cy="51" r="2.5" fill="#fff"/>
  <path d="M40 70 Q50 80 60 70" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="27" cy="66" rx="6" ry="3.5" fill="#FF8FB1" opacity="0.7"/><ellipse cx="73" cy="66" rx="6" ry="3.5" fill="#FF8FB1" opacity="0.7"/>` : ""}`);
}

// ---------- Bebek ----------
function duck(eye, extra = ""){
  return svg(160, 130, `
  <defs><radialGradient id="dk" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFF3A0"/><stop offset="0.6" stop-color="#FFD84A"/><stop offset="1" stop-color="#F2B516"/></radialGradient></defs>
  <path d="M14 70 Q8 40 30 52 Q40 60 52 62 L120 62 Q150 64 148 92 Q144 124 92 126 Q36 128 20 100 Q12 86 14 70 Z" fill="url(#dk)" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M56 84 Q80 70 102 84 Q86 104 60 96 Z" fill="#F2B516" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="112" cy="40" r="30" fill="url(#dk)" stroke="${L}" stroke-width="5"/>
  <path d="M136 42 Q160 40 158 50 Q156 60 134 56 Z" fill="#FF8A1F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="104" cy="52" rx="7" ry="4" fill="#FF8FB1" opacity="0.75"/>
  <ellipse cx="98" cy="26" rx="8" ry="4" fill="#fff" opacity="0.6"/>
  ${eye}${extra}`);
}
const DUCK_EYE = `<circle cx="120" cy="34" r="6.5" fill="${L}"/><circle cx="122" cy="31" r="2.2" fill="#fff"/>`;
const DUCK_HAPPY = `<path d="M113 36 Q120 27 127 36" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
const DUCK_WOW = `<circle cx="120" cy="34" r="9" fill="#fff" stroke="${L}" stroke-width="3.5"/><circle cx="121" cy="34" r="4" fill="${L}"/>`;

// ---------- Buah (dengan wajah kecil) ----------
const fruitFace = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-9" cy="0" r="4" fill="${L}"/><circle cx="9" cy="0" r="4" fill="${L}"/><circle cx="-8" cy="-1.5" r="1.4" fill="#fff"/><circle cx="10" cy="-1.5" r="1.4" fill="#fff"/>
  <path d="M-6 8 Q0 13 6 8" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
const FRUIT = {
  jeruk: svg(90, 90, `<defs><radialGradient id="f" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FFC06A"/><stop offset="1" stop-color="#F07A10"/></radialGradient></defs>
    <circle cx="45" cy="50" r="34" fill="url(#f)" stroke="${L}" stroke-width="5"/>
    <path d="M45 18 Q54 4 68 8 Q62 22 45 18 Z" fill="#4FA84A" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="32" cy="36" rx="8" ry="5" fill="#fff" opacity="0.6"/>${fruitFace(45, 52)}`),
  apel: svg(90, 90, `<defs><radialGradient id="f" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#FF9A9A"/><stop offset="1" stop-color="#D93636"/></radialGradient></defs>
    <path d="M45 26 C30 14 8 22 10 48 C12 72 30 86 45 80 C60 86 78 72 80 48 C82 22 60 14 45 26 Z" fill="url(#f)" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M45 26 Q44 14 48 8" stroke="#8A5022" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M48 16 Q60 4 72 10 Q62 22 48 16 Z" fill="#4FA84A" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>
    <ellipse cx="26" cy="38" rx="6" ry="9" fill="#fff" opacity="0.55" transform="rotate(-20 26 38)"/>${fruitFace(45, 52)}`),
  pisang: svg(90, 90, `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF08A"/><stop offset="1" stop-color="#F2C21F"/></linearGradient></defs>
    <path d="M14 30 Q20 72 58 78 Q80 80 84 66 Q60 70 44 56 Q30 44 26 22 Q20 14 14 30 Z" fill="url(#f)" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M20 22 L22 12 L28 14 L26 24 Z" fill="#8A5022" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M28 40 Q38 58 58 66" stroke="#fff" stroke-width="4" opacity="0.6" fill="none" stroke-linecap="round"/>${fruitFace(46, 62, 0.85)}`),
  anggur: svg(90, 90, `<defs><radialGradient id="f" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#D2B3FF"/><stop offset="1" stop-color="#7445C2"/></radialGradient></defs>
    <path d="M44 16 Q46 6 54 4" stroke="#8A5022" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M48 12 Q62 2 72 10 Q62 20 48 12 Z" fill="#4FA84A" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>
    <g fill="url(#f)" stroke="${L}" stroke-width="4"><circle cx="30" cy="30" r="13"/><circle cx="58" cy="30" r="13"/><circle cx="44" cy="28" r="13"/>
    <circle cx="24" cy="52" r="13"/><circle cx="66" cy="52" r="13"/><circle cx="34" cy="70" r="13"/><circle cx="56" cy="70" r="13"/><circle cx="45" cy="52" r="15"/></g>
    ${fruitFace(45, 52, 0.8)}`),
  pir: svg(90, 90, `<defs><radialGradient id="f" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="#D4F59A"/><stop offset="1" stop-color="#5EB84A"/></radialGradient></defs>
    <path d="M45 12 C34 12 32 30 30 38 C14 46 12 64 20 76 C28 88 62 88 70 76 C78 64 76 46 60 38 C58 30 56 12 45 12 Z" fill="url(#f)" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M45 14 Q44 6 50 2" stroke="#8A5022" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="32" cy="52" rx="5" ry="9" fill="#fff" opacity="0.55" transform="rotate(-15 32 52)"/>${fruitFace(45, 60)}`)
};
// Warna buah untuk Kereta Buah (memilah warna).
const FRUITS = [
  { key: "jeruk", color: "oranye", name: "jeruk", en: "orange" },
  { key: "apel", color: "merah", name: "apel", en: "apple" },
  { key: "pisang", color: "kuning", name: "pisang", en: "banana" },
  { key: "anggur", color: "ungu", name: "anggur", en: "grapes" },
  { key: "pir", color: "hijau", name: "pir", en: "pear" }
];

// ---------- Kereta ----------
const ENGINE = svg(200, 150, `
  <defs><linearGradient id="en" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB347"/><stop offset="1" stop-color="#E0610A"/></linearGradient></defs>
  <rect x="104" y="18" width="80" height="86" rx="12" fill="url(#en)" stroke="${L}" stroke-width="6"/>
  <rect x="98" y="10" width="92" height="18" rx="8" fill="#2F7BEA" stroke="${L}" stroke-width="5"/>
  <rect x="118" y="36" width="52" height="34" rx="8" fill="#BFE9FF" stroke="${L}" stroke-width="5"/>
  <rect x="14" y="56" width="110" height="56" rx="20" fill="url(#en)" stroke="${L}" stroke-width="6"/>
  <rect x="34" y="22" width="24" height="38" rx="6" fill="#737C92" stroke="${L}" stroke-width="5"/>
  <rect x="28" y="14" width="36" height="14" rx="6" fill="#2B2350"/>
  <circle cx="24" cy="84" r="22" fill="#FFF4E0" stroke="${L}" stroke-width="5"/>
  <circle cx="17" cy="80" r="4" fill="${L}"/><circle cx="31" cy="80" r="4" fill="${L}"/>
  <path d="M16 92 Q24 99 32 92" stroke="${L}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="11" cy="90" rx="4" ry="2.5" fill="#FF8FB1"/><ellipse cx="37" cy="90" rx="4" ry="2.5" fill="#FF8FB1"/>
  <rect x="4" y="112" width="190" height="12" rx="6" fill="#2B2350"/>
  <path d="M70 66 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1 z" fill="#FFD23F" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`);

// ---------- Awan petir (cemberut, tapi tidak seram) ----------
const STORM = svg(220, 130, `
  <path d="M40 104 Q8 104 10 78 Q12 54 42 56 Q46 22 84 22 Q116 22 126 48 Q140 34 162 40 Q186 46 186 70 Q212 74 210 94 Q208 108 186 108 Z" fill="#9AA3B5" stroke="${L}" stroke-width="5"/>
  <ellipse cx="74" cy="46" rx="20" ry="7" fill="#fff" opacity="0.35"/>
  <path d="M78 74 L92 80 M142 74 L128 80" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
  <circle cx="88" cy="86" r="5" fill="${L}"/><circle cx="132" cy="86" r="5" fill="${L}"/>
  <path d="M98 100 Q110 94 122 100" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`);
const ZAP = svg(60, 90, `<path d="M34 4 L8 50 L28 50 L20 86 L52 34 L32 34 L42 4 Z" fill="#FFD23F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`);
const STORM_DIZZY = svg(220, 130, `
  <path d="M40 104 Q8 104 10 78 Q12 54 42 56 Q46 22 84 22 Q116 22 126 48 Q140 34 162 40 Q186 46 186 70 Q212 74 210 94 Q208 108 186 108 Z" fill="#C9CFDA" stroke="${L}" stroke-width="5"/>
  <circle cx="88" cy="84" r="6" fill="${L}"/><circle cx="132" cy="84" r="6" fill="${L}"/>
  <ellipse cx="110" cy="100" rx="7" ry="6" fill="${L}"/>`);

// ---------- Kucing pelanggan Dapur Pahlawan ----------
function cat(fur, inner, face, mark = ""){
  return svg(180, 170, `
  <path d="M34 70 L24 12 Q26 4 34 8 L78 40 Z" fill="${fur}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M146 70 L156 12 Q154 4 146 8 L102 40 Z" fill="${fur}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M38 50 L34 24 L60 42 Z" fill="#FF9DBA"/><path d="M142 50 L146 24 L120 42 Z" fill="#FF9DBA"/>
  <path d="M30 170 Q34 128 90 126 Q146 128 150 170 Z" fill="${fur}" stroke="${L}" stroke-width="6"/>
  <ellipse cx="90" cy="84" rx="70" ry="58" fill="${fur}" stroke="${L}" stroke-width="6"/>
  ${mark}
  <ellipse cx="90" cy="104" rx="30" ry="20" fill="${inner}"/>
  <path d="M82 96 h16 l-8 9 z" fill="#FF7AA0" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
  <g stroke="${L}" stroke-width="3.5" stroke-linecap="round" opacity="0.7"><path d="M40 98 L14 92"/><path d="M40 106 L14 110"/><path d="M140 98 L166 92"/><path d="M140 106 L166 110"/></g>
  ${face}`);
}
const CAT_IDLE = `<circle cx="64" cy="78" r="12" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="116" cy="78" r="12" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="66" cy="80" r="6.5" fill="${L}"/><circle cx="118" cy="80" r="6.5" fill="${L}"/><circle cx="68" cy="77" r="2.4" fill="#fff"/><circle cx="120" cy="77" r="2.4" fill="#fff"/>
  <path d="M80 112 Q90 120 100 112" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const CAT_HAPPY = `<path d="M52 82 Q64 68 76 82 M104 82 Q116 68 128 82" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M76 110 Q90 128 104 110 Z" fill="#FF7AA0" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="48" cy="100" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/><ellipse cx="132" cy="100" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/>`;
const CATS = {
  catOrange: ["#FFB347", "#FFE2B8", `<path d="M70 32 Q90 22 110 32 M76 44 Q90 36 104 44" stroke="#E0610A" stroke-width="6" fill="none" stroke-linecap="round"/>`],
  catWhite: ["#FFFFFF", "#FFE9F0", `<ellipse cx="124" cy="56" rx="22" ry="18" fill="#2B2350" opacity="0.85"/>`],
  catBlack: ["#4A4466", "#C9CFDA", ""]
};

// ---------- Ikon rumah misi ----------
function house(roof, wall, icon){
  return svg(240, 240, `
  <defs><linearGradient id="hw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${wall}"/><stop offset="1" stop-color="#FFE2B8"/></linearGradient></defs>
  <rect x="30" y="100" width="180" height="130" rx="22" fill="url(#hw)" stroke="${L}" stroke-width="6"/>
  <path d="M14 112 Q120 -6 226 112 Z" fill="${roof}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M60 80 Q120 30 180 80" stroke="#fff" stroke-width="7" opacity="0.35" fill="none" stroke-linecap="round"/>
  <path d="M96 230 L96 180 Q120 156 144 180 L144 230 Z" fill="#9A5B2A" stroke="${L}" stroke-width="6"/>
  <circle cx="134" cy="200" r="4" fill="#FFD23F"/>
  <circle cx="120" cy="134" r="34" fill="#fff" stroke="${L}" stroke-width="5"/>
  ${icon}`);
}
const inner = s => s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const ICON_BALON = nest(94, 100, 52, 64, 100, 122, inner(balloon(COLORS[3], true)));
const ICON_BEBEK = nest(84, 110, 72, 58, 160, 130, inner(duck(DUCK_EYE)));
const ICON_KERETA = nest(86, 110, 70, 52, 200, 150, inner(ENGINE));
const ICON_TERBANG = `<g transform="translate(120 136)"><path d="M-30 6 Q-34 -10 -18 -12 Q-14 -26 0 -24 Q12 -30 20 -18 Q34 -18 32 -2 Q36 10 22 12 L-22 12 Q-32 12 -30 6 Z" fill="#fff" stroke="${L}" stroke-width="4"/></g>
  ${nest(104, 100, 32, 32, 90, 90, inner(FRUIT.jeruk))}
  <path d="M90 110 h-10 M92 122 h-14 M90 134 h-10" stroke="${L}" stroke-width="4" stroke-linecap="round"/>`;
const ICON_DAPUR = `<g transform="translate(120 134)"><path d="M-26 -4 Q-34 -26 -14 -24 Q-10 -40 6 -34 Q20 -42 26 -26 Q38 -22 26 -4 Z" fill="#fff" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <rect x="-24" y="-6" width="48" height="12" rx="4" fill="#fff" stroke="${L}" stroke-width="4"/>
  <path d="M-30 14 Q0 32 30 14 Z" fill="#FF8A1F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></g>`;
const ICON_JEJAK = `<g fill="#FF8A1F" stroke="${L}" stroke-width="2.5"><circle cx="96" cy="152" r="5"/><circle cx="108" cy="140" r="5"/><circle cx="120" cy="132" r="5"/><circle cx="132" cy="126" r="5"/></g>
  <path d="M144 106 l5 10 11 1 -8 7 3 11 -11 -6 -11 6 3 -11 -8 -7 11 -1 z" fill="#FFD23F" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`;

// Gambar teks besar dengan bentuk (untuk Kereta Buah tingkat bentuk).
const SHAPES = ["lingkaran", "bintang", "hati", "kotak"];
const SHAPES_EN = { lingkaran: "circle", bintang: "star", hati: "heart", kotak: "square" };
const shapePath = (k, c) => ({
  lingkaran: `<circle cx="45" cy="45" r="34" fill="${c}" stroke="${L}" stroke-width="5"/>`,
  bintang: `<path d="M45 6 l11 23 25 3 -18 17 5 25 -23 -12 -23 12 5 -25 -18 -17 25 -3 z" fill="${c}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`,
  hati: `<path d="M45 80 C4 54 18 14 45 32 C72 14 86 54 45 80 Z" fill="${c}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`,
  kotak: `<rect x="12" y="12" width="66" height="66" rx="12" fill="${c}" stroke="${L}" stroke-width="5"/>`
})[k];

const ART2 = {};
for (const c of COLORS){
  ART2["balloon_" + c.key] = { w: 100, h: 122, svg: balloon(c, true) };
  ART2["balloonN_" + c.key] = { w: 100, h: 122, svg: balloon(c, false) };
}
ART2.duck = { w: 160, h: 130, svg: duck(DUCK_EYE) };
ART2.duckHappy = { w: 160, h: 130, svg: duck(DUCK_HAPPY) };
ART2.duckWow = { w: 160, h: 130, svg: duck(DUCK_WOW) };
for (const k of Object.keys(FRUIT)) ART2["fruit_" + k] = { w: 90, h: 90, svg: FRUIT[k] };
// Bentuk berwarna oranye (barang di meja) dan abu-abu (tanda di gerbong). Tidak memakai tint, supaya warnanya sama di semua HP.
for (const k of SHAPES){
  ART2["shape_" + k] = { w: 90, h: 90, svg: svg(90, 90, shapePath(k, "#FF8A1F") + `<ellipse cx="32" cy="30" rx="8" ry="5" fill="#fff" opacity="0.6"/>`) };
  ART2["shapeG_" + k] = { w: 90, h: 90, svg: svg(90, 90, shapePath(k, "#C9CFDC")) };
}
// Bentuk warna lain, untuk stiker album.
for (const k of SHAPES) for (const c of COLORS.slice(1))
  ART2["shapeC_" + k + "_" + c.key] = { w: 90, h: 90, svg: svg(90, 90, shapePath(k, c.fill) + `<ellipse cx="32" cy="30" rx="8" ry="5" fill="#fff" opacity="0.6"/>`) };
ART2.engine = { w: 200, h: 150, svg: ENGINE };
ART2.storm = { w: 220, h: 130, svg: STORM };
ART2.stormDizzy = { w: 220, h: 130, svg: STORM_DIZZY };
ART2.zap = { w: 60, h: 90, svg: ZAP };
for (const [k, [fur, inn, mark]] of Object.entries(CATS)){
  ART2[k] = { w: 180, h: 170, svg: cat(fur, inn, CAT_IDLE, mark) };
  ART2[k + "Happy"] = { w: 180, h: 170, svg: cat(fur, inn, CAT_HAPPY, mark) };
}
ART2.houseBalon = { w: 240, h: 240, svg: house("#FF8FB1", "#FFF4E0", ICON_BALON) };
ART2.houseBebek = { w: 240, h: 240, svg: house("#38C1C9", "#FFF4E0", ICON_BEBEK) };
ART2.houseKereta = { w: 240, h: 240, svg: house("#6CCB5F", "#FFF4E0", ICON_KERETA) };
ART2.houseTerbang = { w: 240, h: 240, svg: house("#8ED8FF", "#FFF4E0", ICON_TERBANG) };
ART2.houseDapur = { w: 240, h: 240, svg: house("#FF5A5A", "#FFF4E0", ICON_DAPUR) };
ART2.houseJejak = { w: 240, h: 240, svg: house("#A879F0", "#FFF4E0", ICON_JEJAK) };

Object.defineProperties(__exp, { COLORS: { get: () => COLORS, enumerable: true }, FRUITS: { get: () => FRUITS, enumerable: true }, SHAPES: { get: () => SHAPES, enumerable: true }, SHAPES_EN: { get: () => SHAPES_EN, enumerable: true }, ART2: { get: () => ART2, enumerable: true } });
},
"src/core/party.js": function(__exp, __req){
// Pesta di layar utama: bendera segitiga yang berkibar, hujan kertas warna, kembang api di langit,
// terompet kertas (party popper) dari pojok, sinar matahari berputar, dan tokoh yang berjoget.
// Semua partikel digerakkan satu pengatur (bukan ratusan tween) dan jumlahnya dibatasi supaya ringan di HP.
const { unit, COLOR, burst } = __req("src/core/ui.js");
const { sfx } = __req("src/core/audio.js");
const { dust, impact } = __req("src/core/anim.js");

const PARTY = [0xFF8A1F, 0xFFD23F, 0xFF8FB1, 0x5BC0F8, 0x7ED957, 0xA879F0, 0xFF6B6B];
const rnd = (a, b) => a + Math.random() * (b - a);
const pickCol = () => PARTY[(Math.random() * PARTY.length) | 0];

// Mode ringan: dinyalakan otomatis bila HP kesulitan (FPS rendah beberapa detik). Pesta tetap ada, partikelnya lebih sedikit.
let LITE = false;
const isLite = () => LITE;
function setLite(v){ LITE = !!v; window.__lite = LITE; }

// ---------- pengatur partikel: gravitasi, putaran, dan kibasan "kertas" ----------
function manager(scene){
  if (scene.__pm) return scene.__pm;
  const list = [];
  const pm = { list, cap: 120 };
  const tick = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000, H = scene.scale.height;
    for (let i = list.length - 1; i >= 0; i--){
      const p = list[i], o = p.o;
      p.t += dt;
      p.vy += p.g * dt; p.vx *= (1 - p.drag * dt); p.vy *= (1 - p.drag * dt * 0.6);
      o.x += (p.vx + Math.sin(p.t * p.ws + p.ph) * p.wob) * dt;
      o.y += p.vy * dt;
      o.angle += p.spin * dt;
      if (p.flutter) o.scaleX = p.sx * Math.cos(p.t * p.flutter + p.ph);
      if (p.fade && p.t > p.life - p.fade) o.alpha = Math.max(0, (p.life - p.t) / p.fade);
      if (p.t > p.life || o.y > H + 60){ o.destroy(); list.splice(i, 1); }
    }
  };
  scene.events.on("update", tick);
  scene.events.once("shutdown", () => { scene.events.off("update", tick); list.length = 0; scene.__pm = null; });
  scene.__pm = pm;
  return pm;
}
function add(scene, o, p){
  const pm = manager(scene);
  if (pm.list.length >= (LITE ? 45 : pm.cap)){ o.destroy(); return null; }
  pm.list.push(Object.assign({ o, t: 0, vx: 0, vy: 0, g: 0, drag: 0, spin: 0, flutter: 0, sx: o.scaleX, wob: 0, ws: 3, ph: Math.random() * 6, life: 6, fade: 0 }, p));
  return o;
}
function paper(scene, x, y, U, depth){
  const w = U * rnd(1.1, 1.8), h = U * rnd(1.8, 2.8);
  return Math.random() < 0.25
    ? scene.add.circle(x, y, U * rnd(0.6, 0.9), pickCol()).setDepth(depth)
    : scene.add.rectangle(x, y, w, h, pickCol()).setAngle(Math.random() * 360).setDepth(depth);
}

// Hujan kertas warna yang lembut dan terus-menerus (berhenti sendiri saat layar ditutup).
function confettiRain(scene, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 6;
  return scene.time.addEvent({ delay: opts.every || 200, loop: true, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    const pm = manager(scene);
    if (pm.list.length > (opts.max || 40) * (LITE ? 0.4 : 1) || (LITE && Math.random() < 0.5)) return;
    const W = scene.scale.width;
    const o = paper(scene, Math.random() * W, -U * 4, U, depth);
    add(scene, o, { vy: U * rnd(7, 12), g: 0, spin: rnd(-120, 120), flutter: rnd(4, 8), wob: U * rnd(3, 8), ws: rnd(1.5, 3), life: 30 });
  }});
}

// Terompet kertas dari pojok: kerucut kecil menyentak, lalu kertas warna dan pita menyembur.
function popper(scene, x, y, dir, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 60, n = opts.n || 26, sp = opts.speed || 1;
  const cone = scene.add.triangle(x, y, 0, 0, U * 7, -U * 2.2, U * 7, U * 2.2, opts.color || COLOR.oranye)
    .setStrokeStyle(U * 0.5, COLOR.garis).setOrigin(0, 0.5).setDepth(depth).setAngle(dir).setScale(0.2);
  scene.tweens.chain({ targets: cone, tweens: [
    { scale: 1.15, duration: 140, ease: "Back.easeOut" },
    { scale: 1, duration: 200 },
    { alpha: 0, duration: 400, delay: 700, onComplete: () => cone.destroy() }
  ]});
  sfx.pop(); if (!opts.quiet) sfx.boing();
  const a0 = Phaser.Math.DegToRad(dir), mx = x + Math.cos(a0) * U * 7, my = y + Math.sin(a0) * U * 7;
  for (let i = 0; i < n; i++){
    const a = a0 + rnd(-0.38, 0.38), v = U * rnd(55, 95) * sp;
    const o = i % 7 === 0
      ? scene.add.star(mx, my, 5, U * 0.8, U * 1.8, pickCol()).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(depth)
      : paper(scene, mx, my, U, depth);
    add(scene, o, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 70, drag: 1.6, spin: rnd(-400, 400), flutter: o.type === "Star" ? 0 : rnd(5, 10),
      wob: U * rnd(2, 5), ws: rnd(2, 4), life: rnd(2.6, 3.6), fade: 0.6 });
  }
  // dua pita keriting
  for (let k = 0; k < 2; k++){
    const g = scene.add.graphics().setDepth(depth).setPosition(mx, my);
    const col = pickCol(), len = U * rnd(10, 14);
    g.lineStyle(U * 0.6, col, 1); g.beginPath(); g.moveTo(0, 0);
    for (let i = 1; i <= 12; i++) g.lineTo(i / 12 * len, Math.sin(i * 1.3) * U * 1.2);
    g.strokePath();
    const a = a0 + rnd(-0.3, 0.3), v = U * rnd(45, 70) * sp;
    g.setAngle(Phaser.Math.RadToDeg(a));
    add(scene, g, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 55, drag: 1.8, spin: rnd(-150, 150), life: 3, fade: 0.7 });
  }
}

// Kembang api di langit: roket kecil naik meninggalkan jejak, lalu mekar jadi bunga warna-warni.
function rocket(scene, x, peakY, opts = {}){
  const { U, H } = unit(scene);
  const depth = opts.depth ?? 4, col = opts.color || pickCol();
  const r = scene.add.circle(x, H * 0.75, U * 0.9, 0xffffff).setDepth(depth);
  const dur = opts.dur || 750;
  const trail = scene.time.addEvent({ delay: 45, loop: true, callback: () => {
    const s = scene.add.circle(r.x + rnd(-U * 0.4, U * 0.4), r.y + U, U * 0.55, col).setDepth(depth);
    scene.tweens.add({ targets: s, alpha: 0, scale: 0.2, y: s.y + U * 3, duration: 380, onComplete: () => s.destroy() });
  }});
  scene.tweens.add({ targets: r, y: peakY, x: x + rnd(-U * 3, U * 3), duration: dur, ease: "Quad.easeOut", onComplete: () => {
    trail.remove(); r.destroy();
    bloom(scene, r.x, r.y, col, opts);
  }});
}
function bloom(scene, x, y, col, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 4, n = opts.n || 18, big = opts.big ? 1.4 : 1;
  if (!opts.quiet) sfx.pop();
  const ring = scene.add.circle(x, y, U * 2, col, 0).setStrokeStyle(U * 0.7, col, 1).setDepth(depth);
  scene.tweens.add({ targets: ring, scale: 6 * big, alpha: 0, duration: 650, ease: "Cubic.easeOut", onComplete: () => ring.destroy() });
  const flash = scene.add.circle(x, y, U * 3 * big, 0xffffff, 0.9).setDepth(depth);
  scene.tweens.add({ targets: flash, scale: 2, alpha: 0, duration: 260, onComplete: () => flash.destroy() });
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, v = U * rnd(26, 34) * big;
    const c2 = i % 3 === 0 ? 0xffffff : col;
    const o = i % 2 ? scene.add.star(x, y, 4, U * 0.5, U * 1.3, c2).setDepth(depth) : scene.add.circle(x, y, U * 0.75, c2).setDepth(depth);
    add(scene, o, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: U * 18, drag: 1.8, spin: 200, life: rnd(1.2, 1.6), fade: 0.7 });
  }
}
// Kembang api berulang di bagian langit.
function skyShow(scene, opts = {}){
  const { W, H } = unit(scene);
  const top = opts.top ?? H * 0.08, bottom = opts.bottom ?? H * 0.28;
  return scene.time.addEvent({ delay: opts.every || 3600, loop: true, startAt: opts.startAt || 0, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    if (scene.quietParty || (LITE && Math.random() < 0.5)) return;
    rocket(scene, W * rnd(0.15, 0.85), rnd(top, bottom), { depth: opts.depth, quiet: opts.quiet });
  }});
}

// Bendera segitiga warna-warni pada tali melengkung. Setiap bendera berkibar dengan irama bergelombang.
// Disentuh: bendera berputar satu per satu seperti ombak sambil berbunyi naik.
function bunting(scene, x0, x1, y, opts = {}){
  const { U } = unit(scene);
  const depth = opts.depth ?? 8, sag = opts.sag ?? U * 6, gap = opts.gap || U * 7.5;
  const n = Math.max(3, Math.round((x1 - x0) / gap));
  const line = scene.add.graphics().setDepth(depth);
  const at = t => ({ x: x0 + (x1 - x0) * t, y: y + Math.sin(t * Math.PI) * sag });
  line.lineStyle(U * 0.45, COLOR.garis, 1); line.beginPath();
  for (let i = 0; i <= 24; i++){ const p = at(i / 24); i ? line.lineTo(p.x, p.y) : line.moveTo(p.x, p.y); }
  line.strokePath();
  const flags = [];
  const fw = U * 3.4, fh = U * 4.6;
  for (let i = 0; i < n; i++){
    const p = at((i + 0.5) / n);
    const f = scene.add.triangle(p.x, p.y, -fw, 0, fw, 0, 0, fh, PARTY[i % PARTY.length]).setOrigin(0.5, 0).setDepth(depth)
      .setStrokeStyle(U * 0.35, COLOR.garis);
    const dot = scene.add.circle(p.x, p.y + fh * 0.32, U * 0.55, 0xffffff, 0.85).setDepth(depth);
    f.dot = dot;
    scene.tweens.add({ targets: [f, dot], angle: { from: -9, to: 9 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 120 });
    flags.push(f);
  }
  const notes = [523, 587, 659, 784, 880, 1047];
  const zone = scene.add.zone((x0 + x1) / 2, y + sag / 2 + fh / 2, x1 - x0, sag + fh * 1.4).setDepth(depth).setInteractive();
  let busy = false;
  const wave = () => {
    if (busy) return; busy = true;
    flags.forEach((f, i) => scene.time.delayedCall(i * 55, () => {
      if (!f.active) return;
      sfx.count((i % 6) + 1);
      scene.tweens.add({ targets: f, scaleX: { from: 1, to: -1 }, duration: 160, yoyo: true, ease: "Sine.easeInOut",
        onComplete: () => { f.scaleX = 1; if (i === flags.length - 1) busy = false; } });
    }));
  };
  zone.on("pointerdown", wave);
  return { flags, wave, zone, notes };
}

// Sinar matahari berputar pelan di belakang sesuatu (tombol main, judul).
function sunburst(scene, x, y, r, opts = {}){
  const g = scene.add.graphics().setPosition(x, y).setDepth(opts.depth ?? 1);
  const n = opts.n || 14, col = opts.color ?? 0xffffff;
  g.fillStyle(col, opts.alpha ?? 0.35);
  for (let i = 0; i < n; i++){
    const a = i / n * Math.PI * 2, w = Math.PI / n * 0.6;
    g.fillTriangle(0, 0, Math.cos(a - w) * r, Math.sin(a - w) * r, Math.cos(a + w) * r, Math.sin(a + w) * r);
  }
  scene.tweens.add({ targets: g, angle: 360, duration: opts.dur || 24000, repeat: -1 });
  scene.tweens.add({ targets: g, scale: { from: 0.94, to: 1.06 }, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  return g;
}

// Bintang-bintang kecil yang berputar mengelilingi sebuah titik.
function orbit(scene, x, y, r, n = 5, opts = {}){
  const { U } = unit(scene);
  const holder = { a: 0 };
  const stars = [];
  for (let i = 0; i < n; i++) stars.push(scene.add.star(x, y, 5, U * 0.9, U * 2, PARTY[i % PARTY.length]).setStrokeStyle(U * 0.35, COLOR.garis).setDepth(opts.depth ?? 3));
  scene.tweens.add({ targets: holder, a: Math.PI * 2, duration: opts.dur || 5000, repeat: -1, onUpdate: () => {
    stars.forEach((s, i) => {
      const a = holder.a + i / n * Math.PI * 2;
      s.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85);
      s.angle = Phaser.Math.RadToDeg(holder.a) * 2;
      s.setScale(0.8 + 0.3 * Math.sin(a * 2));
    });
  }});
  return stars;
}

// Kerlip kecil di langit yang muncul dan hilang.
function twinkles(scene, area, opts = {}){
  const { U } = unit(scene);
  return scene.time.addEvent({ delay: opts.every || 350, loop: true, callback: () => {
    if (LITE) return; // mode hemat: tanpa partikel hiasan
    const s = scene.add.star(area.x + Math.random() * area.w, area.y + Math.random() * area.h, 4, U * 0.4, U * 1.4, 0xffffff).setDepth(opts.depth ?? 2).setScale(0).setAlpha(0.95);
    scene.tweens.add({ targets: s, scale: 1, angle: 90, duration: 380, yoyo: true, ease: "Sine.easeInOut", onComplete: () => s.destroy() });
  }});
}

// Tokoh terbang masuk dari langit seperti pahlawan super, lalu mendarat dengan debu dan bintang.
function flyIn(scene, c, fromX, fromY, opts = {}){
  const { U } = unit(scene);
  const x = c.x, y = c.y, dur = opts.dur || 900;
  c.setPosition(fromX, fromY);
  c.extra.lean = opts.lean ?? 24; c.wag = 3; c.setFace("happy"); c.jumping = true;
  scene.time.delayedCall(opts.delay || 0, () => {
    if (!c.active) return;
    sfx.whoosh();
    scene.tweens.add({ targets: c, x, duration: dur, ease: "Sine.easeOut" });
    scene.tweens.add({ targets: c, y, duration: dur, ease: "Back.easeIn", easeParams: [0.8] });
    scene.tweens.add({ targets: c.extra, lean: 0, duration: dur, ease: "Sine.easeInOut", onComplete: () => {
      const s = c.base;
      sfx.thud(); dust(scene, x, y, c.rigH, 10); impact(scene, x, y - c.rigH * 0.05, U);
      burst(scene, x, y - c.rigH * 0.5, U, COLOR.kuning, 8);
      scene.tweens.chain({ targets: c, tweens: [
        { scaleX: s * 1.22, scaleY: s * 0.78, duration: 90, ease: "Quad.easeOut" },
        { scaleX: s, scaleY: s, duration: 320, ease: "Back.easeOut", onComplete: () => { c.jumping = false; c.wag = 1.6; opts.done && opts.done(); } }
      ]});
    }});
  });
}

// Joget mengikuti irama lagu (100 ketukan per menit): lompat, goyang kiri, lompat, goyang kanan, kadang berputar.
function dance(scene, c, opts = {}){
  const beat = opts.beat || 600;
  let k = opts.offset || 0;
  return scene.time.addEvent({ delay: beat, loop: true, callback: () => {
    if (!c.active || c.jumping || scene.quietParty || (opts.when && !opts.when())) return;
    const step = k++ % 8;
    const s = c.base;
    if (step === 0 || step === 4) c.jump(c.rigH * 0.12, { quiet: true, up: 170, down: 150 });
    else if (step === 2 || step === 6) scene.tweens.add({ targets: c.extra, lean: step === 2 ? -10 : 10, head: step === 2 ? 8 : -8, duration: beat * 0.45, yoyo: true, ease: "Sine.easeInOut" });
    else if ((step === 1 || step === 5) && c.poseFor){ c.discoSide = step === 1 ? 1 : -1; c.poseFor("disco", beat * 0.9); }
    else if (step === 3 && c.poseFor) c.poseFor(Math.random() < 0.5 ? "cheer" : "wave", beat * 0.9);
    else if (step === 7 && Math.random() < 0.45){
      c.jumping = true; c.setFace("happy");
      scene.tweens.add({ targets: c, scaleX: { from: s, to: -s }, duration: beat * 0.35, yoyo: true, ease: "Sine.easeInOut",
        onComplete: () => { c.scaleX = s; c.jumping = false; c.setFace(c.restFace); } });
    }
  }});
}

Object.defineProperties(__exp, { PARTY: { get: () => PARTY, enumerable: true }, isLite: { get: () => isLite, enumerable: true }, setLite: { get: () => setLite, enumerable: true }, confettiRain: { get: () => confettiRain, enumerable: true }, popper: { get: () => popper, enumerable: true }, rocket: { get: () => rocket, enumerable: true }, bloom: { get: () => bloom, enumerable: true }, skyShow: { get: () => skyShow, enumerable: true }, bunting: { get: () => bunting, enumerable: true }, sunburst: { get: () => sunburst, enumerable: true }, orbit: { get: () => orbit, enumerable: true }, twinkles: { get: () => twinkles, enumerable: true }, flyIn: { get: () => flyIn, enumerable: true }, dance: { get: () => dance, enumerable: true } });
},
"src/core/ui.js": function(__exp, __req){
// Bagian tampilan yang dipakai semua layar: ukuran, tombol, efek bintang, dan pengaman ganti ukuran layar.
const { sfx } = __req("src/core/audio.js");
const { PALETTE } = __req("src/core/art.js");

const FONT = '"Arial Rounded MT Bold", "Nunito", "Varela Round", "Trebuchet MS", Arial, sans-serif';
const hex = c => Phaser.Display.Color.HexStringToColor(c).color;
const COLOR = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, hex(v)]));

// U = 1% dari sisi layar terpendek (dalam piksel kanvas). Semua ukuran memakai U supaya pas di HP kecil sampai tablet.
function unit(scene){
  const W = scene.scale.width, H = scene.scale.height;
  return { W, H, U: Math.min(W, H) / 100, landscape: W >= H };
}

// Ukuran tekstur dibuat sesuai tinggi tampil yang diminta.
function fit(img, h){ img.setScale(h / img.height); return img; }

// Latar gradien. Digambar ke tekstur kanvas karena gradien Graphics tidak tampil di semua perangkat (mode Canvas).
function sky(scene, top, bottom){
  const { W, H } = unit(scene);
  const key = `sky_${top}_${bottom}_${Math.round(H)}`;
  if (!scene.textures.exists(key)){
    const c = document.createElement("canvas"); c.width = 4; c.height = Math.max(2, Math.round(H));
    const ctx = c.getContext("2d"), gr = ctx.createLinearGradient(0, 0, 0, c.height);
    const css = n => "#" + n.toString(16).padStart(6, "0");
    gr.addColorStop(0, css(top)); gr.addColorStop(1, css(bottom));
    ctx.fillStyle = gr; ctx.fillRect(0, 0, c.width, c.height);
    scene.textures.addCanvas(key, c);
  }
  return scene.add.image(0, 0, key).setOrigin(0).setDisplaySize(W, H);
}

function text(scene, x, y, str, size, color = "#ffffff", stroke = PALETTE.garis){
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: Math.round(size) + "px", fontStyle: "bold", color,
    stroke, strokeThickness: Math.max(2, Math.round(size * 0.16)), align: "center"
  }).setOrigin(0.5).setPadding(4, 4, 4, 4);
}

// Tombol hanya bereaksi jika jari mulai menekan di tombol itu juga (bukan geser dari tempat lain).
// Pasang sekali per tombol; hasilnya fungsi pengecek untuk dipakai di pointerup.
function tapGuard(obj){
  obj.on("pointerdown", p => { obj.__downAt = p.downTime; });
  return p => obj.__downAt !== undefined && obj.__downAt === p.downTime;
}

// Tombol bulat besar dengan ikon. Area sentuh sedikit lebih besar dari gambarnya.
function iconButton(scene, x, y, size, iconKey, fill, onTap){
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(COLOR.garis, 0.25); g.fillCircle(0, size * 0.06, size / 2);
  g.fillStyle(fill, 1); g.fillCircle(0, 0, size / 2);
  g.lineStyle(Math.max(3, size * 0.06), COLOR.garis, 1); g.strokeCircle(0, 0, size / 2);
  g.fillStyle(0xffffff, 0.35); g.fillEllipse(-size * 0.14, -size * 0.2, size * 0.36, size * 0.18);
  const icon = fit(scene.add.image(0, 0, iconKey), size * 0.56);
  c.add([g, icon]);
  c.setSize(size * 1.15, size * 1.15);
  c.setInteractive(new Phaser.Geom.Circle(size * 0.575, size * 0.575, size * 0.575), Phaser.Geom.Circle.Contains);
  let busy = false;
  const pressed = tapGuard(c);
  c.on("pointerdown", () => { scene.tweens.add({ targets: c, scale: 0.88, duration: 80, yoyo: true }); sfx.tap(); });
  c.on("pointerup", p => {
    if (busy || !pressed(p)) return; busy = true;
    scene.time.delayedCall(450, () => { busy = false; });
    onTap && onTap();
  });
  return c;
}

// Tombol orang tua: harus ditahan beberapa detik. Balita jarang menahan selama itu, jadi pengaturan aman.
function holdButton(scene, x, y, size, iconKey, seconds, onDone){
  const c = iconButton(scene, x, y, size, iconKey, 0xffffff, null);
  const ring = scene.add.graphics(); c.add(ring);
  let t0 = 0, holding = false;
  const draw = p => {
    ring.clear(); if (p <= 0) return;
    ring.lineStyle(size * 0.12, COLOR.oranye, 1);
    ring.beginPath(); ring.arc(0, 0, size * 0.62, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); ring.strokePath();
  };
  const stop = () => { holding = false; draw(0); };
  c.on("pointerdown", () => { holding = true; t0 = scene.time.now; });
  c.on("pointerup", stop); c.on("pointerout", stop);
  const ev = scene.time.addEvent({ delay: 30, loop: true, callback: () => {
    if (!holding) return;
    const p = (scene.time.now - t0) / (seconds * 1000);
    draw(Math.min(1, p));
    if (p >= 1){ stop(); sfx.star(); onDone && onDone(); }
  }});
  c.once("destroy", () => ev.remove());
  return c;
}

// Ledakan bintang kecil di titik sentuh.
function burst(scene, x, y, U, color = COLOR.kuning, n = 10){
  if (typeof window !== "undefined" && window.__lite) n = Math.min(n, 3); // mode hemat: percikan sedikit saja
  for (let i = 0; i < n; i++){
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4, d = U * (8 + Math.random() * 8);
    const s = scene.add.star(x, y, 5, U * 0.9, U * 2, i % 2 ? color : 0xffffff).setStrokeStyle(U * 0.4, COLOR.garis);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, angle: 180, alpha: 0, scale: 0.4,
      duration: 450 + Math.random() * 200, ease: "Cubic.easeOut", onComplete: () => s.destroy() });
  }
}

function confetti(scene, U, n = 60){
  const { W, H } = unit(scene);
  const cols = [COLOR.oranye, COLOR.kuning, COLOR.biru, COLOR.hijau, COLOR.merahMuda, 0xffffff];
  for (let i = 0; i < n; i++){
    const r = scene.add.rectangle(Math.random() * W, -U * 5 - Math.random() * H * 0.5, U * 1.6, U * 2.6, cols[i % cols.length]).setAngle(Math.random() * 360);
    scene.tweens.add({ targets: r, y: H + U * 10, x: r.x + (Math.random() - 0.5) * U * 30, angle: r.angle + 360 + Math.random() * 360,
      duration: 1800 + Math.random() * 1600, ease: "Sine.easeIn", onComplete: () => r.destroy() });
  }
}

// Penghitung bintang di pojok kiri atas.
function starCounter(scene, x, y, U, count){
  const c = scene.add.container(x, y);
  const bg = scene.add.graphics();
  bg.fillStyle(0xffffff, 0.92); bg.fillRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  bg.lineStyle(U * 0.8, COLOR.garis, 1); bg.strokeRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  const icon = fit(scene.add.image(U * 4, 0, "iconStar"), U * 10);
  const t = text(scene, U * 14, 0, String(count), U * 7, PALETTE.oranyeTua, "#ffffff");
  c.add([bg, icon, t]);
  c.icon = icon;
  c.set = n => { t.setText(String(n)); scene.tweens.add({ targets: icon, scale: icon.scale * 1.3, duration: 120, yoyo: true }); };
  return c;
}

// Saat layar diputar atau ukurannya berubah: tunggu sebentar lalu jalankan fn (biasanya mulai ulang tata letak).
function onResize(scene, fn){
  let timer = null;
  // Hanya kalau ukurannya benar-benar berubah (misalnya HP diputar); peristiwa resize tanpa perubahan diabaikan,
  // supaya permainan tidak mulai ulang sendiri di tengah jalan.
  const w0 = scene.scale.width, h0 = scene.scale.height;
  const h = () => {
    if (timer) timer.remove();
    timer = scene.time.delayedCall(250, () => { if (Math.abs(scene.scale.width - w0) > 2 || Math.abs(scene.scale.height - h0) > 2) fn(); });
  };
  scene.scale.on("resize", h);
  scene.events.once("shutdown", () => scene.scale.off("resize", h));
}

// Tangan petunjuk yang mengetuk-ngetuk, untuk pemain pertama kali.
function hintHand(scene, U){
  const g = scene.add.container(0, 0).setDepth(50);
  const ring = scene.add.circle(0, 0, U * 6, 0xffffff, 0).setStrokeStyle(U * 0.8, 0xffffff);
  const finger = scene.add.graphics();
  finger.fillStyle(0xffffff, 1); finger.lineStyle(U * 0.7, COLOR.garis, 1);
  finger.fillRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2); finger.strokeRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2);
  finger.fillRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3); finger.strokeRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3);
  g.add([ring, finger]);
  scene.tweens.add({ targets: finger, y: U * 2, duration: 350, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 700, repeat: -1 });
  return g;
}

Object.defineProperties(__exp, { FONT: { get: () => FONT, enumerable: true }, COLOR: { get: () => COLOR, enumerable: true }, unit: { get: () => unit, enumerable: true }, fit: { get: () => fit, enumerable: true }, sky: { get: () => sky, enumerable: true }, text: { get: () => text, enumerable: true }, tapGuard: { get: () => tapGuard, enumerable: true }, iconButton: { get: () => iconButton, enumerable: true }, holdButton: { get: () => holdButton, enumerable: true }, burst: { get: () => burst, enumerable: true }, confetti: { get: () => confetti, enumerable: true }, starCounter: { get: () => starCounter, enumerable: true }, onResize: { get: () => onResize, enumerable: true }, hintHand: { get: () => hintHand, enumerable: true } });
},
"src/core/audio.js": function(__exp, __req){
// Suara Super Mars 2.0. Efek dan musik dibuat dengan Web Audio (tanpa file, tanpa unduhan).
// Suara bicara memakai suara bawaan perangkat untuk sementara (placeholder sampai rekaman asli).

let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
const state = { sfx: true, music: true, voice: true, musicOn: false };
let musicTimer = null, nextNote = 0, step = 0;

function unlock(){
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

function setPrefs(p){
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
const sfx = {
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
const MAX_VOICES = 4;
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
const voicesNow = () => { if (!ctx) return 0; prune(ctx.currentTime); return voices.length; };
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
const RETRO = ["lompat", "lompat2", "jeruk", "bintang", "benar", "salah", "tabrak", "mendarat", "ciprat", "hitung", "mulai", "ketuk", "kunci", "langkah", "menang"];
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
function retro(name, opts = {}){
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
const retroReady = () => `${Object.keys(retroBuf).length}/${RETRO.length}${ctx ? "" : " mati"}${state.sfx ? "" : " bisu"}`;

// ---------- musik: lagu berbeda untuk tiap tempat, berlapis ----------
// Semua dibuat langsung dengan Web Audio (tidak ada berkas yang diunduh). Tiap tempat punya tempo, akor dan alat musiknya sendiri.
// Lapisan bertambah saat anak berhasil: 1 bas+shaker, 2 + akor, 3 + melodi, 4 + lonceng dan tepuk. Kembali turun pelan bila diam.
const THEMES = {
  kota:   { bpm: 100, ch: [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], lead: "marimba", mel: [2, 0, 1, 0, 2, 1, 0, 0, 1, 0, 0, 2, 1, 0, 2, 0] },
  alam:   { bpm: 112, ch: [[53, 57, 60], [60, 64, 67], [62, 65, 69], [58, 62, 65]], lead: "flute",   mel: [0, 1, 2, 0, 2, 1, 0, 0, 2, 0, 1, 2, 0, 1, 0, 0] },
  rumah:  { bpm: 96,  ch: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]], lead: "bell",    mel: [2, 0, 0, 1, 0, 2, 0, 0, 1, 0, 2, 0, 1, 0, 0, 0] },
  jalan:  { bpm: 124, ch: [[62, 66, 69], [57, 61, 64], [59, 62, 66], [55, 59, 62]], lead: "pluck",   mel: [0, 0, 2, 0, 1, 0, 2, 1, 0, 2, 0, 1, 2, 0, 1, 0] },
  bos:    { bpm: 120, ch: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]], lead: "pluck",   mel: [0, 0, 0, 2, 0, 0, 1, 0, 0, 0, 0, 2, 0, 1, 0, 2], heavy: true },
  pesta:  { bpm: 132, ch: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], lead: "marimba", mel: [2, 1, 0, 1, 2, 2, 2, 0, 1, 1, 1, 0, 2, 0, 2, 0] }
};
// Tempat (kunci layar) -> lagu. Layar yang tidak tercantum memakai lagu kota.
const THEME_OF = {
  city: "kota", title: "kota", levels: "kota", album: "kota", panggung: "kota",
  bebek: "alam", nyamuk: "alam", terbang: "alam", jejak: "alam", lari: "alam", umpet: "alam", balon: "alam",
  dapur: "rumah", gigi: "rumah", warna: "rumah", gambar: "rumah", kartu: "rumah", pola: "rumah", puzzle: "rumah",
  kereta: "jalan", bola: "jalan", labirin: "jalan", tiru: "jalan",
  bos: "bos", celebrate: "pesta", musik: null, makan: "alam"
};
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
function startMusic(){
  state.musicOn = true;
  if (!ctx || !state.music || musicTimer || silentHere) return;
  nextNote = ctx.currentTime + 0.1; step = 0;
  musicTimer = setInterval(schedule, 50);
}
// Dipanggil setiap layar dibuat: pilih lagu tempat itu. null = tanpa musik (misalnya game musik, anak membuat lagunya sendiri).
function musicFor(key){
  const name = key in THEME_OF ? THEME_OF[key] : "kota";
  silentHere = name === null;
  if (name === null){ if (musicTimer){ clearInterval(musicTimer); musicTimer = null; } return; }
  const t = THEMES[name];
  if (t === theme && !nextTheme){ if (!musicTimer && isMusicWanted()) startMusic(); return; }
  if (!musicTimer){ theme = t; eighth = 60 / t.bpm / 2; if (isMusicWanted()) startMusic(); }
  else nextTheme = t;
  layer = 2;
}
// Anak berhasil: musik "naik" satu lapisan untuk beberapa detik (paling tinggi 4).
function musicLift(n = 1){
  layer = Math.min(4, Math.max(layer, 2) + n);
  if (ctx) layerUntil = ctx.currentTime + 8;
}
const musicLayer = () => layer;
// pause = true: berhenti sementara (aplikasi ditinggal), musik lanjut saat kembali.
function stopMusic(pause){
  if (!pause) state.musicOn = false;
  if (musicTimer){ clearInterval(musicTimer); musicTimer = null; }
}
const isMusicWanted = () => state.musicOn && state.music;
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
function speak(text, opts = {}){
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
function isSpeaking(){ try { return !!("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) { return false; } }
function hush(){ try { speechSynthesis.cancel(); } catch (e) {} duck(false); }

// Menyebut angka 1 sampai 10, dengan pilihan ikut diucapkan dalam bahasa Inggris.
const ANGKA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh"];
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
function sayNumber(n, english){
  if (n < 0 || n > 10) return;
  speak(ANGKA[n] + "!", { rate: 1 });
  if (english) speak(NUM[n] + "!", { lang: "en", interrupt: false, rate: 0.95 });
}
const angka = n => ANGKA[n] || String(n);

// Kalimat pujian spesifik, dipilih acak supaya tidak monoton.
function pick(list){ return list[Math.floor(Math.random() * list.length)]; }

// ---------- alat musik untuk game Musik Super L ----------
// Satu nada (nomor MIDI). Paling banyak 4 nada berbunyi bersamaan: nada tertua dipotong halus, jadi ketukan cepat tetap terdengar.
function playNote(midi, kind = "xylo", vol = 0.32){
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

Object.defineProperties(__exp, { unlock: { get: () => unlock, enumerable: true }, setPrefs: { get: () => setPrefs, enumerable: true }, sfx: { get: () => sfx, enumerable: true }, MAX_VOICES: { get: () => MAX_VOICES, enumerable: true }, voicesNow: { get: () => voicesNow, enumerable: true }, RETRO: { get: () => RETRO, enumerable: true }, retro: { get: () => retro, enumerable: true }, retroReady: { get: () => retroReady, enumerable: true }, startMusic: { get: () => startMusic, enumerable: true }, musicFor: { get: () => musicFor, enumerable: true }, musicLift: { get: () => musicLift, enumerable: true }, musicLayer: { get: () => musicLayer, enumerable: true }, stopMusic: { get: () => stopMusic, enumerable: true }, isMusicWanted: { get: () => isMusicWanted, enumerable: true }, speak: { get: () => speak, enumerable: true }, isSpeaking: { get: () => isSpeaking, enumerable: true }, hush: { get: () => hush, enumerable: true }, sayNumber: { get: () => sayNumber, enumerable: true }, angka: { get: () => angka, enumerable: true }, pick: { get: () => pick, enumerable: true }, playNote: { get: () => playNote, enumerable: true } });
},
"src/core/anim.js": function(__exp, __req){
// Animasi yang membuat tokoh dan dunia terasa hidup.
// Prinsip yang dipakai (riset Fase 5): tokoh tidak pernah diam total (napas, kedip, ekor bergoyang),
// squash & stretch yang menjaga volume, ancang-ancang sebelum melompat, bagian yang "tertinggal" (ekor, jubah),
// reaksi wajah yang jelas, dan efek kecil (debu, bintang, getar) yang singkat. Semua dibuat ringan untuk HP kelas menengah.
const { ART, artReady } = __req("src/core/art.js");
const { unit, COLOR, text } = __req("src/core/ui.js");
const { sfx } = __req("src/core/audio.js");
const { capeKey } = __req("src/core/capes.js");
const { wearHat } = __req("src/core/hats.js");
const { heroType } = __req("src/core/hero.js");

const TAU = Math.PI * 2;

// ---------- tokoh bertulang (Mars dan Super L) ----------
// px, py: titik putar bagian itu, dalam koordinat gambar utuh.
const RIGS = {
  mars: {
    w: 200, h: 250,
    parts: [
      { name: "cape", key: "marsCape", px: 100, py: 118 },
      { name: "tail", key: "marsTail", px: 150, py: 186 },
      { name: "body", key: "marsTorso", px: 100, py: 246 },
      { name: "head", key: "marsHead", px: 100, py: 150 }
    ],
    hat: { dy: -106, s: 1.15 },
    faces: { idle: "marsHead", blink: "marsHeadBlink", happy: "marsHeadHappy", wow: "marsHeadWow", sleepy: "marsHeadSleepy", oops: "marsHeadWow", no: "marsHeadWow", yawn: "marsHeadSleepy" },
    alias: { mars: "idle", marsHappy: "happy", marsWow: "wow", marsSleepy: "sleepy" }
  },
  kid: {
    w: 160, h: 250,
    parts: [
      { name: "cape", key: "kidCape", px: 80, py: 122 },
      { name: "legL", key: "kidLegL", px: 65, py: 202 },
      { name: "legR", key: "kidLegR", px: 95, py: 202 },
      { name: "armL", key: "kidArmL", px: 44, py: 148 },
      { name: "armR", key: "kidArmR", px: 116, py: 148 },
      { name: "body", key: "kidBody", px: 80, py: 206 },
      { name: "head", key: "kidHead", px: 80, py: 128 }
    ],
    hat: { dy: -107, s: 1 },
    faces: { idle: "kidHead", blink: "kidHeadBlink", happy: "kidHeadHappy", wow: "kidHeadWow", sleepy: "kidHeadBlink", oops: "kidHeadOops", no: "kidHeadNo", yawn: "kidHeadYawn" },
    alias: { kid: "idle" }
  }
};

// Membuat tokoh di (x, y) = titik di bawah kaki, setinggi h piksel.
// Hasilnya Container dengan: setFace / setTexture (nama lama tetap bisa dipakai), jump, react, lookAt, hitArea.
function rig(scene, type, x, y, h, face = "idle", opts = {}){
  const R = RIGS[type];
  const c = scene.add.container(x, y);
  const p = {};
  for (const d of R.parts){
    const a = ART[d.key], k = scene.textures.get(d.key).getSourceImage().width / a.w;
    const img = scene.add.image(d.px - R.w / 2, d.py - R.h, d.key)
      .setOrigin((d.px - a.ox) / a.w, (d.py - a.oy) / a.h).setScale(1 / k);
    img.bx = img.x; img.by = img.y; img.bs = 1 / k;
    c.add(img); p[d.name] = img;
  }
  c.parts = p;
  c.base = h / R.h;
  c.setScale(c.base);
  c.rigH = h; c.homeY = y;
  c.restFace = R.alias[face] || face;
  c.face = c.restFace;
  c.blinking = false;
  c.calm = 1;           // 1 biasa, kurang dari 1 = mengantuk (gerak lambat)
  c.look = 0; c.lookT = 0;
  c.extra = { head: 0, lean: 0 }; // dipakai tween reaksi (geleng kepala, condong)
  c.wag = 1; c.wagS = 1;  // kibasan ekor dan jubah (lebih dari 1 = bersemangat)
  c.fidget = true;        // gerak iseng saat diam; misi boleh mematikannya
  // Topi hadiah (lihat hats.js): ikut kepala setiap bingkai, termasuk menoleh dan memantul.
  c.hat = null;
  c.setHat = hat => {
    if (c.hat) c.hat.destroy();
    c.hat = hat;
    if (hat){ hat.setScale(R.hat.s); c.addAt(hat, c.getIndex(p.head) + 1); }
    return c;
  };
  // Warna jubah (lihat capes.js): ganti tekstur jubah; ukuran dan titik putarnya sama untuk semua warna.
  c.setCape = i => {
    if (!p.cape) return c;
    const k = capeKey(type, i || 0);
    p.cape.setTexture(scene.textures.exists(k) ? k : capeKey(type, 0));
    return c;
  };

  const show = () => p.head.setTexture(c.blinking ? R.faces.blink : (R.faces[c.face] || R.faces.idle));
  c.setFace = f => { c.face = R.alias[f] || f; show(); return c; };
  c.setTexture = c.setFace;
  c.rest = f => { c.restFace = R.alias[f] || f; return c.setFace(c.restFace); };
  show();

  // Kotak sentuh seukuran gambar (titik 0,0 wadah ada di kaki).
  c.setSize(R.w, R.h);
  c.hitArea = () => c.setInteractive(new Phaser.Geom.Rectangle(0, -R.h / 2, R.w, R.h), Phaser.Geom.Rectangle.Contains);

  // Kepala menoleh sedikit ke arah benda (misalnya nyamuk yang terbang).
  c.lookAt = wx => { c.lookT = Phaser.Math.Clamp((wx - c.x) / (scene.scale.width * 0.5), -1, 1) * 9; };

  // ---------- pose tangan dan kaki (tokoh yang punya tangan dan kaki, yaitu Super L) ----------
  // Pose dasar (idle, run, cheer) dipasang dengan setPose; pose sementara (wave, oops, surprise) dengan poseFor.
  // Setiap bingkai sudut tangan dan angkatan kaki bergerak halus ke sasaran pose, jadi pergantian pose tidak patah-patah.
  const limbs = !!p.armL;
  const J = { aL: 8, aR: -8, lL: 0, lR: 0, rL: 0, rR: 0, bob: 0, tilt: 0, flap: 0 };
  let runPh = 0, lastStep = 0;
  c.pose = "idle"; c.tPose = null; c.tPoseUntil = 0; c.runRate = 2.6; c.runDir = 0; c.runDust = true; c.runWide = 1; c.runDustN = 2;
  c.setPose = (name, dir) => { c.pose = name; if (dir !== undefined) c.runDir = dir; return c; };
  c.poseFor = (name, ms = 900) => { c.tPose = name; c.tPoseUntil = scene.time.now + ms; return c; };
  c.poseNow = () => {
    if (c.tPose && scene.time.now < c.tPoseUntil && (c.tPose === "oops" || !c.jumping)) return c.tPose;
    if (c.jumping) return "jump";
    return c.pose;
  };
  const poseTarget = (name, t, dt) => {
    const T = { aL: 8, aR: -8, lL: 0, lR: 0, rL: 0, rR: 0, bob: 0, tilt: 0, flap: 0, k: 12 };
    if (name === "run"){
      runPh += dt * TAU * c.runRate;
      const sn = Math.sin(runPh), Wd = c.runWide;
      // runWide > 1: ayunan tangan dan kaki lebih lebar (dipakai di Lari supaya larinya terlihat jelas dari jauh).
      T.aL = 24 + sn * 38 * Wd; T.aR = -(24 - sn * 38 * Wd);
      T.lL = Math.min(0.62, Math.max(0, -sn) * 0.42 * Wd); T.lR = Math.min(0.62, Math.max(0, sn) * 0.42 * Wd);
      T.rL = -sn * 9 * Wd - 4; T.rR = -sn * 9 * Wd + 4;
      T.bob = -Math.abs(sn) * 9 * Wd; T.tilt = sn * 3 * Wd + c.runDir * 8; T.flap = 1; T.k = 24 + (Wd - 1) * 10;
      // Debu kecil setiap kali satu kaki menapak.
      const step = Math.sign(sn);
      if (step && step !== lastStep){
        lastStep = step;
        if (c.runDust && c.visible && c.alpha > 0.5) dust(scene, c.x - c.runDir * h * 0.08 + step * h * 0.05, c.y, h * 0.55 * (c.runWide > 1 ? 1.3 : 1), c.runDustN);
      }
    } else if (name === "jump"){
      const ph = c.jumpPhase || "up";
      if (ph === "crouch"){ T.aL = -18; T.aR = 18; T.lL = T.lR = 0.22; T.rL = -6; T.rR = 6; T.k = 30; }
      else if (ph === "up"){ T.aL = 155; T.aR = -155; T.lL = T.lR = 0.5; T.rL = -14; T.rR = 14; T.flap = 1; T.k = 20; }
      else if (ph === "down"){ T.aL = 100; T.aR = -100; T.lL = T.lR = 0.08; T.rL = -5; T.rR = 5; T.flap = 0.6; T.k = 14; }
      else { T.aL = 55; T.aR = -55; T.lL = T.lR = 0.25; T.rL = -10; T.rR = 10; T.k = 30; }
    } else if (name === "air"){
      // Melayang di udara yang diatur fisika misi (Lari): naik = tangan ke atas, turun = tangan terbuka.
      if ((c.airVy || 0) < 0){ T.aL = 150; T.aR = -150; T.lL = T.lR = 0.45; T.rL = -12; T.rR = 12; T.flap = 1; T.k = 18; }
      else { T.aL = 105; T.aR = -105; T.lL = T.lR = 0.1; T.rL = -5; T.rR = 5; T.flap = 0.7; T.k = 12; }
      T.tilt = c.runDir * 6;
    } else if (name === "fly"){
      // Gaya terbang pahlawan: satu tangan lurus ke depan atas, kaki terayun ke belakang, jubah berkibar.
      const w = Math.sin(t * TAU * 1.4);
      T.aL = 30 + w * 6; T.aR = -168; T.lL = 0.18 + w * 0.05; T.lR = 0.1 - w * 0.05; T.rL = 14; T.rR = 18;
      T.tilt = c.runDir * 10 + w * 2; T.bob = w * 3; T.flap = 1.2; T.k = 10;
    } else if (name === "point"){
      // Menunjuk atau menyemprot ke arah benda: tangan di sisi itu terangkat lurus, badan sedikit condong.
      const d = c.pointDir || 1;
      if (d > 0){ T.aR = -100; T.aL = 15; } else { T.aL = 100; T.aR = -15; }
      T.tilt = d * 5; T.k = 22;
    } else if (name === "cheer"){
      const w = Math.sin(t * TAU * 3);
      T.aL = 145 + w * 18; T.aR = -(145 - w * 18);
      T.bob = -Math.abs(Math.sin(t * TAU * 1.6)) * 7; T.tilt = w * 3; T.k = 16;
    } else if (name === "wave"){
      T.aL = 12; T.aR = -(138 + Math.sin(t * TAU * 3.4) * 24); T.tilt = 4; T.k = 14;
    } else if (name === "disco"){
      const d = c.discoSide || 1;
      T.aL = d > 0 ? 150 : 25; T.aR = d > 0 ? -25 : -150; T.lL = d > 0 ? 0 : 0.25; T.lR = d > 0 ? 0.25 : 0; T.tilt = -d * 7; T.k = 16;
    } else if (name === "oops"){
      const f = Math.sin(t * TAU * 5.5);
      T.aL = 75 + f * 50; T.aR = -(75 - f * 50);
      T.lL = Math.max(0, f) * 0.35; T.lR = Math.max(0, -f) * 0.35; T.rL = f * 12; T.rR = f * 12;
      T.tilt = Math.sin(t * TAU * 2.6) * 10; T.flap = 0.8; T.k = 26;
    } else if (name === "surprise"){
      T.aL = 118; T.aR = -118; T.lL = T.lR = 0.06; T.bob = -4; T.k = 28;
    } else if (name === "ready"){
      // Kuda-kuda siap lari: badan merunduk, tangan ke belakang, sedikit bergoyang tidak sabar.
      const w = Math.sin(t * TAU * 2.2);
      T.aL = -28 + w * 4; T.aR = 28 - w * 4; T.lL = 0.2; T.lR = 0.12; T.rL = -8; T.rR = 4; T.bob = 4 + w * 1.5; T.tilt = c.runDir * 9; T.k = 10;
    } else if (name === "shrug"){
      T.aL = 48; T.aR = -48; T.bob = -2; T.k = 16;
    } else if (name === "sad"){
      T.aL = 2; T.aR = -2; T.bob = 3; T.tilt = 0; T.k = 6;
    } else {
      const br = Math.sin(t * TAU / 1.9);
      T.aL = 8 + br * 3; T.aR = -(8 + br * 3);
    }
    return T;
  };

  // Gerak diam: napas, kepala mengangguk pelan, ekor dan jubah bergoyang dengan irama berbeda.
  const phase = Math.random() * 10;
  let prevY = y, vy = 0;
  const tick = (time, delta) => {
    if (!c.active) return;
    const dt = Math.min(delta, 50) / 1000, t = time / 1000 * c.calm + phase;
    vy += (((c.y - prevY) / (dt || 0.016)) / (c.rigH || 1) - vy) * 0.25; prevY = c.y; // kecepatan dalam "tinggi tubuh per detik"
    const br = Math.sin(t * TAU / 1.9);
    const deep = c.calm < 1 ? 1.8 : 1;
    p.body.scaleY = p.body.bs * (1 + 0.035 * br * deep);
    p.body.scaleX = p.body.bs * (1 - 0.016 * br * deep);
    p.head.y = p.head.by - 3.6 * br * deep;
    c.look += (c.lookT - c.look) * Math.min(1, dt * 5);
    p.head.angle = Math.sin(t * TAU / 3.3) * 2.5 + c.look + c.extra.head;
    const move = Phaser.Math.Clamp(vy, -3, 3);
    c.wagS += (c.wag - c.wagS) * Math.min(1, dt * 6);
    if (p.tail) p.tail.angle = Math.sin(t * TAU / 1.4 * (0.6 + c.wagS * 0.4)) * 12 * c.calm * c.wagS + move * 10;
    p.cape.angle = Math.sin(t * TAU / 2.4 + 1) * 2.5 * c.wagS + c.extra.lean * 0.5;
    p.cape.scaleY = p.cape.bs * (1 - move * 0.05);
    p.cape.x = p.cape.bx - move * 3;
    let tilt = 0;
    if (!limbs){
      // Tokoh tanpa tangan dan kaki (Mars) tetap ikut irama pose: memantul dan condong saat lari, bersorak, kaget.
      const T = poseTarget(c.poseNow(), time / 1000, dt), k = Math.min(1, dt * T.k);
      J.bob += (T.bob - J.bob) * k; J.tilt += (T.tilt - J.tilt) * k;
      if (Math.abs(J.bob) > 0.01){ for (const n of ["cape", "tail", "body"]) if (p[n]) p[n].y = p[n].by + J.bob; p.head.y += J.bob; }
      tilt = J.tilt;
    }
    if (limbs){
      const T = poseTarget(c.poseNow(), time / 1000, dt), k = Math.min(1, dt * T.k);
      for (const n in J) J[n] += (T[n] - J[n]) * k;
      p.armL.angle = J.aL; p.armR.angle = J.aR;
      p.legL.angle = J.rL; p.legR.angle = J.rR;
      p.legL.scaleY = p.legL.bs * (1 - J.lL); p.legR.scaleY = p.legR.bs * (1 - J.lR);
      const b = J.bob;
      for (const n of ["cape", "legL", "legR", "body"]) p[n].y = p[n].by + b;
      p.armL.y = p.armL.by + b - br * 1.6 * deep; p.armR.y = p.armR.by + b - br * 1.6 * deep;
      p.head.y += b * 1.08;
      p.head.angle += J.tilt * 0.6;
      // Jubah berkibar saat berlari dan di udara (bagian yang "tertinggal" di belakang gerak).
      if (J.flap > 0.02){
        p.cape.angle += (Math.sin(t * TAU * 3.1) * 7 - c.runDir * 12) * J.flap;
        p.cape.scaleX = p.cape.bs * (1 + Math.sin(t * TAU * 2.3) * 0.07 * J.flap);
      } else p.cape.scaleX = p.cape.bs;
      tilt = J.tilt;
    }
    c.angle = c.extra.lean + tilt;
    if (c.hat && c.hat.active){
      const a = p.head.angle * Math.PI / 180, dy = R.hat.dy;
      c.hat.x = p.head.x - dy * Math.sin(a);
      c.hat.y = p.head.y + dy * Math.cos(a);
      c.hat.angle = p.head.angle;
      if (c.hat.anim) c.hat.anim(time / 1000);
    }
  };
  scene.events.on("update", tick);
  const off = () => scene.events.off("update", tick);
  c.once("destroy", off);
  scene.events.once("shutdown", off);

  // Kedip acak, kadang dua kali.
  const blink = () => {
    if (!c.active) return;
    if (c.face === "idle" || c.face === "wow"){
      const once = after => { c.blinking = true; show(); scene.time.delayedCall(110, () => { if (!c.active) return; c.blinking = false; show(); after && after(); }); };
      once(Math.random() < 0.25 ? () => scene.time.delayedCall(140, () => c.active && once()) : null);
    }
    scene.time.delayedCall(1800 + Math.random() * 3200, blink);
  };
  scene.time.delayedCall(600 + Math.random() * 2000, blink);

  // Gerak iseng saat diam, supaya tokoh tidak terasa seperti patung: menoleh kiri-kanan, memiringkan kepala,
  // memantul kecil di tempat, tersenyum sebentar, atau mengibas ekor dan jubah.
  const fidget = () => {
    if (!c.active) return;
    scene.time.delayedCall(2800 + Math.random() * 4000, fidget);
    if (!c.fidget || c.jumping || c.calm < 1 || c.face !== c.restFace || c.blinking) return;
    const k = Math.floor(Math.random() * (limbs ? 7 : 5));
    if (k >= 5){
      // Melambai atau menari kecil sambil tersenyum.
      c.setFace("happy");
      if (k === 5) c.poseFor("wave", 1500); else { c.discoSide = Math.random() < 0.5 ? 1 : -1; c.poseFor("disco", 700); }
      scene.time.delayedCall(1500, () => { if (c.active && !c.jumping && c.face === "happy") c.setFace(c.restFace); });
      return;
    }
    if (k === 0){
      const d = Math.random() < 0.5 ? -1 : 1;
      c.lookT = d * 9;
      scene.time.delayedCall(550, () => { c.lookT = -d * 9; scene.time.delayedCall(550, () => { c.lookT = 0; }); });
    } else if (k === 1){
      scene.tweens.add({ targets: c.extra, head: (Math.random() < 0.5 ? -1 : 1) * 13, duration: 260, yoyo: true, hold: 500, ease: "Sine.easeInOut" });
    } else if (k === 2){
      const s = c.base;
      scene.tweens.chain({ targets: c, tweens: [
        { scaleX: s * 1.08, scaleY: s * 0.92, duration: 110, ease: "Quad.easeOut" },
        { scaleX: s * 0.95, scaleY: s * 1.07, duration: 130 },
        { scaleX: s, scaleY: s, duration: 280, ease: "Back.easeOut" }
      ]});
    } else if (k === 3){
      c.setFace("happy");
      scene.time.delayedCall(800, () => { if (c.active && !c.jumping && c.face === (R.alias.happy || "happy")) c.setFace(c.restFace); });
    } else {
      c.wag = 2.6; scene.time.delayedCall(1000, () => { c.wag = 1; });
    }
  };
  scene.time.delayedCall(1500 + Math.random() * 3000, fidget);

  // Lompat: ancang-ancang (gepeng), melesat (memanjang), diam sebentar di puncak, turun, mendarat (gepeng) lalu memantul.
  c.jump = (height = h * 0.22, opts = {}) => {
    if (c.jumping) return false;
    c.jumping = true;
    const y0 = c.y, s = c.base;
    if (opts.face) c.setFace(opts.face);
    const sx = Math.sign(c.scaleX) || 1; // tokoh yang sedang menghadap ke kiri tetap menghadap ke kiri
    c.jumpPhase = "crouch";
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: sx * s * 1.12, scaleY: s * 0.84, duration: opts.crouch || 90, ease: "Quad.easeOut" },
      { y: y0 - height, scaleX: sx * s * 0.9, scaleY: s * 1.12, duration: opts.up || 230, ease: "Quad.easeOut", onStart: () => { c.jumpPhase = "up"; } },
      { scaleX: sx * s, scaleY: s, duration: 70, onStart: () => { c.jumpPhase = "down"; } },
      { y: y0, scaleX: sx * s * 0.95, scaleY: s * 1.05, duration: opts.down || 190, ease: "Quad.easeIn" },
      { scaleX: sx * s * 1.18, scaleY: s * 0.82, duration: 70, ease: "Quad.easeOut",
        onStart: () => { c.jumpPhase = "land"; dust(scene, c.x, y0, h); if (!opts.quiet) sfx.land(); } },
      { scaleX: sx * s, scaleY: s, duration: 240, ease: "Back.easeOut",
        onComplete: () => { c.jumping = false; c.jumpPhase = null; if (opts.face && opts.back !== false) c.setFace(c.restFace); opts.done && opts.done(); } }
    ]});
    return true;
  };

  // Reaksi singkat: "happy" melompat gembira lalu bersorak, "wow" kaget (tersentak), "no" menggeleng lembut,
  // "oops" tersandung lucu (tangan mengepak, oleng, bintang berputar di kepala), "win" sorakan menang besar.
  const backFace = (f, ms) => scene.time.delayedCall(ms, () => { if (c.active && !c.jumping && c.face === f) c.setFace(c.restFace); });
  c.react = kind => {
    if (kind === "happy"){
      if (!limbs) return c.jump(h * 0.2, { face: "happy" });
      const ok = c.jump(h * 0.22, { face: "happy", back: false, done: () => { c.poseFor("cheer", 950); backFace("happy", 1000); } });
      if (ok) scene.time.delayedCall(260, () => c.active && sparkle(scene, c, 6));
      return ok;
    }
    if (kind === "win"){
      c.setFace("happy");
      const hop = n => c.active && c.jump(h * (n ? 0.26 : 0.36), { face: "happy", back: false, up: 260, done: () => {
        if (n < 2) hop(n + 1); else { c.poseFor("cheer", 1600); backFace("happy", 1700); }
      }});
      hop(0);
      [0, 450, 900].forEach(d => scene.time.delayedCall(d + 250, () => c.active && sparkle(scene, c, 8, true)));
      return true;
    }
    if (kind === "oops"){
      c.setFace("oops");
      if (limbs) c.poseFor("oops", 950);
      const s = c.base, sx = Math.sign(c.scaleX) || 1;
      if (!c.jumping) scene.tweens.chain({ targets: c, tweens: [
        { scaleX: sx * s * 1.14, scaleY: s * 0.82, duration: 90, ease: "Quad.easeOut" },
        { scaleX: sx * s * 0.94, scaleY: s * 1.08, duration: 140 },
        { scaleX: sx * s, scaleY: s, duration: 260, ease: "Back.easeOut" }
      ]});
      if (!limbs) scene.tweens.add({ targets: c.extra, lean: { from: -12, to: 12 }, duration: 150, yoyo: true, repeat: 2, ease: "Sine.easeInOut",
        onComplete: () => { c.extra.lean = 0; } });
      dizzy(scene, c, 900);
      sweat(scene, c);
      backFace("oops", 1050);
      return true;
    }
    if (kind === "wow"){
      c.setFace("wow");
      if (limbs) c.poseFor("surprise", 650);
      if (!c.jumping){
        const s = c.base;
        scene.tweens.chain({ targets: c, tweens: [
          { scaleX: s * 0.9, scaleY: s * 1.12, duration: 80, ease: "Quad.easeOut" },
          { scaleX: s, scaleY: s, duration: 260, ease: "Back.easeOut" }
        ]});
      }
      scene.time.delayedCall(700, () => { if (c.active && c.face === "wow") c.setFace(c.restFace); });
      return true;
    }
    if (kind === "no"){
      c.setFace("no");
      if (limbs) c.poseFor("shrug", 750);
      scene.tweens.add({ targets: c.extra, head: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2,
        onComplete: () => { c.extra.head = 0; if (c.active) c.setFace(c.restFace); } });
      return true;
    }
  };
  // Pahlawan selalu memakai topi dan jubah pilihan anak, di semua game dan layar hadiah.
  // opts.plain: tokoh polos (misalnya untuk membuat gambar pose di tombol).
  if (!opts.plain && type === heroType(scene) && scene.game) wearHat(scene, c);
  return c;
}

// ---------- efek kecil ----------
// Debu bulat di kaki saat mendarat.
function dust(scene, x, y, size, n = 6){
  for (let i = 0; i < n; i++){
    const dir = i % 2 ? 1 : -1, r = size * (0.04 + Math.random() * 0.035);
    const d = scene.add.circle(x + dir * size * 0.12, y - r * 0.4, r, 0xffffff, 0.9);
    scene.tweens.add({ targets: d, x: d.x + dir * size * (0.15 + Math.random() * 0.22), y: d.y - size * (0.02 + Math.random() * 0.07),
      scale: 1.7, alpha: 0, duration: 380 + Math.random() * 220, ease: "Quad.easeOut", onComplete: () => d.destroy() });
  }
}

// Kilau bintang berwarna yang memancar dari atas kepala tokoh (senang, menang).
const SPARK = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xA879F0, 0x7CE38B];
function sparkle(scene, c, n = 6, big = false){
  const h = c.rigH, x = c.x, y = c.y - h * 1.02;
  for (let i = 0; i < n; i++){
    const a = -Math.PI * (0.08 + 0.84 * (i + Math.random() * 0.6) / n), r = h * (big ? 0.12 : 0.08);
    const sh = i % 3 === 2 ? scene.add.circle(x, y, r * 0.35, SPARK[i % 6]) : scene.add.star(x, y, 5, r * 0.4, r, SPARK[i % 6]);
    sh.setStrokeStyle(Math.max(1, h * 0.008), 0x2B2350).setDepth((c.depth || 0) + 1).setScale(0.2);
    const d = h * (big ? 0.75 : 0.5) * (0.7 + Math.random() * 0.5);
    scene.tweens.add({ targets: sh, scale: 1, duration: 140, ease: "Back.easeOut" });
    scene.tweens.add({ targets: sh, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, angle: 220, duration: 650, ease: "Quad.easeOut" });
    scene.tweens.add({ targets: sh, alpha: 0, scale: 0.3, delay: 420, duration: 380, onComplete: () => sh.destroy() });
  }
}

// Bintang kecil berputar mengitari kepala setelah tersandung (lucu, tidak menakutkan).
function dizzy(scene, c, ms = 900){
  const R = c.rigH ? c.rigH / c.base : 250, top = -R * 0.98, ring = scene.add.container(0, top);
  const stars = [0, 1, 2].map(i => scene.add.star(0, 0, 5, R * 0.03, R * 0.07, SPARK[i]).setStrokeStyle(R * 0.012, 0x2B2350));
  ring.add(stars); c.add(ring);
  const o = { a: 0 };
  scene.tweens.add({ targets: o, a: TAU * 2.2, duration: ms, onUpdate: () => {
    stars.forEach((s, i) => { const q = o.a + i * TAU / 3; s.x = Math.cos(q) * R * 0.3; s.y = Math.sin(q) * R * 0.08; s.angle = q * 60; s.setScale(0.75 + 0.25 * Math.sin(q)); });
  }});
  scene.tweens.add({ targets: ring, alpha: 0, delay: ms - 200, duration: 200, onComplete: () => ring.destroy() });
}

// Tetes keringat biru yang meluncur dari samping kepala.
function sweat(scene, c){
  const R = c.rigH ? c.rigH / c.base : 250;
  const d = scene.add.ellipse(R * 0.28, -R * 0.82, R * 0.05, R * 0.075, 0x8ED8FF).setStrokeStyle(R * 0.01, 0x2B2350).setScale(0.2);
  c.add(d);
  scene.tweens.add({ targets: d, scale: 1, duration: 140, ease: "Back.easeOut" });
  scene.tweens.add({ targets: d, x: d.x + R * 0.06, y: d.y + R * 0.16, alpha: 0, delay: 200, duration: 520, ease: "Quad.easeIn", onComplete: () => d.destroy() });
}

// Bintang "PLAK" bergerigi di titik tepukan: muncul cepat, membesar, lalu hilang.
function impact(scene, x, y, U, color = COLOR.kuning){
  const s = scene.add.star(x, y, 9, U * 4, U * 9, color).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(40).setScale(0.3).setAngle(Math.random() * 40);
  const w = scene.add.star(x, y, 9, U * 2, U * 4.5, 0xffffff).setDepth(41).setScale(0.3).setAngle(s.angle);
  scene.tweens.add({ targets: [s, w], scale: 1.15, duration: 90, ease: "Back.easeOut" });
  scene.tweens.add({ targets: [s, w], alpha: 0, scale: 1.4, duration: 220, delay: 150, onComplete: () => { s.destroy(); w.destroy(); } });
}

// Cincin yang melebar (benturan, ketukan).
function ring(scene, x, y, U, color = 0xffffff, r = 3){
  const o = scene.add.circle(x, y, U * r, 0xffffff, 0).setStrokeStyle(U * 0.7, color).setDepth(30);
  scene.tweens.add({ targets: o, scale: 2.4, alpha: 0, duration: 320, ease: "Quad.easeOut", onComplete: () => o.destroy() });
}

// Angka besar yang muncul lalu melayang naik, supaya anak melihat hitungan, bukan hanya mendengar.
function popNumber(scene, x, y, n, U, color = "#FFD23F"){
  scene.events.emit("good", x, y, n); // misi: tanda berhasil untuk sorakan Super L dan combo (lihat cheer.js)
  const t = text(scene, x, y, String(n), U * 11, color).setDepth(45).setScale(0.2);
  scene.tweens.chain({ targets: t, tweens: [
    { scaleX: 1.25, scaleY: 0.85, duration: 120, ease: "Quad.easeOut" },
    { scaleX: 0.9, scaleY: 1.15, duration: 110 },
    { scaleX: 1, scaleY: 1, duration: 140, ease: "Back.easeOut" },
    { y: y - U * 14, alpha: 0, duration: 700, delay: 250, ease: "Quad.easeIn", onComplete: () => t.destroy() }
  ]});
  return t;
}

// ---------- gerak latar ----------
// Bergoyang pelan bolak-balik (pohon, bunga, balon, rumput). Titik putar = titik asal objek.
function sway(scene, obj, deg = 3, dur = 1600){
  obj.setAngle(-deg);
  return scene.tweens.add({ targets: obj, angle: deg, duration: dur * (0.85 + Math.random() * 0.3), yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay: Math.random() * dur });
}

// "Bernapas": memanjang dan memendek bergantian, volume tetap terasa sama.
function breathe(scene, obj, amt = 0.04, dur = 1200, delay = 0){
  const sx = obj.scaleX, sy = obj.scaleY;
  return scene.tweens.add({ targets: obj, scaleY: sy * (1 + amt), scaleX: sx * (1 - amt * 0.6), duration: dur, yoyo: true, repeat: -1,
    ease: "Sine.easeInOut", delay });
}

// Rumput kecil di (x, y) yang bergoyang.
function grass(scene, x, y, U, color = COLOR.hijauTua){
  const g = scene.add.graphics({ x, y });
  g.fillStyle(color, 1);
  g.fillTriangle(-U * 1.6, 0, -U * 0.6, 0, -U * 1.8, -U * 3.2);
  g.fillTriangle(-U * 0.5, 0, U * 0.5, 0, 0, -U * 4.2);
  g.fillTriangle(U * 0.6, 0, U * 1.6, 0, U * 1.9, -U * 3);
  sway(scene, g, 7, 1300);
  return g;
}

// Burung kecil yang sesekali terbang melintas. Bisa disentuh: bercuit dan terbang naik.
function bird(scene, U, y, depth = 2){
  const { W } = unit(scene);
  const dir = Math.random() < 0.5 ? 1 : -1;
  const b = scene.add.container(dir > 0 ? -U * 8 : W + U * 8, y).setDepth(depth);
  const wing = side => {
    const g = scene.add.graphics();
    g.lineStyle(U * 0.9, COLOR.garis, 1);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(side * U * 1.6, -U * 1.3); g.lineTo(side * U * 3.4, -U * 0.4); g.strokePath();
    return g;
  };
  const wl = wing(-1), wr = wing(1);
  const body = scene.add.ellipse(0, U * 0.2, U * 2.2, U * 1.5, 0xFF8A1F).setStrokeStyle(U * 0.4, COLOR.garis);
  b.add([wl, wr, body]);
  scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 170, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  const span = W + U * 16, dur = 9000 + Math.random() * 4000;
  scene.tweens.add({ targets: b, x: b.x + dir * span, duration: dur, onComplete: () => b.destroy() });
  scene.tweens.add({ targets: b, y: y - U * 3, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  b.setSize(U * 10, U * 8).setInteractive();
  b.on("pointerdown", () => {
    sfx.chirp();
    scene.tweens.killTweensOf(b);
    scene.tweens.add({ targets: [wl, wr], scaleY: -0.6, duration: 70, yoyo: true, repeat: -1 });
    scene.tweens.add({ targets: b, y: -U * 12, x: b.x + dir * U * 20, angle: -dir * 20, duration: 900, ease: "Quad.easeIn", onComplete: () => b.destroy() });
  });
  return b;
}

// Daun atau kelopak bunga yang jatuh melayang. Jumlahnya dibatasi supaya tetap ringan.
function leaves(scene, U, opts = {}){
  const { W, H } = unit(scene);
  const cols = opts.colors || [0xFF8A1F, 0x7ED36B, 0xFF8FB1, 0xFFD23F];
  const max = opts.max || 5, bottom = opts.bottom || H;
  let alive = 0;
  const one = () => {
    if (alive >= max) return;
    alive++;
    const x = Math.random() * W, l = scene.add.ellipse(x, -U * 3, U * 1.4, U * 2.4, cols[Math.floor(Math.random() * cols.length)]).setDepth(opts.depth || 3);
    const dur = 7000 + Math.random() * 4000;
    scene.tweens.add({ targets: l, y: bottom - U * (2 + Math.random() * 6), duration: dur, ease: "Sine.easeIn",
      onComplete: () => scene.tweens.add({ targets: l, alpha: 0, duration: 800, onComplete: () => { l.destroy(); alive--; } }) });
    scene.tweens.add({ targets: l, x: x + U * (6 + Math.random() * 6), duration: 1400 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    scene.tweens.add({ targets: l, angle: 160, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  };
  return scene.time.addEvent({ delay: opts.every || 1600, loop: true, callback: one });
}

// Awan yang terus berjalan pelan ke kanan lalu muncul lagi dari kiri. Awan kecil lebih lambat (seolah lebih jauh).
function drifting(scene, clouds, U){
  const { W } = unit(scene);
  if (typeof window !== "undefined" && window.__lite) return; // mode hemat: latar diam
  const tick = (time, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    for (const c of clouds){
      if (!c.active) continue;
      c.x += c.speed * U * dt;
      if (c.x - c.displayWidth / 2 > W) c.x = -c.displayWidth / 2;
    }
  };
  scene.events.on("update", tick);
  scene.events.once("shutdown", () => scene.events.off("update", tick));
}

// ---------- pindah layar: gelembung oranye dan kuning ----------
// Keluar: dua lingkaran tumbuh dari titik sentuh menutup layar. Masuk: lingkaran mengecil membuka layar baru.
function goTo(scene, key, info, x, y){
  if (scene.__going) return false;
  scene.__going = true;
  const { W, H } = unit(scene);
  if (x === undefined){ x = W / 2; y = H / 2; }
  const R = Math.max(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y)) + 10;
  // Penghalang sentuhan selama pindah layar.
  scene.add.zone(0, 0, W, H).setOrigin(0).setDepth(999).setInteractive();
  sfx.swoosh();
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(x, y, R, col).setDepth(1000 + i).setScale(0.001);
    scene.tweens.add({ targets: o, scale: 1, duration: 360, delay: i * 80, ease: "Cubic.easeIn",
      onComplete: i ? () => { scene.game.registry.set("wipe", true); artReady().then(() => scene.scene.isActive() && scene.scene.start(key, info)); } : null });
  });
  return true;
}

function wipeIn(scene){
  scene.__going = false;
  if (!scene.game.registry.get("wipe")) return;
  scene.game.registry.set("wipe", false);
  const { W, H } = unit(scene);
  const R = Math.hypot(W, H) / 2 + 10;
  [COLOR.oranye, COLOR.kuning].forEach((col, i) => {
    const o = scene.add.circle(W / 2, H / 2, R, col).setDepth(1000 + i);
    scene.tweens.add({ targets: o, scale: 0.001, duration: 380, delay: (1 - i) * 90 + 40, ease: "Cubic.easeOut", onComplete: () => o.destroy() });
  });
}

Object.defineProperties(__exp, { rig: { get: () => rig, enumerable: true }, dust: { get: () => dust, enumerable: true }, sparkle: { get: () => sparkle, enumerable: true }, dizzy: { get: () => dizzy, enumerable: true }, sweat: { get: () => sweat, enumerable: true }, impact: { get: () => impact, enumerable: true }, ring: { get: () => ring, enumerable: true }, popNumber: { get: () => popNumber, enumerable: true }, sway: { get: () => sway, enumerable: true }, breathe: { get: () => breathe, enumerable: true }, grass: { get: () => grass, enumerable: true }, bird: { get: () => bird, enumerable: true }, leaves: { get: () => leaves, enumerable: true }, drifting: { get: () => drifting, enumerable: true }, goTo: { get: () => goTo, enumerable: true }, wipeIn: { get: () => wipeIn, enumerable: true } });
},
"src/core/capes.js": function(__exp, __req){
// Warna jubah pahlawan. Enam warna bebas dipilih sejak awal; dua jubah istimewa didapat dari bos:
// jubah emas dari Raja Nyamuk (bos ke-2) dan jubah pelangi dari Robot Karat (bos ke-3).
// Teksturnya dibuat di art.js (kidCape_<key>, marsCape_<key>). Simpanan: d.cape = indeks jubah yang dipakai.
const { data, saveNow } = __req("src/core/progress.js");

const CAPES = [
  { key: "oranye", name: "jubah oranye", col: 0xFF8A1F },
  { key: "merah", name: "jubah merah", col: 0xFF5A5A },
  { key: "merahMuda", name: "jubah merah muda", col: 0xFF8FB1 },
  { key: "ungu", name: "jubah ungu", col: 0xA879F0 },
  { key: "biru", name: "jubah biru", col: 0x2F7BEA },
  { key: "hijau", name: "jubah hijau", col: 0x4FA84A },
  { key: "emas", name: "jubah emas", col: 0xFFD23F, boss: 2 },
  { key: "pelangi", name: "jubah pelangi", col: 0x7ED36B, boss: 3 }
];
// boss: jumlah bos yang harus dikalahkan dulu (d.boss).
const ownedCapes = d => CAPES.map((c, i) => i).filter(i => !CAPES[i].boss || (d.boss || 0) >= CAPES[i].boss);
const wornCape = game => { const d = data(game); const i = d && Number.isInteger(d.cape) ? d.cape : 0; return d && ownedCapes(d).includes(i) ? i : 0; };
function setCape(game, i){ const d = data(game); d.cape = i; saveNow(game); }
const capeKey = (type, i) => (type === "kid" ? "kidCape" : "marsCape") + (i > 0 ? "_" + CAPES[i].key : "");

Object.defineProperties(__exp, { CAPES: { get: () => CAPES, enumerable: true }, ownedCapes: { get: () => ownedCapes, enumerable: true }, wornCape: { get: () => wornCape, enumerable: true }, setCape: { get: () => setCape, enumerable: true }, capeKey: { get: () => capeKey, enumerable: true } });
},
"src/core/progress.js": function(__exp, __req){
// Menyimpan hasil satu ronde: bintang, tingkat kesulitan adaptif, dan jumlah kemenangan.
const { save, unlockedDecor } = __req("src/core/save.js");
const { createTracker, record } = __req("src/core/difficulty.js");
const { stickerCount } = __req("src/core/stickers.js");
const { recordLevel, unlockedLevel, tierOfLevel, paramsFor } = __req("src/core/levels.js");

function data(game){ return game.registry.get("save"); }

// result: "win" | "fail" | "ok" (ok = tidak mengubah tingkat). stars: 1 sampai 3.
function finishRound(game, mission, stars, result){
  const d = data(game);
  const L = playLevel(game, mission);
  const before = unlockedDecor(d.stars), stickersBefore = stickerCount(d.levels);
  // Anak kecil tidak boleh terjebak: kalau level yang sama belum berhasil dua kali berturut-turut, yang kedua dihitung lulus.
  const fails = game.registry.get("fails") || {}, key = mission + L;
  let res = result;
  if (result === "fail"){ fails[key] = (fails[key] || 0) + 1; if (fails[key] >= 2){ res = "ok"; fails[key] = 0; } }
  else fails[key] = 0;
  game.registry.set("fails", fails);
  const unlocked = recordLevel(d.levels[mission], L, stars, res);
  // Tingkat ikut level tertinggi yang terbuka (dipakai simpanan lama dan uji).
  d.tiers[mission] = tierOfLevel(unlockedLevel(d.levels[mission]));
  d.stars += stars;
  d.wins[mission] += 1;
  // Mode Jagoan: catat waktu ronde dan rekor pribadi per level (detik, makin cepat makin baik).
  const st = game.registry.get("roundStart");
  game.registry.set("lastRecord", null);
  if (mode(d) === "jagoan" && st && st.mission === mission && timed(mission)){
    const secs = Math.max(1, Math.round((Date.now() - st.t) / 1000)), key = mission + L, best = d.best[key] || 0;
    const record = res !== "fail" && (!best || secs < best);
    if (record) d.best[key] = secs;
    game.registry.set("lastRecord", { mission, level: L, secs, best, record });
  }
  save(d);
  return { level: L, unlocked, changed: unlocked ? 1 : 0, stars, passed: res !== "fail", newDecor: unlockedDecor(d.stars) > before,
    newSticker: stickerCount(d.levels) > stickersBefore ? stickersBefore : -1 };
}

// Level yang sedang dimainkan: yang dipilih di peta level, atau level terbaru yang terbuka.
function playLevel(game, mission){
  const p = game.registry.get("play"), d = data(game);
  const top = unlockedLevel(d.levels[mission]);
  const L = p && p.mission === mission ? p.level : top;
  return Math.max(1, Math.min(top, L | 0 || 1));
}

// Dipanggil di awal setiap misi: tentukan level, tingkat, dan parameternya.
function setupLevel(scene, mission, TIERS, step){
  const L = playLevel(scene.game, mission);
  scene.game.registry.set("play", { mission, level: L });
  scene.game.registry.set("roundStart", { mission, t: Date.now() });
  // Mode tantangan dari area orang tua: Kecil memakai aturan dua level lebih mudah, Jagoan dua level lebih sulit.
  const eff = Math.max(1, Math.min(10, L + MODE_SHIFT[mode(data(scene.game))]));
  const { tier, P } = paramsFor(TIERS, eff, step);
  scene.level = L; scene.tier = tier; scene.P = P;
  return P;
}

const MODE_SHIFT = { kecil: -2, biasa: 0, jagoan: 2 };
const mode = d => (d && d.settings && MODE_SHIFT[d.settings.mode] !== undefined) ? d.settings.mode : "biasa";
const modeOf = game => mode(data(game));
// Permainan kreatif (mewarnai, menggambar) tidak diberi stopwatch.
const timed = m => m !== "warna" && m !== "gambar";

function saveNow(game){ save(data(game)); }

Object.defineProperties(__exp, { data: { get: () => data, enumerable: true }, finishRound: { get: () => finishRound, enumerable: true }, playLevel: { get: () => playLevel, enumerable: true }, setupLevel: { get: () => setupLevel, enumerable: true }, MODE_SHIFT: { get: () => MODE_SHIFT, enumerable: true }, mode: { get: () => mode, enumerable: true }, modeOf: { get: () => modeOf, enumerable: true }, timed: { get: () => timed, enumerable: true }, saveNow: { get: () => saveNow, enumerable: true } });
},
"src/core/save.js": function(__exp, __req){
// Simpanan progres di perangkat (localStorage). Tidak ada data anak yang dikirim ke mana pun.
const { clamp } = __req("src/core/difficulty.js");
const { LEVELS, emptyLevels, levelsFromTier } = __req("src/core/levels.js");
const { cleanAlbum } = __req("src/core/stickers.js");

const KEY = "sm2";
// Semua misi di Kota Jeruk. Urutan ini juga urutan rumah di kota.
const MISSIONS = ["nyamuk", "bola", "musik", "balon", "makan", "bebek", "kereta", "terbang", "dapur", "tiru", "jejak", "gigi", "umpet", "warna", "gambar", "puzzle", "pola", "kartu", "lari", "labirin"];
const each = f => Object.fromEntries(MISSIONS.map(m => [m, f(m)]));
const DEFAULTS = () => ({
  v: 1,
  stars: 0,
  tiers: each(() => 1),
  wins: each(() => 0),
  track: each(() => ({ wins: 0, fails: 0 })),
  levels: each(() => emptyLevels()),
  album: [],
  albumSeen: 0,
  settings: { sfx: true, music: true, voice: true, english: false, hero: "mars", mode: "biasa", rest: true },
  // Peta petualangan: peti hadiah yang sudah dibuka, bos mini yang sudah dikalahkan, rekor waktu pribadi (detik).
  chests: 0,
  boss: 0,
  best: {},
  hat: 0,          // topi yang dipakai (0 = tanpa topi, n = topi ke n-1 di hats.js)
  cape: 0,         // warna jubah (indeks di capes.js; 0 = oranye)
  openSeen: null   // tempat bermain yang sudah anak lihat terbuka (null = belum dicatat; diisi diam-diam pertama kali)
});

// Bersihkan data apa pun yang dibaca, supaya data rusak tidak membuat game macet.
function sanitize(raw){
  const d = DEFAULTS();
  if (!raw || typeof raw !== "object") return d;
  const n = x => (Number.isFinite(Number(x)) && Number(x) >= 0) ? Math.floor(Number(x)) : 0;
  d.stars = Math.min(n(raw.stars), 99999);
  for (const m of MISSIONS){
    if (raw.tiers) d.tiers[m] = clamp(raw.tiers[m]);
    if (raw.wins) d.wins[m] = n(raw.wins[m]);
    // Bintang terbaik per level. Simpanan lama tanpa level: buka level sesuai tingkat yang sudah dicapai.
    if (raw.levels && Array.isArray(raw.levels[m])) for (let i = 0; i < LEVELS; i++) d.levels[m][i] = Math.min(3, n(raw.levels[m][i]));
    else if (raw.tiers) d.levels[m] = levelsFromTier(d.tiers[m]);
    if (raw.track && raw.track[m]){
      d.track[m].wins = Math.min(n(raw.track[m].wins), 2);
      d.track[m].fails = Math.min(n(raw.track[m].fails), 1);
    }
  }
  d.album = cleanAlbum(raw.album);
  d.albumSeen = Math.min(n(raw.albumSeen), 999);
  if (raw.settings) for (const k of ["sfx", "music", "voice", "english", "rest"]) if (typeof raw.settings[k] === "boolean") d.settings[k] = raw.settings[k];
  if (raw.settings && raw.settings.hero === "kid") d.settings.hero = "kid";
  if (raw.settings && ["kecil", "biasa", "jagoan"].includes(raw.settings.mode)) d.settings.mode = raw.settings.mode;
  d.chests = Math.min(n(raw.chests), 999);
  d.boss = Math.min(n(raw.boss), 999);
  d.hat = Math.min(n(raw.hat), 20);
  d.cape = Math.min(n(raw.cape), 20);
  if (Array.isArray(raw.openSeen)) d.openSeen = MISSIONS.filter(m => raw.openSeen.includes(m));
  if (raw.best && typeof raw.best === "object") for (const [k, v] of Object.entries(raw.best).slice(0, 400)) if (/^[a-z]+\d{1,2}[a-z]?$/.test(k) && n(v) > 0) d.best[k] = Math.min(n(v), 9999);
  return d;
}

function load(storage){
  storage = storage || safeStorage();
  try { return sanitize(JSON.parse(storage.getItem(KEY) || "null")); }
  catch (e) { return DEFAULTS(); }
}

function save(data, storage){
  storage = storage || safeStorage();
  try { storage.setItem(KEY, JSON.stringify(sanitize(data))); return true; }
  catch (e) { return false; }
}

function reset(storage){
  storage = storage || safeStorage();
  try { storage.removeItem(KEY); } catch (e) {}
  return DEFAULTS();
}

function safeStorage(){
  try { const s = globalThis.localStorage; s.getItem("x"); return s; }
  catch (e) {
    const mem = {};
    return { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
  }
}

// Hadiah kota: setiap N bintang membuka satu hiasan baru di Kota Jeruk.
const DECOR_EVERY = 5;
const DECOR = ["pohon jeruk", "tumpukan jeruk", "balon", "bunga", "pohon jeruk", "pelangi", "balon", "bunga"];
function unlockedDecor(stars){ return Math.min(DECOR.length, Math.floor(stars / DECOR_EVERY)); }

Object.defineProperties(__exp, { MISSIONS: { get: () => MISSIONS, enumerable: true }, DEFAULTS: { get: () => DEFAULTS, enumerable: true }, sanitize: { get: () => sanitize, enumerable: true }, load: { get: () => load, enumerable: true }, save: { get: () => save, enumerable: true }, reset: { get: () => reset, enumerable: true }, DECOR_EVERY: { get: () => DECOR_EVERY, enumerable: true }, DECOR: { get: () => DECOR, enumerable: true }, unlockedDecor: { get: () => unlockedDecor, enumerable: true } });
},
"src/core/difficulty.js": function(__exp, __req){
// Tingkat kesulitan adaptif. Murni logika supaya bisa diuji di node.
// Aturan GDD: 3 keberhasilan beruntun -> naik satu tingkat; 2 kegagalan beruntun -> turun satu tingkat.
const MIN_TIER = 1;
const MAX_TIER = 5;

function createTracker(tier){
  return { tier: clamp(tier || 1), wins: 0, fails: 0 };
}

// result: "win" (ronde selesai dengan baik) atau "fail" (ronde terasa berat: banyak yang lolos).
// Mengembalikan { tier, changed: -1|0|1 }.
function record(tracker, result){
  let changed = 0;
  if (result === "win"){
    tracker.wins++; tracker.fails = 0;
    if (tracker.wins >= 3 && tracker.tier < MAX_TIER){ tracker.tier++; tracker.wins = 0; changed = 1; }
  } else if (result === "fail"){
    tracker.fails++; tracker.wins = 0;
    if (tracker.fails >= 2 && tracker.tier > MIN_TIER){ tracker.tier--; tracker.fails = 0; changed = -1; }
  }
  return { tier: tracker.tier, changed };
}

function clamp(t){
  t = Math.round(Number(t) || 1);
  return Math.max(MIN_TIER, Math.min(MAX_TIER, t));
}

Object.defineProperties(__exp, { MIN_TIER: { get: () => MIN_TIER, enumerable: true }, MAX_TIER: { get: () => MAX_TIER, enumerable: true }, createTracker: { get: () => createTracker, enumerable: true }, record: { get: () => record, enumerable: true }, clamp: { get: () => clamp, enumerable: true } });
},
"src/core/levels.js": function(__exp, __req){
// Level per permainan: 10 level, terbuka satu per satu. Murni logika supaya bisa diuji di node.
// Level 1-2 memakai tingkat 1, level 3-4 tingkat 2, dan seterusnya. Level genap adalah versi "naik sedikit"
// dari level ganjil sebelumnya (fungsi step dari tiap misi), jadi kesulitan naik pelan dan rata.
const LEVELS = 10;
const tierOfLevel = L => Math.min(5, Math.max(1, Math.ceil(L / 2)));

// Bintang terbaik per level (0 = belum lulus). Level yang bisa dimainkan: semua yang sudah lulus + satu berikutnya.
function unlockedLevel(best){
  let n = 1;
  for (let i = 0; i < LEVELS; i++){ if ((best && best[i]) > 0) n = Math.min(LEVELS, i + 2); else break; }
  return n;
}

function emptyLevels(){ return Array(LEVELS).fill(0); }

// Simpanan lama hanya punya tingkat 1-5. Level sebelum tingkat itu dianggap lulus dengan 1 bintang.
function levelsFromTier(tier){
  const b = emptyLevels();
  for (let i = 0; i < (tier - 1) * 2 && i < LEVELS; i++) b[i] = 1;
  return b;
}

// Parameter satu level dari tabel tingkat misi.
function paramsFor(TIERS, L, step){
  const tier = tierOfLevel(L);
  const base = { ...TIERS[tier - 1] };
  return { tier, P: (L % 2 === 0 && step) ? step(base, tier) : base };
}

// Mencatat hasil satu level. Lulus kalau hasilnya bukan "fail". Mengembalikan level yang baru terbuka (0 bila tidak ada).
function recordLevel(best, L, stars, result){
  const before = unlockedLevel(best);
  if (result !== "fail") best[L - 1] = Math.max(best[L - 1] || 0, Math.max(1, Math.min(3, stars)));
  const after = unlockedLevel(best);
  return after > before ? after : 0;
}

Object.defineProperties(__exp, { LEVELS: { get: () => LEVELS, enumerable: true }, tierOfLevel: { get: () => tierOfLevel, enumerable: true }, unlockedLevel: { get: () => unlockedLevel, enumerable: true }, emptyLevels: { get: () => emptyLevels, enumerable: true }, levelsFromTier: { get: () => levelsFromTier, enumerable: true }, paramsFor: { get: () => paramsFor, enumerable: true }, recordLevel: { get: () => recordLevel, enumerable: true } });
},
"src/core/stickers.js": function(__exp, __req){
// Album Stiker: hadiah yang bisa dimainkan. Setiap level yang pertama kali lulus memberi satu stiker baru (urutan tetap).
// Tidak ada kotak misteri, hitung mundur, atau pembelian: stiker hanya untuk ditempel dan dimainkan di papan.
// Murni logika supaya bisa diuji di node.
const STICKERS = [
  { k: "catOrange", h: "catOrangeHappy", a: "cat", n: "Kucing oranye" },
  { k: "duck", h: "duckHappy", a: "duck", n: "Bebek" },
  { k: "fruit_jeruk", a: "fruit", n: "Jeruk" },
  { k: "ball", a: "ball", n: "Bola" },
  { k: "balloon_merah", a: "balloon", n: "Balon merah" },
  { k: "butterfly", a: "fly", n: "Kupu-kupu" },
  { k: "sun", a: "spin", n: "Matahari" },
  { k: "catWhite", h: "catWhiteHappy", a: "cat", n: "Kucing putih" },
  { k: "engine", a: "engine", n: "Kereta" },
  { k: "fruit_apel", a: "fruit", n: "Apel" },
  { k: "shape_bintang", a: "spin", n: "Bintang" },
  { k: "balloon_biru", a: "balloon", n: "Balon biru" },
  { k: "tree", a: "tree", n: "Pohon jeruk" },
  { k: "catBlack", h: "catBlackHappy", a: "cat", n: "Kucing hitam" },
  { k: "fruit_pisang", a: "fruit", n: "Pisang" },
  { k: "cloud", a: "cloud", n: "Awan" },
  { k: "shape_hati", a: "spin", n: "Hati" },
  { k: "balloon_kuning", a: "balloon", n: "Balon kuning" },
  { k: "fruit_anggur", a: "fruit", n: "Anggur" },
  { k: "mars", h: "marsHappy", a: "cat", n: "Super Mars" },
  { k: "balloon_hijau", a: "balloon", n: "Balon hijau" },
  { k: "fruit_pir", a: "fruit", n: "Pir" },
  { k: "shape_lingkaran", a: "spin", n: "Lingkaran" },
  { k: "balloon_ungu", a: "balloon", n: "Balon ungu" },
  { k: "kid", a: "kid", n: "Super L" },
  { k: "shape_kotak", a: "spin", n: "Kotak" },
  { k: "balloon_oranye", a: "balloon", n: "Balon oranye" }
];
// Stiker tambahan supaya hadiah tidak berhenti setelah 27 level. Urutan dicampur supaya tiap stiker baru terasa berbeda.
const BENTUK = { lingkaran: "Lingkaran", bintang: "Bintang", hati: "Hati", kotak: "Kotak" };
const WARNA = [["biru", "biru"], ["hijau", "hijau"], ["merah", "merah"], ["kuning", "kuning"], ["ungu", "ungu"]];
const extra = [
  [{ k: "mosquito", h: "mosquitoDizzy", a: "fly", n: "Nyamuk lucu" }, { k: "houseNyamuk", a: "spin", n: "Rumah Nyamuk" }, { k: "crateBlue", a: "ball", n: "Peti biru" }, { k: "storm", h: "stormDizzy", a: "cloud", n: "Awan petir" }],
  [{ k: "marsWow", h: "marsHappy", a: "cat", n: "Mars kaget" }, { k: "houseBola", a: "spin", n: "Rumah Bola" }, { k: "crateGreen", a: "ball", n: "Peti hijau" }, { k: "duckWow", h: "duckHappy", a: "duck", n: "Bebek kaget" }],
  [{ k: "houseBalon", a: "spin", n: "Rumah Balon" }, { k: "cratePink", a: "ball", n: "Peti merah muda" }, { k: "houseBebek", a: "spin", n: "Rumah Bebek" }, { k: "crateYellow", a: "ball", n: "Peti kuning" }],
  [{ k: "houseKereta", a: "spin", n: "Rumah Kereta" }, { k: "houseTerbang", a: "spin", n: "Rumah Terbang" }, { k: "houseDapur", a: "spin", n: "Rumah Dapur" }, { k: "houseJejak", a: "spin", n: "Rumah Jejak" }]
];
const shapes = [];
for (const [w, wn] of WARNA) for (const b of Object.keys(BENTUK)) shapes.push({ k: `shapeC_${b}_${w}`, a: "spin", n: `${BENTUK[b]} ${wn}` });
// Satu barang istimewa, lalu beberapa bentuk warna, bergantian.
for (let i = 0; i < 16 || shapes.length; i++){
  const row = extra[(i / 4) | 0];
  if (row && row[i % 4]) STICKERS.push(row[i % 4]);
  STICKERS.push(...shapes.splice(0, row && row[i % 4] ? 1 : 2));
  if (!row && !shapes.length) break;
}
const MAX_PLACED = 40;

// Jumlah stiker yang sudah didapat = jumlah level yang sudah lulus di semua permainan (paling banyak sebanyak stiker).
function stickerCount(levels){
  let n = 0;
  for (const m in levels) for (const s of levels[m] || []) if (s > 0) n++;
  return Math.min(STICKERS.length, n);
}

// Stiker yang ditempel: indeks stiker, letak (bagian dari lebar/tinggi papan), besar dan kemiringan.
function cleanAlbum(raw){
  if (!Array.isArray(raw)) return [];
  const num = (v, lo, hi, def) => { v = Number(v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : def; };
  return raw.slice(-MAX_PLACED).filter(p => p && Number.isInteger(p.i) && p.i >= 0 && p.i < STICKERS.length)
    .map(p => ({ i: p.i, x: num(p.x, 0, 1, 0.5), y: num(p.y, 0, 1, 0.5), s: num(p.s, 0.6, 1.6, 1), r: num(p.r, -30, 30, 0) }));
}

Object.defineProperties(__exp, { STICKERS: { get: () => STICKERS, enumerable: true }, MAX_PLACED: { get: () => MAX_PLACED, enumerable: true }, stickerCount: { get: () => stickerCount, enumerable: true }, cleanAlbum: { get: () => cleanAlbum, enumerable: true } });
},
"src/core/hats.js": function(__exp, __req){
// Topi hadiah dari peti harta. Digambar sendiri dengan Graphics dalam satuan tokoh (tinggi tokoh = 250),
// titik (0,0) = dasar topi di puncak kepala. Beberapa topi punya bagian yang bergerak (baling-baling, telinga kelinci).
const { data, saveNow } = __req("src/core/progress.js");
const { wornCape } = __req("src/core/capes.js");

const L = 0x2B2350, W5 = 5;
const HATS = [
  { key: "pesta", name: "topi pesta" },
  { key: "baling", name: "topi baling-baling" },
  { key: "bunga", name: "mahkota bunga" },
  { key: "koboi", name: "topi koboi" },
  { key: "koki", name: "topi koki" },
  { key: "penyihir", name: "topi penyihir" },
  { key: "kelinci", name: "telinga kelinci" },
  { key: "mahkota", name: "mahkota raja", boss: true }
];
const CHEST_HATS = HATS.filter(h => !h.boss);

// Topi yang sudah dimiliki: satu dari setiap peti yang dibuka, mahkota dari mengalahkan bos.
function ownedHats(d){
  const out = CHEST_HATS.slice(0, Math.min(CHEST_HATS.length, d.chests || 0)).map(h => HATS.indexOf(h));
  if ((d.boss || 0) > 0) out.push(HATS.findIndex(h => h.boss));
  return out;
}
// Peti ke-n (mulai 1) memberi topi ini; setelah semua topi didapat, peti memberi kilau saja (null).
const hatFromChest = n => n >= 1 && n <= CHEST_HATS.length ? HATS.indexOf(CHEST_HATS[n - 1]) : null;
const wornHat = game => { const d = data(game); return d && d.hat > 0 && ownedHats(d).includes(d.hat - 1) ? d.hat - 1 : -1; };
function setWorn(game, idx){ const d = data(game); d.hat = idx >= 0 ? idx + 1 : 0; saveNow(game); }
// Ganti ke topi berikutnya yang dimiliki (lalu tanpa topi). Hasil: indeks topi baru atau -1.
function nextHat(game){
  const d = data(game), own = ownedHats(d), cur = wornHat(game);
  const k = own.indexOf(cur), nx = k < 0 ? (own.length ? own[0] : -1) : (k + 1 < own.length ? own[k + 1] : -1);
  setWorn(game, nx);
  return nx;
}

// Membuat gambar topi. Hasilnya Container; .anim(t) dipanggil setiap bingkai untuk bagian yang bergerak.
function drawHat(scene, idx){
  const c = scene.add.container(0, 0), g = scene.add.graphics();
  c.add(g); c.anim = null;
  const key = HATS[idx] && HATS[idx].key;
  g.lineStyle(W5, L, 1);
  if (key === "pesta"){
    g.fillStyle(0xFF8FB1, 1); g.fillTriangle(-34, 4, 34, 4, 4, -92); g.strokeTriangle(-34, 4, 34, 4, 4, -92);
    g.fillStyle(0xFFD23F, 1); g.fillTriangle(-21, -30, 23, -30, 12, -56); g.fillTriangle(-30, -6, 31, -6, 25, -18);
    g.fillStyle(0x5BC0F8, 1); [[-12, -12], [14, -40], [2, -70]].forEach(([x, y]) => g.fillCircle(x, y, 5));
    const pom = scene.add.circle(4, -96, 12, 0xFFD23F).setStrokeStyle(W5, L); c.add(pom);
    c.anim = t => { pom.setScale(1 + Math.sin(t * 9) * 0.08); };
  } else if (key === "baling"){
    g.fillStyle(0x5BC0F8, 1); g.slice(0, 4, 40, Math.PI, 0, false); g.fillPath();
    g.beginPath(); g.arc(0, 4, 40, Math.PI, 0, false); g.strokePath(); g.lineBetween(-40, 4, 40, 4);
    g.fillStyle(0xFFD23F, 1); g.slice(0, 4, 40, Math.PI * 1.33, Math.PI * 1.66, false); g.fillPath();
    g.fillStyle(0xFF5A5A, 1); g.slice(0, 4, 40, Math.PI, Math.PI * 1.33, false); g.fillPath();
    g.slice(0, 4, 40, Math.PI * 1.66, Math.PI * 2, false); g.fillPath();
    g.lineStyle(W5, L, 1); g.beginPath(); g.arc(0, 4, 40, Math.PI, 0, false); g.strokePath();
    g.fillStyle(L, 1); g.fillRect(-3, -50, 6, 16);
    const prop = scene.add.graphics(); prop.y = -52; c.add(prop);
    prop.fillStyle(0xFF8A1F, 1); prop.lineStyle(4, L, 1);
    prop.fillEllipse(-26, 0, 50, 13); prop.strokeEllipse(-26, 0, 50, 13); prop.fillEllipse(26, 0, 50, 13); prop.strokeEllipse(26, 0, 50, 13);
    prop.fillStyle(0xFFD23F, 1); prop.fillCircle(0, 0, 7); prop.strokeCircle(0, 0, 7);
    c.anim = t => { prop.scaleX = Math.cos(t * 16); };
  } else if (key === "bunga"){
    g.lineStyle(7, 0x4FA84A, 1); g.beginPath(); g.arc(0, 30, 52, Math.PI * 1.12, Math.PI * 1.88, false); g.strokePath();
    const cols = [0xFF8FB1, 0xFFD23F, 0xA879F0, 0xFF8A1F, 0x5BC0F8];
    const fl = [];
    cols.forEach((col, k) => {
      const a = Math.PI * (1.16 + k * 0.17), x = Math.cos(a) * 52, y = 30 + Math.sin(a) * 52;
      const f = scene.add.container(x, y), fg = scene.add.graphics();
      fg.fillStyle(col, 1); fg.lineStyle(3.5, L, 1);
      for (let p = 0; p < 5; p++){ const q = p * Math.PI * 0.4; fg.fillCircle(Math.cos(q) * 9, Math.sin(q) * 9, 8); fg.strokeCircle(Math.cos(q) * 9, Math.sin(q) * 9, 8); }
      fg.fillStyle(0xFFF4E0, 1); fg.fillCircle(0, 0, 7); fg.strokeCircle(0, 0, 7);
      f.add(fg); c.add(f); fl.push(f);
    });
    c.anim = t => fl.forEach((f, k) => { f.angle = Math.sin(t * 2.2 + k) * 14; });
  } else if (key === "koboi"){
    g.fillStyle(0xB5703A, 1); g.fillEllipse(0, 0, 130, 26); g.strokeEllipse(0, 0, 130, 26);
    g.fillRoundedRect(-34, -52, 68, 54, 18); g.strokeRoundedRect(-34, -52, 68, 54, 18);
    g.fillStyle(0xFF5A5A, 1); g.fillRect(-34, -14, 68, 11); g.lineBetween(-34, -14, 34, -14); g.lineBetween(-34, -3, 34, -3);
    const st = scene.add.star(0, -30, 5, 6, 13, 0xFFD23F).setStrokeStyle(3, L); c.add(st);
    c.anim = t => { st.angle = Math.sin(t * 3) * 12; };
  } else if (key === "koki"){
    g.fillStyle(0xffffff, 1);
    [[-24, -46, 26], [24, -46, 26], [0, -64, 30]].forEach(([x, y, r]) => { g.fillCircle(x, y, r); g.strokeCircle(x, y, r); });
    g.fillRect(-36, -40, 72, 44); g.strokeRect(-36, -40, 72, 44);
    g.fillStyle(0xffffff, 1); [[-24, -46, 22], [24, -46, 22], [0, -62, 26]].forEach(([x, y, r]) => g.fillCircle(x, y, r));
    g.lineStyle(3, 0xC9CFDA, 1); g.lineBetween(-14, -30, -14, 0); g.lineBetween(14, -30, 14, 0);
    c.anim = t => { g.scaleY = 1 + Math.sin(t * 4) * 0.04; };
  } else if (key === "penyihir"){
    g.fillStyle(0xA879F0, 1); g.fillEllipse(0, 0, 120, 24); g.strokeEllipse(0, 0, 120, 24);
    g.fillTriangle(-38, -2, 38, -2, 18, -110); g.strokeTriangle(-38, -2, 38, -2, 18, -110);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-36, -18, 70, 12); g.strokeRect(-36, -18, 70, 12);
    const s1 = scene.add.star(2, -52, 5, 5, 11, 0xFFD23F).setStrokeStyle(3, L), s2 = scene.add.star(16, -82, 5, 3, 7, 0xffffff).setStrokeStyle(2.5, L);
    c.add([s1, s2]);
    c.anim = t => { s1.setScale(1 + Math.sin(t * 5) * 0.2); s2.setAlpha(0.6 + Math.sin(t * 7) * 0.4); };
  } else if (key === "kelinci"){
    const ear = side => {
      const e = scene.add.container(side * 22, 4), eg = scene.add.graphics();
      eg.fillStyle(0xffffff, 1); eg.lineStyle(W5, L, 1); eg.fillEllipse(0, -46, 30, 92); eg.strokeEllipse(0, -46, 30, 92);
      eg.fillStyle(0xFF8FB1, 1); eg.fillEllipse(0, -46, 14, 66);
      e.add(eg); c.add(e); return e;
    };
    const a = ear(-1), b = ear(1);
    g.fillStyle(0xFF8FB1, 1); g.fillRoundedRect(-44, -4, 88, 12, 6); g.strokeRoundedRect(-44, -4, 88, 12, 6);
    c.bringToTop(g);
    c.anim = t => { a.angle = -10 + Math.sin(t * 3.4) * 9; b.angle = 10 + Math.sin(t * 3.4 + 1.3) * 9; };
  } else if (key === "mahkota"){
    g.fillStyle(0xFFD23F, 1);
    g.beginPath(); g.moveTo(-40, 4); g.lineTo(-44, -44); g.lineTo(-22, -20); g.lineTo(0, -56); g.lineTo(22, -20); g.lineTo(44, -44); g.lineTo(40, 4); g.closePath(); g.fillPath(); g.strokePath();
    g.fillStyle(0xFF5A5A, 1); g.fillCircle(0, -14, 8); g.strokeCircle(0, -14, 8);
    g.fillStyle(0x5BC0F8, 1); g.fillCircle(-26, -6, 6); g.fillCircle(26, -6, 6);
    const shine = scene.add.star(-30, -36, 4, 2, 9, 0xffffff); c.add(shine);
    c.anim = t => { const k = (t * 0.7) % 1; shine.setAlpha(k < 0.3 ? Math.sin(k / 0.3 * Math.PI) : 0); shine.angle = t * 90; };
  }
  return c;
}

// Topi kecil sebagai ikon tombol (ukuran h piksel).
function hatIcon(scene, idx, h){
  const c = drawHat(scene, idx); c.setScale(h / 120);
  const tick = (time) => { if (c.active && c.anim) c.anim(time / 1000); };
  scene.events.on("update", tick); c.once("destroy", () => scene.events.off("update", tick));
  return c;
}

// Pasang baju pahlawan yang sedang dipakai: topi (kalau ada) dan warna jubah. Dipanggil otomatis oleh rig() untuk pahlawan.
function wearHat(scene, c){
  const i = wornHat(scene.game);
  c.setHat(i >= 0 ? drawHat(scene, i) : null);
  if (c.setCape) c.setCape(wornCape(scene.game));
  return i;
}
// Lepas semua (untuk tokoh yang bukan pahlawan, misalnya setelah anak mengganti pahlawan di Home).
function takeOff(c){ c.setHat(null); if (c.setCape) c.setCape(0); }

Object.defineProperties(__exp, { HATS: { get: () => HATS, enumerable: true }, ownedHats: { get: () => ownedHats, enumerable: true }, hatFromChest: { get: () => hatFromChest, enumerable: true }, wornHat: { get: () => wornHat, enumerable: true }, setWorn: { get: () => setWorn, enumerable: true }, nextHat: { get: () => nextHat, enumerable: true }, drawHat: { get: () => drawHat, enumerable: true }, hatIcon: { get: () => hatIcon, enumerable: true }, wearHat: { get: () => wearHat, enumerable: true }, takeOff: { get: () => takeOff, enumerable: true } });
},
"src/core/hero.js": function(__exp, __req){
// Jagoan yang dimainkan anak: Super Mars (kucing) atau Super L. Dipilih di Home, tersimpan di perangkat.
// Misi aksi memakai heroType untuk tokoh utama dan buddyType untuk teman yang menyemangati.
const { data, saveNow } = __req("src/core/progress.js");

// ?jagoan=kid atau ?jagoan=mars di alamat uji memaksa pilihan tanpa mengubah simpanan.
const FORCED = typeof location !== "undefined" ? new URLSearchParams(location.search).get("jagoan") : null;
function heroType(scene){
  if (FORCED === "kid" || FORCED === "mars") return FORCED;
  const d = data(scene.game);
  return d && d.settings && d.settings.hero === "kid" ? "kid" : "mars";
}
const buddyType = scene => heroType(scene) === "kid" ? "mars" : "kid";
const isKidHero = scene => heroType(scene) === "kid";
// Nama lengkap dan nama pendek untuk kalimat ("Super Mars mau lari", "Mars akan melompat").
const heroName = scene => isKidHero(scene) ? "Super L" : "Super Mars";
const heroShort = scene => isKidHero(scene) ? "Super L" : "Mars";
const heroFaceKey = (scene, face = "happy") => isKidHero(scene) ? (face === "happy" ? "kidHeadHappy" : "kidHead") : (face === "happy" ? "marsHeadHappy" : "marsHead");

function setHero(game, type){
  const d = data(game);
  if (!d) return;
  d.settings.hero = type === "kid" ? "kid" : "mars";
  saveNow(game);
}

Object.defineProperties(__exp, { heroType: { get: () => heroType, enumerable: true }, buddyType: { get: () => buddyType, enumerable: true }, isKidHero: { get: () => isKidHero, enumerable: true }, heroName: { get: () => heroName, enumerable: true }, heroShort: { get: () => heroShort, enumerable: true }, heroFaceKey: { get: () => heroFaceKey, enumerable: true }, setHero: { get: () => setHero, enumerable: true } });
},
"src/core/fpsmeter.js": function(__exp, __req){
// Alat ukur untuk orang tua: ?fps=1 menampilkan kotak kecil di pojok kiri bawah berisi kelancaran (FPS sekarang dan
// paling rendah dalam 5 detik terakhir), waktu muat, layar yang sedang tampil, mode gambar, dan mode hemat.
// Tanpa ?fps=1, berkas ini hanya mencatat waktu muat dan tidak menampilkan apa pun.
const { isLite } = __req("src/core/party.js");

const marks = [];
// Dicatat sejak halaman mulai dibuka (performance.now() dihitung dari awal navigasi).
function markLoad(label){ marks.push([label, performance.now() / 1000]); }

function fpsMeter(game){
  if (new URLSearchParams(location.search).get("fps") !== "1") return;
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:20;pointer-events:none;font:bold 12px/1.35 system-ui,sans-serif;" +
    "color:#fff;background:rgba(31,26,61,.78);padding:6px 8px;border-radius:8px;white-space:pre;max-width:60vw";
  document.body.appendChild(box);
  // Gambar yang diminta sebelum selesai dimuat (seharusnya tidak pernah ada) ikut ditampilkan.
  const missing = new Set();
  game.events.once("ready", () => {
    const tm = game.textures, get = tm.get.bind(tm);
    tm.get = key => { if (typeof key === "string" && key && !tm.exists(key) && !key.startsWith("__")) missing.add(key); return get(key); };
  });
  const hist = [];
  let last = performance.now(), frames = 0, worstFrame = 0, prev = performance.now();
  const tick = () => {
    const now = performance.now();
    worstFrame = Math.max(worstFrame, now - prev); prev = now; frames++;
    if (now - last >= 500){
      const fps = frames * 1000 / (now - last);
      hist.push(fps); if (hist.length > 10) hist.shift();
      const low = Math.min(...hist);
      const sc = game.scene.getScenes(true)[0];
      const gl = game.renderer && game.renderer.type === Phaser.WEBGL ? "WebGL" : "Canvas";
      const color = low >= 50 ? "#7ED36B" : low >= 35 ? "#FFD23F" : "#FF6B6B";
      box.innerHTML = `<span style="color:${color};font-size:15px">${Math.round(fps)} FPS</span>  terendah ${Math.round(low)}\n` +
        `jeda terlama ${Math.round(worstFrame)} ms\n` +
        `layar: ${sc ? sc.scene.key : "-"}\n` +
        marks.map(([l, t]) => `muat ${l}: ${t.toFixed(1)} dtk`).join("\n") + (marks.length ? "\n" : "") +
        `${gl}, ketajaman ${(game.scale.width / Math.max(1, window.innerWidth)).toFixed(2)}x, hemat ${isLite() ? "nyala" : "mati"}` +
        (missing.size ? `\nBELUM DIMUAT: ${[...missing].slice(0, 6).join(", ")}` : "");
      last = now; frames = 0; worstFrame = 0;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

Object.defineProperties(__exp, { markLoad: { get: () => markLoad, enumerable: true }, fpsMeter: { get: () => fpsMeter, enumerable: true } });
},
"src/core/testbot.js": function(__exp, __req){
// Mode uji (hanya aktif bila alamat diberi ?uji=...). Dipakai untuk menguji game secara otomatis di browser:
// langsung membuka layar tertentu, memainkan misi sendiri, dan menulis keadaan di judul halaman.
// Tanpa ?uji, berkas ini tidak berbuat apa-apa.
const params = new URLSearchParams(location.search);
const UJI = params.get("uji");

function setup(game){
  // ?ketuk=1 juga bekerja tanpa ?uji, supaya alur biasa (gambar dimuat bertahap) bisa diuji dengan sentuhan.
  if (params.get("ketuk") === "1" || params.get("ketuk") === "seret") grid(game);
  if (!UJI) return;
  // Galat terakhir tetap ikut di judul, supaya tidak tertimpa laporan berikutnya.
  let lastErr = "";
  const log = s => { document.title = "UJI " + s + (lastErr ? " | GALAT " + lastErr : ""); };
  window.addEventListener("error", e => { lastErr = e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno; log(""); });
  window.addEventListener("unhandledrejection", e => { lastErr = String(e.reason && e.reason.message); log(""); });
  // Titik merah di setiap sentuhan, untuk memeriksa bahwa posisi sentuh tepat di semua ukuran layar.
  game.events.on("step", () => {
    for (const s of game.scene.getScenes(true)){
      if (s.__ujiHooked) continue; s.__ujiHooked = true;
      s.events.once("shutdown", () => { s.__ujiHooked = false; });
      s.input.on("pointerdown", p => { const d = s.add.circle(p.x, p.y, 10 * (game.scale.width / window.innerWidth), 0xff0000).setDepth(999); s.time.delayedCall(1500, () => d.destroy()); });
    }
  });
  // ?ketuk=1: kisi titik kecil di atas kanvas. Klik pada titik diteruskan ke kanvas sebagai sentuhan di posisi itu,
  // supaya alat uji bisa "menyentuh" bagian mana pun dari layar game.
  const bot = params.get("bot") === "1";
  setInterval(() => {
    const s = game.scene.getScenes(true)[0];
    if (!s) return;
    const k = s.scene.key;
    if (k === "nyamuk") log(`nyamuk t${s.tier} tepuk=${s.swatted}/${s.P.need} lolos=${s.escaped} salah=${s.mistakes}`);
    else if (k === "bola") log(`bola t${s.tier} lempar=${s.shots} jatuh=${s.knocked}/${s.total} bola=${s.ballState}`);
    else if (typeof s.ujiStatus === "function") log(s.ujiStatus());
    else if (k === "celebrate") log(`celebrate ${JSON.stringify(s.info)} bintangTotal=${game.registry.get("save").stars} tier=${JSON.stringify(game.registry.get("save").tiers)}`);
    else log(k + " bintang=" + (game.registry.get("save") || {}).stars);
    // ?sw=1: tambahkan keadaan service worker dan isi salinan offline ke judul.
    if (params.get("sw") === "1" && window.caches){
      const ctl = navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0;
      caches.keys().then(ks => Promise.all(ks.filter(x => x.startsWith("sm2-")).map(x => caches.open(x).then(c => c.keys()).then(r => x + ":" + r.length))))
        .then(info => { document.title += ` | sw=${ctl} salinan=${info.join(",") || "-"}`; });
    }
    if (!bot) return;
    if (k === "nyamuk") botNyamuk(s);
    if (k === "bola") botBola(s);
    if (typeof s.ujiBot === "function") s.ujiBot();
    if (k === "celebrate" && UJI !== "qa" && s.__botNext !== s.info){ s.__botNext = s.info; setTimeout(() => params.get("ulang") === "1" ? s.go(s.info.mission) : params.get("kepeta") === "1" ? s.go("levels", { mission: s.info.mission }) : s.go("city"), s.info.newSticker >= 0 ? 6500 : 3500); }
  }, 700);
}

function botNyamuk(s){
  if (s.done) return;
  const m = s.flyers.find(f => f.kind === "m" && f.state === "fly");
  // Sesekali sengaja meleset atau menepuk kupu-kupu, seperti balita sungguhan.
  const r = Math.random();
  if (r < 0.1){ const b = s.flyers.find(f => f.kind === "b" && f.state === "fly"); if (b) return s.tap(b.c.x, b.c.y); }
  if (r < 0.2) return s.tap(s.scale.width * Math.random(), s.scale.height * 0.5);
  if (m) s.tap(m.c.x + (Math.random() - 0.5) * 20, m.c.y + (Math.random() - 0.5) * 20);
}

function botBola(s){
  if (s.done || s.ballState !== "ready" || !s.ball || !s.ball.vis || s.ball.vis.scaleY < 0.9) return;
  // Bidik kotak paling atas yang belum jatuh (seperti anak yang membidik puncak menara).
  const left = s.crates.filter(k => !k.down && k.img.active);
  const target = left.sort((a, b) => a.img.y - b.img.y)[0];
  if (!target) return;
  // Cari tarikan yang lintasannya paling dekat ke kotak sasaran, lalu beri sedikit acak.
  let best = null, bd = Infinity;
  for (let a = 0.05; a < 1.5; a += 0.05) for (let p = 0.3; p <= 1; p += 0.05){
    const dx = -Math.cos(a) * s.maxPull * p, dy = Math.sin(a) * s.maxPull * p;
    const { vx, vy } = s.launchVel(dx, dy);
    let x = s.anchor.x, y = s.anchor.y, v = vy;
    for (let i = 0; i < 240; i++){
      v += s.gStep; x += vx; y += v;
      const dd = Math.hypot(x - target.img.x, y - target.img.y);
      if (dd < bd){ bd = dd; best = { dx, dy }; }
      if (y > s.groundY) break;
    }
  }
  const j = () => (Math.random() - 0.5) * s.maxPull * 0.06;
  const px = s.anchor.x + best.dx + j(), py = s.anchor.y + best.dy + j();
  s.grab({ x: s.anchor.x, y: s.anchor.y });
  s.drag({ x: (s.anchor.x + px) / 2, y: (s.anchor.y + py) / 2 });
  setTimeout(() => { s.drag({ x: px, y: py }); setTimeout(() => s.release(), 200); }, 200);
}

function grid(game){
  const N = 10, box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:10";
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const b = document.createElement("button");
    b.setAttribute("aria-label", `ketuk k${c}b${r}`);
    b.style.cssText = `position:absolute;left:calc(${(c + 0.5) * 100 / N}% - 6px);top:calc(${(r + 0.5) * 100 / N}% - 6px);width:12px;height:12px;padding:0;border:0;border-radius:6px;background:rgba(255,0,255,.35);pointer-events:auto`;
    // Klik asli pada tombol uji tidak boleh ikut sampai ke game (Phaser juga mendengar mouseup di window).
    ["mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend"].forEach(n => b.addEventListener(n, e => e.stopPropagation()));
    b.addEventListener("click", e => {
      e.preventDefault();
      const rc = b.getBoundingClientRect(), x = rc.left + rc.width / 2, y = rc.top + rc.height / 2;
      // ?ketuk=seret: klik pertama menandai awal, klik kedua menarik jari dari titik awal ke titik ini.
      if (params.get("ketuk") === "seret"){
        if (!grid.from){ grid.from = { x, y }; b.style.background = "rgba(0,160,255,.9)"; return; }
        const f = grid.from; grid.from = null;
        box.querySelectorAll("button").forEach(o => o.style.background = "rgba(255,0,255,.35)");
        const ev = (type, px, py, held) => { const o = { clientX: px, clientY: py, pageX: px, pageY: py, screenX: px, screenY: py, bubbles: true, cancelable: true, button: 0, buttons: held ? 1 : 0, view: window }; game.canvas.dispatchEvent(new MouseEvent(type, o)); };
        ev("mousedown", f.x, f.y, true);
        const steps = 14;
        for (let i = 1; i <= steps; i++) setTimeout(() => ev("mousemove", f.x + (x - f.x) * i / steps, f.y + (y - f.y) * i / steps, true), i * 30);
        setTimeout(() => ev("mouseup", x, y, false), steps * 30 + 60);
        return;
      }
      const opt = { clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, bubbles: true, cancelable: true, button: 0, buttons: 1, view: window };
      game.canvas.dispatchEvent(new MouseEvent("mousedown", opt));
      setTimeout(() => { opt.buttons = 0; game.canvas.dispatchEvent(new MouseEvent("mouseup", opt)); }, Number(params.get("tahan")) || 80);
    });
    box.appendChild(b);
  }
  document.body.appendChild(box);
}

// ?uji=qa: penguji keliling. Memainkan setiap misi di beberapa level dengan bot, lalu membuka judul, kota,
// dan album. Mencatat galat, waktu, FPS (rata-rata dan terendah), jumlah objek (untuk mencari kebocoran),
// lalu menulis rapor di halaman (elemen #qa) dan di judul.
// ?qa=nyamuk,bola (opsional) membatasi misi; ?qalv=1,10 menentukan level.
function runQA(game, MISSIONS){
  const only = (params.get("qa") || "").split(",").filter(Boolean);
  const lvls = (params.get("qalv") || "1,5,10").split(",").map(Number).filter(Boolean);
  const steps = [];
  for (const m of (only.length ? only : MISSIONS)){
    if (!MISSIONS.includes(m)){ steps.push({ k: m, hold: 25000 }); continue; }
    for (const L of lvls) steps.push({ k: m, L });
  }
  if (!only.length) steps.push({ k: "title", hold: 25000 }, { k: "city", hold: 25000 }, { k: "album", hold: 20000 });
  const rows = [], errs = [];
  // Waktu kerja per bingkai: hitung (update) dan gambar (render), dalam milidetik.
  let tA = 0, tU = 0, tR = 0, nF = 0;
  game.events.on("prestep", () => { tA = performance.now(); });
  game.events.on("poststep", () => { tU += performance.now() - tA; });
  game.events.on("prerender", () => { tA = performance.now(); });
  game.events.on("postrender", () => { tR += performance.now() - tA; nF++; });
  // Jejak galat (bingkai game.js saja) supaya sumbernya bisa dicari tanpa konsol.
  const trace = e => { const st = e.error && e.error.stack ? String(e.error.stack).split("\n").filter(l => /game\.js/.test(l)).slice(0, 4).map(l => l.trim().replace(/^at /, "").replace(/\(?https?:\/\/[^)]*\/(game\.js[^)]*)\)?/, "$1")).join(" < ") : ""; return st ? " [" + st + "]" : ""; };
  window.addEventListener("error", e => errs.push((e.message || "?") + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno + trace(e)));
  const box = document.createElement("pre");
  box.id = "qa"; box.style.cssText = "position:fixed;left:0;bottom:0;margin:0;font:11px monospace;background:#fffc;color:#000;z-index:20;max-height:40vh;overflow:auto;pointer-events:none";
  document.body.appendChild(box);
  const show = (head) => { box.textContent = head + "\n" + rows.join("\n"); document.title = "UJI " + head; };
  let i = -1, cur = null;
  const next = () => {
    i++;
    if (i >= steps.length){ show(`QA selesai ${rows.length} langkah, ringan=${!!window.__lite}, galat=${errs.length}` + (errs.length ? " pertama: " + errs[0] : "")); return; }
    const st = steps[i];
    cur = { st, t0: performance.now(), fps: [], objs: [], e0: errs.length, done: false }; tU = tR = 0; nF = 0;
    const d = game.registry.get("save");
    if (st.L){ d.levels[st.k] = d.levels[st.k].map((_, j) => j < st.L - 1 ? 2 : 0); game.registry.set("play", { mission: st.k, level: st.L }); }
    const act = game.scene.getScenes(true);
    for (const s of act) if (s.scene.key !== st.k) s.scene.stop();
    const same = act.find(s => s.scene.key === st.k);
    if (same) same.scene.restart(); else game.scene.start(st.k);
  };
  const finish = (res) => {
    if (!cur || cur.done) return; cur.done = true;
    const f = cur.fps.slice(2), avg = f.length ? f.reduce((a, b) => a + b, 0) / f.length : 0;
    const o = cur.objs, grow = o.length > 4 ? o[o.length - 1] - o[2] : 0;
    rows.push(`${cur.st.k}${cur.st.L ? " L" + cur.st.L : ""}: ${res} ${Math.round((performance.now() - cur.t0) / 1000)}d fps=${avg.toFixed(0)}/${f.length ? Math.min(...f).toFixed(0) : "-"} obj=${o[2] || 0}→${o[o.length - 1] || 0}/maks ${o.length ? Math.max(...o) : 0}${grow > 80 ? " BOCOR?" : ""} tween maks=${cur.tw ? Math.max(...cur.tw) : 0} hitung=${(tU / Math.max(1, nF)).toFixed(1)}ms gambar=${(tR / Math.max(1, nF)).toFixed(1)}ms ${game.renderer.type === 2 ? "webgl" : "canvas"} galat=${errs.length - cur.e0}${errs.length > cur.e0 ? " " + errs[cur.e0] : ""}`);
    show(`QA ${i + 1}/${steps.length}`);
    setTimeout(next, 600);
  };
  setInterval(() => {
    if (!cur || cur.done) return;
    const s = game.scene.getScenes(true)[0]; if (!s) return;
    cur.fps.push(game.loop.actualFps);
    // Hitung objek hanya selama layar yang diuji masih tampil (bukan layar perayaan).
    if (s.scene.key === cur.st.k){ let n = s.children.length; cur.objs.push(n); cur.tw = (cur.tw || []).concat(s.tweens.getTweens().length); }
    const el = performance.now() - cur.t0;
    if (s.scene.key === "celebrate") return finish(s.info && s.info.passed ? "lulus " + s.info.stars + "★" : "gagal");
    if (cur.st.hold && el > cur.st.hold) return finish("ok");
    if (el > 150000) return finish("WAKTU HABIS");
  }, 1000);
  show("QA mulai");
  next();
}

// ?profil=1: mengukur apa yang paling berat di layar yang sedang tampil. Setelah 5 detik: menghitung objek per jenis,
// jumlah perintah gambar Graphics (digambar ulang setiap bingkai), lalu mengukur waktu gambar dengan tiap kelompok
// dan tiap objek teratas disembunyikan sebentar. Hasilnya ditulis di halaman (elemen #profil).
function profiler(game){
  if (params.get("profil") !== "1") return;
  let tA = 0, acc = 0, n = 0, uA = 0, uAcc = 0;
  game.events.on("prerender", () => { tA = performance.now(); });
  game.events.on("postrender", () => { acc += performance.now() - tA; n++; });
  game.events.on("prestep", () => { uA = performance.now(); });
  game.events.on("poststep", () => { uAcc += performance.now() - uA; });
  const box = document.createElement("pre");
  box.id = "profil"; box.style.cssText = "position:fixed;left:0;top:0;margin:0;font:11px monospace;background:#fffe;color:#000;z-index:30;max-height:100vh;overflow:auto;pointer-events:none;white-space:pre-wrap";
  document.body.appendChild(box);
  const out = []; const say = s => { out.push(s); box.textContent = out.join("\n"); };
  const frames = k => new Promise(res => { acc = 0; n = 0; uAcc = 0; const f = () => n >= k ? res({ r: acc / n, u: uAcc / n }) : requestAnimationFrame(f); requestAnimationFrame(f); });
  const walk = (list, fn, depth = 0) => list.forEach(o => { fn(o, depth); if (o.list) walk(o.list, fn, depth + 1); });
  setTimeout(async () => {
    const s = game.scene.getScenes(true)[0];
    const top = s.children.list.slice();
    const types = {}; let gcmd = 0, live = 0, baked = 0; const gs = [];
    walk(top, o => { types[o.type] = (types[o.type] || 0) + 1; if (o.type === "Graphics"){ gcmd += o.commandBuffer.length; gs.push(o); if (o.__gc) baked++; else if (o.visible) live += o.commandBuffer.length; } });
    say(`layar=${s.scene.key} ${game.renderer.type === 2 ? "webgl" : "canvas"} kanvas=${game.scale.width}x${game.scale.height} tween=${s.tweens.getTweens().length} timer=${s.time.getAllEvents ? s.time.getAllEvents().length : "?"} ringan=${!!window.__lite}`);
    say("jenis: " + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + "=" + v).join(" "));
    say(`perintah Graphics total=${gcmd} di ${gs.length} Graphics; dipotret=${baked}; masih digambar ulang tiap bingkai=${live} perintah`);
    gs.sort((a, b) => b.commandBuffer.length - a.commandBuffer.length).slice(0, 10).forEach(g => say(`  G cmd=${g.commandBuffer.length}${g.__gc ? " [potret]" : g.__noCache ? " [tidak]" : ""} d=${g.depth} xy=${Math.round(g.x)},${Math.round(g.y)} di=${g.parentContainer ? "wadah" : "atas"} tampak=${g.visible}`));
    const base = await frames(90);
    say(`dasar: gambar=${base.r.toFixed(2)}ms hitung=${base.u.toFixed(2)}ms`);
    const groups = { Graphics: o => o.type === "Graphics", Teks: o => o.type === "Text", Bentuk: o => ["Arc", "Star", "Triangle", "Rectangle", "Ellipse", "Polygon"].includes(o.type), Gambar: o => o.type === "Image" || o.type === "Sprite" };
    for (const [name, test] of Object.entries(groups)){
      const hid = []; walk(top, o => { if (test(o) && o.visible){ o.visible = false; hid.push(o); } });
      const m = await frames(60); hid.forEach(o => { o.visible = true; });
      say(`tanpa ${name} (${hid.length}): gambar=${m.r.toFixed(2)}ms (hemat ${(base.r - m.r).toFixed(2)})`);
    }
    s.tweens.pauseAll(); const tp = await frames(60); s.tweens.resumeAll();
    say(`tween dijeda: hitung=${tp.u.toFixed(2)}ms (hemat ${(base.u - tp.u).toFixed(2)})`);
    const per = [];
    for (const o of top){
      if (!o.active || !o.visible) continue;
      o.visible = false; const m = await frames(12); o.visible = true;
      let kids = 0; if (o.list) walk(o.list, () => kids++);
      per.push({ o, d: base.r - m.r, kids });
    }
    per.sort((a, b) => b.d - a.d).slice(0, 14).forEach(({ o, d, kids }) => say(`  ${d.toFixed(2)}ms ${o.type}${o.texture && o.texture.key !== "__DEFAULT" ? ":" + o.texture.key : ""}${o.type === "Graphics" ? " cmd=" + o.commandBuffer.length : ""}${kids ? " isi=" + kids : ""} d=${o.depth} xy=${Math.round(o.x)},${Math.round(o.y)}`));
    say("SELESAI"); document.title = "PROFIL SELESAI";
  }, Number(params.get("tunggu")) || 5000);
}

Object.defineProperties(__exp, { params: { get: () => params, enumerable: true }, UJI: { get: () => UJI, enumerable: true }, setup: { get: () => setup, enumerable: true }, runQA: { get: () => runQA, enumerable: true }, profiler: { get: () => profiler, enumerable: true } });
},
"src/scenes/title.js": function(__exp, __req){
const { tickle } = __req("src/core/tickle.js");
const { wearHat, takeOff } = __req("src/core/hats.js");
const { unit, sky, fit, text, COLOR, onResize, burst } = __req("src/core/ui.js");
const { unlock, setPrefs, startMusic, speak, sfx } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, breathe, sway, drifting, bird, grass, sparkle } = __req("src/core/anim.js");
const { heroType, setHero } = __req("src/core/hero.js");
const { surpriseBalloons } = __req("src/core/juice.js");
const { confettiRain, popper, rocket, bloom, skyShow, bunting, sunburst, orbit, twinkles, flyIn, dance, PARTY } = __req("src/core/party.js");

class Title extends Phaser.Scene {
  constructor(){ super("title"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    wipeIn(this);
    const sun = fit(this.add.image(W - U * 16, U * 16, "sun"), U * 26);
    breathe(this, sun, 0.05, 1400); sway(this, sun, 6, 2600);
    const clouds = [];
    for (let i = 0; i < 3; i++){
      const c = fit(this.add.image(W * (0.12 + i * 0.33), H * (0.12 + (i % 2) * 0.1), "cloud"), U * (10 + i % 2 * 4)).setAlpha(0.8 + (i % 2) * 0.15);
      c.speed = 1.5 + (i % 2) * 1.5; clouds.push(c);
    }
    drifting(this, clouds, U);
    this.time.delayedCall(1200, () => bird(this, U, U * 22));
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.25, H * 1.02, W * 0.9, H * 0.42); g.fillEllipse(W * 0.8, H * 1.04, W * 0.9, H * 0.38);
    g.fillStyle(COLOR.hijauTua, 1); g.fillEllipse(W * 0.5, H * 1.1, W * 1.3, H * 0.3);
    for (let i = 0; i < 6; i++) grass(this, W * (0.06 + i * 0.18), H * (0.93 + (i % 2) * 0.03), U, 0x3E8F3A);

    // Pesta dimulai begitu layar terbuka: bendera berkibar, Super L dan Mars terbang masuk, huruf judul berjatuhan,
    // terompet kertas meletus dari pojok, kembang api di langit, lalu semua berjoget mengikuti lagu.
    this.__partyTap = -1e9;
    const flags = bunting(this, -U * 2, landscape ? W - U * 30 : W - U * 28, -U * 0.5, { sag: U * 8, depth: 8 });
    flags.zone.on("pointerdown", () => { this.__partyTap = this.time.now; });
    flags.flags.forEach((f, i) => { f.y -= U * 12; f.dot.y -= U * 12;
      this.tweens.add({ targets: [f, f.dot], y: "+=" + U * 12, duration: 520, delay: 100 + i * 45, ease: "Bounce.easeOut" }); });
    twinkles(this, { x: 0, y: 0, w: W, h: H * 0.45 }, { every: 420 });

    const marsH = landscape ? H * 0.48 : H * 0.34, kidH = marsH * 0.78;
    const mx = W * (landscape ? 0.33 : 0.64), my = H * (landscape ? 0.6 : 0.58) + marsH / 2;
    const kx = W * (landscape ? 0.13 : 0.27), ky = my;
    const kid = rig(this, "kid", kx, ky, kidH).hitArea().setDepth(20);
    const mars = rig(this, "mars", mx, my, marsH).hitArea().setDepth(21);
    kid.fidget = mars.fidget = false;
    flyIn(this, kid, -W * 0.2, -H * 0.3, { delay: 150, dur: 850 });
    flyIn(this, mars, -W * 0.1, -H * 0.5, { delay: 450, dur: 950, done: () => {
      dance(this, mars, { offset: 0 }); dance(this, kid, { offset: 4 });
    }});
    // Disentuh: tokoh melompat tinggi sambil berputar (tidak langsung masuk kota).
    const spin = (c, snd) => {
      this.__partyTap = this.time.now;
      if (c.jumping) return;
      snd(); bloom(this, c.x, c.y - c.rigH * 1.1, PARTY[(Math.random() * PARTY.length) | 0], { depth: 30, n: 12, quiet: true });
      c.jump(c.rigH * 0.35, { face: "happy", quiet: true });
    };
    // Pilih jagoan: tokoh yang dipilih berdiri di lingkaran cahaya dengan bintang memantul di atas kepalanya.
    // Menyentuh tokoh lain memilih tokoh itu (tersimpan), lalu tokoh itu melompat girang.
    const spot = this.add.ellipse(0, 0, 10, 10, 0xFFE27A, 0.55).setDepth(19).setStrokeStyle(U * 0.6, 0xFFD23F, 0.9).setAlpha(0);
    const pointer = this.add.star(0, 0, 5, U * 1.6, U * 3.6, COLOR.kuning).setStrokeStyle(U * 0.5, COLOR.garis).setDepth(32).setAlpha(0);
    const tag = text(this, 0, 0, "Aku main!", U * 3.6, "#FFD23F").setDepth(32).setAlpha(0);
    this.tweens.add({ targets: spot, scale: 1.08, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: pointer, angle: 360, duration: 3000, repeat: -1 });
    let chosen = heroType(this) === "kid" ? kid : mars;
    const follow = () => {
      if (!chosen.active) return;
      const bounce = Math.abs(Math.sin(this.time.now / 260)) * U * 1.6;
      spot.setPosition(chosen.x, chosen.homeY);
      pointer.setPosition(chosen.x, chosen.y - chosen.rigH * 1.18 - bounce);
      tag.setPosition(chosen.x, chosen.homeY + U * 4.5);
    };
    const sizeSpot = () => spot.setSize(chosen.rigH * 0.8, chosen.rigH * 0.17);
    sizeSpot();
    this.events.on("update", follow);
    this.time.delayedCall(1500, () => this.tweens.add({ targets: [spot, pointer, tag], alpha: 1, duration: 400 }));
    const choose = c => {
      if (c === chosen) return false;
      chosen = c; sizeSpot(); setHero(this.game, c === kid ? "kid" : "mars");
      sparkle(this, c, 10, true); follow();
      [pointer, tag].forEach(o => { o.setScale(0.2); this.tweens.add({ targets: o, scale: 1, duration: 420, ease: "Back.easeOut" }); });
      speak(c === kid ? "Super L siap beraksi!" : "Super Mars siap beraksi!");
      return true;
    };
    // Tokoh yang sudah dipilih: setiap sentuhan gerakan baru (melambai, berjoget, berputar...). Topi hadiah ikut dipakai.
    const tm = tickle(this, mars, "mars"), tk = tickle(this, kid, "kid");
    wearHat(this, chosen);
    const pickOrTickle = (c, other, t, snd) => {
      this.__partyTap = this.time.now;
      if (choose(c)){ takeOff(other); wearHat(this, c); spin(c, snd); }
      else t();
    };
    mars.on("pointerdown", () => pickOrTickle(mars, kid, tm, () => sfx.meow()));
    kid.on("pointerdown", () => pickOrTickle(kid, mars, tk, () => sfx.giggle()));

    const tx = landscape ? W * 0.66 : W * 0.5, ty = landscape ? H * 0.32 : H * 0.18;
    sunburst(this, tx, ty + U * 7, U * (landscape ? 42 : 34), { depth: 1, alpha: 0.32 });
    // Judul: huruf berjatuhan satu per satu, memantul, lalu melompat bergantian seperti gelombang.
    const word = (str, y, size, color, d0) => {
      const letters = [...str].map(ch => text(this, 0, y, ch, size, color).setDepth(10));
      const gap = -size * 0.1, total = letters.reduce((a, l) => a + l.width, 0) + gap * (letters.length - 1);
      let x = tx - total / 2;
      letters.forEach((l, i) => {
        l.x = x + l.width / 2; x += l.width + gap;
        l.setAngle(-4); l.y = y - H * 0.7;
        // Huruf judul bisa disentuh: melonjak, membesar, berputar, dan berbunyi nada.
        l.setInteractive({ useHandCursor: true });
        l.on("pointerdown", () => {
          this.__partyTap = this.time.now;
          if (l.__poke) return; l.__poke = true;
          sfx.count(i + 1 + (d0 > 1000 ? 5 : 0));
          burst(this, l.x, l.y, U, PARTY[(i + 2) % PARTY.length], 6);
          this.tweens.add({ targets: l, scale: 1.45, duration: 140, yoyo: true, ease: "Quad.easeOut" });
          this.tweens.add({ targets: l, rotation: l.rotation + Math.PI * 2, duration: 450, ease: "Back.easeOut", onComplete: () => { l.__poke = false; } });
        });
        const d = d0 + i * 110;
        this.tweens.add({ targets: l, y, duration: 700, delay: d, ease: "Bounce.easeOut", onStart: () => sfx.count(i + 1 + (d0 ? 5 : 0)),
          onComplete: () => {
            burst(this, l.x, y + size * 0.4, U, PARTY[i % PARTY.length], 4);
            this.tweens.add({ targets: l, y: y - size * 0.16, angle: 4, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 110 });
          }});
        // Sesekali satu huruf melompat sambil berputar penuh (tidak dibalik, supaya huruf tidak pernah tampak tipis atau patah).
        this.time.addEvent({ delay: 4000 + Math.random() * 3000, loop: true, startAt: Math.random() * 2000, callback: () => {
          if (this.tweens.isTweening(l) && l.__spin) return;
          l.__spin = true;
          this.tweens.add({ targets: l, scale: 1.25, duration: 160, yoyo: true, ease: "Quad.easeOut" });
          this.tweens.add({ targets: l, rotation: l.rotation + Math.PI * 2, duration: 420, ease: "Back.easeOut", onComplete: () => { l.__spin = false; } });
        }});
      });
    };
    word("SUPER", ty, U * 13, "#FFD23F", 700);
    word("MARS", ty + U * 14, U * 16, "#FF8A1F", 1250);

    // Tombol main besar dengan sinar berputar dan bintang mengorbit. Ketuk di mana saja juga mulai.
    const py = landscape ? H * 0.72 : H * 0.86, px = landscape ? W * 0.66 : W * 0.5, r = U * 13;
    sunburst(this, px, py, r * 2.1, { depth: 1, color: COLOR.kuning, alpha: 0.55, n: 12, dur: 9000 });
    const btn = this.add.container(px, py).setDepth(12).setScale(0);
    const bg = this.add.graphics();
    bg.fillStyle(COLOR.garis, 0.25); bg.fillCircle(0, U, r); bg.fillStyle(COLOR.oranye, 1); bg.fillCircle(0, 0, r);
    bg.lineStyle(U, COLOR.garis, 1); bg.strokeCircle(0, 0, r);
    bg.fillStyle(0xffffff, 0.35); bg.fillEllipse(-r * 0.35, -r * 0.45, r * 0.7, r * 0.36);
    btn.add([bg, fit(this.add.image(U, 0, "iconPlay"), r * 1.1)]);
    this.tweens.add({ targets: btn, scale: 1, duration: 600, delay: 1900, ease: "Back.easeOut", onComplete: () => {
      this.tweens.add({ targets: btn, scale: 1.12, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }});
    orbit(this, px, py, r * 1.45, 6, { depth: 13, dur: 4200 });

    // Terompet kertas dari dua pojok bawah, kembang api pembuka, lalu pesta yang terus berjalan.
    this.time.delayedCall(1700, () => {
      popper(this, -U * 1, H + U * 1, -58, { depth: 40, quiet: true });
      popper(this, W + U * 1, H + U * 1, -122, { depth: 40, quiet: true, color: COLOR.biru });
    });
    [0, 350, 700].forEach((d, i) => this.time.delayedCall(2100 + d, () => rocket(this, W * (0.22 + i * 0.28), H * (0.1 + (i % 2) * 0.08), { depth: 3 })));
    this.time.delayedCall(2400, () => {
      confettiRain(this, { every: 240, max: 34, depth: 6 });
      skyShow(this, { every: 3000, top: H * 0.06, bottom: H * 0.24, depth: 3 });
    });
    surpriseBalloons(this, { every: 2600, first: 2800, depth: 7, onPop: () => { this.__partyTap = this.time.now; } });

    let going = false;
    this.input.on("pointerup", () => {
      // Letusan balon, sentuhan bendera atau tokoh tidak langsung memulai; sentuhan di tempat lain ya.
      if (going || this.time.now - this.__partyTap < 700) return;
      going = true; this.quietParty = true;
      unlock(); setPrefs(data(this.game).settings); startMusic(); sfx.meow(); sfx.cheer();
      speak("Ayo, Super Mars! Kita ke Kota Jeruk!");
      this.game.registry.set("cityParade", true);
      [[0.25, 0.25], [0.5, 0.15], [0.75, 0.25]].forEach(([fx, fy], i) => this.time.delayedCall(i * 120, () => bloom(this, W * fx, H * fy, PARTY[i * 2], { depth: 30, big: true, quiet: i > 0 })));
      popper(this, -U, H + U, -55, { depth: 40, quiet: true }); popper(this, W + U, H + U, -125, { depth: 40, quiet: true, color: COLOR.biru });
      [[mars, mx], [kid, kx]].forEach(([c, hx]) => { c.jumping = false; c.x = hx; this.tweens.killTweensOf(c); this.tweens.killTweensOf(c.extra); c.extra.lean = 0; c.setScale(c.base); c.y = c.homeY; });
      mars.jump(marsH * 0.3, { face: "happy", back: false });
      this.time.delayedCall(120, () => kid.jump(kidH * 0.3, { face: "happy", back: false, quiet: true }));
      this.time.delayedCall(1000, () => goTo(this, "city"));
    });
    onResize(this, () => { if (!going) this.scene.restart(); });
  }
}

Object.defineProperties(__exp, { Title: { get: () => Title, enumerable: true } });
},
"src/core/tickle.js": function(__exp, __req){
// Tokoh yang disentuh berkali-kali: setiap ketukan memberi gerakan berbeda (cekikikan melompat, melambai, berjoget,
// berputar, bersorak). Kalau anak mengetuk sangat cepat berkali-kali, tokohnya pusing lucu, lalu pulih.
const { sfx, speak, pick } = __req("src/core/audio.js");
const { sparkle } = __req("src/core/anim.js");

function tickle(scene, c, kind = "kid"){
  let n = 0, taps = [], lastTalk = -1e9, dizzyUntil = 0;
  const say = line => { if (scene.time.now - lastTalk > 2600){ lastTalk = scene.time.now; speak(line); } };
  const spin = () => {
    const s = c.base;
    sfx.whoosh();
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: -s, duration: 130, ease: "Sine.easeInOut" }, { scaleX: s, duration: 130, ease: "Sine.easeInOut" },
      { scaleX: -s, duration: 130, ease: "Sine.easeInOut" }, { scaleX: s, duration: 160, ease: "Back.easeOut" }
    ]});
    c.jumping = true; c.setFace("happy");
    const y0 = c.y;
    scene.tweens.add({ targets: c, y: y0 - c.rigH * 0.16, duration: 275, yoyo: true, ease: "Quad.easeOut",
      onComplete: () => { c.y = y0; c.jumping = false; c.setFace(c.restFace); } });
  };
  const kidMoves = [
    () => { sfx.giggle(); c.react("happy"); say(pick(["Hihihi!", "Geli!", "Hore!"])); },
    () => { sfx.chirp(); c.setFace("happy"); c.poseFor("wave", 1300); say(pick(["Halo!", "Hai, teman!"])); scene.time.delayedCall(1300, () => c.active && c.setFace(c.restFace)); },
    () => { sfx.ding(); c.setFace("happy"); c.discoSide = 1; c.poseFor("disco", 380); scene.time.delayedCall(400, () => { if (!c.active) return; c.discoSide = -1; c.poseFor("disco", 380); }); scene.time.delayedCall(800, () => c.active && c.setFace(c.restFace)); },
    () => { spin(); say("Wusss!"); },
    () => { sfx.cheer(); c.setFace("happy"); c.poseFor("cheer", 1100); sparkle(scene, c, 9, true); scene.time.delayedCall(1100, () => c.active && c.setFace(c.restFace)); }
  ];
  const marsMoves = [
    () => { sfx.meow(); c.react("happy"); say(pick(["Meong!", "Halo! Aku Super Mars!"])); },
    () => { sfx.eek(); c.react("wow"); },
    () => { spin(); },
    () => { sfx.meow(); c.wag = 3; c.setFace("happy"); scene.time.delayedCall(1200, () => { if (!c.active) return; c.wag = 1; c.setFace(c.restFace); }); say("Purrr..."); },
    () => { sfx.cheer(); c.react("win"); }
  ];
  const moves = kind === "kid" ? kidMoves : marsMoves;
  return () => {
    const now = scene.time.now;
    if (now < dizzyUntil) return false;
    taps = taps.filter(t => now - t < 2500); taps.push(now);
    if (taps.length >= 6){
      taps = []; dizzyUntil = now + 1400;
      sfx.dizzy(); c.react("oops"); say(pick(["Pusing! Hihi!", "Wah, pusing!"]));
      return true;
    }
    if (c.jumping) return false;
    moves[n++ % moves.length]();
    return true;
  };
}

Object.defineProperties(__exp, { tickle: { get: () => tickle, enumerable: true } });
},
"src/core/juice.js": function(__exp, __req){
// Efek kecil yang membuat seluruh game terasa ajaib saat disentuh. Dipasang sekali untuk semua layar (lihat main.js).
// Semua efek pendek dan jumlahnya dibatasi supaya tetap ringan di HP kelas menengah.
const { unit, fit, COLOR, burst, confetti } = __req("src/core/ui.js");
const { sfx, musicFor } = __req("src/core/audio.js");
const { isLite } = __req("src/core/party.js");

const SPARK = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xffffff, 0xA879F0];

// Sentuhan di mana pun: riak cincin kecil dan percikan bintang. Jari yang digeser meninggalkan jejak kilau.
function touchMagic(scene){
  if (scene.__magic) return;
  scene.__magic = true;
  scene.events.once("shutdown", () => { scene.__magic = false; });
  let alive = 0, lastX = 0, lastY = 0, lastT = 0, down = false;
  const spark = (x, y, size, life, spread) => {
    if (alive > 34) return;
    alive++;
    const col = SPARK[(Math.random() * SPARK.length) | 0];
    const s = scene.add.star(x, y, 4, size * 0.35, size, col).setDepth(950).setAngle(Math.random() * 90);
    const a = Math.random() * Math.PI * 2, d = spread * (0.5 + Math.random() * 0.5);
    scene.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - spread * 0.3, angle: s.angle + 120, scale: 0.1, alpha: 0,
      duration: life, ease: "Quad.easeOut", onComplete: () => { s.destroy(); alive--; } });
  };
  scene.input.on("pointerdown", p => {
    const { U } = unit(scene);
    down = true; lastX = p.x; lastY = p.y; lastT = scene.time.now;
    const r = scene.add.circle(p.x, p.y, U * 2.5, 0xffffff, 0).setStrokeStyle(U * 0.6, 0xffffff, 0.9).setDepth(950);
    scene.tweens.add({ targets: r, scale: 2.6, alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => r.destroy() });
    // Mode hemat: tanpa percikan, cukup cincin.
    if (!isLite()) for (let i = 0; i < 5; i++) spark(p.x, p.y, U * 1.3, 420 + Math.random() * 200, U * 7);
  });
  // Benda yang disentuh selalu "kenyal": gepeng sebentar lalu memantul kembali ke ukuran aslinya.
  // Dilewati bila benda itu sedang punya gerakan sendiri (supaya ukurannya tidak rusak) atau ditandai noSquish.
  scene.input.on("gameobjectdown", (p, o) => {
    if (!o || o.noSquish || o.type === "Zone" || o.setPose || !o.visible || scene.tweens.isTweening(o)) return;
    const sx = o.scaleX, sy = o.scaleY;
    if (!sx || !sy) return;
    scene.tweens.chain({ targets: o, tweens: [
      { scaleX: sx * 1.14, scaleY: sy * 0.86, duration: 70, ease: "Quad.easeOut" },
      { scaleX: sx * 0.94, scaleY: sy * 1.07, duration: 90, ease: "Quad.easeInOut" },
      { scaleX: sx, scaleY: sy, duration: 160, ease: "Back.easeOut" }
    ], onComplete: () => { if (o.active) o.setScale(sx, sy); } });
  });
  scene.input.on("pointermove", p => {
    if (!down || !p.isDown || scene.noTrail || isLite()) return;
    const { U } = unit(scene), now = scene.time.now;
    if (now - lastT < 40 || Math.hypot(p.x - lastX, p.y - lastY) < U * 2) return;
    lastX = p.x; lastY = p.y; lastT = now;
    spark(p.x, p.y, U * 1.1, 500, U * 3);
  });
  const up = () => { down = false; };
  scene.input.on("pointerup", up);
  scene.input.on("pointerupoutside", up);
}

// Kembang api kecil: cincin, bintang memancar, lalu kilau jatuh.
function firework(scene, x, y, U, color){
  const col = color || SPARK[(Math.random() * 4) | 0];
  sfx.pop();
  const r = scene.add.circle(x, y, U * 2, col, 0).setStrokeStyle(U * 0.8, col, 1).setDepth(5);
  scene.tweens.add({ targets: r, scale: 5, alpha: 0, duration: 600, ease: "Cubic.easeOut", onComplete: () => r.destroy() });
  burst(scene, x, y, U, col, 10);
  for (let i = 0; i < 6; i++){
    const d = scene.add.circle(x + (Math.random() - 0.5) * U * 14, y + (Math.random() - 0.5) * U * 8, U * 0.7, col).setDepth(5);
    scene.tweens.add({ targets: d, y: d.y + U * 14, alpha: 0, duration: 900 + Math.random() * 400, delay: 200, ease: "Quad.easeIn", onComplete: () => d.destroy() });
  }
}

// Kejutan kecil sesekali: balon terbang naik dari bawah. Disentuh: meletus jadi bintang dan kertas warna.
function surpriseBalloons(scene, opts = {}){
  const colors = ["oranye", "biru", "hijau", "merah", "kuning", "ungu"];
  const one = () => {
    const { W, H, U } = unit(scene);
    if (!scene.textures.exists("balloon_oranye")) return;
    const x = W * (0.1 + Math.random() * 0.8), h = U * (12 + Math.random() * 4);
    const b = fit(scene.add.image(x, H + h, "balloon_" + colors[(Math.random() * colors.length) | 0]), h).setDepth(opts.depth || 45).setInteractive({ useHandCursor: true });
    const dur = 9000 + Math.random() * 3000;
    scene.tweens.add({ targets: b, y: -h, duration: dur, onComplete: () => b.destroy() });
    scene.tweens.add({ targets: b, x: x + U * 6, angle: 6, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    b.once("pointerdown", () => {
      scene.tweens.killTweensOf(b);
      sfx.pop(); sfx.giggle();
      burst(scene, b.x, b.y, U, COLOR.kuning, 12);
      confetti(scene, U, 18);
      scene.tweens.add({ targets: b, scale: b.scale * 1.5, alpha: 0, duration: 120, onComplete: () => b.destroy() });
      opts.onPop && opts.onPop(b);
    });
  };
  return scene.time.addEvent({ delay: opts.every || 15000, startAt: opts.first ? (opts.every || 15000) - opts.first : 0, loop: true, callback: one });
}

// Memasang sentuhan ajaib di setiap layar setiap kali layar itu dibuat.
function installJuice(game){
  const hook = s => s.events.on("create", () => { touchMagic(s); musicFor(s.scene.key); });
  game.scene.scenes.forEach(hook);
}

Object.defineProperties(__exp, { touchMagic: { get: () => touchMagic, enumerable: true }, firework: { get: () => firework, enumerable: true }, surpriseBalloons: { get: () => surpriseBalloons, enumerable: true }, installJuice: { get: () => installJuice, enumerable: true } });
},
"src/scenes/city.js": function(__exp, __req){
// Kota Jeruk: layar utama untuk memilih permainan.
// Jalan pasir berkelok melewati delapan tempat bermain. Setiap tempat memperlihatkan permainannya (bebek berenang,
// kereta berjalan, balon melayang), jadi anak yang belum bisa membaca langsung tahu isinya.
// Ketuk sekali: tempat itu bereaksi, namanya diucapkan, Mars dan Super L berjalan ke sana, dan muncul gelembung main.
// Ketuk lagi (tempatnya atau gelembungnya): masuk permainan. Dua langkah ini mencegah masuk tanpa sengaja.
const { starJar } = __req("src/core/starjar.js");
const { unit, sky, fit, COLOR, holdButton, burst, starCounter, onResize, FONT, tapGuard, hintHand, iconButton, text } = __req("src/core/ui.js");
const { sfx, speak, setPrefs, startMusic, pick, hush } = __req("src/core/audio.js");
const { data, saveNow } = __req("src/core/progress.js");
const { DECOR, unlockedDecor, reset, MISSIONS } = __req("src/core/save.js");
const { MISSION_INFO } = __req("src/core/missions.js");
const { PALETTE } = __req("src/core/art.js");
const { rig, goTo, wipeIn, sway, breathe, grass, bird, leaves, drifting } = __req("src/core/anim.js");
const { landmark } = __req("src/scenes/landmarks.js");
const { UJI, params } = __req("src/core/testbot.js");
const { installState, promptInstall, isIOS } = __req("src/core/install.js");
const { surpriseBalloons } = __req("src/core/juice.js");
const { confettiRain, popper, rocket, skyShow, bunting, twinkles, flyIn, dance } = __req("src/core/party.js");
const { LEVELS, unlockedLevel } = __req("src/core/levels.js");
const { stickerCount } = __req("src/core/stickers.js");
const { isOpen, starsNeed, chestsReady } = __req("src/core/adventure.js");
const { isKidHero } = __req("src/core/hero.js");
const { wearHat } = __req("src/core/hats.js");
const { tickle } = __req("src/core/tickle.js");
const { giftCover, lockedTap, unlockHouse, chestButton, bossInSky } = __req("src/scenes/cityAdventure.js");
const { wardrobeButton } = __req("src/scenes/wardrobe.js");
const { restDue, restBreak } = __req("src/core/rest.js");
const { idleHint } = __req("src/core/round.js");

// Letak tempat bermain (bagian dari lebar dan tinggi layar), urut sepanjang jalan.
// Titik pulau dibuat otomatis untuk berapa pun misinya: jalan berkelok (ular) dari depan ke belakang.
function citySpots(n, landscape){
  const out = [];
  if (landscape){
    const per = Math.ceil(n / 2), rows = [0.86, 0.57];
    for (let i = 0; i < n; i++){
      const r = Math.floor(i / per), k = i % per, cnt = r ? n - per : per;
      const t = cnt > 1 ? k / (cnt - 1) : 0.5, x = 0.08 + 0.84 * (r ? 1 - t : t);
      out.push([x, rows[r] + (k % 2 ? 0.02 : 0) * (r ? -1 : 1)]);
    }
    return out;
  }
  const cols = n > 10 ? 3 : 2, xs = cols === 3 ? [0.18, 0.5, 0.82] : [0.27, 0.73], rows = Math.ceil(n / cols);
  const step = rows > 1 ? Math.min(0.16, 0.5 / (rows - 1)) : 0, y0 = 0.9 - (rows - 1) * step;
  for (let i = 0; i < n; i++){
    const r = Math.floor(i / cols), k = i % cols;
    out.push([xs[r % 2 ? cols - 1 - k : k], y0 + r * step]);
  }
  return out;
}

class City extends Phaser.Scene {
  constructor(){ super("city"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.lastCraneTalk = 0; this.resting = false;
    this.sel = -1; this.walking = false; this.entering = false; this.__botStarted = false;
    wipeIn(this);
    startMusic();
    sky(this, COLOR.biruMuda, 0xFFF4E0);

    // Matahari "bernapas" dan bergoyang pelan; disentuh: berputar sambil tertawa.
    const sunBox = this.add.container(W - U * 15, U * 28);
    const sun = fit(this.add.image(0, 0, "sun"), U * 20).setInteractive({ useHandCursor: true });
    sunBox.add(sun);
    breathe(this, sunBox, 0.05, 1400); sway(this, sunBox, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    const clouds = [];
    [[0.1, 12, 9, 0.7, 1.2], [0.45, 19, 12, 0.95, 2.6], [0.75, 10, 8, 0.65, 1], [0.95, 24, 10, 0.9, 2]].forEach(([fx, fy, sz, al, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(al).setInteractive();
      c.speed = sp; clouds.push(c);
      c.on("pointerdown", () => { sfx.pop(); this.tweens.add({ targets: c, scaleX: c.scaleX * 1.25, scaleY: c.scaleY * 0.8, duration: 120, yoyo: true }); });
    });
    drifting(this, clouds, U);
    this.time.delayedCall(1800, () => bird(this, U, U * (10 + Math.random() * 12)));
    this.time.addEvent({ delay: 8000, loop: true, callback: () => bird(this, U, U * (8 + Math.random() * 14)) });

    // Tanah: bukit di cakrawala, padang rumput dengan bercak terang.
    const horizon = landscape ? H * 0.3 : H * 0.27;
    const g = this.add.graphics();
    g.fillStyle(0x9ADB7E, 1); g.fillEllipse(W * 0.15, horizon + U * 5, W * 0.7, U * 22); g.fillEllipse(W * 0.8, horizon + U * 3, W * 0.8, U * 20);
    g.fillStyle(COLOR.hijau, 1); g.fillRect(0, horizon + U * 6, W, H);
    g.fillEllipse(W * 0.5, horizon + U * 7, W * 1.2, U * 8);
    g.fillStyle(0xA6E28A, 0.55);
    for (let i = 0; i < 14; i++) g.fillEllipse(((i * 0.37) % 1) * W, horizon + U * 10 + ((i * 0.61) % 1) * (H - horizon - U * 10), U * 16, U * 5);

    // Hiasan kota di cakrawala: terbuka setiap 5 bintang; yang belum terbuka berupa derek pembangunan.
    const open = unlockedDecor(d.stars);
    const fresh = this.game.registry.get("newDecor");
    this.game.registry.set("newDecor", false);
    for (let i = 0; i < DECOR.length; i++){
      const x = W * (0.06 + i * (0.88 / (DECOR.length - 1))), y = horizon + U * 2;
      const isNew = fresh && i === open - 1;
      const obj = i < open ? this.decor(i, x, y, U) : this.crane(x, y, U);
      if (isNew){ obj.setScale(0.01); this.time.delayedCall(700, () => {
        this.tweens.add({ targets: obj, scale: obj.baseScale, duration: 600, ease: "Back.easeOut" });
        burst(this, x, y - U * 8, U, COLOR.kuning, 14); sfx.star();
        speak("Hore! Kota Jeruk punya " + DECOR[i] + " baru!");
      }); }
    }

    // Ukuran pulau tempat bermain dan titik-titiknya.
    // Yang tampil hanya tempat yang sudah terbuka ditambah SATU kado berikutnya (bukan sepuluh kado ungu berjajar).
    // Makin sedikit tempat, makin besar ukurannya, jadi lebih mudah dipilih jari kecil.
    const vis = []; let nextGift = -1;
    MISSIONS.forEach((m, i) => { if (isOpen(d, i)) vis.push(i); else if (nextGift < 0) nextGift = i; });
    if (nextGift >= 0) vis.push(nextGift);
    vis.sort((a, b) => a - b);
    this.vis = vis; this.slot = {}; vis.forEach((i, k) => { this.slot[i] = k; });
    const N = vis.length, per = Math.ceil(N / 2);
    const s = landscape ? Math.min(W * Math.min(0.105, 0.62 / per), H * 0.19)
      : Math.min(W * (N > 10 ? 0.19 : 0.22), H * (N > 12 ? 0.1 : 0.105));
    this.s = s;
    const spots = citySpots(N, landscape).map(([fx, fy]) => ({ x: W * fx, y: H * fy }));
    this.spots = spots;
    // Jalan lewat di depan setiap pulau; tokoh berdiri di jalan, di kiri dan kanan tempat bermain.
    const roadOff = s * 0.32;
    const knots = spots.map(p => new Phaser.Math.Vector2(p.x, p.y + roadOff));
    const first = knots[0], last = knots[knots.length - 1];
    knots.unshift(new Phaser.Math.Vector2(-s * 0.6, first.y + (landscape ? 0 : s * 0.1)));
    knots.push(new Phaser.Math.Vector2(-s * 0.6, last.y - (landscape ? s * 0.1 : 0)));
    this.road = new Phaser.Curves.Spline(knots);
    this.knotN = knots.length;
    this.roadLen = this.road.getLength();
    this.drawRoad(s, U);

    // Semua tempat bermain.
    this.recIdx = this.recommend(d);
    const seen = d.openSeen; this.freshOpen = [];
    this.marks = MISSIONS.map((m, i) => {
      if (!(i in this.slot)) return null;
      const p = spots[this.slot[i]];
      const c = landmark(this, m, p.x, p.y, s).setDepth(10 + p.y / H * 10);
      // Lencana angka di depan pulau = level terbaru yang terbuka; bintang bila semua level sudah selesai.
      // Tempat yang belum terbuka ditutup kado; tempat yang pernah dimainkan tidak pernah dikunci.
      // Kado yang baru boleh dibuka (belum pernah dilihat terbuka) tetap dipasang dulu, lalu dibuka dengan animasi.
      const open = isOpen(d, i), fresh = open && seen && !seen.includes(m);
      if (open && !fresh) c.add(this.levelBadge(d.levels[m], s));
      else giftCover(this, c, s, open ? 0 : starsNeed(d, i));
      if (fresh) this.freshOpen.push(i);
      // Kotak sentuh dibuat lebih besar dari gambarnya, supaya mudah untuk jari kecil.
      const z = this.add.zone(p.x, p.y - s * 0.3, s * 1.4, s * (landscape ? 1.45 : 1.22)).setDepth(20).setInteractive({ useHandCursor: true });
      z.on("pointerdown", () => this.tapMark(i));
      c.zone = z;
      return c;
    });

    if (!seen){ d.openSeen = MISSIONS.filter((m, i) => isOpen(d, i)); saveNow(this.game); }

    // Mars dan Super L mulai di tempat terakhir dimainkan, atau di tempat yang disarankan.
    const lastM = MISSIONS.indexOf(this.game.registry.get("lastMission"));
    this.at = lastM >= 0 && lastM in this.slot ? lastM : this.recIdx;
    this.u = this.knotT(this.at);
    // Jagoan pilihan anak berjalan paling depan dan dibuat besar; temannya lebih kecil, mengikuti di belakang.
    const heroKid = isKidHero(this);
    const mh = s * 1.15, kh = s * 0.66;
    this.mh = mh;
    const sp = this.standPoints(this.u, this.u);
    const kid = rig(this, "kid", (heroKid ? sp.mars : sp.kid).x, (heroKid ? sp.mars : sp.kid).y, heroKid ? mh : kh).hitArea().setDepth(heroKid ? 31 : 30);
    const mars = rig(this, "mars", (heroKid ? sp.kid : sp.mars).x, (heroKid ? sp.kid : sp.mars).y, heroKid ? kh : mh).hitArea().setDepth(heroKid ? 30 : 31);
    this.mars = mars; this.kid = kid;
    this.hero = heroKid ? kid : mars;
    this.lead = this.hero; this.follow = heroKid ? mars : kid;
    wearHat(this, this.hero);
    // Disentuh: setiap ketukan gerakan berbeda; diketuk cepat berkali-kali jadi pusing lucu.
    const tm = tickle(this, mars, "mars"), tk = tickle(this, kid, "kid");
    mars.on("pointerdown", () => { if (!this.walking && tm()) kid.lookAt(mars.x); });
    kid.on("pointerdown", () => { if (!this.walking && tk()) mars.lookAt(kid.x); });
    // Sesekali mereka menoleh, melompat kecil, atau tempat yang disarankan melambai sendiri.
    this.time.addEvent({ delay: 3500, loop: true, callback: () => {
      if (this.resting || this.walking || this.entering) return;
      const r = Math.random();
      if (r < 0.45){ mars.lookAt(Math.random() * W); kid.lookAt(Math.random() * W); }
      else if (r < 0.6) kid.jump(kh * 0.12, { quiet: true });
      else if (r < 0.7) mars.jump(mh * 0.1, { quiet: true });
      else { mars.lookAt(mars.x); kid.lookAt(kid.x); }
    }});
    this.time.addEvent({ delay: 5000, loop: true, callback: () => {
      if (this.resting || this.walking || this.entering || this.sel >= 0) return;
      const c = this.marks[this.recIdx];
      c.hop(); burst(this, c.x, c.y - s * 0.6, U, COLOR.kuning, 6);
    }});

    // Rumput dan langit yang kosong juga bereaksi: di rumput tumbuh bunga kecil, di langit memercik bintang.
    this.flowers = [];
    this.input.on("pointerdown", (p, objs) => {
      if (objs.length || this.entering || this.chestOpen || this.resting) return;
      if (p.y > horizon + U * 8) this.flower(p.x, p.y);
      else if (p.y > U * 18){ burst(this, p.x, p.y, U, COLOR.kuning, 7); sfx.tick(); }
    });

    // Gelembung main lama tidak dipakai lagi (sekarang sekali ketuk langsung main), tetap dibuat tersembunyi.
    this.bubble = this.makeBubble(s, U);
    // Tombol MAIN besar: satu-satunya tombol yang berdenyut, langsung masuk ke permainan yang disarankan.
    this.mainBtn = this.mainButton(U, horizon, landscape);
    this.butterfly(U, horizon);

    // Rumput bergoyang di tepi layar.
    for (let x = U * 6; x < W; x += Math.max(U * 26, W / 7)) grass(this, x + Math.random() * U * 6, horizon + U * 10 + Math.random() * U * 6, U, 0x5BB54E);
    leaves(this, U, { max: 4, every: 2400, bottom: H - U * 6 });

    // Atas: penghitung bintang dan tombol orang tua (tahan 3 detik).
    this.counter = starJar(this, U * 6, U * 9, U, d.stars);
    holdButton(this, W - U * 9, U * 9, U * 12, "iconGear", 3, () => this.settings());
    if (UJI && params.get("atur") === "1") this.time.delayedCall(800, () => this.settings()); // uji: buka pengaturan
    if (UJI && params.get("lemari") === "1") this.time.delayedCall(900, () => this.hatBtn.emit("pointerdown")); // uji: buka lemari baju
    // Album Stiker: tombol bergambar kucing di samping penghitung bintang. Ada stiker baru: tombolnya memantul dan berkilau.
    const nSt = stickerCount(d.levels);
    const ab = iconButton(this, U * 26, U * 26, U * 12.5, "catOrangeHappy", COLOR.merahMuda, () => {
      if (this.entering) return; this.entering = true; goTo(this, "album", null, ab.x, ab.y);
    }).setDepth(70);
    if (nSt){
      const bd = this.add.circle(U * 5.2, U * 4.2, U * 3, COLOR.oranye).setStrokeStyle(U * 0.5, COLOR.garis);
      ab.add([bd, text(this, U * 5.2, U * 4.2, String(nSt), U * 3.4)]);
    }
    if (nSt > (d.albumSeen || 0)){
      this.tweens.add({ targets: ab, scale: { from: 1, to: 1.18 }, angle: { from: -8, to: 8 }, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 1500 });
      this.time.addEvent({ delay: 1800, loop: true, startAt: 600, callback: () => { if (ab.visible) burst(this, ab.x, ab.y, U, COLOR.merahMuda, 6); } });
    } else this.time.addEvent({ delay: 6000, loop: true, callback: () => this.tweens.add({ targets: ab, angle: { from: -10, to: 10 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => { ab.angle = 0; } }) });

    // Peti harta dan tombol topi di bar atas; Awan Cemberut (bos mini) di langit.
    this.chestBtn = chestButton(this, U * 26, U * 26, U * 12.5, () => this.hero);
    this.hatBtn = wardrobeButton(this, U * 26, U * 26, U * 11, () => this.hero);
    // Album, peti dan lemari topi masuk ke satu tas di bar atas, supaya bar atas tidak penuh ikon yang membingungkan.
    this.bag = this.bagDrawer(U, [ab, this.chestBtn, this.hatBtn], nSt > (d.albumSeen || 0));
    const by = (U * 17 + horizon) / 2, bS = Math.min(U * 22, (horizon - U * 17) * 1.45);
    this.boss = bossInSky(this, W * (landscape ? 0.34 : 0.3), by, bS);

    const paraded = this.party(U, horizon, s, sp);
    if (this.freshOpen.length) this.time.delayedCall(paraded ? 1100 + this.vis.length * 110 : 900, () => this.openFresh());

    const firstVisit = !this.game.registry.get("cityVisited");
    this.game.registry.set("cityVisited", true);
    if (firstVisit && !fresh){
      this.time.delayedCall(500, () => speak("Ini Kota Jeruk! Ketuk tombol oranye yang besar untuk main!"));
      this.pointMain();
    }
    // Anak diam 6 detik: tangan menunjuk tombol MAIN lagi dan Super L mengajak.
    idleHint(this, () => { if (!this.entering && !this.resting && !this.chestOpen && !this.bag.open){ this.pointMain(); speak("Ketuk tombol oranye untuk main!"); } }, 6000);

    // Ajakan istirahat yang lembut setelah sekitar 25 menit bermain (lihat core/rest.js). Tidak mengunci apa pun.
    if (restDue(this.game)) this.time.delayedCall(fresh ? 3500 : 1200, () => { if (restDue(this.game) && !this.entering) restBreak(this); });
    // Kejutan: sesekali balon terbang lewat, bisa diletuskan.
    surpriseBalloons(this, { every: 16000, first: 9000 });
    onResize(this, () => this.scene.restart());
  }

  // Kota Jeruk selalu meriah: bendera di langit, kertas warna berjatuhan pelan, kembang api sesekali, Mars dan Super L berjoget.
  // Datang dari layar judul (atau pertama kali): parade, tempat bermain muncul satu per satu di sepanjang jalan dan tokoh terbang masuk.
  // Pulang dari permainan: terompet kertas dan kembang api menyambut.
  party(U, horizon, s, sp){
    const { W, H } = unit(this);
    if (UJI && params.get("tanpa") === "pesta") return; // uji: ukur kota tanpa pesta
    const parade = this.game.registry.get("cityParade") || !this.game.registry.get("cityVisited");
    this.game.registry.set("cityParade", false);
    bunting(this, U * 47, W - U * 18, -U * 0.5, { sag: U * 6, depth: 40, gap: U * 7 });
    twinkles(this, { x: 0, y: 0, w: W, h: horizon }, { every: 650, depth: 1 });
    confettiRain(this, { every: 480, max: 14, depth: 6 });
    skyShow(this, { every: 4800, startAt: 1500, top: U * 6, bottom: Math.max(U * 10, horizon - U * 6), depth: 3 });
    const { mars, kid } = this;
    const idle = () => !this.walking && !this.entering && !this.resting && !this.arriving;
    const groove = () => {
      dance(this, mars, { offset: 0, beat: 600, when: idle });
      dance(this, kid, { offset: 4, beat: 600, when: idle });
    };
    if (parade){
      this.arriving = true;
      this.marks.filter(Boolean).forEach((c, i) => {
        c.setScale(0);
        this.time.delayedCall(250 + i * 110, () => {
          sfx.count(Math.min(10, i + 1));
          this.tweens.add({ targets: c, scale: 1, duration: 420, ease: "Back.easeOut" });
          burst(this, c.x, c.y - s * 0.4, U, COLOR.kuning, 5);
        });
      });
      flyIn(this, kid, -W * 0.15, -H * 0.3, { delay: 200, dur: 800 });
      flyIn(this, mars, -W * 0.1, -H * 0.45, { delay: 380, dur: 850, done: () => { this.arriving = false; groove(); } });
      const t0 = 250 + this.vis.length * 110;
      this.time.delayedCall(t0, () => {
        popper(this, -U, H + U, -55, { depth: 60 });
        popper(this, W + U, H + U, -125, { depth: 60, quiet: true, color: COLOR.biru });
      });
      [0, 300, 600].forEach((d, i) => this.time.delayedCall(t0 + 300 + d, () => rocket(this, W * (0.2 + i * 0.3), U * (8 + (i % 2) * 5), { depth: 3, quiet: i > 0 })));
      return true;
    } else {
      this.time.delayedCall(250, () => {
        popper(this, -U, H + U, -55, { depth: 60, n: 18 });
        popper(this, W + U, H + U, -125, { depth: 60, n: 18, quiet: true, color: COLOR.biru });
        mars.jump(this.mh * 0.2, { face: "happy", quiet: true }); kid.jump(this.mh * 0.2, { face: "happy", quiet: true });
      });
      this.time.delayedCall(700, () => rocket(this, W * 0.5, U * 9, { depth: 3 }));
      this.time.delayedCall(1300, groove);
    }
  }

  // Tempat yang baru terbuka sejak kunjungan terakhir: kado dibuka satu per satu, lalu Mars dan Super L berjalan ke sana.
  openFresh(){
    const d = data(this.game), list = this.freshOpen.slice();
    this.freshOpen = []; this.unlocking = true;
    const step = k => {
      if (k >= list.length || !this.scene.isActive()){
        this.unlocking = false;
        d.openSeen = MISSIONS.filter((m, i) => isOpen(d, i)); saveNow(this.game);
        const last = list[list.length - 1];
        if (last !== undefined && !this.entering){ this.recIdx = last; this.mainBtn.setMission(last); this.walkTo(last); }
        return;
      }
      const i = list[k], c = this.marks[i];
      unlockHouse(this, c, MISSIONS[i], () => { c.add(this.levelBadge(d.levels[MISSIONS[i]], this.s)); this.time.delayedCall(700, () => step(k + 1)); });
    };
    step(0);
  }

  // Tempat yang disarankan = yang paling jarang dimainkan.
  recommend(d){
    let best = 0;
    MISSIONS.forEach((m, i) => { if (isOpen(d, i) && (d.wins[m] || 0) < (d.wins[MISSIONS[best]] || 0)) best = i; });
    return best;
  }

  knotT(i){ return ((this.slot[i] ?? 0) + 1) / (this.knotN - 1); }

  // Tokoh berdiri di jalan, di sisi tempat bermain yang menghadap tengah layar, supaya tidak menutupi isinya.
  // Saat berjalan, sisi itu berpindah pelan dari satu tempat ke tempat berikutnya. uk boleh tertinggal di belakang Mars.
  sideAt(u){
    const W = unit(this).W, n = this.spots.length;
    const fi = Phaser.Math.Clamp(u * (this.knotN - 1) - 1, 0, n - 1), i0 = Math.floor(fi), i1 = Math.min(n - 1, i0 + 1);
    const side = i => this.spots[i].x < W / 2 ? 1 : -1;
    return Phaser.Math.Linear(side(i0), side(i1), fi - i0);
  }
  standPoints(um, uk){
    const s = this.s, pm = this.road.getPoint(um), pk = this.road.getPoint(uk);
    return { road: pm, mars: { x: pm.x + this.sideAt(um) * s * 1.12, y: pm.y }, kid: { x: pk.x + this.sideAt(uk) * s * 0.68, y: pk.y } };
  }

  drawRoad(s, U){
    const pts = this.road.getSpacedPoints(Math.ceil(this.roadLen / (s * 0.04)));
    const g = this.add.graphics().setDepth(5);
    const r = s * 0.11;
    g.fillStyle(0xE3B77C, 1); for (const p of pts) g.fillCircle(p.x, p.y, r + Math.max(2, s * 0.025));
    g.fillStyle(0xF6D7A7, 1); for (const p of pts) g.fillCircle(p.x, p.y, r);
    g.fillStyle(0xFFF4E0, 1); for (const p of pts) g.fillCircle(p.x, p.y - r * 0.35, r * 0.35);
    // Garis putus-putus di tengah jalan.
    g.fillStyle(0xffffff, 0.9);
    pts.forEach((p, i) => { if (i % 6 < 2) g.fillCircle(p.x, p.y, Math.max(1.5, r * 0.14)); });
    // Kerikil kecil di pinggir jalan.
    g.fillStyle(0xD2A26A, 1);
    pts.forEach((p, i) => { if (i % 9 === 0) g.fillCircle(p.x + ((i * 7) % 5 - 2) * r * 0.25, p.y + r * 0.6, Math.max(1.5, r * 0.12)); });
  }

  makeBubble(s, U){
    // Cukup besar untuk jari kecil (sekitar 2 cm), tapi tidak menutupi tempat bermain lain.
    const r = Math.max(s * 0.32, 40);
    const b = this.add.container(0, 0).setDepth(55).setVisible(false);
    // Ekor gelembung menunjuk ke tempat bermain yang dipilih (diputar saat gelembung muncul).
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
    b.on("pointerdown", () => { if (this.sel >= 0) this.enter(this.sel); });
    this.tweens.add({ targets: ringC, scale: 1.5, alpha: 0, duration: 900, repeat: -1 });
    this.tweens.add({ targets: g, scale: 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: icon, scale: icon.scale * 1.08, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    b.r = r; b.tail = tail;
    return b;
  }

  showBubble(i){
    const c = this.marks[i], b = this.bubble, s = this.s, { W, landscape } = unit(this);
    let x, y;
    if (landscape){ x = c.x; y = Math.max(b.r * 1.2, c.y - s * 1.02); }
    else {
      // Layar tegak: di sisi luar tempat bermain, supaya tidak menutupi baris di atasnya.
      const side = c.x < W / 2 ? -1 : 1;
      x = Phaser.Math.Clamp(c.x + side * (s * 0.5 + b.r * 1.05), b.r * 1.3, W - b.r * 1.3); y = c.y - s * 0.5;
    }
    b.setPosition(x, y).setVisible(true).setScale(0.2);
    b.tail.rotation = Math.atan2(c.y - s * 0.3 - y, c.x - x) - Math.PI / 2;
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 1, duration: 320, ease: "Back.easeOut" });
  }

  hideBubble(){
    const b = this.bubble;
    if (!b.visible) return;
    this.tweens.killTweensOf(b);
    this.tweens.add({ targets: b, scale: 0.1, duration: 160, onComplete: () => b.setVisible(false) });
  }

  // Ketukan pada tempat bermain: SEKALI ketuk langsung main. Namanya diucapkan, jagoan berlari ke sana, lalu masuk.
  tapMark(i){
    if (this.entering) return;
    const c = this.marks[i], m = MISSIONS[i];
    if (!c){ this.enter(i); return; }
    if (c.gift){ if (!this.unlocking) lockedTap(this, c); return; }
    this.dropHand();
    c.poke();
    speak(MISSION_INFO[m].name + "!");
    this.goPlay(i);
  }

  // Berlari ke tempat i (bila belum di sana), lalu masuk permainan. Ketukan lain di tengah jalan mengganti tujuan.
  goPlay(i){
    if (this.entering) return;
    this.goal = i;
    if (this.at === i && !this.walking){ this.enter(i); return; }
    this.walkTo(i, () => { if (this.goal === i) this.enter(i); });
  }

  dropHand(){ if (this.hand){ this.hand.destroy(); this.hand = null; } }
  pointMain(){
    const b = this.mainBtn, U = unit(this).U;
    if (!b || this.hand) return;
    this.hand = hintHand(this, U).setPosition(b.x + b.r * 0.35, b.y + b.r * 0.25).setDepth(75);
    this.tweens.add({ targets: b, scale: 1.18, duration: 200, yoyo: true, repeat: 1 });
    this.time.delayedCall(4500, () => this.dropHand());
  }

  // Tombol MAIN: lingkaran oranye besar (lebih dari 2 cm) dengan segitiga main dan gambar kecil tempat yang disarankan.
  mainButton(U, horizon, landscape){
    const { W } = unit(this);
    const r = Math.max(U * (landscape ? 8.5 : 10), 42);
    const x = landscape ? W * 0.64 : W * 0.5;
    const y = Math.max(U * 17 + r * 0.9, Math.min(horizon - r * 0.15, landscape ? (U * 17 + horizon) / 2 + r * 0.2 : horizon * 0.62));
    const b = this.add.container(x, y).setDepth(72);
    const halo = this.add.circle(0, 0, r * 1.25, 0xFFE27A, 0.75);
    const ring = this.add.circle(0, 0, r, 0xffffff, 0).setStrokeStyle(Math.max(3, r * 0.1), 0xffffff, 0.9);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.18); g.fillCircle(r * 0.06, r * 0.12, r);
    g.fillStyle(COLOR.oranye, 1); g.fillCircle(0, 0, r);
    g.lineStyle(Math.max(3, r * 0.1), COLOR.garis, 1); g.strokeCircle(0, 0, r);
    g.fillStyle(0xffffff, 0.35); g.fillEllipse(-r * 0.35, -r * 0.45, r * 0.6, r * 0.3);
    const icon = fit(this.add.image(r * 0.08, 0, "iconPlay"), r * 1.05);
    const thumbBg = this.add.circle(-r * 0.82, -r * 0.62, r * 0.46, 0xffffff).setStrokeStyle(Math.max(2, r * 0.07), COLOR.garis);
    b.add([halo, ring, g, icon, thumbBg]);
    let thumb = null;
    b.setMission = i => {
      if (thumb) thumb.destroy();
      thumb = landmark(this, MISSIONS[i], -r * 0.82, -r * 0.62 + r * 0.26, r * 0.62);
      b.add(thumb);
    };
    b.setMission(this.recIdx);
    b.r = r;
    b.setSize(r * 2.6, r * 2.6).setInteractive(new Phaser.Geom.Circle(r * 1.3, r * 1.3, r * 1.3), Phaser.Geom.Circle.Contains);
    b.noSquish = true;
    b.on("pointerdown", () => {
      if (this.entering || this.unlocking) return;
      this.dropHand(); sfx.button();
      this.tweens.add({ targets: g, scale: { from: 0.86, to: 1 }, duration: 260, ease: "Back.easeOut" });
      burst(this, b.x, b.y, U, COLOR.kuning, 10);
      speak("Ayo main " + MISSION_INFO[MISSIONS[this.recIdx]].name + "!");
      this.goPlay(this.recIdx);
    });
    // Denyut terus-menerus: tombol membesar-mengecil pelan dan cincin putih memancar (sekitar sekali per detik).
    this.tweens.add({ targets: [g, icon], scale: "*=1.07", duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 1100, repeat: -1 });
    this.tweens.add({ targets: halo, scale: { from: 0.95, to: 1.12 }, alpha: { from: 0.75, to: 0.35 }, duration: 900, yoyo: true, repeat: -1 });
    return b;
  }

  // Tas di bar atas: sekali ketuk terbuka ke bawah (album stiker, peti hadiah, lemari topi), ketuk lagi atau di luar untuk menutup.
  // Ada isi baru (stiker baru atau peti siap dibuka): tas bergoyang dan berbintik merah.
  bagDrawer(U, items, fresh){
    const x = U * 37, y = U * 9, size = U * 12.5;
    const c = this.add.container(x, y).setDepth(74);
    const plate = this.add.circle(0, 0, size * 0.5, 0xFFF4E0).setStrokeStyle(U * 0.6, COLOR.garis);
    const g = this.add.graphics();
    // Gambar tas ransel sederhana.
    const w = size * 0.56, h = size * 0.52;
    g.fillStyle(0xE0610A, 1); g.lineStyle(U * 0.45, COLOR.garis, 1);
    g.strokeRoundedRect(-w * 0.22, -h * 0.72, w * 0.44, h * 0.34, w * 0.14);
    g.fillRoundedRect(-w / 2, -h * 0.5, w, h, w * 0.22); g.strokeRoundedRect(-w / 2, -h * 0.5, w, h, w * 0.22);
    g.fillStyle(COLOR.kuning, 1); g.fillRoundedRect(-w * 0.32, -h * 0.05, w * 0.64, h * 0.38, w * 0.1); g.strokeRoundedRect(-w * 0.32, -h * 0.05, w * 0.64, h * 0.38, w * 0.1);
    g.fillStyle(0xffffff, 1); g.fillCircle(0, h * 0.14, w * 0.06);
    const dot = this.add.circle(size * 0.36, -size * 0.34, size * 0.14, COLOR.merah).setStrokeStyle(U * 0.4, COLOR.garis);
    c.add([plate, g, dot]);
    c.setSize(size * 1.2, size * 1.2).setInteractive({ useHandCursor: true });
    const panel = this.add.graphics().setDepth(71).setVisible(false);
    const gap = U * 15, y0 = y + U * 15;
    panel.fillStyle(0xffffff, 0.92); panel.lineStyle(U * 0.6, COLOR.garis, 1);
    panel.fillRoundedRect(x - U * 9, y + U * 6, U * 18, gap * items.length + U * 4, U * 6);
    panel.strokeRoundedRect(x - U * 9, y + U * 6, U * 18, gap * items.length + U * 4, U * 6);
    items.forEach((it, k) => { it.setPosition(x, y0 + k * gap).setVisible(false); it.homeY = it.y; });
    const news = () => fresh || chestsReady(data(this.game)) > 0;
    let wig = null;
    const mark = () => {
      dot.setVisible(news() && !c.open);
      if (wig){ wig.stop(); wig = null; c.angle = 0; }
      if (news() && !c.open) wig = this.tweens.add({ targets: c, angle: { from: -10, to: 10 }, duration: 160, yoyo: true, repeat: -1, repeatDelay: 1500 });
    };
    c.open = false;
    c.toggle = (on = !c.open) => {
      if (on === c.open) return;
      c.open = on; sfx.button();
      panel.setVisible(on);
      items.forEach((it, k) => {
        this.tweens.killTweensOf(it, ["y", "alpha"]);
        if (on){ it.setVisible(true).setAlpha(0); it.y = y; this.tweens.add({ targets: it, y: it.homeY, alpha: 1, duration: 260, delay: k * 60, ease: "Back.easeOut" }); }
        else it.setVisible(false);
      });
      if (on) fresh = false;
      mark();
      if (this.bagTimer) this.bagTimer.remove();
      if (on) this.bagTimer = this.time.delayedCall(8000, () => c.toggle(false));
    };
    c.on("pointerdown", () => { if (!this.entering && !this.chestOpen) c.toggle(); });
    // Ketuk di luar tas menutupnya.
    this.input.on("pointerdown", (p, objs) => { if (c.open && !objs.some(o => o === c || items.includes(o))) c.toggle(false); });
    mark();
    return c;
  }

  clearSel(){
    this.sel = -1; this.hideBubble();
    if (this.bubbleHand){ this.bubbleHand.destroy(); this.bubbleHand = null; }
  }

  // Mars berjalan sepanjang jalan ke tempat i; Super L mengikuti sedikit di belakang.
  walkTo(i, done){
    const target = this.knotT(i), from = this.u, U = unit(this).U;
    if (this.walkTween) this.walkTween.stop();
    const dist = Math.abs(target - from) * this.roadLen;
    const dur = Phaser.Math.Clamp(dist / (U * 55) * 1000, done ? 300 : 500, done ? 1100 : 1600);
    const dir = Math.sign(target - from) || 1, lag = 0.35 / (this.knotN - 1);
    const mars = this.lead, kid = this.follow, mh = this.mh;
    this.walking = true; this.at = i;
    this.tweens.killTweensOf([mars, kid, mars.extra, kid.extra]); mars.setScale(mars.base); kid.setScale(kid.base); mars.jumping = kid.jumping = false;
    mars.extra.head = kid.extra.head = 0; this.arriving = false;
    mars.setFace("happy"); kid.setFace("happy");
    // Keduanya benar-benar berlari: kaki dan tangan berayun, debu di tiap langkah.
    mars.setPose("run", dir); mars.runRate = 2.4; mars.runWide = 1.3; mars.runDustN = 2;
    kid.setPose("run", dir); kid.runRate = 3;
    const proxy = { u: from };
    let stepT = 0;
    this.walkTween = this.tweens.add({ targets: proxy, u: target, duration: dur, ease: "Sine.easeInOut",
      onUpdate: tw => {
        this.u = proxy.u;
        const k = tw.progress;
        const uk = Phaser.Math.Linear(proxy.u - dir * lag * Math.sin(k * Math.PI), proxy.u, k * k);
        const sp = this.standPoints(proxy.u, Phaser.Math.Clamp(uk, 0, 1));
        mars.setPosition(sp.mars.x, sp.mars.y); kid.setPosition(sp.kid.x, sp.kid.y);
        const ahead = this.road.getPoint(Phaser.Math.Clamp(proxy.u + dir * 0.01, 0, 1));
        mars.lookAt(ahead.x + (ahead.x - sp.mars.x) * 20); kid.lookAt(mars.x);
        mars.extra.lean = Phaser.Math.Clamp((ahead.x - sp.road.x) * 0.8, -8, 8);
        kid.extra.lean = mars.extra.lean * 0.7;
        stepT += 1; if (stepT % 9 === 0) sfx.tap();
      },
      onComplete: () => {
        this.walking = false; this.walkTween = null;
        mars.extra.lean = 0; kid.extra.lean = 0; kid.setPose("idle", 0); mars.setPose("idle", 0); mars.runWide = 1;
        mars.homeY = mars.y; kid.homeY = kid.y;
        const c = this.marks[i];
        mars.lookAt(c.x); kid.lookAt(c.x);
        if (done){ done(); return; }
        mars.react("happy"); this.time.delayedCall(120, () => kid.jump(mh * 0.15, { face: "happy", quiet: true }));
      }
    });
  }

  levelBadge(best, s){
    const r = s * 0.11, b = this.add.container(s * 0.34, s * 0.11);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillCircle(0, 0, r);
    g.lineStyle(Math.max(2, r * 0.18), COLOR.garis, 1); g.strokeCircle(0, 0, r);
    b.add(g);
    if (best[LEVELS - 1] > 0) b.add(fit(this.add.image(0, 0, "iconStar"), r * 1.5));
    else {
      const t = this.add.text(0, 0, String(unlockedLevel(best)), { fontFamily: FONT, fontSize: Math.round(r * 1.25) + "px", fontStyle: "bold", color: PALETTE.oranyeTua }).setOrigin(0.5);
      b.add(t);
    }
    return b;
  }

  // Masuk permainan: Mars melompat ke tempat bermain, lalu layar berganti.
  enter(i){
    if (this.entering) return;
    this.entering = true;
    const m = MISSIONS[i], s = this.s;
    const c = this.marks[i] || { x: this.lead.x, y: this.lead.y + s * 0.3 };
    if (this.walkTween){ this.walkTween.stop(); this.walkTween = null; this.walking = false; }
    if (this.selTimer) this.selTimer.remove();
    if (this.bubbleHand){ this.bubbleHand.destroy(); this.bubbleHand = null; }
    this.game.registry.set("lastMission", m);
    // Langsung ke level terbaru yang terbuka (peta level tetap bisa dibuka dari tombol rumah di dalam permainan).
    this.game.registry.set("play", { mission: m, level: unlockedLevel(data(this.game).levels[m]) });
    this.dropHand();
    sfx.cheer();
    this.hideBubble();
    const mars = this.lead;
    this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.jumping = true; mars.setPose("idle", 0); this.follow.setPose("idle", 0);
    mars.setFace("happy");
    this.tweens.add({ targets: mars, x: c.x, duration: 420, ease: "Quad.easeInOut" });
    this.tweens.add({ targets: mars, y: c.y - s * 0.55, duration: 260, yoyo: true, ease: "Quad.easeOut" });
    this.follow.jump(this.mh * 0.2, { face: "happy", quiet: true });
    burst(this, c.x, c.y - s * 0.4, unit(this).U, COLOR.kuning, 12);
    this.time.delayedCall(480, () => goTo(this, m, undefined, c.x, c.y - s * 0.4));
  }

  // Bunga kecil tumbuh dari rumput di titik sentuhan, bergoyang, lalu (bila sudah banyak) yang tertua layu.
  flower(x, y){
    const { U } = unit(this);
    const f = this.add.container(x, y).setDepth(8 + y / unit(this).H * 2), g = this.add.graphics(), head = this.add.graphics();
    const col = Phaser.Utils.Array.GetRandom([COLOR.merahMuda, COLOR.kuning, COLOR.ungu, COLOR.oranye, 0x8ED8FF]);
    g.lineStyle(U * 0.8, COLOR.hijauTua, 1); g.lineBetween(0, 0, 0, -U * 5);
    g.fillStyle(COLOR.hijauTua, 1); g.fillEllipse(U * 1.4, -U * 2, U * 2.6, U * 1.2);
    head.y = -U * 5; head.fillStyle(col, 1); head.lineStyle(U * 0.35, COLOR.garis, 1);
    for (let k = 0; k < 5; k++){ const a = k * Math.PI * 0.4; head.fillCircle(Math.cos(a) * U * 1.5, Math.sin(a) * U * 1.5, U * 1.3); head.strokeCircle(Math.cos(a) * U * 1.5, Math.sin(a) * U * 1.5, U * 1.3); }
    head.fillStyle(0xFFF4E0, 1); head.fillCircle(0, 0, U * 1); head.strokeCircle(0, 0, U * 1);
    f.add([g, head]); f.setScale(0.1, 0);
    this.tweens.add({ targets: f, scaleX: 1, scaleY: 1, duration: 420, ease: "Back.easeOut" });
    this.tweens.add({ targets: head, angle: 360, duration: 600, ease: "Back.easeOut" });
    this.tweens.add({ targets: f, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 420 });
    burst(this, x, y - U * 5, U, col, 5);
    (this.flowers.length % 2 ? sfx.pop : sfx.chirp)();
    this.flowers.push(f);
    if (this.flowers.length > 10){
      const old = this.flowers.shift();
      this.tweens.add({ targets: old, scale: 0, alpha: 0, duration: 300, onComplete: () => old.destroy() });
    }
  }

  // Kupu-kupu yang melayang di atas padang. Disentuh: terbang menjauh lalu kembali.
  butterfly(U, horizon){
    const { W, H } = unit(this);
    const b = fit(this.add.image(W * 0.5, horizon + U * 10, "butterfly"), U * 7).setDepth(45).setInteractive();
    const base = b.scaleX;
    let tx = b.x, ty = b.y, scared = 0;
    const pickT = () => { tx = U * 10 + Math.random() * (W - U * 20); ty = horizon + U * 6 + Math.random() * (H - horizon - U * 14); };
    pickT();
    const tick = (time, delta) => {
      if (!b.active) return;
      const sp = (scared > 0 ? U * 60 : U * 9) * delta / 1000;
      const dx = tx - b.x, dy = ty - b.y, dd = Math.hypot(dx, dy);
      if (dd < sp * 2){ pickT(); }
      else { b.x += dx / dd * sp; b.y += dy / dd * sp + Math.sin(time / 180) * U * 0.15; b.setFlipX(dx < 0); }
      b.scaleY = base * (0.6 + 0.4 * Math.abs(Math.sin(time / (scared > 0 ? 40 : 90))));
      if (scared > 0) scared -= delta;
    };
    this.events.on("update", tick); this.events.once("shutdown", () => this.events.off("update", tick));
    b.on("pointerdown", () => {
      sfx.chirp(); scared = 1200;
      tx = Math.random() < 0.5 ? U * 8 : W - U * 8; ty = horizon + U * 4;
      burst(this, b.x, b.y, U, COLOR.merahMuda, 5);
      this.time.delayedCall(1300, pickT);
    });
  }

  ujiStatus(){
    const d = data(this.game);
    return `city bintang=${d.stars} pilih=${this.sel >= 0 ? MISSIONS[this.sel] : "-"} mars=${MISSIONS[this.at]} jalan=${this.walking} saran=${MISSIONS[this.recIdx]}`;
  }

  // ?pilih=<misi> (atau "semua"): uji otomatis memilih dan masuk ke permainan lewat dua ketukan.
  ujiBot(){
    const want = params.get("pilih");
    if (!want || this.__botStarted) return;
    this.__botStarted = true;
    let m = want;
    if (want === "bos"){ this.time.delayedCall(1500, () => this.boss.emit("pointerdown")); this.time.delayedCall(2600, () => this.boss.emit("pointerdown")); return; }
    if (want === "peti"){ this.time.delayedCall(1500, () => this.chestBtn.emit("pointerdown")); return; }
    if (want === "semua"){ const n = this.game.registry.get("botIdx") || 0; m = MISSIONS[n % MISSIONS.length]; this.game.registry.set("botIdx", n + 1); }
    const i = MISSIONS.indexOf(m);
    if (i < 0) return;
    this.time.delayedCall(1200, () => this.tapMark(i));
    if (params.get("masuk") !== "0") this.time.delayedCall(3600, () => this.tapMark(i));
  }

  crane(x, y, U){
    const c = fit(this.add.image(x, y + U * 0.5, "crane"), U * 9).setOrigin(0.5, 1).setAlpha(0.6).setInteractive();
    c.baseScale = c.scale;
    sway(this, c, 1.5, 2200);
    c.on("pointerdown", () => {
      sfx.soft();
      this.tweens.killTweensOf(c);
      this.tweens.add({ targets: c, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => sway(this, c, 1.5, 2200) });
      const now = this.time.now;
      if (!this.lastCraneTalk || now - this.lastCraneTalk > 5000){ this.lastCraneTalk = now; speak("Sedang dibangun. Kumpulkan bintang, ya!"); }
    });
    return c;
  }

  decor(i, x, y, U){
    const kind = DECOR[i];
    let obj;
    if (kind === "pohon jeruk") obj = fit(this.add.image(x, y + U * 1.5, "tree"), U * 15).setOrigin(0.5, 1);
    else if (kind === "tumpukan jeruk"){
      obj = this.add.container(x, y);
      [[-3, 0], [3, 0], [0, -4.5]].forEach(([dx, dy]) => obj.add(fit(this.add.image(dx * U, dy * U, "orange"), U * 6)));
    } else if (kind === "balon"){
      obj = this.add.container(x, y);
      const cols = [COLOR.merahMuda, COLOR.kuning, COLOR.biru];
      const gg = this.add.graphics(); obj.add(gg);
      cols.forEach((col, k) => {
        const bx = (k - 1) * U * 3.5, by = -U * (12 + (k % 2) * 3);
        gg.lineStyle(U * 0.4, COLOR.garis, 1); gg.lineBetween(bx, by + U * 3, 0, 0);
        gg.fillStyle(col, 1); gg.fillEllipse(bx, by, U * 5, U * 6); gg.strokeEllipse(bx, by, U * 5, U * 6);
        gg.fillStyle(0xffffff, 0.6); gg.fillEllipse(bx - U, by - U * 1.4, U * 1.4, U * 1);
      });
    } else if (kind === "bunga"){
      obj = this.add.container(x, y);
      const gg = this.add.graphics(); obj.add(gg);
      [-4, 0, 4].forEach((dx, k) => {
        gg.lineStyle(U * 0.6, COLOR.hijauTua, 1); gg.lineBetween(dx * U, 0, dx * U, -U * 6);
        gg.fillStyle([COLOR.oranye, COLOR.merahMuda, COLOR.kuning][k], 1);
        for (let p = 0; p < 5; p++){ const a = p * Math.PI * 0.4; gg.fillCircle(dx * U + Math.cos(a) * U * 1.4, -U * 6 + Math.sin(a) * U * 1.4, U * 1.2); }
        gg.fillStyle(0xFFF4E0, 1); gg.fillCircle(dx * U, -U * 6, U * 0.9);
      });
    } else if (kind === "pelangi"){
      obj = this.add.container(x, y);
      const gg = this.add.graphics(); obj.add(gg);
      [COLOR.merahMuda, COLOR.oranye, COLOR.kuning, COLOR.hijau, COLOR.biru].forEach((col, k) => {
        gg.lineStyle(U * 1.3, col, 1); gg.beginPath(); gg.arc(0, 0, U * (9 - k * 1.3), Math.PI, 0); gg.strokePath();
      });
    }
    obj.baseScale = obj.scale;
    // Setiap hiasan bergoyang dengan caranya sendiri.
    sway(this, obj, { "pohon jeruk": 2, "tumpukan jeruk": 2, balon: 6, bunga: 4, pelangi: 1.5 }[kind] || 2, kind === "balon" ? 2000 : 1500);
    if (obj.type === "Container"){
      // Titik (0,0) wadah berada di tengah ukurannya, jadi kotak sentuh digeser setengah ukuran.
      obj.setSize(U * 14, U * 16);
      obj.setInteractive(new Phaser.Geom.Rectangle(0, -U * 8, U * 14, U * 17), Phaser.Geom.Rectangle.Contains);
    } else obj.setInteractive();
    obj.on("pointerdown", () => {
      sfx.pop(); burst(this, x, y - U * 8, U, COLOR.oranye, 6);
      this.tweens.add({ targets: obj, scaleX: obj.baseScale * 1.15, scaleY: obj.baseScale * 0.9, duration: 110, yoyo: true });
    });
    return obj;
  }

  // Panel pengaturan untuk orang tua (dibuka dengan menahan tombol roda gigi 3 detik).
  settings(){
    const { W, H, U } = unit(this);
    const d = data(this.game), s = d.settings;
    const layer = this.add.container(0, 0).setDepth(100);
    const shade = this.add.rectangle(0, 0, W, H, COLOR.garis, 0.6).setOrigin(0).setInteractive();
    const pw = Math.min(W * 0.9, U * 120), ph = Math.min(H * 0.92, U * 96);
    const px = (W - pw) / 2, py = (H - ph) / 2;
    const panel = this.add.graphics();
    panel.fillStyle(0xffffff, 1); panel.fillRoundedRect(px, py, pw, ph, U * 4);
    panel.lineStyle(U * 0.8, COLOR.garis, 1); panel.strokeRoundedRect(px, py, pw, ph, U * 4);
    layer.add([shade, panel]);
    const title = this.add.text(W / 2, py + U * 7, "Pengaturan orang tua", { fontFamily: FONT, fontSize: Math.round(U * 5.5) + "px", fontStyle: "bold", color: PALETTE.garis }).setOrigin(0.5);
    layer.add(title);

    const rowH = Math.min(U * 12, (ph - U * 20) / 9.5), bw = pw - U * 12;
    const rows = [
      ["sfx", "Efek suara"], ["music", "Musik"], ["voice", "Suara bicara"], ["english", "Hitung juga dalam bahasa Inggris"], ["rest", "Ajakan istirahat tiap 25 menit"]
    ];
    rows.forEach(([k, label], i) => {
      const y = py + U * 15 + rowH * 1.1 * i + rowH / 2;
      const b = this.pill(W / 2, y, bw, rowH, () => `${label}: ${s[k] ? "Nyala" : "Mati"}`, () => s[k] ? COLOR.hijau : COLOR.abuMuda, () => {
        s[k] = !s[k]; saveNow(this.game); setPrefs(s); if (k === "music" && s.music) startMusic();
      });
      layer.add(b);
    });
    // Mode tantangan: Kecil (lebih mudah, untuk adik), Biasa, Jagoan (lebih sulit, stopwatch dan rekor waktu).
    const MODES = ["kecil", "biasa", "jagoan"], MODE_NAME = { kecil: "Kecil (lebih mudah)", biasa: "Biasa", jagoan: "Jagoan (stopwatch dan rekor)" };
    const my = py + U * 15 + rowH * 1.1 * 5 + rowH / 2;
    layer.add(this.pill(W / 2, my, bw, rowH, () => `Tantangan: ${MODE_NAME[s.mode] || "Biasa"}`,
      () => ({ kecil: COLOR.hijau, biasa: COLOR.kuning, jagoan: COLOR.oranye })[s.mode] || COLOR.kuning, () => {
        s.mode = MODES[(MODES.indexOf(s.mode) + 1) % 3]; saveNow(this.game);
      }));
    // Pasang di layar HP: memakai tawaran pasang dari browser bila ada; kalau tidak, tunjukkan langkahnya.
    let tip = "";
    const iy = py + U * 15 + rowH * 1.1 * 6 + rowH / 2;
    const installLabel = () => {
      if (tip) return tip;
      const st = installState();
      return st === "terpasang" ? "Sudah terpasang di layar HP" : "Pasang di layar HP (bisa main tanpa internet)";
    };
    const inst = this.pill(W / 2, iy, bw, rowH, installLabel, () => installState() === "terpasang" ? COLOR.hijau : COLOR.kuning, () => {
      const st = installState();
      if (st === "siap"){
        tip = "Ikuti jendela pemasangan yang muncul";
        promptInstall().then(ok => { tip = ok ? "Terpasang! Cari ikon Super Mars di layar HP" : ""; if (inst.active) inst.redraw(); });
      }
      else if (st === "manual") tip = isIOS() ? "Ketuk tombol Bagikan, lalu Tambah ke Layar Utama" : "Buka menu browser (titik tiga), lalu Instal aplikasi";
    });
    layer.add(inst);
    // Hapus progres: harus ditahan 3 detik supaya tidak terhapus tak sengaja.
    const ry = py + U * 15 + rowH * 1.1 * 7 + rowH / 2;
    const resetBtn = this.pill(W / 2, ry, bw, rowH, () => "Tahan 3 detik: hapus semua bintang", () => 0xFFD9D9, null, 3, () => {
      const fresh = reset(); fresh.settings = s; this.game.registry.set("save", fresh); saveNow(this.game);
      layer.destroy(); this.scene.restart();
    });
    layer.add(resetBtn);
    const cy = py + U * 15 + rowH * 1.1 * 8 + rowH / 2;
    const close = this.pill(W / 2, cy, bw * 0.6, rowH, () => "Selesai", () => COLOR.oranye, () => {
      layer.destroy(); this.counter.set(data(this.game).stars);
    });
    layer.add(close);
  }

  // Tombol teks lebar. Jika holdSec diisi, tombol harus ditahan selama itu.
  pill(x, y, w, h, labelFn, colorFn, onTap, holdSec, onHold){
    const U = unit(this).U;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const t = this.add.text(0, 0, "", { fontFamily: FONT, fontSize: Math.round(Math.min(h * 0.38, U * 4.6)) + "px", fontStyle: "bold", color: PALETTE.garis, align: "center", wordWrap: { width: w - U * 6 } }).setOrigin(0.5);
    const prog = this.add.graphics();
    const draw = () => {
      g.clear(); g.fillStyle(colorFn(), 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      t.setText(labelFn());
    };
    draw();
    c.redraw = draw;
    c.add([g, prog, t]);
    c.setSize(w, h).setInteractive(new Phaser.Geom.Rectangle(0, 0, w, h), Phaser.Geom.Rectangle.Contains);
    if (holdSec){
      let t0 = 0, holding = false;
      const stop = () => { holding = false; prog.clear(); };
      c.on("pointerdown", () => { holding = true; t0 = this.time.now; });
      c.on("pointerup", stop); c.on("pointerout", stop);
      const ev = this.time.addEvent({ delay: 30, loop: true, callback: () => {
        if (!holding) return;
        const p = Math.min(1, (this.time.now - t0) / (holdSec * 1000));
        prog.clear(); prog.fillStyle(0xFF8A8A, 1); prog.fillRoundedRect(-w / 2, -h / 2, Math.max(h, w * p), h, h / 2);
        if (p >= 1){ stop(); sfx.star(); onHold(); }
      }});
      c.once("destroy", () => ev.remove());
    } else {
      const pressed = tapGuard(c);
      c.on("pointerup", p => { if (!pressed(p)) return; sfx.tap(); onTap(); if (c.active) draw(); });
    }
    return c;
  }
}

Object.defineProperties(__exp, { City: { get: () => City, enumerable: true } });
},
"src/core/starjar.js": function(__exp, __req){
// Toples bintang: pengganti angka bintang. Toples kaca yang terisi bintang menuju hadiah berikutnya
// (kado tempat bermain baru, peti harta, atau bos yang akan bangun). Di sebelahnya gambar hadiah itu.
// Anak tidak perlu bisa membaca angka: makin penuh toplesnya, makin dekat hadiahnya. Saat penuh, toples bersinar.
const { unit, fit, COLOR, burst } = __req("src/core/ui.js");
const { PALETTE } = __req("src/core/art.js");
const { sfx } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { MISSIONS } = __req("src/core/save.js");
const { starsNeed, CHEST_EVERY, OPEN_EVERY, bossNeed } = __req("src/core/adventure.js");
const { BOSSES, bossKind, makeBoss } = __req("src/core/bosses.js");

const L = PALETTE.garis;

// Hadiah terdekat setelah n bintang: { kind: "house" | "chest" | "boss", from, to }.
function nextGoal(d, n){
  const goals = [];
  const houses = MISSIONS.map((m, i) => starsNeed({ ...d, stars: 0 }, i)).filter(v => v > n);
  if (houses.length){ const to = Math.min(...houses); goals.push({ kind: "house", from: to - OPEN_EVERY, to }); }
  const ct = (Math.floor(n / CHEST_EVERY) + 1) * CHEST_EVERY;
  goals.push({ kind: "chest", from: ct - CHEST_EVERY, to: ct });
  const bn = bossNeed(d);
  if (bn > n) goals.push({ kind: "boss", from: d.boss ? bossNeed({ boss: d.boss - 1 }) : 0, to: bn });
  goals.sort((a, b) => a.to - b.to);
  return goals[0];
}

function goalIcon(scene, kind, s, d){
  const c = scene.add.container(0, 0), g = scene.add.graphics(), lw = Math.max(2, s * 0.07);
  c.add(g);
  if (kind === "house"){
    g.fillStyle(0xA879F0, 1); g.fillRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6, s * 0.08);
    g.lineStyle(lw, L, 1); g.strokeRoundedRect(-s * 0.4, -s * 0.2, s * 0.8, s * 0.6, s * 0.08);
    g.fillStyle(0xC59BFF, 1); g.fillRoundedRect(-s * 0.46, -s * 0.34, s * 0.92, s * 0.18, s * 0.06); g.strokeRoundedRect(-s * 0.46, -s * 0.34, s * 0.92, s * 0.18, s * 0.06);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.08, -s * 0.34, s * 0.16, s * 0.74);
    for (const sd of [-1, 1]){ g.fillEllipse(sd * s * 0.13, -s * 0.42, s * 0.22, s * 0.14); g.strokeEllipse(sd * s * 0.13, -s * 0.42, s * 0.22, s * 0.14); }
  } else if (kind === "chest"){
    g.fillStyle(0xB5703A, 1); g.fillRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.5, s * 0.06);
    g.lineStyle(lw, L, 1); g.strokeRoundedRect(-s * 0.42, -s * 0.12, s * 0.84, s * 0.5, s * 0.06);
    g.fillStyle(0xD58A4A, 1); g.fillRoundedRect(-s * 0.44, -s * 0.38, s * 0.88, s * 0.28, { tl: s * 0.2, tr: s * 0.2, bl: 0, br: 0 });
    g.strokeRoundedRect(-s * 0.44, -s * 0.38, s * 0.88, s * 0.28, { tl: s * 0.2, tr: s * 0.2, bl: 0, br: 0 });
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.08, -s * 0.2, s * 0.16, s * 0.2); g.strokeRect(-s * 0.08, -s * 0.2, s * 0.16, s * 0.2);
  } else {
    const b = makeBoss(scene, bossKind(d.boss || 0), s * (BOSSES[bossKind(d.boss || 0)].key === "robot" ? 0.8 : 1));
    b.setMood("sleep").setTint(0.45); c.add(b);
  }
  return c;
}

function starJar(scene, x, y, U, count){
  const c = scene.add.container(x, y), d = data(scene.game);
  const bg = scene.add.graphics();
  bg.fillStyle(0xffffff, 0.92); bg.fillRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  bg.lineStyle(U * 0.8, COLOR.garis, 1); bg.strokeRoundedRect(-U * 2, -U * 6, U * 24, U * 12, U * 6);
  const jw = U * 8, jh = U * 9.5, jx = U * 4, jy = U * 0.8; // toples: tengah jx, dasar jy + jh/2
  const glass = scene.add.graphics(), fill = scene.add.graphics(), front = scene.add.graphics();
  glass.fillStyle(0xE6F7FF, 0.95); glass.fillRoundedRect(jx - jw / 2, jy - jh / 2, jw, jh, U * 2);
  const glow = scene.add.circle(jx, jy, U * 7, 0xFFF4A0, 0).setBlendMode(Phaser.BlendModes.ADD);
  front.lineStyle(U * 0.6, L, 1); front.strokeRoundedRect(jx - jw / 2, jy - jh / 2, jw, jh, U * 2);
  front.fillStyle(0xffffff, 0.75); front.fillRoundedRect(jx - jw / 2 + U * 1, jy - jh / 2 + U * 1.5, U * 1.1, jh * 0.5, U * 0.5);
  front.fillStyle(COLOR.oranye, 1); front.fillRoundedRect(jx - jw * 0.42, jy - jh / 2 - U * 2, jw * 0.84, U * 2.4, U * 0.8);
  front.lineStyle(U * 0.5, L, 1); front.strokeRoundedRect(jx - jw * 0.42, jy - jh / 2 - U * 2, jw * 0.84, U * 2.4, U * 0.8);
  // Bintang kecil yang tampak menumpuk di dalam toples (muncul sesuai tinggi isinya).
  const minis = [];
  const spots = [[-0.25, 0.85], [0.2, 0.88], [0, 0.7], [-0.28, 0.55], [0.26, 0.58], [-0.05, 0.42], [0.22, 0.3], [-0.25, 0.25], [0.03, 0.13]];
  for (const [fx, fy] of spots){
    const m = scene.add.star(jx + fx * jw, jy + jh / 2 - fy * jh, 5, U * 0.6, U * 1.25, 0xFFF4A0).setStrokeStyle(U * 0.25, 0xE0A800);
    m.fy = fy; m.angle = Math.random() * 60; minis.push(m);
  }
  const goalBox = scene.add.container(U * 15.5, 0);
  c.add([bg, glow, glass, fill, ...minis, front, goalBox]);
  let n = count, k = 0, goal = null, shownK = 0;
  const paint = kk => {
    shownK = kk;
    const h = (jh - U * 1.2) * kk;
    fill.clear();
    if (h > 0.5){ fill.fillStyle(COLOR.kuning, 1); fill.fillRoundedRect(jx - jw / 2 + U * 0.6, jy + jh / 2 - U * 0.6 - h, jw - U * 1.2, h, Math.min(U * 1.4, h / 2)); }
    minis.forEach(m => m.setVisible(m.fy <= kk + 0.04 && kk > 0));
  };
  const setGoal = () => {
    goal = nextGoal(d, n);
    goalBox.removeAll(true);
    goalBox.add(goalIcon(scene, goal.kind, U * 9, d));
    k = Phaser.Math.Clamp((n - goal.from) / Math.max(1, goal.to - goal.from), 0, 1);
  };
  setGoal(); paint(k);
  scene.tweens.add({ targets: goalBox, angle: { from: -6, to: 6 }, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  c.icon = goalBox;
  // Satu bintang lagi masuk: isinya naik; kalau sampai penuh, toples bersinar dan hadiahnya melompat, lalu mulai lagi menuju hadiah berikutnya.
  c.set = v => {
    const old = goal;
    n = v;
    const kk = old ? Phaser.Math.Clamp((n - old.from) / Math.max(1, old.to - old.from), 0, 1) : 0;
    const o = { k: shownK };
    scene.tweens.add({ targets: o, k: kk, duration: 300, ease: "Back.easeOut", onUpdate: () => paint(o.k) });
    scene.tweens.add({ targets: [glass, front], scaleX: 1.06, duration: 90, yoyo: true });
    if (kk >= 1){
      sfx.ding();
      scene.tweens.add({ targets: glow, fillAlpha: { from: 0.9, to: 0 }, scale: { from: 0.6, to: 1.8 }, duration: 700 });
      scene.tweens.add({ targets: goalBox, y: -U * 3, scale: 1.3, duration: 220, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
      burst(scene, c.x + goalBox.x, c.y, U, COLOR.kuning, 8);
      scene.time.delayedCall(900, () => { if (!c.active) return; setGoal(); const o2 = { k: 1 }; scene.tweens.add({ targets: o2, k, duration: 500, onUpdate: () => paint(o2.k) }); });
    } else k = kk;
  };
  c.goal = () => goal;
  c.level = () => shownK;
  return c;
}

Object.defineProperties(__exp, { nextGoal: { get: () => nextGoal, enumerable: true }, starJar: { get: () => starJar, enumerable: true } });
},
"src/core/adventure.js": function(__exp, __req){
// Peta petualangan bertahap: aturan rumah yang terbuka, peti hadiah, dan bos mini.
// Prinsip: tidak pernah mengunci permainan yang sudah pernah dimainkan anak. Delapan tempat pertama selalu terbuka;
// sesudahnya satu tempat baru terbuka setiap OPEN_EVERY bintang, supaya selalu ada yang dinanti.
const { MISSIONS } = __req("src/core/save.js");

const OPEN_START = 8;
const OPEN_EVERY = 5;
const CHEST_EVERY = 8;
const BOSS_FIRST = 20;
const BOSS_NEXT = 20;

const played = (d, m) => (d.wins[m] || 0) > 0 || (d.levels[m] || []).some(v => v > 0);
const openCount = d => Math.min(MISSIONS.length, OPEN_START + Math.floor(d.stars / OPEN_EVERY));
// Tempat yang pernah terlihat terbuka (openSeen) tidak pernah terkunci lagi, walau daftar permainan bertambah.
const isOpen = (d, i) => i < openCount(d) || played(d, MISSIONS[i]) || (Array.isArray(d.openSeen) && d.openSeen.includes(MISSIONS[i]));
// Bintang total yang dibutuhkan supaya tempat ke-i terbuka (0 = sudah terbuka).
function starsNeed(d, i){
  if (isOpen(d, i)) return 0;
  return (i - OPEN_START + 1) * OPEN_EVERY;
}
const openSet = d => MISSIONS.filter((m, i) => isOpen(d, i));

// Peti hadiah: satu setiap CHEST_EVERY bintang. ready = peti yang siap dibuka sekarang.
const chestsEarned = d => Math.floor(d.stars / CHEST_EVERY);
const chestsReady = d => Math.max(0, chestsEarned(d) - (d.chests || 0));
const chestProgress = d => (d.stars % CHEST_EVERY) / CHEST_EVERY;

// Bos mini bergiliran (Awan Cemberut, Raja Nyamuk, Robot Karat): bos pertama di BOSS_FIRST bintang, lalu bos baru setiap BOSS_NEXT bintang.
const bossNeed = d => BOSS_FIRST + (d.boss || 0) * BOSS_NEXT;
const bossReady = d => d.stars >= bossNeed(d);

Object.defineProperties(__exp, { OPEN_START: { get: () => OPEN_START, enumerable: true }, OPEN_EVERY: { get: () => OPEN_EVERY, enumerable: true }, CHEST_EVERY: { get: () => CHEST_EVERY, enumerable: true }, BOSS_FIRST: { get: () => BOSS_FIRST, enumerable: true }, BOSS_NEXT: { get: () => BOSS_NEXT, enumerable: true }, played: { get: () => played, enumerable: true }, openCount: { get: () => openCount, enumerable: true }, isOpen: { get: () => isOpen, enumerable: true }, starsNeed: { get: () => starsNeed, enumerable: true }, openSet: { get: () => openSet, enumerable: true }, chestsEarned: { get: () => chestsEarned, enumerable: true }, chestsReady: { get: () => chestsReady, enumerable: true }, chestProgress: { get: () => chestProgress, enumerable: true }, bossNeed: { get: () => bossNeed, enumerable: true }, bossReady: { get: () => bossReady, enumerable: true } });
},
"src/core/bosses.js": function(__exp, __req){
// Galeri bos mini yang datang bergiliran setiap 20 bintang: Awan Cemberut, Raja Nyamuk, Robot Karat (lalu kembali, lebih kuat).
// Setiap bos digambar sendiri dengan Graphics, ukuran S = lebar bos. Semua punya antarmuka sama:
// setMood(grumpy | angry | ouch | happy | sleep), setTint(0 = masih nakal, 1 = sudah ceria dan bersih), mood(), body, S, anim(t).
// Setiap bos juga punya "peluru" sendiri yang bisa diketuk anak: tetes hujan, nyamuk kecil, mur dan baut.
const L = 0x2B2350;
const lerpCol = (a, b, t) => {
  const ca = Phaser.Display.Color.ValueToColor(a), cb = Phaser.Display.Color.ValueToColor(b);
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(ca, cb, 100, Math.round(Phaser.Math.Clamp(t, 0, 1) * 100));
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
};

// Awan bermuka. S = lebar awan. setMood: grumpy, angry, ouch, happy, sleep. setTint(0 = abu kelabu, 1 = putih bersih).
function grumpyCloud(scene, S){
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
function mosquitoKing(scene, S){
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
function rustyRobot(scene, S){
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

const BOSSES = [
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
const bossKind = n => ((n || 0) % BOSSES.length + BOSSES.length) % BOSSES.length;
function makeBoss(scene, kind, S){
  const c = BOSSES[kind].make(scene, S);
  if (c.anim){
    const tick = time => { if (c.active) c.anim(time / 1000); };
    scene.events.on("update", tick); c.once("destroy", () => scene.events.off("update", tick));
  }
  return c;
}

// Peluru bos yang bisa diketuk. Wadah di (x, y); kind: drop, mosquito, nut.
function projectile(scene, kind, x, y, U){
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

Object.defineProperties(__exp, { lerpCol: { get: () => lerpCol, enumerable: true }, grumpyCloud: { get: () => grumpyCloud, enumerable: true }, mosquitoKing: { get: () => mosquitoKing, enumerable: true }, rustyRobot: { get: () => rustyRobot, enumerable: true }, BOSSES: { get: () => BOSSES, enumerable: true }, bossKind: { get: () => bossKind, enumerable: true }, makeBoss: { get: () => makeBoss, enumerable: true }, projectile: { get: () => projectile, enumerable: true } });
},
"src/core/missions.js": function(__exp, __req){
// Daftar misi Kota Jeruk: gambar rumah, nama yang diucapkan, dan pujian setelah ronde.
const { angka } = __req("src/core/audio.js");

const MISSION_INFO = {
  nyamuk:  { house: "houseNyamuk",  name: "Pasukan Nyamuk!" },
  bola:    { house: "houseBola",    name: "Bola Super!" },
  balon:   { house: "houseBalon",   name: "Balon Lepas!" },
  bebek:   { house: "houseBebek",   name: "Mandikan Bebek!" },
  kereta:  { house: "houseKereta",  name: "Kereta Buah!" },
  terbang: { house: "houseTerbang", name: "Terbang, Super Mars!" },
  dapur:   { house: "houseDapur",   name: "Dapur Pahlawan!" },
  tiru:    { house: "houseJejak",   name: "Tiru Gerakan Super L!" },
  jejak:   { house: "houseJejak",   name: "Jejak Pahlawan!" },
  gigi:    { house: "houseJejak",   name: "Sikat Gigi Super!" },
  umpet:   { house: "houseJejak",   name: "Petak Umpet Kucing!" },
  warna:   { house: "houseJejak",   name: "Mewarnai Ajaib!" },
  gambar:  { house: "houseJejak",   name: "Gambar Titik Ajaib!" },
  puzzle:  { house: "houseJejak",   name: "Puzzle Ajaib!" },
  pola:    { house: "houseJejak",   name: "Parade Pola!" },
  kartu:   { house: "houseJejak",   name: "Kartu Ingat!" },
  lari:    { house: "houseJejak",   name: "Lari Super Mars!" },
  labirin: { house: "houseJejak",   name: "Labirin Kucing!" },
  musik:   { house: "houseJejak",   name: "Musik Super L!" },
  makan:   { house: "houseBebek",   name: "Kasih Makan Hewan!" }
};

// Pujian yang menyebut apa yang baru saja dilakukan anak (bukan sekadar "bagus").
function praise(info){
  const n = angka(info.count || 0);
  switch (info.mission){
    case "nyamuk": return info.gaveUp ? "Kamu sudah berani mencoba! Nanti kita tepuk lagi, ya."
      : `Hebat! Kamu menepuk ${n} nyamuk! Mars bisa tidur siang sekarang.`;
    case "bola": return info.assisted ? "Kita jatuhkan bersama-sama! Kerja sama yang hebat!"
      : `Wah! ${n} kotak jatuh semua! Lemparanmu kuat sekali!`;
    case "balon": return info.gaveUp ? "Balonnya terbang tinggi! Kamu sudah berani mencoba."
      : info.mode === "number" ? `Hebat! Kamu menangkap balon satu sampai ${n}, urut!`
      : `Hore! ${n} balon kembali ke Super L! Pestanya jadi meriah!`;
    case "bebek": return info.assisted ? "Kita mandikan bebek bersama-sama! Semua bersih!"
      : `Wah! ${n} bebek jadi bersih dan wangi! Kwek kwek, terima kasih!`;
    case "kereta": return info.assisted ? "Mars bantu sedikit, dan keretanya berangkat! Tuut tuut!"
      : info.shapes ? "Pintar! Semua bentuk masuk ke gerbong yang pas!"
      : `Hebat! ${n} buah masuk ke gerbong yang warnanya sama! Tuut tuut!`;
    case "terbang": return info.gaveUp ? "Wah, kita sudah terbang jauh sekali! Hebat!"
      : `Super! Mars terbang dan mengambil ${n} jeruk!`;
    case "dapur": return `Hebat! Kamu melayani ${n} pelanggan! Semua kucing kenyang!`;
    case "jejak": return info.set === "huruf" ? "Keren! Kamu menulis huruf seperti pahlawan!"
      : `Pintar! ${n} jejak selesai, Mars dapat banyak jeruk!`;
    case "tiru": return info.onBeat >= 6 ? `Wah! Kamu menari pas dengan irama ${angka(info.onBeat)} kali! Super L bangga!` : `Keren! Kamu meniru ${n} tarian Super L!`;
    case "umpet": return `Ciluk ba! ${n} kucing ketemu semua! Matamu jeli sekali!`;
    case "warna": return info.mode === "campur" || info.mode === "pesancampur" ? `Hebat! Kamu bisa mencampur warna! ${n} gambar jadi hidup!`
      : info.mode === "pesan" ? `Pintar! Kamu mendengarkan Mars dan mewarnai ${n} gambar!` : `Cantik sekali! ${n} gambar jadi berwarna dan hidup!`;
    case "gambar": return info.by === 2 ? "Wah! Kamu menghitung loncat dua sambil menggambar!" : `Keren! Kamu menyambung titik dan menggambar ${n} gambar!`;
    case "puzzle": return info.pieces >= 6 ? `Wah! Puzzle ${angka(info.pieces)} potong pun bisa kamu susun!` : `Hebat! ${n} gambar tersusun lagi dan jadi hidup!`;
    case "pola": return `Pintar! Kamu melanjutkan ${n} pola, paradenya bernyanyi!`;
    case "lari": return info.hits === 0 ? "Wow! Lari tanpa tersandung sekali pun! Kamu juara!" : `Hebat! Super Mars sampai di finis dan dapat ${n} jeruk!`;
    case "makan": return `${n} hewan sudah kenyang! Kamu tahu makanan kesukaan mereka!`;
    case "musik": return info.mode === "lagu" ? `Merdu! Kamu memainkan ${info.song} sampai habis!` : info.mode === "ikuti" ? `Telingamu hebat! ${n} lagu kamu tirukan dengan pas!` : "Wah, kamu bikin lagu sendiri! Super L suka sekali!";
    case "labirin": return `Pintar! ${n} anak kucing pulang lewat labirin!`;
    case "kartu": return `Ingatanmu hebat! ${n} pasang kartu ketemu semua!`;
    case "gigi": return `Hebat! ${n} kuman kabur, gigi ${info.patient || "kucing"} bersih berkilau!`;
  }
  return "Hebat sekali!";
}

Object.defineProperties(__exp, { MISSION_INFO: { get: () => MISSION_INFO, enumerable: true }, praise: { get: () => praise, enumerable: true } });
},
"src/scenes/landmarks.js": function(__exp, __req){
// Tempat bermain di Kota Jeruk. Setiap tempat memperlihatkan permainannya sendiri (balon melayang, bebek berenang,
// kereta berjalan) supaya anak yang belum bisa membaca langsung tahu isinya. Semua digambar di sekitar titik (0,0) =
// tengah pulau rumput, dengan s = lebar pulau. Setiap tempat punya gerak diam sendiri dan reaksi saat disentuh.
const { fit, COLOR, burst } = __req("src/core/ui.js");
const { sfx, playNote } = __req("src/core/audio.js");

const LINE = COLOR.garis;

// Pulau rumput tempat setiap permainan berdiri.
function pad(scene, c, s, accent){
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.12); g.fillEllipse(0, s * 0.05, s * 1.02, s * 0.36);
  g.fillStyle(0x6DBF55, 1); g.fillEllipse(0, s * 0.02, s * 0.98, s * 0.36);
  g.fillStyle(0x8BD36E, 1); g.fillEllipse(0, -s * 0.01, s * 0.98, s * 0.33);
  g.lineStyle(Math.max(2, s * 0.018), LINE, 1); g.strokeEllipse(0, s * 0.005, s * 0.98, s * 0.35);
  // Pinggir berwarna khas tiap permainan, supaya tiap pulau mudah dibedakan.
  g.lineStyle(Math.max(2, s * 0.03), accent, 0.95); g.beginPath();
  for (let k = 0; k <= 16; k++){ const a = 0.35 + (Math.PI - 0.7) * k / 16, px = Math.cos(a) * s * 0.45, py = s * 0.005 + Math.sin(a) * s * 0.15; k ? g.lineTo(px, py) : g.moveTo(px, py); }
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
      const shape = i === 4 ? scene.add.text(0, 0, "?", { fontFamily: "sans-serif", fontSize: Math.round(s * 0.16) + "px", fontStyle: "bold", color: "#3D8BFF", stroke: "#2B2350", strokeThickness: Math.max(2, s * 0.02) }).setOrigin(0.5)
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
function landmark(scene, mission, x, y, s){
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

Object.defineProperties(__exp, { landmark: { get: () => landmark, enumerable: true } });
},
"src/core/install.js": function(__exp, __req){
// Pasang di layar HP: daftarkan service worker (supaya jalan tanpa internet) dan simpan tawaran pasang dari browser.
// Tawaran itu hanya dipakai dari Pengaturan orang tua, jadi anak tidak pernah melihat jendela pemasangan.
let deferred = null, installed = false;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
window.addEventListener("appinstalled", () => { installed = true; deferred = null; });

function registerSW(){
  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  const go = () => navigator.serviceWorker.register("sw.js").catch(() => {});
  if (document.readyState === "complete") go(); else window.addEventListener("load", go);
}

// "terpasang": sudah dibuka sebagai aplikasi; "siap": browser menawarkan pemasangan; "manual": pasang lewat menu browser.
function installState(){
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  if (installed || standalone) return "terpasang";
  if (new URLSearchParams(location.search).get("pasang") === "manual") return "manual"; // uji
  return deferred ? "siap" : "manual";
}

function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }

function promptInstall(){
  if (!deferred) return Promise.resolve(false);
  const e = deferred; deferred = null;
  e.prompt();
  return e.userChoice.then(c => { if (c.outcome === "accepted") installed = true; return c.outcome === "accepted"; }).catch(() => false);
}

Object.defineProperties(__exp, { registerSW: { get: () => registerSW, enumerable: true }, installState: { get: () => installState, enumerable: true }, isIOS: { get: () => isIOS, enumerable: true }, promptInstall: { get: () => promptInstall, enumerable: true } });
},
"src/scenes/cityAdventure.js": function(__exp, __req){
// Bagian petualangan di Kota Jeruk: kado yang menutup tempat bermain yang belum terbuka, animasi membuka tempat baru,
// peti harta berisi topi, tombol ganti topi, dan Awan Cemberut (bos mini) di langit.
const { unit, fit, COLOR, burst, text } = __req("src/core/ui.js");
const { sfx, speak, pick } = __req("src/core/audio.js");
const { data, saveNow } = __req("src/core/progress.js");
const { sparkle, goTo } = __req("src/core/anim.js");
const { MISSION_INFO } = __req("src/core/missions.js");
const { MISSIONS } = __req("src/core/save.js");
const { chestsReady, chestProgress, CHEST_EVERY, OPEN_EVERY, bossReady, bossNeed } = __req("src/core/adventure.js");
const { HATS, hatFromChest, ownedHats, wornHat, nextHat, setWorn, drawHat, hatIcon, wearHat } = __req("src/core/hats.js");
const { sunburst, popper, confettiRain } = __req("src/core/party.js");
const { BOSSES, bossKind, makeBoss } = __req("src/core/bosses.js");

const L = 0x2B2350;
let lastTalk = 0;
const talk = (scene, line, gap = 3500) => { const now = scene.time.now; if (now - lastTalk < gap) return; lastTalk = now; speak(line); };

// ---------- kado penutup tempat yang belum terbuka ----------
function giftCover(scene, c, s, need){
  const { U } = unit(scene);
  c.list.forEach(o => { o.__a = o.alpha; o.setAlpha(0.22); });
  const gift = scene.add.container(0, -s * 0.32);
  const g = scene.add.graphics(), lw = Math.max(2.5, s * 0.03);
  const bw = s * 0.62, bh = s * 0.46;
  g.fillStyle(L, 0.15); g.fillEllipse(0, bh * 0.62, bw * 1.1, s * 0.12);
  g.fillStyle(0xA879F0, 1); g.fillRoundedRect(-bw / 2, -bh / 2 + s * 0.06, bw, bh, s * 0.05);
  g.lineStyle(lw, L, 1); g.strokeRoundedRect(-bw / 2, -bh / 2 + s * 0.06, bw, bh, s * 0.05);
  g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.06, -bh / 2 + s * 0.06, s * 0.12, bh);
  g.lineStyle(lw * 0.8, L, 1); g.strokeRect(-s * 0.06, -bh / 2 + s * 0.06, s * 0.12, bh);
  g.fillStyle(0xffffff, 0.5); [[-0.2, 0.05], [0.18, 0.18], [-0.15, 0.22]].forEach(([x, y]) => g.fillCircle(x * s, y * s, s * 0.025));
  const lid = scene.add.container(0, -bh / 2 + s * 0.06);
  const lg = scene.add.graphics();
  lg.fillStyle(0xC59BFF, 1); lg.fillRoundedRect(-bw * 0.56, -s * 0.12, bw * 1.12, s * 0.13, s * 0.04);
  lg.lineStyle(lw, L, 1); lg.strokeRoundedRect(-bw * 0.56, -s * 0.12, bw * 1.12, s * 0.13, s * 0.04);
  lg.fillStyle(0xFFD23F, 1); lg.fillRect(-s * 0.065, -s * 0.12, s * 0.13, s * 0.13);
  // Pita kupu-kupu di atas tutup.
  lg.fillStyle(0xFFD23F, 1); lg.lineStyle(lw * 0.8, L, 1);
  for (const sd of [-1, 1]){ lg.fillEllipse(sd * s * 0.1, -s * 0.18, s * 0.17, s * 0.11); lg.strokeEllipse(sd * s * 0.1, -s * 0.18, s * 0.17, s * 0.11); }
  lg.fillCircle(0, -s * 0.17, s * 0.045); lg.strokeCircle(0, -s * 0.17, s * 0.045);
  lid.add(lg);
  // Label tanpa angka: lima bintang kecil. Kado berikutnya terisi satu bintang setiap kali anak mendapat bintang;
  // kado yang masih jauh menunggu dengan bintang kosong.
  const tag = scene.add.container(0, bh * 0.5 + s * 0.12);
  const tg = scene.add.graphics(); tg.fillStyle(0xffffff, 1); tg.fillRoundedRect(-s * 0.36, -s * 0.09, s * 0.72, s * 0.18, s * 0.09);
  tg.lineStyle(lw * 0.8, L, 1); tg.strokeRoundedRect(-s * 0.36, -s * 0.09, s * 0.72, s * 0.18, s * 0.09);
  tag.add(tg);
  const have = Phaser.Math.Clamp(data(scene.game).stars - (need - OPEN_EVERY), 0, OPEN_EVERY);
  for (let k = 0; k < OPEN_EVERY; k++){
    const st = scene.add.star(-s * 0.26 + k * s * 0.13, 0, 5, s * 0.025, s * 0.055, k < have ? COLOR.kuning : 0xE6E9F0).setStrokeStyle(lw * 0.45, k < have ? 0xE0A800 : 0xC9CFDA);
    tag.add(st);
    if (k < have) scene.tweens.add({ targets: st, scale: 1.25, duration: 500, yoyo: true, repeat: -1, delay: k * 120, repeatDelay: 1800 });
  }
  gift.add([g, lid, tag]);
  c.add(gift);
  gift.lid = lid; gift.need = need;
  // Kado berdenyut pelan dan sesekali melompat kecil, seolah ada sesuatu di dalamnya.
  gift.idle = scene.tweens.add({ targets: lid, y: lid.y - s * 0.03, duration: 380, yoyo: true, repeat: -1, repeatDelay: 2200, delay: Math.random() * 1500, ease: "Quad.easeOut" });
  c.gift = gift;
  return gift;
}

function lockedTap(scene, c){
  const d = data(scene.game), gift = c.gift;
  if (!gift) return;
  sfx.boing();
  scene.tweens.add({ targets: gift, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => { gift.angle = 0; } });
  const left = Math.max(1, gift.need - d.stars);
  talk(scene, left === 1 ? "Kado ini terbuka dengan satu bintang lagi! Ayo main!" : `Kumpulkan ${left} bintang lagi untuk membuka kado ini!`);
}

// Tempat baru terbuka: kado bergetar, tutupnya melompat, kertas warna meledak, tempatnya muncul memantul.
function unlockHouse(scene, c, m, done){
  const gift = c.gift, { U } = unit(scene), s = c.s;
  if (!gift){ done && done(); return; }
  if (gift.idle) gift.idle.stop();
  scene.tweens.chain({ targets: gift, tweens: [
    { angle: -12, duration: 90, onStart: () => sfx.tick() }, { angle: 12, duration: 90 }, { angle: -14, duration: 90, onStart: () => sfx.tick() },
    { angle: 14, duration: 90 }, { angle: 0, scaleX: 1.2, scaleY: 0.8, duration: 160, onStart: () => sfx.tick() },
    { scaleX: 0.9, scaleY: 1.15, duration: 120 }
  ], onComplete: () => {
    sfx.pop(); sfx.star();
    const wx = c.x, wy = c.y - s * 0.32;
    // Tutup kado terbang berputar ke atas.
    const lid = gift.lid, lx = wx, ly = wy + lid.y;
    gift.remove(lid); lid.setPosition(lx, ly).setDepth(60); scene.add.existing(lid);
    scene.tweens.add({ targets: lid, y: ly - s * 1.4, x: lx + (Math.random() < 0.5 ? -1 : 1) * s * 0.6, angle: 540, alpha: 0, duration: 900, ease: "Quad.easeOut", onComplete: () => lid.destroy() });
    const sb = sunburst(scene, wx, wy, s * 0.9, { depth: 9 });
    scene.tweens.add({ targets: sb, alpha: 0, delay: 1100, duration: 500, onComplete: () => sb.destroy() });
    burst(scene, wx, wy, U, COLOR.kuning, 16); burst(scene, wx, wy, U, COLOR.merahMuda, 10);
    popper(scene, wx - s * 0.3, wy, -70, { depth: 60, n: 12, quiet: true }); popper(scene, wx + s * 0.3, wy, -110, { depth: 60, n: 12, quiet: true, color: COLOR.biru });
    gift.destroy(); c.gift = null;
    c.list.forEach(o => { scene.tweens.add({ targets: o, alpha: o.__a === undefined ? 1 : o.__a, duration: 300 }); });
    c.setScale(0.4);
    scene.tweens.add({ targets: c, scale: 1, duration: 650, ease: "Elastic.easeOut", easeParams: [1.1, 0.5] });
    sfx.cheer();
    speak("Hore! Tempat baru terbuka: " + MISSION_INFO[m].name);
    scene.time.delayedCall(900, () => done && done());
  }});
}

// ---------- peti harta ----------
function chestArt(scene, S){
  const c = scene.add.container(0, 0), lw = Math.max(2.5, S * 0.06);
  const body = scene.add.graphics();
  body.fillStyle(0xB5703A, 1); body.fillRoundedRect(-S * 0.5, -S * 0.12, S, S * 0.55, S * 0.08);
  body.lineStyle(lw, L, 1); body.strokeRoundedRect(-S * 0.5, -S * 0.12, S, S * 0.55, S * 0.08);
  body.fillStyle(0xFFD23F, 1); body.fillRect(-S * 0.36, -S * 0.12, S * 0.12, S * 0.55); body.fillRect(S * 0.24, -S * 0.12, S * 0.12, S * 0.55);
  body.lineStyle(lw * 0.6, L, 1); body.strokeRect(-S * 0.36, -S * 0.12, S * 0.12, S * 0.55); body.strokeRect(S * 0.24, -S * 0.12, S * 0.12, S * 0.55);
  body.fillStyle(0xFFD23F, 1); body.fillRoundedRect(-S * 0.1, -S * 0.08, S * 0.2, S * 0.2, S * 0.04); body.strokeRoundedRect(-S * 0.1, -S * 0.08, S * 0.2, S * 0.2, S * 0.04);
  body.fillStyle(L, 1); body.fillCircle(0, S * 0.02, S * 0.035);
  // Tutup melengkung; titik putarnya di engsel belakang supaya bisa terbuka ke atas.
  const lid = scene.add.container(0, -S * 0.12), lg = scene.add.graphics();
  lg.fillStyle(0xD08A4C, 1); lg.slice(0, 0, S * 0.5, Math.PI, 0, false); lg.fillPath();
  lg.lineStyle(lw, L, 1); lg.beginPath(); lg.arc(0, 0, S * 0.5, Math.PI, 0, false); lg.closePath(); lg.strokePath();
  lg.fillStyle(0xFFD23F, 1); lg.fillRect(-S * 0.36, -S * 0.36, S * 0.12, S * 0.36); lg.fillRect(S * 0.24, -S * 0.36, S * 0.12, S * 0.36);
  lid.add(lg);
  c.add([body, lid]); c.lid = lid;
  return c;
}

function chestButton(scene, x, y, size, getHero){
  const { U } = unit(scene);
  const c = scene.add.container(x, y).setDepth(70);
  const glow = scene.add.circle(0, 0, size * 0.62, 0xFFE27A, 0.9);
  const plate = scene.add.circle(0, 0, size * 0.5, 0xffffff).setStrokeStyle(U * 0.6, L);
  const art = chestArt(scene, size * 0.62); art.y = -size * 0.05;
  const prog = scene.add.graphics();
  const badge = scene.add.container(size * 0.38, -size * 0.36);
  const bd = scene.add.circle(0, 0, size * 0.2, COLOR.merah).setStrokeStyle(U * 0.45, L), bt = text(scene, 0, 0, "", size * 0.24);
  badge.add([bd, bt]);
  c.add([glow, plate, prog, art, badge]);
  c.setSize(size * 1.2, size * 1.2).setInteractive();
  let pulse = null, hopEv = null;
  c.refresh = () => {
    const d = data(scene.game), n = chestsReady(d);
    prog.clear();
    if (pulse){ pulse.stop(); pulse = null; } if (hopEv){ hopEv.remove(); hopEv = null; }
    glow.setVisible(n > 0); badge.setVisible(n > 0); bt.setText(String(n));
    if (n > 0){
      pulse = scene.tweens.add({ targets: glow, scale: { from: 0.85, to: 1.2 }, alpha: { from: 0.9, to: 0.3 }, duration: 700, yoyo: true, repeat: -1 });
      hopEv = scene.time.addEvent({ delay: 1500, loop: true, callback: () => {
        scene.tweens.chain({ targets: art, tweens: [{ y: art.y - size * 0.14, angle: -8, duration: 160, ease: "Quad.easeOut" }, { y: -size * 0.05, angle: 0, duration: 260, ease: "Bounce.easeOut" }] });
        scene.tweens.add({ targets: art.lid, angle: -18, duration: 140, yoyo: true });
        if (c.visible) burst(scene, c.x, c.y - size * 0.2, U, COLOR.kuning, 4);
      }});
      art.setAlpha(1);
    } else {
      // Busur kuning di sekeliling: berapa dekat menuju peti berikutnya.
      const k = chestProgress(d);
      prog.lineStyle(U * 1.1, 0xE8EBF2, 1); prog.beginPath(); prog.arc(0, 0, size * 0.5, 0, Math.PI * 2); prog.strokePath();
      if (k > 0){ prog.lineStyle(U * 1.1, COLOR.kuning, 1); prog.beginPath(); prog.arc(0, 0, size * 0.5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); prog.strokePath(); }
      art.setAlpha(0.75);
    }
  };
  c.refresh();
  c.on("pointerdown", () => {
    const d = data(scene.game);
    if (scene.entering || scene.chestOpen) return;
    if (chestsReady(d) > 0) return openChest(scene, c, getHero);
    sfx.soft();
    scene.tweens.add({ targets: art, angle: { from: -10, to: 10 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => { art.angle = 0; } });
    const left = CHEST_EVERY - (d.stars % CHEST_EVERY);
    talk(scene, left === 1 ? "Satu bintang lagi, peti harta terbuka!" : `Peti harta! Kumpulkan ${left} bintang lagi.`);
  });
  return c;
}

// Membuka peti: peti besar di tengah, bergetar, tutup terbuka dengan cahaya, topi baru terbang ke kepala pahlawan.
function openChest(scene, btn, getHero){
  const { W, H, U } = unit(scene), d = data(scene.game);
  scene.chestOpen = true;
  const layer = scene.add.container(0, 0).setDepth(110);
  const shade = scene.add.rectangle(0, 0, W, H, L, 0).setOrigin(0).setInteractive();
  scene.tweens.add({ targets: shade, fillAlpha: 0.55, duration: 300 });
  const S = Math.min(W, H) * 0.42, cx = W / 2, cy = H * 0.55;
  const chest = chestArt(scene, S); chest.setPosition(btn.x, btn.y).setScale(0.2);
  layer.add([shade, chest]);
  sfx.whoosh();
  scene.tweens.add({ targets: chest, x: cx, y: cy, scale: 1, duration: 520, ease: "Back.easeOut" });
  speak("Peti harta! Ketuk petinya!");
  let taps = 0, opened = false;
  const shake = () => {
    if (opened) return;
    taps++; sfx.tick();
    scene.tweens.killTweensOf(chest);
    chest.setPosition(cx, cy).setScale(1);
    scene.tweens.chain({ targets: chest, tweens: [
      { angle: -8, scaleX: 1.08, scaleY: 0.92, duration: 70 }, { angle: 8, duration: 70 }, { angle: 0, scaleX: 1, scaleY: 1, duration: 120, ease: "Back.easeOut" }
    ]});
    scene.tweens.add({ targets: chest.lid, angle: -12 - taps * 6, duration: 90, yoyo: true });
    burst(scene, cx, cy - S * 0.2, U, COLOR.kuning, 4 + taps * 2);
    if (taps >= 3) open();
  };
  // Anak mengetuk peti tiga kali (setiap ketukan getarannya makin kuat). Kalau tidak diketuk, terbuka sendiri.
  const hit = scene.add.zone(cx, cy, S * 1.4, S * 1.2).setInteractive(); layer.add(hit);
  hit.on("pointerdown", shake);
  const auto = scene.time.delayedCall(4500, () => { while (!opened && taps < 3) shake(); });
  const open = () => {
    opened = true; auto.remove();
    sfx.pop(); sfx.star(); sfx.cheer();
    const rays = sunburst(scene, cx, cy - S * 0.15, S * 1.1, { depth: 109 });
    scene.tweens.add({ targets: chest.lid, angle: -115, duration: 380, ease: "Back.easeOut" });
    confettiRain(scene, { every: 120, max: 26, depth: 115 });
    popper(scene, -U, H + U, -60, { depth: 115 }); popper(scene, W + U, H + U, -120, { depth: 115, quiet: true, color: COLOR.biru });
    d.chests = (d.chests || 0) + 1;
    const hi = hatFromChest(d.chests);
    const hero = getHero();
    if (hi !== null){
      setWorn(scene.game, hi);
      saveNow(scene.game);
      const hat = drawHat(scene, hi).setPosition(cx, cy - S * 0.1).setScale(0.1).setDepth(112);
      layer.add(hat);
      const tick = time => { if (hat.active && hat.anim) hat.anim(time / 1000); };
      scene.events.on("update", tick);
      scene.tweens.add({ targets: hat, y: cy - S * 0.75, scale: S / 110, angle: 360, duration: 800, ease: "Back.easeOut", delay: 200 });
      scene.time.delayedCall(700, () => speak("Hore! Kamu dapat " + HATS[hi].name + "!"));
      scene.time.delayedCall(2300, () => {
        layer.remove(hat); scene.add.existing(hat); hat.setDepth(120);
        scene.tweens.add({ targets: shade, fillAlpha: 0, duration: 400 });
        scene.tweens.add({ targets: chest, alpha: 0, scale: 0.6, duration: 400 });
        if (rays && rays.destroy) scene.tweens.add({ targets: rays, alpha: 0, duration: 300, onComplete: () => rays.destroy() });
        const tx = hero.x, ty = hero.y - hero.rigH * 1.02;
        scene.tweens.add({ targets: hat, x: tx, y: ty, scale: hero.base * 1.05, angle: 720, duration: 650, ease: "Quad.easeIn", onComplete: () => {
          scene.events.off("update", tick); hat.destroy();
          wearHat(scene, hero); sparkle(scene, hero, 10, true); sfx.ding();
          hero.react("happy");
          layer.destroy(); scene.chestOpen = false; btn.refresh(); scene.hatBtn && scene.hatBtn.refresh();
        }});
      });
    } else {
      // Semua topi sudah didapat: peti berisi hujan bintang kejutan.
      saveNow(scene.game);
      for (let k = 0; k < 14; k++) scene.time.delayedCall(k * 60, () => {
        const st = scene.add.star(cx, cy - S * 0.2, 5, U * 1.5, U * 3.4, Phaser.Utils.Array.GetRandom([COLOR.kuning, COLOR.oranye, COLOR.merahMuda])).setStrokeStyle(U * 0.4, L).setDepth(113);
        scene.tweens.add({ targets: st, x: cx + (Math.random() - 0.5) * W * 0.8, y: cy - S * (0.5 + Math.random()), angle: 360, alpha: 0, duration: 1100, ease: "Quad.easeOut", onComplete: () => st.destroy() });
      });
      speak("Wah, peti penuh bintang kejutan!");
      scene.time.delayedCall(2200, () => {
        scene.tweens.add({ targets: layer, alpha: 0, duration: 400, onComplete: () => { layer.destroy(); scene.chestOpen = false; btn.refresh(); if (rays && rays.destroy) rays.destroy(); } });
        hero.react("happy");
      });
    }
  };
}

// ---------- tombol ganti topi ----------
function hatButton(scene, x, y, size, getHero){
  const { U } = unit(scene);
  const c = scene.add.container(x, y).setDepth(70);
  const plate = scene.add.circle(0, 0, size * 0.5, 0xFFF4E0).setStrokeStyle(U * 0.6, L);
  c.add(plate);
  let icon = null;
  c.refresh = () => {
    const d = data(scene.game), own = ownedHats(d);
    c.setVisible(own.length > 0);
    if (icon){ icon.destroy(); icon = null; }
    if (!own.length) return;
    const w = wornHat(scene.game), show = w >= 0 ? w : own[0];
    icon = hatIcon(scene, show, size * 0.62); icon.y = size * 0.2; icon.setAlpha(w >= 0 ? 1 : 0.4);
    c.add(icon);
  };
  c.refresh();
  c.setSize(size * 1.1, size * 1.1).setInteractive();
  c.on("pointerdown", () => {
    if (scene.entering || scene.chestOpen) return;
    const hero = getHero(), i = nextHat(scene.game);
    sfx.pop();
    burst(scene, hero.x, hero.y - hero.rigH, U, COLOR.kuning, 8);
    wearHat(scene, hero);
    if (hero.hat){ const t = hero.hat.scale; hero.hat.setScale(0.1); scene.tweens.add({ targets: hero.hat, scale: t, duration: 300, ease: "Back.easeOut" }); }
    hero.jump(hero.rigH * 0.15, { face: "happy", quiet: true });
    talk(scene, i >= 0 ? pick(["Pakai ", "Sekarang pakai "]) + HATS[i].name + "!" : "Tanpa topi!", 600);
    scene.tweens.add({ targets: c, scale: { from: 1.2, to: 1 }, duration: 260, ease: "Back.easeOut" });
    c.refresh();
  });
  return c;
}

// ---------- Awan Cemberut di langit kota ----------
function bossInSky(scene, x, y, S){
  const { U } = unit(scene), d = data(scene.game);
  // Selalu tampil bos berikutnya dalam giliran: tidur sampai bintangnya cukup, lalu bangun dan berbuat ulah.
  const ready = bossReady(d), B = BOSSES[bossKind(d.boss || 0)];
  if (B.key === "robot") S *= 0.78; // robot lebih tinggi daripada awan
  const c = makeBoss(scene, bossKind(d.boss || 0), S).setPosition(x, y).setDepth(4);
  c.setMood(ready ? "grumpy" : "sleep").setTint(ready ? 0 : 0.45);
  c.setSize(S * 1.1, S * 0.95).setInteractive({ useHandCursor: true });
  const base = { x, y };
  scene.tweens.add({ targets: c, y: y - U * 1.5, duration: 1600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  if (ready){
    // Ulah kecil yang sesuai bosnya (gerimis, nyamuk kecil, uap dan baut) dan alis yang sesekali makin marah.
    scene.time.addEvent({ delay: B.key === "awan" ? 320 : 520, loop: true, callback: () => {
      const dx = c.x + (Math.random() - 0.5) * S * 0.7, dy = c.y + S * 0.25;
      if (B.key === "awan"){
        const dr = scene.add.ellipse(dx, dy, U * 1.1, U * 1.8, 0x5BC0F8).setDepth(3).setAlpha(0.85);
        scene.tweens.add({ targets: dr, y: dy + U * 14, alpha: 0, duration: 700, ease: "Quad.easeIn", onComplete: () => dr.destroy() });
      } else if (B.key === "nyamuk"){
        const m = fit(scene.add.image(c.x, c.y, "mosquito"), U * 4).setDepth(5);
        scene.tweens.add({ targets: m, x: dx + (Math.random() - 0.5) * S, y: dy - Math.random() * S * 0.6, alpha: 0, duration: 1100, ease: "Sine.easeOut", onComplete: () => m.destroy() });
      } else {
        const p = scene.add.circle(c.x + (Math.random() - 0.5) * S * 0.3, c.y - S * 0.45, U * 1.6, 0xffffff, 0.7).setDepth(3);
        scene.tweens.add({ targets: p, y: p.y - U * 10, scale: 2.2, alpha: 0, duration: 900, onComplete: () => p.destroy() });
      }
    }});
    scene.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (scene.bossArmed) return;
      c.setMood("angry");
      scene.tweens.add({ targets: c, x: { from: base.x - U, to: base.x + U }, duration: 60, yoyo: true, repeat: 4, onComplete: () => { c.x = base.x; } });
      scene.time.delayedCall(700, () => c.active && c.setMood("grumpy"));
    }});
    const bang = text(scene, x + S * 0.45, y - S * 0.32, "!", S * 0.3, "#FF5A5A").setDepth(5);
    scene.tweens.add({ targets: bang, scale: { from: 0.8, to: 1.2 }, duration: 380, yoyo: true, repeat: -1 });
    c.bang = bang;
  } else {
    // Belum waktunya: bos tidur (zzz). Di bawahnya bilah bintang tanpa angka yang terisi menuju kedatangannya.
    const prev = d.boss ? bossNeed({ boss: d.boss - 1 }) : 0, k = Phaser.Math.Clamp((d.stars - prev) / (bossNeed(d) - prev), 0, 1);
    c.progress = starBar(scene, x, y + S * 0.48, S * 0.62, S * 0.12, k).setDepth(5);
    scene.time.addEvent({ delay: 1400, loop: true, callback: () => {
      const z = text(scene, c.x + S * 0.3, c.y - S * 0.2, "z", S * 0.16, "#ffffff").setDepth(5);
      scene.tweens.add({ targets: z, x: z.x + S * 0.15, y: z.y - S * 0.3, alpha: 0, scale: 1.6, duration: 1300, onComplete: () => z.destroy() });
    }});
  }
  c.on("pointerdown", () => {
    if (scene.entering || scene.chestOpen) return;
    if (!ready){
      sfx.soft();
      scene.tweens.add({ targets: c.body, scaleX: 1.1, scaleY: 0.9, duration: 120, yoyo: true });
      c.setMood("sleep");
      if (c.progress) c.progress.poke();
      talk(scene, pick([`${B.name} masih tidur. Kumpulkan bintang untuk membangunkannya!`, `Sst, ${B.name} sedang tidur. Kalau bintangnya penuh, dia bangun!`]));
      return;
    }
    if (!scene.bossArmed){
      scene.bossArmed = true; sfx.thud();
      c.setMood("angry");
      scene.tweens.add({ targets: c, scale: { from: 1.15, to: 1 }, duration: 300, ease: "Back.easeOut" });
      speak(`${B.name} datang! Ketuk lagi untuk menolong Kota Jeruk!`);
      scene.time.delayedCall(6000, () => { scene.bossArmed = false; if (c.active) c.setMood("grumpy"); });
      return;
    }
    scene.entering = true; sfx.cheer();
    scene.time.delayedCall(250, () => scene.scene.isActive() && goToBoss(scene, c));
  });
  return c;
}

// Bilah bintang tanpa angka: kapsul putih yang terisi kuning, dengan bintang di ujungnya.
// k = 0..1. Ketuk (poke) membuat isinya berkilau dan bintangnya memantul.
function starBar(scene, x, y, w, h, k){
  const c = scene.add.container(x, y), g = scene.add.graphics(), lw = Math.max(2, h * 0.16);
  g.fillStyle(0xffffff, 0.95); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const fill = scene.add.graphics();
  const fw = Math.max(h * 0.7, (w - h * 0.3) * k);
  fill.fillStyle(COLOR.kuning, 1); fill.fillRoundedRect(-w / 2 + h * 0.15, -h / 2 + h * 0.15, fw, h * 0.7, h * 0.35);
  fill.fillStyle(0xffffff, 0.55); fill.fillRoundedRect(-w / 2 + h * 0.3, -h / 2 + h * 0.22, Math.max(0, fw - h * 0.3), h * 0.18, h * 0.09);
  const line = scene.add.graphics(); line.lineStyle(lw, L, 1); line.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const st = fit(scene.add.image(w / 2, 0, "iconStar"), h * 1.7);
  c.add([g, fill, line, st]);
  scene.tweens.add({ targets: st, angle: { from: -10, to: 10 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  c.poke = () => {
    sfx.tick();
    scene.tweens.add({ targets: st, scale: st.scale * 1.4, duration: 140, yoyo: true, ease: "Back.easeOut" });
    const sh = scene.add.rectangle(-w / 2 + h * 0.15, 0, h * 0.5, h * 0.7, 0xffffff, 0.8);
    c.add(sh);
    scene.tweens.add({ targets: sh, x: -w / 2 + h * 0.15 + fw, alpha: 0, duration: 450, onComplete: () => sh.destroy() });
  };
  return c;
}

function goToBoss(scene, c){ goTo(scene, "bos", null, c.x, c.y); }

Object.defineProperties(__exp, { giftCover: { get: () => giftCover, enumerable: true }, lockedTap: { get: () => lockedTap, enumerable: true }, unlockHouse: { get: () => unlockHouse, enumerable: true }, chestButton: { get: () => chestButton, enumerable: true }, openChest: { get: () => openChest, enumerable: true }, hatButton: { get: () => hatButton, enumerable: true }, bossInSky: { get: () => bossInSky, enumerable: true }, starBar: { get: () => starBar, enumerable: true } });
},
"src/scenes/wardrobe.js": function(__exp, __req){
// Lemari baju pahlawan: anak memilih topi (dari peti dan bos) dan warna jubah. Pilihannya dipakai di semua game
// dan di layar hadiah (rig() memasangnya otomatis). Tidak perlu bisa membaca: semua pilihan berupa gambar,
// pahlawan besar di lemari langsung mencoba baju yang diketuk, melompat senang, dan menyebut namanya.
const { unit, fit, COLOR, burst, text } = __req("src/core/ui.js");
const { sfx, speak, pick } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, sparkle } = __req("src/core/anim.js");
const { heroType } = __req("src/core/hero.js");
const { HATS, ownedHats, wornHat, setWorn, hatIcon, wearHat } = __req("src/core/hats.js");
const { CAPES, ownedCapes, wornCape, setCape, capeKey } = __req("src/core/capes.js");
const { BOSSES } = __req("src/core/bosses.js");

const L = 0x2B2350;

// Tombol lemari di bilah atas kota: kepala pahlawan kecil dengan jubah dan topi yang sedang dipakai.
function wardrobeButton(scene, x, y, size, getHero){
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

function openWardrobe(scene, btn, getHero){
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

Object.defineProperties(__exp, { wardrobeButton: { get: () => wardrobeButton, enumerable: true }, openWardrobe: { get: () => openWardrobe, enumerable: true } });
},
"src/core/rest.js": function(__exp, __req){
// Pengingat istirahat yang lembut. Setelah sekitar 25 menit bermain, Super L menguap dan mengajak minum air
// atau meregangkan badan bersama. Tidak ada hukuman, tidak ada hitungan hari, dan tidak ada yang terkunci:
// tombol "Sudah!" selalu ada, dan setelah itu hitungan waktunya mulai lagi dari nol.
// Orang tua bisa mematikannya di Pengaturan (settings.rest).
const { unit, fit, COLOR, burst, text } = __req("src/core/ui.js");
const { sfx, speak, hush, pick } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, sparkle } = __req("src/core/anim.js");

const L = 0x2B2350;
const REST_MINUTES = 25;

const playMinutes = game => (Date.now() - (game.registry.get("sessionStart") || Date.now())) / 60000;
function restDue(game){
  const d = data(game);
  return !!d && d.settings.rest !== false && playMinutes(game) >= REST_MINUTES && !game.registry.get("restOpen");
}

function restBreak(scene, onDone){
  const { W, H, U, landscape } = unit(scene), game = scene.game;
  game.registry.set("restOpen", true);
  scene.events.once("shutdown", () => game.registry.set("restOpen", false));
  scene.resting = true;
  hush();
  const layer = scene.add.container(0, 0).setDepth(130);
  const shade = scene.add.rectangle(0, 0, W, H, 0x2E3A6E, 0).setOrigin(0).setInteractive();
  scene.tweens.add({ targets: shade, fillAlpha: 0.72, duration: 600 });
  layer.add(shade);
  // Langit malam kecil: bulan sabit dan bintang berkelip pelan, supaya suasananya tenang.
  const moon = scene.add.container(W * 0.86, H * 0.16);
  const mg = scene.add.graphics();
  mg.fillStyle(0xFFF4C2, 1); mg.fillCircle(0, 0, U * 7); mg.fillStyle(0x2E3A6E, 1); mg.fillCircle(U * 3.2, -U * 2, U * 6);
  moon.add(mg); layer.add(moon); moon.setAlpha(0);
  scene.tweens.add({ targets: moon, alpha: 1, duration: 900 });
  for (let i = 0; i < 9; i++){
    const st = scene.add.star(W * (0.05 + Math.random() * 0.9), H * (0.05 + Math.random() * 0.3), 5, U * 0.5, U * 1.1, 0xFFF4C2).setAlpha(0);
    layer.add(st);
    scene.tweens.add({ targets: st, alpha: { from: 0.2, to: 1 }, duration: 900 + Math.random() * 900, yoyo: true, repeat: -1, delay: Math.random() * 800 });
  }

  const hh = Math.min(H * (landscape ? 0.5 : 0.36), W * (landscape ? 0.3 : 0.5));
  const kx = landscape ? W * 0.32 : W * 0.5, ky = landscape ? H * 0.86 : H * 0.6;
  const pad = scene.add.ellipse(kx, ky + U, hh * 0.7, U * 5, 0xFFD23F, 0.35);
  const kid = rig(scene, "kid", kx, ky, hh);
  layer.add([pad, kid]);
  kid.setScale(kid.base * 0.2);
  scene.tweens.add({ targets: kid, scale: kid.base, duration: 500, ease: "Back.easeOut" });

  const bubble = (line, ms = 1600) => {
    const t = text(scene, kx, ky - hh * 1.12, line, U * 6, "#ffffff").setScale(0.3);
    layer.add(t);
    scene.tweens.add({ targets: t, scale: 1, duration: 260, ease: "Back.easeOut" });
    scene.tweens.add({ targets: t, alpha: 0, y: t.y - U * 4, delay: ms, duration: 400, onComplete: () => t.destroy() });
  };
  // Menguap: tangan meregang ke atas, mulut terbuka lebar, badan memanjang pelan.
  const yawn = () => {
    kid.calm = 0.5; kid.setFace("yawn"); kid.poseFor("cheer", 1500); sfx.yawn();
    scene.tweens.add({ targets: kid, scaleY: kid.base * 1.08, scaleX: kid.base * 0.95, duration: 700, yoyo: true, ease: "Sine.easeInOut" });
    bubble("Huaaam...");
    scene.time.delayedCall(1500, () => { if (kid.active){ kid.setFace("idle"); kid.calm = 1; } });
  };
  scene.time.delayedCall(550, yawn);
  scene.time.delayedCall(900, () => speak("Huaaam... Kita sudah lama bermain. Yuk istirahat sebentar! Minum air, lalu meregangkan badan bersama Super L."));

  // Pilihan bergambar: segelas air dan peregangan. Keduanya boleh, urutannya bebas.
  const cs = Math.min(U * 24, landscape ? H * 0.28 : W * 0.3);
  const cards = [];
  const card = (x, y, draw, act) => {
    const c = scene.add.container(x, y);
    const g = scene.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-cs / 2, -cs / 2, cs, cs, cs * 0.2);
    g.lineStyle(U * 0.8, L, 1); g.strokeRoundedRect(-cs / 2, -cs / 2, cs, cs, cs * 0.2);
    c.add(g); draw(c, cs);
    const tick = scene.add.circle(cs * 0.4, -cs * 0.4, cs * 0.14, COLOR.hijau).setStrokeStyle(U * 0.5, L).setVisible(false);
    const tk = fit(scene.add.image(cs * 0.4, -cs * 0.4, "iconCheck"), cs * 0.16).setVisible(false);
    c.add([tick, tk]); c.done = () => { tick.setVisible(true); tk.setVisible(true); };
    c.setSize(cs, cs).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => { if (busy) return; scene.tweens.add({ targets: c, scale: { from: 1.15, to: 1 }, duration: 220, ease: "Back.easeOut" }); act(c); });
    c.setScale(0); scene.tweens.add({ targets: c, scale: 1, duration: 360, delay: 1300 + cards.length * 150, ease: "Back.easeOut" });
    scene.tweens.add({ targets: c, angle: { from: -3, to: 3 }, duration: 1200, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 1700 });
    layer.add(c); cards.push(c);
    return c;
  };
  const drawGlass = (c, s) => {
    const g = scene.add.graphics();
    g.fillStyle(0xE6F7FF, 1); g.fillRoundedRect(-s * 0.2, -s * 0.3, s * 0.4, s * 0.6, s * 0.06);
    g.fillStyle(0x5BC0F8, 1); g.fillRoundedRect(-s * 0.17, -s * 0.08, s * 0.34, s * 0.35, s * 0.05);
    g.lineStyle(Math.max(2, s * 0.03), L, 1); g.strokeRoundedRect(-s * 0.2, -s * 0.3, s * 0.4, s * 0.6, s * 0.06);
    g.lineStyle(s * 0.04, 0xFF5A5A, 1); g.lineBetween(s * 0.05, s * 0.1, s * 0.16, -s * 0.42);
    g.fillStyle(0xffffff, 0.8); g.fillCircle(-s * 0.08, s * 0.05, s * 0.03); g.fillCircle(s * 0.02, s * 0.14, s * 0.02);
    c.add(g);
  };
  const drawStretch = (c, s) => {
    const g = scene.add.graphics(), lw = s * 0.07;
    g.lineStyle(lw, 0x2F7BEA, 1);
    g.lineBetween(-s * 0.08, -s * 0.02, -s * 0.24, -s * 0.36); g.lineBetween(s * 0.08, -s * 0.02, s * 0.24, -s * 0.36);
    g.lineBetween(-s * 0.06, s * 0.2, -s * 0.16, s * 0.38); g.lineBetween(s * 0.06, s * 0.2, s * 0.16, s * 0.38);
    g.fillStyle(0x2F7BEA, 1); g.fillRoundedRect(-s * 0.11, -s * 0.06, s * 0.22, s * 0.3, s * 0.06);
    g.lineStyle(Math.max(2, s * 0.025), 0xffffff, 0.9);
    for (const sd of [-1, 1]){ g.beginPath(); g.arc(sd * s * 0.3, -s * 0.28, s * 0.08, sd > 0 ? -1.2 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 1.2, false); g.strokePath(); }
    c.add(g);
    c.add(fit(scene.add.image(0, -s * 0.16, "kidHeadHappy"), s * 0.3));
  };
  const cx = landscape ? W * 0.68 : W * 0.5, cy = landscape ? H * 0.42 : H * 0.8;
  const gap = cs * 1.2;
  let busy = false, did = 0;

  // Minum: segelas air terbang ke tangan Super L, dimiringkan ke mulut, airnya surut sambil berbunyi glek-glek.
  const water = card(cx - gap / 2, cy, drawGlass, c => {
    busy = true; speak(pick(["Ambil air minum, yuk!", "Minum air dulu, yuk!"]));
    const gl = scene.add.container(c.x, c.y); drawGlass(gl, cs * 0.55); layer.add(gl);
    const mx = kx + hh * 0.12, my = ky - hh * 0.72;
    scene.tweens.add({ targets: gl, x: mx, y: my, duration: 600, ease: "Cubic.easeOut", onComplete: () => {
      kid.poseFor("point", 1800); kid.setFace("happy");
      scene.tweens.add({ targets: gl, angle: -55, duration: 400 });
      [0, 450, 900].forEach(t => scene.time.delayedCall(400 + t, () => { sfx.bubble(); bubble(pick(["Glek!", "Glek, glek!"]), 350); }));
      scene.time.delayedCall(1700, () => {
        scene.tweens.add({ targets: gl, alpha: 0, y: gl.y - U * 6, duration: 400, onComplete: () => gl.destroy() });
        kid.jump(hh * 0.12, { face: "happy", quiet: true }); sfx.chirp(); speak("Segar!"); sparkle(scene, kid, 6, true);
        c.done(); did++; busy = false; pulseDone();
      });
    } });
  });

  // Peregangan: Super L memimpin, anak menirukan. Tangan ke atas, ke kiri, ke kanan, jongkok, lompat kecil.
  const stretch = card(cx + gap / 2, cy, drawStretch, c => {
    busy = true;
    const steps = [
      ["Tangan ke atas!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid, scaleY: kid.base * 1.08, duration: 500, yoyo: true }); }],
      ["Miring ke kiri!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid.extra, lean: -14, duration: 500, yoyo: true, hold: 300 }); scene.tweens.add({ targets: kid, angle: -10, duration: 500, yoyo: true, hold: 300 }); }],
      ["Miring ke kanan!", () => { kid.poseFor("cheer", 1300); scene.tweens.add({ targets: kid.extra, lean: 14, duration: 500, yoyo: true, hold: 300 }); scene.tweens.add({ targets: kid, angle: 10, duration: 500, yoyo: true, hold: 300 }); }],
      ["Jongkok!", () => { kid.poseFor("ready", 1300); scene.tweens.add({ targets: kid, scaleY: kid.base * 0.82, y: ky, duration: 450, yoyo: true, hold: 350 }); }],
      ["Lompat kecil!", () => { kid.jump(hh * 0.2, { face: "happy" }); }]
    ];
    steps.forEach(([line, act], i) => scene.time.delayedCall(i * 1600, () => { if (!kid.active) return; sfx.count(i + 1); speak(line); bubble(line, 1100); act(); }));
    scene.time.delayedCall(steps.length * 1600 + 300, () => {
      if (!kid.active) return;
      kid.angle = 0; kid.setScale(kid.base);
      sfx.cheer(); speak("Hebat! Badan jadi segar!"); sparkle(scene, kid, 8, true);
      c.done(); did++; busy = false; pulseDone();
    });
  });

  // Tombol Sudah: selalu ada. Setelah anak minum atau meregang, tombolnya berdenyut mengajak.
  const okY = landscape ? H * 0.8 : H * 0.92, okX = landscape ? cx : W * 0.5;
  const ok = scene.add.container(okX, landscape ? okY : Math.min(okY, cy + cs * 0.5 + U * 12));
  const bw = U * 34, bh = U * 13;
  const og = scene.add.graphics();
  og.fillStyle(COLOR.hijau, 1); og.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  og.lineStyle(U * 0.8, L, 1); og.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  ok.add([og, fit(scene.add.image(-bw * 0.3, 0, "iconCheck"), bh * 0.6), text(scene, bw * 0.1, 0, "Sudah!", bh * 0.48, "#ffffff")]);
  ok.setSize(bw, bh).setInteractive({ useHandCursor: true });
  ok.setScale(0); scene.tweens.add({ targets: ok, scale: 1, duration: 360, delay: 1800, ease: "Back.easeOut" });
  layer.add(ok);
  if (!landscape){ water.y = cy - U * 4; stretch.y = cy - U * 4; }
  let pulse = null;
  const pulseDone = () => { if (!pulse) pulse = scene.tweens.add({ targets: ok, scale: 1.1, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" }); };
  let closing = false;
  const finish = () => {
    if (closing || busy) return; closing = true;
    // Hitungan mulai lagi dari nol: pengingat berikutnya baru muncul setelah 25 menit bermain lagi.
    game.registry.set("sessionStart", Date.now());
    game.registry.set("restOpen", false);
    sfx.cheer(); speak(did ? "Hore! Segar lagi! Ayo main!" : "Oke! Ayo main lagi!");
    kid.jump(hh * 0.18, { face: "happy" }); burst(scene, kx, ky - hh * 0.5, U, COLOR.kuning, 10);
    scene.time.delayedCall(700, () => {
      scene.tweens.add({ targets: layer, alpha: 0, duration: 400, onComplete: () => { layer.destroy(); scene.resting = false; if (onDone) onDone(); } });
    });
  };
  ok.on("pointerdown", finish);
  scene.restUi = { water, stretch, ok, finish, kid };
  return layer;
}

Object.defineProperties(__exp, { REST_MINUTES: { get: () => REST_MINUTES, enumerable: true }, playMinutes: { get: () => playMinutes, enumerable: true }, restDue: { get: () => restDue, enumerable: true }, restBreak: { get: () => restBreak, enumerable: true } });
},
"src/core/round.js": function(__exp, __req){
// Bagian yang sama di semua misi baru: baris hitungan di atas, tombol pulang, bicara yang tidak berebut, dan akhir ronde.
const { unit, fit, COLOR, iconButton, burst } = __req("src/core/ui.js");
const { speak, sfx } = __req("src/core/audio.js");
const { finishRound } = __req("src/core/progress.js");
const { goTo } = __req("src/core/anim.js");
const { pulseLast } = __req("src/core/cheer.js");

// Baris lingkaran di atas layar: satu lingkaran untuk setiap hal yang harus dikumpulkan.
// iconKey boleh berupa fungsi (i) => kunci tekstur, supaya tiap lingkaran bisa berbeda.
function progressDots(scene, n, iconKey, opts = {}){
  const { W, U } = unit(scene);
  const y = opts.y || U * 9;
  const slot = Math.min(U * 10, (W - U * 40) / n);
  const x0 = W / 2 - (n - 1) * slot / 2;
  const slots = [];
  for (let i = 0; i < n; i++){
    const b = scene.add.circle(x0 + i * slot, y, slot * 0.42, 0xffffff, 0.85).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(60);
    const key = typeof iconKey === "function" ? iconKey(i) : iconKey;
    const m = fit(scene.add.image(b.x, b.y, key), slot * 0.62).setAlpha(0.3).setDepth(61);
    slots.push({ b, m, bs: b.scale, ms: m.scale });
  }
  return {
    slots,
    fill(i, tex){
      const s = slots[i]; if (!s || s.full) return;
      s.full = true;
      if (s.pulsing){ s.pulsing.stop(); s.pulsing = null; s.b.setScale(s.bs); s.m.setScale(s.ms); }
      if (tex) s.m.setTexture(tex);
      s.m.setAlpha(1); s.b.setFillStyle(COLOR.kuning, 1);
      // Nada "benar" berlapis yang naik setiap kali satu lagi terkumpul; musik ikut naik satu lapis.
      sfx.good(slots.filter(o => o.full).length);
      scene.tweens.add({ targets: [s.b, s.m], scale: "*=1.3", duration: 140, yoyo: true });
      scene.time.delayedCall(150, () => burst(scene, s.b.x, s.b.y, U, COLOR.oranye, 6));
      const empty = slots.filter(o => !o.full);
      if (empty.length === 1 && slots.length > 2) scene.time.delayedCall(400, () => pulseLast(scene, empty[0]));
      if (!empty.length) scene.events.emit("allDone");
    },
    pos(i){ const s = slots[Math.min(i, slots.length - 1)]; return { x: s.b.x, y: s.b.y }; }
  };
}

// Tombol pulang di misi: kembali ke peta level permainan itu.
function homeButton(scene, onLeave){
  const U = unit(scene).U;
  return iconButton(scene, U * 9, U * 9, U * 13, "iconHome", COLOR.kuning, onLeave).setDepth(70);
}

// Bicara yang tidak menumpuk: kalimat yang sama jenisnya paling cepat sekali tiap `gap` milidetik.
function talker(scene, gap = 4500){
  let last = -1e9;
  return (line, opts = {}) => {
    const now = scene.time.now;
    if (!opts.force && now - last < gap) return false;
    last = now; speak(line, { interrupt: opts.interrupt !== false ? true : false, lang: opts.lang });
    return true;
  };
}

// Mengakhiri ronde: simpan bintang dan tingkat, lalu pindah ke layar perayaan.
function endRound(scene, mission, stars, result, info = {}, delay = 1600){
  const r = finishRound(scene.game, mission, stars, result);
  if (r.newDecor) scene.game.registry.set("newDecor", true);
  scene.time.delayedCall(delay, () => goTo(scene, "celebrate", { mission, stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, ...info }));
  return r;
}

// Petunjuk bila anak diam 5 detik (aturan GDD). fn dipanggil setiap kali anak diam selama itu.
function idleHint(scene, fn, ms = 5000){
  let lastAct = scene.time.now;
  scene.input.on("pointerdown", () => { lastAct = scene.time.now; });
  const ev = scene.time.addEvent({ delay: 500, loop: true, callback: () => {
    if (scene.time.now - lastAct >= ms){ lastAct = scene.time.now; fn(); }
  }});
  return { poke(){ lastAct = scene.time.now; }, stop(){ ev.remove(); } };
}

Object.defineProperties(__exp, { progressDots: { get: () => progressDots, enumerable: true }, homeButton: { get: () => homeButton, enumerable: true }, talker: { get: () => talker, enumerable: true }, endRound: { get: () => endRound, enumerable: true }, idleHint: { get: () => idleHint, enumerable: true } });
},
"src/core/cheer.js": function(__exp, __req){
// Semangat bersama di semua misi: papan "Level N" di awal, Super L yang muncul dari pojok untuk bersorak,
// dan rentetan berhasil (combo) yang makin meriah. Misi cukup memanggil popNumber seperti biasa:
// popNumber mengirim tanda "good" dan modul ini yang menanggapinya.
const { unit, text, COLOR, burst } = __req("src/core/ui.js");
const { sfx } = __req("src/core/audio.js");
const { rig, ring } = __req("src/core/anim.js");
const { firework } = __req("src/core/juice.js");
const { modeOf, timed } = __req("src/core/progress.js");

const STAR_COLORS = [0xFFD23F, 0xFF8A1F, 0xFF8FB1, 0x8ED8FF, 0xA879F0];

// Papan "Level N" yang meluncur masuk, memantul, lalu terbang ke atas.
function levelBanner(scene, L){
  const { W, H, U } = unit(scene);
  const y = H * 0.34, w = U * 46, h = U * 15;
  const c = scene.add.container(W / 2, y).setDepth(900).setScale(0.1).setAngle(-12);
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.15); g.fillRoundedRect(-w / 2 + U, -h / 2 + U * 1.4, w, h, h / 2);
  g.fillStyle(COLOR.oranye, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.fillStyle(0xFFB347, 1); g.fillRoundedRect(-w / 2 + U * 2, -h / 2 + U * 1.2, w - U * 4, h * 0.32, h * 0.16);
  g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const t = text(scene, 0, 0, "Level " + L, U * 9);
  const stars = [];
  for (let i = 0; i < 5; i++){
    const a = -Math.PI * (0.15 + 0.7 * i / 4);
    const s = scene.add.star(Math.cos(a) * w * 0.62, Math.sin(a) * h * 1.15, 5, U * 1.3, U * 3, STAR_COLORS[i]).setStrokeStyle(U * 0.4, COLOR.garis).setScale(0);
    stars.push(s);
  }
  c.add([g, t, ...stars]);
  sfx.swoosh();
  scene.tweens.add({ targets: c, scale: 1, angle: 0, duration: 520, ease: "Back.easeOut" });
  stars.forEach((s, i) => scene.tweens.add({ targets: s, scale: 1, angle: 144, duration: 300, delay: 300 + i * 70, ease: "Back.easeOut",
    onStart: () => i === 2 && sfx.star() }));
  scene.tweens.add({ targets: t, scaleX: 1.08, scaleY: 0.94, duration: 260, yoyo: true, repeat: 2, delay: 520, ease: "Sine.easeInOut" });
  scene.tweens.add({ targets: c, y: -h * 2, scale: 0.6, angle: 8, duration: 420, delay: 1900, ease: "Back.easeIn", onComplete: () => c.destroy() });
  return c;
}

// Super L di pojok kanan bawah: biasanya bersembunyi, lalu meloncat keluar untuk bersorak.
function sidekick(scene){
  const { W, H, U } = unit(scene);
  const h = U * 24, x = W - U * 11, hideY = H + h * 1.05, showY = H - U * 0.5;
  const kid = rig(scene, "kid", x, hideY, h, "idle").setDepth(880);
  kid.fidget = false;
  let busy = false;
  kid.cheer = (big = false) => {
    if (busy || !kid.active) return false;
    busy = true;
    kid.setFace("happy"); kid.wag = 2.6;
    scene.tweens.add({ targets: kid, y: showY, duration: 240, ease: "Back.easeOut", onComplete: () => {
      sfx.giggle();
      kid.jump(h * (big ? 0.35 : 0.22), { face: "happy", quiet: true, back: false, done: () => {
        if (big) kid.jump(h * 0.25, { face: "happy", quiet: true, back: false, done: () => kid.poseFor("cheer", 900) });
        else kid.poseFor(Math.random() < 0.5 ? "cheer" : "wave", 900);
      }});
      for (let i = 0; i < (big ? 7 : 4); i++){
        const s = scene.add.star(kid.x, kid.y - h * 0.9, 5, U * 1, U * 2.4, STAR_COLORS[i % 5]).setDepth(881);
        const a = -Math.PI * (0.15 + 0.7 * Math.random());
        scene.tweens.add({ targets: s, x: s.x + Math.cos(a) * U * 14, y: s.y + Math.sin(a) * U * 12, angle: 200, alpha: 0, scale: 0.4,
          duration: 700, ease: "Quad.easeOut", onComplete: () => s.destroy() });
      }
    }});
    scene.time.delayedCall(big ? 1900 : 1300, () => {
      if (!kid.active) return;
      scene.tweens.add({ targets: kid, y: hideY, duration: 300, ease: "Back.easeIn", onComplete: () => {
        kid.wag = 1; kid.setFace(kid.restFace); busy = false;
      }});
    });
    return true;
  };
  // Salah sedikit: Super L mengintip dari pojok, tersandung lucu, lalu sembunyi lagi. Tidak menghukum, hanya lucu.
  kid.oops = () => {
    if (busy || !kid.active) return false;
    busy = true;
    scene.tweens.add({ targets: kid, y: showY, duration: 220, ease: "Back.easeOut", onComplete: () => {
      kid.react("oops");
      scene.time.delayedCall(1150, () => {
        if (!kid.active) return;
        scene.tweens.add({ targets: kid, y: hideY, duration: 280, ease: "Back.easeIn", onComplete: () => { kid.setFace(kid.restFace); busy = false; } });
      });
    }});
    return true;
  };
  return kid;
}

// Super L yang sudah ada di layar: cukup melompat gembira dengan bintang.
function hostCheer(scene, k){
  const U = unit(scene).U;
  return { cheer(big){
    if (!k.active || k.jumping) return false;
    if (!k.visible) return false;
    k.jump(k.rigH * (big ? 0.3 : 0.2), { face: "happy", quiet: true, back: false, done: () => {
      if (k.poseFor) k.poseFor("cheer", big ? 1200 : 800);
      k.scene && k.scene.time.delayedCall(big ? 1250 : 850, () => { if (k.active && !k.jumping && k.face === "happy") k.setFace(k.restFace); });
    }});
    for (let i = 0; i < (big ? 7 : 4); i++){
      const s = scene.add.star(k.x, k.y - k.rigH, 5, U, U * 2.4, STAR_COLORS[i % 5]).setDepth(881);
      const a = -Math.PI * (0.1 + 0.8 * Math.random());
      scene.tweens.add({ targets: s, x: s.x + Math.cos(a) * U * 14, y: s.y + Math.sin(a) * U * 12, angle: 200, alpha: 0, scale: 0.4,
        duration: 700, ease: "Quad.easeOut", onComplete: () => s.destroy() });
    }
    return true;
  }, oops(){
    if (!k.active || !k.visible || k.jumping) return false;
    return k.react("oops");
  }};
}

// Dipasang di setiap misi setelah misi itu selesai dibuat.
function missionFlair(scene){
  if (scene.noFlair) return;
  const { U } = unit(scene);
  if (scene.level) scene.time.delayedCall(250, () => levelBanner(scene, scene.level));
  const jagoan = modeOf(scene.game) === "jagoan";
  if (jagoan && timed(scene.scene.key)) stopwatch(scene);
  // Misi yang sudah punya Super L sendiri (Balon) memakai tokoh itu, supaya tidak ada dua Super L.
  const kid = scene.kid && scene.kid.jump ? hostCheer(scene, scene.kid) : sidekick(scene);
  let combo = 0, last = -1e9, total = 0;
  const cam = scene.cameras.main;
  const onGood = (x, y) => {
    const now = scene.time.now;
    combo = now - last < 3200 ? combo + 1 : 1;
    last = now; total++;
    // Dorongan kecil di kamera: layar ikut "berdetak" senang.
    if (!cam.shakeEffect.isRunning) cam.zoomTo(1.018, 70, "Quad.easeOut", true, (c, p) => { if (p === 1) cam.zoomTo(1, 200, "Back.easeOut", true); });
    if (combo >= 2){
      ring(scene, x, y, U, STAR_COLORS[combo % 5], 4 + combo);
      if (combo >= 3) firework(scene, x, y - U * 6, U, STAR_COLORS[combo % 5]);
    }
    if (total === 1 || combo === 3 || combo === 5) kid.cheer(combo >= 5);
    if (combo >= 3) comboText(scene, x, y, combo, jagoan);
  };
  // Misi memberi tanda "miss" saat anak salah: Super L ikut tersandung lucu, paling sering sekali tiap 2,5 detik.
  let lastMiss = -1e9;
  const onMiss = () => {
    if (scene.time.now - lastMiss < 2500) return;
    lastMiss = scene.time.now; combo = 0;
    kid.oops && kid.oops();
  };
  // Hal terakhir dikumpulkan: Super L bersorak besar.
  const onAll = () => scene.time.delayedCall(200, () => kid.cheer(true));
  scene.events.on("good", onGood); scene.events.on("miss", onMiss); scene.events.on("allDone", onAll);
  // Pendengar dilepas saat layar ditutup. Tanpa ini, setiap kali level diulang pendengar lama (dengan kamera lama yang
  // sudah dibuang) ikut terpanggil dan bisa membuat permainan macet.
  scene.events.once("shutdown", () => { scene.events.off("good", onGood); scene.events.off("miss", onMiss); scene.events.off("allDone", onAll); });
}

// Tulisan "Combo xN!" yang meletup dan bergoyang; di mode Jagoan lebih besar dan berbunyi.
function comboText(scene, x, y, n, big){
  const { W, U } = unit(scene);
  const t = text(scene, Phaser.Math.Clamp(x, U * 22, W - U * 22), Math.max(U * 24, y - U * 16), `Combo x${n}!`, U * (big ? 8 : 6), "#FFD23F").setDepth(46).setScale(0.2).setAngle(-10);
  if (big) sfx.ding();
  scene.tweens.chain({ targets: t, tweens: [
    { scale: 1.25, angle: 6, duration: 160, ease: "Back.easeOut" },
    { scale: 1, angle: 0, duration: 140 },
    { y: t.y - U * 10, alpha: 0, delay: 500, duration: 450, ease: "Quad.easeIn", onComplete: () => t.destroy() }
  ]});
}

// Stopwatch mode Jagoan di pojok kanan atas: jarum berputar dan angka detik berjalan.
function stopwatch(scene){
  const { W, U } = unit(scene), t0 = Date.now();
  const c = scene.add.container(W - U * 13, U * 9).setDepth(75);
  const g = scene.add.graphics();
  g.fillStyle(0xffffff, 1); g.fillRoundedRect(-U * 11, -U * 5, U * 22, U * 10, U * 5);
  g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-U * 11, -U * 5, U * 22, U * 10, U * 5);
  g.fillStyle(COLOR.oranye, 1); g.fillCircle(-U * 6, 0, U * 3.6); g.strokeCircle(-U * 6, 0, U * 3.6); g.fillRect(-U * 6.8, -U * 5.4, U * 1.6, U * 1.4);
  const hand = scene.add.rectangle(-U * 6, 0, U * 0.6, U * 2.8, COLOR.garis).setOrigin(0.5, 1);
  const tx = scene.add.text(U * 3, 0, "0", { fontFamily: '"Arial Rounded MT Bold", Arial, sans-serif', fontSize: Math.round(U * 5) + "px", fontStyle: "bold", color: "#2B2350" }).setOrigin(0.5);
  c.add([g, hand, tx]);
  scene.time.addEvent({ delay: 200, loop: true, callback: () => {
    const sec = Math.floor((Date.now() - t0) / 1000);
    hand.angle = (Date.now() - t0) / 1000 * 360 / 4;
    if (tx.text !== String(sec)){ tx.setText(String(sec)); if (sec % 10 === 0 && sec) scene.tweens.add({ targets: c, scale: 1.15, duration: 120, yoyo: true }); }
  }});
  return c;
}

// Lingkaran terakhir yang masih kosong ikut berdenyut, supaya anak tahu tinggal satu lagi.
function pulseLast(scene, slot){
  if (!slot || slot.pulsing) return;
  slot.pulsing = scene.tweens.add({ targets: [slot.b, slot.m], scale: "*=1.18", duration: 380, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  burst(scene, slot.b.x, slot.b.y, unit(scene).U, COLOR.kuning, 5);
}

// Benda diam ikut hidup: sesekali satu benda (buah, kotak, mainan) melompat kecil atau bergoyang sendiri.
// getItems mengembalikan daftar objek; benda yang sedang dipakai (sedang ber-tween) dilewati.
function lively(scene, getItems, opts = {}){
  const { U } = unit(scene);
  return scene.time.addEvent({ delay: opts.every || 1300, loop: true, callback: () => {
    if (scene.done || Math.random() < 0.25) return;
    const list = getItems().filter(o => o && o.active && o.visible && !o.__hop && !scene.tweens.isTweening(o));
    if (!list.length) return;
    hop(scene, list[(Math.random() * list.length) | 0], (opts.height || 3) * U);
  }});
}

function hop(scene, o, h){
  o.__hop = true;
  const y0 = o.y, sx = o.scaleX, sy = o.scaleY;
  const end = () => { o.__hop = false; };
  if (Math.random() < 0.65){
    scene.tweens.chain({ targets: o, tweens: [
      { scaleX: sx * 1.14, scaleY: sy * 0.86, duration: 90, ease: "Quad.easeOut" },
      { y: y0 - h, scaleX: sx * 0.92, scaleY: sy * 1.1, duration: 200, ease: "Quad.easeOut" },
      { y: y0, scaleX: sx, scaleY: sy, duration: 180, ease: "Quad.easeIn" },
      { scaleX: sx * 1.1, scaleY: sy * 0.9, duration: 70 },
      { scaleX: sx, scaleY: sy, duration: 170, ease: "Back.easeOut", onComplete: end }
    ]});
  } else {
    const a0 = o.angle;
    scene.tweens.add({ targets: o, angle: { from: a0 - 9, to: a0 + 9 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => { o.setAngle(a0); end(); } });
  }
}

Object.defineProperties(__exp, { levelBanner: { get: () => levelBanner, enumerable: true }, sidekick: { get: () => sidekick, enumerable: true }, missionFlair: { get: () => missionFlair, enumerable: true }, pulseLast: { get: () => pulseLast, enumerable: true }, lively: { get: () => lively, enumerable: true }, hop: { get: () => hop, enumerable: true } });
},
"src/scenes/levels.js": function(__exp, __req){
// Peta level satu permainan: 10 batu loncatan di jalan berkelok. Batu yang sudah terbuka berwarna dan bisa disentuh,
// yang belum terbuka abu-abu dengan gembok. Mars dan Super L berdiri di level yang dipilih, dengan gelembung main di atasnya.
// Ketuk batu lain: mereka melompat batu demi batu ke sana. Ketuk gelembung (atau batu yang sama lagi): mulai main.
const { unit, sky, fit, text, COLOR, iconButton, burst, onResize, hintHand } = __req("src/core/ui.js");
const { sfx, speak, angka } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { MISSION_INFO } = __req("src/core/missions.js");
const { PALETTE } = __req("src/core/art.js");
const { rig, goTo, wipeIn, sway, grass, bird, drifting, dust, ring } = __req("src/core/anim.js");
const { landmark } = __req("src/scenes/landmarks.js");
const { LEVELS, unlockedLevel } = __req("src/core/levels.js");
const { params } = __req("src/core/testbot.js");
const { surpriseBalloons } = __req("src/core/juice.js");
const { DUO_GAMES, duoButton } = __req("src/core/duo.js");

// Warna batu bergantian supaya jalan terlihat ceria; batu terakhir emas.
const STONE = [0xFF8A1F, 0x38C1C9, 0xA879F0, 0x7ED36B, 0xFF8FB1, 0x2F7BEA, 0xFFB347, 0x38C1C9, 0xFF5A5A, 0xFFD23F];

class Levels extends Phaser.Scene {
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
    const hills = this.add.graphics();
    hills.fillStyle(0xA6DD8C, 1);
    for (let i = -1; i < 5; i++) hills.fillEllipse(W * (i * 0.28 + 0.1), horizon + U * 4, W * 0.42, U * 22);
    hills.fillStyle(COLOR.hijau, 1); hills.fillRect(0, horizon, W, H - horizon);
    for (let x = U * 5; x < W; x += Math.max(U * 24, W / 8)) grass(this, x + Math.random() * U * 5, horizon + U * 6 + Math.random() * (H - horizon) * 0.9, U, 0x5BB54E);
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
    iconButton(this, U * 9, U * 9, U * 13, "iconHome", COLOR.kuning, () => this.go("city")).setDepth(70);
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

Object.defineProperties(__exp, { Levels: { get: () => Levels, enumerable: true } });
},
"src/core/duo.js": function(__exp, __req){
// Mode berdua orang tua dan anak: Super L (anak) lawan Mars (Ayah, Ibu, atau kakak) bergiliran di layar yang sama.
// Dipakai Tiru Gerakan dan Kartu Ingat. Tidak ada yang kalah: tiap pemain mengumpulkan tumpukan bintang tanpa angka,
// dan di akhir keduanya dirayakan.
const { fit, text, COLOR, burst } = __req("src/core/ui.js");
const { sfx, speak } = __req("src/core/audio.js");
const { params } = __req("src/core/testbot.js");

const DUO_GAMES = ["tiru", "kartu"];
const DUO_NAMES = ["Super L", "Mars"];

function duoOn(game){
  if (params.has("duo")) return params.get("duo") !== "0";
  return !!game.registry.get("duo");
}
function isDuo(scene, mission){ return DUO_GAMES.includes(mission) && duoOn(scene.game); }
function setDuo(game, on){ game.registry.set("duo", !!on); }

// Tombol "Berdua": dua kepala (Super L dan Mars) di kapsul. Menyala kuning saat mode berdua aktif.
function duoButton(scene, x, y, size, onChange){
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const w = size * 1.7, h = size;
  const kid = fit(scene.add.image(-w * 0.2, -h * 0.02, "kidHeadHappy"), h * 0.72);
  const mars = fit(scene.add.image(w * 0.2, h * 0.02, "marsHeadHappy"), h * 0.66);
  const plus = scene.add.star(0, h * 0.28, 5, h * 0.07, h * 0.15, 0xFFD23F).setStrokeStyle(Math.max(1.5, h * 0.03), COLOR.garis);
  const tick = scene.add.container(w * 0.46, -h * 0.4);
  const tg = scene.add.graphics();
  tg.fillStyle(0x7ED36B, 1); tg.fillCircle(0, 0, h * 0.2); tg.lineStyle(Math.max(2, h * 0.05), COLOR.garis, 1); tg.strokeCircle(0, 0, h * 0.2);
  tg.lineStyle(Math.max(2, h * 0.06), 0xffffff, 1); tg.beginPath(); tg.moveTo(-h * 0.09, 0); tg.lineTo(-h * 0.02, h * 0.07); tg.lineTo(h * 0.1, -h * 0.07); tg.strokePath();
  tick.add(tg);
  c.add([g, kid, mars, plus, tick]);
  const paint = on => {
    g.clear();
    g.fillStyle(COLOR.garis, 0.22); g.fillRoundedRect(-w / 2, -h / 2 + h * 0.07, w, h, h / 2);
    g.fillStyle(on ? COLOR.kuning : 0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(Math.max(3, h * 0.06), COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.fillStyle(0xffffff, 0.4); g.fillEllipse(-w * 0.2, -h * 0.28, w * 0.4, h * 0.14);
    tick.setVisible(on);
    kid.setAlpha(on ? 1 : 0.85); mars.setAlpha(on ? 1 : 0.85);
  };
  let on = duoOn(scene.game);
  paint(on);
  c.setSize(w * 1.1, h * 1.2).setInteractive({ useHandCursor: true });
  // Kedua kepala bergantian mengangguk, mengajak main bersama.
  scene.tweens.add({ targets: kid, angle: { from: -10, to: 10 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  scene.tweens.add({ targets: mars, angle: { from: 10, to: -10 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 300 });
  c.on("pointerdown", () => {
    on = !on; setDuo(scene.game, on); paint(on);
    scene.tweens.add({ targets: c, scale: { from: 0.85, to: 1 }, duration: 260, ease: "Back.easeOut" });
    if (on){ sfx.star(); burst(scene, x, y, h * 0.12, COLOR.kuning, 10); speak("Main berdua! Super L lawan Mars. Ajak Ayah atau Ibu jadi Mars!", { interrupt: true }); }
    else { sfx.pop(); speak("Main sendiri.", { interrupt: true }); }
    onChange && onChange(on);
  });
  c.isOn = () => on;
  return c;
}

// Penanda giliran: lingkaran cahaya di kaki pemain dan panah yang memantul di atas kepalanya.
function turnMarker(scene, U){
  const glow = scene.add.ellipse(0, 0, U * 20, U * 5, 0xFFF4A0, 0.75).setDepth(9).setVisible(false);
  const arrow = scene.add.container(0, 0).setDepth(45).setVisible(false);
  const g = scene.add.graphics();
  g.fillStyle(COLOR.kuning, 1); g.lineStyle(Math.max(2, U * 0.5), COLOR.garis, 1);
  const pts = [{ x: -U * 2.6, y: -U * 2 }, { x: U * 2.6, y: -U * 2 }, { x: 0, y: U * 2 }];
  g.fillTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y); g.strokeTriangle(pts[0].x, pts[0].y, pts[1].x, pts[1].y, pts[2].x, pts[2].y);
  arrow.add(g);
  scene.tweens.add({ targets: glow, alpha: { from: 0.45, to: 0.85 }, duration: 500, yoyo: true, repeat: -1 });
  const bob = { v: 0 };
  scene.tweens.add({ targets: bob, v: 1, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  let who = null, top = 0;
  scene.events.on("update", () => {
    if (!who || !who.active) return;
    glow.setPosition(who.x, who.homeY !== undefined ? who.homeY : who.y);
    arrow.setPosition(who.x, top - bob.v * U * 2);
  });
  return {
    to(c, w = c.rigH * 1.1){
      who = c; top = (c.homeY !== undefined ? c.homeY : c.y) - c.rigH * 1.18;
      glow.setVisible(true).setSize(w, w * 0.25); glow.width = w; glow.height = w * 0.25;
      arrow.setVisible(true).setScale(0.2);
      scene.tweens.add({ targets: arrow, scale: 1, duration: 300, ease: "Back.easeOut" });
      sfx.tap();
    },
    hide(){ who = null; glow.setVisible(false); arrow.setVisible(false); }
  };
}

// Tumpukan bintang tanpa angka untuk satu pemain: bintang terbang masuk dan menumpuk jadi menara kecil.
function starPile(scene, x, y, U, label, color = "#FFD23F", dir = 1){
  const c = scene.add.container(x, y).setDepth(40);
  const base = scene.add.graphics();
  base.fillStyle(0xffffff, 0.85); base.fillRoundedRect(-U * 6, -U * 1.2, U * 12, U * 2.6, U * 1.3);
  base.lineStyle(U * 0.4, COLOR.garis, 1); base.strokeRoundedRect(-U * 6, -U * 1.2, U * 12, U * 2.6, U * 1.3);
  const tag = text(scene, 0, U * 3.6, label, U * 3.2, color);
  c.add([base, tag]);
  c.count = 0;
  const stars = [];
  c.add1 = (fx, fy) => {
    const k = c.count++;
    // Menara: 3 bintang per baris, bergeser sedikit supaya tampak ditumpuk tangan.
    const row = Math.floor(k / 3), col = k % 3;
    const tx = (col - 1) * U * 3.2 + (row % 2 ? dir * U * 1.2 : 0), ty = -U * 2.6 - row * U * 2.6;
    const s = scene.add.star(fx - c.x, fy - c.y, 5, U * 0.9, U * 1.9, 0xFFD23F).setStrokeStyle(U * 0.35, 0xE0A800);
    c.add(s); stars.push(s);
    scene.tweens.add({ targets: s, x: tx, y: ty, angle: 360, duration: 520, ease: "Cubic.easeOut", onComplete: () => {
      sfx.pop(); burst(scene, c.x + tx, c.y + ty, U * 0.6, COLOR.kuning, 4);
      scene.tweens.add({ targets: c, scaleY: 0.9, duration: 70, yoyo: true });
    } });
    return s;
  };
  c.cheer = () => stars.forEach((s, i) => scene.tweens.add({ targets: s, scale: 1.5, duration: 140, yoyo: true, delay: i * 50 }));
  return c;
}

// Kalimat akhir yang merayakan keduanya, tanpa kata kalah.
function duoEndLine(a, b){
  if (a === b) return "Sama banyak! Super L dan Mars sama-sama hebat!";
  return `${a > b ? "Super L" : "Mars"} dapat paling banyak bintang! ${a > b ? "Mars" : "Super L"} juga hebat! Tos dulu!`;
}

Object.defineProperties(__exp, { DUO_GAMES: { get: () => DUO_GAMES, enumerable: true }, DUO_NAMES: { get: () => DUO_NAMES, enumerable: true }, duoOn: { get: () => duoOn, enumerable: true }, isDuo: { get: () => isDuo, enumerable: true }, setDuo: { get: () => setDuo, enumerable: true }, duoButton: { get: () => duoButton, enumerable: true }, turnMarker: { get: () => turnMarker, enumerable: true }, starPile: { get: () => starPile, enumerable: true }, duoEndLine: { get: () => duoEndLine, enumerable: true } });
},
"src/scenes/celebrate.js": function(__exp, __req){
// Layar perayaan setelah satu ronde: pujian yang spesifik, bintang terbang ke penghitung, lalu main lagi atau pulang.
const { starJar } = __req("src/core/starjar.js");
const { restDue, restBreak } = __req("src/core/rest.js");
const { unit, sky, fit, text, COLOR, iconButton, confetti, starCounter, onResize, burst, hintHand } = __req("src/core/ui.js");
const { sfx, speak, angka, pick } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, sparkle } = __req("src/core/anim.js");
const { praise } = __req("src/core/missions.js");
const { firework } = __req("src/core/juice.js");
const { STICKERS } = __req("src/core/stickers.js");
const { sunburst, bloom } = __req("src/core/party.js");

class Celebrate extends Phaser.Scene {
  constructor(){ super("celebrate"); }
  init(info){ this.info = info || { mission: "nyamuk", stars: 1, changed: 0, count: 0 }; }

  create(){
    // Objek scene dipakai ulang oleh Phaser, jadi semua keadaan direset di sini.
    this.leaving = false;
    const { W, H, U, landscape } = unit(this);
    const info = this.info, d = data(this.game);
    wipeIn(this);
    sky(this, 0xFFE7B0, 0xFFF8EC);
    // Sinar matahari berputar di belakang Mars.
    const rays = this.add.graphics({ x: W * (landscape ? 0.3 : 0.5), y: H * (landscape ? 0.62 : 0.66) });
    for (let i = 0; i < 12; i++){
      const a = i * Math.PI / 6;
      rays.fillStyle(i % 2 ? 0xFFD23F : 0xFFE58A, 0.55);
      rays.fillTriangle(0, 0, Math.cos(a - 0.2) * W, Math.sin(a - 0.2) * W, Math.cos(a + 0.2) * W, Math.sin(a + 0.2) * W);
    }
    this.tweens.add({ targets: rays, angle: 360, duration: 20000, repeat: -1 });

    const mh = landscape ? H * 0.5 : H * 0.32;
    // Mars dan Super L menari: melompat bergantian sambil bergoyang ke kiri dan kanan.
    const mars = rig(this, "mars", rays.x, rays.y + mh / 2, mh, "happy");
    const kid = rig(this, "kid", rays.x - mh * 0.55, rays.y + mh * 0.08 + mh * 0.375, mh * 0.75, "happy");
    this.tweens.add({ targets: mars.extra, lean: { from: -7, to: 7 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: kid.extra, lean: { from: 6, to: -6 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    let beat = 0;
    this.time.addEvent({ delay: 520, loop: true, callback: () => {
      beat++;
      if (beat % 2){ mars.jump(mh * 0.14, { quiet: true, up: 200, down: 170 }); kid.discoSide = beat % 4 === 1 ? 1 : -1; kid.poseFor("disco", 500); }
      else kid.jump(mh * 0.12, { quiet: true, up: 190, down: 160 });
      if (beat % 6 === 0) sparkle(this, kid, 6, true);
    }});

    confetti(this, U, 70);
    // Kembang api kecil beberapa kali di langit.
    this.time.addEvent({ delay: 450, repeat: 3, callback: () => firework(this, W * (0.12 + Math.random() * 0.76), H * (0.08 + Math.random() * 0.3), U) });
    sfx.cheer();

    // Kalimat pujian sesuai apa yang baru dilakukan anak.
    let line = praise(info);
    const L = info.level || 0;
    if (info.unlocked){ line += ` Level ${angka(info.unlocked)} terbuka!`; this.game.registry.set("justUnlocked", { mission: info.mission, level: info.unlocked }); }
    else if (L === 10 && info.passed) line += " Semua level selesai! Kamu jagoan super!";
    else if (info.passed === false) line += " Ayo coba lagi, pasti bisa!";
    // Mode Jagoan: rekor waktu pribadi untuk level ini.
    const rec = this.game.registry.get("lastRecord");
    const recHere = rec && rec.mission === info.mission && rec.level === L ? rec : null;
    if (recHere && recHere.record) line += ` Rekor baru, ${angka(recHere.secs)} detik!`;
    this.time.delayedCall(300, () => speak(line));

    const cx = landscape ? W * 0.7 : W * 0.5, cy = landscape ? H * 0.3 : H * 0.17;
    text(this, cx, cy - U * 12, pick(["Hebat!", "Hore!", "Keren!"]), U * 12, "#FF8A1F");
    if (recHere){
      const ry = cy + U * (L ? 24.5 : 17);
      const rb = this.add.container(cx, ry).setDepth(20);
      const g = this.add.graphics(), w = U * 50, h = U * 8.4;
      g.fillStyle(recHere.record ? COLOR.merahMuda : 0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      const msg = recHere.record ? `Rekor baru! ${recHere.secs} detik` : `${recHere.secs} detik (rekor ${recHere.best})`;
      rb.add([g, text(this, 0, 0, msg, U * 4.6, "#ffffff")]);
      rb.setScale(0);
      this.tweens.add({ targets: rb, scale: 1, duration: 500, delay: 900, ease: "Back.easeOut" });
      if (recHere.record){
        this.tweens.add({ targets: rb, angle: { from: -4, to: 4 }, duration: 300, yoyo: true, repeat: -1, delay: 1400 });
        this.time.delayedCall(1100, () => { sfx.ding(); [0, 250, 500].forEach(t => this.time.delayedCall(t, () => firework(this, cx + (Math.random() - 0.5) * U * 50, ry - U * 10, U))); });
      }
    }
    if (L){
      const lv = text(this, cx, cy + U * 18, `Level ${L}`, U * 6, "#ffffff", "#E0610A");
      this.tweens.add({ targets: lv, scale: { from: 0.9, to: 1.08 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Bintang ronde ini muncul satu per satu, lalu terbang ke penghitung.
    const before = d.stars - info.stars;
    const counter = starJar(this, U * 6, U * 9, U, before);
    let shown = before;
    // Perayaan singkat (sekitar 2 detik) dan bisa dilewati: ketuk di mana saja, bintang langsung terbang dan tombol langsung muncul.
    const flyers = [];
    this.skip = () => {
      if (this.skipped) return; this.skipped = true;
      flyers.forEach(f => f()); flyers.length = 0;
      if (this.showButtons){ this.showButtonsEv && this.showButtonsEv.remove(); this.showButtons(); }
    };
    this.skipped = false;
    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.skip(); });
    for (let i = 0; i < 3; i++){
      const sx = cx + (i - 1) * U * 17;
      const empty = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setAlpha(0.22);
      if (i >= info.stars) continue;
      const st = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setScale(0.01);
      const full = empty.scale;
      this.time.delayedCall(250 + i * 250, () => {
        sfx.good(i + 3);
        this.tweens.chain({ targets: st, tweens: [
          { scale: full * 1.3, angle: 360, duration: 260, ease: "Quad.easeOut" },
          { scaleX: full * 1.2, scaleY: full * 0.8, duration: 80 },
          { scaleX: full, scaleY: full, duration: 260, ease: "Back.easeOut" }
        ]});
      });
      let flown = false;
      const flyNow = () => {
        if (flown) return; flown = true;
        const fly = fit(this.add.image(st.x, st.y, "iconStar"), U * 10);
        this.tweens.add({ targets: fly, x: counter.x + U * 4, y: counter.y, scale: fly.scale * 0.6, duration: 450, ease: "Cubic.easeIn",
          onComplete: () => { fly.destroy(); sfx.tap(); shown++; counter.set(shown); } });
      };
      flyers.push(flyNow);
      this.time.delayedCall(1200 + i * 200, flyNow);
    }

    // Tombol: level berikutnya (besar, bila ada), main lagi, dan kembali ke peta level.
    // Ada stiker baru: tombol muncul setelah stiker selesai ditunjukkan, supaya hadiahnya tidak terlewat.
    const hasSticker = info.newSticker >= 0 && !!STICKERS[info.newSticker];
    this.showButtons = () => {
      if (this.buttonsShown) return; this.buttonsShown = true;
      const by = landscape ? H * 0.72 : H * 0.36;
      const next = info.passed !== false && L && L < 10;
      const btns = [];
      if (next) btns.push(iconButton(this, cx - U * 22, by, U * 22, "iconPlay", COLOR.oranye, () => this.play(L + 1)));
      btns.push(iconButton(this, next ? cx : cx - U * 13, by, next ? U * 16 : U * 20, "iconReplay", 0x38C1C9, () => this.play(L || 0)));
      btns.push(iconButton(this, next ? cx + U * 19 : cx + U * 13, by, U * 15, "iconHome", COLOR.kuning, () => this.go("levels", { mission: info.mission })));
      btns.forEach((b, i) => { b.setScale(0.01); this.tweens.add({ targets: b, scale: 1, duration: 300, delay: i * 120, ease: "Back.easeOut" }); });
      this.tweens.add({ targets: btns[0], scale: 1.08, duration: 600, yoyo: true, repeat: -1, delay: 500, ease: "Sine.easeInOut" });
      if (next) this.time.delayedCall(400, () => burst(this, btns[0].x, btns[0].y, U, COLOR.kuning, 8));
      // Tombol utama ditunjuk tangan bila anak diam sebentar.
      this.time.delayedCall(4500, () => { if (!this.leaving && btns[0].active) hintHand(this, U).setPosition(btns[0].x + U * 4, btns[0].y + U * 3).setDepth(90); });
    };
    this.buttonsShown = false;
    this.showButtonsEv = this.time.delayedCall(hasSticker ? 3700 : 1700, () => this.showButtons());

    // Stiker baru (level ini baru pertama kali lulus): muncul besar di tengah, berputar, lalu terbang ke album.
    if (hasSticker) this.time.delayedCall(1600, () => this.newSticker(info.newSticker));
    // Sudah sekitar 25 menit bermain: setelah perayaan selesai, Super L mengajak istirahat sebentar (lihat core/rest.js).
    if (restDue(this.game)) this.time.delayedCall(hasSticker ? 5200 : 3200, () => { if (restDue(this.game)) restBreak(this); });

    onResize(this, () => this.go("levels", { mission: info.mission }));
  }

  newSticker(i){
    const { W, H, U } = unit(this);
    const S = STICKERS[i];
    const box = this.add.container(W / 2, H * 0.45).setDepth(800);
    const rays = sunburst(this, 0, 0, U * 30, { depth: 800, color: 0xffffff, alpha: 0.6, n: 16, dur: 6000 });
    box.add(rays);
    const sz = U * 30;
    const img = fit(this.add.image(0, 0, S.k), sz * 0.72);
    if (img.displayWidth > sz * 0.9) fit(img, sz * 0.72 * sz * 0.9 / img.displayWidth);
    const w = img.displayWidth + sz * 0.16, h = img.displayHeight + sz * 0.16;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2); g.fillRoundedRect(-w / 2 + U, -h / 2 + U * 1.4, w, h, Math.min(w, h) * 0.3);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.3);
    const lab = text(this, 0, h / 2 + U * 6, "Stiker baru!", U * 7, "#FF8A1F");
    box.add([g, img, lab]);
    box.setScale(0).setAngle(-30);
    sfx.star(); sfx.giggle();
    this.tweens.add({ targets: box, scale: 1, angle: 0, duration: 600, ease: "Back.easeOut", onComplete: () => {
      bloom(this, W / 2, H * 0.45, COLOR.kuning, { depth: 799, big: true, quiet: true });
      if (S.h) img.setTexture(S.h);
      this.tweens.add({ targets: img, scaleX: img.scaleX * 1.1, scaleY: img.scaleY * 0.9, duration: 160, yoyo: true, repeat: 3 });
    }});
    this.time.delayedCall(700, () => speak("Stiker baru! " + S.n + "!"));
    this.tweens.add({ targets: box, scale: 0.15, x: U * 6, y: H - U * 6, angle: 360, alpha: 0.2, duration: 550, delay: 1500, ease: "Back.easeIn",
      onComplete: () => { sfx.pop(); burst(this, U * 6, H - U * 6, U, COLOR.merahMuda, 8); box.destroy(); } });
  }

  go(key, data){
    if (this.leaving) return; this.leaving = true;
    goTo(this, key, data);
  }

  // Main level tertentu dari permainan ini (0 = level yang baru saja dimainkan).
  play(L){
    if (L) this.game.registry.set("play", { mission: this.info.mission, level: L });
    this.go(this.info.mission);
  }
}

Object.defineProperties(__exp, { Celebrate: { get: () => Celebrate, enumerable: true } });
},
"src/scenes/album.js": function(__exp, __req){
// Album Stiker Super L: papan bergambar tempat anak menempel stiker hasil bermain.
// Tarik stiker dari laci bawah ke papan; stiker di papan bisa digeser, dan disentuh ia hidup (kucing mengeong, bebek berkwek,
// bola memantul, kereta berjalan). Tarik kembali ke laci untuk mencabutnya. Letak stiker tersimpan di perangkat.
const { unit, sky, fit, text, COLOR, iconButton, burst, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick } = __req("src/core/audio.js");
const { data, saveNow } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, breathe, sway, drifting, grass, dust } = __req("src/core/anim.js");
const { STICKERS, MAX_PLACED, stickerCount } = __req("src/core/stickers.js");
const { lively } = __req("src/core/cheer.js");
const { bunting, twinkles, PARTY } = __req("src/core/party.js");
const { params } = __req("src/core/testbot.js");

class Album extends Phaser.Scene {
  constructor(){ super("album"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    wipeIn(this);
    this.drag = null; this.placed = []; this.page = 0; this.__botStarted = false;
    this.count = stickerCount(d.levels);
    const fresh = Math.max(0, this.count - (d.albumSeen || 0));
    d.albumSeen = this.count; saveNow(this.game);

    // Papan: langit, matahari, awan, bukit, rumput.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const trayH = Math.max(U * 24, landscape ? H * 0.25 : H * 0.17);
    const trayTop = H - trayH;
    this.trayTop = trayTop; this.boardH = trayTop; this.boardW = W; // ukuran saat dibuat: dipakai saat menyimpan, juga ketika layar diputar
    const sun = fit(this.add.image(W - U * 14, U * 15, "sun"), U * 18).setInteractive();
    breathe(this, sun, 0.05, 1400); sway(this, sun, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    const clouds = [];
    [[0.2, 14, 10], [0.55, 22, 13], [0.85, 30, 9]].forEach(([fx, fy, sz], i) => { const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(0.85); c.speed = 1.5 + i; clouds.push(c); });
    drifting(this, clouds, U);
    const ground = trayTop * (landscape ? 0.58 : 0.62);
    const g = this.add.graphics();
    g.fillStyle(0x9ADB7E, 1); g.fillEllipse(W * 0.2, ground + U * 4, W * 0.8, U * 24); g.fillEllipse(W * 0.82, ground + U * 2, W * 0.8, U * 20);
    g.fillStyle(COLOR.hijau, 1); g.fillRect(0, ground + U * 6, W, H);
    g.fillStyle(0xA6E28A, 0.55);
    for (let i = 0; i < 10; i++) g.fillEllipse(((i * 0.37) % 1) * W, ground + U * 10 + ((i * 0.61) % 1) * (trayTop - ground - U * 10), U * 16, U * 5);
    for (let x = U * 6; x < W; x += Math.max(U * 24, W / 7)) grass(this, x, ground + U * 9 + Math.random() * U * 6, U, 0x5BB54E);
    bunting(this, U * 22, W - U * 26, -U * 0.5, { sag: U * 5, depth: 8, gap: U * 7 });
    twinkles(this, { x: 0, y: 0, w: W, h: ground }, { every: 700 });

    // Mars dan Super L ikut melihat dan bersorak setiap ada stiker baru di papan.
    const mh = Math.min(trayTop * 0.36, U * 30);
    this.mars = rig(this, "mars", W - mh * 0.55, trayTop - U * 1, mh).hitArea().setDepth(30);
    this.kid = rig(this, "kid", W - mh * 1.25, trayTop - U * 1, mh * 0.78).hitArea().setDepth(30);
    this.mars.on("pointerdown", () => { if (this.mars.react("happy")) sfx.meow(); });
    this.kid.on("pointerdown", () => { if (this.kid.jump(mh * 0.2, { face: "happy" })) sfx.giggle(); });

    iconButton(this, U * 9, U * 9, U * 13, "iconHome", COLOR.kuning, () => goTo(this, "city")).setDepth(70);

    // Stiker yang sudah ditempel sebelumnya.
    for (const p of d.album) this.place(p.i, p.x * W, p.y * trayTop, p.s, p.r, false);
    lively(this, () => this.placed.filter(c => !c.busy && !(this.drag && this.drag.c === c)), { every: 1500, height: 2.5 });

    this.drawTray(trayTop, trayH);
    this.pd = 0; this.over = "-"; this.input.on("pointerdown", (p, over) => { this.pd++; this.over = over.map(o => (o.si ?? o.type) + "@" + o.depth).join(",") || "kosong"; });
    this.input.on("pointermove", p => this.moveDrag(p));
    this.input.on("pointerup", p => this.endDrag(p));
    this.input.on("pointerupoutside", p => this.endDrag(p));

    if (!this.count){
      this.time.delayedCall(600, () => speak("Selesaikan level di Kota Jeruk untuk dapat stiker!"));
    } else if (fresh){
      this.time.delayedCall(500, () => { sfx.star(); speak(fresh > 1 ? `Ada ${fresh} stiker baru! Tempel di papan, yuk!` : "Ada stiker baru! Tempel di papan, yuk!"); });
    } else if (!d.album.length){
      this.time.delayedCall(500, () => speak("Tarik stiker ke papan, yuk!"));
    }
    if (this.count && !d.album.length) this.dragHint();
    onResize(this, () => { this.saveAlbum(); this.scene.restart(); });
  }

  // ---------- stiker ----------
  sticker(i, h){
    const S = STICKERS[i];
    const c = this.add.container(0, 0);
    const img = fit(this.add.image(0, 0, S.k), h * 0.78);
    if (img.displayWidth > h * 0.95) fit(img, h * 0.78 * h * 0.95 / img.displayWidth);
    const w = img.displayWidth + h * 0.18, hh = img.displayHeight + h * 0.18, r = Math.min(w, hh) * 0.3;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.18); g.fillRoundedRect(-w / 2 + h * 0.04, -hh / 2 + h * 0.06, w, hh, r);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -hh / 2, w, hh, r);
    g.lineStyle(Math.max(1.5, h * 0.015), 0xD8E6F0, 1); g.strokeRoundedRect(-w / 2, -hh / 2, w, hh, r);
    c.add([g, img]);
    // Jangan pakai c.w: setPosition() milik Phaser mengisi ulang c.w dengan 0, sehingga stiker tak bisa disentuh.
    c.img = img; c.si = i; c.bw = w; c.bh = hh;
    c.setSize(w, hh);
    return c;
  }

  place(i, x, y, s = 1, r = 0, fx = true){
    const { U } = unit(this);
    const base = U * 17;
    const c = this.sticker(i, base).setPosition(x, y).setAngle(r).setDepth(40);
    c.ss = s; c.setScale(s);
    if (this.trayTop) this.keepIn(c);
    c.setInteractive(new Phaser.Geom.Rectangle(0, 0, c.bw, c.bh), Phaser.Geom.Rectangle.Contains);
    c.on("pointerdown", p => this.startDrag(c, p, false));
    this.placed.push(c);
    if (fx){
      if (this.hint){ this.hint.destroy(); this.hint = null; }
      c.setScale(s * 1.35);
      this.tweens.add({ targets: c, scale: s, duration: 320, ease: "Bounce.easeOut" });
      sfx.pop(); burst(this, x, y, U, PARTY[i % PARTY.length], 8);
      if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
    }
    return c;
  }

  // Stiker utuh di dalam papan: tidak terpotong tepi layar dan tidak masuk ke laci.
  keepIn(c){
    const { W, U } = unit(this);
    const hw = c.bw * (c.ss || 1) / 2, hh = c.bh * (c.ss || 1) / 2;
    c.x = Phaser.Math.Clamp(c.x, hw + U, W - hw - U);
    c.y = Phaser.Math.Clamp(c.y, hh + U, Math.max(hh + U, this.trayTop - hh * 0.6));
  }

  unstick(c){
    const { U } = unit(this);
    this.placed = this.placed.filter(o => o !== c);
    this.tweens.killTweensOf(c);
    sfx.whoosh(); dust(this, c.x, c.y, U * 12, 6);
    this.tweens.add({ targets: c, scale: 0, angle: c.angle + 180, alpha: 0, duration: 260, ease: "Back.easeIn", onComplete: () => c.destroy() });
  }

  saveAlbum(){
    const W = this.boardW || unit(this).W;
    const d = data(this.game);
    d.album = this.placed.filter(c => c.active).map(c => ({ i: c.si, x: +(c.x / W).toFixed(4), y: +(c.y / this.boardH).toFixed(4), s: c.ss, r: Math.round(Phaser.Math.Clamp(c.angle, -30, 30)) }));
    saveNow(this.game);
  }

  // ---------- laci stiker di bawah ----------
  drawTray(top, h){
    const { W, U } = unit(this);
    const g = this.add.graphics().setDepth(60);
    g.fillStyle(0x000000, 0.12); g.fillRoundedRect(U * 1, top + U * 1.5, W - U * 2, h, U * 5);
    g.fillStyle(0xFFE3C2, 1); g.fillRoundedRect(U * 1, top + U * 0.5, W - U * 2, h, U * 5);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(U * 1, top + U * 0.5, W - U * 2, h, U * 5);
    g.fillStyle(0xFFD6A8, 1);
    for (let x = U * 6; x < W - U * 4; x += U * 8) g.fillCircle(x, top + U * 3, U * 0.9);
    this.trayItems = [];
    if (!this.count){
      // Belum ada stiker: Mars mengajak bermain dulu.
      const b = iconButton(this, W / 2, top + h * 0.55, Math.min(h * 0.62, U * 18), "iconPlay", COLOR.oranye, () => goTo(this, "city")).setDepth(61);
      this.tweens.add({ targets: b, scale: 1.1, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      return;
    }
    const arrow = U * 11, room = W - U * 6 - arrow * 2;
    // Paling sedikit empat stiker per halaman, supaya di HP tegak tidak terlalu banyak halaman.
    const slot = Math.min(h * 0.74, U * 20, room / (4 * 1.08));
    const per = Math.max(1, Math.floor(room / (slot * 1.08) + 0.01));
    this.per = per; this.slot = slot; this.trayY = top + U * 0.5 + h * 0.52;
    const pages = Math.ceil(this.count / per);
    if (pages > 1){
      this.prev = iconButton(this, U * 2 + arrow * 0.6, this.trayY, arrow, "iconPlay", COLOR.biru, () => this.showPage(this.page - 1)).setDepth(62);
      this.prev.list[1].setFlipX(true);
      this.next = iconButton(this, W - U * 2 - arrow * 0.6, this.trayY, arrow, "iconPlay", COLOR.biru, () => this.showPage(this.page + 1)).setDepth(62);
    }
    this.pages = pages;
    // Buka halaman terakhir: stiker terbaru ada di sana.
    this.showPage(pages - 1);
  }

  showPage(n){
    const { W, U } = unit(this);
    n = (n + this.pages) % this.pages;
    this.page = n;
    this.trayItems.forEach(o => o.destroy());
    this.trayItems = [];
    const start = n * this.per, end = Math.min(this.count, start + this.per);
    const shown = end - start, span = shown * this.slot * 1.08;
    for (let k = 0; k < shown; k++){
      const i = start + k;
      const c = this.sticker(i, this.slot).setDepth(61);
      c.setPosition(W / 2 - span / 2 + (k + 0.5) * this.slot * 1.08, this.trayY).setAngle((k % 2 ? 1 : -1) * 4);
      c.setInteractive(new Phaser.Geom.Rectangle(0, 0, c.bw, c.bh), Phaser.Geom.Rectangle.Contains);
      c.on("pointerdown", p => this.fromTray(i, c, p));
      c.setScale(0);
      this.tweens.add({ targets: c, scale: 1, duration: 300, delay: k * 50, ease: "Back.easeOut" });
      // Sesekali stiker di laci melambai supaya anak tergoda menariknya.
      this.tweens.add({ targets: c, angle: { from: c.angle, to: -c.angle }, duration: 900 + k * 70, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 300 });
      this.trayItems.push(c);
    }
    if (this.pages > 1) sfx.swoosh();
  }

  // ---------- menarik dan melepas ----------
  fromTray(i, slotObj, p){
    if (this.drag) return;
    const { U } = unit(this);
    sfx.tap();
    this.tweens.add({ targets: slotObj, scale: 0.85, duration: 90, yoyo: true });
    const c = this.place(i, p.x, p.y, 1, Phaser.Math.Between(-12, 12), false);
    this.placed.pop();
    c.setDepth(500).setScale(0.6);
    this.tweens.add({ targets: c, scale: 1.18, duration: 160, ease: "Back.easeOut" });
    this.drag = { c, dx: 0, dy: -U * 4, fromTray: true, x0: p.x, y0: p.y, t0: this.time.now };
    c.y = p.y - U * 4;
    this.mars.lookAt(p.x); this.kid.lookAt(p.x);
    if (this.hint){ this.hint.destroy(); this.hint = null; }
  }

  startDrag(c, p){
    if (this.drag) return;
    this.tweens.killTweensOf(c);
    if (c.busy){
      // Stiker sedang beraksi: hentikan aksinya dan kembalikan ke tempatnya dulu, baru ditarik.
      c.playId = (c.playId || 0) + 1; c.busy = false;
      if (c.proxy){ c.proxy.stop(); c.proxy = null; }
      const S = STICKERS[c.si]; if (S.h) c.img.setTexture(S.k);
      if (c.home){ c.setPosition(c.home.x, c.home.y); c.angle = c.home.a; }
    }
    c.__hop = false; c.setScale(c.ss);
    c.setDepth(500);
    this.drag = { c, dx: c.x - p.x, dy: c.y - p.y, fromTray: false, x0: p.x, y0: p.y, t0: this.time.now };
    this.tweens.add({ targets: c, scale: c.ss * 1.12, duration: 120, ease: "Quad.easeOut" });
  }

  moveDrag(p){
    const dr = this.drag;
    if (!dr || !p.isDown) return;
    const { U } = unit(this);
    dr.c.setPosition(p.x + dr.dx, p.y + dr.dy);
    // Stiker sedikit miring mengikuti arah tarikan, seperti kertas yang dibawa.
    const vx = p.x - (dr.lx ?? p.x); dr.lx = p.x;
    dr.c.angle += (Phaser.Math.Clamp(vx * 0.6, -14, 14) - dr.c.angle) * 0.2;
    if (Math.hypot(p.x - dr.x0, p.y - dr.y0) > U * 2.5) dr.moved = true;
    this.mars.lookAt(p.x); this.kid.lookAt(p.x);
  }

  endDrag(p){
    const dr = this.drag;
    if (!dr) return;
    this.drag = null;
    const { W, U } = unit(this);
    const c = dr.c;
    c.setDepth(40);
    if (!dr.fromTray && !dr.moved && this.time.now - dr.t0 < 400){
      this.tweens.add({ targets: c, scale: c.ss, duration: 120 });
      this.play(c);
      return;
    }
    if (dr.fromTray && !dr.moved){
      // Anak hanya mengetuk stiker di laci: stiker terbang sendiri ke tempat kosong di papan.
      this.flyToBoard(c);
      return;
    }
    if (c.y > this.trayTop - U * 3){
      // Kembali ke laci.
      if (dr.fromTray){ this.tweens.add({ targets: c, scale: 0, alpha: 0, duration: 200, onComplete: () => c.destroy() }); sfx.soft(); }
      else { this.unstick(c); this.saveAlbum(); }
      return;
    }
    c.ss = c.ss || 1;
    this.keepIn(c);
    if (dr.fromTray){
      this.placed.push(c);
      c.setScale(c.ss * 1.35);
      this.tweens.add({ targets: c, scale: c.ss, duration: 320, ease: "Bounce.easeOut" });
      sfx.pop(); burst(this, c.x, c.y, U, PARTY[c.si % PARTY.length], 10);
      if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
      this.cheer(c);
    } else {
      this.tweens.add({ targets: c, scale: c.ss, duration: 220, ease: "Back.easeOut" });
      sfx.tap();
    }
    this.saveAlbum();
  }

  // Cari tempat paling lapang di papan (jauh dari stiker lain, Mars dan Super L), lalu terbangkan stiker ke sana.
  freeSpot(){
    const { W, U } = unit(this);
    const others = this.placed.filter(o => o.active).map(o => [o.x, o.y]).concat([[this.mars.x, this.mars.y - this.mars.rigH * 0.5], [this.kid.x, this.kid.y - this.kid.rigH * 0.5]]);
    let best = null, bestD = -1;
    for (let k = 0; k < 24; k++){
      const x = Phaser.Math.Between(U * 12, W - U * 12), y = Phaser.Math.Between(U * 24, Math.max(U * 26, this.trayTop - U * 12));
      const d = others.length ? Math.min(...others.map(([ox, oy]) => Math.hypot(ox - x, oy - y))) : 1e9;
      if (d > bestD){ bestD = d; best = { x, y }; }
    }
    return best;
  }
  flyToBoard(c){
    const { U } = unit(this);
    const to = this.freeSpot();
    const x0 = c.x, y0 = c.y, top = Math.min(y0, to.y) - U * 18, t = { k: 0 }, spin = Phaser.Math.Between(-12, 12);
    this.tweens.killTweensOf(c);
    this.placed.push(c);
    c.busy = true; c.setDepth(500); c.home = null;
    sfx.whoosh();
    this.mars.lookAt(to.x); this.kid.lookAt(to.x);
    c.proxy = this.tweens.add({ targets: t, k: 1, duration: 560, ease: "Sine.easeInOut",
      onUpdate: () => {
        const k = t.k, q = 1 - k;
        c.x = q * q * x0 + 2 * q * k * ((x0 + to.x) / 2) + k * k * to.x;
        c.y = q * q * y0 + 2 * q * k * top + k * k * to.y;
        c.angle = spin + Math.sin(k * Math.PI) * 25;
        c.setScale(c.ss * (1 + Math.sin(k * Math.PI) * 0.3));
      },
      onComplete: () => {
        c.proxy = null; c.busy = false; c.setDepth(40); c.angle = spin;
        if (!c.active) return;
        c.setScale(c.ss * 1.35);
        this.tweens.add({ targets: c, scale: c.ss, duration: 320, ease: "Bounce.easeOut" });
        sfx.pop(); burst(this, c.x, c.y, U, PARTY[c.si % PARTY.length], 10);
        if (this.placed.length > MAX_PLACED) this.unstick(this.placed[0]);
        this.cheer(c); this.saveAlbum();
      } });
  }

  cheer(c){
    const n = this.placed.length;
    if (n === 1 || n % 4 === 0){
      this.mars.react("happy"); this.time.delayedCall(150, () => this.kid.jump(this.kid.rigH * 0.22, { face: "happy", quiet: true }));
      sfx.giggle();
    } else if (Math.random() < 0.5) this.mars.react("wow");
    this.time.delayedCall(250, () => speak(STICKERS[c.si].n + "!"));
  }

  // ---------- stiker hidup saat disentuh ----------
  play(c){
    if (c.busy) return;
    c.busy = true;
    const { U } = unit(this);
    const S = STICKERS[c.si], s = c.ss, x = c.x, y = c.y, a = c.angle;
    // Nomor putaran: kalau anak keburu menarik stiker yang sedang beraksi, sisa aksinya tidak boleh menariknya kembali.
    const id = c.playId = (c.playId || 0) + 1;
    c.home = { x, y, a };
    const done = () => { if (c.playId !== id) return; c.busy = false; if (!c.active) return; c.setScale(s); c.setPosition(x, y); c.angle = a; if (S.h) c.img.setTexture(S.k); };
    speak(S.n);
    const sq = [{ scaleX: s * 1.15, scaleY: s * 0.85, duration: 90 }, { scaleX: s, scaleY: s, duration: 260, ease: "Back.easeOut" }];
    switch (S.a){
      case "cat": case "duck":
        if (S.h) c.img.setTexture(S.h);
        S.a === "duck" ? sfx.quack() : sfx.meow();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 7, scaleX: s * 0.92, scaleY: s * 1.1, duration: 200, ease: "Quad.easeOut" },
          { y, scaleX: s, scaleY: s, duration: 200, ease: "Quad.easeIn" },
          { angle: a - 8, duration: 90 }, { angle: a + 8, duration: 120 }, { angle: a, duration: 90 }
        ], onComplete: () => this.time.delayedCall(500, done) });
        break;
      case "fruit":
        sfx.yum();
        this.tweens.chain({ targets: c, tweens: [...sq, { angle: a + 360, duration: 420, ease: "Back.easeOut" }], onComplete: done });
        break;
      case "ball":
        sfx.boing();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 12, duration: 220, ease: "Quad.easeOut" }, { y, duration: 220, ease: "Quad.easeIn" },
          { scaleX: s * 1.2, scaleY: s * 0.8, duration: 70 }, { scaleX: s, scaleY: s, duration: 70 },
          { y: y - U * 5, duration: 160, ease: "Quad.easeOut" }, { y, duration: 160, ease: "Quad.easeIn", onComplete: () => sfx.boing() }
        ], onComplete: done });
        break;
      case "balloon":
        sfx.giggle();
        this.tweens.chain({ targets: c, tweens: [
          { y: y - U * 10, angle: a + 10, duration: 500, ease: "Sine.easeOut" },
          { angle: a - 10, duration: 400, ease: "Sine.easeInOut" },
          { y, angle: a, duration: 500, ease: "Sine.easeIn" }
        ], onComplete: done });
        break;
      case "fly": {
        sfx.chirp();
        const t = { k: 0 };
        c.proxy = this.tweens.add({ targets: t, k: 1, duration: 1100, ease: "Sine.easeInOut", onUpdate: () => {
          const q = t.k * Math.PI * 2;
          c.setPosition(x + Math.sin(q) * U * 9, y + Math.sin(q * 2) * U * 4);
          c.angle = a + Math.cos(q) * 15;
          c.scaleX = s * (0.8 + 0.2 * Math.abs(Math.cos(q * 6)));
        }, onComplete: done });
        break;
      }
      case "engine":
        sfx.whistle();
        for (let k = 0; k < 4; k++) this.time.delayedCall(k * 180, () => {
          const puff = this.add.circle(c.x - U * 3, c.y - U * 7, U * 2, 0xffffff, 0.9).setDepth(41);
          this.tweens.add({ targets: puff, y: puff.y - U * 8, scale: 2, alpha: 0, duration: 700, onComplete: () => puff.destroy() });
        });
        this.tweens.chain({ targets: c, tweens: [
          { x: x + U * 9, duration: 450, ease: "Sine.easeInOut" }, { x, duration: 450, ease: "Sine.easeInOut" }
        ], onComplete: done });
        break;
      case "tree": {
        sfx.thud(0.6);
        const f = fit(this.add.image(x + U * 3, y - U * 2, "fruit_jeruk"), U * 4).setDepth(41);
        this.tweens.add({ targets: f, y: y + U * 8, angle: 180, duration: 500, ease: "Bounce.easeOut", onComplete: () => this.tweens.add({ targets: f, alpha: 0, delay: 400, duration: 300, onComplete: () => f.destroy() }) });
        this.tweens.chain({ targets: c, tweens: [{ angle: a - 7, duration: 120 }, { angle: a + 7, duration: 160 }, { angle: a, duration: 140 }], onComplete: done });
        break;
      }
      case "cloud":
        sfx.whoosh();
        this.tweens.chain({ targets: c, tweens: [{ scaleX: s * 1.25, scaleY: s * 0.85, duration: 160 }, { scaleX: s * 0.9, scaleY: s * 1.1, duration: 160 }, { scaleX: s, scaleY: s, duration: 220, ease: "Back.easeOut" }], onComplete: done });
        break;
      case "kid":
        sfx.giggle();
        this.tweens.chain({ targets: c, tweens: [{ y: y - U * 8, duration: 220, ease: "Quad.easeOut" }, { y, duration: 220, ease: "Quad.easeIn" }, ...sq], onComplete: done });
        break;
      default:
        sfx.star(); burst(this, x, y, U, PARTY[c.si % PARTY.length], 8);
        this.tweens.add({ targets: c, angle: a + 360, duration: 600, ease: "Back.easeOut", onComplete: done });
    }
  }

  // Tangan petunjuk: dari laci ke papan, berulang, sampai anak menarik stiker pertama.
  dragHint(){
    const { W, U } = unit(this);
    const from = this.trayItems[0];
    if (!from) return;
    const h = this.add.container(0, 0).setDepth(600);
    const f = this.add.graphics();
    f.fillStyle(0xffffff, 1); f.lineStyle(U * 0.7, COLOR.garis, 1);
    f.fillRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2); f.strokeRoundedRect(-U * 2, 0, U * 4, U * 9, U * 2);
    f.fillRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3); f.strokeRoundedRect(-U * 4, U * 6, U * 8, U * 9, U * 3);
    h.add(f);
    this.hint = h;
    const loop = () => {
      if (!h.active) return;
      h.setPosition(from.x, from.y).setAlpha(1);
      this.tweens.chain({ targets: h, tweens: [
        { scale: 0.85, duration: 200, yoyo: true },
        { x: W * 0.4, y: this.trayTop * 0.5, duration: 900, ease: "Sine.easeInOut" },
        { alpha: 0, duration: 300, delay: 200 }
      ], onComplete: () => this.time.delayedCall(500, loop) });
    };
    this.time.delayedCall(800, loop);
  }

  ujiStatus(){ return `album stiker=${this.count} tempel=${this.placed.length} halaman=${this.page + 1}/${this.pages || 0} sentuh=${this.pd} kena=${this.over} tarik=${this.drag ? 1 : 0}`; }
  // ?bot=1: tempel beberapa stiker lalu sentuh satu per satu.
  ujiBot(){
    if (this.__botStarted || !this.count || params.get("bot") !== "1") return;
    this.__botStarted = true;
    const { W } = unit(this);
    const n = Math.min(this.count, 6);
    for (let k = 0; k < n; k++) this.time.delayedCall(400 + k * 500, () => {
      const c = this.place(this.count - 1 - k, W * (0.12 + 0.13 * k), this.trayTop * (0.3 + 0.35 * (k % 2)), 1, (k % 2 ? 8 : -8));
      this.cheer(c); this.saveAlbum();
    });
    for (let k = 0; k < n; k++) this.time.delayedCall(400 + n * 500 + k * 900, () => { const c = this.placed[this.placed.length - n + k]; c && this.play(c); });
    // Jalur sentuhan yang sama dengan jari: tarik stiker dari laci ke papan, lalu tarik satu stiker kembali ke laci.
    const t0 = 400 + n * 1400 + 600;
    const path = (pts, k0) => pts.forEach((p, j) => this.time.delayedCall(k0 + j * 60, () => {
      const q = { x: p[0], y: p[1], isDown: j < pts.length - 1 };
      if (j === 0) p[2](q); else if (j < pts.length - 1) this.moveDrag(q); else this.endDrag(q);
    }));
    this.time.delayedCall(t0, () => {
      const slot = this.trayItems[0]; if (!slot) return;
      const pts = [[slot.x, slot.y, q => this.fromTray(slot.si, slot, q)]];
      for (let j = 1; j <= 10; j++) pts.push([Phaser.Math.Linear(slot.x, W * 0.5, j / 10), Phaser.Math.Linear(slot.y, this.trayTop * 0.45, j / 10)]);
      path(pts, 0);
    });
    this.time.delayedCall(t0 + 1500, () => {
      const c = this.placed[0]; if (!c) return;
      const pts = [[c.x, c.y, q => this.startDrag(c, q)]];
      for (let j = 1; j <= 10; j++) pts.push([c.x, Phaser.Math.Linear(c.y, this.trayY, j / 10)]);
      path(pts, 0);
    });
  }
}

Object.defineProperties(__exp, { Album: { get: () => Album, enumerable: true } });
},
"src/missions/nyamuk.js": function(__exp, __req){
// Misi Pasukan Nyamuk: tepuk nyamuk yang mengganggu tidur siang Mars, jangan tepuk kupu-kupu.
// Tidak ada yang "mati": nyamuk yang kena tepuk jadi pusing dan terbang pergi.
const { unit, sky, fit, text, COLOR, iconButton, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, finishRound, setupLevel } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, impact, ring, dust, popNumber } = __req("src/core/anim.js");

// Kecepatan dalam U per detik (U = 1% sisi layar terpendek), waktu kabur dalam detik.
const TIERS = [
  { need: 5, max: 1, speed: 20, escape: 12, bfly: 0, size: 19, spawn: 1400 },
  { need: 6, max: 2, speed: 30, escape: 10, bfly: 0, size: 18, spawn: 1300 },
  { need: 7, max: 2, speed: 38, escape: 9,  bfly: 1, size: 17, spawn: 1200 },
  { need: 8, max: 3, speed: 46, escape: 8,  bfly: 2, size: 16, spawn: 1100, zigzag: true },
  { need: 8, max: 3, speed: 55, escape: 7,  bfly: 2, size: 15, spawn: 1000, zigzag: true, dash: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: P.need + 1, speed: P.speed * 1.12, spawn: P.spawn * 0.9 });

class Nyamuk extends Phaser.Scene {
  constructor(){ super("nyamuk"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "nyamuk", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.nyamuk === 0;
    this.swatted = 0; this.escaped = 0; this.mistakes = 0; this.spawned = 0;
    this.flyers = []; this.done = false; this.lastTalk = 0; this.hand = null;
    wipeIn(this);

    // Kamar Mars.
    sky(this, 0xFFF1D6, 0xFFD9A8);
    const g = this.add.graphics();
    const floorY = H * 0.82;
    g.fillStyle(0xE7A86A, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xD08C4E, 1); for (let x = 0; x < W; x += U * 18) g.fillRect(x, floorY, U * 0.8, H);
    // Jendela di kanan: jalan keluar nyamuk.
    const wx = W * (landscape ? 0.86 : 0.8), wy = H * 0.32, ww = Math.min(W * 0.2, U * 34), wh = U * 34;
    this.win = { x: wx, y: wy };
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 3);
    g.lineStyle(U * 1.4, 0xFFFFFF, 1); g.strokeRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 3);
    g.lineBetween(wx, wy - wh / 2, wx, wy + wh / 2); g.lineBetween(wx - ww / 2, wy, wx + ww / 2, wy);
    // Cahaya matahari dari jendela, berdenyut pelan, dengan debu yang melayang di dalamnya.
    const beam = this.add.graphics().setAlpha(0.18);
    beam.fillStyle(0xFFF7C2, 1);
    beam.fillPoints([{ x: wx - ww / 2, y: wy - wh / 2 }, { x: wx + ww / 2, y: wy - wh / 2 }, { x: wx - ww * 0.2, y: floorY }, { x: wx - ww * 2.2, y: floorY }], true);
    this.tweens.add({ targets: beam, alpha: 0.3, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    for (let i = 0; i < 7; i++){
      const m = this.add.circle(wx - ww * (0.2 + Math.random() * 1.6), wy + Math.random() * (floorY - wy), U * (0.35 + Math.random() * 0.35), 0xffffff, 0.7);
      this.tweens.add({ targets: m, x: m.x + U * (4 + Math.random() * 6), y: m.y - U * (4 + Math.random() * 8), alpha: 0.15,
        duration: 3000 + Math.random() * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 2000 });
    }
    // Tirai: dua kain yang bergoyang tertiup angin dari jendela (titik putar di atas).
    const curtain = (cx, flip) => {
      const cg = this.add.graphics({ x: cx, y: wy - wh / 2 - U * 4 });
      cg.fillStyle(COLOR.oranye, 1); cg.fillRoundedRect(-U * 4.5, 0, U * 9, wh + U * 12, U * 3);
      cg.fillStyle(0xFFB347, 1); cg.fillRoundedRect(-U * 1.5, U * 2, U * 2, wh + U * 8, U);
      cg.fillStyle(COLOR.oranyeTua, 1); cg.fillRoundedRect(-U * 5.5, -U * 1.5, U * 11, U * 3, U * 1.5);
      cg.setAngle(flip * 2);
      this.tweens.add({ targets: cg, angle: -flip * 3, scaleX: 1.08, duration: 1800 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    };
    curtain(wx - ww / 2 - U * 3.5, 1); curtain(wx + ww / 2 + U * 3.5, -1);
    // Sofa dan Mars yang ingin tidur siang.
    const sx = W * (landscape ? 0.2 : 0.26), sw = U * 44;
    g.fillStyle(COLOR.biru, 1); g.fillRoundedRect(sx - sw / 2, floorY - U * 22, sw, U * 18, U * 5);
    g.fillStyle(0x2B5FC0, 1); g.fillRoundedRect(sx - sw / 2 - U * 3, floorY - U * 12, sw + U * 6, U * 12, U * 5);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(sx - sw / 2, floorY - U * 22, sw, U * 18, U * 5);
    g.strokeRoundedRect(sx - sw / 2 - U * 3, floorY - U * 12, sw + U * 6, U * 12, U * 5);
    // Mars duduk di sofa: bernapas, berkedip, dan menoleh ke nyamuk terdekat.
    this.mars = rig(this, "mars", sx, floorY - U * 16, U * 30, "idle");
    this.marsBase = this.mars.y;

    // Wilayah terbang nyamuk.
    this.area = { x0: U * 8, x1: W - U * 8, y0: U * 26, y1: floorY - U * 6 };

    // Kotak hitungan di atas: satu kotak untuk setiap nyamuk yang harus ditepuk.
    this.slots = [];
    const slot = Math.min(U * 10, (W - U * 40) / this.P.need);
    const sx0 = W / 2 - (this.P.need - 1) * slot / 2;
    for (let i = 0; i < this.P.need; i++){
      const b = this.add.circle(sx0 + i * slot, U * 9, slot * 0.42, 0xffffff, 0.85).setStrokeStyle(U * 0.6, COLOR.garis);
      const m = fit(this.add.image(b.x, b.y, "mosquito"), slot * 0.62).setAlpha(0.3);
      this.slots.push({ b, m });
    }
    iconButton(this, U * 9, U * 9, U * 13, "iconHome", COLOR.kuning, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    // Pembuka.
    const intro = this.tier === 1 ? "Ada nyamuk! Tepuk nyamuknya!" : pick(["Pasukan nyamuk datang lagi! Tepuk semua!", "Awas, nyamuknya makin cepat! Ayo tepuk!"]);
    const bfly = this.P.bfly ? " Jangan tepuk kupu-kupu, ya." : "";
    this.time.delayedCall(400, () => speak(intro + bfly));
    this.time.delayedCall(1500, () => this.spawn());
    this.spawnEv = this.time.addEvent({ delay: this.P.spawn, loop: true, callback: () => this.spawn() });
    this.buzzEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { if (this.flyers.some(f => f.kind === "m" && f.state === "fly")) sfx.buzz(); } });
    for (let i = 0; i < this.P.bfly; i++) this.time.delayedCall(2500 + i * 1500, () => this.addButterfly());

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  activeMosquitoes(){ return this.flyers.filter(f => f.kind === "m" && (f.state === "fly" || f.state === "leave")).length; }

  spawn(){
    if (this.done) return;
    // Jangan munculkan lebih banyak dari yang masih dibutuhkan.
    const left = this.P.need - this.swatted;
    if (this.activeMosquitoes() >= Math.min(this.P.max, left)) return;
    const { W, U } = unit(this);
    const c = this.add.container(this.area.x0 + Math.random() * (W * 0.6), -U * 12);
    const size = this.P.size * U;
    const w1 = fit(this.add.image(U * 2, -size * 0.28, "wing"), size * 0.36).setAngle(-20).setAlpha(0.9);
    const w2 = fit(this.add.image(U * 6, -size * 0.3, "wing"), size * 0.4).setAngle(20).setAlpha(0.9);
    const body = fit(this.add.image(0, 0, "mosquito"), size);
    c.add([w1, body, w2]);
    this.tweens.add({ targets: [w1, w2], scaleY: w1.scaleY * 0.3, duration: 45, yoyo: true, repeat: -1 });
    // Badan nyamuk ikut "berdengung": memanjang-memendek cepat, supaya terasa hidup.
    body.bs = body.scale;
    this.tweens.add({ targets: body, scaleY: body.bs * 1.07, scaleX: body.bs * 0.96, duration: 140, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const slow = this.firstTime && this.spawned === 0;
    const f = { kind: "m", c, body, wings: [w1, w2], state: "fly", born: this.time.now, size,
      speed: this.P.speed * U * (slow ? 0.5 : 1), life: this.P.escape * 1000 * (slow ? 2 : 1),
      vx: 0, vy: 0, phase: Math.random() * 6, dashUntil: 0 };
    this.newTarget(f);
    this.flyers.push(f);
    this.spawned++;
    if (this.spawned === 1 || Math.random() < 0.4) this.time.delayedCall(300, () => { if (!this.done) this.mars.react("wow"); });
    if (slow && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = f; }
  }

  addButterfly(){
    if (this.done) return;
    const { W, U } = unit(this);
    const c = this.add.container(-U * 10, this.area.y0 + Math.random() * (this.area.y1 - this.area.y0) * 0.6);
    const body = fit(this.add.image(0, 0, "butterfly"), U * 13);
    c.add(body);
    this.tweens.add({ targets: body, scaleX: body.scaleX * 0.6, duration: 160, yoyo: true, repeat: -1 });
    const f = { kind: "b", c, body, state: "fly", speed: 14 * U, vx: 0, vy: 0, phase: Math.random() * 6 };
    this.newTarget(f);
    this.flyers.push(f);
  }

  newTarget(f){
    const a = this.area;
    f.tx = a.x0 + Math.random() * (a.x1 - a.x0);
    f.ty = a.y0 + Math.random() * (a.y1 - a.y0);
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U;
    if (this.hand && this.hand.follow){
      const t = this.hand.follow;
      if (t.state === "fly") this.hand.setPosition(t.c.x + U * 2, t.c.y + U * 4); else { this.hand.destroy(); this.hand = null; }
    }
    for (const f of this.flyers){
      if (f.state !== "fly" && f.state !== "leave") continue;
      if (f.kind === "m" && f.state === "fly" && time - f.born > f.life){
        f.state = "leave"; f.tx = this.win.x; f.ty = this.win.y;
      }
      let sp = f.speed * (f.state === "leave" ? 1.3 : 1);
      if (this.P.dash && f.kind === "m"){
        if (time > f.dashUntil + 1800 && Math.random() < 0.01) f.dashUntil = time + 400;
        if (time < f.dashUntil) sp *= 2;
      }
      const dx = f.tx - f.c.x, dy = f.ty - f.c.y, dist = Math.hypot(dx, dy);
      if (dist < U * 3){
        if (f.state === "leave"){ this.escape(f); continue; }
        this.newTarget(f);
      }
      // Belok perlahan menuju sasaran, supaya geraknya halus dan bisa diikuti mata balita.
      const tvx = dx / (dist || 1) * sp, tvy = dy / (dist || 1) * sp;
      const k = Math.min(1, dt * 3);
      f.vx += (tvx - f.vx) * k; f.vy += (tvy - f.vy) * k;
      f.phase += dt * 6;
      let ox = 0, oy = Math.sin(f.phase) * U * 0.6;
      if (this.P.zigzag && f.kind === "m"){ const z = Math.sin(f.phase * 1.3) * sp * 0.6; ox = -f.vy / (sp || 1) * z * dt; oy += f.vx / (sp || 1) * z * dt; }
      f.c.x += f.vx * dt + ox; f.c.y += f.vy * dt + oy;
      if (Math.abs(f.vx) > U) f.c.scaleX = f.vx > 0 ? -1 : 1; // gambar menghadap kiri
      f.c.angle = Math.max(-12, Math.min(12, f.vy / (sp || 1) * 10));
    }
    this.flyers = this.flyers.filter(f => f.state !== "gone");
    // Mars menoleh ke nyamuk yang paling dekat.
    let near = null, nd = Infinity;
    for (const f of this.flyers) if (f.kind === "m" && f.state === "fly"){ const d = Math.abs(f.c.x - this.mars.x); if (d < nd){ nd = d; near = f; } }
    if (near) this.mars.lookAt(near.c.x); else this.mars.lookT = 0;
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const f of this.flyers){
      if (f.state !== "fly" && f.state !== "leave") continue;
      const r = f.kind === "m" ? Math.max(U * 13, f.size * 0.7) : U * 8;
      const dd = Math.hypot(f.c.x - x, f.c.y - y);
      // Nyamuk diutamakan: kupu-kupu hanya "kena" jika tidak ada nyamuk di dekat jari.
      const score = dd + (f.kind === "b" ? U * 6 : 0);
      if (dd < r && score < bd){ bd = score; best = f; }
    }
    if (!best){
      sfx.soft();
      ring(this, x, y, U);
      return;
    }
    if (best.kind === "m") this.swat(best, x, y); else this.oops(best);
  }

  swat(f, x, y){
    const { H, U } = unit(this);
    f.state = "dizzy";
    sfx.plak(); this.time.delayedCall(140, () => sfx.dizzy());
    impact(this, f.c.x, f.c.y, U);
    burst(this, f.c.x, f.c.y, U, COLOR.kuning, 12);
    this.cameras.main.shake(110, 0.005);
    f.body.setTexture("mosquitoDizzy");
    this.tweens.killTweensOf(f.wings); this.tweens.killTweensOf(f.body);
    // Berhenti sejenak (gepeng) saat kena, baru kemudian berputar pusing: tepukan terasa "kena".
    f.body.setScale(f.body.bs * 1.35, f.body.bs * 0.6);
    this.tweens.add({ targets: f.body, scaleX: f.body.bs, scaleY: f.body.bs, duration: 260, delay: 110, ease: "Back.easeOut" });
    // Bintang kecil berputar di atas kepalanya.
    const halo = this.add.container(0, -f.size * 0.45);
    for (let i = 0; i < 3; i++){
      const a = i * Math.PI * 2 / 3;
      halo.add(this.add.star(Math.cos(a) * f.size * 0.3, Math.sin(a) * f.size * 0.1, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis));
    }
    f.c.add(halo);
    this.tweens.add({ targets: halo, angle: 360, duration: 500, repeat: -1 });
    this.tweens.add({ targets: f.c, angle: 720, duration: 1000, delay: 120, ease: "Cubic.easeIn" });
    this.tweens.add({ targets: f.c, y: H + U * 20, x: f.c.x + (Math.random() - 0.5) * U * 20, alpha: 0.4, duration: 1000, delay: 220, ease: "Back.easeIn",
      onComplete: () => { f.state = "gone"; f.c.destroy(); } });
    popNumber(this, f.c.x, f.c.y - f.size * 0.6, this.swatted + 1, U);
    this.swatted++;
    const s = this.slots[this.swatted - 1];
    if (s){
      s.m.setAlpha(1); s.b.setFillStyle(COLOR.kuning, 1);
      this.tweens.add({ targets: [s.b, s.m], scale: "*=1.3", duration: 140, yoyo: true });
      this.time.delayedCall(150, () => burst(this, s.b.x, s.b.y, U, COLOR.oranye, 6));
    }
    sayNumber(this.swatted, this.english);
    this.marsHop();
    if (this.swatted >= this.P.need) this.finish(false);
  }

  oops(f){
    const U = unit(this).U;
    this.mistakes++;
    sfx.soft();
    f.body.setTexture("butterflySad");
    // Kupu-kupu tersentak, Mars menggeleng pelan: tanda "bukan yang itu", tanpa hukuman.
    this.tweens.add({ targets: f.c, y: f.c.y - U * 6, duration: 160, yoyo: true, ease: "Quad.easeOut" });
    this.mars.react("no");
    f.tx = f.c.x + (Math.random() - 0.5) * U * 30; f.ty = this.area.y0;
    this.time.delayedCall(900, () => { if (f.body.active) f.body.setTexture("butterfly"); });
    this.talk("Eh, itu kupu-kupu! Kupu-kupu teman kita.");
  }

  escape(f){
    f.state = "gone";
    dust(this, f.c.x, f.c.y + f.size * 0.2, f.size * 1.4, 5);
    this.tweens.add({ targets: f.c, scale: 0.1, alpha: 0, duration: 300, onComplete: () => f.c.destroy() });
    this.escaped++;
    sfx.escape();
    if (this.escaped === 1) this.talk("Yah, ada yang kabur. Tidak apa-apa!");
    // Jika terlalu banyak yang lolos, ronde selesai dengan lembut supaya anak tidak frustrasi.
    if (this.escaped >= this.P.need + 3) this.finish(true);
  }

  talk(line){
    const now = this.time.now;
    if (now - this.lastTalk < 5000) return;
    this.lastTalk = now; speak(line, { interrupt: false });
  }

  marsHop(){
    const U = unit(this).U;
    if (!this.mars.jump(U * 7, { face: "happy", up: 180, down: 160, quiet: true })) this.mars.setFace("happy");
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.spawnEv.remove(); this.buzzEv.remove();
    // Nyamuk yang tersisa terbang pulang lewat jendela; kupu-kupu ikut terbang pergi.
    for (const f of this.flyers) if (f.state === "fly" || f.state === "leave"){
      f.state = "out";
      this.tweens.add({ targets: f.c, x: this.win.x, y: this.win.y, scale: 0.2, alpha: 0, duration: 700, onComplete: () => f.c.destroy() });
    }
    const e = this.escaped;
    const stars = gaveUp ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = gaveUp || e >= 5 ? "fail" : (e <= 2 && this.mistakes <= 1 ? "win" : "ok");
    const r = finishRound(this.game, "nyamuk", stars, result);
    if (r.newDecor) this.game.registry.set("newDecor", true);
    this.mars.rest("happy");
    this.time.delayedCall(850, () => this.mars.jump(U * 10, { face: "happy", back: false }));
    if (gaveUp) speak("Nyamuknya pulang semua! Kamu sudah berani mencoba.");
    this.time.delayedCall(gaveUp ? 1800 : 1700, () => goTo(this, "celebrate", {
      mission: "nyamuk", stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, count: this.swatted, gaveUp
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "levels", { mission: "nyamuk" });
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Nyamuk: { get: () => Nyamuk, enumerable: true } });
},
"src/missions/bola.js": function(__exp, __req){
// Misi Bola Super: tarik ketapel, lepas, jatuhkan menara kotak. Setiap kotak yang jatuh dihitung bersama.
// Tidak ada kalah: kalau sudah banyak lemparan, Mars datang membantu.
const { unit, sky, fit, COLOR, iconButton, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, finishRound, setupLevel } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, ring, dust, popNumber, grass, drifting, breathe } = __req("src/core/anim.js");

// preview: panjang garis bantuan bidikan (makin tinggi tingkat, makin pendek). help: lemparan sebelum Mars membantu.
const TIERS = [
  { layout: "kolom",    preview: 45, help: 6 },
  { layout: "piramida", preview: 33, help: 7 },
  { layout: "panggung", preview: 24, help: 8 },
  { layout: "dua",      preview: 15, help: 9 },
  { layout: "tembok",   preview: 9,  help: 10 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const LEVEL_STEP = P => ({ ...P, preview: Math.round(P.preview * 0.7), help: P.help + 1 });
const CRATES = ["crateBlue", "crateGreen", "cratePink", "crateYellow"];
const STEP = 1000 / 60;

class Bola extends Phaser.Scene {
  constructor(){
    super({ key: "bola", physics: { default: "matter", matter: {
      gravity: { y: 1 }, enableSleeping: false, positionIterations: 10, velocityIterations: 8, debug: false
    } } });
  }

  create(){
    this.noTrail = true; // jejak kilau jari dimatikan: layar ini punya garisnya sendiri
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "bola", TIERS, LEVEL_STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.bola === 0;
    this.shots = 0; this.knocked = 0; this.done = false; this.assisted = false; this.frozen = true;
    this.lastHit = 0; this.lastThud = 0; this.hand = null; this.ball = null; this.lastStretch = 0;
    this.releasedAt = -10000; this.trailTick = 0; this.eekShot = 0;
    wipeIn(this);

    // Gravitasi disesuaikan dengan tinggi layar, supaya lemparan terasa sama di HP dan tablet.
    this.gy = H / 320;
    this.matter.world.setGravity(0, this.gy);
    this.gStep = this.gy * 0.001 * STEP * STEP;

    // Latar: taman Kota Jeruk.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const clouds = [fit(this.add.image(W * 0.5, U * 16, "cloud"), U * 12).setAlpha(0.9), fit(this.add.image(W * 0.82, U * 10, "cloud"), U * 8).setAlpha(0.75)];
    clouds[0].speed = 2.2; clouds[1].speed = 1.2;
    drifting(this, clouds, U);
    // Di layar tegak, tanah dinaikkan supaya permainan tidak menumpuk di ujung bawah layar.
    this.groundY = landscape ? H - U * 14 : Math.min(H - U * 14, H * 0.5 + U * 40);
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.3, this.groundY + U * 2, W * 0.9, U * 18); g.fillEllipse(W * 0.85, this.groundY, W * 0.7, U * 16);
    g.fillStyle(COLOR.hijauTua, 1); g.fillRect(0, this.groundY, W, H - this.groundY);
    g.fillStyle(0x3E8F3A, 1); for (let x = 0; x < W; x += U * 6) g.fillTriangle(x, this.groundY, x + U * 2, this.groundY - U * 2, x + U * 4, this.groundY);
    for (let x = U * 4; x < W; x += Math.max(U * 26, W / 7)) grass(this, x + Math.random() * U * 8, this.groundY + U * 0.5, U, 0x3E8F3A);
    this.matter.add.rectangle(W / 2, this.groundY + U * 20, W * 4, U * 40, { isStatic: true, friction: 0.9, label: "ground" });

    // Ketapel dan Mars di sebelah kiri.
    this.c = Math.min(U * 11, W * 0.09);
    const sx = Math.max(W * 0.2, U * 27), slingH = U * 34;
    fit(this.add.image(sx, this.groundY + U, "sling").setOrigin(0.5, 1), slingH);
    this.anchor = { x: sx, y: this.groundY + U - slingH * 0.84 };
    this.forkL = { x: sx - slingH * 0.2, y: this.anchor.y - slingH * 0.03 };
    this.forkR = { x: sx + slingH * 0.2, y: this.anchor.y - slingH * 0.03 };
    this.mars = rig(this, "mars", sx - U * 15, this.groundY + U, U * 21);
    this.bands = this.add.graphics().setDepth(5);
    this.dots = this.add.graphics().setDepth(4);
    this.maxPull = U * 20;
    // Kecepatan terbesar cukup untuk mencapai sisi kanan layar.
    this.vmax = Math.sqrt(this.gStep * W * 1.05) * 1.08;

    this.buildTower(W, H, U);
    this.newBall();

    iconButton(this, U * 9, U * 9, U * 13, "iconHome", COLOR.kuning, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.grab(p); });
    this.input.on("pointermove", p => this.drag(p));
    this.input.on("pointerup", () => this.release());
    this.input.on("pointerupoutside", () => this.release());

    this.matter.world.on("collisionstart", ev => this.onCollide(ev));

    const intro = this.tier === 1 ? "Tarik bolanya ke belakang, lalu lepas! Jatuhkan kotaknya!"
      : this.P.layout === "tembok" ? "Ada tembok! Lempar tinggi-tinggi!" : pick(["Jatuhkan semua kotak!", "Ayo, Bola Super! Jatuhkan menaranya!"]);
    this.time.delayedCall(400, () => speak(intro));
    if (this.firstTime) this.showHint();

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- menara ----------
  buildTower(W, H, U){
    const c = this.c, gy = this.groundY;
    this.crates = [];
    const add = (x, y) => {
      const key = CRATES[this.crates.length % CRATES.length];
      const fw = this.textures.get(key).getSourceImage().width, inner = fw * 100 / 110;
      const img = this.matter.add.image(x, y, key, null, {
        shape: { type: "rectangle", width: inner, height: inner }, friction: 0.7, frictionStatic: 1, restitution: 0.05, density: 0.001, label: "crate"
      });
      img.setScale(c / inner);
      img.setStatic(true);
      // Mata kotak: gambar terpisah yang mengikuti kotak (tubuh fisika kotak tidak diubah).
      const eyes = this.add.image(x, y, "crateEyes").setDepth(1);
      eyes.setScale(c * 0.72 / eyes.width);
      this.crates.push({ img, eyes, x0: x, y0: y, down: false, mood: "crateEyes" });
    };
    const column = (x, n, base) => { for (let i = 0; i < n; i++) add(x, base - c / 2 - i * (c + 1)); };
    const pyramid = (x, rows, base) => rows.forEach((k, r) => {
      for (let i = 0; i < k; i++) add(x + (i - (k - 1) / 2) * (c + 2), base - c / 2 - r * (c + 1));
    });
    const block = (x, y, w, h, color) => {
      this.matter.add.rectangle(x, y, w, h, { isStatic: true, friction: 0.9, label: "block" });
      const gg = this.add.graphics();
      gg.fillStyle(color, 1); gg.fillRoundedRect(x - w / 2, y - h / 2, w, h, U * 1.5);
      gg.lineStyle(U * 0.7, COLOR.garis, 1); gg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, U * 1.5);
    };
    switch (this.P.layout){
      case "kolom": column(W * 0.66, 3, gy); break;
      case "piramida": pyramid(W * 0.7, [3, 2], gy); break;
      case "panggung": {
        const ph = U * 16, px = W * 0.78;
        block(px, gy - ph / 2, c * 3.6, ph, 0xB8743A);
        pyramid(px, [3, 2, 1], gy - ph); break;
      }
      case "dua": column(W * 0.62, 3, gy); column(W * 0.84, 3, gy); break;
      case "tembok": {
        const wh = U * 30;
        block(W * 0.56, gy - wh / 2, U * 5, wh, 0xC9CFDA);
        pyramid(W * 0.8, [3, 2, 1], gy); break;
      }
    }
    this.total = this.crates.length;
    this.par = Math.ceil(this.total / 2);
    // Kotak berkedip sesekali.
    this.time.addEvent({ delay: 900, loop: true, callback: () => {
      const k = Phaser.Utils.Array.GetRandom(this.crates);
      if (!k || k.down || !k.eyes.active || k.mood !== "crateEyes") return;
      k.eyes.setTexture("crateEyesBlink");
      this.time.delayedCall(120, () => { if (k.eyes.active && k.mood === "crateEyes") k.eyes.setTexture("crateEyes"); });
    }});
  }

  // ---------- bola dan ketapel ----------
  newBall(){
    if (this.done) return;
    const key = "ball", fw = this.textures.get(key).getSourceImage().width;
    const r0 = fw * 52 / 120, rb = this.c * 0.42;
    const b = this.matter.add.image(this.anchor.x, this.anchor.y, key, null, {
      shape: { type: "circle", radius: r0 }, restitution: 0.35, friction: 0.4, frictionAir: 0, density: 0.006, label: "ball"
    });
    b.setScale(rb / r0).setStatic(true).setDepth(6).setAlpha(0);
    // Skala tubuh fisika tidak boleh dianimasikan (bisa merusak massa bola). Yang terlihat adalah gambar terpisah
    // yang mengikuti bola, jadi gambar itu boleh gepeng, memanjang, dan "bernapas".
    const vis = this.add.container(b.x, b.y).setDepth(6);
    vis.img = this.add.image(0, 0, key).setScale(rb / r0);
    vis.add(vis.img);
    vis.setScale(0.01);
    this.tweens.add({ targets: vis, scale: 1, duration: 320, ease: "Back.easeOut", onComplete: () => {
      if (this.ball === b && this.ballState === "ready") vis.idle = breathe(this, vis, 0.07, 500);
    } });
    b.vis = vis;
    this.ball = b; this.ballState = "ready"; this.launchedAt = 0; this.still = 0;
    this.time.delayedCall(10, () => sfx.pop());
  }

  grab(p){
    if (this.done || this.ballState !== "ready") return;
    const { W } = unit(this);
    // Boleh mulai menarik dari mana saja di separuh kiri layar (jari balita belum tepat).
    if (p.x > W * 0.55) return;
    this.ballState = "drag";
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const v = this.ball.vis;
    if (v.idle){ v.idle.remove(); v.idle = null; }
    this.tweens.killTweensOf(v); v.setScale(1);
    this.mars.lookAt(this.anchor.x);
    this.drag(p);
  }

  drag(p){
    if (this.ballState !== "drag") return;
    let dx = p.x - this.anchor.x, dy = p.y - this.anchor.y;
    const len = Math.hypot(dx, dy);
    if (len > this.maxPull){ dx *= this.maxPull / len; dy *= this.maxPull / len; }
    this.ball.setPosition(this.anchor.x + dx, this.anchor.y + dy);
    const power = Math.min(1, Math.hypot(dx, dy) / this.maxPull);
    // Bola ikut memanjang ke arah tarikan, seperti karet yang tegang.
    const v = this.ball.vis;
    v.rotation = Math.atan2(dy, dx); v.setScale(1 + power * 0.18, 1 - power * 0.12);
    if (!this.lastStretch || this.time.now - this.lastStretch > 90){ this.lastStretch = this.time.now; sfx.stretch(power); }
    this.drawPreview(dx, dy);
  }

  launchVel(dx, dy){
    const len = Math.hypot(dx, dy) || 1, power = Math.min(1, len / this.maxPull);
    const v = this.vmax * power;
    return { vx: -dx / len * v, vy: -dy / len * v, power };
  }

  drawPreview(dx, dy){
    this.dots.clear();
    const U = unit(this).U, { vx, vy, power } = this.launchVel(dx, dy);
    if (power < 0.15 || dx > -U) return;
    let x = this.anchor.x, y = this.anchor.y, v = vy;
    for (let i = 1; i <= this.P.preview; i++){
      v += this.gStep; x += vx; y += v;
      if (i % 3 === 0){ this.dots.fillStyle(0xffffff, 1 - i / (this.P.preview + 10)); this.dots.fillCircle(x, y, U * 1.1); }
    }
  }

  release(){
    if (this.ballState !== "drag") return;
    this.dots.clear();
    const U = unit(this).U;
    const dx = this.ball.x - this.anchor.x, dy = this.ball.y - this.anchor.y;
    const { vx, vy, power } = this.launchVel(dx, dy);
    // Tarikan terlalu kecil atau ke arah yang salah: bola kembali ke ketapel, tidak dihitung.
    if (power < 0.15 || dx > -U){
      this.ballState = "ready";
      this.ball.vis.setScale(1);
      this.tweens.add({ targets: this.ball, x: this.anchor.x, y: this.anchor.y, duration: 160, ease: "Back.easeOut" });
      return;
    }
    if (this.frozen){ this.frozen = false; this.crates.forEach(k => k.img.setStatic(false)); }
    this.ball.setPosition(this.anchor.x, this.anchor.y);
    this.ball.setStatic(false);
    this.ball.setVelocity(vx, vy);
    this.ball.setAngularVelocity(0.2);
    this.ballState = "flying"; this.launchedAt = this.time.now;
    this.shots++;
    sfx.whoosh(); sfx.boing();
    // Lepas: bola memanjang searah lemparan lalu kembali bulat; karet bergetar; debu kecil di ketapel.
    const v = this.ball.vis;
    v.rotation = Math.atan2(vy, vx); v.setScale(1.3, 0.78);
    this.tweens.add({ targets: v, scaleX: 1, scaleY: 1, duration: 280, ease: "Back.easeOut" });
    this.releasedAt = this.time.now;
    ring(this, this.anchor.x, this.anchor.y, U, 0xffffff, 2.5);
    dust(this, this.anchor.x, this.groundY + U, U * 18, 4);
    this.mars.react("wow");
    if (!this.assisted && this.shots >= this.P.help && this.knocked < this.total){
      this.time.delayedCall(2500, () => { if (!this.done && this.knocked < this.total) this.assist(); });
    }
  }

  onCollide(ev){
    const now = this.time.now;
    for (const pair of ev.pairs){
      const labels = [pair.bodyA.label, pair.bodyB.label];
      if (labels.includes("ball") && now - this.lastHit > 120){
        this.lastHit = now;
        if (labels.includes("crate")) sfx.thud(1); else sfx.boing();
        // Bola gepeng sesaat ketika membentur sesuatu, dan ada cincin benturan.
        const v = this.ball && this.ball.vis;
        if (v && v.active){
          this.tweens.killTweensOf(v); v.setScale(1);
          this.tweens.add({ targets: v, scaleX: 1.22, scaleY: 0.8, duration: 70, yoyo: true, ease: "Quad.easeOut" });
          ring(this, v.x, v.y, unit(this).U, 0xffffff, 2);
          if (labels.includes("crate")) this.cameras.main.shake(70, 0.003);
        }
      } else if (labels.includes("crate") && labels.includes("ground") && now - this.lastThud > 150 && !this.frozen){
        this.lastThud = now; sfx.thud(0.5);
        const go = (pair.bodyA.label === "crate" ? pair.bodyA : pair.bodyB).gameObject;
        if (go && go.active) dust(this, go.x, this.groundY, this.c * 1.4, 4);
      }
    }
  }

  update(){
    const { W, H, U } = unit(this), c = this.c;
    // Karet ketapel.
    this.bands.clear();
    const bx = this.ballState === "flying" || !this.ball ? null : this.ball;
    this.bands.lineStyle(U * 1.4, 0x7A3D12, 1);
    if (bx){
      this.bands.lineBetween(this.forkL.x, this.forkL.y, bx.x, bx.y);
      this.bands.lineBetween(this.forkR.x, this.forkR.y, bx.x, bx.y);
    } else {
      // Karet bergetar sebentar setelah dilepas.
      const t = (this.time.now - this.releasedAt) / 1000, mx = (this.forkL.x + this.forkR.x) / 2, my = (this.forkL.y + this.forkR.y) / 2;
      const off = t < 0.6 ? Math.sin(t * 45) * Math.exp(-t * 7) * U * 7 : 0;
      this.bands.lineBetween(this.forkL.x, this.forkL.y, mx + off, my + off * 0.3);
      this.bands.lineBetween(mx + off, my + off * 0.3, this.forkR.x, this.forkR.y);
    }
    // Gambar bola mengikuti tubuh fisikanya; jejak cahaya saat terbang.
    const ball = this.ball;
    if (ball && ball.vis && ball.vis.active){
      const v = ball.vis;
      v.setPosition(ball.x, ball.y);
      v.img.rotation = ball.rotation - v.rotation;
      if (this.ballState === "flying") this.mars.lookAt(ball.x);
      if (this.ballState === "flying" && ball.body.speed > 2 && (this.trailTick++ % 2 === 0)){
        const tr = this.add.circle(ball.x, ball.y, this.c * 0.32, 0xFFD08A, 0.55).setDepth(5);
        this.tweens.add({ targets: tr, scale: 0.2, alpha: 0, duration: 300, onComplete: () => tr.destroy() });
      }
    }
    // Mata kotak mengikuti kotak, melirik ke arah bola, kaget saat bola terbang mendekat.
    const coming = this.ballState === "flying" && ball && ball.x > W * 0.35 && ball.x < W;
    if (coming && this.eekShot !== this.shots){ this.eekShot = this.shots; sfx.eek(); }
    for (const k of this.crates){
      if (!k.eyes.active) continue;
      if (!k.img.active){ k.eyes.destroy(); continue; }
      const want = k.down ? "crateEyesDizzy" : coming ? "crateEyesWow" : k.mood === "crateEyesWow" || k.mood === "crateEyesDizzy" ? "crateEyes" : k.mood;
      if (want !== k.mood){ k.mood = want; k.eyes.setTexture(want); }
      const r = k.img.rotation, look = ball ? Phaser.Math.Clamp((ball.x - k.img.x) / W, -1, 1) * c * 0.05 : 0;
      const ox = look, oy = -c * 0.3;
      k.eyes.setPosition(k.img.x + ox * Math.cos(r) - oy * Math.sin(r), k.img.y + ox * Math.sin(r) + oy * Math.cos(r));
      k.eyes.rotation = r; k.eyes.setAlpha(k.img.alpha);
    }

    // Bola yang sudah dilempar: tunggu berhenti atau keluar layar, lalu bola baru.
    if (this.ballState === "flying" && this.ball){
      const b = this.ball, sp = b.body.speed;
      this.still = sp < 0.25 ? this.still + 1 : 0;
      const out = b.x > W + U * 10 || b.x < -U * 20 || b.y > H + U * 10;
      if (out || this.still > 40 || this.time.now - this.launchedAt > 7000){
        this.ballState = "gone";
        const old = b; this.ball = null;
        this.tweens.add({ targets: old.vis, alpha: 0, scale: 0.5, duration: 250, onComplete: () => { old.vis.destroy(); old.destroy(); } });
        this.time.delayedCall(450, () => this.newBall());
        if (this.knocked < this.total) this.mars.setFace("idle");
      }
    }

    // Hitung kotak yang jatuh.
    for (const k of this.crates){
      if (k.down || !k.img.active) continue;
      const rot = Math.abs(Phaser.Math.Angle.Wrap(k.img.rotation));
      if (Math.abs(k.img.x - k.x0) > c * 0.9 || k.img.y - k.y0 > c * 0.5 || rot > 0.6 || k.img.y > H){
        k.down = true; this.knocked++;
        sfx.count(this.knocked);
        sayNumber(this.knocked, this.english);
        burst(this, k.img.x, k.img.y, U, COLOR.kuning, 8);
        popNumber(this, k.img.x, k.img.y - c, this.knocked, U);
        k.img.setTint(0xFFF2B0);
        this.time.delayedCall(200, () => { if (k.img.active) k.img.clearTint(); });
        // Kotak yang sudah dihitung menghilang dengan "pop", supaya anak melihat jelas berapa yang tersisa.
        this.time.delayedCall(900, () => {
          if (!k.img.active) return;
          this.tweens.add({ targets: k.img, alpha: 0, duration: 200, onComplete: () => {
            if (!k.img.active) return;
            burst(this, k.img.x, k.img.y, U, COLOR.oranye, 6); sfx.pop(); k.img.destroy();
          }});
        });
        if (!this.mars.react("happy")) this.mars.setFace("happy");
        if (this.knocked >= this.total) this.time.delayedCall(1200, () => this.finish());
      }
    }
    // Kotak yang jatuh keluar layar dibuang supaya HP tetap ringan.
    for (const k of this.crates) if (k.img.active && k.img.y > H + U * 30) k.img.destroy();
  }

  assist(){
    if (this.assisted || this.done) return;
    this.assisted = true;
    const U = unit(this).U;
    speak("Mars bantu, ya! Hiyaaa!");
    sfx.meow();
    const left = this.crates.filter(k => !k.down && k.img.active);
    const tx = left.length ? Math.min(...left.map(k => k.img.x)) - this.c : this.mars.x;
    const startX = this.mars.x, startY = this.mars.y, m = this.mars;
    m.jumping = true; m.rest("happy");
    this.tweens.add({ targets: m.extra, lean: 15, duration: 300, yoyo: true, hold: 200 });
    this.tweens.add({ targets: m, x: tx, y: startY - U * 20, duration: 500, ease: "Quad.easeOut", onComplete: () => {
      sfx.plak();
      this.cameras.main.shake(120, 0.006);
      ring(this, m.x + U * 6, m.y - U * 10, U, COLOR.kuning, 4);
      left.forEach((k, i) => { k.img.setStatic(false); k.img.setVelocity(4 + i * 0.6, -6 - i); k.img.setAngularVelocity(0.15); });
      this.tweens.add({ targets: m, x: startX, y: startY, duration: 600, ease: "Quad.easeIn", delay: 300, onComplete: () => {
        m.jumping = false; dust(this, m.x, startY, m.rigH); sfx.land();
      } });
      // Pengaman: kalau ada kotak yang tersangkut, ronde tetap selesai.
      this.time.delayedCall(3500, () => this.finish());
    }});
  }

  showHint(){
    const U = unit(this).U;
    this.hand = hintHand(this, U);
    this.hand.setPosition(this.anchor.x, this.anchor.y);
    this.tweens.add({ targets: this.hand, x: this.anchor.x - U * 16, y: this.anchor.y + U * 6, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", hold: 300 });
  }

  finish(){
    if (this.done) return; this.done = true;
    const s = this.shots;
    const stars = this.assisted ? 1 : s <= this.par ? 3 : s <= this.par + 2 ? 2 : 1;
    const result = this.assisted ? "fail" : s <= this.par + 1 ? "win" : "ok";
    const r = finishRound(this.game, "bola", stars, result);
    if (r.newDecor) this.game.registry.set("newDecor", true);
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(unit(this).U * 8, { face: "happy", back: false }));
    this.time.delayedCall(1100, () => goTo(this, "celebrate", {
      mission: "bola", stars, changed: r.changed, level: r.level, unlocked: r.unlocked, passed: r.passed, newSticker: r.newSticker, count: this.total, gaveUp: false, assisted: this.assisted
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "levels", { mission: "bola" });
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Bola: { get: () => Bola, enumerable: true } });
},
"src/missions/balon.js": function(__exp, __req){
// Misi Balon Lepas: balon pesta terbang ke langit. Ketuk balon yang diminta supaya kembali ke tangan Super L.
// Mengajarkan warna (tingkat 1-3) dan urutan angka (tingkat 4-5). Balon yang salah hanya menggeleng lucu.
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring, popNumber, grass, drifting, breathe } = __req("src/core/anim.js");
const { COLORS } = __req("src/core/art2.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// speed: U per detik. colors: banyaknya warna yang muncul. mode: "any" (balon apa saja), "color", atau "number".
const TIERS = [
  { mode: "any",    need: 5,  colors: 3, speed: 9,  max: 2, size: 24, spawn: 1700 },
  { mode: "color",  need: 5,  colors: 2, speed: 11, max: 3, size: 22, spawn: 1500 },
  { mode: "color",  need: 6,  colors: 3, speed: 13, max: 4, size: 20, spawn: 1300, switchAt: 3 },
  { mode: "number", need: 5,  colors: 4, speed: 10, max: 4, size: 20, spawn: 1300 },
  { mode: "number", need: 10, colors: 5, speed: 12, max: 4, size: 18, spawn: 1100 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: Math.min(10, P.need + (P.mode === "number" ? 2 : 1)), speed: P.speed * 1.12, spawn: P.spawn * 0.9 });
const BASE = ["oranye", "biru", "hijau", "merah", "kuning"];
const colorOf = k => COLORS.find(c => c.key === k);

class Balon extends Phaser.Scene {
  constructor(){ super("balon"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "balon", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.balon === 0;
    this.caught = 0; this.missed = 0; this.mistakes = 0; this.spawned = 0;
    this.balloons = []; this.bunch = []; this.done = false; this.hand = null;
    this.talk = talker(this, 4000);
    // Warna yang dipakai ronde ini. Warna sasaran selalu termasuk.
    const pal = Phaser.Utils.Array.Shuffle(BASE.slice());
    this.palette = pal.slice(0, this.P.colors);
    this.target = this.palette[0];
    this.next = 1;
    wipeIn(this);

    // Taman pesta: langit, awan, bukit, bendera segitiga.
    sky(this, 0x9FE0FF, 0xFFF4E0);
    const clouds = [[0.15, 18, 12, 1.4], [0.6, 12, 15, 2.2], [0.9, 26, 10, 1]].map(([fx, fy, s, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * s).setAlpha(0.85); c.speed = sp; return c;
    });
    drifting(this, clouds, U);
    this.groundY = H - (landscape ? U * 16 : U * 22);
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.25, this.groundY + U * 4, W * 0.9, U * 20); g.fillEllipse(W * 0.8, this.groundY + U * 2, W * 0.8, U * 18);
    g.fillRect(0, this.groundY + U * 4, W, H);
    for (let x = U * 5; x < W; x += Math.max(U * 24, W / 7)) grass(this, x + Math.random() * U * 5, this.groundY + U * 6, U).setDepth(21);
    // Untaian bendera pesta di atas.
    const fl = this.add.graphics().setDepth(1);
    fl.lineStyle(U * 0.5, COLOR.garis, 0.6); fl.beginPath(); fl.moveTo(0, U * 20);
    for (let x = 0; x <= W; x += U * 4) fl.lineTo(x, U * 20 + Math.sin(x / W * Math.PI) * U * 6);
    fl.strokePath();
    const fcols = [COLOR.oranye, COLOR.kuning, COLOR.biru, COLOR.merahMuda, COLOR.hijau];
    for (let x = U * 6, i = 0; x < W; x += U * 12, i++){
      const y = U * 20 + Math.sin(x / W * Math.PI) * U * 6;
      const f = this.add.triangle(x, y, -U * 3, 0, U * 3, 0, 0, U * 6, fcols[i % 5]).setOrigin(0, 0).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(1);
      this.tweens.add({ targets: f, angle: { from: -6, to: 6 }, duration: 900 + Math.random() * 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Super L di tengah memegang untaian balon yang sudah tertangkap. Mars di sampingnya bersorak.
    const kh = landscape ? H * 0.26 : H * 0.17;
    const kx = W * 0.5;
    this.kid = rig(this, "kid", kx, this.groundY + U * 5, kh).setDepth(25);
    this.handPt = { x: kx + kh * 0.28, y: this.groundY + U * 5 - kh * 0.5 };
    this.bunchPt = { x: this.handPt.x + U * 2, y: this.handPt.y - kh * 0.75 };
    this.mars = rig(this, "mars", kx + (landscape ? -W * 0.2 : -W * 0.3), this.groundY + U * 6, kh * 1.05).setDepth(25);
    this.strings = this.add.graphics().setDepth(24);

    this.area = { x0: U * 12, x1: W - U * 12, top: -U * 20, bottom: this.groundY + U * 10 };

    // Petunjuk sasaran di kanan atas: balon berwarna sasaran, atau balon dengan angka berikutnya.
    this.goal = this.add.container(W - U * 12, U * 30).setDepth(60);
    const goalBg = this.add.circle(0, 0, U * 9, 0xffffff, 0.9).setStrokeStyle(U * 0.6, COLOR.garis);
    this.goalImg = fit(this.add.image(0, -U * 0.5, "balloon_" + this.target), U * 13);
    this.goalNum = text(this, 0, -U * 1.8, "1", U * 6.5, "#ffffff");
    this.goal.add([goalBg, this.goalImg, this.goalNum]);
    breathe(this, this.goal, 0.08, 600);
    this.updateGoal();
    if (this.P.mode === "any") this.goal.setVisible(false);
    this.goal.setSize(U * 18, U * 18).setInteractive(new Phaser.Geom.Circle(U * 9, U * 9, U * 9), Phaser.Geom.Circle.Contains);
    this.goal.on("pointerdown", () => this.sayGoal(true));

    const dotKey = this.P.mode === "number" ? "balloonN_oranye" : this.P.mode === "color" ? null : "balloon_oranye";
    this.dots = progressDots(this, this.P.need, i => dotKey || "balloon_" + this.target, { y: U * 9 });
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    const intro = this.P.mode === "any" ? "Balon pestanya lepas! Ketuk balonnya, ya!"
      : this.P.mode === "color" ? `Balonnya terbang! Tangkap balon ${colorOf(this.target).id}!`
      : `Balon angka terbang! Tangkap nomor satu dulu!`;
    this.time.delayedCall(400, () => {
      speak(intro);
      if (this.english && this.P.mode === "color") speak(colorOf(this.target).en + "!", { lang: "en", interrupt: false });
    });
    this.time.delayedCall(1200, () => this.spawn());
    this.spawnEv = this.time.addEvent({ delay: this.P.spawn, loop: true, callback: () => this.spawn() });
    this.idle = idleHint(this, () => this.hint());

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  isTarget(b){
    if (this.P.mode === "any") return true;
    if (this.P.mode === "color") return b.color === this.target;
    return b.num === this.next;
  }

  updateGoal(){
    if (this.P.mode === "number"){
      this.goalImg.setTexture("balloonN_" + this.palette[(this.next - 1) % this.palette.length]);
      this.goalNum.setText(String(this.next)).setVisible(true);
    } else {
      this.goalImg.setTexture("balloon_" + this.target);
      this.goalNum.setVisible(false);
    }
  }

  sayGoal(force){
    if (this.P.mode === "any") return this.talk("Ketuk balon yang terbang!", { force });
    if (this.P.mode === "color"){
      const c = colorOf(this.target);
      if (this.talk(`Cari balon ${c.id}!`, { force }) && this.english) speak(c.en + "!", { lang: "en", interrupt: false });
      return;
    }
    if (this.talk(`Cari nomor ${angka(this.next)}!`, { force }) && this.english) speak(["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][this.next] + "!", { lang: "en", interrupt: false });
  }

  hint(){
    if (this.done) return;
    this.sayGoal(true);
    const t = this.balloons.find(b => b.state === "fly" && this.isTarget(b));
    if (!t || this.hand) return;
    this.hand = hintHand(this, unit(this).U); this.hand.follow = t;
    this.time.delayedCall(2500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  flying(){ return this.balloons.filter(b => b.state === "fly"); }

  spawn(){
    if (this.done) return;
    const fly = this.flying();
    if (fly.length >= this.P.max) return;
    const { W, U } = unit(this);
    let color, num = 0;
    const hasTarget = fly.some(b => this.isTarget(b));
    if (this.P.mode === "number"){
      // Angka berikutnya selalu ada di layar; balon lain membawa angka sesudahnya.
      const onScreen = new Set(fly.map(b => b.num));
      const want = !onScreen.has(this.next) ? this.next
        : [this.next + 1, this.next + 2, this.next + 3].filter(n => n <= this.P.need && !onScreen.has(n))[0];
      if (!want) return;
      num = want; color = this.palette[(num - 1) % this.palette.length];
    } else if (this.P.mode === "color"){
      color = !hasTarget || Math.random() < 0.5 ? this.target : pick(this.palette.filter(c => c !== this.target));
    } else color = pick(this.palette);

    const size = this.P.size * U;
    const slow = this.firstTime && this.spawned === 0;
    // Muncul dari balik bukit, di posisi acak yang tidak bertumpuk dengan balon lain.
    let x = 0;
    for (let tries = 0; tries < 8; tries++){
      x = this.area.x0 + Math.random() * (this.area.x1 - this.area.x0);
      if (fly.every(b => Math.abs(b.c.x - x) > size * 0.9)) break;
    }
    const c = this.add.container(x, this.area.bottom).setDepth(10);
    const str = this.add.graphics();
    const img = fit(this.add.image(0, 0, (num ? "balloonN_" : "balloon_") + color), size);
    c.add([str, img]);
    if (num) c.add(text(this, 0, -size * 0.06, String(num), size * 0.42, "#ffffff"));
    img.bs = img.scale;
    this.tweens.add({ targets: img, scaleX: img.bs * 1.04, scaleY: img.bs * 0.97, duration: 700 + Math.random() * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    const b = { c, img, str, color, num, state: "fly", size, phase: Math.random() * 6,
      speed: this.P.speed * U * (slow ? 0.6 : 1) * (0.85 + Math.random() * 0.3), x0: x };
    this.balloons.push(b);
    this.spawned++;
    if (slow && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = b; }
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U;
    if (this.hand && this.hand.follow){
      const t = this.hand.follow;
      if (t.state === "fly") this.hand.setPosition(t.c.x + U * 3, t.c.y + U * 2); else { this.hand.destroy(); this.hand = null; }
    }
    let near = null, nd = Infinity;
    for (const b of this.balloons){
      if (b.state !== "fly") continue;
      b.phase += dt * 1.6;
      b.c.y -= b.speed * dt;
      b.c.x = b.x0 + Math.sin(b.phase) * U * 4;
      b.c.angle = Math.cos(b.phase) * 6;
      // Tali balon melambai.
      b.str.clear(); b.str.lineStyle(U * 0.45, COLOR.garis, 0.8); b.str.beginPath();
      const top = b.size * 0.48;
      b.str.moveTo(0, top);
      for (let k = 1; k <= 6; k++) b.str.lineTo(Math.sin(b.phase * 2 + k) * U * 1.2, top + k * U * 2.2);
      b.str.strokePath();
      if (b.c.y < this.area.top) this.escape(b);
      if (this.isTarget(b) && b.c.y < nd){ nd = b.c.y; near = b; }
    }
    this.balloons = this.balloons.filter(b => b.state !== "gone");
    if (near){ this.mars.lookAt(near.c.x); this.kid.lookAt(near.c.x); }
    // Tali untaian balon dari tangan Super L.
    this.strings.clear(); this.strings.lineStyle(U * 0.45, COLOR.garis, 0.8);
    for (const k of this.bunch) if (k.active) this.strings.lineBetween(this.handPt.x, this.handPt.y, k.x, k.y + k.displayHeight * 0.45);
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const b of this.balloons){
      if (b.state !== "fly") continue;
      const dd = Math.hypot(b.c.x - x, b.c.y - y);
      // Sasaran sedikit diutamakan supaya jari balita yang kurang tepat tetap "kena".
      const score = dd - (this.isTarget(b) ? U * 4 : 0);
      if (dd < Math.max(U * 12, b.size * 0.7) && score < bd){ bd = score; best = b; }
    }
    if (!best){ sfx.soft(); ring(this, x, y, U); return; }
    if (this.isTarget(best)) this.catch(best); else this.wrong(best);
  }

  catch(b){
    const U = unit(this).U;
    b.state = "caught";
    sfx.pop(); this.time.delayedCall(90, () => sfx.chirp());
    ring(this, b.c.x, b.c.y, U, COLOR.kuning, 5);
    burst(this, b.c.x, b.c.y, U, COLOR.kuning, 10);
    this.caught++;
    popNumber(this, b.c.x, b.c.y - b.size * 0.5, this.P.mode === "number" ? b.num : this.caught, U);
    // Balon tertarik turun ke tangan Super L dan ikut diuntai.
    const i = this.bunch.length;
    const ang = (i % 5 - 2) * 0.32, row = Math.floor(i / 5);
    const tx = this.bunchPt.x + Math.sin(ang) * U * (10 + row * 6), ty = this.bunchPt.y - Math.cos(ang) * U * (4 + row * 6) - row * U * 4;
    b.str.clear();
    this.tweens.killTweensOf(b.img);
    this.tweens.add({ targets: b.c, x: tx, y: ty, angle: 0, duration: 520, ease: "Back.easeOut", onComplete: () => {
      const keep = fit(this.add.image(b.c.x, b.c.y, b.img.texture.key), b.size * 0.55).setDepth(23 - row);
      this.bunch.push(keep);
      this.tweens.add({ targets: keep, angle: { from: -5, to: 5 }, duration: 1300 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      b.c.destroy(); b.state = "gone";
    }});
    this.tweens.add({ targets: b.c, scale: 0.55, duration: 520 });
    this.dots.fill(this.caught - 1, this.P.mode === "number" ? "balloonN_" + b.color : "balloon_" + b.color);
    this.kid.jump(U * 5, { face: "happy", quiet: true });
    this.mars.react("happy");
    if (this.P.mode === "number"){
      sayNumber(b.num, this.english);
      this.next++;
      if (this.next <= this.P.need) this.updateGoal();
    } else if (this.P.mode === "color"){
      const c = colorOf(b.color);
      speak(pick(["Dapat! ", "Hore! ", ""]) + c.id + "!", { rate: 1 });
      if (this.english) speak(c.en + "!", { lang: "en", interrupt: false });
      // Tingkat 3: setelah beberapa balon, warna sasaran berganti.
      if (this.P.switchAt && this.caught === this.P.switchAt){
        this.target = pick(this.palette.filter(k => k !== this.target));
        this.updateGoal();
        this.tweens.add({ targets: this.goal, angle: 360, duration: 500 });
        this.time.delayedCall(900, () => { speak(`Sekarang balon ${colorOf(this.target).id}!`); if (this.english) speak(colorOf(this.target).en + "!", { lang: "en", interrupt: false }); });
        this.dots.slots.slice(this.caught).forEach(s => s.m.setTexture("balloon_" + this.target));
      }
    } else sayNumber(this.caught, this.english);
    if (this.caught >= this.P.need) this.finish(false);
  }

  wrong(b){
    const U = unit(this).U;
    this.mistakes++;
    sfx.boing();
    // Balon yang bukan sasaran menggeleng dan sedikit melonjak, tanpa hukuman.
    this.tweens.add({ targets: b.img, angle: { from: -18, to: 18 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => b.img.setAngle(0) });
    b.c.y -= U * 3;
    this.mars.react("no");
    if (this.P.mode === "color") this.talk(`Itu ${colorOf(b.color).id}. Cari yang ${colorOf(this.target).id}!`);
    else this.talk(`Itu nomor ${angka(b.num)}. Cari nomor ${angka(this.next)}!`);
  }

  escape(b){
    b.state = "gone";
    const U = unit(this).U;
    this.tweens.add({ targets: b.c, scale: 0.2, alpha: 0, duration: 300, onComplete: () => b.c.destroy() });
    if (!this.isTarget(b) && this.P.mode !== "any") return;
    this.missed++;
    sfx.whoosh();
    if (this.missed === 1) this.talk("Yah, terbang tinggi. Tidak apa-apa, masih banyak!");
    if (this.missed >= this.P.need + 4) this.finish(true);
    if (U && this.missed % 2 === 0) this.mars.react("wow");
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.spawnEv.remove(); this.idle.stop();
    for (const b of this.balloons) if (b.state === "fly"){
      b.state = "out";
      this.tweens.add({ targets: b.c, y: -U * 30, alpha: 0, duration: 900, onComplete: () => b.c.destroy() });
    }
    const e = this.missed + Math.floor(this.mistakes / 2);
    const stars = gaveUp ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = gaveUp || this.missed >= 5 || this.mistakes >= 5 ? "fail" : (this.missed <= 2 && this.mistakes <= 1 ? "win" : "ok");
    // Untaian balon bergoyang gembira, Super L dan Mars melompat.
    this.tweens.add({ targets: this.bunch, y: "-=" + U * 3, duration: 300, yoyo: true, repeat: 2 });
    this.kid.rest("happy"); this.mars.rest("happy");
    this.time.delayedCall(500, () => { this.kid.jump(U * 8, { face: "happy", back: false }); this.mars.jump(U * 10, { face: "happy", back: false }); });
    if (gaveUp) speak("Balonnya terbang tinggi sekali! Kamu sudah berani mencoba.");
    endRound(this, "balon", stars, result, { count: this.caught, gaveUp, mode: this.P.mode }, 1700);
  }

  leave(){ this.done = true; this.goHome(); }
  goHome(){ goTo(this, "levels", { mission: "balon" }); }

  // Untuk mode uji otomatis.
  ujiStatus(){ return `balon t${this.tier} ${this.P.mode} dapat=${this.caught}/${this.P.need} lolos=${this.missed} salah=${this.mistakes} sasaran=${this.P.mode === "number" ? this.next : this.target}`; }
  ujiBot(){
    if (this.done) return;
    const r = Math.random();
    const fly = this.flying();
    if (r < 0.12 && fly.length) { const w = pick(fly); return this.tap(w.c.x, w.c.y); }
    const t = fly.filter(b => this.isTarget(b)).sort((a, b) => a.c.y - b.c.y)[0];
    if (t && t.c.y < this.groundY - unit(this).U * 10) this.tap(t.c.x + (Math.random() - 0.5) * 16, t.c.y + (Math.random() - 0.5) * 16);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Balon: { get: () => Balon, enumerable: true } });
},
"src/missions/bebek.js": function(__exp, __req){
// Misi Mandikan Bebek: bebek-bebek kena lumpur. Ketuk bebek yang kotor, Mars menyemprotnya dengan air sampai bersih.
// Melatih membidik sasaran yang bergerak. Bebek yang sudah bersih jangan disemprot (mulai tingkat 3).
const { unit, sky, fit, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, heroShort } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring, popNumber } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// speed: U per detik. spots: berapa kali semprot untuk satu bebek. clean: bebek bersih yang tidak boleh disemprot.
const TIERS = [
  { dirty: 2, clean: 0, spots: 1, speed: 0,  size: 30 },
  { dirty: 3, clean: 0, spots: 2, speed: 6,  size: 27 },
  { dirty: 3, clean: 1, spots: 2, speed: 10, size: 25 },
  { dirty: 4, clean: 1, spots: 2, speed: 14, size: 23, turn: true },
  { dirty: 4, clean: 2, spots: 3, speed: 18, size: 22, turn: true, dive: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, dirty: P.dirty + 1, speed: P.speed + 3 });
// Titik lumpur pada gambar bebek (piksel gambar, dihitung dari titik air di bawah badan).
const SPOTS = [[-38, -16], [10, -24], [-14, -36], [32, -62], [-48, -36]];
const HELP_SECONDS = 90;

class Bebek extends Phaser.Scene {
  constructor(){ super("bebek"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "bebek", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.bebek === 0;
    this.cleaned = 0; this.misses = 0; this.mistakes = 0; this.done = false; this.hand = null; this.assisted = false;
    this.ducks = []; this.t0 = this.time.now;
    this.talk = talker(this, 4500);
    wipeIn(this);

    // Kamar mandi: dinding ubin, lantai, bak mandi besar.
    sky(this, 0xD6F4F7, 0xBCE8EE);
    const g = this.add.graphics();
    g.lineStyle(U * 0.4, 0xffffff, 0.8);
    for (let x = 0; x < W; x += U * 12) g.lineBetween(x, 0, x, H);
    for (let y = 0; y < H; y += U * 12) g.lineBetween(0, y, W, y);
    const floorY = landscape ? H * 0.88 : H * 0.86;
    g.fillStyle(0xF6D7A7, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xE8C08A, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, floorY, U * 0.6, H);
    // Jendela kecil dengan langit.
    const wx = landscape ? W * 0.12 : W * 0.82, wy = landscape ? H * 0.2 : H * 0.22;
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - U * 9, wy - U * 9, U * 18, U * 18, U * 3);
    g.lineStyle(U * 1, 0xffffff, 1); g.strokeRoundedRect(wx - U * 9, wy - U * 9, U * 18, U * 18, U * 3);
    g.lineBetween(wx, wy - U * 9, wx, wy + U * 9); g.lineBetween(wx - U * 9, wy, wx + U * 9, wy);

    const tx0 = landscape ? W * 0.26 : U * 4, tx1 = landscape ? W - U * 6 : W - U * 4;
    const tTop = landscape ? H * 0.36 : H * 0.34, tBot = landscape ? floorY - U * 2 : H * 0.7;
    this.tub = { x0: tx0, x1: tx1, top: tTop, bot: tBot };
    const back = this.add.graphics();
    back.fillStyle(0xffffff, 1); back.fillRoundedRect(tx0, tTop, tx1 - tx0, tBot - tTop, U * 8);
    back.lineStyle(U * 0.8, COLOR.garis, 1); back.strokeRoundedRect(tx0, tTop, tx1 - tx0, tBot - tTop, U * 8);
    // Kaki bak.
    if (!landscape || tBot < floorY - U * 4){
      g.fillStyle(0xFFD23F, 1);
      [tx0 + U * 10, tx1 - U * 10].forEach(x => { g.fillRoundedRect(x - U * 3, tBot - U * 2, U * 6, U * 8, U * 2); });
    }

    // Dua jalur bebek: belakang (lebih tinggi) dan depan. Air digambar di depan setiap jalur.
    const perLane = Math.ceil((this.P.dirty + this.P.clean) / 2);
    const size = Math.min(this.P.size * U, (tx1 - tx0) / (perLane * 1.2 + 0.3));
    this.size = size;
    const surf0 = tTop + U * 5 + size * 0.7, surf1 = surf0 + Math.min(size * 0.85, (tBot - surf0) * 0.55);
    this.lanes = [{ y: surf0, depth: 10 }, { y: surf1, depth: 12 }];
    this.water = this.lanes.map((ln, i) => ({ g: this.add.graphics().setDepth(ln.depth + 1), y: ln.y, phase: i * 2 }));
    this.rim = this.add.graphics().setDepth(14);
    this.rim.fillStyle(0xffffff, 1); this.rim.fillRoundedRect(tx0 - U * 2, tTop - U * 2, tx1 - tx0 + U * 4, U * 6, U * 3);
    this.rim.lineStyle(U * 0.8, COLOR.garis, 1); this.rim.strokeRoundedRect(tx0 - U * 2, tTop - U * 2, tx1 - tx0 + U * 4, U * 6, U * 3);
    // Busa sabun di pinggir bak.
    for (let i = 0; i < 9; i++){
      const fx = tx0 + U * 4 + Math.random() * (tx1 - tx0 - U * 8);
      const f = this.add.circle(fx, tTop + U * 1, U * (1.8 + Math.random() * 2), 0xffffff, 1).setStrokeStyle(U * 0.4, 0xBFE3FA).setDepth(15);
      this.tweens.add({ targets: f, y: f.y - U * 1.5, scale: 1.15, duration: 900 + Math.random() * 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 800 });
    }

    // Mars memegang selang di sebelah kiri bak (layar lebar) atau di depan bak (layar tegak).
    const mh = landscape ? H * 0.34 : H * 0.17;
    const mx = landscape ? W * 0.13 : W * 0.2;
    this.mars = rig(this, heroType(this), mx, floorY + U * 2, mh).setDepth(16);
    this.nozzle = { x: mx + mh * 0.34, y: floorY + U * 2 - mh * 0.52 };
    const hose = this.add.graphics().setDepth(15);
    // Selang melengkung dari tangan Mars ke lantai, lalu keluar layar ke kiri (garis tepi supaya terbaca sebagai benda).
    const hc = new Phaser.Curves.Spline([this.nozzle.x, this.nozzle.y, this.nozzle.x + U * 3, this.nozzle.y + U * 10,
      mx + mh * 0.45, floorY + U * 5, mx - mh * 0.2, floorY + U * 8, -U * 6, floorY + U * 7]);
    const hp = hc.getPoints(40);
    hose.lineStyle(U * 3.4, COLOR.garis, 1); hose.strokePoints(hp);
    hose.lineStyle(U * 2.2, 0x2F7BEA, 1); hose.strokePoints(hp);
    this.noz = this.add.container(this.nozzle.x, this.nozzle.y).setDepth(17);
    const nz = this.add.graphics();
    nz.fillStyle(0xFFD23F, 1); nz.fillRoundedRect(-U * 1.6, -U * 1.6, U * 7, U * 3.2, U * 1.2);
    nz.lineStyle(U * 0.5, COLOR.garis, 1); nz.strokeRoundedRect(-U * 1.6, -U * 1.6, U * 7, U * 3.2, U * 1.2);
    this.noz.add(nz); this.noz.setAngle(-40);

    // Bebek: yang kotor dulu, lalu yang bersih. Dibagi ke dua jalur.
    const n = this.P.dirty + this.P.clean;
    const kinds = [...Array(this.P.dirty).fill(true), ...Array(this.P.clean).fill(false)];
    Phaser.Utils.Array.Shuffle(kinds);
    kinds.forEach((dirty, i) => this.addDuck(dirty, i % 2, i, n));

    this.dots = progressDots(this, this.P.dirty, "duck");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tap(p.x, p.y); });

    const intro = this.P.clean ? "Ada bebek kena lumpur! Semprot yang kotor. Bebek yang bersih jangan disemprot, ya."
      : pick([`Bebek-bebek kena lumpur! Ketuk bebeknya, ${heroShort(this)} semprot sampai bersih!`, "Waktunya mandi! Semprot bebek yang kotor!"]);
    this.time.delayedCall(400, () => speak(intro));
    if (this.firstTime) this.time.delayedCall(1500, () => { const t = this.ducks.find(k => k.dirty); if (t && !this.hand){ this.hand = hintHand(this, U); this.hand.follow = t; } });
    this.idle = idleHint(this, () => this.hint());
    this.quackEv = this.time.addEvent({ delay: 3800, loop: true, callback: () => { if (!this.done && Math.random() < 0.5) sfx.quack(); } });

    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  addDuck(dirty, lane, i, n){
    const U = unit(this).U, ln = this.lanes[lane], t = this.tub;
    const size = this.size * (lane === 0 ? 0.88 : 1);
    const span = t.x1 - t.x0 - size * 1.2;
    const perLane = Math.ceil(n / 2), k = Math.floor(i / 2);
    const x = t.x0 + size * 0.6 + span * (perLane === 1 ? 0.5 : (k + 0.5) / perLane) + (lane ? size * 0.25 : -size * 0.25);
    const c = this.add.container(x, ln.y).setDepth(ln.depth);
    const img = fit(this.add.image(0, 0, "duck").setOrigin(0.5, 0.75), size);
    const mud = this.add.graphics();
    c.add([img, mud]);
    const dk = { c, img, mud, dirty, startedClean: !dirty, lane, size, spots: [], pending: 0, state: "swim",
      vx: (Math.random() < 0.5 ? -1 : 1) * this.P.speed * U * (0.8 + Math.random() * 0.4), phase: Math.random() * 6, nextTurn: 0, nextDive: this.time.now + 4000 + Math.random() * 5000 };
    if (dirty){
      const pts = Phaser.Utils.Array.Shuffle(SPOTS.slice()).slice(0, this.P.spots);
      dk.spots = pts.map(([px, py]) => ({ x: px * img.scale, y: py * img.scale, r: size * (0.07 + Math.random() * 0.03), alive: true }));
      this.drawMud(dk);
    }
    if (dk.vx < 0) c.scaleX = -1;
    this.ducks.push(dk);
  }

  drawMud(dk){
    dk.mud.clear();
    for (const s of dk.spots){
      if (!s.alive) continue;
      dk.mud.fillStyle(0x8A5A2B, 1);
      dk.mud.fillCircle(s.x, s.y, s.r); dk.mud.fillCircle(s.x + s.r * 0.8, s.y + s.r * 0.3, s.r * 0.7); dk.mud.fillCircle(s.x - s.r * 0.7, s.y + s.r * 0.4, s.r * 0.6);
      dk.mud.fillStyle(0xA87240, 1); dk.mud.fillCircle(s.x - s.r * 0.3, s.y - s.r * 0.3, s.r * 0.35);
    }
  }

  center(dk){ return { x: dk.c.x, y: dk.c.y - dk.size * 0.3 }; }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000, U = unit(this).U, t = this.tub;
    if (this.hand && this.hand.follow){
      const f = this.hand.follow, p = this.center(f);
      if (f.dirty) this.hand.setPosition(p.x + U * 2, p.y + U * 3); else { this.hand.destroy(); this.hand = null; }
    }
    // Air bergelombang di depan setiap jalur.
    for (const w of this.water){
      w.phase += dt * 2.2;
      w.g.clear(); w.g.fillStyle(0x7FD3F0, 0.82); w.g.beginPath();
      w.g.moveTo(t.x0 + U * 0.6, t.bot - U * 4);
      for (let x = t.x0 + U * 0.6; x <= t.x1 - U * 0.6; x += U * 3) w.g.lineTo(x, w.y + Math.sin(x / (U * 9) + w.phase) * U * 0.9);
      w.g.lineTo(t.x1 - U * 0.6, t.bot - U * 4); w.g.closePath(); w.g.fillPath();
      w.g.fillStyle(0xffffff, 0.5);
      for (let x = t.x0 + U * 6; x < t.x1 - U * 4; x += U * 14) w.g.fillEllipse(x + Math.sin(w.phase + x) * U, w.y + Math.sin(x / (U * 9) + w.phase) * U * 0.9 + U * 1.2, U * 5, U * 1.2);
    }
    if (this.time.now - this.t0 > HELP_SECONDS * 1000 && !this.done) this.help();
    for (const dk of this.ducks){
      dk.phase += dt * 3;
      // Mengapung naik-turun dan sedikit bergoyang.
      dk.img.y = Math.sin(dk.phase) * U * 0.7;
      dk.img.angle = Math.sin(dk.phase * 0.7) * 4;
      if (dk.state !== "swim" || !this.P.speed) continue;
      let sp = dk.vx * (dk.dirty ? 1 : 1.15);
      dk.c.x += sp * dt;
      const lo = t.x0 + dk.size * 0.6, hi = t.x1 - dk.size * 0.6;
      if (dk.c.x < lo){ dk.c.x = lo; dk.vx = Math.abs(dk.vx); }
      if (dk.c.x > hi){ dk.c.x = hi; dk.vx = -Math.abs(dk.vx); }
      // Bebek di jalur yang sama tidak saling menembus: berbalik arah bila terlalu dekat.
      for (const o of this.ducks) if (o !== dk && o.lane === dk.lane && Math.abs(o.c.x - dk.c.x) < dk.size * 0.75 && Math.sign(o.c.x - dk.c.x) === Math.sign(dk.vx)) dk.vx = -dk.vx;
      if (this.P.turn && time > dk.nextTurn){ dk.nextTurn = time + 1500 + Math.random() * 2500; if (Math.random() < 0.4) dk.vx = -dk.vx; }
      dk.c.scaleX = dk.vx < 0 ? -1 : 1;
      if (this.P.dive && dk.dirty && time > dk.nextDive && !dk.pending) this.dive(dk);
    }
    const tgt = this.ducks.find(k => k.dirty && k.state === "swim");
    if (tgt) this.mars.lookAt(tgt.c.x);
  }

  // Tingkat 5: bebek kotor kadang menyelam sebentar (tidak bisa disemprot saat di bawah air).
  dive(dk){
    const U = unit(this).U;
    dk.state = "dive"; dk.nextDive = this.time.now + 6000 + Math.random() * 5000;
    // Turun secukupnya supaya tetap di dalam bak, dan memudar seperti di bawah air.
    const down = Math.max(U * 2, Math.min(dk.size * 0.7, this.tub.bot - U * 2 - this.lanes[dk.lane].y - dk.size * 0.25));
    this.tweens.add({ targets: dk.c, y: this.lanes[dk.lane].y + down, alpha: 0.35, duration: 280, ease: "Quad.easeIn" });
    this.bubbles(dk.c.x, this.lanes[dk.lane].y, 5);
    this.time.delayedCall(1300, () => {
      if (!dk.c.active) return;
      this.tweens.add({ targets: dk.c, y: this.lanes[dk.lane].y, alpha: 1, duration: 320, ease: "Back.easeOut", onComplete: () => { dk.state = "swim"; } });
      this.splash(dk.c.x, this.lanes[dk.lane].y, U, 6); sfx.splash();
    });
  }

  hint(){
    if (this.done) return;
    this.talk("Ketuk bebek yang kotor!", { force: true });
    const t = this.ducks.find(k => k.dirty && k.state === "swim");
    if (!t || this.hand) return;
    this.hand = hintHand(this, unit(this).U); this.hand.follow = t;
    this.time.delayedCall(2500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  tap(x, y){
    if (this.done) return;
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const dk of this.ducks){
      if (dk.state !== "swim") continue;
      const p = this.center(dk), dd = Math.hypot(p.x - x, p.y - y);
      const score = dd - (dk.dirty ? U * 5 : 0);
      if (dd < Math.max(U * 13, dk.size * 0.62) && score < bd){ bd = score; best = dk; }
    }
    this.aimAt(best ? this.center(best).x : x, best ? this.center(best).y : y);
    sfx.spray();
    this.mars.extra.lean = best && best.c.x < this.mars.x ? -6 : 6;
    this.mars.pointDir = best && best.c.x < this.mars.x ? -1 : 1; this.mars.poseFor("point", 420);
    this.time.delayedCall(260, () => { this.mars.extra.lean = 0; });
    if (!best){
      this.misses++;
      this.stream(() => ({ x, y }), () => { this.splash(x, y, U, 5); sfx.splash(); });
      return;
    }
    if (best.dirty){
      if (best.pending >= best.spots.filter(s => s.alive).length) return;
      best.pending++;
      this.stream(() => this.center(best), () => this.wash(best));
    } else this.stream(() => this.center(best), () => this.oops(best));
  }

  aimAt(x, y){
    const a = Phaser.Math.RadToDeg(Math.atan2(y - this.nozzle.y, x - this.nozzle.x));
    this.tweens.add({ targets: this.noz, angle: Phaser.Math.Clamp(a, -150, 20), duration: 80 });
  }

  // Semburan air: butir-butir air terbang melengkung dari selang ke sasaran (sasaran boleh bergerak).
  stream(getTo, onArrive){
    const U = unit(this).U, from = this.nozzle;
    const N = 9;
    for (let i = 0; i < N; i++){
      const drop = this.add.circle(from.x, from.y, U * (1.6 - i * 0.08), 0x7FD3F0, 1).setStrokeStyle(U * 0.3, 0xffffff).setDepth(30);
      const o = { t: 0 };
      this.tweens.add({ targets: o, t: 1, duration: 300, delay: i * 22, ease: "Sine.easeIn",
        onUpdate: () => {
          const to = getTo(), mx = (from.x + to.x) / 2, my = Math.min(from.y, to.y) - U * 18;
          const u = o.t, a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u;
          drop.setPosition(a * from.x + b * mx + c * to.x, a * from.y + b * my + c * to.y);
        },
        onComplete: () => { drop.destroy(); if (i === N - 1) onArrive(); } });
    }
  }

  splash(x, y, U, n = 8){
    ring(this, x, y, U, 0x7FD3F0, 3);
    for (let i = 0; i < n; i++){
      const a = -Math.PI * (0.15 + Math.random() * 0.7), d = U * (5 + Math.random() * 6);
      const s = this.add.circle(x, y, U * (0.8 + Math.random() * 0.6), 0x7FD3F0, 1).setDepth(31);
      this.tweens.add({ targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => s.destroy() });
    }
  }

  bubbles(x, y, n = 6){
    const U = unit(this).U;
    for (let i = 0; i < n; i++){
      const b = this.add.circle(x + (Math.random() - 0.5) * U * 12, y, U * (1 + Math.random() * 1.6), 0xffffff, 0.2).setStrokeStyle(U * 0.4, 0xffffff).setDepth(32);
      this.tweens.add({ targets: b, y: y - U * (8 + Math.random() * 12), x: b.x + (Math.random() - 0.5) * U * 6, alpha: 0, duration: 700 + Math.random() * 500, delay: i * 50, onComplete: () => b.destroy() });
    }
  }

  wash(dk){
    if (!dk.c.active || !dk.dirty) return;
    const U = unit(this).U, p = this.center(dk);
    dk.pending = Math.max(0, dk.pending - 1);
    this.splash(p.x, p.y, U, 6); sfx.splash();
    const s = dk.spots.find(k => k.alive);
    if (!s) return;
    s.alive = false; this.drawMud(dk);
    this.bubbles(p.x, p.y, 5); sfx.bubble();
    // Bebek kaget kena air, lalu tertawa.
    dk.img.setTexture("duckWow");
    const sx = dk.img.scaleX, sy = dk.img.scaleY;
    this.tweens.add({ targets: dk.img, scaleX: sx * 1.15, scaleY: sy * 0.88, duration: 90, yoyo: true });
    this.time.delayedCall(350, () => { if (dk.img.active && dk.dirty) dk.img.setTexture("duck"); });
    if (dk.spots.some(k => k.alive)) return;
    // Bersih!
    dk.dirty = false; dk.pending = 0;
    this.cleaned++;
    dk.img.setTexture("duckHappy");
    sfx.quack(); this.time.delayedCall(200, () => sfx.star());
    burst(this, p.x, p.y, U, 0xffffff, 12);
    popNumber(this, p.x, p.y - dk.size * 0.5, this.cleaned, U);
    this.dots.fill(this.cleaned - 1, "duckHappy");
    sayNumber(this.cleaned, this.english);
    // Melompat kecil keluar air sambil berputar, lalu mengapung gembira.
    const by = dk.c.y;
    dk.state = "jump";
    this.tweens.chain({ targets: dk.c, tweens: [
      { y: by - dk.size * 0.45, duration: 260, ease: "Quad.easeOut" },
      { y: by, duration: 260, ease: "Quad.easeIn", onComplete: () => { this.splash(dk.c.x, this.lanes[dk.lane].y, U, 6); dk.state = "swim"; } }
    ]});
    this.tweens.add({ targets: dk.img, angle: 360, duration: 520 });
    this.marsCheer();
    if (this.cleaned >= this.P.dirty) this.finish();
  }

  oops(dk){
    if (!dk.c.active) return;
    const U = unit(this).U, p = this.center(dk);
    this.splash(p.x, p.y, U, 6); sfx.splash();
    if (!dk.startedClean){ sfx.giggle(); return; }
    this.mistakes++;
    sfx.quack();
    dk.img.setTexture("duckWow");
    // Bebek bersih mengibas-ngibaskan air: "aku sudah bersih!"
    this.tweens.add({ targets: dk.img, angle: { from: -14, to: 14 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => { if (dk.img.active) dk.img.setTexture("duck"); } });
    this.mars.react("no");
    this.talk("Eh, bebek ini sudah bersih! Cari yang kotor.");
  }

  marsCheer(){
    const U = unit(this).U;
    if (!this.mars.jump(U * 5, { face: "happy", quiet: true })) this.mars.setFace("happy");
  }

  // Terlalu lama: hujan sabun dari Mars membersihkan sisa bebek. Ronde tetap selesai dengan senang.
  help(){
    if (this.done || this.assisted) return;
    this.assisted = true;
    const U = unit(this).U, { W } = unit(this);
    speak(`${heroShort(this)} bantu, ya! Hujan air!`);
    for (let i = 0; i < 40; i++){
      const r = this.add.circle(Math.random() * W, -U * 5, U * 1.2, 0x7FD3F0, 1).setDepth(33);
      this.tweens.add({ targets: r, y: this.tub.bot, duration: 700 + Math.random() * 500, delay: Math.random() * 900, onComplete: () => r.destroy() });
    }
    this.time.delayedCall(1300, () => {
      for (const dk of this.ducks) if (dk.dirty){ dk.spots.forEach(s => { s.alive = false; }); dk.spots.push({ alive: true, x: 0, y: 0, r: 0 }); this.wash(dk); }
    });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop(); this.quackEv.remove();
    for (const dk of this.ducks){ dk.img.setTexture("duckHappy"); this.time.delayedCall(Math.random() * 400, () => sfx.quack()); }
    const e = this.mistakes + Math.floor(this.misses / 4);
    const stars = this.assisted ? 1 : e <= 1 ? 3 : e <= 3 ? 2 : 1;
    const result = this.assisted || this.mistakes >= 3 || this.misses >= this.P.dirty * 5 ? "fail"
      : (this.mistakes <= 1 && this.misses <= this.P.dirty * 2 ? "win" : "ok");
    this.mars.rest("happy");
    this.time.delayedCall(700, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    this.time.delayedCall(300, () => this.bubbles(W2(this) / 2, this.tub.top, 14));
    endRound(this, "bebek", stars, result, { count: this.cleaned, assisted: this.assisted }, 1900);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "bebek" }); }

  ujiStatus(){ return `bebek t${this.tier} bersih=${this.cleaned}/${this.P.dirty} meleset=${this.misses} salah=${this.mistakes} bantu=${this.assisted}`; }
  ujiBot(){
    if (this.done) return;
    const r = Math.random(), sw = this.ducks.filter(k => k.state === "swim");
    if (r < 0.1){ const k = sw.find(z => !z.dirty); if (k){ const p = this.center(k); return this.tap(p.x, p.y); } }
    if (r < 0.25) return this.tap(this.tub.x0 + Math.random() * (this.tub.x1 - this.tub.x0), this.tub.bot - unit(this).U * 3);
    const t = sw.find(k => k.dirty);
    if (t){ const p = this.center(t); this.tap(p.x + (Math.random() - 0.5) * 20, p.y + (Math.random() - 0.5) * 20); }
  }
}
const W2 = s => unit(s).W;

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Bebek: { get: () => Bebek, enumerable: true } });
},
"src/missions/kereta.js": function(__exp, __req){
// Misi Kereta Buah: masukkan buah ke gerbong yang warnanya sama (tingkat 5: bentuk yang sama), lalu kereta berangkat.
// Bisa diseret, atau diketuk buahnya lalu diketuk gerbongnya (lebih mudah untuk jari balita).
const { unit, sky, fit, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring, popNumber, drifting, grass, dust } = __req("src/core/anim.js");
const { COLORS, FRUITS, SHAPES, SHAPES_EN } = __req("src/core/art2.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// wagons: jumlah gerbong. each: barang per gerbong. time: detik sebelum kereta harus berangkat (0 = tanpa batas).
const TIERS = [
  { wagons: 2, each: 2, time: 0 },
  { wagons: 3, each: 2, time: 0 },
  { wagons: 3, each: 2, time: 60 },
  { wagons: 4, each: 2, time: 70 },
  { wagons: 4, each: 2, time: 80, shapes: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = (P, tier) => tier <= 2 ? { ...P, each: 3 } : { ...P, time: Math.round(P.time * 0.85) };
const colorOf = k => COLORS.find(c => c.key === k);
const hex = s => Phaser.Display.Color.HexStringToColor(s).color;

class Kereta extends Phaser.Scene {
  constructor(){ super("kereta"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "kereta", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.kereta === 0;
    this.loaded = 0; this.mistakes = 0; this.done = false; this.ready = false; this.hand = null; this.assisted = false;
    this.items = []; this.held = null; this.selected = null; this.t0 = 0;
    this.talk = talker(this, 4000);
    this.total = this.P.wagons * this.P.each;
    wipeIn(this);

    // Stasiun: langit, bukit, rel.
    sky(this, COLOR.biruMuda, 0xFFF4E0);
    const clouds = [[0.2, 10, 11, 1.4], [0.7, 16, 14, 2]].map(([fx, fy, s, sp]) => { const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * s).setAlpha(0.85); c.speed = sp; return c; });
    drifting(this, clouds, U);
    this.trackY = landscape ? H * 0.86 : H * 0.76;
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.3, this.trackY - U * 30, W * 1.1, U * 30); g.fillEllipse(W * 0.85, this.trackY - U * 26, W * 0.8, U * 26);
    g.fillRect(0, this.trackY - U * 22, W, H);
    g.fillStyle(0xC9A27A, 1); g.fillRect(0, this.trackY - U * 1, W, U * 7);
    g.fillStyle(0x8A5A2B, 1); for (let x = 0; x < W; x += U * 7) g.fillRoundedRect(x, this.trackY + U * 0.5, U * 4, U * 4, U);
    g.fillStyle(0x737C92, 1); g.fillRect(0, this.trackY, W, U * 1.2);
    for (let x = U * 8; x < W; x += Math.max(U * 26, W / 6)) grass(this, x, this.trackY - U * 2, U);

    // Meja buah (barang yang akan dimasukkan).
    const tableY = landscape ? H * 0.42 : H * 0.42;
    this.tableY = tableY;
    const tx0 = landscape ? W * 0.2 : U * 6, tx1 = W - U * 6;
    g.fillStyle(0xFFD9A8, 1); g.fillRoundedRect(tx0 - U * 2, tableY - U * 2, tx1 - tx0 + U * 4, U * 6, U * 2);
    g.lineStyle(U * 0.7, COLOR.garis, 1); g.strokeRoundedRect(tx0 - U * 2, tableY - U * 2, tx1 - tx0 + U * 4, U * 6, U * 2);
    g.fillStyle(0xE7A86A, 1); [tx0 + U * 4, tx1 - U * 4].forEach(x => g.fillRect(x - U, tableY + U * 4, U * 2, U * 12));

    // Mars si kondektur berdiri dekat meja dan memberi tanda.
    const mh = landscape ? H * 0.3 : H * 0.14;
    // Layar tegak: Mars berdiri di rumput di bawah rel, supaya tidak menutupi buah.
    this.mars = rig(this, "mars", landscape ? W * 0.09 : W * 0.22, landscape ? tableY + U * 14 : H * 0.96, mh).setDepth(5);

    // Isi ronde: warna (atau bentuk) setiap gerbong, dan barang yang harus dimasukkan.
    if (this.P.shapes){
      this.kinds = Phaser.Utils.Array.Shuffle(SHAPES.slice()).slice(0, this.P.wagons);
    } else {
      this.kinds = Phaser.Utils.Array.Shuffle(FRUITS.slice()).slice(0, this.P.wagons).map(f => f.key);
    }
    const goods = [];
    this.kinds.forEach(k => { for (let i = 0; i < this.P.each; i++) goods.push(k); });
    Phaser.Utils.Array.Shuffle(goods);

    // Barang diletakkan di atas meja (satu atau dua baris).
    const isz = Math.min(U * 16, (tx1 - tx0) / Math.min(goods.length, landscape ? 8 : 4) * 0.8);
    this.isz = isz;
    const perRow = landscape ? goods.length : Math.min(4, goods.length), rows = Math.ceil(goods.length / perRow);
    goods.forEach((k, i) => {
      const r = Math.floor(i / perRow), cidx = i % perRow, inRow = Math.min(perRow, goods.length - r * perRow);
      const x = tx0 + (tx1 - tx0) * (cidx + 0.5) / inRow;
      const y = tableY - isz * 0.45 - (rows - 1 - r) * isz * 1.05;
      this.addItem(k, x, y);
    });

    // Kereta masuk stasiun dari kiri.
    this.buildTrain(W, H, U, landscape);

    this.dots = progressDots(this, this.total, this.P.shapes ? "shape_bintang" : "fruit_jeruk");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.down(p.x, p.y); });
    this.input.on("pointermove", p => this.move(p.x, p.y));
    this.input.on("pointerup", p => this.up(p.x, p.y));

    const intro = this.P.shapes ? "Kereta bentuk datang! Masukkan ke gerbong yang bentuknya sama!"
      : this.tier === 1 ? "Tuut tuut! Masukkan buah ke gerbong yang warnanya sama!"
      : pick(["Kereta buah datang! Ayo isi gerbongnya!", "Tuut! Bantu Mars isi kereta buah, warnanya harus sama!"]);
    this.time.delayedCall(300, () => speak(intro));
    this.idle = idleHint(this, () => this.hint());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  addItem(kind, x, y){
    const tex = this.P.shapes ? "shape_" + kind : "fruit_" + kind;
    const img = fit(this.add.image(x, y, tex), this.isz).setDepth(20);
    img.bs = img.scale;
    const it = { img, kind, home: { x, y }, state: "idle" };
    it.bob = this.tweens.add({ targets: img, y: y - this.isz * 0.06, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 600 });
    this.items.push(it);
  }

  buildTrain(W, H, U, landscape){
    const n = this.P.wagons;
    const avail = W * 0.96;
    let ww = Math.min(U * 26, avail / (n + 1.3)), wh = ww * 0.62;
    const ew = ww * 1.25, eh = ew * 0.75, gap = ww * 0.06;
    const total = ew + n * (ww + gap);
    this.train = this.add.container(0, 0).setDepth(10);
    this.wagons = [];
    this.wheels = [];
    const wheel = (x, r) => {
      const w = this.add.container(x, this.trackY - r);
      const gg = this.add.graphics();
      gg.fillStyle(0x2B2350, 1); gg.fillCircle(0, 0, r); gg.fillStyle(0xFFD23F, 1); gg.fillCircle(0, 0, r * 0.72);
      gg.lineStyle(r * 0.18, 0x2B2350, 1); gg.lineBetween(-r * 0.7, 0, r * 0.7, 0); gg.lineBetween(0, -r * 0.7, 0, r * 0.7);
      w.add(gg); this.train.add(w); this.wheels.push(w);
    };
    // Gerbong di kiri, lokomotif paling kanan (kereta berjalan ke kanan).
    let x = 0;
    this.kinds.forEach((k, i) => {
      const box = this.add.container(x + ww / 2, this.trackY - wh * 0.5 - ww * 0.16);
      const gg = this.add.graphics();
      const base = this.P.shapes ? 0x3D8BFF : hex(colorOf(FRUITS.find(f => f.key === k).color).fill);
      const dark = this.P.shapes ? 0x1F5FC4 : hex(colorOf(FRUITS.find(f => f.key === k).color).dark);
      gg.fillStyle(dark, 1); gg.fillRoundedRect(-ww / 2, -wh / 2, ww, wh, U * 2.5);
      gg.fillStyle(base, 1); gg.fillRoundedRect(-ww / 2 + U, -wh / 2 + U, ww - U * 2, wh - U * 3, U * 2);
      gg.lineStyle(U * 0.7, COLOR.garis, 1); gg.strokeRoundedRect(-ww / 2, -wh / 2, ww, wh, U * 2.5);
      gg.fillStyle(0xffffff, 0.9); gg.fillCircle(0, wh * 0.05, wh * 0.3); gg.lineStyle(U * 0.5, COLOR.garis, 1); gg.strokeCircle(0, wh * 0.05, wh * 0.3);
      const icon = fit(this.add.image(0, wh * 0.05, this.P.shapes ? "shapeG_" + k : "fruit_" + k), wh * 0.46);
      const pile = this.add.container(0, -wh / 2);
      box.add([gg, icon, pile]);
      this.train.add(box);
      this.wagons.push({ box, kind: k, pile, count: 0, w: ww, h: wh });
      wheel(x + ww * 0.25, ww * 0.14); wheel(x + ww * 0.75, ww * 0.14);
      // Penyambung antar gerbong.
      const link = this.add.rectangle(x + ww + gap / 2, this.trackY - ww * 0.2, gap * 1.6, U * 1.2, 0x2B2350);
      this.train.add(link);
      x += ww + gap;
    });
    this.engine = fit(this.add.image(x + ew / 2, this.trackY - ww * 0.1, "engine").setOrigin(0.5, 1), eh).setFlipX(true);
    this.train.add(this.engine);
    wheel(x + ew * 0.3, ww * 0.17); wheel(x + ew * 0.7, ww * 0.17);
    this.chimney = { x: x + ew * 0.78, y: this.trackY - ww * 0.1 - eh * 0.92 };
    // Kereta masuk: dari luar layar kiri ke tengah, roda berputar, asap mengepul.
    const stopX = (W - total) / 2;
    this.train.x = -total - U * 10;
    this.moving = true;
    sfx.whistle();
    this.puffEv = this.time.addEvent({ delay: 260, loop: true, callback: () => { if (this.moving) this.puff(); } });
    this.tweens.add({ targets: this.train, x: stopX, duration: 1800, ease: "Cubic.easeOut", onComplete: () => {
      this.moving = false; this.ready = true; this.t0 = this.time.now;
      this.tweens.add({ targets: this.train, y: -U * 0.6, duration: 120, yoyo: true });
      if (this.firstTime) this.showHint();
    }});
  }

  puff(){
    const U = unit(this).U;
    const x = this.train.x + this.chimney.x, y = this.chimney.y;
    const p = this.add.circle(x, y, U * (1.8 + Math.random()), 0xffffff, 0.9).setDepth(9);
    this.tweens.add({ targets: p, x: x - U * (6 + Math.random() * 6), y: y - U * (10 + Math.random() * 6), scale: 2.4, alpha: 0, duration: 900, onComplete: () => p.destroy() });
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000;
    if (this.moving) for (const w of this.wheels) w.angle += dt * 600;
    if (this.hand && this.hand.anim){
      const a = this.hand.anim, t = ((time - a.t0) % 1800) / 1800;
      const u = Math.min(1, t * 1.4);
      this.hand.setPosition(a.from.x + (a.to.x - a.from.x) * u, a.from.y + (a.to.y - a.from.y) * u);
      this.hand.setAlpha(t > 0.85 ? 0 : 1);
    }
    // Batas waktu (tingkat 3 ke atas): asap mengepul makin sering saat kereta hampir berangkat.
    if (this.P.time && this.ready && !this.done){
      const left = this.P.time - (time - this.t0) / 1000;
      if (left < 12 && !this.warned){ this.warned = true; sfx.whistle(); speak("Keretanya mau berangkat! Ayo cepat!"); }
      if (left < 12 && Math.random() < dt * 4) this.puff();
      if (left <= 0) this.help();
    }
    const it = this.items.find(k => k.state === "idle");
    if (it) this.mars.lookAt(it.img.x);
  }

  wagonAt(x, y){
    const U = unit(this).U;
    for (const w of this.wagons){
      const cx = this.train.x + w.box.x, cy = this.train.y + w.box.y;
      if (Math.abs(x - cx) < w.w / 2 + U * 4 && Math.abs(y - cy) < w.h / 2 + U * 10) return w;
    }
    return null;
  }

  itemAt(x, y){
    const U = unit(this).U;
    let best = null, bd = Infinity;
    for (const it of this.items){
      if (it.state !== "idle" && it.state !== "picked") continue;
      const dd = Math.hypot(it.img.x - x, it.img.y - y);
      if (dd < Math.max(U * 9, this.isz * 0.62) && dd < bd){ bd = dd; best = it; }
    }
    return best;
  }

  down(x, y){
    if (this.done || !this.ready) return;
    const U = unit(this).U;
    const it = this.itemAt(x, y);
    if (it){
      this.held = { it, sx: x, sy: y, drag: false };
      this.lift(it);
      return;
    }
    const w = this.wagonAt(x, y);
    if (w && this.selected){ const s = this.selected; this.selected = null; return this.drop(s, w); }
    if (w){ this.honk(w); return; }
    sfx.soft(); ring(this, x, y, U);
  }

  move(x, y){
    if (!this.held) return;
    const U = unit(this).U, h = this.held;
    if (!h.drag && Math.hypot(x - h.sx, y - h.sy) > U * 2.5){ h.drag = true; if (this.selected && this.selected !== h.it) this.unselect(this.selected); }
    if (h.drag){ h.it.img.setPosition(x, y - this.isz * 0.2); }
  }

  up(x, y){
    if (!this.held) return;
    const h = this.held; this.held = null;
    if (!h.drag){
      // Ketuk tanpa seret: pilih barang ini, lalu ketuk gerbongnya.
      if (this.selected && this.selected !== h.it) this.unselect(this.selected);
      this.selected = h.it; h.it.state = "picked";
      this.tweens.add({ targets: h.it.img, y: h.it.home.y - this.isz * 0.3, duration: 150, ease: "Back.easeOut" });
      sfx.pop();
      this.sayKind(h.it.kind);
      return;
    }
    const w = this.wagonAt(x, y);
    if (w) this.drop(h.it, w); else this.back(h.it);
  }

  lift(it){
    it.bob.pause();
    this.tweens.add({ targets: it.img, scaleX: it.img.bs * 1.2, scaleY: it.img.bs * 1.2, duration: 120, ease: "Back.easeOut" });
    it.img.setDepth(40);
    sfx.tap();
  }

  unselect(it){ if (it.state === "picked") this.back(it); if (this.selected === it) this.selected = null; }

  back(it){
    it.state = "idle";
    it.img.setDepth(20);
    this.tweens.add({ targets: it.img, x: it.home.x, y: it.home.y, scaleX: it.img.bs, scaleY: it.img.bs, duration: 320, ease: "Back.easeOut", onComplete: () => it.bob.resume() });
  }

  label(kind){
    if (this.P.shapes) return { id: kind, en: SHAPES_EN[kind] };
    const f = FRUITS.find(k => k.key === kind), c = colorOf(f.color);
    return { id: f.name, color: c.id, en: c.en };
  }

  sayKind(kind){
    const l = this.label(kind);
    if (this.P.shapes){ if (this.talk(`Bentuk ${l.id}!`, { force: true }) && this.english) speak(l.en + "!", { lang: "en", interrupt: false }); return; }
    if (this.talk(`${l.id}, warnanya ${l.color}!`, { force: true }) && this.english) speak(l.en + "!", { lang: "en", interrupt: false });
  }

  honk(w){
    const U = unit(this).U;
    sfx.boing();
    this.tweens.add({ targets: w.box, y: w.box.y - U * 2, duration: 100, yoyo: true });
    if (this.P.shapes) this.talk(`Gerbong ${w.kind}!`); else this.talk(`Gerbong ${colorOf(FRUITS.find(f => f.key === w.kind).color).id}!`);
  }

  drop(it, w){
    const U = unit(this).U;
    if (it.kind !== w.kind){
      this.mistakes++;
      sfx.boing();
      this.tweens.add({ targets: w.box, angle: { from: -5, to: 5 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => w.box.setAngle(0) });
      this.mars.react("no");
      this.back(it);
      const l = this.label(it.kind);
      if (this.P.shapes) this.talk(`Ini ${l.id}. Cari gerbong ${l.id}!`);
      else this.talk(`${l.id} warnanya ${l.color}. Masukkan ke gerbong ${l.color}!`);
      return;
    }
    it.state = "loaded";
    if (this.selected === it) this.selected = null;
    const k = w.count++;
    const px = (k - (this.P.each - 1) / 2) * w.w * 0.36, py = -this.isz * 0.15;
    const wx = this.train.x + w.box.x + px, wy = this.train.y + w.box.y - w.h / 2 + py;
    this.tweens.add({ targets: it.img, x: wx, y: wy, scaleX: it.img.bs * 0.75, scaleY: it.img.bs * 0.75, duration: 300, ease: "Quad.easeIn", onComplete: () => {
      // Pindahkan ke dalam gerbong supaya ikut bergerak bersama kereta.
      const img = fit(this.add.image(px, py, it.img.texture.key), this.isz * 0.75);
      w.pile.add(img); it.img.destroy();
      this.tweens.add({ targets: w.box, scaleY: 0.9, scaleX: 1.06, duration: 90, yoyo: true });
      dust(this, wx, wy + this.isz * 0.2, this.isz * 1.3, 4);
    }});
    this.loaded++;
    sfx.count(this.loaded);
    this.time.delayedCall(300, () => { burst(this, wx, wy, U, COLOR.kuning, 8); popNumber(this, wx, wy - this.isz * 0.6, this.loaded, U); });
    this.dots.fill(this.loaded - 1, it.img.texture.key);
    sayNumber(this.loaded, this.english);
    if (!this.mars.jump(U * 4, { face: "happy", quiet: true })) this.mars.setFace("happy");
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.loaded >= this.total) this.time.delayedCall(500, () => this.finish());
  }

  showHint(){
    const it = this.items.find(k => k.state === "idle");
    if (!it || this.hand) return;
    const w = this.wagons.find(k => k.kind === it.kind);
    this.hand = hintHand(this, unit(this).U);
    this.hand.anim = { from: { x: it.img.x, y: it.img.y }, to: { x: this.train.x + w.box.x, y: this.train.y + w.box.y }, t0: this.time.now };
  }

  hint(){
    if (this.done || !this.ready) return;
    const it = this.items.find(k => k.state === "idle" || k.state === "picked");
    if (!it) return;
    this.sayKind(it.kind);
    if (!this.hand){ this.showHint(); this.time.delayedCall(3600, () => { if (this.hand && this.loaded < this.total){ this.hand.destroy(); this.hand = null; } }); }
  }

  // Waktu habis: sisa barang melompat sendiri ke gerbongnya. Tidak ada yang tertinggal.
  help(){
    if (this.done || this.assisted) return;
    this.assisted = true;
    this.held = null; this.selected = null;
    speak("Mars bantu, ya! Hop hop!");
    let i = 0;
    for (const it of this.items) if (it.state === "idle" || it.state === "picked"){
      const w = this.wagons.find(k => k.kind === it.kind);
      this.time.delayedCall(300 + i++ * 300, () => this.drop(it, w));
    }
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U, W = unit(this).W;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.assisted ? 1 : this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    const result = this.assisted || this.mistakes >= 4 ? "fail" : (this.mistakes <= 1 ? "win" : "ok");
    sfx.whistle();
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    // Kereta berangkat ke kanan dengan semua muatannya.
    this.time.delayedCall(600, () => {
      this.moving = true;
      const chug = this.time.addEvent({ delay: 220, loop: true, callback: () => sfx.chug() });
      this.tweens.add({ targets: this.train, x: W + U * 20, duration: 2200, ease: "Cubic.easeIn", onComplete: () => chug.remove() });
      this.wagons.forEach(w => this.tweens.add({ targets: w.pile.list, y: "-=" + U * 2, duration: 140, yoyo: true, repeat: 6 }));
    });
    endRound(this, "kereta", stars, result, { count: this.loaded, assisted: this.assisted, shapes: !!this.P.shapes }, 2600);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "kereta" }); }

  ujiStatus(){ return `kereta t${this.tier} muat=${this.loaded}/${this.total} salah=${this.mistakes} bantu=${this.assisted} siap=${this.ready}`; }
  ujiBot(){
    if (this.done || !this.ready || this.held) return;
    const it = this.items.find(k => k.state === "idle");
    if (!it) return;
    const right = this.wagons.find(k => k.kind === it.kind);
    const w = Math.random() < 0.15 ? pick(this.wagons) : right;
    const wx = this.train.x + w.box.x, wy = this.train.y + w.box.y;
    // Bergantian: seret, atau ketuk lalu ketuk gerbong.
    if (Math.random() < 0.5){
      this.down(it.img.x, it.img.y); this.move((it.img.x + wx) / 2, (it.img.y + wy) / 2); this.move(wx, wy); this.up(wx, wy);
    } else { this.down(it.img.x, it.img.y); this.up(it.img.x, it.img.y); setTimeout(() => this.down(wx, wy), 300); }
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Kereta: { get: () => Kereta, enumerable: true } });
},
"src/missions/terbang.js": function(__exp, __req){
// Misi Terbang Super Mars: Mars terbang di langit Kota Jeruk. Ketuk atau seret ke atas dan ke bawah,
// Mars terbang ke sana untuk mengambil jeruk. Mulai tingkat 3 ada awan petir cemberut yang perlu dihindari.
const { unit, sky, fit, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, heroName } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring, popNumber } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// speed: U per detik (kecepatan jeruk melintas). every: jeda munculnya jeruk (ms). storms: awan petir per 10 jeruk.
const TIERS = [
  { need: 5,  speed: 20, every: 1700, storms: 0, lanes: 3 },
  { need: 7,  speed: 26, every: 1500, storms: 0 },
  { need: 8,  speed: 30, every: 1400, storms: 3 },
  { need: 10, speed: 34, every: 1300, storms: 4, moving: true },
  { need: 10, speed: 40, every: 1150, storms: 5, moving: true, arcs: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, need: P.need + 2, speed: P.speed * 1.1, every: P.every * 0.92 });

class Terbang extends Phaser.Scene {
  constructor(){ super("terbang"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "terbang", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.terbang === 0;
    this.got = 0; this.passed = 0; this.hits = 0; this.spawned = 0; this.done = false; this.hand = null;
    this.things = []; this.hurtUntil = 0; this.arcLeft = 0;
    this.talk = talker(this, 4500);
    wipeIn(this);

    sky(this, 0x7CCBFF, 0xFFE9C4);
    // Latar berlapis yang bergerak dengan kecepatan berbeda: terasa sedang terbang.
    this.layers = [];
    const hills = this.add.graphics();
    hills.fillStyle(0x9ED98C, 1);
    for (let i = 0; i < 6; i++) hills.fillEllipse(i * W * 0.4, H - U * 4, W * 0.5, U * 30);
    this.layers.push({ obj: hills, speed: 0.15, wrap: W * 0.4 });
    const town = this.add.graphics();
    const cols = [0xFFB347, 0xFF8FB1, 0x8ED8FF, 0xFFD23F, 0xA6E38F];
    for (let i = 0, x = 0; x < W * 2 + U * 40; i++){
      const bw = U * (10 + (i * 7) % 9), bh = U * (10 + (i * 13) % 16);
      town.fillStyle(cols[i % cols.length], 1); town.fillRoundedRect(x, H - bh, bw, bh + U * 2, U * 2);
      town.lineStyle(U * 0.5, COLOR.garis, 0.6); town.strokeRoundedRect(x, H - bh, bw, bh + U * 2, U * 2);
      town.fillStyle(0xffffff, 0.7); town.fillRoundedRect(x + bw * 0.3, H - bh + U * 3, bw * 0.4, U * 3, U);
      x += bw + U * 3;
    }
    this.layers.push({ obj: town, speed: 0.35, wrap: W });
    this.clouds = [];
    for (let i = 0; i < 4; i++){
      const c = fit(this.add.image(Math.random() * W, U * (10 + Math.random() * 40), "cloud"), U * (8 + Math.random() * 8)).setAlpha(0.8);
      c.speed = 0.5 + Math.random() * 0.3; this.clouds.push(c);
    }

    // Wilayah terbang.
    this.top = U * 22; this.bottom = H - U * 24;
    const mh = landscape ? H * 0.2 : H * 0.11;
    this.mx = landscape ? W * 0.2 : W * 0.24;
    this.mars = rig(this, heroType(this), this.mx, (this.top + this.bottom) / 2 + mh * 0.5, mh, "happy").setDepth(20);
    // Super L terbang dengan gaya pahlawan: satu tangan lurus ke depan, jubah berkibar.
    if (this.mars.parts.armL) this.mars.setPose("fly", 0.5);
    this.mars.extra.lean = 14;
    this.mh = mh;
    this.ty = this.mars.y; this.vy = 0;
    // Garis-garis kecepatan di belakang Mars.
    this.trail = this.add.graphics().setDepth(19);

    this.dots = progressDots(this, this.P.need, "fruit_jeruk");
    homeButton(this, () => this.leave());

    // Kendali: jari di layar = Mars terbang ke ketinggian jari.
    this.pressing = false;
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.setTarget(p.y); this.boost(); });
    this.input.on("pointermove", p => { if (this.pressing) this.setTarget(p.y); });
    this.input.on("pointerup", () => { this.pressing = false; });

    const intro = this.P.storms ? "Ayo terbang! Ambil jeruknya, hindari awan petir yang cemberut!" : `${heroName(this)} terbang! Ketuk ke atas atau ke bawah, ambil jeruknya!`;
    this.time.delayedCall(400, () => speak(intro));
    this.spawnEv = this.time.addEvent({ delay: this.P.every, loop: true, startAt: this.P.every - 900, callback: () => this.spawn() });
    this.idle = idleHint(this, () => this.hint(), 6000);
    this.windEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { if (!this.done) sfx.whoosh(); } });
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  setTarget(y){ this.ty = Phaser.Math.Clamp(y + this.mh * 0.5, this.top + this.mh, this.bottom + this.mh * 0.5); }
  boost(){
    const U = unit(this).U;
    if (this.hurtUntil > this.time.now) return;
    sfx.swoosh();
    this.puffs(this.mars.x - this.mh * 0.3, this.mars.y - this.mh * 0.4, 3);
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (U) this.mars.extra.head = 0;
  }

  puffs(x, y, n){
    const U = unit(this).U;
    for (let i = 0; i < n; i++){
      const p = this.add.circle(x, y + (Math.random() - 0.5) * U * 4, U * (1.4 + Math.random()), 0xffffff, 0.9).setDepth(18);
      this.tweens.add({ targets: p, x: x - U * (8 + Math.random() * 8), scale: 2, alpha: 0, duration: 500, onComplete: () => p.destroy() });
    }
  }

  laneY(i, n){ return this.top + (this.bottom - this.top) * (i + 0.5) / n; }

  spawn(){
    if (this.done) return;
    const { W, U } = unit(this);
    // Batas jeruk: setelah dua kali jumlah yang dibutuhkan, ronde selesai dengan lembut.
    if (this.spawned >= this.P.need * 2){ if (!this.things.some(t => t.kind === "o" && t.state === "fly")) this.finish(true); return; }
    let y;
    if (this.P.lanes) y = this.laneY(Math.floor(Math.random() * this.P.lanes) + (this.P.lanes === 3 ? 0 : 0), this.P.lanes);
    else y = this.top + U * 4 + Math.random() * (this.bottom - this.top - U * 8);
    // Tingkat 5: kadang jeruk datang berderet membentuk lengkungan.
    if (this.P.arcs && this.arcLeft <= 0 && Math.random() < 0.35) this.arcLeft = 3;
    if (this.arcLeft > 0){
      this.arcBase = this.arcBase || y;
      y = Phaser.Math.Clamp(this.arcBase + Math.sin((3 - this.arcLeft) * 1.2) * U * 18, this.top + U * 4, this.bottom - U * 4);
      this.arcLeft--; if (!this.arcLeft) this.arcBase = 0;
      this.spawnEv.delay = this.P.every * 0.5;
    } else this.spawnEv.delay = this.P.every;
    const size = U * 11;
    const img = fit(this.add.image(W + U * 10, y, "fruit_jeruk"), size).setDepth(15);
    const glow = this.add.circle(img.x, y, size * 0.75, 0xFFE58A, 0.35).setDepth(14);
    this.tweens.add({ targets: glow, scale: 1.25, alpha: 0.15, duration: 600, yoyo: true, repeat: -1 });
    this.things.push({ kind: "o", img, glow, y0: y, state: "fly", phase: Math.random() * 6, size });
    this.spawned++;
    if (this.firstTime && this.spawned === 1) this.time.delayedCall(500, () => this.hint());
    // Awan petir di antara jeruk, tidak tepat di atas jeruk.
    if (this.P.storms && Math.random() < this.P.storms / 10 + 0.1){
      let sy = this.top + Math.random() * (this.bottom - this.top);
      if (Math.abs(sy - y) < U * 20) sy = y < (this.top + this.bottom) / 2 ? y + U * 24 : y - U * 24;
      sy = Phaser.Math.Clamp(sy, this.top + U * 4, this.bottom - U * 4);
      this.time.delayedCall(this.P.every * 0.5, () => this.spawnStorm(sy));
    }
  }

  spawnStorm(y){
    if (this.done) return;
    const { W, U } = unit(this);
    // Paling banyak 2 (tingkat 5: 3) awan di layar, dan tidak menumpuk dengan awan yang baru masuk.
    const live = this.things.filter(t => t.kind === "s" && t.state === "fly");
    if (live.length >= (this.P.arcs ? 3 : 2)) return;
    if (live.some(t => t.c.x > W - U * 34 && Math.abs(t.y0 - y) < U * 16)) return;
    const c = this.add.container(W + U * 16, y).setDepth(16);
    const img = fit(this.add.image(0, 0, "storm"), U * 18);
    const zap = fit(this.add.image(U * 1, U * 8, "zap"), U * 8).setAlpha(0);
    c.add([zap, img]);
    this.tweens.add({ targets: zap, alpha: 1, duration: 90, yoyo: true, hold: 120, repeat: -1, repeatDelay: 900 + Math.random() * 600 });
    this.tweens.add({ targets: img, scaleX: img.scaleX * 1.05, scaleY: img.scaleY * 0.95, duration: 500, yoyo: true, repeat: -1 });
    this.things.push({ kind: "s", c, img, y0: y, state: "fly", phase: Math.random() * 6, w: U * 18, h: U * 10 });
  }

  update(time, delta){
    const dt = Math.min(delta, 50) / 1000;
    const { W, U } = unit(this);
    const sp = this.P.speed * U;
    for (const l of this.layers){ l.obj.x -= sp * l.speed * dt; if (l.obj.x < -l.wrap) l.obj.x += l.wrap; }
    for (const c of this.clouds){ c.x -= sp * c.speed * dt; if (c.x < -U * 20){ c.x = W + U * 20; c.y = U * (10 + Math.random() * 40); } }
    if (this.hand && this.hand.follow){
      const o = this.hand.follow;
      if (o.state === "fly") this.hand.setPosition(this.mx + U * 18, o.img.y + U * 2); else { this.hand.destroy(); this.hand = null; }
    }
    // Mars mendekati ketinggian sasaran dengan halus (pegas lembut), sedikit miring saat naik atau turun.
    const hurt = this.hurtUntil > time;
    if (!this.done){
      const k = hurt ? 0.5 : 7;
      this.vy += ((this.ty - this.mars.y) * k - this.vy * 4.5) * dt * (hurt ? 1 : 1.6);
      this.mars.y += this.vy * dt;
      this.mars.homeY = this.mars.y;
      this.mars.extra.lean = Phaser.Math.Clamp(14 + this.vy / (U * 4), -6, 30);
      this.mars.x = this.mx + Math.sin(time / 500) * U * 1.2;
    }
    this.trail.clear(); this.trail.lineStyle(U * 0.6, 0xffffff, 0.8);
    for (let i = 0; i < 3; i++){
      const yy = this.mars.y - this.mh * (0.25 + i * 0.2), len = U * (6 + ((time / 60 + i * 3) % 6));
      this.trail.lineBetween(this.mars.x - this.mh * 0.45 - len, yy, this.mars.x - this.mh * 0.45, yy);
    }
    const mcx = this.mars.x + this.mh * 0.05, mcy = this.mars.y - this.mh * 0.5;
    for (const t of this.things){
      if (t.state !== "fly") continue;
      t.phase += dt * 3;
      const o = t.kind === "o" ? t.img : t.c;
      o.x -= sp * dt;
      if (t.kind === "o"){ o.y = t.y0 + Math.sin(t.phase) * U * 1.2; o.angle = Math.sin(t.phase * 0.8) * 8; t.glow.setPosition(o.x, o.y); }
      else if (this.P.moving) o.y = t.y0 + Math.sin(t.phase * 0.6) * U * 10;
      if (t.kind === "o" && Math.hypot(o.x - mcx, o.y - mcy) < this.mh * 0.5 + t.size * 0.45) this.collect(t);
      else if (t.kind === "s" && !hurt && Math.abs(o.x - mcx) < t.w * 0.42 + this.mh * 0.2 && Math.abs(o.y - mcy) < t.h * 0.5 + this.mh * 0.25) this.zap(t);
      else if (o.x < -U * 20){
        t.state = "gone"; o.destroy(); if (t.glow) t.glow.destroy();
        if (t.kind === "o"){ this.passed++; if (this.passed === 2) this.talk("Jeruknya lewat. Terbang ke jeruk, ya!"); }
      }
    }
    this.things = this.things.filter(t => t.state === "fly");
    this.mars.setAlpha(hurt ? (Math.floor(time / 100) % 2 ? 0.45 : 1) : 1);
  }

  collect(t){
    const U = unit(this).U;
    t.state = "got"; t.glow.destroy();
    this.got++;
    sfx.count(this.got); this.time.delayedCall(80, () => sfx.yum());
    burst(this, t.img.x, t.img.y, U, COLOR.oranye, 10);
    ring(this, t.img.x, t.img.y, U, COLOR.kuning, 4);
    popNumber(this, t.img.x, t.img.y - U * 8, this.got, U);
    const p = this.dots.pos(this.got - 1), n = this.got;
    this.tweens.add({ targets: t.img, x: p.x, y: p.y, scale: t.img.scale * 0.6, duration: 450, ease: "Cubic.easeIn", onComplete: () => { t.img.destroy(); this.dots.fill(n - 1); } });
    sayNumber(this.got, this.english);
    this.mars.setFace("happy");
    const b = this.mars.base; this.tweens.add({ targets: this.mars, scaleX: b * 1.12, scaleY: b * 0.9, duration: 90, yoyo: true, onComplete: () => this.mars.setScale(b) });
    if (this.got >= this.P.need) this.finish(false);
  }

  zap(t){
    const U = unit(this).U;
    this.hits++;
    this.hurtUntil = this.time.now + 1100;
    sfx.zap(); this.time.delayedCall(150, () => sfx.boing());
    t.img.setTexture("stormDizzy");
    this.cameras.main.shake(140, 0.006);
    this.mars.react("wow");
    // Mars terpental lembut ke arah menjauhi awan, tanpa kehilangan jeruk.
    this.vy = (this.mars.y - this.mh * 0.5 < t.c.y ? -1 : 1) * U * 60;
    this.ty = Phaser.Math.Clamp(this.mars.y + Math.sign(this.vy) * U * 14, this.top + this.mh, this.bottom + this.mh * 0.5);
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - this.mh, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 8, y: s.y + Math.sin(i * 1.6) * U * 5, angle: 180, alpha: 0, duration: 800, onComplete: () => s.destroy() });
    }
    if (this.hits === 1) this.talk("Ups, kena awan petir! Tidak sakit kok. Terbang menjauh, ya.");
  }

  hint(){
    if (this.done) return;
    const o = this.things.find(t => t.kind === "o" && t.state === "fly");
    if (!o) return;
    this.talk(o.img.y < this.mars.y - this.mh * 0.5 ? "Ketuk ke atas! Jeruknya di atas." : "Ketuk ke bawah! Jeruknya di bawah.", { force: true });
    if (!this.hand){ this.hand = hintHand(this, unit(this).U); this.hand.follow = o; }
  }

  finish(gaveUp){
    if (this.done) return; this.done = true;
    const U = unit(this).U, W = unit(this).W;
    this.spawnEv.remove(); this.idle.stop(); this.windEv.remove();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const e = this.passed + this.hits;
    const stars = gaveUp ? 1 : e <= 2 ? 3 : e <= 5 ? 2 : 1;
    const result = gaveUp || this.hits >= 4 || this.passed >= this.P.need ? "fail" : (this.passed <= 3 && this.hits <= 1 ? "win" : "ok");
    this.mars.setAlpha(1); this.mars.setFace("happy");
    // Mars berputar gembira lalu melesat keluar layar.
    this.tweens.add({ targets: this.mars.extra, lean: 380, duration: 700, ease: "Cubic.easeOut" });
    this.time.delayedCall(800, () => {
      sfx.swoosh();
      this.tweens.add({ targets: this.mars, x: W + U * 30, y: this.mars.y - U * 20, duration: 700, ease: "Cubic.easeIn" });
    });
    if (gaveUp) speak("Wah, kita sudah terbang jauh! Hebat!");
    endRound(this, "terbang", stars, result, { count: this.got, gaveUp }, 1900);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "terbang" }); }

  ujiStatus(){ return `terbang t${this.tier} jeruk=${this.got}/${this.P.need} lewat=${this.passed} petir=${this.hits} muncul=${this.spawned}`; }
  ujiBot(){
    if (this.done) return;
    const U = unit(this).U;
    const o = this.things.filter(t => t.kind === "o" && t.state === "fly" && t.img.x > this.mx).sort((a, b) => a.img.x - b.img.x)[0];
    if (!o) return;
    let y = o.img.y;
    // Hindari awan petir yang ada di antara Mars dan jeruk.
    const s = this.things.find(t => t.kind === "s" && t.c.x > this.mx && t.c.x < o.img.x && Math.abs(t.c.y - y) < U * 14);
    if (s) y = s.c.y > y ? y - U * 6 : y + U * 6;
    if (Math.random() < 0.85){ this.pressing = true; this.setTarget(y); this.pressing = false; }
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Terbang: { get: () => Terbang, enumerable: true } });
},
"src/missions/dapur.js": function(__exp, __req){
// Misi Dapur Pahlawan: kucing-kucing warga datang memesan buah lewat gambar dan suara ("dua jeruk").
// Anak mengetuk keranjang untuk menaruh buah di piring. Melatih berhitung, mendengar, dan (tingkat 5) mengingat.
const { unit, sky, fit, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring, popNumber } = __req("src/core/anim.js");
const { FRUITS } = __req("src/core/art2.js");
const { lively } = __req("src/core/cheer.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// kinds: berapa macam buah dalam satu pesanan. max: jumlah terbanyak per macam. total: jumlah terbanyak semua buah.
// baskets: keranjang yang tersedia. memory: gambar pesanan disembunyikan setelah beberapa detik.
const TIERS = [
  { orders: 3, kinds: 1, max: 2, total: 2, baskets: 2 },
  { orders: 3, kinds: 1, max: 3, total: 3, baskets: 3 },
  { orders: 3, kinds: 2, max: 2, total: 3, baskets: 3 },
  { orders: 4, kinds: 3, max: 3, total: 5, baskets: 4 },
  { orders: 4, kinds: 3, max: 3, total: 6, baskets: 5, memory: true }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, orders: P.orders + 1 });
const CATS = ["catOrange", "catWhite", "catBlack"];
const NUM_EN = ["zero", "one", "two", "three", "four", "five", "six"];

class Dapur extends Phaser.Scene {
  constructor(){ super("dapur"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "dapur", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.dapur === 0;
    this.served = 0; this.mistakes = 0; this.done = false; this.hand = null; this.busy = true; this.serving = false;
    this.plate = []; this.order = null; this.cat = null;
    this.talk = talker(this, 3500);
    this.L = landscape;
    wipeIn(this);

    // Dapur: dinding krem bergaris, rak, jendela tempat pelanggan datang.
    sky(this, 0xFFF4E0, 0xFFE2B8);
    const g = this.add.graphics();
    g.fillStyle(0xFFE9C9, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, 0, U * 8, H);
    this.counterY = landscape ? H * 0.62 : H * 0.6;
    // Jendela pelanggan.
    const wx = landscape ? W * 0.72 : W * 0.7, wy = landscape ? H * 0.3 : H * 0.3;
    const ww = landscape ? W * 0.3 : W * 0.5, wh = landscape ? H * 0.42 : H * 0.24;
    this.win = { x: wx, y: wy, w: ww, h: wh };
    g.fillStyle(COLOR.biruMuda, 1); g.fillRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 4);
    g.fillStyle(0xA6E38F, 1); g.fillRoundedRect(wx - ww / 2, wy + wh * 0.2, ww, wh * 0.3, { tl: 0, tr: 0, bl: U * 4, br: U * 4 });
    g.lineStyle(U * 1.2, 0xffffff, 1); g.strokeRoundedRect(wx - ww / 2, wy - wh / 2, ww, wh, U * 4);
    // Tenda garis-garis di atas jendela.
    for (let i = 0; i < 7; i++){
      g.fillStyle(i % 2 ? 0xffffff : COLOR.merah, 1);
      const sx = wx - ww / 2 - U * 2 + i * (ww + U * 4) / 7;
      g.fillRoundedRect(sx, wy - wh / 2 - U * 8, (ww + U * 4) / 7, U * 8, { tl: 0, tr: 0, bl: U * 3, br: U * 3 });
    }
    // Pelanggan muncul di jendela, di belakang meja jendela.
    this.catLayer = this.add.container(0, 0);
    const sill = this.add.graphics();
    sill.fillStyle(0xE7A86A, 1); sill.fillRect(wx - ww / 2 - U * 2, wy + wh / 2 - U * 4, ww + U * 4, U * 6);
    sill.lineStyle(U * 0.6, COLOR.garis, 1); sill.strokeRect(wx - ww / 2 - U * 2, wy + wh / 2 - U * 4, ww + U * 4, U * 6);
    // Mask: pelanggan hanya terlihat di dalam jendela.
    const mk = this.make.graphics(); mk.fillStyle(0xffffff); mk.fillRect(wx - ww / 2, wy - wh / 2, ww, wh - U * 2);
    this.catLayer.setMask(mk.createGeometryMask());

    // Meja dapur.
    const cg = this.add.graphics().setDepth(2);
    cg.fillStyle(0xFFB347, 1); cg.fillRect(0, this.counterY, W, H - this.counterY);
    cg.fillStyle(0xE0610A, 1); cg.fillRect(0, this.counterY, W, U * 3);
    // Pintu lemari dibagi rata selebar layar (tidak terpotong di tepi).
    const nd = Math.max(2, Math.round((W - U * 8) / (U * 30))), dw = (W - U * 8) / nd;
    cg.fillStyle(0xFFC46B, 1);
    for (let i = 0; i < nd; i++) cg.fillRoundedRect(U * 4 + i * dw + U * 3, this.counterY + U * 8, dw - U * 6, H - this.counterY - U * 12, U * 3);

    // Piring di tengah meja.
    this.plateX = landscape ? W * 0.42 : W * 0.5; this.plateY = this.counterY - U * 2;
    this.plateW = landscape ? U * 52 : Math.min(W * 0.7, U * 60);
    const pg = this.add.graphics().setDepth(3);
    pg.fillStyle(0x2B2350, 0.15); pg.fillEllipse(this.plateX, this.plateY + U * 2.5, this.plateW, U * 11);
    pg.fillStyle(0xffffff, 1); pg.fillEllipse(this.plateX, this.plateY, this.plateW, U * 11);
    pg.lineStyle(U * 0.7, COLOR.garis, 1); pg.strokeEllipse(this.plateX, this.plateY, this.plateW, U * 11);
    pg.lineStyle(U * 0.5, 0xBFE3FA, 1); pg.strokeEllipse(this.plateX, this.plateY, this.plateW * 0.8, U * 7.5);
    this.plateZone = this.add.zone(this.plateX, this.plateY - U * 6, this.plateW, U * 20).setDepth(4);

    // Mars membantu di samping piring.
    const mh = landscape ? H * 0.3 : H * 0.15;
    this.mars = rig(this, "mars", landscape ? W * 0.12 : W * 0.15, this.counterY + U * 1, mh).setDepth(1);

    // Keranjang buah di bagian bawah meja.
    this.kinds = Phaser.Utils.Array.Shuffle(FRUITS.slice()).slice(0, this.P.baskets);
    const by = landscape ? H * 0.86 : H * 0.84;
    const bw = Math.min(U * 24, (W - U * 8) / this.P.baskets * 0.85);
    this.baskets = this.kinds.map((f, i) => this.basket(f, U * 4 + (W - U * 8) * (i + 0.5) / this.P.baskets, by, bw));
    this.fsz = bw * 0.55;
    // Buah di keranjang sesekali melompat kecil sendiri, supaya dapur terasa hidup.
    lively(this, () => this.baskets.flatMap(b => b.fr));
    // Awan berjalan di balik jendela pelanggan.
    for (let i = 0; i < 2; i++){
      const cl = fit(this.add.image(wx - ww / 2 + ww * (0.25 + i * 0.5), wy - wh * (0.25 - i * 0.12), "cloud"), wh * 0.18);
      this.catLayer.add(cl);
      this.tweens.add({ targets: cl, x: cl.x + ww * 0.25, duration: 9000 + i * 3000, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    this.dots = progressDots(this, this.P.orders, "catOrangeHappy");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (!over.length) this.tapAt(p.x, p.y); });

    this.time.delayedCall(300, () => speak(this.tier === 1 ? "Selamat datang di Dapur Pahlawan! Ada pelanggan lapar. Lihat pesanannya!" : "Dapur Pahlawan buka! Siapkan pesanan pelanggan, ya!"));
    this.time.delayedCall(1500, () => this.nextCustomer());
    this.idle = idleHint(this, () => this.hint(), 6000);
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  basket(f, x, y, bw){
    const U = unit(this).U;
    const c = this.add.container(x, y).setDepth(6);
    const g = this.add.graphics();
    g.fillStyle(0xC98A4B, 1); g.fillRoundedRect(-bw / 2, -bw * 0.2, bw, bw * 0.5, U * 3);
    g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-bw / 2, -bw * 0.2, bw, bw * 0.5, U * 3);
    g.lineStyle(U * 0.4, 0x9A5B2A, 1);
    for (let k = -2; k <= 2; k++) g.lineBetween(k * bw / 5, -bw * 0.2, k * bw / 5, bw * 0.3);
    const fr = [];
    [[-0.22, -0.28], [0.22, -0.28], [0, -0.42]].forEach(([dx, dy]) => fr.push(fit(this.add.image(dx * bw, dy * bw, "fruit_" + f.key), bw * 0.42)));
    c.add([...fr.slice(0, 2), fr[2], g]);
    c.setSize(bw, bw).setInteractive(new Phaser.Geom.Rectangle(0, 0, bw, bw * 1.1), Phaser.Geom.Rectangle.Contains);
    const b = { c, f, bw, fr };
    c.on("pointerdown", () => this.add1(b));
    return b;
  }

  // Pesanan acak sesuai tingkat. Hasil: [{ key, n }], disusun dari macam buah yang ada di keranjang.
  makeOrder(){
    const P = this.P;
    const kinds = Phaser.Utils.Array.Shuffle(this.kinds.slice()).slice(0, Math.max(1, Math.min(P.kinds, 1 + Math.floor(Math.random() * P.kinds))));
    if (P.kinds > 1 && kinds.length < 2) kinds.push(this.kinds.find(k => !kinds.includes(k)));
    let left = P.total;
    const out = [];
    kinds.forEach((f, i) => {
      const room = left - (kinds.length - 1 - i);
      const n = Math.max(1, Math.min(P.max, room, 1 + Math.floor(Math.random() * Math.min(P.max, room))));
      out.push({ key: f.key, n, f }); left -= n;
    });
    return out;
  }

  orderLine(o, en){
    if (en) return o.map(x => `${NUM_EN[x.n]} ${x.f.en}${x.n > 1 && !/s$/.test(x.f.en) ? (x.f.en === "grapes" ? "" : "s") : ""}`).join(" and ") + ", please!";
    return "Aku mau " + o.map(x => `${angka(x.n)} ${x.f.name}`).join(" dan ") + "!";
  }

  sayOrder(){
    if (!this.order) return;
    speak(this.orderLine(this.order, false));
    if (this.english) speak(this.orderLine(this.order, true), { lang: "en", interrupt: false });
  }

  nextCustomer(){
    if (this.done) return;
    const U = unit(this).U, w = this.win;
    this.order = this.makeOrder();
    this.plate = [];
    const key = CATS[this.served % CATS.length];
    const size = Math.min(w.h * 0.95, w.w * 0.6);
    const cat = fit(this.add.image(w.x + w.w * 0.18, w.y + w.h / 2 + size, key).setOrigin(0.5, 1), size);
    this.catLayer.add(cat);
    this.cat = cat; this.catKey = key;
    cat.setInteractive({ useHandCursor: true });
    cat.on("pointerdown", () => { this.sayOrder(); this.showBubble(true); this.tweens.add({ targets: cat, scaleY: cat.scaleY * 1.05, duration: 100, yoyo: true }); });
    sfx.meow();
    this.tweens.add({ targets: cat, y: w.y + w.h / 2 + U * 2, duration: 500, ease: "Back.easeOut", onComplete: () => {
      this.tweens.add({ targets: cat, scaleY: cat.scaleY * 1.03, scaleX: cat.scaleX * 0.98, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.showBubble(false);
      this.sayOrder();
      this.busy = false; this.serving = false;
      if (this.firstTime && this.served === 0) this.time.delayedCall(1500, () => this.hint());
    }});
  }

  // Gelembung pesanan: gambar buah sebanyak yang dipesan. Tingkat 5: gelembung hilang setelah 4 detik (mengingat).
  showBubble(again){
    const U = unit(this).U, w = this.win;
    if (this.bubble) this.bubble.destroy();
    const icons = [];
    this.order.forEach(o => { for (let i = 0; i < o.n; i++) icons.push(o.key); });
    const isz = U * (icons.length > 4 ? 8 : 10);
    const perRow = icons.length > 3 ? 3 : icons.length, rows = Math.ceil(icons.length / perRow);
    const bw = perRow * isz * 1.15 + U * 6, bh = rows * isz * 1.1 + U * 6;
    const bx = Math.max(bw / 2 + U * 3, w.x - w.w / 2 - bw / 2 + U * 14), by = w.y - w.h * 0.08;
    const c = this.add.container(bx, by).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, U * 4);
    g.fillTriangle(bw * 0.32, bh * 0.3, bw / 2 + U * 6, bh * 0.1, bw * 0.38, -bh * 0.1);
    g.lineStyle(U * 0.6, COLOR.garis, 1); g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, U * 4);
    c.add(g);
    let k = 0, prev = null;
    icons.forEach((key, i) => {
      const r = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, icons.length - r * perRow);
      // Jarak kecil di antara macam buah yang berbeda supaya mudah dihitung per macam.
      if (prev && prev !== key) k++;
      prev = key;
      const x = (col - (inRow - 1) / 2) * isz * 1.15, y = (r - (rows - 1) / 2) * isz * 1.1;
      const im = fit(this.add.image(x, y, "fruit_" + key), isz).setScale(0.01);
      c.add(im);
      this.tweens.add({ targets: im, scale: isz / im.height, duration: 260, delay: 100 + i * 90, ease: "Back.easeOut" });
    });
    c.setScale(0.2);
    this.tweens.add({ targets: c, scale: 1, duration: 260, ease: "Back.easeOut" });
    this.bubble = c;
    if (this.P.memory){
      if (this.memEv) this.memEv.remove();
      this.memEv = this.time.delayedCall(again ? 3000 : 4000, () => {
        if (!c.active) return;
        this.tweens.add({ targets: c, scale: 0.01, duration: 220, onComplete: () => { c.destroy(); if (this.bubble === c) this.bubble = null; } });
        if (!again) this.talk("Ingat pesanannya? Ketuk kucingnya kalau lupa.", { force: true });
      });
    }
  }

  need(key){ const o = this.order && this.order.find(x => x.key === key); return o ? o.n : 0; }
  have(key){ return this.plate.filter(p => p.key === key).length; }

  add1(b){
    if (this.done || this.busy || !this.order) return;
    const U = unit(this).U, key = b.f.key;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.tweens.add({ targets: b.c, scaleX: 1.1, scaleY: 0.9, duration: 80, yoyo: true });
    // Buah keluar dari keranjang dan melompat ke piring.
    const img = fit(this.add.image(b.c.x, b.c.y - b.bw * 0.35, "fruit_" + key), this.fsz).setDepth(20);
    const n = this.plate.length;
    const slotX = this.plateX + (n - 2.5) * Math.min(this.fsz * 0.85, this.plateW / 7), slotY = this.plateY - this.fsz * 0.3;
    const wrong = this.have(key) >= this.need(key);
    if (wrong){
      // Bukan pesanan, atau sudah cukup: buah memantul di piring lalu pulang ke keranjang.
      this.mistakes++;
      this.busy = true;
      this.tweens.chain({ targets: img, tweens: [
        { x: this.plateX, y: slotY - U * 10, duration: 260, ease: "Quad.easeOut" },
        { y: slotY, duration: 180, ease: "Quad.easeIn", onComplete: () => { sfx.boing(); this.catNo(); } },
        { x: b.c.x, y: b.c.y - b.bw * 0.35, duration: 380, ease: "Sine.easeInOut", onComplete: () => { img.destroy(); if (!this.serving) this.busy = false; } }
      ]});
      const need = this.need(key);
      this.time.delayedCall(450, () => this.talk(need ? `Cukup ${angka(need)} ${b.f.name} saja!` : `Aku tidak pesan ${b.f.name}. Lihat pesanannya, ya!`, { force: true }));
      return;
    }
    const p = { key, img };
    this.plate.push(p);
    sfx.pop();
    this.tweens.chain({ targets: img, tweens: [
      { x: (b.c.x + slotX) / 2, y: Math.min(b.c.y, slotY) - U * 16, duration: 200, ease: "Quad.easeOut" },
      { x: slotX, y: slotY, duration: 200, ease: "Quad.easeIn", onComplete: () => {
        sfx.count(this.have(key));
        this.tweens.add({ targets: img, scaleY: img.scaleY * 0.8, scaleX: img.scaleX * 1.15, duration: 80, yoyo: true });
        ring(this, slotX, slotY, U, COLOR.kuning, 3);
      } }
    ]});
    const cnt = this.have(key);
    popNumber(this, slotX, slotY - U * 12, cnt, U);
    sayNumber(cnt, this.english);
    this.mars.lookAt(slotX);
    // Pesanan lengkap: tahan ketukan berikutnya sampai pelanggan dilayani (mencegah dua kali melayani satu kucing).
    if (this.order.every(o => this.have(o.key) === o.n)){ this.busy = true; this.serving = true; this.time.delayedCall(700, () => this.serve()); }
  }

  catNo(){
    if (!this.cat) return;
    this.tweens.add({ targets: this.cat, angle: { from: -6, to: 6 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => this.cat && this.cat.setAngle(0) });
    this.mars.react("no");
  }

  tapAt(x, y){
    if (this.done) return;
    const U = unit(this).U;
    // Ketuk buah di piring: buah kembali ke keranjang (untuk membetulkan).
    const p = this.plate.slice().reverse().find(q => Math.hypot(q.img.x - x, q.img.y - y) < this.fsz * 0.6);
    if (p && !this.busy){
      this.plate.splice(this.plate.indexOf(p), 1);
      const b = this.baskets.find(k => k.f.key === p.key);
      this.tweens.add({ targets: p.img, x: b.c.x, y: b.c.y - b.bw * 0.35, duration: 320, onComplete: () => p.img.destroy() });
      sfx.soft();
      return;
    }
    sfx.soft(); ring(this, x, y, U);
  }

  serve(){
    if (this.done || !this.cat) return;
    const U = unit(this).U, cat = this.cat;
    this.busy = true;
    sfx.ding();
    if (this.bubble){ this.bubble.destroy(); this.bubble = null; }
    // Buah terbang ke pelanggan, kucing senang dan makan.
    this.plate.forEach((p, i) => this.tweens.add({ targets: p.img, x: cat.x, y: cat.y - cat.displayHeight * 0.4, scale: p.img.scale * 0.5, alpha: 0, duration: 380, delay: i * 90, ease: "Cubic.easeIn", onComplete: () => p.img.destroy() }));
    this.plate = [];
    this.time.delayedCall(400, () => {
      cat.setTexture(this.catKey + "Happy");
      sfx.yum(); this.time.delayedCall(150, () => sfx.meow());
      for (let i = 0; i < 5; i++){
        const h = this.add.text(cat.x + (Math.random() - 0.5) * U * 16, cat.y - cat.displayHeight * 0.6, "♥", { fontSize: Math.round(U * 7) + "px", color: "#FF5A8A" }).setDepth(31).setOrigin(0.5);
        this.tweens.add({ targets: h, y: h.y - U * 16, alpha: 0, duration: 900, delay: i * 120, onComplete: () => h.destroy() });
      }
      burst(this, cat.x, cat.y - cat.displayHeight * 0.5, U, COLOR.merahMuda, 10);
      speak(pick(["Terima kasih! Enak sekali!", "Hore! Pesananku pas!", "Nyam nyam! Terima kasih, pahlawan!"]));
      this.served++;
      this.dots.fill(this.served - 1, this.catKey + "Happy");
      if (!this.mars.jump(U * 6, { face: "happy", quiet: true })) this.mars.setFace("happy");
    });
    this.time.delayedCall(1800, () => {
      this.tweens.add({ targets: cat, y: this.win.y + this.win.h / 2 + cat.displayHeight * 1.1, duration: 400, ease: "Back.easeIn", onComplete: () => {
        cat.destroy(); this.cat = null;
        if (this.served >= this.P.orders) this.finish(); else this.nextCustomer();
      }});
    });
  }

  hint(){
    if (this.done || this.busy || !this.order) return;
    const o = this.order.find(x => this.have(x.key) < x.n);
    if (!o) return;
    this.sayOrder();
    if (this.P.memory && !this.bubble) this.showBubble(true);
    const b = this.baskets.find(k => k.f.key === o.key);
    if (!this.hand){ this.hand = hintHand(this, unit(this).U); this.hand.setPosition(b.c.x + unit(this).U * 2, b.c.y); this.time.delayedCall(2600, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } }); }
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / this.P.orders;
    const stars = per <= 0.34 ? 3 : per <= 1 ? 2 : 1;
    const result = per >= 1.5 ? "fail" : (per <= 0.34 ? "win" : "ok");
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 9, { face: "happy", back: false }));
    endRound(this, "dapur", stars, result, { count: this.served }, 1500);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "dapur" }); }

  ujiStatus(){ return `dapur t${this.tier} dilayani=${this.served}/${this.P.orders} salah=${this.mistakes} pesanan=${this.order ? this.order.map(o => o.n + o.key).join("+") : "-"} piring=${this.plate.length}`; }
  ujiBot(){
    if (this.done || this.busy || !this.order) return;
    if (Math.random() < 0.12) return this.add1(pick(this.baskets));
    const o = this.order.find(x => this.have(x.key) < x.n);
    if (o) this.add1(this.baskets.find(k => k.f.key === o.key));
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Dapur: { get: () => Dapur, enumerable: true } });
},
"src/missions/jejak.js": function(__exp, __req){
// Misi Jejak Pahlawan: telusuri titik-titik dengan jari. Mars ikut berjalan di jejak jari sampai ke jeruk di ujung.
// Latihan pra-menulis: garis lurus (tingkat 1), zig-zag (2), lengkung (3), bentuk (4), huruf (5, untuk usia 4+).
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick, hush, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, heroShort } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring, popNumber } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// tol: jarak jari dari jejak yang masih dihitung "di jejak" (dalam U).
const TIERS = [
  { set: "lurus", tol: 14 },
  { set: "zigzag", tol: 12 },
  { set: "lengkung", tol: 11 },
  { set: "bentuk", tol: 10 },
  { set: "huruf", tol: 9 }
];
// Level genap: versi sedikit lebih menantang dari level ganjil sebelumnya.
const STEP = P => ({ ...P, tol: P.tol - 1 });
const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const wave = (n = 40, amp = 0.25, k = 2) => Array.from({ length: n + 1 }, (_, i) => [0.05 + 0.9 * i / n, 0.5 - Math.sin(i / n * Math.PI * k) * amp]);
// Jejak dalam koordinat 0..1. square: digambar di kotak persegi (bentuk dan huruf).
const PATHS = {
  lurus: [
    { name: "garis lurus", pts: [[0.05, 0.5], [0.95, 0.5]] },
    { name: "garis turun", pts: [[0.5, 0.05], [0.5, 0.95]], square: true },
    { name: "garis miring", pts: [[0.1, 0.15], [0.9, 0.85]] },
    { name: "garis naik", pts: [[0.1, 0.85], [0.9, 0.15]] }
  ],
  zigzag: [
    { name: "zig-zag", pts: [[0.05, 0.7], [0.3, 0.3], [0.55, 0.7], [0.8, 0.3], [0.95, 0.55]] },
    { name: "tangga", pts: [[0.05, 0.85], [0.35, 0.85], [0.35, 0.5], [0.65, 0.5], [0.65, 0.15], [0.95, 0.15]] },
    { name: "gunung", pts: [[0.1, 0.85], [0.5, 0.15], [0.9, 0.85]] }
  ],
  lengkung: [
    { name: "ombak", pts: wave(40, 0.25, 2) },
    { name: "pelangi", pts: arc(0.5, 0.75, 0.42, Math.PI, Math.PI * 2) },
    // Mangkuk: dari kiri turun ke bawah lalu naik ke kanan.
    { name: "mangkuk", pts: arc(0.5, 0.25, 0.42, Math.PI, 0) }
  ],
  bentuk: [
    // Bentuk tertutup berhenti sedikit sebelum titik awal, supaya jeruk tujuan tidak tertutup Mars di awal.
    { name: "lingkaran", pts: arc(0.5, 0.5, 0.4, -Math.PI / 2, Math.PI * 1.3, 36), square: true },
    { name: "kotak", pts: [[0.15, 0.15], [0.85, 0.15], [0.85, 0.85], [0.15, 0.85], [0.15, 0.4]], square: true },
    { name: "segitiga", pts: [[0.5, 0.1], [0.9, 0.88], [0.1, 0.88], [0.36, 0.37]], square: true }
  ],
  huruf: [
    { name: "huruf L", letter: "L", pts: [[0.3, 0.1], [0.3, 0.9], [0.78, 0.9]], square: true },
    { name: "huruf M", letter: "M", pts: [[0.15, 0.9], [0.15, 0.1], [0.5, 0.6], [0.85, 0.1], [0.85, 0.9]], square: true },
    { name: "huruf U", letter: "U", pts: [[0.25, 0.1], [0.25, 0.6], ...arc(0.5, 0.6, 0.25, Math.PI, 0, 16).slice(1), [0.75, 0.1]], square: true },
    { name: "huruf Z", letter: "Z", pts: [[0.2, 0.15], [0.8, 0.15], [0.2, 0.85], [0.8, 0.85]], square: true },
    { name: "huruf W", letter: "W", pts: [[0.08, 0.15], [0.28, 0.85], [0.5, 0.4], [0.72, 0.85], [0.92, 0.15]], square: true },
    { name: "huruf S", letter: "S", pts: [...arc(0.5, 0.3, 0.2, -0.2, -Math.PI * 1.5, 18), ...arc(0.5, 0.7, 0.2, -Math.PI / 2, Math.PI * 0.95, 18).slice(1)], square: true }
  ]
};
const RAINBOW = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x6CCB5F, 0x3D8BFF, 0xA879F0];
const ROUND = 3;

class Jejak extends Phaser.Scene {
  constructor(){ super("jejak"); }

  create(){
    this.noTrail = true; // jejak kilau jari dimatikan: layar ini punya garisnya sendiri
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "jejak", TIERS, STEP);
    this.english = d.settings.english;
    this.firstTime = d.wins.jejak === 0;
    this.doneCount = 0; this.slips = 0; this.done = false; this.hand = null; this.pressing = false; this.onPath = false;
    this.talk = talker(this, 4500);
    this.queue = Phaser.Utils.Array.Shuffle(PATHS[this.P.set].slice()).slice(0, ROUND);
    while (this.queue.length < ROUND) this.queue.push(pick(PATHS[this.P.set]));
    wipeIn(this);

    // Papan gambar: kertas krem dengan kisi lembut di atas meja kayu.
    sky(this, 0xFFE7C2, 0xFFD7A0);
    const g = this.add.graphics();
    const bx0 = landscape ? U * 22 : U * 5, bx1 = W - (landscape ? U * 14 : U * 5);
    const by0 = landscape ? U * 20 : H * 0.17, by1 = landscape ? H - U * 8 : H * 0.84;
    g.fillStyle(0x2B2350, 0.12); g.fillRoundedRect(bx0 + U, by0 + U * 1.5, bx1 - bx0, by1 - by0, U * 5);
    g.fillStyle(0xFFFDF6, 1); g.fillRoundedRect(bx0, by0, bx1 - bx0, by1 - by0, U * 5);
    g.lineStyle(U * 0.3, 0xBFE3FA, 1);
    for (let x = bx0 + U * 8; x < bx1; x += U * 8) g.lineBetween(x, by0 + U * 2, x, by1 - U * 2);
    for (let y = by0 + U * 8; y < by1; y += U * 8) g.lineBetween(bx0 + U * 2, y, bx1 - U * 2, y);
    g.lineStyle(U * 0.8, COLOR.garis, 1); g.strokeRoundedRect(bx0, by0, bx1 - bx0, by1 - by0, U * 5);
    // Krayon hiasan di pojok.
    const cr = this.add.graphics();
    RAINBOW.slice(0, 4).forEach((c, i) => { cr.fillStyle(c, 1); cr.fillRoundedRect(bx1 - U * 22 + i * U * 5, by1 + U * 1.5, U * 4, U * 12, U * 1.5); });
    cr.setDepth(1);
    // Coretan lucu di pojok kertas: bergoyang, dan meletup gembira saat disentuh.
    const doodles = [[bx0 + U * 7, by0 + U * 7, 0xFFD23F, 5], [bx1 - U * 7, by0 + U * 7, 0xFF8FB1, 6], [bx0 + U * 7, by1 - U * 7, 0x8ED8FF, 8]];
    doodles.forEach(([dx, dy, col, pts], i) => {
      const d = this.add.star(dx, dy, pts, U * 1.8, U * 4, col).setStrokeStyle(U * 0.5, COLOR.garis).setDepth(1).setInteractive({ useHandCursor: true });
      this.tweens.add({ targets: d, angle: { from: -12, to: 12 }, duration: 900 + i * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      this.tweens.add({ targets: d, scale: 1.12, duration: 700 + i * 150, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      d.on("pointerdown", () => { sfx.pop(); burst(this, d.x, d.y, U, col, 8); this.tweens.add({ targets: d, scale: 1.6, duration: 120, yoyo: true }); });
    });
    const m = U * 12;
    this.box = { x0: bx0 + m, x1: bx1 - m, y0: by0 + m, y1: by1 - m };

    this.guide = this.add.graphics().setDepth(2);
    this.ink = this.add.graphics().setDepth(3);
    this.dotLayer = this.add.container(0, 0).setDepth(4);
    this.letter = text(this, 0, 0, "", U * 10, "#F3E6D3", "#F3E6D3").setDepth(1).setVisible(false);

    const mh = U * (landscape ? 16 : 14);
    this.mh = mh;
    this.mars = rig(this, heroType(this), 0, 0, mh).setDepth(10);
    this.goal = fit(this.add.image(0, 0, "fruit_jeruk"), U * 13).setDepth(9);
    this.tweens.add({ targets: this.goal, scale: this.goal.scale * 1.12, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.startRing = this.add.circle(0, 0, U * 9, 0xffffff, 0).setStrokeStyle(U * 0.8, COLOR.oranye).setDepth(8);
    this.tweens.add({ targets: this.startRing, scale: 1.5, alpha: 0, duration: 900, repeat: -1 });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.trace(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing) this.trace(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; this.onPath = false; });

    this.setPath(this.queue[0]);
    this.idle = idleHint(this, () => this.hint());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // Ubah jejak 0..1 menjadi titik-titik rapat di layar.
  setPath(def){
    const U = unit(this).U, b = this.box;
    let x0 = b.x0, y0 = b.y0, w = b.x1 - b.x0, h = b.y1 - b.y0;
    if (def.square){ const s = Math.min(w, h); x0 += (w - s) / 2; y0 += (h - s) / 2; w = h = s; }
    const way = def.pts.map(([x, y]) => [x0 + x * w, y0 + y * h]);
    const pts = [];
    const step = U * 1.5;
    for (let i = 0; i < way.length - 1; i++){
      const [ax, ay] = way[i], [bx, by] = way[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(len / step));
      for (let k = 0; k < n; k++) pts.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n });
    }
    pts.push({ x: way[way.length - 1][0], y: way[way.length - 1][1] });
    this.pts = pts; this.i = 0; this.def = def; this.active = true; this.lastSound = 0;
    // Jalur pucat lebar + titik-titik putih.
    this.guide.clear(); this.ink.clear(); this.dotLayer.removeAll(true);
    this.guide.lineStyle(this.P.tol * U * 1.3, 0xFFD9A8, 0.55); this.strokePts(this.guide, pts);
    this.dotObjs = [];
    const every = Math.max(3, Math.round(U * 6 / step));
    for (let k = 0; k < pts.length; k += every){
      const o = this.add.circle(pts[k].x, pts[k].y, U * 1.5, 0xffffff, 1).setStrokeStyle(U * 0.5, COLOR.garis);
      o.k = k; this.dotLayer.add(o); this.dotObjs.push(o);
    }
    // Panah kecil di awal menunjukkan arah.
    const a = Math.atan2(pts[Math.min(6, pts.length - 1)].y - pts[0].y, pts[Math.min(6, pts.length - 1)].x - pts[0].x);
    const arr = this.add.triangle(pts[0].x + Math.cos(a) * U * 13, pts[0].y + Math.sin(a) * U * 13, 0, -U * 2.5, U * 4, 0, 0, U * 2.5, COLOR.oranye).setAngle(Phaser.Math.RadToDeg(a)).setStrokeStyle(U * 0.4, COLOR.garis);
    this.dotLayer.add(arr);
    this.tweens.add({ targets: arr, alpha: 0.3, duration: 400, yoyo: true, repeat: -1 });
    this.arrow = arr;
    // Gelombang kecil berjalan di sepanjang titik-titik: "ikuti aku!" (hanya titik yang belum dilewati).
    if (this.waveEv) this.waveEv.remove();
    this.waveEv = this.time.addEvent({ delay: 2800, loop: true, callback: () => {
      if (this.pressing || this.done || !this.active) return;
      this.dotObjs.forEach((o, n) => { if (o.k > this.i) this.time.delayedCall(n * 45, () => o.active && this.tweens.add({ targets: o, scale: { from: 1, to: 1.7 }, duration: 110, yoyo: true, ease: "Quad.easeOut" })); });
    }});
    const end = pts[pts.length - 1];
    this.goal.setPosition(end.x, end.y).setVisible(true).setAlpha(1);
    this.placeMars(0, true);
    if (def.letter){ this.letter.setText(def.letter).setFontSize(Math.round(Math.min(w, h) * 1.1)).setPosition(x0 + w / 2, y0 + h / 2).setVisible(true); }
    else this.letter.setVisible(false);
    const say = def.letter ? `Ayo tulis ${def.name}!` : `Ikuti ${def.name}, bawa Mars ke jeruk!`;
    this.time.delayedCall(this.doneCount ? 300 : 500, () => speak(say));
    if (this.firstTime && this.doneCount === 0) this.time.delayedCall(1600, () => this.hint());
  }

  strokePts(g, pts){ g.beginPath(); g.moveTo(pts[0].x, pts[0].y); for (const p of pts) g.lineTo(p.x, p.y); g.strokePath(); }

  placeMars(i, snap){
    const p = this.pts[i], q = this.pts[Math.min(i + 4, this.pts.length - 1)];
    const x = p.x, y = p.y + this.mh * 0.45;
    if (snap){ this.mars.setPosition(x, y); this.startRing.setPosition(p.x, p.y); }
    else {
      // Super L berlari mengikuti jari dengan kakinya sendiri.
      if (this.mars.parts.armL && Math.abs(x - this.mars.x) + Math.abs(y - this.mars.y) > 1){ this.mars.runDir = Phaser.Math.Clamp((x - this.mars.x) / 8, -0.6, 0.6); this.mars.runRate = 3.4; this.mars.poseFor("run", 220); }
      this.mars.x += (x - this.mars.x) * 0.6; this.mars.y += (y - this.mars.y) * 0.6;
    }
    this.mars.homeY = this.mars.y;
    this.mars.extra.lean = Phaser.Math.Clamp((q.x - p.x) / (unit(this).U * 6) * 10, -14, 14);
  }

  trace(x, y, start){
    if (!this.active || this.done) return;
    const U = unit(this).U, tol = this.P.tol * U;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    // Cari titik terdekat di depan posisi Mars (tidak boleh melompat terlalu jauh).
    let best = -1, bd = Infinity;
    const look = Math.round(tol / (U * 1.5)) * 3;
    for (let j = this.i; j <= Math.min(this.pts.length - 1, this.i + look); j++){
      const dd = Math.hypot(this.pts[j].x - x, this.pts[j].y - y);
      if (dd < bd){ bd = dd; best = j; }
    }
    if (bd < tol){
      this.onPath = true;
      if (best > this.i) this.advance(best);
    } else if (bd > tol * 1.5){
      if (this.onPath){ this.slips++; this.onPath = false; if (this.slips % 3 === 1) this.talk("Pelan-pelan, ikuti titiknya, ya."); }
      if (start){ sfx.soft(); ring(this, x, y, U); }
    }
  }

  advance(j){
    const U = unit(this).U;
    const from = this.i;
    this.i = j;
    // Tinta pelangi di belakang Mars.
    for (let k = from; k < j; k++){
      const c = RAINBOW[Math.floor(k / 10) % RAINBOW.length];
      this.ink.lineStyle(U * 3.2, c, 1);
      this.ink.lineBetween(this.pts[k].x, this.pts[k].y, this.pts[k + 1].x, this.pts[k + 1].y);
    }
    for (const o of this.dotObjs) if (!o.lit && o.k <= j){
      o.lit = true;
      o.setFillStyle(RAINBOW[Math.floor(o.k / 10) % RAINBOW.length], 1);
      this.tweens.killTweensOf(o); this.tweens.add({ targets: o, scale: { from: 1, to: 1.8 }, duration: 120, yoyo: true });
    }
    if (this.arrow && j > 4){ this.arrow.destroy(); this.arrow = null; this.startRing.setVisible(false); }
    const prog = j / (this.pts.length - 1);
    if (this.time.now - this.lastSound > 90){ this.lastSound = this.time.now; sfx.trace(prog); }
    // Bintang kecil berkilau di jari.
    if (Math.random() < 0.5){
      const p = this.pts[j];
      const s = this.add.star(p.x, p.y, 5, U * 0.7, U * 1.6, 0xFFD23F).setDepth(12);
      this.tweens.add({ targets: s, y: s.y - U * 5, x: s.x + (Math.random() - 0.5) * U * 6, alpha: 0, angle: 120, duration: 500, onComplete: () => s.destroy() });
    }
    this.placeMars(j, false);
    if (j >= this.pts.length - 1) this.complete();
  }

  complete(){
    const U = unit(this).U;
    this.active = false; this.pressing = false;
    this.doneCount++;
    const end = this.pts[this.pts.length - 1];
    this.placeMars(this.pts.length - 1, true);
    sfx.star(); this.time.delayedCall(120, () => sfx.yum());
    burst(this, end.x, end.y, U, COLOR.oranye, 14);
    ring(this, end.x, end.y, U, COLOR.kuning, 6);
    this.tweens.add({ targets: this.goal, scale: 0.01, duration: 250, ease: "Back.easeIn" });
    popNumber(this, end.x, end.y - U * 14, this.doneCount, U);
    this.dots.fill(this.doneCount - 1);
    this.mars.jump(U * 6, { face: "happy" });
    // Jejak yang selesai berkilau sekali dari awal ke akhir.
    this.dotObjs.forEach((o, i) => this.tweens.add({ targets: o, scale: 1.6, duration: 120, yoyo: true, delay: i * 25 }));
    const line = this.def.letter ? `Hebat! Kamu menulis ${this.def.name}!` : pick([`Hore! ${heroShort(this)} dapat jeruk!`, "Pintar! Jejaknya pas sekali!", "Keren! Garisnya rapi!"]);
    speak(line);
    if (this.doneCount >= ROUND) return this.time.delayedCall(900, () => this.finish());
    this.time.delayedCall(1900, () => { if (!this.done) this.setPath(this.queue[this.doneCount]); });
  }

  hint(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    this.talk(this.def.letter ? `Ikuti titiknya untuk ${this.def.name}.` : `Taruh jari di ${heroShort(this)}, lalu geser mengikuti titik!`, { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const pts = this.pts, i0 = this.i, i1 = Math.min(pts.length - 1, this.i + 30);
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: 1600, repeat: 1, onUpdate: () => {
      if (!this.hand) return;
      const p = pts[Math.round(i0 + (i1 - i0) * o.t)];
      this.hand.setPosition(p.x + U * 2, p.y + U * 2);
    }, onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.slips / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per >= 5 ? "fail" : per <= 1.5 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(300, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "jejak", stars, result, { count: this.doneCount, set: this.P.set }, 1500);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "jejak" }); }

  ujiStatus(){ return `jejak t${this.tier} ${this.def ? this.def.name : ""} selesai=${this.doneCount}/${ROUND} titik=${this.i}/${this.pts ? this.pts.length - 1 : 0} meleset=${this.slips}`; }
  ujiBot(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    // Jari "balita": bergerak maju sepanjang jejak dengan sedikit goyang, kadang keluar jalur.
    const j = Math.min(this.pts.length - 1, this.i + 8), p = this.pts[j];
    const off = Math.random() < 0.1 ? U * 20 : U * 3;
    this.trace(this.pts[this.i].x, this.pts[this.i].y, true);
    this.trace(p.x + (Math.random() - 0.5) * off, p.y + (Math.random() - 0.5) * off, false);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Jejak: { get: () => Jejak, enumerable: true } });
},
"src/missions/tiru.js": function(__exp, __req){
// Misi Tiru Gerakan Super L: Super L menari di panggung mengikuti ketukan (lompat, jongkok, ke kiri, ke kanan, tepuk tangan).
// Setiap gerakan muncul sebagai kartu bergambar pose Super L (lompat, jongkok, lambai, putar, tepuk); di mode Jagoan kartunya
// berupa panah yang lebih abstrak. Lalu giliran anak: ketuk tombol bergambar pose atau geser layar,
// dan Mars meniru apa yang anak lakukan. Gerakan yang pas dengan ketukan mendapat kilau "Pas!".
// Tidak ada gagal: gerakan yang keliru membuat Mars tersandung lucu, kartu yang benar berkedip sebagai petunjuk, lalu anak mencoba lagi.
// Level tinggi: urutan lebih panjang, ketukan lebih cepat, dan kartu ditutup lagi setelah Super L selesai (harus diingat).
const { unit, sky, COLOR, burst, hintHand, onResize, text } = __req("src/core/ui.js");
const { sfx, speak, pick } = __req("src/core/audio.js");
const { data, setupLevel, modeOf } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, popNumber, sparkle, ring, dust } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { wearHat } = __req("src/core/hats.js");
const { isKidHero } = __req("src/core/hero.js");
const { isDuo, turnMarker, starPile, duoEndLine, DUO_NAMES } = __req("src/core/duo.js");

const TIERS = [
  { moves: ["up", "clap"], len: 2, beat: 820, rounds: 3, hide: false },
  { moves: ["up", "down", "clap"], len: 3, beat: 760, rounds: 4, hide: false },
  { moves: ["up", "down", "left", "right"], len: 3, beat: 700, rounds: 4, hide: false },
  { moves: ["up", "down", "left", "right", "clap"], len: 4, beat: 650, rounds: 4, hide: true },
  { moves: ["up", "down", "left", "right", "clap"], len: 5, beat: 600, rounds: 5, hide: true }
];
const STEP = P => ({ ...P, len: Math.min(6, P.len + 1) });
const L = COLOR.garis;
const MOVE = {
  up:    { name: "Lompat!", col: 0xFFD23F, note: 5 },
  down:  { name: "Jongkok!", col: 0x5BC0F8, note: 1 },
  left:  { name: "Ke kiri!", col: 0x7ED36B, note: 3 },
  right: { name: "Ke kanan!", col: 0xFF8FB1, note: 4 },
  clap:  { name: "Tepuk!", col: 0xFF8A1F, note: 6 }
};
// Mode biasa: kiri dan kanan menjadi gerakan pose yang mudah dikenali anak kecil.
const POSE_NAME = { up: "Lompat!", down: "Jongkok!", left: "Lambai!", right: "Putar!", clap: "Tepuk!" };

// Gambar pose Super L untuk kartu dan tombol: tokoh sungguhan dipotret sekali ke tekstur (tiruPose_<gerak>).
const POSE = {
  up:    { aL: 155, aR: -155, lL: 0.45, lR: 0.45, rL: -14, rR: 14, tilt: 0, sy: 1, dy: -0.08 },
  down:  { aL: 78, aR: -78, lL: 0.42, lR: 0.42, rL: -10, rR: 10, tilt: 0, sy: 0.8, dy: 0 },
  left:  { aL: 10, aR: -150, lL: 0, lR: 0, rL: 0, rR: 0, tilt: 5, sy: 1, dy: 0 },
  right: { aL: 150, aR: -25, lL: 0, lR: 0.25, rL: 0, rR: 6, tilt: -7, sy: 1, dy: 0 },
  clap:  { aL: 128, aR: -128, lL: 0, lR: 0, rL: -4, rR: 4, tilt: 0, sy: 1, dy: 0 }
};
function poseTextures(scene){
  const S = 200;
  for (const m in POSE){
    const key = "tiruPose_" + m;
    if (scene.textures.exists(key)) continue;
    const P = POSE[m], c = rig(scene, "kid", 0, 0, S * 0.7, "happy", { plain: true }), p = c.parts;
    c.fidget = false;
    p.armL.angle = P.aL; p.armR.angle = P.aR; p.legL.angle = P.rL; p.legR.angle = P.rR;
    p.legL.scaleY = p.legL.bs * (1 - P.lL); p.legR.scaleY = p.legR.bs * (1 - P.lR);
    c.angle = P.tilt; c.scaleY = c.base * P.sy; c.scaleX = c.base * (P.sy < 1 ? 1.08 : 1);
    const dt = scene.textures.addDynamicTexture(key, S, S);
    const fx = scene.add.graphics(), cx = S / 2, fy = S * 0.9 + P.dy * S;
    fx.lineStyle(S * 0.03, 0xffffff, 1);
    if (m === "up"){ fx.lineBetween(cx - S * 0.12, S * 0.97, cx - S * 0.08, S * 0.9); fx.lineBetween(cx + S * 0.12, S * 0.97, cx + S * 0.08, S * 0.9); }
    if (m === "down"){ fx.lineBetween(cx - S * 0.36, S * 0.5, cx - S * 0.36, S * 0.66); fx.lineBetween(cx + S * 0.36, S * 0.5, cx + S * 0.36, S * 0.66); }
    if (m === "left"){ for (const k of [0, 1]){ fx.beginPath(); fx.arc(cx + S * 0.2, S * 0.2, S * (0.09 + k * 0.07), -1.9, -0.6, false); fx.strokePath(); } }
    if (m === "right"){ fx.beginPath(); fx.arc(cx, S * 0.55, S * 0.4, 0.3, 2.8, false); fx.strokePath(); fx.fillStyle(0xffffff, 1); fx.fillTriangle(cx - S * 0.36, S * 0.68, cx - S * 0.43, S * 0.56, cx - S * 0.28, S * 0.58); }
    if (m === "clap"){ for (const a of [-0.7, 0, 0.7]) fx.lineBetween(cx + Math.sin(a) * S * 0.2, S * 0.1 - Math.cos(a) * S * 0.02 + S * 0.06, cx + Math.sin(a) * S * 0.3, S * 0.02 + S * 0.06 - Math.cos(a) * S * 0.05); }
    dt.draw(c, cx, fy);
    dt.draw(fx, 0, 0);
    c.destroy(); fx.destroy();
  }
}

// Urutan gerakan untuk satu ronde: tidak ada gerakan sama tiga kali berturut-turut.
function makeSeq(P, rnd = Math.random){
  const out = [];
  while (out.length < P.len){
    const m = P.moves[Math.floor(rnd() * P.moves.length)];
    if (out.length >= 2 && out[out.length - 1] === m && out[out.length - 2] === m) continue;
    out.push(m);
  }
  return out;
}

// Gambar ikon gerakan (panah atau tangan bertepuk) pada Graphics, di tengah (0,0), ukuran r.
function drawIcon(g, kind, r){
  g.fillStyle(0xffffff, 1); g.lineStyle(Math.max(2, r * 0.12), L, 1);
  if (kind === "clap"){
    for (const s of [-1, 1]){
      g.fillRoundedRect(s * r * 0.08 - (s < 0 ? r * 0.42 : 0), -r * 0.5, r * 0.42, r * 0.85, r * 0.18);
      g.strokeRoundedRect(s * r * 0.08 - (s < 0 ? r * 0.42 : 0), -r * 0.5, r * 0.42, r * 0.85, r * 0.18);
    }
    g.lineStyle(Math.max(2, r * 0.1), 0xffffff, 1);
    for (const a of [-0.6, 0, 0.6]) g.lineBetween(Math.sin(a) * r * 0.62, -r * 0.62 - Math.cos(a) * r * 0.05, Math.sin(a) * r * 0.85, -r * 0.62 - Math.cos(a) * r * 0.25);
    return;
  }
  const rot = { up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[kind];
  const P = [[0, -0.62], [0.55, -0.02], [0.22, -0.02], [0.22, 0.6], [-0.22, 0.6], [-0.22, -0.02], [-0.55, -0.02]]
    .map(([x, y]) => ({ x: (x * Math.cos(rot) - y * Math.sin(rot)) * r, y: (x * Math.sin(rot) + y * Math.cos(rot)) * r }));
  g.fillPoints(P, true); g.strokePoints(P, true);
}

// Ikon gerakan sesuai mode: gambar pose Super L (biasa) atau panah (Jagoan). Hasilnya objek yang ditaruh di wadah.
function iconFor(scene, kind, r, arrows){
  if (arrows){ const g = scene.add.graphics(); drawIcon(g, kind, r); return g; }
  const img = scene.add.image(0, 0, "tiruPose_" + kind);
  img.setScale(r * 3.1 / img.width);
  return img;
}

// Latar tombol berbeda tiap gerakan (selain warnanya), supaya anak yang belum kenal warna pun bisa membedakan:
// lompat = sinar ke atas, jongkok = garis mendatar, lambai = gelombang, putar = pusaran, tepuk = bintik bintang.
function movePattern(g, m, r){
  g.lineStyle(Math.max(2, r * 0.07), 0xffffff, 0.32); g.fillStyle(0xffffff, 0.3);
  if (m === "up") for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) g.lineBetween(Math.sin(a) * r * 0.25, r * 0.85, Math.sin(a) * r * 0.85, r * 0.85 - Math.cos(a) * r * 1.55);
  else if (m === "down") for (let y = -0.55; y <= 0.75; y += 0.32) g.lineBetween(-r * 0.78, y * r, r * 0.78, y * r);
  else if (m === "left") for (let y = -0.5; y <= 0.7; y += 0.4){ g.beginPath(); for (let x = -0.78; x <= 0.781; x += 0.06){ const yy = (y + Math.sin(x * 7) * 0.09) * r; x === -0.78 ? g.moveTo(x * r, yy) : g.lineTo(x * r, yy); } g.strokePath(); }
  else if (m === "right"){ g.beginPath(); for (let t = 0; t < 15; t += 0.25){ const rad = r * 0.06 * t, x = Math.cos(t) * rad, y = Math.sin(t) * rad; if (Math.abs(x) > r * 0.8 || Math.abs(y) > r * 0.8) break; t === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.strokePath(); }
  else for (const [x, y] of [[-0.6, -0.55], [0.55, -0.6], [-0.65, 0.5], [0.6, 0.55], [0, -0.75], [-0.1, 0.72], [0.7, 0], [-0.72, 0]]) g.fillCircle(x * r, y * r, r * 0.08);
}

const P0 = scene => scene.P;

class Tiru extends Phaser.Scene {
  constructor(){ super("tiru"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "tiru", TIERS, STEP);
    this.firstTime = d.wins.tiru === 0;
    this.__bot = null; this.leaving = false; this.metro = null; this.cardPulse = null; this.cards = null;
    this.round = 0; this.mistakes = 0; this.onBeat = 0; this.done = false; this.turn = false; this.busy = true; this.hand = null;
    this.talk = talker(this, 3000);
    // Mode Jagoan memakai panah (lebih abstrak); mode lain memakai gambar pose yang langsung dikenali.
    this.arrows = modeOf(this.game) === "jagoan";
    poseTextures(this);
    this.moveName = m => this.arrows ? MOVE[m].name : POSE_NAME[m];
    wipeIn(this);

    // Panggung: langit senja ungu, lampu sorot yang bergoyang, lantai papan, tirai di kiri dan kanan.
    sky(this, 0x7A5CC9, 0xFFB5CB);
    const floorY = this.floorY = H * (landscape ? 0.62 : 0.5);
    const g = this.add.graphics();
    g.fillStyle(0xC98B52, 1); g.fillRect(0, floorY, W, H);
    g.fillStyle(0xB5703A, 1); for (let y = floorY + U * 4; y < H; y += U * 6) g.fillRect(0, y, W, U * 0.6);
    g.fillStyle(0xE8A66B, 1); g.fillRect(0, floorY, W, U * 2.2);
    g.lineStyle(U * 0.6, L, 1); g.lineBetween(0, floorY, W, floorY);
    for (const s of [0, 1]){
      const cg = this.add.graphics().setDepth(2), x0 = s ? W : 0, dir = s ? -1 : 1;
      cg.fillStyle(0xE0414F, 1);
      cg.beginPath(); cg.moveTo(x0, 0); cg.lineTo(x0 + dir * W * 0.14, 0); cg.lineTo(x0 + dir * W * 0.06, floorY * 0.7); cg.lineTo(x0 + dir * W * 0.1, floorY + U * 2); cg.lineTo(x0, floorY + U * 2); cg.closePath(); cg.fillPath();
      cg.lineStyle(U * 0.5, L, 1); cg.strokePath();
      cg.lineStyle(U * 0.4, 0xB02A3A, 1); for (let k = 1; k < 4; k++) cg.lineBetween(x0 + dir * W * 0.035 * k, 0, x0 + dir * W * 0.02 * k, floorY);
    }
    const spot = (x, col, ph) => {
      const sp = this.add.graphics().setPosition(x, -U * 2).setDepth(1).setAlpha(0.32);
      sp.fillStyle(col, 1); sp.fillTriangle(0, 0, -W * 0.13, floorY + U * 4, W * 0.13, floorY + U * 4);
      this.tweens.add({ targets: sp, angle: { from: -14, to: 14 }, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: ph });
      return sp;
    };
    this.spots = [spot(W * 0.3, 0xFFF4A0, 0), spot(W * 0.7, 0xA0E8FF, 900)];
    // Bintang kecil di langit berkedip mengikuti irama.
    this.twk = [];
    for (let i = 0; i < 9; i++){ const t = this.add.star(W * (0.15 + Math.random() * 0.7), floorY * (0.08 + Math.random() * 0.4), 5, U * 0.6, U * 1.4, 0xffffff).setAlpha(0.6); this.twk.push(t); }

    // Super L di kiri memperagakan; Mars di kanan meniru gerakan anak.
    const h = Math.min(floorY * 0.62, W * (landscape ? 0.2 : 0.34));
    this.lx = W * (landscape ? 0.36 : 0.3); this.mx = W * (landscape ? 0.64 : 0.7);
    this.kid = rig(this, "kid", this.lx, floorY + U * 1.5, h).setDepth(10);
    this.mars = rig(this, "mars", this.mx, floorY + U * 1.5, h * 0.95).setDepth(10);
    this.kid.fidget = this.mars.fidget = false;
    this.kid.lookAt(this.mx); this.mars.lookAt(this.lx);
    if (isKidHero(this)) wearHat(this, this.kid); else wearHat(this, this.mars);
    // Mode berdua: Super L (anak) dan Mars (Ayah atau Ibu) bergantian jadi pemimpin tarian. Pemimpin mengetuk gerakan,
    // yang lain menirunya. Setiap gerakan yang ditiru dengan benar menambah bintang di tumpukan peniru.
    this.duo = isDuo(this, "tiru");
    this.rounds = this.duo ? Math.max(2, Math.ceil(P0(this).rounds / 2) * 2) : P0(this).rounds;
    this.tagL = text(this, this.lx, floorY + U * 6, "Super L", U * 4, "#FFD23F").setDepth(11);
    this.tagM = text(this, this.mx, floorY + U * 6, this.duo ? "Mars" : "Kamu + Mars", U * 4, "#ffffff").setDepth(11);
    if (this.duo){
      this.score = [0, 0];
      this.marker = turnMarker(this, U);
      const py = floorY - h * 1.35;
      this.piles = [starPile(this, this.lx - h * 0.62, Math.max(U * 22, py), U, DUO_NAMES[0], "#FFD23F", -1), starPile(this, this.mx + h * 0.62, Math.max(U * 22, py), U, DUO_NAMES[1], "#FF8A1F", 1)];
      this.piles.forEach(p => p.setScale(0.8));
    }

    // Kartu gerakan di tengah, tombol besar di bawah.
    const P = this.P;
    // Layar mendatar: kartu melayang di atas kepala tokoh (lantai terlalu sempit). Layar tegak: kartu di lantai.
    const headTop = floorY - h * 1.12;
    if (landscape){ this.cardMax = Math.max(U * 8, (headTop - U * 16) * 0.9); this.cardY = (U * 16 + headTop) / 2 + U; }
    else { this.cardMax = U * 13; this.cardY = floorY + (H - floorY) * 0.32; }
    this.btnY = H - Math.min(U * 15, (H - floorY) * 0.28);
    this.buttons = this.makeButtons(P.moves);

    this.dots = progressDots(this, this.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5500);

    // Geser di panggung = gerakan. Ketuk singkat = tepuk (kalau tepuk dipakai di level ini).
    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.swipe0 = { x: p.x, y: p.y, t: this.time.now }; });
    this.input.on("pointerup", p => {
      const s = this.swipe0; this.swipe0 = null;
      if (!s || !this.turn) return;
      const dx = p.x - s.x, dy = p.y - s.y, dist = Math.hypot(dx, dy);
      if (dist > U * 7) this.input2(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
      else if (P.moves.includes("clap") && this.time.now - s.t < 400) this.input2("clap");
    });

    this.time.delayedCall(700, () => {
      if (this.duo) speak("Main berdua! Pemimpin mengetuk gerakan, yang lain meniru. Super L memimpin duluan!");
      else speak(this.firstTime ? "Lihat Super L menari! Lalu tiru gerakannya. Geser layar atau ketuk tombolnya!" : pick(["Ayo menari bersama Super L!", "Siap? Lihat dan tiru!"]));
      this.time.delayedCall(this.duo ? 4200 : this.firstTime ? 3600 : 1800, () => this.newRound());
    });
    onResize(this, () => this.scene.restart());
  }

  makeButtons(moves){
    const { W, H, U, landscape } = unit(this);
    const n = moves.length, gap = Math.min(U * 23, (W - U * 8) / n);
    // Tombol sebesar mungkin: dibatasi lebar layar, dan (layar tegak) ruang antara kartu dan tepi bawah.
    const room = landscape ? (H - this.floorY) * 0.42 : (H - (this.cardY + this.cardMax * 0.6) - U * 3) / 2.25;
    const r = Math.max(U * 6, Math.min(U * 10.5, gap * 0.45, room));
    this.btnY = Math.min(this.btnY, H - r * 1.12 - U * 2);
    return moves.map((m, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * gap;
      const b = this.add.container(x, this.btnY).setDepth(30);
      const bg = this.add.graphics(), rr = r * 0.42;
      bg.fillStyle(L, 0.22); bg.fillRoundedRect(-r, -r + U * 0.9, r * 2, r * 2, rr);
      bg.fillStyle(MOVE[m].col, 1); bg.fillRoundedRect(-r, -r, r * 2, r * 2, rr);
      if (!this.arrows) movePattern(bg, m, r);
      bg.lineStyle(U * 0.7, L, 1); bg.strokeRoundedRect(-r, -r, r * 2, r * 2, rr);
      bg.fillStyle(0xffffff, 0.35); bg.fillEllipse(-r * 0.4, -r * 0.66, r * 0.8, r * 0.22);
      // Gambar pose di dalam "pemegang", supaya goyangan diam dan gerakan saat disentuh tidak saling menimpa.
      const hold = this.add.container(0, this.arrows ? 0 : r * 0.02);
      const ic = iconFor(this, m, this.arrows ? r * 0.6 : r * 0.86, this.arrows);
      hold.add(ic);
      b.add([bg, hold]); b.r = r; b.move = m; b.ic = ic; b.hold = hold;
      // Gambar pose di tombol bergoyang pelan bergantian, seperti sedang menari.
      if (!this.arrows) this.tweens.add({ targets: ic, angle: { from: -6, to: 6 }, duration: 700 + i * 90, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      b.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
      b.on("pointerdown", () => {
        this.tweens.add({ targets: b, scale: 0.88, duration: 70, yoyo: true });
        this.miniMove(b);
        if (!this.turn){
          // Bukan giliran anak: Super L di panggung memperagakan gerakan tombol itu (kecuali saat sedang memberi contoh).
          if (!this.busy && !this.duo && !this.done && !this.kid.jumping) this.perform(this.kid, m, this.lx);
          return;
        }
        this.input2(m);
      });
      return b;
    });
  }

  // Super L kecil di tombol ikut memperagakan gerakannya.
  miniMove(b){
    const h = b.hold, r = b.r, m = b.move;
    this.tweens.killTweensOf(h); h.setPosition(0, this.arrows ? 0 : r * 0.02).setScale(1).setAngle(0);
    if (this.arrows) return this.tweens.add({ targets: h, scale: 1.2, duration: 100, yoyo: true });
    if (m === "up") this.tweens.add({ targets: h, y: h.y - r * 0.32, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    else if (m === "down") this.tweens.add({ targets: h, scaleY: 0.72, scaleX: 1.15, y: h.y + r * 0.12, duration: 110, yoyo: true, hold: 90, ease: "Quad.easeOut" });
    else if (m === "left") this.tweens.add({ targets: h, angle: { from: -16, to: 16 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => h.setAngle(0) });
    else if (m === "right") this.tweens.chain({ targets: h, tweens: [{ scaleX: -1, duration: 100 }, { scaleX: 1, duration: 100 }, { scaleX: -1, duration: 100 }, { scaleX: 1, duration: 110, ease: "Back.easeOut" }] });
    else {
      this.tweens.add({ targets: h, scale: 1.18, duration: 80, yoyo: true, repeat: 1 });
      burst(this, b.x, b.y - r * 0.5, unit(this).U * 0.7, 0xffffff, 5);
    }
  }

  // Kartu kosong sebanyak gerakan di ronde ini.
  makeCards(n){
    const { W, U } = unit(this);
    if (this.cards) this.cards.forEach(c => c.destroy());
    const gap = Math.min(U * 15, (W - U * 12) / n), sz = Math.min(gap * 0.82, this.cardMax);
    this.cards = Array.from({ length: n }, (_, i) => {
      const c = this.add.container(W / 2 + (i - (n - 1) / 2) * gap, this.cardY).setDepth(25);
      const bg = this.add.graphics(), q = text(this, 0, 0, "?", sz * 0.5, "#ffffff");
      c.add([bg, q]); c.bg = bg; c.ic = null; c.q = q; c.sz = sz;
      c.paint = (move, state) => {
        bg.clear(); if (c.ic){ c.ic.destroy(); c.ic = null; }
        const col = state === "ok" ? 0x7ED36B : move ? MOVE[move].col : 0xffffff;
        bg.fillStyle(L, 0.2); bg.fillRoundedRect(-sz / 2 + U * 0.5, -sz / 2 + U * 0.8, sz, sz, sz * 0.2);
        bg.fillStyle(col, move || state === "ok" ? 1 : 0.55); bg.fillRoundedRect(-sz / 2, -sz / 2, sz, sz, sz * 0.2);
        bg.lineStyle(U * 0.6, L, 1); bg.strokeRoundedRect(-sz / 2, -sz / 2, sz, sz, sz * 0.2);
        q.setVisible(!move);
        if (move){ c.ic = iconFor(this, move, this.arrows ? sz * 0.32 : sz * 0.46, this.arrows); c.add(c.ic); }
      };
      c.paint(null);
      c.setScale(0); this.tweens.add({ targets: c, scale: 1, duration: 300, delay: i * 70, ease: "Back.easeOut" });
      return c;
    });
  }

  newRound(){
    if (this.done) return;
    if (this.duo) return this.duoRound();
    this.seq = makeSeq(this.P);
    this.pos = 0; this.turn = false; this.busy = true;
    this.makeCards(this.seq.length);
    this.tagL.setColor("#FFD23F"); this.tagM.setColor("#ffffff");
    this.talk(pick(["Lihat Super L!", "Perhatikan, ya!", "Lihat baik-baik!"]), { force: true });
    // Super L memperagakan gerakan satu per satu tepat di ketukan; kartunya terbuka bersamaan.
    const beat = this.P.beat, t0 = 900;
    this.seq.forEach((m, i) => this.time.delayedCall(t0 + i * beat, () => {
      if (this.done) return;
      this.tick(true);
      this.perform(this.kid, m, this.lx);
      const c = this.cards[i]; c.paint(m); this.tweens.add({ targets: c, scale: 1.2, duration: 110, yoyo: true });
    }));
    this.time.delayedCall(t0 + this.seq.length * beat + 250, () => {
      if (this.done) return;
      // Level tinggi: kartu ditutup lagi, anak harus mengingat urutannya.
      if (this.P.hide) this.cards.forEach((c, i) => this.time.delayedCall(i * 60, () => { c.paint(null); this.tweens.add({ targets: c, scaleX: 0, duration: 90, yoyo: true }); }));
      this.kid.lookAt(this.mx);
      this.tagL.setColor("#ffffff"); this.tagM.setColor("#FFD23F");
      this.talk(this.P.hide ? "Ingat urutannya? Giliranmu!" : "Giliranmu! Tiru Super L!", { force: true });
      this.turn = true; this.busy = false; this.turnStart = this.time.now;
      this.idle.poke();
      // Ketukan tetap berbunyi pelan selama giliran anak, untuk irama.
      if (this.metro) this.metro.remove();
      this.metro = this.time.addEvent({ delay: beat, loop: true, callback: () => this.tick(false) });
      this.lastBeat = this.time.now;
      this.pulseCard();
    });
  }

  // Ketukan irama: lampu dan bintang berdenyut, bunyi tik.
  tick(loud){
    this.lastBeat = this.time.now;
    if (loud) sfx.tick();
    this.twk.forEach((t, i) => { if ((i + this.round) % 2 === (this.beatN = (this.beatN || 0) + 1) % 2) this.tweens.add({ targets: t, scale: 1.8, alpha: 1, duration: 90, yoyo: true }); });
    this.spots.forEach(s => this.tweens.add({ targets: s, alpha: 0.5, duration: 90, yoyo: true }));
  }

  // Tokoh melakukan satu gerakan.
  perform(c, m, homeX){
    const { U } = unit(this), h = c.rigH, limbs = !!c.parts.armL;
    sfx.count(MOVE[m].note);
    this.tweens.killTweensOf(c); this.tweens.killTweensOf(c.extra);
    c.setScale(c.base); c.y = c.homeY; c.x = homeX; c.extra.lean = 0; c.jumping = false;
    if (m === "up"){ c.jump(h * 0.32, { face: "happy", up: 200, down: 170 }); }
    else if (m === "down"){
      c.setFace("happy"); if (limbs) c.poseFor("ready", 420);
      this.tweens.add({ targets: c, scaleY: c.base * 0.72, scaleX: c.base * 1.15, duration: 120, yoyo: true, hold: 160, ease: "Quad.easeOut" });
      dust(this, c.x, c.y, h * 0.8, 4); sfx.thud();
    } else if (!this.arrows && m === "left"){
      // Lambai: Super L melambai dengan tangan tinggi; Mars (tanpa tangan) memiringkan badan kiri-kanan sambil mengibas ekor.
      c.setFace("happy"); sfx.chirp();
      if (limbs) c.poseFor("wave", 650);
      else { c.wag = 3; this.time.delayedCall(650, () => { if (c.active) c.wag = 1; }); this.tweens.add({ targets: c.extra, lean: { from: -12, to: 12 }, duration: 160, yoyo: true, repeat: 1, onComplete: () => { c.extra.lean = 0; } }); }
      this.tweens.add({ targets: c, y: c.homeY - h * 0.06, duration: 150, yoyo: true, ease: "Quad.easeOut" });
    } else if (!this.arrows && m === "right"){
      // Putar: berbalik dua kali (balik badan) sambil sedikit melayang.
      const s0 = c.base; sfx.whoosh(); c.setFace("happy");
      if (limbs){ c.discoSide = 1; c.poseFor("disco", 520); }
      this.tweens.chain({ targets: c, tweens: [
        { scaleX: -s0, duration: 110, ease: "Sine.easeInOut" }, { scaleX: s0, duration: 110, ease: "Sine.easeInOut" },
        { scaleX: -s0, duration: 110, ease: "Sine.easeInOut" }, { scaleX: s0, duration: 130, ease: "Back.easeOut" }
      ]});
      this.tweens.add({ targets: c, y: c.homeY - h * 0.12, duration: 230, yoyo: true, ease: "Quad.easeOut" });
      ring(this, c.x, c.y - h * 0.45, U, 0xA0E8FF, 3);
    } else if (m === "left" || m === "right"){
      const dir = m === "left" ? -1 : 1;
      c.setFace("happy"); if (limbs){ c.setPose("run", dir); this.time.delayedCall(380, () => c.active && c.setPose("idle", 0)); }
      this.tweens.add({ targets: c, x: homeX + dir * h * 0.3, duration: 170, yoyo: true, hold: 60, ease: "Quad.easeOut" });
      this.tweens.add({ targets: c.extra, lean: dir * 14, duration: 170, yoyo: true, hold: 60 });
      sfx.whoosh();
    } else {
      c.setFace("happy"); if (limbs) c.poseFor("cheer", 450);
      sfx.snap(); this.time.delayedCall(120, () => sfx.snap());
      sparkle(this, c, 5);
      ring(this, c.x, c.y - h * 0.6, unit(this).U, 0xFFD23F, 3);
    }
    this.time.delayedCall(560, () => { if (c.active && !c.jumping) c.setFace(c.restFace); });
  }

  // ---------- mode berdua ----------
  side(p){ return p ? { c: this.mars, x: this.mx, tag: this.tagM } : { c: this.kid, x: this.lx, tag: this.tagL }; }
  duoRound(){
    this.leader = this.round % 2;
    this.phase = "lead"; this.seq = []; this.pos = 0;
    const L = this.side(this.leader), F = this.side(1 - this.leader);
    this.makeCards(this.P.len);
    L.c.lookAt(F.x); F.c.lookAt(L.x);
    this.tagL.setColor(this.leader ? "#ffffff" : "#FFD23F"); this.tagM.setColor(this.leader ? "#FFD23F" : "#ffffff");
    this.marker.to(L.c);
    L.c.jump(L.c.rigH * 0.15, { face: "happy", quiet: true });
    this.talk(`${DUO_NAMES[this.leader]} memimpin! Ketuk ${this.P.len} gerakan.`, { force: true });
    this.turn = true; this.busy = false; this.idle.poke();
    if (this.metro) this.metro.remove();
    this.metro = this.time.addEvent({ delay: this.P.beat, loop: true, callback: () => this.tick(false) });
    this.pulseCard();
  }
  duoInput(m){
    const { U } = unit(this), card = this.cards[this.pos];
    if (this.phase === "lead"){
      const L = this.side(this.leader);
      this.seq.push(m);
      this.perform(L.c, m, L.x);
      card.paint(m); this.tweens.add({ targets: card, scale: 1.2, duration: 110, yoyo: true });
      this.pos++;
      if (this.pos < this.P.len) return this.pulseCard();
      // Tarian selesai dibuat: giliran yang lain meniru.
      this.turn = false; this.busy = true;
      if (this.cardPulse){ this.cardPulse.stop(); this.cardPulse = null; this.cards.forEach(c => c.setScale(1)); }
      this.time.delayedCall(700, () => {
        if (this.done) return;
        const F = this.side(1 - this.leader);
        if (this.P.hide) this.cards.forEach((c, i) => this.time.delayedCall(i * 60, () => { c.paint(null); this.tweens.add({ targets: c, scaleX: 0, duration: 90, yoyo: true }); }));
        this.phase = "copy"; this.pos = 0;
        this.tagL.setColor(this.leader ? "#FFD23F" : "#ffffff"); this.tagM.setColor(this.leader ? "#ffffff" : "#FFD23F");
        this.marker.to(F.c);
        this.talk(`Sekarang ${DUO_NAMES[1 - this.leader]} meniru!`, { force: true });
        this.turn = true; this.busy = false; this.idle.poke();
        this.pulseCard();
      });
      return;
    }
    const F = this.side(1 - this.leader), want = this.seq[this.pos];
    this.perform(F.c, m, F.x);
    if (m === want){
      card.paint(m, "ok");
      this.tweens.add({ targets: card, scale: 1.25, duration: 120, yoyo: true });
      popNumber(this, (this.lx + this.mx) / 2, this.floorY - U * 5, this.pos + 1, U);
      const pile = this.piles[1 - this.leader];
      this.score[1 - this.leader]++;
      pile.add1(card.x, card.y);
      this.pos++;
      if (this.pos >= this.seq.length) this.roundDone();
      else this.pulseCard();
    } else {
      this.mistakes++;
      this.events.emit("miss");
      this.time.delayedCall(200, () => F.c.react("oops"));
      card.paint(want);
      this.tweens.add({ targets: card, x: card.x + U, duration: 50, yoyo: true, repeat: 3 });
      this.talk(pick(["Hampir! ", "Ups! ", "Coba lagi! "]) + this.moveName(want), { force: true });
      this.flashButton(want);
    }
  }

  input2(m){
    if (!this.turn || this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.duo) return this.duoInput(m);
    const { U } = unit(this), want = this.seq[this.pos], card = this.cards[this.pos];
    this.perform(this.mars, m, this.mx);
    if (m === want){
      // Pas dengan ketukan (dekat ketukan sebelumnya atau berikutnya): kilau ekstra.
      const ph = (this.time.now - this.lastBeat) % this.P.beat, near = Math.min(ph, this.P.beat - ph) < 190;
      card.paint(m, "ok");
      this.tweens.add({ targets: card, scale: 1.25, duration: 120, yoyo: true });
      // Angka dan combo muncul di tengah panggung, di antara kedua tokoh, supaya tidak menutupi kartu.
      popNumber(this, (this.lx + this.mx) / 2, this.floorY - U * 5, this.pos + 1, U);
      if (near){
        this.onBeat++;
        const t = text(this, card.x, card.y + card.sz * 0.75, "Pas!", U * 4.4, "#FFD23F").setDepth(40).setScale(0.3);
        this.tweens.add({ targets: t, scale: 1, duration: 140, ease: "Back.easeOut" });
        this.tweens.add({ targets: t, alpha: 0, y: t.y + U * 4, delay: 400, duration: 300, onComplete: () => t.destroy() });
      }
      this.pos++;
      if (this.pos >= this.seq.length) this.roundDone();
      else this.pulseCard();
    } else {
      this.mistakes++;
      this.events.emit("miss");
      this.time.delayedCall(200, () => this.mars.react("oops"));
      // Kartu yang benar terbuka dan berkedip sebagai petunjuk.
      card.paint(want);
      this.tweens.add({ targets: card, x: card.x + U, duration: 50, yoyo: true, repeat: 3 });
      this.talk(pick(["Hampir! ", "Ups! ", "Coba lagi! "]) + this.moveName(want), { force: true });
      this.flashButton(want);
    }
  }

  pulseCard(){
    if (this.cardPulse){ this.cardPulse.stop(); this.cards.forEach(c => c.setScale(1)); }
    const c = this.cards[this.pos];
    if (c) this.cardPulse = this.tweens.add({ targets: c, scale: 1.12, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  flashButton(m){
    const b = this.buttons.find(x => x.move === m);
    if (b) this.tweens.add({ targets: b, scale: 1.25, duration: 160, yoyo: true, repeat: 2 });
  }

  hint(){
    if (!this.turn || this.done) return;
    if (this.duo && this.phase === "lead"){
      this.talk(`${DUO_NAMES[this.leader]}, pilih gerakan!`, { force: true });
      this.buttons.forEach((b, i) => this.time.delayedCall(i * 120, () => this.tweens.add({ targets: b, scale: 1.2, duration: 120, yoyo: true })));
      return;
    }
    const want = this.seq[this.pos], b = this.buttons.find(x => x.move === want);
    this.cards[this.pos].paint(want);
    this.talk(this.moveName(want), { force: true });
    if (b && !this.hand) this.hand = hintHand(this, unit(this).U).setPosition(b.x + b.r * 0.3, b.y + b.r * 0.2).setDepth(60);
  }

  roundDone(){
    this.turn = false; this.busy = true;
    if (this.metro){ this.metro.remove(); this.metro = null; }
    if (this.cardPulse){ this.cardPulse.stop(); this.cardPulse = null; }
    this.dots.fill(this.round);
    this.round++;
    // Super L dan Mars berjoget bersama sebentar.
    sfx.cheer();
    this.kid.react("happy"); this.time.delayedCall(150, () => this.mars.react("happy"));
    this.cards.forEach((c, i) => this.time.delayedCall(i * 80, () => { burst(this, c.x, c.y, unit(this).U, MOVE[this.seq[i]].col, 6); }));
    if (this.duo){ this.piles[1 - this.leader].cheer(); if (this.round < this.rounds) this.talk(pick([`Hebat, ${DUO_NAMES[1 - this.leader]}! Sama persis!`, "Hore! Kalian kompak!", "Keren! Ganti pemimpin!"]), { force: true }); }
    else this.talk(pick(["Hebat! Kamu menari seperti Super L!", "Keren! Tarianmu sama persis!", "Hore! Kalian kompak!"]), { force: true });
    if (this.round >= this.rounds) return this.finish();
    this.time.delayedCall(1700, () => this.newRound());
  }

  finish(){
    this.done = true; this.idle.stop();
    if (this.duo){
      this.marker.hide(); this.piles.forEach(p => p.cheer());
      speak(duoEndLine(this.score[0], this.score[1]), { interrupt: true });
      this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win"));
      endRound(this, "tiru", 3, "win", { count: this.round, onBeat: this.onBeat, duo: this.score.slice() }, 3600);
      return;
    }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    const result = this.mistakes <= this.P.rounds ? "win" : "ok";
    this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win"));
    endRound(this, "tiru", stars, result, { count: this.round, onBeat: this.onBeat }, 2200);
  }

  leave(){ if (!this.leaving){ this.leaving = true; goTo(this, "levels", { mission: "tiru" }); } }

  ujiStatus(){ return `tiru${this.duo ? " berdua " + this.phase + " pemimpin=" + DUO_NAMES[this.leader] + " skor=" + this.score.join(":") : ""} t${this.tier} ronde=${this.round}/${this.rounds} pos=${this.pos || 0}/${this.seq ? this.seq.length : 0} giliran=${this.turn} salah=${this.mistakes} pas=${this.onBeat}`; }
  ujiBot(){
    if (this.__bot) return;
    this.__bot = this.time.addEvent({ delay: 450, loop: true, callback: () => {
      if (!this.turn || this.done) return;
      if (this.duo && this.phase === "lead") return this.input2(Phaser.Utils.Array.GetRandom(this.P.moves));
      const want = this.seq[this.pos];
      this.input2(Math.random() < 0.12 ? Phaser.Utils.Array.GetRandom(this.P.moves) : want);
    }});
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, MOVE: { get: () => MOVE, enumerable: true }, poseTextures: { get: () => poseTextures, enumerable: true }, makeSeq: { get: () => makeSeq, enumerable: true }, Tiru: { get: () => Tiru, enumerable: true } });
},
"src/missions/gigi.js": function(__exp, __req){
// Misi Sikat Gigi: kucing membuka mulut lebar, kuman lucu menempel di giginya. Anak menggosok kuman dengan sikat
// (geser jari bolak-balik, atau ketuk-ketuk), busa muncul, kuman tertawa geli lalu terpental. Setelah semua bersih:
// ketuk gelas untuk berkumur, gigi berkilau. Tema dari game lama "Aku Bisa Sendiri: sikat gigi", dibuat jadi aksi.
// Tidak ada gagal: anak kecil selalu berhasil, kecepatannya hanya menentukan bintang.
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring, popNumber } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// germs: jumlah kuman. rub: lama menggosok satu kuman (dalam "detik gosok"). move: kuman berpindah gigi.
const TIERS = [
  { germs: 2, rub: 0.6, move: 0 },
  { germs: 3, rub: 0.8, move: 0 },
  { germs: 4, rub: 0.9, move: 0 },
  { germs: 5, rub: 1.0, move: 1 },
  { germs: 6, rub: 1.1, move: 1 }
];
const STEP = P => ({ ...P, germs: Math.min(8, P.germs + 1) });
// Pasien berganti tiap level supaya tidak monoton.
const PATIENTS = [
  { name: "Kucing Oranye", fur: 0xFFA24C, dark: 0xE0610A, inner: 0xFFD7B0 },
  { name: "Kucing Putih", fur: 0xFFFFFF, dark: 0xC9CFDA, inner: 0xFFE3EC },
  { name: "Kucing Hitam", fur: 0x4A4560, dark: 0x2B2350, inner: 0x8C83A8 }
];
const GERM = [0x7ED36B, 0xA879F0, 0x38C1C9, 0xFF8FB1];
const LINE = COLOR.garis;

class Gigi extends Phaser.Scene {
  constructor(){ super("gigi"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "gigi", TIERS, STEP);
    this.firstTime = d.wins.gigi === 0;
    this.done = false; this.rinsing = false; this.pressing = false; this.cleaned = 0; this.hand = null;
    this.t0 = this.time.now; this.foamN = 0; this.lastRubSfx = 0;
    this.talk = talker(this, 4000);
    this.pat = PATIENTS[(this.level - 1) % PATIENTS.length];
    wipeIn(this);

    // Kamar mandi: ubin biru muda, handuk, gelembung sabun melayang.
    sky(this, 0xE4F6FF, 0xBFE6FA);
    const tile = this.add.graphics();
    tile.lineStyle(U * 0.3, 0xffffff, 0.8);
    const ts = U * 12;
    for (let x = ts; x < W; x += ts) tile.lineBetween(x, 0, x, H);
    for (let y = ts; y < H; y += ts) tile.lineBetween(0, y, W, y);
    tile.fillStyle(0x9ED5F0, 1); tile.fillRect(0, H * 0.9, W, H * 0.1);
    this.time.addEvent({ delay: 900, loop: true, callback: () => this.ambientBubble() });

    // Wajah pasien besar di tengah.
    const R = landscape ? H * 0.4 : W * 0.43;
    const cx = landscape ? W * 0.56 : W * 0.5, cy = landscape ? H * 0.52 : H * 0.44;
    this.face = this.add.container(cx, cy).setDepth(5);
    this.R = R;
    this.drawFace(R);
    this.tweens.add({ targets: this.face, scaleY: 1.015, scaleX: 0.99, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    // Gigi: lima di atas, lima di bawah, mengikuti bentuk mulut.
    const mx = 0, my = R * 0.28, a = R * 0.62, b = R * 0.36;
    this.mouth = { x: cx + mx, y: cy + my, a, b };
    const tw = a * 2 * 0.78 / 5, th = b * 0.62;
    this.teeth = [];
    for (const row of [-1, 1]){
      for (let k = 0; k < 5; k++){
        const dx = (k - 2) * tw * 1.02;
        const edge = b * Math.sqrt(Math.max(0, 1 - (dx / a) ** 2));
        const y = my + row * (edge - th * 0.5);
        const t = this.add.graphics();
        t.fillStyle(0xffffff, 1); t.fillRoundedRect(-tw * 0.45, -th * 0.5, tw * 0.9, th, tw * 0.3);
        t.lineStyle(Math.max(2, R * 0.012), LINE, 1); t.strokeRoundedRect(-tw * 0.45, -th * 0.5, tw * 0.9, th, tw * 0.3);
        t.fillStyle(0xE8F4FF, 1); t.fillRoundedRect(-tw * 0.3, -th * 0.32, tw * 0.18, th * 0.5, tw * 0.08);
        t.setPosition(dx, y);
        this.face.add(t);
        this.teeth.push({ g: t, x: cx + dx, y: cy + y, w: tw, h: th });
      }
    }

    // Kuman di gigi-gigi acak.
    const spots = Phaser.Utils.Array.Shuffle([...this.teeth.keys()]).slice(0, this.P.germs);
    this.germs = spots.map((ti, i) => this.makeGerm(ti, GERM[i % GERM.length], tw * 1.05));

    // Mars menyemangati di pojok.
    const mh = landscape ? H * 0.3 : H * 0.17;
    this.mh = mh;
    this.mars = rig(this, "mars", landscape ? W * 0.13 : W * 0.15, landscape ? H * 0.94 : H * 0.97, mh).setDepth(8);

    // Sikat gigi: diam di tempatnya sambil bergoyang, mengikuti jari saat ditekan.
    this.brushRest = landscape ? { x: W * 0.88, y: H * 0.62 } : { x: W * 0.6, y: H * 0.88 };
    this.brush = this.makeBrush(R * 0.5).setPosition(this.brushRest.x, this.brushRest.y).setDepth(30);
    this.brushT = { ...this.brushRest };
    this.restWiggle = this.tweens.add({ targets: this.brush, angle: { from: -12, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.events.on("update", this.tick, this);
    this.events.once("shutdown", () => this.events.off("update", this.tick, this));

    // Gelas kumur (muncul di akhir).
    this.cup = this.makeCup(R * 0.32).setPosition(landscape ? W * 0.88 : W * 0.5, landscape ? H * 0.3 : H * 0.8).setDepth(29).setVisible(false);

    this.dots = progressDots(this, this.P.germs, "iconStar");
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => {
      if (this.done) return;
      if (over.includes(this.cup)) return;
      this.pressing = true; this.lastP = { x: p.x, y: p.y };
      this.tweens.killTweensOf(this.brush); this.brush.setAngle(-20);
      this.brushT = { x: p.x, y: p.y };
      this.tapAt(p.x, p.y);
    });
    this.input.on("pointermove", p => {
      if (!this.pressing || this.done) return;
      this.brushT = { x: p.x, y: p.y };
      const dist = Math.hypot(p.x - this.lastP.x, p.y - this.lastP.y);
      this.lastP = { x: p.x, y: p.y };
      this.scrub(p.x, p.y, dist);
    });
    const up = () => { if (!this.pressing) return; this.pressing = false; this.brushT = { ...this.brushRest }; this.restWiggle = this.tweens.add({ targets: this.brush, angle: { from: -12, to: 4 }, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 400 }); };
    this.input.on("pointerup", up);
    this.input.on("pointerupoutside", up);

    this.idle = idleHint(this, () => this.hint());
    const intro = `${this.pat.name} mau sikat gigi! Ada kuman nakal. Ayo gosok sampai bersih!`;
    this.time.delayedCall(450, () => speak(intro));
    this.time.delayedCall(600, () => this.mars.react("wow"));
    if (this.firstTime) this.time.delayedCall(2600, () => this.hint());
    onResize(this, () => this.scene.restart());
  }

  drawFace(R){
    const p = this.pat, g = this.add.graphics(), lw = Math.max(3, R * 0.025);
    // Telinga.
    for (const s of [-1, 1]){
      g.fillStyle(p.fur, 1); g.lineStyle(lw, LINE, 1);
      g.fillTriangle(s * R * 0.85, -R * 0.35, s * R * 0.35, -R * 0.82, s * R * 0.92, -R * 1.02);
      g.strokeTriangle(s * R * 0.85, -R * 0.35, s * R * 0.35, -R * 0.82, s * R * 0.92, -R * 1.02);
      g.fillStyle(0xFF8FB1, 1); g.fillTriangle(s * R * 0.78, -R * 0.45, s * R * 0.48, -R * 0.76, s * R * 0.84, -R * 0.88);
    }
    g.fillStyle(p.fur, 1); g.fillEllipse(0, 0, R * 2, R * 1.8);
    g.lineStyle(lw, LINE, 1); g.strokeEllipse(0, 0, R * 2, R * 1.8);
    // Garis bulu di dahi.
    g.lineStyle(lw * 1.2, p.dark, 1);
    for (let k = -1; k <= 1; k++){ g.beginPath(); g.moveTo(k * R * 0.14, -R * 0.82); g.lineTo(k * R * 0.12, -R * 0.62); g.strokePath(); }
    // Pipi.
    g.fillStyle(0xFF8FB1, 0.55); g.fillEllipse(-R * 0.62, R * 0.08, R * 0.3, R * 0.18); g.fillEllipse(R * 0.62, R * 0.08, R * 0.3, R * 0.18);
    // Mulut terbuka lebar.
    const my = R * 0.28, a = R * 0.62, b = R * 0.36;
    g.fillStyle(0x8E2D3A, 1); g.fillEllipse(0, my, a * 2, b * 2);
    g.fillStyle(0xFF7A93, 1); g.fillEllipse(0, my + b * 0.45, a * 1.1, b * 0.8);
    g.lineStyle(lw, LINE, 1); g.strokeEllipse(0, my, a * 2, b * 2);
    this.face.add(g);
    // Mata (bisa berkedip dan berubah).
    this.eyes = this.add.graphics();
    this.face.add(this.eyes);
    this.setEyes("open");
    // Kumis.
    const wk = this.add.graphics();
    wk.lineStyle(lw * 0.8, LINE, 1);
    for (const s of [-1, 1]) for (const k of [-1, 0, 1]){ wk.lineBetween(s * R * 0.7, R * 0.1 + k * R * 0.07, s * R * 1.12, R * 0.02 + k * R * 0.13); }
    this.face.add(wk);
    // Kedip.
    const blink = () => { if (!this.scene.isActive()) return; if (this.eyeMode === "open"){ this.setEyes("closed"); this.time.delayedCall(120, () => this.eyeMode === "closed" && this.setEyes("open")); } this.time.delayedCall(2200 + Math.random() * 2500, blink); };
    this.time.delayedCall(1800, blink);
  }

  setEyes(mode){
    const R = this.R, e = this.eyes, lw = Math.max(3, R * 0.03);
    this.eyeMode = mode;
    e.clear();
    for (const s of [-1, 1]){
      const x = s * R * 0.36, y = -R * 0.22;
      if (mode === "open"){
        e.fillStyle(0xffffff, 1); e.fillCircle(x, y, R * 0.13);
        e.lineStyle(lw, LINE, 1); e.strokeCircle(x, y, R * 0.13);
        e.fillStyle(LINE, 1); e.fillCircle(x + s * R * 0.01, y + R * 0.02, R * 0.07);
        e.fillStyle(0xffffff, 1); e.fillCircle(x + R * 0.03, y - R * 0.02, R * 0.025);
      } else if (mode === "happy"){
        e.lineStyle(lw * 1.3, LINE, 1); e.beginPath(); e.arc(x, y + R * 0.04, R * 0.1, Math.PI * 1.1, Math.PI * 1.9); e.strokePath();
      } else if (mode === "giggle"){
        // Mata "> <" karena geli.
        e.lineStyle(lw * 1.3, LINE, 1);
        e.beginPath(); e.moveTo(x - s * R * 0.09, y - R * 0.07); e.lineTo(x + s * R * 0.05, y); e.lineTo(x - s * R * 0.09, y + R * 0.07); e.strokePath();
      } else {
        e.lineStyle(lw * 1.3, LINE, 1); e.lineBetween(x - R * 0.1, y, x + R * 0.1, y);
      }
    }
  }

  makeGerm(ti, color, size){
    const t = this.teeth[ti];
    const c = this.add.container(t.x, t.y).setDepth(12);
    const body = this.add.graphics();
    const r = size * 0.42;
    body.fillStyle(color, 1); body.lineStyle(Math.max(2, r * 0.12), LINE, 1);
    for (let k = 0; k < 6; k++){ const a = k / 6 * Math.PI * 2; body.fillCircle(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.32); body.strokeCircle(Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.32); }
    body.fillCircle(0, 0, r); body.strokeCircle(0, 0, r);
    const face = this.add.graphics();
    c.add([body, face]);
    c.r = r; c.ti = ti; c.dirt = 1; c.alive = true; c.face = face; c.body = body;
    c.draw = mode => {
      face.clear();
      const ew = r * 0.22;
      if (mode === "giggle"){
        face.lineStyle(Math.max(2, r * 0.12), LINE, 1);
        face.lineBetween(-r * 0.45, -r * 0.2, -r * 0.15, -r * 0.05); face.lineBetween(-r * 0.45, r * 0.1, -r * 0.15, -r * 0.05);
        face.lineBetween(r * 0.45, -r * 0.2, r * 0.15, -r * 0.05); face.lineBetween(r * 0.45, r * 0.1, r * 0.15, -r * 0.05);
        face.fillStyle(LINE, 1); face.fillEllipse(0, r * 0.38, r * 0.5, r * 0.34);
      } else {
        face.fillStyle(0xffffff, 1); face.fillCircle(-r * 0.3, -r * 0.1, ew); face.fillCircle(r * 0.3, -r * 0.1, ew);
        face.fillStyle(LINE, 1); face.fillCircle(-r * 0.27, -r * 0.08, ew * 0.55); face.fillCircle(r * 0.33, -r * 0.08, ew * 0.55);
        face.lineStyle(Math.max(2, r * 0.1), LINE, 1); face.beginPath(); face.arc(0, r * 0.22, r * 0.25, 0.2, Math.PI - 0.2); face.strokePath();
      }
    };
    c.draw("idle");
    // Kuman bergoyang menari (napas dan miring), muncul dengan meletup.
    c.setScale(0.01);
    this.tweens.add({ targets: c, scale: 1, duration: 380, delay: 300 + Math.random() * 400, ease: "Back.easeOut" });
    c.dance = this.tweens.add({ targets: c, angle: { from: -12, to: 12 }, duration: 380 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    // Kuman berpindah gigi (tingkat atas).
    if (this.P.move) c.hopEv = this.time.addEvent({ delay: 3200 + Math.random() * 2000, loop: true, callback: () => this.germHop(c) });
    return c;
  }

  germHop(c){
    if (!c.alive || this.pressing && this.nearBrush(c)) return;
    const used = new Set(this.germs.filter(g => g.alive).map(g => g.ti));
    const row = Math.floor(c.ti / 5);
    const near = [c.ti - 1, c.ti + 1].filter(i => Math.floor(i / 5) === row).concat([c.ti + 5, c.ti - 5]).filter(i => i >= 0 && i < 10 && !used.has(i));
    if (!near.length) return;
    const ti = pick(near), t = this.teeth[ti];
    c.ti = ti; sfx.boing();
    this.tweens.add({ targets: c, x: t.x, duration: 420, ease: "Sine.easeInOut" });
    this.tweens.chain({ targets: c, tweens: [{ y: Math.min(c.y, t.y) - this.R * 0.15, duration: 210, ease: "Quad.easeOut" }, { y: t.y, duration: 210, ease: "Quad.easeIn" }] });
  }

  nearBrush(c){ const h = this.brushHead(); return Math.hypot(h.x - c.x, h.y - c.y) < c.r * 2.2; }
  brushHead(){ return { x: this.brush.x, y: this.brush.y }; }

  makeBrush(len){
    const c = this.add.container(0, 0);
    const g = this.add.graphics(), w = len * 0.16;
    // Titik (0,0) = kepala sikat, gagang memanjang ke kanan bawah.
    g.fillStyle(0x000000, 0.12); g.fillRoundedRect(w * 0.3, w * 0.5, len, w, w * 0.5);
    g.fillStyle(COLOR.oranye, 1); g.fillRoundedRect(w * 0.2, -w * 0.5, len, w, w * 0.5);
    g.lineStyle(Math.max(2, w * 0.16), LINE, 1); g.strokeRoundedRect(w * 0.2, -w * 0.5, len, w, w * 0.5);
    g.fillStyle(COLOR.kuning, 1); g.fillCircle(len * 0.8, 0, w * 0.25);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w * 1.6, -w * 0.6, w * 2, w * 1.2, w * 0.3);
    g.lineStyle(Math.max(2, w * 0.14), LINE, 1); g.strokeRoundedRect(-w * 1.6, -w * 0.6, w * 2, w * 1.2, w * 0.3);
    g.fillStyle(0x8ED8FF, 1);
    for (let k = 0; k < 5; k++) g.fillRoundedRect(-w * 1.5 + k * w * 0.38, -w * 1.35, w * 0.26, w * 0.8, w * 0.1);
    c.add(g);
    c.setAngle(-20);
    return c;
  }

  makeCup(s){
    const c = this.add.container(0, 0);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.12); g.fillEllipse(0, s * 0.62, s * 1.1, s * 0.24);
    g.fillStyle(0xFFFFFF, 0.9); g.fillRoundedRect(-s * 0.45, -s * 0.55, s * 0.9, s * 1.15, s * 0.15);
    g.fillStyle(0x8ED8FF, 1); g.fillRoundedRect(-s * 0.4, -s * 0.15, s * 0.8, s * 0.7, s * 0.12);
    g.lineStyle(Math.max(2, s * 0.06), LINE, 1); g.strokeRoundedRect(-s * 0.45, -s * 0.55, s * 0.9, s * 1.15, s * 0.15);
    g.fillStyle(0xffffff, 0.6); g.fillRoundedRect(-s * 0.3, -s * 0.45, s * 0.12, s * 0.8, s * 0.05);
    c.add(g);
    c.setSize(s * 1.6, s * 1.8).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.rinse());
    return c;
  }

  // Sikat mengejar jari dengan halus dan miring mengikuti arah gerak, supaya terasa seperti benda sungguhan.
  tick(time, delta){
    const b = this.brush; if (!b || !b.active) return;
    const k = Math.min(1, delta / 1000 * (this.pressing ? 22 : 8));
    const vx = (this.brushT.x - b.x) * k;
    b.x += vx; b.y += (this.brushT.y - b.y) * k;
    if (this.pressing) b.angle += ((-20 + Phaser.Math.Clamp(vx * 1.5, -25, 25)) - b.angle) * 0.3;
  }

  tapAt(x, y){
    // Ketukan di kuman juga menggosok sedikit (untuk anak yang belum bisa menggeser).
    const g = this.germAt(x, y);
    if (g) return this.rubGerm(g, 0.3);
    // Ketukan di wajah (bukan mulut): pasien tertawa geli.
    const f = this.face, R = this.R;
    const inMouth = ((x - this.mouth.x) / this.mouth.a) ** 2 + ((y - this.mouth.y) / this.mouth.b) ** 2 < 1;
    if (!inMouth && ((x - f.x) / R) ** 2 + ((y - f.y) / (R * 0.9)) ** 2 < 1) this.tickle();
  }

  tickle(){
    if (this.tickling) return;
    this.tickling = true;
    sfx.giggle();
    this.setEyes("giggle");
    this.tweens.add({ targets: this.face, angle: { from: -4, to: 4 }, duration: 90, yoyo: true, repeat: 3, onComplete: () => { this.face.setAngle(0); this.setEyes("open"); this.tickling = false; } });
    this.talk(pick(["Hihihi, geli!", "Hihi! Giginya di mulut!", "Geli, geli!"]));
  }

  germAt(x, y){
    let best = null, bd = 1e9;
    for (const g of this.germs){ if (!g.alive) continue; const dd = Math.hypot(g.x - x, g.y - y); if (dd < g.r * 2.2 && dd < bd){ best = g; bd = dd; } }
    return best;
  }

  scrub(x, y, dist){
    const U = unit(this).U;
    const inMouth = ((x - this.mouth.x) / (this.mouth.a * 1.1)) ** 2 + ((y - this.mouth.y) / (this.mouth.b * 1.25)) ** 2 < 1;
    if (inMouth && dist > U * 0.5) this.foam(x, y);
    const g = this.germAt(x, y);
    if (g) this.rubGerm(g, dist / (U * 55 * this.P.rub));
  }

  rubGerm(g, amt){
    if (!g.alive || this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    g.dirt -= amt;
    // Kuman menggeliat geli dan mengecil.
    g.draw("giggle");
    if (g.calm) g.calm.remove();
    g.calm = this.time.delayedCall(400, () => g.alive && g.draw("idle"));
    g.setScale(0.55 + 0.45 * Math.max(0, g.dirt));
    g.x = this.teeth[g.ti].x + (Math.random() - 0.5) * g.r * 0.4;
    const now = this.time.now;
    if (now - this.lastRubSfx > 260){ this.lastRubSfx = now; sfx.bubble(); if (Math.random() < 0.35) sfx.giggle(); }
    if (g.dirt <= 0) this.popGerm(g);
  }

  popGerm(g){
    const U = unit(this).U;
    g.alive = false;
    if (g.hopEv) g.hopEv.remove();
    g.dance.stop();
    this.cleaned++;
    sfx.eek(); sfx.count(this.cleaned);
    burst(this, g.x, g.y, U, COLOR.kuning, 10);
    popNumber(this, g.x, g.y - g.r * 2, this.cleaned, U);
    this.dots.fill(this.cleaned - 1);
    // Kuman terpental keluar layar sambil berputar.
    const dir = g.x < this.face.x ? -1 : 1, { W, H } = unit(this);
    this.tweens.add({ targets: g, x: g.x + dir * W * 0.6, angle: dir * 720, duration: 900, ease: "Quad.easeIn" });
    this.tweens.chain({ targets: g, tweens: [{ y: g.y - H * 0.25, duration: 380, ease: "Quad.easeOut" }, { y: H * 1.2, duration: 520, ease: "Quad.easeIn", onComplete: () => g.destroy() }] });
    // Gigi di bawahnya berkilau.
    const t = this.teeth[g.ti];
    this.sparkle(t.x, t.y, U);
    this.mars.react("happy");
    this.setEyes("happy"); this.time.delayedCall(700, () => !this.done && this.setEyes("open"));
    if (this.cleaned >= this.P.germs) this.time.delayedCall(700, () => this.askRinse());
    else this.talk(pick(["Kumannya kabur!", "Bersih!", "Hore, satu lagi!", "Wangi!"]));
  }

  sparkle(x, y, U){
    const s = this.add.star(x, y, 4, U * 0.8, U * 3, 0xffffff).setStrokeStyle(U * 0.3, 0x8ED8FF).setDepth(14).setScale(0.1);
    sfx.ding();
    this.tweens.chain({ targets: s, tweens: [{ scale: 1.2, angle: 90, duration: 220, ease: "Back.easeOut" }, { scale: 0, angle: 180, duration: 400, delay: 200, onComplete: () => s.destroy() }] });
  }

  foam(x, y){
    if (this.foamN > 40) return;
    const U = unit(this).U;
    this.foamN++;
    const f = this.add.circle(x + (Math.random() - 0.5) * U * 6, y + (Math.random() - 0.5) * U * 4, U * (0.8 + Math.random() * 1.6), 0xffffff, 0.95).setStrokeStyle(U * 0.2, 0xBFE3FA).setDepth(11);
    this.tweens.add({ targets: f, scale: { from: 0.2, to: 1 }, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: f, alpha: 0, y: f.y - U * 2, duration: 600, delay: 900 + Math.random() * 600, onComplete: () => { f.destroy(); this.foamN--; } });
  }

  ambientBubble(){
    const { W, H, U } = unit(this);
    const b = this.add.circle(Math.random() * W, H + U * 4, U * (1 + Math.random() * 2), 0xffffff, 0.35).setStrokeStyle(U * 0.3, 0xffffff, 0.9).setDepth(1).setInteractive();
    this.tweens.add({ targets: b, y: -U * 6, x: b.x + (Math.random() - 0.5) * U * 20, duration: 6000 + Math.random() * 3000, onComplete: () => b.destroy() });
    b.once("pointerdown", () => { sfx.pop(); this.tweens.killTweensOf(b); this.tweens.add({ targets: b, scale: 1.8, alpha: 0, duration: 120, onComplete: () => b.destroy() }); });
  }

  askRinse(){
    if (this.done) return;
    this.rinsing = true;
    const U = unit(this).U;
    this.pressing = false; this.brushT = { ...this.brushRest };
    this.cup.setVisible(true).setScale(0.01);
    this.tweens.add({ targets: this.cup, scale: 1, duration: 400, ease: "Back.easeOut" });
    this.cupBob = this.tweens.add({ targets: this.cup, y: this.cup.y - U * 2.5, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 400 });
    speak("Semua kuman kabur! Sekarang kumur-kumur. Ketuk gelasnya!");
  }

  rinse(){
    if (this.done || !this.rinsing) return;
    this.done = true;
    const { U } = unit(this);
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.cupBob && this.cupBob.stop();
    sfx.splash();
    // Gelas miring, air memancur ke mulut, lalu gelembung kumur.
    this.tweens.add({ targets: this.cup, angle: -50, x: this.mouth.x + this.R * 0.9, y: this.mouth.y - this.R * 0.5, duration: 400, ease: "Quad.easeOut" });
    for (let i = 0; i < 16; i++){
      const w = this.add.circle(this.mouth.x + this.R * 0.7, this.mouth.y - this.R * 0.5, U * (0.8 + Math.random()), 0x8ED8FF).setDepth(13);
      this.tweens.add({ targets: w, x: this.mouth.x + (Math.random() - 0.5) * this.mouth.a, y: this.mouth.y + (Math.random() - 0.3) * this.mouth.b, duration: 380, delay: 350 + i * 30, ease: "Quad.easeIn", onComplete: () => w.destroy() });
    }
    this.time.delayedCall(800, () => {
      sfx.bubble();
      this.tweens.add({ targets: this.face, scaleX: 1.06, scaleY: 0.95, duration: 140, yoyo: true, repeat: 3 });
      this.setEyes("happy");
      for (let i = 0; i < 10; i++) this.time.delayedCall(i * 60, () => this.foam(this.mouth.x + (Math.random() - 0.5) * this.mouth.a, this.mouth.y));
    });
    this.time.delayedCall(1500, () => {
      // Semua gigi berkilau satu per satu.
      this.teeth.forEach((t, i) => this.time.delayedCall(i * 70, () => this.sparkle(t.x, t.y, U)));
      speak(pick([`Giginya ${this.pat.name} bersih dan berkilau!`, "Wah, giginya kinclong!", "Bersih sekali! Senyum!"]));
      this.mars.jump(this.mh * 0.25, { face: "happy", back: false });
    });
    const secs = (this.time.now - this.t0) / 1000 / this.P.germs;
    const stars = secs <= 5 ? 3 : secs <= 9 ? 2 : 1;
    const result = secs <= 6 ? "win" : "ok";
    endRound(this, "gigi", stars, result, { count: this.cleaned, patient: this.pat.name }, 2700);
  }

  hint(){
    if (this.done) return;
    const U = unit(this).U;
    if (this.rinsing){
      this.talk("Ketuk gelasnya untuk kumur!", { force: true });
      if (!this.hand){ this.hand = hintHand(this, U).setDepth(60); this.hand.setPosition(this.cup.x + U * 2, this.cup.y + U * 2); }
      return;
    }
    const g = this.germs.find(x => x.alive); if (!g) return;
    this.talk("Gosok kumannya bolak-balik!", { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U).setDepth(60).setPosition(g.x - U * 5, g.y + U * 2);
    this.tweens.add({ targets: this.hand, x: g.x + U * 5, duration: 300, yoyo: true, repeat: 4, onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "gigi" }); }

  ujiStatus(){ return `gigi t${this.tier} L${this.level} bersih=${this.cleaned}/${this.P.germs} kumur=${this.rinsing} selesai=${this.done}`; }
  ujiBot(){
    if (this.done) return;
    if (this.rinsing) return this.rinse();
    const g = this.germs.find(x => x.alive); if (!g) return;
    const U = unit(this).U;
    // Menggosok bolak-balik beberapa kali di atas kuman.
    this.pressing = true;
    for (let k = 0; k < 6; k++){ const x = g.x + (k % 2 ? 1 : -1) * U * 4; this.brushT = { x, y: g.y }; this.scrub(x, g.y, U * 8); }
    this.pressing = false;
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Gigi: { get: () => Gigi, enumerable: true } });
},
"src/missions/umpet.js": function(__exp, __req){
// Misi Petak Umpet Kucing: anak kucing melompat masuk ke semak, kardus, atau pot bunga. Anak mencari dan mengetuk
// tempat persembunyiannya: "Ciluk... ba!" kucing melompat keluar. Telinga kucing kadang mengintip sebagai petunjuk.
// Di level tinggi ada beberapa kucing sekaligus, dan tempatnya bertukar posisi (melatih perhatian dan ingatan).
// Tema dari game lama (Ingat Kartu, Hitung Kucing), dibuat jadi permainan cilukba yang bisa disentuh.
// Tidak ada gagal: ketukan yang salah memunculkan kejutan lucu (kupu-kupu, daun), hanya bintang yang berkurang.
const { unit, sky, fit, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, popNumber, dust, drifting } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// spots: jumlah tempat sembunyi. cats: kucing per ronde. rounds: berapa kali sembunyi. swaps: tempat bertukar posisi.
// peek: seberapa sering telinga mengintip (petunjuk). speed: lama satu pertukaran (ms).
const TIERS = [
  { spots: 3, cats: 1, rounds: 3, swaps: 0, peek: 1, speed: 900 },
  { spots: 4, cats: 1, rounds: 4, swaps: 0, peek: 0.8, speed: 900 },
  { spots: 4, cats: 2, rounds: 3, swaps: 0, peek: 0.6, speed: 850 },
  { spots: 5, cats: 2, rounds: 3, swaps: 2, peek: 0.5, speed: 750 },
  { spots: 5, cats: 3, rounds: 3, swaps: 3, peek: 0.4, speed: 650 }
];
const STEP = P => P.cats === 1 ? { ...P, rounds: P.rounds + 1 } : { ...P, swaps: P.swaps + 1 };
// Tempat sembunyi berganti tiap level supaya tidak monoton.
const KINDS = ["bush", "box", "pot"];
const CATS = ["catOrange", "catWhite", "catBlack"];
const FUR = { catOrange: [0xFFB347, 0xFFE2B8], catWhite: [0xFFFFFF, 0xFFE9F0], catBlack: [0x4A4466, 0xC9CFDA] };
const LINE = COLOR.garis;

class Umpet extends Phaser.Scene {
  constructor(){ super("umpet"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "umpet", TIERS, STEP);
    this.firstTime = d.wins.umpet === 0;
    this.found = 0; this.mistakes = 0; this.roundMiss = 0; this.round = 0;
    this.done = false; this.phase = "intro"; this.hand = null; this.cats = [];
    this.total = this.P.cats * this.P.rounds;
    this.talk = talker(this, 3500);
    this.kind = KINDS[(this.level - 1) % KINDS.length];
    wipeIn(this);

    // Taman: langit, matahari, awan berjalan, bukit, rumput, pagar.
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const sun = this.add.container(W * 0.9, H * 0.13);
    const rays = this.add.graphics();
    rays.fillStyle(0xFFE27A, 1);
    for (let i = 0; i < 10; i++){ const a = i * Math.PI / 5; rays.fillTriangle(Math.cos(a - 0.15) * U * 7.5, Math.sin(a - 0.15) * U * 7.5, Math.cos(a + 0.15) * U * 7.5, Math.sin(a + 0.15) * U * 7.5, Math.cos(a) * U * 11, Math.sin(a) * U * 11); }
    const face = this.add.graphics();
    face.fillStyle(0xFFD23F, 1); face.fillCircle(0, 0, U * 7); face.lineStyle(U * 0.6, LINE, 1); face.strokeCircle(0, 0, U * 7);
    face.fillStyle(LINE, 1); face.fillCircle(-U * 2.2, -U * 1, U * 0.8); face.fillCircle(U * 2.2, -U * 1, U * 0.8);
    face.lineStyle(U * 0.6, LINE, 1); face.beginPath(); face.arc(0, U * 0.8, U * 2.4, 0.3, Math.PI - 0.3); face.strokePath();
    face.fillStyle(0xFF8FB1, 0.7); face.fillCircle(-U * 4, U * 1.5, U * 1.1); face.fillCircle(U * 4, U * 1.5, U * 1.1);
    sun.add([rays, face]);
    this.tweens.add({ targets: rays, angle: 360, duration: 20000, repeat: -1 });
    this.tweens.add({ targets: face, scale: 1.06, duration: 1500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    // Matahari bisa disentuh: berputar dan tertawa.
    sun.setSize(U * 22, U * 22).setInteractive(new Phaser.Geom.Rectangle(0, 0, U * 22, U * 22), Phaser.Geom.Rectangle.Contains);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: { from: -15, to: 15 }, duration: 120, yoyo: true, repeat: 2, onComplete: () => sun.setAngle(0) }); });
    const clouds = [0.2, 0.55, 0.8].map((f, i) => { const c = fit(this.add.image(W * f, H * (0.12 + i * 0.07), "cloud"), U * (9 + i * 2)); c.speed = 1.2 + i * 0.6; return c; });
    drifting(this, clouds, U);
    const groundY = landscape ? H * 0.5 : H * 0.3;
    const g = this.add.graphics();
    g.fillStyle(0x9BDB7E, 1); g.fillEllipse(W * 0.25, groundY + U * 4, W * 0.8, U * 26); g.fillEllipse(W * 0.8, groundY + U * 6, W * 0.7, U * 22);
    g.fillStyle(0x7ACB5F, 1); g.fillRect(0, groundY + U * 6, W, H);
    g.fillStyle(0x6DBF55, 1); for (let i = 0; i < 26; i++) g.fillEllipse(Math.random() * W, groundY + U * 10 + Math.random() * (H - groundY), U * 3, U * 1.2);
    // Pagar kayu putih di belakang.
    const fy = groundY + U * 2;
    g.fillStyle(0xFFF4E0, 1); g.lineStyle(U * 0.5, LINE, 1);
    for (let x = U * 2; x < W; x += U * 7){ g.fillRoundedRect(x, fy - U * 9, U * 4, U * 11, U * 1.5); g.strokeRoundedRect(x, fy - U * 9, U * 4, U * 11, U * 1.5); }
    g.fillRect(0, fy - U * 6, W, U * 1.4); g.fillRect(0, fy - U * 1.5, W, U * 1.4);
    // Kupu-kupu yang lewat sesekali (hiasan).
    this.time.addEvent({ delay: 7000, loop: true, startAt: 4000, callback: () => this.flutter(Math.random() * W, H + U * 5, false) });

    // Posisi tempat sembunyi.
    const n = this.P.spots;
    let pos, s;
    if (landscape){
      s = Math.min(W * 0.56 / n * 0.85, H * 0.28);
      pos = Array.from({ length: n }, (_, i) => ({ x: W * (0.3 + 0.56 * (n === 1 ? 0.5 : i / (n - 1))), y: H * (i % 2 ? 0.85 : 0.89) }));
      this.lineY = H * 0.55; this.lineX = [W * 0.35, W * 0.85];
    } else if (n <= 3){
      s = Math.min(W * 0.27, H * 0.18);
      pos = Array.from({ length: n }, (_, i) => ({ x: W * (0.2 + 0.6 * i / (n - 1)), y: H * 0.78 }));
      this.lineY = H * 0.5; this.lineX = [W * 0.3, W * 0.8];
    } else {
      s = Math.min(W * 0.26, H * 0.15);
      const top = Math.ceil(n / 2), bot = n - top;
      pos = [];
      for (let i = 0; i < top; i++) pos.push({ x: W * (top === 2 ? [0.3, 0.7][i] : [0.18, 0.5, 0.82][i]), y: H * 0.66 });
      for (let i = 0; i < bot; i++) pos.push({ x: W * (bot === 2 ? [0.32, 0.68][i] : 0.5), y: H * 0.88 });
      this.lineY = H * 0.46; this.lineX = [W * 0.32, W * 0.82];
    }
    this.s = s; this.h = s * 0.8;
    this.spots = pos.map(p => this.makeSpot(p.x, p.y));

    // Mars ikut mencari: menoleh ke tempat yang diketuk, bersorak saat kucing ketemu.
    const mh = landscape ? U * 28 : U * 21;
    this.mars = rig(this, "mars", landscape ? W * 0.1 : W * 0.13, landscape ? H * 0.95 : H * 0.5, mh).setDepth(8);
    this.mh = mh;
    this.mars.hitArea();
    this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Ayo cari kucingnya!", { force: true }); });

    this.dots = progressDots(this, this.total, i => CATS[i % CATS.length]);
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5000);
    // Telinga yang mengintip sesekali sebagai petunjuk.
    this.time.addEvent({ delay: 1000, loop: true, callback: () => {
      if (this.phase !== "find" || Math.random() > 0.2 * this.P.peek) return;
      const hid = this.spots.filter(o => o.cat && !o.found);
      if (hid.length) this.peek(hid[(Math.random() * hid.length) | 0], Math.random() < 0.4);
    }});

    this.time.delayedCall(700, () => this.startRound());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- tempat sembunyi ----------
  makeSpot(x, y){
    const { H } = unit(this), s = this.s, h = this.h, k = this.kind;
    const c = this.add.container(x, y).setDepth(10 + y / H * 5);
    // Telinga kucing di belakang gambar tempat sembunyi: naik untuk mengintip.
    const top = k === "box" ? 0.7 : k === "pot" ? 1.02 : 0.86;
    const ears = this.add.graphics();
    const body = this.add.container(0, 0);
    const gr = this.add.graphics();
    this.drawSpot(gr, k, s, h);
    body.add(gr);
    c.add([ears, body]);
    const spot = { c, body, ears, x, y, top, cat: null, found: false, earDown: -h * (top - 0.35), earUp: -h * (top + 0.12) };
    ears.y = spot.earDown;
    // Tempat sembunyi bernapas pelan, tidak kaku.
    this.tweens.add({ targets: body, scaleY: 1.03, scaleX: 0.985, duration: 1200 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 800 });
    const sw = s * 1.15, sh = h * (top + 0.25);
    c.setSize(sw, sh);
    c.setInteractive(new Phaser.Geom.Rectangle(0, -sh / 2 + sh * 0.12, sw, sh), Phaser.Geom.Rectangle.Contains);
    c.on("pointerdown", () => this.tapSpot(spot));
    return spot;
  }

  drawSpot(g, k, s, h){
    const lw = Math.max(2, s * 0.025);
    g.fillStyle(0x000000, 0.13); g.fillEllipse(0, h * 0.02, s * 1.05, h * 0.22);
    if (k === "bush"){
      const blobs = [[-0.3, -0.34, 0.3], [0.3, -0.34, 0.3], [0, -0.58, 0.34], [-0.15, -0.2, 0.3], [0.16, -0.2, 0.3]];
      g.fillStyle(LINE, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s + lw);
      g.fillStyle(0x4FAE45, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s, by * h, r * s);
      g.fillStyle(0x76CC5E, 1); for (const [bx, by, r] of blobs) g.fillCircle(bx * s - r * s * 0.25, by * h - r * s * 0.3, r * s * 0.55);
      const fl = [[-0.32, -0.5, 0xFF8FB1], [0.12, -0.78, 0xFFD23F], [0.34, -0.3, 0xFF8FB1], [-0.08, -0.32, 0xffffff]];
      for (const [fx, fy, col] of fl){ g.fillStyle(col, 1); g.fillCircle(fx * s, fy * h, s * 0.045); g.fillStyle(0xFFD23F, 1); g.fillCircle(fx * s, fy * h, s * 0.018); }
    } else if (k === "box"){
      const w = s * 0.84, bh = h * 0.7;
      g.fillStyle(0xC48A50, 1); g.lineStyle(lw, LINE, 1);
      // Tutup kardus yang terbuka.
      g.fillPoints([{ x: -w / 2, y: -bh }, { x: -w * 0.06, y: -bh }, { x: -w * 0.2, y: -bh - h * 0.22 }, { x: -w * 0.66, y: -bh - h * 0.14 }], true);
      g.strokePoints([{ x: -w / 2, y: -bh }, { x: -w * 0.06, y: -bh }, { x: -w * 0.2, y: -bh - h * 0.22 }, { x: -w * 0.66, y: -bh - h * 0.14 }], true);
      g.fillPoints([{ x: w / 2, y: -bh }, { x: w * 0.06, y: -bh }, { x: w * 0.2, y: -bh - h * 0.22 }, { x: w * 0.66, y: -bh - h * 0.14 }], true);
      g.strokePoints([{ x: w / 2, y: -bh }, { x: w * 0.06, y: -bh }, { x: w * 0.2, y: -bh - h * 0.22 }, { x: w * 0.66, y: -bh - h * 0.14 }], true);
      g.fillStyle(0xDDA56A, 1); g.fillRoundedRect(-w / 2, -bh, w, bh, s * 0.03); g.strokeRoundedRect(-w / 2, -bh, w, bh, s * 0.03);
      g.fillStyle(0xF2D49B, 1); g.fillRect(-w * 0.08, -bh, w * 0.16, bh * 0.45);
      // Wajah senyum kecil di kardus, supaya terasa ramah.
      g.fillStyle(LINE, 1); g.fillCircle(-w * 0.16, -bh * 0.3, s * 0.022); g.fillCircle(w * 0.16, -bh * 0.3, s * 0.022);
      g.lineStyle(lw * 0.8, LINE, 1); g.beginPath(); g.arc(0, -bh * 0.27, s * 0.07, 0.4, Math.PI - 0.4); g.strokePath();
      g.fillStyle(0xFF8FB1, 0.5); g.fillEllipse(-w * 0.28, -bh * 0.22, s * 0.08, s * 0.045); g.fillEllipse(w * 0.28, -bh * 0.22, s * 0.08, s * 0.045);
    } else {
      // Pot bunga dengan tanaman lebat.
      const leaves = [[-0.25, -0.75, -30], [0.25, -0.75, 30], [0, -0.92, 0], [-0.12, -0.85, -12], [0.13, -0.86, 14]];
      for (const [lx, ly, a] of leaves){
        g.fillStyle(LINE, 1); g.fillEllipse(lx * s, ly * h, s * 0.26 + lw * 2, h * 0.36 + lw * 2);
        g.fillStyle(0x4FAE45, 1); g.fillEllipse(lx * s, ly * h, s * 0.26, h * 0.36);
        g.fillStyle(0x76CC5E, 1); g.fillEllipse(lx * s - s * 0.03, ly * h - h * 0.05, s * 0.1, h * 0.16);
      }
      const fl = [[-0.3, -0.98, 0xFF5A5A], [0.05, -1.08, 0xFFD23F], [0.32, -0.95, 0xA879F0]];
      for (const [fx, fy, col] of fl){
        g.fillStyle(col, 1); for (let p = 0; p < 5; p++){ const a = p * Math.PI * 0.4; g.fillCircle(fx * s + Math.cos(a) * s * 0.04, fy * h + Math.sin(a) * s * 0.04, s * 0.035); }
        g.fillStyle(0xFFF4E0, 1); g.fillCircle(fx * s, fy * h, s * 0.025);
      }
      g.fillStyle(0xE07A4F, 1); g.lineStyle(lw, LINE, 1);
      const pts = [{ x: -s * 0.38, y: -h * 0.55 }, { x: s * 0.38, y: -h * 0.55 }, { x: s * 0.28, y: 0 }, { x: -s * 0.28, y: 0 }];
      g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.fillStyle(0xC8643C, 1); g.fillRoundedRect(-s * 0.44, -h * 0.66, s * 0.88, h * 0.15, s * 0.03); g.strokeRoundedRect(-s * 0.44, -h * 0.66, s * 0.88, h * 0.15, s * 0.03);
      g.fillStyle(0xFFB08A, 1); g.fillCircle(-s * 0.14, -h * 0.3, s * 0.035); g.fillCircle(s * 0.14, -h * 0.3, s * 0.035); g.fillCircle(0, -h * 0.18, s * 0.035);
    }
  }

  drawEars(spot, key){
    const fur = FUR[key][0], s = this.s, g = spot.ears, lw = Math.max(2, s * 0.022);
    g.clear();
    for (const d of [-1, 1]){
      const x = d * s * 0.13;
      g.fillStyle(fur, 1); g.lineStyle(lw, LINE, 1);
      const pts = [{ x: x - s * 0.08, y: 0 }, { x: x + s * 0.08, y: 0 }, { x: x + d * s * 0.03, y: -s * 0.17 }];
      g.fillPoints(pts, true); g.strokePoints(pts, true);
      g.fillStyle(0xFF8FB1, 1); g.fillTriangle(x - s * 0.04, -s * 0.01, x + s * 0.04, -s * 0.01, x + d * s * 0.02, -s * 0.11);
    }
    // Ubun-ubun kepala di antara telinga.
    g.fillStyle(fur, 1); g.fillEllipse(0, s * 0.02, s * 0.36, s * 0.1);
  }

  rustle(spot, amt = 1){
    const { U } = unit(this);
    this.tweens.killTweensOf(spot.c);
    spot.c.setAngle(0).setScale(1);
    this.tweens.add({ targets: spot.c, angle: { from: -6 * amt, to: 6 * amt }, duration: 70, yoyo: true, repeat: 2, onComplete: () => spot.c.setAngle(0) });
    this.tweens.add({ targets: spot.c, scaleX: 1 + 0.08 * amt, scaleY: 1 - 0.08 * amt, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    if (this.kind === "bush"){
      for (let i = 0; i < 4; i++){
        const l = this.add.ellipse(spot.c.x + (Math.random() - 0.5) * this.s * 0.8, spot.c.y - this.h * (0.4 + Math.random() * 0.4), U * 2.2, U * 1.1, 0x5DBB4A).setStrokeStyle(U * 0.25, LINE).setDepth(25).setAngle(Math.random() * 180);
        this.tweens.add({ targets: l, x: l.x + (Math.random() - 0.5) * U * 14, y: l.y + U * (6 + Math.random() * 8), angle: l.angle + 200, alpha: 0, duration: 900 + Math.random() * 400, ease: "Sine.easeIn", onComplete: () => l.destroy() });
      }
      sfx.whoosh();
    } else if (this.kind === "box") sfx.thud(0.6);
    else sfx.tap();
  }

  peek(spot, meow){
    if (!spot.cat || spot.found || spot.peeking) return;
    spot.peeking = true;
    if (meow) sfx.meow();
    this.tweens.add({ targets: spot.ears, y: spot.earUp, duration: 260, ease: "Back.easeOut", yoyo: true, hold: 900,
      onYoyo: () => this.tweens.add({ targets: spot.ears, angle: { from: -6, to: 6 }, duration: 160, yoyo: true, repeat: 1 }),
      onComplete: () => { spot.peeking = false; spot.ears.setAngle(0); } });
    this.tweens.add({ targets: spot.body, angle: { from: -2, to: 2 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => spot.body.setAngle(0) });
  }

  // ---------- ronde ----------
  catImg(key, x, y){
    const ch = this.s * 0.62;
    const img = fit(this.add.image(x, y, key), ch).setOrigin(0.5, 0.92).setDepth(30);
    img.key = key; img.bs = img.scale;
    return img;
  }

  startRound(){
    if (this.done) return;
    this.round++; this.roundMiss = 0; this.phase = "hide";
    const n = this.P.cats, { U } = unit(this);
    // Kucing berdiri berjajar dulu, supaya anak melihat siapa yang akan sembunyi.
    const xs = Array.from({ length: n }, (_, i) => n === 1 ? (this.lineX[0] + this.lineX[1]) / 2 : this.lineX[0] + (this.lineX[1] - this.lineX[0]) * i / (n - 1));
    if (this.cats.length !== n){
      this.cats.forEach(c => c.destroy());
      this.cats = xs.map((x, i) => {
        const c = this.catImg(CATS[(this.level + i) % CATS.length], x, this.lineY);
        c.setScale(0);
        this.tweens.add({ targets: c, scale: c.bs, duration: 380, delay: i * 140, ease: "Back.easeOut", onStart: () => sfx.pop(), onComplete: () => this.bob(c) });
        return c;
      });
    } else this.cats.forEach(c => { c.setTexture(c.key).setVisible(true); this.bob(c); });
    this.time.delayedCall(250, () => sfx.meow());
    const line = this.round === 1
      ? (this.firstTime ? "Ayo main petak umpet! Kucing sembunyi, kamu yang cari!" : pick(["Petak umpet lagi! Lihat ke mana kucingnya sembunyi!", "Kucing mau sembunyi. Lihat baik-baik!"]))
      : pick(["Sembunyi lagi! Lihat baik-baik!", "Ssst... kucingnya sembunyi lagi!", "Satu, dua, tiga... sembunyi!"]);
    speak(line);
    // Pilih tempat sembunyi secara acak, lalu tiap kucing melompat masuk.
    const free = Phaser.Utils.Array.Shuffle(this.spots.slice());
    this.cats.forEach((c, i) => this.time.delayedCall(1600 + i * 650, () => this.hideInto(c, free[i])));
    const after = 1600 + n * 650 + 700;
    this.time.delayedCall(after, () => this.P.swaps ? this.doSwaps(this.P.swaps, () => this.startFind()) : this.startFind());
  }

  bob(c){
    this.tweens.killTweensOf(c);
    c.setScale(c.bs).setAngle(0);
    c.bobT = this.tweens.add({ targets: c, scaleY: c.bs * 1.05, scaleX: c.bs * 0.97, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  hideInto(c, spot){
    if (this.done) return;
    this.tweens.killTweensOf(c);
    c.setScale(c.bs);
    const x0 = c.x, y0 = c.y, x1 = spot.c.x, y1 = spot.c.y - this.h * spot.top * 0.6, peakY = Math.min(y0, y1) - this.h * 0.9;
    // Ancang-ancang gepeng, lalu melompat melengkung dan menghilang ke dalam tempat sembunyi.
    this.tweens.chain({ targets: c, tweens: [
      { scaleX: c.bs * 1.15, scaleY: c.bs * 0.85, duration: 120, ease: "Quad.easeOut" },
      { scaleX: c.bs * 0.9, scaleY: c.bs * 1.1, duration: 80 },
      { t: 1, duration: 520, ease: "Sine.easeInOut",
        onStart: () => { c.t = 0; sfx.whoosh(); },
        onUpdate: () => { const t = c.t; c.x = x0 + (x1 - x0) * t; c.y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * peakY + t * t * y1; c.angle = (x1 > x0 ? 1 : -1) * 20 * Math.sin(t * Math.PI); },
        onComplete: () => {
          c.setVisible(false).setAngle(0);
          spot.cat = c; spot.found = false;
          this.drawEars(spot, c.key);
          this.rustle(spot, 1.2);
          this.time.delayedCall(250, () => this.peek(spot, false));
        } }
    ]});
    c.t = 0;
  }

  doSwaps(k, done){
    if (this.done) return;
    if (k <= 0) return done();
    if (k === this.P.swaps) speak(pick(["Awas, tempatnya bertukar! Ikuti dengan mata!", "Lihat, tempatnya berputar!"]));
    const [a, b] = Phaser.Utils.Array.Shuffle(this.spots.slice()).slice(0, 2);
    const ax = a.c.x, ay = a.c.y, bx = b.c.x, by = b.c.y, dur = this.P.speed, lift = this.h * 0.5;
    sfx.whoosh();
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: dur, ease: "Sine.easeInOut",
      onUpdate: () => {
        const t = o.t, arc = Math.sin(t * Math.PI) * lift;
        a.c.setPosition(ax + (bx - ax) * t, ay + (by - ay) * t - arc);
        b.c.setPosition(bx + (ax - bx) * t, by + (ay - by) * t + arc * 0.3);
        a.c.setAngle(Math.sin(t * Math.PI) * 8);
      },
      onComplete: () => {
        const H = unit(this).H;
        a.c.setAngle(0);
        [a, b].forEach(sp => { sp.c.setDepth(10 + sp.c.y / H * 5); dust(this, sp.c.x, sp.c.y, this.s * 0.8, 4); });
        sfx.land();
        this.time.delayedCall(180, () => this.doSwaps(k - 1, done));
      } });
  }

  startFind(){
    if (this.done) return;
    this.phase = "find"; this.idle.poke();
    this.talk(this.P.cats > 1 ? `Di mana ${["", "satu", "dua", "tiga"][this.P.cats]} kucingnya? Cari!` : "Di mana kucingnya? Ketuk!", { force: true });
    this.mars.lookAt(this.spots[0].c.x);
    if (this.firstTime && this.round === 1){
      const sp = this.spots.find(o => o.cat && !o.found);
      if (sp){ this.peek(sp, true); this.showHand(sp); }
    }
  }

  tapSpot(spot){
    if (this.done) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.mars.lookAt(spot.c.x);
    if (this.phase !== "find"){ this.rustle(spot, 0.4); return; }
    if (spot.cat && !spot.found) return this.catFound(spot);
    if (spot.found){ this.rustle(spot, 0.5); sfx.giggle(); return; }
    this.wrong(spot);
  }

  catFound(spot){
    const { U } = unit(this);
    const c = spot.cat;
    spot.found = true;
    this.found++;
    this.tweens.killTweensOf(spot.ears); spot.ears.y = spot.earDown; spot.peeking = false;
    this.rustle(spot, 1.3);
    // "Ciluk... ba!": kucing melompat keluar dengan wajah senang.
    const yIn = spot.c.y - this.h * spot.top * 0.5, yOut = spot.c.y - this.h * spot.top * 0.92;
    c.setTexture(c.key + "Happy").setVisible(true).setPosition(spot.c.x, yIn).setScale(c.bs * 0.4).setDepth(spot.c.depth + 0.5);
    this.tweens.add({ targets: c, y: yOut - this.h * 0.35, scaleX: c.bs * 1.1, scaleY: c.bs * 1.15, duration: 260, ease: "Quad.easeOut" });
    this.tweens.add({ targets: c, y: yOut, scaleX: c.bs, scaleY: c.bs, duration: 260, delay: 260, ease: "Bounce.easeOut",
      onComplete: () => { if (c.active) this.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 380, yoyo: true, repeat: -1, ease: "Sine.easeInOut" }); } });
    sfx.pop(); this.time.delayedCall(120, () => sfx.meow());
    speak(pick(["Ciluk... ba!", "Ketemu!", "Ini dia!", "Ciluk ba! Hihi!"]), { interrupt: true });
    burst(this, spot.c.x, yOut - this.h * 0.4, U, COLOR.kuning, 10);
    for (let i = 0; i < 3; i++){
      const hrt = this.add.star(spot.c.x + (i - 1) * U * 4, yOut - this.h * 0.5, 5, U * 0.9, U * 2, 0xFF8FB1).setDepth(40);
      this.tweens.add({ targets: hrt, y: hrt.y - U * 12, alpha: 0, angle: 120, duration: 900, delay: i * 90, onComplete: () => hrt.destroy() });
    }
    popNumber(this, spot.c.x, yOut - this.h * 0.9, this.found, U);
    this.dots.fill(this.found - 1, c.key + "Happy");
    if (!this.mars.jumping) this.mars.react("happy");
    // Semua kucing ronde ini ketemu?
    if (this.spots.filter(o => o.cat && !o.found).length === 0){
      this.phase = "party";
      this.time.delayedCall(1100, () => this.endOfRound());
    }
  }

  wrong(spot){
    this.mistakes++; this.roundMiss++;
    this.rustle(spot, 1);
    sfx.boing();
    // Kejutan lucu dari tempat yang kosong: kupu-kupu terbang keluar.
    this.flutter(spot.c.x, spot.c.y - this.h * spot.top * 0.6, true);
    this.talk(pick(["Kosong! Coba yang lain!", "Bukan di situ... cari lagi!", "Ups, cuma kupu-kupu!"]));
    if (!this.mars.jumping) this.mars.react("no");
    // Setelah dua kali salah, kucing yang asli mengintip dan mengeong sebagai bantuan.
    if (this.roundMiss >= 2){
      const hid = this.spots.filter(o => o.cat && !o.found);
      if (hid.length) this.time.delayedCall(700, () => this.peek(hid[0], true));
    }
  }

  flutter(x, y, big){
    const { W, U } = unit(this);
    if (!this.textures.exists("butterfly")) return;
    const b = fit(this.add.image(x, y, "butterfly"), U * (big ? 9 : 6)).setDepth(big ? 45 : 7);
    this.tweens.add({ targets: b, scaleX: b.scaleX * 0.4, duration: 110, yoyo: true, repeat: -1 });
    const tx = big ? x + (Math.random() < 0.5 ? -1 : 1) * W * 0.3 : Math.random() * W;
    this.tweens.add({ targets: b, x: tx, duration: big ? 1800 : 6000, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: b, y: -U * 10, duration: big ? 1800 : 6000, ease: big ? "Quad.easeIn" : "Linear", onComplete: () => b.destroy() });
  }

  endOfRound(){
    if (this.done) return;
    const { U } = unit(this);
    // Kucing yang ketemu menari, lalu berlari kembali ke barisan.
    this.cats.forEach((c, i) => {
      this.tweens.killTweensOf(c);
      c.setAngle(0).setScale(c.bs).setDepth(30);
      this.tweens.add({ targets: c, y: c.y - U * 6, duration: 200, yoyo: true, repeat: 1, delay: i * 120, ease: "Quad.easeOut" });
    });
    this.spots.forEach(o => { o.cat = null; o.found = false; });
    sfx.star();
    if (this.round >= this.P.rounds) return this.time.delayedCall(700, () => this.finish());
    this.time.delayedCall(800, () => {
      const n = this.cats.length;
      this.cats.forEach((c, i) => {
        const x = n === 1 ? (this.lineX[0] + this.lineX[1]) / 2 : this.lineX[0] + (this.lineX[1] - this.lineX[0]) * i / (n - 1);
        this.tweens.add({ targets: c, x, y: this.lineY, duration: 500, ease: "Quad.easeInOut", onComplete: () => c.setTexture(c.key) });
      });
      this.time.delayedCall(650, () => this.startRound());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true; this.phase = "done";
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const { U } = unit(this);
    speak(pick(["Semua kucing ketemu! Kamu pandai mencari!", "Hore! Petak umpetnya kamu menang!"]));
    this.mars.jump(this.mh * 0.3, { face: "happy", back: false });
    this.cats.forEach((c, i) => this.tweens.add({ targets: c, y: c.y - U * 8, angle: 360, duration: 600, delay: i * 150, yoyo: true, ease: "Quad.easeOut" }));
    const per = this.mistakes / this.total;
    const stars = per <= 0.34 ? 3 : per <= 1 ? 2 : 1;
    endRound(this, "umpet", stars, per <= 0.5 ? "win" : "ok", { count: this.found }, 2600);
  }

  showHand(sp){
    const U = unit(this).U;
    if (this.hand) this.hand.destroy();
    this.hand = hintHand(this, U).setDepth(60).setPosition(sp.c.x + U * 2, sp.c.y - this.h * 0.4);
  }

  hint(){
    if (this.done || this.phase !== "find") return;
    const sp = this.spots.find(o => o.cat && !o.found); if (!sp) return;
    this.peek(sp, true);
    this.talk(pick(["Dengar... meong! Di mana ya?", "Lihat, ada telinga yang mengintip!"]), { force: true });
    if (this.mistakes > 0 || this.round > 1) this.showHand(sp);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "umpet" }); }

  ujiStatus(){ return `umpet t${this.tier} L${this.level} ${this.kind} ronde=${this.round}/${this.P.rounds} ketemu=${this.found}/${this.total} salah=${this.mistakes} fase=${this.phase}`; }
  ujiBot(){
    if (this.done || this.phase !== "find") return;
    const empty = this.spots.filter(o => !o.cat);
    if (empty.length && Math.random() < 0.2) return this.tapSpot(empty[0]);
    const sp = this.spots.find(o => o.cat && !o.found);
    if (sp) this.tapSpot(sp);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Umpet: { get: () => Umpet, enumerable: true } });
},
"src/missions/warna.js": function(__exp, __req){
// Misi Mewarnai: pilih krayon, ketuk bagian gambar, catnya menyebar dari jari. Gambar yang selesai jadi hidup.
// Tingkat 1 bebas, 2 ikuti titik warna, 3 dengarkan pesanan Mars, 4 campur warna (kuning + biru = hijau),
// 5 pesanan yang harus dicampur dulu.
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize, confetti } = __req("src/core/ui.js");
const { sfx, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { animateAlive } = __req("src/core/alive.js");

const PAINT = {
  merah: 0xFF5A5A, oranye: 0xFF9F1C, kuning: 0xFFD23F, hijau: 0x5CCB5F,
  biru: 0x3D8BFF, ungu: 0xA879F0, merahmuda: 0xFF8FB1, cokelat: 0xA0673A
};
const PAINT_NAME = { merah: "merah", oranye: "oranye", kuning: "kuning", hijau: "hijau", biru: "biru", ungu: "ungu", merahmuda: "merah muda", cokelat: "cokelat" };
// Warna campuran: dua warna dasar yang membuatnya.
const MIX = { oranye: ["merah", "kuning"], hijau: ["kuning", "biru"], ungu: ["merah", "biru"] };
function mixOf(a, b){
  for (const k in MIX) if (MIX[k].includes(a) && MIX[k].includes(b) && a !== b) return k;
  return null;
}
const ALL8 = ["merah", "oranye", "kuning", "hijau", "biru", "ungu", "merahmuda", "cokelat"];
const MIXPAL = ["merah", "kuning", "biru", "merahmuda", "cokelat"];

const TIERS = [
  { mode: "bebas", pal: ["merah", "kuning", "biru", "hijau"], minR: 2, maxR: 3 },
  { mode: "titik", pal: ALL8, minR: 3, maxR: 5 },
  { mode: "pesan", pal: ALL8, minR: 4, maxR: 6 },
  { mode: "campur", pal: MIXPAL, minR: 2, maxR: 4 },
  { mode: "pesancampur", pal: MIXPAL, minR: 4, maxR: 6 }
];
// Level genap: gambar dengan bagian lebih banyak (dan satu krayon tambahan di tingkat 1).
const STEP = P => ({ ...P, minR: P.minR + 1, maxR: P.maxR + 1, pal: P.mode === "bebas" ? [...P.pal, "oranye", "ungu"] : P.pal });
const ROUND = 2;

// ---------- gambar ----------
// Koordinat dalam kotak 200 x 200. Bentuk: c lingkaran, e elips (rx, ry), r kotak (sudut membulat rr), p segi banyak.
const C = (x, y, r) => ({ t: "c", x, y, r });
const E = (x, y, rx, ry) => ({ t: "e", x, y, rx, ry });
const R = (x, y, w, h, rr = 0) => ({ t: "r", x, y, w, h, rr });
const P = (...pts) => ({ t: "p", pts: pts.map(([x, y]) => ({ x, y })) });
// Pita lengkung pelangi.
const band = (cx, cy, r0, r1, n = 22) => {
  const pts = [];
  for (let i = 0; i <= n; i++){ const a = Math.PI + Math.PI * i / n; pts.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]); }
  for (let i = n; i >= 0; i--){ const a = Math.PI + Math.PI * i / n; pts.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]); }
  return P(...pts);
};
const rays = (cx, cy, r0, r1, n, w) => Array.from({ length: n }, (_, k) => {
  const a = k * Math.PI * 2 / n;
  return P([cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1], [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]);
});
const petals = (cx, cy, d, r, n) => Array.from({ length: n }, (_, k) => { const a = -Math.PI / 2 + k * Math.PI * 2 / n; return C(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r); });

// eyes: mata yang berkedip; smile: senyum [x, y, lebar]; alive: cara gambar hidup saat selesai.
const PICTURES = [
  { key: "matahari", name: "matahari", alive: "putar", say: "Mataharinya berputar senang!",
    regions: [
      { n: "sinar", want: "oranye", s: rays(100, 100, 52, 94, 8, 0.24) },
      { n: "wajah", want: "kuning", s: [C(100, 100, 50)] }
    ], eyes: [[83, 92, 7], [117, 92, 7]], smile: [100, 110, 20] },
  { key: "ikan", name: "ikan", alive: "renang", say: "Ikannya berenang!",
    regions: [
      { n: "ekor", want: "oranye", s: [P([140, 100], [188, 62], [180, 100], [188, 138])] },
      { n: "sirip", want: "kuning", s: [P([66, 66], [100, 34], [122, 70])] },
      { n: "badan", want: "biru", s: [E(90, 102, 64, 44)] }
    ], eyes: [[58, 92, 8]], smile: [52, 114, 12] },
  { key: "balon", name: "balon", alive: "terbang", say: "Balonnya terbang!",
    regions: [
      { n: "balon kiri", want: "merah", s: [E(62, 76, 34, 40)] },
      { n: "balon kanan", want: "biru", s: [E(138, 70, 34, 40)] },
      { n: "balon tengah", want: "kuning", s: [E(100, 104, 34, 40)] }
    ], strings: [[62, 116, 100, 192], [138, 110, 100, 192], [100, 144, 100, 192]] },
  { key: "kupu", name: "kupu-kupu", alive: "kepak", say: "Kupu-kupunya terbang!",
    regions: [
      { n: "sayap atas", want: "ungu", s: [E(62, 72, 40, 34), E(138, 72, 40, 34)] },
      { n: "sayap bawah", want: "biru", s: [E(70, 132, 30, 28), E(130, 132, 30, 28)] },
      { n: "badan", want: "cokelat", s: [E(100, 104, 11, 56)] }
    ], eyes: [[94, 60, 4], [106, 60, 4]], antennae: true },
  { key: "pohon", name: "pohon jeruk", alive: "goyang", say: "Pohonnya bergoyang, jeruknya jatuh!",
    regions: [
      { n: "batang", want: "cokelat", s: [R(86, 116, 28, 76, 6)] },
      { n: "daun", want: "hijau", s: [C(100, 76, 50), C(60, 98, 34), C(140, 98, 34)] },
      { n: "jeruk", want: "oranye", s: [C(76, 76, 12), C(118, 60, 12), C(128, 104, 12), C(88, 112, 11)] }
    ] },
  { key: "bunga", name: "bunga", alive: "goyang", say: "Bunganya menari!",
    regions: [
      { n: "batang", want: "hijau", s: [R(94, 100, 12, 96, 5)] },
      { n: "daun", want: "hijau", s: [P([100, 160], [56, 134], [70, 170]), P([100, 146], [146, 122], [134, 158])] },
      { n: "kelopak", want: "merahmuda", s: petals(100, 70, 34, 24, 5) },
      { n: "tengah bunga", want: "kuning", s: [C(100, 70, 22)] }
    ], eyes: [[92, 66, 4], [108, 66, 4]], smile: [100, 76, 8] },
  { key: "roket", name: "roket", alive: "terbang", say: "Roketnya meluncur!",
    regions: [
      { n: "sayap", want: "merah", s: [P([72, 118], [38, 172], [76, 160]), P([128, 118], [162, 172], [124, 160])] },
      { n: "api", want: "oranye", s: [P([80, 160], [100, 198], [120, 160])] },
      { n: "badan roket", want: "biru", s: [P([100, 10], [128, 48], [130, 162], [70, 162], [72, 48])] },
      { n: "jendela", want: "kuning", s: [C(100, 80, 17)] }
    ] },
  { key: "rumah", name: "rumah", alive: "lompat", say: "Rumahnya melompat gembira!",
    regions: [
      { n: "tanah", want: "hijau", s: [R(6, 170, 188, 26, 10)] },
      { n: "dinding", want: "kuning", s: [R(40, 96, 120, 76)] },
      { n: "atap", want: "merah", s: [P([22, 102], [100, 34], [178, 102])] },
      { n: "pintu", want: "cokelat", s: [R(86, 124, 28, 48, 6)] },
      { n: "jendela", want: "biru", s: [R(52, 112, 24, 22, 3), R(124, 112, 24, 22, 3)] }
    ] },
  { key: "mobil", name: "mobil", alive: "jalan", say: "Mobilnya berjalan, brum brum!",
    regions: [
      { n: "atap", want: "kuning", s: [P([46, 104], [68, 58], [132, 58], [154, 104])] },
      { n: "badan mobil", want: "merah", s: [R(14, 100, 172, 52, 14)] },
      { n: "kaca", want: "biru", s: [P([62, 100], [76, 70], [124, 70], [138, 100])] },
      { n: "roda", want: "cokelat", s: [C(56, 154, 20), C(144, 154, 20)] },
      { n: "lampu", want: "oranye", s: [C(174, 118, 8)] }
    ], eyes: [[84, 86, 5], [116, 86, 5]] },
  { key: "kapal", name: "kapal", alive: "laut", say: "Kapalnya berlayar!",
    regions: [
      { n: "laut", want: "biru", s: [R(0, 160, 200, 40, 8)] },
      { n: "layar besar", want: "kuning", s: [P([106, 26], [106, 116], [168, 116])] },
      { n: "layar kecil", want: "merah", s: [P([96, 40], [96, 116], [46, 116])] },
      { n: "badan kapal", want: "cokelat", s: [P([24, 120], [176, 120], [152, 162], [48, 162])] },
      { n: "bendera", want: "hijau", s: [P([106, 10], [132, 18], [106, 26])] }
    ] },
  { key: "pelangi", name: "pelangi", alive: "kelip", say: "Pelanginya berkilau!",
    regions: [
      { n: "garis atas", want: "merah", s: [band(100, 168, 78, 96)] },
      { n: "garis kedua", want: "oranye", s: [band(100, 168, 60, 78)] },
      { n: "garis tengah", want: "kuning", s: [band(100, 168, 42, 60)] },
      { n: "garis keempat", want: "hijau", s: [band(100, 168, 24, 42)] },
      { n: "awan", want: "biru", s: [C(24, 170, 18), C(44, 162, 20), C(160, 166, 20), C(180, 172, 18)] }
    ] },
  { key: "kucing", name: "kucing", alive: "goyang", say: "Kucingnya mengeong! Meong!",
    regions: [
      { n: "telinga", want: "merahmuda", s: [P([40, 78], [52, 20], [90, 56]), P([160, 78], [148, 20], [110, 56])] },
      { n: "kepala", want: "oranye", s: [E(100, 108, 72, 62)] },
      { n: "topeng", want: "biru", s: [P([32, 92], [100, 80], [168, 92], [166, 116], [100, 106], [34, 116])] },
      { n: "hidung", want: "merahmuda", s: [P([90, 126], [110, 126], [100, 138])] },
      { n: "kalung", want: "kuning", s: [C(100, 172, 12)] }
    ], eyes: [[74, 100, 9], [126, 100, 9]], smile: [100, 146, 16] },
  { key: "kue", name: "kue ulang tahun", alive: "kelip", say: "Kuenya siap! Selamat ulang tahun!",
    regions: [
      { n: "piring", want: "biru", s: [E(100, 182, 88, 13)] },
      { n: "kue bawah", want: "merahmuda", s: [R(34, 122, 132, 58, 10)] },
      { n: "kue atas", want: "cokelat", s: [R(56, 84, 88, 42, 10)] },
      { n: "lilin", want: "ungu", s: [R(76, 50, 10, 34, 3), R(114, 50, 10, 34, 3)] },
      { n: "api lilin", want: "kuning", s: [E(81, 38, 7, 11), E(119, 38, 7, 11)] },
      { n: "ceri", want: "merah", s: [C(100, 76, 10)] }
    ] }
];

// ---------- bentuk: gambar, hit, titik tengah ----------
function fillShape(g, s, dx = 0, dy = 0){
  if (s.t === "c") g.fillCircle(s.x - dx, s.y - dy, s.r);
  else if (s.t === "e") g.fillEllipse(s.x - dx, s.y - dy, s.rx * 2, s.ry * 2, 32);
  else if (s.t === "r") s.rr ? g.fillRoundedRect(s.x - dx, s.y - dy, s.w, s.h, s.rr) : g.fillRect(s.x - dx, s.y - dy, s.w, s.h);
  else g.fillPoints(s.pts.map(p => ({ x: p.x - dx, y: p.y - dy })), true);
}
function strokeShape(g, s){
  if (s.t === "c") g.strokeCircle(s.x, s.y, s.r);
  else if (s.t === "e") g.strokeEllipse(s.x, s.y, s.rx * 2, s.ry * 2, 32);
  else if (s.t === "r") s.rr ? g.strokeRoundedRect(s.x, s.y, s.w, s.h, s.rr) : g.strokeRect(s.x, s.y, s.w, s.h);
  else g.strokePoints(s.pts, true, true);
}
function shapeHit(s, x, y){
  if (s.t === "c") return (x - s.x) ** 2 + (y - s.y) ** 2 <= s.r * s.r;
  if (s.t === "e") return ((x - s.x) / s.rx) ** 2 + ((y - s.y) / s.ry) ** 2 <= 1;
  if (s.t === "r") return x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h;
  let inside = false; const p = s.pts;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++){
    if (((p[i].y > y) !== (p[j].y > y)) && (x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x)) inside = !inside;
  }
  return inside;
}
function center(s){
  if (s.t === "c" || s.t === "e") return { x: s.x, y: s.y, r: s.t === "c" ? s.r : Math.min(s.rx, s.ry) };
  if (s.t === "r") return { x: s.x + s.w / 2, y: s.y + s.h / 2, r: Math.min(s.w, s.h) / 2 };
  const n = s.pts.length, x = s.pts.reduce((a, p) => a + p.x, 0) / n, y = s.pts.reduce((a, p) => a + p.y, 0) / n;
  const xs = s.pts.map(p => p.x), ys = s.pts.map(p => p.y);
  return { x, y, r: Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) / 3 };
}
// Titik di dalam bentuk yang aman untuk diketuk (dipakai bot dan tangan petunjuk).
function inner(s){
  const c = center(s);
  if (shapeHit(s, c.x, c.y)) return c;
  for (const p of s.pts || []) { const q = { x: p.x * 0.7 + c.x * 0.3, y: p.y * 0.7 + c.y * 0.3 }; if (shapeHit(s, q.x, q.y)) return q; }
  return c;
}
function bbox(s){
  if (s.t === "c") return { x0: s.x - s.r, y0: s.y - s.r, x1: s.x + s.r, y1: s.y + s.r };
  if (s.t === "e") return { x0: s.x - s.rx, y0: s.y - s.ry, x1: s.x + s.rx, y1: s.y + s.ry };
  if (s.t === "r") return { x0: s.x, y0: s.y, x1: s.x + s.w, y1: s.y + s.h };
  const xs = s.pts.map(p => p.x), ys = s.pts.map(p => p.y);
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}
// Titik bentuk s yang benar-benar terlihat (tidak tertutup bagian lain di atasnya), sedekat mungkin ke tengah.
// Contoh: tengah dinding rumah tertutup pintu, jadi titiknya digeser ke samping pintu.
function visibleSpot(regions, s){
  const owner = regions.find(r => r.s.includes(s));
  const top = (x, y) => { for (let i = regions.length - 1; i >= 0; i--) if (regions[i].s.some(o => shapeHit(o, x, y))) return regions[i]; return null; };
  const c = inner(s);
  if (top(c.x, c.y) === owner) return c;
  const b = bbox(s), out = [];
  for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++){
    const x = b.x0 + (b.x1 - b.x0) * i / 12, y = b.y0 + (b.y1 - b.y0) * j / 12;
    if (!shapeHit(s, x, y) || top(x, y) !== owner) continue;
    // Jauhi tepi: titik yang tetangganya juga milik bagian ini lebih aman diketuk.
    const d = 3, safe = [[d, 0], [-d, 0], [0, d], [0, -d]].every(([u, v]) => top(x + u, y + v) === owner);
    out.push({ x, y, cost: (x - c.x) ** 2 + (y - c.y) ** 2 + (safe ? 0 : 1e6) });
  }
  out.sort((a, b2) => a.cost - b2.cost);
  return out[0] || c;
}

// Pilih gambar untuk satu level: jumlah bagian sesuai tingkat; tingkat campur butuh warna campuran.
function choosePictures(P, n = ROUND){
  const mixMode = P.mode === "campur" || P.mode === "pesancampur";
  let ok = PICTURES.filter(p => p.regions.length >= P.minR && p.regions.length <= P.maxR);
  if (mixMode) ok = ok.filter(p => p.regions.some(r => MIX[r.want]) && p.regions.every(r => P.pal.includes(r.want) || MIX[r.want]));
  if (ok.length < n) ok = PICTURES.filter(p => p.regions.length <= P.maxR + 1 && (!mixMode || p.regions.some(r => MIX[r.want])));
  return Phaser.Utils.Array.Shuffle(ok.slice()).slice(0, n);
}

class Warna extends Phaser.Scene {
  constructor(){ super("warna"); }

  create(){
    this.noTrail = true;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "warna", TIERS, STEP);
    this.firstTime = d.wins.warna === 0;
    this.mistakes = 0; this.doneCount = 0; this.done = false; this.busy = false; this.hand = null; this.pressing = false;
    this.talk = talker(this, 3500);
    this.queue = choosePictures(this.P);
    wipeIn(this);

    // Ruang seni: dinding kuning lembut, lantai kayu, kanvas di kuda-kuda.
    sky(this, 0xFFF3D6, 0xFFE0B2);
    const g = this.add.graphics();
    g.fillStyle(0xE9B07A, 1); g.fillRect(0, H * 0.88, W, H * 0.12);
    g.fillStyle(0xD99A62, 1); for (let x = 0; x < W; x += U * 16) g.fillRect(x, H * 0.88, U * 0.6, H * 0.12);
    // Cipratan cat hiasan di dinding.
    const spl = [[0.06, 0.2, "merah"], [0.94, 0.16, "biru"], [0.9, 0.5, "kuning"], [0.08, 0.6, "hijau"]];
    for (const [fx, fy, k] of spl){ g.fillStyle(PAINT[k], 0.25); g.fillCircle(W * fx, H * fy, U * 5); g.fillCircle(W * fx + U * 5, H * fy + U * 3, U * 2); g.fillCircle(W * fx - U * 4, H * fy + U * 4, U * 1.5); }

    // Ukuran kanvas, krayon dan tokoh.
    const n = this.P.pal.length;
    if (landscape){
      this.size = Math.min(H * 0.8, W * 0.52);
      this.cx = W * 0.49; this.cy = H * 0.53;
    } else {
      this.size = Math.min(W * 0.9, H * 0.48);
      this.cx = W / 2; this.cy = U * 20 + this.size / 2 + (H - U * 50 - U * 20 - this.size) * 0.35;
    }
    const S = this.size;
    // Kertas dengan bayangan dan selotip di pojok.
    const paper = this.add.graphics().setDepth(1);
    paper.fillStyle(0x2B2350, 0.12); paper.fillRoundedRect(this.cx - S * 0.53 + U, this.cy - S * 0.53 + U * 1.5, S * 1.06, S * 1.06, U * 4);
    paper.fillStyle(0xffffff, 1); paper.fillRoundedRect(this.cx - S * 0.53, this.cy - S * 0.53, S * 1.06, S * 1.06, U * 4);
    paper.lineStyle(U * 0.6, COLOR.garis, 1); paper.strokeRoundedRect(this.cx - S * 0.53, this.cy - S * 0.53, S * 1.06, S * 1.06, U * 4);
    paper.fillStyle(0xFFE9A8, 0.85);
    for (const [sx, sy] of [[-1, -1], [1, -1]]) paper.fillRect(this.cx + sx * S * 0.5 - U * 5, this.cy + sy * S * 0.53 - U * 2, U * 10, U * 4);

    this.makePalette(landscape, W, H, U, n);

    const mh = U * (landscape ? 24 : 20);
    const footY = landscape ? H * 0.95 : H - U * 26;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 13, footY, mh).setDepth(20);
    this.kid = rig(this, "kid", landscape ? U * 26 : W - U * 13, footY, landscape ? U * 17 : mh * 0.8).setDepth(20);
    this.mars.hitArea().on("pointerdown", () => { this.mars.react("happy"); this.say(true); });
    this.kid.hitArea().on("pointerdown", () => { this.kid.react("happy"); sfx.giggle(); });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());

    this.input.on("pointerdown", (p, over) => { if (over.length) return; this.pressing = true; this.paintAt(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing && this.P.mode === "bebas") this.paintAt(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; });

    this.idle = idleHint(this, () => this.hint());
    this.time.delayedCall(350, () => this.showPicture(this.queue[0], true));
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- krayon ----------
  makePalette(landscape, W, H, U, n){
    this.crayons = [];
    const along = landscape ? H * 0.78 : W - U * 8;
    const step = Math.min(along / n, U * (landscape ? 15 : 17));
    const cw = step * 0.72, ch = landscape ? U * 22 : U * 24;
    // Kotak krayon.
    const box = this.add.graphics().setDepth(4);
    // Kotak krayon hanya menutup pangkal krayon, supaya krayonnya terlihat jelas dan mengundang disentuh.
    const deep = U * 8, len = step * n + U * 4;
    if (landscape){
      const x0 = W - deep, y0 = H / 2 - len / 2;
      box.fillStyle(0x3D8BFF, 1); box.fillRoundedRect(x0, y0, deep + U * 4, len, U * 3);
      box.fillStyle(0xFFD23F, 1); box.fillRect(x0 + U * 2.5, y0 + U * 2, U * 2, len - U * 4);
      box.lineStyle(U * 0.6, COLOR.garis, 1); box.strokeRoundedRect(x0, y0, deep + U * 4, len, U * 3);
    } else {
      const y0 = H - deep, x0 = W / 2 - len / 2;
      box.fillStyle(0x3D8BFF, 1); box.fillRoundedRect(x0, y0, len, deep + U * 4, U * 3);
      box.fillStyle(0xFFD23F, 1); box.fillRect(x0 + U * 2, y0 + U * 2.5, len - U * 4, U * 2);
      box.lineStyle(U * 0.6, COLOR.garis, 1); box.strokeRoundedRect(x0, y0, len, deep + U * 4, U * 3);
    }
    this.P.pal.forEach((k, i) => {
      const c = this.add.container(0, 0).setDepth(3);
      const g = this.add.graphics();
      const col = PAINT[k], w = cw, h = ch, r = w * 0.25;
      g.fillStyle(0x000000, 0.15); g.fillRoundedRect(-w / 2 + U * 0.6, -h * 0.35 + U, w, h, r);
      g.fillStyle(col, 1); g.fillRoundedRect(-w / 2, -h * 0.35, w, h, r);
      g.fillTriangle(-w * 0.42, -h * 0.35 + 2, w * 0.42, -h * 0.35 + 2, 0, -h * 0.62);
      g.lineStyle(U * 0.5, COLOR.garis, 1); g.strokeRoundedRect(-w / 2, -h * 0.35, w, h, r);
      g.strokeTriangle(-w * 0.42, -h * 0.35 + 2, w * 0.42, -h * 0.35 + 2, 0, -h * 0.62);
      // Kertas pembungkus dan kilau.
      g.fillStyle(0xffffff, 0.55); g.fillRect(-w / 2 + U * 0.3, -h * 0.05, w - U * 0.6, h * 0.22);
      g.fillStyle(col, 1); g.fillCircle(0, h * 0.06, w * 0.16);
      g.fillStyle(0xffffff, 0.35); g.fillRoundedRect(-w * 0.32, -h * 0.3, w * 0.16, h * 0.55, w * 0.08);
      c.add(g);
      if (landscape){ c.setAngle(-90); c.setPosition(W - U * 11, H / 2 - step * n / 2 + step * (i + 0.5)); }
      else c.setPosition(W / 2 - step * n / 2 + step * (i + 0.5), H - U * 4);
      c.home = { x: c.x, y: c.y };
      c.key = k;
      c.setSize(landscape ? h : w * 1.3, landscape ? w * 1.3 : h);
      // Kotak sentuh tegak lurus layar, lebih lebar dari krayonnya.
      const z = this.add.zone(c.x, landscape ? c.y : c.y - h * 0.15, landscape ? h * 1.1 : step, landscape ? step : h * 1.2).setDepth(5).setInteractive({ useHandCursor: true });
      z.on("pointerdown", () => this.choose(i));
      c.zone = z;
      // Krayon bergoyang sesekali supaya terlihat hidup.
      this.tweens.add({ targets: c, angle: (landscape ? -90 : 0) + (i % 2 ? 4 : -4), duration: 900 + i * 90, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 120 });
      this.crayons.push(c);
    });
    this.landscape = landscape;
    this.sel = -1;
    this.choose(0, true);
  }

  choose(i, quiet){
    if (this.done) return;
    const U = unit(this).U;
    const prev = this.crayons[this.sel];
    if (prev && prev !== this.crayons[i]) this.tweens.add({ targets: prev, x: prev.home.x, y: prev.home.y, scale: 1, duration: 200, ease: "Quad.easeOut" });
    this.sel = i;
    const c = this.crayons[i];
    const out = this.landscape ? { x: c.home.x - U * 6, y: c.home.y } : { x: c.home.x, y: c.home.y - U * 7 };
    this.tweens.add({ targets: c, ...out, scale: 1.15, duration: 260, ease: "Back.easeOut" });
    this.color = c.key;
    if (quiet) return;
    this.idle.poke();
    sfx.pick();
    // Nama warnanya diucapkan: anak belajar nama warna sambil bermain.
    speak(PAINT_NAME[c.key] + "!", { interrupt: true });
    burst(this, out.x, out.y - (this.landscape ? 0 : U * 6), U, PAINT[c.key], 6);
  }

  // ---------- gambar ----------
  showPicture(def, first){
    const U = unit(this).U, S = this.size, k = S / 200;
    this.def = def;
    const pic = this.add.container(this.cx - S / 2, this.cy - S / 2).setDepth(2);
    this.pic = pic; this.k = k;
    this.regions = def.regions.map((r, idx) => ({ ...r, idx, cur: null, ok: false, fill: null }));
    // Lapisan: isi tiap bagian (urut), garis tepi, hiasan (mata, senyum), titik warna, cahaya pesanan.
    // Tiap bagian bertumpuk: alas putih, cat, lalu garis tepinya. Bagian berikutnya menutupi garis bagian sebelumnya,
    // jadi gambar tampak rapi (sayap bawah di depan sayap atas) dan cocok dengan bagian yang kena sentuh.
    this.fills = this.regions.map(r => {
      const base = this.add.graphics(); base.fillStyle(0xffffff, 1); for (const s of r.s) fillShape(base, s);
      const f = this.add.graphics();
      const edge = this.add.graphics(); edge.lineStyle(4.2, COLOR.garis, 1); for (const s of r.s) strokeShape(edge, s);
      pic.add([base, f, edge]);
      return f;
    });
    const line = this.add.graphics();
    if (def.strings){ line.lineStyle(2.5, COLOR.garis, 1); for (const [x0, y0, x1, y1] of def.strings) line.lineBetween(x0, y0, x1, y1); }
    if (def.antennae){ line.lineStyle(3, COLOR.garis, 1); line.lineBetween(96, 50, 84, 28); line.lineBetween(104, 50, 116, 28); line.fillStyle(COLOR.garis, 1); line.fillCircle(84, 28, 4); line.fillCircle(116, 28, 4); }
    pic.add(line);
    const deco = this.add.container(0, 0); pic.add(deco); this.deco = deco;
    this.eyes = [];
    for (const [ex, ey, er] of def.eyes || []){
      const w = this.add.circle(ex, ey, er, 0xffffff).setStrokeStyle(2.5, COLOR.garis);
      const pu = this.add.circle(ex + er * 0.15, ey + er * 0.1, er * 0.55, COLOR.garis);
      const sh = this.add.circle(ex + er * 0.35, ey - er * 0.2, er * 0.2, 0xffffff);
      deco.add([w, pu, sh]); this.eyes.push([w, pu, sh]);
    }
    if (def.smile){ const [sx, sy, sw] = def.smile; const sm = this.add.graphics(); sm.lineStyle(3.2, COLOR.garis, 1); sm.beginPath(); sm.arc(sx, sy - sw * 0.5, sw * 0.6, 0.5, Math.PI - 0.5); sm.strokePath(); deco.add(sm); }
    // Kedip sesekali: gambar belum diwarnai pun sudah terasa hidup.
    if (this.blinkEv) this.blinkEv.remove();
    this.blinkEv = this.time.addEvent({ delay: 2600, loop: true, callback: () => { for (const e of this.eyes) this.tweens.add({ targets: e, scaleY: 0.1, duration: 90, yoyo: true }); } });
    this.marks = this.add.container(0, 0); pic.add(this.marks);
    this.glow = this.add.graphics(); pic.add(this.glow);
    pic.setScale(k * 0.2).setAlpha(0);
    pic.x = this.cx - S * 0.1; pic.y = this.cy - S * 0.1;
    this.tweens.add({ targets: pic, scale: k, alpha: 1, x: this.cx - S / 2, y: this.cy - S / 2, duration: 450, ease: "Back.easeOut" });
    sfx.swoosh();

    const m = this.P.mode;
    if (m === "titik" || m === "campur") this.showMarks();
    this.order = (m === "pesan" || m === "pesancampur") ? Phaser.Utils.Array.Shuffle(this.regions.slice()) : null;
    this.active = true;
    this.time.delayedCall(first ? 500 : 250, () => { this.say(false); if (this.order) this.nextRequest(); });
    if (this.firstTime && first) this.time.delayedCall(2600, () => this.hint());
  }

  say(again){
    const m = this.P.mode, nm = this.def.name;
    if (!this.active) return;
    if (this.order && this.req) return this.request(true);
    if (m === "bebas") this.talk(again ? `Pilih krayon, lalu ketuk ${nm}nya!` : `Ayo warnai ${nm}! Pilih warna kesukaanmu.`, { force: true });
    else if (m === "titik") this.talk(`Warnai ${nm} sesuai titik warnanya!`, { force: true });
    else if (m === "campur") this.talk(again ? "Campur dua warna supaya jadi warna titiknya!" : `Ada warna yang harus dicampur! Ayo warnai ${nm}.`, { force: true });
  }

  showMarks(){
    this.marks.removeAll(true);
    for (const r of this.regions){
      if (r.ok) continue;
      for (const s of r.s){
        const c = center(s);
        const q = visibleSpot(this.regions, s), rad = Math.max(4, Math.min(9, c.r * 0.45));
        const dot = this.add.circle(q.x, q.y, rad, PAINT[r.want]).setStrokeStyle(2.4, COLOR.garis);
        dot.region = r.idx;
        this.marks.add(dot);
        this.tweens.add({ targets: dot, scale: 1.25, duration: 600 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      }
    }
  }

  // ---------- pesanan (tingkat 3 dan 5) ----------
  nextRequest(){
    this.req = this.order.find(r => !r.ok) || null;
    this.drawGlow();
    if (this.req) this.request(false);
  }
  request(again){
    const r = this.req; if (!r) return;
    const w = PAINT_NAME[r.want];
    const line = again ? `Mars minta ${r.n} warna ${w}.` : pick([`Warnai ${r.n} warna ${w}!`, `Sekarang ${r.n}, warna ${w}!`, `${r.n} warnanya ${w}, ya!`]);
    this.talk(line, { force: true });
    this.mars.react("wow");
  }
  drawGlow(){
    const gl = this.glow; gl.clear(); this.tweens.killTweensOf(gl); gl.setAlpha(1);
    if (!this.req) return;
    gl.lineStyle(12, 0xFFFFFF, 0.9); for (const s of this.req.s) strokeShape(gl, s);
    gl.lineStyle(6, COLOR.oranye, 1); for (const s of this.req.s) strokeShape(gl, s);
    this.tweens.add({ targets: gl, alpha: 0.25, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
  }

  // ---------- mengecat ----------
  regionAt(x, y){
    const lx = (x - this.pic.x) / this.k, ly = (y - this.pic.y) / this.k;
    for (let i = this.regions.length - 1; i >= 0; i--) if (this.regions[i].s.some(s => shapeHit(s, lx, ly))) return { r: this.regions[i], lx, ly };
    return null;
  }

  paintAt(x, y, tap){
    if (!this.active || this.done || this.busy) return;
    const hit = this.regionAt(x, y);
    if (!hit){ if (tap){ sfx.soft(); ring(this, x, y, unit(this).U); } return; }
    const { r, lx, ly } = hit, col = this.color, m = this.P.mode;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.idle.poke();
    if (m === "bebas"){
      if (r.cur === col) return;
      this.fillRegion(r, col, lx, ly);
      r.cur = col; r.ok = true;
      this.cheerSmall(x, y, col);
      return this.checkDone();
    }
    if (!tap) return;
    if (r.ok){ this.wobble(r); return; }
    if (this.order && r !== this.req){
      // Bagian lain menunggu giliran: tunjuk bagian yang sedang diminta.
      this.wobble(this.req); this.request(true); return;
    }
    const mixMode = m === "campur" || m === "pesancampur";
    if (col === r.want) return this.correct(r, col, lx, ly, x, y);
    if (mixMode && MIX[r.want] && MIX[r.want].includes(col)){
      if (!r.cur){
        // Warna pertama campuran: menempel setengah jalan, Mars memberi semangat.
        this.fillRegion(r, col, lx, ly);
        r.cur = col;
        sfx.paint();
        const other = MIX[r.want].find(c => c !== col);
        this.talk(m === "campur" ? `Bagus! Tambah ${PAINT_NAME[other]}, jadi ${PAINT_NAME[r.want]}!` : "Bagus! Sekarang tambah satu warna lagi!", { force: true });
        return;
      }
      if (r.cur !== col && MIX[r.want].includes(r.cur)){
        const a = r.cur;
        this.swirl(x, y);
        sfx.mix();
        this.time.delayedCall(120, () => speak(`Wah! ${PAINT_NAME[a]} dan ${PAINT_NAME[col]} jadi ${PAINT_NAME[r.want]}!`, { interrupt: true }));
        return this.correct(r, r.want, lx, ly, x, y, true);
      }
      this.wobble(r); return;
    }
    // Warna salah: catnya meleleh turun lalu hilang. Tidak ada hukuman, hanya ajakan mencoba lagi.
    this.mistakes++;
    const mixed = mixMode && r.cur ? mixOf(r.cur, col) : null;
    this.drip(r, mixed || col, lx, ly);
    if (mixed){ r.cur = null; this.fillRegion(r, null, lx, ly); }
    this.mars.react("no");
    const w = PAINT_NAME[r.want];
    this.talk(mixed ? `Ups, jadi ${PAINT_NAME[mixed]}! Kita mau ${w}. Coba lagi!` : `Itu ${PAINT_NAME[col]}. Yang ini ${w}, ya!`, { force: true });
  }

  correct(r, col, lx, ly, x, y, mixed){
    this.fillRegion(r, col, lx, ly);
    r.cur = col; r.ok = true;
    this.marks.list.filter(o => o.region === r.idx).forEach(o => { this.tweens.killTweensOf(o); this.tweens.add({ targets: o, scale: 0, duration: 200, onComplete: () => o.destroy() }); });
    this.cheerSmall(x, y, PAINT[col] !== undefined ? col : this.color);
    if (!mixed && !this.order) { if (Math.random() < 0.4) this.talk(pick(["Pas!", "Cantik!", "Hebat!", "Bagus sekali!"])); }
    if (this.order){
      this.talk(pick(["Pintar!", "Betul!", "Hebat!"]), { force: !mixed });
      if (this.regions.every(o => o.ok)) { this.req = null; this.drawGlow(); return this.checkDone(); }
      this.time.delayedCall(mixed ? 1600 : 700, () => { if (!this.done && this.active) this.nextRequest(); });
      return;
    }
    this.checkDone();
  }

  cheerSmall(x, y, colKey){
    const U = unit(this).U;
    sfx.paint();
    burst(this, x, y, U, PAINT[colKey] || COLOR.kuning, 7);
    if (Math.random() < 0.35) this.kid.react("happy");
  }

  // Cat baru tumbuh dari titik sentuh mengisi bagian itu (tanpa topeng: bentuk diperbesar dari titik di dalamnya).
  fillRegion(r, col, lx, ly){
    const idx = this.regions.indexOf(r);
    const old = this.fills[idx];
    const f = this.add.graphics();
    f.fillStyle(col ? PAINT[col] : 0xffffff, 1);
    for (const s of r.s) fillShape(f, s, lx, ly);
    if (col){ f.fillStyle(0xffffff, 0.22); for (const s of r.s){ const c = center(s); f.fillCircle(c.x - lx - c.r * 0.3, c.y - ly - c.r * 0.3, c.r * 0.35); } }
    f.setPosition(lx, ly).setScale(0.05);
    this.pic.addAt(f, this.pic.getIndex(old) + 1);
    this.fills[idx] = f;
    this.tweens.add({ targets: f, scale: 1, duration: 280, ease: "Cubic.easeOut", onComplete: () => { if (old && old !== f) old.destroy(); } });
  }

  // Cat yang tidak cocok meleleh dan jatuh.
  drip(r, col, lx, ly){
    const f = this.add.graphics();
    f.fillStyle(PAINT[col], 0.9);
    for (const s of r.s) fillShape(f, s, lx, ly);
    f.setPosition(lx, ly).setScale(0.6);
    this.pic.add(f);
    sfx.boing();
    this.tweens.chain({ targets: f, tweens: [
      { scale: 1, duration: 160, ease: "Quad.easeOut" },
      { y: ly + 60, scaleY: 1.3, alpha: 0, duration: 650, ease: "Quad.easeIn" }
    ], onComplete: () => f.destroy() });
    this.wobble(r);
  }

  wobble(r){
    if (!r || !this.pic) return;
    const pic = this.pic;
    if (pic.wob) return; pic.wob = true;
    this.tweens.add({ targets: pic, angle: { from: -2, to: 2 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => { pic.setAngle(0); pic.wob = false; } });
  }

  swirl(x, y){
    const U = unit(this).U;
    for (let i = 0; i < 8; i++){
      const a = i * Math.PI / 4, st = this.add.star(x, y, 5, U * 0.8, U * 2, [PAINT.merah, PAINT.kuning, PAINT.biru][i % 3]).setDepth(12);
      this.tweens.add({ targets: st, x: x + Math.cos(a) * U * 12, y: y + Math.sin(a) * U * 12, angle: 360, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => st.destroy() });
    }
    ring(this, x, y, U, 0xffffff, 5);
  }

  checkDone(){
    if (!this.regions.every(r => r.ok)) return;
    this.active = false;
    this.doneCount++;
    this.dots.fill(this.doneCount - 1);
    this.marks.removeAll(true);
    this.time.delayedCall(300, () => this.comeAlive());
  }

  // ---------- gambar hidup ----------
  comeAlive(){
    const U = unit(this).U, def = this.def;
    sfx.cheer(); confetti(this, U, 40);
    this.mars.jump(U * 8, { face: "happy" }); this.time.delayedCall(200, () => this.kid.react("happy"));
    speak(def.say, { interrupt: true });
    // Mata terbuka lebar lalu berkedip senang.
    for (const e of this.eyes) this.tweens.add({ targets: e, scale: 1.4, duration: 200, yoyo: true, repeat: 1 });
    if (def.key === "kucing") sfx.meow();
    animateAlive(this, this.pic, def.alive, { oranges: def.key === "pohon", done: () => this.next() });
  }

  next(){
    if (this.doneCount >= ROUND) return this.finish();
    const old = this.pic;
    this.tweens.add({ targets: old, x: old.x + this.size * 1.4, angle: 25, alpha: 0, duration: 450, ease: "Back.easeIn", onComplete: () => old.destroy() });
    this.time.delayedCall(250, () => { if (!this.done) this.showPicture(this.queue[this.doneCount], false); });
  }

  hint(){
    if (this.done || !this.active) return;
    const U = unit(this).U;
    let r;
    if (this.order) r = this.req;
    else r = this.regions.find(o => !o.ok);
    if (!r) return;
    const m = this.P.mode;
    let colKey = r.want;
    if ((m === "campur" || m === "pesancampur") && MIX[r.want]) colKey = r.cur ? MIX[r.want].find(c => c !== r.cur) : MIX[r.want][0];
    if (m === "bebas") colKey = this.color;
    this.say(true);
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const ci = this.P.pal.indexOf(colKey);
    const cr = this.crayons[ci >= 0 ? ci : 0];
    const q = visibleSpot(this.regions, r.s[0]);
    const tx = this.pic.x + q.x * this.k, ty = this.pic.y + q.y * this.k;
    const pts = m === "bebas" || this.color === colKey ? [[tx, ty]] : [[cr.x, cr.y], [tx, ty]];
    let i = 0;
    const hop = () => {
      if (!this.hand) return;
      const [x, y] = pts[i % pts.length]; i++;
      this.hand.setPosition(x + U * 2, y + U * 2);
      if (i < pts.length * 2) this.time.delayedCall(900, hop);
      else this.time.delayedCall(900, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
    };
    hop();
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per <= 2 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "warna", stars, result, { count: this.doneCount, mode: this.P.mode }, 1300);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "warna" }); }

  ujiStatus(){
    const ok = this.regions ? this.regions.filter(r => r.ok).length : 0;
    return `warna t${this.tier} ${this.P.mode} gambar=${this.def ? this.def.key : "-"} selesai=${this.doneCount}/${ROUND} bagian=${ok}/${this.regions ? this.regions.length : 0} krayon=${this.color} salah=${this.mistakes} pinta=${this.req ? this.req.n : "-"}`;
  }
  ujiBot(){
    if (this.done || !this.active || this.busy) return;
    const m = this.P.mode;
    const r = this.order ? this.req : this.regions.find(o => !o.ok);
    if (!r) return;
    let colKey = m === "bebas" ? pick(this.P.pal) : r.want;
    if ((m === "campur" || m === "pesancampur") && MIX[r.want]) colKey = r.cur ? MIX[r.want].find(c => c !== r.cur) : MIX[r.want][0];
    // Sesekali salah warna, seperti anak sungguhan.
    if (m !== "bebas" && Math.random() < 0.12) colKey = pick(this.P.pal);
    const ci = this.P.pal.indexOf(colKey);
    if (ci >= 0 && this.sel !== ci){ this.choose(ci); return; }
    const q = visibleSpot(this.regions, r.s[Math.floor(Math.random() * r.s.length)]);
    this.paintAt(this.pic.x + q.x * this.k, this.pic.y + q.y * this.k, true);
  }
}

Object.defineProperties(__exp, { PAINT: { get: () => PAINT, enumerable: true }, PAINT_NAME: { get: () => PAINT_NAME, enumerable: true }, MIX: { get: () => MIX, enumerable: true }, mixOf: { get: () => mixOf, enumerable: true }, TIERS: { get: () => TIERS, enumerable: true }, PICTURES: { get: () => PICTURES, enumerable: true }, fillShape: { get: () => fillShape, enumerable: true }, strokeShape: { get: () => strokeShape, enumerable: true }, shapeHit: { get: () => shapeHit, enumerable: true }, visibleSpot: { get: () => visibleSpot, enumerable: true }, choosePictures: { get: () => choosePictures, enumerable: true }, Warna: { get: () => Warna, enumerable: true } });
},
"src/core/alive.js": function(__exp, __req){
// Gambar yang selesai "hidup": berputar, berenang, terbang, mengepak, melompat, berjalan, berlayar, berkilau atau bergoyang.
// pic = wadah gambar (titik 0,0 di pojok kiri atas kotak 200 x 200, skala k). done dipanggil setelah gerakan selesai
// dan gambar sudah kembali ke tempatnya.
const { unit, fit, COLOR } = __req("src/core/ui.js");
const { sfx } = __req("src/core/audio.js");

function animateAlive(scene, pic, kind, opts = {}){
  const U = unit(scene).U, k = pic.scaleX, S = 200 * k;
  const x0 = pic.x, y0 = pic.y;
  // Pindahkan titik putar ke tengah gambar supaya berputar dan bergoyang dari tengah.
  pic.x += S / 2; pic.y += S / 2; pic.each(o => { o.x -= 100; o.y -= 100; });
  const cx = pic.x, cy = pic.y;
  const back = () => { if (!pic.active) return; scene.tweens.killTweensOf(pic); pic.each(o => { o.x += 100; o.y += 100; }); pic.setPosition(x0, y0).setAngle(0).setScale(k).setAlpha(1); };
  const end = ms => scene.time.delayedCall(ms, () => { back(); opts.done && opts.done(); });
  const bubbles = (x, y, n) => { for (let i = 0; i < n; i++) scene.time.delayedCall(i * 150, () => {
    const b = scene.add.circle(x + (Math.random() - 0.5) * U * 8, y, U * (1 + Math.random() * 1.5), 0xffffff, 0.8).setStrokeStyle(U * 0.4, 0x8ED8FF).setDepth(12);
    sfx.bubble();
    scene.tweens.add({ targets: b, y: y - U * 30, alpha: 0, duration: 1100, onComplete: () => b.destroy() });
  }); };
  const sparks = (x, y, n, spread = U * 8, up = false) => { for (let i = 0; i < n; i++) scene.time.delayedCall(i * 70, () => {
    const s = scene.add.star(x + (Math.random() - 0.5) * spread * 2, y + (Math.random() - 0.5) * spread, 5, U * 0.8, U * 2, [COLOR.kuning, COLOR.oranye, 0xFF8FB1, 0x8ED8FF][i % 4]).setDepth(12);
    scene.tweens.add({ targets: s, y: s.y + (up ? -U * 8 : U * 10), angle: 180, alpha: 0, scale: 1.5, duration: 700, onComplete: () => s.destroy() });
  }); };
  switch (kind){
    case "putar":
      scene.tweens.add({ targets: pic, angle: 360, duration: 1600, ease: "Cubic.easeInOut" });
      scene.tweens.add({ targets: pic, scale: k * 1.12, duration: 400, yoyo: true, repeat: 1 });
      return end(2000);
    case "renang":
      scene.tweens.add({ targets: pic, x: { from: cx, to: cx - S * 0.18 }, duration: 600, yoyo: true, repeat: 1, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, angle: { from: -8, to: 8 }, duration: 200, yoyo: true, repeat: 5, ease: "Sine.easeInOut" });
      bubbles(cx - S * 0.35, cy, 8);
      return end(2500);
    case "terbang":
      scene.tweens.chain({ targets: pic, tweens: [
        { y: cy + S * 0.04, scaleY: k * 0.92, duration: 180 },
        { y: cy - S * 0.35, scaleY: k * 1.05, duration: 700, ease: "Quad.easeOut" },
        { y: cy, scaleY: k, duration: 900, ease: "Bounce.easeOut" }
      ] });
      sparks(cx, cy + S * 0.4, 10);
      return end(2200);
    case "kepak":
      scene.tweens.add({ targets: pic, scaleX: { from: k, to: k * 0.55 }, duration: 160, yoyo: true, repeat: 6, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.18, duration: 900, yoyo: true, ease: "Sine.easeInOut" });
      return end(2400);
    case "lompat":
      scene.tweens.chain({ targets: pic, tweens: [0, 1, 2].flatMap(() => [
        { scaleX: k * 1.1, scaleY: k * 0.88, duration: 110 },
        { y: cy - S * 0.16, scaleX: k * 0.95, scaleY: k * 1.06, duration: 220, ease: "Quad.easeOut" },
        { y: cy, scaleX: k, scaleY: k, duration: 220, ease: "Quad.easeIn" }
      ]) });
      sfx.boing();
      return end(2100);
    case "jalan":
      scene.tweens.add({ targets: pic, x: cx + S * 0.2, duration: 500, yoyo: true, repeat: 1, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.02, duration: 80, yoyo: true, repeat: 11 });
      [0, 300, 600].forEach(t => scene.time.delayedCall(t, () => sfx.chug()));
      return end(2200);
    case "laut":
      scene.tweens.add({ targets: pic, angle: { from: -7, to: 7 }, duration: 450, yoyo: true, repeat: 3, ease: "Sine.easeInOut" });
      scene.tweens.add({ targets: pic, y: cy - S * 0.04, duration: 450, yoyo: true, repeat: 3, ease: "Sine.easeInOut" });
      sfx.splash();
      return end(2200);
    case "kelip":
      scene.tweens.add({ targets: pic, scale: k * 1.08, duration: 300, yoyo: true, repeat: 2, ease: "Sine.easeInOut" });
      sparks(cx, cy, 16, S * 0.5, true);
      sfx.ding();
      return end(2100);
    default: // goyang
      scene.tweens.add({ targets: pic, angle: { from: -9, to: 9 }, duration: 240, yoyo: true, repeat: 4, ease: "Sine.easeInOut" });
      if (opts.oranges) for (let i = 0; i < 3; i++) scene.time.delayedCall(250 + i * 220, () => {
        const o = fit(scene.add.image(cx + (i - 1) * S * 0.2, cy - S * 0.15, "fruit_jeruk"), U * 8).setDepth(12);
        sfx.thud(0.5);
        scene.tweens.add({ targets: o, y: cy + S * 0.45, angle: 200, duration: 700, ease: "Bounce.easeOut", onComplete: () => scene.tweens.add({ targets: o, alpha: 0, duration: 600, delay: 500, onComplete: () => o.destroy() }) });
      });
      return end(2200);
  }
}

Object.defineProperties(__exp, { animateAlive: { get: () => animateAlive, enumerable: true } });
},
"src/missions/gambar.js": function(__exp, __req){
// Misi Menggambar: hubungkan titik bernomor dengan jari. Garisnya berubah jadi gambar yang hidup,
// lalu di akhir level anak bebas mencoret dan memberi cap bintang untuk menghias gambarnya.
// Tingkat 1: 3-4 titik tanpa angka, 2-4: titik bernomor makin banyak, 5: hitung loncat dua (2, 4, 6, ...).
const { unit, sky, text, COLOR, burst, hintHand, onResize, confetti, iconButton } = __req("src/core/ui.js");
const { sfx, speak, pick, hush, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, ring } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { animateAlive } = __req("src/core/alive.js");
const { PAINT, fillShape, strokeShape } = __req("src/missions/warna.js");

const TIERS = [
  { min: 3, max: 4, numbers: false, by: 1 },
  { min: 5, max: 6, numbers: true, by: 1 },
  { min: 7, max: 8, numbers: true, by: 1 },
  { min: 9, max: 10, numbers: true, by: 1 },
  { min: 9, max: 11, numbers: true, by: 2 }
];
const STEP = P => ({ ...P, min: P.min + 1, max: P.max + 1 });
const ROUND = 2;

const C = (x, y, r) => ({ t: "c", x, y, r });
const R = (x, y, w, h, rr = 0) => ({ t: "r", x, y, w, h, rr });
const P = (...pts) => ({ t: "p", pts: pts.map(([x, y]) => ({ x, y })) });
const starPts = (cx, cy, r0, r1, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, r = i % 2 ? r0 : r1; return [Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r)]; });

// dots: titik yang dihubungkan berurutan, lalu kembali ke titik pertama. fill: warna isi.
// under/over: hiasan yang muncul sebagai hadiah di bawah atau di atas gambar setelah selesai.
const SHAPES = [
  { key: "layar", name: "perahu layar", fill: "merah", alive: "laut", say: "Perahunya berlayar!",
    dots: [[100, 24], [100, 140], [34, 140]],
    under: [["cokelat", R(97, 20, 6, 128)], ["biru", R(0, 178, 200, 22, 8)], ["cokelat", P([20, 146], [180, 146], [156, 180], [44, 180])]] },
  { key: "eskrim", name: "es krim", fill: "oranye", alive: "goyang", say: "Es krimnya bergoyang, nyam!",
    dots: [[56, 92], [144, 92], [100, 190]],
    under: [["merahmuda", C(100, 76, 44)]], over: [["merah", C(100, 30, 10)]] },
  { key: "kado", name: "kado", fill: "merahmuda", alive: "lompat", say: "Kadonya melompat! Apa isinya ya?",
    dots: [[48, 72], [152, 72], [152, 172], [48, 172]],
    over: [["kuning", R(93, 72, 14, 100)], ["kuning", R(48, 115, 104, 14)], ["kuning", C(86, 60, 13)], ["kuning", C(114, 60, 13)]] },
  { key: "layang", name: "layang-layang", fill: "biru", alive: "terbang", say: "Layang-layangnya terbang tinggi!",
    dots: [[100, 16], [160, 86], [100, 160], [40, 86]],
    over: [["kuning", P([100, 160], [92, 176], [108, 176])], ["merah", P([96, 178], [84, 190], [100, 192])]] },
  { key: "rumah", name: "rumah", fill: "kuning", alive: "lompat", say: "Rumahnya melompat gembira!",
    dots: [[40, 180], [40, 96], [100, 38], [160, 96], [160, 180]],
    over: [["cokelat", R(86, 130, 28, 50, 6)], ["biru", R(54, 110, 24, 22, 3)], ["biru", R(122, 110, 24, 22, 3)]] },
  { key: "pensil", name: "pensil", fill: "kuning", alive: "goyang", say: "Pensilnya menari!",
    dots: [[70, 24], [130, 24], [130, 140], [100, 188], [70, 140]],
    over: [["merahmuda", R(70, 24, 60, 22, 4)], ["cokelat", P([88, 168], [112, 168], [100, 188])]] },
  { key: "tenda", name: "tenda", fill: "oranye", alive: "goyang", say: "Tendanya bergoyang ditiup angin!",
    dots: [[20, 172], [100, 36], [180, 172], [124, 172], [100, 120], [76, 172]],
    under: [["hijau", R(0, 170, 200, 26, 8)]], over: [["merah", P([100, 36], [100, 14], [124, 22])]] },
  { key: "ikan", name: "ikan", fill: "biru", alive: "renang", say: "Ikannya berenang!",
    dots: [[20, 100], [72, 58], [130, 88], [178, 58], [178, 142], [130, 112], [72, 142]],
    eyes: [[54, 92, 8]] },
  { key: "roket", name: "roket", fill: "merah", alive: "terbang", say: "Roketnya meluncur, wuuush!",
    dots: [[100, 14], [130, 60], [130, 148], [162, 182], [38, 182], [70, 148], [70, 60]],
    over: [["kuning", C(100, 86, 16)]], under: [["oranye", P([78, 182], [100, 198], [122, 182])]] },
  { key: "mahkota", name: "mahkota", fill: "kuning", alive: "kelip", say: "Mahkotanya berkilau!",
    dots: [[30, 160], [30, 68], [66, 110], [100, 48], [134, 110], [170, 68], [170, 160]],
    over: [["merah", C(100, 136, 11)], ["biru", C(60, 138, 9)], ["hijau", C(140, 138, 9)]] },
  { key: "kucing", name: "kucing", fill: "oranye", alive: "goyang", say: "Kucingnya mengeong! Meong!",
    dots: [[50, 172], [28, 110], [40, 26], [80, 66], [120, 66], [160, 26], [172, 110], [150, 172]],
    eyes: [[76, 104, 10], [124, 104, 10]], smile: [100, 140, 16], over: [["merahmuda", P([92, 122], [108, 122], [100, 132])]] },
  { key: "mobil", name: "mobil", fill: "merah", alive: "jalan", say: "Mobilnya berjalan, brum brum!",
    dots: [[18, 150], [18, 110], [60, 104], [80, 66], [140, 66], [160, 104], [184, 110], [184, 150]],
    over: [["cokelat", C(56, 152, 19)], ["cokelat", C(146, 152, 19)], ["biru", P([74, 102], [88, 76], [132, 76], [146, 102])]] },
  { key: "jamur", name: "jamur", fill: "merah", alive: "lompat", say: "Jamurnya melompat-lompat!",
    dots: [[26, 104], [48, 52], [100, 28], [152, 52], [174, 104], [122, 104], [126, 176], [74, 176], [78, 104]],
    over: [["kuning", C(64, 76, 10)], ["kuning", C(104, 56, 12)], ["kuning", C(142, 80, 10)]], eyes: [[88, 136, 6], [112, 136, 6]] },
  { key: "bintang", name: "bintang", fill: "kuning", alive: "putar", say: "Bintangnya berputar dan berkilau!",
    dots: starPts(100, 104, 40, 92), eyes: [[86, 100, 7], [114, 100, 7]], smile: [100, 116, 14] },
  { key: "hati", name: "hati", fill: "merah", alive: "kelip", say: "Hatinya berdebar, sayang semuanya!",
    dots: [[100, 182], [40, 124], [22, 82], [32, 48], [64, 34], [100, 58], [136, 34], [168, 48], [178, 82], [160, 124]],
    eyes: [[78, 92, 8], [122, 92, 8]], smile: [100, 112, 14] },
  { key: "cemara", name: "pohon cemara", fill: "hijau", alive: "kelip", say: "Pohonnya berkelip-kelip!",
    dots: [[100, 16], [142, 68], [120, 68], [158, 116], [132, 116], [170, 162], [30, 162], [68, 116], [42, 116], [80, 68], [58, 68]],
    under: [["cokelat", R(88, 160, 24, 32, 4)]], over: [["merah", C(84, 104, 6)], ["biru", C(120, 132, 6)], ["kuning", C(100, 76, 6)]] }
];

function chooseShapes(P, n = ROUND){
  let ok = SHAPES.filter(s => s.dots.length >= P.min && s.dots.length <= P.max);
  if (ok.length < n) ok = SHAPES.filter(s => s.dots.length >= P.min - 1 && s.dots.length <= P.max + 1);
  return Phaser.Utils.Array.Shuffle(ok.slice()).slice(0, n);
}
const BRUSH = ["merah", "oranye", "kuning", "hijau", "biru", "ungu", "merahmuda"];

class Gambar extends Phaser.Scene {
  constructor(){ super("gambar"); }

  create(){
    this.noTrail = true;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "gambar", TIERS, STEP);
    this.firstTime = d.wins.gambar === 0;
    this.mistakes = 0; this.doneCount = 0; this.done = false; this.hand = null; this.pressing = false; this.phase = "dots";
    this.talk = talker(this, 3500);
    this.queue = chooseShapes(this.P);
    wipeIn(this);

    // Meja gambar: papan tulis kapur hijau di dinding biru muda.
    sky(this, 0xD9F1FF, 0xBDE4FA);
    const g = this.add.graphics();
    g.fillStyle(0xE9B07A, 1); g.fillRect(0, H * 0.9, W, H * 0.1);
    if (landscape){ this.size = Math.min(H * 0.8, W * 0.55); this.cx = W * 0.5; this.cy = H * 0.53; }
    else { this.size = Math.min(W * 0.9, H * 0.52); this.cx = W / 2; this.cy = U * 20 + this.size / 2 + Math.max(0, H - U * 48 - U * 20 - this.size) * 0.35; }
    const S = this.size;
    // Kertas gambar berkisi lembut.
    const paper = this.add.graphics().setDepth(1);
    paper.fillStyle(0x2B2350, 0.12); paper.fillRoundedRect(this.cx - S * 0.54 + U, this.cy - S * 0.54 + U * 1.5, S * 1.08, S * 1.08, U * 4);
    paper.fillStyle(0xFFFDF6, 1); paper.fillRoundedRect(this.cx - S * 0.54, this.cy - S * 0.54, S * 1.08, S * 1.08, U * 4);
    paper.lineStyle(U * 0.25, 0xCFE8F7, 1);
    for (let t = 0.1; t < 1.05; t += 0.1){ paper.lineBetween(this.cx - S * 0.52, this.cy - S * 0.54 + S * 1.08 * t, this.cx + S * 0.52, this.cy - S * 0.54 + S * 1.08 * t); }
    paper.lineStyle(U * 0.6, COLOR.garis, 1); paper.strokeRoundedRect(this.cx - S * 0.54, this.cy - S * 0.54, S * 1.08, S * 1.08, U * 4);
    this.paperBox = { x0: this.cx - S * 0.54, y0: this.cy - S * 0.54, x1: this.cx + S * 0.54, y1: this.cy + S * 0.54 };

    const mh = U * (landscape ? 24 : 20), footY = landscape ? H * 0.95 : H - U * 24;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 13, footY, mh).setDepth(20);
    this.kid = rig(this, "kid", landscape ? W - U * 14 : W - U * 13, footY, landscape ? mh * 0.85 : mh * 0.8).setDepth(20);
    this.mars.hitArea().on("pointerdown", () => { this.mars.react("happy"); this.say(true); });
    this.kid.hitArea().on("pointerdown", () => { this.kid.react("happy"); sfx.giggle(); });

    this.dots = progressDots(this, ROUND, "iconStar");
    homeButton(this, () => this.leave());

    this.rubber = this.add.graphics().setDepth(6);
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.pressing = true; this.touch(p.x, p.y, true); });
    this.input.on("pointermove", p => { if (this.pressing) this.touch(p.x, p.y, false); });
    this.input.on("pointerup", () => { this.pressing = false; this.rubber.clear(); this.lastPt = null; });

    this.idle = idleHint(this, () => this.hint());
    this.time.delayedCall(350, () => this.showShape(this.queue[0], true));
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  label(i){ return (i + 1) * this.P.by; }

  showShape(def, first){
    const U = unit(this).U, S = this.size, k = S / 200;
    this.def = def; this.k = k;
    const pic = this.add.container(this.cx - S / 2, this.cy - S / 2).setDepth(2);
    this.pic = pic;
    this.underG = this.add.graphics(); this.fillG = this.add.graphics(); this.ink = this.add.graphics(); this.overG = this.add.graphics();
    this.deco = this.add.container(0, 0);
    this.dotLayer = this.add.container(0, 0);
    pic.add([this.underG, this.fillG, this.ink, this.overG, this.deco, this.dotLayer]);
    this.pts = def.dots.map(([x, y]) => ({ x, y }));
    this.at = -1; this.active = true;
    // Titik-titik: angka di luar bentuk, titik berikutnya berdenyut.
    const cxm = this.pts.reduce((a, p) => a + p.x, 0) / this.pts.length, cym = this.pts.reduce((a, p) => a + p.y, 0) / this.pts.length;
    this.dotObjs = this.pts.map((p, i) => {
      const o = this.add.circle(p.x, p.y, 6.5, 0xffffff).setStrokeStyle(3, COLOR.garis);
      this.dotLayer.add(o);
      if (this.P.numbers){
        const a = Math.atan2(p.y - cym, p.x - cxm);
        const tx = Phaser.Math.Clamp(p.x + Math.cos(a) * 15, 14, 186), ty = Phaser.Math.Clamp(p.y + Math.sin(a) * 15, 10, 190);
        const t = text(this, tx, ty, String(this.label(i)), 15, "#3D8BFF", "#ffffff");
        this.dotLayer.add(t); o.num = t;
      }
      o.setScale(0); this.tweens.add({ targets: o, scale: 1, duration: 250, delay: 100 + i * 70, ease: "Back.easeOut" });
      return o;
    });
    this.pulse = this.add.circle(0, 0, 13, 0xFFD23F, 0.5).setStrokeStyle(3, COLOR.oranye); this.dotLayer.addAt(this.pulse, 0);
    this.tweens.add({ targets: this.pulse, scale: 1.5, alpha: 0.2, duration: 600, yoyo: true, repeat: -1 });
    this.movePulse();
    pic.setScale(k * 0.3).setAlpha(0);
    this.tweens.add({ targets: pic, scale: k, alpha: 1, duration: 400, ease: "Back.easeOut" });
    sfx.swoosh();
    const startWord = this.P.numbers ? `angka ${angka(this.label(0))}` : "titik yang berkedip";
    this.time.delayedCall(first ? 600 : 300, () => this.talk(`Ayo gambar! Mulai dari ${startWord}, lalu sambung titiknya.`, { force: true }));
    if (this.firstTime && first) this.time.delayedCall(2400, () => this.hint());
  }

  // Titik berikutnya yang dituju (setelah titik terakhir: kembali ke titik pertama).
  nextIdx(){ return this.at + 1 >= this.pts.length ? 0 : this.at + 1; }
  movePulse(){
    const p = this.pts[this.at < 0 ? 0 : this.nextIdx()];
    this.pulse.setPosition(p.x, p.y);
  }
  local(x, y){ return { x: (x - this.pic.x) / this.k, y: (y - this.pic.y) / this.k }; }

  touch(x, y, tap){
    if (this.phase === "hias") return this.scribble(x, y, tap);
    if (!this.active || this.done) return;
    const U = unit(this).U, q = this.local(x, y), tol = Math.max(14, U * 7 / this.k);
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const near = this.pts.findIndex(p => Math.hypot(p.x - q.x, p.y - q.y) < tol);
    if (this.at < 0){
      if (near === 0) return this.reach(0);
      if (tap){ if (near > 0){ this.wrong(near); } else { sfx.soft(); ring(this, x, y, U); } }
      return;
    }
    const want = this.nextIdx();
    if (near === want) return this.reach(want);
    if (tap && near >= 0 && near !== this.at){ this.wrong(near); return; }
    // Garis karet dari titik terakhir ke jari.
    const a = this.pts[this.at];
    this.rubber.clear();
    this.rubber.lineStyle(U * 1.2, PAINT[BRUSH[(this.at) % BRUSH.length]], 0.6);
    this.rubber.lineBetween(this.pic.x + a.x * this.k, this.pic.y + a.y * this.k, x, y);
  }

  wrong(i){
    this.mistakes++;
    const o = this.dotObjs[i];
    this.tweens.add({ targets: o, x: o.x + 4, duration: 50, yoyo: true, repeat: 3 });
    sfx.soft();
    const want = this.at < 0 ? 0 : this.nextIdx();
    this.talk(this.P.numbers ? `Cari angka ${angka(this.label(want))}!` : "Cari titik yang berkedip!", { force: true });
    this.mars.react("no");
  }

  reach(i){
    const U = unit(this).U;
    const prev = this.at;
    const o = this.dotObjs[i];
    if (prev >= 0){
      const a = this.pts[prev], b = this.pts[i];
      const col = PAINT[BRUSH[prev % BRUSH.length]];
      // Garis tumbuh dari titik lama ke titik baru.
      const seg = { t: 0 };
      this.tweens.add({ targets: seg, t: 1, duration: 160, onUpdate: () => {
        this.ink.lineStyle(6, col, 1);
        this.ink.lineBetween(a.x, a.y, a.x + (b.x - a.x) * seg.t, a.y + (b.y - a.y) * seg.t);
      } });
    }
    this.rubber.clear();
    o.setFillStyle(COLOR.kuning);
    this.tweens.add({ targets: o, scale: 1.8, duration: 120, yoyo: true });
    const wx = this.pic.x + o.x * this.k, wy = this.pic.y + o.y * this.k;
    burst(this, wx, wy, U, COLOR.kuning, 5);
    const closing = prev === this.pts.length - 1 && i === 0;
    const count = closing ? this.pts.length : i + 1;
    sfx.count(Math.min(10, count));
    if (this.P.numbers && !closing) speak(angka(this.label(i)), { interrupt: true, rate: 1.1 });
    this.at = i;
    // Tunggu garis terakhir selesai tumbuh dulu, supaya garis tepi akhirnya tidak tertimpa.
    if (closing){ this.active = false; this.pressing = false; this.time.delayedCall(190, () => { if (!this.done) this.complete(); }); return; }
    if (prev === this.pts.length - 2) this.time.delayedCall(250, () => this.talk(this.P.numbers ? `Kembali ke angka ${angka(this.label(0))}!` : "Kembali ke titik pertama!", { force: true }));
    this.movePulse();
  }

  complete(){
    const U = unit(this).U, def = this.def;
    this.active = false; this.pressing = false;
    this.doneCount++;
    this.dots.fill(this.doneCount - 1);
    this.pulse.destroy();
    this.tweens.add({ targets: this.dotLayer, alpha: 0, duration: 300 });
    // Isi bentuk tumbuh dari tengah, lalu hiasan hadiah muncul satu per satu.
    const poly = P(...def.dots);
    const cxm = this.pts.reduce((a, p) => a + p.x, 0) / this.pts.length, cym = this.pts.reduce((a, p) => a + p.y, 0) / this.pts.length;
    this.fillG.clear(); this.fillG.fillStyle(PAINT[def.fill], 1); fillShape(this.fillG, poly, cxm, cym);
    this.fillG.setPosition(cxm, cym).setScale(0);
    this.tweens.add({ targets: this.fillG, scale: 1, duration: 380, ease: "Back.easeOut" });
    this.ink.clear(); this.ink.lineStyle(5, COLOR.garis, 1); strokeShape(this.ink, poly);
    sfx.paint();
    const pieces = [...(def.under || []).map(p => [p, this.underG]), ...(def.over || []).map(p => [p, this.overG])];
    pieces.forEach(([[col, s], g], n) => this.time.delayedCall(300 + n * 140, () => {
      g.fillStyle(PAINT[col], 1); fillShape(g, s); g.lineStyle(3.5, COLOR.garis, 1); strokeShape(g, s); sfx.pop();
    }));
    for (const [ex, ey, er] of def.eyes || []){
      const w = this.add.circle(ex, ey, er, 0xffffff).setStrokeStyle(2.5, COLOR.garis), pu = this.add.circle(ex + er * 0.15, ey + er * 0.1, er * 0.55, COLOR.garis);
      this.deco.add([w, pu]); w.setScale(0); pu.setScale(0);
      this.tweens.add({ targets: [w, pu], scale: 1, duration: 250, delay: 500, ease: "Back.easeOut" });
    }
    if (def.smile){ const [sx, sy, sw] = def.smile; const sm = this.add.graphics(); sm.lineStyle(3.2, COLOR.garis, 1); sm.beginPath(); sm.arc(sx, sy - sw * 0.5, sw * 0.6, 0.5, Math.PI - 0.5); sm.strokePath(); this.deco.add(sm); }
    const wait = 500 + pieces.length * 140;
    this.time.delayedCall(wait, () => {
      sfx.cheer(); confetti(this, U, 36);
      this.mars.jump(U * 8, { face: "happy" }); this.time.delayedCall(200, () => this.kid.react("happy"));
      speak(def.say, { interrupt: true });
      if (def.key === "kucing") sfx.meow();
      animateAlive(this, this.pic, def.alive, { done: () => this.afterAlive() });
    });
  }

  afterAlive(){
    if (this.done) return;
    if (this.doneCount < ROUND){
      const old = this.pic;
      this.tweens.add({ targets: old, x: old.x + this.size * 1.4, angle: 25, alpha: 0, duration: 450, ease: "Back.easeIn", onComplete: () => old.destroy() });
      this.time.delayedCall(250, () => { if (!this.done) this.showShape(this.queue[this.doneCount], false); });
      return;
    }
    this.startHias();
  }

  // ---------- menghias bebas ----------
  startHias(){
    const { W, H, U, landscape } = unit(this);
    this.phase = "hias"; this.strokes = 0; this.brush = 0;
    this.paintG = this.add.graphics().setDepth(5);
    // Krayon bulat untuk menghias.
    this.brushBtns = BRUSH.map((k, i) => {
      const n = BRUSH.length, step = landscape ? Math.min(H * 0.7 / n, U * 11) : Math.min((W - U * 30) / n, U * 11);
      const x = landscape ? W - U * 30 : W / 2 - step * n / 2 + step * (i + 0.5) - U * 6;
      const y = landscape ? H / 2 - step * n / 2 + step * (i + 0.5) : H - U * 8;
      const b = this.add.circle(x, y, step * 0.4, PAINT[k]).setStrokeStyle(U * 0.6, COLOR.garis).setDepth(30).setInteractive({ useHandCursor: true });
      b.setScale(0); this.tweens.add({ targets: b, scale: i === 0 ? 1.25 : 1, duration: 250, delay: i * 50, ease: "Back.easeOut" });
      b.on("pointerdown", () => { this.brush = i; sfx.pick(); speak(k === "merahmuda" ? "merah muda!" : k + "!", { interrupt: true }); this.brushBtns.forEach((o, j) => o.setScale(j === i ? 1.25 : 1)); });
      return b;
    });
    const bx = landscape ? W - U * 30 : W - U * 12, by = landscape ? H - U * 12 : H - U * 8;
    this.doneBtn = iconButton(this, bx, by, U * 15, "iconCheck", COLOR.hijau || 0x5CCB5F, () => this.endHias()).setDepth(31);
    this.doneBtn.setScale(0); this.tweens.add({ targets: this.doneBtn, scale: 1, duration: 300, ease: "Back.easeOut", delay: 400 });
    this.talk("Sekarang hias gambarmu! Coret sesukamu, atau ketuk untuk cap bintang.", { force: true });
    this.hiasIdle = 0;
  }

  scribble(x, y, tap){
    const U = unit(this).U, b = this.paperBox;
    if (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1){ this.lastPt = null; return; }
    this.idle.poke(); this.hiasIdle = 0;
    const col = PAINT[BRUSH[this.brush]];
    if (tap){
      // Ketuk = cap bintang kecil; geser = garis krayon.
      this.lastPt = { x, y, t: this.time.now };
      const st = this.add.star(x, y, 5, U * 1.4, U * 3.2, col).setStrokeStyle(U * 0.4, COLOR.garis).setDepth(5).setScale(0);
      this.tweens.add({ targets: st, scale: 1, angle: 72, duration: 220, ease: "Back.easeOut" });
      this.stamps = (this.stamps || []); this.stamps.push(st);
      sfx.pop(); this.strokes++;
      return;
    }
    if (!this.lastPt){ this.lastPt = { x, y }; return; }
    const d = Math.hypot(x - this.lastPt.x, y - this.lastPt.y);
    if (d < U * 0.8) return;
    this.paintG.lineStyle(U * 2.2, col, 1);
    this.paintG.lineBetween(this.lastPt.x, this.lastPt.y, x, y);
    this.paintG.fillStyle(col, 1); this.paintG.fillCircle(x, y, U * 1.1);
    this.lastPt = { x, y };
    if (!this.scrT || this.time.now - this.scrT > 110){ this.scrT = this.time.now; sfx.scribble(); this.strokes++; }
    if (Math.random() < 0.08) burst(this, x, y, U * 0.6, col, 3);
    if (this.strokes === 12) this.talk("Bagus! Kalau sudah, ketuk tanda centang.", { force: true });
  }

  endHias(){
    if (this.done) return;
    const U = unit(this).U;
    this.phase = "end";
    this.brushBtns.forEach(b => b.disableInteractive());
    sfx.star(); confetti(this, U, 30);
    speak(this.strokes > 3 ? "Wah, gambarmu cantik sekali!" : "Gambarnya selesai!", { interrupt: true });
    // Gambar dan coretan melompat bersama sebagai penutup.
    const all = [this.pic, this.paintG, ...(this.stamps || [])];
    this.tweens.add({ targets: all, y: "-=" + U * 3, duration: 180, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    this.finish();
  }

  hint(){
    if (this.done) return;
    const U = unit(this).U;
    if (this.phase === "hias"){
      this.hiasIdle = (this.hiasIdle || 0) + 1;
      if (this.hiasIdle >= 3) return this.endHias();
      this.talk("Coret-coret di kertas, atau ketuk centang kalau sudah.", { force: true });
      return;
    }
    if (!this.active) return;
    const i = this.at < 0 ? 0 : this.nextIdx();
    this.talk(this.P.numbers ? `Sambung ke angka ${angka(this.label(i))}!` : "Geser jarimu ke titik yang berkedip!", { force: true });
    if (this.hand) return;
    this.hand = hintHand(this, U);
    const from = this.at < 0 ? this.pts[0] : this.pts[this.at], to = this.pts[i];
    const fx = this.pic.x + from.x * this.k, fy = this.pic.y + from.y * this.k, tx = this.pic.x + to.x * this.k, ty = this.pic.y + to.y * this.k;
    this.hand.setPosition(fx + U * 2, fy + U * 2);
    this.tweens.add({ targets: this.hand, x: tx + U * 2, y: ty + U * 2, duration: 1100, delay: 300, repeat: 1, repeatDelay: 300,
      onComplete: () => { if (this.hand){ this.hand.destroy(); this.hand = null; } } });
  }

  say(){ if (this.phase === "hias") return this.hint(); if (this.active) this.hint(); }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    const per = this.mistakes / ROUND;
    const stars = per <= 1 ? 3 : per <= 3 ? 2 : 1;
    const result = per <= 3 ? "win" : "ok";
    this.mars.rest("happy");
    this.time.delayedCall(200, () => this.mars.jump(U * 8, { face: "happy", back: false }));
    endRound(this, "gambar", stars, result, { count: this.doneCount, by: this.P.by }, 1800);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "gambar" }); }

  ujiStatus(){
    return `gambar t${this.tier} ${this.def ? this.def.key : "-"} fase=${this.phase} titik=${this.at + 1}/${this.pts ? this.pts.length : 0} selesai=${this.doneCount}/${ROUND} salah=${this.mistakes} coret=${this.strokes || 0}`;
  }
  ujiBot(){
    if (this.done) return;
    if (this.phase === "hias"){
      const b = this.paperBox, x = Phaser.Math.Between(b.x0 + 20, b.x1 - 20), y = Phaser.Math.Between(b.y0 + 20, b.y1 - 20);
      if ((this.strokes || 0) < 8){ this.scribble(x, y, true); this.lastPt = { x, y }; this.scribble(x + 30, y + 10, false); this.scribble(x + 60, y - 10, false); }
      else this.endHias();
      return;
    }
    if (!this.active) return;
    const i = this.at < 0 ? 0 : this.nextIdx();
    let p = this.pts[i];
    if (Math.random() < 0.1 && this.pts.length > 3) p = this.pts[(i + 2) % this.pts.length];
    this.touch(this.pic.x + p.x * this.k, this.pic.y + p.y * this.k, true);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, SHAPES: { get: () => SHAPES, enumerable: true }, chooseShapes: { get: () => chooseShapes, enumerable: true }, Gambar: { get: () => Gambar, enumerable: true } });
},
"src/missions/puzzle.js": function(__exp, __req){
// Misi Puzzle Ajaib: gambar terpotong-potong melayang di nampan. Anak menyeret potongan ke bingkai.
// Potongan yang pas berbunyi "klik" dan menempel; kalau semua sudah terpasang, gambarnya hidup (melompat, tersenyum).
// Dari game lama Puzzle Belahan (pasangkan belahan kiri-kanan), dibuat bertingkat sampai 9 potong.
// Tidak ada gagal: potongan yang tidak cocok melayang pulang ke nampan, hanya bintang yang berkurang.
const { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti } = __req("src/core/ui.js");
const { sfx, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo } = __req("src/core/anim.js");
const { ART } = __req("src/core/art.js");

// Phaser membaca data URI sebagai base64.
const svg64 = k => "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(ART[k].svg)));
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// cols x rows: potongan. extra: potongan pengecoh dari gambar lain. ghost: bayangan gambar di bingkai (petunjuk).
// rounds: jumlah gambar per level. snap: seberapa dekat potongan harus dilepas (dibanding ukuran potongan).
const TIERS = [
  { cols: 2, rows: 1, extra: 0, ghost: 0.28, rounds: 3, snap: 0.75 },
  { cols: 2, rows: 1, extra: 1, ghost: 0.22, rounds: 3, snap: 0.65, mixSplit: true },
  { cols: 2, rows: 2, extra: 0, ghost: 0.2, rounds: 2, snap: 0.55 },
  { cols: 3, rows: 2, extra: 1, ghost: 0.12, rounds: 2, snap: 0.5 },
  { cols: 3, rows: 3, extra: 1, ghost: 0, rounds: 2, snap: 0.45 }
];
const STEP = P => P.extra === 0 && P.rows === 1 ? { ...P, rounds: P.rounds + 1 } : { ...P, extra: P.extra + 1 };
// Gambar puzzle: tekstur yang sudah ada di game, warna kartu latar, dan wajah gembira bila ada.
const PICS = [
  { key: "fruit_jeruk", name: "jeruk", bg: 0xFFE2B8 },
  { key: "fruit_apel", name: "apel", bg: 0xFFD3D3 },
  { key: "fruit_pisang", name: "pisang", bg: 0xFFF3B0 },
  { key: "fruit_anggur", name: "anggur", bg: 0xE6D8FF },
  { key: "fruit_pir", name: "pir", bg: 0xDDF5C2 },
  { key: "catOrange", happy: "catOrangeHappy", name: "kucing oranye", bg: 0xCFEAFF, meow: true },
  { key: "catWhite", happy: "catWhiteHappy", name: "kucing putih", bg: 0xFFD9E6, meow: true },
  { key: "catBlack", happy: "catBlackHappy", name: "kucing hitam", bg: 0xFFF0C2, meow: true },
  { key: "duck", happy: "duckHappy", name: "bebek", bg: 0xC9F0F2 },
  { key: "butterfly", name: "kupu-kupu", bg: 0xE2F7D4 },
  { key: "marsHappy", name: "Super Mars", bg: 0xFFE7C2 },
  { key: "engine", name: "kereta", bg: 0xD8ECFF },
  { key: "sun", name: "matahari", bg: 0xCDEBFF },
  { key: "tree", name: "pohon jeruk", bg: 0xE4F6D2 }
];
const LINE = COLOR.garis;

// Bagi bingkai F x F menjadi potongan; tiap potongan tahu baris, kolom dan kotaknya.
function cutPieces(cols, rows, F){
  const pw = F / cols, ph = F / rows, out = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({ c, r, x: c * pw, y: r * ph, w: pw, h: ph });
  return out;
}

class Puzzle extends Phaser.Scene {
  constructor(){ super("puzzle"); }

  // Gambar puzzle dibuat ulang dalam resolusi besar supaya tetap tajam saat memenuhi bingkai.
  preload(){
    const S = Math.ceil(Math.min(1400, Math.min(this.scale.width, this.scale.height) * 0.72));
    for (const p of PICS) for (const k of [p.key, p.happy]){
      if (!k || !ART[k] || this.textures.exists("pz_" + k)) continue;
      const r = ART[k].h / ART[k].w;
      this.load.svg("pz_" + k, svg64(k), r > 1 ? { width: Math.ceil(S / r), height: S } : { width: S, height: Math.ceil(S * r) });
    }
  }
  big(k){ return this.textures.exists("pz_" + k) ? "pz_" + k : k; }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "puzzle", TIERS, STEP);
    this.firstTime = d.wins.puzzle === 0;
    this.round = 0; this.mistakes = 0; this.done = false; this.busy = true; this.hand = null; this.pieces = [];
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Ruang bermain: dinding pastel berbintik, karpet bundar, rak mainan.
    sky(this, 0xFFF1DC, 0xFFE2C2);
    const g = this.add.graphics();
    g.fillStyle(0xFFFFFF, 0.35); for (let i = 0; i < 30; i++) g.fillCircle(((i * 0.37) % 1) * W, ((i * 0.61) % 1) * H * 0.7, U * (0.6 + (i % 3) * 0.3));
    g.fillStyle(0xF4C9A0, 1); g.fillRect(0, H * 0.86, W, H * 0.14);
    g.fillStyle(0xA8D8F0, 1); g.fillEllipse(W / 2, H * 0.95, W * 0.9, H * 0.12);
    g.fillStyle(0xC9E9F8, 1); g.fillEllipse(W / 2, H * 0.95, W * 0.7, H * 0.08);

    // Bingkai dan nampan.
    let F, fx, fy, tray;
    if (landscape){
      F = Math.min(H * 0.66, W * 0.36); fx = W * 0.42; fy = H * 0.54;
      tray = { x0: W * 0.65, y0: H * 0.18, x1: W - U * 4, y1: H * 0.92 };
    } else {
      F = Math.min(W * 0.78, H * 0.42); fx = W / 2; fy = U * 20 + F / 2;
      tray = { x0: U * 4, y0: fy + F / 2 + U * 5, x1: W - U * 4, y1: H * 0.86 - U * 2 };
    }
    this.F = F; this.fx = fx; this.fy = fy; this.tray = tray;
    this.frame0 = { x: fx - F / 2, y: fy - F / 2 };
    const fr = this.add.graphics().setDepth(2);
    fr.fillStyle(LINE, 0.15); fr.fillRoundedRect(fx - F / 2 - U * 2 + U, fy - F / 2 - U * 2 + U * 1.5, F + U * 4, F + U * 4, U * 4);
    fr.fillStyle(0xC98A4B, 1); fr.fillRoundedRect(fx - F / 2 - U * 2, fy - F / 2 - U * 2, F + U * 4, F + U * 4, U * 4);
    fr.fillStyle(0xFFFDF6, 1); fr.fillRect(fx - F / 2, fy - F / 2, F, F);
    fr.lineStyle(U * 0.6, LINE, 1); fr.strokeRoundedRect(fx - F / 2 - U * 2, fy - F / 2 - U * 2, F + U * 4, F + U * 4, U * 4);
    // Paku hias di sudut bingkai.
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) fr.fillStyle(0xFFD23F, 1).fillCircle(fx + sx * (F / 2 + U), fy + sy * (F / 2 + U), U * 0.9);
    this.slotG = this.add.graphics().setDepth(3);
    this.ghost = this.add.container(fx - F / 2, fy - F / 2).setDepth(3);

    const mh = U * (landscape ? 24 : 15), footY = landscape ? H * 0.95 : H * 0.97;
    this.mars = rig(this, "mars", landscape ? U * 12 : U * 9, footY, mh).setDepth(4);
    this.kid = rig(this, "kid", landscape ? U * 25 : W - U * 9, footY, mh * 0.8).setDepth(4);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Ayo pasang potongannya!", { force: true }); });

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 5000);

    // Seret potongan.
    this.input.on("dragstart", (p, o) => this.lift(o));
    this.input.on("drag", (p, o, x, y) => { if (o.held){ o.x = x; o.y = y; this.moved(o, p); } });
    this.input.on("dragend", (p, o) => this.drop(o, p));

    this.order = Phaser.Utils.Array.Shuffle(PICS.slice());
    if (this.firstTime) this.order.sort((a, b) => (a.key === "fruit_jeruk" ? -1 : 0) - (b.key === "fruit_jeruk" ? -1 : 0));
    this.time.delayedCall(600, () => this.startPicture());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- satu gambar ----------
  startPicture(){
    const { U } = unit(this);
    const P = this.P, F = this.F;
    const pic = this.order[this.round % this.order.length];
    this.pic = pic;
    let cols = P.cols, rows = P.rows;
    if (P.mixSplit && Math.random() < 0.5){ cols = 1; rows = 2; }
    this.cols = cols; this.rows = rows;
    const cuts = cutPieces(cols, rows, F);
    // Gambar di dalam kartu: diperkecil supaya muat dengan sedikit pinggir.
    this.layout = this.fitPic(this.big(pic.key), F);

    // Petak sasaran: garis putus-putus, bayangan gambar samar sebagai petunjuk.
    this.ghost.removeAll(true);
    if (P.ghost > 0){
      const gb = this.add.graphics(); gb.fillStyle(pic.bg, P.ghost * 1.6); gb.fillRect(0, 0, F, F);
      const gi = this.picImage(this.big(pic.key), this.layout).setAlpha(P.ghost);
      this.ghost.add([gb, gi]);
      this.ghost.setAlpha(0); this.tweens.add({ targets: this.ghost, alpha: 1, duration: 400 });
    }
    this.drawSlots(cuts, null);

    // Potongan asli dan pengecoh dari gambar lain.
    const others = PICS.filter(o => o !== pic);
    const parts = cuts.map(cut => this.makePiece(pic, this.layout, cut, true));
    for (let i = 0; i < P.extra; i++){
      const o = pick(others), cut = pick(cuts);
      parts.push(this.makePiece(o, this.fitPic(this.big(o.key), F), cut, false));
    }
    this.pieces = parts;
    this.placed = 0; this.need = cuts.length;
    this.scatter(parts);
    this.busy = false;
    const first = this.round === 0;
    if (first) this.talk(this.firstTime ? "Gambarnya terpotong! Seret potongannya ke bingkai, ya." : pick(["Ayo susun puzzlenya!", "Potongannya ke mana, ya?"]), { force: true });
    else this.talk(pick(["Gambar baru! Ayo susun!", "Ini gambar apa, ya? Ayo pasang!"]), { force: true });
    if (this.firstTime && first) this.time.delayedCall(1400, () => this.hint());
  }

  fitPic(key, F){
    const tex = this.textures.get(key).getSourceImage();
    const k = Math.min(F * 0.86 / tex.width, F * 0.86 / tex.height);
    return { sc: k, x0: (F - tex.width * k) / 2, y0: (F - tex.height * k) / 2, tw: tex.width, th: tex.height };
  }
  picImage(key, L){ return this.add.image(L.x0, L.y0, key).setOrigin(0).setScale(L.sc); }

  drawSlots(cuts, filled){
    const U = unit(this).U, g = this.slotG, x0 = this.frame0.x, y0 = this.frame0.y;
    g.clear();
    g.lineStyle(U * 0.45, LINE, 0.35);
    for (const c of cuts){
      // Garis putus-putus di tepi tiap petak.
      const pts = [[c.x, c.y], [c.x + c.w, c.y], [c.x + c.w, c.y + c.h], [c.x, c.y + c.h], [c.x, c.y]];
      for (let i = 0; i < 4; i++){
        const [ax, ay] = pts[i], [bx, by] = pts[i + 1], len = Math.hypot(bx - ax, by - ay), n = Math.max(2, Math.floor(len / (U * 2.4)));
        for (let j = 0; j < n; j += 2) g.lineBetween(x0 + ax + (bx - ax) * j / n, y0 + ay + (by - ay) * j / n, x0 + ax + (bx - ax) * (j + 1) / n, y0 + ay + (by - ay) * (j + 1) / n);
      }
    }
  }

  // Potongan: kartu latar berwarna + bagian gambar yang dipotong, dengan bingkai tebal supaya mudah dilihat.
  makePiece(pic, L, cut, real){
    const U = unit(this).U;
    const c = this.add.container(0, 0).setDepth(20);
    const shadow = this.add.graphics(); shadow.fillStyle(LINE, 0.18); shadow.fillRoundedRect(-cut.w / 2 + U * 0.8, -cut.h / 2 + U * 1.2, cut.w, cut.h, U * 1.5);
    const bg = this.add.graphics(); bg.fillStyle(pic.bg, 1); bg.fillRect(-cut.w / 2, -cut.h / 2, cut.w, cut.h);
    c.add([shadow, bg]);
    // Bagian gambar: gambar utuh digeser lalu dipotong sesuai petak.
    const ix0 = Math.max(cut.x, L.x0), iy0 = Math.max(cut.y, L.y0);
    const ix1 = Math.min(cut.x + cut.w, L.x0 + L.tw * L.sc), iy1 = Math.min(cut.y + cut.h, L.y0 + L.th * L.sc);
    if (ix1 > ix0 && iy1 > iy0){
      const img = this.add.image(L.x0 - cut.x - cut.w / 2, L.y0 - cut.y - cut.h / 2, this.big(pic.key)).setOrigin(0).setScale(L.sc);
      img.setCrop((ix0 - L.x0) / L.sc, (iy0 - L.y0) / L.sc, (ix1 - ix0) / L.sc, (iy1 - iy0) / L.sc);
      c.add(img);
    }
    const edge = this.add.graphics(); edge.lineStyle(U * 0.55, LINE, 1); edge.strokeRect(-cut.w / 2, -cut.h / 2, cut.w, cut.h);
    c.add(edge);
    c.cut = cut; c.real = real; c.pic = pic; c.shadow = shadow; c.edge = edge;
    c.target = { x: this.frame0.x + cut.x + cut.w / 2, y: this.frame0.y + cut.y + cut.h / 2 };
    c.setSize(cut.w, cut.h);
    c.setInteractive({ useHandCursor: true, draggable: true });
    c.on("pointerdown", () => { c.downAt = this.time.now; });
    c.on("pointerup", () => { if (!c.wasDragged && !c.done && this.time.now - (c.downAt || 0) < 400) this.tapPiece(c); c.wasDragged = false; });
    return c;
  }

  // Potongan diacak di nampan, sedikit miring, lalu bergoyang pelan supaya terasa hidup.
  scatter(parts){
    const { U } = unit(this), t = this.tray;
    const n = parts.length, tw = t.x1 - t.x0, th = t.y1 - t.y0;
    const big = Math.max(parts[0].cut.w, parts[0].cut.h);
    let cols = 1, rows = n, sc = 1;
    for (let c = 1; c <= n; c++){
      const r = Math.ceil(n / c), s = Math.min(1, tw / c / (big * 1.15), th / r / (big * 1.15));
      if (s > sc * 1.001 || c === 1){ sc = s; cols = c; rows = r; }
    }
    this.trayScale = sc;
    const spots = [];
    for (let i = 0; i < n; i++){
      const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols);
      spots.push({ x: t.x0 + tw / 2 + (k - (inRow - 1) / 2) * tw / cols, y: t.y0 + th / 2 + (r - (rows - 1) / 2) * th / rows });
    }
    Phaser.Utils.Array.Shuffle(spots);
    parts.forEach((c, i) => {
      const s = spots[i];
      c.home = { x: s.x + (Math.random() - 0.5) * U * 2, y: s.y + (Math.random() - 0.5) * U * 2, a: (Math.random() - 0.5) * 16 };
      c.setPosition(c.home.x, -c.cut.h).setScale(sc).setAngle(c.home.a);
      // Potongan jatuh ke nampan satu per satu.
      this.tweens.add({ targets: c, y: c.home.y, duration: 500, delay: 80 * i, ease: "Bounce.easeOut", onStart: () => { if (i % 2 === 0) sfx.pop(); } });
      this.bob(c, 600 + 80 * i);
    });
  }
  bob(c, delay = 0){
    if (c.bobT) c.bobT.stop();
    const U = unit(this).U;
    c.bobT = this.tweens.add({ targets: c, angle: c.home.a + (Math.random() < 0.5 ? 4 : -4), y: c.home.y - U * 0.8, duration: 1100 + Math.random() * 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay });
  }

  // ---------- seret ----------
  lift(c){
    if (this.done || this.busy || c.done){ c.held = false; return; }
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    c.held = true; c.wasDragged = true;
    if (c.bobT){ c.bobT.stop(); c.bobT = null; }
    this.tweens.killTweensOf(c);
    c.setDepth(40);
    this.tweens.add({ targets: c, scale: 1.06, angle: 0, duration: 140, ease: "Back.easeOut" });
    c.shadow.setPosition(U2(this) * 1.2, U2(this) * 1.6);
    sfx.pick();
  }
  moved(c){
    // Petak sasaran berkilau saat potongan yang benar sudah dekat.
    const near = c.real && Phaser.Math.Distance.Between(c.x, c.y, c.target.x, c.target.y) < c.cut.w * this.P.snap;
    if (near !== c.near){ c.near = near; if (near) sfx.tick(); }
  }
  drop(c){
    if (!c.held) return;
    c.held = false;
    c.shadow.setPosition(0, 0);
    const P = this.P;
    const d = Phaser.Math.Distance.Between(c.x, c.y, c.target.x, c.target.y);
    const inFrame = Math.abs(c.x - this.fx) < this.F / 2 && Math.abs(c.y - this.fy) < this.F / 2;
    if (c.real && d < Math.max(c.cut.w, c.cut.h) * P.snap) return this.place(c);
    if (inFrame){
      // Salah tempat atau bukan potongan gambar ini: potongannya menggeleng lalu pulang.
      this.mistakes++;
      sfx.boing();
      this.mars.react("no");
      this.talk(c.real ? pick(["Hmm, bukan di situ. Coba tempat lain!", "Hampir! Cari tempat yang pas."]) : pick([`Ups, itu potongan ${c.pic.name}!`, "Itu dari gambar lain, lho!"]), { force: true });
      this.tweens.add({ targets: c, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => this.goHome(c) });
      return;
    }
    this.goHome(c);
  }
  goHome(c){
    this.tweens.add({ targets: c, x: c.home.x, y: c.home.y, angle: c.home.a, scale: this.trayScale, duration: 380, ease: "Back.easeOut", onComplete: () => { c.setDepth(20); this.bob(c); } });
  }

  // Ketuk saja (tanpa menyeret): potongan melompat dan petak tujuannya berkedip.
  tapPiece(c){
    if (this.done || this.busy) return;
    this.idle.poke();
    sfx.pop();
    this.tweens.add({ targets: c, y: c.y - unit(this).U * 3, duration: 140, yoyo: true, ease: "Quad.easeOut" });
    if (!c.real){ this.talk(`Ini potongan ${c.pic.name}. Bukan gambar ini!`, { force: true }); return; }
    this.flashSlot(c);
    this.talk("Seret ke bingkai, ya!", { interrupt: false });
  }
  flashSlot(c){
    const U = unit(this).U, f = this.add.graphics().setDepth(5);
    f.fillStyle(0xFFD23F, 0.55); f.fillRect(c.target.x - c.cut.w / 2, c.target.y - c.cut.h / 2, c.cut.w, c.cut.h);
    f.lineStyle(U * 0.8, 0xFF8A1F, 1); f.strokeRect(c.target.x - c.cut.w / 2, c.target.y - c.cut.h / 2, c.cut.w, c.cut.h);
    this.tweens.add({ targets: f, alpha: 0, duration: 300, yoyo: true, repeat: 1, onComplete: () => f.destroy() });
  }

  place(c){
    const U = unit(this).U;
    c.done = true; c.disableInteractive();
    if (c.bobT){ c.bobT.stop(); c.bobT = null; }
    this.tweens.killTweensOf(c);
    c.setDepth(6);
    c.shadow.setVisible(false);
    this.tweens.add({ targets: c, x: c.target.x, y: c.target.y, angle: 0, scale: 1, duration: 160, ease: "Quad.easeOut", onComplete: () => {
      // Klik! Potongan memantul kecil dan memercikkan bintang.
      this.tweens.add({ targets: c, scale: 1.06, duration: 90, yoyo: true });
      burst(this, c.x, c.y, U, COLOR.kuning, 6);
    } });
    sfx.snap();
    this.placed++;
    this.kid.react("happy");
    if (this.placed >= this.need) return this.time.delayedCall(300, () => this.completePicture());
    if (Math.random() < 0.45) this.talk(pick(["Klik! Pas!", "Pintar!", "Cocok!", "Hore, pas sekali!"]));
  }

  // ---------- gambar jadi dan hidup ----------
  completePicture(){
    const { U } = unit(this);
    this.busy = true;
    this.idle.poke();
    const pic = this.pic, F = this.F;
    // Potongan pengecoh terbang pergi.
    for (const c of this.pieces) if (!c.done) this.tweens.add({ targets: c, y: c.y + unit(this).H, angle: 90, duration: 500, ease: "Quad.easeIn", onComplete: () => c.destroy() });
    // Garis potongan menghilang: gambar utuh muncul di atasnya.
    const full = this.add.container(this.fx, this.fy).setDepth(8);
    const bg = this.add.graphics(); bg.fillStyle(pic.bg, 1); bg.fillRect(-F / 2, -F / 2, F, F);
    const img = this.add.image(this.layout.x0 - F / 2 + this.layout.tw * this.layout.sc / 2, this.layout.y0 - F / 2 + this.layout.th * this.layout.sc, this.big(pic.key))
      .setOrigin(0.5, 1).setScale(this.layout.sc);
    full.add([bg, img]); full.setAlpha(0);
    this.slotG.clear();
    this.tweens.add({ targets: full, alpha: 1, duration: 250, onComplete: () => {
      for (const c of this.pieces) if (c.done) c.destroy();
      this.ghost.removeAll(true);
    } });
    const flash = this.add.rectangle(this.fx, this.fy, F, F, 0xffffff, 0.9).setDepth(9);
    this.tweens.add({ targets: flash, alpha: 0, duration: 450, onComplete: () => flash.destroy() });
    sfx.cheer(); confetti(this, U, 30);
    this.dots.fill(this.round);
    this.time.delayedCall(250, () => {
      if (pic.happy) img.setTexture(this.big(pic.happy));
      // Gambarnya hidup: melompat, memantul, berputar sedikit.
      const by = img.y;
      this.tweens.chain({ targets: img, tweens: [
        { scaleY: this.layout.sc * 0.8, scaleX: this.layout.sc * 1.15, duration: 140, ease: "Quad.easeOut" },
        { y: by - F * 0.18, scaleY: this.layout.sc * 1.1, scaleX: this.layout.sc * 0.92, duration: 260, ease: "Quad.easeOut" },
        { y: by, scaleX: this.layout.sc, scaleY: this.layout.sc, duration: 240, ease: "Bounce.easeOut" },
        { angle: -8, duration: 140, yoyo: true, repeat: 1 }
      ] });
      if (pic.meow) sfx.meow(); else sfx.pop();
      speak(pick([`${cap(pic.name)}! Puzzlenya jadi!`, `Hore! Itu ${pic.name}!`, `Wah, ${pic.name}! Kamu hebat menyusun!`]), { interrupt: true });
      this.mars.jump(this.mh * 0.3, { face: "happy" });
      this.time.delayedCall(250, () => this.kid.jump(this.mh * 0.25, { face: "happy" }));
    });
    this.time.delayedCall(2300, () => {
      this.round++;
      if (this.round >= this.P.rounds) return this.finish(full);
      this.tweens.add({ targets: full, x: full.x - unit(this).W, angle: -20, duration: 500, ease: "Back.easeIn", onComplete: () => full.destroy() });
      this.time.delayedCall(400, () => this.startPicture());
    });
  }

  finish(full){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    this.tweens.add({ targets: full, scale: 1.08, angle: 4, duration: 300, yoyo: true, repeat: 1 });
    endRound(this, "puzzle", stars, stars >= 2 ? "win" : "ok", { count: this.P.rounds, pieces: this.cols * this.rows }, 1300);
  }

  // ---------- petunjuk ----------
  hint(){
    if (this.done || this.busy) return;
    const { U } = unit(this);
    const c = this.pieces.find(o => o.real && !o.done && !o.held);
    if (!c) return;
    this.flashSlot(c);
    this.talk(pick(["Seret potongan ini ke bingkai!", "Coba yang ini. Taruh di tempat yang berkedip!"]));
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h;
    h.setPosition(c.x, c.y);
    this.tweens.add({ targets: h, x: c.target.x, y: c.target.y, duration: 1100, delay: 300, ease: "Sine.easeInOut", repeat: 1, repeatDelay: 400,
      onRepeat: () => h.setPosition(c.x, c.y), onComplete: () => { if (this.hand === h){ h.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "puzzle" }); }

  ujiStatus(){ return `puzzle t${this.tier} L${this.level} ${this.cols}x${this.rows} gambar=${this.pic ? this.pic.name : "-"} ronde=${this.round}/${this.P.rounds} pasang=${this.placed}/${this.need} sisa=${this.pieces.filter(o => !o.done).length} salah=${this.mistakes}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const left = this.pieces.filter(o => !o.done);
    // Sesekali menaruh pengecoh di bingkai, seperti anak sungguhan.
    const fake = left.find(o => !o.real);
    const c = fake && Math.random() < 0.15 ? fake : left.find(o => o.real);
    if (!c) return;
    this.lift(c);
    c.setPosition(c.real ? c.target.x + 3 : this.fx, c.real ? c.target.y - 2 : this.fy);
    this.drop(c);
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const U2 = scene => unit(scene).U;

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, PICS: { get: () => PICS, enumerable: true }, cutPieces: { get: () => cutPieces, enumerable: true }, Puzzle: { get: () => Puzzle, enumerable: true } });
},
"src/missions/pola.js": function(__exp, __req){
// Misi Parade Pola: barisan buah, balon, kucing atau bentuk berbaris berpola dan berjalan masuk. Ada tempat kosong "?".
// Anak mengetuk gelembung berisi benda yang tepat, benda itu melompat masuk ke barisan, lalu parade bernyanyi:
// tiap benda melompat bergiliran dengan nadanya sendiri, jadi polanya terdengar seperti lagu.
// Dari game lama Lanjutkan Pola, dibuat jadi parade yang hidup. Tidak ada gagal: salah pilih hanya mengurangi bintang.
const { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text } = __req("src/core/ui.js");
const { sfx, retro, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo, drifting } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// kinds: pola yang dipakai. choices: jumlah gelembung pilihan. gaps: tempat kosong. mid: kosong boleh di tengah.
const TIERS = [
  { kinds: ["ab"], choices: 2, gaps: 1, mid: false, rounds: 3, sets: ["balon", "buah"] },
  { kinds: ["ab"], choices: 3, gaps: 1, mid: false, rounds: 4, sets: ["buah", "kucing", "balon"] },
  { kinds: ["aab", "abb"], choices: 3, gaps: 1, mid: false, rounds: 4, sets: ["buah", "kucing", "balon", "bentuk"] },
  { kinds: ["abc", "aabb"], choices: 3, gaps: 1, mid: true, rounds: 4, sets: ["buah", "balon", "bentuk"] },
  { kinds: ["abc", "aab", "abb", "aabb"], choices: 4, gaps: 2, mid: true, rounds: 4, sets: ["buah", "balon", "bentuk", "kucing"] }
];
const STEP = P => P.choices < 4 ? { ...P, choices: P.choices + 1 } : { ...P, rounds: P.rounds + 1 };
const UNITS = { ab: [0, 1], aab: [0, 0, 1], abb: [0, 1, 1], abc: [0, 1, 2], aabb: [0, 0, 1, 1] };
// Kumpulan benda: tekstur dan nama yang diucapkan.
const SETS = {
  buah: [["fruit_jeruk", "jeruk"], ["fruit_apel", "apel"], ["fruit_pisang", "pisang"], ["fruit_anggur", "anggur"], ["fruit_pir", "pir"]],
  balon: [["balloonN_merah", "balon merah"], ["balloonN_biru", "balon biru"], ["balloonN_kuning", "balon kuning"], ["balloonN_hijau", "balon hijau"], ["balloonN_ungu", "balon ungu"], ["balloonN_oranye", "balon oranye"]],
  kucing: [["catOrange", "kucing oranye"], ["catWhite", "kucing putih"], ["catBlack", "kucing hitam"]],
  bentuk: [["shapeC_bintang_kuning", "bintang kuning"], ["shapeC_hati_merah", "hati merah"], ["shapeC_lingkaran_biru", "lingkaran biru"], ["shapeC_kotak_hijau", "kotak hijau"], ["shapeC_bintang_ungu", "bintang ungu"]]
};
// Nada tiap jenis benda di barisan: A, B, C (do, mi, sol).
const NOTE = [1, 3, 5];
const LINE = COLOR.garis;

// Susun satu soal: barisan berpola, letak tempat kosong, dan pilihan jawaban.
function makePattern(P, rnd = Math.random){
  const kind = P.kinds[Math.floor(rnd() * P.kinds.length)];
  const unitArr = UNITS[kind], types = Math.max(...unitArr) + 1;
  const len = Math.max(6, unitArr.length * 2 + (unitArr.length > 2 ? 1 : 0));
  const seq = Array.from({ length: len }, (_, i) => unitArr[i % unitArr.length]);
  const gaps = [];
  if (P.mid && P.gaps > 1){
    gaps.push(len - 1);
    // Satu lagi di tengah, tidak di awal (anak perlu melihat polanya dulu).
    const lo = unitArr.length, hi = len - 2;
    gaps.unshift(lo + Math.floor(rnd() * (hi - lo + 1)));
  } else if (P.mid && rnd() < 0.5){
    const lo = unitArr.length;
    gaps.push(lo + Math.floor(rnd() * (len - lo)));
  } else gaps.push(len - 1);
  return { kind, seq, gaps, types };
}

class Pola extends Phaser.Scene {
  constructor(){ super("pola"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "pola", TIERS, STEP);
    this.firstTime = d.wins.pola === 0;
    this.round = 0; this.mistakes = 0; this.done = false; this.busy = true; this.hand = null;
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Jalan parade: langit, awan, gedung warna-warni, bendera segitiga, jalan bergaris.
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const clouds = [0.15, 0.5, 0.85].map((f, i) => { const c = fit(this.add.image(W * f, H * (0.1 + i * 0.05), "cloud"), U * (8 + i * 2)); c.speed = 1 + i * 0.5; return c; });
    drifting(this, clouds, U);
    const trackY = landscape ? H * 0.5 : H * 0.42;
    this.trackY = trackY;
    const g = this.add.graphics();
    const cols = [0xFFB5CB, 0xFFE58A, 0xA6E38F, 0xBFE9FF, 0xD9C2FF, 0xFFC99A];
    for (let i = 0, x = -U * 2; x < W; i++){
      const bw = U * (12 + (i * 7) % 8), bh = U * (14 + (i * 11) % 14);
      g.fillStyle(cols[i % cols.length], 1); g.fillRoundedRect(x, trackY - U * 4 - bh, bw, bh + U * 4, { tl: U * 2, tr: U * 2, bl: 0, br: 0 });
      g.lineStyle(U * 0.45, LINE, 1); g.strokeRoundedRect(x, trackY - U * 4 - bh, bw, bh + U * 4, { tl: U * 2, tr: U * 2, bl: 0, br: 0 });
      g.fillStyle(0xFFFFFF, 0.85);
      for (let wy = trackY - bh + U * 1; wy < trackY - U * 8; wy += U * 6) for (let wx = x + U * 2.5; wx < x + bw - U * 3; wx += U * 5) g.fillRoundedRect(wx, wy, U * 2.6, U * 3, U * 0.6);
      x += bw + U * 1.5;
    }
    g.fillStyle(0x8C93A8, 1); g.fillRect(0, trackY - U * 2, W, U * 14);
    g.fillStyle(0xFFFFFF, 0.9); for (let x = U * 2; x < W; x += U * 10) g.fillRect(x, trackY + U * 4.5, U * 5, U * 1);
    g.fillStyle(0xD7DCE6, 1); g.fillRect(0, trackY + U * 12, W, U * 2);
    g.fillStyle(0x7ACB5F, 1); g.fillRect(0, trackY + U * 14, W, H);
    // Bendera segitiga berayun di atas jalan.
    const flags = this.add.container(0, 0).setDepth(2);
    const fy = trackY - U * (landscape ? 26 : 30), fl = this.add.graphics();
    fl.lineStyle(U * 0.4, LINE, 1); fl.beginPath(); fl.moveTo(0, fy);
    for (let x = 0; x <= W; x += U * 4) fl.lineTo(x, fy + Math.sin(x / W * Math.PI) * U * 4); fl.strokePath();
    flags.add(fl);
    for (let x = U * 3, i = 0; x < W; x += U * 7, i++){
      const y = fy + Math.sin(x / W * Math.PI) * U * 4, f = this.add.triangle(x, y, -U * 2.2, 0, U * 2.2, 0, 0, U * 4.5, [0xFF5A5A, 0xFFD23F, 0x3D8BFF, 0x6CCB5F, 0xA879F0][i % 5]).setOrigin(0.5, 0).setStrokeStyle(U * 0.3, LINE);
      flags.add(f);
      this.tweens.add({ targets: f, angle: { from: -8, to: 8 }, duration: 900 + i * 37, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Gelembung pilihan di bawah jalan.
    this.choiceY = landscape ? H * 0.8 : H * 0.68;
    this.landscape = landscape;
    const mh = U * (landscape ? 22 : 17), footY = H * 0.97;
    this.mars = rig(this, "mars", landscape ? U * 11 : U * 11, footY, mh).setDepth(10);
    this.kid = rig(this, "kid", landscape ? W - U * 11 : W - U * 11, footY, mh * 0.8).setDepth(10);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.sayPattern(); });

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 6000);
    this.time.delayedCall(500, () => this.startRound());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- satu parade ----------
  startRound(){
    const { W, U } = unit(this);
    const P = this.P;
    const pat = makePattern(P);
    // Pilih benda: satu kumpulan, beberapa jenis untuk pola, sisanya untuk pengecoh.
    const setName = this.round === 0 && this.firstTime ? "buah" : pick(P.sets);
    const pool = Phaser.Utils.Array.Shuffle(SETS[setName].slice());
    if (setName === "buah" && this.firstTime && this.round === 0){ const j = pool.findIndex(x => x[1] === "jeruk"); if (j > 0) [pool[0], pool[j]] = [pool[j], pool[0]]; }
    this.items = pool.slice(0, pat.types);
    const outsiders = pool.slice(pat.types);
    this.pat = pat; this.setName = setName;
    this.gapsLeft = pat.gaps.slice();

    const len = pat.seq.length, trackW = W - U * 10;
    const s = Math.min(trackW / len * 0.9, U * 15);
    this.s = s;
    const parade = this.add.container(0, 0).setDepth(5);
    this.parade = parade;
    const x0 = W / 2 - (len - 1) * trackW / len / 2, step = trackW / len;
    this.slots = pat.seq.map((t, i) => {
      const x = x0 + i * step, y = this.trackY + U * 2;
      const c = this.add.container(x, y);
      if (pat.gaps.includes(i)){
        // Tempat kosong: lingkaran putus-putus dan tanda tanya yang berdenyut.
        const ring = this.add.graphics();
        ring.fillStyle(0xFFFFFF, 0.65); ring.fillCircle(0, -s * 0.45, s * 0.46);
        ring.lineStyle(U * 0.5, LINE, 1);
        for (let k = 0; k < 16; k += 2){ ring.beginPath(); ring.arc(0, -s * 0.45, s * 0.46, k / 16 * Math.PI * 2, (k + 1) / 16 * Math.PI * 2); ring.strokePath(); }
        const q = text(this, 0, -s * 0.45, "?", s * 0.55, "#FF8A1F", "#2B2350").setOrigin(0.5);
        c.add([ring, q]); c.q = q; c.gap = true;
        this.tweens.add({ targets: q, scale: 1.2, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } else c.add(this.makeItem(t, s));
      c.t = t; c.i = i;
      parade.add(c);
      return c;
    });
    // Barisan berjalan masuk dari kiri sambil melangkah.
    parade.x = -W;
    sfx.whoosh();
    this.tweens.add({ targets: parade, x: 0, duration: 1300, ease: "Cubic.easeOut", onComplete: () => this.ready() });
    this.marching = true;
    this.march();

    // Pilihan: semua jenis di pola, ditambah pengecoh dari kumpulan yang sama.
    const opts = this.items.map((_, t) => t);
    for (let k = 0; opts.length < P.choices && k < outsiders.length; k++) opts.push(-(k + 1));
    this.outsiders = outsiders;
    Phaser.Utils.Array.Shuffle(opts);
    this.makeChoices(opts);
  }

  makeItem(t, s){
    const [key] = t >= 0 ? this.items[t] : this.outsiders[-t - 1];
    const img = fit(this.add.image(0, 0, key).setOrigin(0.5, 1), s * 0.9);
    if (img.displayWidth > s * 0.95) img.setScale(img.scale * s * 0.95 / img.displayWidth);
    return img;
  }
  nameOf(t){ return t >= 0 ? this.items[t][1] : this.outsiders[-t - 1][1]; }

  // Langkah parade: tiap benda naik turun bergantian, seperti berbaris.
  march(){
    const U = unit(this).U;
    if (this.marchT) this.marchT.remove();
    let beat = 0;
    this.marchT = this.time.addEvent({ delay: 330, loop: true, callback: () => {
      beat++;
      for (const c of this.slots || []){
        if (c.gap || !c.list[0] || c.jumping) continue;
        const up = (beat + c.i) % 2 === 0;
        this.tweens.add({ targets: c.list[0], y: up ? -U * 1.2 : 0, angle: up ? -4 : 4, duration: 160, ease: "Sine.easeOut" });
      }
    } });
  }

  ready(){
    if (this.done) return;
    this.busy = false;
    this.idle.poke();
    if (this.round === 0) this.talk(this.firstTime ? "Paradenya datang! Ada yang hilang. Apa yang cocok di tanda tanya?" : "Ayo lanjutkan polanya!", { force: true });
    this.time.delayedCall(this.round === 0 ? 2600 : 200, () => this.sayPattern());
    if (this.firstTime && this.round === 0) this.time.delayedCall(5200, () => this.hint());
  }

  // Ucapkan barisan sampai tempat kosong pertama, sambil benda yang disebut melompat kecil.
  sayPattern(){
    if (this.done || !this.pat) return;
    const gap = this.gapsLeft[0];
    if (gap === undefined) return;
    const names = [];
    for (let i = 0; i < gap && names.length < 6; i++) names.push(this.nameOf(this.pat.seq[i]));
    const start = Math.max(0, gap - names.length);
    this.talk(names.join(", ") + ", ... apa berikutnya?", { force: true });
    names.forEach((_, k) => this.time.delayedCall(k * 520, () => this.hop(this.slots[start + k])));
  }
  hop(c){
    if (!c || c.gap || !c.list[0]) return;
    const U = unit(this).U, img = c.list[0];
    c.jumping = true;
    this.tweens.add({ targets: img, y: -U * 4, duration: 150, yoyo: true, ease: "Quad.easeOut", onComplete: () => { c.jumping = false; } });
  }

  makeChoices(opts){
    const { W, U } = unit(this);
    if (this.choices) this.choices.forEach(b => b.destroy());
    const n = opts.length, r = Math.min(U * 10, (W - U * 30) / n / 2.3);
    const gapX = r * 2.5;
    this.choices = opts.map((t, i) => {
      const x = W / 2 + (i - (n - 1) / 2) * gapX, y = this.choiceY;
      const b = this.add.container(x, y + U * 30).setDepth(12);
      const bub = this.add.graphics();
      bub.fillStyle(0xFFFFFF, 0.92); bub.fillCircle(0, 0, r);
      bub.lineStyle(U * 0.6, LINE, 1); bub.strokeCircle(0, 0, r);
      bub.fillStyle(0xFFFFFF, 1); bub.fillEllipse(-r * 0.42, -r * 0.5, r * 0.35, r * 0.2);
      const img = this.makeItem(t, r * 1.3); img.y = r * 0.62;
      b.add([bub, img]); b.t = t; b.img = img; b.r = r; b.hx = x; b.hy = y;
      b.setSize(r * 2.2, r * 2.2).setInteractive({ useHandCursor: true });
      b.on("pointerdown", () => this.choose(b));
      this.tweens.add({ targets: b, y, duration: 500, delay: 900 + i * 110, ease: "Back.easeOut", onComplete: () => {
        this.tweens.add({ targets: b, y: y - U * 1.4, duration: 1000 + i * 130, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      } });
      return b;
    });
  }

  choose(b){
    if (this.done || this.busy || b.used) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const gi = this.gapsLeft[0];
    if (gi === undefined) return;
    const want = this.pat.seq[gi];
    if (b.t !== want){
      // Salah: gelembung bergoyang, bendanya menggeleng.
      this.mistakes++;
      sfx.oops(); this.events.emit("miss");
      this.mars.react("no");
      this.tweens.add({ targets: b, angle: { from: -12, to: 12 }, duration: 80, yoyo: true, repeat: 2, onComplete: () => b.setAngle(0) });
      this.tweens.add({ targets: b.img, scaleX: -b.img.scaleX, duration: 120, yoyo: true, repeat: 1 });
      this.talk(pick([`Hmm, bukan ${this.nameOf(b.t)}. Dengarkan polanya lagi!`, "Coba lagi! Lihat urutannya, ya."]), { force: true });
      this.time.delayedCall(1300, () => this.sayPattern());
      return;
    }
    this.busy = true;
    const U = unit(this).U, slot = this.slots[gi];
    // Gelembung pecah, benda melompat melengkung ke tempat kosong.
    sfx.pop();
    burst(this, b.x, b.y, U, COLOR.kuning, 6);
    const fly = this.makeItem(want, this.s);
    fly.setPosition(b.x, b.y + b.r * 0.6).setDepth(30);
    b.img.setVisible(false);
    this.tweens.add({ targets: b, scale: 0, duration: 200, onComplete: () => { b.setScale(1); b.img.setVisible(true); } });
    const tx = this.parade.x + slot.x, ty = this.parade.y + slot.y;
    const mid = { x: (fly.x + tx) / 2, y: Math.min(fly.y, ty) - U * 18 };
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(fly.x, fly.y), new Phaser.Math.Vector2(mid.x, mid.y), new Phaser.Math.Vector2(tx, ty));
    const o = { t: 0 };
    this.tweens.add({ targets: o, t: 1, duration: 550, ease: "Sine.easeInOut", onUpdate: () => { const p = curve.getPoint(o.t); fly.setPosition(p.x, p.y); fly.angle = o.t * 360; }, onComplete: () => {
      fly.destroy();
      this.tweens.killTweensOf(slot.q);
      slot.removeAll(true);
      const img = this.makeItem(want, this.s);
      slot.add(img); slot.gap = false;
      img.setScale(img.scale * 1.4);
      this.tweens.add({ targets: img, scale: img.scale / 1.4, duration: 260, ease: "Back.easeOut" });
      retro("benar", { fallback: () => sfx.snap() });
      burst(this, tx, ty - this.s * 0.4, U, COLOR.oranye, 8);
      this.kid.react("happy");
      this.gapsLeft.shift();
      if (this.gapsLeft.length){ this.busy = false; this.talk("Pintar! Masih ada satu lagi!", { force: true }); this.time.delayedCall(1200, () => this.sayPattern()); return; }
      this.sing();
    } });
  }

  // Polanya lengkap: parade bernyanyi. Tiap benda melompat bergiliran dengan nadanya.
  sing(){
    const { U, W } = unit(this);
    this.talk(pick(["Hore! Polanya lengkap! Dengarkan lagunya!", "Pas sekali! Paradenya bernyanyi!"]), { force: true });
    this.dots.fill(this.round);
    const order = this.slots;
    order.forEach((c, k) => this.time.delayedCall(900 + k * 260, () => {
      sfx.count(NOTE[c.t] || 1);
      this.hop(c);
      if (c.list[0]) this.tweens.add({ targets: c.list[0], angle: { from: -15, to: 15 }, duration: 120, yoyo: true });
    }));
    const end = 900 + order.length * 260 + 300;
    this.time.delayedCall(end, () => {
      sfx.cheer(); confetti(this, U, 34);
      this.mars.jump(this.mh * 0.3, { face: "happy" });
      this.time.delayedCall(200, () => this.kid.react("win"));
    });
    this.time.delayedCall(end + 900, () => {
      // Parade berjalan keluar ke kanan.
      this.choices.forEach((b, i) => this.tweens.add({ targets: b, y: b.y + U * 40, duration: 400, delay: i * 60, ease: "Back.easeIn" }));
      const old = this.parade;
      this.tweens.add({ targets: old, x: W * 1.1, duration: 1200, ease: "Cubic.easeIn", onComplete: () => old.destroy() });
      sfx.whoosh();
      this.round++;
      if (this.round >= this.P.rounds) return this.time.delayedCall(700, () => this.finish());
      this.time.delayedCall(900, () => this.startRound());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.marchT) this.marchT.remove();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    speak(pick(["Semua parade lengkap! Kamu jago pola!", "Hebat! Kamu menemukan semua polanya!"]), { interrupt: true });
    endRound(this, "pola", stars, stars >= 2 ? "win" : "ok", { count: this.P.rounds, kind: this.P.kinds[0] }, 1500);
  }

  hint(){
    if (this.done || this.busy || !this.choices) return;
    const U = unit(this).U;
    const want = this.pat.seq[this.gapsLeft[0]];
    const b = this.choices.find(o => o.t === want);
    if (!b) return;
    this.sayPattern();
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h;
    h.setPosition(b.x, b.y);
    this.time.delayedCall(2600, () => { if (this.hand === h){ h.destroy(); this.hand = null; } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "pola" }); }

  ujiStatus(){
    const p = this.pat;
    return `pola t${this.tier} L${this.level} ${p ? p.kind : "-"} ${this.setName || "-"} pola=${p ? p.seq.join("") : "-"} kosong=${this.gapsLeft ? this.gapsLeft.join(",") : "-"} pilihan=${this.choices ? this.choices.length : 0} ronde=${this.round}/${this.P.rounds} salah=${this.mistakes}`;
  }
  ujiBot(){
    if (this.done || this.busy || !this.choices) return;
    const want = this.pat.seq[this.gapsLeft[0]];
    const wrong = this.choices.find(o => o.t !== want);
    const b = wrong && Math.random() < 0.12 ? wrong : this.choices.find(o => o.t === want);
    if (b) this.choose(b);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, UNITS: { get: () => UNITS, enumerable: true }, SETS: { get: () => SETS, enumerable: true }, makePattern: { get: () => makePattern, enumerable: true }, Pola: { get: () => Pola, enumerable: true } });
},
"src/missions/kartu.js": function(__exp, __req){
// Misi Kartu Ingat: kartu dibagikan di meja, gambarnya dibuka sebentar, lalu ditutup. Anak membalik dua kartu.
// Gambar yang sama: kedua kartu melompat, gambarnya hidup dan namanya diucapkan. Beda: kartu menggeleng lalu tertutup lagi.
// Dari game lama Ingat Kartu (4 sampai 12 kartu), dibuat dengan kartu yang berbalik sungguhan dan gambar yang hidup.
// Tidak ada gagal: kartu yang tidak cocok hanya mengurangi bintang.
const { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti } = __req("src/core/ui.js");
const { sfx, retro, speak, pick, hush, angka } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { rig, wipeIn, goTo } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { isDuo, turnMarker, starPile, duoEndLine, DUO_NAMES } = __req("src/core/duo.js");

// pairs: pasangan kartu. preview: lama semua kartu dibuka di awal (ms). rounds: jumlah meja per level.
const TIERS = [
  { pairs: 2, preview: 2600, rounds: 2 },
  { pairs: 3, preview: 2200, rounds: 2 },
  { pairs: 4, preview: 1800, rounds: 2 },
  { pairs: 5, preview: 1200, rounds: 1 },
  { pairs: 6, preview: 0, rounds: 1 }
];
const STEP = P => P.preview > 0 ? { ...P, preview: Math.max(0, P.preview - 800) } : { ...P, pairs: P.pairs + 1 };
const CARDS = [
  { key: "fruit_jeruk", name: "jeruk" }, { key: "fruit_apel", name: "apel" }, { key: "fruit_pisang", name: "pisang" },
  { key: "fruit_anggur", name: "anggur" }, { key: "fruit_pir", name: "pir" },
  { key: "catOrange", happy: "catOrangeHappy", name: "kucing oranye", meow: true },
  { key: "catWhite", happy: "catWhiteHappy", name: "kucing putih", meow: true },
  { key: "catBlack", happy: "catBlackHappy", name: "kucing hitam", meow: true },
  { key: "duck", happy: "duckHappy", name: "bebek" }, { key: "butterfly", name: "kupu-kupu" },
  { key: "ball", name: "bola" }, { key: "balloonN_merah", name: "balon merah" }, { key: "balloonN_biru", name: "balon biru" },
  { key: "sun", name: "matahari" }, { key: "tree", name: "pohon" }, { key: "marsHappy", name: "Super Mars" }
];
const LINE = COLOR.garis;

// Kisi meja: jumlah kolom yang membuat kartu paling besar di area itu.
function bestGrid(n, aw, ah, ratio = 1.3){
  let best = null;
  for (let cols = 1; cols <= n; cols++){
    const rows = Math.ceil(n / cols), w = Math.min(aw / cols * 0.86, ah / rows * 0.86 / ratio);
    if (!best || w > best.w) best = { cols, rows, w, h: w * ratio };
  }
  return best;
}

class Kartu extends Phaser.Scene {
  constructor(){ super("kartu"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "kartu", TIERS, STEP);
    this.firstTime = d.wins.kartu === 0;
    this.round = 0; this.misses = 0; this.done = false; this.busy = true; this.hand = null; this.cards = []; this.open = [];
    this.talk = talker(this, 3500);
    wipeIn(this);

    // Ruang keluarga: dinding hangat, jendela bulan, meja kayu dengan taplak.
    sky(this, 0xFFE9C9, 0xFFD9A8);
    const g = this.add.graphics();
    g.fillStyle(0xFFFFFF, 0.25); for (let x = 0; x < W; x += U * 8) g.fillRect(x, 0, U * 4, H);
    const wx = landscape ? W * 0.88 : W * 0.85, wy = landscape ? H * 0.2 : U * 26;
    g.fillStyle(0x2B3A7A, 1); g.fillRoundedRect(wx - U * 8, wy - U * 8, U * 16, U * 16, U * 2);
    g.fillStyle(0xFFF2B0, 1); g.fillCircle(wx + U * 2, wy - U * 2, U * 3.5);
    g.fillStyle(0x2B3A7A, 1); g.fillCircle(wx + U * 3.5, wy - U * 3, U * 3);
    g.fillStyle(0xFFFFFF, 1); for (const [sx, sy] of [[-5, -4], [-2, 4], [4, 5]]) g.fillCircle(wx + U * sx, wy + U * sy, U * 0.5);
    g.lineStyle(U * 0.8, 0xFFFFFF, 1); g.strokeRoundedRect(wx - U * 8, wy - U * 8, U * 16, U * 16, U * 2); g.lineBetween(wx, wy - U * 8, wx, wy + U * 8); g.lineBetween(wx - U * 8, wy, wx + U * 8, wy);
    g.lineStyle(U * 0.5, LINE, 1); g.strokeRoundedRect(wx - U * 8.4, wy - U * 8.4, U * 16.8, U * 16.8, U * 2);

    let area;
    if (landscape) area = { x0: W * 0.2, y0: H * 0.17, x1: W * 0.84, y1: H * 0.96 };
    else area = { x0: U * 4, y0: U * 19, x1: W - U * 4, y1: H * 0.8 };
    this.area = area;
    // Meja: taplak kotak-kotak di bawah kartu.
    const t = this.add.graphics();
    t.fillStyle(0xC98A4B, 1); t.fillRoundedRect(area.x0 - U * 2, area.y0 - U * 1, area.x1 - area.x0 + U * 4, area.y1 - area.y0 + U * 1, U * 3);
    t.fillStyle(0xFFF4E0, 1); t.fillRoundedRect(area.x0, area.y0 + U, area.x1 - area.x0, area.y1 - area.y0 - U * 2, U * 2);
    t.fillStyle(0xFFB5B5, 0.45);
    for (let x = area.x0, i = 0; x < area.x1; x += U * 5, i++) t.fillRect(x, area.y0 + U, U * 2.5, area.y1 - area.y0 - U * 2);
    for (let y = area.y0 + U, i = 0; y < area.y1 - U; y += U * 5, i++) t.fillRect(area.x0, y, area.x1 - area.x0, U * 2.5);
    t.lineStyle(U * 0.5, LINE, 1); t.strokeRoundedRect(area.x0 - U * 2, area.y0 - U * 1, area.x1 - area.x0 + U * 4, area.y1 - area.y0 + U * 1, U * 3);

    const mh = U * (landscape ? 24 : 15), footY = landscape ? H * 0.97 : H * 0.985;
    this.mars = rig(this, "mars", landscape ? U * 11 : W * 0.2, footY, mh).setDepth(10);
    this.kid = rig(this, "kid", landscape ? W - U * 10 : W * 0.8, footY, mh * 0.8).setDepth(10);
    this.mh = mh;
    this.mars.hitArea(); this.mars.on("pointerdown", () => { this.mars.react("happy"); this.talk("Cari dua gambar yang sama!", { force: true }); });

    // Mode berdua: Super L (anak) dan Mars (Ayah atau Ibu) bergiliran. Cocok: boleh membalik lagi. Beda: giliran pindah.
    // Pasangan yang ketemu terbang ke tumpukan pemainnya.
    this.duo = isDuo(this, "kartu");
    this.who = 0; this.score = [0, 0];
    if (this.duo){
      this.marker = turnMarker(this, U);
      // Tumpukan bintang: di atas kepala (layar lebar, di atas panah giliran) atau di samping kaki (layar tegak).
      const at = (c, dir) => landscape ? [c.x, footY - mh * 1.85] : [c.x + dir * mh * 0.95, footY - U * 7];
      this.piles = [
        starPile(this, ...at(this.kid, -1), U, DUO_NAMES[0], "#FFD23F", -1),
        starPile(this, ...at(this.mars, 1), U, DUO_NAMES[1], "#FF8A1F", 1)
      ];
      this.kid.hitArea(); this.kid.on("pointerdown", () => this.kid.react("happy"));
    }

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 7000);
    this.time.delayedCall(500, () => this.deal());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  // ---------- membagikan kartu ----------
  deal(){
    const { U } = unit(this);
    const P = this.P, a = this.area;
    let pool = Phaser.Utils.Array.Shuffle(CARDS.slice());
    if (this.firstTime && this.round === 0){ pool = [CARDS[0], ...pool.filter(o => o !== CARDS[0])]; }
    const pics = pool.slice(0, P.pairs);
    const deck = Phaser.Utils.Array.Shuffle([...pics, ...pics]);
    const grid = bestGrid(deck.length, a.x1 - a.x0, a.y1 - a.y0);
    this.cw = grid.w; this.ch = grid.h;
    const cellW = (a.x1 - a.x0) / grid.cols, cellH = (a.y1 - a.y0) / grid.rows;
    this.found = 0; this.open = [];
    this.cards = deck.map((pic, i) => {
      const r = Math.floor(i / grid.cols), k = i % grid.cols, inRow = Math.min(grid.cols, deck.length - r * grid.cols);
      const x = (a.x0 + a.x1) / 2 + (k - (inRow - 1) / 2) * cellW, y = a.y0 + cellH * (r + 0.5);
      const c = this.makeCard(pic, x, y);
      // Kartu meluncur dari tumpukan di tangan Mars ke meja.
      c.setPosition(this.mars.x, this.mars.y - this.mh * 0.5).setScale(0.3).setAngle(-30);
      this.tweens.add({ targets: c, x, y, scale: 1, angle: (Math.random() - 0.5) * 6, duration: 420, delay: 120 * i, ease: "Cubic.easeOut", onStart: () => sfx.whoosh() });
      return c;
    });
    const dealt = 120 * deck.length + 450;
    if (this.round === 0) this.talk(this.firstTime ? "Ayo main kartu ingat! Cari dua gambar yang sama." : pick(["Kartunya dibagikan! Siap mengingat?", "Ayo cari pasangannya!"]), { force: true });
    if (P.preview > 0){
      // Semua kartu dibuka sebentar: anak mengingat letaknya.
      this.time.delayedCall(dealt, () => {
        this.cards.forEach((c, i) => this.time.delayedCall(i * 40, () => this.flip(c, true, true)));
        this.talk("Ingat-ingat, ya!", { force: true });
      });
      this.time.delayedCall(dealt + 400 + P.preview, () => {
        this.cards.forEach((c, i) => this.time.delayedCall(i * 40, () => this.flip(c, false, true)));
        this.time.delayedCall(450, () => this.start());
      });
    } else this.time.delayedCall(dealt, () => this.start());
  }
  start(){
    this.busy = false;
    this.idle.poke();
    if (this.duo) this.setTurn(this.round === 0 ? 0 : this.who, true);
    if (this.firstTime && this.round === 0) this.time.delayedCall(800, () => this.hint());
  }

  makeCard(pic, x, y){
    const U = unit(this).U, w = this.cw, h = this.ch;
    const c = this.add.container(x, y).setDepth(5);
    const shadow = this.add.graphics(); shadow.fillStyle(LINE, 0.18); shadow.fillRoundedRect(-w / 2 + U * 0.6, -h / 2 + U, w, h, U * 2);
    // Punggung kartu: oranye dengan bintang dan titik.
    const back = this.add.container(0, 0);
    const bg = this.add.graphics();
    bg.fillStyle(0xFF8A1F, 1); bg.fillRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    bg.fillStyle(0xFFB347, 1); for (let yy = -h / 2 + w * 0.15; yy < h / 2; yy += w * 0.3) for (let xx = -w / 2 + w * 0.15; xx < w / 2; xx += w * 0.3) bg.fillCircle(xx, yy, w * 0.05);
    bg.lineStyle(U * 0.5, 0xFFFFFF, 1); bg.strokeRoundedRect(-w / 2 + U * 1.2, -h / 2 + U * 1.2, w - U * 2.4, h - U * 2.4, U * 1.4);
    bg.lineStyle(U * 0.55, LINE, 1); bg.strokeRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    const st = this.add.star(0, 0, 5, w * 0.13, w * 0.28, 0xFFD23F).setStrokeStyle(U * 0.45, LINE);
    back.add([bg, st]);
    this.tweens.add({ targets: st, angle: 360, duration: 6000 + Math.random() * 2000, repeat: -1 });
    // Muka kartu: putih dengan gambar.
    const face = this.add.container(0, 0).setVisible(false);
    const fg = this.add.graphics();
    fg.fillStyle(0xFFFFFF, 1); fg.fillRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    fg.lineStyle(U * 0.55, LINE, 1); fg.strokeRoundedRect(-w / 2, -h / 2, w, h, U * 2);
    const img = fit(this.add.image(0, 0, pic.key), Math.min(h * 0.62, w * 0.9));
    if (img.displayWidth > w * 0.85) img.setScale(img.scale * w * 0.85 / img.displayWidth);
    face.add([fg, img]);
    c.add([shadow, back, face]);
    c.back = back; c.face = face; c.img = img; c.pic = pic; c.up = false; c.matched = false;
    c.setSize(w, h).setInteractive({ useHandCursor: true });
    c.on("pointerdown", () => this.tap(c));
    // Kartu tertutup bernapas pelan supaya meja terasa hidup.
    c.breath = this.tweens.add({ targets: back, scale: 1.025, duration: 1100 + Math.random() * 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 900 });
    return c;
  }

  // Membalik kartu: menyempit, ganti sisi, melebar lagi.
  flip(c, up, quiet){
    if (!c.active || c.up === up) return;
    c.up = up;
    if (!quiet) sfx.pick();
    const lift = unit(this).U * 2;
    this.tweens.add({ targets: c, scaleX: 0, y: c.y - lift, duration: 120, ease: "Quad.easeIn", onComplete: () => {
      c.back.setVisible(!up); c.face.setVisible(up);
      this.tweens.add({ targets: c, scaleX: 1, y: c.y + lift, duration: 140, ease: "Quad.easeOut" });
    } });
  }

  tap(c){
    if (this.done || this.busy || c.up || c.matched || this.open.length >= 2) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    c.seen = true;
    this.flip(c, true);
    this.open.push(c);
    if (this.open.length === 1){ if (this.firstTime && Math.random() < 0.5) this.talk(`${cap(c.pic.name)}! Mana yang sama?`); return; }
    const [a, b] = this.open;
    this.busy = true;
    if (a.pic === b.pic) this.time.delayedCall(350, () => this.match(a, b));
    else this.time.delayedCall(950, () => this.miss(a, b));
  }

  match(a, b){
    const U = unit(this).U;
    this.open = []; this.found++;
    for (const c of [a, b]){
      c.matched = true; c.disableInteractive(); c.setDepth(8);
      this.tweens.add({ targets: c, y: c.y - U * 4, scale: 1.12, duration: 200, yoyo: true, ease: "Quad.easeOut" });
      burst(this, c.x, c.y, U, COLOR.kuning, 7);
      // Gambarnya hidup: wajah gembira, bergoyang.
      if (c.pic.happy) c.img.setTexture(c.pic.happy);
      this.tweens.add({ targets: c.img, angle: { from: -10, to: 10 }, duration: 260, yoyo: true, repeat: 3, ease: "Sine.easeInOut", onComplete: () => c.img.setAngle(0) });
      // Bingkai emas tanda sudah ketemu.
      const gl = this.add.graphics(); gl.lineStyle(U * 0.9, 0xFFD23F, 1); gl.strokeRoundedRect(-this.cw / 2 - U * 0.6, -this.ch / 2 - U * 0.6, this.cw + U * 1.2, this.ch + U * 1.2, U * 2.4);
      c.addAt(gl, 1);
    }
    retro("benar", { fallback: () => sfx.snap() });
    if (a.pic.meow) this.time.delayedCall(200, () => sfx.meow());
    if (this.duo){
      // Pasangan terbang ke tumpukan pemain yang menemukannya; pemain itu boleh membalik lagi.
      const p = this.who, pile = this.piles[p], who = p ? this.mars : this.kid;
      this.score[p]++;
      who.react("happy");
      for (const c of [a, b]) this.time.delayedCall(650, () => {
        if (!c.active) return;
        this.tweens.add({ targets: c, x: pile.x, y: pile.y - U * 4, scale: 0.25, angle: 20, duration: 420, ease: "Cubic.easeIn", onComplete: () => { c.setVisible(false); } });
      });
      this.time.delayedCall(1050, () => pile.add1(pile.x, pile.y - U * 4));
      if (this.found < this.P.pairs) this.talk(`${DUO_NAMES[p]} dapat ${a.pic.name}! Ayo ${DUO_NAMES[p]}, buka lagi!`, { force: true });
      if (this.found >= this.P.pairs) return this.time.delayedCall(1200, () => this.boardDone());
      this.time.delayedCall(700, () => { this.busy = false; });
      return;
    }
    this.kid.react("happy");
    const pairs = this.P.pairs;
    if (this.found >= pairs) return this.time.delayedCall(600, () => this.boardDone());
    this.talk(pick([`Dua ${a.pic.name}! Cocok!`, `Hore, ${a.pic.name} ketemu temannya!`, "Sama! Pintar!"]), { force: true });
    this.time.delayedCall(450, () => { this.busy = false; });
  }

  miss(a, b){
    this.misses++;
    this.open = [];
    sfx.oops(); this.events.emit("miss");
    for (const c of [a, b]) this.tweens.add({ targets: c, angle: { from: -6, to: 6 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => c.setAngle(0) });
    if (this.duo){
      this.time.delayedCall(700, () => this.setTurn(1 - this.who));
    } else {
      if (Math.random() < 0.35) this.mars.react("no");
      if (this.misses % 3 === 1) this.talk(pick(["Belum sama. Ingat letaknya, ya!", "Hmm, beda. Coba lagi!"]), { force: true });
    }
    this.time.delayedCall(320, () => { this.flip(a, false, true); this.flip(b, false, true); });
    this.time.delayedCall(this.duo ? 900 : 650, () => { this.busy = false; });
  }

  // Giliran berpindah: penanda melompat ke pemain berikutnya dan namanya dipanggil.
  setTurn(p, first){
    this.who = p;
    const c = p ? this.mars : this.kid;
    this.marker.to(c);
    c.jump(c.rigH * 0.15, { face: "happy", quiet: true });
    this.talk(first ? `${DUO_NAMES[p]} duluan! Balik dua kartu.` : pick([`Giliran ${DUO_NAMES[p]}!`, `Sekarang ${DUO_NAMES[p]}!`]), { force: true });
  }

  // Semua pasangan ketemu: kartu melompat bergelombang, lalu terbang dari meja.
  boardDone(){
    const { U, H } = unit(this);
    this.dots.fill(this.round);
    sfx.cheer(); confetti(this, U, 36);
    if (this.duo){ this.piles.forEach(p => p.cheer()); speak(this.round + 1 >= this.P.rounds ? duoEndLine(this.score[0], this.score[1]) : "Semua kartu ketemu! Meja berikutnya!", { interrupt: true }); }
    else speak(pick(["Semua kartu ketemu pasangannya!", `Hore! ${cap(angka(this.P.pairs))} pasang ketemu semua!`]), { interrupt: true });
    this.mars.jump(this.mh * 0.3, { face: "happy" });
    this.time.delayedCall(200, () => this.kid.react("win"));
    this.cards.forEach((c, i) => this.time.delayedCall(i * 70, () => { sfx.count(Math.min(10, i + 1)); this.tweens.add({ targets: c, y: c.y - U * 5, duration: 160, yoyo: true, ease: "Quad.easeOut" }); }));
    const wait = this.cards.length * 70 + (this.duo ? 2600 : 1300);
    this.time.delayedCall(wait, () => {
      this.round++;
      this.cards.forEach((c, i) => this.tweens.add({ targets: c, y: H + this.ch, angle: (i % 2 ? 1 : -1) * 40, duration: 500, delay: i * 40, ease: "Back.easeIn", onComplete: () => c.destroy() }));
      if (this.round >= this.P.rounds) return this.time.delayedCall(500, () => this.finish());
      this.time.delayedCall(700, () => this.deal());
    });
  }

  finish(){
    if (this.done) return;
    this.done = true;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const per = this.P.pairs * this.P.rounds;
    const stars = this.misses <= per ? 3 : this.misses <= per * 2 ? 2 : 1;
    if (this.duo){ this.marker.hide(); this.kid.react("win"); this.time.delayedCall(200, () => this.mars.react("win")); }
    endRound(this, "kartu", this.duo ? 3 : stars, this.duo || stars >= 2 ? "win" : "ok", { count: per, pairs: this.P.pairs, duo: this.duo ? this.score.slice() : null }, this.duo ? 2200 : 1200);
  }

  // Petunjuk: satu kartu dari pasangan yang belum ketemu berkilau dan sedikit mengintip.
  hint(){
    if (this.done || this.busy) return;
    const U = unit(this).U;
    const first = this.open[0];
    const c = first ? this.cards.find(o => o !== first && o.pic === first.pic) : this.cards.find(o => !o.matched);
    if (!c) return;
    this.talk(first ? `Di mana ${first.pic.name} yang satu lagi?` : "Ketuk satu kartu!", { force: true });
    if (first){
      // Kartu pasangannya mengintip sebentar (terbuka sedikit lalu tertutup).
      this.tweens.add({ targets: c, scaleX: 0.15, duration: 150, yoyo: true, hold: 300, onYoyo: () => { c.face.setVisible(true); c.back.setVisible(false); }, onComplete: () => { if (!c.up){ c.face.setVisible(false); c.back.setVisible(true); } } });
    }
    if (this.hand) this.hand.destroy();
    const h = hintHand(this, U); this.hand = h; h.setPosition(c.x, c.y);
    this.time.delayedCall(2400, () => { if (this.hand === h){ h.destroy(); this.hand = null; } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "kartu" }); }

  ujiStatus(){ return `kartu${this.duo ? " berdua giliran=" + DUO_NAMES[this.who] + " skor=" + this.score.join(":") : ""} t${this.tier} L${this.level} pasang=${this.found || 0}/${this.P.pairs} kartu=${this.cards.length} ronde=${this.round}/${this.P.rounds} salah=${this.misses} buka=${this.open.length}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const left = this.cards.filter(c => !c.matched && !c.up);
    if (!left.length) return;
    if (this.open.length === 0) return this.tap(left[0]);
    const a = this.open[0];
    const mate = left.find(c => c.pic === a.pic);
    const other = left.find(c => c.pic !== a.pic);
    this.tap(other && Math.random() < 0.25 ? other : mate);
  }
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, CARDS: { get: () => CARDS, enumerable: true }, bestGrid: { get: () => bestGrid, enumerable: true }, Kartu: { get: () => Kartu, enumerable: true } });
},
"src/missions/lari.js": function(__exp, __req){
// Misi Lari Super Mars: Mars berlari sendiri di jalan Kota Jeruk menuju garis finis tempat Super L menunggu.
// Ketuk layar untuk melompat. Lompati kerucut, genangan air, tumpukan kotak dan bola yang menggelinding.
// Mulai tingkat 4 ada menara kotak tinggi: ketuk lagi di udara untuk lompat dua kali.
// Tidak ada kalah: Mars yang tersandung hanya terguling lucu lalu lari lagi; bintang dihitung dari tabrakan.
// Pertama kali main, waktu melambat di depan rintangan dan tangan menunjukkan kapan mengetuk.
const { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text } = __req("src/core/ui.js");
const { sfx, retro, retroReady, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, buddyType, heroName, heroShort, heroFaceKey } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring, dust, popNumber, dizzy, sweat } = __req("src/core/anim.js");
const { homeButton, talker, endRound } = __req("src/core/round.js");

// len: lama lari (detik). speed: U per detik. gap: jeda antar-rintangan (detik). kinds: rintangan yang muncul.
// double: boleh lompat dua kali. combo: kadang dua rintangan berdekatan. jeruk: deret jeruk di jalur lompatan.
const TIERS = [
  { len: 20, speed: 32, gap: [2.6, 3.4], kinds: ["cone"], coach: true },
  { len: 24, speed: 36, gap: [2.2, 3.0], kinds: ["cone", "puddle"] },
  { len: 28, speed: 40, gap: [1.9, 2.6], kinds: ["cone", "puddle", "crate"] },
  { len: 30, speed: 44, gap: [1.7, 2.4], kinds: ["cone", "puddle", "crate", "ball", "tower"], double: true },
  { len: 34, speed: 50, gap: [1.45, 2.1], kinds: ["cone", "puddle", "crate", "ball", "tower"], double: true, combo: true }
];
// Level genap: sedikit lebih cepat, lebih panjang, rintangan lebih rapat.
const STEP = P => ({ ...P, len: P.len + 4, speed: P.speed * 1.08, gap: [P.gap[0] * 0.93, P.gap[1] * 0.93] });

// Fisika lompat dalam satuan tinggi Mars (mh). Puncak lompat biasa 1,4 mh (sekitar 1 detik di udara); lompat kedua menambah sekitar 1,15 mh.
const G = 10, V0 = 5.3, V2 = 4.8;
// Ukuran rintangan (lebar, tinggi) dalam mh.
const SIZE = { cone: [0.36, 0.42], puddle: [0.75, 0.06], crate: [0.48, 0.8], ball: [0.42, 0.42], tower: [0.5, 1.6] };
const CRATES = ["crateBlue", "crateGreen", "cratePink", "crateYellow"];

// Susun lintasan: daftar rintangan dengan jarak (detik dari mulai). Dipisah supaya bisa diuji tanpa layar.
function makeCourse(P, rnd = Math.random){
  const out = [];
  let t = 2.2;
  const kinds = P.kinds;
  while (t < P.len - 2.5){
    // Rintangan berat lebih jarang supaya tetap menyenangkan.
    let k = kinds[Math.floor(rnd() * kinds.length)];
    if (k === "tower" && (out.length && out[out.length - 1].kind === "tower")) k = "cone";
    if (k === "ball") t += 0.5; // bola datang lebih cepat; beri ruang
    out.push({ kind: k, t });
    if (P.combo && rnd() < 0.3 && k !== "tower" && k !== "ball"){
      t += 1.25; out.push({ kind: rnd() < 0.5 ? "cone" : "puddle", t });
    }
    t += P.gap[0] + rnd() * (P.gap[1] - P.gap[0]);
  }
  return out;
}

class Lari extends Phaser.Scene {
  constructor(){ super("lari"); }

  create(){
    this.botOn = false;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "lari", TIERS, STEP);
    this.firstTime = d.wins.lari === 0;
    this.done = false; this.running = false; this.hand = null;
    this.hits = 0; this.got = 0; this.jumps = 0; this.dist = 0; this.slow = 1; this.slowWant = 1;
    this.coachLeft = this.firstTime || this.P.coach ? 2 : 0;
    this.things = []; this.fruits = [];
    this.talk = talker(this, 4000);
    wipeIn(this);

    // ---------- dunia ----------
    sky(this, 0x7CCBFF, 0xFFE9C4);
    this.ground = landscape ? H * 0.82 : H * 0.7;
    const gy = this.ground;
    const mh = landscape ? H * 0.19 : Math.min(H * 0.105, W * 0.2);
    this.mh = mh;
    this.mx = landscape ? W * 0.2 : W * 0.24;
    this.sp = this.P.speed * U;
    this.layers = [];
    const sun = fit(this.add.image(W * 0.82, U * 22, "sun"), U * 16);
    this.tweens.add({ targets: sun, angle: 360, duration: 30000, repeat: -1 });
    this.clouds = [];
    for (let i = 0; i < 4; i++){
      const c = fit(this.add.image(Math.random() * W, U * (14 + Math.random() * 30), "cloud"), U * (8 + Math.random() * 8)).setAlpha(0.85);
      c.speed = 0.05 + Math.random() * 0.06; this.clouds.push(c);
    }
    const hills = this.add.graphics();
    hills.fillStyle(0x9ED98C, 1);
    for (let i = 0; i < 8; i++) hills.fillEllipse(i * W * 0.4, gy - U * 2, W * 0.5, U * 34);
    this.layers.push({ obj: hills, speed: 0.12, wrap: W * 0.4 });
    const town = this.add.graphics();
    const cols = [0xFFB347, 0xFF8FB1, 0x8ED8FF, 0xFFD23F, 0xA6E38F];
    for (let i = 0, x = 0; x < W * 2 + U * 40; i++){
      const bw = U * (10 + (i * 7) % 9), bh = U * (14 + (i * 13) % 20);
      town.fillStyle(cols[i % cols.length], 1); town.fillRoundedRect(x, gy - bh, bw, bh + U * 2, U * 2);
      town.lineStyle(U * 0.5, COLOR.garis, 0.5); town.strokeRoundedRect(x, gy - bh, bw, bh + U * 2, U * 2);
      town.fillStyle(0xffffff, 0.75);
      for (let r = 0; r < Math.floor(bh / (U * 7)) - 1; r++) town.fillRoundedRect(x + bw * 0.25, gy - bh + U * 3 + r * U * 7, bw * 0.5, U * 3, U);
      x += bw + U * 3;
    }
    this.layers.push({ obj: town, speed: 0.3, wrap: W });
    // Pohon jeruk di pinggir jalan, bergerak bersama jalan.
    this.trees = [];
    for (let i = 0; i < 4; i++){
      const t = fit(this.add.image(i * W * 0.36 + U * 10, gy + U * 0.5, "tree"), mh * 1.25).setOrigin(0.5, 1).setDepth(3);
      this.trees.push(t);
    }
    // Jalan: trotoar, aspal, garis putus-putus yang ikut bergerak.
    const road = this.add.graphics().setDepth(4);
    road.fillStyle(0xF4D7A8, 1); road.fillRect(0, gy, W, U * 4);
    road.lineStyle(U * 0.5, COLOR.garis, 0.8); road.lineBetween(0, gy, W, gy);
    road.fillStyle(0x7D8597, 1); road.fillRect(0, gy + U * 4, W, H - gy);
    road.fillStyle(0x6CCB5F, 1); road.fillRect(0, Math.max(gy + U * 22, H - U * 10), W, H);
    this.dash = this.add.graphics().setDepth(5);
    this.dashP = U * 14;
    this.dash.fillStyle(0xffffff, 0.9);
    for (let x = 0; x < W + this.dashP * 2; x += this.dashP) this.dash.fillRoundedRect(x, gy + U * 11, U * 7, U * 1.6, U * 0.8);

    // ---------- tokoh ----------
    // Tokoh utama: jagoan pilihan anak di Home (Super Mars atau Super L). Temannya menyemangati dari garis mulai dan finis.
    this.heroN = heroName(this); this.heroS = heroShort(this);
    this.mars = rig(this, heroType(this), this.mx, gy, mh, "happy").setDepth(20);
    this.heroLimbs = !!this.mars.parts.armL;
    this.mars.fidget = false; this.mars.wag = 2.6;
    this.my = gy; this.vy = 0; this.air = false; this.jumpsLeft = 0; this.bufferUntil = 0; this.hurtUntil = 0; this.stepT = 0;
    this.shadow = this.add.ellipse(this.mx, gy + U * 0.5, mh * 0.5, U * 2, 0x000000, 0.18).setDepth(6);

    // ---------- lintasan ----------
    this.course = makeCourse(this.P);
    this.next = 0;
    this.finishX = this.P.len * this.sp;
    this.finishMade = false;

    // ---------- HUD: garis jarak, jeruk ----------
    homeButton(this, () => this.leave());
    const bx0 = U * 22, bx1 = W - U * 30, by = U * 9;
    this.bar = { x0: bx0, x1: bx1, y: by };
    const bar = this.add.graphics().setDepth(60);
    bar.fillStyle(0xffffff, 0.85); bar.fillRoundedRect(bx0 - U, by - U * 2, bx1 - bx0 + U * 2, U * 4, U * 2);
    bar.lineStyle(U * 0.5, COLOR.garis, 1); bar.strokeRoundedRect(bx0 - U, by - U * 2, bx1 - bx0 + U * 2, U * 4, U * 2);
    this.barFill = this.add.graphics().setDepth(61);
    this.flagIcon(bx1 + U * 2, by, U * 5).setDepth(62);
    this.head = fit(this.add.image(bx0, by, heroFaceKey(this)), U * 8).setDepth(63);
    this.fruitIcon = fit(this.add.image(W - U * 18, by, "fruit_jeruk"), U * 8).setDepth(60);
    this.fruitText = text(this, W - U * 8, by, "0", U * 6, "#FF8A1F").setDepth(60);

    // ---------- kendali ----------
    this.input.on("pointerdown", (p, over) => { if (over.length || this.done) return; this.press(); });
    this.input.keyboard && this.input.keyboard.on("keydown-SPACE", () => this.press());

    // Super L memberi aba-aba.
    this.kid = rig(this, buddyType(this), this.mx + mh * 0.9, gy, mh * 0.8).setDepth(19);
    this.time.delayedCall(450, () => this.countdown());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  flagIcon(x, y, s){
    const g = this.add.container(x, y);
    const f = this.add.graphics();
    const U = s / 5;
    f.lineStyle(U * 0.6, COLOR.garis, 1); f.lineBetween(-s * 0.4, s * 0.6, -s * 0.4, -s * 0.7);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++){ f.fillStyle((r + c) % 2 ? 0x2B2350 : 0xffffff, 1); f.fillRect(-s * 0.4 + c * s * 0.25, -s * 0.7 + r * s * 0.22, s * 0.25, s * 0.22); }
    f.strokeRect(-s * 0.4, -s * 0.7, s, s * 0.66);
    g.add(f); return g;
  }

  countdown(){
    const { W, H, U } = unit(this);
    this.talk(this.firstTime ? `${this.heroN} mau lari ke garis finis! Ketuk layar untuk melompat!` : pick(["Siap lari? Ketuk untuk melompat!", "Ayo lari secepat kilat!"]), { force: true });
    const say = (n, i) => this.time.delayedCall(1400 + i * 800, () => {
      const t = text(this, W / 2, H * 0.4, n, U * (n.length > 1 ? 16 : 22), "#FFD23F").setDepth(80).setScale(0.3);
      this.tweens.add({ targets: t, scale: 1, duration: 260, ease: "Back.easeOut" });
      this.tweens.add({ targets: t, alpha: 0, scale: 1.4, delay: 520, duration: 220, onComplete: () => t.destroy() });
      if (n.length > 1){ retro("mulai", { fallback: () => sfx.whistle() }); this.go(); } else retro("hitung", { fallback: () => sfx.count(4 - Number(n)) });
    });
    ["3", "2", "1", "Lari!"].forEach(say);
    // Super L melambai, melompat gembira, lalu pasang kuda-kuda siap lari.
    const k = this.kid;
    k.setFace("happy"); k.poseFor("wave", 1300);
    this.time.delayedCall(1300, () => k.react("happy"));
    this.time.delayedCall(2600, () => { k.setFace("happy"); k.setPose("ready", 1); if (this.heroLimbs) this.mars.setPose("ready", 1); });
  }

  go(){
    this.running = true;
    this.mars.setFace("happy");
    // Super L melesat duluan ke garis finis (kaki berlari, jubah berkibar, debu di belakang), lalu menunggu di sana.
    const k = this.kid, { W } = unit(this);
    k.setPose("run", 1); k.runRate = 3.6; k.setFace("happy");
    this.tweens.add({ targets: k, x: W + this.mh * 1.5, duration: 1300, ease: "Quad.easeIn", onComplete: () => { k.setVisible(false); k.setPose("idle", 0); } });
  }

  press(){
    if (!this.running || this.done) return;
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.slowWant < 1){ this.slowWant = 1; this.slow = 1; this.coached = true; }
    if (!this.air){ this.jump(V0); return; }
    if (this.P.double && this.jumpsLeft > 0){ this.jumpsLeft--; this.jump(V2, true); return; }
    // Ketukan sedikit sebelum mendarat diingat, supaya lompat langsung saat kaki menyentuh jalan.
    this.bufferUntil = this.time.now + 140;
  }

  jump(v, second){
    const U = unit(this).U;
    this.air = true; this.vy = -v * this.mh; this.jumps++;
    if (!second) this.jumpsLeft = this.P.double ? 1 : 0;
    if (second) retro("lompat2", { fallback: () => sfx.boing() });
    else retro("lompat", { rate: 0.96 + Math.random() * 0.08, fallback: () => sfx.swoosh() });
    dust(this, this.mars.x, this.my, this.mh, second ? 0 : 5);
    if (second){
      // Lompat kedua: Mars berputar satu kali dan meninggalkan cincin bintang.
      ring(this, this.mars.x, this.mars.y - this.mh * 0.4, U, COLOR.kuning, 4);
      this.spin(0, 360, 420);
    }
    const s = this.mars.base;
    this.tweens.killTweensOf(this.mars);
    this.tweens.add({ targets: this.mars, scaleX: s * 0.88, scaleY: s * 1.14, duration: 120, yoyo: true, onComplete: () => this.mars.setScale(s) });
  }

  // Putaran Mars (lompat kedua atau terguling); selama berputar, kemiringan lari tidak ditimpa.
  spin(from, to, ms){
    this.spinning = true;
    this.tweens.killTweensOf(this.mars.extra);
    this.mars.extra.lean = from;
    this.tweens.add({ targets: this.mars.extra, lean: to, duration: ms, ease: to ? "Quad.easeOut" : "Back.easeOut", onComplete: () => { this.spinning = false; this.mars.extra.lean = 0; } });
  }

  land(){
    this.air = false; this.vy = 0; this.my = this.ground;
    retro("mendarat", { vol: 0.8, fallback: () => sfx.land() }); dust(this, this.mars.x, this.ground, this.mh * 1.3, 7);
    // Mendarat empuk: gepeng, lalu memantul sedikit memanjang sebelum kembali normal.
    const s = this.mars.base;
    this.tweens.killTweensOf(this.mars);
    this.tweens.chain({ targets: this.mars, tweens: [
      { scaleX: s * 1.24, scaleY: s * 0.76, duration: 70, ease: "Quad.easeOut" },
      { scaleX: s * 0.94, scaleY: s * 1.07, duration: 90, ease: "Quad.easeInOut" },
      { scaleX: s, scaleY: s, duration: 90, ease: "Back.easeOut" }
    ]});
    if (this.bufferUntil > this.time.now){ this.bufferUntil = 0; this.jump(V0); }
  }

  // ---------- rintangan ----------
  spawn(item){
    const { U } = unit(this), mh = this.mh, gy = this.ground;
    const [wf, hf] = SIZE[item.kind];
    const w = wf * mh, h = hf * mh;
    const c = this.add.container(0, gy).setDepth(item.kind === "puddle" ? 7 : 12);
    const o = { kind: item.kind, x: item.t * this.sp + this.mx, w, h, c, state: "live", roll: 0, parts: [] };
    const lw = Math.max(2, U * 0.5);
    if (item.kind === "cone"){
      const g = this.add.graphics();
      g.fillStyle(0xFF8A1F, 1); g.fillTriangle(-w * 0.38, 0, w * 0.38, 0, 0, -h);
      g.fillStyle(0xffffff, 1); g.fillTriangle(-w * 0.21, -h * 0.45, w * 0.21, -h * 0.45, 0, -h * 0.98);
      g.fillStyle(0xFF8A1F, 1); g.fillTriangle(-w * 0.13, -h * 0.66, w * 0.13, -h * 0.66, 0, -h);
      g.lineStyle(lw, COLOR.garis, 1); g.strokeTriangle(-w * 0.38, 0, w * 0.38, 0, 0, -h);
      g.fillStyle(0xE0610A, 1); g.fillRoundedRect(-w / 2, -h * 0.1, w, h * 0.12, h * 0.04); g.strokeRoundedRect(-w / 2, -h * 0.1, w, h * 0.12, h * 0.04);
      // Wajah kecil yang kaget saat Mars datang.
      const eyes = this.add.graphics(); eyes.fillStyle(COLOR.garis, 1); eyes.fillCircle(-w * 0.09, -h * 0.3, lw * 0.9); eyes.fillCircle(w * 0.09, -h * 0.3, lw * 0.9);
      c.add([g, eyes]); o.parts.push(eyes);
    } else if (item.kind === "puddle"){
      const g = this.add.graphics();
      g.fillStyle(0x4FB3F0, 1); g.fillEllipse(w / 2 - w / 2, U * 1.2, w, U * 4.2);
      g.fillStyle(0xA8E2FF, 1); g.fillEllipse(-w * 0.12, U * 0.7, w * 0.45, U * 1.4);
      g.lineStyle(lw, COLOR.garis, 0.7); g.strokeEllipse(0, U * 1.2, w, U * 4.2);
      const rip = this.add.ellipse(w * 0.15, U * 1.3, w * 0.3, U * 1.2).setStrokeStyle(lw * 0.6, 0xffffff, 0.9);
      this.tweens.add({ targets: rip, scale: 1.8, alpha: 0, duration: 1100, repeat: -1 });
      c.add([g, rip]);
    } else if (item.kind === "crate" || item.kind === "tower"){
      const n = item.kind === "crate" ? 2 : 3, sz = h / n;
      for (let i = 0; i < n; i++){
        const key = CRATES[(i + Math.floor(item.t)) % CRATES.length];
        const im = this.add.image(0, -sz * (i + 0.5), key);
        im.setScale(sz / (im.width * 100 / 110));
        c.add(im); o.parts.push(im);
      }
      const eyes = this.add.image(0, -sz * (n - 0.5), "crateEyes"); eyes.setScale(sz * 0.72 / eyes.width);
      c.add(eyes); o.eyes = eyes;
      this.tweens.add({ targets: c, scaleY: 1.03, scaleX: 0.98, duration: 420, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    } else if (item.kind === "ball"){
      const b = fit(this.add.image(0, -h / 2, "ball"), h);
      c.add(b); o.ball = b;
    }
    // Tanda seru kecil di atas rintangan untuk pemain kecil (tingkat 1 dan 2).
    if (this.tier <= 2 && item.kind !== "puddle"){
      const bang = text(this, 0, -h - U * 6, "!", U * 6, "#FF5A5A").setAlpha(0);
      c.add(bang); o.bang = bang;
    }
    // Jeruk di jalur lompatan: lompat tepat waktu = jeruk terambil.
    const peak = item.kind === "tower" ? 2.2 : 1.25;
    const n = item.kind === "tower" ? 1 : 3;
    for (let i = 0; i < n; i++){
      const f = (i - (n - 1) / 2) * 0.55 * mh;
      const fy = gy - mh * (peak - Math.abs(f) / mh * 0.6) - mh * 0.15;
      this.addFruit(o.x + f, fy, item.kind === "tower");
    }
    this.things.push(o);
    return o;
  }

  addFruit(x, y, gold){
    const U = unit(this).U;
    const img = fit(this.add.image(0, y, gold ? "iconStar" : "fruit_jeruk"), U * (gold ? 9 : 7)).setDepth(15);
    this.tweens.add({ targets: img, y: y - U * 1.2, duration: 500 + Math.random() * 200, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.fruits.push({ x, img, gold, state: "live" });
  }

  makeFinish(){
    const { U } = unit(this), gy = this.ground, mh = this.mh;
    this.finishMade = true;
    const c = this.add.container(0, gy).setDepth(11);
    const g = this.add.graphics();
    const hgt = mh * 1.9, half = mh * 0.75;
    g.fillStyle(0xffffff, 1); g.fillRect(-half - U, -hgt, U * 2, hgt); g.fillRect(half - U, -hgt, U * 2, hgt);
    g.lineStyle(U * 0.5, COLOR.garis, 1); g.strokeRect(-half - U, -hgt, U * 2, hgt); g.strokeRect(half - U, -hgt, U * 2, hgt);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 10; k++){ g.fillStyle((r + k) % 2 ? 0x2B2350 : 0xffffff, 1); g.fillRect(-half - U + k * (half * 2 + U * 2) / 10, -hgt - U * 8 + r * U * 4, (half * 2 + U * 2) / 10, U * 4); }
    g.strokeRect(-half - U, -hgt - U * 8, half * 2 + U * 2, U * 8);
    // Pita finis yang putus saat Mars lewat.
    const tape = this.add.rectangle(0, -mh * 0.55, half * 2, U * 1.4, 0xFF5A5A).setStrokeStyle(U * 0.3, COLOR.garis);
    c.add([g, tape]);
    this.finish = { c, tape, x: this.finishX + this.mx };
    this.kid.setVisible(true).setPosition(0, gy).setDepth(13);
    this.kid.extra.lean = 0; this.kid.setPose("idle", 0); this.kidCalled = false;
  }

  update(time, delta){
    const dtReal = Math.min(delta, 50) / 1000;
    const { W, U } = unit(this);
    this.slow += (this.slowWant - this.slow) * Math.min(1, dtReal * (this.slowWant < 1 ? 6 : 3));
    const dt = dtReal * this.slow;
    const hurt = this.hurtUntil > time;
    const v = this.running ? this.sp * (hurt ? 0.55 : 1) : 0;
    this.dist += v * dt;
    for (const l of this.layers){ l.obj.x -= v * l.speed * dt; if (l.obj.x < -l.wrap) l.obj.x += l.wrap; }
    for (const c of this.clouds){ c.x -= (v * c.speed + U * 2) * dt; if (c.x < -U * 20){ c.x = W + U * 20; } }
    for (const t of this.trees){ t.x -= v * 0.85 * dt; if (t.x < -U * 20) t.x += W * 1.44; }
    this.dash.x -= v * dt; if (this.dash.x < -this.dashP) this.dash.x += this.dashP;

    // Munculkan rintangan yang sudah dekat layar.
    while (this.next < this.course.length && this.course[this.next].t * this.sp + this.mx - this.dist < W + U * 30) this.spawn(this.course[this.next++]);
    if (!this.finishMade && this.finishX + this.mx - this.dist < W + U * 40) this.makeFinish();

    // Mars: lari (memantul kecil tiap langkah) atau melayang.
    if (this.air){
      this.vy += G * this.mh * dt;
      this.my += this.vy * dt;
      if (this.my >= this.ground){ this.my = this.ground; this.land(); }
    }
    this.stepT += dt * (this.running ? 9 : 0);
    // Super L punya kaki sendiri (pose lari dan melayang); Mars memantul dari sini.
    if (this.heroLimbs && !this.done){
      this.mars.airVy = this.vy;
      this.mars.setPose(this.running ? (this.air ? "air" : "run") : (this.mars.pose === "ready" ? "ready" : "idle"), this.running ? 0.4 : 0);
      this.mars.runRate = 3.2; this.mars.runWide = 1.55; this.mars.runDustN = 3;
    }
    const bob = !this.heroLimbs && !this.air && this.running ? Math.abs(Math.sin(this.stepT)) * this.mh * 0.07 : 0;
    this.mars.y = this.my - bob; this.mars.homeY = this.mars.y;
    if (!this.heroLimbs && !this.air && this.running && Math.sin(this.stepT) * Math.sin(this.stepT - dt * 9) < 0 && Math.random() < 0.5) dust(this, this.mars.x - this.mh * 0.2, this.ground, this.mh * 0.5, 2);
    if (!this.done && !this.spinning) this.mars.extra.lean = this.running ? (this.air ? Phaser.Math.Clamp(this.vy / this.mh * 2, -12, 18) : (this.heroLimbs ? 4 : 12)) : 0;
    this.shadow.setPosition(this.mars.x, this.ground + U * 0.5).setScale(Phaser.Math.Clamp(1 - (this.ground - this.my) / (this.mh * 3), 0.35, 1), 1);
    this.mars.setAlpha(hurt ? (Math.floor(time / 90) % 2 ? 0.5 : 1) : 1);

    // Garis jarak di atas.
    const pct = Phaser.Math.Clamp(this.dist / this.finishX, 0, 1);
    this.head.x = this.bar.x0 + (this.bar.x1 - this.bar.x0) * pct;
    this.barFill.clear(); this.barFill.fillStyle(COLOR.oranye, 1); this.barFill.fillRoundedRect(this.bar.x0 - U * 0.5, this.bar.y - U * 1.3, Math.max(U * 2, this.head.x - this.bar.x0 + U), U * 2.6, U * 1.3);

    // Rintangan bergerak, ditabrak atau dilewati.
    const mL = this.mx - this.mh * 0.16, mR = this.mx + this.mh * 0.16, feet = this.my;
    for (const o of this.things){
      if (o.state === "gone") continue;
      if (o.kind === "ball" && o.state === "live"){ o.x -= this.sp * 0.45 * dt * (this.running ? 1 : 0); o.ball.angle -= (this.sp * 1.45 / (o.h / 2)) * dt * 57.3; }
      const sx = o.x - this.dist;
      o.c.x = sx;
      if (sx < -U * 40){ o.state = "gone"; o.c.destroy(); continue; }
      if (o.state !== "live") continue;
      const left = sx - o.w * 0.4, right = sx + o.w * 0.4;
      const ahead = left - mR;
      // Pelatih: pertama kali, waktu melambat dan tangan muncul tepat saat harus mengetuk.
      const lead = this.sp * (o.kind === "ball" ? 0.42 : 0.3) + (o.kind === "puddle" ? 0 : 0);
      if (o.bang && ahead < this.sp * 1.1 && o.bang.alpha === 0) this.tweens.add({ targets: o.bang, alpha: 1, y: o.bang.y - U * 2, duration: 200, yoyo: true, repeat: 2 });
      if (this.coachLeft > 0 && !o.coached && !this.air && ahead < lead && ahead > 0){
        o.coached = true; this.coachLeft--;
        // Waktu berhenti sebentar sampai anak mengetuk.
        this.slowWant = 0; this.slow = 0;
        this.hand = hintHand(this, U); this.hand.setPosition(this.mx + this.mh * 0.6, this.ground - this.mh * 1.6);
        this.talk(o.kind === "tower" ? "Ketuk, lalu ketuk lagi!" : "Sekarang! Ketuk untuk melompat!", { force: true });
      }
      if (o.kind === "cone" && o.parts[0] && ahead < this.sp * 0.6) o.parts[0].setScale(1.3);
      if (right < mL){ o.state = "passed"; this.passed(o); continue; }
      if (hurt || this.done) continue;
      if (o.kind === "puddle"){
        if (!this.air && sx + o.w * 0.3 > this.mx - this.mh * 0.12 && sx - o.w * 0.3 < this.mx + this.mh * 0.12) this.splash(o);
      } else if (right > mL && left < mR && feet > this.ground - o.h + this.mh * 0.08) this.bump(o);
    }
    this.things = this.things.filter(o => o.state !== "gone");

    // Jeruk.
    const mcy = this.mars.y - this.mh * 0.5;
    for (const f of this.fruits){
      if (f.state !== "live") continue;
      const sx = f.x - this.dist; f.img.x = sx;
      if (sx < -U * 20){ f.state = "gone"; f.img.destroy(); continue; }
      if (Math.abs(sx - this.mx) < this.mh * 0.42 && Math.abs(f.img.y - mcy) < this.mh * 0.62) this.collect(f);
    }
    this.fruits = this.fruits.filter(f => f.state === "live");

    // Finis.
    if (this.finish){
      const fx = this.finish.x - this.dist;
      this.finish.c.x = fx;
      if (!this.done) this.kid.x = fx + this.mh * 1.15;
      // Mars sudah dekat: Super L bersorak memanggil dari garis finis.
      if (!this.done && !this.kidCalled && fx - this.mx < W * 0.55){ this.kidCalled = true; this.kid.setFace("happy"); this.kid.setPose("cheer", 0); }
      if (!this.done && fx <= this.mx) this.cross();
    }
    if (this.hand && this.slowWant >= 1){ this.hand.destroy(); this.hand = null; }
  }

  passed(o){
    if (o.eyes) o.eyes.setTexture("crateEyesWow");
    if (this.tier >= 3 && Math.random() < 0.25) this.talk(pick(["Hop! Hebat!", "Wus! Lewat!", "Lompatan super!"]));
  }

  collect(f){
    const U = unit(this).U;
    f.state = "got";
    this.got += f.gold ? 3 : 1;
    // Jeruk beruntun berbunyi makin tinggi, seperti koin di game klasik.
    this.chain = this.time.now - (this.lastFruit || 0) < 900 ? Math.min(6, (this.chain || 0) + 1) : 0;
    this.lastFruit = this.time.now;
    if (!f.gold) retro("jeruk", { rate: 1 + this.chain * 0.06, fallback: () => sfx.count(Math.min(10, (this.got % 10) + 1)) });
    if (f.gold){ retro("bintang", { fallback: () => sfx.star() }); ring(this, f.img.x, f.img.y, U, COLOR.kuning, 6); popNumber(this, f.img.x, f.img.y - U * 6, 3, U); }
    burst(this, f.img.x, f.img.y, U, f.gold ? COLOR.kuning : COLOR.oranye, 6);
    this.tweens.killTweensOf(f.img);
    this.tweens.add({ targets: f.img, x: this.fruitIcon.x, y: this.fruitIcon.y, scale: f.img.scale * 0.5, duration: 420, ease: "Cubic.easeIn", onComplete: () => {
      f.img.destroy(); this.fruitText.setText(String(this.got));
      this.tweens.add({ targets: this.fruitIcon, scale: this.fruitIcon.scale * 1.3, duration: 90, yoyo: true });
    } });
  }

  hurt(o, line){
    const U = unit(this).U;
    this.hits++;
    this.hurtUntil = this.time.now + 1200;
    o.state = "hit";
    this.cameras.main.shake(130, 0.005);
    this.mars.setFace("wow"); this.time.delayedCall(900, () => { if (!this.done) this.mars.setFace("happy"); });
    dizzy(this, this.mars, 1000); sweat(this, this.mars);
    // Super L yang menunggu di finis ikut kaget lucu kalau terlihat.
    if (this.kid.visible && this.finish) this.kid.react("oops");
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - this.mh, 5, U * 0.8, U * 1.8, COLOR.kuning).setStrokeStyle(U * 0.3, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 8, y: s.y + Math.sin(i * 1.6) * U * 5, angle: 180, alpha: 0, duration: 800, onComplete: () => s.destroy() });
    }
    if (this.hits === 1) this.talk(line, { force: true });
    else if (this.hits === 3) this.talk("Tidak apa-apa! Ketuk sebelum sampai, ya.");
  }

  bump(o){
    const U = unit(this).U;
    retro("tabrak", { fallback: () => { sfx.boing(); this.time.delayedCall(80, () => sfx.thud()); } });
    // Mars terguling kecil ke belakang lalu bangun lagi.
    this.spin(-40, 0, 500);
    if (!this.air){ this.air = true; this.vy = -this.mh * 3.2; this.jumpsLeft = 0; }
    if (o.kind === "cone"){
      this.tweens.add({ targets: o.c, angle: 80, x: "+=" + U * 4, duration: 380, ease: "Quad.easeOut" });
      o.x += U * 14;
    } else if (o.kind === "ball"){
      o.state = "hit";
      this.tweens.add({ targets: o.ball, y: o.ball.y - this.mh * 1.5, duration: 350, yoyo: true, ease: "Quad.easeOut" });
      o.x += U * 30;
    } else {
      if (o.eyes) o.eyes.setTexture("crateEyesDizzy");
      const top = o.parts[o.parts.length - 1];
      this.tweens.add({ targets: [top, o.eyes], x: "+=" + U * 10, angle: 50, duration: 380, ease: "Quad.easeOut" });
    }
    this.hurt(o, o.kind === "cone" ? `Ups, kena kerucut! Ketuk sebelum sampai, ${this.heroS} akan melompat.` : o.kind === "tower" ? "Menaranya tinggi! Ketuk, lalu ketuk lagi di udara." : "Ups, tersandung! Tidak sakit kok. Ayo lompat!");
  }

  splash(o){
    const U = unit(this).U;
    retro("ciprat", { fallback: () => sfx.splash() });
    for (let i = 0; i < 10; i++){
      const p = this.add.circle(this.mars.x, this.ground, U * (0.8 + Math.random()), 0x4FB3F0).setDepth(25);
      this.tweens.add({ targets: p, x: p.x + (Math.random() - 0.3) * U * 14, y: p.y - U * (4 + Math.random() * 10), alpha: 0, duration: 500, ease: "Quad.easeOut", onComplete: () => p.destroy() });
    }
    this.hurt(o, `Byur! ${this.heroS} kecipratan. Lompati genangannya, ya!`);
  }

  cross(){
    if (this.done) return; this.done = true; this.running = false;
    const { W, U } = unit(this);
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.slowWant = 1; this.mars.setAlpha(1);
    retro("menang", { fallback: () => { sfx.whistle(); sfx.cheer(); } });
    const t = this.finish.tape;
    this.tweens.add({ targets: t, scaleX: 0.1, alpha: 0, duration: 300 });
    burst(this, this.mars.x, this.ground - this.mh * 0.6, U, COLOR.merah, 12);
    confetti(this, U, 50);
    this.mars.setFace("happy"); this.mars.extra.lean = 0;
    this.kid.setPose("idle", 0); this.mars.setPose("idle", 0);
    this.time.delayedCall(250, () => { this.mars.jump(this.mh * 0.4, { face: "happy" }); this.kid.react("win"); });
    this.time.delayedCall(900, () => { this.mars.jump(this.mh * 0.3, { face: "happy" }); });
    const stars = this.hits <= 1 ? 3 : this.hits <= 3 ? 2 : 1;
    const result = this.hits <= 2 ? "win" : this.hits <= 5 ? "ok" : "fail";
    speak(stars === 3 ? `Hore! ${this.heroN} sampai di finis! Lompatanmu hebat sekali!` : "Sampai di finis! Hebat, kamu terus berlari!");
    endRound(this, "lari", stars, result, { count: this.got, hits: this.hits }, 2400);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "lari" }); }

  ujiStatus(){ return `lari t${this.tier} L${this.level} jarak=${Math.round(this.dist / this.finishX * 100)}% tabrak=${this.hits} jeruk=${this.got} lompat=${this.jumps} rintangan=${this.course.length} suara=${retroReady()}`; }
  // Bot uji: pasang autopilot yang mengetuk tepat sebelum rintangan (dan lagi di udara untuk menara).
  ujiBot(){
    if (this.botOn) return; this.botOn = true;
    this.time.addEvent({ delay: 30, loop: true, callback: () => {
      if (!this.running || this.done) return;
      // Pelatih menghentikan waktu dan menunggu ketukan: bot mengetuk seperti anak.
      if (this.slowWant < 1 && this.hand) return this.press();
      const mR = this.mx + this.mh * 0.2;
      const o = this.things.find(t => t.state === "live" && t.x - this.dist + t.w / 2 > this.mx);
      if (!o) return;
      const ahead = o.x - this.dist - o.w / 2 - mR;
      const lead = this.sp * (o.kind === "ball" ? 0.4 : o.kind === "puddle" ? 0.22 : 0.27);
      if (!this.air && ahead < lead && ahead > -this.mh * 0.1) this.press();
      else if (this.air && o.kind === "tower" && this.vy > -this.mh * 0.4 && this.jumpsLeft > 0 && ahead < this.sp * 0.3) this.press();
    } });
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, makeCourse: { get: () => makeCourse, enumerable: true }, Lari: { get: () => Lari, enumerable: true } });
},
"src/missions/labirin.js": function(__exp, __req){
// Misi Labirin Kucing: seekor anak kucing tersesat di ujung labirin pagar tanaman. Seret jari, Mars mengikuti
// lorong menuju kucing. Ambil jeruk di jalan buntu untuk bintang penuh.
// Tingkat 3 ke atas: pagar berkunci, cari kunci emas dulu. Tingkat 4 ke atas: bola nakal menggelinding di lorong,
// tunggu saat yang tepat untuk lewat. Tidak ada kalah: tertabrak bola hanya membuat Mars mundur selangkah.
const { unit, sky, fit, COLOR, burst, hintHand, onResize, confetti, text } = __req("src/core/ui.js");
const { sfx, retro, speak, pick, hush } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, buddyType, heroShort, heroName } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");

// cols x rows untuk layar tegak (layar mendatar ditukar). fruit: jeruk tersebar. key: pagar berkunci. balls: bola nakal.
const TIERS = [
  { cols: 3, rows: 4, fruit: 1, rounds: 3, key: false, balls: 0, step: 190 },
  { cols: 4, rows: 5, fruit: 2, rounds: 2, key: false, balls: 0, step: 180 },
  { cols: 5, rows: 6, fruit: 2, rounds: 2, key: true,  balls: 0, step: 170 },
  { cols: 5, rows: 7, fruit: 3, rounds: 2, key: true,  balls: 1, step: 165, ballMs: 650 },
  { cols: 6, rows: 8, fruit: 3, rounds: 2, key: true,  balls: 2, step: 160, ballMs: 560 }
];
// Level genap: labirin satu baris lebih panjang dan satu jeruk lebih banyak.
const STEP = P => ({ ...P, rows: P.rows + 1, fruit: P.fruit + 1 });
const KITTENS = [["catOrange", "catOrangeHappy"], ["catWhite", "catWhiteHappy"], ["catBlack", "catBlackHappy"]];

// ---------- labirin (tanpa layar, bisa diuji) ----------
// right[r][c]: ada dinding antara (c, r) dan (c+1, r). down[r][c]: ada dinding antara (c, r) dan (c, r+1).
function makeMaze(cols, rows, rnd = Math.random){
  const right = [...Array(rows)].map(() => Array(cols).fill(true));
  const down = [...Array(rows)].map(() => Array(cols).fill(true));
  const seen = [...Array(rows)].map(() => Array(cols).fill(false));
  const stack = [[0, rows - 1]]; seen[rows - 1][0] = true;
  while (stack.length){
    const [c, r] = stack[stack.length - 1];
    const nb = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !seen[y][x]);
    if (!nb.length){ stack.pop(); continue; }
    const [x, y] = nb[Math.floor(rnd() * nb.length)];
    if (x !== c) right[r][Math.min(x, c)] = false; else down[Math.min(y, r)][c] = false;
    seen[y][x] = true; stack.push([x, y]);
  }
  return { cols, rows, right, down };
}
function open(m, c, r, dc, dr, gate){
  const x = c + dc, y = r + dr;
  if (c < 0 || r < 0 || c >= m.cols || r >= m.rows || x < 0 || y < 0 || x >= m.cols || y >= m.rows) return false;
  if (gate && gate.closed && ((gate.a[0] === c && gate.a[1] === r && gate.b[0] === x && gate.b[1] === y) || (gate.b[0] === c && gate.b[1] === r && gate.a[0] === x && gate.a[1] === y))) return false;
  if (dc) return !m.right[r][Math.min(c, x)];
  return !m.down[Math.min(r, y)][c];
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function bfs(m, from, gate){
  const dist = [...Array(m.rows)].map(() => Array(m.cols).fill(-1)), prev = {};
  const q = [from]; dist[from[1]][from[0]] = 0;
  while (q.length){
    const [c, r] = q.shift();
    for (const [dc, dr] of DIRS) if (open(m, c, r, dc, dr, gate) && dist[r + dr][c + dc] < 0){
      dist[r + dr][c + dc] = dist[r][c] + 1; prev[(c + dc) + "," + (r + dr)] = [c, r]; q.push([c + dc, r + dr]);
    }
  }
  const path = to => { const out = [to]; let k = to; while (prev[k[0] + "," + k[1]]){ k = prev[k[0] + "," + k[1]]; out.unshift(k); } return out; };
  return { dist, path };
}
// Susun satu ronde: labirin, kucing, pagar dan kunci, jeruk, lorong bola.
function makeRound(P, cols, rows, rnd = Math.random){
  const m = makeMaze(cols, rows, rnd);
  const start = [0, rows - 1];
  const b = bfs(m, start);
  let goal = start, far = -1;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (b.dist[r][c] > far){ far = b.dist[r][c]; goal = [c, r]; }
  const sol = b.path(goal);
  const key = (c, r) => c + "," + r;
  const used = new Set([key(...start), key(...goal)]);
  const deg = (c, r) => DIRS.filter(([dc, dr]) => open(m, c, r, dc, dr)).length;
  let gate = null, keyCell = null;
  if (P.key && sol.length >= 5){
    const i = Math.max(2, Math.floor(sol.length * 0.65));
    gate = { a: sol[i - 1], b: sol[i], closed: true };
    const side = bfs(m, start, gate);
    const onSol = new Set(sol.map(p => key(...p)));
    let best = null, bd = -1;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++){
      const dd = side.dist[r][c];
      if (dd < 1 || used.has(key(c, r))) continue;
      const score = dd + (onSol.has(key(c, r)) ? -6 : 0) + (deg(c, r) === 1 ? 4 : 0);
      if (score > bd){ bd = score; best = [c, r]; }
    }
    keyCell = best; if (keyCell) used.add(key(...keyCell)); else gate = null;
  }
  // Jeruk: utamakan jalan buntu, lalu sel acak.
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!used.has(key(c, r))) cells.push([c, r]);
  cells.sort((p, q) => (deg(...p) === 1 ? 0 : 1) - (deg(...q) === 1 ? 0 : 1) || rnd() - 0.5);
  const fruit = cells.slice(0, P.fruit);
  fruit.forEach(p => used.add(key(...p)));
  // Lorong bola: deret lurus terbuka sepanjang 3 sel atau lebih, tidak lewat awal, kucing, kunci.
  const lanes = [];
  const block = new Set([key(...start), key(...goal), keyCell ? key(...keyCell) : ""]);
  for (const [dc, dr] of [[1, 0], [0, 1]]) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++){
    if (open(m, c - dc, r - dr, dc, dr)) continue; // bukan awal deret
    const run = [[c, r]];
    let x = c, y = r;
    while (open(m, x, y, dc, dr)){ x += dc; y += dr; run.push([x, y]); }
    const ok = run.filter(p => !block.has(key(...p)));
    if (ok.length === run.length && run.length >= 3) lanes.push(run);
  }
  lanes.sort(() => rnd() - 0.5);
  const balls = lanes.slice(0, P.balls || 0);
  return { m, start, goal, sol, gate, keyCell, fruit, balls };
}

class Labirin extends Phaser.Scene {
  constructor(){ super("labirin"); }

  create(){
    this.botOn = false;
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "labirin", TIERS, STEP);
    this.firstTime = d.wins.labirin === 0;
    this.round = 0; this.got = 0; this.totalFruit = 0; this.hits = 0; this.hints = 0; this.done = false; this.hand = null;
    this.talk = talker(this, 3500);
    wipeIn(this);
    sky(this, 0xA6E38F, 0x7CCB6A);
    // Rumput: titik-titik bunga kecil.
    const g = this.add.graphics();
    for (let i = 0; i < 60; i++){
      g.fillStyle([0xffffff, 0xFFD23F, 0xFF8FB1][i % 3], 0.7);
      g.fillCircle(((i * 0.37) % 1) * W, ((i * 0.61) % 1) * H, U * (0.5 + (i % 3) * 0.3));
    }
    this.cols = landscape ? this.P.rows : this.P.cols;
    this.rows = landscape ? this.P.cols : this.P.rows;
    // Area labirin; di layar mendatar Mars dan Super L menonton di samping.
    const top = U * 18, side = landscape ? W * 0.14 : U * 4;
    const aw = W - side * 2, ah = H - top - (landscape ? U * 4 : U * 16);
    this.cell = Math.min(aw / this.cols, ah / this.rows);
    this.ox = W / 2 - this.cell * this.cols / 2;
    this.oy = top + (ah - this.cell * this.rows) / 2;
    this.kid = rig(this, buddyType(this), landscape ? side * 0.5 : W * 0.86, landscape ? H * 0.9 : H - U * 1.5, landscape ? H * 0.22 : U * 13).setDepth(5);

    this.dots = progressDots(this, this.P.rounds, "catOrange");
    homeButton(this, () => this.leave());
    this.idle = idleHint(this, () => this.hint(), 6500);

    // Kendali: tekan dan seret; Mars berjalan ke arah jari, selangkah demi selangkah lewat lorong yang terbuka.
    this.pointer = null;
    this.input.on("pointerdown", (p, over) => { if (over.length) return; this.pointer = p; this.stepToward(); });
    this.input.on("pointerup", () => { this.pointer = null; });
    if (this.input.keyboard) for (const [k, dc, dr] of [["LEFT", -1, 0], ["RIGHT", 1, 0], ["UP", 0, -1], ["DOWN", 0, 1]]) this.input.keyboard.on("keydown-" + k, () => this.tryMove(dc, dr));

    this.time.delayedCall(300, () => this.build());
    onResize(this, () => this.scene.restart());
    this.events.once("shutdown", () => hush());
  }

  cx(c){ return this.ox + (c + 0.5) * this.cell; }
  cy(r){ return this.oy + (r + 0.5) * this.cell; }

  // ---------- satu ronde ----------
  build(){
    const { U } = unit(this);
    const R = makeRound(this.P, this.cols, this.rows);
    Object.assign(this, { m: R.m, gate: R.gate, goalCell: R.goal });
    this.hasKey = !R.gate;
    this.layer = this.add.container(0, 0).setDepth(2);
    const cs = this.cell, lw = Math.max(U * 1.6, cs * 0.16);
    // Lantai: ubin pasir lembut.
    const floor = this.add.graphics();
    floor.fillStyle(0x4FA84A, 1); floor.fillRoundedRect(this.ox - lw, this.oy - lw, cs * this.cols + lw * 2, cs * this.rows + lw * 2, lw);
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++){
      floor.fillStyle((r + c) % 2 ? 0xFBE7C2 : 0xF6DDB0, 1);
      floor.fillRect(this.ox + c * cs, this.oy + r * cs, cs + 1, cs + 1);
    }
    // Pagar tanaman: garis tebal hijau tua dengan bulatan di ujung, lalu hijau muda di atasnya.
    const hedge = this.add.graphics();
    const segs = [];
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++){
      if (c < this.cols - 1 && this.m.right[r][c]) segs.push([this.ox + (c + 1) * cs, this.oy + r * cs, this.ox + (c + 1) * cs, this.oy + (r + 1) * cs]);
      if (r < this.rows - 1 && this.m.down[r][c]) segs.push([this.ox + c * cs, this.oy + (r + 1) * cs, this.ox + (c + 1) * cs, this.oy + (r + 1) * cs]);
    }
    const X0 = this.ox, Y0 = this.oy, X1 = this.ox + cs * this.cols, Y1 = this.oy + cs * this.rows;
    segs.push([X0, Y0, X1, Y0], [X0, Y1, X1, Y1], [X0, Y0, X0, Y1], [X1, Y0, X1, Y1]);
    for (const [w, col] of [[lw + U * 0.8, 0x2B2350], [lw, 0x4FA84A], [lw * 0.45, 0x7ED36B]]){
      hedge.lineStyle(w, col, 1);
      for (const s of segs){ hedge.lineBetween(...s); hedge.fillStyle(col, 1); hedge.fillCircle(s[0], s[1], w / 2); hedge.fillCircle(s[2], s[3], w / 2); }
    }
    // Bunga kecil di pagar.
    for (let i = 0; i < segs.length; i += 3){
      const s = segs[i], t = 0.3 + (i % 5) * 0.1;
      hedge.fillStyle([0xFF8FB1, 0xFFD23F, 0xffffff][i % 3], 1); hedge.fillCircle(s[0] + (s[2] - s[0]) * t, s[1] + (s[3] - s[1]) * t, lw * 0.18);
    }
    this.layer.add([floor, hedge]);
    this.trail = this.add.graphics(); this.layer.add(this.trail); this.trailPts = [];

    // Kucing di kardus di ujung labirin.
    const [kc, kr] = R.goal;
    const kit = KITTENS[this.round % KITTENS.length];
    const box = this.add.graphics();
    box.fillStyle(0xC98A4B, 1); box.fillRoundedRect(this.cx(kc) - cs * 0.32, this.cy(kr) + cs * 0.02, cs * 0.64, cs * 0.34, cs * 0.05);
    box.lineStyle(U * 0.4, COLOR.garis, 1); box.strokeRoundedRect(this.cx(kc) - cs * 0.32, this.cy(kr) + cs * 0.02, cs * 0.64, cs * 0.34, cs * 0.05);
    this.kitten = fit(this.add.image(this.cx(kc), this.cy(kr) + cs * 0.12, kit[0]), cs * 0.68).setOrigin(0.5, 1);
    this.kitten.happyKey = kit[1];
    this.layer.add([this.kitten, box]);
    this.tweens.add({ targets: this.kitten, y: this.kitten.y - cs * 0.05, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.meowEv = this.time.addEvent({ delay: 3800, loop: true, callback: () => this.meowCall() });

    // Pagar berkunci dan kunci emas.
    if (this.gate){
      const [a, b] = [this.gate.a, this.gate.b];
      const gx = (this.cx(a[0]) + this.cx(b[0])) / 2, gy = (this.cy(a[1]) + this.cy(b[1])) / 2;
      const horiz = a[1] !== b[1]; // pagar melintang di lorong tegak
      const gc = this.add.container(gx, gy).setAngle(horiz ? 0 : 90);
      const fg = this.add.graphics();
      fg.fillStyle(0xFFB347, 1); fg.lineStyle(U * 0.4, COLOR.garis, 1);
      for (let i = -2; i <= 2; i++){ fg.fillRoundedRect(i * cs * 0.17 - cs * 0.05, -cs * 0.17, cs * 0.1, cs * 0.34, cs * 0.03); fg.strokeRoundedRect(i * cs * 0.17 - cs * 0.05, -cs * 0.17, cs * 0.1, cs * 0.34, cs * 0.03); }
      fg.fillRect(-cs * 0.45, -cs * 0.07, cs * 0.9, cs * 0.06); fg.strokeRect(-cs * 0.45, -cs * 0.07, cs * 0.9, cs * 0.06);
      const lock = this.add.container(0, cs * 0.02).setAngle(horiz ? 0 : -90);
      const lg = this.add.graphics();
      lg.lineStyle(cs * 0.04, COLOR.garis, 1); lg.strokeCircle(0, -cs * 0.08, cs * 0.07);
      lg.fillStyle(0xFFD23F, 1); lg.fillRoundedRect(-cs * 0.11, -cs * 0.06, cs * 0.22, cs * 0.17, cs * 0.03); lg.lineStyle(U * 0.35, COLOR.garis, 1); lg.strokeRoundedRect(-cs * 0.11, -cs * 0.06, cs * 0.22, cs * 0.17, cs * 0.03);
      lg.fillStyle(COLOR.garis, 1); lg.fillCircle(0, cs * 0.02, cs * 0.025);
      lock.add(lg); gc.add([fg, lock]);
      this.layer.add(gc); this.gateObj = gc; this.lock = lock;
      const [qc, qr] = R.keyCell;
      this.keyObj = this.drawKey(this.cx(qc), this.cy(qr), cs * 0.5);
      this.keyCell = R.keyCell;
      this.layer.add(this.keyObj);
      this.tweens.add({ targets: this.keyObj, angle: { from: -12, to: 12 }, y: this.keyObj.y - cs * 0.06, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    }

    // Jeruk.
    this.fruits = R.fruit.map(([c, r]) => {
      const f = fit(this.add.image(this.cx(c), this.cy(r), "fruit_jeruk"), cs * 0.5);
      this.tweens.add({ targets: f, scale: f.scale * 1.1, duration: 500 + Math.random() * 200, yoyo: true, repeat: -1 });
      this.layer.add(f); return { c, r, img: f, got: false };
    });
    this.totalFruit += R.fruit.length;

    // Bola nakal bolak-balik di lorong.
    this.balls = R.balls.map((lane, i) => {
      const img = fit(this.add.image(this.cx(lane[0][0]), this.cy(lane[0][1]), "ball"), cs * 0.58);
      this.layer.add(img);
      const o = { lane, i: 0, dir: 1, img, c: lane[0][0], r: lane[0][1] };
      o.ev = this.time.addEvent({ delay: this.P.ballMs + i * 90, loop: true, callback: () => this.rollBall(o) });
      return o;
    });

    // Mars di pintu masuk.
    const [sc, sr] = R.start;
    this.mc = sc; this.mr = sr; this.moving = false;
    this.mars = rig(this, heroType(this), this.cx(sc), this.cy(sr) + cs * 0.38, cs * 0.82, "happy").setDepth(10);
    this.mars.fidget = false;
    this.mars.setScale(0.01); this.tweens.add({ targets: this.mars, scale: this.mars.base, duration: 380, ease: "Back.easeOut" });
    this.carry = null;

    this.layer.setAlpha(0); this.tweens.add({ targets: this.layer, alpha: 1, duration: 350 });
    if (this.round === 0) this.talk(this.firstTime ? `Anak kucing tersesat! Seret jarimu, bawa ${heroShort(this)} ke kucingnya.` : pick(["Ayo cari jalan ke anak kucing!", "Kucingnya memanggil! Ayo ke sana!"]), { force: true });
    else this.talk(pick(["Labirin baru! Ayo!", "Ada kucing lagi yang tersesat!"]), { force: true });
    if (this.gate && this.round === 0) this.time.delayedCall(2600, () => this.talk("Ada pagar terkunci! Cari kunci emasnya dulu.", { force: true }));
    if (this.firstTime && this.round === 0) this.time.delayedCall(1500, () => this.hint());
    this.busy = false;
  }

  drawKey(x, y, s){
    const c = this.add.container(x, y);
    const g = this.add.graphics(), lw = Math.max(2, s * 0.08);
    g.fillStyle(0xFFD23F, 1); g.lineStyle(lw, COLOR.garis, 1);
    g.fillCircle(-s * 0.25, 0, s * 0.22); g.strokeCircle(-s * 0.25, 0, s * 0.22);
    g.fillStyle(0xFFF6C8, 1); g.fillCircle(-s * 0.25, 0, s * 0.08);
    g.fillStyle(0xFFD23F, 1); g.fillRect(-s * 0.05, -s * 0.06, s * 0.5, s * 0.12); g.strokeRect(-s * 0.05, -s * 0.06, s * 0.5, s * 0.12);
    g.fillRect(s * 0.3, 0, s * 0.08, s * 0.16); g.strokeRect(s * 0.3, 0, s * 0.08, s * 0.16);
    g.fillRect(s * 0.15, 0, s * 0.08, s * 0.12); g.strokeRect(s * 0.15, 0, s * 0.08, s * 0.12);
    c.add(g);
    const glint = this.add.star(-s * 0.35, -s * 0.15, 4, s * 0.03, s * 0.1, 0xffffff);
    this.tweens.add({ targets: glint, scale: { from: 0.2, to: 1.2 }, alpha: { from: 1, to: 0 }, duration: 600, repeat: -1, repeatDelay: 900 });
    c.add(glint);
    return c;
  }

  meowCall(){
    if (this.done || this.busy || !this.kitten) return;
    sfx.meow();
    const cs = this.cell, U = unit(this).U;
    const b = text(this, this.kitten.x + cs * 0.3, this.kitten.y - cs * 0.75, "Meong!", Math.max(U * 3.2, cs * 0.18), "#FF8A1F").setDepth(12).setScale(0.3);
    this.tweens.add({ targets: b, scale: 1, y: b.y - cs * 0.1, duration: 260, ease: "Back.easeOut" });
    this.tweens.add({ targets: b, alpha: 0, delay: 900, duration: 300, onComplete: () => b.destroy() });
    this.mars.lookAt(this.kitten.x);
  }

  // ---------- gerak ----------
  update(){
    if (this.pointer && this.pointer.isDown && !this.moving) this.stepToward();
    if (this.carry && this.mars){ this.carry.setPosition(this.mars.x + this.cell * 0.28, this.mars.y - this.cell * 0.85); }
  }

  stepToward(){
    if (!this.pointer || this.moving || this.busy || this.done || !this.mars) return;
    const p = this.pointer, cs = this.cell;
    const dx = p.x - this.cx(this.mc), dy = p.y - this.cy(this.mr);
    if (Math.abs(dx) < cs * 0.45 && Math.abs(dy) < cs * 0.45) return;
    const first = Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    const second = Math.abs(dx) >= Math.abs(dy) ? [0, Math.sign(dy)] : [Math.sign(dx), 0];
    const minor = Math.abs(dx) >= Math.abs(dy) ? Math.abs(dy) : Math.abs(dx);
    if (this.canGo(...first)) return this.move(...first);
    if (minor > cs * 0.45 && this.canGo(...second)) return this.move(...second);
    this.bonk(...first);
  }

  tryMove(dc, dr){ if (!this.m || !this.mars || this.moving || this.busy || this.done) return; if (this.canGo(dc, dr)) this.move(dc, dr); else this.bonk(dc, dr); }
  canGo(dc, dr){ return (dc || dr) && open(this.m, this.mc, this.mr, dc, dr, this.gate && !this.hasKey ? this.gate : null); }

  bonk(dc, dr){
    if (this.bonkAt && this.time.now - this.bonkAt < 450) return;
    this.bonkAt = this.time.now;
    const U = unit(this).U, cs = this.cell;
    // Menabrak pagar terkunci: gemboknya bergoyang.
    if (this.gate && this.gate.closed && !this.hasKey && open(this.m, this.mc, this.mr, dc, dr)){
      sfx.oops(); this.events.emit("miss"); this.tweens.add({ targets: this.lock, angle: { from: this.lock.angle - 15, to: this.lock.angle + 15 }, duration: 80, yoyo: true, repeat: 2 });
      this.mars.react("no");
      this.talk("Pagarnya terkunci! Cari kunci emas dulu.", { force: true });
      return;
    }
    sfx.thud();
    this.tweens.add({ targets: this.mars, x: this.mars.x + dc * cs * 0.12, y: this.mars.y + dr * cs * 0.12, duration: 70, yoyo: true });
    const leaf = this.add.circle(this.mars.x + dc * cs * 0.45, this.mars.y - cs * 0.4 + dr * cs * 0.45, U * 0.8, 0x7ED36B).setDepth(11);
    this.tweens.add({ targets: leaf, y: leaf.y + cs * 0.3, x: leaf.x + U * 2, alpha: 0, duration: 600, onComplete: () => leaf.destroy() });
  }

  move(dc, dr){
    const cs = this.cell;
    this.moving = true;
    const fc = this.mc, fr = this.mr;
    this.prevCell = [fc, fr];
    this.mc += dc; this.mr += dr;
    if (this.hand){ this.hand.destroy(); this.hand = null; this.pathDots && this.pathDots.destroy(); this.pathDots = null; }
    this.idle.poke();
    if (dc) this.mars.extra.lean = dc * 6;
    // Super L berlari dengan kakinya sendiri di setiap langkah.
    if (this.mars.parts.armL){ this.mars.runDir = dc * 0.6; this.mars.runRate = 3.6; this.mars.poseFor("run", this.P.step + 90); }
    retro("langkah", { rate: 0.94 + Math.random() * 0.12, fallback: () => sfx.tap() });
    this.trailPts.push([this.cx(fc), this.cy(fr) + cs * 0.3]);
    this.drawTrail();
    this.tweens.add({ targets: this.mars, x: this.cx(this.mc), y: this.cy(this.mr) + cs * 0.38, duration: this.P.step, ease: "Sine.easeInOut",
      onUpdate: tw => { const k = tw.progress; this.mars.homeY = this.mars.y; this.mars.extra.head = Math.sin(k * Math.PI) * 4; },
      onComplete: () => { this.moving = false; this.mars.extra.lean = 0; this.arrive(); } });
    // Langkah kecil: memantul.
    const s = this.mars.base;
    this.tweens.add({ targets: this.mars, scaleY: s * 1.08, scaleX: s * 0.94, duration: this.P.step / 2, yoyo: true, onComplete: () => this.mars.setScale(s) });
  }

  drawTrail(){
    const g = this.trail, cs = this.cell; g.clear();
    const pts = this.trailPts.slice(-14);
    pts.forEach(([x, y], i) => { g.fillStyle(0xC98A4B, 0.15 + i / pts.length * 0.35); g.fillEllipse(x + (i % 2 ? cs * 0.06 : -cs * 0.06), y, cs * 0.1, cs * 0.06); });
  }

  arrive(){
    const U = unit(this).U, cs = this.cell;
    // Jeruk.
    const f = this.fruits.find(o => !o.got && o.c === this.mc && o.r === this.mr);
    if (f){
      f.got = true; this.got++;
      retro("jeruk", { rate: 1 + Math.min(5, this.got) * 0.06, fallback: () => { sfx.yum(); sfx.count(this.got); } });
      burst(this, f.img.x, f.img.y, U, COLOR.oranye, 8);
      this.tweens.killTweensOf(f.img);
      this.tweens.add({ targets: f.img, y: f.img.y - cs * 0.6, scale: 0, duration: 380, ease: "Back.easeIn", onComplete: () => f.img.destroy() });
      this.mars.setFace("happy");
      if (this.fruits.every(o => o.got) && this.fruits.length > 1) this.talk("Semua jeruk terkumpul!", { force: true });
    }
    // Kunci.
    if (this.keyObj && !this.hasKey && this.keyCell[0] === this.mc && this.keyCell[1] === this.mr){
      this.hasKey = true;
      retro("kunci", { fallback: () => sfx.ding() }); ring(this, this.keyObj.x, this.keyObj.y, U, COLOR.kuning, 5);
      this.tweens.killTweensOf(this.keyObj);
      this.layer.remove(this.keyObj); this.keyObj.setDepth(12).setScale(0.75).setAngle(0);
      this.carry = this.keyObj;
      this.mars.react("happy");
      this.talk("Dapat kuncinya! Sekarang buka pagarnya!", { force: true });
    }
    // Lewat pagar sambil membawa kunci: pagar terbuka.
    if (this.gate && this.gate.closed && this.hasKey && this.prevCell){
      const g = this.gate, p = this.prevCell, here = [this.mc, this.mr];
      const same = (a, b) => a[0] === b[0] && a[1] === b[1];
      if ((same(g.a, p) && same(g.b, here)) || (same(g.b, p) && same(g.a, here))) this.openGate();
    }
    this.checkBall();
    if (this.mc === this.goalCell[0] && this.mr === this.goalCell[1]) this.rescue();
    else if (this.pointer && this.pointer.isDown) this.stepToward();
  }

  openGate(){
    const U = unit(this).U;
    this.gate.closed = false;
    retro("benar", { fallback: () => { sfx.snap(); this.time.delayedCall(120, () => sfx.ding()); } });
    if (this.carry){ const k = this.carry; this.carry = null; this.tweens.add({ targets: k, x: this.gateObj.x, y: this.gateObj.y, scale: 0, duration: 300, onComplete: () => k.destroy() }); }
    this.tweens.add({ targets: this.lock, y: this.lock.y + this.cell * 0.5, alpha: 0, angle: "+=60", duration: 450, ease: "Quad.easeIn" });
    this.tweens.add({ targets: this.gateObj, scaleX: 0.05, alpha: 0.2, duration: 420, delay: 150, ease: "Back.easeIn" });
    burst(this, this.gateObj.x, this.gateObj.y, U, COLOR.kuning, 10);
  }

  rollBall(o){
    if (this.done || this.busy) return;
    if (o.i + o.dir < 0 || o.i + o.dir >= o.lane.length) o.dir *= -1;
    o.i += o.dir;
    const [c, r] = o.lane[o.i];
    o.c = c; o.r = r;
    this.tweens.add({ targets: o.img, x: this.cx(c), y: this.cy(r), angle: o.img.angle + 120 * o.dir, duration: this.P.ballMs * 0.75, ease: "Sine.easeInOut", onComplete: () => this.checkBall() });
  }

  checkBall(){
    if (this.done || this.busy || this.hurtUntil > this.time.now || !this.balls) return;
    const b = this.balls.find(o => o.c === this.mc && o.r === this.mr);
    if (!b) return;
    const U = unit(this).U, cs = this.cell;
    this.hits++; this.hurtUntil = this.time.now + 1200;
    retro("tabrak", { fallback: () => sfx.boing() }); this.cameras.main.shake(120, 0.004); this.events.emit("miss");
    this.mars.react("wow");
    for (let i = 0; i < 4; i++){
      const s = this.add.star(this.mars.x, this.mars.y - cs * 0.8, 5, U * 0.6, U * 1.4, COLOR.kuning).setStrokeStyle(U * 0.25, COLOR.garis).setDepth(30);
      this.tweens.add({ targets: s, x: s.x + Math.cos(i * 1.6) * U * 6, y: s.y + Math.sin(i * 1.6) * U * 4, angle: 180, alpha: 0, duration: 700, onComplete: () => s.destroy() });
    }
    // Mars terdorong mundur ke sel sebelumnya.
    const back = this.prevCell && !(this.prevCell[0] === this.mc && this.prevCell[1] === this.mr) ? this.prevCell : null;
    if (back){
      this.tweens.killTweensOf(this.mars);
      this.moving = true;
      this.mc = back[0]; this.mr = back[1];
      this.tweens.add({ targets: this.mars, x: this.cx(this.mc), y: this.cy(this.mr) + cs * 0.38, duration: 260, ease: "Back.easeOut", onComplete: () => { this.moving = false; this.mars.setScale(this.mars.base); } });
    }
    if (this.hits === 1) this.talk("Ups, bolanya lewat! Tunggu bolanya pergi, lalu jalan.", { force: true });
  }

  rescue(){
    const U = unit(this).U, cs = this.cell;
    this.busy = true; this.pointer = null;
    this.meowEv.remove();
    this.round++;
    sfx.meow(); this.time.delayedCall(250, () => retro("bintang", { fallback: () => sfx.cheer() }));
    this.tweens.killTweensOf(this.kitten);
    this.kitten.setTexture(this.kitten.happyKey);
    this.tweens.add({ targets: this.kitten, y: this.kitten.y - cs * 0.45, duration: 260, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    for (let i = 0; i < 6; i++){
      const h = text(this, this.kitten.x + (Math.random() - 0.5) * cs, this.kitten.y - cs * 0.6, "♥", U * (3 + Math.random() * 2), "#FF5A8A").setDepth(20);
      this.tweens.add({ targets: h, y: h.y - cs * (0.6 + Math.random() * 0.6), alpha: 0, duration: 900, delay: i * 80, onComplete: () => h.destroy() });
    }
    this.mars.react("happy"); this.kid.react("happy");
    this.dots.fill(this.round - 1, this.kitten.happyKey);
    if (this.round >= this.P.rounds) return this.finish();
    speak(pick(["Ketemu! Kucingnya senang!", "Hore! Kucingnya selamat!", `Meong! Terima kasih, ${heroName(this)}!`]));
    this.time.delayedCall(1700, () => {
      for (const o of this.balls) o.ev.remove();
      this.tweens.add({ targets: [this.layer, this.mars], alpha: 0, duration: 300, onComplete: () => { this.layer.destroy(); this.mars.destroy(); if (this.carry) this.carry.destroy(); this.build(); } });
    });
  }

  hint(){
    if (this.done || this.busy || !this.m) return;
    const U = unit(this).U;
    this.hints++;
    const target = !this.hasKey && this.keyCell ? this.keyCell : this.goalCell;
    const b = bfs(this.m, [this.mc, this.mr], this.gate && !this.hasKey ? this.gate : null);
    const path = b.path(target).slice(1, 5);
    if (!path.length) return;
    if (this.pathDots) this.pathDots.destroy();
    const g = this.pathDots = this.add.container(0, 0).setDepth(9);
    path.forEach(([c, r], i) => {
      const d = this.add.circle(this.cx(c), this.cy(r), this.cell * 0.1, 0xFFD23F).setStrokeStyle(U * 0.3, COLOR.garis).setAlpha(0);
      g.add(d); this.tweens.add({ targets: d, alpha: 1, scale: { from: 0.3, to: 1 }, delay: i * 160, duration: 220, yoyo: true, hold: 1600, ease: "Back.easeOut" });
    });
    this.time.delayedCall(2600, () => { if (this.pathDots === g){ g.destroy(); this.pathDots = null; } });
    const [nc, nr] = path[0];
    if (this.hand) this.hand.destroy();
    this.hand = hintHand(this, U); this.hand.setPosition(this.cx(nc), this.cy(nr) + U * 3);
    this.talk(target === this.keyCell ? "Ambil kunci emasnya dulu!" : "Seret ke sini! Kucingnya menunggu.", { force: true });
  }

  finish(){
    if (this.done) return; this.done = true;
    const U = unit(this).U;
    this.idle.stop();
    for (const o of this.balls) o.ev.remove();
    confetti(this, U, 50);
    const missed = this.totalFruit - this.got;
    const stars = missed === 0 && this.hits <= 1 ? 3 : missed <= Math.ceil(this.totalFruit / 2) && this.hits <= 3 ? 2 : 1;
    const result = stars === 3 ? "win" : stars === 2 ? "ok" : this.hits >= 5 ? "fail" : "ok";
    speak(missed === 0 ? "Hebat! Semua kucing pulang, semua jeruk terkumpul!" : "Hore! Semua kucing pulang! Lain kali ambil semua jeruknya, ya.");
    endRound(this, "labirin", stars, result, { count: this.P.rounds, fruit: this.got }, 2000);
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "labirin" }); }

  ujiStatus(){ return `labirin t${this.tier} L${this.level} ${this.cols}x${this.rows} ronde=${this.round}/${this.P.rounds} jeruk=${this.got}/${this.totalFruit} kunci=${this.gate ? (this.hasKey ? "ya" : "belum") : "-"} bola=${this.balls ? this.balls.length : 0} tabrak=${this.hits} sel=${this.mc},${this.mr}`; }
  // Bot uji: ambil jeruk terdekat, lalu kunci, lalu kucing; tunggu kalau bola ada di sel berikutnya.
  ujiBot(){
    if (this.botOn) return; this.botOn = true;
    this.time.addEvent({ delay: 120, loop: true, callback: () => {
      if (this.done || this.busy || this.moving || !this.m) return;
      const gate = this.gate && !this.hasKey ? this.gate : null;
      const b = bfs(this.m, [this.mc, this.mr], gate);
      const targets = this.fruits.filter(f => !f.got && b.dist[f.r][f.c] > 0).map(f => [f.c, f.r]);
      if (!this.hasKey && this.keyCell) targets.push(this.keyCell);
      targets.sort((p, q) => b.dist[p[1]][p[0]] - b.dist[q[1]][q[0]]);
      const t = targets[0] || this.goalCell;
      const next = b.path(t)[1];
      if (!next) return;
      if (this.balls.some(o => (o.c === next[0] && o.r === next[1]) || o.lane[Math.max(0, Math.min(o.lane.length - 1, o.i + o.dir))].join() === next.join())) return;
      this.tryMove(next[0] - this.mc, next[1] - this.mr);
    } });
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, makeMaze: { get: () => makeMaze, enumerable: true }, open: { get: () => open, enumerable: true }, bfs: { get: () => bfs, enumerable: true }, makeRound: { get: () => makeRound, enumerable: true }, Labirin: { get: () => Labirin, enumerable: true } });
},
"src/missions/musik.js": function(__exp, __req){
// Misi Musik Super L: panggung dengan xilofon pelangi, drum, dan kucing penyanyi. Tidak ada jawaban salah yang menghukum.
// Tingkat 1: main bebas (setiap ketukan adalah musik). Tingkat 2-3: Super L memainkan nada, anak menirukan (ingatan dan urutan).
// Tingkat 4-5: lagu anak lama (bebas hak cipta) dimainkan bersama, bilah berikutnya menyala.
// Di akhir ronde lagu anak diputar ulang, sementara Mars dan Super L berjoget: "rekam lalu putar" tanpa mikrofon,
// jadi tidak ada izin yang diminta dan tidak ada suara yang direkam.
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick, playNote, musicLift } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, heroShort } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { bunting } = __req("src/core/party.js");

const TIERS = [
  { mode: "bebas", taps: 16 },
  { mode: "ikuti", len: 2, top: 5, rounds: 4 },
  { mode: "ikuti", len: 3, top: 8, rounds: 4 },
  { mode: "lagu", songs: ["bintang", "domba"], hand: true },
  { mode: "lagu", songs: ["gembira", "bangun"], hand: false }
];
const STEP = P => P.mode === "bebas" ? { ...P, taps: P.taps + 4 } : P.mode === "ikuti" ? { ...P, len: P.len + 1 } : { ...P, songs: [P.songs[1], P.songs[0]] };

// Delapan bilah: C D E F G A B C (nomor MIDI), warna pelangi, nama nada untuk anak yang lebih besar.
const NOTES = [60, 62, 64, 65, 67, 69, 71, 72];
const BAR_COL = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED957, 0x38C1C9, 0x3D8BFF, 0xA879F0, 0xFF8FB1];
const DO = ["do", "re", "mi", "fa", "sol", "la", "si", "do"];
// Lagu anak lama yang bebas hak cipta, dibagi empat bagian (satu bagian = satu lingkaran di atas).
const SONGS = {
  bintang: { name: "Lagu Bintang Berkelip", parts: [[0, 0, 4, 4, 5, 5, 4], [3, 3, 2, 2, 1, 1, 0], [4, 4, 3, 3, 2, 2, 1], [3, 3, 2, 2, 1, 1, 0]] },
  domba:   { name: "Lagu Domba Kecil", parts: [[2, 1, 0, 1, 2, 2, 2], [1, 1, 1, 2, 4, 4], [2, 1, 0, 1, 2, 2, 2, 2], [1, 1, 2, 1, 0]] },
  gembira: { name: "Lagu Gembira", parts: [[2, 2, 3, 4, 4, 3, 2, 1], [0, 0, 1, 2, 2, 1, 1], [2, 2, 3, 4, 4, 3, 2, 1], [0, 0, 1, 2, 1, 0, 0]] },
  bangun:  { name: "Lagu Bangun Pagi", parts: [[0, 1, 2, 0, 0, 1, 2, 0], [2, 3, 4, 2, 3, 4], [4, 5, 4, 3, 2, 0], [0, 4, 0, 0, 4, 0]] }
};

class Musik extends Phaser.Scene {
  constructor(){ super("musik"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "musik", TIERS, STEP);
    this.done = false; this.hand = null; this.taps = 0; this.mistakes = 0; this.misses = 0;
    this.rec = []; this.t0 = this.time.now; this.busy = false; this.turn = false; this.replaying = false; this.notesAlive = 0; this.song = null; this.skipReplay = null; this.finishing = false;
    this.talk = talker(this, 4000);
    this.noTrail = true;
    wipeIn(this);

    // Panggung: dinding ungu lembut, tirai merah yang bergoyang, lantai kayu, dan lampu sorot yang berayun.
    sky(this, 0xB9A6FF, 0xFFD9F2);
    const floorY = H * (landscape ? 0.58 : 0.6);
    const g = this.add.graphics();
    g.fillStyle(0xC98A4B, 1); g.fillRect(0, floorY, W, H - floorY);
    g.fillStyle(0xB57A3E, 1);
    for (let y = floorY + U * 6; y < H; y += U * 7) g.fillRect(0, y, W, U * 0.6);
    g.fillStyle(0xE3A863, 1); g.fillRect(0, floorY, W, U * 2);
    const spots = [];
    [0.3, 0.7].forEach((fx, i) => {
      const sp = this.add.graphics({ x: W * fx, y: -U * 2 }).setAlpha(0.22);
      sp.fillStyle(0xFFFFFF, 1); sp.fillTriangle(0, 0, -W * 0.13, floorY + U * 8, W * 0.13, floorY + U * 8);
      if (!window.__lite) this.tweens.add({ targets: sp, angle: { from: i ? 10 : -10, to: i ? -10 : 10 }, duration: 2600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
      spots.push(sp);
    });
    this.spots = spots;
    [-1, 1].forEach(side => {
      const c = this.add.graphics({ x: side < 0 ? 0 : W, y: 0 }).setDepth(40);
      const cw = W * 0.09;
      c.fillStyle(0xD6334A, 1); c.lineStyle(U * 0.5, COLOR.garis, 1);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(side * cw * 1.3, 0); c.lineTo(side * cw * 0.6, H * 0.45); c.lineTo(side * cw * 0.9, H * 0.85); c.lineTo(0, H * 0.85); c.closePath(); c.fillPath(); c.strokePath();
      c.fillStyle(0xFFD23F, 1); c.fillCircle(side * cw * 0.62, H * 0.45, U * 1.6); c.strokeCircle(side * cw * 0.62, H * 0.45, U * 1.6);
      if (!window.__lite) this.tweens.add({ targets: c, scaleX: { from: 1, to: 1.06 }, duration: 1800 + (side > 0 ? 300 : 0), yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });
    bunting(this, W * 0.12, W * 0.88, U * 18, { sag: U * 5, depth: 39, gap: U * 7 });

    // Jagoan pilihan anak di kiri, temannya di kanan, keduanya berjoget mengikuti setiap nada.
    const hh = H * (landscape ? 0.3 : 0.2);
    const heroT = heroType(this), other = heroT === "kid" ? "mars" : "kid";
    this.hero = rig(this, heroT, W * (landscape ? 0.27 : 0.3), floorY + U * 2, hh, "happy").setDepth(10);
    this.pal = rig(this, other, W * (landscape ? 0.73 : 0.7), floorY + U * 2, hh * (other === "kid" ? 0.78 : 1), "happy").setDepth(10);
    this.hh = hh;

    // Drum besar di samping jagoan, kucing penyanyi di samping temannya: disentuh, ikut bermain musik.
    const dr = hh * 0.42;
    // Di layar tegak drum dinaikkan sedikit supaya kotak sentuhnya tidak menimpa bilah do di baris atas.
    this.drum = this.add.container(W * 0.12, floorY - dr * (landscape ? 0.1 : 0.7)).setDepth(12);
    const dg = this.add.graphics();
    dg.fillStyle(0x2F7BEA, 1); dg.lineStyle(U * 0.6, COLOR.garis, 1);
    dg.fillRoundedRect(-dr, -dr * 0.2, dr * 2, dr * 1.1, dr * 0.2); dg.strokeRoundedRect(-dr, -dr * 0.2, dr * 2, dr * 1.1, dr * 0.2);
    dg.lineStyle(U * 0.45, 0xFFD23F, 1); for (let k = -3; k < 3; k++) dg.lineBetween(-dr + (k + 3.5) * dr / 3, -dr * 0.15, -dr + (k + 3) * dr / 3, dr * 0.85);
    dg.fillStyle(0xFFF4E0, 1); dg.lineStyle(U * 0.6, COLOR.garis, 1); dg.fillEllipse(0, -dr * 0.2, dr * 2, dr * 0.6); dg.strokeEllipse(0, -dr * 0.2, dr * 2, dr * 0.6);
    this.drum.add(dg);
    this.drum.setSize(dr * 2.4, dr * 2.2).setInteractive({ useHandCursor: true });
    this.drum.on("pointerdown", () => this.hitDrum());
    this.cat = fit(this.add.image(W * 0.88, floorY + U * 2, "catOrange"), hh * 0.55).setOrigin(0.5, 1).setDepth(12).setInteractive({ useHandCursor: true });
    this.cat.on("pointerdown", () => this.catSing());
    this.lastNote = 64;

    // Xilofon pelangi: delapan bilah besar, makin ke kanan makin pendek dan makin tinggi nadanya.
    // Layar mendatar: satu baris. Layar tegak: dua baris berisi empat bilah, supaya tiap bilah tetap selebar ~2 cm jari anak.
    const n = NOTES.length, rows = landscape ? 1 : 2, per = n / rows, span = W * (landscape ? 0.8 : 0.96);
    const bw = span / (per + (per - 1) * 0.16), gap = bw * 0.16;
    const bh0 = landscape ? Math.min(H * 0.34, bw * 3.4) : Math.min(H * 0.15, bw * 1.75);
    const x0 = W / 2 - span / 2 + bw / 2, yLast = H - bh0 * 0.62 - U * 3, rowGap = bh0 * 1.14;
    const rowY = r => yLast - (rows - 1 - r) * rowGap;
    const rail = this.add.graphics().setDepth(15);
    rail.fillStyle(0x8A5A2B, 1); rail.lineStyle(U * 0.5, COLOR.garis, 1);
    for (let r = 0; r < rows; r++) [-0.28, 0.28].forEach(k => { const y = rowY(r) + k * bh0 - U * 1.2; rail.fillRoundedRect(W / 2 - span / 2 - U * 3, y, span + U * 6, U * 2.4, U); rail.strokeRoundedRect(W / 2 - span / 2 - U * 3, y, span + U * 6, U * 2.4, U); });
    this.bars = NOTES.map((midi, i) => {
      const bh = bh0 * (1 - i * (rows > 1 ? 0.03 : 0.045)), r = Math.floor(i / per), k = i % per;
      const c = this.add.container(x0 + k * (bw + gap), rowY(r)).setDepth(16);
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.18); bg.fillRoundedRect(-bw / 2 + U * 0.6, -bh / 2 + U, bw, bh, bw * 0.28);
      bg.fillStyle(BAR_COL[i], 1); bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      bg.lineStyle(U * 0.6, COLOR.garis, 1); bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      bg.fillStyle(0xffffff, 0.35); bg.fillRoundedRect(-bw * 0.3, -bh * 0.44, bw * 0.18, bh * 0.6, bw * 0.09);
      bg.fillStyle(0xE8EBF2, 1); bg.fillCircle(0, -bh * 0.28, bw * 0.08); bg.fillCircle(0, bh * 0.28, bw * 0.08);
      const glow = this.add.graphics().setAlpha(0);
      glow.fillStyle(0xffffff, 1); glow.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, bw * 0.28);
      const halo = this.add.graphics().setAlpha(0);
      halo.lineStyle(U * 1.2, 0xFFF4A0, 1); halo.strokeRoundedRect(-bw / 2 - U * 1.2, -bh / 2 - U * 1.2, bw + U * 2.4, bh + U * 2.4, bw * 0.34);
      const lab = text(this, 0, bh * 0.02, DO[i], Math.min(bw * 0.3, U * 4.4), "#ffffff").setAlpha(this.tier >= 3 ? 1 : 0);
      c.add([halo, bg, glow, lab]);
      c.setSize(bw + gap, Math.min(bh + U * 4, rows > 1 ? rowGap : 1e9)).setInteractive({ useHandCursor: true });
      c.noSquish = true;
      c.on("pointerdown", () => this.tapBar(i, true));
      Object.assign(c, { i, bw, bh, glow, halo, midi });
      return c;
    });

    // Kotak sentuh drum tidak boleh menimpa bilah teratas (di layar apa pun): drum dinaikkan bila perlu.
    // Kotak sentuh bilah 2U lebih tinggi dari gambarnya, jadi drum dijaga di atas kotak sentuh itu (bukan gambarnya).
    const barTop = Math.min(...this.bars.map(b => b.y - b.bh / 2)) - U * 2;
    if (this.drum.y + dr * 1.1 > barTop) this.drum.y = barTop - dr * 1.1;
    const parts = this.P.mode === "bebas" ? 4 : this.P.mode === "ikuti" ? this.P.rounds : 4;
    this.dots = progressDots(this, parts, "iconStar");
    this.parts = parts; this.got = 0;
    homeButton(this, () => this.leave());

    // Setiap beberapa detik, si kucing bersenandung pelan dan bilah memantul kecil, supaya panggung selalu "hidup".
    this.time.addEvent({ delay: 2400, loop: true, callback: () => {
      if (this.done || this.busy) return;
      const b = this.bars[(Math.random() * 8) | 0];
      this.tweens.add({ targets: b, y: b.y - U * 1.2, duration: 160, yoyo: true, ease: "Quad.easeOut" });
    }});

    this.idle = idleHint(this, () => this.hint(), 6000);
    this.time.delayedCall(400, () => this.begin());
    // Layar diputar saat lagu akhir diputar ulang: kemenangan tidak hilang, langsung ke perayaan.
    onResize(this, () => { if (this.finishing && !this.done){ this.finish(); if (this.skipReplay) this.skipReplay(); return; } if (this.done){ if (this.replaying && this.skipReplay) this.skipReplay(); return; } this.scene.restart(); });
  }

  begin(){
    const m = this.P.mode;
    if (m === "bebas"){ speak(`Ketuk bilah warna-warni! Ayo bikin lagu bersama ${heroShort(this)}!`); this.turn = true; this.time.delayedCall(1200, () => this.hint()); }
    else if (m === "ikuti"){ speak(`Dengarkan ${heroShort(this)}, lalu tirukan!`); this.time.delayedCall(1800, () => this.newSeq()); }
    else {
      this.song = SONGS[this.P.songs[0]]; this.part = 0; this.k = 0;
      speak(`Kita main ${this.song.name}! Ketuk bilah yang menyala!`);
      this.time.delayedCall(1600, () => { this.turn = true; this.showNext(); });
    }
  }

  // Satu ketukan bilah: nadanya berbunyi, bilah gepeng lalu memantul, not musik melayang, tokoh berjoget.
  tapBar(i, byKid){
    if (this.done && !this.replaying) return;
    const b = this.bars[i], U = unit(this).U;
    playNote(b.midi, "xylo");
    this.lastNote = b.midi;
    this.tweens.killTweensOf(b, ["scaleX", "scaleY"]);
    b.setScale(1);
    this.tweens.chain({ targets: b, tweens: [
      { scaleY: 0.86, scaleX: 1.06, duration: 60, ease: "Quad.easeOut" },
      { scaleY: 1, scaleX: 1, duration: 260, ease: "Back.easeOut" }
    ]});
    b.glow.setAlpha(0.7); this.tweens.add({ targets: b.glow, alpha: 0, duration: 260 });
    this.floatNote(b.x, b.y - b.bh * 0.55, BAR_COL[i]);
    this.dance(i);
    if (!byKid) return;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.rec.length < 64) this.rec.push({ t: this.time.now - this.t0, i });
    const m = this.P.mode;
    if (m === "bebas") this.freeTap();
    else if (m === "ikuti") this.copyTap(i);
    else this.songTap(i);
  }

  floatNote(x, y, col){
    const { U } = unit(this);
    if ((this.notesAlive || 0) > 10) return;
    this.notesAlive = (this.notesAlive || 0) + 1;
    const c = this.add.container(x, y).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(col, 1); g.lineStyle(U * 0.45, COLOR.garis, 1);
    g.fillEllipse(0, 0, U * 4.2, U * 3.2); g.strokeEllipse(0, 0, U * 4.2, U * 3.2);
    g.fillRect(U * 1.5, -U * 7, U * 0.9, U * 7); g.strokeRect(U * 1.5, -U * 7, U * 0.9, U * 7);
    g.fillTriangle(U * 2.4, -U * 7, U * 4.6, -U * 5, U * 2.4, -U * 4.4);
    c.add(g); c.setScale(0.4).setAngle(-15 + Math.random() * 30);
    this.tweens.add({ targets: c, scale: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: c, y: y - U * (22 + Math.random() * 10), x: x + (Math.random() - 0.5) * U * 14, alpha: 0, duration: 1300, ease: "Sine.easeOut",
      onComplete: () => { c.destroy(); this.notesAlive--; } });
  }

  // Setiap nada membuat tokoh bergerak: nada rendah = lompat, nada tinggi = joget ke samping, lampu sorot ikut berayun.
  dance(i){
    const who = i % 2 ? this.pal : this.hero, hh = this.hh;
    if (i < 3 && !who.jumping) who.jump(hh * 0.12, { quiet: true, face: "happy", up: 160, down: 140 });
    else { who.discoSide = i % 3 === 0 ? -1 : 1; who.poseFor("disco", 420); }
    if (i === 7 || i === 0) this.tweens.add({ targets: this.cat, angle: { from: -8, to: 8 }, duration: 120, yoyo: true, onComplete: () => this.cat.setAngle(0) });
  }

  hitDrum(){
    if (this.done) return;
    const U = unit(this).U;
    playNote(0, "drum");
    this.tweens.add({ targets: this.drum, scaleY: 0.85, scaleX: 1.1, duration: 70, yoyo: true, ease: "Quad.easeOut" });
    ring(this, this.drum.x, this.drum.y - U * 3, U, 0xffffff, 3);
    this.hero.jump(this.hh * 0.08, { quiet: true, up: 120, down: 110 });
    if (!window.__lite) this.cameras.main.shake(60, 0.002);
    this.idle.poke();
    if (this.P.mode === "bebas" && this.rec.length < 64) this.rec.push({ t: this.time.now - this.t0, i: -1 });
    if (this.P.mode === "bebas") this.freeTap();
  }

  catSing(){
    if (this.done) return;
    playNote(this.lastNote + 12, "sing");
    this.cat.setTexture("catOrangeHappy");
    this.tweens.add({ targets: this.cat, scaleY: this.cat.scaleY * 1.12, duration: 160, yoyo: true, onComplete: () => this.cat.setTexture("catOrange") });
    this.floatNote(this.cat.x, this.cat.y - this.cat.displayHeight, 0xFF8FB1);
    this.idle.poke();
    if (this.P.mode === "bebas") this.freeTap();
  }

  // ---------- main bebas ----------
  freeTap(){
    this.taps++;
    const per = Math.ceil(this.P.taps / this.parts);
    if (this.taps % per === 0 && this.got < this.parts){
      this.dots.fill(this.got++);
      this.talk(pick(["Lagumu bagus sekali!", "Wah, nadanya indah!", "Ayo terus, kamu pemusik hebat!", "Super L ikut berjoget!"]));
      if (this.got >= this.parts){ this.finishing = true; this.time.delayedCall(400, () => this.finish()); }
    }
  }

  // ---------- dengar lalu tirukan ----------
  newSeq(){
    if (this.done) return;
    const top = this.P.top, len = this.P.len, seq = [];
    while (seq.length < len){ const v = (Math.random() * top) | 0; if (seq.length && v === seq[seq.length - 1] && Math.random() < 0.6) continue; seq.push(v); }
    this.seq = seq; this.at = 0;
    this.playSeq();
  }
  playSeq(){
    this.busy = true; this.turn = false;
    this.hero.setFace("happy");
    this.seq.forEach((v, k) => this.time.delayedCall(k * 620, () => {
      if (this.done) return;
      this.tapBar(v, false);
      const b = this.bars[v];
      b.halo.setAlpha(1); this.tweens.add({ targets: b.halo, alpha: 0, duration: 520 });
    }));
    this.time.delayedCall(this.seq.length * 620 + 250, () => {
      if (this.done) return;
      this.busy = false; this.turn = true; this.at = 0;
      this.talk("Giliranmu!", { force: true });
    });
  }
  copyTap(i){
    if (!this.turn || this.busy) return;
    if (i === this.seq[this.at]){
      this.at++;
      if (this.at >= this.seq.length){
        this.turn = false;
        sfx.good(this.got + 2);
        this.dots.fill(this.got++);
        this.pal.react("happy");
        speak(pick([`Pas sekali! ${this.seq.length > 2 ? "Kamu ingat semua nadanya!" : "Sama persis!"}`, "Hebat, sama dengan lagunya!", "Telingamu tajam!"]));
        if (this.got >= this.parts){ this.finishing = true; return this.time.delayedCall(500, () => this.finish()); }
        this.time.delayedCall(1500, () => this.newSeq());
      }
    } else {
      // Salah: tidak ada hukuman. Bunyi lembut, lalu nadanya diulang supaya anak bisa mendengar lagi.
      this.mistakes++; this.turn = false;
      sfx.oops();
      this.talk("Hmm, dengarkan lagi ya.", { force: true });
      this.time.delayedCall(900, () => this.playSeq());
    }
  }

  // ---------- main lagu bersama ----------
  showNext(){
    this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
    const want = this.song.parts[this.part][this.k], b = this.bars[want];
    this.tweens.add({ targets: b.halo, alpha: { from: 1, to: 0.25 }, duration: 380, yoyo: true, repeat: -1 });
    this.want = want; this.missRun = 0;
  }
  songTap(i){
    if (!this.turn) return;
    if (i !== this.want){
      // Nada lain tetap berbunyi (ini musik), tapi lagunya menunggu bilah yang menyala.
      this.misses++; this.missRun++;
      if (this.missRun >= 2) this.hint();
      return;
    }
    this.k++;
    const part = this.song.parts[this.part];
    if (this.k >= part.length){
      this.turn = false;
      this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
      sfx.good(this.part + 2);
      this.dots.fill(this.got++);
      this.part++; this.k = 0;
      if (this.part >= this.song.parts.length){ this.finishing = true; return this.time.delayedCall(400, () => this.finish()); }
      this.talk(pick(["Satu bagian selesai! Lanjut!", "Merdu sekali!", "Ayo bagian berikutnya!"]), { force: true });
      this.time.delayedCall(1100, () => { this.turn = true; this.showNext(); });
    } else this.showNext();
  }

  hint(){
    if (this.done || this.busy) return;
    const U = unit(this).U, m = this.P.mode;
    let i = 3;
    if (m === "ikuti"){ if (!this.turn) return; i = this.seq[this.at]; this.talk("Ketuk bilah yang tadi berbunyi!", { force: true }); }
    else if (m === "lagu"){ if (!this.turn) return; i = this.want; if (this.P.hand === false && this.missRun < 2){ this.talk("Ketuk bilah yang menyala!", { force: true }); return; } this.talk("Ketuk bilah yang menyala!", { force: true }); }
    else { i = (Math.random() * 8) | 0; this.talk("Ketuk bilahnya, tung ting tung!", { force: true }); }
    if (this.hand) this.hand.destroy();
    const b = this.bars[i];
    this.hand = hintHand(this, U).setPosition(b.x + U * 2, b.y + U * 2).setDepth(60);
    this.time.delayedCall(3500, () => { if (this.hand){ this.hand.destroy(); this.hand = null; } });
  }

  // Akhir ronde: lagu anak diputar ulang (paling lama sekitar 6 detik) sambil semua berjoget, lalu perayaan.
  // Ketuk di mana saja untuk langsung ke perayaan.
  finish(){
    if (this.done) return;
    this.busy = true; this.turn = false;
    this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    this.bars.forEach(b => { this.tweens.killTweensOf(b.halo); b.halo.setAlpha(0); });
    musicLift(2);
    const MAX = 5000;
    const song = this.P.mode === "lagu" ? this.song.parts.flat().map((i, k) => ({ t: k * 380, i })).filter(n => n.t <= MAX) : this.replayList(MAX);
    speak(this.P.mode === "lagu" ? `${this.song.name}! Dengarkan lagumu!` : "Dengarkan lagumu!");
    const start = 600;
    this.done = true; this.replaying = true;
    const timers = song.map(n => this.time.delayedCall(start + n.t, () => { if (this.replaying) n.i < 0 ? this.replayDrum() : this.tapBar(n.i, false); }));
    let ended = false;
    const wrap = () => {
      if (ended) return; ended = true;
      this.replaying = false;
      timers.forEach(t => t.remove(false)); endT.remove(false);
      this.input.off("pointerdown", skip);
      this.hero.jump(this.hh * 0.2, { face: "happy" }); this.pal.jump(this.hh * 0.2, { face: "happy", quiet: true });
      burst(this, this.hero.x, this.hero.y - this.hh, unit(this).U, COLOR.kuning, 12);
      const m = this.P.mode;
      const stars = m === "ikuti" ? (this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1) : 3;
      endRound(this, "musik", stars, stars >= 2 ? "win" : "ok", { count: this.got, mode: m, song: this.song ? this.song.name : "" }, 400);
    };
    this.skipReplay = wrap;
    const skip = () => { if (this.replaying) wrap(); };
    const end = start + (song.length ? song[song.length - 1].t : 0) + 300;
    const endT = this.time.delayedCall(end, wrap);
    // Ketukan yang menutup ronde tidak ikut melewati: lewati baru aktif sedikit setelah putar ulang dimulai.
    this.time.delayedCall(400, () => { if (this.replaying) this.input.on("pointerdown", skip); });
    this.events.once("shutdown", () => this.input.off("pointerdown", skip));
  }
  // Pukulan drum anak (mode bebas) ikut diputar ulang.
  replayDrum(){
    playNote(0, "drum");
    this.tweens.add({ targets: this.drum, scaleY: 0.85, scaleX: 1.1, duration: 70, yoyo: true, ease: "Quad.easeOut" });
  }
  // Ketukan anak diputar ulang dengan irama aslinya, dipadatkan supaya paling lama sekitar 6 detik.
  replayList(max = 6000){
    const r = this.rec.slice(-16);
    if (!r.length) return [];
    const out = [];
    let t = 0;
    r.forEach((n, k) => { if (k) t += Math.min(600, Math.max(160, n.t - r[k - 1].t)); out.push({ t, i: n.i }); });
    const f = t > max ? max / t : 1;
    return out.map(n => ({ t: n.t * f, i: n.i }));
  }

  // Tombol Rumah saat lagu akhir diputar ulang: ronde sudah dimenangkan, jadi hasilnya selalu disimpan dan perayaan tampil.
  leave(){
    // Rumah ditekan di jeda pendek antara ronde selesai dan putar ulang: kemenangan tetap disimpan, langsung ke perayaan.
    if (this.finishing && !this.done){ this.finish(); if (this.skipReplay) return this.skipReplay(); }
    if (this.replaying && this.skipReplay) return this.skipReplay();
    if (this.done) return;
    this.done = true; goTo(this, "levels", { mission: "musik" });
  }

  ujiStatus(){ return `musik t${this.tier} L${this.level} ${this.P.mode} dapat=${this.got}/${this.parts} ketuk=${this.taps} salah=${this.mistakes} giliran=${this.turn}`; }
  ujiBot(){
    if (this.done || this.busy) return;
    const m = this.P.mode;
    if (m === "bebas") return this.tapBar((Math.random() * 8) | 0, true);
    if (!this.turn) return;
    if (m === "ikuti") return this.tapBar(Math.random() < 0.08 ? (this.seq[this.at] + 1) % 8 : this.seq[this.at], true);
    this.tapBar(Math.random() < 0.1 ? (this.want + 2) % 8 : this.want, true);
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Musik: { get: () => Musik, enumerable: true } });
},
"src/missions/makan.js": function(__exp, __req){
// Misi Kasih Makan Hewan: hewan-hewan lapar mengintip di balik pagar kebun. Anak memberi tiap hewan makanan kesukaannya.
// Dua cara main, keduanya selalu bisa: seret makanan ke hewan, atau ketuk makanan lalu ketuk hewannya (untuk anak yang
// belum bisa menyeret). Salah pilih tidak dihukum: hewannya menggeleng lucu, makanan memantul kembali ke keranjang.
// Tingkat 1-2: gelembung pikiran menunjukkan makanan yang diinginkan. Tingkat 3 dan 5: gelembungnya hilang setelah
// sebentar (anak mengingat siapa suka apa; ketuk hewan untuk mengintip). Tingkat 4-5: tiap hewan mau dua.
const { unit, sky, fit, text, COLOR, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, pick, musicLift, isSpeaking } = __req("src/core/audio.js");
const { data, setupLevel } = __req("src/core/progress.js");
const { heroType, heroShort } = __req("src/core/hero.js");
const { rig, wipeIn, goTo, ring, breathe, grass, drifting, bird } = __req("src/core/anim.js");
const { progressDots, homeButton, talker, endRound, idleHint } = __req("src/core/round.js");
const { loadArt3, dropArt3 } = __req("src/core/art3.js");

const TIERS = [
  { animals: 2, extra: 0, bubble: "show", need: 1, rounds: 3 },
  { animals: 3, extra: 0, bubble: "show", need: 1, rounds: 3 },
  { animals: 3, extra: 1, bubble: "peek", need: 1, rounds: 3 },
  { animals: 3, extra: 1, bubble: "show", need: 2, rounds: 3 },
  { animals: 4, extra: 1, bubble: "peek", need: 2, rounds: 3 }
];
// Level genap: satu makanan pengecoh lagi di keranjang (paling banyak dua).
const STEP = P => ({ ...P, extra: Math.min(2, P.extra + 1) });

// Hewan, makanan kesukaannya, suaranya, dan gerakan senangnya.
const ANIMALS = [
  { k: "kelinci", img: "h_kelinci", open: "h_kelinciO", food: "wortel", sound: "bunny", joy: "hop" },
  { k: "monyet", img: "h_monyet", open: "h_monyetO", food: "pisang", sound: "monkey", joy: "spin" },
  { k: "anjing", img: "h_anjing", open: "h_anjingO", food: "tulang", sound: "woof", joy: "wag" },
  { k: "sapi", img: "h_sapi", open: "h_sapiO", food: "rumput", sound: "moo", joy: "bounce" },
  { k: "ayam", img: "h_ayam", open: "h_ayamO", food: "jagung", sound: "cluck", joy: "flap" },
  { k: "kucing", img: "catOrange", open: "catOrangeHappy", food: "ikan", sound: "meow", joy: "hop" }
];
const FOODS = {
  wortel: { tex: "m_wortel", col: 0xFF8A1F },
  pisang: { tex: "fruit_pisang", col: 0xFFD23F },
  tulang: { tex: "m_tulang", col: 0xFFF1DC },
  rumput: { tex: "m_rumput", col: 0x7ED957 },
  jagung: { tex: "m_jagung", col: 0xFFE066 },
  ikan: { tex: "m_ikan", col: 0x6FB1FF }
};
const shuffle = a => { for (let i = a.length - 1; i > 0; i--){ const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cap = s => s[0].toUpperCase() + s.slice(1);

class Makan extends Phaser.Scene {
  constructor(){ super("makan"); }

  create(){
    this.ready = false;
    // Tekstur dibuang setelah layar benar-benar tertutup (bukan saat mulai ulang level yang sama).
    this.events.once("shutdown", () => setTimeout(() => { if (!this.sys.isActive()) dropArt3(this); }, 50));
    // Gambar hewan dimuat saat permainan dibuka (sekejap), supaya tidak memakan memori di layar lain.
    if (!this.textures.exists("m_ikan")){
      const { W, H, U } = unit(this);
      sky(this, 0x9FE3FF, 0xE8FAFF);
      const t = text(this, W / 2, H / 2, "…", U * 10, "#FF8A1F", "#ffffff");
      this.tweens.add({ targets: t, scale: 1.2, duration: 300, yoyo: true, repeat: -1 });
      loadArt3(this).then(() => { if (this.sys.isActive()) { t.destroy(); this.build(); } });
      return;
    }
    this.build();
  }

  build(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    setupLevel(this, "makan", TIERS, STEP);
    this.done = false; this.hand = null; this.mistakes = 0; this.peeks = 0; this.round = 0; this.fed = 0;
    this.sel = null; this.feeding = false; this.roundBusy = true; this.hintCount = 0;
    this.talk = talker(this, 3000);
    this.say = talker(this, 1100);
    this.noTrail = true;
    this.L = landscape;
    wipeIn(this);

    // Kebun: langit, matahari, bukit, lumbung merah, rumput, dan pagar kayu tempat hewan mengintip.
    sky(this, 0x9FE3FF, 0xE8FAFF);
    const g = this.add.graphics();
    g.fillStyle(0xB6EB8F, 1); g.fillEllipse(W * 0.2, H * 0.52, W * 0.8, H * 0.34); g.fillEllipse(W * 0.8, H * 0.54, W * 0.9, H * 0.3);
    const fenceY = H * (landscape ? 0.6 : 0.52);
    this.fenceY = fenceY;
    g.fillStyle(0x8FD96B, 1); g.fillRect(0, fenceY - U * 6, W, H - fenceY + U * 6);
    g.fillStyle(0x7ACB58, 1); for (let k = 0; k < 14; k++) g.fillEllipse(Math.random() * W, fenceY + Math.random() * (H - fenceY), U * 10, U * 3);
    // Lumbung di kejauhan.
    const bx = landscape ? W * 0.86 : W * 0.82, by = fenceY - U * 5, bw = U * 22, bh = U * 17;
    g.fillStyle(0xE8504A, 1); g.lineStyle(U * 0.6, COLOR.garis, 1);
    g.fillRect(bx - bw / 2, by - bh, bw, bh); g.strokeRect(bx - bw / 2, by - bh, bw, bh);
    g.fillStyle(0x9A2F2F, 1); g.fillTriangle(bx - bw * 0.62, by - bh, bx + bw * 0.62, by - bh, bx, by - bh - U * 11);
    g.strokeTriangle(bx - bw * 0.62, by - bh, bx + bw * 0.62, by - bh, bx, by - bh - U * 11);
    g.fillStyle(0xffffff, 1); g.fillRect(bx - U * 4, by - U * 9, U * 8, U * 9);
    g.lineStyle(U * 0.5, 0xE8504A, 1); g.lineBetween(bx - U * 4, by - U * 9, bx + U * 4, by); g.lineBetween(bx + U * 4, by - U * 9, bx - U * 4, by);
    const sun = this.add.image(landscape ? W * 0.74 : W * 0.85, landscape ? U * 14 : U * 26, "sun");
    fit(sun, U * 16);
    if (!window.__lite) this.tweens.add({ targets: sun, angle: 360, duration: 24000, repeat: -1 });
    const clouds = [0.15, 0.48, 0.8].map((fx, i) => { const c = fit(this.add.image(W * fx, U * (10 + i * 5), "cloud"), U * (8 + i * 2)).setAlpha(0.9); c.speed = 1.2 + i * 0.5; return c; });
    drifting(this, clouds, U);
    if (!window.__lite){
      for (let k = 0; k < 7; k++) grass(this, (k + 0.5) * W / 7 + (Math.random() - 0.5) * U * 6, H - U * 1, U).setDepth(3);
      this.time.addEvent({ delay: 9000, loop: true, callback: () => { if (!this.done) bird(this, U, U * (18 + Math.random() * 10), 2); } });
    }
    // Pagar di depan hewan (hewan berdiri di belakangnya, jadi hanya kepala dan dadanya yang terlihat).
    const f = this.add.graphics().setDepth(20);
    f.fillStyle(0xF4D7A1, 1); f.lineStyle(U * 0.6, COLOR.garis, 1);
    [-U * 1.5, U * 4].forEach(dy => { f.fillRoundedRect(-U * 2, fenceY + dy, W + U * 4, U * 3, U); f.strokeRoundedRect(-U * 2, fenceY + dy, W + U * 4, U * 3, U); });
    // Tiang pagar pendek, supaya mulut hewan selalu terlihat di atasnya.
    for (let x = U * 3; x < W; x += U * 12){
      f.fillRoundedRect(x, fenceY - U * 3, U * 4, U * 13, U * 1.4); f.strokeRoundedRect(x, fenceY - U * 3, U * 4, U * 13, U * 1.4);
      f.fillTriangle(x, fenceY - U * 3, x + U * 4, fenceY - U * 3, x + U * 2, fenceY - U * 5.5);
    }

    // Jagoan berdiri di ujung kiri pagar dan ikut bergembira setiap hewan kenyang.
    const hh = H * (landscape ? 0.3 : 0.17);
    this.hero = rig(this, heroType(this), W * (landscape ? 0.08 : 0.1), fenceY + U * 12, hh, "happy").setDepth(22);
    this.hh = hh;

    // Keranjang makanan di bawah.
    this.nA = landscape ? this.P.animals : Math.min(3, this.P.animals);
    const kinds = this.nA + this.P.extra;
    const perRow = landscape ? kinds : Math.min(kinds, 3), rows = Math.ceil(kinds / perRow);
    const span = W * (landscape ? 0.74 : 0.92);
    const s = Math.min(U * (landscape ? 17 : 20), span / (perRow * 1.2), (H - fenceY - U * 16) / (rows * 1.25));
    this.fs = s;
    const tray = this.add.graphics().setDepth(24);
    const ty0 = H - rows * s * 1.25 - U * 4, tx0 = W / 2 + (landscape ? W * 0.06 : 0) - span / 2;
    tray.fillStyle(0xC98A4B, 1); tray.lineStyle(U * 0.7, COLOR.garis, 1);
    tray.fillRoundedRect(tx0, ty0, span, H - ty0 + U * 4, U * 5); tray.strokeRoundedRect(tx0, ty0, span, H - ty0 + U * 4, U * 5);
    tray.lineStyle(U * 0.5, 0xA86E36, 1);
    for (let y = ty0 + U * 4; y < H; y += U * 4) tray.lineBetween(tx0 + U * 3, y, tx0 + span - U * 3, y);
    this.slots = [];
    for (let i = 0; i < kinds; i++){
      const r = Math.floor(i / perRow), inRow = Math.min(perRow, kinds - r * perRow), c = i % perRow;
      const x = tx0 + span / 2 + (c - (inRow - 1) / 2) * s * 1.2, y = ty0 + s * 0.62 + r * s * 1.2;
      this.slots.push({ x, y, food: null, kind: null });
    }

    this.dots = progressDots(this, this.P.rounds, "iconStar");
    homeButton(this, () => this.leave());
    this.animals = [];

    // Seret: makanan mengikuti jari; dilepas di dekat hewan berarti diberikan.
    this.input.on("dragstart", (p, o) => { if (o.isFood) this.select(o); });
    this.input.on("drag", (p, o, x, y) => {
      if (!o.isFood || this.feeding || o.flying) return;
      if (o.glow) o.glow.setVisible(false);
      o.setPosition(x, y); o.moved = Math.max(o.moved || 0, Math.hypot(x - o.homeX, y - o.homeY));
      const a = this.animalAt(x, y);
      this.animals.forEach(b => b.img.setTint(b === a ? 0xFFF4C2 : 0xffffff));
    });
    this.input.on("dragend", (p, o) => {
      if (!o.isFood || o.flying) return;
      this.animals.forEach(b => b.img.clearTint());
      const a = (o.moved || 0) > U * 5 ? this.animalAt(o.x, o.y) : null;
      o.moved = 0;
      // Hewan sedang mengunyah atau makanan lain masih terbang: makanan kembali ke keranjang, tidak tertinggal di tengah layar.
      if (a && this.feed(o, a)) return;
      if (o.glow) o.glow.setVisible(true);
      this.tweens.add({ targets: o, x: o.homeX, y: o.homeY - (this.sel === o ? U * 3 : 0), duration: 220, ease: "Back.easeOut" });
    });

    this.idle = idleHint(this, () => this.hint(), 6000);
    this.ready = true;
    this.time.delayedCall(300, () => {
      speak(this.P.bubble === "peek" ? "Hewan-hewan lapar! Ingat ya, siapa suka makan apa?" : "Hewan-hewan lapar! Ayo kasih makan!");
      this.newRound();
    });
    onResize(this, () => this.scene.restart());
  }

  // ---------- ronde ----------
  newRound(){
    const { W, U } = unit(this);
    // Layar tegak: paling banyak 3 hewan, supaya tiap hewan tetap besar untuk jari kecil.
    const n = this.nA;
    const pickA = shuffle(ANIMALS.slice()).slice(0, n);
    const others = ANIMALS.filter(a => !pickA.includes(a)).map(a => a.food);
    const kinds = shuffle(pickA.map(a => a.food).concat(shuffle(others).slice(0, this.P.extra)));
    this.slots.forEach((sl, i) => { sl.kind = kinds[i]; this.spawnFood(sl, i * 90); });

    const x0 = W * (this.L ? 0.18 : 0.24), x1 = W * (this.L ? 0.84 : 0.97);
    const slotW = (x1 - x0) / n;
    const ha = Math.min(this.L ? this.hh * 0.95 : this.hh * 1.25, slotW * 0.92 * 170 / 180);
    this.animals = pickA.map((A, i) => {
      const x = x0 + slotW * (i + 0.5), bottom = this.fenceY + ha * 0.04;
      const c = this.add.container(W + U * 20 + i * U * 18, bottom).setDepth(10);
      const img = fit(this.add.image(0, 0, A.img), ha).setOrigin(0.5, 1);
      c.add(img);
      const a = { A, c, img, x, bottom, ha, slotW, need: this.P.need, s0: img.scale, eating: false, full: false };
      img.setInteractive({ useHandCursor: true }); img.noSquish = true;
      img.on("pointerdown", () => this.tapAnimal(a));
      // Hewan datang melompat-lompat dari kanan ke tempatnya.
      const dur = 900 + i * 220;
      this.tweens.add({ targets: c, x, duration: dur, ease: "Sine.easeOut" });
      this.tweens.add({ targets: img, y: -ha * 0.12, duration: 150, yoyo: true, repeat: Math.floor(dur / 300), ease: "Quad.easeOut" });
      this.time.delayedCall(dur + 100, () => { a.breath = breathe(this, img, 0.035, 1100 + i * 130); this.bubble(a); });
      return a;
    });
    const last = 900 + (n - 1) * 220 + 400;
    this.time.delayedCall(last, () => {
      this.roundBusy = false;
      if (this.round === 0 && data(this.game).wins.makan === 0) this.time.delayedCall(800, () => this.hint());
      if (this.P.bubble === "peek") this.time.delayedCall(2600, () => this.animals.forEach(a => this.hideBubble(a)));
    });
  }

  // Gelembung pikiran di atas kepala: gambar makanan yang diinginkan (satu atau dua).
  bubble(a){
    const U = unit(this).U, need = a.need;
    if (a.bub) a.bub.destroy();
    const bs = a.ha * 0.42, w = bs * (need > 1 ? 1.75 : 1.15), h = bs * 1.05;
    const b = this.add.container(a.x + a.ha * 0.18, a.bottom - a.ha - h * 0.35).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xffffff, 1); g.lineStyle(U * 0.6, COLOR.garis, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h * 0.45); g.strokeRoundedRect(-w / 2, -h / 2, w, h, h * 0.45);
    g.fillCircle(-w * 0.28, h * 0.62, U * 1.6); g.strokeCircle(-w * 0.28, h * 0.62, U * 1.6);
    g.fillCircle(-w * 0.4, h * 0.9, U * 0.9); g.strokeCircle(-w * 0.4, h * 0.9, U * 0.9);
    b.add(g);
    a.icons = [];
    for (let k = 0; k < need; k++){
      const ic = fit(this.add.image(need > 1 ? (k - 0.5) * bs * 0.78 : 0, 0, FOODS[a.A.food].tex), bs * 0.72);
      b.add(ic); a.icons.push(ic);
    }
    a.bub = b;
    b.setScale(0);
    this.tweens.add({ targets: b, scale: 1, duration: 320, ease: "Back.easeOut" });
    sfx.pop();
  }
  hideBubble(a){ if (a.bub && !a.full) this.tweens.add({ targets: a.bub, scale: 0, duration: 220, ease: "Back.easeIn" }); }
  peek(a, ms = 1500){
    if (!a.bub || a.full) return;
    this.tweens.killTweensOf(a.bub);
    this.tweens.add({ targets: a.bub, scale: 1, duration: 220, ease: "Back.easeOut" });
    if (this.P.bubble === "peek") this.time.delayedCall(ms, () => { if (!a.full && !this.done) this.hideBubble(a); });
  }

  // Makanan baru muncul di keranjang dengan meletup.
  spawnFood(sl, delay = 0){
    const s = this.fs;
    if (sl.food) sl.food.destroy();
    const o = this.add.container(sl.x, sl.y).setDepth(26);
    const sh = this.add.ellipse(0, s * 0.36, s * 0.7, s * 0.16, 0x000000, 0.15);
    const img = fit(this.add.image(0, 0, FOODS[sl.kind].tex), s * 0.82);
    o.add([sh, img]);
    o.setSize(s * 1.1, s * 1.1).setInteractive({ useHandCursor: true, draggable: true });
    Object.assign(o, { isFood: true, kind: sl.kind, slot: sl, homeX: sl.x, homeY: sl.y, img, noSquish: true });
    o.setScale(0);
    this.tweens.add({ targets: o, scale: 1, duration: 300, delay, ease: "Back.easeOut" });
    o.wob = this.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 900 + Math.random() * 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: Math.random() * 600 });
    o.on("pointerdown", () => this.select(o));
    sl.food = o;
    return o;
  }

  animalAt(x, y){
    let best = null, bd = 1e9;
    for (const a of this.animals){
      if (a.full || !a.c.active) continue;
      const mx = a.c.x, my = a.bottom - a.ha * 0.45;
      const dd = Math.hypot(x - mx, y - my);
      if (dd < Math.max(a.ha * 0.62, a.slotW * 0.5) && dd < bd){ bd = dd; best = a; }
    }
    return best;
  }

  // Ketuk makanan: makanan terangkat dan bersinar, hewan-hewan membuka mulut menunggu (semuanya, jadi tidak membocorkan jawaban).
  select(o){
    if (this.done || this.feeding) return;
    const U = unit(this).U;
    this.idle.poke();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    if (this.sel && this.sel !== o) this.unselect();
    if (this.sel === o) return;
    this.sel = o;
    sfx.pick();
    // Nama makanan hanya diucapkan bila narator diam: tidak memotong kalimat, dan tidak terdengar terlambat.
    if (!isSpeaking()) this.say(cap(o.kind) + "!", { interrupt: false });
    this.tweens.add({ targets: o, y: o.homeY - U * 3, scale: 1.15, duration: 160, ease: "Back.easeOut" });
    o.glow = this.add.circle(o.homeX, o.homeY - U * 3, this.fs * 0.6, 0xFFF4A0, 0.55).setDepth(25);
    this.tweens.add({ targets: o.glow, scale: { from: 0.9, to: 1.15 }, alpha: { from: 0.6, to: 0.25 }, duration: 500, yoyo: true, repeat: -1 });
    this.animals.forEach(a => { if (!a.full && !a.eating) a.img.setTexture(a.A.open); });
  }
  unselect(){
    const o = this.sel; this.sel = null;
    if (!o) return;
    if (o.glow){ o.glow.destroy(); o.glow = null; }
    if (o.active && !o.flying) this.tweens.add({ targets: o, y: o.homeY, x: o.homeX, scale: 1, duration: 160 });
    this.animals.forEach(a => { if (!a.full && !a.eating) a.img.setTexture(a.A.img); });
  }

  tapAnimal(a){
    if (this.done || !this.ready || a.full) return;
    this.idle.poke();
    if (this.sel && !this.feeding) return this.feed(this.sel, a);
    // Tanpa makanan terpilih: hewannya bersuara dan melompat kecil; di tingkat "ingat", gelembungnya mengintip sebentar.
    sfx[a.A.sound]();
    this.tweens.add({ targets: a.img, y: -a.ha * 0.1, duration: 130, yoyo: true, ease: "Quad.easeOut" });
    if (this.P.bubble === "peek" && a.bub && a.bub.scale < 0.5){ this.peeks++; this.peek(a); }
    else this.talk(`${cap(a.A.k)} lapar! Pilih makanannya dulu, lalu ketuk ${a.A.k}.`);
  }

  // Makanan terbang melengkung ke mulut hewan.
  feed(o, a){
    if (this.feeding || this.done || a.full || a.eating) return false;
    const U = unit(this).U;
    this.feeding = true;
    if (o.glow){ o.glow.destroy(); o.glow = null; }
    this.sel = null;
    o.flying = true; o.disableInteractive();
    const mx = a.c.x, my = a.bottom - a.ha * 0.34;
    const sx = o.x, sy = o.y, peak = Math.min(sy, my) - U * 14;
    const right = o.kind === a.A.food;
    this.animals.forEach(b => { if (b !== a && !b.full && !b.eating) b.img.setTexture(b.A.img); });
    a.img.setTexture(right ? a.A.open : a.A.img);
    sfx.whoosh();
    const t = { v: 0 };
    this.tweens.add({ targets: t, v: 1, duration: 420, ease: "Sine.easeInOut",
      onUpdate: () => { const v = t.v; o.x = sx + (mx - sx) * v; o.y = (1 - v) * (1 - v) * sy + 2 * (1 - v) * v * peak + v * v * my; o.angle = v * 360; },
      onComplete: () => right ? this.eat(o, a) : this.refuse(o, a) });
    this.tweens.add({ targets: o, scale: right ? 0.6 : 0.8, duration: 420 });
    return true;
  }

  eat(o, a){
    const U = unit(this).U, col = FOODS[o.kind].col;
    a.eating = true;
    this.tweens.add({ targets: o, scale: 0.1, alpha: 0, duration: 120, onComplete: () => o.destroy() });
    this.time.delayedCall(500, () => { if (!this.done) this.spawnFood(o.slot); });
    this.feeding = false;
    // Kunyah tiga kali: mulut buka-tutup, badan gepeng-memanjang, remah berjatuhan.
    if (a.breath){ a.breath.stop(); a.breath = null; }
    a.img.setScale(a.s0);
    for (let k = 0; k < 3; k++) this.time.delayedCall(k * 170, () => {
      if (!a.img.active) return;
      a.img.setTexture(k % 2 ? a.A.open : a.A.img);
      sfx.chomp();
      this.tweens.add({ targets: a.img, scaleY: a.s0 * 0.9, scaleX: a.s0 * 1.07, duration: 80, yoyo: true });
      this.crumbs(a.c.x, a.bottom - a.ha * 0.3, col);
    });
    this.time.delayedCall(560, () => {
      if (!a.img.active) return;
      a.need--;
      const ic = a.icons[a.need];
      if (ic){ this.tweens.add({ targets: ic, scale: ic.scale * 1.5, alpha: 0, duration: 260 }); }
      this.heart(a.c.x + a.ha * 0.2, a.bottom - a.ha * 0.9);
      this.hero.react && this.hero.react("happy");
      if (a.need > 0){
        sfx.yum(); a.img.setTexture(a.A.open);
        this.say(pick(["Nyam nyam!", "Enak! Mau lagi!", "Lagi, lagi!"]));
        this.time.delayedCall(500, () => { a.eating = false; if (a.img.active) a.img.setTexture(this.sel ? a.A.open : a.A.img); a.breath = breathe(this, a.img, 0.035, 1100); });
        if (this.P.bubble === "peek") this.peek(a, 1200);
        return;
      }
      this.fullUp(a);
    });
  }

  // Hewan kenyang: suara khasnya, gerakan senang, gelembung berubah jadi hati.
  fullUp(a){
    const U = unit(this).U;
    a.full = true; a.eating = false; this.fed++;
    a.img.setTexture(a.A.open);
    sfx[a.A.sound]();
    sfx.good(this.animals.filter(b => b.full).length + 1);
    musicLift(1);
    this.talk(pick([`${cap(a.A.k)} suka ${a.A.food}!`, `Hore, ${a.A.k} kenyang!`, `Terima kasih kata ${a.A.k}!`]), { force: true });
    burst(this, a.c.x, a.bottom - a.ha * 0.7, U, COLOR.kuning, 8);
    if (a.bub){
      this.tweens.killTweensOf(a.bub);
      a.bub.removeAll(true);
      const hg = this.add.graphics(); this.drawHeart(hg, 0, 0, a.ha * 0.16, 0xFF5A8A);
      a.bub.add(hg); a.bub.setScale(0);
      this.tweens.add({ targets: a.bub, scale: 1, duration: 300, ease: "Back.easeOut" });
      this.tweens.add({ targets: hg, scale: 1.15, duration: 400, yoyo: true, repeat: -1 });
    }
    this.joy(a);
    this.time.delayedCall(900, () => { if (a.img.active && !this.done) a.breath = breathe(this, a.img, 0.03, 1300); });
    if (this.animals.every(b => b.full)) this.time.delayedCall(900, () => this.roundDone());
  }

  joy(a){
    const img = a.img, h = a.ha, s0 = a.s0;
    const T = this.tweens;
    switch (a.A.joy){
      case "spin": T.add({ targets: img, y: -h * 0.2, duration: 220, yoyo: true, ease: "Quad.easeOut" }); T.add({ targets: img, angle: 360, duration: 440, onComplete: () => img.setAngle(0) }); break;
      case "wag": T.add({ targets: img, angle: { from: -9, to: 9 }, duration: 90, yoyo: true, repeat: 4, onComplete: () => img.setAngle(0) }); break;
      case "bounce": T.add({ targets: img, scaleY: s0 * 1.15, scaleX: s0 * 0.92, duration: 260, yoyo: true, repeat: 1, ease: "Sine.easeInOut" }); break;
      case "flap": T.add({ targets: img, y: -h * 0.1, duration: 110, yoyo: true, repeat: 3, ease: "Quad.easeOut" }); this.crumbs(a.c.x, a.bottom - h * 0.5, 0xffffff); break;
      default: T.add({ targets: img, y: -h * 0.18, duration: 160, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
    }
  }

  // Salah: hewan menggeleng lucu, makanan memantul kembali. Di tingkat 1-2, hewan yang suka makanan itu melambai.
  refuse(o, a){
    const U = unit(this).U;
    this.mistakes++;
    sfx.oops();
    a.img.setTexture(a.A.img);
    this.tweens.add({ targets: a.img, angle: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2, onComplete: () => a.img.setAngle(0) });
    const fan = this.animals.find(b => !b.full && b.A.food === o.kind);
    if (this.P.bubble === "show" && fan){
      this.talk(`Hmm, ${a.A.k} tidak mau ${o.kind}. Itu untuk ${fan.A.k}!`, { force: true });
      this.time.delayedCall(500, () => { if (fan.img.active) this.tweens.add({ targets: fan.img, y: -fan.ha * 0.12, duration: 140, yoyo: true, repeat: 1 }); });
    } else {
      this.talk(pick([`Hmm, ${a.A.k} tidak mau itu. Coba yang lain!`, "Bukan itu, coba lagi ya!"]), { force: true });
      if (this.P.bubble === "peek") this.peek(a, 1500);
    }
    sfx.boing();
    this.tweens.add({ targets: o, x: o.homeX, y: o.homeY, scale: 1, angle: 0, duration: 520, ease: "Bounce.easeOut",
      onComplete: () => { o.flying = false; if (o.active) o.setInteractive({ useHandCursor: true, draggable: true }); this.feeding = false;
        this.animals.forEach(b => { if (!b.full && !b.eating) b.img.setTexture(b.A.img); }); } });
  }

  roundDone(){
    if (this.done) return;
    const { W, U } = unit(this);
    this.roundBusy = true;
    this.unselect();
    this.dots.fill(this.round++);
    this.hero.jump(this.hh * 0.2, { face: "happy" });
    if (this.round >= this.P.rounds) return this.finish();
    speak(pick(["Semua kenyang! Hebat!", "Wah, semua senang! Ada yang lapar lagi!", "Pintar! Ayo, ada teman baru!"]));
    // Hewan kenyang melompat pergi ke kiri, makanan lama hilang, lalu hewan baru datang.
    this.animals.forEach((a, i) => {
      if (a.bub) this.tweens.add({ targets: a.bub, scale: 0, duration: 200, onComplete: () => a.bub.destroy() });
      this.time.delayedCall(300 + i * 120, () => {
        this.tweens.add({ targets: a.c, x: -U * 30, duration: 1000, ease: "Sine.easeIn", onComplete: () => a.c.destroy() });
        this.tweens.add({ targets: a.img, y: -a.ha * 0.12, duration: 150, yoyo: true, repeat: 3 });
      });
    });
    this.slots.forEach(sl => { if (sl.food) this.tweens.add({ targets: sl.food, scale: 0, duration: 200 }); });
    this.time.delayedCall(1700, () => { if (!this.done) this.newRound(); });
  }

  finish(){
    if (this.done) return;
    this.done = true; this.idle.stop();
    if (this.hand){ this.hand.destroy(); this.hand = null; }
    const U = unit(this).U;
    musicLift(2);
    speak(pick(["Semua hewan kenyang dan senang! Kamu penyayang hewan!", "Hore! Kebunnya bahagia berkat kamu!"]));
    this.animals.forEach((a, i) => this.time.delayedCall(i * 160, () => { if (!a.img.active) return; sfx[a.A.sound](); this.joy(a); this.heart(a.c.x, a.bottom - a.ha); }));
    burst(this, this.hero.x, this.hero.y - this.hh, U, COLOR.kuning, 12);
    const stars = this.mistakes <= 1 ? 3 : this.mistakes <= 3 ? 2 : 1;
    endRound(this, "makan", stars, stars >= 2 ? "win" : "ok", { count: this.round * this.nA }, 1400);
  }

  // ---------- hiasan ----------
  crumbs(x, y, col){
    const U = unit(this).U, n = window.__lite ? 2 : 5;
    for (let k = 0; k < n; k++){
      const c = this.add.circle(x + (Math.random() - 0.5) * U * 4, y, U * (0.6 + Math.random() * 0.6), col).setStrokeStyle(U * 0.25, COLOR.garis).setDepth(31);
      this.tweens.add({ targets: c, x: c.x + (Math.random() - 0.5) * U * 12, duration: 500 });
      this.tweens.add({ targets: c, y: y + U * (6 + Math.random() * 6), alpha: 0, duration: 500, ease: "Quad.easeIn", onComplete: () => c.destroy() });
    }
  }
  drawHeart(g, x, y, r, col){
    g.fillStyle(col, 1); g.lineStyle(r * 0.18, COLOR.garis, 1);
    g.beginPath(); g.moveTo(x, y + r * 0.9);
    for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.2){
      const hx = 16 * Math.pow(Math.sin(t), 3), hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      g.lineTo(x + hx * r / 16, y + hy * r / 16);
    }
    g.closePath(); g.fillPath(); g.strokePath();
  }
  heart(x, y){
    const U = unit(this).U;
    const g = this.add.graphics({ x, y }).setDepth(32);
    this.drawHeart(g, 0, 0, U * 3, 0xFF5A8A);
    g.setScale(0.3);
    this.tweens.add({ targets: g, scale: 1, duration: 200, ease: "Back.easeOut" });
    this.tweens.add({ targets: g, y: y - U * 14, alpha: 0, duration: 1100, delay: 200, ease: "Sine.easeOut", onComplete: () => g.destroy() });
  }

  // Petunjuk: pertama gelembung mengintip (di tingkat "ingat"), lalu tangan menyeret makanan yang benar ke hewan.
  hint(){
    if (this.done || this.roundBusy || this.feeding) return;
    const U = unit(this).U;
    const a = this.animals.find(b => !b.full && !b.eating); if (!a) return;
    this.hintCount++;
    if (this.P.bubble === "peek" && this.hintCount % 2 === 1){
      this.animals.forEach(b => this.peek(b, 1800));
      this.talk("Lihat, mereka mau makan apa?", { force: true });
      return;
    }
    const sl = this.slots.find(s => s.kind === a.A.food && s.food && s.food.active && !s.food.flying); if (!sl) return;
    this.talk(`Seret ${a.A.food} ke ${a.A.k}! Atau ketuk ${a.A.food}, lalu ketuk ${a.A.k}.`, { force: true });
    if (this.hand) this.hand.destroy();
    const h = this.hand = hintHand(this, U).setDepth(60).setPosition(sl.x + U * 2, sl.y);
    this.tweens.add({ targets: h, x: a.c.x + U * 2, y: a.bottom - a.ha * 0.4, duration: 1100, delay: 500, ease: "Sine.easeInOut", repeat: 1, repeatDelay: 400,
      onRepeat: () => h.setPosition(sl.x + U * 2, sl.y), onComplete: () => { if (this.hand === h){ h.destroy(); this.hand = null; } } });
  }

  leave(){ this.done = true; goTo(this, "levels", { mission: "makan" }); }

  ujiStatus(){ return `makan t${this.tier} L${this.level} ronde=${this.round}/${this.P ? this.P.rounds : "?"} kenyang=${this.fed} salah=${this.mistakes} siap=${this.ready}`; }
  ujiBot(){
    if (!this.ready || this.done || this.feeding || this.roundBusy) return;
    const a = this.animals.find(b => !b.full && !b.eating); if (!a) return;
    const wrong = Math.random() < 0.12;
    const sl = this.slots.find(s => s.food && s.food.active && !s.food.flying && (wrong ? s.kind !== a.A.food : s.kind === a.A.food));
    if (!sl) return;
    this.select(sl.food);
    this.time.delayedCall(150, () => this.tapAnimal(a));
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Makan: { get: () => Makan, enumerable: true } });
},
"src/core/art3.js": function(__exp, __req){
// Gambar untuk Kasih Makan Hewan: lima hewan (dua wajah: biasa dan mulut terbuka) dan lima makanan.
// Semua digambar sendiri dalam SVG. Gambar ini hanya dimuat saat permainannya dibuka, lalu dibuang lagi
// saat keluar, supaya anggaran memori gambar (sekitar 41 MB) tidak bertambah.
const L = "#2B2350";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

// Mata dan mulut yang dipakai bersama. ey: tinggi mata, my: tinggi mulut.
const eyes = ey => `<circle cx="64" cy="${ey}" r="12" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="116" cy="${ey}" r="12" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="66" cy="${ey + 2}" r="6.5" fill="${L}"/><circle cx="118" cy="${ey + 2}" r="6.5" fill="${L}"/><circle cx="68" cy="${ey - 1}" r="2.4" fill="#fff"/><circle cx="120" cy="${ey - 1}" r="2.4" fill="#fff"/>`;
const happyEyes = ey => `<path d="M52 ${ey + 4} Q64 ${ey - 10} 76 ${ey + 4} M104 ${ey + 4} Q116 ${ey - 10} 128 ${ey + 4}" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const cheeks = y => `<ellipse cx="46" cy="${y}" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/><ellipse cx="134" cy="${y}" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/>`;
const smile = my => `<path d="M78 ${my} Q90 ${my + 10} 102 ${my}" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const openMouth = (my, w = 18, h = 26) => `<path d="M${90 - w} ${my} Q90 ${my + h * 1.5} ${90 + w} ${my} Z" fill="#8B2246" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="90" cy="${my + h * 0.55}" rx="${w * 0.55}" ry="${h * 0.22}" fill="#FF7AA0"/>`;
const body = (fur, stroke = L) => `<path d="M30 170 Q34 128 90 126 Q146 128 150 170 Z" fill="${fur}" stroke="${stroke}" stroke-width="6"/>`;

// ---------- Kelinci: telinga panjang, gigi depan ----------
function rabbit(open){
  const f = "#F4F1FA", s = "#D9D3EA";
  return svg(180, 170, `
  <ellipse cx="62" cy="40" rx="17" ry="40" fill="${f}" stroke="${L}" stroke-width="6" transform="rotate(-10 62 40)"/>
  <ellipse cx="118" cy="40" rx="17" ry="40" fill="${f}" stroke="${L}" stroke-width="6" transform="rotate(10 118 40)"/>
  <ellipse cx="62" cy="44" rx="7" ry="28" fill="#FFB5CB" transform="rotate(-10 62 44)"/><ellipse cx="118" cy="44" rx="7" ry="28" fill="#FFB5CB" transform="rotate(10 118 44)"/>
  ${body(f)}
  <ellipse cx="90" cy="98" rx="64" ry="52" fill="${f}" stroke="${L}" stroke-width="6"/>
  <ellipse cx="90" cy="116" rx="26" ry="16" fill="${s}"/>
  ${open ? happyEyes(88) : eyes(88)} ${cheeks(110)}
  <path d="M83 106 h14 l-7 8 z" fill="#FF7AA0" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
  ${open ? openMouth(118, 16, 22) + `<rect x="82" y="117" width="7" height="9" rx="2" fill="#fff" stroke="${L}" stroke-width="2.5"/><rect x="91" y="117" width="7" height="9" rx="2" fill="#fff" stroke="${L}" stroke-width="2.5"/>`
    : `<path d="M90 114 v6 M80 120 Q85 126 90 120 Q95 126 100 120" stroke="${L}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
       <rect x="83" y="122" width="7" height="9" rx="2" fill="#fff" stroke="${L}" stroke-width="2.5"/><rect x="90" y="122" width="7" height="9" rx="2" fill="#fff" stroke="${L}" stroke-width="2.5"/>`}`);
}

// ---------- Monyet: telinga bulat, wajah krem berbentuk hati ----------
function monkey(open){
  const f = "#A8683A", c = "#F6D6AE";
  return svg(180, 170, `
  <circle cx="26" cy="88" r="22" fill="${f}" stroke="${L}" stroke-width="6"/><circle cx="26" cy="88" r="11" fill="${c}"/>
  <circle cx="154" cy="88" r="22" fill="${f}" stroke="${L}" stroke-width="6"/><circle cx="154" cy="88" r="11" fill="${c}"/>
  ${body(f)}
  <ellipse cx="90" cy="88" rx="62" ry="58" fill="${f}" stroke="${L}" stroke-width="6"/>
  <path d="M90 66 C70 46 40 60 46 86 C40 112 60 138 90 138 C120 138 140 112 134 86 C140 60 110 46 90 66 Z" fill="${c}"/>
  <path d="M74 30 Q90 18 100 32" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${open ? happyEyes(82) : eyes(82)} ${cheeks(106)}
  <ellipse cx="84" cy="100" rx="3" ry="2.5" fill="${L}"/><ellipse cx="96" cy="100" rx="3" ry="2.5" fill="${L}"/>
  ${open ? openMouth(112, 22, 22) : `<path d="M70 114 Q90 130 110 114" stroke="${L}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`}`);
}

// ---------- Anjing: telinga lebar terkulai, hidung hitam, lidah ----------
function dog(open){
  const f = "#F2C98A", e = "#A8683A";
  return svg(180, 170, `
  ${body(f)}
  <ellipse cx="90" cy="92" rx="60" ry="56" fill="${f}" stroke="${L}" stroke-width="6"/>
  <path d="M38 52 Q6 54 10 100 Q12 124 30 124 Q44 120 44 96 Z" fill="${e}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M142 52 Q174 54 170 100 Q168 124 150 124 Q136 120 136 96 Z" fill="${e}" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="120" cy="70" rx="17" ry="14" fill="${e}" opacity="0.5"/>
  <ellipse cx="90" cy="114" rx="30" ry="22" fill="#FFF1DC"/>
  ${open ? happyEyes(84) : eyes(84)} ${cheeks(108)}
  <ellipse cx="90" cy="104" rx="11" ry="8" fill="${L}"/><ellipse cx="87" cy="101" rx="4" ry="2" fill="#fff" opacity="0.6"/>
  ${open ? openMouth(118, 20, 24) : `<path d="M90 112 v6 M78 118 Q84 126 90 118 Q96 126 102 118" stroke="${L}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
       <path d="M86 122 Q86 136 93 136 Q99 136 98 122 Z" fill="#FF7AA0" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`}`);
}

// ---------- Sapi: putih bertotol, moncong merah muda lebar, tanduk kecil ----------
function cow(open){
  const f = "#FFFFFF";
  return svg(180, 170, `
  <path d="M52 40 Q40 22 46 10 Q58 20 62 36 Z" fill="#FFE58A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M128 40 Q140 22 134 10 Q122 20 118 36 Z" fill="#FFE58A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="20" cy="66" rx="20" ry="11" fill="${f}" stroke="${L}" stroke-width="5" transform="rotate(20 20 66)"/>
  <ellipse cx="160" cy="66" rx="20" ry="11" fill="${f}" stroke="${L}" stroke-width="5" transform="rotate(-20 160 66)"/>
  ${body(f)}
  <path d="M60 146 Q70 134 84 146 Z" fill="${L}" opacity="0.85"/>
  <ellipse cx="90" cy="86" rx="58" ry="58" fill="${f}" stroke="${L}" stroke-width="6"/>
  <path d="M52 44 Q74 40 72 62 Q68 80 48 74 Q38 58 52 44 Z" fill="${L}" opacity="0.85"/>
  <ellipse cx="124" cy="52" rx="13" ry="10" fill="${L}" opacity="0.85"/>
  ${open ? happyEyes(80) : eyes(80)}
  <ellipse cx="90" cy="118" rx="46" ry="28" fill="#FFB5CB" stroke="${L}" stroke-width="5"/>
  <ellipse cx="74" cy="110" rx="5" ry="7" fill="#C9577E"/><ellipse cx="106" cy="110" rx="5" ry="7" fill="#C9577E"/>
  ${open ? openMouth(124, 20, 18) : `<path d="M76 128 Q90 138 104 128" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`}`);
}

// ---------- Ayam: putih dengan jengger merah dan paruh oranye ----------
function hen(open){
  const f = "#FFFDF5";
  return svg(180, 170, `
  <path d="M70 30 Q66 8 80 12 Q86 0 96 10 Q108 2 110 18 Q122 18 114 34 Z" fill="#FF5A5A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M30 170 Q24 132 52 126 L128 126 Q156 132 150 170 Z" fill="${f}" stroke="${L}" stroke-width="6"/>
  <path d="M14 150 Q4 120 30 128 Q24 144 40 150 Z" fill="${f}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M166 150 Q176 120 150 128 Q156 144 140 150 Z" fill="${f}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <ellipse cx="90" cy="84" rx="56" ry="56" fill="${f}" stroke="${L}" stroke-width="6"/>
  ${open ? happyEyes(74) : eyes(74)} ${cheeks(96)}
  ${open ? `<path d="M74 96 L106 96 L90 108 Z" fill="#FFA62B" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M76 110 L104 110 L90 132 Z" fill="#FF8A1F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M80 104 L100 104 L90 116 Z" fill="#8B2246"/>`
         : `<path d="M74 98 L106 98 L90 124 Z" fill="#FFA62B" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M76 106 L104 106" stroke="${L}" stroke-width="3"/>`}
  <path d="M84 124 Q82 140 90 144 Q98 140 96 124 Z" fill="#FF5A5A" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`);
}

// ---------- Makanan ----------
const FOOD = {
  wortel: svg(90, 90, `<path d="M30 22 Q22 8 30 4 Q36 12 38 20 Q40 6 50 6 Q50 18 44 24 Q56 14 62 20 Q54 26 46 30 Z" fill="#6CCB5F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M28 26 Q48 16 58 34 Q46 66 18 86 Q10 82 14 70 Q20 44 28 26 Z" fill="#FF8A1F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M24 46 h10 M20 60 h9 M34 38 h8" stroke="#D95A06" stroke-width="4" stroke-linecap="round"/><path d="M30 32 Q24 50 20 64" stroke="#fff" stroke-width="4" opacity="0.5" fill="none" stroke-linecap="round"/>`),
  tulang: svg(90, 90, `<g transform="rotate(-30 45 45)">
    <g fill="#FFF8EA" stroke="${L}" stroke-width="10"><circle cx="18" cy="36" r="11"/><circle cx="18" cy="56" r="11"/><circle cx="72" cy="36" r="11"/><circle cx="72" cy="56" r="11"/><rect x="16" y="35" width="58" height="22" rx="6"/></g>
    <g fill="#FFF8EA"><circle cx="18" cy="36" r="11"/><circle cx="18" cy="56" r="11"/><circle cx="72" cy="36" r="11"/><circle cx="72" cy="56" r="11"/><rect x="16" y="35" width="58" height="22" rx="6"/></g>
    <path d="M28 41 h34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M28 52 h34" stroke="#E9DCC2" stroke-width="4" stroke-linecap="round"/></g>`),
  rumput: svg(90, 90, `<g stroke="${L}" stroke-width="4" stroke-linejoin="round">
    <path d="M30 84 Q20 50 8 30 Q28 40 38 70 Z" fill="#4FA84A"/><path d="M60 84 Q70 50 82 30 Q62 40 52 70 Z" fill="#4FA84A"/>
    <path d="M36 84 Q30 40 34 8 Q46 40 46 84 Z" fill="#7ED957"/><path d="M44 84 Q50 36 62 12 Q60 46 54 84 Z" fill="#6CCB5F"/>
    <path d="M28 84 L62 84 L58 72 L32 72 Z" fill="#7ED957"/></g>
    <rect x="28" y="62" width="34" height="10" rx="4" fill="#FFD23F" stroke="${L}" stroke-width="4"/>`),
  jagung: svg(90, 90, `<g transform="rotate(25 45 45)"><path d="M45 4 Q64 10 62 48 Q60 76 45 84 Q30 76 28 48 Q26 10 45 4 Z" fill="#FFD23F" stroke="${L}" stroke-width="5"/>
    <g fill="#FFF08A" stroke="#E0A800" stroke-width="2">${[14, 24, 34, 44, 54, 64].map(y => [-8, 0, 8].map(x => `<circle cx="${45 + x}" cy="${y}" r="4"/>`).join("")).join("")}</g>
    <path d="M45 84 Q18 76 14 42 Q26 56 40 62 Z" fill="#7ED957" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M45 84 Q72 76 76 42 Q64 56 50 62 Z" fill="#6CCB5F" stroke="${L}" stroke-width="4" stroke-linejoin="round"/></g>`),
  ikan: svg(90, 90, `<path d="M8 46 Q30 18 58 30 Q66 34 70 40 L86 26 Q84 46 86 64 L70 52 Q66 58 58 62 Q30 74 8 46 Z" fill="#6FB1FF" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M30 32 Q40 46 30 60" stroke="#2F7BEA" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M42 30 Q52 46 42 62" stroke="#2F7BEA" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>
    <circle cx="20" cy="42" r="4.5" fill="${L}"/><circle cx="21" cy="40.5" r="1.6" fill="#fff"/><ellipse cx="50" cy="40" rx="8" ry="4" fill="#fff" opacity="0.45"/>`)
};

const ART3 = {};
for (const [k, fn] of Object.entries({ kelinci: rabbit, monyet: monkey, anjing: dog, sapi: cow, ayam: hen })){
  ART3["h_" + k] = { w: 180, h: 170, svg: fn(false) };
  ART3["h_" + k + "O"] = { w: 180, h: 170, svg: fn(true) };
}
for (const [k, s] of Object.entries(FOOD)) ART3["m_" + k] = { w: 90, h: 90, svg: s };

// Muat gambar-gambar ini ke tekstur saat permainannya dibuka, dan buang saat layar ditutup.
function loadArt3(scene){
  const tx = scene.textures, scale = scene.game.registry.get("artScale") || 1.5;
  const keys = Object.keys(ART3);
  return Promise.all(keys.map(key => new Promise(resolve => {
    if (tx.exists(key)) return resolve();
    const a = ART3[key], img = new Image();
    img.onload = () => {
      if (!tx.exists(key)){
        const c = document.createElement("canvas");
        c.width = Math.ceil(a.w * scale); c.height = Math.ceil(a.h * scale);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        tx.addCanvas(key, c);
      }
      resolve();
    };
    img.onerror = () => resolve();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(a.svg);
  })));
}
function dropArt3(scene){
  const tx = scene.textures;
  for (const key of Object.keys(ART3)) if (tx.exists(key)) tx.remove(key);
}

Object.defineProperties(__exp, { ART3: { get: () => ART3, enumerable: true }, loadArt3: { get: () => loadArt3, enumerable: true }, dropArt3: { get: () => dropArt3, enumerable: true } });
},
"src/scenes/panggung.js": function(__exp, __req){
// Panggung Super L: semua gerakan Super L sekaligus, untuk diperiksa orang tua dan penguji (?uji=panggung).
// Tidak muncul di menu anak. Setiap tokoh bisa disentuh untuk mengulang gerakannya.
const { unit, sky, text } = __req("src/core/ui.js");
const { rig } = __req("src/core/anim.js");
const { drawHat } = __req("src/core/hats.js");
const { params } = __req("src/core/testbot.js");

const MOVES = [
  ["Diam", k => {}],
  ["Lari", k => k.setPose("run", 1)],
  ["Lompat", k => k.jump(k.rigH * 0.3), 1500],
  ["Bersorak", k => { k.setFace("happy"); k.setPose("cheer"); }],
  ["Melambai", k => { k.setFace("happy"); k.poseFor("wave", 1600); }, 2200],
  ["Tersandung", k => { k.rest("oops"); k.react("oops"); }, 2200],
  ["Kaget", k => { k.rest("wow"); k.react("wow"); }, 1800],
  ["Senang", k => k.react("happy"), 2200],
  ["Menang", k => k.react("win"), 4200],
  ["Siap lari", k => { k.setFace("happy"); k.setPose("ready", 1); }],
  ["Menari", k => { k.discoSide = -(k.discoSide || 1); k.poseFor("disco", 600); }, 700],
  ["Tidak", k => { k.rest("no"); k.react("no"); }, 1800]
];

class Panggung extends Phaser.Scene {
  constructor(){ super("panggung"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    sky(this, 0x8ED8FF, 0xE6F7FF);
    const cols = landscape ? 6 : 3, rows = Math.ceil(MOVES.length / cols);
    const cw = W / cols, ch = (H - U * 6) / rows, h = Math.min(ch * 0.62, cw * 1.1);
    MOVES.forEach(([name, act, every], i) => {
      const x = cw * (i % cols + 0.5), y = U * 6 + ch * (Math.floor(i / cols) + 0.78);
      this.add.ellipse(x, y + U * 0.3, h * 0.5, U * 1.8, 0x000000, 0.15);
      const k = rig(this, params.get("tokoh") === "mars" ? "mars" : "kid", x, y, h).hitArea();
      // ?topi=semua: setiap tokoh memakai topi berbeda (untuk memeriksa letak topi).
      if (params.get("topi") === "semua") k.setHat(drawHat(this, i % 8));
      k.fidget = i === 0;
      text(this, x, y + U * 3.5, name, U * 3.6);
      const go = () => act(k);
      k.on("pointerdown", go);
      this.time.delayedCall(400 + i * 120, go);
      if (every) this.time.addEvent({ delay: every, loop: true, startAt: 0, callback: go });
    });
    text(this, W / 2, U * 3, "Panggung Super L", U * 5, "#FF8A1F");
  }
}

Object.defineProperties(__exp, { Panggung: { get: () => Panggung, enumerable: true } });
},
"src/scenes/bos.js": function(__exp, __req){
// Bos mini bergiliran: Awan Cemberut, Raja Nyamuk, Robot Karat (lihat core/bosses.js). Satu bos baru setiap 20 bintang.
// Setiap pertarungan punya tiga fase yang memakai gerakan game lain, dan tidak pernah ada kalah:
//   1. Gelitik: ketuk bos, pahlawan melempar bintang (seperti Lempar Bola) sampai bos tertawa.
//   2. Perisai: bos bersembunyi di gelembung; ketuk "peluru"-nya (tetes, nyamuk kecil, mur) seperti Tepuk Nyamuk untuk memecahkan gelembung.
//   3. Titik bintang: titik bersinar muncul di badan bos dan pindah-pindah; ketuk titiknya tepat waktu (seperti Petak Umpet).
// Peluru yang mengenai pahlawan hanya membuatnya basah atau kaget. Bos yang kembali lagi menjadi sedikit lebih kuat.
const { unit, sky, fit, COLOR, burst, onResize, text, hintHand } = __req("src/core/ui.js");
const { sfx, speak, pick, startMusic } = __req("src/core/audio.js");
const { data, saveNow } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, impact, ring, sparkle, grass } = __req("src/core/anim.js");
const { heroType, buddyType, heroShort, isKidHero } = __req("src/core/hero.js");
const { wearHat, HATS, setWorn, drawHat } = __req("src/core/hats.js");
const { CAPES, setCape } = __req("src/core/capes.js");
const { confettiRain, popper, rocket, bloom } = __req("src/core/party.js");
const { homeButton } = __req("src/core/round.js");
const { BOSSES, bossKind, makeBoss, projectile, lerpCol } = __req("src/core/bosses.js");

const L = 0x2B2350;
// Kotak sentuh tiap bos (dikali S): setengah lebar, setengah tinggi, geser y. Dibuat longgar untuk jari kecil.
const BOX = { awan: [0.58, 0.38, 0], nyamuk: [0.56, 0.36, -0.02], robot: [0.5, 0.48, 0] };
// Tempat titik bintang fase 3 (dikali S), di atas badan bos.
const SPOTS = {
  awan: [[-0.3, -0.05], [0.28, -0.08], [0, -0.2], [-0.12, 0.12], [0.16, 0.1], [0.38, 0.06]],
  nyamuk: [[-0.17, -0.1], [0.26, 0.05], [0.02, 0.02], [-0.3, 0.02], [0.38, 0.08], [0.1, -0.08]],
  robot: [[0, -0.24], [-0.2, 0.15], [0.2, 0.15], [0, 0.28], [-0.37, 0.13], [0.37, 0.13]]
};

class Bos extends Phaser.Scene {
  constructor(){ super("bos"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game), mode = d.settings.mode || "biasa";
    wipeIn(this); startMusic();
    this.done = false; this.hits = 0; this.popped = 0; this.wet = 0; this.drops = []; this.__bot = null; this.leaving = false; this.canLeave = false;
    this.phase = 1; this.got = 0; this.spot = null; this.bubble = null; this.cracks = 0; this.spotMiss = 0;
    const lvl = this.lvl = d.boss || 0;
    const kind = this.kind = bossKind(lvl), B = this.B = BOSSES[kind];
    const round = Math.floor(lvl / BOSSES.length); // berapa kali bos ini sudah kembali
    const mk = { kecil: 0.7, biasa: 1, jagoan: 1.35 }[mode] || 1;
    const maxHp = Math.round((mode === "kecil" ? 6 : mode === "jagoan" ? 12 : 8) + lvl * (mode === "kecil" ? 0.6 : 1.2));
    this.p1 = Math.max(3, Math.round(maxHp * 0.45));
    this.p3 = Math.max(3, maxHp - this.p1);
    this.shieldNeed = (mode === "kecil" ? 3 : mode === "jagoan" ? 7 : 5) + Math.min(3, round);
    this.total = this.p1 + this.shieldNeed + this.p3;
    this.spotMs = Math.max(1300, (mode === "kecil" ? 3600 : mode === "jagoan" ? 2000 : 2700) - round * 250);
    this.dropEvery = Math.max(550, (mode === "kecil" ? 2300 : mode === "jagoan" ? 1150 : 1600) - lvl * 60);
    this.dropSpeed = U * (24 + Math.min(6, lvl) * 2) * mk;

    // Langit muram yang pelan-pelan cerah saat bos tertawa. Warnanya mengikuti bos.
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
    const boss = this.cloud = makeBoss(this, kind, S).setPosition(W / 2, this.cloudY).setDepth(10);
    boss.setScale(0.1);
    this.tweens.add({ targets: boss, scale: 1, duration: 700, ease: "Back.easeOut", delay: 300 });
    this.t = 0; this.angry = 0;

    // Meteran ceria: pelangi yang terisi setiap kali bos tertawa, dengan tiga bulatan fase di depannya.
    this.meter = this.add.graphics().setDepth(60);
    this.mw = Math.min(W * 0.5, U * 62); this.mx = W / 2 - this.mw / 2 + U * 5; this.my = U * 9;
    this.sunIcon = fit(this.add.image(this.mx + this.mw + U * 4, this.my, "sun"), U * 9).setDepth(61);
    this.drawMeter();

    homeButton(this, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });

    this.input.on("pointerdown", (p, objs) => { if (!objs.length) this.tap(p.x, p.y); });
    this.time.delayedCall(600, () => speak(round ? `${B.name} datang lagi, lebih kuat! Ketuk dia, lempar bintang supaya dia tertawa!` : B.intro));
    this.hand = hintHand(this, U).setPosition(W / 2 + U * 4, this.cloudY + U * 4).setDepth(70);
    this.setRain(this.dropEvery);
    onResize(this, () => this.scene.restart());
  }

  setRain(ms){
    if (this.dropTimer) this.dropTimer.remove();
    this.dropTimer = this.time.addEvent({ delay: ms, loop: true, callback: () => this.drop() });
  }

  paintSky(t){
    const { W, H } = unit(this), g = this.skyG, B = this.B;
    g.clear();
    // Pita-pita warna (gradasi buatan sendiri, supaya juga tampil di HP yang memakai kanvas biasa).
    const top = lerpCol(B.sky[0], 0x8ED8FF, t), bot = lerpCol(B.sky[1], 0xFFF4E0, t), n = 16;
    for (let i = 0; i < n; i++){ g.fillStyle(lerpCol(top, bot, i / (n - 1)), 1); g.fillRect(0, H * i / n, W, H / n + 1); }
  }

  drawMeter(){
    const { U } = unit(this), g = this.meter, k = this.got / this.total, h = U * 5;
    g.clear();
    g.fillStyle(0xffffff, 0.9); g.fillRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
    const cols = [0xFF5A5A, 0xFF8A1F, 0xFFD23F, 0x7ED36B, 0x5BC0F8, 0xA879F0];
    const fw = this.mw * k;
    if (fw > 1){
      const seg = this.mw / cols.length;
      cols.forEach((col, i) => { const x0 = this.mx + i * seg, w = Math.min(seg, fw - i * seg); if (w > 0){ g.fillStyle(col, 1); g.fillRect(x0, this.my - h / 2 + U * 0.5, w, h - U); } });
    }
    g.lineStyle(U * 0.6, L, 1); g.strokeRoundedRect(this.mx, this.my - h / 2, this.mw, h, h / 2);
    // Tiga bulatan fase: yang sudah lewat hijau bercentang, yang sekarang kuning besar.
    for (let i = 0; i < 3; i++){
      const x = this.mx - U * 14 + i * U * 4.6, now = i + 1 === this.phase, past = i + 1 < this.phase || this.done;
      const r = U * (now ? 1.9 : 1.4);
      g.fillStyle(past ? COLOR.hijau : now ? COLOR.kuning : 0xffffff, 1); g.fillCircle(x, this.my, r);
      g.lineStyle(U * 0.45, L, 1); g.strokeCircle(x, this.my, r);
    }
  }

  update(time, delta){
    if (!this.cloud) return;
    const { W, U } = unit(this), dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const c = this.cloud;
    if (!this.done){
      const sp = (this.phase === 2 ? 0.45 : 0.55) + Math.min(6, this.lvl) * 0.05 + (this.got / this.total) * 0.35;
      const swing = this.phase === 3 ? 0.75 : 1;
      c.x = W / 2 + Math.sin(this.t * sp) * (W / 2 - this.S * 0.64) * swing + (this.angry > 0 ? Math.sin(this.t * 60) * U * 1.2 : 0);
      c.y = this.cloudY + Math.sin(this.t * 1.7) * U * 2.5;
      c.angle = Math.sin(this.t * sp) * -4;
      if (this.angry > 0) this.angry -= dt;
      if (this.hand) this.hand.setPosition(c.x + U * 4, c.y + U * 4);
    }
    // Peluru jatuh; yang mengenai pahlawan membuatnya basah atau kaget, yang jatuh ke tanah jadi bunga kecil.
    const hero = this.hero, top = hero.y - hero.rigH * 0.85;
    for (const dr of this.drops){
      if (!dr.active) continue;
      dr.y += dr.vy * dt; dr.x += dr.vx * dt;
      if (dr.wobble){ dr.age = (dr.age || 0) + dt; dr.x += Math.sin(dr.age * 7) * U * 12 * dt; dr.flipX = Math.cos(dr.age * 7) < 0; dr.list[0].setFlipX(dr.flipX); }
      if (dr.spin) dr.angle += 260 * dt;
      if (dr.y > top && Math.abs(dr.x - hero.x) < hero.rigH * 0.28){ this.splash(dr, true); continue; }
      if (dr.y > this.groundY + U * 2) this.splash(dr, false);
    }
    this.drops = this.drops.filter(x => x.active);
  }

  drop(){
    if (this.done || !this.cloud) return;
    const { U } = unit(this), c = this.cloud;
    const x = c.x + (Math.random() - 0.5) * this.S * 0.7, y = c.y + this.S * (this.B.key === "robot" ? 0.3 : 0.2);
    const dr = projectile(this, this.B.proj, x, y, U).setDepth(15);
    dr.setScale(0.2);
    this.tweens.add({ targets: dr, scale: 1.25, duration: 200, ease: "Back.easeOut" });
    // Sebagian peluru membidik pahlawan, supaya anak terdorong mengetuknya.
    const aim = Math.random() < 0.55 ? this.hero.x : x;
    const sp = this.dropSpeed * (dr.wobble ? 0.7 : 1) * (this.phase === 2 ? 0.85 : 1);
    const fall = (this.groundY - y) / sp;
    dr.vy = sp; dr.vx = (aim - x) / Math.max(0.6, fall) * 0.8;
    if (this.B.proj === "mosquito") sfx.buzz && sfx.buzz();
    this.drops.push(dr);
  }

  splash(dr, onHero){
    const { U } = unit(this);
    const col = this.B.proj === "drop" ? 0x8ED8FF : this.B.proj === "nut" ? 0xC9CFDA : 0xC8A8F0;
    for (let i = 0; i < 5; i++){
      const p = this.add.circle(dr.x, dr.y, U * 0.8, col).setDepth(16);
      this.tweens.add({ targets: p, x: p.x + (i - 2) * U * 2.2, y: p.y - U * (2 + Math.random() * 3), alpha: 0, duration: 380, ease: "Quad.easeOut", onComplete: () => p.destroy() });
    }
    if (onHero){
      this.wet++;
      (this.B.proj === "drop" ? sfx.splash : this.B.proj === "nut" ? sfx.boing : sfx.eek)();
      this.hero.react("oops");
      if (this.wet % 3 === 1) speak(this.B.proj === "drop" ? pick(["Brrr, basah!", "Aduh, kena hujan!", "Ketuk tetes hujannya!"])
        : this.B.proj === "nut" ? pick(["Aduh, kena baut!", "Tuing! Ketuk murnya!"]) : pick(["Nguing! Geli!", "Tangkap nyamuk kecilnya!"]));
    } else if (Math.random() < 0.5) bloom(this, dr.x, this.groundY + U * 4, Phaser.Utils.Array.GetRandom([COLOR.merahMuda, COLOR.kuning, COLOR.ungu]), { depth: 3 });
    dr.destroy();
  }

  inBoss(x, y){
    const c = this.cloud, [bw, bh, by] = BOX[this.B.key];
    return Math.abs(x - c.x) < this.S * bw && Math.abs(y - (c.y + this.S * by)) < this.S * bh;
  }

  spotPos(){
    if (!this.spot) return null;
    const m = this.spot.getWorldTransformMatrix();
    return { x: m.tx, y: m.ty };
  }

  tap(x, y){
    if (this.done){ if (this.canLeave && !this.leaving){ this.leaving = true; goTo(this, "city"); } return; }
    const { U } = unit(this);
    // Peluru dulu (lebih kecil, butuh ketukan tepat), lalu bos.
    let best = null, bd = U * 9;
    for (const dr of this.drops){ const dd = Math.hypot(dr.x - x, dr.y - y); if (dd < bd){ bd = dd; best = dr; } }
    if (best){ this.pop(best); return; }
    if (this.phase === 3){
      const sp = this.spotPos();
      if (sp && Math.hypot(sp.x - x, sp.y - y) < Math.max(U * 10, this.S * 0.16)){ this.throwStar(sp.x, sp.y); return; }
      if (this.inBoss(x, y)) return this.missSpot(x, y);
    } else if (this.inBoss(x, y)){
      if (this.phase === 2) return this.bounce(x, y);
      return this.throwStar(x, y);
    }
    ring(this, x, y, U, 0xffffff, 2);
  }

  pop(dr){
    const { U } = unit(this);
    this.popped++; sfx.pop();
    ring(this, dr.x, dr.y, U, this.B.proj === "drop" ? 0x8ED8FF : 0xFFFFFF, 2.5); burst(this, dr.x, dr.y, U, COLOR.kuning, 5);
    this.drops = this.drops.filter(x => x !== dr); dr.destroy();
    if (this.phase === 2) this.crack();
  }

  // ---------- Fase 2: perisai gelembung ----------
  startShield(){
    if (this.done) return;
    const { U } = unit(this), c = this.cloud, S = this.S, B = this.B;
    this.phase = 2; this.drawMeter();
    c.setMood("angry"); this.angry = 0.8; sfx.whoosh(); sfx.bubble();
    const bub = this.bubble = this.add.container(0, 0);
    const g = this.add.graphics(), r = S * 0.62;
    g.fillStyle(0xBEEBFF, 0.25); g.fillCircle(0, 0, r);
    g.lineStyle(U * 0.9, 0xffffff, 0.85); g.strokeCircle(0, 0, r);
    g.lineStyle(U * 1.4, 0xffffff, 0.7); g.beginPath(); g.arc(0, 0, r * 0.82, Math.PI * 1.15, Math.PI * 1.45, false); g.strokePath();
    g.fillStyle(0xffffff, 0.8); g.fillCircle(-r * 0.5, -r * 0.55, U * 1.6);
    this.crackG = this.add.graphics();
    bub.add([g, this.crackG]); c.add(bub);
    bub.setScale(0.1);
    this.tweens.add({ targets: bub, scale: 1, duration: 500, ease: "Back.easeOut" });
    this.tweens.add({ targets: bub, scaleX: 1.05, scaleY: 0.95, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 500 });
    this.hero.react("wow");
    this.time.delayedCall(400, () => speak(B.phase2));
    this.setRain(Math.max(450, this.dropEvery * 0.55));
    for (let k = 0; k < 3; k++) this.time.delayedCall(300 + k * 220, () => this.drop());
  }

  // Bintang memantul dari gelembung: belum bisa menggelitik, tapi tetap seru (bunyi ting dan kilau).
  bounce(x, y){
    const { U } = unit(this);
    sfx.ding(); ring(this, x, y, U, 0xBEEBFF, 3);
    const t = text(this, x, y - U * 6, "Ting!", U * 5, "#ffffff").setDepth(40).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, y: t.y - U * 6, duration: 300, ease: "Back.easeOut" });
    this.tweens.add({ targets: t, alpha: 0, delay: 450, duration: 300, onComplete: () => t.destroy() });
    if (this.bubble) this.tweens.add({ targets: this.bubble, angle: { from: -6, to: 6 }, duration: 80, yoyo: true, repeat: 1 });
    if (this.scene.isActive() && (this.spotMiss++ % 3 === 0)) speak(`Pecahkan dulu ${this.B.projName}!`);
  }

  crack(){
    const { U } = unit(this), S = this.S;
    this.cracks++; this.got++; this.drawMeter();
    this.cloud.setTint(this.got / this.total * 0.85); this.paintSky(this.got / this.total * 0.6);
    // Retakan baru di gelembung.
    const a = Math.random() * Math.PI * 2, r = S * 0.62, g = this.crackG;
    g.lineStyle(U * 0.6, 0xffffff, 1);
    const x0 = Math.cos(a) * r, y0 = Math.sin(a) * r;
    g.beginPath(); g.moveTo(x0, y0);
    for (let k = 1; k <= 3; k++){ const rr = r * (1 - k * 0.14), aa = a + (k % 2 ? 0.18 : -0.18); g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    g.strokePath();
    if (this.bubble) this.tweens.add({ targets: this.bubble, alpha: { from: 0.5, to: 1 }, duration: 160 });
    if (this.cracks >= this.shieldNeed) this.breakShield();
  }

  breakShield(){
    const { U } = unit(this), c = this.cloud;
    const bub = this.bubble; this.bubble = null;
    if (bub){
      this.tweens.killTweensOf(bub);
      for (let i = 0; i < 12; i++){
        const a = i / 12 * Math.PI * 2, p = this.add.circle(c.x + Math.cos(a) * this.S * 0.6, c.y + Math.sin(a) * this.S * 0.6, U * 1.3, 0xDDF3FF).setDepth(30);
        this.tweens.add({ targets: p, x: p.x + Math.cos(a) * U * 14, y: p.y + Math.sin(a) * U * 14, alpha: 0, scale: 0.3, duration: 600, ease: "Quad.easeOut", onComplete: () => p.destroy() });
      }
      bub.destroy();
    }
    sfx.pop(); sfx.cheer(); burst(this, c.x, c.y, U, COLOR.biru, 12);
    c.setMood("ouch");
    this.tweens.add({ targets: c, angle: 360, duration: 700, ease: "Cubic.easeOut", onComplete: () => { c.angle = 0; } });
    this.hero.react("happy"); this.buddy.react("happy");
    speak("Gelembungnya pecah!");
    this.setRain(this.dropEvery * 1.4);
    this.time.delayedCall(900, () => this.startSpots());
  }

  // ---------- Fase 3: titik bintang bersinar ----------
  startSpots(){
    if (this.done) return;
    const { U } = unit(this), c = this.cloud;
    this.phase = 3; this.drawMeter();
    c.setMood("grumpy");
    const sp = this.spot = this.add.container(0, 0);
    const glow = this.add.circle(0, 0, this.S * 0.11, 0xFFF4A0, 0.55);
    const st = this.add.star(0, 0, 5, this.S * 0.04, this.S * 0.085, COLOR.kuning).setStrokeStyle(U * 0.5, L);
    sp.add([glow, st]); c.add(sp);
    this.tweens.add({ targets: glow, scale: 1.35, alpha: 0.2, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: st, angle: 360, duration: 2400, repeat: -1 });
    this.spotIdx = -1;
    this.moveSpot(true);
    this.time.delayedCall(300, () => speak(this.B.phase3));
  }

  moveSpot(first){
    if (!this.spot || this.done) return;
    const list = SPOTS[this.B.key];
    let i; do { i = Math.floor(Math.random() * list.length); } while (i === this.spotIdx && list.length > 1);
    this.spotIdx = i;
    const [x, y] = list[i], sp = this.spot;
    if (!first) sfx.tick();
    sp.setPosition(this.S * x, this.S * y).setScale(0.2);
    this.tweens.add({ targets: sp, scale: 1, duration: 260, ease: "Back.easeOut" });
    if (this.spotTimer) this.spotTimer.remove();
    this.spotTimer = this.time.delayedCall(this.spotMs, () => this.moveSpot(false));
  }

  missSpot(x, y){
    const { U } = unit(this);
    sfx.soft(); ring(this, x, y, U, 0xFFF4A0, 2);
    if (this.spot) this.tweens.add({ targets: this.spot, scale: 1.6, duration: 150, yoyo: true });
    if (this.spotMiss++ % 3 === 0) speak("Ketuk bintangnya yang bersinar!");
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
    const o = { k: 0 }, phase = this.phase;
    if (phase === 3 && this.spotTimer){ this.spotTimer.remove(); this.spotTimer = null; } // titik menunggu bintangnya tiba
    this.tweens.add({ targets: o, k: 1, duration: 260, ease: "Quad.easeIn", onUpdate: () => { const p = curve.getPoint(o.k); st.setPosition(p.x, p.y); st.angle += 25; },
      onComplete: () => { trail.remove(); st.destroy(); this.hit(tx, ty, phase); } });
  }

  hit(x, y, phase){
    if (this.done || phase !== this.phase) return;
    const { U } = unit(this), c = this.cloud;
    impact(this, x, y, U); sparkle(this, { x, y: y + U * 12, rigH: U * 14, depth: 20 }, 5);
    this.hits++; this.got++;
    c.setTint(this.got / this.total * 0.85);
    this.paintSky(this.got / this.total * 0.6);
    this.drawMeter();
    this.tweens.killTweensOf(c.body);
    this.tweens.add({ targets: c.body, scaleX: 1.12, scaleY: 0.86, duration: 90, yoyo: true, ease: "Quad.easeOut" });
    const was = c.mood();
    c.setMood("ouch");
    (this.hits % 2 ? sfx.giggle : sfx.boing)();
    const t = text(this, c.x, Math.max(this.my + U * 9, c.y - this.S * 0.4), pick(this.B.hit), U * 6, "#FFD23F").setDepth(40).setScale(0.3);
    this.tweens.add({ targets: t, scale: 1, duration: 160, ease: "Back.easeOut" });
    this.tweens.add({ targets: t, y: t.y - U * 8, alpha: 0, delay: 450, duration: 500, onComplete: () => t.destroy() });
    if (phase === 1){
      if (this.hits >= this.p1) return this.time.delayedCall(450, () => this.startShield());
      this.time.delayedCall(320, () => { if (!this.done && c.mood() === "ouch") c.setMood(was === "angry" && this.angry > 0 ? "angry" : "grumpy"); });
      if (this.hits % 3 === 0) this.time.delayedCall(350, () => this.tantrum());
    } else {
      if (this.got >= this.total) return this.win();
      this.time.delayedCall(320, () => { if (!this.done && c.mood() === "ouch") c.setMood("grumpy"); });
      this.time.delayedCall(260, () => this.moveSpot(false));
    }
  }

  // Bos merajuk: bergetar, kilat lembut menyambar jauh dari pahlawan, lalu peluru turun lebih banyak sebentar.
  tantrum(){
    if (this.done || this.phase !== 1) return;
    const { W, H, U } = unit(this), c = this.cloud;
    c.setMood("angry"); this.angry = 1.1; sfx.thud();
    const flash = this.add.rectangle(0, 0, W, H, 0xffffff, 0.35).setOrigin(0).setDepth(50);
    this.tweens.add({ targets: flash, alpha: 0, duration: 380, onComplete: () => flash.destroy() });
    const bx = this.hero.x < W / 2 ? W * (0.75 + Math.random() * 0.15) : W * (0.1 + Math.random() * 0.15);
    const bolt = this.add.graphics().setDepth(12);
    bolt.lineStyle(U * 2, this.B.key === "nyamuk" ? COLOR.ungu : COLOR.kuning, 1);
    const pts = [[c.x, c.y + this.S * 0.2]];
    for (let k = 1; k <= 5; k++) pts.push([Phaser.Math.Linear(c.x, bx, k / 5) + (k % 2 ? 1 : -1) * U * 3, Phaser.Math.Linear(c.y + this.S * 0.2, this.groundY, k / 5)]);
    bolt.beginPath(); bolt.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(p => bolt.lineTo(p[0], p[1])); bolt.strokePath();
    sfx.zap();
    this.tweens.add({ targets: bolt, alpha: 0, duration: 420, delay: 120, onComplete: () => bolt.destroy() });
    burst(this, bx, this.groundY, U, COLOR.kuning, 8);
    this.hero.react("wow"); this.buddy.react("wow");
    const n = 3 + Math.min(4, this.lvl);
    for (let k = 0; k < n; k++) this.time.delayedCall(150 + k * 170, () => this.drop());
    if (this.hits === 3) speak(`${this.B.name} merajuk! Ketuk ${this.B.projName}!`);
    this.time.delayedCall(1100, () => { if (!this.done && c.mood() === "angry") c.setMood("grumpy"); });
  }

  win(){
    this.done = true;
    const { W, H, U } = unit(this), c = this.cloud, d = data(this.game), B = this.B;
    if (this.dropTimer){ this.dropTimer.remove(); this.dropTimer = null; }
    if (this.spotTimer){ this.spotTimer.remove(); this.spotTimer = null; }
    if (this.spot){ this.spot.destroy(); this.spot = null; }
    this.drops.forEach(dr => this.pop(dr)); this.drops = [];
    c.setMood("happy"); c.setTint(1); this.paintSky(1); this.drawMeter();
    this.tweens.add({ targets: c, x: W / 2, y: this.cloudY + U * 4, angle: 0, duration: 700, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: c, scale: 1.12, duration: 300, yoyo: true, repeat: 3, delay: 700 });
    // Pelangi melengkung dari balik bos dan matahari muncul.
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
    const lvl = d.boss || 0, first = lvl < BOSSES.length;
    d.boss = lvl + 1;
    speak(`Hore! ${B.name} jadi ${B.friend}! Terima kasih, ${heroShort(this)}!`);
    if (first) this.reward(lvl);
    saveNow(this.game);
    this.time.delayedCall(2600, () => { this.canLeave = true; });
    this.time.delayedCall(first ? 7500 : 6000, () => { if (!this.leaving){ this.leaving = true; goTo(this, "city"); } });
  }

  // Hadiah pertama kali mengalahkan setiap bos: mahkota (Awan), jubah emas (Raja Nyamuk), jubah pelangi (Robot Karat).
  // Hadiahnya terbang dari bos ke pahlawan dan langsung dipakai.
  reward(lvl){
    const { U } = unit(this), c = this.cloud, hero = this.hero;
    let item, line;
    if (lvl === 0){
      const ci = HATS.findIndex(h => h.boss);
      setWorn(this.game, ci);
      item = drawHat(this, ci).setScale(U * 0.12); line = "Kamu dapat mahkota raja!";
    } else {
      const key = lvl === 1 ? "emas" : "pelangi", ci = CAPES.findIndex(k => k.key === key);
      setCape(this.game, ci);
      const tex = (heroType(this) === "kid" ? "kidCape_" : "marsCape_") + key;
      item = fit(this.add.image(0, 0, tex), U * 10); line = `Kamu dapat ${CAPES[ci].name}!`;
    }
    const s0 = item.scale;
    item.setDepth(45).setPosition(c.x, c.y).setScale(s0 * 0.5);
    this.tweens.add({ targets: item, scale: s0 * 1.8, angle: 360, duration: 600, delay: 1400, ease: "Back.easeOut" });
    this.tweens.add({ targets: item, x: hero.x, y: hero.y - hero.rigH * (lvl === 0 ? 1.05 : 0.55), scale: lvl === 0 ? hero.base : s0, angle: 720, duration: 700, delay: 2300, ease: "Quad.easeIn",
      onComplete: () => { item.destroy(); wearHat(this, hero); sparkle(this, hero, 10, true); sfx.ding(); speak(line); } });
  }

  ujiStatus(){ return `bos ${this.B.key} fase=${this.phase} dapat=${this.got}/${this.total} lvl=${this.lvl} gelitik=${this.hits} pecah=${this.popped} basah=${this.wet} selesai=${this.done}`; }
  ujiBot(){
    if (this.__bot) return;
    this.__bot = this.time.addEvent({ delay: 600, loop: true, callback: () => {
      if (this.done) return;
      const dr = this.drops.find(x => x.y > this.cloud.y + this.S * 0.3);
      if (dr && (this.phase === 2 || Math.random() < 0.6)) return this.tap(dr.x, dr.y);
      if (this.phase === 3){ const sp = this.spotPos(); if (sp && Math.random() < 0.8) return this.tap(sp.x, sp.y); }
      if (this.phase !== 2) this.tap(this.cloud.x + (Math.random() - 0.5) * this.S * 0.3, this.cloud.y);
    }});
  }
}

Object.defineProperties(__exp, { Bos: { get: () => Bos, enumerable: true } });
},
"src/core/gcache.js": function(__exp, __req){
// Simpan gambar Graphics yang diam menjadi tekstur, supaya HP tidak menggambar ulang ribuan bentuk setiap bingkai.
// Phaser menggambar ulang setiap Graphics di setiap bingkai (jalan pasir kota saja berisi ribuan lingkaran).
// Graphics yang isinya tidak berubah selama 20 bingkai dipotret sekali ke tekstur, lalu ditampilkan sebagai gambar biasa
// dengan posisi, skala, putaran, dan transparansi yang sama, jadi tween dan wadah tetap bekerja seperti biasa.
// Begitu kodenya menggambar ulang (clear atau perintah baru), potretnya dibuang dan Graphics digambar biasa lagi.
// Graphics yang terus-menerus digambar ulang (animasi per bingkai) tidak pernah dipotret.

const MIN_CMDS = 40;      // Graphics kecil murah digambar; tidak perlu dipotret.
const STABLE = 20;        // bingkai tanpa perubahan sebelum dipotret
const MAX_REBAKE = 3;     // lebih sering berubah dari ini: dianggap animasi, berhenti dipotret
const PER_FRAME = 8;      // paling banyak dipotret per bingkai, supaya tidak tersendat

let OFF = false, N = 0;
const stats = { baked: 0, dropped: 0, skipped: 0 };
const gcacheStats = () => ({ ...stats, off: OFF });

// Batas gambar (koordinat lokal) dari daftar perintah. null bila ada perintah yang tidak bisa dihitung.
function bounds(cb){
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, lw = 0;
  const pt = (x, y, r = 0) => { if (x - r < x0) x0 = x - r; if (y - r < y0) y0 = y - r; if (x + r > x1) x1 = x + r; if (y + r > y1) y1 = y + r; };
  for (let i = 0; i < cb.length;){
    const c = cb[i++];
    switch (c){
      case 0: pt(cb[i], cb[i + 1], cb[i + 2]); i += 7; break;                       // ARC
      case 1: case 2: case 8: case 9: break;                                         // BEGIN, CLOSE, FILL, STROKE
      case 3: pt(cb[i], cb[i + 1]); pt(cb[i] + cb[i + 2], cb[i + 1] + cb[i + 3]); i += 4; break; // FILL_RECT
      case 4: case 5: pt(cb[i], cb[i + 1]); i += 2; break;                          // LINE_TO, MOVE_TO
      case 6: lw = Math.max(lw, cb[i]); i += 3; break;                              // LINE_STYLE
      case 7: i += 2; break;                                                         // FILL_STYLE
      case 10: case 11: pt(cb[i], cb[i + 1]); pt(cb[i + 2], cb[i + 3]); pt(cb[i + 4], cb[i + 5]); i += 6; break; // TRIANGLES
      case 21: i += 8; break;                                                        // GRADIENT_FILL
      case 22: i += 6; break;                                                        // GRADIENT_LINE
      default: return null;                                                          // SAVE, TRANSLATE, SCALE, ROTATE...
    }
  }
  if (!isFinite(x0)) return null;
  const p = lw / 2 + 2;
  return { x: Math.floor(x0 - p), y: Math.floor(y0 - p), w: Math.ceil(x1 - x0 + p * 2) + 1, h: Math.ceil(y1 - y0 + p * 2) + 1 };
}

function drop(g){
  const c = g.__gc; if (!c) return;
  g.__gc = null; stats.dropped++;
  c.img.destroy();
  if (c.game.textures.exists(c.key)) c.game.textures.remove(c.key);
}

function bake(g, game){
  g.__queued = false;
  if (!g.active || g.__gc || g.__noCache || g.__len !== g.commandBuffer.length) return;
  let b = bounds(g.commandBuffer);
  const W = game.scale.width, H = game.scale.height;
  // Latar yang diam di layar (tidak di wadah, tidak bergerak): bagian di luar layar tidak pernah terlihat, jadi dipotong.
  if (b && !g.parentContainer && g.scaleX === 1 && g.scaleY === 1 && g.rotation === 0 && !g.scene.tweens.isTweening(g)){
    const x0 = Math.max(b.x, -g.x - 2), y0 = Math.max(b.y, -g.y - 2), x1 = Math.min(b.x + b.w, W - g.x + 2), y1 = Math.min(b.y + b.h, H - g.y + 2);
    b = x1 > x0 && y1 > y0 ? { x: Math.floor(x0), y: Math.floor(y0), w: Math.ceil(x1 - x0), h: Math.ceil(y1 - y0) } : null;
  }
  if (!b || b.w < 2 || b.h < 2 || b.w > 4096 || b.h > 4096 || b.w * b.h > W * H * 1.3){ g.__noCache = true; stats.skipped++; return; }
  const key = "gc_" + (N++);
  const dt = game.textures.addDynamicTexture(key, b.w, b.h);
  if (!dt){ g.__noCache = true; return; }
  // Potret dengan skala 1, tanpa putaran dan transparansi: wadah dan tween menerapkannya nanti seperti biasa.
  const keep = { sx: g.scaleX, sy: g.scaleY, r: g.rotation, a: g.alpha, v: g.visible };
  g.scaleX = 1; g.scaleY = 1; g.rotation = 0; g.alpha = 1; g.visible = true; g.__baking = true;
  try { dt.draw(g, -b.x, -b.y); } finally {
    g.__baking = false; g.scaleX = keep.sx; g.scaleY = keep.sy; g.rotation = keep.r; g.alpha = keep.a; g.visible = keep.v;
  }
  const img = new Phaser.GameObjects.Image(g.scene, 0, 0, key);
  img.setDisplayOrigin(-b.x, -b.y);
  g.__gc = { img, key, game, len: g.commandBuffer.length };
  g.__bakes = (g.__bakes || 0) + 1;
  stats.baked++;
}

function sync(g, img){
  img.x = g.x; img.y = g.y; img.scaleX = g.scaleX; img.scaleY = g.scaleY; img.rotation = g.rotation;
  img.alpha = g.alpha; img.blendMode = g.blendMode; img.scrollFactorX = g.scrollFactorX; img.scrollFactorY = g.scrollFactorY;
}

// Dipasang sekali, sebelum game dibuat.
function installGraphicsCache(game, off){
  OFF = !!off;
  const P = Phaser.GameObjects.Graphics.prototype;
  const rW = P.renderWebGL, rC = P.renderCanvas, clear = P.clear, destroy = P.destroy, mask = P.createGeometryMask;
  const queue = [];
  const watch = g => {
    if (OFF || g.__noCache || g.__baking) return;
    const len = g.commandBuffer.length;
    if (len < MIN_CMDS){ g.__stable = 0; g.__len = len; return; }
    if (len !== g.__len){ g.__len = len; g.__stable = 0; return; }
    if (++g.__stable === STABLE && !g.__queued){ g.__queued = true; queue.push(g); }
  };
  const fresh = g => { const c = g.__gc; if (c && c.len !== g.commandBuffer.length){ drop(g); g.__stable = 0; g.__len = -1; return null; } return c; };
  P.renderWebGL = function(renderer, src, camera, parentMatrix){
    const c = !src.__baking && fresh(src);
    if (!c){ watch(src); return rW.call(this, renderer, src, camera, parentMatrix); }
    try {
      sync(src, c.img);
      c.img.pipeline.batchSprite(c.img, camera, parentMatrix);
      camera.addToRenderList(src);
    } catch (e){ OFF = true; drop(src); src.__noCache = true; return rW.call(this, renderer, src, camera, parentMatrix); }
  };
  P.renderCanvas = function(renderer, src, camera, parentMatrix){
    const c = !src.__baking && fresh(src);
    if (!c){ watch(src); return rC.call(this, renderer, src, camera, parentMatrix); }
    try {
      sync(src, c.img);
      renderer.batchSprite(c.img, c.img.frame, camera, parentMatrix);
      camera.addToRenderList(src);
    } catch (e){ OFF = true; drop(src); src.__noCache = true; return rC.call(this, renderer, src, camera, parentMatrix); }
  };
  P.clear = function(){
    if (this.__gc){ drop(this); if ((this.__bakes || 0) >= MAX_REBAKE) this.__noCache = true; }
    this.__stable = 0; this.__len = -1;
    return clear.call(this);
  };
  P.destroy = function(fromScene){ drop(this); this.__noCache = true; return destroy.call(this, fromScene); };
  // Graphics yang dipakai sebagai topeng harus digambar sebagai bentuk asli.
  P.createGeometryMask = function(){ this.__noCache = true; return mask.apply(this, arguments); };
  // Potret dibuat di luar proses menggambar (setelah update), supaya tidak mengganggu bingkai yang sedang digambar.
  game.events.on("poststep", () => {
    if (!queue.length) return;
    for (let k = 0; k < PER_FRAME && queue.length; k++){
      const g = queue.shift();
      try { bake(g, game); } catch (e){ g.__noCache = true; stats.skipped++; }
    }
  });
}
function setGraphicsCache(on){ OFF = !on; }

Object.defineProperties(__exp, { gcacheStats: { get: () => gcacheStats, enumerable: true }, installGraphicsCache: { get: () => installGraphicsCache, enumerable: true }, setGraphicsCache: { get: () => setGraphicsCache, enumerable: true } });
}
};
const __cache = {};
function __req(id){ if (!__cache[id]){ __cache[id] = {}; __defs[id](__cache[id], __req); } return __cache[id]; }
__req("src/main.js");
})();
