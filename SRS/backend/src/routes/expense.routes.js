const router = require('express').Router();
const expenseController = require('../controllers/expense.controller');
const { authenticate, managerOrAdmin } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const expenseValidation = require('../validations/expense.validation');
const upload = require('../middlewares/upload');

router.use(authenticate);

router.get('/stats', expenseController.getStats);
router.get('/', expenseController.getAll);
router.get('/:id', expenseController.getById);
router.post('/', upload.single('billFile'), validate(expenseValidation.createExpense), expenseController.create);
router.put('/:id/approve', managerOrAdmin, validate(expenseValidation.updateExpenseStatus), expenseController.approve);
router.delete('/:id', expenseController.remove);

module.exports = router;
