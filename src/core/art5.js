// Gambar Kasih Makan Hewan versi Pantai Ceria (Dunia 2): lima hewan laut (biasa dan mulut terbuka) dan empat makanan.
// Makanan sesuai fakta: duyung makan lamun, penyu makan ubur-ubur, paus makan udang kecil (krill),
// berang-berang laut makan bulu babi, kepiting makan kerang kecil, camar makan ikan.
// Digambar sendiri dalam SVG, dimuat hanya saat permainannya dibuka di pantai, lalu dibuang lagi.
const L = "#2B2350";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const eyes = ey => `<circle cx="64" cy="${ey}" r="12" fill="#fff" stroke="${L}" stroke-width="4"/><circle cx="116" cy="${ey}" r="12" fill="#fff" stroke="${L}" stroke-width="4"/>
  <circle cx="66" cy="${ey + 2}" r="6.5" fill="${L}"/><circle cx="118" cy="${ey + 2}" r="6.5" fill="${L}"/><circle cx="68" cy="${ey - 1}" r="2.4" fill="#fff"/><circle cx="120" cy="${ey - 1}" r="2.4" fill="#fff"/>`;
const happyEyes = ey => `<path d="M52 ${ey + 4} Q64 ${ey - 10} 76 ${ey + 4} M104 ${ey + 4} Q116 ${ey - 10} 128 ${ey + 4}" stroke="${L}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
const cheeks = y => `<ellipse cx="46" cy="${y}" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/><ellipse cx="134" cy="${y}" rx="9" ry="5" fill="#FF8FB1" opacity="0.8"/>`;
const smile = my => `<path d="M78 ${my} Q90 ${my + 10} 102 ${my}" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
const openMouth = (my, w = 18, h = 26) => `<path d="M${90 - w} ${my} Q90 ${my + h * 1.5} ${90 + w} ${my} Z" fill="#8B2246" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
  <ellipse cx="90" cy="${my + h * 0.55}" rx="${w * 0.55}" ry="${h * 0.22}" fill="#FF7AA0"/>`;
const body = fur => `<path d="M30 170 Q34 128 90 126 Q146 128 150 170 Z" fill="${fur}" stroke="${L}" stroke-width="6"/>`;
const face = (fill, open, ey, my, extra = "") => `${body(fill)}<ellipse cx="90" cy="98" rx="66" ry="54" fill="${fill}" stroke="${L}" stroke-width="6"/>${extra}
  ${open ? happyEyes(ey) : eyes(ey)} ${cheeks(ey + 22)} ${open ? openMouth(my) : smile(my)}`;

// Duyung: wajah abu-abu bulat, moncong lebar dengan kumis.
const dugong = open => svg(180, 170, face("#A9A3B8", open, 80, 120,
  `<ellipse cx="90" cy="116" rx="40" ry="24" fill="#C9C3D6" stroke="${L}" stroke-width="4"/>
   <path d="M58 110 l-18 -4 M58 118 l-18 2 M122 110 l18 -4 M122 118 l18 2" stroke="${L}" stroke-width="3" stroke-linecap="round"/>
   <circle cx="78" cy="104" r="3" fill="${L}"/><circle cx="102" cy="104" r="3" fill="${L}"/>`));
// Penyu: kepala hijau, tempurung cokelat bermotif di belakang.
const turtle = open => svg(180, 170, `
  <ellipse cx="90" cy="150" rx="86" ry="44" fill="#B5793F" stroke="${L}" stroke-width="6"/>
  <path d="M40 150 l20 -22 h40 l20 22 M60 128 l-10 -10 M120 128 l10 -10" stroke="#7E4F22" stroke-width="5" fill="none"/>
  <ellipse cx="90" cy="92" rx="54" ry="48" fill="#7ED18A" stroke="${L}" stroke-width="6"/>
  <circle cx="70" cy="62" r="5" fill="#5FB56C"/><circle cx="112" cy="70" r="4" fill="#5FB56C"/>
  ${open ? happyEyes(84) : eyes(84)} ${cheeks(104)} ${open ? openMouth(112, 16, 22) : smile(112)}`);
// Paus: biru besar dengan perut putih dan semburan air.
const whale = open => svg(180, 170, `
  <path d="M90 30 q-6 -16 -18 -20 M90 30 q6 -16 18 -20 M90 30 v-22" stroke="#6FC8FF" stroke-width="6" stroke-linecap="round" fill="none"/>
  ${body("#3D8FE0")}<ellipse cx="90" cy="100" rx="72" ry="60" fill="#3D8FE0" stroke="${L}" stroke-width="6"/>
  <path d="M34 120 Q90 162 146 120 Q140 150 90 156 Q40 150 34 120 Z" fill="#EAF6FF" stroke="${L}" stroke-width="4"/>
  ${open ? happyEyes(86) : eyes(86)} ${cheeks(106)} ${open ? openMouth(118, 22, 22) : smile(116)}`);
