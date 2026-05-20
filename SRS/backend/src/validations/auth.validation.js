const Joi = require('joi');
const { ROLES_ARRAY } = require('../constants');

const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const login = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Please provide a valid email address',
    'any.required': 'Email is required',
  }),
  password: Joi.string().required().messages({
    'any.required': 'Password is required',
  }),
});

const register = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character',
  }),
  firstName: Joi.string().min(2).max(50).pattern(/^[A-Za-z\s]+$/).required().messages({
    'string.pattern.base': 'First name can only contain letters and spaces',
    'string.min': 'First name must be at least 2 characters',
    'string.max': 'First name cannot exceed 50 characters',
  }),
  lastName: Joi.string().min(2).max(50).pattern(/^[A-Za-z\s]+$/).required().messages({
    'string.pattern.base': 'Last name can only contain letters and spaces',
  }),
  role: Joi.string()
    .valid(...ROLES_ARRAY)
    .optional(),
  department: Joi.string().max(100).optional().allow(''),
  designation: Joi.string().max(100).optional().allow(''),
  phone: Joi.string().pattern(/^[\d\s\-+()]{7,20}$/).optional().allow(''),
});

const forgotPassword = Joi.object({
  email: Joi.string().email().required(),
});

const resetPassword = Joi.object({
  token: Joi.string().required(),
  password: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character',
  }),
});

const changePassword = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: Joi.string().pattern(passwordPattern).required().messages({
    'string.pattern.base':
      'Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character',
  }),
});

const refreshToken = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  login,
  register,
  forgotPassword,
  resetPassword,
  changePassword,
  refreshToken,
};
