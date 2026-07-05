# 🚀 Пошаговая инструкция по деплою

## Архитектура проекта
- **Backend**: Google Cloud Run (автомасштабируемый контейнер)
- **Database**: MongoDB Atlas (бесплатный кластер M0)
- **Frontend**: GitHub Pages (https://sapsayartyom.github.io/s_blueprint/)

---

## 📋 Предварительные требования

### 1. Установка Google Cloud CLI
```powershell
# Скачайте и установите с официального сайта
# https://cloud.google.com/sdk/docs/install

# Проверьте установку
gcloud --version
```

### 2. MongoDB Atlas настройка
✅ У вас уже настроено:
- Connection string: `mongodb+srv://artem_sapsai:...@cluster0.qq9fvjw.mongodb.net/sport_blueprint`
- Убедитесь, что в Network Access добавлен IP: `0.0.0.0/0` (для Cloud Run)

### 3. Google OAuth настройка
После деплоя на Cloud Run нужно будет обновить:
1. Перейдите в [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Найдите ваш OAuth 2.0 Client ID: `507874968638-079nvqevamg20fshm9mbqge7u3gjubn0`
3. Добавьте в **Authorized redirect URIs**:
   - `https://YOUR-SERVICE-URL.run.app/api/auth/google/callback`
   - `https://sapsayartyom.github.io/s_blueprint/`
4. Добавьте в **Authorized JavaScript origins**:
   - `https://YOUR-SERVICE-URL.run.app`
   - `https://sapsayartyom.github.io`

---

## 🔧 Шаг 1: Настройка Google Cloud

### Авторизация и создание проекта
```powershell
# Авторизуйтесь
gcloud auth login

# Создайте проект (если еще не создан)
gcloud projects create sport-blueprint-api --name="Sport Blueprint API"

# Установите его как активный
gcloud config set project sport-blueprint-api

# Включите необходимые API
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

---

## 🚀 Шаг 2: Деплой на Cloud Run

### Установите переменные окружения в PowerShell
```powershell
# Скопируйте значения из вашего .env файла
$env:MONGODB_URI = "mongodb+srv://username:password@cluster.mongodb.net/sport_blueprint?retryWrites=true&w=majority&appName=Cluster0"
$env:SESSION_SECRET = "your_session_secret"
$env:GOOGLE_CLIENT_ID = "507874968638-079nvqevamg20fshm9mbqge7u3gjubn0.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET = "your_google_client_secret"

# Проверьте, что переменные установлены
echo $env:MONGODB_URI
echo $env:SESSION_SECRET
```

### Запустите деплой
```powershell
# Убедитесь, что вы в папке backend
cd "d:\Harryk\my_project\sport blueprint\backend"

# Запустите скрипт деплоя (для Windows)
.\deploy.bat
```

### Альтернативно - ручной деплой
```powershell
# Скомпилируйте TypeScript
npm run build

# Деплой в Cloud Run
gcloud run deploy sport-blueprint-api `
    --source . `
    --platform managed `
    --region us-central1 `
    --allow-unauthenticated `
    --port 8080 `
    --memory 512Mi `
    --cpu 1 `
    --min-instances 0 `
    --max-instances 10 `
    --set-env-vars "NODE_ENV=production,MONGODB_URI=$env:MONGODB_URI,SESSION_SECRET=$env:SESSION_SECRET,GOOGLE_CLIENT_ID=$env:GOOGLE_CLIENT_ID,GOOGLE_CLIENT_SECRET=$env:GOOGLE_CLIENT_SECRET,FRONTEND_ORIGIN=https://sapsayartyom.github.io"
```

---

## 🔍 Шаг 3: Получите URL сервиса

После успешного деплоя:
```powershell
# Получите URL вашего API
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# Пример URL: https://sport-blueprint-api-xxxxx-uc.a.run.app
```

**Сохраните этот URL** - он понадобится для настройки фронтенда и Google OAuth!

---

## 🌐 Шаг 4: Обновите Google OAuth

1. Откройте [Google Cloud Console - Credentials](https://console.cloud.google.com/apis/credentials)
2. Найдите OAuth 2.0 Client ID
3. Добавьте redirect URI:
   ```
   https://sport-blueprint-api-xxxxx-uc.a.run.app/api/auth/google/callback
   ```
4. Добавьте authorized origin:
   ```
   https://sport-blueprint-api-xxxxx-uc.a.run.app
   ```

---

## 💻 Шаг 5: Обновите Frontend

В вашем репозитории фронтенда обновите API URL:

### В файле конфигурации API (например, `src/config/api.ts`):
```typescript
export const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? 'https://sport-blueprint-api-xxxxx-uc.a.run.app'  // Ваш Cloud Run URL
  : 'http://localhost:5000';
```

### Или если используете переменные окружения:
```bash
# .env.production
VITE_API_URL=https://sport-blueprint-api-xxxxx-uc.a.run.app
```

---

## 🧪 Шаг 6: Тестирование

### Проверьте работу API
```powershell
# Базовый health check
curl https://YOUR-SERVICE-URL.run.app/api/auth/google

# Просмотр логов
gcloud run logs tail sport-blueprint-api --region us-central1

# Следить за логами в реальном времени
gcloud run logs tail sport-blueprint-api --region us-central1 --format=json
```

### Проверьте интеграцию с фронтендом
1. Откройте https://sapsayartyom.github.io/s_blueprint/
2. Попробуйте войти через Google
3. Проверьте работу основных функций

---

## 🔄 Обновление после изменений

Каждый раз когда вы меняете код:
```powershell
# Просто запустите деплой снова
.\deploy.bat

# Или вручную
npm run build
gcloud run deploy sport-blueprint-api --source . --region us-central1
```

Cloud Run автоматически:
- Соберет новый Docker образ
- Развернет новую версию
- Переключит трафик на неё
- Остановит старую версию

---

## 💰 Стоимость

**Бесплатные лимиты Cloud Run (в месяц):**
- 2 млн запросов
- 360,000 GB-секунд памяти
- 180,000 vCPU-секунд

**MongoDB Atlas M0:**
- Бесплатно навсегда
- 512 MB хранилища

**Ожидаемая стоимость для небольшого проекта: $0/мес**

---

## 🛠️ Полезные команды

```powershell
# Просмотр всех сервисов
gcloud run services list --region us-central1

# Информация о сервисе
gcloud run services describe sport-blueprint-api --region us-central1

# Обновление переменной окружения
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --set-env-vars "NEW_VAR=value"

# Удаление переменной окружения
gcloud run services update sport-blueprint-api `
  --region us-central1 `
  --remove-env-vars "VAR_NAME"

# Откат к предыдущей версии
gcloud run services update-traffic sport-blueprint-api `
  --region us-central1 `
  --to-revisions PREVIOUS_REVISION=100

# Удаление сервиса
gcloud run services delete sport-blueprint-api --region us-central1
```

---

## 🐛 Troubleshooting

### Проблема: "Permission denied"
```powershell
# Проверьте права доступа
gcloud projects get-iam-policy sport-blueprint-api

# Добавьте себе роль Owner
gcloud projects add-iam-policy-binding sport-blueprint-api `
  --member="user:YOUR-EMAIL@gmail.com" `
  --role="roles/owner"
```

### Проблема: "MongoDB connection failed"
- Проверьте, что в MongoDB Atlas Network Access есть `0.0.0.0/0`
- Проверьте правильность connection string
- Убедитесь, что пользователь БД имеет права доступа

### Проблема: "OAuth redirect_uri_mismatch"
- Убедитесь, что в Google Console добавлен правильный URL
- URL должен быть точно таким: `https://YOUR-URL.run.app/api/auth/google/callback`

### Проблема: "CORS error"
- Проверьте, что FRONTEND_ORIGIN установлен правильно
- Проверьте настройки CORS в `src/server.ts`

---

## 📚 Дополнительная информация

- [Cloud Run Documentation](https://cloud.google.com/run/docs)
- [MongoDB Atlas Guide](https://docs.atlas.mongodb.com/)
- [Google OAuth Setup](https://developers.google.com/identity/protocols/oauth2)
