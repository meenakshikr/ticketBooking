import axios, { type AxiosInstance } from 'axios';

const API_BASE =
  import.meta.env.VITE_API_URL ??
  import.meta.env.VITE_API_BASE_URL ??
  'http://localhost:5000/api';

export const api: AxiosInstance = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

let logout: () => void = () => {};

export const setLogoutHandler = (handler: () => void) => {
  logout = handler;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const hadSession = Boolean(error.config?.headers?.Authorization);
    if (error.response?.status === 401 && hadSession) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      logout();
    }
    return Promise.reject(error);
  },
);
