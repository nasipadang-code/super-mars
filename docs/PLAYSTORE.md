# Menerbitkan Super Mars ke Google Play

Super Mars adalah aplikasi web yang bisa dipasang (PWA). Google Play menerima aplikasi seperti ini bila dibungkus sebagai **Trusted Web Activity (TWA)**: aplikasi Android tipis yang membuka alamat Super Mars tanpa bilah alamat. Isi aplikasinya tetap satu, yaitu situs ini, jadi setiap pembaruan di GitHub langsung sampai ke pengguna tanpa unggah ulang ke Play.

## Yang sudah siap di repositori

| Bahan | Letak | Catatan |
|---|---|---|
| Manifest aplikasi | `manifest.webmanifest` | nama, warna, ikon, layar tegak |
| Ikon 192, 512, dan maskable 512 | `icons/` | ikon 512 dipakai juga sebagai ikon toko |
| Bisa dibuka tanpa internet | `sw.js` | diuji: aplikasi tetap terbuka saat jaringan dimatikan |
| Kebijakan privasi | `privacy.html` | alamatnya diisi di Play Console |
| Gambar fitur 1024 x 500 | `play/feature-1024x500.png` | PNG tanpa transparansi |
| Tangkapan layar 1080 x 1920 | `play/screenshots/` | sembilan gambar, perbandingan 9:16 |
| Teks toko (Indonesia dan Inggris) | `play/listing.md` | judul, deskripsi singkat, deskripsi lengkap |
| Contoh pengaturan pembungkus | `play/twa-manifest.json` | untuk Bubblewrap; nilai bertanda `GANTI` harus diisi |
| Contoh bukti kepemilikan alamat | `play/assetlinks.json` | sidik jari kunci harus diisi |

Tangkapan layar dan gambar fitur dibuat di ruang kerja tanpa huruf Fredoka (huruf itu tidak bisa diunduh dari sana), jadi hurufnya sedikit berbeda dari tampilan asli. Sebaiknya ambil ulang tangkapan layar dari HP sungguhan sebelum rilis.

## Yang hanya bisa dikerjakan pemilik

Saya tidak bisa membuat akun, membayar, atau memegang kunci tanda tangan. Bagian ini harus dikerjakan sendiri.

1. **Akun pengembang Google Play.** Ada biaya pendaftaran sekali bayar dan verifikasi identitas. Pilih jenis akun dengan sadar:
   - **Akun pribadi** yang dibuat setelah 13 November 2023 wajib menjalankan **uji tertutup dengan minimal 12 penguji yang ikut terus-menerus selama 14 hari** sebelum boleh mengajukan rilis produksi.
   - **Akun organisasi** tidak terkena syarat itu, tetapi butuh verifikasi badan usaha.
2. **Kunci tanda tangan.** Dibuat saat membungkus aplikasi. Simpan berkas kunci dan kata sandinya di tempat aman. Jangan dimasukkan ke repositori.
3. **Alamat tetap dan bukti kepemilikan.** Lihat bagian berikut.
4. **Formulir Play Console.** Lihat daftar di bawah.
5. **12 penguji** (bila akun pribadi): keluarga dan teman yang punya HP Android dan akun Google.

## Alamat dan `assetlinks.json`

Agar aplikasi tampil penuh tanpa bilah alamat, Android memeriksa berkas `https://<domain>/.well-known/assetlinks.json`. Berkas itu **harus berada di akar domain**, bukan di dalam folder proyek.

Alamat Super Mars sekarang `https://nasipadang-code.github.io/super-mars/`. Akar domainnya `nasipadang-code.github.io`, yang dilayani oleh repositori lain. Ada dua jalan:

- **Jalan A, tanpa biaya:** buat repositori bernama `nasipadang-code.github.io`, nyalakan GitHub Pages, lalu taruh `.well-known/assetlinks.json` dan berkas kosong `.nojekyll` di dalamnya. Berkas `.nojekyll` diperlukan supaya folder berawalan titik ikut diterbitkan.
- **Jalan B, domain sendiri:** beli domain, arahkan ke GitHub Pages proyek ini, lalu taruh `.well-known/assetlinks.json` di repositori ini. Alamat aplikasi menjadi lebih pendek dan tidak terikat pada nama akun GitHub.

Isi `assetlinks.json` memuat nama paket aplikasi dan sidik jari SHA-256 kunci tanda tangan. Bila memakai Play App Signing, Google menandatangani ulang aplikasi dengan kuncinya sendiri, jadi sidik jari yang dipakai adalah yang tertera di **Play Console, bagian App integrity, App signing**. Masukkan sidik jari itu (boleh bersama sidik jari kunci unggah).

