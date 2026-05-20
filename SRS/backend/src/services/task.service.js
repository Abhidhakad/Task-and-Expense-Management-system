const { v4: uuidv4 } = require('uuid');
const taskRepository = require('../repositories/task.repository');
const notificationRepository = require('../repositories/notification.repository');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, getPaginationMeta } = require('../utils/pagination');
const logger = require('../config/logger');

class TaskService {
  async getAll(query, userId, userRole) {
    const { page, limit, skip } = getPaginationParams(query);
    const { search, status, priority, projectId, assigneeId, sortBy, sortOrder } = query;

    const filters = { skip, limit, search, status, priority, projectId, sortBy, sortOrder };

    if (userRole === 'EMPLOYEE') {
      filters.assigneeId = userId;
    } else if (assigneeId) {
      filters.assigneeId = assigneeId;
    }

    const { data, total } = await taskRepository.findAll(filters);

    return { data, pagination: getPaginationMeta(total, page, limit) };
  }

  async getById(id) {
    const task = await taskRepository.findById(id);
    if (!task) throw ApiError.notFound('Task not found');
    return task;
  }

  async create(data, userId) {
    const id = uuidv4();
    const task = await taskRepository.create({
      id,
      ...data,
      createdBy: userId,
    });

    if (data.assigneeId) {
      await this._sendTaskAssignmentNotification(task, userId);
    }

    logger.info('Task created', { taskId: id, createdBy: userId });
    return task;
  }

  async update(id, data, userId) {
    const task = await taskRepository.findById(id);
    if (!task) throw ApiError.notFound('Task not found');

    const prevAssigneeId = task.assigneeId;

    const updated = await taskRepository.update(id, {
      ...data,
      updatedBy: userId,
    });

    if (data.assigneeId && data.assigneeId !== prevAssigneeId) {
      await this._sendTaskAssignmentNotification(updated, userId);
    }

    if (data.status && data.status !== task.status) {
      await notificationRepository.create({
        id: uuidv4(),
        userId: task.assigneeId || data.assigneeId || userId,
        type: 'TASK_UPDATED',
        title: 'Task Status Updated',
        message: `Task "${task.title}" status changed to ${data.status}`,
        referenceId: id,
        referenceType: 'TASK',
      });
    }

    logger.info('Task updated', { taskId: id, updatedBy: userId });
    return this.getById(id);
  }

  async delete(id) {
    const task = await taskRepository.findById(id);
    if (!task) throw ApiError.notFound('Task not found');

    await taskRepository.softDelete(id);
    logger.info('Task deleted', { taskId: id });
  }

  async addComment(taskId, userId, comment) {
    const task = await taskRepository.findById(taskId);
    if (!task) throw ApiError.notFound('Task not found');

    const created = await taskRepository.addComment(taskId, userId, comment);

    if (task.assigneeId && task.assigneeId !== userId) {
      await notificationRepository.create({
        id: uuidv4(),
        userId: task.assigneeId,
        type: 'COMMENT_ADDED',
        title: 'New Comment on Task',
        message: `A new comment was added to task "${task.title}"`,
        referenceId: taskId,
        referenceType: 'TASK',
      });
    }

    return created;
  }

  async getStats() {
    const [byStatus, byPriority] = await Promise.all([
      taskRepository.countByStatus(),
      taskRepository.countByPriority(),
    ]);

    return { byStatus, byPriority };
  }

  async _sendTaskAssignmentNotification(task, assignedBy) {
    if (!task.assignee) return;

    await notificationRepository.create({
      id: uuidv4(),
      userId: task.assignee.id,
      type: 'TASK_ASSIGNED',
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${task.title}"`,
      referenceId: task.id,
      referenceType: 'TASK',
    });

    logger.info('Task assignment notification sent', {
      taskId: task.id,
      assigneeId: task.assignee.id,
      assignedBy,
    });
  }
}

module.exports = new TaskService();
