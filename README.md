# Safe Deals MVP - Сервис безопасных сделок

Простой и надёжный MVP эскроу-сервиса для безопасных сделок между продавцом и покупателем.

## Основные возможности

- Регистрация и авторизация с разделением ролей
- Создание сделки с автоматическим расчётом комиссии 10%
- Визуальный степпер из 9 статусов сделки
- Интерактивный чат внутри каждой сделки
- Умные кнопки действий (видны только нужной роли)
- Полноценная админ-панель с контролем всех сделок и чатом
## Стек технологий

**Backend:**
- Python + FastAPI
- SQLAlchemy + SQLite
- JWT авторизация

**Frontend:**
- React (Vite)
- Tailwind CSS
- Axios

## Структура проекта
```bash
safe-deals-mvp/
├── backend/
│   ├── app/
│   │   ├── auth.py
│   │   ├── crud.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   └── schemas.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── package-lock.json
│
├── .gitignore
└── README.md
```
## Как запустить проект

### 1. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Linux / macOS

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Первый запуск
1. Перейдите на http://localhost:5173/register
2. Первый зарегистрированный пользователь автоматически становится Админом
3. Создайте тестовую сделку Проверьте работу чата и админ-панели (/admin)

Фронтенд: http://localhost:5173
Swagger: http://127.0.0.1:8000/docs