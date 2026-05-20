const { prisma } = require('../config/database');
const { ROLES } = require('../constants');

class DashboardService {
  async getAdminDashboard() {
    const [
      userCounts,
      projectCounts,
      taskCounts,
      expenseCounts,
      recentUsers,
      recentTasks,
      recentExpenses,
    ] = await Promise.all([
      prisma.user.groupBy({
        by: ['role'],
        _count: { id: true },
        where: { isDeleted: false },
      }),
      prisma.project.groupBy({
        by: ['status'],
        _count: { id: true },
        where: { isDeleted: false },
      }),
      prisma.task.groupBy({
        by: ['status', 'priority'],
        _count: { id: true },
        where: { isDeleted: false },
      }),
      prisma.expense.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { amount: true },
        where: { isDeleted: false },
      }),
      prisma.user.findMany({
        where: { isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { id: true, firstName: true, lastName: true, email: true, role: true, createdAt: true },
      }),
      prisma.task.findMany({
        where: { isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
      prisma.expense.findMany({
        where: { isDeleted: false, status: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
        },
      }),
    ]);

    return {
      users: userCounts,
      projects: projectCounts,
      tasks: taskCounts,
      expenses: expenseCounts,
      recentUsers,
      recentTasks,
      pendingExpenses: recentExpenses,
    };
  }

  async getManagerDashboard(userId) {
    const [
      managedProjects,
      teamTasks,
      pendingExpenses,
    ] = await Promise.all([
      prisma.project.findMany({
        where: { managerId: userId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
      prisma.task.findMany({
        where: {
          isDeleted: false,
          project: { managerId: userId },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          assignee: { select: { id: true, firstName: true, lastName: true } },
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.expense.findMany({
        where: {
          isDeleted: false,
          status: 'PENDING',
          project: { managerId: userId },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          user: { select: { id: true, firstName: true, lastName: true } },
          project: { select: { id: true, name: true } },
        },
      }),
    ]);

    return { managedProjects, teamTasks, pendingExpenses };
  }

  async getEmployeeDashboard(userId) {
    const [
      myTasks,
      myExpenses,
      taskStats,
      expenseStats,
    ] = await Promise.all([
      prisma.task.findMany({
        where: { assigneeId: userId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.expense.findMany({
        where: { userId, isDeleted: false },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: {
          project: { select: { id: true, name: true } },
        },
      }),
      prisma.task.groupBy({
        by: ['status'],
        _count: { id: true },
        where: { assigneeId: userId, isDeleted: false },
      }),
      prisma.expense.groupBy({
        by: ['status'],
        _count: { id: true },
        _sum: { amount: true },
        where: { userId, isDeleted: false },
      }),
    ]);

    return { myTasks, myExpenses, taskStats, expenseStats };
  }
}

module.exports = new DashboardService();
