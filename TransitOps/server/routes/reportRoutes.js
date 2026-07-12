import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();
router.use(protect, requirePermission('reports', 'analytics'));

router.get('/', reportController.getReports);
router.get('/export/csv', reportController.exportCsv);
router.get('/export/pdf', reportController.exportPdf);

export default router;
