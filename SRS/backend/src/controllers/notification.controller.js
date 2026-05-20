const notificationService = require('../services/notification.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getAll = asyncHandler(async (req, res) => {
  const result = await notificationService.getAll(req.user.id, req.query);
  ApiResponse.paginated(res, result.data, result.pagination, 'Notifications retrieved', result.unreadCount);
});

const markAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAsRead(req.params.id, req.user.id);
  ApiResponse.success(res, null, 'Notification marked as read');
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  ApiResponse.success(res, null, 'All notifications marked as read');
});

const remove = asyncHandler(async (req, res) => {
  await notificationService.delete(req.params.id, req.user.id);
  ApiResponse.success(res, null, 'Notification deleted');
});

module.exports = { getAll, markAsRead, markAllAsRead, remove };
