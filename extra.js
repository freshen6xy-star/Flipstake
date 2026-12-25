/* Coin transfer, extra games (Wheel, Diamonds, Video Poker) */
(function(){
var F = window.FLIP;
function q(s){ return document.querySelector(s); }
function rnd(n){ return Math.floor(Math.random()*n); }
function key(n){ return String(n||"").toLowerCase().replace(/[^a-z0-9_]/g,""); }
function scale(base){ return (F.rtp()||98)/base; }

/* ---- send coins ---- */
function send(toName){
  var c = F.cloud(); if (!c) return F.toast("Coin send ke liye live login chahiye","err");
  F.openSheet("Send Coins",
    '<div class="card"><span class="lbl">Player username</span><div class="inp-row"><input id="sdTo" maxlength="24" value="'+F.esc(toName||"")+'"></div>'+
    '<span class="lbl" style="margin-top:12px">Amount</span><div class="inp-row"><input id="sdAmt" type="number" min="1" value="100"></div>'+
    '<button type="button" class="btn" style="margin-top:14px" id="sdGo">Send</button>'+
    '<p class="note">Free Flip Coins only. No real money value.</p></div>');
  q("#sdGo").onclick = function(){
    var btn = this, name = key(q("#sdTo").value), amt = Math.floor(Number(q("#sdAmt").value)), u = F.curUser();
    if (!name || !u) return F.toast("Username likho","err");
    if (!(amt >= 1) || amt > u.coins) return F.toast("Amount galat hai ya coins kam hain","err");
    btn.disabled = true;
    c.db.ref("directory/"+name).once("value").then(function(sn){
      var to = sn.val(), me = F.curUser();
      if (!to) throw new Error("Player nahi mila");
      if (to === c.uid) throw new Error("Khud ko nahi bhej sakte");
      if (!me || amt > me.coins) throw new Error("Coins kam hain");
      me.coins = Math.round((me.coins-amt)*100)/100; F.saveDB(); F.renderTop();
      return c.db.ref("transfers/"+to).push({ from:c.uid, name:String(me.username).slice(0,24), amt:amt, ts:Date.now() }).then(function(){
        F.addTx(me.id,"transfer","Sent to "+name,-amt); F.toast(amt+" F sent to "+name,"ok");
      }, function(e){ var m = F.curUser(); m.coins += amt; F.saveDB(); F.renderTop(); throw e; });
    }).catch(function(e){ F.toast(e.message||"Send failed","err"); }).then(function(){ btn.disabled = false; });
  };
}
window.FLIPSEND = send;

/* receive + register username */
var wiredFor = null, wiredName = null, inbox = null;
setInterval(function(){
  var c = F.cloud(), u = F.curUser();
  if (!c || !u || u.id !== c.uid){ if (inbox){ inbox.off(); inbox = null; } wiredFor = wiredName = null; return; }
  if (wiredName !== u.username){ wiredName = u.username; var k = key(u.username); if (k) c.db.ref("directory/"+k).set(c.uid).catch(function(){}); }
  if (wiredFor === c.uid) return;
  wiredFor = c.uid; if (inbox) inbox.off();
  inbox = c.db.ref("transfers/"+c.uid);
  inbox.on("child_added", function(sn){
    var got = null;
    sn.ref.transaction(function(v){ got = v; return v === null ? v : null; }, function(err, done){
      var me = F.curUser(); if (err || !done || !got || !me || me.id !== c.uid) return;
      var amt = Number(got.amt)||0; me.coins = Math.round((me.coins+amt)*100)/100;
      F.addTx(me.id,"transfer","Received from "+got.name,amt); F.saveDB(); F.pushUser(me); F.renderTop();
      F.toast(got.name+" ne "+amt+" F bheje","ok");
    }, false);
  }, function(){ wiredFor = null; });
}, 1500);

/* ---- games ---- */
function shell(title, stage, extra, label){
  F.openSheet(title, '<div class="card" style="text-align:center">'+stage+'<div class="big-sub" id="xgRes">&nbsp;</div></div><div class="card">'+F.betControls(50)+(extra||"")+'<button type="button" class="btn" style="margin-top:14px" id="xgGo">'+label+'</button></div>');
  F.wireBetBtns(q("#shBody"));
}
function result(id, bet, mult, text){
  F.settleBet(id, bet, mult); F.playSFX(mult>1?"win":"lose");
  var r = q("#xgRes"); if (r) r.textContent = text+" • "+(mult>0 ? mult.toFixed(2)+"x" : "No win");
  var g = q("#xgGo"); if (g) g.disabled = false;
}

function wheel(){
  var M = [0,1.5,0,2,0,1.5,0,1.5,0,3,0,1.5,1.2,2,0,1.5,0,2,0,1.5], deg = 0;
  var col = M.map(function(m,i){ return (m>=3?"#facc15":m>=2?"#8b5cf6":m?"#22c55e":"#2f4553")+" "+(i*18)+"deg "+((i+1)*18)+"deg"; }).join(",");
  shell("Wheel", '<div style="font-size:24px">▼</div><div id="whl" style="width:230px;height:230px;margin:auto;border-radius:50%;background:conic-gradient('+col+');border:6px solid #0f212e;transition:transform 2.5s cubic-bezier(.15,.8,.2,1)"></div><p class="note">Grey 0× • Green 1.2–1.5× • Purple 2× • Gold 3×</p>', "", "Spin");
  q("#xgGo").onclick = function(){
    var bet = F.placeBet("wheel", q("#gBet").value); if (!bet) return;
    this.disabled = true; var i = rnd(20), mult = Math.round(M[i]*scale(96)*100)/100;
    deg += 1800 + ((360 - (i*18+9) - deg%360 + 360) % 360);
    q("#whl").style.transform = "rotate("+deg+"deg)"; F.playSFX("click");
    setTimeout(function(){ result("wheel", bet, mult, "Wheel stopped"); }, 2600);
  };
}

function diamonds(){
  var C = ["#22c55e","#3b82f6","#ef4444","#a855f7","#facc15","#06b6d4","#f472b6"];
  function gem(c){ return '<svg viewBox="0 0 24 24" width="52" class="pop"><path d="M6 3h12l4 6-10 12L2 9z" fill="'+c+'"/></svg>'; }
  shell("Diamonds", '<div id="dmd" style="display:flex;gap:6px;justify-content:center;min-height:56px">'+C.slice(0,5).map(gem).join("")+'</div><p class="note">5 same 50× • 4 = 5× • 3+2 = 4× • 3 = 3× • 2+2 = 2× • pair 0.1×</p>', "", "Bet");
  q("#xgGo").onclick = function(){
    var bet = F.placeBet("diamonds", q("#gBet").value); if (!bet) return;
    this.disabled = true; var d = [0,0,0,0,0].map(function(){ return rnd(7); }), n = {};
    d.forEach(function(x){ n[x] = (n[x]||0)+1; });
    var s = Object.keys(n).map(function(k){ return n[k]; }).sort(function(a,b){ return b-a; }).join("");
    var mult = Math.round(({ "5":50,"41":5,"32":4,"311":3,"221":2,"2111":0.1 }[s]||0)*scale(98)*100)/100;
    q("#dmd").innerHTML = "";
    d.forEach(function(x,i){ setTimeout(function(){ var box = q("#dmd"); if (box){ box.insertAdjacentHTML("beforeend", gem(C[x])); F.playSFX("click"); } }, i*150); });
    setTimeout(function(){ result("diamonds", bet, mult, "Gems"); }, 850);
  };
}

function videopoker(){
  var st = null, RK = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
  function score(h){
    var r = h.map(function(c){ return c.r; }).sort(function(a,b){ return a-b; }), n = {};
    r.forEach(function(x){ n[x] = (n[x]||0)+1; });
    var cnt = Object.keys(n).map(function(k){ return n[k]; }).sort(function(a,b){ return b-a; });
    var flush = h.every(function(c){ return c.s === h[0].s; });
    var str = cnt.length === 5 && (r[4]-r[0] === 4 || r.join() === "0,1,2,3,12");
    if (str && flush) return r[0] === 8 ? [800,"Royal Flush"] : [50,"Straight Flush"];
    if (cnt[0] === 4) return [25,"Four of a Kind"];
    if (cnt[0] === 3 && cnt[1] === 2) return [9,"Full House"];
    if (flush) return [6,"Flush"];
    if (str) return [4,"Straight"];
    if (cnt[0] === 3) return [3,"Three of a Kind"];
    if (cnt[0] === 2 && cnt[1] === 2) return [2,"Two Pair"];
    if (Object.keys(n).some(function(k){ return n[k] === 2 && +k >= 9; })) return [1,"Jacks or Better"];
    return [0,"Nothing"];
  }
  function show(){
    var box = q("#vpk"); if (!box || !st) return;
    box.innerHTML = st.hand.map(function(c,i){ var red = c.s === "♥" || c.s === "♦";
      return '<button type="button" data-i="'+i+'" style="width:56px;height:84px;border-radius:8px;background:#fff;color:'+(red?"#d0213f":"#111")+';font-weight:800;font-size:18px;border:3px solid '+(st.hold[i]?"#facc15":"#fff")+'">'+RK[c.r]+c.s+(st.hold[i]?'<br><small>HOLD</small>':'')+'</button>'; }).join("");
  }
  function draw(){
    if (!st) return; var s = st; st = null;
    s.hand = s.hand.map(function(c,i){ return s.hold[i] ? c : s.deck.pop(); });
    var res = score(s.hand); st = { hand:s.hand, hold:[] }; show(); st = null;
    result("videopoker", s.bet, res[0], res[1]);
    var g = q("#xgGo"); if (g) g.textContent = "Deal";
  }
  shell("Video Poker", '<div id="vpk" style="display:flex;gap:5px;justify-content:center;min-height:84px"></div><p class="note">Royal 800 • SF 50 • 4K 25 • FH 9 • Flush 6 • Straight 4 • 3K 3 • 2 Pair 2 • J+ pair 1</p>', "", "Deal");
  var back = q("#shBack"), oldBack = back.onclick;
  back.onclick = function(){ draw(); oldBack(); };
  q("#vpk").onclick = function(e){ var b = e.target.closest("[data-i]"); if (b && st){ st.hold[b.dataset.i] = !st.hold[b.dataset.i]; F.playSFX("click"); show(); } };
  q("#xgGo").onclick = function(){
    if (st) return draw();
    var bet = F.placeBet("videopoker", q("#gBet").value); if (!bet) return;
    var deck = []; ["♠","♥","♦","♣"].forEach(function(s){ for (var r=0;r<13;r++) deck.push({r:r,s:s}); });
    for (var i=deck.length-1;i>0;i--){ var j=rnd(i+1), t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
    st = { bet:bet, deck:deck, hand:deck.splice(0,5), hold:[] };
    show(); q("#xgRes").textContent = "Cards HOLD karo, phir Draw"; this.textContent = "Draw";
  };
}
window.FLIPX = { wheel:wheel, diamonds:diamonds, videopoker:videopoker };
})();
