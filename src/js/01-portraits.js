// ---------- photos -> pixel portraits
var imgB=new Image(),imgL=new Image();
function pixPortrait(img,cvs,n){var c=cvs.getContext('2d'),t=document.createElement('canvas');t.width=t.height=n;var tc=t.getContext('2d');tc.imageSmoothingEnabled=true;tc.drawImage(img,0,0,n,n);
 var d=tc.getImageData(0,0,n,n),p=d.data;for(var i=0;i<p.length;i+=4){p[i]=Math.round(p[i]/48)*48;p[i+1]=Math.round(p[i+1]/48)*48;p[i+2]=Math.round(p[i+2]/48)*48}
 tc.putImageData(d,0,0);c.imageSmoothingEnabled=false;c.drawImage(t,0,0,cvs.width,cvs.height)}
var pending=2;
function loaded(){if(--pending>0)return;pixPortrait(imgB,$('avB'),24);pixPortrait(imgB,$('duoB'),32);pixPortrait(imgL,$('duoL'),32);buildBackWall()}
imgB.onload=loaded;imgL.onload=loaded;imgB.src=IMG_B;imgL.src=IMG_L;
