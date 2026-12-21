// ---------- процедурная квартира: buildLevel(seed)
var PG=[],AQF=[],WX0=-12,WX1=12,ROOMS=[],DOORS=[],SPOTS=[],OSP=[],CLIMBN=1,SEED=1,LV={},floorC=null,backWall=null,occ=[];
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var RNG=Math.random;
function rr(a,b){return a+RNG()*(b-a)}function ri(a,b){return Math.floor(rr(a,b+1))}function pick(a){return a[Math.floor(RNG()*a.length)]}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(RNG()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
var NOW=new Date(),SEAS_DATE=(function(){var h=HQ.season;if(['ny','hw','val','mar','none'].indexOf(h)>=0)return h==='none'?null:h;
 var m=NOW.getMonth(),d=NOW.getDate();if(m===11||m===0)return 'ny';if((m===9&&d>=15)||(m===10&&d<=2))return 'hw';if(m===1&&d<=15)return 'val';if(m===2&&d<=10)return 'mar';return null})(),SEAS=SEAS_DATE,SEASON=SEAS==='ny';
// Праздник можно выбрать в меню (🎄 → панель pSeas): save.seas '' — по календарю, 'ny'|'hw'|'val'|'mar'|'none'.
// «Квартира дня» всегда по календарю: ёлка тянет RNG, а планировка дня должна совпадать у всех. Хэш season= (тесты) важнее.
function pickSeas(){var s=save.seas;SEAS=(s&&!DAILY&&typeof HQ.season!=='string')?(s==='none'?null:s):SEAS_DATE;SEASON=SEAS==='ny'}
var SEASLC={ny:['#ff4d4d','#ffd166','#7fd3ff','#9bff7f'],hw:['#ff8c1a','#8a4dff','#ff8c1a','#3ad13a'],val:['#ff4d8d','#ffffff','#ff9bbf','#ff1a5e'],mar:['#ffd166','#ff9bb3','#9bff7f','#ffffff']};
function room(x){for(var i=0;i<ROOMS.length;i++)if(x<ROOMS[i].x1)return i;return ROOMS.length-1}
function pathTo(from,to){var r1=room(from.x),r2=room(to[0]),p=[];
 if(r1<r2){for(var r=r1;r<r2;r++)p.push([DOORS[r].x-1.3,DOORS[r].z],[DOORS[r].x+1.3,DOORS[r].z])}
 else if(r1>r2){for(var r=r1-1;r>=r2;r--)p.push([DOORS[r].x+1.3,DOORS[r].z],[DOORS[r].x-1.3,DOORS[r].z])}
 p.push(to);return p}
function fits(R,x,z,w,d,m){
 if(x-w/2<R.x0+.22||x+w/2>R.x1-.22||z-d/2<-8||z+d/2>7.8)return false;
 for(var i=0;i<occ.length;i++){var o=occ[i];if(x+w/2+m>o.x0&&x-w/2-m<o.x1&&z+d/2+m>o.z0&&z-d/2-m<o.z1)return false}
 for(var k=0;k<DOORS.length;k++){var D=DOORS[k];if(Math.abs(x-D.x)<w/2+2.2&&Math.abs(z-D.z)<d/2+2)return false}
 return true}
function occupy(x,z,w,d){occ.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})}
function tryPlace(R,w,d,mode,m){for(var k=0;k<60;k++){var x,z;
  if(mode==='back'){z=-8+d/2;x=rr(R.x0+.3+w/2,R.x1-.3-w/2)}
  else if(mode==='side'){x=RNG()<.5?R.x0+.25+w/2:R.x1-.25-w/2;z=rr(-7.8+d/2,7.6-d/2)}
  else{x=rr(R.x0+1+w/2,R.x1-1-w/2);z=rr(-6+d/2,6.5-d/2)}
  if(fits(R,x,z,w,d,m))return {x:x,z:z}}return null}
function put(R,type,w,d,h,climb,mode,m,hpx){var p=tryPlace(R,w,d,mode,m);if(!p)return null;var ff=add(type,p.x,p.z,w,d,h,climb,hpx);occupy(p.x,p.z,w,d);
 var s={type:type,x:p.x,z:p.z,w:w,d:d,top:h,climb:climb,room:R,f:ff,hp:hpx};if(climb)LV.surf.push(s);return s}
