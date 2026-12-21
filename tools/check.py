#!/usr/bin/env python3
"""Быстрые проверки без браузера: сборка не отстала от исходника, JS без синтаксических ошибок,
пакости в игре совпадают с достижениями Game Center, словари перевода полные и без сирот.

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

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from build import OUT, build, release, root, where  # noqa: E402

errors, warnings = [], []
tpl, smap = build()  # то, что должно лежать в Bunia/Game/index.html

# 1. Bunia/Game/index.html собран из текущих исходников src/
if tpl != OUT.read_text(encoding="utf-8"):
    errors.append("Bunia/Game/index.html отстал от исходников в src/ — запусти python3 tools/build.py")

# 1б. App Store-сборка (tools/build.py --release, фаза Xcode в Release) вырезает тестовый режим без остатка
try:
    rel = release(tpl)
except SystemExit as e:
    errors.append(f"App Store-сборка: {e} — оберни тестовый код в строки //@test{{ … //@}}test")
    rel = ""

# 2. Синтаксис JS (нужен node; без него проверка пропускается) — и полной, и App Store-сборки
scripts = re.findall(r"<script>(.*?)</script>", tpl, re.S) + re.findall(r"<script>(.*?)</script>", rel, re.S)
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
            loc = ""
            if at:  # номер строки внутри <script> → файл и строка в src/
                loc = f" ({where(smap, tpl[:tpl.find(js)].count(chr(10)) + int(at.group(1)))})"
            errors.append(f"синтаксическая ошибка в <script> №{i + 1}{loc}: {what}")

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

# 5. Перевод: словари src/js/i18n/*.js (ru — эталон) — одинаковые ключи и подстановки, нет ключей-сирот,
#    в коде нет русских строк мимо словаря, шрифт покрывает все буквы, Game Center переведён.
shell = (root / "src/game.html").read_text(encoding="utf-8")
lang_files = sorted((root / "src/js/i18n").glob("*.js"), key=lambda p: (p.stem != "ru", p.stem))
for p in lang_files:
    if f"@@include js/i18n/{p.name}" not in shell:
        errors.append(f"словарь src/js/i18n/{p.name} не подключён в src/game.html (@@include js/i18n/{p.name})")
dicts = {}
if not node:
    warnings.append("node не найден — словари перевода не проверены")
else:
    js = "".join(p.read_text(encoding="utf-8") for p in lang_files) + ";console.log(JSON.stringify(I18N))"
    r = subprocess.run([node, "-"], input=js, capture_output=True, text=True)  # stdin: в Linux аргумент ≤ 128 KB
    if r.returncode:
        errors.append("словари src/js/i18n/*.js не загрузились: " + (r.stderr.strip().splitlines() or ["?"])[-1])
    else:
        dicts = json.loads(r.stdout)


def texts(v):
    """Все строки значения: строка, массив реплик или формы числа {one, other, …}."""
    return v if isinstance(v, list) else list(v.values()) if isinstance(v, dict) else [v]


def placeholders(v):
    return set(re.findall(r"\{(\w+)\}", "".join(texts(v))))


ru = dicts.get("ru", {})
if dicts and not ru:
    errors.append("нет эталонного словаря I18N.ru (src/js/i18n/ru.js)")
for lang, d in dicts.items():
    if lang == "ru":
        continue
    for k in sorted(set(ru) - set(d)):
        errors.append(f"[{lang}] нет перевода ключа '{k}'")
    for k in sorted(set(d) - set(ru)):
        errors.append(f"[{lang}] лишний ключ '{k}' (нет в ru.js)")
    for k in sorted(set(ru) & set(d)):
        if isinstance(ru[k], list) != isinstance(d[k], list):
            errors.append(f"[{lang}] '{k}': в ru {'массив реплик' if isinstance(ru[k], list) else 'не массив'}, а здесь нет")
        elif placeholders(ru[k]) != placeholders(d[k]):
            errors.append(f"[{lang}] '{k}': подстановки {sorted(placeholders(d[k]))} вместо {sorted(placeholders(ru[k]))}")
        if isinstance(d[k], dict) and "other" not in d[k]:
            errors.append(f"[{lang}] '{k}': в формах числа нет 'other'")
        if not all(texts(d[k])):
            errors.append(f"[{lang}] '{k}': пустой перевод")

# какие ключи использует код: T('ключ'), data-t="ключ", любые 'ключ' в строках, префиксы вида 'ach.'+id
js_files = [p for p in sorted((root / "src/js").glob("*.js"))]
code = "".join(p.read_text(encoding="utf-8") for p in js_files) + shell
literals = set(re.findall(r"""['"]([A-Za-z_][\w.]*)['"]""", code))
prefixes = set(re.findall(r"'([a-z]\w*\.)'\s*\+", code))
for k in sorted(set(re.findall(r"\bT\('([A-Za-z][\w.]*)'[,)]", code, re.A)) | set(re.findall(r'data-t="([\w.]+)"', code, re.A))):
    if ru and k not in ru:
        errors.append(f"ключ '{k}' используется в коде, но его нет в src/js/i18n/ru.js")
