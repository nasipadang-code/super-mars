// Super Mars 2.0 (prototipe). Titik masuk: menyiapkan Phaser dan semua layar.
import { Boot } from "./scenes/boot.js";
import { Title } from "./scenes/title.js";
import { City } from "./scenes/city.js";
import { Levels } from "./scenes/levels.js";
import { Celebrate } from "./scenes/celebrate.js";
import { Album } from "./scenes/album.js";
import { Nyamuk } from "./missions/nyamuk.js";
import { Bola } from "./missions/bola.js";
import { Balon } from "./missions/balon.js";
import { Bebek } from "./missions/bebek.js";
import { Kereta } from "./missions/kereta.js";
import { Terbang } from "./missions/terbang.js";
import { Dapur } from "./missions/dapur.js";
import { Jejak } from "./missions/jejak.js";
import { Tiru } from "./missions/tiru.js";
import { Gigi } from "./missions/gigi.js";
import { Umpet } from "./missions/umpet.js";
import { Warna } from "./missions/warna.js";
import { Gambar } from "./missions/gambar.js";
import { Puzzle } from "./missions/puzzle.js";
import { Pola } from "./missions/pola.js";
import { Kartu } from "./missions/kartu.js";
import { Lari } from "./missions/lari.js";
import { Labirin } from "./missions/labirin.js";
import { Panggung } from "./scenes/panggung.js";
import { Bos } from "./scenes/bos.js";
import { setup as setupUji, profiler } from "./core/testbot.js";
import { installJuice } from "./core/juice.js";
import { missionFlair } from "./core/cheer.js";
import { MISSIONS } from "./core/save.js";
import { setLite, isLite } from "./core/party.js";
import { registerSW } from "./core/install.js";
import { unlock, startMusic, stopMusic, isMusicWanted } from "./core/audio.js";

// Kanvas digambar dengan kerapatan piksel layar (maksimal 2x) supaya tajam tapi tetap ringan di HP menengah.
const DPR = Math.min(window.devicePixelRatio || 1, 2);
const size = () => ({ w: Math.max(320, window.innerWidth), h: Math.max(320, window.innerHeight) });
const s = size();

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#E6F7FF",
  width: Math.round(s.w * DPR),
  height: Math.round(s.h * DPR),
  zoom: 1 / DPR,
  scale: { mode: Phaser.Scale.NONE },
  input: { activePointers: 3 },
  render: { antialias: true, powerPreference: "default" },
  fps: { target: 60 },
  disableContextMenu: true,
  banner: false,
  scene: [Boot, Title, City, Levels, Nyamuk, Bola, Balon, Bebek, Kereta, Terbang, Dapur, Tiru, Jejak, Gigi, Umpet, Warna, Gambar, Puzzle, Pola, Kartu, Lari, Labirin, Celebrate, Album, Panggung, Bos]
});

let t = null;
window.addEventListener("resize", () => {
  clearTimeout(t);
  t = setTimeout(() => { const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); }, 120);
});
// Musik dan suara berhenti saat aplikasi ditinggal (misalnya HP dikunci).
document.addEventListener("visibilitychange", () => {
  if (document.hidden){
    game.loop.sleep(); stopMusic(true);
    try { speechSynthesis.cancel(); } catch (e) {}
  } else {
    game.loop.wake(); unlock();
    if (isMusicWanted()) startMusic();
  }
});
// Setiap sentuhan memastikan suara siap (HP sering menidurkan suara setelah diganggu telepon atau notifikasi).
["pointerdown", "mousedown", "touchend", "keydown"].forEach(n => window.addEventListener(n, () => unlock(), { passive: true }));
setupUji(game);
profiler(game);
// Bisa dipasang di layar HP dan dibuka tanpa internet (tidak dipakai saat uji, kecuali ?sw=1).
if (!new URLSearchParams(location.search).has("uji") || new URLSearchParams(location.search).get("sw") === "1") registerSW();
// Sentuhan ajaib (riak dan kilau) di semua layar.
game.events.once("ready", () => {
  // Jam setiap layar disetel ke waktu sekarang saat layar dibuka. Tanpa ini, kunjungan pertama ke sebuah misi
  // membaca jam lama (waktu game baru menyala), sehingga misalnya Bebek langsung "dibantu" dan dianggap gagal.
  game.scene.scenes.forEach(sc => sc.sys.events.on("start", () => { sc.time.now = game.loop.time; }));
  installJuice(game);
  // Penjaga kelancaran: bila FPS di bawah 42 selama 4 detik berturut-turut, pesta beralih ke mode ringan.
  if (new URLSearchParams(location.search).get("ringan") === "1") setLite(true);
  let slowSec = 0;
  setInterval(() => {
    if (document.hidden || isLite()) return;
    slowSec = game.loop.actualFps < 42 ? slowSec + 1 : 0;
    if (slowSec >= 4) setLite(true);
  }, 1000);
  // Papan level, Super L yang bersorak, dan combo di setiap misi.
  MISSIONS.forEach(k => { const sc = game.scene.getScene(k); sc && sc.events.on("create", () => missionFlair(sc)); });
  // Uji: ?lambat=0.2 memperlambat semua animasi supaya bisa dipotret.
  const slow = parseFloat(new URLSearchParams(location.search).get("lambat"));
  if (slow > 0) game.scene.scenes.forEach(sc => sc.events.on("create", () => { sc.time.timeScale = slow; sc.tweens.timeScale = slow; }));
});
