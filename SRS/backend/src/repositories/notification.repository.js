const { prisma } = require('../config/database');

class NotificationRepository {
  async findByUserId(userId, { skip, limit, unreadOnly }) {
    const where = { userId };
    if (unreadOnly) where.isRead = false;

    const [data, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
    ]);

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { data, total, unreadCount };
  }

  async create(data) {
    return prisma.notification.create({ data });
  }

  async markAsRead(id, userId) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async delete(id, userId) {
    return prisma.notification.deleteMany({
      where: { id, userId },
    });
  }
}

module.exports = new NotificationRepository();