function furnish(R){var t=R.type,s;
 if(t==='bed'){
  s=put(R,'bed',4,3.6,.7,true,RNG()<.65?'back':'free',.9);R.main=s;
  if(s){var side=RNG()<.5?-1:1;for(var q=0;q<2;q++){var nx=s.x+side*2.75,nz=s.z-1.1;if(fits(R,nx,nz,1.2,1.2,.15)){add('nightstand',nx,nz,1.2,1.2,.7,true);occupy(nx,nz,1.2,1.2);LV.surf.push({type:'nightstand',x:nx,z:nz,w:1.2,d:1.2,top:.7,climb:true,room:R});break}side=-side}}
  put(R,'wardrobe',1.2,3.2,2.2,false,'side',.6,26);
  if(RNG()<.5)put(R,'shelf',2,.8,2.2,false,'back',.4,24);
 }else if(t==='liv'){
  var sw=Math.min(5.5,Math.max(4,R.x1-R.x0-3)),p=tryPlace(R,sw,3.2,'back',.9);
  if(p){add('sofaBack',p.x,-7.5,sw,1,1.5,false,16);add('sofaSeat',p.x,-5.9,sw,2.2,.7,true);occupy(p.x,-6.4,sw,3.2);
   s={type:'sofaSeat',x:p.x,z:-5.9,w:sw,d:2.2,top:.7,climb:true,room:R};LV.surf.push(s);R.main=s;
   var cz=-4.8+rr(1.6,2.8),cx=p.x+rr(-.6,.6);
   if(fits(R,cx,cz,2.6,1.4,.8)){add('coffee',cx,cz,2.6,1.4,.65,true);occupy(cx,cz,2.6,1.4);LV.surf.push({type:'coffee',x:cx,z:cz,w:2.6,d:1.4,top:.65,climb:true,room:R});LV.rugs.push([cx,cz])}}
  else R.main=put(R,'coffee',2.6,1.4,.65,true,'free',.9);
  if(!LV.aq&&RNG()<.6)LV.aq=put(R,'aqua',2.2,.9,1.3,false,'back',.2,20);
  put(R,'shelf',2,.8,2.2,false,'back',.4,24);
  if(RNG()<.6)put(R,'armchair',1.8,1.8,.7,true,'free',.9);
 }else if(t==='kit'){
  var cw=Math.min(6.4,Math.max(3.2,R.x1-R.x0-3.2));s=put(R,'counter',cw,1.2,1.1,false,'back',.3,15);R.counter=s;
  put(R,'fridge',1.4,1.4,2.4,false,RNG()<.5?'back':'side',.3,28);
  var tb=put(R,'ktable',2.8,2.2,.9,true,'free',1.5);R.main=tb;
  if(tb){[[-2,0],[2,0],[0,1.65],[0,-1.65]].forEach(function(o,i){var hx=tb.x+o[0],hz=tb.z+o[1];if(i<3||RNG()<.4){if(fits(R,hx,hz,.7,.7,.15)){add('chair',hx,hz,.7,.7,.7,false,7);occupy(hx,hz,.7,.7)}}})}
  LV.bowl=tryPlace(R,1,.6,'free',.3);
 }else if(t==='bath'){
  s=put(R,'tub',3,1.6,.8,true,'back',.4);R.main=s;
  put(R,'sink',1,.8,1.1,false,'back',.2,13);
  R.washer=put(R,'washer',1.2,1.1,1.1,true,RNG()<.6?'back':'side',.3,13);
  put(R,'toilet',.9,1.1,.6,false,'side',.4,8);
 }else if(t==='balc'){
  R.main=put(R,'coffee',1.6,1.2,.65,true,'free',.8);
  for(var pc=0;pc<3;pc++){var pp2=floorPt(R,.3);LV.pots.push(pp2)}
 }else if(t==='stairs'){
 }else if(t==='hall'){
  R.main=put(R,'shoes',2.2,.8,.6,true,'back',.3,8);
  put(R,'wardrobe',1.2,3.2,2.2,false,'side',.6,26);
 }else{
  s=put(R,'desk',3,1.2,.9,true,'back',.6);R.main=s;
  if(!LV.aq&&RNG()<.8)LV.aq=put(R,'aqua',2.2,.9,1.3,false,'back',.2,20);
  put(R,'shelf',2,.8,2.2,false,'back',.4,24);
  put(R,'armchair',1.8,1.8,.7,true,'free',.9);
 }}
