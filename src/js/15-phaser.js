// ---------- Phaser 4: главный цикл, отрисовка мира, эффекты и звук (перенос, шаги 1–4)
// Phaser:
//  - вызывает frame() из своего цикла (вместо requestAnimationFrame);
//  - шаг 4: рисует мир сам, слоями, холст cv не используется (он остался только для #nophaser).
//    Камера мира: зум sc, прокрутка (cx,cy), фон #2a2630. Слой wl: пол — картинка из floorC, мебель — картинки
//    из готовых холстов furnSprite с глубиной f.key (раз на квартиру); вещи, коты, люди, голуби, события, искры,
//    подсветка комнаты, гирлянда и ночь — через PT, «художника» с интерфейсом 2D-контекста: функции отрисовки
//    из 13-loop.js и других частей те же, ctx на время кадра подменяется на PT. Каждый fillRect — картинка
//    1×1 с тоном и масштабом, drawImage — картинка из текстуры холста; объекты берутся из пула, глубина —
//    ключ сортировки записи (z) плюс порядковый номер, так что порядок рисования тот же, что на холсте.
//    Эффекты (надписи, частицы) — слой ui со своей камерой без зума;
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
 var scene,wl,ui,uiCam,sparks,confetti,vt=performance.now(),slow=0,snd=null,amb=null,played=0;
 function toScreen(ux,uz,lift){return w2s(X(ux),Y(uz)-lift)}
 new Phaser.Game({type:Phaser.AUTO,parent:host,pixelArt:true,backgroundColor:'#1d1822',banner:false,input:false,
  scale:{mode:Phaser.Scale.RESIZE,width:innerWidth,height:innerHeight},
  scene:{
   create:function(){scene=this;
    wl=this.add.layer();ui=this.add.layer();
    var cam=this.cameras.main.setOrigin(0,0).setBackgroundColor('#2a2630');uiCam=this.cameras.add(0,0,innerWidth,innerHeight);cam.ignore(ui);uiCam.ignore(wl);
    var g=this.make.graphics({},false);g.fillStyle(0xffffff);g.fillRect(0,0,2,2);g.generateTexture('px',2,2);g.generateTexture('px1',1,1);g.destroy();
    sparks=this.add.particles(0,0,'px',{emitting:false,speed:{min:60,max:180},lifespan:350,scale:{start:3,end:0},tint:[0xffffff,0xffe27a,0xff9a3c]});
    confetti=this.add.particles(0,0,'px',{emitting:false,speed:{min:120,max:320},angle:{min:200,max:340},gravityY:500,lifespan:1100,
     scale:{start:3,end:1.5},rotate:{min:0,max:360},tint:[0xe8572f,0x3b9aa8,0xffd166,0x8a6bb0,0xffffff]});
    ui.add([sparks,confetti]);initSound(this)},
   update:function(time,delta){
    if(uiCam.width!==this.scale.width||uiCam.height!==this.scale.height)uiCam.setSize(this.scale.width,this.scale.height);
    // тряску рисует камера Phaser, а не сдвиг кадра в frame()
    if(shake>0){this.cameras.main.shake(Math.round(shake*900),.012);shake=0}
    // свои «часы» игры: на ударе лапой время на мгновение замедляется
    if(slow>0)slow-=delta;vt+=Math.min(delta,50)*(slow>0?.3:1);
    soundTick();
    frame(vt)}}});
 // эффекты: оборачиваем существующие функции игры, логику не трогаем
 var slap0=slap;slap=function(){var r=slap0.apply(this,arguments);if(sparks){var s=toScreen((B.x+L.x)/2,(B.z+L.z)/2,Math.max(B.y,L.y)*11+10);sparks.explode(14,s[0],s[1])}return r};
 var hit0=hit;hit=function(){var r=hit0.apply(this,arguments);if(scene)scene.cameras.main.flash(140,255,70,70);return r};
 var slapHit=slap;slap=function(){slow=110;return slapHit.apply(this,arguments)};
 // всплывающие надписи: текст Phaser (тот же пиксельный шрифт), «выпрыгивает» и уплывает вверх
 var fx0=fx;fx=function(txt,ux,uz,lift){if(!scene)return fx0.apply(this,arguments);var s=toScreen(ux,uz,lift);
  var o=scene.add.text(s[0],s[1],txt,{fontFamily:fontFam(),fontSize:'12px',color:'#ffffff',stroke:'#1d1822',strokeThickness:4}).setOrigin(.5,1).setScale(.5).setDepth(20);ui.add(o);
  scene.tweens.add({targets:o,scale:1,duration:160,ease:'Back.easeOut'});
  scene.tweens.add({targets:o,y:s[1]-48,alpha:0,delay:420,duration:600,ease:'Quad.easeIn',onComplete:function(){o.destroy()}})};
 // крупная надпись комбо от ×3
 var combo0=bumpCombo;bumpCombo=function(){var r=combo0.apply(this,arguments);if(scene&&combo>=3){
  var o=scene.add.text(innerWidth/2,innerHeight*.3,T('fx.combo',{n:combo}),{fontFamily:fontFam(),fontSize:'16px',color:'#ffd166',stroke:'#1d1822',strokeThickness:5}).setOrigin(.5).setScale(.3).setAngle(-6).setDepth(21);ui.add(o);
  scene.tweens.add({targets:o,scale:1+Math.min(combo,10)*.06,angle:4,duration:220,ease:'Back.easeOut'});
  scene.tweens.add({targets:o,alpha:0,y:innerHeight*.3-24,delay:650,duration:350,onComplete:function(){o.destroy()}})}return r};
 var bang0=bang;bang=function(){var r=bang0.apply(this,arguments);if(confetti)confetti.explode(60,innerWidth/2,innerHeight*.42);return r};
 // ---- мир (шаг 4): слои Phaser вместо холста cv
 var floorImg=null,furnImgs=[],lastFloor=null,wallDirty=0,pool=[],used=0,prevUsed=0,seq=0,base=0,tk=0,texUse={},frameN=0,COL={};
 function col(s){var c=COL[s];if(c)return c;var m;
  if(s.charAt(0)==='#'){var h=s.slice(1);if(h.length===3)h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2];c=[parseInt(h,16),1]}
  else{m=s.match(/[\d.]+/g);c=[(+m[0]<<16)|(+m[1]<<8)|(+m[2]),m.length>3?+m[3]:1]}
  return COL[s]=c}
 // текстура для холста: один раз на холст (спрайты кешируются в catSet/HUMK/furnSprite), ключ хранится на самом холсте
 function key(cvs){var k=cvs.__tk;if(!k||!scene.textures.exists(k)){k=cvs.__tk='w'+(++tk);scene.textures.addCanvas(k,cvs)}texUse[k]=frameN;return k}
 function obj(k){var o=pool[used];if(!o){o=scene.add.image(0,0,k).setOrigin(0,0);wl.add(o);pool.push(o)}else if(o.texture.key!==k)o.setTexture(k);
  used++;if(!o.visible)o.setVisible(true);o.setDepth(base+(++seq)*1e-7);return o}
 var PT={fillStyle:'#000',globalAlpha:1,m:[1,0,0,1,0,0],st:[],
  save:function(){this.st.push([this.m.slice(),this.globalAlpha,this.fillStyle])},
  restore:function(){var s=this.st.pop();if(s){this.m=s[0];this.globalAlpha=s[1];this.fillStyle=s[2]}},
  translate:function(x,y){var m=this.m;m[4]+=m[0]*x+m[2]*y;m[5]+=m[1]*x+m[3]*y},
  scale:function(x,y){var m=this.m;m[0]*=x;m[1]*=x;m[2]*=y;m[3]*=y},
  rotate:function(r){var m=this.m,c=Math.cos(r),s=Math.sin(r),a=m[0],b=m[1],e=m[2],d=m[3];m[0]=a*c+e*s;m[1]=b*c+d*s;m[2]=e*c-a*s;m[3]=d*c-b*s},
  // прямоугольники рисуются без поворота (так во всём коде игры)
  fillRect:function(x,y,w,h){var m=this.m,c=col(this.fillStyle),x0=m[4]+m[0]*x,y0=m[5]+m[3]*y,x1=x0+m[0]*w,y1=y0+m[3]*h;
   obj('px1').setFlip(false,false).setRotation(0).setPosition(Math.min(x0,x1),Math.min(y0,y1)).setScale(Math.abs(x1-x0),Math.abs(y1-y0)).setTint(c[0]).setAlpha(c[1]*this.globalAlpha)},
  drawImage:function(cvs,x,y){var m=this.m,k=key(cvs),o=obj(k).setScale(1).setTint(0xffffff).setAlpha(this.globalAlpha);
   if(cvs===NC)scene.textures.get(k).refresh();
   if(Math.abs(m[1])>1e-9||Math.abs(m[2])>1e-9)o.setFlip(false,false).setRotation(Math.atan2(m[1],m[0])).setPosition(m[4]+m[0]*x+m[2]*y,m[5]+m[1]*x+m[3]*y);
   else{var x0=m[4]+m[0]*x,x1=x0+m[0]*cvs.width,y0=m[5]+m[3]*y,y1=y0+m[3]*cvs.height;o.setRotation(0).setFlip(m[0]<0,m[3]<0).setPosition(Math.min(x0,x1),Math.min(y0,y1))}}};
 // стена с фотографиями перерисовывается, когда фото загрузились: обновить её текстуру
 var bbw=buildBackWall;buildBackWall=function(){var r=bbw.apply(this,arguments);wallDirty=1;return r};
 // пол и мебель — раз на квартиру (buildLevel создаёт новый floorC)
 function syncStatic(){
  if(floorC!==lastFloor){lastFloor=floorC;wallDirty=0;
   // пол и мебель прошлой квартиры — свои холсты, больше не понадобятся: убрать вместе с текстурами
   (floorImg?[floorImg]:[]).concat(furnImgs).forEach(function(o){var k=o.texture.key;o.destroy();if(texUse[k]!==undefined){scene.textures.remove(k);delete texUse[k]}});furnImgs=[];
   // текстуры прошлых квартир и давно не нужных спрайтов — убрать (холст заведёт текстуру снова, если понадобится)
   Object.keys(texUse).forEach(function(k){if(texUse[k]<frameN-120){scene.textures.remove(k);delete texUse[k]}});
   floorImg=scene.add.image(0,0,key(floorC)).setOrigin(0,0).setDepth(-2000);wl.add(floorImg);
   furn.forEach(function(f){var o=scene.add.image(f.sx,f.sy,key(f.cv)).setOrigin(0,0).setDepth(f.key);wl.add(o);furnImgs.push(o)})}
  if(wallDirty&&backWall){wallDirty=0;scene.textures.get(key(backWall.cv)).refresh()}
  furnImgs.forEach(function(o){texUse[o.texture.key]=frameN});texUse[floorImg.texture.key]=frameN}
 drawWorld=function(cx,cy,moving){if(!scene)return;frameN++;syncStatic();
  scene.cameras.main.setZoom(sc).setScroll(cx,cy);
  used=0;seq=0;PT.m=[1,0,0,1,0,0];PT.st.length=0;PT.globalAlpha=1;var c0=ctx;ctx=PT;
  try{
   if(owners()){base=-1000;drawRoomGlow(0,0)}
   if(LV.aq&&LV.aq.f){base=LV.aq.f.key;furnExtra(LV.aq.f,0,0)}
   if(backWall&&SEAS){base=backWall.key;furnExtra(backWall,0,0)}
   worldList(false).forEach(function(o){base=o.k;drawEntry(o,0,0,moving)});
   base=1e5;drawSparks(0,0);
   base=1e6;PT.translate(cx,cy);evNight(cx,cy);
  }finally{ctx=c0}
  for(var i=used;i<prevUsed;i++)pool[i].setVisible(false);prevUsed=used};
