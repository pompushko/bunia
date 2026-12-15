#!/usr/bin/env python3
"""Собирает Bunia/Game/index.html из src/game.tpl.html, подставляя картинки из src/assets/*.b64.

Запуск из корня проекта:  python3 tools/build.py
После этого в Xcode нажать ▶︎ (Cmd+R).
"""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
t = (root / "src/game.tpl.html").read_text(encoding="utf-8")
for key, name in [("__BUNYA_FACE__", "bunya_face.b64"), ("__LIZIK_FACE__", "lizik_face.b64")]:
    t = t.replace(key, (root / "src/assets" / name).read_text().strip())
out = root / "Bunia/Game/index.html"
out.write_text(t, encoding="utf-8")
print(f"OK: {out} ({len(t)//1024} KB)")
