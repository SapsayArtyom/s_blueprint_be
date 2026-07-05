# 📝 Полезные команды для Sport Blueprint

## Быстрый доступ к командам

### 🚀 Деплой

```powershell
# Установить переменные окружения
$env:MONGODB_URI = "mongodb+srv://username:password@cluster.mongodb.net/sport_blueprint?retryWrites=true&w=majority&appName=Cluster0"
$env:SESSION_SECRET = "your_session_secret"
$env:GOOGLE_CLIENT_ID = "507874968638-079nvqevamg20fshm9mbqge7u3gjubn0.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET = "your_google_client_secret"

# Проверка перед деплоем
.\pre-deploy-check.bat

# Деплой на Cloud Run
.\deploy.bat
```

---

## 🔧 Google Cloud Commands

### Авторизация и проекты
```powershell
# Авторизация
gcloud auth login

# Список проектов
gcloud projects list

# Установить проект
gcloud config set project sport-blueprint-api

# Текущий проект
gcloud config get-value project
```

### Cloud Run управление
```powershell
# Список сервисов
gcloud run services list --region us-central1

# Информация о сервисе
gcloud run services describe sport-blueprint-api --region us-central1

# Получить URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# Удалить сервис
gcloud run services delete sport-blueprint-api --region us-central1
```

### Логи
```powershell
# Просмотр логов (последние)
gcloud run logs read sport-blueprint-api --region us-central1 --limit 50

# Real-time логи
gcloud run logs tail sport-blueprint-api --region us-central1

# Фильтр по ошибкам
gcloud run logs read sport-blueprint-api --region us-central1 --limit 100 | Select-String "error"

# Фильтр по временному диапазону
gcloud run logs read sport-blueprint-api --region us-central1 --after "2025-11-01T10:00:00Z"
```

### Переменные окружения
```powershell
# Обновить переменную
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --set-env-vars "NEW_VAR=value"

# Обновить несколько переменных
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --set-env-vars "VAR1=value1,VAR2=value2"

# Удалить переменную
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --remove-env-vars "VAR_NAME"

# Посмотреть текущие переменные
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(spec.template.spec.containers[0].env)"
```

### Масштабирование
```powershell
# Изменить лимиты инстансов
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --min-instances 1 `
  --max-instances 20

# Изменить ресурсы
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --memory 1Gi `
  --cpu 2
```

### Ревизии и откат
```powershell
# Список ревизий
gcloud run revisions list --service sport-blueprint-api --region us-central1

# Откат к предыдущей ревизии
gcloud run services update-traffic sport-blueprint-api `
  --region us-central1 `
  --to-revisions REVISION_NAME=100

# Разделить трафик между ревизиями (канареечный деплой)
gcloud run services update-traffic sport-blueprint-api `
  --region us-central1 `
  --to-revisions NEW_REVISION=50,OLD_REVISION=50
```

---

## 🗄️ MongoDB Atlas

### Подключение через mongosh
```powershell
# Установка mongosh (если нужно)
winget install MongoDB.Shell

# Подключение
mongosh "mongodb+srv://username:password@cluster.mongodb.net/sport_blueprint"
```

### Полезные MongoDB команды
```javascript
// Показать коллекции
show collections

// Количество документов
db.users.countDocuments()
db.programs.countDocuments()
db.workoutlogs.countDocuments()

// Последние пользователи
db.users.find().sort({ createdAt: -1 }).limit(5)

// Поиск пользователя
db.users.findOne({ email: "email@example.com" })

// Удалить все сессии (logout всех пользователей)
db.sessions.deleteMany({})

// Backup коллекции (в MongoDB Compass)
mongoexport --uri="mongodb+srv://..." --collection=programs --out=programs_backup.json
```

---

## 💻 Локальная разработка

### Запуск
```powershell
# Dev режим с hot reload
npm run dev

# Production режим локально
npm run build
npm start
```

### Тестирование
```powershell
# Проверка API
curl http://localhost:8080/api/auth/me

# Или через PowerShell
Invoke-WebRequest -Uri "http://localhost:8080/api/auth/me" -Method GET
```

### Наполнение БД
```powershell
# Загрузить тестовые программы
npm run seed:programs
```

---

## 🔍 Мониторинг и диагностика

