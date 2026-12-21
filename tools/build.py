#!/usr/bin/env python3
"""Собирает Bunia/Game/index.html из исходников в src/.

  src/game.html        — каркас страницы: разметка + строки «@@include <файл>»
  src/css/*.css        — стили
  src/js/NN-*.js       — части игрового скрипта, склеиваются по порядку внутри одного IIFE
  src/assets/*.b64     — картинки и шрифт в base64, подставляются вместо меток __ИМЯ_ФАЙЛА__
                         (bunya_face.b64 → __BUNYA_FACE__, font_cyr.b64 → __FONT_CYR__)

Запуск из корня проекта:  python3 tools/build.py
После этого в Xcode нажать ▶︎ (Cmd+R).

App Store-сборка:  python3 tools/build.py --release --out <путь> [--from <полная сборка>]
  Без тестового режима: вырезаются блоки между строками «//@test{» и «//@}test» (весь 14-test.js, хуки
  window.__bunia), строки «//@release …» раскомментируются (HQ={}, TEST=false — хэш адреса не читается), строки-комментарии «//» убираются.
  Зовёт фаза сборки Xcode «Release: game without test hooks» в конфигурации Release и пишет прямо в .app;
  Bunia/Game/index.html в репозитории остаётся полным — по нему работают все тесты.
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


def release(text):
    """Полная сборка → App Store-сборка: без блоков //@test{ … //@}test, строки //@release раскомментированы."""
    out, skip = [], False
    for ln in text.split("\n"):
        t = ln.strip()
        if t == "//@test{":
            if skip:
                raise SystemExit("вложенный //@test{")
            skip = True
        elif t == "//@}test":
            if not skip:
                raise SystemExit("//@}test без //@test{")
            skip = False
        elif skip:
            pass
        elif t.startswith("//@release "):
            out.append(ln.replace("//@release ", "", 1))
        elif not t.startswith("//"):  # комментарии-строки в App Store-сборке не нужны (там описан тестовый режим)
            out.append(ln)
    if skip:
        raise SystemExit("//@test{ не закрыт")
    out = "\n".join(out)
    for bad in ("location.hash", "__bunia", "TEST=!!"):
        if bad in out:
            raise SystemExit(f"в App Store-сборке осталось «{bad}»")
    return out


def where(smap, n):
    """Строка n сборки → 'src/...:строка'."""
    start, path, first = max((e for e in smap if e[0] <= n), key=lambda e: e[0])
    if path == "src/game.html":
        return f"{path}:{first}"
    return f"{path}:{first + n - start}"


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser()
    ap.add_argument("--release", action="store_true", help="App Store-сборка без тестового режима")
    ap.add_argument("--out", help="куда писать (по умолчанию Bunia/Game/index.html)")
    ap.add_argument("--from", dest="src", help="взять готовую полную сборку (Xcode: index.html из .app), а не src/")
    a = ap.parse_args()
    text = pathlib.Path(a.src).read_text(encoding="utf-8") if a.src else build()[0]
    if a.release:
        text = release(text)
    out = pathlib.Path(a.out) if a.out else OUT
    if a.release and out.resolve() == OUT.resolve():
        raise SystemExit("App Store-сборку не пишем в Bunia/Game/index.html: по нему работают тесты (--out)")
    out.write_text(text, encoding="utf-8")
    print(f"OK: {out} ({len(text) // 1024} KB){' release' if a.release else ''}")
