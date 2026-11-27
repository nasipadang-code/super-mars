# Super Mars

Dunia bermain dan belajar untuk anak usia 2 sampai 10 tahun, bersama Mars si kucing abu-abu berjubah pahlawan. Tanpa server, tanpa akun, tanpa iklan. Semua berjalan di perangkat.

Alamat: https://nasipadang-code.github.io/super-mars/

Rencana dan statusnya ada di [ROADMAP.md](ROADMAP.md). Panduan lain ada di folder `docs/`:
[menerbitkan ke Google Play](docs/PLAYSTORE.md), [mengganti suara dengan rekaman](docs/SUARA.md), dan [hasil uji](docs/QA.md).

## Isi

**Rumah Mars** adalah layar pertama. Anak mengelus Mars, menyeret makanan ke mulutnya, memandikannya sampai berbusa, menidurkannya, dan mengajaknya bicara (Mars menirukan suara anak). Gambar buatan anak dipajang di dindingnya.

**Bermain bebas** (tanpa benar atau salah):

| Tempat | Yang dilakukan anak |
|---|---|
| Lemari Kostum | Memilih warna jubah dan topeng, lambang, dan topi. Kostum dipakai Mars di semua layar. |
| Dapur Bebas | Menyeret bahan ke blender atau wajan, lalu menyajikannya. Reaksi Mars bergantung pada campurannya. |
| Studio Musik | Delapan kucing delapan nada, tiga drum, merekam dan memutar lagu sendiri, empat lagu panduan. |
| Papan Gambar | Kuas tiga ukuran, delapan warna, cap, penghapus. Hasilnya bisa dipajang di Rumah Mars. |
| Mewarnai | Enam gambar, ketuk untuk mengisi warna. Warna tersimpan. |
| Taman Mars | Menanam, menyiram dengan menyeret penyiram, memetik. Buahnya masuk ke baki makanan Mars. |
| Album Stiker | Tiga halaman latar. Stiker baru terbuka setiap satu putaran selesai. |
| Teman Mars | Bermain dengan kucing-kucing yang sudah dikumpulkan. |

**Petualangan dan belajar** (38 game bertingkat empat, ditambah Peta Petualangan yang merangkainya):

| Kelompok | Game |
|---|---|
| Petualangan | Peta Petualangan, Super Mars Terbang, Misi Super Mars, Cerita Mars |
| Ketangkasan | Tepuk Nyamuk, Siram Bebek, Pecah Balon, Tangkap Buah, Lempar Bola |
| Berpikir | Ingat Kartu, Ikuti Mars, Mana yang Beda?, Lanjutkan Pola, Puzzle Belahan, Labirin Mars, Koding Mars |
| Angka | Hitung Kucing, Tambah Kucing, Kurang Balon, Lebih Banyak Mana?, Hitung Cepat, Perkalian, Bagi Rata, Pecahan Pizza, Jam Berapa?, Hitung Uang |
| Huruf dan membaca | Kenal Huruf, Tulis Huruf, Suku Kata, Susun Kata, Baca Kata, Kata Inggris |
| Mengenal | Balon Warna, Tebak Buah, Teman Bentuk, Bentuk Berwarna, Dengar & Cari |
| Sehari-hari | Dapur Mars, Aku Bisa Sendiri |

Menu hanya menampilkan game yang cocok untuk usia anak (diatur di "Untuk orang tua"). Tombol "Tampilkan semua game" membuka semuanya.

| Usia | Yang ditampilkan |
|---|---|
| 2 sampai 3 tahun | warna, bentuk, buah, berhitung sampai 10, ketangkasan, puzzle, rutinitas |
| 4 sampai 5 tahun | huruf, menulis, suku kata, pola, penjumlahan, pengurangan, labirin, koding awal |
| 6 sampai 7 tahun | membaca kata, perkalian awal, pecahan, jam, uang, koding |
| 8 tahun ke atas | perkalian, pembagian, pecahan senilai, hitung cepat ratusan, uang kembalian, kata Inggris, koding, labirin besar |

## Aturan main

- Satu putaran berisi 5 bintang, kira-kira 2 sampai 3 menit.
- Jawaban keliru tidak disalahkan. Pilihan yang keliru meredup, dan setelah dua kali keliru pilihan yang benar berdenyut.
- Setiap game naik tingkat sendiri begitu anak menyelesaikan satu putaran nyaris tanpa keliru.
- Setiap putaran selesai: satu kucing teman Mars datang (ada delapan), satu stiker baru terbuka, dan Mars menjadi sedikit lapar, kotor, dan lelah sehingga anak kembali merawatnya.
- **Peta Petualangan** merangkai game menjadi jalur sepuluh titik per pulau. Selesai satu game, Mars maju satu titik.
- **Tantangan** (lima game ketangkasan): tiga nyawa, waktu terus berkurang, sasaran makin cepat. Skor tertinggi dicatat sebagai rekor.
- Setelah semua game untuk usia itu selesai, level naik dan semuanya sedikit lebih sulit.
- Setiap putaran dibuka dengan favorit si kecil: warna oranye, benda bulat, atau jeruk.

## Untuk orang tua

Tombol roda gigi di Rumah Mars (atau "Untuk orang tua" di menu) berisi nama panggilan, usia, pilihan dan gaya suara, musik latar (bawaan: mati), dan level. Semuanya hanya tersimpan di perangkat yang dipakai.

Super Mars bisa dipasang seperti aplikasi dari Chrome (menu, lalu "Tambahkan ke layar utama") dan tetap bisa dibuka tanpa internet setelah kunjungan pertama.

## Susunan berkas

| Berkas | Isi |
|---|---|
| `index.html` | Kerangka halaman, gaya dasar, mesin game, 23 game pertama, suara, menu, panel orang tua |
| `home.js`, `home.css` | Rumah Mars |
| `play.js` | Tujuh tempat bermain bebas |
| `learn.js` | Peta Petualangan dan 15 game belajar |
| `play.css` | Gaya untuk `play.js` dan `learn.js`, kostum, latar arena |
| `audio.js` | Musik latar yang dibuat langsung oleh perangkat |
| `fx.js` | Kilau bintang di setiap ketukan |
| `audio/manifest.json` | Daftar rekaman suara (kosong sampai ada rekaman) |
| `sw.js`, `manifest.webmanifest`, `icons/` | Pemasangan dan pemakaian tanpa internet |
| `privacy.html` | Kebijakan privasi |
| `play/` | Bahan untuk Google Play: gambar fitur, tangkapan layar, teks toko, contoh pengaturan |

## Catatan teknis

- JavaScript, CSS, dan HTML biasa tanpa pustaka dan tanpa proses build. Gambar dibuat dengan SVG, bunyi efek dengan Web Audio, suara bacaan dengan Web Speech.
- Modul tambahan memakai antarmuka `window.SM` dari `index.html`. Game baru didaftarkan dengan `SM.register(id, def)`: game kuis memberi fungsi `make` yang menghasilkan soal, game dengan cara main sendiri memberi fungsi `start`.
- Satu-satunya yang dimuat dari luar adalah huruf Fredoka dari Google Fonts.
- Halaman memakai Content-Security-Policy yang hanya mengizinkan berkas dari alamat sendiri.
- Menambahkan `?uji=1` di belakang alamat mempercepat jeda antarsoal untuk keperluan uji.
- Setiap kali isi berkas berubah, naikkan nama `CACHE` di `sw.js` supaya perangkat mengambil versi baru.
