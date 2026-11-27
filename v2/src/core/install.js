// Pasang di layar HP: daftarkan service worker (supaya jalan tanpa internet) dan simpan tawaran pasang dari browser.
// Tawaran itu hanya dipakai dari Pengaturan orang tua, jadi anak tidak pernah melihat jendela pemasangan.
let deferred = null, installed = false;
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
window.addEventListener("appinstalled", () => { installed = true; deferred = null; });

export function registerSW(){
  if (!("serviceWorker" in navigator) || location.protocol !== "https:") return;
  const go = () => navigator.serviceWorker.register("sw.js").catch(() => {});
  if (document.readyState === "complete") go(); else window.addEventListener("load", go);
}

// "terpasang": sudah dibuka sebagai aplikasi; "siap": browser menawarkan pemasangan; "manual": pasang lewat menu browser.
export function installState(){
  const standalone = matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  if (installed || standalone) return "terpasang";
  if (new URLSearchParams(location.search).get("pasang") === "manual") return "manual"; // uji
  return deferred ? "siap" : "manual";
}

export function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }

export function promptInstall(){
  if (!deferred) return Promise.resolve(false);
  const e = deferred; deferred = null;
  e.prompt();
  return e.userChoice.then(c => { if (c.outcome === "accepted") installed = true; return c.outcome === "accepted"; }).catch(() => false);
}
