import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/AppError';

export interface AuthUser {
  id: string;
  role: string;
}

export type AuthRequest = Request & { user?: AuthUser };

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Authentication required'));
    return;
  }

  try {
    const payload = jwt.verify(
      header.slice('Bearer '.length),
      process.env.JWT_SECRET ?? '',
    ) as JwtPayload;

    if (!payload.sub) {
      next(new UnauthorizedError('Invalid or expired token'));
      return;
    }

    (req as AuthRequest).user = {
      id: payload.sub,
      role: typeof payload.role === 'string' ? payload.role : 'user',
    };
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired token'));
  }
};
