import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/db.js';

export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const authenticate = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required',
      code: 'UNAUTHORIZED',
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret);
  } catch (err) {
    return res.status(401).json({
      error: 'Invalid or expired session token',
      code: 'INVALID_TOKEN',
    });
  }

  const { rows } = await query(
    'SELECT id, name, email, role, avatar_initials, created_at FROM users WHERE id = $1',
    [decoded.sub]
  );

  if (!rows[0]) {
    return res.status(401).json({
      error: 'User account no longer exists',
      code: 'USER_NOT_FOUND',
    });
  }

  req.user = rows[0];
  next();
});

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required', code: 'UNAUTHORIZED' });
  }
  if (!roles.includes(req.user.role) && req.user.role !== 'admin') {
    return res.status(403).json({
      error: `Access denied. Required role: ${roles.join(' or ')}`,
      code: 'FORBIDDEN',
    });
  }
  next();
};
