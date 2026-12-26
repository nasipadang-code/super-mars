// Gambar Dunia 2 Pantai Ceria: Kapal Super (bangun dan tidur), pohon kelapa, kepiting, kerang, camar, istana pasir.
// Digambar sendiri dalam SVG. Dimuat hanya saat Dunia 2 boleh tampil (lihat beachart.js); saat anak kembali ke
// Kota Jeruk semua dibuang kecuali Kapal Super, supaya anggaran memori gambar (sekitar 41 MB) tidak bertambah.
const L = "#2B2350";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const eye = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${L}" stroke-width="3"/><circle cx="${x + 1}" cy="${y + 1}" r="${r * 0.55}" fill="${L}"/><circle cx="${x + 2}" cy="${y - 1}" r="${r * 0.2}" fill="#fff"/>`;
const shut = (x, y, r = 7) => `<path d="M${x - r} ${y} Q${x} ${y + r * 0.8} ${x + r} ${y}" stroke="${L}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;

// Kapal: lambung merah, layar kuning berlambang bintang, jendela bulat; awake = mata terbuka dan tersenyum.
function boat(awake){
  return svg(220, 190, `
  <path d="M110 18 L110 120" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
  <path d="M114 24 Q176 60 166 112 L114 112 Z" fill="#FFD23F" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M106 34 Q64 70 70 112 L106 112 Z" fill="#FFF4E0" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M138 66 l5 10 11 1 -8 7 3 11 -10 -6 -10 6 3 -11 -8 -7 11 -1 z" fill="#FF8A1F" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M110 10 L132 17 L110 24 Z" fill="#FF5C7A" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
  <path d="M14 116 L206 116 Q196 168 150 172 L70 172 Q24 168 14 116 Z" fill="#E8453C" stroke="${L}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M22 132 L198 132" stroke="#fff" stroke-width="6" opacity="0.85"/>
  ${awake ? eye(78, 148) + eye(142, 148) + `<path d="M98 158 Q110 168 122 158" stroke="${L}" stroke-width="4" fill="none" stroke-linecap="round"/>`
          : shut(78, 148) + shut(142, 148) + `<ellipse cx="110" cy="161" rx="6" ry="4" fill="${L}"/>`}
  <ellipse cx="58" cy="158" rx="8" ry="4.5" fill="#FF8FB1" opacity="0.8"/><ellipse cx="162" cy="158" rx="8" ry="4.5" fill="#FF8FB1" opacity="0.8"/>`);
}

const ART4 = {
  boatAwake: { w: 220, h: 190, svg: boat(true) },
  boatSleep: { w: 220, h: 190, svg: boat(false) },
  palm: { w: 160, h: 220, svg: svg(160, 220, `
    <path d="M80 212 Q70 150 86 96" stroke="${L}" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M80 212 Q70 150 86 96" stroke="#C98A4B" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M74 180 h14 M72 158 h14 M74 136 h14 M78 114 h12" stroke="${L}" stroke-width="3" stroke-linecap="round"/>
    <path d="M86 96 Q40 70 8 96 Q44 84 86 100 Z" fill="#4CC26B" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 96 Q130 68 156 98 Q124 84 86 100 Z" fill="#4CC26B" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 96 Q60 38 22 34 Q60 56 84 98 Z" fill="#5BD27A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 96 Q112 36 150 36 Q112 58 88 98 Z" fill="#5BD27A" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M86 98 Q88 40 80 10 Q100 46 90 98 Z" fill="#4CC26B" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="76" cy="104" r="11" fill="#8A5A2B" stroke="${L}" stroke-width="4"/><circle cx="96" cy="106" r="11" fill="#8A5A2B" stroke="${L}" stroke-width="4"/>`) },
  coconut: { w: 50, h: 50, svg: svg(50, 50, `<circle cx="25" cy="25" r="20" fill="#8A5A2B" stroke="${L}" stroke-width="4"/><circle cx="18" cy="18" r="5" fill="#fff" opacity="0.35"/>`) },
  crab: { w: 170, h: 120, svg: svg(170, 120, crab(false)) },
  crabPinch: { w: 170, h: 120, svg: svg(170, 120, crab(true)) },
  shell: { w: 110, h: 90, svg: svg(110, 90, `
    <path d="M55 84 Q8 80 8 46 Q10 10 55 8 Q100 10 102 46 Q102 80 55 84 Z" fill="#FFB3C7" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M55 82 L55 12 M55 82 L28 18 M55 82 L82 18 M55 82 L14 40 M55 82 L96 40" stroke="${L}" stroke-width="3" opacity="0.6"/>
    <path d="M40 84 L55 70 L70 84 Z" fill="#FF8FB1" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`) },
  shellOpen: { w: 110, h: 110, svg: svg(110, 110, `
    <path d="M55 52 Q12 50 10 26 Q16 4 55 4 Q94 4 100 26 Q98 50 55 52 Z" fill="#FFB3C7" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M55 58 Q10 60 10 82 Q16 106 55 106 Q94 106 100 82 Q100 60 55 58 Z" fill="#FFC9D7" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="55" cy="78" r="15" fill="#F4F7FF" stroke="${L}" stroke-width="4"/><circle cx="50" cy="73" r="5" fill="#fff"/>`) },
  gull: { w: 120, h: 70, svg: svg(120, 70, `
    <path d="M8 30 Q34 6 60 34 Q86 6 112 30 Q86 20 60 46 Q34 20 8 30 Z" fill="#FFFFFF" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <ellipse cx="60" cy="42" rx="16" ry="12" fill="#fff" stroke="${L}" stroke-width="4"/>
    <circle cx="56" cy="38" r="3" fill="${L}"/><path d="M68 42 L82 46 L68 50 Z" fill="#FFB020" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`) },
  // Tukik (bayi penyu) untuk ikon hitungan di Antar Tukik ke Laut.
  tukikIcon: { w: 100, h: 100, svg: svg(100, 100, `
    <ellipse cx="22" cy="38" rx="10" ry="16" fill="#5FBF7A" stroke="${L}" stroke-width="4" transform="rotate(-30 22 38)"/>
    <ellipse cx="78" cy="38" rx="10" ry="16" fill="#5FBF7A" stroke="${L}" stroke-width="4" transform="rotate(30 78 38)"/>
    <ellipse cx="28" cy="76" rx="8" ry="13" fill="#5FBF7A" stroke="${L}" stroke-width="4" transform="rotate(30 28 76)"/>
    <ellipse cx="72" cy="76" rx="8" ry="13" fill="#5FBF7A" stroke="${L}" stroke-width="4" transform="rotate(-30 72 76)"/>
    <circle cx="50" cy="20" r="14" fill="#7ED18A" stroke="${L}" stroke-width="4"/>
    <circle cx="44" cy="18" r="3.5" fill="${L}"/><circle cx="56" cy="18" r="3.5" fill="${L}"/>
    <ellipse cx="50" cy="58" rx="28" ry="32" fill="#3E8F5A" stroke="${L}" stroke-width="5"/>
    <circle cx="50" cy="58" r="9" fill="#6CC28A"/><circle cx="50" cy="38" r="6" fill="#6CC28A"/><circle cx="50" cy="78" r="6" fill="#6CC28A"/>
    <circle cx="35" cy="50" r="5.5" fill="#6CC28A"/><circle cx="65" cy="50" r="5.5" fill="#6CC28A"/><circle cx="35" cy="67" r="5.5" fill="#6CC28A"/><circle cx="65" cy="67" r="5.5" fill="#6CC28A"/>`) },
  castle: { w: 140, h: 130, svg: svg(140, 130, `
    <path d="M10 124 L10 70 L26 70 L26 58 L40 58 L40 70 L56 70 L56 40 L70 26 L84 40 L84 70 L100 70 L100 58 L114 58 L114 70 L130 70 L130 124 Z" fill="#F6D58E" stroke="${L}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M58 124 L58 96 Q70 82 82 96 L82 124 Z" fill="#C98A4B" stroke="${L}" stroke-width="4"/>
    <circle cx="70" cy="56" r="5" fill="${L}"/><path d="M70 26 L70 8 L86 14 L70 20" fill="#FF5C7A" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="28" cy="96" r="4" fill="#fff" opacity="0.7"/><circle cx="112" cy="100" r="4" fill="#fff" opacity="0.7"/>`) }
};
function crab(pinch){
  const claw = (x, flip) => pinch
    ? `<path d="M${x} 44 q${flip * 14} -26 ${flip * 2} -38 q${flip * -4} 12 ${flip * -14} 8 q${flip * 8} -16 ${flip * -6} -12 q${flip * -16} 14 ${flip * 4} 42 z" fill="#FF6B4A" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`
    : `<path d="M${x} 46 q${flip * 18} -16 ${flip * 8} -36 q${flip * -2} 14 ${flip * -12} 12 q${flip * 4} -14 ${flip * -8} -10 q${flip * -14} 18 ${flip * 12} 34 z" fill="#FF6B4A" stroke="${L}" stroke-width="4" stroke-linejoin="round"/>`;
  return `${claw(38, -1)}${claw(132, 1)}
    <path d="M30 88 l-20 14 M36 96 l-16 18 M140 88 l20 14 M134 96 l16 18" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="85" cy="80" rx="54" ry="34" fill="#FF6B4A" stroke="${L}" stroke-width="5"/>
    <path d="M70 46 L70 30 M100 46 L100 30" stroke="${L}" stroke-width="4"/>${eye(70, 26, 9)}${eye(100, 26, 9)}
    <path d="M72 88 Q85 ${pinch ? 104 : 98} 98 88" stroke="${L}" stroke-width="4" fill="${pinch ? L : "none"}" stroke-linecap="round"/>
    <ellipse cx="52" cy="84" rx="8" ry="4.5" fill="#FFB3C7" opacity="0.9"/><ellipse cx="118" cy="84" rx="8" ry="4.5" fill="#FFB3C7" opacity="0.9"/>`;
}
export const ART4_KEYS = Object.keys(ART4);
export const art4Svg = key => ART4[key] && ART4[key].svg;

export const hasArt4 = scene => ART4_KEYS.every(k => scene.textures.exists(k));
export function loadArt4(scene, keys = ART4_KEYS){
  const tx = scene.textures, scale = scene.game.registry.get("artScale") || 1.5;
  return Promise.all(keys.map(key => new Promise(resolve => {
    if (tx.exists(key)) return resolve();
    const a = ART4[key], img = new Image();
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

