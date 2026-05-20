const { prisma } = require('../config/database');
const logger = require('../config/logger');

const auditLog = (action, entity) => {
  return async (req, _res, next) => {
    const originalJson = _res.json.bind(_res);

    _res.json = async function (body) {
      if (_res.statusCode < 400) {
        try {
          await prisma.auditLog.create({
            data: {
              userId: req.user?.id,
              action,
              entity,
              entityId: req.params.id || body?.data?.id,
              ipAddress: req.ip,
              userAgent: req.headers['user-agent'],
            },
          });
        } catch (error) {
          logger.error('Audit log failed', { error: error.message });
        }
      }
      return originalJson(body);
    };

    next();
  };
};

module.exports = auditLog;
