@echo off
echo ====================================
echo   Sport Blueprint - Pre-Deploy Check
echo ====================================
echo.

REM Проверка Google Cloud CLI
echo [1/8] Checking Google Cloud CLI...
where gcloud >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Google Cloud CLI installed
    for /f %%i in ('gcloud --version 2^>nul ^| findstr /C:"Google Cloud SDK"') do echo       %%i
) else (
    echo [FAIL] Google Cloud CLI not found
    echo        Install from: https://cloud.google.com/sdk/docs/install
    goto :end
)
echo.

REM Проверка авторизации
echo [2/8] Checking Google Cloud Auth...
for /f %%i in ('gcloud auth list --filter=status:ACTIVE --format="value(account)" 2^>nul') do set ACCOUNT=%%i
if not "!ACCOUNT!"=="" (
    echo [OK] Authenticated as: !ACCOUNT!
) else (
    echo [FAIL] Not authenticated
    echo        Run: gcloud auth login
    goto :end
)
echo.

REM Проверка проекта
echo [3/8] Checking Google Cloud Project...
for /f %%i in ('gcloud config get-value project 2^>nul') do set PROJECT=%%i
if not "!PROJECT!"=="" (
    echo [OK] Project set: !PROJECT!
) else (
    echo [FAIL] No project set
    echo        Run: gcloud config set project YOUR_PROJECT_ID
    goto :end
)
echo.

REM Проверка Node.js
echo [4/8] Checking Node.js...
where node >nul 2>nul
if %errorlevel% equ 0 (
    for /f %%i in ('node --version') do echo [OK] Node.js %%i
) else (
    echo [FAIL] Node.js not found
    goto :end
)
echo.

REM Проверка зависимостей
echo [5/8] Checking dependencies...
if exist "node_modules\" (
    echo [OK] node_modules found
) else (
    echo [WARN] node_modules not found
    echo        Run: npm install
)
echo.

REM Проверка переменных окружения
echo [6/8] Checking environment variables...
set VARS_OK=1

if "!MONGODB_URI!"=="" (
    echo [FAIL] MONGODB_URI not set
    set VARS_OK=0
) else (
    echo [OK] MONGODB_URI is set
)

if "!SESSION_SECRET!"=="" (
    echo [WARN] SESSION_SECRET not set
) else (
    echo [OK] SESSION_SECRET is set
)

if "!GOOGLE_CLIENT_ID!"=="" (
    echo [FAIL] GOOGLE_CLIENT_ID not set
    set VARS_OK=0
) else (
    echo [OK] GOOGLE_CLIENT_ID is set
)

if "!GOOGLE_CLIENT_SECRET!"=="" (
    echo [FAIL] GOOGLE_CLIENT_SECRET not set
    set VARS_OK=0
) else (
    echo [OK] GOOGLE_CLIENT_SECRET is set
)

if !VARS_OK! equ 0 (
    echo.
    echo To set variables, run:
    echo   $env:MONGODB_URI = "your_value"
    echo   $env:SESSION_SECRET = "your_value"
    echo   $env:GOOGLE_CLIENT_ID = "your_value"
    echo   $env:GOOGLE_CLIENT_SECRET = "your_value"
    goto :end
)
echo.

REM Проверка компиляции
echo [7/8] Testing TypeScript compilation...
call npm run build >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] TypeScript compiles successfully
) else (
    echo [FAIL] TypeScript compilation failed
    echo        Run: npm run build
    goto :end
)
echo.

REM Проверка Cloud Run API
echo [8/8] Checking Cloud Run API...
gcloud services list --enabled --filter="name:run.googleapis.com" 2>nul | findstr "run.googleapis.com" >nul
if %errorlevel% equ 0 (
    echo [OK] Cloud Run API enabled
) else (
    echo [WARN] Cloud Run API not enabled
    echo        Run: gcloud services enable run.googleapis.com
)
echo.

echo ====================================
echo   All checks passed! Ready to deploy
echo ====================================
echo.
echo To deploy, run:
echo   deploy.bat
echo.
goto :end_success

:end
echo.
echo ====================================
echo   Fix the errors above and try again
echo ====================================
pause
exit /b 1

:end_success
pause
exit /b 0