### Cloud Run метрики
```powershell
# CPU utilization
gcloud monitoring time-series list `
  --filter='metric.type="run.googleapis.com/container/cpu/utilizations"' `
  --format="table(metric.labels.service_name, points[0].value)"

# Memory utilization  
gcloud monitoring time-series list `
  --filter='metric.type="run.googleapis.com/container/memory/utilizations"' `
  --format="table(metric.labels.service_name, points[0].value)"

# Request count
gcloud monitoring time-series list `
  --filter='metric.type="run.googleapis.com/request_count"' `
  --format="table(metric.labels.service_name, points[0].value)"
```

### Health check
```powershell
# Получить URL
$API_URL = gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# Проверить доступность
curl $API_URL/api/auth/google

# Или
Invoke-WebRequest -Uri "$API_URL/api/auth/google" -Method GET
```

---

## 🔐 OAuth настройка

### Google Console URLs
- **Credentials**: https://console.cloud.google.com/apis/credentials
- **OAuth consent screen**: https://console.cloud.google.com/apis/credentials/consent

### Redirect URIs для добавления
```
# Development
http://localhost:5000/api/auth/google/callback
http://localhost:8080/api/auth/google/callback

# Production (заменить YOUR-URL на реальный)
https://YOUR-URL.run.app/api/auth/google/callback
```

### Authorized JavaScript origins
```
# Development
http://localhost:5173
http://localhost:3000

# Production
https://YOUR-URL.run.app
https://sapsayartyom.github.io
```

---

## 📊 Полезные dashboard'ы

### Cloud Console URLs
```powershell
# Открыть Cloud Run dashboard
start "https://console.cloud.google.com/run/detail/us-central1/sport-blueprint-api"

# Открыть логи
start "https://console.cloud.google.com/logs/query?project=sport-blueprint-api"

# Открыть мониторинг
start "https://console.cloud.google.com/monitoring?project=sport-blueprint-api"

# Открыть биллинг
start "https://console.cloud.google.com/billing"
```

### MongoDB Atlas URLs
```powershell
# Dashboard
start "https://cloud.mongodb.com/"

# Metrics
start "https://cloud.mongodb.com/v2#/metrics/replicaSet/"
```

---

## 🛠️ Troubleshooting

### Проблема: Cannot connect to MongoDB
```powershell
# Проверить connection string
echo $env:MONGODB_URI

# Проверить из локального окружения
mongosh "$env:MONGODB_URI"

# Проверить Network Access в Atlas
start "https://cloud.mongodb.com/v2#/security/network/accessList"
```

### Проблема: OAuth redirect_uri_mismatch
```powershell
# Получить текущий Cloud Run URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# Добавить в Google Console
# URL должен быть: https://YOUR-URL.run.app/api/auth/google/callback
```

### Проблема: 503 Service Unavailable
```powershell
# Проверить логи
gcloud run logs tail sport-blueprint-api --region us-central1

# Проверить статус сервиса
gcloud run services describe sport-blueprint-api --region us-central1
```

### Проблема: Container failed to start
```powershell
# Просмотреть ошибки запуска
gcloud run logs read sport-blueprint-api --region us-central1 --limit 100 | Select-String "error"

# Проверить переменные окружения
gcloud run services describe sport-blueprint-api --region us-central1 --format yaml
```

---

## 🔄 Полный редеплой с нуля

```powershell
# 1. Удалить старый сервис (опционально)
gcloud run services delete sport-blueprint-api --region us-central1

# 2. Убедиться что переменные установлены
echo $env:MONGODB_URI
echo $env:SESSION_SECRET
echo $env:GOOGLE_CLIENT_ID
echo $env:GOOGLE_CLIENT_SECRET

# 3. Пересобрать и задеплоить
npm run build
.\deploy.bat

# 4. Получить новый URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# 5. Обновить OAuth redirect URIs
# 6. Обновить frontend API_BASE_URL
```

---

## 📚 Документация по файлам

- **README.md** - общая информация
- **QUICKSTART.md** - быстрый старт
- **DEPLOYMENT_GUIDE.md** - полное руководство по деплою  
- **DEPLOYMENT_CHECKLIST.md** - чек-лист
- **ARCHITECTURE.md** - архитектура системы
- **COMMANDS.md** - этот файл с командами
