// ---------- loop
var last=performance.now();
function clampCam(v,lo,hi){return hi<lo?(lo+hi)/2:Math.max(lo,Math.min(hi,v))}
function frame(now){
 if(!EXT_LOOP)requestAnimationFrame(frame);
 var dt=Math.min(.05,(now-last)/1000);last=now;tNow+=dt;if(cd>0)cd-=dt;
 var moving=false;
 if(run){
  var ix=jx+(keys['arrowright']||keys['d']?1:0)-(keys['arrowleft']||keys['a']?1:0),iy=jy+(keys['arrowdown']||keys['s']?1:0)-(keys['arrowup']||keys['w']?1:0),il=Math.hypot(ix,iy);
  if(il>1){ix/=il;iy/=il;il=1}
  if(il>.1){moving=true;var s=BAL.bunSpeed*il;B.x+=ix*s*dt;B.z+=iy*s*dt;resolve(B,.38);if(Math.abs(ix)>.2)B.dir=ix>0?1:-1;B.ph+=dt*s*2.2}
  if(L.state==='flee'){var tg=L.path[L.pi];if(tg){var dx=tg[0]-L.x,dz=tg[1]-L.z,d=Math.hypot(dx,dz),st=BAL.lizFlee*dt;
    if(d<st){L.x=tg[0];L.z=tg[1];L.pi++}else{L.x+=dx/d*st;L.z+=dz/d*st;if(Math.abs(dx)>.1)L.dir=dx>0?1:-1;L.ph+=dt*11}}
   if(L.pi>=L.path.length){L.state='rest'}}
  if(L.state==='chase'){
   L.chaseT-=dt;L.hitCd-=dt;if(L.stun>0){L.stun-=dt;}else{
   var rl=room(L.x),rb=room(B.x),tgt=[B.x,B.z];
   if(rl!==rb){var pp=pathTo(L,[B.x,B.z]),right=rb>rl;pp=pp.filter(function(n,i){return i===pp.length-1||(right?n[0]>L.x:n[0]<L.x)});tgt=pp[0]}
   var cdx=tgt[0]-L.x,cdz=tgt[1]-L.z,cd2=Math.hypot(cdx,cdz);
   if(cd2>.05){var cs=Math.min((EASY?BAL.chaseEasy:BAL.chase)*dt,cd2);L.x+=cdx/cd2*cs;L.z+=cdz/cd2*cs;if(Math.abs(cdx)>.1)L.dir=cdx>0?1:-1;L.ph+=dt*13}
   resolve(L,.38);}
   if(L.stun<=0&&L.hitCd<=0&&B.inv<=0&&dist(L.x,L.z,B.x,B.z)<1.05&&Math.abs(L.y-B.y)<1.3)hit();
   if(run&&L.chaseT<=0){score+=150;fx(T('fx.survive',{n:150}),B.x,B.z,50);unlock('survive');if(!R.chaseHits)unlock('survive_clean');say(T('who.lizik'),T('say.lizSleep'));flee()}
  }
  if(moving||B.swat>0)B.idle=0;else B.idle+=dt;
  if(L.state==='rest')L.restT+=dt;else L.restT=0;
  if(B.idle>4&&!B.groomSaid&&L.state!=='chase'){B.groomSaid=1;say(T('who.bunya'),T('say.groom'))}if(B.idle<1)B.groomSaid=0;
  R.t+=dt;
  if(B.idle>4){unlock('groom');if(lizOn()&&L.state==='rest'&&dist(B.x,B.z,L.x,L.z)<2.6)unlock('groom_near')}
  if(B.idle>14)unlock('nap');
  var ci=climbId(B.x,B.z);if(ci>=0&&B.y>.4){R.climbed[ci]=1;if(Object.keys(R.climbed).length>=CLIMBN)unlock('climb_all')}
  if(B.inv>0)B.inv-=dt;if(B.swat>0)B.swat-=dt;if(L.swat>0)L.swat-=dt;sparks.forEach(function(s){s.t+=dt});sparks=sparks.filter(function(s){return s.t<.35});
  if(L.hop>0)L.hop=Math.max(0,L.hop-dt*3);
  if(B.lunge>0)B.lunge=Math.max(0,B.lunge-dt*4);
  if(combo>0&&performance.now()-lastAct>3500){combo=0}
  if(nb>0)nb=Math.max(0,nb-dt*BAL.nbDecay);
  if(owners())ownerUpdate(dt);
  evUpdate(dt,moving);
  pigeonsUpdate(dt);if(aqCool>0)aqCool-=dt;
  if(LV.duplex){var bf=ROOMS[room(B.x)].fl;if(bf&&bf!==R.floor){R.floor=bf;banner(T('floor.'+bf));if(bf===2)unlock('upstairs')}}
  var na=nearAngry(),nl=!na&&nearLizik(),ni=!na&&!nl&&nearItem();
  var naq=!na&&nearAqua()&&!nearLizik();
  $('actL').textContent=T(naq?'act.fish':na?'act.counter':(L.state==='chase'?'act.run':nl?'act.poke':(ni?'drop.'+ni.kind:'act.meow')));$('actE').textContent=naq?'🎣':na?'🥊':(L.state==='chase'?'💨':nl?'😾':(ni?'🫳':'😼'));
  var ek=!na&&evNear();if(ek&&(ek==='in'||!nl)){$('actL').textContent=T(ek==='in'?'act.meow':'act.'+ek);$('actE').textContent=ek==='ride'?'🤖':'📦'}
  if(owners()&&(O.state==='warn'||O.state==='look')&&oRoomSame()&&L.state!=='chase'){$('actL').textContent=T(angel()?'act.angelOk':'act.angel');$('actE').textContent='😇'}
  hud();
 }
 items.forEach(function(it){if(!it.fall)return;it.vy-=9*dt;it.x+=it.vx*dt;it.z+=it.vz*dt;it.y+=it.vy*dt;
  var g=gh(it.x,it.z);if(it.y<=g){it.y=g;if(Math.abs(it.vy)>1.4){it.vy=-it.vy*.35;it.vx*=.5;it.vz*=.5;clink()}else{it.fall=false;it.vx=it.vz=0}}});
 B.y+=(gh(B.x,B.z)-B.y)*Math.min(1,dt*14);if(B.ride)B.y=.28;L.y+=(gh(L.x,L.z)-L.y)*Math.min(1,dt*14);
 // camera
 var tx=X(B.x)-VW/2,ty=Y(B.z)-VH*.5;
 camX+=(clampCam(tx,-8,WW+8-VW)-camX)*Math.min(1,dt*6);camY+=(clampCam(ty,-50-Math.round(150/sc),WHT+14-VH)-camY)*Math.min(1,dt*6);
 var cx=Math.round(camX),cy=Math.round(camY);
 if(shake>0){shake-=dt;cx+=Math.round((Math.random()-.5)*6);cy+=Math.round((Math.random()-.5)*6)}
 // draw
 drawWorld(cx,cy,moving);
 if(owners()){tagO.style.display='';place(tagO,O.x,O.z,Math.round(O.y*11)+40);tagO.textContent=T(OS('tag.owner','tag.nb'))+' '+({walk:'🚶',warn:'❗',look:'👀',scold:'😠'}[O.state]||OICON[O.act]||'')}else tagO.style.display='none';
 place(tagB,B.x,B.z,el2(B)+34);if(lizOn()){tagL.style.display='';place(tagL,L.x,L.z,el2(L)+34)}else tagL.style.display='none';
 tagL.textContent=T('tag.lizik')+' '+(L.state==='chase'?(L.stun>0?'😵':'😡 '+Math.ceil(L.chaseT)):L.state==='flee'?'😾':(L.pokes?'💢':'💤'));
}
// ---------- отрисовка мира. Холст cv (#nophaser) рисует всё здесь; в Phaser drawWorld заменена (15-phaser.js),
// а worldList/drawEntry/furnExtra/drawSparks рисуют через ctx — там это «художник» Phaser в мировых координатах (cx=cy=0)
function worldList(withFurn){
 var dr=[];
 if(withFurn)furn.forEach(function(f){dr.push({k:f.key,f:f})});
 items.forEach(function(it){dr.push({k:it.z+.02,it:it})});
 if(owners())dr.push({k:O.z+.002,own:1});
 if(!B.hide)dr.push({k:B.z+.001,cat:B});evDraw(dr);if(lizOn())dr.push({k:L.z+.001,cat:L,liz:1});
 PG.forEach(function(g){if(g.st!=='away')dr.push({k:g.z+.003,pg:g})});
 dr.sort(function(a,b){return a.k-b.k});
 return dr}
