#!/usr/bin/env python3
"""Проверка, что генератор квартир не изменился: для набора seed сравнивает отпечаток квартиры
(комнаты, двери, мебель, вещи, места Лизика и хозяйки, старт Буни) с эталоном tools/level_golden.json.

  python3 tools/level_test.py            — сравнить с эталоном (код выхода 1 при расхождении)
  python3 tools/level_test.py --update   — перезаписать эталон (только если планировки меняются НАМЕРЕННО)

Зачем: по одному seed все игроки должны получать одну квартиру (квартира дня, таблица bunia.daily,
«Та же ещё раз»). Нужен playwright (см. tools/smoke_test.py).
"""
import json
import pathlib
import sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
GOLDEN = root / "tools/level_golden.json"
SEEDS = list(range(1000, 1030)) + [4242, 9999, 20261215, 20261231, 20270101, 20270214, 20270308]
SEASONS = ["none", "ny", "hw", "val", "mar"]  # сезонные вещи тоже участвуют в генерации

result = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    errs = []
    for season in SEASONS:  # новая страница на каждый сезон: смена одного хэша страницу не перезагружает
        pg = b.new_page()
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto((root / "Bunia/Game/index.html").as_uri() + f"#test&season={season}")
        pg.wait_for_timeout(200)
        for s in SEEDS:
            r = pg.evaluate(f"__bunia.level({s})")
            result[f"{season}:{s}"] = f"{r['hash']} {r['rooms']}"
        pg.close()
    b.close()
if errs:
    print("Ошибки JS:", errs)
    sys.exit(1)

if "--update" in sys.argv:
    GOLDEN.write_text(json.dumps(result, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Эталон записан: {len(result)} квартир → {GOLDEN.relative_to(root)}")
    sys.exit(0)

golden = json.loads(GOLDEN.read_text(encoding="utf-8"))
diff = [k for k in golden if result.get(k) != golden[k]]
for k in diff[:15]:
    print(f"ИЗМЕНИЛАСЬ {k}: было {golden[k]}, стало {result.get(k)}")
print(f"Квартир: {len(golden)}, изменилось: {len(diff)}")
print("OK" if not diff else "Генератор выдаёт другие квартиры — см. скилл bunia-refactor")
sys.exit(1 if diff else 0)
