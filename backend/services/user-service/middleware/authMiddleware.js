import jwt from 'jsonwebtoken';
import { timingSafeEqual } from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config({ path: './backend/services/user-service/.env' });

export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authorization token required' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};

export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden: insufficient role permissions' });
    }
    next();
  };
};

export const requireInternalService = (req, res, next) => {
  const expectedSecret = process.env.INTERNAL_SERVICE_SECRET;
  if (!expectedSecret) {
    return res.status(503).json({ message: 'Internal service access is not configured' });
  }

  const providedSecret = req.get('x-internal-service-secret') || '';
  const expectedBuffer = Buffer.from(expectedSecret);
  const providedBuffer = Buffer.from(providedSecret);
  if (
    expectedBuffer.length !== providedBuffer.length
    || !timingSafeEqual(expectedBuffer, providedBuffer)
  ) {
    return res.status(401).json({ message: 'Invalid internal service credentials' });
  }

  next();
};
