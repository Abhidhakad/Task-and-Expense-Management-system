const expenseService = require('../services/expense.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAll = asyncHandler(async (req, res) => {
  const result = await expenseService.getAll(req.query, req.user.id, req.user.role);
  ApiResponse.paginated(res, result.data, result.pagination, 'Expenses retrieved successfully');
});

const getById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getById(req.params.id);
  ApiResponse.success(res, expense, 'Expense retrieved successfully');
});

const create = asyncHandler(async (req, res) => {
  const expense = await expenseService.create(req.body, req.user.id, req.file);
  ApiResponse.created(res, expense, 'Expense created successfully');
});

const approve = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;
  const expense = await expenseService.approveExpense(
    req.params.id,
    req.user.id,
    status === 'REJECTED' ? rejectionReason : null
  );
  ApiResponse.success(res, expense, `Expense ${status.toLowerCase()} successfully`);
});

const remove = asyncHandler(async (req, res) => {
  await expenseService.delete(req.params.id, req.user.id);
  ApiResponse.success(res, null, 'Expense deleted successfully');
});

const getStats = asyncHandler(async (_req, res) => {
  const stats = await expenseService.getStats();
  ApiResponse.success(res, stats, 'Expense stats retrieved');
});

module.exports = {
  getAll, getById, create, approve, remove, getStats,
};