## Langkah membungkus (cara termudah: PWABuilder)

1. Buka pwabuilder.com dan masukkan alamat Super Mars.
2. Pilih paket untuk Android. Isi nama paket (misalnya `com.namakamu.supermars`), nama aplikasi, dan versi. Nama paket tidak bisa diubah setelah terbit.
3. Pilih membuat kunci baru, lalu unduh hasilnya. Di dalamnya ada berkas `.aab` (yang diunggah ke Play), berkas kunci, dan `assetlinks.json`.
4. Terbitkan `assetlinks.json` di akar domain (Jalan A atau B di atas).
5. Di Play Console: buat aplikasi, unggah `.aab` ke **Internal testing** dulu, pasang di HP sendiri, dan pastikan bilah alamat tidak muncul.
6. Lanjut ke **Closed testing** dengan 12 penguji selama 14 hari (akun pribadi), lalu ajukan akses produksi.

Cara lain adalah Bubblewrap (baris perintah) dengan `play/twa-manifest.json` sebagai titik awal. Hasilnya sama.

## Formulir Play Console

| Bagian | Isi untuk Super Mars |
|---|---|
| Target audience and content | Anak: 5 tahun ke bawah, 6 sampai 8, 9 sampai 12. Karena menyasar anak, aplikasi wajib mematuhi Families Policy. |
| Ads | Tidak ada iklan. |
| Data safety | Tidak ada data yang dikumpulkan atau dibagikan. Nama panggilan, kemajuan, dan gambar hanya tersimpan di perangkat. Suara dari mikrofon diputar ulang di perangkat dan tidak disimpan. |
| Privacy policy | `https://nasipadang-code.github.io/super-mars/privacy.html` (atau alamat domain sendiri) |
| Content rating | Isi kuesioner IARC: tanpa kekerasan, tanpa pembelian, tanpa interaksi antarpengguna. |
| App category | Education. Tag: Educational, Kids. |
| Kontak pengembang | Alamat email yang boleh tampil di toko. Sebaiknya email khusus, bukan email pribadi. |

Play Console juga meminta verifikasi pengembang Android. Ikuti petunjuk yang muncul di halaman utama Play Console saat mendaftar.

## Kesesuaian dengan Families Policy

- **Konten sesuai anak:** tidak ada kekerasan, tautan keluar, obrolan, atau konten buatan pengguna yang dibagikan.
- **Tanpa iklan dan tanpa pembelian.**
- **Tanpa pengumpulan data:** tidak ada akun, analitik, atau pelacak.
- **Tanpa hukuman untuk anak kecil:** jawaban keliru tidak disalahkan. Mode Tantangan (tiga nyawa) bersifat pilihan dan terpisah.
- **Kebijakan privasi akurat** dan memuat penjelasan mikrofon serta huruf dari Google Fonts.

## Yang sebaiknya dibereskan sebelum rilis

1. **Nama.** "Super Mars" terdengar dekat dengan merek gim terkenal milik pihak lain. Periksa dulu apakah nama ini aman sebagai merek dan tidak ditolak peninjau toko. Siapkan nama cadangan, misalnya "Mars si Kucing Super".
2. **Huruf disimpan sendiri.** Huruf Fredoka sekarang dimuat dari Google Fonts, artinya ada permintaan ke server pihak ketiga. Untuk aplikasi anak, lebih baik berkas hurufnya (lisensi terbuka OFL) diunduh dan ditaruh di repositori. Saya tidak bisa mengunduhnya dari ruang kerja; begitu berkasnya ada, perubahannya hanya beberapa baris.
3. **Suara rekaman.** Lihat [SUARA.md](SUARA.md).
4. **Uji di HP sungguhan dan dengan anak sungguhan**, termasuk fitur Bicara (mikrofon) setelah dibungkus. Bila mikrofon tidak aktif di dalam aplikasi, Mars tetap menjawab dengan kalimatnya sendiri.
5. **Tangkapan layar asli** dari HP.
6. **Kontak di kebijakan privasi.** Google meminta kebijakan privasi memuat kontak pengembang. `privacy.html` sekarang merujuk ke kontak di halaman toko. Tambahkan alamat email khusus di sana begitu sudah ada. Saya sengaja tidak menuliskan email pribadi Anda di halaman publik.

## Setelah rilis

- Pantau ulasan dan laporan galat di Play Console.
- Aplikasi yang menyasar anak bisa dipertimbangkan untuk program Teacher Approved.

## Sumber

- [Syarat uji untuk akun pribadi baru](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google Play Families Policies](https://support.google.com/googleplay/android-developer/answer/9893335)
- [Mengatur target audience dan konten](https://support.google.com/googleplay/android-developer/answer/9285070)
