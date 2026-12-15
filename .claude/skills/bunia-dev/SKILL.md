---
name: bunia-dev
description: Основной цикл разработки игры «Буня дома» (пиксельная HTML5/canvas-игра в WKWebView для iPhone). Используй для ЛЮБОЙ правки игры, геймплея, UI, спрайтов, звуков или Swift-обёртки — здесь карта исходников src/ (game.html, css, js), порядок правка → сборка → проверка, стиль кода и правила, которые нельзя ломать. Triggers: game change, bug fix, gameplay tweak, Bunia, Буня, Лизик, src/js.
---

# Буня дома: как вносить изменения

Сначала прочитай `DEVELOPMENT.md` (история, решения, баланс) и `README.md`. Этот скилл — сжатая рабочая инструкция поверх них.

## Где что лежит

| Что | Файл | Правило |
|---|---|---|
| Исходник игры | `src/game.html` (каркас), `src/css/*.css`, `src/js/NN-*.js` | Правишь только их. JS-части склеиваются по порядку внутрь одного IIFE |
| Собранная игра | `Bunia/Game/index.html` | Генерируется `tools/build.py`, руками не правь, но коммить вместе с исходником (Xcode берёт её) |
| Мордочки котов и шрифт (base64) | `src/assets/*.b64` | Подставляются вместо `__ИМЯ_ФАЙЛА__` (`__BUNYA_FACE__`, `__FONT_CYR__`…); мордочки пересоздать: `tools/make_faces.py` |
| Обёртка iOS | `Bunia/GameView.swift`, `Bunia/GameCenter.swift`, `Bunia/BuniaApp.swift` | WKWebView + мосты `haptic`, `gc`, `share` (лист «Поделиться») |
| Game Center | `gamecenter/achievements.json`, `gamecenter/README.md`, `gamecenter/achievements/*.png` | Отражение того, что заведено в App Store Connect |
| App Store | `appstore/`, `docs/` | Тексты по языкам (`appstore/metadata/`), скриншоты, страница поддержки и приватности |

## Цикл правки

1. Правка в `src/js/*.js`, `src/css/*.css` или `src/game.html`.
2. `python3 tools/build.py` — собирает `Bunia/Game/index.html`.
3. `python3 tools/check.py` — сборка не отстала, JS парсится, пакости ↔ Game Center сходятся. Должно быть `OK`.
4. `python3 tools/smoke_test.py` — безголовый Chromium, все языки, ходьба, действия, режим хозяев, `Ошибки JS: нет`. Менял тексты или вёрстку — `python3 tools/fit_test.py` (всё влезает на 390/375/320 pt). Трогал генератор квартир — `python3 tools/level_test.py`. Подробно — скилл `bunia-test`.
5. Проверка на подключённом iPhone: `python3 tools/iphone_test.py` (сборка, установка, автопилот, FPS, скриншоты). Владелец просит тестировать на телефоне — не пропускай этот шаг, если iPhone подключён.
6. Для визуальных правок — посмотреть глазами (скриншот, см. `bunia-test`).
7. Дописать в `DEVELOPMENT.md`: новый пункт в «Хронологию», изменения в разделы 5 (код) и «Баланс», если затронуты.

Если `playwright` не установлен: `python3 -m venv ../.venv && ../.venv/bin/pip install playwright && ../.venv/bin/python -m playwright install chromium`, дальше `../.venv/bin/python tools/smoke_test.py`. Venv держи вне репозитория.

## Как ориентироваться в исходниках

```
src/game.html            — каркас: разметка HUD и меню + строки «@@include ...»
src/css/base.css, ui.css — стили
src/js/00-core.js        — $, константы мира, canvas, resize
src/js/i18n/<язык>.js    — словари перевода, 13 языков (ru — эталон); подключены до 00-i18n.js
src/js/00-i18n.js        — T('ключ',{n}), LANG, setLang, applyLang, LANG_HOOKS, fontFam(); язык из #lang / save.lang / iOS / английский
src/css/fonts.css        — @font-face (генерирует tools/fonts.py: подмножества Press Start 2P и Fusion Pixel под словари)
src/js/01-portraits.js   — фото котов → пиксельные портреты
src/js/02-sprites.js     — mkCat, catSet, палитры SB/SL/SLA, наряды на коте, bunSet
src/js/03-world.js       — add, furnSprite, PAL/DEC
src/js/04-level.js       — buildLevel(seed), furnish, put, fits, вещи, SPOTS/OSP, полы и стены
src/js/05-collision.js   — gh, resolve
src/js/06-items.js       — item, drawItem, resetItems
src/js/07-sound.js       — SFX (таблица звуков), sfx(имя), AMB (фон сезонов), setMuted; tone — путь #nophaser
src/js/08-state.js       — BAL (баланс), B, L, hud, resetGame, реплики, fx, banner
src/js/09-input.js       — джойстик, клавиатура, act, slap, addNb, bumpCombo, рыбалка
src/js/10-progress.js    — save, persist, ACH, COSTUMES
src/js/11-gamecenter.js  — gc, GCID, unlock, meta, panel, экраны меню, endGame
src/js/12-owners.js      — режимы «Хозяева дома»/«К соседу» (O, ownerUpdate, mkHuman, caught), погоня (startChase), win/lose, start, квартира дня, кнопки меню
src/js/13-loop.js        — frame: движение, физика, камера; отрисовка worldList/drawEntry/drawWorld (drawWorld — путь #nophaser); idleSpr, zzz; запуск
src/js/14-test.js        — тестовый режим по хэшу (#test, #seed, #auto, #fps), window.__bunia; игрокам не виден
src/js/15-phaser.js      — Phaser 4: главный цикл, мир слоями (камера, пол и мебель картинками, PT — ctx для живого), эффекты, звук; #nophaser — старый цикл и холст cv
src/js/16-tutorial.js    — обучение в первой партии нового игрока и мягкая сложность (EASY); #notut — выключить
src/js/17-lang.js        — кнопка 🌐 и панель выбора языка, первый полный applyLang()
src/js/18-share.js       — карточка результата для сторис: CARD (итоги из endGame), cardCanvas 1080×1920, кнопка #share → мост share
src/js/19-events.js      — случайные события: робот-пылесос (VAC, B.ride), курьер и коробка (BOX, B.hide), ночь (EV.night, темнота NC); свой ГСЧ от seed
Bunia/Game/phaser.min.js — Phaser 4.3.0 (MIT), лежит рядом с index.html, подключается <script src>
src/assets/*.b64         — мордочки и шрифт, подставляются вместо __ИМЯ_ФАЙЛА__
```

