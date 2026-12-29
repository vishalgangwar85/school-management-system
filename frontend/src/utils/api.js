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
    const isLoginRequest = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem('sms_token');
      if (window.location.pathname !== '/portal/login' && window.location.pathname !== '/login') {
        toast.error('Session expired. Please login again.');
        window.location.href = '/portal/login';
      }
    } else if (error.response?.status === 403) {
      toast.error(error.response?.data?.message || 'Access denied');
    } else if (error.response?.status >= 500) {
      toast.error('Server error. Please try again.');
    }
    return Promise.reject(error);
  }
);

export default api;
