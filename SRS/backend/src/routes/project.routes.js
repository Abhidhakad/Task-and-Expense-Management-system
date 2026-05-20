const router = require('express').Router();
const projectController = require('../controllers/project.controller');
const { authenticate, managerOrAdmin, adminOnly } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const projectValidation = require('../validations/project.validation');

router.use(authenticate);

router.get('/stats', projectController.getStats);
router.get('/', projectController.getAll);
router.get('/:id', projectController.getById);
router.post('/', managerOrAdmin, validate(projectValidation.createProject), projectController.create);
router.put('/:id', managerOrAdmin, validate(projectValidation.updateProject), projectController.update);
router.delete('/:id', adminOnly, projectController.remove);
router.post('/:id/members', managerOrAdmin, validate(projectValidation.assignMember), projectController.addMember);
router.delete('/:id/members/:userId', managerOrAdmin, projectController.removeMember);
router.get('/:id/members', projectController.getMembers);

module.exports = router;
