const { prisma } = require('../config/database');

class TaskRepository {
  async findAll({ skip, limit, search, status, priority, projectId, assigneeId, sortBy, sortOrder }) {
    const where = { isDeleted: false };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = projectId;
    if (assigneeId) where.assigneeId = assigneeId;

    const orderBy = {};
    orderBy[sortBy || 'createdAt'] = sortOrder || 'desc';

    const [data, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          assignee: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
          creator: {
            select: { id: true, firstName: true, lastName: true },
          },
          _count: {
            select: { comments: true, expenses: true },
          },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id) {
    return prisma.task.findUnique({
      where: { id, isDeleted: false },
      include: {
        assignee: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: {
          select: { id: true, name: true },
        },
        creator: {
          select: { id: true, firstName: true, lastName: true },
        },
        comments: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, avatar: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  async create(data) {
    return prisma.task.create({
      data,
      include: {
        assignee: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: {
          select: { id: true, name: true },
        },
      },
    });
  }

  async update(id, data) {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignee: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async softDelete(id) {
    return prisma.task.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async addComment(taskId, userId, comment) {
    return prisma.taskComment.create({
      data: { taskId, userId, comment },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
    });
  }

  async getComments(taskId) {
    return prisma.taskComment.findMany({
      where: { taskId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, avatar: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByStatus(projectId) {
    const where = { isDeleted: false };
    if (projectId) where.projectId = projectId;

    return prisma.task.groupBy({
      by: ['status'],
      _count: { id: true },
      where,
    });
  }

  async countByPriority() {
    return prisma.task.groupBy({
      by: ['priority'],
      _count: { id: true },
      where: { isDeleted: false },
    });
  }
}

module.exports = new TaskRepository();
