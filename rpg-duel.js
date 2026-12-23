/* Module: Duels with your team, against bots or players */
(function(R){
  var F = window.FLIP, mode = "bot", stake = 100, duels = [];
  function fight(a, b){ return a * (0.85 + Math.random() * 0.3) > b * (0.85 + Math.random() * 0.3); }
  function teamNames(){ return R.S.team.map(function(id){ return R.HEROES[id].name; }).join(", "); }
  R.register({ id:"duel", title:"Duels", icon:"⚔️",
    enter:function(){ R.list("duels", function(x){ duels = x; }); },
    render:function(){
      var coins = R.user().coins, h = R.chips("mode", [["bot","Bot Duel"],["player","Player Duel"]], mode);
      h += R.card('<b>Aapki team</b> · Power ' + R.teamPower() + '<br><span class="note">' + (teamNames() || "Pehle Team Select karo") + '</span>') + R.chips("stake", [[50,"50 F"],[100,"100 F"],[500,"500 F"],[1000,"1000 F"]], stake);
      var no = !R.S.team.length || coins < stake;
      if (mode === "bot") return h + R.card('<p class="note">Bot ki taaqat aapke aas paas hoti hai.</p>' + R.btn("bot", "Duel shuru · " + stake + " F", "gold", no));
      if (!R.cloud()) return h + R.card("Player duel ke liye account se login karo.");
      h += R.btn("new", "Challenge banao · " + stake + " F", "gold", no || R.pending);
      duels.filter(function(d){ return d.from === R.owner() || !d.by; }).forEach(function(d){
        var b = d.from !== R.owner() ? R.btn("accept:" + d.id, "Accept · " + d.stake + " F", "", R.pending || !R.S.team.length || coins < d.stake) : d.by ? R.btn("claim:" + d.id, "Result dekho", "gold") : R.btn("cancel:" + d.id, "Cancel", "sec");
        h += R.card('<b>' + F.esc(d.name) + '</b> · ' + Number(d.stake) + ' F<br><span class="note">Team power ' + Number(d.power) + ' · ' + F.esc(d.team || "") + '</span>' + b);
      });
      return h;
    },
    act:function(k, id){
      if (k === "mode"){ mode = id; if (id === "player") this.enter(); return; }
      if (k === "stake"){ stake = Number(id); return; }
      var coins = R.user().coins;
      if (k === "bot"){
        if (!R.S.team.length || coins < stake) return;
        var mine = R.teamPower(), bot = Math.round(mine * (0.8 + Math.random() * 0.45)), win = fight(mine, bot);
        R.S.xp += win ? 60 : 20; R.pay(win ? stake : -stake, "Bot duel");
        R.msg = (win ? "Jeet gaye! +" : "Haar gaye, -") + stake + " F (bot power " + bot + ")"; R.save(); return;
      }
      var c = R.cloud(); if (!c) return;
      if (k === "new"){
        if (!R.S.team.length || coins < stake) return;
        var rec = { from:R.owner(), name:R.name(), power:R.teamPower(), team:teamNames(), stake:stake, ts:Date.now() }, me = R.owner(), self = this;
        R.pending = true;
        c.db.ref("duels").push(rec).then(function(){ R.pending = false; if (R.owner() !== me) return; R.pay(-rec.stake, "Duel challenge"); R.msg = "Challenge ban gaya."; R.save(); self.enter(); R.draw(); })
          .catch(function(){ R.pending = false; R.msg = "Challenge nahi bana. Rules check karo."; R.draw(); });
        return;
      }
      var d = duels.filter(function(x){ return x.id === id; })[0]; if (!d) return;
      var path = "duels/" + id, got = null;
      if (k === "accept"){
        if (coins < d.stake || !R.S.team.length) return;
        var won = fight(R.teamPower(), d.power);
        R.shared(path, function(x){ if (x === null) return x; if (x.by) return; x.by = R.owner(); x.byName = R.name(); x.win = won; return x; }, function(v){
          if (!v){ R.msg = "Ye challenge ab nahi hai."; return; }
          R.S.xp += won ? 80 : 30; R.pay(won ? v.stake : -v.stake, "Player duel");
          R.msg = won ? "Aapne " + v.name + " ko hara diya! +" + v.stake + " F" : v.name + " jeet gaya. -" + v.stake + " F";
        }, "Ye challenge kisi aur ne le liya.");
      } else if (k === "cancel"){
        R.shared(path, function(x){ if (x === null) return x; if (x.by) return; got = x; return null; }, function(){ if (got){ R.pay(got.stake, "Duel cancel"); R.msg = "Coins wapas."; } }, "Duel ho chuka hai.");
      } else if (k === "claim"){
        R.shared(path, function(x){ if (x === null) return x; if (x.claimed) return; x.claimed = true; got = x; return x; }, function(v){
          if (!v || !got) return;
          if (got.win){ R.S.xp += 30; R.msg = got.byName + " ne aapko hara diya."; }
          else { R.S.xp += 80; R.pay(got.stake * 2, "Duel jeet"); R.msg = "Jeet gaye! +" + got.stake * 2 + " F"; }
          c.db.ref(path).remove().catch(function(){});
        }, "Pehle hi claim ho chuka hai.");
      }
    }
  });
})(window.RPG);
