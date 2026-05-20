const Joi = require('joi');
const { TASK_STATUS, TASK_PRIORITY } = require('../constants');

const taskStatusValues = Object.values(TASK_STATUS);
const taskPriorityValues = Object.values(TASK_PRIORITY);

const createTask = Joi.object({
  title: Joi.string().min(3).max(300).required().messages({
    'string.min': 'Task title must be at least 3 characters',
    'string.max': 'Task title cannot exceed 300 characters',
  }),
  description: Joi.string().max(4000).allow(''),
  status: Joi.string()
    .valid(...taskStatusValues)
    .default('TODO'),
  priority: Joi.string()
    .valid(...taskPriorityValues)
    .default('MEDIUM'),
  dueDate: Joi.date().iso().allow(null),
  estimatedHours: Joi.number().positive().precision(2).allow(null),
  projectId: Joi.string().uuid().allow(null),
  assigneeId: Joi.string().uuid().allow(null),
});

const updateTask = Joi.object({
  title: Joi.string().min(3).max(300),
  description: Joi.string().max(4000).allow(''),
  status: Joi.string().valid(...taskStatusValues),
  priority: Joi.string().valid(...taskPriorityValues),
  dueDate: Joi.date().iso().allow(null),
  estimatedHours: Joi.number().positive().precision(2).allow(null),
  actualHours: Joi.number().positive().precision(2).allow(null),
  projectId: Joi.string().uuid().allow(null),
  assigneeId: Joi.string().uuid().allow(null),
});

const addComment = Joi.object({
  comment: Joi.string().min(1).max(2000).required(),
});

module.exports = { createTask, updateTask, addComment };
