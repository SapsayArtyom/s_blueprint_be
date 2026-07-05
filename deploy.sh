#!/bin/bash

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Функция для вывода сообщений
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Проверяем, что Google Cloud CLI установлен
if ! command -v gcloud &> /dev/null; then
    error "Google Cloud CLI не установлен. Установите его с https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Проверяем авторизацию
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" | head -n1 > /dev/null; then
    error "Не авторизованы в Google Cloud. Выполните: gcloud auth login"
    exit 1
fi

# Получаем текущий проект
PROJECT_ID=$(gcloud config get-value project 2>/dev/null)
if [ -z "$PROJECT_ID" ]; then
    error "Проект не установлен. Выполните: gcloud config set project YOUR_PROJECT_ID"
    exit 1
fi

log "Используем проект: $PROJECT_ID"

# Проверяем переменные окружения
if [ -z "$MONGODB_URI" ]; then
    error "Переменная MONGODB_URI не установлена"
    exit 1
fi

if [ -z "$SESSION_SECRET" ]; then
    warn "Переменная SESSION_SECRET не установлена. Генерируем случайную..."
    SESSION_SECRET=$(openssl rand -base64 32)
fi

# Билдим проект
log "Компилируем TypeScript..."
npm run build

if [ $? -ne 0 ]; then
    error "Ошибка компиляции"
    exit 1
fi

log "Деплоим в Cloud Run..."

# Деплой в Cloud Run
gcloud run deploy sport-blueprint-api \
    --source . \
    --platform managed \
    --region us-central1 \
    --allow-unauthenticated \
    --port 8080 \
    --memory 512Mi \
    --cpu 1 \
    --min-instances 0 \
    --max-instances 10 \
    --set-env-vars "NODE_ENV=production" \
    --set-env-vars "MONGODB_URI=$MONGODB_URI" \
    --set-env-vars "SESSION_SECRET=$SESSION_SECRET" \
    --set-env-vars "FRONTEND_ORIGIN=https://sapsayartyom.github.io" \
    --set-env-vars "GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID" \
    --set-env-vars "GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET"

if [ $? -eq 0 ]; then
    log "Деплой успешно завершен!"
    log "Получаем URL сервиса..."
    SERVICE_URL=$(gcloud run services describe sport-blueprint-api --region us-central1 --format 'value(status.url)')
    log "API доступно по адресу: $SERVICE_URL"
    log ""
    log "Не забудьте:"
    log "1. Обновить FRONTEND_ORIGIN в переменных окружения"
    log "2. Добавить $SERVICE_URL в настройки CORS во фронтенде"
    log "3. Обновить API_BASE_URL во фронтенде на $SERVICE_URL"
else
    error "Ошибка деплоя"
    exit 1
fi
