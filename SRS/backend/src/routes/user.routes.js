const router = require('express').Router();
const userController = require('../controllers/user.controller');
const { authenticate, adminOnly } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const userValidation = require('../validations/user.validation');

router.use(authenticate);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.get('/', adminOnly, userController.getAll);
router.get('/:id', adminOnly, validate(userValidation.userParams, 'params'), userController.getById);
router.post('/', adminOnly, validate(userValidation.createUser), userController.create);
router.put('/:id', adminOnly, validate(userValidation.userParams, 'params'), validate(userValidation.updateUser), userController.update);
router.delete('/:id', adminOnly, validate(userValidation.userParams, 'params'), userController.remove);
router.patch('/:id/toggle-active', adminOnly, validate(userValidation.userParams, 'params'), userController.toggleActive);

module.exports = router;
