#!/usr/bin/env python3
"""Собирает Bunia/Game/index.html из исходников в src/.

  src/game.html        — каркас страницы: разметка + строки «@@include <файл>»
  src/css/*.css        — стили
  src/js/NN-*.js       — части игрового скрипта, склеиваются по порядку внутри одного IIFE
  src/assets/*.b64     — картинки и шрифт в base64, подставляются вместо меток __ИМЯ_ФАЙЛА__
                         (bunya_face.b64 → __BUNYA_FACE__, font_cyr.b64 → __FONT_CYR__)

Запуск из корня проекта:  python3 tools/build.py
После этого в Xcode нажать ▶︎ (Cmd+R).
"""
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent.parent
SRC = root / "src"
OUT = root / "Bunia/Game/index.html"
INCLUDE = re.compile(r"^@@include (\S+)$")


def build():
    """Возвращает (текст index.html, карта строк).

    Карта: список (номер первой строки в сборке, путь исходника, номер первой строки в исходнике),
    по ней tools/check.py переводит номер строки сборки в файл и строку исходника.
    """
    parts, smap, line = [], [], 1
    shell = (SRC / "game.html").read_text(encoding="utf-8").split("\n")
    for i, s in enumerate(shell):
        last = i == len(shell) - 1
        m = INCLUDE.match(s)
        if m:
            path = SRC / m.group(1)
            text = path.read_text(encoding="utf-8")
            if not text.endswith("\n"):
                text += "\n"
            smap.append((line, str(path.relative_to(root)), 1))
            parts.append(text)
            line += text.count("\n")
        else:
            smap.append((line, "src/game.html", i + 1))
            parts.append(s if last else s + "\n")
            line += 0 if last else 1
    out = "".join(parts)
    for b64 in sorted((SRC / "assets").glob("*.b64")):
        key = "__" + b64.stem.upper() + "__"
        if key not in out:
            raise SystemExit(f"метка {key} для {b64.name} не найдена в исходниках")
        out = out.replace(key, b64.read_text().strip())
    return out, smap


def where(smap, n):
    """Строка n сборки → 'src/...:строка'."""
    start, path, first = max((e for e in smap if e[0] <= n), key=lambda e: e[0])
    if path == "src/game.html":
        return f"{path}:{first}"
    return f"{path}:{first + n - start}"


if __name__ == "__main__":
    text, _ = build()
    OUT.write_text(text, encoding="utf-8")
    print(f"OK: {OUT} ({len(text) // 1024} KB)")
