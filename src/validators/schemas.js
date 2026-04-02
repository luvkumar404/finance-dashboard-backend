const Joi = require('joi');

const login = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const createUser = Joi.object({
  name: Joi.string().trim().min(1).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('viewer', 'analyst').required(),
});

const updateUserRole = Joi.object({
  role: Joi.string().valid('viewer', 'analyst', 'admin').required(),
});

const updateUserStatus = Joi.object({
  status: Joi.string().valid('active', 'inactive').required(),
});

const recordBody = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().trim().min(1).required(),
  date: Joi.date().required(),
  notes: Joi.string().allow('').optional(),
});

const recordUpdate = Joi.object({
  amount: Joi.number().positive().optional(),
  type: Joi.string().valid('income', 'expense').optional(),
  category: Joi.string().trim().min(1).optional(),
  date: Joi.date().optional(),
  notes: Joi.string().allow('').optional(),
}).min(1);

const recordQuery = Joi.object({
  type: Joi.string().valid('income', 'expense').optional(),
  category: Joi.string().trim().optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
});

const mongoId = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const dashboardRecent = Joi.object({
  limit: Joi.number().integer().min(1).max(100).optional(),
});

module.exports = {
  login,
  createUser,
  updateUserRole,
  updateUserStatus,
  recordBody,
  recordUpdate,
  recordQuery,
  mongoId,
  dashboardRecent,
};
