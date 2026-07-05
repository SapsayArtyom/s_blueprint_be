# 🏋️ Sport Blueprint API

Backend сервис для приложения Sport Blueprint - платформы для управления программами тренировок.

## 🌐 Архитектура

- **Frontend**: React + GitHub Pages → [sapsayartyom.github.io/s_blueprint](https://sapsayartyom.github.io/s_blueprint/)
- **Backend**: Node.js + Express + TypeScript → Google Cloud Run
- **Database**: MongoDB Atlas (бесплатный M0 кластер)
- **Auth**: Google OAuth 2.0

## 🚀 Быстрый деплой

### Подготовка (один раз)
```powershell
# 1. Установите Google Cloud CLI
# https://cloud.google.com/sdk/docs/install

# 2. Настройте проект
gcloud auth login
gcloud projects create sport-blueprint-api
gcloud config set project sport-blueprint-api
gcloud services enable cloudbuild.googleapis.com run.googleapis.com
```

### Деплой
```powershell
# 1. Установите переменные окружения
$env:MONGODB_URI = "your_mongodb_connection_string"
$env:SESSION_SECRET = "your_secret_key"
$env:GOOGLE_CLIENT_ID = "your_google_client_id"
$env:GOOGLE_CLIENT_SECRET = "your_google_client_secret"

# 2. Проверьте готовность
.\pre-deploy-check.bat

# 3. Деплой
.\deploy.bat

# 4. Получите URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"
```

## 📚 Документация

- **[QUICKSTART.md](./QUICKSTART.md)** - быстрый старт
- **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** - полное руководство по деплою
- **[DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md)** - чек-лист перед деплоем
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - архитектура и масштабирование
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - техническая документация

## 💻 Локальная разработка

```powershell
# Установка зависимостей
npm install

# Создайте .env файл
# MONGODB_URI=mongodb+srv://...
# SESSION_SECRET=your_secret
# GOOGLE_CLIENT_ID=...
# GOOGLE_CLIENT_SECRET=...
# FRONTEND_ORIGIN=http://localhost:5173

# Запуск в режиме разработки
npm run dev

# API доступно на http://localhost:8080
```

## 🛠️ Технологии

- **Runtime**: Node.js 18+
- **Framework**: Express 5
- **Language**: TypeScript
- **Database**: MongoDB + Mongoose
- **Auth**: Passport.js + Google OAuth 2.0
- **Session**: express-session + connect-mongo
- **Validation**: Zod
- **Container**: Docker
- **Hosting**: Google Cloud Run

## 📁 Структура проекта

```
backend/
├── src/
│   ├── server.ts           # Точка входа
│   └── seeds/              # Скрипты наполнения БД
├── config/
│   └── passport.ts         # Настройка Google OAuth
├── controllers/
│   └── programController.ts # Бизнес-логика
├── models/                 # Mongoose модели
├── routes/                 # API роуты
├── middleware/             # Middleware (auth, validate)
├── types/                  # TypeScript типы
├── Dockerfile              # Конфигурация Docker
├── deploy.bat              # Скрипт деплоя (Windows)
└── deploy.sh               # Скрипт деплоя (Linux/Mac)
```

## 🔐 API Endpoints

### Аутентификация
- `GET /api/auth/google` - начало OAuth flow
- `GET /api/auth/google/callback` - callback от Google
- `GET /api/auth/me` - текущий пользователь
- `POST /api/auth/logout` - выход

### Программы тренировок
- `GET /api/programs` - список программ
- `GET /api/programs/:id` - детали программы
- `POST /api/programs` - создать программу
- `PUT /api/programs/:id` - обновить программу
- `DELETE /api/programs/:id` - удалить программу

## 💰 Стоимость

**Текущая конфигурация: ~$0/месяц**
- Cloud Run: бесплатно до 2M запросов
- MongoDB Atlas M0: бесплатно навсегда
- GitHub Pages: бесплатно

## 🔧 Скрипты

```powershell
npm run dev              # Разработка с hot reload
npm run build            # Компиляция TypeScript
npm start                # Запуск production
npm run seed:programs    # Наполнить БД тестовыми данными
npm run deploy           # Деплой на Cloud Run

.\pre-deploy-check.bat   # Проверка перед деплоем (Windows)
.\deploy.bat             # Деплой (Windows)
./deploy.sh              # Деплой (Linux/Mac)
```

## 📊 Мониторинг

### Cloud Run
```powershell
# Просмотр логов
gcloud run logs tail sport-blueprint-api --region us-central1

# Статистика сервиса
gcloud run services describe sport-blueprint-api --region us-central1
```

### Веб-консоли
- [Cloud Run Dashboard](https://console.cloud.google.com/run)
- [MongoDB Atlas](https://cloud.mongodb.com/)
- [Google OAuth Credentials](https://console.cloud.google.com/apis/credentials)

## 🤝 Contributing

1. Создайте feature branch
2. Сделайте изменения
3. Прогоните `npm run build`
4. Закоммитьте изменения
5. Создайте Pull Request

## 📝 License

Private project

## 👤 Author

Artem Sapsai

---

**Статус**: ✅ Готово к деплою на Google Cloud Run

**Следующие шаги**:
1. Запустите `.\pre-deploy-check.bat`
2. Если все ОК, запустите `.\deploy.bat`
3. Обновите URL в фронтенде и Google OAuth
