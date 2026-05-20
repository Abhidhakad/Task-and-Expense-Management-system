const Joi = require('joi');
const { ROLES_ARRAY } = require('../constants');

const namePattern = /^[A-Za-z\s]+$/;

const createUser = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  firstName: Joi.string().min(2).max(50).pattern(namePattern).required().messages({
    'string.pattern.base': 'First name cannot contain special characters or numbers',
  }),
  lastName: Joi.string().min(2).max(50).pattern(namePattern).required().messages({
    'string.pattern.base': 'Last name cannot contain special characters or numbers',
  }),
  role: Joi.string()
    .valid(...ROLES_ARRAY)
    .required(),
  department: Joi.string().max(100).optional().allow(''),
  designation: Joi.string().max(100).optional().allow(''),
  phone: Joi.string()
    .pattern(/^[\d\s\-+()]{7,20}$/)
    .optional()
    .allow(''),
});

const updateUser = Joi.object({
  firstName: Joi.string().min(2).max(50).pattern(namePattern).messages({
    'string.pattern.base': 'First name cannot contain special characters or numbers',
  }),
  lastName: Joi.string().min(2).max(50).pattern(namePattern).messages({
    'string.pattern.base': 'Last name cannot contain special characters or numbers',
  }),
  department: Joi.string().max(100).allow(''),
  designation: Joi.string().max(100).allow(''),
  phone: Joi.string()
    .pattern(/^[\d\s\-+()]{7,20}$/)
    .allow(''),
  isActive: Joi.boolean(),
});

const userParams = Joi.object({
  id: Joi.string().uuid().required(),
});

module.exports = { createUser, updateUser, userParams };
