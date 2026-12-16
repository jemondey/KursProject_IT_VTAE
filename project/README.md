### 1. DB

```bash
docker compose up -d db
```
port 5432

### 2. Backend

```bash
cd backend
mvn spring-boot:run
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

## REST API

| Метод | URL | Назначение |
|---|---|---|
| GET | /api/health | Проверка HTTP-сервера |
| GET | /api/csrf | Получение CSRF-токена для POST/DELETE |
| GET | /api/games | Каталог; search, genre, min, max, discount, sort |
| GET | /api/games/{id} | Страница опубликованной игры |
| GET | /api/genres | Список жанров |
| POST | /api/auth/register | JSON: nickname, email, password |
| POST | /api/auth/login | Форма: email, password (application/x-www-form-urlencoded) |
| POST | /api/auth/logout | Завершение сессии |
| GET | /api/auth/me | Текущая учётная запись |
| GET | /api/cart | Своя корзина, items и total |
| POST | /api/cart/{id} | Добавить игру |
| DELETE | /api/cart/{id} | Удалить игру |