for k in sorted(ru):
    if k != "_name" and k not in literals and not any(k.startswith(p) for p in prefixes):
        errors.append(f"ключ-сирота '{k}' в словарях: в коде не используется")
# русский текст в строках кода мимо словаря (комментарии не в счёт)
for p in js_files:
    for n, line in enumerate(p.read_text(encoding="utf-8").splitlines(), 1):
        if line.lstrip().startswith("//"):
            continue
        for s in re.findall(r"'((?:[^'\\\n]|\\.)*)'", line):
            if re.search("[А-Яа-яЁё]", s):
                errors.append(f"src/js/{p.name}:{n}: русская строка мимо словаря: '{s[:40]}'")
                break

# шрифт Press Start 2P (src/assets/font_*.b64) содержит все буквы словарей; эмодзи рисует системный шрифт
try:
    import base64
    import io
    from fontTools.ttLib import TTFont

    css = (root / "src/css/fonts.css").read_text(encoding="utf-8") if (root / "src/css/fonts.css").exists() else ""
    # unicode-range каждого шрифта из fonts.css: знак вне диапазона браузер из этого файла не возьмёт (так «ı» в tr
    # падал в системный шрифт, хотя в font_latin он есть)
    css_rng = {}
    for name, rng in re.findall(r"__FONT_(\w+)__\) format\('woff2'\)(?:;unicode-range:([^}]*))?", css):
        if rng:
            css_rng["font_" + name.lower()] = [tuple(int(x, 16) for x in (r.strip()[2:].split("-") * 2)[:2]) for r in rng.split(",")]

    def font_cmap(name):
        f = root / "src/assets" / f"{name}.b64"
        cm = set(TTFont(io.BytesIO(base64.b64decode(f.read_text().strip()))).getBestCmap()) if f.exists() else set()
        rng = css_rng.get(name)
        return {c for c in cm if any(a <= c <= b for a, b in rng)} if rng else cm

    def emoji(c):
        o = ord(c)
        return o >= 0x1F000 or 0x2300 <= o <= 0x23FF or 0x2600 <= o <= 0x27BF or o in (0x200D, 0x2B50, 0xFE0F)

    # Press Start 2P (font_latin, font_cyr, font_latinx) — у всех языков; ja/ko/zh-Hans — ещё свой Fusion Pixel
    # (CJK в tools/fonts.py и FONT_CJK в 00-i18n.js); самоназвания языков (_name) — font_names в панели выбора
    base = font_cmap("font_latin") | font_cmap("font_cyr") | font_cmap("font_latinx")
    cjk = {"ja": "font_ja", "ko": "font_ko", "zh-Hans": "font_zh"}
    names = base | font_cmap("font_names")
    for lang, d in dicts.items():
        cmap = base | (font_cmap(cjk[lang]) if lang in cjk else set())
        if lang in cjk and f"html[lang={lang}]" not in css:
            errors.append(f"[{lang}] в src/css/fonts.css нет шрифта для языка — запусти python3 tools/fonts.py")
        miss = sorted({c for k, v in d.items() if k != "_name" for s in texts(v) for c in s} - {"\n"})
        miss = [c for c in miss if ord(c) not in cmap and not emoji(c)]
        if miss:
            errors.append(f"[{lang}] в шрифте нет: " + " ".join(f"{c} (U+{ord(c):04X})" for c in miss[:40])
                          + (f" … ещё {len(miss) - 40}" if len(miss) > 40 else "") + " — запусти python3 tools/fonts.py")
        miss = [c for c in d.get("_name", "") if ord(c) not in names]
        if miss:
            errors.append(f"[{lang}] самоназвания языка нет в шрифте: {''.join(miss)} — запусти python3 tools/fonts.py")
except ImportError:
    warnings.append("нет fonttools (pip install fonttools brotli) — покрытие шрифта не проверено")

# Game Center: gamecenter/l10n/<язык>.json для каждого языка, кроме русского (русские тексты — achievements.json)
lb_ids = sorted(set(re.findall(r"'(bunia\.(?:time\.\w+|daily|score))'", tpl)))
for lang, d in dicts.items():
    if lang == "ru":
        continue
    f = root / "gamecenter/l10n" / f"{lang}.json"
    if not f.exists():
        errors.append(f"нет gamecenter/l10n/{lang}.json (названия достижений и таблиц Game Center)")
        continue
    g = json.loads(f.read_text(encoding="utf-8"))
    for lb in lb_ids:
        if not g.get("leaderboards", {}).get(lb, {}).get("name"):
            errors.append(f"gamecenter/l10n/{lang}.json: нет названия таблицы {lb}")
        elif len(g["leaderboards"][lb]["name"]) > 30:
            errors.append(f"gamecenter/l10n/{lang}.json: название таблицы {lb} длиннее 30 символов (лимит App Store Connect)")
    for a in gc_list:
        e = g.get("achievements", {}).get(a["id"], {})
        if not all(e.get(x) for x in ("title", "preEarnedDescription", "earnedDescription")):
            errors.append(f"gamecenter/l10n/{lang}.json: нет текстов достижения {a['id']}")
        elif e["title"] != d.get("ach." + a["key"]) or e["preEarnedDescription"] != d.get("ach." + a["key"] + ".d"):
            errors.append(f"gamecenter/l10n/{lang}.json: {a['id']} не совпадает со словарём (ach.{a['key']}, ach.{a['key']}.d)")

