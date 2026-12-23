/* Module: Flex Shop (themes, titles, rings) */
(function(R){
  var F = window.FLIP, tab = "theme";
  var KINDS = { theme:["themes", R.THEMES], title:["titles", R.TITLES], ring:["rings", R.RINGS] };
  R.register({ id:"flex", title:"Flex Shop", icon:"💍",
    render:function(){
      var set = KINDS[tab][1], own = R.S[KINDS[tab][0]], h = R.chips("tab", [["theme","Themes"],["title","Titles"],["ring","Rings"]], tab);
      Object.keys(set).forEach(function(k){
        var it = set[k], has = own.indexOf(k) >= 0, on = R.S[tab] === k;
        h += R.card((it.icon ? it.icon + " " : "") + '<b>' + it.name + '</b>' + (on ? " ✅" : "") +
          (has ? R.btn("use:" + k, on ? "Laga hua hai" : "Lagao", "sec", on) : R.btn("buy:" + k, "Kharido · " + F.fmt(it.cost) + " F", "gold", R.user().coins < it.cost)));
      });
      return h;
    },
    act:function(k, id){
      if (k === "tab"){ tab = id; return; }
      id = id || "";
      var set = KINDS[tab][1], own = R.S[KINDS[tab][0]]; if (!set[id]) return;
      if (k === "buy"){ if (own.indexOf(id) >= 0 || !R.spend(set[id].cost, "Flex " + set[id].name)) return; own.push(id); }
      if (own.indexOf(id) >= 0) R.S[tab] = id;
      R.applyTheme(); R.save();
    }
  });
})(window.RPG);
