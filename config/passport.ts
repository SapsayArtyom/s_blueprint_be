// config/passport.ts
import dotenv from 'dotenv';
import passport from 'passport';
import { Strategy as GoogleStrategy, Profile } from 'passport-google-oauth20';
import { User } from '../models/User';

dotenv.config();

passport.serializeUser((user: any, done) => done(null, user._id));
passport.deserializeUser(async (id: string, done) => {
  try {
    const user = await User.findById(id);
    done(null, user || null);
  } catch (e) {
    done(e);
  }
});

passport.use(new GoogleStrategy(
  {
    clientID: process.env.GOOGLE_CLIENT_ID!,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    callbackURL: process.env.BACKEND_ORIGIN + '/api/auth/google/callback', // если за прокси/в проде — укажи полный URL
  },
  async (_accessToken, _refreshToken, profile: Profile, done) => {
    try {
      const raw = profile.emails?.[0]?.value;
      const email = (raw || '').trim().toLowerCase();
      if (!email) return done(new Error('Google profile has no email'));

      // 1) быстрый путь: юзер уже логинился через Google ранее
      const byGoogle = await User.findOne({ googleId: profile.id });
      const commonSet = {
        name: profile.displayName || undefined,
        avatarUrl: profile.photos?.[0]?.value || undefined, // ⚠️ имя поля в модели
      };

      if (byGoogle) {
        // при необходимости обновим email/имя/аватар
        if (byGoogle.email !== email ||
            byGoogle.name !== commonSet.name ||
            byGoogle.avatarUrl !== commonSet.avatarUrl) {
          byGoogle.email = email;
          if (commonSet.name) byGoogle.name = commonSet.name;
          if (commonSet.avatarUrl) byGoogle.avatarUrl = commonSet.avatarUrl;
          await byGoogle.save();
        }
        return done(null, byGoogle);
      }

      // 2) основной путь: upsert по email (без insertOne!)
      const user = await User.findOneAndUpdate(
        { email }, // ключ идемпотентности
        {
          $setOnInsert: { email, createdAt: new Date() },
          $set: { googleId: profile.id, ...commonSet },
        },
        { new: true, upsert: true }
      );

      return done(null, user);
    } catch (err) {
      return done(err as any);
    }
  }
));
