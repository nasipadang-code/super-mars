// Mode uji (hanya aktif bila alamat diberi ?uji=...). Dipakai untuk menguji game secara otomatis di browser:
// langsung membuka layar tertentu, memainkan misi sendiri, dan menulis keadaan di judul halaman.
// Tanpa ?uji, berkas ini tidak berbuat apa-apa.
export const params = new URLSearchParams(location.search);
export const UJI = params.get("uji");

export function setup(game){
  if (!UJI) return;
  const log = s => { document.title = "UJI " + s; };
  window.addEventListener("error", e => log("ERROR " + e.message + " @" + (e.filename || "").split("/").pop() + ":" + e.lineno));
  window.addEventListener("unhandledrejection", e => log("ERROR " + (e.reason && e.reason.message)));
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
  if (params.get("ketuk") === "1") grid(game);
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
    if (!bot) return;
    if (k === "nyamuk") botNyamuk(s);
    if (k === "bola") botBola(s);
    if (typeof s.ujiBot === "function") s.ujiBot();
    if (k === "celebrate" && s.__botNext !== s.info){ s.__botNext = s.info; setTimeout(() => params.get("ulang") === "1" ? s.go(s.info.mission) : params.get("kepeta") === "1" ? s.go("levels", { mission: s.info.mission }) : s.go("city"), s.info.newSticker >= 0 ? 6500 : 3500); }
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
      const opt = { clientX: x, clientY: y, pageX: x, pageY: y, screenX: x, screenY: y, bubbles: true, cancelable: true, button: 0, buttons: 1, view: window };
      game.canvas.dispatchEvent(new MouseEvent("mousedown", opt));
      setTimeout(() => { opt.buttons = 0; game.canvas.dispatchEvent(new MouseEvent("mouseup", opt)); }, Number(params.get("tahan")) || 80);
    });
    box.appendChild(b);
  }
  document.body.appendChild(box);
}
