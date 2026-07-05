# Google Cloud Run Deployment Guide

## Требования

1. **Google Cloud CLI** - https://cloud.google.com/sdk/docs/install
2. **Docker** (опционально, Cloud Build сделает это за вас)
3. **Аккаунт MongoDB Atlas**

## Настройка

### 1. Настройка Google Cloud

```bash
# Авторизация
gcloud auth login

# Создание проекта (опционально)
gcloud projects create sport-blueprint-api --name="Sport Blueprint API"

# Установка проекта
gcloud config set project sport-blueprint-api

# Включение необходимых API
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
```

### 2. Настройка MongoDB Atlas

1. Перейдите на https://cloud.mongodb.com
2. Создайте бесплатный кластер
3. В разделе "Network Access" добавьте IP: `0.0.0.0/0` (все IP)
4. Создайте пользователя БД в разделе "Database Access"
5. Получите connection string

### 3. Настройка переменных окружения

```bash
# Установите переменные в вашем терминале
export MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/sport-blueprint"
export SESSION_SECRET="your-super-secret-key"

# Проверьте, что переменные установлены
echo $MONGODB_URI
echo $SESSION_SECRET
```

### 4. Деплой

```bash
# Сделайте скрипт исполняемым (Linux/Mac)
chmod +x deploy.sh

# Запустите деплой
./deploy.sh
```

### 5. Обновление фронтенда

После деплоя обновите URL API в вашем фронтенде:

```javascript
const API_BASE = process.env.NODE_ENV === 'production' 
  ? 'https://sport-blueprint-api-xxxxx-uc.a.run.app'  // URL из Cloud Run
  : 'http://localhost:5000';
```

## Полезные команды

```bash
# Просмотр логов
gcloud run logs tail sport-blueprint-api --region us-central1

# Обновление переменных окружения
gcloud run services update sport-blueprint-api \
  --region us-central1 \
  --set-env-vars "NEW_VAR=value"

# Получение URL сервиса
gcloud run services describe sport-blueprint-api \
  --region us-central1 \
  --format 'value(status.url)'

# Удаление сервиса
gcloud run services delete sport-blueprint-api --region us-central1
```

## Мониторинг стоимости

- Бесплатный лимит: 2 миллиона запросов/месяц
- CPU: $0.000024/vCPU-секунда
- Memory: $0.0000025/GB-секунда
- Запросы: $0.40/миллион запросов (после лимита)

Для небольшого проекта ожидаемая стоимость: $0-5/месяц

## Автоматический деплой

Для автоматического деплоя из GitHub, создайте файл `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Cloud Run

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - uses: google-github-actions/setup-gcloud@v0
      with:
        service_account_key: ${{ secrets.GCP_SA_KEY }}
        project_id: sport-blueprint-api
    
    - name: Deploy
      run: |
        gcloud run deploy sport-blueprint-api \
          --source . \
          --region us-central1 \
          --allow-unauthenticated
```
