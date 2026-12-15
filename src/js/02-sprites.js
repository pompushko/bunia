// ---------- sprite helpers
function hex(h){return [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)]}
function shade(h,f){var c=hex(h).map(function(v){return Math.max(0,Math.min(255,Math.round(v*f)))});return 'rgb('+c.join(',')+')'}
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function outline(cvs){var w=cvs.width,h=cvs.height,x=cvs.getContext('2d'),d=x.getImageData(0,0,w,h),o=x.createImageData(w,h),p=d.data,q=o.data,ink=hex(INK);
 function a(i,j){return i>=0&&j>=0&&i<w&&j<h&&p[(j*w+i)*4+3]>0}
 for(var j=0;j<h;j++)for(var i=0;i<w;i++){var k=(j*w+i)*4;
  if(p[k+3]>0){q[k]=p[k];q[k+1]=p[k+1];q[k+2]=p[k+2];q[k+3]=255}
  else if(a(i-1,j)||a(i+1,j)||a(i,j-1)||a(i,j+1)){q[k]=ink[0];q[k+1]=ink[1];q[k+2]=ink[2];q[k+3]=255}}
 x.putImageData(o,0,0)}
function mkCat(c,pose,ph,o){o=o||{};
 var cvs=mk(30,24),x=cvs.getContext('2d');
 function px(a,b,col){x.fillStyle=col;x.fillRect(a,b,1,1)}
 function ell(cx,cy,rx,ry,col){for(var j=-ry;j<=ry;j++)for(var i=-rx;i<=rx;i++)if(i*i/(rx*rx)+j*j/(ry*ry)<=1.05)px(cx+i,cy+j,col)}
 function ear(cx,by,h,col){for(var k=0;k<h;k++){var w=Math.max(1,Math.round((h-k)*.42));for(var i=-w+1;i<=w-1;i++)px(cx+i,by-k,col)}}
 var S=c.skin,D=c.shade;
 if(pose==='rest'){
  (o.tail?[[2,19],[1,19],[0,18],[0,17]]:[[2,19],[1,18],[1,17],[2,16]]).forEach(function(p){px(p[0],p[1],D)});
  ell(12,19,9,3,S);if(o.breath)ell(12,18,8,3,S);ell(22,21,3,1,S);
  if(c.patch){ell(9,18,2,1,c.patch);ell(15,20,2,1,c.patch)}
  ell(23,18,4,3,S);ear(21,15,o.ear?4:6,D);ear(25,15,6,S);px(25,14,c.earIn);px(25,13,c.earIn);px(25,12,c.earIn);
  ell(26,19,2,1,c.muzzle);px(28,18,'#e49aa0');
  if(c.patch)ell(23,16,3,1,c.patch);
  px(24,17,D);px(25,17,D);px(23,16,D);
  px(8,17,D);px(13,17,D);px(19,19,D);
 }else if(pose==='sit'){
  var g=o.groom||0,hx=g?18:17,hy=g===1?9:(g===2?8:7);
  (o.tail?[[5,22],[4,22],[3,22],[2,21],[2,20]]:[[5,22],[4,22],[3,21],[3,20],[4,19]]).forEach(function(p){px(p[0],p[1],D)});
  ell(10,18,5,4,S);if(o.breath)ell(14,13,4,6,S);else ell(14,14,4,6,S);
  x.fillStyle=D;x.fillRect(17,16,2,6);x.fillRect(17,21,3,1);
  x.fillStyle=S;if(g){x.fillRect(14,16,2,6);x.fillRect(14,21,3,1)}else{x.fillRect(15,16,2,6);x.fillRect(15,21,3,1)}
  if(c.patch){ell(9,17,2,1,c.patch);ell(13,12,1,2,c.patch);ell(7,19,1,1,c.patch)}
  px(11,15,D);px(13,18,D);
  ell(hx,hy,4,3,S);ear(hx-2,hy-2,o.ear?5:6,D);ear(hx+2,hy-2,6,S);px(hx+2,hy-4,c.earIn);px(hx+2,hy-5,c.earIn);
  if(c.patch)ell(hx,hy-2,3,1,c.patch);
  ell(hx+3,hy+1,2,1,c.muzzle);px(hx+5,hy,'#e49aa0');
  if(g||o.blink){px(hx+1,hy-1,D);px(hx+2,hy-1,D)}
  else if(c.grumpy){px(hx+1,hy-2,D);px(hx+2,hy-2,D);px(hx+3,hy-2,D);px(hx+2,hy-1,c.eye)}
  else{px(hx+1,hy-1,c.eye);px(hx+2,hy-1,'#111')}
  if(g){x.fillStyle=D;x.fillRect(18,hy+3,1,16-(hy+3));x.fillStyle=S;x.fillRect(19,hy+3,2,16-(hy+3));ell(21,hy+3,1,1,S);px(22,hy+3,'#e49aa0');px(21,hy+4,D);px(19,hy+5,D);if(g===1){px(hx+4,hy+2,'#e8707a');px(hx+5,hy+2,'#e8707a')}}
 }else{
  var seq=[0,2,2,0];
  var legs=[[7,D],[9,S],[15,D],[17,S]];
  legs.forEach(function(l,k){if(pose.indexOf('swat')===0&&k===3)return;var p=pose==='walk'?(ph+seq[k])%4:3,lift=p===0?2:(p===1?1:0),dx=p===0?1:(p===3?0:0);
   x.fillStyle=l[1];x.fillRect(l[0]+dx,17,2,5-lift);x.fillRect(l[0]+dx,22-lift-1,3,1)});
  var wag=(ph%2===0),TL=[[[2,13],[1,12],[0,11],[0,10],[wag?1:0,9]],[[2,13],[1,12],[1,11],[2,10],[3,9]],[[2,13],[1,13],[0,12],[0,11],[0,10]]];
  TL[pose==='stand'?(o.tail||0):0].forEach(function(p){px(p[0],p[1],D)});
  ell(11,14,8,4,S);if(o.breath)ell(11,13,7,4,S);ell(18,11,3,3,S);
  if(c.patch){ell(8,13,2,1,c.patch);ell(14,15,2,1,c.patch);ell(5,15,1,1,c.patch);ell(17,12,1,2,c.patch)}
  px(8,12,D);px(13,12,D);px(11,16,D);px(19,12,D);px(19,14,D);
  ell(22,10,4,3,S);ear(20,8,o.ear?5:7,D);ear(24,8,7,S);px(24,7,c.earIn);px(24,6,c.earIn);px(24,5,c.earIn);
  ell(25,11,2,1,c.muzzle);px(27,10,'#e49aa0');
  if(c.patch)ell(22,8,3,1,c.patch);
  if(c.grumpy){px(23,8,D);px(24,8,D);px(25,8,D);px(23,9,D);px(24,9,c.eye);if(c.angry){px(22,7,'#1d1822');px(23,8,'#1d1822');px(24,9,c.eye);px(25,9,c.eye);px(26,12,'#fff');px(25,12,'#1d1822');px(24,12,'#fff')}}
  else{px(23,9,c.eye);px(24,9,c.eye);px(24,9,'#111');px(23,8,D)}
  if(o.blink){px(23,9,D);px(24,9,D)}
  if(pose==='swat0'){x.fillStyle=S;x.fillRect(17,7,2,6);x.fillRect(19,4,2,4);px(19,3,'#fff');px(21,3,'#fff')}
  else if(pose==='swat1'){x.fillStyle=S;x.fillRect(18,13,8,3);x.fillStyle=D;x.fillRect(18,15,8,1);px(27,12,'#fff');px(27,14,'#fff');px(27,16,'#fff')}
 }
 if(c.costume){
  var A=pose==='sit'?{hx:(o.groom?18:17),hy:(o.groom===1?9:(o.groom===2?8:7)),bx:14,by:15,brx:4,bry:5}:pose==='rest'?{hx:23,hy:18,bx:12,by:19,brx:8,bry:3}:{hx:22,hy:10,bx:12,by:14,brx:7,bry:4};
  A.nx=pose==='rest'?20:(pose==='sit'?A.hx-3:19);A.ny=pose==='rest'?19:(pose==='sit'?A.hy+3:12);
  var K=c.costume,hx=A.hx,hy=A.hy;
  if(K==='sweater'){for(var sj=-A.bry;sj<=A.bry;sj++)for(var si=-A.brx;si<=A.brx;si++)if(si*si/(A.brx*A.brx)+sj*sj/(A.bry*A.bry)<=1.05){var col=((sj+A.bry)%3===1)?'#fff':'#c0392b';if(si*si/(A.brx*A.brx)+sj*sj/(A.bry*A.bry)>.7&&sj<0)col='#8e2a1f';px(A.bx+si,A.by+sj,col)}}
  else if(K==='bow'){[[-2,-1],[-2,0],[-2,1],[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1],[2,-1],[2,0],[2,1]].forEach(function(d){px(A.nx+d[0],A.ny+d[1],'#ff6fae')});px(A.nx-2,A.ny-1,'#ffc2dc');px(A.nx+1,A.ny-1,'#ffc2dc');px(A.nx,A.ny,'#c2185b');px(A.nx,A.ny-1,'#c2185b');px(A.nx,A.ny+1,'#c2185b')}
  else if(K==='glasses'){x.fillStyle='#ffd166';x.fillRect(hx-1,hy-2,7,1);x.fillStyle='#0b0b10';x.fillRect(hx,hy-1,2,2);x.fillRect(hx+3,hy-1,2,2);px(hx+2,hy-1,'#ffd166');px(hx,hy-1,'#7fd3ff');px(hx+3,hy-1,'#7fd3ff')}
  else if(K==='santa'){x.fillStyle='#fff';x.fillRect(hx-2,hy-3,5,1);x.fillStyle='#d62828';x.fillRect(hx-2,hy-4,4,1);x.fillRect(hx-1,hy-5,3,1);x.fillRect(hx,hy-6,2,1);px(hx+1,hy-7,'#d62828');px(hx+2,hy-7,'#fff');px(hx+3,hy-7,'#fff');px(hx+2,hy-8,'#fff')}
  else if(K==='scarf'){var SC=['#d62828','#fff','#2f8f46'];for(var q=-2;q<=2;q++){px(A.nx+q,A.ny,SC[(q+2)%3]);px(A.nx+q,A.ny+1,SC[(q+3)%3])}px(A.nx-1,A.ny+2,'#d62828');px(A.nx-1,A.ny+3,'#fff');px(A.nx-1,A.ny+4,'#d62828')}
  else if(K==='crown'){x.fillStyle='#f5c542';x.fillRect(hx-2,hy-4,5,2);px(hx-2,hy-5,'#f5c542');px(hx,hy-5,'#f5c542');px(hx+2,hy-5,'#f5c542');px(hx,hy-4,'#e63946')}
 }
 outline(cvs);return cvs}
