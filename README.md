# Super Mars 2

Dunia bermain dan belajar untuk anak, bersama Mars si kucing pahlawan dan Super L di Kota Jeruk. Tanpa server, tanpa akun, tanpa iklan, tanpa pembelian.

- Alamat utama: https://nasipadang-code.github.io/super-mars/
- Versi lama (Super Mars pertama) tetap utuh di folder `lama/`: https://nasipadang-code.github.io/super-mars/lama/
- Alamat lama `v2/` meneruskan ke alamat utama. Progres anak tetap sama, karena tersimpan per situs, bukan per folder.

- Main: `index.html` (Kota Jeruk, misi Pasukan Nyamuk, misi Bola Super)
- Lembar desain Fase 3: `desain.html`
- Mesin: Phaser 3.90.0 (lisensi MIT, `vendor/`). Kode ditulis di `src/` lalu digabung menjadi `dist/game.js` dengan `node tools/bundle.mjs` (tanpa paket tambahan); jalankan setiap kali `src/` berubah, supaya HP tidak memakai campuran berkas lama dari cache
- Semua gambar dibuat sendiri sebagai SVG di `src/core/art.js`; efek suara dan musik dibuat dengan Web Audio di `src/core/audio.js`
- Suara bicara sementara memakai suara bawaan perangkat
- Progres disimpan hanya di perangkat (`localStorage`, kunci `sm2`); tidak ada data yang dikirim ke mana pun, tidak ada iklan, tidak ada pembelian
- Pengaturan orang tua: tahan tombol roda gigi 3 detik

## Struktur

```
src/main.js            titik masuk
src/core/              gambar, suara, simpanan, tingkat adaptif, tombol
src/scenes/            layar pembuka, Kota Jeruk, perayaan
src/missions/          nyamuk.js, bola.js
test/logic.test.mjs    uji logika (node test/logic.test.mjs)
```

## Tingkat adaptif

3 ronde berhasil beruntun: naik satu tingkat. 2 ronde berat beruntun: turun satu tingkat. Lima tingkat per misi.
