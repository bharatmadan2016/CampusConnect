import axios from 'axios';

const defaultApiUrl = import.meta.env.PROD
  ? 'https://campusconnect-1-u8ih.onrender.com/api'
  : 'http://localhost:8000';
const configuredApiUrl = import.meta.env.VITE_API_URL || defaultApiUrl;
const isLocalApiUrl = /^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?(?:\/|$)/i.test(configuredApiUrl);
const apiUrl = (import.meta.env.PROD && isLocalApiUrl ? defaultApiUrl : configuredApiUrl).replace(/\/+$/, '');
const apiBaseUrl = /\/api$/i.test(apiUrl)
  ? apiUrl
  : `${apiUrl}/api`;

const API = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach Authorization Bearer token to all requests if present
API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 unauthorized
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      if (!currentPath.includes('/login') && !currentPath.includes('/register')) {
        let role;
        try {
          role = JSON.parse(sessionStorage.getItem('user') || 'null')?.role;
        } catch {
          role = null;
        }
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        const loginRoutes = {
          Admin: '/login/admin',
          Staff: '/login/staff',
          Warden: '/login/warden',
          Student: '/login/student'
        };
        window.location.href = loginRoutes[role] || '/';
      }
    }
    return Promise.reject(error);
  }
);

export default API;
