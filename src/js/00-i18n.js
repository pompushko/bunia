// ---------- перевод: T('ключ',{n:5}) → строка на текущем языке LANG. Словари — src/js/i18n/<язык>.js (I18N.ru — эталон).
// Значение ключа: строка с подстановками {имя}; массив (варианты реплик, T вернёт массив); объект форм числа
// {one,few,many,other} — форма выбирается Intl.PluralRules по параметру n. Нет ключа в языке → английский → русский → сам ключ.
// Язык: #lang=xx в адресе (тесты) → save.lang (выбор в меню) → языки iOS (window.BUNIA_LANGS из GameView.swift) /
// navigator.languages → английский. Сменить: setLang('en'). Статичная разметка помечена data-t="ключ" (см. src/game.html).
var LANG_HOOKS=[];   // функции, которые перерисовывают тексты при смене языка (меню, пакости, наряды…)
function langOf(code){if(!code||typeof code!=='string')return null;var c=code.toLowerCase().replace('_','-'),best=null;
 Object.keys(I18N).forEach(function(k){if(!best&&k.toLowerCase()===c)best=k});
 if(!best)Object.keys(I18N).forEach(function(k){if(!best&&k.toLowerCase().split('-')[0]===c.split('-')[0])best=k});
 return best}
function pickLang(){
 var sv=null;if(!TEST)try{sv=(JSON.parse(localStorage.getItem('bunia_v1')||'null')||{}).lang}catch(e){}
 var list=[HQ.lang,sv].concat(window.BUNIA_LANGS||navigator.languages||[navigator.language]);
 for(var i=0;i<list.length;i++){var l=langOf(list[i]);if(l)return l}
 return 'en'}
var LANG=pickLang(),PLURAL={};
// шрифт: Press Start 2P; для ja/ko/zh — ещё пиксельный Fusion Pixel (подмножество знаков словаря, tools/fonts.py, src/css/fonts.css)
var FONT_CJK={ja:'Bunia ja',ko:'Bunia ko','zh-Hans':'Bunia zh'};
function fontFam(){return '"Press Start 2P"'+(FONT_CJK[LANG]?',"'+FONT_CJK[LANG]+'"':'')}
function plural(n){var p=PLURAL[LANG];if(!p){try{p=new Intl.PluralRules(LANG)}catch(e){p={select:function(n){return n===1?'one':'other'}}}PLURAL[LANG]=p}return p.select(n)}
function T(key,par){
 var v=I18N[LANG][key];if(v===undefined)v=(I18N.en||{})[key];if(v===undefined)v=I18N.ru[key];if(v===undefined)return key;
 if(v&&typeof v==='object'&&!(v instanceof Array))v=v[plural(par&&par.n)]||v.other;
 if(par&&typeof v==='string')v=v.replace(/\{(\w+)\}/g,function(m,k){return par[k]!==undefined?par[k]:m});
 return v}
// статичная разметка: <… data-t="ключ"> получает textContent = T(ключ); потом хуки перерисовывают остальное
function applyLang(){document.documentElement.lang=LANG;document.title=T('title');
 document.querySelectorAll('[data-t]').forEach(function(el){el.textContent=T(el.getAttribute('data-t'))});
 LANG_HOOKS.forEach(function(f){f()})}
// выбор в меню: запоминается в save.lang (новое поле сохранения bunia_v1)
function setLang(l){l=langOf(l);if(!l)return;LANG=l;save.lang=l;persist();applyLang()}
applyLang();
