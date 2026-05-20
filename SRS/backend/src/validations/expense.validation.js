const Joi = require('joi');
const { EXPENSE_CATEGORIES } = require('../constants');

const createExpense = Joi.object({
  title: Joi.string().min(3).max(200).required().messages({
    'string.min': 'Expense title must be at least 3 characters',
    'any.required': 'Expense title is required',
  }),
  description: Joi.string().max(2000).allow(''),
  amount: Joi.number().positive().precision(2).required().messages({
    'number.positive': 'Amount must be greater than 0',
    'any.required': 'Amount is required',
  }),
  category: Joi.string()
    .valid(...EXPENSE_CATEGORIES)
    .required()
    .messages({
      'any.only': 'Please select a valid expense category',
    }),
  expenseDate: Joi.date().iso().required(),
  projectId: Joi.string().uuid().allow(null).allow('').default(null),
  taskId: Joi.string().uuid().allow(null).allow('').default(null),
});

const updateExpenseStatus = Joi.object({
  status: Joi.string().valid('APPROVED', 'REJECTED').required(),
  rejectionReason: Joi.string().max(500).when('status', {
    is: 'REJECTED',
    then: Joi.string().required().messages({
      'any.required': 'Rejection reason is required when rejecting an expense',
    }),
    otherwise: Joi.string().allow(''),
  }),
});

const expenseParams = Joi.object({
  id: Joi.string().uuid().required(),
});

module.exports = { createExpense, updateExpenseStatus, expenseParams };
