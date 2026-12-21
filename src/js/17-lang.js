// ---------- выбор языка в меню (кнопка 🌐 → панель pLang) и первый вызов applyLang() после того, как всё объявлено
LANG_HOOKS.push(function(){$('langN').textContent=LANG.split('-')[0].toUpperCase();$('bLang').title=I18N[LANG]._name;meta()});
function showLang(){
 $('langList').innerHTML=Object.keys(I18N).map(function(k){var on=k===LANG;
  return '<button class="ach'+(on?' on':'')+'" data-lang="'+k+'"><span>'+I18N[k]._name+'</span><span class="f">'+(on?'✓':'')+'</span></button>'}).join('');
 panel('pLang')}
$('bLang').addEventListener('click',showLang);
$('langList').addEventListener('click',function(e){var b=e.target.closest('[data-lang]');if(!b)return;setLang(b.getAttribute('data-lang'));panel('start')});
// ---------- выбор праздника (кнопка 🎄 → панель pSeas): украшения, сезонная вещь и музыка. save.seas, см. pickSeas() в 04-level.js
var SEAS_ICO={ny:'🎄',hw:'🎃',val:'🍬',mar:'💐'};
function seasBtn(){var s=save.seas,e=s?(s==='none'?null:s):SEAS_DATE;$('bSeas').textContent=e?SEAS_ICO[e]:'🎈';$('bSeas').title=T('menu.seas')}
function showSeas(){var cur=save.seas||'';
 $('seasList').innerHTML=['','ny','hw','val','mar','none'].map(function(k){var on=k===cur,ic=k===''?'📅':k==='none'?'🎈':SEAS_ICO[k],
  n=k===''?T('seas.auto')+(SEAS_DATE?' · '+T('seas.'+SEAS_DATE):''):T('seas.'+k);
  return '<button class="ach'+(on?' on':'')+'" data-seas="'+k+'"><span>'+ic+' '+n+'</span><span class="f">'+(on?'✓':'')+'</span></button>'}).join('');
 panel('pSeas')}
$('bSeas').addEventListener('click',showSeas);
$('seasList').addEventListener('click',function(e){var b=e.target.closest('[data-seas]');if(!b)return;save.seas=b.getAttribute('data-seas');persist();seasBtn();panel('start')});  // действует со следующей партии
LANG_HOOKS.push(seasBtn);
applyLang();
