/* Dunia bermain bebas Super Mars.
   Tujuh tempat tanpa benar atau salah: lemari kostum, dapur, studio musik, papan gambar, mewarnai, taman, album stiker.
   Setiap tempat adalah satu objek dengan build(body) dan, bila perlu, close(). */
(function(){
  "use strict";
  var SM = window.SM; if (!SM) return;
  var $ = SM.$;
  function W(inner, attrs){ return '<svg viewBox="0 0 100 100" aria-hidden="true"' + (attrs || "") + '>' + inner + '</svg>'; }
  function heroSVG(){ return '<svg viewBox="0 0 130 150" aria-hidden="true">' + SM.heroInner() + '</svg>'; }
  var HOME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M6 10v9h4.5v-5h3v5H18v-9" fill="none" stroke="#221A52" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  $("fx").insertAdjacentHTML("beforebegin",
    '<section class="screen" id="place"><div class="top"><button class="home" id="placeBack" aria-label="Kembali ke menu">' + HOME_ICON +
    '</button><span class="room-title" id="placeTitle"></span><div class="spacer"></div></div><div class="p-body" id="placeBody"></div></section>');
  var body = $("placeBody"), cur = null, timers = [];
  function after(fn, ms){ var t = setTimeout(fn, ms); timers.push(t); return t; }
  function every(fn, ms){ var t = setInterval(fn, ms); timers.push(t); return t; }
  function closeCur(){
    timers.forEach(function(t){ clearTimeout(t); clearInterval(t); }); timers = [];
    if (cur && cur.close) cur.close();
    cur = null;
    Array.prototype.forEach.call(document.querySelectorAll(".p-ghost"), function(g){ g.remove(); });
  }
  function openPlace(def){
    closeCur(); cur = def;
    $("placeTitle").textContent = def.title;
    $("place").setAttribute("data-place", def.cls);
    body.className = "p-body " + def.cls; body.innerHTML = "";
    SM.show("place");
    def.build(body);
  }
  $("placeBack").addEventListener("click", function(){ closeCur(); body.innerHTML = ""; SM.goMenu(); });
  function addPlace(id, def){ def.place = true; def.open = function(){ openPlace(def); }; SM.register(id, def); }
  function readJSON(key, fallback){ try { var v = JSON.parse(SM.load(key) || "null"); return v === null || v === undefined ? fallback : v; } catch (e) { return fallback; } }

  // Menyeret benda: bayangan benda mengikuti jari sampai dilepas.
  function dragGhost(e, html, opts){
    e.preventDefault();
    var g = document.createElement("div"), size = opts.size || 84, t = e.currentTarget;
    g.className = "p-ghost"; g.innerHTML = html;
    g.style.width = g.style.height = size + "px"; g.style.margin = (-size / 2) + "px 0 0 " + (-size / 2) + "px";
    document.body.appendChild(g);
    var pid = e.pointerId, over = false;
    function at(ev){ if (ev.pointerId !== pid) return; g.style.left = ev.clientX + "px"; g.style.top = ev.clientY + "px"; if (opts.onMove) opts.onMove(ev.clientX, ev.clientY); }
    function up(ev){
      if (over || ev.pointerId !== pid) return;
      over = true;
      ["pointermove"].forEach(function(n){ t.removeEventListener(n, at); });
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ t.removeEventListener(n, up); });
      g.remove();
      // seretan yang dibatalkan sistem (atau bendanya sudah tidak ada) tidak dihitung sebagai menaruh
      var dropped = ev.type === "pointerup" && document.body.contains(t);
      if (opts.onDrop) opts.onDrop(dropped ? ev.clientX : -9999, dropped ? ev.clientY : -9999, !dropped);
    }
    at(e);
    try { t.setPointerCapture(pid); } catch (x) {}
    t.addEventListener("pointermove", at);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ t.addEventListener(n, up); });
  }
  function inside(el, x, y, pad){ var r = el.getBoundingClientRect(); pad = pad || 0; return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad; }
  function hop(el){ el.classList.remove("p-hop"); void el.offsetWidth; el.classList.add("p-hop"); }

  // ======================= 1. Lemari kostum =======================
  var CZ = [["merah","#E5352B"],["oranye","#FF8A1F"],["kuning","#FBD75B"],["hijau","#2FA84F"],["biru","#2F6FE0"],["ungu","#8B4FD6"],["merah muda","#F28DBB"]];
  var NONE = '<i class="none"></i>';
  var EMBS = [
    ["bintang", "bintang", W('<path d="M50 8l12.3 26.6 29.1 3.5-21.5 19.9 5.7 28.7L50 72.4 24.4 86.7l5.7-28.7L8.6 38.1l29.1-3.5z" fill="#FBD75B"/>')],
    ["hati",    "hati",    W('<path d="M50 90C20 68 6 52 6 34 6 19 17 9 30 9c8 0 15 4 20 11 5-7 12-11 20-11 13 0 24 10 24 25 0 18-14 34-44 56z" fill="#FBD75B"/>')],
    ["petir",   "petir",   W('<path d="M60 6L22 54h24L36 94l42-52H54z" fill="#FBD75B"/>')],
    ["tapak",   "tapak kucing", W('<g fill="#FBD75B"><ellipse cx="50" cy="66" rx="22" ry="18"/><circle cx="22" cy="42" r="10"/><circle cx="40" cy="26" r="10"/><circle cx="60" cy="26" r="10"/><circle cx="78" cy="42" r="10"/></g>')]
  ];
  var HATS = [
    ["tanpa",   "dilepas", NONE],
    ["mahkota", "mahkota", W('<path d="M12 78l8-52 18 26 12-36 12 36 18-26 8 52z" fill="#FBD75B" stroke="#C9981C" stroke-width="4" stroke-linejoin="round"/>')],
    ["pesta",   "pesta",   W('<path d="M22 88L50 14l28 74z" fill="#F28DBB"/><path d="M34 62h32M40 44h20" stroke="#fff" stroke-width="6"/><circle cx="50" cy="12" r="9" fill="#FBD75B"/>')],
    ["topi",    "biru",    W('<path d="M12 70c2-34 20-46 38-46s36 12 38 46z" fill="#2F6FE0"/><path d="M46 70h52c-8-14-26-16-52-8z" fill="#1E4FB0"/>')],
    ["koki",    "koki",    W('<path d="M24 88V66a20 20 0 0 1 12-36 22 22 0 0 1 28 0 20 20 0 0 1 12 36v22z" fill="#fff" stroke="#C9D3E6" stroke-width="4"/>')]
  ];
  addPlace("lemari", {
    title:"Lemari Kostum", sub:"Dandani Mars", cls:"wardrobe", brand:"#C2255C", deep:"#8F1A43",
    icon:function(){ return W('<path d="M14 30L50 10l36 20-10 16-10-6v46H34V40l-10 6z" fill="#fff"/><path d="M50 52l5 10 11 1-8 8 2 11-10-6-10 6 2-11-8-8 11-1z" fill="#FBD75B"/>'); },
    build:function(b){
      b.innerHTML = '<div class="w-stage"><div class="w-mars" id="wMars">' + heroSVG() + '</div></div><div class="w-tabs" id="wTabs" role="tablist"></div><div class="w-rows" id="wRows"></div>';
      var rows = $("wRows"), tabs = $("wTabs");
      function select(key){
        Array.prototype.forEach.call(rows.children, function(r){ r.classList.toggle("on", r.id === "wrow-" + key); });
        Array.prototype.forEach.call(tabs.children, function(t){ t.setAttribute("aria-selected", t.id === "wtab-" + key ? "true" : "false"); });
      }
      function row(label, key, opts){
        var r = document.createElement("div"), box = document.createElement("div"), tab = document.createElement("button");
        r.className = "w-row"; r.id = "wrow-" + key; box.className = "w-opts";
        tab.className = "w-tab"; tab.id = "wtab-" + key; tab.textContent = label; tab.setAttribute("role", "tab");
        tab.addEventListener("click", function(){ SM.initAudio(); SM.bell(560, 0, 0.12); select(key); });
        tabs.appendChild(tab);
        opts.forEach(function(o, i){
          var btn = document.createElement("button");
          btn.className = "w-opt"; btn.id = "cz-" + key + "-" + i; btn.innerHTML = o.html;
          btn.setAttribute("aria-label", label + " " + o.name);
          btn.setAttribute("aria-pressed", SM.costume[key] === o.v ? "true" : "false");
          btn.addEventListener("click", function(){
            SM.initAudio();
            SM.costume[key] = o.v; SM.applyCostume(SM.costume); SM.save("mars-kostum", JSON.stringify(SM.costume));
            Array.prototype.forEach.call(box.children, function(c){ c.setAttribute("aria-pressed", c === btn ? "true" : "false"); });
            hop($("wMars")); SM.bell(660 + i * 40, 0, 0.2);
            if (window.SMFx) window.SMFx.at($("wMars"), 10);
            SM.speak(label + " " + o.name + "!", "cheer");
          });
          box.appendChild(btn);
        });
        r.appendChild(box); rows.appendChild(r);
      }
      var sw = CZ.map(function(c){ return { v:c[1], name:c[0], html:'<i style="background:' + c[1] + '"></i>' }; }).concat([{ v:"tanpa", name:"dilepas", html:NONE }]);
      row("Jubah", "cape", sw);
      row("Topeng", "mask", sw);
      row("Lambang", "emb", EMBS.map(function(e){ return { v:e[0], name:e[1], html:e[2] }; }));
      row("Topi", "hat", HATS.map(function(h){ return { v:h[0], name:h[1], html:h[2] }; }));
      select("cape");
    }
  });

  // ======================= 2. Dapur bebas =======================
  var FOODS = (window.SMHome && window.SMHome.FOODS) || [];
  function foodSVG(id){ for (var i = 0; i < FOODS.length; i++) if (FOODS[i].id === id) return FOODS[i].svg; return SM.fruitSVG(id, false); }
  var EGG = W('<ellipse cx="50" cy="54" rx="34" ry="40" fill="#FFF6E0" stroke="#E2C592" stroke-width="3"/><circle cx="50" cy="62" r="15" fill="#FFC928"/>');
  var PANTRY = [
    ["jeruk","#FF8A1F"],["apel","#E5352B"],["pisang","#FFD23F"],["stroberi","#E64980"],["anggur","#8B4FD6"],["semangka","#F2495C"],
    ["susu","#FFFFFF"],["es krim","#F28DBB"],["ikan","#4DA8F0"],["telur","#FFE9A8"],["brokoli","#2FA84F"],["cabai","#E5352B"]
  ];
  var FRUITY = { jeruk:1, apel:1, pisang:1, stroberi:1, anggur:1, semangka:1 };
  function pantrySVG(id){ return id === "telur" ? EGG : (FRUITY[id] ? SM.fruitSVG(id, false) : foodSVG(id)); }
  function mixColor(ids){
    var r = 0, g = 0, bl = 0;
    ids.forEach(function(id){
      var hex = "#FFFFFF"; PANTRY.forEach(function(p){ if (p[0] === id) hex = p[1]; });
      r += parseInt(hex.slice(1, 3), 16); g += parseInt(hex.slice(3, 5), 16); bl += parseInt(hex.slice(5, 7), 16);
    });
    var n = ids.length || 1;
    return "rgb(" + Math.round(r / n) + "," + Math.round(g / n) + "," + Math.round(bl / n) + ")";
  }
  // Rasa masakan ditentukan oleh campurannya. Tidak ada yang salah: yang aneh justru lucu.
  function taste(mode, ids){
    function has(x){ return ids.indexOf(x) >= 0; }
    var fruits = ids.filter(function(x, i){ return FRUITY[x] && ids.indexOf(x) === i; });
    var odd = ids.filter(function(x){ return x === "ikan" || x === "telur" || x === "brokoli"; });
    if (has("cabai")) return ["Hah, pedas! Air, air!", "hot"];
    if (mode === "blender"){
      if (odd.length && (fruits.length || has("susu") || has("es krim"))) return ["Hmm, rasanya aneh. Hihihi!", "odd"];
      if (odd.length) return ["Jus " + odd[0] + "? Aneh, tapi lucu!", "odd"];
      if (has("es krim") && fruits.length) return ["Dingin, manis, dan segar!", "yum"];
      if (fruits.length) return ["Jus " + fruits.slice(0, 2).join(" ") + ". Segar!", "yum"];
      return ["Susu kocok. Enak!", "yum"];
    }
    if (has("es krim")) return ["Yah, es krimnya meleleh!", "odd"];
    if (has("susu")) return ["Susunya meluap ke mana-mana!", "odd"];
    if (has("ikan")) return ["Ikan goreng. Kesukaanku!", "yum"];
    if (has("telur")) return ["Telur dadar. Enak!", "yum"];
    if (has("brokoli")) return ["Tumis brokoli. Sehat!", "yum"];
    return ["Buah goreng? Unik juga!", "odd"];
  }
  addPlace("dapurbebas", {
    title:"Dapur Bebas", sub:"Masak apa saja", cls:"kitchen2", brand:"#E67700", deep:"#A85600",
    icon:function(){ return W('<path d="M30 14h40l-5 60H35z" fill="#fff" opacity=".9"/><path d="M33 40h34l-3 34H36z" fill="#FBD75B"/><rect x="28" y="74" width="44" height="16" rx="6" fill="#fff"/>'); },
    build:function(b){
      var k = { mode:"blender", items:[], dish:null, busy:false };
      b.innerHTML =
        '<div class="k-top"><div class="k-left"><div class="k-pot blender" id="kPot" aria-label="Wadah masak"><div class="k-items" id="kItems"></div></div></div>' +
        '<div class="k-right"><p class="p-bubble" id="kBubble" aria-live="polite"></p><div class="k-mars" id="kMars">' + heroSVG() + '</div></div></div>' +
        '<div class="k-btns"><button class="p-btn" id="kMode">Pakai wajan</button><button class="p-btn go" id="kGo">Nyalakan</button><button class="p-btn" id="kClear">Buang</button></div>' +
        '<div class="k-shelf" id="kShelf"></div>';
      var pot = $("kPot"), items = $("kItems"), mars = $("kMars"), bubble = $("kBubble");
      function say(t, speak){ bubble.textContent = t; if (speak) SM.speak(t, "cheer"); }
      function draw(){
        pot.className = "k-pot " + k.mode + (k.dish ? " done" : "") + (k.busy ? " run" : "");
        if (k.dish){
          items.innerHTML = k.mode === "blender"
            ? W('<path d="M26 12h48l-7 78H33z" fill="#fff" stroke="#C9D3E6" stroke-width="4" stroke-linejoin="round"/><path d="M29 34h42l-5 54H34z" fill="' + mixColor(k.items) + '"/><path d="M60 12l10-10" stroke="#E5352B" stroke-width="5" stroke-linecap="round"/>', ' class="k-dish" id="kDish"')
            : '<div class="k-dish plate" id="kDish">' + k.items.map(pantrySVG).join("") + '</div>';
          var d = $("kDish");
          d.addEventListener("pointerdown", function(e){
            dragGhost(e, d.outerHTML, { size:96, onDrop:function(x, y){ if (inside(mars, x, y, 20)) serve(); } });
          });
        } else items.innerHTML = k.items.map(pantrySVG).join("");
        $("kGo").textContent = k.dish ? "Sajikan" : "Nyalakan";
        $("kMode").textContent = k.mode === "blender" ? "Pakai wajan" : "Pakai blender";
      }
      function reset(){ k.items = []; k.dish = null; k.busy = false; draw(); }
      function serve(){
        if (!k.dish || k.busy) return;
        var t = taste(k.mode, k.items);
        SM.noise(0.07, 900, 0.4); hop(mars);
        if (t[1] === "hot"){ b.classList.add("hot"); after(function(){ b.classList.remove("hot"); }, 1500); }
        if (t[1] === "yum") SM.soundRight(); else SM.soundTry();
        say(t[0], true);
        if (window.SMHome) window.SMHome.feed(12);
        reset();
      }
      PANTRY.forEach(function(p){
        var btn = document.createElement("button");
        btn.className = "k-ing"; btn.id = "ing-" + p[0].replace(" ", "-"); btn.innerHTML = pantrySVG(p[0]); btn.setAttribute("aria-label", "Ambil " + p[0]);
        btn.addEventListener("pointerdown", function(e){
          SM.initAudio();
          dragGhost(e, pantrySVG(p[0]), { size:80, onDrop:function(x, y){
            if (!inside(pot, x, y, 24)) return;
            if (k.dish || k.busy){ say("Sajikan dulu ke Mars, ya."); return; }
            if (k.items.length >= 4){ say("Wadahnya penuh!"); SM.soundTry(); return; }
            k.items.push(p[0]); SM.tone(420 + k.items.length * 60, 0, 0.12, "sine", 0.25); say(SM.cap(p[0]) + " masuk."); draw();
          } });
        });
        $("kShelf").appendChild(btn);
      });
      $("kMode").addEventListener("click", function(){ if (k.busy || k.dish) return; k.mode = k.mode === "blender" ? "wajan" : "blender"; SM.bell(520, 0, 0.14); draw(); });
      $("kClear").addEventListener("click", function(){ if (k.busy) return; reset(); say("Wadah dikosongkan."); });
      $("kGo").addEventListener("click", function(){
        SM.initAudio();
        if (k.busy) return;
        if (k.dish){ serve(); return; }
        if (!k.items.length){ say("Seret bahan ke wadah dulu.", true); return; }
        k.busy = true; draw();
        // bunyi blender berputar atau wajan mendesis
        for (var i = 0; i < 6; i++) SM.noise(0.16, k.mode === "blender" ? 300 + i * 60 : 4000, 0.18);
        var hum = every(function(){ SM.noise(0.12, k.mode === "blender" ? 420 : 4200, 0.16); }, 180);
        after(function(){
          clearInterval(hum);
          k.busy = false; k.dish = true; draw(); SM.bell(880, 0, 0.2);
          say(k.mode === "blender" ? "Jusnya jadi! Seret ke Mars." : "Masakannya matang! Seret ke Mars.", true);
        }, 1300);
      });
      draw(); say("Seret bahan ke wadah, lalu nyalakan.", true);
    }
  });

  // ======================= 3. Studio musik =======================
  var NOTE = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25], NOTE_NAME = ["do","re","mi","fa","sol","la","si","do"];
  var KEY_COL = ["#E5352B","#FF8A1F","#FFC928","#2FA84F","#12B5A6","#2F6FE0","#8B4FD6","#F28DBB"];
  // Lagu-lagu lama milik umum, ditulis sebagai urutan nada (0 = do rendah, 7 = do tinggi).
  var SONGS = [
    { name:"Tangga nada",       notes:[0,1,2,3,4,5,6,7,7,6,5,4,3,2,1,0] },
    { name:"Domba kecil Mary",  notes:[2,1,0,1,2,2,2,1,1,1,2,4,4,2,1,0,1,2,2,2,2,1,1,2,1,0] },
    { name:"Bintang kecil",     notes:[0,0,4,4,5,5,4,3,3,2,2,1,1,0,4,4,3,3,2,2,1,4,4,3,3,2,2,1,0,0,4,4,5,5,4,3,3,2,2,1,1,0] },
    { name:"Ode kegembiraan",   notes:[2,2,3,4,4,3,2,1,0,0,1,2,2,1,1,2,2,3,4,4,3,2,1,0,0,1,2,1,0,0] }
  ];
  addPlace("musik", {
    title:"Studio Musik", sub:"Paduan suara kucing", cls:"music", brand:"#5F3DC4", deep:"#432A8F",
    icon:function(){ return W('<path d="M38 70V22l40-10v46" fill="none" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><ellipse cx="28" cy="72" rx="14" ry="11" fill="#fff"/><ellipse cx="68" cy="60" rx="14" ry="11" fill="#fff"/>'); },
    build:function(b){
      var m = { song:-1, pos:0, rec:null, tape:[], playing:false };
      b.innerHTML = '<p class="p-bubble static" id="mInfo" aria-live="polite"></p><div class="m-keys" id="mKeys"></div><div class="m-drums" id="mDrums"></div>' +
        '<div class="k-btns"><button class="p-btn" id="mSong">Pilih lagu</button><button class="p-btn" id="mRec">Rekam</button><button class="p-btn go" id="mPlay">Putar</button></div>';
      var info = $("mInfo");
      function guide(){
        Array.prototype.forEach.call($("mKeys").children, function(c){ c.classList.remove("next"); });
        if (m.song < 0){ info.textContent = m.rec ? "Merekam. Mainkan lagumu!" : "Main bebas. Ketuk kucingnya!"; return; }
        var s = SONGS[m.song];
        info.textContent = s.name + ": ikuti kucing yang menyala (" + m.pos + "/" + s.notes.length + ")";
        $("key-" + s.notes[m.pos]).classList.add("next");
      }
      function hit(i, fromTape){
        SM.bell(NOTE[i], 0, 0.3);
        var el = $("key-" + i); el.classList.remove("hit"); void el.offsetWidth; el.classList.add("hit");
        // not kecil melayang dari kucing yang bernyanyi
        var note = document.createElement("i"); note.className = "m-note"; note.style.left = (25 + Math.random() * 50) + "%";
        el.appendChild(note); setTimeout(function(){ note.remove(); }, 800);
        if (fromTape) return;
        if (m.rec && m.rec.ev.length < 80 && Date.now() - m.rec.t0 < 30000) m.rec.ev.push([Date.now() - m.rec.t0, i]);
        if (m.song >= 0 && SONGS[m.song].notes[m.pos] === i){
          m.pos++;
          if (m.pos >= SONGS[m.song].notes.length){
            m.pos = 0; SM.confetti(30); SM.soundWin();
            SM.speak("Lagu selesai! Bagus sekali!", "cheer");
          }
          guide();
        }
      }
      NOTE.forEach(function(f, i){
        var btn = document.createElement("button");
        btn.className = "m-key"; btn.id = "key-" + i; btn.style.setProperty("--c", KEY_COL[i]);
        btn.innerHTML = SM.catHead(SM.CATS[i % SM.CATS.length]) + '<span>' + NOTE_NAME[i] + '</span>';
        btn.setAttribute("aria-label", "Nada " + NOTE_NAME[i]);
        btn.addEventListener("pointerdown", function(e){ e.preventDefault(); SM.initAudio(); hit(i); });
        $("mKeys").appendChild(btn);
      });
      [["Dug", function(){ SM.tone(90, 0, 0.25, "sine", 0.5); SM.noise(0.05, 200, 0.3); }],
       ["Tak", function(){ SM.noise(0.08, 1800, 0.45); }],
       ["Cis", function(){ SM.noise(0.14, 6000, 0.25); }]].forEach(function(d, i){
        var btn = document.createElement("button");
        btn.className = "m-drum"; btn.id = "drum-" + i; btn.textContent = d[0];
        btn.addEventListener("pointerdown", function(e){ e.preventDefault(); SM.initAudio(); d[1](); btn.classList.remove("hit"); void btn.offsetWidth; btn.classList.add("hit"); });
        $("mDrums").appendChild(btn);
      });
      $("mSong").addEventListener("click", function(){
        m.song = m.song + 1 >= SONGS.length ? -1 : m.song + 1; m.pos = 0; SM.bell(660, 0, 0.14);
        $("mSong").textContent = m.song < 0 ? "Pilih lagu" : "Lagu lain";
        guide();
      });
      $("mRec").addEventListener("click", function(){
        SM.initAudio();
        if (m.rec){ m.tape = m.rec.ev; m.rec = null; $("mRec").textContent = "Rekam"; $("mRec").classList.remove("on"); info.textContent = m.tape.length ? "Tersimpan. Tekan Putar!" : "Belum ada nada yang direkam."; }
        else { m.rec = { t0:Date.now(), ev:[] }; $("mRec").textContent = "Selesai"; $("mRec").classList.add("on"); guide(); }
      });
      $("mPlay").addEventListener("click", function(){
        SM.initAudio();
        if (m.playing || !m.tape.length){ if (!m.tape.length) info.textContent = "Rekam dulu lagumu, lalu putar."; return; }
        m.playing = true; info.textContent = "Kucing-kucing menyanyikan lagumu!";
        m.tape.forEach(function(ev){ after(function(){ hit(ev[1], true); }, ev[0]); });
        after(function(){ m.playing = false; guide(); }, m.tape[m.tape.length - 1][0] + 600);
      });
      guide();
    }
  });

  // ======================= 4. Papan gambar =======================
  var INK = ["#221A52","#E5352B","#FF8A1F","#FFC928","#2FA84F","#2F6FE0","#8B4FD6","#F28DBB"];
  var INK_NAME = ["biru tua","merah","oranye","kuning","hijau","biru","ungu","merah muda"];
  function stampPath(ctx, kind, x, y, r){
    ctx.beginPath();
    if (kind === "bintang"){
      for (var i = 0; i < 10; i++){ var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx[i ? "lineTo" : "moveTo"](x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath();
    } else if (kind === "hati"){
      ctx.moveTo(x, y + r * 0.9);
      ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.6, y - r * 1.2, x, y - r * 0.35);
      ctx.bezierCurveTo(x + r * 0.6, y - r * 1.2, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
    } else {
      ctx.ellipse(x, y + r * 0.3, r * 0.6, r * 0.5, 0, 0, Math.PI * 2);
      [[-0.8, -0.3], [-0.3, -0.8], [0.3, -0.8], [0.8, -0.3]].forEach(function(p){ ctx.moveTo(x + p[0] * r + r * 0.28, y + p[1] * r); ctx.arc(x + p[0] * r, y + p[1] * r, r * 0.28, 0, Math.PI * 2); });
    }
    ctx.fill();
  }
  function hang(dataURL){
    SM.save("mars-gambar", dataURL);
    if (SM.load("mars-gambar") !== dataURL){ SM.soundTry(); SM.speak("Gambarnya belum bisa dipajang.", "soft"); return; } // penyimpanan perangkat penuh atau dimatikan
    if (window.SMHome) window.SMHome.refreshArt();
    SM.soundRight(); SM.confetti(20);
    SM.speak("Gambarmu dipajang di rumah Mars!", "cheer");
  }
  addPlace("gambar", {
    title:"Papan Gambar", sub:"Gambar bebas", cls:"draw", brand:"#0B7285", deep:"#085566",
    icon:function(){ return W('<rect x="10" y="16" width="80" height="62" rx="8" fill="#fff"/><path d="M22 62q14-30 26-10t30-18" fill="none" stroke="#E5352B" stroke-width="7" stroke-linecap="round"/>'); },
    build:function(b){
      b.innerHTML = '<div class="d-wrap" id="dWrap"><canvas id="dCanvas" aria-label="Kertas gambar"></canvas></div><div class="d-tools"><div class="d-row" id="dCols"></div><div class="d-row" id="dTools"></div></div>';
      var cv = $("dCanvas"), wrap = $("dWrap"), dpr = Math.min(2, window.devicePixelRatio || 1);
      var ctx = cv.getContext("2d"), d = { color:INK[1], size:10, tool:"pen", last:null };
      function fit(){
        var r = wrap.getBoundingClientRect();
        cv.width = Math.max(50, Math.round(r.width * dpr)); cv.height = Math.max(50, Math.round(r.height * dpr));
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); ctx.lineCap = "round"; ctx.lineJoin = "round";
      }
      function pt(e){ var q = cv.getBoundingClientRect(); return { x:(e.clientX - q.left) / q.width * cv.width, y:(e.clientY - q.top) / q.height * cv.height }; }
      function line(a, c){
        ctx.strokeStyle = d.tool === "eraser" ? "#fff" : d.color; ctx.lineWidth = (d.tool === "eraser" ? 34 : d.size) * dpr;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
      }
      cv.addEventListener("pointerdown", function(e){
        e.preventDefault(); SM.initAudio();
        if (d.last) return; // jari kedua atau telapak tangan tidak ikut menggambar
        var p = pt(e);
        if (d.tool === "pen" || d.tool === "eraser"){ d.last = p; d.pid = e.pointerId; line(p, p); try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
        else { ctx.fillStyle = d.color; stampPath(ctx, d.tool, p.x, p.y, 26 * dpr); SM.bell(700, 0, 0.14); }
      });
      cv.addEventListener("pointermove", function(e){
        if (!d.last || e.pointerId !== d.pid) return;
        var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
        if (!list.length) list = [e];
        list.forEach(function(ev){ var p = pt(ev); line(d.last, p); d.last = p; });
      });
      ["pointerup","pointercancel","pointerleave","lostpointercapture"].forEach(function(n){ cv.addEventListener(n, function(e){ if (e.pointerId === d.pid) d.last = null; }); });
      function pick(box, btn){ Array.prototype.forEach.call(box.children, function(c){ if (c.hasAttribute("aria-pressed")) c.setAttribute("aria-pressed", c === btn ? "true" : "false"); }); }
      INK.forEach(function(c, i){
        var btn = document.createElement("button");
        btn.className = "d-col"; btn.id = "ink-" + i; btn.style.background = c; btn.setAttribute("aria-label", "Warna " + INK_NAME[i]); btn.setAttribute("aria-pressed", i === 1 ? "true" : "false");
        btn.addEventListener("click", function(){ d.color = c; if (d.tool === "eraser") setTool("pen", $("tool-pen")); pick($("dCols"), btn); });
        $("dCols").appendChild(btn);
      });
      function setTool(t, btn){ d.tool = t; pick($("dTools"), btn); }
      function tool(id, label, html, fn, toggle){
        var btn = document.createElement("button");
        btn.className = "d-tool"; btn.id = "tool-" + id; btn.innerHTML = html; btn.setAttribute("aria-label", label);
        if (toggle) btn.setAttribute("aria-pressed", id === "pen" ? "true" : "false");
        btn.addEventListener("click", function(){ fn(btn); });
        $("dTools").appendChild(btn);
      }
      tool("pen", "Kuas", W('<path d="M16 84l8-26 44-44 18 18-44 44z" fill="#221A52"/>'), function(btn){
        // ketuk lagi saat kuas sudah dipilih: ganti ukuran kuas
        if (d.tool === "pen"){ d.size = d.size === 10 ? 22 : d.size === 22 ? 5 : 10; btn.style.setProperty("--dot", d.size + "px"); }
        setTool("pen", btn);
      }, true);
      tool("eraser", "Penghapus", W('<rect x="18" y="34" width="64" height="34" rx="8" fill="#F28DBB"/><rect x="18" y="34" width="24" height="34" rx="8" fill="#fff" stroke="#F28DBB" stroke-width="3"/>'), function(btn){ setTool("eraser", btn); }, true);
      ["bintang","hati","tapak"].forEach(function(s, i){ tool(s, "Cap " + s, EMBS[i === 2 ? 3 : i][2].replace(/#FBD75B/g, "#221A52"), function(btn){ setTool(s, btn); }, true); });
      tool("clear", "Hapus semua", W('<path d="M24 30h52l-5 58H29zM18 30h64M40 30V18h20v12" fill="none" stroke="#221A52" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>'), function(){ ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); SM.soundTry(); });
      tool("hang", "Pajang di rumah Mars", W('<rect x="14" y="20" width="72" height="60" rx="6" fill="none" stroke="#221A52" stroke-width="8"/><path d="M50 20V8" stroke="#221A52" stroke-width="6"/><path d="M26 66l16-18 12 12 8-8 12 14z" fill="#2FA84F"/>'), function(){
        var t = document.createElement("canvas"), w = 360; t.width = w; t.height = Math.round(w * cv.height / cv.width);
        t.getContext("2d").drawImage(cv, 0, 0, t.width, t.height);
        hang(t.toDataURL("image/jpeg", 0.72));
      });
      fit();
    }
  });

  // ======================= 5. Mewarnai =======================
  // Tiap halaman berisi bidang-bidang (class r) yang bisa diisi warna. Garis tebalnya digambar di atas bidang.
  var PAGES = [
    { name:"Mars", svg:
      '<path class="r" d="M40 150Q100 204 160 150L176 198H24Z"/><path class="r" d="M40 72L52 20L90 52Z"/><path class="r" d="M160 72L148 20L110 52Z"/>' +
      '<ellipse class="r" cx="100" cy="100" rx="72" ry="62"/><path class="r" d="M32 86Q100 64 168 86V110Q100 130 32 110Z"/>' +
      '<circle class="r" cx="70" cy="98" r="13"/><circle class="r" cx="130" cy="98" r="13"/><path class="r" d="M90 124h20l-10 11z"/>' +
      '<path class="l" d="M100 136q-9 12-20 4M100 136q9 12 20 4"/>' },
    { name:"Roket", svg:
      '<circle class="r" cx="38" cy="42" r="18"/><path class="r" d="M76 112L42 164L80 152Z"/><path class="r" d="M124 112L158 164L120 152Z"/>' +
      '<path class="r" d="M100 12C142 50 142 122 124 152H76C58 122 58 50 100 12Z"/><circle class="r" cx="100" cy="76" r="19"/>' +
      '<path class="r" d="M82 152Q100 200 118 152Z"/><path class="r" d="M162 40l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z"/>' },
    { name:"Rumah", svg:
      '<rect class="r" x="0" y="176" width="200" height="24"/><circle class="r" cx="164" cy="36" r="22"/><rect class="r" x="42" y="100" width="116" height="78"/>' +
      '<path class="r" d="M26 102L100 38L174 102Z"/><rect class="r" x="87" y="130" width="28" height="48"/><rect class="r" x="52" y="114" width="24" height="24"/><rect class="r" x="124" y="114" width="24" height="24"/>' },
    { name:"Ikan", svg:
      '<path class="r" d="M148 100L192 62V138Z"/><path class="r" d="M66 62Q94 26 120 64Z"/><path class="r" d="M74 138Q94 170 114 138Z"/>' +
      '<ellipse class="r" cx="90" cy="100" rx="64" ry="44"/><path class="r" d="M96 58Q118 100 96 142Q76 100 96 58Z"/><circle class="r" cx="56" cy="90" r="10"/>' +
      '<circle class="r" cx="30" cy="38" r="10"/><circle class="r" cx="50" cy="18" r="7"/>' },
    { name:"Balon udara", svg:
      '<ellipse class="r" cx="30" cy="150" rx="24" ry="13"/><ellipse class="r" cx="172" cy="56" rx="22" ry="12"/>' +
      '<path class="r" d="M100 18C60 18 38 52 38 90C38 124 58 144 84 152C70 110 70 60 100 18Z"/><path class="r" d="M100 18C70 60 70 110 84 152H116C130 110 130 60 100 18Z"/>' +
      '<path class="r" d="M100 18C140 18 162 52 162 90C162 124 142 144 116 152C130 110 130 60 100 18Z"/><path class="l" d="M86 152v14M114 152v14"/><rect class="r" x="82" y="166" width="36" height="24" rx="4"/>' },
    { name:"Kue ulang tahun", svg:
      '<ellipse class="r" cx="100" cy="178" rx="84" ry="13"/><rect class="r" x="38" y="122" width="124" height="52" rx="8"/><rect class="r" x="58" y="84" width="84" height="40" rx="8"/>' +
      '<rect class="r" x="76" y="54" width="9" height="30"/><rect class="r" x="115" y="54" width="9" height="30"/><ellipse class="r" cx="80.5" cy="44" rx="6" ry="9"/><ellipse class="r" cx="119.5" cy="44" rx="6" ry="9"/>' +
      '<circle class="r" cx="100" cy="78" r="9"/>' }
  ];
  var PAINT = ["#E5352B","#FF8A1F","#FFC928","#2FA84F","#12B5A6","#2F6FE0","#8B4FD6","#F28DBB","#8A5A2B","#989DAE","#FFFFFF"];
  var PAINT_NAME = ["merah","oranye","kuning","hijau","toska","biru","ungu","merah muda","cokelat","abu-abu","putih"];
  addPlace("warnai", {
    title:"Mewarnai", sub:"6 gambar", cls:"paint", brand:"#D6336C", deep:"#A51E4F",
    icon:function(){ return W('<path d="M50 12a38 38 0 1 0 0 76c8 0 10-6 6-12-6-10 4-14 14-14 12 0 18-6 18-14 0-20-17-36-38-36z" fill="#fff"/><circle cx="34" cy="38" r="7" fill="#E5352B"/><circle cx="56" cy="30" r="7" fill="#FFC928"/><circle cx="30" cy="60" r="7" fill="#2F6FE0"/>'); },
    build:function(b){
      var store = readJSON("mars-warnai", {}); if (!store || typeof store !== "object") store = {};
      var c = { page:0, color:PAINT[1] };
      b.innerHTML = '<div class="c-wrap"><svg id="cPage" class="c-page" viewBox="0 0 200 200" role="img"></svg></div>' +
        '<div class="d-tools"><div class="d-row" id="cCols"></div><div class="k-btns"><button class="p-btn" id="cNext">Gambar lain</button><button class="p-btn" id="cWipe">Hapus warna</button><button class="p-btn go" id="cHang">Pajang</button></div></div>';
      var page = $("cPage");
      function fills(){ var f = store[c.page]; return (f && typeof f === "object") ? f : (store[c.page] = {}); }
      function draw(){
        page.innerHTML = PAGES[c.page].svg; page.setAttribute("aria-label", "Gambar " + PAGES[c.page].name);
        var f = fills();
        Array.prototype.forEach.call(page.querySelectorAll(".r"), function(el, i){
          el.setAttribute("data-r", i);
          if (typeof f[i] === "string" && PAINT.indexOf(f[i]) >= 0) el.style.fill = f[i];
        });
      }
      page.addEventListener("pointerdown", function(e){
        var el = e.target;
        if (!el.classList || !el.classList.contains("r")) return;
        e.preventDefault(); SM.initAudio();
        el.style.fill = c.color; fills()[el.getAttribute("data-r")] = c.color;
        SM.save("mars-warnai", JSON.stringify(store)); SM.popSound();
      });
      PAINT.forEach(function(col, i){
        var btn = document.createElement("button");
        btn.className = "d-col"; btn.id = "paint-" + i; btn.style.background = col; btn.setAttribute("aria-label", "Warna " + PAINT_NAME[i]); btn.setAttribute("aria-pressed", i === 1 ? "true" : "false");
        btn.addEventListener("click", function(){ c.color = col; Array.prototype.forEach.call($("cCols").children, function(x){ x.setAttribute("aria-pressed", x === btn ? "true" : "false"); }); });
        $("cCols").appendChild(btn);
      });
      $("cNext").addEventListener("click", function(){ c.page = (c.page + 1) % PAGES.length; SM.bell(620, 0, 0.14); draw(); SM.speak(PAGES[c.page].name, "ask"); });
      $("cWipe").addEventListener("click", function(){ store[c.page] = {}; SM.save("mars-warnai", JSON.stringify(store)); SM.soundTry(); draw(); });
      $("cHang").addEventListener("click", function(){
        // gaya garis disalin ke dalam SVG supaya gambarnya tetap benar saat dipajang sebagai gambar lepas
        var copy = page.cloneNode(true);
        copy.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copy.removeAttribute("id");
        Array.prototype.forEach.call(copy.querySelectorAll(".r"), function(el){ el.setAttribute("fill", el.style.fill || "#fff"); el.setAttribute("stroke", "#221A52"); el.setAttribute("stroke-width", "4"); el.setAttribute("stroke-linejoin", "round"); });
        Array.prototype.forEach.call(copy.querySelectorAll(".l"), function(el){ el.setAttribute("fill", "none"); el.setAttribute("stroke", "#221A52"); el.setAttribute("stroke-width", "4"); el.setAttribute("stroke-linecap", "round"); });
        hang("data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="#fff"/>' + copy.innerHTML + '</svg>'));
      });
      draw();
    }
  });

  // ======================= 6. Taman =======================
  var SEEDS = ["jeruk","apel","stroberi"];
  var FRUIT_AT = [[17, 44], [40, 16], [62, 46]];
  function plantSVG(p){
    var stage = p.stage, s = '<ellipse cx="50" cy="112" rx="42" ry="8" fill="#8A5A2B"/>';
    if (stage === 1) s += '<path d="M30 112q20-20 40 0z" fill="#6E451F"/><ellipse cx="50" cy="100" rx="5" ry="3.5" fill="#E2C592"/>';
    if (stage === 2) s += '<path d="M50 112V84" stroke="#2FA84F" stroke-width="5" stroke-linecap="round"/><path d="M50 96q-17-3-19-17 17 1 19 17zM50 90q17-3 19-17-17 1-19 17z" fill="#3DBE6A"/>';
    if (stage === 3) s += '<rect x="45" y="78" width="10" height="36" rx="4" fill="#8A5A2B"/><circle cx="50" cy="66" r="22" fill="#3DBE6A"/>';
    if (stage >= 4) s += '<rect x="43" y="66" width="14" height="48" rx="5" fill="#8A5A2B"/><circle cx="50" cy="42" r="30" fill="#2FA84F"/><circle cx="28" cy="58" r="20" fill="#2FA84F"/><circle cx="72" cy="58" r="20" fill="#2FA84F"/><circle cx="40" cy="32" r="8" fill="#3DBE6A" opacity=".6"/>';
    if (stage === 5) FRUIT_AT.forEach(function(at, k){
      if (!(p.picked & (1 << k))) s += '<svg class="g-fruit" data-k="' + k + '" x="' + at[0] + '" y="' + at[1] + '" width="22" height="22" viewBox="0 0 100 100"><rect width="100" height="100" fill="transparent"/>' + SM.FRUITS[p.seed].svg + '</svg>';
    });
    if (stage >= 1 && stage <= 4) s += '<rect x="20" y="123" width="60" height="5" rx="2.5" fill="#fff" opacity=".8"/><rect x="20" y="123" width="' + (60 * Math.min(1, p.water)).toFixed(1) + '" height="5" rx="2.5" fill="#2F6FE0"/>';
    return '<svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + s + '</svg>';
  }
  var GROW_SAY = ["", "", "Tunasnya muncul!", "Makin besar!", "Jadi pohon!", "Buahnya matang! Petik, yuk."];
  addPlace("taman", {
    title:"Taman Mars", sub:"Tanam dan petik", cls:"garden", brand:"#2B8A3E", deep:"#1D6A2D",
    icon:function(){ return W('<rect x="44" y="50" width="12" height="40" rx="5" fill="#fff"/><circle cx="50" cy="36" r="26" fill="#fff"/><circle cx="40" cy="30" r="6" fill="#FF8A1F"/><circle cx="60" cy="42" r="6" fill="#FF8A1F"/>'); },
    build:function(b){
      var plots = readJSON("mars-taman", null), basket = readJSON("mars-kebun", {});
      if (!Array.isArray(plots)) plots = [];
      // tiap petak dibangun ulang dari isi yang sah saja; isi penyimpanan yang rusak menjadi petak kosong
      plots = [0, 1, 2].map(function(i){
        var s = plots[i], ok = s && typeof s === "object" && SEEDS.indexOf(s.seed) >= 0;
        return { seed:ok ? s.seed : "", stage:ok ? Math.max(1, Math.min(5, s.stage | 0)) : 0, picked:ok ? Math.max(0, Math.min(6, s.picked | 0)) : 0, water:0 };
      });
      if (!basket || typeof basket !== "object" || Array.isArray(basket)) basket = {};
      SEEDS.forEach(function(s){ var n = basket[s]; basket[s] = (typeof n === "number" && n > 0 && n < 1e6) ? Math.floor(n) : 0; });
      var g = { seed:"jeruk", over:-1, lastSay:0 };
      b.innerHTML = '<div class="g-sky"><div class="g-sun"></div><p class="p-bubble" id="gBubble" aria-live="polite"></p></div><div class="g-plots" id="gPlots"></div>' +
        '<div class="g-bar"><div class="g-seeds" id="gSeeds"></div><button class="g-can" id="gCan" aria-label="Penyiram. Seret ke tanaman.">' +
        W('<path d="M22 44h44v40a6 6 0 0 1-6 6H28a6 6 0 0 1-6-6z" fill="#4DA8F0"/><path d="M66 52l22-16 4 6-20 20z" fill="#4DA8F0"/><path d="M28 44c0-16 32-16 32 0" fill="none" stroke="#2F6FE0" stroke-width="6"/>') +
        '</button><div class="g-basket" id="gBasket" aria-label="Keranjang panen"></div></div>';
      var bubble = $("gBubble");
      function say(t, speak){ bubble.textContent = t; if (speak) SM.speak(t, "cheer"); }
      function saveAll(){ SM.save("mars-taman", JSON.stringify(plots.map(function(p){ return { seed:p.seed, stage:p.stage, picked:p.picked }; }))); SM.save("mars-kebun", JSON.stringify(basket)); }
      function drawBasket(){
        $("gBasket").innerHTML = SEEDS.map(function(s){ return '<span>' + SM.fruitSVG(s, false) + '<b id="count-' + s + '">' + (basket[s] | 0) + '</b></span>'; }).join("");
      }
      function drawPlot(i){
        var p = plots[i], el = $("plot-" + i);
        el.innerHTML = plantSVG(p);
        el.setAttribute("aria-label", p.stage === 0 ? "Tanah kosong. Ketuk untuk menanam." : "Tanaman " + p.seed);
      }
      function water(i, amount){
        var p = plots[i], now = Date.now();
        if (p.stage === 0 || p.stage === 5){
          if (now - g.lastSay > 2500){ g.lastSay = now; say(p.stage === 0 ? "Tanam biji dulu. Ketuk tanahnya." : "Buahnya sudah matang. Petik, yuk!", true); }
          return;
        }
        p.water += amount; SM.noise(0.05, 1500, 0.1);
        if (p.water >= 1){
          p.water = 0; p.stage++; p.picked = 0; SM.bell(520 + p.stage * 80, 0, 0.2); saveAll();
          say(GROW_SAY[p.stage], true); drawPlot(i); hop($("plot-" + i));
        } else drawPlot(i);
      }
      plots.forEach(function(p, i){
        var el = document.createElement("button");
        el.className = "g-plot"; el.id = "plot-" + i;
        el.addEventListener("pointerdown", function(e){
          e.preventDefault(); SM.initAudio();
          var f = e.target.closest ? e.target.closest(".g-fruit") : null;
          if (f && p.stage === 5){
            p.picked |= 1 << (parseInt(f.getAttribute("data-k"), 10) || 0);
            basket[p.seed] = Math.min(999, (basket[p.seed] | 0) + 1); SM.popSound();
            if (p.picked === 7){ p.stage = 4; p.picked = 0; say("Panen selesai. Siram lagi supaya berbuah!", true); }
            else say(SM.cap(p.seed) + " dipetik!");
            saveAll(); drawPlot(i); drawBasket(); hop($("gBasket"));
          } else if (p.stage === 0){
            p.seed = g.seed; p.stage = 1; p.picked = 0; p.water = 0; SM.bell(440, 0, 0.16); saveAll(); drawPlot(i);
            say("Biji " + g.seed + " ditanam. Sekarang siram!", true);
          } else water(i, 0.34);
        });
        $("gPlots").appendChild(el); drawPlot(i);
      });
      SEEDS.forEach(function(s){
        var btn = document.createElement("button");
        btn.className = "g-seed"; btn.id = "seed-" + s; btn.innerHTML = SM.fruitSVG(s, false); btn.setAttribute("aria-label", "Biji " + s); btn.setAttribute("aria-pressed", s === g.seed ? "true" : "false");
        btn.addEventListener("click", function(){ g.seed = s; Array.prototype.forEach.call($("gSeeds").children, function(x){ x.setAttribute("aria-pressed", x === btn ? "true" : "false"); }); SM.bell(600, 0, 0.12); say("Biji " + s + " dipilih."); });
        $("gSeeds").appendChild(btn);
      });
      var can = $("gCan"), pour = null;
      can.addEventListener("pointerdown", function(e){
        SM.initAudio(); can.classList.add("lifted");
        pour = every(function(){ if (g.over >= 0) water(g.over, 0.12); }, 110);
        dragGhost(e, can.innerHTML, { size:96,
          onMove:function(x, y){ g.over = -1; plots.forEach(function(p, i){ if (inside($("plot-" + i), x, y + 40, 6)) g.over = i; }); },
          onDrop:function(){ g.over = -1; clearInterval(pour); can.classList.remove("lifted"); }
        });
      });
      drawBasket(); say("Ketuk tanah untuk menanam, lalu seret penyiram.", true);
    }
  });

  // ======================= 7. Album stiker =======================
  function stickerSet(){
    var s = [], C = SM.COLORS;
    function add(id, html){ s.push({ id:id, html:html }); }
    add("jeruk", SM.fruitSVG("jeruk", false)); add("oyen", SM.catHead(SM.CATS[0])); add("bintang", SM.shapeSVG("bintang", C.kuning, true));
    add("balon merah", SM.balloonSVG(C.merah)); add("bebek", SM.wrap(SM.duck(C.kuning))); add("super mars", heroSVG());
    add("apel", SM.fruitSVG("apel", false)); add("hati", SM.shapeSVG("hati", C.merah, true)); add("ikan", SM.FISH);
    add("mochi", SM.catHead(SM.CATS[1])); add("bola", SM.ballSVG(C.oranye)); add("kupu-kupu", SM.wrap(SM.butterfly(C.ungu)));
    add("pisang", SM.fruitSVG("pisang", false)); add("lingkaran", SM.shapeSVG("lingkaran", C.hijau, true)); add("nori", SM.catHead(SM.CATS[2]));
    add("stroberi", SM.fruitSVG("stroberi", false)); add("balon biru", SM.balloonSVG(C.biru)); add("kiko", SM.catHead(SM.CATS[3]));
    add("anggur", SM.fruitSVG("anggur", false)); add("segitiga", SM.shapeSVG("segitiga", C.oranye, true)); add("bulan", SM.catHead(SM.CATS[4]));
    add("semangka", SM.fruitSVG("semangka", false)); add("awan", SM.STORM); add("lada", SM.catHead(SM.CATS[5]));
    add("persegi", SM.shapeSVG("persegi", C.biru, true)); add("madu", SM.catHead(SM.CATS[6])); add("nyamuk", SM.wrap(SM.BUG)); add("moka", SM.catHead(SM.CATS[7]));
    return s;
  }
  var SCENES = ["Taman", "Laut", "Angkasa"];
  addPlace("stiker", {
    title:"Album Stiker", sub:"Tempel bebas", cls:"album", brand:"#1971C2", deep:"#124F8A",
    icon:function(){ return W('<rect x="16" y="12" width="68" height="76" rx="8" fill="#fff"/><path d="M50 26l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2z" fill="#FBD75B"/>'); },
    build:function(b){
      var set = stickerSet(), open = SM.stickerCount(), pages = readJSON("mars-album", null), a = { page:0 };
      if (!Array.isArray(pages) || pages.length !== 3) pages = [[], [], []];
      pages = pages.map(function(p){
        return (Array.isArray(p) ? p : []).filter(function(it){ return it && typeof it.s === "number" && it.s >= 0 && it.s < set.length && isFinite(it.x) && isFinite(it.y); }).slice(-40);
      });
      b.innerHTML = '<div class="a-page s0" id="aPage" aria-label="Halaman album"></div>' +
        '<div class="k-btns"><button class="p-btn" id="aNext">Halaman</button><button class="p-btn" id="aWipe">Kosongkan</button><span class="a-bin" id="aBin" aria-label="Tempat buang stiker">' +
        W('<path d="M24 30h52l-5 58H29zM18 30h64M40 30V18h20v12" fill="none" stroke="#221A52" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>') + '</span></div>' +
        '<div class="a-tray" id="aTray"></div>';
      var page = $("aPage");
      function saveAll(){ SM.save("mars-album", JSON.stringify(pages)); }
      function draw(){
        page.className = "a-page s" + a.page; page.innerHTML = "";
        pages[a.page].forEach(function(it){
          var el = document.createElement("div");
          el.className = "a-item"; el.innerHTML = set[it.s].html; el.style.left = it.x + "%"; el.style.top = it.y + "%";
          el.addEventListener("pointerdown", function(e){
            el.classList.add("lifted");
            dragGhost(e, set[it.s].html, { size:84, onDrop:function(x, y, cancelled){
              if (cancelled){ draw(); return; } // seretan dibatalkan: stiker tetap di tempatnya
              var r = page.getBoundingClientRect();
              if (inside($("aBin"), x, y, 16) || !inside(page, x, y)){ pages[a.page].splice(pages[a.page].indexOf(it), 1); SM.soundTry(); }
              else { it.x = Math.round((x - r.left) / r.width * 100); it.y = Math.round((y - r.top) / r.height * 100); SM.tone(520, 0, 0.08, "sine", 0.2); }
              saveAll(); draw();
            } });
          });
          page.appendChild(el);
        });
      }
      set.forEach(function(s, i){
        var btn = document.createElement("button");
        if (i >= open){ btn.className = "a-stk locked"; btn.textContent = "?"; btn.setAttribute("aria-label", "Stiker terkunci. Selesaikan game untuk membukanya."); btn.disabled = true; }
        else {
          btn.className = "a-stk"; btn.id = "stk-" + i; btn.innerHTML = s.html; btn.setAttribute("aria-label", "Stiker " + s.id);
          btn.addEventListener("pointerdown", function(e){
            SM.initAudio();
            dragGhost(e, s.html, { size:84, onDrop:function(x, y){
              if (!inside(page, x, y)) return;
              var r = page.getBoundingClientRect();
              pages[a.page].push({ s:i, x:Math.round((x - r.left) / r.width * 100), y:Math.round((y - r.top) / r.height * 100) });
              if (pages[a.page].length > 40) pages[a.page].shift();
              SM.popSound(); saveAll(); draw();
            } });
          });
        }
        $("aTray").appendChild(btn);
      });
      $("aNext").addEventListener("click", function(){ a.page = (a.page + 1) % 3; SM.bell(620, 0, 0.14); draw(); SM.speak("Halaman " + SCENES[a.page], "ask"); });
      $("aWipe").addEventListener("click", function(){ pages[a.page] = []; saveAll(); SM.soundTry(); draw(); });
      draw();
    }
  });

  SM.refresh();
})();
