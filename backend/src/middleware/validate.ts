import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { BadRequestError } from '../errors/AppError';

/**
 * Parses and replaces req.body with the schema's output. The first issue is
 * surfaced as the message so clients get an actionable error.
 */
export const validate =
  (schema: ZodType) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const message =
        result.error.issues[0]?.message ?? 'Invalid request body';
      next(new BadRequestError(message, 'VALIDATION_ERROR'));
      return;
    }

    req.body = result.data;
    next();
  };