//@test{
 if(window.__bunia)window.__bunia.gfx=function(){return {tex:Object.keys(texUse).length,all:scene?scene.textures.getTextureKeys().length:0,pool:pool.length,used:used,furn:furnImgs.length,zoom:scene?scene.cameras.main.zoom:0,cw:scene?scene.cameras.main.width:0,uw:uiCam?uiCam.width:0}};
//@}test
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
  ambSc=sc;ambLoad()}
 // сезонный фон: свой буфер на каждый праздник; праздник меняют в меню (pickSeas при новой партии) — фон переключается
 var ambSc=null,ambS;
 function ambLoad(){var s=SEAS,a=s&&AMB[s],key='amb_'+s;ambS=s;if(amb){amb.stop();amb.destroy();amb=null}if(!a)return;
  if(ambSc.cache.audio.exists(key)){amb=snd.add(key,{loop:true});return}
  offline(a[1]*a[3].length,function(oc){a[3].forEach(function(f,i){if(f)note(oc,i*a[1],f,f,f,a[1]*.95,a[0],a[2],.03)})},
   function(buf){if(!ambSc.cache.audio.exists(key))ambSc.cache.audio.add(key,buf);if(ambS===s&&!amb)amb=snd.add(key,{loop:true})})}
 function soundTick(){if(!snd)return;if(snd.mute!==muted)snd.setMute(muted);if(ambSc&&ambS!==SEAS)ambLoad();
  // пока iOS не разрешил звук (до первого касания), ничего не ставим в очередь — иначе всё заиграет разом
  if(amb&&!snd.locked){if(run&&!amb.isPlaying)amb.play();else if(!run&&amb.isPlaying)amb.stop()}}
 var sfx0=sfx;sfx=function(name){var s=SFX[name];if(!s||!snd||!snd.context)return sfx0(name);
  if(muted||snd.locked||!snd.game.cache.audio.exists('sfx_'+name))return;
  snd.play('sfx_'+name,{detune:vary(s[5]),volume:1+vary(s[6])});played++};
//@test{
 // тестовый режим: состояние звука в лог раз в 10 с (виден в tools/iphone_test.py)
 if(TEST&&HQ.fps)setInterval(function(){var s='SND '+JSON.stringify(window.__bunia.snd());try{window.webkit.messageHandlers.log.postMessage(s)}catch(e){}},10000);
 if(window.__bunia)window.__bunia.snd=function(){return {phaser:!!(snd&&snd.context),locked:snd?snd.locked:null,mute:snd?snd.mute:null,
  total:Object.keys(SFX).length,muted:muted,keys:snd?Object.keys(SFX).filter(function(k){return snd.game.cache.audio.exists('sfx_'+k)}).length:0,played:played,amb:amb?amb.isPlaying:null}};
//@}test
})();