# iOS: у каждого языка игры есть название под иконкой (Bunia/InfoPlist.xcstrings) и регион в проекте Xcode
xs = json.loads((root / "Bunia/InfoPlist.xcstrings").read_text(encoding="utf-8"))
names = xs["strings"]["CFBundleDisplayName"]["localizations"]
pbx = (root / "Bunia.xcodeproj/project.pbxproj").read_text(encoding="utf-8")
regions = set(re.findall(r'^\s*"?([\w-]+)"?,$', pbx[pbx.find("knownRegions"):pbx.find(");", pbx.find("knownRegions"))], re.M))
for lang in dicts:
    if lang not in names:
        errors.append(f"[{lang}] нет названия приложения в Bunia/InfoPlist.xcstrings")
    if lang not in xs["strings"].get("NSPhotoLibraryAddUsageDescription", {}).get("localizations", {}):
        errors.append(f"[{lang}] нет текста запроса «Сохранить в Фото» (NSPhotoLibraryAddUsageDescription) в Bunia/InfoPlist.xcstrings")
    if lang not in regions:
        errors.append(f"[{lang}] нет языка в knownRegions (Bunia.xcodeproj/project.pbxproj)")

# 6. App Store: тексты appstore/metadata/<локаль App Store>.json на каждый язык игры, в пределах длины App Store Connect;
#    страница поддержки и приватности docs/index.html — на всех языках игры с одинаковыми ключами, без внешних ресурсов.
AS_LIMITS = {"name": 30, "subtitle": 30, "promotionalText": 170, "description": 4000, "whatsNew": 4000}
as_langs = {}
for p in sorted((root / "appstore/metadata").glob("*.json")):
    m = json.loads(p.read_text(encoding="utf-8"))
    gl = m.get("gameLanguage")
    if gl in as_langs:
        errors.append(f"appstore/metadata/{p.name}: язык игры {gl} уже описан в {as_langs[gl]}")
    as_langs[gl] = p.name
    if not m.get("language"):
        errors.append(f"appstore/metadata/{p.name}: нет поля language (как язык называется в App Store Connect)")
    for k, lim in AS_LIMITS.items():
        v = m.get(k, "")
        if not v:
            errors.append(f"appstore/metadata/{p.name}: пустое поле {k}")
        elif len(v) > lim:
            errors.append(f"appstore/metadata/{p.name}: {k} — {len(v)} символов, App Store разрешает {lim}")
    kw = m.get("keywords", "")
    if not kw or len(kw.encode("utf-8")) > 100:
        errors.append(f"appstore/metadata/{p.name}: keywords — {len(kw.encode('utf-8'))} байт, App Store разрешает 100")
    if ", " in kw:
        warnings.append(f"appstore/metadata/{p.name}: пробел после запятой в keywords тратит лимит")
site = (root / "docs/index.html").read_text(encoding="utf-8") if (root / "docs/index.html").exists() else ""
if not site:
    errors.append("нет docs/index.html (страница поддержки и приватности для App Store)")
elif re.search(r"""(?:src|href)=["']?(?:https?:)?//""", site):
    errors.append("docs/index.html грузит внешние ресурсы — страница должна быть самодостаточной")
site_langs = {}
if site and node:
    sm = re.search(r"var P=(\{.*?\n\});", site, re.S)
    r = subprocess.run([node, "-"], input="console.log(JSON.stringify(" + (sm.group(1) if sm else "null") + "))",
                       capture_output=True, text=True)
    site_langs = json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else {}
    if not site_langs:
        errors.append("docs/index.html: не смог прочитать тексты P={...}")
    ref = set(site_langs.get("en", {}))
    for lang, d in site_langs.items():
        if set(d) != ref:
            errors.append(f"docs/index.html [{lang}]: ключи не совпадают с en: {sorted(set(d) ^ ref)}")
        if "{c}" not in d.get("sp", ""):
            errors.append(f"docs/index.html [{lang}]: в тексте поддержки нет ссылки {{c}}")
for lang in dicts:
    if lang not in as_langs:
        errors.append(f"[{lang}] нет текстов App Store в appstore/metadata/")
    if site and node and lang not in site_langs:
        errors.append(f"[{lang}] нет языка на странице поддержки docs/index.html")

for w in warnings:
    print("ВНИМАНИЕ:", w)
for e in errors:
    print("ОШИБКА:", e)
print(f"Пакостей: {len(ach)}, достижений GC: {len(gc_keys)} ({pts} очков), <script>: {len(scripts)}, "
      f"языков: {len(dicts)} ({', '.join(dicts)}), ключей: {len(ru)}")
print("OK" if not errors else f"Ошибок: {len(errors)}")
sys.exit(1 if errors else 0)
