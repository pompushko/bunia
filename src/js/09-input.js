// ---------- input
var keys={},jx=0,jy=0,jid=null,jc={x:0,y:0};
addEventListener('keydown',function(e){keys[e.key.toLowerCase()]=true;if(e.key===' '||e.key==='Enter'){e.preventDefault();act()}});
addEventListener('keyup',function(e){keys[e.key.toLowerCase()]=false});
var zone=$('joy'),knob=$('knob');
function jm(e){var dx=e.clientX-jc.x,dy=e.clientY-jc.y,R=48,l=Math.hypot(dx,dy);if(l>R){dx*=R/l;dy*=R/l}knob.style.transform='translate('+dx+'px,'+dy+'px)';jx=dx/R;jy=dy/R}
zone.addEventListener('pointerdown',function(e){jid=e.pointerId;try{zone.setPointerCapture(e.pointerId)}catch(_){}var r=zone.getBoundingClientRect();jc={x:r.left+r.width/2,y:r.top+r.height/2};jm(e)});
zone.addEventListener('pointermove',function(e){if(e.pointerId===jid)jm(e)});
function jend(e){if(e.pointerId===jid){jid=null;jx=jy=0;knob.style.transform='translate(0,0)'}}
zone.addEventListener('pointerup',jend);zone.addEventListener('pointercancel',jend);
$('act').addEventListener('pointerdown',function(e){e.preventDefault();act()});
$('mute').addEventListener('click',function(){muted=!muted;this.textContent=muted?'🔇':'🔊'});
function dist(ax,az,bx,bz){return Math.hypot(ax-bx,az-bz)}
var aqCool=0;
function nearAqua(){var a=LV.aq;if(!a||aqCool>0||B.y>.4)return false;if(!AQF.some(function(f){return !f.gone}))return false;return Math.abs(B.x-a.x)<a.w/2+.6&&Math.abs(B.z-(a.z+a.d/2+.5))<1.1}
function fishAct(){aqCool=3;var m=bumpCombo();if(Math.random()<BAL.aqChance){var f=AQF.filter(function(q){return !q.gone})[0];f.gone=true;R.fishC++;save.fish+=2;persist();var pt=Math.round(40*m);score+=pt;fx('РЫБКА! +'+pt+' (+2🐟)',B.x,B.z,50);say('Буня','Поймала! Ням.');unlock('aqua');if(R.fishC>=3)unlock('fisher');tone(900,1400,.2,'square',.06);haptic('medium');addNb(10)}
 else{score+=5;fx('ПЛЮХ! мимо',B.x,B.z,50);say('Буня','Плюх! Рыбка увернулась...');tone(300,200,.2,'sine',.08);addNb(5)}hud()}
function pigeonsUpdate(dt){PG.forEach(function(g){
 if(g.st==='walk'){g.t-=dt;g.ph+=dt*6;if(g.t<=0){g.t=rr(.6,2);g.tx=g.hx+(Math.random()-.5)*1.6;g.tz=g.hz+(Math.random()-.5)*1.2}
  if(g.tx!==undefined){var dx=g.tx-g.x,dz=g.tz-g.z,d=Math.hypot(dx,dz);if(d>.05){g.x+=dx/d*Math.min(d,dt*.8);g.z+=dz/d*Math.min(d,dt*.8);if(Math.abs(dx)>.02)g.dir=dx>0?1:-1}}
  if(run&&dist(B.x,B.z,g.x,g.z)<1.8){g.st='fly';g.vx=(g.x>=B.x?1:-1)*rr(3,4.5);g.dir=g.vx>0?1:-1;R.pigs++;score+=Math.round(25*dareMult());fx('КУРЛЫ! +25',g.x,g.z,30);tone(700,500,.15,'square',.05);addNb(8);if(R.pigs>=5)unlock('pigeons');hud()}}
 else if(g.st==='fly'){g.y+=dt*5;g.x+=g.vx*dt;g.ph+=dt*14;if(g.y>9){g.st='away';g.t=rr(7,11)}}
 else if(g.st==='away'){g.t-=dt;if(g.t<=0){g.st='land';g.x=g.hx-g.dir*3;g.z=g.hz;g.y=9}}
 else if(g.st==='land'){g.y-=dt*5;g.x+=(g.hx-g.x)*Math.min(1,dt*1.2);g.ph+=dt*14;if(g.y<=0){g.y=0;g.st='walk';g.t=1}}})}
