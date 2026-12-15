#!/usr/bin/env python3
"""Быстрая проверка игры в безголовом браузере: запускается, нет JS-ошибок, ходьба, действия, режим «Хозяева дома».
Прогон на каждом языке (#test&lang=ru, #test&lang=en): в английской версии на экране не должно остаться русских букв.
Плюс переключатель языка в меню: выбор сохраняется в save.lang и переживает перезапуск.
pip3 install playwright && python3 -m playwright install chromium
python3 tools/smoke_test.py   -> печатает ошибки и сохраняет tools/smoke.png (ru) и tools/smoke_en.png
"""
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "Bunia/Game/index.html").as_uri()
CYR = re.compile("[А-Яа-яЁё]")
errs, fails = [], []


def run_lang(b, lang):
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    pg.on("pageerror", lambda e: errs.append(f"[{lang}] {e}"))
    pg.goto(url + "#test&lang=" + lang); pg.wait_for_timeout(300)
    seen = [pg.inner_text("body")]
    for btn, panel in (("#bAch", "#pAch"), ("#bShop", "#pShop"), ("#bLang", "#pLang")):  # панели меню
        pg.click(btn); pg.wait_for_timeout(100)
        if panel != "#pLang":  # в списке языков «Русский» и должен быть по-русски
            seen.append(pg.inner_text(panel))
        pg.click(panel + " [data-back]"); pg.wait_for_timeout(100)
    pg.click("#go"); pg.wait_for_timeout(300)
    # квартира каждый раз новая, поэтому просто бегаем по кругу и жмём действие
    for d in ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"] * 3:
        pg.keyboard.down(d); pg.wait_for_timeout(400); pg.keyboard.up(d); pg.keyboard.press("Space")
        seen.append(pg.inner_text("body"))
    print(f"[{lang}] Кнопка:", pg.inner_text("#actL"), "| Реплика:", pg.inner_text("#say"))
    pg.evaluate("document.getElementById('start').classList.remove('hide')")
    pg.click("#go2"); pg.wait_for_timeout(8000)                                           # режим «Хозяева дома»
    seen.append(pg.inner_text("body"))
    print(f"[{lang}] Режим хозяев:", pg.inner_text("#st"), "|", pg.inner_text("#say"))
    pg.screenshot(path=str(root / ("tools/smoke.png" if lang == "ru" else f"tools/smoke_{lang}.png")))
    if lang != "ru":
        bad = sorted({s.strip() for t in seen for s in t.splitlines() if CYR.search(s)})
        if bad:
            fails.append(f"[{lang}] русский текст на экране: " + " | ".join(bad[:5]))
    pg.close()


def run_switch(b):
    """Без #test (сохранение работает): выбрать English в меню → перезапуск → всё ещё English → обратно Русский."""
    ctx = b.new_context(viewport={"width": 390, "height": 844}, locale="ru-RU")
    pg = ctx.new_page(); pg.on("pageerror", lambda e: errs.append(f"[switch] {e}"))
    pg.goto(url); pg.wait_for_timeout(300)
    before = pg.inner_text("#go")
    pg.click("#bLang"); pg.click("#langList [data-lang=en]"); pg.wait_for_timeout(100)
    after = pg.inner_text("#go")
    pg.reload(); pg.wait_for_timeout(300)
    reloaded, saved = pg.inner_text("#go"), pg.evaluate("JSON.parse(localStorage.bunia_v1).lang")
    pg.click("#bLang"); pg.click("#langList [data-lang=ru]"); pg.wait_for_timeout(100)
    back = pg.inner_text("#go")
    print(f"Переключатель: {before} → {after} → после перезапуска {reloaded} (save.lang={saved}) → {back}")
    if (before, after, reloaded, saved, back) != ("ИГРАТЬ", "PLAY", "PLAY", "en", "ИГРАТЬ"):
        fails.append("переключатель языка не работает или выбор не сохраняется")
    ctx.close()


with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("ru", "en"):
        run_lang(b, lang)
    run_switch(b)
    b.close()
for f in fails:
    print("ОШИБКА:", f)
print("Ошибки JS:", errs or "нет")
sys.exit(1 if errs or fails else 0)
