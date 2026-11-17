# Hasil uji Super Mars Versi 19

Diuji 17 dan 18 November 2026 dengan peramban Chromium yang dikendalikan otomatis (Playwright), terhadap salinan lokal aplikasi. Robot uji mengetuk dan menyeret dengan penunjuk sungguhan, bukan memanggil fungsi di dalam kode.

## Ringkasan

| Uji | Cakupan | Hasil |
|---|---|---|
| Semua game, semua tingkat | 38 game x 4 tingkat = 152 putaran dimainkan sampai layar hasil, sebagian besar dengan satu jawaban keliru yang disengaja | 152 selesai, 0 galat |
| Ulang setelah perbaikan terakhir | 38 game x tingkat 1 dan 4 = 76 putaran | 76 selesai, 0 galat |
| Tempat bermain bebas | 7 tempat, 27 pemeriksaan: kostum tersimpan, masak dan sajikan, lagu panduan sampai selesai, rekam dan putar, gambar dan cap, pajang ke Rumah Mars, mewarnai 8 bidang, tanam sampai panen, siram dengan menyeret, panen masuk baki makanan, tempel, pindah, dan buang stiker | Semua sesuai |
| Peta Petualangan | 11 titik berturut-turut, pindah pulau di titik ke-10, main ulang titik lama tidak menambah kemajuan | Sesuai |
| Penyimpanan rusak | 27 isi rusak atau berbahaya (kosong, bukan angka, angka raksasa, potongan JSON, upaya menyisipkan skrip) digilir ke 21 kunci penyimpanan, lalu aplikasi dibuka, semua tempat dikunjungi, dan 3 game dimainkan | 27 percobaan lolos setelah perbaikan, tidak ada skrip sisipan yang berjalan |
| Uji acak (monyet) | 10.200 ketukan dan seretan acak di semua layar, pada ukuran 320x568, 360x740, 390x844, 412x915, dan 768x1024 | 0 galat, 0 layar macet, jumlah elemen halaman stabil |
| Ukuran layar | 18 layar game tersulit x 5 ukuran (320x568 sampai 1280x720): mencari elemen yang keluar layar atau saling menimpa | 0 masalah setelah perbaikan |
| Tanpa internet | Pemasangan penyimpanan 14 berkas, lalu jaringan dimatikan dan aplikasi dimuat ulang | Terbuka normal |
| Suara rekaman | Paket rekaman tiruan: dua kalimat diputar berurutan, kalimat yang belum direkam jatuh ke suara mesin, nama berkas tidak sah ditolak | Sesuai |
| Banyak jari | Jari kedua saat menyeret, dua jari di papan gambar, seretan yang dibatalkan sistem | Sesuai setelah perbaikan |
| Nama tombol dan ukuran sentuh | Rumah, menu, panel orang tua, dan 47 game serta tempat pada layar 360x640 | 0 tombol tanpa nama untuk pembaca layar, 0 tombol di bawah 30 piksel |
| Sintaks | Semua berkas JavaScript diperiksa dengan `node --check` | Lolos |

Setelah polesan tampilan di Versi 20 (gerak, latar, kilau), uji diulang: 76 putaran game di tingkat 1 dan 4, tujuh tempat bermain, dan 1.500 ketukan acak. Hasilnya dicatat di pesan commit Versi 20.

## Kesalahan yang ditemukan uji dan sudah diperbaiki

1. **Susun Kata bisa membuat aplikasi macet.** Kata dengan suku kata kembar ("susu") membuat pengacak ubin berputar tanpa henti. Ditemukan robot uji. Pengacak sekarang dibatasi.
2. **Taman Mars gagal dibuka** bila data taman di penyimpanan rusak.
3. **Peta Petualangan gagal dibuka** bila angka kemajuan di penyimpanan terlalu besar.
4. **Cerita Mars gagal dimulai** bila hitungan putaran di penyimpanan rusak.
5. **Tingkat game** dari penyimpanan sekarang disaring. Isi yang bukan angka 0 sampai 9 diabaikan.
6. **Tampilan terpotong di HP kecil** pada Jam Berapa?, Susun Kata, Koding Mars, dan Lemari Kostum. Labirin sekarang menyesuaikan ruang yang ada.
7. **Dapur Bebas:** menghentikan bunyi blender ikut membatalkan pengatur waktu lain di tempat itu.
8. **Jam Berapa? tingkat 1:** pilihan pengecoh memuat jam dengan menit, padahal tingkat itu hanya jam tepat.
9. **Taman Mars:** buah yang hilang saat dipetik bukan buah yang diketuk.
10. **Seretan:** bayangan benda bisa tertinggal di layar bila jari kedua menekan tombol di tengah seretan, dan stiker terhapus bila seretannya dibatalkan sistem.
11. **Papan Gambar:** dua jari sekaligus menghasilkan garis yang menyambung antarjari.
12. **Pajang gambar:** Mars berkata "dipajang" walau penyimpanan perangkat penuh. Sekarang diperiksa dulu.

## Tinjauan kode

- **Teks dari pengguna dan dari penyimpanan tidak pernah dimasukkan sebagai HTML.** Nama panggilan ditulis sebagai teks. Kostum, warna, taman, album, dan gambar dari penyimpanan divalidasi sebelum dipakai.
- **Content-Security-Policy** hanya mengizinkan skrip, gambar, dan suara dari alamat sendiri. Tidak ada skrip pihak ketiga.
- **Pengatur waktu** tiap tempat bermain dibersihkan saat keluar. Game memakai satu daftar pengatur waktu yang dikosongkan saat pindah layar.
- **Tanpa pengumpulan data:** tidak ada permintaan jaringan selain berkas aplikasi sendiri dan huruf dari Google Fonts.
- **Aksesibilitas:** semua tombol punya nama untuk pembaca layar (dipindai otomatis), fokus papan ketik terlihat, animasi baru dimatikan bila perangkat meminta gerak dikurangi. Belum dicoba dengan pembaca layar sungguhan.

## Yang belum bisa diuji dari sini

Uji di atas tidak menggantikan hal-hal berikut. Semuanya perlu dicoba pemilik.

- **HP sungguhan.** Uji berjalan di Chromium tanpa layar. Belum dicoba di HP Android murah, iPhone, atau Safari.
- **Anak sungguhan.** Robot bisa menyelesaikan semua game, tetapi tidak bisa menilai mana yang seru, membosankan, atau membingungkan.
- **Suara.** Saya tidak bisa mendengar. Mutu suara bacaan, musik latar, dan bunyi efek belum dinilai telinga manusia.
- **Mikrofon.** Peramban uji tidak punya mikrofon, jadi fitur Bicara hanya teruji lewat jalur cadangannya.
- **Huruf Fredoka.** Ruang kerja tidak bisa mengunduhnya, jadi semua tangkapan layar uji memakai huruf pengganti. Lebar teks bisa sedikit berbeda di perangkat asli.
- **Kecepatan di perangkat lambat** dan pemakaian baterai.
- **Pembungkus Android (TWA)** belum dibuat, jadi belum diuji.
- **Kebenaran isi pelajaran** sudah saya periksa soal demi soal lewat robot dan tangkapan layar, tetapi belum ditinjau guru.
