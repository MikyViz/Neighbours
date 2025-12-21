# Changelog

Все значимые изменения в проекте будут документироваться в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
и этот проект следует [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2025-12-15

### Security
- **КРИТИЧНО**: Обновление Next.js с 14.2.33 до 15.2.4 для устранения уязвимостей:
  - CVE-2025-55184 (High): Denial of Service через вредоносные RSC запросы
  - CVE-2025-55183 (Medium): Возможность раскрытия исходного кода Server Actions
  - CVE-2025-67779 (High): Дополнительная DoS уязвимость в RSC
- Обновление React до 18.3.1 (стабильная версия, совместимая с Next.js 15.x)
- Обновление ESLint до 9.x
- Обновление типов React для корректной работы

## [1.0.0] - 2024-12-01

### Added

#### Backend
- Реализована аутентификация через Firebase Auth
- JWT токены для API
- CRUD операции для событий
- Гео-запросы с использованием PostGIS
- Модуль комментариев
- Модуль уведомлений с FCM интеграцией
- Панель для бизнес-аккаунтов
- Swagger API документация
- TypeORM миграции
- Redis кэширование
- Docker конфигурация

#### Frontend
- Next.js с TypeScript
- Адаптивный дизайн с TailwindCSS
- Firebase Authentication (Email, Google)
- Лента событий с фильтрацией
- Интерактивная карта (Leaflet)
- Создание и редактирование событий
- Система комментариев
- Push-уведомления (FCM)
- PWA поддержка
- Zustand для state management
- Геолокация пользователя

#### Infrastructure
- Docker Compose для локальной разработки
- GitHub Actions CI/CD
- Конфигурация для Vercel (frontend)
- Конфигурация для Railway (backend)

#### Documentation
- Полная документация по запуску (README.md)
- Архитектурная схема (ARCHITECTURE.md)
- Инструкции по настройке (SETUP.md)
- Contributing guidelines
- MIT License

### Technical Details

**Стек технологий:**
- Frontend: Next.js 14, React 18, TypeScript, TailwindCSS, Zustand, Leaflet
- Backend: Nest.js 10, TypeScript, TypeORM, PostgreSQL 15, PostGIS, Redis 7
- Auth: Firebase Auth, JWT
- Notifications: Firebase Cloud Messaging
- DevOps: Docker, GitHub Actions, Vercel, Railway

**Возможности:**
- Регистрация пользователей и бизнес-аккаунтов
- Гео-поиск событий в радиусе
- 4 типа событий: мероприятия, скидки, совместные покупки, объявления
- Комментарии с возможностью ответов
- Push-уведомления о новых событиях
- Карта с маркерами событий
- PWA для установки на устройства

[1.0.0]: https://github.com/yourusername/neighbours/releases/tag/v1.0.0
