/* Rumah Mars: layar utama Super Mars.
   Mars hidup di sini. Anak mengelus, memberi makan, memandikan, menidurkan, dan mengajaknya bicara.
   Tidak ada benar atau salah di layar ini. Semua gerak anak langsung dibalas Mars. */
(function(){
  "use strict";
  var SM = window.SM; if (!SM) return;
  var $ = function(id){ return document.getElementById(id); };
  var stage = $("hStage"), marsBox = $("hMars"), bubble = $("hBubble"), tray = $("hTray");

  // ---------- Gambar Mars ----------
  marsBox.innerHTML =
    '<svg viewBox="0 0 130 150" aria-hidden="true">' +
    '<path class="cz-cape" d="M36 92L4 148h122L94 92z"/>' +
    '<path class="tail" d="M100 134q28-4 22-32" fill="none" stroke="#7B8092" stroke-width="12" stroke-linecap="round"/>' +
    '<g class="breath"><ellipse cx="65" cy="120" rx="40" ry="30" fill="#8B90A2"/><ellipse cx="65" cy="126" rx="22" ry="18" fill="#fff" opacity=".22"/>' +
    '</g>' +
    '<ellipse cx="48" cy="145" rx="12" ry="6" fill="#A6ABBA"/><ellipse cx="82" cy="145" rx="12" ry="6" fill="#A6ABBA"/>' +
    '<path d="M27 44l8-32 22 18zM103 44l-8-32-22 18z" fill="#8B90A2"/><path d="M35 34l3-13 9 8zM95 34l-3-13-9 8z" fill="#F4A9BE"/>' +
    '<ellipse cx="65" cy="62" rx="45" ry="38" fill="#989DAE"/>' +
    '<g class="dirt" fill="#7A5230"><ellipse cx="30" cy="80" rx="8" ry="5"/><ellipse cx="90" cy="34" rx="7" ry="5"/><ellipse cx="50" cy="120" rx="10" ry="6"/><ellipse cx="84" cy="128" rx="7" ry="5"/></g>' +
    '<path class="cz-mask" d="M21 50q44-13 88 0v15q-44 12-88 0z"/>' +
    '<g class="eyes"><circle cx="46" cy="58" r="9.5" fill="#F4A62A"/><circle cx="84" cy="58" r="9.5" fill="#F4A62A"/>' +
    '<g class="pupils"><circle cx="46" cy="58" r="5" fill="#221A52"/><circle cx="84" cy="58" r="5" fill="#221A52"/><circle cx="44" cy="56" r="1.8" fill="#fff"/><circle cx="82" cy="56" r="1.8" fill="#fff"/></g></g>' +
    '<g class="lids"><path d="M37 59q9 7 18 0M75 59q9 7 18 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>' +
    '<circle cx="30" cy="74" r="6" fill="#F58FA8" opacity=".55"/><circle cx="100" cy="74" r="6" fill="#F58FA8" opacity=".55"/>' +
    '<path d="M60.5 69h9l-4.5 5z" fill="#F08FA6"/>' +
    '<path class="m-smile" d="M65 74q-5 7-11 2M65 74q5 7 11 2" fill="none" stroke="#221A52" stroke-width="2.6" stroke-linecap="round"/>' +
    '<g class="m-open"><ellipse cx="65" cy="80" rx="9" ry="8" fill="#5A1F2E"/><ellipse cx="65" cy="84.5" rx="5" ry="3" fill="#F58FA8"/></g>' +
    '<path d="M30 70H15M31 76l-14 4M100 70h15M99 76l14 4" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>' + SM.COSTUME_PARTS + '</svg>';
  var pupils = marsBox.querySelector(".pupils");

  // ---------- Makanan: tiap makanan punya reaksi sendiri ----------
  function W(inner){ return '<svg viewBox="0 0 100 100" aria-hidden="true">' + inner + '</svg>'; }
  var FOODS = [
    { id:"ikan",    en:"fish",     react:"yum",  svg:W('<path d="M12 50c14-22 44-26 62-8l16-14v44L74 58c-18 18-48 14-62-8z" fill="#4DA8F0"/><circle cx="30" cy="46" r="5" fill="#221A52"/><path d="M48 38q8 12 0 24" fill="none" stroke="#2F6FE0" stroke-width="4" stroke-linecap="round"/>') },
    { id:"jeruk",   en:"orange",   react:"yum",  svg:W('<circle cx="50" cy="56" r="39" fill="#FF8A1F"/><ellipse cx="35" cy="42" rx="9" ry="6" fill="#fff" opacity=".4" transform="rotate(-35 35 42)"/><path d="M52 17q13-15 27-7-10 15-27 7z" fill="#2FA84F"/>') },
    { id:"susu",    en:"milk",     react:"yum",  svg:W('<path d="M28 16h44l-6 70H34z" fill="#E4F3FF" stroke="#8FB8DC" stroke-width="4" stroke-linejoin="round"/><path d="M31 40h38l-4 44H35z" fill="#fff"/>') },
    { id:"brokoli", en:"broccoli", react:"hmm",  svg:W('<path d="M44 52h12l4 40H40z" fill="#8FCB6B"/><circle cx="50" cy="34" r="20" fill="#2FA84F"/><circle cx="30" cy="44" r="15" fill="#2FA84F"/><circle cx="70" cy="44" r="15" fill="#2FA84F"/>') },
    { id:"cabai",   en:"chili",    react:"hot",  svg:W('<path d="M30 30c30 0 46 22 44 56-22-4-44-22-44-56z" fill="#E5352B"/><path d="M30 30q-6-12 4-18" fill="none" stroke="#2FA84F" stroke-width="6" stroke-linecap="round"/>') },
    { id:"es krim", en:"ice cream",react:"cold", svg:W('<path d="M34 50h32L50 94z" fill="#E2B36B"/><circle cx="50" cy="38" r="24" fill="#F28DBB"/><circle cx="42" cy="30" r="5" fill="#fff" opacity=".6"/>') }
  ];

  // ---------- Kebutuhan Mars ----------
  var NEEDS = ["food","clean","energy"];
  var need = { food:70, clean:70, energy:70, t:Date.now() };
  try {
    var saved = JSON.parse(SM.load("mars-rumah") || "null");
    if (saved && typeof saved.food === "number") need = saved;
  } catch (e) {}
  // Selama ditinggal, kebutuhan turun pelan-pelan. Tidak pernah sampai nol supaya Mars tidak terlihat menderita.
  (function decay(){
    var mins = Math.max(0, (Date.now() - (need.t || Date.now())) / 60000);
    need.food = Math.max(15, need.food - mins * 0.5);
    need.clean = Math.max(15, need.clean - mins * 0.3);
    need.energy = Math.max(15, need.energy - mins * 0.4);
  })();
  function saveNeed(){ need.t = Date.now(); SM.save("mars-rumah", JSON.stringify(need)); }
  function drawNeeds(){
    NEEDS.forEach(function(k){
      var el = $("need-" + k), v = Math.round(Math.max(0, Math.min(100, need[k])));
      el.style.setProperty("--v", v);
      el.classList.toggle("low", v < 35);
      el.setAttribute("aria-valuenow", v);
    });
    marsBox.classList.toggle("dirty", need.clean < 45 && mode !== "bath");
  }
  function add(k, n){ need[k] = Math.max(0, Math.min(100, need[k] + n)); drawNeeds(); saveNeed(); }

  // ---------- Bicara dan bunyi ----------
  var bubbleT = null;
  function say(text, speakIt, mood){
    bubble.textContent = text;
    clearTimeout(bubbleT);
    bubbleT = setTimeout(function(){ bubble.textContent = ""; }, 2600);
    if (speakIt) SM.speak(text, mood || "cheer");
  }
  function purr(){ SM.tone(95, 0, 0.5, "triangle", 0.18); SM.tone(190, 0, 0.5, "sine", 0.06); }
  function giggle(){ [660, 784, 880, 988].forEach(function(f, i){ SM.tone(f, i * 0.07, 0.09, "sine", 0.2); }); }
  function chomp(){ SM.noise(0.07, 900, 0.4); setTimeout(function(){ SM.noise(0.07, 700, 0.35); }, 170); }
  function react(cls, ms){ marsBox.classList.remove("hop","shake","sway"); void marsBox.offsetWidth; marsBox.classList.add(cls); setTimeout(function(){ marsBox.classList.remove(cls); }, ms || 600); }
  function floater(html, cls){
    var d = document.createElement("div");
    d.className = "h-float " + (cls || ""); d.innerHTML = html;
    d.style.left = (30 + Math.random() * 40) + "%";
    stage.appendChild(d);
    setTimeout(function(){ d.remove(); }, 1200);
  }
  var HEART = W('<path d="M50 90C20 68 6 52 6 34 6 19 17 9 30 9c8 0 15 4 20 11 5-7 12-11 20-11 13 0 24 10 24 25 0 18-14 34-44 56z" fill="#E5352B"/>');

  // ---------- Mata mengikuti jari, berkedip ----------
  function look(x, y){
    var r = marsBox.getBoundingClientRect(), cx = r.left + r.width * 0.5, cy = r.top + r.height * 0.39;
    var dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120) * 3.4;
    pupils.setAttribute("transform", "translate(" + (dx / d * k).toFixed(2) + " " + (dy / d * k).toFixed(2) + ")");
  }
  stage.addEventListener("pointermove", function(e){ look(e.clientX, e.clientY); });
  stage.addEventListener("pointerdown", function(e){ look(e.clientX, e.clientY); });
  setInterval(function(){
    if (mode === "sleep") return;
    marsBox.classList.add("blink"); setTimeout(function(){ marsBox.classList.remove("blink"); }, 150);
  }, 3800);

  // ---------- Mode ----------
  var mode = "idle", petDist = 0, lastPt = null, pokes = 0, pokeT = null;
  function setMode(m){
    mode = m;
    stage.className = "h-stage " + m;
    marsBox.classList.remove("sleep","eat","foamy");
    tray.innerHTML = ""; tray.hidden = true;
    Array.prototype.forEach.call(stage.querySelectorAll(".h-bub,.h-drop"), function(x){ x.remove(); });
    ["feed","bath","sleep"].forEach(function(k){ $("act-" + k).setAttribute("aria-pressed", k === m ? "true" : "false"); });
    clearInterval(sleepT);
    drawNeeds();
  }

  // Elus dan colek
  function touchMars(e){
    SM.initAudio();
    if (mode === "sleep"){ wake(); return; }
    if (mode === "bath") return;
    var r = marsBox.getBoundingClientRect(), ry = (e.clientY - r.top) / r.height;
    pokes++; clearTimeout(pokeT); pokeT = setTimeout(function(){ pokes = 0; }, 900);
    if (pokes >= 5){ pokes = 0; react("shake", 900); giggle(); say("Pusing, pusing!", true); return; }
    if (ry < 0.55){ react("sway"); purr(); floater(HEART); say(["Purr...", "Enak dielus.", "Lagi, lagi!"][Math.floor(Math.random() * 3)]); }
    else { react("hop"); giggle(); say(["Hihihi, geli!", "Geli!"][Math.floor(Math.random() * 2)]); }
  }
  marsBox.addEventListener("pointerdown", function(e){
    e.preventDefault(); lastPt = { x:e.clientX, y:e.clientY }; petDist = 0;
    try { marsBox.setPointerCapture(e.pointerId); } catch (x) {}
    if (mode !== "bath") touchMars(e); else rub(e);
  });
  marsBox.addEventListener("pointermove", function(e){
    if (!lastPt) return;
    var d = Math.hypot(e.clientX - lastPt.x, e.clientY - lastPt.y);
    petDist += d; lastPt = { x:e.clientX, y:e.clientY };
    if (petDist < 26) return;
    petDist = 0;
    if (mode === "bath") rub(e);
    else if (mode === "idle" || mode === "feed"){ floater(HEART); purr(); }
  });
  ["pointerup","pointercancel"].forEach(function(n){ marsBox.addEventListener(n, function(){ lastPt = null; }); });

  // ---------- Makan: seret makanan ke mulut Mars ----------
  function mouthPoint(){ var r = marsBox.getBoundingClientRect(); return { x:r.left + r.width * 0.5, y:r.top + r.height * 0.53 }; }
  function basket(){
    try { var b = JSON.parse(SM.load("mars-kebun") || "{}"); return (b && typeof b === "object" && !Array.isArray(b)) ? b : {}; } catch (e) { return {}; }
  }
  function fresh(id){ var n = basket()[id]; return (typeof n === "number" && n > 0) ? Math.min(99, Math.floor(n)) : 0; }
  var GARDEN = ["apel", "stroberi"];
  function startFeed(){
    setMode("feed"); tray.hidden = false;
    var list = FOODS.slice();
    GARDEN.forEach(function(id){ if (fresh(id)) list.push({ id:id, react:"yum", garden:true, svg:SM.fruitSVG(id, false) }); });
    tray.classList.toggle("many", list.length > 6);
    list.forEach(function(f){
      var b = document.createElement("button"), n = fresh(f.id);
      b.className = "h-food"; b.id = "food-" + f.id.replace(" ", "-"); b.innerHTML = f.svg + (n ? '<b class="h-count">' + n + '</b>' : "");
      b.setAttribute("aria-label", "Beri " + f.id + (n ? ", " + n + " dari taman" : ""));
      b.addEventListener("pointerdown", function(e){ dragFood(e, f, b); });
      tray.appendChild(b);
    });
    say("Seret makanan ke mulutku!", true);
  }
  function dragFood(e, f, b){
    e.preventDefault(); SM.initAudio();
    var g = document.createElement("div");
    g.className = "h-drag"; g.innerHTML = f.svg; document.body.appendChild(g);
    function at(ev){ g.style.left = ev.clientX + "px"; g.style.top = ev.clientY + "px"; var m = mouthPoint(); var near = Math.hypot(ev.clientX - m.x, ev.clientY - m.y) < 78; marsBox.classList.toggle("eat", near); look(ev.clientX, ev.clientY); return near; }
    at(e); b.classList.add("lifted");
    try { b.setPointerCapture(e.pointerId); } catch (x) {}
    var pid = e.pointerId, over = false;
    function move(ev){ if (ev.pointerId === pid) at(ev); }
    function up(ev){
      if (over || ev.pointerId !== pid) return;
      over = true;
      b.removeEventListener("pointermove", move);
      ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ b.removeEventListener(n, up); });
      // hanya lepasan jari sungguhan di dekat mulut yang dihitung makan
      var near = ev.type === "pointerup" && mode === "feed" && at(ev); g.remove(); b.classList.remove("lifted");
      if (near) eat(f); else marsBox.classList.remove("eat");
    }
    b.addEventListener("pointermove", move);
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(n){ b.addEventListener(n, up); });
  }
  function eat(f){
    chomp(); react("hop");
    setTimeout(function(){ marsBox.classList.remove("eat"); }, 420);
    // buah hasil panen sendiri lebih mengenyangkan, dan jumlahnya berkurang satu
    var picked = fresh(f.id), btn = $("food-" + f.id.replace(" ", "-"));
    if (picked){
      var bk = basket(); bk[f.id] = picked - 1; SM.save("mars-kebun", JSON.stringify(bk));
      var badge = btn && btn.querySelector(".h-count");
      if (badge){ if (picked - 1 > 0) badge.textContent = picked - 1; else badge.remove(); }
      if (f.garden && picked - 1 <= 0 && btn) btn.remove();
    }
    add("food", picked ? 30 : 22);
    var name = f.id.charAt(0).toUpperCase() + f.id.slice(1) + (picked ? " dari taman" : "");
    if (f.react === "hot"){ stage.classList.add("hot"); setTimeout(function(){ stage.classList.remove("hot"); }, 1500); react("shake", 900); say(name + "! Hah, pedas!", true); }
    else if (f.react === "cold"){ react("shake", 700); say(name + "! Brr, dingin!", true); }
    else if (f.react === "hmm"){ say(name + ". Hmm, sehat!", true); }
    else { floater(HEART); say(name + "! Nyam, nyam.", true); }
    if (need.food >= 98) setTimeout(function(){ say("Aku kenyang. Terima kasih!", true); }, 1800);
  }

  // ---------- Mandi: gosok sampai berbusa, lalu bilas ----------
  var foam = 0, rinsing = false;
  function startBath(){
    setMode("bath"); foam = 0; rinsing = false; marsBox.classList.remove("dirty"); marsBox.classList.add("foamy");
    say("Gosok badanku sampai berbusa!", true);
  }
  function rub(e){
    var r = marsBox.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
    if (px < 0 || px > 100 || py < 0 || py > 100) return;
    if (!rinsing){
      var b = document.createElement("i");
      b.className = "h-bub"; b.style.left = px + "%"; b.style.top = py + "%";
      var s = 16 + Math.random() * 18; b.style.width = b.style.height = s + "px";
      marsBox.appendChild(b); foam++;
      SM.tone(700 + Math.random() * 300, 0, 0.05, "sine", 0.06);
      if (foam >= 22){ rinsing = true; stage.classList.add("rinse"); say("Banyak busa! Sekarang bilas.", true); }
    } else {
      var bubs = marsBox.querySelectorAll(".h-bub"), best = null, bd = 1e9;
      Array.prototype.forEach.call(bubs, function(x){ var d = Math.hypot(parseFloat(x.style.left) - px, parseFloat(x.style.top) - py); if (d < bd){ bd = d; best = x; } });
      if (best) best.remove();
      var d = document.createElement("i"); d.className = "h-drop"; d.style.left = px + "%"; d.style.top = py + "%"; marsBox.appendChild(d);
      setTimeout(function(){ d.remove(); }, 500);
      SM.noise(0.06, 1400, 0.12);
      if (bubs.length <= 1){
        need.clean = 100; add("clean", 0);
        setMode("idle"); SM.confetti(20); react("hop"); giggle();
        say("Wangi dan bersih!", true);
      }
    }
  }

  // ---------- Tidur ----------
  var sleepT = null;
  function startSleep(){
    setMode("sleep"); marsBox.classList.add("sleep");
    [659, 587, 523, 392, 523, 440, 392].forEach(function(f, i){ SM.bell(f, i * 0.45, 0.1); });
    say("Selamat tidur, Mars.", true, "soft");
    sleepT = setInterval(function(){
      add("energy", 4);
      if (need.energy >= 100) wake();
    }, 600);
  }
  function wake(){
    if (mode !== "sleep") return;
    setMode("idle"); react("hop");
    say(need.energy >= 95 ? "Selamat pagi! Aku segar lagi." : "Hoaaam. Aku bangun.", true);
  }

  // ---------- Bicara: Mars menirukan suara anak ----------
  var rec = null, chunks = [], stream = null, holding = false, recT = null, mouthT = null;
  var LINES = ["Halo! Aku Super Mars!", "Ayo kita main!", "Aku suka jeruk.", "Meong!", "Kamu hebat!"];
  function stopStream(){ if (stream){ stream.getTracks().forEach(function(t){ t.stop(); }); stream = null; } }
  function talkFallback(){ var l = LINES[Math.floor(Math.random() * LINES.length)]; react("hop"); say(l, true); }
  function talkStart(e){
    e.preventDefault(); SM.initAudio();
    if (mode === "sleep") wake();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder){ talkFallback(); return; }
    holding = true; $("act-talk").classList.add("rec");
    navigator.mediaDevices.getUserMedia({ audio:true }).then(function(s){
      stream = s;
      // Izin mikrofon baru diberikan sementara tombol sudah dilepas: minta anak menekan lagi.
      if (!holding){ stopStream(); say("Tekan dan tahan, lalu bicara."); return; }
      try { rec = new MediaRecorder(s); } catch (x) { stopStream(); talkFallback(); return; }
      chunks = [];
      rec.ondataavailable = function(ev){ if (ev.data && ev.data.size) chunks.push(ev.data); };
      rec.onstop = playBack;
      rec.start(); marsBox.classList.add("listen"); say("Aku dengar...");
      recT = setTimeout(talkStop, 6000);
    }).catch(function(){ holding = false; $("act-talk").classList.remove("rec"); talkFallback(); });
  }
  function talkStop(){
    if (!holding) return;
    holding = false; clearTimeout(recT); $("act-talk").classList.remove("rec"); marsBox.classList.remove("listen");
    if (rec && rec.state === "recording") rec.stop(); else stopStream();
  }
  function playBack(){
    stopStream();
    if (!chunks.length){ talkFallback(); return; }
    var url = URL.createObjectURL(new Blob(chunks, { type:rec.mimeType || "audio/webm" })), a = new Audio(url);
    // Dipercepat tanpa menjaga nada, jadi suaranya lebih tinggi dan lucu seperti suara kucing kecil.
    a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; a.playbackRate = 1.45;
    function done(){ clearInterval(mouthT); marsBox.classList.remove("eat"); URL.revokeObjectURL(url); }
    a.onended = done; a.onerror = done;
    mouthT = setInterval(function(){ marsBox.classList.toggle("eat"); }, 130);
    a.play().catch(done);
  }
  var talkBtn = $("act-talk");
  talkBtn.addEventListener("pointerdown", talkStart);
  ["pointerup","pointerleave","pointercancel"].forEach(function(n){ talkBtn.addEventListener(n, talkStop); });

  // ---------- Tombol ----------
  $("act-feed").addEventListener("click", function(){ SM.initAudio(); if (mode === "feed") setMode("idle"); else startFeed(); });
  $("act-bath").addEventListener("click", function(){ SM.initAudio(); if (mode === "bath") setMode("idle"); else startBath(); });
  $("act-sleep").addEventListener("click", function(){ SM.initAudio(); if (mode === "sleep") wake(); else startSleep(); });
  NEEDS.forEach(function(k){
    $("need-" + k).addEventListener("click", function(){ $("act-" + ({ food:"feed", clean:"bath", energy:"sleep" })[k]).click(); });
  });
  $("hPlay").addEventListener("click", function(){ SM.initAudio(); setMode("idle"); SM.goMenu(); });
  $("hParent").addEventListener("click", function(){ $("parentBtn").click(); });
  $("toHome").addEventListener("click", function(){ goHome(); });

  function greet(){
    var low = NEEDS.slice().sort(function(a, b){ return need[a] - need[b]; })[0];
    var name = SM.getName();
    if (need[low] < 35) say(({ food:"Aku lapar. Beri aku makan, ya.", clean:"Badanku kotor. Mandikan aku, ya.", energy:"Aku mengantuk. Hoaaam." })[low], true, "soft");
    else say(name ? "Halo, " + name + "! Ayo main." : "Halo! Ayo main.", true);
  }
  function goHome(){ setMode("idle"); SM.show("home"); greet(); }

  // ---------- Gambar buatan anak dipajang di dinding ----------
  var artBox = document.createElement("div");
  artBox.className = "h-art"; artBox.id = "hArt"; artBox.hidden = true; artBox.innerHTML = '<img alt="Gambar buatanmu">';
  stage.insertBefore(artBox, stage.firstChild);
  function refreshArt(){
    var d = SM.load("mars-gambar");
    // hanya gambar yang dibuat di Papan Gambar atau Mewarnai; isi lain di penyimpanan diabaikan
    if (typeof d === "string" && /^data:image\/(jpeg|svg\+xml)[;,]/.test(d) && d.length < 400000){ artBox.firstChild.src = d; artBox.hidden = false; }
    else artBox.hidden = true;
  }
  refreshArt();

  // Setelah satu putaran game, Mars jadi sedikit lapar, kotor, dan lelah. Itu yang mengajak anak kembali merawatnya.
  window.SMHome = {
    played:function(){ need.food = Math.max(10, need.food - 8); need.clean = Math.max(10, need.clean - 6); need.energy = Math.max(10, need.energy - 8); saveNeed(); drawNeeds(); },
    go:goHome, FOODS:FOODS, refreshArt:refreshArt,
    feed:function(n){ add("food", n); }
  };

  // ---------- Usia anak: ditanya sekali, untuk menentukan tingkat awal ----------
  var ageBox = $("ageBox");
  Array.prototype.forEach.call(ageBox.querySelectorAll("[data-level]"), function(b){
    b.addEventListener("click", function(){
      SM.save("mars-usia", b.getAttribute("data-age"));
      SM.setLevel(parseInt(b.getAttribute("data-level"), 10));
      ageBox.classList.remove("on"); SM.initAudio(); greet();
    });
  });
  setMode("idle");
  if (!SM.load("mars-usia")) ageBox.classList.add("on"); else greet();
})();
