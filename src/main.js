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
import { Musik } from "./missions/musik.js";
import { Makan } from "./missions/makan.js";
import { Penyu } from "./missions/penyu.js";
import { Panggung } from "./scenes/panggung.js";
import { Bos } from "./scenes/bos.js";
import { Sail } from "./scenes/sail.js";
import { setup as setupUji, profiler } from "./core/testbot.js";
import { installJuice } from "./core/juice.js";
import { missionFlair } from "./core/cheer.js";
import { MISSIONS, ALL_MISSIONS } from "./core/save.js";
import { setLite, isLite } from "./core/party.js";
import { installGraphicsCache } from "./core/gcache.js";
import { fpsMeter } from "./core/fpsmeter.js";
import { registerSW } from "./core/install.js";
import { unlock, startMusic, stopMusic, isMusicWanted } from "./core/audio.js";

// Kanvas digambar dengan kerapatan piksel layar, paling tinggi 1,5x di HP dan tablet (layar sentuh) dan 2x di laptop:
// di HP, beda 1,5x dan 3x hampir tidak terlihat, padahal 3x berarti empat kali lebih banyak piksel yang digambar.
// Mode hemat (kerapatan 1,25x dan partikel lebih sedikit) langsung dipakai bila:
// - HP-nya lemah (memori 3 GB atau kurang, atau 4 inti prosesor atau kurang), atau
// - HP ini pernah tersendat sebelumnya (diingat di penyimpanan).
const Q = new URLSearchParams(location.search);
const LITE_KEY = "sm2-hemat";
const remembered = (() => { try { return localStorage.getItem(LITE_KEY) === "1"; } catch (e){ return false; } })();
const weak = (navigator.deviceMemory > 0 && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
const startLite = Q.get("ringan") === "1" || ((remembered || weak) && Q.get("ringan") !== "0");
const touch = (() => { try { return matchMedia("(pointer: coarse)").matches; } catch (e){ return false; } })();
const MAX_DPR = touch ? 1.5 : 2;
const LITE_DPR = 1.25;
let DPR = Math.min(window.devicePixelRatio || 1, startLite ? LITE_DPR : MAX_DPR);
setLite(startLite);
const size = () => ({ w: Math.max(320, window.innerWidth), h: Math.max(320, window.innerHeight) });
const s = size();

const game = new Phaser.Game({
  type: Q.get("gl") === "1" ? Phaser.WEBGL : Q.get("gl") === "0" ? Phaser.CANVAS : Phaser.AUTO,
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
  scene: [Boot, Title, City, Levels, Nyamuk, Bola, Balon, Bebek, Kereta, Terbang, Dapur, Tiru, Jejak, Gigi, Umpet, Warna, Gambar, Puzzle, Pola, Kartu, Lari, Labirin, Musik, Makan, Penyu, Celebrate, Album, Panggung, Bos, Sail]
});

let t = null;
window.addEventListener("resize", () => {
  clearTimeout(t);
  t = setTimeout(() => { const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); game.scale.setZoom(1 / DPR); }, 120);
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
// Graphics yang diam dipotret jadi tekstur (?gc=0 mematikannya, untuk membandingkan).
installGraphicsCache(game, Q.get("gc") === "0");
setupUji(game);
profiler(game);
fpsMeter(game);
// Bisa dipasang di layar HP dan dibuka tanpa internet (tidak dipakai saat uji, kecuali ?sw=1).
if (!new URLSearchParams(location.search).has("uji") || new URLSearchParams(location.search).get("sw") === "1") registerSW();
// Sentuhan ajaib (riak dan kilau) di semua layar.
game.events.once("ready", () => {
  // Jam setiap layar disetel ke waktu sekarang saat layar dibuka. Tanpa ini, kunjungan pertama ke sebuah misi
  // membaca jam lama (waktu game baru menyala), sehingga misalnya Bebek langsung "dibantu" dan dianggap gagal.
  game.scene.scenes.forEach(sc => sc.sys.events.on("start", () => { sc.time.now = game.loop.time; }));
  installJuice(game);
  // Penjaga kelancaran: bila FPS di bawah 45 selama 3 detik berturut-turut (setelah 6 detik pertama, saat semua sedang dimuat),
  // game beralih ke mode hemat: partikel lebih sedikit dan kanvas digambar dengan kerapatan 1,25x (jauh lebih ringan
  // untuk HP berlayar tajam). Pilihan ini diingat untuk pembukaan berikutnya. Kerapatan baru dipasang saat layar menu
  // (judul, kota, peta level, album) tampil, supaya permainan yang sedang berjalan tidak dimulai ulang.
  let slowSec = 0, pendingDpr = false;
  const MENU = ["title", "city", "levels", "album"];
  const applyDpr = () => {
    const want = Math.min(window.devicePixelRatio || 1, LITE_DPR);
    if (want >= DPR - 0.01) { pendingDpr = false; return; }
    const act = game.scene.getScenes(true)[0];
    if (!act || !MENU.includes(act.scene.key)) { pendingDpr = true; return; }
    pendingDpr = false; DPR = want;
    const n = size(); game.scale.resize(Math.round(n.w * DPR), Math.round(n.h * DPR)); game.scale.setZoom(1 / DPR);
  };
  game.scene.scenes.forEach(sc => sc.sys.events.on("create", () => { if (pendingDpr && MENU.includes(sc.scene.key)) setTimeout(applyDpr, 400); }));
  const born = performance.now();
  setInterval(() => {
    if (document.hidden || isLite() || performance.now() - born < 6000) return;
    slowSec = game.loop.actualFps < 45 ? slowSec + 1 : 0;
    if (slowSec >= 3){
      setLite(true);
      try { localStorage.setItem(LITE_KEY, "1"); } catch (e) {}
      applyDpr();
    }
  }, 1000);
  // Papan level, Super L yang bersorak, dan combo di setiap misi.
  ALL_MISSIONS.forEach(k => { const sc = game.scene.getScene(k); sc && sc.events.on("create", () => missionFlair(sc)); });
  // Uji: ?lambat=0.2 memperlambat semua animasi supaya bisa dipotret.
  const slow = parseFloat(new URLSearchParams(location.search).get("lambat"));
  if (slow > 0) game.scene.scenes.forEach(sc => sc.events.on("create", () => { sc.time.timeScale = slow; sc.tweens.timeScale = slow; }));
});