function floorPt(R,m){for(var k=0;k<60;k++){var x=rr(R.x0+1,R.x1-1),z=rr(-5,6.8);if(fits(R,x,z,.8,.8,m||.2))return [x,z]}return [(R.x0+R.x1)/2,6.5]}
function buildLevel(seed){pickSeas();
 SEED=seed;RNG=rng32(seed*2654435761);
 boxes.length=0;furn.length=0;items.length=0;occ=[];ROOMS=[];DOORS=[];SPOTS=[];OSP=[];LV={surf:[],rugs:[],bowl:null,pots:[],aq:null};PG=[];AQF=[];
 var types=shuffle(['bed','liv','kit']);var duplex=false;if(RNG()<.4)types.splice(ri(0,types.length),0,'off');if(RNG()<.6)types.splice(ri(0,types.length),0,'bath');
 if(types.length>4&&RNG()<.5)types.splice(types.indexOf('off')>=0?types.indexOf('off'):0,types.indexOf('off')>=0?1:0);
 var hallLeft=RNG()<.5;if(RNG()<.5){if(hallLeft)types.unshift('hall');else types.push('hall')}
 if(RNG()<.45){if(hallLeft)types.push('balc');else types.unshift('balc')}
 if(types.length>=5&&RNG()<.45){var mid=Math.floor(types.length/2);if(types[mid]==='balc'||types[mid-1]==='balc')mid=Math.max(1,mid-1);types.splice(mid,0,'stairs');duplex=true}
 var WID={bed:[7,9],liv:[8,10],kit:[6.5,8],off:[6,7],bath:[5,6],hall:[4.5,5.5],balc:[4,5],stairs:[3,3.5]},ws=types.map(function(t){return Math.round(rr(WID[t][0],WID[t][1])*2)/2});
 var W=ws.reduce(function(a,b){return a+b},0);WX0=-W/2;WX1=W/2;WW=Math.round(W*U);
 var x=WX0,fl=1;types.forEach(function(t,i){if(t==='stairs')fl=2;ROOMS.push({type:t,x0:x,x1:x+ws[i],hue:RNG(),fl:t==='stairs'?0:fl});x+=ws[i]});LV.duplex=duplex;
 for(var i=0;i<ROOMS.length-1;i++)DOORS.push({x:ROOMS[i].x1,z:Math.round(rr(-3.5,4))});
 backWall={cv:mk(WW+18,53),sx:-9,sy:-47,key:-100};furn.push(backWall);
 boxes.push({x:0,z:-8.2,w:W+1,d:.4,h:2.6,top:2.6,climb:false,solid:true});
 add('wall',WX0-.2,0,.4,16.8,2.6,false,14);add('wall',WX1+.2,0,.4,16.8,2.6,false,14);add('lowwall',0,8.2,W+.8,.4,.5,false,5);
 DOORS.forEach(function(D){var a=D.z-1.6+8,b=8-(D.z+1.6);if(a>.3)add('wall',D.x,-8+a/2,.4,a,2.6,false,14);if(b>.3)add('wall',D.x,8-b/2,.4,b,2.6,false,14)});
 ROOMS.forEach(furnish);
 CLIMBN=LV.surf.length;
 ROOMS.forEach(function(R){if(R.type==='balc')for(var q=0;q<3;q++){var hp3=floorPt(R,.2);PG.push({x:hp3[0],z:hp3[1],hx:hp3[0],hz:hp3[1],y:0,st:'walk',t:rr(.5,2),dir:RNG()<.5?1:-1,ph:RNG()*4,vx:0,R:R})}});
 if(LV.aq)for(var q=0;q<3;q++)AQF.push({u:RNG(),v:.2+RNG()*.55,s:(RNG()<.5?1:-1)*(.08+RNG()*.12),col:pick(['#ff8c1a','#ffd166','#ff4d4d','#e8e8ff'])});
 // вещи на поверхностях
 function onSurf(kinds,prefer){var c=LV.surf.filter(function(s){return prefer.indexOf(s.type)>=0});if(!c.length)c=LV.surf;if(!c.length)return;var s=pick(c);
  for(var k=0;k<20;k++){var ix=s.x+rr(-s.w/2+.35,s.w/2-.35),iz=s.z+rr(-s.d/2+.3,s.d/2-.3),ok=true;items.forEach(function(it){if(Math.hypot(it.x0-ix,it.z0-iz)<.6)ok=false});if(ok){item(kinds,ix,iz,s.top);return}}}
 onSurf('remote',['sofaSeat','armchair']);onSurf('cup',['coffee','ktable','desk']);onSurf('book',['nightstand','desk','bed']);onSurf('glass',['ktable','coffee']);
 for(var e=ri(0,2);e>0;e--)onSurf(pick(['cup','book','glass']),['coffee','ktable','desk','nightstand','bed']);
 var pr=pick(ROOMS),pp=floorPt(pr,.4);item('plant',pp[0],pp[1],0);
 ROOMS.forEach(function(R){
  if(R.type==='bath'){var ws=R.washer;if(ws&&RNG()<.6)item('roll',ws.x+rr(-.2,.2),ws.z,ws.top);else{var bp=floorPt(R,.2);item('roll',bp[0],bp[1],0)}}
  if(R.type==='hall'){var hp2=floorPt(R,.2);item('slippers',hp2[0],hp2[1],0)}
  if(R.type==='liv'&&SEAS==='hw'){var pk=floorPt(R,.3);item('pumpkin',pk[0],pk[1],0)}
  if(R.type==='liv'&&SEAS==='val')onSurf('candy',['coffee','sofaSeat']);
  if(R.type==='liv'&&SEAS==='mar')onSurf('bouquet',['coffee','ktable','desk']);
  if(R.type==='liv'&&SEASON){var tp=null;for(var k=0;k<40&&!tp;k++){var tx=RNG()<.5?R.x0+1:R.x1-1,tz=rr(-6.5,-3);if(fits(R,tx,tz,1.4,1.4,.2))tp=[tx,tz]}if(!tp)tp=floorPt(R,.4);occupy(tp[0],tp[1],1.2,1.2);item('tree',tp[0],tp[1],0)}});
 // где спит Лизик и куда ходит хозяйка
 shuffle(LV.surf.filter(function(s){return ['bed','sofaSeat','armchair','coffee','ktable','desk','tub','washer'].indexOf(s.type)>=0})).forEach(function(s){SPOTS.push([s.x+rr(-s.w/4,s.w/4),s.z])});
 SPOTS.sort(function(a,b){var A=gh(a[0],a[1]),Bv=gh(b[0],b[1]);return Bv-A});
 while(SPOTS.length<5){var fr=pick(ROOMS);SPOTS.push(floorPt(fr,.3))}
 ROOMS.forEach(function(R){var m=R.main;
  if(R.type==='liv'&&m&&m.type==='sofaSeat')OSP.unshift({x:m.x+rr(-1,1),z:-5.5,act:'phone',sit:1,face:RNG()<.5?1:-1});
  else if(R.type==='kit'&&R.counter)OSP.push({x:R.counter.x,z:-6.2,act:'cook',face:1});
  else if(m&&R.type!=='bath'&&R.type!=='hall')OSP.push({x:m.x+(m.w/2+.6)*(RNG()<.5?1:-1),z:Math.min(6.5,m.z+m.d/2+.5),act:'read',face:1});
  var fp=floorPt(R,.4);OSP.push({x:fp[0],z:fp[1],act:pick(['phone','read']),face:RNG()<.5?1:-1})});
 var lr=room(SPOTS[0][0]),br=ROOMS.length>1?(lr+1+ri(0,ROOMS.length-2))%ROOMS.length:0;LV.bstart=floorPt(ROOMS[br],.5);
 buildFloor();buildBackWall();
 RNG=Math.random}
