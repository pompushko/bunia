#!/usr/bin/env python3
"""Скриншот игры в безголовом Chromium для визуальной проверки правок.

Примеры (из корня проекта):
  python3 tools/shot.py                                  # меню
  python3 tools/shot.py --mode daily --date 2026-12-20   # всегда одна и та же квартира (квартира дня на дату)
  python3 tools/shot.py --mode owners --wait 6000        # режим «Хозяева дома» через 6 с
  python3 tools/shot.py --mode classic --season hw --walk right:1500,up:400 --out /tmp/hw.png
  python3 tools/shot.py --mode nb --landscape
  python3 tools/shot.py --lang en --mode owners          # язык (ru, en, …): #lang=en в адресе
  python3 tools/shot.py --lang en --size 320x568         # свой размер экрана (pt)
  python3 tools/shot.py --size 320x568 --click '#bAch'   # открыть панель (#bAch, #bShop, #bLang) перед снимком

--date подменяет только Date (сезон, квартира дня), таймеры и анимация идут как обычно.
Печатает ошибки JS; код выхода 1, если они были. Нужен playwright (см. tools/smoke_test.py).
"""
import argparse
import datetime
import pathlib
import sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
BUTTONS = {"classic": "#go", "owners": "#go2", "nb": "#goN", "daily": "#goD"}
KEYS = {"left": "ArrowLeft", "right": "ArrowRight", "up": "ArrowUp", "down": "ArrowDown", "act": "Space"}

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--mode", choices=["menu", *BUTTONS], default="menu")
ap.add_argument("--season", choices=["ny", "hw", "val", "mar", "none"], help="сезон через хэш адреса")
ap.add_argument("--date", help="подменить дату, ГГГГ-ММ-ДД (сезон и квартира дня)")
ap.add_argument("--walk", default="", help="шаги через запятую: right:1500,up:400,act:0")
ap.add_argument("--wait", type=int, default=800, help="пауза перед снимком, мс")
ap.add_argument("--landscape", action="store_true")
ap.add_argument("--size", help="размер экрана ШxВ в pt, например 320x568 (иначе 390x844 или 844x390 с --landscape)")
ap.add_argument("--click", default="", help="CSS-селекторы через запятую: нажать в меню перед снимком (#bAch, #bShop, #bLang)")
ap.add_argument("--lang", help="язык игры (ключ словаря src/js/i18n/: ru, en, …)")
ap.add_argument("--out", default=str(root / "tools/shot.png"))
a = ap.parse_args()

tags = ([f"season={a.season}"] if a.season else []) + ([f"lang={a.lang}"] if a.lang else [])
url = (root / "Bunia/Game/index.html").as_uri() + ("#" + "&".join(tags) if tags else "")
w, h = (844, 390) if a.landscape else (390, 844)
if a.size:
    w, h = map(int, a.size.lower().split("x"))
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": w, "height": h}, device_scale_factor=2)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    if a.date:
        pg.clock.set_fixed_time(datetime.datetime.fromisoformat(a.date + "T12:00:00"))
    pg.goto(url)
    pg.wait_for_timeout(300)
    if a.mode != "menu":
        pg.click(BUTTONS[a.mode])
        pg.wait_for_timeout(300)
    for sel in filter(None, a.click.split(",")):
        pg.click(sel)
        pg.wait_for_timeout(200)
    for step in filter(None, a.walk.split(",")):
        key, _, ms = step.partition(":")
        if key == "act":
            pg.keyboard.press("Space")
        else:
            pg.keyboard.down(KEYS[key])
            pg.wait_for_timeout(int(ms or 400))
            pg.keyboard.up(KEYS[key])
    pg.wait_for_timeout(a.wait)
    pg.screenshot(path=a.out)
    b.close()
print("Снимок:", a.out)
print("Ошибки JS:", errs or "нет")
sys.exit(1 if errs else 0)
