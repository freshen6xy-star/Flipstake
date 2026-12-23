/* Flip RPG: saved state, shared UI, module registry */
(function(R){
  var F = window.FLIP, owner = null, current = null, stamp = 0;
  R.modules = []; R.S = null; R.msg = ""; R.note = ""; R.pending = false;
  R.register = function(m){ R.modules.push(m); };
  function fresh(){ return { heroes:{h0:1,h1:1,h2:1}, gear:{}, equip:{}, team:["h0","h1","h2"], xp:0, cleared:[], themes:["classic"], titles:[""], rings:[""], theme:"classic", title:"", ring:"", crypto:{}, ts:0 }; }
  function clean(v){
    var s = fresh(); if (!v || !v.heroes) return s;
    s.heroes = {}; Object.keys(v.heroes).forEach(function(id){ if (R.HEROES[id]) s.heroes[id] = Math.min(20, Math.max(1, v.heroes[id] | 0)); });
    if (!Object.keys(s.heroes).length) s.heroes = { h0:1 };
    Object.keys(v.gear || {}).forEach(function(id){ if (R.GEAR[id]) s.gear[id] = Math.min(15, Math.max(1, v.gear[id] | 0)); });
    Object.keys(v.equip || {}).forEach(function(g){ if (s.gear[g] && s.heroes[v.equip[g]]) s.equip[g] = v.equip[g]; });
    s.team = (v.team || []).filter(function(id){ return s.heroes[id]; }).slice(0, 3);
    s.xp = Number(v.xp) || 0; s.ts = Number(v.ts) || 0; s.cleared = v.cleared || []; s.crypto = v.crypto || {};
    [["themes","theme",R.THEMES],["titles","title",R.TITLES],["rings","ring",R.RINGS]].forEach(function(x){
      (v[x[0]] || []).forEach(function(k){ if (x[2][k] && s[x[0]].indexOf(k) < 0) s[x[0]].push(k); });
      if (s[x[0]].indexOf(v[x[1]]) >= 0) s[x[1]] = v[x[1]];
    });
    return s;
  }
  R.user = function(){ return F.curUser(); };
  R.cloud = function(){ var c = F.cloud(); return c && c.uid === owner ? c : null; };
  R.owner = function(){ return owner; };
  R.rnd = function(n){ return Math.floor(Math.random() * n); };
  R.name = function(){ return String(R.user().username).slice(0, 24); };
  R.level = function(){ return Math.floor(Math.sqrt(((R.user().xp || 0) + R.S.xp) / 100)) + 1; };
  R.playerRank = function(){ return Math.min(6, Math.floor((R.level() - 1) / 8)); };
  R.heroPower = function(id){
    var p = Math.round(R.HEROES[id].power * (1 + 0.12 * (R.S.heroes[id] - 1)));
    Object.keys(R.S.equip).forEach(function(g){ if (R.S.equip[g] === id) p += R.gearPower(g); });
    return p;
  };
  R.gearPower = function(g){ return Math.round(R.GEAR[g].power * (1 + 0.12 * (R.S.gear[g] - 1))); };
  R.teamPower = function(){ return R.S.team.reduce(function(a, id){ return a + R.heroPower(id); }, 0); };
  R.pay = function(amt, label){
    var u = R.user(); u.coins = Math.round((u.coins + amt) * 100) / 100;
    F.addTx(u.id, "play", label, amt); F.saveDB(); F.renderTop();
  };
  R.spend = function(cost, label){ if (R.user().coins < cost) { R.msg = "Coins kam hain."; return false; } R.pay(-cost, label); return true; };
  R.save = function(){
    var S = R.S; S.ts = Date.now(); F.lsSet("flip_rpg3_" + owner, JSON.stringify(S));
    var c = R.cloud(); if (!c) return;
    c.db.ref("rpg/" + owner).set(S).catch(function(){ R.note = "Cloud save band hai: Firebase rules check karo."; });
    c.db.ref("board/" + owner).set({ name:R.name(), level:R.level(), coins:Math.floor(R.user().coins), power:R.teamPower(), title:S.title, ring:S.ring, ts:S.ts }).catch(function(){});
  };
  R.applyTheme = function(){
    var t = R.S && R.THEMES[R.S.theme].vars, st = document.documentElement.style;
    ["--bg","--surface","--surface2","--bg-deep"].forEach(function(k, i){ if (t) st.setProperty(k, t[i]); else st.removeProperty(k); });
  };
  function load(){
    var u = R.user(); if (owner === u.id && R.S) return;
    owner = u.id; R.pending = false; R.note = "";
    var saved = null; try{ saved = JSON.parse(F.lsGet("flip_rpg3_" + owner)); }catch(e){}
    R.S = clean(saved); R.applyTheme();
    var c = R.cloud(); if (!c) return;
    var id = owner;
    c.db.ref("rpg/" + id).once("value").then(function(sn){
      var v = sn.val();
      if (owner === id && v && v.heroes && v.ts > R.S.ts){ R.S = clean(v); F.lsSet("flip_rpg3_" + id, JSON.stringify(R.S)); R.applyTheme(); R.draw(); }
    }).catch(function(){});
  }
  /* ---------- UI helpers ---------- */
  R.btn = function(act, text, cls, off){ return '<button type="button" class="btn ' + (cls || "") + '" data-r="' + act + '" style="margin-top:8px"' + (off ? " disabled" : "") + '>' + text + '</button>'; };
  R.card = function(html, color){ return '<div class="card" style="margin-bottom:10px' + (color ? ";border-left:4px solid " + color : "") + '">' + html + '</div>'; };
  R.chips = function(prefix, list, on){ return '<div class="tabs scroll">' + list.map(function(x){ return '<button type="button" data-r="' + prefix + ':' + x[0] + '" class="' + (String(on) === String(x[0]) ? "active" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>'; };
  R.badge = function(rank){ return '<b style="color:' + R.RANK_COLOR[rank] + '">[' + R.RANKS[rank] + ']</b>'; };
  R.heroLine = function(id, lv){ var h = R.HEROES[id]; return h.icon + ' ' + R.badge(h.rank) + ' <b>' + h.name + '</b><br><span class="note">' + h.role + (lv ? ' · Lv ' + lv : '') + '</span>'; };
  R.gearLine = function(id, lv){ var g = R.GEAR[id]; return g.icon + ' ' + R.badge(g.rank) + ' <b>' + g.name + '</b><br><span class="note">' + g.slot + (lv ? ' · Lv ' + lv : '') + '</span>'; };
  R.draw = function(){
    var box = document.getElementById("rpgBox"), u = R.user(); if (!box || !u || u.id !== owner) return;
    var head = R.card('<b>' + (R.RINGS[R.S.ring].icon || "") + ' ' + F.esc(R.name()) + '</b>' + (R.S.title ? ' · ' + R.TITLES[R.S.title].name : '') +
      '<br><span class="note">Level ' + R.level() + ' · Rank ' + R.RANKS[R.playerRank()] + ' · Team power ' + R.teamPower() + '</span>');
    var body = current ? current.render() : R.modules.map(function(m){ return R.btn("open:" + m.id, m.icon + " " + m.title, "sec"); }).join("");
    box.innerHTML = head + (R.msg ? R.card('<b>' + F.esc(R.msg) + '</b>') : "") + body + (R.note ? '<p class="note">' + R.note + '</p>' : "");
    var b = document.getElementById("shBal"); if (b) b.textContent = F.fmt(u.coins);
  };
  R.open = function(id){
    var u = R.user(); if (!u){ F.toast("Please sign in first", "err"); return; }
    if (u.banned){ F.handleBanned(); return; }
    load(); current = R.modules.filter(function(m){ return m.id === id; })[0] || null; R.msg = "";
    var mine = ++stamp;
    F.closeDrawer();
    F.openSheet(current ? current.title : "Arena", '<div id="rpgBox"></div>', { onClose:function(){ if (mine === stamp){ clearInterval(R.timer); current = null; } } });
    F.setPresenceGame("Arena");
    clearInterval(R.timer);
    document.getElementById("rpgBox").onclick = function(e){
      var b = e.target.closest("[data-r]"); if (!b || b.disabled) return;
      var u = R.user(); if (!u || u.id !== owner) return;
      if (u.banned){ F.handleBanned(); return; }
      var p = b.getAttribute("data-r").split(":");
      if (p[0] === "open") return R.open(p[1]);
      if (R.pending) return;
      R.msg = ""; if (current) current.act(p[0], p[1], p[2]); R.draw();
    };
    if (current && current.enter) current.enter();
    R.draw();
  };
  R.boot = function(){
    var side = document.getElementById("rpgSide");
    side.innerHTML = R.modules.map(function(m){ return '<button type="button" class="sb-item" data-rpg="' + m.id + '"><span class="sb-lbl">' + m.icon + ' ' + m.title + '</span></button>'; }).join("");
    Array.prototype.forEach.call(document.querySelectorAll("[data-rpg]"), function(b){ b.onclick = function(){ R.open(b.getAttribute("data-rpg")); }; });
    // Re-apply the saved theme once a player signs in
    setInterval(function(){ var u = R.user(); if (u && u.id !== owner && !document.getElementById("rpgBox")) load(); }, 1500);
  };
  /* Run one change on a shared record; done() only if the server accepted it */
  R.shared = function(path, change, done, fail){
    var c = R.cloud(); if (!c) return;
    var id = owner; R.pending = true;
    c.db.ref(path).transaction(change).then(function(res){
      R.pending = false; if (owner !== id) return;
      if (res.committed) done(res.snapshot.val()); else R.msg = fail;
      R.save(); if (current && current.enter) current.enter(); R.draw();
    }).catch(function(){ R.pending = false; R.msg = fail; R.draw(); });
  };
  R.list = function(path, then){
    var c = R.cloud(); if (!c) return;
    c.db.ref(path).orderByChild("ts").limitToLast(40).once("value").then(function(sn){
      var out = []; sn.forEach(function(x){ var v = x.val(); v.id = x.key; out.unshift(v); }); then(out); R.draw();
    }).catch(function(){ R.note = "Iske liye Firebase rules add karo."; R.draw(); });
  };
})(window.RPG);
