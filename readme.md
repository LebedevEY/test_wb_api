# Сервис тарифов WB и интеграции с Google Sheets

## Описание
Проект на `nodejs` + `typescript` с `postgres`, который периодически получает тарифы из Wildberries и публикует коэффициенты в Google Sheets. Для работы с БД используется `knex`, переменные окружения валидируются через `zod`.

Ключевые файлы настроек:
- `compose.yaml`
- `Dockerfile`
- `package.json`
- `tsconfig.json`
- `src/config/env/env.ts`
- `src/postgres/knex.ts`

## Предварительные требования
- Docker и Docker Compose
- Node.js 20+

## Настройка окружения
1. Скопируйте пример переменных окружения и заполните значения:
```bash
cp example.env .env
```
2. Минимум необходимо указать доступ к БД и, при необходимости, ключи для WB и Google Sheets. Полный список смотрите в `example.env` и схеме `src/config/env/env.ts`.

## Запуск
1. Запустить только базу данных:
```bash
docker compose up -d --build postgres
```
2. Запустить приложение в контейнере:
```bash
docker compose up -d --build app
```
3. Полный запуск всех сервисов для проверки:
```bash
docker compose up -d --build
```

Примечание: в `compose.yaml` контейнер `app` запускает миграции и сиды перед стартом процесса приложения.

## Команды knex
Локально (TS, через `tsx`):
```bash
npm run knex:dev migrate latest
npm run knex:dev seed run
```

В контейнере (JS, из `dist`):
```bash
docker exec -it app node dist/utils/knex.js migrate latest
docker exec -it app node dist/utils/knex.js seed run
```

Также доступны и остальные команды (`migrate make <name>`, `migrate up`, `migrate down` и т.д.).

## Скрипты
- `npm run dev` — запуск в режиме разработки (`nodemon` + `tsx`).
- `npm run build` — компиляция в `dist`.
- `npm run start` — запуск из `dist`.
- `npm run knex` — CLI для knex из `dist`.
- `npm run knex:dev` — CLI для knex в TS (через `tsx`).

## Поведение в production
- При `NODE_ENV=production` приложение не запускает миграции/сиды автоматически из `src/app.ts`.
- В Docker-компоновке миграции/сиды выполняются предварительной командой контейнера `app`.
- При необходимости выполните их вручную внутри контейнера командами из раздела «Команды knex».

## Google Sheets: несколько таблиц (N) и креды

- __Хранение списка таблиц__: таблица `spreadsheets` в БД (`spreadsheet_id`, опционально `client_email`, `private_key`, `tab_name`).
- __Глобальные креды__: можно задать в `.env` `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `SHEET_TAB_NAME`. Они применяются ко всем таблицам, где не заданы пер-табличные креды/лист.
- __Пер-табличные креды__: можно задать для конкретной таблицы через CLI, они перекрывают глобальные значения.

### Управление списком таблиц

В контейнере `app`:

```bash
docker exec -it app node dist/utils/knex.js spreadsheets list
docker exec -it app node dist/utils/knex.js spreadsheets add <spreadsheetId>
docker exec -it app node dist/utils/knex.js spreadsheets remove <spreadsheetId>
```

### Указание кредов и имени листа для конкретной таблицы

```bash
# Обновить или создать запись с кредами сервисного аккаунта и/или именем листа
docker exec -it app node dist/utils/knex.js \
  spreadsheets:upsert <spreadsheetId> \
  --email <client_email> \
  --key '-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n' \
  --tab stocks_coefs
```

- __private_key__: используйте одинарные кавычки и экранируйте переводы строк как `\n`.
- __tab__: если не указан, используется `SHEET_TAB_NAME` из `.env` или `stocks_coefs` по умолчанию.

### Права доступа к таблицам

- Расшарьте каждую таблицу на email сервисного аккаунта (`client_email`) с правом Редактор.
- Если используются глобальные креды из `.env`, расшарьте на этот email все нужные таблицы.

### Как работает обновление

- Планировщик (`src/scheduler.ts`) раз в час:
  - Получает тарифы из WB и обновляет данные за текущий день в БД.
  - Для каждого `spreadsheet_id` из БД выгружает отсортированные по возрастанию `coef` данные в лист (`tab_name` или `SHEET_TAB_NAME`).

## Очистка
```bash
docker compose down --rmi local --volumes
