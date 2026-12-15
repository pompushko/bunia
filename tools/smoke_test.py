#!/usr/bin/env python3
"""Быстрая проверка игры в безголовом браузере: запускается, нет JS-ошибок, ходьба, действия, режим «Хозяева дома».
Прогон на каждом языке из src/js/i18n/ (#test&lang=xx): кроме ru и uk, на экране не должно остаться кириллицы,
в украинском — русских букв ы э ъ ё. Полный прогон режима хозяев — на ru и en, на остальных короче.
Плюс переключатель языка в меню: выбор сохраняется в save.lang и переживает перезапуск.
Звук: играет через Phaser, кнопка 🔊 сохраняется в save.mute, сезонный фон, #nophaser без ошибок.
pip3 install playwright && python3 -m playwright install chromium
python3 tools/smoke_test.py   -> печатает ошибки и сохраняет tools/smoke.png (ru) и tools/smoke_<язык>.png
"""
import pathlib
import re
import sys

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "Bunia/Game/index.html").as_uri()
CYR = re.compile("[А-Яа-яЁёІіЇїЄєҐґ]")
RU_ONLY = re.compile("[ЫыЭэЪъЁё]")  # в украинском таких букв нет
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
    if lang == "ru":  # звук идёт через Phaser: буферы готовы, звуки играли
        s = pg.evaluate("window.__bunia.snd()"); n = s["total"]
        print("[ru] Звук:", s)
        if not (s["phaser"] and s["keys"] == n and s["played"] > 0 and not s["locked"]):
            fails.append(f"звук через Phaser не работает: {s}")
        pg.click("#mute"); pg.wait_for_timeout(100); m = pg.evaluate("window.__bunia.snd()")
        pg.click("#mute"); pg.wait_for_timeout(100); u = pg.evaluate("window.__bunia.snd()")
        print("[ru] 🔇 → Phaser mute:", m["mute"], "| 🔊 → mute:", u["mute"])
        if (m["mute"], m["muted"], u["mute"], u["muted"]) != (True, True, False, False):
            fails.append("кнопка звука не выключает звук Phaser")
    pg.evaluate("document.getElementById('start').classList.remove('hide')")
    pg.click("#go2"); pg.wait_for_timeout(8000 if lang in ("ru", "en") else 2500)                                           # режим «Хозяева дома»
    seen.append(pg.inner_text("body"))
    print(f"[{lang}] Режим хозяев:", pg.inner_text("#st"), "|", pg.inner_text("#say"))
    pg.screenshot(path=str(root / ("tools/smoke.png" if lang == "ru" else f"tools/smoke_{lang}.png")))
    if lang != "ru":
        alien = RU_ONLY if lang == "uk" else CYR
        bad = sorted({s.strip() for t in seen for s in t.splitlines() if alien.search(s)})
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


# язык устройства → язык игры (как Locale.preferredLanguages на iOS → window.BUNIA_LANGS)
AUTO = {"de-DE": "de", "fr-CA": "fr", "es-MX": "es", "it-IT": "it", "pt-PT": "pt-BR", "pt-BR": "pt-BR", "pl-PL": "pl",
        "tr-TR": "tr", "uk-UA": "uk", "ja-JP": "ja", "ko-KR": "ko", "zh-Hans-CN": "zh-Hans", "zh-CN": "zh-Hans",
        "nl-NL": "en", "ru-RU": "ru"}


def run_mute(b):
    """Кнопка 🔊: выключенный звук помнится после перезапуска (save.mute) и выключает звук Phaser."""
    pg = b.new_page(); pg.on("pageerror", lambda e: errs.append(f"[mute] {e}"))
    pg.goto(url); pg.wait_for_timeout(300)
    pg.click("#go"); pg.click("#mute"); pg.wait_for_timeout(100)
    pg.reload(); pg.wait_for_timeout(300)
    icon, saved = pg.inner_text("#mute"), pg.evaluate("JSON.parse(localStorage.bunia_v1).mute")
    pg.click("#go"); pg.wait_for_timeout(200)
    off = pg.inner_text("#mute") == "🔇"  # во время партии всё ещё выключен
    pg.click("#mute"); pg.wait_for_timeout(100)
    back = pg.inner_text("#mute"), pg.evaluate("JSON.parse(localStorage.bunia_v1).mute")
    print(f"Звук выкл.: после перезапуска {icon} (save.mute={saved}, muted={off}) → включили {back[0]} (save.mute={back[1]})")
    if (icon, saved, off, back) != ("🔇", 1, True, ("🔊", 0)):
        fails.append("кнопка звука не работает или выбор не сохраняется")
    pg.close()


def run_season_nophaser(b):
    """Сезонный фон играет во время партии; #nophaser — старый звук без ошибок."""
    pg = b.new_page(); pg.on("pageerror", lambda e: errs.append(f"[season] {e}"))
    pg.goto(url + "#test&season=ny"); pg.wait_for_timeout(300); pg.click("#go"); pg.wait_for_timeout(600)
    s = pg.evaluate("window.__bunia.snd()"); print("Фон (ny):", s)
    if not s["amb"]:
        fails.append(f"сезонный фон не играет: {s}")
    pg.close()
    pg = b.new_page(); pg.on("pageerror", lambda e: errs.append(f"[nophaser] {e}"))
    pg.goto(url + "#test&nophaser"); pg.wait_for_timeout(300); pg.click("#go")
    for d in ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"]:
        pg.keyboard.down(d); pg.wait_for_timeout(300); pg.keyboard.up(d); pg.keyboard.press("Space")
    s = pg.evaluate("window.__bunia.snd()"); print("#nophaser:", s)
    if s["phaser"] or not s["oldCtx"]:
        fails.append(f"#nophaser: звук не идёт старым путём: {s}")
    pg.close()


def run_auto(b):
    """Без сохранения язык берётся из языков iOS: подставляем window.BUNIA_LANGS до запуска игры."""
    pg = b.new_page()
    pg.on("pageerror", lambda e: errs.append(f"[auto] {e}"))
    got = {}
    for loc, want in AUTO.items():
        pg.add_init_script(f"window.BUNIA_LANGS=['{loc}']")
        pg.goto(url + "#test")
        got[loc] = pg.evaluate("document.documentElement.lang")
        pg.close(); pg = b.new_page()
    pg.close()
    bad = [f"{loc}→{got[loc]} (нужен {want})" for loc, want in AUTO.items() if got[loc] != want]
    print("Язык по iOS:", "все верно" if not bad else ", ".join(bad))
    if bad:
        fails.append("язык по языку iOS выбран неверно: " + ", ".join(bad))


with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(); pg.goto(url + "#test"); langs = pg.evaluate("window.__bunia.langs()"); pg.close()
    for lang in langs:
        run_lang(b, lang)
    run_switch(b)
    run_mute(b)
    run_season_nophaser(b)
    run_auto(b)
    b.close()
for f in fails:
    print("ОШИБКА:", f)
print("Ошибки JS:", errs or "нет")
sys.exit(1 if errs or fails else 0)
