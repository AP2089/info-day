# InfoDay

Персональный кабинет дня: привычки, календарь, новости и развлечения (гороскоп, Таро, кубик). Профиль и адаптация подборки новостей хранятся в браузере; API только отдаёт ленту новостей.

Демо: https://info-day.proskurin.site/

## Стек

- npm workspaces (`apps/web`, `apps/api`)
- Web: Nuxt 4 + Vue 3 + Pinia + Tailwind CSS 4
- API: Express + TypeScript, новости через RSS
- Persist MVP: только `localStorage` на клиенте
- Node.js **22+** (нужен для Nuxt 4.7)

## Запуск

```bash
npm install
```

Создайте `apps/api/.env` и `apps/web/.env` (ключи ниже), затем:

```bash
npm run dev
```

- Web: http://localhost:3000
- API: http://localhost:3001/api

Проверка: `npm test`

Docker: `docker compose -f docker/docker-compose.yml up --build` → http://localhost:8080

## Переменные окружения

### apps/api/.env

| Переменная        | Описание                                           | Демо-значение           | Обязательна |
| ----------------- | -------------------------------------------------- | ----------------------- | ----------- |
| `PORT`            | Порт Express API                                   | `3001`                  | да          |
| `CORS_ORIGIN`     | Разрешённые origin (через запятую)                 | `http://localhost:3000` | да          |
| `NEWS_MODE`       | `live` — RSS; `sample` — только примеры            | `live`                  | да          |
| `NEWS_RSS_FEEDS`  | URL лент через запятую; пусто — ленты по умолчанию | _(пусто)_               | нет         |
| `NEWS_TIMEOUT_MS` | Таймаут одной ленты, мс                            | `8000`                  | нет         |

### apps/web/.env

| Переменная             | Описание                                                    | Демо-значение                     | Обязательна |
| ---------------------- | ----------------------------------------------------------- | --------------------------------- | ----------- |
| `NUXT_PUBLIC_API_BASE` | Базовый URL API для фронта                                  | `http://localhost:3001/api`       | да          |
| `NUXT_PUBLIC_SITE_URL` | Публичный origin для SEO/canonical; пусто — не используется | `https://info-day.proskurin.site` | нет         |

Docker: за nginx обычно `NUXT_PUBLIC_API_BASE=/api`, `CORS_ORIGIN=http://localhost:8080`.
