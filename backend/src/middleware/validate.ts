import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { BadRequestError } from '../errors/AppError';

type Source = 'body' | 'query' | 'params';

/**
 * Parses and replaces req[source] with the schema's output. The first
 * issue is surfaced as the message so clients get an actionable error.
 * query and params are read-only getters in Express 5, so they are
 * redefined as own properties.
 */
export const validate =
  (schema: ZodType, source: Source = 'body') =>
  (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse((req as any)[source]);

    if (!result.success) {
      const message =
        result.error.issues[0]?.message ?? 'Invalid request body';
      next(new BadRequestError(message, 'VALIDATION_ERROR'));
      return;
    }

    if (source === 'body') {
      req.body = result.data;
    } else {
      Object.defineProperty(req, source, {
        value: result.data,
        configurable: true,
        writable: true,
      });
    }

    next();
  };
