# TechPulse — техноблог в стиле Хабра

Учебно-производственный проект: лента статей по технологиям с хабами, рейтингами
и комментариями (премодерация), авторскими страницами, поиском и редакционной
панелью управления контентом. Реализован по ТЗ «Техноблог TechPulse» v1.1
(гексагональная архитектура, Express + PostgreSQL + React).

## Стек

| Слой | Технология |
|---|---|
| Бэкенд | Node.js 20+, Express 4 (REST API + SPA-оболочка с SEO-инъекцией meta/OG) |
| БД | PostgreSQL 15+ (`pg`, параметризованные запросы) |
| Фронтенд | React 18 + React Router 6 (публичное SPA и админка), Vite 5 (два HTML-входа, база `/dist/`) |
| Безопасность | helmet, express-rate-limit, bcrypt, express-session, CSRF double-submit, zod |
| Загрузка файлов | multer (jpeg/png/webp, ≤ 5 МБ, UUID-имена, `uploads/media/` вне `public/`) |
| Тесты | jest + supertest (38 тестов: юнит Use Cases + интеграция API и оболочки) |

## Архитектура (гексагональная, Ports & Adapters)

```
presentation → application → domain
infrastructure → domain
domain → НИЧЕГО
```

- **domain** — сущности, value-objects (Slug, Email, IpHash), словари хабов и
  авторов, порты репозиториев, доменные ошибки. Не знает о БД и HTTP.
- **application** — Use Cases (лента, статья, голоса, комментарии, медиатека,
  поиск, обращения, auth, словари). Оркестрация портов.
