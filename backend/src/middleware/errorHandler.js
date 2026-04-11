import { env } from '../config/env.js';

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }
  const status = err.statusCode || err.status || 500;
  const body = {
    success: false,
    message: err.message || 'Internal server error',
  };
  if (err.data) body.data = err.data;
  if (env.nodeEnv !== 'production' && err.stack) {
    body.stack = err.stack;
  }
  res.status(status).json(body);
}
