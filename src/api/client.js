import axios from 'axios';
import Constants from 'expo-constants';
import safeStorage from '../utils/storage';

const getApiBaseUrl = () => {
  // 1. Web browser environment
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    const { hostname, protocol } = window.location;
    if (hostname.includes('replit.dev') || hostname.includes('replit.app')) {
      const parts = hostname.split('-');
      parts[0] = '8000';
      return `${protocol}//${parts.join('-')}`;
    }
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      return `http://${hostname}:8000`;
    }
  }

  // 2. Mobile Expo Go environment - extract Host PC IP from Expo debuggerHost / hostUri
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest?.debuggerHost || Constants.manifest2?.extra?.expoGo?.developer?.tool;
  if (hostUri) {
    const hostIp = hostUri.split(':')[0];
    if (hostIp && hostIp !== 'localhost' && hostIp !== '127.0.0.1') {
      return `http://${hostIp}:8000`;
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
  const token = await safeStorage.getItem('access_token');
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
        const refreshToken = await safeStorage.getItem('refresh_token');
        if (!refreshToken) throw new Error('No refresh token');
        const res = await axios.post(`${getApiBaseUrl()}/api/auth/refresh`, { refresh_token: refreshToken });
        const { access_token } = res.data;
        await safeStorage.setItem('access_token', access_token);
        original.headers.Authorization = `Bearer ${access_token}`;
        return api(original);
      } catch {
        await safeStorage.multiRemove(['access_token', 'refresh_token', 'user']);
      }
    }
    return Promise.reject(error);
  }
);

export default api;

