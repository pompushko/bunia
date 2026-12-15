#!/usr/bin/env python3
"""Быстрая проверка игры в безголовом браузере: запускается, нет JS-ошибок, ходьба, действия, режим «Хозяева дома».
pip3 install playwright && python3 -m playwright install chromium
python3 tools/smoke_test.py   -> печатает ошибки и сохраняет tools/smoke.png
"""
import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "Bunia/Game/index.html").as_uri()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(300); pg.click("#go"); pg.wait_for_timeout(300)
    # квартира каждый раз новая, поэтому просто бегаем по кругу и жмём действие
    for d in ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"] * 3:
        pg.keyboard.down(d); pg.wait_for_timeout(400); pg.keyboard.up(d); pg.keyboard.press("Space")
    print("Кнопка:", pg.inner_text("#actL"), "| Реплика:", pg.inner_text("#say"))
    pg.evaluate("document.getElementById('start').classList.remove('hide')")
    pg.click("#go2"); pg.wait_for_timeout(8000)                                           # режим «Хозяева дома»
    print("Режим хозяев:", pg.inner_text("#st"), "|", pg.inner_text("#say"))
    pg.screenshot(path=str(root / "tools/smoke.png")); print("Ошибки JS:", errs or "нет")
    b.close()
