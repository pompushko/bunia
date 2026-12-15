// ---------- случайные события в партии: робот-пылесос, курьер с коробкой, ночь
// Какие события будут и когда — решает свой ГСЧ от seed квартиры (не RNG генератора: квартиры не меняются),
// поэтому у квартиры дня и «Той же ещё раз» события те же. Движение пылесоса и реакции котов — Math.random, как остальной геймплей.
// Первая партия нового игрока (обучение) — без событий. Тесты: #ev=none — без событий, #ev=night,vac,bell — включить
// сразу (пылесос через 2 с, курьер через 5 с). Числа — в BAL (08-state.js), подробно — DEVELOPMENT.md, «Случайные события».
// Хуки в коде игры: evStart (start), evUpdate/evNear/evDraw/evNight (frame), evAct (act), evNbMul/evNoise (addNb),
// evOwnerSleep/drawSleeper (drawOwner), evInfo (__bunia.state). Переменные без «=», чтобы не затереть партию,
// начатую из 14-test.js раньше, чем выполнился этот файл.
var EV,VAC,BOX,NC;
function evStart(){
 var r=rng32(Math.imul(SEED,40503)^0x5EED02),pN=r(),pV=r(),pB=r(),tV=r(),tB=r(),rV=r();
 EV={night:false,vacT:-1,bellT:-1,bell:false,noise:0,awake:0,sc:0,rideCd:0,door:null,bed:null};VAC=null;BOX=null;B.ride=false;B.hide=false;
 var first=MODE==='classic'&&!DAILY&&!save.tut&&!(save.games>0)&&!HQ.notut,f=HQ.ev?String(HQ.ev).split(','):null;
 if(f&&HQ.ev!==true){EV.night=f.indexOf('night')>=0;if(f.indexOf('vac')>=0)EV.vacT=2;if(f.indexOf('bell')>=0)EV.bellT=5}
 else if(!first){EV.night=pN<BAL.nightChance;
  if(pV<BAL.vacChance)EV.vacT=BAL.vacAt[0]+tV*(BAL.vacAt[1]-BAL.vacAt[0]);
  if(!EV.night&&pB<BAL.bellChance)EV.bellT=BAL.bellAt[0]+tB*(BAL.bellAt[1]-BAL.bellAt[0])}
 // пылесос — в комнате с полом (не балкон и не лестница), стартовая точка — тем же ГСЧ (floorPt берёт RNG)
 var vr=ROOMS.filter(function(q){return q.type!=='balc'&&q.type!=='stairs'}),VR=vr[Math.floor(rV*vr.length)]||ROOMS[0],r0=RNG;RNG=r;var vp=floorPt(VR,.3);RNG=r0;
 EV.vac={x:vp[0],z:vp[1],room:ROOMS.indexOf(VR)};
 // дверь: в прихожей — у нарисованной двери на задней стене, иначе у левой стены крайней комнаты
 var hall=ROOMS.filter(function(q){return q.type==='hall'})[0];
 EV.door=hall?[(hall.x0+hall.x1)/2,-6.2]:[ROOMS[0].x0+1.2,0];
 var bed=ROOMS.filter(function(q){return q.type==='bed'})[0]||ROOMS[0],bm=bed.main;
 EV.bed=bm&&bm.type==='bed'?[bm.x,bm.z]:[(bed.x0+bed.x1)/2,0];
 if(EV.night){banner(T('ev.night'));
  // хозяева (или сосед) спят в кровати, пока их не разбудит шум
  if(owners()){O.x=EV.bed[0];O.z=EV.bed[1];O.y=gh(O.x,O.z);O.act='sleep';O.state='busy';O.t=1e9}}}
function evNbMul(){return EV&&EV.night?BAL.nightNb:1}
function evOwnerSleep(){return !!(EV&&owners()&&O.act==='sleep'&&O.state==='busy')}
// шум (всё, что двигает шкалу соседа) будит спящих хозяев: «Хм?», потом смотрят по сторонам, как обычно
function evNoise(v){if(!evOwnerSleep())return;EV.noise+=v;if(EV.noise<BAL.nightWake)return;
 EV.noise=0;EV.awake=0;O.act='read';O.state='warn';O.t=1.2;say(T(OS('who.owner','who.nb')),T(OS('owner.wake','nbr.wake')));tone(440,660,.2,'square',.05);if(oRoomSame())haptic('light')}
