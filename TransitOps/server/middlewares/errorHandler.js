import config from '../config/index.js';
import AppError from '../utils/AppError.js';

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  if (err.name === 'ValidationError' || err.name === 'ZodError') {
    statusCode = 400;
    message = 'Validation failed';
  }

  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'A record with this unique value already exists';
    const target = err.meta?.target;
    errors = target ? { fields: target } : null;
  }

  if (err.code === 'P2025') {
    statusCode = 404;
    message = 'Record not found';
  }

  if (config.env === 'development' && statusCode === 500) {
    console.error('[ERROR]', err);
  }

  res.status(statusCode).json({
    success: false,
    status: err.status || (statusCode >= 500 ? 'error' : 'fail'),
    message,
    ...(errors && { errors }),
    ...(err.data && { data: err.data }),
    ...(config.env === 'development' && statusCode === 500 && { stack: err.stack }),
  });
};

export default errorHandler;