function furnExtra(f,cx,cy){if(LV.aq&&f===LV.aq.f)drawAquaFish(cx,cy);if(f===backWall&&SEAS){var gy=backWall.sy-cy+9,bl=Math.floor(tNow*3),LC=SEASLC[SEAS];for(var gx=4,k=0;gx<WW;gx+=7,k++){var yy=gy+Math.round(Math.sin(k*.9)*2);ctx.fillStyle='#2a3a2a';ctx.fillRect(gx-cx,yy,7,1);ctx.fillStyle=LC[(k+bl)%4];ctx.fillRect(gx-cx+3,yy+1,2,2)}}}
function drawEntry(o,cx,cy,moving){
  if(o.f){ctx.drawImage(o.f.cv,o.f.sx-cx,o.f.sy-cy);furnExtra(o.f,cx,cy)}
  else if(o.own){drawOwner(cx,cy)}
  else if(o.pg){drawPigeon(o.pg,cx,cy)}
  else if(o.ev){o.ev(cx,cy)}
  else if(o.it){drawItem(o.it,Math.round(X(o.it.x))-cx,Math.round(Y(o.it.z)-o.it.y*11)-cy)}
  else{
   var c=o.cat,set=o.liz?SL:bunSet(),spr,el=Math.round(c.y*11);
   var shx=Math.round(X(c.x))-cx,shy=Math.round(Y(c.z))-cy;
   ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(shx-9,shy-el-1,18,3);
   var off=0,hop=0;
   if(o.liz){if(c.state==='chase')set=SLA;var rest=c.state==='rest';spr=rest?(L.pokes===0&&L.restT%17>12&&L.restT%17<15.5?idleSpr(set,6,1):idleSpr(set,20,1)):(set.walk[Math.floor(c.ph)%4]);hop=Math.round(Math.sin(c.hop*Math.PI)*8);off=c.hop>0?Math.round(Math.sin(tNow*70)*1.5):0;if(c.stun>0){off=Math.round(Math.sin(tNow*30)*2)}}
   else{if(moving)spr=set.walk[Math.floor(c.ph)%4];else spr=idleSpr(set,c.idle,0);off=Math.round(Math.sin(c.lunge*Math.PI)*5)*c.dir;if(!moving&&c.idle<4&&Math.floor(tNow/1.3)%4===3)off+=c.dir}
   if(c.swat>0)spr=c.swat>.32?set.swat0:(c.swat>.12?set.swat1:set.swat0);var sx=shx+off,sy=shy-el-hop;
   if(o.liz||c.inv<=0||Math.floor(tNow*14)%2){ctx.save();ctx.translate(sx,sy);if(c.dir<0)ctx.scale(-1,1);ctx.drawImage(spr,-15,-22);ctx.restore()}
   var sleeping=o.liz?(c.state==='rest'&&!(L.pokes===0&&L.restT%17>12&&L.restT%17<15.5)):(!moving&&c.idle>=14);
   if(sleeping)zzz(sx+c.dir*8,sy-20,o.liz?.5:0);
  }

}
function drawSparks(cx,cy){
 sparks.forEach(function(s){if(s.t<0)return;var sx=Math.round(X(s.x))-cx,sy=Math.round(Y(s.z)-s.y*11)-cy-14,r=2+Math.round(s.t*30);ctx.fillStyle='#fff';[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){ctx.fillRect(sx+d[0]*r-1,sy+d[1]*r-1,3,3)});ctx.fillStyle='#ffd166';[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(function(d){ctx.fillRect(sx+d[0]*(r-1)-1,sy+d[1]*(r-1)-1,2,2)});ctx.fillStyle='#e8572f';ctx.fillRect(sx-2,sy-2,4,4)});}
