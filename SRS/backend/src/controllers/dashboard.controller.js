const dashboardService = require('../services/dashboard.service');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');
const { ROLES } = require('../constants');

const getDashboard = asyncHandler(async (req, res) => {
  let data;

  if (req.user.role === ROLES.ADMIN) {
    data = await dashboardService.getAdminDashboard();
  } else if (req.user.role === ROLES.MANAGER) {
    data = await dashboardService.getManagerDashboard(req.user.id);
  } else {
    data = await dashboardService.getEmployeeDashboard(req.user.id);
  }

  ApiResponse.success(res, data, 'Dashboard data retrieved');
});

module.exports = { getDashboard };
