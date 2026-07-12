import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.get('/search', protect, userController.search);

router.use(protect, authorize(ROLES.ADMIN));
router.get('/security-config', userController.getSecurityConfig);
router.patch('/security-config', userController.updateSecurityConfig);
router.get('/', userController.list);
router.post('/', userController.create);
router.patch('/:id/unlock', userController.unlock);
router.patch('/:id/reset-password', userController.resetPassword);
router.patch('/:id', userController.update);

export default router;