function catSet(c){var s={c:c,cache:{},get:function(p,o){var k=p+JSON.stringify(o);return this.cache[k]||(this.cache[k]=mkCat(c,p,0,o))},walk:[0,1,2,3].map(function(i){return mkCat(c,'walk',i)}),stand:mkCat(c,'stand',0),rest:mkCat(c,'rest',0),swat0:mkCat(c,'swat0',0),swat1:mkCat(c,'swat1',0)};return s}
var BUNC={skin:'#5c5663',shade:'#433d4b',muzzle:'#2b2730',earIn:'#a47680',eye:'#d6df6e'},SB=catSet(BUNC),BSETS={'':SB};
function bunSet(k){k=k===undefined?(save.wear||''):k;if(!BSETS[k]){var cc={};for(var q in BUNC)cc[q]=BUNC[q];cc.costume=k;BSETS[k]=catSet(cc)}return BSETS[k]}
var SL=catSet({skin:'#ecccc1',shade:'#c6a39a',muzzle:'#f6ded6',earIn:'#d58f89',eye:'#cfd96a',patch:'#8f808a',grumpy:1});
var SLA=catSet({skin:'#f2b8ac',shade:'#c98a80',muzzle:'#f6ded6',earIn:'#e0605a',eye:'#ff3b2f',patch:'#8f808a',grumpy:1,angry:1});
