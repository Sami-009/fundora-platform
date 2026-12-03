import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { query } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler, authenticate } from '../middleware/auth.js';
import { AppError, validate } from '../middleware/errorHandler.js';

const router = express.Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email address required').toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  role: z.enum(['founder', 'investor']).optional().default('founder'),
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

const makeInitials = (name) => {
  const parts = String(name || 'FU').trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
};

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, email: user.email }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });

router.post(
  '/register',
  validate(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;

    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows[0]) {
      throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const initials = makeInitials(name);

    const { rows } = await query(
      `INSERT INTO users (name, email, password_hash, role, avatar_initials)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, avatar_initials, created_at`,
      [name, email, passwordHash, role, initials]
    );

    const user = rows[0];
    const token = signToken(user);

    res.status(201).json({
      token,
      user,
    });
  })
);

router.post(
  '/login',
  validate(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
    const userRow = rows[0];

    if (!userRow) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
      avatar_initials: userRow.avatar_initials,
      created_at: userRow.created_at,
    };

    const token = signToken(user);

    res.json({
      token,
      user,
    });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const { rows: startups } = await query(
      'SELECT id, name, stage, industry, target_raise, committed_amount FROM startups WHERE owner_id = $1 ORDER BY updated_at DESC',
      [req.user.id]
    );

    res.json({
      user: req.user,
      startups,
    });
  })
);

router.post(
  '/logout',
  authenticate,
  asyncHandler(async (_req, res) => {
    res.json({ message: 'Logged out successfully' });
  })
);

export default router;
