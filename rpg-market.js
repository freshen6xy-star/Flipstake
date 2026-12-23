/* Module: Trading market for characters and equipment between players */
(function(R){
  var F = window.FLIP, tab = "buy", offers = [], mult = 1;
  // An offer's item is "h:<id>:<level>" or "g:<id>:<level>"
  function parse(s){ var p = String(s).split(":"), set = p[0] === "h" ? R.HEROES : p[0] === "g" ? R.GEAR : null; return set && set[p[1]] ? { kind:p[0], id:p[1], lv:Math.max(1, p[2] | 0), data:set[p[1]] } : null; }
  function line(it){ return it.kind === "h" ? R.heroLine(it.id, it.lv) : R.gearLine(it.id, it.lv); }
  function bag(kind){ return kind === "h" ? R.S.heroes : R.S.gear; }
  function price(it){ return Math.round((it.kind === "h" ? R.HERO_PRICE : R.GEAR_PRICE)[it.data.rank] * (1 + 0.2 * (it.lv - 1)) * mult); }
  function give(it){ bag(it.kind)[it.id] = it.lv; }
  function take(it){
    var S = R.S; delete bag(it.kind)[it.id];
    if (it.kind === "g") delete S.equip[it.id];
    else { S.team = S.team.filter(function(x){ return x !== it.id; }); Object.keys(S.equip).forEach(function(g){ if (S.equip[g] === it.id) delete S.equip[g]; }); }
  }
  R.register({ id:"market", title:"Trading Market", icon:"🤝",
    enter:function(){ R.list("market", function(x){ offers = x; }); },
    render:function(){
      if (!R.cloud()) return R.card("Trading ke liye account se login karo.");
      var h = R.chips("tab", [["buy","Kharido"],["sell","Becho"],["mine","Mere offers"]], tab);
      if (tab === "sell"){
        h += '<p class="note">Price chuno:</p>' + R.chips("mult", [[0.5,"Sasta"],[1,"Normal"],[2,"2x"],[5,"5x"]], mult);
        var all = Object.keys(R.S.heroes).map(function(id){ return parse("h:" + id + ":" + R.S.heroes[id]); }).concat(Object.keys(R.S.gear).map(function(id){ return parse("g:" + id + ":" + R.S.gear[id]); }));
        all.forEach(function(it){
          var last = it.kind === "h" && Object.keys(R.S.heroes).length < 2;
          h += R.card(line(it) + R.btn("list:" + it.kind + ":" + it.id, "Market me daalo · " + F.fmt(price(it)) + " F", "gold", last || R.pending));
        });
        return h;
      }
      var list = offers.filter(function(o){ return parse(o.item) && (tab === "mine" ? o.seller === R.owner() : o.seller !== R.owner() && !o.buyer); });
      list.forEach(function(o){
        var it = parse(o.item), have = !!bag(it.kind)[it.id], b;
        if (tab === "buy") b = R.btn("buy:" + o.id, have ? "Aapke paas hai" : "Kharido · " + F.fmt(o.price) + " F", "", have || R.pending || R.user().coins < o.price);
        else b = o.buyer ? R.btn("claim:" + o.id, "Bik gaya! " + F.fmt(o.price) + " F lo", "gold") : R.btn("cancel:" + o.id, "Wapas lo", "sec");
        h += R.card(line(it) + '<br><span class="note">Seller: ' + F.esc(o.name) + '</span>' + b);
      });
      return h + (list.length ? "" : R.card("Abhi koi offer nahi."));
    },
    act:function(k, a, b){
      if (k === "tab"){ tab = a; this.enter(); return; }
      if (k === "mult"){ mult = Number(a); return; }
      var c = R.cloud(); if (!c) return;
      if (k === "list"){
        var lv = bag(a)[b]; if (!lv || (a === "h" && Object.keys(R.S.heroes).length < 2)) return;
        var it = parse(a + ":" + b + ":" + lv), me = R.owner(), self = this, amount = price(it);
        take(it); R.save(); R.pending = true;
        c.db.ref("market").push({ seller:me, name:R.name(), item:a + ":" + b + ":" + lv, price:amount, ts:Date.now() })
          .then(function(){ R.pending = false; R.msg = it.data.name + " market me hai."; self.enter(); R.draw(); })
          .catch(function(){ R.pending = false; if (R.owner() !== me) return; give(it); R.save(); R.msg = "Market me nahi gaya. Rules check karo."; R.draw(); });
        return;
      }
      var o = offers.filter(function(x){ return x.id === a; })[0]; if (!o) return;
      var path = "market/" + a, got = null;
      if (k === "buy"){
        var item = parse(o.item); if (!item || bag(item.kind)[item.id] || R.user().coins < o.price) return;
        R.shared(path, function(x){ if (x === null) return x; if (x.buyer) return; x.buyer = R.owner(); return x; }, function(v){
          if (!v){ R.msg = "Ye offer ab nahi hai."; return; }
          give(item); R.pay(-v.price, "Market: " + item.data.name); R.msg = item.data.name + " mil gaya!";
        }, "Ye bik chuka hai.");
      } else if (k === "cancel"){
        R.shared(path, function(x){ if (x === null) return x; if (x.buyer) return; got = x; return null; }, function(){ var i = got && parse(got.item); if (i){ give(i); R.msg = "Offer wapas le liya."; } }, "Shayad bik chuka hai.");
      } else if (k === "claim"){
        R.shared(path, function(x){ if (x === null) return x; if (x.claimed) return; x.claimed = true; got = x; return x; }, function(v){
          if (v && got){ R.pay(got.price, "Market bikri"); R.msg = "+" + got.price + " F mile!"; c.db.ref(path).remove().catch(function(){}); }
        }, "Pehle hi claim ho chuka hai.");
      }
    }
  });
})(window.RPG);
