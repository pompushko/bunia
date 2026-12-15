---
name: bunia-test
description: Как проверить, что правка в «Буня дома» работает: статические проверки (tools/check.py), смоук-тест в безголовом Chromium, эталонный тест генератора квартир (tools/level_test.py), скриншоты (tools/shot.py), тестовый режим и автопилот (#test/#auto/#fps), прогон на подключённом iPhone с FPS и скриншотами (tools/iphone_test.py). Используй после любой правки игры и перед коммитом. Triggers: test, verify, screenshot, smoke test, проверить, скриншот, сборка.
---

# Буня дома: проверка

Порядок от быстрого к медленному. Не пропускай первые два шага — они ловят большую часть поломок.

## 1. Сборка и статические проверки (секунды)

```
python3 tools/build.py
python3 tools/check.py
```

`check.py` проверяет: `Bunia/Game/index.html` собран из текущего исходника; JS парсится (`node --check`, ошибка выводится с файлом и строкой в `src/`); пакости `ACH` совпадают с `gamecenter/achievements.json`, у каждой есть медаль и вызов `unlock`; очков не больше 1000; таблицы рекордов из кода описаны в `gamecenter/README.md`. Ожидается `OK` и код выхода 0.

## 2. Смоук-тест (~10 с)

```
python3 tools/smoke_test.py
```

Запускает игру на каждом из 13 языков (`#test&lang=xx`): открывает панели меню, бегает по кругу, жмёт действие, включает «Хозяева дома». Кроме ru и uk на экране не должно быть кириллицы, в uk — русских букв. Потом проверяет переключатель языка (выбор в `save.lang` переживает перезапуск) и выбор языка по языкам iOS (`window.BUNIA_LANGS`: `zh-Hans-CN` → zh-Hans, `pt-PT` → pt-BR, `nl-NL` → en). Ожидается `Ошибки JS: нет` и код выхода 0 (около 2 минут). Снимки — `tools/smoke*.png` (в `.gitignore`).

### Тексты влезают в рамки (~1 мин)

```
python3 tools/fit_test.py            # все языки; или: python3 tools/fit_test.py de fr ja
```

Для каждого языка на ширине 390, 375 и 320 pt проверяет кнопки и заголовки меню, панели, экран итогов, кнопку действия со всеми подписями `act.*`/`drop.*` и HUD: текст не шире и не выше рамки, кнопка не за краем экрана. Ещё вёрстка панелей `.ov` (и в горизонтали 844×390): кнопка 🌐 ничего не закрывает, каждая панель прокручивается до первого элемента. Запускай после правки словарей, CSS или разметки. Глазами смотри через `tools/shot.py --lang xx`. Есть в CI.

Playwright ставь в venv вне репозитория:

```
python3 -m venv ../.venv && ../.venv/bin/pip install playwright fonttools brotli && ../.venv/bin/python -m playwright install chromium
../.venv/bin/python tools/smoke_test.py
```

## 3. Генератор квартир не изменился (~15 с)

```
python3 tools/level_test.py
```

Сравнивает отпечатки 185 квартир (37 seed × 5 сезонов) с `tools/level_golden.json`. Расхождение = у игроков поменяются квартира дня и «Та же ещё раз». `--update` перезаписывает эталон — только если планировки меняются намеренно и владелец согласен.

## 4. Тестовый режим (хэш адреса)

Параметры через `&`: `#test&season=ny&seed=1001&mode=owners&auto&fps`.
- `test` — не читает и не пишет сохранение, ничего не шлёт в Game Center, даёт `window.__bunia` (`start(mode, seed)`, `level(seed)` → отпечаток квартиры, `state()` → счёт, жизни, режим, состояние Лизика), ошибки JS уходят в лог.
- `seed=N`, `mode=classic|owners|nb|daily` — сразу начать партию.
- `season=ny|hw|val|mar|none` — сезон (старый вид `#hw` тоже работает).
- `auto` — автопилот: Буня сама достаёт Лизика, скидывает вещи, убегает в погоне; после конца партии через 3 с начинает новую.
- `fps` — счётчик кадров в углу и строка `FPS avg … | кадр p95 …` в лог раз в 5 с.

В Playwright: `pg.goto(url + '#test&seed=4242')`, затем `pg.evaluate('__bunia.state()')`. Смена только хэша страницу не перезагружает — для другого набора параметров открывай новую страницу.

## 5. Скриншот нужной ситуации

```
python3 tools/shot.py --mode daily --date 2026-12-20 --walk right:1200,act:0 --out ../shot.png
```

- `--mode menu|classic|owners|nb|daily` — какую кнопку меню нажать.
- `--lang ru|en|…` — язык игры. Длинные строки проверяй на маленьком экране: `--lang en --size 375x667` или `--size 320x568` (тексты на кнопке действия должны влезать в 124×124, HUD — в одну строку).
- `--size ШxВ` — свой размер экрана в pt; `--click '#bAch'` (или `#bShop`, `#bLang`) — открыть панель меню перед снимком.
- `--date ГГГГ-ММ-ДД` подменяет `Date` (таймеры идут как обычно). С `--mode daily` даёт **одну и ту же квартиру** — так сравнивают «до» и «после». Обычные режимы берут случайную квартиру.
- `--season ny|hw|val|mar|none` — сезон через хэш адреса (ёлка, тыква, конфеты, букет).
- `--walk right:1500,up:400,act:0` — зажать стрелку на N мс, `act` — пробел (кнопка действия).
- `--wait 6000` — подождать перед снимком (хозяйка успевает «Хм?» и посмотреть).
- `--landscape` — горизонтальный экран 844×390.
- Код выхода 1, если были ошибки JS.

Сохраняй снимки вне репозитория (`../`) или в `tools/*.png`, не коммить их. Посмотри снимок глазами (Read tool): пиксели не размыты, текст влезает, ничего не перекрывает HUD, джойстик и кнопку действия.

Пиксели двух снимков одной квартиры не совпадают побайтно — коты дышат и моргают. Сравнивай глазами.

## 6. Ручная проверка в браузере

Открой `Bunia/Game/index.html` в Chrome: стрелки/WASD + пробел. В консоли видны ошибки. Для мобильного вида — эмуляция устройства 390×844. Хэш `#hw` и т. п. включает сезон.

Game Center и вибрация в браузере молча ничего не делают (`GC.app=false`), их проверяют только в приложении.

## 7. Сборка iOS из командной строки (~10 с)

Нужна только если трогали Swift, `Bunia.xcodeproj` или ресурсы:

```
xcodebuild -project Bunia.xcodeproj -scheme Bunia -destination 'generic/platform=iOS Simulator' -derivedDataPath ../dd CODE_SIGNING_ALLOWED=NO build
```

Ожидается `** BUILD SUCCEEDED **`. Предупреждение про AppIntents безвредно.

## 8. Подключённый iPhone (~1–2 мин)

```
python3 tools/iphone_test.py                     # Debug-сборка, установка, автопилот 40 с, FPS, 2 скриншота
python3 tools/iphone_test.py --hash "test&season=ny&mode=owners&auto&fps" --seconds 60
python3 tools/iphone_test.py --no-build --plain  # обычный запуск: меню, сохранение, Game Center
```

Как это устроено: `xcodebuild` с `-allowProvisioningUpdates` (подпись автоматическая), `xcrun devicectl device install app`, запуск с аргументом `-BuniaHash "<хэш>"` и `--console`. В Debug-сборке `GameView.swift` добавляет хэш к адресу игры и печатает сообщения моста `log` как `[bunia] …`. В Release этого кода нет. Скриншоты — `xcrun devicectl device capture screenshot` (лежат в `../phone/`, смотри их Read-ом).

Тестовый режим не трогает сохранение игрока — после прогона проверь `--plain`-скриншотом меню, что рыбки и пакости на месте.

### Ручное управление через mobile-mcp (тапы, джойстик)

mobile-mcp умеет тапать и водить пальцем по реальному iPhone. Так проверяют то, чего не видит автопилот: кнопки меню, джойстик, кнопку действия, тексты на кнопках.

1. Запуск в тестовом режиме, чтобы не трогать сохранение: `mobile_launch_app` с `packageName: com.pupa.bunia` и `arguments: ["-BuniaHash", "test&season=none&fps"]` (сначала `mobile_terminate_app`).
2. `mobile_take_screenshot` с `maxSize: 600` возвращает множители перевода в координаты экрана (430×932 точек на iPhone 15 Pro Max): умножай x и y снимка на них.
3. Тап — `mobile_click_on_screen_at_coordinates`. Джойстик — `mobile_drag_on_screen` из центра круга (≈62, 823) в нужную сторону на 40–60 точек, `hold: 100`; Буня идёт, пока палец ведёт. Кнопка действия ≈ (357, 831).
4. Цепочки «тап → пауза → снимок» собирай в `mobile_batch_commands` (шаг `delay`).
5. Элементы страницы внутри WKWebView `mobile_list_elements_on_screen` не видит — ориентируйся по скриншоту.

Если mobile-mcp пишет `timed out waiting for DeviceKit agent`: телефон должен быть разблокирован; проверь агент `mobilecli agent status --device <udid>` (бинарник лежит в `~/.npm/_npx/*/node_modules/@mobilenext/mobilecli-darwin-arm64/`), затем один раз сделай `mobilecli screenshot --device <udid> --output /tmp/x.png -v` — холодный старт агента (XCUITest-раннер) дольше таймаута mobile-mcp, после него mobile-mcp работает. Если агента нет — `mobilecli agent install --device <udid> --provisioning-profile <профиль разработчика>.mobileprovision`.

Что проверять глазами владельцу: вибрация, звук в беззвучном режиме (должен молчать), плашки Game Center, вырез экрана. Норма производительности сейчас: 60 FPS, кадр p95 ≈17 мс на iPhone 15 Pro Max.

## CI на GitHub

`.github/workflows/check.yml` на каждый push в `main` и каждый PR запускает `check.py`, `level_test.py` и `smoke_test.py`. Красный CI — не мержить. Телефон в CI не проверяется: это `iphone_test.py` и mobile-mcp локально.

## Что писать в отчёте

Какие шаги прогнал и их вывод (`OK`, `Ошибки JS: нет`, `BUILD SUCCEEDED`), снимки новой фичи. Что не проверял (например, iPhone или Game Center) — скажи прямо.
