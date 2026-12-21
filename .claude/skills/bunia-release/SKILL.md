---
name: bunia-release
description: Выпуск новой версии «Буня дома» в App Store и работа с Game Center: поднять версию и билд, архив и загрузка из Xcode, новая версия в App Store Connect, «What's New», добавление достижений и таблиц на ревью, известные грабли. Используй, когда владелец просит выпустить обновление, завести достижение или таблицу, поменять метаданные. Triggers: release, App Store, TestFlight, version bump, Game Center, выпуск, релиз, обновление.
---

# Буня дома: выпуск

Факты о приложении: «Буня дома», bundle `com.pupa.bunia`, App Store Connect app id 6847627350, SKU `bunia-doma-2026`, iOS 17+, только iPhone, портрет, основной язык русский, бесплатно, 17 стран (список — `DEVELOPMENT.md`, п. 19), возраст 9+, App Privacy «Data Not Collected». История первого выпуска — `DEVELOPMENT.md`, пп. 18–19.

Публикация, отправка на ревью и любые изменения в App Store Connect — внешние необратимые действия. Делай их только по прямой просьбе владельца и покажи, что именно будет отправлено.

## Перед выпуском

1. Все проверки из `bunia-test`: `tools/build.py`, `tools/check.py` (`OK`), `tools/smoke_test.py` (`Ошибки JS: нет`), сборка `xcodebuild` для симулятора.
2. `Bunia/Game/index.html` закоммичен и собран из текущих исходников `src/` (это и проверяет `check.py`).
3. Нет сети, аналитики, рекламы — иначе надо менять App Privacy.
4. Новые пакости заведены как достижения в App Store Connect (см. ниже), иначе Game Center их проигнорирует.
5. В архиве нет тестового режима (Guideline 5.6, отказ 21.12.2026): `grep -c "__bunia\|location.hash" <архив>.xcarchive/Products/Applications/Bunia.app/index.html` → `0`. Делает фаза Xcode «Release: game without test hooks». Всё, что видит игрок, должно быть видно и ревьюеру: праздники выбираются в меню, скрытых режимов и функций по дате/сети нет.

## Версия и билд

В `Bunia.xcodeproj/project.pbxproj` у Debug и Release (по 2 места):
- `MARKETING_VERSION` — видимая версия (`1.0` → `1.0.1` для исправлений, `1.1` для фич);
- `CURRENT_PROJECT_VERSION` — номер билда, растёт с каждой загрузкой (`1` → `2` → `3`).

Проще поменять в Xcode: цель Bunia → General → Version / Build. Команда подписи — `UCXDV793A9` (Automatic signing), `ITSAppUsesNonExemptEncryption = NO` уже стоит.

## Сборка и загрузка

Делает владелец в Xcode (или агент через управление экраном, если владелец просит):
1. Устройство сверху — «Any iOS Device (arm64)».
2. Product → Archive.
3. Organizer → Distribute App → App Store Connect → Upload.
4. Через 5–30 минут билд появится в App Store Connect → TestFlight (обработка).

Без Xcode (так грузили 1.0 (2)): `xcodebuild -project Bunia.xcodeproj -scheme Bunia -configuration Release -destination 'generic/platform=iOS' -archivePath ../build/Bunia.xcarchive archive`, затем `xcodebuild -exportArchive -archivePath ../build/Bunia.xcarchive -exportOptionsPlist ../build/ExportOptions.plist -exportPath ../build/export -allowProvisioningUpdates` (в plist: `method` = `app-store-connect`, `destination` = `upload`, `teamID` = `UCXDV793A9`, `signingStyle` = `automatic`). Успех — «Upload succeeded».

## Новая версия в App Store Connect

1. Приложение → «+ Version» → номер = `MARKETING_VERSION`.
2. «What's New» и остальные тексты на 13 языках — `appstore/metadata/<локаль>.json` (сначала обнови `whatsNew` под новую версию во всех файлах, `tools/check.py` проверит длины). Куда что вставлять, URL поддержки и приватности (`docs/index.html`, GitHub Pages) — `appstore/README.md`.
3. Build → выбрать загруженный билд.
4. Скриншоты меняй, только если сильно поменялся вид (размер 1206×2622, исходники в `appstore/screenshots/`).
5. Add for Review → Submit. Выпуск после одобрения автоматический (так настроено).

Если App Review ответил «Guideline 2.1 — Information Needed» (так было с 1.0): Apple хочет видео с реального iPhone от запуска приложения и ответы о назначении, аудитории, входе, внешних сервисах (только Game Center), регионах, покупках (нет) и чужих материалах (нет, арт свой). Ответ — в App Review → сообщение, и те же ответы в App Review Information → Notes. Видео пишет агент через mobile-mcp (`mobile_start_screen_recording` / `mobile_stop_screen_recording`). На телефоне нужны два приложения mobile-next: агент `com.mobilenext.devicekit-iosUITests.xctrunner` (тапы, ставится `mobilecli agent install`) и приложение трансляции `com.mobilenext.devicekit-h264` с расширением BroadcastUploadExtension. Второе берётся из релиза `mobile-next/devicekit-ios-h264` (`devicekit.h264.ipa`, без подписи). Его подписывают командой UCXDV793A9 через wildcard-профиль «iOS Team Provisioning Profile: *» (`embedded.mobileprovision` в .app и .appex, `codesign --entitlements` с `application-identifier` под каждый bundle ID) и ставят `xcrun devicectl device install app`. `devicekit-ios.ipa` из `mobile-next/devicekit-ios` не подходит: mobilecli ищет именно `devicekit-h264`. Телефон на русском, и mobilecli не находит кнопку «Start Broadcast» — в первый раз нажми «Открыть общий доступ» в системном листе сам (mobile-mcp), дальше запись работает. Видео 1.0: старт с домашнего экрана → запуск → Пакости → Гардероб → Играть → раунд с Лизиком → итоги → меню, ~100 с, 39 МБ.

Видео прикладывается в двух местах: App Review Information → Attachment (`appStoreReviewAttachments`: POST, загрузка по `uploadOperations`, PATCH `uploaded: true`) и ответ в App Review (кнопка «Reply to App Review» → Attach File). Повторная отправка: на странице версии «Update Review» (возвращает версию в заявку со статусом Ready for Review), потом «Resubmit to App Review» на странице заявки. Без «Update Review» кнопка Resubmit неактивна, а API отвечает «Version is not ready to be submitted yet».

## Game Center

- Список и тексты — `gamecenter/achievements.json`, таблицы — `gamecenter/README.md`. Меняешь в App Store Connect — обнови эти файлы.
- Достижение: ID `bunia.ach.<id пакости>`, медаль 1024×1024 (`gamecenter/achievements/<id>.png`). Сумма очков всех достижений не больше 1000, сейчас занято ровно 1000. Живое достижение нельзя удалить.
- Новые достижения и таблицы отправляются на ревью вместе с версией приложения.
- Грабли: кнопку «Add for Review» у элементов Game Center нельзя нажать JS-кликом (React Aria) — нужен настоящий клик, затем «Draft Submission» в выпадающем меню.
- Development-сборки из Xcode видят Game Center в sandbox-среде; проверять достижения можно до выпуска.

## После выпуска

Дописать в `DEVELOPMENT.md`: пункт в «Хронологию» (версия, билд, дата отправки, что вошло, статус ревью).
