// Super Mars: supaya bisa dibuka tanpa internet setelah kunjungan pertama.
// Jaringan dicoba dulu agar versi terbaru selalu sampai. Kalau jaringan gagal atau terlalu lambat, pakai salinan tersimpan.
// Versi lama sekarang di folder lama/. Nama salinannya berawalan super-mars-lama- supaya tidak bertabrakan dengan Super Mars 2 di alamat utama.
var CACHE = "super-mars-lama-v1";
var FILES = [
  "./", "index.html", "home.js", "home.css", "play.js", "play.css", "learn.js", "audio.js", "fx.js", "audio/manifest.json",
  "manifest.webmanifest", "privacy.html", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"
];
var SLOW_MS = 4000;

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf("super-mars-lama-") === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

function fromCache(req){
  return caches.match(req, { ignoreSearch:true }).then(function(hit){
    // halaman yang belum pernah tersimpan (misalnya alamat dengan tambahan di belakangnya) tetap membuka aplikasinya
    if (hit || req.mode !== "navigate") return hit;
    return caches.match("index.html");
  });
}
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(new Promise(function(resolve, reject){
    var settled = false;
    function done(res){ if (!settled && res){ settled = true; resolve(res); return true; } return false; }
    // jaringan lambat: jangan biarkan anak menunggu, pakai salinan tersimpan bila ada
    var timer = setTimeout(function(){ fromCache(req).then(done); }, SLOW_MS);
    fetch(req).then(function(res){
      clearTimeout(timer);
      // hanya jawaban yang berhasil yang disimpan, supaya halaman galat tidak ikut tersimpan
      if (res && (res.ok || res.type === "opaque")){
        var copy = res.clone();
        caches.open(CACHE).then(function(c){ return c.put(req, copy); }).catch(function(){});
      }
      done(res);
    }).catch(function(){
      clearTimeout(timer);
      fromCache(req).then(function(hit){
        if (done(hit)) return;
        if (!settled){ settled = true; reject(new TypeError("offline")); }
      });
    });
  }));
});
