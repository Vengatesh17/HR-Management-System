import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined' && window.location) {
    const { hostname, protocol } = window.location;
    if (hostname.includes('replit.dev') || hostname.includes('replit.app')) {
      // Replit exposes ports as: 8000-<rest-of-host>
      const parts = hostname.split('-');
      // Replace the port prefix with 8000
      parts[0] = '8000';
      return `${protocol}//${parts.join('-')}`;
    }
  }
  return 'http://localhost:8000';
};

const api = axios.create({
  baseURL: getApiBaseUrl(),
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor — attach access token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response interceptor — handle 401 with refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refreshToken = await AsyncStorage.getItem('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');
        const res = await axios.post(`${getApiBaseUrl()}/api/auth/refresh`, { refresh_token: refreshToken });
        const { access_token } = res.data;
        await AsyncStorage.setItem('access_token', access_token);
        original.headers.Authorization = `Bearer ${access_token}`;
        return api(original);
      } catch {
        await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
        // Navigation to login happens via auth context
      }
    }
    return Promise.reject(error);
  }
);

export default api;
