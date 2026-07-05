import { NextFunction, Request, Response } from 'express';
import { User } from '../models/User';
import { extractAuthTokenFromRequest, verifyAuthToken } from '../utils/authToken';


export async function requireAuth(req: Request, res: Response, next: NextFunction) {
	// 1) Обычная session-auth (passport)
	const sessionUser = (req as any).user;
	if (sessionUser?._id) return next();

	// 2) Fallback для iOS/WebKit: Bearer token
	const token = extractAuthTokenFromRequest(req);
	if (!token) return res.status(401).json({ message: 'Unauthorized' });

	const userId = verifyAuthToken(token);
	if (!userId) return res.status(401).json({ message: 'Unauthorized' });

	const user = await User.findById(userId);
	if (!user) return res.status(401).json({ message: 'Unauthorized' });

	(req as any).user = user;
	next();
}