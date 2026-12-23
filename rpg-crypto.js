/* Module: Crypto trading with fake coins and fake prices */
(function(R){
  var F = window.FLIP, pick = "NOVA", STEP = 15000, FEE = 0.02;
  function noise(n){ var x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }
  // Price depends only on the clock, so every player sees the same market
  function price(sym, t){
    var k = Object.keys(R.CRYPTO).indexOf(sym) + 1, s = Math.floor(t / STEP);
    var wave = Math.sin(s / (23 + k * 7) + k) * 0.22 + Math.sin(s / (5 + k) + k * 3) * 0.1 + (noise(s * 7 + k * 1009) - 0.5) * 0.08;
    return Math.round(R.CRYPTO[sym].base * (1 + wave) * 100) / 100;
  }
  R.register({ id:"crypto", title:"Crypto (Fake)", icon:"📈",
    enter:function(){ clearInterval(R.timer); R.timer = setInterval(function(){ R.draw(); }, 5000); },
    render:function(){
      var now = Date.now(), p = price(pick, now), pts = [], i;
      for (i = 29; i >= 0; i--) pts.push(price(pick, now - i * STEP));
      var lo = Math.min.apply(null, pts), hi = Math.max.apply(null, pts);
      var line = pts.map(function(v, j){ return (j * 10) + "," + (90 - (v - lo) / ((hi - lo) || 1) * 80).toFixed(1); }).join(" ");
      var own = R.S.crypto[pick] || { qty:0, spent:0 }, value = own.qty * p;
      var h = R.chips("coin", Object.keys(R.CRYPTO).map(function(s){ return [s, s]; }), pick);
      h += R.card('<b>' + R.CRYPTO[pick].name + '</b> · ' + F.fmt(p) + ' F<svg viewBox="0 0 290 100" width="100%"><polyline fill="none" stroke="' + (p >= pts[0] ? "#22c55e" : "#f87171") + '" stroke-width="2" points="' + line + '"/></svg>' +
        '<span class="note">Aapke paas ' + own.qty + ' · Value ' + F.fmt(value) + ' F · P/L ' + F.fmt(value - own.spent) + ' F</span>');
      [1, 10].forEach(function(q){ h += R.btn("buy:" + q + ":" + p, "Kharido " + q, "", R.user().coins < Math.ceil(p * q * (1 + FEE))); });
      h += R.btn("sell:all:" + p, "Sab becho", "sec", !own.qty);
      return h + '<p class="note">Sab kuch nakli hai: coins, prices aur market. Har trade par 2% fee.</p>';
    },
    act:function(k, a){
      if (k === "coin"){ pick = a; return; }
      var p = price(pick, Date.now()), own = R.S.crypto[pick] || { qty:0, spent:0 };
      if (k === "buy"){
        var q = Number(a), cost = Math.ceil(p * q * (1 + FEE));
        if (!R.spend(cost, "Buy " + pick)) return;
        own.qty += q; own.spent += cost; R.msg = q + " " + pick + " kharide @ " + p;
      } else if (k === "sell"){
        if (!own.qty) return;
        var got = Math.floor(p * own.qty * (1 - FEE)); R.pay(got, "Sell " + pick); R.msg = "Becha: +" + got + " F"; own = { qty:0, spent:0 };
      }
      R.S.crypto[pick] = own; R.save();
    }
  });
})(window.RPG);
