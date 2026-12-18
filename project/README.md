# Game Store

## 1. Запуск

```bash
docker compose up -d --build
docker compose ps
```

`docker compose down`

## 2. Создание администратора

```bash
docker compose exec db psql -U steam -d steam -c "UPDATE users SET role='Администратор' WHERE email='admin@example.com';"
```

## 3. Структура

- frontend/src — страницы React: App (навигация), Catalog, RandomGames, GamePage, Auth, Cart, AccountLayouts (профили, покупки, библиотека), Admin, Shared, api.
- backend/src/main/java/ru/steam — Java: game (каталог), user (аккаунты и профиль), cart, store (заказы, отзывы, желаемое, библиотека), admin (игры, пользователи, жанры), media (изображения), config (безопасность и ошибки).
- database — исходные таблицы, миграция каркаса, демонстрационные данные.
- backend/src/main/resources/evolution.sql — безопасное расширение БД при старте.
- tests/smoke_api.py — сценарий проверки API.
- compose.yaml — запуск всех трёх частей.

## 4. REST API

| Метод | URL | Действие |
|---|---|---|
| GET | /api/health, /api/csrf | Проверка HTTP и CSRF |
| GET | /api/games, /api/games/{id}, /api/genres | Каталог, игра, жанры |
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | Регистрация и сессия |
| GET | /api/auth/me | Текущая учётная запись |
| GET, PUT | /api/profile | Личный профиль |
| GET | /api/profiles/{id} | Публичный профиль |
| GET | /api/cart, /api/wishlist, /api/library | Данные своего аккаунта |
| POST, DELETE | /api/cart/{id}, /api/wishlist/{id} | Добавить / удалить |
| PUT, DELETE | /api/reviews/{id} | Сохранить / удалить свой отзыв на игру |
| GET, POST | /api/orders | История / оформить заказ ({success: true/false}) |
| GET | /api/orders/{id} | Свой заказ |
| POST, GET | /api/media, /api/media/{id} | Загрузить / получить изображение |
| GET, POST | /api/moderator/games | Список всех игр / создать |
| PUT | /api/moderator/games/{id}, /api/moderator/games/{id}/publication | Изменить / публикация |
| GET, PUT | /api/admin/users, /api/admin/users/{id} | Пользователи / изменить роль и блокировку |
| GET, POST, PUT, DELETE | /api/admin/genres, /api/admin/genres/{id} | Жанры |

Для POST/PUT/DELETE нужен CSRF-заголовок из /api/csrf и cookie сессии (кроме публичной регистрации и входа не требуется авторизация, но CSRF требуется). Frontend делает это автоматически. Защита действует и при прямых запросах к API.

## 5. Проверка

```bash
python tests/smoke_api.py
```

Для отдельного локального Spring Boot:
```bash
python tests/smoke_api.py http://localhost:8080
```

Для проверок ролей и модерации задать ADMIN_EMAIL и ADMIN_PASSWORD ранее созданного администратора в переменных среды.

```powershell
$env:ADMIN_EMAIL="admin@example.com"
$env:ADMIN_PASSWORD="ваш пароль"
python tests/smoke_api.py
```

## 5. Логи, команды, PgAdmin

Очистка портов
```
net stop winnat

net start winnat
```

Таблица через Docker
```
docker exec -it project-db-1 psql -U steam -d steam -c "SELECT * FROM <TABLE_NAME>>;"
```

Настройка PgAdmin сервера
```
Server Name:    steam-local
Host name/address:  127.0.0.1
Port:	5432
Database:	steam
User:	steam
Password:	steam_dev
```

Вывод логов
```
ALTER SYSTEM SET log_statement = 'all';

SELECT pg_reload_conf();
```

```
docker logs -f project-db-1
```