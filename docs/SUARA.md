# Mengganti suara mesin dengan suara rekaman

Suara bacaan Super Mars sekarang memakai mesin suara bawaan perangkat. Kualitasnya bergantung pada HP, dan inilah kelemahan terbesar aplikasi saat ini. Jalan keluarnya adalah suara rekaman manusia. Kodenya sudah siap: begitu berkas rekaman ditaruh di folder `audio/`, Super Mars memutarnya menggantikan suara mesin, kalimat demi kalimat.

Saya tidak bisa membuat rekamannya dari ruang kerja (tidak ada mesin suara di sana, dan saya tidak bisa mendengar hasilnya), dan saya tidak meniru suara anak sungguhan. Bagian ini perlu dikerjakan pemilik.

## Cara kerjanya

1. Rekam satu berkas untuk satu kalimat. Format `mp3` atau `m4a`. Nama berkas hanya huruf kecil, angka, dan tanda hubung, misalnya `hebat.mp3`.
2. Taruh berkasnya di folder `audio/`.
3. Daftarkan di `audio/manifest.json`: kalimat persis seperti yang diucapkan (termasuk tanda bacanya) di kiri, nama berkas di kanan.

```json
{
  "Hebat!": "hebat.mp3",
  "Ini jeruk!": "ini-jeruk.mp3",
  "Halo! Ayo main.": "halo-ayo-main.mp3"
}
```

4. Naikkan nama `CACHE` di `sw.js` supaya HP mengambil berkas baru.

Saat Mars harus mengucapkan sesuatu, Super Mars memecah teksnya per kalimat. Bila **semua** kalimatnya punya rekaman, rekaman diputar berurutan. Bila ada satu saja yang belum direkam, seluruh ucapan itu memakai suara mesin seperti biasa. Jadi rekaman bisa ditambah sedikit demi sedikit tanpa merusak apa pun. Contoh: dengan tiga rekaman di atas, "Hebat! Ini jeruk!" sudah memakai suara rekaman.

Kalimat yang memuat nama panggilan anak ("Hebat, Kakak!") tidak mungkin direkam untuk semua nama, jadi tetap memakai suara mesin. Bila ingin semua pujian memakai rekaman, kosongkan nama panggilan di "Untuk orang tua".

## Saran merekam

- Satu orang untuk semua kalimat, supaya suaranya konsisten. Suara perempuan dewasa yang ramah atau suara anak sama-sama cocok.
- Ruangan sunyi, jarak mulut ke mikrofon HP kira-kira sejengkal.
- Ucapkan dengan senyum dan tempo pelan. Pujian lebih riang, petunjuk lebih tenang.
- Potong hening di awal dan akhir tiap berkas, lalu samakan kerasnya.
- Suku kata dan huruf diucapkan seperti di sekolah: "bé", bukan "bi".

## Urutan yang disarankan

Hasil uji otomatis mencatat 867 kalimat berbeda dari semua game (ditambah 32 kalimat di Rumah Mars dan tempat bermain bebas). Tidak perlu merekam semuanya. 101 kalimat yang paling sering muncul sudah mencakup sekitar 71 persen dari semua kalimat yang diucapkan selama uji.

**Langkah 1: pujian dan sapaan (paling sering terdengar)**

- Hebat!
- Pintar!
- Betul!
- Bagus sekali!
- Mantap!
- Seret makanan ke mulutku!
- Aku kenyang.
- Terima kasih!
- Purr...
- Enak dielus.
- Lagi, lagi!
- Hihihi, geli!
- Geli!

**Langkah 2: 55 kalimat game yang paling sering muncul**

- Hore!
- Lima bintang!
- Kamu hebat!
- Halo!
- Ayo main.
- Oyen datang main!
- Itu angka satu.
- Itu balon biru.
- Cari balon oranye, ya!
- Cari angka dua, ya!
- Dapat bintang!
- Cari angka tujuh, ya!
- Itu balon merah.
- Cari balon ungu, ya!
- satu
- Berapa hasilnya?
- dua
- Ada berapa kucing?
- Hitung, yuk!
- Mana yang beda sendiri?
- Yang ini beda sendiri!
- Itu angka lima.
- Masuk!
- Jadi berapa?
- Mars pesan jus.
- Baca tulisannya, lalu cari gambarnya.
- Susun panah supaya Mars sampai ke ikan, lalu tekan Jalan.
- Lihat urutannya.
- Apa berikutnya?
- Polanya tersambung!
- Tepuk nyamuknya!
- Ikuti titik kuning.
- Tinggal berapa?
- Jam berapa sekarang?
- Antar Mars ke ikan.
- Geser jarimu lewat jalan yang terbuka.
- Mars dapat ikannya.
- Itu bebek biru.
- Cari bebek hijau, ya!
- tiga
- Awas, awan petir!
- Terbang menghindar, ya.
- Sama!
- Hindari awan petir.
- Berapa bagian pizza yang berwarna oranye?
- Berapa jumlah uang ini?
- Itu kupu-kupu.
- Jangan ditepuk, ya!
- Tangkap semangka saja, ya!
- Ini oranye!
- satu!
- Itu angka enam.
- Belum pas.
- Lempar bolanya ke keranjang!
- Siram bebeknya!

**Langkah 3: sisanya**

Daftar lengkap ada di [suara-kalimat.txt](suara-kalimat.txt), satu kalimat per baris, diurutkan dari yang paling sering. Kalimat Rumah Mars dan tempat bermain ada di bagian atas.

## Pilihan lain

- **Layanan suara berbayar** (teks menjadi suara) bisa menghasilkan semua berkas sekaligus dari `suara-kalimat.txt`. Pilih suara bahasa Indonesia dan periksa lisensinya untuk aplikasi anak.
- **Pengisi suara profesional** memberi hasil terbaik, terutama untuk lagu dan cerita.
