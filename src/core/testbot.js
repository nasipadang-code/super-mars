// Mode uji (hanya aktif bila alamat diberi ?uji=...). Dipakai untuk menguji game secara otomatis di browser:
// langsung membuka layar tertentu, memainkan misi sendiri, dan menulis keadaan di judul halaman.
// Tanpa ?uji, berkas ini tidak berbuat apa-apa.
export const params = new URLSearchParams(location.search);
export const UJI = params.get("uji");

export function setup(game){
  // ?ketuk=1 juga bekerja tanpa ?uji, supaya alur biasa (gambar dimuat bertahap) bisa diuji dengan sentuhan.
  if (params.get("ketuk") === "1" || params.get("ketuk") === "seret") grid(game);
  if (!UJI) return;
  // Galat terakhir tetap ikut di judul, supaya tidak tertimpa laporan berikutnya.
  let lastErr = "";
  const log = s => { document.title = "UJI " + s + (lastErr ? " | GALAT " + lastErr : ""); };
  window.addEventListener("error", e => { lastErr = e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno; log(""); });
  window.addEventListener("unhandledrejection", e => { lastErr = String(e.reason && e.reason.message); log(""); });
  // Titik merah di setiap sentuhan, untuk memeriksa bahwa posisi sentuh tepat di semua ukuran layar.
  game.events.on("step", () => {
    for (const s of game.scene.getScenes(true)){
      if (s.__ujiHooked) continue; s.__ujiHooked = true;
      s.events.once("shutdown", () => { s.__ujiHooked = false; });
      s.input.on("pointerdown", p => { const d = s.add.circle(p.x, p.y, 10 * (game.scale.width / window.innerWidth), 0xff0000).setDepth(999); s.time.delayedCall(1500, () => d.destroy()); });
    }
  });
  // ?ketuk=1: kisi titik kecil di atas kanvas. Klik pada titik diteruskan ke kanvas sebagai sentuhan di posisi itu,
  // supaya alat uji bisa "menyentuh" bagian mana pun dari layar game.
  const bot = params.get("bot") === "1";
  setInterval(() => {
    const s = game.scene.getScenes(true)[0];
    if (!s) return;
    const k = s.scene.key;
    if (k === "nyamuk") log(`nyamuk t${s.tier} tepuk=${s.swatted}/${s.P.need} lolos=${s.escaped} salah=${s.mistakes}`);
    else if (k === "bola") log(`bola t${s.tier} lempar=${s.shots} jatuh=${s.knocked}/${s.total} bola=${s.ballState}`);
    else if (typeof s.ujiStatus === "function") log(s.ujiStatus());
    else if (k === "celebrate") log(`celebrate ${JSON.stringify(s.info)} bintangTotal=${game.registry.get("save").stars} tier=${JSON.stringify(game.registry.get("save").tiers)}`);
    else log(k + " bintang=" + (game.registry.get("save") || {}).stars);
    // ?sw=1: tambahkan keadaan service worker dan isi salinan offline ke judul.
    if (params.get("sw") === "1" && window.caches){
      const ctl = navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0;
      caches.keys().then(ks => Promise.all(ks.filter(x => x.startsWith("sm2-")).map(x => caches.open(x).then(c => c.keys()).then(r => x + ":" + r.length))))
        .then(info => { document.title += ` | sw=${ctl} salinan=${info.join(",") || "-"}`; });
    }
    if (!bot) return;
    if (k === "nyamuk") botNyamuk(s);
    if (k === "bola") botBola(s);
    if (typeof s.ujiBot === "function") s.ujiBot();
    if (k === "celebrate" && UJI !== "qa" && s.__botNext !== s.info){ s.__botNext = s.info; setTimeout(() => params.get("ulang") === "1" ? s.go(s.info.mission) : params.get("kepeta") === "1" ? s.go("levels", { mission: s.info.mission }) : s.go("city"), s.info.newSticker >= 0 ? 6500 + Math.max(0, (s.info.newStickers || []).length - 1) * 2200 : 3500); }
  }, 700);
}

function botNyamuk(s){
  if (s.done) return;
  const m = s.flyers.find(f => f.kind === "m" && f.state === "fly");
  // Sesekali sengaja meleset atau menepuk kupu-kupu, seperti balita sungguhan.
  const r = Math.random();
  if (r < 0.1){ const b = s.flyers.find(f => f.kind === "b" && f.state === "fly"); if (b) return s.tap(b.c.x, b.c.y); }
  if (r < 0.2) return s.tap(s.scale.width * Math.random(), s.scale.height * 0.5);
  if (m) s.tap(m.c.x + (Math.random() - 0.5) * 20, m.c.y + (Math.random() - 0.5) * 20);
}

function botBola(s){
  if (s.done || s.ballState !== "ready" || !s.ball || !s.ball.vis || s.ball.vis.scaleY < 0.9) return;
  // Bidik kotak paling atas yang belum jatuh (seperti anak yang membidik puncak menara).
  const left = s.crates.filter(k => !k.down && k.img.active);
  const target = left.sort((a, b) => a.img.y - b.img.y)[0];
  if (!target) return;
  // Cari tarikan yang lintasannya paling dekat ke kotak sasaran, lalu beri sedikit acak.
  let best = null, bd = Infinity;
  for (let a = 0.05; a < 1.5; a += 0.05) for (let p = 0.3; p <= 1; p += 0.05){
    const dx = -Math.cos(a) * s.maxPull * p, dy = Math.sin(a) * s.maxPull * p;
    const { vx, vy } = s.launchVel(dx, dy);
    let x = s.anchor.x, y = s.anchor.y, v = vy;
    for (let i = 0; i < 240; i++){
      v += s.gStep; x += vx; y += v;
      const dd = Math.hypot(x - target.img.x, y - target.img.y);
      if (dd < bd){ bd = dd; best = { dx, dy }; }
      if (y > s.groundY) break;
    }
  }
  const j = () => (Math.random() - 0.5) * s.maxPull * 0.06;
  const px = s.anchor.x + best.dx + j(), py = s.anchor.y + best.dy + j();
  s.grab({ x: s.anchor.x, y: s.anchor.y });
  s.drag({ x: (s.anchor.x + px) / 2, y: (s.anchor.y + py) / 2 });
  setTimeout(() => { s.drag({ x: px, y: py }); setTimeout(() => s.release(), 200); }, 200);
}

function grid(game){
  const N = 10, box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:10";
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++){
    const b = document.createElement("button");
    b.setAttribute("aria-label", `ketuk k${c}b${r}`);
    b.style.cssText = `position:absolute;left:calc(${(c + 0.5) * 100 / N}% - 6px);top:calc(${(r + 0.5) * 100 / N}% - 6px);width:12px;height:12px;padding:0;border:0;border-radius:6px;background:rgba(255,0,255,.35);pointer-events:auto`;
    // Klik asli pada tombol uji tidak boleh ikut sampai ke game (Phaser juga mendengar mouseup di window).
    ["mousedown", "mouseup", "pointerdown", "pointerup", "touchstart", "touchend"].forEach(n => b.addEventListener(n, e => e.stopPropagation()));
    b.addEventListener("click", e => {
      e.preventDefault();
      const rc = b.getBoundingClientRect(), x = rc.left + rc.width / 2, y = rc.top + rc.height / 2;
      // ?ketuk=seret: klik pertama menandai awal, klik kedua menarik jari dari titik awal ke titik ini.
      if (params.get("ketuk") === "seret"){
        if (!grid.from){ grid.from = { x, y }; b.style.background = "rgba(0,160,255,.9)"; return; }
        const f = grid.from; grid.from = null;
        box.querySelectorAll("button").forEach(o => o.style.background = "rgba(255,0,255,.35)");
        const ev = (type, px, py, held) => { const o = { clientX: px, clientY: py, pageX: px, pageY: py, screenX: px, screenY: py, bubbles: true, cancelable: true, button: 0, buttons: held ? 1 : 0, view: window }; game.canvas.dispatchEvent(new MouseEvent(type, o)); };
        ev("mousedown", f.x, f.y, true);
        const steps = 14;
        for (let i = 1; i <= steps; i++) setTimeout(() => ev("mousemove", f.x + (x - f.x) * i / steps, f.y + (y - f.y) * i / steps, true), i * 30);
        setTimeout(() => ev("mouseup", x, y, false), steps * 30 + 60);
        return;
      }
      const opt = { clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, bubbles: true, cancelable: true, button: 0, buttons: 1, view: window };
      game.canvas.dispatchEvent(new MouseEvent("mousedown", opt));
      setTimeout(() => { opt.buttons = 0; game.canvas.dispatchEvent(new MouseEvent("mouseup", opt)); }, Number(params.get("tahan")) || 80);
    });
    box.appendChild(b);
  }
  document.body.appendChild(box);
}

