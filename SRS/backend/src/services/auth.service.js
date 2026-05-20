const { v4: uuidv4 } = require('uuid');
const userRepository = require('../repositories/user.repository');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../helpers/jwtHelper');
const { hashPassword, comparePassword } = require('../helpers/passwordHelper');
const { sendPasswordResetEmail } = require('../helpers/emailHelper');
const { prisma } = require('../config/database');
const ApiError = require('../utils/ApiError');
const logger = require('../config/logger');

class AuthService {
  async login(email, password, ip) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      logger.warn('Login attempt with non-existent email', { email, ip });
      throw ApiError.unauthorized('Invalid email or password');
    }

    if (!user.isActive) {
      logger.warn('Login attempt on deactivated account', { email, ip });
      throw ApiError.forbidden('Your account has been deactivated. Contact admin.');
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      logger.warn('Failed login attempt', { email, ip });
      throw ApiError.unauthorized('Invalid email or password');
    }

    const tokenPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    await userRepository.updateRefreshToken(user.id, refreshToken);
    await userRepository.updateLastLogin(user.id);

    logger.info('User logged in successfully', { userId: user.id, email, role: user.role });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        department: user.department,
        designation: user.designation,
        avatar: user.avatar,
      },
      accessToken,
      refreshToken,
    };
  }

  async register(userData) {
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
    });

    logger.info('User registered', { userId: user.id, email: user.email });

    const tokenPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    await userRepository.updateRefreshToken(user.id, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      accessToken,
      refreshToken,
    };
  }

  async refreshToken(token) {
    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      throw ApiError.unauthorized('Invalid or expired refresh token');
    }

    const user = await userRepository.findById(decoded.sub);
    if (!user || !user.isActive) {
      throw ApiError.unauthorized('User not found or inactive');
    }

    if (user.refreshToken !== token) {
      throw ApiError.unauthorized('Refresh token mismatch');
    }

    const tokenPayload = { sub: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken(tokenPayload);

    await userRepository.updateRefreshToken(user.id, newRefreshToken);

    return { accessToken, refreshToken: newRefreshToken };
  }

  async logout(userId) {
    await userRepository.updateRefreshToken(userId, null);
    logger.info('User logged out', { userId });
  }

  async forgotPassword(email) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return { message: 'If the email exists, a reset link has been sent' };
    }

    const resetToken = uuidv4();
    const resetTokenExp = new Date(Date.now() + 3600000);

    await userRepository.update(user.id, {
      resetToken,
      resetTokenExp,
    });

    try {
      await sendPasswordResetEmail(email, resetToken);
    } catch (error) {
      logger.error('Failed to send password reset email', { error: error.message });
    }

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(token, newPassword) {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExp: { gt: new Date() },
        isDeleted: false,
      },
    });

    if (!user) {
      throw ApiError.badRequest('Invalid or expired reset token');
    }

    const hashedPassword = await hashPassword(newPassword);
    await userRepository.update(user.id, {
      password: hashedPassword,
      resetToken: null,
      resetTokenExp: null,
    });

    logger.info('Password reset completed', { userId: user.id });
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw ApiError.notFound('User not found');

    const isMatch = await comparePassword(currentPassword, user.password);
    if (!isMatch) throw ApiError.badRequest('Current password is incorrect');

    const hashedPassword = await hashPassword(newPassword);
    await userRepository.updatePassword(userId, hashedPassword);

    logger.info('Password changed', { userId });
  }
}

module.exports = new AuthService();
