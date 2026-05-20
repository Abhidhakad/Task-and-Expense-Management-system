const router = require('express').Router();
const taskController = require('../controllers/task.controller');
const { authenticate, managerOrAdmin } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const taskValidation = require('../validations/task.validation');

router.use(authenticate);

router.get('/stats', taskController.getStats);
router.get('/', taskController.getAll);
router.get('/:id', taskController.getById);
router.post('/', managerOrAdmin, validate(taskValidation.createTask), taskController.create);
router.put('/:id', managerOrAdmin, validate(taskValidation.updateTask), taskController.update);
router.delete('/:id', managerOrAdmin, taskController.remove);
router.post('/:id/comments', managerOrAdmin, validate(taskValidation.addComment), taskController.addComment);
router.get('/:id/comments', taskController.getComments);

module.exports = router;
