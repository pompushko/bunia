var $=function(i){return document.getElementById(i)};
// параметры из хэша адреса: #hw (старый вид, сезон) или #season=hw&seed=123&mode=owners&test&auto&fps
// test — тестовый режим: не читает и не пишет сохранение, ничего не шлёт в Game Center (см. 14-test.js)
// Тестовые ключи в хэше адреса (#test&seed=…, см. 14-test.js). В App Store-сборке (tools/build.py --release)
// блоки //@test{ … //@}test вырезаются, а строки «//@release » раскомментируются: хэш не читается вообще.
//@test{
var HQ=(function(){var q={},h=(location.hash||'').slice(1);h.split('&').forEach(function(p){if(!p)return;var i=p.indexOf('=');if(i<0)q[decodeURIComponent(p)]=true;else q[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1))});return q})(),TEST=!!HQ.test;
//@}test
//@release var HQ={},TEST=false;
// Phaser 4 (Bunia/Game/phaser.min.js) ведёт главный цикл и вывод на экран, см. 15-phaser.js. #nophaser — старый цикл
var EXT_LOOP=!!(window.Phaser&&!HQ.nophaser);
var IMG_B='data:image/jpeg;base64,__BUNYA_FACE__',IMG_L='data:image/jpeg;base64,__LIZIK_FACE__';
var INK='#1d1822',U=16,WW=384,WHT=256;
var X=function(u){return (u-WX0)*U},Y=function(u){return (u+8)*U};
var cv=$('cv'),ctx=cv.getContext('2d'),VW=144,VH=256,sc=1;
function resize(){var a=innerWidth/innerHeight;if(a<1){VW=144;VH=Math.round(144/a)}else{VH=176;VW=Math.round(176*a)}
 cv.width=VW;cv.height=VH;sc=innerWidth/VW;ctx.imageSmoothingEnabled=false}
addEventListener('resize',resize);resize();
