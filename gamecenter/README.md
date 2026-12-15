# Game Center

Всё, что заведено в App Store Connect для «Буня дома» (app id 6847627350, bundle com.pupa.bunia).

## Таблицы рекордов
| ID | Что | Формат | Порядок |
|---|---|---|---|
| bunia.time.classic | Лучшее время, классика | время, сотые секунды | меньше — лучше |
| bunia.time.owners | Лучшее время, «Хозяева дома» | время, сотые секунды | меньше — лучше |
| bunia.time.neighbor | Лучшее время, «К соседу» | время, сотые секунды | меньше — лучше |
| bunia.daily | Квартира дня (повторяющаяся: старт 16.12.2026 00:00 GMT+1, длится 1 день, перезапуск каждый день) | время, сотые секунды | меньше — лучше |
| bunia.score | Рекорд очков (любой режим) | целое число | больше — лучше |

## Достижения
36 штук, ID `bunia.ach.<id пакости из игры>`, всего 1000 очков. Список с очками и текстами — `achievements.json`,
медали 1024×1024 — `achievements/<id>.png` (в App Store Connect загружены те же медали, нарисованные на странице:
эмодзи там системные Apple, поэтому чуть отличаются от этих файлов).

Новая пакость в игре = новое достижение в App Store Connect с ID `bunia.ach.<id>`, иначе Game Center её проигнорирует
(в игре она всё равно засчитается). Живое достижение нельзя удалить, а сумма очков не больше 1000.

## Перевод (Localization)
Русские тексты — `achievements.json`, остальные 12 языков — `l10n/<язык>.json` (en, es, pt-BR, fr, de, it, pl, tr, uk,
ja, ko, zh-Hans). Названия совпадают с игрой: ключи `ach.<id>` в `src/js/i18n/<язык>.js`, `tools/check.py` следит.
Язык в App Store Connect — поле `language` в начале файла (English (U.S.), Spanish (Spain), Portuguese (Brazil),
French (France), German, Italian, Polish, Turkish, Ukrainian, Japanese, Korean, Chinese (Simplified)).
Внести в App Store Connect → приложение → Game Center (для каждого языка):
- **Достижения:** открыть каждое → Localization → «+» → язык из `language` → Title = `title`, Pre-earned Description =
  `preEarnedDescription`, Earned Description = `earnedDescription`, Image — та же медаль `achievements/<id>.png`.
- **Таблицы:** открыть каждую → Localization → «+» → язык → Name = `name`; у `bunia.score` ещё Formatter Suffix
  (singular / plural) = `suffixSingular` / `suffixPlural`; у таблиц времени суффикс не нужен.
- Отдельная версия игры для этого не нужна: локализации Game Center подхватываются с ближайшей отправкой на проверку.

## Состояние
16.12.2026: локализации на всех 13 языках внесены в App Store Connect — 36 достижений × 13 языков (медали те же,
что у русских) и 5 таблиц. Название таблицы — не длиннее 30 символов (`tools/check.py` проверяет). Внесено через
веб-API App Store Connect (`/iris/v1/gameCenterAchievementLocalizations`, `…Images`, `gameCenterLeaderboardLocalizations`)
из открытой сессии браузера; скрипт идемпотентный: пропускает уже заведённые языки и догружает недостающие медали.

Всё заведено в App Store Connect (статус «Prepare for Submission»). Development-сборки из Xcode уже видят таблицы
и достижения (среда Game Center sandbox). Для игроков из App Store они заработают, когда при первой отправке версии
на проверку будут добавлены в неё (кнопка «Add for Review» у каждого элемента или галочка Game Center у версии).