var WALLP={balc:['#9fd0ee','#c7e6f7'],stairs:['#e6dccb','#d6c9b2'],bath:['#e8f4f8','#bcdce8'],hall:['#cfd9c4','#b9c6ab'],bed:['#e5c8d2','#f0d6de'],liv:['#efe3cf','#f3e8d2'],kit:['#cfe3dc','#b0cdc2'],off:['#cfd8ea','#bac6de']};
var FLOORP={balc:[['#a6a6a6','#b8b8b8']],stairs:[['#b88a5a','#8f6a44']],bath:[['#9cc9dc','#bfe0ec'],['#c9d6dc','#e3ecef']],hall:[['#8d7a68','#7a6858'],['#7c6a5a','#6a5a4c']],bed:[['#b8a7cc','#a893c0'],['#a7c4b5','#93b3a2'],['#d1b0a0','#c19c8b']],off:[['#7f9a6e','#6f8a5e'],['#6e7f9a','#5e6f8a']],kit:[['#c3ced4','#e1e8eb'],['#d8c7a8','#eee2c8']],liv:[['#c9a074','#b78d60'],['#b0875c','#9a7449']]};
function buildFloor(){
 floorC=mk(WW,WHT);var fc=floorC.getContext('2d');
 ROOMS.forEach(function(R){var a=Math.round(X(R.x0)),b=Math.round(X(R.x1)),w=b-a,P=FLOORP[R.type][Math.floor(R.hue*FLOORP[R.type].length)];
  if(R.type==='bed'){frect(fc,a,0,w,WHT,P[0]);for(var y=0;y<WHT;y+=8)for(var x=a+((y>>3)&1)*4;x<b;x+=8)frect(fc,x,y,2,2,P[1])}
  else if(R.type==='liv'){frect(fc,a,0,w,WHT,P[0]);for(var y=0;y<WHT;y+=10){frect(fc,a,y,w,1,P[1]);for(var x=a+((y/10|0)%3)*37;x<b;x+=61)frect(fc,x,y,1,10,P[1])}}
 else if(R.type==='balc'){for(var y=0;y<WHT;y+=12)for(var x=a;x<b;x+=12)frect(fc,x,y,Math.min(12,b-x),12,(((x-a)/12+y/12)%2)?P[0]:P[1]);frect(fc,a,WHT-6,w,6,'#6b6b6b')}
  else if(R.type==='stairs'){frect(fc,a,0,w,WHT,P[0]);for(var y=0;y<WHT;y+=14){frect(fc,a,y,w,3,P[1]);frect(fc,a,y+3,w,1,'#e0b98a')}frect(fc,a,0,3,WHT,'#5e4430');frect(fc,b-3,0,3,WHT,'#5e4430')}
  else if(R.type==='bath'){for(var y=0;y<WHT;y+=8)for(var x=a;x<b;x+=8)frect(fc,x,y,Math.min(8,b-x),8,(((x-a)/8+y/8)%2)?P[0]:P[1])}
  else if(R.type==='hall'){frect(fc,a,0,w,WHT,P[0]);for(var y=0;y<WHT;y+=12)for(var x=a+((y/12|0)%2)*12;x<b;x+=24)frect(fc,x,y,12,12,P[1])}
  else if(R.type==='kit'){for(var y=0;y<WHT;y+=16)for(var x=a;x<b;x+=16)frect(fc,x,y,Math.min(16,b-x),16,(((x-a)/16+y/16)%2)?P[0]:P[1])}
  else{frect(fc,a,0,w,WHT,P[0]);for(var x=a;x<b;x+=6)frect(fc,x,0,1,WHT,P[1])}});
 LV.rugs.forEach(function(r){var x=Math.round(X(r[0])),y=Math.round(Y(r[1]));frect(fc,x-40,y-26,80,51,'#8a2f3a');frect(fc,x-38,y-24,76,47,'#c0504d');frect(fc,x-34,y-20,68,39,'#e8c9a0');frect(fc,x-32,y-18,64,35,'#b94a4a');for(var i=0;i<4;i++)frect(fc,x-24+i*14,y-2,8,8,'#e8c9a0')});
 if(LV.bowl){var bx=Math.round(X(LV.bowl.x))-7,by=Math.round(Y(LV.bowl.z))-4;frect(fc,bx,by,14,8,INK);frect(fc,bx+1,by+1,12,6,'#d44');frect(fc,bx+3,by+2,8,3,'#8a5a30')}
 DOORS.forEach(function(D){frect(fc,Math.round(X(D.x))-4,Math.round(Y(D.z-1.6)),8,Math.round(3.2*U),'#a78558')})}
