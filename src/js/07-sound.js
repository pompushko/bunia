// ---------- sound (8-bit): все звуки синтезируются в коде, файлов и записей нет
// SFX — таблица звуков: [f0,f1,длительность,волна,громкость,разброс питча в центах,разброс громкости].
// Тон идёт f0 → f1 за первую половину и → f0*0.7 за вторую, громкость падает до нуля (как было).
// sfx(имя) играет звук. С Phaser (15-phaser.js) звуки при старте рендерятся в буферы и играют
// через this.sound; в #nophaser — старый путь, осциллятор WebAudio на каждый вызов.
// meow: f0 случайно 500–750 Гц, как раньше (±350 центов вокруг 612 Гц).
var SFX={
 meow:[612,1040,.3,'square',.07,350,.25],
 hiss:[260,180,.3,'sawtooth',.05,120,.2],
 clink:[1500,2200,.15,'square',.05,250,.35],
 bang:[110,55,.35,'square',.1,150,.15],
 miss:[300,200,.2,'sine',.08,80,.1],
 coo:[700,500,.15,'square',.05,200,.25],
 fish:[900,1400,.2,'square',.06,100,.1],
 ach:[660,1320,.25,'square',.06,0,0],
 buy:[880,1760,.2,'square',.06,0,0],
 warn:[440,660,.2,'square',.05,0,0],
 // случайные события (19-events.js)
 vacOn:[300,600,.3,'triangle',.06,0,.1],
 vacOff:[500,150,.4,'triangle',.06,0,.1],
 ding:[880,880,.25,'sine',.08,0,0],
 dong:[660,660,.35,'sine',.08,0,0],
 box:[200,120,.15,'triangle',.08,150,.2],
 ride:[500,900,.15,'square',.05,150,.2]};
// тихий фон партии по сезонам (только с Phaser): [волна, длительность ноты, громкость, ноты в Гц, 0 — пауза]
var AMB={
 ny:['triangle',.4,.022,[659,784,880,784,659,587,523,587]],
 hw:['sine',.6,.03,[220,0,262,0,233,0,196,0]],
 val:['sine',.45,.022,[523,659,784,659,587,698,880,698]],
 mar:['triangle',.4,.018,[784,880,988,1175,988,880,784,659]]};
// muted берётся из save.mute в 10-progress.js (сохранение грузится позже этого файла)
var muted=false,ac=null;
function vary(r){return r?(Math.random()*2-1)*r:0}
function tone(f0,f1,dur,type,vol){if(muted)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type||'square';o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur*.5);o.frequency.linearRampToValueAtTime(f0*.7,t+dur);g.gain.setValueAtTime(vol||.07,t);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+dur+.02)}catch(e){}}
// путь без Phaser: тот же звук осциллятором, питч и громкость с тем же разбросом
function sfx(name){var s=SFX[name];if(!s)return;var k=Math.pow(2,vary(s[5])/1200);tone(s[0]*k,s[1]*k,s[2],s[3],s[4]*(1+vary(s[6])))}
function setMuted(v){muted=!!v;save.mute=muted?1:0;persist();$('mute').textContent=muted?'🔇':'🔊'}
function meow(){sfx('meow')}function hiss(){sfx('hiss')}function clink(){sfx('clink')}function bang(){sfx('bang')}
