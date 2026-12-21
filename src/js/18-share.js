// ---------- карточка результата для сторис: картинка 1080×1920 рисуется на устройстве, без сети
// endGame() запоминает итоги партии в CARD; кнопка «Поделиться» (#share) рисует карточку (cardCanvas) и отдаёт PNG:
// в приложении — мост share (GameView.swift → UIActivityViewController: Фото, Instagram, Telegram…), в браузере — скачивание.
// Мир карточки — 180×320 «пикселей» по CS=6 точек: рамки и спрайты кратны пикселю, текст — шрифтом игры (fontFam()).
var CARD=null,CS=6;
function cardData(won){return {won:!!won,head:$('winH').textContent,mode:MODE,daily:DAILY,seed:SEED,score:score,t:R.t,
 got:R.got.map(function(a){return a.i}),streak:save.streak||0,wear:save.wear||'',seas:SEAS,date:new Date()}}
function cardFont(px){return px+'px '+fontFam()+',sans-serif'}
// перенос строк: по пробелам, а в языках без пробелов (ja, zh) — по знакам
function cardWrap(x,s,maxW){var sp=s.indexOf(' ')>=0,words=sp?s.split(' '):s.split(''),lines=[],cur='';
 words.forEach(function(w){var t=cur?cur+(sp?' ':'')+w:w;if(cur&&x.measureText(t).width>maxW){lines.push(cur);cur=w}else cur=t});if(cur)lines.push(cur);return lines}
// текст по центру с чёрной пиксельной тенью; возвращает y под последней строкой
function cardText(x,s,y,px,col,maxW){x.font=cardFont(px);x.textAlign='center';x.textBaseline='top';
 cardWrap(x,s,maxW||960).forEach(function(l){x.fillStyle='#000';x.fillText(l,546,y+6);x.fillStyle=col;x.fillText(l,540,y);y+=Math.round(px*1.45)});return y}
