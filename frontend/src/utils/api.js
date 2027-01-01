import axios from 'axios';
import toast from 'react-hot-toast';

const resolveApiBaseUrl = () => {
  const raw = process.env.REACT_APP_API_URL?.trim();
  if (!raw) return '/api';
  const clean = raw.replace(/\/+$/, '');
  return clean.endsWith('/api') ? clean : `${clean}/api`;
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sms_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const reqUrl = error.config?.url || '';
    const isPublicAuthCall =
      reqUrl.includes('/auth/login') ||
      /\/auth\/(admin|teacher|staff|student)\/login/.test(reqUrl) ||
      reqUrl.includes('/auth/setup-admin') ||
      reqUrl.includes('/auth/reset-password');
    const path = window.location.pathname;
    const onAuthScreen =
      path === '/login' ||
      path === '/portal/login' ||
      path === '/portal/setup' ||
      path === '/portal/reset-password' ||
      /^\/portal\/(admin|teacher|staff|student)\/login$/.test(path);

    if (error.response?.status === 401 && !isPublicAuthCall) {
      localStorage.removeItem('sms_token');
      if (path.startsWith('/portal') && !onAuthScreen) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/portal/login';
      }
    } else if (error.response?.status === 403 && !isPublicAuthCall) {
      toast.error(error.response?.data?.message || 'Access denied');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject(error);
  }
);

export default api;
