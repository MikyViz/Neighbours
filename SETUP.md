# Инструкция по запуску Neighbours локально

## Требования

- Node.js >= 20 (LTS рекомендуется)
- npm >= 10
- Docker и Docker Compose (опционально, но рекомендуется)
- PostgreSQL >= 15 с PostGIS (если без Docker)
- Redis >= 7 (если без Docker)

## Шаг 1: Подготовка Firebase

1. Перейдите на [Firebase Console](https://console.firebase.google.com/)
2. Создайте новый проект
3. Включите Authentication:
   - Email/Password
   - Google Sign-In
4. Включите Cloud Messaging:
   - Project Settings → Cloud Messaging
   - Сгенерируйте Web Push certificates (VAPID key)
5. Создайте Web App:
   - Project Settings → Your apps → Add app → Web
   - Скопируйте конфигурацию
6. Создайте Service Account:
   - Project Settings → Service accounts
   - Generate new private key (скачается JSON)

## Шаг 2: Клонирование и установка

```bash
# Клонируйте репозиторий
git clone <your-repo-url>
cd neighbours

# Установите зависимости
npm install
```

## Шаг 3: Настройка окружения

Создайте файл `.env` в корне проекта:

```bash
cp .env.example .env
```

Заполните переменные в `.env`:

```env
# Backend
NODE_ENV=development
PORT=3001
API_PREFIX=api/v1

# Database (используйте значения из Docker Compose или свои)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=local_community

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Firebase (из шага 1)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=your-email@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abcdef
NEXT_PUBLIC_FIREBASE_VAPID_KEY=your-vapid-key

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRATION=7d
```

## Шаг 4: Запуск с Docker (Рекомендуется)

```bash
# Запустите все сервисы
docker-compose up -d

# Проверьте статус
docker-compose ps

# Логи
docker-compose logs -f
```

Откройте:
- Frontend: http://localhost:3000
- Backend: http://localhost:3001
- API Docs: http://localhost:3001/api/docs

## Шаг 5: Запуск без Docker

### PostgreSQL с PostGIS

```bash
# Создайте базу данных
psql -U postgres
CREATE DATABASE neighbours;
\c neighbours;
CREATE EXTENSION IF NOT EXISTS postgis;
\q
```

### Redis

```bash
# Запустите Redis (Windows)
# Скачайте Redis с https://github.com/microsoftarchive/redis/releases
redis-server

# Или через WSL
wsl -e redis-server
```

### Backend

```bash
# Перейдите в папку backend
cd apps/backend

# Установите зависимости
npm install

# Запустите миграции
npm run migration:run

# Запустите сервер
npm run start:dev
```

Backend будет доступен на http://localhost:3001

### Frontend

```bash
# В новом терминале перейдите в папку frontend
cd apps/frontend

# Установите зависимости
npm install

# Запустите сервер разработки
npm run dev
```

Frontend будет доступен на http://localhost:3000

## Шаг 6: Проверка работы

1. Откройте http://localhost:3000
2. Разрешите браузеру доступ к геолокации
3. Зарегистрируйтесь через Email или Google
4. Создайте событие
5. Проверьте, что оно отображается на карте и в ленте

## Решение проблем

### Ошибка подключения к PostgreSQL

```bash
# Проверьте, что PostgreSQL запущен
docker-compose ps

# Проверьте логи
docker-compose logs postgres
```

### Ошибка Firebase Auth

- Проверьте правильность конфигурации в `.env`
- Убедитесь, что Email/Password и Google включены в Firebase Console
- Проверьте, что `FIREBASE_PRIVATE_KEY` содержит правильные `\n` символы

### Ошибка геолокации

- Используйте HTTPS или localhost (HTTP)
- Разрешите доступ к геолокации в браузере
- Если геолокация не работает, будут использованы координаты по умолчанию (Москва)

### Port уже используется

```bash
# Найдите процесс на порту 3000
netstat -ano | findstr :3000

# Убейте процесс (Windows)
taskkill /PID <PID> /F
```

## Дополнительные команды

```bash
# Остановить Docker Compose
docker-compose down

# Удалить все данные (база, redis)
docker-compose down -v

# Пересобрать контейнеры
docker-compose up -d --build

# Просмотр логов конкретного сервиса
docker-compose logs -f backend

# Выполнить команду в контейнере
docker-compose exec backend npm run migration:run
```

## Следующие шаги

1. Изучите API документацию: http://localhost:3001/api/docs
2. Протестируйте создание разных типов событий
3. Проверьте фильтры и поиск
4. Настройте push-уведомления в браузере
5. Попробуйте установить PWA (Add to Home Screen)
