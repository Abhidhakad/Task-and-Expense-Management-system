const userService = require('../services/user.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAll = asyncHandler(async (req, res) => {
  const result = await userService.getAll(req.query);
  ApiResponse.paginated(res, result.data, result.pagination, 'Users retrieved successfully');
});

const getById = asyncHandler(async (req, res) => {
  const user = await userService.getById(req.params.id);
  ApiResponse.success(res, user, 'User retrieved successfully');
});

const create = asyncHandler(async (req, res) => {
  const user = await userService.create(req.body, req.user.id);
  ApiResponse.created(res, user, 'User created successfully');
});

const update = asyncHandler(async (req, res) => {
  const user = await userService.update(req.params.id, req.body, req.user.id);
  ApiResponse.success(res, user, 'User updated successfully');
});

const remove = asyncHandler(async (req, res) => {
  await userService.delete(req.params.id);
  ApiResponse.success(res, null, 'User deleted successfully');
});

const toggleActive = asyncHandler(async (req, res) => {
  const user = await userService.toggleActive(req.params.id);
  ApiResponse.success(res, user, 'User status updated');
});

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  ApiResponse.success(res, user, 'Profile retrieved');
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user.id, req.body);
  ApiResponse.success(res, user, 'Profile updated');
});

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  toggleActive,
  getProfile,
  updateProfile,
};
