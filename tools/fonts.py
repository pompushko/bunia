#!/usr/bin/env python3
"""Пересобирает встроенные шрифты под словари перевода (src/js/i18n/*.js).

  Press Start 2P (OFL-1.1)       — основной шрифт. font_latin/font_cyr лежат как есть (Latin-1 и кириллица),
                                   font_latinx.b64 — только те буквы словарей, которых в них нет (ą ł ğ ş İ œ …).
  Fusion Pixel 12px (OFL-1.1)    — японский, корейский, китайский: font_ja/font_ko/font_zh.b64, в каждом — только
                                   знаки своего словаря. Включаются для своего языка (html[lang]), размер подогнан
                                   size-adjust: 9px текста = 12px пикселя шрифта (чётко на iPhone @3x).

Пишет src/assets/font_*.b64 и src/css/fonts.css (оба коммитятся). Запускать после правки словарей, если
tools/check.py пишет «в шрифте нет …». Нужны node, fonttools и brotli (pip install fonttools brotli).
Исходники шрифтов качаются один раз в ~/.cache/bunia-fonts (в самой игре сети нет: всё встроено в index.html).
Лицензии — licenses/fonts/.

Запуск из корня проекта:  python3 tools/fonts.py
"""
import base64
import io
import json
import pathlib
import subprocess
import sys
import urllib.request
import zipfile

from fontTools import subset
from fontTools.ttLib import TTFont

root = pathlib.Path(__file__).resolve().parent.parent
ASSETS = root / "src/assets"
CACHE = pathlib.Path.home() / ".cache/bunia-fonts"
PS2P_URL = "https://github.com/google/fonts/raw/main/ofl/pressstart2p/PressStart2P-Regular.ttf"
FP_VER = "2026.11.10"
FP_URL = (f"https://github.com/TakWolf/fusion-pixel-font/releases/download/{FP_VER}/"
          f"fusion-pixel-font-12px-proportional-ttf-v{FP_VER}.zip")
# язык словаря → (файл в src/assets, вариант Fusion Pixel, имя семейства в CSS). Тот же список — FONT_CJK в 00-i18n.js
CJK = {"ja": ("font_ja", "ja", "Bunia ja"), "ko": ("font_ko", "ko", "Bunia ko"), "zh-Hans": ("font_zh", "zh_hans", "Bunia zh")}
# Latin-1 и кириллица — как было до перевода (unicode-range как у подмножеств Google Fonts)
STATIC_CSS = """@font-face{font-family:'Press Start 2P';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,__FONT_LATIN__) format('woff2');unicode-range:U+0000-00FF,U+2000-206F,U+2190-21FF}
@font-face{font-family:'Press Start 2P';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,__FONT_CYR__) format('woff2');unicode-range:U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}"""


def emoji(c):
    """Эмодзи рисует системный шрифт — в наши шрифты их не кладём (так же считает tools/check.py)."""
    o = ord(c)
    return o >= 0x1F000 or 0x2300 <= o <= 0x23FF or 0x2600 <= o <= 0x27BF or o in (0x200D, 0x2B50, 0xFE0F)


def fetch(url, name):
    CACHE.mkdir(parents=True, exist_ok=True)
    p = CACHE / name
    if not p.exists():
        print("качаю", url)
        urllib.request.urlretrieve(url, p)
    return p


def dicts():
    """Словари I18N через node (как в tools/check.py)."""
    files = sorted((root / "src/js/i18n").glob("*.js"), key=lambda p: (p.stem != "ru", p.stem))  # ru.js объявляет I18N
    js = "".join(p.read_text(encoding="utf-8") for p in files) + ";console.log(JSON.stringify(I18N))"
    return json.loads(subprocess.run(["node", "-"], input=js, capture_output=True, text=True, check=True).stdout)


def chars(d):
    out = set()
    for v in d.values():
        for s in v if isinstance(v, list) else v.values() if isinstance(v, dict) else [v]:
            out |= set(s)
    return {c for c in out if c != "\n" and not emoji(c)}


def cmap_b64(name, rng=None):
    """Знаки шрифта src/assets/<name>.b64; rng — его unicode-range в CSS: браузер берёт из файла только их."""
    cm = set(TTFont(io.BytesIO(base64.b64decode((ASSETS / f"{name}.b64").read_text().strip()))).getBestCmap())
    return {c for c in cm if any(a <= c <= b for a, b in rng)} if rng else cm


LATIN_RANGE = [(0x0000, 0x00FF), (0x2000, 0x206F), (0x2190, 0x21FF)]  # как в STATIC_CSS
CYR_RANGE = [(0x0400, 0x045F), (0x0490, 0x0491), (0x04B0, 0x04B1), (0x2116, 0x2116)]


