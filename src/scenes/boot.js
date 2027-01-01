import { loadArt, loadArtLater, ART } from "../core/art.js";
import { isLite } from "../core/party.js";
import { wornCape, capeKey } from "../core/capes.js";
import { markLoad } from "../core/fpsmeter.js";
import { load, MISSIONS, ALL_MISSIONS } from "../core/save.js";
import { levelsFromTier } from "../core/levels.js";
import { text, unit, fontReady } from "../core/ui.js";
import { UJI, params, runQA } from "../core/testbot.js";

export class Boot extends Phaser.Scene {
  constructor(){ super("boot"); }
  create(){
    const { W, H, U } = unit(this);
    this.cameras.main.setBackgroundColor("#E6F7FF");
    const t = text(this, W / 2, H / 2, "Memuat…", U * 7, "#FF8A1F", "#ffffff");
    // Tulisan "Memuat…" digambar ulang begitu huruf Fredoka siap, supaya tidak tertinggal dengan huruf cadangan.
    fontReady().then(ok => { if (ok && t.active) t.updateText(); });
    this.tweens.add({ targets: t, scale: 1.1, duration: 400, yoyo: true, repeat: -1 });
    this.game.registry.set("save", load());
    this.game.registry.set("sessionStart", Date.now());
    // Tekstur cukup tajam untuk tampilan terbesar yang dipakai (sekitar setengah tinggi layar), tapi paling besar 2x
    // (1,5x di mode hemat): di atas itu bedanya tidak terlihat di HP, sedangkan memorinya naik lebih dari dua kali lipat.
    const scale = Math.max(1, Math.min(isLite() ? 1.5 : 2, Math.min(W, H) / 420));
    this.game.registry.set("artScale", scale);
    // Yang dimuat dulu hanya gambar untuk layar judul: tubuh Super L dan Mars dengan jubah yang dipakai, ikon, matahari,
    // awan dan balon. Sisanya dimuat di belakang layar sambil layar judul tampil.
    const cape = wornCape(this.game);
    const first = Object.keys(ART).filter(k =>
      (/^(kid|mars)(Head|Body|Arm|Leg|Torso|Tail|Cape$)/.test(k)) || k === capeKey("kid", cape) || k === capeKey("mars", cape) ||
      /^icon/.test(k) || /^balloon_/.test(k) || ["sun", "cloud", "orange", "fruit_jeruk", "tree"].includes(k));
    const rest = Object.keys(ART).filter(k => !first.includes(k));
    Promise.all([loadArt(this, scale, UJI ? Object.keys(ART) : first), fontReady()]).then(() => {
      markLoad("judul");
      if (!UJI) loadArtLater(this.game, scale, rest, Number(params.get("muatpelan")) || 3).then(() => markLoad("semua gambar"));
      // Mode uji: langsung ke layar tertentu, dengan tingkat dan bintang yang diminta.
      if (UJI){
        const d = this.game.registry.get("save");
        const t = Number(params.get("tier")); if (t) for (const m of MISSIONS){ d.tiers[m] = Math.max(1, Math.min(5, t)); d.levels[m] = levelsFromTier(d.tiers[m]); }
        // ?level=N: level 1 sampai N-1 dianggap lulus (2 bintang), level N yang dimainkan.
        const lv = Number(params.get("level")); if (lv) for (const m of ALL_MISSIONS){ d.levels[m] = d.levels[m].map((_, i) => i < lv - 1 ? 2 : 0); this.game.registry.set("play", { mission: params.get("misi") || UJI, level: lv }); }
        if (params.get("kosong") === "1") for (const m of MISSIONS){ d.levels[m] = d.levels[m].map(() => 0); d.wins[m] = 0; }
        if (params.has("peti")) d.chests = Number(params.get("peti")) || 0;
        if (params.has("bos")) d.boss = Number(params.get("bos")) || 0;
        if (params.has("lihat")) d.openSeen = MISSIONS.slice(0, Number(params.get("lihat")) || 0);
        if (["kecil", "biasa", "jagoan"].includes(params.get("modus"))) d.settings.mode = params.get("modus");
        if (params.has("topi")) d.hat = Number(params.get("topi")) || 0;
        if (params.has("jubah")) d.cape = Number(params.get("jubah")) || 0;
        if (params.has("bintang")) d.stars = Number(params.get("bintang")) || 0;
        if (params.get("baru") === "1") for (const m of MISSIONS) d.wins[m] = 0;
        if (params.has("menit")) this.game.registry.set("sessionStart", Date.now() - Number(params.get("menit")) * 60000);
        if (UJI === "celebrate"){ const L = Number(params.get("level")) || 3; if (params.has("rekor")){ const sec = Number(params.get("rekor")) || 24, best = Number(params.get("terbaik")) || sec; this.game.registry.set("lastRecord", { mission: params.get("misi") || "nyamuk", level: L, secs: sec, best, record: sec <= best }); } for (const m of ALL_MISSIONS) d.levels[m] = d.levels[m].map((_, i) => i < L ? 2 : 0); return this.scene.start("celebrate", { mission: params.get("misi") || "nyamuk", stars: 3, changed: 1, count: 5, level: L, unlocked: L < 10 ? L + 1 : 0, passed: params.get("gagal") !== "1", newSticker: params.has("stiker") ? Number(params.get("stiker").split(",")[0]) : -1, newStickers: params.has("stiker") ? params.get("stiker").split(",").map(Number) : [] }); }
        if (UJI === "qa") return runQA(this.game, ALL_MISSIONS);
        if (UJI === "levels") return this.scene.start("levels", { mission: params.get("misi") || "nyamuk" });
        return this.scene.start(UJI);
      }
      this.scene.start("title");
    });
  }
}
