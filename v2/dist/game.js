// Dibuat otomatis oleh tools/bundle.mjs dari src/. Jangan diubah langsung.
(function(){ "use strict";
const __defs = {
"src/main.js": function(__exp, __req){
// Super Mars 2.0 (prototipe). Titik masuk: menyiapkan Phaser dan semua layar.
const { Boot } = __req("src/scenes/boot.js");
const { Title } = __req("src/scenes/title.js");
const { City } = __req("src/scenes/city.js");
const { Celebrate } = __req("src/scenes/celebrate.js");
const { Nyamuk } = __req("src/missions/nyamuk.js");
const { Bola } = __req("src/missions/bola.js");
const { setup: setupUji } = __req("src/core/testbot.js");
const { unlock, startMusic, stopMusic, isMusicWanted } = __req("src/core/audio.js");

// Kanvas digambar dengan kerapatan piksel layar (maksimal 2x) supaya tajam tapi tetap ringan di HP menengah.
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const size = () => ({ w: Math.max(320, window.innerWidth), h: Math.max(320, window.innerHeight) });
const s = size();

const game = new Phaser.Game({
  type: Phaser.AUTO,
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
  scene: [Boot, Title, City, Nyamuk, Bola, Celebrate]
});

let t = null;
window.addEventListener("resize", () => {
  clearTimeout(t);
  t = setTimeout(() => { const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); }, 120);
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
setupUji(game);

Object.defineProperties(__exp, {  });
},
"src/scenes/boot.js": function(__exp, __req){
const { loadArt } = __req("src/core/art.js");
const { load } = __req("src/core/save.js");
const { text, unit } = __req("src/core/ui.js");
const { UJI, params } = __req("src/core/testbot.js");

class Boot extends Phaser.Scene {
  constructor(){ super("boot"); }
  create(){
    const { W, H, U } = unit(this);
    this.cameras.main.setBackgroundColor("#E6F7FF");
    const t = text(this, W / 2, H / 2, "Memuat…", U * 7, "#FF8A1F", "#ffffff");
    this.tweens.add({ targets: t, scale: 1.1, duration: 400, yoyo: true, repeat: -1 });
    this.game.registry.set("save", load());
    this.game.registry.set("sessionStart", Date.now());
    // Tekstur cukup tajam untuk tampilan terbesar yang dipakai (sekitar setengah tinggi layar).
    const scale = Math.max(1, Math.min(3, Math.min(W, H) / 420));
    loadArt(this, scale).then(() => {
      // Mode uji: langsung ke layar tertentu, dengan tingkat dan bintang yang diminta.
      if (UJI){
        const d = this.game.registry.get("save");
        const t = Number(params.get("tier")); if (t) d.tiers.nyamuk = d.tiers.bola = Math.max(1, Math.min(5, t));
        if (params.has("bintang")) d.stars = Number(params.get("bintang")) || 0;
        if (params.get("baru") === "1"){ d.wins.nyamuk = d.wins.bola = 0; }
        if (params.has("menit")) this.game.registry.set("sessionStart", Date.now() - Number(params.get("menit")) * 60000);
        if (UJI === "celebrate") return this.scene.start("celebrate", { mission: "nyamuk", stars: 3, changed: 1, count: 5 });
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

const PALETTE = {
  garis:   "#2B2350",
  oranye:  "#FF8A1F", oranyeMuda: "#FFB347", oranyeTua: "#E0610A",
  kuning:  "#FFD23F",
  biru:    "#2F7BEA", biruMuda: "#8ED8FF", langit: "#E6F7FF",
  hijau:   "#7ED36B", hijauTua: "#4FA84A",
  abu:     "#9AA3B5", abuTua: "#737C92", abuMuda: "#C9CFDA",
  merahMuda: "#FF8FB1",
  krem:    "#FFF4E0"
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

// ---------- Si Kecil, pahlawan cilik ----------
function kid(face){
  return `
  <defs>
    <linearGradient id="kcape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFA640"/><stop offset="1" stop-color="#E0610A"/></linearGradient>
    <radialGradient id="skin" cx="0.4" cy="0.35" r="0.8"><stop offset="0" stop-color="#FFE0C2"/><stop offset="1" stop-color="#F0B98E"/></radialGradient>
  </defs>
  <path d="M50 120 L20 236 Q80 250 140 236 L110 120 Z" fill="url(#kcape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <rect x="48" y="136" width="64" height="70" rx="28" fill="#2F7BEA" stroke="${L}" stroke-width="6"/>
  <circle cx="80" cy="168" r="14" fill="#FFD23F" stroke="${L}" stroke-width="4"/>
  <rect x="54" y="196" width="22" height="40" rx="10" fill="#2B5FC0" stroke="${L}" stroke-width="6"/>
  <rect x="84" y="196" width="22" height="40" rx="10" fill="#2B5FC0" stroke="${L}" stroke-width="6"/>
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
// Mars dan Si Kecil dipecah menjadi beberapa bagian (jubah, ekor, badan, kepala) supaya bisa bernapas,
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
const KID_PARTS = {
  kidCape: part(14, 114, 132, 136, `${KID_DEFS}<path d="M50 120 L20 236 Q80 250 140 236 L110 120 Z" fill="url(#kcape)" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>`),
  kidBody: part(42, 130, 76, 112, `
  <rect x="48" y="136" width="64" height="70" rx="28" fill="#2F7BEA" stroke="${L}" stroke-width="6"/>
  <circle cx="80" cy="168" r="14" fill="#FFD23F" stroke="${L}" stroke-width="4"/>
  <rect x="54" y="196" width="22" height="40" rx="10" fill="#2B5FC0" stroke="${L}" stroke-width="6"/>
  <rect x="84" y="196" width="22" height="40" rx="10" fill="#2B5FC0" stroke="${L}" stroke-width="6"/>`),
  kidHead: kidHeadPart(kidFace), kidHeadBlink: kidHeadPart(kidBlinkFace), kidHeadHappy: kidHeadPart(kidHappyFace)
};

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
  ...MARS_PARTS, ...KID_PARTS,
  ...Object.fromEntries(Object.entries(CRATE_EYES).map(([k, v]) => [k, { w: 64, h: 32, svg: v }]))
};

function svgUrl(key){
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ART[key].svg);
}

// Gambar SVG ke kanvas dengan resolusi tertentu, lalu daftarkan sebagai tekstur Phaser.
// Skala dipilih dari ukuran layar supaya tetap tajam di HP beresolusi tinggi tanpa memboroskan memori.
function loadArt(scene, scale){
  const keys = Object.keys(ART);
  return Promise.all(keys.map(key => new Promise(resolve => {
    if (scene.textures.exists(key)) return resolve();
    const a = ART[key], img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = Math.ceil(a.w * scale); c.height = Math.ceil(a.h * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      scene.textures.addCanvas(key, c);
      resolve();
    };
    img.onerror = () => { console.warn("gambar gagal dimuat:", key); resolve(); };
    img.src = svgUrl(key);
  })));
}

Object.defineProperties(__exp, { PALETTE: { get: () => PALETTE, enumerable: true }, ART: { get: () => ART, enumerable: true }, svgUrl: { get: () => svgUrl, enumerable: true }, loadArt: { get: () => loadArt, enumerable: true } });
},
"src/core/save.js": function(__exp, __req){
// Simpanan progres di perangkat (localStorage). Tidak ada data anak yang dikirim ke mana pun.
const { clamp } = __req("src/core/difficulty.js");

const KEY = "sm2";
const DEFAULTS = () => ({
  v: 1,
  stars: 0,
  tiers: { nyamuk: 1, bola: 1 },
  wins: { nyamuk: 0, bola: 0 },
  track: { nyamuk: { wins: 0, fails: 0 }, bola: { wins: 0, fails: 0 } },
  settings: { sfx: true, music: true, voice: true, english: false }
});

// Bersihkan data apa pun yang dibaca, supaya data rusak tidak membuat game macet.
function sanitize(raw){
  const d = DEFAULTS();
  if (!raw || typeof raw !== "object") return d;
  const n = x => (Number.isFinite(Number(x)) && Number(x) >= 0) ? Math.floor(Number(x)) : 0;
  d.stars = Math.min(n(raw.stars), 99999);
  for (const m of ["nyamuk", "bola"]){
    if (raw.tiers) d.tiers[m] = clamp(raw.tiers[m]);
    if (raw.wins) d.wins[m] = n(raw.wins[m]);
    if (raw.track && raw.track[m]){
      d.track[m].wins = Math.min(n(raw.track[m].wins), 2);
      d.track[m].fails = Math.min(n(raw.track[m].fails), 1);
    }
  }
  if (raw.settings) for (const k of ["sfx", "music", "voice", "english"]) if (typeof raw.settings[k] === "boolean") d.settings[k] = raw.settings[k];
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

Object.defineProperties(__exp, { DEFAULTS: { get: () => DEFAULTS, enumerable: true }, sanitize: { get: () => sanitize, enumerable: true }, load: { get: () => load, enumerable: true }, save: { get: () => save, enumerable: true }, reset: { get: () => reset, enumerable: true }, DECOR_EVERY: { get: () => DECOR_EVERY, enumerable: true }, DECOR: { get: () => DECOR, enumerable: true }, unlockedDecor: { get: () => unlockedDecor, enumerable: true } });
},
"src/core/difficulty.js": function(__exp, __req){
// Tingkat kesulitan adaptif. Murni logika supaya bisa diuji di node.
// Aturan GDD: 3 keberhasilan beruntun -> naik satu tingkat; 2 kegagalan beruntun -> turun satu tingkat.
const MIN_TIER = 1, MAX_TIER = 5;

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

Object.defineProperties(__exp, { MIN_TIER: { get: () => MIN_TIER, enumerable: true }, createTracker: { get: () => createTracker, enumerable: true }, record: { get: () => record, enumerable: true }, clamp: { get: () => clamp, enumerable: true } });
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
  const h = () => { if (timer) timer.remove(); timer = scene.time.delayedCall(250, fn); };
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
  swoosh(){ if (!ok()) return; noise(0.3, 0.18, "bandpass", 700, 1, 0, sfxBus, 2200); tone("sine", 300, 700, 0.25, 0.08); }
};
for (const k of ["plak", "dizzy", "soft", "pop", "tap", "boing", "thud", "giggle", "escape", "land", "chirp", "eek"]){
  const fn = sfx[k];
  sfx[k] = (...a) => { J = 0.93 + Math.random() * 0.14; try { fn(...a); } finally { J = 1; } };
}

// ---------- musik: lagu riang pendek berulang, volume rendah ----------
// Progresi C - G - Am - F, marimba + bas + shaker. 100 BPM, 8 ketukan per bar (seperdelapan).
const BPM = 100, EIGHTH = 60 / BPM / 2;
const CH = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
const MEL = [ // per bar, 8 seperdelapan, 0 = diam
  [72, 0, 76, 0, 79, 76, 74, 0], [74, 0, 71, 0, 74, 76, 74, 0],
  [72, 0, 76, 0, 77, 76, 72, 0], [69, 0, 72, 74, 72, 0, 0, 0]
];
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function marimba(f, t, vol){
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
  o.type = "sine"; o.frequency.value = f; o2.type = "sine"; o2.frequency.value = f * 4;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
  g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(vol * 0.3, t + 0.003); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
  o.connect(g); o2.connect(g2); g.connect(musicBus); g2.connect(musicBus);
  o.start(t); o2.start(t); o.stop(t + 0.55); o2.stop(t + 0.1);
}
function bass(f, t){
  const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = "triangle"; o.frequency.value = f; lp.type = "lowpass"; lp.frequency.value = 500;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + EIGHTH * 1.8);
  o.connect(lp); lp.connect(g); g.connect(musicBus); o.start(t); o.stop(t + EIGHTH * 2);
}
function shaker(t, v){
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = 6000;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random() * 0.5); s.stop(t + 0.07);
}
function schedule(){
  while (nextNote < ctx.currentTime + 0.2){
    const bar = Math.floor(step / 8) % 4, s = step % 8, chord = CH[bar];
    if (s === 0 || s === 4) bass(hz(chord[0] - 24), nextNote);
    if (s === 2 || s === 6) chord.forEach(n => marimba(hz(n), nextNote, 0.08));
    const m = MEL[bar][s]; if (m) marimba(hz(m), nextNote, 0.16);
    shaker(nextNote, s % 2 ? 0.05 : 0.09);
    nextNote += EIGHTH; step++;
  }
}
function startMusic(){
  state.musicOn = true;
  if (!ctx || !state.music || musicTimer) return;
  nextNote = ctx.currentTime + 0.1; step = 0;
  musicTimer = setInterval(schedule, 50);
}
// pause = true: berhenti sementara (aplikasi ditinggal), musik lanjut saat kembali.
function stopMusic(pause){
  if (!pause) state.musicOn = false;
  if (musicTimer){ clearInterval(musicTimer); musicTimer = null; }
}
const isMusicWanted = () => state.musicOn && state.music;
// Musik dikecilkan saat ada suara bicara.
function duck(on){ if (musicBus) musicBus.gain.setTargetAtTime(on ? 0.07 : 0.22, ctx.currentTime, 0.15); }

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

Object.defineProperties(__exp, { unlock: { get: () => unlock, enumerable: true }, setPrefs: { get: () => setPrefs, enumerable: true }, sfx: { get: () => sfx, enumerable: true }, startMusic: { get: () => startMusic, enumerable: true }, stopMusic: { get: () => stopMusic, enumerable: true }, isMusicWanted: { get: () => isMusicWanted, enumerable: true }, speak: { get: () => speak, enumerable: true }, hush: { get: () => hush, enumerable: true }, sayNumber: { get: () => sayNumber, enumerable: true }, angka: { get: () => angka, enumerable: true }, pick: { get: () => pick, enumerable: true } });
},
"src/core/testbot.js": function(__exp, __req){
// Mode uji (hanya aktif bila alamat diberi ?uji=...). Dipakai untuk menguji game secara otomatis di browser:
// langsung membuka layar tertentu, memainkan misi sendiri, dan menulis keadaan di judul halaman.
// Tanpa ?uji, berkas ini tidak berbuat apa-apa.
const params = new URLSearchParams(location.search);
const UJI = params.get("uji");

function setup(game){
  if (!UJI) return;
  const log = s => { document.title = "UJI " + s; };
  window.addEventListener("error", e => log("ERROR " + e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno));
  window.addEventListener("unhandledrejection", e => log("ERROR " + (e.reason && e.reason.message)));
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
  if (params.get("ketuk") === "1") grid(game);
  const bot = params.get("bot") === "1";
  setInterval(() => {
    const s = game.scene.getScenes(true)[0];
    if (!s) return;
    const k = s.scene.key;
    if (k === "nyamuk") log(`nyamuk t${s.tier} tepuk=${s.swatted}/${s.P.need} lolos=${s.escaped} salah=${s.mistakes}`);
    else if (k === "bola") log(`bola t${s.tier} lempar=${s.shots} jatuh=${s.knocked}/${s.total} bola=${s.ballState}`);
    else if (k === "celebrate") log(`celebrate ${JSON.stringify(s.info)} bintangTotal=${game.registry.get("save").stars} tier=${JSON.stringify(game.registry.get("save").tiers)}`);
    else log(k + " bintang=" + (game.registry.get("save") || {}).stars);
    if (!bot) return;
    if (k === "nyamuk") botNyamuk(s);
    if (k === "bola") botBola(s);
    if (k === "celebrate" && s.__botNext !== s.info){ s.__botNext = s.info; setTimeout(() => s.go(params.get("ulang") === "1" ? s.info.mission : "city"), 3500); }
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
      const opt = { clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, bubbles: true, cancelable: true, button: 0, buttons: 1, view: window };
      game.canvas.dispatchEvent(new MouseEvent("mousedown", opt));
      setTimeout(() => { opt.buttons = 0; game.canvas.dispatchEvent(new MouseEvent("mouseup", opt)); }, Number(params.get("tahan")) || 80);
    });
    box.appendChild(b);
  }
  document.body.appendChild(box);
}

Object.defineProperties(__exp, { params: { get: () => params, enumerable: true }, UJI: { get: () => UJI, enumerable: true }, setup: { get: () => setup, enumerable: true } });
},
"src/scenes/title.js": function(__exp, __req){
const { unit, sky, fit, text, COLOR, onResize } = __req("src/core/ui.js");
const { unlock, setPrefs, startMusic, speak, sfx } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, breathe, sway, drifting, bird, grass } = __req("src/core/anim.js");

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

    const marsH = landscape ? H * 0.48 : H * 0.34;
    const mars = rig(this, "mars", W * (landscape ? 0.3 : 0.5), H * (landscape ? 0.6 : 0.58) + marsH / 2, marsH);
    // Mars menyambut: sesekali melompat kecil atau menoleh.
    const greet = this.time.addEvent({ delay: 2600, loop: true, callback: () => {
      if (Math.random() < 0.5) mars.jump(marsH * 0.12, { face: "happy", quiet: true }); else mars.lookAt(Math.random() * W);
    }});

    const tx = landscape ? W * 0.66 : W * 0.5, ty = landscape ? H * 0.32 : H * 0.18;
    // Judul: setiap huruf melompat bergantian seperti gelombang.
    const word = (str, y, size, color, d0) => {
      const letters = [...str].map(ch => text(this, 0, y, ch, size, color));
      const gap = -size * 0.1, total = letters.reduce((a, l) => a + l.width, 0) + gap * (letters.length - 1);
      let x = tx - total / 2;
      letters.forEach((l, i) => {
        l.x = x + l.width / 2; x += l.width + gap;
        l.setAngle(-4);
        this.tweens.add({ targets: l, y: y - size * 0.16, angle: 4, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: d0 + i * 110 });
      });
    };
    word("SUPER", ty, U * 13, "#FFD23F", 0);
    word("MARS", ty + U * 14, U * 16, "#FF8A1F", 300);

    // Tombol main besar. Ketuk di mana saja juga mulai (balita belum tentu tepat sasaran).
    const py = landscape ? H * 0.72 : H * 0.86, px = landscape ? W * 0.66 : W * 0.5, r = U * 13;
    const btn = this.add.container(px, py);
    const bg = this.add.graphics();
    bg.fillStyle(COLOR.garis, 0.25); bg.fillCircle(0, U, r); bg.fillStyle(COLOR.oranye, 1); bg.fillCircle(0, 0, r);
    bg.lineStyle(U, COLOR.garis, 1); bg.strokeCircle(0, 0, r);
    btn.add([bg, fit(this.add.image(U, 0, "iconPlay"), r * 1.1)]);
    this.tweens.add({ targets: btn, scale: 1.12, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    let going = false;
    this.input.once("pointerup", () => {
      if (going) return; going = true;
      unlock(); setPrefs(data(this.game).settings); startMusic(); sfx.meow();
      greet.remove();
      speak("Ayo, Super Mars! Kita ke Kota Jeruk!");
      mars.jumping = false; this.tweens.killTweensOf(mars); mars.setScale(mars.base); mars.y = mars.homeY;
      mars.jump(marsH * 0.3, { face: "happy", back: false });
      this.time.delayedCall(800, () => goTo(this, "city"));
    });
    onResize(this, () => { if (!going) this.scene.restart(); });
  }
}

Object.defineProperties(__exp, { Title: { get: () => Title, enumerable: true } });
},
"src/core/progress.js": function(__exp, __req){
// Menyimpan hasil satu ronde: bintang, tingkat kesulitan adaptif, dan jumlah kemenangan.
const { save, unlockedDecor } = __req("src/core/save.js");
const { createTracker, record } = __req("src/core/difficulty.js");

function data(game){ return game.registry.get("save"); }

// result: "win" | "fail" | "ok" (ok = tidak mengubah tingkat). stars: 1 sampai 3.
function finishRound(game, mission, stars, result){
  const d = data(game);
  const tr = createTracker(d.tiers[mission]);
  tr.wins = d.track[mission].wins; tr.fails = d.track[mission].fails;
  const before = unlockedDecor(d.stars);
  const { tier, changed } = record(tr, result);
  d.tiers[mission] = tier;
  d.track[mission] = { wins: tr.wins, fails: tr.fails };
  d.stars += stars;
  d.wins[mission] += 1;
  save(d);
  return { tier, changed, stars, newDecor: unlockedDecor(d.stars) > before };
}

function saveNow(game){ save(data(game)); }

Object.defineProperties(__exp, { data: { get: () => data, enumerable: true }, finishRound: { get: () => finishRound, enumerable: true }, saveNow: { get: () => saveNow, enumerable: true } });
},
"src/core/anim.js": function(__exp, __req){
// Animasi yang membuat tokoh dan dunia terasa hidup.
// Prinsip yang dipakai (riset Fase 5): tokoh tidak pernah diam total (napas, kedip, ekor bergoyang),
// squash & stretch yang menjaga volume, ancang-ancang sebelum melompat, bagian yang "tertinggal" (ekor, jubah),
// reaksi wajah yang jelas, dan efek kecil (debu, bintang, getar) yang singkat. Semua dibuat ringan untuk HP kelas menengah.
const { ART } = __req("src/core/art.js");
const { unit, COLOR, text } = __req("src/core/ui.js");
const { sfx } = __req("src/core/audio.js");

const TAU = Math.PI * 2;

// ---------- tokoh bertulang (Mars dan Si Kecil) ----------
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
    faces: { idle: "marsHead", blink: "marsHeadBlink", happy: "marsHeadHappy", wow: "marsHeadWow", sleepy: "marsHeadSleepy" },
    alias: { mars: "idle", marsHappy: "happy", marsWow: "wow", marsSleepy: "sleepy" }
  },
  kid: {
    w: 160, h: 250,
    parts: [
      { name: "cape", key: "kidCape", px: 80, py: 122 },
      { name: "body", key: "kidBody", px: 80, py: 240 },
      { name: "head", key: "kidHead", px: 80, py: 128 }
    ],
    faces: { idle: "kidHead", blink: "kidHeadBlink", happy: "kidHeadHappy", wow: "kidHead", sleepy: "kidHeadBlink" },
    alias: { kid: "idle" }
  }
};

// Membuat tokoh di (x, y) = titik di bawah kaki, setinggi h piksel.
// Hasilnya Container dengan: setFace / setTexture (nama lama tetap bisa dipakai), jump, react, lookAt, hitArea.
function rig(scene, type, x, y, h, face = "idle"){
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
    if (p.tail) p.tail.angle = Math.sin(t * TAU / 1.4) * 12 * c.calm + move * 10;
    p.cape.angle = Math.sin(t * TAU / 2.4 + 1) * 2.5 + c.extra.lean * 0.5;
    p.cape.scaleY = p.cape.bs * (1 - move * 0.05);
    p.cape.x = p.cape.bx - move * 3;
    c.angle = c.extra.lean;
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

  // Lompat: ancang-ancang (gepeng), melesat (memanjang), diam sebentar di puncak, turun, mendarat (gepeng) lalu memantul.
  c.jump = (height = h * 0.22, opts = {}) => {
    if (c.jumping) return false;
    c.jumping = true;
    const y0 = c.y, s = c.base;
    if (opts.face) c.setFace(opts.face);
    scene.tweens.chain({ targets: c, tweens: [
      { scaleX: s * 1.12, scaleY: s * 0.84, duration: 90, ease: "Quad.easeOut" },
      { y: y0 - height, scaleX: s * 0.9, scaleY: s * 1.12, duration: opts.up || 230, ease: "Quad.easeOut" },
      { scaleX: s, scaleY: s, duration: 70 },
      { y: y0, scaleX: s * 0.95, scaleY: s * 1.05, duration: opts.down || 190, ease: "Quad.easeIn" },
      { scaleX: s * 1.18, scaleY: s * 0.82, duration: 70, ease: "Quad.easeOut",
        onStart: () => { dust(scene, c.x, y0, h); if (!opts.quiet) sfx.land(); } },
      { scaleX: s, scaleY: s, duration: 240, ease: "Back.easeOut",
        onComplete: () => { c.jumping = false; if (opts.face && opts.back !== false) c.setFace(c.restFace); opts.done && opts.done(); } }
    ]});
    return true;
  };

  // Reaksi singkat: "happy" melompat gembira, "wow" kaget (tersentak), "no" menggeleng lembut.
  c.react = kind => {
    if (kind === "happy") return c.jump(h * 0.2, { face: "happy" });
    if (kind === "wow"){
      c.setFace("wow");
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
      c.setFace("wow");
      scene.tweens.add({ targets: c.extra, head: { from: -10, to: 10 }, duration: 110, yoyo: true, repeat: 2,
        onComplete: () => { c.extra.head = 0; if (c.active) c.setFace(c.restFace); } });
      return true;
    }
  };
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
      onComplete: i ? () => { scene.game.registry.set("wipe", true); scene.scene.start(key, info); } : null });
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

Object.defineProperties(__exp, { rig: { get: () => rig, enumerable: true }, dust: { get: () => dust, enumerable: true }, impact: { get: () => impact, enumerable: true }, ring: { get: () => ring, enumerable: true }, popNumber: { get: () => popNumber, enumerable: true }, sway: { get: () => sway, enumerable: true }, breathe: { get: () => breathe, enumerable: true }, grass: { get: () => grass, enumerable: true }, bird: { get: () => bird, enumerable: true }, leaves: { get: () => leaves, enumerable: true }, drifting: { get: () => drifting, enumerable: true }, goTo: { get: () => goTo, enumerable: true }, wipeIn: { get: () => wipeIn, enumerable: true } });
},
"src/scenes/city.js": function(__exp, __req){
// Kota Jeruk: layar utama. Dua rumah misi, kota yang tumbuh dari bintang, dan banyak benda yang bisa disentuh.
const { unit, sky, fit, text, COLOR, iconButton, holdButton, burst, starCounter, onResize, FONT, tapGuard } = __req("src/core/ui.js");
const { sfx, speak, setPrefs, startMusic, pick, hush } = __req("src/core/audio.js");
const { data, saveNow } = __req("src/core/progress.js");
const { DECOR, unlockedDecor, reset } = __req("src/core/save.js");
const { PALETTE } = __req("src/core/art.js");
const { rig, goTo, wipeIn, sway, breathe, grass, bird, leaves, drifting } = __req("src/core/anim.js");

const REST_MINUTES = 20;

class City extends Phaser.Scene {
  constructor(){ super("city"); }
  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.lastCraneTalk = 0; this.resting = false;
    wipeIn(this);
    startMusic();
    sky(this, COLOR.biruMuda, 0xFFF4E0);

    // Matahari dan awan bisa disentuh.
    // Matahari "bernapas" dan bergoyang pelan di wadahnya; disentuh: berputar sambil tertawa.
    const sunBox = this.add.container(W - U * 15, U * 30);
    const sun = fit(this.add.image(0, 0, "sun"), U * 22).setInteractive({ useHandCursor: true });
    sunBox.add(sun);
    breathe(this, sunBox, 0.05, 1400); sway(this, sunBox, 6, 2600);
    sun.on("pointerdown", () => { sfx.giggle(); this.tweens.add({ targets: sun, angle: sun.angle + 360, duration: 700, ease: "Back.easeOut" }); });
    // Awan berjalan terus. Yang kecil dan pucat lebih lambat, seolah lebih jauh.
    const clouds = [];
    [[0.1, 12, 9, 0.7, 1.2], [0.45, 20, 13, 0.95, 2.6], [0.75, 10, 8, 0.65, 1], [0.95, 26, 11, 0.9, 2]].forEach(([fx, fy, sz, al, sp]) => {
      const c = fit(this.add.image(W * fx, U * fy, "cloud"), U * sz).setAlpha(al).setInteractive();
      c.speed = sp; clouds.push(c);
      c.on("pointerdown", () => { sfx.pop(); this.tweens.add({ targets: c, scaleX: c.scaleX * 1.25, scaleY: c.scaleY * 0.8, duration: 120, yoyo: true }); });
    });
    drifting(this, clouds, U);
    // Burung sesekali melintas; bisa disentuh.
    this.time.delayedCall(1800, () => bird(this, U, U * (12 + Math.random() * 14)));
    this.time.addEvent({ delay: 8000, loop: true, callback: () => bird(this, U, U * (10 + Math.random() * 18)) });

    // Tanah dan jalan.
    const horizon = landscape ? H * 0.45 : H * 0.4;
    const g = this.add.graphics();
    g.fillStyle(COLOR.hijau, 1); g.fillEllipse(W * 0.2, horizon + U * 6, W * 0.8, U * 24); g.fillEllipse(W * 0.75, horizon + U * 4, W * 0.9, U * 22);
    g.fillRect(0, horizon + U * 6, W, H);
    g.fillStyle(0xF6D7A7, 1); g.fillRoundedRect(-U * 10, H - U * 22, W + U * 20, U * 14, U * 7);
    g.fillStyle(0xffffff, 0.8); for (let x = U * 4; x < W; x += U * 16) g.fillRoundedRect(x, H - U * 16, U * 8, U * 2, U);
    // Rumput yang bergoyang tertiup angin.
    for (let x = U * 6; x < W; x += Math.max(U * 22, W / 8)) grass(this, x + Math.random() * U * 6, H - U * 23, U);
    for (let x = U * 14; x < W; x += Math.max(U * 30, W / 6)) grass(this, x, horizon + U * 9 + Math.random() * U * 4, U, 0x5BB54E);

    // Petak kota: hiasan terbuka setiap 5 bintang; petak yang belum terbuka menampilkan derek pembangunan.
    this.plots = [];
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

    // Rumah misi.
    // Rumah diletakkan di bawah garis bukit supaya hiasan kota di bukit tidak tertutup atap.
    const hs = landscape ? Math.min(H * 0.38, W * 0.26) : Math.min(W * 0.4, H * 0.24);
    const hy = horizon + U * 3 + hs * 0.55;
    this.house("houseNyamuk", landscape ? W * 0.2 : W * 0.27, hy, hs, "nyamuk", "Pasukan Nyamuk!", d.tiers.nyamuk);
    this.house("houseBola", landscape ? W * 0.8 : W * 0.73, hy, hs, "bola", "Bola Super!", d.tiers.bola);

    // Mars dan Si Kecil di tengah. Disentuh: melompat dan mengeong.
    const ch = landscape ? H * 0.32 : H * 0.2, cy = landscape ? H * 0.8 : H * 0.82;
    const kid = rig(this, "kid", W * 0.5 - ch * 0.38, cy + ch * 0.425, ch * 0.85).hitArea();
    const mars = rig(this, "mars", W * 0.5 + ch * 0.22, cy + ch * 0.5, ch).hitArea();
    this.mars = mars; this.kid = kid;
    mars.on("pointerdown", () => { if (mars.react("happy")){ sfx.meow(); speak(pick(["Halo! Aku Super Mars!", "Meong! Ayo main!", "Aku suka jeruk!"])); kid.lookAt(mars.x); } });
    kid.on("pointerdown", () => { if (kid.jump(ch * 0.2, { face: "happy" })){ sfx.giggle(); speak(pick(["Hai, pahlawan cilik!", "Kamu hebat!"])); mars.lookAt(kid.x); } });
    // Sesekali mereka menoleh atau melompat kecil sendiri, supaya kota terasa hidup walau tidak disentuh.
    this.time.addEvent({ delay: 3500, loop: true, callback: () => {
      if (this.resting) return;
      const r = Math.random();
      if (r < 0.45){ mars.lookAt(Math.random() * W); kid.lookAt(Math.random() * W); }
      else if (r < 0.6) kid.jump(ch * 0.1, { quiet: true });
      else if (r < 0.7) mars.jump(ch * 0.08, { quiet: true });
      else { mars.lookAt(mars.x); kid.lookAt(kid.x); }
    }});
    leaves(this, U, { max: 4, every: 2400, bottom: H - U * 8 });

    // Atas: penghitung bintang dan tombol orang tua (tahan 3 detik).
    this.counter = starCounter(this, U * 6, U * 9, U, d.stars);
    holdButton(this, W - U * 9, U * 9, U * 12, "iconGear", 3, () => this.settings());

    const first = !this.game.registry.get("cityVisited");
    this.game.registry.set("cityVisited", true);
    if (first && !fresh) this.time.delayedCall(500, () => speak("Ini Kota Jeruk! Pilih rumah nyamuk, atau rumah bola."));

    // Ajakan istirahat setelah 20 menit. Tidak mengunci game; keputusan tetap di orang tua.
    const mins = (Date.now() - this.game.registry.get("sessionStart")) / 60000;
    if (mins >= REST_MINUTES && !this.game.registry.get("restShown")){
      this.game.registry.set("restShown", true);
      this.time.delayedCall(fresh ? 3500 : 800, () => this.restPrompt());
    }
    onResize(this, () => this.scene.restart());
  }

  house(key, x, y, size, scene, name, tier){
    const h = fit(this.add.image(x, y, key), size).setInteractive({ useHandCursor: true });
    h.baseScale = h.scale;
    breathe(this, h, 0.04, 800, scene === "bola" ? 400 : 0);
    // Bintang kecil di atap menunjukkan tingkat saat ini (untuk orang tua; anak cukup melihat bintangnya bertambah).
    const U = unit(this).U;
    for (let i = 0; i < tier; i++) fit(this.add.image(x - (tier - 1) * U * 2.6 + i * U * 5.2, y + size * 0.56, "iconStar"), U * 5);
    let going = false;
    h.on("pointerdown", () => {
      if (going) return; going = true;
      sfx.tap(); speak(name);
      this.tweens.killTweensOf(h);
      this.tweens.add({ targets: h, scaleX: h.baseScale * 1.15, scaleY: h.baseScale * 0.9, duration: 120, yoyo: true });
      this.mars.react("happy"); this.kid.jump(unit(this).U * 4, { face: "happy", quiet: true });
      this.time.delayedCall(650, () => goTo(this, scene, undefined, x, y));
    });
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

  restPrompt(){
    const { W, H, U } = unit(this);
    hush();
    this.resting = true;
    this.mars.rest("sleepy"); this.mars.calm = 0.45; this.kid.rest("sleepy"); this.kid.calm = 0.45; sfx.yawn();
    speak("Mars mengantuk. Istirahat dulu, yuk! Main lagi nanti.");
    const z = fit(this.add.image(this.mars.x + U * 10, this.mars.y - this.mars.rigH - U * 2, "iconZzz"), U * 12);
    this.tweens.add({ targets: z, y: z.y - U * 6, alpha: 0.3, duration: 1200, yoyo: true, repeat: 4, onComplete: () => {
      z.destroy(); this.resting = false;
      this.mars.rest("idle"); this.mars.calm = 1; this.kid.rest("idle"); this.kid.calm = 1;
    } });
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

    const rowH = Math.min(U * 12, (ph - U * 20) / 6.2), bw = pw - U * 12;
    const rows = [
      ["sfx", "Efek suara"], ["music", "Musik"], ["voice", "Suara bicara"], ["english", "Hitung juga dalam bahasa Inggris"]
    ];
    rows.forEach(([k, label], i) => {
      const y = py + U * 15 + rowH * 1.1 * i + rowH / 2;
      const b = this.pill(W / 2, y, bw, rowH, () => `${label}: ${s[k] ? "Nyala" : "Mati"}`, () => s[k] ? COLOR.hijau : COLOR.abuMuda, () => {
        s[k] = !s[k]; saveNow(this.game); setPrefs(s); if (k === "music" && s.music) startMusic();
      });
      layer.add(b);
    });
    // Hapus progres: harus ditahan 3 detik supaya tidak terhapus tak sengaja.
    const ry = py + U * 15 + rowH * 1.1 * 4 + rowH / 2;
    const resetBtn = this.pill(W / 2, ry, bw, rowH, () => "Tahan 3 detik: hapus semua bintang", () => 0xFFD9D9, null, 3, () => {
      const fresh = reset(); fresh.settings = s; this.game.registry.set("save", fresh); saveNow(this.game);
      layer.destroy(); this.scene.restart();
    });
    layer.add(resetBtn);
    const cy = py + U * 15 + rowH * 1.1 * 5 + rowH / 2;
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
"src/scenes/celebrate.js": function(__exp, __req){
// Layar perayaan setelah satu ronde: pujian yang spesifik, bintang terbang ke penghitung, lalu main lagi atau pulang.
const { unit, sky, fit, text, COLOR, iconButton, confetti, starCounter, onResize } = __req("src/core/ui.js");
const { sfx, speak, angka, pick } = __req("src/core/audio.js");
const { data } = __req("src/core/progress.js");
const { rig, goTo, wipeIn } = __req("src/core/anim.js");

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
    // Mars dan Si Kecil menari: melompat bergantian sambil bergoyang ke kiri dan kanan.
    const mars = rig(this, "mars", rays.x, rays.y + mh / 2, mh, "happy");
    const kid = rig(this, "kid", rays.x - mh * 0.55, rays.y + mh * 0.08 + mh * 0.375, mh * 0.75, "happy");
    this.tweens.add({ targets: mars.extra, lean: { from: -7, to: 7 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    this.tweens.add({ targets: kid.extra, lean: { from: 6, to: -6 }, duration: 520, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    let beat = 0;
    this.time.addEvent({ delay: 520, loop: true, callback: () => {
      beat++;
      if (beat % 2) mars.jump(mh * 0.14, { quiet: true, up: 200, down: 170 }); else kid.jump(mh * 0.12, { quiet: true, up: 190, down: 160 });
    }});

    confetti(this, U, 70);
    sfx.cheer();

    // Kalimat pujian sesuai apa yang baru dilakukan anak.
    let line;
    if (info.mission === "nyamuk"){
      line = info.gaveUp ? "Kamu sudah berani mencoba! Nanti kita tepuk lagi, ya."
        : `Hebat! Kamu menepuk ${angka(info.count)} nyamuk! Mars bisa tidur siang sekarang.`;
    } else {
      line = info.assisted ? "Kita jatuhkan bersama-sama! Kerja sama yang hebat!"
        : `Wah! ${angka(info.count)} kotak jatuh semua! Lemparanmu kuat sekali!`;
    }
    if (info.changed === 1) line += " Kamu makin jago! Nanti lebih seru lagi.";
    this.time.delayedCall(500, () => speak(line));

    const cx = landscape ? W * 0.7 : W * 0.5, cy = landscape ? H * 0.3 : H * 0.17;
    text(this, cx, cy - U * 12, pick(["Hebat!", "Hore!", "Keren!"]), U * 12, "#FF8A1F");

    // Bintang ronde ini muncul satu per satu, lalu terbang ke penghitung.
    const before = d.stars - info.stars;
    const counter = starCounter(this, U * 6, U * 9, U, before);
    let shown = before;
    for (let i = 0; i < 3; i++){
      const sx = cx + (i - 1) * U * 17;
      const empty = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setTint(0xD8D8D8).setAlpha(0.6);
      if (i >= info.stars) continue;
      const st = fit(this.add.image(sx, cy + U * 4, "iconStar"), U * 15).setScale(0.01);
      const full = empty.scale;
      this.time.delayedCall(700 + i * 450, () => {
        sfx.star();
        this.tweens.chain({ targets: st, tweens: [
          { scale: full * 1.3, angle: 360, duration: 260, ease: "Quad.easeOut" },
          { scaleX: full * 1.2, scaleY: full * 0.8, duration: 80 },
          { scaleX: full, scaleY: full, duration: 260, ease: "Back.easeOut" }
        ]});
      });
      this.time.delayedCall(2300 + i * 250, () => {
        const fly = fit(this.add.image(st.x, st.y, "iconStar"), U * 10);
        this.tweens.add({ targets: fly, x: counter.x + U * 4, y: counter.y, scale: fly.scale * 0.6, duration: 500, ease: "Cubic.easeIn",
          onComplete: () => { fly.destroy(); sfx.tap(); shown++; counter.set(shown); } });
      });
    }

    // Tombol: main lagi (besar) dan pulang ke kota.
    this.time.delayedCall(2600, () => {
      const by = landscape ? H * 0.72 : H * 0.36;
      const again = iconButton(this, cx - U * 13, by, U * 20, "iconReplay", COLOR.hijau, () => this.go(info.mission));
      const home = iconButton(this, cx + U * 13, by, U * 16, "iconHome", COLOR.kuning, () => this.go("city"));
      [again, home].forEach((b, i) => { b.setScale(0.01); this.tweens.add({ targets: b, scale: 1, duration: 300, delay: i * 120, ease: "Back.easeOut" }); });
      this.tweens.add({ targets: again, scale: 1.08, duration: 600, yoyo: true, repeat: -1, delay: 500, ease: "Sine.easeInOut" });
    });

    onResize(this, () => this.go("city"));
  }

  go(key){
    if (this.leaving) return; this.leaving = true;
    goTo(this, key);
  }
}

Object.defineProperties(__exp, { Celebrate: { get: () => Celebrate, enumerable: true } });
},
"src/missions/nyamuk.js": function(__exp, __req){
// Misi Pasukan Nyamuk: tepuk nyamuk yang mengganggu tidur siang Mars, jangan tepuk kupu-kupu.
// Tidak ada yang "mati": nyamuk yang kena tepuk jadi pusing dan terbang pergi.
const { unit, sky, fit, text, COLOR, iconButton, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, finishRound } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, impact, ring, dust, popNumber } = __req("src/core/anim.js");

// Kecepatan dalam U per detik (U = 1% sisi layar terpendek), waktu kabur dalam detik.
const TIERS = [
  { need: 5, max: 1, speed: 20, escape: 12, bfly: 0, size: 19, spawn: 1400 },
  { need: 6, max: 2, speed: 30, escape: 10, bfly: 0, size: 18, spawn: 1300 },
  { need: 7, max: 2, speed: 38, escape: 9,  bfly: 1, size: 17, spawn: 1200 },
  { need: 8, max: 3, speed: 46, escape: 8,  bfly: 2, size: 16, spawn: 1100, zigzag: true },
  { need: 8, max: 3, speed: 55, escape: 7,  bfly: 2, size: 15, spawn: 1000, zigzag: true, dash: true }
];

class Nyamuk extends Phaser.Scene {
  constructor(){ super("nyamuk"); }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.tier = d.tiers.nyamuk;
    this.P = TIERS[this.tier - 1];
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
      mission: "nyamuk", stars, changed: r.changed, count: this.swatted, gaveUp
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "city");
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Nyamuk: { get: () => Nyamuk, enumerable: true } });
},
"src/missions/bola.js": function(__exp, __req){
// Misi Bola Super: tarik ketapel, lepas, jatuhkan menara kotak. Setiap kotak yang jatuh dihitung bersama.
// Tidak ada kalah: kalau sudah banyak lemparan, Mars datang membantu.
const { unit, sky, fit, COLOR, iconButton, burst, hintHand, onResize } = __req("src/core/ui.js");
const { sfx, speak, sayNumber, pick, hush } = __req("src/core/audio.js");
const { data, finishRound } = __req("src/core/progress.js");
const { rig, goTo, wipeIn, ring, dust, popNumber, grass, drifting, breathe } = __req("src/core/anim.js");

// preview: panjang garis bantuan bidikan (makin tinggi tingkat, makin pendek). help: lemparan sebelum Mars membantu.
const TIERS = [
  { layout: "kolom",    preview: 45, help: 6 },
  { layout: "piramida", preview: 33, help: 7 },
  { layout: "panggung", preview: 24, help: 8 },
  { layout: "dua",      preview: 15, help: 9 },
  { layout: "tembok",   preview: 9,  help: 10 }
];
const CRATES = ["crateBlue", "crateGreen", "cratePink", "crateYellow"];
const STEP = 1000 / 60;

class Bola extends Phaser.Scene {
  constructor(){
    super({ key: "bola", physics: { default: "matter", matter: {
      gravity: { y: 1 }, enableSleeping: false, positionIterations: 10, velocityIterations: 8, debug: false
    } } });
  }

  create(){
    const { W, H, U, landscape } = unit(this);
    const d = data(this.game);
    this.tier = d.tiers.bola; this.P = TIERS[this.tier - 1];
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
      mission: "bola", stars, changed: r.changed, count: this.total, gaveUp: false, assisted: this.assisted
    }));
  }

  leave(){
    this.done = true;
    goTo(this, "city");
  }
}

Object.defineProperties(__exp, { TIERS: { get: () => TIERS, enumerable: true }, Bola: { get: () => Bola, enumerable: true } });
}
};
const __cache = {};
function __req(id){ if (!__cache[id]){ __cache[id] = {}; __defs[id](__cache[id], __req); } return __cache[id]; }
__req("src/main.js");
})();
