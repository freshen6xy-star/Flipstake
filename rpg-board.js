/* Module: Leaderboard, then start the Arena */
(function(R){
  var F = window.FLIP, by = "level", rows = [];
  R.register({ id:"board", title:"Leaderboard", icon:"🏆",
    enter:function(){
      rows = []; R.save(); var c = R.cloud(); if (!c) return;
      c.db.ref("board").orderByChild("level").limitToLast(50).once("value").then(function(sn){ sn.forEach(function(x){ rows.push(x.val()); }); R.draw(); })
        .catch(function(){ R.note = "Leaderboard ke liye Firebase rules add karo."; R.draw(); });
    },
    render:function(){
      var list = R.cloud() ? rows.slice() : [{ name:R.name(), level:R.level(), coins:R.user().coins, power:R.teamPower(), title:R.S.title, ring:R.S.ring }];
      list.sort(function(a, b){ return (b[by] || 0) - (a[by] || 0); });
      return R.chips("by", [["level","Level"],["power","Power"],["coins","Coins"]], by) + R.card(list.slice(0, 20).map(function(r, i){
        var ring = (R.RINGS[r.ring || ""] || {}).icon || "", title = r.title && R.TITLES[r.title] ? " · " + R.TITLES[r.title].name : "";
        return '<div style="padding:7px 0">' + (i + 1) + ". " + ring + " <b>" + F.esc(r.name) + "</b>" + title + '<br><span class="note">Lv ' + Number(r.level || 1) + " · Power " + Number(r.power || 0) + " · " + F.fmt(r.coins) + " F</span></div>";
      }).join("") || "Loading...");
    },
    act:function(k, a){ if (k === "by") by = a; }
  });
  R.boot();
})(window.RPG);