def woff2(src, codepoints):
    opt = subset.Options()
    opt.flavor, opt.layout_features, opt.hinting, opt.notdef_outline = "woff2", [], False, True
    opt.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]  # копирайт и лицензия остаются в файле шрифта
    f = TTFont(src, recalcTimestamp=False)  # без текущего времени: тот же словарь → те же байты
    s = subset.Subsetter(opt)
    s.populate(unicodes=codepoints)
    s.subset(f)
    buf = io.BytesIO()
    f.flavor = "woff2"
    f.save(buf)
    return base64.b64encode(buf.getvalue()).decode()


def ranges(cps):
    out = []
    for c in sorted(cps):
        if out and out[-1][1] == c - 1:
            out[-1][1] = c
        else:
            out.append([c, c])
    return ",".join(f"U+{a:04X}" if a == b else f"U+{a:04X}-{b:04X}" for a, b in out)


def main():
    D = dicts()
    css = ["/* СГЕНЕРИРОВАН tools/fonts.py, руками не править. Press Start 2P и Fusion Pixel 12px, OFL-1.1: licenses/fonts/ */",
           STATIC_CSS]
    ps2p = fetch(PS2P_URL, "PressStart2P-Regular.ttf")
    ps2p_cmap = set(TTFont(ps2p).getBestCmap())
    need = set().union(*(chars(D[l]) for l in D if l not in CJK))
    extra = {ord(c) for c in need} - cmap_b64("font_latin", LATIN_RANGE) - cmap_b64("font_cyr", CYR_RANGE)
    if extra - ps2p_cmap:
        sys.exit("в Press Start 2P нет: " + " ".join(f"{chr(c)} U+{c:04X}" for c in sorted(extra - ps2p_cmap)))
    if extra:
        (ASSETS / "font_latinx.b64").write_text(woff2(ps2p, extra) + "\n")
        css.append("@font-face{font-family:'Press Start 2P';font-style:normal;font-weight:400;font-display:swap;"
                   f"src:url(data:font/woff2;base64,__FONT_LATINX__) format('woff2');unicode-range:{ranges(extra)}}}")
    print(f"Press Start 2P: +{len(extra)} знаков ({''.join(sorted(map(chr, extra)))})")

    z = zipfile.ZipFile(fetch(FP_URL, f"fusion-pixel-12px-v{FP_VER}.zip"))
    for lang, (fname, variant, family) in CJK.items():
        if lang not in D:
            continue
        cps = {ord(c) for c in chars(D[lang])} - ps2p_cmap  # латиницу, цифры и знаки рисует Press Start 2P
        data = z.read(f"fusion-pixel-12px-proportional-{variant}.ttf")
        lost = cps - set(TTFont(io.BytesIO(data)).getBestCmap())
        if lost:
            sys.exit(f"[{lang}] в Fusion Pixel нет: " + " ".join(chr(c) for c in sorted(lost)))
        b64 = woff2(io.BytesIO(data), cps)
        (ASSETS / f"{fname}.b64").write_text(b64 + "\n")
        css.append(f"@font-face{{font-family:'{family}';font-style:normal;font-weight:400;font-display:swap;size-adjust:133.333%;"
                   f"src:url(data:font/woff2;base64,__{fname.upper()}__) format('woff2')}}")
        css.append(f"html[lang={lang}] body,html[lang={lang}] button{{font-family:'Press Start 2P','{family}',ui-monospace,Menlo,monospace}}")
        print(f"{family}: {len(cps)} знаков, {len(b64) // 1024} KB base64")
    # самоназвания языков в панели выбора (日本語, 한국어…) видны на любом языке: свой маленький шрифт для #langList
    names = {ord(c) for d in D.values() for c in d.get("_name", "")} - ps2p_cmap
    if names:
        data = z.read("fusion-pixel-12px-proportional-ja.ttf")
        (ASSETS / "font_names.b64").write_text(woff2(io.BytesIO(data), names) + "\n")
        css.append("@font-face{font-family:'Bunia names';font-style:normal;font-weight:400;font-display:swap;size-adjust:133.333%;"
                   "src:url(data:font/woff2;base64,__FONT_NAMES__) format('woff2')}")
        css.append("#langList span{font-family:'Press Start 2P','Bunia names',ui-monospace,Menlo,monospace}")
    (root / "src/css/fonts.css").write_text("\n".join(css) + "\n", encoding="utf-8")
    print("OK: src/css/fonts.css и src/assets/font_*.b64. Дальше: python3 tools/build.py")


if __name__ == "__main__":
    main()