function evUpdate(dt,moving){if(!EV)return;
 if(EV.vacT>=0&&!VAC&&R.t>=EV.vacT)vacOn();
 if(EV.bellT>=0&&!EV.bell&&R.t>=EV.bellT)bellRing();
 if(VAC)vacUpdate(dt);
 if(EV.sc>0)EV.sc-=dt;if(EV.rideCd>0)EV.rideCd-=dt;if(EV.noise>0)EV.noise=Math.max(0,EV.noise-dt*2);
 // верхом на пылесосе: едет вместе с ним, джойстик — спрыгнуть
 if(B.ride){if(moving||!VAC||!VAC.on)B.ride=false;else{B.x=VAC.x;B.z=VAC.z;B.dir=VAC.dir;B.idle=0}}
 // в коробке: не видно, Лизик не достанет, для хозяев — ангел (angel() в 12-owners.js); джойстик — вылезти
 if(B.hide){if(moving)B.hide=false;else{B.x=BOX.x;B.z=BOX.z+.05;B.inv=Math.max(B.inv,.15)}}
 // ночью проснувшиеся хозяева через nightAwake секунд идут обратно спать
 if(EV.night&&owners()&&O.act!=='sleep'&&!O.go){EV.awake+=dt;if(EV.awake>BAL.nightAwake&&O.state==='busy'){EV.awake=0;O.item=null;O.go={act:'sleep',t:1e9};oMoveTo(EV.bed[0],EV.bed[1])}}}
// ---------- робот-пылесос
function vacOn(){var v=EV.vac;VAC={x:v.x,z:v.z,y:0,room:v.room,a:Math.random()*Math.PI*2,dir:1,t:BAL.vacT,on:true,ph:0};
 banner(T('ev.vac'));tone(300,600,.3,'triangle',.06)}
function vacUpdate(dt){var v=VAC;v.ph+=dt;if(!v.on)return;
 v.t-=dt;if(v.t<=0){v.on=false;if(B.ride)say(T('who.bunya'),T('say.vacOff'));tone(500,150,.4,'triangle',.06);return}
 var s=BAL.vacSpeed*dt,ox=v.x,oz=v.z,RM=ROOMS[v.room];v.x+=Math.cos(v.a)*s;v.z+=Math.sin(v.a)*s;resolve(v,.4);
 // упёрся в стену, мебель или край комнаты — разворот в случайную сторону (под кровать и диван не заезжает)
 if(v.x<RM.x0+.6||v.x>RM.x1-.6||gh(v.x,v.z)>0||Math.hypot(v.x-ox,v.z-oz)<s*.5){v.x=ox;v.z=oz;v.a=Math.random()*Math.PI*2}
 if(Math.abs(Math.cos(v.a))>.2)v.dir=Math.cos(v.a)>0?1:-1;
 // вещи на полу: с Буней верхом — сбивает (как кнопкой, с очками), без неё — отодвигает
 items.forEach(function(it){if(it.knocked||it.y>.1||dist(it.x,it.z,v.x,v.z)>.75)return;
  if(B.ride)dropIt(it);else{var dx=it.x-v.x,dz=it.z-v.z,l=Math.hypot(dx,dz)||1;it.x+=dx/l*.15;it.z+=dz/l*.15}});
 // Лизик на полу пугается пылесоса; Буня верхом может наехать на неё даже в погоне
 if(lizOn()&&EV.sc<=0&&L.y<.3&&(B.ride||L.state==='rest')&&dist(L.x,L.z,v.x,v.z)<(B.ride?1.6:1.1)){EV.sc=3;
  if(B.ride){var p=Math.round(BAL.vacScare*bumpCombo());score+=p;fx(T('fx.vacScare',{n:p}),L.x,L.z,50);addNb(15);hiss()}
  L.stun=0;L.pokes=0;flee();say(T('who.lizik'),T('say.vacScare'));hud()}}
// ---------- курьер: звонок, хозяева и Лизик бегут к двери, остаётся коробка
function bellRing(){EV.bell=true;var d=EV.door;banner(T('ev.bell'));haptic('light');
 tone(880,880,.25,'sine',.08);setTimeout(function(){tone(660,660,.35,'sine',.08)},300);
 BOX={x:d[0]+.6,z:d[1]+1.3};resolve(BOX,.6);
 if(owners()&&O.state!=='scold'){O.item=null;O.go={act:'door',t:BAL.bellT};oMoveTo(d[0],d[1]);say(T(OS('who.owner','who.nb')),T(OS('owner.door','nbr.door')))}
 if(lizOn()&&L.state!=='chase'){L.path=pathTo(L,d);L.pi=0;L.state='flee';L.pokes=0;if(!owners())say(T('who.lizik'),T('say.bellLiz'))}}
// ---------- кнопка действия
function evNear(){if(!EV||!run)return '';if(B.hide)return 'in';if(B.ride||B.y>.3)return '';
 if(BOX&&dist(B.x,B.z,BOX.x,BOX.z)<1.1)return 'box';
 if(VAC&&VAC.on&&dist(B.x,B.z,VAC.x,VAC.z)<1.1)return 'ride';return ''}
function evAct(){var k=evNear(),p;if(!k)return false;
 if(k==='in'){meow();addNb(5);say(T('who.bunya'),T('say.boxMeow'))}
 else if(k==='box'){B.hide=true;B.ride=false;B.lunge=0;B.x=BOX.x;B.z=BOX.z+.05;tone(200,120,.15,'triangle',.08);haptic('light');
  if(!R.boxed){R.boxed=1;score+=BAL.boxPts;fx('+'+BAL.boxPts,BOX.x,BOX.z,30)}say(T('who.bunya'),T('say.box'))}
 else{B.ride=true;B.lunge=0;haptic('light');tone(500,900,.15,'square',.05);
  if(EV.rideCd<=0){EV.rideCd=6;p=Math.round(BAL.ridePts*bumpCombo());score+=p;fx(T('fx.ride',{n:p}),B.x,B.z,50);addNb(10)}say(T('who.bunya'),T('say.ride'))}
 hud();return true}
