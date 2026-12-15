// ---------- Phaser 4: главный цикл, вывод на экран и эффекты (перенос, шаги 1–3)
// Игра по-прежнему рисует кадр в свой маленький canvas cv (frame в 13-loop.js). Phaser:
//  - вызывает frame() из своего цикла (вместо requestAnimationFrame);
//  - показывает cv как текстуру на весь экран без сглаживания (pixelArt);
//  - эффекты поверх: искры при ударе лапой, конфетти, когда сосед стучит в стену;
//  - шаг 2: всплывающие надписи fx() — текст Phaser с твином, тряска экрана — камера Phaser,
//    вспышка при ударе Лизика, крупная надпись «КОМБО ×N», замедление на ударе лапой (hit-stop).
//  - шаг 3: звук — буферы из таблицы SFX рендерятся при старте (OfflineAudioContext), играют через this.sound
//    со случайным питчем и громкостью; тихий сезонный фон (AMB) во время партии.
// Ввод, HUD и меню остаются в DOM, Phaser ввод выключен. Следующие шаги — в DEVELOPMENT.md, п. 23.
(function(){
 if(!EXT_LOOP)return;
 var host=document.createElement('div');host.id='phaser';
 host.style.cssText='position:fixed;inset:0;pointer-events:none';cv.parentNode.insertBefore(host,cv.nextSibling);cv.style.display='none';
 var scene,tex,img,sparks,confetti,vt=performance.now(),slow=0,snd=null,amb=null,played=0;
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
     scale:{start:3,end:1.5},rotate:{min:0,max:360},tint:[0xe8572f,0x3b9aa8,0xffd166,0x8a6bb0,0xffffff]});
    initSound(this)},
   update:function(time,delta){
    if(tex.width!==cv.width||tex.height!==cv.height)tex.setSize(cv.width,cv.height);
    // тряску рисует камера Phaser, а не сдвиг кадра в frame()
    if(shake>0){this.cameras.main.shake(Math.round(shake*900),.012);shake=0}
    // свои «часы» игры: на ударе лапой время на мгновение замедляется
    if(slow>0)slow-=delta;vt+=Math.min(delta,50)*(slow>0?.3:1);
    soundTick();
    frame(vt);tex.refresh();
    img.setDisplaySize(cv.width*sc,cv.height*sc)}}});
 // эффекты: оборачиваем существующие функции игры, логику не трогаем
 var slap0=slap;slap=function(){var r=slap0.apply(this,arguments);if(sparks){var s=toScreen((B.x+L.x)/2,(B.z+L.z)/2,Math.max(B.y,L.y)*11+10);sparks.explode(14,s[0],s[1])}return r};
 var hit0=hit;hit=function(){var r=hit0.apply(this,arguments);if(scene)scene.cameras.main.flash(140,255,70,70);return r};
 var slapHit=slap;slap=function(){slow=110;return slapHit.apply(this,arguments)};
 // всплывающие надписи: текст Phaser (тот же пиксельный шрифт), «выпрыгивает» и уплывает вверх
 var fx0=fx;fx=function(txt,ux,uz,lift){if(!scene)return fx0.apply(this,arguments);var s=toScreen(ux,uz,lift);
  var o=scene.add.text(s[0],s[1],txt,{fontFamily:fontFam(),fontSize:'12px',color:'#ffffff',stroke:'#1d1822',strokeThickness:4}).setOrigin(.5,1).setScale(.5).setDepth(20);
  scene.tweens.add({targets:o,scale:1,duration:160,ease:'Back.easeOut'});
  scene.tweens.add({targets:o,y:s[1]-48,alpha:0,delay:420,duration:600,ease:'Quad.easeIn',onComplete:function(){o.destroy()}})};
 // крупная надпись комбо от ×3
 var combo0=bumpCombo;bumpCombo=function(){var r=combo0.apply(this,arguments);if(scene&&combo>=3){
  var o=scene.add.text(innerWidth/2,innerHeight*.3,T('fx.combo',{n:combo}),{fontFamily:fontFam(),fontSize:'16px',color:'#ffd166',stroke:'#1d1822',strokeThickness:5}).setOrigin(.5).setScale(.3).setAngle(-6).setDepth(21);
  scene.tweens.add({targets:o,scale:1+Math.min(combo,10)*.06,angle:4,duration:220,ease:'Back.easeOut'});
  scene.tweens.add({targets:o,alpha:0,y:innerHeight*.3-24,delay:650,duration:350,onComplete:function(){o.destroy()}})}return r};
 var bang0=bang;bang=function(){var r=bang0.apply(this,arguments);if(confetti)confetti.explode(60,innerWidth/2,innerHeight*.42);return r};
 // ---- звук (шаг 3): те же 8-битные тоны, но готовыми буферами через менеджер звука Phaser
 function offline(len,build,done){try{var C=window.OfflineAudioContext||window.webkitOfflineAudioContext,sr=snd.context.sampleRate,
  oc=new C(1,Math.ceil(len*sr),sr);build(oc);oc.startRendering().then(done,function(){})}catch(e){}}
 function note(oc,t,f0,f1,f2,dur,type,vol,att){var o=oc.createOscillator(),g=oc.createGain();o.type=type;
  o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur*.5);o.frequency.linearRampToValueAtTime(f2,t+dur);
  g.gain.setValueAtTime(att?0:vol,t);if(att)g.gain.linearRampToValueAtTime(vol,t+att);g.gain.linearRampToValueAtTime(0,t+dur);
  o.connect(g);g.connect(oc.destination);o.start(t);o.stop(t+dur+.02)}
 function initSound(sc){snd=sc.sound;if(!snd.context)return;
  Object.keys(SFX).forEach(function(k){var s=SFX[k];
   offline(s[2]+.05,function(oc){note(oc,0,s[0],s[1],s[0]*.7,s[2],s[3],s[4])},function(buf){sc.cache.audio.add('sfx_'+k,buf)})});
  var a=SEAS&&AMB[SEAS];if(a)offline(a[1]*a[3].length,function(oc){a[3].forEach(function(f,i){if(f)note(oc,i*a[1],f,f,f,a[1]*.95,a[0],a[2],.03)})},
   function(buf){sc.cache.audio.add('amb',buf);amb=snd.add('amb',{loop:true})})}
 function soundTick(){if(!snd)return;if(snd.mute!==muted)snd.setMute(muted);
  // пока iOS не разрешил звук (до первого касания), ничего не ставим в очередь — иначе всё заиграет разом
  if(amb&&!snd.locked){if(run&&!amb.isPlaying)amb.play();else if(!run&&amb.isPlaying)amb.stop()}}
 var sfx0=sfx;sfx=function(name){var s=SFX[name];if(!s||!snd||!snd.context)return sfx0(name);
  if(muted||snd.locked||!snd.game.cache.audio.exists('sfx_'+name))return;
  snd.play('sfx_'+name,{detune:vary(s[5]),volume:1+vary(s[6])});played++};
 // тестовый режим: состояние звука в лог раз в 10 с (виден в tools/iphone_test.py)
 if(TEST&&HQ.fps)setInterval(function(){var s='SND '+JSON.stringify(window.__bunia.snd());try{window.webkit.messageHandlers.log.postMessage(s)}catch(e){}},10000);
 if(window.__bunia)window.__bunia.snd=function(){return {phaser:!!(snd&&snd.context),locked:snd?snd.locked:null,mute:snd?snd.mute:null,
  total:Object.keys(SFX).length,muted:muted,keys:snd?Object.keys(SFX).filter(function(k){return snd.game.cache.audio.exists('sfx_'+k)}).length:0,played:played,amb:amb?amb.isPlaying:null}};
})();
