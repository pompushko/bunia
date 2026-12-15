#!/usr/bin/env python3
"""Карточка результата для сторис (src/js/18-share.js): рисуется на каждом языке и в каждом сезоне без ошибок JS,
размер 1080×1920, плюс кнопка «Поделиться» в итогах партии. Снимки — tools/card_<язык>_<сезон>.png (в .gitignore):
посмотри их глазами (текст влезает, пиксели чёткие).
python3 tools/card_test.py            # все языки
python3 tools/card_test.py ru en ja   # выбранные
"""
import base64
import pathlib
import sys

from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "Bunia/Game/index.html").as_uri()
# сезон → набор итогов: победа в квартире дня с серией, проигрыш в «Хозяевах дома», победа «К соседу», обычная партия
CASES = [
    ("ny", "{seas:'ny',won:true,daily:true,seed:20261231,streak:7,date:'2026-12-31T12:00:00',wear:'santa',score:2480,t:133,"
           "got:['😼','☕','📚','🎄','🧣','🔥','🏃','👑','🐟','🪴']}"),
    ("hw", "{seas:'hw',won:false,mode:'owners',seed:4242,wear:'crown',score:310,t:58,got:[]}"),
    ("val", "{seas:'val',won:true,mode:'nb',seed:777,wear:'bow',score:1520,t:201,got:['💝']}"),
    ("mar", "{seas:'mar',won:true,seed:1001,wear:'glasses',score:990,t:149,got:['💐','☕']}"),
    ("none", "{seas:null,won:true,seed:1234,wear:'',score:1234,t:95,got:['😼','☕','📚']}"),
]
langs = sys.argv[1:] or None
errs, fails = [], []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url + "#test"); pg.wait_for_timeout(300)
    langs = langs or pg.evaluate("__bunia.langs()")
    pg.close()
    for lang in langs:
        pg = b.new_page(viewport={"width": 390, "height": 844})
        pg.on("pageerror", lambda e, l=lang: errs.append(f"[{lang}] {e}"))
        pg.goto(url + "#test&lang=" + lang); pg.wait_for_timeout(300)
        for seas, opts in CASES:
            data = pg.evaluate(f"__bunia.card({opts})")
            png = base64.b64decode(data.split(",", 1)[1])
            w, h = int.from_bytes(png[16:20], "big"), int.from_bytes(png[20:24], "big")
            if (w, h) != (1080, 1920):
                fails.append(f"[{lang}/{seas}] размер {w}×{h}")
            (root / f"tools/card_{lang}_{seas}.png").write_bytes(png)
        # кнопка в итогах: после партии CARD заполнен, клик ничего не ломает
        pg.evaluate("__bunia.start('classic',4242)"); pg.wait_for_timeout(200)
        pg.evaluate("__bunia.end(true)"); pg.wait_for_timeout(200)
        if not pg.is_visible("#share"):
            fails.append(f"[{lang}] нет кнопки «Поделиться» в итогах")
        else:
            pg.click("#share"); pg.wait_for_timeout(300)
            if pg.is_disabled("#share"):
                fails.append(f"[{lang}] кнопка «Поделиться» не отжалась")
        (root / f"tools/card_{lang}_game.png").write_bytes(base64.b64decode(pg.evaluate("__bunia.card()").split(",", 1)[1]))
        pg.close()
    b.close()
print("Карточки:", len(langs) * len(CASES), "| Ошибки JS:", "; ".join(errs) if errs else "нет")
for f in fails:
    print("ОШИБКА:", f)
sys.exit(1 if errs or fails else 0)
