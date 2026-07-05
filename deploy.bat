@echo off
setlocal EnableDelayedExpansion

echo [INFO] Проверяем наличие Google Cloud CLI...
where gcloud >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Google Cloud CLI не установлен. Установите его с https://cloud.google.com/sdk/docs/install
    pause
    exit /b 1
)

echo [INFO] Проверяем авторизацию...
for /f %%i in ('gcloud auth list --filter=status:ACTIVE --format="value(account)" 2^>nul') do set ACCOUNT=%%i
if "!ACCOUNT!"=="" (
    echo [ERROR] Не авторизованы в Google Cloud. Выполните: gcloud auth login
    pause
    exit /b 1
)

echo [INFO] Получаем текущий проект...
for /f %%i in ('gcloud config get-value project 2^>nul') do set PROJECT_ID=%%i
if "!PROJECT_ID!"=="" (
    echo [ERROR] Проект не установлен. Выполните: gcloud config set project YOUR_PROJECT_ID
    pause
    exit /b 1
)

echo [INFO] Используем проект: !PROJECT_ID!

if "!MONGODB_URI!"=="" (
    echo [ERROR] Переменная MONGODB_URI не установлена
    echo Установите её командой: set MONGODB_URI=your_connection_string
    pause
    exit /b 1
)

if "!SESSION_SECRET!"=="" (
    echo [WARN] Переменная SESSION_SECRET не установлена. Используем значение по умолчанию...
    set SESSION_SECRET=super-secret-key-change-in-production
)

if "!GOOGLE_CLIENT_ID!"=="" (
    echo [ERROR] Переменная GOOGLE_CLIENT_ID не установлена
    echo Установите её командой: set GOOGLE_CLIENT_ID=your_client_id
    pause
    exit /b 1
)

if "!GOOGLE_CLIENT_SECRET!"=="" (
    echo [ERROR] Переменная GOOGLE_CLIENT_SECRET не установлена
    echo Установите её командой: set GOOGLE_CLIENT_SECRET=your_client_secret
    pause
    exit /b 1
)

echo [INFO] Компилируем TypeScript...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Ошибка компиляции
    pause
    exit /b 1
)

echo [INFO] Деплоим в Cloud Run...

gcloud run deploy sport-blueprint-api ^
    --source . ^
    --platform managed ^
    --region us-central1 ^
    --allow-unauthenticated ^
    --port 8080 ^
    --memory 512Mi ^
    --cpu 1 ^
    --min-instances 0 ^
    --max-instances 10 ^
    --set-env-vars "NODE_ENV=production,MONGODB_URI=!MONGODB_URI!,SESSION_SECRET=!SESSION_SECRET!,FRONTEND_ORIGIN=https://sapsayartyom.github.io,GOOGLE_CLIENT_ID=!GOOGLE_CLIENT_ID!,GOOGLE_CLIENT_SECRET=!GOOGLE_CLIENT_SECRET!"

if %errorlevel% equ 0 (
    echo [INFO] Деплой успешно завершен!
    echo [INFO] Получаем URL сервиса...
    for /f %%i in ('gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"') do set SERVICE_URL=%%i
    echo [INFO] API доступно по адресу: !SERVICE_URL!
    echo.
    echo [INFO] Не забудьте:
    echo 1. Обновить FRONTEND_ORIGIN в переменных окружения Cloud Run
    echo 2. Добавить !SERVICE_URL! в настройки CORS во фронтенде
    echo 3. Обновить API_BASE_URL во фронтенде на !SERVICE_URL!
) else (
    echo [ERROR] Ошибка деплоя
    pause
    exit /b 1
)

pause
