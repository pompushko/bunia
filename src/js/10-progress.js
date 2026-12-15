// ---------- прогресс: сохранение, пакости (достижения), рыбки, гардероб
var SAVE_KEY='bunia_v1',save={fish:0,best:0,wins:0,games:0,ach:{},own:{},wear:''};
if(!TEST)try{var sv=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(sv&&sv.ach){for(var sk in sv)save[sk]=sv[sk]}}catch(e){}
muted=!!save.mute;$('mute').textContent=muted?'🔇':'🔊';  // выключенный звук помнится между запусками
function persist(){if(TEST)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
var ACH=[
 {id:'poke',i:'👆',f:5},
 {id:'combo5',i:'⚡',f:25},
 {id:'rage',i:'😡',f:10},
 {id:'rage3',i:'🔥',f:25},
 {id:'drop',i:'🫳',f:5},
 {id:'drop_all',i:'💥',f:30},
 {id:'counter',i:'🥊',f:10},
 {id:'counter3',i:'🥇',f:30},
 {id:'survive',i:'💨',f:15},
 {id:'survive_clean',i:'🥷',f:40},
 {id:'neighbor',i:'🧹',f:15},
 {id:'win',i:'🏠',f:30},
 {id:'win_fast',i:'⏱️',f:60},
 {id:'win_full',i:'💖',f:80},
 {id:'angel',i:'😇',f:15},
 {id:'frame_lizik',i:'🎭',f:30},
 {id:'dare',i:'😈',f:10},
 {id:'owner_win',i:'🏡',f:50},
 {id:'owner_clean',i:'👼',f:80},
 {id:'tree',i:'🎄',f:40},
 {id:'roll',i:'🧻',f:15},
 {id:'slippers',i:'🩴',f:10},
 {id:'daily',i:'📅',f:30},
 {id:'streak3',i:'🧣',f:60},
 {id:'aqua',i:'🐠',f:10},
 {id:'fisher',i:'🎣',f:30},
 {id:'pigeons',i:'🐦',f:25},
 {id:'season',i:'🎃',f:30},
 {id:'upstairs',i:'🪜',f:10},
 {id:'visit',i:'🧓',f:50},
 {id:'visit_clean',i:'👻',f:80},
 {id:'explorer',i:'🗺️',f:30},
 {id:'groom',i:'👅',f:5},
 {id:'groom_near',i:'😼',f:20},
 {id:'nap',i:'💤',f:10},
 {id:'climb_all',i:'⛰️',f:25}
];
var COSTUMES=[{id:'',p:0},{id:'bow',p:30},{id:'sweater',p:60},{id:'glasses',p:80},{id:'santa',p:100},{id:'crown',p:200},{id:'scarf',p:-1}];
// названия и описания пакостей и нарядов — из словаря (ach.<id>, ach.<id>.d, costume.<id>), обновляются при смене языка
LANG_HOOKS.push(function(){ACH.forEach(function(a){a.n=T('ach.'+a.id);a.d=T('ach.'+a.id+'.d')});COSTUMES.forEach(function(c){c.n=T('costume.'+(c.id||'none'))})});
var R={};
function resetRun(){R={fishC:0,pigs:0,floor:1,t:0,rages:0,drops:0,counters:0,hits:0,chaseHits:0,climbed:{},got:[]}}
resetRun();
var toastQ=[],toastOn=false;
function toast(s){toastQ.push(s);if(!toastOn)nextToast()}
function nextToast(){var s=toastQ.shift();if(!s){toastOn=false;return}toastOn=true;var el=$('toast');el.textContent=s;el.classList.add('on');setTimeout(function(){el.classList.remove('on');setTimeout(nextToast,150)},2000)}
