import { ART, PALETTE, svgUrl } from "./core/art.js";
const card = (key, name, desc) => `<div class="card"><img alt="${name}" src="${svgUrl(key)}"><b>${name}</b><p>${desc}</p></div>`;
document.getElementById("main").innerHTML = [
  card("mars", "Super Mars", "Kucing abu-abu bertopeng biru dan berjubah oranye. Berani, lucu, suka jeruk."),
  card("marsHappy", "Mars senang", "Dipakai saat anak berhasil."),
  card("marsWow", "Mars kaget", "Dipakai saat ada nyamuk atau bola terbang."),
  card("marsSleepy", "Mars mengantuk", "Mengajak istirahat setelah 20 menit bermain."),
  card("kid", "Si Kecil", "Avatar pahlawan cilik yang menemani Mars.")
].join("");
document.getElementById("others").innerHTML = [
  card("mosquito", "Pasukan nyamuk", "Nakal tapi lucu. Tidak menakutkan."),
  card("mosquitoDizzy", "Nyamuk pusing", "Setelah ditepuk: berputar lalu pergi."),
  card("butterfly", "Kupu-kupu", "Teman. Mengajari anak memilih sasaran."),
  card("butterflySad", "Kupu-kupu kaget", "Jika tertepuk; tanpa hukuman.")
].join("");
document.getElementById("things").innerHTML = [
  card("ball", "Bola Super", "Bola oranye berbintang untuk ketapel."),
  card("sling", "Ketapel", "Ditarik dengan satu jari, dari mana saja di sisi kiri."),
  card("crateBlue", "Kotak", "Empat warna dan tanda (bintang, bulat, hati) untuk mengenal warna."),
  card("houseNyamuk", "Rumah Pasukan Nyamuk", "Pintu masuk misi pertama."),
  card("houseBola", "Rumah Bola Super", "Pintu masuk misi kedua."),
  card("tree", "Pohon jeruk", "Hiasan kota yang terbuka dari bintang."),
  card("crane", "Derek pembangunan", "Petak kota yang belum terbuka."),
  card("sun", "Matahari", "Tertawa dan berputar bila disentuh.")
].join("");
const names = { garis: "Garis", oranye: "Oranye pahlawan", oranyeMuda: "Oranye muda", oranyeTua: "Oranye tua", kuning: "Kuning bintang",
  biru: "Biru topeng", biruMuda: "Biru langit", langit: "Langit pucat", hijau: "Hijau rumput", hijauTua: "Hijau tua", abu: "Bulu Mars",
  abuTua: "Abu tua", abuMuda: "Abu muda", merahMuda: "Pipi merah muda", krem: "Krem" };
document.getElementById("palette").innerHTML = Object.entries(PALETTE).map(([k, v]) =>
  `<div><span style="background:${v}"></span>${names[k] || k}<br><small>${v}</small></div>`).join("");
void ART;
