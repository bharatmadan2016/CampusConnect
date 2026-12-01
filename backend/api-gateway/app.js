import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware, fixRequestBody } from 'http-proxy-middleware';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();

const normalizeHttpUrl = (value) => (
  /^https?:\/\//i.test(value) ? value : `http://${value}`
);
const normalizeOrigin = (value) => (
  /^https?:\/\//i.test(value) ? value : `https://${value}`
);
const clientOrigin = normalizeOrigin(process.env.CLIENT_URL || 'http://localhost:5173');
app.use(cors({ origin: clientOrigin, credentials: true }));

// Rate limiting (generous for dev/internal)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
});
app.use(limiter);

// Parse JSON
app.use(express.json());

const getServiceUrl = (value, fallback) => normalizeHttpUrl(value || fallback);
const serviceHealthTargets = [
  ['auth-service', getServiceUrl(process.env.AUTH_SERVICE_URL, 'auth-service:5001')],
  ['user-service', getServiceUrl(process.env.USER_SERVICE_URL, 'user-service:5002')],
  ['issue-service', getServiceUrl(process.env.ISSUE_SERVICE_URL, 'issue-service:5003')],
  ['department-service', getServiceUrl(process.env.DEPARTMENT_SERVICE_URL, 'department-service:5004')],
  ['announcement-service', getServiceUrl(process.env.ANNOUNCEMENT_SERVICE_URL, 'announcement-service:5005')],
  ['notification-service', getServiceUrl(process.env.NOTIFICATION_SERVICE_URL, 'notification-service:5006')],
];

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

// 1. Auth Service
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: getServiceUrl(process.env.AUTH_SERVICE_URL, 'auth-service:5001'),
    changeOrigin: true,
    pathRewrite: { '^/api/auth': '/auth' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// 2. User Service
app.use(
  '/api/users',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.USER_SERVICE_URL, 'user-service:5002'),
    changeOrigin: true,
    pathRewrite: { '^/api/users': '/users' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// 3. Issue Service
app.use(
  '/api/issues',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.ISSUE_SERVICE_URL, 'issue-service:5003'),
    changeOrigin: true,
    pathRewrite: { '^/api/issues': '/issues' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// 4. Department Service
app.use(
  '/api/departments',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.DEPARTMENT_SERVICE_URL, 'department-service:5004'),
    changeOrigin: true,
    pathRewrite: { '^/api/departments': '/departments' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// 5. Announcement Service
app.use(
  '/api/announcements',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.ANNOUNCEMENT_SERVICE_URL, 'announcement-service:5005'),
    changeOrigin: true,
    pathRewrite: { '^/api/announcements': '/announcements' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// 6. Notification Service
app.use(
  '/api/notifications',
  verifyToken,
  createProxyMiddleware({
    target: getServiceUrl(process.env.NOTIFICATION_SERVICE_URL, 'notification-service:5006'),
    changeOrigin: true,
    pathRewrite: { '^/api/notifications': '/notifications' },
    onProxyReq: onProxyReqWithAuth,
  })
);

// Report ready only when every HTTP API can serve requests.
app.get('/health', async (req, res) => {
  const services = await Promise.all(serviceHealthTargets.map(async ([name, target]) => {
    try {
      const response = await fetch(new URL('/health', `${target}/`), {
        signal: AbortSignal.timeout(2000),
      });
      return {
        name,
        status: response.ok ? 'healthy' : 'unavailable',
        ...(!response.ok && { httpStatus: response.status }),
      };
    } catch (error) {
      return {
        name,
        status: 'unavailable',
        reason: error instanceof Error ? error.name : 'UnknownError',
      };
    }
  }));
  const healthy = services.every((service) => service.status === 'healthy');

  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'healthy' : 'unavailable',
    timestamp: new Date().toISOString(),
    services,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('API Gateway Error:', err);
  res.status(500).json({ message: 'Internal Gateway Error' });
});

export default app;
