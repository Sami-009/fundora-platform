import { ZodError } from 'zod';
import { env } from '../config/env.js';

export class AppError extends Error {
  constructor(message, statusCode = 400, code = 'BAD_REQUEST', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export const validate = (schema, source = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[source]);
    req[source] = parsed;
    next();
  } catch (err) {
    next(err);
  }
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: `Endpoint not found: ${req.method} ${req.originalUrl}`,
    code: 'NOT_FOUND',
  });
};

export const errorHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: err.issues.map((issue) => ({
        path: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  // PostgreSQL common constraint codes
  if (err?.code === '23505') {
    return res.status(409).json({
      error: 'A record with these unique details already exists.',
      code: 'CONFLICT',
    });
  }

  if (err?.code === '23503') {
    return res.status(400).json({
      error: 'Referenced record does not exist.',
      code: 'FOREIGN_KEY_ERROR',
    });
  }

  if (err?.code === '22P02') {
    return res.status(400).json({
      error: 'Invalid identifier or input syntax.',
      code: 'INVALID_SYNTAX',
    });
  }

  if (err?.name === 'MulterError') {
    return res.status(400).json({
      error: `File upload error: ${err.message}`,
      code: 'UPLOAD_ERROR',
    });
  }

  console.error('[API Error]', err);

  return res.status(500).json({
    error: env.nodeEnv === 'production' ? 'Internal server error' : err.message || 'Internal server error',
    code: 'INTERNAL_ERROR',
  });
};
