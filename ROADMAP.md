# Peta jalan Super Mars

Tujuan: Super Mars menjadi aplikasi bermain dan belajar untuk anak 2 sampai 10 tahun, dengan Mars si kucing pahlawan sebagai ikon, yang layak terbit di Google Play.

## Apa kata riset

1. **Anak kecil lebih betah di mainan digital terbuka daripada di kuis.** Aplikasi yang paling dipuji untuk usia 2 sampai 5 tahun (Sago Mini World, Toca Boca, Pok Pok) tidak memakai skor, waktu, atau kalah. Setiap sentuhan menghasilkan sesuatu, dan anak bebas bereksperimen.
2. **Aplikasi yang mengikuti tempo anak lebih baik untuk perhatian dan interaksi dengan orang tua** daripada yang terus menuntut respons cepat (riset Joan Ganz Cooney Center).
3. **Kuis tertutup yang hanya menguji apa yang sudah diketahui adalah kelemahan umum aplikasi edukasi.** Studi UC Irvine menyarankan aktivitas terbuka yang menantang, dengan umpan balik yang menjelaskan, bukan sekadar "coba lagi".
4. **Anak di bawah 3 tahun sulit memindahkan pelajaran dari layar ke dunia nyata tanpa orang dewasa.** Karena itu setiap aktivitas perlu punya jembatan ke kegiatan nyata bersama orang tua.
5. **Google Play menyarankan aplikasi untuk usia 5 tahun ke bawah tidak memakai hukuman**, karena anak seusia itu masih belajar mengelola emosi.

Kesimpulan untuk Super Mars: 23 game yang ada sebagian besar berupa kuis pilih-jawaban. Itu sebabnya anak 2,5 tahun cepat bosan. Arah baru: Mars yang hidup dan dunia yang bisa dimainkan bebas, dengan game sebagai kegiatan di dalam dunia itu.

## Empat pilar

| Pilar | Isi | Status |
|---|---|---|
| Mars yang hidup | Dielus, diberi makan, dimandikan, ditidurkan, menirukan suara anak, punya kebutuhan | Tahap 1 selesai |
| Dunia bermain bebas | Ruangan dan tempat yang bisa diutak-atik tanpa benar atau salah: dapur, taman, lemari kostum, studio musik, papan gambar | Tahap 2 |
| Petualangan belajar | Game per usia, dirangkai sebagai misi dan peta, bukan daftar menu | Sebagian ada, dirombak di Tahap 3 |
| Bersama orang tua | Kegiatan dunia nyata, mode berdua, laporan kemajuan | Tahap 4 |

## Tahapan

### Tahap 1: Mars hidup dan bisa dipasang (selesai)
- Rumah Mars sebagai layar pertama: elus, makan dengan menyeret, mandi dengan menggosok, tidur, bicara.
- Kebutuhan Mars turun seiring waktu dan setelah bermain, sehingga anak punya alasan kembali.
- Pilihan usia menentukan tingkat awal.
- Bisa dipasang ke layar utama dan dibuka tanpa internet.
- Halaman kebijakan privasi.

### Tahap 2: Dunia bermain bebas
- **Lemari kostum:** jubah, topeng, topi, warna. Kostum dipakai Mars di semua game.
- **Dapur bebas:** campur bahan apa saja, lihat reaksi Mars. Tidak ada pesanan yang harus benar.
- **Studio musik:** tiap kucing satu nada, bisa merekam lagu pendek sendiri.
- **Papan gambar dan mewarnai:** hasilnya dipajang di dinding Rumah Mars.
- **Taman:** menanam biji, menyiram, memetik buah, lalu buahnya dipakai memberi makan Mars.
- **Album stiker** sebagai hadiah yang bisa ditempel bebas.
- Teman-teman kucing tinggal di rumah dan bisa dikunjungi.

### Tahap 3: Petualangan belajar per usia
- **Peta petualangan:** satu jalur berisi titik-titik. Selesai satu kegiatan, Mars berjalan ke titik berikutnya.
- **2 sampai 3 tahun:** sebab-akibat, mencocokkan, memilah, lagu dan irama.
- **4 sampai 5 tahun:** berhitung, pola, huruf, menulis, labirin, memori.
- **6 sampai 7 tahun:** membaca suku kata dan kata, penjumlahan dan pengurangan, jam, uang, logika.
- **8 sampai 10 tahun:** perkalian, pecahan, membaca cerita pendek, teka-teki logika, dasar pemrograman dengan blok perintah untuk menggerakkan Mars.
- Game ketangkasan dengan tema berganti (laut, luar angkasa, kota).
- Cerita interaktif: anak memilih apa yang dilakukan Mars, dan ceritanya bercabang.

### Tahap 4: Kualitas produksi
- **Suara rekaman.** Suara mesin di perangkat adalah kelemahan terbesar saat ini. Perlu pengisi suara manusia atau layanan suara berbayar, lalu berkasnya disimpan di aplikasi.
- **Musik dan lagu.**
- **Gambar dan animasi** yang lebih kaya, sebaiknya dengan ilustrator.
- Memecah `index.html` menjadi modul per game supaya mudah dirawat.
- Uji dengan beberapa anak dari tiap kelompok usia.

### Tahap 5: Google Play
1. Akun pengembang Google Play (biaya pendaftaran sekali bayar).
2. Membungkus aplikasi web dengan Trusted Web Activity memakai Bubblewrap atau PWABuilder. Aplikasi web yang sudah bisa dipasang (Tahap 1) adalah syaratnya.
3. Alamat tetap milik sendiri (domain) dan berkas `assetlinks.json` untuk membuktikan kepemilikan.
4. Mengisi Target Audience and Content di Play Console dan mematuhi Families Policy: konten sesuai anak, kebijakan privasi yang akurat, tanpa iklan yang tidak bersertifikat, tanpa pengumpulan data anak.
5. Bahan toko: ikon, gambar fitur 1024 x 500, tangkapan layar, deskripsi.
6. Uji tertutup sebelum rilis. Syarat jumlah penguji untuk akun baru perlu dicek di Play Console saat mendaftar.
7. Setelah rilis: mendaftar program Teacher Approved.

## Yang perlu diputuskan pemilik

- **Suara:** rekaman keluarga, pengisi suara, atau layanan suara berbayar.
- **Nama dan merek:** memeriksa apakah nama "Super Mars" aman dipakai sebagai merek di Play Store.
- **Model biaya:** gratis sepenuhnya, atau sebagian berbayar. Ini memengaruhi aturan Families Policy yang berlaku.
- **Domain** untuk alamat tetap.

## Batas saat ini

- Suara bacaan memakai mesin suara perangkat, jadi kualitasnya berbeda-beda.
- Belum ada video atau lagu yang dinyanyikan.
- Semua gambar dibuat dengan kode, belum oleh ilustrator.
- Belum diuji dengan anak selain anak pemilik.