- **infrastructure** — адаптеры: `Pg*Repository` (PostgreSQL),
  `JsonFile*Repository` (data/*.json), `LocalImageStorage`, bcrypt, ip-hash.
- **presentation** — роуты REST API, тонкие контроллеры, middleware (auth-guard,
  CSRF, rate-limit, upload, SPA-shell с meta/OG-инъекцией, error-handler),
  zod-валидаторы. Сервер не рендерит страницы: отдаёт статическую React-оболочку.
- **config/container.js** — composition root: единственное место сборки портов
  и адаптеров; `overrides` позволяет подменять порты in-memory-фейками в тестах.

**Переключение источника данных** (ТЗ 5.4): `CONTENT_SOURCE=postgres` (по
 умолчанию) или `CONTENT_SOURCE=json` — статьи и медиатека читаются из
 `data/articles.json` и `data/media.json` без переписывания кода. Комментарии,
 голоса и обращения живут только в БД; в json-режиме API рейтинга и
 комментариев отвечает 503 `feature_disabled`, а SPA скрывает эти блоки.

### Рендеринг: React SPA (ред. 1.1 ТЗ — по запросу заказчика)

Исходная редакция ТЗ (§6) требовала шаблонизатор (EJS) с серверным рендерингом
публичных страниц. По явной просьбе заказчика фронтенд полностью переписан на
React, ТЗ актуализировано до ред. 1.1: все публичные страницы (лента, статья,
хабы, авторы, поиск, контакты, о проекте, 404) — клиентский SPA на React
Router, данные — из REST API `/api/*`.

Компромисс по SEO (ТЗ §9) сохранён на уровне сервера: middleware `spa-shell`
перед отдачей оболочки подставляет в `<title>`, `meta description` и OG-теги
данные конкретной страницы (заголовок/анинс статьи, описание хаба/автора) с
HTML-экранированием; для несуществующих страниц отдаётся 404. Тела страниц
рендерятся браузером (crawler-without-JS не увидит контент — осознанный trade-off).

## Запуск с нуля (≤ 15 минут)

```bash
# 1. БД (любой способ: docker или локальный PostgreSQL 15+)
docker compose up -d db          # postgres:15-alpine, пароль alex, БД techpulse

# 2. Зависимости
npm install

# 3. Конфигурация
cp .env.example .env             # заполнить: SESSION_SECRET, VOTE_IP_SALT, ADMIN_INIT_PASSWORD

# 4. Схема и демо-данные
npm run migrate
npm run seed                     # админ, статьи, комментарии, медиатека (PNG чистым zlib), обращения

# 5. Сборка фронтенда и старт
npm run build
npm start                        # http://localhost:3000 (NODE_ENV=production по умолчанию)
```

Dev-режим одной командой: сервер :3000 + Vite в middleware-режиме (тот же порт,
HMR через WebSocket, без отдельного :5173 и прокси):

```bash
npm run dev
```

Админ-панель: `http://localhost:3000/admin` (логин `admin`, пароль из
`ADMIN_INIT_PASSWORD` в `.env`). Ссылка на админку — мелким шрифтом в подвале.

Офлайн-демо без PostgreSQL: `CONTENT_SOURCE=json npm start` — лента, статьи,
хабы, авторы, поиск и медиатека работают из `data/*.json` и `uploads/media/`.

## Скрипты

| Скрипт | Действие |
|---|---|
| `npm run dev` | сервер (nodemon, следит за `server/`) + Vite middleware (HMR на :3000) |
| `npm run migrate` | нумерованные SQL-миграции + schema_migrations |
| `npm run seed` | демо-данные в БД + data/*.json + PNG-обложки |
| `npm run build` | прод-бандлы Vite в `public/dist` (base `/dist/`, два входа: index.html, admin.html) |
| `npm start` | прод-сервер (`NODE_ENV=production`, если не задано иначе) |
| `npm test` | jest: юнит Use Cases + интеграция API и SPA-оболочки |

## Безопасность (ТЗ раздел 8 — краткая карта)

- Пароли — только bcrypt-хеш (cost 10); блокировка после 5 неудачных входов на 15 минут (счётчик в БД + rate-limit 5/15 мин).
- Сессии серверные: HttpOnly, SameSite=Lax, 8 часов; `Secure` включается
  переменной `SESSION_SECURE=true` (только за https; в локальном http-демо — false).
- Rate-limit: глобально 300/15 мин; contact и comments — 3/10 мин; vote — 10/10 мин.
- CSRF double-submit для админ-API; honeypot + rate-limit для публичных форм.
- Голоса: один голос с IP на статью (`UNIQUE(article_id, ip_hash)`), IP — только sha256 с солью.
- Комментарии — премодерация (`pending` → `published`/`rejected`).
- Все SQL параметризованы; все входы валидируются zod; XSS-безопасность: React
  экранирует весь пользовательский текст (включая ```-блоки контента статьи),
  meta/OG-инъекция в SPA-оболочке экранируется на сервере.
- Загрузка файлов: mime-фильтр, лимит 5 МБ, UUID-имена, controlled-роут раздачи с проверкой расширения.
- helmet (CSP в prod), morgan-логирование, стектрейсы клиенту только в dev.

## Структура каталогов

```
techpulse/
├── server/
│   ├── src/
│   │   ├── domain/          # entities, value-objects, dictionaries, ports, errors
│   │   ├── application/     # articles, comments, votes, media, search, messages, auth, dictionaries
│   │   ├── infrastructure/  # db/ (pg-репозитории), file-storage/ (json-адаптеры), auth/
│   │   ├── presentation/    # routes (api, admin-api), controllers, middleware (spa-shell, error-handler, ...), validators
│   │   ├── config/          # env.js, container.js (DI)
│   │   └── app.js           # composition root + запуск (Vite middleware в dev)
│   ├── migrations/          # 001_init.sql + run.js
│   ├── seeds/               # seed.js, data.js, png.js (PNG-энкодер на zlib)
│   └── tests/               # unit.test.js, integration.test.js, fakes.js
├── client/
│   ├── index.html           # вход публичного SPA (meta/OG-заглушки для инъекции)
│   ├── admin.html           # вход админ-панели
│   ├── src/
│   │   ├── main.jsx         # монтирование публичного SPA (BrowserRouter)
│   │   ├── App.jsx          # маршруты публичных страниц
│   │   ├── admin.jsx        # админ-SPA: проверка сессии, логин, панель
│   │   ├── components/      # Header, Footer, MobileMenu, ArticleCard, PaginationLinks, RatingWidget, CommentForm, ContactForm
│   │   ├── pages/           # публичные страницы + админ-страницы (Dashboard, ArticlesList, ...)
│   │   ├── context/         # SiteMetaProvider (dbMode, словари хабов)
│   │   ├── hooks/           # useFetchList
│   │   ├── utils/           # format (даты, склонения), render-content (```-блоки), slug
│   │   └── api/             # fetch-клиент с CSRF-заголовком
│   └── vite.config.js       # два HTML-входа, base /dist/, outDir public/dist
├── data/                    # JSON-источник при CONTENT_SOURCE=json
├── public/                  # css, favicon.svg, dist/ (собранные бандлы)
├── uploads/media/           # загруженные изображения (вне public/)
├── .env.example / .env / .gitignore
├── docker-compose.yml
└── README.md
```

## Демо-сценарий для защиты

1. Лента: сортировка `?sort=rating`, фильтр по хабу, пагинация 10.
2. Статья: код-блок (XSS-безопасен благодаря React-экранированию), рейтинг (повторный голос → 409),
   комментарий уходит на модерацию, «читайте также» по общим хабам.
3. Поиск и страницы хаба/автора.
4. Форма обращения: валидация клиент+сервер, согласие ПДн, honeypot, rate-limit.
5. Админка: вход (JSON-эндпоинт + React-форма), блокировка после 5 неудач, дашборд,
   CRUD статей (публикация одним кликом), медиатека с загрузкой PNG, модерация
   комментариев, обращения.
6. `CONTENT_SOURCE=json` — та же лента из файла без БД.

## Известные ограничения

- Сессии — MemoryStore (достаточно для учебно-производственного проекта;
  для прода заменить на Redis/PG-store).
- В json-режиме форма обращения и админ-разделы, завязанные на БД,
  отвечают 503 «База данных недоступна» — осознанный компромисс офлайн-демо.
- Публичный фронт — CSR: контент страниц не виден краулерам без JS (см.
  «Рендеринг» выше; meta/OG подставляются сервером).
