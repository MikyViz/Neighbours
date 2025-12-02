# Архитектура проекта Neighbours

## Общая архитектура

```
┌──────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                              │
├──────────────────────────────────────────────────────────────────┤
│  Next.js PWA (React)                                             │
│  ├─ Pages (SSR/SSG)                                              │
│  ├─ Components (UI)                                              │
│  ├─ Zustand Store (State Management)                            │
│  ├─ Firebase SDK (Auth, FCM)                                     │
│  ├─ Leaflet (Maps)                                               │
│  └─ Service Worker (PWA, Push)                                   │
└──────────────────────────────────────────────────────────────────┘
                              ↓ HTTPS/REST
┌──────────────────────────────────────────────────────────────────┐
│                         API LAYER                                 │
├──────────────────────────────────────────────────────────────────┤
│  Nest.js REST API                                                │
│  ├─ Auth Module (JWT, Firebase)                                 │
│  ├─ Users Module                                                 │
│  ├─ Events Module (PostGIS queries)                             │
│  ├─ Comments Module                                              │
│  ├─ Notifications Module (FCM)                                   │
│  ├─ Business Module                                              │
│  └─ Middleware (Auth Guards, Validation)                        │
└──────────────────────────────────────────────────────────────────┘
                    ↓                    ↓
┌──────────────────────────┐  ┌──────────────────────────┐
│    DATA LAYER            │  │   CACHE LAYER            │
├──────────────────────────┤  ├──────────────────────────┤
│  PostgreSQL + PostGIS    │  │  Redis                   │
│  ├─ Users Table          │  │  ├─ Session Cache        │
│  ├─ Events Table         │  │  ├─ API Cache            │
│  ├─ Comments Table       │  │  └─ Rate Limiting        │
│  └─ Notifications Table  │  └──────────────────────────┘
└──────────────────────────┘
                    ↓
┌──────────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                              │
├──────────────────────────────────────────────────────────────────┤
│  ├─ Firebase Auth (Authentication)                               │
│  ├─ Firebase Cloud Messaging (Push Notifications)               │
│  └─ OpenStreetMap / Mapbox (Map Tiles)                          │
└──────────────────────────────────────────────────────────────────┘
```

## Модули Backend

### 1. Auth Module
- JWT токены для API
- Firebase Auth интеграция
- Guard для защиты роутов

### 2. Users Module
- Управление профилями
- Сохранение FCM токенов
- Геолокация пользователя

### 3. Events Module
- CRUD операции событий
- PostGIS гео-запросы (ST_Distance_Sphere)
- Фильтрация по типу и расстоянию
- Сортировка по удаленности

### 4. Comments Module
- Комментарии к событиям
- Вложенные комментарии (parentId)

### 5. Notifications Module
- Создание уведомлений
- Отправка FCM push
- Маркировка прочитанных

### 6. Business Module
- Специальные эндпоинты для бизнеса
- Управление акциями

## Поток данных

### Аутентификация
```
1. User → Firebase Auth (Email/Google)
2. Firebase → Client (ID Token)
3. Client → Backend (/auth/register or /auth/login + ID Token)
4. Backend → Firebase Admin (Verify Token)
5. Backend → Client (JWT Access Token)
6. Client → LocalStorage (Save JWT)
7. Client → Backend (API calls with JWT in Authorization header)
```

### Получение событий поблизости
```
1. Client → Browser Geolocation API
2. Client → Backend (/events/nearby?lat=X&lng=Y&radius=5000)
3. Backend → PostgreSQL (PostGIS ST_Distance_Sphere query)
4. PostgreSQL → Backend (Events sorted by distance)
5. Backend → Client (Events array with distance field)
6. Client → Render (List or Map view)
```

### Создание события
```
1. Client → Form Submit
2. Client → Backend POST /events (with JWT)
3. Backend → Verify JWT
4. Backend → PostgreSQL (Insert event)
5. Backend → Notifications Service (async)
6. Notifications → Find nearby users
7. Notifications → Firebase FCM (Send push to users)
8. Backend → Client (Created event)
```

### Push-уведомления
```
1. Client → Request Notification Permission
2. Client → Firebase Messaging (Get FCM Token)
3. Client → Backend POST /users/fcm-token
4. Backend → PostgreSQL (Save token to user.fcmTokens)
---
On New Event:
5. Backend → Find users nearby
6. Backend → Firebase Admin (Send multicast message)
7. Firebase → User devices (Push notification)
8. Service Worker → Show notification
```

