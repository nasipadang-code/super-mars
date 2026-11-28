// Alat ukur untuk orang tua: ?fps=1 menampilkan kotak kecil di pojok kiri bawah berisi kelancaran (FPS sekarang dan
// paling rendah dalam 5 detik terakhir), waktu muat, layar yang sedang tampil, mode gambar, dan mode hemat.
// Tanpa ?fps=1, berkas ini hanya mencatat waktu muat dan tidak menampilkan apa pun.
import { isLite } from "./party.js";

const marks = [];
// Dicatat sejak halaman mulai dibuka (performance.now() dihitung dari awal navigasi).
export function markLoad(label){ marks.push([label, performance.now() / 1000]); }

export function fpsMeter(game){
  if (new URLSearchParams(location.search).get("fps") !== "1") return;
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;left:6px;bottom:6px;z-index:20;pointer-events:none;font:bold 12px/1.35 system-ui,sans-serif;" +
    "color:#fff;background:rgba(31,26,61,.78);padding:6px 8px;border-radius:8px;white-space:pre;max-width:60vw";
  document.body.appendChild(box);
  // Gambar yang diminta sebelum selesai dimuat (seharusnya tidak pernah ada) ikut ditampilkan.
  const missing = new Set();
  game.events.once("ready", () => {
    const tm = game.textures, get = tm.get.bind(tm);
    tm.get = key => { if (typeof key === "string" && key && !tm.exists(key) && !key.startsWith("__")) missing.add(key); return get(key); };
  });
  const hist = [];
  let last = performance.now(), frames = 0, worstFrame = 0, prev = performance.now();
  const tick = () => {
    const now = performance.now();
    worstFrame = Math.max(worstFrame, now - prev); prev = now; frames++;
    if (now - last >= 500){
      const fps = frames * 1000 / (now - last);
      hist.push(fps); if (hist.length > 10) hist.shift();
      const low = Math.min(...hist);
      const sc = game.scene.getScenes(true)[0];
      const gl = game.renderer && game.renderer.type === Phaser.WEBGL ? "WebGL" : "Canvas";
      const color = low >= 50 ? "#7ED36B" : low >= 35 ? "#FFD23F" : "#FF6B6B";
      box.innerHTML = `<span style="color:${color};font-size:15px">${Math.round(fps)} FPS</span>  terendah ${Math.round(low)}\n` +
        `jeda terlama ${Math.round(worstFrame)} ms\n` +
        `layar: ${sc ? sc.scene.key : "-"}\n` +
        marks.map(([l, t]) => `muat ${l}: ${t.toFixed(1)} dtk`).join("\n") + (marks.length ? "\n" : "") +
        `${gl}, ketajaman ${(game.scale.width / Math.max(1, window.innerWidth)).toFixed(2)}x, hemat ${isLite() ? "nyala" : "mati"}` +
        (missing.size ? `\nBELUM DIMUAT: ${[...missing].slice(0, 6).join(", ")}` : "");
      last = now; frames = 0; worstFrame = 0;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
