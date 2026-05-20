const router = require('express').Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middlewares/auth');

router.get('/', authenticate, dashboardController.getDashboard);

module.exports = router;
