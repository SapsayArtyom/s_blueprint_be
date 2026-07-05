import MongoStore from 'connect-mongo';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import session from 'express-session';
import mongoose from 'mongoose';
import passport from 'passport';

import '../config/passport';
import '../models';
import authRoutes from '../routes/auth';
import programRoutes from '../routes/programs';

dotenv.config();

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const FRONTEND = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const PORT = Number(process.env.PORT) || 8080; // Cloud Run использует порт 8080

// Trust proxy для Cloud Run
app.set('trust proxy', true);

// Извлекаем origin из FRONTEND_ORIGIN (без пути)
const getFrontendOrigin = (url: string) => {
  try {
    const parsed = new URL(url);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return url;
  }
};

// Настройка CORS для GitHub Pages + Cloud Run
const allowedOrigins: (string | RegExp)[] = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://localhost:3030',
  getFrontendOrigin(FRONTEND),
  'https://sapsayartyom.github.io' // GitHub Pages origin
];

// Добавляем поддержку Cloud Run доменов
if (isProd) {
  allowedOrigins.push(/\.run\.app$/);
}

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

app.use(express.json());

// поддержим оба варианта переменной окружения для Mongo:
const MONGO_URL = process.env.MONGODB_URI || process.env.MONGO_URI;
if (!MONGO_URL) {
  console.error('❌ Set MONGO_URI or MONGODB_URI in .env');
  process.exit(1);
}

app.use(session({
  name: 'sb.sid', // имя cookie
  secret: process.env.SESSION_SECRET || 'dev',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: MONGO_URL,
    ttl: 7 * 24 * 60 * 60, // 7 дней
    autoRemove: 'native'
  }),
  rolling: true, // продлевает maxAge при каждом запросе
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax',
    secure: isProd // на проде только true (нужен https)
    // domain: '.your-domain.com' // если фронт и бэк на поддоменах одного домена
  }
}));

app.use(passport.initialize());
app.use(passport.session());

app.use('/api/auth', authRoutes);
app.use('/api/programs', programRoutes);

const start = async () => {
  try {
    await mongoose.connect(MONGO_URL);
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`✅ Server started on port ${PORT}`));
  } catch (err) {
    console.error('❌ Startup error:', err);
    process.exit(1);
  }
};

start();
