# Буня дома

Пиксельная 2D-игра для iPhone: HTML5 canvas + JS (исходники в `src/`, собираются в один офлайн-файл), приложение — SwiftUI-обёртка с WKWebView, Game Center. Игра на 13 языках (словари `src/js/i18n/`, шрифты — `tools/fonts.py`), общение с владельцем на русском.

Сначала прочитай `DEVELOPMENT.md` (история, решения, устройство кода, баланс) и `README.md`.

## Главное

- Игру правь в `src/js/*.js`, `src/css/*.css`, `src/game.html` (карта — скилл `bunia-dev`). `Bunia/Game/index.html` — результат сборки, руками не правится, но коммитится.
- После правки: `python3 tools/build.py` → `python3 tools/check.py` → `python3 tools/smoke_test.py` (Playwright) → `python3 tools/fit_test.py`, если менял тексты или вёрстку → `python3 tools/level_test.py`, если трогал генератор → `python3 tools/iphone_test.py` на подключённом iPhone (владелец просит тестировать на телефоне).
- Тексты игры — только через словари: `T('ключ')`, ключ во всех `src/js/i18n/*.js` (раздел «Перевод» в `DEVELOPMENT.md`).
- Не ломай: порядок `RNG` в `buildLevel` (квартира дня), формат сохранения `bunia_v1`, ID пакостей и таблиц Game Center, мосты `haptic`/`gc`.
- Phaser 4 лежит файлом `Bunia/Game/phaser.min.js`. Больше никакой сети, зависимостей и CDN: игра офлайн, в App Store заявлено «Data Not Collected».
- В конце работы допиши в `DEVELOPMENT.md` запрос и что сделано.

## Скиллы (`.claude/skills/`)

| Скилл | Когда |
|---|---|
| `bunia-dev` | Любая правка игры: карта кода, цикл, стиль |
| `bunia-feature` | Новая пакость, наряд, вещь, мебель, комната, сезон, режим, баланс |
| `bunia-test` | Проверки, смоук-тест, скриншоты (`tools/shot.py`), сборка iOS |
| `bunia-refactor` | Рефакторинг, инварианты, список техдолга |
| `bunia-release` | Новая версия в App Store, Game Center |
| `phaser4-core` + ещё 32 официальных скилла Phaser 4.3 | Любой код с Phaser (`src/js/15-phaser.js` и перенос дальше) |