Все JS-части — один скрипт в одной области видимости (IIFE в `src/game.html`): переменная из `02-sprites.js` видна в `13-loop.js`. Порядок файлов = порядок выполнения, он задан строками `@@include` в `src/game.html`. Новую часть добавляй туда же. Подробное описание кода — `DEVELOPMENT.md`, раздел 5.

Многие строки длинные (300–700 символов). Чтобы найти функцию: `grep -n -o '.\{0,60\}function act(.\{0,200\}' src/js/*.js`. Для правки бери уникальный кусок длиной 40–120 символов прямо из этой выдачи. `tools/check.py` показывает синтаксическую ошибку сразу с файлом и строкой в `src/`.

## Стиль кода (держись его)

- ES5: `var`, `function`, без `let/const`, без классов, модулей и стрелочных функций. Весь JS — один IIFE, всё в его области видимости.
- Плотный стиль: короткие имена (`B`, `L`, `O`, `R`, `LV`, `nb`, `hp`), несколько операторов в строке. Новый код пиши так же плотно, но понятными именами для нового.
- Единственная библиотека — Phaser 4 (`Bunia/Game/phaser.min.js`, файл в репозитории). Никаких других зависимостей, CDN, сетевых запросов. Игра работает офлайн, а в App Store заявлено «Data Not Collected» — аналитика и сеть запрещены без решения владельца.
- Тексты игры — только в словарях `src/js/i18n/<язык>.js`, в коде `T('ключ',{n:…})`; в разметке — `data-t="ключ"`. Новый ключ — во все языки сразу, фразу целиком (без склейки слов: падежи и род у каждого языка свои). `tools/check.py` ловит недостающие ключи, сирот и русские строки в коде. Подробно — `DEVELOPMENT.md`, раздел 5, «Перевод».
- Шрифты встроены подмножествами: только буквы, которые есть в словарях (Press Start 2P; для ja/ko/zh — Fusion Pixel 12px). Поменял тексты — `tools/check.py` скажет, если буквы нет, тогда `python3 tools/fonts.py`. Текст Phaser — `fontFamily:fontFam()`, не строкой. Эмодзи рисует системный шрифт.
- Пиксельный мир: мировые единицы, `U=16` пикселей на единицу, `X(u)`/`Y(u)` — в пиксели карты, высота — сдвиг вверх на `y*11`. Отрисовка сортирует по `z` (`worldList`). Рисуй через `ctx` с вычитанием `cx,cy` — в Phaser это «художник» `PT` (только `fillRect`, `drawImage`, `save/restore/translate/scale/rotate`, `globalAlpha`; без градиентов).
- Спрайты рисуются кодом по пикселям (`mkCat`, `furnSprite`, `mkHuman`) и кешируются. Новые спрайты делай так же, с кешем; не создавай canvas в каждом кадре.
- Вибрация только через `haptic('light'|'medium'|'heavy')`, Game Center только через `gc({cmd:...})` и `unlock(id)`. В браузере они молча ничего не делают.

## Чего нельзя ломать

Подробно — в скилле `bunia-refactor`. Коротко:
- Порядок вызовов `RNG()` в `buildLevel` (иначе меняются все квартиры, включая «Квартиру дня» и таблицу `bunia.daily`).
- Формат сохранения `localStorage['bunia_v1']`: только добавлять поля с дефолтом (последнее добавленное — `lang`).
- ID пакостей, нарядов и таблиц Game Center.
- Имена мостов `haptic` / `gc` / `share` и `window.onGameCenter(ok, name)`.

## Связанные скиллы

- `phaser4-core` и остальные официальные скиллы Phaser 4 (`tweens`, `particles`, `cameras`, `scenes`, …) — правила и API Phaser 4.3. Начинай с `phaser4-core`, план переноса — в `bunia-refactor`.

- `bunia-feature` — рецепты: новая пакость, наряд, вещь, мебель, комната, сезон, режим, баланс.
- `bunia-test` — проверки, скриншоты, сезоны и режимы для тестов.
- `bunia-refactor` — безопасный рефакторинг и список техдолга.
- `bunia-release` — версия, архив, App Store Connect, Game Center.
