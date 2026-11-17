/* Musik latar Super Mars.
   Dibuat langsung oleh perangkat (bukan berkas rekaman): melodi pentatonik pelan yang berubah terus, jadi tidak ada hak cipta
   dan tidak menambah ukuran aplikasi. Hanya berbunyi di Rumah Mars dan menu, dan diam selagi Mars berbicara.
   Bawaan: mati. Dinyalakan dari menu "Untuk orang tua". */
(function(){
  "use strict";
  var SM = window.SM; if (!SM) return;
  var sel = SM.$("musicSelect"), on = SM.load("mars-musik") === "1", timer = null, step = 0, phrase = [];
  var SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25]; // do re mi sol la, dua oktaf
  var STEPS = [-2, -1, -1, 0, 1, 1, 2];
  function calmScreen(){
    var h = SM.$("home"), m = SM.$("menu");
    return (h && h.classList.contains("on")) || (m && m.classList.contains("on"));
  }
  function newPhrase(){
    var i = 2 + Math.floor(Math.random() * 4);
    phrase = [];
    for (var k = 0; k < 8; k++){
      i = Math.max(0, Math.min(SCALE.length - 1, i + STEPS[Math.floor(Math.random() * STEPS.length)]));
      phrase.push(k && Math.random() < 0.28 ? -1 : i); // -1 = jeda
    }
    phrase[7] = [0, 2, 5][Math.floor(Math.random() * 3)]; // tiap frasa mendarat di nada yang tenang
  }
  function tick(){
    if (!on || document.hidden || !calmScreen()) return;
    var ctx = SM.actx();
    if (!ctx || ctx.state !== "running") return;
    try { if (window.speechSynthesis && window.speechSynthesis.speaking) return; } catch (e) {}
    if (step % 8 === 0){
      newPhrase();
      SM.tone(130.81, 0, 4.3, "sine", 0.035); SM.tone(196.0, 0, 4.3, "sine", 0.022); // alas nada panjang
    }
    var n = phrase[step % 8];
    if (n >= 0) SM.tone(SCALE[n], 0, 0.95, "sine", 0.05);
    step++;
  }
  function apply(){
    clearInterval(timer); timer = null;
    if (on) timer = setInterval(tick, 560);
  }
  if (sel){
    sel.value = on ? "1" : "0";
    sel.addEventListener("change", function(){
      on = sel.value === "1"; SM.save("mars-musik", on ? "1" : "0");
      SM.initAudio(); step = 0; apply();
    });
  }
  apply();
  window.SMAudio = { isOn:function(){ return on; }, tick:tick };
})();
