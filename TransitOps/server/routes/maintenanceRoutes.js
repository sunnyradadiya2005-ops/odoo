import { Router } from 'express';
import * as maintenanceController from '../controllers/maintenanceController.js';
import {
  createMaintenanceValidator,
  updateMaintenanceValidator,
  maintenanceIdValidator,
  listMaintenanceValidator,
} from '../validators/maintenanceValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(protect, requirePermission('maintenance'));

router.get('/', listMaintenanceValidator, validateRequest, maintenanceController.list);
router.get('/:id', maintenanceIdValidator, validateRequest, maintenanceController.getById);
router.post('/', createMaintenanceValidator, validateRequest, maintenanceController.create);
router.put('/:id', updateMaintenanceValidator, validateRequest, maintenanceController.update);
router.patch('/:id', updateMaintenanceValidator, validateRequest, maintenanceController.update);
router.post('/:id/close', maintenanceIdValidator, validateRequest, maintenanceController.close);
router.delete('/:id', maintenanceIdValidator, validateRequest, maintenanceController.remove);

export default router;