// Berang-berang laut: wajah krem, telinga kecil, kumis.
const otter = open => svg(180, 170, `
  <circle cx="36" cy="58" r="14" fill="#8A5A3B" stroke="${L}" stroke-width="5"/><circle cx="144" cy="58" r="14" fill="#8A5A3B" stroke="${L}" stroke-width="5"/>
  ${face("#8A5A3B", open, 84, 122, `<ellipse cx="90" cy="108" rx="48" ry="36" fill="#F2DCC0"/>
   <ellipse cx="90" cy="104" rx="9" ry="6" fill="${L}"/><path d="M62 112 l-20 -4 M62 120 l-20 2 M118 112 l20 -4 M118 120 l20 2" stroke="${L}" stroke-width="3" stroke-linecap="round"/>`)}`);
// Camar duduk: kepala putih, paruh kuning (terbuka saat lapar).
const gullSit = open => svg(180, 170, `
  ${body("#F4F6FA")}<path d="M24 140 Q20 104 50 98 L40 150 Z" fill="#B9C2D3" stroke="${L}" stroke-width="5"/><path d="M156 140 Q160 104 130 98 L140 150 Z" fill="#B9C2D3" stroke="${L}" stroke-width="5"/>
  <ellipse cx="90" cy="88" rx="56" ry="52" fill="#FFFFFF" stroke="${L}" stroke-width="6"/>
  ${open ? happyEyes(76) : eyes(76)} ${cheeks(96)}
  ${open ? `<path d="M70 104 L110 104 L90 118 Z" fill="#FFB020" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><path d="M72 112 L108 112 L90 136 Z" fill="#FFB020" stroke="${L}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="90" cy="114" rx="10" ry="4" fill="#8B2246"/>`
         : `<path d="M70 104 L110 104 L90 128 Z" fill="#FFB020" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`}`);

const ART5 = {
  h_duyung: { w: 180, h: 170, svg: dugong(false) }, h_duyungO: { w: 180, h: 170, svg: dugong(true) },
  h_penyu: { w: 180, h: 170, svg: turtle(false) }, h_penyuO: { w: 180, h: 170, svg: turtle(true) },
  h_paus: { w: 180, h: 170, svg: whale(false) }, h_pausO: { w: 180, h: 170, svg: whale(true) },
  h_berang: { w: 180, h: 170, svg: otter(false) }, h_berangO: { w: 180, h: 170, svg: otter(true) },
  h_camar: { w: 180, h: 170, svg: gullSit(false) }, h_camarO: { w: 180, h: 170, svg: gullSit(true) },
  m_lamun: { w: 90, h: 90, svg: svg(90, 90, `
    <path d="M30 86 Q20 50 34 8 M45 86 Q46 46 40 6 M60 86 Q70 48 58 10" stroke="${L}" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M30 86 Q20 50 34 8 M45 86 Q46 46 40 6 M60 86 Q70 48 58 10" stroke="#5BC86B" stroke-width="7" fill="none" stroke-linecap="round"/>`) },
  m_ubur: { w: 90, h: 90, svg: svg(90, 90, `
    <path d="M28 52 q-4 14 2 30 M40 54 q4 14 -2 30 M52 54 q-4 14 2 30 M64 52 q4 14 -2 30" stroke="#E98BD0" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M12 54 Q12 10 45 10 Q78 10 78 54 Q62 60 45 54 Q28 60 12 54 Z" fill="#F7B7E5" stroke="${L}" stroke-width="5" stroke-linejoin="round" opacity="0.95"/>
    <circle cx="34" cy="34" r="4" fill="${L}"/><circle cx="56" cy="34" r="4" fill="${L}"/><path d="M38 44 Q45 50 52 44" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>`) },
  m_udang: { w: 90, h: 90, svg: svg(90, 90, `
    <path d="M70 26 Q84 50 64 72 Q44 88 24 74 L34 64 Q50 70 58 58 Q66 44 56 32 Z" fill="#FF9A8A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M24 74 L8 80 L16 66 Z" fill="#FF9A8A" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>
    <path d="M70 26 Q66 10 50 6 M70 26 Q80 12 74 4" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="66" cy="32" r="4" fill="${L}"/><path d="M50 40 l10 -2 M48 52 l12 0 M44 62 l10 4" stroke="${L}" stroke-width="3" opacity="0.6"/>`) },
  m_bulu: { w: 90, h: 90, svg: svg(90, 90, `
    ${Array.from({ length: 14 }, (_, k) => { const a = k / 14 * Math.PI * 2; return `<path d="M${45 + Math.cos(a) * 18} ${48 + Math.sin(a) * 18} L${45 + Math.cos(a) * 40} ${48 + Math.sin(a) * 38}" stroke="${L}" stroke-width="5" stroke-linecap="round"/>`; }).join("")}
    <circle cx="45" cy="48" r="24" fill="#8E5FD6" stroke="${L}" stroke-width="5"/><circle cx="38" cy="40" r="6" fill="#fff" opacity="0.35"/>`) }
};
export const ART5_KEYS = Object.keys(ART5);
export const art5Svg = key => ART5[key] && ART5[key].svg;
export function loadArt5(scene){
  const tx = scene.textures, scale = scene.game.registry.get("artScale") || 1.5;
  return Promise.all(ART5_KEYS.map(key => new Promise(resolve => {
    if (tx.exists(key)) return resolve();
    const a = ART5[key], img = new Image();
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
export function dropArt5(scene){
  const tx = scene.textures;
  for (const key of ART5_KEYS) if (tx.exists(key)) tx.remove(key);
}
