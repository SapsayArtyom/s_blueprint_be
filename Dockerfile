FROM node:18-alpine

# Устанавливаем рабочую директорию
WORKDIR /app

# Копируем package файлы для лучшего кеширования
COPY package*.json ./

# Устанавливаем ВСЕ зависимости (включая devDependencies для компиляции)
RUN npm ci

# Копируем исходный код
COPY . .

# Компилируем TypeScript
RUN npm run build

# Проверяем, что dist создалась
RUN ls -la dist/ || echo "dist folder not found!"

# Удаляем devDependencies после сборки
RUN npm prune --production

# Создаем пользователя для безопасности
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Меняем владельца файлов
RUN chown -R nextjs:nodejs /app
USER nextjs

# Открываем порт (Cloud Run использует переменную PORT)
EXPOSE 8080

# Команда запуска
CMD ["npm", "start"]
