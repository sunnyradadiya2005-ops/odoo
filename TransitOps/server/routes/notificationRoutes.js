import { Router } from 'express';
import * as notificationController from '../controllers/notificationController.js';
import { protect, authorize } from '../middlewares/auth.js';
import { ROLES } from '../utils/constants.js';

const router = Router();
router.use(protect);

router.get('/', notificationController.list);
router.patch('/:id/read', notificationController.markRead);
router.post('/read-all', notificationController.markAllRead);
router.post(
  '/reminders/license-expiry',
  authorize(ROLES.ADMIN, ROLES.SAFETY_OFFICER),
  notificationController.runReminders
);

export default router;
