# API Documentation

API документация доступна через Swagger UI после запуска backend:
**http://localhost:3001/api/docs**

## Базовый URL

Development: `http://localhost:3001/api/v1`
Production: `https://your-domain.com/api/v1`

## Аутентификация

Большинство эндпоинтов требуют JWT токен в заголовке:

```
Authorization: Bearer <your-jwt-token>
```

### Получение токена

1. Зарегистрируйтесь или войдите через Firebase
2. Получите Firebase ID Token
3. Обменяйте его на JWT токен через `/auth/login` или `/auth/register`

## Эндпоинты

### Authentication

#### POST /auth/register
Регистрация нового пользователя

**Body:**
```json
{
  "idToken": "firebase-id-token",
  "displayName": "John Doe",
  "role": "user" // или "business"
}
```

**Response:**
```json
{
  "accessToken": "jwt-token",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "displayName": "John Doe",
    "role": "user"
  }
}
```

#### POST /auth/login
Вход в систему

**Body:**
```json
{
  "idToken": "firebase-id-token"
}
```

### Events

#### GET /events/nearby
Получить события поблизости

**Query параметры:**
- `latitude` (required): широта
- `longitude` (required): долгота
- `radius` (optional): радиус в метрах (default: 5000)
- `type` (optional): event | discount | group_buy | announcement
- `limit` (optional): количество (default: 50)
- `offset` (optional): смещение (default: 0)

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "Вечеринка во дворе",
    "description": "Приходите все!",
    "type": "event",
    "latitude": 55.7558,
    "longitude": 37.6173,
    "address": "ул. Примерная, 1",
    "distance": 234,
    "eventDate": "2024-12-15T18:00:00Z",
    "creator": {
      "displayName": "John Doe"
    }
  }
]
```

#### GET /events/:id
Получить событие по ID

#### POST /events
Создать событие (требуется авторизация)

**Body:**
```json
{
  "title": "Название события",
  "description": "Описание",
  "type": "event",
  "latitude": 55.7558,
  "longitude": 37.6173,
  "address": "ул. Примерная, 1",
  "eventDate": "2024-12-15",
  "eventTime": "18:00",
  "maxParticipants": 50,
  "tags": ["спорт", "дети"]
}
```

#### PUT /events/:id
Обновить событие (только создатель)

#### DELETE /events/:id
Удалить событие (только создатель)

#### GET /events/my
Получить свои события (требуется авторизация)

### Comments

#### GET /comments?eventId=:id
Получить комментарии к событию

#### POST /comments
Создать комментарий (требуется авторизация)

**Body:**
```json
{
  "eventId": "uuid",
  "content": "Текст комментария",
  "parentId": "uuid" // optional, для ответов
}
```

#### DELETE /comments/:id
Удалить комментарий (только автор)

### Users

#### GET /users/me
Получить свой профиль (требуется авторизация)

#### PUT /users/me
Обновить профиль (требуется авторизация)

**Body:**
```json
{
  "displayName": "New Name",
  "latitude": 55.7558,
  "longitude": 37.6173,
  "address": "ул. Новая, 1",
  "notificationsEnabled": true
}
```

#### POST /users/fcm-token
Добавить FCM токен для уведомлений

**Body:**
```json
{
  "token": "fcm-token"
}
```

### Notifications

#### GET /notifications
Получить уведомления (требуется авторизация)

**Query параметры:**
- `limit` (optional): количество (default: 50)

#### PUT /notifications/:id/read
Отметить как прочитанное

#### PUT /notifications/read-all
Отметить все как прочитанные

### Business

#### GET /business/promotions
Получить акции бизнес-аккаунта (только для business role)

#### POST /business/promotions
Создать акцию (только для business role)

## Коды ответов

- `200` - Успешно
- `201` - Создано
- `400` - Неверный запрос
- `401` - Не авторизован
- `403` - Доступ запрещен
- `404` - Не найдено
- `500` - Ошибка сервера

## Rate Limiting

MVP не имеет rate limiting, но в продакшн рекомендуется:
- 100 запросов в минуту для аутентифицированных пользователей
- 20 запросов в минуту для неаутентифицированных

## Примеры использования

### JavaScript/TypeScript

```typescript
const API_URL = 'http://localhost:3001/api/v1';

// Получение событий поблизости
async function getNearbyEvents(lat: number, lng: number) {
  const response = await fetch(
    `${API_URL}/events/nearby?latitude=${lat}&longitude=${lng}&radius=5000`
  );
  return response.json();
}

// Создание события с авторизацией
async function createEvent(eventData: any, token: string) {
  const response = await fetch(`${API_URL}/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(eventData)
  });
  return response.json();
}
```

### cURL

```bash
# Получить события
curl "http://localhost:3001/api/v1/events/nearby?latitude=55.7558&longitude=37.6173"

# Создать событие
curl -X POST "http://localhost:3001/api/v1/events" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Event",
    "description": "Test",
    "type": "event",
    "latitude": 55.7558,
    "longitude": 37.6173,
    "address": "Test Address"
  }'
```
