import { Router } from 'express';
import * as driverController from '../controllers/driverController.js';
import {
  createDriverValidator,
  updateDriverValidator,
  driverIdValidator,
  listDriversValidator,
} from '../validators/driverValidators.js';
import validateRequest from '../middlewares/validateRequest.js';
import { protect, requirePermission } from '../middlewares/auth.js';

const router = Router();

router.use(protect, requirePermission('drivers', 'licenses'));

router.get('/options', driverController.options);
router.get('/', listDriversValidator, validateRequest, driverController.list);
router.get('/:id', driverIdValidator, validateRequest, driverController.getById);
router.post('/', createDriverValidator, validateRequest, driverController.create);
router.put('/:id', updateDriverValidator, validateRequest, driverController.update);
router.patch('/:id', updateDriverValidator, validateRequest, driverController.update);
router.delete('/:id', driverIdValidator, validateRequest, driverController.remove);

export default router;
