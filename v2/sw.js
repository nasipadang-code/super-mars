// Super Mars 2 pindah ke alamat utama. Service worker lama di folder v2/ diganti dengan ini supaya melepas dirinya sendiri.
// Salinan tersimpan tidak dihapus di sini, karena alamat utama yang mengurusnya.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => {
  e.waitUntil(self.registration.unregister()
    .then(() => self.clients.matchAll({ type: "window" }))
    .then(list => Promise.all(list.map(c => c.navigate(new URL("../", self.registration.scope).href).catch(() => {})))));
});