// ---------- отрисовка
function mkVac(on){var c=mk(16,9),x=c.getContext('2d');
 for(var j=0;j<9;j++)for(var i=0;i<16;i++){var dx=(i-7.5)/8,dy=(j-4)/4.5,q=dx*dx+dy*dy;if(q<=1){x.fillStyle=q>.7?'#6b7079':(j<4?'#4a4f58':'#3a3d44');x.fillRect(i,j,1,1)}}
 x.fillStyle='#8a8f98';x.fillRect(5,2,6,1);x.fillStyle=on?'#5be37a':'#e34a4a';x.fillRect(7,3,2,1);outline(c);return c}
var VACS=[mkVac(1),mkVac(0)];
function drawVac(cx,cy){var v=VAC,sx=Math.round(X(v.x))-cx,sy=Math.round(Y(v.z))-cy,bob=v.on&&Math.floor(v.ph*8)%2?1:0;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(sx-8,sy-1,16,3);ctx.drawImage(VACS[v.on&&Math.floor(v.ph*3)%3?0:1],sx-9,sy-9+bob)}
function drawBox(cx,cy){var sx=Math.round(X(BOX.x))-cx,sy=Math.round(Y(BOX.z))-cy;
 function r(a,b,w,h,c){ctx.fillStyle=c;ctx.fillRect(sx+a,sy+b,w,h)}
 r(-10,-1,20,3,'rgba(0,0,0,.28)');
 if(B.hide){var bl=(tNow%3.1)<.15;r(-6,-19,4,5,INK);r(2,-19,4,5,INK);r(-5,-18,2,4,'#f0b8a8');r(3,-18,2,4,'#f0b8a8');r(-6,-15,12,5,INK);r(-5,-14,10,4,'#f0c4b0');
  r(-3,-13,2,bl?1:2,bl?INK:'#7fc25a');r(2,-13,2,bl?1:2,bl?INK:'#7fc25a')}
 r(-10,-12,20,12,INK);r(-9,-11,18,10,'#c8975a');r(-9,-11,18,3,'#e0b47a');r(-1,-11,2,10,'#e8d29a');r(-9,-5,18,1,'#a87a45');
 if(!B.hide){r(-11,-14,8,3,INK);r(-10,-13,6,1,'#e0b47a');r(3,-14,8,3,INK);r(4,-13,6,1,'#e0b47a')}}
function evDraw(dr){if(!EV)return;if(VAC)dr.push({k:VAC.z-.01,ev:drawVac});if(BOX)dr.push({k:BOX.z,ev:drawBox})}
// ночь: темнота поверх мира, светлое пятно вокруг Буни (и лампа у хозяев, когда проснулись и смотрят)
function evHole(c,x,y,r){var g=c.createRadialGradient(x,y,r*.35,x,y,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function evNight(cx,cy){if(!EV||!EV.night)return;if(!NC||NC.width!==VW||NC.height!==VH)NC=mk(VW,VH);var c=NC.getContext('2d');
 c.globalCompositeOperation='source-over';c.clearRect(0,0,VW,VH);c.fillStyle='rgba(10,10,34,.86)';c.fillRect(0,0,VW,VH);c.globalCompositeOperation='destination-out';
 evHole(c,X(B.x)-cx,Y(B.z)-cy-B.y*11-8,BAL.nightR);
 if(owners()&&!evOwnerSleep())evHole(c,X(O.x)-cx,Y(O.z)-cy-O.y*11-16,O.state==='warn'||O.state==='look'||O.state==='scold'?40:18);
 if(VAC&&VAC.on)evHole(c,X(VAC.x)-cx,Y(VAC.z)-cy-4,10);
 c.globalCompositeOperation='source-over';ctx.drawImage(NC,0,0)}
// спящие хозяева: тот же спрайт человека, лёжа поперёк кровати, и «Z»
function drawSleeper(cx,cy){var spr=HUMK('stand',0,''),sx=Math.round(X(O.x))-cx,sy=Math.round(Y(O.z))-cy-Math.round(O.y*11);
 ctx.save();ctx.translate(sx,sy);ctx.rotate(-Math.PI/2);ctx.drawImage(spr,-8,-24);ctx.restore();zzz(sx-12,sy-10,.3)}
function evInfo(){return EV?{night:EV.night,vacT:Math.round(EV.vacT*10)/10,bellT:Math.round(EV.bellT*10)/10,vac:VAC?(VAC.on?'on':'off'):'',bell:EV.bell,box:!!BOX,ride:!!B.ride,hide:!!B.hide,owner:owners()?O.act+'/'+O.state:''}:null}
