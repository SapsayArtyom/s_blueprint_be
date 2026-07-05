# 🏗️ Архитектура Sport Blueprint

## Текущая структура

```
┌─────────────────────────────────────────────────────────────┐
│                        ПОЛЬЗОВАТЕЛЬ                          │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React/Vite)                     │
│              GitHub Pages (статический хостинг)              │
│        https://sapsayartyom.github.io/s_blueprint/           │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS
                         │ (CORS enabled)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express + TS)                │
│          Google Cloud Run (автомасштабирование)              │
│            https://sport-blueprint-api-xxx.run.app           │
│                                                              │
│  • REST API                                                  │
│  • Google OAuth 2.0                                         │
│  • Session Management                                        │
│  • Program & Workout Logic                                  │
└────────────────────────┬────────────────────────────────────┘
                         │ MongoDB Driver
                         │ (mongoose)
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  DATABASE (MongoDB Atlas)                    │
│                  Бесплатный кластер M0                       │
│   cluster0.qq9fvjw.mongodb.net/sport_blueprint              │
│                                                              │
│  Collections:                                               │
│  • users - пользователи                                      │
│  • programs - программы тренировок                           │
│  • workoutlogs - логи тренировок                            │
│  • exercisescatalogs - каталог упражнений                    │
│  • sessions - сессии пользователей                           │
└─────────────────────────────────────────────────────────────┘
```

---

## Компоненты системы

### 1. Frontend (GitHub Pages) ✅
- **Технологии**: React, Vite, TypeScript
- **Хостинг**: GitHub Pages (бесплатно)
- **URL**: https://sapsayartyom.github.io/s_blueprint/
- **Деплой**: Автоматический через GitHub Actions при push в main

**Преимущества**:
- ✅ Бесплатный хостинг
- ✅ HTTPS из коробки
- ✅ CDN глобальный
- ✅ Простой CI/CD

### 2. Backend (Google Cloud Run) 🚀
- **Технологии**: Node.js, Express, TypeScript, Passport.js
- **Хостинг**: Google Cloud Run
- **URL**: Будет получен после деплоя
- **Контейнеризация**: Docker

**Характеристики**:
- **CPU**: 1 vCPU
- **Memory**: 512 MB
- **Min instances**: 0 (scale to zero)
- **Max instances**: 10
- **Port**: 8080

**Преимущества**:
- ✅ Автомасштабирование (0-10 инстансов)
- ✅ Pay-per-use (платите только за использование)
- ✅ HTTPS из коробки
- ✅ Глобальная доступность
- ✅ Бесплатные лимиты (2M запросов/месяц)

### 3. Database (MongoDB Atlas) 💾
- **План**: M0 (бесплатный навсегда)
- **Storage**: 512 MB
- **RAM**: Shared
- **Region**: us-east-1 (или ближайший к Cloud Run)

**Преимущества**:
- ✅ Бесплатно навсегда
- ✅ Автоматические бэкапы
- ✅ Monitoring и alerts
- ✅ SSL/TLS соединение

---

## Стоимость решения

### Текущая конфигурация: **~$0/месяц** 🎉

| Сервис | План | Месячная стоимость |
|--------|------|-------------------|
| GitHub Pages | Free | $0 |
| Google Cloud Run | Free tier | $0* |
| MongoDB Atlas | M0 | $0 |
| **ИТОГО** | | **$0** |

*При условии:
- < 2 млн запросов/месяц
- < 360,000 GB-sec память
- < 180,000 vCPU-sec

---

## Безопасность

### ✅ Реализовано

1. **HTTPS везде**
   - GitHub Pages: автоматически
   - Cloud Run: автоматически
   - MongoDB Atlas: TLS 1.2+

2. **Аутентификация**
   - Google OAuth 2.0
   - Session-based auth
   - HttpOnly cookies

3. **Переменные окружения**
   - Секреты в Cloud Run secrets
   - Не в коде, не в Git

4. **CORS**
   - Whitelist только доверенных доменов
   - Credentials: true

5. **Database**
   - MongoDB Atlas Network Access Control
   - Пользовательские роли БД

### 🔐 Рекомендации

- [ ] Настроить rate limiting
- [ ] Добавить monitoring и alerts
- [ ] Настроить backup policy
- [ ] Добавить health checks
- [ ] Логирование в Cloud Logging

---

## Следующие шаги для деплоя

### Сейчас нужно:

1. **Установить Google Cloud CLI**
   ```powershell
   # Скачать с https://cloud.google.com/sdk/docs/install
   gcloud --version
   ```

2. **Настроить Google Cloud проект**
   ```powershell
   gcloud auth login
   gcloud projects create sport-blueprint-api
   gcloud config set project sport-blueprint-api
   gcloud services enable cloudbuild.googleapis.com run.googleapis.com
   ```

3. **Установить переменные окружения**
   ```powershell
   $env:MONGODB_URI = "mongodb+srv://username:password@cluster.mongodb.net/sport_blueprint?retryWrites=true&w=majority&appName=Cluster0"
   $env:SESSION_SECRET = "your_session_secret"
   $env:GOOGLE_CLIENT_ID = "507874968638-079nvqevamg20fshm9mbqge7u3gjubn0.apps.googleusercontent.com"
   $env:GOOGLE_CLIENT_SECRET = "your_google_client_secret"
   ```

4. **Запустить деплой**
   ```powershell
   cd "d:\Harryk\my_project\sport blueprint\backend"
   .\deploy.bat
   ```

5. **Получить URL и обновить OAuth**
   - Получить URL: `gcloud run services describe sport-blueprint-api --region us-central1 --format "value(status.url)"`
   - Добавить в Google Console Credentials
   - Обновить frontend API_BASE_URL

---

## Мониторинг

### Cloud Run Dashboard
```
https://console.cloud.google.com/run/detail/us-central1/sport-blueprint-api
```

### Логи
```powershell
# Real-time логи
gcloud run logs tail sport-blueprint-api --region us-central1

# Поиск ошибок
gcloud run logs read sport-blueprint-api --limit 100 | Select-String "error"
```

### MongoDB Atlas
```
https://cloud.mongodb.com/
```
- Metrics → Performance
- Alerts → Setup alerts

---

## Scaling стратегия

### Текущая конфигурация (для начала)
- Min: 0 instances (scale to zero)
- Max: 10 instances
- Memory: 512 MB
- CPU: 1 vCPU

### Когда нужно масштабировать?

**100-1000 пользователей/день**:
- Текущей конфигурации достаточно
- Стоимость: $0-5/месяц

**1000-10000 пользователей/день**:
- Увеличить max instances до 50
- Увеличить memory до 1GB
- Рассмотреть min instances = 1 (always warm)
- Стоимость: $20-100/месяц

**10000+ пользователей/день**:
- Переход на MongoDB Atlas M10 ($57/мес)
- Cloud Run: min=2, max=100
- Добавить Cloud CDN
- Добавить Redis для кеширования
- Стоимость: $200-500/месяц

---

## Полезные ссылки

📚 **Документация**:
- [Cloud Run Docs](https://cloud.google.com/run/docs)
- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [GitHub Pages](https://docs.github.com/pages)

🔧 **Консоли**:
- [Google Cloud Console](https://console.cloud.google.com/)
- [MongoDB Atlas](https://cloud.mongodb.com/)
- [Google OAuth Credentials](https://console.cloud.google.com/apis/credentials)

📊 **Мониторинг**:
- Cloud Run Dashboard
- MongoDB Atlas Metrics
- GitHub Actions Logs
