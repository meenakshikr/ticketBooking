import { api } from './client';
import type { User } from '../types';

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const r = await api.post('/auth/register', data);
    const payload = r.data.data as User;
    return { user: payload, token: '' };
  },
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const r = await api.post('/auth/login', data);
    const payload = r.data.data as User & { token: string };
    const { token, ...user } = payload;
    return { user, token };
  },
};
