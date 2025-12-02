# Структура проекта Neighbours

```
neighbours/
│
├── .github/
│   └── workflows/
│       └── ci-cd.yml              # GitHub Actions CI/CD
│
├── apps/
│   ├── backend/                   # Nest.js Backend
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   └── typeorm.config.ts
│   │   │   ├── database/
│   │   │   │   ├── migrations/
│   │   │   │   │   └── 1700000000000-InitialMigration.ts
│   │   │   │   └── seeds/
│   │   │   │       └── seed.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── dto/
│   │   │   │   │   │   └── auth.dto.ts
│   │   │   │   │   ├── guards/
│   │   │   │   │   │   └── firebase-auth.guard.ts
│   │   │   │   │   ├── strategies/
│   │   │   │   │   │   └── firebase-auth.strategy.ts
│   │   │   │   │   ├── auth.controller.ts
│   │   │   │   │   ├── auth.module.ts
│   │   │   │   │   └── auth.service.ts
│   │   │   │   │
│   │   │   │   ├── business/
│   │   │   │   │   ├── business.controller.ts
│   │   │   │   │   └── business.module.ts
│   │   │   │   │
│   │   │   │   ├── comments/
│   │   │   │   │   ├── dto/
│   │   │   │   │   │   └── comment.dto.ts
│   │   │   │   │   ├── comment.entity.ts
│   │   │   │   │   ├── comments.controller.ts
│   │   │   │   │   ├── comments.module.ts
│   │   │   │   │   └── comments.service.ts
│   │   │   │   │
│   │   │   │   ├── events/
│   │   │   │   │   ├── dto/
│   │   │   │   │   │   └── event.dto.ts
│   │   │   │   │   ├── event.entity.ts
│   │   │   │   │   ├── events.controller.ts
│   │   │   │   │   ├── events.module.ts
│   │   │   │   │   └── events.service.ts
│   │   │   │   │
│   │   │   │   ├── firebase/
│   │   │   │   │   └── firebase.module.ts
│   │   │   │   │
│   │   │   │   ├── notifications/
│   │   │   │   │   ├── notification.entity.ts
│   │   │   │   │   ├── notifications.controller.ts
│   │   │   │   │   ├── notifications.module.ts
│   │   │   │   │   └── notifications.service.ts
│   │   │   │   │
│   │   │   │   ├── redis/
│   │   │   │   │   ├── redis.module.ts
│   │   │   │   │   └── redis.service.ts
│   │   │   │   │
│   │   │   │   └── users/
│   │   │   │       ├── dto/
│   │   │   │       │   └── user.dto.ts
│   │   │   │       ├── user.entity.ts
│   │   │   │       ├── users.controller.ts
│   │   │   │       ├── users.module.ts
│   │   │   │       └── users.service.ts
│   │   │   │
│   │   │   ├── app.module.ts
│   │   │   └── main.ts
│   │   │
│   │   ├── Dockerfile
│   │   ├── nest-cli.json
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── frontend/                  # Next.js Frontend
│       ├── public/
│       │   ├── firebase-messaging-sw.js
│       │   ├── manifest.json
│       │   └── sw.js
│       ├── src/
│       │   ├── components/
│       │   │   ├── EventFilters.tsx
│       │   │   ├── EventsFeed.tsx
│       │   │   ├── EventsMap.tsx
│       │   │   ├── Header.tsx
│       │   │   └── Layout.tsx
│       │   ├── lib/
│       │   │   ├── api.ts
│       │   │   └── firebase.ts
│       │   ├── pages/
│       │   │   ├── auth/
│       │   │   │   ├── login.tsx
│       │   │   │   └── register.tsx
│       │   │   ├── events/
│       │   │   │   └── create.tsx
│       │   │   ├── _app.tsx
│       │   │   ├── _document.tsx
│       │   │   └── index.tsx
│       │   ├── store/
│       │   │   ├── authStore.ts
│       │   │   └── locationStore.ts
│       │   └── styles/
│       │       └── globals.css
│       │
│       ├── Dockerfile
│       ├── next.config.js
│       ├── package.json
│       ├── postcss.config.js
│       ├── tailwind.config.js
│       └── tsconfig.json
│
├── .env.example                   # Пример переменных окружения
├── .gitignore
├── .prettierrc
├── API.md                         # API документация
├── ARCHITECTURE.md                # Архитектурная документация
├── CHANGELOG.md                   # История изменений
├── CONTRIBUTING.md                # Руководство для контрибьюторов
├── docker-compose.yml             # Docker Compose конфигурация
├── LICENSE                        # MIT License
├── package.json                   # Root package.json
├── railway.json                   # Railway конфигурация
├── README.md                      # Основная документация
├── SETUP.md                       # Инструкция по запуску
├── tsconfig.json                  # TypeScript конфигурация
└── vercel.json                    # Vercel конфигурация
```

## Описание ключевых директорий

### Backend (`apps/backend/`)

- **config/** - конфигурация TypeORM и других сервисов
- **database/** - миграции базы данных и seed данные
- **modules/** - модули приложения (auth, events, users, и т.д.)
- Каждый модуль содержит:
  - `*.entity.ts` - TypeORM entity (модель данных)
  - `*.service.ts` - бизнес-логика
  - `*.controller.ts` - HTTP эндпоинты
  - `*.module.ts` - Nest.js модуль
  - `dto/` - Data Transfer Objects для валидации

### Frontend (`apps/frontend/`)

- **components/** - React компоненты
- **lib/** - утилиты (API client, Firebase)
- **pages/** - Next.js страницы (маршруты)
- **store/** - Zustand store (state management)
- **styles/** - глобальные стили
- **public/** - статичные файлы и PWA конфигурация

## Основные технологии

### Backend
- **Nest.js** - Node.js фреймворк
- **TypeORM** - ORM для PostgreSQL
- **PostgreSQL + PostGIS** - база данных с гео-расширением
- **Redis** - кэширование
- **Firebase Admin SDK** - серверная интеграция Firebase
- **Passport JWT** - аутентификация

### Frontend
- **Next.js** - React фреймворк
- **TypeScript** - типизация
- **TailwindCSS** - стилизация
- **Zustand** - state management
- **Firebase SDK** - клиентская интеграция Firebase
- **Leaflet** - карты
- **Axios** - HTTP клиент

### DevOps
- **Docker** - контейнеризация
- **GitHub Actions** - CI/CD
- **Vercel** - hosting для frontend
- **Railway** - hosting для backend
