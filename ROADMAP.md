# Peta jalan Super Mars

Tujuan: Super Mars menjadi aplikasi bermain dan belajar untuk anak 2 sampai 10 tahun, dengan Mars si kucing pahlawan sebagai ikon, yang layak terbit di Google Play.

## Status singkat (Versi 20)

| Tahap | Isi | Status |
|---|---|---|
| 1. Mars hidup dan bisa dipasang | Rumah Mars, kebutuhan Mars, pilihan usia, pemasangan, tanpa internet, kebijakan privasi | Selesai |
| 2. Dunia bermain bebas | Lemari kostum, dapur bebas, studio musik, papan gambar, mewarnai, taman, album stiker | Selesai |
| 3. Petualangan belajar per usia | Peta petualangan, 15 game baru untuk usia 4 sampai 10, menu per usia, cerita bercabang | Selesai |
| 4. Kualitas produksi | Musik latar, jalur suara rekaman, latar arena berganti, kode dipecah per modul, uji otomatis | Bagian kode selesai. Rekaman suara, ilustrasi, dan uji dengan anak menunggu pemilik |
| 5. Google Play | Bahan toko, panduan, contoh pengaturan pembungkus | Bahan siap. Akun, kunci, domain, dan pengajuan hanya bisa dikerjakan pemilik |

Versi 20 menambah gerak dan suasana: Mars bernapas, berkedip, dan mengibaskan ekor di semua layar, kilau bintang di setiap ketukan, latar bertema di tiap tempat, dan sinar berputar di layar hasil.

Rincian uji ada di [docs/QA.md](docs/QA.md).

## Apa kata riset

1. **Anak kecil lebih betah di mainan digital terbuka daripada di kuis.** Aplikasi yang paling dipuji untuk usia 2 sampai 5 tahun (Sago Mini World, Toca Boca, Pok Pok) tidak memakai skor, waktu, atau kalah. Setiap sentuhan menghasilkan sesuatu, dan anak bebas bereksperimen.
2. **Aplikasi yang mengikuti tempo anak lebih baik untuk perhatian dan interaksi dengan orang tua** daripada yang terus menuntut respons cepat (riset Joan Ganz Cooney Center).
3. **Kuis tertutup yang hanya menguji apa yang sudah diketahui adalah kelemahan umum aplikasi edukasi.** Studi UC Irvine menyarankan aktivitas terbuka yang menantang, dengan umpan balik yang menjelaskan, bukan sekadar "coba lagi".
4. **Anak di bawah 3 tahun sulit memindahkan pelajaran dari layar ke dunia nyata tanpa orang dewasa.** Karena itu setiap game memberi satu ide kegiatan nyata bersama orang tua di layar hasil.
5. **Google Play menyarankan aplikasi untuk usia 5 tahun ke bawah tidak memakai hukuman**, karena anak seusia itu masih belajar mengelola emosi.
6. **Membaca bahasa Indonesia paling umum diajarkan lewat suku kata**: mulai dari suku kata terbuka (ba, bi, bu), lalu merangkainya menjadi kata. Game Suku Kata, Susun Kata, dan Baca Kata mengikuti urutan itu.
7. **Kurikulum Merdeka** menaruh bilangan sampai 100, penjumlahan dan pengurangan sampai 20, serta setengah dan seperempat di Fase A (kelas 1 dan 2), lalu bilangan sampai 10.000, perkalian dan pembagian, pecahan senilai, dan uang di Fase B (kelas 3 dan 4). Tingkat game Angka disusun mengikuti urutan itu.
8. **Pemrograman untuk usia 5 sampai 7 tahun** paling cocok berupa menyusun urutan perintah (seperti ScratchJr). Koding Mars memakai antrean panah.

## Empat pilar

| Pilar | Isi | Status |
|---|---|---|
| Mars yang hidup | Dielus, diberi makan, dimandikan, ditidurkan, menirukan suara anak, punya kebutuhan, bisa didandani | Ada |
| Dunia bermain bebas | Tujuh tempat yang bisa diutak-atik tanpa benar atau salah, saling terhubung (taman ke makanan, gambar ke dinding, kostum ke semua layar) | Ada |
| Petualangan belajar | 38 game bertingkat, peta petualangan, menu per usia | Ada |
| Bersama orang tua | Ide kegiatan nyata di tiap layar hasil. Mode berdua dan laporan kemajuan belum ada | Sebagian |

## Yang belum dan mengapa

| Hal | Mengapa belum | Langkah berikutnya |
|---|---|---|
| Suara rekaman | Ruang kerja tidak punya mesin suara dan tidak bisa mendengar hasilnya. Suara perangkat tetap dipakai | Rekam kalimat di [docs/SUARA.md](docs/SUARA.md), taruh di folder `audio/`. Kodenya sudah siap memutar rekaman |
| Ilustrasi dan animasi profesional | Semua gambar dibuat dengan kode | Ilustrator, bila ingin tampilan setara aplikasi berbayar |
| Lagu yang dinyanyikan dan video | Butuh rekaman manusia | Bisa menyusul bersama suara rekaman |
| Huruf disimpan sendiri | Berkas huruf tidak bisa diunduh dari ruang kerja | Unduh Fredoka, taruh di repositori |
| Uji di HP sungguhan dan dengan anak | Uji yang ada berjalan di peramban otomatis | Coba di HP keluarga, catat yang membosankan atau membingungkan |
| Terbit di Google Play | Butuh akun, pembayaran, kunci, dan domain milik pemilik | Ikuti [docs/PLAYSTORE.md](docs/PLAYSTORE.md) |
| Mode berdua dan laporan untuk orang tua | Belum dikerjakan | Tahap berikutnya |

## Yang perlu diputuskan pemilik

- **Nama dan merek.** "Super Mars" terdengar dekat dengan merek gim terkenal. Periksa dulu sebelum mendaftar ke toko.
- **Suara:** rekaman keluarga, pengisi suara, atau layanan suara berbayar.
- **Jenis akun Play:** pribadi (wajib uji tertutup 12 penguji selama 14 hari) atau organisasi.
- **Domain** untuk alamat tetap.
- **Model biaya:** gratis sepenuhnya, atau sebagian berbayar. Ini memengaruhi aturan Families Policy yang berlaku.

## Gagasan untuk tahap berikutnya

- Mode berdua: anak dan orang tua bergantian di satu layar.
- Laporan singkat untuk orang tua: game yang paling sering dimainkan dan yang masih sulit.
- Lebih banyak cerita, halaman mewarnai, dan lagu panduan.
- Membaca kalimat dan cerita pendek untuk usia 7 ke atas.
- Pengukuran (panjang, berat) dan bangun datar untuk Fase B.
- Bahasa Inggris sebagai bahasa tampilan kedua.
