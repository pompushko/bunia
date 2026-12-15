#!/usr/bin/env python3
"""Тексты влезают в рамки на всех языках: меню, панели, итоги, кнопка действия (все act.* и drop.*), HUD.
Вёрстка меню: кнопка 🌐 ничего не закрывает, каждая панель .ov прокручивается до первого элемента (и в горизонтали 844×390).

Для каждого языка из src/js/i18n/ и ширины экрана 390 / 375 (SE) / 320 pt открывает игру (#test&lang=xx) и ищет
элементы, у которых текст вылез за край (scrollWidth/scrollHeight больше видимого) или кнопка ушла за экран.
Нужен playwright (см. tools/smoke_test.py).

  python3 tools/fit_test.py              # все языки
  python3 tools/fit_test.py de fr ja     # только эти
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "Bunia/Game/index.html").as_uri()
SIZES = [(390, 844), (375, 667), (320, 568)]
LANDSCAPE = (844, 390)  # только вёрстка панелей меню: в горизонтали меню выше экрана

# JS: вернуть список вылезших элементов внутри sel (только видимые). Допуск 1px на округление.
OVER = """sel => {
 const out = [];
 document.querySelectorAll(sel).forEach(el => {
  const r = el.getBoundingClientRect();
  if (!r.width || getComputedStyle(el).visibility === 'hidden') return;
  const txt = (el.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 50);
  if (el.scrollWidth > el.clientWidth + 1) out.push('шире рамки: ' + txt);
  else if (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'auto') out.push('выше рамки: ' + txt);
  else if (r.right > innerWidth + 1 || r.left < -1) out.push('за краем экрана: ' + txt);
 });
 return out;
}"""
# кнопка действия: подставить каждую подпись act.* / drop.* и проверить, что влезает в квадрат 124×124
ACT = """() => {
 const B = window.__bunia, act = document.getElementById('act'), lab = document.getElementById('actL'), out = [];
 const old = lab.textContent;
 B.keys().filter(k => /^(act|drop)\\./.test(k)).forEach(k => {
  lab.textContent = B.t(k);
  if (act.scrollHeight > act.clientHeight + 1 || act.scrollWidth > act.clientWidth + 1 || lab.scrollWidth > lab.clientWidth + 1)
   out.push('кнопка действия ' + k + ': ' + lab.textContent);
 });
 lab.textContent = old;
 return out;
}"""
# JS: панель .ov с id прокручена в начало — первый элемент не выше её верха (при justify-content:center верх
# уезжал за край и не прокручивался), а кнопка 🌐 в меню не пересекается с другими элементами
LAYOUT = """id => {
 const p = document.getElementById(id), out = [];
 p.scrollTop = 0;
 const top = p.getBoundingClientRect().top, kids = [...p.children].filter(c => c.getBoundingClientRect().height);
 if (kids.length && Math.min(...kids.map(c => c.getBoundingClientRect().top)) < top - 1) out.push(id + ': верх панели не прокручивается');
 if (id === 'start') {
  const l = document.getElementById('bLang').getBoundingClientRect();
  p.querySelectorAll('h1, p, button, canvas, .small').forEach(e => {
   if (e.closest('#bLang')) return;
   const r = e.getBoundingClientRect();
   if (r.width && r.left < l.right && r.right > l.left && r.top < l.bottom && r.bottom > l.top)
    out.push('кнопка 🌐 закрывает: ' + (e.innerText || e.id).trim().slice(0, 40));
  });
 }
 return out;
}"""


def layout(pg):
    """Вёрстка всех панелей меню на открытой странице: меню, достижения, гардероб, языки, итоги."""
    bad = pg.evaluate(LAYOUT, "start")
    for btn, panel in (("#bAch", "pAch"), ("#bShop", "pShop"), ("#bLang", "pLang")):
        pg.click(btn)
        pg.wait_for_timeout(80)
        bad += pg.evaluate(LAYOUT, panel)
        pg.click("#" + panel + " [data-back]")
    pg.evaluate("document.getElementById('win').classList.remove('hide')")
    bad += pg.evaluate(LAYOUT, "win")
    pg.evaluate("document.getElementById('win').classList.add('hide')")
    return bad


def check_landscape(b, lang):
    w, h = LANDSCAPE
    pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
    pg.goto(url + "#test&lang=" + lang)
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(200)
    bad = layout(pg)
    pg.close()
    return [f"[{lang} {w}×{h}] {x}" for x in dict.fromkeys(bad)]


def check(b, lang, w, h):
    pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url + "#test&lang=" + lang)
    pg.evaluate("document.fonts.ready")
    pg.wait_for_timeout(200)
    bad = layout(pg)
    bad += pg.evaluate(OVER, "#start button, #start h1")
    for btn, panel in (("#bAch", "#pAch"), ("#bShop", "#pShop"), ("#bLang", "#pLang")):
        pg.click(btn)
        pg.wait_for_timeout(80)
        bad += pg.evaluate(OVER, f"{panel} button, {panel} h1, {panel} .ach span")
        pg.click(panel + " [data-back]")
    pg.evaluate("document.getElementById('win').classList.remove('hide')")  # итоги: кнопки «ещё», «та же», «меню»
    bad += pg.evaluate(OVER, "#win button")
    pg.evaluate("document.getElementById('win').classList.add('hide')")
    bad += pg.evaluate(ACT)
    pg.click("#go")
    pg.wait_for_timeout(400)
    bad += pg.evaluate(OVER, ".panel, .panel .row span, #say, #act")
    pg.close()
    return [f"[{lang} {w}pt] {x}" for x in dict.fromkeys(bad)] + [f"[{lang} {w}pt] ошибка JS: {e}" for e in errs]


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page()
    pg.goto(url + "#test")
    langs = sys.argv[1:] or pg.evaluate("window.__bunia.langs()")
    pg.close()
    fails = []
    for lang in langs:
        n = len(fails)
        for w, h in SIZES:
            fails += check(b, lang, w, h)
        fails += check_landscape(b, lang)
        print(f"{lang}: {'OK' if len(fails) == n else f'{len(fails) - n} проблем'}")
    b.close()
for f in fails:
    print("ОШИБКА:", f)
print("Всё влезает" if not fails else f"Проблем: {len(fails)}")
sys.exit(1 if fails else 0)