function buildBackWall(){
 if(!backWall)return;var c=backWall.cv.getContext('2d'),BW=backWall.cv.width;c.clearRect(0,0,BW,53);
 frect(c,1,1,BW-2,5,'#f6efe2');var y0=7,o=9;frect(c,1,y0,BW-2,40,'#efe3cf');
 ROOMS.forEach(function(R,ri2){var a=Math.round(X(R.x0))+o,b=Math.round(X(R.x1))+o,P=WALLP[R.type],st=R.hue<.5?4:3;
  if(ri2===0)a=1;if(ri2===ROOMS.length-1)b=BW-1;
  if(R.type==='kit'||R.type==='bath'){frect(c,a,y0,b-a,40,P[0]);for(var gx=a;gx<b;gx+=8)frect(c,gx,y0,1,40,P[1]);for(var gy=y0;gy<y0+40;gy+=8)frect(c,a,gy,b-a,1,P[1])}
  else for(var x=a;x<b;x++)frect(c,x,y0,1,40,((x>>st)&1)?P[1]:P[0]);
  var wx=Math.round(a+(b-a)*(.2+R.hue*.45));
 if(R.type==='balc'){for(var x2=a;x2<b;x2++)for(var y2=0;y2<40;y2++)frect(c,x2,y0+y2,1,1,y2<20?'#9fd0ee':'#c7e6f7');var cl=a+Math.round((b-a)*R.hue*.6);frect(c,cl,y0+6,14,4,'#fff');frect(c,cl+4,y0+3,8,4,'#fff');frect(c,a,y0+24,b-a,2,INK);for(var rx2=a+2;rx2<b;rx2+=5)frect(c,rx2,y0+24,1,14,INK);frect(c,a,y0+36,b-a,2,INK)}
  else if(R.type==='stairs'){for(var k2=0;k2<6;k2++)frect(c,a+3+k2*Math.round((b-a-8)/6),y0+30-k2*5,Math.round((b-a-8)/6)+2,3,'#8f6a44');frect(c,a+2,y0+4,2,34,'#5e4430');frect(c,b-4,y0+4,2,34,'#5e4430')}
  else if(R.type==='hall'){var dx=Math.round((a+b)/2)-12;frect(c,dx,y0+2,24,36,INK);frect(c,dx+2,y0+4,20,34,'#7a5230');frect(c,dx+4,y0+7,16,12,'#8a6240');frect(c,dx+4,y0+22,16,12,'#8a6240');frect(c,dx+17,y0+21,2,3,'#ffd166');frect(c,dx+10,y0+10,4,2,'#ffd166')}
  else if(R.type==='bath'){var mx=Math.round((a+b)/2)-8;frect(c,mx,y0+5,16,20,INK);frect(c,mx+2,y0+7,12,16,'#d8eefa');frect(c,mx+3,y0+8,3,6,'#fff')}
  else if(R.type!=='balc'&&R.type!=='stairs'){frect(c,wx,y0+6,34,22,INK);frect(c,wx+2,y0+8,30,18,'#9fd0ee');frect(c,wx+16,y0+8,2,18,INK);frect(c,wx+2,y0+16,30,2,INK);frect(c,wx+4,y0+10,8,3,'#d8eefa')}});
 frect(c,1,y0+36,BW-2,4,'#8a6b4f');
 function pic(x,img){frect(c,x,y0+4,24,24,'#8a6b4f');frect(c,x+2,y0+6,20,20,INK);
  if(img.complete&&img.naturalWidth){var t=mk(20,20),tc=t.getContext('2d');tc.drawImage(img,0,0,20,20);var d=tc.getImageData(0,0,20,20),p=d.data;for(var i=0;i<p.length;i+=4){p[i]=Math.round(p[i]/48)*48;p[i+1]=Math.round(p[i+1]/48)*48;p[i+2]=Math.round(p[i+2]/48)*48}tc.putImageData(d,0,0);c.drawImage(t,x+2,y0+6)}}
 var LR=ROOMS.filter(function(R){return R.type==='liv'})[0]||ROOMS[0],mid=Math.round(X((LR.x0+LR.x1)/2))+o;
 var wx2=Math.round(X(LR.x0))+o+Math.round((X(LR.x1)-X(LR.x0))*(.2+LR.hue*.45));if(Math.abs(mid-wx2-17)<45)mid=wx2>mid-17?wx2-40:wx2+60;
 if(MODE==='nb'){frect(c,mid-28,y0+4,24,24,'#8a6b4f');frect(c,mid-26,y0+6,20,20,'#6aa84f');frect(c,mid-26,y0+18,20,8,'#3b7f3b');frect(c,mid-20,y0+9,5,5,'#ffd166');frect(c,mid+4,y0+4,24,24,'#8a6b4f');frect(c,mid+6,y0+6,20,20,'#9fd0ee');frect(c,mid+10,y0+14,12,4,'#3b9aa8');frect(c,mid+20,y0+12,3,3,'#3b9aa8')}
 else{pic(mid-28,imgB);pic(mid+4,imgL)}
 frect(c,0,0,BW,1,INK);frect(c,0,0,1,47,INK);frect(c,BW-1,0,1,47,INK);frect(c,0,46,BW,1,INK)}
