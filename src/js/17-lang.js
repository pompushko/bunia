// ---------- выбор языка в меню (кнопка 🌐 → панель pLang) и первый вызов applyLang() после того, как всё объявлено
LANG_HOOKS.push(function(){$('langN').textContent=LANG.split('-')[0].toUpperCase();$('bLang').title=I18N[LANG]._name;meta()});
function showLang(){
 $('langList').innerHTML=Object.keys(I18N).map(function(k){var on=k===LANG;
  return '<button class="ach'+(on?' on':'')+'" data-lang="'+k+'"><span>'+I18N[k]._name+'</span><span class="f">'+(on?'✓':'')+'</span></button>'}).join('');
 panel('pLang')}
$('bLang').addEventListener('click',showLang);
$('langList').addEventListener('click',function(e){var b=e.target.closest('[data-lang]');if(!b)return;setLang(b.getAttribute('data-lang'));panel('start')});
applyLang();
