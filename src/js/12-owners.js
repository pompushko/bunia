// ---------- режим «Хозяева дома»: хозяйка ходит по квартире и иногда смотрит
var MODE='classic',strikes=0,O=null;
function mkHuman(pose,f,hold,pal){
 var cvs=mk(16,32),x=cvs.getContext('2d');function r(a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
 var NB=pal==='nb',HAIR=NB?'#b8b8b8':'#6b3e26',SK='#f1c7a5',SW=NB?'#7a5a3f':'#d96c8a',SWD=NB?'#5e4430':'#b4506c',PA=NB?'#7a5a3f':'#3b3f5c',SH=NB?'#3b6b9a':'#222',dy=pose==='sit'?4:0;
 if(pose==='sit'){r(5,22,8,3,PA);r(11,24,2,6,PA);r(11,30,3,1,SH);r(5,13+dy-4,7,10,SW)}
 else{var a=pose==='walk'?(f?1:-1):0;r(6+a,21,2,9,PA);r(9-a,21,2,9,PA);r(5+a,30,3,1,SH);r(9-a,30,3,1,SH);r(5,11,7,11,SW)}
 // голова и волосы
 for(var j=-4;j<=3;j++)for(var i=-3;i<=3;i++)if(i*i/10+j*j/12<=1)r(8+i,6+j+dy,1,1,SK);
 if(NB){r(4,4+dy,2,5,HAIR);r(9,8+dy,3,1,'#9a9a9a');r(10,9+dy,2,1,'#9a9a9a');r(10,5+dy,1,1,'#222');r(9,4+dy,2,1,'#9a9a9a');r(5,2+dy,5,1,'#e8b896')}
 else{r(5,1+dy,6,3,HAIR);r(4,2+dy,3,9,HAIR);r(10,2+dy,2,2,HAIR);r(10,6+dy,1,1,'#222');r(11,8+dy,1,1,'#c46a6a')}
 // руки и что в руках
 if(hold==='phone'){r(9,12+dy,2,5,SWD);r(11,9+dy,2,3,'#111');r(11,10+dy,1,1,'#7fd3ff')}
 else if(hold==='cook'){r(9,13,5,2,SWD);r(13,12,3,1,'#555');r(15,11,1,1,'#555')}
 else if(hold==='read'){r(9,13,3,2,SWD);r(11,11,4,5,'#3b9aa8');r(12,12,2,3,'#fff3d6')}
 else if(hold==='scold'){r(10,4,2,8,SWD);r(10,2,1,2,SK)}
 else r(8,12+dy,2,8,SWD);
 outline(cvs);return cvs}
var HUM={},HUMK=function(p,f,h){var pl=MODE==='nb'?'nb':'',k=p+f+h+pl;return HUM[k]||(HUM[k]=mkHuman(p,f,h,pl))};
var OICON={phone:'📱',cook:'🍳',read:'📖',clean:'🧹'};
function resetOwner(){strikes=0;var s0=OSP[0]||{x:0,z:5,act:'phone'};O={x:s0.x,z:s0.z,y:gh(s0.x,s0.z),dir:1,ph:0,state:'busy',t:5,spot:0,act:s0.act,path:[],pi:0,cool:0,item:null,sawAngel:false}}
resetOwner();
function owners(){return MODE==='owners'||MODE==='nb'}
function lizOn(){return MODE!=='nb'}
function OS(a,b){return MODE==='nb'?b:a}
function oRoomSame(){return room(B.x)===room(O.x)}
function angel(){return B.idle>=4}
function oMoveTo(x,z){O.path=pathTo(O,[x,z]);O.pi=0;O.state='walk'}
function oNext(){var k=items.filter(function(it){return it.knocked&&!it.fall});
 if(k.length&&Math.random()<.6){O.item=k[0];O.act='clean';oMoveTo(k[0].x,k[0].z);return}
 var n=O.spot;while(n===O.spot)n=Math.floor(Math.random()*OSP.length);O.spot=n;O.item=null;oMoveTo(OSP[n].x,OSP[n].z)}
function ownerUpdate(dt){
 O.t-=dt;O.cool-=dt;
 if(O.state==='walk'){var tg=O.path[O.pi];
  if(tg){var dx=tg[0]-O.x,dz=tg[1]-O.z,d=Math.hypot(dx,dz),st=2.6*dt;if(d<st){O.x=tg[0];O.z=tg[1];O.pi++}else{O.x+=dx/d*st;O.z+=dz/d*st;if(Math.abs(dx)>.05)O.dir=dx>0?1:-1;O.ph+=dt*6}}
  if(O.pi>=O.path.length){
   if(O.item){var it=O.item;it.knocked=false;it.fall=false;it.x=it.x0;it.z=it.z0;it.y=it.y0;O.item=null;say(OS('Хозяйка','Сосед'),OS('Опять всё на полу... Кто это сделал?','Это что за безобразие?! Кто тут хозяйничает?'));O.state='busy';O.t=1.5}
   else{var s=OSP[O.spot];O.act=s.act;if(s.face)O.dir=s.face;O.state='busy';O.t=4+Math.random()*3}}}
 else if(O.state==='busy'&&O.t<=0){O.state='warn';O.t=1.2;say(OS('Хозяйка','Сосед'),OS('Хм? Что это там за шум...','Кто там шуршит?! Опять кошки?'));tone(440,660,.2,'square',.05);if(oRoomSame())haptic('light')}
 else if(O.state==='warn'&&O.t<=0){O.state='look';O.t=2.2;O.sawAngel=false}
 else if(O.state==='look'){
  if(L.state==='chase'&&room(L.x)===room(O.x)&&O.cool<=0){flee();score+=80;fx('ПОДСТАВИЛА! +80',L.x,L.z,50);unlock('frame_lizik');say('Хозяйка','Лизик! А ну оставь Буню в покое!');O.cool=1.2}
  else if(oRoomSame()&&O.cool<=0&&!angel())caught();
  else if(oRoomSame()&&angel())O.sawAngel=true;
  if(O.state==='look'&&O.t<=0){
   if(O.sawAngel){score+=30;fx('АНГЕЛ! +30',B.x,B.z,50);unlock('angel');say(OS('Хозяйка','Сосед'),OS('Ну какая же ты лапочка, Буня!','Хм... показалось. Кошка как кошка.'))}
   if(Math.random()<.55)oNext();else{O.state='busy';O.t=3+Math.random()*3}}}
 else if(O.state==='scold'&&O.t<=0){O.state='busy';O.t=3+Math.random()*2}
 O.y+=(gh(O.x,O.z)-O.y)*Math.min(1,dt*10);
}
function caught(){strikes++;O.state='scold';O.t=1.4;O.cool=2;shake=.3;bang();haptic('heavy');fx('НЕЛЬЗЯ!',B.x,B.z,50);
 say(OS('Хозяйка','Сосед'),(MODE==='nb'?['Брысь отсюда!','Я тебя запомнил, хвостатая!','Всё! Последнее предупреждение!']:['Буня! Нельзя!','Буня, я всё вижу! Ещё раз — и в ванную!','Всё, Буня, последнее предупреждение!'])[Math.min(strikes-1,2)]);
 B.idle=0;lastHud='';hud();if(strikes>=BAL.strikes){run=false;setTimeout(caughtLose,700)}}
function caughtLose(){$('winH').textContent='ПОЙМАЛИ!';$('winT').textContent=(MODE==='nb'?'Сосед выставил Буню за дверь и позвонил хозяйке. ':'Хозяйка закрыла Буню в ванной до вечера. ')+'Счёт: '+score+'. Прикидывайся ангелом, когда смотрят!';endGame(false)}
function dareMult(){if(owners()&&oRoomSame()&&(O.state==='busy'||O.state==='walk')){unlock('dare');return 2}return 1}
function drawOwner(cx,cy){
 var sitting=O.state!=='walk'&&OSP[O.spot].sit&&!O.item&&Math.hypot(O.x-OSP[O.spot].x,O.z-OSP[O.spot].z)<.2;
 var hold=O.state==='scold'?'scold':(O.state==='busy'||O.state==='warn')?O.act:'';
 var spr=O.state==='walk'?HUMK('walk',Math.floor(O.ph)%2,''):HUMK(sitting?'sit':'stand',0,hold==='clean'?'':hold);
 var el=Math.round(O.y*11),sx=Math.round(X(O.x))-cx,sy=Math.round(Y(O.z))-cy-el;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(sx-7,sy-1,14,3);
 var d=(O.state==='look'||O.state==='scold')?(B.x>O.x?1:-1):O.dir;
 ctx.save();ctx.translate(sx,sy);if(d<0)ctx.scale(-1,1);ctx.drawImage(spr,-8,-31);ctx.restore()}
function drawRoomGlow(cx,cy){if(O.state!=='warn'&&O.state!=='look'&&O.state!=='scold')return;var RM=ROOMS[room(O.x)],rx=[RM.x0,RM.x1];
 ctx.fillStyle=O.state==='warn'?(Math.floor(tNow*6)%2?'rgba(255,90,40,.16)':'rgba(255,90,40,.05)'):O.state==='scold'?'rgba(255,40,40,.2)':'rgba(255,230,90,.2)';
 ctx.fillRect(X(rx[0])-cx,Y(-8)-cy,(rx[1]-rx[0])*U,16*U)}
function startChase(){R.rages++;R.chaseHits=0;unlock('rage');if(R.rages>=3)unlock('rage3');L.state='chase';L.chaseT=EASY?BAL.chaseTEasy:BAL.chaseT;L.hitCd=.7;banner('ЛИЗИК В ЯРОСТИ!\nБЕГИ!');say('Лизик',rline('rage'));hiss()}
function hit(){slap();haptic('heavy');hp--;R.hits++;R.chaseHits++;L.hitCd=1.1;B.inv=BAL.inv;L.hop=1;shake=.25;hiss();bang();var dx=B.x-L.x,dz=B.z-L.z,l=Math.hypot(dx,dz)||1;B.x+=dx/l*1.1;B.z+=dz/l*1.1;resolve(B,.38);fx('ШЛЁП!',B.x,B.z,50);say('Лизик',rline('hit'));lastHud='';hud();if(hp<=0){run=false;setTimeout(lose,600)}}
function lose(){$('winH').textContent='ЛИЗИК ПОБЕДИЛА';$('winT').textContent='Лизик загоняла Буню. Счёт: '+score+'. Не дразни старших!';endGame(false)}
function win(){run=false;unlock('win');if(DAILY)dailyWin();if(MODE==='owners'){unlock('owner_win');if(!strikes)unlock('owner_clean')}if(MODE==='nb'){unlock('visit');if(!strikes)unlock('visit_clean')}if(R.t<150)unlock('win_fast');if(!R.hits)unlock('win_full');$('winH').textContent='СОСЕД ДОСТАН!';$('winT').textContent='Счёт: '+score+'. '+(MODE==='nb'?'Сосед побежал жаловаться хозяйке, а Буня тихо вернулась домой через балкон.':'Лизик бегает от тебя по всей квартире, а сосед написал заявление в управляющую компанию.');endGame(true)}
function start(m,seed,daily){MODE=(m==='owners'||m==='nb')?m:'classic';HUM={};lastMode=MODE;DAILY=!!daily;buildLevel(seed||(1000+Math.floor(Math.random()*9000)));
 save.flats=save.flats||{};save.flats[SEED]=1;if(Object.keys(save.flats).length>=10)unlock('explorer');persist();
 resetGame();resetOwner();run=true;panel('');var flat='Квартира №'+SEED+(LV.duplex?' (двухуровневая)':'')+': '+ROOMS.map(function(R){return (R.fl===2&&R.type!=='stairs'?'2 эт. ':'')+(RNAMES[R.type]||RNAMES2[R.type])}).join(', ')+'.';say(DAILY?'Квартира дня':MODE==='nb'?'В гостях у соседа':'Новая квартира',MODE==='nb'?'Буня пробралась к соседу через балкон! '+flat+' Пакости при нём ×2, а когда ❗ — прикидывайся ангелом.':owners()?flat+' Пакости при хозяйке ×2, а когда над ней ❗ — жми «Прикинуться ангелом»!':flat)}
var lastMode='classic',DAILY=false;
function dayKey(d){d=d||new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function dailySeed(){return parseInt(dayKey().replace(/-/g,''),10)}
function dailyDone(){return save.daily&&save.daily.date===dayKey()&&save.daily.won}
function dailyWin(){var today=dayKey(),y=new Date();y.setDate(y.getDate()-1);gc({cmd:'submit',id:GCID.daily,value:gcTime(R.t)});
 if(dailyDone()){if(R.t<save.daily.best){save.daily.best=R.t;toast('Новый рекорд квартиры дня: '+fmtT(R.t))}return}
 save.streak=(save.lastDaily===dayKey(y))?(save.streak||0)+1:1;save.lastDaily=today;save.daily={date:today,won:1,best:R.t};
 save.fish+=50;toast('📅 Квартира дня пройдена! +50 🐟');unlock('daily');
 if(save.streak>=3&&!save.own.scarf){save.own.scarf=1;unlock('streak3');toast('🧣 Подарок: новогодний шарф! Надень в гардеробе')}persist()}
$('go').addEventListener('click',function(){start('classic')});$('go2').addEventListener('click',function(){start('owners')});$('again').addEventListener('click',function(){start(lastMode)});$('same').addEventListener('click',function(){start(lastMode,SEED,DAILY)});$('goD').addEventListener('click',function(){start('classic',dailySeed(),true)});$('goN').addEventListener('click',function(){start('nb')});
