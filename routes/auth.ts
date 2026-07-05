import express from 'express';
import passport from 'passport';
import { User } from '../models/User';
import { createAuthToken, extractAuthTokenFromRequest, verifyAuthToken } from '../utils/authToken';

const router = express.Router();
const isProd = process.env.NODE_ENV === 'production';
const FRONTEND = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';

const normalizeRedirect = (value?: string) => {
  if (!value) return FRONTEND;

  try {
    const target = new URL(value, FRONTEND);
    const allowedOrigin = new URL(FRONTEND).origin;

    return target.origin === allowedOrigin ? target.toString() : FRONTEND;
  } catch {
    return FRONTEND;
  }
};

router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback', (req, res, next) => {
  passport.authenticate('google', (err: any, user: any) => {
    if (err) return next(err);
    if (!user) return res.redirect('/auth/google/failure');
    
    req.logIn(user, (loginErr) => {
      if (loginErr) return next(loginErr);
      
      // Дожидаемся сохранения сессии перед редиректом.
      // Это уменьшает шанс получить 401 на первом запросе /me сразу после OAuth.
      req.session.save(saveErr => {
        if (saveErr) return next(saveErr);

        // Определяем куда редиректить: из query параметра или FRONTEND_ORIGIN
        const redirectUrl = normalizeRedirect(req.query.redirect as string | undefined);

        // Fallback token для iOS/WebKit, где third-party cookie может быть заблокирована.
        const token = createAuthToken(String(user._id));
        const target = new URL(redirectUrl);
        target.searchParams.set('auth_token', token);

        res.redirect(target.toString());
      });
    });
  })(req, res, next);
});

router.get('/me', async (req, res) => {
  if (req.user) return res.json(req.user);

  const token = extractAuthTokenFromRequest(req);
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  const userId = verifyAuthToken(token);
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  const user = await User.findById(userId);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  res.json(user);
});

router.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    req.session.destroy(() => {
      // имя cookie должно совпадать с name в express-session
      res.clearCookie('sb.sid', {
        httpOnly: true,
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        secure: process.env.NODE_ENV === 'production'
      });
      res.json({ success: true });
    });
  });
});

export default router;