function drawWorld(cx,cy,moving){
 ctx.fillStyle='#2a2630';ctx.fillRect(0,0,VW,VH);
 ctx.drawImage(floorC,-cx,-cy);
 if(owners())drawRoomGlow(cx,cy);
 worldList(true).forEach(function(o){drawEntry(o,cx,cy,moving)});
 drawSparks(cx,cy);evNight(cx,cy)}
function idleSpr(set,idle,seed){
 var tt=tNow+seed*1.7,o={breath:Math.floor(tt/.75)%2,ear:(tt%5.3)<.18?1:0};
 if(idle<4){o.tail=[0,1,0,2][Math.floor(tt/.45)%4];o.blink=(tt%3.4)<.14?1:0;return set.get('stand',o)}
 if(idle<14){var cy=tt%2.8;o.tail=Math.floor(tt/.9)%2;if(cy<1.7){o.groom=Math.floor(tt/.22)%2?1:2}else{o.groom=0;o.blink=(cy>2.5)?1:0}return set.get('sit',o)}
 o.tail=(tt%4)<.5?1:0;o.breath=Math.floor(tt/1.1)%2;return set.get('rest',o)}
var ZG=[[1,1,1,1,1],[0,0,0,1,0],[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1]];
function zzz(sx,sy,seed){for(var i=0;i<3;i++){var p=((tNow*.6+i/3+seed)%1),zx=sx+Math.round(p*8+Math.sin(p*6)*2),zy=sy-Math.round(p*16),s=p<.5?1:1;ctx.globalAlpha=1-p;ZG.forEach(function(r,j){r.forEach(function(v,k){if(v){ctx.fillStyle='#1d1822';ctx.fillRect(zx+k+1,zy+j+1,1,1);ctx.fillStyle='#fff';ctx.fillRect(zx+k,zy+j,1,1)}})});}ctx.globalAlpha=1}
function el2(c){return Math.round(c.y*11)}
buildLevel(1000+Math.floor(Math.random()*9000));resetGame();resetOwner();meta();if(!EXT_LOOP)requestAnimationFrame(frame);
