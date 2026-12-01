import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
app.set('trust proxy', 1);

const normalizeHttpUrl = (value) => (
  /^https?:\/\//i.test(value) ? value : `http://${value}`
);
const normalizeOrigin = (value) => {
  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  return new URL(url).origin;
};
const configuredOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || [
  'http://localhost:5173',
  'https://campusconnect-asxu.onrender.com',
].join(','))
  .split(',').map((value) => value.trim()).filter(Boolean).map(normalizeOrigin);
const corsOptions = {
  methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type', 'ngrok-skip-browser-warning'],
  credentials: true,
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    try { return callback(null, configuredOrigins.includes(new URL(origin).origin)); }
    catch { return callback(null, false); }
  },
};
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Rate limiting (generous for dev/internal)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
});
app.use(limiter);

// Parse JSON
app.use(express.json());

const getServiceUrl = (value, fallback) => normalizeHttpUrl(value || fallback);

// JWT verification middleware for internal routes
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

const onProxyReqWithAuth = (proxyReq, req) => {
  if (req.user) {
    proxyReq.setHeader('x-internal-user-id', req.user.id || '');
    proxyReq.setHeader('x-internal-user-role', req.user.role || '');
    proxyReq.setHeader('x-internal-user-dept', req.user.department || '');
  }
  fixRequestBody(proxyReq, req);
};

const onProxyError = (err, req, res) => {
  console.error(`Proxy error for ${req.method} ${req.originalUrl}: ${err.code || err.message}`);
  if (!res.headersSent) res.status(502).json({ message: 'Upstream service unavailable' });
};

// 1. Auth Service
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: getServiceUrl(process.env.AUTH_SERVICE_URL, 'auth-service:5001'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/auth/, '/auth'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// 2. User Service
app.use(
  '/api/users',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.USER_SERVICE_URL, 'user-service:5002'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/users/, '/users'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// 3. Issue Service
app.use(
  '/api/issues',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.ISSUE_SERVICE_URL, 'issue-service:5003'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/issues/, '/issues'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// 4. Department Service
app.use(
  '/api/departments',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.DEPARTMENT_SERVICE_URL, 'department-service:5004'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/departments/, '/departments'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// 5. Announcement Service
app.use(
  '/api/announcements',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.ANNOUNCEMENT_SERVICE_URL, 'announcement-service:5005'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/announcements/, '/announcements'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// 6. Notification Service
app.use(
  '/api/notifications',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.NOTIFICATION_SERVICE_URL, 'notification-service:5006'),
    changeOrigin: true,
    pathRewrite: (path) => path.replace(/^\/api\/notifications/, '/notifications'),
    onProxyReq: onProxyReqWithAuth,
    onError: onProxyError,
  })
);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('API Gateway Error:', err);
  res.status(500).json({ message: 'Internal Gateway Error' });
});

export default app;
