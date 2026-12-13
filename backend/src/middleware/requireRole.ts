import { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { AuthRequest } from './authenticate';

export const requireRole =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const user = (req as AuthRequest).user;

    if (!user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }

    if (!roles.includes(user.role)) {
      next(
        new ForbiddenError(
          'You do not have permission to perform this action',
        ),
      );
      return;
    }

    next();
  };
