const { v4: uuidv4 } = require('uuid');
const projectRepository = require('../repositories/project.repository');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, getPaginationMeta } = require('../utils/pagination');
const logger = require('../config/logger');

class ProjectService {
  async getAll(query) {
    const { page, limit, skip } = getPaginationParams(query);
    const { search, status, sortBy, sortOrder } = query;

    const { data, total } = await projectRepository.findAll({
      skip,
      limit,
      search,
      status,
      sortBy,
      sortOrder,
    });

    return { data, pagination: getPaginationMeta(total, page, limit) };
  }

  async getById(id) {
    const project = await projectRepository.findById(id);
    if (!project) throw ApiError.notFound('Project not found');
    return project;
  }

  async create(data, userId) {
    const id = uuidv4();
    const project = await projectRepository.create({
      id,
      ...data,
      createdBy: userId,
    });

    if (data.managerId) {
      await projectRepository.addMember(id, data.managerId, 'LEAD');
    }

    logger.info('Project created', { projectId: id, createdBy: userId });
    return this.getById(id);
  }

  async update(id, data, userId) {
    const project = await projectRepository.findById(id);
    if (!project) throw ApiError.notFound('Project not found');

    const updated = await projectRepository.update(id, {
      ...data,
      updatedBy: userId,
    });

    logger.info('Project updated', { projectId: id, updatedBy: userId });
    return this.getById(id);
  }

  async delete(id) {
    const project = await projectRepository.findById(id);
    if (!project) throw ApiError.notFound('Project not found');

    await projectRepository.softDelete(id);
    logger.info('Project deleted', { projectId: id });
  }

  async addMember(projectId, userId, role) {
    const project = await projectRepository.findById(projectId);
    if (!project) throw ApiError.notFound('Project not found');

    const members = await projectRepository.getMembers(projectId);
    if (members.some((m) => m.userId === userId)) {
      throw ApiError.conflict('User is already a member of this project');
    }

    return projectRepository.addMember(projectId, userId, role);
  }

  async removeMember(projectId, userId) {
    const project = await projectRepository.findById(projectId);
    if (!project) throw ApiError.notFound('Project not found');

    return projectRepository.removeMember(projectId, userId);
  }

  async getMembers(projectId) {
    const project = await projectRepository.findById(projectId);
    if (!project) throw ApiError.notFound('Project not found');

    return projectRepository.getMembers(projectId);
  }

  async getStats() {
    return projectRepository.countByStatus();
  }
}

module.exports = new ProjectService();