function cardCanvas(c){var cv=document.createElement('canvas');cv.width=1080;cv.height=1920;var x=cv.getContext('2d');x.imageSmoothingEnabled=false;
 function p(px,py,w,h,col){x.fillStyle=col;x.fillRect(px*CS,py*CS,w*CS,h*CS)}
 var lc=SEASLC[c.seas]||['#ffd166','#ff9bb3','#7fd3ff','#9bff7f'],acc=c.won?'#9bff7f':'#ff6b6b',i,j,k;
 // фон: обои в полоску, плинтус, паркет
 p(0,0,180,320,'#2a2233');for(i=0;i<180;i+=12)p(i,0,6,196,'#302739');
 p(0,196,180,3,'#5a4636');for(j=0;j<121;j+=6)for(k=(j/6)%2*12;k<180;k+=24)p(k,199+j,22,5,(j/6)%2?'#6d5443':'#76594a');
 // гирлянда сезона (без сезона — тёплые огоньки), рамка
 for(i=4;i<180;i+=10){p(i,7+(i%20?1:0),1,2,'#1b3d1f');p(i-1,9+(i%20?1:0),3,3,lc[(i/10|0)%4])}
 p(0,0,180,2,'#fff3d6');p(0,318,180,2,'#fff3d6');p(0,0,2,320,'#fff3d6');p(178,0,2,320,'#fff3d6');
 // окно за Лизиком
 p(124,104,48,44,'#fff3d6');p(127,107,42,38,c.seas==='hw'?'#2b1a3d':'#5fb3d9');p(147,107,2,38,'#fff3d6');p(127,125,42,2,'#fff3d6');p(158,111,7,7,c.seas==='hw'?'#ffd166':'#fff3d6');
 // заголовок (по бокам — значок сезона), итог партии, хвастовство временем, пакости партии значками
 var deco={ny:'🎄',hw:'🎃',val:'💝',mar:'💐'}[c.seas];
 var y=cardText(x,T('menu.title'),110,72,'#ffd166',780);
 if(deco){x.font='84px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(deco,100,150);x.fillText(deco,980,150)}
 y=cardText(x,c.head,y+30,54,acc);
 y=cardText(x,T(c.won?'card.win':'card.lose',{t:fmtT(c.t)}),y+10,40,'#fff3d6',900);
 if(c.got.length){x.font='60px sans-serif';x.textAlign='center';x.textBaseline='top';x.fillText(c.got.slice(0,12).join(''),540,y+20)}
 // коты на полу: Буня в наряде (крупно) смотрит на Лизика; Лизик злая, если Буня победила (в «К соседу» Лизика нет)
 var bun=bunSet(c.wear).get('stand',{tail:1}),liz=(c.won?SLA:SL).get('stand',{tail:2});
 p(14,194,92,4,'rgba(0,0,0,.35)');if(c.mode!=='nb')p(122,194,46,3,'rgba(0,0,0,.35)');
 x.drawImage(bun,2*CS,100*CS,120*CS,96*CS);
 if(c.mode!=='nb'){x.save();x.translate(176*CS,0);x.scale(-1,1);x.drawImage(liz,0,148*CS,60*CS,48*CS);x.restore()}
 // панель с цифрами
 p(12,212,156,90,'rgba(20,16,26,.82)');p(12,212,156,1,'#fff3d6');p(12,301,156,1,'#fff3d6');p(12,212,1,90,'#fff3d6');p(167,212,1,90,'#fff3d6');
 var rows=[['⭐',T('card.score',{n:c.score})],['⏱',T('end.time',{t:fmtT(c.t)})],['😼',T('card.mischief',{n:c.got.length})],
  ['🏠',T(c.daily?'flat.daily':'flat.no',{n:c.seed})]];
 if(c.daily)rows.push(['📅',c.date.toLocaleDateString(LANG,{year:'numeric',month:'2-digit',day:'2-digit'})+(c.streak?'  🔥 '+T('meta.streak',{n:c.streak}):'')]);
 if(c.mode!=='classic')rows.push(['🙀',T(c.mode==='nb'?'menu.nb':'menu.owners')]);
 if(deco)rows.push([deco,T('card.'+c.seas)]);
 var ry=212*CS+24,rh=Math.min(76,Math.floor((90*CS-48)/rows.length));x.textBaseline='middle';
 rows.forEach(function(r){x.textAlign='center';x.font='44px sans-serif';x.fillStyle='#fff';x.fillText(r[0],132,ry+rh/2);
  x.textAlign='left';var f=36;x.font=cardFont(f);while(f>20&&x.measureText(r[1]).width>790){f-=2;x.font=cardFont(f)}
  x.fillStyle='#000';x.fillText(r[1],189,ry+rh/2+4);x.fillStyle='#fff3d6';x.fillText(r[1],185,ry+rh/2);ry+=rh});
 // подпись
 var f=28;x.font=cardFont(f);while(f>16&&x.measureText(T('title')).width>980){f-=2;x.font=cardFont(f)}cardText(x,T('title'),1836+(28-f)/2,f,'#fff3d6',1040);
 return cv}
// шрифт текущего языка мог ещё не понадобиться странице — дождаться его, иначе текст выйдет системным шрифтом
function cardFonts(){try{if(document.fonts&&document.fonts.load)return Promise.all([document.fonts.load(cardFont(36),T('menu.title')),document.fonts.load('36px "Press Start 2P"','A1')])}catch(e){}return Promise.resolve()}
function shareCard(){if(!CARD)return;var b=$('share');b.disabled=true;haptic('light');
 cardFonts().then(function(){var url=cardCanvas(CARD).toDataURL('image/png'),wk=window.webkit&&window.webkit.messageHandlers;
  if(wk&&wk.share)wk.share.postMessage({png:url.slice(url.indexOf(',')+1)});
  else if(!TEST){var a=document.createElement('a');a.href=url;a.download='bunia.png';document.body.appendChild(a);a.click();a.remove()}
 }).then(function(){b.disabled=false},function(){b.disabled=false})}
$('share').addEventListener('click',shareCard);
//@test{
// тесты: __bunia.card({seas:'ny',daily:true,…}) → Promise с data URL карточки (поверх итогов последней партии или заглушки)
if(TEST&&window.__bunia)window.__bunia.card=function(o){o=o||{};var c=CARD||{won:true,head:T('end.win'),mode:'classic',daily:false,seed:SEED,score:1234,t:133,got:['😼','☕','📚'],streak:0,wear:'',seas:SEAS,date:new Date()},d={},k;
 for(k in c)d[k]=c[k];for(k in o)d[k]=o[k];if(o.date)d.date=new Date(o.date);if(o.won!==undefined&&!o.head)d.head=T(o.won?'end.win':'end.lose');
 return cardFonts().then(function(){return cardCanvas(d).toDataURL('image/png')})};
// тесты: __bunia.end(true|false) — закончить текущую партию победой или проигрышем (итоги, CARD, кнопка «Поделиться»)
if(TEST&&window.__bunia)window.__bunia.end=function(won){run=false;if(won)win();else lose()};
// тесты на телефоне: #test&seed=N&finish=win|lose — через 3 с закончить партию (проверить «Поделиться» тапами)
if(TEST&&HQ.finish)setTimeout(function(){if(run)window.__bunia.end(HQ.finish==='win')},3000);
//@}test
