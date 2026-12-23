/* Module: Characters (summon, recruit, upgrade) and Team selection */
(function(R){
  var F = window.FLIP, rank = 0;
  var rankTabs = R.RANKS.map(function(r, i){ return [i, r]; });
  R.addHero = function(id){
    if (!R.S.heroes[id]){ R.S.heroes[id] = 1; return "Naya character: " + R.HEROES[id].name; }
    if (R.S.heroes[id] < 20){ R.S.heroes[id]++; return R.HEROES[id].name + " duplicate: Level up!"; }
    var back = Math.floor(R.HERO_PRICE[R.HEROES[id].rank] / 4); R.pay(back, "Duplicate refund"); return "Max level: +" + back + " F refund";
  };
  R.register({ id:"heroes", title:"Characters", icon:"🧙",
    render:function(){
      var S = R.S, h = R.card('<b>Summon Gate</b><p class="note">E 45% · D 25% · C 15% · B 9% · A 4% · S 1.5% · SS 0.5%</p>' + R.btn("summon", "Summon · 400 F", "gold", R.user().coins < 400));
      h += '<p class="note">' + Object.keys(S.heroes).length + '/50 collected</p>' + R.chips("rank", rankTabs, rank);
      Object.keys(R.HEROES).filter(function(id){ return R.HEROES[id].rank === rank; }).forEach(function(id){
        var lv = S.heroes[id], price = R.HERO_PRICE[rank], up = Math.floor(price * 0.25 * (lv || 1));
        h += R.card(R.heroLine(id, lv) + '<br><span class="note">Power ' + (lv ? R.heroPower(id) : R.HEROES[id].power) + '</span>' +
          (lv ? R.btn("up:" + id, lv >= 20 ? "Max level" : "Upgrade · " + F.fmt(up) + " F", "", lv >= 20 || R.user().coins < up)
              : R.btn("get:" + id, "Recruit · " + F.fmt(price) + " F", "sec", R.user().coins < price)), R.RANK_COLOR[rank]);
      });
      return h;
    },
    act:function(k, id){
      if (k === "rank"){ rank = Number(id); return; }
      if (k === "summon"){
        if (!R.spend(400, "Summon")) return;
        var roll = Math.random() * 100, cut = [45,70,85,94,98,99.5,100], r = 0; while (roll >= cut[r]) r++;
        var pool = Object.keys(R.HEROES).filter(function(x){ return R.HEROES[x].rank === r; });
        R.msg = "[" + R.RANKS[r] + "] " + R.addHero(pool[R.rnd(pool.length)]); F.playSFX("cashout");
      } else if (k === "get"){
        if (R.S.heroes[id] || !R.spend(R.HERO_PRICE[R.HEROES[id].rank], "Recruit " + R.HEROES[id].name)) return;
        R.msg = R.addHero(id);
      } else if (k === "up"){
        var lv = R.S.heroes[id]; if (!lv || lv >= 20 || !R.spend(Math.floor(R.HERO_PRICE[R.HEROES[id].rank] * 0.25 * lv), "Hero upgrade")) return;
        R.S.heroes[id]++;
      }
      R.save();
    }
  });
  R.register({ id:"team", title:"Team Select", icon:"👥",
    render:function(){
      var S = R.S, h = R.card('<b>Team ' + S.team.length + '/3</b><br>' + (S.team.map(function(id){ return R.HEROES[id].icon + " " + R.HEROES[id].name; }).join("<br>") || "Khaali"));
      Object.keys(S.heroes).sort(function(a, b){ return R.heroPower(b) - R.heroPower(a); }).forEach(function(id){
        var on = S.team.indexOf(id) >= 0;
        h += R.card(R.heroLine(id, S.heroes[id]) + '<br><span class="note">Power ' + R.heroPower(id) + '</span>' + R.btn("pick:" + id, on ? "Team se nikaalo" : "Team me lo", on ? "sec" : "", !on && S.team.length >= 3));
      });
      return h;
    },
    act:function(k, id){
      var t = R.S.team, i = t.indexOf(id);
      if (k !== "pick" || !R.S.heroes[id]) return;
      if (i >= 0) t.splice(i, 1); else if (t.length < 3) t.push(id);
      R.save();
    }
  });
})(window.RPG);
