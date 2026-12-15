// ---------- обучение в первой партии и мягкая сложность
// Первая классическая партия нового игрока (в сохранении нет tut и ещё не было партий): подсказки по шагам и стрелка к цели,
// всю первую партию Лизик в погоне медленнее (3,6 вместо 4,4) и успокаивается быстрее (7 с вместо 9). #notut — выключить.
var EASY=false;
(function(){
 var box=document.createElement('div');box.className='tut';document.body.appendChild(box);
 var arrow=document.createElement('div');arrow.className='tutArrow';document.body.appendChild(arrow);
 var step=-1,stepT=0,timer=null;
 var STEPS=[
  {t:'Найди Лизика — она где-то спит. Веди Буню джойстиком.',to:function(){return lizOn()?[L.x,L.z,L.y*11+26]:null},done:function(){return nearLizik()||L.pokes>0||L.state==='chase'}},
  {t:'Жми «Достать Лизика». Три раза — и она разозлится!',el:'act',done:function(){return L.state==='chase'}},
  {t:'Беги! Убегай джойстиком или жми «Дать сдачи».',done:function(){return L.state!=='chase'}},
  {t:'Скинь вещь со стола: подойди и жми «Скинуть».',to:function(){var it=items.filter(function(i){return !i.knocked})[0];return it?[it.x,it.z,it.y*11+18]:null},done:function(){return R.drops>0}},
  {t:'Шкала сверху — терпение соседа. Достань его 3 раза — и победа!',el:'nb',done:function(){return stepT>5}}];
 function show(s){box.textContent=s;box.style.display=s?'block':'none'}
 function finish(){clearInterval(timer);timer=null;step=-1;show('');arrow.style.display='none';if(!save.tut){save.tut=1;persist()}}
 function point(){var s=STEPS[step],x,y;
  if(s.to){var p=s.to();if(!p){arrow.style.display='none';return}var q=w2s(X(p[0]),Y(p[1])-p[2]);x=q[0];y=q[1]}
  else if(s.el){var r=$(s.el).getBoundingClientRect();x=r.left+r.width/2;y=s.el==='nb'?r.bottom+22:r.top-8}
  else{arrow.style.display='none';return}
  var m=24,cx=Math.max(m,Math.min(innerWidth-m,x)),cy=Math.max(m+60,Math.min(innerHeight-m,y)),ch='▼';
  if(x<m)ch='◀';else if(x>innerWidth-m)ch='▶';else if(y<m+60)ch='▲';
  if(s.el==='nb')ch='▲';
  arrow.textContent=ch;arrow.style.left=cx+'px';arrow.style.top=cy+'px';arrow.style.display='block'}
 function tick(){if(!run)return;stepT+=.15;
  while(step<STEPS.length&&STEPS[step].done()){step++;stepT=0;if(step<STEPS.length)show(STEPS[step].t)}
  if(step>=STEPS.length){finish();return}
  point()}
 var start0=start;start=function(m){var r=start0.apply(this,arguments);
  if(timer)finish();EASY=false;
  if(MODE==='classic'&&!DAILY&&!save.tut&&!(save.games>0)&&!HQ.notut){EASY=true;step=0;stepT=0;show(STEPS[0].t);timer=setInterval(tick,150)}
  return r};
 var end0=endGame;endGame=function(){if(timer)finish();EASY=false;return end0.apply(this,arguments)};
})();
