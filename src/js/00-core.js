var $=function(i){return document.getElementById(i)};
var IMG_B='data:image/jpeg;base64,__BUNYA_FACE__',IMG_L='data:image/jpeg;base64,__LIZIK_FACE__';
var INK='#1d1822',U=16,WW=384,WHT=256;
var X=function(u){return (u-WX0)*U},Y=function(u){return (u+8)*U};
var cv=$('cv'),ctx=cv.getContext('2d'),VW=144,VH=256,sc=1;
function resize(){var a=innerWidth/innerHeight;if(a<1){VW=144;VH=Math.round(144/a)}else{VH=176;VW=Math.round(176*a)}
 cv.width=VW;cv.height=VH;sc=innerWidth/VW;ctx.imageSmoothingEnabled=false}
addEventListener('resize',resize);resize();
