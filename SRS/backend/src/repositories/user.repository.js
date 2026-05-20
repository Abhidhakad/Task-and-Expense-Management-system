const { prisma } = require('../config/database');

class UserRepository {
  async findAll({ skip, limit, search, role, isActive, sortBy, sortOrder }) {
    const where = { isDeleted: false };

    if (search) {
      where.OR = [
        { firstName: { contains: search } },
        { lastName: { contains: search } },
        { email: { contains: search } },
      ];
    }

    if (role) where.role = role;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const orderBy = {};
    orderBy[sortBy || 'createdAt'] = sortOrder || 'desc';

    const [data, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          department: true,
          designation: true,
          phone: true,
          avatar: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id) {
    return prisma.user.findUnique({
      where: { id, isDeleted: false },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        department: true,
        designation: true,
        phone: true,
        avatar: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email, isDeleted: false },
    });
  }

  async findByEmailIncludeDeleted(email) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  async create(data) {
    return prisma.user.create({ data });
  }

  async update(id, data) {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  async softDelete(id) {
    return prisma.user.update({
      where: { id },
      data: { isDeleted: true },
    });
  }

  async updateRefreshToken(id, refreshToken) {
    return prisma.user.update({
      where: { id },
      data: { refreshToken },
    });
  }

  async updateLastLogin(id) {
    return prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }

  async updatePassword(id, password) {
    return prisma.user.update({
      where: { id },
      data: { password },
    });
  }

  async countByRole() {
    return prisma.user.groupBy({
      by: ['role'],
      _count: { id: true },
      where: { isDeleted: false },
    });
  }
}

module.exports = new UserRepository();
