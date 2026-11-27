// Gambar untuk enam misi baru (balon, bebek, buah, kereta, awan petir, kucing pelanggan, rumah misi).
// Semua digambar sendiri dalam SVG (tidak memakai aset berhak cipta orang lain).
const L = "#2B2350";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
// Menempelkan gambar lain (dengan viewBox sendiri) di dalam gambar ini.
const nest = (x, y, w, h, vw, vh, body) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${vw} ${vh}">${body}</svg>`;

// ---------- Warna yang dipakai untuk mengajar nama warna ----------
export const COLORS = [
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
export const FRUITS = [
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
export const SHAPES = ["lingkaran", "bintang", "hati", "kotak"];
export const SHAPES_EN = { lingkaran: "circle", bintang: "star", hati: "heart", kotak: "square" };
const shapePath = (k, c) => ({
  lingkaran: `<circle cx="45" cy="45" r="34" fill="${c}" stroke="${L}" stroke-width="5"/>`,
  bintang: `<path d="M45 6 l11 23 25 3 -18 17 5 25 -23 -12 -23 12 5 -25 -18 -17 25 -3 z" fill="${c}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`,
  hati: `<path d="M45 80 C4 54 18 14 45 32 C72 14 86 54 45 80 Z" fill="${c}" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>`,
  kotak: `<rect x="12" y="12" width="66" height="66" rx="12" fill="${c}" stroke="${L}" stroke-width="5"/>`
})[k];

export const ART2 = {};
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
