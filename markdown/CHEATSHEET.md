# ⚡ Шпаргалка по деплою

## 1️⃣ Первый раз (Setup)

```powershell
# Установить Google Cloud CLI
# https://cloud.google.com/sdk/docs/install

# Настроить проект
gcloud auth login
gcloud projects create sport-blueprint-api
gcloud config set project sport-blueprint-api
gcloud services enable cloudbuild.googleapis.com run.googleapis.com
```

## 2️⃣ Каждый деплой

```powershell
# Установить переменные
$env:MONGODB_URI = "mongodb+srv://username:password@cluster.mongodb.net/sport_blueprint?retryWrites=true&w=majority&appName=Cluster0"
$env:SESSION_SECRET = "your_session_secret"
$env:GOOGLE_CLIENT_ID = "507874968638-079nvqevamg20fshm9mbqge7u3gjubn0.apps.googleusercontent.com"
$env:GOOGLE_CLIENT_SECRET = "your_google_client_secret"

# Деплой
cd "d:\Harryk\my_project\sport blueprint\backend"
.\deploy.bat

# Получить URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"
```

## 3️⃣ После деплоя

1. **Google OAuth** → добавить `https://YOUR-URL.run.app/api/auth/google/callback`
2. **Frontend** → изменить `API_BASE_URL` на Cloud Run URL
3. **Тест** → открыть frontend и попробовать войти

---

## 🔥 Быстрые команды

```powershell
# Логи
gcloud run logs tail sport-blueprint-api --region us-central1

# Статус
gcloud run services describe sport-blueprint-api --region us-central1

# URL
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"

# Обновить ENV
gcloud run services update sport-blueprint-api --region us-central1 --set-env-vars "VAR=value"
```

---

## 🆘 Если что-то сломалось

```powershell
# 1. Смотрим логи
gcloud run logs tail sport-blueprint-api --region us-central1

# 2. Проверяем переменные
echo $env:MONGODB_URI

# 3. Полный редеплой
.\deploy.bat
```

---

## 📋 Чек-лист

- [ ] Google Cloud CLI установлен
- [ ] Проект создан и настроен
- [ ] Переменные окружения установлены
- [ ] `.\pre-deploy-check.bat` пройден
- [ ] `.\deploy.bat` выполнен успешно
- [ ] Cloud Run URL получен
- [ ] Google OAuth обновлен
- [ ] Frontend обновлен
- [ ] Тест входа работает

---

**💡 Совет**: Сохраните Cloud Run URL в надежном месте!
