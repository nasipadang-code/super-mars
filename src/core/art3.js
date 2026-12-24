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

export const ART3 = {};
for (const [k, fn] of Object.entries({ kelinci: rabbit, monyet: monkey, anjing: dog, sapi: cow, ayam: hen })){
  ART3["h_" + k] = { w: 180, h: 170, svg: fn(false) };
  ART3["h_" + k + "O"] = { w: 180, h: 170, svg: fn(true) };
}
for (const [k, s] of Object.entries(FOOD)) ART3["m_" + k] = { w: 90, h: 90, svg: s };

// Muat gambar-gambar ini ke tekstur saat permainannya dibuka, dan buang saat layar ditutup.
export const ART3_KEYS = Object.keys(ART3);
export function loadArt3(scene){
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
export function dropArt3(scene){
  const tx = scene.textures;
  for (const key of Object.keys(ART3)) if (tx.exists(key)) tx.remove(key);
}
