const projectService = require('../services/project.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAll = asyncHandler(async (req, res) => {
  const result = await projectService.getAll(req.query);
  ApiResponse.paginated(res, result.data, result.pagination, 'Projects retrieved successfully');
});

const getById = asyncHandler(async (req, res) => {
  const project = await projectService.getById(req.params.id);
  ApiResponse.success(res, project, 'Project retrieved successfully');
});

const create = asyncHandler(async (req, res) => {
  const project = await projectService.create(req.body, req.user.id);
  ApiResponse.created(res, project, 'Project created successfully');
});

const update = asyncHandler(async (req, res) => {
  const project = await projectService.update(req.params.id, req.body, req.user.id);
  ApiResponse.success(res, project, 'Project updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await projectService.delete(req.params.id);
  ApiResponse.success(res, null, 'Project deleted successfully');
});

const addMember = asyncHandler(async (req, res) => {
  const { userId, role } = req.body;
  const member = await projectService.addMember(req.params.id, userId, role);
  ApiResponse.created(res, member, 'Member added successfully');
});

const removeMember = asyncHandler(async (req, res) => {
  await projectService.removeMember(req.params.id, req.params.userId);
  ApiResponse.success(res, null, 'Member removed successfully');
});

const getMembers = asyncHandler(async (req, res) => {
  const members = await projectService.getMembers(req.params.id);
  ApiResponse.success(res, members, 'Members retrieved successfully');
});

const getStats = asyncHandler(async (_req, res) => {
  const stats = await projectService.getStats();
  ApiResponse.success(res, stats, 'Project stats retrieved');
});

module.exports = {
  getAll, getById, create, update, remove,
  addMember, removeMember, getMembers, getStats,
};
