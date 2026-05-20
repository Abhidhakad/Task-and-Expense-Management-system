const logger = require('../config/logger');
const { HTTP_STATUS } = require('../constants');
const ApiError = require('../utils/ApiError');

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  let message = err.message || 'Internal server error';
  let errors = err.errors || [];

  if (err instanceof ApiError) {
    logger.warn('API Error', {
      statusCode,
      message,
      path: req.path,
      method: req.method,
      ip: req.ip,
    });
  } else if (err.name === 'ValidationError') {
    statusCode = HTTP_STATUS.UNPROCESSABLE_ENTITY;
    message = 'Validation error';
    errors = Object.values(err.errors || {}).map((e) => e.message);
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Token expired';
  } else if (err.code === 'P2002') {
    statusCode = HTTP_STATUS.CONFLICT;
    message = 'Duplicate field value';
  } else if (err.code === 'P2025') {
    statusCode = HTTP_STATUS.NOT_FOUND;
    message = 'Record not found';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = HTTP_STATUS.BAD_REQUEST;
    message = 'File too large';
  } else {
    logger.error('Unhandled Error', {
      statusCode,
      message: err.message,
      stack: err.stack,
      path: req.path,
      method: req.method,
    });
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
      stack: err.stack,
      timestamp: new Date().toISOString(),
    });
  }

  return res.status(statusCode).json({
    success: false,
    message,
    errors: errors.length > 0 ? errors : undefined,
    timestamp: new Date().toISOString(),
  });
};

const notFoundHandler = (req, res) => {
  return res.status(HTTP_STATUS.NOT_FOUND).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
    timestamp: new Date().toISOString(),
  });
};

module.exports = { errorHandler, notFoundHandler };
