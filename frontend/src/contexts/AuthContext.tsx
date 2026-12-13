import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/auth';
import { setLogoutHandler } from '../api/client';
import type { AuthResponse, User } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    name: string,
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeUser = (user: User): User => ({
  ...user,
  isAdmin: user.isAdmin === true || user.role === 'admin',
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const persist = useCallback((data: AuthResponse) => {
    const nextUser = normalizeUser(data.user);
    if (data.token) {
      localStorage.setItem('token', data.token);
      setToken(data.token);
    }
    localStorage.setItem('user', JSON.stringify(nextUser));
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    navigate('/login');
  }, [navigate]);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(normalizeUser(JSON.parse(storedUser) as User));
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    setLogoutHandler(logout);
  }, [logout]);

  const login = async (email: string, password: string) => {
    const data: AuthResponse = await authApi.login({ email, password });
    persist(data);
    navigate('/events');
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ) => {
    await authApi.register({ name, email, password });
    const data: AuthResponse = await authApi.login({ email, password });
    persist(data);
    navigate('/events');
  };

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
