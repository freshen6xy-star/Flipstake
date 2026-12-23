/* Module: Equipment (buy, equip on a team hero, upgrade) */
(function(R){
  var F = window.FLIP, slot = "weapon";
  R.register({ id:"gear", title:"Equipment", icon:"🗡️",
    render:function(){
      var S = R.S, h = '<p class="note">' + Object.keys(S.gear).length + '/50 collected</p>' + R.chips("slot", R.SLOTS.map(function(s){ return [s[0], s[1]]; }), slot);
      Object.keys(R.GEAR).filter(function(id){ return R.GEAR[id].slot === slot; }).forEach(function(id){
        var g = R.GEAR[id], lv = S.gear[id], price = R.GEAR_PRICE[g.rank], up = Math.floor(price * 0.3 * (lv || 1)), body = R.gearLine(id, lv) + '<br><span class="note">+' + (lv ? R.gearPower(id) : g.power) + ' power' + (S.equip[id] ? ' · ' + R.HEROES[S.equip[id]].name + ' ke paas' : '') + '</span>';
        if (!lv) body += R.btn("buy:" + id, "Kharido · " + F.fmt(price) + " F", "sec", R.user().coins < price);
        else {
          body += R.btn("up:" + id, lv >= 15 ? "Max level" : "Upgrade · " + F.fmt(up) + " F", "", lv >= 15 || R.user().coins < up);
          S.team.forEach(function(hid){ if (S.equip[id] !== hid) body += R.btn("wear:" + id + ":" + hid, "Do: " + R.HEROES[hid].name, "sec"); });
          if (S.equip[id]) body += R.btn("off:" + id, "Utaaro", "sec");
        }
        h += R.card(body, R.RANK_COLOR[g.rank]);
      });
      return h;
    },
    act:function(k, id, hid){
      var S = R.S;
      if (k === "slot"){ slot = id; return; }
      if (k === "buy"){ if (S.gear[id] || !R.spend(R.GEAR_PRICE[R.GEAR[id].rank], "Gear " + R.GEAR[id].name)) return; S.gear[id] = 1; }
      else if (k === "up"){ var lv = S.gear[id]; if (!lv || lv >= 15 || !R.spend(Math.floor(R.GEAR_PRICE[R.GEAR[id].rank] * 0.3 * lv), "Gear upgrade")) return; S.gear[id]++; }
      else if (k === "wear"){
        if (!S.gear[id] || !S.heroes[hid]) return;
        Object.keys(S.equip).forEach(function(g){ if (S.equip[g] === hid && R.GEAR[g].slot === R.GEAR[id].slot) delete S.equip[g]; });
        S.equip[id] = hid;
      } else if (k === "off") delete S.equip[id];
      R.save();
    }
  });
})(window.RPG);
