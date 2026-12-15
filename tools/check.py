#!/usr/bin/env python3
"""Быстрые проверки без браузера: сборка не отстала от исходника, JS без синтаксических ошибок,
пакости в игре совпадают с достижениями Game Center.

Запуск из корня проекта:  python3 tools/check.py
Код выхода 0 — всё в порядке, 1 — есть ошибки (список печатается).
"""
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile

root = pathlib.Path(__file__).resolve().parent.parent
TPL = root / "src/game.tpl.html"
OUT = root / "Bunia/Game/index.html"
FACES = [("__BUNYA_FACE__", "bunya_face.b64"), ("__LIZIK_FACE__", "lizik_face.b64")]
errors, warnings = [], []


def build_text():
    t = TPL.read_text(encoding="utf-8")
    for key, name in FACES:
        if key not in t:
            errors.append(f"в {TPL.name} нет метки {key}")
        t = t.replace(key, (root / "src/assets" / name).read_text().strip())
    return t


tpl = TPL.read_text(encoding="utf-8")

# 1. Bunia/Game/index.html собран из текущего src/game.tpl.html
if build_text() != OUT.read_text(encoding="utf-8"):
    errors.append("Bunia/Game/index.html отстал от src/game.tpl.html — запусти python3 tools/build.py")

# 2. Синтаксис JS (нужен node; без него проверка пропускается)
scripts = re.findall(r"<script>(.*?)</script>", tpl, re.S)
node = shutil.which("node")
if not node:
    warnings.append("node не найден — синтаксис JS не проверен")
else:
    for i, js in enumerate(scripts):
        with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as f:
            f.write(js)
        r = subprocess.run([node, "--check", f.name], capture_output=True, text=True)
        pathlib.Path(f.name).unlink()
        if r.returncode:
            lines = r.stderr.strip().splitlines()
            what = next((s for s in lines if "Error" in s), lines[-1] if lines else "?")
            at = re.search(r":(\d+)$", lines[0]) if lines else None
            where = ""
            if at:  # номер строки внутри <script> → номер строки в src/game.tpl.html
                where = f" (src/game.tpl.html:{tpl[:tpl.find(js)].count(chr(10)) + int(at.group(1))})"
            errors.append(f"синтаксическая ошибка в <script> №{i + 1}{where}: {what}")

# 3. Пакости (ACH) ↔ достижения Game Center
m = re.search(r"ACH=\[(.*?)\];", tpl, re.S)
ach = re.findall(r"\{id:'(\w+)'", m.group(1)) if m else []
if not ach:
    errors.append("не нашёл список ACH=[...] в исходнике")
gc_list = json.loads((root / "gamecenter/achievements.json").read_text(encoding="utf-8"))
gc_keys = [a["key"] for a in gc_list]
if len(set(ach)) != len(ach):
    errors.append("повторяются id в ACH: " + ", ".join(sorted({a for a in ach if ach.count(a) > 1})))
for a in sorted(set(ach) - set(gc_keys)):
    errors.append(f"пакость '{a}' есть в игре, но нет в gamecenter/achievements.json (и в App Store Connect)")
for a in sorted(set(gc_keys) - set(ach)):
    warnings.append(f"достижение '{a}' есть в achievements.json, но не в ACH (живое достижение удалить нельзя)")
for a in gc_list:
    if a["id"] != "bunia.ach." + a["key"]:
        errors.append(f"id '{a['id']}' не равен bunia.ach.{a['key']}")
    if not (root / "gamecenter/achievements" / f"{a['key']}.png").exists():
        warnings.append(f"нет медали gamecenter/achievements/{a['key']}.png")
pts = sum(a["points"] for a in gc_list)
if pts > 1000:
    errors.append(f"сумма очков достижений {pts} > 1000 (лимит Game Center)")
called = set(re.findall(r"unlock\('(\w+)'", tpl))
for a in sorted(set(ach) - called):
    warnings.append(f"для пакости '{a}' не нашёл вызова unlock('{a}') — проверь, что она выдаётся")
for a in sorted(called - set(ach)):
    errors.append(f"unlock('{a}') вызывается, но такой пакости нет в ACH")

# 4. Таблицы рекордов из игры описаны в gamecenter/README.md
gc_readme = (root / "gamecenter/README.md").read_text(encoding="utf-8")
for lb in sorted(set(re.findall(r"'(bunia\.(?:time\.\w+|daily|score))'", tpl))):
    if lb not in gc_readme:
        errors.append(f"таблица '{lb}' используется в игре, но не описана в gamecenter/README.md")

for w in warnings:
    print("ВНИМАНИЕ:", w)
for e in errors:
    print("ОШИБКА:", e)
print(f"Пакостей: {len(ach)}, достижений GC: {len(gc_keys)} ({pts} очков), <script>: {len(scripts)}")
print("OK" if not errors else f"Ошибок: {len(errors)}")
sys.exit(1 if errors else 0)
