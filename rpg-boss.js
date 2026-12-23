/* Module: Boss Gates, 7 ranks */
(function(R){
  var F = window.FLIP, rank = 0, log = [];
  function unlocked(r){ return r === 0 || R.BOSSES.every(function(b, i){ return b.rank !== r - 1 || R.S.cleared.indexOf(i) >= 0; }); }
  R.register({ id:"boss", title:"Boss Gates", icon:"👹",
    enter:function(){ log = []; },
    render:function(){
      var h = R.chips("rank", R.RANKS.map(function(r, i){ return [i, (unlocked(i) ? "" : "🔒 ") + r]; }), rank);
      if (log.length) h += R.card(log.join("<br>"));
      if (!unlocked(rank)) return h + R.card("Pehle " + R.RANKS[rank - 1] + " rank ke teeno boss harao.");
      R.BOSSES.forEach(function(b, i){
        if (b.rank !== rank) return;
        var first = R.S.cleared.indexOf(i) < 0;
        h += R.card('👹 ' + R.badge(rank) + ' <b>' + b.name + '</b>' + (first ? '' : ' ✅') + '<br><span class="note">Power ' + b.power + ' · Aapki team ' + R.teamPower() + ' · Reward ' + F.fmt(R.BOSS_REWARD[rank] * (first ? 3 : 1)) + ' F</span>' + R.btn("fight:" + i, "⚔️ Fight", "", !R.S.team.length), R.RANK_COLOR[rank]);
      });
      return h;
    },
    act:function(k, id){
      if (k === "rank"){ rank = Number(id); log = []; return; }
      var i = Number(id), b = R.BOSSES[i];
      if (k !== "fight" || !b || !unlocked(b.rank) || !R.S.team.length) return;
      var mine = R.teamPower(), myHp = mine * 5, hp = b.power * 5, round = 0;
      log = [];
      while (myHp > 0 && hp > 0 && round < 40){
        round++;
        var a = Math.round(mine * (0.8 + Math.random() * 0.4)); hp -= a;
        var d = hp > 0 ? Math.round(b.power * (0.8 + Math.random() * 0.4)) : 0; myHp -= d;
        if (round <= 6) log.push("Round " + round + ": aap " + a + " · boss " + d);
      }
      if (hp <= 0){
        var first = R.S.cleared.indexOf(i) < 0, reward = R.BOSS_REWARD[b.rank] * (first ? 3 : 1);
        if (first) R.S.cleared.push(i);
        R.S.xp += (b.rank + 1) * 60; R.pay(reward, "Boss " + b.name);
        R.msg = b.name + " haar gaya! +" + reward + " F"; F.playSFX("cashout");
      } else R.msg = "Haar gaye. Team, levels ya equipment behtar karo.";
      R.save();
    }
  });
})(window.RPG);
