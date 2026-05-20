const { v4: uuidv4 } = require('uuid');
const userRepository = require('../repositories/user.repository');
const { hashPassword } = require('../helpers/passwordHelper');
const ApiError = require('../utils/ApiError');
const { getPaginationParams, getPaginationMeta } = require('../utils/pagination');
const logger = require('../config/logger');

class UserService {
  async getAll(query) {
    const { page, limit, skip } = getPaginationParams(query);
    const { search, role, isActive, sortBy, sortOrder } = query;

    const { data, total } = await userRepository.findAll({
      skip,
      limit,
      search,
      role,
      isActive,
      sortBy,
      sortOrder,
    });

    return { data, pagination: getPaginationMeta(total, page, limit) };
  }

  async getById(id) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  async create(userData, currentUserId) {
    const existing = await userRepository.findByEmailIncludeDeleted(userData.email);
    if (existing) {
      throw ApiError.conflict('Email already registered');
    }

    const hashedPassword = await hashPassword(userData.password);
    const id = uuidv4();

    const user = await userRepository.create({
      id,
      ...userData,
      password: hashedPassword,
      createdBy: currentUserId,
    });

    logger.info('User created', { userId: id, createdBy: currentUserId });

    return this.getById(id);
  }

  async update(id, userData, currentUserId) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');

    if (userData.email && userData.email !== user.email) {
      const existing = await userRepository.findByEmailIncludeDeleted(userData.email);
      if (existing) throw ApiError.conflict('Email already in use');
    }

    const updated = await userRepository.update(id, {
      ...userData,
      updatedBy: currentUserId,
    });

    logger.info('User updated', { userId: id, updatedBy: currentUserId });

    return this.getById(id);
  }

  async delete(id) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');

    await userRepository.softDelete(id);
    logger.info('User deleted', { userId: id });
  }

  async toggleActive(id) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');

    const updated = await userRepository.update(id, {
      isActive: !user.isActive,
    });

    logger.info('User active status toggled', { userId: id, isActive: updated.isActive });
    return this.getById(id);
  }

  async getProfile(id) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');
    return user;
  }

  async updateProfile(id, data) {
    const user = await userRepository.findById(id);
    if (!user) throw ApiError.notFound('User not found');

    return userRepository.update(id, {
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      department: data.department,
      designation: data.designation,
      updatedBy: id,
    });
  }
}

module.exports = new UserService();
