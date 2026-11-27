/* Petualangan belajar Super Mars: peta petualangan dan game untuk usia 3 sampai 10 tahun.
   Game kuis memakai mesin soal di index.html (fungsi make). Game dengan cara main sendiri memakai fungsi start. */
(function(){
  "use strict";
  var SM = window.SM; if (!SM) return;
  var $ = SM.$, pick = SM.pick, shuffle = SM.shuffle, without = SM.without, range = SM.range, cap = SM.cap, C = SM.COLORS;
  function W(inner, attrs){ return '<svg viewBox="0 0 100 100" aria-hidden="true"' + (attrs || "") + '>' + inner + '</svg>'; }
  function esc(s){ return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var FONT = 'font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="700"';
  // Ubin bertulisan. Ukuran huruf menyesuaikan panjang tulisan, jadi muat untuk angka besar, jam, dan uang.
  function textTile(txt, colorName){
    var s = String(txt), fs = s.length <= 2 ? 54 : s.length === 3 ? 40 : s.length <= 5 ? 27 : 21;
    var ink = colorName === "kuning" ? "#221A52" : "#fff";
    return W('<rect x="5" y="5" width="90" height="90" rx="20" fill="' + C[colorName || "biru"] + '"/><text x="50" y="' + (50 + fs * 0.36).toFixed(1) +
      '" text-anchor="middle" ' + FONT + ' font-size="' + fs + '" fill="' + ink + '">' + esc(s) + '</text>');
  }
  function fracTile(k, n){
    return W('<rect x="5" y="5" width="90" height="90" rx="20" fill="' + C.biru + '"/><text x="50" y="42" text-anchor="middle" ' + FONT + ' font-size="34" fill="#fff">' + k +
      '</text><rect x="28" y="47" width="44" height="6" rx="3" fill="#fff"/><text x="50" y="86" text-anchor="middle" ' + FONT + ' font-size="34" fill="#fff">' + n + '</text>');
  }
  // Pilihan jawaban angka: jawaban benar ditambah pengecoh yang dekat, tanpa kembar, dalam batas lo..hi.
  function options(ans, cands, n, lo, hi){
    var seen = {}, out = []; seen[ans] = 1;
    function take(c){ if (out.length < n - 1 && c >= lo && c <= hi && !seen[c] && c === Math.round(c)){ seen[c] = 1; out.push(c); } }
    shuffle(cands).forEach(take);
    for (var d = 1; out.length < n - 1 && d < 200; d++){ take(ans + d); take(ans - d); }
    return [ans].concat(out).sort(function(a, b){ return a - b; });
  }
  function rupiah(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function register(id, def){ SM.register(id, def); }

  // ============================ Angka ============================
  var POPPED = '<svg viewBox="0 0 100 142" aria-hidden="true"><ellipse cx="50" cy="56" rx="44" ry="51" fill="none" stroke="#B8BECC" stroke-width="6" stroke-dasharray="10 9"/><path d="M36 42l28 28M64 42L36 70" stroke="#B8BECC" stroke-width="7" stroke-linecap="round"/></svg>';
  register("kurang", {
    title:"Kurang Balon", age:"5–7 tahun", brand:"#AE3EC9", deep:"#862E9C", pill:"Tinggal berapa?", noAuto:true,
    icon:function(){ return textTile("−", "kuning"); },
    stages:[ { desc:"Sampai 5", max:5, n:2 }, { desc:"Sampai 10", max:10, n:3 }, { desc:"Sampai 15", max:15, n:3 }, { desc:"Sampai 20", max:20, n:4 } ],
    make:function(st, first, last){
      var total = first ? Math.min(5, st.max) : pick(range(2, st.max)), k = pick(range(1, total - 1)), left = total - k;
      if (left === last && total - 1 >= 1){ k = k > 1 ? k - 1 : Math.min(total - 1, k + 1); left = total - k; }
      var col = first ? C.oranye : C[pick(SM.ALL_COLORS)], row = "";
      for (var i = 0; i < total; i++) row += i < left ? SM.balloonSVG(col) : POPPED;
      return {
        key:left, word:"tinggal berapa?", like:total + " − " + k, name:String(left),
        ask:"Ada " + total + " balon. " + k + " pecah. Tinggal berapa?",
        scene:'<div class="row-take" data-c="' + (total > 10 ? "many" : "few") + '">' + row + '</div>', sample:textTile(left),
        items:options(left, [left + 1, left - 1, left + 2, k, total], st.n, 0, st.max).map(function(x){ return { id:x, label:"Angka " + x, html:textTile(x), target:x === left }; }),
        keepOrder:true,
        right:function(stars, p){ return { text:p + " " + total + " kurang " + k + " jadi " + left + ".", say:p + " " + total + " kurang " + k + " sama dengan " + left + "." }; },
        wrong:function(it){ return "Itu " + it.id + ". Hitung balon yang masih utuh, ya!"; },
        tip:"Susun " + total + " sendok, ambil " + k + ", lalu hitung sisanya bersama."
      };
    }
  });

  function dotsSVG(n, hex){
    var s = '<rect x="4" y="4" width="92" height="92" rx="18" fill="#fff" stroke="#E3DCCB" stroke-width="4"/>', rows = Math.ceil(n / 5), y0 = 50 - (rows - 1) * 9;
    for (var i = 0; i < n; i++) s += '<circle cx="' + (14 + (i % 5) * 18) + '" cy="' + (y0 + Math.floor(i / 5) * 18) + '" r="7.5" fill="' + hex + '"/>';
    return W(s);
  }
  register("banding", {
    title:"Lebih Banyak Mana?", age:"4–7 tahun", brand:"#0CA678", deep:"#087F5B", pill:"Bandingkan", noAuto:true,
    icon:function(){ return W('<path d="M70 26L28 50l42 24" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>'); },
    stages:[ { desc:"Gambar, sampai 5", kind:"dots", max:5 }, { desc:"Gambar, sampai 10", kind:"dots", max:10 }, { desc:"Angka sampai 20", kind:"num", max:20 }, { desc:"Tanda lebih dan kurang", kind:"sign", max:99 } ],
    make:function(st, first){
      var a = pick(range(1, st.max)), b = pick(without(range(1, st.max), [a]));
      if (st.kind === "sign"){
        if (Math.random() < 0.15) b = a;
        var sign = a < b ? "<" : a > b ? ">" : "=", words = { "<":"lebih kecil dari", ">":"lebih besar dari", "=":"sama dengan" };
        return {
          key:a + sign + b, word:"tanda mana?", like:"lebih kecil, sama, atau lebih besar", name:a + " " + words[sign] + " " + b,
          ask:"Bandingkan " + a + " dan " + b + ". Tanda mana yang benar?", sample:"",
          scene:'<div class="big-eq">' + a + ' <span>?</span> ' + b + '</div>',
          items:["<", "=", ">"].map(function(x){ return { id:x, label:words[x], html:textTile(x, "ungu"), target:x === sign }; }), keepOrder:true,
          right:function(stars, p){ return { text:p + " " + a + " " + sign + " " + b, say:p + " " + a + " " + words[sign] + " " + b + "." }; },
          wrong:function(it){ return "Belum pas. Mana yang lebih besar, " + a + " atau " + b + "?"; },
          tip:"Bandingkan dua tumpukan benda di rumah: mana yang lebih banyak?"
        };
      }
      var more = st.kind === "num" ? Math.random() < 0.6 : (st.max <= 5 || Math.random() < 0.6), t = more ? Math.max(a, b) : Math.min(a, b), hex = C[pick(SM.ALL_COLORS)];
      var q = more ? (st.kind === "num" ? "lebih besar" : "lebih banyak") : (st.kind === "num" ? "lebih kecil" : "lebih sedikit");
      return {
        key:a + "," + b, word:q, like:"lihat baik-baik", name:String(t),
        ask:"Mana yang " + q + "?", sample:"",
        items:[a, b].map(function(x){ return { id:x, label:String(x), html:st.kind === "num" ? textTile(x) : dotsSVG(x, hex), target:x === t }; }),
        right:function(stars, p){ return { text:p + " " + t + " " + q + ".", say:p + " " + t + " " + q + "." }; },
        wrong:function(it){ return "Itu " + it.id + ". Cari yang " + q + ", ya!"; },
        tip:"Bandingkan dua tumpukan benda di rumah: mana yang lebih banyak?"
      };
    }
  });

  function arraySVG(a, b, hex){
    var m = Math.max(a, b), cell = 84 / m, s = "";
    for (var r = 0; r < a; r++) for (var c = 0; c < b; c++) s += '<circle cx="' + (8 + cell * (c + 0.5)).toFixed(1) + '" cy="' + (8 + cell * (r + 0.5)).toFixed(1) + '" r="' + (cell * 0.36).toFixed(1) + '" fill="' + hex + '"/>';
    return W(s);
  }
  register("kali", {
    title:"Perkalian", age:"7–10 tahun", brand:"#F76707", deep:"#C24F00", pill:"Berapa hasilnya?", noAuto:true,
    icon:function(){ return textTile("×", "kuning"); },
    stages:[
      { desc:"Kali 2, 5, dan 10 dengan gambar", tables:[2,5,10], maxB:5, array:true,  n:3 },
      { desc:"Kali 2 sampai 5 dengan gambar",   tables:[2,3,4,5], maxB:6, array:true,  n:3 },
      { desc:"Kali 2 sampai 9",                 tables:range(2, 9), maxB:9, array:false, n:4 },
      { desc:"Mencari angka yang hilang",       tables:range(2, 9), maxB:9, array:false, n:4, missing:true }
    ],
    make:function(st, first, last){
      var a = pick(st.tables), b = pick(range(2, st.maxB)), prod = a * b;
      if (a + "x" + b === last) b = b < st.maxB ? b + 1 : b - 1, prod = a * b;
      var ans = st.missing ? b : prod, cands = st.missing ? [b + 1, b - 1, b + 2, a] : [prod + a, prod - a, prod + b, prod - b, a * (b + 2), prod + 1];
      var eq = st.missing ? a + " × ? = " + prod : a + " × " + b + " = ?";
      return {
        key:a + "x" + b, word:st.missing ? "angka hilang" : "hasil kali", like:eq, name:String(ans),
        ask:st.missing ? a + " kali berapa sama dengan " + prod + "?" : a + " kali " + b + ". Berapa hasilnya?",
        scene:st.array ? '<div class="pic-eq"><span class="pic">' + arraySVG(a, b, C.oranye) + '</span><b>' + a + ' baris, ' + b + ' di tiap baris</b></div>' : '<div class="big-eq">' + eq.replace("?", "<span>?</span>") + '</div>',
        sample:textTile(ans),
        items:options(ans, cands, st.n, 1, 100).map(function(x){ return { id:x, label:"Angka " + x, html:textTile(x), target:x === ans }; }), keepOrder:true,
        right:function(stars, p){ return { text:p + " " + a + " × " + b + " = " + prod, say:p + " " + a + " kali " + b + " sama dengan " + prod + "." }; },
        wrong:function(it){ return "Itu " + it.id + ". " + (st.array ? "Hitung semua titiknya, ya!" : "Coba hitung lagi: " + a + " kali " + b + "."); },
        tip:"Susun kancing atau biji jadi " + a + " baris berisi " + b + ", lalu hitung semuanya."
      };
    }
  });

  function pizzaSVG(k, n){
    var s = "";
    for (var i = 0; i < n; i++){
      var a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
      s += '<path d="M50 50L' + (50 + 44 * Math.cos(a0)).toFixed(2) + ' ' + (50 + 44 * Math.sin(a0)).toFixed(2) + 'A44 44 0 0 1 ' + (50 + 44 * Math.cos(a1)).toFixed(2) + ' ' + (50 + 44 * Math.sin(a1)).toFixed(2) +
           'Z" fill="' + (i < k ? "#FF8A1F" : "#FFF6E0") + '" stroke="#221A52" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    return W(s);
  }
  function fracSay(k, n){ return (k === 1 && n === 2) ? "setengah" : (k === 1 && n === 4) ? "seperempat" : k + " per " + n; }
  function gcd(a, b){ return b ? gcd(b, a % b) : a; }
  register("pecahan", {
    title:"Pecahan Pizza", age:"7–10 tahun", brand:"#C2255C", deep:"#8F1A43", pill:"Berapa bagian?", noAuto:true,
    icon:function(){ return pizzaSVG(1, 4); },
    stages:[
      { desc:"Setengah dan seperempat", dens:[2,4],         n:3 },
      { desc:"Sampai perenam",          dens:[2,3,4,6],     n:3 },
      { desc:"Sampai perdelapan",       dens:[2,3,4,5,6,8], n:4 },
      { desc:"Pecahan senilai",         dens:[4,6,8],       n:4, equiv:true }
    ],
    make:function(st, first, last){
      var n = pick(st.dens), k = pick(range(1, n - 1)), tk = k, tn = n;
      if (st.equiv){ k = pick(range(1, n - 1).filter(function(x){ return gcd(x, n) > 1; })); var g = gcd(k, n); tk = k / g; tn = n / g; }
      if (k + "/" + n === last){ n = pick(without(st.dens, [n])) || n; k = st.equiv ? n / 2 : 1; tk = st.equiv ? 1 : k; tn = st.equiv ? 2 : n; }
      var opts = [[tk, tn]], seen = {}; seen[tk / tn] = 1;
      shuffle([[tk + 1, tn], [tk, tn + 1], [tn - tk, tn], [1, tn], [tk, tn + 2], [1, 2], [1, 3], [2, 3], [3, 4], [1, 4]]).forEach(function(f){
        if (opts.length < st.n && f[0] >= 1 && f[0] < f[1] && !seen[f[0] / f[1]]){ seen[f[0] / f[1]] = 1; opts.push(f); }
      });
      return {
        key:k + "/" + n, word:st.equiv ? "senilai" : "pecahan", like:st.equiv ? "pecahan yang sama besar" : n + " potong sama besar", name:fracSay(tk, tn),
        ask:st.equiv ? "Pizza ini " + fracSay(k, n) + ". Pecahan mana yang sama besar?" : "Berapa bagian pizza yang berwarna oranye?",
        scene:'<div class="pic-eq"><span class="pic">' + pizzaSVG(k, n) + '</span>' + (st.equiv ? '<b>' + k + '/' + n + '</b>' : '') + '</div>', sample:fracTile(tk, tn),
        items:shuffle(opts).map(function(f){ return { id:f[0] + "/" + f[1], label:fracSay(f[0], f[1]), html:fracTile(f[0], f[1]), target:f[0] === tk && f[1] === tn }; }),
        right:function(stars, p){ return { text:p + " " + (st.equiv ? k + "/" + n + " = " : "") + tk + "/" + tn, say:p + " " + (st.equiv ? fracSay(k, n) + " sama dengan " : "Ini ") + fracSay(tk, tn) + "." }; },
        wrong:function(it){ return st.equiv ? "Belum pas. Cari pecahan yang besarnya sama." : "Itu " + it.label + ". Hitung potongan oranye dan semua potongannya."; },
        tip:"Potong roti atau buah jadi " + n + " bagian sama besar, lalu ambil " + k + "."
      };
    }
  });

  function clockSVG(h, m){
    var s = '<circle cx="50" cy="50" r="46" fill="#fff" stroke="#221A52" stroke-width="4"/>';
    for (var i = 1; i <= 12; i++){
      var a = i * 30 * Math.PI / 180;
      s += '<text x="' + (50 + Math.sin(a) * 35).toFixed(1) + '" y="' + (50 - Math.cos(a) * 35 + 4).toFixed(1) + '" text-anchor="middle" font-size="11" ' + FONT + ' fill="#221A52">' + i + '</text>';
    }
    return W(s + '<line x1="50" y1="50" x2="50" y2="27" stroke="#E5352B" stroke-width="5" stroke-linecap="round" transform="rotate(' + ((h % 12) * 30 + m * 0.5) + ' 50 50)"/>' +
      '<line x1="50" y1="50" x2="50" y2="14" stroke="#221A52" stroke-width="3.5" stroke-linecap="round" transform="rotate(' + (m * 6) + ' 50 50)"/><circle cx="50" cy="50" r="4" fill="#221A52"/>');
  }
  function hhmm(h, m){ return (h < 10 ? "0" : "") + h + "." + (m < 10 ? "0" : "") + m; }
  register("jam", {
    title:"Jam Berapa?", age:"6–9 tahun", brand:"#1C7ED6", deep:"#1560A8", pill:"Baca jamnya", noAuto:true,
    icon:function(){ return clockSVG(3, 0); },
    stages:[ { desc:"Jam tepat", step:60, n:3 }, { desc:"Setengah jam", step:30, n:3 }, { desc:"Seperempat jam", step:15, n:4 }, { desc:"Lima menitan", step:5, n:4 } ],
    make:function(st, first, last){
      var h = pick(range(1, 12)), m = st.step === 60 ? 0 : pick(range(0, 60 / st.step - 1)) * st.step;
      if (hhmm(h, m) === last) h = h % 12 + 1;
      var t = hhmm(h, m), seen = {}, opts = [t]; seen[t] = 1;
      var cands = st.step === 60
        ? [[h % 12 + 1, 0], [h === 1 ? 12 : h - 1, 0], [(h + 1) % 12 + 1, 0], [(h + 5) % 12 + 1, 0]]
        // termasuk jebakan yang sering terjadi: jarum pendek dan jarum panjang tertukar
        : [[h % 12 + 1, m], [h === 1 ? 12 : h - 1, m], [h, (m + st.step) % 60], [h, (m + 30) % 60], [m / 5 || 12, (h % 12) * 5], [h % 12 + 1, (m + st.step) % 60]];
      shuffle(cands).forEach(function(c){
        var x = hhmm(c[0], c[1]); if (opts.length < st.n && c[0] >= 1 && c[0] <= 12 && !seen[x]){ seen[x] = 1; opts.push(x); }
      });
      var say = "Jam " + h + (m ? " lewat " + m + " menit" : " tepat") + (m === 30 ? ", atau setengah " + (h % 12 + 1) : "") + ".";
      return {
        key:t, word:"jam berapa?", like:"merah: jam · biru tua: menit", name:t,
        ask:"Jam berapa sekarang?", scene:'<div class="pic-eq clock"><span class="pic">' + clockSVG(h, m) + '</span></div>', sample:textTile(t),
        items:opts.sort().map(function(x){ return { id:x, label:"Pukul " + x, html:textTile(x), target:x === t }; }), keepOrder:true,
        right:function(stars, p){ return { text:p + " Pukul " + t, say:p + " " + say }; },
        wrong:function(it){ return "Itu " + it.id + ". Lihat jarum pendek dulu, lalu jarum panjang."; },
        tip:"Lihat jam dinding bersama saat makan, mandi, dan tidur, lalu sebutkan jamnya."
      };
    }
  });

  var NOTE_COL = { 1000:"#8FCB6B", 2000:"#A6ABBA", 5000:"#E2B36B", 10000:"#B9A6F7", 20000:"#7FD6BC" };
  function moneySVG(v, asNote){
    if (asNote) return '<svg class="bill" viewBox="0 0 160 80" aria-hidden="true"><rect x="3" y="3" width="154" height="74" rx="10" fill="' + NOTE_COL[v] + '" stroke="#221A52" stroke-width="3"/><circle cx="34" cy="40" r="18" fill="#fff" opacity=".5"/>' +
      '<text x="96" y="50" text-anchor="middle" ' + FONT + ' font-size="30" fill="#221A52">' + rupiah(v) + '</text></svg>';
    return '<svg class="coin" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="' + (v === 500 ? "#F2C94C" : "#D5DAE3") + '" stroke="#221A52" stroke-width="3"/>' +
      '<text x="50" y="' + (v >= 1000 ? 59 : 61) + '" text-anchor="middle" ' + FONT + ' font-size="' + (v >= 1000 ? 26 : 32) + '" fill="#221A52">' + rupiah(v) + '</text></svg>';
  }
  register("uang", {
    title:"Hitung Uang", age:"7–10 tahun", brand:"#2F9E44", deep:"#237A34", pill:"Berapa rupiah?", noAuto:true,
    icon:function(){ return moneySVG(500, false); },
    stages:[
      { desc:"Koin 500 dan 1.000",    coins:[500,1000],         notes:[],               cnt:[2,3], n:3 },
      { desc:"Koin 100 sampai 1.000", coins:[100,200,500,1000], notes:[],               cnt:[3,4], n:3 },
      { desc:"Uang kertas",           coins:[500],              notes:[1000,2000,5000], cnt:[3,4], n:4 },
      { desc:"Uang kembalian",        change:true, n:4 }
    ],
    make:function(st, first, last){
      if (st.change){
        var paid = pick([5000, 10000, 20000]), price = pick(range(1, paid / 500 - 1)) * 500, back = paid - price, f = pick(SM.FRUIT_NAMES);
        return {
          key:"k" + back, word:"kembalian", like:rupiah(paid) + " − " + rupiah(price), name:"Rp" + rupiah(back),
          ask:"Harga " + f + " " + price + " rupiah. Dibayar dengan " + paid + ". Berapa kembaliannya?",
          scene:'<div class="money"><span class="tag">' + SM.fruitSVG(f, false) + '<b>Rp' + rupiah(price) + '</b></span>' + moneySVG(paid, true) + '</div>', sample:textTile(rupiah(back)),
          items:options(back, [back + 500, back - 500, back + 1000, price, back - 1000], st.n, 500, paid).map(function(x){ return { id:x, label:x + " rupiah", html:textTile(rupiah(x)), target:x === back }; }), keepOrder:true,
          right:function(stars, p){ return { text:p + " Kembalinya Rp" + rupiah(back) + ".", say:p + " Kembaliannya " + back + " rupiah." }; },
          wrong:function(it){ return "Belum pas. Hitung " + rupiah(paid) + " dikurangi " + rupiah(price) + "."; },
          tip:"Main toko-tokoan: beri harga pada mainan, lalu bayar dan hitung kembaliannya."
        };
      }
      var cnt = pick(st.cnt), pieces = [], all = st.coins.map(function(v){ return [v, false]; }).concat(st.notes.map(function(v){ return [v, true]; })), sum = 0;
      for (var i = 0; i < cnt; i++){ var pc = pick(all); pieces.push(pc); sum += pc[0]; }
      if (sum === last){ pieces.push(all[0]); sum += all[0][0]; }
      pieces.sort(function(a, b){ return b[0] - a[0]; });
      var unit = st.coins.indexOf(100) >= 0 ? 100 : 500;
      return {
        key:sum, word:"berapa rupiah?", like:"jumlahkan semuanya", name:"Rp" + rupiah(sum),
        ask:"Berapa jumlah uang ini?", scene:'<div class="money">' + pieces.map(function(pc){ return moneySVG(pc[0], pc[1]); }).join("") + '</div>', sample:textTile(rupiah(sum)),
        items:options(sum, [sum + unit, sum - unit, sum + 2 * unit, sum + 1000, sum - 1000], st.n, unit, 99000).map(function(x){ return { id:x, label:x + " rupiah", html:textTile(rupiah(x)), target:x === sum }; }), keepOrder:true,
        right:function(stars, p){ return { text:p + " Jumlahnya Rp" + rupiah(sum) + ".", say:p + " Jumlahnya " + sum + " rupiah." }; },
        wrong:function(it){ return "Itu " + rupiah(it.id) + ". Jumlahkan satu per satu, mulai dari yang terbesar."; },
        tip:"Kumpulkan beberapa uang koin dan hitung jumlahnya bersama."
      };
    }
  });

  // ---------- Hitung Cepat: tambah dan kurang bilangan besar (Fase A akhir sampai Fase B) ----------
  function sumCase(st){
    for (var t = 0; t < 300; t++){
      var plus = Math.random() < 0.5, a, b;
      if (st.k === 0){ a = pick(range(10, 89)); b = pick(range(1, 9)); }
      else if (st.k === 3){ a = pick(range(100, 899)); b = pick(range(11, 199)); }
      else { a = pick(range(11, 89)); b = pick(range(11, 89)); }
      if (!plus && b > a){ var x = a; a = b; b = x; }
      if (a === b) continue;
      var res = plus ? a + b : a - b;
      // "menyimpan" atau "meminjam": ada kolom yang jumlahnya lewat 9, atau angka atas lebih kecil dari angka bawah
      var carry = plus ? (a % 10 + b % 10 > 9 || (a % 100) + (b % 100) > 99) : (a % 10 < b % 10 || (a % 100) < (b % 100));
      if (res < 1 || res > 999) continue;
      if (st.k < 3 && res > 99) continue;
      if (st.k <= 1 && carry) continue;
      if (st.k >= 2 && !carry) continue;
      return { a:a, b:b, plus:plus, res:res };
    }
    return { a:12, b:3, plus:true, res:15 };
  }
  register("cepat", {
    title:"Hitung Cepat", age:"7–10 tahun", brand:"#1098AD", deep:"#0B7285", pill:"Hitung", noAuto:true,
    icon:function(){ return textTile("+−", "kuning"); },
    stages:[ { desc:"Puluhan dengan satuan", k:0 }, { desc:"Dua angka, tanpa menyimpan", k:1 }, { desc:"Dua angka, dengan menyimpan", k:2 }, { desc:"Ratusan", k:3 } ],
    make:function(st, first, last){
      var c = sumCase(st), key = c.a + (c.plus ? "+" : "-") + c.b;
      if (key === last) c = sumCase(st), key = c.a + (c.plus ? "+" : "-") + c.b;
      var sign = c.plus ? "+" : "−", verb = c.plus ? "tambah" : "kurang";
      return {
        key:key, word:"hitung cepat", like:c.plus ? "penjumlahan" : "pengurangan", name:String(c.res),
        ask:c.a + " " + verb + " " + c.b + ". Berapa hasilnya?",
        scene:'<div class="big-eq">' + c.a + ' ' + sign + ' ' + c.b + ' = <span>?</span></div>', sample:textTile(c.res),
        items:options(c.res, [c.res + 10, c.res - 10, c.res + 1, c.res - 1, c.res + 2, c.plus ? c.a - c.b : c.a + c.b], 4, 1, 999).map(function(x){ return { id:x, label:"Angka " + x, html:textTile(x), target:x === c.res }; }),
        keepOrder:true,
        right:function(stars, p){ return { text:p + " " + c.a + " " + sign + " " + c.b + " = " + c.res, say:p + " " + c.a + " " + verb + " " + c.b + " sama dengan " + c.res + "." }; },
        wrong:function(it){ return "Itu " + it.id + ". Hitung satuannya dulu, lalu puluhannya."; },
        tip:"Latihan singkat tiap hari lebih baik daripada lama sekali-sekali. Pakai uang mainan atau lidi bila perlu."
      };
    }
  });

  // ---------- Bagi Rata: pembagian sebagai membagi sama banyak ----------
  function shareSVG(total, cats){
    var s = '<div class="share"><span class="row">';
    for (var i = 0; i < total; i++) s += SM.FISH;
    s += '</span><span class="row cats">';
    for (var k = 0; k < cats; k++) s += SM.catHead(SM.CATS[k % SM.CATS.length]);
    return s + '</span></div>';
  }
  register("bagi", {
    title:"Bagi Rata", age:"7–10 tahun", brand:"#7950F2", deep:"#5B3BC0", pill:"Bagi sama banyak", noAuto:true,
    icon:function(){ return textTile(":", "kuning"); },
    stages:[
      { desc:"Membagi rata dengan gambar, 2 dan 3", divs:[2,3],       maxQ:4, pic:true,  n:3 },
      { desc:"Membagi rata dengan gambar, sampai 5", divs:[2,3,4,5],  maxQ:4, pic:true,  n:3 },
      { desc:"Bagi 2 sampai 9",                      divs:range(2, 9), maxQ:9, pic:false, n:4 },
      { desc:"Mencari angka yang hilang",            divs:range(2, 9), maxQ:9, pic:false, n:4, missing:true }
    ],
    make:function(st, first, last){
      var d = pick(st.divs), q = pick(range(2, st.maxQ)), total = d * q;
      if (total + ":" + d === last){ q = q < st.maxQ ? q + 1 : q - 1; total = d * q; }
      var ans = st.missing ? d : q, eq = st.missing ? total + " : ? = " + q : total + " : " + d + " = ?";
      return {
        key:total + ":" + d, word:st.missing ? "angka hilang" : "bagi rata", like:eq, name:String(ans),
        ask:st.pic ? total + " ikan dibagi rata untuk " + d + " kucing. Tiap kucing dapat berapa?" : st.missing ? total + " dibagi berapa sama dengan " + q + "?" : total + " dibagi " + d + ". Berapa hasilnya?",
        scene:st.pic ? shareSVG(total, d) : '<div class="big-eq">' + eq.replace("?", "<span>?</span>") + '</div>', sample:textTile(ans),
        items:options(ans, [ans + 1, ans - 1, ans + 2, st.missing ? q : d, total - d], st.n, 1, 81).map(function(x){ return { id:x, label:"Angka " + x, html:textTile(x), target:x === ans }; }),
        keepOrder:true,
        right:function(stars, p){ return { text:p + " " + total + " : " + d + " = " + q, say:p + " " + total + " dibagi " + d + " sama dengan " + q + "." }; },
        wrong:function(it){ return "Itu " + it.id + ". " + (st.pic ? "Bagikan ikannya satu per satu ke tiap kucing." : "Ingat perkaliannya: " + d + " kali berapa sama dengan " + total + "?"); },
        tip:"Bagikan " + total + " biskuit atau kelereng ke " + d + " piring sampai sama banyak, lalu hitung isi tiap piring."
      };
    }
  });

  // ============================ Huruf dan membaca ============================
  function sylSay(s){ return s.replace(/e/g, "é"); }
  var VOW = ["a","i","u","e","o"];
  register("suku", {
    title:"Suku Kata", age:"4–6 tahun", brand:"#7048E8", deep:"#5234B5", pill:"Cari suku kata",
    icon:function(){ return textTile("ba", "kuning"); },
    stages:[
      { desc:"ba bi bu be bo, ma mi mu me mo", cons:["b","m"],                         n:2, sample:true  },
      { desc:"Enam huruf mati",                cons:["b","m","k","s","t","p"],         n:3, sample:true  },
      { desc:"Dengar saja, 3 pilihan",         cons:["b","m","k","s","t","p","l","n","d","r"], n:3, sample:false },
      { desc:"Suku kata yang mirip",           cons:["b","d","p","m","n","k","g","s","c","j","t","l","r","h","y","w"], n:4, sample:false, close:true }
    ],
    make:function(st, first, last){
      var c = pick(st.cons), v = pick(VOW), t = c + v;
      if (t === last) v = pick(without(VOW, [v])), t = c + v;
      var pool = [];
      st.cons.forEach(function(x){ VOW.forEach(function(y){ if (x + y !== t && (!st.close || x === c || y === v)) pool.push(x + y); }); });
      var others = shuffle(pool).slice(0, st.n - 1), col = first ? "oranye" : pick(SM.ALL_COLORS);
      return {
        key:t, word:t, like:"dengarkan, lalu cari", name:t,
        ask:"Cari suku kata " + sylSay(t) + ".", sample:textTile(t, col),
        items:[t].concat(others).map(function(x){ return { id:x, label:"Suku kata " + x, html:textTile(x, col), target:x === t }; }),
        right:function(stars, p){ return { text:p + " Ini " + t + ".", say:p + " Ini " + sylSay(t) + "!" }; },
        wrong:function(it){ return { text:"Itu " + it.id + ". Cari " + t + ", ya!", say:"Itu " + sylSay(it.id) + ". Cari " + sylSay(t) + ", ya!" }; },
        tip:"Baca bersama dengan irama: " + c + "a, " + c + "i, " + c + "u, " + c + "e, " + c + "o."
      };
    }
  });

  // Kata bergambar untuk Baca Kata dan Susun Kata, lengkap dengan pemenggalan suku katanya.
  function pics(){
    var T = SM.thingHTML, F = function(f){ return SM.fruitSVG(f, false); }, home = (window.SMHome && window.SMHome.FOODS) || [];
    function food(id){ for (var i = 0; i < home.length; i++) if (home[i].id === id) return home[i].svg; return ""; }
    var list = [
      ["bola", ["bo","la"], SM.ballSVG(C.oranye)], ["susu", ["su","su"], food("susu")], ["baju", ["ba","ju"], T("baju")], ["tisu", ["ti","su"], T("tisu")],
      ["hati", ["ha","ti"], SM.shapeSVG("hati", C.merah, false)], ["ikan", ["i","kan"], SM.FISH], ["apel", ["a","pel"], F("apel")], ["awan", ["a","wan"], SM.STORM],
      ["jeruk", ["je","ruk"], F("jeruk")], ["sabun", ["sa","bun"], T("sabun")], ["gelas", ["ge","las"], T("gelas")], ["balon", ["ba","lon"], SM.balloonSVG(C.biru)],
      ["bebek", ["be","bek"], SM.wrap(SM.duck(C.kuning))], ["cabai", ["ca","bai"], food("cabai")], ["pisang", ["pi","sang"], F("pisang")], ["anggur", ["ang","gur"], F("anggur")],
      ["sampo", ["sam","po"], T("sampo")], ["handuk", ["han","duk"], T("handuk")], ["kucing", ["ku","cing"], SM.catHead(SM.CATS[0])], ["nyamuk", ["nya","muk"], SM.wrap(SM.BUG)],
      ["bintang", ["bin","tang"], SM.shapeSVG("bintang", C.kuning, false)], ["celana", ["ce","la","na"], T("celana")], ["semangka", ["se","mang","ka"], F("semangka")], ["stroberi", ["stro","be","ri"], F("stroberi")]
    ];
    return list.filter(function(x){ return x[2]; }).map(function(x){ return { w:x[0], syl:x[1], html:x[2] }; });
  }
  function readWord(text, syl){
    return '<div class="read-word">' + (syl ? syl.map(function(s, i){ return '<span class="s' + (i % 2) + '">' + esc(s) + '</span>'; }).join("") : esc(text)) + '</div>';
  }
  function manySVG(html, n){ var s = ""; for (var i = 0; i < n; i++) s += html; return '<span class="multi" data-c="' + n + '">' + s + '</span>'; }
  register("baca", {
    title:"Baca Kata", age:"5–8 tahun", brand:"#0C8599", deep:"#086675", pill:"Baca, lalu cari", noAuto:true,
    icon:function(){ return W('<path d="M50 24C38 14 22 14 10 20v60c12-6 28-6 40 4 12-10 28-10 40-4V20c-12-6-28-6-40 4z" fill="#fff"/><path d="M50 24v60" stroke="#0C8599" stroke-width="4"/>'); },
    stages:[ { desc:"Kata pendek, suku kata berwarna", max:5, n:2, split:true }, { desc:"Kata pendek, 3 gambar", max:6, n:3, split:true }, { desc:"Semua kata, 4 gambar", max:9, n:4 }, { desc:"Dua kata", phrase:true, n:3 } ],
    make:function(st, first, last){
      if (st.phrase){
        if (Math.random() < 0.5){
          var col = pick(SM.ALL_COLORS), oth = shuffle(without(SM.ALL_COLORS, [col])).slice(0, st.n - 1), w1 = "bola " + col;
          return { key:w1, word:"baca kata", like:"baca dua katanya", name:w1, ask:"Baca tulisannya, lalu cari gambarnya.", sample:"", scene:readWord(w1),
            items:[col].concat(oth).map(function(x){ return { id:"bola " + x, label:"bola " + x, html:SM.ballSVG(C[x]), target:x === col }; }),
            wrong:function(it){ return "Itu " + it.id + ". Baca lagi pelan-pelan, ya!"; }, tip:"Tulis dua kata di kertas, misalnya bola merah, lalu minta anak mencari bendanya." };
        }
        var f = pick(["apel","jeruk","pisang"]), n = pick([2, 3, 4]), w2 = SM.NUM_ID[n] + " " + f, ns = shuffle(without([1, 2, 3, 4, 5], [n])).slice(0, st.n - 1);
        return { key:w2, word:"baca kata", like:"baca dua katanya", name:w2, ask:"Baca tulisannya, lalu cari gambarnya.", sample:"", scene:readWord(w2),
          items:[n].concat(ns).map(function(x){ return { id:SM.NUM_ID[x] + " " + f, label:SM.NUM_ID[x] + " " + f, html:manySVG(SM.fruitSVG(f, false), x), target:x === n }; }),
          wrong:function(it){ return "Itu " + it.id + ". Baca lagi pelan-pelan, ya!"; }, tip:"Tulis dua kata di kertas, misalnya tiga sendok, lalu minta anak mengambilnya." };
      }
      var all = pics().filter(function(x){ return x.w.length <= st.max; }), t = first ? all[0] : pick(all.filter(function(x){ return x.w !== last; }));
      var others = shuffle(all.filter(function(x){ return x !== t; })).slice(0, st.n - 1);
      return {
        key:t.w, word:"baca kata", like:"baca, lalu cari gambarnya", name:t.w,
        ask:"Baca tulisannya, lalu cari gambarnya.", sample:"", scene:readWord(t.w, st.split ? t.syl : null),
        items:[t].concat(others).map(function(x){ return { id:x.w, label:x.w, html:x.html, target:x === t }; }),
        wrong:function(it){ return "Itu " + it.id + ". Baca lagi pelan-pelan: " + t.syl.join(", ") + "."; },
        tip:"Tempel tulisan nama benda di rumah, misalnya pintu, meja, dan kursi, lalu baca bersama."
      };
    }
  });

  // ---------- Kata Inggris: dengar atau baca kata bahasa Inggris, lalu cari gambarnya ----------
  var EN = { bola:"ball", susu:"milk", baju:"shirt", tisu:"tissue", hati:"heart", ikan:"fish", apel:"apple", awan:"cloud", jeruk:"orange", sabun:"soap", gelas:"glass",
    balon:"balloon", bebek:"duck", cabai:"chili", pisang:"banana", anggur:"grapes", sampo:"shampoo", handuk:"towel", kucing:"cat", nyamuk:"mosquito",
    bintang:"star", celana:"pants", semangka:"watermelon", stroberi:"strawberry" };
  register("inggris", {
    title:"Kata Inggris", age:"5–10 tahun", brand:"#E8590C", deep:"#B54408", pill:"English", noAuto:true,
    icon:function(){ return textTile("EN", "kuning"); },
    stages:[ { desc:"Dengar, 3 gambar", n:3, hear:true }, { desc:"Dengar, 4 gambar", n:4, hear:true }, { desc:"Baca kata Inggris, 3 gambar", n:3 }, { desc:"Baca kata Inggris, 4 gambar", n:4 } ],
    make:function(st, first, last){
      var all = pics().filter(function(x){ return EN[x.w]; }), t = first ? all.filter(function(x){ return x.w === "jeruk"; })[0] || all[0] : pick(all.filter(function(x){ return x.w !== last; }));
      var others = shuffle(all.filter(function(x){ return x !== t; })).slice(0, st.n - 1), en = EN[t.w];
      return {
        key:t.w, word:st.hear ? en : "read the word", like:st.hear ? "dengarkan, lalu cari" : "baca, lalu cari gambarnya", name:t.w,
        ask:st.hear ? [{ t:"Find the " + en + ".", lang:"en" }] : "Baca kata bahasa Inggris ini, lalu cari gambarnya.", sample:"",
        scene:st.hear ? "" : readWord(en),
        items:[t].concat(others).map(function(x){ return { id:x.w, en:EN[x.w], label:x.w, html:x.html, target:x === t }; }),
        right:function(stars, p){ return { text:p + " " + cap(en) + " artinya " + t.w + ".", say:[{ t:p, lang:"id" }, { t:en, lang:"en" }, { t:"artinya " + t.w + ".", lang:"id" }] }; },
        wrong:function(it){ return { text:"That is " + it.en + ". Find the " + en + ".", say:[{ t:"That is " + it.en + ". Find the " + en + ".", lang:"en" }] }; },
        tip:"Sebut benda di rumah dalam dua bahasa, misalnya " + t.w + " dan " + en + "."
      };
    }
  });

  // ---------- Susun Kata: merangkai suku kata (atau huruf) menjadi kata ----------
  var EXTRA = ["ma","ki","to","lu","ne","ra","di","po"];
  register("susun", {
    title:"Susun Kata", age:"5–8 tahun", brand:"#F08C00", deep:"#B86B00", pill:"Susun katanya", slack:2,
    icon:function(){ return W('<rect x="6" y="30" width="40" height="40" rx="9" fill="#fff"/><rect x="54" y="30" width="40" height="40" rx="9" fill="#fff"/><text x="26" y="59" text-anchor="middle" ' + FONT + ' font-size="22" fill="#F08C00">bo</text><text x="74" y="59" text-anchor="middle" ' + FONT + ' font-size="22" fill="#F08C00">la</text>'); },
    stages:[ { desc:"Dua suku kata", syl:2, extra:0 }, { desc:"Dengan satu pengecoh", syl:2, extra:1 }, { desc:"Tiga suku kata", syl:3, extra:1 }, { desc:"Menyusun huruf", letters:true, extra:1 } ],
    start:function(){
      var st = this.stages[SM.state.stage], field = SM.field, all = pics(), last = null, need, got;
      field.classList.add("words");
      function round(first){
        var pool = st.letters ? all.filter(function(x){ return x.w.length <= 5; }) : all.filter(function(x){ return x.syl.length === st.syl || (st.syl === 3 && x.syl.length >= 2); });
        if (st.syl === 3){ var three = pool.filter(function(x){ return x.syl.length === 3; }); if (Math.random() < 0.6) pool = three; }
        var t = (first && !st.letters && st.syl === 2) ? all[0] : pick(pool.filter(function(x){ return x.w !== last; }));
        last = t.w; need = st.letters ? t.w.split("") : t.syl.slice(); got = 0;
        var tiles = need.slice();
        shuffle(st.letters ? "aiueobkmt".split("") : EXTRA).forEach(function(x){ if (tiles.length < need.length + st.extra && need.indexOf(x) < 0) tiles.push(x); });
        // acak sampai urutannya tidak langsung benar; dibatasi, karena kata seperti "susu" selalu terlihat urut
        var tries = 0;
        do { tiles = shuffle(tiles); } while (++tries < 12 && tiles.length > 1 && tiles.slice(0, need.length).join("") === need.join(""));
        var sc = $("scene");
        sc.innerHTML = '<div class="word-box"><span class="pic">' + t.html + '</span><span class="slots" id="slots">' + need.map(function(){ return '<i></i>'; }).join("") + '</span></div>';
        sc.hidden = false;
        field.innerHTML = ""; field.dataset.answer = need.join(",");
        tiles.forEach(function(x, i){
          var b = document.createElement("button");
          b.className = "syl"; b.id = "syl-" + i; b.textContent = x; b.dataset.v = x; b.setAttribute("aria-label", (st.letters ? "Huruf " : "Suku kata ") + x);
          b.addEventListener("pointerdown", function(e){
            e.preventDefault();
            if (SM.state.locked || b.classList.contains("used")) return;
            if (x === need[got]){
              b.classList.add("used"); $("slots").children[got].textContent = x; got++;
              SM.tone(440 + got * 70, 0, 0.14, "sine", 0.25);
              if (got >= need.length) SM.modeDone(SM.withName(pick(SM.PRAISE)) + " " + cap(t.w) + ".", SM.withName(pick(SM.PRAISE)) + " " + t.syl.map(sylSay).join(", ") + ". " + t.w + ".", function(){ round(false); });
            } else {
              SM.state.missRound++; SM.soundTry();
              b.classList.remove("wiggle"); void b.offsetWidth; b.classList.add("wiggle");
              var msg = "Belum pas. " + (got ? "Setelah " + need[got - 1] + ", lalu apa?" : "Kata ini diawali " + need[0] + ".");
              SM.setNote(msg); SM.speak(msg.replace(need[got ? got - 1 : 0], sylSay(need[got ? got - 1 : 0])), "soft");
            }
          });
          field.appendChild(b);
        });
        SM.modePrompt("susun kata", "ketuk berurutan", "Susun kata " + t.w + ". " + t.syl.map(sylSay).join(", ") + ".", "Tulis suku kata di potongan kertas, lalu susun jadi kata bersama.");
      }
      round(true);
    }
  });

  // ============================ Berpikir ============================
  // ---------- Labirin Mars ----------
  function makeMaze(n){
    // dinding[r][c] = { e:true, s:true } artinya ada dinding di timur dan selatan sel itu
    var wall = [], seen = [], r, c;
    for (r = 0; r < n; r++){ wall.push([]); seen.push([]); for (c = 0; c < n; c++){ wall[r].push({ e:true, s:true }); seen[r].push(false); } }
    var stack = [[0, 0]]; seen[0][0] = true;
    while (stack.length){
      var cur = stack[stack.length - 1], nb = [];
      [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function(d){ var rr = cur[0] + d[0], cc = cur[1] + d[1]; if (rr >= 0 && cc >= 0 && rr < n && cc < n && !seen[rr][cc]) nb.push([rr, cc]); });
      if (!nb.length){ stack.pop(); continue; }
      var nx = pick(nb);
      if (nx[0] === cur[0]) wall[cur[0]][Math.min(cur[1], nx[1])].e = false; else wall[Math.min(cur[0], nx[0])][cur[1]].s = false;
      seen[nx[0]][nx[1]] = true; stack.push(nx);
    }
    return wall;
  }
  function open(wall, n, a, b){
    if (b[0] < 0 || b[1] < 0 || b[0] >= n || b[1] >= n) return false;
    if (a[0] === b[0] && Math.abs(a[1] - b[1]) === 1) return !wall[a[0]][Math.min(a[1], b[1])].e;
    if (a[1] === b[1] && Math.abs(a[0] - b[0]) === 1) return !wall[Math.min(a[0], b[0])][a[1]].s;
    return false;
  }
  function solve(wall, n){
    var prev = {}, q = [[0, 0]]; prev["0,0"] = null;
    while (q.length){
      var cur = q.shift(); if (cur[0] === n - 1 && cur[1] === n - 1) break;
      [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(function(d){ var nx = [cur[0] + d[0], cur[1] + d[1]], k = nx.join(","); if (!(k in prev) && open(wall, n, cur, nx)){ prev[k] = cur; q.push(nx); } });
    }
    var path = [], at = [n - 1, n - 1];
    while (at){ path.unshift(at.join(",")); at = prev[at.join(",")]; }
    return path;
  }
  register("labirin", {
    title:"Labirin Mars", age:"3–10 tahun", brand:"#5C940D", deep:"#42700A", pill:"Cari jalan", slack:99,
    icon:function(){ return W('<path d="M12 12h76v76H12zM12 38h50M38 62h50M62 12v26M38 62v26" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'); },
    stages:[ { desc:"Labirin 4 × 4", n:4 }, { desc:"Labirin 5 × 5", n:5 }, { desc:"Labirin 6 × 6", n:6 }, { desc:"Labirin 8 × 8", n:8 } ],
    start:function(){
      var st = this.stages[SM.state.stage], field = SM.field, n = st.n, wall, pos;
      field.classList.add("maze");
      function draw(){
        var s = '<rect x="0" y="0" width="' + n * 10 + '" height="' + n * 10 + '" rx="2" fill="#F1F8E4"/>', r, c;
        for (r = 0; r < n; r++) for (c = 0; c < n; c++){
          if (wall[r][c].e && c < n - 1) s += '<path d="M' + (c + 1) * 10 + ' ' + r * 10 + 'v10"/>';
          if (wall[r][c].s && r < n - 1) s += '<path d="M' + c * 10 + ' ' + (r + 1) * 10 + 'h10"/>';
        }
        field.innerHTML = '<svg class="maze-svg" id="mz" viewBox="-1 -1 ' + (n * 10 + 2) + ' ' + (n * 10 + 2) + '" role="img" aria-label="Labirin"><g id="mzTrail"></g><g fill="none" stroke="#221A52" stroke-width="1.4" stroke-linecap="round">' + s +
          '<rect x="0" y="0" width="' + n * 10 + '" height="' + n * 10 + '" rx="2"/></g>' +
          '<svg x="' + ((n - 1) * 10 + 1.2) + '" y="' + ((n - 1) * 10 + 1.2) + '" width="7.6" height="7.6" viewBox="0 0 100 100">' + SM.FISH.replace(/^<svg[^>]*>|<\/svg>$/g, "") + '</svg>' +
          '<svg id="mzMars" x="1" y="1.4" width="8" height="7" viewBox="8 4 114 100"><use href="#mars" width="130" height="150"/></svg></svg>';
        var mz = $("mz");
        function cell(e){
          var m = mz.getScreenCTM();
          if (!m || !m.a || !m.d) return pos;
          return [Math.floor((e.clientY - m.f) / m.d / 10), Math.floor((e.clientX - m.e) / m.a / 10)];
        }
        function follow(e){
          if (SM.state.locked) return;
          var t = cell(e);
          // Mars melangkah satu petak demi satu petak ke arah jari, selama tidak ada dinding
          for (var guard = 0; guard < 3; guard++){
            var d = [Math.sign(t[0] - pos[0]), Math.sign(t[1] - pos[1])], step = null;
            if (d[1] && open(wall, n, pos, [pos[0], pos[1] + d[1]])) step = [pos[0], pos[1] + d[1]];
            else if (d[0] && open(wall, n, pos, [pos[0] + d[0], pos[1]])) step = [pos[0] + d[0], pos[1]];
            if (!step) return;
            move(step);
            if (SM.state.locked) return;
          }
        }
        var down = false;
        mz.addEventListener("pointerdown", function(e){ e.preventDefault(); down = true; try { mz.setPointerCapture(e.pointerId); } catch (x) {} follow(e); });
        mz.addEventListener("pointermove", function(e){ if (down) follow(e); });
        ["pointerup","pointercancel"].forEach(function(ev){ mz.addEventListener(ev, function(){ down = false; }); });
      }
      function move(to){
        pos = to;
        $("mzMars").setAttribute("x", pos[1] * 10 + 1); $("mzMars").setAttribute("y", pos[0] * 10 + 1.4);
        $("mzTrail").insertAdjacentHTML("beforeend", '<circle cx="' + (pos[1] * 10 + 5) + '" cy="' + (pos[0] * 10 + 5) + '" r="1.6" fill="#B7D98B"/>');
        SM.tone(500 + (pos[0] + pos[1]) * 18, 0, 0.06, "sine", 0.12);
        if (pos[0] === n - 1 && pos[1] === n - 1) SM.modeDone(SM.withName(pick(SM.PRAISE)) + " Mars dapat ikannya.", null, next);
      }
      function next(){
        wall = makeMaze(n); pos = [0, 0]; draw();
        field.dataset.path = solve(wall, n).join(";");
        SM.modePrompt("labirin", "geser jari lewat jalannya", "Antar Mars ke ikan. Geser jarimu lewat jalan yang terbuka.", "Gambar labirin sederhana di kertas, lalu telusuri dengan jari atau pensil.");
      }
      next();
    }
  });

  // ---------- Koding Mars: menyusun perintah berurutan ----------
  var DIR = { U:[-1, 0], D:[1, 0], L:[0, -1], R:[0, 1] }, DIR_NAME = { U:"atas", D:"bawah", L:"kiri", R:"kanan" };
  function arrow(d){ return W('<path d="M50 14L84 52H62v34H38V52H16z" fill="#fff" transform="rotate(' + ({ U:0, R:90, D:180, L:270 })[d] + ' 50 50)"/>'); }
  register("koding", {
    title:"Koding Mars", age:"5–10 tahun", brand:"#364FC7", deep:"#27399A", pill:"Susun perintah", slack:1,
    icon:function(){ return W('<rect x="8" y="36" width="24" height="28" rx="6" fill="#fff"/><rect x="38" y="36" width="24" height="28" rx="6" fill="#FBD75B"/><rect x="68" y="36" width="24" height="28" rx="6" fill="#fff"/><path d="M20 30v-8h60v8" fill="none" stroke="#fff" stroke-width="5"/>'); },
    stages:[ { desc:"Petak 3 × 3, jalan pendek", n:3, len:[2, 3], rocks:0 }, { desc:"Petak 4 × 4, ada belokan", n:4, len:[3, 5], rocks:2 }, { desc:"Petak 5 × 5, banyak batu", n:5, len:[5, 7], rocks:5 }, { desc:"Petak 6 × 6, jalan panjang", n:6, len:[7, 10], rocks:9 } ],
    start:function(){
      var st = this.stages[SM.state.stage], field = SM.field, n = st.n, P, prog, running;
      field.classList.add("code");
      function gen(){
        // jalan acak tanpa menginjak petak yang sama, lalu batu ditaruh di luar jalan itu
        for (var tries = 0; tries < 60; tries++){
          var want = pick(range(st.len[0], st.len[1])), at = [pick(range(0, n - 1)), pick(range(0, n - 1))], used = {}, path = "", start = at.slice();
          used[at.join(",")] = 1;
          while (path.length < want){
            var opts = Object.keys(DIR).filter(function(d){ var q = [at[0] + DIR[d][0], at[1] + DIR[d][1]]; return q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !used[q.join(",")]; });
            if (!opts.length) break;
            var d = pick(opts); at = [at[0] + DIR[d][0], at[1] + DIR[d][1]]; used[at.join(",")] = 1; path += d;
          }
          if (path.length < st.len[0]) continue;
          var free = [], r, c;
          for (r = 0; r < n; r++) for (c = 0; c < n; c++) if (!used[r + "," + c]) free.push(r + "," + c);
          var rocks = {}; shuffle(free).slice(0, st.rocks).forEach(function(k){ rocks[k] = 1; });
          return { start:start, goal:at, rocks:rocks, sol:path };
        }
        return { start:[0, 0], goal:[0, 1], rocks:{}, sol:"R" };
      }
      function grid(pos){
        var s = "", r, c;
        for (r = 0; r < n; r++) for (c = 0; c < n; c++){
          s += '<rect x="' + (c * 10 + 0.4) + '" y="' + (r * 10 + 0.4) + '" width="9.2" height="9.2" rx="1.6" fill="' + ((r + c) % 2 ? "#E7ECFB" : "#F5F7FF") + '"/>';
          if (P.rocks[r + "," + c]) s += '<path d="M' + (c * 10 + 2) + ' ' + (r * 10 + 8) + 'q-1-5 3-6 3-1 4 2 2 1 1 4z" fill="#8B90A2"/>';
        }
        s += '<svg x="' + (P.goal[1] * 10 + 1.2) + '" y="' + (P.goal[0] * 10 + 1.2) + '" width="7.6" height="7.6" viewBox="0 0 100 100">' + SM.FISH.replace(/^<svg[^>]*>|<\/svg>$/g, "") + '</svg>';
        s += '<svg id="cdMars" x="' + (pos[1] * 10 + 1) + '" y="' + (pos[0] * 10 + 1.4) + '" width="8" height="7" viewBox="8 4 114 100"><use href="#mars" width="130" height="150"/></svg>';
        var sc = $("scene");
        sc.innerHTML = '<svg class="code-grid" viewBox="0 0 ' + n * 10 + ' ' + n * 10 + '" role="img" aria-label="Petak jalan Mars">' + s + '</svg>'; sc.hidden = false;
      }
      function strip(active){
        var max = P.sol.length + 3, h = "";
        for (var i = 0; i < max; i++) h += '<i class="' + (i < prog.length ? "set" : "") + (i === active ? " now" : "") + '">' + (i < prog.length ? arrow(prog[i]) : "") + '</i>';
        $("cdStrip").innerHTML = h;
      }
      function run(){
        if (running || SM.state.locked) return;
        if (!prog.length){ SM.setNote("Tambahkan panah dulu."); return; }
        running = true;
        var pos = P.start.slice(), i = 0;
        (function step(){
          if (i >= prog.length){ fail("Belum sampai ke ikan. Tambah atau ganti perintahnya."); return; }
          strip(i);
          var d = DIR[prog[i]], q = [pos[0] + d[0], pos[1] + d[1]];
          if (q[0] < 0 || q[1] < 0 || q[0] >= n || q[1] >= n || P.rocks[q.join(",")]){ fail("Aduh, Mars menabrak di langkah ke-" + (i + 1) + ". Perbaiki perintahnya."); return; }
          pos = q; grid(pos); SM.tone(520 + i * 30, 0, 0.1, "sine", 0.2); i++;
          if (pos[0] === P.goal[0] && pos[1] === P.goal[1]){
            running = false;
            SM.modeDone(SM.withName(pick(SM.PRAISE)) + " Perintahmu berhasil, " + i + " langkah.", null, next);
            return;
          }
          SM.later(step, SM.FAST ? 60 : 430);
        })();
        function fail(msg){
          SM.state.missRound++; SM.soundTry(); SM.setNote(msg); SM.speak(msg, "soft");
          SM.later(function(){ running = false; grid(P.start); strip(-1); }, SM.FAST ? 120 : 900);
        }
      }
      function next(){
        P = gen(); prog = []; running = false;
        field.innerHTML = '<div class="cd-strip" id="cdStrip" aria-label="Urutan perintah"></div><div class="cd-pad" id="cdPad"></div><div class="k-btns"><button class="p-btn" id="cdUndo">Hapus satu</button><button class="p-btn go" id="cdRun">Jalan!</button></div>';
        field.dataset.solution = P.sol;
        ["L", "U", "D", "R"].forEach(function(d){
          var b = document.createElement("button");
          b.className = "cd-key"; b.id = "cd-" + d; b.innerHTML = arrow(d); b.setAttribute("aria-label", "Panah ke " + DIR_NAME[d]);
          b.addEventListener("pointerdown", function(e){
            e.preventDefault();
            if (running || SM.state.locked) return;
            if (prog.length >= P.sol.length + 3){ SM.soundTry(); SM.setNote("Perintahnya sudah penuh. Hapus satu dulu."); return; }
            prog.push(d); SM.tone(600, 0, 0.07, "sine", 0.18); strip(-1);
          });
          $("cdPad").appendChild(b);
        });
        $("cdUndo").addEventListener("click", function(){ if (running) return; prog.pop(); strip(-1); });
        $("cdRun").addEventListener("click", run);
        grid(P.start); strip(-1);
        SM.modePrompt("koding", "susun panah, lalu Jalan", "Susun panah supaya Mars sampai ke ikan, lalu tekan Jalan.", "Main robot-robotan: anak memberi perintah maju, kiri, kanan, dan orang tua bergerak mengikutinya.");
      }
      next();
    }
  });

  // ============================ Petualangan ============================
  // ---------- Cerita Mars: cerita pendek dengan pilihan ----------
  function art(){ return Array.prototype.slice.call(arguments).join(""); }
  function hero(){ return '<svg viewBox="0 0 130 150" aria-hidden="true">' + SM.heroInner() + '</svg>'; }
  function stories(){
    var cat = function(i){ return SM.catHead(SM.CATS[i]); }, F = function(f){ return SM.fruitSVG(f, false); };
    return [
      { title:"Balon yang Kabur", pages:[
        { text:"Pagi ini Mars melihat balon oranye terbang tinggi. Mars mau mengejarnya. Naik apa, ya?", art:art(hero(), SM.balloonSVG(C.oranye)),
          choices:[["Terbang dengan jubah", hero(), "Wus! Mars melesat dengan jubahnya."], ["Naik balon biru", SM.balloonSVG(C.biru), "Mars naik balon biru, pelan-pelan ke atas."]] },
        { text:"Di langit ada awan gelap menghalangi jalan. Apa yang Mars lakukan?", art:art(SM.STORM, hero()),
          choices:[["Memutar lewat samping", SM.wrap('<path d="M20 70Q50 10 80 70" fill="none" stroke="#2F6FE0" stroke-width="10" stroke-linecap="round"/><path d="M80 70l-16-4 12-12z" fill="#2F6FE0"/>'), "Mars memutar jauh-jauh. Aman!"], ["Menunggu awannya lewat", SM.STORM, "Mars menunggu dengan sabar sampai langit cerah."]] },
        { text:"Balonnya tersangkut di pohon. Di bawahnya Oyen menangis. Itu balon milik Oyen!", art:art(cat(0), SM.balloonSVG(C.oranye)),
          choices:[["Ambilkan balonnya", SM.balloonSVG(C.oranye), "Mars terbang ke dahan dan mengambil balonnya."], ["Peluk Oyen dulu", cat(0), "Mars memeluk Oyen. Tangisnya berhenti."]] },
        { text:"Oyen lapar setelah menangis. Mars membawa bekal. Beri apa, ya?", art:art(cat(0), hero()),
          choices:[["Jeruk", F("jeruk"), "Oyen makan jeruk. Manis dan segar!"], ["Ikan", SM.FISH, "Oyen makan ikan. Nyam, nyam!"]] },
        { text:"Hari mulai sore. Bagaimana mereka pulang?", art:art(hero(), cat(0)),
          choices:[["Terbang bersama", hero(), "Oyen naik ke punggung Mars. Mereka terbang pulang."], ["Jalan sambil bernyanyi", cat(0), "Mereka berjalan pulang sambil bernyanyi."]] }
      ] },
      { title:"Kejutan untuk Mochi", pages:[
        { text:"Hari ini Mochi ulang tahun. Mars mau membuat kejutan. Mulai dari mana?", art:art(hero(), cat(1)),
          choices:[["Menghias dengan balon", SM.balloonSVG(C.merah), "Mars meniup banyak balon warna-warni."], ["Menyiapkan makanan", F("stroberi"), "Mars menata buah di atas meja."]] },
        { text:"Meja pesta perlu buah. Buah apa yang ditaruh di tengah?", art:art(F("apel"), F("pisang")),
          choices:[["Stroberi", F("stroberi"), "Stroberi merah di tengah meja. Cantik!"], ["Anggur", F("anggur"), "Anggur ungu di tengah meja. Cantik!"]] },
        { text:"Saatnya memanggil teman. Siapa yang Mars jemput lebih dulu?", art:art(hero()),
          choices:[["Nori", cat(2), "Nori datang membawa pita."], ["Kiko", cat(3), "Kiko datang membawa topi pesta."]] },
        { text:"Mochi hampir tiba! Apa yang mereka teriakkan nanti?", art:art(cat(2), cat(3), hero()),
          choices:[["Kejutan!", SM.shapeSVG("bintang", C.kuning, true), "Kejutan! Mochi melompat kaget, lalu tertawa."], ["Selamat ulang tahun!", SM.shapeSVG("hati", C.merah, true), "Selamat ulang tahun! Mochi tersenyum lebar."]] },
        { text:"Pesta hampir selesai. Hadiah apa untuk Mochi?", art:art(cat(1), hero()),
          choices:[["Bola", SM.ballSVG(C.oranye), "Mochi langsung mengejar bolanya."], ["Bebek karet", SM.wrap(SM.duck(C.kuning)), "Mochi membawa bebeknya ke bak mandi."]] }
      ] },
      { title:"Taman yang Kering", pages:[
        { text:"Tanaman di taman Mars layu. Sudah lama tidak hujan. Apa yang Mars lakukan?", art:art(hero(), SM.wrap('<path d="M50 90V50" stroke="#8A5A2B" stroke-width="6"/><path d="M50 60q-20 4-24 22M50 56q20 4 24 22" fill="none" stroke="#B8A04A" stroke-width="6" stroke-linecap="round"/>')),
          choices:[["Menyiram dengan air", SM.thingHTML("keran"), "Mars menyiram tanamannya satu per satu."], ["Meminta tolong teman", SM.catHead(SM.CATS[4]), "Bulan datang membantu membawa ember."]] },
        { text:"Tanahnya masih kosong di sudut taman. Mars mau menanam. Biji apa?", art:art(F("jeruk"), F("apel")),
          choices:[["Biji jeruk", F("jeruk"), "Biji jeruk masuk ke tanah. Tumbuhlah!"], ["Biji apel", F("apel"), "Biji apel masuk ke tanah. Tumbuhlah!"]] },
        { text:"Ada kupu-kupu dan nyamuk terbang di taman. Mars harus hati-hati.", art:art(SM.wrap(SM.butterfly(C.ungu)), SM.wrap(SM.BUG)),
          choices:[["Biarkan kupu-kupu hinggap", SM.wrap(SM.butterfly(C.oranye)), "Kupu-kupu hinggap di bunga. Indah sekali."], ["Usir nyamuknya", SM.wrap(SM.BUG), "Mars mengibaskan jubahnya. Nyamuk pergi!"]] },
        { text:"Beberapa hari kemudian, pohonnya berbuah. Buahnya untuk siapa?", art:art(F("jeruk"), hero()),
          choices:[["Dibagi dengan teman", SM.catHead(SM.CATS[5]), "Semua teman dapat satu. Mereka senang."], ["Dibuat jus", SM.thingHTML("gelas"), "Mars membuat jus untuk semua."]] },
        { text:"Taman sudah hijau lagi. Mars lelah tapi senang. Sekarang waktunya...", art:art(hero()),
          choices:[["Mandi", SM.thingHTML("sabun"), "Mars mandi sampai bersih dan wangi."], ["Tidur siang", SM.wrap('<path d="M66 12a40 40 0 1 0 22 62A34 34 0 0 1 66 12z" fill="#6A4BE0"/>'), "Mars tidur siang di bawah pohon."]] }
      ] }
    ];
  }
  register("cerita", {
    title:"Cerita Mars", age:"3–8 tahun", brand:"#D6336C", deep:"#A51E4F", pill:"Cerita", slack:99,
    icon:function(){ return W('<path d="M50 24C38 14 22 14 10 20v60c12-6 28-6 40 4 12-10 28-10 40-4V20c-12-6-28-6-40 4z" fill="#fff"/><path d="M50 40l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#FBD75B"/>'); },
    stages:[ { desc:"Cerita dengan dua pilihan" }, { desc:"Cerita dengan dua pilihan" }, { desc:"Cerita dengan dua pilihan" }, { desc:"Cerita dengan dua pilihan" } ],
    start:function(){
      var field = SM.field, all = stories(), story = all[SM.state.round % all.length], i = 0;
      field.classList.add("story");
      function page(){
        var pg = story.pages[i], sc = $("scene");
        sc.innerHTML = '<div class="story-box"><div class="story-art">' + pg.art + '</div><p>' + esc(pg.text) + '</p></div>'; sc.hidden = false;
        field.innerHTML = "";
        pg.choices.forEach(function(ch, k){
          var b = document.createElement("button");
          b.className = "choice"; b.id = "choice-" + k; b.innerHTML = ch[1] + '<span>' + esc(ch[0]) + '</span>';
          b.addEventListener("click", function(){
            if (SM.state.locked) return;
            b.classList.add("picked"); i++;
            SM.modeDone(ch[2], ch[2], page);
          });
          field.appendChild(b);
        });
        SM.modePrompt("cerita", story.title, pg.text, "Minta anak menceritakan ulang: apa yang terjadi, dan apa pilihannya tadi?");
      }
      page();
    }
  });

  // ---------- Peta Petualangan ----------
  var ISLANDS = [["Pulau Jeruk", "#FF8A1F", "#FFD9A8"], ["Pulau Ombak", "#2F6FE0", "#BFE3FF"], ["Pulau Bintang", "#5F3DC4", "#D9CCFF"], ["Pulau Hutan", "#2B8A3E", "#CFEBC0"], ["Pulau Salju", "#12B5A6", "#E4F7F4"]];
  var NODES = 10, HOME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M6 10v9h4.5v-5h3v5H18v-9" fill="none" stroke="#221A52" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $("fx").insertAdjacentHTML("beforebegin",
    '<section class="screen" id="map"><div class="top"><button class="home" id="mapBack" aria-label="Kembali ke menu">' + HOME_ICON + '</button><span class="room-title" id="mapTitle"></span><div class="spacer"></div></div>' +
    '<div class="map-body" id="mapBody"></div><button class="h-play" id="mapGo"></button></section>');
  function progress(){ var v = parseInt(SM.load("mars-peta"), 10); return (v >= 0 && v < 1000000) ? v : 0; }
  // Urutan game tiap pulau diacak dengan benih tetap, supaya peta tidak berubah-ubah setiap dibuka.
  function seeded(list, seed){
    var a = list.slice(), s = seed * 9301 + 49297;
    for (var i = a.length - 1; i > 0; i--){ s = (s * 9301 + 49297) % 233280; var j = Math.floor(s / 233280 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function gameAt(p){
    var list = SM.levelList(), island = Math.floor(p / NODES);
    return seeded(list, island + 1)[(p % NODES) % list.length];
  }
  var justMoved = false;
  function drawMap(){
    var p = progress(), island = Math.floor(p / NODES), at = p % NODES, isl = ISLANDS[island % ISLANDS.length], body = $("mapBody");
    $("map").style.background = isl[1]; body.style.backgroundColor = isl[2];
    $("mapTitle").textContent = isl[0] + " · pulau ke-" + (island + 1);
    var h = '<svg class="map-path" viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true"><path d="';
    var pts = [];
    for (var i = 0; i < NODES; i++) pts.push([i % 2 ? 72 : 28, 138 - i * 14]);
    h += pts.map(function(q, k){ return (k ? "L" : "M") + q[0] + " " + q[1]; }).join("") + '" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 9"/></svg>';
    body.innerHTML = h;
    pts.forEach(function(q, k){
      var b = document.createElement("button"), id = gameAt(island * NODES + k), g = SM.GAMES[id];
      b.className = "node" + (k < at ? " done" : k === at ? " now" : " locked"); b.id = "node-" + k;
      b.style.left = q[0] + "%"; b.style.top = (q[1] / 150 * 100) + "%";
      b.innerHTML = k < at ? W('<path d="M50 8l12.3 26.6 29.1 3.5-21.5 19.9 5.7 28.7L50 72.4 24.4 86.7l5.7-28.7L8.6 38.1l29.1-3.5z" fill="#FFC21A"/>') : k === at ? g.icon() : '<b>' + (k + 1) + '</b>';
      b.setAttribute("aria-label", k < at ? "Selesai: " + g.title : k === at ? "Main sekarang: " + g.title : "Terkunci");
      if (k <= at) b.addEventListener("click", function(){ SM.initAudio(); SM.startGame(id, false, k === at); });
      else b.disabled = true;
      body.appendChild(b);
    });
    var mars = document.createElement("div");
    mars.className = "map-mars"; mars.id = "mapMars"; mars.innerHTML = hero();
    var from = justMoved && at > 0 ? pts[at - 1] : pts[at];
    mars.style.left = from[0] + "%"; mars.style.top = (from[1] / 150 * 100) + "%";
    body.appendChild(mars);
    if (justMoved && at > 0) setTimeout(function(){ mars.style.left = pts[at][0] + "%"; mars.style.top = (pts[at][1] / 150 * 100) + "%"; }, 60);
    var cur = SM.GAMES[gameAt(p)];
    $("mapGo").innerHTML = 'Main: ' + esc(cur.title) + '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></i>';
    if (justMoved){
      if (at === 0 && p > 0){ SM.confetti(60); SM.soundWin(); SM.speak("Pulau baru! Selamat datang di " + isl[0] + ".", "cheer"); }
      else SM.speak("Berikutnya, " + cur.title + ".", "ask");
    }
    justMoved = false;
  }
  window.SMMap = {
    open:function(){ SM.show("map"); drawMap(); },
    advance:function(){ SM.save("mars-peta", String(progress() + 1)); justMoved = true; },
    progress:progress
  };
  $("mapBack").addEventListener("click", function(){ SM.goMenu(); });
  $("mapGo").addEventListener("click", function(){ SM.initAudio(); SM.startGame(gameAt(progress()), false, true); });
  register("peta", {
    title:"Peta Petualangan", sub:"Ikuti jalannya", brand:"#FF8A1F", deep:"#C2610C", place:true,
    icon:function(){ return W('<path d="M10 22l26-10 28 10 26-10v66l-26 10-28-10-26 10z" fill="#fff"/><path d="M36 12v66M64 22v66" stroke="#FF8A1F" stroke-width="4"/><circle cx="50" cy="46" r="8" fill="#E5352B"/>'); },
    open:function(){ window.SMMap.open(); }
  });

  SM.refresh();
})();
