# Super Mars

Game edukasi untuk anak usia 2–10 tahun, dengan maskot si kecil dan Mars si kucing abu-abu. Tanpa server dan tanpa akun: `index.html` berisi semua game, `home.js` dan `home.css` berisi Rumah Mars.

## Arah produk

Super Mars sedang dikembangkan dari kumpulan game menjadi dunia bermain dengan Mars sebagai tokoh utamanya. Rencana lengkapnya ada di [ROADMAP.md](ROADMAP.md).

Layar pertama adalah **Rumah Mars**: anak mengelus Mars, menyeret makanan ke mulutnya, memandikannya dengan menggosok sampai berbusa, menidurkannya, dan mengajaknya bicara (Mars menirukan suara anak). Dari sana tombol "Ayo main" membuka semua game.

Super Mars bisa dipasang seperti aplikasi dari Chrome (menu, lalu "Tambahkan ke layar utama") dan tetap bisa dibuka tanpa internet setelah kunjungan pertama.

## Cara membuka

Buka `index.html` di Chrome atau Safari. Suara bacaan memakai mesin suara bawaan perangkat, jadi paling lancar di browser, bukan di dalam aplikasi lain.

## Isi

Dua puluh tiga game, dimainkan dengan ketukan, geseran, atau goresan jari:

| Game | Usia | Yang dilatih |
|---|---|---|
| Balon Warna | 2–3 tahun | Mengenali warna |
| Tebak Buah | 2–3 tahun | Mengenali buah dari gambar, bayangan, dan nama |
| Lempar Bola | 2–3 tahun | Sebab-akibat, berhitung, memilih warna |
| Tepuk Nyamuk | 2,5–6 tahun | Ketangkasan: mengetuk sasaran yang terbang, lalu memilah nyamuk dari kupu-kupu |
| Siram Bebek | 2,5–6 tahun | Ketangkasan: mengetuk bebek yang berenang, lalu memilih warna dan angka |
| Pecah Balon | 2,5–6 tahun | Ketangkasan: memecahkan balon yang naik, lalu memilih warna dan angka |
| Tangkap Buah | 3–6 tahun | Koordinasi mata dan tangan: menggeser keranjang, lalu menangkap satu jenis buah saja |
| Teman Bentuk | 2,5–3,5 tahun | Mengenali bentuk |
| Puzzle Belahan | 2,5–4 tahun | Memasangkan separuh gambar |
| Hitung Kucing | 2,5–4 tahun | Berhitung 1 sampai 10 |
| Dengar & Cari | 2–5 tahun | Warna, angka, dan kata dalam bahasa Indonesia dan Inggris |
| Aku Bisa Sendiri | 2–4 tahun | Urutan sikat gigi, ke toilet, dan mandi |
| Bentuk Berwarna | 3–4 tahun | Dua sifat sekaligus (bentuk dan warna) |
| Super Mars Terbang | 3–6 tahun | Koordinasi: Mars terbang mengikuti jari, mengambil benda yang disebut dan menghindari awan petir |
| Misi Super Mars | 3–6 tahun | Cerita penyelamatan berisi lima rintangan dari lima game berbeda |
| Ingat Kartu | 3–6 tahun | Daya ingat: mencari kartu berpasangan, 4 sampai 12 kartu |
| Ikuti Mars | 3,5–6 tahun | Daya ingat urutan: meniru urutan tombol yang makin panjang |
| Mana yang Beda? | 3–6 tahun | Mengelompokkan: mencari satu gambar yang tidak sekelompok |
| Lanjutkan Pola | 3–6 tahun | Pola berulang dan urutan angka |
| Tambah Kucing | 3,5–6 tahun | Penjumlahan dengan benda, sampai 10 |
| Dapur Mars | 3–6 tahun | Berhitung sambil memenuhi pesanan jus buah |
| Kenal Huruf | 3–5 tahun | Nama dan bentuk huruf |
| Tulis Huruf | 3,5–6 tahun | Menulis huruf dengan mengikuti titik-titik sesuai urutan goresan |

Selain itu ada **Kamar Mars**, tempat bermain dengan Mars dan kucing yang sudah dikumpulkan.

## Aturan main

- Satu putaran berisi 5 bintang, kira-kira 2 sampai 3 menit.
- Jawaban keliru tidak disalahkan. Pilihan yang keliru meredup, dan setelah dua kali keliru pilihan yang benar berdenyut.
- Setiap putaran selesai, satu kucing teman Mars datang (ada delapan).
- Setiap game naik tingkat sendiri begitu anak menyelesaikan satu putaran nyaris tanpa keliru.
- **Tantangan** (Super Mars Terbang, Tepuk Nyamuk, Siram Bebek, Pecah Balon, Tangkap Buah): tiga nyawa, waktu terus berkurang, sasaran makin cepat dan berganti tiap 5 kena. Skor tertinggi dicatat sebagai rekor.
- Semua game dimainkan di level yang sama. Setelah semua game selesai, level naik. Level 1 dan 2 memakai contoh gambar, level 3 dan 4 hanya menyebut nama. Di atas level 4 soal tetap di tingkat tertinggi, dan game ketangkasan makin cepat tiap naik level.
- Setiap putaran dibuka dengan favorit si kecil: warna oranye, benda bulat, atau jeruk.

## Untuk orang tua

Tombol "Untuk orang tua" di menu berisi nama panggilan anak, pilihan suara, gaya suara, dan level. Semua itu, termasuk level dan koleksi kucing, hanya tersimpan di perangkat yang dipakai.

## Catatan teknis

- Satu berkas HTML dengan CSS dan JavaScript di dalamnya. Satu-satunya yang dimuat dari luar adalah huruf Fredoka dari Google Fonts.
- Gambar dibuat dengan SVG, bunyi efek dengan Web Audio, suara bacaan dengan Web Speech.
- Setiap game adalah satu entri di objek `GAMES` yang menghasilkan soal lewat fungsi `make`.
