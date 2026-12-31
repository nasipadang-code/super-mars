// Super Mars 2: supaya bisa dibuka tanpa internet setelah kunjungan pertama, dan bisa dipasang di layar HP.
// Jaringan dicoba dulu agar versi terbaru selalu sampai; kalau gagal atau lambat, pakai salinan tersimpan.
// VERSION diisi otomatis oleh tools/bundle.mjs.
const VERSION = "40a207f45c";
const CACHE = "sm2-" + VERSION;
const FILES = ["./", "index.html", "vendor/phaser.min.js", "dist/game.js?v=" + VERSION, "manifest.webmanifest", "fonts/Fredoka-latin.woff2",
  "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png",
  // efek suara retro (tools/sfxr.mjs)
  ...["lompat", "lompat2", "jeruk", "bintang", "benar", "salah", "tabrak", "mendarat", "ciprat", "hitung", "mulai", "ketuk", "kunci", "langkah", "menang"].map(n => "sfx/" + n + ".wav")];
const SLOW_MS = 4000;

const fill = () => caches.open(CACHE).then(c => c.addAll(FILES));
self.addEventListener("install", e => { e.waitUntil(fill().then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  // Hapus salinan lama Super Mars 2 (sm2-) dan salinan versi lama yang dulu tinggal di alamat ini (super-mars-v...).
  // Salinan versi lama di folder lama/ (super-mars-lama-) tidak disentuh.
  const usang = k => (k.startsWith("sm2-") && k !== CACHE) || /^super-mars-v\d/.test(k);
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(usang).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function fromCache(req){
  return caches.match(req).then(hit => hit || caches.match(req, { ignoreSearch: true })).then(hit => {
    if (hit || req.mode !== "navigate") return hit;
    return caches.match("index.html");
  });
}
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Salinan bisa terhapus oleh aplikasi lain di alamat yang sama; isi ulang diam-diam saat halaman dibuka.
  if (req.mode === "navigate") e.waitUntil(caches.has(CACHE).then(ok => ok || fill()).catch(() => {}));
  e.respondWith(new Promise((resolve, reject) => {
    let settled = false;
    const done = res => { if (!settled && res){ settled = true; resolve(res); return true; } return false; };
    const timer = setTimeout(() => fromCache(req).then(done), SLOW_MS);
    fetch(req).then(res => {
      clearTimeout(timer);
      if (res && res.ok){ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); done(res); return; }
      // Situs sedang bermasalah (misalnya 404 atau 5xx): pakai salinan tersimpan bila ada, supaya game tetap bisa dimainkan.
      if (res && res.status >= 400) fromCache(req).then(hit => done(hit || res));
      else done(res);
    }).catch(() => {
      clearTimeout(timer);
      fromCache(req).then(hit => { if (!done(hit) && !settled){ settled = true; reject(new TypeError("offline")); } });
    });
  }));
});
