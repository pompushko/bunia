// ---------- collision
function gh(x,z){var h=0;for(var i=0;i<boxes.length;i++){var b=boxes[i];if(b.climb&&Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2&&b.top>h)h=b.top}return h}
function resolve(p,R){
 for(var i=0;i<boxes.length;i++){var b=boxes[i];if(!b.solid)continue;
  var cx=Math.max(b.x-b.w/2,Math.min(p.x,b.x+b.w/2)),cz=Math.max(b.z-b.d/2,Math.min(p.z,b.z+b.d/2));
  var dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
  if(d2<R*R){if(d2>1e-6){var d=Math.sqrt(d2);p.x=cx+dx/d*R;p.z=cz+dz/d*R}
   else{var px=b.w/2-Math.abs(p.x-b.x),pz=b.d/2-Math.abs(p.z-b.z);if(px<pz)p.x+=(p.x>=b.x?1:-1)*(px+R);else p.z+=(p.z>=b.z?1:-1)*(pz+R)}}}
 p.x=Math.max(WX0+.6,Math.min(WX1-.6,p.x));p.z=Math.max(-7.5,Math.min(7.6,p.z))}
