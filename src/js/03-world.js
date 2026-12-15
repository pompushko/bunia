// ---------- world: boxes, furniture sprites
var boxes=[],furn=[];
function frect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
var DEC={
 bed:function(c,W,D,hp){frect(c,3,3,13,D-6,'#fff');frect(c,3,D-5,13,2,'#dde');for(var i=20;i<W-2;i+=8)frect(c,i,2,4,D-4,'#7889c4');frect(c,0,D+hp-3,W,3,'#7a5a3a')},
 sofaSeat:function(c,W,D,hp){frect(c,0,0,5,D,'#2f7480');frect(c,W-5,0,5,D,'#2f7480');frect(c,Math.round(W/3),2,1,D-3,'#2a6670');frect(c,Math.round(W*2/3),2,1,D-3,'#2a6670');for(var i=7;i<W-7;i+=6)frect(c,i,D+2,1,1,'#2a6670')},
 sofaBack:function(c,W,D,hp){for(var i=6;i<W-6;i+=10)frect(c,i,D+3,1,hp-8,'#245a63');frect(c,0,D+hp-3,W,3,'#245a63')},
 shelf:function(c,W,D,hp){var cols=['#c0504d','#e8a838','#3b9aa8','#8a6bb0','#6aa84f'];for(var r=0;r<2;r++){var y=D+3+r*10;frect(c,2,y+8,W-4,2,'#5a3d28');for(var i=3,k=0;i<W-6;i+=4,k++)frect(c,i,y+(k%3),3,8-(k%3),cols[k%5])}},
 counter:function(c,W,D,hp){frect(c,6,2,20,D-4,'#35333a');[[11,5],[21,5],[11,11],[21,11]].forEach(function(p){frect(c,p[0]-2,p[1]-2,4,4,'#6b6872')});frect(c,38,3,18,D-6,'#9fb4c0');frect(c,44,5,4,2,'#fff');for(var i=4;i<W-4;i+=14)frect(c,i,D+4,10,hp-8,'#d9d2c3')},
 fridge:function(c,W,D,hp){frect(c,0,D+Math.round(hp*.33),W,1,'#9aa6ac');frect(c,W-6,D+4,2,6,'#7a868c');frect(c,W-6,D+Math.round(hp*.33)+4,2,8,'#7a868c')},
 wardrobe:function(c,W,D,hp){frect(c,Math.round(W/2),D,1,hp,'#5a3d28');frect(c,Math.round(W/2)-3,D+Math.round(hp/2),2,3,'#e8c86a');frect(c,Math.round(W/2)+2,D+Math.round(hp/2),2,3,'#e8c86a')},
 table:function(c,W,D,hp){for(var i=4;i<D;i+=5)frect(c,1,i,W-2,1,'#97683d');frect(c,2,D,3,hp,'#7a5230');frect(c,W-5,D,3,hp,'#7a5230')},
 tub:function(c,W,D,hp){frect(c,3,3,W-6,D-6,'#9fd3ea');frect(c,3,3,W-6,2,'#bfe6f5');frect(c,W-8,4,2,2,'#9aa6ac')},
 sink:function(c,W,D,hp){frect(c,2,2,W-4,D-4,'#bfe6f5');frect(c,Math.round(W/2)-1,0,2,3,'#9aa6ac')},
 toilet:function(c,W,D,hp){frect(c,2,Math.round(D*.35),W-4,Math.round(D*.6),'#dfe8ec');frect(c,3,Math.round(D*.45),W-6,Math.round(D*.35),'#bfe6f5');frect(c,1,0,W-2,4,'#e9f0f3')},
 washer:function(c,W,D,hp){frect(c,2,2,W-4,3,'#cfd8dc');var cx=Math.round(W/2),cy=D+Math.round(hp/2);for(var j=-5;j<=5;j++)for(var i=-5;i<=5;i++)if(i*i+j*j<=25)frect(c,cx+i,cy+j,1,1,i*i+j*j>16?'#6b747a':'#7fb7d4')},
 shoes:function(c,W,D,hp){var cols=['#c0504d','#3b9aa8','#e8a838','#6b4a2f','#8a6bb0'];for(var i=3,k=0;i<W-5;i+=7,k++){frect(c,i,3,5,3,cols[k%5]);frect(c,i,7,5,3,cols[(k+2)%5])}},
 aqua:function(c,W,D,hp){frect(c,0,0,W,D,'#2b3a44');frect(c,2,D+1,W-4,hp-3,'#5fb7d6');frect(c,2,D+1,W-4,2,'#9fdcef');frect(c,2,D+hp-5,W-4,3,'#e8d29a');for(var i=5;i<W-4;i+=9){frect(c,i,D+hp-11,2,7,'#3f9a4a');frect(c,i+2,D+hp-9,1,5,'#4fb85a')}frect(c,W-8,D+hp-7,3,3,'#8a8f94')},
 plain:function(){}
};
var PAL={aqua:['#2b3a44','#1d2a33'],tub:['#f4f8fa','#cfdbe2'],sink:['#f4f8fa','#cfdbe2'],toilet:['#f4f8fa','#cfdbe2'],washer:['#e9edf0','#c4ccd2'],shoes:['#8a6b4f','#6b4f38'],desk:['#7a5a3f','#5e4430'],armchair:['#c2703d','#9c5530'],bed:['#8ea0d8','#6677b0'],sofaSeat:['#3b9aa8','#2f7480'],sofaBack:['#2f7480','#24616b'],coffee:['#8a5e38','#6b4a2f'],shelf:['#9a7048','#7a5638'],counter:['#f1ece2','#cfc7b6'],fridge:['#e6edf0','#c3ced4'],wardrobe:['#9a7048','#7d5636'],ktable:['#b88050','#8f6038'],chair:['#9a7048','#7a5638'],nightstand:['#a47a50','#7d5a3a'],wall:['#f6efe2','#d8cbb2'],lowwall:['#d8cbb2','#bfae90']};
function furnSprite(type,W,D,hp){
 var cvs=mk(W,D+hp),c=cvs.getContext('2d'),p=PAL[type]||PAL.wall;
 frect(c,0,0,W,D,p[0]);frect(c,0,D,W,hp,p[1]);frect(c,0,0,W,1,'rgba(255,255,255,.35)');
 (DEC[{coffee:'table',ktable:'table',nightstand:'table',desk:'table',armchair:'sofaSeat'}[type]||type]||DEC.plain)(c,W,D,hp);
 outline(cvs);return cvs}
// opts: climb (walkable on top), tp (type), hpx
function add(type,x,z,w,d,h,climb,hpx){
 var W=Math.round(w*U),D=Math.round(d*U),hp=hpx!==undefined?hpx:Math.max(2,Math.round(h*11));
 var b={x:x,z:z,w:w,d:d,h:h,top:h,climb:!!climb,solid:!climb};boxes.push(b);
 var cvs=furnSprite(type,W,D,hp);
 var pad=1;var f={cv:cvs,sx:Math.round(X(x)-W/2)-pad,sy:Math.round(Y(z)-D/2-hp)-pad,key:climb?z-d/2:z+d/2};
 if(type==='wall'||type==='lowwall')f.key=z-d/2;
 furn.push(f);return f}
