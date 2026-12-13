import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export const signToken = (userId: string, role: string): string =>
  jwt.sign({ role }, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });
