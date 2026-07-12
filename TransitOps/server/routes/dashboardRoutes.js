import { Router } from 'express';
import * as dashboardController from '../controllers/dashboardController.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(protect);
router.get('/', requirePermission('dashboard'), dashboardController.getDashboard);

export default router;
