// Super Mars 2.0: semua gambar dibuat sebagai SVG di sini, lalu diubah menjadi tekstur Phaser.
// Satu sumber dipakai dua kali: oleh game, dan oleh lembar desain (desain.html).
import { ART2 } from "./art2.js";

export const PALETTE = {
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
export const CAPE_COLORS = {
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

export const ART = {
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

export function svgUrl(key){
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
export function loadArt(scene, scale, keys = Object.keys(ART)){
  return Promise.all(keys.map(key => drawOne(scene.textures, key, scale)));
}

// Sisa gambar dimuat pelan-pelan di belakang layar (beberapa per bingkai), supaya layar judul langsung tampil
// dan animasinya tidak tersendat. Pindah layar (goTo) menunggu sampai semuanya siap.
let ready = Promise.resolve();
export const artReady = () => ready;
export function loadArtLater(game, scale, keys, perStep = 3){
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
