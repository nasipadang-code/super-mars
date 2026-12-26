// Daftar misi Kota Jeruk: gambar rumah, nama yang diucapkan, dan pujian setelah ronde.
import { angka } from "./audio.js";

export const MISSION_INFO = {
  nyamuk:  { house: "houseNyamuk",  name: "Pasukan Nyamuk!" },
  bola:    { house: "houseBola",    name: "Bola Super!" },
  balon:   { house: "houseBalon",   name: "Balon Lepas!" },
  bebek:   { house: "houseBebek",   name: "Mandikan Bebek!" },
  kereta:  { house: "houseKereta",  name: "Kereta Buah!" },
  terbang: { house: "houseTerbang", name: "Terbang, Super Mars!" },
  dapur:   { house: "houseDapur",   name: "Dapur Pahlawan!" },
  tiru:    { house: "houseJejak",   name: "Tiru Gerakan Super L!" },
  jejak:   { house: "houseJejak",   name: "Jejak Pahlawan!" },
  gigi:    { house: "houseJejak",   name: "Sikat Gigi Super!" },
  umpet:   { house: "houseJejak",   name: "Petak Umpet Kucing!" },
  warna:   { house: "houseJejak",   name: "Mewarnai Ajaib!" },
  gambar:  { house: "houseJejak",   name: "Gambar Titik Ajaib!" },
  puzzle:  { house: "houseJejak",   name: "Puzzle Ajaib!" },
  pola:    { house: "houseJejak",   name: "Parade Pola!" },
  kartu:   { house: "houseJejak",   name: "Kartu Ingat!" },
  lari:    { house: "houseJejak",   name: "Lari Super Mars!" },
  labirin: { house: "houseJejak",   name: "Labirin Kucing!" },
  musik:   { house: "houseJejak",   name: "Musik Super L!" },
  makan:   { house: "houseBebek",   name: "Kasih Makan Hewan!" },
  penyu:   { house: "houseBebek",   name: "Antar Tukik ke Laut!" }
};

// Pujian yang menyebut apa yang baru saja dilakukan anak (bukan sekadar "bagus").
export function praise(info){
  const n = angka(info.count || 0);
  switch (info.mission){
    case "nyamuk": return info.gaveUp ? "Kamu sudah berani mencoba! Nanti kita tepuk lagi, ya."
      : `Hebat! Kamu menepuk ${n} nyamuk! Mars bisa tidur siang sekarang.`;
    case "bola": return info.assisted ? "Kita jatuhkan bersama-sama! Kerja sama yang hebat!"
      : `Wah! ${n} kotak jatuh semua! Lemparanmu kuat sekali!`;
    case "balon": return info.gaveUp ? "Balonnya terbang tinggi! Kamu sudah berani mencoba."
      : info.mode === "number" ? `Hebat! Kamu menangkap balon satu sampai ${n}, urut!`
      : `Hore! ${n} balon kembali ke Super L! Pestanya jadi meriah!`;
    case "bebek": return info.assisted ? "Kita mandikan bebek bersama-sama! Semua bersih!"
      : `Wah! ${n} bebek jadi bersih dan wangi! Kwek kwek, terima kasih!`;
    case "kereta": return info.assisted ? "Mars bantu sedikit, dan keretanya berangkat! Tuut tuut!"
      : info.shapes ? "Pintar! Semua bentuk masuk ke gerbong yang pas!"
      : `Hebat! ${n} buah masuk ke gerbong yang warnanya sama! Tuut tuut!`;
    case "terbang": return info.gaveUp ? "Wah, kita sudah terbang jauh sekali! Hebat!"
      : `Super! Mars terbang dan mengambil ${n} jeruk!`;
    case "dapur": return `Hebat! Kamu melayani ${n} pelanggan! Semua kucing kenyang!`;
    case "jejak": return info.set === "huruf" ? "Keren! Kamu menulis huruf seperti pahlawan!"
      : `Pintar! ${n} jejak selesai, Mars dapat banyak jeruk!`;
    case "tiru": return info.onBeat >= 6 ? `Wah! Kamu menari pas dengan irama ${angka(info.onBeat)} kali! Super L bangga!` : `Keren! Kamu meniru ${n} tarian Super L!`;
    case "umpet": return `Ciluk ba! ${n} kucing ketemu semua! Matamu jeli sekali!`;
    case "warna": return info.mode === "campur" || info.mode === "pesancampur" ? `Hebat! Kamu bisa mencampur warna! ${n} gambar jadi hidup!`
      : info.mode === "pesan" ? `Pintar! Kamu mendengarkan Mars dan mewarnai ${n} gambar!` : `Cantik sekali! ${n} gambar jadi berwarna dan hidup!`;
    case "gambar": return info.by === 2 ? "Wah! Kamu menghitung loncat dua sambil menggambar!" : `Keren! Kamu menyambung titik dan menggambar ${n} gambar!`;
    case "puzzle": return info.pieces >= 6 ? `Wah! Puzzle ${angka(info.pieces)} potong pun bisa kamu susun!` : `Hebat! ${n} gambar tersusun lagi dan jadi hidup!`;
    case "pola": return `Pintar! Kamu melanjutkan ${n} pola, paradenya bernyanyi!`;
    case "lari": return info.hits === 0 ? "Wow! Lari tanpa tersandung sekali pun! Kamu juara!" : `Hebat! Super Mars sampai di finis dan dapat ${n} jeruk!`;
    case "penyu": return `Hore! ${n} tukik sampai di laut! Pantainya bersih, tukik pun selamat!`;
    case "makan": return `${n} hewan sudah kenyang! Kamu tahu makanan kesukaan mereka!`;
    case "musik": return info.mode === "lagu" ? `Merdu! Kamu memainkan ${info.song} sampai habis!` : info.mode === "ikuti" ? `Telingamu hebat! ${n} lagu kamu tirukan dengan pas!` : "Wah, kamu bikin lagu sendiri! Super L suka sekali!";
    case "labirin": return `Pintar! ${n} anak kucing pulang lewat labirin!`;
    case "kartu": return `Ingatanmu hebat! ${n} pasang kartu ketemu semua!`;
    case "gigi": return `Hebat! ${n} kuman kabur, gigi ${info.patient || "kucing"} bersih berkilau!`;
  }
  return "Hebat sekali!";
}
