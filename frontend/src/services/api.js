import axios from 'axios';

const configuredApiUrl = import.meta.env.VITE_API_URL;
if (!configuredApiUrl) {
  throw new Error('VITE_API_URL is required. Configure the deployed API gateway URL before starting the frontend.');
}
const apiUrl = configuredApiUrl.replace(/\/+$/, '');
const apiBaseUrl = /\/api$/i.test(apiUrl)
  ? apiUrl
  : `${apiUrl}/api`;

const API = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    // Prevent ngrok's browser warning page from replacing API responses.
    'ngrok-skip-browser-warning': 'true'
  }
});

// Attach Authorization Bearer token to all requests if present
API.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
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
