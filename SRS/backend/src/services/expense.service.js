const { v4: uuidv4 } = require('uuid');
const expenseRepository = require('../repositories/expense.repository');
const notificationRepository = require('../repositories/notification.repository');
const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, getPaginationMeta } = require('../utils/pagination');
const logger = require('../config/logger');

class ExpenseService {
  async getAll(query, userId, userRole) {
    const { page, limit, skip } = getPaginationParams(query);
    const { search, status, category, projectId, sortBy, sortOrder } = query;

    const filters = { skip, limit, search, status, category, projectId, sortBy, sortOrder };

    if (userRole === 'EMPLOYEE') {
      filters.userId = userId;
    }

    const { data, total } = await expenseRepository.findAll(filters);

    return { data, pagination: getPaginationMeta(total, page, limit) };
  }

  async getById(id) {
    const expense = await expenseRepository.findById(id);
    if (!expense) throw ApiError.notFound('Expense not found');
    return expense;
  }

  async create(data, userId, billFile) {
    const id = uuidv4();

    const expense = await expenseRepository.create({
      id,
      ...data,
      userId,
      billFile: billFile ? billFile.filename : null,
      createdBy: userId,
    });

    logger.info('Expense created', { expenseId: id, userId });
    return expense;
  }

  async approveExpense(id, approverId, rejectionReason = null) {
    return prisma.$transaction(async (tx) => {
      const expense = await tx.expense.findUnique({
        where: { id, isDeleted: false },
        include: { user: true },
      });

      if (!expense) throw ApiError.notFound('Expense not found');
      if (expense.status !== 'PENDING') {
        throw ApiError.badRequest('Expense is already processed');
      }

      const status = rejectionReason ? 'REJECTED' : 'APPROVED';
      const updated = await tx.expense.update({
        where: { id },
        data: {
          status,
          approvedBy: approverId,
          approvedAt: new Date(),
          rejectionReason,
          updatedBy: approverId,
        },
      });

      await tx.notification.create({
        data: {
          id: uuidv4(),
          userId: expense.userId,
          type: status === 'APPROVED' ? 'EXPENSE_APPROVED' : 'EXPENSE_REJECTED',
          title: `Expense ${status}`,
          message: `Your expense "${expense.title}" has been ${status.toLowerCase()}${
            rejectionReason ? `. Reason: ${rejectionReason}` : ''
          }`,
          referenceId: id,
          referenceType: 'EXPENSE',
        },
      });

      logger.info('Expense processed', {
        expenseId: id,
        status,
        approvedBy: approverId,
      });

      return updated;
    });
  }

  async delete(id, userId) {
    const expense = await expenseRepository.findById(id);
    if (!expense) throw ApiError.notFound('Expense not found');

    if (expense.userId !== userId) {
      throw ApiError.forbidden('You can only delete your own expenses');
    }

    if (expense.status !== 'PENDING') {
      throw ApiError.badRequest('Cannot delete a processed expense');
    }

    await expenseRepository.softDelete(id);
    logger.info('Expense deleted', { expenseId: id });
  }

  async getStats() {
    const [byStatus, byCategory, totals] = await Promise.all([
      expenseRepository.countByStatus(),
      expenseRepository.countByCategory(),
      expenseRepository.totalByStatus(),
    ]);

    return { byStatus, byCategory, totals };
  }
}

module.exports = new ExpenseService();
