# ✅ Чек-лист перед деплоем

## Перед первым деплоем

### MongoDB Atlas
- [ ] Создан бесплатный кластер M0
- [ ] В Network Access добавлен IP `0.0.0.0/0`
- [ ] Создан пользователь базы данных
- [ ] Получен connection string
- [ ] Connection string работает (проверить локально)

### Google Cloud
- [ ] Установлен Google Cloud CLI (`gcloud --version`)
- [ ] Выполнена авторизация (`gcloud auth login`)
- [ ] Создан проект (`gcloud projects create sport-blueprint-api`)
- [ ] Проект установлен как активный (`gcloud config set project sport-blueprint-api`)
- [ ] Включены API:
  - [ ] Cloud Build API
  - [ ] Cloud Run API

### Переменные окружения
- [ ] `MONGODB_URI` - проверен и работает
- [ ] `SESSION_SECRET` - установлен надежный ключ
- [ ] `GOOGLE_CLIENT_ID` - из Google Console
- [ ] `GOOGLE_CLIENT_SECRET` - из Google Console
- [ ] `FRONTEND_ORIGIN` - URL GitHub Pages

### Код
- [ ] Все изменения закоммичены
- [ ] `npm run build` выполняется без ошибок
- [ ] Порт установлен на 8080 в `src/server.ts`
- [ ] CORS настроен для GitHub Pages
- [ ] `trust proxy` установлен в true

---

## Процесс деплоя

### 1. Установите переменные окружения (PowerShell)
```powershell
$env:MONGODB_URI = "ваш_connection_string"
$env:SESSION_SECRET = "ваш_secret"
$env:GOOGLE_CLIENT_ID = "ваш_client_id"
$env:GOOGLE_CLIENT_SECRET = "ваш_client_secret"
```

### 2. Запустите деплой
```powershell
cd "d:\Harryk\my_project\sport blueprint\backend"
.\deploy.bat
```

### 3. Сохраните URL сервиса
```powershell
gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"
```
**URL:** `_______________________________`

---

## После деплоя

### Google OAuth
- [ ] Открыт Google Cloud Console - Credentials
- [ ] Найден OAuth 2.0 Client ID
- [ ] Добавлен Authorized redirect URI:
  - `https://YOUR-URL.run.app/api/auth/google/callback`
- [ ] Добавлен Authorized JavaScript origin:
  - `https://YOUR-URL.run.app`
  - `https://sapsayartyom.github.io`

### Frontend (GitHub Pages)
- [ ] Обновлен `API_BASE_URL` на Cloud Run URL
- [ ] Изменения закоммичены и запушены
- [ ] GitHub Actions завершил деплой
- [ ] Фронтенд доступен по адресу

### Тестирование
- [ ] Открыт frontend в браузере
- [ ] Работает вход через Google
- [ ] API запросы работают
- [ ] Сессия сохраняется после обновления страницы
- [ ] Проверены основные функции приложения

---

## Проверка логов

```powershell
# Просмотр логов в реальном времени
gcloud run logs tail sport-blueprint-api --region us-central1

# Поиск ошибок
gcloud run logs read sport-blueprint-api --region us-central1 --limit 50 | Select-String "error"
```

---

## Обновление после изменений кода

```powershell
# 1. Закоммитьте изменения
git add .
git commit -m "описание изменений"

# 2. Соберите и задеплойте
.\deploy.bat

# 3. Проверьте логи
gcloud run logs tail sport-blueprint-api --region us-central1
```

---

## Полезные ссылки

- **Cloud Run Console**: https://console.cloud.google.com/run
- **MongoDB Atlas**: https://cloud.mongodb.com/
- **Google OAuth Console**: https://console.cloud.google.com/apis/credentials
- **Frontend (GitHub Pages)**: https://sapsayartyom.github.io/s_blueprint/
- **Backend URL**: `_______________________________`

---

## Контакты и заметки

**Дата первого деплоя**: ___________

**Service URL**: ___________

**Заметки**:
