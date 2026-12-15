// ---------- items
var items=[],NAMES={cup:'кружка',glass:'стакан',book:'книга',remote:'пульт',plant:'цветок',roll:'рулон бумаги',slippers:'тапки',tree:'ёлка',pumpkin:'тыква',candy:'конфеты',bouquet:'букет'};
// винительный падеж для кнопки «Скинуть …» (где отличается от NAMES)
var NAMES_ACC={cup:'кружку',book:'книгу',tree:'ёлку',pumpkin:'тыкву'};
function item(kind,x,z,y){items.push({kind:kind,x0:x,z0:z,y0:y,x:x,z:z,y:y,knocked:false,fall:false,vx:0,vz:0,vy:0,rot:0})}
function resetItems(){items.forEach(function(it){it.knocked=false;it.fall=false;it.x=it.x0;it.z=it.z0;it.y=it.y0;it.rot=0})}
function drawItem(it,sx,sy){var c=ctx,flat=it.knocked&&!it.fall;
 function r(a,b,w,h,col){c.fillStyle=col;c.fillRect(sx+a,sy+b,w,h)}
 if(it.kind==='cup'){if(flat){r(-3,-3,6,3,INK);r(-2,-2,4,1,'#fff')}else{r(-3,-6,6,6,INK);r(-2,-5,4,4,'#fff');r(3,-4,2,3,INK);r(-1,-4,2,1,'#6b4a2f')}}
 else if(it.kind==='glass'){if(flat){r(-4,-3,7,3,INK);r(-3,-2,5,1,'#b8e4f4')}else{r(-3,-9,5,9,INK);r(-2,-8,3,7,'#b8e4f4');r(-2,-5,3,4,'#6ac')}}
 else if(it.kind==='book'){r(-5,-5,10,5,INK);r(-4,-4,8,3,'#c0504d');r(-4,-4,8,1,'#e8a838')}
 else if(it.kind==='remote'){if(flat||it.fall){r(-5,-3,10,4,INK);r(-4,-2,8,2,'#444')}else{r(-2,-8,4,9,INK);r(-1,-7,2,7,'#444');r(-1,-6,2,1,'#e44')}}
 else if(it.kind==='roll'){if(flat){r(-14,-3,22,4,INK);r(-13,-2,20,2,'#fff');r(6,-5,6,6,INK);r(7,-4,4,4,'#fff');r(8,-3,2,2,'#ccc')}else{r(-4,-7,8,7,INK);r(-3,-6,6,5,'#fff');r(-1,-4,2,2,'#ccc')}}
 else if(it.kind==='slippers'){var g=flat?5:0;r(-7-g,-3,6,4,INK);r(-6-g,-2,4,2,'#ff9bb3');r(1+g,-4+(flat?2:0),6,4,INK);r(2+g,-3+(flat?2:0),4,2,'#ff9bb3')}
 else if(it.kind==='pumpkin'){var fl=Math.floor(tNow*4)%3;r(-6,-9,12,9,INK);r(-5,-8,10,7,'#ff8c1a');r(-3,-8,1,7,'#d96f0c');r(2,-8,1,7,'#d96f0c');r(-1,-11,2,3,'#3a7a2a');r(-4,-6,2,2,fl?'#ffe066':'#3b2a10');r(2,-6,2,2,fl?'#ffe066':'#3b2a10');r(-3,-3,6,1,fl?'#ffe066':'#3b2a10')}
 else if(it.kind==='candy'){if(flat){r(-7,-2,14,3,INK);r(-6,-1,4,1,'#ff4d8d');r(-1,-1,3,1,'#7a3b1a');r(3,-1,3,1,'#ffd166')}else{r(-5,-5,10,5,INK);r(-4,-4,8,3,'#ff1a5e');r(-1,-4,2,3,'#ffd166')}}
 else if(it.kind==='bouquet'){if(flat){r(-8,-3,14,4,INK);r(-7,-2,6,2,'#3f9a4a');r(-2,-2,2,2,'#ff9bb3');r(1,-2,2,2,'#ffd166');r(4,-2,2,2,'#ff4d4d')}else{r(-3,-6,6,6,INK);r(-2,-5,4,5,'#9fd3ea');r(-4,-12,9,7,INK);r(-3,-11,2,2,'#ff9bb3');r(0,-12,2,2,'#ffd166');r(2,-10,2,2,'#ff4d4d');r(-2,-8,4,2,'#3f9a4a')}}
 else if(it.kind==='tree'){var LC=['#ff4d4d','#ffd166','#7fd3ff','#9bff7f'],bl=Math.floor(tNow*3);
  if(flat){r(-18,-7,30,8,INK);for(var k=0;k<4;k++)r(-17+k*7,-6+(k%2),8-k,6-(k%2)*2,'#2f8f46');r(12,-5,4,4,'#ffd166');r(-22,-6,5,5,INK);r(-21,-5,3,3,'#8a5a30');
   for(var k=0;k<6;k++)r(-16+k*5,-3+(k%2)*2,1,1,LC[(k+bl)%4]);r(-26,0,2,2,'#ff4d4d');r(16,1,2,2,'#7fd3ff');r(-6,2,2,2,'#ffd166')}
  else{r(-3,-4,6,4,INK);r(-2,-3,4,3,'#8a5a30');[[11,-8],[9,-14],[7,-20],[5,-25]].forEach(function(l){r(-l[0]-1,l[1]-1,l[0]*2+2,7,INK);r(-l[0],l[1],l[0]*2,5,'#2f8f46');r(-l[0],l[1]+4,l[0]*2,1,'#24723a')});
   r(-2,-30,4,4,'#ffd166');r(-1,-31,2,6,'#ffd166');
   [[-7,-6],[4,-7],[-5,-12],[5,-11],[-3,-17],[3,-18],[0,-22],[-8,-9],[8,-5]].forEach(function(q,k){r(q[0],q[1],1,1,LC[(k+bl)%4])})}}
 else{if(flat){r(-8,-5,10,6,INK);r(-7,-4,8,4,'#3f9a4a');r(3,-3,4,4,'#c76a3b')}else{r(-6,-10,12,8,INK);r(-5,-9,10,6,'#3f9a4a');r(-3,-12,6,3,'#4fb85a');r(-4,-4,8,6,INK);r(-3,-3,6,4,'#c76a3b')}}}
