# Neighbours - MVP

![Status](https://img.shields.io/badge/status-MVP-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## 📋 Описание

**Neighbours** — это веб-платформа для жителей района, объединяющая людей через события, скидки от локального бизнеса, совместные активности и уведомления в реальном времени.

## ✨ Основные возможности

- 🔐 **Аутентификация** через Firebase Auth (Email/Password, Google)
- 📍 **Гео-лента событий** с использованием PostGIS для точных гео-запросов
- 🗺️ **Интерактивная карта** событий на базе Leaflet/OpenStreetMap
- 🏪 **Бизнес-аккаунты** для публикации акций и скидок
- 💬 **Комментарии** под событиями
- 🔔 **Push-уведомления** через Firebase Cloud Messaging
- 📱 **PWA** - работает как мобильное приложение
- 🎨 **Адаптивный дизайн** для всех устройств

## 🏗️ Архитектура

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Next.js PWA   │─────▶│   Nest.js API   │─────▶│   PostgreSQL    │
│   (Frontend)    │      │   (Backend)     │      │   + PostGIS     │
└─────────────────┘      └─────────────────┘      └─────────────────┘
        │                         │                         
        │                         │                         
        ▼                         ▼                         
┌─────────────────┐      ┌─────────────────┐              
│  Firebase Auth  │      │      Redis      │              
│  Firebase FCM   │      │     (Cache)     │              
└─────────────────┘      └─────────────────┘              
```

### Стек технологий

**Frontend:**
- Next.js 14 (React)
- TypeScript
- TailwindCSS
- Zustand (state management)
- Leaflet (карты)
- Firebase SDK
- Axios

**Backend:**
- Nest.js
- TypeScript
- TypeORM
- PostgreSQL + PostGIS
- Redis
- Firebase Admin SDK
- Swagger (API документация)

**Infrastructure:**
- Docker & Docker Compose
- Vercel (frontend hosting)
- Railway/Render (backend hosting)
- GitHub Actions (CI/CD)

## 🚀 Быстрый старт

### Требования

- Node.js >= 20 (LTS)
- npm >= 10
- PostgreSQL >= 15 с расширением PostGIS
- Redis >= 7
- Firebase проект

### 1. Клонирование репозитория

\`\`\`bash
git clone https://github.com/yourusername/local-community.git
cd local-community
\`\`\`

### 2. Установка зависимостей

\`\`\`bash
npm install
\`\`\`

### 3. Настройка окружения

Скопируйте `.env.example` в `.env` и заполните переменные:

\`\`\`bash
cp .env.example .env
\`\`\`

#### Настройка Firebase

1. Создайте проект в [Firebase Console](https://console.firebase.google.com/)
2. Включите Authentication (Email/Password, Google)
3. Включите Cloud Messaging
4. Создайте Web App и получите конфигурацию
5. Создайте Service Account и скачайте JSON ключ
6. Заполните Firebase переменные в `.env`

#### Настройка базы данных

Создайте PostgreSQL базу с PostGIS:

\`\`\`sql
CREATE DATABASE local_community;
\c local_community;
CREATE EXTENSION IF NOT EXISTS postgis;
\`\`\`

### 4. Запуск через Docker (рекомендуется)

\`\`\`bash
docker-compose up -d
\`\`\`

Это запустит:
- PostgreSQL с PostGIS (порт 5432)
- Redis (порт 6379)
- Backend API (порт 3001)
- Frontend (порт 3000)

### 5. Запуск локально (без Docker)

#### Миграции базы данных

\`\`\`bash
cd apps/backend
npm run migration:run
\`\`\`

#### Запуск Backend

\`\`\`bash
cd apps/backend
npm run start:dev
\`\`\`

Backend будет доступен на `http://localhost:3001`
API документация: `http://localhost:3001/api/docs`

#### Запуск Frontend

\`\`\`bash
cd apps/frontend
npm run dev
\`\`\`

Frontend будет доступен на `http://localhost:3000`

## 📚 API Документация

После запуска backend, Swagger документация доступна по адресу:
`http://localhost:3001/api/docs`

### Основные эндпоинты

#### Authentication
- `POST /api/v1/auth/register` - Регистрация
- `POST /api/v1/auth/login` - Вход

#### Events
- `GET /api/v1/events/nearby` - События поблизости (с гео-фильтром)
- `GET /api/v1/events/:id` - Детали события
- `POST /api/v1/events` - Создать событие
- `PUT /api/v1/events/:id` - Обновить событие
- `DELETE /api/v1/events/:id` - Удалить событие

#### Comments
- `GET /api/v1/comments?eventId=:id` - Комментарии события
- `POST /api/v1/comments` - Создать комментарий
- `DELETE /api/v1/comments/:id` - Удалить комментарий

#### Notifications
- `GET /api/v1/notifications` - Получить уведомления
- `PUT /api/v1/notifications/:id/read` - Отметить как прочитанное

#### Users
- `GET /api/v1/users/me` - Текущий профиль
- `PUT /api/v1/users/me` - Обновить профиль
- `POST /api/v1/users/fcm-token` - Добавить FCM токен

## 🗂️ Структура проекта

```
neighbours/
├── apps/
│   ├── backend/              # Nest.js Backend
│   │   ├── src/
│   │   │   ├── modules/      # Модули приложения
│   │   │   │   ├── auth/     # Аутентификация
│   │   │   │   ├── users/    # Пользователи
│   │   │   │   ├── events/   # События
│   │   │   │   ├── comments/ # Комментарии
│   │   │   │   ├── notifications/ # Уведомления
│   │   │   │   └── business/ # Бизнес-функции
│   │   │   ├── config/       # Конфигурация
│   │   │   └── database/     # Миграции и seeds
│   │   └── package.json
│   │
│   └── frontend/             # Next.js Frontend
│       ├── src/
│       │   ├── pages/        # Страницы Next.js
│       │   ├── components/   # React компоненты
│       │   ├── store/        # Zustand store
│       │   ├── lib/          # Утилиты (API, Firebase)
│       │   └── styles/       # CSS стили
│       ├── public/           # Статичные файлы + PWA
│       └── package.json
│
├── .github/
│   └── workflows/            # GitHub Actions
├── docker-compose.yml        # Docker конфигурация
├── .env.example              # Пример переменных окружения
└── README.md
\`\`\`

## 🔧 Скрипты

### Root

\`\`\`bash
npm run dev              # Запуск всего проекта (frontend + backend)
npm run build            # Сборка всего проекта
npm run lint             # Линтинг
npm run format           # Форматирование кода
\`\`\`

### Backend

\`\`\`bash
npm run start:dev        # Режим разработки
npm run start:prod       # Продакшн режим
npm run migration:run    # Запуск миграций
npm run migration:revert # Откат миграции
npm run seed             # Заполнение тестовыми данными
\`\`\`

### Frontend

\`\`\`bash
npm run dev              # Режим разработки
npm run build            # Сборка для продакшн
npm run start            # Запуск продакшн сборки
npm run lint             # Линтинг
\`\`\`

## 🚀 Деплой

### Frontend (Vercel)

1. Подключите репозиторий к Vercel
2. Установите environment variables из `.env.example`
3. Выберите `apps/frontend` как root directory
4. Deploy!

### Backend (Railway)

1. Создайте новый проект в Railway
2. Добавьте PostgreSQL и Redis плагины
3. Подключите GitHub репозиторий
4. Установите environment variables
5. Railway автоматически задеплоит при push в main

### Альтернатива: Docker

\`\`\`bash
docker-compose -f docker-compose.prod.yml up -d
\`\`\`

## 🧪 Тестирование в одном районе

1. Зарегистрируйте 2-3 тестовых пользователя
2. Разрешите доступ к геолокации в браузере
3. Создайте несколько событий разных типов
4. Проверьте фильтрацию и карту
5. Протестируйте комментарии и уведомления

## 📱 PWA Features

- Установка как приложение на домашний экран
- Офлайн поддержка основных страниц
- Push-уведомления о новых событиях
- Быстрая загрузка за счет Service Worker

## 🔐 Безопасность

- JWT токены для API аутентификации
- Firebase Auth для управления пользователями
- CORS настроен для продакшн
- Environment variables для секретов
- SQL Injection защита через TypeORM

## 🤝 Разработка

### Добавление нового модуля

1. Backend: `nest g module module-name`
2. Создайте entity, service, controller, dto
3. Добавьте в `app.module.ts`
4. Frontend: создайте соответствующие API методы в `lib/api.ts`

### Миграции базы данных

\`\`\`bash
# Генерация новой миграции
npm run migration:generate -- -n MigrationName

# Применение миграций
npm run migration:run

# Откат последней миграции
npm run migration:revert
\`\`\`

## 📝 TODO для продакшн

- [ ] Добавить unit и e2e тесты
- [ ] Настроить логирование (Winston, Sentry)
- [ ] Добавить rate limiting
- [ ] Оптимизировать запросы к БД (индексы, денормализация)
- [ ] Добавить админ-панель
- [ ] Реализовать загрузку изображений в облако
- [ ] Добавить email уведомления
- [ ] Настроить мониторинг (Prometheus, Grafana)
- [ ] Добавить кэширование на уровне API
- [ ] Реализовать полнотекстовый поиск

## 📄 Лицензия

MIT License - смотрите файл [LICENSE](LICENSE) для деталей.

## 👥 Контакты

При возникновении вопросов или предложений:
- GitHub Issues: [создать issue](https://github.com/yourusername/neighbours/issues)
- Email: your-email@example.com

---

**Сделано с ❤️ by Neighbours**
