# 🚀 Быстрый старт с Google Cloud Run

## Шаг 1: Подготовка

### Установка Google Cloud CLI
1. Скачайте с https://cloud.google.com/sdk/docs/install
2. Установите и перезапустите терминал
3. Выполните: `gcloud --version`

### Настройка MongoDB Atlas
1. Создайте аккаунт на https://cloud.mongodb.com
2. Создайте бесплатный кластер
3. В Network Access добавьте IP `0.0.0.0/0`
4. В Database Access создайте пользователя
5. Скопируйте connection string

## Шаг 2: Настройка Google Cloud

```bash
# Авторизация
gcloud auth login

# Создание проекта (замените на свое имя)
gcloud projects create your-sport-blueprint --name="Sport Blueprint"

# Установка проекта
gcloud config set project your-sport-blueprint

# Включение API
gcloud services enable cloudbuild.googleapis.com
gcloud services enable run.googleapis.com
```

## Шаг 3: Настройка переменных

### Windows (PowerShell):
```powershell
$env:MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/sport-blueprint"
$env:SESSION_SECRET="your-super-secret-key"
```

### Linux/Mac:
```bash
export MONGODB_URI="mongodb+srv://username:password@cluster.mongodb.net/sport-blueprint"
export SESSION_SECRET="your-super-secret-key"
```

## Шаг 4: Деплой

### Windows:
```cmd
deploy.bat
```

### Linux/Mac:
```bash
chmod +x deploy.sh
./deploy.sh
```

## Шаг 5: Обновление фронтенда

После деплоя вы получите URL вида:
`https://sport-blueprint-api-xxxxx-uc.a.run.app`

Обновите во фронтенде:
```javascript
const API_BASE = 'https://sport-blueprint-api-xxxxx-uc.a.run.app';
```

## Полезные команды

```bash
# Просмотр логов
gcloud run logs tail sport-blueprint-api --region us-central1

# Получение URL
gcloud run services describe sport-blueprint-api --region us-central1 --format 'value(status.url)'

# Обновление переменных
gcloud run services update sport-blueprint-api --region us-central1 --set-env-vars "NEW_VAR=value"
```

## Ожидаемая стоимость

- **Бесплатно** при небольшом трафике (до 2М запросов/месяц)
- **$1-5/месяц** при росте использования
- **MongoDB Atlas** - бесплатно (512MB)
