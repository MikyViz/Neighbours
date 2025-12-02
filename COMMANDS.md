# Полезные команды для разработки

## 🚀 Быстрый старт

```bash
# Клонирование и установка
git clone <repo-url>
cd neighbours
npm install

# Запуск всего проекта
docker-compose up -d

# Или запуск без Docker
npm run dev
```

## 📦 Установка зависимостей

```bash
# Установка всех зависимостей (root + apps)
npm install

# Установка только backend
cd apps/backend && npm install

# Установка только frontend
cd apps/frontend && npm install

# Обновление зависимостей
npm update
```

## 🏃 Запуск проекта

### С Docker (рекомендуется)

```bash
# Запуск всех сервисов
docker-compose up -d

# Запуск с пересборкой
docker-compose up -d --build

# Просмотр логов
docker-compose logs -f

# Просмотр логов конкретного сервиса
docker-compose logs -f backend
docker-compose logs -f frontend

# Остановка
docker-compose down

# Остановка с удалением volumes (данные будут потеряны)
docker-compose down -v

# Перезапуск конкретного сервиса
docker-compose restart backend
```

### Без Docker

```bash
# Terminal 1: Backend
cd apps/backend
npm run start:dev

# Terminal 2: Frontend
cd apps/frontend
npm run dev

# Terminal 3: PostgreSQL (если не через Docker)
# Запустите вручную или через Docker:
docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgis/postgis:15-3.3

# Terminal 4: Redis (если не через Docker)
docker run -d -p 6379:6379 redis:7-alpine
```

## 🗄️ База данных

### Миграции

```bash
cd apps/backend

# Создать новую миграцию
npm run migration:generate -- -n MigrationName

# Применить миграции
npm run migration:run

# Откатить последнюю миграцию
npm run migration:revert

# Показать список миграций
npm run migration:show
```

### Seed данные

```bash
cd apps/backend
npm run seed
```

### Прямой доступ к PostgreSQL

```bash
# Через Docker
docker-compose exec postgres psql -U postgres -d local_community

# Локально
psql -U postgres -d neighbours

# Полезные SQL команды
\dt              # Список таблиц
\d users         # Описание таблицы users
\q               # Выход
```

### Прямой доступ к Redis

```bash
# Через Docker
docker-compose exec redis redis-cli

# Локально
redis-cli

# Полезные команды Redis
KEYS *           # Все ключи
GET key          # Получить значение
DEL key          # Удалить ключ
FLUSHALL         # Очистить всё
```

## 🔨 Сборка проекта

```bash
# Сборка всего проекта
npm run build

# Сборка только backend
cd apps/backend && npm run build

# Сборка только frontend
cd apps/frontend && npm run build

# Запуск production сборки
# Backend
cd apps/backend && npm run start:prod

# Frontend
cd apps/frontend && npm start
```

## 🧹 Линтинг и форматирование

```bash
# Линтинг всего проекта
npm run lint

# Линтинг backend
cd apps/backend && npm run lint

# Линтинг frontend
cd apps/frontend && npm run lint

# Автоматическое исправление
cd apps/backend && npm run lint -- --fix
cd apps/frontend && npm run lint -- --fix

# Форматирование кода (Prettier)
npm run format
```

## 🧪 Тестирование

```bash
# Backend тесты
cd apps/backend
npm run test              # Запуск тестов
npm run test:watch        # Режим watch
npm run test:cov          # С покрытием

# Frontend тесты
cd apps/frontend
npm run test
```

## 🐛 Отладка

### Backend

```bash
# Запуск в debug режиме
cd apps/backend
npm run start:debug

# В VS Code добавьте конфигурацию:
# .vscode/launch.json
```

### Frontend

```bash
# Next.js имеет встроенную отладку
cd apps/frontend
npm run dev

# Откройте Chrome DevTools
```

### Docker логи

