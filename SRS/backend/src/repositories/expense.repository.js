const { prisma } = require('../config/database');

class ExpenseRepository {
  async findAll({ skip, limit, search, status, category, projectId, userId, sortBy, sortOrder }) {
    const where = { isDeleted: false };

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
      ];
    }

    if (status) where.status = status;
    if (category) where.category = category;
    if (projectId) where.projectId = projectId;
    if (userId) where.userId = userId;

    const orderBy = {};
    orderBy[sortBy || 'createdAt'] = sortOrder || 'desc';

    const [data, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, email: true },
          },
          project: {
            select: { id: true, name: true },
          },
          task: {
            select: { id: true, title: true },
          },
          approver: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      }),
      prisma.expense.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id) {
    return prisma.expense.findUnique({
      where: { id, isDeleted: false },
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
        project: {
          select: { id: true, name: true },
        },
        task: {
          select: { id: true, title: true },
        },
        approver: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });
  }

  async create(data) {
    return prisma.expense.create({
      data,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async update(id, data) {
    return prisma.expense.update({
      where: { id },
      data,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async softDelete(id) {
    return prisma.expense.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async approve(id, approvedBy, rejectionReason = null) {
    const data = {
      status: rejectionReason ? 'REJECTED' : 'APPROVED',
      approvedBy,
      approvedAt: new Date(),
    };
    if (rejectionReason) data.rejectionReason = rejectionReason;

    return prisma.expense.update({
      where: { id },
      data,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, email: true },
        },
      },
    });
  }

  async countByStatus() {
    return prisma.expense.groupBy({
      by: ['status'],
      _count: { id: true },
      where: { isDeleted: false },
    });
  }

  async countByCategory() {
    return prisma.expense.groupBy({
      by: ['category'],
      _count: { id: true },
      where: { isDeleted: false },
    });
  }

  async totalByStatus() {
    const result = await prisma.expense.groupBy({
      by: ['status'],
      _sum: { amount: true },
      where: { isDeleted: false },
    });

    return result.reduce((acc, r) => {
      acc[r.status] = r._sum.amount;
      return acc;
    }, {});
  }
}

module.exports = new ExpenseRepository();
