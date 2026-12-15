## Тексты App Store и страница поддержки

- `metadata/<локаль>.json` — тексты страницы в App Store на 13 языках игры: название, подзаголовок, промо-текст,
  ключевые слова, описание и «Что нового» (сейчас для 1.0.1). Поле `language` — как язык называется в App Store Connect,
  `gameLanguage` — словарь игры `src/js/i18n/<язык>.js`. Длины App Store проверяет `tools/check.py`:
  название и подзаголовок ≤ 30 символов, промо-текст ≤ 170, описание и «Что нового» ≤ 4000, ключевые слова ≤ 100 байт
  (кириллица и CJK занимают 2–3 байта на знак), через запятую без пробелов, без слов из названия.
- `../docs/index.html` — страница поддержки и политика конфиденциальности, один файл на 13 языках (язык браузера или
  `?lang=de`). Публикуется через GitHub Pages из папки `docs/`. Контакт поддержки — константа `CONTACT` в начале скрипта.
- `screenshots/` — скриншоты 1206×2622 (русские, с версии 1.0).

## URL для App Store Connect

| Поле | Значение |
|---|---|
| Support URL | `https://pompushko.github.io/bunia/` |
| Privacy Policy URL | `https://pompushko.github.io/bunia/#privacy` |
| Marketing URL | не нужен |

URL общие для всех языков.

## Что внести в App Store Connect (делает владелец)

1. **Новые языки страницы.** Приложение → вкладка App Store → версия 1.0.1 → справа вверху выпадающий список языка →
   «+ Add Language» по очереди: English (U.S.), Spanish (Spain), Portuguese (Brazil), French (France), German, Italian,
   Polish, Turkish, Ukrainian, Japanese, Korean, Chinese (Simplified).
2. **Тексты по языкам.** Для каждого языка из `metadata/<локаль>.json`: Promotional Text = `promotionalText`,
   Description = `description`, Keywords = `keywords`, What's New in This Version = `whatsNew`, Support URL и
   Privacy Policy URL — из таблицы выше.
3. **Название и подзаголовок** — App Information (не версия) → тот же выпадающий список языка → Name = `name`,
   Subtitle = `subtitle`. Русский — `ru.json`.
4. **Скриншоты.** Если для языка нет своих, App Store показывает русские. Можно оставить; свои — отдельная задача.
5. **Страны.** Pricing and Availability → сейчас 17 стран, где говорят по-русски. Чтобы переводы увидели, добавить
   страны (проще — все). Для материкового Китая App Store требует лицензию на игры, поэтому China mainland лучше снять.
6. **Game Center на 12 языках** — уже внесено 16.12.2026 (см. `../gamecenter/README.md`, «Состояние»); тексты в `../gamecenter/l10n/<язык>.json`, куда что вставлять — `../gamecenter/README.md`,
   раздел «Перевод». Отдельная версия не нужна, уйдёт с отправкой 1.0.1.
7. **App Privacy** не меняется: «Data Not Collected» (игра офлайн, Game Center — сервис Apple).

Отправка 1.0.1 на ревью — по шагам из скилла `bunia-release`, только по команде владельца.

## GitHub Pages

Репозиторий `pompushko/bunia` публичный, сайт публикуется GitHub Pages из `main` / `docs/`:
https://pompushko.github.io/bunia/ (поддержка) и https://pompushko.github.io/bunia/#privacy (политика).
Поддержка — Issues этого репозитория (`CONTACT` в `docs/index.html`). Правка страницы попадает на сайт после влития в `main`.
