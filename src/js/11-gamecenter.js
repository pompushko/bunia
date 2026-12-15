// ---------- Game Center (только в приложении для iPhone; в браузере всё молча пропускается)
var GC={app:!!(window.webkit&&window.webkit.messageHandlers&&window.webkit.messageHandlers.gc),ok:false,name:''};
var GCID={ach:'bunia.ach.',classic:'bunia.time.classic',owners:'bunia.time.owners',nb:'bunia.time.neighbor',daily:'bunia.daily',score:'bunia.score'};
function gc(m){if(!GC.app||TEST)return;try{window.webkit.messageHandlers.gc.postMessage(m)}catch(e){}}
window.onGameCenter=function(ok,name){GC.ok=!!ok;GC.name=name||'';
 if(GC.ok)ACH.forEach(function(a){if(save.ach[a.id])gc({cmd:'achieve',id:GCID.ach+a.id,pct:100})});
 try{meta()}catch(e){}};
function gcTime(s){return Math.max(1,Math.round(s*100))}
function unlock(id){if(save.ach[id])return;gc({cmd:'achieve',id:GCID.ach+id,pct:100});var a=null;ACH.forEach(function(q){if(q.id===id)a=q});if(!a)return;
 save.ach[id]=1;save.fish+=a.f;R.got.push(a);persist();toast(a.i+' '+a.n+'  +'+a.f+' 🐟');tone(660,1320,.25,'square',.06);haptic('medium')}
function climbId(x,z){for(var i=0;i<boxes.length;i++){var b=boxes[i];if(b.climb&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2)return i}return -1}
function fmtT(s){s=Math.floor(s);return Math.floor(s/60)+':'+('0'+s%60).slice(-2)}
function achCount(){var n=0;ACH.forEach(function(a){if(save.ach[a.id])n++});return n}
function meta(){$('achN').textContent=achCount()+'/'+ACH.length;$('bGC').style.display=GC.app?'':'none';$('bGC').textContent=GC.ok?'🎮 '+(GC.name?GC.name.slice(0,14):T('gc.name')):'🎮 '+T('gc.login');
 $('dD').textContent=dailyDone()?'✓ '+fmtT(save.daily.best):'';
 $('meta').textContent=(save.streak&&save.lastDaily?'🔥 '+T('meta.streak',{n:save.streak})+'   ':'')+'🐟 '+save.fish+(save.best?'   ⏱ '+fmtT(save.best):'')+(save.bestO?'   🏠⏱ '+fmtT(save.bestO):'')+(save.bestN?'   🧓⏱ '+fmtT(save.bestN):'')+(save.wins?'   🏠 '+T('meta.wins',{n:save.wins}):'')}
function panel(id){['start','pAch','pShop','pLang','win'].forEach(function(k){$(k).classList.toggle('hide',k!==id)});if(id==='start')meta()}
function showAch(){
 $('achSum').textContent=T('ach.sum',{n:achCount(),m:ACH.length,f:save.fish});
 $('achList').innerHTML=ACH.map(function(a){var on=save.ach[a.id];return '<div class="ach '+(on?'on':'off')+'"><i>'+(on?a.i:'🔒')+'</i><span>'+a.n+'<small>'+a.d+'</small></span><span class="f">'+(on?'✓':'+'+a.f+' 🐟')+'</span></div>'}).join('');
 panel('pAch')}
function preview(cv,k){var g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,30,24);g.drawImage(bunSet(k).get('stand',{}),0,0)}
function showShop(){
 $('shopSum').textContent=T('shop.sum',{n:save.fish});
 $('shopList').innerHTML=COSTUMES.map(function(c){var own=!c.p||save.own[c.id],worn=(save.wear||'')===c.id;
  return '<button class="ach'+(worn?' on':'')+'" data-c="'+c.id+'"><canvas width="30" height="24"></canvas><span>'+c.n+'<small>'+T(worn?'shop.worn':own?'shop.own':c.p<0?'shop.gift':'shop.buy')+'</small></span><span class="f">'+(worn?'✓':own?'':c.p<0?'🔒':'🐟 '+c.p)+'</span></button>'}).join('');
 var cs=$('shopList').querySelectorAll('canvas');COSTUMES.forEach(function(c,i){preview(cs[i],c.id)});
 panel('pShop')}
$('shopList').addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(!b)return;var id=b.getAttribute('data-c'),c=null;COSTUMES.forEach(function(q){if(q.id===id)c=q});
 var own=!c.p||save.own[id];
 if(!own&&c.p<0){toast(T('shop.scarf'));return}
 if(!own){if(save.fish<c.p){toast(T('shop.noFish',{n:c.p}));return}save.fish-=c.p;save.own[id]=1;toast(T('shop.bought',{name:c.n}));tone(880,1760,.2,'square',.06)}
 save.wear=id;persist();showShop()});
$('bAch').addEventListener('click',showAch);$('bShop').addEventListener('click',showShop);
document.querySelectorAll('[data-back]').forEach(function(b){b.addEventListener('click',function(){panel('start')})});
$('toMenu').addEventListener('click',function(){panel('start')});
$('bGC').addEventListener('click',function(){gc({cmd:'show',what:'dashboard'})});
$('winLB').addEventListener('click',function(){gc({cmd:'show',what:'lb:'+(DAILY?GCID.daily:(GCID[MODE]||GCID.classic))})});
function endGame(won){
 run=false;var gain=Math.floor(score/BAL.fishPer),rec=false;gc({cmd:'submit',id:GCID.score,value:score});if(won)gc({cmd:'submit',id:GCID[MODE]||GCID.classic,value:gcTime(R.t)});save.fish+=gain;save.games=(save.games||0)+1;
 if(won){save.wins=(save.wins||0)+1;var bk=MODE==='nb'?'bestN':(MODE==='owners'?'bestO':'best');if(!save[bk]||R.t<save[bk]){save[bk]=R.t;rec=true}}
 persist();CARD=cardData(won);
 $('winF').textContent=[T(DAILY?'flat.daily':'flat.no',{n:SEED}),T('end.gain',{n:gain}),T('end.total',{n:save.fish}),T('end.time',{t:fmtT(R.t)})].concat(rec?[T('end.record')]:[]).join('   ·   ');
 $('winA').innerHTML=R.got.length?R.got.map(function(a){return '<div class="ach on"><i>'+a.i+'</i><span>'+a.n+'<small>'+a.d+'</small></span><span class="f">+'+a.f+' 🐟</span></div>'}).join(''):'<div class="small">'+T('end.none')+'</div>';
 $('winLB').style.display=GC.app?'':'none';
 panel('win')}
