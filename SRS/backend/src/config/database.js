const { PrismaClient } = require('@prisma/client');
const logger = require('./logger');

const prisma = new PrismaClient({
  log: [
    { emit: 'event', level: 'query' },
    { emit: 'event', level: 'error' },
    { emit: 'event', level: 'warn' },
  ],
});

prisma.$on('error', (e) => {
  logger.error('Database error', { message: e.message, target: e.target });
});

prisma.$on('warn', (e) => {
  logger.warn('Database warning', { message: e.message, target: e.target });
});

prisma.$on('query', (e) => {
  if (process.env.NODE_ENV === 'development') {
    logger.debug(`Query: ${e.query}`, { params: e.params, duration: e.duration });
  }
});

const connectDB = async () => {
  try {
    await prisma.$connect();
    logger.info('MS SQL Server connected successfully');
  } catch (error) {
    logger.error('Database connection failed', { error: error.message });
    process.exit(1);
  }
};

const disconnectDB = async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected');
};

module.exports = { prisma, connectDB, disconnectDB };
