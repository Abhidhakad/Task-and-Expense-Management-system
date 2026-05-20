const Joi = require('joi');
const { PROJECT_STATUS } = require('../constants');

const projectStatusValues = Object.values(PROJECT_STATUS);

const createProject = Joi.object({
  name: Joi.string().min(3).max(200).required().messages({
    'string.min': 'Project name must be at least 3 characters',
    'string.max': 'Project name cannot exceed 200 characters',
    'any.required': 'Project name is required',
  }),
  description: Joi.string().max(2000).allow(''),
  status: Joi.string()
    .valid(...projectStatusValues)
    .default('PLANNING'),
  startDate: Joi.date().iso().allow(null),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).allow(null).messages({
    'date.min': 'End date cannot be before start date',
  }),
  budget: Joi.number().positive().precision(2).allow(null),
  managerId: Joi.string().uuid().allow(null),
});

const updateProject = Joi.object({
  name: Joi.string().min(3).max(200),
  description: Joi.string().max(2000).allow(''),
  status: Joi.string().valid(...projectStatusValues),
  startDate: Joi.date().iso().allow(null),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).allow(null).messages({
    'date.min': 'End date cannot be before start date',
  }),
  budget: Joi.number().positive().precision(2).allow(null),
  managerId: Joi.string().uuid().allow(null),
});

const assignMember = Joi.object({
  userId: Joi.string().uuid().required(),
  role: Joi.string().valid('MEMBER', 'LEAD').default('MEMBER'),
});

module.exports = { createProject, updateProject, assignMember };