```bash
# Все логи
docker-compose logs

# Логи в реальном времени
docker-compose logs -f

# Последние 100 строк
docker-compose logs --tail=100

# Логи конкретного контейнера
docker-compose logs backend
```

## 📊 Мониторинг

### Проверка состояния сервисов

```bash
# Docker
docker-compose ps

# Использование ресурсов
docker stats
```

### Проверка портов

```bash
# Windows
netstat -ano | findstr :3000
netstat -ano | findstr :3001

# Linux/Mac
lsof -i :3000
lsof -i :3001
```

## 🔄 Git команды

```bash
# Создание новой ветки
git checkout -b feature/new-feature

# Коммит
git add .
git commit -m "feat: add new feature"

# Push
git push origin feature/new-feature

# Pull последних изменений
git pull origin main

# Посмотреть статус
git status

# Посмотреть историю
git log --oneline
```

## 🚢 Деплой

### Vercel (Frontend)

```bash
# Установка Vercel CLI
npm install -g vercel

# Деплой
cd apps/frontend
vercel

# Production деплой
vercel --prod
```

### Railway (Backend)

```bash
# Установка Railway CLI
npm install -g railway

# Инициализация
railway init

# Деплой
railway up
```

### Docker Hub

```bash
# Логин
docker login

# Сборка и пуш backend
docker build -t username/neighbours-backend:latest -f apps/backend/Dockerfile .
docker push username/neighbours-backend:latest

# Сборка и пуш frontend
docker build -t username/neighbours-frontend:latest -f apps/frontend/Dockerfile .
docker push username/neighbours-frontend:latest
```

## 🧰 Полезные команды

### Очистка

```bash
# Удалить node_modules
rm -rf node_modules apps/*/node_modules

# Удалить build артефакты
rm -rf apps/backend/dist apps/frontend/.next

# Очистка Docker
docker system prune -a
docker volume prune
```

### Обновление пакетов

```bash
# Проверка устаревших пакетов
npm outdated

# Обновление
npm update

# Обновление конкретного пакета
npm install package-name@latest
```

### Генерация в Nest.js

```bash
cd apps/backend

# Создать модуль
nest g module module-name

# Создать контроллер
nest g controller controller-name

# Создать сервис
nest g service service-name

# Создать полный CRUD ресурс
nest g resource resource-name
```

## 🔐 Переменные окружения

```bash
# Копирование .env файла
cp .env.example .env

# Редактирование (Windows)
notepad .env

# Редактирование (Linux/Mac)
nano .env
# или
vim .env
```

## 📝 Swagger

```bash
# Swagger UI доступен после запуска backend:
# http://localhost:3001/api/docs

# Swagger JSON
# http://localhost:3001/api/docs-json
```

## 🔍 Поиск и замена

```bash
# Найти в коде
grep -r "search-term" apps/

# Найти и заменить (Linux/Mac)
find apps/ -type f -name "*.ts" -exec sed -i 's/old/new/g' {} +

# Найти файлы по имени
find apps/ -name "*.entity.ts"
```

## 💡 Подсказки

### Быстрое создание компонента (Frontend)

```bash
cd apps/frontend/src/components
touch ComponentName.tsx
```

### Быстрое создание миграции

```bash
cd apps/backend
npm run migration:generate -- -n AddColumnToTable
# Отредактируйте созданную миграцию
npm run migration:run
```

### Быстрый перезапуск при ошибках

```bash
# Полная перезагрузка
docker-compose down -v
docker-compose up -d --build
cd apps/backend && npm run migration:run
```

### Проверка всего перед коммитом

```bash
# Линтинг
npm run lint

# Сборка
npm run build

# Форматирование
npm run format

# Коммит
git add .
git commit -m "type: description"
```

## 📚 Дополнительные ресурсы

- [Nest.js Documentation](https://docs.nestjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [TypeORM Documentation](https://typeorm.io/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Docker Documentation](https://docs.docker.com/)
