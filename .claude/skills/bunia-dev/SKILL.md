---
name: bunia-dev
description: Основной цикл разработки игры «Буня дома» (пиксельная HTML5/canvas-игра в WKWebView для iPhone). Используй для ЛЮБОЙ правки игры, геймплея, UI, спрайтов, звуков или Swift-обёртки — здесь карта кода src/game.tpl.html, порядок правка → сборка → проверка, стиль кода и правила, которые нельзя ломать. Triggers: game change, bug fix, gameplay tweak, Bunia, Буня, Лизик, game.tpl.html.
---

# Буня дома: как вносить изменения

Сначала прочитай `DEVELOPMENT.md` (история, решения, баланс) и `README.md`. Этот скилл — сжатая рабочая инструкция поверх них.

## Где что лежит

| Что | Файл | Правило |
|---|---|---|
| Исходник игры (HTML + CSS + один IIFE-скрипт) | `src/game.tpl.html` | Правишь только его |
| Собранная игра | `Bunia/Game/index.html` | Генерируется `tools/build.py`, руками не правь, но коммить вместе с исходником (Xcode берёт её) |
| Мордочки котов (base64) | `src/assets/*.b64` | Подставляются вместо `__BUNYA_FACE__` / `__LIZIK_FACE__`; пересоздать: `tools/make_faces.py` |
| Обёртка iOS | `Bunia/GameView.swift`, `Bunia/GameCenter.swift`, `Bunia/BuniaApp.swift` | WKWebView + мосты `haptic` и `gc` |
| Game Center | `gamecenter/achievements.json`, `gamecenter/README.md`, `gamecenter/achievements/*.png` | Отражение того, что заведено в App Store Connect |
| App Store | `appstore/` | Скриншоты, метаданные |

## Цикл правки

1. Правка в `src/game.tpl.html`.
2. `python3 tools/build.py` — собирает `Bunia/Game/index.html`.
3. `python3 tools/check.py` — сборка не отстала, JS парсится, пакости ↔ Game Center сходятся. Должно быть `OK`.
4. `python3 tools/smoke_test.py` — безголовый Chromium, ходьба, действия, режим хозяев, `Ошибки JS: нет`. Подробно — скилл `bunia-test`.
5. Для визуальных правок — посмотреть глазами (скриншот, см. `bunia-test`).
6. Дописать в `DEVELOPMENT.md`: новый пункт в «Хронологию», изменения в разделы 5 (код) и «Баланс», если затронуты.

Если `playwright` не установлен: `python3 -m venv ../.venv && ../.venv/bin/pip install playwright && ../.venv/bin/python -m playwright install chromium`, дальше `../.venv/bin/python tools/smoke_test.py`. Venv держи вне репозитория.

## Как ориентироваться в `src/game.tpl.html`

Файл ~110 КБ, ~760 строк, многие строки по 300–700 символов (строки 9–10 — base64-шрифт на 26 КБ, не читай их целиком). Не читай файл подряд: ищи по маркерам разделов `// ----------`:

```
grep -n '^// ----------' src/game.tpl.html
```

Разделы по порядку: photos → sprite helpers (`mkCat`, `catSet`, палитры `SB`/`SL`/`SLA`) → world (`add`, `furnSprite`) → процедурная квартира (`buildLevel`, `furnish`, `put`, `fits`) → collision (`gh`, `resolve`) → items → sound → game state (`B`, `L`, `hud`, `resetGame`) → input (`act`, `slap`) → прогресс (`save`, `ACH`, `unlock`, `COSTUMES`) → Game Center (`gc`, `GCID`, `endGame`) → режим хозяев (`O`, `ownerUpdate`, `mkHuman`, `caught`) → loop (`frame`, камера, отрисовка). Подробное описание каждой части — `DEVELOPMENT.md`, раздел 5.

Чтобы найти функцию в длинной строке: `grep -n -o '.\{0,60\}function act(.\{0,200\}' src/game.tpl.html`. Для правки бери уникальный кусок длиной 40–120 символов прямо из этой выдачи.

## Стиль кода (держись его)

- ES5: `var`, `function`, без `let/const`, без классов, модулей и стрелочных функций. Весь JS — один IIFE, всё в его области видимости.
- Плотный стиль: короткие имена (`B`, `L`, `O`, `R`, `LV`, `nb`, `hp`), несколько операторов в строке. Новый код пиши так же плотно, но понятными именами для нового.
- Никаких зависимостей, CDN, сетевых запросов, внешних файлов. Игра работает офлайн, а в App Store заявлено «Data Not Collected» — аналитика и сеть запрещены без решения владельца.
- Тексты игры на русском. Встроенный шрифт Press Start 2P покрывает только Latin-1, кириллицу, `№`, стрелки и знаки пунктуации U+2000–206F. Эмодзи рисует системный шрифт. Другие символы проверь на скриншоте.
- Пиксельный мир: мировые единицы, `U=16` пикселей на единицу, `X(u)`/`Y(u)` — в пиксели карты, высота — сдвиг вверх на `y*11`. Отрисовка сортирует по `z`.
- Спрайты рисуются кодом по пикселям (`mkCat`, `furnSprite`, `mkHuman`) и кешируются. Новые спрайты делай так же, с кешем; не создавай canvas в каждом кадре.
- Вибрация только через `haptic('light'|'medium'|'heavy')`, Game Center только через `gc({cmd:...})` и `unlock(id)`. В браузере они молча ничего не делают.

## Чего нельзя ломать

Подробно — в скилле `bunia-refactor`. Коротко:
- Порядок вызовов `RNG()` в `buildLevel` (иначе меняются все квартиры, включая «Квартиру дня» и таблицу `bunia.daily`).
- Формат сохранения `localStorage['bunia_v1']`: только добавлять поля с дефолтом.
- ID пакостей, нарядов и таблиц Game Center.
- Имена мостов `haptic` / `gc` и `window.onGameCenter(ok, name)`.

## Связанные скиллы

- `bunia-feature` — рецепты: новая пакость, наряд, вещь, мебель, комната, сезон, режим, баланс.
- `bunia-test` — проверки, скриншоты, сезоны и режимы для тестов.
- `bunia-refactor` — безопасный рефакторинг и список техдолга.
- `bunia-release` — версия, архив, App Store Connect, Game Center.
