const { prisma } = require('../config/database');

class ProjectRepository {
  async findAll({ skip, limit, search, status, sortBy, sortOrder }) {
    const where = { isDeleted: false };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (status) where.status = status;

    const orderBy = {};
    orderBy[sortBy || 'createdAt'] = sortOrder || 'desc';

    const [data, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          manager: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          _count: {
            select: { tasks: true, members: true, expenses: true },
          },
        },
      }),
      prisma.project.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id) {
    return prisma.project.findUnique({
      where: { id, isDeleted: false },
      include: {
        manager: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        tasks: {
          where: { isDeleted: false },
          include: {
            assignee: {
              select: { id: true, firstName: true, lastName: true },
            },
          },
        },
        members: {
          include: {
            user: {
              select: { id: true, firstName: true, lastName: true, email: true, role: true },
            },
          },
        },
        _count: {
          select: { tasks: true, expenses: true },
        },
      },
    });
  }

  async create(data) {
    return prisma.project.create({ data });
  }

  async update(id, data) {
    return prisma.project.update({
      where: { id },
      data,
    });
  }

  async softDelete(id) {
    return prisma.project.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async addMember(projectId, userId, role = 'MEMBER') {
    return prisma.projectMember.create({
      data: { projectId, userId, role },
    });
  }

  async removeMember(projectId, userId) {
    return prisma.projectMember.delete({
      where: { projectId_userId: { projectId, userId } },
    });
  }

  async getMembers(projectId) {
    return prisma.projectMember.findMany({
      where: { projectId },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true, role: true },
        },
      },
    });
  }

  async countByStatus() {
    return prisma.project.groupBy({
      by: ['status'],
      _count: { id: true },
      where: { isDeleted: false },
    });
  }
}

module.exports = new ProjectRepository();