function mkPigeon(fr,fly){var cvs=mk(12,9),x=cvs.getContext('2d');function r(a,b,w,h,c){x.fillStyle=c;x.fillRect(a,b,w,h)}
 r(2,4,7,3,'#8e95a3');r(1,4,2,2,'#6f7684');r(8,2,3,3,'#5f6573');r(8,5,2,1,'#6aa38a');r(9,5,1,1,'#8a6bb0');r(10,3,1,1,'#ff8c1a');r(11,4,1,1,'#e8b896');
 if(fly){if(fr%2){r(3,0,5,3,'#a9b0bd');r(4,0,3,1,'#6f7684')}else{r(3,7,5,2,'#a9b0bd')}}else{r(4,4,4,2,'#a9b0bd');r(4,5,3,1,'#6f7684');r(4,7,1,2,'#e88a8a');r(7,7,1,2,'#e88a8a');if(fr%2){x.clearRect(8,2,3,3);r(9,3,3,3,'#5f6573');r(11,4,1,1,'#e8b896');r(10,4,1,1,'#ff8c1a')}}
 outline(cvs);return cvs}
var PGS={w0:mkPigeon(0,0),w1:mkPigeon(1,0),f0:mkPigeon(0,1),f1:mkPigeon(1,1)};
function drawPigeon(g,cx,cy){var sx=Math.round(X(g.x))-cx,sy=Math.round(Y(g.z))-cy;if(g.y<1.5){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(sx-4,sy-1,8,2)}
 var spr=(g.st==='walk')?(Math.floor(g.ph)%2?PGS.w1:PGS.w0):(Math.floor(g.ph)%2?PGS.f1:PGS.f0);ctx.save();ctx.translate(sx,sy-Math.round(g.y*11));if(g.dir<0)ctx.scale(-1,1);ctx.drawImage(spr,-6,-9);ctx.restore()}
function drawAquaFish(cx,cy){var a=LV.aq;if(!a||!a.f)return;var f=a.f,W=Math.round(a.w*U),D=Math.round(a.d*U),gx=f.sx+1-cx,gy=f.sy+1+D-cy,gw=W-8,gh2=(a.hp||20)-8;
 AQF.forEach(function(q){if(q.gone)return;q.u+=q.s*0.016;if(q.u>1){q.u=1;q.s=-q.s}if(q.u<0){q.u=0;q.s=-q.s}var fx2=gx+3+Math.round(q.u*gw),fy=gy+2+Math.round(q.v*gh2+Math.sin(tNow*2+q.v*9));ctx.fillStyle=q.col;ctx.fillRect(fx2,fy,3,2);ctx.fillRect(q.s>0?fx2-1:fx2+3,fy-(Math.floor(tNow*6)%2),1,2);ctx.fillStyle='#111';ctx.fillRect(q.s>0?fx2+2:fx2,fy,1,1)});
 if(Math.floor(tNow*2)%3===0){ctx.fillStyle='#d8f3ff';ctx.fillRect(gx+gw-3,gy+4+Math.floor((tNow*8)%10),1,1)}}
