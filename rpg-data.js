/* Flip RPG: static game data */
window.RPG = {};
(function(R){
  R.RANKS = ["E","D","C","B","A","S","SS"];
  R.RANK_COLOR = ["#9ca3af","#22c55e","#38bdf8","#a855f7","#f59e0b","#ef4444","#ff4fd8"];
  R.HERO_PRICE = [200,500,1200,3000,8000,20000,50000];
  R.GEAR_PRICE = [120,300,800,2000,5000,12000,30000];
  var HERO_POWER = [40,70,110,170,260,400,600], GEAR_POWER = [10,20,35,55,85,130,200];
  var names = [
    "Arjun Vale,Mira Stone,Kabir Ash,Tara Flint,Rohan Pike,Nia Moss,Dev Cinder,Lina Reed,Om Harrow,Zoya Finch,Ivo Brand,Pia Thorn",
    "Veer Falcon,Anya Frost,Rudra Iron,Kiara Dusk,Neil Ember,Sana Gale,Yash Wolfe,Ira Quartz,Kunal Drake,Meher Vine",
    "Aarav Storm,Ishani Moon,Vikram Onyx,Reva Blaze,Samar Hawk,Naina Tide,Kael Rook,Diya Sable",
    "Rana Voidstep,Meera Skylance,Agni Verma,Lyra Nightveil,Bhairav Crag,Sia Starling,Torin Rune",
    "Indrajit the Silent,Kavya Thunderheart,Zorawar Steelmane,Elara Frostcrown,Dhruv Sunbreaker,Nyx Riona",
    "Vajra Sovereign,Chandra Eclipse,Ashborn Ekansh,Seraphine Arya",
    "Kaalveer the Eternal,Devika Worldsplitter,Anant the Gatekeeper"];
  var roles = [["Fighter","⚔️"],["Mage","🔮"],["Tank","🛡️"],["Archer","🏹"],["Assassin","🗡️"]];
  R.HEROES = {};
  var n = 0;
  names.forEach(function(row, rank){
    row.split(",").forEach(function(name){
      var role = roles[n % 5];
      R.HEROES["h" + n] = { name:name, rank:rank, role:role[0], icon:role[1], power:HERO_POWER[rank] + (n % 5) * (rank + 1) };
      n++;
    });
  });
  R.SLOTS = [["weapon","Weapon","🗡️"],["armor","Armor","🦺"],["boots","Boots","🥾"],["amulet","Amulet","📿"],["relic","Relic","🏺"]];
  var gear = [
    "Rusty Blade,Hunter Knife,Iron Sabre,Wolf Fang,Storm Edge,Crimson Katana,Void Cleaver,Dragon Glaive,Sunfall Spear,World Ender",
    "Padded Vest,Leather Guard,Chain Mail,Scale Coat,Knight Plate,Obsidian Mail,Phantom Shroud,Titan Aegis,Celestial Armor,Eternal Bulwark",
    "Worn Sandals,Trail Boots,Iron Greaves,Swift Treads,Shadow Steps,Frost Walkers,Gale Runners,Thunder Striders,Comet Heels,Timeless Stride",
    "Bone Charm,Copper Locket,Jade Pendant,Moon Talisman,Ember Heart,Tide Sigil,Night Eye,Phoenix Plume,Star Core,Infinity Knot",
    "Cracked Idol,Old Compass,Rune Tablet,Spirit Lantern,Golden Chalice,Demon Mask,Frozen Orb,Ancient Crown,Sun Disk,Genesis Shard"];
  var gearRank = [0,0,1,1,2,2,3,4,5,6];
  R.GEAR = {}; n = 0;
  gear.forEach(function(row, s){
    row.split(",").forEach(function(name, i){
      R.GEAR["g" + n] = { name:name, rank:gearRank[i], slot:R.SLOTS[s][0], icon:R.SLOTS[s][2], power:GEAR_POWER[gearRank[i]] + i };
      n++;
    });
  });
  var bosses = [["Gate Goblin","Cave Spider","Bone Soldier"],["Dire Wolf","Swamp Hydra","Stone Troll"],["Orc Warlord","Ice Wraith","Sand Serpent"],
    ["Iron Golem","Blood Knight","Storm Harpy"],["Fire Dragon","Frost Giant","Lich Queen"],["Shadow Monarch Vyr","Abyss Kraken","Fallen Archangel"],["Void Emperor","Time Devourer","The Last Gate"]];
  var base = [90,220,400,650,1000,1500,2300];
  R.BOSS_REWARD = [80,160,320,600,1100,2000,3600];
  R.BOSSES = [];
  bosses.forEach(function(row, rank){ row.forEach(function(name, i){ R.BOSSES.push({ name:name, rank:rank, power:Math.round(base[rank] * (1 + i * 0.15)) }); }); });
  R.THEMES = {
    classic:{ name:"Classic", cost:0, vars:null },
    crimson:{ name:"Crimson Gate", cost:2000, vars:["#1a0b10","#2a1119","#3a1a24","#12070a"] },
    violet:{ name:"Monarch Violet", cost:5000, vars:["#120c22","#1d1436","#2c1f52","#0b0717"] },
    emerald:{ name:"Emerald Grove", cost:5000, vars:["#08170f","#0f2419","#183626","#050f0a"] },
    gold:{ name:"Royal Black Gold", cost:25000, vars:["#0c0a05","#1a1609","#2b240f","#060502"] }
  };
  R.TITLES = { "":{name:"No title",cost:0}, t1:{name:"Gate Walker",cost:500}, t2:{name:"Boss Hunter",cost:2000}, t3:{name:"High Roller",cost:5000}, t4:{name:"Shadow Lord",cost:15000}, t5:{name:"Flip Legend",cost:50000} };
  R.RINGS = { "":{name:"No ring",icon:"",cost:0}, r1:{name:"Bronze Ring",icon:"🟤",cost:1000}, r2:{name:"Silver Ring",icon:"⚪",cost:3000}, r3:{name:"Gold Ring",icon:"🟡",cost:10000}, r4:{name:"Ruby Ring",icon:"🔴",cost:25000}, r5:{name:"Diamond Ring",icon:"💍",cost:75000} };
  R.CRYPTO = { NOVA:{name:"NovaBit",base:500}, PAW:{name:"MoonPaw",base:40}, LAVA:{name:"LavaChain",base:150}, ORB:{name:"Orbit",base:90}, ZEN:{name:"ZenGold",base:1200} };
})(window.RPG);
