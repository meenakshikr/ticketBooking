import bcrypt from 'bcryptjs';
import { Roles } from '../constants/roles';
import { ConflictError, UnauthorizedError } from '../errors/AppError';
import { userRepository } from '../repositories/user.repository';
import { signToken } from '../utils/jwt';

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<Record<string, unknown>> {
    const existingUser = await userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);

    const user = await userRepository.create({
      name: data.name,
      email: data.email,
      passwordHash,
      role: Roles.User,
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
  },

  async login(
    email: string,
    password: string,
  ): Promise<Record<string, unknown>> {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: signToken(String(user._id), user.role),
    };
  },
};
