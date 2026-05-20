const notificationRepository = require('../repositories/notification.repository');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, getPaginationMeta } = require('../utils/pagination');

class NotificationService {
  async getAll(userId, query) {
    const { page, limit, skip } = getPaginationParams(query);
    const unreadOnly = query.unreadOnly === 'true';

    const { data, total, unreadCount } = await notificationRepository.findByUserId(userId, {
      skip,
      limit,
      unreadOnly,
    });

    return { data, pagination: getPaginationMeta(total, page, limit), unreadCount };
  }

  async markAsRead(id, userId) {
    const result = await notificationRepository.markAsRead(id, userId);
    if (result.count === 0) throw ApiError.notFound('Notification not found');
  }

  async markAllAsRead(userId) {
    await notificationRepository.markAllAsRead(userId);
  }

  async delete(id, userId) {
    const result = await notificationRepository.delete(id, userId);
    if (result.count === 0) throw ApiError.notFound('Notification not found');
  }
}

module.exports = new NotificationService();
