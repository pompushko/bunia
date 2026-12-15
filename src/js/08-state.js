// Баланс: все числа, которые крутят при настройке сложности (см. DEVELOPMENT.md, «Баланс»).
var BAL={
 hp:3,            // жизни Буни
 bunSpeed:5,      // скорость Буни, клеток/с
 lizFlee:5,       // скорость убегающего Лизика
 chase:4.4,chaseEasy:3.6,      // скорость Лизика в ярости (обычная / первая игра)
 chaseT:9,chaseTEasy:7,        // сколько секунд длится ярость
 pokes:3,         // тычков до ярости
 stun:1.3,        // оглушение Лизика после отпора
 inv:1.4,         // неуязвимость Буни после удара
 combo:3500,      // окно комбо, мс
 nbDecay:1.2,     // сколько шкала соседа остывает в секунду
 nbCalls:3,       // стуков соседа до конца игры в режиме «Сосед»
 strikes:3,       // поимок хозяевами до проигрыша
 fishPer:20,      // очков на одну рыбку в награду
 aqChance:.55     // шанс выловить рыбку из аквариума
};
// ---------- game state
var B={x:-1,z:2,y:0,dir:1,lunge:0,ph:0,inv:0,swat:0,idle:0,groomSaid:0},L,hp=BAL.hp,run=false,score=0,nb=0,nbCount=0,combo=0,lastAct=0,cd=0,shake=0,tNow=0;
function say(a,b){$('say').innerHTML='<b>'+a+':</b> '+b}
var lastHud='';
function hud(){var s=score+'|'+Math.round(nb)+'|'+nbCount+'|'+combo+'|'+hp+'|'+Math.floor(R.t)+'|'+strikes+MODE;if(s===lastHud)return;lastHud=s;
 $('score').textContent=score;$('st').textContent=owners()?'✋'+strikes+'/'+BAL.strikes:'';$('tm').textContent=fmtT(R.t);$('hp').textContent=new Array(hp+1).join('♥')+new Array(BAL.hp+1-hp).join('♡');$('nb').style.width=Math.min(100,nb)+'%';$('goal').textContent='Достали: '+nbCount+'/'+BAL.nbCalls;$('combo').textContent=combo>1?'x'+(1+Math.min(combo,10)*.25):''}
function resetGame(){resetRun();PG.forEach(function(g){g.x=g.hx;g.z=g.hz;g.y=0;g.st='walk'});AQF.forEach(function(f){f.gone=false});aqCool=0;B.x=LV.bstart[0];B.z=LV.bstart[1];R.floor=(ROOMS[room(B.x)]||{}).fl||1;B.y=0;B.idle=0;B.dir=1;hp=BAL.hp;B.inv=0;
 L={x:lizOn()?SPOTS[0][0]:-999,z:lizOn()?SPOTS[0][1]:-999,y:.7,dir:-1,state:'rest',path:[],pi:0,pokes:0,hop:0,spot:0,ph:0,chaseT:0,hitCd:0,swat:0,stun:0,restT:0};
 score=0;nb=0;nbCount=0;combo=0;resetItems();lastHud='';hud();say('Подсказка','найди Лизика и жми «Достать».')}
// варианты реплик, чтобы не повторялись; rline не берёт ту же фразу два раза подряд
var LINES={
 poke1:['Что? Отстань, я сплю.','М-м-м... Кто здесь?','Я только задремала!','Буня, иди играй в другом месте.','Не трогай мой хвост.'],
 poke2:['Буня, не трогай меня!','Я старше! Имей уважение!','Ещё раз — и пожалеешь.','Ш-ш-ш! Я предупреждаю!','Последний раз прошу по-хорошему.'],
 poke3:['Всё! Моё терпение лопнуло!','Ты сама напросилась!','Ну держись, мелкая!'],
 rage:['Ну всё, Буня! Сейчас получишь!','Ах так?! Держись!','Догоню — уши надеру!','Кто здесь главная кошка?!'],
 hit:['Получай, хулиганка!','Вот тебе!','Будешь знать!','Это за мой хвост!','Не дразни старших!'],
 nb:['Да сколько можно?! Я полицию вызову!','Опять эта кошка! Тишина после 23:00!','Я сейчас поднимусь к вам!','Мне завтра на работу! Прекратите!','Я управляющей компании пожалуюсь!'],
 nbHome:['Да что ж это такое! Чья это кошка?!','Кто пустил сюда кошку?!','Мой халат! Мои тапки!','Брысь из моей квартиры!']};
var lastLine={};
function rline(k){var a=LINES[k],s;do{s=a[Math.floor(Math.random()*a.length)]}while(a.length>1&&s===lastLine[k]);lastLine[k]=s;return s}
var tagB=mkTag('БУНЯ'),tagL=mkTag('ЛИЗИК'),tagO=mkTag('ХОЗЯЙКА');
function mkTag(t){var d=document.createElement('div');d.className='tag';d.textContent=t;document.body.appendChild(d);return d}
var camX=0,camY=0;
function w2s(wx,wy){return [(wx-camX)*sc,(wy-camY)*sc]}
function place(el,u_x,u_z,lift){var s=w2s(X(u_x),Y(u_z)-lift);el.style.left=s[0]+'px';el.style.top=s[1]+'px'}
function fx(txt,ux,uz,lift){var d=document.createElement('div');d.className='fx';d.textContent=txt;document.body.appendChild(d);var s=w2s(X(ux),Y(uz)-lift);d.style.left=(s[0]-30)+'px';d.style.top=s[1]+'px';setTimeout(function(){d.remove()},1000)}
function banner(t){var b=$('banner');b.textContent=t;b.classList.add('on');setTimeout(function(){b.classList.remove('on')},1900)}