function nearItem(){var best=null,bd=2;items.forEach(function(it){if(it.knocked)return;var d=dist(B.x,B.z,it.x,it.z);if(d<bd&&Math.abs(B.y-it.y)<.9){bd=d;best=it}});return best}
function nearAngry(){return lizOn()&&L.state==='chase'&&L.stun<=0&&dist(B.x,B.z,L.x,L.z)<1.9&&Math.abs(B.y-L.y)<1.2}
function nearLizik(){return lizOn()&&dist(B.x,B.z,L.x,L.z)<2.2&&Math.abs(B.y-L.y)<1.1&&L.state!=='chase'}
function addNb(v){nb+=v;if(nb>=100){nb=0;nbCount++;score+=200;banner(MODE==='nb'?'СОСЕД В ЯРОСТИ!\n+200':'СОСЕД СТУЧИТ\nВ СТЕНУ! +200');bang();shake=.5;unlock('neighbor');say('Сосед',rline(MODE==='nb'?'nbHome':'nb'));if(nbCount>=BAL.nbCalls)setTimeout(win,1700)}}
function bumpCombo(){var n=performance.now();combo=(n-lastAct<BAL.combo)?combo+1:1;lastAct=n;if(combo>=5)unlock('combo5');var dm=dareMult();if(dm>1)fx('ДЕРЗОСТЬ ×2',B.x,B.z,62);return (1+Math.min(combo,10)*.25)*dm}
function act(){
 if(!run||cd>0)return;
 if(owners()&&(O.state==='warn'||O.state==='look')&&oRoomSame()&&L.state!=='chase'){B.idle=Math.max(B.idle,4.2);B.lunge=0;cd=.3;say('Буня','*делает невинное лицо и умывается*');return}
 cd=.35;B.lunge=1;B.idle=0;
 if(nearAngry()){cd=.9;slap();haptic('medium');meow();L.stun=BAL.stun;L.hitCd=Math.max(L.hitCd,1.5);L.hop=1;
  var kx=L.x-B.x,kz=L.z-B.z,kl=Math.hypot(kx,kz)||1;L.x+=kx/kl*1.3;L.z+=kz/kl*1.3;resolve(L,.38);
  R.counters++;unlock('counter');if(R.counters>=3)unlock('counter3');var pc=Math.round(40*bumpCombo());score+=pc;fx('СДАЧИ! +'+pc,L.x,L.z,50);say('Буня','Сама получай! Ха!');addNb(10);hud();return}
 if(nearAqua()&&!nearLizik()){B.lunge=1;fishAct();return}
 if(nearLizik()){
  slap();var m=bumpCombo(),pts=Math.round(25*m);score+=pts;L.pokes++;unlock('poke');L.hop=1;meow();hiss();
  fx('+'+pts,L.x,L.z,40+L.y*11);addNb(15);say('Лизик',rline(['poke1','poke2','poke3'][Math.min(L.pokes,3)-1]));
  if(L.pokes>=BAL.pokes){L.pokes=0;score+=100;fx('ЗЛАЯ! +100',L.x,L.z,56);startChase()}
 }else{
  var it=nearItem();
  if(it){var m2=bumpCombo(),p2=Math.round(50*m2);score+=p2;it.knocked=true;R.drops++;
   if(['pumpkin','candy','bouquet'].indexOf(it.kind)>=0){unlock('season');score+=60;addNb(15);banner(it.kind==='pumpkin'?'БУ! ТЫКВА\nУКАТИЛАСЬ!':it.kind==='candy'?'КОНФЕТЫ\nРАССЫПАНЫ!':'БУКЕТ\nНА ПОЛУ!')}
   if(it.kind==='roll')unlock('roll');if(it.kind==='slippers')unlock('slippers');unlock('drop');if(R.drops>=items.length)unlock('drop_all');it.fall=true;
   var dx=it.x-B.x,dz=it.z-B.z,l=Math.hypot(dx,dz)||1;it.vx=dx/l*2.5+(Math.random()-.5);it.vz=dz/l*2.5+(Math.random()-.5);it.vy=3.2;
   if(it.kind==='tree'){it.fall=false;it.vx=it.vz=it.vy=0;score+=150;fx('ЁЛКА! +'+(p2+150),it.x,it.z,40);banner('ЁЛКА УПАЛА!\nС НОВЫМ ГОДОМ!');bang();shake=.5;haptic('heavy');unlock('tree');say('Буня','Дзынь-бдыщ! С Новым годом, сосед!');addNb(60)}
   else{fx('+'+p2,it.x,it.z,30+it.y*11);say('Буня',it.kind==='roll'?'Рулон размотан! Красота!':it.kind==='slippers'?'Тапки — мои! Сосед, ищи!':'Бряк! '+NAMES[it.kind].charAt(0).toUpperCase()+NAMES[it.kind].slice(1)+' на полу. Сосед слышал?');addNb(25)}}
  else{meow();addNb(5);say('Буня',MODE==='nb'?'Мяу! Скинь что-нибудь — сосед услышит.':'Мяу! Найди Лизика или что-нибудь скинь.')}
 }hud()}
function flee(){var far=SPOTS.map(function(s,i){return{i:i,d:dist(s[0],s[1],B.x,B.z)}}).filter(function(o){return o.i!==L.spot}).sort(function(a,b){return b.d-a.d});
 var pick=far[Math.floor(Math.random()*Math.min(3,far.length))].i;L.spot=pick;L.path=pathTo(L,SPOTS[pick]);L.pi=0;L.state='flee'}
var sparks=[];
function haptic(k){try{window.webkit.messageHandlers.haptic.postMessage(k)}catch(e){try{navigator.vibrate&&navigator.vibrate(k==='heavy'?60:25)}catch(_){}}}
function face(a,b){if(Math.abs(b.x-a.x)>.05)a.dir=b.x>a.x?1:-1}
function slap(){haptic('light');face(B,L);face(L,B);B.swat=.6;L.swat=.6;sparks.push({x:(B.x+L.x)/2,z:Math.max(B.z,L.z),y:Math.max(B.y,L.y),t:-.18})}
