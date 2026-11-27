/* Efek kecil yang membuat layar terasa hidup: kilau bintang di setiap ketukan.
   Ringan (paling banyak 24 keping sekaligus) dan mati bila perangkat meminta gerak dikurangi. */
(function(){
  "use strict";
  var SM = window.SM; if (!SM) return;
  var fx = SM.$("fx"), live = 0, last = 0;
  var calm = false;
  try { calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var COL = ["#FBD75B", "#FF8A1F", "#F28DBB", "#6FB4F7", "#3DBE6A", "#FFFFFF"];
  function burst(x, y, n){
    if (calm || !fx) return;
    n = n || 5;
    for (var i = 0; i < n && live < 24; i++){
      var s = document.createElement("i"), a = Math.random() * Math.PI * 2, d = 24 + Math.random() * 34;
      s.className = "fx-star";
      s.style.left = x + "px"; s.style.top = y + "px";
      s.style.background = COL[Math.floor(Math.random() * COL.length)];
      s.style.setProperty("--dx", Math.round(Math.cos(a) * d) + "px");
      s.style.setProperty("--dy", Math.round(Math.sin(a) * d) + "px");
      fx.appendChild(s); live++;
      (function(el){ setTimeout(function(){ el.remove(); live--; }, 540); })(s);
    }
  }
  // Setiap ketukan pada sesuatu yang bisa ditekan dibalas kilau kecil di ujung jari.
  document.addEventListener("pointerdown", function(e){
    var t = e.target;
    if (!t || !t.closest || !t.closest("button, .item, .sprite, [role=button], .a-item, .g-fruit, .c-page .r")) return;
    var now = Date.now();
    if (now - last < 90) return;
    last = now;
    burst(e.clientX, e.clientY, 4);
  }, { capture:true, passive:true });
  window.SMFx = {
    burst:burst,
    at:function(el, n){ if (!el) return; var r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, n || 8); }
  };
})();
