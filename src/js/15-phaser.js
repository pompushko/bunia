// ---------- Phaser 4: главный цикл и вывод на экран (пробный перенос, шаг 1)
// Игра по-прежнему рисует кадр в свой маленький canvas cv (frame в 13-loop.js). Phaser:
//  - вызывает frame() из своего цикла (вместо requestAnimationFrame);
//  - показывает cv как текстуру на весь экран без сглаживания (pixelArt);
//  - добавляет эффекты поверх: искры при ударе лапой, конфетти, когда сосед стучит в стену.
// Ввод, HUD и меню остаются в DOM, Phaser ввод выключен. Следующие шаги — в DEVELOPMENT.md, п. 23.
(function(){
 if(!EXT_LOOP)return;
 var host=document.createElement('div');host.id='phaser';
 host.style.cssText='position:fixed;inset:0;pointer-events:none';cv.parentNode.insertBefore(host,cv.nextSibling);cv.style.display='none';
 var scene,tex,img,sparks,confetti;
 function toScreen(ux,uz,lift){return w2s(X(ux),Y(uz)-lift)}
 new Phaser.Game({type:Phaser.AUTO,parent:host,pixelArt:true,backgroundColor:'#1d1822',banner:false,input:false,
  scale:{mode:Phaser.Scale.RESIZE,width:innerWidth,height:innerHeight},
  scene:{
   create:function(){scene=this;
    tex=this.textures.addCanvas('world',cv);
    img=this.add.image(0,0,'world').setOrigin(0,0);
    var g=this.make.graphics({},false);g.fillStyle(0xffffff);g.fillRect(0,0,2,2);g.generateTexture('px',2,2);g.destroy();
    sparks=this.add.particles(0,0,'px',{emitting:false,speed:{min:60,max:180},lifespan:350,scale:{start:3,end:0},tint:[0xffffff,0xffe27a,0xff9a3c]});
    confetti=this.add.particles(0,0,'px',{emitting:false,speed:{min:120,max:320},angle:{min:200,max:340},gravityY:500,lifespan:1100,
     scale:{start:3,end:1.5},rotate:{min:0,max:360},tint:[0xe8572f,0x3b9aa8,0xffd166,0x8a6bb0,0xffffff]})},
   update:function(){
    if(tex.width!==cv.width||tex.height!==cv.height)tex.setSize(cv.width,cv.height);
    frame(performance.now());tex.refresh();
    img.setDisplaySize(cv.width*sc,cv.height*sc)}}});
 // эффекты: оборачиваем существующие функции игры, логику не трогаем
 var slap0=slap;slap=function(){var r=slap0.apply(this,arguments);if(sparks){var s=toScreen((B.x+L.x)/2,(B.z+L.z)/2,Math.max(B.y,L.y)*11+10);sparks.explode(14,s[0],s[1])}return r};
 var bang0=bang;bang=function(){var r=bang0.apply(this,arguments);if(confetti)confetti.explode(60,innerWidth/2,innerHeight*.42);return r};
})();
