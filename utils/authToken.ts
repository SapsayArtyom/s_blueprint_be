import crypto from 'crypto';
import type { Request } from 'express';

type TokenPayload = {
  sub: string;
  iat: number;
  exp: number;
};

const TOKEN_TTL_SECONDS = Number(process.env.AUTH_TOKEN_TTL_SECONDS || 7 * 24 * 60 * 60);

const base64UrlEncode = (value: string) => Buffer.from(value).toString('base64url');
const base64UrlDecode = (value: string) => Buffer.from(value, 'base64url').toString('utf8');

const getSecret = () => process.env.AUTH_TOKEN_SECRET || process.env.SESSION_SECRET || 'dev';

const sign = (content: string) => {
  const secret = getSecret();
  return crypto.createHmac('sha256', secret).update(content).digest('base64url');
};

export const createAuthToken = (userId: string) => {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    sub: userId,
    iat: now,
    exp: now + TOKEN_TTL_SECONDS
  };

  const payloadEncoded = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(payloadEncoded);

  return `${payloadEncoded}.${signature}`;
};

export const verifyAuthToken = (token: string) => {
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [payloadEncoded, providedSignature] = parts;
  const expectedSignature = sign(payloadEncoded);

  const providedBuffer = Buffer.from(providedSignature);
  const expectedBuffer = Buffer.from(expectedSignature);
  if (providedBuffer.length !== expectedBuffer.length) return null;

  if (!crypto.timingSafeEqual(providedBuffer, expectedBuffer)) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(payloadEncoded)) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);

    if (!payload?.sub || typeof payload.sub !== 'string') return null;
    if (!payload?.exp || now >= payload.exp) return null;

    return payload.sub;
  } catch {
    return null;
  }
};

export const extractAuthTokenFromRequest = (req: Request) => {
  const authHeader = req.get('authorization') || '';
  const xAuthToken = req.get('x-auth-token') || '';

  if (xAuthToken.trim()) return xAuthToken.trim();

  if (!authHeader.trim()) return '';

  if (authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }

  // Поддержка формата `Authorization: <token>` для совместимости со старым фронтом.
  return authHeader.trim();
};
