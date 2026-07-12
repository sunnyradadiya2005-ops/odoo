import { Router } from 'express';
import * as documentController from '../controllers/documentController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { uploadDocument } from '../middlewares/upload.js';
import { ROLES } from '../utils/constants.js';

const router = Router();

router.use(protect);
router.get('/', documentController.list);
router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.SAFETY_OFFICER),
  uploadDocument.single('file'),
  documentController.create
);
router.delete(
  '/:id',
  authorize(ROLES.ADMIN, ROLES.FLEET_MANAGER, ROLES.SAFETY_OFFICER),
  documentController.remove
);

export default router;
