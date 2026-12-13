import bcrypt from 'bcryptjs';
import { Roles } from '../constants/roles';
import { userRepository } from '../repositories/user.repository';

export const authService = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<Record<string, unknown>> {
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
    _email: string,
    _password: string,
  ): Promise<Record<string, unknown>> {
    throw new Error('Not implemented');
  },
};
