//@test{
// ---------- тестовый режим (только по хэшу адреса, игроки его не видят)
// #seed=N            — сразу начать партию в квартире N (mode=classic|owners|nb|daily, по умолчанию classic)
// #test              — не трогать сохранение и Game Center; window.__bunia для тестов; ошибки и логи → мост log (iOS, Debug)
// #auto              — автопилот: Буня сама ходит, достаёт Лизика, скидывает вещи, убегает в погоне;
//                      после конца партии через 3 с начинает новую (новая квартира, тот же режим)
// #fps               — счётчик кадров в углу, раз в 5 с строка FPS в лог
// #finish=win|lose   — через 3 с закончить партию (18-share.js: проверить кнопку «Поделиться» на телефоне)
(function(){
 function log(s){try{window.webkit.messageHandlers.log.postMessage(String(s))}catch(e){}try{console.log(s)}catch(e){}}
 if(TEST){addEventListener('error',function(e){log('JS ERROR: '+e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno)})}
 function r6(v){return typeof v==='number'?Math.round(v*1e6)/1e6:v}
 function pick6(o,keys){var r={};keys.forEach(function(k){r[k]=r6(o[k])});return r}
 // отпечаток квартиры: всё, что выдаёт генератор. Меняется — значит поменялись планировки (см. tools/level_test.py)
 function levelPrint(){return JSON.stringify({
  rooms:ROOMS.map(function(r){return pick6(r,['type','x0','x1','hue','fl'])}),
  doors:DOORS.map(function(d){return pick6(d,['x','z'])}),
  boxes:boxes.map(function(b){return pick6(b,['x','z','w','d','h','climb'])}),
  items:items.map(function(i){return pick6(i,['kind','x0','z0','y0'])}),
  spots:SPOTS.map(function(s){return [r6(s[0]),r6(s[1])]}),
  osp:OSP.map(function(o){return pick6(o,['x','z','act'])}),
  start:[r6(LV.bstart[0]),r6(LV.bstart[1])],duplex:!!LV.duplex})}
 function fnv(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return ('0000000'+h.toString(16)).slice(-8)}
 if(TEST)window.__bunia={
  start:function(mode,seed){if(mode==='daily')start('classic',dailySeed(),true);else start(mode,seed)},
  level:function(seed){buildLevel(seed);return {seed:seed,hash:fnv(levelPrint()),rooms:ROOMS.map(function(r){return r.type}).join(',')}},
  snd:function(){return {phaser:false,total:Object.keys(SFX).length,muted:muted,oldCtx:!!ac}},  // с Phaser подменяется в 15-phaser.js
  t:function(k,p){return T(k,p)},langs:function(){return Object.keys(I18N)},keys:function(){return Object.keys(I18N.ru)},
  dbg:function(){return {B:B,L:L,O:O,VAC:VAC,BOX:BOX,act:act}},   // живые объекты для тестов событий (19-events.js)
  state:function(){return {run:run,mode:MODE,seas:SEAS,daily:DAILY,seed:SEED,score:score,hp:hp,nb:Math.round(nb),nbCount:nbCount,liz:L.state,x:r6(B.x),z:r6(B.z),t:Math.round(R.t*10)/10,ev:evInfo()}}};

 // автопилот: подменяет джойстик (jx,jy) и жмёт действие
 if(HQ.auto){var goal=null,repath=0,stuck=0,lx=0,lz=0;
  var over=0;
  setInterval(function(){if(!run){jx=jy=0;over+=.1;if(over>3){over=0;start(HQ.mode==='nb'||HQ.mode==='owners'?HQ.mode:'classic')}return}over=0;
   repath-=.1;if(Math.hypot(B.x-lx,B.z-lz)<.05)stuck+=.1;else stuck=0;lx=B.x;lz=B.z;
   var tx,tz;
   if(lizOn()&&L.state==='chase'){var far=SPOTS.slice().sort(function(a,b){return dist(b[0],b[1],L.x,L.z)-dist(a[0],a[1],L.x,L.z)})[0];tx=far[0];tz=far[1]}
   else{var it=items.filter(function(i){return !i.knocked})[0];
    if(lizOn()&&L.state==='rest'&&(!it||Math.random()<.6)){tx=L.x;tz=L.z}else if(it){tx=it.x;tz=it.z}else{var s=SPOTS[Math.floor(tNow/6)%SPOTS.length];tx=s[0];tz=s[1]}}
   if(!goal||repath<=0||stuck>1){goal=pathTo(B,[tx,tz]);repath=1.5;if(stuck>1){goal.unshift([B.x+(Math.random()-.5)*3,B.z+(Math.random()-.5)*3]);stuck=0}}
   while(goal.length>1&&dist(B.x,B.z,goal[0][0],goal[0][1])<.5)goal.shift();
   var g=goal[0]||[tx,tz],dx=g[0]-B.x,dz=g[1]-B.z,d=Math.hypot(dx,dz);
   if(d>.4){jx=dx/d;jy=dz/d}else{jx=jy=0}
   if(d<1.4&&cd<=0)act()},100)}

 // счётчик кадров
 if(HQ.fps){var el=document.createElement('div');el.style.cssText='position:fixed;left:4px;bottom:4px;z-index:99;font:10px monospace;color:#0f0;background:#000a;padding:2px 4px;pointer-events:none';document.body.appendChild(el);
  var fr=[],lastT=performance.now(),rep=performance.now();
  (function tick(now){requestAnimationFrame(tick);fr.push(now-lastT);lastT=now;
   if(now-rep>=5000){var a=fr.slice(1).sort(function(x,y){return x-y}),n=a.length,avg=a.reduce(function(s,v){return s+v},0)/n,p95=a[Math.floor(n*.95)];
    var line='FPS avg '+(1000/avg).toFixed(1)+' | frame p95 '+p95.toFixed(1)+' ms, max '+a[n-1].toFixed(1)+' ms | n='+n;el.textContent=line;log(line);fr=[];rep=now}})(lastT)}

 if(HQ.seed!==undefined||HQ.mode!==undefined){var sd=HQ.seed!==undefined?parseInt(HQ.seed,10):undefined;
  if(HQ.mode==='daily')start('classic',dailySeed(),true);else start(HQ.mode||'classic',sd)}
 if(TEST)log('TEST READY seed='+SEED+' mode='+MODE+' season='+(SEAS||'none'))
})();
//@}test
