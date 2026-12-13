import jwt, { type SignOptions } from 'jsonwebtoken';

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }
  return secret;
};

export const signToken = (userId: string, role: string): string =>
  jwt.sign({ role }, getSecret(), {
    subject: userId,
    expiresIn: (process.env.JWT_EXPIRES_IN ??
      '1d') as SignOptions['expiresIn'],
  });