// ?uji=qa: penguji keliling. Memainkan setiap misi di beberapa level dengan bot, lalu membuka judul, kota,
// dan album. Mencatat galat, waktu, FPS (rata-rata dan terendah), jumlah objek (untuk mencari kebocoran),
// lalu menulis rapor di halaman (elemen #qa) dan di judul.
// ?qa=nyamuk,bola (opsional) membatasi misi; ?qalv=1,10 menentukan level.
export function runQA(game, MISSIONS){
  const only = (params.get("qa") || "").split(",").filter(Boolean);
  const lvls = (params.get("qalv") || "1,5,10").split(",").map(Number).filter(Boolean);
  const steps = [];
  for (const m of (only.length ? only : MISSIONS)){
    if (!MISSIONS.includes(m)){ steps.push({ k: m, hold: 25000 }); continue; }
    for (const L of lvls) steps.push({ k: m, L });
  }
  if (!only.length) steps.push({ k: "title", hold: 25000 }, { k: "city", hold: 25000 }, { k: "album", hold: 20000 });
  const rows = [], errs = [];
  // Waktu kerja per bingkai: hitung (update) dan gambar (render), dalam milidetik.
  let tA = 0, tU = 0, tR = 0, nF = 0;
  game.events.on("prestep", () => { tA = performance.now(); });
  game.events.on("poststep", () => { tU += performance.now() - tA; });
  game.events.on("prerender", () => { tA = performance.now(); });
  game.events.on("postrender", () => { tR += performance.now() - tA; nF++; });
  // Jejak galat (bingkai game.js saja) supaya sumbernya bisa dicari tanpa konsol.
  const trace = e => { const st = e.error && e.error.stack ? String(e.error.stack).split("\n").filter(l => /game\.js/.test(l)).slice(0, 4).map(l => l.trim().replace(/^at /, "").replace(/\(?https?:\/\/[^)]*\/(game\.js[^)]*)\)?/, "$1")).join(" < ") : ""; return st ? " [" + st + "]" : ""; };
  window.addEventListener("error", e => errs.push((e.message || "?") + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno + trace(e)));
  const box = document.createElement("pre");
  box.id = "qa"; box.style.cssText = "position:fixed;left:0;bottom:0;margin:0;font:11px monospace;background:#fffc;color:#000;z-index:20;max-height:40vh;overflow:auto;pointer-events:none";
  document.body.appendChild(box);
  const show = (head) => { box.textContent = head + "\n" + rows.join("\n"); document.title = "UJI " + head; };
  let i = -1, cur = null;
  const next = () => {
    i++;
    if (i >= steps.length){ show(`QA selesai ${rows.length} langkah, ringan=${!!window.__lite}, galat=${errs.length}` + (errs.length ? " pertama: " + errs[0] : "")); return; }
    const st = steps[i];
    cur = { st, t0: performance.now(), fps: [], objs: [], e0: errs.length, done: false }; tU = tR = 0; nF = 0;
    const d = game.registry.get("save");
    if (st.L){ d.levels[st.k] = d.levels[st.k].map((_, j) => j < st.L - 1 ? 2 : 0); game.registry.set("play", { mission: st.k, level: st.L }); }
    const act = game.scene.getScenes(true);
    for (const s of act) if (s.scene.key !== st.k) s.scene.stop();
    const same = act.find(s => s.scene.key === st.k);
    if (same) same.scene.restart(); else game.scene.start(st.k);
  };
  const finish = (res) => {
    if (!cur || cur.done) return; cur.done = true;
    const f = cur.fps.slice(2), avg = f.length ? f.reduce((a, b) => a + b, 0) / f.length : 0;
    const o = cur.objs, grow = o.length > 4 ? o[o.length - 1] - o[2] : 0;
    rows.push(`${cur.st.k}${cur.st.L ? " L" + cur.st.L : ""}: ${res} ${Math.round((performance.now() - cur.t0) / 1000)}d fps=${avg.toFixed(0)}/${f.length ? Math.min(...f).toFixed(0) : "-"} obj=${o[2] || 0}→${o[o.length - 1] || 0}/maks ${o.length ? Math.max(...o) : 0}${grow > 80 ? " BOCOR?" : ""} tween maks=${cur.tw ? Math.max(...cur.tw) : 0} hitung=${(tU / Math.max(1, nF)).toFixed(1)}ms gambar=${(tR / Math.max(1, nF)).toFixed(1)}ms ${game.renderer.type === 2 ? "webgl" : "canvas"} galat=${errs.length - cur.e0}${errs.length > cur.e0 ? " " + errs[cur.e0] : ""}`);
    show(`QA ${i + 1}/${steps.length}`);
    setTimeout(next, 600);
  };
  setInterval(() => {
    if (!cur || cur.done) return;
    const s = game.scene.getScenes(true)[0]; if (!s) return;
    cur.fps.push(game.loop.actualFps);
    // Hitung objek hanya selama layar yang diuji masih tampil (bukan layar perayaan).
    if (s.scene.key === cur.st.k){ let n = s.children.length; cur.objs.push(n); cur.tw = (cur.tw || []).concat(s.tweens.getTweens().length); }
    const el = performance.now() - cur.t0;
    if (s.scene.key === "celebrate") return finish(s.info && s.info.passed ? "lulus " + s.info.stars + "★" : "gagal");
    if (cur.st.hold && el > cur.st.hold) return finish("ok");
    if (el > 150000) return finish("WAKTU HABIS");
  }, 1000);
  show("QA mulai");
  next();
}

// ?profil=1: mengukur apa yang paling berat di layar yang sedang tampil. Setelah 5 detik: menghitung objek per jenis,
// jumlah perintah gambar Graphics (digambar ulang setiap bingkai), lalu mengukur waktu gambar dengan tiap kelompok
// dan tiap objek teratas disembunyikan sebentar. Hasilnya ditulis di halaman (elemen #profil).
export function profiler(game){
  if (params.get("profil") !== "1") return;
  let tA = 0, acc = 0, n = 0, uA = 0, uAcc = 0;
  game.events.on("prerender", () => { tA = performance.now(); });
  game.events.on("postrender", () => { acc += performance.now() - tA; n++; });
  game.events.on("prestep", () => { uA = performance.now(); });
  game.events.on("poststep", () => { uAcc += performance.now() - uA; });
  const box = document.createElement("pre");
  box.id = "profil"; box.style.cssText = "position:fixed;left:0;top:0;margin:0;font:11px monospace;background:#fffe;color:#000;z-index:30;max-height:100vh;overflow:auto;pointer-events:none;white-space:pre-wrap";
  document.body.appendChild(box);
  const out = []; const say = s => { out.push(s); box.textContent = out.join("\n"); };
  const frames = k => new Promise(res => { acc = 0; n = 0; uAcc = 0; const f = () => n >= k ? res({ r: acc / n, u: uAcc / n }) : requestAnimationFrame(f); requestAnimationFrame(f); });
  const walk = (list, fn, depth = 0) => list.forEach(o => { fn(o, depth); if (o.list) walk(o.list, fn, depth + 1); });
  setTimeout(async () => {
    const s = game.scene.getScenes(true)[0];
    const top = s.children.list.slice();
    const types = {}; let gcmd = 0, live = 0, baked = 0; const gs = [];
    walk(top, o => { types[o.type] = (types[o.type] || 0) + 1; if (o.type === "Graphics"){ gcmd += o.commandBuffer.length; gs.push(o); if (o.__gc) baked++; else if (o.visible) live += o.commandBuffer.length; } });
    say(`layar=${s.scene.key} ${game.renderer.type === 2 ? "webgl" : "canvas"} kanvas=${game.scale.width}x${game.scale.height} tween=${s.tweens.getTweens().length} timer=${s.time.getAllEvents ? s.time.getAllEvents().length : "?"} ringan=${!!window.__lite}`);
    say("jenis: " + Object.entries(types).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + "=" + v).join(" "));
    say(`perintah Graphics total=${gcmd} di ${gs.length} Graphics; dipotret=${baked}; masih digambar ulang tiap bingkai=${live} perintah`);
    gs.sort((a, b) => b.commandBuffer.length - a.commandBuffer.length).slice(0, 10).forEach(g => say(`  G cmd=${g.commandBuffer.length}${g.__gc ? " [potret]" : g.__noCache ? " [tidak]" : ""} d=${g.depth} xy=${Math.round(g.x)},${Math.round(g.y)} di=${g.parentContainer ? "wadah" : "atas"} tampak=${g.visible}`));
    const base = await frames(90);
    say(`dasar: gambar=${base.r.toFixed(2)}ms hitung=${base.u.toFixed(2)}ms`);
    const groups = { Graphics: o => o.type === "Graphics", Teks: o => o.type === "Text", Bentuk: o => ["Arc", "Star", "Triangle", "Rectangle", "Ellipse", "Polygon"].includes(o.type), Gambar: o => o.type === "Image" || o.type === "Sprite" };
    for (const [name, test] of Object.entries(groups)){
      const hid = []; walk(top, o => { if (test(o) && o.visible){ o.visible = false; hid.push(o); } });
      const m = await frames(60); hid.forEach(o => { o.visible = true; });
      say(`tanpa ${name} (${hid.length}): gambar=${m.r.toFixed(2)}ms (hemat ${(base.r - m.r).toFixed(2)})`);
    }
    s.tweens.pauseAll(); const tp = await frames(60); s.tweens.resumeAll();
    say(`tween dijeda: hitung=${tp.u.toFixed(2)}ms (hemat ${(base.u - tp.u).toFixed(2)})`);
    const per = [];
    for (const o of top){
      if (!o.active || !o.visible) continue;
      o.visible = false; const m = await frames(12); o.visible = true;
      let kids = 0; if (o.list) walk(o.list, () => kids++);
      per.push({ o, d: base.r - m.r, kids });
    }
    per.sort((a, b) => b.d - a.d).slice(0, 14).forEach(({ o, d, kids }) => say(`  ${d.toFixed(2)}ms ${o.type}${o.texture && o.texture.key !== "__DEFAULT" ? ":" + o.texture.key : ""}${o.type === "Graphics" ? " cmd=" + o.commandBuffer.length : ""}${kids ? " isi=" + kids : ""} d=${o.depth} xy=${Math.round(o.x)},${Math.round(o.y)}`));
    say("SELESAI"); document.title = "PROFIL SELESAI";
  }, Number(params.get("tunggu")) || 5000);
}