## База данных

### Таблицы

**users**
- id (uuid, PK)
- email (varchar, unique)
- displayName (varchar)
- firebaseUid (varchar, unique)
- role (enum: user, business, admin)
- latitude/longitude (decimal)
- fcmTokens (text[])
- notificationsEnabled (boolean)

**events**
- id (uuid, PK)
- title, description (varchar, text)
- type (enum: event, discount, group_buy, announcement)
- latitude/longitude (decimal) - indexed for geo queries
- address (varchar)
- eventDate/eventTime (timestamp, varchar)
- creatorId (uuid, FK → users)
- participantsCount, maxParticipants (integer)
- tags (text[])
- isActive (boolean)

**comments**
- id (uuid, PK)
- content (text)
- userId (uuid, FK → users)
- eventId (uuid, FK → events)
- parentId (uuid, nullable) - для вложенных комментариев

**notifications**
- id (uuid, PK)
- type (enum)
- title, body (varchar, text)
- data (jsonb)
- userId (uuid, FK → users)
- read, sent (boolean)

### Индексы
- events(latitude, longitude) - для гео-запросов
- notifications(userId, read) - для быстрой выборки
- comments(eventId) - для загрузки комментариев

## Frontend структура

### Pages (Next.js)
- `/` - главная (лента событий)
- `/auth/login` - вход
- `/auth/register` - регистрация
- `/events/[id]` - детали события
- `/events/create` - создание события
- `/profile` - профиль пользователя
- `/notifications` - уведомления

### Components
- Layout - основной шаблон
- Header - навигация
- EventsFeed - лента событий
- EventsMap - карта событий
- EventFilters - фильтры

### State Management (Zustand)
- authStore - пользователь, профиль, токены
- locationStore - геолокация пользователя

## Безопасность

1. **Authentication**
   - Firebase Auth для управления пользователями
   - JWT токены для API запросов
   - Refresh token rotation

2. **Authorization**
   - Guards на эндпоинтах
   - Проверка владельца при изменении/удалении

3. **Data Validation**
   - class-validator на DTO
   - TypeORM entity validation
   - Client-side validation

4. **SQL Injection Protection**
   - TypeORM parametrized queries
   - No raw SQL queries

5. **XSS Protection**
   - React auto-escaping
   - Content Security Policy headers

## Масштабируемость

### Текущее решение (MVP)
- Monorepo структура
- Docker Compose для локальной разработки
- Vercel (frontend) + Railway (backend)

### Для роста
1. **Кэширование**
   - Redis для горячих данных
   - CDN для статики

2. **Оптимизация БД**
   - Партиционирование events по region
   - Индексы на часто запрашиваемые поля
   - Денормализация для read-heavy операций

3. **Микросервисы**
   - Отдельный сервис для уведомлений
   - Отдельный сервис для обработки изображений

4. **Load Balancing**
   - Несколько инстансов backend
   - Nginx/HAProxy

5. **Мониторинг**
   - Prometheus + Grafana
   - Sentry для ошибок
   - Winston для логов

## Производительность

### Оптимизации
1. **Frontend**
   - Next.js SSG для статических страниц
   - Image optimization
   - Code splitting
   - Service Worker caching

2. **Backend**
   - Redis кэш для API
   - Connection pooling (PostgreSQL)
   - Batch операции для уведомлений

3. **Database**
   - PostGIS spatial indexes
   - Query optimization
   - EXPLAIN ANALYZE для сложных запросов

## Deployment

### Development
```bash
docker-compose up
```

### Production
- Frontend: Vercel (автодеплой из main branch)
- Backend: Railway/Render (автодеплой из main branch)
- DB: Managed PostgreSQL (Railway/Render)
- Redis: Managed Redis (Railway/Render)

### CI/CD
GitHub Actions:
- Lint & Build на каждый PR
- Tests на каждый commit
- Deploy на main branch

## Мониторинг метрик

### Backend
- Response time
- Request rate
- Error rate
- DB query performance
- Cache hit rate

### Frontend
- Page load time
- Time to Interactive
- Largest Contentful Paint
- Cumulative Layout Shift

### Business
- DAU/MAU
- Events created per day
- User engagement (comments, notifications)
- Retention rate
