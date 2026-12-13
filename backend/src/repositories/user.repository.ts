import { User } from '../models/user.model';
import { Roles } from '../constants/roles';

export const userRepository = {
  async findByEmail(email: string) {
    return User.findOne({ email }).lean();
  },

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    role?: string;
  }) {
    const user = new User({
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
    });
    return user.save();
  },

  async findById(id: string) {
    return User.findById(id).lean();
  },

  async existsByEmail(email: string) {
    return User.exists({ email });
  },
};