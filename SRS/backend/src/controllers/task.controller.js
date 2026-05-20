const taskService = require('../services/task.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAll = asyncHandler(async (req, res) => {
  const result = await taskService.getAll(req.query, req.user.id, req.user.role);
  ApiResponse.paginated(res, result.data, result.pagination, 'Tasks retrieved successfully');
});

const getById = asyncHandler(async (req, res) => {
  const task = await taskService.getById(req.params.id);
  ApiResponse.success(res, task, 'Task retrieved successfully');
});

const create = asyncHandler(async (req, res) => {
  const task = await taskService.create(req.body, req.user.id);
  ApiResponse.created(res, task, 'Task created successfully');
});

const update = asyncHandler(async (req, res) => {
  const task = await taskService.update(req.params.id, req.body, req.user.id);
  ApiResponse.success(res, task, 'Task updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await taskService.delete(req.params.id);
  ApiResponse.success(res, null, 'Task deleted successfully');
});

const addComment = asyncHandler(async (req, res) => {
  const comment = await taskService.addComment(
    req.params.id,
    req.user.id,
    req.body.comment
  );
  ApiResponse.created(res, comment, 'Comment added successfully');
});

const getComments = asyncHandler(async (req, res) => {
  const task = await taskService.getById(req.params.id);
  ApiResponse.success(res, task.comments, 'Comments retrieved');
});

const getStats = asyncHandler(async (_req, res) => {
  const stats = await taskService.getStats();
  ApiResponse.success(res, stats, 'Task stats retrieved');
});

module.exports = {
  getAll, getById, create, update, remove,
  addComment, getComments, getStats,
};
